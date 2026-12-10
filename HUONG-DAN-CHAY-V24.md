# Chạy V24 trên Supabase (5 phút)

**V24 làm gì:** "hay quên" chỉ tính các lần em quên trong **30 ngày gần nhất**. Trước đây sai 2 lần là bị ôn dày mãi mãi, nên em yếu bị ngợp vào tuần 9–10.
Kèm theo: kho đếm sẵn số câu **Bỏ qua** mỗi ngày, để "ngày có học" (mốc 10 câu) không tính câu bấm Bỏ qua.
Không đổi bậc, không đổi lịch ôn của em nào. Chưa chạy thì web vẫn chạy bình thường, chỉ giữ luật cũ.

## Các bước
1. Vào supabase.com → mở dự án PISA Vocab → **SQL Editor** → **New query**.
2. Mở tệp `V24-MIGRATION-HAY-QUEN-30-NGAY.sql` trong repo, chép **toàn bộ**, dán vào ô.
3. Bấm **Run**. Thấy dòng `V24 ĐÃ CÀI XONG …` (hoặc "Success") là xong.
4. Kiểm tra: xoá ô, gõ `select phien_ban_ghi_luot();` → Run → phải ra **24**.

## Nếu báo lỗi
- `cần ít nhất 23` → kho chưa chạy V23. Chạy V23 trước rồi chạy lại V24.
- Lỗi khác → chụp màn hình gửi lại. Chạy lại V24 nhiều lần cũng không sao.

Sau khi chạy, chuông "Kho chưa chạy đủ file" bên Quản trị tự tắt (khi web bản mới đã lên Netlify).
