-- ============================================================
-- V8 — BẬC HỒI PHỤC (recover_stage)
-- ============================================================
-- Chạy file này trên Supabase: SQL Editor → dán → Run.
-- Chạy lại nhiều lần vẫn an toàn (if not exists).
--
-- VÌ SAO CẦN CỘT NÀY
-- Trước v83, trả lời sai là stage tụt thẳng về 1 — từ bậc 5 rơi về bậc 1 chỉ vì
-- một câu khó hay một hôm mệt, xoá sạch hàng tháng ôn tập của em.
--
-- Luật mới: sai thì tụt ĐÚNG MỘT BẬC và hẹn lại ngay hôm sau. Hôm sau đúng thì
-- trả về đúng bậc cũ, coi như chưa từng tụt; vẫn sai thì tụt tiếp một bậc nữa.
-- recover_stage giữ "bậc cần hồi về", được ghi ở lần tụt ĐẦU TIÊN của mỗi đợt và
-- xoá đi ngay khi em trả lời đúng.
--
-- NULL = không ở trong đợt tụt nào. Đây là trạng thái bình thường của mọi từ.

alter table srs_states
  add column if not exists recover_stage smallint;

comment on column srs_states.recover_stage is
  'Bậc cần hồi về sau khi tụt tạm do trả lời sai. NULL = không trong đợt tụt nào. '
  'Ghi ở lần tụt đầu tiên của đợt, xoá khi trả lời đúng (xem applyFirstOfDay).';

-- Không cần cập nhật dữ liệu cũ: mọi dòng hiện có để NULL là đúng — chúng không
-- ở trong đợt tụt nào, và lần sai tiếp theo sẽ tự đặt mốc.
