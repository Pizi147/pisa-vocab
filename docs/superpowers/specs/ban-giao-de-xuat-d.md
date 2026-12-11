# Bàn giao — ĐỀ XUẤT D (tốc độ: đề xuất 11, 12)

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

## D2 — đang làm
