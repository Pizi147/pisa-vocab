# Bàn giao D2-E — trang em, đợt 2 "số khớp nhau"
Nhánh `claude/d2-e` (từ `claude/compassionate-rubin-t1n5qm`, d39cc61). Không PR, không tăng CACHE. Kế hoạch: docs/superpowers/plans/2026-12-25-dot-2-so-khop.md, Session E.
Không đụng admin.html, sql/, js/config.js. `engine3.js` đổi: chỉ thêm hàm + đổi `getSetStats`, `loadMyProgress`, `loiGiuChuoi`, `reviewBucketStatus` (thêm trường `boQua`), `setSummaryBadge` (thêm `soMax`, trang thầy không truyền thì chữ như cũ).

## Đã xong — cả E1–E4 (đỏ trên mã cũ → xanh)
| Mục | Nay |
|---|---|
| A19 · B1 | Trang chủ, chi tiết bộ, Tiến độ đếm bằng một hàm. Đã học rồi xin nghỉ vẫn là đã học; chờ duyệt, đã cho nghỉ ghi riêng. Bộ chỉ có từ đã nghỉ vẫn hiện ở Tiến độ (có nút Học lại). Bộ chung chỉ xem thẻ không vào Tiến độ |
| B3 | "Rút lời xin nghỉ" ở menu ••• của từ trong bộ và ở dòng từ Tiến độ. Thầy vừa duyệt ở máy kia thì từ vẫn nghỉ, web nói thật |
| B6 | "mỗi 7 ngày được giữ 1 lần"; đứt chuỗi thì nói lý do (nghỉ mấy ngày / chưa xong phần ôn / đã được giữ 1 lần rồi) |
| B7 · A22 | "Còn 1 từ em bỏ qua — làm lại để giữ chuỗi" · "Còn 2 từ sai cần làm lại để giữ chuỗi" |
| B8 | Nút mờ "Hết lượt hôm nay — mai ôn tiếp" ở màn kết quả bài ôn |
| B9 | Từ trong bài hôm nay chỉ ghi "ôn hôm nay" |
| D1a | Thẻ bộ: "4 từ quá hạn · 2 ngày · 3 từ ít ngày hơn" — số đầu = số từ bộ đó trong mục Quá hạn 2 ngày |
| D1b | Từ chưa học của bộ trễ hạn: ô bậc "–", "trễ hạn N ngày · chưa học · ôn hôm nay", N bằng thẻ bộ |
| B10 | "Học bộ tiếp theo": trễ hạn → sắp tới hạn → được giao → bộ chung; hết bộ thì nút "Về trang chủ" |
| B11 | Xem từ bằng chữ → tính như Bỏ qua, nói trước ngay cạnh nút; thoát ra / tải lại vẫn nhớ |
| B14 | 0–3 giờ: tab Ôn tập ghi "Làm tiếp — còn N câu · bài của hôm qua, làm tiếp được tới 3 giờ sáng", cùng số câu với Trang chủ |
| Ý 7 | "Còn N câu chờ gửi — có mạng web tự gửi" trên mọi màn (trừ lúc làm bài); gửi xong thì mất |
| Ý 8 | "Nên làm trước" bỏ qua dạng bộ này chưa có câu |
| Ý 9 | Xong câu cuối là thấy ngay đúng / sai / bỏ qua, chuỗi và nút điền sau. Bài làm tiếp sau khi tải lại: "Em vừa làm đúng 3/4 câu" |

Lỗi gốc tìm thêm: kho V23 trả từ đã nghỉ của bộ CÓ HẠN ở hai nơi → web đếm hai lần, che mất một từ chưa học (2/5 thay vì 1/5). Đã sửa ở `_docDanhMucThat`.

