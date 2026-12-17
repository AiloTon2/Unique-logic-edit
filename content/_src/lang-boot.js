/* Loaded synchronously in <head> on every page.
   1. Language: apply the saved language to <html lang> before the first paint, so a reload never
      flashes (or measures) the page in another language. script.js still does the full translation.
   2. Scroll: remember the position per page and put the reader back there after a reload,
      once the final layout (language, fonts, images) is in place. */
(function () {
  'use strict';

  var LANGS = { 'zh-Hant': 1, 'zh-Hans': 1, en: 1 };
  var root = document.documentElement;

  try {
    // This tab's own language wins, so a reload never takes the language another tab saved last.
    var saved = null;
    try { saved = sessionStorage.getItem('uniqueLogicLanguage'); } catch (e) { saved = null; }
    if (!saved || !LANGS[saved]) saved = localStorage.getItem('uniqueLogicLanguage');
    if (saved && LANGS[saved]) {
      root.setAttribute('lang', saved);
      // The HTML source is written in Traditional Chinese. If the reader's language is another one,
      // keep the page invisible until script.js has translated it, so a reload never flashes the
      // Traditional Chinese text first. The page background still paints, and a timer makes sure
      // the page can never stay hidden.
      if (saved !== 'zh-Hant') {
        var veil = document.createElement('style');
        veil.id = 'ul-lang-veil';
        veil.textContent = 'html.ul-lang-wait body{visibility:hidden!important}';
        (document.head || root).appendChild(veil);
        root.classList.add('ul-lang-wait');
        var lift = function () { root.classList.remove('ul-lang-wait'); };
        document.addEventListener('DOMContentLoaded', function () { window.setTimeout(lift, 0); });
        window.setTimeout(lift, 2500);
      }
    }
  } catch (e) { /* storage unavailable: keep the page language */ }

  var KEY = 'ulScroll:' + location.pathname;
  var restoring = true;

  function navType() {
    try {
      var nav = performance.getEntriesByType('navigation')[0];
      if (nav) return nav.type;
    } catch (e) { /* ignore */ }
    return (performance.navigation && performance.navigation.type === 1) ? 'reload' : 'navigate';
  }

  var isReload = navType() === 'reload';
  var target = 0;
  if (isReload) {
    try { target = parseFloat(sessionStorage.getItem(KEY)) || 0; } catch (e) { target = 0; }
  }

  function save() {
    if (restoring && isReload && target) return; // do not overwrite the saved spot while we are restoring it
    try { sessionStorage.setItem(KEY, String(Math.round(window.pageYOffset))); } catch (e) { /* ignore */ }
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { ticking = false; save(); });
  }, { passive: true });
  window.addEventListener('pagehide', function () {
    if (restoring && isReload && target) return;
    try { sessionStorage.setItem(KEY, String(Math.round(window.pageYOffset))); } catch (e) { /* ignore */ }
  });

  if (!isReload || !target) { restoring = false; return; }

  // The reader scrolling by hand always wins.
  function stop() { restoring = false; save(); }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (name) {
    window.addEventListener(name, stop, { passive: true, once: true });
  });

  function restore() {
    if (!restoring) return;
    var max = Math.max(0, root.scrollHeight - window.innerHeight);
    var y = Math.min(target, max);
    if (Math.abs(window.pageYOffset - y) > 2) {
      var prev = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, y);
      root.style.scrollBehavior = prev;
    }
  }

  window.addEventListener('DOMContentLoaded', restore);
  window.addEventListener('load', function () {
    restore();
    [150, 500, 1200].forEach(function (ms) { window.setTimeout(restore, ms); });
    window.setTimeout(function () { restoring = false; save(); }, 1500);
  });
}());
