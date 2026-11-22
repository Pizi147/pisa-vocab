# Làm lại giao diện PISA Vocab — phong cách "Pop sticker"

> **ĐÃ THAY bởi Giấy & Mực 22/11/2026** — xem `docs/superpowers/specs/2026-11-22-giao-dien-giay-muc-design.md`
> và `DESIGN.md`. Giữ file này làm lịch sử; đừng làm theo phần hình thức ở dưới.

Ngày: 17/11/2026 · Trạng thái: PG đã duyệt (cách 2, phong cách A, tối "Mực đêm" nền mận xám, mặc định theo điện thoại)

## 1. Vì sao làm

Trang học sinh là thứ các em mở mỗi ngày, chủ yếu trên **điện thoại**, và PG muốn
dùng điện thoại nhiều hơn nữa. Giao diện hiện tại đúng về chức năng nhưng:

- trông như phần mềm công sở xanh đen, chưa "bắt mắt" với học sinh;
- trên điện thoại, đầu màn hình bị chiếm bởi thanh trên cùng (nút "Đổi mật khẩu",
  "Đăng xuất" to nhất), ba tab chính nằm xa ngón cái;
- việc cần làm hôm nay bị đẩy xuống dưới lời chào, ngày tháng, nút hướng dẫn;
- thẻ bộ từ chồng nhiều nhãn (8/8 · 8 từ đang học · 0 đã thuộc · 0%), mắt không biết
  nhìn đâu; emoji dùng làm biểu tượng ở khắp nơi, không đồng bộ.

PG nói: *"Dùng cho học sinh nên không nhất thiết quá chuyên nghiệp, nhưng cần bắt mắt,
trực diện, vào thẳng những chỗ cần thiết."* Ưu tiên trang học sinh, làm cả trang quản
trị, và làm tốt trên điện thoại.

## 2. Mục tiêu · Không làm · Thất bại nếu

**Mục tiêu**
1. Mở trang chủ trên điện thoại 360–412px: thấy ngay **việc hôm nay + nút làm** trong
   màn hình đầu tiên, không phải cuộn.
2. Một phong cách thị giác thống nhất, vui, rực: "Pop sticker" (mục 4).
3. Điều hướng chính nằm **dưới đáy** trên điện thoại, trong tầm ngón cái.
4. Màn làm bài và flashcard: nút to, nút "Tiếp" nằm ở đáy, không có gì thừa phía trên.
5. Trang quản trị dùng chung hệ màu/chữ/nút mới và không vỡ trên điện thoại.

**Không làm**
- Không đổi bất kỳ **luật học** nào: bậc nhớ, lịch ôn, chấm điểm, hỏi lại câu sai,
  ngày rảnh, chuỗi ngày, cách ghi kho. Không đổi SQL, không thêm truy vấn mới.
- Không chuyển sang framework, không thêm bước build. Vẫn là HTML + CSS + JS thuần,
  đưa thẳng thư mục `vocab-app/` lên Netlify.
- Không viết lại bố cục trang quản trị (chỉ khoác áo + sửa chỗ vỡ trên điện thoại).
- Không thêm tính năng mới ngoài vòng tiến độ + dải 7 ngày ở trang chủ (dùng dữ liệu
  đã có sẵn).

