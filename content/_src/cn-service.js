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
  // Phones: the first time a compare table's first group reaches the middle of the screen, a dot and ring
  // pulse on one card to say "tap to switch" (same cue as the 繁中 compare tables).
  function setupTapHint(table, home) {
    var firstRow = table.querySelector('tbody tr');
    if (!firstRow || !('IntersectionObserver' in window)) return;
    if (!window.matchMedia('(max-width: 768px)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var hintCell = null;
    Array.prototype.forEach.call(firstRow.children, function (cell, n) {
      if (!hintCell && n > 0 && n !== home) hintCell = cell;
    });
    if (!hintCell) return;

    function stopHint() {
      firstRow.classList.remove('is-tap-hint');
    }

    var observer = new IntersectionObserver(function (entries) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
      observer.disconnect();
      var rowBox = firstRow.getBoundingClientRect();
      var cellBox = hintCell.getBoundingClientRect();
      firstRow.style.setProperty('--tap-x', (cellBox.right - rowBox.left - firstRow.clientLeft - 72) + 'px');
      firstRow.style.setProperty('--tap-y', (cellBox.bottom - rowBox.top - firstRow.clientTop - 18) + 'px');
      firstRow.classList.add('is-tap-hint');
      firstRow.addEventListener('animationend', function onEnd(e) {
        // only the row's own dot / ring (not animations bubbling up from inside the cards)
        if (e.target !== firstRow || e.animationName !== 'cnTapRing') return;
        firstRow.removeEventListener('animationend', onEnd);
        stopHint();
      });
      table.addEventListener('click', stopHint, { once: true });
    }, { rootMargin: '-50% 0px -50% 0px' });
    observer.observe(firstRow);
  }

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
      var wrap = table.closest('.cn-tbl') || table;
      var tones = wrap.getAttribute('data-cn-tones')
        ? wrap.getAttribute('data-cn-tones').split('|')
        : TONES[Math.min(Math.max(cols, 2), 4)];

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
      setupTapHint(table, home);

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
            // touch screens have no mouseleave: settle back on our column a few seconds after a tap
            if (n !== home && window.matchMedia('(hover: none)').matches) {
              timer = window.setTimeout(function () { locked = false; show(home); }, 4500);
            }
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

  // Local-SEO style compare table (.local-compare-table[data-cn-glow]): the lit column follows the pointer,
  // a click locks it, and it settles back on the featured column 3s after the pointer leaves.
  function setupLocalCompareGlow() {
    document.querySelectorAll('.local-compare-table[data-cn-glow]').forEach(function (table) {
      var rows = Array.prototype.slice.call(table.querySelectorAll('.compare-row'));
      var head = rows[0];
      if (!head) return;
      var home = Array.prototype.findIndex.call(head.children, function (c) { return c.classList.contains('is-featured'); });
      if (home < 1) return;
      var TONES = ['255, 168, 72', '0, 212, 232'];
      var locked = false;
      var timer = null;

      function show(col) {
        table.style.setProperty('--mv', col === home ? TONES[1] : TONES[0]);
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

  /* Negative-handling level cards: on phones the row scrolls sideways, so add the same swipe cue as the flip cards */
  function setupTkSwipe() {
    document.querySelectorAll('.cn-tk-list').forEach(function (track) {
      if (track.nextElementSibling && track.nextElementSibling.classList.contains('cn-swipe-hint')) return;
      var hint = document.createElement('div');
      hint.className = 'cn-swipe-hint';
      hint.setAttribute('aria-hidden', 'true');
      hint.innerHTML = '<span class="cn-swipe-text">向右滑动查看更多</span><span class="cn-swipe-arrows"><svg width="22" height="12" viewBox="0 0 22 12" fill="none"><path d="M2 2L6 6L2 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 2L13 6L9 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 2L20 6L16 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
      track.insertAdjacentElement('afterend', hint);
      var updateHint = function () {
        var max = track.scrollWidth - track.clientWidth;
        var progress = max > 1 ? Math.min(track.scrollLeft / max, 1) : 1;
        hint.style.setProperty('--swipe-opacity', Math.max(0, 1 - progress).toFixed(3));
        hint.classList.toggle('is-done', progress >= 0.98);
      };
      track.addEventListener('scroll', updateHint, { passive: true });
      window.addEventListener('resize', updateHint);
      updateHint();
    });
  }

  /* Flip cards: tap to turn over. While the block is on screen the cards sway in 3D
     in step with the page scroll, so they move only when the reader scrolls. */
  function setupFlipCards() {
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('[data-cn-flip]').forEach(function (root) {
      var items = Array.prototype.slice.call(root.querySelectorAll('.cn-flip-item'));
      var track = root.querySelector('.cn-flip-track');

      // swipe cue under the scrolling card row (shown by CSS where the row scrolls); fades out as it is swiped
      if (track && !root.querySelector('.cn-swipe-hint')) {
        var hint = document.createElement('div');
        hint.className = 'cn-swipe-hint';
        hint.setAttribute('aria-hidden', 'true');
        hint.innerHTML = '<span class="cn-swipe-text">向右滑动查看更多</span><span class="cn-swipe-arrows"><svg width="22" height="12" viewBox="0 0 22 12" fill="none"><path d="M2 2L6 6L2 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 2L13 6L9 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 2L20 6L16 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
        track.insertAdjacentElement('afterend', hint);
        var updateHint = function () {
          var max = track.scrollWidth - track.clientWidth;
          var progress = max > 1 ? Math.min(track.scrollLeft / max, 1) : 1;
          hint.style.setProperty('--swipe-opacity', Math.max(0, 1 - progress).toFixed(3));
          hint.classList.toggle('is-done', progress >= 0.98);
        };
        track.addEventListener('scroll', updateHint, { passive: true });
        window.addEventListener('resize', updateHint);
        updateHint();
      }
      var activeCard = null;
      var leaveTimer = null;

      function clearLeaveTimer() {
        if (leaveTimer) {
          window.clearTimeout(leaveTimer);
          leaveTimer = null;
        }
      }

      function settle(card) {
        card.classList.remove('is-hovering');
        card.style.setProperty('--cn-hover-x', '0deg');
        card.style.setProperty('--cn-hover-y', '0deg');
        card.style.setProperty('--cn-sx', '0');
        card.style.setProperty('--cn-sy', '18');
        card.style.removeProperty('--cn-gx');
        card.style.removeProperty('--cn-gy');
      }

      function resetCard(card) {
        settle(card);
        card.classList.remove('is-flipped');
        card.setAttribute('aria-pressed', 'false');
      }

      items.forEach(function (item) {
        var card = item.querySelector('.cn-flip-card');
        card.addEventListener('click', function () {
          var on = !card.classList.contains('is-flipped');
          clearLeaveTimer();
          if (activeCard && activeCard !== card) resetCard(activeCard);
          card.classList.toggle('is-flipped', on);
          card.setAttribute('aria-pressed', on ? 'true' : 'false');
          activeCard = on ? card : null;
        });

        // Tilt toward the pointer: the side under the pointer presses in,
        // a light spot follows it and the shadow falls the other way.
        card.addEventListener('pointermove', function (e) {
          if (reduced || e.pointerType !== 'mouse') return;
          var b = card.getBoundingClientRect();
          var x = Math.max(-0.5, Math.min(0.5, (e.clientX - b.left) / b.width - 0.5));
          var y = Math.max(-0.5, Math.min(0.5, (e.clientY - b.top) / b.height - 0.5));
          card.classList.add('is-hovering');
          card.style.setProperty('--cn-hover-y', (x * 24).toFixed(2) + 'deg');
          card.style.setProperty('--cn-hover-x', (-y * 24).toFixed(2) + 'deg');
          card.style.setProperty('--cn-gx', ((x + 0.5) * 100).toFixed(1) + '%');
          card.style.setProperty('--cn-gy', ((y + 0.5) * 100).toFixed(1) + '%');
          card.style.setProperty('--cn-sx', (-x * 32).toFixed(1));
          card.style.setProperty('--cn-sy', (22 - y * 20).toFixed(1));
        });

        card.addEventListener('pointerleave', function () {
          settle(card);
          if (!card.classList.contains('is-flipped')) return;
          clearLeaveTimer();
          leaveTimer = window.setTimeout(function () {
            resetCard(card);
            if (activeCard === card) activeCard = null;
          }, 3000);
        });
      });

      if (reduced || !('IntersectionObserver' in window)) return;

      var visible = false;
      var target = 0;
      var currents = items.map(function () { return 0; });
      var frame = null;

      // 1 while the row enters from below, 0 when centred, -1 as it leaves at the top
      function progress() {
        var r = root.getBoundingClientRect();
        var vh = window.innerHeight || 1;
        var o = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
        return Math.max(-1, Math.min(1, o));
      }

      // Same tilt as the hover, driven by the scroll: each card follows a little
      // later than the one before it, so the row moves as a wave and settles flat at the centre.
      function paint() {
        var vw = window.innerWidth || 1;
        var scrolls = track.scrollWidth > track.clientWidth + 1;
        var moving = false;
        items.forEach(function (item, i) {
          var c = currents[i] += (target - currents[i]) * Math.max(0.06, 0.16 - i * 0.022);
          if (Math.abs(target - c) > 0.0005) moving = true;
          var b = item.getBoundingClientRect();
          var h = Math.max(-1, Math.min(1, (b.left + b.width / 2 - vw / 2) / (vw / 2)));
          var open = Math.min(1, Math.abs(c) * 1.6);
          var rx = c * 22;
          var ry = -h * ((scrolls ? 8 : 0) + 16 * open);
          var ty = c * 26;
          item.style.transform = 'translateY(' + ty.toFixed(1) + 'px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
          item.style.setProperty('--cn-scroll-gy', (50 - c * 60).toFixed(1) + '%');
        });
        if (moving) {
          frame = window.requestAnimationFrame(paint);
        } else {
          frame = null;
        }
      }

      function onScroll() {
        if (!visible) return;
        target = progress();
        if (!frame) frame = window.requestAnimationFrame(paint);
      }

      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          visible = entry.isIntersecting;
          if (visible) {
            target = progress();
            currents = currents.map(function () { return target; });
            onScroll();
          }
        });
      }).observe(root);

      window.addEventListener('scroll', onScroll, { passive: true });
      track.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
    });
  }

  setupFallback();
  setupTimelines();
  setupCarousels();
  setupCompareGlow();
  setupLocalCompareGlow();
  setupFlipCards();
  setupTkSwipe();
})();
