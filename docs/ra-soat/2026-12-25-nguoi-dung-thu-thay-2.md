# Người dùng thử — Thầy, nhóm "Lớp & Học sinh" (25/12/2026)

Vai: thầy · máy tính 1366 (thêm một lượt điện thoại 390 và một lượt nền tối) · web giả cổng 8304.
Ảnh: `/tmp/claude-0/s/248536763626/scratchpad/ndt-thay-2/` (98 ảnh).
Theo đề bài, báo cáo này không nói về bảo mật hay mật khẩu.

## 1. Tóm tắt

- 13 tình huống, đều ở vai thầy (T-03, T-08, T-09, T-11 và 9 tình huống thêm: lớp, học sinh, sắp xếp, bấm hai lần, đăng nhập em bị khóa, nền tối). Kê được 113 nút / ô / liên kết, bấm 81.
- Chạy khoảng 16 phút bấm và 10 phút ghi.
- Đáng lo nhất: bấm **Lưu thứ tự** lớp thì web báo "Đã lưu thứ tự lớp" mà dãy lớp vẫn y như cũ, phải tải lại trang mới đổi. Ô **Đặt level cho lớp** nhận cả "9" lẫn "abc". Thêm lớp trùng tên và thêm em trùng **tên đăng nhập** (an01) đều không bị chặn.

## 2. Từng tình huống

### T-03 · thầy · 1366 — Xem lớp và học sinh
- **Làm gì**: Tổng quan → Lớp & Học sinh. Bấm từng chip lớp, mở "4 bộ đã giao", bấm ••• của lớp, ••• của em, ô Mật khẩu, ô Sắp xếp (đủ 5 lựa chọn), tên em, nút Tiến độ của lớp và của em, thanh "Vừa xem".
- **Thấy gì**: bảng gọn, không tràn ngang (T-03-2full.png). Cột Hoạt động 7 ngày ghi "im ắng 2 ngày", "chưa học lần nào". Mật khẩu hiện `••••••`, bấm thì lộ, bấm lần nữa thì ẩn lại (T-03-31.png).
- **Đánh giá**:
  - ổn: bảng, nhãn hoạt động, nút Tiến độ, tên em dẫn đúng vào chi tiết em, nút quay lại của trình duyệt về đúng lớp.
  - sai: lớp mới chưa có em nào mà ghi "cả lớp đều đặn" (T-03-15.png). Chưa có em thì phải nói là chưa có em.
  - sai: số em không khớp giữa các chỗ. Chip Lớp 9B2 ghi **4**, trang Tiến độ ghi "1 học sinh · 3 đã khóa", Báo cáo tuần ghi "Lớp 9B2 (1 em)" (T-03-54.png, T-11-8.png). Chip đang đếm cả em đã khóa mà không ghi ra.
  - sai: ngưỡng "im ắng" mỗi chỗ một số. Chú thích trên nhãn lớp ghi "từ 5 ngày trở lên", chú thích chip ghi "≥ 7 ngày" có chỗ lại ghi "nghỉ từ 7 ngày", trang Tiến độ và Tổng quan ghi "≥ 3 ngày". Em vừa tạo mấy phút cũng bị tính là "1 em im ắng" (T-03-30.png).
  - khó: bấm nhãn "N em im ắng" thì không ra gì, dù nhìn như một cái nút.
  - khó: nút **Sắp xếp → Nợ nhiều từ nhất** xếp em "không tồn bài" lên trên em có "2 đến hạn". **Tên A → Z** xếp theo họ (Nguyễn Hoàng… trước Nguyễn Văn An), trong khi danh sách lớp ở Việt Nam thường xếp theo tên.
  - khó: em đã khóa bị làm mờ cả dòng xuống còn một nửa, chữ tên và chữ "đã khóa" khó đọc. Tôi đo được độ tương phản khoảng 2:1, chữ 13 px (T-09-4.png, nền tối T-03-48.png).
  - sai: lớp đã xóa vẫn nằm trên thanh "Vừa xem". Bấm vào thì web lặng lẽ nhảy sang trang Tiến độ, không nói gì.
  - thiếu: sau khi lưu (đổi tên lớp, đặt level), khối "4 bộ đã giao" đang mở bị gập lại.
