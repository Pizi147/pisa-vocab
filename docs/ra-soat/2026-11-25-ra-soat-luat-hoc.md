# Rà soát LUẬT HỌC — 25/11/2026

**Chỉ lập báo cáo, KHÔNG sửa code sản phẩm.** Soi xem code có làm đúng luật đã chốt
(§4, §4b, §6a, §9a của `BAT-DAU-TAI-DAY.md`, `KHO-THAT.md`, SQL V13–V23) không, luật nào
mâu thuẫn nhau, và luật nào cho kết quả vô lý với học sinh thật.

- Nền trước khi rà: `npm run test:logic` **977/977**, `npm run test:sql` **153/153**, 0 lỗi.
- Bảo mật: bỏ qua (PG đã gác, §9b).
- Điều PG đã chốt có lý do ghi trong tài liệu **không** tính là lỗi. Chỗ nào điều chốt cho
  kết quả vô lý mà tài liệu chưa lường thì ghi **"đề xuất xem lại"**.

## Cập nhật 25/11 (chiều) — PG: "ok theo khuyến nghị"

Đã sửa theo khuyến nghị: **N1 · N2 · N3 · N4 · V1 · V3 · V4 · V5 · V6 · V7 · V8 · V9 · V10 · V11 · V12 · L1 · L2 · L4 · L5 ·
L7 · L8 · L9 · L10** (L11 hết theo V7). Tóm tắt luật mới: `BAT-DAU-TAI-DAY.md` mục **6a-luật-25-11**.

Hai chỗ chọn giữa hai phương án:
- **V7** — chọn "ngày rảnh cũng chịu ngưỡng 15/20 từ" thay vì "ngày xong bài dưới ngưỡng vẫn giữ chuỗi": phương án sau để em
  3 từ có chuỗi 100 ngày bằng 3 câu/ngày, đúng thứ PG chốt ngưỡng để chặn (02/09).
- **N1** — chọn "không cho ⚡ từ chưa học" (đơn giản, không phải đoán dòng nào là "chưa trả lời").

**Chưa làm:** V2 (cần cột mới + file SQL V24), L3 (cần cột mới hoặc thêm lượt đọc mỗi câu), L6 (cần PG chốt cách chia trần
tổng giữa ba mục và nhóm A). L4: mặc định đã là 70/30 nhưng kho thật có thể đang lưu 60/40 — vào Cài đặt bấm "↺ Về mặc định" rồi Lưu.

## Bảng tóm tắt

