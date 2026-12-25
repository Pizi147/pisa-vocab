# Rà click-path trang thầy (admin.html), 25/12/2026

Cách làm: theo skill `click-path-audit`. Đọc code từng tab, lần mỗi nút tới trạng thái cuối, rồi tái hiện trên web giả bằng Playwright.
Để tái hiện các ca "mạng chậm", một lượt đọc hay ghi được cho chậm lại có chủ đích, đúng như khi mạng 3G về không theo thứ tự.
Script tạm để ngoài repo (scratchpad `cp-thay/`). Không sửa tệp nào khác trong repo, không commit.

Đã bỏ: 18 mục A1–A10, B1–B8 của `2026-12-24-de-xuat-nguoi-dung-thu.md`, bảo mật (mật khẩu, khoá, RLS), AI soạn câu, App Store.

Mức: (a) hiển nhiên, sửa luôn được · (b) cần thầy quyết · (c) để sau. Độ chắc: **chắc** = đã tái hiện · **nghi** = chưa tái hiện (code đọc ra là vậy).

---

## 1. "Sửa thông tin" một em rồi bấm Lưu (không sửa gì) là khoá tài khoản em và xoá level
- **Nút:** Lớp & HS › ••• của em › Sửa thông tin › Lưu
- **Tái hiện:** mở tab Bộ từ, chưa tải xong đã bấm sang Lớp & HS (lượt đọc danh sách học sinh của tab Bộ từ về sau). Bấm ••• một em đang học, chọn Sửa thông tin: ô "Tài khoản đang hoạt động" đang **bỏ tick**, Level để trống. Bấm Lưu luôn.
  Kết quả trên web giả: kho đổi từ `is_active true, level 6.5` thành `is_active false, level null`, dòng em hiện "· đã khóa". Cùng thao tác khi mạng bình thường thì không bị.
- **Điều thầy thấy:** "Tôi chỉ mở ra xem rồi bấm Lưu, sao em ấy bị khoá, không đăng nhập được nữa, level cũng mất?" Menu ••• của em đang học lại ghi "Mở khóa tài khoản".
- **Gốc:** tab Bộ từ và trang chi tiết bộ ghi đè biến `students` / `classes` dùng chung bằng bản ít cột (`admin.html:3853-3856`, `4520-4521` + `4538`), trong khi Lớp & HS cần bản đủ cột (`3003`). Lượt nào về sau thì lượt đó thắng. Menu ••• và hộp Sửa đọc biến chung (`3397`, `3421`, `3697`, `3709`). Lưu ghi thẳng giá trị đọc từ ô (`3718`).
  Cùng gốc, chưa tái hiện: "Sắp xếp lớp" ra thứ tự ABC (bản ít cột không có sort_order), bấm Lưu là đổi thứ tự lớp. ▲▼ của em cũng ghi lại sort_order.
- **Mức:** (a). Tab Bộ từ và trang chi tiết bộ dùng biến riêng, không ghi đè `students` / `classes`.
- **Độ chắc:** chắc

## 2. Chuyển bộ nhanh: tiêu đề một bộ nhưng danh sách từ của bộ khác, từ mới thêm rơi vào bộ khác
- **Nút:** Chi tiết bộ › "Bộ sau ›" rồi "‹ Bộ trước" (cả ô "Chuyển nhanh sang bộ khác")
- **Tái hiện:** mở "IELTS Education", bấm "IELTS Health ›", chưa tải xong đã bấm "‹ TOEIC Basic". IELTS Health về sau cùng.
  Màn hình ghi tiêu đề **IELTS Health**, mô tả "bộ đang học", nhưng danh sách là 1 từ của **TOEIC Basic**. Gõ "immunity" ở "Thêm từ mới", bấm Lưu: từ vào **TOEIC Basic**.
