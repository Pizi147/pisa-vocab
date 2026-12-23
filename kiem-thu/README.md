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

Bộ logic chia ba tệp chạy **song song** (`chay-logic.js` gọi cả ba, in bảng từng
phần rồi dòng tổng): `kiem-thu.js` (kho giả dùng chung + phần 1), `kiem-thu-2.js`,
`kiem-thu-3.js`. Chạy riêng một phần: `node kiem-thu-2.js`.

Muốn xem từng mục hiện ra ngay lúc chạy: mở Command Prompt tại thư mục này rồi gõ
`set LIVE=1 && node kiem-thu-2.js` (chạy một phần — ba phần cùng lúc sẽ in xen nhau).

## Khi thêm tính năng mới
Thêm `check("tên mục", () => ...)` vào cuối `kiem-thu-3.js` (trước "chờ mọi phép thử
bất đồng bộ"). Cần trang sạch F/FA và hàm phụ của khối F2–E1 (`dungEmF`, `chuE1`…)
thì thêm vào cuối `kiem-thu-2.js`. Hàm phụ muốn dùng ở nhiều phần thì dời lên phần
dùng chung đầu `kiem-thu.js` (trên dòng "hết phần dùng chung").
Lỗi chỉ lộ sau vài ngày (chuỗi, hạn, qua đêm, sang tuần): viết kịch bản trong `kich-ban-ds.js`, gọi bằng `kbNgay`
ở cuối `kiem-thu-3.js`; xem bảng từng ngày bằng `node kich-ban-chay-tay.js <tên>`.
Hàm phải trả về `true` (đạt), hoặc `false` / một chuỗi mô tả (hỏng).

## Lưu ý
Thư mục `node_modules` sinh ra khi chạy lần đầu — **không cần** đưa lên Netlify,
và cũng không cần sao lưu.
