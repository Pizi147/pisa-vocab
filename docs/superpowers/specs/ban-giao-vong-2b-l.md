# Bàn giao — session L (vòng 2b, luật hạn + chuỗi)

- Nhánh `claude/vong-2b-l-luat-han`, đã merge `origin/claude/compassionate-rubin-t1n5qm`. Chưa có PR (điều phối gộp).
- Xong: B1 B5 (67cd1d9) · B2 B3 B4 (dc4bb71) · A1 A2 (ed008b6) · ảnh + tài liệu (commit sau). Còn lại: không.
- Báo cáo: `docs/ra-soat/2026-12-23b-luat-han.md`. Luật: BAT-DAU §6a-luat-han-23-12.
- Phép thử: khối "VÒNG 2b L" cuối `kiem-thu-3.js`; kịch bản `vaoLopMuon chuyenVaoLop hanRieng lamLaiQuaDem moLaiQuaDem thieuMucQuaDem lopMuoiLam nghi2 doBuoi lopCu haiMayNghi`.
- Đổi 2 phép thử cũ (R1#1, kiem-thu-3.js): em mẫu chuỗi 0 nên câu là "bắt đầu chuỗi mới" (B4).
- Lệnh: `npm test` · `node kiem-thu/kich-ban-chay-tay.js <tên>` · `CHI=l-,quan-tri-l- MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục>`.

## Khi gộp
- Kho giả có thêm bảng `student_class_history` (DB trong kiem-thu.js).
- `tinhTonDong(…, asg, lichSuLop)`: `asg` nay gồm cả dòng `deadline_done`. Trong `_loadNotificationsThat`: `asgCa` = tất cả, `asg` = chưa xong.
- G (A3 chuyển cả lớp) PHẢI ghi `student_class_history` cho từng em, không thì em bị tính nợ bộ cũ của lớp mới.
- H (A7, A8) đụng `renderMyProgress`, `layBuckets`, `loadMyProgress`: giữ `await vaDauHomQua(b)` trong `layBuckets`, hai lượt đọc ngày vào lớp trong `_layBoThay`, và dòng phụ của thư mục `_via === "cu"`.
- C: chữ mới "Bộ của lớp cũ", "hạn này không còn tính cho em nào", "bắt đầu chuỗi mới"; câu quanh đó còn "quá hạn N ngày" cho bộ, C đổi thành "trễ hạn".
