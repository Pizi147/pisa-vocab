# Người dùng thử — Thầy, lượt 1 (25/12/2026)

Vai: thầy, máy tính 1366 (thêm một lượt điện thoại 390, nền sáng + nền tối). Web giả cổng 8303.
Nhóm: Tổng quan · Em cần nhắc · Việc cần làm · chuông · bảng lệnh Ctrl K · menu tài khoản · nền tối · tải lại · nút Back.
Ảnh: `/tmp/claude-0/s/248536763626/scratchpad/ndt-thay-1/` (117 ảnh).

## 1. Tóm tắt
- 6 tình huống, vai thầy: T-01, T-02, T-11 (Tổng quan) và thêm: bảng lệnh, menu tài khoản, mạng chậm / mất mạng. Kê được khoảng 85 nút / ô / liên kết, đã bấm 80.
- Chạy khoảng 30 phút.
- Đáng lo nhất: **số không khớp giữa các chỗ**. Chuông lúc mới mở trang ghi 11–12, bấm mở ra thì thành 14–15. Ô "Em cần chú ý" ghi 5 nhưng "Em cần nhắc hôm nay" chỉ có 4 em. Danh sách Việc cần làm tự đổi việc sau khi mở chuông. Thầy nhìn số sẽ không biết tin số nào.

## 2. Từng tình huống

### T-02 · thầy · 1366 — "Hôm nay lớp học thế nào"
**Làm gì**: mở Tổng quan → bấm lần lượt 3 ô to → Chép danh sách → bấm từng tên em trong Em cần nhắc hôm nay → mọi nút trong Việc cần làm (Mở bộ có từ đó, Dời hạn (Hủy rồi Lưu), •••, Xem N em, Tiến độ, Duyệt 1 từ, Xem danh sách file, Bổ sung câu, Xem cả N việc / Thu gọn, Còn N việc nhỏ hơn trong chuông) → thẻ lớp → Lịch sử học (7 ngày / 14 ngày / 1 tháng, ba ô "?") → Báo cáo tuần (Sao chép, Đóng) → Back của trình duyệt → tải lại trang.

