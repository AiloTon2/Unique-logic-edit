/* Simplified Chinese home.
   1. Comparison table: one column is lit at a time. Unique Logic (first column)
      is the resting state. Hover or tap previews the others and returns to it.
      A short sweep plays on first view.
   2. Process timeline: adds .falling when it scrolls into view, like the other pages. */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setupCompare() {
    var wrap = document.querySelector('.cn-mv-wrap');
    if (!wrap) return;

    var rows = Array.prototype.slice.call(wrap.querySelectorAll('tr'));
    var UL = 1;
    var locked = false;
    var resetTimer = null;
    var sweepTimers = [];

    function show(col, lock) {
      if (resetTimer) { window.clearTimeout(resetTimer); resetTimer = null; }
      locked = !!lock && col !== UL;
      rows.forEach(function (row) {
        Array.prototype.forEach.call(row.children, function (cell, n) {
          cell.classList.toggle('is-on', n === col);
        });
      });
      wrap.classList.toggle('is-ul-on', col === UL);
    }

    function stopSweep() {
      sweepTimers.forEach(function (t) { window.clearTimeout(t); });
      sweepTimers = [];
    }

    function sweep() {
      stopSweep();
      [2, 3, UL].forEach(function (col, n) {
        sweepTimers.push(window.setTimeout(function () { show(col, false); }, n * 700));
      });
    }

    rows.forEach(function (row) {
      Array.prototype.forEach.call(row.children, function (cell, n) {
        if (n === 0) return;
        cell.addEventListener('mouseenter', function () {
          stopSweep();
          if (!locked) show(n, false);
        });
        cell.addEventListener('click', function () {
          stopSweep();
          show(n, true);
        });
      });
    });

    wrap.addEventListener('mouseleave', function () {
      if (locked) return;
      resetTimer = window.setTimeout(function () { show(UL, false); }, 1800);
    });

    show(UL, false);

    if (reduced || !('IntersectionObserver' in window)) return;

    var played = false;
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !played) {
          played = true;
          window.setTimeout(sweep, 500);
        }
        if (!entry.isIntersecting && played) {
          played = false;
          stopSweep();
          locked = false;
          show(UL, false);
        }
      });
    }, { threshold: 0.45 }).observe(wrap);
  }

  function setupTimeline() {
    var timeline = document.querySelector('.cn-timeline');
    if (!timeline) return;
    if (reduced || !('IntersectionObserver' in window)) {
      timeline.classList.add('falling');
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      timeline.classList.add('falling');
      observer.disconnect();
    }, { threshold: 0.2 });
    observer.observe(timeline);
  }

  function setupArrow() {
    var arrow = document.querySelector('.cn-arrow');
    var section = arrow && arrow.closest('section');
    if (!section) return;
    if (reduced || !('IntersectionObserver' in window)) {
      section.classList.add('is-arrow-ready');
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      section.classList.add('is-arrow-ready');
      observer.disconnect();
    }, { threshold: 0.3 });
    observer.observe(arrow);
  }

  setupCompare();
  setupTimeline();
  setupArrow();
})();
