/* Bảng thử nền – chỉ dùng khi duyệt thiết kế */
(() => {
  const opts = [
    { id: 'mix', name: 'Mesh ấm + thổ cẩm', note: 'Đề xuất: chiều sâu + bản sắc', sw: 'radial-gradient(circle at 0 0,#e3a98a,transparent 70%),radial-gradient(circle at 100% 100%,#a9c7a6,transparent 70%),#f4e6c8' },
    { id: 'brocade', name: 'Thổ cẩm Ê Đê', note: 'Họa tiết in chìm trên nền kem', sw: 'var(--brocade) 0 0/40px 40px,#f8f3ea' },
    { id: 'mesh', name: 'Gradient mesh ấm', note: 'Hiện đại, kính mờ nổi rõ', sw: 'radial-gradient(circle at 0 0,#e3a98a,transparent 70%),radial-gradient(circle at 100% 0,#efd08e,transparent 70%),radial-gradient(circle at 100% 100%,#a9c7a6,transparent 70%),#f6ecd9' },
    { id: 'photo', name: 'Ảnh đồi cà phê nhòe', note: 'Phong cảnh mờ phía sau', sw: "url('../assets/img/landscape.jpg') center/cover" },
    { id: 'paper', name: 'Giấy dó', note: 'Vân giấy thủ công, mộc mạc', sw: 'var(--paper),#f3ead7' },
    { id: 'plain', name: 'Kem trơn', note: 'Như bản trước', sw: '#f8f3ea' },
  ];
  const root = document.documentElement;
  const el = document.createElement('div');
  el.className = 'bglab';
  el.innerHTML = `<button class="bglab__toggle">◐ Thử nền</button><div class="bglab__menu">${opts.map((o) => `<button data-id="${o.id}"><i style="background:${o.sw}"></i><span><b>${o.name}</b><small>${o.note}</small></span></button>`).join('')}</div>`;
  document.body.appendChild(el);
  const apply = (id) => {
    root.dataset.bg = id;
    localStorage.setItem('v4bg', id);
    el.querySelectorAll('[data-id]').forEach((b) => b.classList.toggle('is-active', b.dataset.id === id));
  };
  el.querySelector('.bglab__toggle').addEventListener('click', () => el.classList.toggle('is-open'));
  el.querySelectorAll('[data-id]').forEach((b) => b.addEventListener('click', () => apply(b.dataset.id)));
  apply(localStorage.getItem('v4bg') || 'mix');
})();
