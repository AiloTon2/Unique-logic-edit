/* ============================================
   UNIQUE LOGIC - Animation & Interactions
   Shared across all design concepts
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize all modules
  initCursorGlow();
  initParticles();
  initHeroScrollPrompts();
  initHeroHighlightWrapping();
  initNavigation();
  initScrollReveal();
  initFAQ();
  initSmoothScroll();
  initFormHandling();
  initFloatingCTA();
  initTrustCounters();
  initProcessTimeline();
  initCaseShowcase();
  initServiceMore();
  initCategoryCardAccordions();
  initLocalCompareLightbox();
  initSeoCycle();
  initServicesSwipeHint();
});

function initServicesSwipeHint() {
  document.querySelectorAll('.services-swipe-hint').forEach((hint) => {
    const scroller = hint.closest('section')?.querySelector('.services-scroll');
    if (!scroller) return;

    const update = () => {
      const max = scroller.scrollWidth - scroller.clientWidth;
      const progress = max > 0 ? Math.min(scroller.scrollLeft / max, 1) : 1;
      hint.style.setProperty('--swipe-progress', progress.toFixed(3));
      hint.style.setProperty('--swipe-opacity', Math.max(0, 1 - progress).toFixed(3));
      hint.classList.toggle('is-done', progress >= 0.98);
    };

    scroller.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
}

function initHeroScrollPrompts() {
  document.querySelectorAll('.hero, .service-hero, .blog-hero, .article-hero, .about-hero, .contact-hero').forEach((hero) => {
    if (hero.querySelector('.hero-scroll')) return;

    const scrollPrompt = document.createElement('div');
    scrollPrompt.className = 'hero-scroll';
    scrollPrompt.setAttribute('data-auto-hero-scroll', 'true');
    scrollPrompt.innerHTML = `
      <span data-i18n-hant="往下滾動" data-i18n-en="Scroll down" data-i18n-hans="往下滚动">往下滾動</span>
      <div class="scroll-indicator">
        <div class="scroll-dot"></div>
      </div>
    `;
    hero.appendChild(scrollPrompt);
  });
}

function initHeroHighlightWrapping() {
  document.querySelectorAll('.service-hero-subtitle .highlight').forEach((highlight) => {
    const text = highlight.textContent.replace(/\s+/g, ' ').trim();
    const hasCjk = /[\u3400-\u9fff]/.test(text);
    const shouldKeepTogether = hasCjk && text.length <= 16;
    highlight.classList.toggle('hero-highlight-nowrap', shouldKeepTogether);
  });
}

/* Lightbox without a pre-rendered image: clone the live table and scale it to the panel width. */
function fitCompareStage(modal, section) {
  const stage = modal.querySelector('[data-local-compare-stage]');
  const source = section && section.querySelector('.local-compare-table');
  if (!stage || !source) return;
  stage.textContent = '';
  const table = source.cloneNode(true);
  table.removeAttribute('style');
  stage.appendChild(table);
  const scale = Math.min(1, stage.clientWidth / table.offsetWidth);
  table.style.transform = 'scale(' + scale + ')';
  stage.style.height = Math.ceil(table.offsetHeight * scale) + 'px';
}

