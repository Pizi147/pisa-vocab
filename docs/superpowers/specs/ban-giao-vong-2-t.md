# Bàn giao — vòng 2 · T (tài liệu + sức khoẻ code)

- Nhánh: `claude/vong-2-t-tai-lieu-code` (từ e663fe1) · không PR · không tăng CACHE (điều phối tăng v194 lúc gộp).
- Báo cáo: `docs/ra-soat/2026-12-23-tai-lieu-code.md` (12 đề xuất: 0 Nặng · 4 Vừa · 8 Nhẹ; T1 đã làm).

## Xong
1. Tài liệu cho thầy: deploy, GitHub Desktop, checklist, PRODUCT; gom V24/25/26 → `HUONG-DAN-CHAY-SQL.md`;
   mới `HUONG-DAN-CO-CHE-VA-THAM-SO.md`.
2. Tài liệu cho người sửa code: BAT-DAU, CAY-CODE, KHO-THAT, kiem-thu/README.
3. Sao lưu: 4 bảng V3 đã xoá không làm báo đỏ (2 phép thử `V2-T:` trong kiem-thu-sao-luu.js).
4. Code: xoá biến/hàm không dùng, sửa chú thích lỗi thời. Không đổi gì trên màn → không chụp ảnh.

## Còn lại
- T1 đã làm: PG 23/12 "Xoá file Word cũ". Không còn gì chờ PG. Các đề xuất khác: điều phối gộp.

## Khi gộp, dễ đụng
- `CHECKLIST-CHAY-THU.md`, `PRODUCT.md`, `CAY-CODE.md` với nhánh C (thuật ngữ) và K1/K2.
- `style.css` đổi thì chạy lại `node kiem-thu/tach-css-dang-nhap.js`.

## Lệnh kiểm
`npm test` (nhanh hơn: chạy song song `test:logic`, `test:sql`, `test:mobile`, `test:sao-luu`)
