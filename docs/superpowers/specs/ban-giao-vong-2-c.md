# Bàn giao — Vòng 2 · C (chữ, thuật ngữ, tiếp cận)

- Nhánh: `claude/vong-2-c-chu-thuat-ngu` (từ e663fe1) · không PR · không tăng CACHE · điều phối `session_01QgWEDBgF91BxUx7KXDZPvA`
- Báo cáo: `docs/ra-soat/2026-12-23-chu-thuat-ngu.md` (bảng thuật ngữ · 32 nhóm sửa · 10 đề xuất: 0 Nặng · 4 Vừa · 6 Nhẹ, cần PG 9 mục)

## Đã xong
- Chữ em + thầy, lời báo lỗi (`chuLoi` trong common.js, dùng ở `toast` lỗi + `loiNgan`).
- Tiếp cận: `ganNhan` (nhãn ↔ ô), `kieuCuon`, `phimMenu` (menu •••), chuông / menu Nội dung / bảng tìm trả focus, `#fc-loa`, `<main>`, aria-current.
- CSS phóng chữ 200% (container query ở `#review-list-body`, `.set-card`); đã chạy `tach-css-dang-nhap.js`.
- Phép thử mới: khối `VÒNG 2 23/12 chu-thuat-ngu` cuối `kiem-thu-3.js` (43) và `kiem-thu-mobile.js` (12). Sửa 6 phép thử cũ canh chữ cũ.

## Lưu ý khi gộp
- Đổi dấu "xoá → xóa", "khoá → khóa" chỉ ở chữ hiện ra (admin.html ~30 chỗ). Nhánh khác thêm chữ mới kiểu "xoá" thì phép thử "một lối đặt dấu" sẽ ĐỎ → sửa chữ mới đó.
- Tương tự: "hạn nộp", "giáo viên" (trang em), "bỏ học", `behavior: "smooth"`, `<label>` thiếu ô → đỏ có chủ ý.

## Còn lại
- Không. Đã gộp nhánh chung 3cbf9c5 (T, K1, K2, H), gỡ xung đột; 4 bộ phép thử sau gộp: 1199 · 173 · 306 · 15 — 0 lỗi (55 của C). Chưa thử bằng trình đọc màn hình thật / điện thoại thật.

## Lệnh kiểm
- `node kiem-thu/chay-logic.js` · `REQUIRE_BROWSER=1 node kiem-thu/kiem-thu-mobile.js` · `npm test`
