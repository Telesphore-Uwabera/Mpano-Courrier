/**
 * MPANO COURIER — PREMIUM SINGLE PAGE JS
 * Features: Preloader, Custom Cursor, GSAP Animations,
 *           Particles, FAQ Accordion, Testimonial Slider,
 *           Scroll Reveal, Navbar, Counter Animations
 */

/* ====================================
   PRELOADER
===================================== */
// Bot detection for Netlify screenshots and other crawlers.
// Netlify's screenshot bot uses headless Chrome — newer Chrome versions
// drop "Headless" from the UA string, so we also check for missing common
// interactive hints and the absence of a real screen/touch.
const isBot = /Netlify|HeadlessChrome|Chrome-Lighthouse|Lighthouse|bot|googlebot|crawler|spider|robot|crawling|Prerender|facebookexternalhit|Twitterbot|Slackbot|WhatsApp|Discordbot/i.test(navigator.userAgent) ||
  (typeof navigator !== 'undefined' && navigator.webdriver === true) ||
  (typeof window !== 'undefined' && window.callPhantom !== undefined) ||
  (typeof window !== 'undefined' && !window.chrome && /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor) && !navigator.plugins.length);

// Hide preloader ASAP on repeat visits or if it's a bot.
(() => {
  const preloader = document.getElementById('preloader');
  if (isBot) document.body.classList.add('is-bot');
  if (!preloader) return;
  try {
    if (isBot || sessionStorage.getItem('mpano_preloader_seen') === '1') {
      preloader.classList.add('hidden');
      preloader.style.display = 'none';
    }
  } catch (_) {}
})();

window.addEventListener('load', () => {
  const fill = document.querySelector('.preloader-fill');
  const preloader = document.getElementById('preloader');

  const storageKey = 'mpano_preloader_seen';
  let alreadySeen = false;
  try {
    alreadySeen = sessionStorage.getItem(storageKey) === '1';
  } catch (_) {}

  // If we've already shown the splash in this tab session, or if it's a bot, skip it.
  if (isBot || alreadySeen || !preloader) {
    preloader?.classList.add('hidden');
    if (preloader) preloader.style.display = 'none';
    document.body.classList.add('enable-hero-anim');
    document.querySelector('.hero-section')?.classList.add('loaded');
    initAnimations();
    return;
  }

  // Mark as seen immediately so navigating away/back doesn't replay it.
  try {
    sessionStorage.setItem(storageKey, '1');
  } catch (_) {}

  if (fill) fill.style.width = '100%';
  setTimeout(() => {
    preloader.classList.add('hidden');
    document.body.classList.add('enable-hero-anim');
    document.querySelector('.hero-section')?.classList.add('loaded');
    initAnimations();
  }, 7000);
});

/* ====================================
   CUSTOM CURSOR
===================================== */
const dot = document.getElementById('cursor-dot');
const outline = document.getElementById('cursor-outline');
let cursorX = 0, cursorY = 0;
let outlineX = 0, outlineY = 0;

if (dot && outline) {
  document.addEventListener('mousemove', (e) => {
    cursorX = e.clientX;
    cursorY = e.clientY;
    dot.style.left = cursorX + 'px';
    dot.style.top  = cursorY + 'px';
  });

  function animateOutline() {
    outlineX += (cursorX - outlineX) * 0.12;
    outlineY += (cursorY - outlineY) * 0.12;
    outline.style.left = outlineX + 'px';
    outline.style.top  = outlineY + 'px';
    requestAnimationFrame(animateOutline);
  }
  animateOutline();

  document.querySelectorAll('a, button, .service-card, .gallery-item, .why-card, .why-feature-card, .reach-card, .network-card, .district-card, .faq-question, .nav-logo, .footer-logo').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
}

/* ====================================
   NAVBAR
===================================== */
let navbar = null;
let hamburger = null;
let navLinks = null;

function initNavbar() {
  navbar = document.getElementById('navbar');
  hamburger = document.getElementById('hamburger');
  navLinks = document.getElementById('nav-links');

  // Bind once (important for subpages where navbar is injected async).
  if (hamburger && !hamburger.dataset.bound) {
    hamburger.dataset.bound = '1';
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks?.classList.toggle('open');
      navbar?.classList.toggle('menu-open');
      document.body.classList.toggle('nav-locked');
    });
  }

  if (navLinks && !navLinks.dataset.bound) {
    navLinks.dataset.bound = '1';
    // Close mobile menu on link click (event delegation)
    navLinks.addEventListener('click', (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (target.closest('.nav-link, .nav-cta')) {
        hamburger?.classList.remove('open');
        navLinks.classList.remove('open');
        navbar?.classList.remove('menu-open');
        document.body.classList.remove('nav-locked');
      }
    });
  }
}

