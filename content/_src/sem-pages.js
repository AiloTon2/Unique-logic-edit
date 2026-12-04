/* SEM pages: SERVICES carousels. Each [data-sem-carousel] pages on its own. */
(function () {
  function setup(root) {
    var mode = root.getAttribute('data-sem-carousel');
    var slides = Array.prototype.slice.call(root.querySelectorAll(mode === 'peek' ? '.sem-g-slide' : '.sem-b-slide'));
    var viewport = root.querySelector('.sem-g-viewport') || root.querySelector('.sem-b-stage');
    var dotsWrap = root.querySelector('[data-dots]');
    var activeClick = root.getAttribute('data-active-click');
    var index = 0;
    if (!slides.length) return;

    var dots = slides.map(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sem-dot';
      b.setAttribute('aria-label', (i + 1) + ' / ' + slides.length);
      b.addEventListener('click', function () { go(i); });
      dotsWrap.appendChild(b);
      return b;
    });

    function place() {
      if (mode !== 'peek') return;
      var len = slides.length;
      slides.forEach(function (s, n) {
        var rel = (n - index + len) % len;
        if (rel > len / 2) rel -= len;
        s.style.setProperty('--rel', rel);
        s.classList.toggle('is-far', Math.abs(rel) > 1);
      });
    }

    function go(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) {
        var on = n === index;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      dots.forEach(function (d, n) {
        d.classList.toggle('is-active', n === index);
        if (n === index) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
      place();
    }

    root.querySelector('[data-prev]').addEventListener('click', function () { go(index - 1); });
    root.querySelector('[data-next]').addEventListener('click', function () { go(index + 1); });

    if (mode === 'peek') {
      slides.forEach(function (s, n) {
        s.addEventListener('click', function () {
          if (n !== index) go(n);
          else if (activeClick === 'next') go(index + 1);
        });
      });
    }

    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(index - 1);
      if (e.key === 'ArrowRight') go(index + 1);
    });

    var startX = null;
    viewport.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    viewport.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      startX = null;
    });

    go(0);
  }

  function setupCompareGlow(wrap) {
    var msCells = Array.prototype.slice.call(wrap.querySelectorAll('.sem-vs-ms, tbody td:last-child'));
    var googleCells = Array.prototype.slice.call(wrap.querySelectorAll('.sem-vs-google, tbody td:nth-child(2)'));
    if (!msCells.length) return;

    var locked = false;
    var resetTimer = null;

    function clearReset() {
      if (!resetTimer) return;
      window.clearTimeout(resetTimer);
      resetTimer = null;
    }

    function showMicrosoft(lock) {
      clearReset();
      locked = !!lock;
      wrap.classList.add('is-ms-active');
      wrap.classList.toggle('is-ms-locked', locked);
    }

    function showGoogle(lock) {
      clearReset();
      locked = !!lock;
      wrap.classList.remove('is-ms-active');
      wrap.classList.toggle('is-ms-locked', locked);
    }

    function reset() {
      clearReset();
      locked = false;
      wrap.classList.remove('is-ms-active', 'is-ms-locked');
    }

    function queueHoverReset() {
      if (locked) return;
      clearReset();
      resetTimer = window.setTimeout(reset, 3000);
    }

    msCells.forEach(function (cell) {
      cell.addEventListener('mouseenter', function () {
        if (!locked) showMicrosoft(false);
      });
      cell.addEventListener('click', function () { showMicrosoft(true); });
    });

    googleCells.forEach(function (cell) {
      cell.addEventListener('mouseenter', function () {
        if (!locked) showGoogle(false);
      });
      cell.addEventListener('click', function () { showGoogle(true); });
    });

    wrap.addEventListener('mouseleave', queueHoverReset);

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) reset();
        });
      }, { threshold: 0.05 });
      observer.observe(wrap);
    }
  }

  function setupColumnGlow(wrap) {
    var rows = Array.prototype.slice.call(wrap.querySelectorAll('tr'));
    var cols = rows.length ? rows[0].children.length : 0;
    if (cols < 3) return;

    var active = 1;
    var locked = false;
    var resetTimer = null;

    function show(col, lock) {
      if (resetTimer) {
        window.clearTimeout(resetTimer);
        resetTimer = null;
      }
      active = col;
      locked = !!lock;
      rows.forEach(function (row) {
        Array.prototype.forEach.call(row.children, function (cell, n) {
          cell.classList.toggle('is-on', n === active);
        });
      });
      var quadTone = wrap.classList.contains('sem-mv-wrap--quad-tone');
      wrap.classList.toggle('is-koc', quadTone && active === 1);
      wrap.classList.toggle('is-micro', quadTone && active === 2);
      wrap.classList.toggle('is-mid', quadTone && active === 3);
      wrap.classList.toggle('is-macro', quadTone && active === 4);
      if (quadTone) {
        wrap.classList.toggle('is-alt', false);
        return;
      }
      var triTone = wrap.classList.contains('sem-mv-wrap--tri-tone');
      wrap.classList.toggle('is-mid', triTone && active === 2);
      wrap.classList.toggle('is-alt', triTone ? active === 3 : active !== 1);
    }

    rows.forEach(function (row) {
      Array.prototype.forEach.call(row.children, function (cell, n) {
        if (n === 0) return;
        cell.addEventListener('mouseenter', function () {
          if (!locked) show(n, false);
        });
        cell.addEventListener('click', function () { show(n, true); });
      });
    });

    wrap.addEventListener('mouseleave', function () {
      if (locked) return;
      resetTimer = window.setTimeout(function () { show(1, false); }, 3000);
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) show(1, false);
        });
      }, { threshold: 0.05 }).observe(wrap);
    }

    show(1, false);
    setupTapHint(wrap);
  }

  function setupTapHint(wrap) {
    var firstRow = wrap.querySelector('tbody tr');
    var hintCell = firstRow && firstRow.children[2];
    if (!hintCell || !('IntersectionObserver' in window)) return;
    if (!window.matchMedia('(max-width: 768px)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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
      firstRow.addEventListener('animationend', stopHint, { once: true });
      wrap.addEventListener('click', stopHint, { once: true });
    }, { rootMargin: '-50% 0px -50% 0px' });
    observer.observe(firstRow);
  }

  function setupApproachAccordion(wrap) {
    var cards = Array.prototype.slice.call(wrap.querySelectorAll('.approach-card'));
    if (!cards.length) return;
    var mobileQuery = window.matchMedia('(max-width: 900px)');
    var observer = null;

    function setActive(index, focusCard) {
      cards.forEach(function (card, n) {
        var active = n === index;
        card.classList.toggle('is-active', active);
        card.setAttribute('aria-expanded', active ? 'true' : 'false');
      });
      if (focusCard) cards[index].focus({ preventScroll: true });
    }

    function stopObserver() {
      if (!observer) return;
      observer.disconnect();
      observer = null;
    }

    function setupMobileObserver() {
      stopObserver();
      if (!mobileQuery.matches || !('IntersectionObserver' in window)) return;
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var active = entry.intersectionRatio >= 0.5;
          entry.target.classList.toggle('is-active', active);
          entry.target.setAttribute('aria-expanded', active ? 'true' : 'false');
        });
      }, { threshold: [0, 0.5, 1] });
      cards.forEach(function (card) { observer.observe(card); });
    }

    cards.forEach(function (card, index) {
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-expanded', card.classList.contains('is-active') ? 'true' : 'false');
      card.addEventListener('mouseenter', function () { if (!mobileQuery.matches) setActive(index, false); });
      card.addEventListener('focus', function () { if (!mobileQuery.matches) setActive(index, false); });
      card.addEventListener('keydown', function (e) {
        if (mobileQuery.matches) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          setActive((index - 1 + cards.length) % cards.length, true);
        }
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          setActive((index + 1) % cards.length, true);
        }
      });
    });

    if (!cards.some(function (card) { return card.classList.contains('is-active'); })) {
      setActive(0, false);
    }

    setupMobileObserver();
    if (typeof mobileQuery.addEventListener === 'function') {
      mobileQuery.addEventListener('change', setupMobileObserver);
    } else if (typeof mobileQuery.addListener === 'function') {
      mobileQuery.addListener(setupMobileObserver);
    }
  }

  function setupMobileScrollActive(selector, options) {
    var cards = Array.prototype.slice.call(document.querySelectorAll(selector));
    if (!cards.length || !('IntersectionObserver' in window)) return;
    var mobileQuery = window.matchMedia('(max-width: 900px)');
    var observer = null;
    var activateRatio = options && typeof options.activateRatio === 'number' ? options.activateRatio : 0.5;
    var deactivateRatio = options && typeof options.deactivateRatio === 'number' ? options.deactivateRatio : activateRatio;
    var rootMargin = options && options.rootMargin ? options.rootMargin : '0px';

    function stop() {
      if (!observer) return;
      observer.disconnect();
      observer = null;
      cards.forEach(function (card) { card.classList.remove('is-active'); });
    }

    function start() {
      stop();
      if (!mobileQuery.matches) return;
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.intersectionRatio >= activateRatio) {
            entry.target.classList.add('is-active');
          } else if (entry.intersectionRatio < deactivateRatio) {
            entry.target.classList.remove('is-active');
          }
        });
      }, { threshold: [0, deactivateRatio, activateRatio, 1], rootMargin: rootMargin });
      cards.forEach(function (card) { observer.observe(card); });
    }

    start();
    if (typeof mobileQuery.addEventListener === 'function') {
      mobileQuery.addEventListener('change', start);
    } else if (typeof mobileQuery.addListener === 'function') {
      mobileQuery.addListener(start);
    }
  }

  function setupQuoteQuestionReplay(wrap) {
    var items = Array.prototype.slice.call(wrap.querySelectorAll('.quote-question-list li'));
    if (!items.length || !('IntersectionObserver' in window)) return;

    var canReplay = true;
    var lastScrollY = window.scrollY || window.pageYOffset || 0;
    var scrollDirection = 'down';

    function updateDirection() {
      var currentY = window.scrollY || window.pageYOffset || 0;
      if (Math.abs(currentY - lastScrollY) > 2) {
        scrollDirection = currentY > lastScrollY ? 'down' : 'up';
        lastScrollY = currentY;
      }
    }

    function play() {
      var reversed = scrollDirection === 'up';
      var lastIndex = items.length - 1;

      wrap.classList.remove('is-animating');
      items.forEach(function (item, index) {
        item.style.setProperty('--q', reversed ? lastIndex - index : index);
      });

      // Force a fresh animation frame so quoteItemIn can replay on every re-entry.
      void wrap.offsetWidth;
      wrap.classList.add('revealed', 'is-animating');
      canReplay = false;
    }

    window.addEventListener('scroll', updateDirection, { passive: true });

    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          if (canReplay) play();
          return;
        }

        canReplay = true;
        wrap.classList.remove('is-animating', 'revealed');
      });
    }, { threshold: 0 }).observe(wrap);
  }

  function setupSocialPlatformReveal(grid) {
    function play() {
      grid.classList.add('is-platform-in');
    }

    if (!('IntersectionObserver' in window)) {
      play();
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        play();
        observer.disconnect();
      });
    }, { threshold: 0.08, rootMargin: '0px 0px 18% 0px' });

    observer.observe(grid);
  }

  function init() {
    document.querySelectorAll('[data-sem-carousel]').forEach(setup);
    document.querySelectorAll('.sem-vs-wrap').forEach(setupCompareGlow);
    document.querySelectorAll('.sem-mv-wrap').forEach(setupColumnGlow);
    document.querySelectorAll('[data-approach-accordion]').forEach(setupApproachAccordion);
    setupMobileScrollActive('.sem-why-card--issue');
    setupMobileScrollActive('.sem-type-grid .sem-type');
    setupMobileScrollActive('.launch-standard-card', { activateRatio: 0.99, deactivateRatio: 0.99, rootMargin: '-70px 0px 0px 0px' });
    document.querySelectorAll('.quote-question-items--full').forEach(setupQuoteQuestionReplay);
    document.querySelectorAll('.social-platform-grid').forEach(setupSocialPlatformReveal);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
