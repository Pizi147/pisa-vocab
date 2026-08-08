# KẾ HOẠCH NÂNG CẤP WEBSITE HỌC TỪ VỰNG — PHIÊN BẢN 3 (bản phân tích, chưa sửa code)

Ngày: 19/07/2026. Tài liệu này trả lời 8 mục bạn yêu cầu TRƯỚC KHI viết code. Chưa có dòng code nào được sửa.

---

## 1. PHÂN TÍCH VẤN ĐỀ CỦA HỆ THỐNG HIỆN TẠI

Kết luận quan trọng nhất: **kiến trúc dữ liệu hiện tại không đáp ứng được yêu cầu mới, nên làm lại schema (v3)**. Lý do:

1. **Không có khái niệm "câu hỏi" như một thực thể độc lập.** Hiện tại bài trắc nghiệm/điền từ được sinh ngẫu nhiên lúc chạy, kho câu (exercise_bank_sentences) chỉ là phụ. Vì vậy KHÔNG THỂ thực hiện: "không lặp câu đã đúng" (C1), "đếm số câu còn lại trong kho" (A3, C2), "giới hạn 3 lượt" (B9), "cảnh báo hết câu" (A1, C2).
2. **Không có khái niệm "phiên học".** Tiến độ flashcard/bài tập chỉ nằm trong bộ nhớ trình duyệt lúc đang làm → reload là mất (vi phạm B7, B8).
3. **Mức độ nhớ dựa SM-2 tự đánh giá + 1 lần đúng là lên hạng** — vi phạm A4 (một lần đúng không được coi là nhớ).
4. **Ôn tập hằng ngày chỉ là flashcard tự đánh giá** — ngược với B2/B10 (ôn tập phải là bài tập).
5. **Bài điền từ bắt gõ tay** — ngược B5 (mặc định phải trắc nghiệm).
6. **Giao diện gán bộ từ chật, Tổng quan nghèo thông tin, Lớp và Học sinh tách 2 tab** — A1, A2, A5.
7. **Dữ liệu học sinh cũ (student_progress, review_logs) không chứa đủ thông tin để chuyển đổi sang mô hình mới** (không biết câu nào đã dùng, không có phiên). → Đề xuất: GIỮ từ vựng/lớp/học sinh/kho câu, RESET tiến độ học (bạn đã chấp nhận ở mục F).

## 2. NHÓM YÊU CẦU THÀNH MODULE

| Module | Gồm các yêu cầu | Phụ thuộc |
|---|---|---|
| M1. Schema v3 + config | A4, C1, C2, C3, B7, B8, B9 | Nền của tất cả |
| M2. Engine bài tập (chọn câu, không lặp, lượt, resume) | B5, B8, B9, C1, C2 | M1 |
| M3. Engine SRS & mức độ nhớ | A4, B10, ưu tiên từ (B3) | M1, M2 |
| M4. Student UI | B1, B2, B3, B4, B6, B11, B12 | M2, M3 |
| M5. Admin UI | A1, A2, A3, A5 | M1, M3 |
| M6. Kho câu hỏi + nhập 300 câu | A6 | M1 |
| M7. Cảnh báo & việc cần xử lý | A1, C2 | M2, M6 |
| M8. UX/hiệu năng xuyên suốt | D | mọi module |

## 3. MÂU THUẪN / ĐIỂM CHƯA RÕ (cần bạn chốt — có câu hỏi kèm phương án ở mục 9)

