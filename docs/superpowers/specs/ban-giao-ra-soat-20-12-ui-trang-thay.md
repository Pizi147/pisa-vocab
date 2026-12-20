# Bàn giao — RÀ SOÁT 20/12 U2 (ui-trang-thay)

- Nhánh: `claude/ra-soat-2012-u2-ui-thay` (từ `0899ff4`). Không PR, không tăng CACHE.
- Điều phối: session_01QgWEDBgF91BxUx7KXDZPvA.
- Phép thử: khối `RÀ SOÁT 20/12 U2` cuối `kiem-thu.js` (trước "chờ mọi phép thử bất đồng bộ") và cuối `kiem-thu-mobile.js`.
- Công cụ ảnh: `chup-man-hinh.js` thêm 6 màn quản trị (bảng lệnh, chuông, gán nhanh, chi tiết bộ, báo cáo tuần, hộp xác nhận),
  máy `t768` (chỉ khi `MAY=` ghi rõ), `DO_QT=1` để bộ dò `DO=1` soi cả màn quản trị.
- Báo cáo: `docs/ra-soat/2026-12-20-ui-trang-thay.md`, ảnh `docs/ra-soat/anh-2012-u2/`.

## Đã xong
1. Đăng nhập em/thầy rớt mạng: câu tiếng Việt thay "Lỗi kết nối: TypeError: Failed to fetch"; hộp đăng ký ghi "Tạo tài khoản…".
2. Trang thầy điện thoại + máy tính bảng cảm ứng (`@media (max-width:767px), (hover:none) and (pointer:coarse)`):
   tab/ô tìm/chuông/tài khoản/nút/••• /ô chọn/ô nhập/chip/tiêu đề thẻ gập/liên kết nhỏ ≥ 44px (`body.trang-thay`, khối CSS cuối style.css).
3. Máy cảm ứng: ẩn tay cầm ⠿ (kéo-thả không chạy bằng ngón), ẩn "Ctrl K" và gợi ý phím ↑↓ Enter Esc; bảng lệnh có nút "Đóng".
   ⚠️ Ảnh chup-man-hinh.js ở t768 có thể còn hiện "Ctrl K" (CSS cũ trong bộ đệm) — phép thử mobile @768 mới là thước đo.
4. Ô "?" (Đạt chuỗi/Ngày học) ở trang thầy: chạm là hiện lời giải (toast), như trang em.
5. Dấu "›" đường dẫn 1.2:1 → chữ phụ (≥ 4.5:1). Menu tài khoản: "Chơi đoán từ" cùng dáng.
6. Thẻ lớp Tổng quan: 3 số luôn một hàng (768px rớt dòng).
7. Nhãn: "Deadline" → "Hạn học xong", "+ Gán" → "Gán", "Tham số Spaced Repetition" → "Lịch ôn tự động",
   "Đã sắp xếp"/"Tự sắp (kéo-thả)" → "Thứ tự đã xếp", "Mật khẩu admin" → "Mật khẩu quản trị"; label for các ô giao bộ; aria-label ô Ctrl K, ô sắp xếp lớp.
8. Ô chọn cạnh "In báo cáo": "Bản in 7 ngày / 30 ngày" (trước "7 ngày" trông như lọc cả trang).
9. Báo cáo tuần: bỏ font đơn cách (lệch dấu tiếng Việt).
10. Đoán từ: Dừng / Chơi lại / Đổi bộ ≥ 44px.
11. "Vừa xem": tên dài cắt đuôi có "…" (trước cắt mất đầu tên vì nút flex căn giữa).
12. Đỏ→xanh: logic chạy trên HEAD mới (đỏ 2 mục trước khi sửa); mobile chạy bản cũ ở git worktree (đỏ 4/5 mục; mục thẻ
    lớp + "Vừa xem" xác nhận đỏ bằng so CSS cũ/mới trực tiếp).

## Còn lại
- Xong. Đã gửi điều phối.
- Đã gộp claude/compassionate-rubin-t1n5qm (R1+R2); npm test sau gộp: logic 1086/0 · sql 173/0 · mobile 277/0 · sao lưu 8/0.

## Lệnh kiểm
`npm test` (4 bộ 0 lỗi) · `node kiem-thu/tach-css-dang-nhap.js` sau khi sửa style.css ·
ảnh: `CHI="dang-nhap,dang-ky,quan-tri,doan-tu,game-thu" MAY=m390,t768,d1366 node kiem-thu/chup-man-hinh.js <thư mục>`
