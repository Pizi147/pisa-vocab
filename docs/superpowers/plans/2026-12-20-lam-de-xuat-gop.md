# Làm bảng đề xuất gộp 20/12

Lời PG nguyên văn: "Duyệt theo lời khuyên"
Nghĩa: làm hết phần A (A1–A19) + phần B theo cột "Em khuyên" trong `docs/ra-soat/2026-12-20-de-xuat-gop.md`
(B5 chọn (b) ghi ngưỡng trên tiêu đề; B6 chọn (a) tên gọi 2 chữ cuối). B1 là việc PG tự bấm trên Supabase.
Chi tiết từng mục: báo cáo gốc `docs/ra-soat/2026-12-20-*.md`, tra theo mã (E·T·D·UE·UT).

Nền: main sau PR #115 (CACHE v192). Không SQL mới.

## Cách làm chung (mọi session con)
- Mỗi việc một phép thử ĐỎ→XANH. Từ 21/12 (S4) bộ logic chia 3 tệp: khối MỚI đặt cuối kiem-thu/kiem-thu-3.js (cần F/FA/dungEmF/chuE1 thì cuối kiem-thu-2.js; xem kiem-thu/README.md), hoặc kiem-thu-mobile.js; trước "chờ mọi phép thử bất đồng bộ", có dòng `// --- <tên đợt> <mã> ---` đầu khối.
- Theo DESIGN.md: dịu, một màu nhấn, không nhấp nháy/rung, vùng chạm ≥ 44px. Chữ cho em: ngắn, lớp nhỏ đọc được.
- Không đụng: bảo mật (RLS, mật khẩu), AI soạn câu, App Store. Không đổi luật học ngoài B2.
- Sửa style.css → chạy `node kiem-thu/tach-css-dang-nhap.js`.
- Nhánh riêng, commit + push sau mỗi việc, không PR, không tăng CACHE, không ghi tên model vào commit.
- Bàn giao `docs/superpowers/specs/ban-giao-de-xuat-gop-<tên>.md` (nhánh · commit · xong · còn lại · lệnh kiểm).
- Xong: npm test 4 bộ 0 lỗi; ảnh `CHI=... MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục tạm>` sáng + tối các màn đã đổi.

## Chia việc
| Tên | Việc | Nhánh |
|---|---|---|
| S1 logic em | A1 (D1 đọc sẵn trạng thái từ lúc hiện câu, 1 vòng ghi; cần phép thử hai tab) · A2 (E2) · A3 (E3) · A4 (E5) · A5 (E6) · B2 (E1 luật chuỗi: mục toàn từ thiếu nội dung = không có việc; chuông thầy vẫn báo) | claude/de-xuat-gop-s1-logic-em |
| S2 trang thầy | A6 (D3) · A8 (T3 nút Khoá tài khoản thay vì xoá) · A9 (T5) · A10 (T6) · A11 (T7) · A14 (UT1) · A15 (UT3) · A16 (UT4) · A17 (UT5) · A18 (UT6) · B4 (T1) · B5 (T2 cách b) · B13 (UT2) · D6 (lệnh `node kiem-thu/khoi-phuc.js`) | claude/de-xuat-gop-s2-trang-thay |
| S3 UI em | A7 (D5 băng "Có bản mới" + icon.svg vào SHELL, KHÔNG tăng CACHE) · A12 (UE6) · A13 (UE7) · B3 (E4 + UE2) · B6 (UE1 cách a) · B7 (UE3) · B8 (UE4) · B9 (UE5) · B10 (UE8) · B11 (UE9, engine3.js dùng chung — giữ trang thầy chạy đúng) · B12 (UE10) | claude/de-xuat-gop-s3-ui-em |

Sau khi gộp S1–S3: đợt nhỏ thứ hai (1 session) làm E7 tách bộ phép thử + D7 phép thử tốc độ đếm vòng nối đuôi — để sau vì đụng toàn bộ kiem-thu.js.
Gộp S1 → S2 → S3, npm test + ảnh, CACHE v193, 1 PR.
