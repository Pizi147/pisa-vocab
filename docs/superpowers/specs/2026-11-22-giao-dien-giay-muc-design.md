# Giao diện "Giấy & Mực" — làm lại toàn web — 22/11/2026

PG chọn **phương án A** sau khi xem ảnh dựng thử A/B trên 4 màn thật (sáng + tối). PG giao toàn quyền
làm (không duyệt từng bước). Thay hẳn phong cách **Pop sticker** — KHÔNG chỉnh tiếp trên nó.

## Vì sao

PG: *"mọi thứ màu mè, khó nhìn, lóa mắt và chóng mặt — ở tất cả mọi màn, cả sáng lẫn tối"*, và
*"quá tải"*. Đo trên màn thật, năm nguồn (nặng → nhẹ):
1. Viền đen dày 2,5–3px + bóng đen lệch cứng (`3px 3px 0`, `5px 5px 0`) quanh MỌI thứ → hai lớp đường
   viền mỗi vật, mắt thấy rung. Gốc chính của "chóng mặt".
2. Khối màu đặc lớn (Ôn tập: 3 khối đỏ/cam/vàng; Tiến độ: 3 ô xanh lá/vàng/xanh dương).
3. Mỗi thẻ quá nhiều thứ (thẻ bộ: 2–3 nhãn + thanh + dòng số + 3 nút; Tổng quan thầy: 3 thẻ cảnh báo
   + 5 ô số + chip).
4. Font tiêu đề Baloo 2 tròn mập, đậm 800 khắp nơi.
5. Nền kem + thẻ trắng + khối vàng → chói.

## Mục tiêu

- Nhìn lâu không mỏi, không chóng mặt — cả sáng lẫn tối.
- Mỗi màn **một việc chính, một nút đậm**. Bớt số thứ trên màn.
- Giữ nguyên mọi chức năng, luật học, dữ liệu, chữ (copy) — chỉ đổi hình thức và bố cục.

## Không làm / chống mục tiêu

- Không đổi luật học (§4/§4b BAT-DAU-TAI-DAY.md), không đổi kho/SQL, không đổi luồng.
- Không xoá tính năng. "Gọn" = dời vào trong (vào bộ, vào menu •••, gập lại), KHÔNG bỏ.
- Thất bại dù chạy đúng: còn viền đen dày / bóng lệch ở bất kỳ đâu; nhiều hơn một màu nhấn tô khối;
  thẻ lồng thẻ; chữ dưới 4,5:1; nhãn nhỏ phía trên tiêu đề (eyebrow); thanh màu một bên thẻ
  (border-left dày làm dấu trạng thái).

## Các phương án đã cân nhắc

| | | |
|---|---|---|
| **A · Giấy & Mực** ✅ | nền giấy/than ấm, kẻ mảnh, một màu nhấn đất nung | PG chọn — dịu mắt nhất |
| B · Mềm & Ấm | thẻ trắng không viền + bóng mờ, nút theo màu khu | thẻ trắng trên nền sáng vẫn chói; nhiều màu dễ trượt lại |
| C · giữ sticker, làm dịu | viền mỏng hơn | gốc chóng mặt chính là viền + bóng sticker → loại |

## Hệ màu (token — khai MỘT dòng hex, như luật cũ)

| Token | Sáng | Tối |
|---|---|---|
| `--bg` nền trang | `#F3F0E8` | `#1C1B19` |
| `--card` thẻ | `#FBF9F4` | `#242320` |
| `--bg2` rãnh/ô nhập | `#ECE8DF` | `#2D2B28` |
| `--card2` nút phụ/hover | `#F0ECE4` | `#292825` |
| `--noi` lớp nổi (hộp thoại, menu) | `#FDFCF8` | `#302E2B` |
| `--text` | `#2A2723` | `#E6E1D8` |
| `--muted` | `#6B655B` | `#A49E93` |
| `--border` kẻ mảnh | `rgb(42 39 35 / .10)` | `rgb(230 225 216 / .09)` |
| viền thẻ (`--vien-mau`) | `rgb(42 39 35 / .13)` | `rgb(230 225 216 / .12)` |
| `--edge` viền ô nhập / nút ghost (≥3:1) | `#8F887C` | `#7A746B` |
| **màu nhấn duy nhất** chữ/link (`--accent`) | `#9C4426` | `#E3A07C` |
| nền nút chính (`--accent-btn`) | `#9C4426` chữ `#FFFFFF` | `#D98A62` chữ `#1C1B19` |
| chữ trạng thái: đúng / sai / chờ | `#2D7350` / `#AE3636` / `#8F5410` | `#86C29B` / `#E8958B` / `#DDAA66` |
| nền nhạt trạng thái `--ok-bg/--ok-fg` | `#DCEBDF` / `#1F4D33` | `#24372B` / `#BFE3CB` |
| `--no-bg/--no-fg` | `#F3DDD8` / `#6E2318` | `#40292A` / `#F2C5BE` |

Tương phản đã đo: chữ 13:1 · phụ ≥4,7:1 trên mọi nền · nhấn 6,1 (sáng) / 7,2 (tối) · nút 6,4 / 6,4 ·
viền ô nhập 3,3 / 3,4 · chữ trạng thái ≥5,4.