**Thấy gì**:
- 3 ô to có số, không thấy NaN (`T-02-1.png`). Em cần nhắc có tên, có Chép danh sách; dán ra được 4 dòng gọn ("Nhắc học hôm nay (25/12): - Đỗ Thị Hồng Nhung (Lớp 9B2): chưa học buổi nào…"), có báo "Đã chép — dán vào Zalo nhóm lớp" (`T-02-10.png`).
- Việc cần làm hiện sẵn 3 việc, mỗi việc có một nút (`T-02-2.png`). Bấm xong thì số đổi ngay: ẩn một việc 13→12 và chuông 15→14 (`T-02-17.png`); Dời hạn → còn 11 việc, "18 từ của bộ trễ hạn" thành 7 (`T-02-19.png`); Duyệt 1 từ → "Đã duyệt 1 từ cho Nguyễn Văn An", ô Em cần chú ý 5→4 (`T-02-22.png`).
- **Ô "Em cần chú ý" ghi 5**, chú thích "im ắng / có từ quá hạn ≥ 3 ngày". Nhưng Em cần nhắc hôm nay (luật rộng hơn: quá hạn ≥ 1 ngày) chỉ có 4 em. Bấm vào ô thì em thứ 5 là Nguyễn Văn An, "lần cuối 1 ngày trước · 1 từ xin nghỉ, chờ duyệt": không im ắng, cũng không có từ quá hạn (`T-02-7.png`). Duyệt xong thì ô về 4.
- Bấm ô "Em đã học hôm nay": bảng bên mở tên "✅ Chưa vào làm bài hôm nay". Dấu ✅ đặt trước một danh sách em CHƯA học là ngược nghĩa (`T-02-3.png`).
- Bấm ô "Từ quá hạn" (số 0): sang trang Tiến độ chung, không thấy 18 từ trễ hạn nằm ở đâu (`T-02-9.png`).
- Dòng nhóm lớp ghi "Lớp 8A1: 3 em cần chú ý (3 gấp) · **0/4 em không làm bài trên 2 ngày**", trong khi có 2 em chưa học buổi nào. Câu này đọc không hiểu (`T-01-3.png`). Mỗi em trong nhóm lại lặp ý hai lần: "chưa học lần nào / chưa học lần nào trong 30 ngày".
- Hộp Dời hạn có sẵn ngày 01/01/2027 nhưng không nói đang dời bộ nào, cho lớp nào (`T-02-18.png`).
- Duyệt 1 từ duyệt luôn, không cho thấy đó là từ nào.
- Ẩn một việc bằng ••• chỉ báo "Đã ẩn — chỉ hiện lại nếu tình hình xấu đi". Không nói có thể lấy lại ở chuông → "Xem lại các mục đã ẩn" (`T-02-17.png`).
- "Mở bộ có từ đó" (việc "2 từ chưa có nghĩa nào: Adapt, deplete") chỉ mở bộ IELTS Society, phải cuộn mới thấy danh sách từ. Từ "deplete" nằm bộ khác thì không có đường tới (`T-02-15.png`).
- "Còn 1 file SQL cần dán" → hộp "Dữ liệu web (Supabase) chưa chạy đủ file SQL… Mở Supabase → SQL Editor → dán từng file → Run". Thầy không biết code sẽ không làm được việc này, mà lại xếp ở mức "Nên làm" (`T-01-5.png`).
- Chữ có dấu cách thừa trước dấu chấm: "Adapt, deplete ." · "chưa có câu nào trong kho ."
- Thẻ lớp → vào thẳng Tiến độ của lớp đó. Báo cáo tuần có nội dung, Sao chép được (`T-02-27.png`). Nhưng báo cáo ghi Lớp 9B2 "0 câu · 0% đúng", còn thẻ lớp ghi "—" cho cùng tuần.
- Ô "?" của "Em có học" giải thích "làm đủ 10 câu", còn Báo cáo tuần ghi "làm đủ 10 câu **hoặc xong hết phần ôn**". Biểu đồ cả trường không ngày nào tới 10 câu mà vẫn "1/6 em có học", nên lời ở ô "?" thiếu (`T-02-32-0.png`).
- Back: từ trang một em quay về Tổng quan, danh sách Việc cần làm vẫn mở như cũ ✓. Tải lại ở trang một em thì vẫn đứng đúng trang đó ✓.
- Mở bảng bên (vd "Chưa vào làm bài hôm nay") rồi bấm Back: trang rời Tổng quan, về trang xem trước đó, chứ không đóng bảng.

**Đánh giá**:
- ổn: 3 ô có số; Chép danh sách; Việc cần làm ≤ 3 việc, mỗi việc một nút; số đổi ngay sau khi làm; Back và tải lại giữ chỗ.
- sai: ô Em cần chú ý tính cả em chỉ có từ chờ duyệt, không đúng chú thích, lệch với Em cần nhắc.
- sai: "0/4 em không làm bài trên 2 ngày".
- sai: lời ô "?" của Em có học thiếu ý "hoặc xong phần ôn"; Báo cáo tuần "0% đúng" so với "—".
- khó: hộp Dời hạn không nói bộ / lớp nào; Duyệt 1 từ không cho thấy từ nào; ô Từ quá hạn không dẫn tới từ.
- khó: việc "file SQL / Supabase" là chữ máy, thầy không tự làm được.
- thừa: dấu ✅ ở "Chưa vào làm bài"; mỗi em trong nhóm lặp "chưa học lần nào" hai lần.

**Mức**: ô Em cần chú ý, "0/4 em…", lời ô "?", "0%" so với "—", dấu cách thừa, ✅, hộp Dời hạn thiếu tên bộ → (a). Việc file SQL nên để đâu và nói thế nào; Duyệt có cho xem từ trước không; Back có nên đóng bảng bên không → (b).

