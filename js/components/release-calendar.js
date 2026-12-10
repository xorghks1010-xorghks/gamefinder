/*
 * 신작 페이지 (#/new) — 월간 출시 캘린더
 *   등록: GameFinder.pageFactories.new = function (rootEl) { return { show, hide, destroy } }  (main.js 가 <main id="page-new"> 를 만들어 넘김)
 *
 * 데이터: gameService.getCalendar() — scripts/fetch-calendar.mjs 가 미리 받아 둔 Steam 출시 예정작 + 지난달 이후 출시된 인기 신작
 *   item = { id, n, d(YYYY-MM-DD) | m(YYYY-MM, 월만 정해진 게임), r(1=출시됨), p(인기 순서), s[세부 분류], k[태그], img }
 *
 * 주소 = 상태: #/new?month=2027-01&sub=fps,horror&show=upcoming|fav  (기본값은 생략: 이번 달·분류 없음·전체)
 * 맞춤: ☆ 관심 게임은 이 브라우저(localStorage)에만 저장 — 로그인·서버 없음. '관심 게임' 보기는 별표한 게임만 보여줌.
 * 화면: 넓은 화면은 7열 달력(칸마다 DAY_LIMIT 개 + '+N개 더'), 좁은 화면(720px 이하)은 게임이 있는 날만 세로 목록 (CSS 로 전환)
 */
