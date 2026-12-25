# Người dùng thử d2b — xin nghỉ từ của bộ trễ hạn · Nghe rồi viết khi máy không phát tiếng · 25/12/2026

Ảnh: `/tmp/claude-0/s/248536763626/scratchpad/ndt-d2b/` (70 ảnh, chưa chép vào repo).

## 1. Tóm tắt
- 11 tình huống: 7 vai em (390 px, nền tối) + 4 vai thầy (1366 px), trên cùng một web giả.
- Chạy khoảng 20 phút (16:50–17:10 UTC). Đúng lúc chạy thì đồng hồ thật qua 0 giờ ngày 26/12 (giờ VN), tôi đã ghim web giả về 25/12.
- **Đáng lo nhất:** trang thầy ghi cho MỌI từ chờ duyệt câu "Chưa duyệt thì vẫn tính là chưa học xong", kể cả từ em đã học, đã thuộc. Câu này trái lời thầy 25/12. Ngoài ra trang một em hiện "NaN%" ở hai chỗ, và từ "adapt" bên em ghi "Quá hạn 2 ngày" còn bên thầy ghi "chờ tới lượt", số từ quá hạn là 0.

**Lưu ý dữ liệu:** web giả không có em Thuỳ Trang, không có bộ "CP.FT130 - AUG W1", không có bộ "Unit 4". Tôi dùng các bộ gần giống nhất:
- **Nguyễn Văn An** (`an01`) thay cho Thuỳ Trang. Bộ **IELTS Environment** giao cho Lớp 8A1, hạn 20/12, đã trễ hạn 5 ngày. An đã học đủ 4/4 từ, đúng như "học hết bộ trễ hạn".
- Bộ **IELTS Education** (An chưa học từ nào, còn 3 ngày) thay cho "Unit 4".
- Thêm một em nữa: **Trần Bảo Ngọc** (`ngoc02`), cùng bộ Environment, mới học 1/4 từ. Em này có cả từ đã học (adapt, bậc 5) lẫn từ chưa học (arid) trong bộ trễ hạn.

## 2. Từng tình huống

### E-13a · em (An) · 390 tối — trước khi xin: Trang chủ / Ôn tập / thẻ bộ / Tiến độ
**Làm gì:** đăng xuất em mặc định, đăng nhập `an01`, xem Trang chủ, Chi tiết từng mục ôn tập, mục Quá hạn 2 ngày, bộ IELTS Environment, tab Tiến độ.
**Thấy gì:** Ôn hôm nay "đã làm 0/2 từ", gồm adapt (Quá hạn 2 ngày) và deplete (ôn hôm nay) (E-13-1-trangchu.png, E-13-3-quahan2.png). Thẻ bộ: "4/4 · 1 từ quá hạn · 2 ngày · 3 đang học · 1 chờ duyệt" (arid đã chờ duyệt từ trước). Tiến độ: "đã học 25/30 · 23 đang học · 1 từ chờ duyệt · Cần ôn hôm nay 2" (E-13-5-tiendo-truoc.png). Các số khớp nhau.
**Đánh giá:**
- ổn: số ở Trang chủ, thẻ bộ và Tiến độ khớp nhau.
- khó: thẻ bộ Environment không hiện "Trễ hạn" (vì em đã học hết). Em không biết bộ này đã qua hạn, nên chưa thấy chuyện xin nghỉ có ảnh hưởng gì tới hạn.
- khó: nút hình người góc trên không có tên khi đọc bằng trình đọc màn hình (danh sách nút không có nó). Cần máy thật để chắc.
**Mức:** (c)

