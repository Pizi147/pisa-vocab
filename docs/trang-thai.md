# Trạng thái — session điều phối "PVA Plan"
Cập nhật: 23/12/2026 · GHI ĐÈ tệp này, ≤ 80 dòng.

## Session
- Điều phối: nhánh `claude/compassionate-rubin-t1n5qm` (= main sau PR #118). main có PR #97–#118. Cache v194.
- 5 session vòng 2 (K1 K2 H C T) đã archive 23/12. Đợt làm đề xuất gộp, giao 11:19 UTC 23/12 từ f97552a:
  L (đã archive) · G (đã archive)
  C session_01QgWEDBfZitjuoqz2wLUm5m claude/vong-2b-c-chu (Opus medium, gộp CUỐI) · H session_01QgWEDB7cbgZjmiyFzq5Z3m claude/vong-2b-h-toc-do (Opus high)

## ĐỀ XUẤT GỘP VÒNG 2 — docs/ra-soat/2026-12-23-de-xuat-gop.md · PG 23/12 nguyên văn: "Duyệt theo lời khuyên"
- → làm A1–A13 + B1–B15 theo cột "Em khuyên" (B3 = phương án a). B16 (SQL) chờ kết quả SOI-TRUY-VAN-CHAM.sql.
- B13 BỎ: bảng ghi sai lý do (mục "Quá hạn 2 ngày" chỉ chứa từ trễ đúng 2 ngày). CẦN BÁO PG khi báo kết quả.
- L XONG 14:32 (6d578a3, 7 việc, 16 phép thử) → ĐÃ GỘP, npm test 1215·173·306·15, 0 lỗi; ảnh ổn. CẦN BÁO PG: em vào lớp/được gia hạn TRƯỚC bản này mà đã mở web thì từ bộ cũ vẫn trong lịch ôn (chỉ hết nhãn "Trễ hạn"); muốn gỡ thì thầy cho nghỉ các từ đó.
- G XONG 14:37 (84662fe, 6 việc + nút "Xếp vào lớp" cho em chưa xếp lớp; 160→4 bấm) → ĐÃ GỘP, npm test 1225·173·306·15, 0 lỗi; ảnh ổn. C đã merge L+G (561f67e, 1235·173·306·15, diff đã rà ổn) — H XONG 05bdf8f (GitHub xanh, 1236·173·306·15 + mobile bản gói 306) ĐÃ GỘP; C merge lần cuối. Sau CACHE v195: `npm --prefix kiem-thu ci && npm run dong-goi`, commit web-dua-len-netlify/. B13 bỏ.
- A1–A13 em khuyên làm luôn · B1–B16 cần PG quyết (cột "Em khuyên"). Gác: K2-3, C-10 (đụng mật khẩu).
- Kế hoạch docs/superpowers/plans/2026-12-23-lam-de-xuat-gop.md: L luật hạn+chuỗi · G trang thầy · C chữ · H tốc độ+GitHub xanh (song song), rồi đợt nội bộ A13. Gộp L→G→H→C, CACHE v195, 1 PR.
- A12: GitHub đỏ 1 mục mobile từ 21/12 ("pop: dòng từ @360px … phiên âm rơi xuống dòng dù vừa") — phông máy GitHub khác; ở máy kiểm xanh. #115–#118 merge với đúng lỗi này. Bộ sao lưu không chạy trên GitHub (đứng sau mobile).

## Đợt RÀ SOÁT VÒNG 2 23/12 — lời PG nguyên văn: "Rà soát và nâng cấp website tiếp nhé" → PR #118 ĐÃ MERGE (v194)
- PG 23/12: "nhớ là mỗi lần bấm thử và xem kế hoạch/ mockup định làm gì thì phải đứng dưới góc độ người dùng: GV/ HS nhé!"
- PG 23/12 trong phiên T: "Xoá file Word cũ" → đã xoá HUONG-DAN-CO-CHE-VA-THAM-SO.docx.
- K1 13 sửa · K2 20 · H 6 · C 32 · T tài liệu + code chết. npm test 1199 · 173 · 306 · 15, 0 lỗi. Kế hoạch docs/superpowers/plans/2026-12-23-ra-soat-vong-2.md.
- Khung kịch bản nhiều ngày: kiem-thu/kich-ban-ngay.js (K1). KHỐI PHÉP THỬ MỚI: cuối kiem-thu-3.js (cần F/FA/dungEmF/chuE1 → kiem-thu-2.js).

## Hàng chạy kiểm
- Sau gộp L+G+H (e9c2f05): npm test 1236·173·306·15 + test:mobile:goi 306, 0 lỗi. Chờ C merge lần cuối → CACHE v195 → dong-goi → PR.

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
- L7+L8 15/12, PG: "Làm 2 việc nhỏ" (cảnh báo cạnh nút Lưu Cài đặt · tài liệu tự mâu thuẫn) → PR #114 (v191).

## Lịch đã hẹn
- trig_013sjFYdbgjirA3boTp8no88: 15:48 UTC 23/12 tự kiểm lần 2 (11:20 cả 4 chạm giới hạn 5 giờ của tài khoản, 14:16 chạy lại).

## Chờ PG làm / quyết (hỏi khi phù hợp, đừng tự làm)
0. ✓ PG ĐÃ chạy V24→V25→V26 (15/12, phien_ban_ghi_luot() = 26). PG: "xong rồi nhé".
1. Đưa main lên Netlify: TỪ 23/12 kéo `web-dua-len-netlify/` (không phải vocab-app); MỘT LẦN chép vocab-app\js\config.js sang web-dua-len-netlify\js (CACH-DEPLOY-NETLIFY.md).
2. Thêm secret SUPABASE_URL, SUPABASE_KEY cho sao lưu (HUONG-DAN-SAO-LUU.md), chạy tay lần đầu.
3. Cài đặt → "↺ Về mặc định" → Lưu (trọng số 70/30).
4. Thử điện thoại thật: CHECKLIST-CHAY-THU.md §3b + Đoán từ (NGUONG_NGHIENG).
5. Game XP: PG chốt luật ở khu Mô phỏng (HUONG-DAN-GAME-NHAP.md) → mới gắn vào web chính.

## Đợt kế tiếp (ứng viên, chờ PG chọn)
- Bảng đề xuất gộp 23/12 (chờ PG duyệt).
- Chưa kiểm điện thoại thật (cần PG). B1 Max rows 1000 → 5000 (PG bấm). SOI-TRUY-VAN-CHAM.sql: PG chưa gửi kết quả.

## Không làm / gác lại (đừng nhắc): Bảo mật (RLS, mật khẩu) · AI soạn câu hỏi · App Store. Giao diện dịu, một màu nhấn, không nhấp nháy/rung.

## Lời PG chưa ghi chỗ khác
- 09/12: "Thiết lập 'luật giữ context khi compact' cho repo này." → đã làm. Lời đợt HS kêu: docs/superpowers/specs/2026-12-09-logic-hs-keu.md.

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
