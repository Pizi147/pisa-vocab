-- ============================================================
-- V4-MIGRATION-1 — Bỏ dạng bài "Đồng nghĩa theo câu" (synonym_mc)
-- Ngày: 29/07/2026
-- ============================================================
-- Chạy trong Supabase → SQL Editor → New query → dán vào → Run.
-- An toàn: chỉ đổi nhãn dạng bài, KHÔNG xóa câu nào, KHÔNG đụng tới
-- tiến độ học của học sinh (bảng srs_states, question_attempts giữ nguyên).
--
-- Từ nay chỉ còn MỘT dạng bài lấy câu từ kho: cloze_mc (Điền từ trắc nghiệm).
-- Các dạng tự sinh (trắc nghiệm nghĩa, trắc nghiệm đồng nghĩa, nối từ) không đổi.
-- ============================================================

-- 1) Xem trước sẽ đổi bao nhiêu câu (chạy riêng dòng này trước nếu muốn kiểm tra)
SELECT count(*) AS so_cau_se_doi
FROM questions
WHERE kind = 'synonym_mc';

-- 2) Đổi toàn bộ câu còn tồn sang dạng Điền từ
UPDATE questions
SET kind = 'cloze_mc'
WHERE kind = 'synonym_mc';

-- 3) Kiểm tra lại — kết quả mong đợi: không còn dòng nào là synonym_mc
SELECT kind, count(*) AS so_cau
FROM questions
GROUP BY kind
ORDER BY so_cau DESC;

-- ============================================================
-- GHI CHÚ
-- ============================================================
-- • Lịch sử làm bài cũ (question_attempts.exercise_kind = 'synonym_mc') được
--   GIỮ NGUYÊN để không làm sai thống kê quá khứ. Trong màn "Lịch sử ôn" của
--   mỗi từ, các lượt đó hiển thị là "Điền từ (câu cũ)".
-- • Nếu chưa kịp chạy file này, web vẫn chạy bình thường: mã nguồn đã bỏ
--   synonym_mc khỏi danh sách dạng bài, các câu cũ chỉ đơn giản là không được
--   chọn ra cho tới khi bạn chạy lệnh UPDATE ở trên.
