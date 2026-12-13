// Bản demo (GitHub Pages): axios adapter trả dữ liệu mẫu thay cho backend.
// Dữ liệu được ghi lại từ backend thật (demo/tools/record-fixtures.mjs),
// các thao tác thêm/sửa/xóa chỉ lưu trong sessionStorage của trình duyệt.
import raw from './fixtures.json';
import { getDemoEmail } from './firebaseMock';

const STORE_KEY = 'studentdocs_demo_db_v1';
const ADMIN_ID = 1;

// ---------- Dịch ngày tháng để dữ liệu luôn "mới" ----------
const shiftMs = Date.now() - new Date(raw._recordedAt).getTime();
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
const MONTH_RE = /^\d{4}-\d{2}$/;
const monthShift = Math.round(shiftMs / (30.44 * 24 * 3600 * 1000));

function shiftDates(value) {
  if (Array.isArray(value)) return value.map(shiftDates);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === 'month_label' && typeof v === 'string' && MONTH_RE.test(v)) {
        const [y, m] = v.split('-').map(Number);
        const d = new Date(Date.UTC(y, m - 1 + monthShift, 1));
        out[k] = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      } else {
        out[k] = shiftDates(v);
      }
    }
    return out;
  }
  if (typeof value === 'string' && ISO_RE.test(value)) {
    return new Date(new Date(value).getTime() + shiftMs).toISOString();
  }
  return value;
}

function freshDb() {
  const fx = shiftDates(raw);
  return {
    me: fx['/auth/me'].user,
    stats: fx['/admin/stats/dashboard'],
    users: fx['/admin/users'].items,
    audit: fx['/admin/audit-logs'].items,
    broadcasts: fx['/admin/notifications/broadcast-history'].items,
    notifications: fx['/notifications'].items,
    docs: fx['/documents/admin/all'].items,
    feedback: fx['/feedback/admin'].items,
    schools: fx['/admin/schools'].items,
    authSchools: fx['/auth/schools'].items,
    departments: Object.fromEntries(
      Object.entries(fx)
        .filter(([k]) => /^\/admin\/schools\/\d+\/departments$/.test(k))
        .map(([k, v]) => [k.split('/')[3], v.items])
    ),
    subjects: fx['/social/admin/subjects'].items,
    docTypes: fx['/social/admin/doc-types'].items,
    categories: fx['/social/categories'],
    reports: fx['/social/admin/reports'].items,
    reportThreshold: fx['/social/admin/reports'].nguong_an || 3,
    seq: 1000,
  };
}

let db;
try {
  db = JSON.parse(sessionStorage.getItem(STORE_KEY)) || freshDb();
} catch {
  db = freshDb();
}
const save = () => sessionStorage.setItem(STORE_KEY, JSON.stringify(db));
export function resetDemoData() {
  sessionStorage.removeItem(STORE_KEY);
}

// ---------- Tiện ích ----------
const nowIso = () => new Date().toISOString();
const nextId = () => ++db.seq;
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const contains = (hay, needle) => norm(hay).includes(norm(needle));

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function currentUser() {
  // Không trả 401 trong bản demo: api.js sẽ chuyển về "/login" (sai đường dẫn trên GitHub Pages).
  const email = getDemoEmail();
  if (!email || email === db.me.email) return db.me;
  const found = db.users.find((u) => u.email.toLowerCase() === email);
  if (found) return found;
  if (email.includes('moderator') || email.includes('mod')) {
    return db.users.find((u) => u.vai_tro === 'moderator') || db.me;
  }
  return db.me;
}

function addAudit(hanh_dong, loai_thuc_the, ma_thuc_the, chi_tiet) {
  const me = currentUser();
  const entry = {
    ma_nhat_ky: nextId(),
    ma_nguoi_thuc_hien: me.ma_nguoi_dung,
    hanh_dong,
    loai_thuc_the,
    ma_thuc_the,
    chi_tiet,
    ip_address: 'demo',
    ngay_tao: nowIso(),
    email_nguoi_thuc_hien: me.email,
    ho_ten_nguoi_thuc_hien: me.ho_ten,
    vai_tro_nguoi_thuc_hien: me.vai_tro,
  };
  db.audit.unshift(entry);
  return entry;
}

