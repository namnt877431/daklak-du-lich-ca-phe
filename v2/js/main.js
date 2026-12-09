(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- Split title letters ---------- */
  let delay = 200;
  $$('[data-split]').forEach((el) => {
    const text = el.textContent;
    el.textContent = '';
    Array.from(text).forEach((c) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c === ' ' ? ' ' : c;
      s.style.transitionDelay = `${delay}ms`;
      delay += 45;
      el.appendChild(s);
    });
    requestAnimationFrame(() => setTimeout(() => el.classList.add('is-in'), 60));
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('[data-reveal]').forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.hasAttribute('data-reveal'));
    el.style.transitionDelay = `${sibs.indexOf(el) * 90}ms`;
    io.observe(el);
  });

  /* ---------- Counters ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const end = +el.dataset.count;
      const suffix = el.dataset.suffix || '';
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min((t - t0) / 1800, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4))) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      countIO.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => countIO.observe(el));

  /* ---------- Header + menu ---------- */
  const header = $('#header');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const burger = $('#burger');
  const nav = $('#nav');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('.nav__link').forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- Cursor glow ---------- */
  const glow = $('.cursor-glow');
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  const glowPos = { x: mouse.x, y: mouse.y };
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; document.body.classList.add('has-pointer'); }, { passive: true });

  /* ---------- Hero 3D parallax ---------- */
  const hero = $('#hero');
  const heroBg = $('.hero__bg');
  const stageInner = $('.stage__inner');
  const stageGlare = $('.stage .stage__glare');
  const target = { rx: 6, ry: -14, bx: 0, by: 0 };
  const cur = { ...target };
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    target.ry = -14 + nx * 30;
    target.rx = 6 - ny * 20;
    target.bx = -nx * 30;
    target.by = -ny * 20;
    stageGlare.style.setProperty('--gx', `${50 + nx * 100}%`);
    stageGlare.style.setProperty('--gy', `${50 + ny * 100}%`);
  });
  hero.addEventListener('pointerleave', () => Object.assign(target, { rx: 6, ry: -14, bx: 0, by: 0 }));

  const tick = () => {
    glowPos.x = lerp(glowPos.x, mouse.x, 0.12);
    glowPos.y = lerp(glowPos.y, mouse.y, 0.12);
    glow.style.setProperty('--cx', `${glowPos.x}px`);
    glow.style.setProperty('--cy', `${glowPos.y}px`);
    for (const k in cur) cur[k] = lerp(cur[k], target[k], 0.08);
    stageInner.style.transform = `rotateX(${cur.rx}deg) rotateY(${cur.ry}deg)`;
    heroBg.style.transform = `scale(1.08) translate3d(${cur.bx}px, ${cur.by + scrollY * 0.25}px, 0)`;
    requestAnimationFrame(tick);
  };
  if (!reduce) requestAnimationFrame(tick);

  /* ---------- Tilt cards ---------- */
  if (finePointer && !reduce) {
    $$('.tilt').forEach((el) => {
      const max = el.classList.contains('tilt--soft') ? 8 : 16;
      const shine = $('.tile__shine, .stage__glare', el);
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width;
        const ny = (e.clientY - r.top) / r.height;
        el.style.transition = 'transform .12s linear';
        el.style.transform = `perspective(900px) rotateX(${(0.5 - ny) * max}deg) rotateY(${(nx - 0.5) * max}deg) scale(1.03)`;
        if (shine) {
          shine.style.setProperty('--gx', `${nx * 100}%`);
          shine.style.setProperty('--gy', `${ny * 100}%`);
        }
      });
      el.addEventListener('pointerleave', () => {
        el.style.transition = '';
        el.style.transform = '';
      });
    });

    /* magnetic buttons */
    $$('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- Canvas: gold sparkles + floating coffee beans ---------- */
  const canvas = $('#fx');
  const ctx = canvas.getContext('2d');
  let W, H, DPR, parts = [];
  const resize = () => {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.round(Math.min(W, 1600) / 16);
    parts = Array.from({ length: n }, (_, i) => makePart(i % 7 === 0 ? 'bean' : 'spark', true));
  };
  const makePart = (type, anywhere) => {
    const z = Math.random() * 0.9 + 0.1; // depth 0.1 (far) .. 1 (near)
    return {
      type, z,
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : (type === 'bean' ? -40 : H + 20),
      vx: (Math.random() - 0.5) * 0.3,
      vy: type === 'bean' ? (0.25 + Math.random() * 0.45) * z : -(0.15 + Math.random() * 0.4) * z,
      r: type === 'bean' ? 7 + z * 12 : 0.6 + z * 2.4,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.02,
      tw: Math.random() * Math.PI * 2,
      spin: Math.random() * Math.PI * 2,
    };
  };
  const drawSpark = (p, t) => {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.002 + p.tw));
    const s = p.r * (0.7 + a * 0.6);
    ctx.globalAlpha = a * (0.4 + p.z * 0.6);
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, s * 4);
    g.addColorStop(0, 'rgba(255,240,200,1)');
    g.addColorStop(0.3, 'rgba(240,196,103,.6)');
    g.addColorStop(1, 'rgba(240,196,103,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(p.x, p.y, s * 4, 0, Math.PI * 2); ctx.fill();
    if (p.z > 0.7) { // four-point star
      ctx.strokeStyle = 'rgba(255,248,225,.9)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(p.x - s * 5, p.y); ctx.lineTo(p.x + s * 5, p.y);
      ctx.moveTo(p.x, p.y - s * 5); ctx.lineTo(p.x, p.y + s * 5);
      ctx.stroke();
    }
  };
  const drawBean = (p) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    const sx = Math.abs(Math.cos(p.spin)) * 0.6 + 0.4; // fake 3D flip
    ctx.scale(sx, 1);
    ctx.globalAlpha = 0.35 + p.z * 0.6;
    if (p.z < 0.4) ctx.filter = 'blur(2px)';
    const g = ctx.createRadialGradient(-p.r * 0.3, -p.r * 0.4, p.r * 0.1, 0, 0, p.r * 1.3);
    g.addColorStop(0, '#b0743f');
    g.addColorStop(0.55, '#5b3119');
    g.addColorStop(1, '#24120a');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, p.r * 0.72, p.r, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1a0b04';
    ctx.lineWidth = Math.max(1, p.r * 0.12);
    ctx.beginPath();
    ctx.moveTo(0, -p.r * 0.8);
    ctx.bezierCurveTo(p.r * 0.25, -p.r * 0.3, -p.r * 0.25, p.r * 0.3, 0, p.r * 0.8);
    ctx.stroke();
    ctx.restore();
    ctx.filter = 'none';
  };
  let heroVisible = true;
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(hero);
  const loop = (t) => {
    if (heroVisible) {
      ctx.clearRect(0, 0, W, H);
      const r = canvas.getBoundingClientRect();
      const mx = mouse.x - r.left, my = mouse.y - r.top;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        // repel from cursor
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 14000) { const f = (14000 - d2) / 14000 * 1.6 * p.z; p.x += dx / Math.sqrt(d2 + 1) * f; p.y += dy / Math.sqrt(d2 + 1) * f; }
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.spin += 0.015;
        if (p.type === 'bean') { if (p.y > H + 40) parts[i] = makePart('bean'); drawBean(p); }
        else { if (p.y < -20) parts[i] = makePart('spark'); drawSpark(p, t); }
        if (p.x < -40) p.x = W + 40; else if (p.x > W + 40) p.x = -40;
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(loop);
  };
  resize();
  addEventListener('resize', resize);
  if (!reduce) requestAnimationFrame(loop);

  /* ---------- 3D carousel ---------- */
  const data = [
    { img: '../assets/img/dest-1.jpg', tag: 'Bảo tàng', title: 'Bảo tàng Thế giới Cà phê', desc: 'Không gian cà phê độc đáo' },
    { img: '../assets/img/dest-2.jpg', tag: 'Thiên nhiên', title: 'Thác Dray Nur', desc: 'Hùng vĩ giữa đại ngàn' },
    { img: '../assets/img/dest-3.jpg', tag: 'Trải nghiệm', title: 'Buôn Đôn', desc: 'Vùng đất của voi' },
    { img: '../assets/img/dest-4.jpg', tag: 'Văn hóa', title: 'Nhà dài Tây Nguyên', desc: 'Nét đẹp văn hóa bản địa' },
    { img: '../assets/img/hero.jpg', tag: 'Thành phố', title: 'Buôn Ma Thuột', desc: 'Thủ phủ cà phê Việt Nam' },
    { img: '../assets/img/landscape.jpg', tag: 'Cao nguyên', title: 'Đồi núi Tây Nguyên', desc: 'Mây trời bao la' },
  ];
  const ring = $('#ring');
  const carousel = $('#carousel');
  const items = data.map((d, i) => {
    const el = document.createElement('a');
    el.href = '#';
    el.className = 'c-item';
    el.innerHTML = `<img src="${d.img}" alt="${d.title}" loading="lazy" /><div class="c-item__cap"><small>${d.tag}</small><strong>${d.title}</strong></div>`;
    el.addEventListener('click', (e) => { e.preventDefault(); if (!dragMoved) goTo(i); });
    ring.appendChild(el);
    return el;
  });
  const N = items.length;
  const STEP = 360 / N;
  let angle = 0, targetAngle = 0, radius = 420, front = -1;
  const layout = () => {
    const w = ring.offsetWidth;
    radius = Math.round((w / 2) / Math.tan(Math.PI / N) + 40);
    items.forEach((el, i) => { el.style.transform = `rotateY(${i * STEP}deg) translateZ(${radius}px)`; });
  };
  const goTo = (i) => {
    const cur = Math.round(-targetAngle / STEP);
    let diff = ((i - cur) % N + N) % N;
    if (diff > N / 2) diff -= N;
    targetAngle -= diff * STEP;
  };
  $('#prev').addEventListener('click', () => { targetAngle += STEP; idle = 0; });
  $('#next').addEventListener('click', () => { targetAngle -= STEP; idle = 0; });

  let dragging = false, dragMoved = false, startX = 0, startAngle = 0, idle = 0, hovering = false;
  carousel.addEventListener('pointerdown', (e) => {
    dragging = true; dragMoved = false; startX = e.clientX; startAngle = targetAngle;
  });
  carousel.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (!dragMoved && Math.abs(dx) > 4) { dragMoved = true; carousel.setPointerCapture(e.pointerId); }
    targetAngle = startAngle + dx * 0.3;
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    targetAngle = Math.round(targetAngle / STEP) * STEP;
    idle = 0;
  };
  carousel.addEventListener('pointerup', endDrag);
  carousel.addEventListener('pointercancel', endDrag);
  carousel.addEventListener('pointerenter', () => { hovering = true; });
  carousel.addEventListener('pointerleave', () => { hovering = false; });

  const ciTitle = $('#ciTitle'), ciDesc = $('#ciDesc');
  const spin = () => {
    if (!dragging && !hovering && !reduce && ++idle > 240) { targetAngle -= STEP; idle = 0; }
    angle = lerp(angle, targetAngle, reduce ? 1 : 0.07);
    ring.style.transform = `translateZ(${-radius}px) rotateY(${angle}deg)`;
    const f = ((Math.round(-angle / STEP) % N) + N) % N;
    if (f !== front) {
      if (front >= 0) items[front].classList.remove('is-front');
      items[f].classList.add('is-front');
      front = f;
      ciTitle.style.opacity = ciDesc.style.opacity = 0;
      setTimeout(() => {
        ciTitle.textContent = data[f].title;
        ciDesc.textContent = data[f].desc;
        ciTitle.style.opacity = ciDesc.style.opacity = 1;
      }, 200);
    }
    // dim items facing away
    items.forEach((el, i) => {
      const a = (((i * STEP + angle) % 360) + 360) % 360;
      const facing = Math.cos(a * Math.PI / 180);
      el.style.filter = `brightness(${0.35 + 0.65 * Math.max(facing, 0)})`;
    });
    requestAnimationFrame(spin);
  };
  layout();
  addEventListener('resize', layout);
  requestAnimationFrame(spin);

  /* ---------- Countdown ---------- */
  const festDate = new Date('2027-03-10T08:00:00+07:00').getTime();
  const cd = { d: $('#cdD'), h: $('#cdH'), m: $('#cdM'), s: $('#cdS') };
  const pad = (n) => String(n).padStart(2, '0');
  const set = (el, v) => {
    if (el.textContent === v) return;
    el.textContent = v;
    el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
  };
  const updateCd = () => {
    let diff = Math.max(0, festDate - Date.now()) / 1000;
    const d = Math.floor(diff / 86400); diff -= d * 86400;
    const h = Math.floor(diff / 3600); diff -= h * 3600;
    const m = Math.floor(diff / 60);
    const s = Math.floor(diff - m * 60);
    set(cd.d, pad(d)); set(cd.h, pad(h)); set(cd.m, pad(m)); set(cd.s, pad(s));
  };
  updateCd();
  setInterval(updateCd, 1000);

  /* ---------- Festival parallax ---------- */
  const festBg = $('.festival__bg');
  const fest = $('.festival');
  addEventListener('scroll', () => {
    const r = fest.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    festBg.style.setProperty('--py', `${(r.top - innerHeight / 2) * -0.15}px`);
  }, { passive: true });
})();
