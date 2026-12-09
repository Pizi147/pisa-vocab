# Học sinh kêu "có học mà không có hoạt động / không có chuỗi / quá hạn tăng" — 09/12/2026

Lời PG (nguyên văn, 09/12/2026):
> "Kiểm tra lại giúp tôi các vấn đề liên quan đến logic của bài, có nhiều học sinh kêu như sau:
> 1. Đã có học nhưng ghi là không có hoạt động gì cả, rất khó hiểu, và oan cho học sinh
> 2. Ngoài ra, hệ thống tính streak đang không rõ ràng, học sinh đã làm hết ôn tập hôm nay + quá hạn nhưng không có streak? Ngoài ra số lượng từ hơi buồn cười lúc thì ghi là 50 từ ôn tập hôm nay nhưng hôm sau lại có thêm mười mấy từ quá hạn? trong khi học sinh luôn luôn làm chăm chỉ và làm hết? Xem lại và sửa lại ngay"

## 1. Mô phỏng (code thật của trang em, kho giả của bộ thử, đồng hồ giả)

`node kiem-thu/mo-phong-hs-keu.js` — một em làm HẾT mọi mục ôn mỗi ngày (làm tới khi engine
không cho làm nữa), mỗi thứ Hai được giao một bộ mới (hạn Chủ nhật) và học hết bộ đó ngay
thứ Hai, sai ~10% câu ở lượt 1. 16/11 → 06/12 (21 ngày).

**A. Học 19:30 (bộ 30 từ, sai 10%)** — sau khi sửa:

| Ngày | QH2 | QH1 | Hôm nay | Vượt trần | Học mới | Câu lưu | Dấu | Chuỗi |
|---|---|---|---|---|---|---|---|---|
| T2 16/11 | 0 | 0 | 0 | 0 | 30 | 30 | rảnh | 1 |
| T3 17/11 | 0 | 0 | 30 | 0 | – | 33 | ✔ | 2 |
| T6 20/11 | 0 | 0 | 30 | 0 | – | 36 | ✔ | 5 |
| T2 23/11 | 0 | 0 | 7 | 0 | 30 | 44 | ✔ | 8 |
| T3 24/11 | 0 | 0 | 34 | 0 | – | 41 | ✔ | 9 |
| **T6 27/11** | 0 | 0 | **50** | **4** | – | 60 | ✔ | 12 |
| **T7 28/11** | 0 | **4** | 8 | 0 | – | 23 | ✔ | 13 |
| **T6 04/12** | 0 | 0 | **50** | **4** | – | 57 | ✔ | 19 |
| **T7 05/12** | 0 | **4** | 8 | 0 | – | 17 | ✔ | 20 |
| CN 06/12 | 0 | 0 | 6 | 0 | – | 13 | ✔ | 21 |

Chuỗi đủ 21/21 ngày. "Quá hạn" chỉ xuất hiện thứ Bảy, và **100% là từ vượt trần 50 của thứ Sáu**
(không có nguồn nào khác: không lệch giờ, không mất lượt). Thứ Sáu dồn vì từ học thứ Hai
lên bậc 2 đúng hôm đó (khoảng 1 → 3 ngày) cộng bộ của tuần trước.

**B. Bộ 50 từ, sai 20%** — vượt trần nặng hơn: T3 24/11 dồn 8 · **T6 27/11 dồn 29 → T7 "Quá hạn 1 ngày: 29"** ·
T6 04/12 dồn 27 → T7 QH1 27. Chuỗi vẫn đủ 20/21 (ngày 1 là ngày rảnh).
→ Khớp đúng lời em kể "hôm nay 50 từ, mai lại thêm mười mấy từ quá hạn".

**C. Học 23:40 → 00:20 (vắt qua nửa đêm)** — TRƯỚC khi sửa: **chuỗi trang chủ = 1 suốt 21 ngày**,
ngày nào có lượt 1 vắt qua 0h mà còn câu sai thì mất dấu ngày đó. SAU khi sửa: dấu chuỗi đủ 20/21 ngày.

