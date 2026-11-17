# Giao diện Pop sticker — Kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Viết lại giao diện trang học sinh theo phong cách "Pop sticker" (ưu tiên điện thoại), khoác áo mới cho trang quản trị, không đổi bất kỳ luật học nào.

**Architecture:** Vẫn là trang tĩnh HTML + CSS + JS thuần trên Netlify. `css/style.css` được dựng lại từ một lớp token mới (giữ tên biến cũ, đổi giá trị, thêm biến mới). Phần dựng giao diện của từng màn học sinh (HTML tĩnh trong `hoc-sinh.html` + chuỗi template trong các hàm vẽ) được viết lại từng màn một. Logic quyết định, `id`, `data-*` và class mà JS/phép thử dùng làm móc đều giữ nguyên.

**Tech Stack:** HTML/CSS/JS thuần · Supabase JS (CDN) · Google Fonts (Baloo 2, Lexend) · bộ phép thử tự viết: jsdom (`kiem-thu/kiem-thu.js`), Postgres (`kiem-thu-sql.js`), Chromium qua playwright-core (`kiem-thu-mobile.js`).

**Spec:** `docs/superpowers/specs/2026-11-17-giao-dien-pop-sticker-design.md` — đọc trước khi làm bất kỳ phase nào. Bản phác PG đã duyệt nằm ở `.superpowers/brainstorm/6264-1794921374/content/` (`man-chinh-A.html`, `trang-chu-va-toi-v2.html`, `toi-lam-lai-v6.html` bộ 1).

## Cách chia phiên

Bảy phase, **chạy nối tiếp**, mỗi phase một phiên làm việc riêng (cùng sửa `style.css` và `hoc-sinh.html` nên không chạy song song được). Mỗi phase kết thúc khi: ba bộ phép thử xanh, ảnh chụp điện thoại + máy tính (sáng + tối) đã xem, đã commit trên nhánh `giao-dien-pop-sticker`. Phiên sau bắt đầu bằng: đọc spec + plan, `git log --oneline -15`, chạy cả ba bộ phép thử để xác nhận điểm xuất phát xanh.

| Phase | Nội dung | Phiên |
|---|---|---|
| 1 | Nền móng: nhánh, công cụ chụp ảnh, chế độ màu theo máy, token + font + thành phần cơ bản, biểu tượng SVG | 1 |
| 2 | Khung trang học sinh (thanh đáy, menu tài khoản) + trang chủ (khối hôm nay, dải 7 ngày, thẻ bộ) | 2 |
| 3 | Chi tiết bộ, dòng từ, chọn dạng bài / chế độ flashcard | 3 |
| 4 | Làm bài (mọi dạng câu, phản hồi, kết quả) + flashcard | 4 |
| 5 | Ôn tập, Tiến độ, hộp thoại / hướng dẫn / thông báo, hai trang đăng nhập | 5 |
| 6 | Trang quản trị: khoác áo + sửa điện thoại | 6 |
| 7 | Dọn CSS chết, CAY-CODE, số cache, kiểm tra cuối, PR | 7 |

## Global Constraints

- Không đổi luật học, SQL, cách ghi kho; không thêm truy vấn mạng. Ngoại lệ duy nhất đã duyệt: `getStudentActivity` trả thêm trường `ngayChuoi` (Task 2.2).
- Không thêm thư viện, không thêm bước build. Không `localStorage` mới.
- Giữ mọi `id` hiện có; giữ class mà `kiem-thu/*.js`, `js/*.js` hoặc `<script>` của trang tra cứu. Trước khi đổi/bỏ một class: `grep -rn "<tên-class>" vocab-app kiem-thu`.
- Giữ ý nghĩa mọi chú thích `⚠️` cạnh template — mang theo sang template mới.
- Phép thử đỏ sau khi đổi giao diện: nếu nó canh **hình thức** (đếm ô, emoji, số px, chuỗi CSS cụ thể) thì sửa phép thử và ghi lý do ngay trong phép thử (`// Pop sticker 11/2026: …`); nếu nó canh **ý nghĩa/luật** thì sửa code, không sửa phép thử.
- Màu sáng: nền `#FFF6E5`, thẻ `#FFFFFF`, mực/viền/bóng `#17130B`, vàng `#FFD43B`, xanh `#4C6EF5`, bạc hà `#3BC97E`, san hô `#FF6B6B`.
- Màu tối "Mực đêm": nền `#2A2631`, thẻ `#353040`, rãnh `#433D4E`, chữ `#F4EDE0`, chữ phụ `#B9B0C4`, viền + bóng `#131017`, khối vàng/xanh/bạc hà/san hô `#FFD43B`/`#4C6EF5`/`#3BC97E`/`#FF6B6B`, chữ nhấn xanh `#9DB0FF`, ô đúng `#24503B`/`#B6F5D2`, ô sai `#5B2B33`/`#FFC2C2`.
- Font: tiêu đề Baloo 2 (700–800), chữ thường Lexend (400–700); chữ thân ≥ 16px trên điện thoại; luôn có font hệ thống dự phòng.
- Viền sticker 2.5–3px, bóng đặc lệch 3px (nhỏ) / 5px (lớn), không làm mờ. Bo góc: 10 / 14 / 20px + viên thuốc.
- Không emoji làm biểu tượng (nút, nhãn, tab, tiêu đề); emoji chỉ trong câu chữ cảm xúc.
- **Mười luật UI chung** (spec §4, bảng "Mười luật UI chung") áp cho mọi CSS mới: bo góc lồng nhau `calc(ngoài − đệm)`; đường kẻ mảnh dùng alpha (viền sticker dày giữ mực đặc); token màu viết `oklch()` sau dòng hex dự phòng; gradient `in oklch` sau dòng dự phòng; nét icon theo độ đậm chữ; đổi icon có `blur(4px)`; tối dùng 3 bậc bề mặt; `dvh` sau dòng `vh` dự phòng; mask mờ mép chỉ cho carousel (không cho bảng/biểu đồ).
- Tương phản chữ ≥ 4.5:1 ở cả hai chế độ. Tôn trọng `prefers-reduced-motion`.
- Mặc định màu: đã lưu `vocab_theme` thì theo đó; chưa lưu thì theo `prefers-color-scheme`.
- Cập nhật `CAY-CODE.md` trong cùng commit khi thêm/đổi tên hàm hay khối (có phép thử canh tên hàm).
- Lệnh thử (Windows): `node kiem-thu/kiem-thu.js` · `node kiem-thu/kiem-thu-sql.js` · `CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe" REQUIRE_BROWSER=1 node kiem-thu/kiem-thu-mobile.js`. Điểm gốc 17/11/2026: logic 838/838, điện thoại 139/139.
- Phép thử mới của kế hoạch này đặt trong một khối `// ===== GIAO DIỆN POP STICKER =====` ở cuối IIFE chính của `kiem-thu.js`, ngay trước `await Promise.all(pending);` (ở đó `A` = trang quản trị, `S` = trang học sinh đã nạp). Kiểu viết: `check("pop: …", () => … return true | "lý do")`. Phép thử bố cục mới đặt trong `kiem-thu-mobile.js` sau khối "LUỒNG THẬT", dùng `ghi(ten, ok, chiTiet)`.

## Review Focus

