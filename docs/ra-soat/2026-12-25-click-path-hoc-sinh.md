# Rà click-path trang em (hoc-sinh.html) — 25/12/2026

Phạm vi: `vocab-app/hoc-sinh.html` và các hàm nó gọi trong `vocab-app/js/*.js`, lần theo từng nút tới màn cuối, kể cả đổi tab, Back, đóng hộp, F5 và mất mạng giữa chừng.
Cách kiểm: đọc code, rồi tái hiện bằng Chromium (Playwright) trên web giả `kiem-thu/mo-web-gia.js`. Mất mạng giả bằng `/__mang` hoặc chặn riêng một lượt đọc. Script tạm nằm ở `/tmp/claude-0/s/248536763626/scratchpad/cp-em/` (tA…tM.js), không đưa vào repo.
Không báo lại 18 mục A1–A10 và B1–B8 trong `docs/ra-soat/2026-12-24-de-xuat-nguoi-dung-thu.md`. Không báo về bảo mật, AI soạn câu hay App Store.

Tổng: **15 lỗi**, gồm 9 lỗi mức (a), 1 lỗi mức (b), 5 lỗi mức (c). Đã tái hiện chắc 10 lỗi, còn 5 lỗi mới ở mức nghi.

---

## 1. Nút chính ở Trang chủ thôi vào bài sau một lần tải hụt — (a) · chắc
- **Nút / thao tác:** nút to "Ôn tập hôm nay — N từ" ở Trang chủ.
- **Tái hiện:** mở Trang chủ đúng lúc mạng chập chờn, phần ôn tập tải hụt → nút hiện "Không tải được dữ liệu · Bấm để thử lại" → mạng có lại, bấm nút → nút hiện lại "Ôn tập hôm nay — 3 từ" → bấm nút.
- **Em thấy:** màn hình nháy một cái rồi vẫn đứng ở Trang chủ. Bấm bao nhiêu lần cũng không vào được bài, chỉ khi tải lại trang mới hết.
- **Gốc:** `hoc-sinh.html:1387` gán đè `cta0.onclick = () => showHome()` lên `onclick="ctaGo()"` của `hoc-sinh.html:91`. Nhánh tải được (1391 trở đi) không trả lại `ctaGo`. Cách sửa: nhánh lỗi không gán `onclick` mà để `ctaGo` tự hiểu khi đang ở trạng thái lỗi, hoặc nhánh tải được gán lại `ctaGo`.
- Khác A2 (bấm "Thử lại" không thấy gì): ở đây thử lại tải được, nhưng sau đó nút chính hỏng hẳn. Cùng chỗ code với A2, người sửa A2 nên sửa luôn lỗi này.

## 2. Ngày rảnh không được tính nếu em bấm tab lúc trang đang tải — (a) · chắc
- **Nút / thao tác:** tab "Ôn tập" (hoặc "Tiến độ") bấm khi trang chưa tải xong. Trên 3G trang mất khoảng 10 giây để tải.
- **Tái hiện:** chọn một ngày không có từ nào cần ôn → mở web, mạng chậm → bấm "Ôn tập" trong lúc trang còn đang tải → xem Ôn tập xong thì đóng web.
- **Em thấy:** không thấy gì lạ. Nhưng hôm đó không được ghi là ngày rảnh, nên chuỗi ngày học bị đứt dù em đã vào web. Đã kiểm: mở bình thường thì có dòng "ngày rảnh", bấm tab sớm thì không có.
- **Gốc:** `hoc-sinh.html:4373`, `if (window._bamSom) window._bamSom.click(); else moManLucVao();`. Đi đường bấm sớm thì bỏ qua `moManLucVao`, nên không gọi `vaDauNgay` (4301) để vá dấu ngày và cũng không gọi `maybeShowGuide` (4291). Em mới vì thế cũng không thấy hướng dẫn lần đầu. Hàm `vaDauNgay` (930) được thêm vào chính để lo trường hợp "ngày rảnh mở thẳng màn Ôn tập", vậy mà đường bấm sớm lại đi vòng qua nó. Trái luật PG chốt 21/08 (rớt mạng không được cắt chuỗi) và luật ngày rảnh ở `engine3.js:5177`.