- **Điều thầy thấy:** "Tôi thêm từ vào IELTS Health mà nó nằm ở TOEIC Basic." Lưu mô tả, Công khai, đổi thư mục cũng ghi vào bộ khác với tiêu đề. Bấm đúp sửa tên thì lại sửa bộ ở tiêu đề.
- **Gốc:** `openSetDetail` (`admin.html:4508-4566`) không đánh số lượt. `curSetId` lấy theo lần bấm cuối (`4509`), còn tiêu đề, mô tả, nút công khai vẽ theo lượt về sau cùng (`4538-4552`).
- **Mức:** (a). Đánh số lượt, lượt cũ về thì bỏ.
- **Độ chắc:** chắc

## 3. Chuyển em nhanh ở trang tiến độ: tên một em, danh sách từ và thao tác của em khác
- **Nút:** Tiến độ › trang một em › "Em sau ›" rồi "‹ Em trước" (cả phím ← →)
- **Tái hiện:** xem Nguyễn Văn An, bấm "Trần Bảo Ngọc ›", chưa tải xong đã bấm "‹". Lượt của Ngọc về sau.
  Tiêu đề, ô số và đường dẫn là **An**, nhưng bảng từ ("hiện 30/30 từ") là của **Ngọc**.
- **Điều thầy thấy:** "Trang của An mà danh sách từ lạ." Cho nghỉ, Đưa về 0, Hẹn ngày ôn, Giao thêm từ, Xem như học sinh đều áp vào Ngọc. Riêng hộp xác nhận hàng loạt có ghi tên Ngọc, nhưng dễ bấm qua.
- **Gốc:** `_openStudentProgressThat` (`admin.html:7857-7996`) vẽ tên ở đầu hàm (`7871`) nhưng gán `cur` ở cuối (`7995`), không đánh số lượt.
- **Mức:** (a), sửa như mục 2.
- **Độ chắc:** chắc

## 4. Bấm đúp ra hai bản ghi
- **Nút:** + Thêm lớp · + Tạo bộ · + Tạo thư mục · Kho câu hỏi › "Lưu các câu hợp lệ"
- **Tái hiện:** bấm đúp từng nút. Kho thành 2 lớp "Lớp 7A", 2 bộ "IELTS Travel", 2 thư mục "Ôn thi HK2". Dán 2 câu rồi bấm đúp Lưu: 4 câu, mỗi câu 2 bản. Bảng lỗi trang có 2 lần "Cannot set properties of null".
- **Điều thầy thấy:** "Sao có hai lớp trùng tên?" Câu trùng thì em gặp cùng một câu hai lần trong một buổi ôn, đúng điều code đã cố chặn.
- **Gốc:** cả trang không khoá nút khi đang lưu (chỉ 4 chỗ có `disabled`). `addClass` `admin.html:3524`, `addSet` `4339`, `addGroup` `4453`. `bankSave` `6720` soi kho trước khi ghi (`6728`), nhưng hai lượt bấm cùng soi trước khi lượt nào kịp ghi (`6797`).
  Cùng gốc, chưa tái hiện: Nhân bản bộ (chạy lâu, dễ bấm lại) ra 2 bản sao. Sửa từ có nghĩa mới, bấm đúp Lưu, ra nghĩa đôi. + Thêm học sinh, Giao, Lưu từ này: lần hai báo lỗi trùng dù lần một đã xong.
- **Mức:** (a) khoá nút khi đang lưu. Phần phụ (b): có chặn tên lớp / bộ / thư mục trùng không? Kho hiện không cấm.
- **Độ chắc:** chắc (4 nút đầu) · nghi (các nút cùng gốc)

