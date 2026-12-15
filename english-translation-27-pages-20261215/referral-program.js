/* Referral page: SERVICES card rail. Native scroll-snap handles touch swipe; mouse drag, arrows and dots are added here. */
(function () {
  function setup(root) {
    var track = root.querySelector('.ref-svc-track');
    var cards = Array.prototype.slice.call(track.children);
    var dotsWrap = root.querySelector('[data-dots]');
    var prev = root.querySelector('[data-prev]');
    var next = root.querySelector('[data-next]');
    var dots = [];
    var index = 0;
    var pages = [];
    if (!cards.length) return;

    function step() {
      return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
    }

    function visibleCount() {
      var visible = Math.max(1, Math.round(track.clientWidth / step()));
      return Math.min(visible, cards.length);
    }

    function maxStart() {
      return Math.max(0, cards.length - visibleCount());
    }

    function buildPages() {
      var visible = visibleCount();
      var last = maxStart();
      var starts = [];
      for (var i = 0; i <= last; i += visible) starts.push(i);
      if (starts[starts.length - 1] !== last) starts.push(last);
      pages = starts;
    }

    function buildDots() {
      buildPages();
      var count = pages.length;
      if (dots.length === count) return;
      dotsWrap.innerHTML = '';
      dots = [];
      for (var i = 0; i < count; i++) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'sem-dot';
        b.setAttribute('aria-label', (i + 1) + ' / ' + count);
        b.addEventListener('click', go.bind(null, i));
        dotsWrap.appendChild(b);
        dots.push(b);
      }
    }

    function sync() {
      var max = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= max - 4) {
        index = dots.length - 1;
      } else {
        var approxCard = Math.round(track.scrollLeft / step());
        index = pages.reduce(function (best, start, n) {
          return Math.abs(start - approxCard) < Math.abs(pages[best] - approxCard) ? n : best;
        }, 0);
      }
      index = Math.min(Math.max(index, 0), dots.length - 1);
      dots.forEach(function (d, n) {
        d.classList.toggle('is-active', n === index);
        if (n === index) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
      prev.disabled = false;
      next.disabled = false;
    }

    function go(i) {
      var target = (i + dots.length) % dots.length;
      track.scrollTo({ left: pages[target] * step(), behavior: 'smooth' });
    }

    prev.addEventListener('click', function () { go(index - 1); });
    next.addEventListener('click', function () { go(index + 1); });

    var raf = 0;
    track.addEventListener('scroll', function () {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(sync);
    }, { passive: true });

    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    });

    var dragX = 0;
    var dragLeft = 0;
    var dragging = false;
    var moved = false;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dragging = true;
      moved = false;
      dragX = e.clientX;
      dragLeft = track.scrollLeft;
      track.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - dragX;
      if (Math.abs(dx) > 4) moved = true;
      track.scrollLeft = dragLeft - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!dragging) return;
      dragging = false;
      track.classList.remove('is-dragging');
      sync();
      go(index);
    });
    track.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
    }, true);

    var hintY = function () {
      var media = cards[0].querySelector('.ref-svc-media');
      var y = cards[0].offsetTop + (media ? media.offsetTop + media.offsetHeight / 2 : cards[0].offsetHeight / 2);
      root.style.setProperty('--ref-hint-y', y + 'px');
    };
    ['prev', 'next'].forEach(function (dir) {
      var hint = document.createElement('span');
      hint.className = 'ref-svc-hint ref-svc-hint--' + dir;
      hint.setAttribute('aria-hidden', 'true');
      hint.innerHTML = '<svg fill="none" height="18" viewBox="0 0 20 20" width="18"><path d="' +
        (dir === 'prev' ? 'M12 4L6 10L12 16' : 'M8 4L14 10L8 16') +
        '" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
      root.appendChild(hint);
    });
    hintY();
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var hintObserver = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        hintY();
        root.classList.add('is-hinting');
        hintObserver.disconnect();
      }, { rootMargin: '-45% 0px -45% 0px' });
      hintObserver.observe(track);
    }

    window.addEventListener('resize', function () { buildDots(); sync(); hintY(); });
    buildDots();
    sync();
  }

  function setupWaysGlow() {
    var root = document.querySelector('.ref-ways');
    if (!root) return;

    var cards = Array.prototype.slice.call(root.querySelectorAll('.sem-why-card'));
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var index = 0;
    var timer = null;
    if (!cards.length) return;

    function show(next) {
      index = (next + cards.length) % cards.length;
      cards.forEach(function (card, i) {
        card.classList.toggle('is-active', i === index);
      });
    }

    function stop(clearActive) {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
      if (clearActive) {
        cards.forEach(function (card) { card.classList.remove('is-active'); });
      }
    }

    function start() {
      if (reducedMotion.matches || timer) return;
      show(index);
      timer = window.setInterval(function () { show(index + 1); }, 1800);
    }

    cards.forEach(function (card, i) {
      card.addEventListener('mouseenter', function () {
        stop(false);
        show(i);
      });
      card.addEventListener('mouseleave', start);
      card.addEventListener('focusin', function () {
        stop(false);
        show(i);
      });
      card.addEventListener('focusout', start);
    });

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) start();
        else stop(true);
      }, { threshold: 0.35 });
      observer.observe(root);
    } else {
      start();
    }
  }

  function setupPlanArrowReveal(stack) {
    if (!stack) return;

    var compare = document.querySelector('.sem-mv-wrap');
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var observers = [];
    var shown = false;
    var checkStack = function () {
      var rect = stack.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) show(250);
    };

    function show(delay) {
      if (shown) return;
      shown = true;
      observers.forEach(function (observer) { observer.disconnect(); });
      window.removeEventListener('scroll', checkStack);
      window.removeEventListener('resize', checkStack);
      window.setTimeout(function () {
        stack.classList.add('is-arrow-ready');
      }, delay);
    }

    if (reducedMotion.matches || !compare || !('IntersectionObserver' in window)) {
      show(0);
      return;
    }

    var compareObserver = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      show(950);
    }, { threshold: 0.45 });
    compareObserver.observe(compare);
    observers.push(compareObserver);

    var stackObserver = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      show(250);
    }, { threshold: 0 });
    stackObserver.observe(stack);
    observers.push(stackObserver);

    window.addEventListener('scroll', checkStack, { passive: true });
    window.addEventListener('resize', checkStack);
    window.setTimeout(checkStack, 100);
    window.setTimeout(checkStack, 700);
  }

  function init() {
    document.querySelectorAll('[data-ref-carousel]').forEach(setup);
    setupWaysGlow();

    var stack = document.querySelector('.ref-plan-stack');
    var col = document.querySelector('.sem-mv thead th:nth-child(2)');
    if (stack && col) {
      var placeArrow = function () {
        if (!col.offsetWidth) { stack.style.removeProperty('--plan-arrow-x'); return; }
        var c = col.getBoundingClientRect();
        stack.style.setProperty('--plan-arrow-x', (c.left + c.width / 2 - stack.getBoundingClientRect().left) + 'px');
      };
      placeArrow();
      window.addEventListener('resize', placeArrow);
    }
    setupPlanArrowReveal(stack);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
