/* Simplified Chinese service pages.
   1. Process timelines: script.js only animates the first .process-timeline on a page,
      so each Simplified Chinese timeline gets .falling when it scrolls into view.
   2. Pages that exist only in Simplified Chinese (body[data-cn-fallback]) send
      Traditional Chinese and English readers to the closest page in their language. */
(function () {
  'use strict';

  function setupTimelines() {
    var timelines = document.querySelectorAll('[data-lang-only="zh-Hans"] .process-timeline');
    if (!timelines.length) return;
    if (!('IntersectionObserver' in window)) {
      timelines.forEach(function (el) { el.classList.add('falling'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) entry.target.classList.add('falling');
      });
    }, { rootMargin: '0px 0px -40% 0px' });
    timelines.forEach(function (el) { observer.observe(el); });
  }

  function setupFallback() {
    var target = document.body.getAttribute('data-cn-fallback');
    if (!target) return;
    var root = document.documentElement;

    function check() {
      if (root.getAttribute('lang') !== 'zh-Hans') window.location.replace(target);
    }

    check();
    new MutationObserver(check).observe(root, { attributes: true, attributeFilter: ['lang'] });
  }

  // Photo carousel: the centred slide is active, the neighbours peek at the sides.
  function setupCarousels() {
    document.querySelectorAll('[data-cn-carousel]').forEach(function (root) {
      var slides = Array.prototype.slice.call(root.querySelectorAll('.cn-g-slide'));
      var dotsWrap = root.querySelector('[data-dots]');
      var index = 0;
      if (!slides.length) return;

      var dots = slides.map(function (_, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'cn-dot';
        b.setAttribute('aria-label', (i + 1) + ' / ' + slides.length);
        b.addEventListener('click', function () { go(i); });
        dotsWrap.appendChild(b);
        return b;
      });

      function go(i) {
        var len = slides.length;
        index = (i + len) % len;
        slides.forEach(function (s, n) {
          var rel = (n - index + len) % len;
          if (rel > len / 2) rel -= len;
          s.style.setProperty('--rel', rel);
          s.classList.toggle('is-far', Math.abs(rel) > 1);
          s.classList.toggle('is-active', n === index);
          s.setAttribute('aria-hidden', n === index ? 'false' : 'true');
        });
        dots.forEach(function (d, n) { d.classList.toggle('is-active', n === index); });
      }

      root.querySelector('[data-prev]').addEventListener('click', function () { go(index - 1); });
      root.querySelector('[data-next]').addEventListener('click', function () { go(index + 1); });
      slides.forEach(function (s, n) {
        s.addEventListener('click', function () { if (n !== index) go(n); });
      });
      root.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') go(index - 1);
        if (e.key === 'ArrowRight') go(index + 1);
      });
      var startX = null;
      root.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
      root.addEventListener('touchend', function (e) {
        if (startX === null) return;
        var dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        startX = null;
      });
      go(0);
    });
  }

  // Compare tables: the lit column follows the pointer, a click locks it,
  // and it settles back on the Unique Logic column (.is-ul) after the pointer leaves.
  function setupCompareGlow() {
    document.querySelectorAll('.cn-tbl--compare .cn-st').forEach(function (table) {
      var rows = Array.prototype.slice.call(table.querySelectorAll('tr'));
      var home = rows[0] ? Array.prototype.findIndex.call(rows[0].children, function (c) { return c.classList.contains('is-ul'); }) : -1;
      if (home < 1) return;
      var locked = false;
      var timer = null;

      // Each lit column gets its own colour, like the 繁中 compare tables (first column stays cyan).
      var TONES = {
        2: ['0, 212, 232', '255, 168, 72'],
        3: ['0, 212, 232', '120, 156, 255', '255, 168, 72'],
        4: ['0, 212, 232', '120, 156, 255', '185, 118, 255', '255, 168, 72']
      };
      var cols = rows[0].children.length - 1;
      var tones = TONES[Math.min(Math.max(cols, 2), 4)];
      var wrap = table.closest('.cn-tbl') || table;

      function show(col) {
        wrap.style.setProperty('--mv', tones[(col - 1) % tones.length]);
        rows.forEach(function (row) {
          Array.prototype.forEach.call(row.children, function (cell, n) {
            cell.classList.toggle('is-on', n === col);
          });
        });
      }

      function clear() {
        if (timer) { window.clearTimeout(timer); timer = null; }
      }

      table.classList.add('cn-glow');
      show(home);

      rows.forEach(function (row) {
        Array.prototype.forEach.call(row.children, function (cell, n) {
          if (n === 0) return;
          cell.addEventListener('mouseenter', function () {
            clear();
            if (!locked) show(n);
          });
          cell.addEventListener('click', function () {
            clear();
            locked = n !== home || !locked;
            show(n);
          });
        });
      });

      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) { clear(); locked = false; show(home); }
          });
        }, { threshold: 0.05 }).observe(table);
      }

      table.addEventListener('mouseleave', function () {
        if (locked) return;
        clear();
        timer = window.setTimeout(function () { show(home); }, 3000);
      });
    });
  }

  setupFallback();
  setupTimelines();
  setupCarousels();
  setupCompareGlow();
})();
