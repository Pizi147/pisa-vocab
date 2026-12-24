# KHO THẬT ĐANG CÓ GÌ

**Đọc file này TRƯỚC KHI viết bất kỳ ràng buộc nào lên kho** (chỉ mục unique, CHECK,
khoá ngoại), và trước khi viết phép thử liên quan tới bảng nào.

Vì sao có file này: 25/08/2026 tôi thiết kế chỉ mục `uq_phien_dang_lam` mà không biết
bảng `study_sessions` còn chứa hai loại dòng KHÔNG PHẢI phiên học. Suýt làm đứng chuỗi
ngày học của tất cả các em. Phép thử không bắt được, vì kho tự dựng để thử thì sạch —
chỉ kho thật mới có những dòng đó. Một câu lệnh đếm 10 giây là biết.

---

## 0. Hỏi kho, đừng đoán

```sql
select phien_ban_ghi_luot();                     -- so với KHO_CAN_BAN trong engine3.js (đừng chép số vào đây, §8)
select kind, status, count(*) from study_sessions group by 1,2 order by 1,2;
select indexname from pg_indexes where tablename = 'study_sessions';
select column_name from information_schema.columns where table_name = 'study_sessions';
```

**Repo có file migration KHÔNG có nghĩa kho đã chạy nó.** Luôn hỏi kho.

---

## 1. ⚠️ BẢNG `study_sessions` CHỨA BA THỨ KHÁC NHAU

Đây là cái bẫy lớn nhất của cả dự án. Cột `kind` quyết định dòng đó là gì:

| `kind` | Là gì | Ai làm | Trạng thái |
|---|---|---|---|
| `exercise` | phiên làm bài tập trong một bộ | em làm thật | đi từ `in_progress` → `completed` |
| `flashcard` | phiên lật thẻ ghi nhớ | em làm thật | đi từ `in_progress` → `completed` |
| `daily_review` | buổi ôn hằng ngày | em làm thật | đi từ `in_progress` → `completed` |
| **`flow`** | **DẤU NGÀY**: "hôm nay em xong phần ôn bắt buộc" | **không ai** | **nằm mãi ở `in_progress`** |
| **`visit`** | **DẤU NGÀY**: "hôm nay không có gì phải ôn" | **không ai** | **nằm mãi ở `in_progress`** |

**Hai dòng cuối KHÔNG PHẢI PHIÊN HỌC.** Mỗi ngày một dòng, chèn xong để nguyên. Chúng
là cách đếm chuỗi ngày học của em.

Hệ quả bắt buộc nhớ:
- Một em có **nhiều dòng `flow` cùng ở `in_progress`** là chuyện ĐÚNG — mỗi dòng một ngày.
  Đừng bao giờ viết ràng buộc kiểu "một em chỉ được có một dòng đang chạy" mà quên loại
  trừ chúng.
- Chúng đã có chỉ mục riêng khoá theo (em, ngày): `uq_flow_moi_ngay` (V11),
  `uq_visit_moi_ngay` (V10).
- Hàm `lay_hoac_tao_phien_v16` **ném lỗi thẳng** nếu bị gọi với `flow`/`visit`.
- Chỉ mục `uq_phien_dang_lam` chỉ áp cho ba loại phiên học thật.

Nơi web ghi hai dấu này: `engine3.js` — `ghiNgayRanh` (visit), `ghiNgayXongFlow` (flow).

---

## 2. Giá trị hợp lệ của các cột trạng thái

| Bảng · cột | Chỉ nhận đúng những giá trị này |
|---|---|
| `study_sessions.status` | `in_progress` · `completed` · `abandoned` — **KHÔNG có `cancelled`** |
| `study_sessions.kind` | `exercise` · `flashcard` · `daily_review` · `visit` · `flow` |
| `srs_states.status` | `new` · `learning` · `review` · `mastered` |
| `questions.kind` | `cloze_mc` · `synonym_mc` (V3) — V6 nới thêm, xem `CHAY-TAT-CA-V6.sql` |
| `vocab_set_groups.kind` | `lop` · `chung` · null |

