# Người dùng thử — lượt đầu (24/12/2026)

Đợt quy trình mới (session W, kế hoạch `docs/superpowers/plans/2026-12-24-quy-trinh-moi.md` Task W4). Lượt này chỉ để thử công cụ:
**không sửa web**; điều tìm ra về web thành đề xuất cho thầy. Agent đóng vai em + thầy trên web giả, 6 tình huống, 15:06–15:17 UTC (11 phút).
Ảnh (60 tấm + ảnh bấm lại) để ngoài repo, không commit.

## 0. Phân loại của người làm (đọc trước)

Đọc lại báo cáo, tìm gốc các chỗ nghi do web giả, rồi bấm lại đúng ca.

**Do web giả — đã sửa web giả, KHÔNG phải lỗi web**
| Điều agent thấy | Gốc | Đã làm |
|---|---|---|
| Tổng quan ghi "0/6 em đã học hôm nay" dù An vừa ôn xong (điều đáng lo nhất) | Dữ liệu giả cho An chỉ 4 từ đang học. Theo luật đã chốt, dưới 20 từ đang học thì web không ghi dấu "xong phần ôn" (đúng luật, web chạy đúng). Cảnh giả lại cho An chuỗi 5 ngày — một cảnh không thể có | Thêm cho An một bộ 20 từ đang học. Bấm lại: em ôn xong hết → Tổng quan **"1/6 em"** |
| Ôn xong mà chuỗi không lên 6; dòng "Chuỗi ngày cần ít nhất 20 từ đang học — em đang có 4 từ" | Cùng gốc trên | Như trên; bấm lại thì Trang chủ ghi "Ôn xong là giữ chuỗi 🔥" |
| Chuông: "2 từ chưa có nghĩa nào: Adapt, deplete" trong khi em thấy nghĩa | Dữ liệu giả có hai từ trùng tên ở bộ IELTS Society / TOEIC Basic thật sự chưa có nghĩa; nghĩa em thấy là của từ cùng tên ở bộ IELTS Environment. Chuông nói đúng | Không cần sửa |
| Giao bộ hạn 29/12, em thấy "29/12/2026" chứ không phải "Còn N ngày" | Web chỉ đếm ngược khi còn ≤ 3 ngày (bộ "Còn 3 ngày" ở trên đúng là còn 3 ngày). Lời "đúng là gì" trong bộ tình huống viết sai | Sửa lời tình huống T-05 |
| Ô ngày "mm/dd/yyyy" | Trình duyệt thử để tiếng Anh | Cần máy thật |
| (tự tìm thêm) Lượt câu trả lời chèn thẳng vào kho giả không có giờ làm bài | Kho thật tự điền giờ, kho giả thì không | Web giả tự điền giờ như kho thật (có phép thử) |

**Chưa chắc — xem lại trên dữ liệu thật trước khi coi là lỗi**
- Chuông nhảy số 13 → 16 → 14 và lệch "Việc cần làm" (Gấp 7 / 6 gấp): lượt thử chạy TRƯỚC khi gộp bản chuông mới (B16); web giả chạy đường không có hàm tóm tắt của kho mới.
- "Nhịp làm bài ≈ 0 giây": lượt làm bài giả không có thời gian thật giữa các câu. Nếu đúng do dữ liệu thì chỉ còn câu hỏi chữ: nên ghi "chưa đủ dữ liệu" thay cho "≈ 0 giây".
- "Câu / ngày học" cộng không khớp biểu đồ; "4/5 từ đã học" mà danh sách thiếu bộ IELTS Society.