- **Mức**: (a) cho "cả lớp đều đặn", chip đếm cả em khóa, dòng khóa mờ quá, Vừa xem giữ lớp đã xóa · (b) cho ngưỡng im ắng, cách xếp "Nợ nhiều từ", "Tên A → Z".

### Thêm · thầy · 1366 — Thêm lớp (bỏ trống, trùng tên, tên rất dài)
- **Làm gì**: Thêm lớp → bấm "+ Thêm lớp" khi để trống → gõ "Lớp 9B2" (trùng với lớp đang có) → gõ một tên dài 95 chữ → gõ "Lớp 10C3 Tối" kèm mô tả và level 6.0, rồi bấm nút hai lần thật nhanh.
- **Thấy gì**: để trống thì báo "Nhập tên lớp", tốt. Tên trùng vẫn tạo được, thành hai chip "Lớp 9B2" (T-03-14.png). Tên dài vẫn vừa chip ở máy tính, sang điện thoại thì xuống 3 dòng (T-03-19.png, T-11-2full.png). Bấm hai lần không sinh lớp đôi.
- **Đánh giá**:
  - sai: không chặn tên lớp trùng. Thầy sẽ không biết chip nào là lớp thật.
  - sai (chữ): "Đã thêm lớp Lớp 9B2" bị lặp chữ "lớp".
  - khó: thêm xong vẫn đứng ở lớp cũ, không nhảy sang lớp mới.
  - ổn: bấm hai lần không sinh lớp đôi.
- **Mức**: (a).

### Thêm · thầy · 1366 — Đổi tên lớp
- **Làm gì**: ••• lớp → Sửa tên lớp → xóa hết chữ → Lưu. Rồi đổi thành "Lớp 8A1 Sáng", bấm Lưu hai lần.
- **Thấy gì**: để trống mà bấm Lưu thì hộp đóng luôn, tên giữ như cũ, không có lời nào (T-03-6.png). Đổi tên thật thì thấy "✓ đã đổi tên lớp" (T-03-7.png).
- **Đánh giá**:
  - sai: tên để trống mà hộp đóng im lặng, thầy tưởng đã lưu.
  - sai (chữ): menu ghi "Sửa tên lớp" mà tiêu đề hộp lại ghi "Đổi tên lớp".
  - ổn: bấm hai lần không lỗi.
- **Mức**: (a).

### Thêm · thầy · 1366 — Đặt level cho lớp
- **Làm gì**: ••• lớp → Đặt level cho lớp → gõ "9" → Lưu. Rồi gõ "abc" → Lưu. Rồi gõ lại 5.5. Cuối cùng để trống → Lưu (để xóa level).
- **Thấy gì**: hộp ghi "Level mặc định (4.0 – 7.5)" mà vẫn nhận "Level 9" và "Level abc" ngay trên đầu lớp (T-03-9.png, T-03-10.png). Để trống thì xóa được level.
- **Đánh giá**:
  - sai: không kiểm khoảng 4.0–7.5, nhận cả chữ.
  - khó: ở đây phải gõ tay, còn ở hộp Thêm lớp, Thêm học sinh và ở dòng em thì lại chọn từ danh sách. Hai kiểu khác nhau.
- **Mức**: (a).

### Thêm · thầy · 1366 — Xóa lớp
- **Làm gì**: xóa lớp trùng tên (chưa có em). Mở Xóa lớp ở 9B2 (có 4 em), xem rồi bấm Esc. Xóa lớp 10C3 (có 2 em) theo đường "Chuyển 2 em sang lớp khác trước".
- **Thấy gì**: lớp rỗng thì hộp ghi "Lớp không có em nào" rồi ngay dưới lại ghi "các em không còn thấy những bộ đó". Lớp có em thì có hai lựa chọn rõ ràng: "Chuyển N em sang lớp khác trước" và "Xóa lớp ngay — N em thành chưa xếp lớp". Đi đường chuyển trước thì chuyển xong web hỏi lại để xóa, số em ở lớp nhận tăng đúng (T-08-18.png, T-08-19.png).
- **Đánh giá**:
  - ổn: đường "chuyển trước rồi xóa" rất dễ hiểu.
  - thừa: lớp rỗng mà vẫn có câu nói về "các em".
- **Mức**: (a) cho câu chữ.