## 5. Ctrl K › "Rà soát từ trùng lặp" quét bộ mở lần trước, có nút xoá
- **Nút:** bảng lệnh Ctrl K › "Rà soát từ trùng lặp"
- **Tái hiện:** mở bộ TOEIC Basic, về Tổng quan, Ctrl K, chọn lệnh. Web sang danh sách bộ và hiện hộp "Tìm thấy 1 từ xuất hiện ở nhiều bộ… deplete", kèm nút "Xóa khỏi bộ này". Hộp không ghi đang rà bộ nào. Chưa mở bộ nào thì chỉ báo "Hãy mở một bộ từ trước".
- **Điều thầy thấy:** "Tôi đang ở danh sách bộ, 'bộ này' là bộ nào?" Bấm xoá là mất từ và tiến độ của các em ở bộ mình không nhìn thấy.
- **Gốc:** lệnh ở `admin.html:681`. `curSetId` chỉ được gán (`4509`), không bao giờ về rỗng. `_checkDuplicatesThat` dùng nó (`5652`).
- **Mức:** (a). Lệnh chỉ chạy khi đang mở bộ, và hộp ghi tên bộ.
- **Độ chắc:** chắc

## 6. Mất mạng mà "Em chưa vào làm bài hôm nay" báo "Không có em nào — tốt"
- **Nút:** Ctrl K › "Em chưa vào làm bài hôm nay" / "Em im ắng từ 3 ngày" (ô số ở Tổng quan gọi cùng hàm)
- **Tái hiện:** mở trang khi mất mạng rồi chọn lệnh. Panel hiện "0 em. Không có em nào — tốt 👍". Băng "Chưa tải đủ dữ liệu tiến độ" nằm khuất phía sau.
- **Điều thầy thấy:** "Hôm nay cả lớp đều làm bài rồi", trong khi web chưa đọc được gì.
- **Gốc:** `moDsHocSinh` (`admin.html:1485-1515`) không hỏi `loadProgressData` có hỏng không. Hàm đó nuốt lỗi, chỉ bật băng (`6884-6890`).
- **Mức:** (a). Đọc hụt thì panel ghi "chưa tải được" và có nút Thử lại.
- **Độ chắc:** chắc

## 7. Bảng "từ chưa xếp được vào buổi ôn" không đổi sau "Bỏ qua 1 tuần" / "Cho nghỉ"
- **Nút:** Tổng quan › Xử lý › tick từ › Bỏ qua 1 tuần (hoặc Cho nghỉ, hoặc Dời hạn bộ này)
- **Tái hiện:** em có 80 từ đến hạn, bảng ghi 35 từ chưa xếp được. Tick 3 từ, Bỏ qua 1 tuần, Dời lịch. Kho đã dời cả 3. 5 giây sau bảng vẫn ghi 35 từ và còn đủ 3 từ vừa xử lý, ô tick đã bị bỏ. Dòng ở Tổng quan phía sau đã ghi 32.
- **Điều thầy thấy:** "Báo đã dời rồi mà các từ vẫn nằm đó?" Thầy làm lại lần nữa. Dòng "Đã xử lý hết" không bao giờ hiện.
- **Gốc:** `lamMoiChuong()` không trả lời hứa (`admin.html:2912`), nên `await lamMoiChuong()` không chờ (`2710`). Bảng vẽ lại ngay bằng số cũ. "Dời hạn bộ này" gọi thẳng `acExtend`, bảng cũng không vẽ lại.
- **Mức:** (a)
- **Độ chắc:** chắc

## 8. Mở chuông lúc mạng chậm rồi bấm "Duyệt": việc đã duyệt hiện lại, số chuông nhảy
- **Nút:** chuông (mở rồi đóng) › Việc cần làm › "Duyệt 1 từ"
- **Tái hiện:** mở chuông khi mạng chậm (lượt đọc nặng chậm 3,5 giây), đóng lại, bấm "Duyệt 1 từ". Sau 1,5 giây nút biến mất, chuông 16. Sau 5,5 giây nút "Duyệt 1 từ" **hiện lại**, chuông 17, và đứng nguyên như vậy. Kho không còn từ nào chờ duyệt. Mạng tốt thì chuông về 14, đúng.
- **Điều thầy thấy:** "Vừa duyệt xong sao còn?" Bấm lại thì web báo "Không còn từ nào chờ duyệt". Chuông và Việc cần làm nhảy số.
- **Gốc:** `_loadNotificationsThat` (`admin.html:1552`) không đánh số lượt. Lượt chuông mở trước khi ghi (`2924`) về sau và vẽ đè. Có thể là gốc của mục C "13 → 16 → 14" trong bảng 24/12.
- **Mức:** (a). Đánh số lượt, chỉ lượt mới nhất được vẽ.
- **Độ chắc:** chắc

