-- =====================================================================
--  V23 — HAI CÂU ĐỌC NẶNG NHẤT CỦA CẢ WEB, GỬI XUỐNG KHO ĐẾM HỘ
-- =====================================================================
--  ⚠️ CHƯA CHẠY TRÊN KHO THẬT. Hỏi kho:  select phien_ban_ghi_luot();  → 22 là chưa.
--
--  DÁN CẢ FILE vào Supabase → SQL Editor → Run. Chạy lại nhiều lần cũng không sao.
--  KHÔNG sửa một dòng dữ liệu nào. Chỉ THÊM một hàm CHỈ ĐỌC.
--
-- ---------------------------------------------------------------------
--  VÌ SAO
-- ---------------------------------------------------------------------
--  Mỗi lần em mở trang chủ, web đọc `vocab_words (id, term, set_id)` cho MỌI bộ em
--  nhìn thấy — mà "bộ em nhìn thấy" = bộ được giao CỘNG **mọi bộ công khai của cả
--  trường**. Đo được 04/09/2026 trên đúng cỡ dữ liệu của PG (32 em · 3.000 từ · 25
--  bộ): 0,23 MB · 2 lượt đi mạng. Thêm 100 bộ cũ đã học xong: 0,29 MB · 3 lượt.
--
--  Nghĩa là: PG soạn thêm bộ, hoặc lớp học thêm một năm → trang của MỌI em nặng
--  thêm, dù em không đụng tới bộ nào trong số đó.
--
--  Nhưng danh mục ấy phục vụ HAI việc khác hẳn nhau:
--
--    1. DỰNG BÀI ÔN  — chỉ cần từ em thật sự đang học (có dòng srs_states) và từ
--                      của bài đang tới hạn. Vài trăm, không phải vài nghìn.
--    2. THẺ BỘ TỪ    — cần biết MỖI BỘ có bao nhiêu từ, để hiện "30 từ · 12 đã
--                      thuộc · 40%" và thanh tiến độ. Nhưng nó chỉ cần CON SỐ,
--                      không cần danh sách từ.
--
--  Cắt danh mục đi thì việc 1 nhẹ hẳn, còn việc 2 hỏng: mọi thẻ bộ cũ hiện "0 từ".
--  Hàm này gỡ đúng nút đó — trả về CON SỐ cho việc 2, và chỉ những từ CỦA EM cho
--  việc 1, gói cả hai trong ĐÚNG MỘT dòng.
--
-- ---------------------------------------------------------------------
--  MẸO THOÁT CHỐT 1000 DÒNG — GIỐNG V21 VÀ V22
-- ---------------------------------------------------------------------
--  Chốt "Max rows" của PostgREST đếm SỐ DÒNG trả về. Một hàm trả về MỘT dòng duy
--  nhất — mà dòng ấy chứa cả một mảng JSON — thì chỉ là 1 dòng, không bị cắt.
--
--  ⚠️ HÀM NÀY CỐ TÌNH KHÔNG BIẾT LUẬT NGHIỆP VỤ NÀO CẢ. Nó chỉ ĐẾM và GOM.
--  "Thế nào là đã thuộc", "thế nào là quá hạn", "từ nào vào bài ôn hôm nay" — tất
--  cả vẫn nằm nguyên trong JavaScript. Chép luật xuống SQL là mở đường cho hai bản
--  lệch nhau, và dự án này đã trả giá cho đúng lỗi ấy rồi (xem V22).
--
--  ⚠️ WEB VẪN CHẠY ĐƯỢC KHI CHƯA CHẠY FILE NÀY. Không thấy hàm thì web tự quay về
--  lối đọc cả danh mục như cũ — chỉ là nặng hơn. Đây là file CHỈ VỀ TỐC ĐỘ, không
--  mất kết quả học nào (xem KHO_BAN_CHI_TOC_DO trong engine3.js).
--
--  ⚠️ KHÔNG có ngày giờ nào trong file này, nên không có bẫy múi giờ như V21.
-- =====================================================================