| # | Mức | Luật | Chuyện gì xảy ra với học sinh | Cần PG quyết? |
|---|---|---|---|---|
| N1 | **Nặng** · đề xuất xem lại | ⚡ Ưu tiên · hạn nộp · 6a-3bis | Em bấm ⚡ lên từng từ **chưa học** của bộ có hạn → bộ hiện **đã học xong đúng hạn**, không trả lời câu nào | **Có** |
| N2 | **Nặng** · đề xuất xem lại | 4.5r trần 50 · xếp yếu nhất trước | Em nợ nhiều: một từ bậc 4 quá hạn **chờ 30 ngày vẫn không vào buổi ôn** — tài liệu hứa "càng để lâu càng chắc suất" | **Có** |
| N3 | **Nặng** · đề xuất xem lại | §7 lượt đầu ngày · bài tập trong bộ | Em chăm luyện bộ cũ mỗi tuần: từ bậc 4 **kẹt bậc 4 mãi**, bậc 5 **không bao giờ tới kiểm tra cuối** | **Có** |
| N4 | **Nặng** | 4.5r3 tự cho nghỉ 28 ngày | Em bấm **"Học lại"** từ bị máy cho nghỉ → từ **biến khỏi bài ôn ngay**, và bị cho nghỉ lại ở lần thầy/cô mở trang sau | Không |
| V1 | Vừa | §4b-4 ngày có học (đường ngày rảnh) | Ngày rảnh, em làm **5 câu** → Tổng quan/báo cáo tuần ghi **"không học"**; làm **0 câu** thì ghi **"có học"**. Trang em ghi "có học" cả hai | Không |
| V2 | Vừa | 4.5t từ mới = bậc 0 → 1 | Từ thầy/cô "➕ Giao thêm từ" em học trong bài tập: tải lại trang thành **"đã học 46 từ mới"**, hộp nhắc chặn ở cửa vào bài tập (đang học thì đếm 0) | **Có** |
| V3 | Vừa | §4b-5 đã thuộc = bậc 5 | Tiến độ bên quản trị ghi **"60/40 từ đã thuộc"** (tử lớn hơn mẫu) | Không |
| V4 | Vừa | "từ đang học" | **Bốn định nghĩa** khác nhau; từ máy đẩy (em chưa trả lời câu nào) vẫn tính "đang học" cho ngưỡng chuỗi 15/20 | **Có** |
| V5 | Vừa | §4b-5 / 4.5 nhãn trang em | Trang em dùng chữ **"Đã thuộc"** cho 3 thứ khác nhau (mức nhớ ≥75% · nút xin nghỉ · huy hiệu game bậc 5) | **Có** |
| V6 | Vừa | 4.5 · §4b-2 thẻ +5% | Cùng em, cùng bộ: ô Tiến độ đếm "Nhớ tốt" **có** cộng 5% thẻ, thẻ bộ/chi tiết bộ **không** → hai con số | Không |
| V7 | Vừa · đề xuất xem lại | §4b-3 chuỗi + ngưỡng 15/20 + ngày rảnh | Em mới (dưới 15 từ): **ngày rảnh được cộng chuỗi, ngày ôn xong hết bài lại đứt chuỗi** | **Có** |
| V8 | Vừa (đọc code) | 6b dấu `flow` · qua nửa đêm | Em bắt đầu ôn 23:50, xong 00:05 → **mất chuỗi hôm qua**, hôm nay cũng không được dấu | **Có** |
| V9 | Vừa | 4.5r3 · 6a-3 chờ duyệt | Từ đang **chờ duyệt** + máy đẩy quá 28 ngày: máy rút khỏi bài ôn nhưng không cho nghỉ → **lơ lửng**, bộ mãi "chưa xong" | Không |
| V10 | Vừa | 4.5o "quản trị không tự tính lại luật" | Bảng Tồn đọng bên quản trị đếm **khác** trang em: bỏ sót từ máy đẩy 1–2 ngày trước (thử: tính 1/3 từ) | Không |
| V11 | Vừa | §9a game · "thưởng đều đặn hơn làm nhiều" | Bỏ phần ôn bắt buộc, làm 25 câu dễ ở bộ đã thuộc → **250 XP**, gần bằng em làm đủ (315 XP) | **Có** |
| V12 | Vừa | §9a game · §4b-4 | Game đếm "ngày có học" **2 đường**, trang em **3 đường** → huy hiệu "Bước đầu" lệch | Không |
| L1 | Nhẹ | Cài đặt "Số ngày-đúng để Đã thuộc (4)" | Ô này gần như **không làm gì**; lời giải thích nói sai tác dụng | **Có** |
| L2 | Nhẹ | Cài đặt "Số lượt/ngày (3)" | Không áp cho buổi ôn (cứng 3 lượt); lời giải thích nhắc dạng bài đã bỏ | Không |
| L3 | Nhẹ · đề xuất | hệ số 0.7 / ngưỡng 2 | "Hay quên" là **vĩnh viễn**: sai 2 lần năm ngoái, mãi ôn dày hơn | **Có** |
| L4 | Nhẹ · đề xuất | trọng số 60/40 · mốc 75% | Học **4 ngày** (bậc 3) đã hiện "Đã thuộc"; bậc 5 sai 6/10 lần cũng 76% | **Có** |
| L5 | Nhẹ · đề xuất | 6a-3quaterdecies kiểm tra cuối bậc 5 | Kiểm tra cuối có thể là câu **trắc nghiệm 4 lựa chọn** — đoán trúng là từ nghỉ vĩnh viễn | **Có** |
| L6 | Nhẹ · đề xuất | trần 50 **mỗi mục** | Em nợ nhiều có thể nhận **150 từ một ngày** (3 mục × 50) | **Có** |
| L7 | Nhẹ | Đổi tham số giữa chừng | Đổi khoảng ôn không áp cho từ đang hẹn; đổi trọng số làm số "Đã thuộc" cả trường nhảy ngay | Không · ✅ **đã làm 15/12/2026** |
| L8 | Nhẹ | Tài liệu tự mâu thuẫn | 7 chỗ tài liệu/chú thích nói khác code (kể cả §4b-4) | **Có** (§4b-4) · ✅ **đã làm 15/12/2026** (PG duyệt) |
| L9 | Nhẹ | Lời hướng dẫn cho em | "Ngày có học = từ 10 câu" — thiếu 2 đường kia và ngưỡng 15/20 từ | Không |
| L10 | Nhẹ | game huy hiệu "Tay chắc" | Cày được bằng 20 câu trắc nghiệm ở bộ đã thuộc | Không |
| L11 | Nhẹ | game huy hiệu chuỗi | "Một tuần liền" đạt được bằng 7 ngày rảnh không làm câu nào (hệ quả V7) | Không |

**Tổng: 4 Nặng · 12 Vừa · 11 Nhẹ.**

**Đã soi và ĐÚNG luật:** chấm gõ hai luật (§4b-1, `checkTyped`) · flashcard +5% một lần, không đụng lịch (§4b-2) · chuỗi dùng
`duChoChuoi` qua `xongFlowBatBuoc`, soi cả 3 mục kể cả khi em chọn làm "hôm nay" trước (§4b-3, 6a-3septendetricies) · mở dạng bài
theo mức thuộc 4.5b (chỉ bài ôn, Nghe-viết không vào) · tụt tạm/leo lại từng bậc 4.5p (`recover_stage` chỉ ghi lần tụt đầu) ·
hai nhóm A/B 4.5r · ép bậc 1 đọc cờ 4.5r2 · em không có nút tự dời lịch 4.5s · bỏ qua = sai, không biến chưa học thành đã học,
không chiếm suất đầu ngày (6a-3bis) · kiểm tra cuối bậc 5 đòi "đã tới hạn", chặn ở cả hai đường lọc · hàm máy chủ V18 chỉ ghi
bậc khi đúng là lượt đầu ngày, dấu bậc 5 không bị đè · hai tab cùng lúc (chỉ mục chống trùng) · game không ghi lịch ôn, bỏ qua
luôn 0 XP, "đã thuộc" của game dùng `demNhomTu`.

---

## Cách tái hiện (chung)

Kịch bản tạm ở scratchpad, **không commit**. Nạp nguyên `common.js` + `engine3.js` + `game-rules.js` vào jsdom (giống
`kiem-thu/mo-phong-game.js`), kho giả trong bộ nhớ, rồi gọi thẳng hàm thật của engine. Mẹo cần biết: hằng số `const` trong
file nạp không lên `window`, nên nối thêm `;window.__ev = s => eval(s);` vào cuối mã rồi gọi `w.__ev("chiaTuTheoTran(...)")`.
Mỗi mục dưới ghi đúng lời gọi và con số ra được.

---

## NẶNG

### N1. ⚡ Ưu tiên biến từ CHƯA HỌC thành "đã học xong" cho hạn nộp — *đề xuất xem lại*

