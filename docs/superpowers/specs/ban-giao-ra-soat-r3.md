# Bàn giao — rà soát R3 (chấm bài · phiên học · ghi dữ liệu · SQL) — 09/12/2026

- Nhánh: `claude/ra-soat-r3-cham-phien` · Điều phối: session_01QgWEDBgF91BxUx7KXDZPvA
- Việc: CHỈ ĐỌC, không sửa code web/SQL. Báo cáo: `docs/ra-soat/2026-12-09-ra-soat-cham-phien.md`
- Lệnh kiểm: `cd kiem-thu && npm ci && cd .. && npm test` · bằng chứng: `node kiem-thu/ra-soat-r3.js`

## Đã xong
- Nền: logic 995/995 · SQL 154/154 · mobile 255/255 · sao lưu 8/8.
- `kiem-thu/ra-soat-r3.js` (không nằm trong npm test): mục A–I tái hiện bằng code thật.
- Phát hiện chính: A2 sai câu → 0/4 phương án có nghĩa (danhDauBucketsCu xoá curBuckets trước khi tra);
  H bài tập trong bộ coi câu đúng là dùng hết VĨNH VIỄN (trái mốc 7 ngày).

- Báo cáo xong: 11 mục (2 lỗi nặng · 1 luật nặng · 4 vừa · 4 nhẹ), bằng chứng mục A–J của ra-soat-r3.js.
- Sau khi thêm tệp: npm run test:logic vẫn 995/995.

## Còn lại
- Chờ PG chọn phương án (mục 3, 4, 6, 7, 8, 9) qua điều phối. Không sửa code ở nhánh này.