initNavbar();

// When shared navbar/footer are injected on subpages, initialize again.
document.addEventListener('mpano:includes:loaded', () => {
  initNavbar();
});

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar?.classList.add('scrolled');
  } else {
    navbar?.classList.remove('scrolled');
  }

  // Hide navbar when reaching footer on large screens (1024px+)
  if (window.innerWidth > 1024) {
    const footerEl = document.getElementById('footer');
    if (footerEl && navbar) {
      const footerTop = footerEl.offsetTop;
      const scrollBottom = window.scrollY + window.innerHeight;
      // If we are within 50px of the footer or past it, hide navbar
      if (scrollBottom >= footerTop - 50) {
        navbar.classList.add('nav-hidden');
      } else {
        navbar.classList.remove('nav-hidden');
      }
    }
  } else {
    navbar?.classList.remove('nav-hidden');
  }

  // Active link highlight
  const sections = document.querySelectorAll('section[id], footer[id]');
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.section === current);
  });

  // Scroll-to-top
  const st = document.getElementById('scroll-top');
  if (st) st.classList.toggle('visible', window.scrollY > 400);
});

/* ====================================
   SMOOTH SCROLL
===================================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      const offset = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: offset, behavior: 'smooth' });
    }
  });
});

/* ====================================
   SCROLL TO TOP
===================================== */
document.getElementById('scroll-top')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ====================================
   PARTICLES (Hero)
