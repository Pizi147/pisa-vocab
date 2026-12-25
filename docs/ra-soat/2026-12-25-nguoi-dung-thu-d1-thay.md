# Người dùng thử · vai THẦY · 25/12 (đợt 1, trang thầy)

## 1. Tóm tắt
- 4 tình huống chính (T-01, T-05, T-08, T-12) và 22 ca thêm, tất cả ở vai thầy, máy 1366 (riêng chuông có thử thêm ở 390). Mỗi ca chạy cả lúc mạng tốt lẫn mạng chậm; 6 ca có thử mất mạng.
- Chạy khoảng 23 phút (08:23 → 08:46).
- Đáng lo nhất: (1) giao nhiều bộ một lúc có điền "Hạn học xong chung" thì web lặng lẽ bỏ qua hạn với bộ đã giao từ trước, mà lời báo vẫn ghi "Đã giao 4 bộ"; (2) kéo đổi thứ tự bộ lúc mất mạng thì web im lặng, còn xoá học sinh thì không có lời báo nào; (3) khi tải lại lúc mất mạng, dải báo trên cùng vẫn hiện chữ máy "(TypeError: Failed to fetch)".

## 2. Từng tình huống

### T-01 · thầy · 1366 (+390) — Xem chuông, duyệt việc, "Đã xử lý hết"
**Làm gì**: Mạng chậm, tải lại trang → mở chuông → bấm "Xem rồi duyệt" (Nguyễn Văn An xin nghỉ "arid") → cuộn xuống, bấm đúp "Duyệt cho nghỉ" → mở lại chuông. Sau đó chuyển mạng tốt → "Đã xử lý hết" → Hủy, rồi làm lại và bấm "Ẩn hết". Ở 390: mở chuông rồi chạm lên nút "Dời hạn" nằm bên dưới chuông.
**Thấy gì**:
- Lúc tải, trang hiện khung xám và chữ "đang kiểm tra…", không trống trơn (T-01-2.png).
- "Xem rồi duyệt" mở đúng trang em, bộ lọc đã để sẵn "Xin nghỉ, chờ duyệt", nhưng thầy phải tự cuộn xuống mới thấy nút "Duyệt cho nghỉ" (T-01-5.png, T-01-7.png).
- Bấm đúp "Duyệt cho nghỉ": web chỉ báo một lần "Đã duyệt — từ này được nghỉ", số "từ đã cho nghỉ" của em tăng 1→2 (đúng một lần) (T-01-9.png).
- Khoảng 4 giây sau khi duyệt mà mở chuông ngay thì việc "Nguyễn Văn An xin nghỉ 1 từ (arid)" VẪN còn, có dấu ✓ (T-01-10.png). Đợi thêm khoảng 6 giây hoặc tải lại thì việc đó mất và không hiện lại.
- Số trên chuông cứ nhảy: 15 → 17 → 14 → 16 → 18 → 15 → 17. Cùng một lúc mà số không khớp nhau: chuông ghi 16, hộp hỏi ghi "Ẩn 15 việc", còn Tổng quan ghi "13 việc" cộng "Còn 2 việc nhỏ hơn trong chuông" (T-01-12.png, XL-1.png).
- "Đã xử lý hết" có hỏi lại, và câu hỏi giải thích rõ (T-01-12.png). Ẩn xong thì chuông còn 1, "Việc cần làm" cũng còn 1 việc, hai bên khớp nhau (XL-2.png).
- Ở 390: chạm ra ngoài lên nút "Dời hạn" thì chuông đóng, hộp Dời hạn KHÔNG mở (T-01-16.png → T-01-17.png).
**Đánh giá**:
- ổn: duyệt một lần ra một lần; "Đã xử lý hết" có hỏi lại và hai bên khớp nhau; chạm ra ngoài không bấm lọt xuống nút bên dưới.
- khó: lúc mạng chậm, việc vừa duyệt còn nằm trong chuông vài giây, thầy dễ bấm lần nữa.
- khó: tới trang em rồi vẫn phải tự cuộn tìm nút Duyệt.
- sai: số trên chuông, số trong hộp hỏi và số ở Tổng quan không khớp nhau.
**Mức**: chuông còn giữ việc vừa duyệt → (a) · phải tự cuộn tìm nút Duyệt → (b) · số chuông lệch → (b) (đã có A33, để đợt 2).

