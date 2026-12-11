# Trạng thái — session điều phối "PVA Plan"
Cập nhật: 10/12/2026 · GHI ĐÈ tệp này, ≤ 80 dòng.

## Session
- Điều phối: nhánh `claude/compassionate-rubin-t1n5qm`. main có PR #97–#111. Cache v188.

## Hàng chạy kiểm
- (trống) · Sau PR #109: `npm test` 1018 · 163 · 255 · 8 — 0 lỗi.

## Đợt đã xong (chi tiết ở tài liệu, đừng đọc lại nếu không cần)
- HS kêu: PR #105–#107 (docs/superpowers/specs/2026-12-09-logic-hs-keu.md). Trần Hữu Đạt 2 tài khoản (khoá trandat1234).
- Rà soát luật 09/12 ("Rà soát lại thật kĩ một lần nữa xem luật, logic đã hợp lý hay chưa, có gì cần sửa có gì cần nâng cấp hay không"):
  báo cáo docs/ra-soat/2026-12-09-*.md · sửa F1+F2 → PR #108 (v185). R2#1 không phải lỗi thật.
- Nâng cấp 10/12 ("Nâng cấp hết đi"; làm theo lời khuyên cho 3 luật — PG phản đối thì sửa): G1 phía em + G2 trang thầy/V24 → PR #109 (v186).
- Chưa hỏi PG: R3#6 học qua 0h tải lại · R3#7 · R3#8 nối từ nhầm · R1#6 đoán trắc nghiệm · R1#7 · R2#6 đóng băng chuỗi · R2#11 · R3#9.
- Session con XONG, chưa archive (kiểm list_events trước): R1 session_01QgWEDDu86gdFffYRRV3LVd · R2 session_01QgWEDCdxW2kegXBLeJuGUV · R3 session_01QgWEDAjfkVQ7P59jXah3aF · F1 session_01QgWEDDMN9UxWQwBNyiyNpb · F2 session_01QgWEDEFma51RGsdgP3BHMb · G1 session_01QgWEDBx7sU4ioUoHQXnFAq · G2 session_01QgWEDCE9HgweQdC3td29tH · HS kêu session_01QgWEDE2SPabqcBMHMBrdVj.

## Đợt GIAO DIỆN + TỐC ĐỘ 10/12 — lời PG nguyên văn
"Rà soát tiếp lỗi giao diện, cải thiện tốc độ website, đề xuất cải thiện cho tôi"
- 3 session con: SỬA lỗi rõ + tăng tốc an toàn (không đổi luật học), ĐỀ XUẤT vào docs/ra-soat/2026-12-10-*.md.
  Giao 16:26 UTC (từ main, Opus):
  U1 giao diện phía em · session_01QgWEDBnLkqryNBJaiUpakS · nhánh claude/giao-dien-u1-phia-em
  U2 giao diện trang thầy · session_01QgWEDDZoFZCyPoTCNHGWjg · nhánh claude/giao-dien-u2-trang-thay
  T1 tốc độ · session_01QgWEDEMvuKbWGQdH3nrvub · nhánh claude/toc-do-t1
