-- =====================================================================
--  V21 — BA HÀM TÓM TẮT, ĐỂ WEB HỎI MỘT LƯỢT THAY VÌ BA MƯƠI LƯỢT
-- =====================================================================
--  ⚠️ CHƯA CHẠY TRÊN KHO THẬT. Hỏi kho:  select phien_ban_ghi_luot();  → 20 là chưa.
--
--  DÁN CẢ FILE vào Supabase → SQL Editor → Run. Chạy lại nhiều lần cũng không sao.
--  KHÔNG sửa một dòng dữ liệu nào. Chỉ THÊM ba hàm CHỈ ĐỌC.
--
-- ---------------------------------------------------------------------
--  VÌ SAO — VÀ VÌ SAO BA LẦN ĐOÁN TRƯỚC ĐỀU SAI
-- ---------------------------------------------------------------------
--  PG báo web chậm suốt từ 27/08/2026. Tôi đã đoán sai ba lần: số câu truy vấn,
--  thiếu chỉ mục, rồi máy chủ thư viện jsDelivr. Ảnh chụp bảng mạng của PG bác bỏ
--  cả ba: thư viện tải mất 3 mili-giây, kho chỉ 16 MB.
--
--  Con số THẬT trong ảnh là dòng cuối cùng: "255 requests". Web đi hỏi kho 255 lần
--  cho MỘT lần mở trang. Mỗi lần hỏi, trình duyệt phải đi HAI vòng (một vòng xin
--  phép CORS, một vòng lấy dữ liệu). Từ Việt Nam sang máy chủ Supabase mỗi vòng
--  vài trăm mili-giây. Nhân lên là ra đúng 30 giây PG ngồi chờ.
--
--  Đo lại bằng máy (bộ phép thử "SỐ LƯỢT ĐI MẠNG" trong kiem-thu.js) với quy mô
--  giống lớp của PG — 33 em, 12.000 dòng srs_states, 20.000 lượt trả lời:
--
--       Tổng quan        47 lượt        Kho câu hỏi       3 lượt
--       Lớp & Học sinh   46 lượt        Mở một bộ         4 lượt
--       Tiến độ          36 lượt
--       Trang chủ của em 36 lượt
--
--  ⚠️ ĐÂY LÀ CHỖ KHỚP VỚI ĐIỀU PG NÓI. PG bảo: "Tất cả các trang ở admin đều chậm,
--  NGOẠI TRỪ trang tiến độ và trang kho câu hỏi." Đúng hai trang ít lượt nhất.
--  (Tiến độ nhanh vì PG luôn mở nó SAU Tổng quan nên nó dùng lại bộ nhớ đệm 25 giây.)
--
--  VÌ SAO NHIỀU LƯỢT ĐẾN THẾ: PostgREST cắt cứng mỗi lượt trả về tối đa 1000 dòng
--  (Supabase → Settings → API → "Max rows"). 12.000 dòng srs_states = 12 lượt. Web
--  phải xin từng nghìn một, nối đuôi nhau.
--
-- ---------------------------------------------------------------------
--  CÁCH CHỮA — VÀ MẸO ĐỂ THOÁT CHỐT 1000 DÒNG
-- ---------------------------------------------------------------------
--  Chốt "Max rows" đếm SỐ DÒNG trả về. Một hàm trả về MỘT dòng duy nhất — mà dòng
--  ấy chứa cả một mảng JSON hàng nghìn phần tử — thì chỉ là 1 dòng, không bị cắt.
--  Nhờ vậy: 12 lượt đi mạng gộp lại còn 1.
--
--  Ba hàm dưới đây đều CHỈ ĐỌC (stable), chạy với quyền của người gọi (KHÔNG dùng
--  security definer), nên chúng không mở thêm cửa nào: những bảng này web vốn đã
--  đọc thẳng được rồi.
--
--  ⚠️ WEB VẪN CHẠY ĐƯỢC KHI CHƯA CHẠY FILE NÀY. Không thấy hàm thì web tự quay về
--  lối đọc từng nghìn dòng như cũ — chỉ là chậm. Chuông trang thầy/cô sẽ nhắc.
--
-- ---------------------------------------------------------------------
--  NGÀY GIỜ: LUÔN LÀ GIỜ VIỆT NAM, KHÔNG BAO GIỜ LÀ GIỜ MÁY CHỦ
-- ---------------------------------------------------------------------
--  ⚠️ TUYỆT ĐỐI KHÔNG dùng current_date hay now()::date trong file này. Máy chủ
--  Supabase chạy giờ UTC: từ 17h chiều Việt Nam trở đi, UTC vẫn còn là hôm qua.
--  Dùng giờ máy chủ là mọi ô "hôm nay" của PG sai đúng một ngày, mỗi buổi tối.
--  Cả file quy ngày bằng ĐÚNG MỘT công thức: (answered_at + 7 giờ) rồi mới lấy ngày.
--  Đó cũng đúng công thức hàm ngayVN trong common.js đang dùng.
-- =====================================================================


