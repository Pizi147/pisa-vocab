# HƯỚNG DẪN PHIÊN BẢN 3 (bổ sung — 20/07/2026)

Tài liệu này bổ sung cho HUONG-DAN.docx (Lần 9). Các phần KHÔNG đổi: cách deploy Netlify (Bước 5), quy trình chạy SQL an toàn, bảo mật anon key, Claude Pro vs API key — xem tài liệu cũ.

## 1. Cấu trúc file hiện tại (v3)

- `dang-nhap.html` — đăng nhập học sinh
- `hoc-sinh.html` — TOÀN BỘ trang học sinh (trang chủ, ôn tập hôm nay, flashcard, bài tập, tra cứu, tiến độ của tôi). File `trang-chu.html` cũ đã bỏ.
- `admin-login.html`, `admin.html` (Tổng quan / Lớp & Học sinh / Bộ từ vựng / Kho câu hỏi / Cài đặt), `admin-progress.html` (tiến độ chi tiết)
- `js/engine3.js` — bộ não SRS + bài tập v3 (file quan trọng nhất), `js/common.js`, `js/config.js` (chứa anon key), `css/style.css`
- Database: đã chạy `V3-MIGRATION.sql` (bảng questions, srs_states, study_sessions, question_attempts, flashcard_marks, app_config)

## 2. Các quy tắc cốt lõi của v3 (đã thống nhất)

- **Mức độ nhớ** tính theo bậc 0→5, chỉ "kết quả ĐẦU NGÀY" của mỗi từ mới được lên/xuống bậc. "Đã thuộc" = đạt bậc 5 VÀ đúng-đầu-ngày ≥ 4 ngày tách biệt. Flashcard tự đánh giá KHÔNG cộng/trừ điểm nhớ (chỉ xếp thứ tự bài tập).
- **Câu đã trả lời đúng không bao giờ lặp lại** trong bài tập bộ từ. Riêng Ôn tập hôm nay được tái dùng câu đã đúng sau ≥ 7 ngày khi hết câu mới.
- **Giới hạn 3 lượt/ngày** áp dụng cho: Điền từ, Đồng nghĩa theo câu (2 dạng dùng kho), và bài Ôn tập hôm nay. Các dạng tự sinh (Trắc nghiệm nghĩa, TN đồng nghĩa, 2 dạng nối từ) không giới hạn lượt — mỗi lượt đủ toàn bộ từ, mỗi từ 1 lần.
- **Ôn tập hôm nay**: gộp mọi từ đến hạn, mỗi từ 2 câu dạng khác nhau, trộn ngẫu nhiên, không có nối từ. Làm xong thẻ chỉ mờ đi, không ẩn.
- **Mọi tiến độ đều lưu trên server**: thoát/đăng nhập lại tiếp tục đúng chỗ (bài tập lẫn flashcard). Lượt dở không tự hủy — chỉ hủy khi bấm "Hủy lượt" và xác nhận.

## 3. Việc admin làm hằng tuần

1. Mở **Tổng quan** → xem khu **🔔 Cần xử lý**: bổ sung câu cho từ đã hết (vào Kho câu hỏi), xử lý bộ quá hạn, nhắc học sinh im ắng.
2. **Kho câu hỏi**: dán câu hàng loạt (mỗi dòng 1 câu, bọc từ trong `**...**`) → "Phân tích & xem trước" → sửa nhanh lỗi ngay từng dòng (đổi câu / chọn từ gán / đổi dạng / bỏ chọn) → Lưu. Chọn 1 học sinh ở ô bên phải để xem "Điền từ: 8/10 câu đã sử dụng" theo từng từ.
3. **Tiến độ học sinh**: lọc "⚠️ Hết/sắp hết câu"; chọn nhiều từ → thao tác hàng loạt (ôn hôm nay / hẹn ôn / tắt / bật / reset).
4. **Cài đặt**: đổi được mọi tham số SRS (khoảng ôn 5 bậc, số lượt/ngày, điều kiện Đã thuộc, công thức % nhớ...) — có hiệu lực ngay.

## 4. Changelog v3

- **Lần 10 (19-20/07/2026 — PHIÊN BẢN 3)**: Làm lại toàn bộ theo KE-HOACH-NANG-CAP-V3.md. Đã chạy V3-MIGRATION.sql (giữ lớp/học sinh/từ vựng/kho câu, reset tiến độ). Học sinh: trang chủ mới (streak, thẻ Ôn tập hôm nay nổi bật, bộ từ xếp theo deadline), 6 dạng bài + điền từ chuyển trắc nghiệm, chuẩn hóa viết hoa chống lộ đáp án, tiến độ riêng từng dạng + resume, tra cứu đầy đủ loại từ/đồng nghĩa/ví dụ + tìm kiếm + sắp xếp, flashcard 2 chế độ có animation + lưu phiên. Admin: Dashboard cảnh báo + hoạt động theo lớp, gộp Lớp & Học sinh, trang tiến độ mới với bulk actions + thống kê kho câu theo dạng, nhập câu hàng loạt tự nhận diện từ + sửa nhanh, tab tham số SRS.
