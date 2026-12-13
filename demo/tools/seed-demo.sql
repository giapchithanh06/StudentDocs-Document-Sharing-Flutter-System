-- ============================================================
-- seed-demo.sql — Dữ liệu mẫu cho bản Live Demo (GitHub Pages)
-- Chạy SAU DuLieuSV.sql, social-tables.sql, nhiem_vu_d_tables.sql, social-extra.sql
-- Toàn bộ người dùng, tài liệu, bình luận... là dữ liệu giả lập.
-- ============================================================
USE StudentDocs;
GO
SET NOCOUNT ON;
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

-- ---------- Trường & Khoa ----------
INSERT INTO TRUONG_HOC (ten_truong, ma_code, mien_email_edu, ngay_tao) VALUES
(N'Trường Đại học Khoa học Tự nhiên - ĐHQG TP.HCM', 'HCMUS', 'hcmus.edu.vn', DATEADD(DAY, -170, SYSUTCDATETIME())),
(N'Trường Đại học Sư phạm Kỹ thuật TP.HCM', 'HCMUTE', 'hcmute.edu.vn', DATEADD(DAY, -150, SYSUTCDATETIME()));

INSERT INTO KHOA (ma_truong, ten_khoa) VALUES
(1, N'Quản trị kinh doanh'),
(2, N'Công nghệ thông tin'), (2, N'Toán - Tin học'),
(3, N'Công nghệ thông tin'), (3, N'Điện - Điện tử');

