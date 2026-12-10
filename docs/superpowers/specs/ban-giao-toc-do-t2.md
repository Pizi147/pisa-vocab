# Bàn giao — TỐC ĐỘ T2 (truy vấn chậm kho thật)

- Nhánh: `claude/toc-do-t2-truy-van` (từ main bf9c8c1). KHÔNG PR, KHÔNG tăng CACHE.
- Điều phối: PVA Plan (session_01QgWEDBgF91BxUx7KXDZPvA).
- Lời PG: "Rà soát tiếp lỗi giao diện, cải thiện tốc độ website, đề xuất cải thiện cho tôi".
- Nguồn số: docs/ra-soat/2026-12-10-truy-van-cham-kho-that.md · Báo cáo: mục "Kết quả kho thật" trong docs/ra-soat/2026-12-10-toc-do.md

## Đã xong
1. `docNdBoChoEm` (engine3.js): nội dung từ của gói bộ (câu #6, 260 ms) đệm riêng 5 phút, khai báo 4 bảng nội dung.
   Trả lời xong mở lại bộ: vocab_words 2 → 1 lượt. Phép thử "TỐC ĐỘ T2: em trả lời xong…" (kiem-thu.js).
2. Câu #1 = trang chủ em bản trước 03/09 (777d5ff) — code hiện tại không gọi. #4, #9, #19 = đường lui trước V22/V23 / bản cũ.
3. EXPLAIN trên Postgres thử (32 em · 3.000 từ · 100k lượt): mọi câu còn sống đã dùng chỉ mục; RLS toàn `using (true)`.
   → KHÔNG viết V25.
4. SOI-TRUY-VAN-CHAM.sql: thêm `dem_tu_ngay` (stats_reset) + `cuoi_cau`. KHO-THAT.md ghi cách reset.

## Còn lại
- Không. Đề xuất cho PG: reset thống kê, đo lại sau 1 tuần.

## Lệnh kiểm
- `npm test` → 1024 · 163 · 262 · 8 — 0 lỗi (10/12)
