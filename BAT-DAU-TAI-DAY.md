# PISA Vocab — Đọc file này trước

> **Nếu bạn là AI vừa nhận dự án:** đọc §0–§5 (không đọc hết 3400 dòng) rồi mới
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
- `HUONG-DAN-CHAY-SQL.md` — cách chạy một file SQL; V24–V26 đã chạy, mỗi file làm gì
- `HUONG-DAN-SAO-LUU.md` — sao lưu dữ liệu hằng tuần, khôi phục
- `HUONG-DAN-DOAN-TU.md` · `HUONG-DAN-GAME-NHAP.md` — trò chơi cả lớp · game nháp
- `HUONG-DAN-CO-CHE-VA-THAM-SO.md` — luật ôn và từng ô ở tab Cài đặt (cho PG đọc).
- `BAN-GIAO-COWORK.md` — nhật ký cũ 07–08/2026, tra khi cần
- `docs/` — kế hoạch, báo cáo rà soát, bàn giao từng đợt; `docs/trang-thai.md` = đang làm tới đâu
- `CHECKLIST-CHAY-THU.md` — danh sách việc kiểm tra tay trước khi deploy

**Thư mục phụ:**
- Các file `*.sql` ở thư mục gốc — lịch sử migration (file nào đã chạy: `KHO-THAT.md` §8). Giữ lại vì bộ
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
**Trên trang của em** (và chỉ ở đó):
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
- `recordAttempt` (cộng dồn giữa buổi) — biến `chuaVaoBac1`, và có **hai đường ghi**
  (hàm nguyên khối · đường lui ba bước), sửa một quên một là em vẫn bị chặn oan
  trên đúng những máy đi đường còn lại;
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
| 6b | **Thiếu file SQL: ba mức, đừng doạ nhầm** | **V13–V18** đổi cách ghi lượt trả lời / đóng buổi / dấu bậc 5 → chưa dán là **mất kết quả học thật**. **V19–V23, V25** (`KHO_BAN_CHI_TOC_DO`) chỉ là chỉ mục và hàm đếm sẵn → chưa dán thì web **chậm hơn**, không mất gì. **V24, V26** (`KHO_BAN_DOI_LUAT`): chưa dán thì web giữ luật cũ, cũng không mất gì. Doạ sai một lần là lần sau PG bỏ qua cả lời nhắc thật. |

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

⚠️ Danh sách ở cuối `DATABASE-setup.sql` **dừng ở V12** — đừng dựng kho theo nó, sẽ thiếu V13 → V26.

⚠️ **KHÔNG BAO GIỜ chạy `DATABASE-setup.sql` trên kho đang có dữ liệu thật.** Nó tạo
lại bảng từ đầu, chỉ dùng khi dựng kho hoàn toàn mới.

**Danh sách đủ, file nào đã chạy, mỗi file làm gì: bảng ở `KHO-THAT.md` §8** (có phép thử canh kể đủ từng file).
Dựng kho mới thì chạy đúng thứ tự trong bảng đó, từ trên xuống. Tất cả đều chạy lại được nhiều lần mà không hỏng.

**V12 làm gì:** dồn ba lệnh ghi của một câu trả lời (câu trả lời · bậc mới của từ ·
tiến độ phiên) vào **một hàm chạy trên máy chủ**, để chúng cùng thành công hoặc cùng
không. Kho nào chưa chạy thì trang học sinh **tự dò và quay về cách cũ** — không vỡ gì, chỉ là
mất tính nguyên khối. Chạy xong là tự dùng cách mới, không phải deploy lại.

⚠️ V12 **không** chứa công thức SRS. `applyFirstOfDay()` trong `js/engine3.js` vẫn là
nơi DUY NHẤT tính lịch ôn; hàm SQL chỉ nhận kết quả đã tính và chịu trách nhiệm ghi.

### 6a. TRẦN CHUNG 80 TỪ/NGÀY cho cả ba mục (E3, PG 11/12/2026)
Lời PG nguyên văn: "oke tăng giới hạn chung lên" → chốt **80 từ/ngày** (đổi số: `TRAN_CHUNG_NGAY` trong `engine3.js`, một chỗ).

- Trần mỗi mục `CAP_ON_TAP = 50` **giữ nguyên**; trên đó thêm trần chung `TRAN_CHUNG_NGAY = 80` cho od2 + od1 + today.
- Lấy theo thứ tự **quá hạn lâu nhất trước: od2 → od1 → today**. Phần vượt vào hàng chờ `hoanLai` như cũ (không dời ngày).
  Ví dụ em nợ 50 + 50 + 50: od2 50 · od1 30 · today 0, 70 từ chờ. Xong 80 từ đó là giữ chuỗi (mục rỗng = không có việc).
- **Một hàm cắt duy nhất `catBaMuc(od2, od1, today)`** — `loadDueBuckets` (trang em) và `chiaTuTheoTran` (bảng Tồn đọng
  trang thầy) cùng gọi. Mọi con số khác (xong bắt buộc, chuỗi, nút chính, "≈ N phút", tab Ôn tập) đọc ba mục đã cắt,
  **không nơi nào tự cắt lại**. Gói mang `bk.tranChung` cạnh `bk.cap`.
- `chiaTuTheoTran`: `vao` vẫn là mục hôm nay; `hoanLai` nay gồm phần vượt của **cả ba mục** (trước chỉ mục hôm nay).
- Nút ⚡ Ưu tiên: còn chỗ = min(50 − mục hôm nay, 80 − tổng ba mục).
- Tải lại trang qua đêm (`mucCuaNgayCu`): mục bị trần chung làm rỗng hôm qua **không chặn dấu chuỗi** — mục đã có phiên
  chiếm chỗ bằng số từ đã hỏi (`daTraLoi`) + số từ còn đến hạn (ước lượng, chỉ dùng cho dấu chuỗi).
- Cài đặt **không** có ô cho trần (cả 50 lẫn 80 là hằng số). Phép thử: khối "ĐỀ XUẤT E3" cuối `kiem-thu.js`.

### 6a-2. Bốn lỗi "im lặng" đã sửa 19/08/2026 — đừng làm lại

| Lỗi | Vì sao chết người | Nay |
|---|---|---|
| `fetchAll` trả `[]` khi lỗi mạng | "hỏng" và "em không có từ nào cần ôn" trông **giống hệt nhau**. Web báo "hôm nay không phải ôn", ghi luôn ngày rảnh, không thấy phiên đang dở nên tạo phiên mới đè lên bài cũ | `fetchAllStrict` **ném lỗi**; mọi truy vấn quyết định việc học đều dùng nó |
| `.neq("exercise_kind","game")` | Trong SQL `NULL <> 'game'` **không ra true**, nên mọi dòng lịch sử cũ (cột này rỗng) bị loại mất. Em mở bộ cũ thấy như chưa từng học | `.or("...neq.game,...is.null")` hoặc lọc trong JS |
| Ngày tính theo **giờ máy** | Máy đặt sai múi giờ hoặc em ra nước ngoài là "hôm nay" lệch một ngày so với kho | `ngayVN()` / `dauNgayVN()` — Việt Nam là UTC+7 cố định |
| Ngày rảnh hỏi `totalDue` | `totalDue` là tổng **thô**, có cả từ "quá cũ" đã bị rút khỏi cả ba mục. Em không có việc gì làm mà vẫn đứt chuỗi | Hỏi `coTheLam` (số từ thật sự làm được) và `taiDayDu` |

### 6a-3. "Đã thuộc chắc" = XIN, chờ thầy/cô duyệt (đổi 19/08/2026)

⚠️ **Ba trạng thái, đọc bằng đúng hai hàm trong `engine3.js` — đừng tự đoán:**

| Trạng thái | Cờ | Ý nghĩa |
|---|---|---|
| Học bình thường | cả hai `false` | — |
| **Đang chờ duyệt** | `self_retired = true` | **VẪN PHẢI HỌC** |
| PG đã duyệt cho nghỉ | `is_retired = true`, `self_retired = false` | Thôi học |

```js
laChoDuyet(st)  // self_retired = true
laDaRetire(st)  // is_retired = true VÀ không phải đang chờ duyệt
```

⚠️ **CÁCH GHI LÚC EM XIN: `is_retired = true` VÀ `self_retired = true`.**

Kho có ràng buộc `srs_self_retired_hop_le` (từ V6) **cấm thẳng** trạng thái
`self_retired = true` khi `is_retired = false`. Ghi kiểu đó là kho **từ chối** và em
thấy *"Chưa gửi được — mạng đang chập chờn"* dù mạng vẫn tốt — PG gặp đúng lỗi này
ngày 19/08/2026.

Ghi `is_retired = true` ở đây **không** có nghĩa là từ thôi học: mọi chỗ quyết định
"còn học hay không" đều hỏi `laDaRetire()`, mà hàm đó trả `false` khi `self_retired`
còn `true`. Đây cũng đúng bằng cách dữ liệu **cũ** đang lưu, nên yêu cầu cũ và mới nằm
chung một dạng.

Kho giả trong bộ kiểm thử **mô phỏng đúng ràng buộc này** (`viPhamCheck`), cho cả
`insert` lẫn `update`. Thiếu nó thì lỗi chỉ lộ ra khi học sinh bấm nút.

⚠️ **TUYỆT ĐỐI KHÔNG viết `st.is_retired` để hỏi "từ này thôi học chưa".** Dữ liệu
**cũ** ghi lúc chờ duyệt là `is_retired = true` **+** `self_retired = true`. Hỏi thẳng
`is_retired` là tưởng em đã được duyệt và **loại từ khỏi việc học**, dù PG chưa đồng ý
gì cả. Có test quét toàn bộ ba file canh chuyện này.

**Trong lúc chờ duyệt, từ vẫn:** vào bài tập trong bộ · vào Ôn hôm nay khi đến hạn ·
cập nhật bậc khi em trả lời · bị ép lên bậc 1 khi PG đóng bài giao quá hạn · tính là
**CHƯA XONG** cho hạn nộp của bộ.

**Bản cũ đã bỏ hẳn** (`selfKnownPatch`, `SELF_KNOWN_STAGE`, `SELF_KNOWN_DAYS`): nó đẩy
từ lên bậc 3 + hẹn ôn sau 3 ngày ngay khi em bấm — tức là **học sinh tự sửa lịch ôn của
mình**. Bấm nhầm một cái là từ nhảy từ bậc 0 lên bậc 3 và biến khỏi bài tập, PG không
biết và không lấy lại được bậc cũ. Đừng dựng lại cơ chế thứ hai.

### 6a-3b. Từ "nợ từ bộ trễ hạn" KHÔNG có ngày hẹn thật

Từ mang cờ `auto_qua_han` (máy tự đẩy lên bậc 1 vì bộ được giao đã quá hạn) bị
`loadDueBuckets` kéo vào mục **"Ôn hôm nay" mỗi ngày**, **bất kể** `next_review_date`,
cho tới khi em trả lời hoặc PG cho nghỉ. Có **hai** đường độc lập cùng làm việc đó:
dòng tạm dựng trong `themVao` (đặt ngày = hôm nay) và cờ `_quaHanBoGiao` trong
`bucketOf`.

Nghĩa là **ngày hẹn lưu trong kho vô nghĩa với những từ này** — em chưa từng trả lời
câu nào nên chưa có gì để mà hẹn.

⚠️ Vì thế `overdueBadge` / `overdueMeta` **không được hứa một ngày ở tương lai** cho
chúng. PG bắt được 19/08/2026: các từ "nợ từ bộ trễ hạn" hiện *"🗓 6 ngày nữa ôn"*
trong khi **chính lúc đó** chúng đang nằm trong Ôn hôm nay. Nay hiện
**"🔥 cần học sớm"** và **"chưa trả lời lần nào"**.

(Ngày tương lai đó đến từ nút **"Bỏ qua"** bên trang quản trị — `tdBoQua` đẩy lịch
+7 ngày. Với từ đang nợ thì lệnh đó không có tác dụng gì lên bài ôn, chỉ làm nhãn
nói sai.)

### 6a-3bis. BỎ QUA = TRẢ LỜI SAI, nhưng không bao giờ thành "đã học" (PG chốt 20/08/2026)

| Kết quả | Tính là XONG cho hạn nộp? | Lịch ôn |
|---|---|---|
| Đúng | ✅ | Theo SRS |
| **Sai** | ✅ *(chỉ cần TRẢ LỜI, không cần đúng)* | Theo SRS — gặp lại ngay hôm sau |
| **Bỏ qua** — từ đã học (bậc ≥ 1) | ❌ *(vốn đã xong từ trước)* | **Y như trả lời sai**: tụt 1 bậc, hẹn lại ngay hôm sau, mức nhớ giảm |
| **Bỏ qua** — từ chưa học (bậc 0) hoặc từ **đang nợ** | ❌ | **Không đổi gì cả** |

**Luật một câu:** bỏ qua = trả lời sai, **nhưng bỏ qua không bao giờ được biến một
từ CHƯA HỌC thành ĐÃ HỌC.** Hàm quyết định: `boQuaTinhLaSai(st)` trong `engine3.js`
— đúng một dòng: `(st?.stage || 0) >= 1 && !st?.auto_qua_han`.

**Vì sao cần ngoại lệ đó:** điều kiện tính XONG cho hạn nộp là `stage >= 1` và
không mang cờ `auto_qua_han`. Nếu bỏ qua chạy luật sai như mọi lượt khác thì từ bậc
0 nhảy lên bậc 1 — em bấm **"bỏ qua" hết cả bộ 50 từ trong hai phút** là bộ đó hiện
**đã hoàn thành đúng hạn**. Tìm ra từ dữ liệu thật của em Phong Test: từ `sensible`
chỉ có **đúng một lượt** là `skipped`, `correct_days = 0`, vậy mà bậc = 1.

Hai loại từ chưa được tính là đã học, nên bỏ qua phải không đụng tới:

* **bậc 0** — em chưa từng trả lời từ này lần nào;
* **`auto_qua_han = true`** — máy tự đẩy lên bậc 1 vì bộ giao quá hạn, em vẫn chưa
  trả lời lần nào. Cờ này là thứ **duy nhất** giữ cho từ vẫn tính là chưa xong, mà
  **cả hàm máy chủ V12 lẫn đường lui đều đặt `auto_qua_han = false`** khi ghi bậc.
  Cho lượt bỏ qua đi tiếp xuống đó là xoá cờ = từ thành "đã học xong" ngay lập tức.

⚠️ **CHỖ TINH TẾ NHẤT: hai loại trên PHẢI ghi `is_first_of_day = false`.**

Suất "lượt đầu ngày" của mỗi từ mỗi ngày **chỉ có một** (ràng buộc chống trùng dưới
kho). Nếu lượt bỏ qua chiếm mất suất đó rồi lại không đổi gì, thì lát sau em bấm
**"Làm lượt tiếp (chỉ câu sai/bỏ qua)"** và trả lời **đúng** cũng vô ích: lượt đó bị
tính là lượt 2, không đổi lịch ôn, và từ **vĩnh viễn không vào được lịch**.

Ngược lại, bỏ qua từ **đã học** thì **bắt buộc phải** chiếm suất — không chiếm thì
bấm bỏ qua 5 lần liền là tụt 5 bậc trong một buổi. Cả hai chiều đều có test canh.

Bỏ qua cũng **không** tính vào "từ mới học hôm nay" (mốc 45/60). Bẫy ở đây: dòng bậc
1 do thầy/cô tự tay **"➕ Giao thêm từ"** tạo ra chưa có `last_result_date`, nên lượt
bỏ qua trên dòng đó thoả đúng điều kiện đếm "từ mới" — phải chặn riêng bằng
`laTraLoiThat` trong `recordAttempt`.

⚠️ **Dữ liệu CŨ không tự sửa.** Những từ đã bị đẩy lên bậc 1 do bỏ qua trước ngày
20/08/2026 vẫn đang tính là xong. Chạy `TRA-CUU-MOT-TU.sql` để soi từng từ; muốn dọn
hàng loạt thì phải viết SQL riêng — chưa làm vì PG chưa yêu cầu.

### 6a-3ter. ĐỢT SỬA LỖI TOÀN VẸN 20/08/2026 — bảy nhóm

Một đợt rà từ đầu tới cuối. Tất cả đều là **lỗi thật đã có trong bản đang chạy**,
không phải tính năng mới. Ghi lại ở đây vì mỗi lỗi đều là một cái bẫy dễ tái phạm.

**1. Bộ giao quá hạn và từ đã cho nghỉ**
* `loadReviewBundle` đọc `srs_states` với `.gt("stage", 0)` → engine **mù với mọi
  dòng bậc 0**. Từ PG đã duyệt cho nghỉ khi em còn bậc 0 thì engine không thấy
  dòng đó, tưởng em chưa từng đụng tới, và bộ quá hạn kéo từ vào bài ôn lại — PG
  duyệt bao nhiêu lần cũng vô ích. Nay **tải toàn bộ trạng thái rồi lọc trong JS**
  đúng y điều kiện SQL cũ (kể cả luật NULL).
* Lệnh "ép bậc 1" dùng `upsert(..., { ignoreDuplicates: true })` = *"đã có dòng
  thì thôi"*. Từ em đã lật flashcard (đã có dòng bậc 0) thì màn hình hiện bậc 1
  nhờ dòng tạm trong bộ nhớ, **dưới kho vẫn bậc 0** — tải lại là mất hết.
  Nay tách hai lệnh: THÊM cho từ chưa có dòng, **SỬA** cho dòng bậc 0.
* Máy tự cho nghỉ bỏ sót `!laChoDuyet` → từ em vừa xin nghỉ bị máy **tự duyệt hộ**
  sau 4 tuần. Chỉ giáo viên mới được quyết.

**2. `recover_stage` chưa bao giờ được lưu (lỗi sống từ V8)**
`applyFirstOfDay()` có tính "bậc cần leo lại sau khi tụt tạm", nhưng bảng chép
sang lệnh ghi bỏ quên cột đó **và** hàm V12 trên máy chủ cũng không có nó. Cả
luật hồi phục chạy nửa vời suốt từ đó. Nay có `dungSrsMoi()` làm **một nguồn duy
nhất** cho danh sách cột, và V13 bổ sung cột vào hàm máy chủ.

**3. Trạng thái phiên bị lật ngược**
`advanceSession`, `cancelSession` và hàm V12 đều ghi `status` vô điều kiện. Em mở
hai tab, lượt cũ mang `done = false` về muộn là **lật phiên ĐÃ XONG thành đang
làm dở** → lượt đó không được tính, chuỗi ngày học đứt dù em đã học đủ.
Nay: chỉ tiến không lùi, `completed`/`abandoned` là trạng thái **cuối**.

**4. Lỗi mạng biến thành "dữ liệu rỗng"** — cùng một khuôn ở chín chỗ
`sessionResults` → *"0 đúng · 0 sai"* ngay sau khi em làm xong 30 câu ·
`getDailyStatus`/`getModeStatuses` → *"không có bài dở"* rồi tạo phiên mới **đè
lên** bài em đang làm · `loadConfig` → **ghi nhớ bản mặc định** như cấu hình thật ·
`napCauHoiChoTu` → cả buổi lặng lẽ đổi sang câu tự sinh · ảnh chụp mục ôn → từ
nhảy mục giữa buổi. Nay tất cả đọc **nghiêm** và có băng cảnh báo + nút Thử lại.

**5. Nội dung câu hỏi**
* Đề điền từ dùng `sentence.replace(answer, "______")`. Không khớp (khác hoa
  thường, hoặc câu dùng dạng chia khác) là **đề hiện nguyên câu kèm đáp án**.
  Nay `cheChoTrong()` che theo ranh giới từ và **từ chối câu nào che xong vẫn lộ**.
* Bộ phương án có thể **trùng nhau** khi PG có cùng một từ ở hai bộ. Nay
  `dungBoPhuongAn()` lọc trùng, bỏ phương án rỗng, bỏ câu không đủ hai lựa chọn.
* Từ không dựng nổi câu nào **biến mất** mà mục vẫn tính là XONG. Nay ghi vào
  phiên, mục giữ trạng thái **chưa xong**, và chuông quản trị liệt kê từ trống nghĩa.

**6. Nối từ**
`leftover` (nghĩa trùng vế phải) bị **vứt đi** → từ biến khỏi bài vĩnh viễn.
`submitMatchingGroup` chỉ cần lưu được **một** từ là cho đi tiếp → 4 từ còn lại
mất trắng. Nay xếp nhiều vòng, liệt kê phần không xếp được, và chỉ sang câu khi
đã lưu đủ; từ nào đã lưu thì nhớ để lần bấm sau không ghi trùng.

**7. Báo thành công giả**
`saveEditWord` **xoá sạch nghĩa rồi mới chèn lại** — hỏng giữa chừng là từ đó
trắng nội dung; và vì `questions.sense_id` có luật `on delete set null`, mỗi lần
PG sửa một dấu phẩy là **toàn bộ câu hỏi của từ đó mất liên kết nghĩa**. Nay sửa
tại chỗ, giữ nguyên id, bước xoá để **cuối cùng**. Cùng nhóm: flashcard, "học lại
từ", lưu tham số SRS, `bankSave`, `ensureStates`, nhân bản bộ (mất `sense_id`).

⚠️ **Bài học chung, quan trọng hơn từng lỗi:** phần lớn số lỗi trên **không phải
tính sai**, mà là **một lượt đọc/ghi hỏng được đọc thành một câu khẳng định về
việc học của em**. Khi thêm bất kỳ truy vấn nào, tự hỏi: *nếu lượt này hỏng, câu
web nói với em/PG có còn đúng không?*

### 6a-3ter-2. NHẬP HÀNG LOẠT PHẢI TIẾP TỤC ĐƯỢC SAU LỖI (23/08/2026)

**Chuyện thật đã xảy ra:** PG dán 150 từ vào "Nhập hàng loạt", bấm Nhập, mạng rớt
giữa chừng. 40 từ đã vào kho. Web chỉ báo "Lỗi khi nhập" — PG không biết 40 từ nào
đã vào; bấm Nhập lại thì kho từ chối vì trùng, nên **không thêm được từ nào nữa** và
phải ngồi xoá tay 40 dòng khỏi ô dán. Tắt trình duyệt là mất sạch dấu vết.

Bốn thứ đã sửa (`insertWordsBatch` · `bulkImport` · `bankSave` trong `admin.html`):

1. **Ghi theo LÔ trọn vẹn.** `nhapTuTheoLo` chia 40 từ một lô và mỗi lô ghi đủ cả ba
   tầng (từ → nghĩa → đồng nghĩa) rồi mới sang lô sau. Bản cũ ghi HẾT từ rồi mới ghi
   nghĩa, nên hỏng ở tầng nghĩa là cả trăm từ nằm trong kho mà **trắng nội dung** —
   em mở bộ ra thấy từ không có nghĩa nào.
2. **Soi kho trước khi ghi, chỉ ghi phần thiếu.** `docNoiDungBo` đọc sẵn từ/nghĩa/đồng
   nghĩa đang có; `docCauDaCo` đọc sẵn câu đang có. Dán y hệt lần thứ hai ghi **0 dòng**.
   Nhờ vậy "thử lại" không còn đụng ràng buộc chống trùng, và từ đã vào kho mà thiếu
   nghĩa thì lần sau **vá được**.
3. **Sổ ghi dở** (`soDoc`/`soLuu`, `localStorage`). Nhớ đã dán gì, bộ nào, lô nào xong.
   Tải lại trang vẫn còn: băng "📌 Lần nhập lúc 14:32 còn dở — 40/150 từ đã vào kho"
   kèm ba nút **Nhập tiếp phần thiếu · Đối chiếu với kho · Bỏ sổ này**. Đối chiếu
   **đọc lại từ kho**, không tin con số trong sổ.
4. **Báo từng dòng.** `veBaoCaoNhap` liệt kê mỗi từ một dòng: ✔ đã lưu · ✔ thêm vào từ
   đã có · • kho đã có đủ · ✖ chưa lưu. Bên Kho câu hỏi thì đánh dấu ✔ **ngay trên dòng**
   vừa lưu (`data-bkdone`) để lần bấm sau không gửi lại.

⚠️ **Ô dán KHÔNG được xoá khi còn dang dở** — kể cả khi phần TỪ đã lưu xong mà phần
CÂU hỏng. Bản cũ xoá vô điều kiện nên PG mất trắng công soạn câu mà tưởng đã xong.

⚠️ **`bankSave` phải soi lại kho ngay lúc lưu, đừng tin `bankWords`.** `bankWords` là
ảnh chụp lúc mở bộ. Lưu hỏng nửa chừng rồi bấm Lưu lại thì ảnh đó chưa có 50 câu vừa
vào kho → web chèn chúng thêm lần nữa → **em gặp đúng một câu hai lần trong một buổi**.

⚠️ **Mọi lượt ghi sổ phải bọc `try/catch`.** Trình duyệt ở chế độ ẩn danh ném lỗi ngay
tại dòng lưu sổ; để lỗi đó thoát ra là cả mẻ nhập chết vì một cuốn sổ phụ.

⚠️ **Bấm "Nhập tiếp" thì KHÔNG hỏi lại "có từ bị trùng".** Lần dừng giữa chừng vừa rồi
đã đẩy 40 từ vào kho nên lần bấm tiếp nào cũng dính cảnh báo trùng — hỏi mỗi lần chỉ tổ
dạy PG bấm bừa qua cảnh báo, rồi lần trùng thật cũng bấm bừa nốt.

### 6a-3ter-3. ĐỢT DỌN CODE CHẾT 24/08/2026

Code chết không làm web chạy sai — nó làm **người đọc tin nhầm**. Đã xoá:

| Xoá gì | Vì sao |
|---|---|
| `khoangCachChu` · `gapGanDung` · `hoiGanDung` | ba mảnh của hộp "ý em là …?" — PG bỏ 21/08 |
| `getDailyStatus` | không nơi nào trong web gọi; `reviewBucketStatus` đã lo việc đó |
| `_thieuV13` / `thieuV13()` | cờ không ai đọc — trang quản trị tự hỏi máy chủ bằng `rpc("phien_ban_ghi_luot")` |
| `dnGoiYChac` · `WORD_HEAD_P` | khai báo rồi bỏ quên |
| `newWordsToday` | mốc "50 từ mới hôm nay" đã gộp về mốc tuần 45/60 |
| 68 luật CSS | class không trang nào dùng (`.rv-tab*`, `.navcard*`, `.subtabs`, `.streak-ring`…) |
| `V6-MIGRATION-A/B/C.sql` | đã gộp trọn vào `CHAY-TAT-CA-V6.sql` — giữ cả hai là hai đường chạy cho một việc |

⚠️ **Nay có phép thử canh**: mọi hàm / hằng / class CSS khai báo mà **không ai gọi**
đều báo đỏ. Viết một hàm rồi quên gắn vào đâu là biết ngay trong lần chạy đó, chứ
không nằm lại nhiều tháng.

### 6a-3quater. V13 — chạy khi nào, kiểm tra thế nào

`V13-MIGRATION-TOAN-VEN-HOC-TAP.sql` gồm **ba phần**, chạy độc lập được:

| Phần | Làm gì | Bắt buộc? |
|---|---|---|
| **A** | Nâng hàm `ghi_luot_tra_loi` (thêm `recover_stage`, trạng thái phiên một chiều) + `phien_ban_ghi_luot()` | **Có** |
| **B** | XEM THỬ dữ liệu cũ bị sai — **chỉ đọc** | Nên |
| **C** | SỬA dữ liệu cũ | Sau khi xem B |

**Chạy PHẦN A TRƯỚC khi đưa bản web mới lên.** Chạy sau cũng không hỏng: web tự
dò (`"v": 13` trong kết quả trả về), thấy hàm cũ thì **vá riêng cột thiếu rồi lùi
về cách ghi ba bước**, và chuông quản trị hiện lời nhắc.

Kiểm tra đã chạy chưa — dán vào SQL Editor:

```sql
select phien_ban_ghi_luot();   -- phải ra 13
```

PHẦN C chỉ sửa ba nhóm **suy ra được chắc chắn** từ lịch sử (từ chỉ có lượt bỏ
qua · mốc leo lại bậc bị mất · phiên đã làm hết câu mà ghi là đang dở). Hai nhóm
còn lại chỉ **liệt kê ra**, không tự sửa — PG tự nhìn rồi quyết. Không xoá một
dòng lịch sử trả lời nào; chạy lại lần hai sửa 0 dòng.

`npm run test:sql` dựng một PostgreSQL tạm ngay trên máy, chạy **toàn bộ 16 file
migration** rồi chạy V13 và soi kết quả — nên V13 được kiểm tra thật trước khi PG
dán vào Supabase.

### 6a-3quinquies. V14 — chạy sau V13, KHÔNG đụng lại V13

`V14-MIGRATION-GHI-CHAC-CHAN.sql`. Dán **cả file** vào SQL Editor rồi Run. Chạy
lại lần hai sửa 0 dòng. **Không sửa dữ liệu cũ của học sinh** — chỉ vá luật ghi
cho những lượt học sắp tới.

| V14 sửa gì | Chuyện thật nó ngăn |
|---|---|
| Bản web cũ không xoá mất "mốc leo lại bậc" | Máy em mở web từ hôm qua chưa tải lại trang: mỗi lượt trả lời đầu ngày xoá đúng một mốc mà V13 vừa dọn |
| "Xong buổi" do **máy chủ tự đếm** số câu đã ghi | Vài lượt ghi hụt giữa buổi vẫn đóng phiên là xong → em nhận lời chúc mừng, chuỗi được cộng, mà từ chưa vào sổ |
| Mã lượt chống ghi trùng (`idem_key`) | Em bấm lại vì mạng treo → hai dòng trả lời cho một lần bấm → độ chính xác buổi sai |
| `lay_hoac_tao_phien_on()` | Hai tab cùng mở một buổi ôn → kết quả bị chia đôi, không buổi nào đủ để tính "xong hôm nay" |
| `luu_tu_va_nghia()` | PG sửa một từ, rớt mạng giữa chừng → từ mang tên mới mà đồng nghĩa đã bị xoá và chưa ghi lại |

```sql
select phien_ban_ghi_luot();   -- sau V14 phải ra 14
```

⚠️ **V14 xoá bản 9 tham số của hàm ghi (V13).** Postgres cho hai hàm cùng tên
khác số tham số cùng tồn tại; để cả hai thì lời gọi kiểu cũ vẫn rơi vào hàm V13 và
bản vá không có tác dụng với đúng những máy cần nó nhất.

⚠️ **Chưa chạy V14 thì web vẫn chạy bình thường**, chỉ là chưa chống được trùng.
Web tự dò và lùi về cách ghi cũ đúng một lần (xem `_coCotMaLuot`, `_coHamLuuTu`).

⚠️ Một chỗ trong V14 **có thể không chạy được, và đó là bình thường**: chỉ mục
chống trùng buổi ôn. Nếu kho đang có buổi ôn trùng từ trước thì nó in lời nhắc rồi
để phần còn lại chạy tiếp. Cuối file V14 có câu lệnh **chỉ đọc** để xem là những
buổi nào.

### 6a-3sexies. V15 — BUỔI HỌC ĐÓNG ĐÚNG LÚC, HAI TAB MỘT BUỔI

`V15-MIGRATION-PHIEN-HOC-CHINH-XAC.sql`. **Đã chạy xong** — không sửa, không chạy lại.
V13 và V14 cũng vậy.

**Trước khi chạy:** dán `KIEM-TRA-TRUOC-SAU-V15.sql` (chỉ đọc, không sửa gì) để
xem kho có buổi ôn trùng hay dòng trả lời trùng không.

| V15 sửa gì | Chuyện thật nó ngăn |
|---|---|
| Đếm "buổi xong chưa" theo **Ô CÂU** (`item_index`) | Bài ôn sinh hai câu tự sinh cho cùng một từ — V14 gộp thành một, em làm đủ mà buổi **không đóng**, chuỗi ngày học đứt |
| | Một câu **nối từ** ghi 5 từ — V14 đếm thành 5, buổi đóng khi em mới làm câu thứ hai |
| Ô nối từ chỉ xong khi **đủ mọi từ** trong nhóm | Sang câu sau lúc kho mới nhận 2/5 từ là ba từ kia mất trắng |
| Lấy-hoặc-tạo buổi ôn bằng **khoá tư vấn** | Hai tab thành hai buổi, kết quả chia đôi, không buổi nào đủ để tính "xong hôm nay" |
| Cột `sense_id` trên bảng trả lời | Để dành cho luật xoay vòng nghĩa (lần 2) — V15 chỉ lưu, chưa dùng |

⚠️ **Web không được tự đặt "buổi đã xong".** Bản cũ đọc `!!tienDoPhien` — chỉ là
"có gửi kèm tiến độ không", không phải "kho có nhận không" — rồi tự đặt
`status = "completed"`. Nay lấy `current_index` và `status` **từ máy chủ trả về**.

⚠️ **GIỮ hàm ghi V14, không xoá.** Máy nào còn bản web cũ trong bộ nhớ đệm vẫn gọi
nó; xoá đi là em không làm bài được cho tới khi tải lại trang. Buổi nào do bản cũ
tạo (không có `item_index`) thì V15 **dùng lại cách đếm cũ cho riêng buổi đó** —
hai cách đếm không bao giờ trộn trong cùng một buổi.

⚠️ **Chỉ mục `uq_attempt_o_cau` có thể không tạo được, và đó là bình thường** —
khi kho đang có dòng trùng từ trước. V15 in lời nhắc rồi chạy tiếp; `KIEM-TRA-TRUOC-SAU-V15.sql`
liệt kê ra là những dòng nào.

### 6a-3sexies-2. FILE SOI CHẾT ĐỨNG KHI DÁN TRƯỚC V15 (sửa 25/08/2026)

**Hai lỗi trong một lần dán.**

**Lỗi hiển thị (vì sao PG chỉ thấy một mục):** Supabase SQL Editor **chỉ hiện kết
quả của câu lệnh CUỐI CÙNG**. File cũ có 7 câu lệnh `select` riêng, nên PG chỉ nhìn
được mục 7 — sáu mục kia vẫn chạy nhưng bị giấu. Đây là lý do PG báo "tất cả các
mục đều null": cái duy nhất hiện ra là mục 7, mà mục 7 khi chưa chạy V15 chỉ có một
dòng "CHƯA CHẠY V15". Nay cả file gom hết vào MỘT bảng tạm `soi_v15` rồi in một lần
ở cuối — không mục nào bị mất. Bài học chung: **file soi nhiều mục phải gộp về một
bảng, đừng để mỗi mục một `select`.**

**Lỗi chết đứng:** PG dán file lúc kho còn ở V14 và nhận:

```
ERROR: 42703: column a.item_index does not exist
```

File tự nhận là "chạy được TRƯỚC và SAU khi chạy V15", nhưng ba mục của nó đi đọc
những thứ **chỉ có sau khi chạy V15**: cột `item_index` (mục 4 và 6) và hàm
`phien_con_thieu` (mục 7).

⚠️ **Postgres báo lỗi ngay lúc ĐỌC câu lệnh, không đợi tới lúc chạy.** Chỉ cần viết
thẳng tên một cột chưa có là **cả file chết từ đó trở đi** — mọi mục phía sau không
chạy nữa. Đây là cái bẫy chung cho mọi file "soi trước khi vá".

Cách vá:

| Chỗ | Cách vá |
|---|---|
| Đọc cột có thể chưa có | `to_jsonb(a)->>'item_index'` thay cho `a.item_index`. Đọc qua jsonb thì cột chưa có chỉ ra null, không lỗi. |
| Gọi hàm có thể chưa có | Gói trong `do $$ ... $$` có `to_regprocedure('phien_con_thieu(uuid)')`; chưa có thì in dòng nhắc **CHƯA CHẠY V15**, có rồi mới `execute` câu thật. Kết quả đổ vào bảng tạm rồi `select` ra. |

Và mục 4 không chỉ cần **chạy được** trước V15 — nó phải **trả lời được**. Nay nó
tự suy lại số thứ tự ô y hệt cách PHẦN 2 của V15 sẽ suy (đọc từ mã lượt, rồi tới từ
chỉ xuất hiện một lần trong buổi), nên PG biết **trước** khi chạy V15 rằng chỉ mục
chống trùng có tạo được hay không. Đó mới là lý do tồn tại của file soi.