**Của web thật — đề xuất cho thầy (giữ nguyên lời agent ở mục 2)**
- (a) hiển nhiên: biểu đồ "7 ngày" ở Tiến độ em chỉ hiện 4 ngày, phải vuốt mà không có gì báo · bấm "Thử lại" khi vẫn mất mạng không có phản hồi · sau khi tải lại có hai câu ngược nhau ("Chưa tải được" + "Đang tải… chờ thêm") · câu chọn đáp án mới mở đã có ô số 4 viền sáng như chọn sẵn · chữ phụ 12,5–13 px, nhãn ngày biểu đồ 11 px · "Còn 6 từ trong bộ được giao" lặp hai lần · emoji 🏫 làm biểu tượng · bộ đã học 1/1 vẫn ghi "Bắt đầu học" · cột ✓ không tiêu đề ở danh sách học sinh · bấm dòng chuông tới đúng em nhưng phải tự cuộn tới nút Duyệt.
- (b) cần thầy quyết: nút "Ôn tập hôm nay — 3 từ" mở mục Quá hạn 2 ngày trước · nút "2 từ" mà vào thấy "Câu 1/3" · chờ 10–20 giây mới có nút Thử lại; tải lại thì mất câu vừa chọn · Tiến độ ghi An "học hôm nay" (làm vài câu) trong khi Tổng quan tính "đã học" là đủ 10 câu hoặc xong ôn — cùng chữ, hai nghĩa · dòng "cần ít nhất 20 từ đang học" khó hiểu với em · danh sách bộ không có lối tắt "Giao" · "Công khai toàn trường" cạnh "đã giao Lớp 8A1" · giao bộ chưa có câu / có từ chưa có nghĩa mà không cảnh báo.

## Báo cáo của agent (nguyên văn)


### 1. Tóm tắt
- 6 tình huống × 2 vai (em: E-02, E-11, E-10 ở điện thoại 390, nền tối · thầy: T-01, T-04, T-05 ở máy tính 1366). Một web giả dùng chung cho cả hai vai.
- Chạy từ 15:06 tới 15:17 (giờ UTC), khoảng 11 phút.
- Đáng lo nhất: **Tổng quan của thầy ghi "0/6 em đã học hôm nay" (0%)** trong khi em An vừa ôn xong, và trang Tiến độ của chính thầy ghi An "học hôm nay". Thầy nhìn ô to nhất sẽ tưởng cả lớp chưa ai học. Thứ hai: giao bộ có hạn 29/12 thì em thấy ngày "29/12/2026", không thấy "Còn N ngày".

### 2. Từng tình huống

