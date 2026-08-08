-- =====================================================================
--  V6 — PHASE B: CÂU HỎI GẮN VỚI NGHĨA + TỰ ĐỘNG updated_at
--  Ngày: 05/08/2026
--
--  MỨC ƯU TIÊN: TRUNG BÌNH — nên chạy, nhưng không gấp như Phase A.
--  AN TOÀN: chỉ THÊM cột/chỉ mục/trigger. Cột mới cho phép NULL nên
--  toàn bộ câu hỏi cũ vẫn chạy bình thường, không cần sửa gì.
--
--  CHẠY PHASE A TRƯỚC FILE NÀY.
-- =====================================================================


-- ---------------------------------------------------------------------
-- B1. questions.sense_id — câu hỏi biết mình đang kiểm tra NGHĨA NÀO
--
-- LÝ DO: từ "bank" vừa là "ngân hàng" vừa là "bờ sông". Một câu điền từ
-- lấy ngữ cảnh ngân hàng mà lại chấm theo nghĩa bờ sông thì sai.
-- Hiện questions chỉ gắn với word_id nên không phân biệt được.
--
-- ẢNH HƯỞNG TỚI CODE HIỆN TẠI: KHÔNG CÓ. Cột cho phép NULL và toàn bộ
-- câu cũ giữ NULL = "áp dụng cho mọi nghĩa của từ" (hành vi y như cũ).
-- Khi nào bạn muốn soạn câu riêng cho từng nghĩa thì mới cần dùng tới.
--
-- on delete set null (KHÔNG phải cascade): xoá 1 nghĩa thì câu hỏi vẫn
-- còn, chỉ mất liên kết. Xoá cascade sẽ làm bay câu bạn đã soạn công phu.
-- ---------------------------------------------------------------------
alter table questions
  add column if not exists sense_id uuid references word_senses(id) on delete set null;

create index if not exists idx_questions_sense on questions(sense_id) where sense_id is not null;

comment on column questions.sense_id is
  'Câu hỏi này kiểm tra NGHĨA nào của từ. NULL = áp dụng cho mọi nghĩa (mặc định, và là trạng thái của toàn bộ câu soạn trước 05/08/2026).';


-- ---------------------------------------------------------------------
-- B2. MỞ RỘNG DANH SÁCH DẠNG CÂU HỎI
--
-- QUYẾT ĐỊNH: GIỮ CHECK constraint, KHÔNG tạo bảng question_types.
-- Lý do chọn phương án này cho đúng dự án của bạn:
--   • Dạng bài không phải dữ liệu người dùng nhập — nó gắn chặt với code
--     (mỗi dạng cần một hàm dựng câu và một màn hình riêng). Thêm dạng mới
--     luôn phải sửa code, nên để trong CSDL cũng chẳng tự động thêm được.
--   • Bảng riêng sẽ bắt mọi truy vấn phải JOIN thêm mà không đổi lại gì.
--   • CHECK vẫn chặn được giá trị gõ sai — đúng thứ ta cần.
--
-- Chỉ có 2 dạng LẤY CÂU TỪ KHO là cần nằm ở đây (cloze_mc dùng chung cho
-- cả "điền từ trắc nghiệm" và "điền từ tự gõ"). Các dạng còn lại
-- (chọn nghĩa, chọn đồng nghĩa, nối từ, nghe-viết) được TỰ SINH từ
-- word_senses nên không bao giờ có dòng trong bảng questions.
-- ---------------------------------------------------------------------
do $$
begin
  alter table questions drop constraint if exists questions_kind_check;
  alter table questions add constraint questions_kind_check check (kind in (
    'cloze_mc',        -- điền từ vào câu (dùng chung cho trắc nghiệm & tự gõ)
    'synonym_mc',      -- ĐÃ NGỪNG DÙNG từ V4 — giữ lại để câu cũ không vi phạm ràng buộc
    -- các dạng dự phòng cho sau này, thêm sẵn để lần sau không phải sửa CSDL:
    'definition_mc', 'spelling', 'matching', 'listen_and_type',
    'sentence_order', 'true_false'
  ));
end $$;


-- ---------------------------------------------------------------------
-- B3. THÊM updated_at CHO CÁC BẢNG NỘI DUNG + TRIGGER TỰ CẬP NHẬT
--
-- LÝ DO: hiện không biết được từ/câu hỏi sửa lần cuối lúc nào. Có cột này
-- thì sau muốn làm "đồng bộ khi có thay đổi" hay "xem lịch sử sửa" mới làm được.
-- Trigger tự ghi nên KHÔNG cần sửa code — code hiện tại không ghi tay cột này.
-- ---------------------------------------------------------------------
create or replace function tu_dong_cap_nhat_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array[
    'vocab_sets','vocab_words','word_senses','questions','vocab_set_groups'
  ] loop
    -- thêm cột nếu chưa có, giá trị ban đầu = ngày tạo cho hợp lý
    execute format('alter table %I add column if not exists updated_at timestamptz', t);
    execute format('update %I set updated_at = coalesce(updated_at, created_at, now()) where updated_at is null', t);
    execute format('alter table %I alter column updated_at set default now()', t);
    execute format('alter table %I alter column updated_at set not null', t);

    -- trigger tự cập nhật mỗi lần UPDATE
    execute format('drop trigger if exists trg_%s_updated_at on %I', t, t);
    execute format(
      'create trigger trg_%s_updated_at before update on %I
       for each row execute function tu_dong_cap_nhat_updated_at()', t, t);
  end loop;
end $$;

-- srs_states và study_sessions đã có sẵn cột updated_at từ V3 nhưng đang
-- phải ghi bằng tay trong code. Gắn trigger để không bao giờ quên nữa.
do $$
declare t text;
begin
  foreach t in array array['srs_states','study_sessions'] loop
    execute format('drop trigger if exists trg_%s_updated_at on %I', t, t);
    execute format(
      'create trigger trg_%s_updated_at before update on %I
       for each row execute function tu_dong_cap_nhat_updated_at()', t, t);
  end loop;
end $$;


-- =====================================================================
--  XONG PHASE B.
--
--  CÁCH HOÀN TÁC:
--    alter table questions drop column if exists sense_id;
--    drop trigger if exists trg_vocab_words_updated_at on vocab_words;  -- và tương tự các bảng khác
--    drop function if exists tu_dong_cap_nhat_updated_at();
--  (Không gỡ cột updated_at cũng chẳng sao — nó vô hại.)
-- =====================================================================