### E-13b · em (An) · 390 tối — xin nghỉ "adapt" (từ đã học, đang quá hạn, bộ trễ hạn)
**Làm gì:** bộ Environment → ⋯ của adapt → "Xin nghỉ từ này" → về Trang chủ → tải lại → Ôn tập → Tiến độ.
**Thấy gì:** menu chỉ có một dòng "Xin nghỉ từ này", nút ⋯ đủ 44×44 (E-13-6-menu.png). Bấm xong, từ có nhãn "chờ thầy/cô duyệt", thanh trên đổi thành "2 chờ duyệt". Thông báo: "Đã gửi lời xin nghỉ từ "adapt" cho thầy/cô. **Trong lúc chờ, em vẫn học từ này bình thường nhé**" (E-13-7-saukhixin.png). Trang chủ vẫn "Ôn tập hôm nay — 2 từ", adapt vẫn nằm ở mục Quá hạn 2 ngày (E-13-8-trangchu-sau.png, E-13-9-ontap-sau.png). Ở danh sách Ôn tập, adapt không có nhãn chờ duyệt. Tiến độ: "2 từ chờ duyệt", "22 đang học" (E-13-10-tiendo-sau.png). Khi vào Bài tập, máy vẫn chặn bằng tấm "Em còn ôn tập chưa xong — mục Quá hạn 2 ngày", mà mục này chỉ có đúng từ adapt vừa xin nghỉ (E-05-2-cau1.png).
**Đánh giá:**
- ổn: xin nghỉ một chạm, nhãn chờ duyệt rõ, các số "chờ duyệt" khớp ở 3 chỗ.
- sai hoặc cần thầy quyết: lời thầy nói "trong lúc chờ thầy duyệt, từ ấy không bị kéo vào Ôn hôm nay". Trên màn, adapt vẫn ở trong Ôn hôm nay và vẫn chặn em ở Bài tập. Có thể lời thầy chỉ nói về việc máy kéo từ của bộ trễ hạn về bậc 1, còn từ tới lịch ôn bình thường thì vẫn phải ôn. Thông báo "em vẫn học bình thường" đúng với cách hiểu đó. Cần thầy nói rõ là cách nào.
- thiếu: ở danh sách mục Ôn tập, adapt không có nhãn "chờ thầy/cô duyệt" như ở trang bộ.
**Mức:** (b). Riêng chuyện thiếu nhãn ở mục Ôn tập: (a).

### E-13c · em (An) · 390 tối — rút lời xin, rồi xin lại
**Làm gì:** ⋯ adapt → "Rút lời xin nghỉ" → ⋯ → "Xin nghỉ từ này" lần nữa.
**Thấy gì:** menu đổi thành "Rút lời xin nghỉ" (E-13-11-menu-rut.png). Bấm xong, thông báo "Đã rút lời xin nghỉ từ "adapt" — em học tiếp như cũ nhé", số về "1 chờ duyệt" (E-13-12-saurut.png). Xin lại thì về "2 chờ duyệt".
**Đánh giá:** ổn. Nhanh, chữ dễ hiểu, không cần hộp hỏi lại.
**Mức:** —

### E-13d · em (An) · 390 tối — mốc: xin nghỉ một từ CHƯA học của bộ "Unit 4" (IELTS Education)
**Làm gì:** Trang chủ → IELTS Education "Bắt đầu học" → ⋯ của curriculum → Xin nghỉ.
**Thấy gì:** bộ vẫn "0/5 từ đã học · 1 chờ duyệt" (E-13-15-unit4-saukhixin.png). Thẻ ở Trang chủ: "5 chưa học · 0 nhớ tốt · 1 chờ duyệt" (E-13-16-trangchu-sau2.png). Trang thầy vẫn ghi "IELTS Education … còn 4/4 em chưa học hết từ".
**Đánh giá:**
- ổn: từ chưa học mà xin nghỉ thì vẫn bị coi là chưa xong, đúng lời thầy.
- khó: cách đếm ở thẻ bộ không giống nhau. Environment ghi "2 đang học · 2 chờ duyệt", cộng lại đúng 4 (từ chờ duyệt bị trừ khỏi "đang học"). Education ghi "5 chưa học · 1 chờ duyệt", cộng lại thành 6 > 5 (từ chờ duyệt không bị trừ). Bảo Ngọc cũng vậy: "3 chưa học · 1 nhớ tốt · 2 chờ duyệt", cộng ra 6 > 4. Em đọc lướt sẽ thấy số không khớp.
- khó: ở bộ chưa học, mỗi từ hiện hai lần chữ "chưa học" (ô bậc nhớ và nhãn).
**Mức:** (b)

