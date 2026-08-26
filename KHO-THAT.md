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
select phien_ban_ghi_luot();                     -- 17 trên kho thật (V18 CHƯA chạy)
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

⚠️ Cột `hoan_tat_bac_5` có từ **V17**, và **V18** dạy hàm ghi biết nó. Cả hai **đã chạy**.

⚠️ Bài học phải nhớ: từ lúc V17 chạy tới lúc V18 chạy, cột đó **luôn trống** — mọi lượt
trả lời đi qua hàm `ghi_luot_tra_loi_v15`, mà bản V15 của hàm có danh sách cột CỐ ĐỊNH
không có cột mới nên kho im lặng bỏ qua. Không có thông báo lỗi nào. Thêm cột lần sau,
kiểm bằng đúng câu này:

```sql
select position('hoan_tat_bac_5' in prosrc) > 0 as co_luu_dau
  from pg_proc where proname = 'ghi_luot_tra_loi_v15';
```

`false` = dấu đang bị bỏ qua. Đo trên kho thật 26/08/2026: trước V18 ra `false`, sau V18 ra `true`.
Web tự dò (`_coCotHoanTat`): kho chưa có cột thì bỏ cột ra rồi ghi tiếp, mọi thứ còn
lại của lượt vẫn được lưu.

## 4. Hàm chạy dưới kho

| Hàm | Dùng để |
|---|---|
| `phien_ban_ghi_luot()` | hỏi kho đang ở phiên bản nào → **18** |
| `ghi_luot_tra_loi_v15` | ghi một câu trả lời (bản đang dùng) |
| `ghi_luot_tra_loi` | bản cũ, giữ cho máy chưa tải lại trang |
| `lay_hoac_tao_phien_v16` | lấy hoặc tạo phiên học — **chỉ 3 loại phiên thật** |
| `cap_nhat_tien_do_phien_v16` | ghi tiến độ phiên, chỉ đi một chiều |
| `lay_hoac_tao_phien_v15` · `lay_hoac_tao_phien_on` | bản cũ, giữ làm đường lui |
| `phien_con_thieu` | buổi này còn thiếu ô câu nào |
| `luu_tu_va_nghia` | thầy/cô lưu từ + nghĩa nguyên khối |
| `luu_tu_va_nghia_v17` (V17, **đã chạy**) | lưu từ + nghĩa **và** xử lý câu gắn vào nghĩa sắp xoá, trong **một giao dịch** |

Web **tự dò** xem kho có hàm nào rồi mới gọi (`_coHamPhienV16`, `_coHamTaoPhien`,
`_coCotMaLuot`, `_coCotSenseId`). Đừng bỏ mấy chốt dò đó: máy các em có thể còn giữ
bản web cũ trong bộ nhớ đệm.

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

`students` · `classes` · `student_class_history` · `student_progress` ·
`vocab_sets` · `vocab_set_groups` · `vocab_set_assignments` · `vocab_words` ·
`word_senses` · `word_synonyms` · `questions` · `exercise_bank_sentences` ·
`question_attempts` · `study_sessions` · `srs_states` · `review_logs` ·
`daily_activity` · `flashcard_marks` · `admin_settings` · `app_config`

Chi tiết từng cột: `BAT-DAU-TAI-DAY.md` §6.

---

## 7. Chuyện đã biết mà chưa xử lý

| Chuyện | Số liệu 26/08/2026 | Có phải lỗi không |
|---|---|---|
| Lượt bài tập/thẻ dở quá 30 ngày | 33 lượt | Không. Em bỏ dở lâu rồi. Cố ý KHÔNG tự huỷ. |
| Buổi có cả dòng cũ lẫn dòng mới | 209 buổi | Đã sửa được từ V16. Số này sẽ tự giảm dần. |
| Khoá ghi của kho | `using (true)` cho mọi bảng | Cố ý. PG chốt không làm chống gian lận — xem §6c. |
| Dấu hoàn tất bậc 5 | 0 từ có dấu | Không. V18 đã chạy, hàm ghi lưu được rồi. Còn 0 vì chưa em nào tới hạn kiểm tra cuối (23 từ ở bậc 5, 0 từ tới hạn). |

---

## 8. Migration nào đã chạy trên kho thật

| File | Đã chạy? |
|---|---|
| V3 → V16 | ✅ đã chạy |
| `V17-MIGRATION-HOAN-TAT-BAC-5-VA-LUU-NGUYEN-KHOI.sql` | ✅ đã chạy (26/08/2026) |
| `V18-MIGRATION-HOAN-TAT-BAC-5.sql` | ✅ đã chạy (26/08/2026) |

**Không còn file SQL nào phải chạy.**

⚠️ Nhưng vẫn giữ nếp cũ cho lần sau: **repo có file KHÔNG có nghĩa kho đã chạy nó.**
Hỏi `select phien_ban_ghi_luot();` trước khi tin bất cứ điều gì.

Đo thật lúc chạy V18 (26/08/2026): trước và sau đều **3657 dòng** `srs_states`, 23 từ
ở bậc 5, 0 từ tới hạn kiểm tra cuối. V18 không sửa một dòng dữ liệu nào — đúng thiết kế.
