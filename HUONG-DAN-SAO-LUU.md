# Sao lưu dữ liệu PISA Vocab (tự động mỗi tuần)

GitHub chỉ giữ **mã nguồn**. Tên, mật khẩu, tiến độ học sinh nằm ở Supabase.
Từ giờ máy của GitHub tự chép **toàn bộ dữ liệu** mỗi **đêm Chủ nhật** và cất lại **90 ngày**.

> ⚠️ Bản sao lưu có **mật khẩu học sinh (chữ thường)**. Chỉ tải về **máy riêng của thầy**.
> Đừng gửi qua Zalo/email, đừng đưa lên Drive chung, đừng đưa vào repo.

---

## Bước 1. Thêm 2 "secret" (làm một lần)

Secret = chỗ GitHub giữ chìa khoá kín. Không ai đọc lại được, kể cả thầy.

1. Mở repo trên GitHub → bấm **Settings** (hàng tab trên cùng, ngoài cùng bên phải).
2. Cột trái: bấm **Secrets and variables** → bấm **Actions**.
3. Bấm nút xanh **New repository secret**.
4. Ô **Name**: gõ đúng `SUPABASE_URL`. Ô **Secret**: dán địa chỉ dự án Supabase
   (dạng `https://xxxx.supabase.co`) — lấy ở Supabase → **Project Settings → API → Project URL**.
   Bấm **Add secret**.
5. Bấm **New repository secret** lần nữa. Name: `SUPABASE_KEY`. Secret: dán khoá
   **anon public** (cũng ở Project Settings → API; **chính là khoá trong `js/config.js`**).
   Bấm **Add secret**.

Gõ sai chữ hoa/thường là không chạy. Hai tên đúng: `SUPABASE_URL`, `SUPABASE_KEY`.

## Bước 2. Chạy thử bằng tay lần đầu

1. Repo → tab **Actions**.
2. Cột trái bấm **Sao lưu dữ liệu**.
3. Bên phải bấm **Run workflow** → bấm nút xanh **Run workflow**.
4. Đợi 1–2 phút. Dấu ✓ xanh = xong. Dấu ✗ đỏ = có chuyện (xem "Nếu báo đỏ").

## Bước 3. Tải bản sao lưu về

1. Tab **Actions** → bấm vào lần chạy **Sao lưu dữ liệu** mới nhất.
2. Kéo xuống cuối trang, mục **Artifacts** → bấm tên `sao-luu-…` → file `.zip` tự tải về.
3. Giải nén. Bên trong: mỗi bảng một file `.json` + `tom-tat.json`.
   Mở `tom-tat.json` xem **số dòng mỗi bảng** — số `students` phải bằng số học sinh thật.

Mỗi tuần nên tải một bản về ổ máy riêng; GitHub chỉ giữ 90 ngày.

## Nếu báo đỏ

- Dòng `THIẾU SECRET` → làm lại Bước 1 (thường là gõ sai tên).
- Dòng `LỖI bảng …` → bảng đó không đọc được (khoá sai/hết hạn, hoặc Supabase đang lỗi).
  Các bảng khác **vẫn được lưu**. (Dòng `– … bảng cũ, kho không còn` là bình thường, không phải lỗi.) Chạy lại sau ít phút; còn đỏ thì nhắn người hỗ trợ kèm tên bảng.

## Khi cần khôi phục

Chỉ làm khi dữ liệu thật sự mất/hỏng. **Đừng tự làm một mình — nhờ người rành kỹ thuật.**
1. Tải bản sao lưu gần nhất, kiểm `tom-tat.json` đủ số dòng.
2. Nếu **chỉ hỏng một bảng**: nạp lại bằng lệnh (trên máy riêng, trong thư mục repo):
   ```
   SUPABASE_URL=... SUPABASE_KEY=... node kiem-thu/khoi-phuc.js <thư mục đã giải nén> <tên bảng>
   ```
   Lần đầu chỉ **chạy thử** (báo sẽ nạp bao nhiêu dòng, chưa ghi gì). Đúng rồi thì thêm `--ghi` ở cuối để ghi thật.
   Lệnh **ghi đè** dòng cùng mã bằng bản sao lưu (tiến độ mới hơn của các dòng đó lùi về cũ), dòng không có trong
   bản sao lưu thì giữ nguyên. Khoá anon bị chặn ghi thì dùng khoá **service_role** (Project Settings → API) — chỉ trên máy riêng.
3. Nếu **mất cả dự án**: tạo dự án Supabase mới, chạy lại các file SQL theo thứ tự
   (xem `KHO-THAT.md` mục 8), rồi nạp dữ liệu **theo thứ tự**: `classes` → `students` → `vocab_set_groups`
   → `vocab_sets` → `vocab_words` → các bảng còn lại (bảng trỏ tới bảng khác phải nạp sau), mỗi bảng một lệnh `khoi-phuc.js … --ghi`.
4. Sau đó đổi `SUPABASE_URL` / `SUPABASE_KEY` trong `js/config.js` và trong Secrets.

Nếu nạp lại, nhớ thử bằng một em trước khi báo các em đăng nhập.