1. **Vai trò của tự đánh giá flashcard (B7) khi B2/B10 nói kết quả bài tập mới là căn cứ chính.** → Cần chốt flashcard ảnh hưởng bao nhiêu % vào mức độ nhớ (đề xuất: 0% — chỉ dùng để định hướng học, xem mục 7).
2. **"Tối đa 3 lượt" (B9/B10/C1)** — 3 lượt tính theo TỪ hay theo BỘ TỪ, theo NGÀY hay theo PHIÊN? Ví dụ ở C1 ("2 ngày → tối đa 6 câu/từ") gợi ý: mỗi lượt mỗi từ dùng 1 câu mới, 3 lượt/ngày. → Đề xuất cụ thể ở mục 7.3.
3. **Loại bài nào tiêu thụ "kho câu"?** Trắc nghiệm nghĩa và nối từ có thể SINH TỰ ĐỘNG từ dữ liệu từ vựng (không bao giờ hết), còn Điền từ & Đồng nghĩa theo ngữ cảnh cần câu trong kho. Nếu TẤT CẢ phải lấy từ kho thì bạn phải soạn rất nhiều câu. → Cần chốt.
4. **Từ đến hạn ôn nhưng kho câu mới đã hết** — C2 nói "làm lại câu cũ nếu hệ thống cho phép". Cho phép khi nào? → Đề xuất: câu đã đúng được phép dùng lại trong ÔN TẬP sau ≥ 7 ngày kể từ lần đúng (câu cũ nhất trước). Cần bạn xác nhận.
5. **Phạm vi reset dữ liệu**: giữ lớp/học sinh/bộ từ/từ/kho câu, xóa tiến độ + lịch sử. Cần xác nhận.
6. **Quy mô dữ liệu** (để thiết kế phân trang): ước tính bao nhiêu lớp, học sinh, từ/bộ, câu/từ? (không chặn kiến trúc, trả lời sau cũng được).

## 4. SITEMAP & LUỒNG NGƯỜI DÙNG MỚI

### Trang học sinh (1 SPA `hoc-sinh.html`, điều hướng bằng hash, không reload)
```
Trang chủ
├── Thẻ "ÔN TẬP HÔM NAY" (nổi bật) ──→ Bài tập ôn tập (mặc định)
│                                      └─ xem flashcard / danh sách từ (không tự chấm)
├── Bộ từ có deadline (sắp/quá hạn: nhãn + icon + màu)
├── Bộ từ được giao không deadline
├── Bộ từ công khai (theo nhóm)
│     Thẻ bộ từ: [nút Flashcard] [nút Bài tập] — bấm phần còn lại → Chi tiết bộ
│       Chi tiết bộ: danh sách từ + progress bar + trạng thái + số câu còn lại
│                    + nút Ưu tiên từng từ + Flashcard/Bài tập đầu trang
│         ├─ Flashcard → chọn chế độ (nghĩa / tiếng Việt / đồng nghĩa / ví dụ) → phiên (resume được)
│         └─ Bài tập → chọn dạng (điền từ TN / trắc nghiệm nghĩa / đồng nghĩa / nối từ) → phiên (resume được)
│               └─ Hoàn thành → màn kết quả → "Làm lượt tiếp (câu sai/bỏ qua)" (tối đa theo quy tắc)
├── Hoạt động gần đây + streak
└── Tiến độ của tôi (lọc theo bộ/thời gian/trạng thái, collapse theo bộ)
```

### Trang quản trị (1 SPA `admin.html` + trang chi tiết học sinh)
```
Dashboard ─ hoạt động 7 ngày theo lớp (expand xem học sinh, bấm tên → trang tiến độ HS)
         ─ khối "CẦN XỬ LÝ": hết câu / sắp hết câu / bộ từ quá hạn / lỗi dữ liệu
Lớp & Học sinh (GỘP 1 TAB) ─ danh sách lớp dạng card, expand từng lớp:
         học sinh + bộ từ đã giao + tiến độ tóm tắt + cảnh báo; thao tác HS ngay tại chỗ
Bộ từ vựng ─ danh sách + nhóm; chi tiết bộ mở DRAWER LỚN (không còn ô chật):
         tab Từ vựng / tab Gán lớp-học sinh (tìm kiếm, chọn nhiều, deadline) / tab Cài đặt
Kho câu hỏi ─ chọn bộ → mỗi từ 1 nhóm collapse (số câu, loại, trạng thái, số lần đã dùng)
         + NHẬP HÀNG LOẠT 300 câu (xem mục 8)
Tiến độ học sinh ─ bộ lọc lớp/bộ/thời gian/trạng thái/dạng bài, chọn nhiều từ thao tác hàng loạt
Cài đặt ─ mật khẩu + BẢNG THAM SỐ SRS (chỉnh được: khoảng ôn, giới hạn lượt, công thức %)
```

