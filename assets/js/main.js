/* ==========================================================================
   TRITECH COMPUTERS & ENGINEERS — MAIN
   Core site behaviour: loader, navigation, mega menu, accordion, slider,
   floating UI, page transitions.
   Vanilla ES6. No dependencies.
   --------------------------------------------------------------------------
   01. Utilities
   02. Loading Screen
   03. Sticky / Smart Header
   04. Mobile Drawer
   05. Mega Menu
   06. Active Link Highlighting
   07. Ripple Buttons
   08. Accordion
   09. Testimonial Slider
   10. Back To Top
   11. Floating Contact Button
   12. Smooth Anchor Scrolling
   13. Page Transitions
   14. Lazy Image Fade-in
   15. Current Year Stamp
   16. Boot
   ========================================================================== */

'use strict';

/* ==========================================================================
   01. UTILITIES
   ========================================================================== */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/** Trailing-edge debounce. */
const debounce = (fn, wait = 150) => {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
};

/** rAF-throttled wrapper for scroll/mouse handlers. */
const rafThrottle = (fn) => {
  let queued = false;
  return (...args) => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fn(...args);
    });
  };
};

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isDesktop = () => window.matchMedia('(min-width: 1025px)').matches;

/* ==========================================================================
   02. LOADING SCREEN
   Progress bar advances on real asset load events, then the veil lifts.
   ========================================================================== */
function initLoader() {
  const loader = $('.loader');
  if (!loader) return;

  const bar = $('.loader__bar span', loader);
  const images = $$('img');
  const total = images.length + 1; // +1 for the window load event itself
  let done = 0;

  const paint = () => {
    done += 1;
    if (bar) bar.style.width = `${Math.min((done / total) * 100, 100)}%`;
  };

  images.forEach((img) => {
    if (img.complete) {
      paint();
    } else {
      img.addEventListener('load', paint, { once: true });
      img.addEventListener('error', paint, { once: true });
    }
  });

  const dismiss = () => {
    if (bar) bar.style.width = '100%';
    setTimeout(() => {
      loader.classList.add('is-done');
      document.body.classList.remove('is-locked');
      // Let the reveal observer catch anything already in view.
      document.dispatchEvent(new CustomEvent('tritech:loaded'));
      setTimeout(() => loader.remove(), 600);
    }, 260);
  };

  window.addEventListener('load', () => {
    paint();
    dismiss();
  });

  // Safety valve: never trap the user behind the veil.
  setTimeout(dismiss, 4000);
}

/* ==========================================================================
   03. STICKY / SMART HEADER
   Glass state after 20px; hides on scroll-down, returns on scroll-up.
   ========================================================================== */
function initHeader() {
  const header = $('.header');
  if (!header) return;

  let lastY = window.scrollY;
  const HIDE_AFTER = 400;

  const onScroll = rafThrottle(() => {
    const y = window.scrollY;

    header.classList.toggle('is-scrolled', y > 20);

    // Never hide while the mobile drawer or a mega menu is open.
    const menuOpen =
      $('.nav')?.classList.contains('is-open') ||
      $('.nav__item.is-open') !== null;

    if (!menuOpen && y > HIDE_AFTER) {
      header.classList.toggle('is-hidden', y > lastY + 4);
    } else {
      header.classList.remove('is-hidden');
    }

    lastY = y;
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ==========================================================================
   04. MOBILE DRAWER
   ========================================================================== */
function initDrawer() {
  const toggle = $('.nav-toggle');
  const nav = $('.nav');
  const backdrop = $('.nav-backdrop');
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.classList.toggle('is-active', open);
    toggle.setAttribute('aria-expanded', String(open));
    backdrop?.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);

    if (!open) {
      // Collapse any expanded mega panel so it reopens clean next time.
      $$('.nav__item.is-open').forEach((item) => {
        item.classList.remove('is-open');
        $('.nav__link', item)?.setAttribute('aria-expanded', 'false');
      });
    }
  };

  toggle.addEventListener('click', () =>
    setOpen(!nav.classList.contains('is-open'))
  );

  backdrop?.addEventListener('click', () => setOpen(false));

  // Close on link tap (but not on the mega-menu parent toggle).
  $$('.nav a').forEach((link) => {
    link.addEventListener('click', () => {
      if (!link.hasAttribute('aria-expanded')) setOpen(false);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Reset state when resizing back up to desktop.
  window.addEventListener(
    'resize',
    debounce(() => {
      if (isDesktop() && nav.classList.contains('is-open')) setOpen(false);
    }, 200)
  );
}

/* ==========================================================================
   05. MEGA MENU
   Hover-intent on desktop, click-to-expand accordion on mobile.
   Fully keyboard operable in both modes.
   ========================================================================== */
function initMegaMenu() {
  const items = $$('.nav__item--has-mega');
  if (!items.length) return;

  items.forEach((item) => {
    const link = $('.nav__link', item);
    const mega = $('.mega', item);
    if (!link || !mega) return;

    let hoverTimer;

    const open = () => {
      items.forEach((other) => {
        if (other !== item) {
          other.classList.remove('is-open');
          $('.nav__link', other)?.setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.add('is-open');
      link.setAttribute('aria-expanded', 'true');
    };

    const close = () => {
      item.classList.remove('is-open');
      link.setAttribute('aria-expanded', 'false');
    };

    // --- Desktop: hover with a small intent delay ---
    item.addEventListener('mouseenter', () => {
      if (!isDesktop()) return;
      clearTimeout(hoverTimer);
      open();
    });

    item.addEventListener('mouseleave', () => {
      if (!isDesktop()) return;
      hoverTimer = setTimeout(close, 160);
    });

    // --- Click: toggles on mobile, and lets keyboard users open on desktop ---
    link.addEventListener('click', (e) => {
      e.preventDefault();
      item.classList.contains('is-open') ? close() : open();
    });

    // --- Keyboard ---
    link.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        open();
        $('.mega__link', mega)?.focus();
      }
      if (e.key === 'Escape') close();
    });

    mega.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        close();
        link.focus();
      }
    });

    // Close when focus leaves the whole item (desktop only).
    item.addEventListener('focusout', (e) => {
      if (isDesktop() && !item.contains(e.relatedTarget)) close();
    });
  });

  // Click-away on desktop.
  document.addEventListener('click', (e) => {
    if (!isDesktop()) return;
    if (!e.target.closest('.nav__item--has-mega')) {
      items.forEach((item) => {
        item.classList.remove('is-open');
        $('.nav__link', item)?.setAttribute('aria-expanded', 'false');
      });
    }
  });
}

/* ==========================================================================
   06. ACTIVE LINK HIGHLIGHTING
   Marks the nav link matching the current document.
   ========================================================================== */
function initActiveLinks() {
  const file = window.location.pathname.split('/').pop() || 'index.html';

  $$('.nav__link[href], .footer__links a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http')) return;
    if (href === file) {
      link.classList.add('is-active');
      if (link.classList.contains('nav__link')) {
        link.setAttribute('aria-current', 'page');
      }
    }
  });
}

