-- =====================================================================
--  V19 — THÊM CHỈ MỤC CHO NHỮNG CÂU ĐỌC NẶNG NHẤT
-- =====================================================================
--  ⚠️ CHƯA CHẠY TRÊN KHO THẬT. Repo có file này KHÔNG có nghĩa kho đã chạy nó.
--     Hỏi kho bằng:  select phien_ban_ghi_luot();   → còn 18 là chưa chạy.
--
--  DÁN CẢ FILE vào Supabase → SQL Editor → Run. Chạy lại nhiều lần cũng không sao.
--  KHÔNG sửa một dòng dữ liệu nào. Chỉ thêm chỉ mục.
--
-- ---------------------------------------------------------------------
--  VÌ SAO CẦN FILE NÀY
-- ---------------------------------------------------------------------
--  PG báo 27/08/2026: trang thầy/cô mất khoảng 30 giây cho MỌI tab, và bản deploy
--  CŨ từ 24/08 cũng chậm y hệt — nghĩa là không phải do code mới, cũng không phải
--  do Netlify. Nó là chuyện của KHO, và nó nặng dần theo thời gian.
--
--  Ba câu đọc nặng nhất của trang thầy/cô lọc theo những cột KHÔNG CÓ CHỈ MỤC:
--
--    "att:14"      .gte(answered_at, 14 ngày trước)          — không lọc theo em nào
--    "att:30"      .gte(answered_at, 30 ngày trước)          — không lọc theo em nào
--    "fod:all"     .eq(is_first_of_day, true) + .gte(...)    — không lọc theo em nào
--
--  Bảng question_attempts đã có chỉ mục (student_id, answered_at) — nhưng chỉ mục
--  đó CHỈ giúp khi có lọc theo student_id. Ba câu trên hỏi về TẤT CẢ các em, nên
--  PostgreSQL phải QUÉT TOÀN BỘ BẢNG.
--
--  Càng nhiều em học, bảng càng dày, mỗi lượt quét càng lâu. Đó là lý do "trước
--  đây không bị" — hồi ít dữ liệu, quét cả bảng vẫn nhanh.
--
--  ⚠️ Phía web đã sửa phần của nó (lật trang bằng mốc thay vì bỏ qua N dòng, nên
--  không còn quét lại bảng cho MỖI trang). Nhưng vẫn còn một lượt quét. Chỉ mục
--  dưới đây bỏ nốt lượt quét ấy.
-- =====================================================================


-- =====================================================================
--  PHẦN 0 — CANH GÁC
-- =====================================================================
do $canhgac$
begin
  if to_regprocedure('phien_ban_ghi_luot()') is null then
    raise exception 'Kho này chưa có hàm phien_ban_ghi_luot(). Chạy V13 → V18 trước đã.';
  end if;
  if phien_ban_ghi_luot() < 18 then
    raise exception 'Kho đang ở bản %, cần ít nhất 18. Chạy V18 trước đã.', phien_ban_ghi_luot();
  end if;
end $canhgac$;


-- =====================================================================
--  PHẦN 1 — CHỈ MỤC
-- =====================================================================
-- ⚠️ KHÔNG dùng "concurrently": Supabase SQL Editor chạy trong một giao dịch nên
-- lệnh đó sẽ lỗi. Bảng bị khoá trong lúc tạo chỉ mục — với cỡ vài chục nghìn dòng
-- thì chỉ mất vài giây, nhưng vẫn nên chạy lúc không có em nào đang làm bài.

-- 1) Lọc theo THỜI GIAN cho mọi em (att:14, att:30 ở trang thầy/cô).
create index if not exists idx_attempts_time
  on question_attempts (answered_at desc);

-- 2) Lượt ĐẦU NGÀY trong một khoảng thời gian (fod:all).
--    Chỉ mục MỘT PHẦN: chỉ chứa những dòng is_first_of_day = true, nên nhỏ hơn hẳn
--    chỉ mục đầy đủ mà vẫn trả lời trọn câu hỏi đó.
create index if not exists idx_attempts_fod_time
  on question_attempts (answered_at desc)
  where is_first_of_day;

-- 3) "att:correct" — những câu em đã làm ĐÚNG, dùng ở chuông trang thầy/cô.
--    Câu này KHÔNG có lọc theo thời gian, nên nó quét toàn bộ lịch sử từ ngày đầu.
--    Chỉ mục MỘT PHẦN: chỉ chứa dòng đúng + có câu hỏi, tức là đúng phần nó hỏi.
create index if not exists idx_attempts_correct_q
  on question_attempts (question_id, student_id)
  where result = 'correct' and question_id is not null;

-- 4) Dấu thẻ ghi nhớ, đọc theo (em, danh sách từ) mỗi lần mở một bộ.
--    Chỉ mục cũ chỉ có student_id nên vẫn phải lọc tay phần word_id.
create index if not exists idx_fcmarks_student_word
  on flashcard_marks (student_id, word_id);

-- 5) Lật trang bằng MỐC theo id: khoá chính đã có sẵn chỉ mục nên không cần thêm
--    gì. Ghi ra đây để người sau khỏi đi tìm.
--
-- ---------------------------------------------------------------------
--  ĐÃ SOÁT VÀ KHÔNG CẦN THÊM
-- ---------------------------------------------------------------------
--  study_sessions      — đã có (student_id, session_date) và (student_id, set_id,
--                        kind, status), phủ đúng mọi câu web đang hỏi.
--  vocab_words         — đã có (set_id).
--  word_senses         — đã có (word_id, sort_order).
--  word_synonyms       — đã có (sense_id, sort_order).
--  questions           — đã có (word_id) và (word_id, kind) khi is_active.
--  vocab_set_assignments — đã có set_id / class_id / student_id.
--  srs_states          — đã có (student_id) và (student_id, next_review_date).
--                        Trang thầy/cô đọc CẢ BẢNG nên chỉ mục không giúp được;
--                        chỗ đó nay lật trang bằng mốc theo khoá chính.


-- =====================================================================
--  PHẦN 2 — BÁO PHIÊN BẢN
-- =====================================================================
create or replace function phien_ban_ghi_luot() returns int
language sql immutable as $v$ select 19 $v$;

grant execute on function phien_ban_ghi_luot() to anon;
grant execute on function phien_ban_ghi_luot() to authenticated;

do $xong$
begin
  raise notice 'V19 ĐÃ CÀI XONG. Đã thêm chỉ mục cho các câu đọc nặng. Không dòng dữ liệu nào bị sửa.';
end $xong$;
