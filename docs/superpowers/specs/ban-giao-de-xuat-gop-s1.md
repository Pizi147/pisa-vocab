# Bàn giao S1 · logic em (đề xuất gộp 20/12)
- Nhánh: `claude/de-xuat-gop-s1-logic-em` (từ 6dbbe47). Không PR, không tăng CACHE.
- Phép thử: khối `// --- đề xuất gộp 20/12 S1 (logic em) ---` cuối `kiem-thu/kiem-thu.js` (dùng lại khoR1 / voiDongHoR1 của khối R1 — đã bỏ cặp ngoặc bọc khối R1).
- Chạy nhanh khi sửa: chép kiem-thu.js thành `_s1-nhanh.js` có lọc `process.env.CHI` trong check() (không commit), `CHI=S1 node kiem-thu/_s1-nhanh.js`.

## Đã xong
- A5 (E6) lời chào theo `gioVN()`.
- A2 (E2) + A4 (E5) một bộ nghe `visibilitychange` (hoc-sinh.html, trước `_showHomeThat`): quay lại tab → `_rvStatus = null`; đang ở Trang chủ mà `_ngayTrangChu` khác hôm nay → `showHome()`.

## Còn lại
- A3 (E3) · B2 (E1) · A1 (D1).

## Lệnh kiểm
`npm test` (4 bộ) · ảnh `CHI=... MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <tạm>`.
