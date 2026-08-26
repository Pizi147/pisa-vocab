-- =====================================================================
--  V17 — BẬC 5 CÓ MỘT LẦN KIỂM TRA CUỐI, QUA ĐƯỢC LÀ THÔI
-- =====================================================================
--  ⚠️ CHƯA CHẠY TRÊN KHO THẬT. Repo có file này KHÔNG có nghĩa kho đã chạy nó.
--     Hỏi kho bằng:  select phien_ban_ghi_luot();   → còn 16 là chưa chạy.
--
--  DÁN CẢ FILE VÀO Supabase → SQL Editor → Run. Chạy lại nhiều lần cũng không sao.
--
--  Trước khi chạy, dán KIEM-TRA-TRUOC-SAU-V17.sql (chỉ đọc) để soi kho.
--
-- ---------------------------------------------------------------------
--  CHUYỆN CỦA EM — vì sao cần file này
-- ---------------------------------------------------------------------
--  Em học từ "cat" từ tháng 3. Đúng hết mọi lần, lên tới bậc 5 — bậc cao nhất.
--  Nhưng cứ 30 ngày một lần nó lại nhảy ra bắt em ôn lại, MÃI MÃI. Sang tháng 12
--  vẫn thế. Danh sách ôn của em mỗi ngày một dày lên bằng đúng những từ em đã
--  thuộc từ lâu, còn từ mới thì bị chen mất chỗ.
--
--  Luật mới, đúng ba bước:
--    1. Lên bậc 5  → hẹn kiểm tra cuối sau 30 ngày (lịch sẵn có, không đổi gì).
--    2. Đúng ngày đó, từ hiện ra ĐÚNG MỘT LẦN.
--    3. Trả lời ĐÚNG → ghi dấu hoàn tất, từ đó không bao giờ tự vào bài ôn nữa.
--       Trả lời SAI  → không ghi dấu gì, chạy tiếp công thức cũ như mọi từ khác.
--
--  File này chỉ THÊM MỘT CỘT để nhớ bước 3. Không đụng vào công thức, không đụng
--  vào lịch ôn, không sửa một dòng dữ liệu nào đang có.
-- =====================================================================


-- =====================================================================
--  PHẦN 0 — CANH GÁC: KHO PHẢI ĐANG Ở V16
-- =====================================================================
-- Cài đè lên một kho chưa đủ V16 là để lại nửa vời: cột thì có, hàm thì thiếu.
-- Dừng ngay từ đầu, không cài nửa chừng.
do $$
begin
  if to_regprocedure('phien_ban_ghi_luot()') is null then
    raise exception 'Kho này chưa có hàm phien_ban_ghi_luot(). Chạy V13 → V16 trước đã.';
  end if;
  if phien_ban_ghi_luot() < 16 then
    raise exception 'Kho đang ở bản %, cần ít nhất 16. Chạy V16 trước đã.', phien_ban_ghi_luot();
  end if;
end $$;


-- =====================================================================
--  PHẦN 1 — MỘT CỘT DUY NHẤT: NGÀY QUA ĐƯỢC KIỂM TRA CUỐI
-- =====================================================================
-- ⚠️ VÌ SAO KHÔNG DÙNG LẠI CỘT CÓ SẴN:
--
--   • `is_retired`  = "cho nghỉ" — thầy/cô (hoặc em) chủ động tắt một từ. Đây là
--     chuyện KHÁC HẲN "em đã thuộc hoàn toàn". Dùng chung một cột thì bảng thống
--     kê không còn phân biệt được em bỏ từ hay em đã thuộc từ.
--   • `stage = 5`   = "đang ở bậc cao nhất" — nhưng KHÔNG nói được đã qua lần
--     kiểm tra cuối hay chưa. Cần đúng hai trạng thái đó tách nhau.
--   • `correct_days` = số ngày trả lời đúng, không phải cột đánh dấu.
--
-- Cột để NULL nghĩa là chưa qua kiểm tra cuối. Có ngày nghĩa là đã qua, và ngày đó
-- là ngày em trả lời đúng lần cuối cùng — để sau này còn tra lại được.
--
-- Dùng `date` chứ không phải `timestamptz`: cả dự án tính ngày theo giờ Việt Nam,
-- và web ghi xuống đúng chuỗi ngày đó.
alter table srs_states add column if not exists hoan_tat_bac_5 date;

comment on column srs_states.hoan_tat_bac_5 is
  'Ngày từ này VƯỢT QUA lần kiểm tra cuối của bậc 5. NULL = chưa qua. Có giá trị = không bao giờ tự vào bài ôn nữa. KHÁC HẲN is_retired (cho nghỉ).';

-- Chỉ mục PHẦN: chỉ đánh trên những dòng đã hoàn tất. Bảng này mỗi em vài trăm tới
-- vài nghìn dòng, mà phần đã hoàn tất thì nhỏ — chỉ mục phần vừa nhẹ vừa đủ nhanh
-- cho câu hỏi "em này đã thuộc hẳn bao nhiêu từ".
create index if not exists idx_srs_hoan_tat_bac_5
  on srs_states (student_id) where hoan_tat_bac_5 is not null;


-- =====================================================================
--  PHẦN 2 — KHÔNG TỰ ĐỘNG ĐÁNH DẤU CHO BẤT KỲ DÒNG NÀO ĐANG CÓ
-- =====================================================================
-- ⚠️ CỐ Ý KHÔNG LÀM GÌ Ở ĐÂY. Viết ra để người đọc sau biết là đã cân nhắc.
--
-- Kho đang có những từ ở bậc 5 và đã quá 30 ngày. Rất cám dỗ để đánh dấu sẵn chúng
-- là "đã hoàn tất". ĐỪNG. Chưa em nào từng làm lần kiểm tra cuối cả — luật này mới
-- có từ hôm nay. Đánh dấu sẵn là tuyên bố em đã qua một bài em chưa từng làm, và
-- những từ ấy biến mất khỏi việc học mà không ai kiểm chứng.
--
-- Đúng thì: mọi từ đều đi qua lần kiểm tra cuối thật. Từ nào ở bậc 5 và đã tới hạn
-- sẽ hiện ra trong buổi ôn gần nhất — đúng như nó vẫn làm từ trước tới nay — và
-- chỉ được ghi dấu sau khi em trả lời đúng.


-- =====================================================================
--  PHẦN 3 — BÁO PHIÊN BẢN
-- =====================================================================
create or replace function phien_ban_ghi_luot() returns int
language sql immutable as $$ select 17 $$;

grant execute on function phien_ban_ghi_luot() to anon;
grant execute on function phien_ban_ghi_luot() to authenticated;

do $$
begin
  raise notice 'V17 ĐÃ CÀI XONG. Bảng srs_states có thêm cột hoan_tat_bac_5 (để trống hết — đúng như thiết kế).';
end $$;