⚠️ **Vì sao phép thử cũ không bắt được:** nó chỉ chạy file soi **sau** khi V15 đã
chạy — lúc ấy cột và hàm đều có sẵn. Nay chạy ở **cả hai thời điểm**, và có thêm hai
mục chặn kiểu sửa lười (xoá mục 4 đi cho hết lỗi; để nhánh canh gác luôn báo "chưa
có hàm" nên mục 7 im lặng vĩnh viễn).

### 6a-3nonies. RỚT SÓNG VÀI GIÂY THÌ TỰ GỬI LẠI (PG chốt 25/08/2026)

Em làm bài trên điện thoại, đi qua thang máy hay hầm gửi xe, sóng mất đúng 2-3 giây
ngay lúc bấm đáp án. Trước đây em nhận ngay một dòng đỏ và phải tự bấm lại.

`guiLaiNeuRotMang()` tự gửi lại **3 lần** (0,4s → 1,2s → 3s, tổng ~4,6 giây), có băng
nhắc *"Mạng chập chờn — đang gửi lại…"*. Hết lượt thì báo cho em biết.

⚠️ **Ba ràng buộc, thiếu một là hỏng dữ liệu thật:**

| Luật | Vì sao |
|---|---|
| CHỈ gửi lại khi câu đó có **số biên nhận** (`idem_key` của V14) | Kho từ chối biên nhận trùng nên gửi mấy lần cũng chỉ vào đúng một lần. Không biên nhận mà gửi lại là **đẻ ra hai dòng trả lời** cho cùng một câu |
| CHỈ gửi lại với lỗi **dạng mạng** — nhận ra bằng: nó **không có mã lỗi** | Có mã = kho đã nhận được và đang từ chối có lý do. Gửi lại chỉ tổ giấu lỗi thật sau mấy giây chờ rồi vẫn hỏng y hệt |
| Số lần **chặn cứng bằng chính vòng lặp** (`lan <= soLan`) | Viết `for(;;)` rồi trông vào điều kiện bên trong để thoát: sai một chút là em kẹt vòng lặp vô tận, màn hình đứng im. Đã đo thật: bản đầu bị bẻ là **treo cả bộ phép thử** thay vì đỏ gọn |

Ba lệnh được bọc: hàm ghi V15 (khi có `p_idem`), chèn dòng trả lời (khi có biên
nhận), và ghi bậc (`upsert` theo một khoá nên chạy mấy lần cũng ra cùng kết quả).

⚠️ **Ba cái bẫy trong chính phép thử, đã dính cả ba:**
- Phép thử không được ngủ đếm giờ → hạ `_choGuiLai` về `[0,0,0]` rồi chờ đúng lời hứa
  của hàm.
- Giả lập rớt mạng phải **NÉM THẬT** (`Promise.reject`). Kiểu thenable
  `.then(res, res)` của mấy phép thử cũ đưa lỗi vào nhánh **thành công** — dùng ở đây
  là phép thử tự lừa mình (đã dính: hai mục xanh giả).
- Lỗi đem thử chốt "có mã lỗi" phải **vừa có mã vừa có chữ trông giống lỗi mạng**
  (vd `57014 canceling statement due to statement timeout`). Dùng `duplicate key` thì
  chữ đó vốn đã không khớp mẫu lỗi mạng → bỏ hẳn chốt mà phép thử vẫn xanh.

⚠️ **KHÔNG làm offline đầy đủ** (PG chốt 25/08/2026). Offline không xoá lỗi mạng, nó
**dời lỗi sang muộn hơn**, lúc không ai ngồi đó. Ba chỗ vướng nặng: bộ não SRS nằm
ở kho nên offline là **hai bộ não** sẽ nói khác nhau; *"câu đầu tiên trong ngày"* do
chính kho canh nên hai máy offline đều tưởng mình là đầu; và nhập hàng loạt bên
thầy/cô lúc offline rất dễ nhân đôi hoặc ghi vào bộ đã bị xoá.

### 6a-3decies. V16 — MỘT HOẠT ĐỘNG CHỈ CÓ MỘT PHIÊN ĐANG CHẠY (25/08/2026)

`V16-MIGRATION-TOAN-VEN-PHIEN-VA-NOI-DUNG.sql`. **Đã chạy 26/08/2026.**
**Không còn file SQL nào phải chạy.** `select phien_ban_ghi_luot();` → 16.

⚠️ **Repo có file V16 KHÔNG có nghĩa kho đã chạy V16.** Hỏi kho bằng
`select phien_ban_ghi_luot();` — ra 16 mới là đã chạy.

| V16 sửa gì | Chuyện thật nó ngăn |
|---|---|
| Cả **ba loại** phiên (ôn · bài tập · flashcard) đi qua một hàm lấy-hoặc-tạo có khoá | Trước đây chỉ buổi ôn đi qua hàm; bài tập và flashcard ĐỌC xem có phiên dở không rồi mới CHÈN. Hai tab cùng đọc thấy "chưa có" là cùng chèn → em làm bài ở tab này, tab kia đếm sang phiên khác, kết quả chia đôi |
| Hàm chỉ trả về phiên **đang chạy** | Hàm V15 tìm phiên mà KHÔNG hỏi trạng thái, nên trả về cả buổi ĐÃ XONG — em bị ném vào giữa một lượt đã hoàn thành, làm lại từ chỗ cũ, lượt đó không tính vào đâu |
| Không hỏi `round_no` lúc tìm | Luật thật là "mỗi hoạt động một phiên đang chạy", không phải "mỗi lượt một phiên". Một tab đọc kịp số lượt mới là V15 đẻ phiên thứ hai trong khi lượt 1 còn dở |
| `cap_nhat_tien_do_phien_v16`: chỉ số chỉ TIẾN, phiên đã đóng không nhận lệnh, `state` được TRỘN | Tab cũ gửi lệnh muộn kéo em về thẻ cũ; và `saveFlashcardState` ghi `status` lấy từ bản trong máy nên một buổi ĐÃ XONG bị lật về "đang làm dở" — chuỗi ngày học đứt dù em đã học đủ |
| Khoá "đang mở" ở giao diện (`moMotLan`) | Bấm hai nhát liền tay là hai lời gọi cùng chạy. Khoá dưới kho chặn được hai PHIÊN nhưng vẫn tốn hai vòng mạng và vẽ chồng màn hình |

⚠️ **NGÀY là tuỳ chọn, và điều đó có chủ ý.** Buổi ÔN bó theo ngày (danh sách ôn
đổi mỗi ngày, buổi dở của hôm qua không được làm tiếp). Lượt BÀI TẬP và FLASHCARD
thì KHÔNG — lượt đang dở không tự huỷ qua đêm. Truyền nhầm ngày cho hai loại sau
là mỗi sáng lại đẻ phiên mới, bỏ rơi bài em đang làm dở.

⚠️ **Khoá giao diện PHẢI mở lại trong `finally`.** Quên là em bấm hỏng một lần rồi
KẸT LUÔN, không vào học được cho tới khi tải lại trang — nặng hơn chính lỗi nó sửa.
Có phép thử canh riêng chuyện này.

⚠️ **Mọi nút phải gọi ba CỬA có khoá** (`moMucOn` · `moBaiTap` · `moTheGhiNho`),
không gọi thẳng `startReviewUI` / `startMode` / `openFlashcard`. Hàm bên trong giữ
nguyên tên cũ để các phép thử canh luật vẫn soi đúng chỗ.

⚠️ **V16 TỰ DỪNG nếu kho chưa có V15**, không cài nửa chừng. Thứ tự phải chạy:
V13 → V14 → V15 → V16.

⚠️ **Một cái bẫy đã dính khi viết phép thử V16:** KT19 tạo phiên V16 trước rồi mới
hỏi hàm V15. Lúc đó có hai dòng cùng khoá, mà hai dòng sinh trong CÙNG một giao dịch
thì `created_at` giống hệt nhau — hàm rơi vào phân xử bằng mã UUID ngẫu nhiên, phép
thử xanh/đỏ luân phiên. Đúng cái bẫy "đừng dựa vào thứ tự UUID" mà V16 sinh ra để
chặn. Sửa bằng cách hỏi V15 TRƯỚC, lúc kho mới có một dòng.

### 6a-3undecies. PHIÊN LẪN LỘN VÀ PHIÊN QUA ĐÊM (V16 đợt 3, 25/08/2026)

**1. Buổi có cả dòng cũ lẫn dòng mới thì không bao giờ đóng.**

Em bắt đầu buổi ôn trên điện thoại — máy đó còn giữ bản web CŨ trong bộ nhớ đệm nên
mỗi câu ghi xuống **không có số thứ tự ô**. Chiều em mở máy tính, bản MỚI, những câu
sau ghi **có** số thứ tự ô.

Hàm `phien_con_thieu` của V15 hỏi *"buổi này có dòng nào mang số thứ tự ô không?"* —
thấy **một** dòng là chuyển hẳn sang cách đếm mới và **bỏ qua toàn bộ dòng cũ**. Kho
thấy thiếu gần hết các ô → buổi không bao giờ đóng, chuỗi ngày học đứt, mục ôn vẫn đỏ.

V16 thay hàm đó: một ô xong khi **có dòng đúng số thứ tự ô ấy**, HOẶC **có dòng cũ cho
chính từ ấy** trong cùng buổi.

⚠️ Nhánh thứ hai **lỏng hơn** — một từ ở hai ô thì một dòng cũ tính cho cả hai. Đó
đúng là cách đếm của V14, và ở đây **thà lỏng còn hơn chặt**: chặt thì em làm xong mà
buổi kẹt vĩnh viễn, lỗi nặng hơn hẳn. Chỉ áp cho từ **thật sự có dòng cũ**.

⚠️ `phien_con_thieu` do V15 tạo, V16 thay bằng `create or replace`. **Nghĩa là file V15
không còn tả đúng thứ đang chạy dưới kho.** File soi V16 in ra phiên bản đang chạy thật.

**2. Bài tập qua đêm không được tính vào ngày cũ.**

Em làm bài tập tối qua, còn dở, đi ngủ. Sáng nay mở lại làm nốt. Lượt dở **không tự
huỷ** qua đêm (chủ ý của PG) — nhưng nếu phiên vẫn mang ngày **hôm qua** thì lượt em
vừa làm xong sáng nay không được tính vào hôm nay: em còn nguyên 3 lượt của hôm nay,
thành **4 lượt thật**.

Bản cũ có kéo ngày về hôm nay, nhưng đặt **bên trong nhánh ghi ảnh chụp mục ôn** — nên
phiên qua đêm mà không kèm ảnh chụp thì giữ nguyên ngày cũ, đúng cảnh hay gặp nhất.
Nay kéo ngày **luôn luôn**.

**3. Một phép thử rỗng đã dính ở đợt này.** Bản đầu của KT25 chỉ xoá dòng cuối rồi hỏi
*"xong chưa"* — xoá xong thì buổi không còn dòng nào mang số thứ tự ô nữa nên nó rơi về
đường "cũ hoàn toàn", chẳng chạm vào đoạn code cần thử. Nay phép thử **soi danh sách ô
còn thiếu**, dựng ba ô: ô 0 dòng cũ · ô 1 dòng mới · ô 2 chưa làm. Bỏ phần vá thì ô 0
bị kể là thiếu; vá quá tay thì ô 2 không bị kể.

### 6a-3septies. PHÉP THỬ SQL TỪNG RỖNG SUỐT TỪ V13 (sửa 24/08/2026)

Các file `kiem-thu-sql*.sql` báo hỏng bằng `raise notice 'HỎNG ...'`. Postgres đưa
notice ra **luồng lỗi (stderr)**, còn `execFileSync` chỉ trả về **luồng ra (stdout)**.
Nên phép kiểm `/HỎNG/` **chưa bao giờ nhìn thấy một lời báo hỏng nào**.

Đo thật: bẻ `phien_con_thieu` cho nó luôn trả "buổi đã xong" mà bộ SQL vẫn **32/32 đạt**.

Nay có `psqlCaHai()` gộp cả hai luồng rồi mới đem đi soi. Sau khi sửa, các phép thử
V13/V14 vẫn xanh — chúng vốn đúng, chỉ là chưa từng được chấm.

⚠️ **Và gọi hàm hai lần TUẦN TỰ không đo được chuyện hai tab.** Lời gọi thứ hai
đọc thấy dòng lời gọi thứ nhất vừa ghi, nên không cần khoá nào cũng xanh. Phép thử
thật dùng **hai tiến trình psql chạy cùng lúc**: tiến trình A giữ giao dịch mở một
giây để B rơi trọn vào cửa sổ đó.

### 6a-3octies. LẦN 2 — NGHĨA · NỐI TỪ · ADMIN · ĐỌC PHÂN TRANG (25/08/2026)

Năm mảng, mỗi mảng một chuyện thật với em hoặc với PG.

**1. Xoay vòng nghĩa (§4.5c).** Bài ôn chỉ hỏi 1 nghĩa/từ mỗi lần, mà trước đây
BỐC NGẪU NHIÊN — nên "attack" có thể bị hỏi mãi nghĩa danh từ, nghĩa động từ hàng
tuần không gặp. Nay `chonNghiaXoayVong()` chọn XÁC ĐỊNH theo lịch sử: nghĩa lâu
chưa hỏi nhất ra trước, nghĩa chưa gặp lần nào ưu tiên tuyệt đối.
⚠️ **(n.)/(v.) cùng lõi tính là MỘT nhóm** — "collapse (n.) sự sụp đổ" và
"collapse (v.) sụp đổ" không phải hai nghĩa (xem §4.5c), gộp lại để khỏi bắt em
học đi học lại. Lịch sử đọc từ `question_attempts.sense_id` (chỉ có sau V15);
`docLichSuOn()` tự lùi khi kho chưa có cột đó.

**2. Câu nối từ.** `buildMatchingItems` bỏ shuffle — XÁC ĐỊNH, để `question_order`
tái dựng được đúng `item_index` của V15 và phép thử đo được. Bàn nối vẫn trộn lúc
VẼ nên em không thấy hai cột thẳng hàng.
⚠️ **Hai nghĩa của CÙNG một từ không vào chung một nhóm nữa.** Lý do: khi ghi,
`submitMatchingGroup` gộp theo `word_id`, nên nghĩa thứ hai không được chấm riêng —
kết quả nối của nó rơi vào hư không. Thêm chặn trùng NHÃN (hai dòng hiện chữ y hệt
thì em không biết đang nối cái nào).

**3. Xoá nghĩa đang có câu hỏi.** `questions.sense_id` có `on delete set null`:
xoá nghĩa là câu âm thầm tuột về "không thuộc nghĩa nào", vẫn được hỏi nhưng gợi ý
sai nghĩa — **em trả lời đúng theo câu vẫn bị chấm sai**. Bản cũ xoá rồi mới báo
"N câu mất liên kết", lúc đó hết đường lùi. Nay `hoiTruocKhiXoaNghia()` hỏi TRƯỚC
với ba đường: chuyển câu sang nghĩa còn lại · tắt các câu đó · quay lại không xoá.
⚠️ Đóng hộp (Esc, bấm ra ngoài) = **quay lại**, không phải đồng ý.
⚠️ Xử lý câu TRƯỚC KHI xoá nghĩa — xoá trước là không còn tra được câu nào của
nghĩa nào nữa.
Hộp nhiều đường dùng `choiceBox()` mới trong `common.js`; nó **không bắt phím
Enter** vì ở đây không có đường nào là "mặc định đúng".

**4. Không báo thành công giả.** `bulkSetGroup`, `bulkPublish`, `bankBulkActive`,
`doBulkSchedule` đều `await` lệnh ghi mà **không hứng `.error`** rồi báo "đã xong".
Kho chối là PG tưởng xong, đóng máy — mà bộ vẫn nằm nguyên nhóm cũ, câu vẫn tắt,
từ chưa được hẹn ôn. Nay cả bốn kiểm lỗi, báo rõ việc gì chưa xong, và **không xoá
lựa chọn** để PG còn biết cái nào phải làm lại.

**5. Đọc phân trang.** Ba chỗ còn nhồi cả danh sách mã vào một URL:

| Chỗ | Hậu quả thật |
|---|---|
| `loadReviewBundle` `.in("set_id", setIds)` | Em được giao hàng trăm bộ → **trang chủ không mở được** |
| `sessionWrongWords` | Buổi quá hạn dồn 100 từ, sai gần hết → màn "xem lại từ sai" trắng trơn |
| `activitySeries` | Lớp đông → biểu đồ cả lớp trống |

Nay đều qua `docTheoLo`/`chiaLo`. Riêng biểu đồ còn **gộp cờ đọc-đủ** của mọi lô:
một lô hụt là cả biểu đồ coi như chưa đủ, không được vẽ như thật.

### THỨ TỰ LÀM VIỆC (đúng thứ tự này, đừng đảo)

0. Chạy `KIEM-TRA-TRUOC-SAU-V15.sql` — **chỉ đọc**, soi kho trước khi động vào.
1. Chạy `V15-MIGRATION-PHIEN-HOC-CHINH-XAC.sql` — **đã chạy xong**.
2. Chạy lại `select phien_ban_ghi_luot();` → ra **16** (V16 đã chạy 26/08/2026).
3. **Rồi mới** deploy bản web mới (kéo thư mục `vocab-app/` từ máy PG lên).

(Các bước dưới đây đã làm xong từ trước, giữ lại để tra lịch sử.)

1. Chạy file soi sau V13 — **chỉ đọc**, xem V13 có sửa oan dòng nào không.
   (`KIEM-TRA-SAU-V13.sql`, đã xoá 26/08/2026 vì V13 chạy xong từ lâu; lấy lại trong lịch sử git nếu cần.)
2. PG **tự xem** danh sách đó rồi quyết định (máy không tự sửa nhóm nào).
3. Chạy `V14-MIGRATION-GHI-CHAC-CHAN.sql` — dán cả file, Run.
4. Chạy lại `select phien_ban_ghi_luot();` → phải ra **14**.
5. **Rồi mới** deploy bản web mới (kéo thư mục `vocab-app/` từ máy PG lên).

Deploy là **bước riêng**, không gộp vào bước nào ở trên.

### Chạy tự động trên GitHub (`.github/workflows/kiem-thu.yml`)

Mỗi lần đẩy code lên là ba bộ logic · SQL · trình duyệt tự chạy (bộ sao lưu chỉ chạy trong `npm test`). **Cố tình không có đường bỏ
qua**: `REQUIRE_SQL=1` và `REQUIRE_BROWSER=1` bắt hai bộ nặng phải BÁO HỎNG nếu
Postgres hoặc Chromium không khởi động được — nếu không, một ngày nào đó chúng
lặng lẽ tự bỏ qua và mọi lần chạy đều xanh trong khi chẳng kiểm tra gì.

Có thêm một bước canh **số cache trong `service-worker.js` phải TĂNG** so với
nhánh chính. Quên tăng là các em mở web vẫn thấy bản CŨ, và mọi thứ vừa sửa coi
như chưa sửa.

### 6a-3c-bis. Nhãn dài + lưới cột cố định = TRÀN sang cột bên cạnh

`.word-row` là lưới **4 cột với bề rộng CỐ ĐỊNH**, và `.badge` có `white-space: nowrap`.
Nghĩa là **bất kỳ nhãn nào dài hơn cột đều thò sang và đè lên phần nghĩa** (PG bắt được
20/08/2026). Nới cột thôi chưa đủ — nhãn sau này dài hơn nữa là tràn lại. Nên
`.word-row .w-state .badge` được phép **xuống dòng**: hàng cao thêm chút, còn hơn chữ
đè lên chữ.

⚠️ **Bộ kiểm thử chính (jsdom) KHÔNG dựng bố cục nên không bao giờ thấy lỗi này.**
Phải đo bằng trình duyệt thật trong `kiem-thu-mobile.js`.

⚠️ Và phải đo ở **khổ MÁY TÍNH**: dưới 900px lưới rút còn **hai** cột, nhãn được cả
hàng nên không bao giờ tràn — phép đo ở khổ điện thoại im re. Phép đo mới chạy ở
1280px và 1700px, và **tự soi** rằng đang đúng ở lưới 4 cột trước khi kết luận.

### 6a-3c. "Bao giờ từ này được ôn?" — ba tình huống, đừng gộp

Trang bộ từ của học sinh phân biệt **ba** thứ mà trước đây trông giống hệt nhau:

| Nhãn | Nghĩa |
|---|---|
| 📌 **có trong bài ôn hôm nay** | Đang nằm trong `curBuckets` — vào Ôn tập là gặp ngay |
| ⏳ **đang xếp hàng chờ ôn** | Nằm trong `curBuckets.hoanLai` — vượt trần (50 từ/mục, 80 từ/ngày — 6a), tự vào buổi gần nhất còn chỗ, **không mất đi đâu** |
| 🗓 N ngày nữa ôn | Chưa tới hạn thật, có ngày hẹn thật |

Dùng lại `curBuckets` mà trang chủ đã nạp nên **không tốn thêm vòng mạng**. Chưa có
thì hiện như cũ, không chặn màn hình vì một nhãn phụ.

### 6a-3d. Hai nút SỬA TAY lịch ôn — nguồn của mọi con số khó hiểu

Chỉ có **hai** đường đẩy `next_review_date` ra tương lai ngoài thuật toán:

| Nút (trang quản trị) | Làm gì |
|---|---|
| **⏭ Bỏ qua 1 tuần** (`tdBoQua`, panel từ quá hạn) | `+7 ngày` |
| **📅 Hẹn ngày ôn** (`doBulkSchedule`) | Đặt đúng ngày PG chọn |

⚠️ Cả hai **ghi đè lịch tự động** và **không để lại dấu vết**. PG mất công lần ra
20/08/2026: một từ vừa trả lời **sai** lại hẹn 5 ngày nữa, trong khi lịch tự động luôn
hẹn lại **ngay hôm sau** khi sai.

Nay `tdBoQua` **hỏi lại** và nói rõ hậu quả, đồng thời **bỏ qua từ đang NỢ**
(`auto_qua_han`) — với chúng việc dời lịch không có tác dụng gì (vẫn vào bài ôn mỗi
ngày), chỉ làm nhãn ngày nói sai.

**Gặp con số khó hiểu thì chạy `TRA-CUU-MOT-TU.sql`** (chỉ đọc, sửa hai dòng đầu). Nó
so ngày hẹn thật với ngày mà lịch tự động sẽ đặt, và nói thẳng nếu lệch nhau.

### 6a-3duodecies. HAI LỖI NẶNG CỦA CHÍNH V16, BẮT ĐƯỢC NHỜ FILE SOI (25/08/2026)

Chuyện đáng nhớ nhất của đợt này: **file soi kho thật đã chặn đúng hai lỗi mà cả ba bộ
phép thử đều không thấy**, vì cả ba bộ đều chạy trên kho tự dựng — mà kho tự dựng thì
sạch, còn kho thật thì không.

**Lỗi 1 — dấu ngày học bị chặn.**

Bảng `study_sessions` chứa hai loại dòng **không phải phiên học**:

| `kind` | Nó là gì | Chỉ mục riêng |
|---|---|---|
| `flow` | dấu "hôm nay em xong phần ôn bắt buộc" (để đếm chuỗi ngày học) | `uq_flow_moi_ngay` (V11) |
| `visit` | dấu "hôm nay không có gì phải ôn" (ngày rảnh) | `uq_visit_moi_ngay` (V10) |

Mỗi ngày một dòng, chèn xong **để nguyên ở `in_progress`** vì chẳng ai "làm" chúng cả.

Bản đầu của chỉ mục `uq_phien_dang_lam` không loại trừ chúng, nên nó hiểu "một em chỉ
được có MỘT dòng `flow` đang chạy". Trên kho tự dựng chẳng ai để ý, vì phép thử nào
cũng chỉ ghi một ngày. Trên kho thật thì mục 4 của file soi in ra **5 dòng `flow` của
em Vũ Văn Sáng** — 5 ngày học liên tiếp. Cài như bản đầu thì **từ ngày thứ hai trở đi
dấu ngày học không ghi được nữa, chuỗi ngày học của em đứng im vĩnh viễn** — đúng thứ
V16 sinh ra để tránh.

Sửa: chỉ mục thêm `and kind in ('exercise','flashcard','daily_review')`, và
`lay_hoac_tao_phien_v16` **ném lỗi thẳng** nếu ai gọi nó với `flow`/`visit`.

**Lỗi 2 — buổi ôn hôm nay không mở được vì buổi hôm kia còn kẹt.**

Chỉ mục không nhìn ngày (cố ý: lượt bài tập dở không tự huỷ qua đêm). Nên một buổi ôn
bỏ dở của hôm kia còn `in_progress` là **buổi ôn HÔM NAY không chèn nổi** — em mở màn
hình ôn ra chỉ thấy lỗi. Mục 5 của file soi đếm được **11 buổi ôn cũ đang kẹt như vậy
trên kho thật**.

Sửa hai lớp:
- `lay_hoac_tao_phien_v16`: khi người gọi có nói ngày mà không tìm thấy buổi của ngày
  đó, thì **đóng buổi của ngày khác trước rồi mới chèn** — trong cùng một khoá, nên
  không có kẽ hở như cách web làm (`dongPhienOnCu` là một vòng mạng rời).
- Khoá tư vấn **bỏ ngày ra khỏi khoá**, để trùng đúng khoá của chỉ mục. Không thì đúng
  lúc nửa đêm hai tab gửi hai ngày khác nhau sẽ không xếp hàng với nhau, cả hai cùng
  chèn, một bên ăn lỗi trùng khoá.

**V16 là migration đầu tiên có SỬA DỮ LIỆU.** Trước khi tạo chỉ mục, nó đóng các buổi
ôn của ngày cũ và các phiên trùng — **giữ dòng đi xa nhất** (`current_index` lớn nhất),
đóng phần còn lại, **không xoá dòng nào**. Không làm vậy thì chỉ mục lặng lẽ không tạo
được và V16 nằm nửa vời: hàm thì có, chốt chặn hai tab thì không.

**Bài học cho lần sau:** file soi không phải thủ tục cho vui. Kho thật có những loại
dòng mà phép thử không nghĩ ra. **Chạy file soi và ĐỌC KỸ từng mục trước khi bảo PG
chạy migration** — mục nào in ra dữ liệu lạ thì phải hiểu nó là gì trước đã.

**Bẫy phụ, mất cả buổi:** biến `KT_DUMP` ghi ra file **sau** lời gọi `psqlCaHai`. File
.sql chết giữa chừng thì lời gọi ném lỗi ngay, không ghi gì, và file dump vẫn giữ nội
dung của **lần chạy trước**. Tôi đọc nhầm file cũ đó, thấy một lời báo "biến mất" và đi
tìm nó suốt — trong khi nó chưa từng được ghi ra. Đã sửa: dump ghi cả khi hỏng.

### 6a-3terdecies. V16 ĐÃ CHẠY XONG TRÊN KHO THẬT (26/08/2026)

Kết quả file soi ngay sau khi chạy:

| Mục | Trước V16 | Sau V16 |
|---|---|---|
| Phiên bản hàm ghi | 15 | **16** |
| Chỉ mục `uq_phien_dang_lam` | chưa có | **đã có** |
| Hoạt động có hai phiên cùng chạy | 5 | **0** |
| Buổi ôn của ngày cũ còn kẹt | 15 | **0** |
| Lượt bài tập dở quá 30 ngày | 33 | **33 — KHÔNG bị đụng** |

Dòng cuối là dòng đáng tin nhất: phần dọn của V16 **không quét bừa**. Nó chỉ đóng
đúng thứ phải đóng, còn 33 lượt bài tập các em bỏ dở lâu rồi vẫn nguyên — đúng
chốt của PG là lượt bài tập dở không tự huỷ.

Mục 4 trước khi chạy chỉ còn liệt kê phiên trùng THẬT, không còn dòng `flow` nào.
Đó là bằng chứng bản sửa loại trừ dấu ngày học đã ăn.

**Không còn file SQL nào phải chạy.** Chuỗi migration dừng ở V16.

### 6a-3quaterdecies. BẬC 5 CÓ MỘT LẦN KIỂM TRA CUỐI (V17 — đã chạy 26/08/2026)

⚠️ V17 **đã chạy**, và V18 (dạy hàm ghi biết cột mới) cũng đã chạy cùng ngày. Nhưng giữ
nếp hỏi kho trước khi tin: `select phien_ban_ghi_luot();` → phải ra **18**.

**Chuyện của em.** Học từ "cat" từ tháng 3, đúng hết mọi lần, lên tới bậc 5 — bậc cao
nhất. Nhưng cứ 30 ngày nó lại nhảy ra bắt ôn lại, **mãi mãi**. Sang tháng 12 vẫn thế.
Danh sách ôn mỗi ngày một dày lên bằng đúng những từ em đã thuộc từ lâu, còn từ mới
thì bị chen mất chỗ.

**Luật mới, đúng ba bước:**

| Bước | Xảy ra gì |
|---|---|
| 1 | Lên bậc 5 → hẹn kiểm tra cuối sau **30 ngày**. Đây là lịch **sẵn có** (`srs_intervals[4] = 30`), không đổi gì. |
| 2 | Đúng ngày đó, từ hiện ra **đúng một lần**. |
| 3a | Trả lời **ĐÚNG** → ghi `hoan_tat_bac_5 = hôm nay`. Từ đó **không bao giờ tự vào bài ôn nữa**. |
| 3b | Trả lời **SAI** → không ghi dấu gì, chạy tiếp công thức cũ như mọi từ khác (tụt một bậc, hẹn lại ngày mai). |

**Hai cái bẫy đã suýt dính:**

1. **Phải đòi "ĐÃ TỚI HẠN".** Không thì em gặp lại từ ở lượt 2-3 trong cùng buổi — lúc
   đó ngày hẹn đã bị đẩy sang tương lai — cũng được tính là qua kiểm tra cuối. Từ vừa
   lên bậc 5 hôm nay **biến mất luôn**, không có 30 ngày nào cả.
2. **Phải chặn ở CẢ HAI đường lọc.** `loadDueBuckets` là đường THẬT em đi;
   `chiaTuTheoTran` là đường ước lượng của trang quản trị. Chặn một bên là trang quản
   trị báo "hết việc" mà em mở ra vẫn thấy từ đó.

**V17 cố ý KHÔNG đánh dấu sẵn cho dòng nào đang có.** Kho thật đang có từ ở bậc 5 quá
30 ngày, rất cám dỗ để đánh dấu sẵn. Đừng: chưa em nào từng làm lần kiểm tra cuối cả.
Đánh dấu sẵn là tuyên bố em đã qua một bài em chưa từng làm.

**Kho không có cột thì web vẫn chạy bình thường.** `_coCotHoanTat` dò như đã làm với
`idem_key` (V14) và `sense_id`: gửi thử, thấy báo thiếu cột thì nhớ lại và gửi tiếp
không kèm cột đó. Mọi thứ còn lại của lượt (bậc, ngày ôn kế tiếp) vẫn được lưu.

**Ngưỡng "đã thuộc": đọc §4b-5, đừng đọc đoạn cũ ở đây.** Đoạn này từng ghi "trang thầy/cô
dùng ngưỡng mềm 75%" — **đã lỗi thời**: trang thầy/cô và mọi thống kê dùng **bậc 5**, trang
em dùng mốc mềm 75% và gọi là **"Nhớ tốt"**. Điều vẫn đúng: **nhãn 75% không được đụng vào
bậc hay lịch ôn** — có phép thử riêng canh chuyện đó.

**Bẫy phụ, bắt được nhờ chính phép thử của kho:** tôi viết
`new Date().toISOString().slice(0,10)` để lấy "hôm nay" trong một phép thử. Đó là ngày
**UTC**, lệch một ngày trong khoảng 17h-24h UTC. Kho có sẵn phép thử canh chuyện này
và nó đỏ ngay. Luôn dùng `ds(0)` (phía Node) hoặc `todayStr()` (trong web).

### 6a-3quindecies. ĐỢT 3 — TOÀN VẸN NỘI DUNG Ở TRANG THẦY/CÔ (26/08/2026)

**1. Bảy chỗ báo "đã lưu" trong khi kho chối.**

`persistClassOrder` · `persistSetOrder` · `persistFolderOrder` · `qaPublish` · `qaAdd`
(lệnh ghi THỨ HAI) · `addSet` · nút bật/tắt câu hỏi · `cancelRound`.

Hai kiểu bỏ sót:
- `runPooled` **trả về mảng kết quả**, mỗi cái có thể mang `{error}` — nó chỉ ném khi
  Promise bị reject. Vứt mảng đó đi là kho chối mà màn hình vẫn báo "Đã lưu".
- Lệnh ghi thứ hai trong cùng một hàm không ai kiểm (`qaAdd` gán bộ xong quên giới hạn
  lại bộ → cả trường vẫn thấy bộ đó).

Nút bật/tắt câu hỏi trước đây là `onclick` nội tuyến gọi thẳng
`sb.from(...).update(...).then(bankRender)` — không bắt lỗi lần nào. Nay dùng
`data-*` + `addEventListener`, có kiểm lỗi và khoá chống bấm hai lần.

**2. Câu hỏi đánh dấu nhầm từ khác.**

Thầy/cô soạn câu cho `adapt`, gõ nhanh rồi đánh dấu `**adopt**`. Câu đó vẫn lưu được,
và từ đó em học `adapt` nhưng mọi câu đều hỏi `adopt`. Trả lời theo câu thì bị chấm
sai, trả lời theo từ mình học cũng sai. Không ai nhìn ra vì hai từ trông gần giống.

Hàng rào `danhDauDungTu`: dùng lại **đúng `wordsMatch` của engine** nên
- **vẫn nhận dạng chia** — "She **adapted** quickly" là câu ĐÚNG cho từ `adapt`;
- **không so khớp gần đúng** — `adapt` với `adopt` vẫn là hai từ khác nhau.

Chuẩn hoá thêm dấu nháy cong và gạch nối lạ: PG hay dán câu từ Word, ở đó `don't`
thành `don’t`.

**3. Sửa từ và nghĩa chưa nguyên khối — lỗi HỎNG DỮ LIỆU.**

Từ "bank" có nghĩa (1) ngân hàng và (2) bờ sông; nghĩa (2) có 8 câu gắn vào. Thầy/cô
xoá nghĩa (2), web hỏi "8 câu này làm gì?", chọn "chuyển sang nghĩa (1)".

Web làm **hai bước rời nhau**: chuyển 8 câu (ghi lần 1) → lưu từ + nghĩa (ghi lần 2).
Rớt mạng đúng giữa hai bước là 8 câu đã sang nghĩa "ngân hàng" trong khi nghĩa "bờ
sông" **vẫn còn**. Em học nghĩa này nhận câu của nghĩa kia. Không tự phát hiện được,
không có nút hoàn tác.

Sửa hai lớp:
- `hoiTruocKhiXoaNghia` **chỉ trả về KẾ HOẠCH**, không ghi gì:
  `{ hanh, cauChuyen, senseMoi, cauTat }`.
- V17 thêm `luu_tu_va_nghia_v17` gộp cả hai bước vào **một giao dịch**. Nó **gọi lại**
  `luu_tu_va_nghia` (V14) chứ không chép thân hàm — chép lại là hai bản luật sống song
  song, sớm muộn cũng lệch ở đúng chỗ quyết định nghĩa nào còn sống.
- Kho chưa chạy V17 thì tự lùi về đường cũ (hai lệnh) và **nói ra** ở console.

**Bốn phép thử của chính tôi từng RỖNG hoặc làm hỏng phép thử khác, đã đo ra rồi sửa:**

| Chuyện | Hậu quả |
|---|---|
| Phép thử "cấm vừa chuyển vừa tắt" truyền danh sách nghĩa rỗng | Hàm ném lỗi vì **danh sách rỗng**, không phải vì cái chốt đang đo — gỡ hẳn chốt vẫn xanh |
| Phép thử dựng `#cls-cards` giả rồi không dọn | Hai phép thử sau đọc nhầm và đỏ oan |
| Phép thử chạy luồng lưu thật trong kho giả dùng chung | Xoá nghĩa d4 → **tám** phép thử sau đổ theo |
| Phép thử đặt `_coHamLuuTuV17 = true` rồi không trả lại | Mọi phép thử sau đi nhánh khác hẳn |

Bài học: **phép thử nào đụng vào dữ liệu giả dùng chung thì phải chụp lại và trả về
nguyên trạng trong `finally`** — kể cả cờ dò hàm trong trang.

### 6a-3sexdecies. ĐỢT 4 — DẤU NHÁY, LƯỢT NGHE, VÀ LỜI HƯỚNG DẪN SAI (26/08/2026)

**1. Từ có dấu nháy làm CHẾT HẲN nút.**

Nút trước đây dựng bằng `onclick` nội tuyến có nhồi tên từ vào một chuỗi JavaScript.
`esc()` là escape cho **HTML** — nó đổi `& < > "` chứ **không đổi dấu nháy đơn**. Với
từ `can't`, chuỗi ra là `speak('can't')`: JavaScript đọc tới `'can'` là hết chuỗi,
phần còn lại thành rác cú pháp. **Nút chết hẳn** — em bấm mà không có gì xảy ra,
không thông báo, không lỗi nào hiện lên. Và đúng những từ có dấu nháy lại là từ em
cần nghe phát âm nhất.

Vá bằng cách escape thêm dấu nháy là **chữa ngọn**: lần sau ai thêm nút mới lại quên.
Cách đúng: **đừng bao giờ nhồi dữ liệu vào chuỗi JavaScript nội tuyến** — để ở
`data-*` rồi gắn `addEventListener`. Có `nutTheoDuLieu` trong `common.js` (uỷ quyền
sự kiện, gắn một lần cho cả trang) và **phép thử chốt không cho quay lại**.

⚠️ Bẫy phụ: phép thử quét mọi chuỗi `onclick="tenHam("` trong mã nguồn để bắt hàm gọi
mà chưa định nghĩa — và nó **khớp cả vào chú thích**. Chú thích minh hoạ đoạn mã cũ
phải viết thưa ra (`onclick = "speak( ... )"`) mới không bị khớp nhầm.

**2. Lượt nghe bị trừ trước khi âm thanh kêu.**

Dạng "nghe rồi gõ lại" cho 3 lượt nghe. Bản cũ trừ lượt **ngay khi bấm**, rồi mới gọi
trình duyệt phát tiếng. Trên iPhone (và mọi máy chặn tiếng khi chưa có thao tác) thì
tiếng **không kêu**, nhưng lượt đã mất. Bấm ba lần là hết lượt mà chưa nghe được chữ
nào, màn hình ghi *"Đã hết lượt nghe — cố nhớ lại nhé!"*.

`speak()` nay **trả về Promise**: `true` = âm thanh thật sự bắt đầu. Chỉ trừ lượt sau
khi nó báo `true`. Máy chặn tiếng thì **không bắn sự kiện nào cả**, nên có mốc chờ
1200ms, không thì lời hứa treo mãi và nút loa kẹt mờ. Không nghe được thì hiện lối ra
*"xem từ bằng chữ"* thay vì để em kẹt.

⚠️ Chờ âm thanh là **bất đồng bộ**: lúc nó kêu xong em có thể đã sang câu khác, nên
mọi lần đụng vào `#play-left` / `#btn-play` đều phải kiểm null.

⚠️ Phép thử: stub `speechSynthesis.speak()` **rỗng** giống hệt máy đang chặn tiếng.
Đã sửa cho nó bắn `onstart`, và thêm cờ `_CHAN_TIENG` để dựng lại đúng cảnh máy chặn.

**3. Lời hướng dẫn nói sai luật.**

Hộp ⓘ ghi *"Chỉ làm Bài tập mới được tính là học từ và cập nhật lịch ôn"* — **sai**:
phần Ôn tập cũng cập nhật lịch ôn. Đã sửa, và nói thêm hai luật mới: Flashcard không
cập nhật lịch ôn và không tính là ngày có học; ngày có học = từ 10 câu trở lên; chuỗi
ngày học thì phải xong phần ôn bắt buộc. **Vẫn giữ đúng 3 đoạn** — PG chốt hộp này
tối đa 3 đoạn, có phép thử canh.

**4. Mời em vào ôn một từ mà engine không cho ôn.**

Nhãn "🔥 cần ôn" chỉ xét bậc + ngày hẹn, không hỏi `is_retired` hay `hoan_tat_bac_5`.
Từ đã cho nghỉ (hoặc đã qua kiểm tra cuối bậc 5) mà tới hạn vẫn được mời — em bấm vào
thì rơi vào màn hình chẳng có từ mình vừa bấm.

⚠️ Phép thử đầu tiên tôi viết cho mục này **RỖNG**: nó chép lại công thức `canOn` vào
trong phép thử, nên bẻ hẳn code trên trang mà vẫn xanh. Đã viết lại cho nó **dựng màn
hình thật** rồi đọc.

**5. Không có chú thích sai nào về "đáp án gõ chấp nhận dạng gốc".** Đã soi:
`checkTyped` chỉ nhận đúng danh sách đáp án tường minh, và không có chú thích nào nói
khác. Không phải sửa gì.

### 6a-3septendecies. BÀI GÕ TỪ: DẠNG CHIA KHÔNG TÍNH LÀ SAI (PG chốt lại 26/08/2026)

⚠️ **MỤC NÀY ĐẢO LẠI LUẬT CHỐT 21/08.** Ai đọc phần cũ trước thì đọc tiếp phần này.

**Luật hiện hành, nguyên văn của PG:**

> "học sinh làm bài gõ từ phải gõ đúng từ đó **đúng chính tả 100%**, chỉ là **không cần
> phải gõ đúng dạng _ed hay v_ing** gì đó thôi, ý là **gõ đúng từ gốc là được**"

Đây là bài học **TỪ VỰNG**, không phải bài chia động từ. Em nhớ mặt chữ của từ là đạt
mục đích; bắt đúng cả thì quá khứ là chấm sang một môn khác.

**Luật 21/08 (nay đã bỏ):** chỗ trống cần `attacked` mà em gõ `attack` → chấm SAI.

**Cách làm — MỘT CHỖ DUY NHẤT.** Toàn bộ luật nằm trong `checkTyped`, không rải ra
từng dạng bài. `dapAn` của mỗi câu vẫn chỉ ghi đáp án chính; việc "dạng chia cũng đúng"
là chuyện của người chấm.

Dùng lại **đúng `wordsMatch` của engine** — cùng cái đang canh việc gắn câu vào từ và
chặn câu đánh dấu nhầm từ (§6a-3quindecies). Đo thật:

| Nhận | Từ chối |
|---|---|
| `attack` ↔ `attacked` | `corner` ✗ `corn` |
| `corner` ↔ `corners` | `cover` ✗ `cove` |
| `cover` ↔ `covered` | `adapt` ✗ `adopt` · `adapt` ✗ `adapter` |
| | `can't` ✗ `cant` · `teacher` ✗ `teach` |

**Sáu cặp cột phải chính là những từ khác hẳn nghĩa mà bản code CŨ HƠN NỮA từng chấm là
đúng.** Đừng nới thêm chỗ này. Có phép thử bẻ cả hai chiều: chặt quá → đỏ, lỏng quá →
cũng đỏ.

**Gợi ý (`hint`) KHÔNG đổi:** vẫn đếm theo dạng chia mà câu đang cần. Gợi ý chỉ về câu
trả lời **đẹp nhất**, không phải về đáp án **dễ nhất**.

### 6a-3octodecies. V17 "XONG" MÀ KHO KHÔNG LƯU ĐƯỢC GÌ (26/08/2026)

⚠️ **Đây là bài học đắt nhất tới giờ. Đọc kỹ trước khi viết migration tiếp theo.**

V17 thêm cột `srs_states.hoan_tat_bac_5`, web đã gửi ngày hoàn tất xuống kho, ba bộ
phép thử xanh hết, tôi báo với PG là "đợt 2 xong". **Trên kho thật cột đó vĩnh viễn
trống.**

Vì sao: mọi lượt trả lời của em đều đi qua hàm `ghi_luot_tra_loi_v15` chạy dưới máy
chủ, và hàm đó có **danh sách cột CỐ ĐỊNH** trong câu `insert ... on conflict do update`.
Không có cột mới → kho **im lặng bỏ qua**. Với Postgres thì chẳng có gì sai cả: không
lỗi, không cảnh báo, PostgREST trả về 200.

**Vì sao phép thử không bắt được:** kho giả bằng JavaScript nhận nguyên khối `p_srs`
rồi lưu tất, nên phía web gửi gì nó cũng nhớ. Phép thử chỉ đo tới chỗ **web GỬI** cái
gì, không đo tới chỗ **kho GHI** được cái gì.

**Luật rút ra — bắt buộc từ nay:**

> Thêm một cột vào `srs_states` (hay bất kỳ bảng nào có hàm ghi riêng dưới máy chủ) thì
> phải làm **ĐỦ BA VIỆC**, thiếu một là cột chết:
> 1. `alter table ... add column` — V17 làm rồi.
> 2. **Sửa hàm ghi để nó biết cột đó** — V17 QUÊN. Đây là V18.
> 3. Đọc cột đó ở mọi câu `select` — xem `cotSrs()` trong `engine3.js`.
> 4. **Tăng `KHO_CAN_BAN` và thêm một dòng vào `KHO_FILE_BAN`** trong `engine3.js`,
>    để chuông tự kêu khi kho chưa chạy file mới (xem ngay dưới đây).

> Và phép thử phải **gọi thật hàm dưới máy chủ rồi ĐỌC LẠI BẢNG**, không được dừng ở
> chỗ "web đã gửi đúng chưa". Xem mục V18 trong `kiem-thu/kiem-thu-sql.js`: nó chạy
> đúng một lượt trả lời **TRƯỚC** khi cài V18 và khẳng định dấu bị bỏ qua, rồi cài V18
> và khẳng định dấu được lưu. Hai mục ấy kẹp đúng cái V18 thay đổi.

Cách hỏi kho xem hàm ghi có biết cột mới không:

```sql
select position('hoan_tat_bac_5' in prosrc) > 0
  from pg_proc where proname = 'ghi_luot_tra_loi_v15';
```

**Và: thân hàm V18 được TRÍCH NGUYÊN VĂN từ V15 bằng script rồi mới chèn phần cột mới
vào — không chép tay.** Chép tay một hàm 180 dòng là sớm muộn cũng lệch một dòng ở chỗ
không ai để ý, mà chỗ đó lại là công thức SRS của tất cả các em.

**Kết cục: V18 đã chạy trên kho thật 26/08/2026.** (Đó là tình trạng **của hôm ấy** —
đừng đọc dòng này như phiên bản hiện tại của kho. Muốn biết bây giờ kho ở bản mấy thì
hỏi `select phien_ban_ghi_luot();`, xem KHO-THAT.md §8.)

**Và từ 26/08/2026 web tự canh chuyện này.** Trang thầy/cô hỏi kho "đang ở bản mấy"
rồi so với bản mà chính bản web đó cần (`KHO_CAN_BAN`). Thiếu là chuông đỏ ngay ở Tổng
quan, gọi đúng tên từng file phải dán, theo đúng thứ tự. Mạng hỏng thì chuông IM — báo
bừa một lần là lần sau PG bỏ qua cả lời nhắc thật. Xem `khoThieuFile` trong `engine3.js`.
Nếu chuông này có mặt hôm 26/08 thì V18 đã không nằm chờ cả ngày.

⚠️ **Nhưng đừng mong thấy con số nhảy lên ngay.** V18 cố ý KHÔNG đánh dấu sẵn cho từ nào
đang có — đánh dấu sẵn là tuyên bố em đã qua một bài em chưa từng làm. Nên ngay sau khi
chạy, ô "đã thuộc hẳn" vẫn là **0 từ**, trong khi kho có 23 từ đang ở bậc 5. Mỗi từ phải
tự tới ngày kiểm tra cuối (30 ngày) rồi em trả lời đúng thì mới có dấu. Chuyện này TỰ
KHỎI trong vòng một chu kỳ 30 ngày, không cần làm gì thêm — nhưng nếu không viết ra thì
người đọc sau nhìn số 0 lại tưởng V18 vẫn hỏng và đi sửa một thứ không sai.

### 6a-3novodecies. MỘT CÂU HỎI THÌ CHỈ ĐƯỢC CÓ MỘT CHỖ TRẢ LỜI (26/08/2026)

Câu hỏi "từ này còn nợ ôn không?" từng được viết tay ở **năm** màn hình khác nhau, mỗi
chỗ một dòng `stage > 0 && next_review_date <= today`. Thêm một trường hợp "hết nợ"
mới (từ đã qua kiểm tra cuối bậc 5) là sửa được vài chỗ, sót vài chỗ — bài ôn thôi
không gọi từ đó nữa, nhưng bảng lớp vẫn đếm nó vào ô "đến hạn" của em. Em nhìn thấy một
món nợ **không có cách nào trả**: bấm vào ôn thì buổi ôn không có từ đó.

Nay có đúng ba hàm, ai hỏi cũng phải đi qua chúng (`engine3.js`):

| Hàm | Trả lời câu gì |
|---|---|
| `overdueDays(st)` | trễ mấy ngày? `null` = **không còn nợ gì** (chưa học · đã cho nghỉ · **đã thi xong bậc 5** · hạn còn ở tương lai) |
| `denHanRoi(st)` | hôm nay có phải làm không? |
| `quaHanRoi(st)` | đã trễ hẳn chưa? |

Cùng một luật cho **bộ cột đọc về**: `cotSrs()` là nơi DUY NHẤT liệt kê cột của
`srs_states`. Thêm cột mới thì thêm đúng một dòng ở đó. Đã mất hai lần vì chuyện này —
lần đầu thiếu `auto_qua_han`, lần sau thiếu `hoan_tat_bac_5`.

### 6a-3vicies. "HOPED" KHÔNG PHẢI QUÁ KHỨ CỦA "HOP" (26/08/2026)

`inflectForms("hop")` từng sinh ra `hoped` (chỉ nối thêm `ed`). Nhưng `hoped` là quá
khứ của **hope** — một từ khác hẳn nghĩa. Hậu quả thật, hai đầu:

- Thầy/cô đánh dấu `**hoped**` trong câu ví dụ. Kho không có "hope" nhưng có "hop" →
  câu bị gắn **âm thầm** sang "hop". Em học "hop" bằng một câu nói về chuyện hy vọng.
- Em gõ `hoped` vào ô đáp án của từ `hop` → được chấm **ĐÚNG**.

Cùng cái bẫy: `tap`/`tape` · `plan`/`plane` · `sit`/`site` · `pin`/`pine` · `rid`/`ride`.

**Sửa hai chỗ:**

1. `inflectForms` — từ **một âm tiết** + CVC thì **CHỈ** sinh dạng gấp đôi phụ âm
   (`hopped`, `hopping`), bỏ hẳn dạng thường. Động từ một âm tiết kiểu này trong tiếng
   Anh luôn gấp đôi, nên không mất gì. Từ **nhiều âm tiết** vẫn sinh cả hai
   (`prefer` → `prefered` + `preferred`): ở đó gấp đôi hay không là do **trọng âm**, mà
   trọng âm thì đoán không nổi; bù lại bỏ một chữ cái của từ nhiều âm tiết hầu như
   không đẻ ra từ có thật nào.
2. `wordsMatch` — phép "rút gọn về gốc" (`lemmaOf`) **chỉ dùng khi CẢ HAI bên đều là
   dạng đã chia**. `lemmaOf` chỉ cắt đuôi chứ không biết chữ `e` câm: nó rút `hoped`
   thành `hop`, rồi bản cũ đem so thẳng với **từ nguyên bản** `hop`. Đòi cả hai bên đều
   đã chia thì `hoped ≈ hopes` vẫn đúng, còn `hoped ≈ hop` thì không. Dạng bất quy tắc
   (`went ≈ go`) không đi qua đây — nó khớp sớm hơn nhờ bảng `IRREG_V`.

### 6a-3unvicies. NGÀY RẢNH KHÔNG PHẢI NGÀY CÓ HỌC (PG chốt lại 26/08/2026)

⚠️ **MỤC NÀY ĐÃ BỊ BẢN 4 (02/09, §6a-3undevicesimo · §4b-4) THAY MỘT PHẦN — theo code hiện hành:
ngày rảnh + ≥ 20 từ đang học (dù hôm đó làm thêm câu nào) LÀ ngày có học.** Ngày rảnh **dưới ngưỡng
từ** vẫn không phải ngày có học, và đoạn dưới đây còn đúng ở chỗ đó. Ba đường "có học" xem §4b-4.

⚠️ **MỤC NÀY ĐẢO LẠI LUẬT CHỐT SÁNG 26/08.** Ngày rảnh = hôm đó kho không có từ nào
cần ôn.

Trước đây `laNgayCoHoc` trả về `true` cho ngày rảnh dù 0 câu. Sai ở chỗ: ô "Ngày có
học" trả lời câu **"hôm đó em có ngồi làm bài không"**, và câu trả lời thật là không.
Một em nghỉ hẳn một tuần mà tuần đó kho không giao gì sẽ hiện **"7/7 ngày có học"** —
đúng ô thầy/cô nhìn để tìm em im ắng lại là ô nói dối.

**Chỗ bảo vệ em vì ngày rảnh nằm ở CHUỖI NGÀY HỌC, không phải ở đây.** `datChuoi()`
trong `chartKpis` vẫn cộng chuỗi cho ngày rảnh, không đứt. Hai con số, hai câu hỏi.

Cùng đợt: ô **"✅ Đã học hôm nay"** bên trang thầy/cô trước đây đếm em nào có **từ 1
câu trở lên**. Em mở web bấm một câu rồi tắt cũng được đếm là "đã học". Nay dùng chung
đúng mốc với trang của em (`laNgayCoHoc`, 10 câu); em làm 1–9 câu vẫn được ghi nhận
nhưng gọi đúng tên ở dòng phụ: **"mới vào làm vài câu"**.

### 6a-3duovicies. `fetch()` KHÔNG NÉM LỖI KHI MÁY CHỦ TRẢ 429 (26/08/2026)

Service worker cache thư viện Supabase từ CDN. Đoạn cũ:

```js
try { await c.put(CDN, await fetch(CDN, {...})); } catch (e) { /* bỏ qua */ }
```

Nhìn rất ổn — có `try/catch` hẳn hoi. **Nhưng `fetch()` chỉ ném lỗi khi KHÔNG NỐI ĐƯỢC
tới máy chủ.** Máy chủ trả 404, 429 hay 500 thì với nó vẫn là "hỏi được và đã có câu
trả lời", chỉ khác ở `res.ok = false`. Nên `catch` không bắt được gì cả.

Hậu quả: một lần jsDelivr chặn tạm (hoặc nhà mạng chèn trang thông báo) là **trang lỗi
ấy được lưu lại DƯỚI ĐÚNG TÊN của thư viện Supabase**. Mà phần `fetch` của service
worker lại **ưu tiên cache**, nên từ giây đó máy của em nạp trang lỗi thay cho thư
viện: web trắng màn hình, và **tự nó không bao giờ sửa được** cho tới khi đổi số
`CACHE` hoặc em xoá dữ liệu trình duyệt.

Nay chỉ `put` khi `res.ok`. Không cache được thì thôi — phần `fetch` sẽ ra mạng lấy
trực tiếp, web vẫn chạy.

**Phép thử phải CHẠY THẬT bước cài** trong một trình duyệt tí hon (cache là một `Map`,
mạng là hàm tự viết) rồi xem trong cache còn lại gì. Soi chữ trong file là không thấy
gì cả — cả cái bẫy nằm ở hành vi của `fetch`, không nằm ở mặt chữ.

### 6a-3tervicies. MÁY CHIA ĐUÔI MÀ KHÔNG BIẾT TỪ LOẠI (PG báo 27/08/2026)

Bản cũ sinh **mọi** đuôi nghĩ ra được cho **mọi** từ, bất kể danh từ hay động từ.
Bảy chuyện thật, đo trên chính code đang chạy:

| Em gõ | Từ đang học | Máy chấm | Đúng ra |
|---|---|---|---|
| `taked` | take | ĐÚNG | sai — take bất quy tắc, không có `-ed` |
| `studyed` · `studys` | study | ĐÚNG | sai — phải là `studied` / `studies` |
| `paniced` | panic | ĐÚNG | sai — phải là `panicked` |
| `gos` | go | ĐÚNG | sai — phải là `goes` |
| `believes` | belief | ĐÚNG | sai — đó là dạng của **believe**, một từ khác hẳn |
| `panicked` | panic | **SAI** | đúng — dạng duy nhất đúng, lại bị chấm sai |

Gốc rễ: máy chia đuôi mà **không biết từ loại**. Luật `f → ves` chỉ đúng cho
knife/wife/leaf — mà những từ đó đã nằm sẵn trong bảng `IRREG_N`; đem áp cho
`belief` là đẻ ra `believes`.

⚠️ **PG CHỐT LẠI CUỐI NGÀY 27/08 — ĐỌC MỤC 6a-3quinvicies BÊN DƯỚI TRƯỚC.** Bản đòi
từ loại mô tả ở đây **chỉ còn dùng cho phía thầy/cô** (gắn câu vào từ). Việc **chấm bài
của em** nay đơn giản hơn hẳn: đúng hai luật cứng, không đoán gì cả.

Bản đòi từ loại (`inflectForms` trong `engine3.js`), nay chỉ phục vụ việc gắn câu:

1. Từ gốc thì luôn đúng.
2. **Động từ** → thêm dạng chia hợp lệ (`s/es` · `ed` · `ing` · bất quy tắc).
   **Danh từ** → thêm số nhiều hợp lệ.
   **Tính từ / trạng từ** → không sinh đuôi nào.
   **Không biết từ loại** → chỉ từ gốc.

Ba điều phải nhớ khi đụng lại chỗ này:

- **Bất quy tắc thì KHÔNG kèm dạng có quy tắc.** `IRREG_V.take` đã có `took`/`taken`,
  nên không sinh `taked` nữa. Đây đúng là chỗ `taked` lọt qua.
- **Từ nhiều âm tiết nhận CẢ HAI dạng `-ed`** (`visited` và `visitted`, `prefered`
  và `preferred`): gấp đôi phụ âm hay không là do **trọng âm**, mà trọng âm đoán
  không nổi. Nhận dư một dạng chỉ làm phép chấm dễ hơn chút; nhận thiếu là chấm SAI
  một em gõ đúng — hai cái hại đó không cùng cỡ. Từ **một âm tiết** thì chắc chắn
  gấp đôi (`hop → hopped`), giữ nguyên luật đã chốt ở §6a-3vicies.
- **`wordsMatch` nay đi MỘT CHIỀU**: `marked` so với **từ gốc trong kho**, không so
  ngược. Lối "rút gọn về gốc" (`lemmaOf`) đã **xoá hẳn** — chính nó rút `hoped`
  thành `hop`. Xoá xong nó không còn ai gọi, và phép thử canh code chết bắt ngay.

⚠️ Ở phía thầy/cô, chưa điền từ loại thì máy chỉ nhận đúng từ gốc — dán câu có dạng
chia sẽ hiện *"chưa gắn được — chọn từ ở ô bên"*, mất một cú bấm. Điền từ loại vào là
máy tự gắn lại được. Đây là **gợi ý**, thầy/cô nhìn thấy và sửa được ngay.

### 6a-3quinvicies. CHẤM BÀI CHỈ CÓ HAI LUẬT (PG chốt lại 27/08/2026)

⚠️ **MỤC NÀY THAY THẾ phần "chấm bài" của 6a-3tervicies.**

PG nói gọn một câu:

> *"nói chung có 2 luật thôi, 1 là từ gốc, 2 là từ chính xác như trong `**` mà tôi
> soạn rồi gửi lên"*

Nghĩa là **máy không được đoán gì cả** khi chấm bài. `checkTyped` nay nhận đúng:

1. **Từ gốc** — `item.term`, tức từ vựng em đang học.
2. **Chữ thầy/cô đã bọc trong `**...**`** — nó nằm sẵn ở `item.dapAn`, không phải đoán.

Không có luật thứ ba. Vì sao bỏ hẳn phần đoán, dù bản đòi từ loại đã chặt hơn nhiều:

- **Đoán khéo tới đâu vẫn là đoán.** `hop → hoped` · `belief → believes` · `take → taked`
  đều từng lọt. Mỗi lần vá là bịt một lối, và luôn còn lối khác chưa nghĩ ra.
- **Sai ở chỗ chấm bài thì KHÔNG AI THẤY.** Em bị chấm sai một câu rồi đi tiếp; không
  có màn hình nào báo. Khác hẳn phía thầy/cô: gắn câu hụt thì hiện ra ngay và sửa được.
- **PG luôn soạn sẵn dạng chính xác.** Máy đoán thêm là giải một bài không ai có.

Hệ quả phải nhớ:

- Đề hỏi thẳng từ gốc (`gõ từ theo nghĩa`, `nghe → viết`) thì **chỉ** từ gốc là đúng.
  Em gõ `hopped` cho từ `hop` là SAI — thầy/cô có soạn chữ đó đâu.
- Câu điền từ có `**panicked**` thì nhận `panicked` (luật 2) **và** `panic` (luật 1).
  Đây là chỗ giữ lại lời PG chốt 26/08: *"gõ đúng từ gốc là được"*.
- **Nhóm đồng nghĩa** đã nằm sẵn ở `dapAn` — chúng là chữ thầy/cô gõ ra, tức luật 2.
  Máy **không** suy ra từ gốc của một từ đồng nghĩa: `assaulted` không kéo theo `assault`.
- **Không cần điền từ loại nữa để em được chấm đúng.** Từ loại chỉ còn giúp phía
  thầy/cô gắn câu cho đỡ cú bấm.

### 6a-3quatervicies. BA CHỖ NÓI DỐI NHỎ, CÙNG SỬA MỘT ĐỢT (27/08/2026)

Ba chuyện khác nhau nhưng cùng một kiểu: **màn hình nói chắc chắn về thứ nó không
biết chắc.**

1. **Biểu đồ đọc ba nguồn, chỉ soi hai.** `activitySeries` gộp cờ "đọc đủ chưa" của
   bảng câu trả lời và ngày rảnh, nhưng **quên dấu "xong phần ôn bắt buộc"**. Dấu đó
   đọc hụt thì chuỗi ngày học của em tụt xuống hoặc mất hẳn, mà biểu đồ vẫn vẽ như
   thật — em nhìn tưởng mình đứt chuỗi vì một nhịp wifi. Nay đủ ba nguồn mới dám vẽ,
   `loiDoc` giữ lỗi của **bất kỳ** nguồn nào, và chỗ vẽ có **nút Thử lại** ngay tại đó.
   ⚠️ **"Không đọc" khác hẳn "đọc hụt":** xem cả lớp thì web CỐ Ý không hỏi ngày rảnh
   và dấu flow. Coi đó là đọc hụt là mọi biểu đồ lớp câm vĩnh viễn dù chẳng có gì hỏng.

2. **Cảnh báo "kho thiếu file SQL" ẩn được vĩnh viễn.** Bấm ✕ một cái, hoặc bấm "Đã
   xử lý hết" một cái, là nó biến mất — trong khi kho vẫn đang lặng lẽ bỏ qua một
   phần kết quả học của **tất cả** các em. Nay nó nằm trong `KHONG_AN_DUOC`: không vẽ
   nút ✕, `notiDismiss` từ chối, `markAllNotisDone` chừa ra. Nó chỉ hết khi kho thật
   sự đủ file. Và khi **hỏi phiên bản không được** (mất mạng, hết quyền) thì nói đúng
   cái mình biết — *"Không kiểm tra được phiên bản kho"* — chứ không im (PG tưởng đủ)
   và cũng không kết luận là thiếu (PG đi dán lại migration vô ích).

3. **Chú thích ngày rảnh nói ngược luật.** Nó ghi *"vẫn tính là ngày có học"*, trong
   khi §6a-3unvicies đã đảo lại: ngày rảnh **không** phải ngày có học, chỗ bảo vệ em
   nằm ở **chuỗi**. Chú thích sai là dạy PG hiểu sai chính con số PG nhìn để tìm em
   im ắng.

**Kèm hai phép thử tự nó phải đúng ở mọi máy:**

- Phép thử ngày Việt Nam trước đây so kết quả với **đồng hồ của máy** rồi báo đỏ khi
  hai cái trùng nhau — nghĩa là chạy trên máy PG (đang ở giờ VN) là **đỏ, dù code
  không sai gì**. Nay so với giờ UTC lấy thẳng từ chuỗi ISO: đó là hằng số. Đã chạy
  xanh ở `TZ=UTC`, `TZ=Asia/Ho_Chi_Minh` và `TZ=America/Los_Angeles`.
- Phép thử âm thanh trước đây **ngủ 1400ms** ba lần, gắn chặt vào mốc 1200ms bên
  trong `speak()`. Nay chờ **tới khi** nút loa sáng lại và màn hình đã nói ra — nhanh
  hơn và không đỏ oan trên máy chậm.

### 6a-3sexvicies. HAI CHỖ "ĐI TIẾP BẰNG MỌI GIÁ" (PG chốt 27/08/2026)

Cùng một kiểu hỏng, ở hai chỗ khác nhau: **màn hình đi tiếp trong khi kho chưa nhận
được gì.** Em thấy mọi thứ bình thường, còn dưới kho thì không.

**1. Câu thiếu nội dung (`boQuaCauHong`).** Bỏ qua một câu hỏng gồm HAI việc ghi:
ghi tên từ đang thiếu nội dung, và đẩy vị trí buổi học. Bản cũ:

```js
await ghiTuHongVaoPhien(...);                  // hỏng thì trả false, không ai xem
try { await advanceSession(...); }
catch (e) { curSession.current_index++; }      // hỏng vẫn TỰ TĂNG vị trí
```

Hai hậu quả thật:
- Từ hỏng **không được ghi lại** → mục ôn vẫn tính là XONG, thầy/cô không biết còn
  thiếu nội dung phải bổ sung, và em không bao giờ học từ đó.
- Máy nhảy sang câu sau còn kho đứng yên. Nặng nhất ở **câu cuối**: em làm hết bài mà
  buổi không bao giờ đóng → **chuỗi ngày học đứt dù em học đủ**.

Nay hỏng bước nào cũng **đứng yên tại câu đang xem**, băng cảnh báo có nút **Thử lại**,
không đụng `current_index`, không báo hoàn thành, và khoá bấm lặp trong lúc đang lưu.
`ghiTuHongVaoPhien` nay **ném lỗi** thay vì trả `false` — trả `false` mà chỗ gọi không
xem thì lỗi bị nuốt hai lần liền.

**2. Flashcard (`ghiDaXemThe`).** Bản cũ hiện dấu ngay rồi mới ghi; ghi hỏng chỉ có một
dòng toast đỏ thoáng qua. Em tưởng đã được cộng 5%, mà mức nhớ thì không nhúc nhích.
Nay **lưu xong mới báo `+5%`**; hỏng thì nói thẳng là **chưa ghi nhận** kèm nút Thử lại,
và em vẫn xem thẻ bình thường.

⚠️ **Bài học về phép thử, đắt ngang bài học về code.** Phép thử "bước đầu hỏng" ban đầu
**RỖNG**: nó tiêm lỗi cho cả bảng `study_sessions`, nên bước sau cũng hỏng theo và mục
đó thật ra chỉ đo bước sau — bẻ code cho bước đầu quay lại nuốt lỗi mà nó **vẫn xanh**.
Phải thêm `khiCo: "state"` vào bộ tiêm lỗi để làm hỏng **đúng một cột**, tách được hai
lệnh ghi cùng bảng, thì mục đó mới thật sự đo cái nó nói là đang đo.

### 6a-3septemvicies. FLASHCARD BỎ HẲN BA NÚT TỰ ĐÁNH GIÁ (PG chốt 27/08/2026)

Ba nút **Khó nhớ / Bình thường / Dễ nhớ** (nay đã bỏ hẳn) trước đây bắt em tự chấm mình
sau **mỗi** thẻ. Em bấm bừa cho xong — nên con số thu về không nói lên điều gì, mà nó
lại được dùng để **xếp từ "Khó" lên trước** trong bài tập. Một tín hiệu nhiễu điều khiển
thứ tự học.

Nay flashcard chỉ còn: **lật thẻ · nghe · trước · sau · kết thúc.** Đã bỏ luôn phím
`1/2/3` và thao tác **vuốt lên**.

Việc duy nhất còn đo là thứ đo được thật: **em đã lật thẻ này chưa.** Lật sang mặt sau
lần đầu → cộng **5% mức nhớ, đúng một lần**. Lật lại, mở lại bộ, học lại đều không cộng
thêm — `memoryPercentV3` đọc dấu này như một **công tắc bật/tắt**, không phải điểm cộng dồn.

Không thêm SQL: kho vẫn lưu chữ vào cột `self_rating` (bảng chỉ nhận `hard/normal/easy`,
web ghi `normal`). Đó chỉ là **chỗ chứa** — mọi giá trị, cũ lẫn mới, nay chỉ có nghĩa
*"em đã xem thẻ này"*, và **không nơi nào dùng nó để xếp thứ tự** nữa.

Giữ nguyên, không đổi: flashcard **không** cập nhật lịch ôn, **không** tính vào mốc 10
câu "Có học", **không** cấp chuỗi ngày học.

### 6a-3duodetricies. WEB CHẬM VÌ ĐỌC THỪA, KHÔNG PHẢI VÌ ĐỌC NHIỀU (PG báo 27/08/2026)

PG: *"bấm vào flashcard phải đợi hơn 5s mới mở lên"*, và cả ba tab của trang thầy/cô
đều **rất chậm**. Mỗi lượt đi mạng từ điện thoại ở Việt Nam mất vài trăm mili giây, nên
**số lượt đọc chính là số giây em ngồi nhìn màn hình trắng.** Đếm thử ra thế này:

| Thao tác | Trước | Sau |
|---|---|---|
| Chọn dạng bài | **11 lượt** | 3 |
| Mở flashcard (ngay sau khi mở bộ) | **6 lượt** | 2 |
| Vào bài tập (ngay sau khi mở bộ) | 4 lượt | 0 |
| Thẻ ghi nhớ | 3 lượt | 2 |
| Lớp & Học sinh | 7 lượt, **có cái nặng nhất** | 6, bỏ hẳn cái nặng nhất |

**Ba nguyên nhân, đều là làm việc thừa chứ không phải làm nhiều việc:**

1. **Một câu ĐẾM cho mỗi dạng bài.** `getModeStatuses` bắn bảy câu `count` riêng cho
   bảy dạng, `getFlashcardStatuses` bắn hai. Nay đọc đúng một cột `mode` của những lượt
   đã xong rồi tự đếm dưới máy — vẫn chính xác tuyệt đối (`fetchAllStrict` lật hết
   trang, không cắt cụt), mà chỉ tốn một lượt.

2. **Đọc lại nguyên bộ từ ở mỗi màn.** Em mở bộ → xem flashcard → vào bài tập là ba màn
   nối nhau trong vài giây, mà mỗi màn gọi `loadSetBundle` đọc lại đúng bốn bảng ấy từ
   đầu. Nay có `nhoTam` — nhớ cả **lời hứa đang chạy dở**, nên hai màn hỏi cùng lúc cũng
   dùng chung một lượt đi mạng. An toàn vì nằm chung `_qCache`: mọi lệnh ghi đều gọi
   `bustQueryCache()` (xem `wrapWrites` trong `common.js`), em vừa trả lời một câu là
   đệm sạch ngay.

3. ⚠️ **Tab "Lớp & Học sinh" tải truy vấn nặng nhất cả trang rồi VỨT ĐI.** `fod:all` —
   mọi lượt đầu ngày của mọi em trong 150 ngày — được tải về, dựng thành bảng
   `fodTheoTu`, rồi **không ai đọc bảng đó**. Nó từng cần để áp ngưỡng mềm 75%, nhưng ô
   "đã thuộc" của thầy/cô đã chuyển sang chuẩn chặt (bậc 5) vốn chỉ đọc `srs_states`.
   Lần đổi đó quên gỡ truy vấn đi kèm. PG bấm vào tab là ngồi chờ đúng cái không dùng tới.
   (Tab **Tiến độ** vẫn dùng `fod:all` thật — nó cần ngưỡng mềm. Đừng bỏ ở đó.)

**Bài học:** chỗ chậm không nằm ở chỗ ai cũng nhìn. Hai trong ba nguyên nhân là **rác
còn lại sau một lần đổi luật** — đổi cách tính rồi quên gỡ thứ chỉ phục vụ cách tính cũ.
Nên có bảy phép thử đếm thẳng **số lượt đọc kho cho từng thao tác**, ngưỡng đặt **sát
số thật**: nới rộng cho dễ thở thì thêm một lượt thừa vẫn lọt, và phép thử thành vô dụng.

### 6a-3undetricies. NÚT "THỬ LẠI" PHẢI NHỚ ĐÚNG VIỆC CỦA NÓ (PG báo 27/08/2026)

Băng cảnh báo **nằm lại trên màn hình** sau khi em đã đi chỗ khác. Nút Thử lại trên đó
mà đọc "em đang xem gì" **lúc bấm** thì nó làm sai việc — và làm sai lặng lẽ.

**Ba chỗ dính cùng một kiểu:**

1. **Câu hỏng.** `boQuaCauHong` đọc `curSession` lúc bấm. Em thoát buổi ôn quá hạn, mở
   buổi hôm nay, rồi bấm Thử lại trên băng cũ → ghi tên từ của buổi CŨ vào buổi MỚI, và
   đẩy buổi MỚI nhảy một câu em **chưa hề trả lời**. Nay chốt buổi ngay lúc gặp câu
   hỏng, và kiểm lại **sau mỗi lượt đi mạng** (em có thể rời buổi trong lúc chờ).

2. **Một khoá chung cho mọi thẻ.** `_dangGhiDaXem` là một cờ true/false duy nhất. Em lật
   nhanh thẻ A rồi thẻ B: A đang lưu nên B thấy "đang bận" và quay ra ngay — **B không
   bao giờ được ghi nhận**, không dấu hiệu gì. Nay khoá theo từng từ (`Set`).

3. **Nút Thử lại của thẻ đọc thẻ đang xem.** A lưu lỗi, em chuyển sang B rồi bấm Thử
   lại → lưu **B**, còn A vẫn hỏng. Nay `ghiDaXemThe(wid, phien, viTri)` nhận tham số rõ
   ràng, chốt ngay lúc lật.

**Và một chỗ nuốt lỗi:** `fcNav` lưu vị trí bằng `.catch(() => {})`. Em lật tới thẻ 30
rồi tắt máy, hôm sau mở lại thấy quay về thẻ 5 mà không hiểu vì sao — công xem 25 thẻ
biến mất, im lặng. Nay có băng cảnh báo bền vững kèm nút Thử lại.

**Luật rút ra:** một nút Thử lại phải **mang theo đủ việc của nó** (từ nào, lượt nào, vị
trí nào) từ lúc sinh ra. Đọc trạng thái toàn cục lúc bấm là mặc định rằng em vẫn đứng
nguyên chỗ cũ — mà băng cảnh báo sinh ra chính vì em **không** đứng nguyên chỗ cũ.

⚠️ Kèm một chỗ tài liệu sai đã lâu: **chuỗi ngày học dùng `duChoChuoi`, KHÔNG phải
`xongBatBuoc`.** Xem 6b — code vẫn luôn đúng, chỉ có chú thích và tài liệu ghi sai.

### 6a-3tredetricies. "MẤT 30 GIÂY" — GỐC NẰM Ở KHO, KHÔNG Ở CODE (PG báo 27/08/2026)

PG báo lần thứ hai: cả trang em lẫn trang thầy/cô đều **siêu chậm**, trang thầy/cô gần
**30 giây** cho mọi tab. Và ba dữ kiện làm đổi hẳn chẩn đoán:

- **Bản deploy CŨ từ 24/08 cũng chậm y hệt.** → không phải do code mới.
- **Mở thẳng file `.html` trên máy cũng chậm.** → không phải Netlify.
- **"Chưa từng xảy ra trước đây."** → nó nặng dần theo thời gian.

Ba dữ kiện đó chỉ về một chỗ: **kho**. Và nó nặng dần vì **bảng `question_attempts`
mỗi tuần một dày thêm**.

⚠️ **Bài học cho chính tôi:** đợt trước tôi đo bằng **số lượt đọc** rồi tuyên bố đã
nhanh hơn. Số lượt đọc giảm thật, nhưng đó **không phải** chỗ đau. Đo sai thứ thì sửa
đúng cũng vô ích. Ba dữ kiện trên PG đưa ra mới là thứ khoanh được vùng.

**Hai gốc rễ, và chúng nhân với nhau:**

1. **Lọc theo cột KHÔNG CÓ CHỈ MỤC.** Ba câu nặng nhất của trang thầy/cô hỏi về **mọi
   em**, không lọc theo `student_id`:

   | Khoá đệm | Lọc theo |
   |---|---|
   | `att:14` · `att:30` | `answered_at >= …` |
   | `fod:all` | `is_first_of_day = true` + `answered_at >= …` |
   | `att:correct` | `result = 'correct'` — **không có lọc thời gian nào cả** |

   Bảng đã có chỉ mục `(student_id, answered_at)` — nhưng chỉ mục đó **chỉ giúp khi có
   lọc theo `student_id`**. Ba câu trên phải **quét toàn bộ bảng**.

2. **Lật trang bằng "bỏ qua N dòng".** `.range(30000, 30999)` **không** phải nhảy thẳng
   tới dòng 30000 — PostgreSQL vẫn duyệt rồi vứt đi 30000 dòng đầu. Lật 30 trang là
   duyệt lại bảng **30 lần**.

   Nhân hai thứ lại: 30 lần quét toàn bộ một bảng đang phình. Đó là 30 giây.

**Đã sửa, hai phía:**

- **Phía web (làm được ngay):** `fetchAllCo` nhận thêm `khoa` để lật trang **bằng mốc** —
  mỗi trang hỏi "cho tôi những dòng có `id` lớn hơn dòng cuối trang trước". Đó là một cú
  nhảy trong chỉ mục khoá chính. Tổng công sức cho cả N trang bằng đúng **một** lượt
  duyệt, thay vì N lượt. Chín câu đọc nặng nhất bên `admin.html` đã bật lối này.
- **Phía kho (cần PG dán):** `V19-MIGRATION-CHI-MUC-CHO-NHANH.sql` thêm bốn chỉ mục cho
  đúng những cột đang bị quét. Chỉ thêm chỉ mục, **không sửa một dòng dữ liệu nào**.

⚠️ **Bộ `MIGRATIONS` ở đầu `kiem-thu-sql.js` là danh sách CỐ ĐỊNH, không tự quét thư
mục.** Thêm file `.sql` mà quên thêm mục ở đó thì file ấy **không bao giờ được chạy
thử** — đúng cái bẫy của V17. Nên V19 được **cài thật** trên PostgreSQL tạm, rồi **đọc
lại `pg_indexes`** và **đọc kế hoạch truy vấn** (`explain`) để xem PostgreSQL có thật sự
dùng chỉ mục không, chứ không chỉ xem chỉ mục có tồn tại.

⚠️ Và dữ liệu cắm để thử phải **trải ra gần một năm**. Dồn hết vào 14 ngày thì cửa sổ 14
ngày lấy về toàn bộ bảng — lúc đó **quét cả bảng mới là kế hoạch đúng**, chỉ mục không
giúp gì, và phép thử đỏ oan. Đã dính thật ở lần viết đầu.

### 6a-4. Ảnh chụp mục ôn khi em học bài tập trước

Em chưa xong phần ôn, bấm **"Vẫn học bài tập"**, rồi làm trúng một từ đang đến hạn.
Bài tập trong bộ **vẫn** được tính là lượt đầu ngày và **vẫn** đẩy lịch ôn của từ đó ra
tương lai — **đúng thiết kế, không phải lỗi**.

Nhưng khi tải lại trang, `loadDueBuckets` tính lại từ đầu: từ đó không còn quá hạn, mà
cũng không có phiên `daily_review` nào giữ nó → **rời khỏi phần ôn bắt buộc**, em bỗng
"xong" một mục chưa hề vào ôn.

**Cách chữa:** `chupAnhMucOn(bk)` chụp bảng `word_id → mục` **trước khi** em vào bài
tập, cất trong `study_sessions.state.review_bucket_snapshot` của phiên `exercise`.
`loadDueBuckets` đọc cả nó (`gopAnhMucOn`).

- Không bảng mới, không phiên `daily_review` giả, **không** tính là đã ôn, **không** ghi
  dấu `flow`.
- Phiên `daily_review` **mạnh hơn** ảnh chụp — ảnh chỉ điền vào chỗ trống.
- Từ **mới** vừa học trong bộ không nằm trong ảnh → **không** bị kéo vào Ôn hôm nay.
- Từ PG **đã duyệt** cho nghỉ không bao giờ bị kéo về (`loadReviewBundle` đã loại nó).
- Vào phiên đang dở mà chưa có ảnh thì bổ sung, **giữ nguyên** các trường khác trong
  `state` (`outOfQ`…) và **kiểm tra lỗi ghi**.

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

### 6a-3quattuordetricies. ĐẾM SAI THỨ BỐN LẦN, RỒI MỚI ĐẾM ĐÚNG (PG báo 27/08/2026)

Đây là mục quan trọng nhất §6a. **Tôi đoán sai bốn lần liên tiếp** về cùng một chuyện,
và mỗi lần đều "sửa xong, phép thử xanh" — trong khi PG vẫn ngồi chờ 30 giây.

| Lần | Tôi bảo thủ phạm là | PG phản hồi |
|---|---|---|
| 1 | số câu truy vấn quá nhiều | giảm rồi, vẫn chậm |
| 2 | thiếu chỉ mục (V19) | chạy V19 rồi, vẫn chậm |
| 3 | máy chủ thư viện jsDelivr | ảnh chụp: thư viện tải **3 mili-giây** |
| 4 | bảng `question_attempts` phình to | kho chỉ **16 MB** |

**Thứ chấm dứt chuyện đoán mò là ba tấm ảnh bảng mạng của PG.** Dòng cuối cùng ghi:
`255 requests · 2.2 MB · Finish: 12.60 s`. Web đi hỏi kho **255 lần** cho một lần mở
trang. Mỗi lần hỏi tốn **hai** vòng mạng (xin phép CORS rồi mới lấy dữ liệu), từ Việt
Nam sang Supabase mỗi vòng vài trăm mili-giây.

⚠️ **VÌ SAO BỘ PHÉP THỬ KHÔNG BẮT ĐƯỢC — và đây là bài học thật:**
mọi phép thử tốc độ cũ đếm **số câu truy vấn** trên kho giả, mà kho giả chỉ có vài
dòng. Ngoài đời PostgREST **cắt cứng 1000 dòng mỗi lượt**, nên **một** câu truy vấn
trên bảng 12.000 dòng là **mười hai** lượt đi mạng. Phép thử đếm 7 và báo xanh; PG
chờ 255 lượt. **Đo sai thứ thì sửa đúng cũng vô ích.**

**Đo lại cho đúng** (kiem-thu.js, mục "SỐ LƯỢT ĐI MẠNG", dựng dữ liệu cỡ lớp của PG):

| Trang | trước | sau, kho chưa chạy V21 | sau, đã chạy V21 |
|---|---|---|---|
| Tổng quan | 47 | 13 | **6** |
| Lớp & Học sinh | 46 | 13 | **6** |
| Tiến độ | 36 | 11 | **4** |
| Bộ từ vựng | 14 | 7 | 7 |
| Kho câu hỏi | 3 | 3 | 3 |
| Trang chủ của em | 36 | 22 | 22 |

⚠️ **Con số này khớp đúng lời PG:** "Tất cả các trang ở admin đều chậm, **ngoại trừ
trang tiến độ và trang kho câu hỏi**." Đúng hai trang ít lượt nhất. (Tiến độ nhanh vì
PG luôn mở nó **sau** Tổng quan nên dùng lại bộ nhớ đệm 25 giây.)