### E-13e · em (Bảo Ngọc) · 390 tối — bộ trễ hạn còn từ chưa học: xin nghỉ 1 từ chưa học + 1 từ đã thuộc
**Làm gì:** đăng nhập `ngoc02` (máy khác) → qua 5 bước hướng dẫn → Ôn tập → bộ Environment → xin nghỉ arid (chưa học), rồi adapt (bậc 5).
**Thấy gì:** trước khi xin, Ôn hôm nay có 4 từ "Chưa học · trễ hạn 5 ngày · ôn hôm nay" (E-13b-3-ngoc-ontap.png). Sau khi xin cả hai, vẫn 4 từ, arid vẫn ở trong đó. Thẻ bộ: "Trễ hạn 5 ngày · 3 chưa học" (E-13b-6-ngoc-trangchu-sau.png). Trang chủ có câu: "Học thêm 19 từ mới thì ngày ôn được cộng vào chuỗi."
**Đánh giá:**
- ổn: từ chưa học mà xin nghỉ thì vẫn bị kéo vào Ôn hôm nay và vẫn tính là chưa học, đúng lời thầy.
- khó: câu "Học thêm 19 từ mới thì ngày ôn được cộng vào chuỗi" làm em hoảng, vì Ôn hôm nay chỉ có 4 từ. Không rõ số 19 ở đâu ra.
- khó: mục Ôn tập hôm nay ghi "Mức nhớ trung bình 14%" cho 4 từ em chưa học lần nào.
**Mức:** (b)

### E-05 · em (An) · 390 tối — Bài tập → Nghe rồi viết, máy không phát tiếng
**Làm gì:** Environment → Bài tập → Nghe rồi viết. Qua tấm "Em còn ôn tập chưa xong" (phải chờ 2 giây) → Câu 1: bấm loa → "xem từ bằng chữ" → gõ lại đúng từ → Kiểm tra. Câu 2: không nghe được, đoán từ theo nghĩa và số chữ cái, gõ "arid". Câu 3: bấm loa → xem chữ → **tải lại trang** → vào lại Bài tập → "Làm tiếp" → "Sang câu sau (không tính)". Câu 4: đoán "deplete".
**Thấy gì:**
- Bấm loa: "Máy của em chưa phát được tiếng — chưa trừ lần nào. Thử lại, hoặc **xem từ bằng chữ** (câu này sẽ không tính)." (E-05-4-bamloa.png). Chữ rõ, nói đúng chuyện.
- Bấm "xem từ bằng chữ": hiện "Từ cần gõ: adapt · /əˈdæpt/ · câu này không tính". Nút "Bỏ qua (tính là chưa nhớ)" đổi thành "Sang câu sau (không tính)" (E-05-5-xemchu.png).
- Thử gõ lại từ vừa xem rồi Kiểm tra: máy không chấm đúng, ghi "Em đã xem chữ — câu này không tính", rồi tự sang câu sau 4 giây (E-05-6-goSauKhiXem.png). Tốt, em không ăn gian được.
- Tải lại trang thì về Trang chủ. Vào lại Bài tập thấy "Nghe rồi viết — đang dở — câu 3/4 · Làm tiếp" (E-05-12-baitap-sau-taiLai.png). Làm tiếp thì vẫn ở câu 3, chữ "attack" vẫn hiện, vẫn ghi "không tính" (E-05-14-cau3-sautailai.png). Bấm "Làm tiếp" lần nữa thì tấm "Em còn ôn tập chưa xong" lại hiện, lại phải chờ 2 giây (E-05-13-lamtiep.png).
- Sau buổi: adapt và attack giữ nguyên bậc và ngày ôn (adapt bậc 3, quá hạn 23/12; attack ôn tiếp 28/12). arid lên bậc III, deplete lên bậc II.
**Đánh giá:**
- ổn: khi máy câm, buổi vẫn đi tiếp và kết thúc được. Câu xem chữ không trừ bậc, không bị coi như Bỏ qua. Đúng lời thầy.
- ổn: tải lại giữa chừng không mất bài, không màn trắng.
- khó: link "xem từ bằng chữ" quá nhỏ cho ngón cái: cao 18 px, chữ 14,4 px (luật là nút ≥ 44 px, chữ thân ≥ 16 px). Dòng báo lỗi xám cũng chỉ 14,4 px.
- khó: dòng trên vẫn ghi "Bấm loa để nghe — còn 3 lần nghe" mà dòng dưới đã hiện sẵn chữ của từ (sau khi tải lại).
- thừa: tấm "Em còn ôn tập chưa xong" kèm 2 giây chờ hiện lại mỗi lần bấm "Làm tiếp" một lượt đang dở. Lần này nó còn chỉ vào đúng từ em vừa xin nghỉ.
- cần máy thật: tải lại trang thì về Trang chủ, không về thẳng câu đang làm. Phải bấm thêm 3 lần (Xem lại → Bài tập → Làm tiếp, chờ 2 giây, Vẫn học bài tập).
**Mức:** link nhỏ: (a). Tấm chặn hiện lại: (b).