**E. Em yếu: bộ 50 từ, sai 50% lượt 1, sai 40% lượt 2–3, 10% bấm Bỏ qua** — 21 ngày, mọi buổi ôn
đều đóng (vd 25/11: 6/6 buổi, 02/12: 6/6), không buổi nào kẹt "đang làm", chuỗi đủ 21/21. Vượt trần:
24/11 dồn 15, 01/12 dồn 27 → hôm sau "Quá hạn 1 ngày" 15 / 27.

**D. Học 06:30 sáng** — chuỗi đủ; trước đó kho giả của bộ thử tính sai "lượt đầu ngày" theo giờ UTC
(chỉ kho giả, kho thật đúng) — đã sửa kho giả.

## 2. Gốc lỗi đã sửa

| # | Chuyện gì xảy ra với em | Gốc | Sửa ở | Phép thử |
|---|---|---|---|---|
| 1 | Ngày web không có từ nào phải ôn, em vào **học bộ mới** → trang chủ cộng chuỗi, nhưng ô **"Đạt chuỗi" trên biểu đồ** (trang Tiến độ của em, trang thầy xem một em, báo cáo in) **cắt chuỗi về 1** | `activitySeries` chỉ coi là ngày rảnh khi **0 câu** — trái §4b-3 + rà soát V1 | `engine3.js` `activitySeries` (một chỗ, mọi màn hình dùng chung) | `kiem-thu.js`: "ngày rảnh có làm câu: chuỗi biểu đồ = chuỗi trang chủ, không cắt" |
| 2 | Em học khuya, buổi ôn **vắt qua 0h**, lượt 1 còn câu sai → **mất chuỗi** ngày đó dù đã làm hết những gì làm được | Luật V8 ghi dấu cho ngày của buổi, nhưng mục "hôm nay" đòi lượt 2 — mà qua 0h engine chỉ mở lượt cho ngày mới | `engine3.js` `reviewBucketStatus` (cờ `daQuaNgay`) + `trangThaiMucOn` | "buổi ôn vắt qua nửa đêm có câu sai: vẫn ghi dấu chuỗi cho ngày của buổi" (canh cả: HÔM NAY vẫn phải làm lượt 2) |
| 3 | Làm hết 50 từ, thấy "xong rồi", hôm sau gặp "Quá hạn 1 ngày" → tưởng mình bỏ sót | Lời khen "xong" không nhắc phần vượt trần (luật đúng, chữ thiếu) | `hoc-sinh.html` `xongThiLamGi` + ghi chú mục `od1` trong `BUCKET_META` | "ôn xong mà còn từ vượt trần 50: lời 'xong' phải nói…" |

Phụ: `SOI-HOC-SINH-KEU.sql` tách **buổi thẻ ghi nhớ** (thẻ không bao giờ sinh câu trả lời — bản đầu sẽ
làm PG tưởng "web ghi hụt") và hiện **mã em + tên đăng nhập** (lộ trường hợp một em hai tài khoản).
Có phép thử SQL: chạy được và không sửa dòng nào.

## 3. Ảnh của PG (bộ NOV W3/W4 hoàn toàn 0 lượt, biểu đồ phẳng từ 19/11)

Đã soát mọi đường học: bài tập trong bộ, ôn tập, nối từ, gõ, bỏ qua, gửi lại khi rớt mạng — **đường
nào cũng ghi câu trả lời, ghi hụt thì báo lỗi và không cho sang câu sau**. Chỉ hai đường KHÔNG sinh
câu trả lời, đều do luật đã chốt: **thẻ ghi nhớ** (§4b-2) và **Đoán từ trên trán** (trò chơi cả lớp, chỉ đọc).
Dòng "lẽ ra ôn 27/11 / 08/12" là ngày máy ép bậc 1 (em mở web hoặc thầy bấm "Đã xong — thôi nhắc"),
không chứng minh em có trả lời.
**Số liệu thật (PG dán SOI, em Đỗ Hồng Anh — chính em trong ảnh):** 19/11 → 07/12 không mở buổi nào;
08/12 một buổi **thẻ ghi nhớ**, 0 câu. ⇒ Web không làm mất bài: em chỉ lật thẻ. Đã sửa CHỮ (luật giữ):
màn chọn thẻ và lúc xem xong thẻ nay nói **"Thẻ chỉ để xem, chưa tính là ngày học — làm Bài tập để lưu
kết quả"** (trước đây chúc "Đã hoàn thành lượt flashcard" trơn → em tưởng đã học xong). Phép thử canh.

