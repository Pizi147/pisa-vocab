# Rà soát R2 — CHUỖI NGÀY HỌC · "NGÀY HỌC" · SỐ LIỆU HAI TRANG — 09/12/2026

Lời PG (nguyên văn, 09/12/2026): "Rà soát lại thật kĩ một lần nữa xem luật, logic đã hợp lý hay chưa, có gì cần sửa có gì cần nâng cấp hay không"

**Chỉ rà + báo cáo, KHÔNG sửa code web/SQL.** Nền trước khi rà: `npm test` 0 lỗi (logic · sql 255/255 · mobile · sao lưu 8/8).
Mọi con số dưới đây chạy bằng **code thật** (hoc-sinh.html + engine3.js + admin.html, kho giả của `kiem-thu.js`, đồng hồ giả 21 ngày)
qua tệp mới `kiem-thu/mo-phong-chuoi-r2.js` (không nằm trong `npm test`).

## Bảng tóm tắt cho thầy PG

Loại: **[LỖI]** web làm khác luật đã chốt · **[LUẬT]** đúng luật nhưng chưa hợp với số liệu thật → thầy chọn · **[NÂNG CẤP]** nên có thêm.

| # | Loại · mức | Chuyện gì xảy ra | Đề xuất |
|---|---|---|---|
| 1 | LỖI · **Nặng** | Em bấm **Bỏ qua** một từ "nợ từ bộ trễ hạn" (hoặc từ chưa học trong bài tập) → buổi làm **đủ 38/38 câu mà kho vẫn ghi "đang làm"** → **mất chuỗi** hôm đó, trang chủ hiện "Làm tiếp bài đang dở". Mô phỏng: 4/7 ngày mất chuỗi. Khớp đúng nghi vấn "buổi không đóng" của em Đinh Hà Phương | Ghi kèm **số ô câu** cho lượt Bỏ qua (sửa 1 dòng) |
| 2 | LỖI · Vừa | Cùng một em, cùng trang Tiến độ: ô **"Chuỗi ngày học = 16"** nhưng biểu đồ ngay dưới **"Đạt chuỗi = 14"**. Trang thầy và **bản in gửi phụ huynh** (7 ngày) ghi **chuỗi 7** cho em đang có chuỗi 21 | Mọi màn lấy chuỗi từ một chỗ (`getStudentActivity`) |
| 3 | LỖI · Vừa | Em làm **hết** ôn tập (trang chủ: "Xong ôn tập"), nhưng trang Tiến độ của em ghi **"Cần ôn hôm nay: 14 — vào mục Ôn tập nhé"**; trang thầy ô cam **"14 từ đến hạn — hôm nay em cần ôn"**; sáng hôm sau ghi **"bỏ quên"**. 14 từ đó là phần **chờ tới lượt** (vượt trần 50), em không được làm | Tách "chờ tới lượt" ra khỏi "cần ôn" / "bỏ quên" |
| 4 | LUẬT · **Nặng** | Em **chỉ làm bài trong bộ** 120–182 câu/ngày cả tuần → **chuỗi 0**, dù bài trong bộ **đã ôn** đúng những từ đến hạn (lịch ôn đã dời: quay lại thì chỉ còn 3 từ quá hạn) | Giữ luật (thầy đã chọn A) + làm mục 7; hoặc phương án B |
| 5 | LUẬT · **Nặng** | Em **bấm Bỏ qua mọi câu** ôn tập 7 ngày liền (0 câu đúng, tới 117 câu/ngày) → **vẫn đủ chuỗi + đủ "ngày học"**. Với từ nợ: Bỏ qua không tính sai, không đổi lịch → 30 từ nợ **nằm đó mãi** | Lượt có > 50% Bỏ qua không tính cho chuỗi; + mục 8 |
| 6 | LUẬT · Vừa | Bỏ dở **một** buổi (30/56 câu) hoặc vắng 1 ngày → chuỗi 11 **về 0**, không có cách cứu | Giữ, hoặc 1 "ngày nghỉ phép"/tuần |
| 7 | NÂNG CẤP · lợi lớn, công nhỏ | Chip chuỗi chỉ hiện con số. Em không biết **hôm nay đã giữ chuỗi chưa, còn thiếu gì** | "🔥 11 · còn 23 từ ôn để giữ chuỗi" / "✓ đã giữ chuỗi hôm nay" |
| 8 | NÂNG CẤP · vừa | Thầy không thấy em **bấm bừa** (34 câu/2 phút, 11 Bỏ qua/61 câu) — số câu cao trông như chăm | Trang một em thêm ô "% Bỏ qua · giây/câu (7 ngày)" |
| 9 | LỖI · Nhẹ (nặng dần) | Chuỗi **dài hơn 91 ngày** bị trang chủ cắt: thật 120 ngày → hiện **94** (game vẫn đếm 120) | Đọc ngày rảnh từ đầu như dấu flow (1 dòng) |
| 10 | LỖI · Nhẹ | Tổng quan "Im ắng ≥ 3 ngày" và ô "Lần học gần nhất" **không trừ ngày rảnh**, báo cáo tuần **có trừ** → hai màn nói khác nhau về cùng em | Dùng chung cách trừ của báo cáo tuần |
| 11 | LUẬT · Nhẹ | Ngày rảnh em **chỉ mở web, 0 câu** → được "ngày học" + chuỗi +1, kể cả hôm thầy **vừa giao bộ mới** mà em chưa đụng | Giữ, hoặc ngày rảnh chỉ *giữ* chuỗi (không +1) |
| 12 | NÂNG CẤP · nhỏ | Một em **hai tài khoản** → số liệu chia đôi, mỗi tài khoản chuỗi ngắn, thầy thấy "học chưa đều" | Lớp & HS cảnh báo trùng tên trong cùng lớp |