### T-05 · thầy · 1366 — Giao NHIỀU bộ cho một lớp, bấm đúp
**Làm gì**: Bộ từ vựng → tick ô thư mục IELTS ("Chọn cả thư mục") → "Giao cho lớp/HS" → chọn Lớp 8A1, hạn 28/12 → bấm đúp "Giao" lúc mạng chậm. Làm lại lúc mạng tốt với hạn 29/12. Thử thêm "Giao nhanh" một bộ (IELTS Health → Lớp 9B2, hạn 27/12), bấm đúp "Giao" rồi bấm đúp "Vẫn giao". Mở trang em để đối chiếu.
**Thấy gì**:
- Tick ô thư mục thì chọn đủ: "Đã chọn: 4 bộ", khớp với "4 bộ" (T-05-5.png). Thanh "Đã chọn" nổi đè lên phía trên, danh sách không bị xô xuống.
- Lúc lưu có lời báo "Đang lưu — chờ một chút nhé" (T-05-8.png). Mỗi bộ chỉ có một nhãn "Lớp 8A1", không bị giao trùng (T-05-11.png).
- Lần làm lại, web báo: "Đã giao 4 bộ cho 1 lớp/em (4 chỗ đã giao từ trước, giữ nguyên)" (T-05-21-1.png). Như vậy thật ra không giao thêm gì, và **hạn 29/12 thầy vừa gõ bị bỏ qua**. Trang em vẫn để IELTS Health ở mục "Được giao", không có hạn nào (T-05-20.png).
- Giao nhanh: chọn lớp xong bấm đúp "Giao" thì 9B2 chỉ được thêm một lần (T-05-19.png). Nhưng danh sách "Đang giao cho" không ghi hạn 27/12 thầy vừa đặt.
- Giao nhanh có hỏi "Bộ chưa có câu hỏi nào. Vẫn giao?", còn giao nhiều bộ một lúc thì không hỏi gì, dù 3 trong 4 bộ chưa có câu nào (T-05-16.png). Lúc mạng chậm, lời báo "Đang lưu" hiện khoảng 3 giây rồi câu hỏi này mới bật ra.
- Ô ngày hiện kiểu "mm/dd/yyyy". Phía dưới có dòng "→ Thứ hai 28/12/2026" giúp đọc lại, nhưng ô thì vẫn theo kiểu Mỹ.
- Đầu danh sách ghi "Kho chung · công khai toàn trường", trong khi các bộ bên trong ghi "Chưa giao cho ai" hoặc "chỉ lớp / em được giao".
**Đánh giá**:
- ổn: bấm đúp không giao trùng; "Chọn cả thư mục" chọn đủ; danh sách không xô.
- sai: hạn chung bị bỏ qua với bộ đã giao từ trước, và lời báo "Đã giao 4 bộ" làm thầy tưởng đã xong.
- thiếu: Giao nhanh không hiện hạn vừa đặt (A62 vẫn còn).
- khó: giao nhiều bộ thì không hỏi "bộ chưa có câu", giao một bộ thì có hỏi.
- khó: tiêu đề "công khai toàn trường" nói ngược với nhãn của từng bộ.
**Mức**: hạn bị bỏ qua mà không nói → (a) nói thật; còn có nên đổi hạn của bộ đã giao hay không → (b) · Giao nhanh không hiện hạn → (a) · cảnh báo "chưa có câu" lúc có lúc không → (b) · tiêu đề "Kho chung" → (b).

