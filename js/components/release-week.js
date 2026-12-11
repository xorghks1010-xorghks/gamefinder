/*
 * 메인 '최신 게임' 섹션 — 주간 출시 캘린더 (일~토 7칸, 지난주·다음 주 이동)
 *   const w = GameFinder.createReleaseWeek(rootEl, { id, kicker, title, description, note });   // rootEl = <section id="latest">
 *   w.destroy()
 * 데이터: gameService.getCalendar() (신작 페이지 #/new 의 월간 캘린더와 같은 데이터 — scripts/fetch-calendar.mjs)
 * 칸마다 인기순 DAY_LIMIT 개, 나머지는 '+N개 더' → 그 달의 월간 캘린더(#/new?month=YYYY-MM)로 이동
 * ☆ 관심 게임(신작 페이지에서 저장, localStorage 'gf-cal-favs')은 ★ 표시만 함
 * 배치 2가지 (cfg.layout) — 되돌리려면 main.js 에서 layout 값만 바꾸면 됨
 *   'focus'(기본, 60차): 왼쪽 = 고른 날(처음엔 오늘)의 대표 게임 크게 + 같은 날 게임 3개, 오른쪽 = 일~토 7줄(날마다 대표 게임 1개)
 *                        날짜 줄을 누르면 왼쪽이 그날로 바뀜. 좁은 화면은 날짜 칩 가로 줄 + 아래에 고른 날
 *   'grid'(48차 원래 방식): 7칸 한 줄, 칸마다 3개 — 1024px 이상은 7칸 한 줄, 그보다 좁으면 가로 스크롤
 */