===================================== */
function createParticles() {
  const container = document.getElementById('particles-container');
  if (!container) return;
  const count = 55;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    const size = Math.random() * 4 + 1.5;
    const x = Math.random() * 100;
    const delay = Math.random() * 8;
    const dur = 8 + Math.random() * 12;
    const opacity = Math.random() * 0.35 + 0.1;
    p.style.cssText = `
      position:absolute; left:${x}%; bottom:-10px;
      width:${size}px; height:${size}px;
      border-radius:50%;
      background:rgba(0,200,83,${opacity});
      animation: particleFloat ${dur}s ${delay}s linear infinite;
      pointer-events:none;
    `;
    container.appendChild(p);
  }

  const style = document.createElement('style');
  style.textContent = `
    @keyframes particleFloat {
      0%   { transform: translateY(0) translateX(0); opacity: 0; }
      10%  { opacity: 1; }
      90%  { opacity: 0.6; }
      100% { transform: translateY(-100vh) translateX(${Math.random() > 0.5 ? '' : '-'}${Math.floor(Math.random() * 80)}px); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
}
createParticles();

/* ====================================
   COUNTER ANIMATION
===================================== */
function animateCounter(el) {
  const target = parseInt(el.dataset.count, 10);
  if (isNaN(target)) return;
  let start = 0;
  const dur = 1800;
  const startTime = performance.now();
  function step(now) {
    const progress = Math.min((now - startTime) / dur, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  }
  requestAnimationFrame(step);
}

/* ====================================
   SCROLL REVEAL + COUNTERS
===================================== */
function initReveal() {
  const revealEls = document.querySelectorAll('[data-reveal]:not([data-lazy-cursor])');
  revealEls.forEach(el => el.classList.add('revealed'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        entry.target.querySelectorAll('[data-count]').forEach(animateCounter);
        if (entry.target.hasAttribute('data-count')) animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });
  revealEls.forEach(el => observer.observe(el));

  // Separate observer for hero stats (already visible)
  const heroCounters = document.querySelectorAll('.hero-stat .stat-num[data-count]');
  const heroObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        heroObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  heroCounters.forEach(el => heroObs.observe(el));
}

/* ====================================
   SECTION SCROLL ANIMATIONS – lazy display when section enters viewport
===================================== */
function initSectionAnimations() {
  document.body.classList.add('enable-section-anim');
  const sections = document.querySelectorAll('.section[data-animate]');
  if (!sections.length) return;

  // Fallback: immediately reveal anything already in/near viewport.
  try {
    const vh = window.innerHeight || 800;
    sections.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 1.15 && r.bottom > 0) el.classList.add('section-inview');
    });
  } catch (_) {}

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('section-inview');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  sections.forEach(el => observer.observe(el));

  // Safety: never allow sections to remain invisible.
  setTimeout(() => {
    sections.forEach(el => el.classList.add('section-inview'));
  }, 2500);
}

/* ====================================
   LAZY CURSOR – content revealed when cursor is on it (hover/focus)
===================================== */
function initLazyCursor() {
  document.querySelectorAll('[data-lazy-cursor]').forEach(el => {
    const reveal = () => el.classList.add('revealed');
    el.addEventListener('mouseenter', reveal);
    el.addEventListener('focusin', reveal);
  });
}

/* ====================================
   FAQ ACCORDION
===================================== */
function initFAQs() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-answer');
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      // Close all
      document.querySelectorAll('.faq-question').forEach(q => {
        q.setAttribute('aria-expanded', 'false');
        q.closest('.faq-item').querySelector('.faq-answer').style.maxHeight = '0';
      });

      if (!isOpen) {
        btn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 32 + 'px';
      }
    });
  });
}

/* ====================================
   TESTIMONIAL SLIDER
===================================== */
function initTestimonials() {
  const cards = document.querySelectorAll('.testimonial-card');
  const dots = document.querySelectorAll('.t-dot');
  let current = 0;
  let timer = null;

  function show(index) {
    cards.forEach((c, i) => c.classList.toggle('active', i === index));
    dots.forEach((d, i) => d.classList.toggle('active', i === index));
    current = index;
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      clearInterval(timer);
      show(parseInt(dot.dataset.index, 10));
      startAuto();
    });
  });

  function startAuto() {
    timer = setInterval(() => {
      show((current + 1) % cards.length);
    }, 6000);
  }
  startAuto();
}

/* ====================================
   CONTACT FORM
===================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const success = document.getElementById('form-success');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('.form-submit-btn');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    btn.disabled = true;

    // Netlify Forms require application/x-www-form-urlencoded and URL-encoded body. Post to current page.
    const action = form.action || window.location.pathname || '/';
    const formData = new FormData(form);
    const encodedBody = new URLSearchParams(formData).toString();

    try {
      const res = await fetch(action, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json'
        },
        body: encodedBody
      });
      if (res.ok) {
        success?.classList.add('visible');
        form.reset();
        setTimeout(() => success?.classList.remove('visible'), 6000);
      } else {
        const text = await res.text();
        let message = 'Something went wrong. Please try again.';
        try {
          const data = JSON.parse(text);
          if (data.message) message = data.message;
        } catch (_) {
          if (res.status === 404) message = 'Form could not be reached. Please ensure form detection is enabled in Netlify and redeploy.';
        }
        alert(message);
      }
    } catch (err) {
      alert('Unable to send. Check your connection and try again.');
    }
    btn.innerHTML = '<span>Send Message</span><i class="fas fa-paper-plane"></i>';
    btn.disabled = false;
  });
}

/* ====================================
   FOOTER YEAR + YEARS SINCE 2023 + FOOTER PLACEMENT
===================================== */
// Move the footer to the very end of the body to prevent whitespace from injected scripts (e.g., Live Server)
const footer = document.getElementById('footer');
if (footer) {
  document.body.appendChild(footer);
}

const yearEl = document.getElementById('footer-year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

function updateYearsSinceStart() {
  const startYear = 2023;
  const currentYear = new Date().getFullYear();
  const years = Math.max(1, currentYear - startYear + 1);
  document.querySelectorAll('[data-years-since="2023"]').forEach(el => {
    el.textContent = years;
  });
}
updateYearsSinceStart();

/* ====================================
   GSAP ANIMATIONS (if available)
===================================== */
function initGSAP() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  // Parallax on hero bg
  gsap.to('.hero-bg-image', {
    yPercent: 30,
    ease: 'none',
    scrollTrigger: { trigger: '.hero-section', start: 'top top', end: 'bottom top', scrub: true }
  });

  // Parallax on network bg
  gsap.to('.network-parallax-bg', {
    yPercent: 20,
    ease: 'none',
    scrollTrigger: { trigger: '.network-section', start: 'top bottom', end: 'bottom top', scrub: true }
  });

  // Parallax on testimonial bg
  gsap.to('.testimonial-bg', {
    yPercent: 20,
    ease: 'none',
    scrollTrigger: { trigger: '.testimonials-section', start: 'top bottom', end: 'bottom top', scrub: true }
  });

  // CTA banner parallax
  gsap.to('.cta-banner-bg', {
    yPercent: 20,
    ease: 'none',
    scrollTrigger: { trigger: '.cta-banner', start: 'top bottom', end: 'bottom top', scrub: true }
  });

  // ----- Unique section animations: play on enter, reverse on leave (scroll up/down) -----
  const stStart = 'top 85%';
  const toggle = 'play none none reverse';

  // About: fade-up with bounce ease, staggered cards and stats
  gsap.from('.about-section .section-header', { y: 56, duration: 0.8, ease: 'back.out(1.1)',
    scrollTrigger: { trigger: '#about', start: stStart, toggleActions: toggle } });
  gsap.from('.about-section .about-text-card, .about-section .about-coverage-card', { y: 64, duration: 0.65, stagger: 0.18, ease: 'power3.out',
    scrollTrigger: { trigger: '#about', start: stStart, toggleActions: toggle } });
  gsap.from('.about-section .stat-card', { y: 44, duration: 0.55, stagger: 0.1, ease: 'power2.out',
    scrollTrigger: { trigger: '#about', start: stStart, toggleActions: toggle } });

  // Why section removed

  // Services: scale-in + slide up, smooth
  gsap.from('.services-section .section-header', { scale: 0.92, y: 24, duration: 0.7, ease: 'power2.out',
    scrollTrigger: { trigger: '#services', start: stStart, toggleActions: toggle } });
  gsap.from('.services-carousel-viewport', { y: 56, duration: 0.8, ease: 'power3.out',
    scrollTrigger: { trigger: '#services', start: stStart, toggleActions: toggle } });

  // Network: slide from right, then district cards rise
  gsap.from('.network-content .section-header', { x: 72, duration: 0.7, ease: 'power3.out',
    scrollTrigger: { trigger: '#network', start: stStart, toggleActions: toggle } });
  gsap.from('.district-card', { y: 56, duration: 0.6, stagger: 0.14, ease: 'back.out(1.15)',
    scrollTrigger: { trigger: '.district-showcase', start: stStart, toggleActions: toggle } });

  // Gallery: scale + slight rotation, pop-in
  gsap.from('.gallery-section .section-header', { y: 48, duration: 0.6, ease: 'power2.out',
    scrollTrigger: { trigger: '#gallery', start: stStart, toggleActions: toggle } });
  gsap.from('.gallery-item', { scale: 0.82, rotation: -1.5, duration: 0.55, stagger: 0.07, ease: 'back.out(1.25)',
    scrollTrigger: { trigger: '#gallery', start: stStart, toggleActions: toggle } });

  // Testimonials: gentle rise
  gsap.from('.testimonials-content .section-header', { y: 32, duration: 0.7, ease: 'power2.out',
    scrollTrigger: { trigger: '#testimonials', start: stStart, toggleActions: toggle } });
  gsap.from('.testimonial-card.active, .testimonial-dots', { y: 36, duration: 0.65, ease: 'power3.out',
    scrollTrigger: { trigger: '#testimonials', start: stStart, toggleActions: toggle } });

  // FAQs: staggered accordion-style rise
  gsap.from('.faqs-section .section-header', { y: 52, duration: 0.6, ease: 'power2.out',
    scrollTrigger: { trigger: '#faqs', start: stStart, toggleActions: toggle } });
  gsap.from('.faq-item', { y: 40, duration: 0.5, stagger: 0.08, ease: 'power2.out',
    scrollTrigger: { trigger: '#faqs', start: stStart, toggleActions: toggle } });

  // Contact: form and info rise with stagger
  gsap.from('.contact-section .section-header', { y: 44, duration: 0.6, ease: 'power2.out',
    scrollTrigger: { trigger: '#contact', start: stStart, toggleActions: toggle } });
  gsap.from('.contact-info-card, .contact-socials', { y: 36, duration: 0.5, stagger: 0.1, ease: 'power2.out',
    scrollTrigger: { trigger: '#contact', start: stStart, toggleActions: toggle } });
  gsap.from('.contact-form', { y: 48, duration: 0.65, ease: 'power3.out',
    scrollTrigger: { trigger: '#contact', start: stStart, toggleActions: toggle } });
  gsap.from('.map-container', { y: 32, duration: 0.55, ease: 'power2.out',
    scrollTrigger: { trigger: '#contact', start: stStart, toggleActions: toggle } });

  gsap.set('.ticker', { x: 0 });
}

/* ====================================
   MAGNETIC BUTTONS
===================================== */
function initMagneticBtns() {
  document.querySelectorAll('.magnetic-btn').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.25;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.25;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

/* ====================================
   INIT ALL
===================================== */
function initAnimations() {
  initReveal();
  initSectionAnimations();
  initLazyCursor();
  initFAQs();
  initTestimonials();
  initContactForm();
  initGSAP();
  initServicesManualControls();
  initMagneticBtns();
}

/* ====================================
   SERVICES: prev/next + auto-move
===================================== */
function initServicesManualControls() {
  const track = document.getElementById('services-track');
  const prevBtn = document.getElementById('servicesPrev');
  const nextBtn = document.getElementById('servicesNext');
  if (!track || !prevBtn || !nextBtn) return;

  // Prevent double-binding if init runs more than once.
  if (track.dataset.servicesCarouselInit === '1') return;
  track.dataset.servicesCarouselInit = '1';

  const cards = track.querySelectorAll('.service-card');
  const totalCards = cards.length;
  // Markup is duplicated (unique set + clones), so unique count is roughly half.
  const totalUnique = totalCards >= 2 ? Math.floor(totalCards / 2) : totalCards;

  // On medium/small screens we do NOT want continuous motion.
  // Users should navigate via prev/next (and we also add a swipe fallback for touch).
  const manualOnly = window.matchMedia('(max-width: 1024px)').matches;

  let index = 0;
  let step = 0;
  let cardWidth = 0;

  const viewport = track.closest('.services-carousel-viewport');

  const readStep = () => {
    const firstCard = cards[0];
    const secondCard = cards[1];
    if (!firstCard || !secondCard) return;

    cardWidth = firstCard.getBoundingClientRect().width;

    // offsetLeft is relative to the flex container (track), which matches our translateX usage.
    const dx = secondCard.offsetLeft - firstCard.offsetLeft;
    step = dx || 0;

    // Fallback: if offsetLeft fails (rare), approximate with width + gap.
    if (!step) {
      const rect = firstCard.getBoundingClientRect();
      const gap = parseFloat(window.getComputedStyle(track).gap || '0') || 0;
      step = rect.width + gap;
    }
  };

  const render = () => {
    if (!step) readStep();
    track.classList.add('manual');

    const baseTranslate = -index * step;

    // On mobile/medium, center the active card within the viewport.
    if (manualOnly && viewport && cardWidth) {
      const viewportWidth = viewport.clientWidth;
      const centerOffset = (viewportWidth - cardWidth) / 2;
      track.style.transform = `translateX(${baseTranslate + centerOffset}px)`;
      return;
    }

    track.style.transform = `translateX(${baseTranslate}px)`;
  };

  const safeModulo = (value, mod) => ((value % mod) + mod) % mod;

  // Auto-advance so the section never looks "static".
  let autoTimer = null;
  const startAuto = () => {
    if (manualOnly) return; // disable continuous auto motion on <=1024px
    if (autoTimer) return;
    autoTimer = window.setInterval(() => {
      index = safeModulo(index + 1, totalUnique || 1);
      render();
    }, 4500);
  };
  const stopAuto = () => {
    if (!autoTimer) return;
    window.clearInterval(autoTimer);
    autoTimer = null;
  };

  prevBtn.addEventListener('click', () => {
    if (!totalUnique) return;
    stopAuto();
    index = safeModulo(index - 1, totalUnique);
    render();
    startAuto();
  });

  nextBtn.addEventListener('click', () => {
    if (!totalUnique) return;
    stopAuto();
    index = safeModulo(index + 1, totalUnique);
    render();
    startAuto();
  });

  // Pause auto-move while hovering the carousel (desktop).
  if (viewport) {
    if (!manualOnly) {
      viewport.addEventListener('mouseenter', stopAuto);
      viewport.addEventListener('mouseleave', startAuto);
    }
  }

  // Initial position.
  readStep();
  render();
  startAuto();

  // Touch swipe fallback so prev/next still works even if chevrons are off-screen/hidden.
  if (manualOnly && viewport) {
    let startX = null;
    const onTouchStart = (e) => {
      const t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      startX = t.clientX;
    };
    const onTouchEnd = (e) => {
      if (startX === null) return;
      const t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      const endX = t.clientX;
      const dx = endX - startX;
      startX = null;

      // Ignore tiny movements (so taps still work).
      if (Math.abs(dx) < 45) return;

      // Swipe right => previous, swipe left => next.
      if (dx > 0) {
        if (!totalUnique) return;
        index = safeModulo(index - 1, totalUnique);
        render();
      } else {
        if (!totalUnique) return;
        index = safeModulo(index + 1, totalUnique);
        render();
      }
    };

    viewport.addEventListener('touchstart', onTouchStart, { passive: true });
    viewport.addEventListener('touchend', onTouchEnd, { passive: true });
  }

  window.addEventListener('resize', () => {
    readStep();
    render();
  });
}

// If page already loaded (no preloader ran), init directly
if (document.readyState === 'complete') {
  document.querySelector('.hero-section')?.classList.add('loaded');
  initAnimations();
}
