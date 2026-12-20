# Rà giao diện trang thầy + trang phụ — 20/12/2026 · U2 (ui-trang-thay)

Lời PG: "rà soát lại website, mọi ngóc ngách, mọi logic, mọi thứ, nâng cấp UI/UX nếu có thể, đưa rà đề xuất nâng cấp web luôn".

Cách rà: chụp 34 màn (trang thầy, đăng nhập/đăng ký, Đoán từ, game nháp, bản in) ở điện thoại 390px, máy tính
bảng 768px và máy tính 1366px, nền sáng + tối; lớp 40 em tên dài; máy dò tự động vùng chạm < 44px, chữ bị cắt,
tương phản < 4.5:1 (`DO=1 DO_QT=1 node kiem-thu/chup-man-hinh.js`). Ảnh trước/sau: `docs/ra-soat/anh-2012-u2/` (tên `<#>-...-truoc.png` / `-sau.png`; ảnh đề xuất `de-xuat-<#>-...png`).
Không đổi luật học, cách tính số, SQL hay số lượt mạng.

## Đã sửa (mỗi việc có phép thử, khối "RÀ SOÁT 20/12 U2")

| # | Màn | Thầy/em thấy trước | Sau khi sửa |
|---|-----|--------------------|-------------|
| 1 | Trang thầy trên điện thoại + máy tính bảng | Tab cao 30px, ô tìm + chuông 26px, nút 36–41px (••• rộng 40), ô nhập 42px, ✕ trong chuông 28px, tiêu đề thẻ gập ("Cài đặt bộ"…) 25px, "✕ bỏ gán" 20px — hay bấm trượt | Mọi tab, nút, ô chọn, ô nhập, chip, tiêu đề thẻ gập ≥ 44px (chuẩn ngón tay); máy tính có chuột giữ nguyên |
| 2 | Lớp & HS, Bộ từ trên điện thoại/máy tính bảng | Tay cầm ⠿ "kéo để sắp xếp" hiện nhưng ngón tay kéo không được | Ẩn ⠿ trên máy cảm ứng; máy tính có chuột vẫn kéo-thả như cũ |
| 3 | Ô tìm Ctrl K trên điện thoại | Chữ "Ctrl K", "↑ ↓ chọn · Enter mở · Esc đóng" — điện thoại không có phím | Ẩn trên máy cảm ứng; thêm nút "Đóng" |
| 4 | Biểu đồ trang một em (điện thoại) | Ô "?" cạnh "Đạt chuỗi", "Ngày học" chạm vào không ra gì | Chạm là hiện lời giải (giống trang em) |
| 5 | "Vừa xem" (dải dưới thanh trên) | Tên bộ dài bị cắt mất ĐẦU: "1 — Từ vựng chủ đề môi trườ" (mất "CP.FT130 - AUG W") | Thấy đầu tên, cắt đuôi bằng "…" |
| 6 | Thẻ lớp ở Tổng quan (768px) | Số thứ ba "từ quá hạn" rớt xuống dòng riêng | Ba số luôn một hàng |
| 7 | Đường dẫn "Tiến độ › Lớp 8A1" | Dấu "›" gần như vô hình (tương phản 1.2:1) | Màu chữ phụ, đọc rõ |
| 8 | Menu tài khoản | "Chơi đoán từ" có viền riêng, lệch kiểu 3 mục kia | Cùng một kiểu |
| 9 | Giao bộ (Gán nhanh, chi tiết bộ, gán nhiều bộ) | "Deadline", "+ Gán"; nhãn không gắn với ô (đọc màn hình không biết ô nào là ô nào) | "Hạn học xong (tuỳ chọn)", "Gán"; nhãn gắn đúng ô |
| 10 | Cài đặt | "Tham số Spaced Repetition" | "Lịch ôn tự động" |
| 11 | Ô sắp xếp (Tiến độ, Lớp & HS) | "Đã sắp xếp", "Tự sắp (kéo-thả)" — khó hiểu, điện thoại không kéo được | "Thứ tự đã xếp"; ô có nhãn cho trình đọc màn hình |
| 12 | Trang một em / một lớp | Ô "7 ngày" cạnh "In báo cáo" trông như bộ lọc cả trang (biểu đồ có nút 7/14 ngày riêng) | Ô ghi "Bản in 7 ngày / Bản in 30 ngày" |
| 13 | Báo cáo tuần | Ô chữ dùng font đơn cách, dấu tiếng Việt lệch ("Sô ́em", "Cân nhăć") trên một số máy | Font chung của web |
| 14 | Đăng nhập em + thầy khi rớt mạng | "Lỗi kết nối: TypeError: Failed to fetch" | "Mất kết nối mạng — em kiểm tra wifi/4G rồi bấm lại nhé." |
| 15 | Hộp đăng ký | Dòng dưới logo vẫn ghi "Đăng nhập dành cho học sinh" | "Tạo tài khoản dành cho học sinh"; "Mật khẩu admin" → "Mật khẩu quản trị" |
| 16 | Đoán từ (điện thoại) | Nút "Dừng" 36px, "Chơi lại" / "Đổi bộ" 41px | ≥ 44px |

