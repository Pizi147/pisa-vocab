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

- C3 (đề xuất 17): `demChuoi` trong tệp mới thuần `vocab-app/js/chuoi.js` (nạp trước engine3 ở hoc-sinh/admin/game-thu/doan-tu,
  thêm vào SHELL của service-worker, mo-phong-game). Thay chỗ đếm: `getStudentActivity` (trang chủ, Tiến độ, bản in, biểu đồ một em),
  `chartKpis` (khung biểu đồ), `_doDaiChuoi` (game). admin.html không sửa (bản in đã dùng `getStudentActivity().streak`).
  Câu 🧊 trong `loiGiuChuoi(…, dongBang)`. Ảnh: chup-man-hinh.js dữ liệu flow hụt ds(-3) → chuỗi vẫn 5 + câu 🧊.
- Rà soát cuối (reviewer độc lập): 0 nghiêm trọng, 1 quan trọng ĐÃ SỬA — tải lại 0:05 mà hôm qua có từ vượt trần 50
  thì vẫn mất chuỗi hôm qua → `mucCuaNgayCu` (engine3) dựng lại mục của ngày buổi; phép thử "hôm qua có từ vượt trần 50".
  5 điểm nhỏ để lại (xem tin báo điều phối).
- Tài liệu: CAY-CODE.md, BAT-DAU-TAI-DAY.md (§4b-3 + mục 6a-de-xuat-c-10-12).
- `npm test`: logic 1034 · sql 163 · mobile 262 · sao-lưu 8 — 0 lỗi (đo lại sau commit cuối).

- 3 điểm nhỏ điều phối giao thêm (11/12): câu 🧊 xét 7 ngày (`addDaysStr(-6)`); sáng sau ngày hụt còn đóng băng → chip "N ngày 🧊"
  + khối Hôm nay "Làm xong hôm nay để giữ chuỗi N ngày 🧊" (`demChuoi().choGiu`); 0h–3h còn dở buổi hôm qua → câu nhắc + nút chính
  mở đúng buổi (`bk.phienHomQua`, `mucBatBuocTiepTheo`). Phép thử "ĐỀ XUẤT C · nhỏ 1/2/3".

## Cho điều phối
- CACHE +1 (có tệp mới js/chuoi.js trong SHELL). Không có SQL. PG không phải chạy gì thêm ngoài deploy.

## Còn lại
- Không.
