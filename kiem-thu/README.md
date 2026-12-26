# Kiểm thử tự động

Chạy thử web bằng dữ liệu giả, **không đụng vào cơ sở dữ liệu thật**.

| Bộ | Lệnh (ở thư mục gốc) | Cần thêm |
|---|---|---|
| Logic — luật, luồng dữ liệu | `npm run test:logic` | — |
| SQL — chạy mọi file trong `sql/` trên kho tạm | `npm run test:sql` | PostgreSQL |
| Trình duyệt — bố cục, mạng hỏng | `npm run test:mobile` | Chromium |
| Sao lưu + khôi phục | `npm run test:sao-luu` | — |
| **Cả bốn** | `npm test` | |

Lần đầu trên máy mới: `cd kiem-thu && npm install`. ⚠️ Thiếu PostgreSQL / Chromium thì bộ đó chỉ in cảnh báo rồi
**coi như đạt** — muốn thiếu là báo hỏng thì chạy `npm run test:ci`.

## Cách chạy nhanh trên Windows (chỉ bộ logic)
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

## Tệp khác trong thư mục (không phải phép thử)

| Tệp | Để làm gì |
|---|---|
| `kiem-thu-d4-e.js` | khối phép thử "D4 …" phía em (bố cục: đáp án, màn kết quả, tên bộ); chạy riêng: `node kiem-thu/kiem-thu-d4-e.js "NB2\|NB6"` |
| `kiem-thu-d4-t.js` | khối phép thử "D4 NB4 / NB5" trang thầy (bố cục); chạy riêng: `node kiem-thu/kiem-thu-d4-t.js "NB4\|NB5"` |
| `kiem-thu-d3-e.js` | khối phép thử "D3 …" phía em (chữ, nút, bàn phím); chạy riêng: `node kiem-thu/kiem-thu-d3-e.js "B4\|A14"` |
| `kiem-thu-d2-e.js` | khối phép thử "D2 …" phía em (số khớp nhau); dùng chung dụng cụ `dungCu` / `gomPhep` của `kiem-thu-d1-e.js`; chạy riêng: `node kiem-thu/kiem-thu-d2-e.js "A19\|B1"` |
| `kiem-thu-d1-e.js` | khối phép thử "D1 …" phía em (web giả, mạng hỏng / chậm) — nằm trong bộ trình duyệt, chạy riêng được: `node kiem-thu/kiem-thu-d1-e.js "A3\|B5"` |
| `chup-man-hinh.js` | chụp ảnh mọi màn, sáng/tối, ba cỡ máy |
| `mo-web-gia.js` · `web-gia-canh.js` | **`node kiem-thu/mo-web-gia.js [--cong N] [--mang cham\|loi] [--ngay YYYY-MM-DD] [--kho 26\|27]`** — web giả CÓ NHỚ cho người dùng thử (skill `nguoi-dung-thu`): em / thầy đăng nhập sẵn, dữ liệu cảnh ở `web-gia-canh.js`, không đụng kho thật |
| `dong-goi.js` | **`npm run dong-goi`** — sinh `web-dua-len-netlify/` (bản nhẹ thầy kéo lên Netlify) từ `vocab-app/`; **chạy sau mỗi lần sửa `vocab-app/`** (gọi luôn `tach-css-dang-nhap.js`). Bấm thử trên bản gói: `npm run test:mobile:goi` |
| `phong/` | phông Lexend thật cho phép thử trình duyệt — máy nào cũng đo đúng phông em nhìn thấy, không cần mạng |
| `tach-css-dang-nhap.js` | dựng lại `css/dang-nhap.css` — **chạy sau mỗi lần sửa `style.css`** |
| `do-toc-do.js` · `do-toc-do-trinh-duyet.js` | đo lượt mạng / byte / giây, so trước–sau |
| `sao-luu.js` · `khoi-phuc.js` | sao lưu, nạp lại dữ liệu (`HUONG-DAN-SAO-LUU.md`) |
| `mo-phong-game.js` | chạy luật game nháp trên bản sao lưu |
| `mo-phong-hs-keu.js` · `mo-phong-chuoi-r2.js` · `mo-phong-r1.js` · `ra-soat-r3.js` | mô phỏng của các đợt rà soát 12/2026 |

## Lưu ý
Thư mục `node_modules` sinh ra khi chạy lần đầu — **không cần** đưa lên Netlify,
và cũng không cần sao lưu.
