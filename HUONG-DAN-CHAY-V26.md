# Chạy V26 trên Supabase (3 phút)

**V26 làm gì:** mỗi câu em trả lời được ghi kèm một dấu "đây là từ mới" (từ đi từ bậc 0 lên bậc 1).
Nhờ vậy số **"từ mới trong tuần"** lúc em mở trang khớp đúng con số lúc em đang học: từ thầy/cô **➕ Giao thêm**
mà em học trong bài tập không còn bị tính là từ mới, hộp nhắc *"Tuần này em đã học … từ mới"* không chặn oan nữa.
Không đổi bậc, lịch ôn hay kết quả học của em nào. Chưa chạy thì web vẫn đếm như cũ, không lỗi.

⚠️ Chạy **SAU V25** (và V24). Thứ tự đúng: V24 → V25 → V26.

## Các bước
1. Vào supabase.com → mở dự án PISA Vocab → **SQL Editor** → **New query**.
2. Mở tệp `V26-MIGRATION-TU-MOI-TRONG-TUAN.sql` trong repo, chép **toàn bộ**, dán vào ô.
3. Bấm **Run**. Thấy dòng `V26 ĐÃ CÀI XONG …` (hoặc "Success") là xong.
4. Kiểm tra: xoá ô, gõ `select phien_ban_ghi_luot();` → Run → phải ra **26**.

## Nếu báo lỗi
- `cần ít nhất 25` → kho chưa chạy V25. Chạy V25 trước (`HUONG-DAN-CHAY-V25.md`) rồi chạy lại V26.
- `chưa có cột lan_quen_cuoi` → kho chưa chạy V24. Chạy V24, V25 rồi mới V26.
- Lỗi khác → chụp màn hình gửi lại. Chạy lại V26 nhiều lần cũng không sao.

**Lưu ý:** những câu em đã làm TRƯỚC khi chạy V26 không có dấu, nên tuần đang dở vẫn đếm phần đó theo cách cũ.
Từ tuần sau con số khớp hẳn.

Sau khi chạy, chuông "Kho chưa chạy đủ file" bên Quản trị tự tắt (khi web bản mới đã lên Netlify).
