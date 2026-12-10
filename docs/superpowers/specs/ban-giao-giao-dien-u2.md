# Bàn giao — U2 giao diện trang thầy (admin.html)

- Nhánh: `claude/giao-dien-u2-trang-thay` (từ main 9db5831). KHÔNG PR, KHÔNG tăng CACHE.
- Điều phối: "PVA Plan" session_01QgWEDBgF91BxUx7KXDZPvA.
- Lời PG: "Rà soát tiếp lỗi giao diện, cải thiện tốc độ website, đề xuất cải thiện cho tôi".

## Đã xong
- Chụp mọi màn quan-tri* (d1366, m390, sáng/tối) + cảnh mới trong `kiem-thu/chup-man-hinh.js`:
  `quan-tri-dong-*` (lớp 40 em, tên dài, bộ 200 từ) và `quan-tri-in` (chế độ in).
- Sửa 8 lỗi (bảng ở `docs/ra-soat/2026-12-10-giao-dien-trang-thay.md`).
- Phép thử khối "GIAO DIỆN U2": 4 mục cuối kiem-thu.js, 1 mục cuối kiem-thu-mobile.js.
- Tách ô số một em/một lớp thành `veOSoEm(s)` / `veOSoLop(mem)` để nhịp 2 (mức thuộc) vẽ lại.
  Ô "Nhịp làm bài" (class `o-nhip`) được giữ khi vẽ lại.

## Còn lại
- Đề xuất chờ PG quyết: xem tệp ra-soat.

## Lệnh kiểm
- `cd kiem-thu && npm install` (lần đầu) · `npm test` (4 bộ).
- Ảnh: `NODE_PATH=/opt/node-tools/node_modules MAY=d1366,m390 CHI=quan-tri node kiem-thu/chup-man-hinh.js <thư-mục>`.

## Kết quả kiểm (10/12)
- `npm test`: 1022 · 163 · 256 · 8 — 0 lỗi ("mốc 2 giây" xanh). Sau sửa CSS cuối chạy lại test:mobile 256/0.
- Đã push nhánh. Không PR, không đổi CACHE (điều phối tăng khi gộp).
