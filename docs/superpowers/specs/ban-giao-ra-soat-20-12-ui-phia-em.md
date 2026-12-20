# Bàn giao — Rà soát 20/12 · U1 (ui-phia-em)

- Nhánh: `claude/ra-soat-2012-u1-ui-em` · không PR · điều phối `session_01QgWEDBgF91BxUx7KXDZPvA`
- Báo cáo: `docs/ra-soat/2026-12-20-ui-phia-em.md` · ảnh `docs/ra-soat/anh-2012-u1/`
- Phép thử: khối `RÀ SOÁT 20/12 ui-phia-em` cuối `kiem-thu.js` / `kiem-thu-mobile.js`

## Đã xong
- `chup-man-hinh.js`: thêm máy `t768` (chỉ khi `MAY=t768`).
- Chữ: 1 nghĩa → "Nghĩa của từ này"; "Nên làm trước" bỏ "em tự viết ra từ"; flashcard "chưa có dữ liệu" → "bộ này chưa có từ đồng nghĩa"; khối lỗi Tiến độ / bộ từ ngắn lại + nút Thử lại ghost.
- CSS (.trang-hs / #review-list-body / .mode-dong): vùng chạm 44px ở máy tính bảng cảm ứng ≥768px; "hôm nay chưa làm" 1 dòng; mô tả dạng bài chạy dưới nhãn lượt; viền focus ô "?".
- Phép thử: 5 jsdom + 4 mobile, đều đỏ trước / xanh sau.

- Báo cáo + ảnh trước/sau: xong (10 đề xuất: 0 Nặng · 2 Vừa · 8 Nhẹ).

- `npm test` (REQUIRE_BROWSER=1) 20/12: 1069 · 173 · 275 · 8 — 0 lỗi.
- Đã gộp nhánh điều phối (có R2), xung đột chỉ ở cuối kiem-thu.js (giữ cả hai khối). Sau gộp: 1077 · 173 · 275 · 8 — 0 lỗi.

## Còn lại
- Không. Chờ điều phối gộp (không PR, không tăng CACHE).

## Lệnh kiểm
- Chụp: `CHROME_PATH=/opt/pw-browsers/chromium DO=1 M360=1 MAY=m360,m390,t768,d1366 CHI=trang-chu,... node kiem-thu/chup-man-hinh.js <thư mục>`
- `node kiem-thu/kiem-thu.js` · `REQUIRE_BROWSER=1 node kiem-thu/kiem-thu-mobile.js` · cuối: `npm test`
