import { apiRequest, escapeHtml } from './api.js';

export function initSharedUI() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktopPointer = window.matchMedia('(pointer: fine)').matches;

  // Highlight active nav link
  const path = window.location.pathname;
  document.querySelectorAll('.site-nav__link, .mobile-drawer__link').forEach((link) => {
    const href = link.getAttribute('href');
    if (href === path || (href === '/work' && path.startsWith('/work/'))) {
      link.classList.add('is-active');
    }
  });

  // Mobile Drawer
  const menuBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  if (menuBtn && closeBtn && drawer) {
    const toggleDrawer = (open) => {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      menuBtn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) closeBtn.focus();
      else menuBtn.focus();
    };
    menuBtn.addEventListener('click', () => toggleDrawer(true));
    closeBtn.addEventListener('click', () => toggleDrawer(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) toggleDrawer(false);
    });
  }

  // Scroll Progress Bar
  const progressBar = document.querySelector('.scroll-progress__bar');
  if (progressBar) {
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // Custom Desktop Cursor
  const cursor = document.querySelector('.custom-cursor');
  if (cursor && isDesktopPointer && !prefersReducedMotion) {
    let mouseX = 0;
    let mouseY = 0;
    let curX = 0;
    let curY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.classList.add('is-active');
    });

    const tick = () => {
      curX += (mouseX - curX) * 0.22;
      curY += (mouseY - curY) * 0.22;
      cursor.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('a, button, .portfolio-card, input, select, textarea')) {
        cursor.classList.add('is-hover');
      } else {
        cursor.classList.remove('is-hover');
      }
    });
  }

  // Magnetic Buttons (Desktop only, reduced motion respected)
  if (isDesktopPointer && !prefersReducedMotion) {
    document.querySelectorAll('.btn--magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  // Lenis Smooth Scroll + GSAP ScrollTrigger
  if (!prefersReducedMotion) {
    if (window.Lenis) {
      const lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
      if (window.gsap && window.ScrollTrigger) {
        lenis.on('scroll', window.ScrollTrigger.update);
      }
    }

    if (window.gsap) {
      if (window.ScrollTrigger) {
        window.gsap.registerPlugin(window.ScrollTrigger);
      }

      // Hero Entrance
      const heroItems = document.querySelectorAll('[data-hero-animate]');
      if (heroItems.length) {
        window.gsap.from(heroItems, {
          y: 28,
          opacity: 0,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
        });
      }

      // Scroll Reveals
      if (window.ScrollTrigger) {
        document.querySelectorAll('[data-reveal]').forEach((el) => {
          window.gsap.from(el, {
            y: 30,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          });
        });
      }
    }
  }

  // Hydrate Footer & Brand Logo from /api/settings
  hydrateGlobalSettings();
}

export async function hydrateGlobalSettings() {
  try {
    const { settings } = await apiRequest('/api/settings');
    if (!settings) return;

    const brand = settings.brand_identity || {};
    const contact = settings.contact_info || {};

    if (brand.logoUrl) {
      document.querySelectorAll('[data-brand-logo]').forEach((img) => {
        img.src = brand.logoUrl;
      });
    }

    document.querySelectorAll('[data-contact-email]').forEach((el) => {
      if (contact.email) {
        el.textContent = contact.email;
        if (el.tagName === 'A') el.href = `mailto:${contact.email}`;
      }
    });

    document.querySelectorAll('[data-contact-ig]').forEach((el) => {
      if (contact.instagramHandle) el.textContent = contact.instagramHandle;
      if (el.tagName === 'A' && contact.instagramUrl) el.href = contact.instagramUrl;
    });

    document.querySelectorAll('[data-contact-location]').forEach((el) => {
      if (contact.address) el.textContent = `${contact.address} • ${contact.serviceArea || 'Working Across India'}`;
    });

    document.querySelectorAll('[data-whatsapp-link]').forEach((el) => {
      if (contact.whatsappNumber) {
        const msg = encodeURIComponent(contact.whatsappMessage || 'Hi UB Media House, I would like to discuss a project.');
        el.href = `https://wa.me/${escapeHtml(contact.whatsappNumber)}?text=${msg}`;
      }
    });

    return settings;
  } catch {
    return null;
  }
}

document.addEventListener('DOMContentLoaded', initSharedUI);