**Thất bại nếu** (dù trông đẹp)
- Bất kỳ phép thử nào trong `npm run test:ci` đỏ mà không có lý do được PG đồng ý.
- Một chữ/nhãn **nói sai tình trạng** — các luật chữ PG đã chốt trong code (ví dụ "chỉ
  100% mới được xanh", "không quát 'Quá hạn' khi đã học xong bộ", "null ≠ 0 ở chuỗi
  ngày", "mạng hỏng thì báo lỗi chứ không báo 'xong hết rồi'") bị mất trong lúc viết
  lại HTML.
- Chữ tiếng Việt bị cắt dấu, tràn ngang ở 360px, hoặc tương phản dưới 4.5:1.
- Trang chậm đi rõ rệt (font nặng, hiệu ứng tốn máy trên điện thoại cũ).

## 3. Cách làm đã chọn

Đã cân nhắc ba cách (PG chọn **cách 2**):

| Cách | Nội dung | Được | Mất |
|---|---|---|---|
| 1. Thay áo + sắp lại khung | CSS mới, giữ HTML từng màn | rủi ro thấp | khung cũ còn ở chỗ không đụng |
| **2. Viết lại HTML từng màn học sinh** ✅ | viết lại phần dựng giao diện (HTML tĩnh + chuỗi template trong JS) của mọi màn học sinh, giữ logic | tự do thiết kế, đúng ý PG "đầu tư hẳn hoi" | nhiều chỗ phải sửa, phải giữ kỹ luật chữ + id |
| 3. Chuyển framework | React/Vue… | — | loại: phải làm lại cả dự án + bộ phép thử |

**Ranh giới của cách 2** — đây là phần quan trọng nhất cho người làm:

- **Được viết lại:** khung HTML tĩnh của `hoc-sinh.html`, `dang-nhap.html`, và mọi
  chuỗi template HTML trong các hàm vẽ màn (`_showHomeThat`, `renderSetWords`,
  `dongTuHtml`, `renderQuestion`, `renderFlashcard`, `renderReviewBuckets`,
  `renderMyProgress`, `renderDone`, `renderRecap`, các hộp thoại…), cùng toàn bộ
  `css/style.css`.
- **Giữ nguyên tuyệt đối:** logic quyết định (chọn từ, tính số, khi nào ghi kho,
  khoá chống bấm hai lần, đường lui), **mọi `id`** mà JS hoặc phép thử tra cứu,
  các thuộc tính `data-*` mang dữ liệu, luật "không nhồi dữ liệu vào onclick"
  (common.js), phím tắt bàn phím (1–4, A/D/W/S/P).
- **Class:** đổi tự do, **trừ** class mà JS hoặc phép thử dùng làm móc
  (`.choice`, `.phan-hoi`, `.hidden`, `.active`, `.flashcard`, `.cta-main`, `.chip`
  …). Người làm phải lập danh sách móc thật bằng cách grep `kiem-thu/*.js`,
  `js/*.js` và phần `<script>` của từng trang **trước** khi đổi class nào.
- **Chữ:** được viết lại cho gọn, nhưng **ý nghĩa** của từng nhãn trạng thái phải giữ
  đúng luật đang ghi trong chú thích code. Chú thích `⚠️` cạnh template là luật,
  không phải trang trí — mang theo sang template mới.
- Phép thử nào khẳng định **hình thức** cũ (ví dụ đếm đúng 6 ô của một lưới, tìm đúng
  một emoji) mà bố cục mới đổi hợp lý thì được sửa phép thử, **kèm ghi lý do** ngay
  tại phép thử. Phép thử nào khẳng định **ý nghĩa/luật** thì không được sửa để cho
  xanh — sửa code.

## 4. Phong cách "Pop sticker" (PG đã duyệt bằng bản phác)

Bản phác nằm ở `.superpowers/brainstorm/…/content/` (`phong-cach.html`,
`man-chinh-A.html`, `trang-chu-va-toi-v2.html`, `toi-kem-v4.html`).

**Chất liệu:** khối màu đặc như sticker dán, **viền đặc dày + bóng đổ đặc lệch
xuống phải, không mờ**. Bo góc to, chữ tiêu đề tròn mập.

**Màu — chế độ sáng (mặc định)**
| Vai trò | Màu |
|---|---|
| Nền trang | `#FFF6E5` (kem) |
| Thẻ | `#FFFFFF` |
| Mực / viền / bóng | `#17130B` |
| Vàng nắng (ô việc hôm nay, điểm nhấn chính) | `#FFD43B` |
| Xanh dương (tab đang chọn, nút phụ) | `#4C6EF5` |
| Xanh bạc hà (đúng, tiến độ) | `#3BC97E` |
| San hô (hạn, sai, cảnh báo) | `#FF6B6B` |

**Màu — chế độ tối: bộ "Mực đêm"** (PG chốt 17/11/2026, bản phác `toi-lam-lai-v6.html`).
Nền **mận xám** (không đen kịt), viền + bóng là **mực tối** đúng như bản sáng — nền đủ
sáng nên bóng tối nhìn rõ như khối nổi. Khối màu giữ độ rực gốc.
*(Thay hẳn các bản tối trước: kem trầm trên nền #141118 — PG thấy quá đen.)*
| Vai trò | Màu |
|---|---|
| Nền trang | `#2A2631` (mận xám) |
| Thẻ | `#353040` |
| Rãnh (nền thanh tiến độ, ô trống) | `#433D4E` |
| Chữ | `#F4EDE0` |
| Chữ phụ | `#B9B0C4` |
| **Viền + bóng** | **`#131017`** (mực đêm) |
| Vàng / xanh dương / bạc hà / san hô | `#FFD43B` / `#4C6EF5` / `#3BC97E` / `#FF6B6B`; chữ trên khối vàng, bạc hà và san hô là mực `#17130B`, trên xanh dương là trắng. *(Xanh dương đổi từ `#5C7CFA` của bản phác sang `#4C6EF5` vì chữ trắng trên `#5C7CFA` chỉ đạt ~3,7:1; `#4C6EF5` đạt 4,56:1.)* |
| Chữ/viền nhấn xanh trên nền tối (link, chữ màu nhấn) | `#9DB0FF` — khối xanh `#4C6EF5` không đủ tương phản khi dùng làm CHỮ trên nền mận xám |
| Ô đáp án ĐÚNG (nền / chữ) | `#24503B` / `#B6F5D2` |
| Ô đáp án SAI + khung phản hồi sai (nền / chữ) | `#5B2B33` / `#FFC2C2` |

**Mặc định sáng hay tối — PG chốt: theo điện thoại.** Em nào đã từng bấm nút đổi
(`vocab_theme` = `"light"` / `"dark"` trong localStorage) thì giữ đúng lựa chọn đó.
Em chưa từng chọn thì theo cài đặt máy (`prefers-color-scheme`): máy tối → web tối,
máy sáng → web sáng. Việc này phải được quyết **trước khi trang vẽ** (đoạn
`applySavedTheme` đầu `common.js`, chạy ngay khi nạp) để không chớp màu. Người làm
chọn cách tổ chức token (ví dụ `:root` = sáng, `html.dark` = tối) và sửa lại
`applySavedTheme` / `toggleTheme` / nút chuyển cho khớp; hai giá trị cũ của
`vocab_theme` vẫn phải được hiểu đúng.

**Dải trạng thái 4 mức** (xanh · vàng · cam · đỏ) trên biểu đồ và bậc nhớ: giữ
nguyên nguyên tắc **đã đo cho người mù màu** và **luôn in số/chữ trong dải**; người
làm chọn sắc độ mới cho hợp bảng màu nhưng phải chạy lại phép đo tương phản như
chú thích hiện tại mô tả.

**Chữ:** tiêu đề **Baloo 2** (700–800), chữ thường **Lexend** (400–700). Cả hai có
đủ dấu tiếng Việt. Thay Be Vietnam Pro. Chữ thân ≥ 16px trên điện thoại.

**Biểu tượng:** bỏ emoji làm biểu tượng giao diện, thay bằng SVG nét (kiểu Lucide,
nét 2.2–2.4, bo tròn), nhúng thẳng trong trang (không thêm thư viện). Emoji vẫn được
dùng trong **câu chữ** khi nó là cảm xúc (🎉 khi xong bài), không làm nút/biểu tượng.

**Mười luật UI chung (PG yêu cầu 17/11/2026, áp cho mọi giao diện):**
| Luật | Áp thế nào trong dự án |
|---|---|
| Bo góc lồng nhau | bo trong = bo ngoài − khoảng đệm (`calc(var(--r-lg) - <đệm>)`): nút trong khối vàng, ô số phím trong nút đáp án, thẻ trong hộp thoại |
| Viền alpha | mọi **đường kẻ mảnh** (bảng, phân cách, viền nhạt) dùng `rgb(23 19 11 / 0.12)` (sáng) / `rgb(244 237 224 / 0.12)` (tối). **Ngoại lệ có chủ ý:** viền sticker dày quanh khối giữ màu mực đặc — đó là phong cách |
| Bảng màu OKLCH | *(đợt 2, 18/11/2026 — sửa lại)* token màu (custom property) chỉ khai **một dòng hex**: custom property không bị trình duyệt kiểm lúc đọc CSS nên dòng `oklch()` đứng sau luôn thắng và máy cũ mất sạch màu; sRGB và oklch cho cùng giá trị nên bỏ dòng oklch. `oklch()` chỉ dùng ở property thật có dòng hex dự phòng đứng trước (ô bậc I–V, gradient `in oklch`). Ô bậc I–V và nhãn trạng thái cùng độ sáng L; riêng dải 4 mức biểu đồ **cố ý** khác L để người mù màu phân biệt |
| Gradient `in oklch` | mọi gradient (`linear-gradient(90deg in oklch, …)`), có dòng dự phòng không `in oklch` đứng trước |
| Nét icon theo độ đậm chữ | `stroke-width` lấy từ biến theo độ đậm chữ cạnh nó: 400→1.75 · 500→2 · 600→2.25 · 700→2.5 · 800→2.75 |
| Carousel mờ mép | hiện chưa có carousel; bảng/biểu đồ cuộn ngang **không** làm mờ mép (che số). Nếu sau này có hàng cuộn kiểu carousel: `mask: linear-gradient(90deg, transparent, black 15% 85%, transparent)` |
| Đổi icon có blur | nút sáng/tối, nút Ưu tiên: icon cũ mờ dần + `filter: blur(4px)`; giảm chuyển động thì đổi tức thì |
| Dark mode: bề mặt sáng dần | ba bậc nền tối: trang `#2A2631` → thẻ `#353040` → lớp nổi (hộp thoại, menu, thả xuống) `#484252` *(đợt 2: trước là `#433D4E`, trùng rãnh/ô nhập)*. Viền **ô nhập và nút ghost** ở chế độ tối là `#9A91A8` (token `--edge`, ≥ 3:1 với nền/thẻ/lớp nổi — mực `#131017` chỉ 1.27:1 nên không đủ); bóng sticker vẫn mực đặc. Bóng mực vẫn giữ làm nét sticker nhưng không là cách duy nhất thể hiện chiều sâu |
| `100dvh` | thay mọi `vh` (có dòng `vh` dự phòng đứng trước) |
| Ảnh nền trắng `multiply` | hiện không có ảnh sản phẩm; ghi để dùng khi có |

**Chuyển động:** nhấn nút thì khối "lún" vào bóng (dịch 2–3px, bóng ngắn lại),
150–200ms. Lật thẻ flashcard giữ hiệu ứng lật. Tôn trọng `prefers-reduced-motion`.

## 5. Từng màn (trang học sinh)

### Khung chung
- **Điện thoại (< 768px):** thanh điều hướng **dưới đáy** cố định với 3 mục
  Trang chủ · Ôn tập · Tiến độ (giữ `#nav-home`, `#nav-review`, `#nav-progress`).
  Mục đang chọn là khối xanh dương có viền. Chừa `safe-area-inset-bottom`.
  Đầu trang chỉ còn: lời chào nhỏ + tên to + chip chuỗi ngày + **một nút tài khoản**
  mở menu nhỏ (Đổi mật khẩu · Đổi sáng/tối · Đăng xuất).
- **Máy tính:** thanh trên cùng như hiện nay nhưng khoác áo mới; nội dung trang chủ
  chia hai cột (trái: việc hôm nay + 7 ngày; phải: các bộ từ).
- Trong **màn làm bài và flashcard**: ẩn thanh điều hướng dưới đáy, chỉ còn nút ✕ +
  thanh tiến độ + "câu 4/12".

### Trang chủ
1. Lời chào + tên + chip "🔥 N ngày" (chuỗi = `null` thì hiện "—", đúng luật hiện có).
2. **Khối vàng "việc hôm nay"** (thay `#cta-main` + `#goal-card`):
   **vòng tròn** % đã ôn hôm nay (`doneW/need` như code hiện tại), số "10/24 từ",
   ước lượng thời gian nếu có, và **một nút đen to** với nội dung theo đúng các nhánh
   hiện có của `capNhatViecTiepTheo` (làm tiếp bài dở · ôn tập hôm nay · xong ôn còn
   bộ được giao · xong hết). Trạng thái "xong hết" giữ câu lấy từ `xongThiLamGi()`.
3. **Dải 7 ô** cho 7 ngày gần nhất: có học = bạc hà, ngày rảnh được tính = bạc hà
   nhạt (hoặc ký hiệu riêng), bỏ = rãnh trống, hôm nay = vàng.
   *(Quyết định của người viết thiết kế)* Một ngày được tô "có học" **theo đúng luật
   tính chuỗi** trong `getStudentActivity` (sau `NGAY_DOI_LUAT_CHUOI` chỉ tính ngày có
   dấu xong-flow hoặc ngày rảnh hợp lệ), **không** theo `byDay > 0`. Nếu không, dải có
   thể hiện chuỗi xanh liền trong khi chip chuỗi nói đã đứt — đúng kiểu "nhãn nói
   sai". Cách làm: `getStudentActivity` trả thêm tập ngày đã tính chuỗi (biến `days`
   đang có sẵn bên trong) — chỉ thêm trường vào kết quả, không thêm truy vấn, không
   đổi cách tính. Khi `duDuLieu === false`: cả dải hiện trạng thái "chưa đọc được"
   (ô gạch chéo / mờ + chữ nhỏ), **không** vẽ thành ngày trống (null ≠ 0).
4. Lối vào "Chi tiết từng mục ôn tập" (`#due-details`) giữ, khoác áo mới.
5. **Danh sách bộ**: giữ thứ tự và nhóm hiện có (có hạn → được giao → bộ chung theo
   thư mục). **Mỗi thẻ bộ** gọn lại: tên bộ · **một** nhãn nặng nhất (hạn / quá hạn /
   bộ mới — theo đúng luật chọn nhãn hiện tại) · một thanh tiến độ kèm số "18/29" ·
   hàng nút như hiện có (Vào học · Flashcard · Bài tập). Dòng số phụ gom về một dòng
   chữ nhỏ.

### Chi tiết bộ (`#view-set`)
Nút ← tròn có viền · nhãn hạn san hô góc phải · tên bộ chữ to · mô tả · **một** thanh
tiến độ ("18/29 từ đã học · 5 đã thuộc") · hai nút lớn **giữ đúng hai lối hiện có:
Flashcard và Bài tập** (bản phác ghi "Học tiếp" chỉ để minh hoạ) · hàng tìm từ + nút
ⓘ cùng một hàng (luật PG) · danh sách từ: mỗi từ một dòng — từ (loại từ) / nghĩa,
**bậc nhớ I–V là ô vuông màu** bên phải; các nút Ưu tiên / Đã thuộc giữ như hiện có,
"hai ô bằng nhau, đúng hàng lối" (luật PG).

### Chọn dạng bài / chọn chế độ flashcard
Mỗi dạng là một thẻ sticker to (tiêu đề + mô tả ngắn + trạng thái lượt), một cột trên
điện thoại, hai cột trên máy tính.

### Làm bài (`#view-session`)
Hàng đầu: nút ✕ (gọi `confirmExit`) · thanh tiến độ dày · "4/12". Dòng nhỏ tên mục
+ lượt. Đề trong **thẻ trắng to giữa màn** (từ chữ Baloo cỡ lớn). Phương án là nút
to cả chiều ngang có ô số phím 1–4. Sau khi trả lời: đúng = bạc hà, sai = san hô
kèm nghĩa của phương án (`ghiNghiaVaoPhuongAn`), phương án không liên quan mờ đi
(luật hiện có). **Vùng `#answer-zone` chuyển xuống đáy màn hình** (dính đáy trên
điện thoại) chứa nút Bỏ qua trước khi trả lời, và phản hồi + nút "Tiếp →" sau khi
trả lời. Các dạng nghe-viết, tự gõ, nối từ dùng cùng khung.

### Flashcard (`#view-flashcard`)
Thẻ to gần cả màn, có lớp thẻ phía sau tạo cảm giác xấp bài, mặt trước nền vàng,
mặt sau nền trắng. **Giữ đúng các nút hiện có**: Trước · Nghe · Lật · Sau (và phím
A/P/W-S/D), vuốt để chuyển; nút "Kết thúc lượt" ở thẻ cuối. Trên điện thoại hàng nút
nằm ở đáy.

### Ôn tập (`#view-review-hub`, `#view-review-list`)
Ba khối (quá hạn 2 ngày · quá hạn 1 ngày · hôm nay) thành ba thẻ sticker, khối
có việc thì tô màu đặc (san hô / cam / vàng), khối trống thì mờ với chữ "Không có từ
nào". Danh sách từ cần ôn dùng chung kiểu dòng từ của màn chi tiết bộ.

### Tiến độ (`#view-progress`)
Ô chỉ số thành 3 sticker màu (đã thuộc · cần ôn hôm nay · chuỗi ngày). Biểu đồ lịch
sử giữ `chartBlock/chartSvg` (chỉ đổi màu theo token mới). Chip lọc thành viên thuốc
có viền. Danh sách từ dùng chung kiểu dòng từ.

### Kết thúc bài, hộp thoại, thông báo, băng cảnh báo
Kết quả bài: thẻ sticker lớn với số đúng/sai to. Hộp thoại: khối trắng viền đặc, bóng
đặc, trượt lên từ đáy trên điện thoại. Băng cảnh báo bền vững (`bangCanhBao`) giữ
hành vi (thay chứ không chồng, nút Thử lại) — chỉ đổi áo.

### Đăng nhập (`dang-nhap.html`, `admin-login.html`)
Cùng phong cách: khối logo, ô nhập viền đặc, nút vàng.

## 6. Trang quản trị
Chỉ **khoác áo**: dùng chung token màu/chữ/bo góc/nút/ô nhập/bảng/badge mới từ
`style.css`, cả sáng lẫn tối. Sửa những chỗ vỡ hoặc tràn ngang trên điện thoại mà
bộ phép thử điện thoại hoặc ảnh chụp phát hiện. Không đổi bố cục, không đổi luồng.
Viền/bóng đặc dùng tiết chế hơn trang học sinh (bảng dữ liệu dày đặc không nên mỗi
ô một bóng): thẻ và nút có, dòng bảng thì không.

## 7. Ràng buộc kỹ thuật
- **Tăng số cache** trong `service-worker.js` (hiện `vocab-shell-v169`) ở mỗi lần
  đưa thay đổi giao diện lên, nếu không các em vẫn thấy bản cũ.
- **Cập nhật `CAY-CODE.md`** trong cùng lần sửa khi đổi tên hàm/khối (có phép thử canh).
- Font tải từ Google Fonts với `display=swap`; mạng chặn thì rơi về font hệ thống mà
  trang vẫn dùng được.
- Không dùng `localStorage` cho thứ gì mới ngoài thứ đang có.
- Ba bộ phép thử phải xanh: `npm run test:logic`, `test:sql`, `test:mobile` (chế độ
  nghiêm `REQUIRE_BROWSER=1`). Trạng thái gốc trước khi làm (17/11/2026): logic 838/838 đạt, điện thoại 139/139
  đạt. Trên Windows chạy bộ điện thoại với
  `CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe"`.
- Kiểm tra ở 360 · 375 · 390 · 412px và 1366px, cả sáng lẫn tối.

## 8. Thứ tự làm (đề xuất)
1. Hệ token + thành phần cơ bản trong `style.css` (màu, chữ, nút, thẻ, ô nhập, thanh,
   pill, biểu tượng SVG dùng chung).
2. Khung chung trang học sinh (thanh đáy, đầu trang, menu tài khoản).
3. Trang chủ → chi tiết bộ → làm bài → flashcard → ôn tập → tiến độ → kết quả/hộp thoại.
4. Đăng nhập.
5. Trang quản trị (khoác áo + sửa điện thoại).
Mỗi bước chạy phép thử và chụp ảnh điện thoại trước khi sang bước sau.

*(Quyết định của người viết thiết kế)* **Làm hết trên một nhánh riêng, đưa lên
Netlify một lần khi xong cả trang học sinh lẫn quản trị** — không đưa từng bước. Vì
`style.css` dùng chung mọi trang, đưa từng bước sẽ buộc phải viết thêm lớp tương thích
cho các màn chưa làm lại. Số cache tăng một lần khi phát hành.

## 9. Để người làm tự quyết
- Sắc độ cụ thể của dải 4 mức trạng thái (theo phép đo mù màu).
- Kích thước chữ, khoảng cách chi tiết, số px viền/bóng từng thành phần (theo tinh
  thần bản phác: viền 2.5–3px, bóng 3–5px).
- Hình dạng chính xác của menu tài khoản trên điện thoại.
- Cách đánh dấu "ngày rảnh" trong dải 7 ngày cho dễ hiểu.
- Bộ biểu tượng SVG cụ thể.