**Đã soát, ĐÚNG luật, không cần sửa:** học 22:00 → bộ mới lúc 00:30 (chuỗi đủ 21/21, sửa V8 hôm nay giữ được) · ngày rảnh mà học bộ mới
(chuỗi trang chủ = biểu đồ) · vắng 2 ngày rồi quay lại (chuỗi về 0 rồi đếm lại từ 1, mục ôn dồn đúng) · chỉ lật thẻ (không ngày học,
không chuỗi — đúng §4b-2) · ngày 1 của em mới (có dấu, không bị đệm "ngày học đầu tiên" chặn) · ba đường "ngày học" khớp nhau ở
trang em / Tổng quan / báo cáo tuần / bản in / game (đều gọi `laNgayCoHoc`, cùng ngưỡng 20 từ).

**Thứ tự nên làm (gợi ý):** 1 → 2 → 3 → 9 → 10 (lỗi, nhỏ) · 7 (nâng cấp rẻ, giải thích được mục 4) · rồi thầy chọn 4, 5, 6, 11.

---

## Chi tiết kỹ thuật

Cách chạy chung: `R2=<kịch bản> node kiem-thu/mo-phong-chuoi-r2.js` — bộ 30 từ giao mỗi thứ Hai, hạn Chủ nhật, em học 19:30,
sai 10% lượt 1. Thêm `TU_MOI_BO=50 TI_LE_SAI=20` để có phần vượt trần; `ADMIN=1` mở trang thầy `openStudentProgress` mỗi tối;
`TILES=1` in ô trang Tiến độ của em; `SOI_NGAY=YYYY-MM-DD` in các buổi ôn của ngày đó. Cột bảng: QH2/QH1/HN/dư (số từ ba mục
+ phần vượt trần) · câu lưu · buổi xong/tổng · dấu (flow/visit/✘) · chuỗi trang chủ · chuỗi biểu đồ 14 ngày · ngày học/14.

### 1. [LỖI · Nặng] Bỏ qua từ chưa học thật → buổi không đóng → mất chuỗi

- **Luật:** buổi trả lời đủ mọi câu là xong (§4b-3: chuỗi cần mỗi mục "đủ lượt", mục đang dở thì chưa đủ).
- **Chuyện của em:** em có 30 từ "nợ từ bộ trễ hạn" trong mục Hôm nay (đúng cảnh bộ NOV W3/W4 trong ảnh của thầy). Em bấm Bỏ qua
  các từ đó. Câu cuối buổi là một từ thường → kho trả "chưa xong" → buổi kẹt `in_progress` với `current_index = 38/38`. Màn hình
  vẫn chúc mừng, nhưng không có dấu `flow` → **chuỗi 17 về 0**; mở lại thì nút lớn "Làm tiếp bài đang dở · còn 0 câu"; hôm sau
  `dongPhienOnCu` đánh dấu buổi "abandoned". Cùng chuyện với **bài tập trong bộ**: Bỏ qua một từ mới (bậc 0) → buổi bài tập không
  đóng → đếm lượt bài tập trong ngày sai.
