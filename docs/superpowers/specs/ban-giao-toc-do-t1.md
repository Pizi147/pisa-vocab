# Bàn giao — TỐC ĐỘ T1

- Nhánh: `claude/toc-do-t1` (từ main 9db5831). KHÔNG PR, KHÔNG tăng CACHE.
- Điều phối: PVA Plan (session_01QgWEDBgF91BxUx7KXDZPvA). Báo về bằng send_message khi xong.
- Lời PG: "Rà soát tiếp lỗi giao diện, cải thiện tốc độ website, đề xuất cải thiện cho tôi".

## Đã xong
- `npm test` gốc (trước khi sửa): 1018 · 163 · 255 · 8 — 0 lỗi.
- `kiem-thu/do-toc-do.js` xuất `{ DB, sbMock, uuid }` (main chỉ chạy khi gọi trực tiếp).
- `kiem-thu/do-toc-do-trinh-duyet.js`: đo trên Chromium (Slow 4G + CPU ×4, kho giả cỡ PG).

- Sửa engine3.js (3 chỗ, chỉ đổi thứ tự chờ): loadDueBuckets (dongPhienOnCu chờ chung),
  _taoPhienOn (hỏi lại phiên cùng lúc ganGiaiNghia), getSetStats (danh mục cùng lúc srs/fod).
  npm test sau sửa: 1018 · 163 · 255 · 8 — 0 lỗi.
- Quyết: KHÔNG tự chứa supabase-js lần này (đụng 5 trang + 5 phép thử SW, xung đột U1/U2) → đề xuất.

## Còn lại
1. Lấy số TRƯỚC. 2. Sửa. 3. Số SAU. 4. docs/ra-soat/2026-12-10-toc-do.md. 5. CAY-CODE + BAT-DAU. 6. npm test. 7. Báo điều phối.

## Lệnh kiểm
- `npm test`
- `SB_LIB=<supabase.js umd> node kiem-thu/do-toc-do-trinh-duyet.js` (SOI=1 in chi tiết, LAN=3 trung vị)