### T-08 · thầy · 1366 — Chuyển em sang lớp khác (kéo-thả và Sửa thông tin)
**Làm gì**: Lớp & Học sinh → dùng chuột kéo Lê Minh Khoa thả lên tên "Lớp 9B2". Rồi ••• của Nguyễn Hoàng Bảo Ngọc Phương Thảo Anh → Sửa thông tin → đổi sang Lớp 9B2 → bấm đúp "Lưu" lúc mạng chậm → mở "Lịch sử chuyển lớp".
**Thấy gì**:
- Thả lên tên lớp thì em sang lớp đó, số hai lớp đổi 4/3 → 3/4, lời báo "Đã chuyển Lê Minh Khoa sang Lớp 9B2 — em thấy bộ của lớp mới ngay" (T-08-4-0.png). Trong lúc kéo hiện hai vạch thả cùng lúc, một vạch dưới dãy lớp và một vạch trong bảng (T-08-3.png).
- Bấm đúp "Lưu" có lời báo "Đang lưu", em sang lớp mới, "Lịch sử chuyển lớp" chỉ có một dòng "25/12/2026: Lớp 8A1 → Lớp 9B2" (T-08-7.png, T-08-11.png).
- Lưu xong, các cột trong bảng xô ngang (cột Level nhảy từ khoảng 485 sang 295) (T-08-9.png).
**Đánh giá**:
- ổn: kéo em thả lên lớp chạy được (A53 xong); Lưu hai lần chỉ ghi một dòng (A42 xong).
- khó: kéo mà hiện hai vạch thả một lúc thì không rõ sẽ thả vào đâu; cột bảng xô ngang sau khi lưu.
**Mức**: (a) cả hai.

### T-12 · thầy · 1366 — Nhập từ cho bộ mới, dán lại lần hai
**Làm gì**: Tạo bộ từ mới "Thu Nghiem A" (bấm đúp "+ Tạo bộ" lúc mạng chậm) → Nhập hàng loạt → dán 3 dòng → Xem trước → bấm đúp "Nhập" lúc mạng chậm → dán lại đúng 3 dòng đó → Xem trước → Nhập → "Vẫn nhập tất cả".
**Thấy gì**:
- Chỉ tạo ra một bộ (bộ đếm "6 / 6", trước đó có 5 bộ) (T-12-3.png).
- Bảng xem trước đúng 3 từ (T-12-6.png).
- Bấm đúp "Nhập" lúc mạng chậm: ngay giữa lúc đang lưu hiện khung "Lần nhập lúc 08:31 … còn dở · 0/3 từ đã lưu", kèm nút "Nhập tiếp phần thiếu". Khung này đẩy nút "Nhập" xuống khoảng 170 px (T-12-7.png). Cuối cùng vẫn "đã lưu: 3", danh sách từ có (3), không sinh từ trùng (T-12-9.png, T-12-10.png).
- Lần hai: "Xem trước" vẫn ghi "3 từ hợp lệ", không báo từ đã có (T-12-11.png). Phải bấm Nhập mới hiện hộp "Có từ bị trùng". Sau "Vẫn nhập tất cả", web báo "Đã nhập 0 từ mới · 3 từ bộ đã có sẵn", mỗi dòng ghi "bộ đã có đủ" hai lần (T-12-13-1.png).
**Đánh giá**:
- ổn: không có từ trùng, không có bộ trùng.
- khó: khung "còn dở" kèm nút "Nhập tiếp phần thiếu" hiện ra khi lần nhập đầu còn đang chạy. Thầy dễ tưởng bị hỏng và bấm thêm.
- thiếu: Xem trước không báo từ đã có (A61 vẫn còn).
- thừa: chữ "bộ đã có đủ" lặp hai lần trên một dòng.
**Mức**: khung "còn dở" hiện lúc đang lưu → (a) · Xem trước không báo từ đã có → (a) · chữ lặp → (a).

