-- ============================================================
-- KIỂM TRA SAU KHI ĐÃ CHẠY V13 — CHỈ ĐỌC, KHÔNG SỬA GÌ
-- ============================================================
--
--   CÁCH DÙNG: Supabase → SQL Editor → dán CẢ FILE → Run.
--
-- ⚠️ File này TUYỆT ĐỐI KHÔNG GHI gì. Không có một lệnh insert/update/delete
--    nào. Chạy bao nhiêu lần, chạy giữa giờ học sinh đang làm bài cũng an toàn.
--
-- Mục đích: V13 đã sửa dữ liệu thật (4 dòng nhóm A, 85 dòng nhóm B). Việc sửa đó
-- KHÔNG lưu lại giá trị cũ, nên không có cách nào "hoàn tác" chính xác. Thứ làm
-- được là ĐỐI CHIẾU LẠI với dữ liệu gốc (bảng câu trả lời) để xem có dòng nào bị
-- sửa oan không.
--
-- ------------------------------------------------------------
-- ĐỌC KẾT QUẢ THẾ NÀO
-- ------------------------------------------------------------
-- Cột `muc_do` chia làm ba mức:
--
--   CHẮC CHẮN SAI    → có bằng chứng rõ ràng là dòng này đang sai. Cần xử lý.
--   NGHI NGỜ         → dấu hiệu bất thường nhưng chưa đủ kết luận. PG xem tay.
--   KHÔNG ĐỦ BẰNG CHỨNG → biết là có khả năng, nhưng dữ liệu gốc không nói được.
--
-- ⚠️ GIỚI HẠN PHẢI NÓI RÕ: V13 không ghi nhật ký thay đổi, nên với những dòng
--    nhóm A đã bị hạ về bậc 0, ta CHỈ có thể suy lại từ bảng câu trả lời. Nếu một
--    dòng vốn ở bậc 1 vì lý do khác mà bảng câu trả lời không ghi lại (ví dụ dữ
--    liệu từ trước khi có bảng đó), thì KHÔNG có cách nào biết. Những dòng như
--    vậy được xếp vào "KHÔNG ĐỦ BẰNG CHỨNG" chứ không đoán bừa.
-- ============================================================

with

-- Lượt trả lời "thật" = không phải lượt chơi game.
luot_that as (
  select a.*
  from question_attempts a
  where coalesce(a.exercise_kind, '') <> 'game'
),

-- Đếm theo từng (học sinh, từ): tổng số lượt, số lượt KHÔNG phải bỏ qua.
dem_luot as (
  select student_id, word_id,
         count(*)                                          as tong,
         count(*) filter (where result <> 'skipped')        as that_su,
         min(answered_at)                                   as lan_dau,
         max(answered_at)                                   as lan_cuoi
  from luot_that
  group by student_id, word_id
),

-- ============================================================
-- 2. NHÓM C — PHIÊN BỊ ĐÁNH DẤU XONG. CÓ ĐỦ CÂU TRẢ LỜI KHÔNG?
-- ============================================================
-- V13 đóng những phiên có current_index >= số câu. Nhưng current_index chỉ là
-- một con số đếm; nó KHÔNG chứng minh mọi câu đã được ghi thành công. Đối chiếu
-- với số câu trả lời thật sự có trong phiên đó.
phien_xong as (
  select s.id, s.student_id, s.kind, s.mode, s.session_date,
         jsonb_array_length(s.question_order) as so_cau,
         (select count(*) from luot_that a where a.session_id = s.id) as so_tra_loi
  from study_sessions s
  where s.status = 'completed'
    and jsonb_typeof(s.question_order) = 'array'
    and jsonb_array_length(s.question_order) > 0
),

-- ============================================================
-- 3. MÂU THUẪN GIỮA CÁC BẢNG
-- ============================================================
mau_thuan as (
  select r.student_id, r.word_id, r.stage, r.correct_days, r.lapses,
         r.last_result_date, r.auto_qua_han, r.is_retired, r.self_retired,
         coalesce(d.that_su, 0) as so_luot_that,
         d.lan_cuoi
  from srs_states r
  left join dem_luot d on d.student_id = r.student_id and d.word_id = r.word_id
)

-- ------------------------------------------------------------
-- A1. Bậc 0 nhưng em ĐÃ TỪNG trả lời thật → V13 có thể đã hạ oan
-- ------------------------------------------------------------
select 'A1. bậc 0 mà em đã từng trả lời thật' as muc,
       'CHẮC CHẮN SAI'                        as muc_do,
       s.display_name                         as hoc_sinh,
       w.term                                 as tu,
       m.so_luot_that::text || ' lượt trả lời thật (không tính bỏ qua)' as bang_chung,
       'Dòng này đang ở bậc 0 và không có ngày trả lời, nhưng bảng câu trả lời '
       || 'cho thấy em ĐÃ trả lời thật. Cần đưa lại vào lịch học.' as ghi_chu
from mau_thuan m
join students s    on s.id = m.student_id
join vocab_words w on w.id = m.word_id
where coalesce(m.stage, 0) = 0
  and m.last_result_date is null
  and m.so_luot_that > 0
  and m.is_retired = false and m.self_retired = false

union all