### Thêm · thầy · 1366 — Sắp xếp lớp
- **Làm gì**: Sắp xếp lớp → ▲ lớp thứ 3 → bấm ▲ mờ ở lớp đầu → ✕ (không lưu). Mở lại → ▼, ▲ → Lưu thứ tự (bấm hai lần) → tải lại trang.
- **Thấy gì**: hộp ở bên phải, ▲ ở lớp đầu và ▼ ở lớp cuối bị mờ, tốt. Bấm ✕ thì mất thay đổi mà không hỏi gì. Bấm Lưu thì báo "Đã lưu thứ tự lớp" nhưng dãy chip vẫn **y như cũ** (T-03-22.png). Tải lại trang mới thấy thứ tự mới (T-03-23.png). Trang Tiến độ thì theo thứ tự mới (T-03-24.png).
- **Đánh giá**:
  - sai: báo đã lưu mà màn không đổi, thầy sẽ tưởng lưu hỏng rồi làm lại nhiều lần.
  - khó: đóng bằng ✕ thì mất thay đổi mà không hỏi.
  - sai (chữ): câu "dãy chip ở tab Lớp & Học sinh" dùng từ máy, thầy không hiểu "chip" là gì.
  - ổn: ▲ ▼ đủ to, tên dài được rút gọn bằng "…".
- **Mức**: (a) cho chip không đổi và chữ "chip" · (b) cho đóng mà không hỏi.

### Thêm · thầy · 1366 — Thêm học sinh (bỏ trống, trùng, tên rất dài)
- **Làm gì**: để trống → bấm. Chỉ gõ tên đăng nhập → bấm. Gõ toàn dấu cách → bấm. Gõ trùng `an01` / "Nguyễn Văn An" → bấm. Gõ tên đăng nhập "Trang Lê 10", tên hiển thị 18 chữ, lớp 10C3, bấm hai lần. Gõ dở rồi bấm ra ngoài hộp.
- **Thấy gì**: thiếu ô thì báo "Nhập đủ tên đăng nhập, tên hiển thị, mật khẩu" (T-03-26.png), toàn dấu cách cũng bị chặn, tốt. Tên đăng nhập trùng `an01` vẫn thêm được (T-03-28.png). Sau đó dòng An hiện "trùng tên với an01 (Lớp 9B2)", tức là web biết trùng mà không chặn. Đăng nhập `an01` thì vào An cũ, còn tài khoản mới thì không ai vào được. Tên đăng nhập "Trang Lê 10" bị đổi thành "trang lê 10" mà không báo (T-03-30.png). Em mới đăng nhập được bằng đúng chuỗi đó, có dấu và dấu cách (T-03-39.png). Tên dài xuống 2 dòng gọn. Bấm ra ngoài hộp thì hộp đóng và **mất hết chữ đang gõ**.
- **Đánh giá**:
  - sai: không chặn tên đăng nhập trùng. Có thể kho thật sẽ chặn, nhưng web giả thì không; cần thử ở kho thật.
  - khó: tên đăng nhập có dấu cách, dấu tiếng Việt, chữ hoa không bị nhắc. Web tự đổi sang chữ thường mà không nói, sau này em dễ gõ sai.
  - khó: bấm nhầm ra ngoài là mất chữ đang gõ.
  - ổn: hộp tự chọn sẵn lớp đang xem, bấm hai lần không sinh em đôi.
- **Mức**: (a) cho tên đăng nhập trùng · (b) cho kiểu chữ của tên đăng nhập và việc mất chữ khi bấm ra ngoài.