### T-01 · thầy · 1366 — "Có gì cần tôi để ý không"
**Làm gì**: bấm chuông → bấm từng loại dòng (Mở bộ để dời hạn hoặc đánh dấu xong · Mở Việc cần làm — xem cả danh sách · Mở bộ từ · Xem danh sách file · Bổ sung câu · Mở kho câu hỏi để gắn nghĩa · Thêm câu cho bộ này) → ✕ "Đã xử lý — ẩn mục này" → Xem lại các mục đã ẩn → Hiện lại → Đã xử lý hết → Hiện lại hết → đóng chuông bằng: bấm chuông lần nữa, Esc, bấm ra ngoài.

**Thấy gì**:
- Danh sách chia Gấp / Nên làm / Khi rảnh, câu dễ hiểu (`T-01-1.png`). Mỗi dòng tới đúng chỗ: Mở bộ → đúng bộ; Mở Việc cần làm → cuộn tới Việc cần làm, mở sẵn các nhóm (`T-01-3.png`); Bổ sung câu / Thêm câu → Kho câu hỏi, chọn sẵn đúng bộ, có báo "Đã mở Kho câu hỏi cho bộ này" (`T-01-6.png`, `T-01-8.png`).
- **Số trên chuông không thật**: mới tải trang thì ghi 11 (hoặc 12), bấm mở ra thì thành 14 (hoặc 15). Chờ 10 giây không mở thì vẫn ghi 11. Tải lại trang lại về 11–12 (`T-02-26.png` so với `T-01-1.png`, `T-A-5.png` ghi 12).
- **Việc cần làm đổi việc sau khi mở chuông**: lần đầu có "Bộ IELTS Environment có 1 từ nhiều nghĩa (attack)…". Mở chuông xong thì việc đó biến mất, thay bằng "Nguyễn Văn An / Vũ Quốc Bảo sắp hết câu cho 3 từ". Tổng vẫn ghi 11 việc. Sau đó hiện thêm nút "Còn 3 việc nhỏ hơn trong chuông", trong khi chuông 15 − Việc cần làm 11 = 4.
- Mở chuông lần hai: chuông nhớ chỗ cuộn cũ nên mở ra ở cuối danh sách (mục Khi rảnh), không thấy mục Gấp ở trên (`T-D-2.png`).
- "Đã xử lý hết" ẩn 13 việc một lần, không hỏi lại. Báo "Đã ẩn 13 mục — còn 1 việc không ẩn được" (`T-01-13.png`). Chuông còn 1, nhưng Tổng quan vẫn ghi **9 việc cần làm, 3 gấp**: hai chỗ nói hai chuyện.
- Hộp "Các mục đã ẩn" có Hiện lại ✓ (`T-01-11.png`). Nhưng mỗi lần bấm Hiện lại thì hộp tự đóng; hiện lại 14 mục phải mở lại hộp 14 lần. Hiện lại một việc thì chuông lên số ngay, còn Việc cần làm phải tải lại trang mới khớp.
- "Xem lại các mục đã ẩn (0)" vẫn hiện khi không có gì ẩn. Chữ xám nhỏ khoảng 13 px, khó thấy.
- Đóng chuông: bấm chuông lần nữa ✓, Esc ✓ (con trỏ về lại chuông). Bấm ra ngoài thì chuông đóng **và** cú bấm đó lọt xuống thứ nằm dưới: bấm vào ô "Em đã học hôm nay" là mở luôn bảng bên (`T-01-9.png`).

**Đánh giá**:
- ổn: chia mức rõ; mỗi dòng tới đúng chỗ; có ✕ ẩn và Hiện lại.
- sai: số trên chuông lúc chưa mở thấp hơn số thật.
- sai: Việc cần làm đổi việc và "Còn N việc nhỏ hơn" không khớp phép trừ.
- sai: "Đã xử lý hết" ở chuông không ẩn ở Việc cần làm (9 việc so với 1).
- khó: chuông mở lại ở cuối danh sách; Hiện lại từng mục phải mở lại hộp.
- khó: bấm ra ngoài để đóng thì bấm luôn thứ ở dưới.
- thiếu: "Đã xử lý hết" không hỏi lại trước khi ẩn 13 việc.

