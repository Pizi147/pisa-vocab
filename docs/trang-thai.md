# Trạng thái — session điều phối "PVA Plan"
Cập nhật: 11/12/2026 · GHI ĐÈ tệp này, ≤ 80 dòng.

## Session
- Điều phối: nhánh `claude/compassionate-rubin-t1n5qm`. main có PR #97–#112. Cache v189.
- Session con đang mở (giao 16:46 UTC 11/12, từ 041857e):
  E1 trang thầy 7 điểm hoãn · Opus high · session_01QgWEDETDuSP6LmYuGeksxF · claude/don-e1-trang-thay
  E2 V2 (V26) + mất mạng giữa bài · Opus high · session_01QgWEDAsVniCAwJsLcT4qEY · claude/don-e2-v2-mat-mang
  E3 L6 trần chung 80 từ/ngày (PG: "oke tăng giới hạn chung lên") · Opus high · session_01QgWEDAL6fRQEZwiBm7qowr · claude/don-e3-tran-chung
  11/12 16:5x cả 3 dừng vì hết hạn mức 5 giờ (mở lại 21:20); 23:18 đã nhắn cả 3 làm tiếp.
  E2 XONG 23:30 (9ae5dee, test 1054·173·271·8): V26 cột tu_moi (web chạy được khi chưa có V26) + mất mạng giữa bài: Thử lại, flashcard không rời màn khi lưu hụt. Đã rà sơ, nhận.
  E3 XONG 23:31 (8ff602f, test 1051·168·271·8): TRAN_CHUNG_NGAY=80 + catBaMuc() dùng chung em/thầy; ⚡ còn chỗ = min(50−hôm nay, 80−tổng).
  12/12 16:52: ĐÃ GỘP E2+E3 vào nhánh điều phối (8fd2803), npm test 1057·173·271·8, 0 lỗi. E2/E3 đã archive. E1 hết hạn mức ở E1.3 (db7dbb1), đã nhắn làm tiếp + merge 8fd2803. Còn: gộp E1 → ảnh → CACHE v190 → PR.
  Gộp E1→E2→E3, CACHE v190, 1 PR. PG chạy V26 sau V25.

## Hàng chạy kiểm
- (trống) · Sau PR #112: `npm test` 1048 · 168 · 271 · 8 — 0 lỗi.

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

## Đợt DỌN VIỆC CÒN LẠI 11/12 — lời PG: "còn gì chưa làm thì làm đi"
- Kế hoạch docs/superpowers/plans/2026-12-11-don-viec-con-lai.md. E1 trang thầy 7 điểm hoãn · E2 V2 (SQL V26) + mất mạng giữa bài. L6 hỏi PG.

## Hoãn nhỏ (từ A, ghi ở ban-giao-de-xuat-a.md) — làm ở đợt sau nếu PG muốn
- Chip lọc nhanh Tiến độ còn đếm im ắng thô · "Lâu nhất N ngày" tính cả từ chờ tới lượt
- Chuông "bỏ quên ≥7 ngày" còn đếm cả chờ tới lượt · "Đến hạn" mỗi màn hiểu một kiểu.
- B chưa kiểm: điện thoại thật; mất mạng giữa lúc đang làm bài.

## Lịch đã hẹn
- trig_01KkPLntaPcnodjKhF9ioHTT: 09:00 giờ VN 17/12 nhắc PG chạy lại SOI-TRUY-VAN-CHAM.sql.

## Chờ PG làm / quyết (hỏi khi phù hợp, đừng tự làm)
0. Chạy V24 rồi V25 trên Supabase (HUONG-DAN-CHAY-V24.md, HUONG-DAN-CHAY-V25.md), đúng thứ tự.
1. Đưa main lên Netlify (kéo-thả `vocab-app/` từ máy, có js/config.js).
2. Thêm secret SUPABASE_URL, SUPABASE_KEY cho sao lưu (HUONG-DAN-SAO-LUU.md), chạy tay lần đầu.
3. Cài đặt → "↺ Về mặc định" → Lưu (trọng số 70/30).
4. Thử điện thoại thật: CHECKLIST-CHAY-THU.md §3b + Đoán từ (NGUONG_NGHIENG).
5. Game XP: PG chốt luật ở khu Mô phỏng (HUONG-DAN-GAME-NHAP.md) → mới gắn vào web chính.

## Đợt kế tiếp (ứng viên, chờ PG chọn)
- 4 lỗi hoãn của A (trên) · Luật V2 (đếm từ mới khi "Giao thêm từ") · L6 (trần tổng/ngày).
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