### Thêm · thầy · 1366 — ••• của em: từng mục
- **Làm gì**: bấm lần lượt Mật khẩu ••••••, ▲ Lên trên, ▼ Xuống dưới, Giao thêm từ (bấm "Giao 0 từ", rồi ✕), Sửa thông tin (Lưu mà không sửa gì · đổi lớp · bỏ dấu ở "Tài khoản đang hoạt động" · đánh dấu lại), Đặt lại mật khẩu (Hủy), Khóa tài khoản, Mở khóa tài khoản, Lịch sử chuyển lớp, Xóa học sinh (khóa thay vì xóa · xóa thật). Đóng menu bằng Esc và bằng bấm ra ngoài.
- **Thấy gì**:
  - Lên/Xuống chạy, có báo "đã lưu thứ tự học sinh". Ở em đầu lớp, "Lên trên" vẫn bấm được và báo "Em đã ở đầu lớp".
  - Sửa thông tin → Lưu khi không sửa gì → "Đã lưu thông tin", không lỗi.
  - Trong hộp Sửa thông tin, nút **Lưu nằm bên trái, Hủy bên phải**, ngược với mọi hộp khác (T-03-36.png).
  - Khóa tài khoản: khóa ngay, chỉ báo "đã lưu" (T-09-4.png).
  - Xóa học sinh thật: dòng em biến mất, **không có lời báo nào** (T-09-10.png).
  - Hai lời báo hiện cùng lúc ở hai chỗ, mỗi cái một kiểu: giữa đáy có chấm đỏ, góc phải có dấu ✓ (T-03-42.png).
  - Giao thêm từ dùng hình vui (➕ ⚠️ 📚 🔎 ✅) làm biểu tượng (T-03-35.png). Hộp tìm cũng có 👁 🙋 (T-03-52.png).
- **Đánh giá**:
  - ổn: menu đủ việc, đóng bằng Esc và bấm ra ngoài đều được.
  - sai: Khóa chỉ báo "đã lưu", Xóa thì không báo gì. Lời báo nên là "Đã khóa tài khoản Vũ Quốc Bảo", "Đã xóa …".
  - sai: Lưu và Hủy đổi chỗ trong hộp Sửa thông tin.
  - sai: hai kiểu lời báo ở hai chỗ.
  - sai: hình vui làm biểu tượng, trái với quy ước của web.
  - thừa: "Lên trên" ở em đầu lớp (nhẹ, vì vẫn có lời báo).
  - khó: menu thiếu dòng "Chuyển lớp". Muốn chuyển một em phải vào Sửa thông tin hoặc ••• của lớp.
  - khó: tìm "Khoa" ra Lê Minh Khoa mà không ghi "đã khóa", vẫn mời "Giao thêm từ".
  - khó: đổi level của Vũ Quốc Bảo xong thì em hiện "4 đến hạn" mà vẫn "0/0 từ đã thuộc", "chưa học lần nào". Thầy sẽ thắc mắc 4 từ ở đâu ra.
- **Mức**: (a) cho lời báo, chỗ Lưu/Hủy, hình vui · (b) cho thiếu dòng Chuyển lớp, số "4 đến hạn".

### T-08 · thầy · 1366 — Chuyển em sang lớp khác
- **Làm gì**: (1) ••• lớp → Chuyển các em sang lớp khác: bấm Chuyển khi chưa chọn lớp → bỏ "Chọn tất cả" → chọn lớp → bấm "Chuyển 0 em" → chọn Lê Minh Khoa → "Chuyển 1 em" bấm hai lần. (2) Sửa thông tin → đổi Lớp của Trần Bảo Ngọc → Lưu bấm hai lần. (3) Kéo ⠿ của em thả lên chip lớp khác, ba lần. (4) Kéo ⠿ trong cùng lớp để đổi chỗ.
- **Thấy gì**:
  - Chưa chọn lớp thì báo "Chọn lớp chuyển tới đã", chưa chọn em thì báo "Chưa chọn em nào" (T-08-2.png, T-08-4.png).
  - Chuyển xong thì số hai lớp đổi đúng (4→3, 3→4) và web nhảy sang lớp mới (T-08-5.png).
  - Đổi lớp trong Sửa thông tin thì số đổi đúng, nhưng **Lịch sử chuyển lớp ghi hai dòng y hệt** "25/12/2026: Lớp 8A1 Sáng → Lớp 10C3 Tối" vì bấm Lưu hai lần (T-08-16.png).
  - Kéo lên chip lớp khác: dòng em mờ đi, có vạch kẻ, nhưng chip không sáng lên, thả ra **không có gì xảy ra** (T-08-10.png, T-08-14.png). Lúc kéo, chữ trên trang bị bôi xanh lung tung, và có hai vạch kẻ cùng lúc (T-08-12.png).
  - Kéo đổi chỗ trong lớp thì chạy được.
