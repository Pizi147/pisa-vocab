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

## Đợt A13 nội bộ (sau PR #119) — lời PG nguyên văn 23/12: "Làm tiếp A13"
Nền: main sau PR #119 (CACHE v195). 1 session "N" (Opus medium), nhánh `claude/vong-2b-n-noi-bo`. Bàn giao `docs/superpowers/specs/ban-giao-vong-2b-n.md`.
Màn hình của thầy/em phải y nguyên (trừ chỗ T9 bỏ ô ẩn). Mỗi mục một commit; npm test 4 bộ + test:mobile:goi 0 lỗi sau mỗi mục lớn.
Sửa vocab-app/ → `npm --prefix kiem-thu ci && npm run dong-goi`, commit web-dua-len-netlify/. Không tăng CACHE (điều phối tăng).
| Mã | Việc | Lưu ý |
|---|---|---|
| T3 | Dời §6a nhật ký của BAT-DAU-TAI-DAY.md sang docs/nhat-ky-luat.md; sửa phép thử + chỗ trỏ tới | BAT-DAU còn mục lục + điều phải biết; bảng "Tra nhanh" trong docs/trang-thai.md trỏ "Các mục 6a" → sửa cho đúng |
| T4 | Bỏ đường lui kho V12–V18 trong engine3.js | PG 15/12: phien_ban_ghi_luot() = 26 (đã chạy V24→V26). Giữ đường V19+; lỗi "kho cũ" phải nói rõ cho thầy chạy file nào |
| T7 | Cuối DATABASE-setup.sql: thay danh sách file dừng ở V12 bằng một dòng trỏ KHO-THAT.md §8 | Tệp .sql KHÔNG có dòng chú thích mới; nếu phải dùng chú thích thì để ở KHO-THAT.md |
| T8 | modal/closeModal viết hai lần → dời vào common.js | |
| T9 | Bỏ #due-summary ẩn + phần vẽ thừa trong renderReviewBuckets; sửa 3 phép thử đọc ô đó | Nút lớn vẫn báo lỗi như cũ |
| T11 | Xoá 16 biến màu khối cũ không dùng + phép thử tương phản đọc chúng | Chạy tach-css-dang-nhap.js |
| T12 | Dời ~30 tệp .sql ở gốc vào sql/; sửa đường dẫn trong phép thử, chuông ("Còn N file SQL cần dán"), HUONG-DAN-CHAY-SQL.md, KHO-THAT.md, BAT-DAU, CAY-CODE | Đứng ở góc thầy: thầy mở GitHub Desktop/thư mục máy tìm file để dán vào Supabase — hướng dẫn phải nói đúng chỗ mới ("thư mục sql") |

## Đợt B16 SQL gom số (sau PR #120) — PG 24/12 gửi kết quả SOI-TRUY-VAN-CHAM.sql ("Bước 9")
Kết quả + cách đọc: `docs/ra-soat/2026-12-24-truy-van-cham-kho-that.md` (kho tính nhanh; chậm là do gửi nhiều dữ liệu qua mạng).
Nền: main sau PR #120 (CACHE v196). 1 session "S" (Opus high), nhánh `claude/vong-2b-s-sql-gom-so`. Bàn giao `docs/superpowers/specs/ban-giao-vong-2b-s.md`.
| Mã | Việc | Lưu ý |
|---|---|---|
| H-2 | Hàm SQL gom sẵn số theo em cho chuông, Lớp & HS, Tiến độ của thầy — thay việc tải `srs_tat_ca()` cả trường (~640 KB) | Như V25 đã làm cho Tổng quan. Số phải KHỚP từng con số đang hiện (luật hạn taoLuatHan, cho nghỉ, em đã khóa…) |
| H-3 | Hàm SQL gộp lượt trả lời theo từ (đúng/sai/bỏ qua + 5 lượt đầu ngày gần nhất) cho Tiến độ em + trang một em | Chung file với H-2 |
- Một file mới `sql/V27-…sql` (theo quy ước V25/V26: chạy lại được, không dòng chú thích). Chỉ ĐỌC — không cho vào RPC_GHI_BANG.
- Kho chưa chạy V27 → web vẫn chạy đường cũ (chậm hơn), chuông "Còn N file SQL cần dán" nhắc V27. HUONG-DAN-CHAY-SQL.md + KHO-THAT.md §8 thêm V27.
- Phép thử: SQL (kiem-thu-sql.js) so số hàm mới = số đường cũ trên cùng dữ liệu; logic cho đường lui; đo 3G trước/sau (chuông 15,7 s, Tiến độ em 4,9 s).
- PG 24/12 (nguyên văn, khi GitHub hết phút miễn phí): "tôi để public rồi, không sao, triển đê, web nội bộ vớ vẩn thôi không phải lo" → merge PR #121 khi GitHub xanh.
