-- =====================================================================
--  V6 — PHASE C: CHỈ MỤC CÒN THIẾU + CHỐNG TRÙNG TỪ
--  Ngày: 05/08/2026
--
--  MỨC ƯU TIÊN: THẤP-TRUNG BÌNH — làm web nhanh hơn và sạch dữ liệu hơn,
--  nhưng không có cũng không sai.
--  AN TOÀN: chỉ THÊM chỉ mục. Riêng mục C2 có thể BÁO LỖI nếu dữ liệu
--  đang có từ trùng — đó là chủ đích, xem hướng dẫn xử lý ngay tại chỗ.
--
--  CHẠY PHASE A VÀ B TRƯỚC FILE NÀY.
-- =====================================================================


-- ---------------------------------------------------------------------
-- C1. CHỈ MỤC CÒN THIẾU
--
-- Đã kiểm tra: phần lớn chỉ mục cần thiết ĐÃ CÓ từ V3 (srs_states,
-- question_attempts, study_sessions, students, vocab_words...).
-- Chỉ 5 cái dưới đây là thật sự còn thiếu — không thêm gì dư.
-- ---------------------------------------------------------------------

-- Sắp bộ từ theo thư mục (dùng ở CẢ trang quản trị lẫn trang học sinh,
-- mỗi lần mở trang chủ đều chạy)
create index if not exists idx_vocab_sets_group_sort
  on vocab_sets(group_id, sort_order);

-- Lấy các nghĩa của một từ theo đúng thứ tự (chạy mỗi lần dựng câu hỏi)
create index if not exists idx_senses_word_sort
  on word_senses(word_id, sort_order);

-- Lấy từ đồng nghĩa của một nghĩa theo thứ tự
create index if not exists idx_synonyms_sense_sort
  on word_synonyms(sense_id, sort_order);

-- Xem lịch sử làm bài của MỘT TỪ của MỘT HỌC SINH (màn "Lịch sử ôn" của từ).
-- Chỉ mục cũ chỉ có (student_id, word_id) nên vẫn phải sắp xếp lại theo
-- thời gian; thêm answered_at vào là đọc thẳng theo thứ tự, khỏi sắp.
create index if not exists idx_attempts_student_word_time
  on question_attempts(student_id, word_id, answered_at desc);

-- Đếm số câu đã làm trong một phiên (màn kết thúc lượt gọi mỗi lần)
create index if not exists idx_attempts_session
  on question_attempts(session_id) where session_id is not null;

-- Lịch sử chuyển lớp theo thời gian
create index if not exists idx_class_history_student_time
  on student_class_history(student_id, changed_at desc);


-- ---------------------------------------------------------------------
-- C2. CHỐNG TRÙNG TỪ TRONG CÙNG MỘT BỘ  ⚠️ ĐỌC KỸ TRƯỚC KHI CHẠY
--
-- Ngăn " Adapt " và "adapt" cùng tồn tại trong một bộ (khác nhau hoa/thường
-- hoặc thừa khoảng trắng). Từ trùng làm học sinh học đi học lại một từ và
-- làm thống kê "bao nhiêu từ đã thuộc" bị sai.
--
-- BƯỚC 1 — XEM TRƯỚC có từ nào đang trùng không. Chạy RIÊNG câu này trước:
--
--   select set_id, lower(trim(term)) as tu, count(*) as so_lan,
--          string_agg(term, ' | ') as cac_ban_ghi
--   from vocab_words
--   group by set_id, lower(trim(term))
--   having count(*) > 1;
--
-- BƯỚC 2 — nếu câu trên trả về 0 dòng: chạy thẳng phần dưới, xong.
--           nếu có dòng: phải dọn trùng trước, nếu không lệnh sẽ BÁO LỖI
--           (báo lỗi là ĐÚNG — nó đang bảo vệ bạn khỏi mất dữ liệu).
--
-- Cách dọn an toàn: KHÔNG xoá tự động, vì mỗi bản ghi trùng có thể đã gắn
-- tiến độ học và câu hỏi riêng. Hãy vào màn Quản trị, mở bộ đó, tự quyết
-- định giữ bản nào rồi xoá bản kia bằng tay.
-- ---------------------------------------------------------------------

-- Dọn khoảng trắng thừa trước (an toàn tuyệt đối, không đổi nghĩa từ nào)
update vocab_words set term = trim(term) where term <> trim(term);

-- Áp ràng buộc. Nếu báo lỗi "could not create unique index" → còn từ trùng,
-- quay lại BƯỚC 1 ở trên để tìm và dọn.
create unique index if not exists uniq_word_trong_bo
  on vocab_words (set_id, lower(trim(term)));

comment on index uniq_word_trong_bo is
  'Một từ chỉ được xuất hiện MỘT lần trong mỗi bộ, không phân biệt hoa/thường và khoảng trắng thừa.';


-- =====================================================================
--  XONG PHASE C.
--
--  CÁCH HOÀN TÁC:
--    drop index if exists uniq_word_trong_bo;
--    drop index if exists idx_vocab_sets_group_sort;
--    drop index if exists idx_senses_word_sort;
--    drop index if exists idx_synonyms_sense_sort;
--    drop index if exists idx_attempts_student_word_time;
--    drop index if exists idx_attempts_session;
--    drop index if exists idx_class_history_student_time;
--
--  KIỂM TRA HIỆU QUẢ (dán vào SQL Editor, xem có chữ "Index Scan" không):
--    explain analyze
--    select * from srs_states
--    where student_id = '<id-hoc-sinh>' and next_review_date <= current_date
--      and is_retired = false;
-- =====================================================================