### Ca thêm · Thêm em trùng tên đăng nhập
**Làm gì**: Thêm học sinh, tên đăng nhập "an01", bấm đúp.
**Thấy gì**: Web chặn: "Tên đăng nhập "an01" đã có em Nguyễn Văn An dùng — đặt tên khác nhé". Hộp vẫn mở, chữ đã gõ còn nguyên (ADD-2-1.png).
**Đánh giá**: ổn (A43 xong). Lời báo hiện ở đáy màn, xa ô cần sửa; giá mà tô đỏ luôn ô tên đăng nhập.
**Mức**: (c).

### Ca thêm · Kho câu hỏi: dán có câu lỗi → "Lưu các câu hợp lệ"
**Làm gì**: Chọn bộ "Rung Song Moi", dán 3 câu, trong đó có câu "banana" (từ không thuộc bộ) → Phân tích → bấm đúp "Lưu các câu hợp lệ" lúc mạng chậm. Rồi chọn bộ IELTS Society, dán 1 câu "adapt" và bấm thẳng "Lưu các câu hợp lệ".
**Thấy gì**:
- Lưu đúng 2 câu (forest chỉ có "1 câu"). Câu banana còn lại trong ô để sửa. Lời báo: "Đã lưu 2 câu · 1 câu chưa lưu còn trong ô, sửa rồi lưu lại" (KHO-5.png).
- Dòng tóm tắt vẫn ghi "Hợp lệ: 2" sau khi 2 câu đó đã lưu.
- Bấm thẳng "Lưu các câu hợp lệ" khi chưa phân tích thì web chỉ phân tích và báo "Đã phân tích — kiểm tra rồi bấm Lưu lần nữa". Phải bấm lần hai mới lưu (KHO-11.png).
- Ô chọn từ của dòng lỗi bị cắt chữ: "— tự nhận di".
**Đánh giá**:
- ổn: câu lỗi không mất (A54 xong); bấm đúp không lưu trùng.
- khó: nút tên "Lưu" mà bấm lần đầu lại không lưu.
- sai (nhỏ): dòng tóm tắt "Hợp lệ: 2" đã cũ.
**Mức**: nút Lưu phải bấm hai lần → (b) · dòng tóm tắt cũ và chữ bị cắt → (a).

### Ca thêm · Kho câu: "Ai đang sai câu này?"
**Làm gì**: Bấm biểu tượng hai người ở câu "forest".
**Thấy gì**: Mở bảng bên phải: "Tỷ lệ đúng —, Số em đã gặp 0", "Ai sai nhiều nhất: Chưa em nào gặp câu này." (KHO-7.png).
**Đánh giá**: ổn. Biểu tượng nhỏ, phải rê chuột mới biết là gì.
**Mức**: (c).

### Ca thêm · Thêm câu ở Kho → Tổng quan thôi nhắc "từ chưa có câu"
**Làm gì**: Lưu câu cho "Adapt" (IELTS Society) → sang Tổng quan, mở "Xem cả N việc" và mở chuông.
**Thấy gì**: Việc "IELTS Society — 1 từ chưa có câu nào" mất ngay, ở cả "Việc cần làm" lẫn chuông.
**Đánh giá**: ổn (A35 xong). Thừa: cả hai bộ "Rung Song Moi" và "Rung Song Moi (bản sao)" chưa giao cho ai mà vẫn bị nhắc "chưa có câu", làm danh sách việc dài thêm.
**Mức**: nhắc cả bộ chưa giao cho ai → (b).

