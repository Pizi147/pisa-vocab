# Màu "mỗi khu một màu" (phương án D + sửa nền tối B) — 21/11/2026

> **ĐÃ THAY bởi Giấy & Mực 22/11/2026** — xem `docs/superpowers/specs/2026-11-22-giao-dien-giay-muc-design.md`
> và `DESIGN.md`. Giữ file này làm lịch sử; đừng làm theo phần hình thức ở dưới.

> **Đã làm** (nhánh `claude/mau-khu-mot-mau`, cache v173). Người làm tự quyết: nền tối `--on-blue`/`--on-fill` đổi sang chữ mực `#17130B` (chữ trắng trên `--blue` tối `#5B78F0` chỉ 3,9:1); `html.light` khai lại `--sun/--blue/--mint/--coral/--amber` gốc vì `:root` đã đổi; luật "không tô tab Trang chủ khi đang làm bài" thêm `#id` để thắng màu khu.

PG duyệt phương án sau khi xem ảnh so sánh 4 phương án trên trang chủ thật
(hiện tại · A+B · C · D). Bản dựng thử (CSS đè, không đụng code) nằm ở scratchpad phiên này.

## Vì sao

PG chưa hài lòng màu. Đo trên trang chủ thật:
- **Màu nhấn tranh nhau:** khối vàng to + 6 ô ngày xanh lá + viền đỏ + thanh cam + tab xanh
  dương + nhãn hồng cùng lúc. Mắt không biết bấm đâu.
- **Một màu nhiều nghĩa:** xanh lá vừa "đúng" vừa "đã học hôm đó".
- **Nền tối mất chất sticker:** bóng đen trên nền mận 1,27:1, viền đen trên thẻ 1,48:1 —
  thẻ phẳng lì. Khối vàng to trên nền tối chói (10,4:1 trên cả mảng lớn).

PG muốn **nhiều màu hơn một chút** chứ không tối giản kiểu 60-30-10.

## Mục tiêu

1. Nhiều màu nhưng có luật: **mỗi khu một màu**, **mỗi màn chỉ một màu đậm** (nút chính),
   các màu khác ở dạng nhạt làm nền khối.
2. Xanh lá / san hô **chỉ** nói đúng–sai, đã thuộc–quá hạn. Không trang trí.
3. Nền tối: viền thẻ thấy được, bóng đen sâu hơn, mảng màu lớn dịu bớt.
4. Nút chính luôn **khác hẳn** nền khối chứa nó (PG báo nút "Ôn tập hôm nay" bị chìm).

## Không làm

- Không đổi bố cục, font, bo góc, độ dày viền (giữ Pop sticker).
- Không đụng màn làm bài: vốn đã đúng luật (xanh = đúng, đỏ = sai).
- Không đụng ô bậc I–V và dải 4 mức trên biểu đồ (đã đo cho người mù màu).

## Các phương án đã cân nhắc

| | Là gì | Bỏ vì |
|---|---|---|
| A+B | mỗi màu một việc, khối hôm nay thành thẻ trắng | gọn nhất nhưng mất vui — học sinh là người dùng chính |
| C | Soft Pop: viền mỏng, màu pastel | chỉ làm dịu, không chữa chuyện màu tranh nhau |
| **D + B** ✅ | mỗi khu một màu (đậm 1, nhạt nhiều) + sửa nền tối | PG chọn |

## Bảng màu

### Khu → màu

| Khu | Đậm (nút chính, tab đang chọn) | Nhạt sáng | Nhạt tối |
|---|---|---|---|
| Trang chủ / việc hôm nay | vàng `#FFD43B` | `#FFF0B3` | `#4A4331` |
| Ôn tập | cam `#FF9F43` (tối `#F09A4A`) | `#FFE2C4` | `#4D3A30` |
| Tiến độ | tím `#9775FA` (tối `#9F86F5`) | `#E5DBFF` | `#40375A` |
| Flashcard | xanh dương `#4869F2` (tối `#5B78F0`) | `#D6DEFF` | `#333B5E` |
| Bài tập | tím nhạt dùng chung với Tiến độ | `#E5DBFF` | `#40375A` |
| **Chỉ** đúng / sai | xanh lá `#3BC97E` / san hô `#FF6B6B` | giữ `--ok-bg` / `--no-bg` | giữ |

### Nền tối (B)

```
--card:#34303D  --ink:#0A080D (bóng)  viền thẻ/khối: #6E6580 (2,7:1 trên nền)
--sun:#F2C94C (mảng lớn)  --mint:#34B572  --coral:#F07A7A  --amber:#F09A4A  --blue:#5B78F0
```

### Nút chính trong khối hôm nay

- Sáng: nền đen cố định `--den-co-dinh`, chữ vàng `--sun` (13:1) — khác hẳn khối vàng nhạt.
- Tối: vàng rực `#FFD43B`, chữ `#17130B`, bóng `3px 3px 0 #0A080D`. Nút nhỏ được rực; chỉ
  mảng lớn mới cần dịu.

### Tương phản đã đo (≥ 4,5 cho chữ)

chữ / vàng nhạt 16,2 · chữ phụ / cam nhạt 5,9 · chữ / vàng tối 8,4 · chữ phụ / vàng tối 4,7 ·
chữ phụ / cam tối 5,1 · chữ / tím tối 9,4 · chữ / xanh tối 9,4 · chữ đen / cam 9,1 ·
**chữ trắng / tím 3,36 ✗ → tab Tiến độ dùng chữ đen `#17130B` (5,5)**.

## Áp vào đâu

- **Trang học sinh:** khối hôm nay (nhạt vàng + nút như trên), 7 ô ngày "có học" = vàng nhạt
  + ✓ (bỏ xanh lá), lối vào Ôn tập = cam nhạt, nút Flashcard / Bài tập trên thẻ bộ = xanh /
  tím nhạt, tab dưới mang màu khu của nó. Trang Ôn tập và Tiến độ dùng màu khu cho tiêu đề
  khối, chip lọc đang chọn, nút chính.
- **Trang quản trị, đăng nhập:** *(quyết định của người làm)* chỉ nhận phần sửa nền tối B và
  luật "xanh lá/san hô chỉ cho trạng thái". Không chia khu màu — trang quản trị là công cụ,
  nhiều màu ở đó chỉ gây rối.

## Ràng buộc

- Màu nằm ở token trong `style.css` (`:root` = tối, `html.light` = sáng). Token khai **một
  dòng hex**, không `oklch()` / `color-mix()` cho token (máy cũ mất màu; bản dựng thử cho
  thấy `color-mix in oklch` vàng + mận ra **hồng tím**).
- Ô ngày "ngày rảnh" đang dùng `color-mix` từ `--mint` → đổi theo vàng nhạt, vẫn phân biệt
  được với "có học" (nhạt hơn + ✓ mờ như hiện tại).
- Mọi màu có nghĩa vẫn kèm biểu tượng/chữ.
- `npm test` 0 lỗi, chụp lại toàn bộ màn (`kiem-thu/chup-man-hinh.js`) sáng + tối, tăng cache.

## Để người làm quyết

- Sắc độ chính xác của màu khu trên trang Tiến độ / Ôn tập (giữ bảng trên, chỉnh nếu đo
  tương phản không đạt).
- Hover/active của tab màu khu.
