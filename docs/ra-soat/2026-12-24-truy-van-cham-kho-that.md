# Kết quả SOI-TRUY-VAN-CHAM.sql trên kho thật — PG chạy 24/12/2026 (bước 9)

Đếm từ 10/12/2026 (14 ngày, sau lần reset trước). "dong_moi_lan = 1" vì PostgREST gói kết quả thành 1 dòng JSON.
Lần trước: `2026-12-10-truy-van-cham-kho-that.md`.

| # | TB ms | số lần | tổng giây | câu |
|---|---|---|---|---|
| 1 | 18.8 | 1713 | 32.2 | RPC ghi_luot_tra_loi_v15 (em trả lời một câu) |
| 2 | 172.6 | 119 | 20.5 | RPC tom_tat_tu_cua_em (p_student, p_tu_fod) |
| 3 | 26.1 | 295 | 7.7 | question_attempts word_id,result,answered_at,… |
| 4 | 17.3 | 438 | 7.6 | question_attempts word_id,result,answered_at |
| 5 | 342.6 | 13 | 4.5 | RPC tom_tat_luot_theo_ngay (p_tu) |
| 6 | 347.3 | 10 | 3.5 | tom_tat_noi_dung_tu() |
| 7 | 17.0 | 143 | 2.4 | vocab_words id,term,phonetic,set_id + … |
| 8 | 25.6 | 81 | 2.1 | RPC lay_hoac_tao_phien (study_sessions) |
| 9 | 23.0 | 77 | 1.8 | questions where word_id = any, is_active |
| 10 | 21.8 | 75 | 1.6 | question_attempts word_id where student_id |
| 11 | 202.6 | 8 | 1.6 | vocab_words id,set_id + questions |
| 12 | 9.4 | 161 | 1.5 | question_attempts word_id,question_id,exercise_kind |
| 13 | 11.6 | 120 | 1.4 | srs_states.* where student_id |
| 14 | 132.5 | 10 | 1.3 | srs_tat_ca() (trạng thái từ cả trường) |
| 15 | 283.5 | 4 | 1.1 | RPC fod_gan_day (p_tu, p_so) |
| 16 | 249.0 | 4 | 1.0 | tom_tat_tong_quan() |
| 17 | 41.6 | 23 | 1.0 | vocab_words id,term,phonetic,set_id + … |
| 18 | 315.8 | 3 | 0.9 | RPC cau_dung_gan_day (p_tu, p_gop) |
| 19 | 870.5 | 1 | 0.9 | study_sessions.* cả bảng (một lần) |
| 20 | 22.8 | 38 | 0.9 | question_attempts word_id,session_id,answered_at |

## Đọc kết quả
- Kho tính nhanh: không câu nào trung bình quá 0,9 giây; ghi một câu trả lời của em 0,019 giây. Tổng thời gian kho làm việc 14 ngày ≈ 95 giây.
- So với 10/12: câu nặng nhất cũ (`vocab_words.* + word_senses`, 0,18 s × 13.703 lần = 2.460 s) đã biến khỏi danh sách — nhờ các đợt tốc độ trước (V21–V25, đệm, đọc gọn).
- Chỗ còn chậm trên 3G (chuông thầy 15,7 s, Tiến độ em 4,9 s — đo ở vòng 2b H) **không do kho tính chậm** mà do **gửi nhiều dữ liệu qua mạng**:
  `srs_tat_ca()` chỉ 0,13 s ở kho nhưng trả trạng thái từ của cả trường (~640 KB nén); Tiến độ em đọc mọi lượt trả lời từ ngày đầu (#3, #4, #10, #20 mỗi câu ~20 ms ở kho).
- → B16 đúng hướng: gom số sẵn trên kho, chỉ gửi kết quả nhỏ (H-2 theo em cho trang thầy, H-3 theo từ cho Tiến độ em).
- Lưu ý: số liệu là của bản web đang chạy trên Netlify (chưa có v194–v196).
