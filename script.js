(() => {
  'use strict';

  const body = document.body;
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const navLinks = [...document.querySelectorAll('.site-nav a')];

  const closeMenu = () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', '메뉴 열기');
    body.classList.remove('menu-open');
  };

  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    toggle.setAttribute('aria-label', open ? '메뉴 열기' : '메뉴 닫기');
    nav.classList.toggle('open', !open);
    body.classList.toggle('menu-open', !open);
  });

  navLinks.forEach(link => link.addEventListener('click', closeMenu));
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) closeMenu();
  });

  const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 12);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const activeObserver = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${visible.target.id}`);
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
    document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));
  } else {
    document.querySelectorAll('.reveal').forEach(element => element.classList.add('visible'));
  }

  document.getElementById('year').textContent = new Date().getFullYear();

  const contactForm = document.getElementById('contact-form');
  contactForm?.addEventListener('submit', event => {
    event.preventDefault();
    const status = contactForm.querySelector('.form-status');
    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      status.textContent = '필수 항목을 확인해 주세요.';
      return;
    }
    status.textContent = '문의 내용이 확인되었습니다. 실제 운영 전 Formspree 또는 Google Forms 연결이 필요합니다.';
  });

  const modal = document.getElementById('beta-modal');
  const openButtons = document.querySelectorAll('.beta-open');
  const closeButton = modal?.querySelector('.modal-close');
  let lastFocused = null;

  const openModal = () => {
    lastFocused = document.activeElement;
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
    body.classList.add('modal-open');
  };
  const closeModal = () => {
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
    body.classList.remove('modal-open');
    lastFocused?.focus();
  };

  openButtons.forEach(button => button.addEventListener('click', openModal));
  closeButton?.addEventListener('click', closeModal);
  modal?.addEventListener('click', event => {
    const rect = modal.getBoundingClientRect();
    const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
    if (!inside) closeModal();
  });
  modal?.addEventListener('close', () => body.classList.remove('modal-open'));

  const betaForm = document.getElementById('beta-form');
  betaForm?.addEventListener('submit', event => {
    event.preventDefault();
    const status = betaForm.querySelector('.form-status');
    if (!betaForm.checkValidity()) {
      betaForm.reportValidity();
      return;
    }
    status.textContent = 'Beta 참여 의사가 확인되었습니다. 실제 운영 전 신청 데이터 저장 서비스를 연결해 주세요.';
  });
})();
