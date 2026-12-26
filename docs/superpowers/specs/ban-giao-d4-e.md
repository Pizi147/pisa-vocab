# Bàn giao D4-E — trang em, đợt 4 "bố cục" (NB2, NB3, NB6)
Nhánh `claude/d4-e` (từ `claude/compassionate-rubin-t1n5qm`, 4a49914). Kế hoạch: docs/superpowers/plans/2026-12-26-dot-4-bo-cuc.md.
Thầy duyệt mockup 26/12 ("Duyệt cả 5 màn"). **M5 xong**: code + phép thử + bản gói. Không PR, không tăng CACHE, không SQL, không sửa admin.html.

## Xem mockup
- `thiet-ke/2026-12-26-dot-4/nb2-lam-bai.html` · `nb3-ket-qua.html` · `nb6-chi-tiet-bo.html` (khung chung: `khung-e.js`, `khung-e.css`). CSS thật của web; phần đề xuất nằm trong thẻ `<style>` của từng tệp, dưới `html.sau`.
- Chụp ảnh (~15 giây, 38 ảnh, mỗi ảnh một cặp TRƯỚC | SAU, không commit):
  `npm --prefix kiem-thu ci && node thiet-ke/2026-12-26-dot-4/chup-e.js <thư mục ngoài repo> [nb2|nb3|nb6]`
  Tên ảnh `<nb>-<cảnh>-<sang|toi>.png`. Script cũng đo tràn ngang, vùng chạm < 44px, đáp án bị vùng dưới che, phông Lexend: 0 lỗi.
- Gửi thầy trước (sáng): `nb2-thuong`, `nb2-sai`, `nb2-dai`, `nb3-chon-nghia`, `nb3-dien-tu`, `nb6-dai`, `nb6-mo`, `nb6-chon-dang`; tối: `nb2-sai`, `nb3-bo-qua`, `nb6-chon-the`.

## Mỗi màn đổi gì
| Mã | Đổi | Số đo |
|---|---|---|
| NB2 | Thẻ đề nở ra lấp chỗ trống, 4 đáp án xuống sát vùng dưới. Khung "Chưa đúng": chữ và nút Tiếp một hàng. Máy cao ≥ 760px chừa sẵn chỗ cho dòng nghĩa và khung sai. Chưa trả lời thì vùng "Bỏ qua" không dính đáy. Chữ đáp án đứng giữa ô số (GD N7) | Máy 844: đáp án từ y 239–499 xuống 392–704, chọn sai vẫn 392–704. Máy 640, đáp án 3 dòng: đủ đề + 4 đáp án + Bỏ qua, không cuộn |
| NB3 | Cả 9 dạng: còn từ sai / bỏ qua thì nút đậm "Làm lại 2 từ sai, 1 từ bỏ qua" (cùng chữ `chuTuLamLai` của Ôn tập). 7 dạng không giới hạn: "Làm lượt mới" xuống nút thứ hai. 2 dạng Điền từ: chỉ đổi tên "Làm lượt tiếp", dòng phụ "Còn N lượt hôm nay" | N = 0, hết 3 lượt: như đang có. Câu xem chữ không cộng vào N. Vẫn tối đa 3 nút |
| NB6 | Tên bộ 1,55rem, tối đa 2 dòng, bị cắt thì có nút ⌄ xem cả tên. Màn chọn dạng / chọn thẻ: bỏ đường dẫn, nút ‹ mang tên bộ một dòng, bấm cả hàng là về bộ | Máy 360: tên dài từ 4 dòng còn 2, hai nút lớn lên 58px |

## Vì sao một phương án
- NB2: đẩy đáp án xuống mà để trống ở giữa thì đề và đáp án xa nhau; cho thẻ đề nở ra thì hết khoảng trống và giống thẻ flashcard em đã quen. "Bỏ qua" cách đáp án 4 một quãng vì bấm nhầm là bị tính chưa nhớ.
- NB6: cắt 2 dòng thì mất đuôi "Phần 1 / Phần 2", nên phải có ⌄. Bỏ hẳn tên bộ ở màn chọn dạng thì em không biết đang ở bộ nào, nên để tên ngay cạnh ‹.

