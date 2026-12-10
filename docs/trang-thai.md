# Trạng thái — session điều phối "PVA Plan"
Cập nhật: 09/12/2026 · GHI ĐÈ tệp này, ≤ 80 dòng.

## Session
- Điều phối: nhánh `claude/compassionate-rubin-t1n5qm`. main có PR #97–#109. Cache v186.
- Session con "PVA Logic — HS kêu" · session_01QgWEDE2SPabqcBMHMBrdVj · nhánh claude/sua-logic-hs-keu
  · XONG, đã gộp PR #105. CHƯA archive — giữ để làm tiếp phần PG chọn ở 4.1–4.4.

## Hàng chạy kiểm
- (trống) · Sau PR #105: `npm test` 993 · 154 · 255 · 8 — 0 lỗi.

## Đợt HS kêu — XONG (PR #105–#107). Chi tiết: docs/superpowers/specs/2026-12-09-logic-hs-keu.md
- Phát hiện kèm: Trần Hữu Đạt có 2 tài khoản (khoá `trandat1234`) — đã nhắc PG.

## Đợt RÀ SOÁT LUẬT 09/12 — lời PG nguyên văn
"Rà soát lại thật kĩ một lần nữa xem luật, logic đã hợp lý hay chưa, có gì cần sửa có gì cần nâng cấp hay không"
- Chia 3 khu, 3 session con CHỈ RÀ + BÁO CÁO (không sửa code), báo cáo vào docs/ra-soat/2026-12-09-*.md:
  R1 lịch ôn (SRS, trần, xếp hàng, hạn bộ, ép bậc, cho nghỉ) · R2 chuỗi/ngày học/số liệu hai trang · R3 chấm bài/phiên/ghi dữ liệu/SQL.
  R1 session_01QgWEDDu86gdFffYRRV3LVd · nhánh claude/ra-soat-r1-lich-on
  R2 session_01QgWEDCdxW2kegXBLeJuGUV · nhánh claude/ra-soat-r2-chuoi
  R3 session_01QgWEDAjfkVQ7P59jXah3aF · nhánh claude/ra-soat-r3-cham-phien
  (giao 18:09 UTC, Opus high; session cũ "PVA Logic — HS kêu" session_01QgWEDE2SPabqcBMHMBrdVj đã xong, chưa archive)
- R2 XONG 18:21 (bbeaa1b, docs/ra-soat/2026-12-09-ra-soat-chuoi-so-lieu.md): nặng nhất = LỖI Bỏ qua từ nợ/bậc 0 thiếu item_index → buổi không đóng → mất chuỗi (engine3.js:2172). 
- R3 XONG 18:24 (27902c7, docs/ra-soat/2026-12-09-ra-soat-cham-phien.md): LỖI nặng — sai câu không hiện nghĩa 4 phương án (curBuckets bị xoá trước khi tra); câu điền từ trong bộ hết vĩnh viễn (trái mốc 7 ngày). Chờ R1.
- R1 XONG 18:29 (65d59a7). Cả 3 nhánh rà đã gộp vào nhánh điều phối (chỉ docs + mô phỏng).
- SỬA NGAY (lỗi rõ): F1 phía em = R3#1 nghĩa 4 phương án khi sai · R3#2 câu điền từ trong bộ hết vĩnh viễn · R2#1 Bỏ qua từ nợ → buổi không đóng (XÁC MINH trên SQL thật — R1#8 nói chỉ kho giả) · R1#8 kho giả.
  F2 số liệu/thầy = R2#2 chuỗi ô≠biểu đồ · R2#3 phần chờ tới lượt bị gọi "cần ôn/bỏ quên" · R2#9 chuỗi >91 ngày · R2#10 im ắng không trừ ngày rảnh · R1#3 "Đã xong—thôi nhắc" đẩy từ nợ vào QH1/QH2 · R1#5 Tồn đọng thiếu từ chưa có dòng srs · R3#11 KHO-THAT.
