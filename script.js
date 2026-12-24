(() => {
  'use strict';

  const body = document.body;
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const navLinks = [...document.querySelectorAll('.site-nav a')];

  const closeMenu = () => {
    nav?.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.setAttribute('aria-label', '메뉴 열기');
    body.classList.remove('menu-open');
  };

  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    toggle.setAttribute('aria-label', open ? '메뉴 열기' : '메뉴 닫기');
    nav?.classList.toggle('open', !open);
    body.classList.toggle('menu-open', !open);
  });

  navLinks.forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav?.classList.contains('open')) {
      closeMenu();
      toggle?.focus();
    }
  });
  document.addEventListener('pointerdown', event => {
    if (nav?.classList.contains('open') && !header?.contains(event.target)) closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) closeMenu();
  });

  // #top is on the fixed header, which cannot act as a scroll destination.
  document.querySelectorAll('a[href="#top"]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
    });
  });

  const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 12);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // Only same-page anchors ('#...') are valid CSS selectors; other nav links
  // (e.g. '/beta100.html') would make querySelector throw and halt this script.
  const sectionLinks = navLinks.filter(link => {
    const href = link.getAttribute('href') || '';
    return href.length > 1 && href.startsWith('#');
  });
  const sections = sectionLinks
    .map(link => {
      try { return document.querySelector(link.getAttribute('href')); } catch { return null; }
    })
    .filter(Boolean);

  const revealElements = [...document.querySelectorAll('.reveal')];
  const revealInView = () => {
    revealElements.forEach(element => {
      if (element.classList.contains('visible')) return;
      const rect = element.getBoundingClientRect();
      // Inside the viewport or already scrolled past above it: show right away.
      if (rect.top < window.innerHeight || rect.bottom <= 0) element.classList.add('visible');
    });
  };

  if ('IntersectionObserver' in window) {
    const activeObserver = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      sectionLinks.forEach(link => {
        const active = link.getAttribute('href') === `#${visible.target.id}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-20% 0px -65% 0px', threshold: [0, .2, .5] });
    sections.forEach(section => activeObserver.observe(section));

    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });

    revealElements.forEach(element => {
      const rect = element.getBoundingClientRect();
      // Above the fold at load: show immediately instead of waiting on the observer.
      if (rect.top < window.innerHeight || rect.bottom <= 0) element.classList.add('visible');
      else revealObserver.observe(element);
    });

    // Safety net: even if the observer never fires, the current screen must not stay blank.
    // Below-the-fold elements are left alone so the scroll reveal animation still plays.
    window.setTimeout(revealInView, 1500);
  } else {
    revealElements.forEach(element => element.classList.add('visible'));
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