(function (GF) {
  'use strict';

  var esc = GF.utils.escapeHtml;
  var DAY_LIMIT = 3;
  var FAV_KEY = 'gf-cal-favs';
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];

  var SVG = function (path) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function weekStart(d) { return addDays(d, -d.getDay()); }   // 일요일 시작
  // 빈칸: 작은 카드와 같은 뼈대(썸네일·이름·설명 줄)라 높이가 같음, 화면에는 안 보임(visibility: hidden)
  var EMPTY_SLOT = '<li class="is-empty" aria-hidden="true"><span class="gf-wf__other"><span class="gf-week__thumb"></span>' +
    '<span class="gf-week__name">&nbsp;</span><span class="gf-week__meta">&nbsp;</span></span></li>';
  function short(d) { return (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; }
  function loadFavs() {
    try { var a = JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); return Array.isArray(a) ? a.map(String) : []; } catch (e) { return []; }
  }

  function createReleaseWeek(root, cfg) {
    var svc = GF.gameService;
    var titleId = 'gf-sec-' + cfg.id + '-title';
    var data = null, byDay = {}, destroyed = false;
    var thisWeek = weekStart(new Date());
    var offset = 0;            // 이번 주 기준 몇 주 이동했는지
    var layout = cfg.layout === 'grid' ? 'grid' : 'focus';
    var selKey = null;         // focus 배치에서 왼쪽에 크게 보여줄 날짜 (YYYY-MM-DD)
    var minOff = 0, maxOff = 0;

    root.innerHTML =
      '<div class="container">' +
        '<div class="gf-sechead">' +
          '<div class="gf-sechead__text">' +
            '<p class="gf-sechead__kicker">' + esc(cfg.kicker) + '</p>' +
            '<h2 class="gf-section__title" id="' + titleId + '">' + esc(cfg.title) + '</h2>' +
            '<p class="gf-section__desc">' + esc(cfg.description) + '</p>' +
          '</div>' +
          '<div class="gf-sechead__actions">' +
            '<div class="gf-sechead__arrows">' +
              '<button type="button" class="gf-arrow" data-dir="-1" aria-label="지난주 출시 일정 보기">' + SVG('<path d="m15 18-6-6 6-6"/>') + '</button>' +
              '<button type="button" class="gf-arrow" data-dir="1" aria-label="다음 주 출시 일정 보기">' + SVG('<path d="m9 18 6-6-6-6"/>') + '</button>' +
            '</div>' +
            '<a class="gf-section__more" href="' + GF.routes.hrefOf('new') + '" aria-label="출시 캘린더 전체보기">전체보기' + SVG('<path d="m9 6 6 6-6 6"/>') + '</a>' +
          '</div>' +
        '</div>' +
        '<div class="gf-week__bar">' +
          '<p class="gf-week__range" aria-live="polite"></p>' +
          '<span class="gf-week__nowtag" aria-hidden="true">이번 주</span>' +
          '<button type="button" class="gf-week__thisweek" hidden>이번 주로 이동</button>' +
        '</div>' +
        '<div class="gf-section__body gf-week__body' + (layout === 'focus' ? ' gf-week__body--focus' : '') + '"></div>' +
        (cfg.note ? '<p class="gf-section__note">' + esc(cfg.note) + '</p>' : '') +
      '</div>';

    var body = root.querySelector('.gf-week__body');
    var rangeEl = root.querySelector('.gf-week__range');
    var thisWeekBtn = root.querySelector('.gf-week__thisweek');
    var nowTag = root.querySelector('.gf-week__nowtag');
    var arrows = Array.prototype.slice.call(root.querySelectorAll('.gf-arrow'));

    function gameHtml(x, favs) {
      var u = svc.imageUrls(x.id);
      var fav = favs.indexOf(x.id) !== -1;
      return '<li class="gf-week__game' + (fav ? ' is-fav' : '') + '">' +
        '<a class="gf-week__link" href="' + esc(GF.routes.gameHref(x.id)) + '">' +
          '<span class="gf-week__thumb"><img src="' + esc(u.thumb || u.header) + '" data-fallback="' + esc(u.header) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' +
            (fav ? '<span class="gf-week__star" aria-hidden="true">★</span>' : '') + '</span>' +
          '<span class="gf-week__name">' + esc(x.n) + (fav ? '<span class="sr-only"> (관심 게임)</span>' : '') + '</span>' +
          '<span class="gf-week__meta">' + (x.r ? '' : '<span class="gf-cal__soon">출시 예정</span>') + esc(x.k.slice(0, 2).join(' · ')) + '</span>' +
        '</a>' +
      '</li>';
    }

    function render() {
      var start = addDays(thisWeek, offset * 7), end = addDays(start, 6);
      // 글자·높이 통일(60차 후속 3): 날짜 범위 글자는 어느 주든 같고, 오른쪽 알약 자리만 '이번 주' 표시 ↔ '이번 주로 이동' 버튼으로 바뀜(같은 크기)
      rangeEl.innerHTML = short(start) + ' – ' + short(end) + (offset === 0 ? '<span class="sr-only"> (이번 주)</span>' : '');
      thisWeekBtn.hidden = offset === 0;
      nowTag.hidden = offset !== 0;
      arrows[0].disabled = offset <= minOff;
      arrows[1].disabled = offset >= maxOff;
      if (layout === 'focus') renderFocus(start, end); else renderGrid(start, end);
    }

    // ---------- 'focus' 배치 ----------
    function defaultDay(start) {
      var today = ymd(new Date()), keys = [], i;
      for (i = 0; i < 7; i++) keys.push(ymd(addDays(start, i)));
      if (keys.indexOf(today) !== -1 && (byDay[today] || []).length) return today;
      for (i = 0; i < 7; i++) if (keys[i] >= today && (byDay[keys[i]] || []).length) return keys[i];   // 오늘 이후 가장 가까운 날
      for (i = 6; i >= 0; i--) if ((byDay[keys[i]] || []).length) return keys[i];                       // 지난주면 가장 최근 날
      return null;
    }
    function dateLabel(key) {
      var p = key.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
      return { wd: WEEK[d.getDay()], dn: (d.getMonth() + 1) + '.' + d.getDate(), long: (d.getMonth() + 1) + '월 ' + d.getDate() + '일', day: d.getDay() };
    }
    function favMark(fav) { return fav ? '<span class="gf-week__star" aria-hidden="true">★</span>' : ''; }
    function srFav(fav) { return fav ? '<span class="sr-only"> (관심 게임)</span>' : ''; }

    function spotHtml(key, favs) {
      // 크기 고정(60차 후속 2): 어떤 날을 골라도 같은 뼈대(제목 줄 + 큰 카드 + 작은 칸 3개)라서 높이가 변하지 않음
      if (!key) return '<p class="gf-wf__spothead"><span class="gf-wf__count">이 주에는 출시 일정이 없어요.</span></p>' +
        '<div class="gf-wf__hero is-empty" aria-hidden="true"><span class="gf-wf__heroimg"></span><span class="gf-wf__herobody"><span class="gf-wf__heroname">&nbsp;</span><span class="gf-wf__herometa">&nbsp;</span></span></div>' +
        '<ul class="gf-wf__others" aria-hidden="true">' + EMPTY_SLOT + EMPTY_SLOT + EMPTY_SLOT + '</ul>';
      var list = byDay[key] || [], L = dateLabel(key), today = ymd(new Date());
      var top = list[0], u = svc.imageUrls(top.id), fav = favs.indexOf(top.id) !== -1;
      var rest = list.slice(1, 4), extra = list.length - 4;
      return '<p class="gf-wf__spothead"><span class="gf-wf__spotdate">' + L.long + ' (' + L.wd + ')</span>' +
          (key === today ? '<span class="gf-cal__todaytag">오늘</span>' : '') +
          '<span class="gf-wf__count">' + (key < today ? '출시된' : key === today ? '오늘 출시' : '출시 예정') + ' 게임 ' + list.length + '개</span>' +
          (extra > 0 ? '<a class="gf-week__more gf-wf__more" href="' + esc(GF.routes.hrefOf('new') + '?month=' + key.slice(0, 7)) + '" aria-label="' + L.long + ' 게임 ' + extra + '개 더 보기 (출시 캘린더)">' + extra + '개 더 보기' + SVG('<path d="m9 6 6 6-6 6"/>') + '</a>' : '') +
        '</p>' +
        '<a class="gf-wf__hero' + (fav ? ' is-fav' : '') + '" href="' + esc(GF.routes.gameHref(top.id)) + '">' +
          '<span class="gf-wf__heroimg"><img src="' + esc(u.header || u.thumb) + '" data-fallback="' + esc(u.thumb) + '" alt="" decoding="async" referrerpolicy="no-referrer">' + favMark(fav) + '</span>' +
          '<span class="gf-wf__herobody">' +
            '<span class="gf-wf__heroname">' + esc(top.n) + srFav(fav) + '</span>' +
            '<span class="gf-wf__herometa">' + (top.r ? '' : '<span class="gf-cal__soon">출시 예정</span>') + esc(top.k.slice(0, 3).join(' · ')) + '</span>' +
          '</span>' +
        '</a>' +
        '<ul class="gf-wf__others">' + rest.map(function (x) {
          var v = svc.imageUrls(x.id), f = favs.indexOf(x.id) !== -1;
          return '<li><a class="gf-wf__other' + (f ? ' is-fav' : '') + '" href="' + esc(GF.routes.gameHref(x.id)) + '">' +
            '<span class="gf-week__thumb"><img src="' + esc(v.thumb || v.header) + '" data-fallback="' + esc(v.header) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' + favMark(f) + '</span>' +
            '<span class="gf-week__name">' + esc(x.n) + srFav(f) + '</span>' +
            '<span class="gf-week__meta">' + (x.r ? '' : '<span class="gf-cal__soon">출시 예정</span>') + esc(x.k.slice(0, 2).join(' · ')) + '</span>' +
          '</a></li>';
        }).join('') + new Array(4 - rest.length).join(EMPTY_SLOT) + '</ul>';   // 게임이 3개보다 적으면 빈칸으로 자리 유지
    }

    function renderFocus(start, end) {
      var today = ymd(new Date()), favs = loadFavs();
      var inWeek = selKey && selKey >= ymd(start) && selKey <= ymd(end) && (byDay[selKey] || []).length;
      if (!inWeek) selKey = defaultDay(start);
      var days = '', total = 0;
      for (var i = 0; i < 7; i++) {
        var d = addDays(start, i), key = ymd(d), list = byDay[key] || [];
        total += list.length;
        var cls = 'gf-wf__day' + (key === today ? ' is-today' : '') + (key < today ? ' is-past' : '') + (i === 0 ? ' is-sun' : i === 6 ? ' is-sat' : '') + (key === selKey ? ' is-sel' : '');
        var date = '<span class="gf-wf__date"><span class="gf-week__wd">' + WEEK[i] + '</span><span class="gf-week__dn">' + (d.getMonth() + 1) + '.' + d.getDate() + '</span>' +
          (key === today ? '<span class="gf-cal__todaytag">오늘</span>' : '') + '</span>';
        if (!list.length) {
          days += '<li><div class="' + cls + ' is-none">' + date + '<span class="gf-wf__dayname">출시 없음</span></div></li>';
          continue;
        }
        var top = list[0], u = svc.imageUrls(top.id);
        days += '<li><button type="button" class="' + cls + '" data-day="' + key + '" aria-pressed="' + (key === selKey) + '">' + date +
          '<span class="gf-wf__daythumb"><img src="' + esc(u.thumb || u.header) + '" data-fallback="' + esc(u.header) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>' +
          '<span class="gf-wf__daytext"><span class="gf-wf__dayname">' + esc(top.n) + '</span>' +
            '<span class="gf-wf__daycount" aria-hidden="true"><span class="gf-wf__cnt-wide">' + (list.length > 1 ? '외 ' + (list.length - 1) + '개' : '1개') + '</span>' +
              '<span class="gf-wf__cnt-narrow">' + list.length + '개</span></span></span>' +
          '<span class="sr-only"> · 게임 ' + list.length + '개, 왼쪽에 크게 보기</span>' +
        '</button></li>';
      }
      body.innerHTML = '<div class="gf-wf">' +
          '<div class="gf-wf__spot" aria-live="polite">' + spotHtml(selKey, favs) + '</div>' +
          '<div class="gf-wf__side">' +
            '<p class="gf-wf__sidehead" aria-hidden="true">요일별 출시</p>' +
            '<ol class="gf-wf__days" aria-label="' + short(start) + '부터 ' + short(end) + '까지 출시 일정 (' + total + '개)">' + days + '</ol>' +
          '</div>' +
        '</div>';
      // 좁은 화면(날짜 칩 가로 스크롤)에서는 고른 날이 보이게
      var strip = body.querySelector('.gf-wf__days'), sel = body.querySelector('.gf-wf__day.is-sel');
      if (sel && strip.scrollWidth > strip.clientWidth + 1) strip.scrollLeft = Math.max(0, sel.parentNode.offsetLeft - strip.offsetLeft - 8);
    }

    // ---------- 'grid' 배치 (48차 원래 방식) ----------
    function renderGrid(start, end) {
      var today = ymd(new Date()), favs = loadFavs();

      var html = '', total = 0;
      for (var i = 0; i < 7; i++) {
        var d = addDays(start, i), key = ymd(d), list = byDay[key] || [];
        total += list.length;
        var extra = list.length - DAY_LIMIT;
        html += '<li class="gf-week__day' + (list.length ? '' : ' is-none') + (key === today ? ' is-today' : '') + (key < today ? ' is-past' : '') + (i === 0 ? ' is-sun' : i === 6 ? ' is-sat' : '') + '">' +
          '<p class="gf-week__date"><span class="gf-week__wd">' + WEEK[i] + '</span><span class="gf-week__dn">' + (d.getMonth() + 1) + '.' + d.getDate() + '</span>' +
            (key === today ? '<span class="gf-cal__todaytag">오늘</span>' : '') +
            '<span class="sr-only">' + (list.length ? ' · 게임 ' + list.length + '개' : ' · 출시 없음') + '</span></p>' +
          (list.length
            ? '<ul class="gf-week__games">' + list.slice(0, DAY_LIMIT).map(function (x) { return gameHtml(x, favs); }).join('') + '</ul>'
            : '<p class="gf-week__none" aria-hidden="true">출시 없음</p>') +
          (extra > 0 ? '<a class="gf-week__more" href="' + esc(GF.routes.hrefOf('new') + '?month=' + key.slice(0, 7)) + '" aria-label="' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 게임 ' + extra + '개 더 보기 (출시 캘린더)">+' + extra + '개 더</a>' : '') +
        '</li>';
      }
      body.innerHTML = '<ol class="gf-week__days" aria-label="' + short(start) + '부터 ' + short(end) + '까지 출시 일정 (' + total + '개)">' + html + '</ol>';

      // 좁은 화면(가로 스크롤)에서는 오늘 칸(다른 주면 첫 칸)이 보이게
      var scroller = body.querySelector('.gf-week__days');
      var focusDay = body.querySelector('.gf-week__day.is-today');
      if (scroller.scrollWidth > scroller.clientWidth + 1) scroller.scrollLeft = focusDay ? Math.max(0, focusDay.offsetLeft - scroller.offsetLeft - 8) : 0;
    }

    function load() {
      body.innerHTML = '<div class="gf-loading" role="status"><span class="gf-spinner" aria-hidden="true"></span>출시 일정을 불러오는 중…</div>';
      svc.getCalendar().then(function (c) {
        if (destroyed) return;
        data = c;
        byDay = {};
        (c.items || []).forEach(function (x) { if (x.d) (byDay[x.d] = byDay[x.d] || []).push(x); });
        Object.keys(byDay).forEach(function (k) { byDay[k].sort(function (a, b) { return a.p - b.p; }); });
        // 이동 범위: 데이터의 첫 달 1일 ~ 마지막 달 말일이 들어 있는 주까지
        var from = (c.from || '').split('-'), to = (c.to || '').split('-');
        if (from.length === 2 && to.length === 2) {
          var first = weekStart(new Date(+from[0], +from[1] - 1, 1));
          var last = weekStart(new Date(+to[0], +to[1], 0));
          minOff = Math.min(0, Math.round((first - thisWeek) / (7 * 86400000)));
          maxOff = Math.max(0, Math.round((last - thisWeek) / (7 * 86400000)));
        }
        render();
      }, function () {
        if (destroyed) return;
        body.innerHTML = '<div class="gf-state" role="alert"><p class="gf-state__text">출시 일정을 불러오지 못했습니다.</p>' +
          '<button type="button" class="gf-state__retry" data-act="retry">다시 시도</button></div>';
      });
    }

    function onClick(e) {
      var el = e.target.closest('button');
      if (!el || !root.contains(el)) return;
      if (el.classList.contains('gf-arrow') && data) { offset = Math.min(maxOff, Math.max(minOff, offset + Number(el.dataset.dir))); selKey = null; render(); }
      else if (el === thisWeekBtn && data) { offset = 0; selKey = null; render(); arrows[1].focus(); }
      else if (el.dataset.day && data) {
        selKey = el.dataset.day; render();
        var again = root.querySelector('.gf-wf__day[data-day="' + selKey + '"]');
        if (again) again.focus();   // 다시 그려도 키보드 위치 유지
      }
      else if (el.dataset.act === 'retry') load();
    }
    function onImgError(e) {
      var im = e.target;
      if (!im || im.tagName !== 'IMG' || !root.contains(im)) return;
      var next = im.dataset.fallback;
      if (next && next !== im.getAttribute('src')) { im.removeAttribute('data-fallback'); im.src = next; }
      else im.style.visibility = 'hidden';
    }
    // 신작 페이지에서 ☆를 바꾸고 메인으로 돌아오면 ★ 표시를 갱신 (같은 탭: hashchange, 다른 탭: storage)
    function refresh() { if (data && !destroyed) render(); }
    function onStorage(e) { if (e.key === FAV_KEY) refresh(); }

    root.addEventListener('click', onClick);
    root.addEventListener('error', onImgError, true);
    window.addEventListener('storage', onStorage);
    window.addEventListener('hashchange', refresh);
    load();

    return {
      destroy: function () {
        destroyed = true;
        root.removeEventListener('click', onClick);
        root.removeEventListener('error', onImgError, true);
        window.removeEventListener('storage', onStorage);
        window.removeEventListener('hashchange', refresh);
        root.innerHTML = '';
      }
    };
  }

  GF.createReleaseWeek = createReleaseWeek;
})(window.GameFinder = window.GameFinder || {});
