// Ghi lại response thật của backend để làm dữ liệu cho bản Live Demo.
// Yêu cầu: backend đang chạy ở http://localhost:3000, đã nạp seed-demo.sql.
// Chạy: node demo/tools/record-fixtures.mjs [--no-actions]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const API = 'http://localhost:3000/api';
const OUT = path.join(root, 'web_admin', 'src', 'demo', 'fixtures.json');

const env = Object.fromEntries(
  fs.readFileSync(path.join(root, 'web_admin', '.env'), 'utf8')
    .split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
);

async function signIn(email, password) {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${env.VITE_FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  const j = await r.json();
  if (!j.idToken) throw new Error('Firebase sign-in failed: ' + JSON.stringify(j.error));
  return j.idToken;
}

const token = await signIn('admin@huit.edu.vn', 'AdminPassword@123');

async function call(method, url, body) {
  const r = await fetch(API + url, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  if (!r.ok) console.warn(`  ! ${method} ${url} -> ${r.status}`, typeof data === 'object' ? data.message : '');
  return data;
}

if (!process.argv.includes('--no-actions')) {
  console.log('Thực hiện thao tác quản trị thật để sinh nhật ký kiểm toán...');
  await call('POST', '/documents/admin/11/approve');
  await call('POST', '/documents/admin/12/approve');
  await call('POST', '/documents/admin/19/reject', { ly_do: 'File chụp mờ, không đọc được nội dung. Vui lòng tải lại bản scan rõ hơn.' });
  await call('PATCH', '/admin/users/13/status', { trang_thai_tai_khoan: 'active' });
  await call('PATCH', '/admin/users/13/status', { trang_thai_tai_khoan: 'locked' });
  await call('PATCH', '/admin/users/15/role', { vai_tro: 'moderator' });
  await call('PATCH', '/admin/users/15/role', { vai_tro: 'student' });
  await call('PATCH', '/feedback/admin/2', { trang_thai: 'processing', phan_hoi_admin: 'Cảm ơn bạn! Đội ngũ đang phát triển chế độ tối cho phiên bản tiếp theo.' });
  await call('PATCH', '/feedback/admin/5', { trang_thai: 'resolved', phan_hoi_admin: 'Đã ghi nhận, tính năng tải nhiều file sẽ có trong bản cập nhật tới.' });
  await call('POST', '/admin/notifications/broadcast', {
    tieu_de: 'Chào mừng học kỳ mới 2025-2026',
    noi_dung: 'StudentDocs đã cập nhật kho tài liệu cho học kỳ mới. Hãy chia sẻ tài liệu hữu ích cho các bạn cùng khóa nhé!',
    loai_thong_bao: 'system_broadcast',
    loai_tham_chieu: 'none',
  });
  await call('POST', '/admin/notifications/broadcast', {
    tieu_de: 'Bảo trì hệ thống',
    noi_dung: 'Hệ thống sẽ bảo trì từ 23:00 đến 23:30 thứ Bảy để nâng cấp máy chủ.',
    loai_thong_bao: 'system_broadcast',
    loai_tham_chieu: 'none',
    ma_truong: 1,
  });
}

console.log('Ghi lại dữ liệu...');
const fx = {};
const rec = async (key, url) => { fx[key] = await call('GET', url ?? key); };

await rec('/auth/me');
await rec('/auth/schools');
await rec('/notifications', '/notifications?page=1&limit=100');
await rec('/admin/stats/dashboard');
await rec('/admin/users', '/admin/users?page=1&limit=100');
await rec('/admin/audit-logs', '/admin/audit-logs?page=1&limit=100');
await rec('/admin/notifications/broadcast-history', '/admin/notifications/broadcast-history?limit=50');
await rec('/documents/admin/all');
await rec('/documents/admin/pending');
await rec('/feedback/admin');
await rec('/admin/schools');
for (const s of fx['/admin/schools'].items || fx['/admin/schools']) {
  await rec(`/admin/schools/${s.ma_truong}/departments`);
}
await rec('/social/admin/subjects');
await rec('/social/admin/doc-types');
await rec('/social/categories');
await rec('/social/admin/reports');

// Dữ liệu phía sinh viên (cho bản demo Mobile App)
await rec('/social/documents/search', '/social/documents/search?limit=50&sort=newest');
for (const d of fx['/social/documents/search'].items || []) {
  await rec(`/social/documents/${d.ma_tai_lieu}/comments`);
  await rec(`/social/documents/${d.ma_tai_lieu}/ratings/summary`);
}

fx._recordedAt = new Date().toISOString();
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(fx, null, 1));
console.log('Đã ghi', Object.keys(fx).length, 'endpoint vào', path.relative(root, OUT));
