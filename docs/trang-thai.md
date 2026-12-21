# Trạng thái — session điều phối "PVA Plan"
Cập nhật: 20/12/2026 (sau PR #115) · GHI ĐÈ tệp này, ≤ 80 dòng.

## Session
- Điều phối: nhánh `claude/compassionate-rubin-t1n5qm`. main có PR #97–#117. Cache v193.
- Session con: KHÔNG còn session nào mở (S1–S4 đã archive 21/12).
- Dọn việc còn lại 11/12 (E1 · E2 V26 · E3 trần 80 từ/ngày) → PR #113 ĐÃ MERGE 13/12.
## Đợt RÀ SOÁT TOÀN DIỆN 20/12 — lời PG nguyên văn
"rà soát lại website, mọi ngóc ngách, mọi logic, mọi thứ, nâng cấp UI/UX nếu có thể, đưa rà đề xuất nâng cấp web luôn"
- Kế hoạch docs/superpowers/plans/2026-12-20-ra-soat-toan-dien.md · R1 logic em · R2 logic thầy · R3 dữ liệu/độ bền · U1 UI em · U2 UI thầy.
- → PR #115 ĐÃ MERGE 20/12 (CACHE v192), npm test 1093·173·281·9, 0 lỗi. Không SQL mới.
- BẢNG ĐỀ XUẤT GỘP: docs/ra-soat/2026-12-20-de-xuat-gop.md (A1–A19 em khuyên làm · B1–B13 cần PG quyết). ĐÃ GỬI PG.
## Đợt LÀM ĐỀ XUẤT GỘP 20/12 — lời PG nguyên văn: "Duyệt theo lời khuyên"
- Kế hoạch docs/superpowers/plans/2026-12-20-lam-de-xuat-gop.md · S1 logic em · S2 trang thầy · S3 UI em (Opus high).
- Giao 16:46 UTC từ 6dbbe47: S1 session_01QgWEDCRiobTFaFkGXoWKNX · S2 session_01QgWEDD7m6NJKP1R2RsBxha · S3 session_01QgWEDDNgXa7fScwdDtsNVW. Lịch kiểm: xem "Lịch đã hẹn". Gộp S1→S2→S3, CACHE v193, 1 PR. Sau đó đợt nhỏ E7+D7 (tách phép thử).
- S1 XONG 17:10 (9a5078c), ĐÃ GỘP vào nhánh điều phối, npm test 1101·173·281·9, 0 lỗi. S3 XONG (544212d), S2 XONG (105d09f), ĐÃ GỘP cả ba, npm test 1119·173·292·13, 0 lỗi. → PR #116 ĐÃ MERGE 21/12 (CACHE v193).
- Ghi chú đợt sau: ảnh m390 chi tiết bộ có hộp gợi ý hẹp đè góc trái (có sẵn trên main, có thể do chuột ảo khi chụp) — soi lại.
- B1 PG tự bấm: Supabase → Settings → API → Max rows 1000 → 5000.
- 17/12 đã nhắc PG chạy SOI-TRUY-VAN-CHAM.sql — PG chưa gửi kết quả.

## Hàng chạy kiểm
- (trống) · Sau PR #115: `npm test` 1093 · 173 · 281 · 9 — 0 lỗi.

## Đợt đã xong (chi tiết ở tài liệu, đừng đọc lại nếu không cần)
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
- (không còn; trig_01Le8E8… đã chạy)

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
- S4 XONG (b793ebc): bộ logic tách 3 tệp (kiem-thu.js chung+phần 1 · kiem-thu-2.js · kiem-thu-3.js, chạy qua chay-logic.js), 1119 phép thử giữ nguyên, 145s → 58s. D7 đếm vòng mạng. Hộp gợi ý m390 = lỗi máy chụp (focus h1), đã sửa chup-man-hinh.js.
  → PR #117 ĐÃ MERGE 21/12. Đợt đề xuất gộp 20/12 XONG HẾT (A1–A19, B2–B13). Còn B1 = PG bấm Max rows.
  KHỐI PHÉP THỬ MỚI: cuối kiem-thu-3.js (cần F/FA/dungEmF/chuE1 → kiem-thu-2.js).
- Chưa kiểm điện thoại thật (cần PG).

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
