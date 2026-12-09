# Rà soát R3 — CHẤM BÀI · PHIÊN HỌC · GHI DỮ LIỆU · SQL — 09/12/2026

Lời PG (nguyên văn, 09/12/2026): *"Rà soát lại thật kĩ một lần nữa xem luật, logic đã hợp lý hay chưa, có gì cần sửa có gì cần nâng cấp hay không"*

**Chỉ đọc — không sửa code web, không sửa SQL.** Bằng chứng chạy bằng code thật của trang em
(`hoc-sinh.html` + `engine3.js`, kho giả của `kiem-thu.js`, đồng hồ giả):

```
node kiem-thu/ra-soat-r3.js        # in kết quả mục A–J (không nằm trong npm test)
```

Nền trước khi rà: logic **995/995** · SQL **154/154** · mobile **255/255** · sao lưu **8/8** — 0 lỗi.

---

## Bảng tóm tắt (cho thầy PG)

| # | Loại · Mức | Chuyện gì xảy ra | Đề xuất |
|---|---|---|---|
| 1 | **[LỖI] Nặng** | Em trả lời **sai** → web **không hiện nghĩa** của phương án nào (0/4), dạng gõ sai cũng không hiện nghĩa. Xảy ra ở **mọi** câu sai, cả Ôn tập lẫn Bài tập. Luật §4.5g "giải nghĩa cả 4 phương án" đang không chạy. | Sửa: gắn nghĩa vào câu lúc dựng đề. Công nhỏ. |
| 2 | **[LỖI] Nặng** | Bài tập **trong bộ** (dạng điền từ): câu em đã làm đúng **một lần** thì **không bao giờ** được hỏi lại. 10 ngày sau mở lại: "Không còn bài cho dạng này", em được bảo "đã báo giáo viên" — nhưng chuông của thầy **không báo gì**. Trái luật 03/09 (quá 7 ngày là dùng lại). | Sửa 1 chỗ: dùng đúng mốc 7 ngày. Công nhỏ. |
| 3 | **[LUẬT] Nặng** | **Bấm "Bỏ qua" hết** buổi ôn (40 từ × 3 lượt = 120 câu, ước ~3–4 phút, **0 câu đúng**) vẫn được **"có học" + chuỗi**. Cái giá: cả 40 từ tụt bậc, mai ôn lại cả 40. Khớp số liệu thật (34 câu/2 phút, 36–50% đúng). | PG chọn A/B/C (xem chi tiết). Khuyên **B + mục 5**. |
| 4 | **[LUẬT] Vừa** | Mở bộ mới, bấm **Bỏ qua 10 lần** (10 giây) → ngày đó tính **"có học"**, dù không từ nào được học. | Bỏ qua không tính vào mốc 10 câu. Cần thêm 1 file SQL nhỏ. |
| 5 | **[NÂNG CẤP] Vừa** | Web **không biết** em bấm vội. Thầy không thấy ai đang đoán bừa. | Thầy thấy cờ "làm vội" theo buổi (giây/câu + % đúng); em nhận lời nhắc mềm. Công nhỏ–vừa. |
| 6 | **[LUẬT] Vừa** | Buổi ôn bắt đầu 23:50, **qua 0h em tải lại trang** (điện thoại hay tự tải lại) → buổi hôm qua bị đóng "bỏ dở", **mất chuỗi hôm qua**, nửa còn lại thành "Quá hạn 1 ngày". | Cho làm tiếp buổi của hôm qua trong vài giờ đầu sau 0h. Công vừa. |
| 7 | **[LUẬT] Vừa** | Em yếu được 2 câu/từ. Câu 1 **sai**, máy hiện đáp án, vài câu sau gặp lại từ đó **đúng** → từ **thoát lượt 2** (lượt "làm lại từ sai"). | "Còn sai" = có câu không đúng trong lượt vừa làm. Công nhỏ. |
| 8 | **[LUẬT] Nhẹ** | Nối từ: em nối nhầm **một lần** → **hai** từ bị ghi sai (từ em chọn và từ có nghĩa em bấm nhầm) → cả hai tụt bậc. | Chỉ tính sai cho từ em chọn trước. Công nhỏ. |
| 9 | **[LUẬT] Nhẹ** | Buổi ôn: câu thầy soạn (câu có ngữ cảnh) chỉ ra **1/3–1/2** số lần, ngang câu máy tự sinh. Chú thích trong code lại hứa "ưu tiên câu thầy soạn". | PG chọn: giữ xáo đều, hay ưu tiên câu thầy soạn. |
| 10 | **[LUẬT] Nhẹ** | Qua đêm: từ có 2 câu, câu 1 sai lúc 23:50, câu 2 đúng lúc 00:05 → lần sai **bị xoá hẳn** (lên lại bậc cũ, hẹn 8 ngày sau thay vì mai). | Hiếm; ghi nhận, chưa cần sửa. |
| 11 | **[LỖI] Nhẹ (tài liệu/phép thử)** | `KHO-THAT.md` §0 và §4 còn ghi "kho đang ở 18, V19 chưa chạy" — ngược với §8 (đã chạy tới V23). Phép thử của §4.5g tự dựng sẵn dữ liệu nên **không bắt được lỗi #1**. | Sửa chữ + viết lại phép thử theo luồng thật. |

