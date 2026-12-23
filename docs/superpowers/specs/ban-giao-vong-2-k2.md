# Bàn giao — Vòng 2 K2 (tuần làm việc của thầy)

- Nhánh: `claude/vong-2-k2-tuan-thay`. Không PR, CACHE giữ v193.
- Báo cáo: `docs/ra-soat/2026-12-23-tuan-thay.md` (20 việc đã sửa, 7 đề xuất, số lần bấm).
- Phép thử: 21 mục khối "VÒNG 2 23/12 K2 tuan-thay" cuối `kiem-thu/kiem-thu-3.js` (tự chứa: trang `K2`, `voiKhoK2` trả kho về nguyên trạng).
- Tệp đổi: `vocab-app/admin.html`, `vocab-app/js/common.js` (BANG_XOA_KEO + gọi `khiGhiKho`), `vocab-app/css/style.css` (.bulk-loi),
  `kiem-thu/kiem-thu.js` (kho giả trả mã PGRST116 như kho thật; hành trình Back mở bộ có thật), `kiem-thu/chup-man-hinh.js` (3 màn mới).
- Khi gộp: K1/C có thể cùng sửa `loadOverview`, `lamMoiChuong`, chữ ở hộp giao bộ.
- Commit đầu lỡ kèm 12 ảnh chụp ở gốc repo (dữ liệu giả), commit sau đã gỡ.
- Còn lại: không. Chưa thử trên kho thật và điện thoại thật.
- Lệnh kiểm: `npm test` · ảnh: `CHI=quan-tri-nhap-loi,quan-tri-doi-chu,quan-tri-chua-xep-lop,quan-tri-gan-nhanh,quan-tri-chi-tiet-bo-han MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục tạm>`