- **Bằng chứng:** `R2=no-bo-qua SOI_NGAY=2026-12-05 node kiem-thu/mo-phong-chuoi-r2.js` → 30/11–02/12 có chuỗi, 03/12–06/12 buổi
  `0/1`, `1/2`, `2/3`, dấu ✘, chuỗi **17 → 0**; dòng soi: `PHIÊN today abandoned câu 38/38 … đã trả lời: 38`.
  Ngày nào hỏng tuỳ **thứ tự xáo câu** (câu cuối là từ nợ → `advanceSession` đóng được; câu cuối là từ thường → RPC kiểm ô → từ chối),
  nên mỗi lần chạy hỏng một vài ngày khác nhau — giải thích vì sao em chăm "thỉnh thoảng" mất một ngày.
- **Gốc:** `engine3.js:2172-2176` — nhánh Bỏ qua khi `!boQuaTinhLaSai(st)` (từ bậc 0 hoặc `auto_qua_han`, `engine3.js:913`) ghi
  bằng `chenLuotTraLoi({ ...row, is_first_of_day: false })` — `row` (`engine3.js:2142`) **không có `item_index`**. Hàm kho
  `phien_con_thieu` (V15, dòng 195-236) đếm ô bằng `item_index` → ô đó mãi "thiếu" → `phien_xong = false` ở mọi câu sau.
- **Sửa ngắn:** thêm `item_index: oCau` vào dòng ghi Bỏ qua khi đã có V15 (chú ý `uq_attempt_o_cau`: một ô một từ một dòng — Bỏ qua
  rồi gửi lại vẫn trùng khoá, đúng ý). Không cần SQL mới.
- **Phép thử đỏ:** phiên ôn mục hôm nay `[từ nợ, từ thường]` theo đúng thứ tự; Bỏ qua từ nợ, trả lời đúng từ thường → phiên phải
  `completed`, `xongFlowBatBuoc` = true, có dấu `flow`. Thêm ca bài tập: `[từ bậc 0 bỏ qua, từ khác]` → phiên `completed`.
- **Thuộc khu R3** (ghi dữ liệu/phiên) — ghi ở đây vì hậu quả là chuỗi. Nên cho R3 xem cùng.

### 2. [LỖI · Vừa] Ba con số "chuỗi" cho cùng một em

- **Luật:** "CÙNG một em phải ra CÙNG con số ở mọi màn" (đề bài rà soát; chú thích `chartKpis` cũng ghi "đúng nguồn mà trang của em vẫn dùng").
- **Chuyện:** em chăm 21 ngày liền. Trang chủ + ô "Chuỗi ngày học" trang Tiến độ = **21**; biểu đồ ngay dưới (14 ngày) "Đạt chuỗi" = **14**;
  trang thầy xem một em = 14 (7 nếu chọn 7 ngày); **bản in 7 ngày gửi phụ huynh = 7**. Ngày 01/12 của mô phỏng: cùng một màn
  "Chuỗi ngày học=16 … || BĐ: Đạt chuỗi=14".
- **Bằng chứng:** `R2=chuan node kiem-thu/mo-phong-chuoi-r2.js` → từ 30/11 cột "chuỗi TC" 15…21, "chuỗi BĐ14" đứng ở 14.
  `TU_MOI_BO=50 TI_LE_SAI=20 ADMIN=1 TILES=1` → trang thầy "biểu đồ: Đạt chuỗi" = 14 cùng ngày trang em 21.
- **Gốc:** `chartKpis` đếm chuỗi trong mảng `series.days` của khung đang chọn (`engine3.js:6249-6253`); bản in làm y hệt
  (`admin.html:7661-7663`). Dấu flow/visit chỉ đọc từ `days[0]` (`activitySeries`).
- **Sửa ngắn:** `chartKpis(series, { chuoi })` nhận chuỗi từ `getStudentActivity(id).streak` (trang em đã có sẵn `act`; trang thầy +
  bản in gọi thêm một lần, đã có đệm). Hoặc tối thiểu đổi nhãn "Ngày đạt chuỗi trong kỳ" và đếm số ngày chứ không đếm liên tiếp.