## Sau người dùng thử vai em (V1–V9) — đã sửa, phép thử "D2 V<n>:"
| Mục | Nay |
|---|---|
| V1 | "Đang học" không gồm từ chờ duyệt (thẻ bộ, Tiến độ). Ngưỡng 15/20 từ của chuỗi vẫn tính chúng — luật cũ |
| V2 | Rút lời KHÔNG dời lịch (đã có phép thử: bậc, ngày hẹn, nút lớn y như trước khi xin). Trang bộ và Tiến độ nay gắn "ôn hôm nay" / "cần ôn" cho đúng cùng những từ, và bằng số ở ô Cần ôn. Phần còn lại là luật hạn, xem "chưa chắc" 1 |
| V3 | Ôn xong ghi "đã ôn hôm nay"; còn sai phải làm lại thì vẫn "ôn hôm nay". Nhãn và con số cùng hỏi `tuConLai` |
| V4 | Tab Ôn tập: "đã xong lượt 1/3 · tiếp lượt 2" (hết việc thì bỏ vế sau), cùng lời với "Xong lượt 1/3" |
| V5 | "Còn 1 từ em bỏ qua — làm lại và ôn nốt 1 từ nữa để giữ chuỗi" |
| V6 | "mỗi 7 ngày được giữ 1 lần" ở khối Hôm nay, ô Chuỗi của Tiến độ, ô "?" và nút ⓘ. Tiến độ nói cùng lý do đứt chuỗi với Trang chủ, kể cả "🧊 chỉ giữ được khi hụt đúng 1 ngày" |
| V7 | Ô "?" và "xem từ bằng chữ" có vùng chạm 44px (ô "?" vốn có vùng nới nhưng CSS chung tắt chạm). Trang thầy có cùng lỗi ở `.trang-thay .k-hoi::before` — chưa sửa, ngoài phần em |
| V8 | Câu "Em đã xong hết việc" một lần; lời chào có tên ngay khi mở trang; mở menu ••• thì lời báo tự ẩn |
| V9 | KHÔNG tái hiện: 4 lượt, mạng chậm 2 / 2 / 3 / 5 giây, mất mạng giữa bài rồi tải lại, câu gõ lẫn câu chọn — câu nào cũng phản hồi. Chỗ duy nhất khớp "ô gõ vẫn trống, nút không phản hồi": bấm Kiểm tra khi ô trống thì web im lặng → nay nhắc "Em gõ từ vào ô rồi hãy bấm Kiểm tra nhé" |

## Sau soát mã bản gộp (W1–W4) — đã sửa, phép thử "D2 W<n>:" đỏ → xanh
| Mục | Nay |
|---|---|
| W1 | Mọi chỗ "còn yếu" hỏi `laConYeu`: từ chờ duyệt không vào chip, không chấm cam (chấm ghi "Chờ duyệt"). Ô "Từ còn yếu" của danh sách mục ôn cũng theo luật này → không còn đếm từ chưa học, từ chờ duyệt |
| W2 | Tab Ôn tập và danh sách mục đọc trạng thái qua `docRv` → từ chưa làm lại vẫn "ôn hôm nay" |
| W3 | `docRv` là cửa duy nhất nhớ trạng thái mục (thay `nhoRv`): em làm thêm câu trong lúc chờ (`_lanLam` đổi) thì bản về muộn không được coi là mới |
| W4 | `conPhaiOn` nhận mục + gói mà dòng từ đang vẽ theo (`_swBoiCanh.bk`), không tự tra `curBuckets`; từ không có trong gói thì xét theo ngày |

Chưa đụng: `layBuckets` đang tải dở lúc em làm thêm câu vẫn ghi gói cũ vào `curBuckets` (có từ trước đợt này). Các từ của mục hôm nay không đổi nên nhãn vẫn đúng; số lượt đúng hôm nay trong danh sách mục có thể thiếu câu vừa làm.

## Một con số = một hàm — mọi chỗ hiện
| Số | Hàm | Chỗ hiện |
|---|---|---|
| đã học / tổng | `congTuEm` (`total − unfinished`) | thanh + nút + chữ của thẻ bộ (Trang chủ) · đầu chi tiết bộ · tiêu đề bộ, ô "Từ nhớ tốt", dòng "hiện X/Y từ đã học" (Tiến độ) · "Còn N từ trong bộ được giao" (nút Trang chủ, màn kết quả) · gợi ý bộ tiếp theo |
| đang học | `congTuEm.learned` (không gồm chờ duyệt) | chữ của thẻ bộ · ô "Từ nhớ tốt" |
| từ tính cho ngưỡng chuỗi 15/20 | `demTuDangHoc` / `soTuDangHoc` (CÓ chờ duyệt, luật cũ) | khối Hôm nay · chip · biểu đồ — không hiện thành số "đang học" |
| nhớ tốt | `congTuEm.mastered` (≥ 75%, không cộng thẻ) | thẻ bộ · chi tiết bộ · Tiến độ (ô, thư mục, bộ, chip lọc) |
| còn yếu | `laConYeu` (đang học, không chờ duyệt, dưới 50%) → `congTuEm.weak` | Tiến độ: ô, thư mục, bộ, chip lọc, chấm màu · ô "Từ còn yếu" của danh sách mục ôn |
| chờ duyệt | `congTuEm.pending` | thẻ bộ (chữ của thanh) · chi tiết bộ · Tiến độ (ô, bộ) · nhãn trên dòng từ |
| quá hạn (từ) | `congTuEm.overdue` / `soMax` | thẻ bộ · Tiến độ (thư mục, bộ) — xem "chưa chắc" 2 |
| trễ hạn (bộ) | `nhanHanHtml` | thẻ bộ · chi tiết bộ · Tiến độ · dòng từ chưa học |
| còn phải ôn | `tuConLai` → `demConLai` → `demConLaiBatBuoc` | nút Trang chủ, nút Ôn tập, ô Cần ôn · nhãn "ôn hôm nay" / "đã ôn hôm nay" từng từ (bộ, danh sách mục) · "cần ôn" + chip lọc (Tiến độ) |

