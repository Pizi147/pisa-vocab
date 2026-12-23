# Trạng thái — session điều phối "PVA Plan"
Cập nhật: 23/12/2026 · GHI ĐÈ tệp này, ≤ 80 dòng.

## Session
- Điều phối: nhánh `claude/compassionate-rubin-t1n5qm`. main có PR #97–#117 (+ PR vòng 2 đang mở). Cache v194.
- Session con vòng 2 (giao 09:04 UTC 23/12 từ e663fe1):
  K1 session_01QgWEDAd5ciUPZb6rrR6p3z claude/vong-2-k1-ngay-em · K2 session_01QgWEDCBYGZoBXWzkKLApjp claude/vong-2-k2-tuan-thay
  H session_01QgWEDE679dnjTWJ9GATu13 claude/vong-2-h-may-yeu · C session_01QgWEDB8LzuqdjyZ7h4tky2 claude/vong-2-c-chu-thuat-ngu
  T session_01QgWEDBq9vZKSkKTJFfZZ4F claude/vong-2-t-tai-lieu-code (Opus medium; còn lại Opus high)

## Đợt RÀ SOÁT VÒNG 2 23/12 — lời PG nguyên văn: "Rà soát và nâng cấp website tiếp nhé"
- PG 23/12: "nhớ là mỗi lần bấm thử và xem kế hoạch/ mockup định làm gì thì phải đứng dưới góc độ người dùng: GV/ HS nhé!" → đã gửi cả 5 session.
- Kế hoạch docs/superpowers/plans/2026-12-23-ra-soat-vong-2.md. Góc mới (không lặp vòng 1):
  K1 kịch bản nhiều ngày phía em · K2 tuần làm việc của thầy · H máy yếu/mạng yếu · C chữ & thuật ngữ & tiếp cận · T tài liệu + sức khoẻ code.
- Gộp K1→K2→H→C→T, CACHE v194, 1 PR; gộp 5 báo cáo docs/ra-soat/2026-12-23-*.md thành bảng đề xuất cho PG.
- T XONG 09:20 (f8e85a8): tài liệu cho thầy sửa 10 tệp, gom V24–V26 → HUONG-DAN-CHAY-SQL.md, mới HUONG-DAN-CO-CHE-VA-THAM-SO.md; bỏ 52 dòng code chết; sao lưu không còn đỏ oan vì 4 bảng V3 đã bỏ. Đề xuất 12 (V4·N8), cần PG 1 (xoá file Word cũ) → PG bấm trong phiên T 09:22 UTC, nguyên văn: "Xoá file Word cũ" → T xoá HUONG-DAN-CO-CHE-VA-THAM-SO.docx (a164a52). ĐÃ GỘP, npm test 1119·173·292·15, 0 lỗi.
- K2 XONG 09:26 (bc81c81): 19 sửa (3 nặng: giao bộ cho 1 em trong lớp không được · xoá lớp cũ → 40 em biến mất · Tiến độ/báo cáo tuần giữ số buổi sáng), nhập hàng loạt chỉ đúng dòng lỗi. Đề xuất 7 (V3·N4), cần PG 3. ĐÃ GỘP, npm test 1139·173·292·15, 0 lỗi.
- K2 bổ sung d2f02a1 (hộp xoá gọi đúng tên) ĐÃ GỘP. K1 XONG b53ac1f (11 sửa: mất chuỗi khi không qua Trang chủ, hứa chuỗi khi chưa đủ 15/20 từ; đề xuất 5, cần PG 3) ĐÃ GỘP. H XONG d6017f4 (5 sửa: vỏ 1066→597 KB, Lớp&HS 14→0,8 s; đề xuất 5, cần PG 3; ĐỔI service-worker → BẮT BUỘC tăng CACHE) ĐÃ GỘP. Thêm K1 f0c48b1 + H e4b860c → 3cbf9c5, npm test 1156·173·294·15, 0 lỗi. C XONG eb093eb (32 sửa, đề xuất 10, cần PG 9 — đổi tên thuật ngữ; tự gộp nhánh chung) ĐÃ GỘP. ĐỦ 5 NHÓM: npm test 1199·173·306·15, 0 lỗi; ảnh ổn. CACHE v194 → tạo PR, merge, archive 5 session, gộp 5 báo cáo thành 2026-12-23-de-xuat-gop.md.
- KHỐI PHÉP THỬ MỚI: cuối kiem-thu-3.js (cần F/FA/dungEmF/chuE1 → kiem-thu-2.js).