-- ---------- Người dùng (2 = moderator, còn lại sinh viên) ----------
-- Các tài khoản này chỉ có trong dữ liệu demo, không tồn tại trên Firebase.
INSERT INTO NGUOI_DUNG (uid_firebase, email, ho_ten, vai_tro, trang_thai_tai_khoan, trang_thai_xac_thuc, ma_truong, ma_khoa, nam_hoc, ngay_xac_thuc_email, ngay_tao, ngay_cap_nhat) VALUES
('demo-uid-02', 'moderator@huit.edu.vn',      N'Trần Minh Khoa',     'moderator', 'active', 'verified',   1, 1, '2022-2026', DATEADD(DAY,-160,SYSUTCDATETIME()), DATEADD(DAY,-160,SYSUTCDATETIME()), SYSUTCDATETIME()),
('demo-uid-03', '2001220145@huit.edu.vn',     N'Nguyễn Thị Lan Anh', 'student',   'active', 'verified',   1, 2, '2022-2026', DATEADD(DAY,-150,SYSUTCDATETIME()), DATEADD(DAY,-150,SYSUTCDATETIME()), SYSUTCDATETIME()),
('demo-uid-04', '2001221033@huit.edu.vn',     N'Lê Hoàng Phúc',      'student',   'active', 'verified',   1, 1, '2022-2026', DATEADD(DAY,-140,SYSUTCDATETIME()), DATEADD(DAY,-140,SYSUTCDATETIME()), SYSUTCDATETIME()),
('demo-uid-05', '2001230288@huit.edu.vn',     N'Phạm Gia Bảo',       'student',   'active', 'verified',   1, 3, '2023-2027', DATEADD(DAY,-130,SYSUTCDATETIME()), DATEADD(DAY,-130,SYSUTCDATETIME()), SYSUTCDATETIME()),
('demo-uid-06', '2001220871@huit.edu.vn',     N'Võ Ngọc Hân',        'student',   'active', 'verified',   1, 2, '2022-2026', DATEADD(DAY,-120,SYSUTCDATETIME()), DATEADD(DAY,-120,SYSUTCDATETIME()), SYSUTCDATETIME()),
('demo-uid-07', '2001231502@huit.edu.vn',     N'Đặng Quốc Huy',      'student',   'active', 'verified',   1, 4, '2023-2027', DATEADD(DAY,-110,SYSUTCDATETIME()), DATEADD(DAY,-110,SYSUTCDATETIME()), SYSUTCDATETIME()),
('demo-uid-08', '2001240019@huit.edu.vn',     N'Bùi Thanh Tâm',      'student',   'active', 'unverified', 1, 1, '2024-2028', NULL,                               DATEADD(DAY,-20,SYSUTCDATETIME()),  SYSUTCDATETIME()),
('demo-uid-09', '21120345@hcmus.edu.vn',      N'Hồ Minh Trí',        'student',   'active', 'verified',   2, 5, '2021-2025', DATEADD(DAY,-100,SYSUTCDATETIME()), DATEADD(DAY,-100,SYSUTCDATETIME()), SYSUTCDATETIME()),
('demo-uid-10', '22120118@hcmus.edu.vn',      N'Trương Mỹ Linh',     'student',   'active', 'verified',   2, 6, '2022-2026', DATEADD(DAY,-90,SYSUTCDATETIME()),  DATEADD(DAY,-90,SYSUTCDATETIME()),  SYSUTCDATETIME()),
('demo-uid-11', 'moderator@hcmus.edu.vn',     N'Ngô Đức Thịnh',      'moderator', 'active', 'verified',   2, 5, '2021-2025', DATEADD(DAY,-95,SYSUTCDATETIME()),  DATEADD(DAY,-95,SYSUTCDATETIME()),  SYSUTCDATETIME()),
('demo-uid-12', '22110456@student.hcmute.edu.vn', N'Lý Kim Ngân',    'student',   'active', 'verified',   3, 7, '2022-2026', DATEADD(DAY,-80,SYSUTCDATETIME()),  DATEADD(DAY,-80,SYSUTCDATETIME()),  SYSUTCDATETIME()),
('demo-uid-13', '22142077@student.hcmute.edu.vn', N'Châu Văn Tài',   'student',   'locked', 'verified',   3, 8, '2022-2026', DATEADD(DAY,-70,SYSUTCDATETIME()),  DATEADD(DAY,-70,SYSUTCDATETIME()),  SYSUTCDATETIME()),
('demo-uid-14', '2001231777@huit.edu.vn',     N'Mai Phương Thảo',    'student',   'active', 'verified',   1, 2, '2023-2027', DATEADD(DAY,-60,SYSUTCDATETIME()),  DATEADD(DAY,-60,SYSUTCDATETIME()),  SYSUTCDATETIME()),
('demo-uid-15', '2001220999@huit.edu.vn',     N'Tạ Đình Nam',        'student',   'active', 'verified',   1, 1, '2022-2026', DATEADD(DAY,-45,SYSUTCDATETIME()),  DATEADD(DAY,-45,SYSUTCDATETIME()),  SYSUTCDATETIME());

-- ---------- Danh mục ----------
INSERT INTO MON_HOC (ma_truong, ma_code_mon, ten_mon) VALUES
(1, 'LTDD',  N'Lập trình di động'),
(1, 'CSDL',  N'Cơ sở dữ liệu'),
(1, 'CTDL',  N'Cấu trúc dữ liệu và giải thuật'),
(1, 'MMT',   N'Mạng máy tính'),
(1, 'LTW',   N'Lập trình Web'),
(1, 'CNPM',  N'Công nghệ phần mềm'),
(1, 'TRR',   N'Toán rời rạc'),
(2, 'CSC10003', N'Phương pháp lập trình hướng đối tượng'),
(2, 'MTH00041', N'Giải tích 1'),
(3, 'INPR130285', N'Nhập môn lập trình');

INSERT INTO LOAI_TAI_LIEU (ten_loai, mo_ta, dang_su_dung) VALUES
(N'Giáo trình', N'Giáo trình, sách tham khảo của môn học', 1),
(N'Slide bài giảng', N'Slide giảng viên dùng trên lớp', 1),
(N'Đề thi', N'Đề thi giữa kỳ, cuối kỳ các năm', 1),
(N'Bài tập & lời giải', N'Bài tập thực hành có lời giải', 1),
(N'Đồ án / Báo cáo', N'Báo cáo đồ án, tiểu luận mẫu', 1),
(N'Tóm tắt kiến thức', N'Ghi chú, tóm tắt ôn thi', 0);
GO

