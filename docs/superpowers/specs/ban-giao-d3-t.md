# Bàn giao D3-T — trang thầy: chữ, nút, biểu tượng (đợt 3 sau rà soát 25/12)

- Nhánh `claude/d3-t` từ `claude/compassionate-rubin-t1n5qm` (5b0724e). Không PR, không tăng CACHE, không SQL. Kế hoạch: `docs/superpowers/plans/2026-12-26-dot-3-chu-nut.md`, phần Session T.
- Phép thử: `kiem-thu/kiem-thu-d3-t.js`, gọi trong khối `D3-T` cuối `kiem-thu-mobile.js` (tách tệp như `kiem-thu-d2-e.js` để chạy riêng được: `node kiem-thu/kiem-thu-d3-t.js "NB9|B29"`). Mọi phép đã thấy đỏ trên bản cũ; riêng phần trang em của N1 viết sau khi sửa, chưa thử trên bản cũ.
- T1 một commit riêng; T2 + T3 + T4 chung một commit vì sửa đan nhau trong `admin.html`.

## Đã xong
| Mục | Cách sửa ngắn |
|---|---|
| A39 | Hộp "Các mục đã ẩn" vẽ lại tại chỗ sau Hiện lại; mở chuông về đầu danh sách; không có gì ẩn thì dòng "Xem lại…" không hiện |
| A40 | Hộp Dời hạn ghi bộ · giao cho ai · hạn cũ (`_asgLa`); bỏ ✅ 😴; ✕ của bảng bên dùng `title` nên không bị cắt; ô "?" thêm "hoặc xong hết phần ôn". Dấu cách thừa: **đã xong ở D2 (U10)**, phép thử `D2 U10` còn xanh |
| B18 | Lời nhắc kho rời chuông / Việc cần làm, sang Cài đặt (`ghiKhoCaiDat`): câu chữ thường + hậu quả; tên file trong khối gập "Dành cho người hỗ trợ". Ca nặng vẫn có ở chuông: xem mục 1 dưới |
| A74 | Một băng khi cả Tổng quan lẫn chuông đọc hụt; khung xám thành "Chưa tải được", Việc cần làm ghi "chưa tải được" + Thử lại; khối biểu đồ hết chữ máy |
| D2b | Việc "từ chưa có nghĩa" ghi tên bộ; việc chờ duyệt ghi "1 từ đã học, 1 từ chưa học", mức giữ nguyên |
| A48 | "cả lớp đều đặn" ở lớp chưa có em: **đã xong ở đợt 2** (có `!act.length`, xem mã + ảnh). Hộp xoá lớp rỗng không còn nói "các em" |
| A49 | "Đổi tên lớp" ở menu và hộp; để trống bấm Lưu thì báo trong hộp (cả đổi tên thư mục); "Đã thêm Lớp 9B2" |
| A50 | Hủy trái, Lưu phải; xếp thứ tự lớp / thư mục chỉ còn một lời báo |
| A51 | Em đã khoá: chữ phụ, không mờ (≥ 4,5:1); Ctrl K ghi "đã khóa", không mời Giao thêm từ |
| A52 | Xoá lớp / bộ / em thì rời "Vừa xem"; khối "N bộ đã giao" đang mở thì vẽ lại vẫn mở |
| A69 | **Đã xong từ trước** (`--cao-thanh-tren`): phép thử `D3 A77 A69` xanh cả trên bản cũ ở phần này; giữ phép thử canh |
| A77 | Vùng chạm ô tick 44+ px; ô chọn bộ / thư mục có `aria-label`. Tên nút hình người: đã có `aria-label="Tài khoản"` |
| B15 | `trungTenMaThoi`: tạo lớp / bộ / thư mục, nhân bản bộ |
| B29 | `soTen`: Lớp & HS, Tiến độ, ô chọn em khi giao, Kho câu, bản in cả lớp, và khi hoà ở mọi kiểu sắp khác |
| N7 | ••• của em có "Chuyển lớp"; lời báo "Đã cho nghỉ "arid"", "Đã đưa 3 từ vào ôn hôm nay"… |
| NB9 | `oDaSua` / `hoiBoThayDoi` / `roiCaiDat` / `roiPanel`. Áp cho MỌI hộp `modal()` có ô nhập, không riêng Thêm học sinh |
| A61 | Xem trước báo từ đã có; nói rõ nút lấy lại phiên âm; lời nhắc cũ tắt khi hiện bảng |
| A62 | Giao nhanh hiện hạn; hộp "Đặt hạn học xong"; câu "chưa giao cho ai" đúng cả khi bộ công khai |
| A63 | "Đang lưu…" ở nút Lưu từ này; menu Nội dung chọn xong đóng; chú thích đổi tên nằm dưới tên |
| A78 | Phím bảng lệnh nghe cả bảng, không chỉ ô gõ; Tab lọt ra ngoài vì nút "Đóng" ẩn bị coi là nút cuối |
| B24 B25 B26 | "Thư mục chung"; Công khai một bộ hỏi như hàng loạt; hai lệnh Tạo luôn ở đầu |
| B27 | Ô tick từng lớp, từng em trong khối gập "Chỉ vài em (N)" |
| B28 | Sửa (bút chì) · Câu · Xóa, có chữ dưới biểu tượng |
| N1 N2 N8 | Hộp xoá đứng ở Hủy; nút đỏ chỉ hiện khi đã tick; "Đã chép" hiện ngay trên nút, gợi ý ngắn ở điện thoại |
| A28 | Gốc: `[data-tip]::before` có `visibility: hidden` nên không nhận chạm |
| A70 | Từ trùng in một lần; em chưa làm câu nào ghi "Em chưa làm bài trong khoảng này" |
| A71 | Mọi lời báo nằm dưới ô. Gốc của "đè ô nhập": lưới con chỉ 2 hàng mà lời báo đặt "hàng 3"; phần ⓘ giải thích cũng đè như vậy, sửa luôn |
| A72 | Ô "Ôn tập hôm nay" là thẻ thường, ghi "Việc chính ở Trang chủ của em" |
| A75 A76 | Hết emoji ở `admin.html`; số % biểu đồ, thanh %, số chuông, "Ctrl K" ≥ 12 px |
| B30 | Tên ô Cài đặt bằng lời thường, giữ số |
| D2b (từ D3-E) | Bỏ ✓ trước mọi nhãn "chờ duyệt" ở trang thầy (dòng em, ô lớp, ô em, dòng từ) |
| NB12 | Ô "Chờ duyệt", "Từ đến hạn", "Từ đã quá hạn" bấm là lọc |