-- =====================================================================
--  PHẦN 0 — CANH GÁC
-- =====================================================================
do $canhgac$
begin
  if to_regprocedure('phien_ban_ghi_luot()') is null then
    raise exception 'Kho này chưa có hàm phien_ban_ghi_luot(). Chạy V13 → V20 trước đã.';
  end if;
  if phien_ban_ghi_luot() < 20 then
    raise exception 'Kho đang ở bản %, cần ít nhất 20. Chạy V20 trước đã.', phien_ban_ghi_luot();
  end if;
  -- Hàm tóm tắt srs đọc cột hoan_tat_bac_5 (V17/V18). Thiếu cột thì hàm sẽ nổ lúc
  -- gọi chứ không phải lúc tạo — bắt ngay ở đây cho biết đường mà chạy V18.
  if not exists (select 1 from information_schema.columns
                 where table_name = 'srs_states' and column_name = 'hoan_tat_bac_5') then
    raise exception 'Bảng srs_states chưa có cột hoan_tat_bac_5. Chạy V17 và V18 trước đã.';
  end if;
end $canhgac$;


-- =====================================================================
--  PHẦN 1 — TÓM TẮT LƯỢT TRẢ LỜI THEO TỪNG NGÀY
-- =====================================================================
--  Thay cho ba câu đọc nặng nhất trang thầy/cô: "att:14", "att:30", và dữ liệu
--  biểu đồ hoạt động. Cả ba đều tải HÀNG CHỤC NGHÌN dòng lượt trả lời về máy PG
--  rồi chỉ để ĐẾM. Đếm là việc của kho, không phải việc của trình duyệt.
--
--  Trả về mảng, mỗi phần tử: { student_id, ngay, tong, dung }
--  Cỡ thật: 33 em × 30 ngày = tối đa ~1000 phần tử, nén lại chỉ vài chục KB.
--  (Cả trang thầy/cô dùng CHUNG một cửa sổ 30 ngày — xem ADMIN_NGAY_LUOT trong
--  engine3.js — rồi màn hình nào cần hẹp hơn thì tự lọc dưới máy.)
--
--  ⚠️ Chỉ mục idx_attempts_time (answered_at desc) do V19 tạo là thứ giữ cho câu này
--  nhanh. Đừng bỏ nó.
create or replace function tom_tat_luot_theo_ngay(p_tu timestamptz)
returns json
language sql
stable
as $ham$
  select coalesce(json_agg(ket), '[]'::json)
  from (
    select a.student_id,
           -- ⚠️ +7 giờ RỒI mới lấy ngày. Xem chú thích "NGÀY GIỜ" ở đầu file.
           to_char((a.answered_at at time zone 'UTC' + interval '7 hours')::date,
                   'YYYY-MM-DD') as ngay,
           count(*)::int as tong,
           count(*) filter (where a.result = 'correct')::int as dung
    from question_attempts a
    where a.answered_at >= p_tu
    group by a.student_id, 2
  ) ket;
$ham$;


-- =====================================================================
--  PHẦN 2 — TOÀN BỘ TRẠNG THÁI HỌC, GỌN TRONG MỘT LƯỢT
-- =====================================================================
--  ⚠️ HÀM NÀY CỐ TÌNH KHÔNG TÍNH TOÁN GÌ. Nó trả về ĐÚNG những dòng mà web vẫn
--  tự đọc, đúng những cột ấy — chỉ khác là gói cả vào một lượt thay vì 12 lượt.
--
--  Vì sao không gộp sẵn thành "số từ đã thuộc / đến hạn" cho nhẹ hơn nữa: luật
--  "thế nào là đã thuộc", "thế nào là đến hạn" đang nằm trong engine3.js (hàm
--  nhomTuChoGiaoVien, denHanRoi). Chép luật ấy sang SQL là có HAI bản luật, và
--  sớm muộn sửa một bên quên bên kia — đúng loại lỗi "hai nơi nói hai đằng" mà
--  dự án này đã dính nhiều lần. Một bản luật, ở JS. Kho chỉ đưa dữ liệu thô.
--
--  ⚠️ Danh sách cột phải khớp SRS_COT_CO_BAN trong engine3.js. Thêm cột mới ở đó
--  thì thêm cả ở đây, không thì màn hình nhận undefined mà không báo lỗi gì.
create or replace function srs_tat_ca()
returns json
language sql
stable
as $ham$
  select coalesce(json_agg(ket), '[]'::json)
  from (
    select s.id,
           s.student_id,
           s.word_id,
           s.stage,
           s.correct_days,
           s.lapses,
           s.is_retired,
           s.self_retired,
           to_char(s.next_review_date, 'YYYY-MM-DD') as next_review_date,
           s.auto_qua_han,
           s.hoan_tat_bac_5,
           s.recover_stage
    from srs_states s
  ) ket;