Viết hàm nhận một giá trị mà bảng cấm = hàm hứa một thứ kho từ chối ghi, em ăn lỗi đỏ
giữa lúc đang làm bài. Đã dính đúng chỗ này với `cancelled`.

---

## 3. Chỉ mục unique — mỗi cái chặn đúng một tai nạn

| Chỉ mục | Chặn chuyện gì |
|---|---|
| `idx_srs_hoan_tat_bac_5` (V17, **đã chạy**) | không chặn gì — chỉ để đếm nhanh "em này đã thuộc hẳn bao nhiêu từ" |
| `uq_phien_dang_lam` (V16) | một hoạt động có hai phiên cùng chạy → điểm chia đôi. **Chỉ áp cho 3 loại phiên học thật**, và **không nhìn ngày** (lượt bài tập dở không tự huỷ qua đêm) |
| `uq_phien_on_moi_ngay` (V15) | hai buổi ôn trong cùng một ngày |
| `uq_flow_moi_ngay` (V11) | hai dấu "xong ôn" trong cùng một ngày |
| `uq_visit_moi_ngay` (V10) | hai dấu "ngày rảnh" trong cùng một ngày |
| `uq_attempt_idem` (V14) | ghi trùng một câu trả lời khi mạng chập chờn |
| `uq_attempt_o_cau` (V15) | hai tab cùng trả lời một ô câu |
| `uniq_attempt_first_of_day` | hai kết quả "đầu ngày" của cùng một từ |
| `uq_srs_student_word` | một em hai dòng lịch ôn cho cùng một từ |
| `uniq_word_trong_bo` | một từ hai lần trong cùng một bộ |

---

## 3b. ⚠️ BẬC 5 CÓ HAI TRẠNG THÁI, ĐỪNG NHẦM VỚI "CHO NGHỈ"

| Trạng thái | Cột nào nói | Nghĩa |
|---|---|---|
| Đang ở bậc 5, **chờ** kiểm tra cuối | `stage = 5` và `hoan_tat_bac_5` là NULL | Còn hiện ra một lần nữa khi tới hạn (30 ngày) |
| **Đã qua** kiểm tra cuối | `hoan_tat_bac_5` có ngày | Không bao giờ tự vào bài ôn nữa |
| **Cho nghỉ** | `is_retired = true` | Thầy/cô (hoặc em) chủ động tắt. **CHUYỆN KHÁC HẲN.** |

`is_retired` KHÔNG dùng để nói "đã thuộc hoàn toàn". Gộp hai thứ này là bảng thống kê
không còn phân biệt được em bỏ từ hay em đã thuộc từ.

⚠️ Cột `hoan_tat_bac_5` có từ **V17**, và hàm ghi biết cột đó từ **V18** — **cả hai đã
chạy** trên kho thật (26/08/2026).

Vì sao phải nhắc riêng hai bước: V17 thêm cột nhưng quên dạy hàm ghi, nên suốt thời gian
đó dấu bị kho **im lặng bỏ qua** — không lỗi, không cảnh báo. Hỏi kho xem hàm ghi có
biết cột không:

```sql
select position('hoan_tat_bac_5' in prosrc) > 0 as co_luu_dau
  from pg_proc where proname = 'ghi_luot_tra_loi_v15';
```

`true` = đang lưu được (V18 đã chạy). `false` = dấu đang bị bỏ qua.
Web vẫn tự dò (`_coCotHoanTat`): kho không có cột thì bỏ cột ra rồi ghi tiếp, mọi thứ
còn lại của lượt vẫn được lưu. **Đừng bỏ chốt dò đó** — máy các em còn giữ bản web cũ.

⚠️ **Kho vẫn còn 0 từ có dấu, và đó KHÔNG phải lỗi.** V18 cố ý không đánh dấu sẵn cho
dòng nào đang có (xem phần 2 của chính file V18). Mỗi từ ở bậc 5 phải tự tới ngày kiểm
tra cuối rồi em trả lời đúng thì mới có dấu. 26/08/2026 kho có **23 từ ở bậc 5** đang
chờ tới lượt.

## 4. Hàm chạy dưới kho

