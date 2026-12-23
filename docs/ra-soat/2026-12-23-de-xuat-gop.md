# Đề xuất gộp — rà soát vòng 2, 23/12

Đã merge PR #118: 5 nhóm sửa hơn 70 chỗ, không có SQL mới. Bảng dưới là phần **chưa làm**.
Nguồn: `2026-12-23-{ngay-em,tuan-thay,may-yeu,chu-thuat-ngu,tai-lieu-code}.md` (mã K1·K2·H·C·T = số trong báo cáo đó).

## A. Em khuyên làm luôn — không đổi luật, không cần thầy quyết

| # | Chuyện xảy ra | Sửa | Mã |
|---|---|---|---|
| A1 | Em đổi lớp: từ của lớp cũ vẫn vào bài ôn, nhưng Tiến độ ghi "0 từ đang học", không thấy chúng đâu | Tiến độ thêm mục "Bộ của lớp cũ" | K1-4 |
| A2 | Em ôn xong trên điện thoại; máy tính để mở Trang chủ vẫn ghi "Ôn tập hôm nay — 20 từ" | Quay lại tab sau hơn 5 phút thì vẽ lại Trang chủ | K1-5 |
| A3 | Đầu học kỳ chuyển cả lớp sang lớp mới: mở từng em, 160 lần bấm | Menu ••• của lớp: "Chuyển các em sang lớp khác" (tick em, chọn lớp) | K2-1 |
| A4 | Xoá một từ đang được học: hộp chỉ ghi "tiến độ sẽ mất", không nói bao nhiêu em | Ghi "28 em đang học từ này" | K2-4 |
| A5 | Lên lớp, đổi tên 8A1 → 9A1: thư mục bộ "Lớp 8A1" rơi xuống "Kho chung" | Đổi tên lớp thì hỏi đổi luôn tên thư mục trùng tên | K2-5 |
| A6 | Bộ nhập trước 23/12 vẫn hiện từ lộn xộn, không theo thứ tự thầy dán | Nút "Xếp lại theo danh sách dán" | K2-6 |
| A7 | Máy yếu: mở Tiến độ (em) / trang một em (thầy) đứng 0,4–0,9 giây vì dựng sẵn cả bộ đang gập | Bộ gập thì mở ra mới dựng | H-4 |
| A8 | Bấm vào bài ôn trên 3G chờ ~2,3 giây | Bớt một vòng mạng (~0,5 giây) | H-5 |
| A9 | Trang thầy mở cả ngày không biết có bản web mới | Băng "Có bản mới — bấm để tải lại" như trang em | T2 |
| A10 | Cài đặt, ô "Số lần quên": chưa nói chỉ đếm 30 ngày gần nhất | Thêm một câu giải thích | T5 |
| A11 | Mạng chập lúc đọc cài đặt: cả màn Lớp & HS / Trang chủ báo lỗi oan, dù không cần cài đặt | Bỏ lượt chờ thừa | T10 |
| A12 | Trên GitHub, bộ kiểm điện thoại đỏ **1 mục từ 21/12**: phiên âm rớt xuống dòng ở màn 360px. Máy GitHub có phông chữ khác nên thấy, máy kiểm của em không thấy. Điện thoại thật có phông khác cũng có thể bị | Tìm đúng nguyên nhân rồi sửa giao diện, để GitHub xanh lại; thêm bộ sao lưu vào GitHub | — · T6 |
| A13 | Việc nội bộ (thầy/em không thấy): gọn tài liệu khởi đầu, bỏ code cho kho cũ V12–V18, gom file .sql vào thư mục `sql/`, bỏ code thừa | — | T3·T4·T7·T8·T9·T11·T12 |

## B. Cần thầy quyết (có lời khuyên của em)