/* ==========================================================================
   07. RIPPLE BUTTONS
   Injects a positioned span that scales out from the click point.
   ========================================================================== */
function initRipple() {
  document.addEventListener('pointerdown', (e) => {
    const target = e.target.closest('.btn, .chip, .social-btn, .slider__btn');
    if (!target || prefersReducedMotion()) return;

    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement('span');

    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;

    target.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), {
      once: true,
    });
  });
}

/* ==========================================================================
   08. ACCORDION
   Grid-rows transition gives a true auto-height animation.
   ========================================================================== */
function initAccordion() {
  $$('.accordion').forEach((accordion) => {
    const single = accordion.dataset.single === 'true';
    const items = $$('.acc-item', accordion);

    items.forEach((item) => {
      const trigger = $('.acc-trigger', item);
      const panel = $('.acc-panel', item);
      if (!trigger || !panel) return;

      trigger.addEventListener('click', () => {
        const willOpen = !item.classList.contains('is-open');

        if (single && willOpen) {
          items.forEach((other) => {
            other.classList.remove('is-open');
            $('.acc-trigger', other)?.setAttribute('aria-expanded', 'false');
          });
        }

        item.classList.toggle('is-open', willOpen);
        trigger.setAttribute('aria-expanded', String(willOpen));
      });
    });
  });
}

/* ==========================================================================
   09. TESTIMONIAL SLIDER
   Responsive slides-per-view, arrows, dots, keyboard and swipe.
   ========================================================================== */
function initSlider() {
  $$('.slider').forEach((slider) => {
    const track = $('.slider__track', slider);
    const slides = $$('.slider__slide', slider);
    const prev = $('[data-slider-prev]', slider);
    const next = $('[data-slider-next]', slider);
    const dotsWrap = $('.slider__dots', slider);
    if (!track || !slides.length) return;

    let index = 0;

    const perView = () => {
      if (window.matchMedia('(max-width: 640px)').matches) return 1;
      if (window.matchMedia('(max-width: 1024px)').matches) return 2;
      return 3;
    };

    const maxIndex = () => Math.max(0, slides.length - perView());

    const buildDots = () => {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = '';
      for (let i = 0; i <= maxIndex(); i += 1) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slider__dot';
        dot.setAttribute('aria-label', `Go to testimonial group ${i + 1}`);
        dot.addEventListener('click', () => go(i));
        dotsWrap.appendChild(dot);
      }
    };

    const render = () => {
      const step = 100 / perView();
      track.style.transform = `translate3d(-${index * step}%, 0, 0)`;

      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index >= maxIndex();

      $$('.slider__dot', dotsWrap).forEach((dot, i) =>
        dot.classList.toggle('is-active', i === index)
      );

      // Hide off-screen slides from assistive tech and tab order.
      slides.forEach((slide, i) => {
        const visible = i >= index && i < index + perView();
        slide.setAttribute('aria-hidden', String(!visible));
        $$('a, button', slide).forEach((el) => {
          el.tabIndex = visible ? 0 : -1;
        });
      });
    };

    const go = (i) => {
      index = Math.max(0, Math.min(i, maxIndex()));
      render();
    };

    prev?.addEventListener('click', () => go(index - 1));
    next?.addEventListener('click', () => go(index + 1));

    // Keyboard
    slider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') go(index - 1);
      if (e.key === 'ArrowRight') go(index + 1);
    });

    // Touch swipe
    let startX = 0;
    let delta = 0;

    slider.addEventListener(
      'touchstart',
      (e) => {
        startX = e.touches[0].clientX;
        delta = 0;
      },
      { passive: true }
    );

    slider.addEventListener(
      'touchmove',
      (e) => {
        delta = e.touches[0].clientX - startX;
      },
      { passive: true }
    );

    slider.addEventListener('touchend', () => {
      if (Math.abs(delta) > 60) go(delta < 0 ? index + 1 : index - 1);
    });

    window.addEventListener(
      'resize',
      debounce(() => {
        index = Math.min(index, maxIndex());
        buildDots();
        render();
      }, 200)
    );

    buildDots();
    render();
  });
}