- **Luật:** 6a-3bis "bỏ qua không bao giờ được biến một từ CHƯA HỌC thành ĐÃ HỌC"; điều kiện xong hạn nộp = `isWordDoneForDeadline`.
  PG chốt 02/09 cho ⚡: *"Từ CHƯA HỌC thì cho lên bậc 1 và coi như đã học"* — tài liệu chưa lường hệ quả với hạn nộp.
- **Chuyện của em:** bộ 30 từ hạn Chủ nhật. Em mở bộ, bấm ⚡ trên cả 30 từ (nút hiện cho mọi từ chưa học). Không trả lời câu nào.
  → bộ tính **đã học xong đúng hạn**, chuông thầy/cô báo "mọi em đều đã học hết từ — Đánh dấu xong". Bảng thầy/cô ghi 30 từ
  **"đang học"**. Lúc em làm những từ đó sau này, chúng **không tính vào mốc 45/60 từ mới** (đã ở bậc 1).
- **Tái hiện:** `uuTienOnTu('s1','n1', undefined)` trên kho rỗng → dòng ghi xuống `{stage:1, next_review_date: hôm nay}`
  (không cờ, không `last_result_date`). `isWordDoneForDeadline` = **true** · `nhomTuChoGiaoVien` = **dang_hoc**.
- **Chỗ:** `vocab-app/js/engine3.js:4900-4902` (đặt `stage = 1` cho từ mới) · nút hiện ở `vocab-app/hoc-sinh.html:1921`
  (`uuTienDuoc` không loại từ chưa học) và `hoc-sinh.html:2462`.
- **Gợi ý:** cách gọn nhất — không hiện ⚡ cho từ chưa học (em học nó bằng bài tập là vào lịch). Hoặc giữ nút nhưng
  `isWordDoneForDeadline` chỉ nhận khi đã có `last_result_date`… — **không nên**, vì đúng kiểu "đoán" đã làm hỏng "➕ Giao thêm
  từ" ở v89 (4.5r2). Cần PG chọn.

### N2. Trần 50: từ mạnh quá hạn có thể ĐÓI SUẤT mãi — *đề xuất xem lại*

- **Luật:** 4.5r — `xepHangOnTap` xếp **yếu nhất trước**, quá hạn lâu **chỉ để phân xử hoà**. Cùng mục đó (và chú thích
  `loadDueBuckets`) lại hứa phần vượt trần *"càng để lâu càng quá hạn nhiều, càng chắc suất vào buổi sau"*. Hai câu này
  không cùng đúng được: quá hạn lâu không bao giờ thắng được "yếu hơn".
- **Chuyện của em:** em nợ nhiều (tài liệu ghi em nặng nhất ~390 từ đến hạn). Mỗi ngày có ≥ 50 từ bậc 1–2 đến hạn (từ mới +
  từ sai hôm qua). Một từ bậc 4 đã quá hạn cứ nằm ở hàng chờ "⏳ chờ tới lượt" — **30 ngày thử liền vẫn không vào buổi nào**.
  Từ bậc 2 quá hạn 20 ngày cũng thua 50 từ bậc 1 mới đến hạn hôm nay.
- **Tái hiện:** mỗi ngày dựng 60 dòng bậc 1–2 hạn hôm nay + 1 dòng bậc 4 hạn `addDaysStr(-(3+ngày))`, gọi
  `chiaTuTheoTran(rows, todayStr())` → từ bậc 4 nằm trong `hoanLai` suốt 30/30 ngày.
- **Chỗ:** `engine3.js:4314-4318` (`xepHangOnTap`) · chú thích sai ở `engine3.js:4096-4100` và `engine3.js:4006-4009`.
- **Gợi ý:** cho tuổi chờ được tính điểm, ví dụ `doKhoOnTap(w) − Math.floor(w._ov / 7)` (cứ chờ thêm 7 ngày là "yếu" thêm một
  nấc), hoặc giữ 10/50 suất cho từ chờ lâu nhất. Cần PG chọn.

### N3. Luyện sớm trong bài tập: không lên bậc nhưng DỜI HẠN ra xa — *đề xuất xem lại*

- **Luật:** §7 "chỉ lượt đầu ngày đổi lịch ôn" — lượt đầu ngày ở **bài tập trong bộ** cũng đổi lịch (6a-4 ghi rõ là đúng
  thiết kế với từ **đang đến hạn**). Tài liệu chưa nói gì về từ **chưa tới hạn**.
- **Chuyện của em:** `applyFirstOfDay` đúng mà chưa tới hạn → bậc **giữ nguyên**, nhưng hạn mới = **hôm nay + khoảng của bậc
  đó**. Em được giao làm lại bộ cũ mỗi tuần (hoặc tự luyện "Nối từ"/"Chọn nghĩa"): từ bậc 4 (khoảng 14 ngày) cứ 7 ngày bị đẩy
  hạn ra thêm 14 ngày → **không bao giờ tới hạn, kẹt bậc 4 mãi** dù em đúng mọi lần. Từ bậc 5 thì không bao giờ tới ngày kiểm
  tra cuối → mãi nằm trong "từ đang học", mãi tính vào ngưỡng chuỗi.
- **Tái hiện:** `applyFirstOfDay(V3_DEFAULTS, {stage:4, next_review_date: addDaysStr(7)}, true)` → bậc 4, hạn = hôm nay + 14.
  Lặp 4 lần (mỗi lần cách 7 ngày) → bậc vẫn 4, hạn luôn bị đẩy xa thêm.