### E-09 · em (An) · 390 tối — màn kết quả và Ôn hôm nay sau buổi
**Làm gì:** làm hết câu 4/4, xem màn kết quả, bấm "Đi đâu khác", rồi về Trang chủ, Ôn tập, Tiến độ.
**Thấy gì:** "Xong lượt 1! · **2** đúng · 0 sai · 0 bỏ qua". Nút đậm "Làm lượt mới", nút "Học bộ tiếp theo — IELTS Education", "Đi đâu khác" (E-09-1-ketqua.png). Không có dòng nào nói về 2 câu đã xem chữ. Trang chủ: "đã làm **1/2** từ", nhưng nút vẫn "Ôn tập hôm nay — 2 từ". Trong Ôn tập, mục "Ôn tập hôm nay" vẫn ghi "**1 từ cần làm** · Làm bài — 1 từ" (E-09-5-ontap-sau.png), trong khi mở ra lại thấy "Đã làm hôm nay 1 · còn 0 từ" (E-09-6-muc-homnay.png). Tiến độ: "Cần ôn hôm nay 2". Chuỗi vẫn 5 ngày.
**Đánh giá:**
- ổn: ba ô số rõ, một nút đậm. Câu xem chữ không tính vào đúng / sai / bỏ qua.
- thiếu: buổi có 4 câu mà chỉ thấy 2 ô có số. Em sẽ hỏi 2 câu kia đi đâu. Nên có một dòng nhỏ "2 câu em xem chữ — không tính".
- sai: mục "Ôn tập hôm nay" ghi "1 từ cần làm" trong khi từ đó đã làm xong ("còn 0 từ"). Nhãn không nói đúng tình trạng, em tưởng còn phải làm.
- khó: Trang chủ ghi "1/2", nút ghi "2 từ", Tiến độ ghi "Cần ôn 2", trang thầy ghi "Từ đến hạn ôn 1". Cùng một việc mà mỗi chỗ một số.
- không đánh giá được: biểu đồ ngày 25/12 chỉ có 1 câu, trong khi đã làm 2 câu tính điểm. Câu 2 rơi đúng lúc đồng hồ thật qua 0 giờ, nên có thể chỉ do web giả.
**Mức:** "1 từ cần làm": (a). Thiếu dòng câu xem chữ: (b).