$ham$;


-- =====================================================================
--  PHẦN 3 — LƯỢT ĐẦU NGÀY GẦN NHẤT CỦA TỪNG TỪ
-- =====================================================================
--  Đây là truy vấn NẶNG NHẤT cả web: "fod:all" — mọi lượt ĐẦU NGÀY của mọi em
--  trong 150 ngày, dùng để tính "mức nhớ" của từng từ.
--
--  Nhưng công thức mức nhớ (memoryPercentV3) chỉ nhìn accuracy_window_reviews lượt
--  GẦN NHẤT của mỗi từ — mặc định là 5. Mọi dòng cũ hơn tải về rồi vứt đi.
--
--  ⚠️ VÀ NÓ CÒN SỬA MỘT LỖI TÍNH SAI ĐANG CÓ THẬT.
--  Ngày 27/08/2026 tôi đổi câu này sang sắp theo id (để lật trang bằng mốc). Nhưng
--  id là uuid — sắp theo id là sắp NGẪU NHIÊN. Từ lúc đó "5 lượt gần nhất" thật ra
--  là "5 lượt bất kỳ trong 150 ngày", nên ô "đã thuộc" của PG hiện con số sai mà
--  không có dấu hiệu gì. Hàm này sắp theo answered_at desc — đúng nghĩa GẦN NHẤT.
--
--  Trả về mảng, mỗi phần tử: { student_id, word_id, t: tổng lượt, d: số lượt đúng }
--  Chỉ cần hai con số ấy, vì công thức chỉ dùng tỉ lệ đúng/tổng.
create or replace function fod_gan_day(p_tu timestamptz, p_so int)
returns json
language sql
stable
as $ham$
  -- ⚠️ BÍ DANH PHẢI KHÁC MỌI TÊN CỘT. Bản đầu tiên đặt bí danh là "t" trong khi
  -- có sẵn một cột cũng tên "t" — PostgreSQL hiểu "gom bí danh" thành "gom CỘT t", nên
  -- hàm trả về [1,2,1,...] thay vì mảng đối tượng, và web nhận rác mà không có lỗi nào.
  -- Phép thử SQL bắt được, nhưng chỉ vì nó SO TỪNG CON SỐ chứ không chỉ hỏi "có chạy
  -- không". Đặt bí danh "ket" cho không đụng gì.
  select coalesce(json_agg(ket), '[]'::json)
  from (
    select x.student_id,
           x.word_id,
           count(*)::int as t,
           count(*) filter (where x.result = 'correct')::int as d
    from (
      select a.student_id, a.word_id, a.result,
             row_number() over (partition by a.student_id, a.word_id
                                order by a.answered_at desc) as rn
      from question_attempts a
      where a.is_first_of_day
        and a.answered_at >= p_tu
    ) x
    where x.rn <= greatest(1, p_so)
    group by x.student_id, x.word_id
  ) ket;
$ham$;


-- =====================================================================
--  PHẦN 4 — QUYỀN GỌI
-- =====================================================================
-- Cả ba hàm chạy với quyền NGƯỜI GỌI (mặc định, không security definer), nên
-- chúng không cho ai xem thêm thứ gì so với hiện nay.
grant execute on function tom_tat_luot_theo_ngay(timestamptz) to anon;
grant execute on function tom_tat_luot_theo_ngay(timestamptz) to authenticated;
grant execute on function srs_tat_ca() to anon;
grant execute on function srs_tat_ca() to authenticated;
grant execute on function fod_gan_day(timestamptz, int) to anon;
grant execute on function fod_gan_day(timestamptz, int) to authenticated;


-- =====================================================================
--  PHẦN 5 — BÁO PHIÊN BẢN
-- =====================================================================
create or replace function phien_ban_ghi_luot() returns int
language sql immutable as $v$ select 21 $v$;

grant execute on function phien_ban_ghi_luot() to anon;
grant execute on function phien_ban_ghi_luot() to authenticated;

do $xong$
begin
  raise notice 'V21 ĐÃ CÀI XONG. Thêm 3 hàm chỉ đọc. Không dòng dữ liệu nào bị sửa.';
end $xong$;