- **Chỗ:** `engine3.js:701` (chỉ lên bậc khi tới hạn) và `engine3.js:711` (luôn đặt lại hạn).
- **Gợi ý:** đúng mà **chưa tới hạn** thì giữ nguyên `next_review_date` (vẫn cộng `correct_days`, vẫn ghi `last_result_date`).
  Sai thì giữ như cũ (tụt, hẹn mai) — đó là tín hiệu thật. Cần PG chốt.

### N4. "Học lại" trên trang em vô tác dụng với từ bị máy cho nghỉ sau 28 ngày

- **Luật:** 4.5r3 — từ `auto_qua_han` quá 28 ngày thì engine rút khỏi bài ôn (`daQuaCu`), quản trị ghi `is_retired`.
  Khôi phục bên quản trị (`khoiPhucTuDaBo`) **đặt lại hạn về hôm nay** nên chạy đúng.
- **Chuyện của em:** em thấy từ "đã tắt", bấm **↩ Học lại** ở trang của em. `restoreWord` chỉ gỡ hai cờ nghỉ, **không** đặt
  lại hạn, **không** gỡ `auto_qua_han`. Hạn cũ vẫn là ~30 ngày trước → `daQuaCu` đúng ngay → từ **không vào bài ôn nào**. Lần
  sau thầy/cô mở trang quản trị, nó bị cho nghỉ **lại** và chuông báo "Đã cho nghỉ N từ". Em bấm bao nhiêu lần cũng thế.
- **Tái hiện:** `daQuaCu({_ov: 30, _srs: {stage: 1, auto_qua_han: true}})` → true; `restoreWord` ở
  `hoc-sinh.html:2126-2133` gọi `ensureSrs(wordId, { is_retired: false, self_retired: false })` (`hoc-sinh.html:2078-2085`).
- **Gợi ý:** cho `restoreWord` (và `restoreWordProgress`) làm như `khoiPhucTuDaBo`: thêm `next_review_date: todayStr()`.

---

## VỪA

### V1. "Ngày có học" — đường ngày rảnh tính hai kiểu

- **Luật:** `laNgayCoHoc(soCau, datChuoi, ngayRanhDuTu)` — bản 4, 02/09: ngày rảnh + ≥ 20 từ đang học là có học.
- **Chuyện của em:** em 25 từ đang học, hôm nay rảnh (không từ nào đến hạn), em vẫn vào làm **5 câu** bài tập.
  Trang em + báo cáo in: **có học**. Tổng quan ("✅ Đã học hôm nay") + báo cáo tuần + ô "Em có học" của lớp: **không học**.
  Cũng em đó mà **không làm câu nào** thì cả hai bên ghi **có học** — làm thêm lại bị trừ.
- **Tái hiện:** `laNgayCoHoc(5, false, true)` = true · `laNgayCoHoc(5, false, true && !5)` = **false** · `laNgayCoHoc(0, false, true && !0)` = true.
- **Chỗ:** có thêm `&& !cau`: `admin.html:1198`, `admin.html:6816`, `engine3.js:6036-6038`. Không có: `engine3.js:6200-6201`
  (`chartKpis`, trang em), `admin.html:7652` (báo cáo in).
- **Gợi ý:** bỏ `&& !cau` / `&& !(ng[d] > 0)` ở ba chỗ đầu.

### V2. "Từ mới trong tuần" lúc mở trang ≠ lúc đang học

- **Luật:** 4.5t — chỉ tính từ đi **từ bậc 0 lên bậc 1**; bảng ở 4.5t ghi rõ "Thầy/cô ➕ Giao thêm từ (bậc 1), em học → ❌ không".
  Có hai chỗ đếm, phải khớp: `recordAttempt` (giữa buổi) và `demTuMoiTuanNay` (lúc mở trang).
- **Chuyện của em:** thầy/cô giao thêm 46 từ (dòng bậc 1). Em học chúng ở **bài tập trong bộ**. Đang học: đếm **0** từ mới
  (đúng). Tải lại trang: **46** — vì `demTuMoiTuanNay` chỉ loại lượt nằm trong buổi **ôn tập**, không biết dòng bậc 1 có sẵn.
  Từ đó mỗi lần vào bài tập là hộp *"Tuần này em đã học 46 từ mới rồi"* hỏi chặn (`hoc-sinh.html:3021`). Cùng chuyện với từ em ⚡ (N1).
- **Tái hiện:** kho giả 46 dòng `srs_states` bậc 1 + 46 lượt đầu ngày tuần này thuộc phiên `exercise` → `demTuMoiTuanNay('s1')` = **46**.
- **Chỗ:** `engine3.js:4822-4870` so với `engine3.js:2185`.
- **Gợi ý:** kho không lưu "bậc lúc trước khi trả lời", nên lúc mở trang không suy lại được. Cách chắc: `recordAttempt` đã biết
  `chuaVaoBac1` — ghi kèm một cờ vào dòng `question_attempts` (cần cột mới + sửa hàm V18), rồi `demTuMoiTuanNay` đếm cờ đó.
  Cần PG đồng ý thêm cột.

### V3. "X/Y từ đã thuộc" bên quản trị có thể ra tử > mẫu

- **Luật:** §4b-5 — thầy/cô chỉ công nhận bậc 5 (`NHOM_TU.DA_THUOC`, bốn nhóm loại trừ nhau).
- **Chuyện của em:** em có 60 từ đã qua kiểm tra cuối bậc 5 và 40 từ bậc 1–4. Tiến độ ghi **"60/40 từ đã thuộc"**: tử đếm mọi
  bậc 5 (kể cả đã xong hẳn), mẫu là `laTuDangHoc` — **bỏ** từ đã xong hẳn. Kho tháng 8 có 0 từ xong hẳn nên chưa ai thấy; từ nay
  số này sẽ lớn dần. Bảng Lớp & HS lại dùng mẫu khác nữa (`stage > 0`: gồm cả từ máy đẩy chưa trả lời và từ đã xong hẳn).