- **Đánh giá**:
  - ổn: hộp chuyển nhiều em, có "Chọn tất cả", nút ghi rõ số em, có câu nói rõ chuyện gì xảy ra với bộ từ.
  - sai: bấm Lưu hai lần thì lịch sử bị ghi trùng.
  - sai: kéo sang lớp khác không chạy, dù chú thích của ⠿ ghi "Kéo để sắp xếp / chuyển sang lớp khác" và danh sách kiểm có dòng "Kéo-thả học sinh sang lớp khác vẫn chạy". Có thể do chuột giả; cần thử trên máy thật.
  - khó: kéo làm bôi xanh chữ trên trang.
- **Mức**: (a) cho lịch sử ghi trùng · (b) cho kéo sang lớp (cần máy thật xác nhận).

### T-09 · thầy · 1366 (+ em 390) — Khóa tài khoản em đã nghỉ
- **Làm gì**: ••• của Đỗ Thị Hồng Nhung → Xóa học sinh → "Khóa tài khoản thay vì xóa" (bấm hai lần). ••• của Vũ Quốc Bảo → Khóa tài khoản. Mở trang đăng nhập em trên điện thoại, đăng nhập `nhung05` và `bao06` (mật khẩu `abc123`). Mở khóa Bảo rồi đăng nhập lại. Khóa và mở khóa Lê Minh Khoa bằng ô "Tài khoản đang hoạt động" trong Sửa thông tin.
- **Thấy gì**: hộp Xóa có nút Khóa to, màu đậm, nói rõ "Giữ toàn bộ tiến độ…"; nút Xóa màu nhạt, nói rõ "mất vĩnh viễn" (T-09-2.png). Khóa xong dòng em mờ đi kèm chữ "đã khóa" (T-09-3.png). Đăng nhập em bị khóa thì báo "Tài khoản đang bị khóa — hỏi thầy/cô nhé" (T-09-7.png, T-09-8.png). Mở khóa xong em vào lại được.
- **Đánh giá**:
  - ổn: đúng như mong đợi, không xóa thật.
  - khó: lời báo chỉ là "đã lưu", và dòng em đã khóa khó đọc (xem T-03).
- **Mức**: (a) cho lời báo.

### T-11 · thầy · 390 — Xem nhanh trên điện thoại
- **Làm gì**: Tổng quan (Chép danh sách, Báo cáo tuần) → Lớp & HS. Bấm ••• của em, Sửa thông tin, Sắp xếp lớp, Thêm học sinh.
- **Thấy gì**: 5 tab vừa một hàng, không phải kéo ngang (rộng trang đúng 390). Mỗi em một thẻ (T-11-2full.png). Level được dời vào menu •••, mục nào trong menu cũng cao 44 px (T-11-3.png). Các hộp mở từ đáy lên, nút đủ to (T-11-4.png, T-11-6.png).
- **Đánh giá**:
  - ổn: không tràn, thẻ rõ ràng.
  - khó: chữ ở 5 tab chỉ 13 px.
  - sai: Tổng quan ghi "4 em cần chú ý" mà khung "Em cần nhắc hôm nay" chỉ có 3 tên (T-11-1.png).
  - khó: lời báo "Đã chép — dán vào Zalo nhóm lớp" che mất chữ của Báo cáo tuần (T-11-8.png).
  - khó: ở thẻ em đã khóa, tên bị mờ nhưng dòng "0/0 từ đã thuộc" vẫn đậm, nhìn lệch nhau.
- **Mức**: (b) cho số 4 và 3 · (a) cho lời báo che chữ.

### Thêm · thầy · 1366 — Nền tối
- **Làm gì**: mở trang thầy ở nền tối, vào Lớp & HS, ••• của em, Thêm học sinh.
- **Thấy gì**: nền xám than, chữ sáng, nút chính màu cam với chữ tối, đọc tốt (T-03-48.png, T-03-49.png, T-03-50.png). Chỉ các dòng em đã khóa là mờ quá.
- **Đánh giá**: ổn, trừ dòng em đã khóa.
- **Mức**: (a) cho dòng khóa.

### Thêm · thầy · 1366 — Bấm lưu hai lần thật nhanh
- **Làm gì**: bấm hai lần ở Lưu (đổi tên lớp), + Thêm lớp, + Thêm học sinh, Chuyển 1 em, Lưu thứ tự, Khóa thay vì xóa, Lưu (Sửa thông tin).
- **Thấy gì**: không sinh lớp đôi hay em đôi. Riêng Sửa thông tin có đổi lớp thì Lịch sử chuyển lớp ghi hai dòng trùng (T-08-16.png). Lần bấm thứ hai đôi khi rơi xuống trang và bôi chữ tiêu đề bảng (T-03-7a.png), không hại gì.
- **Đánh giá**: sai ở lịch sử chuyển lớp, còn lại ổn.
- **Mức**: (a).