**Mức**: số chuông, Việc cần làm đổi việc, phép trừ "Còn N việc", chuông mở lại ở cuối, Hiện lại tự đóng hộp → (a). "Đã xử lý hết" có hỏi lại không, có ẩn luôn ở Việc cần làm không → (b).

### Bảng lệnh Ctrl K · thầy · 1366 — "Tìm nhanh, làm nhanh"
**Làm gì**: Ctrl K và bấm ô "Tìm hoặc gõ lệnh" → gõ ">" xem 12 lệnh → chạy từng lệnh → tìm "an", "Văn An", "8A1", "adapt", "environment", "nhung", "zzzz" → Enter, bấm chuột vào kết quả → ↑ ↓ (cả vòng lên đầu) → Tab / Shift+Tab → Esc → bấm nền.

**Thấy gì**:
- Mở ra có "vừa xem", gõ ">" ra 12 lệnh (`T-K-1.png`, `T-K-2.png`). Tạo bộ từ mới / Tạo thư mục / Thêm lớp / Thêm học sinh mở đúng hộp, con trỏ nằm sẵn trong ô đầu. Xem tổng quan / Xem tiến độ / Kho câu hỏi / Cài đặt sang đúng trang. Đổi sáng / tối chạy ✓. Hai lệnh "Em im ắng từ 3 ngày" (4 em) và "Em chưa vào làm bài hôm nay" (6 em) mở bảng bên ✓.
- **"Rà soát từ trùng lặp"** → sang Bộ từ vựng và báo "Hãy mở một bộ từ trước". Lệnh đã cho chọn ở mọi chỗ mà chạy thì bảo đi làm việc khác (`T-K-7.png`).
- **"Duyệt từ xin nghỉ của Nguyễn Văn An"** (An đã được duyệt hết) và **"Duyệt từ xin nghỉ của Đỗ Thị Hồng Nhung"** (em chưa học buổi nào) vẫn có trong danh sách. Bấm vào thì sang trang em và báo "Hãy mở một bộ từ trước": sai lời, ngõ cụt (`T-K-21.png`).
- Tìm em / lớp / bộ / từ đều ra và mở đúng (từ "adapt" mở bảng bên của từ, `T-K-17b.png`). Không có kết quả thì báo "Không tìm thấy gì khớp." ✓. Giao thêm từ cho… mở hộp ✓, Xem với tư cách… mở màn của em ✓.
- ↑ ↓ chạy, ở đầu bấm ↑ thì vòng xuống cuối. Tab đi từ ô gõ sang kết quả, Shift+Tab về ô gõ. Esc đóng, con trỏ về nút tìm. Bấm nền thì đóng ✓.
- Nhãn nổi "Đóng (Esc)" ở bảng bên của từ bị cắt mất nửa trên ở mép màn (`T-K-17b.png`).
- Bảng bên của từ "adapt" ghi "2 em đang yếu từ này" nhưng liệt kê 3 em; trong đó Vũ Quốc Bảo (lớp 9B2) "chưa làm câu nào" mà nằm dưới mục "Cả lớp" đang xem 8A1.

**Đánh giá**:
- ổn: mở nhanh, tìm đúng, phím đều chạy, đóng đúng.
- sai: hai lệnh Duyệt / Rà soát dẫn tới "Hãy mở một bộ từ trước".
- thừa: gợi ý "Duyệt từ xin nghỉ" cho em không có từ nào xin nghỉ.
- sai: "2 em đang yếu" mà ra 3 em, lẫn em lớp khác.

