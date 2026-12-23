# Làm bảng đề xuất gộp vòng 2 (23/12)

Lời PG nguyên văn: "Duyệt theo lời khuyên"
Nghĩa: làm A1–A13 + B1–B15 theo cột "Em khuyên" trong `docs/ra-soat/2026-12-23-de-xuat-gop.md` (B3 = phương án (a)).
B16 (file SQL gom số) để sau, khi PG gửi kết quả SOI-TRUY-VAN-CHAM.sql. Gác: K2-3, C-10.
Chi tiết từng mục: báo cáo gốc `docs/ra-soat/2026-12-23-{ngay-em,tuan-thay,may-yeu,chu-thuat-ngu,tai-lieu-code}.md`, tra theo mã.

Nền: main sau PR #118 (CACHE v194). Không SQL mới.

## Cách làm chung (mọi session con)
- Lời PG 23/12: "nhớ là mỗi lần bấm thử và xem kế hoạch/ mockup định làm gì thì phải đứng dưới góc độ người dùng: GV/ HS nhé!"
  → trước khi sửa, kể chuyện em/thầy gặp gì; sau khi sửa, đi lại đúng màn đó như em/thầy (điện thoại 390px + máy tính).
- Mỗi việc một phép thử ĐỎ→XANH. Khối mới đặt cuối `kiem-thu/kiem-thu-3.js` (cần F/FA/dungEmF/chuE1 thì cuối kiem-thu-2.js),
  hoặc `kiem-thu-mobile.js`; trước dòng "chờ mọi phép thử bất đồng bộ". Lỗi chỉ lộ sau vài ngày: dùng `kiem-thu/kich-ban-ngay.js`.
- Theo DESIGN.md: dịu, một màu nhấn, không nhấp nháy/rung, vùng chạm ≥ 44px. Chữ cho em: ngắn, em lớp nhỏ đọc được.
- Chữ mới theo bảng thuật ngữ `2026-12-23-chu-thuat-ngu.md` §1 và các quyết định B6–B14 dưới đây
  (xóa/khóa/tùy; "Giao"; "Thư mục"; bộ "trễ hạn", từ "quá hạn"; "Mức nhớ"; "Cho nghỉ"; "câu" vs "lượt").
  Phép thử "một lối đặt dấu" canh chữ trên cả tệp: đỏ thì sửa chữ, không sửa phép thử.
- Không đụng: bảo mật (RLS, mật khẩu), AI soạn câu, App Store. Không đổi luật học ngoài B1, B2, B5.
- Sửa style.css → chạy `node kiem-thu/tach-css-dang-nhap.js`.
- Nhánh riêng, commit + push sau mỗi việc, không PR, không tăng CACHE, không ghi tên model vào commit.
- Bàn giao `docs/superpowers/specs/ban-giao-vong-2b-<tên>.md` (nhánh · commit · xong · còn lại · lệnh kiểm).
- Xong: `npm test` 4 bộ 0 lỗi; ảnh `CHI=... MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục tạm>` sáng + tối các màn đã đổi.
  Trước khi báo xong: merge `origin/claude/compassionate-rubin-t1n5qm` vào nhánh mình, gỡ xung đột, chạy lại npm test.

## Chia việc
| Tên | Việc | Nhánh | Model |
|---|---|---|---|
| L luật hạn + chuỗi (trang em + số của thầy) | B1 (K1-1 em mới vào lớp: bộ có hạn trước ngày vào lớp không tính nợ — ngày vào lớp lấy từ `student_class_history`, không có thì `students.created_at`; trang em, Tồn đọng, Việc cần làm, chuông phải ra CÙNG số) · B5 (K2-2 hạn giao riêng cho em thắng hạn lớp, cả trang em lẫn trang thầy) · B2 (K1-2 làm lại qua 0h không mất chuỗi hôm qua) · B3 (K1-3 cách a) · B4 (K1-6 câu khi chuỗi về 0) · A1 (K1-4 "Bộ của lớp cũ" ở Tiến độ) · A2 (K1-5 vẽ lại Trang chủ khi quay lại tab sau 5 phút) | claude/vong-2b-l-luat-han | Opus high |
| G trang thầy | A3 (K2-1 chuyển các em sang lớp khác, ghi lịch sử chuyển lớp; hộp Xoá lớp có sẵn lối đó) · A4 (K2-4 "N em đang học từ này") · A5 (K2-5 đổi tên lớp → hỏi đổi tên thư mục trùng) · A6 (K2-6 "Xếp lại theo danh sách dán") · A9 (T2 băng "Có bản mới" cho trang thầy, dời `theoDoiBanMoi` sang common.js) · A10 (T5 câu "30 ngày gần nhất" ở ô Số lần quên) | claude/vong-2b-g-trang-thay | Opus high |
| C chữ & thuật ngữ (cả hai trang) | B6 (C-4 + K2-7: từ luôn "quá hạn", bỏ "bỏ quên"; Tiến độ em "N từ quá hạn trong bài hôm nay") · B7 (C-5) · B8 (C-1) · B9 (C-2) · B10 (C-3) · B11 (C-7: nút em "Xin nghỉ từ này", thầy "Duyệt cho nghỉ", lọc "Đã cho nghỉ") · B12 (C-6) · B14 (C-8). B13 BỎ (23/12, C báo: mục od2 chỉ chứa từ trễ ĐÚNG 2 ngày, ≥3 ngày nằm ở "Ôn tập hôm nay" — tên hiện tại đã đúng; điều phối đã kiểm bucketOf). Đổi cả tài liệu cho thầy (HUONG-DAN-*.md) cho khớp | claude/vong-2b-c-chu | Opus medium |
| H tốc độ + GitHub xanh | B15 (H-1 đóng gói: PG KHÔNG cài Node, không gõ lệnh — bản đóng gói phải có sẵn trong repo, sinh bằng lệnh của session + phép thử canh "bản gói khớp mã gốc"; `js/config.js` của PG không có trên GitHub: hướng dẫn chép một lần; viết hướng dẫn từng bước trong CACH-DEPLOY-NETLIFY.md) · A7 (H-4 bộ gập dựng dòng khi mở) · A8 (H-5 bài ôn bớt một vòng mạng, cần phép thử hai tab) · A11 (T10 bỏ lượt chờ loadConfig thừa) · A12 (GitHub đỏ 1 mục từ 21/12: "pop: dòng từ @360px … phiên âm rơi xuống dòng dù vừa" — tìm nguyên nhân phông, sửa giao diện cho đúng trên mọi phông, không nới phép thử; xem log job GitHub bằng `gh api repos/Pizi147/pisa-vocab/actions/jobs/<id>/logs`) | claude/vong-2b-h-toc-do | Opus high |

Sau khi gộp L, G, C, H: đợt nhỏ (1 session, Opus medium) làm A13 nội bộ — T3 dời §6a BAT-DAU sang docs/nhat-ky-luat.md · T4 bỏ đường lui V12–V18 · T7 · T8 · T9 · T11 · T12 dời .sql vào sql/ — để sau vì đụng đường dẫn khắp nơi.
Gộp L → G → H → C (C gộp cuối, tự merge nhánh chung trước), npm test + ảnh, CACHE v195, 1 PR, kiểm GitHub xanh rồi merge.
