# Bàn giao — sửa F1 (học sinh)

- Nhánh: `claude/sua-f1-hoc-sinh` (từ 1b8f9bf) · Không PR · Không tăng CACHE
- Điều phối: session_01QgWEDBgF91BxUx7KXDZPvA
- Việc: (1) R3#1 sai câu không hiện nghĩa 4 PA · (2) R3#2 bài tập trong bộ hết câu vĩnh viễn (mốc 7 ngày) · (3) R2#1 vs R1#8 xác minh trên Postgres thật + sửa kho giả conThieuCua

## Đã xong
- (1) R3#1: `ganGiaiNghia` (engine3.js, sau buildChoiceItem) gắn `nghiaPA`/`tuDayDu` vào câu lúc dựng buổi (startReviewBucket + startExerciseSession), nạp nghĩa từ nhiễu ở danh mục gọn; hoc-sinh.html đọc item trước, tra cũ chỉ cho câu cũ còn dở. Phép thử "F1 · R3#1" ×2 (kiem-thu.js, khối SỬA F1 gần cuối).
- (2) R3#2: `_loadSetBundleThat` chỉ chặn câu đúng sau `mocTaiDungCau`. Phép thử "F1 · R3#2".

- (3) Xác minh trên Postgres thật đủ migration tới V23 (phép thử "F1 · R2#1" trong kiem-thu-sql.js): Bỏ qua từ nợ / từ bậc 0 (dòng không item_index) rồi làm hết → kho ĐÓNG buổi. Kiểm ngược: bỏ vế tu_dong_cu của V16 → đỏ. Kết luận: R1#8 đúng, R2#1 là lỗi của KHO GIẢ, không sửa client. Đã sửa `conThieuCua` (kiem-thu.js) thêm vế V16 (khi RPC_VER ≥ 16) + phép thử "F1 · R1#8/R2#1". mo-phong-hs-keu.js: bỏ bản vá thừa, KHO_GIA_V15=1 vẫn dùng được. `R2=no-bo-qua` giờ chuỗi 15→21 liền.
- chup-man-hinh.js dùng ganGiaiNghia; ảnh m390/d1366 sáng+tối màn sai: đủ nghĩa.

## Còn lại
- XONG: npm test 4 bộ 0 lỗi (999·156·255·8) · đã push · đã báo điều phối

## Lệnh kiểm
- `node kiem-thu/kiem-thu.js` (logic) · `REQUIRE_SQL=1 node kiem-thu/kiem-thu-sql.js` · cuối: `npm test`