**Mức**: (a) với hai lệnh ngõ cụt và gợi ý thừa; (a) với nhãn "Đóng (Esc)" bị cắt; (b) với bảng bên của từ (ngoài nhóm này, để người rà Tiến độ xem thêm).

### Menu tài khoản · thầy · 1366
**Làm gì**: bấm hình người → Cài đặt · Chơi đoán từ (→ Về trang quản trị, Back, Forward) · Đổi sang nền sáng / tối · Đăng xuất (→ Back). Thử đóng menu bằng Esc và bằng bấm ra ngoài.

**Thấy gì**: đủ bốn mục như danh sách kiểm (`T-A-1.png`). Cài đặt sang đúng trang. Chơi đoán từ mở ngay trong tab, có "Về trang quản trị" (`T-A-4.png`). Đổi nền chạy, tên mục đổi theo ("Đổi sang nền sáng" / "nền tối"). Đăng xuất về trang đăng nhập quản trị, không hỏi lại. Esc đóng menu, con trỏ về lại hình người. Nút hình người không có tên cho trình đọc màn hình (chỉ nghe "nhóm"). Menu không ghi đang đăng nhập là ai.

**Đánh giá**: ổn. Thiếu tên cho nút hình người.
**Mức**: (a) tên nút.

### Nền tối · thầy · 1366 và 390
**Làm gì**: đổi nền tối bằng bảng lệnh rồi bằng menu; xem Tổng quan, chuông, bảng lệnh; ở 390 mở bằng máy đang để nền tối.
**Thấy gì**: nền xám than, chữ sáng, số đỏ / cam vẫn đọc được, không chỗ nào chói trắng (`T-D-1.png`, `T-D-2.png`, `T-11-9.png`). Máy để nền tối thì trang tự theo.
**Đánh giá**: ổn. **Mức**: —

### T-11 · thầy · 390 — "Xem nhanh trên điện thoại" (phần Tổng quan + Lớp & HS)
**Làm gì**: mở Tổng quan ở 390, cuộn hết; chạm chuông, kính lúp, hình người; sang Lớp & HS. Đo cỡ nút, cỡ chữ.
**Thấy gì**:
- 5 tab nằm gọn trong màn (Tổng quan · Lớp & HS · Bộ từ · Câu hỏi · Tiến độ), không kéo ngang (`T-11-1.png`).
- Lớp & HS: mỗi em một thẻ, không kéo ngang ✓ (`T-11-6.png`).
- Nút đều ≥ 44 px, trừ ba ô "?" ở Lịch sử học (14×14 px).
- Em cần nhắc hôm nay: tên ngắn ("Lê Minh Khoa", "Vũ Quốc Bảo") nằm thấp, dòng "Lớp 8A1 · chưa học buổi nào" nằm cao hơn bên phải: lệch hàng. Tên dài "Nguyễn Hoàng Bảo Ngọc Phương Thảo Anh" xuống dòng, chữ "Anh" sát dòng dưới (`T-11-1.png`).
- Chữ phụ (Lớp · chưa học buổi nào, chú thích ô, lời trong Việc cần làm) khoảng 13–14 px, hơi nhỏ khi đọc trên điện thoại.
- Bảng lệnh ở 390: chữ gợi ý trong ô bị cắt ("(gõ > để"). Dòng phím tắt ↑↓ / Enter / Esc vô ích trên điện thoại (`T-11-4.png`).
- Chuông và menu tài khoản mở vừa màn (`T-11-3.png`, `T-11-5.png`).

**Đánh giá**: ổn phần chính. Khó: tên và dòng phụ lệch hàng; ô "?" nhỏ. Thừa: dòng phím tắt trên điện thoại.
**Mức**: (a) lệch hàng, ô "?"; (c) chữ phụ 13–14 px trên trang thầy, dòng phím tắt.