- **Tái hiện:** 60 dòng `{stage:5, hoan_tat_bac_5:"2026-10-01"}` + 40 dòng bậc 1–4 → `nhomTuChoGiaoVien` ra 60 da_thuoc,
  `laTuDangHoc` ra 40.
- **Chỗ:** `admin.html:6608` + `6617` → `6671-6672`, `6712-6713` · Lớp & HS: `admin.html:2823` + `2948`.
- **Gợi ý:** mẫu = `da_thuoc + dang_hoc` của `demNhomTu` ở cả hai bảng.

### V4. "Từ đang học" có bốn định nghĩa

| Chỗ | Định nghĩa | Từ máy đẩy (chưa trả lời) | Từ đã xong hẳn bậc 5 |
|---|---|---|---|
| `laTuDangHoc` (`engine3.js:635`) — ngưỡng chuỗi 15/20, đường "ngày rảnh ≥ 20 từ", ô trang em, Tiến độ quản trị | bậc ≥ 1, chưa nghỉ, chưa xong hẳn | **tính** | không |
| `nhomTuChoGiaoVien` DANG_HOC (`engine3.js:808`) — mọi thống kê thầy/cô | bậc 1–4 | **không** | không (vào "đã thuộc") |
| Lớp & HS (`admin.html:2823`) | `stage > 0` | **tính** | **tính** |
| Tài liệu 4.5q | `stage > 0 && < 5 && !is_retired` | — | — |

- **Chuyện của em:** em mới vào lớp, bỏ không làm bộ đầu tiên (25 từ). Bộ quá hạn → máy đẩy 25 từ lên bậc 1. Em chưa trả lời
  câu nào nhưng đã có **25 "từ đang học"** → qua ngưỡng 20 → ngày rảnh tính "có học". Thầy/cô nhìn cùng em đó thấy **0 đang học**.
- **Gợi ý:** `laTuDangHoc` loại thêm `auto_qua_han` (đúng tinh thần 4.5r2 "đó là lịch sử học giả"). Bảng Lớp & HS đổi sang
  `laTuDangHoc`. Sửa 4.5q. Cần PG xác nhận từ máy đẩy không tính "đang học".

### V5. Trang em: chữ "Đã thuộc" mang ba nghĩa

- **Luật:** 4.5 — nhãn mềm ở trang em là *"Nhớ tốt"*; "đã thuộc" thật là bậc 5.
- **Thực tế:** chỉ **một** chỗ dùng "Nhớ tốt" (dòng từ ở Tiến độ, `hoc-sinh.html:2426`). Còn lại:
  ô **"Từ đã thuộc"** (`hoc-sinh.html:2326`), chip lọc **"Đã thuộc"** (`139`), thẻ bộ "Z đã thuộc" (`525`, `1757`),
  nhãn bậc `stageLabel` trả **"Đã thuộc"** khi ≥ 75% (`engine3.js:1110`) — đều là mức nhớ ≥ 75%. Nút **"Đã thuộc"** (`1935`)
  lại là **xin nghỉ từ**. Game nháp có huy hiệu **"50 từ đã thuộc"** = 50 từ **bậc 5** (`game-rules.js:54`).
- **Chuyện của em:** ô ghi "80 từ đã thuộc", huy hiệu "50 từ đã thuộc" vẫn khoá. Em hỏi thầy/cô vì sao — không ai trả lời gọn được.
- **Gợi ý:** đổi mọi chữ hiển thị mức ≥ 75% trên trang em thành "Nhớ tốt"; huy hiệu game đổi tên ("50 từ thuộc hẳn"). Cần PG chọn chữ.

### V6. Đếm "Nhớ tốt" có/không cộng 5% thẻ — hai con số

- Ô Tiến độ trang em đếm `looksMastered(r._pct)` với `_pct` **có** cộng thẻ (`engine3.js:5609`, `hoc-sinh.html:2314`).
  Thẻ bộ và chi tiết bộ cố ý **không** cộng (`engine3.js:5477`, `hoc-sinh.html:1744`).
- **Ví dụ:** từ bậc 4, 6/10 lần đúng gần đây: 72% không thẻ, **77%** có thẻ → Tiến độ đếm là "đã thuộc", thẻ bộ không đếm.
- **Gợi ý:** chọn một — đơn giản nhất là ô Tiến độ cũng truyền `false` như hai chỗ kia.

### V7. Chuỗi: ngày rảnh được cộng, ngày làm xong bài lại không — *đề xuất xem lại*

- **Luật:** §4b-3 + 6a-3undevicesimo: dấu `flow` chỉ ghi khi đủ ngưỡng từ đang học (ngày 2–7: 15, từ ngày 8: 20). Dấu ngày
  rảnh (`visit`) **không** có ngưỡng (`hoc-sinh.html:1366`), và `datChuoi = flow || ranh` cộng +1 cho cả hai.
- **Chuyện của em:** ngày 1 em học 10 từ. Ngày 2 cả 10 từ đến hạn, em ôn xong hết → **10 < 15, không có dấu → đứt chuỗi**.
  Ngày 3 rảnh, em mở web không làm gì → **+1 chuỗi**. Em ít từ mà ngày nào cũng mở web thì chuỗi dài nhờ những ngày không làm gì;
  đúng thứ ngưỡng sinh ra để chặn ("một em chỉ có 3 từ không gây được chuỗi 100 ngày").