-- ------------------------------------------------------------
-- A2. Bậc 0, chỉ có lượt bỏ qua → V13 sửa ĐÚNG, chỉ liệt kê cho PG yên tâm
-- ------------------------------------------------------------
select 'A2. bậc 0, chỉ có lượt bỏ qua (V13 sửa đúng)',
       'KHÔNG ĐỦ BẰNG CHỨNG',
       s.display_name, w.term,
       m.so_luot_that::text || ' lượt thật · ' || coalesce(d2.tong, 0)::text || ' lượt tổng',
       'Đúng như luật của V13. Không có gì phải làm. Từ này sẽ tự vào lịch học bù '
       || 'nếu thuộc bộ giao đang quá hạn.'
from mau_thuan m
join students s    on s.id = m.student_id
join vocab_words w on w.id = m.word_id
left join dem_luot d2 on d2.student_id = m.student_id and d2.word_id = m.word_id
where coalesce(m.stage, 0) = 0
  and m.last_result_date is null
  and m.so_luot_that = 0
  and coalesce(d2.tong, 0) > 0
  and m.is_retired = false and m.self_retired = false

union all

-- ------------------------------------------------------------
-- C1. Phiên ghi là XONG mà số câu trả lời ÍT HƠN số câu của phiên
-- ------------------------------------------------------------
select 'C1. phiên đánh dấu xong mà thiếu câu trả lời',
       case when p.so_tra_loi = 0 then 'CHẮC CHẮN SAI' else 'NGHI NGỜ' end,
       s.display_name,
       coalesce(p.mode, p.kind) || ' · ' || p.session_date::text,
       p.so_tra_loi::text || '/' || p.so_cau::text || ' câu đã ghi',
       case when p.so_tra_loi = 0
            then 'Phiên ghi là XONG nhưng KHÔNG có câu trả lời nào — lượt này không '
                 || 'phản ánh việc học nào cả.'
            else 'Phiên ghi là XONG nhưng thiếu câu trả lời. Có thể em bấm nhanh và '
                 || 'một vài lượt ghi hụt, hoặc phiên bị đóng sớm.' end
from phien_xong p
join students s on s.id = p.student_id
where p.so_tra_loi < p.so_cau

union all

-- ------------------------------------------------------------
-- B1. Có mốc leo lại bậc mà lịch sử KHÔNG cho thấy vừa tụt
-- ------------------------------------------------------------
-- V13 nhóm B đặt recover_stage = stage + 1 khi lượt đầu ngày gần nhất SAI và
-- lượt trước đó ĐÚNG. Kiểm tra lại chính điều kiện đó trên dữ liệu hiện tại.
select 'B1. có mốc leo lại mà lịch sử không khớp',
       'NGHI NGỜ',
       s.display_name, w.term,
       'bậc ' || r.stage::text || ' · mốc ' || r.recover_stage::text,
       'Mốc leo lại nói từ này vừa tụt từ bậc ' || r.recover_stage::text
       || ', nhưng lượt đầu ngày gần nhất KHÔNG phải là trả lời sai. Không hại gì '
       || '(mốc chỉ giúp leo lại nhanh hơn), nhưng đáng để biết.'
from srs_states r
join students s    on s.id = r.student_id
join vocab_words w on w.id = r.word_id
where r.recover_stage is not null
  and not exists (
    select 1 from luot_that a
    where a.student_id = r.student_id and a.word_id = r.word_id
      and a.is_first_of_day = true
      and a.result = 'wrong'
      and a.answered_at = (select max(a2.answered_at) from luot_that a2
                            where a2.student_id = r.student_id and a2.word_id = r.word_id
                              and a2.is_first_of_day = true)
  )

union all

-- ------------------------------------------------------------
-- D1. Cột recover_stage đang bị bản web CŨ xoá dần
-- ------------------------------------------------------------
-- Hàm V13 hiện ghi đè recover_stage vô điều kiện. Bản web CŨ không gửi cột đó,
-- nên mỗi lượt trả lời đầu ngày của bản web cũ sẽ XOÁ mốc vừa được V13 dọn.
-- Đếm những dòng ĐÁNG LẼ phải có mốc (theo đúng luật nhóm B) mà hiện đang trống.
select 'D1. mốc leo lại đã bị xoá mất sau khi V13 chạy',
       'CHẮC CHẮN SAI',
       s.display_name, w.term,
       'bậc ' || r.stage::text || ' · mốc đang TRỐNG',
       'Theo lịch sử trả lời thì từ này vừa tụt một bậc nên phải có mốc leo lại, '
       || 'nhưng cột đang trống. Nguyên nhân: bản web cũ ghi đè mất. V14 sẽ vá hàm '
       || 'và dọn lại nhóm này.'
from srs_states r
join students s    on s.id = r.student_id
join vocab_words w on w.id = r.word_id
where r.recover_stage is null
  and r.stage between 1 and 4
  and coalesce(r.lapses, 0) >= 1
  and exists (
    select 1 from luot_that a
    where a.student_id = r.student_id and a.word_id = r.word_id
      and a.is_first_of_day = true and a.result = 'wrong'
      and a.answered_at = (select max(a2.answered_at) from luot_that a2
                            where a2.student_id = r.student_id and a2.word_id = r.word_id
                              and a2.is_first_of_day = true)
  )

order by muc_do, muc, hoc_sinh, tu;
