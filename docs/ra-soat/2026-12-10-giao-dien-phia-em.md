# Rà soát giao diện phía học sinh — 10/12/2026 (U1)

Lời PG: "Rà soát tiếp lỗi giao diện, cải thiện tốc độ website, đề xuất cải thiện cho tôi".

Cách rà: chụp mọi màn của em ở 360 / 390 / 844 ngang / 1366, sáng + tối
(`kiem-thu/chup-man-hinh.js`), thêm máy dò `DO=1` đo tự động: nút < 44px, tràn ngang,
chữ bị cắt, tương phản chữ < 4.5:1. Thêm cảnh khó: tên em rất dài, tên bộ rất dài,
bộ 0 từ, bộ 80 từ, mạng lỗi.

Kết quả đo: **không có chữ nào dưới 4.5:1** (cả nền sáng lẫn tối), **không màn nào tràn
ngang**. Lỗi tìm thấy chủ yếu là vùng chạm nhỏ và vài chỗ "bấm mà không ăn".

## Đã sửa

| # | Màn | Trước (em thấy gì) | Sau | Phép thử |
|---|-----|--------------------|-----|----------|
| 1 | Tiến độ | Biểu đồ trên điện thoại cuộn ngang nhưng mở ở ngày CŨ nhất — hôm nay bị khuất, phải vuốt mới thấy | Mở sẵn ở ngày mới nhất (mép phải) | U1 · biểu đồ |
| 2 | Tiến độ | Chạm ô "?" cạnh "Đạt chuỗi", "Ngày học" không hiện gì (lời giải chỉ hiện khi rê chuột) | Chạm là hiện lời giải ở thanh báo dưới màn; vùng chạm 44px | U1 · ô "?" |
| 3 | Tiến độ | Chạm đúng biểu tượng 🔥/⚠/🏆 trong chip "Cần ôn / Còn yếu / Nhớ tốt" thì không lọc | Chạm chỗ nào trong chip cũng lọc | U1 · chip |
| 4 | Tiến độ | Chip lọc và chip 7/14 ngày chỉ báo "đang chọn" bằng màu | Có thêm aria-pressed cho máy đọc màn hình | U1 · chip |
| 5 | Chi tiết bộ, danh sách ôn | Nút loa 40×40, "Đã thuộc" / "Ưu tiên" cao 40px | 44px | U1 · vùng chạm |
| 6 | Trang chủ, Tiến độ | Dòng thư mục ("PISA 1 bộ", "IELTS") cao 25–36px | 44px | U1 · vùng chạm |
| 7 | Tiến độ | Chip 7 ngày / 14 ngày / 1 tháng cao 40px | 44px | U1 · vùng chạm |
| 8 | Chi tiết bộ | Ô tìm từ cao 42px | 44px | U1 · vùng chạm |
| 9 | Đường dẫn (Trang chủ › Ôn tập) | Liên kết chữ nhỏ, vùng chạm 18px | Vùng chạm 44px, chữ và bố cục giữ nguyên | U1 · vùng chạm |
| 10 | Menu tài khoản | "Chơi đoán từ" cao 31px | 44px | U1 · vùng chạm |
| 11 | Đăng nhập / đăng ký | "Đăng ký tại đây", "Quay lại đăng nhập" cao 23px | 44px, bố cục giữ nguyên | U1 · đăng nhập |
| 12 | Đoán từ | "Về trang học" và nút sáng/tối cao 36px | 44px | U1 · đăng nhập |
| 13 | Trang chủ khi mất mạng | Dòng "Chưa tải được dữ liệu — bấm Thử lại ở băng phía trên" chui dưới chip "5 ngày" và tràn khỏi màn 32px (cả trang lắc ngang) | "· chưa tải được" gọn cạnh lời chào; băng phía trên vẫn giải thích đủ | U1 · mạng lỗi |

Ảnh trước / sau (360px, nền sáng): [biểu đồ Tiến độ](anh-u1/tien-do.png) · [trang chủ khi mất mạng](anh-u1/mang-loi.png) · [nút Đã thuộc / loa](anh-u1/chi-tiet-bo.png).
Sau khi sửa, máy dò `DO=1` không còn cảnh báo nào ở trang chủ, chi tiết bộ, Tiến độ, mạng lỗi.
Còn lại, cố ý chưa sửa: nút "Dừng" ở Đoán từ (36px, phép thử cũ cho phép để khỏi chạm nhầm lúc chơi), nút thường 41px (Thử lại, Chơi lại) — nâng cả hệ nút là đổi lớn, xin thầy quyết cùng U2.

## Đề xuất — cần thầy quyết (xếp theo lợi ích)

### 1. Trạng thái "Đang tải..." → khung chờ xám
- **Hiện nay:** mỗi màn (trang chủ, chi tiết bộ, Tiến độ, Ôn tập) hiện một dòng chữ
  "Đang tải..." rồi nội dung đổ xuống đẩy cả trang. Mạng 3G yếu thì em nhìn chữ ấy 2–4 giây
  và trang "nhảy" khi xong.
