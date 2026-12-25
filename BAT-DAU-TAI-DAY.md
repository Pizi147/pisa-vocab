# PISA Vocab — Đọc file này trước

> **Nếu bạn là AI vừa nhận dự án:** đọc §0–§5 rồi mới
> đụng vào code; phần còn lại mở đúng mục cần (`grep -n "^#" BAT-DAU-TAI-DAY.md`).
> `CAY-CODE.md` là **bản đồ tìm đường**: muốn sửa việc gì thì mở file nào, tìm chữ gì.
> `BAN-GIAO-COWORK.md` là nhật ký CŨ (07–08/2026) — chỉ mở khi cần tra một mục cụ thể.

---

## 0. Nói chuyện với PG thế nào

PG là **giáo viên, không biết code**. Quy tắc PG chốt 21/08/2026:

> **Giải thích như người tiền sử. Ngắn gọn.**

Nghĩa là:
- Câu ngắn. Từ thường. Không thuật ngữ.
- Nói **chuyện gì xảy ra với học sinh**, không nói tên hàm.
  ✅ "Em gõ `corn`, đáp án là `corner`, web vẫn cho đúng."
  ❌ "`checkTyped` dùng khoảng cách Levenshtein nên khớp gần đúng."
- Ví dụ phải là **chuyện thật khi em dùng web**. Không ví dụ bịa cho vui.
- Trả lời bằng **tiếng Việt**. Comment code cũng tiếng Việt, giải thích **VÌ SAO**
  chứ không phải LÀM GÌ.

---

## 1. Dự án này là gì

Web học từ vựng tiếng Anh cho học sinh IELTS, dùng **lặp lại ngắt quãng** (SM-2 tuỳ chỉnh).
Người dùng: **một giáo viên IELTS** (PG) và học sinh của thầy, khoảng 33 em, 4 lớp.

Hai trang chính:
- **`hoc-sinh.html`** — em vào ôn từ đến hạn, làm 9 dạng bài, xem flashcard, theo dõi tiến độ.
- **`admin.html`** — thầy quản lý lớp/học sinh, soạn bộ từ, soạn kho câu hỏi, theo dõi tiến độ.

Trang phụ: `doan-tu.html` (trò chơi cả lớp, chỉ đọc từ) · `game-thu.html` (game nháp, không có link).

**Không có backend riêng.** Trình duyệt nói thẳng với Supabase (PostgreSQL).
Deploy bằng cách kéo-thả thư mục `web-dua-len-netlify/` lên Netlify —
⚠️ **kéo từ MÁY, không phải từ bản tải về GitHub** (bản GitHub không có
`js/config.js`). Xem `CACH-DEPLOY-NETLIFY.md`.

⚠️ `web-dua-len-netlify/` là **bản gói** (bỏ chú thích + khoảng trắng, nhẹ hơn một nửa) máy sinh ra từ `vocab-app/`.
Sửa code ở `vocab-app/`, xong chạy **`npm run dong-goi`** rồi commit cả hai; quên thì phép thử "bản gói khớp mã gốc" đỏ.
Merge mà xung đột trong `web-dua-len-netlify/`: đừng gỡ tay, gỡ xong `vocab-app/` rồi chạy lại lệnh đó.

---

## 2. Cách chạy và kiểm tra

```
npm test                    # chạy CẢ BỐN bộ dưới đây, theo đúng thứ tự
npm run test:logic          # logic — jsdom, chạy code thật của cả hai trang
npm run test:sql            # mọi migration trên PostgreSQL THẬT (dựng kho tạm rồi xoá)
npm run test:mobile         # bố cục + luồng thật — Chromium
npm run test:sao-luu        # sao lưu + khôi phục — máy chủ giả
npm run test:ci             # như trên nhưng THIẾU Postgres/Chromium là BÁO HỎNG
```

⚠️ **Không ghi số phép thử vào tài liệu.** Con số đổi mỗi lần thêm phép thử, và
tài liệu ghi số cũ chỉ làm người đọc tưởng có gì đó hỏng. Nhìn dòng `Tổng:` ở
cuối mỗi lần chạy — yêu cầu là **0 lỗi**, không phải một con số cụ thể.

**Mỗi bộ thấy một thứ — thiếu bộ nào là mù một mảng:**

| Bộ | Thấy được | KHÔNG thấy được |
|---|---|---|
| `test:logic` (jsdom) | luật, luồng dữ liệu, mọi nhánh if | bố cục, ràng buộc CSDL |
| `test:sql` (Postgres) | NOT NULL, CHECK, **cột bị bỏ quên trong lệnh INSERT của hàm máy chủ** | giao diện |
| `test:mobile` (Chromium) | tràn màn hình, tải lại trang, mạng hỏng, service worker | — |
| `test:sao-luu` | bản sao lưu đủ bảng, đủ dòng; nạp lại đúng | trang web |

⚠️ Lần đầu chạy ở máy mới phải `cd kiem-thu && npm install`. Thiếu
`playwright-core` thì bộ mobile in một dòng cảnh báo rồi **thoát THÀNH CÔNG** —
nhìn như đã đạt trong khi nó chưa mở trình duyệt lần nào.

⚠️ **Sửa giao diện thì phải chạy cả logic lẫn mobile.** jsdom không dựng bố cục — nó không biết
phần tử rộng bao nhiêu, có tràn khỏi màn hình không. Mọi lỗi "trên điện thoại bị vỡ"
chỉ bộ thứ hai bắt được (nó mở trang ở 375/390/412px rồi đo thật).

**Phải đạt 0 lỗi.** Chạy bằng jsdom, nạp cả hai trang HTML với Supabase giả —
nghĩa là nó chạy code thật, không phải kiểm tra chuỗi.

⚠️ **Kho giả nay mô phỏng sát kho thật ở bốn chỗ, đừng vô hiệu hoá chúng:**
* `select()` **chỉ trả về đúng các cột được xin**. Quên đưa một cột vào select là
  phép thử đỏ ngay — trước đây kho giả trả nguyên dòng nên cả một lớp lỗi vô hình.
* `upsert(..., { ignoreDuplicates: true })` **không cập nhật** dòng đã có.
* luật NULL của SQL ở `.neq()` / `.or()`.
* các ràng buộc chống trùng và CHECK, áp cho cả INSERT lẫn UPDATE.
* `LOI_DOC[bảng]` / `LOI_GHI[bảng]` để **tiêm lỗi mạng**; `LOI_GHI` nhận thêm
  `{ chi: "insert" }` để chỉ một loại lệnh hỏng.

> ⚠️ **Sửa bất cứ thứ gì cũng phải chạy lại lệnh này trước khi báo xong.**
> Bộ kiểm thử này đã bắt được nhiều lỗi thật, kể cả lỗi chỉ nổ khi người dùng bấm đúng nút.

Sau khi sửa xong, **cập nhật lại `CAY-CODE.md`** nếu có gì đổi chỗ hoặc đổi tên, rồi
**tăng số phiên bản cache**:
`vocab-app/service-worker.js` → dòng `const CACHE = "vocab-shell-vNN"` → tăng NN lên 1.
Không tăng thì trình duyệt học sinh vẫn dùng bản cũ.

### Chạy tự động trên GitHub (`.github/workflows/kiem-thu.yml`)

Mỗi lần đẩy code lên là ba bộ logic · SQL · trình duyệt tự chạy (bộ sao lưu chỉ chạy trong `npm test`). **Cố tình không có đường bỏ
qua**: `REQUIRE_SQL=1` và `REQUIRE_BROWSER=1` bắt hai bộ nặng phải BÁO HỎNG nếu
Postgres hoặc Chromium không khởi động được — nếu không, một ngày nào đó chúng
lặng lẽ tự bỏ qua và mọi lần chạy đều xanh trong khi chẳng kiểm tra gì.

Có thêm một bước canh **số cache trong `service-worker.js` phải TĂNG** so với
nhánh chính. Quên tăng là các em mở web vẫn thấy bản CŨ, và mọi thứ vừa sửa coi
như chưa sửa.

### Xem thử trên trình duyệt

Bấm đúp **`CHAY-THU-TAI-MAY.bat`** → mở qua `http://localhost:8000`.

⚠️ **ĐỪNG bấm đúp thẳng vào `admin.html`.** Địa chỉ `file:///` khiến trình duyệt
chặn tải `js/*.js` và `css/*.css` → mất hết giao diện, báo lỗi
`requireAdmin is not defined`. Đây không phải lỗi của web.

---

## 3. Bản đồ file

| File | Dòng | Vai trò |
|---|---:|---|
| `vocab-app/admin.html` | — | Toàn bộ trang quản trị (HTML + JS trong cùng file) |
| `vocab-app/hoc-sinh.html` | — | Toàn bộ trang học sinh |
| `vocab-app/js/engine3.js` | — | **Bộ não** — thuật toán SM-2, sinh câu hỏi, tính mức nhớ |
| `vocab-app/js/common.js` | — | Dùng chung: đăng nhập, `fetchAll`, băng cảnh báo, đổi theme |
| `vocab-app/css/style.css` | — | Toàn bộ giao diện, có hệ biến CSS ở đầu file |
| `vocab-app/js/chuoi.js` | — | `demChuoi` — hàm duy nhất đếm chuỗi ngày học |
| `kiem-thu/kiem-thu.js` · `-2.js` · `-3.js` | — | Phép thử logic (jsdom), chạy song song bằng `chay-logic.js` |
| `kiem-thu/kiem-thu-sql.js` | — | Phép thử mọi migration trên PostgreSQL thật |
| `kiem-thu/kiem-thu-mobile.js` | — | Bố cục + luồng thật (Chromium) |
| `vocab-app/js/config.js` | — | **Khoá Supabase. KHÔNG đưa lên GitHub.** |

(Cột "Dòng" bỏ trống có chủ ý: số dòng đổi mỗi lần sửa, ghi vào là sai ngay hôm sau.)

**Tài liệu kèm theo:**
- `PRODUCT.md` / `DESIGN.md` — sự thật sản phẩm / hệ giao diện **Giấy & Mực** (22/11/2026).
- `CAY-CODE.md` — **bản đồ tìm đường**: 10 nhánh chia theo VIỆC, mỗi việc nằm ở file nào,
  tìm chữ gì. ⚠️ Sửa xong việc gì cũng phải cập nhật lại file này — có phép thử canh
  mọi tên hàm nhắc trong đó đều có thật.
- `CACH-DEPLOY-NETLIFY.md` — chạy thử tại máy + deploy, kèm bảng đối chiếu triệu chứng lỗi
- `HUONG-DAN-BACKUP-GITHUB.md` — GitHub Desktop: lấy bản mới về máy, cất bản lưu
- `HUONG-DAN-CHAY-SQL.md` — cách chạy một file SQL; V24–V26 đã chạy, V27 đang chờ; mỗi file làm gì
- `HUONG-DAN-SAO-LUU.md` — sao lưu dữ liệu hằng tuần, khôi phục
- `HUONG-DAN-DOAN-TU.md` · `HUONG-DAN-GAME-NHAP.md` — trò chơi cả lớp · game nháp
- `HUONG-DAN-CO-CHE-VA-THAM-SO.md` — luật ôn và từng ô ở tab Cài đặt (cho PG đọc).
- `BAN-GIAO-COWORK.md` — nhật ký cũ 07–08/2026, tra khi cần
- `docs/` — kế hoạch, báo cáo rà soát, bàn giao từng đợt; `docs/trang-thai.md` = đang làm tới đâu
- `CHECKLIST-CHAY-THU.md` — danh sách việc kiểm tra tay trước khi deploy

**Thư mục phụ:**
- `sql/` — mọi file `.sql` (dời khỏi thư mục gốc 23/12/2026): lịch sử migration (file nào đã chạy: `KHO-THAT.md` §8). Giữ lại vì bộ
  phép thử SQL chạy lại toàn bộ chúng để dựng kho tạm.
- ⚠️ Vẫn giữ nếp cũ: **repo có file KHÔNG có nghĩa kho đã chạy nó.** Hỏi kho trước khi
  tin — `select phien_ban_ghi_luot();` phải bằng `KHO_CAN_BAN` trong `engine3.js`.
- Bản đồ kho thật (bảng nào có gì, migration nào đã chạy): `KHO-THAT.md`.