function initLocalCompareLightbox() {
  const modals = [...document.querySelectorAll('[data-local-compare-modal]')];
  if (!modals.length) return;

  window.addEventListener('resize', () => {
    modals.forEach((modal) => {
      if (!modal.classList.contains('is-open')) return;
      fitCompareStage(modal, modal.closest('.container'));
    });
  });

  const closeModal = (modal) => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('local-compare-lightbox-open');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-local-compare-open]').forEach((button) => {
    button.addEventListener('click', () => {
      const section = button.closest('.local-compare') || button.closest('.container');
      const modal = section ? section.querySelector('[data-local-compare-modal]') : modals[0];
      if (!modal) return;
      modal.classList.add('is-open');
      fitCompareStage(modal, section);
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('local-compare-lightbox-open');
      document.body.style.overflow = 'hidden';
      const closeButton = modal.querySelector('[data-local-compare-close]');
      if (closeButton) closeButton.focus({ preventScroll: true });
    });
  });

  modals.forEach((modal) => {
    modal.addEventListener('click', (event) => {
      if (event.target.closest('[data-local-compare-close]')) closeModal(modal);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    modals.forEach((modal) => {
      if (modal.classList.contains('is-open')) closeModal(modal);
    });
  });
}

/* ============================================
   CUSTOM CURSOR
   ============================================ */

function initServiceMore() {
  document.querySelectorAll('.service-more-toggle').forEach((btn) => {
    const card = btn.closest('.service-card');
    const more = card.querySelector('.service-more');
    let timer = null;

    const setOpen = (open) => {
      btn.setAttribute('aria-expanded', String(open));
      more.classList.toggle('is-open', open);
    };

    btn.addEventListener('click', () => {
      window.clearTimeout(timer);
      setOpen(btn.getAttribute('aria-expanded') !== 'true');
    });

    card.addEventListener('mouseenter', () => window.clearTimeout(timer));
    card.addEventListener('mouseleave', () => {
      window.clearTimeout(timer);
      if (btn.getAttribute('aria-expanded') !== 'true') return;
      timer = window.setTimeout(() => setOpen(false), 10000);
    });
  });
}

function initCategoryCardAccordions() {
  document.querySelectorAll('.service-categories').forEach((section) => {
    const cards = [...section.querySelectorAll('.category-card')];
    if (!cards.some((card) => card.querySelector('.category-expand'))) return;

    const grid = section.querySelector('.categories-grid');
    let switchTimer = null;
    const switchDuration = 650;

    const animateList = (card, open) => {
      const list = card.querySelector('.category-list');
      if (!list) {
        card.classList.toggle('is-open', open);
        return;
      }
      if (list._heightEnd) list.removeEventListener('transitionend', list._heightEnd);

      const startHeight = list.getBoundingClientRect().height;
      card.classList.toggle('is-open', open);
      list.style.height = 'auto';
      const endHeight = open ? list.scrollHeight : 0;
      list.style.height = `${startHeight}px`;
      void list.offsetHeight;
      list.style.height = `${endHeight}px`;

      list._heightEnd = (event) => {
        if (event.target !== list || event.propertyName !== 'height') return;
        list.removeEventListener('transitionend', list._heightEnd);
        list._heightEnd = null;
        list.style.height = '';
      };
      list.addEventListener('transitionend', list._heightEnd);
    };

    const keepCardInView = (card) => {
      if (switchTimer) window.clearTimeout(switchTimer);
      switchTimer = window.setTimeout(() => {
        switchTimer = null;
        const top = card.getBoundingClientRect().top;
        const headerOffset = 96;
        if (top < headerOffset || top > window.innerHeight * 0.65) {
          window.scrollTo({ top: window.scrollY + top - headerOffset, behavior: 'smooth' });
        }
      }, switchDuration);
    };

    const setOpenCard = (targetCard) => {
      section.classList.remove('is-reserved', 'is-measuring');
      if (grid) {
        grid.style.height = '';
        grid.style.minHeight = '';
        grid.style.overflow = '';
        grid.style.transition = '';
      }

      const shouldOpen = !targetCard.classList.contains('is-open');
      cards.forEach((card) => {
        const open = card === targetCard && shouldOpen;
        card.style.minHeight = '';
        if (card.classList.contains('is-open') !== open) animateList(card, open);
        const button = card.querySelector('.category-expand');
        if (button) button.setAttribute('aria-expanded', String(open));
      });

      if (shouldOpen) keepCardInView(targetCard);
    };

    section.addEventListener('click', (event) => {
      const targetCard = event.target.closest('.category-card');
      if (!targetCard || !section.contains(targetCard)) return;
      if (!targetCard.querySelector('.category-expand')) return;
      event.preventDefault();
      event.stopPropagation();
      setOpenCard(targetCard);
    }, true);

    section.addEventListener('mouseenter', (event) => {
      const targetCard = event.target.closest('.category-card');
      if (!targetCard || !section.contains(targetCard)) return;
      if (!targetCard.querySelector('.category-expand')) return;
      event.stopPropagation();
    }, true);
  });
}

function initSeoCycle() {
  const mobile = window.matchMedia('(max-width: 768px)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STEP = 2800;
  const RESUME = 6000;
  const W = 330;
  const H = 340;
  const CX = 165;
  const CY = 170;
  const R = 128;
  const GAP = 15;
  const NS = 'http://www.w3.org/2000/svg';

  document.querySelectorAll('.seo-cycle-board').forEach((board, boardIndex) => {
    const core = board.querySelector('.seo-cycle-core');
    const title = core && core.querySelector('strong');
    const count = core && core.querySelector('small');
    const nodes = [...board.querySelectorAll('.seo-cycle-node')];
    if (!core || !title || !count || !nodes.length) return;

    const total = nodes.length;
    const stepDeg = 360 / total;
    const point = (deg) => {
      const rad = (deg * Math.PI) / 180;
      return [CX + R * Math.cos(rad), CY + R * Math.sin(rad)];
    };
    const make = (tag, attrs) => {
      const el = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
      return el;
    };

    const markerId = 'seo-cycle-arrow-' + boardIndex;
    const svg = make('svg', { class: 'seo-cycle-orbit', viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
    const marker = make('marker', {
      id: markerId, viewBox: '0 0 10 10', refX: '7', refY: '5',
      markerWidth: '9', markerHeight: '9', markerUnits: 'userSpaceOnUse', orient: 'auto',
    });
    marker.appendChild(make('path', {
      d: 'M2 1.5L7.5 5L2 8.5', fill: 'none', stroke: 'currentColor',
      'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    }));
    const defs = make('defs', {});
    defs.appendChild(marker);
    svg.appendChild(defs);

    const flows = nodes.map((node, i) => {
      const angle = -90 + i * stepDeg;
      const [x, y] = point(angle);
      node.style.setProperty('--x', ((x / W) * 100).toFixed(3) + '%');
      node.style.setProperty('--y', ((y / H) * 100).toFixed(3) + '%');

      const [x1, y1] = point(angle + GAP);
      const [x2, y2] = point(angle + stepDeg - GAP);
      const d = 'M' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' A' + R + ' ' + R + ' 0 0 1 ' + x2.toFixed(2) + ' ' + y2.toFixed(2);
      svg.appendChild(make('path', { class: 'seo-cycle-arc', d, 'marker-end': 'url(#' + markerId + ')' }));
      const flow = make('path', { class: 'seo-cycle-flow', d, pathLength: '1' });
      svg.appendChild(flow);
      return flow;
    });
    board.prepend(svg);
    board.style.setProperty('--seo-cycle-step', STEP + 'ms');

    let index = 0;
    let timer = null;
    let visible = false;

    const setActive = (next) => {
      index = (next + total) % total;
      nodes.forEach((node, i) => {
        node.classList.toggle('is-active', i === index);
        node.setAttribute('aria-pressed', String(i === index));
      });
      const nodeTitle = nodes[index].querySelector('h3');
      const nodeNumber = nodes[index].querySelector('.seo-cycle-orb');
      title.textContent = nodeTitle ? nodeTitle.textContent.trim() : '';
      count.textContent = (nodeNumber ? nodeNumber.textContent.trim() : String(index + 1).padStart(2, '0')) + ' / ' + String(total).padStart(2, '0');
      core.classList.remove('is-swap');
      void core.offsetWidth;
      core.classList.add('is-swap');
    };

    const clearFlow = () => flows.forEach((flow) => flow.classList.remove('is-running'));

    const stop = () => {
      window.clearTimeout(timer);
      timer = null;
      clearFlow();
    };

    const run = () => {
      stop();
      if (reduce || !visible || !mobile.matches) return;
      const flow = flows[index];
      flow.getBoundingClientRect();
      flow.classList.add('is-running');
      timer = window.setTimeout(() => {
        setActive(index + 1);
        run();
      }, STEP);
    };

    const pick = (i) => {
      setActive(i);
      stop();
      if (reduce || !mobile.matches) return;
      timer = window.setTimeout(run, RESUME);
    };

    nodes.forEach((node, i) => {
      node.setAttribute('role', 'button');
      node.setAttribute('tabindex', '0');
      node.addEventListener('click', () => pick(i));
      node.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        pick(i);
      });
    });

    setActive(0);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) run();
        else stop();
      }, { threshold: 0.45 }).observe(board);
    }
    mobile.addEventListener('change', () => (mobile.matches ? run() : stop()));
  });
}

function initCaseShowcase() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-case-showcase]').forEach((root) => {
    const track = root.querySelector('.case-showcase-track');
    const slides = [...track.children];
    const dotsWrap = root.querySelector('.case-showcase-dots');
    if (!slides.length) return;
    const count = slides.length;
    let index = 0;
    let pos = 0;
    let timer = null;
    let dragX = null;

    // Copies of the last and first slide sit at each end of the track, so going past
    // either end still slides one step in the same direction, then jumps to the real slide.
    const loop = count > 1;
    if (loop) {
      const makeClone = (slide) => {
        const clone = slide.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('a, button, [tabindex]').forEach((el) => el.setAttribute('tabindex', '-1'));
        return clone;
      };
      track.insertBefore(makeClone(slides[count - 1]), slides[0]);
      track.appendChild(makeClone(slides[0]));
    }
    const offset = loop ? 1 : 0;

    const place = (p, animate) => {
      pos = p;
      track.style.transition = animate === false || reduce ? 'none' : '';
      track.style.transform = 'translateX(' + (-p * 100) + '%)';
    };

    const settle = () => {
      if (!loop) return;
      if (pos === 0) place(count, false);
      else if (pos === count + 1) place(1, false);
      else return;
      void track.offsetWidth;
    };

    track.addEventListener('transitionend', (event) => {
      if (event.target === track && event.propertyName === 'transform') settle();
    });

    const go = (next, animate) => {
      settle();
      index = (next + count) % count;
      place((reduce ? index : next) + offset, animate);
      if (reduce) settle();
      dotsWrap.querySelectorAll('button').forEach((btn, i) => {
        btn.classList.toggle('is-active', i === index);
        if (i === index) btn.setAttribute('aria-current', 'true');
        else btn.removeAttribute('aria-current');
      });
    };

    slides.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.i18nAriaLabelHant = '案例 ' + (i + 1);
      btn.dataset.i18nAriaLabelHans = '案例 ' + (i + 1);
      btn.dataset.i18nAriaLabelEn = 'Case ' + (i + 1);
      btn.setAttribute('aria-label', document.documentElement.lang === 'en' ? btn.dataset.i18nAriaLabelEn : btn.dataset.i18nAriaLabelHant);
      btn.addEventListener('click', () => {
        go(i);
        arm();
      });
      dotsWrap.appendChild(btn);
    });

    root.querySelectorAll('[data-dir]').forEach((btn) => {
      btn.addEventListener('click', () => {
        go(index + Number(btn.dataset.dir));
        arm();
      });
    });

    const arm = () => {
      window.clearInterval(timer);
      if (reduce || slides.length < 2) return;
      timer = window.setInterval(() => go(index + 1), 6800);
    };

    root.addEventListener('mouseenter', () => window.clearInterval(timer));
    root.addEventListener('mouseleave', arm);

    root.querySelector('.case-showcase-viewport').addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      dragX = event.clientX;
      window.clearInterval(timer);
    });
    window.addEventListener('pointerup', (event) => {
      if (dragX === null) return;
      const delta = event.clientX - dragX;
      dragX = null;
      if (Math.abs(delta) > 48) go(index + (delta < 0 ? 1 : -1));
      arm();
    });

    go(0, false);
    arm();
  });
}

