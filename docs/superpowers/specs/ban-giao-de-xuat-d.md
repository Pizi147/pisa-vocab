# Bàn giao — ĐỀ XUẤT D (tốc độ: đề xuất 11, 12)

**TRẠNG THÁI: XONG D1 + D2.** `npm test`: 1025 · 168 · 263 · 8 — 0 lỗi. Trần lượt Tổng quan 14 (không đổi);
mốc 2 giây Tổng quan 3,6 → 2,9 nhịp. Tự rà soát (không gọi agent phụ).
Lệnh kiểm: `npm test` · `node kiem-thu/tach-css-dang-nhap.js` (sau khi gộp B) ·
`V25=1 CHI=admin.html LAN=3 node kiem-thu/do-toc-do-trinh-duyet.js` (APP=<bản cũ> để so).

- Nhánh: `claude/de-xuat-d-toc-do` (tách từ cb50ea3 = main + kế hoạch). KHÔNG PR, KHÔNG tăng CACHE.
- Điều phối: PVA Plan (session_01QgWEDBgF91BxUx7KXDZPvA).

## D1 — XONG (supabase-js tự chứa + CSS riêng trang đăng nhập)
- `vocab-app/js/supabase.js` = bản UMD 2.119.0 từ npm (dist/umd/supabase.js, đúng tệp jsDelivr phục vụ).
  6 trang (hoc-sinh, admin, dang-nhap, admin-login, doan-tu, game-thu) nạp `js/supabase.js`; bỏ preconnect jsDelivr.
- `service-worker.js`: SHELL thêm `js/supabase.js` + `css/dang-nhap.css`; bỏ hẳn nhánh CDN (cache riêng, raCdn).
- `vocab-app/css/dang-nhap.css` TỰ SINH bằng `node kiem-thu/tach-css-dang-nhap.js` (21,7 KB, gzip 6 KB):
  giữ luật có mọi class/id xuất hiện trong 2 trang đăng nhập + common.js. dang-nhap.html + admin-login.html nạp tệp này thay style.css.
- Phép thử: kiem-thu.js khối "ĐỀ XUẤT D" (5 mục, đã thấy ĐỎ) · kiem-thu-mobile.js "ĐỀ XUẤT D1": so getComputedStyle
  mọi phần tử (+ ::before/::after/::placeholder) dang-nhap.css vs style.css, 4 màn × m390/d1366 × sáng/tối.
  (So ảnh từng điểm ảnh bị bỏ: hai lần chụp cùng CSS đã lệch vài điểm — chập chờn.) Thử ngược: xoá 1 luật → đỏ.
- Đã bỏ 5 phép thử SW cũ về CDN 429 (code CDN không còn). Tests: route chặn `**/js/supabase.js` thay jsDelivr;
  loadPage (kiem-thu.js, do-toc-do.js) không nạp js/supabase.js (thư viện thật đè bản giả).
- Đo (Slow 4G + CPU×4, trung vị 5 lần) đăng nhập lần 1: chữ đầu 1,15 → 0,70 s · đứng yên 1,14 → 0,79 s · CSS 66 → 6 KB.
- ⚠️ Gộp: nhóm B sửa style.css → sau gộp phải chạy `node kiem-thu/tach-css-dang-nhap.js` (phép thử "dang-nhap.css khớp style.css" sẽ đỏ nếu quên).
- Baseline main: 3 mục mobile "rà soát 2 B2/C1" đỏ khi máy bận (chạy song song) — chạy riêng thì xanh.

## D2 — V25 `tom_tat_tong_quan()` + Tổng quan đổi nguồn
- `V25-MIGRATION-TONG-QUAN.sql` (không chú thích, chạy lại được, canh gác cần ≥ 24) + `HUONG-DAN-CHAY-V25.md`.
  Trả mỗi em `{ student_id, den_han, qua_han_that, cho_toi_luot, dang_hoc }`. `phien_ban_ghi_luot()` = 25.
- engine3.js: `docTomTatTongQuan()` (RPC, null nếu kho chưa V25) · `tomTatTongQuanJs(srs, dau)` (đường lui, CÙNG luật)
  · `KHO_CAN_BAN = 25` · `KHO_FILE_BAN[25]` · 25 ∈ `KHO_BAN_CHI_TOC_DO`.
- admin.html `_loadOverviewThat`: chỉ đổi NGUỒN: `(tq0 || tomTatTongQuanJs(await docSrs(), dauNgay))` → per.learned/due/od.
  Giao diện, mọi ô khác giữ nguyên. Đường lui thêm 1 vòng (RPC báo chưa có → docSrs) chỉ lần đầu mỗi phiên trang.
- `qua_han_that` = `demQuaHanThat(...).boQuen` của A1 (= overdueSummary.od: quá hạn, trừ chờ tới lượt; từ nợ luôn tính)
  · `cho_toi_luot` = `.cho`. Đã đối chiếu tin của A (qua điều phối). tomTatTongQuanJs dùng overdueSummary trực tiếp
  (main chưa có demQuaHanThat) → khi gộp A có thể đổi sang demQuaHanThat, số y hệt.
- Ruling: bỏ `da_thuoc` và `lan_cuoi` khỏi giao diện RPC kế hoạch — Tổng quan không hiện "đã thuộc" (cần cấu hình +
  lượt đầu ngày, nhân đôi luật isMastered vào SQL), còn `lan_cuoi` lấy từ docLuotAdmin như cũ (cửa sổ 14 ngày; RPC
  trả ngày cuối thật sẽ đổi số "im ắng"). Thêm sau nếu màn nào cần.
- Phép thử: kiem-thu-sql.js mục V25 (5 mục: không chú thích · chạy 2 lần · khớp từng ô JS trên 32 em × 40 từ ·
  5 ô/em · từ chối kho V23). Thử ngược: đổi `<=` thành `<` trong SQL → đỏ đúng em. kiem-thu.js "ĐỀ XUẤT D2":
  kho có V25 thì 0 lượt đọc srs, số y hệt đường cũ, cảnh 12 từ chờ tới lượt. Mock V25 (kiem-thu.js, do-toc-do.js)
  tính bằng tomTatTongQuanJs.
- Đo (Slow 4G + CPU×4, trung vị 3 lần, thầy · Tổng quan · "nội dung"): cũ lần 1 5,99 s · lần 2 3,32 s →
  có V25 lần 1 **3,25 s** · lần 2 **0,53 s**. Chưa chạy V25: 6,19 s · 3,52 s (thêm 1 vòng hỏi kho, ~0,2 s).
  "Về Tổng quan" 0,15 → 0,09 s. Byte cả trang vẫn 471 KB (lý do ngay dưới).
- ⚠️ Chuông `loadNotifications` vẫn đọc `srs_tat_ca` (lúc rảnh) → V25 làm Tổng quan hiện số sớm hơn, CHƯA bớt
  ~470 KB của cả trang thầy. Bớt hẳn cần đổi chuông — ngoài phạm vi D2.
