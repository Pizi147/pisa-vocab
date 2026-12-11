# Chạy V25 trên Supabase (3 phút)

**V25 làm gì:** trang **Tổng quan** của thầy/cô nhận số đã tính sẵn cho từng em (đến hạn, quá hạn, chờ tới lượt, từ đang học),
không phải tải cả bảng lịch ôn (~30.000 dòng, ~470 KB) về máy mỗi lần mở.
Chỉ làm web nhanh hơn. Không đổi dữ liệu học của em nào. Chưa chạy thì Tổng quan vẫn ra đúng số như cũ, chỉ chậm hơn.

## Các bước
1. Vào supabase.com → mở dự án PISA Vocab → **SQL Editor** → **New query**.
2. Mở tệp `V25-MIGRATION-TONG-QUAN.sql` trong repo, chép **toàn bộ**, dán vào ô.
3. Bấm **Run**. Thấy dòng `V25 ĐÃ CÀI XONG …` (hoặc "Success") là xong.
4. Kiểm tra: xoá ô, gõ `select phien_ban_ghi_luot();` → Run → phải ra **25**.

## Nếu báo lỗi
- `cần ít nhất 24` → kho chưa chạy V24. Chạy V24 trước (`HUONG-DAN-CHAY-V24.md`) rồi chạy lại V25.
- Lỗi khác → chụp màn hình gửi lại. Chạy lại V25 nhiều lần cũng không sao.

Sau khi chạy, chuông "Kho chưa chạy đủ file" bên Quản trị tự tắt (khi web bản mới đã lên Netlify).
