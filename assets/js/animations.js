/* ==========================================================================
   TRITECH COMPUTERS & ENGINEERS — ANIMATIONS
   Scroll reveal, counters, parallax, cursor, mouse glow, tilt, marquee.
   Every handler is rAF-throttled and writes only transform/opacity.
   --------------------------------------------------------------------------
   01. Scroll Reveal
   02. Animated Counters
   03. Parallax
   04. Custom Cursor
   05. Mouse Glow
   06. Card Tilt
   07. Marquee Duration
   08. Scroll Progress Bar
   09. Boot
   ========================================================================== */

'use strict';

(() => {
  const { $, $$, debounce, rafThrottle, prefersReducedMotion, isDesktop } =
    window.Tritech;

  /* ========================================================================
     01. SCROLL REVEAL
     One IntersectionObserver for the whole document. Children of a
     [data-stagger] container receive a cascading animation-delay.
     ======================================================================== */
  function initReveal() {
    const targets = $$('[data-reveal]');
    if (!targets.length) return;

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    // Pre-compute stagger delays so the observer stays cheap.
    $$('[data-stagger]').forEach((group) => {
      const step = Number(group.dataset.stagger) || 90;
      $$('[data-reveal]', group).forEach((child, i) => {
        child.style.animationDelay = `${i * step}ms`;
      });
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
    );

    targets.forEach((el) => observer.observe(el));

    // Anything already in view when the loader lifts should show immediately.
    document.addEventListener('tritech:loaded', () => {
      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          el.classList.add('is-revealed');
          observer.unobserve(el);
        }
      });
    });
  }

  /* ========================================================================
     02. ANIMATED COUNTERS
     Counts from 0 to [data-count] with an ease-out curve, once, on entry.
     Supports decimals via data-decimals and separators via data-separator.
     ======================================================================== */
  function initCounters() {
    const counters = $$('[data-count]');
    if (!counters.length) return;

    const format = (value, el) => {
      const decimals = Number(el.dataset.decimals) || 0;
      const fixed = value.toFixed(decimals);
      return el.dataset.separator === 'true'
        ? Number(fixed).toLocaleString('en-US', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          })
        : fixed;
    };

    const run = (el) => {
      const target = parseFloat(el.dataset.count);
      const duration = Number(el.dataset.duration) || 1800;

      if (prefersReducedMotion()) {
        el.textContent = format(target, el);
        return;
      }

      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        // easeOutExpo — fast start, gentle settle
        const eased =
          progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

        el.textContent = format(target * eased, el);

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = format(target, el);
          el.closest('.stat__value')?.classList.add('is-counted');
        }
      };

      requestAnimationFrame(tick);
    };

    if (!('IntersectionObserver' in window)) {
      counters.forEach(run);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          run(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((el) => {
      el.textContent = '0';
      observer.observe(el);
    });
  }

  /* ========================================================================
     03. PARALLAX
     data-parallax="0.2" — positive drifts slower than scroll, negative faster.
     Only runs on desktop; writes a CSS custom property, never layout.
     ======================================================================== */
  function initParallax() {
    const layers = $$('[data-parallax]');
    if (!layers.length || prefersReducedMotion()) return;

    let active = isDesktop();

    const update = rafThrottle(() => {
      if (!active) return;
      const viewportH = window.innerHeight;

      layers.forEach((layer) => {
        const rect = layer.getBoundingClientRect();
        // Skip anything far outside the viewport.
        if (rect.bottom < -200 || rect.top > viewportH + 200) return;

        const speed = parseFloat(layer.dataset.parallax) || 0.15;
        // Distance of the element's centre from the viewport centre.
        const offset = rect.top + rect.height / 2 - viewportH / 2;
        layer.style.setProperty('--py', `${(-offset * speed).toFixed(2)}px`);
      });
    });

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener(
      'resize',
      debounce(() => {
        active = isDesktop();
        if (!active) layers.forEach((l) => l.style.setProperty('--py', '0px'));
        else update();
      }, 200)
    );

    update();
  }

  /* ========================================================================
     04. CUSTOM CURSOR
     A precise dot plus a lagging ring that swells over interactive targets.
     ======================================================================== */
  function initCursor() {
    if (!isDesktop() || prefersReducedMotion()) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const dot = $('.cursor-dot');
    const ring = $('.cursor-ring');
    if (!dot || !ring) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    document.addEventListener(
      'mousemove',
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        document.body.classList.add('cursor-active');
      },
      { passive: true }
    );

    // The ring eases toward the pointer for a soft trailing feel.
    const loop = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(
        2
      )}px, 0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    const INTERACTIVE =
      'a, button, input, textarea, select, .chip, .card, [role="button"]';

    document.addEventListener(
      'mouseover',
      (e) => {
        const hit = e.target.closest(INTERACTIVE);
        ring.classList.toggle('is-hovering', Boolean(hit));

        // Invert the ring over dark sections so it stays visible.
        const onDark = e.target.closest(
          '.hero, .section--dark, .footer, .cta-banner, .page-head, .green-band, .upcoming'
        );
        ring.classList.toggle('is-dark', Boolean(onDark));
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () =>
      document.body.classList.remove('cursor-active')
    );
    document.addEventListener('mouseenter', () =>
      document.body.classList.add('cursor-active')
    );
  }

  /* ========================================================================
     05. MOUSE GLOW
     Ambient radial light that follows the pointer inside dark sections.
     ======================================================================== */
  function initMouseGlow() {
    if (!isDesktop() || prefersReducedMotion()) return;

    const glow = $('.mouse-glow');
    if (!glow) return;

    const zones = $$('.hero, .section--dark, .cta-banner, .page-head');
    if (!zones.length) return;

    let x = 0;
    let y = 0;

    const move = rafThrottle(() => {
      glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });

    document.addEventListener(
      'mousemove',
      (e) => {
        x = e.clientX;
        y = e.clientY;
        const inZone = zones.some((zone) => {
          const r = zone.getBoundingClientRect();
          return (
            e.clientY >= r.top &&
            e.clientY <= r.bottom &&
            e.clientX >= r.left &&
            e.clientX <= r.right
          );
        });
        glow.classList.toggle('is-on', inZone);
        move();
      },
      { passive: true }
    );
  }

  /* ========================================================================
     06. CARD TILT
     Subtle 3D response on [data-tilt] elements. Desktop only.
     ======================================================================== */
  function initTilt() {
    if (!isDesktop() || prefersReducedMotion()) return;

    $$('[data-tilt]').forEach((el) => {
      const max = Number(el.dataset.tilt) || 6;

      const onMove = rafThrottle((e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', `${(px * max).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(-py * max).toFixed(2)}deg`);
      });

      el.addEventListener('mouseenter', () => el.classList.add('is-tilting'));
      el.addEventListener('mousemove', onMove, { passive: true });
      el.addEventListener('mouseleave', () => {
        el.classList.remove('is-tilting');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ========================================================================
     07. MARQUEE DURATION
     Scale the loop time to the track width so speed stays constant
     regardless of how many logos are rendered.
     ======================================================================== */
  function initMarquee() {
    $$('.marquee__track').forEach((track) => {
      const set = () => {
        // Track holds two identical halves; one half is the real distance.
        const distance = track.scrollWidth / 2;
        const pxPerSecond = Number(track.dataset.speed) || 60;
        track.style.animationDuration = `${(distance / pxPerSecond).toFixed(1)}s`;
      };

      set();
      window.addEventListener('resize', debounce(set, 300));
    });
  }

  /* ========================================================================
     08. SCROLL PROGRESS BAR
     Thin accent line pinned under the header.
     ======================================================================== */
  function initScrollProgress() {
    const bar = $('.scroll-progress');
    if (!bar) return;

    const update = rafThrottle(() => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
    });

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ========================================================================
     09. BOOT
     ======================================================================== */
  function boot() {
    initReveal();
    initCounters();
    initParallax();
    initCursor();
    initMouseGlow();
    initTilt();
    initMarquee();
    initScrollProgress();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();