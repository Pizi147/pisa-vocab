# Bàn giao — NÂNG CẤP G1 (phía học sinh) · 10/12/2026

- Nhánh: `claude/nang-cap-g1-phia-em` (từ main cfebc7a). Không PR, không tăng CACHE.
- Lời PG: "Nâng cấp hết đi".

## Đã xong
1. R2#5/R3#3 — lượt ≥ 80% Bỏ qua không giữ chuỗi: `reviewBucketStatus` → `luotBoQua`; `trangThaiMucOn` (`soLuotThat`).
2. R3#4 — mốc 10 câu không đếm Bỏ qua: `byDay`, `activitySeries().hoc`, `cauTinhNgayHoc`; admin.html 4 chỗ.
   Còn hở: đường gom SQL `tom_tat_luot_theo_ngay` chưa có cột `bo_qua` (G1 không đụng SQL).
3. R1#1 — sai khi luyện sớm không đổi lịch: `applyFirstOfDay` nhánh `else if`.
4. R2#7 — câu giữ chuỗi: `loiGiuChuoi` → `veMucTieu({ chuoi })`.
5. R1#4 — rải ngày hẹn ±1: `lechNgayHen`.
- Phép thử: khối `NÂNG CẤP G1` trong kiem-thu.js (5 phép, đã thấy ĐỎ trên code main).
- Sửa phép cũ "BỎ QUA từ ĐÃ HỌC": dữ liệu đổi hẹn 2099 → hôm nay (luật mới cố ý không đổi lịch từ chưa tới hạn).

- npm test: 4 bộ 0 lỗi (logic 1011 · sql 156 · mobile 255 · sao lưu 8). Ảnh trang chủ m390/d1366 sáng+tối đã xem.

## Còn lại
- Cột `bo_qua` cho `tom_tat_luot_theo_ngay` (SQL — việc của G2/điều phối). JS đã sẵn `cauTinhNgayHoc`.

## Lệnh kiểm
`npm test` · `CHI=hoc-sinh MAY=d1366,m390 node kiem-thu/chup-man-hinh.js`