### Mạng chậm / mất mạng · thầy · 1366
**Làm gì**: web giả mạng chậm → tải lại Tổng quan; mạng lỗi → tải lại; mạng tốt lại → bấm Thử lại.
**Thấy gì**:
- Mạng chậm: có khung xám chờ và chữ "đang kiểm tra…", không trắng màn (`T-M-3000.png`) ✓.
- Mất mạng: hai băng đỏ chồng nhau ở trên cùng: "Trang Tổng quan chưa tải đủ số liệu… **(TypeError: Failed to fetch)**" và "…(Không tải được cấu hình: **TypeError: Failed to fetch**)". Khung xám và "Việc cần làm — đang kiểm tra…" đứng mãi. Băng còn nói "các con số đang hiện có thể thiếu" trong khi chẳng có số nào hiện (`T-M-loi.png`).
- Bấm Thử lại một lần thì hết cả hai băng, số về đủ ✓.

**Đánh giá**: sai: còn chữ máy "TypeError: Failed to fetch" (đợt 23/12 ghi là đã sửa thành "mất kết nối mạng — kiểm tra wifi/4G"). Khó: "đang kiểm tra…" đứng mãi, không nói là đã thua.
**Mức**: (a).

## 3. Đối chiếu "đúng là gì"
- Danh sách kiểm §2 Tổng quan: 3 ô có số ✓ · Em cần nhắc + Chép danh sách ✓ · Việc cần làm ≤ 3 việc, mỗi việc một nút ✓ · thẻ lớp vào thẳng tiến độ lớp ✓ · Báo cáo tuần + Sao chép ✓ · chuông bấm dòng tới đúng chỗ ✓ · hình người đủ 4 mục ✓.
- PRODUCT.md "nhãn trạng thái phải nói đúng sự thật": số trên chuông lúc chưa mở thấp hơn số thật; ô Em cần chú ý không đúng chú thích; chuông "đã xử lý hết" mà Tổng quan còn 9 việc → **khác**.
- PRODUCT.md "thầy không biết code, không thuật ngữ": việc "file SQL / Supabase / SQL Editor" và băng "TypeError: Failed to fetch" → **khác**.
- PRODUCT.md "mạng hỏng thì báo lỗi": có báo ✓, nhưng lời còn chữ máy và phần Việc cần làm vẫn ghi "đang kiểm tra…".
- Bảng thuật ngữ 23/12: Việc cần làm / chuông vẫn ghi "Bộ … trễ hạn 3 ngày" (đúng chữ "trễ hạn" cho bộ ✓). Thẻ lớp "từ quá hạn" ✓. Chữ "Gán" không gặp trong nhóm này.
- T-11: 5 tab trong màn ✓, mỗi em một thẻ ✓, không kéo ngang ✓.

## 4. Cần máy thật / Chưa thử được
- Cần máy thật: ô chọn ngày ở hộp Dời hạn hiện kiểu Mỹ "mm/dd/yyyy" trên máy thử (`T-02-15.png`); máy Windows tiếng Việt có thể khác. Chép danh sách rồi dán vào Zalo thật. Đoán từ (nghiêng máy).
- Chưa thử được: nút ••• của dòng "Nguyễn Văn An — 1 từ xin nghỉ" (bấm Duyệt trước nên dòng biến mất). "Mở kho câu hỏi để gắn nghĩa" ngay trong Việc cần làm (việc đó tự biến khỏi danh sách sau khi mở chuông; đã bấm bản trong chuông). Nút Đóng của hộp "Các mục đã ẩn" (hộp tự đóng sau mỗi lần Hiện lại). Trình đọc màn hình thật. Đăng xuất rồi bấm Back vẫn vào lại trang thầy, nhưng đó là do web giả tự đăng nhập nên không kết luận được.
- Một lần trình duyệt thử tự tắt giữa chừng (sau khi bấm Xem cả 11 việc). Mở lại và làm lại bước đó thì không gặp lại; chưa rõ do máy thử hay do web.

