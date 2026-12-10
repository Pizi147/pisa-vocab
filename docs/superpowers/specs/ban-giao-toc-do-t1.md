# Bàn giao — TỐC ĐỘ T1

- Nhánh: `claude/toc-do-t1` (từ main 9db5831). KHÔNG PR, KHÔNG tăng CACHE (điều phối tăng khi gộp).
- Điều phối: PVA Plan (session_01QgWEDBgF91BxUx7KXDZPvA).
- Lời PG: "Rà soát tiếp lỗi giao diện, cải thiện tốc độ website, đề xuất cải thiện cho tôi".

## Đã xong (TRƯỚC → SAU, Slow 4G + CPU ×4, trung vị 3 lần)
- engine3.js: `loadDueBuckets` (đóng phiên ôn cũ chờ chung) · `loadReviewBundle` (dấu thẻ đọc đợt đầu)
  · `getSetStats` (danh mục cùng lúc srs/fod) · `_taoPhienOn` (hỏi lại phiên cùng lúc ganGiaiNghia)
  · `daysBetweenStr` nhớ mốc ngày (`_mocNgay`, CPU 321 → 31 ms).
- admin.html `_openStudentProgressThat`: cấu hình + bộ + srs một đợt.
- Bấm vào bài ôn 1,24 → 1,08 s · khối Ôn hôm nay (lần 2) 1,52 → 1,39 s · trang một em 1,57 → 1,46 s
  · Tiến độ 0,60 → 0,48 · Lớp & HS 0,46 → 0,38 · về Tổng quan 0,33 → 0,20.
- Phép thử canh "TỐC ĐỘ T1" (soi mã nguồn 6 chỗ; đếm đợt bằng giờ thì chập chờn — đã bỏ).
  Sửa regex phép thử M7 theo cấu trúc Promise.all mới.
- Công cụ đo: `kiem-thu/do-toc-do-trinh-duyet.js`; `do-toc-do.js` xuất `{ DB, sbMock, uuid }`.
- SQL chỉ đọc cho PG: `SOI-TRUY-VAN-CHAM.sql` (ghi vào KHO-THAT.md).
- Đề xuất + bảng số: `docs/ra-soat/2026-12-10-toc-do.md`. CAY-CODE.md · BAT-DAU-TAI-DAY.md §4.5l đã cập nhật.
- npm test: 1019 · 163 · 255 · 8 — 0 lỗi.

## Không làm (đưa vào đề xuất)
- Tự chứa supabase-js (đụng 5 trang + 5 phép thử SW, xung đột U1/U2). Phông không chặn vẽ: đo không lợi.

## Lệnh kiểm
- `npm test`
- `SB_LIB=<supabase.js UMD 2.119.0> LAN=3 node kiem-thu/do-toc-do-trinh-duyet.js` (APP=<cũ> để so)
