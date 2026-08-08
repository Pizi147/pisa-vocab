# Cách deploy lên Netlify (đọc kỹ phần cảnh báo)

## ⚠️ SAI LẦM HAY GẶP NHẤT

**Đừng tải mã nguồn từ GitHub về rồi kéo lên Netlify.**

Bản trên GitHub **cố ý không có `js/config.js`** — file chứa khoá Supabase.
Thiếu nó thì trang chết ngay khi mở, và trình duyệt chỉ báo một lỗi khó hiểu
kiểu `requireAdmin is not defined` ở tận chỗ khác.

> Giờ nếu thiếu file này, trang sẽ hiện thông báo rõ ràng bằng tiếng Việt
> thay vì màn hình trắng — nhưng vẫn không chạy được. Phải làm đúng từ đầu.

---

## ✅ CÁCH ĐÚNG

Kéo-thả thư mục **`vocab-app`** ngay trên máy bạn:

```
C:\Users\Admin\Downloads\vocab-app-khoi-phuc\vocab-app
```

Thư mục này có sẵn `config.js`. Các bước:

1. Vào **https://app.netlify.com** → đăng nhập
2. Chọn site PISA Vocab của bạn → tab **Deploys**
3. Kéo thư mục **`vocab-app`** (cả thư mục, không phải từng file) thả vào khung
   "Drag and drop your site output folder here"
4. Chờ khoảng 30 giây

---

## Kiểm tra sau khi deploy

Mở trang admin, nhấn **Ctrl + Shift + R** (tải lại bỏ qua cache), rồi xem:

| Dấu hiệu | Nghĩa là |
|---|---|
| Giao diện có màu, có nền tối | ✅ CSS đã tải — tốt |
| Chữ đen trên nền trắng, không có khung viền | ❌ CSS chưa tải → kéo thiếu thư mục `css/` |
| Hiện bảng đỏ "Thiếu file cấu hình" | ❌ Thiếu `js/config.js` → xem phần cảnh báo trên |
| Vào được, thấy số liệu học sinh | ✅ Xong |

---

## Nếu vẫn thấy bản cũ sau khi deploy

Trang này là **PWA** — có service worker giữ bản cũ trong máy để chạy nhanh và
dùng được khi mất mạng. Vì thế mỗi lần deploy phải **tăng số cache**:

`vocab-app/service-worker.js` → dòng đầu:
```js
const CACHE = "vocab-shell-v47";   // tăng lên v48, v49...
```

Không tăng thì trình duyệt học sinh vẫn dùng bản cũ dù bạn đã deploy.

**Ép trình duyệt lấy bản mới ngay:**
1. `Ctrl + Shift + R` — thường là đủ
2. Nếu chưa được: `F12` → tab **Application** → **Service Workers** →
   bấm **Unregister** → tải lại trang

---

## Nhắc lại về khoá Supabase

- `js/config.js` — chứa khoá thật. **Có trên máy, KHÔNG có trên GitHub.**
- `js/config.mau.js` — file mẫu, có trên GitHub, không chứa khoá thật.

Nếu bao giờ cần dựng lại từ GitHub:
```
copy vocab-app\js\config.mau.js vocab-app\js\config.js
```
rồi mở `config.js` bằng Notepad, điền `SUPABASE_URL` và `SUPABASE_ANON_KEY` thật.
