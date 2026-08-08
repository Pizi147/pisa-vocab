# Giải đáp chi tiết: Hệ thống ghi nhớ, đánh giá và lộ trình nâng cấp AI

(Bản khôi phục từ Google Drive — nội dung gốc của Lần 6, vẫn đúng cho bản hiện tại.)

Tài liệu này trả lời cặn kẽ các câu hỏi của bạn về cách hệ thống hoạt động.

## PHẦN 1: Học sinh chọn Dễ nhớ / Bình thường / Khó nhớ thì chuyện gì xảy ra?

Hệ thống dùng thuật toán SM-2 (giống app Anki nổi tiếng). Mỗi từ có một "khoảng cách ôn tập" — số ngày chờ trước khi từ đó quay lại bắt học sinh ôn.

### Khi học sinh bấm "Dễ nhớ"
- Khoảng ôn giãn ra NHANH: lần đầu 1 ngày → lần 2 khoảng 6 ngày → lần 3 khoảng 16 ngày → lần 4 khoảng 45 ngày...
- Hệ số giãn của từ đó cũng tăng nhẹ, nghĩa là các lần sau còn giãn nhanh hơn nữa.
- Ý nghĩa: từ dễ thì ít làm phiền học sinh, dành thời gian cho từ khó.

### Khi học sinh bấm "Bình thường"
- Khoảng ôn giãn ra VỪA PHẢI: 1 ngày → 6 ngày → ~15 ngày → ~38 ngày...
- Hệ số giãn giữ nguyên hoặc giảm rất nhẹ.

### Khi học sinh bấm "Khó nhớ"
- Hệ thống coi như học sinh **chưa thuộc từ này**:
  - Chuỗi nhớ bị RESET về 0 (như từ mới).
  - Từ quay lại ôn **ngay ngày mai**.
  - Hệ số giãn của từ giảm xuống — kể cả sau này nhớ được, từ này vẫn quay lại thường xuyên hơn các từ khác vì đã có "tiền sử khó".
- Ví dụ: từ "environment" đã đạt khoảng ôn 15 ngày, học sinh bấm "Khó nhớ" → ngày mai phải ôn lại, và phải trả lời tốt liên tiếp vài lần nữa mới leo lại được mức 15 ngày.

### Khi học sinh làm bài tập (trắc nghiệm, điền từ, nối từ, đồng nghĩa)
- Trả lời **đúng** = tương đương bấm "Bình thường" → khoảng ôn giãn tiếp.
- Trả lời **sai** = tương đương bấm "Khó nhớ" → reset, ôn lại ngày mai.
- Nghĩa là: bài tập và flashcard cùng chung một lịch ôn — học sinh làm sai bài tập thì từ đó tự động quay lại flashcard ngày mai, không cần bạn can thiệp.

### Tóm tắt "phương án lặp lại khi học không tốt"
Học sinh học kém 1 từ → từ đó xuất hiện lại NGÀY MAI trong mục "Cần ôn tập hôm nay" → nếu lại quên, tiếp tục lặp ngày mai nữa → chỉ khi trả lời tốt, khoảng cách mới bắt đầu giãn 1 → 6 → 15 → 30+ ngày. Từ càng khó với học sinh thì tần suất gặp lại càng dày. Đây chính là cốt lõi của spaced repetition: hệ thống tự phân bổ công sức vào đúng những từ học sinh yếu.

## PHẦN 2: Từ lặp lại sau 3-5 ngày trông như thế nào? Bạn can thiệp ra sao?

### Phía học sinh
- Mỗi ngày mở trang chủ, học sinh thấy ô "🔥 Cần ôn tập hôm nay" với số từ đến hạn (tất cả những từ có ngày ôn ≤ hôm nay, từ mọi bộ từ vựng).
- Bấm "Ôn tập ngay" → vào phiên flashcard chỉ gồm đúng những từ đến hạn đó.
- Từ chưa đến hạn không xuất hiện — học sinh không bị ngợp.

### Phía bạn (admin)
Vào **Tổng quan → tiến độ chi tiết** → chọn học sinh → "Xem chi tiết". Với TỪNG TỪ, bạn có thể:
- **📜 Xem lịch sử**: từ này học sinh đã ôn những ngày nào, bằng dạng bài gì (flashcard/trắc nghiệm/điền từ...), kết quả đúng/sai, và mức tự đánh giá (Dễ nhớ/Bình thường/Khó nhớ) từng lần.
- **📅 Hẹn ôn**: chọn một ngày bất kỳ → từ đó sẽ tự động xuất hiện trong mục "Cần ôn tập hôm nay" của học sinh vào đúng ngày đó (đè lên lịch tự động của thuật toán).
- **🔥 Ôn hôm nay**: đưa từ vào danh sách ôn của học sinh ngay lập tức — dùng khi bạn thấy học sinh cần ôn gấp từ nào đó.

