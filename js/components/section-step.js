/*
 * 메인 화면 '휠 한 번 = 한 칸' 스크롤 (63차)
 *   const step = GameFinder.createSectionStep(mainEl, { header: '.gf-header', extra: [footerEl] });
 *   step.destroy()
 *
 * 멈춤 지점: 섹션마다 '시작'(헤더 바로 아래에 섹션 윗면) + 화면보다 긴 섹션은 '끝'(섹션 아랫면이 화면 아래에 닿는 위치)
 *   → 휠 한 번에 다음 멈춤 지점까지 부드럽게 이동. 긴 섹션도 잘리는 내용 없이 [시작 → 끝 → 다음 섹션 시작] 순서로 넘어감
 * 동작하는 경우만: 메인 화면이 보일 때 · 마우스 휠(트랙패드·터치는 평소대로) · 동작 줄이기 꺼짐 · Ctrl/Shift/Alt/⌘ 없음
 *   · 입력창이나 안에서 스크롤되는 영역 위가 아닐 때. 키보드·스크롤바는 그대로.
 * 끄기: main.js 에서 createSectionStep 줄을 지우면 됨
 */
(function (GF) {
  'use strict';

  var GAP = 12;             // 이만큼(px) 이내의 멈춤 지점은 같은 곳으로 봄
  var TRACKPAD_QUIET = 350; // 트랙패드로 보이는 입력 뒤 이 시간(ms) 동안은 평소 스크롤

  function createSectionStep(root, opts) {
    opts = opts || {};
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var mouse = window.matchMedia('(hover: hover) and (pointer: fine)');
    var anim = null;          // 진행 중인 이동 { raf }
    var lockUntil = 0;        // 이동이 끝난 직후 남은 휠 입력(관성)을 무시할 시각
    var trackpadUntil = 0;

    // 멈춤 지점(맨 위 제외)은 모두 스크롤된 위치라 '스크롤된 헤더' 높이를 씀 — 헤더는 맨 위 72px, 스크롤하면 64px(header.css .is-scrolled, 961px 이상)
    // 지금 높이를 그대로 쓰면 맨 위에서 계산한 지점과 스크롤 뒤 지점이 8px 어긋나 '한 칸'이 두 번으로 나뉨
    function headerH() {
      var h = opts.header && document.querySelector(opts.header);
      if (!h) return 0;
      if (window.matchMedia('(min-width: 961px)').matches) return 64;
      var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h'));
      return isNaN(v) ? h.getBoundingClientRect().height : v;
    }

    function stops() {
      var y = window.scrollY, hh = headerH(), vh = window.innerHeight;
      var max = document.documentElement.scrollHeight - vh;
      var els = Array.prototype.slice.call(root.children).filter(function (el) {
        return el.tagName === 'SECTION' && el.offsetHeight > 0;
      }).concat(opts.extra || []);
      var out = [0, max];
      els.forEach(function (el, i) {
        var r = el.getBoundingClientRect(), top = r.top + y, bottom = r.bottom + y;
        out.push(i === 0 ? 0 : top - hh);                       // 시작: 섹션 윗면이 헤더 바로 아래
        if (r.height > vh - hh) out.push(bottom - vh);          // 화면보다 길면 끝: 아랫면이 화면 아래
      });
      out = out.map(function (v) { return Math.round(Math.max(0, Math.min(max, v))); }).sort(function (a, b) { return a - b; });
      return out.filter(function (v, i) { return i === 0 || v - out[i - 1] > GAP; });
    }

    // 안에서 스크롤되는 요소(가로 목록 등) 위라면 그 요소가 먼저 스크롤하게 둠
    function innerScrollable(el, dy) {
      for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
        if (el.matches && el.matches('input, textarea, select, [contenteditable="true"]')) return true;
        var oy = getComputedStyle(el).overflowY;
        if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
          if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
        }
      }
      return false;
    }

    // 마우스 휠인지: 줄 단위(Firefox) 이거나, 세로로만 큰 한 칸(보통 100px 안팎). 트랙패드는 작은 값이 연달아 오고 가로값도 섞임
    function looksLikeWheel(e) {
      var now = Date.now();
      if (e.deltaMode === 1) return true;
      if (Math.abs(e.deltaX) > 0 || Math.abs(e.deltaY) < 40 || e.deltaY % 1 !== 0) { trackpadUntil = now + TRACKPAD_QUIET; return false; }
      return now >= trackpadUntil;
    }

    function stop() {
      if (anim) { cancelAnimationFrame(anim.raf); anim = null; }
    }

    function animateTo(target) {
      stop();
      var from = window.scrollY, dist = target - from;
      var dur = Math.max(420, Math.min(760, Math.abs(dist) * 0.55));
      var t0 = performance.now();
      anim = {};
      function frame(now) {
        var p = Math.min(1, (now - t0) / dur);
        var k = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;   // easeInOutCubic
        window.scrollTo(0, Math.round(from + dist * k));
        if (p < 1) anim.raf = requestAnimationFrame(frame);
        else { anim = null; lockUntil = Date.now() + 160; }
      }
      anim.raf = requestAnimationFrame(frame);
    }

    function onWheel(e) {
      if (root.hidden || reduce.matches || !mouse.matches) return;
      if (e.ctrlKey || e.shiftKey || e.altKey || e.metaKey || e.defaultPrevented || !e.deltaY) return;
      if (!looksLikeWheel(e)) { stop(); return; }
      if (innerScrollable(e.target, e.deltaY)) return;
      if (anim || Date.now() < lockUntil) { e.preventDefault(); return; }   // 이동 중·직후의 휠은 무시(한 번에 한 칸)
      var y = window.scrollY, list = stops(), target = null, i;
      if (e.deltaY > 0) { for (i = 0; i < list.length; i++) if (list[i] > y + GAP) { target = list[i]; break; } }
      else { for (i = list.length - 1; i >= 0; i--) if (list[i] < y - GAP) { target = list[i]; break; } }
      if (target === null) return;
      e.preventDefault();
      animateTo(target);
    }
    function onInterrupt() { stop(); }   // 키보드·마우스 클릭·터치가 오면 이동을 멈추고 사용자 조작을 따름

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onInterrupt);
    window.addEventListener('mousedown', onInterrupt);
    window.addEventListener('touchstart', onInterrupt, { passive: true });

    return {
      stops: stops,   // 확인용
      destroy: function () {
        stop();
        window.removeEventListener('wheel', onWheel, { passive: false });
        window.removeEventListener('keydown', onInterrupt);
        window.removeEventListener('mousedown', onInterrupt);
        window.removeEventListener('touchstart', onInterrupt, { passive: true });
      }
    };
  }

  GF.createSectionStep = createSectionStep;
})(window.GameFinder = window.GameFinder || {});
