# BÀN GIAO — nhật ký cũ (07 → 08/2026)

> ⚠️ **TÀI LIỆU LỊCH SỬ — đọc `BAT-DAU-TAI-DAY.md` trước.**
> File này là ảnh chụp bối cảnh của một session cũ. Nhiều chi tiết đã lỗi thời
> (đường dẫn thư mục trên máy PG, số dòng, và một số luật đã đổi: bỏ qua ·
> chờ duyệt · recover_stage · cách đọc dữ liệu). Khi hai file nói khác nhau,
> **`BAT-DAU-TAI-DAY.md` là bản đúng.** Giữ file này để tra lịch sử, không dùng
> làm nguồn luật.

> Nhật ký dừng ở 26/08/2026. Chuyện sau đó: `BAT-DAU-TAI-DAY.md` §6a và `docs/`. Mở session mới thì
> **đừng dán file này** — dán câu mở đầu ở `BAT-DAU-TAI-DAY.md` §10.

## 1. Bối cảnh 1 dòng
Website học từ vựng tiếng Anh theo Spaced Repetition (SM-2 tùy biến), gồm Trang học sinh + Trang quản trị, dữ liệu lưu trên Supabase, deploy trên Netlify.

## 2. Vị trí file (QUAN TRỌNG)
Toàn bộ mã nguồn nằm trong thư mục: `D:\Github\Pisa-vocab\`
- `vocab-app\` — website:
  - `dang-nhap.html` (đăng nhập + đăng ký HS), `hoc-sinh.html` (toàn bộ phần học sinh), `admin-login.html`, `admin.html` (Tổng quan/Lớp&HS/Bộ từ/Kho câu/**Tiến độ**/Cài đặt), `admin-progress.html` (**chỉ còn là trang chuyển hướng** — tiến độ đã gộp vào tab trong admin.html)
  - `js/config.js` (URL + anon key Supabase), `js/common.js` (hàm chung + chủ đề sáng/tối), `js/engine3.js` (**bộ não**: SRS, phiên học, chọn câu, buckets ôn tập, morphology, biểu đồ)
  - `css/style.css` (có khối "V4" ở cuối + `html.light` cho chế độ sáng)
  - `manifest.webmanifest`, `service-worker.js` (⚠️ **tăng số `CACHE` mỗi lần deploy**), `icon-192.png`, `icon-512.png` (PWA)
- `XEM-TRUOC-GIAO-DIEN.html` — mở trực tiếp bằng trình duyệt, chạy dữ liệu giả với đúng CSS/JS thật để duyệt giao diện trước khi deploy. Nằm ngoài `vocab-app` nên không bị đẩy lên Netlify.
- `HUONG-DAN-CO-CHE-VA-THAM-SO.md` — cơ chế ôn + các ô trong tab Cài đặt (bản Word cũ đã xoá 23/12/2026).

## 2b. Bản V4 (29/07/2026) — những gì đã đổi
- **Thông báo**: chuyển từ khối giữa trang thành chuông 🔔 góc phải. Ẩn là **vĩnh viễn**, chỉ hiện lại khi tình hình xấu đi (số tăng / deadline đổi). Bấm vào là nhảy đúng chỗ cần làm. Lưu ở `localStorage` khóa `admin_noti_dismissed_v2`.
- **Biểu đồ**: `chartBlock()` / `chartSvg()` trong engine3 viết lại — có trục 2 bên, lưới, đường % đúng, nền cuối tuần, tooltip. **Không dùng `preserveAspectRatio="none"`** (gây bẹt chữ).
- **Tiến độ**: là tab trong admin.html, 4 màn: lớp → học sinh → từ, và nhánh "theo bộ từ" (bộ/từ nào cả lớp yếu). Điều hướng bằng hash `#progress/class/<id>`, `#progress/student/<id>`.
- **Trang học sinh**: mỗi mục ôn tập (hôm nay / quá hạn 1 / quá hạn 2) có danh sách từ + flashcard **riêng**; trang Tiến độ của tôi có ô chỉ số + biểu đồ 14 ngày + lọc "cần ôn / còn yếu".
- **Mới thêm**: nhân bản bộ từ (`cloneSet`), nhắc học sinh im ắng (`remindClass` → copy tin nhắn), chế độ sáng (`toggleTheme` trong common.js), mật khẩu HS ẩn — bấm mới hiện.
- **Đã bỏ**: xuất Excel/CSV, mục phiên âm trong Cài đặt (chỉ còn nút trong chi tiết bộ), file `js/srs.js` + các hàm V2 chết trong common.js (`recordReview`, `sm2Update`, `memoryPercent`, `getStreak`, `STATUS_VI`, `ACT_VI`).

## 2c. Quá hạn & luồng duyệt "đã thuộc" (quan trọng)
- Hàm dùng chung trong engine3: `overdueDays(st)`, `overdueBadge(st)`, `overdueLine(st)`, `overdueSummary(states)`, `overdueSummaryBadges(s)`. **Mọi danh sách từ ở cả admin lẫn học sinh đều dùng chung 5 hàm này** — sửa nhãn quá hạn thì chỉ sửa một chỗ.
- Mức cảnh báo: 0 ngày = cam "đến hạn hôm nay" · 1-2 ngày = cam "quá hạn N ngày" · 3-6 ngày = đỏ · ≥7 ngày = đỏ 🚨 và sinh thêm thông báo cho giáo viên.
- **Quy ước duyệt (KHÔNG cần cột DB mới):**
  - `is_retired = true` + `self_retired = true` → học sinh xin bỏ, **CHỜ DUYỆT**. Từ tạm ngưng xuất hiện trong bài tập nhưng **vẫn bị tính là chưa học xong** ở mọi thống kê.
  - `is_retired = true` + `self_retired = false` → giáo viên **ĐÃ DUYỆT** (hoặc chính giáo viên tắt), miễn học, tính là xong.
  - Nút duyệt: `approveSelfRetire()` / `rejectSelfRetire()` trong admin.html, nằm ngay trong dòng từ ở Tiến độ → chi tiết học sinh, hoặc lọc trạng thái "🙋 Chờ duyệt".
- `getSetStats()` trả thêm `due, overdue, maxOverdue, pending, unfinished`. **`unfinished`** = số từ chưa học xong (gồm cả từ chờ duyệt) — đây là con số quyết định một bộ giao có hạn đã hoàn thành hay chưa. Deadline qua mà `unfinished > 0` thì bộ vẫn báo đỏ "còn N từ chưa học xong" ở cả trang học sinh lẫn chuông thông báo.

## 2d. Chế độ sáng
Bảng màu ở `html.light` trong style.css. **Bắt buộc giữ `--bg2` KHÁC `--card`** — nếu để trùng thì ô nhập, thanh %, `.kpi`, `.bucket`, `.assign-row` sẽ tàng hình. Mọi màu đã kiểm độ tương phản ≥ 4.5:1. Chữ % trên thanh `.membar` dùng quầng sáng ngược màu vì nó đè lên cả phần đã tô lẫn phần trống.
- Các file SQL migration ở thư mục gốc: `DATABASE-setup.sql` + `MIGRATION-1..3` + `V3-MIGRATION.sql`, `V3-MIGRATION-2.sql`, `V3-MIGRATION-3.sql`, `V3-MIGRATION-4.sql`
- Tài liệu: `KE-HOACH-NANG-CAP-V3.md`, `HUONG-DAN-V3.docx/.md`, `HUONG-DAN-PHAT-AM.docx`, `GIAI-DAP-CHI-TIET.md`

## 3. Bảng dữ liệu Supabase (đã tạo)
classes, students, student_class_history, vocab_set_groups, vocab_sets, vocab_set_assignments, vocab_words, word_senses, word_synonyms, **questions** (kho câu), **srs_states** (nguồn sự thật mức nhớ), **study_sessions** (phiên học/ôn, resume được), **question_attempts** (mọi lượt trả lời), **flashcard_marks**, **app_config** (tham số SRS chỉnh trong tab Cài đặt), admin_settings, daily_activity.
- Cột thêm dần qua migration: `vocab_sets.sort_order`, `classes.sort_order`, `students.sort_order`, `srs_states.self_retired`.

## 4. Các quy tắc cốt lõi đã chốt
- Lịch ôn CHỈ dựa vào "kết quả đầu ngày" của bài tập. Flashcard không đổi lịch: lật thẻ
  sang mặt sau lần đầu chỉ cộng **+5% mức nhớ đúng một lần**, không xếp thứ tự gì cả
  (ba nút tự đánh giá đã bỏ hẳn 27/08/2026).
- Câu đã trả lời ĐÚNG không lặp lại; ôn tập được tái dùng câu đúng sau 7 ngày khi hết câu mới.
- Bài tập bộ từ: 3 lượt/ngày cho dạng dùng kho (điền từ, đồng nghĩa câu). Dạng tự sinh không giới hạn.
- Ôn tập: theo MỤC — Hôm nay / Quá hạn 1 ngày / Quá hạn 2 ngày; quá hạn ≥3 ngày gộp vào Hôm nay; giới hạn 50 từ/ngày (100 nếu có gộp quá hạn).
- **Ôn tập (cập nhật 29/07/2026):** mỗi mục cho làm tối đa **3 lượt/ngày** (`REVIEW_MAX_ROUNDS`). Lượt 1 = toàn bộ từ trong mục; **lượt 2-3 CHỈ làm lại những từ đang sai** (`reviewWrongWords()` lấy kết quả mới nhất của từng từ trong ngày). Mỗi từ **1 câu**; riêng từ cần luyện kỹ được 2 câu — xác định bởi `needsExtraDrill()`: học sinh bấm ⭐ ưu tiên, HOẶC tỷ lệ đúng 6 lượt-đầu-ngày gần nhất < 60%, HOẶC đã bị xếp "hay quên". Làm lại **không đổi lịch ôn** vì chỉ lượt đầu trong ngày mới tính (`is_first_of_day`).
- Giới hạn 50 từ MỚI/ngày (chỉ cảnh báo, vẫn cho tiếp).
- HS tự "Chắc chắn đã thuộc" → srs_states.is_retired + self_retired = true, báo admin.

## 5. Quy trình làm việc
- Sửa xong: chạy `npm run dong-goi`, rồi deploy lại CẢ thư mục `web-dua-len-netlify` lên Netlify (kéo-thả vào tab Deploys). Nếu cần chạy SQL sẽ nói rõ.
- Sao lưu: zip `vocab-app` cất Drive theo ngày; thỉnh thoảng Export bảng Supabase.
- KHÔNG tự đẩy file lên Google Drive trừ khi người dùng yêu cầu.