function initCursorGlow() {
  const cursorGlow = document.querySelector('.cursor-glow');
  const cursorDot = document.querySelector('.cursor-dot');
  if (!cursorGlow || !cursorDot) return;

  let mouseX = 0;
  let mouseY = 0;
  let glowX = 0;
  let glowY = 0;
  let dotX = 0;
  let dotY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Scale up cursor on interactive elements
  const interactiveElements = document.querySelectorAll('a, button, input, textarea, select, [role="button"]');
  interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursorDot.style.transform = 'translate(-50%, -50%) scale(1.5)';
      cursorDot.style.background = 'var(--accent-amber)';
      cursorDot.style.boxShadow = '0 0 20px var(--accent-amber), 0 0 40px rgba(245, 166, 35, 0.5)';
    });
    el.addEventListener('mouseleave', () => {
      cursorDot.style.transform = 'translate(-50%, -50%) scale(1)';
      cursorDot.style.background = 'var(--accent-cyan)';
      cursorDot.style.boxShadow = '0 0 20px var(--accent-cyan), 0 0 40px rgba(0, 212, 232, 0.5)';
  });
});

  function animate() {
    // Smooth lerp for glow (slower)
    glowX += (mouseX - glowX) * 0.08;
    glowY += (mouseY - glowY) * 0.08;
    
    // Faster lerp for dot (more responsive)
    dotX += (mouseX - dotX) * 0.2;
    dotY += (mouseY - dotY) * 0.2;

    cursorGlow.style.left = glowX + 'px';
    cursorGlow.style.top = glowY + 'px';
    
    cursorDot.style.left = dotX + 'px';
    cursorDot.style.top = dotY + 'px';

    requestAnimationFrame(animate);
  }

  animate();
}

/* ============================================
   PARTICLES EFFECT (Hero Section)
   ============================================ */
function initParticles() {
  // Some pages carry two heroes (original + zh-Hans); fill every particle layer.
  document.querySelectorAll('#particles, .hero-particles').forEach(function (particlesContainer) {
  if (particlesContainer.childElementCount) return;

  const particleCount = 40; // Increased particle count for more visual impact

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    
    // Random position
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = Math.random() * 100 + '%';
    
    // NO animation delay - particles move immediately when page loads
    particle.style.animationDelay = '0s';
    // Gentle animation duration for smooth floating effect
    particle.style.animationDuration = (Math.random() * 4 + 7) + 's';
    
    // Random size - slightly larger for visibility
    const size = Math.random() * 5 + 3;
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';

    particlesContainer.appendChild(particle);
  }
  });
}

