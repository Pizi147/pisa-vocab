---
name: PISA Vocab — Giấy & Mực
description: Nền giấy / than ấm, kẻ mảnh 1px, một màu nhấn đất nung. Nhìn lâu không mỏi.
colors:
  giay-nen: "#F3F0E8"
  giay-the: "#FBF9F4"
  giay-ranh: "#ECE8DF"
  giay-nut-phu: "#F0ECE4"
  giay-lop-noi: "#FDFCF8"
  muc-chu: "#2A2723"
  muc-phu: "#6B655B"
  vien-o-nhap: "#857E72"
  dat-nung: "#9C4426"
  than-nen: "#1C1B19"
  than-the: "#242320"
  than-ranh: "#2D2B28"
  than-nut-phu: "#292825"
  than-lop-noi: "#302E2B"
  than-chu: "#E6E1D8"
  than-phu: "#A49E93"
  than-vien-o-nhap: "#827C72"
  dat-nung-sang: "#E3A07C"
  dat-nung-nut-toi: "#D98A62"
  dung-chu: "#2D7350"
  sai-chu: "#AE3636"
  cho-chu: "#8F5410"
  dung-nen: "#DCEBDF"
  sai-nen: "#F3DDD8"
typography:
  h1:
    fontFamily: "Lexend, Segoe UI, system-ui, sans-serif"
    fontSize: "1.55rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  h2:
    fontFamily: "Lexend, Segoe UI, system-ui, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 650
    lineHeight: 1.2
  so-to:
    fontFamily: "Lexend, Segoe UI, system-ui, sans-serif"
    fontSize: "2.1rem"
    fontWeight: 650
    lineHeight: 1.05
  body:
    fontFamily: "Lexend, Segoe UI, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  full: "999px"
spacing:
  s1: "4px"
  s2: "8px"
  s3: "12px"
  s4: "16px"
  s5: "24px"
  s6: "32px"
  s7: "48px"
components:
  button-primary:
    backgroundColor: "{colors.dat-nung}"
    textColor: "{colors.giay-the}"
    rounded: "{rounded.md}"
    padding: "9px 18px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.muc-chu}"
    rounded: "{rounded.md}"
    padding: "9px 18px"
  card:
    backgroundColor: "{colors.giay-the}"
    textColor: "{colors.muc-chu}"
    rounded: "{rounded.lg}"
    padding: "24px"
  input:
    backgroundColor: "{colors.giay-ranh}"
    textColor: "{colors.muc-chu}"
    rounded: "{rounded.md}"
    padding: "10px 13px"
---

# Design System: PISA Vocab — Giấy & Mực

Nguồn token là khối `:root` (tối) và `html.light` (sáng) ở đầu `vocab-app/css/style.css`; bảng
trên là bản chép cho công cụ đọc. Spec gốc: `docs/superpowers/specs/2026-11-22-giao-dien-giay-muc-design.md`
(PG chọn phương án A, 22/11/2026). Thay hẳn Pop sticker (17/11) và "mỗi khu một màu" (21/11).

## Overview

Giấy viết tay dưới đèn bàn: nền giấy ấm (sáng) hoặc than ấm (tối), mọi vật chỉ có **một nét kẻ
mảnh 1px**, chữ một font Lexend, và **một** màu nhấn đất nung dành cho việc chính. Bề mặt là
Operate: học sinh làm việc hằng ngày trên điện thoại, thầy thao tác bảng dày dữ liệu — rõ ràng
và dịu mắt quan trọng hơn trang trí. Gốc rễ: PG thấy Pop sticker "màu mè, lóa mắt, chóng mặt,
quá tải" ở mọi màn; năm nguồn đo được (viền đen dày + bóng lệch cứng, khối màu đặc lớn, mỗi thẻ
quá nhiều thứ, Baloo 2 đậm 800, nền kem + thẻ trắng + khối vàng) đều bị loại bỏ có chủ ý.

## Colors

