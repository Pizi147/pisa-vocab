# Tổng quan "bảng tin + thẻ lớp" và chuyển động nhẹ — 22/11/2026

PG xem ảnh dựng thử A (Bảng tin buổi sáng) và B (Thẻ từng lớp) cho Tổng quan quản trị, chốt **kết hợp**:
*"box thông tin và việc cần làm (collapse sẵn) và sau đó là lớp"*. Phần trang em + chuyển động theo đề xuất
đã gửi PG (PG không phản đối). PG đã giao toàn quyền làm. Nền: hệ Giấy & Mực (`DESIGN.md`).

## Vì sao

Sau Giấy & Mực, trang thầy **quá phẳng, chữ quá nhỏ (12–13px), không có điểm kéo mắt**; 6 ô số ngang hàng
không biết số nào đáng lo; thanh trên 5 nút nhỏ. PG: muốn *"tổng quan về tiến độ học sinh và những thông tin
trực diện, thứ cần chú ý, thứ cần làm lên đầu"*. Trang em: còn vài chỗ rối và không có phản hồi chuyển động.

## Nhánh 1 — Tổng quan quản trị (`admin.html` tab Tổng quan)

Thứ tự từ trên xuống (đúng thứ tự PG chốt):
1. **Dòng tóm tắt** dưới tiêu đề: *"Chủ nhật 22/11 · 9/33 em đã học hôm nay · 3 em cần chú ý · 4 việc cần làm"*
   (số đậm, chữ thường).
2. **3 ô thông tin to** (số ~2.2rem): *Em đã học hôm nay* (%, phụ "9/33 em · hôm qua 52%") · *Em cần chú ý*
   (số em, phụ "im ≥ 3 ngày hoặc nợ nhiều từ") · *Từ quá hạn* (tổng, phụ trung bình/em). **Chỉ ô đáng lo mới
   có màu** (cần chú ý > 0 → số đỏ; quá hạn vượt ngưỡng → số cam); ô bình thường số màu chữ. Luật "đang học /
   đã thuộc / em im ắng" lấy đúng nguồn số hiện có (đừng tính lại theo cách khác — §4.5q, §4b).
3. **Việc cần làm — GẬP SẴN** (`<details>` đóng mặc định). Dòng tiêu đề khi gập: "Việc cần làm · 4 việc —
   2 gấp: <tóm tắt 1–2 việc gấp>". Mở ra = danh sách việc của bước 3 Giấy & Mực (`#action-center`, chấm mức ·
   câu · một nút · •••) giữ nguyên chức năng. Không có việc → dòng "Không có việc nào cần làm" (không gập).
   *(Người làm quyết: có nhớ trạng thái mở/gập bằng localStorage hay không.)*
4. **Thẻ từng lớp** (lưới 2 cột ≥ 768px, 1 cột điện thoại): tên lớp · đèn trạng thái **chữ + chấm** ("2 em cần
   chú ý" đỏ / "1 em cần chú ý" cam / "Ổn" xanh) · 3 số (đã học hôm nay x/y · % đúng tuần này · từ quá hạn) ·
   thanh mảnh "đã học hôm nay" · dòng "Cần chú ý: **Tên** (lý do), …" (tối đa 2 tên, thừa → "+N em"). Cả
   thẻ bấm được → mở đúng màn tiến độ lớp đang có (`openClassProgress`). Thứ tự thẻ: lớp có em cần chú ý
   lên trước, rồi theo thứ tự lớp PG đã sắp.
5. **Lịch sử học** (biểu đồ) gập sẵn.
- Bỏ hẳn các khối trùng ý còn lại ở Tổng quan (ô "Nhịp hôm nay" 4 số — đã thay bằng mục 2; chip lớp phẳng —
  đã thay bằng mục 4). Không xoá tính năng: mọi lối vào cũ vẫn tới được (qua thẻ lớp, danh sách việc, tab Tiến độ).
- **Chữ quản trị to lên:** thân 15px (bảng/danh sách ≥ 14px, nhãn phụ ≥ 13px) trên mọi tab quản trị.
- **Thanh trên cùng:** chỉ giữ ô tìm/⌘K + chuông + nút tài khoản; "≡ / đổi nền / đăng xuất" vào menu tài khoản.

## Nhánh 2 — Trang em + chuyển động (`hoc-sinh.html`, CSS chung)

- **Màn gõ từ:** ô trả lời nằm ngay dưới thẻ đề (không dính đáy cách nửa màn); điện thoại vẫn không bị bàn
  phím che (giữ luật cũ về bàn phím mở — đọc §4 + phép thử mobile liên quan).
- **Chọn dạng bài:** dạng "nên làm trước" (đang có nhóm này) là thẻ nổi (viền nhấn, nút chính); các dạng
  còn lại thành **dòng gọn** (tên · một dòng mô tả · trạng thái lượt), không thẻ cao.
- **Màn kết thúc:** chữ nút ngắn — "Làm lượt mới" (giải thích "xáo trộn lại toàn bộ từ" thành dòng phụ dưới
  nút hoặc title), "Học bộ tiếp theo".
- **Chuyển động** (PG từng bị chóng mặt → tối thiểu): ✓ đáp án đúng hiện bằng scale 0.8→1 + fade ≤180ms;
  thanh tiến độ bài/khối chạy mượt (transition width ≤250ms); flashcard lật = crossfade ≤180ms (KHÔNG xoay 3D);
  màn mới vào = fade 120ms. Ease-out, không nảy, không rung, không lặp. Tất cả tắt dưới
  `@media (prefers-reduced-motion: reduce)`. Không thêm chuyển động nào khác.

## Không làm

Không đổi luật học, kho, SQL, luồng; không đổi màu/token Giấy & Mực (trừ tô số đáng lo ở ô thông tin bằng
màu trạng thái có sẵn); không thêm thư viện.

## Ràng buộc

`npm test` 0 lỗi cả 3 bộ; phép thử canh bố cục cũ bị đổi có chủ ý → viết lại theo luật mới (không xoá cho
xanh); thêm phép thử cho: thứ tự khối Tổng quan, Việc cần làm gập sẵn, thẻ lớp bấm được + đúng số, cỡ chữ
quản trị ≥ 14px, chuyển động tắt khi reduced-motion, flashcard không transform 3D. Chụp kiểm bằng mắt sáng +
tối. Cập nhật CAY-CODE.md / BAT-DAU-TAI-DAY.md. Không tăng CACHE (cha làm lúc merge).

Bản dựng thử PG đã xem (dữ liệu giả): `docs/superpowers/specs/anh/2026-11-22-tong-quan-mau-A.html` (bảng tin) và `…-mau-B.html` (thẻ lớp) — lấy khối 3 ô số + dòng việc từ A, thẻ lớp từ B.
