# Bàn giao — TỐC ĐỘ T2 (truy vấn chậm kho thật)

- Nhánh: `claude/toc-do-t2-truy-van` (từ main bf9c8c1). KHÔNG PR, KHÔNG tăng CACHE.
- Điều phối: PVA Plan (session_01QgWEDBgF91BxUx7KXDZPvA).
- Lời PG: "Rà soát tiếp lỗi giao diện, cải thiện tốc độ website, đề xuất cải thiện cho tôi".
- Nguồn số: docs/ra-soat/2026-12-10-truy-van-cham-kho-that.md

## Đã xong
1. `docNdBoChoEm` (engine3.js): nội dung từ của gói bộ đệm riêng 5 phút, khai báo 4 bảng nội dung.
   Trả lời xong mở lại bộ: vocab_words 2 → 1 lượt. Phép thử "TỐC ĐỘ T2: em trả lời xong…".

## Còn lại
- Bảng từng câu vào docs/ra-soat/2026-12-10-toc-do.md (mục "Kết quả kho thật").
- SOI-TRUY-VAN-CHAM.sql: thêm ngày reset thống kê.

## Lệnh kiểm
- `npm test`
