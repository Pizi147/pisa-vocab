# Rà soát toàn web — 21/11/2026

Chỉ lập báo cáo, **không sửa code**. Bước sau: biến bảng này thành kế hoạch sửa.

**Phạm vi:** `vocab-app/` — `index`, `dang-nhap`, `admin-login`, `hoc-sinh`, `admin`, `admin-progress` + `js/common.js`, `js/engine3.js`.
**Bỏ qua:** bảng màu (session khác đang làm lại). Chỉ báo chữ không đọc được, tràn, vỡ, chồng lấn.
**Luật đã chốt** (`BAT-DAU-TAI-DAY.md` §0–§4b) **không tính là lỗi**.

## Bảng tóm tắt

| # | Mức | Trang · chỗ | Chuyện gì xảy ra với người dùng |
|---|---|---|---|
| N1 | **Nặng** | Học sinh · làm bài (trắc nghiệm + gõ) | Lưu hụt một câu → phương án bị khoá, đáp án đúng đã lộ, chỉ còn nút "Bỏ qua (tính là chưa nhớ)" |
| N2 | **Nặng** | Học sinh · Nối từ | Lưu hụt ở cặp cuối → báo "em bấm lại nhé" nhưng không còn gì để bấm |
| N3 | **Nặng** | Cả web · đăng nhập | Quyền thầy/cô chỉ là một cờ trong trình duyệt; mật khẩu em lưu dạng chữ thường |
| V1 | Vừa | Học sinh · Ôn tập / Chọn dạng bài / Chọn Flashcard | Mạng hỏng → "Đang tải..." mãi, không lời báo, không nút Thử lại |
| V2 | Vừa | Quản trị · Chi tiết bộ / Kho câu hỏi / Cài đặt | Mạng hỏng → bộ hiện "0 từ", ô cài đặt trống, không lời báo |
| V3 | Vừa | Học sinh · tải lại trang (F5) | Đang ở bộ / Tiến độ / giữa bài, F5 là về Trang chủ |
| V4 | Vừa | Học sinh · Nối từ | Không làm được bằng bàn phím hay trình đọc màn hình |
| V5 | Vừa | Học sinh · Đổi mật khẩu | Mạng hỏng lúc bấm → không có phản hồi gì |
| V6 | Vừa | Đăng nhập · tên đăng nhập | Thầy tạo `Trang01`, em gõ `trang01` → "Sai tên đăng nhập" |
| V7 | Vừa | Quản trị · Cài đặt | Không đặt được trọng số 0; ô trống lưu thành rỗng; không kiểm tổng trọng số |
| V8 | Vừa | Quản trị · Chi tiết bộ | Đổi tên bộ chỉ bằng bấm đúp — bàn phím không tới, điện thoại khó |
| V9 | Vừa | Đăng ký tài khoản | Mạng hỏng lúc mở form → mất danh sách lớp, em tạo tài khoản không lớp mà không biết |
| L1 | Nhẹ | Học sinh · Chọn dạng bài | Nối từ ghi "Kéo ghép cặp" nhưng thật ra là chạm-chọn |
| L2 | Nhẹ | Quản trị · Cài đặt | Nhãn "% cộng khi **đánh giá** flashcard" — flashcard đã bỏ đánh giá |
| L3 | Nhẹ | Học sinh · Chọn Flashcard | Chế độ "Từ đồng nghĩa" trông bấm được ở bộ chưa có đồng nghĩa |
| L4 | Nhẹ | Học sinh · làm bài trên máy tính | Thanh tab vẫn hiện giữa bài (điện thoại thì ẩn) |
| L5 | Nhẹ | Quản trị · 360px | Chữ trong ô chọn bị cắt ("Thứ tự tự sắp (kéo-th…") |

**Tổng: 3 Nặng · 9 Vừa · 5 Nhẹ.**

Nghi vấn có sẵn **"Tiến đ" bị cắt ở 390px: KHÔNG phải lỗi** — xem cuối file.

---

## Cách làm

