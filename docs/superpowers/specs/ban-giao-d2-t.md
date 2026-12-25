# Bàn giao D2-T — trang thầy, số khớp nhau (đợt 2 sau rà soát 25/12)

- Nhánh `claude/d2-t` từ `claude/compassionate-rubin-t1n5qm` (2d7d61a). Không PR, không tăng CACHE. Kế hoạch: `docs/superpowers/plans/2026-12-25-dot-2-so-khop.md`, phần Session T.
- Phép thử: khối `D2-T` cuối `kiem-thu/kiem-thu-3.js` và cuối `kiem-thu/kiem-thu-mobile.js` (tên `D2 <mã>:`).
- Không đụng `hoc-sinh.html`, `sql/`, `config.js`. **`engine3.js` đổi đúng MỘT dòng, điều phối đã cho phép**: `chartKpis`, ô "Tỷ lệ trả lời đúng" ghi "—" khi chưa làm câu nào → biểu đồ ở Tiến độ của EM cũng đổi theo.
- Web giả có thêm `--kho 27` (`moWebGia({ kho: 27 })`): kho đã chạy V27. Mặc định vẫn 26.

## Đã xong
| Mục | Cách sửa ngắn |
|---|---|
| A33 | Chuông và "Việc cần làm" vẽ từ MỘT danh sách `_notis` (`dungNotis`). Việc không có dòng ở Tổng quan được đếm ở "Còn N việc trong chuông" → chuông = số dòng + N. Nhịp "hết câu" nay tự nối sau nhịp đầu; chưa đếm xong thì chuông ghi "…". Hộp "Ẩn hết" nói rõ N ẩn được + M không ẩn được. |
| A36 | "Em cần chú ý" = im ắng HOẶC có từ quá hạn ≥ 3 ngày, đúng chữ trên ô. Em xin nghỉ có dòng riêng, nút "Duyệt N từ". Dòng lớp: "2/4 em cần chú ý · 2 em im ắng từ 3 ngày · 1 em có từ quá hạn ≥ 3 ngày". |
| B16 | `emImAng(s, d)`: một ngưỡng 3 ngày. Hết chỗ dùng 5 / 7 ngày. Mốc hiện lại trong sổ ẩn giữ 3·5·7·14·28. |
| A47 | Nút lớp đếm em đang học, em khoá ghi ở chú thích và đầu lớp. Trang lớp: em khoá xuống khu gập "N em đã khóa". |
| A68 | Báo cáo tuần "chưa làm câu nào"; biểu đồ "—"; sắp theo tỷ lệ đúng thì từ chưa làm luôn ở cuối. |
| A66 | Sau mọi thao tác trên từ: `sauKhiSuaTu` đếm lại bằng đúng hàm của lượt tải cả trường (`congTuVaoSo`). |
| A67 | Dòng bộ, nhãn từng từ và bộ lọc "Quá hạn" trừ phần "chờ tới lượt" như ô đầu trang (`demQuaHanThat`); từ ấy ghi "chờ tới lượt". |
| B20 | Từ yếu = `laTuDangHoc` + mức nhớ < `IN_NGUONG_YEU` (50) ở Giao thêm từ, bản in, trang bộ. |
| B22 | Về 0 bỏ luôn dấu đã lật thẻ (`flashcard_marks`) của đúng các từ đó, vì dấu ấy còn cộng 5%. |
| B19 | Chỉ đổi chữ dưới ô: "1 trong 24 từ các em đang học" · "có trong lịch ôn của ít nhất 1 em" · "chưa em nào trả lời câu nào" · "2 em làm ít nhất 1 câu trong 7 ngày". |
| B23 | Giao nhanh, giao nhiều bộ không còn chuyển bộ công khai về giới hạn. |
| Ý 1–5 | 1 `hoiTruocKhiGiao(...ids)` hỏi một lần, kê tên bộ · 2 `bankSave` phân tích rồi lưu luôn · 3 chỉ nhắc bộ đã giao / công khai · 4 "thư mục dùng chung — em chỉ thấy bộ được giao hoặc bộ công khai" · 5 đứng sẵn ở danh sách từ lúc chờ mạng, tới nút Duyệt ngay khi nút hiện. |

## Chỗ hiện từng số → hàm đếm
| Số | Hiện ở | Hàm |
|---|---|---|
| Số việc | chuông · trong chuông · hộp Ẩn hết · tiêu đề Việc cần làm · dòng tóm tắt · "Còn N việc trong chuông" | `dungNotis` → `_notis` |
| Em cần chú ý | ô Tổng quan · dòng tóm tắt · thẻ lớp · dòng lớp ở Việc cần làm · dòng lớp trong chuông | `_ac.students` |
| Em im ắng | hai chỗ trên · Em cần nhắc hôm nay · biểu đồ Tổng quan · Lớp & HS (nút lớp, đầu lớp, dòng em) · Tiến độ (ô, dòng lớp, "Em cần nhắc học", sắp xếp) · trang lớp (ô biểu đồ, nhãn cần nhắc, chấm) · bảng "Im ắng từ 3 ngày" · báo cáo tuần | `emImAng` (`pgImAng` ở Tiến độ) |
| Sĩ số | nút lớp · thẻ lớp · Tiến độ · trang lớp · báo cáo tuần | em `is_active !== false` |
| Từ quá hạn của một em | ô trang em · dòng bộ · thư mục · nhãn từ · bộ lọc · trang lớp · Tổng quan · Lớp & HS | `laChoToiLuot` + `overdueDays` (= `demQuaHanThat`) |
| Đến hạn / chờ duyệt / đã nghỉ / đã thuộc của một em | ô trang em · trang lớp · Tiến độ | `congTuVaoSo` |
| Từ yếu | Giao thêm từ · bản in · trang bộ | `IN_NGUONG_YEU` + `laTuDangHoc` |
| Từ chưa có câu | chuông · Việc cần làm | `noQBySet` lọc theo bộ em thấy được |