/* ============================================
   NAVIGATION
   ============================================ */
function initNavigation() {
  const nav = document.querySelector('.nav');
  const hamburger = document.querySelector('.nav-hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  // Scroll behavior for nav
  let lastScroll = 0;
  
  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    // Add/remove background opacity based on scroll
    if (currentScroll > 50) {
      nav.style.background = 'rgba(10, 10, 10, 0.95)';
    } else {
      nav.style.background = 'rgba(10, 10, 10, 0.8)';
    }
    
    lastScroll = currentScroll;
  });

  // Mobile menu toggle
  if (hamburger && mobileMenu) {
    const primaryMobileDropdownToggle = mobileMenu.querySelector('.mobile-dropdown-toggle');
    const primaryMobileDropdownMenu = primaryMobileDropdownToggle?.nextElementSibling;
    const mobileDropdownGroups = Array.from(mobileMenu.querySelectorAll('.mobile-dropdown-group'));
    const mobileDropdownItems = Array.from(mobileMenu.querySelectorAll('.mobile-dropdown-item[href]'));
    const normalizeMenuPath = (value) => {
      const path = new URL(value, window.location.href).pathname.split('/').pop() || '';
      return path.replace(/-prev(?=\.html$)/, '');
    };
    const currentMenuPath = normalizeMenuPath(window.location.pathname);
    const isLangHidden = (item) => {
      const scoped = item.closest('[data-lang-only], [data-lang-hide]');
      return !!scoped && getComputedStyle(scoped).display === 'none';
    };
    const findCurrentMobileItem = () => mobileDropdownItems.find((item) => normalizeMenuPath(item.href) === currentMenuPath && !isLangHidden(item));
    let currentMobileItem = findCurrentMobileItem();
    let currentMobileGroup = currentMobileItem?.closest('.mobile-dropdown-group');
    const setMobileGroupOpen = (group, open) => {
      if (!group) return;
      const heading = group.querySelector('.mobile-dropdown-heading');
      group.classList.toggle('active', open);
      if (heading) heading.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    const closeSiblingMobileGroups = (activeGroup) => {
      mobileDropdownGroups.forEach((group) => {
        if (group !== activeGroup) setMobileGroupOpen(group, false);
      });
    };
    const openPrimaryMobileDropdown = () => {
      if (!primaryMobileDropdownToggle || !primaryMobileDropdownMenu) return;
      primaryMobileDropdownToggle.classList.add('active');
      primaryMobileDropdownMenu.classList.add('active');
    };
    const revealCurrentMobileItem = () => {
      currentMobileItem = findCurrentMobileItem();
      currentMobileGroup = currentMobileItem?.closest('.mobile-dropdown-group');
      mobileDropdownItems.forEach((item) => item.classList.toggle('active', item === currentMobileItem));
      if (!currentMobileItem) return;
      if (currentMobileGroup) {
        closeSiblingMobileGroups(currentMobileGroup);
        setMobileGroupOpen(currentMobileGroup, true);
      } else {
        closeSiblingMobileGroups(null);
      }
      window.setTimeout(() => {
        currentMobileItem.scrollIntoView({ block: 'center' });
      }, 80);
    };

    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('active');
      const menuOpen = mobileMenu.classList.contains('active');
      document.body.style.overflow = menuOpen ? 'hidden' : '';
      document.body.classList.toggle('mobile-menu-open', menuOpen);
      hamburger.setAttribute('aria-expanded', menuOpen ? 'true' : 'false');
      hamburger.setAttribute('aria-label', menuOpen ? 'Close menu' : 'Menu');
      if (menuOpen) {
        openPrimaryMobileDropdown();
        revealCurrentMobileItem();
      }
      
      // Animate hamburger
      const spans = hamburger.querySelectorAll('span');
      if (hamburger.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans[0].style.transform = '';
        spans[1].style.opacity = '';
        spans[2].style.transform = '';
      }
    });

    // Close mobile menu when clicking a link (exclude dropdown toggles)
    mobileLinks.forEach(link => {
      if (!link.classList.contains('mobile-dropdown-toggle')) {
        link.addEventListener('click', () => {
          hamburger.classList.remove('active');
          mobileMenu.classList.remove('active');
          document.body.style.overflow = '';
          document.body.classList.remove('mobile-menu-open');
          hamburger.setAttribute('aria-expanded', 'false');
          hamburger.setAttribute('aria-label', 'Menu');
          
          const spans = hamburger.querySelectorAll('span');
          spans[0].style.transform = '';
          spans[1].style.opacity = '';
          spans[2].style.transform = '';
        });
      }
    });
    
    // Mobile dropdown toggle
    const mobileDropdownToggles = document.querySelectorAll('.mobile-dropdown-toggle');
    mobileDropdownToggles.forEach(toggle => {
      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        toggle.classList.toggle('active');
        const dropdownMenu = toggle.nextElementSibling;
        if (dropdownMenu) {
          dropdownMenu.classList.toggle('active');
        }
      });
    });

    // Collapse each service category inside the mobile menu until the heading is tapped.
    mobileDropdownGroups.forEach(group => {
      const heading = group.querySelector('.mobile-dropdown-heading');
      if (!heading) return;
      heading.setAttribute('role', 'button');
      heading.setAttribute('tabindex', '0');
      heading.setAttribute('aria-expanded', 'false');

      const toggleGroup = () => {
        const shouldOpen = !group.classList.contains('active');
        closeSiblingMobileGroups(shouldOpen ? group : null);
        setMobileGroupOpen(group, shouldOpen);
      };

      heading.addEventListener('click', toggleGroup);
      heading.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleGroup();
        }
      });
    });
  }

  // Language toggle
  const langBtns = document.querySelectorAll('.lang-btn');

  function normalizeLanguage(value) {
    const label = (value || '').trim().toLowerCase();
    if (label === 'en' || label.includes('english')) return 'en';
    if (label.includes('简') || label.includes('hans')) return 'zh-Hans';
    return 'zh-Hant';
  }

  function applyLanguage(lang) {
    document.documentElement.setAttribute('lang', lang);

    langBtns.forEach(btn => {
      btn.classList.toggle('active', normalizeLanguage(btn.dataset.lang || btn.textContent) === lang);
    });

    document.querySelectorAll('[data-i18n-hant][data-i18n-hans][data-i18n-en]').forEach(el => {
      el.textContent = lang === 'en'
        ? el.dataset.i18nEn
        : (lang === 'zh-Hans' ? el.dataset.i18nHans : el.dataset.i18nHant);
      if (el.hasAttribute('data-text')) {
        el.setAttribute('data-text', el.textContent);
      }
    });

    document.querySelectorAll('[data-i18n-placeholder-hant][data-i18n-placeholder-hans][data-i18n-placeholder-en]').forEach(el => {
      el.placeholder = lang === 'en'
        ? el.dataset.i18nPlaceholderEn
        : (lang === 'zh-Hans' ? el.dataset.i18nPlaceholderHans : el.dataset.i18nPlaceholderHant);
    });

    document.querySelectorAll('[data-i18n-html-hant][data-i18n-html-hans][data-i18n-html-en]').forEach(el => {
      el.innerHTML = lang === 'en'
        ? el.dataset.i18nHtmlEn
        : (lang === 'zh-Hans' ? el.dataset.i18nHtmlHans : el.dataset.i18nHtmlHant);
    });

    const attrSuffix = lang === 'en' ? 'En' : (lang === 'zh-Hans' ? 'Hans' : 'Hant');
    [['alt', 'alt', 'Alt'], ['aria-label', 'aria-label', 'AriaLabel'], ['title', 'tooltip', 'Tooltip']].forEach(([attr, name, key]) => {
      document.querySelectorAll(`[data-i18n-${name}-en]`).forEach(el => {
        const value = el.dataset[`i18n${key}${attrSuffix}`];
        if (value != null) el.setAttribute(attr, value);
      });
    });

    document.querySelectorAll('table td[data-label]').forEach(td => {
      const original = td.dataset.labelHant || (td.dataset.labelHant = td.getAttribute('data-label'));
      const table = td.closest('table');
      const headRow = table && table.tHead && table.tHead.rows[table.tHead.rows.length - 1];
      const th = headRow && headRow.cells[td.cellIndex];
      if (!th) return;
      const source = th.getAttribute('data-i18n-hant') === original ? th : th.querySelector(`[data-i18n-hant="${CSS.escape(original)}"]`);
      td.setAttribute('data-label', source ? source.textContent.trim() : original);
    });
    initHeroHighlightWrapping();

    const pageTitle = document.querySelector('title[data-title-hant][data-title-hans][data-title-en]');
    if (pageTitle) {
      pageTitle.textContent = lang === 'en'
        ? pageTitle.dataset.titleEn
        : (lang === 'zh-Hans' ? pageTitle.dataset.titleHans : pageTitle.dataset.titleHant);
    }

    const pageDesc = document.querySelector('meta[name="description"][data-desc-hant][data-desc-hans][data-desc-en]');
    if (pageDesc) {
      pageDesc.setAttribute(
        'content',
        lang === 'en'
          ? pageDesc.dataset.descEn
          : (lang === 'zh-Hans' ? pageDesc.dataset.descHans : pageDesc.dataset.descHant)
      );
    }
  }

  // The language is kept per tab (sessionStorage) so a reload stays in the language on screen even
  // when another tab picked a different one; localStorage only seeds new tabs.
  function readSavedLanguage() {
    try {
      const own = sessionStorage.getItem('uniqueLogicLanguage');
      if (own) return own;
    } catch (error) { /* ignore */ }
    try {
      return localStorage.getItem('uniqueLogicLanguage');
    } catch (error) {
      return null;
    }
  }

  function saveLanguage(lang) {
    try { sessionStorage.setItem('uniqueLogicLanguage', lang); } catch (error) { /* ignore */ }
    try { localStorage.setItem('uniqueLogicLanguage', lang); } catch (error) { /* ignore */ }
  }

  langBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = normalizeLanguage(btn.dataset.lang || btn.textContent);
      saveLanguage(lang);
      applyLanguage(lang);
    });
  });

  let initialLanguage = normalizeLanguage(document.documentElement.lang);
  const savedLanguage = readSavedLanguage();
  if (savedLanguage) initialLanguage = normalizeLanguage(savedLanguage);
  applyLanguage(initialLanguage);

  // The language the reader sees on this page always follows them to the next page, even if another
  // tab changed the saved language in the meantime. A page restored from the back/forward cache
  // is switched back to the saved language too.
  const KNOWN_LANGS = { 'zh-Hant': 1, 'zh-Hans': 1, en: 1 };
  document.addEventListener('click', (event) => {
    const link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link || link.target === '_blank' || event.defaultPrevented) return;
    let url;
    try { url = new URL(link.href, window.location.href); } catch (error) { return; }
    if (url.origin !== window.location.origin || !/\.html$/.test(url.pathname)) return;
    const current = document.documentElement.getAttribute('lang');
    if (!KNOWN_LANGS[current]) return;
    saveLanguage(current);
  }, true);

  // Reload keeps the language on screen: remember it for this tab whenever the page is left.
  window.addEventListener('pagehide', () => {
    const current = document.documentElement.getAttribute('lang');
    if (!KNOWN_LANGS[current]) return;
    try { sessionStorage.setItem('uniqueLogicLanguage', current); } catch (error) { /* ignore */ }
  });

  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    const saved = readSavedLanguage();
    if (saved && KNOWN_LANGS[saved]) applyLanguage(saved);
  });

  // Blog Category Filter & Pagination
  initBlogPagination();
  
  // Subscribe form — handled by initFormHandling() now
}