- `npm test` trước khi rà: **logic 906/906 · SQL 153/153 · mobile 226/226, 0 lỗi.**
- Playwright + Chromium thật, Supabase giả dựng từ `kiem-thu/chup-man-hinh.js` nhưng **ghi được** (thêm/sửa/xoá lưu lại) và **tiêm lỗi mạng** theo bảng. Kịch bản để ở scratchpad, không commit.
- **Bấm mọi nút nhìn thấy**, mỗi nút một trang mới, bắt lỗi JS và lời hứa bị từ chối:
  học sinh 7 màn (174 điều khiển), quản trị 6 tab (157 điều khiển, 1366px). **Không nút nào gây lỗi JS.**
- Chạy thật trọn luồng: bài tập 8 câu → màn kết thúc; ôn tập hôm nay → "Làm lại từ sai"; nhập hàng loạt bên quản trị; Back/Forward; F5; vào lại bài dở.
- Mạng hỏng: mở 14 lối vào bên học sinh và 7 màn bên quản trị khi mọi lệnh đọc/ghi đều hỏng.
- Bố cục: đo tràn ngang, chữ bị cắt, nút < 24px, nút bị thanh đáy che — 360/390/412px, sáng + tối, 34 màn. Soi ảnh bằng mắt ở 360px và 1366px.

---

## NẶNG

### N1. Lưu hụt một câu → em bị ép bấm "Bỏ qua", câu đúng thành câu sai

- **Trang · nút:** học sinh, màn làm bài, bấm một phương án (hoặc gõ rồi Enter).
- **Tái hiện:** vào bài "Điền từ vào câu", cắt mạng đúng lúc bấm phương án ĐÚNG. Sau vài lần tự gửi lại, web báo
  *"Lỗi lưu — thử lại: …"*. Lúc đó: cả 4 phương án **bị khoá**, phương án đúng **đã tô xanh**, nút duy nhất còn bấm được là
  **"Bỏ qua (tính là chưa nhớ)"**. Bấm nó là ghi **bỏ qua = sai** cho câu em vừa làm đúng. Dạng gõ y hệt: ô nhập và nút Kiểm tra bị khoá.
  (Đã tái hiện bằng Playwright: `disabled: [true, true, true, true]`, chỉ `btn-skip` hiện.)
- **Hậu quả:** sai kết quả học (lượt đầu trong ngày tính vào lịch ôn), mà chữ "thử lại" trên màn hình lại không có cách nào thử lại.
  Lối thoát duy nhất đúng là ✕ rồi vào lại — em không biết.
- **Code:** `vocab-app/hoc-sinh.html:3565-3580` (`answer`: khoá + tô màu TRƯỚC khi lưu, `catch` chỉ hiện lại "Bỏ qua"),
  `vocab-app/hoc-sinh.html:3326-3336` (`answerTyped`, cùng kiểu).
- **Gợi ý sửa:** trong `catch`, thay "Bỏ qua" bằng nút **"Lưu lại"** gọi lại `submitAnswer` với ĐÚNG `result` cũ (khoá chống ghi trùng `idem_key` đã có).
  Không mở khoá phương án — đáp án đã lộ.

### N2. Nối từ: lưu hụt ở cặp cuối → kẹt, không còn gì để bấm

- **Trang · nút:** học sinh, dạng "Nối từ — nghĩa/đồng nghĩa", nối xong cặp cuối.
- **Tái hiện:** cắt mạng rồi nối hết 5 cặp. Web báo *"Lỗi lưu: Chưa lưu được 5 từ … — em bấm lại nhé"*, nhưng mọi ô đã xanh,
  **không còn nút nào** trong vùng bài (đã đo: `nút: []`, `còn: 0`).
- **Code:** `vocab-app/hoc-sinh.html:3550-3555` (`finishMatching`: `catch` chỉ `toast` rồi `return`).
- **Gợi ý sửa:** trong `catch`, chèn nút "Lưu lại" gọi lại `finishMatching(item, mistakes)` (giữ nguyên `mistakes`, không bắt nối lại).

### N3. Quyền thầy/cô chỉ là một cờ trong trình duyệt; mật khẩu em lưu dạng chữ thường