-- ---------- Tài liệu ----------
-- ma_nguoi_dang: 1 admin, 2 mod HUIT, 3..15 sinh viên
INSERT INTO TAI_LIEU (ma_nguoi_dang, ma_mon_hoc, ma_loai_tai_lieu, tieu_de, mo_ta, nam_hoc, ten_giang_vien, link_file, dinh_dang_file, dung_luong, ma_kiem_tra, dang_an_danh, trang_thai, luot_xem, luot_tai, da_xoa, ngay_tao, ngay_cap_nhat) VALUES
(3,  1, 2, N'Slide Lập trình di động - Flutter cơ bản đến nâng cao', N'Trọn bộ 12 chương: Widget, State management (Provider, Bloc), gọi REST API, Firebase Auth và SQLite offline.', '2025-2026', N'ThS. Nguyễn Văn Hùng', 'uploads/demo/flutter-slide.pdf', 'pdf', 4823041, 'demo-hash-01', 0, 'approved', 1284, 432, 0, DATEADD(DAY,-160,SYSUTCDATETIME()), SYSUTCDATETIME()),
(4,  2, 3, N'Đề thi cuối kỳ Cơ sở dữ liệu HK1 2024-2025 (có đáp án)', N'Đề thi tự luận 90 phút: thiết kế ERD, chuẩn hóa 3NF, truy vấn SQL nâng cao. Có đáp án chi tiết.', '2024-2025', N'TS. Trần Thị Mai', 'uploads/demo/csdl-de-thi.pdf', 'pdf', 1203344, 'demo-hash-02', 0, 'approved', 2107, 865, 0, DATEADD(DAY,-150,SYSUTCDATETIME()), SYSUTCDATETIME()),
(5,  3, 4, N'Bài tập CTDL&GT: Danh sách liên kết, Cây, Đồ thị (lời giải C++)', N'60 bài tập có code C++ và giải thích độ phức tạp thuật toán.', '2024-2025', N'ThS. Lê Văn Tâm', 'uploads/demo/ctdl-bai-tap.pdf', 'pdf', 2560112, 'demo-hash-03', 0, 'approved', 1532, 611, 0, DATEADD(DAY,-140,SYSUTCDATETIME()), SYSUTCDATETIME()),
(6,  4, 1, N'Giáo trình Mạng máy tính - Mô hình OSI và TCP/IP', N'Giáo trình 8 chương, kèm bài tập chia subnet và cấu hình router cơ bản.', '2024-2025', N'PGS.TS. Phạm Quốc Bảo', 'uploads/demo/mmt-giao-trinh.pdf', 'pdf', 9421007, 'demo-hash-04', 0, 'approved', 987, 302, 0, DATEADD(DAY,-130,SYSUTCDATETIME()), SYSUTCDATETIME()),
(7,  5, 5, N'Báo cáo đồ án Lập trình Web - Website bán hàng ReactJS + Node.js', N'Báo cáo mẫu 45 trang: phân tích yêu cầu, thiết kế CSDL, kiến trúc REST API, giao diện.', '2024-2025', N'ThS. Đỗ Thanh Tùng', 'uploads/demo/ltw-do-an.pdf', 'pdf', 6120554, 'demo-hash-05', 0, 'approved', 856, 247, 0, DATEADD(DAY,-120,SYSUTCDATETIME()), SYSUTCDATETIME()),
(3,  6, 2, N'Slide Công nghệ phần mềm - Agile, Scrum và UML', N'Slide 10 buổi: quy trình phát triển phần mềm, Scrum, use case, sequence diagram.', '2025-2026', N'TS. Hoàng Minh Đức', 'uploads/demo/cnpm-slide.pdf', 'pdf', 3302871, 'demo-hash-06', 0, 'approved', 743, 198, 0, DATEADD(DAY,-100,SYSUTCDATETIME()), SYSUTCDATETIME()),
(14, 7, 6, N'Tóm tắt Toán rời rạc ôn thi giữa kỳ', N'Ghi chú ngắn gọn: logic, tập hợp, quan hệ, đại số Bool, đồ thị.', '2025-2026', N'ThS. Vũ Thị Hoa', 'uploads/demo/trr-tom-tat.pdf', 'pdf', 802113, 'demo-hash-07', 1, 'approved', 1120, 503, 0, DATEADD(DAY,-90,SYSUTCDATETIME()), SYSUTCDATETIME()),
(9,  8, 4, N'Bài tập OOP C++ có lời giải - Kế thừa, Đa hình', N'Bộ bài tập thực hành OOP kèm source code mẫu.', '2024-2025', N'TS. Nguyễn Hữu Phát', 'uploads/demo/oop-bai-tap.pdf', 'pdf', 1904432, 'demo-hash-08', 0, 'approved', 654, 221, 0, DATEADD(DAY,-80,SYSUTCDATETIME()), SYSUTCDATETIME()),
(10, 9, 3, N'Tổng hợp đề thi Giải tích 1 (2020-2024)', N'5 đề thi cuối kỳ các năm, có hướng dẫn giải.', '2024-2025', N'TS. Lâm Quang Vinh', 'uploads/demo/giai-tich-de-thi.pdf', 'pdf', 2210654, 'demo-hash-09', 0, 'approved', 932, 410, 0, DATEADD(DAY,-70,SYSUTCDATETIME()), SYSUTCDATETIME()),
(12, 10, 1, N'Giáo trình Nhập môn lập trình C', N'Giáo trình chính thức của khoa, có bài tập cuối chương.', '2025-2026', N'ThS. Phan Thị Ngọc', 'uploads/demo/nmlt-giao-trinh.pdf', 'pdf', 5102233, 'demo-hash-10', 0, 'approved', 512, 176, 0, DATEADD(DAY,-60,SYSUTCDATETIME()), SYSUTCDATETIME()),
(4,  1, 4, N'Lab Flutter: Gọi REST API và lưu offline bằng SQLite', N'Hướng dẫn từng bước làm app đọc tin tức có chế độ offline.', '2025-2026', N'ThS. Nguyễn Văn Hùng', 'uploads/demo/flutter-lab.pdf', 'pdf', 1502210, 'demo-hash-11', 0, 'approved', 688, 254, 0, DATEADD(DAY,-40,SYSUTCDATETIME()), SYSUTCDATETIME()),
(15, 2, 2, N'Slide CSDL - Chương 4: Truy vấn SQL nâng cao', N'JOIN, subquery, GROUP BY, window function, view và stored procedure.', '2025-2026', N'TS. Trần Thị Mai', 'uploads/demo/csdl-slide-c4.pdf', 'pdf', 2004118, 'demo-hash-12', 0, 'approved', 421, 133, 0, DATEADD(DAY,-25,SYSUTCDATETIME()), SYSUTCDATETIME()),
-- Chờ duyệt
(5,  1, 5, N'Báo cáo đồ án LTDĐ - Ứng dụng chia sẻ tài liệu StudentDocs', N'Báo cáo đồ án nhóm: Flutter + Node.js + SQL Server + Firebase.', '2025-2026', N'ThS. Nguyễn Văn Hùng', 'uploads/demo/ltdd-bao-cao.pdf', 'pdf', 3801211, 'demo-hash-13', 0, 'pending', 0, 0, 0, DATEADD(HOUR,-30,SYSUTCDATETIME()), SYSUTCDATETIME()),
(6,  3, 3, N'Đề thi giữa kỳ CTDL&GT HK2 2025', N'Đề trắc nghiệm + tự luận, chưa có đáp án.', '2024-2025', N'ThS. Lê Văn Tâm', 'uploads/demo/ctdl-giua-ky.pdf', 'pdf', 650221, 'demo-hash-14', 0, 'pending', 0, 0, 0, DATEADD(HOUR,-20,SYSUTCDATETIME()), SYSUTCDATETIME()),
(14, 4, 4, N'Bài tập chia subnet có lời giải chi tiết', N'40 bài tập IPv4 subnetting, VLSM.', '2025-2026', N'PGS.TS. Phạm Quốc Bảo', 'uploads/demo/mmt-subnet.pdf', 'pdf', 905412, 'demo-hash-15', 1, 'pending', 0, 0, 0, DATEADD(HOUR,-8,SYSUTCDATETIME()), SYSUTCDATETIME()),
(9,  8, 2, N'Slide OOP - Design Pattern cơ bản', N'Singleton, Factory, Observer, Strategy với ví dụ Java.', '2025-2026', N'TS. Nguyễn Hữu Phát', 'uploads/demo/oop-pattern.pdf', 'pdf', 2733109, 'demo-hash-16', 0, 'pending', 0, 0, 0, DATEADD(HOUR,-3,SYSUTCDATETIME()), SYSUTCDATETIME()),
(15, 5, 1, N'Giáo trình HTML CSS JavaScript cho người mới', N'Tài liệu tự học front-end từ cơ bản.', '2025-2026', NULL, 'uploads/demo/ltw-giao-trinh.pdf', 'pdf', 4100332, 'demo-hash-17', 0, 'pending', 0, 0, 0, DATEADD(HOUR,-26,SYSUTCDATETIME()), SYSUTCDATETIME()),
(7,  6, 5, N'Tiểu luận CNPM - Quản lý thư viện', N'Tiểu luận mẫu có sơ đồ use case, ERD.', '2025-2026', N'TS. Hoàng Minh Đức', 'uploads/demo/cnpm-tieu-luan.pdf', 'pdf', 1800220, 'demo-hash-18', 0, 'pending', 0, 0, 0, DATEADD(HOUR,-50,SYSUTCDATETIME()), SYSUTCDATETIME()),
-- Sẽ bị từ chối / bị ẩn
(13, 2, 3, N'Đề thi CSDL (file chụp mờ)', N'Ảnh chụp đề thi, chất lượng thấp.', '2024-2025', NULL, 'uploads/demo/csdl-mo.pdf', 'pdf', 310221, 'demo-hash-19', 0, 'pending', 0, 0, 0, DATEADD(DAY,-12,SYSUTCDATETIME()), SYSUTCDATETIME()),
(8,  3, 4, N'Lời giải bài tập CTDL (sao chép không ghi nguồn)', N'Nội dung sao chép từ sách giáo trình.', '2025-2026', NULL, 'uploads/demo/ctdl-copy.pdf', 'pdf', 540112, 'demo-hash-20', 0, 'approved', 210, 41, 0, DATEADD(DAY,-15,SYSUTCDATETIME()), SYSUTCDATETIME());
GO

