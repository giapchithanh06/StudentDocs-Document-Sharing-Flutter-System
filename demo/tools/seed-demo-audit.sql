USE StudentDocs;
SET NOCOUNT ON;
-- Giãn thời gian các nhật ký đã sinh qua API cho giống dữ liệu thật
UPDATE NHAT_KY_KIEM_TOAN SET ngay_tao = DATEADD(DAY, -40, SYSUTCDATETIME()) WHERE ma_nhat_ky = 1;
UPDATE NHAT_KY_KIEM_TOAN SET ngay_tao = DATEADD(DAY, -25, SYSUTCDATETIME()) WHERE ma_nhat_ky = 2;
UPDATE NHAT_KY_KIEM_TOAN SET ngay_tao = DATEADD(DAY, -11, SYSUTCDATETIME()) WHERE ma_nhat_ky = 3;
UPDATE NHAT_KY_KIEM_TOAN SET ngay_tao = DATEADD(DAY, -9,  SYSUTCDATETIME()) WHERE ma_nhat_ky = 4;
UPDATE NHAT_KY_KIEM_TOAN SET ngay_tao = DATEADD(DAY, -8,  SYSUTCDATETIME()) WHERE ma_nhat_ky = 5;
UPDATE NHAT_KY_KIEM_TOAN SET ngay_tao = DATEADD(DAY, -4,  SYSUTCDATETIME()) WHERE ma_nhat_ky = 6;
UPDATE NHAT_KY_KIEM_TOAN SET ngay_tao = DATEADD(DAY, -2,  SYSUTCDATETIME()) WHERE ma_nhat_ky = 7;
UPDATE NHAT_KY_KIEM_TOAN SET ngay_tao = DATEADD(DAY, -30, SYSUTCDATETIME()) WHERE ma_nhat_ky = 8;
UPDATE NHAT_KY_KIEM_TOAN SET ngay_tao = DATEADD(HOUR, -5, SYSUTCDATETIME()) WHERE ma_nhat_ky = 9;
UPDATE TAI_LIEU SET ngay_cap_nhat = DATEADD(DAY, -11, SYSUTCDATETIME()) WHERE ma_tai_lieu = 19;
UPDATE KIEM_DUYET SET ngay_tao = DATEADD(DAY, -11, SYSUTCDATETIME()) WHERE ma_tai_lieu = 19;
UPDATE KIEM_DUYET SET ngay_tao = DATEADD(DAY, -40, SYSUTCDATETIME()) WHERE ma_tai_lieu = 11;
UPDATE KIEM_DUYET SET ngay_tao = DATEADD(DAY, -25, SYSUTCDATETIME()) WHERE ma_tai_lieu = 12;
UPDATE THONG_BAO SET ngay_tao = DATEADD(DAY, -30, SYSUTCDATETIME()) WHERE tieu_de = N'Chào mừng học kỳ mới 2025-2026';
UPDATE THONG_BAO SET ngay_tao = DATEADD(HOUR, -5, SYSUTCDATETIME()) WHERE tieu_de = N'Bảo trì hệ thống';
UPDATE GOP_Y SET ngay_xu_ly = DATEADD(DAY, -4, SYSUTCDATETIME()) WHERE ma_gop_y = 2;
UPDATE GOP_Y SET ngay_xu_ly = DATEADD(DAY, -2, SYSUTCDATETIME()) WHERE ma_gop_y = 5;
-- Khóa tài khoản (tài khoản demo không có trên Firebase nên ghi trực tiếp)
INSERT INTO NHAT_KY_KIEM_TOAN (ma_nguoi_thuc_hien, hanh_dong, loai_thuc_the, ma_thuc_the, chi_tiet, ngay_tao) VALUES
(1, 'LOCK_USER', 'nguoi_dung', 13, N'Khóa tài khoản 22142077@student.hcmute.edu.vn. Lý do: Đăng nhiều tài liệu vi phạm bản quyền', DATEADD(DAY, -10, SYSUTCDATETIME())),
(1, 'CREATE_SCHOOL', 'truong_hoc', 2, N'Thêm trường Trường Đại học Khoa học Tự nhiên - ĐHQG TP.HCM (hcmus.edu.vn)', DATEADD(DAY, -170, SYSUTCDATETIME())),
(1, 'CREATE_SCHOOL', 'truong_hoc', 3, N'Thêm trường Trường Đại học Sư phạm Kỹ thuật TP.HCM (hcmute.edu.vn)', DATEADD(DAY, -150, SYSUTCDATETIME())),
(1, 'GRANT_MODERATOR', 'nguoi_dung', 2, N'Cấp quyền Moderator cho moderator@huit.edu.vn', DATEADD(DAY, -158, SYSUTCDATETIME())),
(1, 'CREATE_SUBJECT', 'mon_hoc', 1, N'Thêm môn học Lập trình di động (LTDD)', DATEADD(DAY, -165, SYSUTCDATETIME()));