## Tự hiểu luật ở bốn chỗ — điều phối xem lại
1. **"Em mới tạo"** = tạo chưa đủ 3 ngày. Tạo từ 3 ngày trở lên mà chưa học lần nào thì VẪN là im ắng: bỏ hẳn là mất đúng em đáng lo nhất.
2. **Ý 3**: bộ đang công khai mà chưa giao ai vẫn được nhắc, vì cả trường đang thấy bộ đó.
3. **A67**: ô "Từ đã quá hạn" giữ định nghĩa cũ (bỏ quên thật); sửa các chỗ còn lại theo ô, không sửa ô theo dòng bộ. Trang EM vẫn gọi từ ấy là "quá hạn".
4. **Im ắng nay luôn là "Gấp"** (trước: 3–4 ngày "Nên làm", từ 5 ngày "Gấp") vì chỉ còn một ngưỡng; nhãn cũng một màu đỏ.

Điều phối đồng ý cả bốn (25/12).

## Sau soát mã `/code-review high` (đã gộp de45e50, CACHE v200)
| Mã | Gốc | Sửa |
|---|---|---|
| R1 | tôi xoá `viecTonDong` mà `veTonDong` còn gọi → trường có từ tồn đọng: từ lần làm mới thứ hai chuông ném lỗi, giữ danh sách cũ | bỏ `veTonDong`: danh sách chỉ vẽ ở `dungNotis`. Đã quét `admin.html`, không còn hàm nào bị gọi mà thiếu định nghĩa |
| R2 | Duyệt ghi theo mã dòng, không hỏi lại em còn xin không | `.eq("self_retired", true).select("id")` ở `approveSelfRetire` + `acApproveAll`. Em đã rút → từ không nghỉ, báo rồi tải lại; duyệt cả em ghi "Đã duyệt 2 từ cho … · em đã rút 1 từ" |

Kèm R2: bấm đúp Duyệt chỉ ghi một lần (`motLanTheoMa`), không thì cú thứ hai bị báo nhầm là em đã rút; lời báo duyệt cả em lại có tên em (sau A36 bị thành "học sinh").

Kiểm lại trên bản đã gộp cả E (mã thoát 0 cả năm): logic 1316 (0b42171) · SQL 185 · sao lưu 15 · trình duyệt 425 · bản gói 425 (0703af2) — 0 lỗi. Giữa hai commit chỉ có tệp này và một mẫu dò trong `kiem-thu.js`.

## Đổi kèm theo
- Dòng "Bộ X — học sinh tạm hết câu cho N từ" ở Việc cần làm bỏ: trùng với việc "tạm hết câu" của từng em trong chuông. Hai dòng gộp "N em im ắng từ 5 ngày" và "N em chờ duyệt" trong chuông thay bằng dòng của lớp và dòng từng em.
- Bộ trễ hạn mà mọi em đã học xong: mức "Khi rảnh" ở cả hai nơi (Việc cần làm trước ghi "Nên làm").
- Web tự cho nghỉ từ quá 4 tuần xong thì các con số cùng lượt đã trừ những từ đó.

## Còn chưa chắc
- **Tốc độ khi kho CHƯA chạy V27**: nhịp "hết câu" nay chạy mỗi lần mở trang (trước chỉ khi bấm chuông). Đo một lần, 3G + CPU ×6, 80 em, kho v26, cũ → mới: nội dung hiện 6,8 → 6,8 s · tính ngầm xong 22,9 → 25,7 s · mở chuông 4,2 → 2,4 s. Dữ liệu giả nén rất tốt nên ngoài đời phần tải thêm lớn hơn (đo 24/12 trên Postgres: khoảng 0,7 MB). Chạy V27 xong còn khoảng 3 KB.
- Chưa thử trên kho thật và điện thoại thật.
- Nhật ký luật (`docs/nhat-ky-luat.md`) chưa ghi B16, B20, B22, B23 để khỏi xung đột với E — điều phối ghi lúc gộp.

## Kết quả kiểm (commit c4c4157, mã thoát 0 cả năm)
logic 1312 · SQL 185 · trình duyệt 401 · sao lưu 15 · bản gói 401 — 0 lỗi. Sau đó chỉ sửa một tên hàm trong chú thích `admin.html`, bản gói không đổi.
Phép thử mới `D2`: 20 logic + 4 trình duyệt; bỏ 1 phép thử cũ ("bấm mở chuông thì mới tính hết câu", trái A33). Phép thử cũ dò cấu trúc / chữ cũ đã sửa theo.
Đã xem ảnh web giả (kho v27) các màn đổi: 1366 sáng + tối, và lướt qua ở 390 sáng.

## Lệnh kiểm
`npm test` · `npm run test:mobile:goi` · riêng phần này: tìm `D2 ` trong kết quả.
