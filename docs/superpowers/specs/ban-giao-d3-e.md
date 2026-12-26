# Bàn giao D3-E — trang em, đợt 3 "chữ, nút, biểu tượng"
Nhánh `claude/d3-e` (từ `claude/compassionate-rubin-t1n5qm`, 5b0724e). Không PR, không tăng CACHE, không SQL, không sửa admin.html. Kế hoạch: docs/superpowers/plans/2026-12-26-dot-3-chu-nut.md, Session E.

## Đã xong — E1, E2, E3
| Mục | Nay |
|---|---|
| B4 | Hộp "Em còn ôn tập chưa xong" hỏi và chờ 3 giây ở lần đầu mỗi ngày VN; các lần sau mở thẳng. Nhớ trong máy theo em (tải lại, hai tab vẫn một lần). Từ đang ở mục ôn vẫn được giữ đúng mục như trước |
| A14 | Con trỏ vào hộp ngay, có ✕, Esc / bấm ra ngoài đóng → em ở lại màn chọn dạng. Hộp mốc 45/60 từ: Esc chỉ ăn sau 3 giây, nghĩa là "Vẫn học" |
| A12 | "Em nhắn thầy/cô thêm câu, hoặc thử dạng khác"; "…" chỉ khi còn từ chưa kê |
| A13 | "Làm lại 1 từ bỏ qua" / "2 từ sai, 1 từ bỏ qua" (màn kết quả, tab Ôn tập); nút sang mục khác ghi số từ CÒN phải ôn |
| A17 | Nút đậm "Làm mục "Quá hạn 2 ngày""; "khi em làm xong cả N mục" |
| A21 | Hôm nay không có gì để ôn → "Hôm nay không có từ phải ôn"; hướng dẫn lần đầu nói "hôm nào chưa có từ thì…" |
| N6 | Thẻ cuối có "Kết thúc lượt" cả khi chỉ xem; khuyên làm thêm ở mục quá hạn thì có nút "Làm thêm mục …" |
| B2 | Dòng từ Tiến độ: nút nghe + menu ⋯ (Ưu tiên · Xin nghỉ / Rút lời / Học lại), cùng hàm `hangNutTu` với bộ từ. Bỏ `danhDauThuoc` |
| A25 | Nhãn từ luôn là "chờ thầy/cô duyệt", đứng TRƯỚC nhãn lịch (hết cảnh ✓ đứng trước). Con số đếm vẫn ghi ngắn "1 chờ duyệt" |
| A26 · 13/18 | "còn yếu · đúng 13/18 câu", "quá hạn 2 ngày" |
| A27 | Thẻ bộ bỏ nhãn "✓ 20/20"; học xong mà trễ hạn thì ghi chữ "hạn đã qua" |
| D2b-the | "5 chưa học, có 1 đang chờ duyệt"; chờ duyệt đã học vẫn ghi riêng |
| cần ôn | "đã làm X/Y từ" (Trang chủ, Ôn tập) chỉ đếm từ làm TRONG BÀI ÔN (`demDaOn`). Trước đây tính cả từ làm ở bài tập nên "1/2" đứng trên nút "2 từ". Không đổi luật |
| Câu chuỗi | "Học thêm 19 từ mới cho đủ 20 từ — từ đó, ngày nào ôn xong là được cộng chuỗi." |
| 7 ngày qua | "7 ngày qua em làm bài với 2 từ (cả từ mới và từ ôn)" |
| N5 | Esc = ✕ ở bài và flashcard; Esc đang đóng hộp / menu thì không thoát bài |
| A15 | Nối sai: "Chưa đúng: “…” không đi với “…”. Em nối lại nhé." (chừa sẵn chỗ, ô không nhảy) |
| A16 | "Hủy lượt này" vùng bấm 44px; hộp hủy "Hủy lượt này" / "Giữ lại, làm tiếp"; nút màn báo ≥ 48px; bỏ nút trùng việc |
| NB7 | "Bỏ qua hướng dẫn" ở mỗi bước (trừ bước cuối); ⓘ có "Xem hướng dẫn từng bước"; bước 2 còn 2 câu |
| A29 | ⓘ dùng chú thích thường của trình duyệt (hết bong bóng dính); mở Đổi mật khẩu thì menu đóng; mọi hộp: lời báo hiện ở đỉnh màn; dòng phụ nút lớn không lặp tên nút |
| B12 | "Các từ được tính đúng", kê đúng danh sách `checkTyped` nhận |
| N3 | "Tự chuyển sau 5s — chạm màn hình để dừng" (máy có chuột: "bấm chuột") |
| N4 | Tab tới nút nào trình duyệt cũng cuộn chừa chỗ thanh dưới; màn hẹp không hiện dòng phím tắt |
| NB8 | Biểu tượng nét bông tuyết (`icon("snow")`) thay 🧊 ở mọi chỗ trang em; 🔥 giữ |
| NB10 | Nghĩa của từ, chữ ô nối 16px (từ ≥ 14 chữ vẫn nhỏ một bậc để không bẻ giữa chữ) |
| NB11 | "an01 · Lớp 8A1" dưới họ tên, đọc lúc mở menu |
| A76 em | Nhãn thanh dưới 13,6px; thanh % và số trong biểu đồ 7 / 14 ngày 12px (1 tháng: chờ T, xem dưới) |
| A79 | `lang="en"` cho từ, đồng nghĩa, ví dụ, đề, phương án, ô nối, thẻ, Tiến độ |
| A80 | Hướng dẫn hết dùng xanh "đúng" để trang trí; "Chơi đoán từ" cùng dáng các mục menu |
| Đã xem chữ | Nhớ trong máy → đóng hẳn tab mở lại vẫn "câu này không tính" |