(`TAI-LIEU-CU/` — tài liệu bản V3 — đã xoá 26/08/2026: gần như mọi phần đều sai so với
bản hiện tại, giữ lại chỉ dẫn người đọc đi nhầm. Cần tra thì lấy trong lịch sử git.)

---

## 4. Chín điều PHẢI biết trước khi sửa code

Đây là những chỗ đã gây lỗi thật trong dự án này. Đọc kỹ.

### 4.1. Supabase chặn cứng 1000 dòng
`.limit()` **bị bỏ qua**. Muốn lấy hết phải dùng `fetchAllStrict()` (hụt là ném lỗi), `fetchAllCo()`
(tự xử lý phần hụt) hoặc `docTheoLo()` (danh sách mã dài) — đều trong `engine3.js`, tự lật trang.
`fetchAll()` cũ **cố tình nổ** vì nó nuốt lỗi.

### 4.2. Đừng đọc trạng thái từ phần tử sắp bị vẽ lại
**Đã mắc 3 lần trong dự án này.** Ví dụ: `loadClasses()` đọc `#hs-sort.value`, nhưng ô
đó nằm trong khối sắp bị `innerHTML = ...` ghi đè → lúc đọc đã bị xoá → luôn ra giá trị
mặc định. Giữ trạng thái trong **biến**, không hỏi DOM.

### 4.3. Thêm/bớt ô trong lưới thì phải sửa `grid-template-columns`
`.stu-row` (dòng học sinh), `.gt-dong` (panel giao từ) và `.set-sum` (dòng bộ ở Tiến độ)
dùng CSS Grid với số cột cố định. Thêm một `<span>` vào template mà quên sửa CSS → ô cuối
rớt xuống dòng dưới. Có phép thử canh cả ba.

⚠️ **`<details><summary>` thì `::before` (mũi tên ▸) CŨNG LÀ MỘT Ô LƯỚI** nhưng không nằm
trong `.children` — đếm bằng `children.length` là thiếu đúng một ô. Đây là chỗ đã nổ thật:
v79 chèn ô tick vào `.set-sum` mà chỉ khai 5 cột cho 6 ô, thanh % rớt xuống hàng dưới suốt
từ đó tới v84 mà không phép thử nào kêu.

### 4.3b. Cùng một khoá bộ đệm thì PHẢI lấy cùng bộ cột
`cachedFetchAll` chỉ khoá theo **TÊN**, không theo danh sách cột — nơi nào chạy trước thì
bản của nơi đó được dùng lại cho tất cả.

Đã nổ hai lần. Lần hai (v83): bốn nơi dùng `"srs:all"` đều quên cột **`id`**, nên bảng "từ
quá hạn quá 3 ngày" nhận mọi dòng có `id = undefined`. Ô tick lưu vào `Set` theo id → Set
chỉ có đúng một phần tử `undefined`, mà **mọi** ô tick đều thấy `has(undefined) === true`
→ tick một từ thì cả trăm từ của mọi học sinh cùng hiện dấu tick, trong khi thanh dưới vẫn
ghi "1 từ đang chọn".

Nay gom về **một hàm duy nhất** `docSrs()` trong `engine3.js` (trước đó là hằng
`SRS_ALL_COLS` riêng của trang quản trị — vẫn còn hai bản, vẫn còn cơ hội lệch). Mọi màn
hình gọi `docSrs()`, không màn hình nào tự viết danh sách cột nữa. Có phép thử so bộ cột
theo từng khoá, và nó **tra được cả hằng** chứ không chỉ chuỗi viết thẳng.

⚠️ Thêm cột mới thì sửa **hai chỗ**: `cotSrs()` trong `engine3.js` **và** hàm `srs_tat_ca`
trong `V21-MIGRATION-TOM-TAT-CHO-NHANH.sql`. Lệch nhau là màn hình nhận `undefined` mà
không có lỗi nào — có phép thử SQL canh đúng chuyện này.

### 4.4. Không đặt `overflow` lên cha của menu thả xuống
CSS không cho `overflow-x: auto` đi cùng `overflow-y: visible` — trình duyệt ép cả hai
thành `auto`, menu con bị cắt mất và **không có lỗi JS nào để lần ra**.

### 4.5. Ngưỡng "đã thuộc" có BA thước — đừng trộn
| Thước | Là gì | Ai nhìn |
|---|---|---|
| `looksMastered(pct >= 75%)` | mức nhớ ≥ 75% (`MASTERY_SHOW_PCT`) | **CHỈ trang của em** — để động viên. Nhãn hiện ra là *"Nhớ tốt"*. |
| `nhomTuChoGiaoVien` → `NHOM_TU.DA_THUOC` | **bậc 5** | **Trang thầy/cô và mọi thống kê.** Con số thật để PG quyết định dạy lại hay giao thêm. |
| `isMastered()` | bậc 5 + đủ số ngày đúng | **Thuật toán** (lịch ôn, SRS). |

⚠️ **Đừng chép câu cũ.** Bản tài liệu trước ghi "`looksMastered` dùng cho MỌI chỗ hiển
thị, cả trang quản trị" — **sai từ lâu rồi**. Trang thầy/cô đã chuyển hẳn sang bậc 5,
vì một từ bậc 3 mức nhớ 80% trông rất khá nhưng em mới chỉ nhớ nó qua ba mốc 1-3-7
ngày; bậc 5 nghĩa là còn nhớ sau mốc 30 ngày. Hai bên **cố ý** đo bằng hai thước.
Xem chú thích dài ngay trên `nhomTuChoGiaoVien` trong `engine3.js`.

⚠️ `looksMastered` **không được** lọt vào `applyFirstOfDay` hay bất kỳ chỗ nào tính lịch ôn.
Có phép thử chặn điều này.

### 4.5b. Dạng bài ôn tập MỞ DẦN theo mức thuộc (PG chốt 08/2026)
`buildReviewItems` không cho mọi dạng ra với mọi từ nữa:
- mới học → chỉ **trắc nghiệm** (điền từ vào câu · chọn nghĩa)
- bậc 2+ → thêm **gõ từ theo nghĩa** (có nghĩa tiếng Việt dẫn đường)
- bậc 3+ hoặc ≥60% → thêm dạng **đồng nghĩa**
- ≥75% → mới thêm **điền từ tự gõ** và **đồng nghĩa tự gõ**

⚠️ Luật này **CHỈ áp cho bài Ôn tập / Quá hạn**. Bài tập em tự chọn trong một bộ đi
đường `loadSetBundle` và vẫn cho làm mọi dạng — có phép thử canh việc này.
- **Nghe rồi viết KHÔNG bao giờ** vào bài ôn (cần tai nghe, em hay làm tranh thủ).

Có 4 phép thử canh — chúng chạy buildReviewItems 60 lần để vượt qua yếu tố ngẫu nhiên.

### 4.5c. "Đa nghĩa" thật khác với "chỉ khác từ loại"
`collapse` = "(n.) sự sụp đổ" + "(v.) sụp đổ" là **một nghĩa ở hai từ loại**, không
phải hai nghĩa. Bắt soạn câu riêng cho từng cái là bắt làm việc thừa.
`kieuDaNghia()` phân biệt bằng cách bỏ tiền tố danh-từ-hoá tiếng Việt (sự, việc,
cuộc…) rồi so phần lõi. Lõi giống nhau = chỉ khác từ loại → máy tự gắn được theo
ngữ cảnh, KHÔNG báo lên chuông.

`doanNghiaChoCau()` đoán câu cũ thuộc nghĩa nào bằng 2 tín hiệu: trùng câu ví dụ
(chắc chắn) và từ loại suy từ ngữ cảnh ("the ___" → danh từ, "will ___" → động từ).
Không đủ căn cứ thì trả null chứ không đoán bừa.

### 4.5d. Hai cách gõ tắt khi soạn câu — đều chỉ có MỘT nơi đọc
Ở tab **Ngân hàng câu**, sau từ đánh dấu có thể ghi luôn nghĩa muốn gắn:

| Gõ | Nghĩa |
|---|---|
| `**attack**` | chỉ đánh dấu chỗ trống (như cũ) |
| `**attack**(v)` | gắn vào nghĩa động từ |
| `**bank**#2` | gắn vào nghĩa thứ 2 (khi hai nghĩa cùng từ loại) |

`nghiaTheoNhan()` quy nhãn về `sense_id`; **không khớp chắc chắn thì trả `""`**
chứ không gắn bừa — gắn sai khó phát hiện hơn là chưa gắn.

Ở tab **Bộ từ → nhập hàng loạt**, dòng bắt đầu bằng `>` là **câu luyện tập của
nghĩa ngay phía trên nó**, nên nhập một lần là xong cả từ, nghĩa và câu:

```
attack | n | cuộc tấn công | assault | The attack failed.
> The **attack** on the city failed.
attack | v | tấn công | assail | They attacked at dawn.
> The army will **attack** at dawn.
> Rebels attacked the base last night.
```

Không bọc `**...**` thì `cauTuDongTuBulk()` tự dò dạng chia của từ; không thấy thì
trả `null` và màn xem trước tô đỏ câu đó — không khoét bừa một chữ nào đó.

⚠️ Nhãn nghĩa phải được **gỡ khỏi câu đem lưu**, nếu không học sinh nhìn thấy "(v)"
ngay trong đề bài. Vì thế mọi nơi đọc câu đều dùng chung `RE_DANH_DAU` và
`boNhanNghia()`; có phép thử quét mã, tự viết lại biểu thức ở đâu là báo lỗi ở đó.

### 4.5e. Chuông: `sig` phải đo VẤN ĐỀ, không đo thời gian
Mục đã ẩn chỉ hiện lại khi `sig` **tăng** (`notiIsHidden`). Trước đây các mục về hạn
nộp lấy `sig = số ngày quá hạn` — con số ấy tự lớn lên mỗi sáng, nên PG ẩn hôm nay thì
mai nó lại nhảy ra dù chẳng có gì xấu đi. Chuông vì thế cứ đầy lại.

Đo bằng **số em còn nợ** thì chỉ có thêm em chậm mới đáng gọi PG lần nữa. Có phép thử
quét mọi lời gọi `push(...)` và báo lỗi nếu `sig` là `late` / `days`.

Việc chỉ còn **thủ tục** (hạn nộp mà mọi em đã học xong) thì phải đóng được **ngay tại
chuông** — tham số `act` của `push()` sinh ra một nút bấm tại chỗ. Bắt PG đi mở bộ rồi
mò đúng dòng giao bài chính là lý do những mục ấy nằm lại chuông hết tuần này sang tuần khác.

### 4.5f. Chỉ có MỘT màn gắn nghĩa cho câu
Đã từng có hai màn làm cùng một việc: "Từ đa nghĩa" (chỉ liệt kê, xem xong phải đóng đi
tìm nút khác mới sửa được) và "Xếp câu cũ vào đúng nghĩa" (đi theo CÂU nên một từ bị xé
ra hàng chục thẻ rời). Nay gộp làm một, đi theo TỪ: mỗi từ một dòng bung/thu,
bung ra là bảng tick ngay trong đó.

- `dnMotTu(wid)` gom dữ liệu một từ · `ganNghiaBangHtml(o)` dựng bảng · dùng chung cho
  cả bảng riêng (nút "🔀 Gắn nghĩa" ở danh sách từ) lẫn phần bung trong màn.
- `name` của radio **phải kèm id từ** (`gn_<wordId>_<i>`): mở hai từ cùng lúc mà trùng
  name thì tick ở từ này nhả tick của từ kia.
- Bảng chỉ dựng khi thật sự bung — bộ 30 từ mà dựng sẵn 30 bảng thì mở màn đã lag.
- **Một danh sách phẳng**, xếp việc nặng lên trước. Không chia nhóm "cần làm / không cần
  đụng đến" — con số trên từng dòng (`2 nghĩa` · `12/12 câu dùng chung`) đã nói đủ.
- Nút **🤖 Máy xếp thử** chỉ **BÁO CÁO** (`x chắc chắn · y khá chắc · z chịu thua`) rồi
  chờ bấm áp — bấm một nút mà hàng trăm câu đổi nghĩa ngay thì không ai dám bấm.
  Có phép thử canh `dnXepThu` không được chứa `sb.from`.