## 6. Việc còn tồn / ý tưởng chưa làm
- Giọng đọc AI chất lượng cao (cần API key) — hiện dùng Web Speech API miễn phí (nút 🔊, phím P).
- Nhắc học qua email/Zalo; bảng xếp hạng/huy hiệu; nhân bản bộ từ; phân quyền nhiều giáo viên; xuất/nhập toàn bộ dữ liệu.

### Đã làm: Phiên âm tự động (IPA)
- Admin: trang chi tiết bộ từ → nút "🔉 Tự điền phiên âm" → gọi từ điển miễn phí `api.dictionaryapi.dev` (client-side, không cần key) điền `vocab_words.phonetic` cho các từ còn thiếu; có cột "Phiên âm" trong bảng từ và ô sửa tay trong form thêm/sửa từ. Hàm: `autoFillPhonetics()`, `fetchPhonetic()` trong admin.html.
- Học sinh: phiên âm hiển thị sẵn dưới từ trong Chi tiết bộ và Flashcard (khi `vocab_words.phonetic` có giá trị). Không cần thao tác gì thêm.
- Lưu ý: vài từ hiếm không có trong từ điển → để trống, admin nhập tay. Service worker để yên request cross-origin (chỉ cache same-origin).

## 6b. Trang tiến độ học sinh (admin-progress.html) — cấu trúc hiện tại
- Danh sách từ trong CHI TIẾT 1 học sinh được gom theo **Folder → Bộ** (đều `<details>` đóng sẵn), ưu tiên bộ có **deadline / đang học / có từ đến hạn** lên trên; badge trên tiêu đề bộ hiện: ⏰ hạn, số từ đến hạn, đang học, đã thuộc. Chọn 1 bộ ở bộ lọc thì hiện thẳng danh sách từ.
- Bộ lọc: theo bộ / trạng thái / **sắp xếp** (A-Z, tỷ lệ đúng cao↔thấp — hòa thì ưu tiên nhiều câu đúng hơn, % thuộc, ngày ôn).
- Biểu đồ 14 ngày dùng `chartBlock(series)` (engine3): hàng chip chỉ số quan trọng (tổng câu, % đúng, số ngày học, chuỗi ngày, TB câu/ngày) + cột số câu/ngày nhỏ + chấm % đúng. `activitySeries(studentIds|id, nDays)` trả {days,count,correct,acc}. Dùng cả trong Tổng quan admin (biểu đồ theo lớp, lazy-load khi mở lớp).

## 6c. ⚠️ BẪY LỚN NHẤT: Supabase chặn cứng 1000 dòng mỗi truy vấn
Đây là lỗi đã từng làm bảng Lớp & Học sinh báo nhầm **"chưa học lần nào · 0 câu · chưa có bài"** cho học sinh thực tế có làm bài đều.

- PostgREST/Supabase giới hạn **1000 dòng cho mỗi lần gọi**. Viết `.limit(50000)` **KHÔNG** vượt qua được — dữ liệu bị cắt **âm thầm**, không có lỗi nào báo ra.
- Vì các dòng của cùng một học sinh nằm liền nhau theo `id`, khi bị cắt thì **cả một số em mất sạch dữ liệu**, chứ không phải mỗi em thiếu một ít. Đó là lý do có em hiện 0 câu trong khi biểu đồ của chính em đó (truy vấn lọc `.eq("student_id", ...)` nên dưới 1000 dòng) vẫn hiện đủ 242 câu.
- **Bắt buộc dùng `fetchAll()`** (định nghĩa ở đầu `js/engine3.js`) cho mọi truy vấn có thể vượt 1000 dòng — đặc biệt `question_attempts`, `srs_states`, `vocab_words`, `questions` khi gom cả trường:

```js
const atts = await fetchAll(() => sb.from("question_attempts")
  .select("student_id,result,answered_at").gte("answered_at", since).order("id"));
```

- `fetchAll` nhận **một hàm tạo truy vấn mới** (query builder chỉ chạy được một lần) và **phải có `.order()`** theo cột duy nhất (thường là `id`) để phân trang ổn định.
- `fetchAll` trả về **mảng thẳng**, không phải `{ data }` — nhớ đổi destructuring khi chuyển đổi.
- Được phép không phân trang khi: chỉ đếm (`head: true`), lấy 1 dòng (`.single()` / `.maybeSingle()`), hoặc đã lọc theo 1 học sinh + có `.limit()` nhỏ (vd `showHistory` giới hạn 80 dòng).

## 6d. Hộp thoại & giữ trạng thái danh sách (29/07/2026)
- **KHÔNG dùng `confirm()` / `prompt()` / `alert()` của trình duyệt nữa.** Thay bằng 3 hàm trong `js/common.js`, đều trả về Promise và dùng đúng khung `.modal` của giao diện:

```js
if (!await confirmBox({ title: "🗑️ Xóa từ?", danger: true, okText: "Xóa",
      message: "Nội dung <b>có HTML</b>", note: "dòng chú thích nhỏ" })) return;
const ten = await promptBox({ title: "Đổi tên lớp", label: "Tên lớp", value: c.name });  // null nếu Hủy
```
  Hàm gọi phải là `async`. Phím Enter = đồng ý, Esc = hủy, bấm ra ngoài = hủy.

- **Giữ nguyên trạng thái mở/đóng + vị trí cuộn khi vẽ lại danh sách** — trước đây mỗi lần duyệt từ / hẹn ôn là mọi folder sập hết, phải mở lại từng cái. Quy tắc:
  1. Mọi `<details>` trong danh sách phải có `data-key` **ổn định** (`f:<tên folder>`, `s:<setId>`, `bw:<wordId>`…).
  2. Chụp trạng thái **trước khi** xóa nội dung (kể cả trước dòng "Đang tải..."), khôi phục **sau khi** vẽ xong:

```js
const snap = snapOpen(el);
el.innerHTML = "…";
restoreOpen(el, snap);
```
  Đã áp dụng ở: `renderDetail`, `renderSetProgress`, `bankRender` (admin) và `renderMyProgress` (học sinh).

## 6e. Dạng bài — thêm & bỏ
### Thêm: `cloze_type` — Điền từ (tự gõ)
- Dùng **CHUNG kho câu** với `cloze_mc`, chỉ khác là không hiện phương án. Không cần soạn thêm câu.
- Vì dùng chung `question_id`, câu nào đã trả lời đúng ở dạng trắc nghiệm cũng không hiện lại ở dạng tự gõ (đúng quy tắc "câu đã đúng không lặp lại").
- `limited: true` → tính vào giới hạn 3 lượt/ngày như các dạng dùng kho khác.
- Chấm bằng `checkTyped()`: bỏ qua hoa/thường, khoảng trắng thừa, dấu câu; chấp nhận cả dạng chia khác của từ (câu cần *adapted*, em gõ *adapt* → vẫn đúng) vì mục tiêu là nhớ TỪ, không bắt bẻ ngữ pháp.
- Học sinh có nút 💡 Gợi ý (chữ cái đầu + số chữ cái).
- Muốn thêm dạng mới: khai báo trong `MODES_V3`, xử lý trong `buildChoiceItem()`, và thêm nhánh render trong `renderQuestion()` của hoc-sinh.html. Màn "Chọn dạng bài" tự sinh từ `MODES_V3` nên không phải sửa.

### Thêm: `listen_type` — Nghe → viết lại từ
- Máy đọc từ bằng Web Speech API (miễn phí, đã có sẵn), học sinh **không thấy mặt chữ**, phải gõ lại.
- **Không cần kho câu** — tự chạy từ danh sách từ, không phát sinh việc soạn bài.
- Tối đa **3 lượt nghe** mỗi câu (`LISTEN_MAX_PLAYS`), tự đọc lần đầu khi câu hiện ra. Gợi ý là **nghĩa tiếng Việt** (không lộ mặt chữ); bấm 💡 mới hiện chữ cái đầu + phiên âm.
- Chấm bằng `checkTyped()` dùng chung với `cloze_type`.
- `limited: false` → không tính vào giới hạn 3 lượt/ngày.

### Bỏ
- **`synonym_mc` (Đồng nghĩa theo câu) đã bỏ hoàn toàn.** Chỉ còn `cloze_mc` là dạng lấy câu từ kho.
- Hàm `qKind(q)` trong engine3 quy đổi `synonym_mc` → `cloze_mc` khi đọc, nên câu cũ vẫn dùng được **ngay** kể cả khi chưa chạy SQL.
- Chạy `V4-MIGRATION-1.sql` để dọn dữ liệu cho gọn (chỉ đổi nhãn, không xóa câu nào).
- Lịch sử làm bài cũ giữ nguyên `exercise_kind = 'synonym_mc'`, hiển thị là "Điền từ (câu cũ)".

## 6f. Bản 31/07/2026 — nâng cấp trải nghiệm
**Học sinh**
- Trang chủ gọn còn 4 khối: **Mục tiêu hôm nay** (vòng tròn `8/26 từ` + chuỗi ngày + % đúng) → **nút hành động lớn** (tự đưa vào mục gấp nhất) → **chi tiết mục ôn** (gập) → **bộ từ**.
- **⚡ Ôn nhanh 5 phút** (`startQuickReview`): 10 từ yếu nhất, mode `quick5`, mỗi từ 1 câu.
- **Lịch sử học 3 tháng** dạng ô vuông: `heatmapHtml(byDay, 91)`, dữ liệu từ `getStudentActivity()` (trả thêm `byDay`, `bestStreak`, `todayWords`).
- **Đọc lại từ vừa sai** cuối mỗi buổi: `sessionWrongWords()` + `renderRecap()`.
- Thông báo đã bấm thì **mờ đi** (class `.seen`), lưu ở `student_noti_seen_v1`, tự sáng lại nếu số liệu xấu đi.

**Quản trị**
- **Nhập từ Excel**: `parseBulkText()` tự nhận diện Tab (dán từ Sheets) hay `|` (gõ tay) theo TỪNG DÒNG, tự bỏ dòng tiêu đề. Có nút 👁 Xem trước.
- **📋 Báo cáo tuần** (`weeklyReport()`): sinh text theo lớp + từ cả trường sai nhiều nhất, có nút sao chép.
- **Chip lọc nhanh** ở Tiến độ (`QUICK`): em cần nhắc học / đang đuối / bỏ quên nhiều từ / việc chờ duyệt.
- Bảng Lớp & Học sinh rút từ 9 xuống 6 cột; Tổng quan bỏ khối "Kho nội dung", 3 thẻ điều hướng gộp thành hàng `.navmini`.

