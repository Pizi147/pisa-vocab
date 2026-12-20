# Bàn giao S1 · logic em (đề xuất gộp 20/12)
- Nhánh: `claude/de-xuat-gop-s1-logic-em` (từ 6dbbe47). Không PR, không tăng CACHE.
- Phép thử: khối `// --- đề xuất gộp 20/12 S1 (logic em) ---` cuối `kiem-thu/kiem-thu.js` (dùng lại khoR1 / voiDongHoR1 của khối R1 — đã bỏ cặp ngoặc bọc khối R1).
- Chạy nhanh khi sửa: chép kiem-thu.js thành `_s1-nhanh.js` có lọc `process.env.CHI` trong check() (không commit), `CHI=S1 node kiem-thu/_s1-nhanh.js`.

## Đã xong
- A5 (E6) lời chào theo `gioVN()`.
- A2 (E2) + A4 (E5) một bộ nghe `visibilitychange` (hoc-sinh.html, trước `_showHomeThat`): quay lại tab → `_rvStatus = null`; đang ở Trang chủ mà `_ngayTrangChu` khác hôm nay → `showHome()`.

- B2 (E1) `kiemTraLaiThieuNoiDung` soi thêm từ KHÔNG có nghĩa nào trong 3 mục (không có cờ vì em không mở được lượt nào) → dựng câu thử (kể cả câu kho), không nổi thì vào `bk.thieuNoiDung`; `trangThaiMucOn`: mọi từ thiếu → `duLuot = true`, `xong` vẫn false; `ghiDauXongFlow` đưa `thieuNoiDung` vào `bkGiaDinh`. Ngày thường 0 lượt mạng thêm.

- A3 (E3) `submitMatchingGroup`: vỡ khoá ngoại → ghi lại không kèm mã nghĩa; vẫn vỡ = từ đã xoá → bỏ khỏi `group` của ô trong `question_order` dưới kho (V16 đòi đủ từ của nhóm), sang câu sau, trả `tuDaXoa` → toast ở `finishMatching`.

## Còn lại
- A1 (D1).

## Lệnh kiểm
`npm test` (4 bộ) · ảnh `CHI=... MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <tạm>`.
