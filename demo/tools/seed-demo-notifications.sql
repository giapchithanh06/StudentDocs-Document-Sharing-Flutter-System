USE StudentDocs;
SET NOCOUNT ON;
-- Tài liệu 12 & 11 về pending để script record-fixtures duyệt lại qua API (sinh nhật ký kiểm toán thật)
UPDATE TAI_LIEU SET trang_thai = 'pending' WHERE ma_tai_lieu IN (11, 12);
-- Thông báo cho admin (ma_nguoi_dung = 1)
INSERT INTO THONG_BAO (ma_nguoi_dung, loai_thong_bao, tieu_de, noi_dung, loai_tham_chieu, ma_tham_chieu, da_doc, ngay_tao) VALUES
(1, 'new_document_pending', N'Tài liệu mới chờ duyệt', N'Phạm Gia Bảo vừa đăng "Báo cáo đồ án LTDĐ - Ứng dụng chia sẻ tài liệu StudentDocs".', 'tai_lieu', 13, 0, DATEADD(HOUR,-30,SYSUTCDATETIME())),
(1, 'new_document_pending', N'Tài liệu mới chờ duyệt', N'Võ Ngọc Hân vừa đăng "Đề thi giữa kỳ CTDL&GT HK2 2025".', 'tai_lieu', 14, 0, DATEADD(HOUR,-20,SYSUTCDATETIME())),
(1, 'new_document_pending', N'Tài liệu mới chờ duyệt', N'Có tài liệu ẩn danh mới: "Bài tập chia subnet có lời giải chi tiết".', 'tai_lieu', 15, 0, DATEADD(HOUR,-8,SYSUTCDATETIME())),
(1, 'new_document_pending', N'Tài liệu mới chờ duyệt', N'Hồ Minh Trí vừa đăng "Slide OOP - Design Pattern cơ bản".', 'tai_lieu', 16, 0, DATEADD(HOUR,-3,SYSUTCDATETIME())),
(1, 'new_feedback', N'Góp ý mới từ sinh viên', N'Lý Kim Ngân: "Không nhận được email xác thực".', 'gop_y', 4, 0, DATEADD(HOUR,-10,SYSUTCDATETIME())),
(1, 'new_feedback', N'Góp ý mới từ sinh viên', N'Hồ Minh Trí: "Thiếu môn học của khoa Toán".', 'gop_y', 3, 1, DATEADD(DAY,-1,SYSUTCDATETIME())),
(1, 'new_report', N'Báo cáo vi phạm mới', N'Tài liệu "Lời giải bài tập CTDL (sao chép không ghi nguồn)" bị báo cáo 2 lần.', 'bao_cao', 2, 1, DATEADD(DAY,-8,SYSUTCDATETIME()));
