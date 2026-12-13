/* EduShare - Student Docs · Mobile App Live Demo
 * Mô phỏng ứng dụng Flutter (mobile_app/) trên trình duyệt.
 * Dữ liệu: data.js (ghi lại từ backend thật), thao tác lưu trong localStorage.
 */
(() => {
  'use strict';

  // ---------- Dữ liệu ----------
  const RAW = window.DEMO_DATA;
  const SHIFT = Date.now() - new Date(RAW.recordedAt).getTime();
  const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
  const shift = (v) => {
    if (Array.isArray(v)) return v.map(shift);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shift(x)]));
    if (typeof v === 'string' && ISO.test(v)) return new Date(new Date(v).getTime() + SHIFT).toISOString();
    return v;
  };
  const D = shift(RAW);
  const ME = D.me;
  const CAT = D.categories;

  const STORE = 'studentdocs_mobile_demo_v1';
  const defaults = () => ({
    loggedIn: false,
    saved: [1, 7],
    downloaded: [{ id: 2, at: new Date(Date.now() - 5 * 864e5).toISOString() }, { id: 7, at: new Date(Date.now() - 2 * 864e5).toISOString() }],
    myRatings: {},
    extraComments: {},
    uploads: [],
    readNotifs: [],
    extraNotifs: [],
    feedback: [
      { id: 1, loai: 'Đề xuất tính năng', tieu_de: 'Thêm bộ lọc theo giảng viên', mo_ta: 'Mong app có thể lọc tài liệu theo tên giảng viên.', trang_thai: 'resolved', phan_hoi: 'Cảm ơn bạn! Bộ lọc theo giảng viên đã có trong kế hoạch phiên bản tới.', ngay_tao: new Date(Date.now() - 20 * 864e5).toISOString() },
    ],
    reported: {},
    settings: { biometric: true, autoOffline: false, anonymous: false, notifyComment: true },
    seq: 100,
  });
  let S;
  try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(STORE)) || {}); } catch { S = defaults(); }
  const save = () => localStorage.setItem(STORE, JSON.stringify(S));

  const ui = {
    stack: [{ name: 'home' }],
    search: { q: '', truong: '', mon: '', loai: '', sort: 'newest' },
    replyTo: null,
    pendingFile: null,
  };

  // ---------- Tiện ích ----------
  const $app = document.getElementById('app');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (name, cls = '') => `<span class="ms ${cls}">${name}</span>`;
  const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const fmtNum = (n) => Number(n || 0).toLocaleString('vi-VN');
  const fmtK = (n) => (n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : String(n));
  const fmtSize = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB');
  const fmtDate = (iso) => new Date(iso).toLocaleDateString('vi-VN');
  const initials = (name) => String(name || '?').trim().split(/\s+/).slice(-2).map((w) => w[0]).join('').toUpperCase();
  const firstName = (name) => String(name || '').trim().split(/\s+/).slice(-2).join(' ');
  function ago(iso) {
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return 'Vừa xong';
    if (s < 3600) return Math.floor(s / 60) + ' phút trước';
    if (s < 86400) return Math.floor(s / 3600) + ' giờ trước';
    if (s < 86400 * 30) return Math.floor(s / 86400) + ' ngày trước';
    return fmtDate(iso);
  }
  const THUMBS = {
    1: ['#0A3D86', '#1565C0', 'menu_book'],
    2: ['#6D28D9', '#8B5CF6', 'co_present'],
    3: ['#B91C1C', '#EF4444', 'quiz'],
    4: ['#047857', '#10B981', 'task'],
    5: ['#B45309', '#F59E0B', 'description'],
    6: ['#0E7490', '#06B6D4', 'sticky_note_2'],
  };
  const thumb = (d) => THUMBS[d.ma_loai_tai_lieu] || THUMBS[1];

  const docById = (id) => D.documents.find((d) => d.ma_tai_lieu === Number(id));
  const comments = (id) => [...(D.comments[id] || []), ...(S.extraComments[id] || [])];
  function rating(id) {
    const base = D.ratings[id] || { diem_danh_gia_tb: 0, so_luot_danh_gia: 0, phan_bo: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } };
    const mine = S.myRatings[id];
    if (!mine) return { ...base, mine: null };
    const n = base.so_luot_danh_gia + 1;
    const phan_bo = { ...base.phan_bo, [mine]: (base.phan_bo[mine] || 0) + 1 };
    return { ...base, phan_bo, so_luot_danh_gia: n, diem_danh_gia_tb: Math.round(((base.diem_danh_gia_tb * base.so_luot_danh_gia + mine) / n) * 10) / 10, mine };
  }
  const notifications = () => [...S.extraNotifs, ...D.notifications].map((n) => ({ ...n, da_doc: n.da_doc || S.readNotifs.includes(n.ma_thong_bao) }));
  const unread = () => notifications().filter((n) => !n.da_doc).length;
  const isDownloaded = (id) => S.downloaded.some((x) => x.id === Number(id));

  function toast(msg, icon = 'check_circle') {
    document.querySelector('.toast')?.remove();
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = ic(icon) + `<span>${esc(msg)}</span>`;
    $app.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  // ---------- Điều hướng ----------
  const TABS = ['home', 'search', 'upload', 'offline', 'profile'];
  const top = () => ui.stack[ui.stack.length - 1];
  const go = (name, params = {}) => { ui.stack.push({ name, params }); render(true); };
  const tab = (name) => { ui.stack = [{ name }]; render(true); };
  const back = () => { if (ui.stack.length > 1) ui.stack.pop(); ui.replyTo = null; render(true); };

  // ---------- Thành phần giao diện ----------
  const appbar = (title, actions = '') => `
    <header class="appbar">
      <button class="icon-btn" data-a="back" aria-label="Quay lại">${ic('arrow_back')}</button>
      <div class="title">${esc(title)}</div>${actions}
    </header>`;

  const brandbar = (sub) => `
    <header class="appbar">
      <div class="brand">
        <div class="brand-logo">${ic('menu_book', 'fill')}</div>
        <div><div class="brand-name">EduShare</div><div class="brand-sub">${sub}</div></div>
      </div>
      <button class="icon-btn" data-a="go" data-to="notifications" aria-label="Thông báo">${ic('notifications')}${unread() ? `<span class="dot">${unread()}</span>` : ''}</button>
      <button class="avatar" data-a="tab" data-to="profile" aria-label="Hồ sơ">${initials(ME.ho_ten)}</button>
    </header>`;

  const bottomnav = (active) => `
    <nav class="bottomnav">
      ${[['home', 'school', 'Trang chủ'], ['search', 'search', 'Tìm kiếm']].map(([k, i, l]) => `<button data-a="tab" data-to="${k}" class="${active === k ? 'active' : ''}">${ic(i, active === k ? 'fill' : '')}${l}</button>`).join('')}
      <button data-a="tab" data-to="upload" class="${active === 'upload' ? 'active' : ''}"><span class="fab">${ic('add')}</span>Tải lên</button>
      ${[['offline', 'download_for_offline', 'Đã tải'], ['profile', 'account_circle', 'Hồ sơ']].map(([k, i, l]) => `<button data-a="tab" data-to="${k}" class="${active === k ? 'active' : ''}">${ic(i, active === k ? 'fill' : '')}${l}</button>`).join('')}
    </nav>`;

  function docCard(d) {
    const r = rating(d.ma_tai_lieu);
    const saved = S.saved.includes(d.ma_tai_lieu);
    return `
      <article class="doc-card" data-a="open" data-id="${d.ma_tai_lieu}">
        <div class="doc-top">
          <div class="file-icon">${ic('picture_as_pdf')}${esc(String(d.dinh_dang_file || 'pdf').toUpperCase())}</div>
          <div class="doc-body">
            <div class="tags"><span class="tag ok">✓ Approved</span><span class="tag">${esc(d.ten_loai)}</span></div>
            <h4>${esc(d.tieu_de)}</h4>
            <div class="doc-meta">${esc(d.ten_mon_hoc)} • ${esc(d.ma_code_mon || '')} • ${d.dang_an_danh ? 'Ẩn danh' : esc(d.ten_nguoi_dang)}</div>
          </div>
          <button class="icon-btn bookmark ${saved ? 'on' : ''}" data-a="save" data-id="${d.ma_tai_lieu}" aria-label="Lưu">${ic(saved ? 'bookmark' : 'bookmark_border', saved ? 'fill' : '')}</button>
        </div>
        <div class="doc-foot">
          <span class="stat">${ic('star', 'fill star')}<b>${r.diem_danh_gia_tb || '–'}</b> (${r.so_luot_danh_gia})</span>
          <span class="stat">${ic('download')}${fmtK(d.luot_tai)}</span>
          <span class="stat">${ic('visibility')}${fmtK(d.luot_xem)}</span>
          <span class="grow"></span>
          <button class="btn soft sm" data-a="read" data-id="${d.ma_tai_lieu}">${ic('visibility')}Đọc</button>
        </div>
      </article>`;
  }

  function miniCard(d) {
    const [c1, c2, icon] = thumb(d);
    const r = rating(d.ma_tai_lieu);
    return `
      <article class="mini-card" data-a="open" data-id="${d.ma_tai_lieu}">
        <div class="thumb" style="background:linear-gradient(135deg,${c1},${c2})">
          <span>${ic(icon)}</span><span>${esc(d.ma_code_mon || '')}</span>
        </div>
        <h4>${esc(d.tieu_de)}</h4>
        <div class="doc-meta">${esc(d.ten_loai)} • ${ago(d.ngay_tao)}</div>
        <div class="doc-foot" style="margin-top:8px">
          <span class="stat">${ic('star', 'fill star')}${r.diem_danh_gia_tb || '–'}</span>
          <span class="stat">${ic('download')}${fmtK(d.luot_tai)}</span>
        </div>
      </article>`;
  }

  const empty = (icon, title, text) => `<div class="empty">${ic(icon)}<b>${esc(title)}</b>${esc(text)}</div>`;

  // ---------- Màn hình ----------
  const screens = {};

  screens.home = () => {
    const docs = D.documents;
    const newest = [...docs].sort((a, b) => b.ngay_tao.localeCompare(a.ngay_tao)).slice(0, 6);
    const popular = [...docs].sort((a, b) => b.luot_tai - a.luot_tai).slice(0, 4);
    const totalDl = docs.reduce((s, d) => s + d.luot_tai, 0);
    return `
      ${brandbar('TRANG CHỦ')}
      <main class="view"><div class="pad">
        <section class="hero">
          <span class="chip-mono">${ic('school')} ${esc(ME.ma_code_truong)} · ${esc(ME.ten_khoa)}</span>
          <h2>Xin chào, ${esc(firstName(ME.ho_ten))} 👋</h2>
          <p>Hôm nay bạn muốn ôn môn gì? Cùng chia sẻ tài liệu hay cho các bạn cùng khóa nhé.</p>
          <div class="stats">
            <div><b>${docs.length}</b><span>Tài liệu</span></div>
            <div><b>${fmtK(totalDl)}</b><span>Lượt tải</span></div>
            <div><b>${CAT.mon_hoc.length}</b><span>Môn học</span></div>
          </div>
        </section>
        <div class="searchbox" style="margin-top:14px" data-a="tab" data-to="search">
          ${ic('search')}<input placeholder="Tìm giáo trình, đề thi, slide..." readonly>
          <button class="btn sm">${ic('tune')}Lọc</button>
        </div>
        <div class="section-head"><h3>${ic('new_releases')} Mới đăng</h3><button data-a="sortSearch" data-sort="newest">Xem tất cả</button></div>
        <div class="hscroll">${newest.map(miniCard).join('')}</div>
        <div class="section-head"><h3>${ic('local_fire_department')} Tải nhiều nhất</h3><button data-a="sortSearch" data-sort="downloads">Xem tất cả</button></div>
        ${popular.map(docCard).join('')}
        <div class="section-head"><h3>${ic('category')} Loại tài liệu</h3></div>
        <div class="chips">${CAT.loai_tai_lieu.map((l) => `<button class="chip" data-a="filterType" data-id="${l.ma_muc}">${esc(l.ten_muc)}</button>`).join('')}</div>
        <div class="mono-panel">${ic('speed')}<div>REST API · Node.js + SQL Server<br><span class="green-dot"></span>Firebase Auth token OK</div></div>
      </div></main>
      ${bottomnav('home')}`;
  };

  function searchResults() {
    const f = ui.search;
    const q = norm(f.q.trim());
    let list = D.documents.filter((d) =>
      (!q || norm(`${d.tieu_de} ${d.mo_ta} ${d.ten_mon_hoc} ${d.ma_code_mon} ${d.ten_giang_vien}`).includes(q)) &&
      (!f.truong || CAT.mon_hoc.find((m) => m.ma_muc === d.ma_mon_hoc)?.ma_truong === Number(f.truong)) &&
      (!f.mon || d.ma_mon_hoc === Number(f.mon)) &&
      (!f.loai || d.ma_loai_tai_lieu === Number(f.loai))
    );
    const sorters = {
      newest: (a, b) => b.ngay_tao.localeCompare(a.ngay_tao),
      downloads: (a, b) => b.luot_tai - a.luot_tai,
      rating: (a, b) => rating(b.ma_tai_lieu).diem_danh_gia_tb - rating(a.ma_tai_lieu).diem_danh_gia_tb,
    };
    list = list.sort(sorters[f.sort]);
    return `
      <div class="section-head" style="margin-top:16px"><h3 style="text-transform:none;letter-spacing:0;font-size:17px">Kết quả tìm kiếm</h3><span class="tag blue">${list.length} tài liệu</span></div>
      ${list.length ? list.map(docCard).join('') : empty('search_off', 'Không tìm thấy tài liệu', 'Thử từ khóa khác hoặc bỏ bớt bộ lọc.')}
      <div class="mono-panel">${ic('database')}<div>GET /api/social/documents/search<br><span class="green-dot"></span>${list.length} bản ghi · trang_thai = approved</div></div>`;
  }

  screens.search = () => {
    const f = ui.search;
    const nameOf = (arr, id) => arr.find((x) => x.ma_muc === Number(id))?.ten_muc;
    const active = [
      f.truong && ['truong', 'account_balance', CAT.truong.find((t) => t.ma_muc === Number(f.truong))?.ma_code],
      f.mon && ['mon', 'menu_book', nameOf(CAT.mon_hoc, f.mon)],
      f.loai && ['loai', 'category', nameOf(CAT.loai_tai_lieu, f.loai)],
    ].filter(Boolean);
    return `
      ${brandbar('TÌM KIẾM')}
      <main class="view"><div class="pad">
        <div class="searchbox">
          ${ic('manage_search')}<input id="q" placeholder="Nhập tên tài liệu, môn học..." value="${esc(f.q)}" autocomplete="off">
          ${f.q ? `<button class="icon-btn" data-a="clearQ" style="width:32px;height:32px">${ic('close')}</button>` : ''}
          <button class="btn sm" data-a="filters">${ic('tune')}Lọc</button>
        </div>
        <div class="section-head"><h3>${ic('filter_alt')} Bộ lọc</h3>${active.length ? '<button data-a="clearFilters">Xóa lọc</button>' : ''}</div>
        <div class="chips">
          ${active.length ? active.map(([k, i, l]) => `<button class="chip on" data-a="removeFilter" data-k="${k}">${ic(i)}${esc(l)} ✕</button>`).join('') : ''}
          ${CAT.truong.map((t) => (Number(f.truong) === t.ma_muc ? '' : `<button class="chip" data-a="setTruong" data-id="${t.ma_muc}">${ic('account_balance')}${esc(t.ma_code)}</button>`)).join('')}
        </div>
        <div class="seg" style="margin-top:12px">
          ${[['newest', 'Mới nhất'], ['downloads', 'Tải nhiều nhất'], ['rating', 'Đánh giá cao']].map(([k, l]) => `<button class="${f.sort === k ? 'on' : ''}" data-a="sort" data-sort="${k}">${l}</button>`).join('')}
        </div>
        <div id="results">${searchResults()}</div>
      </div></main>
      ${bottomnav('search')}`;
  };

  screens.detail = ({ id }) => {
    const d = docById(id);
    if (!d) return appbar('Tài liệu') + empty('error', 'Không tìm thấy tài liệu', '');
    const r = rating(d.ma_tai_lieu);
    const saved = S.saved.includes(d.ma_tai_lieu);
    const cmts = comments(d.ma_tai_lieu).filter((c) => !c.da_xoa);
    const roots = cmts.filter((c) => !c.ma_binh_luan_goc);
    const commentHtml = (c, reply) => `
      <div class="comment ${reply ? 'reply' : ''}">
        <div class="avatar sm" style="background:${c.la_cua_toi ? 'var(--success)' : 'var(--primary)'}">${initials(c.ho_ten)}</div>
        <div style="flex:1">
          <div class="bubble"><b>${esc(c.ho_ten)}</b>${c.la_tac_gia ? '<span class="author-badge">Tác giả</span>' : ''}${c.la_cua_toi ? '<span class="author-badge">Bạn</span>' : ''}<p>${esc(c.noi_dung)}</p></div>
          <div class="when">${ago(c.ngay_tao)}${reply ? '' : `<button data-a="reply" data-id="${c.ma_binh_luan}" data-name="${esc(c.ho_ten)}">Trả lời</button>`}</div>
        </div>
      </div>`;
    const maxBar = Math.max(1, ...Object.values(r.phan_bo));
    return `
      ${appbar('Chi tiết tài liệu', `
        <button class="icon-btn bookmark ${saved ? 'on' : ''}" data-a="save" data-id="${d.ma_tai_lieu}">${ic(saved ? 'bookmark' : 'bookmark_border', saved ? 'fill' : '')}</button>
        <button class="icon-btn" data-a="report" data-id="${d.ma_tai_lieu}" aria-label="Báo cáo">${ic('flag')}</button>`)}
      <main class="view">
        <section class="detail-head">
          <div class="tags"><span class="tag ok">✓ Đã duyệt</span><span class="tag" style="background:rgba(255,255,255,.15);color:#fff">${esc(d.ten_loai)}</span><span class="tag" style="background:rgba(255,255,255,.15);color:#fff">${esc(String(d.dinh_dang_file).toUpperCase())} · ${fmtSize(d.dung_luong)}</span></div>
          <h2>${esc(d.tieu_de)}</h2>
          <div class="sub">${esc(d.ten_mon_hoc)} (${esc(d.ma_code_mon)}) · ${esc(d.ten_truong)}</div>
        </section>
        <div class="detail-stats">
          <div><b>${fmtNum(d.luot_xem)}</b><span>Lượt xem</span></div>
          <div><b>${fmtNum(d.luot_tai + (isDownloaded(d.ma_tai_lieu) ? 1 : 0))}</b><span>Lượt tải</span></div>
          <div><b>${r.diem_danh_gia_tb || '–'} ★</b><span>${r.so_luot_danh_gia} đánh giá</span></div>
        </div>
        <div class="pad">
          <div class="card">
            <dl class="kv">
              <dt>Người đăng</dt><dd>${d.dang_an_danh ? 'Người dùng ẩn danh' : esc(d.ten_nguoi_dang)}</dd>
              <dt>Giảng viên</dt><dd>${esc(d.ten_giang_vien || '—')}</dd>
              <dt>Năm học</dt><dd>${esc(d.nam_hoc || '—')}</dd>
              <dt>Ngày đăng</dt><dd>${fmtDate(d.ngay_tao)}</dd>
            </dl>
            <p style="margin:12px 0 0;font-size:14px;line-height:1.55;color:var(--text-2)">${esc(d.mo_ta)}</p>
          </div>

          <div class="section-head"><h3>${ic('star')} Đánh giá</h3></div>
          <div class="card">
            <div class="rating-box">
              <div class="rating-big"><b>${r.diem_danh_gia_tb || '–'}</b><span class="star">${'★'.repeat(Math.round(r.diem_danh_gia_tb))}${'☆'.repeat(5 - Math.round(r.diem_danh_gia_tb))}</span><div style="font-size:11px;color:var(--text-2)">${r.so_luot_danh_gia} lượt</div></div>
              <div class="bars">${[5, 4, 3, 2, 1].map((s) => `<div class="bar">${s}<i><em style="width:${((r.phan_bo[s] || 0) / maxBar) * 100}%"></em></i>${r.phan_bo[s] || 0}</div>`).join('')}</div>
            </div>
            <div style="text-align:center;margin-top:14px;font-size:13px;font-weight:600">${r.mine ? 'Bạn đã đánh giá tài liệu này' : 'Chạm để đánh giá tài liệu'}</div>
            <div class="stars-input">${[1, 2, 3, 4, 5].map((s) => `<button class="${(r.mine || 0) >= s ? 'on' : ''}" data-a="rate" data-id="${d.ma_tai_lieu}" data-s="${s}">${ic('star', 'fill')}</button>`).join('')}</div>
          </div>

          <div class="section-head"><h3>${ic('forum')} Bình luận (${cmts.length})</h3></div>
          <div class="card">
            ${roots.length ? roots.map((c) => commentHtml(c, false) + cmts.filter((x) => x.ma_binh_luan_goc === c.ma_binh_luan).map((x) => commentHtml(x, true)).join('')).join('') : '<p style="color:var(--text-2);font-size:13px;margin:4px 0">Chưa có bình luận. Hãy là người đầu tiên!</p>'}
            ${ui.replyTo ? `<div class="tag blue" style="margin-top:8px;display:inline-flex;gap:6px">Trả lời ${esc(ui.replyTo.name)} <button data-a="cancelReply">✕</button></div>` : ''}
            <form class="comment-input" data-form="comment" data-id="${d.ma_tai_lieu}">
              <input class="input" id="commentText" placeholder="${ui.replyTo ? 'Viết câu trả lời...' : 'Viết bình luận...'}" maxlength="2000" autocomplete="off">
              <button class="btn" style="width:46px;padding:0" aria-label="Gửi">${ic('send')}</button>
            </form>
          </div>
        </div>
      </main>
      <div class="action-bar">
        <button class="btn soft" data-a="read" data-id="${d.ma_tai_lieu}">${ic('visibility')}Đọc ngay</button>
        ${isDownloaded(d.ma_tai_lieu)
          ? `<button class="btn ghost" data-a="tab" data-to="offline">${ic('download_done')}Đã tải về</button>`
          : `<button class="btn" data-a="download" data-id="${d.ma_tai_lieu}">${ic('download')}Tải về</button>`}
      </div>`;
  };

  screens.upload = () => {
    const subjects = CAT.mon_hoc.filter((m) => m.ma_truong === 1);
    const f = ui.pendingFile;
    return `
      ${brandbar('ĐĂNG TẢI')}
      <main class="view"><div class="pad">
        <div class="hint">${ic('info')}<span>Tài liệu sẽ ở trạng thái <b>Chờ duyệt</b> cho tới khi Moderator/Admin kiểm duyệt (xem ở bản demo Web Admin).</span></div>
        <form data-form="upload">
          <label class="upload-drop ${f ? 'has' : ''}" for="fileInput">
            ${ic(f ? 'task' : 'cloud_upload')}
            <div style="font-weight:700;margin-top:6px">${f ? esc(f.name) : 'Chọn file PDF để tải lên'}</div>
            <div style="font-size:12px;margin-top:2px">${f ? fmtSize(f.size) : 'PDF · tối đa 50 MB'}</div>
          </label>
          <input type="file" id="fileInput" accept="application/pdf,.pdf" hidden>
          <div class="field" style="margin-top:14px"><label>Tiêu đề tài liệu *</label><input class="input" name="tieu_de" required maxlength="500" placeholder="VD: Đề thi cuối kỳ Lập trình di động 2025"></div>
          <div class="field"><label>Môn học *</label><select name="mon" required>${subjects.map((m) => `<option value="${m.ma_muc}">${esc(m.ten_muc)} (${esc(m.ma_code_mon)})</option>`).join('')}</select></div>
          <div class="field"><label>Loại tài liệu *</label><select name="loai" required>${CAT.loai_tai_lieu.map((l) => `<option value="${l.ma_muc}">${esc(l.ten_muc)}</option>`).join('')}</select></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="field"><label>Năm học</label><select name="nam_hoc"><option>2025-2026</option><option>2024-2025</option><option>2023-2024</option></select></div>
            <div class="field"><label>Giảng viên</label><input class="input" name="gv" placeholder="Không bắt buộc"></div>
          </div>
          <div class="field"><label>Mô tả</label><textarea name="mo_ta" maxlength="2000" placeholder="Nội dung chính, chương, ghi chú..."></textarea></div>
          <div class="switch-row"><div class="txt"><b>Đăng ẩn danh</b><span>Ẩn tên bạn với người dùng khác</span></div><button type="button" class="switch ${S.settings.anonymous ? 'on' : ''}" data-a="toggle" data-k="anonymous"></button></div>
          <div class="progress" id="upProgress" hidden><i></i></div>
          <button class="btn block" style="margin-top:12px" id="upBtn">${ic('upload')}Đăng tải tài liệu</button>
        </form>
      </div></main>
      ${bottomnav('upload')}`;
  };

  screens.offline = () => {
    const items = S.downloaded.map((x) => ({ ...x, d: docById(x.id) })).filter((x) => x.d);
    const total = items.reduce((s, x) => s + x.d.dung_luong, 0);
    return `
      ${brandbar('ĐÃ TẢI · OFFLINE')}
      <main class="view"><div class="pad">
        <div class="mono-panel" style="margin-top:0">${ic('storage')}<div>SQLite LOCAL DB · sqflite<br><span class="green-dot"></span>${items.length} tài liệu · ${fmtSize(total)}</div></div>
        <div class="section-head"><h3>${ic('download_for_offline')} Đọc không cần mạng</h3></div>
        ${items.length ? items.map(({ d, at }) => `
          <div class="doc-card" data-a="readOffline" data-id="${d.ma_tai_lieu}">
            <div class="doc-top">
              <div class="file-icon" style="background:var(--success-soft);color:var(--success)">${ic('offline_pin')}PDF</div>
              <div class="doc-body"><h4 style="margin-top:0">${esc(d.tieu_de)}</h4><div class="doc-meta">${fmtSize(d.dung_luong)} • tải ${ago(at)}</div></div>
              <button class="icon-btn" data-a="removeOffline" data-id="${d.ma_tai_lieu}" aria-label="Xóa">${ic('delete')}</button>
            </div>
          </div>`).join('') : empty('cloud_off', 'Chưa có tài liệu offline', 'Bấm "Tải về" ở trang chi tiết để đọc khi không có mạng.')}
      </div></main>
      ${bottomnav('offline')}`;
  };

  function myDocs() {
    return [...S.uploads, ...D.myDocuments.map((d) => ({ ...d, ...(docById(d.ma_tai_lieu) || {}) }))];
  }

  screens.profile = () => {
    const mine = myDocs();
    const dl = mine.reduce((s, d) => s + (d.luot_tai || 0), 0);
    const item = (icon, title, sub, action, extra = '') => `<button class="list-item" ${action}><span class="ic">${ic(icon)}</span><span class="txt"><b>${title}</b><span>${sub}</span></span>${extra || ic('chevron_right', 'chev')}</button>`;
    return `
      <main class="view">
        <section class="profile-head">
          <div class="avatar lg">${initials(ME.ho_ten)}</div>
          <h2>${esc(ME.ho_ten)}</h2>
          <p>${esc(ME.email)}</p>
          <p><span class="chip-mono">${ic('verified')} Sinh viên · ${esc(ME.nam_hoc)}</span></p>
        </section>
        <div class="profile-stats">
          <div><b>${mine.length}</b><span>Đã đăng</span></div>
          <div><b>${fmtNum(dl)}</b><span>Lượt tải về</span></div>
          <div><b>${S.saved.length}</b><span>Đã lưu</span></div>
        </div>
        <div class="pad">
          <div class="list">
            ${item('account_balance', 'Trường đại học', `${esc(ME.ten_truong)} · ${esc(ME.ten_khoa)}`, '', '')}
            ${item('folder_shared', 'Tài liệu của tôi', `${mine.length} tài liệu đã đăng`, 'data-a="go" data-to="mydocs"')}
            ${item('bookmarks', 'Tài liệu đã lưu', `${S.saved.length} tài liệu`, 'data-a="go" data-to="saved"')}
            ${item('notifications', 'Thông báo', `${unread()} chưa đọc`, 'data-a="go" data-to="notifications"')}
          </div>
          <div class="list" style="margin-top:12px">
            <div class="list-item"><span class="ic">${ic('visibility_off')}</span><span class="txt"><b>Mặc định ẩn danh khi đăng bài</b><span>Áp dụng cho tài liệu mới</span></span><button class="switch ${S.settings.anonymous ? 'on' : ''}" data-a="toggle" data-k="anonymous"></button></div>
            ${item('rate_review', 'Góp ý & Báo lỗi ứng dụng', 'Gửi phản hồi tới quản trị viên', 'data-a="go" data-to="feedback"')}
            ${item('settings', 'Cài đặt hệ thống', 'Vân tay, offline, thông báo', 'data-a="go" data-to="settings"')}
            ${item('logout', 'Đăng xuất', 'Thoát khỏi tài khoản', 'data-a="logout"', '')}
          </div>
        </div>
      </main>
      ${bottomnav('profile')}`;
  };

  const STATUS = {
    approved: ['ok', 'Đã duyệt'],
    pending: ['warn', 'Chờ duyệt'],
    rejected: ['bad', 'Bị từ chối'],
    hidden: ['bad', 'Đang ẩn'],
  };
  screens.mydocs = () => {
    const list = myDocs();
    return `${appbar('Tài liệu của tôi')}
      <main class="view"><div class="pad">
        ${list.length ? list.map((d) => `
          <div class="doc-card" ${d.trang_thai === 'approved' ? `data-a="open" data-id="${d.ma_tai_lieu}"` : 'data-a="pendingInfo"'}>
            <div class="doc-top">
              <div class="file-icon">${ic('picture_as_pdf')}PDF</div>
              <div class="doc-body">
                <div class="tags"><span class="tag ${STATUS[d.trang_thai][0]}">${STATUS[d.trang_thai][1]}</span><span class="tag">${esc(d.ten_loai)}</span></div>
                <h4>${esc(d.tieu_de)}</h4>
                <div class="doc-meta">${esc(d.ten_mon_hoc)} • ${ago(d.ngay_tao)}</div>
              </div>
            </div>
            ${d.trang_thai === 'approved' ? `<div class="doc-foot"><span class="stat">${ic('visibility')}${fmtNum(d.luot_xem)}</span><span class="stat">${ic('download')}${fmtNum(d.luot_tai)}</span><span class="stat">${ic('star', 'fill star')}${d.diem_danh_gia_tb || '–'}</span></div>` : ''}
          </div>`).join('') : empty('folder_open', 'Bạn chưa đăng tài liệu nào', 'Bấm nút + để chia sẻ tài liệu đầu tiên.')}
      </div></main>`;
  };

  screens.saved = () => {
    const list = S.saved.map(docById).filter(Boolean);
    return `${appbar('Tài liệu đã lưu')}
      <main class="view"><div class="pad">${list.length ? list.map(docCard).join('') : empty('bookmark_border', 'Chưa lưu tài liệu nào', 'Bấm biểu tượng dấu trang để lưu tài liệu.')}</div></main>`;
  };

  const NOTIF_ICON = {
    new_comment: ['forum', '#E3EEFC', '#0B57B7'],
    approved: ['task_alt', '#E5F6EC', '#1E9E5A'],
    rejected: ['cancel', '#FDECEC', '#D32F2F'],
    new_rating: ['star', '#FEF3C7', '#B45309'],
    system_broadcast: ['campaign', '#EDE9FE', '#6D28D9'],
    upload: ['hourglass_top', '#FEF3C7', '#B45309'],
  };
  screens.notifications = () => {
    const list = notifications().sort((a, b) => b.ngay_tao.localeCompare(a.ngay_tao));
    return `${appbar('Thông báo', unread() ? '<button class="btn soft sm" data-a="readAll">Đọc tất cả</button>' : '')}
      <main class="view">
        ${list.map((n) => {
          const [i, bg, fg] = NOTIF_ICON[n.loai_thong_bao] || NOTIF_ICON.system_broadcast;
          return `<div class="notif ${n.da_doc ? '' : 'unread'}" data-a="notif" data-id="${n.ma_thong_bao}">
            <div class="ic" style="background:${bg};color:${fg}">${ic(i, 'fill')}</div>
            <div class="txt"><b>${esc(n.tieu_de)}</b><p>${esc(n.noi_dung)}</p><span>${ago(n.ngay_tao)}</span></div>
            ${n.da_doc ? '' : '<span style="color:var(--primary);font-size:10px">●</span>'}
          </div>`;
        }).join('')}
      </main>`;
  };

  const FB_STATUS = { pending: ['warn', 'Chờ xử lý'], processing: ['blue', 'Đang xử lý'], resolved: ['ok', 'Đã giải quyết'] };
  screens.feedback = () => `${appbar('Góp ý & Phản hồi')}
    <main class="view"><div class="pad">
      <div class="hint">${ic('favorite')}<span>Ý kiến của bạn giúp Student Docs ngày một hoàn thiện hơn. Chúng tôi luôn lắng nghe!</span></div>
      <form class="card" data-form="feedback">
        <div class="field"><label>Loại vấn đề</label><select name="loai"><option>Lỗi ứng dụng</option><option>Đề xuất tính năng</option><option>Nội dung</option><option>Tài khoản</option><option>Khác</option></select></div>
        <div class="field"><label>Tiêu đề</label><input class="input" name="tieu_de" required maxlength="255" placeholder="Tóm tắt vấn đề"></div>
        <div class="field"><label>Mô tả chi tiết *</label><textarea name="mo_ta" required placeholder="Mô tả lỗi hoặc đề xuất của bạn..."></textarea></div>
        <button class="btn block">${ic('send')}Gửi góp ý</button>
      </form>
      <div class="section-head"><h3>${ic('history')} Lịch sử góp ý</h3></div>
      ${S.feedback.map((f) => `
        <div class="card">
          <div class="tags"><span class="tag ${FB_STATUS[f.trang_thai][0]}">${FB_STATUS[f.trang_thai][1]}</span><span class="tag">${esc(f.loai)}</span></div>
          <h4 style="margin:8px 0 4px">${esc(f.tieu_de)}</h4>
          <div style="font-size:13px;color:var(--text-2)">${esc(f.mo_ta)}</div>
          ${f.phan_hoi ? `<div class="hint" style="margin:10px 0 0">${ic('support_agent')}<span><b>Admin:</b> ${esc(f.phan_hoi)}</span></div>` : ''}
          <div style="font-size:11px;color:#94A3B8;margin-top:8px">${ago(f.ngay_tao)}</div>
        </div>`).join('')}
    </div></main>`;

  screens.settings = () => {
    const sw = (k, icon, title, sub) => `<div class="list-item"><span class="ic">${ic(icon)}</span><span class="txt"><b>${title}</b><span>${sub}</span></span><button class="switch ${S.settings[k] ? 'on' : ''}" data-a="toggle" data-k="${k}"></button></div>`;
    return `${appbar('Cài đặt hệ thống')}
      <main class="view"><div class="pad">
        <div class="list">
          ${sw('biometric', 'fingerprint', 'Đăng nhập bằng vân tay / Face ID', 'local_auth · xác thực sinh trắc học')}
          ${sw('autoOffline', 'offline_pin', 'Tự lưu offline tài liệu đã đọc', 'Lưu vào SQLite trên máy')}
          ${sw('notifyComment', 'notifications_active', 'Thông báo bình luận mới', 'Khi có người bình luận tài liệu của bạn')}
        </div>
        <div class="list" style="margin-top:12px">
          <button class="list-item" data-a="clearCache"><span class="ic">${ic('cleaning_services')}</span><span class="txt"><b>Xóa bộ nhớ đệm</b><span>Lịch sử tìm kiếm, ảnh thu nhỏ</span></span></button>
          <div class="list-item"><span class="ic">${ic('info')}</span><span class="txt"><b>Phiên bản</b><span>EduShare 1.0.0 (Flutter) · Live Demo</span></span></div>
        </div>
      </div></main>`;
  };

  // ----- Đăng nhập / Đăng ký -----
  screens.login = () => `
    <main class="view"><div class="auth">
      <div class="logo">${ic('menu_book', 'fill')}</div>
      <h1>Student Docs</h1>
      <div class="sub">Kho tài liệu học tập của sinh viên</div>
      <div class="hint">${ic('science')}<span>Bản demo: tài khoản mẫu đã được điền sẵn, chỉ cần bấm <b>Đăng nhập</b>.</span></div>
      <form data-form="login">
        <div class="field"><label>Email sinh viên (.edu.vn)</label><div class="input-icon">${ic('mail')}<input class="input" type="email" name="email" value="${esc(ME.email)}" required></div></div>
        <div class="field"><label>Mật khẩu</label><div class="input-icon">${ic('lock')}<input class="input" type="password" name="password" value="demo123456" required></div></div>
        <button class="btn block" id="loginBtn">Đăng nhập</button>
      </form>
      <div class="or">hoặc</div>
      <button class="btn ghost block" data-a="biometric">${ic('fingerprint')}Đăng nhập bằng vân tay / Face ID</button>
      <div class="switch-link">Chưa có tài khoản? <button data-a="authScreen" data-to="register">Đăng ký</button></div>
    </div></main>`;

  screens.register = () => `
    <header class="appbar"><button class="icon-btn" data-a="authScreen" data-to="login">${ic('arrow_back')}</button><div class="title">Đăng ký tài khoản</div></header>
    <main class="view"><div class="auth" style="padding-top:12px">
      <div class="hint">${ic('verified_user')}<span>Chỉ chấp nhận email trường (đuôi <b>.edu.vn</b>) đã được quản trị viên cấu hình.</span></div>
      <form data-form="register">
        <div class="field"><label>Họ và tên</label><input class="input" name="ho_ten" required placeholder="Nguyễn Văn A"></div>
        <div class="field"><label>Trường</label><select name="truong">${CAT.truong.map((t) => `<option value="${t.ma_muc}">${esc(t.ten_muc)}</option>`).join('')}</select></div>
        <div class="field"><label>Email sinh viên</label><input class="input" type="email" name="email" required placeholder="mssv@huit.edu.vn"></div>
        <div class="field"><label>Mật khẩu</label><input class="input" type="password" name="password" minlength="6" required placeholder="Tối thiểu 6 ký tự"></div>
        <button class="btn block">Tạo tài khoản</button>
      </form>
    </div></main>`;

  screens.verify = ({ email }) => `
    <main class="view"><div class="auth" style="text-align:center">
      <div class="logo">${ic('mark_email_unread')}</div>
      <h1 style="font-size:22px">Xác thực email</h1>
      <p class="sub">Chúng tôi đã gửi liên kết xác thực tới<br><b style="color:var(--text)">${esc(email)}</b></p>
      <div class="hint" style="text-align:left">${ic('science')}<span>Bản demo không gửi email thật. Bấm nút dưới để giả lập đã xác thực, sau đó vào app bằng tài khoản mẫu.</span></div>
      <button class="btn block" data-a="verified">Tôi đã xác thực email</button>
      <div class="switch-link"><button data-a="authScreen" data-to="login">Quay lại đăng nhập</button></div>
    </div></main>`;

  // ---------- Hộp thoại ----------
  function overlay(html, center = false) {
    closeOverlay();
    const el = document.createElement('div');
    el.className = 'overlay' + (center ? ' center' : '');
    el.innerHTML = html;
    el.addEventListener('click', (e) => { if (e.target === el) closeOverlay(); });
    $app.appendChild(el);
    return el;
  }
  const closeOverlay = () => document.querySelectorAll('.overlay').forEach((x) => x.remove());

  function openViewer(id) {
    const d = docById(id);
    const url = new URL('../demo-sample.pdf', location.href).href;
    const el = document.createElement('div');
    el.className = 'viewer';
    el.innerHTML = `
      <header class="appbar"><button class="icon-btn" data-a="closeViewer">${ic('close')}</button><div class="title">${esc(d?.tieu_de || 'Tài liệu')}</div></header>
      <iframe src="${url}#toolbar=0&navpanes=0" title="PDF"></iframe>
      <div class="fallback">Syncfusion PDF Viewer (mô phỏng) · Không hiển thị được? <a href="${url}" target="_blank" rel="noopener">Mở file PDF</a></div>`;
    $app.appendChild(el);
  }

  function filterSheet() {
    const f = ui.search;
    const subjects = CAT.mon_hoc.filter((m) => !f.truong || m.ma_truong === Number(f.truong));
    overlay(`
      <div class="sheet">
        <div class="grip"></div>
        <h3>Bộ lọc tìm kiếm</h3>
        <form data-form="filters">
          <div class="field"><label>Trường</label><select name="truong" id="fTruong"><option value="">Tất cả trường</option>${CAT.truong.map((t) => `<option value="${t.ma_muc}" ${Number(f.truong) === t.ma_muc ? 'selected' : ''}>${esc(t.ten_muc)}</option>`).join('')}</select></div>
          <div class="field"><label>Môn học</label><select name="mon" id="fMon"><option value="">Tất cả môn</option>${subjects.map((m) => `<option value="${m.ma_muc}" ${Number(f.mon) === m.ma_muc ? 'selected' : ''}>${esc(m.ten_muc)}</option>`).join('')}</select></div>
          <div class="field"><label>Loại tài liệu</label><select name="loai"><option value="">Tất cả loại</option>${CAT.loai_tai_lieu.map((l) => `<option value="${l.ma_muc}" ${Number(f.loai) === l.ma_muc ? 'selected' : ''}>${esc(l.ten_muc)}</option>`).join('')}</select></div>
          <div style="display:flex;gap:10px"><button type="button" class="btn ghost" style="flex:1" data-a="clearFilters">Xóa lọc</button><button class="btn" style="flex:2">Áp dụng</button></div>
        </form>
      </div>`);
    document.getElementById('fTruong').addEventListener('change', (e) => {
      const list = CAT.mon_hoc.filter((m) => !e.target.value || m.ma_truong === Number(e.target.value));
      document.getElementById('fMon').innerHTML = '<option value="">Tất cả môn</option>' + list.map((m) => `<option value="${m.ma_muc}">${esc(m.ten_muc)}</option>`).join('');
    });
  }

  function reportSheet(id) {
    if (S.reported[id]) return toast('Bạn đã báo cáo tài liệu này, Moderator đang xem xét.', 'info');
    overlay(`
      <div class="sheet">
        <div class="grip"></div>
        <h3>${ic('flag')} Báo cáo vi phạm</h3>
        <form data-form="report" data-id="${id}">
          ${CAT.ly_do_bao_cao.map((r, i) => `<button type="button" class="radio ${i === 0 ? 'on' : ''}" data-a="radio" data-v="${esc(r)}">${ic(i === 0 ? 'radio_button_checked' : 'radio_button_unchecked')}${esc(r)}</button>`).join('')}
          <div class="field" style="margin-top:6px"><textarea name="mo_ta" placeholder="Mô tả thêm (không bắt buộc)"></textarea></div>
          <button class="btn block" style="background:var(--danger)">Gửi báo cáo</button>
        </form>
      </div>`);
  }

  // ---------- Render ----------
  function render(scrollTop = false) {
    const view = $app.querySelector('.view');
    const keep = !scrollTop && view ? view.scrollTop : 0;
    const t = S.loggedIn ? top() : ui.auth || { name: 'login' };
    $app.innerHTML = screens[t.name](t.params || {});
    const v = $app.querySelector('.view');
    if (v) v.scrollTop = keep;
    bindInputs();
  }

  function bindInputs() {
    const q = document.getElementById('q');
    if (q) {
      q.addEventListener('input', () => {
        ui.search.q = q.value;
        document.getElementById('results').innerHTML = searchResults();
      });
    }
    const file = document.getElementById('fileInput');
    if (file) {
      file.addEventListener('change', () => {
        const f = file.files[0];
        if (!f) return;
        if (!/\.pdf$/i.test(f.name)) return toast('Chỉ hỗ trợ file PDF', 'error');
        if (f.size > 52428800) return toast('File vượt quá 50 MB', 'error');
        ui.pendingFile = { name: f.name, size: f.size };
        const form = $app.querySelector('[data-form="upload"]');
        const values = Object.fromEntries(new FormData(form));
        render();
        const again = $app.querySelector('[data-form="upload"]');
        Object.entries(values).forEach(([k, v]) => { if (again.elements[k]) again.elements[k].value = v; });
        if (!values.tieu_de) again.elements.tieu_de.value = f.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');
      });
    }
  }

  // ---------- Hành động ----------
  const actions = {
    back,
    go: (el) => go(el.dataset.to),
    tab: (el) => tab(el.dataset.to),
    open: (el) => { ui.replyTo = null; go('detail', { id: Number(el.dataset.id) }); },
    read: (el) => openViewer(el.dataset.id),
    readOffline: (el) => openViewer(el.dataset.id),
    closeViewer: () => document.querySelector('.viewer')?.remove(),
    save: (el) => {
      const id = Number(el.dataset.id);
      const on = S.saved.includes(id);
      S.saved = on ? S.saved.filter((x) => x !== id) : [id, ...S.saved];
      save(); render();
      toast(on ? 'Đã bỏ lưu tài liệu' : 'Đã lưu vào danh sách của bạn', on ? 'bookmark_remove' : 'bookmark_added');
    },
    download: (el) => {
      const id = Number(el.dataset.id);
      const btn = el;
      btn.disabled = true;
      btn.innerHTML = ic('progress_activity') + 'Đang tải...';
      setTimeout(() => {
        S.downloaded = [{ id, at: new Date().toISOString() }, ...S.downloaded.filter((x) => x.id !== id)];
        save(); render();
        toast('Đã tải về · lưu vào SQLite để đọc offline', 'download_done');
      }, 900);
    },
    removeOffline: (el) => {
      S.downloaded = S.downloaded.filter((x) => x.id !== Number(el.dataset.id));
      save(); render(); toast('Đã xóa khỏi bộ nhớ máy', 'delete');
    },
    rate: (el) => {
      const id = Number(el.dataset.id);
      S.myRatings[id] = Number(el.dataset.s);
      save(); render(); toast(`Cảm ơn bạn đã đánh giá ${el.dataset.s}★`, 'star');
    },
    reply: (el) => { ui.replyTo = { id: Number(el.dataset.id), name: el.dataset.name }; render(); document.getElementById('commentText')?.focus(); },
    cancelReply: () => { ui.replyTo = null; render(); },
    report: (el) => reportSheet(Number(el.dataset.id)),
    radio: (el) => {
      el.parentElement.querySelectorAll('.radio').forEach((r) => { r.classList.remove('on'); r.querySelector('.ms').textContent = 'radio_button_unchecked'; });
      el.classList.add('on');
      el.querySelector('.ms').textContent = 'radio_button_checked';
    },
    filters: filterSheet,
    clearQ: () => { ui.search.q = ''; render(); },
    clearFilters: () => { Object.assign(ui.search, { truong: '', mon: '', loai: '' }); closeOverlay(); render(); },
    removeFilter: (el) => { ui.search[el.dataset.k] = ''; if (el.dataset.k === 'truong') ui.search.mon = ''; render(); },
    setTruong: (el) => { ui.search.truong = el.dataset.id; ui.search.mon = ''; render(); },
    sort: (el) => { ui.search.sort = el.dataset.sort; render(); },
    sortSearch: (el) => { ui.search.sort = el.dataset.sort; tab('search'); },
    filterType: (el) => { Object.assign(ui.search, { loai: el.dataset.id, q: '' }); tab('search'); },
    toggle: (el) => {
      const k = el.dataset.k;
      S.settings[k] = !S.settings[k];
      save(); el.classList.toggle('on', S.settings[k]);
    },
    notif: (el) => {
      const id = Number(el.dataset.id);
      if (!S.readNotifs.includes(id)) S.readNotifs.push(id);
      save();
      const n = notifications().find((x) => x.ma_thong_bao === id);
      if (n?.ma_tham_chieu && docById(n.ma_tham_chieu)) go('detail', { id: n.ma_tham_chieu });
      else if (n?.loai_thong_bao === 'upload') go('mydocs');
      else render();
    },
    readAll: () => { S.readNotifs = notifications().map((n) => n.ma_thong_bao); save(); render(); },
    pendingInfo: () => toast('Tài liệu đang chờ Moderator kiểm duyệt', 'hourglass_top'),
    clearCache: () => toast('Đã xóa 2.4 MB bộ nhớ đệm', 'cleaning_services'),
    logout: () => {
      overlay(`<div class="dialog">${ic('logout')}<h3>Đăng xuất?</h3><p>Bạn có thể đăng nhập lại nhanh bằng vân tay.</p>
        <div style="display:flex;gap:10px"><button class="btn ghost" style="flex:1" data-a="closeOverlay">Hủy</button><button class="btn" style="flex:1" data-a="confirmLogout">Đăng xuất</button></div></div>`, true);
    },
    closeOverlay,
    confirmLogout: () => { S.loggedIn = false; save(); closeOverlay(); ui.auth = { name: 'login' }; ui.stack = [{ name: 'home' }]; render(true); },
    authScreen: (el) => { ui.auth = { name: el.dataset.to }; render(true); },
    biometric: () => {
      const el = overlay(`<div class="dialog"><div class="fingerprint scan" id="fp">${ic('fingerprint')}</div><h3>Xác thực sinh trắc học</h3><p id="fpText">Đặt ngón tay lên cảm biến để truy cập Student Docs</p></div>`, true);
      setTimeout(() => {
        const fp = el.querySelector('#fp');
        if (!fp) return;
        fp.className = 'fingerprint ok';
        fp.innerHTML = ic('check_circle', 'fill');
        el.querySelector('#fpText').textContent = 'Xác thực thành công!';
        setTimeout(() => { closeOverlay(); login(); }, 700);
      }, 1300);
    },
    verified: () => login(),
  };

  function login() {
    S.loggedIn = true;
    save();
    ui.stack = [{ name: 'home' }];
    render(true);
    toast(`Chào mừng ${firstName(ME.ho_ten)} quay lại!`, 'waving_hand');
  }

  // ---------- Form ----------
  const forms = {
    login: (form) => {
      const btn = form.querySelector('#loginBtn');
      btn.disabled = true;
      btn.textContent = 'Đang xác thực...';
      setTimeout(login, 700);
    },
    register: (form) => {
      const v = Object.fromEntries(new FormData(form));
      const email = v.email.trim().toLowerCase();
      if (!/\.edu\.vn$/.test(email)) return toast('Email phải là email trường (.edu.vn)', 'error');
      ui.auth = { name: 'verify', params: { email } };
      render(true);
    },
    comment: (form) => {
      const input = form.querySelector('#commentText');
      const text = input.value.trim();
      if (!text) return;
      const id = Number(form.dataset.id);
      const c = {
        ma_binh_luan: ++S.seq, ma_tai_lieu: id, ma_nguoi_dung: ME.ma_nguoi_dung, ma_binh_luan_goc: ui.replyTo?.id || null,
        noi_dung: text, da_xoa: false, ngay_tao: new Date().toISOString(), ho_ten: ME.ho_ten,
        la_tac_gia: docById(id)?.ma_nguoi_dang === ME.ma_nguoi_dung, la_cua_toi: true,
      };
      (S.extraComments[id] ||= []).push(c);
      ui.replyTo = null;
      save(); render();
      toast('Đã đăng bình luận', 'chat');
    },
    report: (form) => {
      const id = Number(form.dataset.id);
      S.reported[id] = form.querySelector('.radio.on')?.dataset.v || 'Khác';
      save(); closeOverlay();
      toast('Đã gửi báo cáo. Moderator sẽ xem xét trong 24 giờ.', 'flag');
    },
    filters: (form) => {
      const v = Object.fromEntries(new FormData(form));
      Object.assign(ui.search, v);
      closeOverlay(); render();
    },
    feedback: (form) => {
      const v = Object.fromEntries(new FormData(form));
      S.feedback.unshift({ id: ++S.seq, loai: v.loai, tieu_de: v.tieu_de, mo_ta: v.mo_ta, trang_thai: 'pending', phan_hoi: null, ngay_tao: new Date().toISOString() });
      save(); render(true);
      toast('Đã gửi góp ý tới quản trị viên', 'send');
    },
    upload: (form) => {
      if (!ui.pendingFile) return toast('Vui lòng chọn file PDF', 'error');
      const v = Object.fromEntries(new FormData(form));
      const bar = form.querySelector('#upProgress');
      const btn = form.querySelector('#upBtn');
      bar.hidden = false;
      btn.disabled = true;
      btn.textContent = 'Đang tải lên...';
      let p = 0;
      const timer = setInterval(() => {
        p = Math.min(100, p + 9 + Math.random() * 14);
        bar.firstElementChild.style.width = p + '%';
        if (p < 100) return;
        clearInterval(timer);
        const mon = CAT.mon_hoc.find((m) => m.ma_muc === Number(v.mon));
        const loai = CAT.loai_tai_lieu.find((l) => l.ma_muc === Number(v.loai));
        const id = ++S.seq;
        S.uploads.unshift({
          ma_tai_lieu: id, tieu_de: v.tieu_de.trim(), trang_thai: 'pending', ten_mon_hoc: mon?.ten_muc, ten_loai: loai?.ten_muc,
          luot_xem: 0, luot_tai: 0, diem_danh_gia_tb: 0, dung_luong: ui.pendingFile.size, ngay_tao: new Date().toISOString(),
        });
        S.extraNotifs.unshift({ ma_thong_bao: id, loai_thong_bao: 'upload', tieu_de: 'Đã gửi tài liệu chờ duyệt', noi_dung: `"${v.tieu_de.trim()}" đang chờ Moderator kiểm duyệt.`, ma_tham_chieu: null, da_doc: false, ngay_tao: new Date().toISOString() });
        ui.pendingFile = null;
        save();
        ui.stack = [{ name: 'profile' }, { name: 'mydocs' }];
        render(true);
        toast('Tải lên thành công! Tài liệu đang chờ duyệt.', 'cloud_done');
      }, 160);
    },
  };

  $app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]');
    if (!el || !$app.contains(el)) return;
    e.stopPropagation();
    const fn = actions[el.dataset.a];
    if (fn) fn(el);
  });
  $app.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-form]');
    if (!form) return;
    e.preventDefault();
    forms[form.dataset.form]?.(form);
  });

  document.getElementById('resetDemo')?.addEventListener('click', () => {
    localStorage.removeItem(STORE);
    location.reload();
  });

  // Đồng hồ thanh trạng thái
  const clock = document.getElementById('clock');
  const tick = () => { clock.textContent = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }); };
  tick();
  setInterval(tick, 30000);

  // Màn hình chờ (splash_screen.dart)
  render(true);
  const splash = document.createElement('div');
  splash.className = 'splash';
  splash.innerHTML = `<div class="logo">${ic('menu_book', 'fill')}</div><h1>Student Docs</h1><p>EDUSHARE · FLUTTER</p><div class="loader"><i></i></div>`;
  $app.appendChild(splash);
  setTimeout(() => { splash.style.opacity = '0'; setTimeout(() => splash.remove(), 400); }, 1200);
})();
