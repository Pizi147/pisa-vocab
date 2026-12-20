# Đề xuất gộp — rà soát toàn diện 20/12

Đã merge PR #115: 5 nhóm sửa xong ~40 lỗi nhỏ, không có SQL mới. Bảng dưới là phần **chưa làm**.
Nguồn: `2026-12-20-{logic-em,logic-thay,du-lieu-do-ben,ui-phia-em,ui-trang-thay}.md` (mã E·T·D·UE·UT = số trong báo cáo đó).

## A. Em khuyên làm luôn — không đổi luật, không cần thầy quyết

| # | Chuyện xảy ra | Sửa | Mã |
|---|---|---|---|
| A1 | Mỗi câu em bấm phải chờ 2 vòng mạng (4G yếu ~0,5–1 giây) | Đọc sẵn lúc hiện câu → còn 1 vòng | D1 |
| A2 | Em để trang mở qua đêm: chuỗi, khối Hôm nay vẫn số hôm qua | Quay lại tab sang ngày mới → tự vẽ lại | E2 |
| A3 | Nối từ: thầy xoá 1 từ khi em đang làm → em kẹt, phải thoát bài | Bỏ từ đã xoá, ghi phần còn lại | E3 |
| A4 | Hộp "Em còn ôn tập chưa xong" hiện oan khi em quay lại tab cũ | Đọc lại trạng thái khi mở lại tab | E5 |
| A5 | Lời chào sáng/chiều/tối theo giờ máy, không theo giờ VN | Dùng giờ VN | E6 |
| A6 | Thầy lưu xong, ô số có lúc chưa đổi tới 25 giây | Xoá bộ đệm thêm lần sau khi ghi | D3 |
| A7 | Em mở tab cả ngày vẫn chạy bản web cũ | Băng nhỏ "Có bản mới — bấm để tải lại" | D5 |
| A8 | Xoá học sinh = mất hết tiến độ, không có lựa chọn nhẹ hơn | Hộp xoá thêm nút "Khoá tài khoản thay vì xoá" | T3 |
| A9 | Em làm 1–9 câu không nằm trong danh sách nào ở ô "Em đã học hôm nay" | Thêm nhóm "mới làm vài câu" | T5 |
| A10 | Đổi lớp cho em: không báo bộ cũ biến mất, bộ lớp mới hiện ra | Một dòng nhắc dưới ô Lớp | T6 |
| A11 | Tiến độ theo bộ ghi "N lượt đến hạn" — dễ hiểu nhầm là lượt làm bài | Đổi chữ cho rõ | T7 |
| A12 | Flashcard: "chạm để lật" ghi 2 lần | Bỏ dòng trên thẻ | UE6 |
| A13 | Nối từ ở điện thoại: từ rất dài bị bẻ giữa chữ | Từ dài thì chữ nhỏ một bậc | UE7 |
| A14 | Chi tiết bộ trên điện thoại: cột Nghĩa khuất, phải vuốt ngang | Mỗi từ một thẻ (như Lớp & HS) | UT1 |
| A15 | Lớp 40 em cuộn xuống mất dòng tiêu đề cột | Tiêu đề dính trên cùng | UT3 |
| A16 | Điện thoại không xếp thứ tự em được | "Lên / Xuống" trong menu ••• | UT4 |
| A17 | Máy cài tiếng Anh: ô ngày hạn hiện mm/dd/yyyy, dễ gõ nhầm | Ghi lại bằng chữ "→ Thứ Ba 22/12/2026" | UT5 |
| A18 | Chi tiết bộ trên điện thoại: tên bộ dài lặp 3 lần | Bỏ 2 chỗ lặp | UT6 |
| A19 | Việc nội bộ (thầy/em không thấy): tách bộ phép thử chạy nhanh hơn, lệnh khôi phục sao lưu, phép thử tốc độ ổn định | — | E7·D6·D7 |

## B. Cần thầy quyết (có lời khuyên của em)

| # | Chuyện | Lựa chọn | Em khuyên | Mã |
|---|---|---|---|---|
| B1 | Tổng quan chậm nhất ở phần đọc dấu ngày cả trường | Thầy bấm Supabase → Settings → API → "Max rows" 1000 → 5000 | Bấm (miễn phí, đã kiểm an toàn) | D2 |
| B2 | Mục mà mọi từ đều thiếu nội dung: em không làm được → mất chuỗi oan | Không tính mục đó khi xét chuỗi (chuông thầy vẫn báo) | Làm | E1 |
| B3 | Khối "Ôn hôm nay": số to "20/20 từ" khi em còn sai; số 10 nhắc 5 lần, em đọc 4 dòng mới tới nút | Đổi số to thành "đã làm 20/20"; bỏ câu "Còn 10 từ trong 3 mục…"; câu chuỗi rút còn "Ôn xong là giữ chuỗi 🔥" | Làm | E4·UE2 |
| B4 | Tổng quan: ô "Từ quá hạn" ghi 0 trong khi Việc cần làm ghi "em còn 8 từ chưa học" (bộ trễ hạn em chưa mở) | Thêm dòng phụ "· N từ của bộ trễ hạn em chưa mở" | Làm | T1 |
| B5 | "Em cần chú ý" (trễ ≥ 3 ngày) và "Em cần nhắc hôm nay" (≥ 1 từ) dùng 2 ngưỡng khác nhau | (a) chung một ngưỡng · (b) ghi ngưỡng ngay trên tiêu đề | (b) — số không đổi, chỉ rõ hơn | T2 |
| B6 | Tên em dài chiếm 6 dòng đầu trang chủ điện thoại, đẩy nút Ôn xuống | (a) chỉ hiện tên gọi "Khánh Linh" · (b) dời chip chuỗi xuống dưới tên | (a) | UE1 |
| B7 | Tiến độ có 3 mẫu số khác nhau (0/15 · 13/14 · 0/13) | Ghi rõ dưới số to: "trên 15 từ của các bộ em có" | Làm | UE3 |
| B8 | Chọn dạng bài: "không giới hạn lượt" lặp 7 dòng | Chỉ hiện khi CÓ giới hạn hoặc đang dở | Làm | UE4 |
| B9 | Màn xong bài: 3 từ sai ghi 2 lần | Bỏ dòng "Từ chưa đúng: …", giữ khối đọc lại | Làm | UE5 |
| B10 | Biểu đồ Tiến độ điện thoại 14 ngày, phải vuốt ngang | Điện thoại mặc định 7 ngày | Làm | UE8 |
| B11 | Ô "?" hiện lời giải ở đáy 3 giây rồi tắt | Bung giải thích ngay dưới ô | Làm | UE9 |
| B12 | Góc màn làm bài "4/12" — em nhỏ tưởng là điểm | "Câu 4/12" | Làm | UE10 |
| B13 | Lớp & HS máy tính, lớp 40 em dài ~2.300px | Gom cột "Mật khẩu" vào menu ••• như điện thoại; hoạt động gói 1 dòng → ~1.600px | Làm | UT2 |

Gác theo luật cũ (không nhắc PG): T4 (ô mật khẩu ở Sửa thông tin). D4 để nguyên (tự đúng khi tải lại).

Nếu thầy duyệt: A + phần B được chọn chia 3 session con (logic em · trang thầy · UI em), 1 PR.