| Hàm | Dùng để |
|---|---|
| `phien_ban_ghi_luot()` | hỏi kho đang ở phiên bản nào — **hỏi kho**, đừng tin số chép tay (danh sách đã chạy: §8) |
| `ghi_luot_tra_loi_v15` | ghi một câu trả lời (bản đang dùng — ruột là bản V26, chữ ký giữ nguyên của V15) |
| `ghi_luot_tra_loi` | bản cũ, giữ cho máy chưa tải lại trang |
| `lay_hoac_tao_phien_v16` | lấy hoặc tạo phiên học — **chỉ 3 loại phiên thật** |
| `cap_nhat_tien_do_phien_v16` | ghi tiến độ phiên, chỉ đi một chiều |
| `lay_hoac_tao_phien_v15` · `lay_hoac_tao_phien_on` | bản cũ, giữ cho máy chưa tải lại trang |
| `phien_con_thieu` | buổi này còn thiếu ô câu nào |
| `luu_tu_va_nghia` | thầy/cô lưu từ + nghĩa nguyên khối |
| `luu_tu_va_nghia_v17` (V17, **đã chạy**) | lưu từ + nghĩa **và** xử lý câu gắn vào nghĩa sắp xoá, trong **một giao dịch** |
| `tom_tat_luot_theo_ngay` · `srs_tat_ca` (V21, thay ruột ở V24) · `fod_gan_day` (V21) | trang thầy: lượt theo ngày · cả bảng lịch ôn · lượt đầu ngày gần nhất |
| `tom_tat_noi_dung_tu` (V22) | số nghĩa / câu của từng từ, cho chuông và danh sách bộ |
| `tom_tat_tu_cua_em` · `cau_dung_gan_day` (V23) | trang chủ của em · chuông "hết câu" |
| `tom_tat_tong_quan` (V25) | số tính sẵn từng em cho Tổng quan |
| `srs_gon` · `tu_sap_het_cau` (V27) | chuông, Lớp & HS, Tiến độ của thầy: từ còn việc + số gom · từ sắp hết câu |
| `luot_theo_tu` · `tu_cua_bo` (V27) | Tiến độ của em, trang một em: lượt trả lời gom theo từ · danh sách từ của các bộ |

Các hàm `tom_tat_…`, `srs_tat_ca`, `fod_gan_day`, `cau_dung_gan_day` và bốn hàm V27 **chỉ đọc**; kho chưa có thì web tự đọc kiểu cũ.

Hàm **ghi** (`ghi_luot_tra_loi_v15`, `lay_hoac_tao_phien_v16`, `cap_nhat_tien_do_phien_v16`,
`luu_tu_va_nghia_v17`) thì **bắt buộc có**: từ 23/12/2026 (T4) web bỏ đường ghi cũ cho kho V12–V18. Thiếu hàm là
web dừng và gọi đúng tên file phải chạy (`loiKho` trong `engine3.js`), không ghi kiểu cũ nữa.
Đừng xoá các hàm "bản cũ" ở bảng trên: máy các em có thể còn giữ bản web cũ trong bộ nhớ đệm.

---

## 5. Ngày giờ — luôn là giờ Việt Nam

Cả dự án tính ngày theo **UTC+7**, không phải giờ máy chủ.

```sql
(now() at time zone 'Asia/Ho_Chi_Minh')::date     -- ĐÚNG
current_date                                       -- SAI: là ngày của máy chủ
```

Máy CI chạy giờ UTC. **Từ 17h UTC trở đi hai ngày đó khác nhau.** Phép thử cắm dòng
theo `current_date` rồi hỏi một hàm tính theo giờ Việt Nam là hàm tìm không ra — mục đỏ
lên mà code không sai gì. Đã dính thật 25/08/2026.

Bên web: `todayStr()`, `ngayVN()`, `dauNgayVN()` trong `engine3.js`.

---

## 6. Toàn bộ bảng trong kho

`students` · `classes` · `student_class_history` ·
`vocab_sets` · `vocab_set_groups` · `vocab_set_assignments` · `vocab_words` ·
`word_senses` · `word_synonyms` · `questions` ·
`question_attempts` · `study_sessions` · `srs_states` ·
`flashcard_marks` · `admin_settings` · `app_config`