### Về "bài tập chuyên sâu tự generate"
Phần tự sinh bài tập bằng AI chưa bật (xem Phần 4). Hiện tại các từ đến hạn ôn sẽ được luyện qua flashcard; học sinh muốn luyện thêm dạng bài tập thì vào từng bộ từ và chọn dạng bài. Khi nào bật AI, các câu bài tập sẽ tự sinh mới theo level.

## PHẦN 3: Hệ thống đánh giá "mức độ nhớ" (fill bar %)

### Cách tính
Mỗi từ của mỗi học sinh có thanh % tính từ 2 yếu tố:
- **60% từ "độ bền trí nhớ"**: khoảng ôn hiện tại so với mốc 30 ngày. Từ có khoảng ôn 15 ngày = 50% phần này; đạt 30 ngày trở lên = tối đa. Nghĩa là: chỉ khi học sinh vẫn nhớ từ sau cả THÁNG, phần này mới đầy.
- **40% từ "độ chính xác"**: tỉ lệ trả lời đúng trên toàn bộ lịch sử ôn của từ đó.

Công thức: % = 60% × (khoảng ôn / 30 ngày) + 40% × (số lần đúng / tổng số lần)

### Ý nghĩa các mốc
- **0–39% (đỏ)**: từ mới hoặc hay quên — cần chú ý.
- **40–69% (cam)**: đang tiến bộ, nhớ được vài ngày đến 1-2 tuần.
- **70–99% (xanh)**: nhớ khá bền.
- **100% ✅**: nhớ bền sau ~1 tháng VÀ tỉ lệ đúng cao — coi là hoàn thành. Nếu sau đó học sinh quên (bấm Khó nhớ), % sẽ tụt xuống lại — đúng như trí nhớ thật.

Thanh này hiển thị ở: trang "Tiến độ của tôi" của học sinh, và bảng chi tiết từng từ trong trang admin.

## PHẦN 4: Tự sinh câu văn theo level IELTS bằng AI — cần gì?

### Những gì đã làm sẵn
- Bạn đã có thể đặt **level IELTS (4.0–7.5)** cho từng lớp (mục Lớp học) và từng học sinh (mục Học sinh). Level riêng của học sinh được ưu tiên; nếu trống thì dùng level của lớp.
- Đây là dữ liệu nền để AI biết cần sinh câu ở độ khó nào.

### Vì sao chưa bật AI ngay được?
Web hiện là trang tĩnh (không có máy chủ riêng). Muốn AI sinh câu, cần gọi đến dịch vụ AI bên ngoài (Claude, OpenAI, Gemini...), và mọi dịch vụ đều yêu cầu **API key** — chuỗi bí mật gắn với tài khoản trả phí (hoặc gói miễn phí có giới hạn).

### Bạn cần cung cấp gì (khi nào muốn bật)
1. **Một API key**. Gợi ý dễ nhất: Google AI Studio (aistudio.google.com) — đăng ký bằng tài khoản Google, có gói miễn phí đủ dùng cho lớp học nhỏ (giới hạn số lượt/phút). Trả phí thì OpenAI/Claude cũng tương tự vài chục đến vài trăm nghìn VNĐ/tháng tùy mức dùng.
2. **Chọn 1 trong 2 cách tích hợp**:
   - **Cách đơn giản (kém an toàn hơn)**: dán key thẳng vào file web. Ai rành kỹ thuật xem source sẽ thấy key và có thể dùng chùa → nên đặt giới hạn chi tiêu trên tài khoản AI.
   - **Cách an toàn (khuyên dùng)**: tạo một Supabase Edge Function làm trung gian — key giấu ở phía Supabase, web chỉ gọi function. Cần thao tác cài Supabase CLI trên máy bạn 1 lần (Claude sẽ hướng dẫn từng bước khi bạn sẵn sàng).
3. **Không cần database gì thêm** — bảng từ vựng + level đã đủ để AI làm việc.

### Khi bật AI, sẽ có gì?
- Bài **điền từ**: thay vì dùng câu ví dụ có sẵn, AI sinh câu mới chứa chỗ trống, độ khó từ vựng/ngữ pháp khớp level của học sinh (câu cho học sinh 4.5 đơn giản hơn hẳn câu cho 7.0).
- Bài **đồng nghĩa**: AI sinh câu ngữ cảnh và các phương án đồng nghĩa gây nhiễu tinh vi hơn.
- Có thể thêm dạng mới: viết lại câu, chọn từ đúng ngữ cảnh...

Khi nào muốn bật, chỉ cần nói "tôi muốn bật AI, đây là key" — Claude sẽ làm phần còn lại.