- **Phép thử đỏ:** em 21 ngày có dấu flow liền; `drawActivity(…,"14")` → ô "Đạt chuỗi" = `getStudentActivity().streak` = 21; bản in 7 ngày cũng 21.

### 3. [LỖI · Vừa] "Cần ôn / đến hạn / bỏ quên" đếm cả phần chờ tới lượt (vượt trần 50)

- **Luật đã chốt (09/12, PG mục 4.1):** "giữ luật và thêm giải thích" — phần vượt trần không phải lỗi của em. Lời "xong" đã nói đúng
  (`xongThiLamGi`). Nhưng ba ô số nói ngược lại.
- **Chuyện:** bộ 50 từ, sai 20%. Thứ Sáu 27/11 em làm hết 57 câu, có chuỗi 12. Cùng tối đó: trang Tiến độ của em **"Cần ôn hôm nay = 14
  (vào mục Ôn tập nhé)"** — em vào thì không có gì để làm. Trang thầy ô cam **"Từ đến hạn ôn 14 — hôm nay em cần ôn"**. Qua 0h, 14 từ
  thành **"Từ đã quá hạn 14 · lâu nhất 1 ngày"** đỏ, trang em "trong đó 14 từ **bỏ quên**"; Tổng quan đếm vào "quá hạn/em", báo cáo in
  "Đang nợ 14 từ quá hạn ôn" — trước khi em kịp mở web. Lặp lại 01/12 (11 từ), 04/12 (19 từ).
- **Bằng chứng:** `R2=chuan TU_MOI_BO=50 TI_LE_SAI=20 ADMIN=1 TILES=1 node kiem-thu/mo-phong-chuoi-r2.js` (dòng 2026-11-27, 12-01, 12-04).
- **Gốc:** trang em `due = ovAll.due + ovAll.od` (`hoc-sinh.html:2340`) đếm mọi từ đến hạn; trang thầy `p.due`/`p.od`
  (`admin.html:6627-6629`, ô `7513-7514`) cũng vậy — không biết `hoanLai` (`engine3.js:4125`).
- **Sửa ngắn:** trang em: ô "Cần ôn hôm nay" = `demConLaiTong(curBuckets, status).tu`, dòng phụ "+N từ chờ tới lượt (mai)" khi
  `bk.hoanLai.length`. Trang thầy: không cần tính lại trần — nếu em **có dấu flow hôm qua** thì từ quá hạn 1 ngày ghi "chờ tới lượt",
  không tô đỏ, không gọi "bỏ quên"; ô "đến hạn" hôm nay khi đã có flow hôm nay ghi "đã xong phần hôm nay · N chờ tới lượt".
- **Phép thử đỏ:** 62 từ đến hạn, em làm hết → ô "Cần ôn hôm nay" trang em ≠ "vào mục Ôn tập nhé"; trang thầy ô không mang chữ
  "hôm nay em cần ôn"; hôm sau chữ "bỏ quên" không xuất hiện khi có flow hôm qua.

### 4. [LUẬT · Nặng] Chỉ làm bài trong bộ → chuỗi 0

- **Luật:** §4b-3 + PR #107 (thầy chọn A: giữ luật, nói rõ trên trang chủ).
- **Chuyện (số liệu thật: 233 câu/ngày chỉ trong bộ):** mô phỏng `R2=chi-bo`: 23/11–29/11 em làm 120–182 câu/ngày chỉ trong bộ →
  "ngày học" 14/14 nhưng chuỗi **8 → 0 suốt 6 ngày**. Hôm quay lại ôn (30/11) chỉ còn **3 từ quá hạn** — vì bài trong bộ **là lượt
  đầu ngày**, đã dời lịch ôn của các từ đến hạn (đúng thiết kế, `chupAnhMucOn` chú thích). Tức em *đã ôn* theo nghĩa lịch ôn, chỉ
  thiếu bấm vào mục Ôn tập.
