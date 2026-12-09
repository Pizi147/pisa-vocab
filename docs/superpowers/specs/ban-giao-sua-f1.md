# Bàn giao — sửa F1 (học sinh)

- Nhánh: `claude/sua-f1-hoc-sinh` (từ 1b8f9bf) · Không PR · Không tăng CACHE
- Điều phối: session_01QgWEDBgF91BxUx7KXDZPvA
- Việc: (1) R3#1 sai câu không hiện nghĩa 4 PA · (2) R3#2 bài tập trong bộ hết câu vĩnh viễn (mốc 7 ngày) · (3) R2#1 vs R1#8 xác minh trên Postgres thật + sửa kho giả conThieuCua

## Đã xong
- (1) R3#1: `ganGiaiNghia` (engine3.js, sau buildChoiceItem) gắn `nghiaPA`/`tuDayDu` vào câu lúc dựng buổi (startReviewBucket + startExerciseSession), nạp nghĩa từ nhiễu ở danh mục gọn; hoc-sinh.html đọc item trước, tra cũ chỉ cho câu cũ còn dở. Phép thử "F1 · R3#1" ×2 (kiem-thu.js, khối SỬA F1 gần cuối).
- (2) R3#2: `_loadSetBundleThat` chỉ chặn câu đúng sau `mocTaiDungCau`. Phép thử "F1 · R3#2".

## Còn lại
- 3

## Lệnh kiểm
- `node kiem-thu/kiem-thu.js` (logic) · `REQUIRE_SQL=1 node kiem-thu/kiem-thu-sql.js` · cuối: `npm test`