1. **Tên bộ / nhãn dài ở 360px** (ví dụ "CP.FT130 - AUG W1 — Từ vựng chủ đề môi trường và biến đổi khí hậu", nhãn "🚨 Quá hạn 12 ngày · còn 21 từ chưa học"): phải xuống dòng gọn, không tràn ngang, nhãn không đè nút. → phép thử 2.4 / 3.1.
2. **Dữ liệu chưa đọc được** (`streak === null`, `duDuLieu === false`, mạng hỏng): chip chuỗi hiện "—", dải 7 ngày hiện "chưa đọc được", không bao giờ vẽ thành 0 hay ngày trống. → phép thử 2.2 / 2.3.
3. **Thanh đáy che nội dung / bàn phím ảo che ô gõ**: phần cuối trang không bị thanh đáy che (kể cả vùng an toàn iPhone); trong màn gõ đáp án, ô nhập nằm trong vùng đáy dính (`position: sticky`) nên không bị phím ảo đẩy mất. → phép thử 2.1 / 4.2.
4. **Tương phản ở chế độ tối** cho mọi cặp chữ/nền: chữ phụ trên thẻ, chữ trên khối màu, chữ trong ô đúng/sai, link. → phép thử 1.3 (tính bằng công thức WCAG trên giá trị token).
5. **Bàn phím và tiêu điểm**: phím 1–4 / A D W S P vẫn chạy; vòng tiêu điểm thấy rõ trên nút sticker ở cả hai chế độ; nhấn nút "lún" không làm nhảy bố cục. → phép thử 1.3 / 4.2 / 4.4.

---

# PHASE 1 — Nền móng (phiên 1)

### Task 1.1: Nhánh + công cụ chụp màn hình

**Files:**
- Create: `kiem-thu/chup-man-hinh.js`
- Modify: `.gitignore` (thêm `kiem-thu/anh-chup/`)
- Commit sẵn có: `docs/superpowers/specs/…-design.md`, `docs/superpowers/plans/…md`, `.gitignore` (dòng `.superpowers/`)

**Interfaces:**
- Produces: `node kiem-thu/chup-man-hinh.js [thu-muc-ra=kiem-thu/anh-chup]` → ảnh PNG đặt tên `<may>-<che-do>-<man>.png` với `may ∈ {m390, d1366}`, `che-do ∈ {sang, toi}`. Danh sách màn là mảng `MAN = [[ten, trang, jsSauKhiNap]]` ở đầu file để các phase sau thêm màn.

- [x] **Step 1:** *(đã làm ở phiên lập kế hoạch)* nhánh `giao-dien-pop-sticker` + commit spec, plan, `.gitignore`. Mỗi phase làm trên nhánh con tách từ nhánh này; phiên lập kế hoạch rà rồi merge vào `giao-dien-pop-sticker`.
- [ ] **Step 2:** Viết `chup-man-hinh.js`: máy chủ http tĩnh trỏ `vocab-app/` (trả `js/config.js` rỗng nếu thiếu — y như `kiem-thu-mobile.js`), Chromium tìm theo `CHROME_PATH`, `addInitScript` một Supabase giả **có dữ liệu** (dựng theo đúng hình dạng bảng `DB` ở đầu `kiem-thu.js`: `vocab_sets.title`, `vocab_words.phonetic`, `word_senses.part_of_speech/definition`, `srs_states`, `question_attempts`…), tôn trọng `.range(a,b)`, `.gt(cot,v)`, `.limit(n)` (thiếu là các vòng đọc trang lặp vô hạn), `.single()/.maybeSingle()`. Đặt sẵn `vocab_guide_seen_s1` để không bật hướng dẫn. Chế độ tối: `localStorage.vocab_theme = "dark"`; sáng: `"light"`. Màn ban đầu: đăng nhập, trang chủ, chi tiết bộ (`openSet(<id>)`), ôn tập (`showReviewHub()`), tiến độ (`showMyProgress()`), quản trị.
- [ ] **Step 3:** Chạy `node kiem-thu/chup-man-hinh.js`, mở vài ảnh, xác nhận trang chủ có tên bộ + số liệu thật (không phải băng lỗi). Commit.

### Task 1.2: Chế độ màu theo điện thoại

**Files:**
- Modify: `vocab-app/js/common.js` (khối "Chủ đề sáng / tối", hàm `applySavedTheme`, `toggleTheme`)
- Test: `kiem-thu/kiem-thu.js`, `kiem-thu/kiem-thu-mobile.js`

**Interfaces:**
- Produces: `chonCheDoMau(daLuu: "light"|"dark"|null, mayToi: boolean) → "light"|"dark"` (hàm toàn cục trong common.js). Cơ chế lớp giữ nguyên: `:root` = tối, `html.light` = sáng.

- [ ] **Step 1: Phép thử**
```js
check("pop: chế độ màu — đã lưu thì theo lưu, chưa lưu thì theo máy", () => {
  const f = S.win.chonCheDoMau;
  if (typeof f !== "function") return "thiếu chonCheDoMau";
  const ca = [[null,true,"dark"],[null,false,"light"],["light",true,"light"],["dark",false,"dark"]];
  const sai = ca.filter(([l,m,k]) => f(l,m) !== k);
  return sai.length ? "sai: " + JSON.stringify(sai) : true;
});
```
- [ ] **Step 2:** Chạy `node kiem-thu/kiem-thu.js` → mục trên FAIL "thiếu chonCheDoMau".
- [ ] **Step 3:** Viết `chonCheDoMau`; `applySavedTheme` đọc `localStorage` + `window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches` (jsdom không có `matchMedia` → coi là sáng, không được ném lỗi), thêm `html.light` khi kết quả là `"light"`. Khi chưa lưu thì nghe `matchMedia(...).addEventListener("change", …)` để đổi theo máy ngay. `toggleTheme` giữ hành vi ghi `vocab_theme`.
- [ ] **Step 4:** Thêm vào `kiem-thu-mobile.js` một vòng đo ở 360px với `newContext({ colorScheme: "dark" })` và `{ colorScheme: "light" }` cho `hoc-sinh.html`: `ghi("pop: máy tối → web tối", !document.documentElement.classList.contains("light"))` và ngược lại; cùng vòng đó chạy lại kiểm tra "không phần tử nào thò khỏi mép phải".
- [ ] **Step 5:** Ba bộ phép thử xanh. Commit.

### Task 1.3: Token, font, thành phần cơ bản

**Files:**
- Modify: `vocab-app/css/style.css` (khối `:root`, `html.light`, `body`, tiêu đề, nút, ô nhập, thẻ, badge, thanh %, hộp thoại, toast, băng cảnh báo, `:focus-visible`)
- Test: `kiem-thu/kiem-thu.js`

**Interfaces:**
- Produces (tên biến CSS mà mọi phase sau dùng — giữ biến cũ, đổi giá trị, thêm biến mới):

