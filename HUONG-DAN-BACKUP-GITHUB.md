# Backup PISA Vocab lên GitHub

Tôi đã chuẩn bị sẵn mọi thứ. Bạn chỉ cần làm **Phần 1** một lần duy nhất,
từ lần sau chỉ chạy **một lệnh** ở Phần 2.

---

## ⚠️ Đọc trước — về khoá Supabase

File `vocab-app/js/config.js` chứa đường dẫn và khoá Supabase của bạn.
Tôi **đã chặn** file này khỏi GitHub (khai trong `.gitignore`) và đã kiểm tra
lại: commit hiện tại không chứa khoá nào.

Vì sao phải chặn: khoá `anon` tuy được thiết kế để lộ ra trình duyệt, nhưng
nó chỉ an toàn khi bảng trên Supabase đã bật **RLS (Row Level Security)** đúng cách.
Đưa lên GitHub công khai là mời người lạ tới dò. Cứ giữ nó ở máy cho chắc.

**Hệ quả:** ai tải mã nguồn từ GitHub về sẽ thiếu file này. Tôi đã tạo
`vocab-app/js/config.mau.js` làm mẫu — copy thành `config.js` rồi điền khoá là chạy được.

Nếu bạn muốn repo **riêng tư** (private) thì không phải lo gì cả — xem Phần 1.

---

## Phần 1 — Làm một lần duy nhất

### Bước 1. Tạo repo rỗng trên GitHub

1. Vào **https://github.com/new**
2. **Repository name**: `pisa-vocab`
3. **Description** (tuỳ chọn): `Web học từ vựng IELTS — PISA Vocab`
4. Chọn **Private** ✅ (khuyến nghị — chỉ mình bạn thấy)
5. **QUAN TRỌNG**: KHÔNG tick "Add a README file", KHÔNG chọn .gitignore,
   KHÔNG chọn license. Phải để repo **hoàn toàn rỗng**, nếu không bước sau sẽ
   báo lỗi xung đột.
6. Bấm **Create repository**

### Bước 2. Chạy 2 lệnh

Mở **Command Prompt** (bấm phím Windows, gõ `cmd`, Enter), rồi dán từng dòng:

```cmd
cd C:\Users\Admin\Downloads\vocab-app-khoi-phuc
```

```cmd
git remote add origin https://github.com/TEN-CUA-BAN/pisa-vocab.git
```

> ⚠️ Thay `TEN-CUA-BAN` bằng tên tài khoản GitHub của bạn.
> Sau khi tạo repo ở Bước 1, GitHub hiện sẵn dòng lệnh này — bạn có thể copy thẳng từ đó.

```cmd
git branch -M main && git push -u origin main
```

Lần đầu push, GitHub sẽ hỏi đăng nhập → hiện cửa sổ trình duyệt → bấm
**Authorize**. Xong.

Nếu không hiện cửa sổ mà hỏi username/password trong màn hình đen: GitHub
**không nhận mật khẩu thường** nữa. Cách dễ nhất là cài **GitHub Desktop**
(https://desktop.github.com), đăng nhập một lần trong đó, rồi quay lại chạy lệnh.

---

## Phần 2 — Mỗi lần muốn lưu bản mới

Chỉ một lệnh, dán cả cụm vào Command Prompt:

```cmd
cd C:\Users\Admin\Downloads\vocab-app-khoi-phuc && git add -A && git commit -m "Cap nhat %date%" && git push
```

Muốn ghi chú rõ hơn thì đổi phần trong ngoặc kép:

```cmd
cd C:\Users\Admin\Downloads\vocab-app-khoi-phuc && git add -A && git commit -m "Sua panel giao them tu" && git push
```

> Nếu hiện `nothing to commit` nghĩa là chưa có gì thay đổi từ lần lưu trước — không sao cả.

---

## Cách lấy lại bản cũ khi cần

**Xem lịch sử các bản đã lưu:**
```cmd
cd C:\Users\Admin\Downloads\vocab-app-khoi-phuc && git log --oneline
```

Kết quả có dạng:
```
7f5b8f1 PISA Vocab v42 — bản đầy đủ đầu tiên
a3c9d21 Sua panel giao them tu
```

**Xem lại một file ở bản cũ** (không đụng gì tới bản hiện tại):
```cmd
git show 7f5b8f1:vocab-app/admin.html > C:\Users\Admin\Desktop\admin-ban-cu.html
```

**Quay ngược toàn bộ về bản cũ** — chỉ dùng khi thật sự cần, thao tác này
**xoá mọi thay đổi chưa lưu**:
```cmd
git reset --hard 7f5b8f1
```

---

## Tải dự án về máy khác

```cmd
git clone https://github.com/TEN-CUA-BAN/pisa-vocab.git
cd pisa-vocab
copy vocab-app\js\config.mau.js vocab-app\js\config.js
```
Rồi mở `config.js` bằng Notepad, điền khoá Supabase thật vào.

---

## Vài lỗi hay gặp

| Báo lỗi | Nghĩa là | Cách xử lý |
|---|---|---|
| `remote origin already exists` | Đã thêm remote rồi | `git remote set-url origin <link-moi>` |
| `failed to push some refs` | Repo trên GitHub không rỗng | Tạo lại repo mới, nhớ **không** tick README |
| `Authentication failed` | Chưa đăng nhập được | Cài GitHub Desktop, đăng nhập, rồi thử lại |
| `nothing to commit` | Không có gì thay đổi | Bình thường, bỏ qua |

---

## Điều nên nhớ

- **GitHub không thay thế Supabase.** Nó lưu *mã nguồn* (giao diện, logic),
  không lưu *dữ liệu* (học sinh, từ vựng, tiến độ). Dữ liệu nằm trên Supabase —
  muốn backup phần đó thì dùng chức năng backup riêng của Supabase.
- Nên push mỗi khi vừa sửa xong một việc đáng kể. Push càng thường xuyên,
  lúc cần lùi lại càng ít mất công.
- Repo Private thì chỉ mình bạn xem được; muốn chia sẻ cho ai thì mời họ trong
  phần Settings → Collaborators.