### T-01 / T-02 · thầy · 1366 — chuông và Việc cần làm
**Làm gì:** mở trang quản trị, bấm chuông, bấm "Xem cả 14 việc". Xem lại sau khi An và Bảo Ngọc xin nghỉ.
**Thấy gì:**
- Dòng bộ trễ hạn: "IELTS Environment trễ hạn 5 ngày — 3 em chưa học hết (Trần Bảo Ngọc còn 3 từ, Lê Minh Khoa còn 4 từ, …)". Không có An. Bảo Ngọc vẫn "còn 3 từ" trước và sau khi xin nghỉ (T-01-1-chuong.png, T-02-2-viec-sau.png).
- Việc chờ duyệt (đánh dấu **Gấp**): "Nguyễn Văn An xin nghỉ 3 từ (adapt, arid, curriculum). **Chưa duyệt thì các từ này vẫn tính là chưa học xong.**" và "Trần Bảo Ngọc xin nghỉ 2 từ (adapt, arid). Chưa duyệt thì …" (T-02-1-viec.png). Chuông ghi gọn hơn, không có câu cuối.
- Chuông 18 → 19, Việc cần làm 14 → 15, có dòng "Còn 4 việc trong chuông", nên hai số khớp.
- "2 từ chưa có nghĩa nào: Adapt, deplete … buổi ôn có chúng sẽ không được tính là xong" (Gấp). Mở bộ Environment thấy adapt có nghĩa "thích nghi", deplete có nghĩa "làm cạn kiệt" (T-07-3-bo-env.png). Hai từ thiếu nghĩa thật ra là "Adapt" viết hoa của một bộ khác (bên em Bảo Ngọc thấy "Adapt" không có nghĩa). Dòng việc không nói bộ nào.
- Ô "Từ quá hạn 0 · 18 từ của bộ trễ hạn em chưa mở" đổi thành 14 chỉ vì Bảo Ngọc đăng nhập, em chưa làm câu nào.
**Đánh giá:**
- ổn: dòng bộ trễ hạn không tính An là còn thiếu. Từ đã học mà xin nghỉ không làm em "còn thiếu", từ chưa học xin nghỉ vẫn tính thiếu. Đúng lời thầy.
- sai: câu "Chưa duyệt thì các từ này vẫn tính là chưa học xong" áp cho cả adapt, arid (An đã học) và adapt của Bảo Ngọc (đã thuộc, bậc 5). Theo lời thầy 25/12, từ đã học thì tính là xong. Câu này còn nói ngược với chính dòng bộ ngay phía trên.
- thiếu: việc chờ duyệt không tách "từ em đã học" với "từ em chưa học" (curriculum, arid của Bảo Ngọc). Đây đúng là chỗ thầy cần biết trước khi duyệt.
- cần thầy quyết: em xin nghỉ có nên là việc "Gấp" ngang với bộ trễ hạn không.
- khó: "2 từ chưa có nghĩa nào: Adapt, deplete" không ghi tên bộ. Thầy mở bộ Environment thấy hai từ này có nghĩa đủ, sẽ rối.
- khó: "em chưa mở" đổi số chỉ vì em đăng nhập.
**Mức:** câu "vẫn tính là chưa học xong": (a). Phần còn lại: (b).

### T-04 · thầy · 1366 — Tiến độ → Lớp 8A1 → Nguyễn Văn An (trước và sau buổi Nghe rồi viết)
**Làm gì:** Tiến độ → Lớp 8A1 → An. Tải lại trang sau khi em làm bài.
**Thấy gì:** "Từ đến hạn ôn 2 → 1 (sau buổi)", "Từ đã quá hạn **0** · chưa tính 1 từ chờ tới lượt", "Chờ duyệt 3", "Từ đã thuộc 0/24 · 1 đã cho nghỉ" (T-04-4-an.png). Dòng bộ: "IELTS Environment 4/4 · 5 việc cần xử lý · 1 hôm nay · **1 chờ tới lượt**". Dòng "IELTS Education … 0/5 thuộc · 5 chưa học" có thanh mức nhớ ghi **NaN%**. Sau buổi: "Câu / 14 ngày 30 → 32", "18 → 20 câu đã làm" (đúng: 2 câu xem chữ không tính), nhưng "Lần làm bài gần nhất: **-1 ngày trước**" và "học -1 ngày trước" ở danh sách lớp (T-04-5-an-sau-buoi.png).
**Đánh giá:**
- ổn: chữ dễ đọc, có chuỗi, biểu đồ, chờ duyệt. Câu xem chữ không bị tính, khớp với bên em.
- sai: **NaN%** ở dòng bộ IELTS Education (và ở từ curriculum, xem T-06). Trái luật "null ≠ 0".
- sai: adapt bên em là "Quá hạn 2 ngày" (mục đầu của Ôn hôm nay, em phải làm hôm nay). Bên thầy là "chờ tới lượt", "Từ đã quá hạn 0". Thầy sẽ không thấy An có từ quá hạn.
- sai, có thể chỉ do web giả: "-1 ngày trước". Web giả bị ghim ngày 25/12 trong khi đồng hồ thật đã sang 26/12. Dù vậy, chữ "-1 ngày" không bao giờ nên hiện ra (ví dụ khi đồng hồ máy em chạy nhanh).
**Mức:** NaN và quá hạn / chờ tới lượt: (a). "-1 ngày": (c), xem lại trên máy thật.