Bốn bảng cũ `student_progress` · `review_logs` · `daily_activity` · `exercise_bank_sentences` đã bị
`V3-MIGRATION.sql` **xoá**; web không đọc chúng. `kiem-thu/sao-luu.js` không thấy chúng thì bỏ qua.

Chi tiết từng cột: `BAT-DAU-TAI-DAY.md` §6.

---

## 7. Chuyện đã biết mà chưa xử lý

| Chuyện | Số liệu 26/08/2026 | Có phải lỗi không |
|---|---|---|
| Lượt bài tập/thẻ dở quá 30 ngày | 33 lượt | Không. Em bỏ dở lâu rồi. Cố ý KHÔNG tự huỷ. |
| Buổi có cả dòng cũ lẫn dòng mới | 209 buổi | Đã sửa được từ V16. Số này sẽ tự giảm dần. |
| Khoá ghi của kho | `using (true)` cho mọi bảng | Cố ý. PG chốt không làm chống gian lận — xem §6c. |
| Dấu hoàn tất bậc 5 chưa có từ nào | 0 từ có dấu · 23 từ ở bậc 5 | Không. V18 đã chạy nên **từ nay** ghi được; V18 cố ý không đánh dấu sẵn dòng cũ. Từng từ phải tới ngày kiểm tra cuối rồi em trả lời đúng. |

---

## 8. Migration nào đã chạy trên kho thật

⚠️ **ĐỪNG ĐỌC MỤC NÀY NHƯ MỘT CON SỐ PHIÊN BẢN.** Trước đây đầu mục này có một câu
kiểu "kho đang ở bản 18, còn file X đang chờ". Câu ấy cũ đi sau mỗi lần PG dán một
file, và đã có lúc nó nói ngược hẳn với bảng ngay bên dưới. Người đọc sau tin câu ở
trên, rồi đi dán lại một file đã chạy rồi.

**Muốn biết kho đang ở bản mấy thì HỎI KHO**, đừng đọc ở đây:

```sql
select phien_ban_ghi_luot();
```

rồi so với `KHO_CAN_BAN` trong `vocab-app/js/engine3.js`. Chuông bên Quản trị cũng làm
đúng việc đó mỗi lần mở trang, và gọi tên từng file còn phải dán theo đúng thứ tự.

⚠️ Và nhớ **ba mức hậu quả** (`KHO_BAN_CHI_TOC_DO` trong `engine3.js`): thiếu
**V13–V18** là **các em không làm bài được** (V15, V16) hoặc **mất kết quả học thật** (chúng đổi cách ghi lượt trả lời, đóng buổi,
dấu bậc 5); thiếu **V19–V23, V25, V27** thì web chỉ **chậm hơn**, không mất gì — chúng chỉ là
chỉ mục và hàm đếm sẵn; thiếu **V24, V26** (`KHO_BAN_DOI_LUAT`) thì web giữ luật cũ, cũng không mất gì.

Bảng dưới đây kể **từng file một**, không gộp thành khoảng. Gộp là chỗ để lọt: thêm một
file mới vào repo mà quên thêm dòng ở đây thì bảng vẫn "trông đủ". Có phép thử canh —
xem *"kho thật: mọi file migration đều được kể tên trong mục 8"* trong `kiem-thu.js`.

Mọi file nằm trong thư mục `sql/` (dời khỏi thư mục gốc 23/12/2026).

**Dựng kho hoàn toàn mới:** chạy đúng thứ tự trong bảng, từ trên xuống, mỗi file một "New query".
Chỉ `DATABASE-setup.sql` thôi là KHÔNG đủ — nó mới là phần khung của bản đầu tiên.