**Mục ôn tập được CỐ ĐỊNH trong ngày (`loadDueBuckets`)**
- Trước đây `_ov = Math.max(0, daysBetween(next_review_date, today))`. Một từ ở mục "Quá hạn 1 ngày" vừa trả lời xong → lịch đẩy sang mai → `daysBetween` ra **-1** → `Math.max(0,-1)` = **0** → từ đó **rơi ngay vào mục "Ôn tập hôm nay"** và bắt em làm lại trong cùng buổi.
- Nay: đọc các phiên `daily_review` của hôm nay, từ nào đã nằm trong mục nào thì **giữ nguyên mục đó cả ngày** (map `fixed`). Từ chưa tới hạn (`_raw < 0`) và chưa cố định thì không vào mục nào. Sang ngày mới mọi thứ tính lại bình thường theo lộ trình SRS.
- Lượt "Ôn nhanh 5 phút" ghi mục gốc của từng từ vào `session.state.from` để không làm xáo trộn việc phân mục.
- `loadDueBuckets` trả thêm `allDue` — các lượt làm lại 2-3 tìm từ trong đây.

**Tốc độ — QUAN TRỌNG khi viết thêm thao tác hàng loạt**
- `ensureStates(wordIds)` (số nhiều) tạo mọi dòng `srs_states` còn thiếu bằng **một** lệnh insert.
- `bulkAction` / `doBulkSchedule` / `doBulkAssign` đều gom thành **1-2 lệnh** `.in("id", [...])` thay vì lặp từng bản ghi. Chọn 50 từ: từ ~15 giây xuống dưới 1 giây.
- **Đừng bao giờ** viết `for (const x of selected) { await sb...eq("id", x) }` — luôn gom bằng `.in()`.

## 6g. Tốc độ — bộ nhớ đệm truy vấn (31/07/2026)
- **`cachedFetchAll(key, build, ttl)`** trong engine3: đệm kết quả ~25 giây theo `key`. Các màn dùng chung dữ liệu (`srs:all`, `att:14`, `att:30`, `students`, `classes`, `words:min`, `questions`…) chỉ tải MỘT lần.
- **Tự xoá đệm khi ghi**: `common.js` bọc `sb.from(...)` để mọi `insert/update/upsert/delete` gọi `bustQueryCache()`. Một điểm duy nhất nên không thể quên.
- **`fetchAll` phân trang SONG SONG** theo lô 4 trang, thay vì chờ từng trang nối tiếp.
- **Khung chờ `skeleton(id, n, kind)`** — hiện ngay ô xám nhấp nháy để trang không trắng khi đang tải.
- Đo được: chuyển qua lại 6 tab giảm từ **34 xuống 7 lượt gọi mạng (−79%)**.
- ⚠️ Khi thêm truy vấn dùng chung mới, nhớ dùng `cachedFetchAll` với key ổn định. Truy vấn riêng của một học sinh/một bộ thì cứ dùng `fetchAll` bình thường.

## 6i. QUY TẮC VÀNG khi ghi nhiều bản ghi (01/08/2026)
**KHÔNG BAO GIỜ** viết `for (const x of list) { await sb.from(...)... }` — mỗi vòng là một lượt gọi mạng nối tiếp, danh sách 60 dòng là chờ ~5 giây. Thay bằng một trong ba cách, theo thứ tự ưu tiên:

1. **Gộp một lệnh**: `.in("id", [...])` cho update, `.insert([mảng])` cho chèn.
2. **Chèn theo TẦNG** khi có quan hệ cha–con: `insertWordsBatch()` là mẫu — chèn hết TỪ → hết NGHĨA → hết ĐỒNG NGHĨA, mỗi tầng vài lượt. Ghép cha–con bằng **khóa** (`word_id + sort_order`), **không** dựa vào thứ tự trả về của `INSERT ... RETURNING`.
3. **`runPooled(items, fn, 10)`** khi buộc phải gọi từng cái (vd lưu thứ tự kéo-thả) — chạy song song có trần.

Ngoài ra: **chỉ ghi dòng THỰC SỰ đổi**. Bốn hàm `persistSetOrder / persistFolderOrder / persistClassOrder / persistStudentOrder` đều so với dữ liệu trong bộ nhớ trước, không đổi gì thì không gọi mạng lần nào, và cũng không tải lại cả trang sau khi lưu.

Đo với độ trễ mạng 80ms/lượt:

| Thao tác | Trước | Sau |
|---|---|---|
| Kéo 1 bộ trong danh sách 60 bộ | 4,8s | 0,5s |
| Đổi chỗ 2 bộ liền nhau | 4,8s | 0,1s |
| Nhập 40 từ | 9,7s | 0,1s |
| Lưu 10 tham số Cài đặt | 1,6s | 0,1s |

## 6j. Thứ tự bộ từ ở trang học sinh (01/08/2026)
Supabase **không đảm bảo thứ tự** nếu truy vấn không có `.order()`, nên trước đây bộ từ ở trang học sinh hiện lộn xộn dù bên Quản trị đã sắp đúng.
Chuẩn hiện tại: hàm **`compareSets(a, b)`** trong `js/common.js` là nguồn duy nhất quyết định thứ tự — **thư mục trước (`vocab_set_groups.sort_order`) → vị trí bộ (`vocab_sets.sort_order`) → tên bộ (so sánh có hiểu số, nên "Developing 2" đứng trước "Developing 10")**. Bộ/thư mục chưa có `sort_order` xếp xuống cuối, không nhảy lên đầu.
`getVisibleSets()` đã `.sort(compareSets)` sẵn, nên **mọi nơi dùng `mySets` / `pgData.sets` chỉ cần giữ nguyên thứ tự mảng**, đừng sắp lại. Nếu buộc phải gom nhóm (theo thư mục, theo bucket…) thì sắp lại bằng *vị trí trong mảng gốc*, không sắp bằng tên hay id.

## 6k. Từ đa nghĩa — đơn vị ra đề là NGHĨA, không phải TỪ (05/08/2026)
Một từ như *attack* vừa là danh từ vừa là động từ, mỗi nghĩa có bộ đồng nghĩa riêng. Trước đây code lấy `word_senses[0]` và gộp phẳng đồng nghĩa của mọi nghĩa → hỏi *attack* mà đáp án lại thuộc nghĩa khác, em chọn đúng vẫn bị chấm sai.
Chuẩn hiện tại (`engine3.js`):
- `sensesOf(w, need)` bung 1 từ thành danh sách nghĩa dùng được (`need` = `"def"` hoặc `"syn"`).
- `termWithPos(term, pos)` → `"attack (v.)"`. Câu hỏi LUÔN hiện loại từ.
- Dạng có `perSense: true` trong `MODES_V3` (**meaning_mc**, **synonym_pick_mc**) được bung thành **nhiều câu, mỗi nghĩa một câu**.
- Phương án nhiễu **không được lấy nghĩa/đồng nghĩa khác của chính từ đang hỏi** — nếu không sẽ có 2 phương án cùng đúng.
- Nối từ (`buildMatchingItems`) khoá theo **`sense_id`**, không theo `word_id`; và trong 1 nhóm không để 2 dòng trùng đáp án phải.
- Phần ôn tập chỉ 1–2 câu/từ nên **bốc ngẫu nhiên 1 nghĩa**, không bung hết.

## 6l. Phần thưởng & game — ĐÃ TẠM GỠ (05/08/2026)
Toàn bộ XP, cấp độ, chuỗi ngày, huy hiệu, nhiệm vụ ngày và 2 game đã được gỡ khỏi web, và tới v81 (08/2026) thì **xoá hẳn** thư mục `TAM-CAT-GAME/` — PG xây lại từ đầu. Cần tra mã cũ thì xem lịch sử git.

**⚠️ ĐỪNG XOÁ các dòng `.neq("exercise_kind", "game")`** trong `engine3.js` (ở `loadSetBundle`, `loadMyProgress`) và `admin.html` (ở `att:correct`). Chúng được **cố ý giữ lại** dù đã gỡ game, để lỡ trong CSDL còn dữ liệu game cũ thì thống kê tiến độ vẫn không bị sai.

Hai bảng `student_rewards` và `student_badges` trên Supabase **có thể vẫn còn**. Chúng đứng riêng, không bảng nào trỏ tới nên không ảnh hưởng phần học. Lệnh xoá nằm trong lịch sử git (`TAM-CAT-GAME/XOA-BANG-TREN-SUPABASE.sql`).

## 6m. Rà soát schema V6 (05/08/2026) — 3 file migration
Chạy theo đúng thứ tự, mỗi file một "New query" riêng: **A → B → C**.

| File | Ưu tiên | Nội dung | Ảnh hưởng code |
|---|---|---|---|
| V6 phần A (nay nằm trong `CHAY-TAT-CA-V6.sql`) | **CAO** | Chặn ghi trùng "kết quả đầu ngày", CHECK `self_retired`, COMMENT làm rõ trường | **Bắt buộc deploy kèm code mới** |
| V6 phần B (nay nằm trong `CHAY-TAT-CA-V6.sql`) | Trung bình | `questions.sense_id`, mở rộng CHECK `kind`, trigger `updated_at` | Không (cột NULL, tương thích ngược) |
| V6 phần C (nay nằm trong `CHAY-TAT-CA-V6.sql`) | Thấp | 6 chỉ mục còn thiếu, chống trùng từ trong bộ | Đã thêm thông báo lỗi thân thiện khi nhập trùng |

**⚠️ Lỗi đua từng có ở `recordAttempt` — đừng viết lại kiểu cũ.** Trước đây code ĐẾM số lượt trong ngày rồi mới GHI `is_first_of_day`. Hai tab song song đều đếm ra 0 → cùng ghi `true` → từ bị nâng/hạ bậc **hai lần** trong một ngày, lịch ôn sai mà không ai phát hiện.
Cách đúng hiện nay: **cứ thử ghi là "đầu ngày"**, nếu CSDL trả mã `23505` (trùng khoá, do chỉ mục `uniq_attempt_first_of_day`) thì ghi lại thành lượt thường và **không đụng vào SRS**. Lỗi khác `23505` phải `throw` lên, không được nuốt lặng. Dòng `srs_states` dùng `upsert` với `onConflict`, không dùng select-rồi-insert.

**⚠️ Chỉ mục `uniq_attempt_first_of_day` PHẢI cắt ngày theo `Asia/Ho_Chi_Minh`, KHÔNG được dùng `UTC`.** Trình duyệt cắt ngày theo giờ máy học sinh (giờ VN). Nếu chỉ mục cắt theo UTC thì từ 00:00 đến 07:00 giờ VN, CSDL vẫn coi là "ngày hôm trước" → em nào học sớm trước 7h sáng sẽ bị gộp chung ngày với buổi chiều hôm trước, **mất kết quả đầu ngày và từ không được nâng bậc**. Có test canh chừng điều này.

