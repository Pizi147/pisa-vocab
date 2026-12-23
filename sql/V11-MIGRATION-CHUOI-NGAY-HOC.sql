-- ============================================================
-- V11 — GHI DẤU "NGÀY EM ĐÃ LÀM XONG PHẦN ÔN BẮT BUỘC"
-- ============================================================
-- Vì sao cần:
--   Chuỗi ngày học trước đây tính bằng cách đọc bảng câu trả lời (question_attempts)
--   và chỉ nhìn lại 91 ngày. Hai vấn đề:
--     • Làm BẤT KỲ câu nào cũng giữ được chuỗi — kể cả em chỉ lướt bộ mới mà
--       không hề vào Ôn tập. Chuỗi vì thế không nói lên điều gì.
--     • Giới hạn 91 ngày làm mốc 100-500 ngày không bao giờ đạt được đúng.
--
--   Bỏ giới hạn mà vẫn đọc bảng câu trả lời thì mỗi lần mở trang chủ phải tải vài
--   chục nghìn dòng của một em — trang sẽ chậm hẳn và càng dùng lâu càng chậm.
--
-- Cách làm:
--   Mỗi ngày em làm xong phần ôn bắt buộc, ghi ĐÚNG MỘT dòng gọn. Chuỗi đếm theo
--   những dòng này — nhẹ hơn hàng trăm lần và không còn giới hạn thời gian.
--
--   Dòng đó cũng mang theo ĐỘ CHÍNH XÁC của buổi ôn hôm nay trong cột state, để
--   phần game sau này có sẵn số mà dùng. Con số này KHÔNG hiện ra ở đâu và KHÔNG
--   đụng tới lịch ôn hay mức nhớ (PG chốt 08/2026).
--
-- Vì sao lại dùng study_sessions:
--   Nó đã có sẵn student_id + session_date + chỉ mục theo hai cột đó, và MỌI truy
--   vấn đang đọc bảng này đều lọc theo `kind`, nên thêm một giá trị kind mới không
--   đụng vào chỗ nào đang chạy. V10 đã thêm 'visit' theo đúng cách này.
--
-- CHẠY MỘT LẦN trong Supabase → SQL Editor. Chạy lại lần nữa cũng không sao.
-- ============================================================

-- 1. Nới ràng buộc `kind` để nhận thêm 'flow'
alter table study_sessions drop constraint if exists study_sessions_kind_check;
alter table study_sessions add constraint study_sessions_kind_check
  check (kind in ('exercise', 'flashcard', 'daily_review', 'visit', 'flow'));

-- 2. Mỗi em mỗi ngày nhiều nhất MỘT dòng 'flow'.
--    Không có ràng buộc này thì em mở đi mở lại trang là đẻ ra hàng chục dòng.
create unique index if not exists uq_flow_moi_ngay
  on study_sessions(student_id, session_date)
  where kind = 'flow';

-- ============================================================
-- KIỂM TRA SAU KHI CHẠY (không bắt buộc)
-- ============================================================
-- select kind, count(*) from study_sessions group by kind;
--   → 'flow' sẽ xuất hiện sau khi có em làm xong phần ôn bắt buộc của một ngày.
-- select session_date, state from study_sessions where kind = 'flow' order by session_date desc limit 5;
--   → state chứa {"acc": 0.87, "cau": 23} — độ chính xác buổi ôn hôm đó.