- U2 XONG 17:01 (45626fc): 9 lỗi sửa, báo cáo docs/ra-soat/2026-12-10-giao-dien-trang-thay.md, ảnh docs/ra-soat/anh-u2/. Đã gộp vào nhánh (chưa chạy npm test sau gộp). Đề xuất #3 (3 nơi 3 số 'quá hạn') + #4 (Tiến độ lớp im ắng chưa trừ ngày rảnh) = việc SỐ LIỆU → đợt sau.
- U1 XONG 17:03: 13 lỗi sửa (vùng chạm 44px, biểu đồ mở ở hôm nay, mất mạng gọn), báo cáo docs/ra-soat/2026-12-10-giao-dien-phia-em.md. Đã gộp U1+U2, npm test 1022·163·262·8. T1 XONG 17:40 (8deabf5), báo cáo docs/ra-soat/2026-12-10-toc-do.md. Gộp đủ 3, CACHE v187, npm test 1023·163·262·8. PR #110 ĐÃ MERGE. U1/U2/T1 xong, ĐÃ ARCHIVE 10/12 (PG yêu cầu).
- Chờ PG chọn đề xuất (bảng đã gửi PG 10/12): tên em cần nhắc ở Tổng quan + chép Zalo · Lớp&HS dạng thẻ trên ĐT · sửa số 'quá hạn' lệch 3 nơi + Tiến độ lớp im ắng trừ ngày rảnh · khung chờ xám · gọn chi tiết bộ · ẩn nút bộ 0 từ · lỗi mạng tiếng Việt · tự chứa supabase-js · tách CSS đăng nhập · V25 tóm tắt Tổng quan · rút 0,7s→0,4s. PG ĐÃ chạy SOI-TRUY-VAN-CHAM.sql → docs/ra-soat/2026-12-10-truy-van-cham-kho-that.md. Câu #1: vocab_words.*+word_senses 13.703 lần × 180ms.
- Giao 18:00 T2 truy vấn chậm · session_01QgWEDCJsJ15LFPsXkeKHhe · nhánh claude/toc-do-t2-truy-van (từ nhánh điều phối): tìm gốc gọi, sửa phía web, V25 chỉ mục nếu có bằng chứng.
- T2 XONG 18:14: câu #1 là web BẢN CŨ (trước 03/09), nay không còn gọi. Sửa: đệm 5 phút nội dung bộ (docNdBoChoEm). V25 KHÔNG cần (mọi câu còn sống dùng chỉ mục). Gộp, CACHE v188, npm test 1024·163·262·8, PR. PR #111 ĐÃ MERGE. PG ĐÃ reset pg_stat_statements 10/12 18:21 UTC → nhắc chạy lại SOI-TRUY-VAN-CHAM.sql ngày 17/12 (đã hẹn lịch).
- Khi đủ 3: rà diff, gộp, npm test, ảnh sáng+tối, CACHE v187, PR, merge; gộp 3 báo cáo đề xuất thành bảng cho PG.

## Đợt ĐỀ XUẤT 10/12 — lời PG nguyên văn
"16 kệ kể cả trắc nghiệm cũng được.
Còn lại duyệt và làm hết, dùng /superpowers:writing-plans để tạo plan cụ thể và chia việc nhỏ sau đó chia session con làm việc, tự chủ động chọn model + effort phù hợp. Trước khi làm archive những session đã xong đi nhé"
- Duyệt: đề xuất 1–15 + 17 (bảng gửi PG 10/12). #16 (lên bậc nhờ đoán trắc nghiệm) = KỆ, giữ luật cũ.
- Đã archive mọi session cũ (T2 cuối cùng). Kế hoạch: docs/superpowers/plans/2026-12-10-de-xuat-dot-10-12.md
- Giao 18:27 UTC (từ nhánh điều phối cb50ea3):
  A trang thầy (1,2,5,3,4) · Opus high · session_01QgWEDDK21JxD7ao7Sf8tyL · claude/de-xuat-a-trang-thay
  B phía em UI (6–10) · Sonnet high · session_01QgWEDCdmLmAjpjAShQAWDX · claude/de-xuat-b-phia-em
  C luật (13,14,15,17) · Opus high · session_01QgWEDDa3tSSNUyN2zpUWZZ · claude/de-xuat-c-luat
  D tốc độ (11,12 V25) · Opus high · session_01QgWEDBLRnHsQRy7sL38J2L · claude/de-xuat-d-toc-do