/* ============================================
   SCROLL REVEAL ANIMATIONS
   ============================================ */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-text, .reveal-item');
  
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Optional: stop observing after reveal
        // revealObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  revealElements.forEach(el => {
    revealObserver.observe(el);
  });

  // Also handle section headers
  const sectionHeaders = document.querySelectorAll('.section-header');
  sectionHeaders.forEach(header => {
    const tag = header.querySelector('.section-tag');
    const title = header.querySelector('.section-title');
    const desc = header.querySelector('.section-desc');
    
    if (tag) revealObserver.observe(tag);
    if (title) revealObserver.observe(title);
    if (desc) revealObserver.observe(desc);
  });
}

/* ============================================
   FAQ ACCORDION
   ============================================ */
function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');
  
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    
    question.addEventListener('click', () => {
      // Close other items
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
        }
      });
      
      // Toggle current item
      item.classList.toggle('active');
    });
  });
}

/* ============================================
   SMOOTH SCROLL
   ============================================ */
function initSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');
  
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#') return;
      
      const target = document.querySelector(href);
      if (!target) return;
      
      e.preventDefault();
      
      const navHeight = document.querySelector('.nav')?.offsetHeight || 0;
      const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
      
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    });
  });
}

/* ============================================
   FORM HANDLING
   ============================================ */
