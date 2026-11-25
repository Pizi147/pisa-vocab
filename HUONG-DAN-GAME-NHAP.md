# GAME NHÁP — hướng dẫn cho thầy/cô

> Bản nháp 22/11/2026. Học sinh **không thấy** gì cả: trang thử không có nút nào dẫn tới,
> không ghi gì vào kho. Luật dưới đây là **đề xuất** — thầy/cô đổi số tuỳ ý.

## 1. Mở trang thử ở đâu

Gõ thẳng địa chỉ: **`<địa chỉ web của thầy>/game-thu.html`**
(chạy thử tại máy: `http://localhost:8000/game-thu.html`).

- Đăng nhập bằng **tài khoản học sinh** → thấy XP, cấp, thanh tới cấp sau, huy hiệu, XP 14 ngày gần nhất.
- Đăng nhập **thầy/cô** → thấy thêm khu **"Mô phỏng cả lớp"** ở cuối trang.
- Chưa đăng nhập → trang đưa về cửa đăng nhập; đăng nhập xong thì gõ lại địa chỉ trên.

Nút **"Chơi lại từ đầu"**: chỉ trang thử đếm lại XP từ hôm nay. Bài đã làm không mất gì.
Nút **"Tính cả lịch sử cũ"** để quay về đếm toàn bộ.

## 2. Bảng luật nháp

**Tinh thần:** thưởng làm **đều** và làm **đúng**, không thưởng làm cho nhiều.

### XP mỗi câu trả lời

| Trường hợp | XP | Vì sao |
|---|---|---|
| Đúng ở **lần đầu** gặp từ trong ngày | **10** | lần này mới đổi lịch ôn — đúng là thật sự nhớ |
| Đúng ở lượt làm lại cùng ngày | 2 | đã thấy đáp án rồi, đúng là chuyện dễ |
| Sai ở lần đầu | 1 | vẫn có công ngồi làm |
| Sai ở lượt làm lại | 0 | bấm bừa cho nhanh không ra điểm |
| **Bỏ qua** | **0 — luôn luôn** | không đổi được, để bấm "bỏ qua" liên tục không thành cách cày điểm |
| Trần XP từ câu trả lời mỗi ngày | 100 | ngồi cày 300 câu một hôm không bằng làm đều 7 hôm (bản đầu 250 — rà soát 25/11 hạ xuống, xem dưới) |

### Thưởng theo ngày

| Thưởng | XP |
|---|---|
| **Xong phần ôn bắt buộc hôm nay** (đúng luật chuỗi ngày đang dùng) | +100 |
| **Chuỗi ngày**: cộng thêm vào ngày xong ôn, 5 × số ngày liên tiếp | +5 … tối đa +35 (từ ngày thứ 7) |

Ngày rảnh vẫn giữ chuỗi như web chính, nhưng không có XP (hôm đó em không làm gì).

### Cấp

| Lên cấp | Cần thêm | Tổng XP |
|---|---|---|
| 1 → 2 | 200 | 200 |
| 2 → 3 | 300 | 500 |
| 3 → 4 | 400 | 900 |
| 4 → 5 | 500 | 1.400 |
| mỗi cấp sau | thêm 100 so với cấp trước | … tối đa cấp 50 |

Một em chăm (khoảng 30 câu đúng lần đầu + xong ôn mỗi ngày) lên chừng **cấp 6 sau 10 ngày**.

⚠️ **Vì sao trần câu 100 và xong ôn +100 (rà soát 25/11):** bản đầu (250 / +30) thì XP câu là 79% XP tối đa
một ngày — em bỏ phần ôn bắt buộc, vào bộ đã thuộc làm 25 câu dễ vẫn được 250/315. Nay cày câu mà không ôn
chỉ được 100/235. PG vẫn đổi số thoải mái, rồi chạy máy mô phỏng xem hậu quả.

### Huy hiệu

| Huy hiệu | Điều kiện |
|---|---|
| Bước đầu | có 1 ngày học — đúng luật "có học" của web (10 câu · hoặc xong ôn · hoặc ngày rảnh khi có ≥ 20 từ đang học) |
| Xong bài | xong phần ôn bắt buộc 1 ngày |
| Nếp học | xong phần ôn bắt buộc 10 ngày |
| Một tuần liền | chuỗi 7 ngày học |
| Một tháng liền | chuỗi 30 ngày học |
| Tay chắc | một ngày **xong ôn** và đúng ≥ 90% câu lần đầu (ít nhất 20 câu) |
| 50 từ thuộc hẳn | 50 từ lên **bậc 5** (thước của trang thầy/cô — trang em gọi ≥ 75% là "Nhớ tốt") |
| Cấp 5 | đạt cấp 5 |

## 3. Đổi số và xem hậu quả cho cả lớp

**Cách nhanh — ngay trên trang (thầy/cô):**
1. Mở `game-thu.html` khi đang đăng nhập thầy/cô, kéo xuống **"Mô phỏng cả lớp"**.
2. Bấm **"Tải dữ liệu lớp"** (đọc lịch sử thật của mọi em đang học, mất vài giây).
3. Đổi số trong các ô — kết quả tính lại ngay: cấp cao/thấp/trung vị, bao nhiêu em lên cấp
   tuần đầu, bao nhiêu em không lên cấp nào, mỗi huy hiệu bao nhiêu em đạt, trung bình bao
   nhiêu ngày để chạm mỗi cấp, bảng từng em.
4. Số đổi **chỉ là tạm** — tải lại trang là về bảng luật nháp. Ưng bộ số nào thì ghi lại
   gửi cho người làm web để sửa vào `vocab-app/js/game-rules.js` (hằng `LUAT`).

Đọc kết quả thế nào:
- Tuần đầu **gần như ai cũng** lên cấp, rồi tháng sau đứng yên → đường cong quá dốc: tăng "Mỗi cấp thêm" ít lại / giảm "XP lên cấp 2".
- Em chăm và em lười **cùng một cấp** → quá thoải: tăng "Mỗi cấp thêm".
- Huy hiệu **không ai** đạt hoặc **ai cũng** đạt → chỉnh ngưỡng.

**Cách chạy bằng máy (người làm web):** tải bản sao lưu mới nhất (GitHub → Actions → sao lưu →
artifact), giải nén, rồi `node kiem-thu/mo-phong-game.js <thư mục giải nén>`.

## 4. Khi thầy/cô chốt luật — CHƯA LÀM

Làm đúng thứ tự, web chính chỉ bị đụng ở bước cuối:
1. **Chép số đã chốt** vào `LUAT` trong `game-rules.js`, chạy `npm test`.
2. **Tạo bảng Supabase** cho hồ sơ game (một file migration mới; thêm tên bảng vào `BANG`
   trong `kiem-thu/sao-luu.js` — phép thử nhắc nếu quên).
3. **Đổi ruột hai hàm `docHoSo` / `ghiHoSo`** trong `game-thu.html` từ localStorage sang bảng mới.
   Không chỗ nào khác phải sửa.
4. **Gắn tab** game vào thanh điều hướng của trang em, thêm trang vào danh sách cache của
   service worker, tăng số CACHE.