- **Gợi ý:** ngày em **xong phần ôn** mà chưa đủ ngưỡng thì ít nhất cũng **giữ** chuỗi như ngày rảnh; hoặc ngày rảnh cũng chịu
  cùng ngưỡng. Cần PG chọn.

### V8. Học vắt qua nửa đêm — mất dấu ngày học (đọc code, chưa chạy giao diện)

- **Luật:** 6b — dấu `flow` ghi theo `todayStr()` lúc kết thúc; `ghiDauXongFlow` dựng lại tình trạng bằng
  `reviewBucketStatus` của **ngày hiện tại**.
- **Chuyện của em:** em bắt đầu buổi ôn 23:50, làm xong 00:05. Lúc đó "hôm nay" đã là ngày mới: buổi vừa xong mang ngày hôm qua
  nên `status.done` của ngày mới rỗng → không ghi dấu. Hôm qua cũng không có dấu, và "tự vá khi mở lại" chỉ vá **hôm nay** →
  **chuỗi hôm qua đứt**. Các câu sau 0h còn được tính là lượt đầu ngày của ngày mới (đổi lịch ôn ngày mới).
- **Chỗ:** `hoc-sinh.html:752-797`, `engine3.js:5250-5256`, `engine3.js:4400-4410`.
- **Gợi ý:** ghi dấu theo `session_date` của buổi vừa xong chứ không theo giờ lúc bấm câu cuối. Cần PG chốt "buổi tính cho ngày nào".

### V9. Từ chờ duyệt + máy đẩy quá 28 ngày: lơ lửng

- **Luật:** 6a-3 — đang chờ duyệt thì **vẫn phải học**, vẫn vào Ôn hôm nay. 4.5r3 — chỉ thầy/cô cho nghỉ.
- **Chuyện của em:** em bấm "Đã thuộc" (xin nghỉ) một từ chưa học; bộ quá hạn → máy đẩy nó lên bậc 1. 28 ngày sau `daQuaCu`
  rút nó khỏi bài ôn (không xét chờ duyệt), còn quản trị **bỏ qua** từ chờ duyệt khi tự cho nghỉ (`admin.html:1651`). Kết quả:
  em không học được, thầy/cô không thấy nó bị rút, bộ có hạn mãi tính "chưa xong".
- **Tái hiện:** `daQuaCu({_ov: 30, _srs: {stage:1, auto_qua_han:true, self_retired:true, is_retired:true}})` = **true**.
- **Chỗ:** `engine3.js:4339`.
- **Gợi ý:** `daQuaCu` thêm `&& !laChoDuyet(w._srs)`.

### V10. Bảng Tồn đọng bên quản trị đếm khác trang em

- **Luật:** 4.5o — quản trị gọi `chiaTuTheoTran`, "hai nơi tính riêng thì sớm muộn cũng lệch".
- **Lệch ba chỗ:** (a) trang em đưa mọi từ của bộ quá hạn vào "Ôn hôm nay" (`_quaHanBoGiao`), còn `chiaTuTheoTran` chỉ lấy
  `_ov === 0 || _ov >= 3` → bỏ từ máy đẩy 1–2 ngày trước; (b) chỉ ước lượng mục "hôm nay", không tính trần của hai mục quá hạn;
  (c) từ của bộ quá hạn mà em chưa mở web (chưa có dòng srs) không có mặt.
- **Tái hiện:** ba dòng `auto_qua_han` hạn hôm nay / hôm qua / hôm kia → `chiaTuTheoTran(...).tong` = **1** (trang em: 3).
- **Chỗ:** `engine3.js:4396`.
- **Gợi ý:** điều kiện `homNay` thêm `|| s._ngayQuaHanBo != null` cho từ chưa học xong (`!isWordDoneForDeadline`).

### V11. Game nháp: XP câu chiếm 79% — cày được mà bỏ bài bắt buộc

- **Luật:** đầu `LUAT` ghi *"thưởng ĐỀU ĐẶN và ĐÚNG hơn là làm NHIỀU… phần thưởng lớn nằm ở xong ôn hôm nay và chuỗi"*.
- **Số thật của bảng luật:** tối đa một ngày = 250 (câu) + 30 (xong ôn) + 35 (chuỗi ≥ 7) = **315**. Phần "đều đặn" chỉ **65**.
  Em bỏ phần ôn bắt buộc, vào một bộ công khai mình đã thuộc, làm 25 câu **"Chọn nghĩa"** hoặc 5 câu **"Nối từ"** (mỗi câu 5 từ,
  mỗi từ là một "lượt đầu ngày") → **250 XP** trong vài phút, ≈ 79% em ngoan. Học 25 từ mới/ngày qua bài tập cũng ăn đủ 250 —
  game thưởng đúng thứ mốc 45/60 từ mới đang khuyên đừng làm. Lượt đầu ngày ở bài tập còn đẩy lịch ôn (N3).
- **Chỗ:** `game-rules.js:26-40`, `tinhXP` `game-rules.js:60-70`.
- **Gợi ý (để PG chỉnh số):** chỉ tính `dungLuotDau` cho câu nằm trong buổi ôn (`daily_review`), hoặc hạ trần câu (~100) và nâng
  `thuongXongOnHomNay` (~100). Chạy lại `mo-phong-game.js` trên bản sao lưu để xem hậu quả.

### V12. Game nháp đếm "ngày có học" thiếu đường ngày rảnh

- `game-du-lieu.js:33` gọi `laNgayCoHoc(byDay[d], flow.has(d))` — 2 tham số → mất đường 3 (ngày rảnh + ≥ 20 từ). Trang em dùng
  đủ 3 đường (`engine3.js:6200`). Mô tả huy hiệu "Bước đầu" ghi *"Có 1 ngày học (từ 10 câu)"* — sai cả với đường 2 (xong ôn).