function detectFormType(form) {
  if (form.id === 'subscribeForm' || form.classList.contains('subscribe-form')) return 'subscribe';
  if (form.id === 'contactForm' || form.classList.contains('contact-form')) return 'contact';
  if (form.classList.contains('cta-form')) return 'cta';
  // Fallback: if it has company/website fields it's contact, otherwise cta
  if (form.querySelector('[name="company"]') || form.querySelector('[name="website"]')) return 'contact';
  return 'cta';
}

function getSuccessMessage(formType) {
  const lang = document.documentElement.lang || '';
  const path = window.location.pathname || '';
  const isEn = lang.startsWith('en') || path.startsWith('/en');
  const isSc = path.startsWith('/sc');
  if (isEn) {
    if (formType === 'subscribe') return 'Thank you for subscribing!';
    return 'Thank you! Your message has been sent.';
  }
  if (isSc) {
    if (formType === 'subscribe') return '感谢订阅！';
    return '感谢！您的讯息已成功发送。';
  }
  if (formType === 'subscribe') return '感謝訂閱！';
  return '感謝！您的訊息已成功發送。';
}

function getErrorMessage() {
  const path = window.location.pathname || '';
  if (path.startsWith('/en')) return 'Failed to send. Please try again later.';
  if (path.startsWith('/sc')) return '发送失败，请稍后再试。';
  return '發送失敗，請稍後再試。';
}

function initFormHandling() {
  const forms = document.querySelectorAll('form');

  forms.forEach(form => {
    // Skip forms already bound
    if (form.dataset.ulBound === '1') return;
    form.dataset.ulBound = '1';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const formType = detectFormType(form);
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      data.form_type = formType;
      data.page_url = window.location.href;

      const submitBtn = form.querySelector('button[type="submit"]');
      if (!submitBtn) return;
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>...</span>';

      try {
        const res = await fetch('/wp-json/ul/v1/contact', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        const result = await res.json();

        if (res.ok && result.success) {
          submitBtn.innerHTML = '<span>' + getSuccessMessage(formType) + '</span>';
          submitBtn.style.background = '#16a34a';
          form.reset();
          setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.style.background = '';
            submitBtn.disabled = false;
          }, 4000);
        } else {
          submitBtn.innerHTML = '<span>' + (result.message || getErrorMessage()) + '</span>';
          submitBtn.style.background = '#dc2626';
          setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.style.background = '';
            submitBtn.disabled = false;
          }, 3000);
        }
      } catch (err) {
        console.error('Form submission error:', err);
        submitBtn.innerHTML = '<span>' + getErrorMessage() + '</span>';
        submitBtn.style.background = '#dc2626';
        setTimeout(() => {
          submitBtn.innerHTML = originalText;
          submitBtn.style.background = '';
          submitBtn.disabled = false;
        }, 3000);
      }
    });
  });

  // Add focus states for better UX
  const inputs = document.querySelectorAll('input, textarea, select');
  inputs.forEach(input => {
    input.addEventListener('focus', () => {
      input.parentElement.classList.add('focused');
    });
    
    input.addEventListener('blur', () => {
      input.parentElement.classList.remove('focused');
    });
  });
}

/* ============================================
   TEXT SCRAMBLE EFFECT (Optional enhancement)
   ============================================ */
class TextScramble {
  constructor(el) {
    this.el = el;
    this.chars = '!<>-_\\/[]{}—=+*^?#________';
    this.update = this.update.bind(this);
  }
  
  setText(newText) {
    const oldText = this.el.innerText;
    const length = Math.max(oldText.length, newText.length);
    const promise = new Promise((resolve) => this.resolve = resolve);
    this.queue = [];
    
    for (let i = 0; i < length; i++) {
      const from = oldText[i] || '';
      const to = newText[i] || '';
      const start = Math.floor(Math.random() * 40);
      const end = start + Math.floor(Math.random() * 40);
      this.queue.push({ from, to, start, end });
    }
    
    cancelAnimationFrame(this.frameRequest);
    this.frame = 0;
    this.update();
    return promise;
  }
  
  update() {
    let output = '';
    let complete = 0;
    
    for (let i = 0, n = this.queue.length; i < n; i++) {
      let { from, to, start, end, char } = this.queue[i];
      
      if (this.frame >= end) {
        complete++;
        output += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.28) {
          char = this.randomChar();
          this.queue[i].char = char;
        }
        output += `<span class="scramble-char">${char}</span>`;
      } else {
        output += from;
      }
    }
    
    this.el.innerHTML = output;
    
    if (complete === this.queue.length) {
      this.resolve();
    } else {
      this.frameRequest = requestAnimationFrame(this.update);
      this.frame++;
    }
  }
  
  randomChar() {
    return this.chars[Math.floor(Math.random() * this.chars.length)];
  }
}

/* ============================================
   PARALLAX EFFECT (For elements with data-parallax)
   ============================================ */
function initParallax() {
  const parallaxElements = document.querySelectorAll('[data-parallax]');
  
  if (parallaxElements.length === 0) return;
  
  window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    
    parallaxElements.forEach(el => {
      const speed = parseFloat(el.dataset.parallax) || 0.5;
      const yPos = -(scrolled * speed);
      el.style.transform = `translateY(${yPos}px)`;
    });
  });
}

/* ============================================
   NUMBER COUNTER ANIMATION
   ============================================ */
