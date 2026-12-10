# Bàn giao — U1 giao diện phía học sinh (10/12/2026)

- Nhánh: `claude/giao-dien-u1-phia-em` (không PR, không tăng CACHE)
- Lời PG: "Rà soát tiếp lỗi giao diện, cải thiện tốc độ website, đề xuất cải thiện cho tôi"
- Phạm vi: dang-nhap.html, hoc-sinh.html, doan-tu.html, game-thu.html (U2 = admin, T1 = tốc độ)

## Đã xong
- chup-man-hinh.js: thêm chế độ `DO=1` dò nút < 44px, tràn ngang, chữ bị cắt, tương phản < 4.5:1.

## Còn lại
- Sửa lỗi rõ ràng + phép thử khối "GIAO DIỆN U1" trong kiem-thu-mobile.js
- docs/ra-soat/2026-12-10-giao-dien-phia-em.md

## Lệnh kiểm
- `NODE_PATH=/opt/node-tools/node_modules DO=1 M360=1 MAY=m360 CHI=... node kiem-thu/chup-man-hinh.js <thư-mục>`
- `NODE_PATH=/opt/node-tools/node_modules npm test`