#### E-02 · em · 390 nền tối — "Em ôn bài hôm nay cho xong"
**Làm gì**: mở Trang chủ → bấm nút cam "Ôn tập hôm nay — 3 từ" → gõ sai câu điền từ ("adopt" thay vì "adapt") → chờ màn kết thúc → bấm "Ôn tập hôm nay — 2 từ" → trả lời đúng 3 câu chọn → về Trang chủ.
**Thấy gì**:
- Trang chủ có "Chào buổi tối · 24/12", tên "Văn An", ô chuỗi "5 ngày"; khối "Ôn hôm nay — đã làm 0/3 từ"; ngay dưới là nút cam đậm (E-02-1.png).
- Bấm nút là vào thẳng câu 1, không phải chọn gì thêm (E-02-2.png).
- Sai: thẻ "Chưa đúng rồi", hiện đáp án đúng + phiên âm + nghĩa + "Em đã gõ: adopt", nút Tiếp, tự sang sau 4 giây (E-02-3.png).
- Màn kết thúc: "Xong lượt 1/3", ba ô 0 đúng · 1 sai · 0 bỏ qua, nút đậm "Làm lại 1 từ sai", dưới có "Đọc lại 1 từ em chưa đúng" kèm nút nghe (E-02-4.png).
- Đúng: hiện "Đúng rồi!" ở đáy, xanh, có dấu ✓ (E-02-7.png).
- Hết mục cuối: "Xong hết ôn tập hôm nay!", "Chuỗi 5 ngày học liên tiếp", nút "Học tiếp bộ được giao — 6 từ", rồi "Xong lượt 1/3", 3 · 0 · 0 (E-02-9full.png).
- Về Trang chủ: "Xong mục tiêu hôm nay! đã làm 3/3 từ" (E-02-11.png).
**Đánh giá**:
- Ổn: vào thẳng bài, màn kết thúc rõ, có Làm lại / Đọc lại đúng như dặn.
- Khó: nút ghi "Ôn tập hôm nay — 3 từ" nhưng chữ nhỏ dưới lại ghi "Bắt đầu từ mục 'Quá hạn 2 ngày'" và câu đầu đề "Ôn tập quá hạn 2 ngày". Em đọc lướt sẽ thắc mắc mình đang làm phần nào.
- Khó: nút "Ôn tập hôm nay — 2 từ" mà vào lại thấy "Câu 1/3". Em tưởng đếm sai.
- Khó: ôn xong hôm nay mà chuỗi vẫn "5 ngày", không lên 6. Trên Trang chủ còn dòng "Chuỗi ngày cần ít nhất 20 từ đang học — em đang có 4 từ". Em không hiểu: chưa đủ 20 từ thì sao vẫn có chuỗi 5 ngày, và hôm nay có được tính không.
- Sai (nhỏ): mỗi câu chọn đáp án mới mở ra, ô số 4 đã có viền sáng hơn các ô khác, như đã được chọn sẵn (E-02-5.png, E-02-6.png, E-02-8.png).
- Thừa: Trang chủ sau khi xong ghi "Còn 6 từ trong bộ được giao" hai lần liền (trong đoạn chữ và trên nút).
- Khó: chữ phụ nhỏ: "Chuỗi ngày cần…" 12,8 px, "Bắt đầu từ mục…" 13,1 px, nhãn "Trễ hạn 5 ngày" 12,5 px. Nút đều ≥ 44 px, ổn.
- Khó (nhỏ): trên ô đáp án, chữ nằm sát mép trên, không thẳng hàng với ô số bên trái.
**Mức**: ô số 4 sáng sẵn, chữ lặp hai lần, chữ nhỏ → (a). Tên nút khác tên mục, "2 từ" mà 3 câu, chuỗi không lên → (b).

#### E-11 · em · 390 nền tối — "Em xem mình tiến tới đâu"
**Làm gì**: tab Tiến độ → xem ba ô số → bấm 7 ngày / 14 ngày / 1 tháng → vuốt ngang biểu đồ.
**Thấy gì**:
- Ba ô số: "Từ nhớ tốt 0/9", "Cần ôn hôm nay 0 — em đã ôn hết rồi", "Chuỗi ngày học 5". Không NaN (E-11-1.png).
- Đổi được 7 ngày / 14 ngày / 1 tháng, số dưới đổi theo (5/7 → 5/14 → 5/30 ngày học) (E-11-2.png, E-11-3.png, E-11-4.png).
- Chọn "7 ngày" thì biểu đồ chỉ hiện 4 ngày (21/12–24/12), chọn "14 ngày" thì chỉ hiện từ 17/12. Ngày đầu tiên bị cắt mép ("7/12", "8"). Phải vuốt ngang mới thấy các ngày trước và cột số bên trái (E-11-5.png). Không có gì báo là vuốt được.
- Nhãn ngày dưới biểu đồ chữ 11 px.
- Phần "Từ vựng của em" ghi "hiện 4/5 từ đã học" nhưng chỉ có "IELTS 1 bộ" (IELTS Environment). Bộ IELTS Society, mà Trang chủ ghi đã học 1/1, không thấy đâu (E-11-1full.png).
**Đánh giá**:
- Ổn: ba ô có số, đổi khoảng thời gian được.
- Sai: bấm "7 ngày" mà chỉ thấy 4 ngày. Em sẽ nghĩ mấy ngày trước mình không học.
- Khó: chữ ngày 11 px trên nền tối, khó đọc.
- Khó: "Câu / ngày học" của 1 tháng là 11, nhưng nhìn các điểm trên biểu đồ thì cộng lại không ra như vậy. Em không hiểu số này tính thế nào.
- Khó: con số "4/5 từ đã học" và danh sách bộ không khớp nhau.
**Mức**: biểu đồ 7 ngày không vừa màn → (a). Cách tính "Câu / ngày học", bộ bị thiếu → (b).

