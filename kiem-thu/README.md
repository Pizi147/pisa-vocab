# Kiểm thử tự động

Chạy thử toàn bộ web bằng trình duyệt giả + dữ liệu giả, **không đụng vào
cơ sở dữ liệu thật**. Bắt được lỗi lúc chạy mà kiểm tra cú pháp không thấy.

## Cách chạy
Nhấp đúp **`CHAY-KIEM-THU.bat`** (cần cài Node.js — tải ở https://nodejs.org).
Lần đầu mất khoảng 1 phút để tải thư viện kiểm thử.

## Đọc kết quả
- `✓ ... OK` — đạt
- `✗ ... FAIL` — hỏng, có ghi lý do ngay bên cạnh

Cuối cùng in tổng kết. **Phải đạt hết** thì mới nên deploy.

Muốn xem từng mục hiện ra ngay lúc chạy: mở Command Prompt tại thư mục này rồi gõ
`set LIVE=1 && node kiem-thu.js`

## Khi thêm tính năng mới
Mở `kiem-thu.js`, tìm các dòng `check("tên mục", () => ...)` và thêm dòng tương tự.
Hàm phải trả về `true` (đạt), hoặc `false` / một chuỗi mô tả (hỏng).

## Lưu ý
Thư mục `node_modules` sinh ra khi chạy lần đầu — **không cần** đưa lên Netlify,
và cũng không cần sao lưu.
