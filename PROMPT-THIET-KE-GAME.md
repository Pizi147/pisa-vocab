# Prompt đặt hàng bảng luật game — copy nguyên khối bên dưới

> ⚠️ **CHƯA DÙNG. Game chưa tồn tại trong bản đang chạy.**
> File này chỉ là bản đặt hàng bảng luật, PG chưa gửi đi và chưa chốt luật nào.
> Không dựng game, không thêm cơ chế thưởng/điểm nào trước khi có bảng luật PG
> duyệt. Hàng rào trong `recordAttempt` (ném lỗi khi `kind === "game"`) phải giữ
> nguyên: lượt chơi game tuyệt đối không được đi vào lịch ôn, mức nhớ, độ chính
> xác hay bất kỳ thống kê học tập nào.

Đưa cho một AI chuyên game design. Nó sẽ trả về **bảng luật**; đưa bảng luật đó
lại cho AI lập trình để dựng `vocab-app/js/game-rules.js` theo §9a của
`BAT-DAU-TAI-DAY.md`.

**Vì sao phải kèm nhiều ràng buộc đến thế:** một AI game design không biết hệ
thống này chỉ lưu 7 trường dữ liệu mỗi lượt trả lời. Không nói trước, nó sẽ ra
những luật rất hay như *"thưởng em trả lời nhanh dưới 5 giây"* hoặc *"cộng điểm
khi em sửa được lỗi sai cũ"* — nghe đúng, nhưng dữ liệu không có, nên vừa không
dựng được vừa không mô phỏng lại được trên lịch sử thật. Khối prompt dưới đây
chặn trước đúng những chỗ đó.

Chỗ nào chưa vừa ý thì sửa thẳng trong khối trước khi gửi. Riêng **PHẦN 2 (dữ
liệu có sẵn)** và **mục A5 (chống cày)** thì đừng bỏ — đó là hai chỗ quyết định
bảng luật có dùng được hay không.

---

````
Bạn là chuyên gia thiết kế game hoá (gamification) cho sản phẩm giáo dục.
Hãy trả lời hoàn toàn bằng TIẾNG VIỆT.

# PHẦN 1 — BỐI CẢNH

Tôi là giáo viên IELTS. Tôi có một web học từ vựng tiếng Anh tự xây, đang chạy
thật với 33 học sinh chia 4 lớp (trình độ 4.0 đến 6.5). Web đã hoạt động ổn
định nhiều tháng, có sẵn hàng tháng lịch sử trả lời thật của các em.

Cách học: lặp lại ngắt quãng (SM-2 tuỳ chỉnh). Mỗi từ có một "bậc" từ 0 đến 5,
tương ứng khoảng ôn 1 → 3 → 7 → 14 → 30 ngày. Học sinh vào web, làm các từ đến
hạn ôn, qua 9 dạng bài (trắc nghiệm, tự gõ, nối cặp, nghe-viết).

QUY TẮC CỐT LÕI CỦA HỆ THỐNG HỌC — game phải tôn trọng:
chỉ LƯỢT TRẢ LỜI ĐẦU TIÊN TRONG NGÀY của mỗi từ mới làm thay đổi bậc và lịch
ôn. Mọi lượt làm thêm trong ngày chỉ để luyện, không ảnh hưởng tiến độ. Đây là
thiết kế cố ý: nhồi 200 câu một tối không giúp nhớ lâu hơn, mà học đều mỗi
ngày mới giúp.

Giờ tôi muốn thêm một lớp game hoá (XP, cấp độ, huy hiệu) để các em có động
lực vào đều hơn. Tôi cần BẠN cho tôi BẢNG LUẬT.

# PHẦN 2 — RÀNG BUỘC CỨNG VỀ DỮ LIỆU (đọc kỹ, đây là chỗ hay hỏng nhất)

Luật bạn ra CHỈ được dùng những dữ liệu có thật dưới đây. Mỗi lượt trả lời được
lưu đúng 7 trường:

  1. student_id      — em nào
  2. word_id         — từ nào
  3. question_id     — câu hỏi nào
  4. session_id      — thuộc phiên làm bài nào
  5. exercise_kind   — 1 trong 9 dạng bài (danh sách ở dưới)
  6. result          — đúng hoặc sai
  7. answered_at     — thời điểm chính xác

Cộng thêm 1 cờ quan trọng:
  is_first_of_day    — lượt này có phải lượt đầu tiên trong ngày của từ đó không

Ngoài ra tra được (trạng thái HIỆN TẠI của mỗi cặp em–từ):
  stage 0-5 · correct_days · next_review_date · is_retired