function paginate(list, params, defLimit = 20) {
  const page = Math.max(Number(params.page) || 1, 1);
  const limit = Math.min(Math.max(Number(params.limit) || defLimit, 1), 100);
  const start = (page - 1) * limit;
  return {
    items: list.slice(start, start + limit),
    page,
    limit,
    total: list.length,
    total_pages: Math.max(Math.ceil(list.length / limit), 1),
  };
}

function findDoc(id) {
  const doc = db.docs.find((d) => d.ma_tai_lieu === Number(id));
  if (!doc) throw new HttpError(404, 'Không tìm thấy tài liệu');
  return doc;
}

function computeStats() {
  const s = db.stats;
  const live = db.docs.filter((d) => !d.da_xoa);
  const count = (arr, fn) => arr.filter(fn).length;
  Object.assign(s.summary, {
    total_users: db.users.length,
    active_users: count(db.users, (u) => u.trang_thai_tai_khoan === 'active'),
    locked_users: count(db.users, (u) => u.trang_thai_tai_khoan === 'locked'),
    student_users: count(db.users, (u) => u.vai_tro === 'student'),
    moderator_users: count(db.users, (u) => u.vai_tro === 'moderator'),
    admin_users: count(db.users, (u) => u.vai_tro === 'admin'),
    total_schools: db.schools.length,
    total_documents: live.length,
    deleted_documents: count(db.docs, (d) => d.da_xoa),
    approved_documents: count(live, (d) => d.trang_thai === 'approved'),
    pending_documents: count(live, (d) => d.trang_thai === 'pending'),
    rejected_documents: count(live, (d) => d.trang_thai === 'rejected'),
    hidden_documents: count(live, (d) => d.trang_thai === 'hidden'),
    pending_reports: count(db.reports, (r) => r.trang_thai === 'pending'),
    total_reports: db.reports.length,
    pending_feedback: count(db.feedback, (f) => f.trang_thai === 'pending'),
    processing_feedback: count(db.feedback, (f) => f.trang_thai === 'processing'),
    open_feedback: count(db.feedback, (f) => ['pending', 'processing'].includes(f.trang_thai)),
    total_feedback: db.feedback.length,
    total_audit_logs: db.audit.length,
  });
  s.recent_audit_logs = db.audit.slice(0, 5);
  return s;
}