**Ba chỗ sửa, theo thứ tự đóng góp:**

1. **V21 — ba hàm tóm tắt trả về MỘT dòng JSON.** Chốt "Max rows" đếm **số dòng**;
   một hàm trả một dòng chứa cả mảng thì không bị cắt. 12 lượt gộp còn 1.
   Web chưa chạy V21 vẫn chạy đúng, chỉ chậm — có đường lui, chuông nhắc.
2. **Bỏ lối bắn mò 8 lượt.** `fetchAllCo` cũ hễ trang đầu đầy là bắn ngay 8 truy vấn
   song song; phần lớn bảng chỉ còn một trang nữa nên 7 lượt về tay không. Nay tăng
   dần 1 → 2 → 4 → 8. Riêng trang chủ của em: 18 lượt còn 4.
3. **Xin 5000 dòng thay vì 1000.** Kèm lưới an toàn `daDoTran`: nhận về ít hơn số xin
   thì **hỏi thêm đúng một lượt** để phân biệt "hết rồi" với "máy chủ cắt bớt". Không
   có lưới ấy là đọc thiếu trong im lặng — lỗi tệ nhất của cả dự án.

**Hai lỗi tính SAI bị lộ ra trong lúc sửa** (cả hai đều do chính tôi gây ra):

- **Mức nhớ tính trên 5 lượt NGẪU NHIÊN.** Hôm 27/08 tôi đổi truy vấn `fod:all` sang
  `.order("id")` để lật trang bằng mốc. Nhưng `id` là uuid — sắp theo `id` là sắp
  **ngẫu nhiên**. `memoryPercentV3` lấy `.slice(0, 5)` tưởng là "5 lượt gần nhất",
  thật ra là "5 lượt bất kỳ trong 150 ngày". Ô "đã thuộc" của PG hiện số sai mà không
  có một dấu hiệu nào. Nay `fod_gan_day` sắp theo `answered_at desc` ngay dưới SQL,
  còn đường lui sắp lại theo thời gian.
