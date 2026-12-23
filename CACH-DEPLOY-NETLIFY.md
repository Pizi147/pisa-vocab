# Đưa web lên Netlify & chạy thử tại máy

## Làm mỗi lần có bản mới (3 phút)

1. **Lấy bản mới về máy.** Mở **GitHub Desktop** → bấm **Fetch origin** → nếu nút đổi thành
   **Pull origin** thì bấm tiếp. ⚠️ Quên bước này là đưa nhầm bản cũ lên mạng.
2. Vào **https://app.netlify.com** → đăng nhập → chọn site PISA Vocab → tab **Deploys**.
3. Mở thư mục dự án trên máy, kéo **cả thư mục `vocab-app`** (không phải từng file) thả vào khung
   "Drag and drop your site output folder here":
   ```
   D:\Github\Pisa-vocab\vocab-app
   ```
4. Chờ khoảng 30 giây.

## Kiểm tra ngay sau đó

Mở trang Quản trị, nhấn **Ctrl + Shift + R**, rồi xem:

| Dấu hiệu | Nghĩa là |
|---|---|
| Có màu, có khung, thấy số liệu học sinh | ✅ Xong |
| Chữ đen trơn, không khung viền | ❌ Kéo thiếu thư mục `css/` → kéo lại cả `vocab-app` |
| Hiện bảng báo thiếu `js/config.js` | ❌ Kéo nhầm bản tải từ GitHub → xem mục dưới |

---

## ⚠️ Đừng kéo bản tải về (Download ZIP) từ trang GitHub

Bản trên GitHub **cố ý không có `js/config.js`** — file chứa khoá Supabase. Thiếu nó thì web không chạy.
Thư mục trên máy thầy có sẵn file này; GitHub Desktop lấy bản mới về **không** xoá nó.

- `js/config.js` — khoá thật. Có trên máy, KHÔNG có trên GitHub.
- `js/config.mau.js` — file mẫu, không có khoá thật.

Cần dựng lại trên máy mới: chép `config.mau.js` thành `config.js` (cùng thư mục `vocab-app\js`), mở bằng
Notepad, điền `SUPABASE_URL` và `SUPABASE_ANON_KEY` thật.

---

## Chạy thử tại máy

Bấm đúp **`CHAY-THU-TAI-MAY.bat`** ở thư mục dự án. Nó tự mở `http://localhost:8000`.
Máy chưa có Python/Node thì nó báo và chỉ chỗ cài.

⚠️ **Đừng bấm đúp thẳng vào `admin.html` hay `hoc-sinh.html`.** Địa chỉ khi đó bắt đầu bằng `file:///`,
trình duyệt chặn tải các file kèm theo → trang hiện bảng báo lỗi hoặc mất hết màu. **Web không hỏng.**

---

## Vẫn thấy bản cũ sau khi đưa lên?

Web giữ một bản trong máy để mở nhanh. Có bản mới thì:

- **Trang của em:** đang mở sẵn sẽ hiện băng **"Có bản mới — bấm để tải lại"**. Bấm là xong.
- **Trang thầy/cô:** nhấn `Ctrl + Shift + R`. Chưa được thì đóng hết các tab của web rồi mở lại.
- Vẫn chưa được: `F12` → tab **Application** → **Service Workers** → **Unregister** → tải lại trang.

Tất cả mọi máy đều còn bản cũ → người sửa code quên **tăng số bản**
(`vocab-app/service-worker.js`, dòng `const CACHE = "vocab-shell-v…"`, tăng số cuối lên 1). Nhắn lại để sửa.
