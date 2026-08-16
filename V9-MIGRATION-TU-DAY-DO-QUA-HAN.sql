-- ============================================================
-- V9 — ĐÁNH DẤU TỪ DO MÁY TỰ ĐẨY VÌ QUÁ HẠN (auto_qua_han)
-- ============================================================
-- Chạy file này trên Supabase: SQL Editor → dán → Run.
-- Chạy lại nhiều lần vẫn an toàn (if not exists).
--
-- VÌ SAO CẦN CỘT NÀY
-- Bộ giao quá hạn thì từ chưa học trong đó được tự đẩy lên bậc 1 để vào bài ôn
-- hằng ngày. Nhưng bậc 1 vốn có nghĩa "em đã trả lời đúng một lần", nên nếu
-- không phân biệt được thì hệ thống tưởng em đã học xong và tắt luôn cảnh báo
-- quá hạn — đúng thứ luật này sinh ra để tránh.
--
-- ⚠️ KHÔNG đoán được bằng dữ liệu sẵn có. Bản v89 từng thử đoán bằng ba dấu hiệu
-- (bậc 1 + chưa có ngày đúng + chưa có ngày trả lời), nhưng chức năng "➕ Giao
-- thêm từ" của giáo viên cũng tạo dòng y hệt như vậy (admin.html: stage 1,
-- correct_days 0, không có last_result_date). Đoán kiểu đó thì từ giáo viên tự
-- tay giao bị hiểu nhầm là máy đẩy, và bộ có hạn sẽ MÃI MÃI hiện "quá hạn" dù
-- em đã học hết. Vì vậy phải ghi thẳng ra một cột.
--
-- false = bình thường (mặc định cho mọi dòng cũ, đúng với thực tế).
-- true  = dòng này do máy tự đẩy lên bậc 1, em CHƯA hề học.
--         Cờ tự tắt ngay khi em trả lời câu đầu tiên (xem recordAttempt).

alter table srs_states
  add column if not exists auto_qua_han boolean not null default false;

comment on column srs_states.auto_qua_han is
  'true = từ được máy tự đẩy lên bậc 1 vì bộ giao đã quá hạn, học sinh CHƯA học. '
  'Tự tắt khi có lượt trả lời đầu tiên. Dùng để isWordDoneForDeadline không tính '
  'nhầm là đã hoàn thành deadline.';

-- Chỉ mục nhỏ cho trang quản trị đếm nhanh số từ đang ở trạng thái này.
create index if not exists idx_srs_auto_qua_han
  on srs_states(student_id) where auto_qua_han;

-- Không cần cập nhật dữ liệu cũ: mọi dòng hiện có để false là ĐÚNG. Dòng nào
-- thật sự do máy đẩy thì trước v90 chưa từng được ghi xuống CSDL (chỉ là dòng
-- tạm trong bộ nhớ), nên không có gì để sửa lại.