#### E-10 · em · 390 nền tối — "Đang làm thì rớt mạng"
**Làm gì**: (1) Ôn tập → "Làm lại 1 từ sai" → tắt mạng (`__mang loi`) → chọn "adjust" → chờ → bấm Thử lại khi vẫn mất mạng → tải lại trang khi mất mạng → bật mạng lại → bấm Thử lại → vào lại bài. (2) Lần thứ hai: Bộ IELTS Environment → Bài tập → Điền từ vào câu → tắt mạng → chọn "attack" → chờ thẻ báo → bật mạng lại → Thử lại.
**Thấy gì**:
- Ngay khi chọn: ô xanh ✓, dải nhỏ "Mạng chập chờn — đang gửi lại…" (E-10-3.png). Chưa có "Đúng rồi!".
- Khoảng 10–20 giây sau: thẻ "Chưa lưu được câu này — Mất kết nối mạng — em bấm Thử lại nhé. Bài của em vẫn còn đây." + nút cam "Thử lại" (E-10-5.png). Chữ giải thích 12,8 px.
- Bấm Thử lại khi vẫn mất mạng: màn hình không đổi gì, không có dấu "đang thử" (E-10-6.png, E-10-7.png).
- Tải lại khi mất mạng: không màn trắng. Dải trên "Chưa tải được dữ liệu học tập — chưa chắc em đã xong bài hôm nay đâu nhé…" + nút Thử lại; dưới có khung xám và dòng "Đang tải bài của em… Mạng chậm thì chờ thêm vài giây nhé" (E-10-8.png, E-10-9.png).
- Có mạng lại, bấm Thử lại: Trang chủ đúng như trước (E-10-10.png). Tab Ôn tập có "Làm tiếp — còn 1 câu" (E-10-11.png). Câu đã chọn lúc mất mạng chưa được lưu, phải chọn lại. Chọn lại thì ra "Xong lượt 2/3" (E-10-14.png).
- Lần thứ hai, không tải lại trang: có mạng lại, bấm Thử lại → "Đúng rồi!" → "Xong lượt 1/3!" (E-10-19.png, E-10-20.png).
**Đánh giá**:
- Ổn: báo đúng là lỗi mạng, không báo "xong hết". Có Thử lại, có mạng lại là làm tiếp được, tải lại không màn trắng.
- Khó: phải chờ khoảng 10–20 giây mới hiện nút Thử lại. Em sợ mất bài sẽ bấm thoát trước khi kịp thấy.
- Thiếu: bấm Thử lại khi vẫn mất mạng thì không có phản hồi gì. Em không biết là đã bấm được chưa.
- Sai (nhỏ): thẻ ghi "Bài của em vẫn còn đây" nhưng nếu em tải lại trang thì câu vừa chọn bị mất, phải làm lại câu đó. Phần đã làm trước đó thì vẫn giữ.
- Khó: sau khi tải lại, cùng lúc có hai lời nói ngược nhau: "Chưa tải được" và "Đang tải bài của em… chờ thêm".
- Khác lời dặn: nút tên "Thử lại", lời dặn ghi "Gửi lại". Ý giống nhau.
- Khó (nhỏ): nút "Làm tiếp bài đang dở" có mũi tên ở cả hai đầu (E-10-11.png).
**Mức**: không phản hồi khi bấm Thử lại, hai lời nói ngược nhau → (a). Thời gian chờ, giữ câu vừa chọn qua lần tải lại → (b).

