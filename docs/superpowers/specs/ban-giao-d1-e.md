# Bàn giao D1-E — trang em, đợt 1 sau rà soát 25/12
Nhánh `claude/d1-e` (từ `claude/compassionate-rubin-t1n5qm`). Không PR, không tăng CACHE. Kế hoạch: docs/superpowers/plans/2026-12-25-dot-1-sua-loi.md (E1–E7).
Tệp đổi: `vocab-app/hoc-sinh.html`, `vocab-app/js/engine3.js` (2 chỗ nhỏ), `vocab-app/css/style.css` (2 dòng), bản gói, phép thử. KHÔNG đụng admin.html, sql/, js/config.js. Không đổi luật học.

## Đã xong — 17 mục (đỏ trên mã cũ → xanh)
| Mục | Nay |
|---|---|
| A1 | Bấm tab lúc trang đang tải: vẫn ghi ngày rảnh, em mới vẫn thấy hướng dẫn |
| A2 | Tái hiện được cả hai cảnh (xong bài tập · buổi vắt qua 0 giờ). Đọc hụt trước khi ghi dấu → băng + Thử lại, câu chữ riêng (chưa biết đủ hay chưa thì không nói "đứt chuỗi") |
| A3 | ✕ khi câu chưa lưu: "Câu vừa rồi chưa lưu được — máy giữ lại, có mạng web tự gửi"; vào lại không phải làm lại |
| A4 | Màn kết quả ghi "Đang tính chuỗi ngày…" tới khi có số thật; Trang chủ ghi "Đang tải số mới…" thay cho 0/4 |
| A5 | Màn "Không còn bài" nói đúng lý do (engine trả `lyDo`), đầu đề là dạng đang mở, không khuyên chính dạng đó |
| A6 | ✕ / Back ở mọi màn báo trước bài về đúng nơi đã vào; chưa làm câu nào thì không khoe đã lưu |
| A7 | Danh sách từ + flashcard của mục ôn: có chữ + Thử lại |
| A8 | Luôn một thanh báo, của màn đang đứng; Trang chủ tải hụt muộn không kéo em về |
| A9 | Câu cuối bấm Tiếp là đổi màn ngay ("Đang tính kết quả…"), hết cảnh đứng ở 0s |
| A10 | Đã có dấu ngày thì lượt phụ hụt không báo động |
| A11 | Máy tính: bấm tab giữa bài / thẻ → mở đúng tab đó |
| A18 | Đọc hụt thì không ghi mò; lời báo nói mất mạng, kho từ chối thì không đổ cho mạng |
| A20 | ⚡ đọc gói rồi mới nói; hết chỗ thì hỏi + nói xếp hàng; dòng từ và ô "Cần ôn" đổi ngay; từ đã trong bài hôm nay không mời ⚡ |
| A23 · B13 | Chạm tên từ luôn mở bộ lọc sẵn từ; đang ở mục ôn nào thì nói tên mục; mất mạng thì báo + Thử lại |
| A24 | ← về Tiến độ, bộ đang mở vẫn mở, đúng chỗ; tìm ra từ thì bộ mở ra (≤ 100 từ khớp) |
| A73e | Chạm ra ngoài menu hình người chỉ đóng menu |
| B5 | Xem dưới |

## B5 — giữ câu (đọc kỹ khi soát)
- `giuCau` ghi vào localStorage `vocab_cau_cho_<mã em>` TRƯỚC khi gửi; `boCau` xoá khi kho nhận. `guiCauCho` gửi ngầm ở đầu mỗi màn (`guiTruoc`) + sự kiện `online`; không hẹn giờ, không dò mạng. `veBaiVuaMo` trả lời lại đúng ô em đã chọn khi em vào lại buổi đó.
- Không trùng: đi đúng `submitAnswer` / `submitMatchingGroup`, cùng buổi + cùng ô → cùng biên nhận. Buổi đã qua ô đó thì bỏ.
- Chỉ gửi trong ngày (buổi hôm qua: tới 3 giờ sáng). Kho đóng dấu giờ lúc nhận nên gửi muộn sẽ chiếm "lượt đầu" của hôm nay. Quá ngày thì bỏ; bài tập còn dở thì em gặp lại câu đó.
- Gửi xong câu cuối buổi ôn thì vá luôn dấu ngày.