## Hàng chạy kiểm
- (trống) · Sau PR #117: `npm test` 1119 · 173 · 292 · 13 — 0 lỗi (logic chạy song song 3 phần, ~58 giây).

## Đợt đã xong (chi tiết ở tài liệu, đừng đọc lại nếu không cần)
- RÀ SOÁT TOÀN DIỆN 20/12 ("rà soát lại website, mọi ngóc ngách, mọi logic, mọi thứ, nâng cấp UI/UX nếu có thể, đưa rà đề xuất nâng cấp web luôn")
  → PR #115 (v192). Bảng đề xuất gộp docs/ra-soat/2026-12-20-de-xuat-gop.md, PG: "Duyệt theo lời khuyên"
  → S1 S2 S3 PR #116 (v193) · S4 tách phép thử PR #117. Kế hoạch docs/superpowers/plans/2026-12-20-*.md.
- HS kêu: PR #105–#107. Rà soát luật 09/12: PR #108. Nâng cấp 10/12 (G1+G2, V24): PR #109.
- Giao diện + tốc độ 10/12 ("Rà soát tiếp lỗi giao diện, cải thiện tốc độ website, đề xuất cải thiện cho tôi"):
  U1/U2/T1 → PR #110 · T2 truy vấn chậm → PR #111. Báo cáo docs/ra-soat/2026-12-10-*.md.
- ĐỀ XUẤT 10/12 — lời PG: "16 kệ kể cả trắc nghiệm cũng được.
  Còn lại duyệt và làm hết, dùng /superpowers:writing-plans để tạo plan cụ thể và chia việc nhỏ sau đó chia session con làm việc, tự chủ động chọn model + effort phù hợp. Trước khi làm archive những session đã xong đi nhé"
  Kế hoạch docs/superpowers/plans/2026-12-10-de-xuat-dot-10-12.md · bàn giao docs/superpowers/specs/ban-giao-de-xuat-{a,b,c,d}.md.
  A trang thầy · C luật (🧊 đóng băng, qua 0h, 0,4s, nối từ) · B phía em UI · D tốc độ (supabase.js tự chứa, CSS đăng nhập, V25).
  → PR #112 ĐÃ MERGE 11/12 (CACHE v189). #16 = kệ, giữ luật cũ.
  Lưu ý cho PG: đóng băng áp cả quá khứ → chuỗi dài nhất / XP game có thể TĂNG.
  Khi B sửa style.css về sau: chạy `node kiem-thu/tach-css-dang-nhap.js`.

## Đợt DỌN VIỆC CÒN LẠI 11/12 — lời PG: "còn gì chưa làm thì làm đi" · L6 PG: "oke tăng giới hạn chung lên"
- Kế hoạch docs/superpowers/plans/2026-12-11-don-viec-con-lai.md → PR #113. Hoãn của A, V2, L6 đều đã làm.

## Lịch đã hẹn
- trig_01UxkCiotzaBet1GPxqSY7qX: 11:06 UTC 23/12 tự kiểm 5 session vòng 2.

## Chờ PG làm / quyết (hỏi khi phù hợp, đừng tự làm)
0. ✓ PG ĐÃ chạy V24→V25→V26 (15/12, phien_ban_ghi_luot() = 26). PG: "xong rồi nhé".
1. Đưa main lên Netlify (kéo-thả `vocab-app/` từ máy, có js/config.js).
2. Thêm secret SUPABASE_URL, SUPABASE_KEY cho sao lưu (HUONG-DAN-SAO-LUU.md), chạy tay lần đầu.
3. Cài đặt → "↺ Về mặc định" → Lưu (trọng số 70/30).
4. Thử điện thoại thật: CHECKLIST-CHAY-THU.md §3b + Đoán từ (NGUONG_NGHIENG).
5. Game XP: PG chốt luật ở khu Mô phỏng (HUONG-DAN-GAME-NHAP.md) → mới gắn vào web chính.

## Đợt L7+L8 15/12 — lời PG: "Làm 2 việc nhỏ" (L7 cảnh báo cạnh nút Lưu Cài đặt · L8 tài liệu tự mâu thuẫn)
- → PR #114 ĐÃ MERGE 15/12 (CACHE v191), npm test 1065·173·271·8.

## Đợt kế tiếp (ứng viên, chờ PG chọn)
- Sau vòng 2: bảng đề xuất gộp 23/12.
- Chưa kiểm điện thoại thật (cần PG). B1 Max rows 1000 → 5000 (PG bấm). SOI-TRUY-VAN-CHAM.sql: PG chưa gửi kết quả.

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
