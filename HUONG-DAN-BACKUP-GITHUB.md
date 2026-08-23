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

## ⚠️ Thư mục đã đổi tên thành `Pisa Vocab`

Thư mục trên máy trước đây tên `vocab-app-khoi-phuc`. Nay gọi là **`Pisa Vocab`**
cho dễ nhớ. Cách đổi trên máy bạn:

1. Đóng GitHub Desktop lại.
2. Vào `C:\Users\Admin\Downloads`, bấm phải vào `vocab-app-khoi-phuc` → **Rename**
   → gõ `Pisa Vocab` → Enter.
3. Mở GitHub Desktop. Nó sẽ báo **"Can't find ..."** — đây là bình thường, vì app
   nhớ đường dẫn cũ. Bấm **Locate…** rồi trỏ tới thư mục vừa đổi tên là xong.

> Đổi tên KHÔNG làm mất gì: mọi thứ bên trong (`vocab-app`, các file hướng dẫn,
> lịch sử đã lưu) đi theo nguyên vẹn. File `CHAY-THU-TAI-MAY.bat` cũng vẫn chạy
> vì nó tự tìm thư mục chứa chính nó, không ghi cứng đường dẫn.

---

## Bước 3. Thêm dự án vào app

1. **File → Add local repository** (hoặc `Ctrl + O`)
2. Bấm **Choose…** rồi trỏ tới:
   ```
   C:\Users\Admin\Downloads\Pisa Vocab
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

> **Về cảnh báo "This commit will be misattributed":**
> Đã xử lý xong, bạn sẽ không thấy nó nữa. Email trong repo giờ là
> `dovutuanphong@gmail.com`, khớp với tài khoản GitHub bạn đang đăng nhập.
> (Nếu sau này vẫn hiện, cứ bấm **Update email** — nó vô hại, chỉ ảnh hưởng
> tới việc GitHub có gắn bản lưu vào hồ sơ của bạn hay không.)

---

# ⭐ MỖI KHI SỬA XONG THÌ LÀM GÌ?

## Câu trả lời ngắn: CÓ, phải bấm tay. Nhưng chỉ mất 15 giây.

Không có gì tự động cả. Tôi sửa file trên máy bạn — file đổi ngay, nhưng
**GitHub không biết** cho tới khi bạn bấm nút.

Hãy hiểu như thế này:

| | Nằm ở đâu | Ai cập nhật |
|---|---|---|
| File trên máy | `C:\Users\Admin\Downloads\Pisa Vocab` | Tôi sửa trực tiếp — **tự động** |
| Bản lưu trên GitHub | github.com/…/pisa-vocab | **Bạn phải bấm** |

## Ba bước, làm sau mỗi buổi làm việc

1. **Mở GitHub Desktop**
   Bên trái hiện danh sách file vừa đổi. Bấm vào một file bất kỳ để xem
   chính xác dòng nào thêm (xanh), dòng nào xoá (đỏ). Không bắt buộc xem,
   nhưng nên liếc qua cho biết.

2. **Gõ mô tả** vào ô **Summary** ở góc dưới bên trái
   Viết ngắn, tiếng Việt không dấu cho chắc:
   - `Sua panel giao them tu`
   - `Bo chuong trang hoc sinh`
   - `Cap nhat giao dien tien do`

   Rồi bấm **Commit to main**.

3. **Bấm Push origin** ở thanh trên cùng
   ⚠️ Bước này mới thật sự đưa lên GitHub. Bỏ qua nó thì bản lưu vẫn chỉ
   nằm trên máy bạn — hỏng ổ cứng là mất.

## Khi nào nên làm?

**Nên:** sau mỗi buổi tôi sửa xong một đợt việc, hoặc trước khi deploy lên Netlify.

**Không cần:** mỗi lần sửa một dòng nhỏ. Gom lại một lần cuối buổi là đủ.

**Nguyên tắc:** cứ tự hỏi *"nếu bây giờ máy hỏng, mình tiếc công gì nhất?"*
Tiếc thì push.

## Làm sao biết mình đã push chưa?

Nhìn nút ở thanh trên cùng của GitHub Desktop:

| Nút hiện | Nghĩa là |
|---|---|
| **Push origin** kèm số (vd `Push origin 2`) | Còn 2 bản chưa đẩy lên — **cần bấm** |
| **Fetch origin** | Đã đồng bộ hết, không còn gì tồn |

## Nếu quên push nhiều ngày?

Không sao. Các bản lưu vẫn xếp hàng chờ trên máy. Mở app, bấm **Push origin**
một lần là đẩy hết lên cùng lúc.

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

## Khi hai bên lệch nhau (`Unable to merge unrelated histories`)

Xảy ra khi lịch sử trên máy và trên GitHub không còn chung gốc — thường vì
lịch sử bị sửa lại **sau khi** đã publish.

**Cách xử lý:** trong GitHub Desktop bấm **Repository → Open in Command Prompt**,
rồi dán:

```
git push --force-with-lease origin main
```

Lệnh này ghi đè bản trên GitHub bằng bản trên máy.

> Cửa sổ mở từ GitHub Desktop đã có sẵn Git và thông tin đăng nhập, nên không
> gặp lỗi `'git' is not recognized`.

**Có an toàn không?** An toàn khi bạn chắc bản trên máy là bản đúng và mới nhất
— trường hợp thường gặp, vì bạn chỉ làm việc trên một máy. `--force-with-lease`
an toàn hơn `--force`: nó sẽ dừng lại nếu phát hiện ai đó vừa push thứ gì lên
mà bạn chưa biết.

**Cách tránh:** đừng sửa lịch sử (đổi email tác giả, gộp bản lưu, xoá bản cũ)
sau khi đã publish. Muốn sửa thì sửa trước lần push đầu tiên.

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
| **`fatal: bad object <dãy chữ số>`** | App đang nhớ thông tin cũ. **Đóng hẳn GitHub Desktop rồi mở lại** là hết. Không mất dữ liệu gì. |
| **`Unable to merge unrelated histories`** | Lịch sử trên máy và trên GitHub khác nhau (thường do đã sửa lịch sử sau khi publish). Xem mục "Khi hai bên lệch nhau" bên dưới. |
| `'git' is not recognized` khi gõ cmd | Bình thường — dùng GitHub Desktop thì không cần gõ lệnh nữa |
| Không thấy nút **Publish repository** | Bạn đang ở repo khác. Bấm ô chọn repo góc trên trái, chọn `Pisa Vocab` |
| **Add local repository** báo "not a git repository" | Chọn nhầm thư mục. Phải trỏ đúng `C:\Users\Admin\Downloads\Pisa Vocab` |
| Push báo lỗi xác thực | File → Options → Accounts → Sign out rồi Sign in lại |