#### T-01 · thầy · 1366 — "Có gì cần tôi để ý không"
**Làm gì**: mở trang thầy → bấm chuông → cuộn danh sách → bấm "Xem rồi duyệt" ở dòng "Nguyễn Văn An xin nghỉ 1 từ (arid)".
**Thấy gì**:
- Lúc mở trang: chuông ghi 13, "Việc cần làm 11 việc · 6 gấp" (T-01-1.png). Bấm chuông thì chuông thành 16, Việc cần làm thành 13 (T-01-2.png). Tải lại trang: chuông 14, Việc cần làm 12 (T-01-5.png).
- Chuông chia nhóm: Gấp 7 · Nên làm 5 · Khi rảnh 4, tổng 16. Trên trang, Việc cần làm ghi "6 gấp" (T-01-3a.png, T-01-3b.png, T-01-3c.png).
- Mỗi dòng có một nút việc ("Mở bộ để dời hạn…", "Bổ sung câu", "Xem rồi duyệt"). Câu dễ đọc. Có thấy ngay việc em An vừa làm ("Nguyễn Văn An tạm hết câu mới cho 2 từ").
- Bấm "Xem rồi duyệt": tới trang Tiến độ của An, lọc sẵn "Xin nghỉ, chờ duyệt", từ arid có nút "Duyệt cho nghỉ / Không cho nghỉ". Nhưng trang mở ở đầu, phải cuộn xuống cuối mới thấy chỗ duyệt (T-01-4.png, T-04-1full.png).
- Chuông và Việc cần làm đều có dòng "2 từ chưa có nghĩa nào: Adapt, deplete", trong khi em An đang thấy nghĩa "thích nghi", "làm cạn kiệt" ngay trong bài.
**Đánh giá**:
- Ổn: danh sách chia mức, câu ngắn, mỗi việc một nút, bấm tới đúng em và đúng từ.
- Sai: số đếm nhảy (13 → 16 → 14) và chuông không khớp Việc cần làm (16 với 13, Gấp 7 với 6 gấp). Thầy không biết tin số nào.
- Khó: 16 dòng là dài. Thầy phải cuộn bên trong một ô nhỏ.
- Khó: tới trang em rồi còn phải tự cuộn tìm nút Duyệt.
- Sai (cần xem lại): "chưa có nghĩa" trong khi em thấy có nghĩa. Có thể do dữ liệu của web giả.
**Mức**: số không khớp, phải cuộn tìm nút Duyệt → (a). Danh sách dài → (b). "Chưa có nghĩa" → cần thầy / người làm xem lại trên dữ liệu thật.

#### T-04 · thầy · 1366 — "Em An học tới đâu rồi"
**Làm gì**: đến qua chuông (như trên), rồi đi lại bằng tab Tiến độ → Lớp 8A1 → cuộn xuống danh sách học sinh.
**Thấy gì**:
- Trang của An: 8 ô (Từ đến hạn ôn 0 · Từ đã quá hạn 0 · Chờ duyệt 1 · Từ đã thuộc 0/4 · Đúng trong 7 ngày 67% · Câu / 14 ngày 36 · Lần làm bài gần nhất "Hôm nay" · Nhịp làm bài "≈ 0 giây"). Có biểu đồ 14 ngày, có Đạt chuỗi 5, có danh sách từ (T-04-1full.png).
- Tab Tiến độ: "Học sinh 6", "Từ đã thuộc 20% · 0/1 từ mỗi em", "Im ắng ≥ 3 ngày 4" (T-04-2.png). Lớp 8A1: phải cuộn qua biểu đồ mới tới danh sách. An ghi "học hôm nay", "0/4 thuộc" (T-04-3.png, T-04-4.png).
- Tổng quan vẫn ghi "Em đã học hôm nay 0% · 0/6 em" (T-01-5.png).
**Đánh giá**:
- Ổn: thấy đủ từ quá hạn, chờ duyệt, biểu đồ, chuỗi. Đọc khá giống chuyện của em ("từ em xin nghỉ", "Em xin nghỉ từ này. Chưa duyệt thì vẫn tính là chưa học xong").
- Sai: Tổng quan "0/6 em đã học hôm nay" ngược với "học hôm nay" và "Lần làm bài gần nhất: Hôm nay" của An.
- Khó: "Nhịp làm bài ≈ 0 giây" nghe như lỗi. Thầy không hiểu số này nói gì.
- Khó: "Từ đã thuộc 20% · 0/1 từ mỗi em" ở tab Tiến độ: 20% của cái gì, 0/1 là sao?
- Khó: Lớp 8A1 ghi "2 em có làm bài tuần này" nhưng ngay dưới, xem 14 ngày, lại ghi "Em có học 1/4".
- Khó: danh sách học sinh có một cột dấu ✓ xanh không có tiêu đề. Thầy không biết nghĩa.
- Thừa / khó: còn chữ máy như "kho câu: chưa có câu nào", "Level 5.5". Ô thứ 8 "Nhịp làm bài" rớt xuống một hàng riêng.
**Mức**: Tổng quan 0/6 → (a) (trừ khi chỉ web giả bị). "≈ 0 giây", cột ✓ không tiêu đề → (a). "20% · 0/1", "2 em" với "1/4" → (b).