## 9. Thêm câu ở Kho câu hỏi xong, Tổng quan vẫn báo "từ chưa có câu nào"
- **Nút:** Việc cần làm › "Bổ sung câu" (hoặc tab Kho câu hỏi) › Lưu › quay về Tổng quan
- **Tái hiện:** thêm câu cho cả 5 từ bộ IELTS Education rồi về Tổng quan. Vẫn còn "IELTS Education — 5 từ chưa có câu nào trong kho", chuông vẫn 15. Tải lại trang thì mục đó mất, chuông 14.
- **Điều thầy thấy:** "Tôi bổ sung rồi mà vẫn bị nhắc." Trong 5 phút không có cách nào khác ngoài tải lại trang.
- **Gốc:** `khiGhiKho` bỏ qua bảng `questions` (`admin.html:651-654`), nên Tổng quan không coi số là cũ (`1154`). `bankSave` (`6720-6827`) không gọi `lamMoiChuong`.
- **Mức:** (a). Thêm `questions` vào danh sách bảng làm cũ số (chỉ đánh dấu, không tải ngay).
- **Độ chắc:** chắc

## 10. Khoá tài khoản khi mạng chậm: danh sách vẫn như chưa khoá
- **Nút:** Lớp & HS › ••• › Khóa tài khoản
- **Tái hiện:** lượt ghi chậm 1,5 giây. Kho đã khoá, nhưng dòng em không có "đã khóa" và menu ••• vẫn ghi "Khóa tài khoản".
- **Điều thầy thấy:** "Bấm khoá mà không ăn." Thầy bấm lại hoặc bỏ đi, không biết em đã bị khoá.
- **Gốc:** `admin.html:3420`: `updStudent(...);setTimeout(loadClasses,300)` tải lại sau 300 ms, không chờ ghi xong.
- **Mức:** (a). Chờ ghi xong rồi mới tải lại.
- **Độ chắc:** chắc

## 11. Ô "Chọn cả thư mục" ở tab Bộ từ không chọn được bộ nào
- **Nút:** tab Bộ từ › ô tick cạnh tên thư mục
- **Tái hiện:** tick thư mục "IELTS" (4 bộ). Ô hiện dấu tick nhưng 0 bộ được chọn, "Đã chọn: 0", thanh thao tác hàng loạt không hiện.
- **Điều thầy thấy:** "Tick cả thư mục mà không có gì xảy ra." Thầy phải tick từng bộ.
- **Gốc:** `toggleGroupSel` tìm `[data-group=…]` (`admin.html:4236`), nhưng thân thư mục mang `data-folder` (`3946`).
- **Mức:** (a)
- **Độ chắc:** chắc

## 12. Kéo thả bộ hoặc thư mục, lưu hỏng mà vẫn báo "✓ đã lưu thứ tự"
- **Nút:** tab Bộ từ › kéo ⠿ bộ hoặc thư mục sang chỗ khác
- **Tái hiện (theo code):** kéo khi mạng lỗi. Hiện cùng lúc báo đỏ "Chưa lưu được vị trí…" và "✓ đã lưu thứ tự". Bộ vẫn đứng ở chỗ mới cho tới khi tải lại trang. Số "N bộ" trên thư mục không đổi.
- **Điều thầy thấy:** "Hai câu báo ngược nhau, rốt cuộc lưu chưa?"
- **Gốc:** `persistSetOrder` / `persistFolderOrder` trả về lời báo thay vì báo lỗi lên trên (`admin.html:4138`, `4151`), nên `luuNgam` vẫn ghi "đã lưu" (`4063-4072`).
- **Mức:** (a)
- **Độ chắc:** nghi