-- ---------- Đánh giá ----------
INSERT INTO DANH_GIA (ma_tai_lieu, ma_nguoi_dung, so_sao, nhan_xet, ngay_tao) VALUES
(1, 4, 5, N'Slide rất chi tiết, phần state management dễ hiểu.', DATEADD(DAY,-150,SYSUTCDATETIME())),
(1, 5, 5, N'Cảm ơn bạn, đúng thứ mình cần!', DATEADD(DAY,-140,SYSUTCDATETIME())),
(1, 6, 4, NULL, DATEADD(DAY,-130,SYSUTCDATETIME())),
(1, 14, 5, NULL, DATEADD(DAY,-50,SYSUTCDATETIME())),
(2, 3, 5, N'Đáp án chuẩn, có giải thích chuẩn hóa rõ ràng.', DATEADD(DAY,-140,SYSUTCDATETIME())),
(2, 5, 4, NULL, DATEADD(DAY,-120,SYSUTCDATETIME())),
(2, 7, 5, NULL, DATEADD(DAY,-100,SYSUTCDATETIME())),
(2, 15, 5, NULL, DATEADD(DAY,-30,SYSUTCDATETIME())),
(3, 3, 4, N'Code C++ chạy được, nên thêm phần đồ thị có trọng số.', DATEADD(DAY,-130,SYSUTCDATETIME())),
(3, 6, 5, NULL, DATEADD(DAY,-110,SYSUTCDATETIME())),
(4, 4, 4, NULL, DATEADD(DAY,-120,SYSUTCDATETIME())),
(5, 3, 5, N'Báo cáo trình bày đẹp, tham khảo được nhiều.', DATEADD(DAY,-110,SYSUTCDATETIME())),
(5, 14, 4, NULL, DATEADD(DAY,-40,SYSUTCDATETIME())),
(6, 5, 4, NULL, DATEADD(DAY,-90,SYSUTCDATETIME())),
(7, 3, 5, N'Tóm tắt ngắn gọn mà đủ ý, ôn 1 đêm là ổn.', DATEADD(DAY,-80,SYSUTCDATETIME())),
(7, 4, 5, NULL, DATEADD(DAY,-75,SYSUTCDATETIME())),
(7, 15, 4, NULL, DATEADD(DAY,-35,SYSUTCDATETIME())),
(8, 10, 4, NULL, DATEADD(DAY,-70,SYSUTCDATETIME())),
(9, 9, 5, N'Đề sát với đề thi thật.', DATEADD(DAY,-60,SYSUTCDATETIME())),
(10, 13, 4, NULL, DATEADD(DAY,-50,SYSUTCDATETIME())),
(11, 3, 5, N'Lab hay, làm theo là ra app.', DATEADD(DAY,-30,SYSUTCDATETIME())),
(11, 6, 5, NULL, DATEADD(DAY,-20,SYSUTCDATETIME())),
(12, 4, 4, NULL, DATEADD(DAY,-10,SYSUTCDATETIME())),
(20, 3, 1, N'Sao chép từ giáo trình, không ghi nguồn.', DATEADD(DAY,-10,SYSUTCDATETIME()));