## 3. Đối chiếu "đúng là gì" (sau khi bấm)

| Điều cần đúng (nguồn) | Thấy gì | Khớp? |
|---|---|---|
| Bảng không tràn ngang (Danh sách kiểm §2, T-03) | không tràn ở 1366 và 390 | khớp |
| ••• → Mật khẩu `••••••`, bấm mới lộ (§2, T-03) | đúng | khớp |
| Hoạt động 7 ngày ghi rõ im ắng bao nhiêu ngày (§2, T-03) | có ("im ắng 2 ngày"), nhưng ngưỡng 3 / 5 / 7 ngày ở mỗi chỗ một khác | một phần |
| Kéo-thả học sinh sang lớp khác vẫn chạy (§2, T-08) | kéo lên chip lớp không chạy ở web giả; kéo trong lớp thì chạy | **không khớp** (cần máy thật) |
| Em sang lớp mới, số hai lớp đổi theo (T-08) | đúng khi dùng ••• của lớp hoặc Sửa thông tin | khớp |
| Xóa học sinh có lựa chọn Khóa thay vì xóa (§2, T-09) | có, rõ ràng | khớp |
| Em bị khóa không đăng nhập được (T-09) | báo "Tài khoản đang bị khóa — hỏi thầy/cô nhé" | khớp |
| Điện thoại: mỗi em một thẻ, không kéo ngang, 5 tab trong màn (§3, T-11) | đúng | khớp |
| Nhãn nói đúng tình trạng, null ≠ 0 (PRODUCT) | lớp không có em ghi "cả lớp đều đặn"; em mới tạo bị tính "im ắng" | **không khớp** |
| Màu không là kênh duy nhất, chữ ≥ 4,5:1 (PRODUCT) | dòng em đã khóa có chữ "đã khóa", nhưng mờ còn khoảng 2:1 | **không khớp** |
| Biểu tượng là hình nét, không dùng hình vui làm biểu tượng (PRODUCT) | Giao thêm từ, hộp tìm dùng ➕ ⚠️ 📚 🔎 ✅ 👁 🙋 | **không khớp** |
| Gọn, câu ngắn, không thuật ngữ (PRODUCT) | "dãy chip"; "Đã thêm lớp Lớp …" | một phần |

## 4. Cần máy thật / Chưa thử được

**Cần máy thật**
- Kéo-thả em sang lớp khác bằng chuột thật và bằng ngón tay (điện thoại có ⠿ nhưng chưa rõ kéo bằng ngón có chạy không).
- Thêm em trùng tên đăng nhập: kho thật có thể tự chặn, còn web giả thì không.
- Chép danh sách / Sao chép báo cáo rồi dán vào Zalo thật.

**Chưa thử được**
- Nút hình người ở góc trên phải: lần bấm của tôi không mở menu nào. Mục này ngoài nhóm, tôi không bấm lại.
- Nút "Xóa lớp ngay" (lớp có em): không bấm, để giữ em cho các bước sau. Chỉ đọc chữ trong hộp.
- Đổi mật khẩu trong Sửa thông tin và trong Đặt lại mật khẩu: không thử, vì đề bài bảo không báo về mật khẩu.
- Phần còn lại trong hộp Giao thêm từ (lọc thư mục, bộ, tìm, chọn từ): thuộc nhóm khác.
- Tab Bộ từ / Câu hỏi / Tiến độ trên điện thoại: ngoài nhóm.
- Bàn phím: dùng ↑↓ trong menu ••• của em.

## 5. Ảnh

Thư mục: `/tmp/claude-0/s/248536763626/scratchpad/ndt-thay-2/`

Ảnh chính nên gửi thầy:
1. `T-03-22.png`: báo "Đã lưu thứ tự lớp" mà dãy lớp không đổi.
2. `T-03-10.png` / `T-03-9.png`: lớp nhận "Level abc" và "Level 9".
3. `T-03-14.png` + `T-03-28.png`: hai lớp "Lớp 9B2" và em trùng `an01`.
4. `T-08-16.png`: Lịch sử chuyển lớp ghi hai dòng trùng.

