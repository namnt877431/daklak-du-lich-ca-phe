(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Program schedule (tham khảo lần thứ 9 – 2025) ---------- */
  const TBD = 'Trong ngày';
  const days = [
    [
      { time: 'Cả ngày', title: 'Uống cà phê miễn phí', place: 'Các quán cà phê trên địa bàn toàn tỉnh (9–13/3)', type: 'Hưởng ứng' },
      { time: TBD, title: 'Hội chợ triển lãm chuyên ngành cà phê & sản phẩm OCOP', place: 'TP. Buôn Ma Thuột', type: 'Triển lãm' },
    ],
    [
      { time: '15:30', title: 'Lễ hội đường phố', place: 'Tượng đài Chiến thắng – Ngã Sáu Buôn Ma Thuột', type: 'Đặc sắc', hot: true },
      { time: '20:00', title: 'Lễ khai mạc & chương trình nghệ thuật', place: 'Quảng trường 10 tháng 3', type: 'Khai mạc', hot: true },
    ],
    [
      { time: TBD, title: 'Hội nghị giao thương quốc tế “Kết nối, nâng tầm cà phê Việt”', place: 'Khách sạn Mường Thanh Buôn Ma Thuột', type: 'Hội nghị' },
      { time: 'Cả ngày', title: 'Uống cà phê miễn phí', place: 'Các quán cà phê trên địa bàn toàn tỉnh', type: 'Hưởng ứng' },
    ],
    [
      { time: TBD, title: 'Các hoạt động văn hóa, thể thao, du lịch hưởng ứng lễ hội', place: 'TP. Buôn Ma Thuột & các địa phương', type: 'Hưởng ứng' },
      { time: 'Cả ngày', title: 'Hội chợ triển lãm chuyên ngành cà phê & sản phẩm OCOP', place: 'TP. Buôn Ma Thuột', type: 'Triển lãm' },
    ],
    [
      { time: 'Cả ngày', title: 'Uống cà phê miễn phí – ngày cuối', place: 'Các quán cà phê trên địa bàn toàn tỉnh', type: 'Hưởng ứng' },
      { time: '20:00', title: 'Lễ bế mạc', place: 'Quảng trường 10 tháng 3', type: 'Bế mạc', hot: true },
    ],
  ];

  const schedule = $('#schedule');
  const render = (i) => {
    schedule.classList.remove('is-in');
    schedule.innerHTML = days[i].map((e, k) => `
      <article class="event ${e.hot ? 'event--hot' : ''}" style="--i:${k}">
        <div class="event__time"><strong>${e.time}</strong></div>
        <div class="event__dot"></div>
        <div class="event__body">
          <span class="tag">${e.type}</span>
          <h3>${e.title}</h3>
          <p><svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" fill="currentColor"/></svg>${e.place}</p>
        </div>
      </article>`).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => schedule.classList.add('is-in')));
  };
  $$('.tab').forEach((tab) => tab.addEventListener('click', () => {
    $$('.tab').forEach((t) => { t.classList.remove('is-active'); t.setAttribute('aria-selected', 'false'); });
    tab.classList.add('is-active');
    tab.setAttribute('aria-selected', 'true');
    render(+tab.dataset.day);
  }));
  render(0);

  /* ---------- Today (top bar) ---------- */
  const today = $('#today');
  if (today) {
    const d = new Date();
    const s = d.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
    today.textContent = s.charAt(0).toUpperCase() + s.slice(1);
    today.dateTime = d.toISOString().slice(0, 10);
  }

  /* ---------- News segmented tabs ---------- */
  const seg = $('.seg');
  if (seg) {
    const pill = $('.seg__pill', seg);
    const movePill = (btn) => {
      pill.style.width = `${btn.offsetWidth}px`;
      pill.style.transform = `translateX(${btn.offsetLeft - 6}px)`;
    };
    $$('.seg__btn', seg).forEach((btn) => btn.addEventListener('click', () => {
      $$('.seg__btn', seg).forEach((b) => b.classList.toggle('is-active', b === btn));
      $$('.headlines').forEach((p) => p.classList.toggle('is-active', p.dataset.panel === btn.dataset.tab));
      movePill(btn);
    }));
    const init = () => movePill($('.seg__btn.is-active', seg));
    init();
    addEventListener('resize', init);
    document.fonts && document.fonts.ready.then(init);
  }

  /* ---------- Video list ---------- */
  const vList = $('#videoList');
  if (vList) {
    const poster = $('#videoPoster');
    const vTitle = $('#videoTitle');
    $$('li', vList).forEach((li) => li.addEventListener('click', () => {
      $$('li', vList).forEach((x) => x.classList.toggle('is-active', x === li));
      poster.classList.add('is-swap');
      setTimeout(() => {
        poster.src = li.dataset.img;
        vTitle.textContent = li.textContent.trim();
        poster.classList.remove('is-swap');
      }, 250);
    }));
  }

  /* ---------- Poll (demo, local only) ---------- */
  const poll = $('#poll');
  if (poll) {
    const votes = [46, 31, 15, 8]; // số liệu minh họa
    const show = () => {
      const total = votes.reduce((a, b) => a + b, 0);
      poll.classList.add('show-result');
      $$('.poll__opt', poll).forEach((opt, i) => {
        const pct = Math.round((votes[i] / total) * 100);
        $('.poll__bar', opt).style.width = `${pct}%`;
        $('.poll__pct', opt).textContent = `${pct}%`;
      });
    };
    poll.addEventListener('submit', (e) => {
      e.preventDefault();
      const picked = $('input:checked', poll);
      if (!picked) { poll.classList.add('shake'); setTimeout(() => poll.classList.remove('shake'), 500); return; }
      votes[+picked.value] += 1;
      show();
    });
    $('#pollResult').addEventListener('click', show);
  }

  /* ---------- Language toggle (visual only) ---------- */
  $$('.lang button').forEach((b) => b.addEventListener('click', () => {
    $$('.lang button').forEach((x) => x.classList.remove('is-active'));
    b.classList.add('is-active');
  }));

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox');
  const lbImg = $('img', lb);
  $$('.gallery__item').forEach((item) => item.addEventListener('click', () => {
    const img = $('img', item);
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('is-open'));
  }));
  const close = () => {
    lb.classList.remove('is-open');
    setTimeout(() => { lb.hidden = true; }, 300);
  };
  lb.addEventListener('click', (e) => { if (e.target !== lbImg) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) close(); });
})();
