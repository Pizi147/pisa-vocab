# Bàn giao — rà soát 20/12 R3 (du-lieu-do-ben: dữ liệu · độ bền · tốc độ)

- Nhánh: `claude/ra-soat-2012-r3-du-lieu` · Điều phối: session_01QgWEDBgF91BxUx7KXDZPvA
- Báo cáo: `docs/ra-soat/2026-12-20-du-lieu-do-ben.md` (5 đã sửa · 7 đề xuất: 0 Nặng, 2 Vừa, 5 Nhẹ)
- Phép thử: khối `RÀ SOÁT 20/12 du-lieu-do-ben (R3)` cuối `kiem-thu/kiem-thu.js` (3 mục) + 1 mục cuối `kiem-thu/kiem-thu-sao-luu.js`
- Lệnh kiểm: `cd kiem-thu && npm ci && cd .. && npm test`
- Không SQL mới (không V27), không tăng CACHE.

## Đã xong
1. Bỏ qua từ chưa học + mất phản hồi → gửi lại trùng biên nhận (23505) không còn kẹt câu (`daGhiTheoBienNhan`, engine3).
2. Sao lưu lật trang bằng mốc (`kiem-thu/sao-luu.js`) — không trùng/sót dòng khi có em làm bài lúc sao lưu.
3. `_fetchAllTheoMoc`: nhận < 1000 dòng là hết → bảng nhỏ bớt 1 vòng mạng nối đuôi (`TRAN_MAY_CHU_TOI_THIEU`).
4. Chuông kho kể đúng luật cũ từng file thiếu (`KHO_LUAT_CU`, `kt.luatCu` trong admin.html).
5. KHO-THAT §8: V24–V26 đã chạy.

## Còn lại
- Đề xuất trong báo cáo chờ PG/điều phối. Việc PG có thể bấm ngay: Supabase "Max rows" 1000 → 5000 (đề xuất 2).