## 13. Đóng panel danh sách em lúc đang tải, panel tự bật lại
- **Nút:** Tổng quan › ô "Em chưa vào làm bài hôm nay" › ✕ (khi panel còn ghi "Đang tải…")
- **Tái hiện (theo code):** dữ liệu về thì panel mở lại, dù thầy đã đóng và đang làm việc khác.
- **Gốc:** `moDsHocSinh` gọi `moPanel` lần hai mà không hỏi panel còn mở không (`admin.html:1507`). Các panel khác như "Xem như học sinh" có hỏi.
- **Mức:** (c)
- **Độ chắc:** nghi

## 14. Đang nhập nhiều từ thì chuyển sang bộ khác: ô dán của bộ mới bị thay
- **Nút:** Chi tiết bộ › Nhập (dán nhiều dòng) › chuyển sang bộ khác khi chưa nhập xong
- **Tái hiện (theo code):** mẻ cũ nhập xong thì ô dán (dùng chung cho mọi bộ) bị thay bằng các dòng lỗi của mẻ cũ. Thứ thầy vừa dán cho bộ mới mất.
- **Gốc:** `admin.html:5388`. Từ vẫn vào đúng bộ cũ (mã bộ được giữ từ đầu mẻ).
- **Mức:** (c)
- **Độ chắc:** nghi

---

## Ghi chú về web giả (không tính là lỗi web, nhưng làm sai kết quả người dùng thử)
- **Web giả không xoá đệm sau khi ghi.** Client giả là `Proxy` không nhận phép gán (`kiem-thu/mo-web-gia.js:29`), nên `wrapWrites` (`vocab-app/js/common.js:93`) không bọc được insert/update. Hệ quả: sau mỗi lần ghi, đệm không bị xoá và `khiGhiKho` không chạy.
  Trên web giả, bấm "Duyệt N từ" xong danh sách và chuông **không đổi**, trong khi web thật thì đổi. Agent người dùng thử có thể báo nhầm loại lỗi này.
  Khi rà, tôi vá ngay trong trình duyệt (thêm bẫy `set` cho Proxy). Mọi kết quả ở trên đều chạy lại với bản đã vá.
- **Kho giả không điền giá trị mặc định.** Câu thêm qua Kho câu hỏi không có `is_active` (kho thật mặc định `true`, `sql/V3-MIGRATION.sql`), nên trên web giả câu mới bị coi là đang tắt. Mục "từ chưa có câu" không bao giờ mất, kể cả sau khi tải lại trang.
- Đề xuất: sửa hai chỗ này ở `mo-web-gia.js` trước lượt người dùng thử kế tiếp.

---

## Bảng các nút đã lần theo