## 5. MÔ HÌNH DỮ LIỆU SƠ BỘ (schema v3)

**Giữ nguyên:** `classes`, `students`, `student_class_history`, `vocab_set_groups`, `vocab_sets`, `vocab_set_assignments` (deadline), `vocab_words`, `word_senses`, `word_synonyms`, `admin_settings`.

**Nâng cấp:** `exercise_bank_sentences` → **`questions`**: `id, word_id, kind (cloze_mc | synonym_mc | ...), content jsonb (câu, đáp án đúng, nhiễu tùy chọn), is_active, created_at`. Câu hỏi là THỰC THỂ CÓ ID — nền tảng cho mọi quy tắc C1/C2.

**Bảng mới:**

| Bảng | Vai trò | Cột chính |
|---|---|---|
| `srs_states` | 1 dòng / học sinh / từ — nguồn sự thật duy nhất về mức độ nhớ | `student_id, word_id, stage (0-5), next_review_date, correct_days, lapses, is_priority, is_retired, updated_at` |
| `question_attempts` | mỗi lần trả lời 1 câu | `student_id, question_id (null nếu câu auto-gen), word_id, session_id, result (correct/wrong/skipped), is_first_of_day, answered_at` |
| `study_sessions` | phiên học — cho phép resume | `student_id, set_id, kind (exercise/flashcard/daily_review), mode, round_no, question_order jsonb, current_index, status (in_progress/completed), session_date, extra_rounds_granted` |
| `flashcard_marks` | dấu flashcard trong phiên (B7) | `student_id, word_id, self_rating, session_id, marked_at` |
| `app_config` | tham số SRS chỉnh được | `key, value jsonb` (khoảng ôn, giới hạn lượt, công thức %) |

**Quy tắc đồng bộ (C3):** mọi màn hình chỉ ĐỌC từ 4 bảng `srs_states / question_attempts / study_sessions / questions` — không màn hình nào giữ bản sao riêng. Mỗi lần trả lời 1 câu = 1 giao dịch ghi: attempt → cập nhật session.current_index → (nếu là kết quả đầu ngày của từ) cập nhật srs_states. Client dùng một store trung tâm (module JS `store.js`) cache dữ liệu theo khóa, tự invalidate sau mỗi lần ghi — optimistic update, giữ nguyên scroll/bộ lọc.

**"Số câu còn lại" =** `count(questions WHERE word_id, is_active) − count(DISTINCT question_id đã CORRECT của học sinh đó)`. Câu sai/bỏ qua vẫn nằm trong vòng quay.

## 6. CÁC TRẠNG THÁI TIẾN ĐỘ CỦA 1 TỪ

`Mới (stage 0)` → `Đang học (1)` → `Đang ôn (2-4)` → `Đã thuộc (5)`; kèm cờ `Ưu tiên ⭐`, `Đã tắt 🚫`, `Hết câu ⚠️`. Hiển thị luôn có chữ + icon, không chỉ màu (D).

## 7. ĐỀ XUẤT QUY TẮC SPACED REPETITION (điều chỉnh được trong app_config)

### 7.1. Thang bậc & lịch ôn
Mỗi từ có bậc 0→5, khoảng cách ôn mặc định: **bậc 1: +1 ngày, bậc 2: +3, bậc 3: +7, bậc 4: +14, bậc 5: +30**.

### 7.2. Lên/xuống bậc — CHỈ dựa vào "kết quả đầu ngày"
- **Kết quả đầu ngày (first-of-day)** = kết quả câu ĐẦU TIÊN của từ đó trong ngày (lượt 1). Các lượt làm lại 2-3 chỉ để luyện, KHÔNG tính lên bậc → chặn "đúng 1 lần là nhớ" và chặn cày lượt để lên hạng (A4).
- Đúng đầu ngày, vào đúng/ sau ngày hẹn → **+1 bậc**, hẹn ngày ôn kế theo bậc mới.
- Sai hoặc bỏ qua đầu ngày → **về bậc 1**, ôn lại ngày mai, `lapses +1`. Từ có ≥2 lapses: khi leo lại, khoảng cách nhân 0.7 (quay lại dày hơn).
- **Đã thuộc (bậc 5)** chỉ khi: đạt bậc 5 VÀ có ≥ 4 NGÀY đúng đầu ngày tách biệt (`correct_days ≥ 4`) → đúng tinh thần A4 "nhiều lần ôn tách biệt". Từ đã thuộc vẫn ôn nhắc 30 ngày/lần.