- **Bí danh trùng tên cột trong `json_agg`.** Bản đầu của `fod_gan_day` đặt bí danh
  bảng con là `t` trong khi đã có cột cũng tên `t`. PostgreSQL gom **cột** chứ không
  gom **dòng**, nên hàm trả `[1,2,1,1]` thay vì mảng đối tượng — web nhận rác mà
  không có lỗi nào. **Phép thử SQL bắt được, và chỉ bắt được vì nó so từng con số
  chứ không chỉ hỏi "có chạy không".**

**Chốt lại cho người sau:** khi PG nói "chậm", đừng đoán. Con số phải đo là **số lượt
đi mạng với dữ liệu cỡ thật**, không phải số câu truy vấn trên kho giả.

---
### 6a-3quindetricies. PG GỌI ĐÚNG TÊN: PR #57 — ĐỌC THEO LÔ NỐI ĐUÔI NHAU

⚠️ **Đây là gốc rễ thật.** Mục 3quattuordetricies ở trên chữa được một phần (số lượt đi
mạng), nhưng vẫn chưa chạm tới chỗ đau. Chỗ đau là **thứ tự** các lượt ấy.

PG nói hai câu, và cả hai đều đúng:

> *"hình như là sau PR#57"* — đúng. Commit `a3d2484` (21/08) sinh ra `docTheoLo`, vào
> nhánh chính qua **PR #57, trộn ngày 24/08** — đúng bản deploy PG bảo là chậm.
>
> *"cả sáng nay vẫn rất bình thường"* — cũng đúng: nó **nặng dần theo số từ của em**,
> nên có ngưỡng, và hôm nay thì vượt ngưỡng.

**Code trông rất hiền:**

```js
for (const lo of chiaLo(ids)) {
  const kq = await fetchAllCo(() => build(lo));   // ⚠️ lô sau ĐỢI lô trước
  ...
}
```

Một em có 1.200 từ là **12 lô**. Mỗi lô một vòng đi-về, cộng thêm một vòng xin phép
CORS nữa, **nối đuôi nhau**. Đo lại: mở một bộ 1.200 từ tốn **38 lượt, sâu 12 nhịp chờ**
(12 lô × 3 bảng: srs_states, question_attempts, flashcard_marks).

**Dấu hiệu trong ảnh PG chụp — học đọc cho quen, vì nó rất đặc trưng:**

| Con số | Nghĩa |
|---|---|
| `262 requests · Finish: 6.7 min` | ≈ **một lượt mỗi 1,5 giây, đều đặn** → đang XẾP HÀNG |
| `DOMContentLoaded: 453 ms` | trang vẽ xong tức thì → **không phải Netlify, không phải file nặng** |
| hai lượt hiện **5,5 phút** | chúng đứng CUỐI hàng, không phải chúng nặng |
| `Preflight` mất 3,5 giây | preflight **không đụng vào kho** → không phải truy vấn nặng |

⚠️ **Nhìn cột "Time" mà kết luận truy vấn nặng là sai.** Cột ấy tính cả thời gian NẰM
CHỜ. Muốn biết truy vấn có nặng không thì nhìn dòng `Preflight`: nó không hỏi kho câu
nào cả, nên nó lâu bao nhiêu thì đó chính là thời gian xếp hàng.

**Đã sửa:** `docTheoLo` và hai vòng đọc theo lô khác trong `engine3.js` (`napCauHoiChoTu`,
phần đọc lượt theo phiên) chuyển sang `runPooled(..., 6)` — 12 nhịp chờ còn **2**.

⚠️ **Vòng lặp GHI vẫn để nối đuôi** (bulk assign, bulk publish, dời hạn hàng loạt): ghi
song song dễ giẫm khoá của nhau, mà chúng cũng không nằm trên đường mở trang.

⚠️ **Và chuông bị chặn hẳn.** PG cũng nghi đúng chỗ này: đo được **25–29 lượt cho MỘT
lần chuông chạy** — nhiều hơn bất kỳ tab nào, vì nó kéo gần như cả kho về trình duyệt
(toàn bộ `questions`, `word_senses`, `vocab_words`, và mọi lượt trả lời ĐÚNG từ ngày đầu
tiên, không có mốc thời gian nào). Trước đây nó chạy **hai nhịp, tự động, mỗi lần mở
trang quản trị**. Nay chỉ chạy khi PG **bấm vào chuông**. Ô "Việc cần xử lý" ở Tổng quan
hiện **"—"** cho tới lúc đó — chưa tính thì phải nói là chưa tính, không được hiện số 0.

**Bài học cho người sau:** `for (... of chiaLo(...)) await ...` là một cái bẫy. Nó đọc
xuôi tai, không có gì "sai", và mọi phép thử đều xanh vì kho giả chỉ có vài dòng nên
chỉ sinh ĐÚNG MỘT lô. Có phép thử canh rồi — tìm *"ĐỌC theo lô phải chạy SONG SONG"*.

---
### 6a-3sexdetricies. MỐC 2 GIÂY, VÀ VÌ SAO ĐẾM SỐ LƯỢT LÀ ĐO SAI

PG chốt 27/08/2026: *"tốc độ web tất cả các thao tác phải nhanh chóng, dưới khoảng
2s mỗi thao tác."*

⚠️ **Đếm số lượt đi mạng KHÔNG đủ** — đây là bài học đắt nhất của cả đợt. Bốn mươi
lượt chạy **song song** thì nhanh hơn hẳn mười lượt **nối đuôi nhau**. Thứ PG phải
ngồi chờ là **ĐỘ SÂU của chuỗi chờ**, không phải tổng số lượt.

Quy đổi để dễ nhớ: mỗi lượt thật từ VN sang Supabase mất khoảng **250ms** (một vòng
xin phép CORS + một vòng lấy dữ liệu), nên **2 giây ≈ 8 nhịp chờ**.

**Đo được sau đợt sửa** (kho đã chạy V21, độ trễ giả 25ms/lượt):

| Thao tác | nhịp chờ | ≈ giây thật |
|---|---|---|
| Tổng quan | 4,7 | 1,2s |
| Lớp & Học sinh | 5,1 | 1,3s |
| Bộ từ vựng | 4,8 | 1,2s |
| Tiến độ | 2,4 | 0,6s |
| Trang chủ của em | 5,6 | 1,4s |
| Ôn tập | 2,3 | 0,6s |
| Mở một bộ | 1,2 | 0,3s |

**Chỗ sửa thứ ba của đợt này: lệnh ghi xoá SẠCH bộ nhớ đệm.**

Trang chủ của em **ghi hai lần vào `study_sessions`** ngay trong lúc đang mở. Mỗi
lệnh ghi gọi `bustQueryCache()` + `xoaCacheBoThay()` xoá **toàn bộ** đệm, nên mọi
thứ đọc sau đó phải hỏi lại kho — cùng một bảng bị hỏi tới **ba lần** trong một lần
mở trang. Đó là 46 lượt, 2,3 giây.

Nhưng ghi vào `study_sessions` thì danh sách bộ từ, kho từ, câu hỏi... **không đổi
một chữ nào**. Nay mỗi mục trong đệm nhớ luôn **nó đọc bảng nào**
(`soiBangTrongKhiDoc`), và lệnh ghi chỉ xoá những mục có đụng tới bảng vừa ghi.

⚠️ **An toàn vẫn là mặc định:** gọi `bustQueryCache()` không kèm tên bảng thì vẫn
xoá sạch như cũ, và mục nào **không biết** mình đọc bảng gì (`nhoTam` nhận một hàm
bất kỳ, không soi được) cũng **luôn** bị xoá. Thà đọc lại thừa còn hơn hiện số cũ
sau khi vừa sửa dữ liệu.

**Hai phép thử bù cho nhau, đừng bỏ cái nào:**

| Phép thử | Bắt được gì | Không bắt được gì |
|---|---|---|
| *"ĐỌC theo lô phải chạy SONG SONG"* (soi mã nguồn) | vòng lặp `chiaLo` có `await` đọc bên trong | độ sâu của cả màn hình |
| *"mốc 2 giây"* (bấm giờ thật) | một lệnh ghi làm mọi thứ phải đọc lại | ca nhiều lô — kho giả không dựng lại được |

⚠️ Đã thử bẻ `docTheoLo` về nối đuôi nhau: mục *"mốc 2 giây"* **vẫn xanh**. Ghi ra
đây để người sau đừng tin nó quá mức.

---
### 6a-3septendetricies. THỨ TỰ ÔN LÀ LỜI KHUYÊN, KHÔNG PHẢI CỬA KHOÁ (PG chốt 27/08/2026)

PG báo: *"học sinh bấm vào ôn tập hôm nay thì bị chặn cứng, bắt phải hoàn thành quá hạn
1/2 ngày trước. Có thể báo và hướng học sinh sang đó, nhưng vẫn để cho học sinh option
được vào làm phần ôn tập hôm nay luôn nếu học sinh muốn."*

Màn hình cũ là **ngõ cụt**: chỉ có "làm mục kia" và "quay ra". Em muốn học phần hôm nay
thì không có đường nào.

**Nay:** vẫn khuyên làm mục quá hạn trước (nút xanh, nổi bật, kèm số từ đang nợ), nhưng
có thêm nút *"Vẫn làm … trước"*. Bấm nút đó thì `moMucOn(k, true)` →
`startReviewBucket(..., boQuaThuTu = true)` → engine cho đi tiếp.

⚠️ **Ba điều KHÔNG đổi, và đừng nới thêm:**

| Vẫn giữ | Vì sao |
|---|---|
| `coTheBatDauBucket` vẫn trả `duoc: false` | nó chỉ trả lời "thứ tự đã đủ chưa". Việc *có cho đi tiếp không* là của `_taoPhienOn`. Giữ hàm thuần một câu hỏi thì gợi ý ngoài giao diện và chốt chặn trong engine dùng chung đúng một luật. |
| Mặc định `boQuaThuTu = false` | không chỗ nào được bỏ qua thứ tự **lặng lẽ**. Phải là em bấm nút. |
| `xongFlowBatBuoc` vẫn soi **cả ba** mục | em chỉ được chọn THỨ TỰ, **không được bớt việc**. Làm mục hôm nay trước mà mục quá hạn còn nợ thì hôm nay **chưa** tính là học đủ, chuỗi ngày học chưa cộng. |

⚠️ Điều thứ ba là chỗ nguy hiểm nhất. Cho em chọn thứ tự là đúng; nhưng nếu vì thế mà
chuỗi ngày học tính "đã xong" trong khi mục quá hạn còn nguyên thì em **mất bài mà vẫn
được khen** — tệ hơn hẳn cái chặn cứng ban đầu. Có phép thử riêng canh đúng chuyện này
(*"làm hôm nay trước KHÔNG được tính là xong phần bắt buộc"*), đã bẻ code để chắc nó đỏ.

Màn hình cũng **nói thẳng cái giá**, không giấu: *"mục quá hạn vẫn còn đó, và hôm nay chỉ
tính là học đủ khi em làm xong cả hai."*

### 6a-3duodequadragies. CHUÔNG IM QUÁ HOÁ HỎNG (PG báo 28/08/2026)

PG gửi ảnh: *"tôi đã đợi khoảng 1 tiếng nhưng phần 'việc cần xử lý' vẫn không load thành công."*

Đúng, và **do tôi**. Ở §6a-3sexdetricies tôi chặn hẳn chuông để web nhanh lên. Nhưng ô
"Việc cần xử lý" ở Tổng quan lấy số **từ chính lượt chạy ấy**, nên nó đứng nguyên ở `—`
và khối bên dưới là mấy ô xám trống — **nhìn y hệt đang tải mãi không xong**. PG không có
cách nào biết là phải bấm 🔔.

Bài học: *"làm ít lượt đi mạng"* không được đổi bằng *"một ô trên màn hình đứng im mãi
mãi"*. Nhanh mà trông như hỏng thì vẫn là hỏng.

**Nay:** nhịp một tự chạy lại, nhưng khác bản gốc ở ba điểm — chỉ **một** nhịp (nhịp
hai, lượt quét toàn bộ lịch sử trả lời để tìm em "hết câu", vẫn chỉ chạy khi bấm chuông),
**đợi lúc trình duyệt rảnh** nên không giành đường với màn hình PG đang nhìn, và bốn lượt
đọc-cả-bảng của nó đã chuyển sang lật trang bằng mốc. Đo được: **18 lượt → 14**.

Phép thử cũ tên là *"chuông KHÔNG được tự chạy lúc mở trang"* — đã đổi thành *"chuông chỉ
chạy MỘT nhịp lúc mở trang, và phải đợi lúc rảnh"*, và canh cả ba điều trên. Đã bẻ code
ba kiểu để chắc nó đỏ.

---
### 6a-3undequadragies. HÀM BỌC CHỐNG-QUÊN-XOÁ-ĐỆM CHỈ BỌC MỘT NỬA (PG báo 28/08/2026)

Em làm xong lượt 1, bấm "Làm lượt tiếp — chỉ câu sai" ngay lập tức → web báo **hết câu**.

Gói dữ liệu của em ở một bộ (khoá `bundle:em:bộ`) được nhớ tạm 25 giây. Cả dự án dựa vào
một lời hứa: *"mọi lệnh GHI đều gọi `bustQueryCache()`"*. Hàm bọc ấy ở `common.js` bọc
`sb.from(...)`. Nhưng **kho đã chạy V15 trở lên thì đường ghi CHÍNH là `sb.rpc(...)`** —
nó không đi qua hàm bọc lần nào. Lời hứa đúng với đường cũ, sai với đường đang chạy thật.

