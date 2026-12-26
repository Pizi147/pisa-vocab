# Bàn giao D4-E — trang em, đợt 4 "bố cục" (NB2, NB3, NB6)
Nhánh `claude/d4-e` (từ `claude/compassionate-rubin-t1n5qm`, 4a49914). Kế hoạch: docs/superpowers/plans/2026-12-26-dot-4-bo-cuc.md.
Xong M1–M3 (tham chiếu + mockup). **DỪNG chờ thầy duyệt**, chưa code. Không sửa vocab-app/, không PR, không tăng CACHE.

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

## Còn lại — M5, sau khi thầy duyệt
- NB2: chép khối CSS (bỏ `html.sau`) vào style.css; JS chỉ thêm đoạn cuộn khi sai (`cuonDu`). Sửa style.css thì chạy `node kiem-thu/tach-css-dang-nhap.js`.
- NB3: `startExerciseSession` (engine3.js, dùng chung → **nhắn điều phối**) cần nhận "chỉ các từ này" cho 7 dạng không giới hạn; hiện chỉ dạng `limited` lọc từ sai. Kiểm: lượt làm lại không đổi lịch ôn.
- NB3, đếm N: `sessionWrongWords` lấy kết quả CUỐI của mỗi từ. Từ nhiều nghĩa sai nghĩa 1, đúng nghĩa 2 thì không có trong danh sách dù ô "sai" ghi 1. N và "Đọc lại N từ" phải cùng một danh sách; cần phép thử cho ca này.
- NB6: `setCrumb` bỏ phần fcmodes / modes trên điện thoại (máy tính giữ); nút ⌄ ẩn từ 768px, `aria-expanded`, đo lại khi xoay máy.
- Phép thử `D4 NB2/NB3/NB6:` đỏ → xanh, máy kiểm đủ bộ. Chưa thử trên điện thoại thật.