**Ý nghĩa các trường dễ hiểu nhầm** (đã ghi bằng `COMMENT ON COLUMN`, rê chuột trong Supabase là thấy):
- `correct_days` = số **ngày khác nhau** có kết quả đầu ngày đúng — cộng dồn cả đời, **không phải liên tiếp**, **không phải** tổng số câu đúng.
- `is_retired` = từ không đưa vào bài nữa. `self_retired` = việc tắt đó do **học sinh tự nhận** và thầy/cô **chưa duyệt**; duyệt = đặt `self_retired` về false. Đã có CHECK chặn `self_retired=true` khi `is_retired=false`.
- `exercise_kind` là **ảnh chụp lịch sử** tại thời điểm trả lời, cố ý khác `questions.kind` hiện tại để thống kê quá khứ không sai.

**Những mục đã cân nhắc nhưng CỐ Ý KHÔNG LÀM** (ghi lại để lần sau khỏi bàn lại): `assignment_recipients`, `assignment_progress`, `class_enrollments`, `study_session_items`, `daily_word_results`, bảng `question_types`, bảng `levels`, đổi `is_retired`/`self_retired` sang một cột `status`. Đây là chuẩn cho SaaS nhiều trường; app này nội bộ một giáo viên, một học sinh một lớp, nên chúng chỉ thêm JOIN và thêm chỗ hỏng mà không đổi lại tính năng nào. `deadline_done` giữ nguyên vì hạn nộp đang quản theo **assignment**, và tiến độ từng em đã tính realtime từ `srs_states`.

## 6n. V7 — Tự nhận "đã thuộc" + ngưỡng khích lệ (06/08/2026)
**KHÔNG cần chạy SQL nào.** Toàn bộ dùng `stage` + `next_review_date` sẵn có.

**Bấm "✓ Đã thuộc chắc" không tắt hẳn từ nữa.** Hệ thống tin em, nhưng vẫn ÂM THẦM kiểm chứng: `selfKnownPatch()` đẩy từ lên **bậc 3** và hẹn ôn lại sau **3 ngày**. Từ biến mất khỏi bài tập thường ngày (lịch đã xa), đến hẹn lại lặng lẽ xuất hiện trong "Ôn hôm nay" như mọi từ khác — **em không biết đó là bài kiểm chứng**, nên kết quả trung thực.
- Đúng → `applyFirstOfDay` sẵn có tự nâng bậc, khoảng ôn tự giãn (14 ngày → 30 ngày) rồi thưa dần.
- Sai → cơ chế phạt sẵn có tự kéo về bậc 1, hẹn lại ngay hôm sau.
- Bậc 3 (không phải 5) để em còn phải qua **ít nhất 2 lần ôn đúng** nữa mới đạt bậc 5.
- `Math.max(bacHienTai, 3)` — bấm nút **không bao giờ làm tụt bậc** của từ vốn đã học chắc.

⚠️ **Đã CỐ Ý BỎ** phương án "thử thách 3 mốc" có cột `trial_stage`/`trial_due`/`trial_blocked_until` và mục ôn riêng: người dùng không muốn thêm bảng/cột, và không muốn học sinh biết mình đang bị kiểm tra. Có test canh chừng để cột `trial_*` không quay lại.

**BA khái niệm "đã thuộc" — đừng nhầm:**
| | `isMastered(cfg, st)` | `nhomTuChoGiaoVien` → `DA_THUOC` | `looksMastered(pct)` |
|---|---|---|---|
| Điều kiện | bậc 5 + đủ số ngày đúng | **bậc 5** | mức nhớ ≥ **75%** |
| Dùng ở | lõi SRS, chặn `pct` lên 100% | **trang thầy/cô và mọi thống kê** | **chỉ trang của em**: badge 🏆, ô chỉ số, nhãn "Nhớ tốt" |
| Đổi lịch ôn? | — | KHÔNG | **KHÔNG** |

`looksMastered` **không được xuất hiện** trong `applyFirstOfDay` hay bất kỳ hàm tính lịch nào — có test canh chừng.

**Bộ giao có hạn quá 1 ngày** → mọi từ chưa học xong bị kéo vào mục "Ôn hôm nay" (cờ `_srs._quaHanBoGiao`), kể cả từ **chưa từng đụng tới** (dựng dòng SRS tạm `_tam: true`, ghi thật khi em trả lời). Giữ nguyên bậc, không phạt.

**Thống kê tiến độ chỉ tính bộ CỦA EM.** `loadMyProgress` gắn cờ `_mine`: bộ được giao, hoặc bộ công khai em đã chủ động học. Thiếu cờ này thì ô "Từ đã thuộc" lấy mẫu số là toàn bộ kho từ của trường (vd 12/3000).

## 6o. Panel rà soát trùng lặp (06/08/2026)
Nút "🔍 Rà soát trùng lặp" ở tab Bộ từ → chi tiết bộ. Hàm `checkDuplicates()` → `renderDupPanel()` → `dupDelete()` trong `admin.html`.

**Ưu tiên: trùng CÙNG THƯ MỤC lên đầu và mở sẵn** — đó là trường hợp nghiêm trọng (học sinh gặp lại cùng một từ trong cùng mạch bài). Trùng khác thư mục gập lại bên dưới vì thường là cố ý (ôn lại ở trình độ cao hơn).

- **Không hiện tên bộ đang mở** — nó xuất hiện ở mọi dòng nên thừa; chỉ ghi "📍 Bộ đang mở".
- **Xoá được ngay trên panel**, cả từ ở bộ đang mở lẫn bộ khác. Dòng của bộ đang mở tô màu xanh (`.dup-row.here`) để không bấm nhầm.
- Mỗi nơi hiện **số học sinh đã học từ đó**; hộp xác nhận cảnh báo rõ sẽ mất tiến độ của bao nhiêu em.
- So sánh từ đã chuẩn hoá (bỏ hoa/thường + khoảng trắng thừa) nên bắt được cả `" Adapt "` với `"adapt"`.
- Xoá xong tự quét lại để panel luôn khớp thực tế.

⚠️ **Lỗi CSS đã sửa cùng lúc:** biến `var(--line)` **không hề tồn tại** (tên đúng là `--border`). Nó bị dùng ở 4 chỗ từ các bản trước, khiến viền của ô lọc chip, ô tìm kiếm và dòng từ ở trang tiến độ học sinh **vô hình**. Đã có test quét toàn bộ file CSS để bắt mọi biến chưa khai báo.

## 6p. Hệ thống thiết kế v33 (06/08/2026) — ĐỌC TRƯỚC KHI SỬA CSS
Toàn bộ giao diện đã được chuẩn hoá. **Đừng viết số đo trực tiếp nữa** — dùng biến ở khối đầu `style.css`.

| Nhóm | Biến | Dùng cho |
|---|---|---|
| Bo góc | `--r-sm` `--r-md` `--r-lg` `--r-full` | Trước có 6 giá trị lẻ (6/8/10/12/14px), nay gom về 3 mức |
| Đổ bóng | `--sh-1` `--sh-2` `--sh-3` | Tăng dần theo độ "nổi". Thẻ dùng sh-1, rê chuột lên sh-2, hộp thoại sh-3 |
| Khoảng cách | `--s-1`…`--s-7` | Bội số 4px |
| Chuyển động | `--t-fast` `--t-base` `--ease` | Mọi hiệu ứng dùng chung nhịp |
| Quầng focus | `--ring` | Viền sáng quanh ô đang gõ |

**⚠️ HAI BIẾN MÀU DỄ DÙNG NHẦM:**
- `--accent` / `--accent2` — màu **SÁNG**, dùng cho **chữ và viền** trên nền tối.
- `--accent-btn` / `--accent2-btn` — màu **ĐẬM hơn**, dùng cho **nền nút màu đặc**.

Lý do phải tách: màu sáng làm nền nút thì chữ trắng chỉ đạt 3.16:1, đọc rất mờ. Tách ra thì nút đạt **4.6:1** mà chữ/viền vẫn nổi trên nền tối. Có test canh chừng việc này.

**Font:** Be Vietnam Pro tải từ Google Fonts. `@import` **BẮT BUỘC nằm dòng đầu file CSS** — đặt sau bất kỳ quy tắc nào là trình duyệt bỏ qua, font im lặng không load. Có test canh chừng.

**Đã kiểm tra tương phản** cả hai chế độ nền: mọi cặp chữ/nền đạt ≥4.5:1, màu nhấn đạt ≥3:1.

**Xem trước:** mở `XEM-TRUOC-GIAO-DIEN-MOI.html` bằng trình duyệt — dùng đúng CSS thật, có nút đổi nền sáng/tối. Nằm ngoài `vocab-app` nên không bị đẩy lên Netlify.

## 6q. Bản v34 (07/08/2026) — đổi tên + gọn giao diện
**Tên website: PISA VOCAB.** Đổi ở màn đăng nhập, thanh điều hướng, tiêu đề trang, manifest PWA. Chữ "Vocab" dùng class `.brand-accent` (tô gradient), chữ phụ như "Quản trị" dùng `.brand-sub`.

**Trang tiến độ học sinh — viết lại hoàn toàn.** Trước đây mỗi từ chiếm ~130px với thanh % dài toàn màn hình và tên từ bị đẩy sang phải. Nay mỗi từ là MỘT DÒNG: `chấm màu · tên từ (bên TRÁI) · nghĩa ngắn · % nhớ (bên phải)`. Chấm màu thay cho badge chữ — 25 badge đỏ giống hệt nhau thì màu đỏ mất hết ý nghĩa cảnh báo. Bấm vào từ mới bung chi tiết, có nút **"✏️ Ôn từ này"** (`onLuonTu`) mở thẳng bộ chứa từ đó và lọc sẵn — nối hai trang lại với nhau.
⚠️ `loadMyProgress` giờ lấy kèm `word_senses(definition,sort_order)` để hiện nghĩa ngắn. Đừng bỏ đi.

**Trang chủ học sinh — hết mâu thuẫn số.** Trước đây nút lớn ghi số của riêng mục gấp nhất (vd "1 từ") còn vòng tròn ghi tổng (vd "65 từ") → hai con số đá nhau trên cùng màn hình. Nay nút ghi `tongConLai` (tổng cả 3 mục), dòng phụ mới nói bắt đầu từ mục nào. Khối "Chi tiết từng mục" **gập sẵn** thay vì mở sẵn.