### 7.3. Giới hạn lượt (đề xuất cho khái niệm "tối đa 3 lần" — B9)
- Đơn vị: **lượt bài tập / bộ từ / ngày, tối đa 3 lượt** (theo ngày dương lịch, reset 0h).
- Lượt 1: tất cả từ đến hạn/mới theo lịch, mỗi từ 1 câu CHƯA TỪNG ĐÚNG.
- Lượt 2, 3: chỉ từ sai/bỏ qua ở lượt trước, mỗi từ 1 câu chưa-đúng KHÁC (nếu còn).
- Hệ quả tự nhiên: mỗi từ xuất hiện tối đa 3 lần/ngày, tối đa 3 câu mới/ngày (khớp ví dụ C1: 2 ngày ≤ 6 câu).
- Hết 3 lượt → khóa trong ngày, hiện 4 lựa chọn (liên hệ giáo viên / xem từ / xem flashcard / mai quay lại). Admin có nút **"Cấp thêm lượt hôm nay"** cho học sinh cụ thể (`extra_rounds_granted`).

### 7.4. Không lặp câu đã đúng (C1) & hết câu (C2)
- Câu đã CORRECT: loại vĩnh viễn khỏi vòng chọn của bài tập bộ từ.
- Hết câu chưa-đúng của 1 từ: từ đó gắn cờ ⚠️, KHÔNG tự lặp; học sinh thấy thông báo + 3 lựa chọn; admin nhận cảnh báo ưu tiên cao (từ nào, học sinh nào, bộ nào, đã dùng/còn lại, mức khẩn, hành động đề xuất).
- Riêng ÔN TẬP hằng ngày (đề xuất, chờ xác nhận): nếu từ đến hạn mà hết câu mới → được tái sử dụng câu đã đúng CŨ NHẤT, với điều kiện lần đúng đó cách ≥ 7 ngày. Lý do: không thể để từ đến hạn mà không có gì để ôn.

### 7.5. Vai trò flashcard (đề xuất, chờ xác nhận)
- Flashcard là công cụ HỌC/XEM: lưu dấu "đã xem", tự đánh giá (B7) chỉ dùng để sắp thứ tự ưu tiên trong lượt bài tập đầu tiên (từ tự đánh "khó" xếp trước), **không cộng/trừ vào mức độ nhớ**.
- Trong ôn tập hằng ngày: flashcard chỉ ở chế độ xem, không có nút tự đánh giá (B2/B10).

### 7.6. Từ ưu tiên ⭐ (B3)
- Xếp đầu mọi lượt bài tập; nếu đến hạn trong ≤ 2 ngày tới thì kéo về hôm nay; vẫn tôn trọng giới hạn 3 lượt và không nhân đôi số câu.

### 7.7. Mức độ nhớ % (hiển thị, giải thích được)
`% = 60 × (bậc/5) + 40 × (tỉ lệ đúng đầu-ngày trong 10 ngày ôn gần nhất) − 5 × lapses trong 30 ngày (chặn dưới 0)`.
Mốc: 0-39 đỏ "Cần chú ý", 40-69 cam "Đang tiến bộ", 70-99 xanh "Nhớ khá bền", 100 ✅ "Đã thuộc" (chỉ khi trạng thái = Đã thuộc). Tham số 60/40/5 nằm trong app_config.

## 8. NHẬP CÂU HỎI HÀNG LOẠT (A6 — 300 câu/lần)