| Nút | Tab | Kết quả |
|---|---|---|
| Ô "Em chưa vào làm bài hôm nay" / "Em im ắng" | Tổng quan | có lỗi (6, 13) |
| Việc cần làm › "Duyệt N từ" | Tổng quan | có lỗi khi chuông đang tải (8); mạng tốt thì ổn |
| Việc cần làm › "Dời hạn" | Tổng quan | ổn |
| Việc cần làm › "Đánh dấu xong hạn" (ép bậc 1 trước) | Tổng quan | ổn |
| Việc cần làm › "Xem cả N việc" | Tổng quan | ổn |
| Việc cần làm › "Bổ sung câu" | Tổng quan | có lỗi (9) |
| Xử lý › Bỏ qua 1 tuần / Cho nghỉ / Dời hạn bộ này | Tổng quan (bảng từ tồn) | có lỗi (7) |
| Mở chuông | Chuông | có lỗi (8) |
| Dòng chuông › đi tới · Ẩn · Đánh dấu tất cả đã xong · Xem mục đã ẩn · Khôi phục | Chuông | ổn |
| Lệnh "Rà soát từ trùng lặp" | Ctrl K | có lỗi (5) |
| Lệnh "Em chưa vào làm bài hôm nay" / "Em im ắng" | Ctrl K | có lỗi (6) |
| Lệnh "Xem tiến độ", tìm em / lớp / bộ / từ rồi mở | Ctrl K | ổn |
| + Thêm lớp | Lớp & HS | có lỗi (4) |
| + Thêm học sinh | Lớp & HS | nghi (4: lần hai báo trùng) |
| ••• › Sửa thông tin › Lưu | Lớp & HS | có lỗi (1) |
| ••• › Khóa / Mở khóa tài khoản | Lớp & HS | có lỗi (10; nhãn sai khi gặp 1) |
| ••• › ▲ Lên trên / ▼ Xuống dưới | Lớp & HS | nghi (cùng gốc 1) |
| ••• › Giao thêm từ › Lưu | Lớp & HS | ổn |
| ••• › Lịch sử chuyển lớp · Xóa học sinh | Lớp & HS | ổn |
| Sắp xếp lớp › Lưu | Lớp & HS | nghi (cùng gốc 1) |
| Đổi tên lớp · Chuyển lớp · Xóa lớp · kéo em sang lớp · chọn Level trên dòng | Lớp & HS | ổn |
| + Tạo bộ · + Tạo thư mục | Bộ từ | có lỗi (4) |
| Ô "Chọn cả thư mục" | Bộ từ | có lỗi (11) |
| Ô tick từng bộ + thanh hàng loạt (đổi thư mục, giao, công khai, xoá) | Bộ từ | ổn |
| Giao nhanh trên dòng bộ | Bộ từ | ổn (lần bấm hai báo trùng, nghi 4) |
| Nhân bản bộ | Bộ từ | nghi (4) |
| Xóa bộ · ••• thư mục (đổi loại, đổi tên, xoá) | Bộ từ | ổn |
| Kéo thả bộ / thư mục | Bộ từ | nghi (12) |
| ‹ › chuyển bộ · ô "Chuyển nhanh sang bộ khác" | Chi tiết bộ | có lỗi (2) |
| Lưu từ này (Thêm từ mới) | Chi tiết bộ | có lỗi khi gặp 2 |
| Nhập (dán nhiều dòng) · sổ ghi dở | Chi tiết bộ | ổn; (c) 14 |
| Sửa từ › Lưu | Chi tiết bộ | nghi (4: nghĩa đôi khi bấm đúp) |
| Xóa từ · Xóa từ đã chọn | Chi tiết bộ | ổn |
| Giao · Xóa giao · Đánh dấu xong hạn | Chi tiết bộ | ổn |
| Công khai / Giới hạn · Lưu mô tả · đổi thư mục | Chi tiết bộ | có lỗi khi gặp 2 |
| Rà soát trùng lặp (nút trong bộ) · Điền phiên âm | Chi tiết bộ | ổn |
| Lưu các câu hợp lệ | Kho câu hỏi | có lỗi (4, 9) |
| Phân tích & xem trước | Kho câu hỏi | ổn |
| Chọn lớp · ‹ › lớp · ô đổi lớp · lọc nhanh · Báo cáo tuần › Sao chép | Tiến độ | ổn |
| ‹ › em · phím ← → | Tiến độ (một em) | có lỗi (3) |
| Đưa vào ôn hôm nay · Cho nghỉ · Cho học lại · Đưa về 0 · Hẹn ngày ôn | Tiến độ (một em) | ổn (trừ khi gặp 3) |
| Duyệt cho nghỉ · Không cho nghỉ · Cho học lại (khu đã cho nghỉ) | Tiến độ (một em) | ổn |
| Giao thêm từ › Lưu · Xem như học sinh · tick cả bộ / cả thư mục | Tiến độ (một em) | ổn (trừ khi gặp 3) |

Chưa lần: tab Cài đặt (`admin.html:9077-9230`), In báo cáo em, panel chi tiết một từ / một câu, Kho câu hỏi (sửa, xoá, bật tắt câu hàng loạt, gắn nghĩa), tiến độ theo bộ. Chưa so số giữa các tab với nhau.