## Luật đã áp
Chỉ các dòng B1, B3, B6–B11, B14 + ý 7–9. Không đổi: hạn, mức nhớ, bậc, mốc 10 câu / 20 từ, cách đếm chuỗi.

## Điều chưa chắc — điều phối xem
1. **Hạn nộp với từ chờ duyệt.** `isWordDoneForDeadline` vẫn coi từ xin nghỉ là chưa xong (luật cũ, ngoài bảng nên giữ). Hệ quả: em học đủ 20/20 rồi xin nghỉ 1 từ của bộ trễ hạn → trang em không còn ghi "Trễ hạn", trang thầy vẫn tính em còn thiếu 1 từ, và từ đó vào Ôn hôm nay mỗi ngày tới khi duyệt. Vì thế xin nghỉ một từ ĐÃ HỌC của bộ trễ hạn làm bài hôm nay tăng 1 từ, rút thì giảm lại (người dùng thử thấy 3 → 2). **Chờ thầy.** Nếu thầy chọn "đã học thì xin nghỉ không bị kéo vào": thay `isWordDoneForDeadline` bằng `laTuDaHoc` ở 3 chỗ trong engine3.js (hai chỗ ở `loadReviewBundle`, `noBo` trong `chiaTuTheoTran`) và ở bảng Tồn đọng của trang thầy (`dongEpNo` trong admin.html).
2. **"Từ quá hạn" ở thẻ bộ và ở Tiến độ có thể khác nhau** khi em giữ chuỗi: Tiến độ trừ phần "chờ tới lượt" (luật G2, 10/12), thẻ bộ thì đếm đủ để bằng mục "Quá hạn N ngày" (D1a). Giữ cả hai luật.
3. B11 chỉ gặp khi máy không phát được tiếng (nút "xem từ bằng chữ" chỉ hiện lúc đó) — máy em hỏng tiếng thì dạng nghe luôn tính chưa nhớ.
4. Thư mục ở Tiến độ ghi "0/25 nhớ tốt" còn ô trên "0/30": thư mục chỉ cộng các bộ đang liệt kê, bộ chưa học từ nào không có trong danh sách.
5. Chưa thử trên điện thoại thật. Kho: bộ phép thử chạy ở v26; khối D2 trình duyệt chạy thêm ở v27 (đổi tạm RPC_VER của web giả) cũng 24/24 (lần đó chưa có V1–V9).

## Phép cũ đã đổi vì luật đổi
kiem-thu.js: thẻ bộ (đang học ≠ đã học; chữ đếm; V23) · `restoreWordProgress` gộp vào `restoreWord`. kiem-thu-2.js: chữ 🧊. kiem-thu-3.js: ô Từ nhớ tốt, nhãn hạn ở Tiến độ, tiêu đề bộ, khối Hôm nay còn 5 từ sai. kich-ban-ngay.js: kho tính từ chờ duyệt là đã học + so Tiến độ với thẻ bộ mỗi ngày.
`kiem-thu-d1-e.js` tách `dungCu` / `gomPhep` / `chayRieng` để khối D2 dùng chung (phép thử giữ nguyên).

## Kiểm
`node kiem-thu/kiem-thu-d2-e.js ["A19|B1"]` (~20 giây) · `node kiem-thu/kich-ban-chay-tay.js xinNghiRut hubQuaDem` · `npm test` · `npm run test:mobile:goi`.
Kết quả lần cuối, sau V1–V9 (mã thoát 0 cả năm): logic 1316 · SQL 185 · trình duyệt 436 · sao lưu 15 · bản gói 436, 0 lỗi. Phép D2 trang em: 35 trình duyệt + 2 kịch bản nhiều ngày. Ảnh 390 sáng + tối đã xem, không lưu trong repo.