## 3. Danh sách từ của một mục ôn kẹt ở khung xám khi mất mạng — (a) · chắc
- **Nút / thao tác:** F5 khi đang xem "Xem chi tiết N từ" của một mục ôn. Cùng gốc với: nút "Danh sách từ" ở màn kết quả bài ôn, "Xem chi tiết" sau khi vừa làm bài, nút Flashcard của mục ôn.
- **Tái hiện:** Ôn tập → "Xem chi tiết 1 từ" của mục Quá hạn 2 ngày → mất mạng → F5.
- **Em thấy:** tiêu đề mục hiện ra, bên dưới là mấy thanh xám nhấp nháy mãi. Không có chữ báo lỗi, không có nút Thử lại. Bấm Flashcard của mục lúc mất mạng thì không có gì xảy ra. Trang Tiến độ trong cùng tình huống thì có báo lỗi và nút Thử lại.
- **Gốc:** `openReviewList` (`hoc-sinh.html:1721–1760`) gọi `layBuckets()` mà không có try/catch và không đi qua `taiMan`, nên lỗi bị nuốt (trang báo pageerror "Không tải được danh sách bộ từ"). `openReviewFlashcards` (1815) cũng thế. Nên bọc như các màn khác (`taiMan` hoặc `manChuaTaiDu`).
- Khác A3: không hiện hai chữ chồng nhau, ở đây là không có chữ nào cả.

## 4. "⚡ Ưu tiên" báo "đã đưa vào phần ôn hôm nay" dù hôm nay đã đủ chỗ — (a) · chắc
- **Nút / thao tác:** menu của một từ ở trang bộ → "⚡ Ưu tiên ôn". Bị khi hôm nay đã đủ 50 từ và em vừa làm ít nhất một câu bài tập.
- **Tái hiện:** em có hơn 50 từ đến hạn hôm nay → mở một bộ, làm 1 câu bài tập rồi thoát → bấm "⚡ Ưu tiên ôn" ở một từ chưa tới hạn.
- **Em thấy:** thông báo "Đã đưa 'obesity' vào phần ôn hôm nay", dòng từ ghi "ôn hôm nay". Thật ra từ đang nằm ở hàng chờ: mục hôm nay vẫn 50 từ và không có nó.
- **Gốc:** `hoc-sinh.html:2103–2107`. Mỗi câu trả lời đều xoá gói mục ôn (`danhDauBucketsCu`), mà khi gói trống (`curBuckets` = null) thì code coi như `conCho = 1`. Vì vậy không hỏi trước như hộp `hoiTranOnTap` vẫn làm, và câu báo ở 2154–2156 nói sai. Chính chú thích "NÓI ĐÚNG THỨ VỪA XẢY RA (luật 3)" ở 2153 cấm điều này. Cách sửa: chưa có gói thì đọc gói (`layBuckets`) trước khi quyết; đọc hụt thì chỉ nói "đã đưa vào lịch ôn", không hứa "hôm nay".

## 5. Thoát (✕ hoặc Back) ở màn "Nên làm mục quá hạn trước" về sai chỗ, kèm câu báo sai — (a) · chắc
- **Nút / thao tác:** nút ✕ và nút Back của điện thoại ở màn khuyên "Nên làm mục quá hạn trước". Cùng gốc với các màn "Mục này không còn từ để ôn", "Em đã trả lời đúng hết", "Đã dùng hết 3 lượt", "Còn N từ chưa có nội dung" và "Đang chuẩn bị bài ôn tập…".
- **Tái hiện:** mở xem một bộ bất kỳ → tab Ôn tập → bấm "Làm bài" ở mục Ôn tập hôm nay (trong khi mục quá hạn còn từ) → bấm ✕ hoặc Back.
- **Em thấy:** bị đưa về trang bộ từ em xem lúc nãy chứ không về Ôn tập. Nếu chưa mở bộ nào thì về Trang chủ. Kèm thông báo "Tiến độ đã được lưu — vào lại sẽ tiếp tục đúng câu đang làm", trong khi em chưa làm câu nào.
- **Gốc:** `confirmExit` (`hoc-sinh.html:4143–4149`) chọn đường về theo `curSession?.kind`, nhưng `startReviewUI` chỉ đặt `curSession` khi bài thật sự bắt đầu (1712). Các màn khuyên và màn hộp `return` sớm hơn (1670–1711), nên `curSession` vẫn là phiên cũ hoặc null. Câu thông báo cũng luôn hiện. Nút "← Về Ôn tập" trên chính màn đó thì đúng (gọi `veChoCu`).