- **Gợi ý:** truyền thêm đường ngày rảnh như `chartKpis`, sửa mô tả huy hiệu.

---

## NHẸ

### L1. Ô "Số ngày-đúng để Đã thuộc (4)" gần như không làm gì

`mastery_min_correct_days` chỉ còn dùng ở `isMastered` → chặn thanh % ở 99 thay vì 100 (`engine3.js:727`, `924`). Thầy/cô đếm
bậc 5 **không** xét số ngày đúng (`engine3.js:809`); trang em dùng 75%. Mà lên được bậc 5 thì đã có ≥ 5 ngày đúng (trừ dòng
"Giao thêm từ"/⚡ bắt đầu từ bậc 1 → đúng 4). Lời giải thích ở Cài đặt (`admin.html:538`) nói *"số đã thuộc trên báo cáo sẽ giảm"*
— **sai**. Đề xuất: bỏ ô, hoặc nối nó vào kiểm tra cuối bậc 5. Cần PG.

### L2. Ô "Số lượt bài tập / bộ / ngày (3)"

Chỉ áp cho dạng bài dùng kho câu ở bài tập; buổi ôn dùng hằng số `REVIEW_MAX_ROUNDS = 3` (`engine3.js:4475`) — PG đổi ô này
không thấy buổi ôn đổi. Lời giải thích (`admin.html:534`) còn nhắc dạng "Đồng nghĩa theo câu" đã bỏ từ 29/07. Sửa chữ cho đúng.

### L3. "Hay quên" là vĩnh viễn — *đề xuất*

`lapses` chỉ tăng, không bao giờ giảm; đủ 2 lần là mọi khoảng ôn ×0.7 **mãi mãi** (`engine3.js:664`). Bỏ qua cũng cộng `lapses`.
Mặc định đã có sẵn `lapse_window_days: 30` và `lapse_penalty: 5` (`engine3.js:21`) nhưng **không chỗ nào dùng**. Đề xuất: chỉ
đếm lần quên trong 30 ngày gần nhất (đếm từ `question_attempts` lượt đầu ngày sai) — đúng ý tham số sẵn có. Cần PG.

### L4. Trọng số 60/40 + mốc 75%: "Đã thuộc" sau 4 ngày — *đề xuất*

Tính bằng `memoryPercentV3`: bậc 1 đúng 1 lần = 52% · bậc 2 đúng hết = 64% (69% có thẻ) · **bậc 3 đúng hết = 76%** → em thấy
"Đã thuộc" sau ngày 0 → 1 → 4. Bậc 5 sai 6/10 lần gần đây cũng 76%. Với học sinh IELTS, nhớ qua mốc 3 ngày chưa phải thuộc.
Gợi ý: 70/30 → bậc 3 đúng hết = 72% (chưa khen), bậc 4 = 86%; hoặc giữ 60/40 và nâng mốc khen lên 80. 4.5 đã chốt mốc mềm để
động viên — chỉ đề nghị PG cân lại con số. Cần PG.

### L5. Kiểm tra cuối bậc 5 có thể là câu trắc nghiệm — *đề xuất*

Buổi ôn cho từ bậc 5 thường chỉ **1 câu**, bốc ngẫu nhiên trong các dạng đã mở (`engine3.js:3959-3967`) — tức ≥ 3/6 khả năng là
trắc nghiệm 4 lựa chọn. Đoán trúng (25%) là `hoan_tat_bac_5` vĩnh viễn, không bao giờ ôn lại. Khoảng 1-3-7-14-30 rồi nghỉ hẳn sau
~55 ngày cũng ngắn với từ vựng thi IELTS. Gợi ý: lần kiểm tra cuối ưu tiên dạng tự gõ (có câu là dùng), hoặc thêm một mốc
60 ngày trước khi nghỉ hẳn. Cần PG.

### L6. Trần 50 **mỗi mục** → tối đa 150 từ/ngày — *đề xuất*

Ba mục × 50 từ, từ khó 2 câu → em nợ nhiều có thể phải làm ~180–300 câu để "xong phần bắt buộc" và giữ chuỗi. Gợi ý: thêm trần
tổng (ví dụ 80 từ/ngày cho cả ba mục), phần vượt vào hàng chờ như hiện nay. Cần PG.

### L7. Đổi tham số Cài đặt giữa chừng — ✅ ĐÃ LÀM 15/12/2026

Đổi khoảng ôn: từ đang có ngày hẹn giữ nguyên ngày cũ, chỉ lần hẹn sau theo số mới (không lỗi, nhưng nên ghi vào lời giải thích).
Đổi trọng số: mức nhớ tính lại ngay khi đọc, nên số "Đã thuộc/Nhớ tốt" của cả trường nhảy cùng lúc, và có thể **mở/đóng dạng tự
gõ** (4.5b dùng mức nhớ) cho hàng loạt từ. Nên ghi một dòng cảnh báo cạnh nút Lưu.

**Đã làm:** `admin.html` — dòng nhắc dịu (`#cfg-canh-bao`) cạnh nút Lưu, chỉ hiện khi thầy đã đổi ô khoảng ôn / hai ô trọng số mà
chưa lưu (so với giá trị đang lưu); hết khi lưu hoặc gõ lại số cũ. Phép thử "rà soát L7" cuối `kiem-thu.js`.

### L8. Tài liệu / chú thích tự mâu thuẫn — ✅ ĐÃ LÀM 15/12/2026 (theo code hiện hành)

