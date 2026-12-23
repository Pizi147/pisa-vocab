# Bàn giao vòng 2 · K1 ngay-em
- Nhánh `claude/vong-2-k1-ngay-em` (từ e663fe1). Không PR, không tăng CACHE, không SQL, không sửa style.css.
- Báo cáo: `docs/ra-soat/2026-12-23-ngay-em.md` (13 đã sửa · 6 đề xuất: Nặng 1 · Vừa 1 · Nhẹ 4, cần PG 4 mục).

## Đã xong
- Khung: `kiem-thu/kich-ban-ngay.js` (chạy + đối chiếu) · `kich-ban-ds.js` (kịch bản) · `kich-ban-chay-tay.js` (in bảng).
- Phép thử: khối `VÒNG 2 23/12 K1 ngay-em` cuối `kiem-thu-3.js` (11 mục, đỏ trên web cũ).
- `hoc-sinh.html`: `vaDauNgay` + `_coDauNgay` (dấu ngày không qua Trang chủ) · `sangTuanMoi` · `visibilitychange` vẽ lại Ôn tập/Tiến độ ·
  `danhDauBucketsCu` xoá luôn `todayWordIds` · nút Ôn tập lượt phụ · ô Chuỗi 🧊 · `choGiuThat` (chưa đủ 15/20 từ thì không ghi 🧊) · thẻ bộ một nhãn hạn · `veNhipHoc` "7 ngày qua".
- `engine3.js`: `mocTuChuoi` (tách từ `duDieuKienChuoi`) · `loiGiuChuoi(…, ngayDau)` · `getStudentActivity().ngayDau` · `opts.chuoiGiu` của biểu đồ.
- Phép thử cũ sửa 1 chỗ: "ít hơn tuần trước" → "ít hơn 7 ngày trước đó" (chữ đã đổi).
- Ảnh: 3 màn mới trong `chup-man-hinh.js`: `CHI=k1- MAY=d1366,m390`.

## Còn lại
- Đề xuất B1–B6 trong báo cáo. Không còn việc code dở.

## Lệnh kiểm
`npm test` 1130 · 173 · 292 · 13 — 0 lỗi (23/12) · `node kiem-thu/kich-ban-chay-tay.js` (mọi kịch bản, ~4 phút; thêm tên để chạy riêng).
`lamLaiQuaDem` in ra 2 dòng "LỆCH" là cố ý: nó tả đề xuất B2.