## 6. Máy tính: bấm tab trong lúc làm bài thì về chỗ cũ, không về tab vừa bấm — (a) · chắc
- **Nút / thao tác:** hàng tab trên cùng ("Trang chủ", "Ôn tập", "Tiến độ") khi đang làm bài hoặc xem thẻ, màn rộng từ 768px trở lên.
- **Tái hiện:** Ôn tập → vào bài → bấm tab "Tiến độ". Lần khác: vào bài → bấm "Trang chủ". Lần khác: mở Flashcard của bộ → bấm "Ôn tập".
- **Em thấy:** bấm "Tiến độ" lại ra Ôn tập, và tab sáng là "Ôn tập". Bấm "Trang chủ" cũng ra Ôn tập. Đang xem thẻ bấm "Ôn tập" thì ra trang bộ từ.
- **Gốc:** `quaLoiThoat` (`hoc-sinh.html:320–321`), được gọi từ các tab ở 322, 439 và 441, chỉ chạy lối thoát của ✕ (`confirmExit` → `veChoCu`, `exitFlashcard` → `fc.backTo`) rồi dừng. Màn của tab vừa bấm không bao giờ được mở. Cách sửa: thoát xong (thẻ đã lưu) thì mở màn của tab.

## 7. Tiến độ: "⚡ Ưu tiên" không đổi dòng nếu em đã mở bộ đó trước; bấm lại thì báo "đã nằm trong phần ôn" — (a) · chắc
- **Nút / thao tác:** "⚡ Ưu tiên" ở một dòng từ trong trang Tiến độ.
- **Tái hiện:** mở bộ "IELTS Health" (chỉ xem) → tab Tiến độ → mở bộ đó → bấm ⚡ ở từ "allergy" → bấm ⚡ lần nữa.
- **Em thấy:** lần đầu hiện "Đã đưa 'allergy' vào phần ôn hôm nay", nhưng dòng từ không đổi: không có nhãn "cần ôn", nút ⚡ vẫn còn. Bấm lần nữa thì báo "Từ này đã nằm trong phần ôn của em rồi". Nếu chưa mở bộ trước đó thì dòng đổi đúng.
- **Gốc:** `timSrsCuaTu` (`hoc-sinh.html:2203–2208`) ưu tiên trả về bản lịch ôn của bộ đang mở (`curBundle`), nên `uuTienTu` chỉ sửa bản đó (2125–2126). `veLaiMotTuTienDo` (2019) lại vẽ từ bản riêng của Tiến độ (`pgData.rows`), là bản vẫn giữ ngày cũ. Cách sửa: sửa cả hai bản.

## 8. Tiến độ: bấm một từ chưa tới hạn lúc mất mạng thì báo lỗi bị che, thay bằng "Không tìm thấy từ nào khớp" — (a) · chắc
- **Nút / thao tác:** bấm vào dòng một từ chưa tới hạn ở trang Tiến độ.
- **Tái hiện:** mở một bộ A → tab Tiến độ → mở bộ B → mất mạng → bấm một từ của bộ B.
- **Em thấy:** trang bộ B mở ra với dòng "Không tìm thấy từ nào khớp", ô tìm đã điền sẵn từ, kèm thông báo "Đã mở bộ chứa 'allergy'". Không có báo lỗi, không có nút Thử lại, em tưởng bộ không có từ đó.
- **Gốc:** `moTu` (`hoc-sinh.html:2763–2766`). `openSet` báo lỗi xong vẫn trả về bình thường, rồi `moTu` vẫn gọi `renderSetWords` với danh sách từ của bộ A cũ, đè lên khung "Chưa tải được" và báo thành công. Cách sửa: kiểm `curSetId` hoặc `curBundle` đúng bộ B rồi mới lọc và báo.