| File | Đã chạy? |
|---|---|
| `DATABASE-setup.sql` | ✅ dựng kho lần đầu |
| `MIGRATION-1.sql` · `MIGRATION-2.sql` · `MIGRATION-3.sql` | ✅ đã chạy |
| `V3-MIGRATION.sql` · `V3-MIGRATION-2.sql` · `V3-MIGRATION-3.sql` · `V3-MIGRATION-4.sql` | ✅ đã chạy |
| `V4-MIGRATION-1.sql` | ✅ đã chạy |
| `CHAY-TAT-CA-V6.sql` | ✅ đã chạy (gộp cả ba file V6 lẻ A/B/C) |
| `V7-PHAN-LOAI-FOLDER.sql` | ✅ đã chạy |
| `V8-MIGRATION-BAC-HOI-PHUC.sql` | ✅ đã chạy |
| `V9-MIGRATION-TU-DAY-DO-QUA-HAN.sql` | ✅ đã chạy |
| `V10-MIGRATION-NGAY-RANH.sql` | ✅ đã chạy |
| `V11-MIGRATION-CHUOI-NGAY-HOC.sql` | ✅ đã chạy |
| `V12-MIGRATION-GHI-NGUYEN-KHOI.sql` | ✅ đã chạy |
| `V13-MIGRATION-TOAN-VEN-HOC-TAP.sql` | ✅ đã chạy |
| `V14-MIGRATION-GHI-CHAC-CHAN.sql` | ✅ đã chạy |
| `V15-MIGRATION-PHIEN-HOC-CHINH-XAC.sql` | ✅ đã chạy |
| `V16-MIGRATION-TOAN-VEN-PHIEN-VA-NOI-DUNG.sql` | ✅ đã chạy (26/08/2026) |
| `V17-MIGRATION-HOAN-TAT-BAC-5-VA-LUU-NGUYEN-KHOI.sql` | ✅ đã chạy (26/08/2026) |
| `V18-MIGRATION-HOAN-TAT-BAC-5.sql` | ✅ đã chạy (26/08/2026) |
| `V19-MIGRATION-CHI-MUC-CHO-NHANH.sql` | ✅ đã chạy (27/08/2026) — thêm chỉ mục |
| `V20-MIGRATION-BO-CHI-MUC-TRUNG.sql` | ✅ đã chạy (28/08/2026, PG báo) — bỏ 3 chỉ mục thừa |
| `V21-MIGRATION-TOM-TAT-CHO-NHANH.sql` | ✅ đã chạy (28/08/2026, PG báo) — 3 hàm tóm tắt, cắt số lượt đi mạng |
| `V22-MIGRATION-TOM-TAT-NOI-DUNG.sql` | ✅ đã chạy (PG báo 04/09/2026) — 1 hàm tóm tắt nội dung, chuông 20 lượt còn 9 |
| `V23-MIGRATION-DANH-MUC-TU-CUA-EM.sql` | ✅ đã chạy (PG báo 21/11/2026) — 2 hàm tóm tắt: danh mục từ của em, và số câu đã dùng cho chuông. Cắt gần hết dung lượng của cả hai trang. ⚠️ File đã được SỬA sau lần soạn đầu: `tom_tat_tu_cua_em` nay nhận **hai** tham số và trả thêm phần `cu`. Ai đã lỡ dán bản cũ thì **dán lại cả file** — nó tự bỏ hàm một tham số, chạy lại bao nhiêu lần cũng được |
| `V24-MIGRATION-HAY-QUEN-30-NGAY.sql` | ✅ đã chạy (PG báo 15/12/2026; soạn 10/12/2026) — thêm cột `srs_states.lan_quen_cuoi` (ngày quên gần nhất, điền sẵn từ lượt đầu ngày sai/bỏ qua) + hàm ghi lượt lưu cột đó; `tom_tat_luot_theo_ngay` thêm `bo_qua`, `srs_tat_ca` thêm `lan_quen_cuoi`. "Hay quên" chỉ tính 30 ngày. Chưa dán thì web giữ luật cũ, không mất gì (`KHO_BAN_DOI_LUAT`). Hướng dẫn: `HUONG-DAN-CHAY-SQL.md` |
| `V25-MIGRATION-TONG-QUAN.sql` | ✅ đã chạy (PG báo 15/12/2026; soạn 10/12/2026, đề xuất 12) — hàm chỉ đọc `tom_tat_tong_quan()`: mỗi em `{ student_id, den_han, qua_han_that, cho_toi_luot, dang_hoc }` (cùng luật `tomTatTongQuanJs` trong engine3.js — kiem-thu-sql.js so từng ô). Tổng quan dùng nó thay `srs_tat_ca`. Chỉ tốc độ (`KHO_BAN_CHI_TOC_DO`); chưa dán thì Tổng quan tính như cũ. Hướng dẫn: `HUONG-DAN-CHAY-SQL.md` |
| `V26-MIGRATION-TU-MOI-TRONG-TUAN.sql` | ✅ đã chạy (PG báo 15/12/2026; soạn 11/12/2026, rà soát V2) — cột `question_attempts.tu_moi` (cờ "từ mới": lượt đưa từ từ bậc 0 lên bậc 1; null = dòng trước V26) + hàm ghi lượt lưu cờ đó (web gửi trong `p_srs.tu_moi`, chữ ký hàm giữ nguyên). `demTuMoiTuanNay` đếm theo cờ → số "từ mới trong tuần" lúc mở trang khớp lúc đang học (từ thầy/cô ➕ Giao thêm không bị tính). Chạy SAU V25. Chưa dán thì web đếm như cũ, không mất gì (`KHO_BAN_DOI_LUAT`). Hướng dẫn: `HUONG-DAN-CHAY-SQL.md` |
| `V27-MIGRATION-GOM-SO.sql` | ⏳ **CHƯA chạy** (soạn 24/12/2026, B16) — bốn hàm chỉ đọc. `srs_gon(p_hom_nay)`: `{ dong, gom, thieu }`, từ còn việc (tới hạn, chờ duyệt, từ nợ, bậc 0) về đủ dòng, phần còn lại gộp số đếm theo (em, bộ, bậc, nghỉ, xong); luật vẫn ở engine3.js (`docSrsGon`). `tu_sap_het_cau`: mục "hết câu" của chuông. `luot_theo_tu`: đúng/sai/bỏ qua + 5 lượt đầu ngày gần nhất theo từ của một em. `tu_cua_bo`: từ + nghĩa của các bộ trong một lượt. Chỉ tốc độ (`KHO_BAN_CHI_TOC_DO`); chưa dán thì web đọc như cũ. kiem-thu-sql.js so từng dòng, kiem-thu-2.js so từng màn hình. Thêm cột cho `srs_tat_ca` thì thêm cả ở phần `dong`. Hướng dẫn: `HUONG-DAN-CHAY-SQL.md` |