- **Trang:** `admin.html`, `dang-nhap.html`, `hoc-sinh.html`.
- **Chỉ rõ trong code** (chưa thử trên kho thật — không có khoá; mức thiệt hại thật phụ thuộc kho có bật RLS hay không, tài liệu không nhắc):
  - Vào quản trị chỉ cần `localStorage.vocab_admin = "1"` — `vocab-app/js/common.js:147-152`. Một em tò mò mở công cụ của trình duyệt,
    gõ một dòng là vào được `admin.html`.
  - Đăng nhập em = so mật khẩu ngay trên máy em (`dang-nhap.html:99-100`); "đang là em nào" chỉ là `vocab_student.id` trong trình duyệt —
    sửa id là thành em khác.
  - Mật khẩu chữ thường lưu ở cột `password_plain` (`dang-nhap.html:149`, `hoc-sinh.html:303`, `admin.html:3173`). Ai đọc được bảng
    `students` bằng khoá công khai là thấy mật khẩu cả lớp.
- **Gợi ý sửa:** việc lớn, cần PG quyết. Hỏi kho trước: `select relname, relrowsecurity from pg_class where relname in ('students','admin_settings','srs_states');`
  Ngắn hạn: bỏ cột `password_plain` (thầy cần thì đặt lại mật khẩu, không cần xem). Dài hạn: Supabase Auth cho thầy/cô + RLS.

---

## VỪA

### V1. Học sinh: mạng hỏng → "Đang tải..." mãi ở ba màn

- **Trang · nút:** tab **Ôn tập**; nút **Bài tập** / **Flashcard** ở chi tiết bộ; hai nút nhanh trên thẻ bộ (`quickExercise`, `quickFlashcard`);
  bấm một chế độ flashcard (`moTheGhiNho`).
- **Tái hiện:** mở trang, cắt mạng, bấm tab Ôn tập → *"Đang tải..."* đứng yên, không băng cảnh báo, không Thử lại (lỗi bay ra ngoài, không ai hứng).
  Bấm một chế độ flashcard khi mất mạng → **không có gì xảy ra**.
- **Code:** `vocab-app/hoc-sinh.html:1042` (`showReviewHub`), `:2187` (`openModePicker`), `:2615` (`openFlashcardPicker`), `:2633` (`openFlashcard`).
- **Gợi ý sửa:** bọc như `showHome` (`hoc-sinh.html:426-444`): `try/catch` + `bangCanhBao(..., thửLại)`. Trang Tiến độ đã làm đúng, chép mẫu đó.

### V2. Quản trị: mạng hỏng → Chi tiết bộ hiện "0 từ", Kho câu hỏi và Cài đặt trống, không lời báo

- **Tái hiện:** mở `admin.html` khi mạng hỏng, bấm một bộ → tiêu đề "Bộ từ", **"Danh sách từ (0)"**. Tab Cài đặt: mọi ô trống. Kho câu hỏi: không báo gì.
  Bốn tab còn lại (Tổng quan, Lớp, Bộ từ, Tiến độ) đã có băng cảnh báo — ba chỗ này sót.
- **Hậu quả:** PG tưởng bộ mất hết từ, dễ đi nhập lại.
- **Code:** `vocab-app/admin.html:3992-3993` (`openSetDetail` lấy `{ data: s }` không đọc `error`), `:5291` (`loadBank`), `:8329` (`loadSrsConfig`).
- **Gợi ý sửa:** đọc `error`, hiện `bangCanhBao` như các tab kia.

### V3. Học sinh: F5 luôn về Trang chủ

- **Tái hiện:** mở một bộ (hoặc Tiến độ, Ôn tập, hoặc đang giữa bài) → F5 → về Trang chủ. Bấm Back ngay sau đó lại nhảy về màn cũ trước F5
  (ví dụ "Chọn dạng bài") — lịch sử còn nhưng trang không đọc nó.
- **Code:** `vocab-app/hoc-sinh.html:4019` (`showHome().then(maybeShowGuide)` chạy vô điều kiện); bảng mở màn `MO` đã có sẵn ở `:368-369`.
- **Gợi ý sửa:** lúc khởi động, nếu `history.state.v` là màn mở lại được (không phải `session`/`flashcard`) thì gọi đúng hàm trong `MO`.
  Bên quản trị đã làm đúng bằng hash.