/* ==========================================================================
   10. BACK TO TOP
   Includes a circular progress ring showing read position.
   ========================================================================== */
function initBackToTop() {
  const btn = $('.to-top');
  if (!btn) return;

  const bar = $('.to-top__ring .bar', btn);
  const circumference = bar ? 2 * Math.PI * Number(bar.getAttribute('r')) : 0;

  if (bar) {
    bar.style.strokeDasharray = String(circumference);
    bar.style.strokeDashoffset = String(circumference);
  }

  const onScroll = rafThrottle(() => {
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;

    btn.classList.toggle('is-visible', window.scrollY > 500);

    if (bar) {
      bar.style.strokeDashoffset = String(circumference * (1 - progress));
    }
  });

  window.addEventListener('scroll', onScroll, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  });

  onScroll();
}

/* ==========================================================================
   11. FLOATING CONTACT BUTTON
   ========================================================================== */
function initFab() {
  const fab = $('.fab');
  if (!fab) return;

  const toggle = $('.fab__toggle', fab);

  const setOpen = (open) => {
    fab.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!fab.classList.contains('is-open'));
  });

  document.addEventListener('click', (e) => {
    if (!fab.contains(e.target)) setOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fab.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
}

/* ==========================================================================
   12. SMOOTH ANCHOR SCROLLING
   Offsets for the fixed header and moves focus for keyboard users.
   ========================================================================== */
function initAnchors() {
  $$('a[href^="#"]').forEach((link) => {
    const id = link.getAttribute('href');
    if (!id || id === '#' || id.length < 2) return;

    link.addEventListener('click', (e) => {
      const target = document.getElementById(id.slice(1));
      if (!target) return;

      e.preventDefault();

      const headerH = $('.header')?.offsetHeight ?? 0;
      const top =
        target.getBoundingClientRect().top + window.scrollY - headerH - 24;

      window.scrollTo({
        top,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });

      // Keep focus in sync with the visual jump.
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });
}

/* ==========================================================================
   13. PAGE TRANSITIONS
   Wipe out on same-origin navigation, wipe in on arrival.
   ========================================================================== */
function initPageTransitions() {
  const fx = $('.page-fx');
  if (!fx || prefersReducedMotion()) return;

  // Arrival: retract the panel.
  fx.classList.add('is-entering');
  requestAnimationFrame(() => {
    setTimeout(() => fx.classList.add('is-done'), 40);
  });

  $$('a[href]').forEach((link) => {
    const href = link.getAttribute('href');

    const external =
      link.hostname !== window.location.hostname ||
      link.target === '_blank' ||
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      link.hasAttribute('download');

    if (external) return;

    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;

      e.preventDefault();
      fx.classList.remove('is-entering', 'is-done');
      fx.classList.add('is-leaving');
      setTimeout(() => {
        window.location.href = href;
      }, 460);
    });
  });

  // Restore state when returning via the back button (bfcache).
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      fx.classList.remove('is-leaving');
      fx.classList.add('is-entering', 'is-done');
    }
  });
}

/* ==========================================================================
   14. LAZY IMAGE FADE-IN
   ========================================================================== */
function initLazyImages() {
  $$('img[data-lazy]').forEach((img) => {
    if (img.complete) {
      img.classList.add('is-loaded');
    } else {
      img.addEventListener('load', () => img.classList.add('is-loaded'), {
        once: true,
      });
    }
  });
}

/* ==========================================================================
   15. CURRENT YEAR STAMP
   ========================================================================== */
function initYear() {
  const year = String(new Date().getFullYear());
  $$('[data-year]').forEach((el) => {
    el.textContent = year;
  });
}

/* ==========================================================================
   16. BOOT
   ========================================================================== */
function boot() {
  initLoader();
  initHeader();
  initDrawer();
  initMegaMenu();
  initActiveLinks();
  initRipple();
  initAccordion();
  initSlider();
  initBackToTop();
  initFab();
  initAnchors();
  initPageTransitions();
  initLazyImages();
  initYear();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}

// Shared helpers for the other modules on the page.
window.Tritech = { $, $$, debounce, rafThrottle, prefersReducedMotion, isDesktop };