UPDATE tl SET
  diem_danh_gia_tb = ISNULL(x.tb, 0),
  so_luot_danh_gia = ISNULL(x.sl, 0)
FROM TAI_LIEU tl
LEFT JOIN (SELECT ma_tai_lieu, ROUND(AVG(CAST(so_sao AS FLOAT)), 1) tb, COUNT(*) sl FROM DANH_GIA GROUP BY ma_tai_lieu) x
  ON x.ma_tai_lieu = tl.ma_tai_lieu;
GO

-- ---------- Bình luận ----------
INSERT INTO BINH_LUAN (ma_tai_lieu, ma_nguoi_dung, ma_binh_luan_goc, noi_dung, ngay_tao) VALUES
(1, 4, NULL, N'Bạn ơi chương 7 về Bloc có ví dụ code không?', DATEADD(DAY,-148,SYSUTCDATETIME())),
(1, 3, 1,    N'Có nha, ở cuối slide có link GitHub ví dụ đó bạn.', DATEADD(DAY,-147,SYSUTCDATETIME())),
(1, 6, NULL, N'Tài liệu xịn quá, lưu lại ôn thi cuối kỳ.', DATEADD(DAY,-120,SYSUTCDATETIME())),
(2, 5, NULL, N'Câu 3 phần chuẩn hóa mình làm ra BCNF có đúng không mọi người?', DATEADD(DAY,-118,SYSUTCDATETIME())),
(2, 4, 4,    N'Đề chỉ yêu cầu 3NF thôi bạn, BCNF là cộng điểm.', DATEADD(DAY,-117,SYSUTCDATETIME())),
(3, 7, NULL, N'Cảm ơn bạn đã chia sẻ, code rất sạch.', DATEADD(DAY,-100,SYSUTCDATETIME())),
(5, 15, NULL, N'Cho mình hỏi phần deploy dùng dịch vụ gì vậy?', DATEADD(DAY,-60,SYSUTCDATETIME())),
(7, 5, NULL, N'Ai đó share thêm phần đồ thị Euler được không?', DATEADD(DAY,-70,SYSUTCDATETIME())),
(9, 10, NULL, N'Đề năm 2023 câu 4 hơi khó.', DATEADD(DAY,-55,SYSUTCDATETIME())),
(11, 14, NULL, N'Bài lab này thầy có cho vào đề thi thực hành không?', DATEADD(DAY,-18,SYSUTCDATETIME())),
(20, 13, NULL, N'Tài liệu này spam, link quảng cáo trong file!!!', DATEADD(DAY,-9,SYSUTCDATETIME()));
GO