| Biến | Tối (`:root`) | Sáng (`html.light`) | Dùng cho |
|---|---|---|---|
| `--bg` | `#2A2631` | `#FFF6E5` | nền trang |
| `--card` | `#353040` | `#FFFFFF` | thẻ |
| `--bg2` | `#433D4E` | `#FBEFD9` | rãnh, ô nhập, ô trống |
| `--card2` | `#3E3849` | `#F6ECD8` | nút phụ, vùng nổi nhẹ |
| `--text` | `#F4EDE0` | `#17130B` | chữ |
| `--muted` | `#B9B0C4` | `#5E5546` | chữ phụ |
| `--border` | `rgb(244 237 224 / 0.12)` | `rgb(23 19 11 / 0.12)` | đường kẻ mảnh (bảng, phân cách) — alpha |
| `--noi` *(mới)* | `#433D4E` | `#FFFFFF` | bề mặt lớp nổi: hộp thoại, menu, thả xuống (tối: bậc 3 sáng nhất) |
| `--ic-400…--ic-800` *(mới)* | `1.75 / 2 / 2.25 / 2.5 / 2.75` | | nét icon theo độ đậm chữ |
| `--ink` *(mới)* | `#131017` | `#17130B` | viền + bóng sticker |
| `--sun` / `--blue` / `--mint` / `--coral` *(mới)* | `#FFD43B` / `#4C6EF5` / `#3BC97E` / `#FF6B6B` | như tối | khối màu |
| `--amber` *(mới)* | `#FF9F43` | `#FF9F43` | khối cam (quá hạn 1 ngày) |
| `--on-sun`,`--on-mint`,`--on-coral`,`--on-amber` *(mới)* | `#17130B` | `#17130B` | chữ trên khối |
| `--on-blue` *(mới)* | `#FFFFFF` | `#FFFFFF` | chữ trên khối xanh |
| `--accent` | `#9DB0FF` | `#3B5BDB` | link, chữ nhấn |
| `--accent-btn` | `var(--blue)` | `var(--blue)` | nền nút chính |
| `--green` / `--red` / `--orange` | `#3BC97E` / `#FF6B6B` / `#FFB648` | `#0B7A45` / `#C92A2A` / `#9C4F00` | chữ trạng thái |
| `--ok-bg`/`--ok-fg` *(mới)* | `#24503B` / `#B6F5D2` | `#C8F5DC` / `#0D3B24` | ô đúng |
| `--no-bg`/`--no-fg` *(mới)* | `#5B2B33` / `#FFC2C2` | `#FFD6D6` / `#5C1111` | ô sai |
| `--sticker-1` / `--sticker-2` *(mới)* | `3px 3px 0 var(--ink)` / `5px 5px 0 var(--ink)` | như tối | bóng đặc |
| `--r-sm` / `--r-md` / `--r-lg` | `10px` / `14px` / `20px` | | bo góc |
| `--font-tieu-de` / `--font-chu` *(mới)* | `"Baloo 2", "Lexend", system-ui, sans-serif` / `"Lexend", "Segoe UI", system-ui, sans-serif` | | |

Mọi giá trị màu trong bảng: viết một dòng hex (như bảng) rồi ngay sau là dòng `oklch()` tương đương (cùng biến, khai báo lại) — trình duyệt cũ giữ dòng hex. Phép thử tương phản đọc dòng **hex**. Thay mọi `vh` bằng cặp `…vh; …dvh` (7 chỗ: `grep -n "[0-9]vh" vocab-app/css/style.css`). Mọi `linear-gradient(`/`conic-gradient(` thêm dòng thứ hai có `in oklch`.

`--st-vang/--st-cam/--st-do` (dải 4 mức): chọn lại cho hợp bảng màu bằng phép đo của skill `dataviz` (`references/palette.md` + validator), giữ yêu cầu tách màu cho người mù màu như chú thích hiện có; ghi số đo vào chú thích.

Thành phần (class giữ tên cũ): `button`/`.btn` = nền `--accent-btn`, chữ `--on-blue`, viền 2.5px `--ink`, bóng `--sticker-1`, `:active` dịch `translate(2px,2px)` + bóng 1px; `.btn-ghost` = nền `--card`, chữ `--text`; `.btn-green` = nền `--mint`, chữ `--on-mint`; mới `.btn-sun` (nền `--sun`) và `.btn-ink` (nền `--ink`, chữ `--sun`). `.card` = viền 2.5px `--ink` + `--sticker-1` + bo `--r-lg`. `.badge` = viên thuốc viền 2px `--ink`. Thanh % = viền 2.5px `--ink`, nền `--bg2`. Ô nhập = viền 2.5px `--ink`, tiêu điểm thêm `--sticker-1`. Dòng bảng (`tr`, `td`) **không** có bóng. `body` cỡ chữ 16px, `font-family: var(--font-chu)`; `h1–h3` dùng `var(--font-tieu-de)`. `@media (prefers-reduced-motion: reduce)` tắt dịch chuyển và chuyển động.

- [ ] **Step 1: Phép thử**
```js
check("pop: token sáng/tối đúng giá trị spec", () => {
  const khoi = sel => (S.css.match(new RegExp(sel.replace(/[.]/g,"\\.") + "\\s*\\{([^}]*)\\}")) || [])[1] || "";
  const gt = (k, ten) => ((k.match(new RegExp(ten + "\\s*:\\s*([^;]+);")) || [])[1] || "").trim().toUpperCase();
  const toi = khoi(":root"), sang = khoi("html.light");
  const can = [[toi,"--bg","#2A2631"],[toi,"--ink","#131017"],[toi,"--card","#353040"],[toi,"--text","#F4EDE0"],
               [sang,"--bg","#FFF6E5"],[sang,"--ink","#17130B"],[sang,"--card","#FFFFFF"]];
  const sai = can.filter(([k,t,v]) => gt(k,t) !== v).map(([,t,v]) => t + "≠" + v);
  return sai.length ? sai.join(", ") : true;
});
check("pop: mọi cặp chữ/nền ≥ 4.5:1 ở cả hai chế độ", () => { /* đọc hex từ :root và html.light như trên,
  tính tỉ lệ WCAG (độ chói tương đối sRGB), kiểm các cặp:
  text/bg, text/card, muted/bg, muted/card, accent/bg, accent/card, on-sun/sun, on-blue/blue,
  on-mint/mint, on-coral/coral, ok-fg/ok-bg, no-fg/no-bg, green/card, red/card, orange/card.
  Trả về danh sách cặp dưới 4.5 kèm tỉ lệ. */ });
check("pop: font Baloo 2 + Lexend, bỏ Be Vietnam Pro", () =>
  /family=Baloo\+2/.test(S.css) && /family=Lexend/.test(S.css) && !/Be\+Vietnam\+Pro/.test(S.css) ? true : "font chưa đổi");
check("pop: luật UI chung trong CSS", () => {
  const css = S.css, loi = [];
  // mỗi dòng có vh phải có dòng dvh đi kèm trong cùng khối
  const vh = (css.match(/[^d]\b\d+vh\b/g) || []).length, dvh = (css.match(/\d+dvh\b/g) || []).length;
  if (dvh < vh) loi.push(`vh ${vh} chỗ, dvh ${dvh} chỗ`);
  const grad = (css.match(/(linear|conic|radial)-gradient\(/g) || []).length, ok = (css.match(/gradient\([^)]*in oklch/g) || []).length;
  if (ok * 2 < grad) loi.push(`gradient có in oklch: ${ok}/${grad}`);
  if (!/--border:\s*rgb\([^)]*\/\s*0?\.\d+\)/.test(css)) loi.push("--border chưa là alpha");
  if (!/oklch\(/.test(css)) loi.push("chưa có token oklch");
  return loi.length ? loi.join("; ") : true;
});
check("pop: có vòng tiêu điểm và tắt chuyển động khi máy yêu cầu", () =>
  /:focus-visible\s*\{[^}]*outline:\s*[23]px solid/.test(S.css) && /prefers-reduced-motion:\s*reduce/.test(S.css) ? true : "thiếu");
```
- [ ] **Step 2:** Chạy → bốn mục FAIL.
- [ ] **Step 3:** Viết lại khối token + font + thành phần như bảng trên. Nếu phép thử tương phản báo một cặp dưới 4.5 thì chỉnh **giá trị biến phụ** (`--muted`, `--accent`, `--green`…), không chỉnh màu khối spec.
- [ ] **Step 4:** Chạy ba bộ phép thử; phân loại mục đỏ theo luật "hình thức / ý nghĩa" ở Global Constraints. Chạy `chup-man-hinh.js`, xem ảnh 390 + 1366 sáng/tối: mọi màn cũ đã mang màu/viền mới và không vỡ. Commit.

