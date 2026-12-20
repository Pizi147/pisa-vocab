# Rà soát 20/12 — R2 logic + số liệu trang thầy

Phạm vi: Tổng quan, Em cần nhắc, Việc cần làm, Các lớp, Tiến độ (trường · lớp · một em · theo bộ), Lớp & HS, giao bộ / hạn, duyệt "đã thuộc", chuông, báo cáo tuần, In.
Phép thử: khối "RÀ SOÁT 20/12 logic-thay" cuối `kiem-thu/kiem-thu.js` (#1–#8, đều ĐỎ trước khi sửa).

## Đã sửa ngay (8)

| # | Chuyện của thầy (trước) | Sau |
|---|---|---|
| 1 | Bấm ô "Em đã học hôm nay" → danh sách ghi "im ắng 8 ngày" cho em chỉ vắng 2 ngày phải học (đếm cả ngày rảnh). Tiến độ cùng em ghi "im ắng 2 ngày". | Danh sách dùng chung chữ với Tiến độ: im ắng trừ ngày rảnh. |
| 2 | Chuông "N em từ 5 ngày chưa vào học" đếm cả ngày rảnh → gọi tên em mà "Em cần chú ý" không gọi. | Chuông trừ ngày rảnh như mọi màn; chữ "im ắng từ 5 ngày trở lên (trừ ngày rảnh)". Không thêm lượt mạng (đệm chung). |
| 3 | Em đã KHOÁ tài khoản vẫn bị cộng vào số của lớp ở Tiến độ (dòng lớp, ô số, biểu đồ, "im ắng", "quá hạn/em") và Lớp & HS (tử số "quá hạn/em" gồm em khoá, mẫu số không) → lớp 1 em khoá nợ 10 từ ghi "10 từ quá hạn/em". Tổng quan thì không tính. | Mọi số của lớp chỉ tính em đang học, giống Tổng quan và báo cáo tuần. Dòng lớp ghi thêm "· N đã khoá". Danh sách em vẫn hiện em khoá (mờ). |
| 4 | Tiến độ theo bộ: "x từ đã có người học", "N em đang học" đếm cả từ máy tự đẩy khi bộ trễ hạn (em chưa trả lời câu nào) → bộ chưa ai học trông như "đã học hết", mức nhớ TB bị kéo xuống. | Chỉ đếm từ em thật sự đã học (đang học + đã thuộc), cùng thước `nhomTuChoGiaoVien`. |
| 5 | Dòng lớp ở Tiến độ hiện "trung bình NaN/6 từ đã thuộc" trong lúc số đã thuộc chưa tính xong. | Hiện "…" như các ô khác. |
| 6 | Giao bộ hoặc dời hạn sang ngày đã qua (chọn nhầm lịch) → bộ quá hạn ngay, mọi từ em chưa học bị ép thành "nợ" lúc em mở web. Ở Chi tiết bộ không có chỗ đổi hạn (phải bỏ gán rồi giao lại). | Chặn ngày đã qua (ô ngày có `min`, báo chữ rõ). Dòng giao bộ có nút "đổi hạn" / "đặt hạn". |
| 7 | Hộp xoá lớp chỉ nói "không em nào bị xoá" — nhưng kho xoá luôn mọi bộ đã giao cho lớp, các em mất bộ mà thầy không biết. | Hộp nói trước: bộ giao cho lớp bị bỏ gán, tiến độ từng em vẫn giữ. |
| 8 | Tick "đã xong" ở Chi tiết bộ KHÔNG ép bậc 1 từ em chưa học (nút "Đánh dấu đã xong" ở Việc cần làm thì có) → từ em chưa học lặng lẽ rơi khỏi lịch ôn — đúng lỗ hổng PG đã chốt phải chặn. | Cùng một luật cả hai chỗ (`epBac1TruocKhiXong`). |
| — | Báo cáo tuần ghi "(có ít nhất một ngày làm đủ 10 câu)" trong khi luật có học có ba đường. | "(… đủ 10 câu hoặc xong hết phần ôn)". |

## Đề xuất (chưa làm)

| # | Mức | Chuyện của em/thầy (trước) | Đề xuất (sau) | Công sức | Cần PG quyết? |
|---|---|---|---|---|---|
| D1 | Vừa | Bộ trễ hạn mà em CHƯA mở web: từ chưa có dòng lịch ôn nên ô "Từ quá hạn" ở Tổng quan ghi 0 "không ai bị dồn bài", trong khi Việc cần làm ghi "em còn 8 từ chưa học". Hai chỗ cùng màn nói hai chuyện. | Ô "Từ quá hạn" thêm dòng phụ "· N từ của bộ trễ hạn em chưa mở" (số đã có trong chuông, không thêm lượt mạng). | Nhỏ | Có — đổi số thầy xem |
| D2 | Vừa | "Em cần chú ý" kêu khi quá hạn ≥ 3 ngày; "Em cần nhắc hôm nay" kêu khi bỏ quên ≥ 1 từ. Em trễ 1–2 ngày nằm ở danh sách này mà không ở danh sách kia. | Chọn MỘT ngưỡng cho cả hai, hoặc ghi ngưỡng ngay trên tiêu đề. | Nhỏ | Có |
| D3 | Vừa | Xoá học sinh = mất vĩnh viễn toàn bộ tiến độ; hộp xoá không gợi ý cách an toàn hơn. | Hộp xoá thêm nút "Khoá tài khoản thay vì xoá" (giữ tiến độ, em không đăng nhập được). | Nhỏ | Không |
| D4 | Vừa | "Sửa thông tin học sinh" → ô mật khẩu mới không kiểm ≥ 4 ký tự như "Đặt lại mật khẩu". | Dùng cùng luật. (Thuộc phần mật khẩu — R2 không tự sửa.) | Rất nhỏ | Có |
| D5 | Nhẹ | Bấm ô "Em đã học hôm nay" chỉ ra em 0 câu; em làm 1–9 câu (chưa tính là học) không có trong danh sách nào. | Thêm nhóm "mới vào làm vài câu" vào cùng danh sách. | Nhỏ | Không |
| D6 | Nhẹ | Đổi lớp cho em (Sửa thông tin) không nói: bộ giao theo lớp cũ biến khỏi trang em, bộ của lớp mới hiện ngay. | Ghi một dòng dưới ô Lớp khi thầy đổi lớp. | Rất nhỏ | Không |
| D7 | Nhẹ | Tiến độ theo bộ ghi "N lượt đến hạn", "N lượt đã thuộc" — "lượt" ở đây là số (em × từ), dễ hiểu nhầm là lượt làm bài. | Đổi chữ: "N từ·em đến hạn" hoặc tách theo em. | Rất nhỏ | Không |

Tổng đề xuất: Nặng 0 · Vừa 4 · Nhẹ 3.

## Đã kiểm, khớp (không đổi)
- Tổng quan đường V25 và đường lui (`tomTatTongQuanJs`) cùng một hàm, kiem-thu-sql so từng ô.
- "Đến hạn" (`denHanRoi`), "quá hạn" = bỏ quên thật (`demQuaHanThat`), "đã thuộc" = bậc 5, "có học" = `laNgayCoHoc`, im ắng = `soNgayImAng` — Tổng quan · Tiến độ · Lớp & HS · báo cáo tuần · In dùng chung.
- Ca biên: lớp rỗng (thẻ lớp 0/0, "—"), em chưa học buổi nào (đứng đầu Em cần nhắc), bộ hết hạn (ép bậc 1 trước khi xong).
