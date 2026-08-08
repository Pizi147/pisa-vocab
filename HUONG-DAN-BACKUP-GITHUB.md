# Backup PISA Vocab lên GitHub (dùng GitHub Desktop)

Không cần gõ lệnh. Tất cả bằng bấm chuột.

> **Tin tốt:** tôi đã tạo sẵn kho lưu trữ (repo) ngay trong thư mục dự án và
> lưu **2 bản** rồi:
> - `PISA Vocab v42 — bản đầy đủ đầu tiên`
> - `v43 — bỏ chuông trang học sinh, panel giao từ 2 tab, chỉ số trung bình`
>
> Cài GitHub Desktop xong là nó nhận ra ngay, không mất gì cả.

---

## ⚠️ Đọc trước — về khoá Supabase

File `vocab-app/js/config.js` chứa khoá kết nối Supabase của bạn.
Tôi **đã chặn** file này khỏi GitHub và **đã kiểm tra lại**: 2 bản đã lưu
không chứa khoá nào.

Vì sao phải chặn: khoá `anon` chỉ an toàn khi các bảng trên Supabase đã bật
RLS đúng cách. Đưa lên GitHub công khai là mời người lạ tới dò. Cứ giữ ở máy cho chắc.

**Nên chọn repo Private** ở Bước 3 bên dưới — khi đó chỉ mình bạn xem được.

---

## Bước 1. Cài GitHub Desktop

1. Vào **https://desktop.github.com**
2. Bấm **Download for Windows** → chạy file vừa tải
3. Cài xong nó tự mở

## Bước 2. Đăng nhập

1. Trong GitHub Desktop: **File → Options → Accounts**
2. Bấm **Sign in** ở dòng GitHub.com
3. Trình duyệt hiện ra → đăng nhập tài khoản **Pizi147** → bấm **Authorize**
4. Quay lại app, thấy tên mình là xong

## Bước 3. Thêm dự án vào app

1. **File → Add local repository** (hoặc `Ctrl + O`)
2. Bấm **Choose…** rồi trỏ tới:
   ```
   C:\Users\Admin\Downloads\vocab-app-khoi-phuc
   ```
3. Bấm **Add repository**

> App sẽ nhận ra ngay đây là repo có sẵn và hiện 2 bản tôi đã lưu.
> Muốn xem: bấm tab **History** ở góc trên bên trái.

## Bước 4. Đẩy lên GitHub

1. Bấm nút **Publish repository** (màu xanh, ở thanh trên cùng)
2. **Name**: `pisa-vocab`
3. **✅ TICK vào ô "Keep this code private"** ← quan trọng
4. Bấm **Publish repository**

Chờ vài giây. Xong — mã nguồn đã nằm an toàn trên GitHub.

---

## Từ giờ về sau: mỗi lần muốn lưu bản mới

Sau khi tôi (hoặc bạn) sửa gì đó:

1. Mở **GitHub Desktop**
2. Bên trái hiện danh sách file vừa thay đổi — xem qua cho biết
3. Ô **Summary** phía dưới bên trái: gõ ngắn gọn bạn vừa làm gì
   (ví dụ: `Sua panel giao them tu`)
4. Bấm **Commit to main**
5. Bấm **Push origin** ở thanh trên

Năm bước, khoảng 15 giây.

---

## Khi cần lấy lại bản cũ

**Xem lại các bản đã lưu:** bấm tab **History**. Mỗi dòng là một bản,
bấm vào sẽ thấy chính xác những gì đã đổi (xanh = thêm, đỏ = xoá).

**Quay ngược về một bản cũ:** chuột phải vào bản đó trong History →
**Revert changes in commit**. App tạo một bản mới đảo ngược thay đổi đó,
lịch sử vẫn giữ nguyên nên không sợ mất gì.

**Bỏ hết thay đổi chưa lưu:** ở tab Changes, chuột phải → **Discard all changes**.
⚠️ Thao tác này không lấy lại được.

---

## Nếu muốn tải dự án về máy khác

1. GitHub Desktop → **File → Clone repository** → chọn `pisa-vocab`
2. Vào thư mục vừa tải, tìm `vocab-app\js\config.mau.js`
3. Copy nó thành `config.js` (cùng thư mục)
4. Mở `config.js` bằng Notepad, điền khoá Supabase thật

---

## Điều nên nhớ

**GitHub lưu mã nguồn, KHÔNG lưu dữ liệu.**
Giao diện, logic, câu lệnh — tất cả nằm trên GitHub. Nhưng học sinh, từ vựng,
tiến độ ôn tập thì nằm trên **Supabase**. Đó là hai thứ khác nhau.

Muốn backup dữ liệu học sinh, vào Supabase → **Database → Backups**.

**Nên push khi nào:** mỗi lần vừa sửa xong một việc đáng kể. Push càng thường
xuyên thì lúc cần lùi lại càng ít mất công.

---

## Vài lỗi hay gặp

| Hiện tượng | Cách xử lý |
|---|---|
| `'git' is not recognized` khi gõ cmd | Bình thường — dùng GitHub Desktop thì không cần gõ lệnh nữa |
| Không thấy nút **Publish repository** | Bạn đang ở repo khác. Bấm ô chọn repo góc trên trái, chọn `vocab-app-khoi-phuc` |
| **Add local repository** báo "not a git repository" | Chọn nhầm thư mục. Phải trỏ đúng `C:\Users\Admin\Downloads\vocab-app-khoi-phuc` |
| Push báo lỗi xác thực | File → Options → Accounts → Sign out rồi Sign in lại |