#### T-05 · thầy · 1366 → em · 390 — "Giao bộ mới cho lớp, có hạn"
**Làm gì**: Nội dung → Bộ từ vựng → mở thư mục TOEIC → tìm nút giao (thử "•••", không có) → bấm "Mở" bộ TOEIC Basic → "Giao cho lớp": Lớp 8A1 → Hạn học xong 29/12/2026 → bấm "Giao" → mở trang em, tải lại.
**Thấy gì**:
- Danh sách bộ không có nút "Giao". Menu "•••" chỉ có Câu hỏi / Nhân bản / Xóa (T-05-4.png). Phải bấm "Mở" mới thấy khung "Ai được học bộ này?" (T-05-5full.png).
- Ô ngày hiện "mm/dd/yyyy" (tháng trước, ngày sau). Gõ xong có dòng "→ Thứ ba 29/12/2026", dễ kiểm (T-05-6.png).
- Bấm Giao: báo "Đã giao cho cả lớp 8A1", hiện dòng "Lớp 8A1 (cả lớp) · Hạn: 29/12/2026 · đã xong · đổi hạn · thôi giao" (T-05-7.png).
- Khung vẫn ghi "Công khai toàn trường" ngay cạnh việc đã giao cho lớp. Dòng lớp có biểu tượng 🏫 là emoji.
- Giao không có cảnh báo gì, dù bộ ghi "chưa có câu hỏi" và từ "deplete" trong bộ chưa có nghĩa.
- Trang em: thẻ "TOEIC Basic" có ngay, số "Còn 7 từ trong bộ được giao" đổi theo. Nhưng nhãn hạn ghi "29/12/2026", trong khi bộ IELTS Education ngay trên ghi "Còn 3 ngày" (T-05-9full.png). Nhãn chữ 12,5 px.
- Bộ IELTS Society đã học 1/1 mà nút vẫn ghi "Bắt đầu học".
**Đánh giá**:
- Ổn: giao nhanh, báo rõ, trang em thấy ngay.
- Sai: em thấy ngày "29/12/2026" chứ không thấy "Còn 5 ngày" như bộ khác. Hai bộ ghi hạn theo hai kiểu.
- Khó: phải mở bộ mới giao được. Danh sách bộ không có lối tắt "Giao".
- Khó: "Công khai toàn trường" và "đã giao Lớp 8A1" cùng lúc, thầy không rõ ai thấy bộ.
- Thiếu: không cảnh báo khi giao bộ chưa có câu hỏi hoặc có từ chưa có nghĩa.
- Sai (nhỏ): emoji 🏫 làm biểu tượng. Nút "Bắt đầu học" cho bộ đã học xong.
- Cần máy thật: ô ngày "mm/dd/yyyy" có thể chỉ do trình duyệt thử để tiếng Anh. Máy tiếng Việt có thể hiện ngày/tháng.
**Mức**: "Còn N ngày", "Bắt đầu học" cho bộ đã xong, emoji → (a). Lối tắt Giao, cảnh báo bộ thiếu câu, "Công khai" lẫn "giao" → (b).

