# Rà giao diện trang thầy (admin.html) — 10/12/2026 · U2

Lời PG: "Rà soát tiếp lỗi giao diện, cải thiện tốc độ website, đề xuất cải thiện cho tôi".
Cách rà: chụp mọi màn quản trị ở máy tính 1366px và điện thoại 390px, sáng + tối; thêm cảnh lớp 40 em,
tên rất dài, bộ 200 từ, bản in. Ảnh trước/sau: `docs/ra-soat/anh-u2/`.

## Đã sửa

| # | Màn | Thầy thấy trước | Sau khi sửa |
|---|-----|-----------------|-------------|
| 1 | Tiến độ › một em | Ô "Từ đã thuộc" kẹt "…/13 đang tính…" mãi (nếu mở trang trước khi số liệu nặng tải xong) | Số tự hiện khi tải xong |
| 2 | Tiến độ › một lớp | Ô "Từ đã thuộc" của lớp và cột "…/20 thuộc" của từng em kẹt "…" | Tự hiện số khi tải xong |
| 3 | Tổng quan › Việc cần làm | "giao cho lớp **Lớp** 8A1" | "giao cho Lớp 8A1" |
| 4 | Tổng quan › Việc cần làm | "1 em chưa học hết (Trần Bảo Ngọc (8))" — số 8 không rõ là gì | "(Trần Bảo Ngọc còn 8 từ)" |
| 5 | Lớp & HS | Em học hôm qua vẫn gắn nhãn "im ắng 1 ngày" | Nhãn "học hôm qua", không báo động |
| 6 | Lớp & HS | Ô mật khẩu ghi "(ẩn)" chữ nghiêng méo, bấm không ra gì | Ghi "không lưu" (chữ thường); em có mật khẩu vẫn bấm để hiện |
| 7 | Tiến độ › một em › dòng bộ | "🔥 2 · 🟠 2 · 🔴 2" — chỉ có số, nghĩa giấu trong chú thích rê chuột (điện thoại không xem được) | "🔥 2 hôm nay · 2 trễ 1 ngày · ⚠ 2 trễ ≥2 ngày" |
| 8 | Tiến độ › một lớp (điện thoại) | Tên dài bị cắt: 5 em "Tôn Nữ Hoàng Phương …" giống hệt nhau; cờ "cần nhắc" bị ẩn | Tên xuống dòng đủ; cờ "cần nhắc" hiện |
| 9 | Tiến độ › một em | Ô "Lần làm bài gần nhất: 1 ngày" | "Hôm qua" / "3 ngày trước" |

Không đổi luật học, cách tính số liệu, SQL hay cách nạp dữ liệu (chỉ vẽ lại ô khi số đã tải xong).

## Đề xuất chờ thầy quyết (xếp theo lợi ích)

### 1. Tổng quan: hiện thẳng danh sách "Em cần nhắc hôm nay"
- **Thầy đang gặp:** ô "Em cần chú ý: 1" chỉ có con số; phải bấm vào ô hoặc vào lớp mới biết là em nào. Lớp 40 em thì phải mở từng lớp.
- **Đề xuất:** ngay dưới 3 ô số, một dòng gọn: tên ≤ 8 em cần nhắc nhất (im lâu nhất / nợ nhiều nhất), mỗi tên bấm vào là tới trang em; kèm nút "Chép danh sách" để dán Zalo nhóm lớp.
- **Lợi ích:** mở web là biết ngay hôm nay nhắc ai — đúng việc thầy làm mỗi ngày.
- **Công sức:** vừa.

### 2. Lớp & HS trên điện thoại: cột quan trọng bị đẩy ra ngoài màn
- **Thầy đang gặp:** ở 390px bảng phải vuốt ngang; thấy trước "Mật khẩu", "Level", còn cột "Hoạt động 7 ngày" (em nào im ắng) nằm khuất bên phải.
- **Đề xuất:** trên điện thoại đổi bảng thành thẻ từng em: tên + "im ắng N ngày" + nút Tiến độ; mật khẩu/level vào menu •••.
- **Lợi ích:** xem lớp bằng điện thoại không cần vuốt ngang.
- **Công sức:** vừa.