function animateCounter(element, target, duration = 2000) {
  const start = 0;
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease out cubic
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(easeProgress * target);
    
    element.textContent = current.toLocaleString();
    
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      element.textContent = target.toLocaleString();
    }
  }
  
  requestAnimationFrame(update);
}

// Initialize counters when they come into view
function initCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.counter, 10);
        animateCounter(entry.target, target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  
  counters.forEach(counter => observer.observe(counter));
}

/* ============================================
   MAGNETIC BUTTON EFFECT
   ============================================ */
function initMagneticButtons() {
  const buttons = document.querySelectorAll('.btn-magnetic');
  
  buttons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
    });
    
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

/* ============================================
   HORIZONTAL SCROLL FOR SERVICES
   ============================================ */
function initHorizontalScroll() {
  const scrollContainer = document.querySelector('.services-scroll');
  if (!scrollContainer) return;
  
  let isDown = false;
  let startX;
  let scrollLeft;
  
  scrollContainer.addEventListener('mousedown', (e) => {
    isDown = true;
    scrollContainer.style.cursor = 'grabbing';
    startX = e.pageX - scrollContainer.offsetLeft;
    scrollLeft = scrollContainer.scrollLeft;
  });
  
  scrollContainer.addEventListener('mouseleave', () => {
    isDown = false;
    scrollContainer.style.cursor = 'grab';
  });
  
  scrollContainer.addEventListener('mouseup', () => {
    isDown = false;
    scrollContainer.style.cursor = 'grab';
  });
  
  scrollContainer.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - scrollContainer.offsetLeft;
    const walk = (x - startX) * 2;
    scrollContainer.scrollLeft = scrollLeft - walk;
  });
}

/* ============================================
   FLOATING CTA BAR
   ============================================ */
function initFloatingCTA() {
  const floatingCTA = document.getElementById('floatingCta');
  if (!floatingCTA) return;

  let lastScroll = 0;
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const scrollY = window.pageYOffset;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        const contactSection = document.getElementById('contact');
        
        // Show floating CTA after scrolling past hero section
        if (scrollY > windowHeight * 0.5) {
          // Hide when approaching contact section
          if (contactSection) {
            const contactRect = contactSection.getBoundingClientRect();
            if (contactRect.top < windowHeight) {
              floatingCTA.classList.remove('visible');
            } else {
              floatingCTA.classList.add('visible');
            }
          } else {
            floatingCTA.classList.add('visible');
          }
        } else {
          floatingCTA.classList.remove('visible');
        }
        
        lastScroll = scrollY;
        ticking = false;
      });
      ticking = true;
    }
  });
}

/* ============================================
   TRUST BANNER COUNTERS
   ============================================ */
function initTrustCounters() {
  const trustNumbers = document.querySelectorAll('.trust-number[data-counter]');
  
  if (trustNumbers.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.counter, 10);
        animateTrustCounter(entry.target, target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  
  trustNumbers.forEach(counter => observer.observe(counter));
}

function animateTrustCounter(element, target, duration = 2000) {
  const start = 0;
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease out cubic
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(easeProgress * target);
    
    element.textContent = current;
    
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      element.textContent = target;
    }
  }
  
  requestAnimationFrame(update);
}

/* ============================================
   PROCESS TIMELINE ANIMATION
   Rope falling effect on scroll
   ============================================ */
function initProcessTimeline() {
  // Every timeline on the page gets its own rope animation (a page can hold a
  // Traditional Chinese and a Simplified Chinese copy; only one is visible at a time).
  const timelines = Array.from(document.querySelectorAll('.process-timeline'));
  if (!timelines.length) return;

  const items = timelines.map((timeline) => ({
    timeline,
    section: timeline.closest('.process-section') || timeline,
    done: false
  }));

  let ticking = false;

  function checkScroll() {
    const windowHeight = window.innerHeight;
    // Trigger when section is 40% into viewport
    const triggerPoint = windowHeight * 0.6;

    items.forEach((item) => {
      const rect = item.section.getBoundingClientRect();

      if (rect.top < triggerPoint && !item.done) {
        // Add falling class to trigger rope animation
        item.timeline.classList.add('falling');
        item.done = true;
      }

      // Optional: reverse when scrolling back up
      if (rect.top > windowHeight && item.done) {
        item.timeline.classList.remove('falling');
        item.done = false;
      }
    });
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        checkScroll();
        ticking = false;
      });
      ticking = true;
    }
  });

  // Initial check
  checkScroll();
}

// Initialize additional features
document.addEventListener('DOMContentLoaded', () => {
  initParallax();
  initCounters();
  initMagneticButtons();
  initHorizontalScroll();
});

/* ============================================
   BLOG PAGINATION & FILTERING
   ============================================ */
