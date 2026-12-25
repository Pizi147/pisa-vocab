# Bàn giao D2b — hạn nộp với từ chờ duyệt, câu nghe khi máy không phát tiếng
Nhánh `claude/d2b` (từ `claude/compassionate-rubin-t1n5qm`, 9259f38). Không PR, không tăng CACHE, không file SQL mới. Kế hoạch: mục "Đợt nhỏ D2b" cuối `docs/superpowers/plans/2026-12-25-dot-2-so-khop.md`. Luật: `docs/nhat-ky-luat.md` mục 6a-d2b-25-12.

## Đã xong
| Mục | Nay |
|---|---|
| D2b-1 | `isWordDoneForDeadline` = `laTuDaHoc`. Đã học rồi xin nghỉ → xong; chưa học / máy đẩy → chưa xong. Mọi nơi gọi đổi theo, không sửa admin.html: Ôn hôm nay, Tồn đọng, chuông, Việc cần làm (dòng bộ), trang một em |
| D2b-2 | "xem từ bằng chữ" → câu không tính gì. Chữ: "(câu này sẽ không tính)" · "Từ cần gõ: … · câu này không tính" · nút Bỏ qua thành "Sang câu sau (không tính)" · gõ rồi bấm Kiểm tra: khung trung tính "Em đã xem chữ — câu này không tính" |

## Sau người dùng thử (X1–X6) — nhánh đã gộp bản điều phối (CACHE v201, 8ccd1a1)
| Mục | Nay |
|---|---|
| X1 | Ô "Từ đã thuộc" trang một em và trang lớp: em xin nghỉ từ bậc 5 thì không tụt (`congTuVaoSo` đếm đã thuộc trước nhánh chờ duyệt). Có từ trước D2b |
| X2 | NaN%: web giả không điền `stage` mặc định khi em xin nghỉ một từ chưa có dòng. Kho thật `stage not null default 0` nên không gặp. Sửa web giả (`mo-web-gia.js`) + `memoryPercentV3` coi thiếu bậc là 0 |
| X3 | Đầu danh sách mục hỏi `tuConLai` như thẻ mục; ô đổi tên "Đã làm hôm nay" → "Đã ôn hôm nay". Cảnh thật: từ làm đúng ở bài tập thì bài ôn vẫn còn đòi → "còn 1 từ" là đúng, "còn 0" là sai. Có từ trước D2b |
| X4 | Danh sách mục có nhãn "chờ thầy/cô duyệt" |
| X5 | Màn kết quả: "N câu không tính — em đã xem từ bằng chữ." |
| X6 | Đã đạt sẵn: chạm lệch ±15 px dọc vẫn trúng link. Chỉ thêm phép canh, không sửa mã |
| D1 A7 | KHÔNG tái hiện: chạy riêng 3/3 xanh, ép thêm 10 tiến trình ngốn CPU 3/3 xanh. Phép cũ ngủ cứng 1,2 giây và nuốt lỗi bấm hụt → nay chờ đúng điều kiện, điều đòi giữ nguyên |

## Cách làm D2b-2 và lý do
- Dạng nghe chỉ có ở bài tập trong bộ, không có trong bài ôn → đánh dấu ở ô không đụng tới mục ôn.
- `sangCauXemChu` (engine3.js): ô đổi `word_id` → `xem_chu`, và sang câu, trong MỘT lệnh cập nhật buổi (qua `advanceSession`). Kho chỉ đòi lượt ở ô còn `word_id` (`phien_con_thieu`, V16) nên buổi đóng được ở v26 lẫn v27. Khác `ghiTuHongVaoPhien` (hai lệnh, có danh sách "thiếu nội dung"): một lệnh thì mất mạng giữa chừng không để lại nửa chừng.
- Gửi lại không nhảy hai câu: lệnh chỉ nhận khi `current_index` còn nhỏ hơn câu kế.
- Không cất câu này vào "câu chờ gửi": không có kết quả nào để mất. Mất mạng rồi tải lại thì em đứng ở câu đó, vẫn là đã xem.
- `advanceSession` nay có hạn 8 giây (`coHan`) → mạng treo thì nút Thử lại gửi lại được. Đổi này chung cho mọi nơi gọi (nối từ, Bỏ qua từ chưa học, câu hỏng).
- Sửa kèm: ở câu vừa trả lời xong, bấm "xem từ bằng chữ" từng đánh dấu nhầm câu KẾ TIẾP là đã xem.