**Tổng: 2 lỗi nặng · 1 luật nặng · 4 vừa · 4 nhẹ.**

**Đã soát và ĐÚNG luật (không cần làm gì):** chấm gõ đúng hai luật §4b-1 (từ gốc + chữ trong `**...**`, không đoán đuôi) ·
dạng gõ chấm cả nhóm đồng nghĩa, gợi ý đếm theo dạng câu cần (§4.5i) · Bỏ qua = sai với từ đã học, **không** biến từ chưa học
thành đã học, không chiếm suất "lượt đầu ngày" (mục C, D) · dạng bài mở dần theo bậc/mức nhớ, Nghe-viết không vào ôn (§4.5b) ·
lượt 2–3 chỉ từ sai/bỏ qua, tối đa 3 lượt · hàm ghi V18 chỉ đổi bậc ở lượt đầu ngày, chống ghi trùng bằng biên nhận (idem_key)
và ô câu (item_index) · rớt mạng tự gửi lại đúng 3 lần, chỉ khi có biên nhận · ghi hụt **có báo em** (nút "Lưu lại", nối từ báo
số từ chưa lưu, thẻ báo "chưa cộng 5%") · hai tab cùng lúc chỉ ra một phiên (V16) · flashcard +5% một lần, không đụng lịch ·
Đoán từ / game không ghi gì · `KHO_CAN_BAN = 23` khớp `phien_ban_ghi_luot()` của V23 · phiên qua đêm (PR #105): nếu **không**
tải lại trang thì dấu chuỗi ghi đúng cho ngày của buổi (mô phỏng 23:40, 7 ngày: dấu đủ mọi ngày).

---

## Chi tiết kỹ thuật

### 1. [LỖI] Nặng — Sai câu: không hiện nghĩa phương án nào (§4.5g)

- **Chuyện của em:** em chọn sai → 4 nút chỉ đổi màu xanh/đỏ, **không có dòng nghĩa nào**. Dạng gõ sai: chỉ thấy từ đúng, không thấy
  nghĩa. Em tỉ lệ đúng 36–50% thì **một nửa số câu** mất phần giải thích — đúng phần giúp em hiểu vì sao sai.
- **Gốc (hai tầng):**
  1. `traNghiaPhuongAn` và `xemDayDu` tra trong `curBundle.all || curBuckets.all` (`hoc-sinh.html:3525`, `:3549`).
     `curBundle` (từ `loadSetBundle`) **không có** trường `all` (`engine3.js:1198`), còn `curBuckets` bị `danhDauBucketsCu()`
     đặt về `null` **ngay sau khi lưu, trước khi tra nghĩa** (`hoc-sinh.html:3391`, `:3665`; thêm ở commit `dfb23d8`, 31/08).
     → kho tra luôn rỗng.
  2. Kể cả khi còn `curBuckets`, danh mục `all` của buổi ôn là bản **gọn, `word_senses: []`** (`engine3.js:3500-3502`), và phương án
     điền từ hay ở **dạng chia** ("attacked") trong khi hàm tra so **đúng nguyên từ gốc** → vẫn rỗng (mục A: 0/120 phương án).
- **Bằng chứng:** `node kiem-thu/ra-soat-r3.js` mục **A2** — mở buổi ôn bằng `layBuckets` + `startReviewBucket`, trả lời sai bằng
  `answer()` thật: `onTap_tracNghiem 0/4`, `onTap_tuGo 0 dòng nghĩa`, `baiTap_tracNghiem 0/4`, `baiTap_tuGo 0`.
  Phép thử cũ (`kiem-thu.js:5559-5566`) **tự dựng tay** `curBundle.all` đủ nghĩa nên luôn xanh.
- **Sửa (nhỏ):** lúc dựng câu (`buildChoiceItem`) đã biết từng phương án đến từ từ nào → ghi luôn `item.nghiaPA = [...]` (nghĩa của
  từ nguồn, kể cả phương án dạng chia); `xemDayDu` đọc nghĩa từ chính từ đang hỏi (đã nạp đủ) thay vì `curBuckets`. Không còn phụ
  thuộc vào biến bị xoá. Phương án nhiễu mượn từ danh mục gọn thì nạp nghĩa của đúng 3 từ đó (rẻ).
- **Phép thử đỏ sẽ viết:** theo luồng thật — `startReviewBucket` → `renderQuestion` → `answer(sai)` → đòi `4/4 .ch-nghia`; câu
  điền từ có `**attacked**` → phương án "attacked" có nghĩa; dạng gõ sai → có ≥ 1 `.sense-line`.

### 2. [LỖI] Nặng — Bài tập trong bộ: câu đúng một lần là "dùng hết" vĩnh viễn

- **Luật đã chốt (03/09):** câu em vừa làm đúng tạm nghỉ; quá `reuse_correct_after_days` (7 ngày) là dùng lại
  (`mocTaiDungCau`, `engine3.js:3843`). Chú thích ở `engine3.js:2448` còn ghi "cùng một luật với bài tập của em".
- **Code:** `loadSetBundle` gom **mọi** lượt đúng từ trước tới nay (`engine3.js:1190-1193`), `_availQ` loại hẳn (`engine3.js:1210`).
  Không có nhánh dùng lại. Buổi ôn thì có (`buildReviewItems`), bài tập trong bộ thì không.
- **Chuyện của em:** em chăm luyện bộ (số liệu thật: 233 câu/ngày trong bộ). Mỗi từ có 1–2 câu điền từ → làm đúng xong là dạng
  **"Điền từ"** (dạng sát IELTS nhất) của bộ đó **biến mất mãi mãi**. Em thấy "Không còn bài cho dạng này… nhắn giáo viên bổ sung
  câu", toast "đã báo giáo viên". Chuông thầy đếm theo mốc 7 ngày → **0 câu đã dùng** → **không báo gì**.
- **Bằng chứng:** mục **H** — 5 từ, làm đúng cả 5 ngày 29/11; ngày 09/12 mở lại: `KHÔNG CÒN CÂU NÀO (empty)`, `outOfQ` = cả 5 từ,
  `chuongThayDemDaDung_t1: 0`.
- **Sửa (nhỏ):** trong `loadSetBundle` chỉ tính lượt đúng **sau** `mocTaiDungCau(cfg)` vào `correctQ` (một điều kiện
  `a.answered_at > moc`). Nếu muốn giữ "câu mới trước, câu cũ sau" như buổi ôn thì thêm nhánh dùng lại sau nhánh câu mới.
- **Phép thử đỏ:** làm đúng cả bộ dạng `cloze_mc` ở ngày D−10 → hôm nay `startExerciseSession` phải ra phiên đủ 5 câu; ở D−3 thì
  vẫn `empty` (chưa qua mốc). Thêm: chuông và bài tập cho **cùng** kết luận "còn câu / hết câu".

### 3. [LUẬT] Nặng — Bấm bừa / Bỏ qua hết vẫn được "có học" và chuỗi

- **Luật đúng như chốt:** chuỗi tính theo **đủ lượt**, không cần đúng (§4b-3); Bỏ qua = sai (6a-3bis).
- **Bằng chứng mục C:** em 40 từ bậc 2–4 đến hạn, bấm Bỏ qua mọi câu: `lượt 1: 40 · lượt 2: 40 · lượt 3: 40` (120 lần bấm,
  0 câu đúng) → **dấu chuỗi ✔, chuỗi = 1, "có học" ✔**; 40/40 từ tụt bậc, 40 từ hẹn ngày mai.
  Mục E (bấm bừa trắc nghiệm, đúng 25%): trên 4.000 lượt, **21% từ lên bậc** nhờ đoán trúng (27% từ bậc 4 nhảy lên bậc 5),
  59% tụt bậc. (Kiểm tra cuối bậc 5 ưu tiên dạng gõ nên đoán không qua được — tốt.)
- **Với số liệu thật:** em 34 câu/2 phút, 11 Bỏ qua/61 câu, đúng 36–50% → web vẫn ghi "có học", vẫn cộng chuỗi, thầy nhìn
  bảng thấy xanh. Còn em thì tự làm dày bài ôn ngày mai (từ tụt bậc) → càng nản → càng bấm vội.
- **Phương án:**
  - **A — giữ:** chỉ làm mục 5 (cho thầy thấy). Đơn giản; chuỗi vẫn "dễ cày".
  - **B — lượt toàn Bỏ qua không tính "đủ lượt"** (khuyên): một lượt ôn mà ≥ 80% câu là Bỏ qua thì không tính vào `duChoChuoi`.
    Em vẫn được bỏ qua từng câu khó; chỉ chặn "bỏ qua cả buổi". Công nhỏ (một điều kiện trong `trangThaiMucOn`, đọc từ
    `reviewBucketStatus` vốn đã đọc lượt trả lời). Đánh đổi: thêm một luật phải giải thích cho em.
  - **C — chuỗi đòi ≥ X% đúng ở lượt cuối:** chặt nhất, chặn được cả bấm bừa trắc nghiệm, nhưng phạt oan em yếu thật (36–50%) —
    đúng nhóm cần động viên nhất. **Không khuyên.**

### 4. [LUẬT] Vừa — 10 lần Bỏ qua từ chưa học = "có học"

- **Bằng chứng mục D:** bộ mới, bấm Bỏ qua 10 câu → 10 dòng `skipped` được lưu, **0** dòng tiến độ (đúng 6a-3bis), nhưng
  `laNgayCoHoc(10, …) = true` (mốc `MOC_CAU_CO_HOC = 10`, `engine3.js:579`).
- **Gốc:** cả trang em (`byDay`, `engine3.js:5360`) lẫn trang thầy (`tom_tat_luot_theo_ngay`, `V21…sql:96-111`, `count(*)`) đếm
  **mọi** dòng, kể cả Bỏ qua. Trái tinh thần 6a-3bis ("bỏ qua không bao giờ thành đã học").
- **Phương án:** **A** giữ · **B (khuyên)** mốc 10 câu chỉ đếm câu **trả lời thật** (đúng/sai). Trang em: một điều kiện JS.
  Trang thầy: hàm SQL đang trả `tong` gồm cả bỏ qua → cần **V24** nhỏ (thêm cột `bo_qua` vào `tom_tat_luot_theo_ngay`) và
  tăng `KHO_CAN_BAN`. Đánh đổi: thêm một file PG phải dán.

### 5. [NÂNG CẤP] Vừa — Nhận ra "làm vội"

- **Hiện tại:** không chỗ nào trong code đo nhịp trả lời (`grep` không có gì). `answered_at` đã có sẵn trên mọi dòng.
- **Cho thầy (khuyên, công nhỏ, không cần SQL):** ở bảng một em / chuông: buổi có **trung vị < 3 giây/câu và đúng < 50%** →
  nhãn "làm vội". PG biết em nào cần nhắc, thay vì chỉ thấy "có học".
- **Cho em (công nhỏ–vừa):** 5 câu liền < 2 giây và sai ≥ 3 → băng nhắc mềm "Chậm lại chút — đoán bừa làm từ tụt bậc, mai phải
  ôn nhiều hơn" + phương án câu sau mở sau 1,5 giây. **Không chặn, không phạt.** Đánh đổi: em giỏi thật cũng có lúc nhanh — nên
  chỉ bật khi vừa nhanh vừa sai.

### 6. [LUẬT] Vừa — Qua đêm mà tải lại trang: mất buổi hôm qua

- **Bằng chứng mục J:** 23:50 mở buổi ôn 20 từ, làm 10; 00:05 tải lại trang, bấm Ôn tập → buổi hôm qua `abandoned`,
  **không có dấu chuỗi hôm qua**, mục hôm nay `empty`, 10 từ còn lại sang "Quá hạn 1 ngày".
- **Gốc:** buổi ôn bó theo ngày (`lay_hoac_tao_phien_v16` đóng phiên khác ngày, `V16…sql:168-177`; `dongPhienOnCu`). Sửa PR #105
  (V8) chỉ chạy khi em làm tiếp **trên cùng trang đang mở**. Điện thoại tự tải lại tab khi em chuyển app là chuyện thường.
- **Phương án:** **A** giữ (chỉ em học khuya) · **B** buổi ôn của hôm qua còn dở mà mới qua 0h chưa quá ~3 giờ thì vẫn cho làm
  tiếp (`startReviewBucket` nhận `inProg` của hôm qua trước khi gọi hàm tạo — hàm V16 gọi với `p_ngay` = hôm qua thì trả lại
  đúng phiên đó, không đóng; `dongPhienOnCu` chừa phiên đó) — luật V8 sẵn có lo phần dấu. Công vừa, có thể không cần SQL.

### 7. [LUẬT] Vừa — Sai rồi đúng trong cùng lượt 1 → thoát lượt 2

- **Gốc:** "từ còn sai" = **kết quả cuối cùng** của từ trong các lượt đã xong (`engine3.js:4489`). Em yếu (đúng < 60%) được
  **2 câu/từ** (`needsExtraDrill`); câu 1 sai thì màn hình hiện đáp án, câu 2 cùng từ đúng ngay sau đó → từ không vào lượt 2.
- **Bằng chứng mục G:** lượt 1 của từ u0: `wrong` rồi `correct` → `conSai: []`.
- **Ai bị:** đúng nhóm em yếu (số liệu thật 36–50%). Lượt "làm lại từ sai" bỏ sót đúng từ em vừa sai.
- **Phương án:** **B (khuyên)** từ còn sai = có **ít nhất một** câu không đúng trong **lượt gần nhất** của mục · **A** giữ.
  Công nhỏ; lịch ôn không đổi (lượt 2 không phải lượt đầu ngày).

### 8. [LUẬT] Nhẹ — Nối từ: một lần nhầm, hai từ bị sai

- **Code:** `hoc-sinh.html:3615` — `mistakes[sel.id] = true; mistakes[el.dataset.id] = true`.
- **Bằng chứng mục B:** chọn "adapt" rồi bấm nhầm nghĩa của "deplete" một lần → `{A: wrong, B: wrong, C: correct, D: correct}`.
  Lượt đầu ngày ở bài tập trong bộ đổi lịch → cả hai từ tụt bậc (từ đã học).
- **Phương án:** **B** chỉ tính sai cho ô em chọn **trước** (từ em đang cố nối) · **A** giữ (coi cả hai là "lẫn lộn"). Công nhỏ.

### 9. [LUẬT] Nhẹ — Câu thầy soạn không được ưu tiên trong buổi ôn

- **Bằng chứng mục I** (1 câu kho chưa dùng, 600 lần dựng): bậc 1 → câu kho **52%**, bậc 2 → **34%**; phần còn lại là câu máy
  tự sinh (chọn nghĩa / gõ theo nghĩa). Code xáo đều (`engine3.js:3983`); chú thích `engine3.js:3170` hứa "kho câu trước, tự sinh
  sau".
- **Phương án:** A giữ xáo đều (đa dạng dạng bài) và sửa chú thích · B ưu tiên câu kho chưa dùng khi có (câu có ngữ cảnh, sát IELTS
  hơn). Cần PG chọn.

### 10. [LUẬT] Nhẹ — Qua đêm: lần sai bị lần đúng 15 phút sau xoá hẳn

- **Bằng chứng mục F:** bậc 3, sai lúc 23:50 → bậc 2, hẹn 10/12. Câu thứ hai của cùng từ đúng lúc 00:05 (đã là "lượt đầu ngày"
  của 10/12) → về bậc 3, hẹn **17/12**. Ban ngày thì câu thứ hai không đổi gì và em gặp lại từ vào mai.
- Hiếm (cần: học khuya + từ có 2 câu + câu 2 rơi sau 0h). Ghi nhận, chưa cần sửa.

### 11. [LỖI] Nhẹ — Tài liệu và phép thử

- `KHO-THAT.md:16` ("18 trên kho thật (V19 CHƯA chạy)") và `KHO-THAT.md:122` ("→ 18") trái với §8 cùng tệp (V19–V23 đã chạy).
  Đúng loại câu "cũ đi sau mỗi file" mà §4b-6 dặn bỏ. Sửa: bỏ con số, để "hỏi kho".
- Phép thử §4.5g (`kiem-thu.js:5559`) dựng tay dữ liệu → không phát hiện mục 1. Viết lại theo luồng thật (xem mục 1).
- Rủi ro nhỏ cùng nhóm qua đêm: dấu chuỗi của **hôm qua** ghi hụt (mạng) thì lần mở trang sau chỉ vá dấu **hôm nay**
  (`hoc-sinh.html:1333-1335`). Đọc code, chưa tái hiện.

---

## Ghi chú cho khu khác (không đào sâu)

- Một em hai tài khoản: dữ liệu học chia đôi, chuỗi/có học mỗi tài khoản đều thiếu — khu quản lý học sinh.
- Em chỉ làm bài trong bộ → chuỗi 0: PG đã chọn A (09/12); lượt đầu ngày ở bài tập vẫn đổi lịch ôn nên bài ôn hôm sau dày lên
  vì sai trong bài tập — khu lịch ôn/chuỗi.
- Bấm bừa (mục 3, 5) ảnh hưởng cả số liệu Tổng quan/báo cáo tuần — khu theo dõi của thầy.