function auditCsv() {
  const head = 'ma_nhat_ky,ngay_tao,hanh_dong,loai_thuc_the,ma_thuc_the,nguoi_thuc_hien,chi_tiet';
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = db.audit.map((a) =>
    [a.ma_nhat_ky, a.ngay_tao, a.hanh_dong, a.loai_thuc_the, a.ma_thuc_the, a.email_nguoi_thuc_hien, a.chi_tiet].map(esc).join(',')
  );
  return new Blob(['﻿' + [head, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
}

async function samplePdf() {
  // File PDF mẫu dùng chung, nằm ở demo/demo-sample.pdf
  const res = await fetch(new URL('../demo-sample.pdf', document.baseURI));
  return res.blob();
}

// ---------- Định tuyến ----------
const routes = [];
const on = (method, pattern, handler) => {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
  routes.push({ method, re, keys, handler });
};

// Auth & thông báo
on('get', '/auth/me', () => ({ user: currentUser() }));
on('get', '/auth/schools', () => ({ items: db.authSchools }));
on('get', '/notifications/unread-count', () => ({ unread_count: db.notifications.filter((n) => !n.da_doc).length }));
on('get', '/notifications', ({ params }) => ({
  ...paginate(db.notifications, params),
  unread_count: db.notifications.filter((n) => !n.da_doc).length,
}));
on('patch', '/notifications/read-all', () => {
  db.notifications.forEach((n) => { n.da_doc = true; });
  return { message: 'Đã đánh dấu tất cả là đã đọc', unread_count: 0 };
});
on('patch', '/notifications/:id/read', ({ id }) => {
  const n = db.notifications.find((x) => x.ma_thong_bao === Number(id));
  if (n) n.da_doc = true;
  return { unread_count: db.notifications.filter((x) => !x.da_doc).length };
});

// Dashboard & người dùng
on('get', '/admin/stats/dashboard', () => computeStats());
on('get', '/admin/users', ({ params }) => {
  const q = params.q || params.search || '';
  const list = db.users.filter((u) =>
    (!q || contains(`${u.email} ${u.ho_ten || ''}`, q)) &&
    (!params.role || u.vai_tro === params.role) &&
    (!params.status || u.trang_thai_tai_khoan === params.status)
  );
  return paginate(list, params);
});
on('patch', '/admin/users/:id/status', ({ id, body }) => {
  const u = db.users.find((x) => x.ma_nguoi_dung === Number(id));
  if (!u) throw new HttpError(404, 'Không tìm thấy người dùng');
  if (u.vai_tro === 'admin') throw new HttpError(400, 'Không thể khóa tài khoản quản trị viên');
  u.trang_thai_tai_khoan = body.trang_thai_tai_khoan;
  const locked = u.trang_thai_tai_khoan === 'locked';
  addAudit(locked ? 'LOCK_USER' : 'UNLOCK_USER', 'nguoi_dung', u.ma_nguoi_dung,
    `${locked ? 'Khóa' : 'Mở khóa'} tài khoản ${u.email}${body.ly_do ? `. Lý do: ${body.ly_do}` : ''}`);
  return { message: locked ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản', user: u };
});
on('patch', '/admin/users/:id/role', ({ id, body }) => {
  const u = db.users.find((x) => x.ma_nguoi_dung === Number(id));
  if (!u) throw new HttpError(404, 'Không tìm thấy người dùng');
  if (u.vai_tro === 'admin') throw new HttpError(400, 'Không thể đổi vai trò quản trị viên');
  u.vai_tro = body.vai_tro;
  const grant = u.vai_tro === 'moderator';
  addAudit(grant ? 'GRANT_MODERATOR' : 'REVOKE_MODERATOR', 'nguoi_dung', u.ma_nguoi_dung,
    `${grant ? 'Cấp quyền Moderator cho' : 'Thu hồi quyền Moderator của'} ${u.email}`);
  return { message: 'Đã cập nhật vai trò', user: u };
});

// Nhật ký kiểm toán
const filterAudit = (p) => db.audit.filter((a) =>
  (!p.action || a.hanh_dong === p.action) &&
  (!p.entity || a.loai_thuc_the === p.entity) &&
  (!p.search || contains(`${a.chi_tiet} ${a.email_nguoi_thuc_hien} ${a.ho_ten_nguoi_thuc_hien}`, p.search)) &&
  (!p.fromDate || a.ngay_tao.slice(0, 10) >= p.fromDate) &&
  (!p.toDate || a.ngay_tao.slice(0, 10) <= p.toDate)
);
on('get', '/admin/audit-logs/export', () => auditCsv());
on('get', '/admin/audit-logs', ({ params }) => paginate(filterAudit(params), params, 30));

// Thông báo hệ thống
on('get', '/admin/notifications/broadcast-history', ({ params }) => ({ items: db.broadcasts.slice(0, Number(params.limit) || 15) }));
on('post', '/admin/notifications/broadcast', ({ body }) => {
  const school = db.schools.find((s) => s.ma_truong === Number(body.ma_truong));
  const receivers = db.users.filter((u) => u.trang_thai_tai_khoan === 'active' && u.ma_nguoi_dung !== ADMIN_ID && (!school || u.ma_truong === school.ma_truong)).length;
  const chiTiet = `Phát thông báo "${body.tieu_de}" tới ${receivers} người dùng (${school ? school.ten_truong : 'Toàn hệ thống'})`;
  const log = addAudit('SEND_GLOBAL_NOTIFICATION', 'thong_bao', school?.ma_truong ?? null, chiTiet);
  db.broadcasts.unshift({ ma_nhat_ky: log.ma_nhat_ky, hanh_dong: log.hanh_dong, chi_tiet: chiTiet, ngay_tao: log.ngay_tao, ho_ten_admin: log.ho_ten_nguoi_thuc_hien, email_admin: log.email_nguoi_thuc_hien });
  return { message: `Đã gửi thông báo tới ${receivers} người dùng (bản demo, không gửi thật)`, so_nguoi_nhan: receivers };
});

// Tài liệu
on('get', '/documents/admin/all', () => ({ items: db.docs.filter((d) => !d.da_xoa) }));
on('get', '/documents/admin/pending', () => ({ items: db.docs.filter((d) => d.trang_thai === 'pending' && !d.da_xoa) }));
on('get', '/documents/:id/preview', () => samplePdf());
on('post', '/documents/admin/:id/approve', ({ id }) => {
  const d = findDoc(id);
  d.trang_thai = 'approved';
  d.ngay_cap_nhat = nowIso();
  addAudit('APPROVE_DOCUMENT', 'tai_lieu', d.ma_tai_lieu, `Duyệt tài liệu "${d.tieu_de}"`);
  return { message: `Đã duyệt tài liệu "${d.tieu_de}"` };
});
on('post', '/documents/admin/:id/reject', ({ id, body }) => {
  const d = findDoc(id);
  d.trang_thai = 'rejected';
  d.ngay_cap_nhat = nowIso();
  addAudit('REJECT_DOCUMENT', 'tai_lieu', d.ma_tai_lieu, `Từ chối tài liệu "${d.tieu_de}". Lý do: ${body.ly_do || ''}`);
  return { message: `Đã từ chối tài liệu "${d.tieu_de}"` };
});
on('patch', '/documents/admin/:id/hide', ({ id }) => {
  const d = findDoc(id);
  d.trang_thai = 'hidden';
  addAudit('HIDE_DOCUMENT', 'tai_lieu', d.ma_tai_lieu, `Ẩn tài liệu "${d.tieu_de}"`);
  return { message: 'Đã ẩn tài liệu' };
});
on('patch', '/documents/admin/:id/restore', ({ id }) => {
  const d = findDoc(id);
  d.trang_thai = 'approved';
  d.da_xoa = false;
  addAudit('RESTORE_DOCUMENT', 'tai_lieu', d.ma_tai_lieu, `Khôi phục tài liệu "${d.tieu_de}"`);
  return { message: 'Đã khôi phục tài liệu' };
});
on('delete', '/documents/admin/:id', ({ id }) => {
  const d = findDoc(id);
  d.da_xoa = true;
  addAudit('DELETE_DOCUMENT', 'tai_lieu', d.ma_tai_lieu, `Xóa mềm tài liệu "${d.tieu_de}"`);
  return { message: 'Đã xóa tài liệu' };
});

// Góp ý
const feedbackStats = () => {
  const c = (s) => db.feedback.filter((f) => f.trang_thai === s).length;
  return { total: db.feedback.length, pending: c('pending'), processing: c('processing'), resolved: c('resolved'), closed: c('closed') };
};
on('get', '/feedback/admin', ({ params }) => ({
  items: db.feedback.filter((f) =>
    (!params.status || f.trang_thai === params.status) &&
    (!params.search || contains(`${f.tieu_de} ${f.mo_ta} ${f.email_nguoi_gui} ${f.ho_ten_nguoi_gui}`, params.search))
  ),
  stats: feedbackStats(),
}));
on('patch', '/feedback/admin/:id', ({ id, body }) => {
  const f = db.feedback.find((x) => x.ma_gop_y === Number(id));
  if (!f) throw new HttpError(404, 'Không tìm thấy góp ý');
  const me = currentUser();
  Object.assign(f, { trang_thai: body.trang_thai, phan_hoi_admin: body.phan_hoi_admin, ngay_xu_ly: nowIso(), ngay_cap_nhat: nowIso(), ma_nguoi_phan_hoi: me.ma_nguoi_dung, ten_nguoi_phan_hoi: me.ho_ten });
  addAudit('RESOLVE_FEEDBACK', 'gop_y', f.ma_gop_y, `Cập nhật trạng thái góp ý #${f.ma_gop_y} sang ${f.trang_thai}.${body.phan_hoi_admin ? ` Phản hồi: ${body.phan_hoi_admin}` : ''}`);
  return { message: 'Đã cập nhật góp ý', item: f };
});

// Trường & khoa
on('get', '/admin/schools', () => ({ items: db.schools }));
on('post', '/admin/schools', ({ body }) => {
  const s = { ma_truong: nextId(), ...body, ngay_tao: nowIso(), so_khoa: 0, so_nguoi_dung: 0 };
  db.schools.push(s);
  db.departments[s.ma_truong] = [];
  addAudit('CREATE_SCHOOL', 'truong_hoc', s.ma_truong, `Thêm trường ${s.ten_truong} (${s.mien_email_edu})`);
  return { message: 'Đã thêm trường', item: s };
});
on('put', '/admin/schools/:id', ({ id, body }) => {
  const s = db.schools.find((x) => x.ma_truong === Number(id));
  if (!s) throw new HttpError(404, 'Không tìm thấy trường');
  Object.assign(s, body);
  addAudit('UPDATE_SCHOOL', 'truong_hoc', s.ma_truong, `Cập nhật trường ${s.ten_truong}`);
  return { message: 'Đã cập nhật trường', item: s };
});
on('get', '/admin/schools/:id/departments', ({ id }) => ({ items: db.departments[id] || [] }));
on('get', '/admin/schools/:id/khoas', ({ id }) => ({ items: db.departments[id] || [] }));
const createKhoa = ({ id, body }) => {
  const k = { ma_khoa: nextId(), ma_truong: Number(id), ten_khoa: body.ten_khoa, ngay_tao: nowIso() };
  (db.departments[id] ||= []).push(k);
  const s = db.schools.find((x) => x.ma_truong === Number(id));
  if (s) s.so_khoa = (s.so_khoa || 0) + 1;
  addAudit('CREATE_DEPARTMENT', 'khoa', k.ma_khoa, `Thêm khoa ${k.ten_khoa}`);
  return { message: 'Đã thêm khoa', item: k };
};
on('post', '/admin/schools/:id/departments', createKhoa);
on('post', '/admin/schools/:id/khoas', createKhoa);
const findKhoa = (id) => {
  for (const [schoolId, list] of Object.entries(db.departments)) {
    const idx = list.findIndex((k) => k.ma_khoa === Number(id));
    if (idx >= 0) return { list, idx, schoolId };
  }
  throw new HttpError(404, 'Không tìm thấy khoa');
};
const updateKhoa = ({ id, body }) => {
  const { list, idx } = findKhoa(id);
  list[idx].ten_khoa = body.ten_khoa;
  addAudit('UPDATE_DEPARTMENT', 'khoa', Number(id), `Cập nhật khoa ${body.ten_khoa}`);
  return { message: 'Đã cập nhật khoa' };
};
on('put', '/admin/schools/departments/:id', updateKhoa);
on('put', '/admin/schools/khoas/:id', updateKhoa);
const deleteKhoa = ({ id }) => {
  const { list, idx, schoolId } = findKhoa(id);
  const [k] = list.splice(idx, 1);
  const s = db.schools.find((x) => x.ma_truong === Number(schoolId));
  if (s) s.so_khoa = Math.max((s.so_khoa || 1) - 1, 0);
  addAudit('DELETE_DEPARTMENT', 'khoa', k.ma_khoa, `Xóa khoa ${k.ten_khoa}`);
  return { message: 'Đã xóa khoa' };
};
on('delete', '/admin/schools/departments/:id', deleteKhoa);
on('delete', '/admin/schools/khoas/:id', deleteKhoa);

// Danh mục
on('get', '/social/categories', () => db.categories);
on('get', '/social/admin/subjects', () => ({ items: db.subjects }));
on('post', '/social/admin/subjects', ({ body }) => {
  const school = db.schools.find((s) => s.ma_truong === Number(body.ma_truong));
  const m = { ma_mon_hoc: nextId(), ...body, ngay_tao: nowIso(), ten_truong: school?.ten_truong || '', so_tai_lieu: 0 };
  db.subjects.unshift(m);
  addAudit('CREATE_SUBJECT', 'mon_hoc', m.ma_mon_hoc, `Thêm môn học ${m.ten_mon}${m.ma_code_mon ? ` (${m.ma_code_mon})` : ''}`);
  return { message: 'Đã thêm môn học', item: m };
});
on('put', '/social/admin/subjects/:id', ({ id, body }) => {
  const m = db.subjects.find((x) => x.ma_mon_hoc === Number(id));
  if (!m) throw new HttpError(404, 'Không tìm thấy môn học');
  const school = db.schools.find((s) => s.ma_truong === Number(body.ma_truong));
  Object.assign(m, body, { ten_truong: school?.ten_truong || m.ten_truong });
  addAudit('UPDATE_SUBJECT', 'mon_hoc', m.ma_mon_hoc, `Cập nhật môn học ${m.ten_mon}`);
  return { message: 'Đã cập nhật môn học' };
});
on('delete', '/social/admin/subjects/:id', ({ id }) => {
  const idx = db.subjects.findIndex((x) => x.ma_mon_hoc === Number(id));
  if (idx < 0) throw new HttpError(404, 'Không tìm thấy môn học');
  if (db.subjects[idx].so_tai_lieu > 0) throw new HttpError(409, 'Môn học đang có tài liệu, không thể xóa');
  const [m] = db.subjects.splice(idx, 1);
  addAudit('DELETE_SUBJECT', 'mon_hoc', m.ma_mon_hoc, `Xóa môn học ${m.ten_mon}`);
  return { message: 'Đã xóa môn học' };
});
on('get', '/social/admin/doc-types', () => ({ items: db.docTypes }));
on('post', '/social/admin/doc-types', ({ body }) => {
  const t = { ma_loai: nextId(), dang_su_dung: true, ...body, ngay_tao: nowIso(), so_tai_lieu: 0 };
  db.docTypes.unshift(t);
  addAudit('CREATE_DOC_TYPE', 'loai_tai_lieu', t.ma_loai, `Thêm loại tài liệu ${t.ten_loai}`);
  return { message: 'Đã thêm loại tài liệu', item: t };
});
on('put', '/social/admin/doc-types/:id', ({ id, body }) => {
  const t = db.docTypes.find((x) => x.ma_loai === Number(id));
  if (!t) throw new HttpError(404, 'Không tìm thấy loại tài liệu');
  Object.assign(t, body);
  addAudit('UPDATE_DOC_TYPE', 'loai_tai_lieu', t.ma_loai, `Cập nhật loại tài liệu ${t.ten_loai}`);
  return { message: 'Đã cập nhật loại tài liệu' };
});
on('delete', '/social/admin/doc-types/:id', ({ id }) => {
  const idx = db.docTypes.findIndex((x) => x.ma_loai === Number(id));
  if (idx < 0) throw new HttpError(404, 'Không tìm thấy loại tài liệu');
  const t = db.docTypes[idx];
  if (t.so_tai_lieu > 0) {
    t.dang_su_dung = false;
    return { message: `Loại "${t.ten_loai}" đang có tài liệu nên đã chuyển sang ngừng sử dụng` };
  }
  db.docTypes.splice(idx, 1);
  addAudit('DELETE_DOC_TYPE', 'loai_tai_lieu', t.ma_loai, `Xóa loại tài liệu ${t.ten_loai}`);
  return { message: `Đã xóa loại "${t.ten_loai}"` };
});

// Báo cáo vi phạm
const reportStats = () => ({
  cho_xu_ly: db.reports.filter((r) => r.trang_thai === 'pending').length,
  da_xu_ly: db.reports.filter((r) => r.trang_thai === 'resolved').length,
  tai_lieu_dang_an: db.docs.filter((d) => d.trang_thai === 'hidden' && !d.da_xoa).length,
});
on('get', '/social/admin/reports', ({ params }) => ({
  items: db.reports.filter((r) =>
    (!params.trang_thai || r.trang_thai === params.trang_thai) &&
    (!params.loai || r.loai_doi_tuong === params.loai)
  ),
  stats: reportStats(),
  nguong_an: db.reportThreshold,
}));
on('post', '/social/admin/reports/:id/resolve', ({ id, body }) => {
  const report = db.reports.find((r) => r.ma_bao_cao === Number(id));
  if (!report) throw new HttpError(404, 'Không tìm thấy báo cáo');
  const me = currentUser();
  const sameTarget = (r) => r.trang_thai === 'pending' && r.loai_doi_tuong === report.loai_doi_tuong &&
    (report.loai_doi_tuong === 'tai_lieu' ? r.ma_tai_lieu === report.ma_tai_lieu : r.ma_binh_luan === report.ma_binh_luan);
  const result = { keep: 'Giữ nguyên nội dung', hide: 'Đã ẩn nội dung', delete: 'Đã xóa nội dung' }[body.hanh_dong];
  const closed = db.reports.filter(sameTarget);
  closed.forEach((r) => Object.assign(r, { trang_thai: 'resolved', ket_qua_xu_ly: result, ma_nguoi_xu_ly: me.ma_nguoi_dung, ten_nguoi_xu_ly: me.ho_ten, ngay_xu_ly: nowIso() }));
  if (report.loai_doi_tuong === 'tai_lieu' && body.hanh_dong !== 'keep') {
    const d = db.docs.find((x) => x.ma_tai_lieu === report.ma_tai_lieu);
    if (d) {
      if (body.hanh_dong === 'hide') d.trang_thai = 'hidden';
      else d.da_xoa = true;
    }
    db.reports.filter((r) => r.ma_tai_lieu === report.ma_tai_lieu).forEach((r) => {
      if (body.hanh_dong === 'hide') r.trang_thai_tai_lieu = 'hidden';
      else r.tai_lieu_da_xoa = true;
    });
  }
  if (report.loai_doi_tuong === 'binh_luan' && body.hanh_dong === 'delete') {
    db.reports.filter((r) => r.ma_binh_luan === report.ma_binh_luan).forEach((r) => { r.binh_luan_da_xoa = true; });
  }
  addAudit(body.hanh_dong === 'hide' ? 'HIDE_DOCUMENT' : body.hanh_dong === 'delete' ? 'DELETE_DOCUMENT' : 'RESOLVE_REPORT',
    report.loai_doi_tuong, report.ma_tai_lieu || report.ma_binh_luan,
    `Xử lý báo cáo #${report.ma_bao_cao}: ${result}${body.ghi_chu ? `. Ghi chú: ${body.ghi_chu}` : ''}`);
  return { message: result, so_bao_cao_da_dong: closed.length };
});

// ---------- Adapter ----------
function parseUrl(config) {
  const base = (config.baseURL || '').replace(/\/$/, '');
  let url = config.url || '';
  if (url.startsWith(base)) url = url.slice(base.length);
  const [pathPart, query] = url.split('?');
  const params = { ...Object.fromEntries(new URLSearchParams(query || '')), ...(config.params || {}) };
  Object.keys(params).forEach((k) => params[k] === undefined && delete params[k]);
  return { path: '/' + pathPart.replace(/^\/+/, '').replace(/\/+$/, ''), params };
}

export default async function demoAdapter(config) {
  const method = (config.method || 'get').toLowerCase();
  const { path, params } = parseUrl(config);
  let body = config.data;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { /* giữ nguyên */ }
  }
  body = body || {};

  await new Promise((r) => setTimeout(r, 120 + Math.random() * 180));

  const respond = (status, data) => {
    const response = { data, status, statusText: String(status), headers: {}, config, request: {} };
    if (status >= 400) {
      const err = new Error(data?.message || `Request failed with status ${status}`);
      err.response = response;
      err.config = config;
      err.isAxiosError = true;
      throw err;
    }
    return response;
  };

  const route = routes.find((r) => r.method === method && r.re.test(path));
  if (!route) {
    return respond(404, { message: `Bản demo chưa hỗ trợ ${method.toUpperCase()} ${path}` });
  }
  const match = path.match(route.re);
  const args = { params, body };
  route.keys.forEach((k, i) => { args[k] = decodeURIComponent(match[i + 1]); });

  try {
    const data = await route.handler(args);
    if (method !== 'get') save();
    return respond(200, data);
  } catch (e) {
    if (e instanceof HttpError) return respond(e.status, { message: e.message });
    throw e;
  }
}