TUYỆT ĐỐI KHÔNG CÓ những thứ sau — đừng ra luật dựa vào chúng:
  ✗ thời gian em suy nghĩ mỗi câu (không đo tốc độ trả lời được)
  ✗ số lần gõ hụt trước khi gõ đúng
  ✗ em bỏ qua bao nhiêu câu, xem gợi ý mấy lần
  ✗ em mở web bao nhiêu lần, ở lại bao lâu
  ✗ bậc của từ TẠI THỜI ĐIỂM trả lời (chỉ lưu bậc hiện tại, không lưu lịch sử bậc)

9 dạng bài (mã · tên · nhóm):
  cloze_mc          · Điền từ vào câu           · trắc nghiệm 4 phương án
  meaning_mc        · Chọn nghĩa đúng            · trắc nghiệm 4 phương án
  synonym_pick_mc   · Chọn từ đồng nghĩa         · trắc nghiệm 4 phương án
  matching_meaning  · Nối từ với nghĩa           · kéo ghép cặp
  matching_synonym  · Nối từ với từ đồng nghĩa   · kéo ghép cặp
  meaning_type      · Gõ từ theo nghĩa tiếng Việt· tự gõ
  cloze_type        · Điền từ vào câu, tự gõ     · tự gõ
  synonym_type      · Gõ từ theo từ đồng nghĩa   · tự gõ
  listen_type       · Nghe rồi viết lại          · tự gõ

Độ khó tăng dần: trắc nghiệm < nối cặp < tự gõ. Dạng tự gõ sát đề thi IELTS
nhất vì bắt em nhớ ra mặt chữ chứ không phải nhận ra nó.

# PHẦN 3 — RÀNG BUỘC VỀ KIẾN TRÚC

Bảng luật của bạn sẽ được dựng thành đúng 3 hàm thuần logic (không giao diện,
không mạng), để kiểm thử tự động được:

  tinhXP(một lượt trả lời)          → số điểm
  capDo(tổng XP)                    → { cấp hiện tại, còn bao nhiêu XP thì lên }
  huyHieuDatDuoc(hồ sơ, lịch sử)    → danh sách huy hiệu đã đạt

Nghĩa là mọi luật phải viết được thành hàm thuần: cùng đầu vào luôn ra cùng kết
quả, không phụ thuộc giờ hệ thống hay trạng thái bên ngoài. Đừng đề xuất luật
kiểu "ngẫu nhiên rơi rương báu" hay "thưởng theo sự kiện thời sự".

Sau đó tôi sẽ cho toàn bộ lịch sử trả lời thật của 33 em chạy qua bảng luật của
bạn để xem cân bằng có ổn không, TRƯỚC KHI cho học sinh thấy. Vì vậy mọi luật
phải tính lại được từ lịch sử đã có.

# PHẦN 4 — NHỮNG QUYẾT ĐỊNH TÔI CẦN BẠN CHỐT

## A. XP — cộng điểm cho cái gì

A1. Đơn vị cộng điểm: mỗi câu trả lời đúng? mỗi TỪ học trong ngày (làm 5 câu về
    cùng một từ vẫn tính 1)? mỗi phiên làm xong? Hay trộn nhiều loại?
A2. Trả lời SAI thì sao: 0 điểm, vẫn có điểm nhỏ, hay trừ điểm? Nêu lý do sư phạm.
A3. Dạng bài khó có nhiều điểm hơn không? Nếu có, cho hệ số cụ thể cho cả 9 dạng.
A4. Lượt đầu ngày (is_first_of_day) và lượt luyện thêm có khác điểm không?
A5. ⚠️ CHỐNG CÀY — câu quan trọng nhất.
    Một em được làm lại bài không giới hạn số lần trong ngày. Nếu XP cộng theo
    từng câu mà không chặn, em ngồi bấm lại một bộ 30 từ suốt buổi tối sẽ vượt
    mặt em học đều đặn và ĐÚNG LIỀU LƯỢNG — tức là game thưởng đúng cái hành vi
    mà hệ thống học cố ý không thưởng. Hãy chọn và giải thích cơ chế chặn:
    trần XP cứng mỗi ngày? chỉ tính XP cho lượt đầu ngày? giảm dần theo số lần
    lặp lại cùng một từ trong ngày? Cho con số cụ thể.
A6. Có thưởng theo cột mốc học tập không (thuộc hẳn 1 từ, học xong 1 bộ, dọn
    sạch từ quá hạn, nộp bài trước hạn)? Bao nhiêu XP mỗi mốc?
