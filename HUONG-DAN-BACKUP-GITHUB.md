# GitHub Desktop — lấy bản mới về máy & cất bản lưu

Không cần gõ lệnh. Tất cả bằng bấm chuột.

## Hiểu nhanh

| Thứ gì | Nằm ở đâu | Cất lưu bằng gì |
|---|---|---|
| **Mã nguồn** web (giao diện, luật học) | GitHub + thư mục `D:\Github\Pisa-vocab` | tự có trên GitHub |
| **Dữ liệu** (học sinh, từ vựng, tiến độ) | Supabase | `HUONG-DAN-SAO-LUU.md` |

Web nay được sửa **thẳng trên GitHub**: Claude gửi một "pull request" (PR), thầy bấm duyệt (merge) là xong.
Máy thầy **không tự biết** — phải lấy về.

---

## ⭐ Có bản mới thì làm gì?

1. Mở **GitHub Desktop**. Góc trên trái phải là repo **pisa-vocab**, nhánh **main**.
2. Bấm **Fetch origin** ở thanh trên cùng.
3. Nút đổi thành **Pull origin** → bấm. Xong, máy đã có bản mới.
4. Đưa lên mạng: xem `CACH-DEPLOY-NETLIFY.md`.

| Nút đang hiện | Nghĩa là |
|---|---|
| **Fetch origin** | Bấm để hỏi xem có gì mới không |
| **Pull origin** kèm số | GitHub có bản mới, máy chưa có — **cần bấm** |
| **Push origin** kèm số | Máy có bản lưu mà GitHub chưa có — bấm để đẩy lên |

## Khi thầy tự sửa file trên máy (hiếm)

1. GitHub Desktop hiện danh sách file vừa đổi ở bên trái.
2. Gõ mô tả ngắn vào ô **Summary** → bấm **Commit to main**.
3. Bấm **Push origin**. Bỏ bước này thì bản lưu chỉ nằm trên máy — hỏng ổ cứng là mất.

---

## Lấy lại bản cũ

- **Xem các bản đã lưu:** tab **History**. Xanh = thêm, đỏ = xoá.
- **Quay về:** chuột phải vào bản đó → **Revert changes in commit**. Lịch sử vẫn giữ nguyên nên không sợ mất.
- **Bỏ thay đổi chưa lưu:** tab Changes, chuột phải → **Discard all changes**. ⚠️ Không lấy lại được.

---

## Cài trên máy mới (làm một lần)

1. Vào **https://desktop.github.com** → **Download for Windows** → cài.
2. **File → Options → Accounts** → **Sign in** ở dòng GitHub.com → đăng nhập **Pizi147** → **Authorize**.
3. **File → Clone repository** → chọn `pisa-vocab` → chọn chỗ để (vd `D:\Github\Pisa-vocab`).
4. Trong thư mục vừa tải, chép `vocab-app\js\config.mau.js` thành `config.js` (cùng chỗ), mở bằng Notepad,
   điền khoá Supabase thật.

⚠️ `config.js` chứa khoá Supabase, đã được **chặn** khỏi GitHub. Đừng tự đưa lên. Repo để **Private**.

---

## Vài lỗi hay gặp

| Hiện tượng | Cách xử lý |
|---|---|
| `fatal: bad object …` | Đóng hẳn GitHub Desktop rồi mở lại. Không mất gì. |
| `Unable to merge unrelated histories`, hoặc báo **conflict** | **Dừng lại, chụp màn hình gửi người sửa code.** ⚠️ Đừng chạy lệnh có chữ `--force`: bản trên GitHub mới hơn bản trên máy, ghi đè là **mất hết phần vừa sửa**. |
| `'git' is not recognized` khi gõ cmd | Bình thường — dùng GitHub Desktop thì không cần gõ lệnh |
| Không thấy repo | Bấm ô chọn repo góc trên trái → `pisa-vocab` |
| **Add local repository** báo "not a git repository" | Chọn nhầm thư mục. Phải trỏ đúng `D:\Github\Pisa-vocab` |
| Đẩy lên báo lỗi xác thực | File → Options → Accounts → Sign out rồi Sign in lại |
