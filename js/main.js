// main.js - logique simple pour le site statique

document.addEventListener('DOMContentLoaded', function () {
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const nav = document.getElementById('main-nav');
  let mobileUntrap = null;

  // Focus trap helper (keeps tab within the container)
  const focusableSelector = 'a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])';
  function trapFocus(container, initialFocusEl) {
    const focusable = Array.from(container.querySelectorAll(focusableSelector));
    if (!focusable.length) return null;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    function handleKey(e) {
      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    container.addEventListener('keydown', handleKey);

    // focus initial
    if (initialFocusEl) initialFocusEl.focus();

    return function untrap() { container.removeEventListener('keydown', handleKey); };
  }

  // Toggle mobile menu (aria + prevent background scroll)
  mobileToggle.addEventListener('click', function () {
    const isOpen = mobileMenu.classList.toggle('open');
    mobileMenu.style.display = isOpen ? 'block' : 'none';
    mobileToggle.textContent = isOpen ? '✕' : '☰';
    mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    mobileMenu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    if (isOpen) {
      // focus first focusable element in menu
      const first = mobileMenu.querySelector('a, button, [tabindex]');
      if (first) first.focus();
      document.body.style.overflow = 'hidden';
      // install focus trap
      if (typeof mobileUntrap === 'function') mobileUntrap();
      mobileUntrap = trapFocus(mobileMenu, first);
    } else {
      document.body.style.overflow = '';
      if (typeof mobileUntrap === 'function') { mobileUntrap(); mobileUntrap = null; }
    }
  });

  // Close mobile menu when clicking outside
  document.addEventListener('click', function (e) {
    if (!mobileMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
      if (mobileMenu.classList.contains('open')) {
        mobileMenu.classList.remove('open');
        mobileMenu.style.display = 'none';
        mobileToggle.textContent = '☰';
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (typeof mobileUntrap === 'function') { mobileUntrap(); mobileUntrap = null; }
      }
    }
  });

  // Close menu on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      if (mobileMenu.classList.contains('open')) {
        mobileMenu.classList.remove('open');
        mobileMenu.style.display = 'none';
        mobileToggle.textContent = '☰';
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        mobileToggle.focus();
      }
    }
  });

  // Header scroll effect
  function handleScroll() {
    if (window.scrollY > 50) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleScroll);
  handleScroll();

  // Smooth anchor scroll for internal links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href.length > 1) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          window.scrollTo({ top: target.offsetTop - 80, behavior: 'smooth' });
        }
      }
    });
  });

  // CTA event tracking: console + dataLayer (if present)
  // Analytics helper: centralise envoi d'événements (gtag ou dataLayer)
  function sendAnalyticsEvent(name, params) {
    try {
      if (window.gtag) {
        window.gtag('event', name, params || {});
        return;
      }
      if (window.dataLayer) {
        window.dataLayer.push(Object.assign({ event: name }, params || {}));
        return;
      }
      // fallback: console
      console.info('analytics event (noop):', name, params || {});
    } catch (err) {
      console.warn('analytics send error', err);
    }
  }

  document.querySelectorAll('[data-cta]').forEach(el => {
    el.addEventListener('click', function () {
      const id = el.getAttribute('data-cta') || el.textContent.trim();
      console.info('CTA clicked:', id);
      // dataLayer push (legacy) + unified helper
      if (window.dataLayer) window.dataLayer.push({ event: 'cta_click', cta: id });
      sendAnalyticsEvent('cta_click', { cta: id });
    });
  });

  // Reveal on scroll using IntersectionObserver
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    reveals.forEach(r => revealObs.observe(r));
  } else {
    // fallback
    reveals.forEach(r => r.classList.add('revealed'));
  }

  // Count-up animation for number stats
  const counters = document.querySelectorAll('.countup');
  const animateCount = (el) => {
    const end = parseFloat(el.dataset.to) || parseFloat(el.textContent) || 0;
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const start = 0;
    const startTime = performance.now();
    const step = (now) => {
      const t = Math.min((now - startTime) / duration, 1);
      const value = Math.round(t * end + (1 - t) * start);
      el.textContent = `${prefix}${value}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window && counters.length) {
    const counterObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          counterObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    counters.forEach(c => counterObs.observe(c));
  } else {
    counters.forEach(c => animateCount(c));
  }

  // Simple parallax effect for hero mockup background
  const hero = document.querySelector('.relative');
  if (hero) {
    window.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      hero.style.transform = `translate3d(${x * 6}px, ${y * 6}px, 0)`;
    });
    // reset on leave
    hero.addEventListener('mouseleave', () => hero.style.transform = 'translate3d(0,0,0)');
  }

  // Back-to-top button: show after scrolling and smooth scroll
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    const toggleBack = () => {
      if (window.scrollY > 300) backToTop.classList.add('show'); else backToTop.classList.remove('show');
    };
    window.addEventListener('scroll', toggleBack);
    toggleBack();
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});