### 3. Ba nơi nói ba con số "quá hạn" khác nhau
- **Thầy đang gặp:** Tiến độ: ô "Từ đã quá hạn 0 — không từ nào bị bỏ quên", ngay dưới thẻ lớp ghi "4 quá hạn/em" và chip "Em bỏ quên nhiều từ 1". Trang một em: "Từ đã quá hạn 7" nhưng chữ nhỏ ghi "7 từ chờ tới lượt — em không bỏ quên".
- **Đề xuất:** thống nhất một cách gọi: số to chỉ đếm từ thật sự bỏ quên; phần "chờ tới lượt" ghi phụ. Việc này đụng cách tính (F2/G2) → giao session số liệu, không phải giao diện.
- **Lợi ích:** thầy tin được con số, không phải hỏi lại.
- **Công sức:** vừa (cần session số liệu).

### 4. "Im ắng" tính khác nhau giữa hai màn
- **Thầy đang gặp:** Lớp & HS trừ ngày rảnh ("im ắng 2 ngày · trừ 6 ngày rảnh"), còn danh sách em trong Tiến độ › một lớp vẫn đếm thô ("im ắng 8 ngày", gắn "cần nhắc").
- **Đề xuất:** dòng em ở Tiến độ dùng cùng cách trừ ngày rảnh (đã có hàm sẵn).
- **Lợi ích:** không nhắc oan em đã báo nghỉ.
- **Công sức:** nhỏ (đụng nhãn số liệu → cần duyệt).

### 5. Ô "🔥 3 · ⚠ 11" ở dòng từng em (Tiến độ › một lớp) chỉ có số
- **Thầy đang gặp:** giống lỗi #7 — nghĩa nằm trong chú thích rê chuột.
- **Đề xuất:** ghi chữ ngắn "3 đến hạn · 11 quá hạn" (cột sẽ rộng hơn, cần bố trí lại cột trên máy tính).
- **Lợi ích:** đọc được ngay trên điện thoại.
- **Công sức:** nhỏ.

### 6. Ô chọn "7 ngày" cạnh nút "In báo cáo" dễ hiểu nhầm
- **Thầy đang gặp:** ô "7 ngày" nằm giữa trang trông như bộ lọc cả trang, nhưng chỉ đổi khoảng thời gian của bản in; trong khi biểu đồ có nút 7/14 ngày riêng và ô số ghi "7 ngày", "14 ngày".
- **Đề xuất:** gộp vào một nút "In báo cáo ▾" (chọn 7 hoặc 30 ngày khi bấm).
- **Lợi ích:** bớt một ô gây rối.
- **Công sức:** nhỏ.

### 7. Nhãn tiếng Anh / khó hiểu
- "Tham số Spaced Repetition" → "Lịch ôn tự động"; "Đã sắp xếp" (ô sắp xếp lớp) → "Thứ tự của thầy"; "Tự sắp (kéo-thả)" giữ.
- **Công sức:** nhỏ.

### 8. Kéo-thả sắp xếp em trên điện thoại không dùng được
- Biểu tượng ⠿ vẫn hiện trên điện thoại nhưng cảm ứng không kéo được. Đề xuất ẩn ⠿ trên điện thoại, sắp xếp bằng nút "Sắp xếp lớp".
- **Công sức:** nhỏ.

## Đã soi, không thấy lỗi
- Tương phản nền tối (ô số, Việc cần làm, biểu đồ): đạt. Không tràn ngang ở 390px (bộ dò của chup-man-hinh.js không báo gì).
- Bản in: chỉ còn báo cáo, mỗi em một trang A4 (phép thử in đã có sẵn, vẫn xanh).
- Trạng thái đang tải: có khung xám; trạng thái trống ổn.
