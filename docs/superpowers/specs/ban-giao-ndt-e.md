# Bàn giao — NDT E (trang em, sửa theo lượt người dùng thử đầu)

Nhánh `claude/ndt-e` từ `claude/compassionate-rubin-t1n5qm` · kế hoạch `docs/superpowers/plans/2026-12-24-sua-theo-nguoi-dung-thu.md` (mục E) · không PR, không tăng CACHE.

## Đã xong
- **E1 (A2, A3, B3)**: `luuCau` (hoc-sinh.html) là đường lưu chung cho chọn / gõ / nối: "Đang lưu…" dưới câu, 4,5 giây chưa xong thì hiện thẻ Thử lại, mỗi câu một lượt gửi đang bay. `bangThuLai`: nút khoá "Đang thử lại…", hụt nữa thì "Vẫn chưa có mạng — em thử lại sau ít phút nhé.". Tải hụt Trang chủ thì gỡ khung chờ. engine3: `coHan` cắt lượt treo sau 8 giây rồi gửi lại; bỏ toast "Mạng chập chờn" vì đè nút Thử lại trên điện thoại.

- **Thêm vào A2** (điều phối nhắn, mục 1 của `docs/ra-soat/2026-12-25-click-path-hoc-sinh.md`): phần ôn tải hụt rồi thử lại được → nút "Ôn tập hôm nay" vào thẳng bài. Gốc: nhánh lỗi gán đè `onclick`, nhánh tải được không trả lại `ctaGo`.
- **E2 (A1, A5)**: `chartSvg` vẽ theo bề rộng khung thật (`opts.rong`): "7 ngày" vừa màn 360–390, chữ 12px là 12px thật (trước co còn ~8px). Tràn thì có dòng "Vuốt ngang để xem các ngày trước"; đổi bề ngang / xoay máy thì vẽ lại. Trang thầy dùng chung: trên điện thoại biểu đồ nay cũng mở ở ngày mới nhất. Chữ phụ trang em ≥ .85rem.
- **E3 (A4)**: gốc là `:hover` — câu mới hiện ngay dưới con trỏ / ngón tay vừa bấm. Ô chỉ sáng khi chuột thật sự di (`.choices.re`).
- **E4**: A6 `xongThiLamGi(true)` không nói lại câu đã có ở nút (Trang chủ + màn xong bài) · A7 gốc: `st.learned` bỏ qua từ đã cho nghỉ / chờ duyệt, nay theo đúng số "đã học/tổng"; bộ học đủ → "Xem lại" kể cả khi còn từ phải ôn · B1 "Làm từ trễ trước" · B5 "Học thêm N từ mới…".
- **B2 chọn (b)**: đếm đúng, luật hỏi từ yếu 2 câu (`needsExtraDrill` trong `buildReviewItems`). Đầu bài ôn ghi "Câu 1/3 · 2 từ" khi số câu khác số từ; bằng nhau thì chỉ "Câu 1/3".

## Sửa theo code-review bản gộp (25/12)
- **CR 1**: em thoát bài lúc câu còn đang lưu → `luuCau` nay vẫn gọi `danhDauBucketsCu` khi lượt đó xong muộn.
- **CR 2**: đã dựng thật hai lượt cùng biên nhận chạy song song (kiem-thu-sql.js). Từ chưa trả lời hôm nay: hàm kho tự trả kết quả cũ. Từ ĐÃ trả lời hôm nay: hàm ném 23505 (lệnh chèn thứ hai nằm trong nhánh bắt lỗi). `ghiLuotNguyenKhoi` gặp trùng biên nhận thì hỏi lại đúng một lần → nhận kết quả đã lưu. Không đụng `sql/`.
- Đã gộp nhánh điều phối (CACHE v198, không tăng thêm).

## Phép thử cũ phải chỉnh (vì thầy duyệt chữ mới / đổi cấu trúc)
- `VÒNG 2 C: B6` cấm chữ "từ trễ" ở trang em → cho qua đúng cụm "làm từ trễ trước" (lời thầy duyệt 24/12).
- `kich-ban-ngay.js`: câu "cần ít nhất N từ đang học" → câu B5 mới.
- "LƯU XONG MỘT CÂU là phải tính lại": canh qua `luuCau`.

## Còn lại
Không. Chờ điều phối gộp lại phần CR.

## Chưa chắc / cho điều phối
- B1 + B2: nút lớn đếm từ của CẢ các mục ("3 từ"), bài đầu chỉ là mục từ trễ (vd "Câu 1/1"). Đầu bài đã nói "làm từ trễ trước" nhưng hai số vẫn khác nhau ở ca này; nhờ người dùng thử xem có còn khó hiểu.
- A5: chưa nâng nhãn thanh dưới (12,5px), dấu "?" và số % trong thanh mức nhớ — cùng ngoại lệ trang thầy đang dùng.
- B3: mốc 4,5 giây đo trên mạng giả; mạng 4G yếu thật cần máy thật.

## Lệnh kiểm
`npm run dong-goi` · `npm test` · `npm run test:mobile:goi` (khối `NDT E` cuối `kiem-thu/kiem-thu-mobile.js`)