### Task 1.4: Biểu tượng SVG dùng chung

**Files:**
- Modify: `vocab-app/js/common.js` (thêm bộ biểu tượng + `icon`), `vocab-app/js/engine3.js` (`overdueBadge`, `setSummaryBadge`, `setBlockerBadge`), `mountThemeButton` trong common.js
- Modify: `vocab-app/css/style.css` (`.ic`)
- Test: `kiem-thu/kiem-thu.js`

**Interfaces:**
- Produces: `icon(ten: string, cls = "") → string` — trả `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">…</svg>`, nét `currentColor`, rộng 2.4, bo tròn; tên lạ trả `""` và `console.warn`. Bộ tên cố định: `home flame chart x back next search volume user users sun moon check alert clock calendar sleep sparkles trophy book cards pencil info key logout lock refresh`.
- Bảng đổi emoji → biểu tượng trong nhãn dùng chung: 🚨→`alert` · 🗓️→`calendar` · ⏰→`clock` · 💤→`sleep` · ✨→`sparkles` · 👤→`user` · 👥→`users` · ✅→`check` · ⚠️→`alert` · 🔥→`flame` · 🏆→`trophy` · 📚→`book` · 🃏→`cards` · ✏️→`pencil` · 🔑→`key` · ☀️/🌙→`sun`/`moon`.

- [ ] **Step 1: Phép thử**
```js
check("pop: icon() trả svg ẩn với trình đọc màn hình", () => {
  const h = S.win.icon("home");
  return /^<svg[^>]*class="ic[^"]*"[^>]*aria-hidden="true"/.test(h) && S.win.icon("khong-co") === "" ? true : h.slice(0, 80);
});
check("pop: nhãn dùng chung không còn emoji làm biểu tượng", () => {
  const src = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
  const m = src.match(/function (overdueBadge|setSummaryBadge|setBlockerBadge)\([\s\S]*?\n\}/g) || [];
  const bad = m.filter(f => /\p{Extended_Pictographic}/u.test(f));
  return m.length === 3 && !bad.length ? true : "còn emoji trong " + bad.map(f => f.slice(9, 30)).join(", ");
});
```
- [ ] **Step 2:** Chạy → FAIL.
- [ ] **Step 3:** Viết bộ biểu tượng (đường SVG tự vẽ kiểu Lucide, nhúng chuỗi) + `icon()`; đổi emoji trong ba hàm nhãn theo bảng; nút đổi chế độ dùng `icon("sun"|"moon")` + `aria-label`. `.ic { width: 1.15em; height: 1.15em; vertical-align: -0.2em; flex: none; stroke-width: var(--ic-net, var(--ic-500)) }` — SVG **không** ghi `stroke-width` cứng; đặt `--ic-net` theo độ đậm chữ của vùng chứa (ví dụ `button, .badge, nav a { --ic-net: var(--ic-700) }`, chữ thân `--ic-400`). Tiện ích đổi icon: `.ic-doi` chứa hai `.ic`, cái đang tắt `opacity: 0; filter: blur(4px); transform: scale(.8)`, chuyển 180ms; `prefers-reduced-motion` → không chuyển động. Nút sáng/tối dùng `.ic-doi`. Phép thử thêm: `check("pop: icon() không ghi cứng stroke-width", () => !/stroke-width/.test(S.win.icon("home")) || "còn stroke-width cứng")`.
- [ ] **Step 4:** Ba bộ xanh (phép thử nào khớp emoji cũ trong nhãn → sửa theo luật hình thức, giữ phần kiểm chữ/ý nghĩa). Chụp ảnh trang quản trị + trang chủ để thấy nhãn mới. Commit.

---

# PHASE 2 — Khung + trang chủ (phiên 2)

### Task 2.1: Khung trang học sinh — thanh đáy + menu tài khoản

**Files:**
- Modify: `vocab-app/hoc-sinh.html` (khối `.topbar` dòng ~17–38, `switchView`), `vocab-app/css/style.css`
- Test: `kiem-thu/kiem-thu.js`, `kiem-thu/kiem-thu-mobile.js`

**Interfaces:**
- Produces: `<body class="trang-hs">`; trong `.topbar`: `.brand`, `<nav>` giữ `#nav-home #nav-review #nav-progress` (mỗi mục = `icon()` + `<span>` chữ), `<details id="tai-khoan" class="tai-khoan">` với `<summary>` (biểu tượng `user` + `aria-label="Tài khoản"`) và `.tb-phai` bên trong chứa `#whoami`, nút Đổi mật khẩu (`openChangePw()`), nút Đăng xuất (giữ nguyên lệnh hiện có); `mountThemeButton` tự gắn `#theme-btn` vào `.tb-phai` như cũ. `switchView(name)` bật `body.dang-lam-bai` khi `name ∈ {"session","flashcard"}`.
- CSS: `@media (max-width: 767px) { .trang-hs .topbar nav { position: fixed; left: 0; right: 0; bottom: 0; … padding-bottom: env(safe-area-inset-bottom) } }`; `.trang-hs .container` có `padding-bottom` ≥ chiều cao thanh đáy + 16px; `body.dang-lam-bai .topbar nav { display: none }`. Từ 768px trở lên thanh nằm trên như cũ.

- [ ] **Step 1: Phép thử (jsdom)**
```js
check("pop: menu tài khoản chứa đổi mật khẩu, đổi màu, đăng xuất", () => {
  const d = S.win.document, tk = d.getElementById("tai-khoan");
  if (!tk || tk.tagName !== "DETAILS") return "thiếu <details id=tai-khoan>";
  const t = tk.innerHTML;
  return /openChangePw/.test(t) && /clearStudentSession/.test(t) && tk.querySelector("#theme-btn") && tk.querySelector("#whoami") ? true : "thiếu nút";
});
check("pop: vào bài thì ẩn thanh điều hướng, ra thì hiện", () => {
  const w = S.win; w.switchView("session"); const a = w.document.body.classList.contains("dang-lam-bai");
  w.switchView("home"); const b = w.document.body.classList.contains("dang-lam-bai");
  return a && !b ? true : `session:${a} home:${b}`;
});
```
- [ ] **Step 2: Phép thử (Chromium, `kiem-thu-mobile.js`)** ở 360 và 390, trang `hoc-sinh.html`: `nav` có `position: fixed` và `|rect.bottom − innerHeight| ≤ 1`; mỗi `nav a` cao ≥ 44 và rộng ≥ 64; `padding-bottom` của `.container` ≥ chiều cao `nav`; ở 1366px `nav` **không** fixed. Tên: `"pop: thanh đáy …"`.
- [ ] **Step 3:** Chạy → FAIL. Viết markup + CSS + một dòng trong `switchView`.
- [ ] **Step 4:** Ba bộ xanh (các phép thử "thanh trên …px: đủ tab" vẫn phải xanh ở máy tính). Chụp ảnh. Commit.

### Task 2.2: Dải 7 ngày — dữ liệu

**Files:**
- Modify: `vocab-app/js/engine3.js` (`getStudentActivity` ~dòng 5285; thêm `phanLoaiBayNgay` ngay sau nó)
- Test: `kiem-thu/kiem-thu.js`

