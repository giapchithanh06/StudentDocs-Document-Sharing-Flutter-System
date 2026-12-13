// Tạo demo/mobile/data.js cho bản demo Mobile App từ dữ liệu đã ghi lại
// (web_admin/src/demo/fixtures.json). Chạy: node demo/tools/build-mobile-data.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const fx = JSON.parse(fs.readFileSync(path.join(root, 'web_admin', 'src', 'demo', 'fixtures.json'), 'utf8'));

const ME_ID = 3; // Nguyễn Thị Lan Anh - sinh viên HUIT
const allDocs = fx['/documents/admin/all'].items;
const owner = Object.fromEntries(allDocs.map((d) => [d.ma_tai_lieu, d.ma_nguoi_dang]));
const meUser = fx['/admin/users'].items.find((u) => u.ma_nguoi_dung === ME_ID);
const school = fx['/admin/schools'].items.find((s) => s.ma_truong === meUser.ma_truong);
const khoa = (fx[`/admin/schools/${meUser.ma_truong}/departments`].items || []).find((k) => k.ma_khoa === meUser.ma_khoa);

// Bỏ tài liệu đang bị báo cáo vi phạm (dùng để demo xử lý báo cáo ở Web Admin)
const reportedIds = new Set(fx['/social/admin/reports'].items.filter((r) => r.trang_thai === 'pending' && r.ma_tai_lieu && r.so_bao_cao_cung_doi_tuong > 1).map((r) => r.ma_tai_lieu));
const documents = fx['/social/documents/search'].items.filter((d) => !reportedIds.has(d.ma_tai_lieu)).map((d) => ({ ...d, ma_nguoi_dang: owner[d.ma_tai_lieu] }));
const comments = {};
const ratings = {};
for (const d of documents) {
  comments[d.ma_tai_lieu] = (fx[`/social/documents/${d.ma_tai_lieu}/comments`]?.items || []).map((c) => ({ ...c, la_cua_toi: c.ma_nguoi_dung === ME_ID }));
  ratings[d.ma_tai_lieu] = fx[`/social/documents/${d.ma_tai_lieu}/ratings/summary`];
}

const myDocuments = allDocs
  .filter((d) => d.ma_nguoi_dang === ME_ID)
  .map(({ ma_tai_lieu, tieu_de, trang_thai, ten_mon_hoc, ten_loai, luot_xem, luot_tai, diem_danh_gia_tb, dung_luong, ngay_tao }) =>
    ({ ma_tai_lieu, tieu_de, trang_thai, ten_mon_hoc, ten_loai, luot_xem, luot_tai, diem_danh_gia_tb, dung_luong, ngay_tao }));

const broadcasts = fx['/notifications'].items.filter((n) => n.loai_thong_bao === 'system_broadcast');
const notifications = [
  { ma_thong_bao: 1, loai_thong_bao: 'new_comment', tieu_de: 'Bình luận mới', noi_dung: 'Võ Ngọc Hân đã bình luận về "Slide Lập trình di động - Flutter cơ bản đến nâng cao".', ma_tham_chieu: 1, da_doc: false, ngay_tao: comments[1]?.[2]?.ngay_tao || fx._recordedAt },
  ...broadcasts.map((b, i) => ({ ma_thong_bao: 10 + i, loai_thong_bao: 'system_broadcast', tieu_de: b.tieu_de, noi_dung: b.noi_dung, ma_tham_chieu: null, da_doc: i > 0, ngay_tao: b.ngay_tao })),
  { ma_thong_bao: 2, loai_thong_bao: 'approved', tieu_de: 'Tài liệu đã được duyệt', noi_dung: 'Tài liệu "Slide Công nghệ phần mềm - Agile, Scrum và UML" đã được duyệt và hiển thị công khai.', ma_tham_chieu: 6, da_doc: true, ngay_tao: allDocs.find((d) => d.ma_tai_lieu === 6)?.ngay_tao },
  { ma_thong_bao: 3, loai_thong_bao: 'new_rating', tieu_de: 'Đánh giá mới', noi_dung: 'Tài liệu "Slide Lập trình di động - Flutter cơ bản đến nâng cao" vừa nhận đánh giá 5★.', ma_tham_chieu: 1, da_doc: true, ngay_tao: allDocs.find((d) => d.ma_tai_lieu === 1)?.ngay_tao },
].sort((a, b) => String(b.ngay_tao).localeCompare(String(a.ngay_tao)));

const data = {
  recordedAt: fx._recordedAt,
  me: {
    ma_nguoi_dung: ME_ID,
    ho_ten: meUser.ho_ten,
    email: meUser.email,
    vai_tro: meUser.vai_tro,
    nam_hoc: meUser.nam_hoc,
    ten_truong: school?.ten_truong,
    ma_code_truong: school?.ma_code,
    ten_khoa: khoa?.ten_khoa,
  },
  categories: fx['/social/categories'],
  documents,
  comments,
  ratings,
  myDocuments,
  notifications,
};

const out = path.join(root, 'demo', 'mobile', 'data.js');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, '// Tự động tạo bởi demo/tools/build-mobile-data.mjs - dữ liệu mẫu cho Live Demo\nwindow.DEMO_DATA = ' + JSON.stringify(data) + ';\n');
console.log('Đã ghi', path.relative(root, out), `(${documents.length} tài liệu)`);
