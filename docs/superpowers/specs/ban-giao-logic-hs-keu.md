# Bàn giao — sửa logic "học sinh kêu" (09/12/2026)

- Nhánh: `claude/sua-logic-hs-keu` · Điều phối: session_01QgWEDBgF91BxUx7KXDZPvA
- Lệnh kiểm: `cd kiem-thu && npm ci && cd .. && npm test` (4 bộ, 0 lỗi)

## Đã xong
- Nền: 1 lỗi sẵn (KHO-THAT §8 chưa kể SOI-HOC-SINH-KEU.sql) → đã thêm vào danh sách file chỉ đọc.

## Đang làm
- A. mô phỏng em chăm 21 ngày bằng engine3.js thật.

## Còn lại
- B. soi đường học không lưu lượt; C. phép thử đỏ → sửa; D. đề xuất cho PG; báo điều phối.

## Nhật ký (cập nhật 09/12)
- Đã có `kiem-thu/mo-phong-hs-keu.js` (công cụ, không nằm trong npm test): cắt phần khai báo kho giả
  của kiem-thu.js, đồng hồ giả cả Node lẫn jsdom, em s1 làm HẾT ôn mỗi ngày 21 ngày. Chạy:
  `node kiem-thu/mo-phong-hs-keu.js` (biến KB=mot-lan|dan, TU_MOI_BO, TI_LE_SAI, SO_NGAY).
- Kết quả đầu: em chăm 30 từ/bộ → chuỗi đủ mọi ngày trừ ngày 1; vượt trần 50 vào thứ Sáu
  (54 đến hạn → 4 dồn) → thứ Bảy "Quá hạn 1 ngày: 4" — LUẬT (trần 50), không phải lỗi.
- Nghi lỗi thật #1: `activitySeries` (biểu đồ 1 em) `ranh: ranhSet.has(d) && !cnt[d]` — ngày rảnh mà
  em có làm câu thì ô "Đạt chuỗi" KHÔNG tính, trong khi chuỗi trang chủ (getStudentActivity) tính.
  Trái §4b-3 + rà soát 25/11 V1. Chưa viết phép thử.
- SOI-HOC-SINH-KEU.sql đếm phiên flashcard vào "buoi_mo" → "mở buổi mà 0 câu = web ghi hụt" sai với thẻ.