## Tệp dùng chung — 6 chỗ, điều phối đã cho phép
1. `common.js` `confirmBox`: hộp `danger` đặt con trỏ ở Hủy (trang em: "Hủy lượt đang làm dở?").
2. `common.js` `memoryBarHtml`: bỏ ✅ sau 100%.
3. `engine3.js` `drawActivity`: lỗi qua `loiNgan`.
4. `engine3.js` `drawActivity`: 4 `actEmpty` dùng `icon()`.
5. `engine3.js` `chartKpis`: lời ô "Em có học".
6. `engine3.js` `chartSvg`: cột < 34 px chỉ in số, không in "%".

`style.css`: khối "ĐỢT 3 T" cuối tệp; sửa một luật có sẵn (`.vnh-nut`, chỉ trang thầy dùng). `.ch-daiso` 12 px viết chung cho cả hai trang; lúc gộp, dòng `.trang-hs .ch-daiso.to` của E thành thừa, bỏ được.

## Điều phối xem lại
1. **B18** (điều phối quyết 26/12, sau khi gộp): ca nặng (các em không làm bài được / mất kết quả) có một việc Gấp ở chuông + Việc cần làm, lời thường, không ẩn được, nút "Mở Cài đặt". Ca nhẹ chỉ ở Cài đặt.
2. **B29**: bản in cả lớp nay in theo tên gọi, không theo thứ tự thầy kéo tay.
3. Enter trong ô tên lớp để trống: hộp đứng yên nhưng không hiện lời báo (`promptBox` ở `common.js`), bấm Lưu thì có báo.
4. Phép thử cũ đổi kỳ vọng theo mục đã duyệt: kho thiếu file (B18), chọn nhiều khi giao (B27), "Kho chung" (B24), "trọng số" (B30), tên em mẫu ở `D1 X2` (B29).

## Sau khi gộp (d0ec851): B18 ca nặng + `/code-review` R1–R3
| Mã | Sửa |
|---|---|
| B18 | Xem mục 1 ở trên. Phép thử thêm ca bản 14, 17 (nặng) và 18 trở lên (nhẹ) trong `kiem-thu.js` |
| R1 | `promptBox` (`common.js`, điều phối cho phép): Esc / chạm ngoài khi chữ khác ban đầu thì hỏi, "Ở lại" trả nguyên hộp. Nút Hủy không hỏi. Trang em hiện không gọi `promptBox` |
| R2 | `roiPanel` xét ô nhập trong panel; ô tròn nhớ cả nhóm. Giao thêm từ chỉ tính từ đã tick, không tính ô tìm / ô lọc |
| R3 | `doBulkAssign` bỏ em thuộc lớp đã tick, báo "2 em đã có trong lớp được giao nên không giao riêng" |

## Lệnh kiểm
- `REQUIRE_SQL=1 REQUIRE_BROWSER=1 npm run test:ci` → mã thoát 0: logic 1324 · SQL 186 · trình duyệt 488 · sao lưu 15, 0 lỗi (chạy trên 0e8e387).
- `npm run test:mobile:goi` → mã thoát 0: 488, 0 lỗi (0e8e387). Sau đó chỉ đổi tệp này.
- Ảnh đã tự xem: 24 màn × 1366 sáng / 390 sáng, 12 màn 1366 tối; biểu đồ trang em 390 sáng + tối (7 ngày, 14 ngày, 1 tháng).
- Còn lại: không.