-- ---------- Lịch sử tải ----------
INSERT INTO LICH_SU_TAI (ma_nguoi_dung, ma_tai_lieu, ngay_tai)
SELECT u.ma_nguoi_dung, t.ma_tai_lieu, DATEADD(DAY, -((u.ma_nguoi_dung * 7 + t.ma_tai_lieu * 3) % 60), SYSUTCDATETIME())
FROM NGUOI_DUNG u CROSS JOIN TAI_LIEU t
WHERE u.vai_tro = 'student' AND t.trang_thai = 'approved' AND (u.ma_nguoi_dung + t.ma_tai_lieu) % 3 = 0;
GO

-- ---------- Báo cáo vi phạm ----------
INSERT INTO BAO_CAO_VI_PHAM (ma_nguoi_bao_cao, loai_doi_tuong, ma_tai_lieu, ma_binh_luan, ly_do_chinh, mo_ta_chi_tiet, trang_thai, ngay_tao) VALUES
(3, 'tai_lieu', 20, NULL, N'Vi phạm bản quyền', N'Nội dung sao chép nguyên văn giáo trình của khoa, không ghi nguồn.', 'pending', DATEADD(DAY,-9,SYSUTCDATETIME())),
(4, 'tai_lieu', 20, NULL, N'Nội dung không phù hợp', N'Trong file có chèn link quảng cáo.', 'pending', DATEADD(DAY,-8,SYSUTCDATETIME())),
(6, 'binh_luan', NULL, 11, N'Spam / Quảng cáo', N'Bình luận gây hiểu nhầm, mang tính công kích.', 'pending', DATEADD(DAY,-7,SYSUTCDATETIME())),
(14, 'tai_lieu', 4, NULL, N'Sai môn học', N'Tài liệu này nên thuộc môn Mạng máy tính nâng cao.', 'pending', DATEADD(DAY,-2,SYSUTCDATETIME()));
GO