## Đã xong từ đợt trước — không làm lại
- A15 vế "mất mạng lúc gõ, chữ còn nguyên": đợt 1 (V1) — phép `D3 A15` kiểm lại, đạt.
- A16 "xem từ bằng chữ" 18px: đợt 2 (V7), D2b X6. · N3 "chữ phương án căn trái": đã căn trái sẵn (xem ảnh màn chọn nghĩa).
- A12 câu ở màn "Không còn bài": đợt 1 (A5).

## Đổi ở chỗ dùng chung — session T / điều phối cần biết
- **Khi gộp:** `chartSvg` + `.ch-daiso` để D3-T sửa (điều phối giao 26/12). Trang em đã có `.trang-hs .ch-daiso.to` 12px cho biểu đồ 7 / 14 ngày; biểu đồ 1 tháng còn 9,5px tới khi có phần của T. T bỏ lớp `to` hoặc in số trần ở cột hẹp thì đổi luật đó thành `.trang-hs .ch-daiso { font-size: 12px }`.
- `engine3.js`: `setSummaryBadge` thêm `boSo` (trang thầy không truyền, như cũ). Lời giải ô "Đạt chuỗi" bỏ 🧊.
- `drawActivity`, `chartKpis` (T cũng được sửa): em chỉ đổi dòng `chuoiGiu` và `tipChuoi`, khác dòng của T. Hộp "Hủy lượt đang làm dở?": em chỉ đổi chữ nút, không đụng `confirmBox`.
- `style.css`: mọi luật nằm trong khối "Đợt 3 E" cuối tệp, dưới `.trang-hs` (riêng `.noi-bao`, `.hd-bo` là tên mới, chỉ trang em có); gỡ `.wl-mean` khỏi một luật cỡ chữ cũ của `body.trang-hs`.
- `common.js`: thêm biểu tượng `snow`.
- admin.html còn dấu ✓ trước nhãn "chờ duyệt" (dòng ~7555, ~8501) — phần T, em không sửa.

## Phép cũ đã đổi vì luật / chữ đổi
kiem-thu.js: hộp chặn mềm (mỗi ngày một lần) · nút "đã thuộc" ở Tiến độ → menu ⋯ · tên phép hướng dẫn. kiem-thu-2.js, kiem-thu-d2-e.js, kich-ban-ds.js: 🧊 → bông tuyết / chữ "giữ chuỗi". kiem-thu-3.js, kich-ban-ngay.js: câu "Học thêm N từ mới". kich-ban-ds.js: `danhDauThuoc` → `selfRetireWord`.

## Điều chưa chắc
1. Em đóng hộp B4 bằng Esc / ✕ thì hôm đó cũng không hỏi lại (đã hỏi một lần rồi).
2. Dòng từ Tiến độ trên điện thoại nay: từ + hai nút một hàng, nhãn ở hàng dưới (nhãn dài hơn nên để chung hàng thì hai nút rớt dòng). Không đổi bố cục màn.
3. Chưa thử trên điện thoại thật, chưa nghe bằng trình đọc màn hình thật (A79).

## Kiểm
`node kiem-thu/kiem-thu-d3-e.js ["B4|A14"]` (~20 giây) · `REQUIRE_SQL=1 REQUIRE_BROWSER=1 npm run test:ci` · `npm run test:mobile:goi`.
Kết quả lần cuối (mã thoát 0 cả năm; các phần của `test:ci` chạy bằng lệnh riêng): logic 1325 · SQL 186 · trình duyệt 485 · sao lưu 15 · bản gói 485, 0 lỗi. Khối D3: 24 phép, đỏ trên mã cũ → xanh; riêng `D3 NB10` thêm sau khi soi ảnh nên chưa chạy trên mã cũ, `D3 xem chữ` đỏ trên mã cũ vì vướng hộp B4 (chưa thấy đỏ đúng lỗi). Ảnh 390 sáng + tối và 1366 sáng đã xem, không lưu trong repo.
