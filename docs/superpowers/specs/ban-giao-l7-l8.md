# Bàn giao L7 + L8 (15/12/2026)

- Nhánh: `claude/l7-l8` · chưa có PR (PG chưa yêu cầu) · không đổi CACHE.
- Điều phối: session_01QgWEDBgF91BxUx7KXDZPvA · lời PG: "Làm 2 việc nhỏ".

## L7 — cảnh báo cạnh nút Lưu (Cài đặt)
- Trước: đổi khoảng ôn / trọng số rồi bấm Lưu, không có lời nhắc nào.
- Sau: `#cfg-canh-bao` cạnh nút Lưu (`admin.html`, `.cfg-luu`/`.cfg-ghi` trong `style.css`). Hiện khi khoảng ôn hoặc trọng số
  khác giá trị đang lưu; hết khi lưu / gõ lại số cũ / bấm "Về mặc định" rồi trùng. Dịu: chữ nhạt + vạch trái, không hiệu ứng.
- Phép thử: "rà soát L7" cuối `kiem-thu.js`. Màn chụp: `quan-tri-cai-dat-canh-bao` thêm vào `chup-man-hinh.js`.

## L8 — tài liệu theo code hiện hành
Đã rà từng dòng bảng §L8 (chi tiết trong `docs/ra-soat/2026-11-25-ra-soat-luat-hoc.md`). Đã khớp từ trước: §4b-4, 6a-3quaterdecies,
§7, 4.5q, 4.5r2. Sửa mới: 6a-3unvicies (khung "bản 4 thay một phần"), chú thích `engine3.js` (100→80), `hoc-sinh.html`
(`xepHangOnTap`), `admin.html` (3 chú thích "ngưỡng mềm").

## Lệnh kiểm
`npm test` (4 bộ) · `CHI=quan-tri-cai-dat MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục>`