→ Không có lỗi code nào giải thích được 0 lượt trong 3 tuần. Cần số liệu thật: PG dán
`SOI-HOC-SINH-KEU.sql` (bản mới) với tên em đó. Xem cột: `ma_em` (hai dòng cùng tên = hai tài khoản),
`buoi_the`/`the_lat` (em chỉ lật thẻ), `buoi_mo` > 0 mà `cau_luu` = 0 (web ghi hụt thật).

## 4. Điểm cần PG quyết (luật đúng như đã chốt, nhưng gây hiểu nhầm)

**4.1. Trần 50 từ/mục → phần dư thành "Quá hạn 1 ngày" hôm sau.** Số liệu: bộ 30 từ → dư 4 từ mỗi thứ Sáu;
bộ 50 từ, sai 20% → dư 27–29 từ mỗi thứ Sáu. (Đã sửa CHỮ để em biết không phải bỏ sót.)
- **A (giữ nguyên, khuyên dùng nếu bộ ≤ 30 từ):** chỉ nói rõ như đã sửa.
- **B:** phần dư hôm qua sang hôm sau vẫn nằm ở mục **"Hôm nay"** (xếp đầu), không mang nhãn "Quá hạn".
- **C:** cho em **làm thêm phần xếp hàng ngay trong ngày** (nút tự nguyện, không bắt buộc cho chuỗi).

**4.2. Ngưỡng 15/20 "từ đang học" cho chuỗi.** Từ "nợ từ bộ trễ hạn" chưa trả lời KHÔNG tính. Em làm hết
mà chưa đủ ngưỡng thì không có chuỗi và **không thấy lời nào giải thích** (PG đã chốt im lặng).
- **A:** giữ im lặng. **B:** một dòng chữ mờ ở chỗ chuỗi: "Chuỗi tính khi em có từ 20 từ đang học — em đang có N".

**4.3. Thẻ ghi nhớ không tính "ngày học".** Em chỉ lật thẻ thì biểu đồ ghi "chưa làm bài".
- **A:** giữ (đúng luật). **B:** biểu đồ hiện thêm số thẻ đã lật (không tính vào ngày học/chuỗi).

**4.4. Sửa #2 là cách hiểu luật V8** ("ghi dấu cho ngày của buổi"): ngày đã qua thì mục hôm nay 1 lượt là đủ.
Nếu PG muốn chặt hơn (bắt làm lượt 2 cho hôm qua sau 0h) thì phải cho mở phiên ôn của ngày cũ — phức tạp hơn nhiều.

## 5. PG đã quyết (qua điều phối, 09/12/2026)

Lời PG (nguyên văn, mục 4.1): "giữ luật và thêm giải thích ok, nhưng cần phải tính streak thế nào cho hợp lý, còn nếu không xử lý được việc đó, thì cho giới hạn từ mỗi ngày lên 100".
4.2 giữ im lặng (các em đều ≥ 20 từ) · 4.3 giữ · 4.4 đồng ý.

→ Streak đã hợp lý với trần 50 (mô phỏng: em làm hết thì đủ chuỗi mọi ngày, kể cả ngày vượt trần) nên
KHÔNG nâng trần lên 100. Lời hứa được canh bằng phép thử `kiem-thu.js`: "vượt trần 50: hôm đó vẫn có
chuỗi; hôm sau phần dư ở Quá hạn 1 ngày, 1 lượt là đủ" (62 từ đến hạn, hai ngày liền, `loadDueBuckets`
thật). Đã thử bắt phần xếp hàng vào điều kiện chuỗi → phép thử đỏ, rồi trả lại.