### Ca thêm · Kéo đổi thứ tự lớp / em / bộ khi mất mạng; Sắp xếp lớp › Lưu; sắp em theo kiểu khác mà kéo
**Làm gì**: (1) Bộ từ vựng: kéo bộ "Rung Song Moi" trong thư mục, lúc mạng tốt rồi lúc mất mạng. (2) Lớp & Học sinh: kéo một em lúc mất mạng. (3) Sắp xếp lớp: ▲ rồi "Lưu thứ tự", lúc mạng tốt rồi lúc mất mạng; thử kéo luôn tên lớp. (4) Đổi "Sắp xếp" sang "Im ắng lâu nhất" rồi kéo một em.
**Thấy gì**:
- (1) Mạng tốt: kéo được, nhưng vạch thả hiện ở giữa "IELTS Environment" và "IELTS Society", còn bộ lại rơi lên đầu danh sách (DRAGOK-0.png → DRAGOK-3.png). Mất mạng: thả xong danh sách về thứ tự cũ, và **không có lời báo nào** (DRAGLOI2-grid.png).
- (2) Kéo em lúc mất mạng: về thứ tự cũ, có một lời báo "Chưa lưu được thứ tự 6/6 học sinh: mất kết nối mạng — kiểm tra wifi/4G rồi thử lại". Nhưng lớp chỉ có 4 em, nên con số "6/6" làm thầy khó hiểu (STU-2-0.png).
- Cùng lúc đó, trên đầu trang hiện dải báo "Chưa tải đủ danh sách lớp & học sinh … (TypeError: Failed to fetch)". Đây là chữ máy (STU-0.png).
- (3) Mạng tốt: dãy lớp đổi ngay, báo "Đã lưu thứ tự lớp" (CLS-3.png). Mất mạng: báo "Chưa lưu được thứ tự lớp: mất kết nối mạng…" (CLS-6-0.png). Kéo tên lớp trên dãy lớp thì không có gì xảy ra; muốn đổi thứ tự lớp chỉ có cách mở "Sắp xếp lớp".
- (4) Web nhắc: "Muốn xếp tay thì chọn Sắp xếp › "Thứ tự đã xếp" trước, rồi kéo lại", không đổi gì (SORT-2.png).
**Đánh giá**:
- ổn: lớp và em đều báo một lần rồi về thứ tự cũ (A41 xong phần này); sắp xếp lớp đổi ngay (A46 xong); sắp theo kiểu khác thì web nhắc.
- sai: kéo bộ lúc mất mạng thì im lặng.
- sai: vạch thả của bộ không trùng với chỗ bộ rơi vào.
- sai: chữ máy "(TypeError: Failed to fetch)" trên dải báo.
- khó: con số "6/6 học sinh" không khớp với lớp 4 em.
- khó: không kéo được tên lớp (b).
**Mức**: kéo bộ im lặng, vạch thả lệch, chữ máy, "6/6" → (a) · có cần kéo được tên lớp không → (b).

### Ca thêm · Khoá / Xoá em lúc mạng chậm
**Làm gì**: ••• Vũ Quốc Bảo → Khóa tài khoản. ••• Đỗ Thị Hồng Nhung → Xóa học sinh → chọn "Xóa học sinh" (không chọn Khoá).
**Thấy gì**:
- Khoá: báo "Đang khóa tài khoản Vũ Quốc Bảo…", rồi dòng của em đổi thành "đã khóa" (LOCK-1.png, LOCK-2-grid.png).
- Xoá: hộp hỏi rõ, mời "Khóa tài khoản thay vì xóa" (DEL-1.png). Bấm Xoá thì khoảng 1 giây sau dòng của em biến mất, số trên tên lớp giảm 5 → 4. Nhưng **không thấy lời báo nào**, cả "đang xoá" lẫn "đã xoá" (DEL-2.png, DEL-3-grid.png).
**Đánh giá**: Khoá: ổn. Xoá: thiếu lời báo (A45 còn một nửa).
**Mức**: (a).