Các màu khối cũ (`--sun --mint --coral --amber --blue --tim`, `--vang-nhat`…) **không còn được tô
khối lớn**. Giữ tên token (nhiều chỗ đọc) nhưng đổi thành sắc rất nhạt hoà với nền (gợi ý sáng:
`#E8DAB9 #D5E6D8 #F0D5CE #EEDDC4 #D7DEEA #E0DBEA`; tối: `#3B3427 #26352B #3E2B27 #3B3125 #283141 #302C3B`,
chữ trên chúng = `--text`). Ô bậc I–V và dải 4 mức biểu đồ: giữ luật "đo cho người mù màu + luôn in
số/chữ", chọn lại sắc cho hợp nền mới và chạy lại phép đo.

## Hình khối

- **Không còn** `--sticker-1/2` (bóng lệch cứng). Bóng chỉ dùng cho LỚP NỔI (hộp thoại, menu, panel trượt,
  toast): mềm, có độ lệch + nhoè, vd `0 8px 24px rgb(0 0 0 / .12)` (tối `/ .4`).
- Viền: thẻ/nút/chip **1px** `--vien-mau` hoặc không viền (chip, nhãn); ô nhập 1px `--edge`.
- Bo góc: `--r-sm 8 · --r-md 12 · --r-lg 16`.
- Không thẻ lồng thẻ. Không `border-left` dày làm dấu trạng thái → dùng chấm tròn nhỏ hoặc biểu tượng màu.
- Nhãn (badge): không viền, chữ màu trạng thái trên nền nhạt cùng sắc.

## Chữ

- **Một font: Lexend** (đã có). Bỏ Baloo 2 khỏi `<link>` ở mọi trang (`--font-tieu-de` → Lexend).
- Tiêu đề 600–700, h1 ~1.55rem; số to 650; KHÔNG dùng 800.
- Thân 16px, line-height 1.55. Chữ hoa giãn (uppercase letter-spacing) bỏ ở nhãn nhỏ.

## Màu dùng ở đâu

- **Một nút đậm mỗi màn** (nền `--accent-btn`): Trang chủ "Ôn tập hôm nay"; Ôn tập "Ôn tất cả"; màn kết
  thúc nút chính; quản trị nút chính của form đang mở. Nút còn lại = ghost (viền `--edge`, nền trong).
- Tab đang chọn (thanh dưới/trên): nền nhấn pha 14% với `--card`, chữ `--accent`. Không còn màu theo khu.
- Đúng/sai trong bài làm: `--ok-bg/--no-bg` nhạt + ✓/✗ (giữ luật không chỉ nói bằng màu).
- Băng cảnh báo / toast: nền `--noi` + bóng mềm, chữ `--text`, biểu tượng màu trạng thái.
- Chọn chữ (`::selection`), caret, focus ring: từ màu nhấn.

## Làm gọn (bố cục)

**Trang chủ em:** khối "Hôm nay" = số từ + một câu + nút chính (bỏ vòng tròn % — số đã nói đủ). Bỏ dải
7 ô ngày (chuỗi ngày đã có ở chip đầu trang). Thẻ bộ: tên · một dòng nhãn hạn/quên (tối đa 2) · thanh
tiến độ mảnh + "6/8" · nút "Vào học" (ghost, phải). Flashcard / Bài tập vào **trong** bộ (màn chi tiết
bộ đã có hai nút này). Lối vào Ôn tập: một dòng thẻ, không thanh trái.
**Ôn tập:** ba mục là ba thẻ trung tính (màu chỉ ở biểu tượng); nút "Làm bài" ghost; "Ôn tất cả" là nút đậm duy nhất.
**Tiến độ em:** ba ô số trung tính; còn lại giữ.
**Làm bài / flashcard / kết thúc:** giữ bố cục, đổi hình khối (thẻ đề phẳng, phương án viền 1px).
**Trang thầy — Tổng quan:** gom "Nên làm trước" + "Việc cần xử lý" thành MỘT danh sách việc (mỗi dòng: chấm
mức · câu · một hành động); ô số "Nhịp hôm nay" trung tính một hàng; chip/nhãn bớt (tối đa 2/dòng).
**Trang thầy — các tab khác:** hàng nút dài → nút chính + menu •••; bảng giữ nguyên dữ liệu, kẻ mảnh.
Đăng nhập: bỏ logo nghiêng + khối vàng, một thẻ form trên nền giấy.

## Ràng buộc kỹ thuật

- Trang tĩnh + Supabase. Sửa `vocab-app/css/style.css`, HTML các trang (khối `<head>` font, cấu trúc render
  trong JS khi làm gọn). Không đụng engine chấm/lịch ôn.
- Phép thử: `npm test` 0 lỗi cả 3 bộ. Nhiều phép thử cũ canh luật Pop sticker (viền mực, bóng lệch, màu
  khu, khối vàng…): phép thử nào canh **hình thức sticker** thì viết lại theo luật mới (không xoá cho
  xanh — thay bằng phép canh luật Giấy & Mực tương ứng); phép thử canh **chức năng/ khả năng truy cập**
  giữ nguyên.
- Spec cũ `2026-11-17-giao-dien-pop-sticker-design.md` và `2026-11-21-mau-moi-khu-mot-mau-design.md`:
  ghi đầu file "ĐÃ THAY bởi Giấy & Mực 22/11/2026".
- Tạo `PRODUCT.md` (sự thật sản phẩm, từ BAT-DAU-TAI-DAY.md) và `DESIGN.md` (hệ Giấy & Mực) ở gốc repo.
- Cập nhật `CAY-CODE.md` / `BAT-DAU-TAI-DAY.md` chỗ nói về Pop sticker; tăng CACHE.

## Để người làm quyết

Sắc cụ thể của ô bậc I–V và dải biểu đồ (theo phép đo); bóng lớp nổi; chi tiết bố cục từng tab quản trị
trong khuôn "một nút chính + menu •••".