- **Đề xuất:** dùng khung chờ xám đúng hình thẻ thật (web đã có sẵn kiểu này ở trang thầy).
- **Lợi ích:** cảm giác nhanh hơn, không nhảy bố cục, em biết sắp hiện gì.
- **Công sức:** vừa (chạm phần nạp dữ liệu — làm sau khi T1 tốc độ xong để khỏi đụng nhau).

### 2. Chi tiết bộ: thu gọn mỗi dòng từ
- **Hiện nay:** mỗi từ chiếm ~160px vì có cả hàng nút "Đã thuộc" / "Ưu tiên" riêng. Bộ 80 từ
  dài hơn 12.000px — em cuộn rất lâu mới tìm được từ.
- **Đề xuất:** dồn hai nút vào một nút "⋯" bên phải dòng (hoặc chỉ hiện khi chạm vào từ).
- **Lợi ích:** màn hình thấy gấp đôi số từ; bớt nút trùng lặp.
- **Công sức:** vừa.

### 3. Tên bộ dài bị cắt ở trang chủ
- **Hiện nay:** thẻ bộ cắt tên ở dòng 2 ("CP.FT130 - AUG W1 — Từ vựng chủ đề môi trường và
  biến đổi k…"). Trên điện thoại không có cách xem đủ tên.
- **Đề xuất:** (a) cho xuống 3 dòng, hoặc (b) thầy đặt thêm "tên ngắn" cho bộ khi soạn.
- **Lợi ích:** em nhận ra đúng bộ thầy giao, nhất là khi nhiều bộ cùng mã đầu.
- **Công sức:** (a) nhỏ · (b) vừa (thêm ô ở trang thầy).

### 4. Biểu đồ Tiến độ trên điện thoại: mặc định "7 ngày"
- **Hiện nay:** điện thoại mở sẵn 14 ngày, biểu đồ rộng 620px nên phải cuộn ngang
  (đã sửa để mở ở hôm nay, nhưng vẫn cần cuộn mới thấy tuần trước).
- **Đề xuất:** màn hẹp mặc định 7 ngày — vừa khít một màn, không cuộn. Em vẫn bấm 14 ngày / 1 tháng được.
- **Lợi ích:** nhìn một phát thấy cả tuần, không thanh cuộn.
- **Công sức:** nhỏ.

### 5. Ô "?" thành dòng giải thích bung ra tại chỗ
- **Hiện nay (sau sửa):** chạm "?" hiện lời giải ở thanh báo đáy màn 3 giây rồi tắt.
- **Đề xuất:** chạm "?" bung một dòng chữ nhỏ ngay dưới ô, chạm lần nữa thì gập.
- **Lợi ích:** em đọc chậm vẫn kịp; không phải nhìn xuống đáy màn.
- **Công sức:** nhỏ (đụng engine3.js dùng chung với trang thầy — cần U2 đồng ý).

### 6. Mạng lỗi: bỏ chữ kỹ thuật, một băng báo chung
- **Hiện nay:** mất mạng thì Tiến độ in nguyên "TypeError: Failed to fetch" cho em đọc, và ô biểu đồ
  để trống không lời; mỗi khối báo lỗi một kiểu.
- **Đề xuất:** một băng "Mất kết nối — bấm Thử lại" ở đầu trang, câu tiếng Việt dễ hiểu.
- **Lợi ích:** em biết ngay là do mạng, không tưởng mình làm sai.
- **Công sức:** vừa.

### 7. Bộ chưa có từ nào vẫn mời "Flashcard / Bài tập"
- **Hiện nay:** mở bộ 0 từ vẫn thấy nút đậm "Flashcard" và "Bài tập"; bấm vào không có gì để học.
- **Đề xuất:** ẩn hai nút, chỉ để "Bộ này chưa có từ — thầy cô sẽ thêm sau".
- **Lợi ích:** em không bấm vào ngõ cụt. **Công sức:** nhỏ.

### 8. Tên em rất dài chiếm 6 dòng ở đầu trang chủ
- **Hiện nay:** tên dài (vd 6 chữ) bị ép vào cột hẹp cạnh chip chuỗi + nút ⓘ, xuống 6 dòng, đẩy
  "Ôn tập hôm nay" xuống dưới màn ở 360px.
- **Đề xuất:** chỉ hiện tên gọi (2 chữ cuối, "Khánh Linh"), hoặc đưa chip chuỗi xuống dưới tên.
- **Lợi ích:** nút việc chính luôn thấy ngay khi mở web. **Công sức:** nhỏ (thầy chọn cách).

### 9. Màn làm bài: số câu "4/12" kèm chữ
- **Hiện nay:** góc phải chỉ có "4/12"; em lớp nhỏ đôi khi hiểu là điểm.
- **Đề xuất:** "Câu 4/12".
- **Lợi ích:** rõ nghĩa. **Công sức:** nhỏ (cần thầy duyệt chữ).