function initBlogPagination() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const allBlogCards = document.querySelectorAll('.blog-card');
  const blogGrid = document.querySelector('.blog-grid');
  const pagination = document.getElementById('blogPagination');
  const pageNumbersContainer = document.getElementById('pageNumbers');
  const prevBtn = document.getElementById('prevPage');
  const nextBtn = document.getElementById('nextPage');
  
  // Mobile Filter Dropdown - initialize first (before early return)
  const dropdownToggle = document.getElementById('filterDropdownToggle');
  const dropdownMenu = document.getElementById('filterDropdownMenu');
  const dropdownItems = document.querySelectorAll('.filter-dropdown-item');
  const dropdownLabel = document.querySelector('.filter-dropdown-label');
  
  if (dropdownToggle && dropdownMenu) {
    // Toggle dropdown
    dropdownToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdownToggle.classList.toggle('active');
      dropdownMenu.classList.toggle('open');
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!dropdownToggle.contains(e.target) && !dropdownMenu.contains(e.target)) {
        dropdownToggle.classList.remove('active');
        dropdownMenu.classList.remove('open');
      }
    });
  }
  
  // If the grid is server-paginated (rerenderer.js handles fetching per page),
  // skip client-side pagination entirely — the server controls paging & filtering.
  if (blogGrid && blogGrid.dataset.serverPaginated === 'true') return;

  if (!blogGrid || allBlogCards.length === 0) return;
  
  const ITEMS_PER_PAGE = 6;
  let currentPage = 1;
  let currentCategory = 'all';

  function applyCategoryFromHash(rerender) {
    var cat = (window.location.hash.match(/category=(\w+)/) || [])[1];
    if (!cat || !document.querySelector('.filter-btn[data-category="' + cat + '"]')) return;
    currentCategory = cat;
    currentPage = 1;
    filterBtns.forEach(function(b) { b.classList.toggle('active', b.dataset.category === cat); });
    dropdownItems.forEach(function(i) { i.classList.toggle('active', i.dataset.category === cat); });
    if (dropdownLabel) {
      var matchedBtn = document.querySelector('.filter-btn[data-category="' + cat + '"]');
      if (matchedBtn) dropdownLabel.textContent = matchedBtn.textContent;
    }
    if (rerender) {
      renderCards();
      renderPageNumbers();
      updateNavButtons();
    }
  }

  applyCategoryFromHash(false);

  window.addEventListener('hashchange', function() { applyCategoryFromHash(true); });

  // Get filtered cards based on current category
  function getFilteredCards() {
    return Array.from(allBlogCards).filter(card => {
      return currentCategory === 'all' || card.dataset.category === currentCategory;
    });
  }
  
  // Calculate total pages
  function getTotalPages() {
    const filteredCards = getFilteredCards();
    return Math.ceil(filteredCards.length / ITEMS_PER_PAGE);
  }
  
  // Render page numbers
  function renderPageNumbers() {
    if (!pageNumbersContainer) return;
    
    const totalPages = getTotalPages();
    pageNumbersContainer.innerHTML = '';
    
    // Always show first page
    if (totalPages > 0) {
      addPageNumber(1);
    }
    
    // Show ellipsis and middle pages
    if (totalPages > 5) {
      if (currentPage > 3) {
        addEllipsis();
      }
      
      // Show pages around current page
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      
      for (let i = start; i <= end; i++) {
        if (i !== 1 && i !== totalPages) {
          addPageNumber(i);
        }
      }
      
      if (currentPage < totalPages - 2) {
        addEllipsis();
      }
      
      // Always show last page
      if (totalPages > 1) {
        addPageNumber(totalPages);
      }
    } else {
      // Show all page numbers if 5 or less
      for (let i = 2; i <= totalPages; i++) {
        addPageNumber(i);
      }
    }
  }
  
  function addPageNumber(num) {
    const btn = document.createElement('button');
    btn.className = 'page-number' + (num === currentPage ? ' active' : '');
    btn.textContent = num;
    btn.addEventListener('click', () => goToPage(num));
    pageNumbersContainer.appendChild(btn);
  }
  
  function addEllipsis() {
    const span = document.createElement('span');
    span.className = 'page-ellipsis';
    span.textContent = '...';
    pageNumbersContainer.appendChild(span);
  }
  
  // Go to specific page
  function goToPage(page) {
    const totalPages = getTotalPages();
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    renderCards();
    renderPageNumbers();
    updateNavButtons();
    
    // Scroll to top of blog section
    const blogMain = document.querySelector('.blog-main');
    if (blogMain) {
      blogMain.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  
  // Update prev/next buttons
  function updateNavButtons() {
    const totalPages = getTotalPages();
    
    if (prevBtn) {
      prevBtn.disabled = currentPage === 1;
    }
    if (nextBtn) {
      nextBtn.disabled = currentPage === totalPages || totalPages === 0;
    }
    
    // Hide pagination if only 1 page or no pages
    if (pagination) {
      pagination.style.display = totalPages <= 1 ? 'none' : 'flex';
    }
  }
  
  // Render cards for current page
  function renderCards() {
    const filteredCards = getFilteredCards();
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    
    // Hide all cards first
    allBlogCards.forEach(card => {
      card.classList.add('hidden');
      card.style.display = 'none';
    });
    
    // Show cards for current page
    filteredCards.forEach((card, index) => {
      if (index >= startIndex && index < endIndex) {
        card.classList.remove('hidden');
        card.style.display = 'block';
        // Re-trigger reveal animation
        card.classList.remove('revealed');
        setTimeout(() => card.classList.add('revealed'), 50 + (index - startIndex) * 100);
      }
    });
  }
  
  // Filter button click handlers (Desktop)
  if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Update active button
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Update category and reset to page 1
        currentCategory = btn.dataset.category;
        currentPage = 1;
        
        // Re-render
        renderCards();
        renderPageNumbers();
        updateNavButtons();
        
        // Sync mobile dropdown
        syncMobileDropdown(btn.dataset.category, btn.textContent);
      });
    });
  }
  
  // Sync mobile dropdown with desktop filter
  function syncMobileDropdown(category, label) {
    if (dropdownLabel) {
      dropdownLabel.textContent = label;
    }
    dropdownItems.forEach(item => {
      item.classList.toggle('active', item.dataset.category === category);
    });
  }
  
  // Sync desktop filters with mobile dropdown
  function syncDesktopFilters(category) {
    filterBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category === category);
    });
  }
  
  // Dropdown item click handlers (filtering logic)
  if (dropdownItems.length > 0) {
    dropdownItems.forEach(item => {
      item.addEventListener('click', () => {
        // Update active item
        dropdownItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        
        // Update label
        if (dropdownLabel) {
          dropdownLabel.textContent = item.textContent;
        }
        
        // Close dropdown
        if (dropdownToggle) dropdownToggle.classList.remove('active');
        if (dropdownMenu) dropdownMenu.classList.remove('open');
        
        // Update category and reset to page 1
        currentCategory = item.dataset.category;
        currentPage = 1;
        
        // Re-render
        renderCards();
        renderPageNumbers();
        updateNavButtons();
        
        // Sync desktop filters
        syncDesktopFilters(item.dataset.category);
      });
    });
  }
  
  // Prev/Next button handlers
  if (prevBtn) {
    prevBtn.addEventListener('click', () => goToPage(currentPage - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => goToPage(currentPage + 1));
  }
  
  // Initial render
  renderCards();
  renderPageNumbers();
  updateNavButtons();
}
