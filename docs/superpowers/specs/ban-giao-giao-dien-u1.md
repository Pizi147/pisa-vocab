# Bàn giao — U1 giao diện phía học sinh (10/12/2026)

- Nhánh: `claude/giao-dien-u1-phia-em` (không PR, không tăng CACHE) — đã push
- Lời PG: "Rà soát tiếp lỗi giao diện, cải thiện tốc độ website, đề xuất cải thiện cho tôi"
- Phạm vi: dang-nhap.html, hoc-sinh.html, doan-tu.html (U2 = admin, T1 = tốc độ)

## Đã xong
- 13 lỗi sửa — bảng ở docs/ra-soat/2026-12-10-giao-dien-phia-em.md, ảnh ở docs/ra-soat/anh-u1/
- 6 phép thử khối "GIAO DIỆN U1" trong kiem-thu-mobile.js
- chup-man-hinh.js: máy dò `DO=1`; cảnh mới: tên dài, bộ 0 từ, bộ 80 từ, mạng lỗi (×3)
- DESIGN.md: quy ước vùng chạm trang em ≥ 44px, ô "?" chạm hiện toast
- Chỗ dùng chung đã đụng (nhỏ): engine3.js actPills thêm aria-pressed; style.css khối .trang-hs

## Còn lại
- 9 đề xuất chờ PG quyết (cùng tệp rà soát)

## Lệnh kiểm
- Máy này thiếu jsdom + playwright-core trong dự án: cài jsdom vào thư mục tạm, rồi
  `NODE_PATH=/opt/node-tools/node_modules:<tạm>/node_modules npm test` → 1018 + 163 + 261 + 8, 0 lỗi
- `DO=1 M360=1 MAY=m360 CHI=... node kiem-thu/chup-man-hinh.js <thư-mục>`