**Interfaces:**
- Produces: `getStudentActivity(...)` trả thêm `ngayChuoi: string[]` (= các phần tử của tập `days` **sau** bước lọc `ngayHocThucSu`, tức đúng tập dùng để đếm chuỗi). `phanLoaiBayNgay(act, homNay: "YYYY-MM-DD") → Array<{ ngay: string, loai: "hoc"|"ranh"|"bo"|"nay"|"chua-doc", homNay: boolean }>` dài 7, cũ → mới, phần tử cuối là hôm nay. Luật: `act.duDuLieu === false` → mọi ô `"chua-doc"`; ngày trong `ngayChuoi` mà `act.ngayRanh.has(ngay)` và `!act.byDay[ngay]` → `"ranh"`; ngày khác trong `ngayChuoi` → `"hoc"`; hôm nay không trong `ngayChuoi` → `"nay"`; còn lại `"bo"`. Ngày tính theo giờ Việt Nam bằng hàm ngày sẵn có trong common.js.

- [ ] **Step 1: Phép thử**
```js
check("pop: dải 7 ngày khớp luật chuỗi", () => {
  const f = S.win.phanLoaiBayNgay, H = ds(0);
  const act = { duDuLieu: true, ngayChuoi: [ds(-1), ds(-3)], ngayRanh: new Set([ds(-3)]),
                byDay: { [ds(-1)]: 5, [ds(-2)]: 9 } };
  const r = f(act, H), loai = r.map(x => x.loai).join(",");
  // ds(-2) có làm câu nhưng KHÔNG trong ngayChuoi (sau mốc đổi luật, chưa xong flow) → "bo", không được xanh
  const mong = ["bo","bo","bo","ranh","bo","hoc","nay"].join(",");
  if (r.length !== 7 || !r[6].homNay) return "sai độ dài / hôm nay";
  return loai === mong ? true : loai;
});
check("pop: dải 7 ngày khi chưa đọc được dữ liệu", () => {
  const r = S.win.phanLoaiBayNgay({ duDuLieu: false, ngayChuoi: [], ngayRanh: new Set(), byDay: {} }, ds(0));
  return r.every(x => x.loai === "chua-doc") ? true : r.map(x => x.loai).join(",");
});
check("pop: hôm nay đã tính chuỗi thì là 'hoc'", () =>
  S.win.phanLoaiBayNgay({ duDuLieu: true, ngayChuoi: [ds(0)], ngayRanh: new Set(), byDay: { [ds(0)]: 3 } }, ds(0))[6].loai === "hoc");
```
- [ ] **Step 2:** Chạy → FAIL. Viết. Chạy → xanh (kể cả mọi phép thử chuỗi ngày cũ). Commit.

### Task 2.3: Khối "việc hôm nay" + dải 7 ngày

**Files:**
- Modify: `vocab-app/hoc-sinh.html` (khối `#view-home` dòng ~43–72; template `#goal-card` và `#cta-main` trong hàm vẽ ~dòng 1100–1240; lời chào trong `_showHomeThat`)
- Test: `kiem-thu/kiem-thu.js`, `kiem-thu/kiem-thu-mobile.js`

**Interfaces:**
- Consumes: `phanLoaiBayNgay`, `_homeAct`, `icon()`, token Task 1.3.
- Produces: `<section id="khoi-hom-nay" class="khoi-hom-nay">` (nền `--sun`, viền 3px `--ink`, `--sticker-2`) chứa `#goal-card` (vòng tròn `.goal-ring` + "X/Y từ" + dòng phụ) và `#cta-main` (nút `.btn-ink` cả chiều ngang). Mọi nhánh nội dung hiện có của `#cta-main` và `#goal-card` giữ nguyên ý (làm tiếp bài dở · ôn hôm nay N từ · xong ôn còn bộ giao · xong hết bằng `xongThiLamGi()`). Đầu trang: `.chao` (lời chào nhỏ) + `#home-greet` (tên, Baloo 2) + chip chuỗi `#chip-chuoi` (`icon("flame")` + số, `null` → "—"). `<div id="bay-ngay" class="bay-ngay">` gồm 7 `.ngay[data-loai][data-hom-nay]` + nhãn thứ (T2…CN, "Nay"); `"chua-doc"` hiện ô gạch chéo + `title="Chưa đọc được dữ liệu — chuỗi của em không bị mất"`. Nút "Cách học đúng" chuyển thành nút biểu tượng `info` cạnh lời chào (giữ `onclick="hopCachHocDung()"` và class `.nut-cach-hoc`). Máy tính ≥ 1024px: hai cột (trái: khối hôm nay + 7 ngày + lối vào `#due-details`; phải: danh sách bộ).

- [ ] **Step 1: Phép thử (jsdom, sau `await S.win.showHome()`)**
```js
check("pop: trang chủ có khối hôm nay chứa vòng tròn và nút", () => {
  const d = S.win.document, k = d.getElementById("khoi-hom-nay");
  return k && k.contains(d.getElementById("goal-card")) && k.contains(d.getElementById("cta-main")) ? true : "thiếu khối";
});
check("pop: dải 7 ngày vẽ đủ 7 ô, ô cuối là hôm nay", () => {
  const o = [...S.win.document.querySelectorAll("#bay-ngay .ngay")];
  const hop = new Set(["hoc","ranh","bo","nay","chua-doc"]);
  return o.length === 7 && o.every(x => hop.has(x.dataset.loai)) && o[6].dataset.homNay === "1" ? true : o.map(x => x.dataset.loai).join(",");
});
check("pop: chip chuỗi hiện — khi chưa biết, không hiện 0", () => { /* gán _homeAct.streak = null rồi gọi hàm vẽ đầu trang;
  chip phải chứa "—" và không chứa ">0<" */ });
```
- [ ] **Step 2: Phép thử (Chromium)** 360/390: `#khoi-hom-nay` và `#cta-main` nằm trọn trong `innerHeight` đầu tiên (không cuộn) khi dựng markup mẫu có lời chào + khối + dải; `#bay-ngay` không tràn ngang.
- [ ] **Step 3:** Chạy → FAIL. Viết lại HTML tĩnh + template. Chạy ba bộ, phân loại mục đỏ. Chụp ảnh sáng/tối 390 + 1366, so với `trang-chu-va-toi-v2.html` / `toi-lam-lai-v6.html`. Commit.

### Task 2.4: Thẻ bộ từ ở trang chủ

**Files:**
- Modify: `vocab-app/hoc-sinh.html` (hàm `card` trong `_showHomeThat` ~dòng 381+, phần dựng nhóm/thư mục ngay sau), `vocab-app/css/style.css` (khối "THẺ BỘ TỪ VỰNG")
- Test: `kiem-thu/kiem-thu.js`, `kiem-thu/kiem-thu-mobile.js`