Đây là kiểu lỗi khó thấy nhất: không ai viết sai dòng nào cả, chỉ là một cái lưới an toàn
**không phủ hết** mặt sàn, và phần không phủ lại đúng là phần đang dùng.

**Nay:** lưu xong thì gọi `xoaGoiCuaEm(studentId, setId)` — xoá **đúng một khoá** ấy.
⚠️ Không xoá sạch cả bộ đệm: đó chính là thứ vừa phải sửa cả tuần vì web chậm phát điên.
Buổi ÔN trải trên nhiều bộ (`session.set_id` rỗng) nên xoá mọi gói **của riêng em ấy**,
vẫn không đụng tới gói của em khác.

⚠️ **Và kho giả trong bộ kiểm thử nay có cả hai hàm V16** (mở phiên, ghi tiến độ). Trước
đó nó không có, nên mọi phép thử đều lùi về đường `sb.from` cũ — đường đó *tiện tay xoá hộ*
bộ nhớ đệm, và lỗi này **không bao giờ hiện ra trong phép thử** dù PG gặp nó hằng ngày.
**Kho giả không tả đúng kho thật thì phép thử xanh cũng vô nghĩa.**

---
### 6a-3quadragies. BỐN CHỖ WEB NÓI SAI SỰ THẬT (28/08/2026)

Bốn lỗi khác nhau, cùng một hình dạng: **web nói một câu không đúng, và không ai biết**.

| Chỗ | Câu web nói | Sự thật |
|---|---|---|
| Lật thẻ nhanh A rồi B | "đã xem 1/20" sau khi tải lại trang | em đã xem 20 thẻ; hai lượt ghi chen nhau và `state.marks` bị **thay nguyên cụm** chứ không trộn |
| Báo cáo tuần gửi phụ huynh | "số em có học: 4/4" | ba em chỉ bấm **một câu** cả tuần. Mốc 10 câu/ngày (`laNgayCoHoc`) đã là luật chung của cả web từ 26/08, riêng chỗ này bị bỏ quên — mà đây lại là chỗ đi ra ngoài nhà trường |
| Ghi dấu ngày học / ngày nghỉ hụt | *(không nói gì cả)* | chuỗi 30 ngày của em vừa đứt. Chỉ có `console.warn`, mà em không mở bảng điều khiển trình duyệt bao giờ |
| Mượn từ làm nhiễu bị rớt mạng | "hết câu mới — đã báo giáo viên bổ sung" | thầy/cô soạn đủ rồi. Tệ hơn: nó còn ghi cờ *thiếu nội dung* lên chuông của PG, đẩy PG đi tìm một thứ không tồn tại |

**Cách chữa, và ba thứ KHÔNG được đổi lấy:**

- **Thẻ ghi nhớ** → mọi lượt ghi của màn thẻ **xếp hàng một** (`xepHangGhiThe`), và danh
  sách dấu được lấy **ngay lúc gửi** chứ không chụp trước. ⚠️ *Không tốn thêm lượt đi
  mạng nào* — vẫn đúng từng ấy lệnh, chỉ khác là đi nối đuôi thay vì chen nhau (phép thử
  đếm: 2 thẻ = 6 lượt, y như trước).
- **Báo cáo tuần** → "có học" = có ít nhất **một ngày làm đủ 10 câu**; **ngày nghỉ**
  (kho không giao gì) không còn bị tính là "im ắng", và cũng **không** được tính ngược
  thành "có học" — em có ngồi làm bài đâu. ⚠️ Thêm đúng **một** lượt đọc cho **cả trường**,
  không phải mỗi em một lượt.
- **Dấu ngày học / ngày nghỉ** → băng cảnh báo **dai** kèm nút Thử lại, **giữ nguyên màn
  hình** em đang xem (bài đã lưu xong từ trước; làm vỡ màn hình kết quả vì một việc phụ là
  đổi lỗi nhỏ lấy lỗi to). ⚠️ **KHÔNG tự thử lại** — không hẹn giờ, không dò mạng định kỳ,
  không vòng lặp. Mạng đang yếu mà web cứ tự bắn lại là làm nó yếu thêm. Có phép thử soi
  đúng chuyện đó.
- **Nguồn nhiễu** → `napNguonNhieu` trả về **cả lý do**, và **không nhớ lại một lượt đọc
  hụt**. Những từ kẹt vì lỗi mạng đi vào `thieuViLoi`, **không** lẫn vào `outOfQ`. Màn hình
  nói *"Chưa tải được lựa chọn"* kèm nút Thử lại.

⚠️ Cả bốn đều có phép thử **hành vi** (không soi chữ trong code), và cả bốn đã được bẻ
code để chắc là chúng đỏ trước khi sửa.

---
### 6a-3unquadragies. ĐỪNG ĐOÁN KHO ĐANG Ở BẢN MẤY (28/08/2026)

Ba chỗ cùng đoán, và cùng đoán sai theo thời gian:

1. `khoThieuFile` tính `Number(banKho) || 0`. Kho trả về rỗng hay một giá trị lạ cũng
   thành **bản 0**, và chuông tuyên bố chắc nịch *"kho đang ở bản cũ hơn 13, còn 9 file
   phải dán"*. PG dán lại cả chồng file cho một cái kho vốn đã đủ. **Không biết thì phải
   nói là không biết** — nay trả `{ chuaBiet: true }` và chuông nói đúng câu đó.
2. Lời nhắc thiếu file luôn kèm câu *"chưa dán thì một phần kết quả học của các em bị kho
   lặng lẽ bỏ qua"*. Đúng với **V13–V18**; **sai hẳn với V19–V21** — chúng chỉ là chỉ mục
   và hàm đếm sẵn, chưa dán thì web **chậm hơn**, không mất gì. Nay hai loại nói hai câu
   (`KHO_BAN_CHI_TOC_DO`), và mức cảnh báo cũng hạ từ đỏ xuống vàng.
3. Tài liệu tự ghi số bản: bảng "sáu điều chốt" ghi *"Kho đang ở bản 18"*, KHO-THAT.md §8
   mở đầu bằng *"kho đang ở bản 18, V19 đang chờ"* trong khi bảng ngay dưới nó nói V19 đã
   chạy. **Phép thử còn bắt tài liệu phải ghi con số ấy.** Nay ngược lại: phép thử **cấm**
   cắm cứng số bản, và đòi tài liệu chỉ cách **hỏi kho** (`select phien_ban_ghi_luot();`).

⚠️ **Doạ sai một lần là lần sau PG bỏ qua cả lời nhắc thật** — mà lời nhắc thật chính là
thứ đã cứu vụ V18 nằm im trong repo cả ngày (§6a-3octodecies).

**Cùng dịp, dọn nốt một câu sai đã sống lâu:** §4.5 ghi *"`looksMastered` dùng cho MỌI chỗ
hiển thị, cả trang học sinh lẫn trang quản trị"*. Mã nguồn đã đổi từ lâu — trang thầy/cô
dùng chuẩn **chặt bậc 5** (`nhomTuChoGiaoVien`), mốc mềm 75% **chỉ còn ở trang của em**.
Chính bộ phép thử này có mục *"trang thầy/cô KHÔNG còn chỗ nào dùng ngưỡng mềm 75%"* nói
ngược lại tài liệu, và một mục khác còn **mang cái tên sai ấy**. Đã sửa cả tài liệu lẫn
tên phép thử, và thêm một phép thử canh để câu ấy không mọc lại.

### 6a-3duoquadragies. "BAD REQUEST" LÀ URL QUÁ DÀI, VÀ NÓ CÒN LÀM CẢ TRANG CHẬM (PG báo 31/08/2026)

PG gửi hai ảnh. Ảnh cửa sổ: chọn **1.418 từ**, bấm "Bỏ qua 1 tuần" →
**"Không lưu được: Bad Request"**. Ảnh mạng: trang thầy/cô **124 lượt gọi, xong sau 3 PHÚT**.

Hai ảnh là **một lỗi**.

`.in("id", ids)` được PostgREST dịch thành chuỗi trên URL. 1.418 mã × 37 ký tự
≈ **52.000 ký tự**, gấp sáu lần trần ~8 KB của cổng Supabase. Máy chủ từ chối trước cả
khi nhìn tới câu lệnh. Và ảnh mạng cho thấy lượt ghi ấy được **gửi lại nhiều lần**, mỗi
lần giữ một kết nối **30–46 giây**. Trình duyệt chỉ có khoảng sáu kết nối, nên mọi thứ
khác trên trang xếp hàng sau nó — kể cả những lượt OPTIONS xin phép CORS, vốn không hề
đụng tới cơ sở dữ liệu, mà ảnh đo được 20 giây.

⚠️ **`docTheoLo` đã lo phần ĐỌC từ lâu. Phần GHI thì chưa ai lo.** Nay có `ghiTheoLo`,
và **11 chỗ** đã chuyển sang dùng: tự cho nghỉ · duyệt bỏ từ · Bỏ qua 1 tuần · duyệt bỏ
hàng loạt · xoá bộ · xoá từ · xoá nghĩa thừa · xoá câu hỏi · giao thêm từ · hai lệnh cập
nhật hàng loạt ở bảng tiến độ.

⚠️ **Kho giả VỐN ĐÃ mô phỏng trần ấy** (`MAX_IN`) từ lâu — chỉ là chưa mục nào bấm các
nút ghi hàng loạt với số mã đủ lớn. **Cơ chế có sẵn mà không ai kéo cò.** Bài học lặp
lại lần thứ ba trong dự án này: một cái lưới an toàn không được thử thì không biết nó
có phủ tới đâu.

---
### 6a-3trequadragies. HAI LƯỢT ĐỌC Y HỆT NHAU, CÁCH NHAU VÀI GIÂY (31/08/2026)

Đo trên đúng cỡ dữ liệu của PG (32 em · 3.000 từ · 25 bộ · 30.000 dòng `srs_states`),
đếm **cả phiên** như DevTools đếm:

| | Trước | Sau |
|---|---|---|
| Mở trang học sinh rồi bấm sang Ôn tập | **69 lượt** | **36 lượt** |

69 × ~1,75 (mỗi URL mới còn kèm một lượt OPTIONS) ≈ **121** — đúng con số trên ảnh PG chụp.

**Ba chỗ, cả ba đều là "trả tiền hai lần cho cùng một thứ":**

1. **`showReviewHub` gọi thẳng `loadDueBuckets`** thay vì `layBuckets()`. Gói ôn tập tốn
   27 lượt (8 lô lịch sử trả lời + 8 lô dấu thẻ + 4 trang danh sách từ + …). Trang chủ
   vừa trả tiền cho đúng 27 lượt ấy xong. Chú thích ở chỗ nạp ngầm **đã hứa** "em bấm
   sang Ôn tập thì layBuckets() vẫn được gọi ở đó và dùng chung đúng một lượt đi mạng" —
   lời hứa đúng, chỉ là màn Ôn tập không gọi `layBuckets`. Nay **cả ba** chỗ đi qua một cửa.
2. **`flashcard_marks` bị chia lô theo `word_id`.** `ids` là mọi từ đến hạn của em (~800 mã)
   → **8 lượt** chỉ để lấy về một danh sách `word_id`. Mà `.eq("student_id", …)` đã hẹp
   sẵn rồi: mỗi em mỗi từ đúng một dòng. Nay đọc thẳng, lọc bằng JS: **1 lượt thay cho 8**.
   Cùng lối nghĩ với chú thích "TUYỆT ĐỐI KHÔNG lọc thêm `.in(word_id)`" ở `getSetStats`.
3. **Hai câu quét cả bảng `vocab_words` vẫn lật trang bằng `.range()`.** Ảnh PG: một trang
   mất **7,5 giây**. `.range(2000, 2999)` bắt PostgreSQL duyệt rồi vứt đi 2.000 dòng đầu.
   Nay lật bằng **mốc** (`docTheoLo(..., "id")`) — một cú nhảy trong chỉ mục khoá chính.

⚠️ **Lối mốc KHÔNG phải lúc nào cũng tốt hơn.** Nó phải hỏi thêm một lượt nữa để chắc đã
hết (xem `daDoTran`), nên với bảng nhỏ nó **đắt hơn**: 2 lượt thay vì 1. Chỉ dùng cho
những câu quét cả bảng. Đã thử áp cho lượt đọc `srs_states` của MỘT bộ và phép thử
"mở một bộ từ chỉ được đọc kho tối đa 4 lượt" bắt được ngay — đã rút lại.

---
### 6a-3quattuorquadragies. KHO GIẢ NHẬN `.order()` RỒI VỨT ĐI (31/08/2026)

Sửa xong mục trên thì bốn phép thử đỏ, kiểu "bộ thử phải có 2 từ, đang là 3" — **dữ liệu
bị nhân đôi**.

Gốc: kho giả viết `order() { return this; }`. Nó nhận lệnh sắp xếp rồi bỏ qua.

Nghĩa là **cả một cơ chế chưa từng được kiểm chứng**: lối lật trang bằng mốc lấy mã của
DÒNG CUỐI trang này làm mốc cho trang sau. Kho không sắp thì "dòng cuối" không phải mã
lớn nhất, và trang sau lấy lại đúng những dòng vừa lấy. Trên kho thật PostgREST luôn sắp,
nên bốn lượt đọc lật-trang-bằng-mốc đã có sẵn trong trang thầy/cô (`questions`,
`words:min`, `senses:min`, `att:correct`) **chạy đúng do may**, không do được canh.

Nay kho giả sắp thật, theo đúng thứ tự gọi và ổn định. Kèm hai phép thử: một mục đọc dữ
liệu **cố tình xáo trộn** qua từng trang 2 dòng và đòi không trùng không sót, một mục
canh chính hàm `order()` của kho giả để không ai đưa nó về `return this` nữa.

⚠️ Đây là **lần thứ hai trong hai ngày** kho giả nói sai về kho thật (lần trước: thiếu
hai hàm V16, xem §6a-3undequadragies). **Kho giả không tả đúng kho thật thì phép thử xanh
cũng vô nghĩa** — khi một phép thử đỏ bất ngờ, hãy hỏi "kho giả có đang nói thật không"
trước khi hỏi "code sai chỗ nào".

---
### 6a-3quinquadragies. CÒN LẠI GÌ, VÀ VÌ SAO TÔI CHƯA LÀM (31/08/2026)

PG muốn **mọi thứ dưới 5 giây**. Sau các sửa trên, trang học sinh còn **36 lượt** (≈63 kèm
OPTIONS). Trên đường truyền của PG (đo được ~1,7 giây mỗi vòng đi-về, sáu kết nối song
song) thì đó vẫn chưa phải 5 giây. **Chưa đạt, và tôi nói thẳng thay vì báo xong.**

Chỗ đắt nhất còn lại, và vì sao tôi **không** tự ý sửa:

> `loadReviewBundle` tải **mọi từ của mọi bộ em nhìn thấy**, kèm nghĩa và từ đồng nghĩa —
> 3.000 từ, khoảng 2,8 MB — trong khi mỗi buổi ôn chỉ dùng tối đa 50 từ (`CAP_ON_TAP`).
> Danh sách đầy đủ ấy dùng làm **nguồn phương án nhiễu** (`buckets.all`) và để đếm.

Cắt nó xuống là đụng vào **cách máy ra đề**: phương án nhiễu hẹp lại thì câu hỏi dễ đoán
hơn, và `example_sentence` trong gói ấy còn được sáu chỗ trên màn hình em dùng để hiện
"Vd: …". Đây đúng loại thay đổi mà dự án này đã trả giá nhiều lần khi làm vội. Phải hỏi
PG trước, và phải có phép thử chứng minh chất lượng câu hỏi không đổi.

### Ba thứ đã THỬ và ĐO, rồi RÚT LẠI — đừng làm lại

⚠️ **Ghi ra đây vì cả ba đều "nghe rất hợp lý".** Không có phần này thì người sau lại
làm đúng ba việc ấy, mất một buổi, rồi tự phát hiện ra như tôi.

| Đã thử | Đo được | Vì sao rút |
|---|---|---|
| Cho `getSetStats` **dùng chung** lượt đọc từ của `loadReviewBundle` (một hàm, đệm bằng `nhoTam`) | **4,17 MB → 5,63 MB**, số lượt KHÔNG giảm | Hai chỗ gọi chạy SONG SONG, mà trang chủ có ghi (dấu ngày nghỉ / dấu flow) xen vào giữa — mọi lệnh ghi đều xoá sạch mục `nhoTam` (chúng không biết mình đọc bảng nào). Trượt đệm là chỗ nhẹ (`id,set_id`, 0,43 MB) đọc luôn bản NẶNG (1,90 MB). Đắt hơn hẳn. |
| Cắt bớt cột của câu đọc nặng (bỏ `example_sentence`, `image_url`, `created_at`) rồi nạp riêng cho ~50 từ vào buổi | Tiết kiệm ~0,5 MB **thô** ≈ 0,1 MB sau nén, đổi lấy **+2 lượt đi mạng** | Trên đường truyền của PG một lượt đi-về tốn ~1,7 giây, còn 0,1 MB thì gần như không thấy. **Đổi byte lấy lượt là lỗ.** |
| Nới `chiaLo` từ 100 lên 150–190 | 8 lô → 6 lô | Ăn gần hết phần dư an toàn của trần URL (~198 mã cho câu đọc lịch sử) để đổi 2 lượt. Không đáng — xem §6a-3duoquadragies. |

⚠️ **Bài học chung: trên đường truyền của PG, SỐ LƯỢT ĐI MẠNG đắt hơn SỐ BYTE rất nhiều.**
Đo được: 4,17 MB cho 36 lượt. Bớt được 1 MB mà thêm một lượt là lỗ. Mọi ý tưởng "tải nhẹ
đi" phải kiểm lại bằng câu hỏi: *nó thêm hay bớt bao nhiêu lượt đi-về?*

**Chỗ đắt thứ hai, dễ làm hơn nhưng vẫn phải hỏi:** `docLichSuOn` đọc lịch sử trả lời cho
**mọi từ đến hạn** (~800 mã → **8 lô**), trong khi mỗi ngày em chỉ học tối đa 3 mục × 50 từ.
Nếu đọc **sau** khi đã cắt theo `CAP_ON_TAP` thì còn 2 lô. Nhưng `correctQDate` là thứ
quyết định "câu này em trả lời đúng rồi, đừng hỏi lại" — thiếu một mục là em gặp lại câu
vừa làm đúng. Phải đổi thứ tự giữa `loadReviewBundle` và `loadDueBuckets`, và phải có phép
thử chứng minh không mục nào của `correctQDate` biến mất.

⚠️ **Đừng chữa hai chỗ này bằng cách nới `chiaLo`.** Trần URL ~8 KB cho khoảng **198 mã**
với câu đọc lịch sử; con số 100 hiện nay là **cố ý để dư một nửa**. Nới lên 150 chỉ bớt
được 2 lượt mà ăn hết phần dư — không đáng.

### Một nút bấm MIỄN PHÍ mà không phải sửa dòng code nào

Supabase → **Settings → API → "Max rows"**, mặc định **1000**. Nâng lên **5000**:

| | Max rows 1000 | Max rows 5000 |
|---|---|---|
| Trang học sinh (cả phiên) | 36 lượt | **32 lượt** |
| Trang thầy/cô (mở trang) | 22 lượt | **16 lượt** |
| Riêng chuông nhịp 1 | 20 lượt | **14 lượt** |

⚠️ **An toàn, đã soi từng chỗ:** `docHetTrang` và nhánh không-mốc của `fetchAllCo` đều
hỏi bằng `.range(0, 999)` nên không đổi gì; chỉ nhánh lật-trang-bằng-mốc (`XIN_MOI_LUOT
= 5000`) là được lợi, và nó đã có sẵn lưới `daDoTran` để không nhầm "trang ngắn" với
"hết dữ liệu". Không chỗ nào trong web cắm cứng con số 1000 làm dấu hiệu bị cắt.

### 6a-3sexquadragies. HAI VIỆC PG CHỐT "LÀM CẢ HAI" (31/08/2026)

PG hỏi lại một câu rất đúng: *"tôi đã cho sẵn đề rồi mà nhỉ, tại sao lại động vào cách
ra đề?"* — và tôi đã diễn đạt sai. **Đề là của PG.** Câu hỏi, câu ví dụ, nghĩa: PG soạn
hết. Thứ máy tự làm chỉ là **3 phương án SAI** trong câu trắc nghiệm, lấy nghĩa của các
từ khác trong kho làm mồi nhử. Đó là lý do duy nhất trang học sinh phải tải danh sách từ
của mọi bộ.

**Việc 1 — đọc lịch sử trả lời SAU khi đã cắt trần 50 từ.** Xem §6a-3quinquadragies để
biết vì sao nó đắt. Kết quả: 8 lượt đi mạng còn 1, trang học sinh 36 → 29.

⚠️ Chỗ nguy hiểm nhất và cách bịt: danh sách nạp lịch sử **không chỉ** là ba mục đã cắt,
mà cộng thêm những từ đã được phục vụ trong buổi ôn **hôm nay** — vòng làm lại (2-3) lấy
từ `buckets.allDue` chứ không lấy từ mục đã cắt. Thiếu một từ thì **không có lỗi nào nổ
ra**, chỉ âm thầm sai. Có phép thử dựng 140 từ rải đủ **cả ba mục**, chạy `loadDueBuckets`
thật rồi **so từng khoá** với bản tự tính từ toàn bộ lịch sử trong kho.

**Việc 2 — V22: một hàm SQL tóm tắt nội dung cho chuông.**

| | Chưa dán V22 | Đã dán V22 |
|---|---|---|
| Mở trang thầy/cô | 23 lượt | **11 lượt** |
| Riêng chuông nhịp một | 20 lượt | **9 lượt** |

Chuông quét ba bảng (`questions` · `vocab_words` · `word_senses`), mỗi bảng 3.000 dòng =
4 lượt vì PostgREST cắt cứng 1000 dòng. Cả ba chỉ để trả lời mấy câu **đếm**. Hàm V22
trả về **một dòng** chứa cả mảng, nên thoát hẳn chốt ấy — đúng mẹo của V21.

⚠️ **Hàm SQL chỉ ĐẾM và GOM, không biết luật nghiệp vụ nào.** Ngưỡng "ít câu quá thì
cảnh báo", luật "từ chỉ khác từ loại thì bỏ qua" (`kieuDaNghia`) vẫn nằm nguyên ở
JavaScript. Chép luật xuống SQL là mở đường cho hai bản lệch nhau.

---
### 6a-3septenquadragies. MỘT CỜ CHUNG CHO NHIỀU HÀM — LỖI TÔI TỰ GÂY RA VÀ TỰ ĐO ĐƯỢC

Thêm V22 xong, đo lại thì trang Tổng quan **nhảy từ 6 lượt lên 96**.

Gốc: `_coHamTomTat` là **một cờ chung** cho mọi hàm tóm tắt. Kho của PG đang ở V21 — có
đủ ba hàm V21 — nhưng chưa có hàm V22. Lần hỏi hàm V22 đầu tiên latch cờ chung thành
`false`, và từ đó **ba hàm V21 cũng bị bỏ qua**.

⚠️ **Nghĩa là mỗi lần thêm một file migration mới, kho của người CHƯA KỊP DÁN nó sẽ chậm
hẳn đi.** Hồi quy im lặng, không lỗi nào nổ ra, và nó đánh đúng vào người dùng đang ở
trạng thái bình thường nhất. Nay mỗi tên hàm nhớ riêng (`_coHamTomTat[ten]`), kèm phép
thử: hỏi hàm chưa có xong thì hàm đã có **vẫn phải được dùng**.

⚠️ **Cái giá còn lại, nói thẳng:** kho chưa dán V22 thì mỗi lần mở trang thầy/cô tốn
**thêm đúng một lượt** để hỏi thăm hàm ấy (22 → 23). Nó biến mất ngay khi PG dán file.

---
### 6a-3duodequinquagies. PHÉP THỬ "HAI ĐƯỜNG PHẢI CHO CÙNG MỘT KẾT QUẢ" BẮT ĐƯỢC LỖI THẬT

Mọi hàm tóm tắt đều có **hai đường**: kho đã chạy migration thì gọi hàm, chưa chạy thì
đọc bảng thô. Hai đường cho hai kết quả khác nhau là **con số trên màn hình đổi ngay lúc
PG dán file**, mà không màn hình nào kêu lên được.

Nên V22 có một phép thử gọi `docNoiDungTu()` **hai lần** — một lần có hàm, một lần không —
rồi **so từng chữ**. Nó bắt được ngay hai chuyện tôi làm sai:

1. Tôi lỡ bỏ cột `sense_id` khỏi câu đọc của đường lui (để hai chỗ dùng chung khoá đệm
   `"questions"` có cùng bộ cột). Hậu quả: đường lui không tính được cờ "nghĩa này đã có
   câu riêng", nên chuông báo **nhầm** là mọi nghĩa đều chưa gắn câu — và chỉ nhầm khi
   kho **chưa** chạy V22, tức đúng lúc không ai ngờ tới.
2. Hai đường dựng đối tượng theo **thứ tự trường khác nhau** (`{...se, word_id}` đặt
   `word_id` xuống cuối). Cùng dữ liệu, khác hình dạng — không sai ngay nhưng là cái bẫy
   cho người sau. Đã dựng từng trường một, đúng thứ tự, ở cả hai đường.

⚠️ Bài học: với mọi hàm tóm tắt sau này, **phép thử đầu tiên phải là "hai đường cho cùng
một kết quả"**, không phải "hàm chạy được".

### 6a-3undequinquagies. ĐỢT GIAO DIỆN 02/09/2026 — MƯỜI VIỆC PG GỬI KÈM 9 ẢNH

Đợt này không có gì về tốc độ. Toàn bộ là **giao diện và một luật**. Ghi lại những chỗ
người sau dễ làm ngược lại.

**1. Đường lui sau bài ôn.** Trước đây mọi lối ra khỏi bài ôn đều đổ về **trang chủ**.
Em đang duyệt danh sách từ của mục "quá hạn 1 ngày", bấm làm bài, xong bị ném về trang
chủ và phải bấm ba lần mới quay lại chỗ cũ.
Nay `nhoDuongLui()` ghi lại nơi em đi vào, `veChoCu()` là **cửa duy nhất** cho mọi lối ra
(thoát giữa chừng · làm xong · màn hình "hết từ" · lỗi mạng).
> ⚠️ **Chỉ ghi khi em đang ở màn hình thật.** `moMucOn` còn được gọi từ NGAY TRONG phiên
> (nút "Làm lại từ sai", nút "Làm mục quá hạn trước"). Ghi đè lúc đó là xoá mất nơi em
> thật sự đi vào — và em lại bị ném về trang chủ y như cũ. Có phép thử canh đúng chỗ này.

**2. Màn hình xong bài: hai tầng nút.** Hàng trên = **làm gì tiếp** (làm lại từ sai · sang
mục ôn còn dở · flashcard). Hàng dưới = **đi đâu** (ba nơi quay về). Trước đây trộn chung
một hàng và không có nút nào sang mục ôn còn lại.
> Nút mời sang mục khác hỏi đúng `xongBatBuoc` — cùng một luật mà trang chủ và Trung tâm
> ôn tập đang hỏi. Không dựng luật riêng ở màn hình kết quả.

