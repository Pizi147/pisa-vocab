# Bàn giao — Đề xuất NHÓM C (luật học) · 10/12/2026

- Nhánh: `claude/de-xuat-c-luat` (tách từ cb50ea3 = main + kế hoạch). Chưa PR (điều phối gộp).
- Kế hoạch: `docs/superpowers/plans/2026-12-10-de-xuat-dot-10-12.md` (NHÓM C).
- Phép thử: khối `ĐỀ XUẤT C` cuối `kiem-thu/kiem-thu.js` (ngay trước "chờ mọi phép thử bất đồng bộ").
- Lệnh kiểm: `npm test` (gốc trước khi sửa: logic 1024 · sql 163 · mobile 262 · sao-lưu 8, 0 lỗi).

## Đã xong
- C1 (đề xuất 13): câu đúng chờ 0,4 giây (`CHO_SAU_DUNG_MS` trong hoc-sinh.html; cả trắc nghiệm lẫn gõ). Câu sai giữ 5 giây / nút Tiếp.
- C4 (đề xuất 15): nối từ nhầm một lần chỉ tính sai ô em chọn TRƯỚC (`renderMatchingGroup`). Phép thử cũ "N2" đổi kỳ vọng theo luật mới.

- C2 (đề xuất 14): `GIO_CHO_LAM_TIEP = 3`, `gioVN()` (common.js), `choLamTiepHomQua()` + `phienOnDoHomQua()` (engine3.js).
  `dongPhienOnCu` chừa buổi hôm qua khi < 3h; `loadDueBuckets` giữ từ của buổi đó ở đúng mục; `_taoPhienOn` làm tiếp buổi đó.
  Không cần SQL (làm tiếp thì không gọi hàm V16). Kèm sửa lỗi thật: `renderReviewDone` mất danh sách mục của buổi
  (`curBuckets` bị xoá sau mỗi câu) nên dấu chuỗi ngày của buổi vắt qua 0h không bao giờ ghi từ giao diện → `_bkLucMoBuoi`.
  Phép thử cũ "phiên ôn dở của NGÀY CŨ" đổi sang phiên HAI ngày trước (không phụ thuộc giờ chạy); "gọi THẲNG engine" nới cửa sổ 2000→2600.

## Còn lại
- C3 (ngày đóng băng chuỗi), tài liệu CAY-CODE + BAT-DAU-TAI-DAY.