### Primary
- **Đất nung** — chữ/link `--accent` (#9C4426 sáng · #E3A07C tối, ≥ 6:1); nền nút chính
  `--accent-btn` (#9C4426 chữ trắng · #D98A62 chữ than, 6.4:1). Màu nhấn DUY NHẤT của web.

### Neutral
- Bề mặt sáng dần theo độ nổi: trang `--bg` → thẻ `--card` → lớp nổi `--noi`; `--bg2` cho rãnh
  và ô nhập, `--card2` cho nút phụ khi rê chuột.
- Chữ `--text` (13:1), chữ phụ `--muted` (≥ 4.5:1 trên mọi bậc bề mặt).
- Kẻ mảnh `--border` (alpha .10/.09), viền thẻ `--vien-mau` (alpha .13/.12), viền ô nhập và nút
  ghost `--edge` (≥ 3:1 với mọi bậc nền kể cả lớp nổi).

### Trạng thái (không phải màu trang trí)
- Chữ: đúng `--green` · sai `--red` · chờ `--orange` (≥ 5.4:1). Nền nhạt: `--ok-bg/--ok-fg`,
  `--no-bg/--no-fg`. Nhãn bậc nhớ b3/b4 thêm `--chu-reu` / `--chu-cham` để năm bậc khác nhau.
- Các tên khối cũ `--sun --mint --coral --amber --blue --tim --vang-nhat…` còn giữ tên nhưng chỉ
  là sắc RẤT NHẠT hoà với nền, chữ trên chúng = `--text`. Không tô khối lớn bằng chúng.
- Dải "% đúng" biểu đồ `--st-xanh/--st-vang/--st-cam/--st-do`: đã đo bằng `validate_palette.js`
  cho người mù màu, số % luôn in trong dải.
- Ô bậc I–V: năm sắc cùng độ sáng L (87% sáng / 40% tối), độ rực 0.055, chữ La Mã luôn in.

### Named Rules
- **Một màu nhấn.** Không có màu thứ hai tô khối. Mức gấp, trạng thái nói bằng chấm/biểu tượng.
- **Mỗi màn một nút đậm.** Trang chủ "Ôn tập hôm nay"; Ôn tập "Ôn tất cả"; màn kết thúc nút
  chính; quản trị nút chính của form đang mở. Còn lại là nút ghost. (Phép thử canh.)

## Typography

Một font: **Lexend** 400..700, nạp ở `<head>` mỗi trang (`display=swap`). Không Baloo 2, không 800.

### Hierarchy
- h1 1.55rem/700 · h2 1.35rem/650 · h3 1.12rem/650 · số to ~2.1–2.4rem/650 (tabular-nums).
- Thân 16px, line-height 1.55; chữ phụ .85–.9rem.
- Nhãn nhỏ: chữ thường, không chữ hoa giãn. Không nhãn nhỏ phía trên tiêu đề (eyebrow).

## Layout

Giữ nguyên bố cục hiện có của từng màn (bước 1 chỉ đổi hình thức). Điện thoại < 768px: thanh
điều hướng dính đáy; màn làm bài/flashcard có vùng trả lời dính đáy. Máy tính ≥ 1024px: trang
chủ hai cột. Khoảng cách bội số 4px (`--s-1`…`--s-7`). Phần "làm gọn bố cục" của spec (bỏ vòng
tròn, bỏ dải 7 ngày, gom danh sách việc quản trị, menu •••) thuộc bước 2–3.

## Elevation & Depth

- Thẻ thường **phẳng**: nền khác bậc + viền 1px, không bóng.
- Bóng **chỉ** cho lớp nổi (hộp thoại, menu, panel trượt, thanh chọn nhiều, toast, băng cảnh
  báo): `--bong-noi` = `0 8px 24px` + `0 1px 3px`, alpha .12 sáng / .4 tối — mềm, có nhoè.
- Cấm bóng lệch cứng zero-blur (`3px 3px 0`) ở bất kỳ đâu. (Phép thử soi mọi phần tử.)

## Shapes

Bo `--r-sm 8 · --r-md 12 · --r-lg 16 · --r-full`. Bo lồng nhau: bo trong = bo ngoài − đệm.
Viền 1px; nhãn/badge không viền. Không thẻ lồng thẻ: ô số trong thẻ chỉ có nền rãnh.

## Components

### Buttons
- Chính: nền `--accent-btn`, chữ `--on-fill`, viền cùng màu. Ghost (`.btn-ghost`, `.btn-icon`):
  nền trong, viền `--edge`, chữ thường. Nguy hiểm (`.btn-red`): nền `--no-bg` chữ `--no-fg`.
- Tên cũ `.btn-sun` / `.btn-ink` = nút chính. Nhấn: nhích xuống 1px. Rê chuột: sáng/tối 8%.

- Vùng chạm trang em (U1 10/12): mọi nút, chip, dòng thư mục, ô tìm, liên kết đường dẫn ≥ 44px
  trên điện thoại. Chữ nhỏ thì nới bằng đệm (liên kết inline) hoặc `::before` trong suốt (ô "?"),
  không phóng to chữ. Ô "?" (`.k-hoi`) trên máy không rê chuột: chạm là hiện lời giải bằng toast.

### Chips / Badges
- Badge: viên thuốc không viền, chữ màu trạng thái trên nền pha 12–14% cùng sắc.
- Chip lọc / tab đang chọn: nền nhấn pha 14% với `--card`, chữ `--accent`. Một kiểu cho mọi khu.

### Cards / Containers
- `.card`: nền `--card`, viền `--vien-mau` 1px, bo 16, không bóng. Rê chuột (thẻ bấm được):
  viền đậm lên `--edge`.
- Ôn tập 3 mục, Tiến độ 3 ô, khối "Hôm nay": thẻ trung tính; màu chỉ ở ô biểu tượng/chấm.

### Inputs / Fields
- Nền `--bg2`, viền 1px `--edge`; focus: viền nhấn + quầng `--ring` 3px; bàn phím thêm outline.

### Navigation
- Thanh trên mờ nền giấy; điện thoại thanh dưới nền `--card` kẻ trên 1px.

### Làm bài
- Thẻ đề phẳng; phương án viền 1px. Đúng: nền xanh nhạt + viền xanh + ✓. Sai: nền đỏ nhạt +
  viền đỏ + ✗. Khung phản hồi cùng sắc nhạt; nút "Tiếp" là nút chính.

## Do's and Don'ts

### Do:
- Dùng token, không mã màu rời. Token màu một dòng hex.
- Nói trạng thái bằng chữ + biểu tượng, màu chỉ là kênh phụ.
- Nghĩa của một nhãn không được CHỈ nằm trong chú thích rê chuột (`data-tip`): điện thoại không rê được.
  Viết chữ ngắn ngay trên nhãn ("2 trễ 1 ngày", không phải "🟠 2"). (U2, 10/12/2026)
- Đo tương phản bằng phép thử (`npm test`), không bằng mắt.
- Theme cả phần trình duyệt tự vẽ: `::selection`, caret, focus ring, thanh cuộn từ màu nhấn.

### Don't:
- Viền dày 2–3px, bóng lệch cứng, khối màu đặc lớn, font 800, Baloo 2.
- Thanh màu một bên thẻ (`border-left` dày làm dấu trạng thái).
- Hai nút nền màu nhấn trên cùng một màn.
- Thẻ lồng thẻ; nhãn eyebrow; chữ dưới 4.5:1.