A7. Chuỗi ngày học liên tiếp (streak): có thưởng không, bao nhiêu, và đứt chuỗi
    thì mất hết hay giữ lại? Lưu ý học sinh còn phải đi học ở trường, có ngày
    kiểm tra, có ngày ốm — đừng phạt quá nặng một ngày nghỉ.

## B. CẤP ĐỘ

B1. Bao nhiêu cấp? Mỗi cấp có tên riêng không, hay chỉ "Cấp 7"?
B2. Đường cong XP. Cho tôi BẢNG LIỆT KÊ THẲNG mốc XP của từng cấp
    (ví dụ: [0, 100, 250, 500, 850, …]) chứ không phải công thức — bảng dễ chỉnh
    từng nấc khi mô phỏng báo lệch, công thức thì sửa một chỗ là lệch cả thang.
B3. Có tụt cấp khi nghỉ dài không?
B4. ⚠️ CÔNG BẰNG VỚI EM VÀO SAU.
    Nếu XP cộng dồn trọn đời, em mới vào lớp tháng trước không bao giờ đuổi kịp
    em học từ đầu năm — thứ hạng biến thành "ai vào sớm hơn", và em mới sẽ bỏ
    cuộc ngay tuần đầu. Chọn: XP trọn đời, reset theo mùa (mấy tuần một mùa?),
    hay hai thang song song (XP mùa để đua + XP trọn đời để giữ danh hiệu)?
B5. Học sinh có nhìn thấy cấp của bạn khác không? Nếu có bảng xếp hạng thì theo
    lớp hay toàn trường? Lưu ý: lớp tôi có lớp 20 em, có lớp 5 em — so bằng
    TỔNG là vô nghĩa. Nếu bạn đề xuất xếp hạng giữa các lớp thì phải là trung
    bình mỗi em.
    Cũng cân nhắc mặt trái: bảng xếp hạng công khai làm em yếu nhất luôn đứng
    cuối trước mặt cả lớp. Nếu bạn thấy không nên có, cứ nói thẳng là không nên.

## C. HUY HIỆU

Cho tôi một bảng, mỗi dòng một huy hiệu, đủ 5 cột:
  mã · tên hiển thị (tiếng Việt) · điều kiện CHÍNH XÁC · một lần hay lặp lại · XP kèm theo

Điều kiện phải viết được từ đúng 7 trường dữ liệu ở PHẦN 2. Ví dụ đạt yêu cầu:
"7 ngày liên tiếp, mỗi ngày có ít nhất 1 lượt trả lời". Ví dụ KHÔNG đạt: "trả
lời đúng 10 câu liên tiếp trong vòng 2 phút" (không đo được thời gian).

Cho khoảng 8–12 huy hiệu, và đánh dấu rõ cái nào bạn cố ý làm HIẾM (chỉ 1–2
trong 33 em đạt được). Cần cả huy hiệu dễ để em yếu cũng có cái đầu tiên trong
tuần đầu.

## D. ĐÍCH CÂN BẰNG — cho tôi con số để kiểm chứng

Tôi sẽ chạy mô phỏng trên lịch sử thật rồi đối chiếu. Cho tôi các con số kỳ vọng:
  • Sau 6 tuần: em chăm nhất nên ở khoảng cấp mấy? em ít học nhất khoảng cấp mấy?
  • Tuần đầu: khoảng bao nhiêu phần trăm số em nên lên được ít nhất 1 cấp?
    (quá cao thì ai cũng lên rồi tắc ở tuần 3; quá thấp thì tuần đầu chẳng thấy
    gì và các em bỏ luôn)
  • Một em học ĐÚNG LIỀU (làm hết từ đến hạn, không cày thêm) sau 1 tháng nên ở
    cấp mấy? Đây là em mẫu mực — game phải thưởng em này rõ ràng.
  • Huy hiệu khó nhất nên có khoảng mấy em trong 33 em đạt được?

# PHẦN 5 — ĐỊNH DẠNG TRẢ LỜI

Trả lời theo đúng thứ tự A → B → C → D ở trên, dùng bảng khi có thể, và với mỗi
lựa chọn hãy nói VÌ SAO chọn thế chứ không chỉ nói chọn gì. Cuối cùng thêm một
mục "NHỮNG CHỖ TÔI KHÔNG CHẮC" liệt kê các con số bạn đoán và muốn tôi kiểm
chứng bằng mô phỏng trước — thà nói rõ chỗ chưa chắc còn hơn cho tôi một bảng số
trông tự tin mà không có căn cứ.
````