| Chỗ | Nói | Code / chỗ khác nói |
|---|---|---|
| §4b-4 (nguồn "duy nhất đúng") | "Có học" = từ 10 câu | `laNgayCoHoc` có **3 đường** từ 02/09 (bản 4). Theo chính §4b thì code đang "sai" — **PG cần xác nhận bản 4 rồi sửa §4b** |
| 6a-3unvicies | ngày rảnh KHÔNG phải ngày có học | bản 4 (6a-3undevicesimo): ngày rảnh + ≥ 20 từ **là** có học |
| 6a-3quaterdecies, cuối mục | "ngưỡng đã thuộc GIỮ NGUYÊN… trang thầy/cô dùng ngưỡng mềm 75%" | §4b-5, 4.5: thầy/cô = bậc 5 (phép thử ở `kiem-thu.js:15799` không bắt được câu này) |
| §7 | "Ba mức ôn: quá hạn ≥ 2 ngày (đỏ)…" | mục đỏ = đúng 2 ngày; ≥ 3 ngày gộp vào "Ôn hôm nay" |
| 4.5q | đang học = `stage>0 && <5 && !is_retired` | `laTuDangHoc` (V4) |
| 4.5r2 | nhãn "⏳ chưa học" | `stageLabel` ghi "⏳ nợ từ bộ trễ hạn" (`engine3.js:1108`) |
| Chú thích `engine3.js:4006-4009`, `4096-4100`; `admin.html:2824-2827` | "nâng giới hạn lên 100 từ", "ưu tiên từ ⭐", "xếp theo số ngày quá hạn giảm dần", "ngưỡng mềm giống trang em" | đều đã đổi |

**Rà lại từng dòng 15/12/2026** (code đúng, không đổi luật):

| Chỗ | Kết quả |
|---|---|
| §4b-4 | đã khớp code từ trước (3 đường, mốc 10 câu không tính Bỏ qua) — bỏ qua |
| 6a-3unvicies | **sửa:** thêm khung đầu mục "đã bị bản 4 thay một phần — theo code hiện hành: ngày rảnh + ≥ 20 từ là có học" |
| 6a-3quaterdecies | đã sửa từ trước (trỏ §4b-5) — bỏ qua |
| §7 "Ba mức ôn" | đã khớp (đỏ = đúng 2 ngày) — bỏ qua |
| 4.5q, 4.5r2 | đã khớp `laTuDangHoc` / `stageLabel` — bỏ qua |
| Chú thích `engine3.js` "nâng lên 100 từ", "⭐" | đã sửa từ trước; còn sót `engine3.js` (chia lô "tới 100 từ" → 80, `TRAN_CHUNG_NGAY`) — **sửa** |
| Chú thích `hoc-sinh.html` "xếp theo số ngày quá hạn giảm dần" | **sửa** theo `xepHangOnTap` (đã cố định → yếu nhất → quá hạn lâu hơn) |
| Chú thích `admin.html` "ngưỡng mềm giống trang em" (3 chỗ: bảng Lớp & HS, nạp dữ liệu, Tiến độ) | **sửa** — "đã thuộc" của thầy/cô là bậc 5 (§4b-5); lượt đầu ngày chỉ để tính "Mức thuộc TB" |

### L9. Lời hướng dẫn cho em nói thiếu

`hoc-sinh.html:2140`: *"Ngày có học = từ 10 câu trở lên… Chuỗi ngày học: phải làm xong phần ôn bắt buộc"* — thiếu hai đường kia
và ngưỡng 15/20 từ. Em mới làm xong bài mà không có chuỗi (V7) sẽ không hiểu vì sao.

### L10. Huy hiệu "Tay chắc" cày được

≥ 90% đúng trên ≥ 20 câu lượt đầu — làm 20 câu trắc nghiệm ở một bộ đã thuộc là đạt (`game-rules.js:52-53`). Gợi ý: chỉ tính câu
trong buổi ôn, như gợi ý V11.

### L11. Huy hiệu chuỗi đạt bằng ngày rảnh

"Một tuần liền" / "Một tháng liền" dùng `ngayChuoi` (gồm ngày rảnh). Em ít từ mở web 7 ngày không làm câu nào là đạt (hệ quả V7).

---

## Danh sách điều cần PG quyết

1. **N1** — ⚡ trên từ chưa học: bỏ nút, hay giữ "coi như đã học" (chấp nhận bộ có hạn "xong" mà không trả lời)?
2. **N2** — cho tuổi chờ được ưu tiên trong trần 50 (cách tính nào), hay giữ yếu-nhất-tuyệt-đối?
3. **N3** — đúng mà chưa tới hạn (bài tập trong bộ): có dời hạn ra xa không?
4. **V2** — đồng ý thêm một cột vào `question_attempts` để đếm "từ mới" cho khớp?
5. **V4** — từ máy đẩy (chưa trả lời câu nào) có tính "từ đang học" không?
6. **V5** — chữ trên trang em: "Nhớ tốt" cho mọi chỗ ≥ 75%? Tên huy hiệu bậc 5?
7. **V7** — ngày xong bài mà chưa đủ 15/20 từ: giữ chuỗi hay đứt? Ngày rảnh có chịu ngưỡng không?
8. **V8** — buổi ôn vắt qua nửa đêm tính cho ngày nào?
9. **V11** — cân lại XP game (chỉ tính câu trong buổi ôn? trần câu? thưởng xong ôn?).
10. **L1, L3, L4, L5, L6** — tham số: bỏ ô "số ngày-đúng"; "hay quên" có hết hạn sau 30 ngày; trọng số/mốc khen; kiểm tra cuối
    bậc 5 bằng dạng gõ hoặc thêm mốc 60 ngày; trần tổng mỗi ngày.
11. ~~**L8** — xác nhận luật "ngày có học" bản 4 (3 đường)~~ — PG duyệt, đã sửa 15/12/2026.
