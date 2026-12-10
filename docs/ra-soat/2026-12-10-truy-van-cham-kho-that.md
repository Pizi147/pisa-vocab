# Kết quả SOI-TRUY-VAN-CHAM.sql trên kho thật — PG chạy 10/12/2026

Lưu ý: pg_stat_statements cộng dồn từ lần reset gần nhất (có thể gồm cả web bản cũ). "dong_moi_lan = 1" vì PostgREST gói kết quả thành 1 dòng JSON.

| # | TB ms | số lần | tổng giây | câu (180 ký tự đầu) |
|---|---|---|---|---|
| 1 | 179.6 | 13703 | 2460.5 | vocab_words.* + word_senses ($8) |
| 2 | 31.1 | 11579 | 360.6 | question_attempts student_id,result,answered_at |
| 3 | 148.3 | 1539 | 228.2 | vocab_words id,set_id + questions ($5) |
| 4 | 41.3 | 5418 | 223.6 | questions id,word_id,sense_id,is_active |
| 5 | 14.3 | 15562 | 222.3 | RPC p_student,p_session,p_word,p_question,p_kind,p_res… (ghi lượt) |
| 6 | 259.9 | 669 | 173.9 | vocab_words.* + word_senses + questions ($10) |
| 7 | 26.1 | 4920 | 128.3 | question_attempts word_id,result,answered_at,… |
| 8 | 100.8 | 1234 | 124.4 | RPC p_student,p_tu_fod |
| 9 | 53.3 | 1459 | 77.7 | question_attempts student_id,question_id,exercise_kind |
| 10 | 17.6 | 3490 | 61.5 | question_attempts student_id,result,answered_at |
| 11 | 149.0 | 398 | 59.3 | vocab_words.* + word_senses + questions ($10) |
| 12 | 2.9 | 20009 | 57.1 | INSERT question_attempts |
| 13 | 156.1 | 361 | 56.3 | RPC p_tu (tom_tat_luot_theo_ngay?) |
| 14 | 32.4 | 1733 | 56.1 | vocab_words id,term,phonetic,set_id + word_senses |
| 15 | 33.4 | 1501 | 50.1 | question_attempts student_id,word_id,result |
| 16 | 14.5 | 3174 | 45.9 | vocab_words.* + word_senses + questions ($10) |
| 17 | 157.8 | 278 | 43.9 | tom_tat_noi_dung_tu() |
| 18 | 15.8 | 2372 | 37.5 | srs_states id,student_id,word_id,stage,… |
| 19 | 17.2 | 2083 | 35.8 | questions id,word_id,is_active order by id |
| 20 | 8.0 | 4065 | 32.5 | question_attempts word_id,result,answered_at |

Chỉ mục đã có: vocab_words(set_id), word_senses(word_id), word_synonyms(sense_id), questions(word_id), question_attempts(student_id,word_id), (student_id,answered_at), (student_id,question_id).