**3–5. Ô chỉ số: sáu ô còn bốn.** Bỏ "Câu đã làm" (tổng thô) và "Xu hướng" (phần trăm nhảy
loạn khi mẫu nhỏ). Bỏ luôn **dòng chữ nhỏ dưới mỗi ô** — sáu ô × ba dòng chữ là một bức
tường chữ đặt ngay trên biểu đồ. Hai ô có luật cần giải thích ("Đạt chuỗi", "Ngày học")
đổi sang **icon `?`** rê chuột mới hiện.
Thầy/cô xem **cả lớp** thì ô "Đạt chuỗi" **biến mất hẳn** (trước đây hiện "—", chiếm một ô
chỉ để nói "tôi không biết"), thay bằng hai ô thầy/cô dùng được: **Em im ắng** và **Từ quá
hạn/em**. Hai ô ấy tính theo **hôm nay**, không đổi theo nút 7/14/30 ngày — nên bắt buộc
phải nói ra trong dấu `?`.

**LUẬT ĐỔI — "Ngày học" (PG chốt ngưỡng 20 từ).** Đây là chỗ duy nhất trong đợt này đụng
tới thuật toán, và nó đã **đảo ba lần**:

| Bản | Luật | Vì sao bỏ |
|---|---|---|
| 1 | Ngày rảnh đếm luôn vào "Ngày học" | Em nghỉ hẳn cả tuần mà tuần đó kho không giao gì thì ô này ghi "7/7" — đúng ô thầy/cô nhìn để tìm em im ắng lại là ô nói dối |
| 2 (26/08) | Ngày rảnh **không bao giờ** là ngày học | Hỏng ở đầu kia: em chăm, đã học 200 từ, hôm đó kho thật sự không có gì để ôn — em vào web rồi vẫn mất "ngày học" |
| 3 (02/09, đang chạy) | Ngày rảnh **là** ngày học, **nếu** em đang có ≥ **20 từ đang học** | — |

Ngưỡng 20 chặn đúng hai nhóm mà bản 1 khoe nhầm: em mới và em bỏ học. Trước đợt này
**không hề có ngưỡng nào** — PG tưởng đã ra luật rồi, thực ra chưa; tôi phải nói thẳng
chuyện đó trước khi sửa.
> ⚠️ **Số từ đang học là số của HÔM NAY, không phải của từng ngày trong quá khứ.** Kho chỉ
> giữ bậc hiện tại của mỗi từ, không giữ lịch sử bậc theo ngày. Sai lệch chỉ theo một
> chiều và vô hại (số từ đang học chỉ tăng dần), nhưng **phải nói ra** — đã ghi thẳng
> trong chú thích ở `chartKpis`. Muốn chính xác từng ngày thì phải ghi con số ấy vào
> dòng `visit` lúc tạo, tức là thêm một file SQL. Chưa đáng.
>
> ⚠️ `laNgayCoHoc(soCau, ngayRanhDuTu)` là **một hàm duy nhất** cho cả web. Chỗ nào không
> biết hôm đó có phải ngày rảnh không thì **bỏ trống tham số thứ hai** và luật quay về
> mốc 10 câu — đếm hụt vài ngày là sai về phía an toàn, đoán bừa mới nguy hiểm.

**7. Biểu đồ: bỏ hai trục, tách thành hai ô.** Bản cũ vẽ **cột "số câu" theo trục trái** và
**đường "% đúng" theo trục phải** trên cùng một khung. Đó là lỗi kinh điển của biểu đồ:
chỗ đường cắt cột **không có nghĩa gì cả**, nhưng mắt người luôn đọc ra một mối liên hệ.
Đổi thang một bên là "câu chuyện" đổi hẳn dù số liệu y nguyên.
Nay **hai ô chồng nhau dùng chung một trục ngày**: ô trên (cao hơn) là số câu — vùng tô
mượt; ô dưới là % đúng — đường mượt trên thang cố định 0–100% có vạch mốc 80%.
> ⚠️ Đường cong mượt **phải kẹp điểm điều khiển** trong khoảng của hai đầu đoạn. Không kẹp
> thì một ngày 0 câu nằm giữa hai ngày nhiều câu bị vẽ võng xuống **dưới 0** — biểu đồ nói
> em làm số câu âm. Có phép thử riêng canh đúng chuyện đó.
>
> ⚠️ Màu chỉ là **kênh phụ** cho chấm "% đúng". Đo bằng máy (`scripts/validate_palette.js`
> của bộ hướng dẫn dataviz): ở giao diện **sáng**, cam `#b45309` và đỏ `#dc2626` chỉ cách
> nhau ΔE **9.9** (mắt thường) và **2.8** (mù màu đỏ-lục). Nên thứ phân biệt CHÍNH phải là
> **độ cao của chấm** trên thang 0–100%. Ai không phân biệt được màu vẫn đọc đúng.

**Phân biệt tuần — đời thứ ba.** (1) Tô nền xám cuối tuần → mắt đọc mảng nền thành *dữ
liệu*. (2) Vạch dọc đậm hơn ở thứ Hai → PG bảo bỏ, mọi ngày như nhau. (3) **Nền rất nhạt
xen kẽ từng tuần** (đang chạy) — có phép thử canh độ mờ ≤ 0.06.

**8. Nút "Ưu tiên".** Em tự kéo một từ vào buổi ôn hôm nay.
> ⚠️ **KHÔNG viết luật xếp mục ở đó.** `uuTienOnTu` chỉ đổi `next_review_date` về hôm nay
> rồi để nguyên cho `bucketOf`/`catHaiNhom` quyết định. Trần 50 từ và danh sách chờ đã có
> sẵn, không cần code gì thêm. Có phép thử soi thẳng mã nguồn, cấm hàm này nhắc tới
> `CAP_ON_TAP`, `bucketOf`, `hoanLai`, `curBuckets`, `loadDueBuckets`.
>
> ⚠️ **Không đặt cứng `stage = 1`.** Chỉ đặt khi bậc đang là 0. Đặt cứng là tụt bậc một từ
> em đã lên tới bậc 4 — xoá công học của em vì một cú bấm nút. Đã bẻ code để chắc phép thử
> bắt được.
>
> **Cái giá PG đã biết và chấp nhận:** bấm ưu tiên rồi không làm thì hôm sau từ ấy thành
> "quá hạn" và cộng vào số "từ quá hạn/em" thầy/cô nhìn.

**10. Nút Đăng xuất hiện ô vuông rỗng.** Nút dùng ký tự `⏻` (U+23FB) — **ký hiệu kỹ thuật,
không phải emoji**. Rất nhiều font Android không có nó nên máy PG vẽ ra một ô vuông rỗng.
Nay dùng **chữ** ở cả hai cỡ màn hình ("Thoát" / "Đăng xuất"): chữ thì font nào cũng vẽ được.
> Đổi xong thanh trên cao lên 127px ở khổ 360px và phép thử "thanh trên không quá 120px"
> bắt được ngay — đã siết riêng nút ấy lại. **Bài học: đừng dùng ký hiệu kỹ thuật Unicode
> làm nhãn nút.** Emoji thì được, ký hiệu kỹ thuật thì không.

### 6a-3undevicesimo. LUẬT CHUỖI / NGÀY HỌC — BẢN 4, VÀ MỘT LUẬT CHUNG VỀ GIAO DIỆN

**Chuỗi ngày học nay có NGƯỠNG SỐ TỪ** (PG chốt 02/09/2026). Xong hết phần ôn bắt buộc
mới là điều kiện *cần*:

| Ngày | Cần bao nhiêu từ đang học |
|---|---|
| Ngày 1 | không cần gì — hoạt động học hợp lệ đầu tiên đã tính |
| Ngày 2–7 (làm quen) | ≥ 15 |
| Từ ngày 8 | ≥ 20 |

⚠️ **Bảy ngày này KHÔNG phải là miễn ôn tập.** Em vẫn phải xong phần ôn bắt buộc như mọi
ngày — đây chỉ nới *ngưỡng số từ* cho em mới. Không đủ từ thì em **không bị phạt gì**, chỉ
là chưa nhận được chuỗi.

⚠️ **Xét lúc GHI, không phải lúc VẼ.** PG chốt: chuỗi những ngày đã qua giữ nguyên. Xét
lúc vẽ thì mọi ngày cũ bị soi lại bằng số từ của *hôm nay* — vừa sai vừa cướp mất chuỗi
em đã có. Xem `ghiDauXongFlow` trong `hoc-sinh.html`.

⚠️ **Mốc ngày 1 = ngày em trả lời câu ĐẦU TIÊN**, không phải ngày tạo tài khoản. Kho không
lưu "ngày từ đầu tiên lên bậc 1" (`srs_states` chỉ có `updated_at`, mà cột đó đổi mỗi lần
em trả lời). PG chốt dùng ngày trả lời đầu tiên — gần đúng tuyệt đối vì từ lên bậc 1
chính là nhờ em trả lời nó. Đọc hụt → coi như ngày 1 và cho qua, không chặn oan ai.

**"Ngày học" nay có BA đường vào** (`laNgayCoHoc`): đủ 10 câu · **hoặc đạt chuỗi** · hoặc
ngày rảnh + ≥20 từ. Đường thứ hai là mới: buổi ôn chỉ 2 từ thì chưa tới 10 câu, xong hết
việc mà bị ghi "không học" là vô lý.

**LỖI THẬT: "Ngày học" của lớp/trường cộng dồn cả lớp.** Lớp 10 em, mỗi em 1 câu → tổng 10
câu → ô ghi "có học". Trang Tổng quan vì thế **luôn hiện 14/14**, ngày nào cũng vậy.
Nay xem cả lớp thì bỏ hẳn ô ấy, thay bằng **"Em có học"** đếm theo *từng em*.
> ⚠️ **Không tốn thêm lượt mạng nào**: bản gom sẵn (`docLuotAdmin`) vốn đã kèm `student_id`
> của từng ngày, chỉ là trước đây bị ném đi ngay lúc cộng.
>
> ⚠️ Con số ấy **đếm hụt chứ không đếm thừa**: xem cả lớp thì web cố ý không đọc dấu chuỗi
> và dấu ngày rảnh của từng em (32 em là 64 lượt mạng). Sai về phía an toàn, đúng nguyên
> tắc của ô này.

**LUẬT CHUNG VỀ GIAO DIỆN — PG nói nguyên văn 02/09/2026:**

> *"khi tôi hoạt động cái gì, thì vẫn phải để tôi ở trạng thái đó, chỉ có thông tin
> background chạy và thay đổi, chứ màn hình web không được tắt đi, reset hay tải lại làm
> gì cả, rất bất tiện."*

Nút ⚡ Ưu tiên từng gọi `openSet()` / `showMyProgress()` — hai hàm ấy xoá trắng danh sách,
hiện "Đang tải...", đọc lại kho. Em đang xem từ thứ 40 thì bị ném về đầu trang. Nay sửa
dữ liệu trong bộ nhớ rồi thay **đúng một thẻ** (`veLaiMotTu` / `veLaiMotTuTienDo`).
**Áp cho mọi thao tác về sau, không riêng nút này.**

**Biểu đồ — đời thứ ba.** ① cột (trục trái) + đường % đúng (trục phải) chung một khung →
chỗ đường cắt cột không có nghĩa gì · ② hai ô chồng nhau, cả hai vẽ bằng đường cong → PG:
*"xấu điên, khó theo dõi"* (đường cong nối các ngày thành một dòng chảy không có thật, mà
mỗi ngày là một con số **rời**) · ③ **cột cho số câu + dải màu ba mức cho % đúng, một ô**,
cao bằng nửa bản trước.

**Chú thích hover tràn ra ngoài + in hoa.** Hai lỗi cùng một khối CSS: `white-space: nowrap`
làm câu dài thành một dòng dài hơn màn hình; thiếu `text-transform: none` nên chú thích
nằm trong `.k-lab` (uppercase) bị **hét lên bằng chữ hoa**. Thêm `tipTuLat` trong
`common.js` tự lật hướng khi nút sát mép — áp cho **mọi trang**, không phải đi đặt tay
từng nút như trước (và ai cũng quên).

**Flashcard: lật thẻ rồi thoát ngay thì mất thẻ vừa lật.** Lệnh lật đi qua hàng đợi
`xepHangGhiThe`; lệnh lưu lúc thoát gọi **thẳng** `saveFlashcardState` nên chạy song song.
Mỗi lệnh ghi cả cụm `marks` một lượt, nên lệnh thoát — chụp `marks` từ *trước* khi lệnh
lật kịp về — ghi đè mất. Nay xếp vào cùng hàng.

**Điều hướng:** `moTu` gọi thẳng `startReviewUI`, không đi qua `moMucOn`, nên bỏ sót chỗ
nhớ đường lui — bấm một từ đến hạn ở trang Tiến độ, xong bài bị ném về Trang chủ.
**Bỏ sót đúng một lối vào là hỏng cả cơ chế.**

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

### 6a-de-xuat-c-10-12. ĐỀ XUẤT NHÓM C — LUẬT HỌC (10/12/2026, PG duyệt)

Kế hoạch: `docs/superpowers/plans/2026-12-10-de-xuat-dot-10-12.md` (NHÓM C). Bàn giao: `docs/superpowers/specs/ban-giao-de-xuat-c.md`.
Phép thử: khối `ĐỀ XUẤT C` cuối `kiem-thu.js` — chạy theo luồng thật (`layBuckets` → `startReviewBucket` → `answer`), C2 có **đồng hồ giả**
(`voiDongHo`, móc `globalThis.__DONG_HO_GIA` trong `loadPage`) cho cả kho giả lẫn trang.

| Đề xuất | Luật mới | Ở đâu |
|---|---|---|
| 13 · C1 | Câu ĐÚNG (trắc nghiệm + gõ) sang câu kế sau **0,4 giây** (cũ 0,7 / 0,65). Câu sai giữ 5 giây / nút Tiếp | `CHO_SAU_DUNG_MS` (hoc-sinh.html) |
| 14 · C2 | Buổi ôn hôm qua còn dở mà giờ VN < **3:00** → tải lại trang vẫn làm tiếp đúng buổi đó; dấu chuỗi ghi cho hôm qua (luật V8). Từ 3:00: luật cũ | `GIO_CHO_LAM_TIEP` · `choLamTiepHomQua` · `phienOnDoHomQua` (engine3) · `gioVN` (common) |
| 17 · C3 | **Ngày đóng băng chuỗi** (xem §4b-3). Khối Hôm nay thêm "🧊 Hôm DD/MM được giữ chuỗi (mỗi tuần 1 ngày)" khi có ngày đóng băng trong 7 ngày | `demChuoi` (js/chuoi.js) · `getStudentActivity().ngayDongBang` · `loiGiuChuoi(…, dongBang)` |
| 15 · C4 | Nối từ nhầm một lần: chỉ từ em chọn **trước** bị tính sai | `renderMatchingGroup` |

⚠️ C2: `dongPhienOnCu` CHỪA phiên hôm qua trước 3h; `loadDueBuckets` giữ từ của phiên đó ở đúng mục (không rơi sang "Quá hạn 1 ngày");
`_taoPhienOn` trả lại phiên đó (không gọi hàm V16 → không cần SQL). Lượt đọc thêm `phienOnDoHomQua` **chỉ chạy từ 0h tới 3h**.
⚠️ Lỗi thật lộ ra khi chạy luồng thật: `renderReviewDone` đọc `curBuckets` — mà `danhDauBucketsCu` xoá nó sau MỖI câu, nên dấu chuỗi của
buổi vắt qua 0h (V8) chưa bao giờ ghi được từ giao diện. Nay dùng `_bkLucMoBuoi` (danh sách mục lúc mở buổi).
Tải lại trang SAU 0h thì danh sách ấy là của hôm nay → `mucCuaNgayCu(bk, lui, status)` lùi `_raw` về ngày buổi (bỏ từ đã ghim vào
buổi và mục đã có phiên ngày đó) — không thì phần vượt trần 50 của hôm qua nằm ở "Quá hạn 1 ngày" hôm nay và chặn dấu chuỗi hôm qua.
⚠️ C3: `js/chuoi.js` là tệp MỚI, thuần (game-rules.js `require` nó trong Node). Trang nào nạp engine3.js phải nạp chuoi.js trước.
Đóng băng xét theo thời gian thật: lần hụt ĐẦU được giữ, lần hụt sau trong 7 ngày làm đứt. Áp cả cho quá khứ (chỉ làm số tăng).
Hôm qua hụt + hôm nay chưa làm → chuỗi CHÍNH THỨC 0 (đúng chữ luật "hai bên đều có chuỗi"), nhưng còn đóng băng được thì
`demChuoi().choGiu` / `getStudentActivity().choGiuChuoi` = N: chip hiện "N ngày 🧊", khối Hôm nay "Làm xong hôm nay để giữ chuỗi N ngày 🧊"
(điều phối giao 11/12). Câu "🧊 Hôm DD/MM…" chỉ xét 7 ngày (hôm nay + 6 ngày trước).
⚠️ 0h–3h còn dở buổi hôm qua: `loadDueBuckets().phienHomQua` → `mucBatBuocTiepTheo` trỏ vào mục của buổi đó (nút chính mở đúng buổi),
khối Hôm nay ghi "Em còn dở buổi ôn hôm qua — làm tiếp trước 3 giờ sáng để giữ chuỗi."

### 6a-de-xuat-d. ĐỀ XUẤT D — TỐC ĐỘ LẦN MỞ ĐẦU + TỔNG QUAN (10/12/2026, đề xuất 11 · 12)

Bàn giao: `docs/superpowers/specs/ban-giao-de-xuat-d.md`. Phép thử: khối `ĐỀ XUẤT D` cuối `kiem-thu.js`,
`ĐỀ XUẤT D1` cuối `kiem-thu-mobile.js`, mục `V25` trong `kiem-thu-sql.js`.
- **Thư viện Supabase tự chứa** (11): `js/supabase.js` (UMD 2.119.0 từ npm) thay cdn.jsdelivr.net ở 6 trang, nằm trong
  `SHELL`. Nâng cấp = chép bản mới đè lên + tăng CACHE. ⚠️ Phép thử phải CHẶN tệp này (route `**/js/supabase.js`,
  loadPage bỏ qua nó): thư viện thật đè `window.supabase` giả.
- **CSS riêng trang đăng nhập** (11): `css/dang-nhap.css` TỰ SINH (`node kiem-thu/tach-css-dang-nhap.js`). ⚠️ Sửa
  `style.css` xong PHẢI chạy lại lệnh đó — phép thử "dang-nhap.css khớp style.css" đỏ nếu quên. Phép thử trình duyệt so
  `getComputedStyle` mọi phần tử (không so ảnh: hai lần chụp cùng CSS đã khác vài điểm ảnh).
- **V25 `tom_tat_tong_quan()`** (12): Tổng quan nhận số từng em tính sẵn thay `srs_tat_ca`. Đường lui (kho chưa V25):
  `tomTatTongQuanJs(docSrs(), dauNgay)` — CÙNG một hàm JS mà kiem-thu-sql.js so từng ô với SQL trên 32 em.
  `qua_han_that` = `demQuaHanThat` (nhóm A1). Sửa luật "chờ tới lượt"/"quá hạn" là phải sửa CẢ V25 (file V26 mới).
  ⚠️ Chuông (`loadNotifications`) VẪN đọc `srs_tat_ca` lúc rảnh — V25 làm Tổng quan hiện số sớm, chưa bớt byte của cả trang.

### 6a-g1-10-12. NÂNG CẤP G1 — PHÍA HỌC SINH (10/12/2026)

