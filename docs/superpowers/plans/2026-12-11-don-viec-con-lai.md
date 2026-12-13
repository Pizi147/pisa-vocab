# Dọn việc còn lại — 11/12/2026

Lời PG nguyên văn: "còn gì chưa làm thì làm đi"

Không làm thay PG: chạy SQL trên Supabase, Netlify, secret sao lưu, thử điện thoại thật, chốt luật Game XP.
L6 (trần 50 mỗi mục → tối đa 150 từ/ngày) cần PG chốt cách chia trần → hỏi PG, chưa làm.

## E1 — trang thầy: 7 điểm hoãn của nhóm A (ban-giao-de-xuat-a.md dòng "Hoãn")
1. Chip lọc nhanh Tiến độ dùng im ắng TRỪ ngày rảnh (như imAngCua), không quietLabel(daysSince) thô.
2. "Đến hạn" một nghĩa ở mọi màn thầy (chọn nghĩa đang dùng ở Tổng quan, ghi rõ trong BAT-DAU).
3. odMax ("Lâu nhất N ngày") chỉ tính từ bỏ quên thật (demQuaHanThat), không gồm từ chờ tới lượt.
4. Chuông "từ bỏ quên ≥ 7 ngày" (longOv) chỉ đếm bỏ quên thật.
5. Khung #ov-nhac có khung chờ xám trước khi tải, không rỗng.
6. Chữ "nghỉ ngày rảnh · trừ N ngày rảnh" bị lặp ý → gọn một cụm.
7. Ô chữ dự phòng của "Chép danh sách" không bị vẽ lại mất.
Mỗi điểm một phép thử ĐỎ→XANH. Không đổi trần lượt mạng.

## E2 — V2 + mất mạng giữa bài
1. V2 (docs/ra-soat/2026-11-25-ra-soat-luat-hoc.md §V2): recordAttempt ghi cờ "từ mới" (chuaVaoBac1) vào question_attempts;
   demTuMoiTuanNay đếm cờ đó. SQL V26 (cột mới, sửa hàm ghi lượt V18/V24 tương ứng) + HUONG-DAN-CHAY-V26.md.
   Web phải chạy được cả khi CHƯA chạy V26 (đếm như cũ). Tệp .sql không có dòng chú thích.
2. Mất mạng giữa lúc đang làm bài (trắc nghiệm, gõ, flashcard, ôn tập): không mất câu đã làm, câu lỗi tiếng Việt
   (loiDeHieu), có Thử lại, mạng về làm tiếp đúng câu. Thêm phép thử; sửa nếu hỏng.

Gộp E1 → E2, npm test 4 bộ, ảnh sáng/tối, CACHE v190, 1 PR. PG chạy V26 sau V25.

## E3 — L6 trần tổng mỗi ngày
Lời PG nguyên văn (trả lời đề xuất "trần chung 80 từ/ngày cho cả ba mục, ưu tiên mục quá hạn lâu nhất"): "oke tăng giới hạn chung lên"
Điều phối hiểu: đồng ý thêm trần CHUNG, chốt 80 từ/ngày (PG muốn số khác thì đổi tham số).
- Trần chung 80 từ/ngày cho cả 3 mục (od2 → od1 → today, quá hạn lâu nhất trước); phần vượt vào hàng chờ như hiện nay (hoanLai).
- Nếu Cài đặt đã có tham số trần mỗi mục thì thêm "trần chung" cạnh đó, mặc định 80; không thì hằng số một chỗ.
- Mọi nơi đếm "xong phần bắt buộc" / chuỗi / số trên nút / trang thầy phải theo cùng trần (một nguồn chung).