### Ca thêm · Dời hạn ở "Việc cần làm" (và ngày đã qua)
**Làm gì**: Tổng quan → "Dời hạn" ở dòng IELTS Society → gõ 20/12/2026 → Lưu. Mở lại, gõ 31/12/2026, bấm đúp Lưu lúc mạng chậm.
**Thấy gì**:
- Ngày đã qua: web báo "Hạn mới phải từ hôm nay trở đi", nhưng hộp đóng luôn, thầy phải mở lại từ đầu (DOI-2.png).
- Mạng chậm: hộp đóng ngay, không có chữ "Đang lưu". Dòng "IELTS Society trễ hạn 3 ngày" còn đứng đó khoảng 6–9 giây rồi mới mất (DOI-3-0.png → DOI-3-4.png). Trên nút "Bổ sung câu" phía dưới có chữ bị bôi đen, giống như cú bấm thứ hai lọt xuống trang.
- Hộp Dời hạn không ghi bộ nào, lớp nào (A40, đợt 3).
**Đánh giá**:
- ổn: chặn được ngày đã qua.
- khó: hộp đóng khi gõ sai; lúc mạng chậm không có chữ "Đang lưu" mà dòng việc vẫn còn, thầy dễ dời hạn lần nữa.
**Mức**: (a).

### Ca thêm · Đổi tên bộ / thư mục, kéo bộ vào thư mục, mở thẳng bộ rồi Nhân bản
**Làm gì**: ••• của bộ → "Đổi tên bộ" → "Rung Song Moi" (lúc mạng chậm). Ctrl K tìm tên mới và tên cũ. Tải lại khi đang ở bộ → ••• → "Nhân bản bộ này" (bấm đúp "Nhân bản"). Kéo bản sao vào thư mục TOEIC. ••• của thư mục IELTS → "Đổi tên thư mục" → "IELTS Moi".
**Thấy gì**:
- Đổi tên xong thì đường dẫn, ô chọn bộ, "Vừa xem" đều đổi (REN-7.png). Ctrl K tìm ra tên mới, tên cũ không còn.
- Tải lại rồi Nhân bản vẫn chạy, ra đúng một bản "Rung Song Moi (bản sao)" với 3 từ (DUP-3.png).
- Kéo bộ vào TOEIC thì số đổi "6 bộ → 5 bộ", "1 bộ → 2 bộ" (FOLD-3.png).
- Đổi tên thư mục thì danh sách, đường dẫn và ô lọc ở Kho câu đều đổi theo (FR-3.png, FR-4.png).
- Không có nút bút chì để đổi tên ngay cạnh tên bộ; phải vào ••• mới thấy "Đổi tên bộ".
- Menu "Nội dung ▾" chọn xong vẫn mở (T-05-2.png, A63).
- Lời báo "Đang tải danh sách bộ từ…" nằm khá lâu ở đáy màn, kể cả khi đang mở hộp khác (DUP-2.png, CK-2.png).
**Đánh giá**:
- ổn: đổi tên, nhân bản, kéo vào thư mục đều chạy (A59 xong).
- khó: menu "Nội dung" chọn xong không tự đóng.
**Mức**: menu không tự đóng → (a) · lời báo "Đang tải" nằm lâu → (a).

### Ca thêm · Ctrl K
**Làm gì**: Ctrl K → gõ "trùng" → Enter. Gõ "duyệt", gõ "Ngọc", gõ ">".
**Thấy gì**:
- "Rà soát từ trùng lặp" mở hộp hỏi "Rà bộ nào?" (CK-2.png).
- Vì không em nào còn từ chờ duyệt, gõ "duyệt" ra "Không tìm thấy gì khớp", và gõ tên em cũng không thấy gợi ý duyệt (CK-3.png, CK-4.png).
**Đánh giá**: ổn (A30 xong). A38 chỉ thử được trường hợp "không em nào có từ chờ".
**Mức**: —.

### Ca thêm · Cài đặt tải lại; Level lớp
**Làm gì**: Cài đặt → tải lại trang. Thêm lớp → xem ô Level.
**Thấy gì**:
- Sau khi tải lại, cả 9 ô đều có số (1,3,7,14,30 · 3 · 0.7 · 2 · 7 · 70 · 30 · 2 · 5) (SET-3.png).
- Level lớp là ô chọn 4.0–7.5, không gõ chữ vào được. Nhưng mục đầu ghi "— theo lớp —", mà đây đang là chính cái lớp (LVL-1.png).
**Đánh giá**: ổn (A64 xong; A44 xong ở hộp Thêm lớp, chưa thử hộp Sửa lớp). Sai chữ: "theo lớp" trong hộp của lớp.
**Mức**: (a).