(function (GF) {
  'use strict';

  var esc = GF.utils.escapeHtml;
  var BASE_TITLE = 'GameFinder';
  var DOC_TITLE = '신작 출시 캘린더';
  var DAY_LIMIT = 2;          // 날짜 칸에 처음 보이는 게임 수 (나머지는 '+N개 더')
  var FAV_KEY = 'gf-cal-favs';
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  var SUBS = [
    { id: 'fps', label: 'FPS' }, { id: 'tps', label: '3인칭 슈터' }, { id: 'shooter', label: '슈터' }, { id: 'battleroyale', label: '배틀로얄' },
    { id: 'horror', label: '공포' }, { id: 'puzzle', label: '퍼즐' }, { id: 'platformer', label: '플랫폼' }, { id: 'fighting', label: '격투' },
    { id: 'roguelike', label: '로그라이크' }, { id: 'soulslike', label: '소울라이크' }, { id: 'metroidvania', label: '메트로배니아' },
    { id: 'openworld', label: '오픈 월드' }, { id: 'survival', label: '생존' }, { id: 'sandbox', label: '샌드박스' },
    { id: 'turnbased', label: '턴제' }, { id: 'citybuilder', label: '도시 건설' }, { id: 'storyrich', label: '스토리 중심' }
  ];
  var SUB_IDS = SUBS.map(function (s) { return s.id; });
  var SHOWS = [{ id: 'all', label: '전체' }, { id: 'upcoming', label: '출시 예정' }, { id: 'fav', label: '☆ 관심 게임' }];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function ymdOf(d) { return ymOf(d) + '-' + pad(d.getDate()); }
  function addMonth(ym, n) { var p = ym.split('-'); return ymOf(new Date(+p[0], +p[1] - 1 + n, 1)); }
  function monthLabel(ym) { var p = ym.split('-'); return p[0] + '년 ' + (+p[1]) + '월'; }

  function loadFavs() {
    try { var a = JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); return Array.isArray(a) ? a.map(String) : []; } catch (e) { return []; }
  }
  function saveFavs(list) { try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch (e) { /* 저장 불가(사생활 보호 모드 등) — 이번 방문에서만 유지 */ } }

  function createReleaseCalendar(root) {
    var svc = GF.gameService;
    var data = null, loading = false;
    var favs = loadFavs();
    var f = { month: '', sub: [], show: 'all' };
    var openDays = {};        // '+N개 더'로 펼친 날짜 (같은 달 안에서만 유지)
    var pendingFocus = false;

    root.innerHTML =
      '<div class="gf-page__head"><div class="container">' +
        '<p class="gf-sechead__kicker">02 · NEW RELEASES</p>' +
        '<h1 class="gf-section__title gf-page__title" tabindex="-1">출시 캘린더</h1>' +
        '<p class="gf-section__desc">이번 달 출시된 신작과 곧 나올 PC 게임을 날짜별로 확인하고, 관심 있는 게임에 ☆를 눌러 나만의 캘린더로 모아 보세요.</p>' +
        '<div class="gf-page__tools is-stacked">' +
          '<div class="gf-toolgroup"><span class="gf-toolgroup__title">보기</span>' +
            '<div class="gf-chips" role="group" aria-label="보기 선택">' +
              SHOWS.map(function (o) { return '<button type="button" class="gf-chip" data-param="show" data-value="' + o.id + '" aria-pressed="false">' + esc(o.label) + '</button>'; }).join('') +
            '</div></div>' +
          '<div class="gf-toolgroup"><span class="gf-toolgroup__title">세부 분류</span>' +
            '<div class="gf-chips" role="group" aria-label="세부 분류 선택 (여러 개 선택 가능)">' +
              SUBS.map(function (o) { return '<button type="button" class="gf-chip" data-param="sub" data-value="' + o.id + '" aria-pressed="false">' + esc(o.label) + '</button>'; }).join('') +
            '</div></div>' +
        '</div>' +
      '</div></div>' +
      '<div class="container gf-page__body gf-cal">' +
        '<div class="gf-cal__nav">' +
          '<button type="button" class="gf-cal__navbtn" data-act="prev" aria-label="이전 달">‹</button>' +
          '<h2 class="gf-cal__month" aria-live="polite"></h2>' +
          '<button type="button" class="gf-cal__navbtn" data-act="next" aria-label="다음 달">›</button>' +
          '<button type="button" class="gf-cal__today" data-act="today">이번 달</button>' +
        '</div>' +
        '<p class="gf-page__count" role="status"></p>' +
        '<p class="gf-page__notice" hidden></p>' +
        '<div class="gf-cal__view"></div>' +
        '<p class="gf-section__note">' +
          '데이터: Steam(출시 예정작은 Steam 인기 출시 예정 상위 2,000개, 출시된 게임은 지난달 1일 이후 출시된 인기 신작 중 Steam 리뷰 50개 이상 — 출시 7일 이내는 10개 이상). ' +
          '하루 한 번 미리 받아 둔 정보라 실시간이 아니며, 날짜는 한국 시간 기준입니다(Steam 상점 페이지는 미국 시간 기준이라 하루 다르게 보일 수 있음). Steam 맞춤 캘린더처럼 계정의 찜·라이브러리에 맞춘 추천은 로그인이 필요해 제공하지 않습니다. ' +
          '출시일이 분기·연도로만 정해졌거나 ‘출시 예정’·‘발표 예정’인 게임은 날짜를 알 수 없어 넣지 않았고, 월만 정해진 게임은 달력 아래 ‘날짜 미정’에 모았습니다. ' +
          '세부 분류는 Steam 사용자 태그에서 가져와 정확하지 않을 수 있습니다. ☆ 관심 게임은 이 브라우저에만 저장됩니다.' +
        '</p>' +
      '</div>';

    var titleEl = root.querySelector('.gf-page__title');
    var monthEl = root.querySelector('.gf-cal__month');
    var countEl = root.querySelector('.gf-page__count');
    var noticeEl = root.querySelector('.gf-page__notice');
    var viewEl = root.querySelector('.gf-cal__view');
    var prevBtn = root.querySelector('[data-act="prev"]');
    var nextBtn = root.querySelector('[data-act="next"]');
    var todayBtn = root.querySelector('[data-act="today"]');
    var chipEls = Array.prototype.slice.call(root.querySelectorAll('.gf-chip'));

    // ---------- 주소 ↔ 상태 ----------
    function todayYm() { return ymOf(new Date()); }
    function clampYm(ym) {
      if (!data) return ym;
      if (ym < data.from) return data.from;
      if (ym > data.to) return data.to;
      return ym;
    }
    function parse(params) {
      var month = /^\d{4}-(0[1-9]|1[0-2])$/.test(params.month || '') ? params.month : todayYm();
      var sub = String(params.sub || '').split(',').filter(function (s, i, a) { return SUB_IDS.indexOf(s) !== -1 && a.indexOf(s) === i; });
      var show = SHOWS.some(function (o) { return o.id === params.show; }) ? params.show : 'all';
      return { month: clampYm(month), sub: sub, show: show };
    }
    function hrefFor(next) {
      var qs = [];
      if (next.month !== clampYm(todayYm())) qs.push('month=' + next.month);
      if (next.sub.length) qs.push('sub=' + next.sub.join(','));
      if (next.show !== 'all') qs.push('show=' + next.show);
      return GF.routes.hrefOf('new') + (qs.length ? '?' + qs.join('&') : '');
    }
    function go(next) {
      var href = hrefFor(next);
      if (location.hash === href) { f = next; render(); }
      else location.hash = href;
    }
    function withChange(k, v) { var n = { month: f.month, sub: f.sub.slice(), show: f.show }; n[k] = v; return n; }

    // ---------- 그리기 ----------
    function matches(x) {
      if (f.show === 'fav' && favs.indexOf(x.id) === -1) return false;
      if (f.show === 'upcoming' && x.r) return false;
      if (f.sub.length && !f.sub.some(function (s) { return x.s.indexOf(s) !== -1; })) return false;
      return true;
    }

    function gameHtml(x, hidden) {
      var u = svc.imageUrls(x.id);
      var on = favs.indexOf(x.id) !== -1;
      var meta = (x.r ? '' : '<span class="gf-cal__soon">출시 예정</span>') + esc(x.k.slice(0, 2).join(' · '));
      return '<li class="gf-cal__game' + (on ? ' is-fav' : '') + '"' + (hidden ? ' data-extra' : '') + '>' +
        '<a class="gf-cal__link" href="' + esc(GF.routes.gameHref(x.id)) + '">' +
          '<span class="gf-cal__thumb"><img src="' + esc(u.thumb || u.header) + '" data-fallback="' + esc(u.header) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>' +
          '<span class="gf-cal__text"><span class="gf-cal__name">' + esc(x.n) + '</span><span class="gf-cal__meta">' + meta + '</span></span>' +
        '</a>' +
        '<button type="button" class="gf-cal__fav" data-fav="' + esc(x.id) + '" aria-pressed="' + on + '" aria-label="' + esc(x.n) + ' 관심 게임' + (on ? '에서 빼기' : '에 추가') + '">' + (on ? '★' : '☆') + '</button>' +
      '</li>';
    }

    function render() {
      chipEls.forEach(function (c) {
        var on = c.dataset.param === 'show' ? f.show === c.dataset.value : f.sub.indexOf(c.dataset.value) !== -1;
        c.setAttribute('aria-pressed', String(on));
      });
      monthEl.textContent = monthLabel(f.month);
      document.title = DOC_TITLE + ' — ' + BASE_TITLE;
      if (!data) return;

      prevBtn.disabled = f.month <= data.from;
      nextBtn.disabled = f.month >= data.to;
      var thisMonth = clampYm(todayYm());
      todayBtn.hidden = f.month === thisMonth;

      var today = ymdOf(new Date());
      var inMonth = data.items.filter(function (x) { return (x.d || x.m).slice(0, 7) === f.month; });
      var shown = inMonth.filter(matches);
      var byDay = {}, undated = [];
      shown.forEach(function (x) {
        if (x.d) (byDay[x.d] = byDay[x.d] || []).push(x);
        else undated.push(x);
      });
      Object.keys(byDay).forEach(function (k) { byDay[k].sort(function (a, b) { return a.p - b.p; }); });
      undated.sort(function (a, b) { return a.p - b.p; });

      var released = shown.filter(function (x) { return x.r; }).length;
      countEl.textContent = (shown.length
        ? monthLabel(f.month) + ' ' + shown.length + '개' + (released ? ' (출시 ' + released + ' · 출시 예정 ' + (shown.length - released) + ')' : '')
        : monthLabel(f.month) + ' 0개') + (data.asOf ? ' · 기준일 ' + data.asOf.replace(/-/g, '.') : '');

      // 안내: 관심 게임이 없음 / 조건에 맞는 게임 없음
      var msg = '';
      // 관심 게임 보기: 다른 달에 있는 관심 게임으로 바로 가는 링크
      var otherMonths = {};
      if (f.show === 'fav') data.items.forEach(function (x) {
        var ym = (x.d || x.m).slice(0, 7);
        if (ym !== f.month && matches(x)) otherMonths[ym] = (otherMonths[ym] || 0) + 1;
      });
      var others = Object.keys(otherMonths).sort().map(function (ym) {
        return '<a href="' + esc(hrefFor({ month: ym, sub: f.sub, show: 'fav' })) + '">' + monthLabel(ym) + ' ' + otherMonths[ym] + '개</a>';
      }).join(' ');
      if (f.show === 'fav' && !favs.length) msg = '아직 관심 게임이 없어요. 게임 옆의 ☆를 누르면 여기에 모아 보여드려요.';
      else if (others) msg = (shown.length ? '다른 달의 관심 게임:' : '이 달에는 관심 게임이 없어요. 다른 달의 관심 게임:') + ' ' + others;
      else if (!shown.length && (f.sub.length || f.show !== 'all')) msg = '이 달에는 조건에 맞는 게임이 없어요. <a href="' + esc(hrefFor({ month: f.month, sub: [], show: 'all' })) + '">조건 초기화</a>';
      else if (!shown.length) msg = '이 달에는 표시할 게임이 없어요.';
      noticeEl.innerHTML = msg;
      noticeEl.hidden = !msg;

      // 달력: 그 달 1일의 요일만큼 앞을 비우고, 마지막 주를 채움
      var p = f.month.split('-'), y = +p[0], mo = +p[1] - 1;
      var first = new Date(y, mo, 1).getDay(), days = new Date(y, mo + 1, 0).getDate();
      var cells = '';
      for (var i = 0; i < first; i++) cells += '<li class="gf-cal__day is-blank" aria-hidden="true"></li>';
      for (var d = 1; d <= days; d++) {
        var key = f.month + '-' + pad(d), list = byDay[key] || [], wd = (first + d - 1) % 7;
        var open = !!openDays[key], extra = list.length - DAY_LIMIT;
        cells += '<li class="gf-cal__day' + (list.length ? '' : ' is-empty') + (key === today ? ' is-today' : '') + (key < today ? ' is-past' : '') +
                 (wd === 0 ? ' is-sun' : wd === 6 ? ' is-sat' : '') + (open ? ' is-open' : '') + '">' +
          '<p class="gf-cal__date"><span class="gf-cal__dnum">' + d + '</span>' +
            '<span class="gf-cal__dfull">' + (mo + 1) + '월 ' + d + '일 (' + WEEK[wd] + ')</span>' +
            (key === today ? '<span class="gf-cal__todaytag">오늘</span>' : '') +
            (list.length ? '<span class="sr-only"> · 게임 ' + list.length + '개</span>' : '') +
          '</p>' +
          (list.length ? '<ul class="gf-cal__games">' + list.map(function (x, k) { return gameHtml(x, k >= DAY_LIMIT); }).join('') + '</ul>' : '') +
          (extra > 0 ? '<button type="button" class="gf-cal__more" data-day="' + key + '" aria-expanded="' + open + '">' + (open ? '접기' : '+' + extra + '개 더') + '</button>' : '') +
        '</li>';
      }
      var tail = (7 - (first + days) % 7) % 7;
      for (var t = 0; t < tail; t++) cells += '<li class="gf-cal__day is-blank" aria-hidden="true"></li>';

      viewEl.innerHTML =
        '<div class="gf-cal__week" aria-hidden="true">' + WEEK.map(function (w, k) { return '<span' + (k === 0 ? ' class="is-sun"' : k === 6 ? ' class="is-sat"' : '') + '>' + w + '</span>'; }).join('') + '</div>' +
        '<ol class="gf-cal__grid" aria-label="' + monthLabel(f.month) + ' 출시 일정">' + cells + '</ol>' +
        (undated.length
          ? '<section class="gf-cal__undated" aria-labelledby="gf-cal-undated">' +
              '<h3 id="gf-cal-undated" class="gf-cal__subtitle">날짜 미정 · ' + (mo + 1) + '월 중 출시 예정 <span>' + undated.length + '개</span></h3>' +
              '<ul class="gf-cal__games gf-cal__games--rows">' + undated.map(function (x) { return gameHtml(x, false); }).join('') + '</ul>' +
            '</section>'
          : '');

      if (pendingFocus) { pendingFocus = false; titleEl.focus({ preventScroll: true }); }
    }

    function showError() {
      countEl.textContent = '';
      noticeEl.hidden = true;
      viewEl.innerHTML = '<div class="gf-state" role="alert"><p class="gf-state__text">출시 일정을 불러오지 못했습니다.</p>' +
        '<button type="button" class="gf-state__retry" data-act="retry">다시 시도</button></div>';
    }
    function showLoading() {
      viewEl.innerHTML = '<div class="gf-loading" role="status"><span class="gf-spinner" aria-hidden="true"></span>출시 일정을 불러오는 중…</div>';
    }

    function ensureData(cb) {
      if (data) return cb();
      if (loading) return;
      loading = true;
      showLoading();
      svc.getCalendar().then(function (c) {
        loading = false;
        data = c && c.items ? c : { items: [] };
        if (!data.from || !data.to) { data.from = data.to = todayYm(); }
        cb();
      }, function () {
        loading = false;
        showError();
      });
    }

    // ---------- 이벤트 ----------
    function onClick(e) {
      var el = e.target.closest('button');
      if (!el || !root.contains(el)) return;
      if (el.dataset.fav) {   // ☆ 관심 게임 추가/빼기 (주소는 그대로, 화면만 다시 그림)
        var id = el.dataset.fav, i = favs.indexOf(id);
        if (i === -1) favs.push(id); else favs.splice(i, 1);
        saveFavs(favs);
        render();
        var again = viewEl.querySelector('[data-fav="' + id + '"]');
        if (again) again.focus();
        return;
      }
      if (el.classList.contains('gf-cal__more')) {
        var key = el.dataset.day;
        openDays[key] = !openDays[key];
        render();
        var btn = viewEl.querySelector('.gf-cal__more[data-day="' + key + '"]');
        if (btn) btn.focus();
        return;
      }
      if (el.classList.contains('gf-chip')) {
        if (el.dataset.param === 'show') go(withChange('show', el.dataset.value));
        else {
          var v = el.dataset.value, sub = f.sub.slice(), k = sub.indexOf(v);
          if (k === -1) sub.push(v); else sub.splice(k, 1);
          go(withChange('sub', sub));
        }
        return;
      }
      var act = el.dataset.act;
      if (act === 'prev' || act === 'next') { openDays = {}; go(withChange('month', clampYm(addMonth(f.month, act === 'prev' ? -1 : 1)))); }
      else if (act === 'today') { openDays = {}; go(withChange('month', clampYm(todayYm()))); }
      else if (act === 'retry') ensureData(render);
    }

    // 작은 캡슐 이미지가 없으면 가로 이미지로, 그것도 없으면 숨김 (error 는 버블링되지 않아 capture 로 위임)
    function onImgError(e) {
      var im = e.target;
      if (!im || im.tagName !== 'IMG' || !root.contains(im)) return;
      var next = im.dataset.fallback;
      if (next && next !== im.getAttribute('src')) { im.removeAttribute('data-fallback'); im.src = next; }
      else im.style.visibility = 'hidden';
    }

    // 다른 탭에서 관심 게임을 바꾸면 반영
    function onStorage(e) { if (e.key === FAV_KEY) { favs = loadFavs(); if (data && !root.hidden) render(); } }

    root.addEventListener('click', onClick);
    root.addEventListener('error', onImgError, true);
    window.addEventListener('storage', onStorage);

    return {
      show: function (params, opts) {
        if (opts && opts.focus) pendingFocus = true;
        var raw = params || {};
        ensureData(function () {
          var next = parse(raw);
          if (next.month !== f.month) openDays = {};
          f = next;
          render();
        });
        document.title = DOC_TITLE + ' — ' + BASE_TITLE;
      },
      hide: function () { document.title = BASE_TITLE; },
      destroy: function () {
        root.removeEventListener('click', onClick);
        root.removeEventListener('error', onImgError, true);
        window.removeEventListener('storage', onStorage);
        root.innerHTML = '';
      }
    };
  }

  GF.pageFactories = GF.pageFactories || {};
  GF.pageFactories['new'] = createReleaseCalendar;
})(window.GameFinder = window.GameFinder || {});