PG: "Nâng cấp hết đi". Phép thử: khối `NÂNG CẤP G1` cuối `kiem-thu.js` (chạy trên trang `F` — trang `S`
đã bị phép trước thay `reviewBucketStatus` bằng bản giả). Bàn giao: `docs/superpowers/specs/ban-giao-nang-cap-g1.md`.
- **Bỏ qua cả lượt không giữ chuỗi** (R2#5, R3#3): `reviewBucketStatus` trả `luotBoQua`; `trangThaiMucOn.duLuot`
  đòi `soLuotThat ≥ 1`. Dấu `flow` trang thầy đọc lại nên hai trang cùng luật.
- **Mốc 10 câu không đếm Bỏ qua** (R3#4): `byDay` (trang em), `activitySeries().hoc`, `cauTinhNgayHoc(r)` (trang thầy).
  ⚠️ Đường gom `tom_tat_luot_theo_ngay` (V21) **chưa trả cột `bo_qua`** → `cauTinhNgayHoc` coi là 0 = luật cũ, cho tới
  khi kho thêm cột (việc SQL, ngoài G1). Đường lui (chưa V21) và đường đọc thô đã đúng.
- **Luyện sớm không đổi lịch** (R1#1) và **rải ngày hẹn** (R1#4): xem §7.
- **Câu "còn thiếu gì để giữ chuỗi"** (R2#7): `loiGiuChuoi(bk, status, daCo)` → dòng `.goal-chuoi` khối Hôm nay
  (`veMucTieu({ …, chuoi })`). `daCo` = `_homeAct.ngayChuoi` có hôm nay.

### 6a-hs-keu-09-12. "EM CÓ HỌC MÀ KHÔNG CÓ CHUỖI" — MÔ PHỎNG 21 NGÀY (09/12/2026)

Báo cáo + bảng số: `docs/superpowers/specs/2026-12-09-logic-hs-keu.md`. Công cụ: `kiem-thu/mo-phong-hs-keu.js`
(chạy ĐÚNG code trang em trên kho giả của kiem-thu.js, đồng hồ giả; KHÔNG nằm trong `npm test`).

| Gốc | Đã sửa ở | Phép thử |
|---|---|---|
| Biểu đồ một em (`activitySeries`) chỉ coi ngày rảnh khi **0 câu** → ô "Đạt chuỗi" cắt chuỗi, trang chủ thì không | `ranh: ranhSet.has(d)`; gạch rảnh chỉ vẽ ngày 0 câu (`ranhKhongCau`) | "ngày rảnh có làm câu: chuỗi biểu đồ = chuỗi trang chủ" |
| Buổi ôn **vắt qua 0h** có câu sai → lượt 2 của hôm qua không mở được → mất chuỗi hôm qua (em học 23:40–00:20: chuỗi kẹt ở 1 suốt 21 ngày) | `reviewBucketStatus` trả `daQuaNgay`; `trangThaiMucOn` ngày đã qua: mục hôm nay 1 lượt là đủ | "buổi ôn vắt qua nửa đêm có câu sai…" |
| Lời "xong rồi" không nhắc phần vượt trần 50 → hôm sau "Quá hạn 1 ngày" làm em tưởng bỏ sót | `xongThiLamGi` thêm câu xếp hàng; `BUCKET_META.od1.note` | "ôn xong mà còn từ vượt trần 50…" |
| Em chỉ LẬT THẺ cả 3 tuần (số liệu thật em Hồng Anh), thẻ chúc "hoàn thành" → em tưởng đã học; trang thầy "chưa làm bài" | chữ ở màn chọn thẻ + `fcFinish`: "chưa tính là ngày học" (luật §4b-2 giữ) | "thẻ ghi nhớ nói rõ 'chưa tính là ngày học'…" |

⚠️ Trần 50/mục **giữ nguyên** (luật). Đề xuất đổi luật: xem báo cáo, chờ PG chọn.

### 6a-vong2-k1-23-12. KỊCH BẢN NHIỀU NGÀY PHÍA EM (23/12/2026)
Báo cáo: `docs/ra-soat/2026-12-23-ngay-em.md`. **Không đổi luật chuỗi**, chỉ sửa chỗ GHI và chỗ NÓI:
- Dấu ngày (`flow` / ngày rảnh) không còn đòi em về Trang chủ: `vaDauNgay` gọi ở màn xong bài tập, khi mở thẳng màn khác, khi
  quay lại web sang ngày mới. ⚠️ KHÔNG gọi khi đang làm bài — `renderReviewDone` cần gói mục ôn của ngày mở buổi.
- Chưa đủ 15/20 từ thì `loiGiuChuoi` nói thẳng còn thiếu, **không hứa** "Ôn xong là giữ chuỗi" (`mocTuChuoi`).
- "Tuần này … từ mới" (mốc 45/60) = từ thứ Hai, sang tuần tự về 0 (`sangTuanMoi`). Dòng nhịp học ở Tiến độ = **7 ngày trượt**, ghi "7 ngày qua".

### 6a-luật-25-11. RÀ SOÁT LUẬT HỌC 25/11/2026 — PG CHO SỬA "THEO KHUYẾN NGHỊ"

Báo cáo đầy đủ (số liệu, cách tái hiện): `docs/ra-soat/2026-11-25-ra-soat-luat-hoc.md`. Phép thử:
khối `RÀ SOÁT LUẬT HỌC 25/11` cuối `kiem-thu.js`. **Đã đổi luật** — đừng "sửa lại cho giống cũ":

| # | Luật mới | Chỗ |
|---|---|---|
| N1 | ⚡ Ưu tiên **từ chối từ chưa học** (nút không hiện). Bản 02/09 cho lên bậc 1 "coi như đã học" → bộ có hạn "xong" mà em không trả lời câu nào | `uuTienOnTu`, `hangNutTu` |
| N2 | Xếp yếu nhất trước **có tính tuổi chờ** (7 ngày = một nấc) | `doKhoOnTap` · §4.5r |
| N3 | Đúng mà **chưa tới hạn** → giữ nguyên ngày hẹn | `applyFirstOfDay` · §7 |
| N4 | "Học lại" trên trang em đặt hạn về hôm nay | `restoreWord`, `restoreWordProgress` · §4.5r3 |
| V1 | Ngày rảnh + ≥ 20 từ là "có học" **dù làm thêm câu nào** (bỏ `&& !cau` ở Tổng quan / báo cáo tuần / lớp) | `admin.html`, `activitySeries` |
| V3 | Mẫu số "x/y từ đã thuộc" = đã thuộc + đang học (`p.daVao`); `p.learned` chỉ còn cho ngưỡng 20 từ | `admin.html` |
| V4 | `laTuDangHoc` **trừ từ máy đẩy** | `engine3.js` · §4.5q |
| V5/V6 | Trang em: mọi chữ ≥ 75% là **"Nhớ tốt"**, chip lọc cùng thước với ô; đếm không cộng 5% thẻ (`_pctNho`) | `hoc-sinh.html`, `stageLabel` |
| V7 | Dấu ngày rảnh cũng chịu ngưỡng 15/20 từ như dấu `flow` | `ghiDauNgayNghi` · §4b-3 |
| V8 | Buổi ôn vắt qua nửa đêm ghi dấu cho **ngày của buổi** | `_renderReviewDoneThat`, `ghiDauXongFlow(status, buoi)` |
| V9 | `daQuaCu` không rút từ đang chờ duyệt | `engine3.js` |
| V10 | `chiaTuTheoTran` đưa từ chưa xong của bộ quá hạn vào mục hôm nay | `engine3.js` |
| V11/V12/L10 | Game nháp: trần câu 100, xong ôn +100; "ngày có học" đủ 3 đường; "Tay chắc" chỉ ngày xong ôn; huy hiệu "50 từ thuộc hẳn" | `game-rules.js`, `game-du-lieu.js`, `HUONG-DAN-GAME-NHAP.md` |
| L1/L2/L7 | Cài đặt: **bỏ ô "Số ngày-đúng để Đã thuộc"** (không làm gì; giá trị cũ trong kho vẫn để yên); sửa lời giải thích "Số lượt"; thêm dòng cảnh báo đổi tham số giữa chừng | `admin.html` |
| L4 | Mặc định mức nhớ **70/30** (chỉ áp khi kho chưa lưu — kho thật phải bấm "Về mặc định" rồi Lưu) | `V3_DEFAULTS` |
| L5 | Kiểm tra cuối bậc 5 ưu tiên dạng tự gõ | `buildReviewItems` |
| L8/L9 | Sửa tài liệu tự mâu thuẫn (§4b-4, §7, 4.5q, 4.5r2, 6a-3quaterdecies) và lời hướng dẫn cho em | — |

**Ba mục hoãn lúc đó — nay ĐÃ LÀM CẢ BA:** V2 → V26 (cờ `tu_moi`) · L3 → V24 (30 ngày) · L6 → trần chung
80 từ/ngày (§6a). Lý do hoãn khi ấy, giữ để tra:
- **V2** (từ "Giao thêm từ" học trong bài tập bị đếm là từ mới sau khi tải lại trang) — sửa đúng
  cần một cột mới trong `question_attempts` + sửa hàm ghi V18 (file V24). Hậu quả hiện nay chỉ là
  hộp nhắc 45/60 hỏi oan; N1 đã bịt một nửa nguồn (⚡).
- **L3** ("hay quên" hết hạn sau 30 ngày) — cần đọc thêm lịch sử mỗi lần ghi câu, hoặc một cột mới.
- **L6** (trần tổng mỗi ngày) — đụng tới thứ tự ưu tiên giữa ba mục và nhóm A; cần PG chốt cách chia.

### 6a-rà-soát. ĐỢT RÀ SOÁT + SỬA TOÀN WEB 21/11/2026

Báo cáo gốc: `docs/ra-soat/2026-11-21-ra-soat-toan-web.md` (3 nặng · 9 vừa · 5 nhẹ). Đã sửa hết
trừ **N3 bảo mật** (PG gác lại — xem §9b). Luật rút ra, đừng làm ngược:
- **Lưu hụt một câu = nút "Lưu lại", KHÔNG BAO GIỜ là "Bỏ qua".** Bỏ qua = sai (§6a-3bis), nên ép
  em bấm Bỏ qua là ghi sai câu em làm đúng. Gửi lại an toàn nhờ `idem_key` (§6a-3nonies). Không mở
  khoá phương án — đáp án đã lộ.
- **Màn nào có "Đang tải..." thì phải có đường lui** (`taiMan`: băng cảnh báo + Thử lại), như
  `showHome` / `showMyProgress` / `openSet`. Bên quản trị cũng vậy: đọc hụt thì băng + "đừng sửa gì
  lúc này", vì màn trống làm PG tưởng mất dữ liệu rồi nhập lại.
- **F5 mở lại đúng màn** qua bảng `MO` (`moManLucVao`). Bài làm/flashcard thì về Trang chủ.
- **Đang làm bài, tab trên cùng đi qua lối thoát** (`quaLoiThoat`) — máy tính vẫn giữ hàng tab.
- **Tên đăng nhập luôn chữ thường.** Kho thật (21/11) không có tài khoản chữ hoa nên không cần đổi dữ liệu.
- **Cài đặt SRS:** không còn `|| mặc định` — số 0 hợp lệ, ô trống là lỗi; hai trọng số cộng = 100.

**Rà soát đợt 2** (`docs/ra-soat/2026-11-21-ra-soat-dot-2.md`, 0 nặng · 6 vừa · 10 nhẹ — đã sửa hết):
- **Lệnh ghi hai bước: bước đổi quyền thấy của bộ (công khai → giới hạn) để SAU bước chính.** Bản cũ
  của giao hàng loạt tắt công khai trước, rớt mạng ở bước giao là cả trường mất bộ.
- **Đọc hụt không bao giờ được vẽ thành "chưa có"**, kể cả trong hộp/panel nhỏ ("Em chưa làm câu nào" khi
  thật ra là chưa tải được).
- **`[data-tip]::after` lúc ẩn có `max-width: 0`** — đừng đặt lại max-width ở luật gốc, không thì chú
  thích ẩn làm trang cuộn ngang.
- Chữ đỏ nền tối `--red` ≥ 4.5 trên mọi bậc nền (Giấy & Mực: `#E8958B`; `--coral` nay chỉ là sắc nhạt).

Màu cũng đổi cùng đợt: **mỗi khu một màu** — `docs/superpowers/specs/2026-11-21-mau-moi-khu-mot-mau-design.md`. *(Đã thay bởi Giấy & Mực 22/11/2026 — xem mục dưới.)*

### 6a-giấy-mực. GIAO DIỆN "GIẤY & MỰC" (22/11/2026) — thay Pop sticker

PG: *"mọi thứ màu mè, khó nhìn, lóa mắt và chóng mặt — ở tất cả mọi màn"*. PG chọn phương án A
(`docs/superpowers/specs/2026-11-22-giao-dien-giay-muc-design.md`), giao toàn quyền. Hệ hình thức
tóm ở **`DESIGN.md`**, sự thật sản phẩm ở **`PRODUCT.md`** (cả hai ở gốc repo). Bước 1 (đã làm)
chỉ đổi HÌNH THỨC mọi trang; bước 2–3 (làm gọn bố cục: bỏ vòng tròn, bỏ dải 7 ngày, gom danh
sách việc quản trị, menu •••) làm sau.

**Bước 2 — trang học sinh (đã làm 22/11/2026):** trang chủ bỏ vòng tròn % và dải 7 ô ngày (chuỗi
chỉ ở chip `#chip-chuoi`; hàm `phanLoaiBayNgay` xoá theo); thẻ bộ = tên · tối đa 2 nhãn · thanh +
"6/8" · MỘT nút "Vào học" ghost bên phải, cả thẻ bấm được (4.5m); Flashcard / Bài tập chỉ còn ở màn
chi tiết bộ. Tiến độ em: thư mục một thẻ, bộ bên trong là dòng phẳng, tối đa 2 nhãn/dòng. Emoji
trang học sinh → `icon()` hoặc bỏ. Phép thử canh luật mới: `giấy & mực bước 2:`. Thêm thứ gì lên
thẻ bộ / dòng bộ → vẫn giữ **tối đa 2 nhãn, 1 nút**.

Luật phải giữ khi sửa giao diện (có phép thử `giấy & mực:` canh):
- **Không bóng lệch cứng** (`3px 3px 0`) ở đâu cả; bóng mềm `--bong-noi` CHỈ cho lớp nổi.
- **Viền 1px**; ô nhập / nút ghost viền `--edge` ≥ 3:1. Không `border-left` dày làm dấu trạng thái.
- **Một màu nhấn** (đất nung `--accent` / `--accent-btn`); **mỗi màn tối đa một nút nền màu nhấn**,
  còn lại `.btn-ghost`. Thêm nút mới ở màn đã có nút chính → cho nó `class="btn-ghost"`.
- Tab đang chọn: một kiểu cho mọi khu (nền nhấn 14% + chữ nhấn). Không còn "mỗi khu một màu".
- **Một font Lexend** 400..700, không 800, không Baloo 2.
- Tên khối cũ `--sun --mint --coral…` còn trong CSS nhưng chỉ là sắc rất nhạt — đừng tô khối lớn.
- `--edge` lệch spec một chút (tối `#827C72`, sáng `#857E72`) vì giá trị trong spec chỉ 2,9:1 trên
  lớp nổi / ô nhập.

**Bước 3 — làm gọn trang thầy (22/11/2026, phép thử `giấy & mực b3:` + `danh sách việc:`):**
- **Tổng quan = MỘT danh sách việc.** "Nên làm trước", lối vào "từ bị đẩy lùi" và hai thẻ "Học sinh /
  Bộ từ cần xử lý" gộp làm một (`renderActionCenter`). Mỗi dòng: chấm mức bằng CHỮ (Gấp / Nên làm / Khi
  rảnh) · một câu · một nút; việc phụ vào •••. Học sinh vẫn gom theo lớp (dòng gập). Việc của chuông
  chỉ thêm khi chưa có dòng riêng (`viecDaCoDong`), tối đa 3 — còn lại mở chuông. Đã bỏ ô "Việc cần xử
  lý" (trùng danh sách) và ô tick chọn học sinh (không còn nút nào dùng tới từ khi gỡ "soạn tin nhắc").
- **Ô số trung tính** (Nhịp hôm nay, đầu tab Tiến độ): không tô màu tốt/xấu — màu để dành cho việc.
- **Hàng nút dài → một nút chính + •••** (`nutMenu` / `moMenuTinh`): đầu lớp, đầu nhóm bộ, dòng bộ,
  đầu Chi tiết bộ, công cụ danh sách từ, Kho câu hỏi. Thêm việc mới vào dòng đã có nút chính → cho
  vào menu, đừng thêm nút thứ hai. Menu không có `role=menu` (phép thử a11y đợt 2), nhưng có ↑↓ / Esc.
- Tối đa 2 nhãn màu mỗi dòng; số liệu khác viết chữ mờ nối bằng " · ".

**Tổng quan "bảng tin" + chữ quản trị to (22/11/2026, spec `2026-11-22-tong-quan-va-chuyen-dong-design.md`,
phép thử `bảng tin:` ở cả `kiem-thu.js` lẫn `kiem-thu-mobile.js`):**
- **Thứ tự PG chốt, đừng đảo:** dòng tóm tắt → 3 ô to (*Em đã học hôm nay* % · *Em cần chú ý* · *Từ quá hạn*)
  → **thẻ Việc cần làm** (`<section id="ov-viec">` bọc nguyên `#action-center`; PG lượt 2: "nổi trội hơn,
  không để mỗi 1 dòng text expandable" → nền nhạt theo mức nặng nhất `co-gap`/`co-nen`/`rong`, chip "N việc ·
  M gấp", LUÔN hiện sẵn 3 việc nặng nhất thành dòng thật, dòng thứ 4+ ẩn bằng CSS `#action-center:not(.mo-het)
  > :nth-child(n+4)` tới khi bấm "Xem cả N việc" — `VIEC_HIEN_SAN` / `bamXemHetViec`) → **thẻ từng lớp** (cả thẻ là `<a>` → `openClassProgress`; lớp có em
  cần chú ý lên trước) → Lịch sử học gập sẵn. Đã bỏ "Nhịp hôm nay" 4 ô và hàng chip lớp phẳng.
- **Số lấy đúng nguồn cũ, không tính lại:** đã học = `laNgayCoHoc` (cả hôm qua cũng hàm đó); quá hạn =
  `quaHanRoi` (như cột Lớp & HS); % đúng tuần = 7 ngày gồm hôm nay (như `week` ở Lớp & HS); **em cần chú ý =
  `_ac.students`** (đúng danh sách ở Việc cần làm, đến SAU `loadOverview` → `veBangTin` vẽ lại, chưa có thì "…").
- **Chỉ ô đáng lo có màu:** cần chú ý > 0 → đỏ; quá hạn trung bình ≥ `NGUONG_QUA_HAN_TB` (3 từ/em, tự chọn) → cam.
- "Xem cả N việc" nhớ trong phiên (vẽ lại không tự gập), không nhớ qua lần tải trang. Chuông → `acFocus` tự mở hết.
- **Thanh trên = tìm · chuông · tài khoản.** Cài đặt, đổi nền, Đăng xuất nằm trong `#tai-khoan` (cùng kiểu
  trang em). Lối vào cũ "em im ắng / chưa vào hôm nay" nay ở bảng lệnh ⌘K (+ ô 1 vẫn bấm được).
- **Chữ quản trị:** nhãn phụ ≥ 13px, bảng/danh sách ≥ 14px trên mọi tab — khối "CHỮ QUẢN TRỊ TO LÊN" cuối
  `style.css` + mọi `font-size` inline < .82rem trong `admin.html` đã nâng lên .82rem. Thêm chữ nhỏ mới cho
  trang thầy → phép thử đo cỡ chữ thật sẽ báo đỏ. Dò tay: `CO_CHU=1 node kiem-thu/chup-man-hinh.js <thư mục>`.

---
### 6a-quan-tri-22-11. NÂNG CẤP QUẢN TRỊ 22/11/2026 (sao lưu · báo cáo in · chuông)

- **Báo cáo in** (`IN BÁO CÁO HỌC SINH` trong admin.html): nút ở màn tiến độ một em và một lớp, chọn 7 / 30 ngày,
  rồi `window.print()` — không thư viện PDF (người dùng chọn "Lưu thành PDF" ở hộp in). Số KHÔNG tính theo cách
  mới: đã thuộc / đang học = `pgOf` (bậc 5, §4.5q); ngày học · câu · % đúng · chuỗi = `activitySeries` + đúng luật
  `chartKpis` (viết lại 8 dòng vì `engine3.js` ngoài phạm vi; phép thử `báo cáo in:` so từng số với ô trên màn hình —
  nếu sửa luật ở `chartKpis` thì sửa cả `duLieuBaoCao`). Đọc hụt thì KHÔNG in (báo lỗi), không in số thấp giả.
  **Từ yếu** = từ đang học có mức nhớ < 50% (`IN_NGUONG_YEU`, tự chọn), tối đa 10; cố ý không dùng ngưỡng mềm 75%.
  Bản in dựng vào `#in-bao-cao` (ẩn trên màn), chỉ khi `body.dang-in` mới ẩn cả trang; nền trắng chữ đen ghi cứng.
  Phép thử Chromium emulate print + đếm trang PDF (mỗi em đúng 1 trang A4).
- **Chuông gọn**: nhóm theo mức (Gấp / Nên làm / Khi rảnh) bằng chữ; mỗi dòng một câu + một hành động (nút "đi tới"
  hoặc nút riêng của việc); đoạn `.muted` phụ ẩn khỏi chuông (chi tiết ở màn đích / hộp "Xem"); không emoji;
  có trạng thái rỗng. ⚠️ Chỉ số `i` trong `notiGo(i)` / `notiDismiss(i)` = chỉ số trong `_notis` (đã xếp mức nặng
  trước) — đừng xếp lại danh sách khi vẽ.
- **Sao lưu**: xem §9b.

### 6a-nang-cap-g2. NÂNG CẤP G2 — TRANG THẦY + SQL (10/12/2026, PG: "Nâng cấp hết đi")

Bàn giao: `docs/superpowers/specs/ban-giao-nang-cap-g2.md`. Phép thử: khối `G2 ·` trong `kiem-thu.js`, `V24` trong `kiem-thu-sql.js`.
- **"Hay quên" chỉ tính 30 ngày (L3):** cột `srs_states.lan_quen_cuoi` (V24). `soLanQuen`: lần quên gần nhất quá
  `lapse_window_days` (30) → coi như 0; lần quên kế tiếp đếm lại từ 1. Kho chưa V24 → luật cũ, không lỗi.
  PG đã chạy V24 (15/12/2026, `HUONG-DAN-CHAY-SQL.md`). Chuông kho thiếu V24 nói "không mất kết quả học" (`KHO_BAN_DOI_LUAT`).
- **Cờ "làm vội":** trang một em, ô "Nhịp làm bài": 7 ngày ≥ 20 câu; cờ khi trung vị < 3 giây/câu và đúng < 50%,
  hoặc Bỏ qua ≥ 30%. Em làm nhanh mà đúng thì không cờ. Không thêm lượt mạng.
- **Trùng tên:** Lớp & HS ghi "trùng tên với <tài khoản>" khi hai em cùng họ tên (bỏ dấu, thường hoá).
- **Phần F2 để lại:** Lớp & HS "im ắng" trừ ngày rảnh; "quá hạn/em", báo cáo tuần, nhãn "bỏ quên" thẻ bộ hai trang
  trừ phần chờ tới lượt — một mốc chung `mocChoToiLuot`.

### 6a-de-xuat-b. ĐỀ XUẤT B — PHÍA EM, GIAO DIỆN (10/12/2026, PG duyệt đề xuất 6–10)

Bàn giao: `docs/superpowers/specs/ban-giao-de-xuat-b.md`. Phép thử: khối `ĐỀ XUẤT B` trong `kiem-thu.js` và `kiem-thu-mobile.js`.
- **Bộ 0 từ:** không hiện Flashcard/Bài tập, chỉ "Bộ này chưa có từ — thầy cô sẽ thêm sau."
- **Mất mạng:** em chỉ đọc câu tiếng Việt ("Mất kết nối mạng — em bấm Thử lại nhé." / "Có lỗi khi tải — …"), không còn "TypeError". Hàm `loiDeHieu`.
- **Tên bộ dài:** thẻ bộ hiện tối đa 3 dòng, di chuột/đọc màn hình thấy đủ tên.
- **Chi tiết bộ gọn:** "Ưu tiên" / "Đã thuộc" nằm trong menu ⋯ (dòng từ ở 390px còn ~112px, trước ~160px).
- **Khung chờ xám** thay "Đang tải..." (tĩnh, không nhấp nháy).

### 6a-de-xuat-a-10-12. ĐỀ XUẤT NHÓM A — TRANG THẦY (10/12/2026, PG duyệt đề xuất 1–5)

Bàn giao: `docs/superpowers/specs/ban-giao-de-xuat-a.md`. Phép thử: khối `ĐỀ XUẤT A` trong `kiem-thu.js`, `ĐỀ XUẤT A5` trong `kiem-thu-mobile.js`.
- **Một con số "quá hạn" (A1):** `demQuaHanThat(states, moc) → { boQuen, cho }` (engine3, bọc `overdueSummary`). Số to mọi ô
  "quá hạn"/"bỏ quên" ở trang thầy = `boQuen`; phần chờ tới lượt chỉ ghi phụ "· N chờ tới lượt". Tiến độ gom `p.qh` (từ quá hạn)
  rồi `choToiLuot`/`odThatCua` đọc qua hàm này; Lớp & HS gom `g.qh`. RPC V25 `qua_han_that` phải ra đúng `boQuen`.
- **Im ắng trừ ngày rảnh ở dòng em Tiến độ › lớp (A2):** `imAngCua` — "im ắng N ngày · trừ M ngày rảnh", cờ "cần nhắc" = `laImAng`.
- **Badge có chữ (A3):** "N đến hạn" · "N quá hạn" (bỏ quên thật). Cột `.stu-row` máy tính 150px/224px.
- **Em cần nhắc hôm nay (A4):** `danhSachCanNhac(students, ctx)` (admin) → ≤ 8 em, im ắng hoặc bỏ quên > 0; `veNhac` vẽ `#ov-nhac`
  dưới 3 ô số; `chepDsNhac` chép `Nhắc học hôm nay (dd/mm):` (clipboard lỗi → ô chữ). Không thêm lượt mạng.
- **Lớp & HS điện thoại = thẻ (A5):** CSS ≤ 600px biến dòng bảng thành thẻ (không cuộn ngang); cột Mật khẩu/Level ẩn khỏi thẻ,
  có trong menu ••• (`.ctx-dt`, chỉ hiện ≤ 600px). Máy tính giữ bảng.

### 6a-don-e1-11-12. DỌN E1 — TRANG THẦY (11/12/2026, 7 điểm hoãn nhóm A)

Bàn giao: `docs/superpowers/specs/ban-giao-don-e1.md`. Phép thử: khối `ĐỀ XUẤT E1` trong `kiem-thu.js`.
- **Lần cuối học (E1.1):** `lanCuoiEm(id)` (admin, Tiến độ) → `{ ngay, mau, chu }` theo `imAngCua` (trừ ngày rảnh); dòng em và
  chip lọc nhanh dùng chung. Không dùng `daysSince(p.last)` thô cho chữ "im ắng".
- **"ĐẾN HẠN" MỘT NGHĨA (E1.2):** = `denHanRoi` — hạn **hôm nay HOẶC đã trễ**, gồm từ chờ tới lượt và từ **chờ duyệt** (từ chờ
  duyệt vẫn vào Ôn hôm nay). Đúng nghĩa Tổng quan (`den_han` V25 / `tomTatTongQuanJs`). Tiến độ `p.due` đếm trước nhánh chờ duyệt;
  dòng em ghi `p.due` "đến hạn" (badge "quá hạn" là phần bỏ quên trong đó); Lớp & HS đầu lớp ghi `clsDue`. Chỉ nói "hôm nay"
  khi nhãn ghi rõ chữ "hôm nay" (`badgeHanBo`).
- **"Lâu nhất N ngày" (E1.3):** `choToiLuot(id).max` (= `overdueSummary(p.qh, moc).max`) — chỉ phần bỏ quên thật; `pgStat` không
  còn `odMax`.
- **Chuông "≥ 7 ngày" (E1.4):** `longOv` bỏ từ `laChoToiLuot` (dấu ngày `dauNgayLong` đọc chung đệm `docDauNgayAdmin`).
- **Khung chờ "Em cần nhắc" (E1.5):** `#ov-nhac` trong HTML tĩnh đã có tiêu đề + 2 `.sk-row`; `veNhac` vẽ đè.
  `choToiLuot(id)` nhớ kết quả trong `pgStat._cho` (mất khi tải lại) — đừng sửa `pgStat[id].qh`/`_flow` rồi đọc lại mà không tải lại.
- **Chữ ngày rảnh (E1.6):** im ắng 0 mà có ngày rảnh → "nghỉ N ngày rảnh" (một cụm); còn im ắng → "im ắng N ngày · trừ M ngày rảnh".
- **Ô chép tay (E1.7):** `veNhac` giữ `textarea.ov-nhac-chep` khi vẽ lại, cập nhật chữ theo `vanBanNhac()`.

### 6a-luat-han-23-12. LUẬT HẠN + CHUỖI VÒNG 2b (23/12/2026, PG: "Duyệt theo lời khuyên")

- **B1** hạn của lớp trước ngày em vào lớp không tính cho em. Ngày vào lớp = dòng `student_class_history` vào lớp hiện tại gần nhất
  (rời rồi về trong cùng ngày thì bỏ qua), không có thì `students.created_at`. **B5** em có hạn giao riêng → chỉ hạn riêng tính, kể cả đã đánh dấu xong.
  Hỏi `taoLuatHan(asg, lichSu)` (common.js); `asg` phải gồm cả dòng `deadline_done`. Đừng tự so `class_id` ở chỗ khác.
- **B2** trước 3 giờ sáng, mọi mục hôm qua đã xong 1 lượt → `vaDauHomQua` ghi dấu cho hôm qua.
- **B3** chưa đủ 15/20 từ: khối Hôm nay hiện cả khi không có bài ôn (`veMucTieu({ thieuTu })`). **B4** chuỗi đang 0 → "bắt đầu chuỗi mới";
  "Em nghỉ N ngày…" chỉ khi quãng đó em không làm câu nào (`getStudentActivity().soNgayNghi`).
- **A1** Tiến độ: từ còn đang ôn của bộ không còn thấy → thư mục "Bộ của lớp cũ" (`loadMyProgress`, `_via: "cu"`). **A2** rời tab > 5 phút → Trang chủ vẽ lại.

### 6a-trang-em-gon. TRANG EM GỌN + CHUYỂN ĐỘNG (22/11/2026)

Spec: `docs/superpowers/specs/2026-11-22-tong-quan-va-chuyen-dong-design.md` (Nhánh 2).
- **Màn GÕ từ:** `#answer-zone` có thêm class `vung-go` → trên điện thoại **không dính đáy**, nằm ngay
  dưới thẻ đề. Vì sao đổi luật cũ: gõ thì bàn phím ảo mở lên đè đúng chỗ dính đáy, và ô cách đề nửa màn.
  Ô ở trên cao thì bàn phím không che. **Trắc nghiệm KHÔNG đổi** (vẫn dính đáy cho ngón cái, không có bàn phím).
- **Chọn dạng bài:** chỉ MỘT thẻ nổi (`.mode-card.noi`, viền nhấn + nút "Làm dạng này"/"Làm tiếp") = dạng đang dở,
  không thì dạng đầu còn lượt trong 4 dạng "tự viết ra từ". Mọi dạng còn lại là dòng gọn `.mode-dong`
  (tên · mô tả MỘT dòng · trạng thái lượt). Màn Flashcard chưa đổi.
- **Màn kết thúc:** nút ngắn + dòng phụ trong nút (`.nut-chu` / `.nut-phu`): "Làm lượt mới", "Làm lượt tiếp",
  "Làm lại N từ sai", "Học bộ tiếp theo".
- **Chuyển động (PG từng chóng mặt — đừng thêm):** ✓ đúng scale .8→1 + mờ-hiện 160ms; màn mới mờ-hiện 120ms;
  thanh tiến độ `width` 240ms; flashcard lật = mờ-hiện 180ms, KHÔNG xoay 3D. Ease-out, chạy một lần.
  `prefers-reduced-motion: reduce` tắt hẳn các hiệu ứng này. Khối CSS cuối `style.css`
  ("TRANG EM GỌN + CHUYỂN ĐỘNG"); phép thử `// TRANG EM GỌN + CHUYỂN ĐỘNG` trong `kiem-thu-mobile.js`.

**Cài vào màn hình (22/11/2026):** trang chủ em có một khung nhỏ dưới khối "Hôm nay" mời cài web lên màn hình
(Android: nút gọi hộp cài của Chrome; iPhone Safari: hướng dẫn 2 bước "Chia sẻ → Thêm vào MH chính").
Em bấm ✕ thì không hiện lại (nhớ trong máy em); muốn mở lại có mục "Cài vào màn hình" trong menu hình người.
Ẩn khi đã cài / đang làm bài. Chi tiết mã: `CAY-CODE.md` nhánh 1. Thử tay trên điện thoại thật: `CHECKLIST-CHAY-THU.md` §3b.

**Đoán từ trên trán (26/11/2026):** trò chơi cả lớp — một em áp máy lên trán, lớp gợi ý; gập máy = Đúng,
ngửa = Bỏ qua. Trang riêng `vocab-app/doan-tu.html` + `js/doan-tu.js`, lối vào ở menu tài khoản trang em
và trang thầy (`doan-tu.html?thay` = chọn mọi bộ). **CHỈ ĐỌC** từ + nghĩa đầu tiên, không ghi gì vào kho
(phép thử canh). Nhận động tác bằng `trucZ` = cos(beta)·cos(gamma) — không đọc thẳng beta/gamma vì chúng
nhảy dấu khi máy nằm ngang. Ngưỡng ở `NGUONG_NGHIENG` (40° vào, 20° về thẳng, giữ 250ms, khoá 1 giây) —
**chưa đo trên máy thật**. iPhone: `requestPermission()` phải gọi trước mọi `await` trong cú bấm Bắt đầu.
Spec `docs/superpowers/specs/2026-11-26-doan-tu-tren-tran-design.md`, hướng dẫn PG `HUONG-DAN-DOAN-TU.md`.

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
3. BAT-DAU-TAI-DAY.md — mở ĐÚNG MỤC cần, đừng đọc cả 3400 dòng. §4 và §7 là
   luật học tập, §2 và §4.9 là cách chạy phép thử, §6a là nhật ký từng cái
   bẫy đã dính.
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
