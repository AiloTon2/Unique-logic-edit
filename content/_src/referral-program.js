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

    window.addEventListener('resize', function () { buildDots(); sync(); });
    buildDots();
    sync();
  }

  function init() {
    document.querySelectorAll('[data-ref-carousel]').forEach(setup);
    document.querySelectorAll('.sem-vs-wrap').forEach(function (wrap) {
      wrap.addEventListener('pointermove', function (event) {
        var rect = wrap.getBoundingClientRect();
        wrap.style.setProperty('--ref-glow-x', (event.clientX - rect.left) + 'px');
        wrap.style.setProperty('--ref-glow-y', (event.clientY - rect.top) + 'px');
        wrap.classList.add('is-ref-glowing');
      });
      wrap.addEventListener('pointerleave', function () {
        wrap.classList.remove('is-ref-glowing');
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