-- =====================================================================
--  PHẦN 0 — CANH GÁC
-- =====================================================================
do $canhgac$
begin
  if to_regprocedure('phien_ban_ghi_luot()') is null then
    raise exception 'Kho này chưa có hàm phien_ban_ghi_luot(). Chạy V13 → V22 trước đã.';
  end if;
  if phien_ban_ghi_luot() < 22 then
    raise exception 'Kho đang ở bản %, cần ít nhất 22. Chạy V22 trước đã.', phien_ban_ghi_luot();
  end if;
end $canhgac$;


-- =====================================================================
--  PHẦN 1 — DANH MỤC TỪ CHO TRANG CHỦ CỦA MỘT EM
-- =====================================================================
--  Trả về MỘT đối tượng JSON gồm hai phần:
--
--    {
--      "dem":    [ { "set_id": …, "so_tu": 30 } ],       ← MỌI bộ, chỉ con số
--      "cua_em": [ { "id": …, "set_id": …, "term": … } ]  ← chỉ từ EM đã đụng tới
--    }
--
--  • `dem`    — đếm toàn bộ vocab_words theo bộ. Vài chục dòng, không đổi theo em.
--               Thẻ bộ từ lấy "tổng số từ" ở đây thay vì tự đếm danh sách.
--  • `cua_em` — mọi từ em có dòng srs_states, KHÔNG lọc bậc, KHÔNG lọc đã-cho-nghỉ.
--               Cố ý lấy đủ: thẻ bộ từ cần cả từ đã thuộc (để nói "đã xong bộ này")
--               lẫn từ đang chờ duyệt. Việc lọc "từ nào vào bài ôn" là của JavaScript.
--
--  Cỡ thật của PG: `dem` ~25 dòng, `cua_em` ~940 từ cho em nặng nhất — khoảng 85 KB
--  trong MỘT dòng, thay cho 3.000 từ / 255 KB / 2 lượt như hiện nay. Và quan trọng
--  hơn: **không phình theo kho từ của trường nữa.**
--
--  ⚠️ DÙNG hai truy vấn gộp bằng json_build_object, KHÔNG dùng truy vấn con lồng
--  trong từng dòng — cùng lý do đã ghi ở V22.
create or replace function tom_tat_tu_cua_em(p_student uuid)
returns json
language sql
stable
as $ham$
  select json_build_object(
    'dem', coalesce((
      select json_agg(json_build_object('set_id', d.set_id, 'so_tu', d.so_tu))
        from (select w.set_id, count(*)::int as so_tu
                from vocab_words w
               group by w.set_id) d
    ), '[]'::json),
    'cua_em', coalesce((
      select json_agg(json_build_object('id', w.id, 'set_id', w.set_id, 'term', w.term))
        from vocab_words w
       where exists (select 1 from srs_states s
                      where s.word_id = w.id and s.student_id = p_student)
    ), '[]'::json)
  );
$ham$;