**Pop-up thay cho khối gập.** `popThemLop` · `popThemHocSinh` · `popTaoBo` · `popTaoNhom`. Các ô nhập giữ NGUYÊN id cũ nên `addClass/addStudent/addSet/addGroup` không phải sửa.
⚠️ **BẪY:** các ô này giờ **chỉ tồn tại khi pop-up đang mở**. `loadClasses`/`loadSets` phải kiểm tra `if (el)` trước khi ghi `innerHTML`, nếu không sẽ nổ `Cannot set properties of null` và **dừng toàn bộ việc tải trang**. Đã có test canh chừng.

**Bảng học sinh.** 6 nút biểu tượng không nhãn → 1 nút **"📈 Tiến độ"** có nhãn chữ + menu `•••` (`menuHocSinh`) chứa 5 việc hiếm, mỗi việc có nhãn chữ rõ ràng.

**Ô "Việc cần xử lý" ở Tổng quan.** Trước đếm `_notis` (thông báo chuông, có thể đã ẩn vĩnh viễn) nên hiện "0" ngay cạnh khối ghi "21 học sinh cần chú ý". Nay đếm `acTongViec()` = `_ac.students.length + _ac.sets.length` — **cùng nguồn** với khối bên dưới. Bấm ô là cuộn xuống đúng chỗ.

**Thanh thao tác hàng loạt** (`#set-bulk-bar`) chỉ hiện khi đã tick ít nhất 1 bộ.

## 6r. Bản v35 (07/08/2026) — vỡ lưới, lọc 2 cấp, kéo-thả nhanh

**⚠️ LỖI CSS QUAN TRỌNG ĐÃ SỬA — đừng làm lại.** Quy tắc `details > summary::before` (mũi tên ▸ cho mọi khối gập) áp cả vào `.w-lite` và `.dup-item`. Hai thứ này có `summary` là **CSS grid**, nên `::before` biến thành **một ô lưới nữa** → đẩy lệch toàn bộ cột, chữ rớt xuống dòng dưới, nghĩa bị cắt cụt.
Selector đúng: `details:not(.w-lite):not(.dup-item) > summary::before`. **Thêm bất kỳ summary dạng grid nào nữa thì phải thêm vào danh sách loại trừ này.** Có test canh chừng.

**Lọc 2 cấp ở chi tiết học sinh.** Thêm ô `#dt-folder` trước `#dt-set`: chọn thư mục → danh sách bộ tự thu hẹp. Với 37 bộ thì chọn thẳng rất khó tìm. Hàm `dtDoLaiOBo()` / `dtLocTheoFolder()`, dữ liệu ở biến `_dtSets` (khai báo ở đầu file cạnh `classes`/`students` để tránh lỗi TDZ).

**Nút "📦 Chọn cả bộ"** (`chonCaBo`) — chọn **tất cả** từ của bộ đang lọc, khác với "Chọn tất cả đang hiện" (chỉ chọn những từ còn lại sau khi lọc trạng thái/tìm kiếm).

**Kéo-thả nhanh hơn hẳn — hai thay đổi:**
1. **Vạch chỉ chỗ thả** (`.drop-line`) — vạch xanh mảnh chèn đúng giữa hai dòng, cho biết item sẽ rơi vào đâu. Trước đây chỉ tô sáng cả khối nên phải đoán.
2. **Lưu ngầm** (`luuNgam`) — thả xong là vị trí cập nhật NGAY, việc ghi xuống Supabase chạy nền, có ô `#save-hint` nhỏ ở góc dưới phải báo "⏳ đang lưu → ✓ đã lưu". Trước đây các hàm `drop*` `await` việc lưu nên người dùng đứng đợi 2-3 giây.
⚠️ **Các hàm `drop*` KHÔNG được `await` việc lưu.** Có test canh chừng điều này.

## 6s. Bản v36 (07/08/2026) — danh sách từ + sửa lỗi kéo-thả

**⚠️ LỖI KÉO-THẢ NGHIÊM TRỌNG ĐÃ SỬA.** Vạch chỉ chỗ thả ban đầu là `<div>`. Chèn `<div>` vào `<tbody>` là **HTML không hợp lệ** — trình duyệt tự đẩy nó RA NGOÀI `<table>`, nên thả học sinh vào chỗ vạch sẽ **ném hàng ra khỏi lớp**, và không đưa lại vào được.
Cách đúng: `_vach(trongBang)` trả `<tr class="drop-line-row">` khi chèn vào bảng, `<div class="drop-line">` khi chèn vào chỗ khác. **jsdom dễ dãi nên lỗi này KHÔNG lộ khi chạy test** — đã thêm test đọc mã nguồn để canh chừng.
Lớp rỗng cũng cần `.cls-tbody { min-height: 44px }`, nếu không vùng thả cao 0px và không rê chuột vào được.

**Danh sách từ ở trang Tiến độ — bỏ hẳn việc phải bấm mở.** Trước đây phải bấm thư mục → bấm bộ → bấm từng từ, ba lần bấm chỉ để xem một từ. Nay:
- Thư mục và bộ **mở sẵn** (`open`), thư mục có badge gọn gộp số liệu mọi bộ bên trong.
- Mỗi từ là một `.w-row` hiện đủ: chấm màu · từ + nghĩa · nhãn cảnh báo · **thanh %** · nút.
- **Bấm vào từ** (`moTu`) đi thẳng tới chỗ làm được việc: từ đang đến hạn → vào luôn Ôn tập; chưa đến hạn → mở bộ chứa nó và lọc sẵn.
- Nút **✓** ngay trên dòng (`danhDauThuoc`) — đánh dấu đã thuộc không cần vào tận bộ từ. Dùng chung `selfKnownPatch` với nút trong chi tiết bộ.

## 6t. Bản v37 (08/08/2026) — 3 tab ôn tập, gọn Tổng quan, bỏ độ trễ

**⚠️ LỖI CSS ĐÃ SỬA:** quy tắc `button` chung có `justify-content: center`. Bất kỳ `<button>` nào dùng làm hàng/dòng (như `.wl-main`) mà **không ghi đè `justify-content: flex-start`** thì chữ dồn vào giữa ô, mỗi dòng lệch một kiểu — trông rất siêu vẹo. Có test canh chừng.

**Ôn tập = 3 TAB** thay vì 3 khối xếp chồng. Thanh tab ở trên (có chấm đỏ khi mục còn việc), mỗi tab có **4 ô chỉ số** (từ cần làm / đã đụng hôm nay / mức thuộc TB / từ còn yếu) + **3 nút to** (Làm bài / Flashcard / Danh sách). Tự mở tab gấp nhất còn việc. Hàm `chonTabOn(key)` chỉ ẩn/hiện — **không gọi mạng lần nào**.

**Vòng tròn mục tiêu** to hơn (108px), vòng nền đậm hơn, có quầng sáng. Dòng nhắc ghi rõ *"Còn 54 từ trong 3 mục ôn tập"* — trước chỉ có số từ, không biết còn mấy chặng.

**Trang tiến độ HS:** thư mục mở sẵn, **bộ gập lại** (tiêu đề bộ đã có đủ badge tóm tắt nên không cần mở hết).

**Tổng quan:** bỏ hẳn khối "Bắt đầu từ đâu" — 4 nút mini trùng y hệt thanh menu. Thay bằng một hàng chip `.ov-quick` đi nhanh tới tiến độ từng lớp.

**Lớp & Học sinh:** hàng chip `#cls-chips` chọn lớp (kèm badge im ắng / từ đến hạn), **chỉ hiện lớp đang chọn**. `chonLop(id)` chỉ ẩn/hiện khối đã dựng sẵn — không gọi mạng.

**⚡ BỎ ĐỘ TRỄ — hàm `ghiNgam({ lam, hoan, viec })`.** Trước đây mọi thao tác (đổi tên lớp, đổi level, xoá bộ) đều tải lại TOÀN BỘ danh sách rồi vẽ lại, mỗi lần 1-2 giây. Nay đổi ngay trên giao diện + sửa dữ liệu trong bộ nhớ, rồi ghi xuống Supabase phía sau. **Ghi lỗi thì HOÀN LẠI** đúng như cũ và báo — không im lặng để dữ liệu lệch nhau. Đã áp cho `renameClass`, `delClass`, `updStudent`.

## 6h. Bộ kiểm thử tự động — `kiem-thu/`
Chạy `kiem-thu/CHAY-KIEM-THU.bat` (cần Node.js). Dựng DOM giả + Supabase giả, nạp thật cả hai trang, gọi thật các hàm dựng giao diện. **Phải đạt hết trước khi deploy.** Hiện **143/143 đạt**.
Thêm tính năng mới thì thêm dòng `check("tên", () => ...)` tương ứng.

**Cách viết `check` cho đúng (sửa 05/08/2026 — trước đó bộ kiểm thử tự lừa chính nó):**
- Trả về `true` = đạt. Trả về `false` **hoặc bất kỳ chuỗi mô tả nào** = lỗi. Trước đây chuỗi bị tính nhầm là đạt nên nhiều lỗi thật lọt lưới.
- Muốn vừa đạt vừa in kèm số liệu thì trả về `{ ok: true, note: "4 lượt gọi" }`.
- Phép thử **bất đồng bộ** phải viết `await check(...)` nếu nó dùng chung biến toàn cục (như `_rw`, `game`) với phép thử khác, không thì lời gọi async của phép thử trước sẽ ghi đè dữ liệu của phép thử sau.

**Ba lỗi của Supabase giả từng che giấu lỗi thật, đã sửa — đừng làm hỏng lại:**
1. `update()` / `delete()` phải **hoãn tới lúc `then()`**. PostgREST chạy `.update(...).eq(...)` theo thứ tự `eq` SAU, nên nếu ghi ngay trong `update()` thì nó sửa **toàn bảng**.
2. Phải ghi ngược vào `DB` gốc, vì `rows` chỉ là bản sao. Khoá chính không phải bảng nào cũng tên `id` (`student_rewards` dùng `student_id`).
3. `or("a.eq.1,b.eq.2")` phải lọc thật, và `insert` phải mô phỏng ràng buộc `UNIQUE`.

## 7. Nguyên tắc khi sửa code
- File lớn: dùng tìm-sửa từng đoạn, kiểm tra cú pháp bằng `node --check` (JS) và bọc `new Function()` cho script trong HTML.
- Mọi màn hình đọc dữ liệu từ srs_states/question_attempts/study_sessions/questions — giữ nhất quán, không tạo bản sao dữ liệu riêng.

