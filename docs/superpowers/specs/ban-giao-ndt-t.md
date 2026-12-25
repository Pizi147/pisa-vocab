# Bàn giao — session T (người dùng thử 24/12, trang thầy)

Nhánh `claude/ndt-t` từ `claude/compassionate-rubin-t1n5qm`. Kế hoạch: `docs/superpowers/plans/2026-12-24-sua-theo-nguoi-dung-thu.md` (T1–T3).
Không PR, không tăng CACHE, không SQL.

## Đã xong
- **T1 (B4)** — "đã học hôm nay" một nghĩa. Hàm chung `coHocNgayCuaEm` (Tổng quan cũng gọi) + `chuHocHomNay` trong `admin.html`: Tiến độ lớp, trang một em
  (dòng phụ ô "Lần làm bài gần nhất"), Lớp & HS, Việc cần làm, danh sách bấm từ ô Tổng quan. Chưa đủ → "mới làm N câu hôm nay" (N không tính Bỏ qua);
  chỉ bấm Bỏ qua → "mới vào làm hôm nay".
- **T2** — B6 nút "Giao" cạnh ••• ở dòng bộ · B7 `dongAiThay` (hộp Giao nhanh, chi tiết bộ) · B8 `hoiTruocKhiGiao` / `vanDeKhiGiao`, đếm từ chưa có nghĩa bằng
  `tuChuaCoNghia` chung với chuông · A10 hết 🏫 🌐 🔒.
- **T3** — A8 nhãn "✓ không tồn bài" ở danh sách học sinh (cột ✓ người dùng thử thấy là nhãn này, không phải ô tick) · A9 từ chuông tới nút Duyệt:
  cuộn vào giữa + focus, bỏ chữ còn sót ở ô tìm / ô bộ.
- Phép thử: `NDT B4 / B6 / B7 / B8 (2) / A10 / A8` cuối `kiem-thu-3.js`; `NDT A9` (390, 1366) cuối `kiem-thu-mobile.js`. Ba màn chụp mới:
  `quan-tri-bo-mo`, `quan-tri-hoi-giao`, `quan-tri-toi-duyet`.

## Đợt thêm: rà click-path 25/12, mục 1–4 (`docs/ra-soat/2026-12-25-click-path-thay.md`)
- **RS-T1** — `classes` / `students` chỉ Lớp & HS nạp (đủ cột); tab Bộ từ + chi tiết bộ dùng `lopBo` / `emBo`. Hết: Sửa em → Lưu thành khoá em, mất level;
  Sắp xếp lớp ra thứ tự ABC; ▲▼ mất thứ tự em.
- **RS-T2** — `openSetDetail` đánh số lượt (`_luotMoBo`); `curSetId` chỉ đổi khi bộ mới đã về, nên đang chờ thì màn cũ vẫn ghi vào bộ cũ.
  Danh sách từ / danh sách giao về muộn của bộ cũ bị bỏ. Thêm từ và Giao giữ bộ lúc bấm.
- **RS-T3** — `openStudentProgress` đánh số lượt (`_luotMoEm`); `cur` để trống lúc đang tải em mới. Panel Giao thêm từ ghi cho em ở tiêu đề (`_giaoEm`).
- **RS-T4** — `motLan()` bọc 10 hàm lưu: Thêm lớp, Thêm học sinh, Tạo bộ, Tạo thư mục, Nhân bản bộ, Lưu từ này, Sửa từ, Kho câu hỏi › Lưu, Giao (2 chỗ).
  Đang lưu mà bấm nữa → "Đang lưu — chờ một chút nhé". Không chặn tên trùng (phần (b) của báo cáo, chờ thầy).
- Phép thử `RS-T1` … `RS-T4` cuối `kiem-thu-3.js` (hàm `mangLech` cho một lượt đọc về muộn). Mục 5–14 của báo cáo: chưa làm.

## Đợt thêm: code-review bản gộp (25/12)
- **CR** — Thêm học sinh / Thêm lớp mở từ Ctrl K khi chưa vào Lớp & HS: `napLopEm()` nạp lớp + em đủ cột trước khi mở hộp (trước: ô Lớp trống,
  em / lớp mới nhận thứ tự 0). Đọc hụt thì báo, không mở hộp. Phép thử `CR: …` cuối `kiem-thu-3.js`.
- Cùng kiểu, CHƯA sửa: Ctrl K › "Tạo bộ từ mới" từ Tổng quan khi chưa mở tab Bộ từ (ô thư mục trống, `sets` rỗng → thứ tự 0).

## Nghĩa thật đã kiểm (`getVisibleSets`, js/common.js)
- Công khai = mọi em thấy, dù chưa giao. Giới hạn = chỉ em / lớp được giao thấy. Giao là chuyện riêng: có hạn.
- Giao ở hộp Giao nhanh và giao nhiều bộ tự chuyển bộ sang giới hạn; giao ở chi tiết bộ thì KHÔNG (bộ công khai vẫn công khai). Giữ nguyên.

## Điều cần biết / để lại
- Ngày rảnh mà em không trả lời câu nào: Tổng quan đếm "đã học" (luật cũ), dòng em vẫn ghi "nghỉ N ngày rảnh" (E1.6). Chưa đổi.
- "học hôm qua" ở Tiến độ lớp / Lớp & HS vẫn là "có làm bài hôm qua", không xét mốc 10 câu.
- Em đã khoá: Tổng quan không đếm; dòng em (mờ, "đã khóa") vẫn ghi đúng việc em đã làm.
- Giao NHIỀU bộ cùng lúc chưa hỏi lại (ngoài đề B8).
- Emoji khác còn trong `admin.html` (không quét): 👤 ở ô chọn em khi giao nhiều bộ; 📂 📦 ở ô thư mục trang một em; 💤 ❗ ở dòng thư mục; 😴 ✅ ở danh sách em bấm từ ô số; 🚫 "Chưa xếp lớp"; 🎉 📡.

## Lệnh kiểm
`npm test` · `npm run test:mobile:goi` · `CHI=quan-tri MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục tạm>`