## Bảng phủ nút

| Màn | Nút / ô / liên kết | Đã bấm? | Ổn / có vấn đề |
|---|---|---|---|
| Lớp & HS | Thêm lớp | có | ổn |
| Lớp & HS | Thêm học sinh | có | ổn |
| Lớp & HS | ⇅ Sắp xếp lớp | có | ổn |
| Lớp & HS | Chip từng lớp | có | vấn đề: số em tính cả em khóa |
| Lớp & HS | Tiến độ (của lớp) | có | ổn |
| Lớp & HS | ••• của lớp | có | ổn |
| Lớp & HS | ▸ N bộ đã giao | có | vấn đề: tự gập lại sau khi lưu |
| Lớp & HS | Nhãn "N em im ắng" | có | vấn đề: bấm không ra gì, ngưỡng lệch |
| Lớp & HS | Ô Sắp xếp (5 lựa chọn) | có | vấn đề: Nợ nhiều từ, Tên A→Z |
| Lớp & HS | ⠿ kéo đổi chỗ trong lớp | có | ổn (có bôi xanh chữ) |
| Lớp & HS | ⠿ kéo sang chip lớp khác | có | vấn đề: không chạy |
| Lớp & HS | Tên em (liên kết) | có | ổn |
| Lớp & HS | Ô Level của em | có | ổn |
| Lớp & HS | Tiến độ (của em) | có | ổn |
| Lớp & HS | ••• của em | có | ổn |
| Lớp & HS | Thanh Vừa xem (em) | có | ổn |
| Lớp & HS | Thanh Vừa xem (lớp đã xóa) | có | vấn đề: còn giữ lớp đã xóa |
| Thanh trên | Tổng quan | có | ổn |
| Thanh trên | Lớp & Học sinh | có | ổn |
| Thanh trên | Nội dung ▾ | có | ổn |
| Thanh trên | Tiến độ | có | ổn |
| Thanh trên | Tìm hoặc gõ lệnh | có | vấn đề: không ghi "đã khóa", dùng hình vui |
| Thanh trên | Chuông | có | ổn |
| Thanh trên | Hình người | chưa | — |
| ••• lớp | Sửa tên lớp | có | vấn đề: tên hộp khác tên menu |
| ••• lớp | Đặt level cho lớp | có | vấn đề: nhận 9, abc |
| ••• lớp | Chuyển các em sang lớp khác | có | ổn |
| ••• lớp | Xóa lớp | có | ổn |
| Đổi tên lớp | Ô Tên lớp | có | vấn đề: trống → đóng im lặng |
| Đổi tên lớp | Lưu | có | ổn |
| Đổi tên lớp | Hủy | chưa | — |
| Level lớp | Ô level | có | vấn đề: không kiểm |
| Level lớp | Lưu | có | ổn |
| Level lớp | Hủy | chưa | — |
| Chuyển các em | Ô chọn lớp | có | ổn |
| Chuyển các em | Chọn tất cả | có | ổn |
| Chuyển các em | Ô từng em | có | ổn |
| Chuyển các em | Chuyển N em | có | ổn |
| Chuyển các em | Hủy | chưa | — |
| Xóa lớp (rỗng) | Xóa lớp | có | vấn đề: câu thừa về "các em" |
| Xóa lớp (rỗng) | Hủy | chưa (đóng bằng Esc) | — |
| Xóa lớp (có em) | Chuyển N em sang lớp khác trước | có | ổn |
| Xóa lớp (có em) | Xóa lớp ngay | chưa | — |
| Xóa lớp (có em) | Hủy / Esc | có (Esc) | ổn |
| Thêm lớp | Ô Tên lớp | có | vấn đề: nhận tên trùng |
| Thêm lớp | Ô Mô tả | có | ổn |
| Thêm lớp | Ô Level | có | ổn |
| Thêm lớp | + Thêm lớp | có | ổn (lời báo lặp chữ) |
| Thêm lớp | Hủy | chưa | — |
| Sắp xếp lớp | ▲ Lên trên | có | ổn |
| Sắp xếp lớp | ▼ Xuống dưới | có | ổn |
| Sắp xếp lớp | ▲ mờ ở lớp đầu | có | ổn |
| Sắp xếp lớp | Lưu thứ tự | có | vấn đề: chip không đổi tới khi tải lại |
| Sắp xếp lớp | ✕ Đóng | có | vấn đề: mất thay đổi không hỏi |
| Thêm HS | Ô Tên đăng nhập | có | vấn đề: nhận trùng, tự đổi chữ |
| Thêm HS | Ô Tên hiển thị | có | ổn |
| Thêm HS | Ô Mật khẩu | có | (không đánh giá) |
| Thêm HS | Ô Lớp | có | ổn |
| Thêm HS | Ô Level riêng | chưa | — |
| Thêm HS | + Thêm học sinh | có | ổn |
| Thêm HS | Hủy | có (điện thoại) | ổn |
| Thêm HS | Bấm ra ngoài hộp | có | vấn đề: mất chữ đang gõ |
| ••• em | Mật khẩu •••••• | có | ổn |
| ••• em | ▲ Lên trên | có | thừa ở em đầu lớp |
| ••• em | ▼ Xuống dưới | có | ổn |
| ••• em | Giao thêm từ | có | vấn đề: hình vui |
| ••• em | Sửa thông tin | có | ổn |
| ••• em | Đặt lại mật khẩu | có | (không đánh giá) |
| ••• em | Khóa tài khoản | có | vấn đề: chỉ báo "đã lưu" |
| ••• em | Mở khóa tài khoản | có | ổn |
| ••• em | Lịch sử chuyển lớp | có | vấn đề: dòng trùng |
| ••• em | Xóa học sinh | có | ổn |
| ••• em (điện thoại) | Ô Level | chưa | — |
| Giao thêm từ | Giao 0 từ | có | ổn ("Chưa chọn từ nào") |
| Giao thêm từ | ✕ | có | ổn |
| Giao thêm từ | 2 tab, Thư mục, Bộ từ, ô tìm, Chọn tất cả, Bỏ chọn, ô chọn từ (7) | chưa | ngoài nhóm |
| Sửa thông tin | Ô Tên hiển thị | chưa | — |
| Sửa thông tin | Ô Lớp | có | ổn |
| Sửa thông tin | Ô Level riêng | chưa | — |
| Sửa thông tin | Ô Mật khẩu mới | chưa | (không đánh giá) |
| Sửa thông tin | Tài khoản đang hoạt động | có | ổn |
| Sửa thông tin | Lưu | có | vấn đề: nằm bên trái; bấm 2 lần ghi lịch sử trùng |
| Sửa thông tin | Hủy | có | ổn |
| Đặt lại mật khẩu | Ô mật khẩu mới | chưa | (không đánh giá) |
| Đặt lại mật khẩu | Đổi mật khẩu | chưa | (không đánh giá) |
| Đặt lại mật khẩu | Hủy | có | ổn |
| Xóa HS | Khóa tài khoản thay vì xóa | có | ổn |
| Xóa HS | Xóa học sinh | có | vấn đề: không có lời báo |
| Xóa HS | Hủy | chưa | — |
| Lịch sử chuyển lớp | Đóng | có | ổn |
| Đăng nhập em | Ô Tên đăng nhập | có | ổn |
| Đăng nhập em | Ô Mật khẩu | có | ổn |
| Đăng nhập em | Đăng nhập | có | ổn (báo bị khóa rõ) |
| Đăng nhập em | Đăng ký tại đây | chưa | — |
| Đăng nhập em | Trang dành cho giáo viên | chưa | — |
| Tổng quan (390) | Chép danh sách | có | ổn |
| Tổng quan (390) | Báo cáo tuần | có | vấn đề: lời báo che chữ |
| Tổng quan (390) | Sao chép | chưa | — |
| Tổng quan (390) | Đóng | chưa | — |
| Thanh tab (390) | Tổng quan · Lớp & HS | có | ổn (chữ 13 px) |
| Thanh tab (390) | Bộ từ · Câu hỏi · Tiến độ | chưa | ngoài nhóm |
| Thanh trên (390) | Tìm · Chuông · Hình người | chưa | — |

Đếm: bảng có 102 dòng, tách các dòng gộp ra thì là 113 nút / ô / liên kết. Đã bấm 81. Chưa bấm 32: đa số là nút Hủy, phần ngoài nhóm (Giao thêm từ, các tab khác) và các ô mật khẩu đề bài bảo bỏ qua.
