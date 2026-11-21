# Màu "mỗi khu một màu" — Kế hoạch làm

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đổi màu web theo phương án D + B mà PG đã duyệt: mỗi khu một màu, xanh lá/san hô chỉ nói trạng thái, nền tối thấy được viền, nút chính luôn nổi.

**Architecture:** Chỉ sửa `vocab-app/css/style.css` (token ở `:root` = tối, `html.light` = sáng, và vài luật thành phần). Không đổi HTML/JS. Phép thử màu đặt vào `kiem-thu/kiem-thu-mobile.js`, cạnh khối "POP STICKER ĐỢT 2 — PHASE A: ĐO MÀU TÍNH TOÁN THẬT" (dùng lại các hàm `so`, `tren`, `nen`, `ti` của khối đó).

**Tech Stack:** CSS thuần, Playwright-core + Chromium (bộ `test:mobile`), jsdom (`test:logic`).

**Spec:** `docs/superpowers/specs/2026-11-21-mau-moi-khu-mot-mau-design.md`

## Global Constraints

- Token khai **một dòng hex** — không `oklch()` / `color-mix()` cho token mới.
- Chữ ≥ 4,5:1 trên nền nó đứng; viền khối nền tối ≥ 2,5:1 trên `--bg`.
- Không đụng: màn làm bài, `.bac-chip` I–V, dải 4 mức biểu đồ, bố cục, font, độ dày viền.
- Trang quản trị chỉ nhận phần sửa nền tối + luật trạng thái, không chia khu màu.
- Chữ trên tab Tiến độ (nền tím) = `#17130B`.
- Xong: `npm test` 0 lỗi, tăng `CACHE` trong `vocab-app/service-worker.js` (v172 → v173), cập nhật `CAY-CODE.md` nếu thêm tên mới, chụp lại `node kiem-thu/chup-man-hinh.js`.

## Review Focus

1. **Nền tối, khối/nút đen trên nền khối màu** (toast, `.btn-ink`, CTA) — viền đổi màu không được làm nút đen trông "bạc viền" lạc lõng; kiểm bằng ảnh chụp `bang-canh-bao`, `hop-xac-nhan`.
2. **Ô ngày "ngày rảnh" vs "có học"** sau khi bỏ xanh lá — vẫn phân biệt được bằng mắt và có ✓ khác nhau (Task 2 có phép thử).
3. **CTA ở trạng thái "xong hết"** (`.cta-main.done:not(.co-viec)`) trên khối vàng nhạt — chữ vẫn đọc được (Task 2 đo).
4. **Tab đang chọn khi chuyển trang** — đúng màu khu theo `#nav-home/#nav-review/#nav-progress`, cả máy tính (thanh trên) lẫn điện thoại (thanh dưới) (Task 3 đo).
5. **Trang quản trị nền tối** — viền thẻ mới không làm vỡ bảng/menu; chụp `quan-tri-*`.

---

### Task 1: Token mới + viền nền tối

**Files:**
- Modify: `vocab-app/css/style.css` — `:root` (dòng ~31-118), `html.light` (dòng ~126-160), 28 chỗ `solid var(--ink)`
- Test: `kiem-thu/kiem-thu-mobile.js` (khối mới ngay sau khối Phase A, dòng ~1775)

**Interfaces:**
- Produces (token, dùng ở Task 2-3):
  - `--vien-mau`: màu viền sticker. Sáng `var(--ink)`; tối `#6E6580`.
  - `--vang-nhat` `--cam-nhat` `--tim` `--tim-nhat` `--xanh-nhat`: sáng `#FFF0B3 #FFE2C4 #9775FA #E5DBFF #D6DEFF`; tối `#4A4331 #4D3A30 #9F86F5 #40375A #333B5E`.
  - `--on-tim: #17130B` (cả hai chế độ).
- Tối đổi: `--card:#34303D --ink:#0A080D --sun:#F2C94C --mint:#34B572 --coral:#F07A7A --amber:#F09A4A --blue:#5B78F0`. Sáng giữ nguyên.

- [ ] **Step 1: Viết phép thử** `pop màu khu: viền khối tối ≥ 2.5:1, chữ trên nền nhạt ≥ 4.5:1, sáng+tối`
  Dựng `<div class="card">` và 5 `<div>` nền `var(--vang-nhat)`…`var(--xanh-nhat)` chứa `<b>` chữ `var(--text)` và `<span>` chữ `var(--muted)`; ở chế độ tối đo `borderTopColor` của `.card` trên `--bg` ≥ 2.5; cả hai chế độ đo chữ ≥ 4.5. Đếm: 10 nền × 2 chữ = 20 phép đo chữ, 1 phép đo viền — bắt buộc đủ số (không đọc được token = hỏng).
- [ ] **Step 2: Chạy** `npm run test:mobile` → mục mới ĐỎ (token chưa có, viền 1,48:1).
- [ ] **Step 3: Sửa token** theo Interfaces; `--vien: 2.5px solid var(--vien-mau)`; thay cả 28 chỗ `solid var(--ink)` bằng `solid var(--vien-mau)` (bóng `--sticker-*` giữ `--ink`).
- [ ] **Step 4: Chạy** `npm test` → 0 lỗi (các phép đo cũ Phase A vẫn đạt với `--card` mới).
- [ ] **Step 5: Commit** `Màu khu (1/4): token mới + viền nền tối thấy được`

### Task 2: Trang chủ học sinh