| # | Chuyện | Lựa chọn | Em khuyên | Mã |
|---|---|---|---|---|
| B1 | **Em mới vào lớp giữa năm**: lớp có 8 bộ cũ đã hết hạn → ngày đầu em thấy 8 thẻ đỏ "Trễ hạn", tuần đầu ngày nào cũng 50–80 từ phải ôn. Em chưa học gì mà đã "nợ" | Bộ có hạn **trước ngày em vào lớp** thì không tính nợ, không ghi "Trễ hạn" (thẻ vẫn còn, em muốn học thì học). Thầy muốn em học bù thì giao riêng | Làm | K1-1 |
| B2 | Em xong lượt 1 lúc 23:50, bấm "Làm lại" lúc 0:05 → mất chuỗi hôm qua. Em làm chậm hơn, xong lúc 0:05, lại được chuỗi | Trước 3 giờ sáng, hôm qua đã xong 1 lượt mọi mục thì ghi chuỗi cho hôm qua (luật "ngày đã qua: 1 lượt là đủ" đang có) | Làm | K1-2 |
| B3 | Ngày thứ 8, ngưỡng chuỗi nhảy 15 → 20 từ mà em không được báo | (a) giữ luật, luôn hiện dòng "cần 20 từ, em có 15" · (b) bỏ mốc 20, giữ 15 mãi | (a) | K1-3 |
| B4 | Em nghỉ 2 ngày, chuỗi về 0, Trang chủ vẫn ghi "Ôn xong là **giữ** chuỗi 🔥" (câu thầy duyệt 20/12) | Chuỗi đang 0 thì ghi "Ôn xong là bắt đầu chuỗi mới 🔥"; ngày đầu sau khi đứt thêm "Em nghỉ 2 ngày nên chuỗi tính lại từ đầu" | Làm | K1-6 |
| B5 | Em ốm, thầy giao lại bộ cho riêng em với hạn mới, nhưng web lấy hạn **sớm nhất** → em vẫn thấy "Trễ hạn", thầy vẫn thấy em nợ | Hạn giao riêng cho em thắng hạn của lớp | Làm | K2-2 |
| B6 | Cùng từ trễ mà 3 tên: "quá hạn" (nhãn từ), "Bỏ quên" (thẻ bộ, báo cáo tuần), Tiến độ em ghi "17 từ bỏ quên" trong khi thẻ bộ và trang thầy ghi 52. "Bỏ quên" nghe như trách em | Từ luôn gọi "quá hạn"; Tiến độ ghi "17 từ quá hạn trong bài hôm nay" | Làm | C-4 · K2-7 |
| B7 | Bộ trễ và từ trễ đều gọi "quá hạn", dễ lẫn | Bộ gọi "trễ hạn", từ gọi "quá hạn" | Làm | C-5 |
| B8 | Thanh % trang thầy có 4 tên ("Mức thuộc", "% thuộc", "% nhớ", "Mức nhớ"); từ "mức thuộc 80%" mà chưa "đã thuộc" | Thanh % luôn gọi "Mức nhớ" như trang em; "thuộc" chỉ dành cho bậc 5 | Làm | C-1 |
| B9 | Nút "Gán" nhưng chỗ khác ghi "Bộ đã giao", "Giao thêm từ"; em thấy "Được giao" | Dùng "Giao" ở mọi nơi ("bỏ gán" → "thôi giao") | Làm | C-2 |
| B10 | Tạo thì gọi "Nhóm", lọc thì gọi "Thư mục" — cùng một thứ | Dùng "Thư mục" ở mọi nơi | Làm | C-3 |
| B11 | Nút "Đã thuộc" của em thật ra là **xin nghỉ từ** (chờ thầy duyệt); trang thầy gọi việc ấy bằng 6 tên | Một tên "Cho nghỉ". Nút em: "Xin nghỉ từ này"; nút thầy: "Duyệt cho nghỉ"; bộ lọc: "Đã cho nghỉ" | Làm | C-7 |
| B12 | "lượt" vừa là một lần làm bài, vừa là một câu trả lời ("5/8 lượt đúng") | Câu trả lời gọi "câu" ("đúng 5/8 câu"); "lượt" = một lần làm bài | Làm | C-6 |
| B13 | Mục "Quá hạn 2 ngày" chứa cả từ trễ 10 ngày | Đổi thành "Quá hạn từ 2 ngày" | Làm | C-9 |
| B14 | "Kho" vừa là kho câu hỏi vừa là nơi lưu dữ liệu ("Kho chưa chạy đủ file") | Nơi lưu dữ liệu gọi "dữ liệu web (Supabase)" | Làm | C-8 |
| B15 | **Trên 3G, em mở web lần đầu chờ ~12 giây.** Gần nửa dung lượng là chú thích cho người viết code | Thêm lệnh đóng gói, xuất ra thư mục riêng để thầy kéo lên Netlify. Trang em nhẹ hơn ~210 KB (ước nhanh hơn ~4 giây). Thầy thêm 1 bước trước mỗi lần đưa lên | Làm — em viết sẵn hướng dẫn từng bước | H-1 |
| B16 | Chuông, Lớp & HS, Tiến độ của thầy tải số của cả trường (640 KB, ~13 giây trên 3G); Tiến độ em đọc mọi câu trả lời từ ngày đầu, càng học lâu càng nặng | Một file SQL gom sẵn số (như V25 đã làm cho Tổng quan). Thầy chạy 1 file trên Supabase | Làm — sau khi thầy gửi kết quả SOI-TRUY-VAN-CHAM.sql | H-2 · H-3 |

Gác theo luật cũ (không nhắc PG): K2-3 (thêm nhiều em một lúc — đụng mật khẩu), C-10 (chữ ở ô mật khẩu Cài đặt).

Nếu thầy duyệt: A + phần B được chọn chia 4 session con (logic em · trang thầy + chữ · tốc độ · nội bộ), 1 PR. B16 làm sau, khi có kết quả SOI-TRUY-VAN-CHAM.sql.
