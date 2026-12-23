-- ============================================================
-- V10 — NGÀY RẢNH: ngày em vào web mà KHÔNG có từ nào cần ôn
-- ============================================================
-- Vì sao cần:
--   Em nào chăm và ít từ thì có ngày mở web ra mà lịch ôn trống trơn. Trước đây
--   web chỉ đếm "ngày có học" theo bảng question_attempts, nên ngày đó bị tính là
--   NGHỈ: chuỗi ngày học đứt, biểu đồ để trống. Em vào đều đặn mà bị phạt.
--
-- Cách làm:
--   Thêm một loại phiên mới 'visit' vào study_sessions. Mỗi em mỗi ngày nhiều
--   nhất một dòng, chỉ ghi khi hôm đó KHÔNG có từ nào tới hạn.
--
-- Vì sao dùng lại study_sessions thay vì tạo bảng mới:
--   Nó đã có sẵn student_id + session_date + chỉ mục theo hai cột đó, và MỌI truy
--   vấn đang đọc bảng này đều lọc theo `kind` (exercise / flashcard / daily_review)
--   nên thêm một giá trị kind mới không đụng vào chỗ nào đang chạy.
--
-- CHẠY MỘT LẦN trong Supabase → SQL Editor. Chạy lại lần nữa cũng không sao.
-- ============================================================

-- 1. Nới ràng buộc `kind` để nhận thêm 'visit'
alter table study_sessions drop constraint if exists study_sessions_kind_check;
alter table study_sessions add constraint study_sessions_kind_check
  check (kind in ('exercise', 'flashcard', 'daily_review', 'visit'));

-- 2. Mỗi em mỗi ngày nhiều nhất MỘT dòng 'visit'.
--    Không có ràng buộc này thì em mở đi mở lại trang chủ 20 lần sẽ đẻ ra 20 dòng.
--    Chỉ mục có điều kiện (where kind = 'visit') nên không đụng tới các loại phiên
--    khác — bài tập thì mỗi ngày em làm nhiều lượt là chuyện bình thường.
create unique index if not exists uq_visit_moi_ngay
  on study_sessions(student_id, session_date)
  where kind = 'visit';

-- ============================================================
-- KIỂM TRA SAU KHI CHẠY (không bắt buộc)
-- ============================================================
-- select kind, count(*) from study_sessions group by kind;
--   → phải thấy 'visit' xuất hiện sau khi có em vào web vào một ngày trống lịch.
