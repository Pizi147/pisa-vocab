-- =====================================================================
--  SOI KHO TRƯỚC VÀ SAU KHI CHẠY V18  —  CHỈ ĐỌC, KHÔNG SỬA GÌ
-- =====================================================================
--  Dán cả file vào Supabase → SQL Editor → Run. Chạy được cả TRƯỚC lẫn SAU V18.
--
--  ⚠️ Supabase chỉ hiện kết quả của CÂU LỆNH CUỐI CÙNG. Nên cả file gom mọi mục
--     vào một bảng tạm rồi in MỘT LẦN ở cuối. (Xem BAT-DAU-TAI-DAY.md §6a-3sexies-2.)
--
--  ⚠️ Và KHÔNG viết thẳng tên cột mới. Postgres báo lỗi ngay lúc ĐỌC câu lệnh, nên
--     kho chưa có cột là cả file chết từ đó. Đọc qua to_jsonb().
--
-- ---------------------------------------------------------------------
--  MỤC 2 LÀ MỤC CẦN NHÌN. Nó trả lời đúng một câu:
--  "Khi em làm xong lần kiểm tra cuối của bậc 5, kho có GHI LẠI không?"
--  Trước V18 câu trả lời là KHÔNG, và không có lỗi nào hiện ra để ai biết.
-- =====================================================================
do $$
declare n bigint; co_cot bool; than text;
begin
  drop table if exists pg_temp.soi_v18;
  create temp table soi_v18 (stt numeric, muc text, kq text, chi_tiet text);

  -- ---- 1. Kho đang ở bản nào ----
  insert into soi_v18 values (1, '1. Phiên bản hàm ghi',
    case when to_regprocedure('phien_ban_ghi_luot()') is null then 'CHƯA có hàm — chạy V13 → V17 trước'
         when phien_ban_ghi_luot() >= 18 then 'OK — đã chạy V18'
         else 'CHƯA chạy V18 (đang ở bản ' || phien_ban_ghi_luot() || ')' end, null);

  -- ---- 2. Hàm ghi lượt có lưu dấu hoàn tất bậc 5 không ----
  -- Đây là mục của cả file. Đọc thẳng thân hàm đang chạy trong kho, không tin
  -- vào số phiên bản: số phiên bản là thứ mình tự khai, thân hàm là sự thật.
  select prosrc into than from pg_proc where proname = 'ghi_luot_tra_loi_v15' limit 1;
  insert into soi_v18 values (2, '2. Hàm ghi lượt có lưu dấu hoàn tất bậc 5?',
    case when than is null then 'CHƯA có hàm ghi_luot_tra_loi_v15 — chạy V15 trước đã'
         when position('hoan_tat_bac_5' in than) > 0 then 'CÓ — dấu hoàn tất được lưu xuống kho'
         else 'KHÔNG — kho ÂM THẦM BỎ QUA dấu hoàn tất. Từ bậc 5 quay lại 30 ngày một lần MÃI MÃI.'
    end,
    case when than is null or position('hoan_tat_bac_5' in than) > 0 then null
         else 'Web đã gửi ngày hoàn tất xuống nhưng danh sách cột của hàm ghi không có cột đó. Không có thông báo lỗi nào.' end);

  -- ---- 3. Cột hoan_tat_bac_5 (V17) ----
  select exists (select 1 from information_schema.columns
                  where table_name = 'srs_states' and column_name = 'hoan_tat_bac_5')
    into co_cot;
  insert into soi_v18 values (3, '3. Cột hoan_tat_bac_5',
    case when co_cot then 'đã có (từ V17)' else 'CHƯA CÓ — phải chạy V17 trước V18' end, null);

  -- ---- 4. Từ đang ở bậc 5 ----
  select count(*) into n from srs_states where stage = 5;
  insert into soi_v18 values (4, '4. Từ đang ở bậc 5',
    n || ' từ — đây là những từ sẽ đi qua lần kiểm tra cuối', null);

  -- ---- 5. Bậc 5 và ĐÃ TỚI HẠN kiểm tra cuối ----
  select count(*) into n from srs_states
   where stage = 5 and next_review_date is not null
     and next_review_date <= (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  insert into soi_v18 values (5, '5. Bậc 5 đã tới hạn kiểm tra cuối',
    n || ' từ — sẽ hiện ra ở buổi ôn gần nhất. Trả lời đúng là XONG HẲN (sau khi có V18).', null);

  -- ---- 6. Đã qua kiểm tra cuối ----
  -- ⚠️ Đọc qua to_jsonb: viết thẳng s.hoan_tat_bac_5 là kho chưa chạy V17 sẽ chết.
  if co_cot then
    execute 'select count(*) from srs_states s where to_jsonb(s)->>''hoan_tat_bac_5'' is not null'
      into n;
    insert into soi_v18 values (6, '6. Từ đã qua kiểm tra cuối',
      case when n = 0 then '0 từ — bình thường nếu chưa có em nào tới hạn kể từ khi cài V18'
           else n || ' từ đã thuộc hoàn toàn' end,
      case when n = 0 then 'Nếu mục 5 có từ tới hạn mà mục này vẫn 0 sau vài buổi học, tức là dấu KHÔNG được lưu.' end);
  else
    insert into soi_v18 values (6, '6. Từ đã qua kiểm tra cuối', 'chưa có cột, mục này bỏ qua', null);
  end if;

  -- ---- 7. V18 KHÔNG được sửa dòng nào ----
  -- Chạy file này trước và sau V18 rồi so hai con số. Khác nhau là V18 đã đụng
  -- vào dữ liệu — sai, vì V18 chỉ thay hàm.
  select count(*) into n from srs_states;
  insert into soi_v18 values (7, '7. Tổng số dòng srs_states',
    n || ' dòng', 'Chạy file này TRƯỚC và SAU V18: con số phải Y HỆT. V18 chỉ thay hàm, không sửa dữ liệu.');
end $$;

select muc as "MỤC", kq as "KẾT QUẢ", chi_tiet as "CHI TIẾT"
  from soi_v18 order by stt;
