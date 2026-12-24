# Chạy file SQL trên Supabase

> ⏳ **Còn 1 file phải chạy: `V27-MIGRATION-GOM-SO.sql`** (24/12/2026, khoảng 3 phút). Làm theo 7 bước dưới đây.
> Chạy lúc nào cũng được, kể cả khi các em đang làm bài. Chưa chạy thì web vẫn chạy đúng, chỉ chậm như cũ.
> V24, V25, V26 thầy đã chạy xong ngày 15/12/2026, không phải chạy lại.

## Khi nào phải chạy

Chuông bên Quản trị báo **"Dữ liệu web (Supabase) chưa chạy đủ file SQL"** và gọi đúng tên file. Không báo thì không phải làm gì.

## Các bước (mỗi file khoảng 3 phút)

1. **Lấy file về máy:** GitHub Desktop → **Fetch origin** → **Pull origin** (nút không đổi thành Pull là máy đã có đủ).
2. **Mở thư mục `sql`:** GitHub Desktop → menu **Repository** → **Show in Explorer** → vào thư mục **`sql`**
   (thường là `D:\Github\Pisa-vocab\sql`). Mọi file SQL nằm ở đây, từ 23/12/2026 không còn ở ngoài.
3. Bấm đúp file `V…` mà chuông gọi tên (máy hỏi thì chọn **Notepad**) → **Ctrl+A** → **Ctrl+C**.
4. Vào supabase.com → mở dự án PISA Vocab → **SQL Editor** → **New query**.
5. Dán vào ô (**Ctrl+V**).
6. Bấm **Run**. Thấy dòng `V… ĐÃ CÀI XONG` (hoặc "Success") là xong.
7. Kiểm tra: xoá ô, gõ `select phien_ban_ghi_luot();` → Run → phải ra **đúng số của file vừa chạy**
   (chạy xong V27 thì ra **27**; trước đó là 26).

Nhiều file thì chạy **từ số nhỏ tới số lớn**. Chạy xong, chuông tự tắt (khi web bản mới đã lên Netlify).

## Nếu báo lỗi

| Dòng lỗi | Nghĩa là | Làm gì |
|---|---|---|
| `cần ít nhất 23` (24, 25, 26…) | Supabase chưa chạy file mang số đó | Chạy file số đó trước, rồi chạy lại file này |
| `chưa có cột lan_quen_cuoi` | Supabase chưa chạy V24 | Chạy V24, V25 rồi mới V26 |
| Lỗi khác | — | Chụp màn hình gửi lại. V24 đến V27 chạy lại nhiều lần cũng không sao |

## File đang chờ chạy

**V27 — chuông và Tiến độ mở nhanh hơn** (`V27-MIGRATION-GOM-SO.sql`)
- Chuông, Lớp & Học sinh và Tiến độ của thầy: Supabase gom số sẵn, web không phải tải trạng thái từng từ của cả trường.
- Tiến độ của em và trang một em: Supabase cộng sẵn đúng / sai / bỏ qua của từng từ, web không phải đọc mọi câu em làm từ ngày đầu.
- Chỉ nhanh hơn. Mọi con số trên màn hình giữ nguyên, không đổi dữ liệu học của em nào.

## Ba file đã chạy ngày 15/12/2026

**V24 — "hay quên" chỉ tính 30 ngày gần nhất** (`V24-MIGRATION-HAY-QUEN-30-NGAY.sql`)
- Trước đây sai 2 lần là bị ôn dày mãi mãi, nên em yếu bị ngợp vào tuần 9–10.
- Kèm theo: Supabase đếm sẵn số câu **Bỏ qua** mỗi ngày, để "ngày có học" (mốc 10 câu) không tính câu bấm Bỏ qua.
- Không đổi bậc, không đổi lịch ôn của em nào.

**V25 — Tổng quan mở nhanh hơn** (`V25-MIGRATION-TONG-QUAN.sql`)
- Trang Tổng quan nhận số tính sẵn cho từng em (đến hạn, quá hạn, chờ tới lượt, từ đang học),
  không phải tải cả bảng lịch ôn (~30.000 dòng, ~470 KB) mỗi lần mở.
- Chỉ nhanh hơn. Không đổi dữ liệu học của em nào.

**V26 — đếm đúng "từ mới trong tuần"** (`V26-MIGRATION-TU-MOI-TRONG-TUAN.sql`)
- Mỗi câu em trả lời được ghi kèm dấu "đây là từ mới" (từ đi từ bậc 0 lên bậc 1).
- Từ thầy/cô **➕ Giao thêm** mà em học trong bài tập không còn bị tính là từ mới. Hộp nhắc
  *"Tuần này em đã học … từ mới"* không chặn oan nữa.
- Không đổi bậc, lịch ôn hay kết quả học của em nào.
- Câu em làm **trước** ngày chạy không có dấu, nên riêng tuần đó vẫn đếm theo cách cũ.