## Đề xuất chờ PG quyết

| # | Mức | Chuyện của thầy (trước) | Đề xuất (sau) | Công sức | Cần PG quyết? |
|---|-----|------------------------|---------------|----------|---------------|
| 1 | Vừa | Chi tiết bộ trên điện thoại: bảng từ 5 cột phải vuốt ngang, cột **Nghĩa** nằm khuất bên phải (ảnh `de-xuat-1-chi-tiet-bo-390.png`) | Điện thoại: mỗi từ là một thẻ (từ · loại · nghĩa · 3 nút), giống Lớp & HS đã làm (A5) | Vừa | Không — chỉ giao diện |
| 2 | Vừa | Lớp & HS máy tính, lớp 40 em: cột "Mật khẩu" ghi "không lưu" 40 lần; cột "Hoạt động 7 ngày" xếp 3 nhãn chồng nhau → mỗi dòng ~57px, cả lớp dài ~2.300px (ảnh `de-xuat-2-lop-40-em-1366.png`) | Mật khẩu vào menu ••• như điện thoại; hoạt động gói một dòng ("im ắng 5 ngày · 4 câu") → lớp 40 em ngắn còn ~1.600px | Vừa | Có — bỏ cột Mật khẩu khỏi bảng |
| 3 | Nhẹ | Lớp 40 em cuộn xuống thì mất dòng tiêu đề cột (Tiến độ / Hoạt động…) | Dòng tiêu đề dính trên cùng khi cuộn | Nhỏ | Không |
| 4 | Nhẹ | Điện thoại: không có cách xếp thứ tự em trong lớp (kéo-thả chỉ chạy bằng chuột; nay đã ẩn ⠿) | Thêm "Lên / Xuống" trong menu ••• của từng em | Nhỏ | Không |
| 5 | Nhẹ | Ô ngày hạn hiện theo ngôn ngữ máy: máy cài tiếng Anh thấy "mm/dd/yyyy" — dễ gõ nhầm ngày/tháng | Dưới ô ghi lại ngày đã chọn bằng chữ: "→ Thứ Ba 22/12/2026" | Nhỏ | Không |
| 6 | Nhẹ | Tên bộ dài lặp 3 lần ở đầu trang chi tiết bộ trên điện thoại (đường dẫn + tiêu đề + ô đổi bộ), đẩy nội dung xuống ~250px | Điện thoại: bỏ tên bộ cuối đường dẫn và ô đổi bộ (đã có nút ‹ ›) | Nhỏ | Không |

## Đã soi, không thấy lỗi
- Tương phản chữ nền sáng + tối mọi màn quản trị, đăng nhập, Đoán từ, game nháp: đạt (trừ dấu "›" đã sửa).
- Không tràn ngang ở 390px; thanh trên điện thoại vẫn một hàng tab, cao ≤ 120px.
- Bản in: mỗi em một trang, nền trắng chữ đen.
- Đề xuất cũ 10/12 (#1–#5 đã làm ở đợt A; #6 "7 ngày cạnh In báo cáo", #7 nhãn tiếng Anh, #8 ⠿ trên điện thoại): nay đã xong ở bảng trên.

## Ghi chú về ảnh
- Ảnh "toàn trang" của Playwright đổi khung hình lúc chụp nên KHÔNG giữ trạng thái "máy cảm ứng": ảnh sau vẫn vẽ tay
  cầm ⠿ và gợi ý phím ↑↓ Enter Esc. Trên máy thật chúng đã ẩn — phép thử `@390 cảm ứng` / `@768 cảm ứng` đo trực tiếp.
- Ảnh có cặp trước/sau: #1 (tab, nút), #5 (Vừa xem), #6 (thẻ lớp 768), #8 (menu tài khoản), #9 (gán nhanh), #15 (đăng ký), #16 (Đoán từ).