---

## 6u. Điều hướng, thanh menu, dòng học sinh (bản v38)

### Lỗi Back không ăn — nguyên nhân thật
`setHash()` cũ bật một cờ chặn rồi tắt sau 60ms. Mọi `hashchange` rơi vào khe đó
đều bị bỏ qua — kể cả khi người dùng bấm Back. Thêm nữa, mỗi lần vào lớp/học sinh
lại đặt hash **hai lần** (`showTab` đặt "progress", rồi hàm đặt "progress/class/…"),
nên một cú bấm sinh hai mốc lịch sử: bấm Back một lần chỉ nhích được nửa bước.

Cách sửa:
- Thay cờ thời gian bằng **bộ đếm** `_tuDoiHash`. Ta tự đổi hash thì tăng đếm;
  `hashchange` nào còn "nợ" thì trừ và bỏ qua, hết nợ nghĩa là người dùng bấm Back.
  Không lưu chuỗi hash, vì Back quay về đúng hash ta từng đặt sẽ bị nhận nhầm là của ta.
- `openClassProgress` / `openStudentProgress` gọi `showTab(..., {noHash:true})`
  rồi tự đặt hash → mỗi hành động đúng **một** mốc.
- `openSetDetail` giờ ghi `#sets/<id>`; `applyHash` hiểu dạng này. Back từ chi tiết
  bộ về đúng danh sách bộ, và link copy gửi được.

### Thanh menu
- Bỏ `flex-wrap: wrap` trên `.topbar` (đây là lý do nút đổi theme bị đẩy xuống dòng 2).
  Nav được phép cuộn ngang, cụm nút phải `flex: none` nên không bao giờ rớt dòng.
- Còn **4 tab**: Tổng quan · Lớp & Học sinh · Nội dung (gộp Bộ từ + Kho câu hỏi) · Tiến độ.
  Cài đặt thành nút ⚙️ góc phải. Nhóm "Nội dung" có menu con hiện khi rê chuột
  (`.nav-group:hover .nav-sub`, có vùng đệm `::before` để menu không tắt khi chuột đi qua khe).

### Tooltip
`data-tip="..."` thay cho `title=""`: hiện sau 0.35s thay vì ~1s, có mũi tên, đổi màu
theo chế độ sáng/tối (`--tip-bg` / `--tip-fg` khai báo ở **cả hai** khối `:root`).
Dùng `data-tip-pos="down"` cho nút nằm sát mép trên.

### Dòng học sinh trong lớp
Bỏ 5 badge số liệu, chỉ còn: chấm trạng thái · tên+tài khoản · **lần cuối học** ·
**thanh mức thuộc** · cờ "cần nhắc" · ›. Lưới 6 cột, số ô luôn cố định (nhánh không
cần nhắc vẫn sinh một `<span class="stu-flag">` rỗng để không lệch cột).
Mặc định sắp xếp = **Im ắng lâu nhất**; em chưa học buổi nào đứng đầu (so sánh
null trước, không dùng `Infinity - Infinity` vì ra `NaN` làm sort loạn).

### Tiến độ theo bộ từ
Bỏ nhánh riêng + thanh subtab. Giờ là khối gập **"📚 Bộ từ cả lớp đang đuối"** trong
chi tiết lớp, chỉ chạy truy vấn khi giáo viên mở ra (`ontoggle`), tính lại khi đổi lớp.
Đi từ trang chi tiết bộ sang thì vẫn dùng màn `pg-view-sets` (tính trên toàn bộ học sinh).

### Kiểm thử
158/158 đạt. Lưu ý khi viết thêm: các phép thử **dùng chung một cửa sổ jsdom**, nên
kịch bản điều hướng phải gộp thành MỘT `check()` tuần tự — tách nhỏ sẽ giẫm hash của nhau
và báo lỗi giả. `loadPage()` giờ trả về thêm `src` (HTML thô) và `css` để soi những thứ
jsdom không dựng lại được (jsdom không áp dụng file CSS ngoài).

---

## 6v. Liên kết giữa các trang — 13 ý (bản v39)

**Vấn đề gốc:** web tổ chức theo cấu trúc dữ liệu (lớp→học sinh, bộ→từ) nhưng việc
thật của giáo viên luôn cắt ngang: "em này sai từ nào" → "câu hỏi của từ đó ra sao"
→ "còn ai cũng sai câu này". Ba câu hỏi ở ba nhánh → phải leo lên gốc rồi tụt xuống.

### Ý1–3 · Đường tắt ngang
- `moPanelTu(wordId)` — bấm tên từ ở trang học sinh: nghĩa, bộ chứa, tỷ lệ đúng toàn
  lớp, kho câu, và **danh sách em đang yếu từ đó** (bấm sang thẳng em).
- `moKhoCauCuaTu(setId, term)` — sang Kho câu hỏi đúng bộ, mở sẵn nhóm câu của từ,
  cuộn tới và nháy sáng. ⚠️ Phải **xoá lọc nhóm** (`bk-group`) trước khi gán `bk-set`,
  không thì bộ đang bị ẩn sẽ chọn hụt và im lặng sai.
- `moPanelCauHoi(qid, wordId)` — chiều ngược: ai đang sai câu này. Dưới 40% đúng với
  ≥5 lượt thì cảnh báo "câu hỏi có thể có vấn đề" thay vì đổ lỗi cho học sinh.

### Ý4 · Trước/sau
`veThanhKeTiep()` đọc thứ tự **đang hiển thị trên DOM** nên khớp cách sắp xếp hiện tại.
Phím ← → hoạt động. ⚠️ Nút chọn theo `data-ke="truoc|sau"`, **không theo vị trí** —
khi ở đầu danh sách chỉ còn 1 nút thì `nut[0]` và `nut[cuối]` trùng nhau, chọn theo
vị trí sẽ nhảy nhầm hướng. Bỏ qua phím khi con trỏ đang ở INPUT/TEXTAREA/SELECT.

### Ý5–6 · Bảng lệnh + vừa xem
`moBangLenh()` (Ctrl/⌘ K). Tìm học sinh · lớp · bộ · **từ vựng**; gõ `>` ra lệnh tắt.
↑↓ chọn, Enter mở, Esc đóng. Chưa gõ gì thì gợi ý các mục vừa xem.
`ghiVuaXem()` lưu 8 mục gần nhất vào localStorage (`pisa_vua_xem`), vẽ dải chip dưới
thanh menu. Xem lại mục cũ thì đẩy lên đầu chứ không nhân đôi.

### Ý7–9 · Sửa tại chỗ
- `moPanel()` / `dongPanel()` — panel trượt phải, nền sau vẫn còn, không mất vị trí cuộn.
  Esc đóng panel trước, pop-up sau.
- `suaTaiCho(el)` — bấm đúp đổi tên (`data-bang` / `data-cot` / `data-id`), ghi ngầm,
  Enter lưu, Esc huỷ. ⚠️ `stopPropagation` trong ô nhập, không thì Esc lọt ra đóng cả panel.
- `.bulk-bar` chuyển từ `sticky top` sang **`fixed bottom`**: khi chọn từ, mắt và chuột
  đang ở giữa/dưới danh sách. Ba thanh (từ / bộ / câu hỏi) dùng chung
  `capNhatChoThanhNoi()`; `showTab()` tự ẩn thanh không thuộc tab đang mở — nếu không,
  thanh lơ lửng ở tab khác và bấm vào sẽ sửa nhầm dữ liệu.

### Ý10–12 · Giữ bối cảnh
- Breadcrumb thêm cho chi tiết bộ (`sd-crumb`) và Kho câu hỏi.
- `khoiPhucBoLoc()` — ô nào có class `nho-loc` thì tự lưu/khôi phục (`pisa_bo_loc`).
  ⚠️ Gọi **sau** khi đã đổ xong `<option>`, và chỉ khôi phục khi giá trị **còn tồn tại**
  (bộ/lớp có thể đã bị xoá). `dt-folder` / `dt-set` **cố ý KHÔNG nhớ** vì chúng phụ
  thuộc từng học sinh — nhớ chung sẽ hiện bộ của em trước cho em sau.
- `pgc-doi-lop` / `sd-doi-bo`: đổi lớp/bộ ngay trên tiêu đề.

### Ý13 · Ô chỉ số bấm ra đúng danh sách
`moDsHocSinh('im-ang' | 'chua-hoc-hom-nay')` — panel liệt kê đúng nhóm em đó.

### Kiểm thử
176/176 đạt. Có phép thử quét **mọi `onclick` ở cả 2 trang** để bắt hàm gọi mà chưa
định nghĩa. Nhắc lại: các phép thử dùng chung một cửa sổ jsdom → kịch bản điều hướng
phải gộp thành MỘT `check()` tuần tự.

---

## 6w. Sửa menu "Nội dung" và số câu hỏi (bản v40)

### Menu con rê chuột không hiện — nguyên nhân
`.topbar nav` đặt `overflow-x: auto; overflow-y: visible`. **CSS không cho phép
kết hợp này**: khi một trục là `auto`/`scroll`, trục `visible` bị trình duyệt ép
thành `auto`. Kết quả là `.nav-sub` đổ xuống dưới nav bị chính nav cắt mất — rê
chuột không thấy gì, không có lỗi JS nào để lần ra.

Sửa: bỏ hẳn `overflow` khỏi `.topbar nav`. Thay cách chống tràn bằng cho các mục
co lại (`flex: 0 1 auto` + `text-overflow: ellipsis`), riêng `.nav-sub a` giữ
`flex: none` để chữ trong menu con không bị cắt.

⚠️ **Không bao giờ đặt `overflow` lên phần tử cha của một menu thả xuống.**

### Bấm "Nội dung" vào thẳng Bộ từ
Tab cha có `data-tab="sets"` nên trình xử lý chung `[data-tab]` chuyển trang ngay,
menu chưa kịp thấy. Sửa: tab cha đổi thành `<button class="nav-cha">` **không có
`data-tab`**, `onclick="bapMenuNoiDung()"` bật/tắt menu. Vì `showTab()` dò
`nav [data-tab]` để tô sáng nên tab cha giờ được tô riêng qua `.nav-cha`.
Thêm `.nav-group.mo .nav-sub` để mở được bằng cách bấm — máy cảm ứng không có `:hover`.

### Danh sách bộ từ không thấy thông tin câu hỏi
`loadSets()` chỉ lấy `vocab_words(id,set_id)` nên chỉ đếm được số từ. Giờ lấy kèm
`questions(id,is_active)` và tính thêm:
- `setsQCnt[setId]` — số câu đang bật
- `setsNoQ[setId]` — **số từ chưa có câu nào** (quan trọng hơn: từ không có câu thì
  học sinh không bao giờ được hỏi tới)