-- ---------- Góp ý ----------
INSERT INTO GOP_Y (ma_nguoi_dung, loai_van_de, tieu_de, mo_ta, trang_thai, ngay_tao, ngay_cap_nhat) VALUES
(3,  N'Lỗi ứng dụng', N'Không mở được file PDF lớn', N'File trên 20MB mở trên app bị đứng ở màn hình loading, máy Android 12.', 'pending', DATEADD(DAY,-3,SYSUTCDATETIME()), SYSUTCDATETIME()),
(5,  N'Đề xuất tính năng', N'Thêm chế độ tối (Dark mode)', N'Đọc tài liệu buổi tối hơi chói, mong app có dark mode.', 'processing', DATEADD(DAY,-6,SYSUTCDATETIME()), SYSUTCDATETIME()),
(9,  N'Nội dung', N'Thiếu môn học của khoa Toán', N'Trường HCMUS chưa có môn Đại số tuyến tính để chọn khi đăng tài liệu.', 'pending', DATEADD(DAY,-1,SYSUTCDATETIME()), SYSUTCDATETIME()),
(12, N'Tài khoản', N'Không nhận được email xác thực', N'Đăng ký bằng email student.hcmute.edu.vn nhưng chưa thấy email.', 'pending', DATEADD(HOUR,-10,SYSUTCDATETIME()), SYSUTCDATETIME()),
(6,  N'Đề xuất tính năng', N'Cho phép tải nhiều file một lúc', N'Muốn tải cả bộ slide một lần thay vì từng file.', 'pending', DATEADD(DAY,-12,SYSUTCDATETIME()), SYSUTCDATETIME());
GO

PRINT N'Đã nạp dữ liệu demo.';