### T-06 · thầy · 1366 — lọc "Xin nghỉ, chờ duyệt" (không bấm duyệt)
**Làm gì:** trang An (rồi Bảo Ngọc) → Trạng thái → "Xin nghỉ, chờ duyệt".
**Thấy gì:** An có 3 dòng: adapt, arid, curriculum. Bảo Ngọc có 2 dòng: adapt, arid. Mỗi dòng có hai nút "Duyệt cho nghỉ" / "Không cho nghỉ", và câu giống hệt nhau: "Em xin nghỉ từ này. Chưa duyệt thì vẫn tính là chưa học xong." (T-06-1-choduyet.png, T-06-2-ngoc-choduyet.png). curriculum có mức nhớ "NaN%". Nhãn "chờ duyệt" có dấu ✓ phía trước, nhìn như đã duyệt. Bảo Ngọc: adapt ghi "Đã thuộc · 5/5 · 100% ✅", nhưng ô trên cùng ghi "Từ đã thuộc **0/1** · còn 1 từ đang học". Trước khi em xin nghỉ, Lớp & Học sinh ghi Bảo Ngọc "1/1 từ đã thuộc".
**Đánh giá:**
- ổn: lọc nhanh, hai nút rõ, đủ to.
- sai: câu "vẫn tính là chưa học xong" ghi cho cả từ đã học / đã thuộc (trái lời thầy 25/12). Với từ chưa học (curriculum, arid của Bảo Ngọc) thì câu đó đúng.
- sai: Bảo Ngọc vừa xin nghỉ một từ đã thuộc thì ô "Từ đã thuộc" tụt 1 → 0, trong khi dòng từ vẫn ghi "Đã thuộc".
- sai: NaN% ở từ chưa học.
- khó: dấu ✓ trước "chờ duyệt" dễ khiến thầy tưởng đã duyệt rồi.
**Mức:** (a). Dấu ✓: (b).

### T-07 (phụ) · thầy · 1366 — dòng bộ IELTS Environment
**Làm gì:** Nội dung → Bộ từ vựng → IELTS → IELTS Environment → Mở.
**Thấy gì:** "Lớp 8A1 (cả lớp) · Hạn: 20/12/2026 · đã xong · đổi hạn · thôi giao" (T-07-3-bo-env.png). Ở đây không thấy em nào còn thiếu. Ô hạn mới ghi kiểu "mm/dd/yyyy".
**Đánh giá:**
- khó: muốn biết em nào còn thiếu thì phải về Tổng quan / chuông.
- khó: ô ngày kiểu Mỹ (tháng trước ngày), thầy dễ gõ nhầm.
**Mức:** (c)