Luồng: chọn bộ từ → dán tối đa ~300 dòng, mỗi dòng 1 câu chứa `**từ**` → chọn dạng mặc định → **Phân tích**:
- Đối chiếu từ in đậm với từ trong bộ (khớp cả dạng chia: quy tắc hậu tố s/es/ed/ing/er/est + bảng bất quy tắc phổ biến).
- Bảng xem trước phân loại: ✅ Hợp lệ (tự gán vào từ) / 🔁 Trùng (đã có câu giống trong kho) / ❓ Không tìm thấy từ trong bộ / ⚠️ Nhiều hơn 1 từ đánh dấu / ✖ Sai định dạng.
- Sửa nhanh ngay từng dòng trong màn xem trước (đổi từ gán, sửa câu, đổi dạng, bỏ chọn) → chỉ lưu các dòng hợp lệ, không cho lưu câu gán vào từ không thuộc bộ.
- Xử lý theo lô 50 câu/lần ghi để không nghẽn.

## 9. DANH SÁCH VẤN ĐỀ CẦN BẠN XÁC NHẬN

(4 câu ưu tiên cao nhất được hỏi kèm phương án ngay trong chat — trả lời xong là bắt đầu Giai đoạn 1 được.)

1. Phạm vi reset dữ liệu (mục 3.5).
2. Định nghĩa "3 lượt" (mục 7.3).
3. Vai trò flashcard trong tính nhớ (mục 7.5).
4. Loại bài nào dùng kho câu, loại nào sinh tự động (mục 3.3).
5. Tái sử dụng câu đã đúng trong ôn tập sau ≥7 ngày (mục 7.4) — xác nhận sau được.
6. Quy mô dữ liệu dự kiến (mục 3.6) — xác nhận sau được.

## 10. KẾ HOẠCH TRIỂN KHAI THEO GIAI ĐOẠN

| GĐ | Nội dung | Bàn giao | Cần chạy SQL? |
|---|---|---|---|
| 0 | Chốt 4 câu hỏi ở mục 9 | — | — |
| 1 | Schema v3 + app_config + chuyển kho câu cũ sang `questions`; giữ từ vựng/lớp/HS, reset tiến độ | 1 file SQL duy nhất | CÓ (1 lần, theo quy trình an toàn) |
| 2 | Engine bài tập: chọn câu không lặp, lượt 1-3, resume phiên, điền từ dạng trắc nghiệm, bỏ qua | Student làm bài được end-to-end | Không |
| 3 | Engine SRS: bậc, first-of-day, ôn tập hôm nay bằng bài tập, ưu tiên từ | Ôn tập hằng ngày hoàn chỉnh | Không |
| 4 | Student UI hoàn thiện: trang chủ mới, thẻ bộ từ, chi tiết bộ, tiến độ cá nhân, đã-hoàn-thành | Trang học sinh xong | Không |
| 5 | Admin: Dashboard + cảnh báo, Lớp&HS gộp, drawer bộ từ, trang tiến độ HS mới | Trang admin xong | Không |
| 6 | Kho câu + nhập 300 câu + sửa hàng loạt | Kho câu xong | Không |
| 7 | Rà soát UX/hiệu năng (D), kiểm thử toàn luồng, cập nhật HUONG-DAN, backup Drive, tài liệu bàn giao đầy đủ (mục F) | Bản v3 hoàn chỉnh | Không |

Mỗi giai đoạn bàn giao chạy được độc lập; sau mỗi giai đoạn tôi cập nhật bản sao lưu trên Google Drive.

## 11. YÊU CẦU HIỆU NĂNG & UX ÁP DỤNG XUYÊN SUỐT (D)

SPA hash-routing (không reload trang), store trung tâm + cache, optimistic update có rollback khi lỗi, giữ scroll/bộ lọc/collapse qua mọi thao tác, skeleton loading ngắn, toast không chặn thao tác, xác nhận trước thao tác hàng loạt, drawer lớn thay modal chật, breadcrumb "Lớp X › Học sinh Y › Bộ Z" luôn hiển thị, phân trang/lazy-load cho bảng > 100 dòng, mọi trạng thái có chữ + icon chứ không chỉ màu.