- 11/12 06:21 UTC: A, B, D dừng vì hết hạn mức 5 giờ (B dừng 18:49, chưa push gì). A đã push A1+A2. C đang chạy. Đã nhắn A, B, D làm tiếp.
- C XONG 06:37 (4dca370): C1 0,4s · C2 làm tiếp buổi hôm qua tới 3h (+ sửa lỗi cũ dấu chuỗi V8 qua 0h) · C3 js/chuoi.js demChuoi (tệp MỚI → CACHE bắt buộc) · C4 nối từ. Đã giao C làm nốt: 🧊 -6 ngày · chip 'Làm xong hôm nay để giữ chuỗi N ngày' · câu 'còn dở buổi hôm qua'. Lưu ý báo PG: đóng băng áp cả quá khứ → chuỗi dài nhất/XP game có thể TĂNG.
- D XONG 06:39 (dd520cd): D1 supabase.js tự chứa + css/dang-nhap.css (chữ hiện 1,15→0,70s; KHI GỘP B sửa style.css PHẢI chạy `node kiem-thu/tach-css-dang-nhap.js`) · D2 V25 tom_tat_tong_quan (Tổng quan lần 1 5,99→3,25s, lần 2 3,32→0,53s). PG chạy V25 (sau V24). Chuông vẫn đọc srs_tat_ca.
- C 06:49: 3 điểm nhỏ XONG (757cd17, test 1034·163·262·8). Chip ghi "🔥 N ngày 🧊" + câu đủ khi trỏ chuột; khối Hôm nay ghi đủ câu. Điều phối đã rà diff, nhận.
- A 06:47: A3–A5 đã push (6f163af, test 1029·163·264·8), đang rà cuối, chờ báo cáo.
- 11:22 UTC: ĐÃ GỘP A (bafbd4d) + C (757cd17) vào nhánh điều phối = 2a6b593, npm test 1042·163·267·8, 0 lỗi, ảnh trang chủ + quản trị sáng/tối ổn. B hết hạn mức lần 2 (chưa push), đã nhắn push ngay + làm tiếp + merge 2a6b593 vào B. Còn: gộp B (+ chạy tach-css-dang-nhap.js) → D → ảnh → CACHE v189 → PR.
- ĐÃ GỘP ĐỦ A→C→B→D (ba8f9c6), CACHE v189, npm test 1048·168·271·8, 0 lỗi; ảnh sáng/tối ổn. Sửa 2 phép thử mobile A còn chặn CDN cũ. Đang tạo PR.
- Gộp A→C→B→D, npm test + ảnh, CACHE v189, 1 PR. PG sẽ phải chạy V25.

## Chờ PG làm / quyết (hỏi khi phù hợp, đừng tự làm)
0. Chạy V24 trên Supabase (HUONG-DAN-CHAY-V24.md), kiểm `select phien_ban_ghi_luot();` = 24.
1. Đưa main lên Netlify (kéo-thả `vocab-app/` từ máy, có js/config.js).
2. Thêm secret SUPABASE_URL, SUPABASE_KEY cho sao lưu (HUONG-DAN-SAO-LUU.md), chạy tay lần đầu.
3. Cài đặt → "↺ Về mặc định" → Lưu (trọng số 70/30).
4. Thử điện thoại thật: CHECKLIST-CHAY-THU.md §3b + Đoán từ (NGUONG_NGHIENG).
5. Game XP: PG chốt luật ở khu Mô phỏng (HUONG-DAN-GAME-NHAP.md) → mới gắn vào web chính.

## Đợt kế tiếp (ứng viên, chờ PG chọn)
- Luật V2 (đếm từ mới khi "Giao thêm từ" — cột + SQL V25) · L6 (trần tổng/ngày). L3 đã làm (V24).
  Nguồn: docs/ra-soat/2026-11-25-ra-soat-luat-hoc.md

## Không làm / gác lại (đừng nhắc)
Bảo mật (RLS, mật khẩu) · AI soạn câu hỏi · App Store. Giao diện dịu, một màu nhấn, không nhấp nháy/rung.

## Lời PG chưa ghi chỗ khác
- 09/12: "Thiết lập 'luật giữ context khi compact' cho repo này." → đã làm (CLAUDE.md, .claude/).
- 09/12 lời PG đợt HS kêu: nguyên văn ở docs/superpowers/specs/2026-12-09-logic-hs-keu.md.

## Tra nhanh (grep, đừng đọc cả tệp)
| Cần | Lệnh |
|---|---|
| Mục lục BAT-DAU | `grep -n "^#" BAT-DAU-TAI-DAY.md` |
| Chín điều phải biết | `grep -n "^### 4\." BAT-DAU-TAI-DAY.md` |
| Sáu điều chốt | `grep -n -A16 "^## 4b" BAT-DAU-TAI-DAY.md` |
| Các mục 6a mới nhất | `grep -n "^### 6a" BAT-DAU-TAI-DAY.md \| tail -8` |
| Bản đồ code | `grep -n "^#" CAY-CODE.md` |
| Kho thật (bảng, cột hợp lệ) | `grep -n "^## " KHO-THAT.md` |
| Hệ giao diện | `grep -n "^#" DESIGN.md` |
| Luật học chưa làm | `grep -n "V2\|L3\|L6" docs/ra-soat/2026-11-25-ra-soat-luat-hoc.md` |
| Cache hiện tại | `grep -n "CACHE" vocab-app/service-worker.js \| head -3` |
| Đặc tả các đợt | `ls docs/superpowers/specs/` |
| PR mở | `gh api repos/Pizi147/pisa-vocab/pulls --jq '.[].title'` |