- **Phương án:**
  - **A (giữ, đã chọn):** chuỗi = kỷ luật vào Ôn tập. Rẻ. Nhiều em chăm vẫn chuỗi 0 → chuỗi mất tác dụng động viên với nhóm này.
  - **B:** từ đến hạn em đã trả lời trong bài tập hôm nay (lượt đầu ngày) **tính là đã ôn** cho mục của nó → mục ôn tự vơi, em chỉ còn
    phải ôn từ bộ cũ. Công: vừa (`trangThaiMucOn` đọc thêm lượt đầu ngày của bài tập). Đánh đổi: dạng bài trong bộ có thể dễ hơn ôn.
  - **C:** ngày ≥ 100 câu mà chưa xong ôn → **giữ** chuỗi (không +1). Rẻ, nhưng mở đường "cày câu".
  - **Khuyên:** A + mục 7 (em nhìn thấy ngay "còn 23 từ ôn để giữ chuỗi"); nếu sau 2 tuần vẫn nhiều em chuỗi 0 thì B.

### 5. [LUẬT · Nặng] Bỏ qua bừa vẫn được chuỗi và "ngày học"

- **Luật:** `trangThaiMucOn` (`engine3.js:5071`): mục quá hạn 1 lượt là đủ bất kể kết quả; mục hôm nay đủ khi hết sai **hoặc** đủ 3 lượt.
  Bỏ qua tính như sai; câu Bỏ qua cũng là "câu đã lưu" cho mốc 10 câu.
- **Chuyện:** `R2=bo-qua`: 24/11–29/11 em bấm Bỏ qua **mọi** câu (6–117 câu/ngày, 0 đúng) → chuỗi 9→14 đều, ngày học đủ. Hôm sau từ tụt
  bậc → 30/11 mục hôm nay 50 + 10 chờ tới lượt. `R2=no-bo-qua`: với 30 từ nợ, Bỏ qua **không tính sai, không đổi lịch**
  (`boQuaTinhLaSai`, `engine3.js:913`) → 7 ngày liền vẫn 30 từ nợ, em vẫn có chuỗi (khi không dính lỗi 1).
- **Phương án:**
  - **A:** giữ — chuỗi đo "có ngồi làm", không đo chất lượng.
  - **B (khuyên):** một lượt chỉ được tính cho chuỗi khi **≤ 50% câu là Bỏ qua** (đọc `result` sẵn trong `reviewBucketStatus`, công nhỏ).
    Em bấm bừa thì phải làm thật ít nhất nửa lượt. Đánh đổi: em yếu thật mà bấm Bỏ qua vì không biết sẽ khó giữ chuỗi hơn.
  - **C:** không đổi chuỗi, chỉ cho thầy thấy (mục 8).

### 6. [LUẬT · Vừa] Hụt một ngày = chuỗi về 0

- **Chuyện:** `R2=do-dang`: thứ Sáu 27/11 em làm 30/56 câu rồi thoát → chuỗi 11 → 0 (hôm sau 1); 04/12 lặp lại, 6 → 0.
  `R2=vang`: vắng 25–26/11 → chuỗi 9 → 0. Ngày bỏ dở vẫn là "ngày học" (30 câu) — đúng.
- **Phương án:** **A** giữ (đơn giản, nghiêm). **B** mỗi 7 ngày được 1 ngày "đóng băng" tự động: hụt đúng 1 ngày thì chuỗi không đứt
  (không +1). Công nhỏ–vừa: sửa ở `getStudentActivity` (vòng đếm), `chartKpis`/bản in nếu chưa làm mục 2, game `_doDaiChuoi`. Đánh đổi:
  chuỗi bớt "thật"; em yếu (tỉ lệ đúng 36–50%, 6–9 buổi/ngày) đỡ nản. **C** ngày bỏ dở ≥ 50% câu được giữ chuỗi.

### 7. [NÂNG CẤP] "Hôm nay còn thiếu gì để giữ chuỗi"

- Chip `#chip-chuoi` (`hoc-sinh.html:718-725`) chỉ có số. Dữ liệu cần đã có sẵn trên trang chủ: `xongFlowBatBuoc`, `demConLaiTong`,
  `bk.coTheLam`, ngưỡng `duDieuKienChuoi`.
- Đề xuất 4 trạng thái: "✓ Đã giữ chuỗi hôm nay" · "Còn N từ ôn để giữ chuỗi" · "Hôm nay không có bài ôn — chuỗi giữ nguyên" ·
  "Bài trong bộ chưa tính chuỗi" (màn kết quả bài tập khi ôn chưa xong). Công nhỏ. Giải quyết luôn phần "khó hiểu" của mục 4 và lời
  kêu "làm hết mà không có streak".

