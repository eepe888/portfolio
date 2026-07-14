(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------
     Header: shrink / blur on scroll
  --------------------------------- */
  const header = document.getElementById('site-header');
  let lastScrollY = window.scrollY;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    lastScrollY = y;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  /* ---------------------------------
     Mobile nav toggle
  --------------------------------- */
  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');

  function closeNav() {
    navToggle.setAttribute('aria-expanded', 'false');
    siteNav.classList.remove('is-open');
  }

  navToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNav);
  });

  /* ---------------------------------
     Custom cursor (dot + lagging ring)
     Only for real mice/trackpads with
     motion allowed — touch devices and
     prefers-reduced-motion keep the
     native cursor.
  --------------------------------- */
  const supportsFineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (supportsFineHover && !prefersReducedMotion) {
    document.documentElement.classList.add('has-custom-cursor');

    const cursorDot = document.querySelector('.cursor-dot');
    const cursorRing = document.querySelector('.cursor-ring');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.setProperty('--cx', `${mouseX}px`);
      cursorDot.style.setProperty('--cy', `${mouseY}px`);
    });

    document.addEventListener('mouseleave', () => {
      cursorDot.classList.add('is-hidden');
      cursorRing.classList.add('is-hidden');
    });
    document.addEventListener('mouseenter', () => {
      cursorDot.classList.remove('is-hidden');
      cursorRing.classList.remove('is-hidden');
    });

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('a, button, .skill-tags li')) {
        cursorRing.classList.add('is-active');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('a, button, .skill-tags li')) {
        cursorRing.classList.remove('is-active');
      }
    });

    function trackRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.setProperty('--cx', `${ringX}px`);
      cursorRing.style.setProperty('--cy', `${ringY}px`);
      requestAnimationFrame(trackRing);
    }
    trackRing();
  }

  /* ---------------------------------
     Scroll reveal (GSAP ScrollTrigger
     when available, IntersectionObserver
     as a lightweight fallback)
  --------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');

  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    revealEls.forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => el.classList.add('is-visible'),
      });
    });
  } else if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
})();