### V4. Nối từ không làm được bằng bàn phím / trình đọc màn hình

- **Tái hiện:** dạng Nối từ, bấm Tab → không ô nào nhận focus. Đo: `.match-item` `tabIndex = -1`, không `role`.
- **Code:** `vocab-app/hoc-sinh.html:3516-3519` (ô là `<div>` có `onclick`).
- **Gợi ý sửa:** đổi `<div class="match-item">` thành `<button type="button" class="match-item">`, thêm `aria-pressed` cho ô đang chọn.

### V5. Học sinh đổi mật khẩu: mạng hỏng → bấm không phản hồi

- **Tái hiện (đọc code):** dòng đọc mật khẩu cũ không hứng lỗi; mất mạng thì `data` rỗng → lỗi JS ở `data.password_hash`, nút đứng im.
- **Code:** `vocab-app/hoc-sinh.html:298-299`. Bên quản trị đã sửa đúng ở `admin.html:8429-8430`.
- **Gợi ý sửa:** chép hai dòng của `changeAdminPw`.

### V6. Tên đăng nhập: hoa/thường không nhất quán

- **Tái hiện (đọc code):** em tự đăng ký → ép chữ thường (`dang-nhap.html:135`). Thầy thêm em → giữ nguyên chữ hoa (`admin.html:3166`).
  Đăng nhập so khớp tuyệt đối (`dang-nhap.html:100`). Thầy tạo `Trang01`, em gõ `trang01` → *"Sai tên đăng nhập hoặc mật khẩu"*.
- **Gợi ý sửa:** `admin.html:3166` thêm `.toLowerCase()`; trang đăng nhập đổi `u` sang chữ thường. **Hỏi kho trước** xem có tài khoản chữ hoa
  không (`select username from students where username <> lower(username);`) — có thì phải đổi dữ liệu cùng lúc.

### V7. Cài đặt: ba chỗ lưu sai/không kiểm

- **Code:** `vocab-app/admin.html:8349-8358`.
  - `parseInt(...) || 60`: gõ **0** vào "Trọng số bậc" → lưu thành 60. Không đặt được 0 dù ô cho phép `min=0`.
  - `parseInt("") ?? 2` ra `NaN` (không phải null) → để trống "Cảnh báo khi còn ≤ N câu" lưu thành rỗng → cảnh báo sắp hết câu **tắt lặng lẽ**
    (`remain <= null` chỉ đúng khi còn 0).
  - Không kiểm tổng hai trọng số. Đặt 30 + 30 → mức nhớ tối đa 65% → **không em nào lên được "Nhớ tốt" (75%)**.
- **Gợi ý sửa:** dùng `Number.isFinite` thay `||`/`??`; chặn lưu khi `stage_weight + accuracy_weight ≠ 100`.

### V8. Đổi tên bộ chỉ có cách bấm đúp vào tiêu đề

- **Code:** `vocab-app/admin.html:374` (`ondblclick="suaTaiCho(this)"`). Không có nút nào khác đổi tên bộ.
- **Hậu quả:** bàn phím không tới được; trên điện thoại/iPad bấm đúp hay bị hiểu là phóng to (nghi vấn với iOS, chưa thử máy thật).
- **Gợi ý sửa:** thêm nút ✎ nhỏ cạnh tiêu đề gọi `suaTaiCho(document.getElementById('sd-title'))`.

### V9. Đăng ký: mạng hỏng lúc mở form → mất danh sách lớp

- **Code:** `vocab-app/dang-nhap.html:126-133` — không đọc `error`, và vẫn đặt `classesLoaded = true` nên không bao giờ thử lại.
- **Hậu quả:** ô Lớp chỉ còn "— Chưa biết —"; em tạo tài khoản không lớp → không thấy bộ giao cho lớp, tưởng web lỗi.
- **Gợi ý sửa:** có lỗi thì báo dưới form và để `classesLoaded = false`.

---

## NHẸ