## 9. Tiến độ: bấm một từ quá hạn thì được bảo "tìm trong phần hôm nay", nhưng từ ở mục khác — (a) · chắc
- **Nút / thao tác:** bấm vào dòng một từ đã đến hạn ở trang Tiến độ, khi từ đó thuộc mục Quá hạn 1 ngày hoặc 2 ngày.
- **Tái hiện:** tab Tiến độ → mở bộ có từ "adapt" (quá hạn 2 ngày) → bấm "adapt" → ở màn khuyên, bấm "Vẫn làm ôn tập hôm nay trước".
- **Em thấy:** thông báo "Vào ôn tập — tìm 'adapt' trong phần hôm nay nhé", rồi ra màn "Nên làm mục quá hạn trước". Nếu chọn làm phần hôm nay thì bài không có từ "adapt".
- **Gốc:** `moTu` (`hoc-sinh.html:2758–2759`) luôn gọi `moMucOn("today")` và câu báo luôn ghi "hôm nay". Cách sửa: tìm mục thật của từ trong gói (od2, od1 hoặc today) rồi mở đúng mục đó, câu báo theo đúng tên mục.

## 10. Trang chủ và Ôn tập nói khác nhau về bài dở trong khoảng 0h–3h — (b) · nghi
- **Nút / thao tác:** nút chính ở Trang chủ so với các khối mục ở Ôn tập, khi buổi ôn hôm qua còn dở và lúc đó là sau nửa đêm, trước 3 giờ sáng.
- **Em thấy (dự đoán):** Trang chủ ghi "Làm tiếp bài đang dở", còn Ôn tập ghi mục đó như chưa làm.
- **Gốc:** Trang chủ có tính buổi dở hôm qua (`homQuaDo`, `hoc-sinh.html:1429` và `1443`), còn Ôn tập chỉ xét bài dở của hôm nay (`status.inProg`, `hoc-sinh.html:1275–1285` và `1325`).
- **Cần thầy chọn:** trong 0h–3h, Ôn tập có nên cũng hiện "làm tiếp buổi hôm qua" như Trang chủ không. Lời khuyên: có, hai màn cùng một luật.

## 11. Flashcard: bấm đúp "Kết thúc lượt flashcard" thì chạy hai lần — (c) · chắc
- **Tái hiện:** xem tới thẻ cuối → bấm đúp "Kết thúc lượt flashcard".
- **Em thấy:** thông báo "Đã xem xong thẻ…" hiện hai lần và trang bộ tải lại hai lần. Dữ liệu không hỏng, vì kho chặn phiên đã đóng.
- **Gốc:** `fcFinish` (`hoc-sinh.html:3114`) và `exitFlashcard` (3127) không có khoá chống bấm hai lần như `moMotLan`.

## 12. Thoát ngay sau khi chọn đáp án câu cuối, lúc mạng chậm — (c) · nghi
- **Em thấy (dự đoán):** về Ôn tập hoặc Trang chủ vẫn thấy số cũ ("còn 1 từ"), bấm vào lại báo "Mục này không còn từ để ôn".
- **Gốc:** nút ✕, Back và tab không bị khoá trong lúc đang lưu (`answering` chỉ chặn nút trả lời). Hẹn giờ `renderQuestion` sau câu đúng (`hoc-sinh.html:3567`, `3851`, nối từ `3813`) không kiểm em còn ở màn bài không. Đã thử một lần với mạng chậm 2 giây mỗi lượt nhưng không ra số cũ, nên chưa chắc.

## 13. Câu nghe: lượt nghe của câu trước bị trừ vào câu sau — (c) · nghi
- **Em thấy (dự đoán):** hai câu nghe liền nhau, em bấm loa rồi trả lời ngay khi tiếng còn đang kêu. Sang câu sau thì đã ghi "còn 2 lần" dù em chưa bấm loa.
- **Gốc:** biến chung `_listenPlays` (`hoc-sinh.html:3418`). Lần nghe cũ chạy xong mới cộng 1 (3455) và ghi vào ô "còn N lần" của câu mới (3460).

## 14. Xin nghỉ hoặc Học lại trong bộ: tải lại hụt thì không ai báo — (c) · nghi
- **Em thấy (dự đoán):** bấm xong, dòng từ vẫn y như cũ, không có lời báo.
- **Gốc:** `selfRetireWord` và `restoreWord` (`hoc-sinh.html:2250–2269`) vẽ lại cả danh sách sau khi ghi. Lượt nạp lại hỏng thì lỗi không được bắt.