## 5. Ảnh
Thư mục: `/tmp/claude-0/s/248536763626/scratchpad/ndt-thay-1/`
Nên gửi thầy:
1. `T-02-7.png`: ô Em cần chú ý = 5, em thứ 5 chỉ có từ chờ duyệt; dòng "0/4 em không làm bài trên 2 ngày".
2. `T-01-13.png`: chuông "Đã xử lý hết" còn 1, Tổng quan vẫn 9 việc cần làm.
3. `T-M-loi.png`: mất mạng, băng còn "TypeError: Failed to fetch".
4. `T-K-21.png`: lệnh "Duyệt từ xin nghỉ" ra "Hãy mở một bộ từ trước".

## 6. Bảng phủ nút

| Màn | Nút / ô / liên kết | Đã bấm? | Ổn / có vấn đề |
|---|---|---|---|
| Thanh trên | Tab Tổng quan | ✓ | ổn |
| Thanh trên | Tab Lớp & Học sinh | ✓ | ổn |
| Thanh trên | Nội dung ▾ → Bộ từ vựng, Kho câu hỏi | ✓ | ổn (Esc đóng) |
| Thanh trên | Tab Tiến độ | ✓ | ổn |
| Thanh trên | Chữ "PISA Vocab" | ✓ | bấm không về Tổng quan (c) |
| Thanh trên | Ô Tìm hoặc gõ lệnh | ✓ | ổn |
| Thanh trên | Chuông | ✓ | số lúc chưa mở sai (a) |
| Thanh trên | Hình người | ✓ | thiếu tên cho trình đọc màn hình (a) |
| Thanh Vừa xem | Thẻ tên em / bộ / lớp | ✓ | ổn |
| Tổng quan | Báo cáo tuần → Sao chép, Đóng | ✓ | 9B2 "0% đúng" so với "—" (a) |
| Tổng quan | Ô Em đã học hôm nay → bảng bên, dòng em, ✕, Esc | ✓ | dấu ✅ ngược nghĩa (a) |
| Tổng quan | Ô Em cần chú ý | ✓ | số 5 không đúng chú thích (a) |
| Tổng quan | Ô Từ quá hạn | ✓ | không dẫn tới từ (b) |
| Tổng quan | Chép danh sách | ✓ | ổn |
| Tổng quan | 4 tên em trong Em cần nhắc | ✓ ×4 | ổn; 390 lệch hàng (a) |
| Việc cần làm | Mở bộ có từ đó | ✓ | chỉ mở 1 trong 2 bộ (b) |
| Việc cần làm | ••• → Đã xử lý — ẩn mục này | ✓ | không nói chỗ lấy lại (b) |
| Việc cần làm | Dời hạn → Hủy / Lưu | ✓ | hộp không ghi bộ / lớp (a) |
| Việc cần làm | ••• bộ trễ hạn → Đánh dấu đã xong / Mở bộ | ✓ | ổn |
| Việc cần làm | Xem 3 em / Xem 2 em (mở, đóng) | ✓ | "0/4 em không làm bài…" (a) |
| Việc cần làm | Tiến độ (trong nhóm lớp) | ✓ | ổn |
| Việc cần làm | Duyệt 1 từ | ✓ | không thấy từ nào (b) |
| Việc cần làm | ••• của dòng Nguyễn Văn An | ✗ | dòng mất sau khi Duyệt |
| Việc cần làm | Xem danh sách file → Đóng | ✓ | chữ máy SQL / Supabase (b) |
| Việc cần làm | Mở kho câu hỏi để gắn nghĩa | ✗ (bấm bản ở chuông) | việc tự biến khỏi danh sách (a) |
| Việc cần làm | Bổ sung câu (3 dòng) | ✓ | ổn, chọn sẵn đúng bộ |
| Việc cần làm | ••• dòng "chưa có câu / sắp hết câu" | ✓ (1 dòng) | ổn |
| Việc cần làm | Xem cả N việc / Thu gọn | ✓ | ổn |
| Việc cần làm | Còn N việc nhỏ hơn trong chuông | ✓ | số không khớp (a) |
| Các lớp | Thẻ Lớp 8A1, Lớp 9B2 | ✓ ×2 | ổn |
| Lịch sử học | Mở / đóng | ✓ | vẫn ghi "bấm để mở" khi đã mở (c) |
| Lịch sử học | 7 ngày · 14 ngày · 1 tháng | ✓ ×3 | ổn |
| Lịch sử học | Ô "?" ×3 | ✓ ×3 | lời "Em có học" thiếu (a); 14 px ở 390 (a) |
| Chuông | Đã xử lý hết | ✓ | không hỏi lại; lệch Việc cần làm (b) |
| Chuông | ✕ Đã xử lý — ẩn mục này | ✓ | ổn |
| Chuông | Mở bộ để dời hạn hoặc đánh dấu xong | ✓ | ổn |
| Chuông | Mở Việc cần làm — xem cả danh sách | ✓ | ổn |
| Chuông | Mở bộ từ | ✓ | ổn |
| Chuông | Xem danh sách file | ✓ | chữ máy (b) |
| Chuông | Bổ sung câu | ✓ | ổn |
| Chuông | Mở kho câu hỏi để gắn nghĩa | ✓ | ổn |
| Chuông | Thêm câu cho bộ này | ✓ | ổn |
| Chuông | Xem lại các mục đã ẩn → Hiện lại | ✓ | hộp tự đóng sau mỗi lần (a) |
| Chuông | Đóng (hộp mục đã ẩn) | ✗ | hộp tự đóng trước |
| Chuông | Đóng: bấm chuông lại / Esc / bấm ngoài | ✓ | bấm ngoài lọt xuống thứ ở dưới (b); mở lại ở cuối danh sách (a) |
| Bảng lệnh | Ctrl K, ↑ ↓, Tab, Shift+Tab, Esc, bấm nền | ✓ | ổn |
| Bảng lệnh | Tạo bộ từ mới / Tạo thư mục / Thêm lớp / Thêm học sinh | ✓ ×4 | ổn |
| Bảng lệnh | Rà soát từ trùng lặp | ✓ | ngõ cụt (a) |
| Bảng lệnh | Xem tổng quan / Xem tiến độ / Kho câu hỏi / Cài đặt | ✓ ×4 | ổn |
| Bảng lệnh | Đổi sáng / tối | ✓ | ổn |
| Bảng lệnh | Em im ắng từ 3 ngày / Em chưa vào làm bài hôm nay | ✓ ×2 | ổn |
| Bảng lệnh | Kết quả: em, lớp, bộ, từ, không thấy | ✓ | ổn; "Đóng (Esc)" bị cắt (a) |
| Bảng lệnh | Giao thêm từ cho… / Xem với tư cách… | ✓ ×2 | ổn |
| Bảng lệnh | Duyệt từ xin nghỉ của… | ✓ ×2 | ngõ cụt, gợi ý thừa (a) |
| Menu tài khoản | Cài đặt | ✓ | ổn |
| Menu tài khoản | Chơi đoán từ → Về trang quản trị | ✓ | ổn |
| Menu tài khoản | Đổi nền | ✓ | ổn |
| Menu tài khoản | Đăng xuất | ✓ | ổn |
| Menu tài khoản | Esc / bấm ngoài | ✓ | ổn |
| Trình duyệt | Back, Forward, tải lại | ✓ | Back khi bảng bên đang mở thì rời trang (b) |
| Băng mất mạng | Thử lại, ✕ | ✓ (Thử lại) | còn "TypeError" (a) |
| 390 | 5 tab, chuông, kính lúp, hình người, Lớp & HS | ✓ | ổn; bảng lệnh cắt chữ gợi ý (c) |

Tổng: kê được khoảng 85 nút / ô / liên kết · đã bấm 80 · chưa bấm 3 (••• dòng An, Mở kho câu hỏi để gắn nghĩa trong Việc cần làm, Đóng hộp mục đã ẩn) và nút ✕ của băng mất mạng.
