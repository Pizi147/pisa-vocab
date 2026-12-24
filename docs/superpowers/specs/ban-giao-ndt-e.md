# Bàn giao — NDT E (trang em, sửa theo lượt người dùng thử đầu)

Nhánh `claude/ndt-e` từ `claude/compassionate-rubin-t1n5qm` · kế hoạch `docs/superpowers/plans/2026-12-24-sua-theo-nguoi-dung-thu.md` (mục E) · không PR, không tăng CACHE.

## Đã xong
- **E1 (A2, A3, B3)**: `luuCau` (hoc-sinh.html) là đường lưu chung cho chọn / gõ / nối: "Đang lưu…" dưới câu, 4,5 giây chưa xong thì hiện thẻ Thử lại, mỗi câu một lượt gửi đang bay. `bangThuLai`: nút khoá "Đang thử lại…", hụt nữa thì "Vẫn chưa có mạng — em thử lại sau ít phút nhé.". Tải hụt Trang chủ thì gỡ khung chờ. engine3: `coHan` cắt lượt treo sau 8 giây rồi gửi lại; bỏ toast "Mạng chập chờn" vì đè nút Thử lại trên điện thoại.

## Còn lại
E2, E3, E4, E-cuối.

## Lệnh kiểm
`npm run dong-goi` · `npm test` · `npm run test:mobile:goi` (khối `NDT E` cuối `kiem-thu/kiem-thu-mobile.js`)