**Interfaces:**
- Giữ class móc: `.set-card`, `.sc-mine`, `.sc-via`, `.sc-tags`, `.sc-stat`, `.sc-daHoc`, `.sc-acts`, `.sc-phu`, `.badge`. Giữ thứ tự nhóm/sắp xếp và luật chọn **một** nhãn nặng nhất, luật bỏ nhãn hạn, luật màu "chỉ 100% mới xanh".
- Bố cục mới mỗi thẻ: hàng 1 = `.sc-title` (Baloo 2) + một viên thuốc trạng thái (nhãn hạn/quá hạn/bộ mới); hàng 2 = thanh `.sc-bar` (rộng = `daHoc/total`, màu theo `mauHoc`) + số `daHoc/total`; hàng 3 = dòng chữ nhỏ gom số phụ (chữ của badge `.sc-daHoc` + "· N đã thuộc" + nguồn giao `.sc-via` dạng chữ có `icon("user"|"users")`); hàng 4 = `.sc-acts` (Vào học = `.btn-sun`, Flashcard + Bài tập = `.btn-ghost .sc-phu`). Bộ giao riêng (`.sc-mine`): bóng đổ màu `--blue` thay `--ink`. Thư mục bộ chung: `<details>` viền sticker, `summary` có `icon("book")`.

- [ ] **Step 1: Phép thử (Chromium)** 360px, dựng markup thẻ mẫu với tên dài "CP.FT130 - AUG W1 — Từ vựng chủ đề môi trường và biến đổi khí hậu" và nhãn "Quá hạn 12 ngày · còn 21 từ chưa học": không phần tử nào tràn khung thẻ, viên thuốc không đè nút, mỗi nút trong `.sc-acts` cao ≥ 44.
- [ ] **Step 2: Phép thử (jsdom)** `"pop: thẻ bộ có đúng một thanh tiến độ và số đã học/tổng"` — mỗi `.set-card` có đúng 1 `.sc-bar` và chữ khớp `/\d+\/\d+/`.
- [ ] **Step 3:** Chạy → FAIL. Viết. Ba bộ xanh. Chụp ảnh. Commit. **Hết phase 2.**

---

# PHASE 3 — Chi tiết bộ (phiên 3)

### Task 3.1: Đầu màn chi tiết bộ

**Files:** Modify `vocab-app/hoc-sinh.html` (`#view-set` dòng ~105–124, `_openSetThat`), `vocab-app/css/style.css`. Test `kiem-thu.js`, `kiem-thu-mobile.js`.

**Interfaces:**
- Giữ: `#set-title`, `#set-desc`, `#set-search`, `#set-words`, `.hai-nut-lon` (hai nút **Flashcard** = `openFlashcardPicker()`, **Bài tập** = `openModePicker()`, bằng nhau), `.hang-tim` (ô tìm + nút trợ giúp `helpMemory()` cùng hàng, nút ghim mép phải).
- Mới: nút quay về tròn `.nut-ve` (`icon("back")`, `aria-label="Về trang chủ"`, `onclick="showHome()"`); viên thuốc hạn góc phải (dùng lại luật nhãn hạn của trang chủ); `#set-tien-do` = một thanh + dòng "X/Y từ đã học · Z đã thuộc" lấy từ số liệu `_openSetThat` đang có.

- [ ] **Step 1:** Phép thử jsdom: sau `await S.win.openSet("set1")`, `#view-set` có `.nut-ve`, `#set-tien-do .bar` và `.hai-nut-lon` có đúng 2 nút gọi đúng hai hàm trên. Chromium 360: `.hai-nut-lon` hai nút rộng bằng nhau (lệch ≤ 1px), tên bộ dài không tràn.
- [ ] **Step 2:** FAIL → viết → ba bộ xanh → chụp → commit.

### Task 3.2: Dòng từ + ô bậc nhớ I–V

**Files:** Modify `vocab-app/hoc-sinh.html` (`renderSetWords`, `dongTuHtml`, `veLaiMotTu`, `hangNutTu`, hằng `WORD_HEAD_S`), `vocab-app/css/style.css` (khối "HÀNG TỪ VỰNG", "Chỉ báo BẬC NHỚ"). Test `kiem-thu.js`, `kiem-thu-mobile.js`.

**Interfaces:**
- Giữ class móc `.word-row`, `.w-row`, `.w-body`, `.w-state`, `.w-meta`, `.w-lite`, `.bac-chip`, `.wl-*`, `.trong`, và luật "hai ô nút bằng nhau, đúng hàng lối".
- Bố cục: trên điện thoại mỗi từ = lưới 2 cột: trái (từ đậm + loại từ nhỏ / nghĩa dưới), phải `.bac-chip` hình vuông 34px viền `--ink`, chữ số La Mã, màu theo thang hiện có (bậc thấp `--coral` → bậc 5 `--mint`); hàng nút Ưu tiên / Đã thuộc dưới cùng. Ngăn cách dòng bằng nét đứt `--border`. Từ máy tính giữ bảng 4 cột hiện tại (Từ · Trạng thái · Nghĩa · Mức thuộc) với áo mới.

- [ ] **Step 1:** Chromium 360 + phép thử "dòng từ ở Tiến độ · khung 330px" hiện có phải còn xanh; thêm `"pop: ô bậc nhớ vuông, không bị bóp"` — `.bac-chip` rộng = cao (±1px) và ≥ 30px.
- [ ] **Step 2:** FAIL → viết → ba bộ xanh → chụp → commit.

### Task 3.3: Chọn dạng bài / chế độ flashcard

**Files:** Modify `vocab-app/hoc-sinh.html` (`#view-modes`, `#view-fcmodes`, `openModePicker`, `openFlashcardPicker`), CSS khối `.mode-grid/.mode-card`. Test cả hai bộ.

**Interfaces:** Giữ `.mode-sec`, `.mode-grid`, `.mode-card`, `.m-ico`, `.m-name`, `.m-desc`, `.m-status`. `.m-ico` chứa `icon()` thay emoji. Mỗi `.mode-card` là thẻ sticker; một cột < 768px, hai cột ≥ 768px; thẻ bị khoá dùng nền `--bg2` + chữ `--muted`, không bóng.

- [ ] **Step 1:** Phép thử mobile hiện có cho `.mode-grid` (5 thẻ dài) phải xanh; thêm jsdom `"pop: thẻ dạng bài không dùng emoji làm biểu tượng"` (`.m-ico` không chứa `\p{Extended_Pictographic}`).
- [ ] **Step 2:** FAIL → viết → ba bộ xanh → chụp → commit. **Hết phase 3.**

---

# PHASE 4 — Làm bài + flashcard (phiên 4)

### Task 4.1: Khung màn làm bài

**Files:** Modify `vocab-app/hoc-sinh.html` (`#view-session` dòng ~176–181, `renderQuestion` phần đặt nhãn/thanh, `confirmExit`), CSS. Test cả hai bộ. Thêm màn làm bài vào `MAN` của `chup-man-hinh.js` (gọi các hàm vẽ với một `curSession` dựng sẵn nếu Supabase giả không mở được phiên).

**Interfaces:** Giữ `#session-label`, `#session-bar`, `#session-area`. Hàng đầu `.bai-dau`: nút `.nut-thoat` (`icon("x")`, `aria-label="Thoát — tiến độ được lưu"`, `onclick="confirmExit()"`) + `.progress-line` dày 14px + `#bai-dem` "i/N". `#session-label` thành dòng chữ nhỏ in hoa dưới hàng đầu. Chữ "Thoát (tiến độ được lưu)" chuyển vào `title` + hộp xác nhận hiện có.

- [ ] **Step 1:** jsdom: dựng một câu trắc nghiệm qua hàm hiện có trong phép thử phiên làm bài; kiểm `.nut-thoat` gọi `confirmExit`, `#bai-dem` khớp `/^\d+\/\d+$/`. FAIL → viết → xanh → commit.

### Task 4.2: Các dạng câu + vùng trả lời dính đáy