## Phép thử (đỏ trên mã cũ → xanh, trừ chỗ ghi)
- D2b 1 logic (`kiem-thu.js`) · D2b 2, 4, 5 trình duyệt ở kho v26 + v27, D2b 6 ở v26 (`kiem-thu-d2-e.js`) · kịch bản nhiều ngày `xinNghiRut` thêm bước soi từ bị kéo vào bài.
- D2b X1–X5 trình duyệt, đỏ → xanh.
- Canh giữ, vốn đã xanh: D2b X6 · D2b 3 (xin nghỉ từ chưa học không né được hạn) · D2b 7 (kho PostgreSQL thật đóng buổi có ô `xem_chu`).

Review Focus: 1 → D2b 3 · 2 → D2b 1, 3 · 3 → D2b 5 · 4 → D2b 6 · 5 → D2b 2.

## Phép cũ đã đổi vì luật đổi
- `kiem-thu.js`: "cờ auto_qua_han: 7 trường hợp" (nay 8) · phép gửi lời xin nghỉ (vế hạn nộp theo bậc của từ) · "hạn nộp: từ ĐANG CHỜ DUYỆT vẫn tính là CHƯA XONG" → D2b 1.
- `kiem-thu-d2-e.js`: "D2 B11" (xem chữ = Bỏ qua) bỏ, thay bằng D2b 4–6.
- `kiem-thu-d2-e.js` "D2 B9": cảnh dựng cũ nhờ bộ trễ hạn kéo từ đã học vào Ôn hôm nay; nay từ ấy hẹn trước 4 ngày. Điều phép đòi giữ nguyên.
- `kiem-thu-d1-e.js`: `moEm` nhận thêm `kho`.

## Điều chưa chắc
1. "Đã xem chữ" nhớ theo tab (như đợt trước): đóng hẳn tab rồi mở lại thì câu ấy như chưa xem, em gõ đúng vẫn được tính.
2. Lượt xem chữ mọi câu vẫn là một lượt đã xong ("Xong lượt 1", 0 / 0 / 0, "chưa có câu nào được chấm"). Dạng nghe không giới hạn lượt nên em không mất gì.
3. Mục quá hạn đã xong lượt 1 mà còn từ sai: đầu danh sách ghi "còn 1 từ" (bằng thẻ mục), còn dòng từ ấy ghi "đã ôn hôm nay" (lượt 2 không bắt buộc — luật V3).
4. Chưa thử trên điện thoại thật.

## Kiểm
`node kiem-thu/kiem-thu-d2-e.js "D2b"` (~20 giây) · `node kiem-thu/kich-ban-chay-tay.js xinNghiRut` · `REQUIRE_SQL=1 REQUIRE_BROWSER=1 npm run test:ci` · `npm run test:mobile:goi`.
Kết quả lần cuối (mã thoát 0 cả năm): logic 1325 · SQL 186 · trình duyệt 455 · sao lưu 15 · bản gói 455, 0 lỗi. Bốn phần của `test:ci` chạy riêng từng lệnh, cùng lúc; logic / SQL / sao lưu chạy trước lần sửa cuối (chỉ đổi cảnh dựng của phép trình duyệt "D2 B9"), hai bộ trình duyệt chạy sau.
Ảnh 390 sáng + tối (trước khi xem chữ · sau khi xem · sau khi gõ) đã xem, không lưu trong repo.
