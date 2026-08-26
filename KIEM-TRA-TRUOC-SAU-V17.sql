-- =====================================================================
--  SOI KHO TRƯỚC VÀ SAU KHI CHẠY V17  —  CHỈ ĐỌC, KHÔNG SỬA GÌ
-- =====================================================================
--  Dán cả file vào Supabase → SQL Editor → Run. Chạy được cả TRƯỚC lẫn SAU V17.
--
--  ⚠️ Supabase chỉ hiện kết quả của CÂU LỆNH CUỐI CÙNG. Nên cả file gom mọi mục
--     vào một bảng tạm rồi in MỘT LẦN ở cuối. Đừng tách ra thành nhiều câu select
--     — sáu mục đầu sẽ biến mất và bạn tưởng chúng rỗng. (Đã dính đúng lỗi này với
--     file soi V15, xem BAT-DAU-TAI-DAY.md §6a-3sexies-2.)
--
--  ⚠️ Và KHÔNG viết thẳng tên cột mới. Postgres báo lỗi ngay lúc ĐỌC câu lệnh, nên
--     kho chưa chạy V17 là cả file chết từ đó. Đọc qua to_jsonb().
-- =====================================================================
do $$
declare n bigint; co_cot bool;
begin
  -- ⚠️ KHÔNG dùng `on commit drop`: psql chạy từng câu lệnh trong một giao dịch
  -- riêng, nên bảng bị xoá ngay sau khi tạo và câu sau báo "relation does not
  -- exist". Dựng trong cùng khối DO như file soi V16.
  drop table if exists pg_temp.soi_v17;
  create temp table soi_v17 (stt numeric, muc text, kq text, chi_tiet text);
  -- ---- 1. Kho đang ở bản nào ----
  insert into soi_v17 values (1, '1. Phiên bản hàm ghi',
    case when to_regprocedure('phien_ban_ghi_luot()') is null then 'CHƯA có hàm — chạy V13 → V16 trước'
         when phien_ban_ghi_luot() >= 17 then 'OK — đã chạy V17'
         else 'CHƯA chạy V17 (đang ở bản ' || phien_ban_ghi_luot() || ')' end, null);

  -- ---- 2. Cột hoan_tat_bac_5 ----
  select exists (select 1 from information_schema.columns
                  where table_name = 'srs_states' and column_name = 'hoan_tat_bac_5')
    into co_cot;
  insert into soi_v17 values (2, '2. Cột hoan_tat_bac_5',
    case when co_cot then 'đã có' else 'CHƯA CÓ (chỉ có sau khi chạy V17)' end, null);

  -- ---- 3. Từ đang ở bậc 5 ----
  select count(*) into n from srs_states where stage = 5;
  insert into soi_v17 values (3, '3. Từ đang ở bậc 5',
    n || ' từ — đây là những từ sẽ đi qua lần kiểm tra cuối', null);

  -- ---- 4. Bậc 5 và ĐÃ TỚI HẠN kiểm tra cuối ----
  -- Những từ này sẽ hiện ra trong buổi ôn gần nhất của em. Trả lời đúng là xong hẳn.
  select count(*) into n from srs_states
   where stage = 5 and next_review_date is not null
     and next_review_date <= (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  insert into soi_v17 values (4, '4. Bậc 5 đã tới hạn kiểm tra cuối',
    n || ' từ — sẽ hiện ra ở buổi ôn gần nhất, KHÔNG bị đánh dấu sẵn', null);

  -- ---- 5. Đã qua kiểm tra cuối ----
  -- ⚠️ Đọc qua to_jsonb: viết thẳng a.hoan_tat_bac_5 là kho chưa chạy V17 sẽ chết.
  if co_cot then
    execute 'select count(*) from srs_states s where to_jsonb(s)->>''hoan_tat_bac_5'' is not null'
      into n;
    insert into soi_v17 values (5, '5. Từ đã qua kiểm tra cuối',
      case when n = 0 then '0 từ — đúng như mong đợi ngay sau khi cài (chưa em nào làm bài kiểm tra cuối)'
           else n || ' từ đã thuộc hoàn toàn' end, null);
  else
    insert into soi_v17 values (5, '5. Từ đã qua kiểm tra cuối',
      'CHƯA chạy V17 — chưa có cột, mục này bỏ qua', null);
  end if;

  -- ---- 6. Từ đã cho nghỉ (để không nhầm với "thuộc hoàn toàn") ----
  select count(*) into n from srs_states where is_retired;
  insert into soi_v17 values (6, '6. Từ đã CHO NGHỈ (is_retired)',
    n || ' từ — chuyện KHÁC HẲN "thuộc hoàn toàn", V17 không đụng tới', null);

  -- ---- 6b. Hàm lưu từ nguyên khối ----
  insert into soi_v17 values (6.5, '6b. Hàm luu_tu_va_nghia_v17',
    case when to_regprocedure('luu_tu_va_nghia_v17(uuid,text,text,jsonb,uuid[],uuid,uuid[])') is null
         then 'CHƯA CÓ (chỉ có sau khi chạy V17) — sửa từ/nghĩa vẫn đi hai lệnh rời nhau'
         else 'đã có — sửa từ và xử lý câu đi chung một giao dịch' end, null);

  -- ---- 7. Chỉ mục idx_srs_hoan_tat_bac_5 ----
  insert into soi_v17 values (7, '7. Chỉ mục idx_srs_hoan_tat_bac_5',
    case when exists (select 1 from pg_indexes where indexname = 'idx_srs_hoan_tat_bac_5')
         then 'đã có' else 'CHƯA CÓ (chỉ có sau khi chạy V17)' end, null);
end $$;

select muc as "MỤC", kq as "KẾT QUẢ", chi_tiet as "CHI TIẾT"
  from soi_v17 order by stt;