**Files:** Modify `vocab-app/hoc-sinh.html` (`renderQuestion`, `renderListenQuestion`, `renderTypingQuestion`, `answerTyped`, `renderMatchingGroup`, `finishMatching`, `answer`, `hienPhanHoi`, `ghiNghiaVaoPhuongAn`, `xemDayDu`, `boQuaCauHong`, `renderLocked`, `renderEmpty`, `bangNhieuHong`, `manChuaTaiDu`), CSS khối trắc nghiệm / nghe / gõ / nối. Test cả hai bộ.

**Interfaces:**
- Giữ `.choice` (+ `.correct`, `.wrong`, trạng thái mờ), `.keycap`, `.ch-nghia`, `#answer-zone`, `.phan-hoi`, `.type-box`, `#type-input`, `#btn-play`, `#play-left`, `.listen-card`, `.match-item`, `.xd-*`, `#btn-skip`. Phím 1–4 giữ.
- Đề: `.card .the-de` giữa màn, từ hỏi `.q-term` Baloo 2 ≥ 32px trên điện thoại. Phương án: nút cả chiều ngang, `.keycap` là ô vuông viền `--ink`. Đúng = nền `--ok-bg` chữ `--ok-fg`; sai = `--no-bg`/`--no-fg`; phương án không liên quan mờ (luật hiện có).
- `#answer-zone` trong `#view-session`: `position: sticky; bottom: 0` trên < 768px, nền `--bg`, có khoảng đệm `env(safe-area-inset-bottom)`. Sau khi trả lời, `.phan-hoi` là thẻ sticker (`--no-bg` khi sai, `--ok-bg` khi đúng) chứa câu phản hồi hiện có + nút "Tiếp" `.btn-ink` cả chiều ngang. Dạng gõ / nghe: ô nhập + nút Nộp nằm trong `#answer-zone` nên dính đáy cùng.

- [ ] **Step 1:** Chromium 390, dựng markup một câu trắc nghiệm đã trả lời sai: `#answer-zone` có `position: sticky`; khối `.choices` cuối không bị `#answer-zone` che (rect cuối `.choice` ≤ rect đầu `#answer-zone` khi cuộn tới cuối); mỗi `.choice` cao ≥ 48. Dựng câu gõ: `#type-input` nằm trong `#answer-zone`.
- [ ] **Step 2:** jsdom: phép thử phím 1–4 hiện có xanh; `"pop: phản hồi sai có nút Tiếp"` — sau `answer(item, sai)` có `.phan-hoi` chứa một `button` gọi bước kế tiếp.
- [ ] **Step 3:** FAIL → viết lần lượt trắc nghiệm → nghe → gõ → nối → màn khoá/rỗng/hỏng → ba bộ xanh → chụp (sáng/tối, 390/1366, đúng + sai) → commit.

### Task 4.3: Màn kết quả

**Files:** Modify `vocab-app/hoc-sinh.html` (`_renderDoneThat`, `nextSetBtn`, `_renderReviewDoneThat`, `renderRecap`), CSS (`.xong-hom-nay` giữ). Test cả hai bộ.

**Interfaces:** Thẻ kết quả lớn: số đúng/sai Baloo 2 cỡ lớn trên hai khối `--mint` / `--coral`, câu chữ hiện có giữ nguyên ý, nút làm lại từ sai / về / bộ kế tiếp giữ hàm gọi hiện có; nút chính `.btn-sun`.

- [ ] **Step 1:** Phép thử màn kết quả hiện có xanh + `"pop: màn kết quả không emoji làm biểu tượng nút"` (mọi `button` trong `#session-area` không bắt đầu bằng emoji). FAIL → viết → xanh → chụp → commit.

### Task 4.4: Flashcard

**Files:** Modify `vocab-app/hoc-sinh.html` (`#view-flashcard`, `openFlashcardView`, `renderFlashcard`, `fcBack`, `fcFlip`, `fcFinish`, `exitFlashcard`), CSS khối flashcard + lật thẻ. Test cả hai bộ.

**Interfaces:** Giữ `#fc-label`, `#fc-bar`, `#fc-area`, `#fc-card`, `.flashcard`, `.back-side`, `.flip-anim`, bốn nút Trước / Nghe (`data-doc`) / Lật / Sau, phím A P W/S D, vuốt chạm, nút "Kết thúc lượt" ở thẻ cuối. Hàng đầu dùng chung `.bai-dau` (Task 4.1, nút thoát gọi `exitFlashcard()`). Thẻ: mặt trước nền `--sun` chữ `--on-sun`, mặt sau `--card`; lớp giả phía sau (`::before`) nền `--blue` lệch 6px tạo xấp bài; cao ≥ 55vh trên điện thoại. Hàng bốn nút dính đáy (`position: sticky; bottom: 0`) < 768px, mỗi nút ≥ 48px, chữ ngắn ("Trước", "Nghe", "Lật", "Sau") + `icon()`; `.keycap` ẩn < 768px.

- [ ] **Step 1:** jsdom: phép thử flashcard hiện có (`fc-card`, `fc-area`) xanh; `"pop: flashcard đủ 4 nút và nút nghe mang data-doc"`. Chromium 360: thẻ + hàng nút không tràn, hàng nút trong khung nhìn.
- [ ] **Step 2:** FAIL → viết → ba bộ xanh → chụp mặt trước/mặt sau sáng + tối → commit. **Hết phase 4.**

---

# PHASE 5 — Ôn tập, Tiến độ, hộp thoại, đăng nhập (phiên 5)

### Task 5.1: Ôn tập (hub + danh sách)

**Files:** Modify `vocab-app/hoc-sinh.html` (`#view-review-hub`, `#view-review-list`, `showReviewHub`, `renderReviewBuckets`, `openReviewList`, `renderReviewList`, `#due-details` ở trang chủ), CSS khối `.rh-*`, `.rh-loi-vao`. Test cả hai bộ.

**Interfaces:** Giữ `#rh-khoi`, `#rh-sub`, `#rh-nhac`, `#rl-title`, `#rl-head`, `#review-list-body`, `.rh-box`, `.rh-nut`, `.rh-acts`, `.rv-*`. Ba khối (quá hạn 2 ngày · quá hạn 1 ngày · hôm nay): có việc → thẻ sticker nền đặc `--coral` / `--amber` / `--sun` (chữ `--ink`); trống → nền `--bg2`, không bóng, chữ `--muted` "Không có từ nào". Biểu tượng `alert`/`clock`/`flame`. Danh sách từ dùng lại kiểu dòng từ Task 3.2.

- [ ] **Step 1:** Phép thử hub hiện có xanh + Chromium 360 không tràn + jsdom `"pop: khối ôn trống không có bóng sticker"` (class trạng thái trống có mặt khi bucket rỗng). FAIL → viết → xanh → chụp → commit.

### Task 5.2: Tiến độ

**Files:** Modify `vocab-app/hoc-sinh.html` (`#view-progress`, `_showMyProgressThat`, `veNhipHoc`, `renderMyProgress`, `pgChip`), CSS `.tile`, `.pg-*`, `.chip`, biểu đồ (`.ch-*`). `vocab-app/js/engine3.js` `chartBlock/chartKpis/chartSvg` **chỉ đổi màu qua biến CSS**, không đổi logic.