## 3. Đối chiếu "đúng là gì" (bảng 25/12)
- Đã đúng: A30, A35, A42, A43, A44 (hộp Thêm lớp), A46, A53, A54, A55 (không giao trùng), A57, A58, A59, A64, A73, B17.
- Đúng một phần:
  - A31: việc đã duyệt không hiện lại sau khi trang cập nhật, nhưng lúc mạng chậm vẫn còn trong chuông thêm khoảng 6 giây.
  - A41: lớp và em đúng; kéo bộ lúc mất mạng thì im lặng.
  - A45: Khoá đúng; Xoá không có lời báo.
  - A65: tôi chỉ thử ở "Dời hạn học xong" và web chặn đúng. CHƯA thử ở "Hẹn ngày ôn" trong chi tiết em.
- Còn sai:
  - A61: Xem trước không báo từ đã có.
  - A62: Giao nhanh không hiện hạn vừa đặt.
  - A63: menu "Nội dung" không tự đóng.
- Lỗi mới, không có trong bảng:
  - hạn chung khi giao nhiều bộ bị bỏ qua mà không nói;
  - chữ máy "(TypeError: Failed to fetch)" trên dải báo lúc tải lỗi (trái với "ghi hỏng thì báo thật, không chữ máy");
  - vạch thả của bộ lệch với chỗ bộ rơi vào;
  - "6/6 học sinh" khi lớp có 4 em;
  - Dời hạn: hộp đóng khi gõ sai ngày, và không có chữ "Đang lưu" lúc mạng chậm;
  - khung "Lần nhập … còn dở" hiện ra khi lần nhập đầu còn đang chạy.
- Đúng chung: bấm đúp ở mọi chỗ đã thử đều chỉ ra một lần. Lời báo mất mạng ở Sửa thông tin, Sắp xếp lớp và thứ tự em đều nói thật, chữ đang gõ không mất (OFF-1-0.png). Không thấy nhấp nháy.

## 4. Cần máy thật / Chưa thử được
- Cần máy thật:
  - phiên âm tự điền sau khi nhập (web giả không lấy được từ điển bên ngoài, cứ "thử lại lần 3");
  - mạng ở trường thật;
  - ô ngày kiểu "mm/dd/yyyy" có thể là do trình duyệt thử để tiếng Anh, máy thầy để tiếng Việt chắc khác.
- Chưa thử được:
  - A34, bảng "từ chưa xếp được vào buổi ôn" với Bỏ qua 1 tuần / Cho nghỉ: dữ liệu web giả hôm nay không có bảng này (phải có ngày vượt trần số từ). Trong ••• của "Việc cần làm" chỉ có "Đánh dấu đã xong", "Mở bộ", "Đã xử lý — ẩn mục này".
  - "Hẹn ngày ôn" trong chi tiết em.
  - Level ở hộp Sửa lớp.
  - B21, từ vừa giao thêm hiện trong "Từng từ của em".
  - A38 với em CÓ từ chờ (sau khi duyệt "arid" thì không em nào còn từ chờ).
  - Chế độ tối ở trang thầy.

## 5. Ảnh
Thư mục: /tmp/claude-0/s/248536763626/scratchpad/ndt-d1-thay/
Nên gửi thầy:
1. T-05-21-1.png: giao 4 bộ có hạn, web báo "Đã giao 4 bộ… giữ nguyên" mà hạn không được đặt.
2. STU-0.png: dải báo có chữ máy "(TypeError: Failed to fetch)".
3. DRAGOK-0.png + DRAGOK-3.png: vạch thả lệch với chỗ bộ rơi vào.
4. T-01-10.png: vừa duyệt xong mà chuông vẫn còn việc "xin nghỉ arid" (mạng chậm).