## 3. Đối chiếu "đúng là gì" (sau khi bấm)
| Lời thầy 25/12 | Trên màn | Khớp? |
|---|---|---|
| Từ ĐÃ HỌC xin nghỉ = coi là xong khi tính hạn; trang thầy không tính em còn thiếu | Dòng bộ trễ hạn (chuông, Việc cần làm) không kể An. Bảo Ngọc vẫn "còn 3 từ" (đúng số từ chưa học) | Khớp |
| … trong lúc chờ, từ ấy không bị kéo vào Ôn hôm nay | adapt (đã học, quá hạn) vẫn ở mục Quá hạn 2 ngày của Ôn hôm nay, vẫn chặn Bài tập. Thông báo bảo "em vẫn học bình thường" | **Chưa rõ**, cần thầy nói: "không kéo vào" là chỉ việc máy ép bậc 1 cho bộ trễ hạn, hay là bỏ hẳn khỏi Ôn hôm nay? |
| (cùng ý) | Trang thầy ghi "Chưa duyệt thì vẫn tính là chưa học xong" cho cả từ đã học / đã thuộc | **Không khớp** (a) |
| (cùng ý) | Bảo Ngọc xin nghỉ từ đã thuộc thì "Từ đã thuộc" bên thầy tụt 1 → 0 | **Không khớp** (a) |
| Từ CHƯA học xin nghỉ = vẫn chưa xong | Education vẫn 0/5, "4/4 em chưa học hết". arid của Bảo Ngọc vẫn ở Ôn hôm nay, vẫn "còn 3 từ" | Khớp |
| Máy câm: "xem từ bằng chữ" thì câu không tính, không như Bỏ qua, không trừ mức nhớ; buổi đi tiếp và kết thúc được | Đúng như vậy. Gõ lại từ vừa xem cũng không được tính. Tải lại vẫn giữ trạng thái "không tính". Bậc và ngày ôn của adapt, attack không đổi. Số câu bên thầy chỉ cộng 2 | Khớp. Thiếu: màn kết quả không nhắc 2 câu không tính |
| Số cùng một việc phải khớp giữa trang em và trang thầy | Chờ duyệt: khớp (2 / 3 ở mọi nơi). Quá hạn: em "Quá hạn 2 ngày", thầy "0 · chờ tới lượt". Cần ôn: em "2" (và "1/2"), thầy "1". Ôn tập hôm nay: "1 từ cần làm" mà "còn 0". Thẻ bộ cộng ra 6/5 | **Không khớp** (a / b) |

## 4. Cần máy thật / Chưa thử được
- **Cần máy thật:** tiếng đọc thật (trình duyệt trên máy có phát tiếng không, lúc nào máy báo "chưa phát được"). Trình đọc màn hình cho nút hình người. Cỡ link "xem từ bằng chữ" khi bấm bằng ngón cái thật.
- **Chưa thử được:**
  - Thuỳ Trang / CP.FT130 / Unit 4 thật: web giả không có, tôi đã thay bằng An / IELTS Environment / IELTS Education.
  - Bấm Duyệt: đề bài không cho.
  - Nghe rồi viết khi máy CÓ tiếng (đếm 3 lần nghe): headless không có tiếng.
  - Nền sáng ở trang em: không nằm trong đề.
  - Biểu đồ ngày 25/12 và "-1 ngày trước": bị nhiễu vì đồng hồ thật qua nửa đêm lúc đang chạy. Nên chạy lại vào giờ khác hoặc ghim ngày ngay từ đầu.

## 5. Ảnh
Thư mục: `/tmp/claude-0/s/248536763626/scratchpad/ndt-d2b/`
Ảnh chính nên gửi thầy:
1. `T-06-2-ngoc-choduyet.png`: từ đã thuộc vẫn bị ghi "chưa học xong"; ô "Từ đã thuộc 0/1" lệch với "Đã thuộc 5/5".
2. `T-04-4-an.png`: NaN%; "Từ đã quá hạn 0 · chờ tới lượt" trong khi em thấy "Quá hạn 2 ngày" (so với `E-13-3-quahan2.png`).
3. `E-05-4-bamloa.png` + `E-05-6-goSauKhiXem.png`: luồng máy câm chạy tốt, nhưng link "xem từ bằng chữ" nhỏ.
4. `E-09-5-ontap-sau.png` + `E-09-6-muc-homnay.png`: "1 từ cần làm" ngoài thẻ, bên trong lại ghi "còn 0 từ".