Dòng bộ hiện: `30 từ · 84 câu · ⚠️ 3 từ thiếu câu`, hoặc `❗ chưa có câu hỏi` nếu bộ trống.

### Kiểm thử
180/180. Có phép thử chặn `overflow` quay lại trên `.topbar nav`, và chặn tab cha
mọc lại `data-tab`.

---

## 6x. Trang Ôn tập — tổng quan 3 khối (bản v41)

**Trước:** bấm "Ôn tập" trên menu gọi `openReviewList(key)` — nhảy thẳng vào danh sách
từ của MỘT mục gấp nhất. Không có trang tổng quan, không thấy đủ 3 phần.
Chi tiết 3 mục nằm trong khối gập ở trang chủ, lại còn dưới dạng TAB nên mỗi lúc
chỉ thấy một mục.

**Nay:** view mới `view-review-hub` (`showReviewHub()`):
- Dải tổng ở trên: nút lớn "Ôn tất cả — N từ" + dòng "hôm nay có X từ, đã làm Y".
- **3 khối lớn cùng hiện** (`.rh-luoi` grid `auto-fit minmax(320px, 1fr)`), mỗi khối:
  4 ô chỉ số (từ cần làm · đã đụng hôm nay · mức thuộc TB · từ còn yếu) + 3 nút
  (làm bài · flashcard · xem danh sách). Viền trái đổi màu theo mức gấp.
- **Mục rỗng vẫn hiện**, chỉ làm mờ (`.rh-box.trong`) — để em luôn thấy đủ 3 phần,
  thay vì phần đó biến mất không hiểu vì sao.

### Đã gỡ
`bucketCard()`, `_tabData`, `chonTabOn()`, `.rv-tabs`, `.rv-panel` — thiết kế tab cũ.
Trang chủ giờ chỉ còn MỘT lối vào `.rh-loi-vao` (nút, không phải `<details>`), kèm
dòng tóm tắt "N mục · M từ". `#due-summary` / `#due-actions` giữ lại dạng hộp rỗng
ẩn đi để mã cũ ghi vào không nổ `null`.

### Hai bẫy đã xử lý
1. **`_todayWordIds` chỉ được gán trong `showHome()`.** Vào thẳng tab Ôn tập thì nó
   rỗng → ô "đã đụng hôm nay" luôn ra 0 dù em vừa làm bài. `showReviewHub()` tự nạp
   `getStudentActivity()` khi thiếu.
2. **Không kiểm tra `_homeAct ?`** — biến này được khởi tạo sẵn bằng một object nên
   luôn "có", nhánh nạp sẽ không bao giờ chạy. Phải xét đúng trường cần:
   `_homeAct?.todayWordIds`.

Số liệu mỗi khối dùng **đúng công thức của trang chủ** (`conLaiCua()` xử lý cả
`inProg` / hết lượt / chỉ còn từ sai) nên hai trang không bao giờ hiện số đá nhau —
phép thử có kiểm tra chéo: nút lớn và tổng các khối phải ra cùng một con số.

### Kiểm thử
184/184. Phép thử trang Ôn tập **bơm dữ liệu giả** (od2: 2 từ, od1: 1 từ, today: rỗng)
rồi kiểm 3 việc trong MỘT `check()` tuần tự — tách nhỏ sẽ đọc DOM trước khi dữ liệu
kịp bơm. Hai phép thử cũ kiểm tra thiết kế tab đã được thay bằng phép thử chặn tab quay lại.

---

## 6y. 9 mục sửa từ ảnh chụp (bản v42)

### M8 · Tiến độ cá nhân không load — LỖI THẬT
`openStudentProgress()` vẽ 5 ô chỉ số bằng `pgOf(s.id)`, rồi **ngay sau đó** gọi
`skeleton("dt-tiles", 5, "tile")` — xoá sạch và thay bằng ô xám rỗng. Bên dưới
không có gì vẽ lại → 5 ô trống vĩnh viễn. Đã bỏ lệnh skeleton đó.

### M-thêm · Thanh tổng quan đè nhau
`.tiles` không có `margin-bottom`, nên dải `.ov-quick` ngay dưới dính sát vào.

### M6 · Ngưỡng "đã thuộc" 75%
Admin đếm bằng `isMastered()` (bậc 5 + đủ ngày đúng — chuẩn CHẶT, mất hàng tháng),
trong khi học sinh thấy `looksMastered(pct >= 75%)`. Hai bên lệch nhau → ô hiện "0/726".
Lúc ấy đã cho admin dùng cùng ngưỡng mềm.

⚠️ **ĐÃ ĐỔI LẠI, và đây mới là luật đang chạy:** trang thầy/cô quay về chuẩn **CHẶT
bậc 5** qua `nhomTuChoGiaoVien` — bốn nhóm loại trừ nhau, cộng lại đúng bằng tổng số
từ. Lý do: một từ bậc 3 mức nhớ 80% trông rất khá, nhưng em mới nhớ nó qua ba mốc
1-3-7 ngày; bậc 5 nghĩa là còn nhớ sau mốc 30 ngày. PG nhìn bảng để quyết định dạy
lại hay giao thêm, nên phải thấy con số thật. Mốc mềm 75% nay **chỉ còn ở trang của
em**, để động viên.

⚠️ Cả hai đều **chỉ là cách hiển thị** — `applyFirstOfDay` không đổi, từ vẫn tiếp tục
được đưa ra ôn. Có phép thử chặn `looksMastered` lọt vào hàm xếp lịch.

### M4/M5 · Trung bình thay cho tổng
Ô chỉ số lớp và dòng lớp giờ hiện **trung bình mỗi em** (`tb = x / mem.length`),
số tổng đưa vào tooltip. Lý do: "347 từ đến hạn" không so sánh được giữa lớp 20 em
và lớp 5 em.

### M2/M3 · Badge hạn
- Dòng học sinh: `.stu-han` với 🔥 đến hạn · 🚨 quá hạn.
  ⚠️ `p.due` **đã bao gồm** `p.od` → phải dùng `p.due - p.od`, không thì đọc thành cộng chồng.
  ⚠️ Thêm ô vào template thì phải sửa `grid-template-columns` (nay 7 cột).
- Dòng bộ: `badgeHanBo()` tách quá hạn **1 ngày** với **≥2 ngày** — mức khẩn khác hẳn nhau.

### M1 · Mô tả bộ
Xuống dòng riêng (`.set-ten` flex-column), cắt 1 dòng bằng `text-overflow: ellipsis`,
toàn văn nằm trong tooltip.

### M7 · Lọc bộ chưa học + panel giao thêm từ
`openStudentProgress` loại bộ `_via === "public"` mà em **chưa có srs_state nào** —
giữ lại trong `_boNgoaiPhamVi` để giao thêm.
`moPanelGiaoTu()` / `giaoTuChoEm(id)` (từ menu ••• ở tab Lớp, nơi `cur` còn rỗng):
panel có lọc thư mục → bộ → tìm từ, tick từng từ, **xếp từ yếu của cả lớp lên đầu**
(tỷ lệ đúng thấp nhất trước).
⚠️ Lưu bằng `upsert(..., { ignoreDuplicates: true })` — dùng `insert` sẽ lỗi trùng
khoá, mà `upsert` thường sẽ **reset tiến độ** từ em đang học dở.

### Kiểm thử
198/198.

---

## 6z. Gọn tab Lớp + phân loại folder (bản v44)

### Tab Lớp & Học sinh
- **Bỏ `<details>`**: mỗi lúc chỉ xem đúng một lớp (chọn bằng chip), nút gập/mở
  chỉ thêm một cú bấm thừa. Thay bằng `<div class="card">` + `.lop-dau`.
- **Chip gọn**: tên · sĩ số · **một chấm** cảnh báo (đỏ = im ắng, cam = tồn bài).
  Trước đây xếp 2 badge cạnh nhau nên hàng chip rất dài. Chi tiết vào tooltip.
- **Tiêu đề lớp** bỏ badge số liệu vì chip đã hiện hết — không lặp hai lần.

### Sắp xếp lớp — thay cho kéo-thả
Giao diện chip không kéo được, mà tay cầm ⠿ đã gỡ → **mất hẳn** đường đổi thứ tự.
Thêm `moSapXepLop()`: panel với nút ▲▼, `luuThuTuLop()` ghi `sort_order`.
Thứ tự này dùng chung cho cả dãy chip lẫn danh sách ở trang Tiến độ.

⚠️ Bài học: gỡ một lối thao tác thì phải kiểm xem có lối nào khác thay thế chưa.
Có phép thử canh đúng điều này.

### Dọn hướng dẫn thừa
Bỏ "Kéo tay cầm ⠿…", "kéo ⠿ để sắp xếp", "Tham số áp dụng ngay…".
Giữ lại 2 câu thật sự nói rõ phạm vi dữ liệu ("Chọn một lớp để xem…",
"Tính trên toàn bộ học sinh").

### Phân loại folder: theo lớp / kho chung
`loaiFolder(g, items)` — ưu tiên cột `kind` đã chốt tay, chưa có thì **tự đoán**:
- có bộ nào được giao cho lớp/HS → `lop`
- mọi bộ đều `is_published` → `chung`
- còn lại (folder rỗng, hoặc chưa giao mà cũng chưa công khai) → `khac`

Giao diện tách **3 khu** có tiêu đề. Folder đang tự đoán có dấu `⦿`; bấm nút
🏫/📚 để chốt tay, nút ↺ trả về tự đoán.

**Cần chạy `V7-PHAN-LOAI-FOLDER.sql`** trên Supabase để có cột `kind`. Chưa chạy
thì tự đoán vẫn hoạt động bình thường, chỉ là không chốt tay được — và khi bấm
nút đổi loại sẽ hiện thông báo nhắc chạy file SQL đó (không phải lỗi khó hiểu).

### Kiểm thử
209/209.

---

## 7a. Sáu mục sửa (bản v45)

### M4 · Thanh công cụ bị khuất — LỖI THẬT
`.bulk-bar` từng neo `position: fixed; bottom` ở đáy màn hình. Danh sách dài
(nhất là khi mở nhiều bộ) thì nó **đè lên nội dung và nhiều lúc khuất hẳn**.
Nay `position: sticky; top: 58px` — dính ngay trên danh sách, luôn thấy, không
che dòng nào. Bỏ luôn `body.co-thanh-hang-loat { padding-bottom }` vì không còn cần.
⚠️ Thanh phải nằm **trước** danh sách trong DOM, không thì sticky vô nghĩa.