**Files:**
- Modify: `vocab-app/css/style.css` — `.khoi-hom-nay` (~3052), `.goal-ring` (~3060-3071), `#khoi-hom-nay .cta-main` (~3086-3101), `.bay-ngay .ngay[data-loai=…]` (~3109-3128), `.rh-loi-vao` (~2199), thêm luật `.set-card .sc-phu`
- Test: `kiem-thu/kiem-thu-mobile.js` (cùng khối với Task 1)

**Interfaces:**
- Consumes: token Task 1.

- [ ] **Step 1: Viết phép thử** `pop màu khu: trang chủ — nút chính khác hẳn khối, ô ngày không xanh lá`
  Trên `hoc-sinh.html` thật (GIA có dữ liệu như khối Phase A), cả sáng + tối:
  - nền `#khoi-hom-nay .cta-main` so với nền `.khoi-hom-nay`: tỉ lệ ≥ 3:1 (bắt lỗi "chìm" PG báo);
  - chữ CTA trên nền CTA ≥ 4.5; chữ `.cta-main.done` (gán class tạm) trên nền khối ≥ 4.5;
  - nền ô `[data-loai="hoc"] i` ≠ màu tính toán của `var(--mint)`;
  - nền ô `hoc` ≠ nền ô `ranh` (phân biệt được).
- [ ] **Step 2: Chạy** `npm run test:mobile` → mục mới ĐỎ (ô hoc đang là mint).
- [ ] **Step 3: Sửa CSS:**
  - `.khoi-hom-nay { background: var(--vang-nhat); color: var(--text); border-color: var(--vien-mau) }`; `.goal-ring` viền + `.g-fg` dùng `var(--text)`; `.g-bg` `rgb(23 19 11 / .14)` sáng, `rgb(244 237 224 / .16)` tối.
  - CTA sáng: giữ `background: var(--den-co-dinh); color: var(--sun)`. CTA tối (`:root:not(.light)`… viết `html:not(.light) #khoi-hom-nay .cta-main`): `background:#FFD43B; color:#17130B; box-shadow:3px 3px 0 var(--ink)`.
  - `.cta-main.done:not(.co-viec)`: `color: var(--text)`, viền gạch `currentColor` 35%.
  - Ô ngày: `hoc` → `background: var(--vang-nhat); color: var(--text)`; `ranh` → `background: var(--card)` + ✓ `opacity:.45`; `nay` giữ `--sun`.
  - `.rh-loi-vao { background: var(--cam-nhat) }`.
  - `.set-card .sc-phu[onclick^="quickFlashcard"] { background: var(--xanh-nhat) }`, `[onclick^="quickExercise"] { background: var(--tim-nhat) }`.
- [ ] **Step 4: Chạy** `npm test` → 0 lỗi; sửa phép thử cũ nào còn đòi ô `hoc` = mint (tìm `data-loai` trong `kiem-thu*.js`) cho khớp luật mới.
- [ ] **Step 5: Commit** `Màu khu (2/4): trang chủ — khối vàng nhạt, nút chính nổi, ô ngày bỏ xanh lá`

### Task 3: Tab mang màu khu + Tiến độ/Ôn tập

**Files:**
- Modify: `vocab-app/css/style.css` — `.trang-hs .topbar nav a.active` (~2953), `.pg-chips .chip.on` (~494)
- Test: `kiem-thu/kiem-thu-mobile.js`

- [ ] **Step 1: Viết phép thử** `pop màu khu: tab đang chọn mang màu khu, chữ ≥ 4.5`
  Ở 390px và 1366px, sáng + tối: bấm lần lượt `#nav-home`, `#nav-review`, `#nav-progress`; nền tab active phải bằng màu tính toán của `var(--sun)` / `var(--amber)` / `var(--tim)`; chữ trên nền ≥ 4.5.
- [ ] **Step 2: Chạy** → ĐỎ (cả ba đang xanh dương).
- [ ] **Step 3: Sửa CSS:** `.trang-hs .topbar nav #nav-home.active { background: var(--sun); color: var(--on-sun) }`, `#nav-review.active { var(--amber) / var(--on-amber) }`, `#nav-progress.active { var(--tim) / var(--on-tim) }`; giữ hover không đổi nền sang xanh. `.trang-hs .pg-chips .chip.on { background: var(--tim); color: var(--on-tim) }` (chỉ trang học sinh; quản trị giữ xanh).
- [ ] **Step 4: Chạy** `npm test` → 0 lỗi.
- [ ] **Step 5: Commit** `Màu khu (3/4): tab và chip lọc mang màu khu`

### Task 4: Chụp lại, cache, tài liệu

**Files:**
- Modify: `vocab-app/service-worker.js` (`CACHE` v172 → v173), `CAY-CODE.md` (nhánh giao diện: thêm `--vien-mau` và 5 token khu), `docs/superpowers/specs/2026-11-21-mau-moi-khu-mot-mau-design.md` (ghi "đã làm")

- [ ] **Step 1:** `node kiem-thu/chup-man-hinh.js` → không màn nào báo `✗`; xem tay ảnh `toi-*` của: trang-chu, on-tap, tien-do, bang-canh-bao, hop-xac-nhan, quan-tri-* theo Review Focus 1, 5.
- [ ] **Step 2:** Tăng cache, cập nhật hai tài liệu.
- [ ] **Step 3:** `npm test` → 0 lỗi.
- [ ] **Step 4: Commit + push** `Màu khu (4/4): cache v173, tài liệu`