### 3. Đối chiếu "đúng là gì" (sau khi bấm)
| Lời dặn | Thấy | Khớp? |
|---|---|---|
| Trang chủ em: lời chào theo giờ + tên 2 chữ + ô chuỗi | "Chào buổi tối · 24/12", "Văn An", "5 ngày" | Khớp |
| "Ôn hôm nay" ghi số từ, không NaN, không 0/0; nút đậm vào thẳng bài | "đã làm 0/3 từ", nút cam vào thẳng câu 1 | Khớp. Riêng tên nút "Ôn tập hôm nay" lại mở mục Quá hạn 2 ngày trước |
| Xong một mục: "Xong lượt 1/3"; sai có "Làm lại N từ sai"; cuối có "Đọc lại N từ em chưa đúng"; ba ô số + một nút đậm | Đủ cả | Khớp |
| Tiến độ em: ba ô có số; Lịch sử đổi 7/14 ngày/1 tháng | Có số, đổi được | Một phần: "7 ngày" chỉ hiện 4 ngày, phải vuốt ngang |
| Rớt mạng: thông báo / nút "Gửi lại", câu không mất, có mạng làm tiếp được, tải lại không trắng, báo lỗi chứ không báo "xong hết" | Có thẻ + nút "Thử lại", báo đúng lỗi, làm tiếp được, không trắng | Gần khớp: chờ 10–20 giây mới có nút; tải lại thì câu vừa chọn bị mất |
| Thầy: chuông mở, bấm dòng tới đúng chỗ | Tới đúng em, đúng từ | Gần khớp: phải tự cuộn tới nút Duyệt; số chuông không khớp Việc cần làm |
| Tổng quan 3 ô to có số | Có số (0%, 5, 0) | Có số nhưng SAI: 0/6 em học trong khi An đã học |
| Tiến độ một em đọc như chuyện của em, không thuật ngữ | Phần lớn được | Còn "≈ 0 giây", "kho câu", "Level 5.5" |
| Giao xong, trang em thấy bộ kèm "Còn N ngày" | Thấy bộ, nhãn ghi "29/12/2026" | KHÔNG khớp |
| Màu không là kênh duy nhất; chữ thân ≥ 16 px (PRODUCT) | Chữ phụ 12,5–13 px, nhãn biểu đồ 11 px | Chữ phụ nhỏ (thân chính ổn) |
| Không emoji làm biểu tượng (PRODUCT) | 🏫 ở dòng lớp đã giao | Không khớp |

### 4. Cần máy thật / Chưa thử được
**Cần máy thật**
- Mạng thật chập chờn (4G yếu, mất rồi có lại tự động) và thời gian chờ thật trước khi hiện Thử lại.
- Tiếng đọc của nút loa ở "Đọc lại 1 từ em chưa đúng".
- Ô ngày "Hạn học xong" trên máy để tiếng Việt (có hiện ngày/tháng không).
- Vuốt ngang biểu đồ bằng ngón cái thật (web giả chỉ cuộn bằng chuột).

**Chưa thử được**
- Bấm Duyệt / Không cho nghỉ (T-06): ngoài đề, không bấm để khỏi đổi dữ liệu.
- Tổng quan sau khi giao bộ: không mở lại.
- Nền sáng của em: đề chỉ yêu cầu nền tối.
- Mở dòng "Gấp" khác trong chuông (vd "Mở bộ để dời hạn"): chỉ bấm một dòng.

### 5. Ảnh
Thư mục: `/tmp/claude-0/s/022180352528/scratchpad/ndt-lan-dau/` (60 ảnh, tên theo `<mã>-<bước>.png`).
Nên gửi thầy:
1. `T-01-5.png`: Tổng quan "0/6 em đã học hôm nay", đặt cạnh `T-04-4.png` (An "học hôm nay").
2. `T-05-9full.png`: bộ vừa giao ghi "29/12/2026", bộ khác ghi "Còn 3 ngày".
3. `E-11-2.png` + `E-11-5.png`: "7 ngày" chỉ thấy 4 ngày, phải vuốt mới thấy phần còn lại.
4. `E-10-5.png`: thẻ "Chưa lưu được câu này" + Thử lại (phần làm tốt).