**Interfaces:** Giữ `#pg-tiles`, `#pg-chart`, `#pg-chips`, `#pg-search`, `#pg-body`, `#pg-count`, `.tile`, `.t-val`, `.t-sub`, `.chip`, `.on`. Ba ô chỉ số thành ba sticker màu (đã thuộc = `--mint`, cần ôn hôm nay = `--sun`, chuỗi ngày = `--coral`; chữ `--ink`), một hàng ba ô ở ≥ 412px, hai + một ở 360px. Chip lọc: viên thuốc viền `--ink`, đang chọn nền `--blue` chữ `--on-blue`. Ô tìm dùng `icon("search")` thay emoji trong placeholder.

- [ ] **Step 1:** Phép thử Tiến độ hiện có xanh (gồm "dòng từ ở Tiến độ · khung 330px"); thêm Chromium 360 `"pop: ô chỉ số Tiến độ không tràn"`. FAIL → viết → xanh → chụp → commit.

### Task 5.3: Hộp thoại, hướng dẫn, thông báo, băng cảnh báo

**Files:** Modify `vocab-app/hoc-sinh.html` (`modal`, `closeModal`, `openChangePw`, `hopCachHocDung`, `veBuocHuongDan`, `helpMemory`, `hopKhuyenNghi`, `hoiTranOnTap`), `vocab-app/js/common.js` (toast, `bangCanhBao`, `xoaCanhBao`, hộp xác nhận dùng chung), CSS `.modal*`, `.toast`, `.noti`, `.cb-*`, `.huong-dan`.

**Interfaces:** Giữ `#modal-root`, `.modal-back`, `.modal`, `#toast`, `[data-cb]`, `.cb-btn`, `.huong-dan b/strong` có màu, và hành vi "thay chứ không chồng" của băng cảnh báo. Hộp thoại: khối `--noi` (bậc bề mặt nổi) viền 3px `--ink` + `--sticker-2`, thẻ bên trong bo `calc(var(--r-lg) - <đệm>)`; < 768px trượt lên từ đáy, bo hai góc trên, rộng hết màn; ≥ 768px giữa màn, tối đa 520px. Toast: viên thuốc `--ink` chữ `--sun`. Băng cảnh báo: nền `--sun`, viền `--ink`, nút Thử lại `.btn-ink`.

- [ ] **Step 1:** Ba phép thử luồng băng cảnh báo hiện có (`kiem-thu-mobile.js` mục 2) xanh; thêm Chromium 360 `"pop: hộp thoại nằm gọn và bám đáy trên điện thoại"`. FAIL → viết → xanh → chụp → commit.

### Task 5.4: Hai trang đăng nhập

**Files:** Modify `vocab-app/dang-nhap.html`, `vocab-app/admin-login.html` (chỉ HTML/CSS, giữ nguyên script đăng nhập), CSS.

**Interfaces:** Giữ mọi `id` ô nhập và nút mà script dùng. Bố cục: nền `--bg`, khối logo (chữ "PISA Vocab" Baloo 2 + ô vuông biểu tượng `book` nền `--sun`), thẻ form sticker, ô nhập có nhãn hiển thị (không chỉ placeholder), nút `.btn-sun` cả chiều ngang.

- [ ] **Step 1:** Phép thử đăng nhập hiện có + bố cục `dang-nhap.html` ở 4 cỡ máy xanh. Viết → chụp → commit. **Hết phase 5.**

---

# PHASE 6 — Trang quản trị (phiên 6)

### Task 6.1: Khoác áo

**Files:** Modify `vocab-app/css/style.css` (luật riêng quản trị: `.nav-group`, `.nav-cha`, `.nav-sub`, bảng, `.stu-*`, `.cls-*`, `.dt-*`, `.panel-*`, `.bk-*`, `.dup-row`, chuông `#bell-*`), `vocab-app/admin.html` **chỉ** chỗ có emoji làm biểu tượng nút/tab/tiêu đề (đổi sang `icon()`), không đổi bố cục hay luồng.

**Interfaces:** Thẻ và nút có viền + bóng sticker; dòng bảng không bóng, kẻ `--border`; tiêu đề cột dính khi cuộn (giữ). Menu thả xuống của tab cha: khối `--card` viền `--ink` + `--sticker-1`.

- [ ] **Step 1:** Toàn bộ phép thử `admin:` xanh; thêm jsdom `"pop: thanh menu quản trị không dùng emoji làm biểu tượng tab"` (mọi `.topbar nav a, .nav-cha` không bắt đầu bằng emoji). Chụp quản trị 1366 sáng/tối + 390. Commit.

### Task 6.2: Sửa trên điện thoại

**Files:** `vocab-app/css/style.css` (các `@media` của quản trị), `admin.html` chỉ khi một chỗ vỡ không sửa được bằng CSS.

- [ ] **Step 1:** Chạy `kiem-thu-mobile.js` (trang `admin.html` ở 4 cỡ máy) + chụp 360/390 các tab chính (Tổng quan, Lớp & HS, Bộ từ, Kho câu, Tiến độ). Mỗi chỗ tràn ngang / nút < 24px / chữ bị bóp → sửa và thêm một mục `ghi("pop: quản trị — <chỗ> không tràn ở 360px", …)` canh đúng chỗ đó.
- [ ] **Step 2:** Ba bộ xanh. Commit. **Hết phase 6.**

---

# PHASE 7 — Hoàn tất (phiên 7)

### Task 7.1: Dọn, ghi chép, phát hành

**Files:** `vocab-app/css/style.css`, `vocab-app/service-worker.js`, `vocab-app/*.html` (`<meta name="theme-color">`), `CAY-CODE.md`.

- [ ] **Step 1:** Dọn luật CSS không còn ai dùng: với mỗi selector class trong `style.css`, `grep` trong `vocab-app/*.html` + `vocab-app/js/*.js`; không còn chỗ dùng và không có phép thử nào nhắc → xoá. Ghi số dòng trước/sau vào commit.
- [ ] **Step 2:** `<meta name="theme-color">` theo chế độ: hai thẻ với `media="(prefers-color-scheme: dark)"` = `#2A2631` và light = `#FFF6E5`; `toggleTheme` cập nhật thẻ đang hiệu lực.
- [ ] **Step 3:** Tăng `CACHE` trong `service-worker.js` từ `vocab-shell-v169` lên `vocab-shell-v170` (phép thử đọc số này từ file).
- [ ] **Step 4:** Cập nhật `CAY-CODE.md`: hàm mới (`chonCheDoMau`, `icon`, `phanLoaiBayNgay`), khối mới (`#khoi-hom-nay`, `#bay-ngay`, `#tai-khoan`, `body.trang-hs`, `body.dang-lam-bai`), ghi chú hệ token trong mục `css/style.css`.
- [ ] **Step 5:** Chạy `"C:/Users/Admin/.claude/skills/impeccable/scripts/impeccable" detect --json vocab-app/hoc-sinh.html vocab-app/css/style.css vocab-app/dang-nhap.html vocab-app/admin.html`; sửa mọi phát hiện thật.
- [ ] **Step 6:** Kiểm tra cuối: `node kiem-thu/kiem-thu.js` · `REQUIRE_SQL=1 node kiem-thu/kiem-thu-sql.js` (nếu máy có Postgres; không thì ghi rõ để CI chạy) · `REQUIRE_BROWSER=1 node kiem-thu/kiem-thu-mobile.js` — dán dòng "Tổng" của từng bộ vào mô tả PR. `node kiem-thu/chup-man-hinh.js` → xem toàn bộ ảnh sáng/tối, 390/1366.
- [ ] **Step 7:** Commit, đẩy nhánh, mở PR `giao-dien-pop-sticker` → `main` kèm ảnh chụp trước/sau và danh sách phép thử đã sửa vì lý do hình thức.
