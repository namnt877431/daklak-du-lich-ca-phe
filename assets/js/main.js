(() => {
  // ----- Hero slider -----
  const slides = document.querySelectorAll('.hero__slide');
  const dots = document.querySelectorAll('.hero__dots button');
  let current = 0;
  let timer;

  const go = (i) => {
    slides[current].classList.remove('is-active');
    dots[current].classList.remove('is-active');
    current = (i + slides.length) % slides.length;
    slides[current].classList.add('is-active');
    dots[current].classList.add('is-active');
  };
  const start = () => { clearInterval(timer); timer = setInterval(() => go(current + 1), 6000); };

  dots.forEach((dot, i) => dot.addEventListener('click', () => { go(i); start(); }));
  start();

  // ----- Mobile menu -----
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const mobile = window.matchMedia('(max-width: 1100px)');

  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
  });

  document.querySelectorAll('.has-sub > .nav__link').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (!mobile.matches) return;
      e.preventDefault();
      link.parentElement.classList.toggle('is-open');
    });
  });

  // ----- Sticky header -----
  const header = document.getElementById('header');
  const onScroll = () => header.classList.toggle('is-fixed', window.scrollY > 160);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ----- Reveal on scroll -----
  const targets = document.querySelectorAll('.section-head, .card, .promo, .intro__text');
  targets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 5) * 80}ms`;
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  targets.forEach((el) => io.observe(el));
})();
