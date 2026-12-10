(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Ngày hiện tại */
  const today = $('#today');
  const d = new Date();
  const s = d.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  today.textContent = s.charAt(0).toUpperCase() + s.slice(1);
  today.dateTime = d.toISOString().slice(0, 10);

  /* Header: kính mờ khi cuộn, menu mobile, ô tìm kiếm */
  const header = $('#header');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('#burger');
  const nav = $('#nav');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
  });
  $('#searchBtn').addEventListener('click', () => {
    const bar = $('#searchbar');
    bar.classList.toggle('is-open');
    if (bar.classList.contains('is-open')) $('input', bar).focus();
  });

  /* Slider ảnh – chuyển mờ đơn giản */
  const slides = $$('.slide');
  const dotsWrap = $('#dots');
  let cur = 0;
  let timer;
  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Ảnh ${i + 1}`);
    b.addEventListener('click', () => { go(i); start(); });
    dotsWrap.appendChild(b);
    return b;
  });
  const go = (i) => {
    slides[cur].classList.remove('is-active');
    dots[cur].classList.remove('is-active');
    cur = (i + slides.length) % slides.length;
    slides[cur].classList.add('is-active');
    dots[cur].classList.add('is-active');
  };
  const start = () => { clearInterval(timer); timer = setInterval(() => go(cur + 1), 6000); };
  $$('.slider__btn').forEach((b) => b.addEventListener('click', () => { go(cur + +b.dataset.dir); start(); }));
  dots[0].classList.add('is-active');
  start();
  /* vuốt trái/phải trên điện thoại */
  const sl = $('#slider');
  let tx = 0, ty = 0;
  sl.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  sl.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { go(cur + (dx < 0 ? 1 : -1)); start(); }
  }, { passive: true });

  /* Video */
  const poster = $('#videoPoster');
  $$('#videoList li').forEach((li) => li.addEventListener('click', () => {
    $$('#videoList li').forEach((x) => x.classList.toggle('is-active', x === li));
    poster.classList.add('is-swap');
    setTimeout(() => { poster.src = li.dataset.img; poster.classList.remove('is-swap'); }, 200);
  }));

  /* Bình chọn (demo – chỉ hiển thị cục bộ) */
  const poll = $('#poll');
  const votes = [46, 31, 15, 8]; // số liệu minh họa
  const show = () => {
    const total = votes.reduce((a, b) => a + b, 0);
    $$('.poll__opt', poll).forEach((opt, i) => {
      const pct = Math.round((votes[i] / total) * 100);
      $('.poll__bar', opt).style.width = `${pct}%`;
      $('.poll__pct', opt).textContent = `${pct}%`;
    });
  };
  poll.addEventListener('submit', (e) => {
    e.preventDefault();
    const picked = $('input:checked', poll);
    if (!picked) { poll.classList.add('shake'); setTimeout(() => poll.classList.remove('shake'), 400); return; }
    votes[+picked.value] += 1;
    show();
  });
  $('#pollResult').addEventListener('click', show);

  /* Album – lightbox */
  const lb = $('#lightbox');
  const lbImg = $('img', lb);
  $$('.g').forEach((g) => g.addEventListener('click', () => {
    const img = $('img', g);
    lbImg.src = img.src; lbImg.alt = img.alt;
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('is-open'));
  }));
  const close = () => { lb.classList.remove('is-open'); setTimeout(() => { lb.hidden = true; }, 250); };
  lb.addEventListener('click', (e) => { if (e.target !== lbImg) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) close(); });

  /* Hiện dần khi cuộn (nhẹ) */
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  $$('.block, .contest, .widget, .poster, .gallery, .places').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
})();

/* Chuyên mục: kéo bằng chuột + đổi mặt nạ mờ theo vị trí cuộn */
(() => {
  const t = document.querySelector('.cats__track');
  if (!t) return;
  const upd = () => {
    const max = t.scrollWidth - t.clientWidth;
    t.classList.toggle('no-overflow', max <= 2);
    t.classList.toggle('is-end', max > 2 && t.scrollLeft >= max - 2);
    t.classList.toggle('is-mid', t.scrollLeft > 2 && t.scrollLeft < max - 2);
  };
  t.addEventListener('scroll', upd, { passive: true });
  addEventListener('resize', upd);
  upd();
  // cuộn dọc bằng chuột -> cuộn ngang
  t.addEventListener('wheel', e => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && t.scrollWidth > t.clientWidth) {
      const max = t.scrollWidth - t.clientWidth;
      if ((e.deltaY > 0 && t.scrollLeft < max) || (e.deltaY < 0 && t.scrollLeft > 0)) { e.preventDefault(); t.scrollLeft += e.deltaY; }
    }
  }, { passive: false });
  // kéo bằng chuột
  let down = false, sx = 0, sl = 0, moved = false;
  t.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = t.scrollLeft; });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; t.scrollLeft = sl - dx; });
  addEventListener('pointerup', () => { down = false; });
  t.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
})();

/* Footer: đếm ngược tới lễ hội lần thứ 10 */
(() => {
  const box = document.getElementById('footCountdown');
  if (!box) return;
  const target = new Date('2027-03-10T20:00:00+07:00').getTime();
  const el = u => box.querySelector(`[data-u="${u}"]`);
  const pad = (n, l = 2) => String(Math.max(0, n)).padStart(l, '0');
  const tick = () => {
    const t = Math.max(0, target - Date.now());
    el('d').textContent = pad(Math.floor(t / 864e5), 3);
    el('h').textContent = pad(Math.floor(t / 36e5) % 24);
    el('m').textContent = pad(Math.floor(t / 6e4) % 60);
    el('s').textContent = pad(Math.floor(t / 1e3) % 60);
  };
  tick(); setInterval(tick, 1000);
})();