- F1 XONG 18:56 (644b74a), điều phối ĐÃ RÀ + GỘP (npm test 999·156·255·8, ảnh màn sai đủ nghĩa). R2#1 KHÔNG phải lỗi thật (kho thật đóng buổi bình thường; chỉ kho giả) → đã sửa kho giả. F2 XONG 19:21 (0f06d6b), đã rà + gộp. CACHE v185. npm test 1006·156·255·8. Tạo PR chung F1+F2.
- F2 để lại: tab Lớp&HS "im ắng ≥7" chưa trừ ngày rảnh · Tổng quan "Từ quá hạn/em", báo cáo tuần "Đang nợ", nhãn "bỏ quên" thẻ bộ vẫn đếm cả phần chờ tới lượt.
- Giao 18:31: F1 session_01QgWEDDMN9UxWQwBNyiyNpb (nhánh claude/sua-f1-hoc-sinh) · F2 session_01QgWEDEFma51RGsdgP3BHMb (nhánh claude/sua-f2-so-lieu). R1/R2/R3 xong, chưa archive.
- HỎI PG: Bỏ qua bừa vẫn chuỗi (R2#5/R3#3/R3#4) · luyện BT sớm sai tụt bậc (R1#1) · em yếu quá tải tuần 9–10 (R1#2, L3) · học qua 0h tải lại (R3#6) · nâng cấp R2#7 chip, R2#8/R3#5 cờ làm vội, R1#4 rải hẹn, R2#12 trùng tên.

## Đợt NÂNG CẤP 10/12 — lời PG nguyên văn: "Nâng cấp hết đi"
- Hiểu là: làm cả 4 nâng cấp + theo lời khuyên cho 3 luật (đã báo PG, PG phản đối thì sửa lại).
  G1 phía em: Bỏ qua ≥80% không tính chuỗi, mốc 10 câu chỉ đếm câu thật · luyện BT sớm (từ chưa tới hạn) không đụng lịch/“hay quên” · chip chuỗi nói rõ còn thiếu gì · rải hẹn ±1 ngày.
  G2 thầy + SQL: L3 "hay quên" chỉ tính 30 ngày (SQL V24) · cờ "làm vội" · cảnh báo trùng tên · phần F2 để lại (Lớp&HS im ắng trừ ngày rảnh; quá hạn/Đang nợ/bỏ quên trừ phần chờ).
- PG cho phép push → PR #108 (F1+F2, v185) ĐÃ MERGE 10/12.
- Giao 15:24 UTC (Opus, từ main): G1 session_01QgWEDBx7sU4ioUoHQXnFAq nhánh claude/nang-cap-g1-phia-em · G2 session_01QgWEDCE9HgweQdC3td29tH nhánh claude/nang-cap-g2-trang-thay. F1/F2/R1/R2/R3 xong, chưa archive.
- G1 XONG 15:40 (f4d33f1), điều phối đã rà + gộp (sửa câu chuỗi gọn hơn). npm test 1011·156·255·8. Hở: SQL tom_tat_luot_theo_ngay thiếu cột bo_qua → đã giao G2 làm trong V24. Chờ G2 rồi PR chung, CACHE v186.
- G2 báo xong 15:59 (eeabdf3); điều phối đã gộp G2 vào nhánh (gỡ xung đột applyFirstOfDay: soLanQuen + lechNgayHen), npm test 1018·161·255·8. NHƯNG G2 đang làm tiếp: V24 thêm bo_qua + srs_tat_ca trả lan_quen_cuoi, soi 'mốc 2 giây' 8.2/8. G2 lần 2 (904bc5e) đã gộp. CACHE v186. npm test 1018·163·255·8. PR #109 G1+G2 ĐÃ MERGE 10/12. G1/G2 xong, chưa archive. PG phải chạy V24 (HUONG-DAN-CHAY-V24.md).

## Chờ PG làm / quyết (hỏi khi phù hợp, đừng tự làm)
0. Chạy V24 trên Supabase (HUONG-DAN-CHAY-V24.md), kiểm `select phien_ban_ghi_luot();` = 24.
1. Đưa main lên Netlify (kéo-thả `vocab-app/` từ máy, có js/config.js).
2. Thêm secret SUPABASE_URL, SUPABASE_KEY cho sao lưu (HUONG-DAN-SAO-LUU.md), chạy tay lần đầu.
3. Cài đặt → "↺ Về mặc định" → Lưu (trọng số 70/30).
4. Thử điện thoại thật: CHECKLIST-CHAY-THU.md §3b + Đoán từ (NGUONG_NGHIENG).
5. Game XP: PG chốt luật ở khu Mô phỏng (HUONG-DAN-GAME-NHAP.md) → mới gắn vào web chính.

## Đợt kế tiếp (ứng viên, chờ PG chọn)
- Luật V2 (đếm từ mới khi "Giao thêm từ" — cột + SQL V24) · L3 (hạn "hay quên") · L6 (trần tổng/ngày).
  Nguồn: docs/ra-soat/2026-11-25-ra-soat-luat-hoc.md

## Không làm / gác lại (đừng nhắc)
Bảo mật (RLS, mật khẩu) · AI soạn câu hỏi · App Store. Giao diện dịu, một màu nhấn, không nhấp nháy/rung.

## Lời PG chưa ghi chỗ khác
- 09/12: "Thiết lập 'luật giữ context khi compact' cho repo này." → đã làm (CLAUDE.md, .claude/).
- 09/12 (kèm 3 ảnh trang thầy: biểu đồ 1 tháng 4/30 ngày học, trống từ 19/11; bộ NOV W3/W4 toàn "chưa làm bài", "nợ từ bộ trễ hạn"):
  "Kiểm tra lại giúp tôi các vấn đề liên quan đến logic của bài, có nhiều học sinh kêu như sau:
  1. Đã có học nhưng ghi là không có hoạt động gì cả, rất khó hiểu, và oan cho học sinh
  2. Ngoài ra, hệ thống tính streak đang không rõ ràng, học sinh đã làm hết ôn tập hôm nay + quá hạn nhưng không có streak? Ngoài ra số lượng từ hơi buồn cười lúc thì ghi là 50 từ ôn tập hôm nay nhưng hôm sau lại có thêm mười mấy từ quá hạn? trong khi học sinh luôn luôn làm chăm chỉ và làm hết? Xem lại và sửa lại ngay"
  → Đã giao session con (09/12 ~10:47 UTC). Kết quả kho thật em Do Hong Anh: 19/11–07/12 không mở buổi nào; 08/12 chỉ 1 buổi flashcard (0 câu) → web không mất bài, em chỉ lật thẻ. Đã chuyển cho session con. Em Đinh Hà Phương (chăm): đạt chuỗi mọi ngày học trừ 04/12 và 22/11 — mỗi ngày có 1 buổi ôn không đóng → nghi lỗi 'buổi không đóng'. Đã chuyển; chờ PG chạy câu soi từng buổi (scratchpad phien-do.sql, đã gửi PG) + SOI-CA-TRUONG.sql.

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