### Sửa sau soát mã của điều phối (R1–R3, đã gộp bản có D1-T)
- **R1** mỗi màn từng đợi lượt gửi tới cùng (mạng treo: 9–15 giây khung xám). Nay `guiTruoc` đợi tối đa 1,5 giây tính từ lúc bắt đầu gửi; gửi xong muộn thì Trang chủ / Ôn tập / Tiến độ / Chọn dạng bài tự vẽ lại. Trang bộ từ không tự vẽ lại (giữ ô tìm + chỗ cuộn), mở lại là có số mới.
- **R2** khoá trả lời (`answering`) nay thuộc về từng buổi: `moManBai` mở khoá cũ, `nhaKhoa` + các hẹn giờ của buổi cũ không đụng khoá buổi mới. `veBaiVuaMo` đọc bản chụp `_cauLucMo` lấy lúc bắt đầu mở bài, nên lượt cũ tới kho đúng lúc đó câu cũng không hiện như mới.
- **R3** kho từ chối thật → bỏ câu, băng báo một lần, vào bài gặp lại câu. Kèm sửa `laLoiMang` (engine3.js): "statement timeout" (57014) mất mã khi bị gói lại nên từng bị coi là rớt mạng.

### Sửa sau người dùng thử vai em (V1–V4)
- **V1** khung "Chưa lưu được câu này" hiện THÊM dưới câu (`hienPhanHoi(…, them)`): ô gõ, chữ em gõ, màu ở lại; câu gõ có thêm dòng "Em gõ đúng rồi" / "Chưa đúng — đáp án: …". Câu chọn và câu nối vốn đã giữ đáp án tô sẵn, chỉ cất mẹo phím.
- **V2** đầu đề "Chưa có bài cho dạng này" khi bộ chưa có câu / từ đồng nghĩa / nghĩa; làm hết thật mới ghi "Không còn bài".
- **V3** nhãn trong bộ ghi đúng tên mục đang chứa từ ("Quá hạn 2 ngày" / "Quá hạn 1 ngày" / "ôn hôm nay"), cùng lời với lời báo. Từ vừa ôn xong thì không nói "đang ở mục". Còn lại cho đợt 2: từ như "arid" trễ 1 ngày mà luật xếp vào mục Ôn tập hôm nay — cả nhãn lẫn lời báo nay đều nói "hôm nay", nhưng mốc "lẽ ra ôn …" vẫn là hôm qua.
- **V4 không tái hiện**: `<summary>` của nút hình người đã có aria-label "Tài khoản" từ trước, cây trợ năng của Chromium đọc ra đúng tên. Agent không thấy có thể vì vai của `<summary>` là "DisclosureTriangle", không phải "button". Soát 11 màn trang em: không nút / ô nào thiếu tên; giữ lại phép thử làm hàng rào (bỏ nhãn là đỏ).

## Không tái hiện
- **A22**: chạy 4 kiểu làm bài (đúng hết · sai vài từ · bỏ qua · sai hết 3 lượt). Ôn xong thật thì nút đổi, Bài tập không bị chặn. "đã làm 3/3 từ" đi cùng "Ôn tập hôm nay — 2 từ" chỉ có khi em còn từ SAI phải làm lại — đúng luật mục hôm nay (tối đa 3 lượt). Em-4 dùng phím bấm bừa nên còn 4 từ sai. Số đúng, chữ dễ hiểu nhầm → gợi ý đợt 2: "đã làm 5/5 từ · còn 4 từ sai cần làm lại".

## Phép cũ đã đổi vì luật / hàm đổi
kiem-thu.js: "vào ôn từ trang Tiến độ…" → "chỉ mở bộ, không vào bài ôn" (B13) · bỏ hai vế `data-mo-tu-on` · nút ← là `veTuBo()` · ba phép ghi dấu đặt `_coDauNgay = null` trước (A10) · hai phép ⚡ gắn `_ngay` cho gói tự dựng · phép xin nghỉ bỏ qua lời báo của lượt cố ý ghi sai (A18).

## Chưa chắc / để lại
- Chưa thử trên điện thoại thật: sự kiện `online`, localStorage ở chế độ duyệt riêng tư (máy chặn thì web nói "vào lại em làm lại câu đó", không hứa giữ).
- Khoảng 0h–3h của B5 chỉ dùng lại luật `choLamTiepHomQua`, chưa có phép thử chạy đúng giờ đó.
- Khoảng ngày 7 / 14 / 30 ở Tiến độ vẫn về 7 khi quay lại (em-4 nhắc, không nằm trong E5).

## Kiểm
`node kiem-thu/kiem-thu-d1-e.js ["A3|B5"]` (khối D1, ~50 giây; đã nối vào bộ trình duyệt) · `npm test` · `npm run test:mobile:goi`.
Ảnh: `CHI="mang-loi-,d1-" MAY=m390,d1366 node kiem-thu/chup-man-hinh.js <thư mục tạm>`.