### 4.5g. Sai câu thì phải giải nghĩa CẢ BỐN phương án
Chỉ nói nghĩa của đáp án đúng thì em vẫn không biết vì sao ba phương án kia sai — lần sau
gặp lại vẫn phân vân đúng chỗ cũ. `traNghiaPhuongAn()` tra ngược theo cả ba hướng vì ba
dạng trắc nghiệm có ba kiểu phương án khác nhau:

| Phương án là | Trả về |
|---|---|
| TỪ tiếng Anh (`cloze_mc`) | mọi nghĩa của từ đó |
| NGHĨA tiếng Việt (`meaning_mc`) | từ mang nghĩa ấy |
| TỪ ĐỒNG NGHĨA (`synonym_pick_mc`) | nó đồng nghĩa với từ nào |

Dạng **tự gõ** không có phương án nên vẫn dùng thẻ `xemDayDu`.

⚠️ **Nghĩa gắn vào CÂU lúc dựng buổi, không tra lúc em trả lời** (sửa 09/12/2026, rà soát R3#1).
Tra lúc trả lời thì nguồn đã rỗng: `curBuckets` bị `danhDauBucketsCu()` xoá ngay sau khi lưu,
gói bài tập không có `.all`, danh mục buổi ôn là bản gọn `word_senses: []` — ba tháng liền em sai
câu nào cũng không thấy nghĩa mà phép thử (dựng tay dữ liệu) vẫn xanh. Nay `ganGiaiNghia` ghi
`nghiaPA` (mỗi phương án một chuỗi, kể cả phương án dạng chia "attacked") và `tuDayDu` (dạng gõ)
vào câu trong `startReviewBucket` / `startExerciseSession`, nạp nghĩa từ nhiễu ở danh mục gọn
một lượt. Phép thử "F1 · R3#1" chạy theo luồng thật.

⚠️ **Phản hồi phải THAY vào `#answer-zone`, tuyệt đối không chèn thêm ở đâu.**
Đã thử hai cách sai và PG bác cả hai:
1. nối vào **cuối trang** → em phải cuộn xuống mới thấy, mà chỉ có 5 giây;
2. chèn **lên trên** → đẩy đề bài và các phương án tụt xuống, mắt đang nhìn chỗ nào thì
   chỗ đó chạy mất.

`#answer-zone` là vùng thao tác: dòng "Bỏ qua" **dưới các phương án** ở dạng trắc nghiệm,
hoặc **chính ô nhập** ở dạng tự gõ. Trả lời xong thì vùng đó hết việc → `hienPhanHoi()`
thay nội dung nó. Mọi thứ phía trên đứng yên tuyệt đối. Có phép thử so **định danh phần
tử** đề bài trước/sau khi trả lời, và so vị trí khối `.choices`.

**Không nơi nào hiện dòng "Đáp án đúng: X" nữa** — có phép thử chặn ở cả hai dạng:
- trắc nghiệm: phương án đúng đã xanh, phương án em chọn đã đỏ;
- tự gõ: từ đúng đứng ngay đầu khối `.xd-dung`, chữ xanh cỡ lớn.

Sau khi trả lời, các phương án **không liên quan** mờ còn `.5` (0.4 của `button:disabled`
thì không đọc nổi nghĩa), phương án **chọn sai** giữ `.9`, còn **đáp án đúng phải `opacity: 1`**
kèm viền dày + quầng sáng. Có phép thử quét CSS.

### 4.5i. Dạng gõ: chấm theo cả NHÓM, gợi ý đếm TỪ GỐC
`checkTyped` nhận thêm `item.alt` — danh sách đáp án khác cũng đúng.
- **`synonym_type`**: đề cho một từ trong nhóm đồng nghĩa, em viết ra từ khác. Cả nhóm
  đều đúng như nhau nên `alt` = mọi đồng nghĩa của nghĩa đó **trừ chính từ trên đề**
  (viết lại nó chỉ là chép đề). Bắt em đoán trúng đúng một từ là chấm sai thứ em không
  hề làm sai.
- **`cloze_type`**: `hint`/`first` đếm theo **dạng chia mà CÂU ĐANG CẦN** (câu cần
  "attacked" thì ghi 8 chữ cái) — gợi ý phải chỉ về câu trả lời khớp chỗ trống.
  Nhưng **chấm điểm thì nhận cả dạng gốc**: gõ "attack" vẫn đúng. Hai chuyện khác nhau,
  đừng gộp. Xem §6a-3septendecies.

### 4.5h. Ô máy gợi ý phải trông khác ô đã lưu
Bảng gắn nghĩa tick sẵn gợi ý của máy. Vẽ giống hệt ô đã lưu thì nhìn bảng tưởng đã xong
7 câu, trong khi nhãn trên đầu vẫn ghi "10/10 câu chưa gắn" — hai con số mâu thuẫn, mà
thật ra CSDL chưa có câu nào. Ô gợi ý dùng `.gn-goiy`: **viền nét đứt, màu cam, rỗng
ruột**, kèm dòng tóm tắt `x câu đã lưu · y ô máy gợi ý · z câu máy chịu thua`.

### 4.5j. `renderQuestion` chọn màn theo `item.kind`, KHÔNG theo dạng của cả phiên
Bài Ôn tập **trộn nhiều dạng trong cùng một phiên** (§4.5b), nhưng `def` của phiên ôn bị
đặt cứng `type: "choice"`. Lấy theo `def` thì mọi câu tự gõ rơi xuống nhánh trắc nghiệm và
nổ ở `item.options.map` — **cả buổi ôn chết giữa chừng**, em bấm "Làm tiếp bài đang dở" là
thấy `Cannot read properties of undefined (reading 'map')`.

Đúng: `const kdef = MODES_V3[item.kind] || {}; const loai = kdef.type || def.type`.
Kèm lưới an toàn: câu trắc nghiệm thiếu `options` thì **bỏ qua câu đó** rồi đi tiếp, đừng
để một câu hỏng làm chết cả buổi. Có 3 phép thử canh, trong đó 2 phép chạy thật một phiên
`daily_review` trộn dạng.

### 4.5k. Kéo bộ vào folder: vạch thả phải nằm TRONG `.folder-body`
`allowDrop` gắn trên cả dòng bộ lẫn `<details>` của folder. Kéo bộ lên **tên nhóm** thì
`currentTarget` là `<details>`, và cách tính "nửa trên/nửa dưới" đặt vạch thành **anh em
của `<details>`** — tức ngoài mọi nhóm. `persistSetOrder` chỉ quét bên trong `.folder-body`
nên bộ đó không được lưu, nằm chình ình giữa hai nhóm và **không cách nào kéo lại vào**.

Đúng: kéo **bộ** lên `<details>` thì mở folder ra và đặt vạch vào `.folder-body` của nó;
`dropOnFolder` cũng phải nhận `dragType === "set"`. `persistSetOrder` có thêm lưới an toàn
đưa mọi dòng lọt ra ngoài về nhóm gần nhất trước khi tính thứ tự.

### 4.5l. Ba thứ quyết định tốc độ mọi màn nặng
1. **`BATCH` khi lật trang** (`fetchAllCo`, engine3 — tăng dần 1 → 2 → 4 → 8). 30 nghìn dòng = 30 trang;
   lô 4 phải chờ 8 vòng mạng nối tiếp, lô 8 chỉ còn 4. Trình duyệt cho 6 kết nối cùng lúc tới một máy chủ nên
   8 là vừa chạm trần — cao hơn thì các yêu cầu tự xếp hàng, không nhanh thêm mà còn làm
   nghẽn truy vấn khác đang chạy song song. Có phép thử canh khoảng 8-12.
2. **`fod:all` PHẢI có giới hạn ngày** (`FOD_NGAY = 150`). Đây là truy vấn nặng nhất cả
   trang. `memoryPercentV3` chỉ lấy `accuracy_window_reviews` lượt gần nhất của mỗi từ,
   nên mọi dòng cũ hơn cửa sổ đó tải về rồi vứt đi. Quét toàn bộ lịch sử thì càng dùng
   lâu càng chậm, và **chậm mãi mãi**. Có phép thử canh.
3. **Đừng lấy dữ liệu rồi không dùng.** `loadOverview` từng có hai truy vấn
   `count:"exact"` (tổng số từ · tổng số câu) lấy về mà **không ô nào đọc tới** — hai vòng
   mạng vứt đi mỗi lần mở Tổng quan, mà `count:"exact"` bắt máy chủ quét đếm cả bảng.
   Có phép thử quét mọi biến trong `Promise.all` của `loadOverview`.
4. **Đếm ĐỢT nối tiếp, không đếm lượt** (TỐC ĐỘ T1, 10/12/2026). Em chờ = số đợt mạng
   nối đuôi × ~250ms. Lượt đọc chỉ cần mã em (không cần kết quả lượt trước) thì đưa
   vào CÙNG `Promise.all`. Đã gỡ 4 chỗ: `loadDueBuckets` (đóng phiên ôn cũ chờ chung),
   `getSetStats` (danh mục cùng lúc srs/lịch sử), `_taoPhienOn` (hỏi lại phiên cùng lúc
   `ganGiaiNghia`), trang một em bên thầy. Phép thử canh: "TỐC ĐỘ T1" (trần số đợt).
   Đo trên Chromium thật (Slow 4G + CPU ×4, kho giả cỡ PG):
   `SB_LIB=<supabase.js bản UMD 2.119.0 lấy từ npm> node kiem-thu/do-toc-do-trinh-duyet.js`
   (`APP=<thư mục vocab-app cũ>` để đo TRƯỚC; `LAN=3` lấy trung vị). Số đo + đề xuất:
   `docs/ra-soat/2026-12-10-toc-do.md`.

### 4.5m. Mỗi DÒNG phải hành động được ngay tại dòng đó
PG chốt 08/2026 sau khi gặp đúng hai lần: *"tại sao không để tôi tick luôn cả bộ ở
ngay cạnh mà phải chọn một nút ở chỗ khác?"*

**Dấu hiệu nhận ra:** một nút mà việc đầu tiên nó làm là đọc **ô lọc / ô chọn ở chỗ
khác** để biết phải tác động lên cái gì — `const sid = document.getElementById("...").value;
if (!sid) return toast("Chọn ... trước", true)`. Đối tượng đang hiện ngay trên màn hình,
mà thao tác lại nằm ở nơi khác: hai chỗ cho một ý định.

Đã rà hết các màn danh sách (08/2026):

| Màn | Hành động tại dòng | |
|---|---|---|
| Bộ từ vựng → dòng bộ | Mở · ✎gán · ••• (Câu hỏi · Nhân bản · Xóa) | ổn (gọn lại 22/11) |
| Chi tiết bộ → dòng từ | sửa · xoá · sang kho câu | ổn |
| Lớp & Học sinh → dòng em | menu riêng · đổi mật khẩu · mở tiến độ | ổn |
| Kho câu hỏi → dòng câu | 👥 ▶️ ✏️ ⏸ 🗑️ | ổn |
| Kho câu hỏi → dòng **từ** | 🔀Gắn nghĩa · ➕**Thêm câu** | đã sửa v80 |
| Tiến độ → dòng **bộ / thư mục** | **ô tick** chọn cả bộ/thư mục | đã sửa v79 |
| Tiến độ → dòng từ | tick · mở panel chi tiết | ổn |
| Tiến độ → dòng lớp | cả dòng là link vào lớp | ổn |
| Giao thêm từ | danh sách phẳng: lọc + "chọn tất cả đang hiện" | ổn (không có dòng nhóm để gắn) |

Hai chỗ đã sửa:
- **v79** — tick cả bộ / cả thư mục ngay đầu dòng, thay nút "📦 Chọn cả bộ" ở chỗ khác.
- **v80** — nút **➕ Thêm câu** ở mỗi từ trong Kho câu hỏi: chèn sẵn `**từ** ` vào cuối ô
  dán rồi đưa con trỏ tới. Trước đây phải cuộn lên và **gõ lại tên từ** đang nhìn thấy.

⚠️ Thêm màn danh sách mới thì hỏi: *"đứng ở dòng này, tôi làm được việc tôi muốn làm với
nó chưa, hay phải đi chỗ khác?"*

### 4.5n. Thanh trên cùng ở điện thoại: đo CHIỀU CAO, đừng chỉ đo tràn ngang
Trước v82 thanh này cao **231px ở 375px** — riêng hàng tab đã 103px, xếp **4 hàng**.
Không phép đo nào cũ kêu cả: thanh cao thì chỉ đẩy nội dung xuống, không tràn ngang,
không chồng nhau, không lỗi JS. Nay có phép đo thẳng chiều cao (≤120px), số hàng tab
(phải đúng 1) và **chữ trên tab có bị cắt bằng "…" không** — cả ba ở 360/375/390/412px.

Ba thứ cùng lúc mới đủ chỗ cho một hàng, thiếu một là hỏng: bỏ biểu tượng
(`.nav-ico`), dùng bản chữ ngắn (`.nav-ngan`), và siết đệm ở mốc 374px.

⚠️ `.nav-sub` trên điện thoại phải là **`display: contents`**, KHÔNG phải `display: flex`.
Để flex thì nó là **một** ô flex của nav chứa 2 link, nên dù nav đã `nowrap`, hai link
đó vẫn tự xuống dòng **ngay bên trong ô ấy** — tab lại xếp 3 hàng mà nhìn CSS của nav
thì không thấy sai ở đâu.

⚠️ **Đừng "cho nav cuộn ngang cho gọn".** Vừa dính bẫy 4.4, vừa vi phạm phép đo
"mọi nút trên thanh đều bấm tới được" — tab phải cuộn mới thấy là coi như bấm không tới.

### 4.5o. Trần 50 từ mỗi buổi — và phần vượt trần phải HIỆN RA ở cả hai trang
Một buổi ôn nhận tối đa `CAP_ON_TAP = 50` từ. Từ quá hạn ≥3 ngày được engine tự dồn
vào buổi kế tiếp, **yếu nhất trước** (`xepHangOnTap`: quá hạn lâu → ưu tiên → bậc thấp
/ hay quên). Phần vượt 50 không vào buổi nào cả.

⚠️ **Phần vượt trần KHÔNG được im lặng.** Trước v83 nó chỉ là một con số `deferred`
không ai nhìn: em học hết buổi, thấy "🎉 xong rồi" và tưởng đã trả hết nợ, trong khi
còn hàng chục từ nằm ngoài. Hôm sau lại thế. Nay hiện ở **cả hai** trang:
- **Quản trị** — bảng `#ov-tondong` ở **Tổng quan** (không phải thanh trên: thanh đó
  đã quá tải, mà đây là việc cần nhìn lâu). Phân theo **bộ**, tick nhiều, ba công cụ:
  📅 dời hạn bộ · ⏭ **bỏ qua 1 tuần** · 🙋 duyệt bỏ từ.
- **Học sinh** — chỉ hiện nhãn **"⏳ chờ tới lượt"** trên từ đang xếp hàng
  (`curBuckets.hoanLai`). Em **không có nút nào** để tự dời lịch.

⚠️ **Bản v84 từng cho em tự chọn "Học tiếp / Để tuần sau" — ĐÃ BỎ ở v85.**
Hai bên cùng sửa lịch ôn của một từ thì thao tác đá nhau: thầy/cô vừa duyệt bỏ, em lại
bấm học tiếp. Hạ tải là quyết định sư phạm nên để một phía quyết. Chú thích đầy đủ nằm
ở `hoc-sinh.html`, mục "TỪ QUÁ HẠN QUÁ 3 NGÀY — CHỈ THẦY/CÔ XỬ LÝ".

⚠️ **"Bỏ qua" KHÁC "bỏ từ".** `tdBoQua` chỉ dời `next_review_date`,
**tuyệt đối không đụng `is_retired` hay `stage`** — từ vẫn nằm trong lịch ôn, vẫn tính
là em phải học. Bỏ hẳn là quyền của thầy/cô (`tdDuyetBo`), không phải của em; trang học
sinh **không được** có nút bỏ hẳn. Có phép thử canh cả ba điều này.

⚠️ Trang quản trị **không tự tính lại luật** — nó gọi `chiaTuTheoTran()` trong engine3,
đúng hàm trang học sinh dùng. Hai nơi tính riêng thì sớm muộn cũng lệch, mà lệch kiểu
này thì PG thấy "63 từ" còn em thấy con số khác, không ai biết bên nào đúng.

⚠️ **Cả hai trang đều mở bằng PANEL TRƯỢT**, trang chỉ giữ một lối vào gọn. Trải cả bảng
ra trang thì với 5 em · 153 từ nó dài hơn mọi thứ khác cộng lại.

⚠️ **Tick thì KHÔNG được vẽ lại cả bảng.** `tdTick`/`tdTickBo` chỉ sửa đúng những ô liên
quan (`tdDongBoO`). Vẽ lại `innerHTML` làm mọi `<details>` đang mở **đóng sập ngay dưới
tay PG** — em 121 từ trong 14 bộ thì không dùng nổi. Có phép thử canh.

⚠️ `tdTickBo` phải nhận **cả `sid` lẫn `setId`**. Lọc theo mỗi `setId` thì một bộ giao cho
nhiều em sẽ bị tick lây sang mọi em. Có phép thử canh.

⚠️ **Muốn kéo một từ lên trước thì đặt `is_priority`, ĐỪNG kéo `next_review_date` về hôm
nay.** Kéo về hôm nay là vô tác dụng: buổi ôn xếp theo số ngày quá hạn giảm dần, nên từ vừa
kéo về (quá hạn 0 ngày) rơi xuống cuối và vẫn nằm ngoài trần 50 — bấm mà từ không nhúc
nhích. Có phép thử canh.

### 4.5p. Sai một lần thì TỤT TẠM, và LEO LẠI TỪNG BẬC (PG chốt 08/2026)
Trước v83, trả lời sai là `stage = 1` — bậc 5 rơi thẳng về bậc 1. Một hôm mệt là xoá
sạch hàng tháng ôn tập.

Nay: sai → tụt **đúng 1 bậc**, hẹn lại **ngay hôm sau**. Mỗi lần đúng **leo lại đúng 1
bậc**, cho tới khi về bậc cũ.

```
bậc 5 → sai → 4 → sai → 3 → đúng → 4 → đúng → 5
```

⚠️ **KHÔNG nhảy thẳng về bậc gốc.** Tụt 2 bậc rồi đúng một câu mà lấy lại cả 2 bậc thì
hai lần sai với một lần sai được thưởng như nhau — em sai càng nhiều càng lợi. Mỗi bậc
phải trả bằng đúng một ngày trả lời đúng. Có phép thử canh.

⚠️ `recover_stage` chỉ ghi ở **lần tụt ĐẦU TIÊN của một đợt**, và chỉ xoá khi đã leo về
tới nơi. Ghi đè mỗi lần tụt thì mốc hồi tụt theo, "tụt tạm" biến thành tụt thật.

⚠️ Sai ở **bậc 1** thì ở nguyên bậc 1: bậc 0 nghĩa là *chưa học*, từ sẽ biến mất khỏi
mọi thống kê "đang học".

Cần cột `recover_stage` — `V8-MIGRATION-BAC-HOI-PHUC.sql` (PG đã chạy 08/2026).

### 4.5r. Trần 50 mỗi mục · HAI NHÓM ưu tiên · xếp theo YẾU NHẤT
`CAP_ON_TAP = 50` cắt cả ba mục, **và trần chung 80 từ/ngày cho cả ba (6a)**. Phần vượt trần **không bị dời ngày** — lịch giữ nguyên
nên hôm sau chúng quá hạn thêm 1 ngày và tự dồn sang buổi kế tiếp, không cần ghi gì.
Ghi dời ngày thật thì `_ov` về 0 và chúng tụt xuống cuối hàng, bị từ mới chen lên trước.

Mục "hôm nay" đi qua **`catHaiNhom()`**:
- **Nhóm A** — từ của bộ giao quá hạn **≤ `NGAY_UU_TIEN_BO_GIAO` (7) ngày**: bài tuần này
- **Nhóm B** — toàn bộ phần còn lại

⚠️ **Vì sao vẫn phải tách nhóm dù mọi từ trong hàng đợi đều là "đang học":** sau khi ép
bậc 1, từ nợ cũ chưa đụng và từ bài tuần này chưa đụng **giống hệt nhau** — cùng bậc 1,
cùng 12% mức nhớ. "Yếu nhất" không phân biệt được, và tiêu chí phân xử hoà (quá hạn lâu
hơn) **luôn chọn nợ cũ**. Thứ duy nhất khác nhau là NGÀY GIAO, nên buộc phải dùng nó.

⚠️ Neo vào **ngày hết hạn**, không neo vào "bộ giao gần nhất" (PG nghỉ một tuần thì bộ cũ
giữ ưu tiên vô thời hạn), cũng không neo vào ngày giao (trước hạn từ chưa vào hàng đợi).

⚠️ **`xepHangOnTap` xếp YẾU NHẤT trước**, quá hạn lâu chỉ để phân xử hoà. Trước v89 thì
ngược lại, và điều đó sai kể từ khi có luật ép bậc 1: với từ bị ép, "số ngày quá hạn" chỉ
nói bài được giao lâu chưa, không nói em sắp quên tới đâu.

⚠️ **NHƯNG TUỔI CHỜ CŨNG ĐƯỢC TÍNH** (rà soát 25/11, N2): `doKhoOnTap` = bậc − số lần quên
(tối đa 3) − **⌊số ngày quá hạn / 7⌋**. Không có vế cuối thì em nợ nhiều có từ bậc 4 chờ
**30/30 ngày** vẫn không vào buổi nào (mỗi ngày ≥ 50 từ bậc 1–2 chen trước) — trái với chính
lời hứa "phần vượt trần tự dồn sang buổi kế tiếp". Nay từ bậc 4 chờ lâu nhất khoảng 3–4 tuần.
Nhóm A vẫn đứng trước, nên nợ cũ già không chen được bài tuần này.

⚠️ `chiaTuTheoTran` (bảng Tồn đọng quản trị) cũng đưa **mọi từ chưa xong của bộ quá hạn** vào
mục hôm nay, đúng như `_quaHanBoGiao` của `bucketOf` — trước đây bỏ sót từ máy đẩy 1–2 ngày trước.
Còn hai chỗ nó vẫn là **ước lượng**: không tính trần của hai mục quá hạn, và không thấy từ của
bộ quá hạn mà em chưa mở web lần nào (chưa có dòng srs).

⚠️ **Ô "TỪ CẦN LÀM" đếm TỪ, không đếm CÂU**, và tử số với mẫu số phải **cùng nguồn**
(`conLaiTuCua` / `tongTuCua`). Trộn nguồn ra `100 TỪ CẦN LÀM · trên tổng 50 từ`.

### 4.5r2. ÉP BẬC 1 cho từ chưa học của bộ giao quá hạn — đọc CỜ, đừng đoán
Từ chưa từng học trong bộ giao đã quá hạn được **ghi thật** một dòng `srs_states` ở
**bậc 1**, kèm cột **`auto_qua_han = true`** (V9-MIGRATION).

⚠️ **Vì sao phải ghi thật:** dòng tạm phụ thuộc vào việc bộ vẫn còn quá hạn. PG bấm
**"✅ Đã xong — thôi nhắc"** là `deadline_done = true` → bộ rời khỏi danh sách quá hạn →
**mọi từ chưa học trong đó biến khỏi bài ôn**, không dấu vết.

⚠️⚠️ **`isWordDoneForDeadline` phải ĐỌC CỜ `auto_qua_han`, TUYỆT ĐỐI KHÔNG ĐOÁN.**
Bản v89 từng đoán bằng ba dấu hiệu (`stage === 1 && !correct_days && !last_result_date`)
và **đoán sai**: chức năng **"➕ Giao thêm từ"** của giáo viên cũng tạo dòng y hệt
(`admin.html`: `stage: 1, correct_days: 0`, không có `last_result_date`). Hậu quả là từ
giáo viên tự tay giao bị hiểu nhầm là máy đẩy → **không bao giờ tính là học xong** → bộ
có hạn **mãi mãi hiện quá hạn** dù em đã học hết.

⚠️ Cờ **tự tắt trong `recordAttempt`** — nơi DUY NHẤT ghi kết quả. Đặt ở chỗ khác thì có
đường làm bài mà cờ còn sót lại, và từ đã học vẫn bị coi là "máy đẩy" vĩnh viễn.

⚠️ Chỉ ghi cho từ **chưa có dòng srs** (`!srsMap[w.id]`) và dùng `ignoreDuplicates: true`
— chạy lại bao nhiêu lần cũng không đụng vào tiến độ sẵn có. **Không ghi** `last_result_date`
hay `updated_at`: đó là bịa lịch sử học.

Nhãn hiển thị: `stageLabel` trả **"⏳ nợ từ bộ trễ hạn"** cho từ mang cờ — đổi CHỮ trong badge sẵn
có, không thêm badge thứ hai (dòng từ đã chật).

### 4.5r3. TỰ CHO NGHỈ sau 4 tuần (`NGAY_CHO_NGHI = 28`)
Từ mang cờ `auto_qua_han` (em **chưa từng trả lời**) mà quá hạn hơn 28 ngày thì engine rút khỏi mọi mục, và trang
**quản trị** ghi `is_retired = true` rồi báo lên chuông.

⚠️ Ghi từ trang quản trị chứ không từ trang học sinh: đây là quyết định của thầy/cô, PG
phải nhìn thấy nó xảy ra. Khôi phục bằng `khoiPhucTuDaBo` ở màn Tiến độ — và nút **"Học lại"**
trên trang em (`restoreWord`) cũng làm đúng như thế: **đặt hạn về hôm nay**. Giữ hạn cũ thì từ
vẫn "quá cũ", rút khỏi bài ôn ngay và bị cho nghỉ lại (rà soát 25/11, N4).

⚠️ **Không rút từ đang CHỜ DUYỆT** (`daQuaCu` có `!laChoDuyet`): quản trị không tự cho nghỉ
chúng, nên rút ở engine là từ lơ lửng — không học, không nghỉ.

⚠️ **Chỉ đụng từ CHƯA TỪNG trả lời.** Từ em đã học rồi thì dù quá hạn bao lâu cũng không
được cho nghỉ — đó là vốn em đã bỏ công, bỏ đi là mất thật. Có phép thử canh.

### 4.5s. Từ quá hạn quá 3 ngày: CHỈ thầy/cô xử lý
v84 từng có panel cho em tự chọn "Học tiếp / Để tuần sau". **Đã bỏ ở v85.**
Hai bên cùng sửa lịch ôn của cùng một từ thì thao tác đá nhau — thầy/cô vừa duyệt bỏ
một từ, em lại bấm học tiếp; hoặc em dời cả trăm từ sang tuần sau ngay trước buổi
thầy/cô định giao thêm. Không có cách nào phân xử mà không bịa thêm luật.

Em không mất gì: từ quá hạn vẫn tự nổi lên đầu buổi ôn kế tiếp, chỉ là em không tự dời
lịch. Có phép thử quét trang em, chặn mọi nút kiểu đó quay lại.

### 4.5q. "Đang học" và "đã thuộc" ĐO BẰNG HAI THƯỚC KHÁC NHAU — cố ý
**Trên trang của em** (và chỉ ở đó) — mọi con số đi qua MỘT hàm `congTuEm` (engine3.js, D2 25/12/2026):
- **đã học** = `laTuDaHoc` — em đã trả lời (bậc ≥ 1, không phải từ máy đẩy) **hoặc** thầy đã cho nghỉ. Từ đã học rồi
  mới xin nghỉ **vẫn là đã học**; "chờ duyệt" và "đã cho nghỉ" ghi riêng. Chỉ xem thẻ thì chưa. Hạn nộp
  dùng đúng luật này (`isWordDoneForDeadline` = `laTuDaHoc`, D2b 25/12/2026): xin nghỉ từ chưa học thì vẫn chưa xong.
- **đang học** = `laTuDangHoc` — bậc ≥ 1, **không** phải từ máy đẩy (`auto_qua_han`), chưa được
  duyệt cho nghỉ, chưa qua kiểm tra cuối bậc 5. Đây cũng là số dùng cho ngưỡng chuỗi 15/20 từ.
- **Nhớ tốt** = `looksMastered(_pctNho)` tức mức nhớ **≥ 75%**, KHÔNG cộng 5% thẻ (ngưỡng mềm, xem 4.5).
  Mọi chữ trên trang em đều là "Nhớ tốt"; nút **"Đã thuộc"** ở trang em là **xin nghỉ từ**, chuyện khác.

Nghĩa là một từ **100% mức nhớ nhưng mới bậc 3 được đếm ở CẢ HAI cùng lúc**. "Đang học"
chỉ giảm khi từ lên **bậc 5** hoặc bị bỏ khỏi lịch ôn — **không** giảm khi đạt 100%.
Đây là câu PG đã hỏi; ghi lại để không ai "sửa" nhầm thành một thước duy nhất.

⚠️ **Trang thầy/cô KHÔNG chồng lấn như thế.** Bên đó dùng `nhomTuChoGiaoVien`, bốn
nhóm loại trừ nhau (đã bỏ · chưa học · đã thuộc = bậc 5 · đang học = bậc 1-4), cộng
lại đúng bằng tổng số từ. Nên hai trang ra hai con số "đã thuộc" khác nhau là **đúng
thiết kế**, không phải lỗi cần "sửa cho khớp".

Hệ quả cần biết: `số chưa học = total − mastered − learning` nên **ba con số không cộng
lại thành tổng** khi có từ vừa "đang học" vừa "đã thuộc". Chỗ hiển thị đã chặn số âm.

### 4.5t. "TỪ MỚI" LÀ TỪ ĐI TỪ BẬC 0 LÊN BẬC 1 (PG chốt 24/08/2026)

Mốc 45/60 từ mới mỗi tuần bật hộp nhắc và **đưa em về trang chủ giữa buổi học**.
Nên nó phải đếm đúng thứ nó nói.

**Chuyện thật đã xảy ra:** bộ được giao quá hạn thì máy tự đẩy mọi từ chưa học
lên bậc 1 (`loadReviewBundle`). Những từ ấy hiện ra ở mục **Ôn tập · Quá hạn** —
em nhìn thấy là bài ôn. Bản cũ nhận diện "từ mới" bằng `last_result_date` rỗng,
mà dòng máy đẩy đúng là chưa có cột đó. Em ôn 45 từ như thế là hộp *"Tuần này em
đã học 45 từ mới, đừng học thêm nữa"* nhảy ra **chặn đúng phần bài BẮT BUỘC**.

Nay: chỉ tính khi lượt trả lời đưa từ **TỪ BẬC 0 (hoặc chưa có dòng nào) LÊN bậc 1**.

| Tình huống | Có tính không |
|---|---|
| Từ chưa có dòng srs, em học lần đầu | ✅ tính |
| Từ chưa có dòng, em trả lời **SAI** lần đầu | ✅ tính (bậc vẫn thành 1, vẫn vào lịch ôn) |
| Máy đẩy lên bậc 1 vì bộ quá hạn, em ôn nó | ❌ không |
| Thầy/cô "➕ Giao thêm từ" (bậc 1), em học | ❌ không |
| Từ đang ở bậc 3, em ôn lại | ❌ không |

⚠️ **Sửa ở HAI CHỖ, phải khớp nhau:**
- `recordAttempt` (cộng dồn giữa buổi) — biến `chuaVaoBac1`;
- `demTuMoiTuanNay` (con số lúc mở trang) — loại những từ mà **lượt đầu tiên nằm
  trong một buổi `daily_review`**. Buổi ôn chỉ nhận từ đã ở bậc ≥ 1, nên từ chưa
  trả lời lần nào mà xuất hiện ở đó thì chắc chắn là do máy/thầy cô đẩy sẵn.
  **Từ V26 (15/12/2026)** nó đọc thẳng cờ `question_attempts.tu_moi`; cách suy ở trên chỉ còn cho dòng cũ.

### CHỈ CÓ MỘT MỐC, KHÔNG CÓ MỐC NGÀY RIÊNG

⚠️ Ở **cửa vào bài tập** (`startMode`) từng có một mốc **THỨ HAI**: *"quá 50 từ mới
HÔM NAY"*, đếm bằng một hàm riêng (`newWordsToday`) nên nó ra con số khác hẳn mốc
tuần. Hai mốc, hai con số, hai lời nhắn cho cùng một ý.

**Chuyện thật:** bộ giao quá hạn → máy đẩy sẵn 50 từ lên bậc 1. Em vào ôn hết 50
từ ấy (bài **bắt buộc**), xong mở một dạng bài tập trong bộ mình đang học thì hộp
*"👀 Hôm nay học nhiều rồi đó — em đã bắt đầu học 50 từ mới"* nhảy ra chặn. Em
không học từ mới nào cả.

Nay cửa vào bài tập dùng **chính con số của mốc tuần** (`_tuMoiTuan`). Hàm
`newWordsToday` đã xoá. Có phép thử canh nó không mọc lại, và canh cả hai chiều:
ôn 50 từ máy đẩy thì **không** nhắc, học 47 từ mới thật thì **vẫn phải** nhắc.

Có 9 phép thử canh, chạy cả hai đường ghi.

### 4.6. Giao lại từ em ĐANG HỌC thì đừng dùng upsert đầy đủ
Nó ghi `stage = 1`, **xoá sạch tiến độ** em đã gây dựng. Từ đang học chỉ được
`update({ next_review_date: hôm nay })`. Từ mới thì upsert với `ignoreDuplicates: true`.

### 4.7. Mọi lệnh ghi/xoá PHẢI kiểm tra `error`
`await sb.from(...).delete()` mà không hứng `{ error }` thì xoá hụt vẫn báo
"đã xoá". Nặng nhất là đổi mật khẩu: em thấy "✔ đã đổi" nhưng thực ra không đổi
→ lần sau không đăng nhập được. Đã quét sạch, có phép thử canh.

### 4.8. Trang chỉ chạy qua http://, không chạy bằng file://
Mọi file JS/CSS đều nạp bằng đường dẫn tương đối. Mở bằng `file:///` là trình duyệt
chặn hết. `common.js` giờ tự phát hiện và hiện thông báo tiếng Việt chỉ rõ cách sửa.

### 4.9. Các phép thử dùng chung MỘT cửa sổ jsdom
Kịch bản điều hướng phải gộp vào **một** `check()` tuần tự. Tách nhỏ thì chúng giẫm
hash của nhau và báo lỗi giả.

---

## 4b. SÁU ĐIỀU CHỐT — tra ở đây trước khi tin bất kỳ chỗ nào khác

Sáu dòng này là **nguồn duy nhất đúng**. Chỗ nào trong dự án nói khác thì chỗ đó sai,
sửa lại theo đây. (Có phép thử canh — tìm *"sáu điều chốt"* trong `kiem-thu.js`.)

| # | Điều đã chốt | Nghĩa là gì |
|---|---|---|
| 1 | **Chấm bài chỉ có HAI luật** | Đúng khi em gõ **từ gốc**, hoặc gõ **đúng nguyên văn chữ nằm trong `**...**`** mà thầy/cô soạn. Máy **không tự đoán** dạng chia, số nhiều hay từ cùng gốc. |
| 2 | **Flashcard chỉ lật thẻ** | Lật sang mặt sau lần đầu → **+5% mức nhớ, đúng một lần**. Không có nút tự đánh giá, không xếp thứ tự, không đụng lịch ôn. |
| 3 | **Chuỗi ngày học tính theo ĐỦ LƯỢT** | Cộng khi cả ba mục đều **đủ lượt** — `duChoChuoi`, gọi qua `xongFlowBatBuoc` → dấu `flow`. Đây là luật **rộng hơn** "xong hẳn" (`xongBatBuoc`): mục quá hạn chỉ cần **một lượt**. Ngày rảnh cũng giữ chuỗi (**dù hôm đó em làm thêm câu nào**). **Cả hai dấu (`flow` và ngày rảnh) đều cần đủ từ đang học** (`duDieuKienChuoi`: ngày 1 không cần · ngày 2–7 ≥ 15 · từ ngày 8 ≥ 20). Buổi ôn vắt qua nửa đêm ghi dấu cho **ngày của buổi** — ngày đã qua thì mục hôm nay **1 lượt là đủ** (lượt 2 không còn mở được; `daQuaNgay`, 09/12/2026). **Lượt có ≥ 80% câu Bỏ qua không tính** (`TI_LE_BO_QUA_LUOT`, `luotBoQua`, G1 10/12/2026): mục cần ít nhất một lượt làm thật; hết 3 lượt thì mục vẫn "xong" (em không kẹt) nhưng hôm đó không có chuỗi. **Đếm chuỗi = `demChuoi` (`js/chuoi.js`), hàm DUY NHẤT** — có **ngày đóng băng**: hụt đúng 1 ngày kẹp giữa 2 ngày có chuỗi thì không đứt (không +1), mỗi 7 ngày 1 lần; hụt 2 ngày liền thì đứt (đề xuất 17, 10/12/2026). |
| 4 | **"Có học" — ba đường** (bản 4, 02/09) | `laNgayCoHoc`: **10 câu ĐÃ LƯU, không tính Bỏ qua** (`MOC_CAU_CO_HOC`, `cauTinhNgayHoc` — G1 10/12/2026) · **hoặc** đạt chuỗi hôm đó · **hoặc** ngày rảnh + ≥ 20 từ đang học (dù hôm đó làm thêm câu nào). Em làm 1–9 câu mà không có hai đường kia thì gọi đúng tên: *"mới vào làm vài câu"*. |
| 5 | **Hai ngưỡng "đã thuộc", đừng trộn** | Trang của **em** dùng mốc **mềm 75%** để động viên (`looksMastered`). Trang **thầy/cô** và mọi thống kê chỉ công nhận **bậc 5** (`NHOM_TU.DA_THUOC`). |
| 6 | **ĐỪNG ĐOÁN kho đang ở bản mấy** | Bảng này không ghi số bản nữa — nó cũ đi sau mỗi file mới và người đọc sau lại tin nhầm. Muốn biết thì **hỏi kho**: `select phien_ban_ghi_luot();`, rồi so với `KHO_CAN_BAN` trong `engine3.js`. Chuông bên Quản trị cũng tự làm đúng việc đó và gọi tên từng file còn phải dán. |
| 6b | **Thiếu file SQL: ba mức, đừng doạ nhầm** | **V13–V18** đổi cách ghi lượt trả lời / đóng buổi / dấu bậc 5 → chưa dán là **các em không làm bài được** (V15, V16 — web bỏ đường ghi cũ 23/12) hoặc **mất kết quả học thật**. **V19–V23, V25, V27** (`KHO_BAN_CHI_TOC_DO`) chỉ là chỉ mục và hàm đếm sẵn → chưa dán thì web **chậm hơn**, không mất gì. **V24, V26** (`KHO_BAN_DOI_LUAT`): chưa dán thì web giữ luật cũ, cũng không mất gì. Doạ sai một lần là lần sau PG bỏ qua cả lời nhắc thật. |

---

## 5. Quy ước làm việc mà PG đã chốt

Những điều này PG nói rõ trong quá trình làm. Giữ nguyên, đừng tự đổi:

- **Tiếng Việt** trong mọi giao diện, chú thích code, và khi trả lời.
- **Chú thích code giải thích VÌ SAO**, không phải làm gì. Đặc biệt ở chỗ từng có lỗi.
- **Chỉ số hiện TRUNG BÌNH mỗi em**, không phải tổng cộng dồn ("32 từ/em" chứ không
  phải "347 từ cả lớp"). So sánh giữa lớp 20 em và lớp 5 em bằng tổng là vô nghĩa.
- **Không thêm câu hướng dẫn thừa** trên giao diện. PG đã yêu cầu xoá bớt một lần.
- **Không tự đẩy file lên Google Drive.**
- **Không nhắc lại** chuyện âm thanh của dạng bài nghe→viết (đã xong, PG bảo thôi).
- **KHÔNG tự tạo pull request.** Làm xong thì commit + đẩy lên nhánh rồi dừng.
  Chỉ tạo PR khi PG nói rõ "cho tôi pull request" — khi đó PR gom TẤT CẢ commit
  từ sau lần merge gần nhất (git tự loại phần đã merge, không lo trùng).

  Nhưng "không tự tạo" **chỉ áp dụng khi PG chưa nói gì**. Hai điều bắt buộc:

  1. **PG đã yêu cầu PR trong lượt việc nào thì PR phải được tạo NGAY ở lần đẩy
     đó**, không gom sang lượt sau. PG nói "làm 1 và 2 đồng thời" là nói về hai
     tính năng, KHÔNG phải cho phép giữ lại một bản đã chạy đủ phép thử.
  2. **Mỗi lần đẩy mà không tạo PR, phải nói rõ một câu:** *"nhánh đang có N
     commit chưa merge, chưa có PR"*. PG không bao giờ phải tự đoán còn gì đang chờ.

  ⚠️ Đã hỏng đúng chỗ này: v66 đẩy lên lúc 13:52, PR #11 đã merge lúc 13:22 nên
  PR đó đã ngừng theo dõi nhánh — v66 nằm chết 11 tiếng, PG không có gì để deploy
  dù đã yêu cầu PR. **PR gắn với NHÁNH, không gắn với commit:** PR đã merge/đóng
  thì mọi commit đẩy lên sau đó không thuộc PR nào cả, phải mở PR mới.
- Ưu tiên **gọn gàng, ít cú bấm**. PG nhiều lần yêu cầu bỏ những thứ thừa
  (nút gập/mở khi chỉ xem 1 mục, badge lặp thông tin, v.v.).
- **Bẻ code thì CHỈ chạy bộ liên quan, đừng chạy cả ba.** (PG chốt 25/08/2026 vì
  chậm quá.) Bộ SQL dựng lại một PostgreSQL mới và chạy lại cả 20 file migration
  mỗi lần — khoảng 1,5 phút một lượt. Bẻ 4 chỗ mà lần nào cũng chạy đủ ba bộ là
  mất gần 20 phút cho một việc nhỏ.

  Cách làm: bẻ chỗ nào thì chạy đúng bộ soi chỗ đó —
  `npm run test:logic` cho code web (một phần: `node kiem-thu/kiem-thu-2.js`), `REQUIRE_SQL=1 node kiem-thu/kiem-thu-sql.js`
  cho phần kho, `REQUIRE_BROWSER=1 node kiem-thu/kiem-thu-mobile.js` cho giao diện.
  **Chạy đủ ba bộ đúng một lần cuối**, trước khi đẩy. Không bỏ lần cuối đó.
- **Quy trình mỗi việc** (loại việc, bước, skill, cách kiểm, ai duyệt): skill `quy-trinh` —
  `.claude/skills/quy-trinh/SKILL.md` (PG duyệt 24/12/2026).

---

## 6. Cấu trúc dữ liệu (Supabase)

Các bảng chính:

- **`students`** — học sinh. `class_id`, `level` (4.0/4.5/…), `is_active`, `sort_order`
- **`classes`** — lớp. `name`, `level`, `sort_order`
- **`vocab_set_groups`** — thư mục chứa bộ từ. `name`, `sort_order`, **`kind`** ('lop'|'chung'|null)
- **`vocab_sets`** — bộ từ. `title`, `group_id`, `is_published`, `sort_order`
- **`vocab_words`** — từ vựng. `term`, `phonetic`, `set_id`
- **`word_senses`** — **mỗi nghĩa một dòng** (từ đa nghĩa sinh nhiều câu hỏi riêng)
- **`questions`** — câu hỏi. `content` (jsonb), `word_id`, `sense_id`, `is_active`
- **`srs_states`** — **trái tim hệ thống.** Mỗi cặp (học sinh, từ) một dòng:
  `stage` 0-5, `correct_days`, `next_review_date`, `is_retired`, `self_retired`
- **`question_attempts`** — mọi lượt trả lời. **`is_first_of_day`** quyết định có đổi lịch ôn hay không
- **`vocab_set_assignments`** — giao bộ cho lớp/học sinh, có `deadline`
- **`word_synonyms`** — từ đồng nghĩa, gắn theo `sense_id` (không phải theo từ)
- **`flashcard_marks`** — em đã lật thẻ nào, dùng để cộng điểm khởi đầu cho mức nhớ
- **`app_config`** / **`admin_settings`** — tham số hệ thống (khoảng ôn, ngưỡng cảnh báo…)
- **`study_sessions`** — phiên làm bài đang dở, để em thoát giữa chừng vào lại làm tiếp
- **`student_class_history`** — lịch sử chuyển lớp của học sinh

### CHUỖI FILE SQL — nguồn DUY NHẤT là `KHO-THAT.md` §8

⚠️ **KHÔNG BAO GIỜ chạy `DATABASE-setup.sql` trên kho đang có dữ liệu thật.** Nó tạo
lại bảng từ đầu, chỉ dùng khi dựng kho hoàn toàn mới.

Mọi file nằm trong thư mục `sql/`. **Danh sách đủ, file nào đã chạy, mỗi file làm gì: bảng ở `KHO-THAT.md` §8** (có phép thử canh kể đủ từng file).
Dựng kho mới thì chạy đúng thứ tự trong bảng đó, từ trên xuống. Tất cả đều chạy lại được nhiều lần mà không hỏng.

**V12 làm gì:** dồn ba lệnh ghi của một câu trả lời (câu trả lời · bậc mới của từ ·
tiến độ phiên) vào **một hàm chạy trên máy chủ**, để chúng cùng thành công hoặc cùng
không. Nay hàm ấy là `ghi_luot_tra_loi_v15` và là đường ghi DUY NHẤT: kho thiếu hàm thì web báo tên file phải chạy.

⚠️ V12 **không** chứa công thức SRS. `applyFirstOfDay()` trong `js/engine3.js` vẫn là
nơi DUY NHẤT tính lịch ôn; hàm SQL chỉ nhận kết quả đã tính và chịu trách nhiệm ghi.

### 6a. NHẬT KÝ LUẬT → `docs/nhat-ky-luat.md`

Từng cái bẫy đã dính, từng lần PG chốt luật. Mã số §6a-… giữ nguyên. Tìm mục: `grep -n "^### " docs/nhat-ky-luat.md`.

Mấy mục còn là LUẬT ĐANG CHẠY, đọc trước khi đụng đúng chuyện đó:

| Đụng vào | Mục |
|---|---|
| Trần 80 từ/ngày cho cả ba mục ôn | `6a.` |
| "Đã thuộc chắc" / cho nghỉ, từ nợ của bộ trễ hạn | `6a-3.` · `6a-3b.` |
| Bỏ qua = trả lời sai | `6a-3bis.` |
| Một hoạt động một phiên, phiên qua đêm | `6a-3decies.` · `6a-3undecies.` |
| Lần kiểm tra cuối ở bậc 5 | `6a-3quaterdecies.` |
| Chấm bài gõ từ | `6a-3septendecies.` · `6a-3quinvicies.` |
| Ngày rảnh, chuỗi ngày học | `6a-3unvicies.` · `6a-3undevicesimo.` |
| Hạn giao bộ + chuỗi (vòng 2b) | `6a-luat-han-23-12.` |
| Tốc độ: đo nhịp chờ, chia lô, URL quá dài | `6a-3sexdetricies.` · `6a-3duoquadragies.` |
| Giao diện Giấy & Mực | `6a-giấy-mực.` |

### 6b. "Xong phần ôn bắt buộc" — MỘT LUẬT DUY NHẤT

⚠️ **Đọc kỹ mục này trước khi đụng vào chuỗi ngày học hoặc màn hình kết thúc buổi ôn.**

Có đúng **một** nguồn trả lời mọi câu hỏi về "mục này xong chưa": `trangThaiMucOn()`
trong `vocab-app/js/engine3.js`. Nó cho ra **hai** câu trả lời khác nhau, và đừng gộp:

| Hàm | Trả lời câu gì | Dùng ở đâu |
|---|---|---|
| `xongBatBuoc(k, bk, status)` | **Xong HẲN chưa?** | nút lớn, khối Mục tiêu, lời chúc mừng, chuyển mục |
| `duChoChuoi(k, bk, status)` | **Đủ để KHÔNG ĐỨT CHUỖI chưa?** (mục quá hạn: 1 lượt là đủ) | chuỗi ngày học, qua `xongFlowBatBuoc` |

| Mục | Điều kiện xong |
|---|---|
| Không có từ nào | Xong (không có việc thì không đòi) |
| Đang làm dở | **Chưa** xong — nhưng chỉ áp cho mục "Ôn hôm nay" (xem dòng dưới) |
| Quá hạn 1 ngày / 2 ngày | Xong **1 lượt** là đủ — không đòi đúng hết, và **lượt phụ 2-3 đang dở KHÔNG thu hồi** trạng thái xong |
| Ôn hôm nay | Làm hết số lượt cần: xong lượt nào mà **hết từ sai** thì xong ngay; còn từ phải ôn lại thì làm lượt tiếp; **tối đa `REVIEW_MAX_ROUNDS` (3)** lượt |

**Lịch sử để không ai làm lại:** trước 19/08/2026 có **hai** luật. Giao diện dùng
`xongBatBuoc`, còn chuỗi ngày dùng một luật riêng dễ hơn (mỗi mục 1 lượt là đủ).
Hậu quả: em làm 1 lượt còn 3 từ sai rồi tắt máy thì màn hình nói "chưa xong" mà
chuỗi vẫn cộng — hai chỗ nói hai điều trái nhau về cùng một buổi ôn. PG chốt gộp
lại. **Chép hàm này ra chỗ khác là tái phạm.**

#### Chuỗi ngày học

Một ngày được tính khi **cả ba mục** đều `duChoChuoi()` — gọi qua `xongFlowBatBuoc()`.
Lúc đó `hoc-sinh.html` ghi một dòng `study_sessions kind='flow'`.

⚠️ **KHÔNG phải `xongBatBuoc()`.** Tài liệu này từng ghi thế và ghi sai suốt một thời
gian dài, trong khi code vẫn luôn dùng `duChoChuoi`. Chuỗi cố ý dễ hơn màn hình khen:
em làm một lượt mục quá hạn là đủ giữ chuỗi, dù chưa được khen "xong hẳn".

Ba điểm dễ làm sai, đã có test canh:

1. **Ổ gà lớn nhất: `curBuckets` RỖNG ĐI sau mỗi lượt.** Từ vừa ôn đổi bậc nên rời
   khỏi danh sách đến hạn ngay. Mà `xongBatBuoc` coi "mục rỗng = xong". Đưa thẳng
   `curBuckets` vào là em làm 1 lượt còn 3 từ sai cũng được tính xong ngày. Nên
   `ghiDauXongFlow` phải **dựng lại danh sách như đầu ngày**: mục nào em đã làm
   (xong lượt nào, hoặc đang làm dở) thì coi như nó CÓ TỪ.
2. **Không tính lại quá khứ.** Ngày trước `NGAY_DOI_LUAT_CHUOI` vẫn theo luật cũ.
   Nếu áp luật mới cho cả quá khứ, em đang có 14 ngày liền sáng mai mở ra thấy còn
   2 ngày mà không hiểu vì sao.
3. **Đọc dấu `flow` KHÔNG giới hạn ngày** (mốc 100–500 ngày phải đếm đủ), nhưng
   `question_attempts` thì **vẫn phải giới hạn** — vài chục nghìn dòng mỗi em.

`ghiNgayXongFlow` **chịu được gọi lặp**: chưa có dòng thì thêm, có rồi thì *cập nhật*
số liệu chứ không thêm dòng thứ hai. Chuỗi đếm theo **ngày riêng biệt** (Set) nên một
ngày có mấy dòng cũng chỉ cộng 1.

#### Ghi dấu phải ĐÁNG TIN (sửa 19/08/2026)

Trước đây `renderReviewDone` gọi `ghiDauXongFlow(st)` rồi **bỏ đó chạy nền**. Em làm
xong buổi ôn rồi đóng tab hoặc bấm tải lại ngay là lệnh ghi chết giữa chừng: bài làm
và lịch ôn vẫn nằm chắc trong kho (chúng được ghi từ trước, không liên quan) nhưng dấu
ngày học mất — em học đủ mà vẫn đứt chuỗi, và **không có cách nào tự sửa**.

Nay có ba lớp:

1. **`renderReviewDone` CHỜ** — `await choGhiDau(ghiDauXongFlow(st))`.
2. **Chờ có trần thời gian** (`GIAY_CHO_GHI_DAU = 4` giây). Nhiều em học bằng điện
   thoại, sóng 4G chập chờn; lệnh ghi có thể treo hàng chục giây mà không báo lỗi.
   Chờ thẳng thì em vừa làm xong bài phải nhìn màn hình trắng, tưởng web hỏng rồi tắt
   luôn. Quá hạn thì cho màn hình chạy tiếp, lệnh ghi vẫn xong ở nền.
3. **Tự vá khi mở lại** — `renderReviewBuckets` gọi lại `ghiDauXongFlow(status)`. Nếu
   dữ liệu trong kho đã đủ chứng minh em xong phần bắt buộc thì ghi lại. Chỉ thử
   **một lần mỗi lần mở trang** (`_daThuVaDauFlow`), không thì em bấm qua lại giữa
   Trang chủ và Ôn tập mười lần là mười vòng mạng thừa.

⚠️ **`choGhiDau` PHẢI có `.catch`.** Từ khi chỗ gọi đổi sang chờ, mọi lỗi ném ra trong
`ghiDauXongFlow` sẽ lan thẳng vào `renderReviewDone` và **làm vỡ màn hình kết quả**.
Trước đây gọi rồi bỏ chạy nền nên lỗi có nổ cũng không ai việc gì; nay thì có. Dấu ngày
học là việc phụ, không bao giờ được phép làm hỏng việc chính.

`ghiDauXongFlow` trả về `true/false` (đã nằm chắc trong kho hay chưa) và tự nuốt mọi
lỗi mạng kèm `console.warn`. Tính độ chính xác hỏng thì **vẫn ghi dấu** — mất chuỗi vì
một con số phụ để dành cho game là không đáng.

#### Độ chính xác buổi ôn (chỉ để dành cho game, KHÔNG hiện ra)

`doChinhXacHomNay` tính trên **mọi câu được chấm của các lượt Today ĐÃ HOÀN TẤT**:

- không chỉ lượt đầu ngày (khác hẳn con số "% đúng" đang hiện);
- **bỏ phiên em mở ra rồi bỏ dở** — dùng `status.doneIds` chứ không phải `byMode`.
  Phiên dở thường chỉ có 2-3 câu đầu và em hay bỏ dở vì đang làm sai, gộp vào thì
  con số tụt oan;
- bỏ lượt chơi game;
- **không** đụng tới lịch ôn hay mức nhớ — hai thứ đó vẫn chỉ nghe lượt đầu ngày.

#### Lượt chơi game

`exercise_kind = 'game'` **không được tính vào bất cứ đâu**: không vào chuỗi ngày,
không vào lịch ôn, không vào mức nhớ, không vào độ chính xác. `recordAttempt` **ném
lỗi** nếu bị gọi với `kind === "game"` — cố ý nổ ngay chứ không im lặng.

Lọc lượt game phải làm **trong JS**, không dùng `.neq("exercise_kind", "game")`: dòng
cũ có `exercise_kind = NULL` sẽ bị điều kiện `NULL <> 'game'` loại mất oan.

### 6b-2. Ba lệnh ghi KHÔNG được hỏng trong im lặng

⚠️ Supabase **không ném lỗi** khi ghi hỏng — nó trả về `{ error }`. Bỏ qua giá trị đó
là mất dữ liệu mà không một dòng nào báo. Rà soát 19/08/2026 tìm ra ba chỗ nặng nhất,
nay đều có `console.warn` (đã có test canh, xem "ba lệnh ghi QUAN TRỌNG NHẤT"):

| Chỗ | Hỏng thì sao |
|---|---|
| `recordAttempt` → `srs_states.update` | Lệnh ghi **quan trọng nhất cả web**: chỗ duy nhất đổi bậc nhớ và ngày ôn kế tiếp. Em trả lời đúng mà từ vẫn nằm nguyên chỗ cũ, mai lại phải ôn |
| `advanceSession` → `study_sessions.update` | Hỏng ở **câu cuối** thì kho vẫn thấy "đang làm dở" → lượt không được tính là xong → không đủ điều kiện ghi dấu ngày học → **đứt chuỗi dù đã học đủ** |
| `recordAttempt` → chèn câu trả lời lượt 2-3 | "Từ nào còn sai" và độ chính xác buổi ôn đều sai theo |

**Cố ý KHÔNG ném lỗi** ở ba chỗ này: câu trả lời đã ghi xong trước đó rồi, ném lên chỉ
làm vỡ màn hình em đang làm bài. Cảnh báo là để sau này còn lần ra được.

Còn **khoảng 40 lệnh ghi khác trong `admin.html`** vẫn chưa bắt `{ error }`. Chúng ở
trang thầy/cô nên hỏng thì PG thấy ngay (bấm lưu mà không đổi gì), khác hẳn trang học
sinh — nên chưa sửa. Nếu sau này PG gặp cảnh "bấm lưu mà không ăn", đây là chỗ đầu tiên
cần soi.

### 6c. Chống gian lận — hiện KHÔNG có, và vì sao

Cả kho dữ liệu đang để `using (true) with check (true)`: **ai có chìa khoá trong
trang là ghi được mọi bảng**. Trang học sinh và trang thầy/cô dùng **chung một chìa
khoá**, nên Supabase không phân biệt được ai với ai — khoá bảng lại thì trang của
thầy/cô mất quyền ghi cùng lúc.

PG chốt 08/2026: **không làm gì** — học sinh không đủ trình độ và cũng không có động
cơ. Nếu sau này phần game có phần thưởng thật thì mới cần, và cách duy nhất làm đúng
là dựng **tài khoản Supabase thật** cho từng em (không phải vá riêng bảng `flow`).

---

## 7. Thuật toán ôn tập — hiểu đúng trước khi đụng vào

```
Bậc:      0 → 1 → 2 → 3 → 4 → 5
Khoảng:       1   3   7   14  30   (ngày)
```

**Chỉ lượt ĐẦU TIÊN trong ngày mới đổi lịch ôn.** Làm thêm bao nhiêu lần nữa cũng chỉ
để luyện, không ảnh hưởng bậc. Đây là chỗ từng có lỗi nặng:

> Hai tab cùng mở → cả hai đều ghi `is_first_of_day = true` → từ nhảy 2 bậc một ngày.
> Đã sửa bằng **partial unique index** trên Supabase + bắt lỗi `23505` trong code.
> Index dùng múi giờ `Asia/Ho_Chi_Minh`, không phải UTC — dùng UTC thì em nào học
> trước 7h sáng sẽ bị mất kết quả đầu ngày.

**Ba mức ôn** ở trang học sinh: quá hạn **đúng 2 ngày** (đỏ) · quá hạn 1 ngày (cam) · hôm nay
(gồm cả từ quá hạn ≥ 3 ngày và từ của bộ giao quá hạn). Mục quá hạn chỉ cần 1 lượt; mục hôm nay
tối đa 3 lượt/ngày (`REVIEW_MAX_ROUNDS`).

**Luyện sớm KHÔNG dời hạn** (rà soát 25/11, N3). Đúng ở lượt đầu ngày mà từ **chưa tới hạn**
(thường là bài tập trong bộ) → bậc giữ nguyên **và ngày hẹn giữ nguyên**. Bản cũ đặt lại hạn =
hôm nay + khoảng của bậc hiện tại, nên em luyện bộ cũ mỗi tuần thì từ bậc 4 kẹt bậc 4 mãi.
Từ đang tụt tạm vẫn đặt lại hạn.

**Sai khi luyện sớm cũng KHÔNG đổi lịch** (G1, 10/12/2026 · R1#1 — **thay luật "sai thì vẫn tụt"**).
Từ chưa tới hạn (và không đang tụt tạm) mà sai ở lượt đầu ngày → không tụt bậc, không cộng `lapses`
("hay quên"), giữ ngày hẹn. Câu trả lời vẫn lưu, % đúng vẫn tính. Từ đã tới hạn / quá hạn / đang tụt
tạm thì luật cũ. Chỗ: nhánh `else if` trong `applyFirstOfDay`.

**Rải ngày hẹn ±1 ngày** (G1 · R1#4). Từ lên bậc ≥ 3 (khoảng 7/14/30) lệch −1/0/+1 ngày theo
**mã từ** (`lechNgayHen`): cố định, tải lại y hệt. Không rải bậc 1–2, từ nợ (`auto_qua_han`), từ đang
tụt tạm. Mục đích: bộ học thứ Hai không còn dồn ôn vào thứ Sáu.

**Kiểm tra cuối bậc 5 ưu tiên dạng tự gõ** (rà soát 25/11, L5): qua lần này là nghỉ vĩnh viễn,
nên `buildReviewItems` thử các dạng gõ trước, chỉ rơi xuống trắc nghiệm khi không dựng nổi câu gõ.

**Mức nhớ mặc định 70/30** (bậc/độ chính xác — trước 60/40): bậc 3 đúng hết = 72% (chưa "Nhớ
tốt"), bậc 4 = 86%. ⚠️ Kho thật có thể đang lưu 60/40 trong `app_config` — mặc định chỉ dùng khi
chưa lưu gì. Muốn áp: Cài đặt → "↺ Về mặc định" → Lưu.

---

## 8. Backup lên GitHub

Repo: **github.com/Pizi147/pisa-vocab** (Private). Xem `HUONG-DAN-BACKUP-GITHUB.md`
để biết chi tiết. Tóm tắt:

1. Mở **GitHub Desktop**
2. Gõ mô tả ngắn vào ô **Summary** → **Commit to main**
3. Bấm **Push origin**

⚠️ **Máy PG không có Git dòng lệnh** — mọi thao tác phải qua GitHub Desktop.
⚠️ **Đừng sửa lịch sử git** (đổi email tác giả, gộp commit) sau khi đã push. Đã gây
một chuỗi lỗi vì việc này.

---

## 9. Việc còn có thể làm tiếp

Đang làm tới đâu và việc gì chờ PG: `docs/trang-thai.md`. Dưới đây là vài hướng PG từng nhắc tới:

### 9a. GAMIFICATION — phương án đã chốt với PG (08/2026)

Bản game cũ đã **xoá hẳn** ở v81: PG xây lại từ đầu, giữ mã cũ chỉ tổ dụ người sau chắp
vá vào một thiết kế sắp bị thay. Cần tra thì xem lịch sử git (`git log --all -- TAM-CAT-GAME`),
**đừng dựng lại từ trí nhớ**.

⚠️ Hai bảng `student_rewards` và `student_badges` **có thể vẫn còn trên Supabase**. Chúng
đứng riêng, không bảng nào trỏ tới nên không ảnh hưởng phần học — nhưng đừng tái dùng cho
bản mới nếu lược đồ đã khác. Lệnh xoá nằm trong lịch sử git.

**PG sẽ tự làm game design rồi đưa bảng luật vào.** Khi có bảng luật (XP mỗi hành động,
mốc lên cấp, điều kiện từng huy hiệu) thì dựng theo **bốn lớp cách ly** sau — đã chốt,
đừng tự đổi sang cách khác:

1. **Trang riêng, không có link.** `vocab-app/game-thu.html`, **không gắn vào thanh điều
   hướng** — chỉ mở được bằng cách gõ thẳng địa chỉ. Học sinh không thể tình cờ đi vào,
   mà vẫn deploy cùng web chính nên PG mở thử ở đâu cũng được, kể cả điện thoại.

2. **Luật game tách khỏi giao diện.** `vocab-app/js/game-rules.js` — **thuần logic, không
   đụng DOM, không đụng mạng**: `tinhXP(lượt) → điểm`, `capDo(tổngXP) → {cấp, còn}`,
   `huyHieuDatDuoc(hồ sơ, lịch sử) → danh sách`. Nhờ vậy bộ kiểm thử jsdom kiểm được luật
   ngay từ ngày đầu, đổi công thức không phải đụng giao diện, và **chạy được ngoài trình
   duyệt** (xem mục 4).

3. **Lưu tạm ở máy trước.** Giai đoạn thử: XP/cấp/huy hiệu để trong `localStorage`, **không
   ghi một dòng nào xuống Supabase**. Chưa cần bảng mới, chưa cần migration, không có dữ
   liệu rác phải dọn, và nút "chơi lại từ đầu" chỉ là xoá một khoá. Lớp lưu viết sau **một
   cửa duy nhất** (`docHoSo` / `ghiHoSo`) để lúc chốt chỉ đổi ruột hai hàm đó.

4. **Máy mô phỏng — phần quan trọng nhất.** Bấm thử chỉ tìm ra lỗi giao diện. Thứ thật sự
   hỏng ở gamification hầu như luôn là **cân bằng** (đường cong XP quá dốc → tuần đầu ai
   cũng lên cấp rồi tắc; quá thoải → em chăm và em lười cùng một cấp), mà thứ đó phải vài
   tuần mới lộ. Nhưng dự án đã có sẵn `question_attempts` — **hàng tháng lịch sử trả lời
   thật của 33 em**. Viết `kiem-thu/mo-phong-game.js` đọc lịch sử đó, cho chạy qua
   `game-rules.js`, rồi in ra cấp cao nhất/thấp nhất/trung vị, bao nhiêu em lên cấp tuần
   đầu, bao nhiêu em không lên cấp nào, mỗi huy hiệu bao nhiêu em đạt, và số ngày trung
   bình cho từng nấc cấp. **Đổi một con số trong bảng luật → chạy lại → thấy ngay hậu quả
   trên 33 học sinh thật trong 6 tuần thật, trong vài giây.**

Chỉ khi PG chốt xong cân bằng mới: tạo bảng Supabase → đổi ruột hai hàm lưu → gắn tab vào
thanh điều hướng. **Web chính không bị đụng một dòng nào cho tới bước cuối cùng đó.**

**BẢN NHÁP ĐÃ DỰNG (22/11/2026, nhánh `claude/game-nhap`)** — PG cho làm trước khi có bảng
luật riêng, để chỉnh ngay trong trang thử. Luật hiện tại là **đề xuất**, PG đổi số thoải mái.
Hướng dẫn cho PG: `HUONG-DAN-GAME-NHAP.md`.

| Lớp | File | Ghi chú |
|---|---|---|
| 1 | `vocab-app/game-thu.html` | noindex, không link, KHÔNG trong danh sách cache SW, không đăng ký SW |
| 2 | `vocab-app/js/game-rules.js` | `LUAT` = mọi con số. Bỏ qua **luôn 0 XP**, cố ý không để thành số chỉnh được |
| 2b | `vocab-app/js/game-du-lieu.js` | dựng dữ liệu một em bằng **đúng** `getStudentActivity().ngayChuoi`, `layNgayXongFlow`, `laNgayCoHoc`, `demNhomTu` — game không tự định nghĩa chuỗi/ngày học/đã thuộc |
| 3 | `docHoSo`/`ghiHoSo` trong `game-thu.html` | localStorage chỉ giữ `tinhTu` (chơi lại) + `daXem` (báo "Mới đạt"). XP luôn tính lại từ `question_attempts` |
| 4 | `kiem-thu/mo-phong-game.js` + khu "Mô phỏng" (chỉ `isAdmin()`) | Node nạp nguyên common.js + engine3.js vào jsdom với kho giả đọc bản sao lưu → cùng đường mã với trang |

⚠️ Bước chốt (bảng Supabase → đổi ruột `docHoSo`/`ghiHoSo` → gắn tab) **CHƯA làm**. Phép thử: khối
`// GAME NHÁP — 22/11` trong `kiem-thu.js`.

### 9b. Việc PG đã nêu mà chưa làm

- ~~Gọn lại bố cục MOBILE của trang quản trị~~ — **xong ở v82** (xem 4.5n).
- ~~Cảnh báo khi một em nợ quá nhiều~~ — **xong ở v83-v85**, thành panel trượt bên quản trị (xem 4.5o, 4.5s).
- ~~Ôn nhanh 5 phút~~ — **đã bỏ hẳn ở v83** theo yêu cầu PG.
- ~~Chuông tự báo kho còn thiếu file SQL~~ — **xong 26/08/2026.** Trang thầy/cô hỏi kho
  đang ở bản mấy, thiếu file là chuông đỏ và gọi đúng tên file phải dán.
  Xem `khoThieuFile` · §6a-3octodecies.
- ~~**Phím tắt** (`g p` = tiến độ, `j/k` lên xuống dòng)~~ — **PG bỏ hẳn 26/08/2026.**
  Đừng dựng lại.
- ~~Backup dữ liệu Supabase~~ — **xong 22/11/2026**: `.github/workflows/sao-luu.yml` chạy mỗi tối Chủ nhật
  (và chạy tay được), gọi `kiem-thu/sao-luu.js`, đẩy lên **artifact giữ 90 ngày** — KHÔNG commit dữ liệu vào
  repo (có mật khẩu em). PG phải tự thêm 2 secret `SUPABASE_URL`, `SUPABASE_KEY` — xem `HUONG-DAN-SAO-LUU.md`.
  Thêm bảng mới vào kho thì thêm vào `BANG` trong `sao-luu.js` (phép thử so với file migration, quên là đỏ).
  Khôi phục từng bảng: `kiem-thu/khoi-phuc.js` (chạy thử trước, thêm `--ghi` mới ghi thật).
- **Bảo mật — PG CHỐT GÁC LẠI (21/11/2026).** Kho thật: RLS bật nhưng luật của `students`,
  `admin_settings`, `srs_states` đều là `public · ALL · true`; quyền thầy/cô chỉ là cờ
  `vocab_admin` trong trình duyệt; mật khẩu em lưu chữ thường ở `password_plain`. PG: "web nội bộ
  dùng cho vui, khi nào cần thì tính sau". **Đừng tự sửa, đừng nhắc lại mỗi phiên.** Khi PG muốn
  làm: Mức 1 = bỏ `password_plain` + kiểm mật khẩu bằng hàm SQL + cấm anon đọc cột mật khẩu;
  Mức 2 = thêm Supabase Auth cho thầy/cô + luật RLS. Chi tiết: `docs/ra-soat/2026-11-21-ra-soat-toan-web.md` mục N3.

---
## 10. Câu mở đầu gợi ý cho session mới

Dán nguyên đoạn này vào Claude ở phiên mới:

```
Đây là dự án PISA Vocab đang làm dở — web học từ vựng IELTS.
(Nếu làm trên máy: D:\Github\Pisa-vocab.
 Nếu làm trên web thì kho Pizi147/pisa-vocab tự gắn sẵn, không cần chỉ folder.)

Đọc theo thứ tự này, ĐỪNG đọc hết mọi thứ rồi mới bắt đầu:
1. CAY-CODE.md — bản đồ. Mục 3 tra theo triệu chứng: "em gặp chuyện này →
   mở file nào, tìm chữ gì".
2. KHO-THAT.md — kho thật đang chứa gì. BẮT BUỘC đọc trước khi đụng vào
   bất kỳ ràng buộc nào của CSDL (chỉ mục, CHECK, cột mới, hàm SQL).
3. BAT-DAU-TAI-DAY.md — mở ĐÚNG MỤC cần, đừng đọc cả tệp. §4 và §7 là
   luật học tập, §2 và §4.9 là cách chạy phép thử. Nhật ký từng cái bẫy đã
   dính (mã §6a-…) nằm ở docs/nhat-ky-luat.md.
4. docs/trang-thai.md — đang làm tới đâu, việc gì đang chờ.

Trả lời bằng tiếng Việt. Chú thích code bằng tiếng Việt, giải thích VÌ SAO
chứ không phải làm gì.

Quy ước bắt buộc:
- Mỗi lần sửa: chạy `npm test` (4 bộ), phải 0 lỗi,
  rồi tăng số cache ở vocab-app/service-worker.js
- Viết phép thử cho mọi thứ sửa, và phải CỐ Ý DỰNG LẠI LỖI để chắc chắn phép
  thử bắt được, chứ không phải nó luôn đạt
- Không tự tạo pull request. Khi tôi bảo "cho tôi PR" thì tạo NGAY trong cùng
  lượt đẩy đó, không gom sang lượt sau

Riêng phần GAME: đã có bản nháp (HUONG-DAN-GAME-NHAP.md) — tôi chốt luật rồi mới gắn vào web chính.
```