-- =====================================================================
--  PHẦN 1b — "EM CÒN CÂU NÀO CHƯA LÀM ĐÚNG GẦN ĐÂY?"
-- =====================================================================
--  ⚠️ ĐÂY LÀ CÂU ĐỌC NẶNG NHẤT CÒN LẠI CỦA CẢ WEB. Đo 04/09/2026 trên đúng cỡ
--  dữ liệu của PG (32 em · 3.000 từ · 200.000 lượt trả lời):
--
--      question_attempts (id, student_id, question_id, exercise_kind)
--          →  3,78 MB · 14 lượt đi mạng, MỖI LẦN PG mở chuông
--
--  Trên đường truyền của PG (ảnh DevTools: 2,3 MB mất 54 giây, tức ~0,3 Mbps)
--  riêng câu này là gần MỘT PHÚT RƯỠI ngồi chờ. Số lượt tải đã cắt xong từ đợt
--  trước (149 → 14); thứ còn lại là DUNG LƯỢNG, và dung lượng thì chỉ có cách
--  bảo kho đếm hộ.
--
--  Chuông cần đúng một con số cho mỗi (em, từ, dạng bài): **bao nhiêu câu ĐANG
--  BẬT của từ đó em đã làm đúng sau mốc p_tu** — để trừ ra và biết em còn mấy câu.
--  Nay kho trả về đúng con số ấy thay vì cả trăm nghìn dòng lượt trả lời.
--
--  ⚠️ VÀ HÀM NÀY VẪN KHÔNG BIẾT LUẬT NGHIỆP VỤ NÀO.
--    • MỐC NGÀY (p_tu) do JavaScript tính và truyền xuống — luật
--      "câu đúng quá reuse_correct_after_days ngày là dùng lại được" ở lại trong
--      mocTaiDungCau, không chép xuống đây.
--    • CÁCH GỘP DẠNG BÀI (p_gop) cũng do JavaScript truyền xuống, dựng từ chính
--      hàm normAttemptKind. Ví dụ: {"cloze_mc":["cloze_mc","synonym_mc"],
--      "cloze_type":["cloze_type"]}. Kho chỉ áp đúng cái bảng nó được đưa.
--      Nhờ vậy đổi luật gộp thì chỉ sửa MỘT chỗ trong JavaScript, không có bản
--      thứ hai nằm dưới kho để lệch nhau.
--
--  ⚠️ ĐẾM THEO count(distinct question_id), KHÔNG phải count(*). Em làm đúng cùng
--  một câu ba lần vẫn chỉ là MỘT câu đã dùng. Và phải distinct SAU khi gộp dạng,
--  nếu không một câu vừa làm ở "cloze_mc" vừa ở "synonym_mc" sẽ bị trừ hai lần.
--
--  ⚠️ CHỈ ĐẾM CÂU ĐANG BẬT và ĐÚNG TỪ ẤY. Chuông trừ con số này khỏi danh sách
--  câu đang bật của từ; đếm cả câu đã tắt thì phép trừ ra số ÂM và chuông báo
--  "hết câu" cho một từ vẫn còn nguyên câu để làm.
create or replace function cau_dung_gan_day(p_tu timestamptz, p_gop json)
returns json
language sql
stable
as $ham$
  select coalesce(json_agg(json_build_object(
           's', t.student_id, 'w', t.word_id, 'k', t.k, 'n', t.n)), '[]'::json)
    from (
      select a.student_id,
             a.word_id,
             g.key                            as k,
             count(distinct a.question_id)::int as n
        from question_attempts a
        join questions q
          on q.id = a.question_id and q.is_active and q.word_id = a.word_id
        join json_each(p_gop) g
          on a.exercise_kind in (select json_array_elements_text(g.value))
       where a.result = 'correct'
         and a.question_id is not null
         and a.answered_at > p_tu
       group by a.student_id, a.word_id, g.key
    ) t;
$ham$;


-- =====================================================================
--  PHẦN 2 — QUYỀN GỌI
-- =====================================================================
-- Hàm chạy với quyền NGƯỜI GỌI (mặc định, KHÔNG security definer), nên nó không
-- cho ai xem thêm thứ gì so với hiện nay: hai bảng này web vốn đã đọc thẳng được.
grant execute on function tom_tat_tu_cua_em(uuid) to anon;
grant execute on function tom_tat_tu_cua_em(uuid) to authenticated;
grant execute on function cau_dung_gan_day(timestamptz, json) to anon;
grant execute on function cau_dung_gan_day(timestamptz, json) to authenticated;


-- =====================================================================
--  PHẦN 3 — BÁO PHIÊN BẢN
-- =====================================================================
create or replace function phien_ban_ghi_luot() returns int
language sql immutable as $v$ select 23 $v$;

grant execute on function phien_ban_ghi_luot() to anon;
grant execute on function phien_ban_ghi_luot() to authenticated;

do $xong$
begin
  raise notice 'V23 ĐÃ CÀI XONG. Thêm 2 hàm chỉ đọc. Không dòng dữ liệu nào bị sửa.';
end $xong$;