## 15. "Hủy lượt này" là link nằm bên trong nút dạng bài — (c) · chắc (về cấu trúc)
- **Em thấy:** bấm chuột thì đúng: ra hộp "Hủy lượt đang làm dở?" và không vào bài (đã thử trên Chromium). Nhưng một phần tử bấm được nằm trong một nút khác là sai chuẩn HTML: dùng bàn phím hoặc trình đọc màn hình có thể không tới được "Hủy lượt này" riêng.
- **Gốc:** `hoc-sinh.html:2344` (`<a class="m-cancel">`) nằm trong `<button class="mode-dong">` ở 2353. Thẻ dạng "nổi" ở 2351 đã làm đúng (dùng `div` có nút thật bên trong), có thể làm theo cách đó.

---

## Bảng các nút đã lần theo

| Nút / thao tác | Màn | Kết quả |
|---|---|---|
| Nút chính "Ôn tập hôm nay — N từ" / "Làm tiếp" / "Xong ôn…" | Trang chủ | có lỗi (#1) |
| Nút chính lúc lỗi: "Bấm để thử lại" | Trang chủ | tải được, nhưng làm hỏng nút (#1) |
| Dòng "N mục · M từ — xem chi tiết" | Trang chủ | ổn |
| Thẻ bộ từ (Bắt đầu / Học tiếp) | Trang chủ | ổn (chữ trên thẻ là A7, đã có người sửa) |
| Tab Trang chủ / Ôn tập / Tiến độ (ngoài bài) | mọi màn | ổn |
| Tab bấm khi trang đang tải | mọi màn | có lỗi (#2) |
| Tab bấm trong bài / khi xem thẻ (máy tính) | Làm bài, Flashcard | có lỗi (#6) |
| Quay lại tab sau hơn 5 phút | Trang chủ | ổn |
| "Làm bài — N từ" của từng mục (bấm đúp) | Ôn tập | ổn (có khoá) |
| Nút to đầu trang Ôn tập | Ôn tập | ổn |
| "Xem chi tiết N từ" | Ôn tập | có lỗi khi mất mạng (#3) |
| Flashcard của mục ôn | Ôn tập / danh sách mục | có lỗi khi mất mạng (#3) |
| "Làm mục đó" / "Vẫn làm … trước" / "← Về Ôn tập" | màn khuyên quá hạn | ổn |
| ✕ / Back | màn khuyên quá hạn, các màn hộp của bài ôn | có lỗi (#5) |
| Chọn đáp án (bấm đúp), Kiểm tra, Bỏ qua | Làm bài | ổn |
| Tiếp + tự chuyển sau 5 giây | Làm bài | ổn (dừng khi rời màn) |
| "Lưu lại" khi lưu hụt | Làm bài | ổn |
| ✕ / Back giữa bài (ôn / bài tập) | Làm bài | ổn: về đúng nơi đã vào / về bộ |
| ✕ ngay sau khi chọn đáp án, mạng chậm | Làm bài | nghi (#12) |
| Loa ở câu nghe | Làm bài | nghi (#13) |
| "Làm lại từ sai" / "Về …" | Kết quả bài | ổn |
| "Danh sách từ" | Kết quả bài ôn | có lỗi khi mất mạng (#3) |
| Mở bộ, "Thử lại" khi mất mạng | Bộ từ | ổn |
| "Làm dạng này" / "Làm tiếp" (bấm đúp) | Chọn dạng bài | ổn (có khoá) |
| "Hủy lượt này" | Chọn dạng bài | ổn khi bấm chuột, sai cấu trúc (#15) |
| Lật / Trước / Sau / ✕ | Flashcard | ổn |
| "Kết thúc lượt flashcard" (bấm đúp) | Flashcard | lỗi nhẹ (#11) |
| "⚡ Ưu tiên ôn" | Bộ từ | có lỗi khi hôm nay đã đủ chỗ (#4) |
| Xin nghỉ / Học lại | Bộ từ | nghi (#14) |
| Ô tìm từ | Bộ từ | ổn |
| Bấm từ đến hạn | Tiến độ | có lỗi (#9) |
| Bấm từ chưa tới hạn | Tiến độ | có lỗi khi mất mạng (#8) |
| "⚡ Ưu tiên" ở dòng từ | Tiến độ | có lỗi (#7) |
| Mở / gập bộ, "Thử lại" | Tiến độ | ổn |
| F5 ở Trang chủ / Ôn tập / Tiến độ / Bộ từ | — | ổn |
| F5 ở danh sách từ của mục ôn | — | có lỗi khi mất mạng (#3) |
| Back khi đang mở hộp thoại | mọi màn | ổn (thành Esc) |