- **L1.** Mô tả dạng Nối từ ghi *"Kéo ghép cặp…"* nhưng thật ra là chạm ô trái rồi ô phải. `vocab-app/js/engine3.js:516`, `:519` → đổi "Chạm ghép cặp…".
- **L2.** Nhãn Cài đặt *"% cộng 1 lần khi **đánh giá** flashcard"* — flashcard đã bỏ đánh giá (§4b điều 2). `vocab-app/admin.html:534`,
  chú thích `js/engine3.js:23` → "khi lật thẻ lần đầu".
- **L3.** Chọn Flashcard: chế độ "Từ đồng nghĩa" ở bộ chưa có đồng nghĩa vẫn trông bấm được, bấm mới báo *"Bộ này chưa có từ đồng nghĩa"*.
  `vocab-app/hoc-sinh.html:2619-2629` → hiện nhãn "chưa có dữ liệu", làm mờ.
- **L4.** Máy tính ≥ 768px: đang làm bài vẫn thấy hàng tab Trang chủ/Ôn tập/Tiến độ (điện thoại thì ẩn). Bấm là rời bài, không có lời
  "tiến độ đã lưu" như nút ✕. CSS `body.dang-lam-bai` chỉ ẩn ở điện thoại → ẩn luôn ở máy tính, hoặc cho tab đi qua `confirmExit`.
- **L5.** Quản trị 360px: chữ trong ô chọn bị cắt — "Thứ tự tự sắp (kéo-th…" (Lớp & HS) và "Thứ…" cạnh nhãn "Theo lớp" xuống 2 dòng (Tiến độ).
  Không vỡ bố cục, chỉ khó đọc → rút ngắn chữ của `<option>`.

---

## Nghi vấn đã kiểm — KHÔNG phải lỗi

**"Tiến đ" ở thanh đáy, trang Tiến độ, 390px** — chỉ do ảnh chụp `fullPage`: kiểu chụp đó kéo dài trang rồi chụp một lần, thanh đáy
`position: fixed` bị vẽ giữa ảnh và lệch. Đo ở màn hình thật 360/390/412px, có font Lexend thật: chữ "Tiến độ" rộng 47px, ô chứa 47px
(`scrollWidth = clientWidth`), nút cách mép phải 32px. Ảnh chụp thường (không fullPage) hiện đủ chữ.

## Đã kiểm, không thấy lỗi

- Bấm mọi nút nhìn thấy ở 7 màn học sinh + 6 tab quản trị: 0 lỗi JS.
- Bố cục 360/390/412px, sáng + tối, 34 màn: không tràn ngang, không chữ bị cắt (ngoài L5), không nút < 24px, thanh đáy không che nút khi cuộn hết.
- Bài tập trọn lượt → màn kết thúc đúng số; vào lại bài dở tiếp đúng câu; Back trong bài đi qua lối thoát có lưu.
- Ôn tập hôm nay → màn kết thúc → "Làm lại từ sai" mở đúng lượt 2.
- Hộp thoại: Esc, bấm ra ngoài, bẫy focus, Back khi đang mở hộp — đúng.
- Trang Tiến độ, Trang chủ, 4 tab quản trị: mạng hỏng có băng cảnh báo + Thử lại.
- Nhập hàng loạt: dòng `>` gắn đúng nghĩa, dòng thiếu cột bị bỏ và báo đúng.
- Đổi mật khẩu quản trị, đăng nhập lỗi, đăng ký sai định dạng: báo lỗi ngay dưới form.

## Chưa kiểm

- Kho thật (không có khoá `config.js`) — N3 và V6 cần hỏi kho trước khi sửa.
- Máy thật iOS/Android, trình đọc màn hình thật (chỉ đo thuộc tính trong Chromium).
- Bên quản trị chưa bấm sâu từng panel con (Kho câu hỏi → gắn nghĩa, Giao thêm từ, Báo cáo tuần, Bảng lệnh ⌘K) ở 360px; chỉ bấm cấp tab ở 1366px.
- Nghe rồi viết (cần loa), service worker / chế độ ngoại tuyến (bộ `test:mobile` đã canh).
