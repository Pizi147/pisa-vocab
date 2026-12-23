# Bàn giao — vòng 2b, session C (chữ & thuật ngữ)

- Nhánh: `claude/vong-2b-c-chu` (từ `f97552a`). Không SQL, không PR, không tăng CACHE.
- Xong: B6 · B7 · B8 · B9 · B10 · B11 · B12 · B14. Báo cáo: `docs/ra-soat/2026-12-23b-chu.md`.
- **B13 chưa làm — chờ điều phối / PG**: mục đỏ chỉ chứa từ trễ đúng 2 ngày, đổi tên là sai (chi tiết trong báo cáo).
- Canh chữ: `kiem-thu/kiem-thu-3.js`, bảng `BANG`, các dòng "B6"…"B14" — soi cả tệp, chữ cũ quay lại là đỏ.
- Còn lại: khi điều phối nhắn đã gộp L/G/H → `git fetch origin claude/compassionate-rubin-t1n5qm && git merge FETCH_HEAD`,
  chạy `node kiem-thu/kiem-thu-3.js` để bảng BANG chỉ ra chữ cũ trong phần mới, đổi nốt, npm test, xem ảnh, báo commit cuối.
- Dễ đụng khi gộp: L sửa ô "Cần ôn hôm nay" (đã bỏ biến `homQuaDu` ở hoc-sinh.html) · G sửa Lớp & HS / Bộ từ (chữ "nhóm", "gán").
- Lệnh kiểm: `npm test` (4 bộ) · `CHI=tien-do,quan-tri MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục tạm>`.
