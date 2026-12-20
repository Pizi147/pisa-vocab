# Trạng thái — session điều phối "PVA Plan"
Cập nhật: 20/12/2026 · GHI ĐÈ tệp này, ≤ 80 dòng.

## Session
- Điều phối: nhánh `claude/compassionate-rubin-t1n5qm`. main có PR #97–#114. Cache v191.
- Session con đang mở (giao 20/12 11:10 UTC, từ 0899ff4, đều Opus high):
  R1 logic em · session_01QgWEDA5W5AYoQZBHx89mVM · claude/ra-soat-2012-r1-logic-em
  R2 logic thầy · session_01QgWEDBzfRaSa9mFtNSELwC · claude/ra-soat-2012-r2-logic-thay
  R3 dữ liệu/độ bền · session_01QgWEDE2oiAhXBkaV5qeoJr · claude/ra-soat-2012-r3-du-lieu
  U1 UI em · session_01QgWEDDfFBRnrz5bjX4w1Db · claude/ra-soat-2012-u1-ui-em
  U2 UI thầy · session_01QgWEDDm8t3wvhLND8MKgGS · claude/ra-soat-2012-u2-ui-thay
  R2 XONG 11:40 (918447c, test 1073·173·271·8): 8 sửa (em khoá không vào số lớp, hạn ≥ hôm nay, im ắng trừ ngày rảnh ở 2 chỗ…), đề xuất V4·N3. ĐÃ GỘP vào nhánh điều phối.
  20/12 11:50 R1, R3, U1, U2 hết hạn mức 5 giờ (mở 16:00). R1 bàn giao ghi xong (e1fed74, 8 sửa, đề xuất V4·N3). 16:05 đã nhắn cả 4 làm tiếp + merge nhánh điều phối.
  R1 XONG 16:09 (c93de1b): 8 sửa. ĐÃ GỘP R1+R2 vào nhánh điều phối, npm test 1084·173·271·8, 0 lỗi.
  U1 XONG 16:13 (6ea1850): 8 sửa (vùng chạm máy tính bảng, chữ cho em, mất mạng gọn), đề xuất V2·N8. ĐÃ GỘP: R1+R2+U1, npm test 1088·173·275·8, 0 lỗi.
  U2 XONG 16:19 (c738330): 15 sửa (vùng chạm ≥44px cảm ứng, chữ dễ hiểu, đăng nhập rớt mạng tiếng Việt…), đề xuất V2·N4. ĐÃ GỘP R1+R2+U1+U2, npm test 1090·173·281·8, 0 lỗi. Chờ R3.
  Gộp R1→R2→R3→U1→U2 (U1/U2 sửa style.css → chạy tach-css-dang-nhap.js), CACHE v192, 1 PR; gộp 5 báo cáo thành bảng đề xuất cho PG.
- Dọn việc còn lại 11/12 (E1 trang thầy · E2 V26 + mất mạng giữa bài · E3 trần chung 80 từ/ngày) → PR #113 ĐÃ MERGE 13/12, npm test 1064·173·271·8.
## Đợt RÀ SOÁT TOÀN DIỆN 20/12 — lời PG nguyên văn
"rà soát lại website, mọi ngóc ngách, mọi logic, mọi thứ, nâng cấp UI/UX nếu có thể, đưa rà đề xuất nâng cấp web luôn"
- Kế hoạch docs/superpowers/plans/2026-12-20-ra-soat-toan-dien.md · R1 logic em · R2 logic thầy · R3 dữ liệu/độ bền · U1 UI em · U2 UI thầy.
- 17/12 đã nhắc PG chạy SOI-TRUY-VAN-CHAM.sql — PG chưa gửi kết quả.

## Hàng chạy kiểm
- (trống) · Sau PR #113: `npm test` 1064 · 173 · 271 · 8 — 0 lỗi.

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
- trig_01KkPLntaPcnodjKhF9ioHTT: 09:00 giờ VN 17/12 nhắc PG chạy lại SOI-TRUY-VAN-CHAM.sql.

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
- Không còn việc code nào đã duyệt.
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