Tám file **chỉ đọc**, không phải migration, dán lúc nào cũng được:
`KIEM-TRA-TRUOC-SAU-V15.sql` · `KIEM-TRA-TRUOC-SAU-V16.sql` · `KIEM-TRA-TRUOC-SAU-V17.sql` ·
`KIEM-TRA-TRUOC-SAU-V18.sql` · `TRA-CUU-MOT-TU.sql` · `SOI-HOC-SINH-KEU.sql` · `SOI-CA-TRUONG.sql` (soi cả trường 21 ngày) · `SOI-TRUY-VAN-CHAM.sql` (20 câu truy vấn tốn thời gian nhất của kho — TỐC ĐỘ T1; số CỘNG DỒN từ ngày ở cột `dem_tu_ngay`, reset bằng `select pg_stat_statements_reset();`).

**Repo có file KHÔNG có nghĩa kho đã chạy nó.** Bảng trên là **lời kể của người** — nó
lạc hậu ngay lúc ai đó dán thêm một file mà quên sửa dòng ở đây. **Kho mới là nguồn
thật.** Hỏi `select phien_ban_ghi_luot();` rồi so với `KHO_CAN_BAN`: bằng nhau là đã
chạy hết, nhỏ hơn thì chuông bên Quản trị sẽ kể đúng tên những file còn thiếu.

⚠️ Thêm một file `V…` mới thì phải sửa **ba chỗ**: `KHO_CAN_BAN` và `KHO_FILE_BAN`
trong `engine3.js`, và một dòng trong bảng trên. Nếu file mới chỉ làm web nhanh hơn
(chỉ mục, hàm đếm sẵn) thì thêm số bản của nó vào `KHO_BAN_CHI_TOC_DO` nữa (đổi luật mà không mất gì → `KHO_BAN_DOI_LUAT`) — không thì
chuông sẽ doạ PG là sắp mất kết quả học, mà điều đó không đúng.