## Cần nói thật với thầy
1. NB2, máy thấp (< 760px, gồm cả mở bằng trình duyệt có thanh địa chỉ): chọn sai thì đáp án còn nhích lên. Đáp án dài 3 dòng ở máy 640 thì màn tự cuộn, đề khuất lên trên.
2. NB2, lúc mất mạng: khung "Chưa lưu được" cao hơn chỗ chừa nên đáp án nhích lên 57px.
3. NB6: tên ở nút ‹ và nút ⌄ là phần em thêm so với lời khuyên.

## Tham chiếu (lấy cấu trúc, giữ màu và phông của mình)
- ui-ux-pro-max (`--domain ux`): cách nhau ≥ 8px giữa các vùng chạm; chữ dài cắt 2 dòng **kèm cách mở ra**; đường dẫn chỉ hợp web từ 3 tầng trở lên.
- 21st.dev: [Questionnaire](https://21st.dev/@aadixc0de/components/questionnaire) và [Multi-Select Questionnaire](https://21st.dev/@sean0205/components/c-questionnaire-2): đáp án là hàng cả chiều ngang, Bỏ qua / Tiếp ở hàng riêng dưới cùng. [Go back](https://21st.dev/@originui/components/button): mũi tên kèm chữ nói về đâu. Tìm "quiz result retry" không có mẫu hợp; NB3 theo màn kết quả Ôn tập của web.
- Vùng ngón cái: [Smashing Magazine](https://www.smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users). Khung phản hồi đừng che đáp án: [screensdesign](https://screensdesign.com/articles/mobile-quiz-wrong-answer-feedback-ux/). Hai bài này mới đọc qua tóm tắt tìm kiếm. Không tìm được nguồn nói Duolingo / Quizlet đặt đáp án ở đâu.

## M5 — đã code
| Mã | Ở đâu |
|---|---|
| NB2 | `style.css` khối "Đợt 4 E" cuối tệp. `hienPhanHoi`: khung sai / khung lưu hụt che đáp án thì cuộn vừa đủ (câu đúng thì không). `renderQuestion`: câu mới về đầu màn |
| NB3 | `_renderDoneThat` (nút, số), `chuSaiBoQua` dùng chung với Ôn tập, `moBaiTap` / `startMode` nhận thêm `chiTu` |
| NB6 | `.ten-bo` + `doTenBo` (gập 2 dòng, ⌄); `.nut-ve.co-ten` ở hai màn chọn; điện thoại ẩn `#crumb` bằng CSS, máy tính giữ |

### Đổi trong engine3.js (dùng chung — điều phối / T cần biết)
- `startExerciseSession(…, anhMucOn, chiTu = null)`: tham số thứ 5, mảng mã từ, chỉ cho dạng không giới hạn lượt. Lời gọi cũ chạy y như trước.
- `sessionResults` trả thêm `tu: { mã từ: "wrong" | "skipped" }`.
- `sessionWrongWords(…, ids = null)`: có `ids` thì không đọc lại lượt trả lời. Bài ôn không truyền, giữ luật cũ.

### Khác mockup / điều chưa chắc
1. Nối từ, dưới 4 từ sai: không đủ cặp để nối nên web mượn thêm từ trong bộ cho đủ 4 (từ em đã học trước). Từ mượn chỉ để đủ cặp, không chấm, không ghi gì (R2); dòng phụ của nút ghi "Kèm vài từ khác cho đủ cặp nối". Mockup chưa có ca này, thầy chưa xem chữ này.
2. Bài tập: từ nhiều nghĩa sai một nghĩa, đúng nghĩa kia nay tính là chưa đúng (nút và "Đọc lại" cùng số). Bài ôn vẫn theo kết quả cuối của từ, là luật học nên không đổi.
3. Lượt làm lại tính là một lượt mới của dạng ("Xong lượt 2!"). Lịch ôn vẫn chỉ đổi ở lần làm đầu trong ngày: từ mới bị Bỏ qua thì lần làm lại mới là lần đầu, theo luật cũ.
4. Chưa thử điện thoại thật.

### Sửa sau /code-review (R1, R2 — đã gộp nền 3cd6d5d, CACHE v203)
- **R1** Từ sai có hai nghĩa: trước đây nghĩa thứ hai rơi khỏi bài và web báo nhầm "chưa có câu mới … nhắn thầy/cô". Nay `buildMatchingItems(pool, mode, muon)` có nhánh `xepLamLai`: mỗi nghĩa có chỗ trong một nhóm, chia đều rồi mới mượn. Lượt làm lại không báo thiếu câu. Không truyền `muon` thì xếp như cũ.
- **R2** Từ mượn trước đây bị chấm như câu thật (đổi bậc, lịch, số từ mới). Nay dòng mượn trong câu là `{ word_id: null, muon: <mã từ> }`; `finishMatching` và `submitMatchingGroup` bỏ qua. Kho không đòi lượt trả lời cho dòng không có mã từ (`phien_con_thieu`, V15/V16) nên buổi vẫn đóng; KT13 của kiem-thu-sql-v15.sql có thêm dòng mượn để canh. Không cần SQL mới.
- **R4** Dòng phụ của nút: `noiPhaiMuon` dựng thử đúng câu sẽ hỏi (`cauNoiLamLai`, dùng chung với `startExerciseSession`). Có mượn từ → "Kèm vài từ khác cho đủ cặp nối", không mượn → "Chỉ hỏi lại từ chưa đúng". Tải lại trang giữa bài thì đọc thêm gói bộ; đọc hụt thì đoán theo số từ (< 4).
- **R5** (lỗi có sẵn) Nối từ lượt thường, bộ 6 / 11 / 16 từ rơi một từ và báo nhầm thiếu câu. `buildMatchingItems` nay chia đều: 6 → 3+3, 11 → 4+4+3, tối đa 5 cặp, tối thiểu 2; hai nghĩa một từ, hai từ trùng nghĩa vẫn không chung nhóm. Bộ 7 từ trước 5+2 nay 4+3. Vẫn báo khi không cách nào ghép được (vd ba từ cùng nghĩa mà bộ chỉ có ba từ ấy). Không đổi cách chấm / ghi lượt.

### Sửa sau người dùng thử v203 (gộp nền 04dfbc0)
| Mã | Nay |
|---|---|
| U1 | Màn chọn dạng: nhãn ghi số lượt ĐÃ làm hôm nay ("đã làm 1/3 lượt hôm nay", dạng không giới hạn "đã làm 4 lượt hôm nay"). Chưa làm lượt nào, hoặc dạng không có bài thì không ghi. Đủ 3 lượt: "hết lượt hôm nay" như cũ |
| U2 | Trong bài và flashcard, lời báo lên đỉnh màn, không đè đề / đáp án (đo ở 360×640), không phải màu lỗi: "Lượt này không có 2 từ (arid, adapt) vì chưa có câu mới. Em nhắn thầy/cô thêm câu, hoặc thử dạng khác" |
| U3 | Nút Tiếp không nhận ngón tay / chuột trong 500ms đầu, không đổi hình; phím Enter ăn ngay. Áp cho cả dạng gõ |
| U4 | "Tự chuyển sau 5 giây — chạm màn hình để dừng". `laMayCham()` dùng chung với flashcard: có máy Android khai là có chuột nên trước đây ghi "bấm chuột". Ở 360px giữ một dòng |
| U5 | "Bỏ qua (tính là chưa nhớ)", "Hủy lượt này" 16px; cách "Làm tiếp" ≥ 8px |
| U6 | "bộ khác thư mục" là mô tả bộ trong DỮ LIỆU GIẢ (`kiem-thu.js`), không phải chữ của web. Đổi dữ liệu giả thành "Từ vựng TOEIC cơ bản" |
| U7 | Không phải lỗi, không sửa: dấu "đã hỏi hôm nay" nằm trong localStorage theo em. Phép `D3 B4` canh tải lại, tab thứ hai, đổi dạng, sang ngày; vẫn xanh. Trình duyệt mới hoặc web giả mở ở cổng khác thì không có dấu nên hỏi lại. Chờ 3 giây ở lần đầu là đúng B4 thầy duyệt |
| U8 | ⌄ cùng dáng nút ‹ (tròn, viền, 46px); "tự gõ" không bẻ giữa |

- **U2 khác lời điều phối:** không ghi "câu hỏi này dùng lại câu cũ" vì không đúng. Từ trong lời báo là từ KHÔNG được hỏi ở lượt này (`outOfQ`), web không dùng lại câu cũ; chúng chỉ còn xuất hiện làm phương án của câu khác.
- **Hạn chế nhỏ của U1:** chưa làm lượt nào thì em chưa thấy "tối đa 3 lượt" ở màn chọn dạng; vào bài mới thấy "lượt 1/3".

### Sửa sau /code-review lần hai (U9, U10 — gộp nền 42a55d5)
- **U9** Dạng đã làm hôm nay luôn ghi số lượt, kể cả khi kho vừa hết câu mới (bỏ `coBai`).
- **U10** Từ thiếu câu không còn là lời báo nổi: là một dòng nằm trong màn (`#bai-bao`, `baoDauBai`), dưới đầu bài, ở lại suốt câu đầu rồi mất. Tối đa 2 dòng, kê ≤ 2 từ rồi "+N từ"; chữ còn dài thì kê bớt. Chữ nay: "Chưa có câu mới cho arid, adapt +10 từ. Em nhắn thầy/cô thêm câu, hoặc thử dạng khác" (thay chữ ở U2 bên trên).
- Các lời báo nổi khác trong bài / flashcard nằm ngay dưới hàng ✕ + thanh tiến độ: `toast()` trong **common.js (dùng chung)** đo chỗ và ghi biến `--tren`; chỉ CSS `.dang-lam-bai` dùng, trang thầy không đổi. Có thể đè dòng tên dạng bài trong vài giây.

### Phép cũ đã đổi
kiem-thu-d3-e.js `D3 A12`: đọc ở dòng `#bai-bao`, "a, b, c…" → "a, b +2 từ". kiem-thu.js: hai phép soi mã `startMode(mode)` → `startMode(mode, chiTu)`; số giả của "màn kết thúc" thêm `tu`. chup-man-hinh.js: màn `xong-bai` thêm `tu`.

## Kiểm (26/12, mọi lệnh mã thoát 0)
- `node kiem-thu/kiem-thu-d4-e.js ["NB2|NB6|D4 R|D4 U"]`: 25 phép. U1–U5, U8 đỏ trên 04dfbc0; U9 đỏ trên 42a55d5; U2 (bản mới), U10 lúc đỏ là vì chưa có `#bai-bao`. NB: 10/11 đỏ trên bản cũ (phép "dạng gõ giữ nguyên" chỉ để canh). Ba phép R1 / R2 đều đỏ trên engine của 3cd6d5d (làm lại 6 từ: rơi mất 1 từ). R4, R5 đỏ trên 84c6c46.
- Sau khi sửa U9, U10 chạy lại: logic 1325/1325 · trình duyệt 554/554 · `test:mobile:goi` 554/554, mã thoát 0 (SQL, sao lưu không chạy lại). Bộ sao lưu chạy ở lượt trước (0 lỗi), không đụng tới.
- Ảnh đã xem: làm bài, mất mạng, kết quả, chi tiết bộ, chọn dạng, chọn thẻ ở 360 / 390 / 1366, sáng và tối (mỗi màn không đủ mọi tổ hợp). `DO=1` không báo tràn ngang, vùng chạm nhỏ, chữ mờ.