### 8. [NÂNG CẤP] Thầy thấy chất lượng làm bài

- Số liệu thật: 34 câu/2 phút, 11 Bỏ qua/61 câu — trên trang thầy chỉ thấy "nhiều câu". Đề xuất trang một em thêm ô "Bỏ qua 7 ngày: x%"
  và "≈ y giây/câu" (đã có `giayMoiCau` trong `napLichSuChoTuOn`; `result = 'skipped'` có sẵn). Tổng quan: thêm em > 30% Bỏ qua vào
  "em cần chú ý". Công vừa (đọc thêm cột `result` trong bản gom `docLuotAdmin`, có thể cần V24 nếu gom ở kho).

### 9. [LỖI · Nhẹ] Chuỗi > 91 ngày bị cắt

- **Bằng chứng:** `R2=dai node kiem-thu/mo-phong-chuoi-r2.js` → 120 ngày liền (flow, mỗi tuần 1 ngày rảnh): `{"trangChu":94,"best":94,"game3650":120}`.
- **Gốc:** `_getStudentActivityThat` đọc dấu flow từ `2000-01-01` nhưng ngày rảnh chỉ 91 ngày (`engine3.js:5344`, `layNgayRanh(studentId, tuNgay)`).
- **Sửa:** `layNgayRanh(studentId, "2000-01-01")` (một dòng/ngày như flow). Luật chuỗi bắt đầu 18/08 → em nào giữ đủ thì **tháng 1/2027** gặp.
- **Phép thử đỏ:** đúng kịch bản trên → `getStudentActivity().streak` = 120.

### 10. [LỖI · Nhẹ] "Im ắng" và "Lần học gần nhất" lệch báo cáo tuần

- Tổng quan đếm im ắng bằng `per[id].last < d3` (`admin.html:1207`; trang lớp `admin.html:6673` cũng vậy), ô "Lần học gần nhất" bằng `p.last` — đều chỉ nhìn
  câu đã lưu. Báo cáo tuần trừ ngày rảnh (`soNgayImAng`, `admin.html:6835`). Mô phỏng: ngày rảnh 19/11 (0 câu) biểu đồ tính
  "ngày học" nhưng trang thầy "Lần học gần nhất: 1 ngày".
- **Sửa:** dùng chung `soNgayImAng` cho Tổng quan; đổi nhãn "Lần làm bài gần nhất" (đúng nghĩa: lần có câu lưu).

### 11. [LUẬT · Nhẹ] Ngày rảnh chỉ mở web

- `R2=the`: thứ Hai 23/11 thầy giao bộ W2, em chỉ mở web (0 câu) → dấu `visit`, "ngày học" + chuỗi +1 (đúng §4b-3/§4b-4, `hoc-sinh.html:1389`).
- **Phương án:** A giữ · B ngày rảnh chỉ **giữ** chuỗi, không cộng (đúng chữ "giữ chuỗi" trong §4b-3) và không tính "ngày học" khi 0 câu
  — cần sửa lại quyết định V1 (25/11). Khuyên A, ít ảnh hưởng.

### 12. [NÂNG CẤP] Hai tài khoản một em

- Mỗi tài khoản là một `student_id` → chuỗi, ngày học, quá hạn chia đôi (em Trần Hữu Đạt, `trandat1234`). Đề xuất: Lớp & HS hiện
  nhãn "trùng tên với …" khi hai em cùng `display_name` (bỏ dấu, thường hoá) trong cùng lớp. Công nhỏ. Gộp dữ liệu là việc SQL (R3).

---

## Ghi chú cho khu khác (không đào sâu)
- **R3:** mục 1 (lượt Bỏ qua thiếu `item_index` → buổi không đóng) là lỗi ghi phiên; ảnh hưởng cả **bài tập trong bộ** (đếm lượt/ngày).
  Nên soi kho thật: `select count(*) from study_sessions where status='abandoned' and current_index >= jsonb_array_length(question_order)`.
- **R1:** mục 3 cho thấy phần vượt trần 50 lặp mỗi thứ Sáu (bộ 50 từ: 14–19 từ) — liên quan L6/4.1 bên lịch ôn.
