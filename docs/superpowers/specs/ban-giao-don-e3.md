# Bàn giao E3 — trần chung 80 từ/ngày

- Nhánh: `claude/don-e3-tran-chung` (từ 47e2ee0). Không PR, không tăng CACHE, không SQL.
- Đã xong:
  - `engine3.js`: `TRAN_CHUNG_NGAY = 80` + `catBaMuc()` (od2 → od1 → today); dùng ở `loadDueBuckets`, `chiaTuTheoTran`
    (`hoanLai` gồm cả ba mục, `vao` vẫn là mục hôm nay), `mucCuaNgayCu` (dấu chuỗi qua đêm). Gói mang `tranChung`.
  - `hoc-sinh.html`: nút ⚡ tính chỗ theo trần chung; chữ nhắc/badge/hộp thoại nói "80 từ/ngày, 50/mục".
  - `kiem-thu.js`: khối "ĐỀ XUẤT E3" (3 ca, đỏ trên code cũ, xanh trên code mới); sửa phép thử regex cũ cho cấu trúc mới.
  - `BAT-DAU-TAI-DAY.md` mục 6a mới + 2 câu ở 4.5r / bảng nhãn.
- Không đụng `admin.html` (E1 đang sửa): chữ "mỗi buổi tối đa 50 từ" ở Tổng quan vẫn đúng.
- Lệnh kiểm: `npm test` (4 bộ) · `CHI=trang-chu,on-tap MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <tạm>`.
- Kết quả: npm test 4 bộ 0 lỗi (1051 · 168 · 271 · 8). Ảnh trang-chu, on-tap d1366+m390 sáng/tối: bình thường (dữ liệu mẫu không chạm trần).
- Còn lại: không. Chờ điều phối gộp (có thể đụng E2 ở engine3.js — vùng sửa: loadDueBuckets cắt trần, sau CAP_ON_TAP, chiaTuTheoTran, mucCuaNgayCu).