### M1 · Phân loại folder theo TÊN LỚP
Bỏ cách đoán cũ (dò xem bộ được giao cho ai). Quy tắc thực tế đơn giản hơn nhiều:
**folder theo lớp được đặt tên giống tên lớp**. `loaiFolder(g)` chuẩn hoá tên
(bỏ dấu chấm/khoảng trắng, về chữ thường) rồi đối chiếu với `classes` — khớp thì
`lop`, còn lại mặc định `chung`. Không còn trạng thái "chưa rõ".
Đã bỏ dấu ⦿ và nút ↺ "trả về tự đoán" (thừa).

### M2 · Folder chia 2 cột dọc
`.folder-2cot` grid `1fr 1fr` — theo lớp bên trái, kho chung bên phải.
Màn dưới 900px tự xếp chồng.

### M3 · Tiêu đề lớp + sắp xếp học sinh
Bỏ badge "% đúng" (không cho biết việc cần làm). Thay bằng: **số em im ắng**,
**số từ quá hạn**, **số từ đến hạn**.
Thêm ô `#hs-sort`: Thứ tự tự sắp (kéo-thả) · Im ắng lâu nhất · Nợ nhiều từ nhất ·
Tỷ lệ đúng thấp nhất · Tên A→Z.
⚠️ Nhánh mặc định phải `return 0` để giữ nguyên thứ tự kéo-thả.
⚠️ Dùng `students.filter(...).sort(...)` — `filter` trả mảng mới nên không đụng
mảng gốc. Gọi `students.sort()` thẳng sẽ phá thứ tự ở mọi nơi khác.
Thêm `stat.od` (từ đã QUÁ hạn, khác `due` vốn gồm cả từ đến hạn hôm nay).

### M5 · Thứ tự bộ trong folder
Đổi từ `b.prio - a.prio` (xếp theo "độ gấp", nhìn không ra quy luật) sang
`compareSets` — cùng chuẩn với tab Nội dung.

### M6 · Khu "Từ đã duyệt cho bỏ học"
Từ đã duyệt bỏ (`is_retired && !self_retired`) **tách khỏi danh sách chính**,
gom vào khối gập ở cuối trang. `khoiPhucTuDaBo(wordId)`: bỏ cờ retired, đặt lại
`next_review_date = hôm nay`, `stage >= 1`. Từ tự về đúng bộ cũ vì `srs_states`
gắn theo `word_id`, không đổi chỗ. Có hoàn tác nếu ghi lỗi.
(Từ đang CHỜ duyệt vẫn hiện trong danh sách chính — đó là việc cần xử lý.)

### Kiểm thử
218/218.

---

## 7b. Hai lỗi tự gây (bản v46)

### Chia 2 cột làm tràn chữ — đã trả về 1 cột
Dòng bộ có 6-7 phần tử: tên · số từ · số câu · nơi giao · 4 nút. Chia đôi màn
hình còn ~440px mỗi cột → **tên bộ đè lên badge, chữ tràn ra ngoài khung**.
Giữ 2 khu ("Theo lớp" / "Kho chung") nhưng xếp DỌC, mỗi khu dùng trọn chiều ngang.

⚠️ Bài học: trước khi chia cột, phải đếm xem một dòng cần bao nhiêu chiều ngang.
Có phép thử chặn `folder-2cot` quay lại.

### Đổi cách sắp xếp học sinh không có tác dụng
`loadClasses()` đọc `document.getElementById("hs-sort").value` — nhưng ô đó nằm
**bên trong `#cls-cards`**, tức bên trong khối sắp bị `innerHTML = ...` ghi đè.
Lúc đọc thì ô đã bị xoá → `?.value` trả `undefined` → luôn rơi về `"tu"`.

Sửa: giữ lựa chọn trong **biến toàn cục** `_kieuSapHS` (+ localStorage), không hỏi
DOM. Ô select tự đánh dấu `selected` theo biến đó khi vẽ lại.

⚠️ **Nguyên tắc chung:** không đọc trạng thái từ phần tử nằm trong vùng sắp vẽ lại.
Ba lỗi cùng loại đã gặp trong dự án này (`dt-tiles` bị skeleton xoá, `_homeAct`
kiểm tra sai trường, và lần này). Có phép thử **chạy thật** 4 kiểu sắp xếp để
đảm bảo thứ tự đổi đúng, không chỉ kiểm tra sự tồn tại của ô select.

### Kiểm thử
220/220.

---

## 8. Đợt V18 (26/08/2026) — sáu nhánh

> ⚠️ Nguồn luật vẫn là `BAT-DAU-TAI-DAY.md` (§6a-3octodecies → §6a-3duovicies) và
> `KHO-THAT.md`. Mục này chỉ để tra nhanh "đợt đó đụng vào những gì".

### Nhánh 1 — V18: hàm ghi lượt phải lưu được dấu hoàn tất bậc 5
V17 thêm cột `srs_states.hoan_tat_bac_5`, web đã gửi ngày hoàn tất xuống, phép thử
xanh hết — **nhưng trên kho thật cột đó vĩnh viễn trống**. Hàm `ghi_luot_tra_loi_v15`
có danh sách cột cố định, kho im lặng bỏ qua cột mới, không lỗi nào hiện ra.

`V18-MIGRATION-HOAN-TAT-BAC-5.sql` thay hàm ghi bằng bản **cùng chữ ký, cùng toàn bộ
luật V15/V16**, chỉ thêm việc ghi cột mới. Thân hàm được **trích nguyên văn từ V15
bằng script**, không chép tay. Dấu ghi một lần là vĩnh viễn: máy giữ bản web cũ (không
gửi khoá đó) không xoá được nó, gửi ngày mới cũng không đè được ngày cũ.

Kèm `KIEM-TRA-TRUOC-SAU-V18.sql` (chỉ đọc, dán được cả trước lẫn sau).

✅ **V18 đã chạy trên kho thật 26/08/2026.** Hỏi `select phien_ban_ghi_luot();` — phải ra 18.

### Nhánh 2 — từ đã thi xong bậc 5 không còn là món nợ
Câu hỏi "từ này còn nợ ôn không?" từng viết tay ở năm màn hình. Nay gom về
`overdueDays` / `denHanRoi` / `quaHanRoi`, và bộ cột đọc `srs_states` gom về `cotSrs()`.
Từ đã thi xong vẫn nằm trong "đã học" và "đã thuộc", chỉ thôi bị đếm là đến hạn/quá hạn.
Nhãn riêng: **"✅ đã thuộc hẳn"** thay cho "🗓 −40 ngày nữa ôn".

### Nhánh 3 — `hoped` không phải quá khứ của `hop`
`inflectForms`: từ **một âm tiết** + CVC chỉ sinh dạng gấp đôi phụ âm. `wordsMatch`:
phép rút gọn về gốc chỉ dùng khi **cả hai bên đều là dạng đã chia**.
Cùng bẫy: `tap`/`tape` · `plan`/`plane` · `sit`/`site`.

### Nhánh 4 — "ngày có học" và "đã học hôm nay"
Ngày rảnh **không** còn tính là ngày có học (chỗ bảo vệ em chuyển sang chuỗi ngày học).
Ô "✅ Đã học hôm nay" bên trang thầy/cô dùng chung mốc 10 câu; em làm 1–9 câu được ghi
là "mới vào làm vài câu".

### Nhánh 5 — service worker không cache trang lỗi của CDN
`fetch()` không ném lỗi khi máy chủ trả 429, nên bản cũ lưu trang lỗi dưới đúng tên thư
viện Supabase → web trắng màn hình vĩnh viễn. Nay chỉ `put` khi `res.ok`. Cache lên v137.

### Nhánh 6 — kiểm thử
Mọi mục trên đều có phép thử **chạy thật** (gọi hàm SQL rồi đọc lại bảng · dựng màn
hình thật rồi đọc chữ trên đó · chạy bước cài service worker trong một trình duyệt tí
hon), và đều đã **bẻ code để chứng minh phép thử bắt được**.

⚠️ Phát hiện kèm theo: đồng hồ chống treo của `kiem-thu.js` để 30 giây trong khi bộ
phép thử chạy hết 30,6 giây — cứ vài lần chạy lại **mất mấy chục mục mà không mục nào
đỏ**. Đã nâng lên 120 giây và cho dòng "Tổng" nói thẳng khi bảng bị cắt giữa chừng.

---

## 9. Đợt V19-web (26/08/2026) — chuông tự báo kho còn thiếu file

**Không có file SQL nào trong đợt này.** Chỉ sửa web.

### Vì sao
Đợt V18 để lộ một lỗ hổng không nằm ở code: file V18 nằm trong repo cả ngày mà kho chưa
chạy. Web xanh, ba bộ phép thử xanh, không một dòng lỗi — nhưng dấu "em đã thi xong bậc
5" bị kho im lặng bỏ qua. **Không có một chỗ nào trên màn hình nói ra chuyện đó.**

### Làm gì
`engine3.js` có thêm `KHO_CAN_BAN` (bản kho mà chính bản web này cần) và `KHO_FILE_BAN`
(bản nào nằm ở file nào), cùng `khoThieuFile()` so hai thứ đó với bản kho vừa trả về.
Trang thầy/cô hỏi kho ở `loadNotifications`; thiếu file thì chuông đỏ (lv 2) và **gọi
đúng tên từng file phải dán, theo đúng thứ tự**.

Bốn chỗ cố ý im lặng, vì báo bừa một lần là lần sau PG bỏ qua cả lời nhắc thật:
- kho đã đủ bản → im;
- kho **mới hơn** bản web (đã dán file nhưng chưa kéo bản web mới lên Netlify) → im;
- hỏi phiên bản mà **mất mạng / hết quyền** → im (chỉ mã "không có hàm" mới tính);
- file kho **đã** chạy rồi thì không kể tên, để PG không dán thừa.

Chuông này thay chỗ nhắc cũ (`canv13`) vốn chỉ biết đúng một file V13.

### Canh cho nó không lạc hậu
Thêm file `V…` mới mà quên sửa hai dòng trong `engine3.js` thì chuông lại im — đúng cái
đã hỏng. Nên có hai phép thử đọc thẳng từ các file `.sql`: `KHO_CAN_BAN` phải bằng bản
cao nhất trong repo, và mỗi bản phải trỏ đúng tên file có thật.
`KHO-THAT.md` mục 8 cũng chuyển sang kể **từng file một** (gộp thành khoảng thì thêm
file mới bảng vẫn "trông đủ"), có phép thử canh kèm.

Cache lên **v139**.
