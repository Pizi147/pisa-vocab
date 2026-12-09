# Trạng thái — session điều phối "PVA Plan"
Cập nhật: 09/12/2026 · GHI ĐÈ tệp này, ≤ 80 dòng.

## Session
- Điều phối: nhánh `claude/compassionate-rubin-t1n5qm`. main có PR #97–#105. Cache v183.
- Session con "PVA Logic — HS kêu" · session_01QgWEDE2SPabqcBMHMBrdVj · nhánh claude/sua-logic-hs-keu
  · XONG, đã gộp PR #105. CHƯA archive — giữ để làm tiếp phần PG chọn ở 4.1–4.4.

## Hàng chạy kiểm
- (trống) · Sau PR #105: `npm test` 993 · 154 · 255 · 8 — 0 lỗi.

## Chờ PG quyết — đợt HS kêu (docs/superpowers/specs/2026-12-09-logic-hs-keu.md §4)
- 4.1 Trần 50/mục → dư thành "Quá hạn 1 ngày": A giữ + chữ (đã làm) · B dư vẫn ở "Hôm nay" · C nút làm thêm trong ngày.
- 4.2 Ngưỡng 15/20 từ đang học cho chuỗi: A im lặng · B dòng chữ mờ "em đang có N".
- 4.3 Thẻ không tính ngày học: A giữ (đã thêm chữ) · B biểu đồ hiện số thẻ đã lật.
- 4.4 Xác nhận cách hiểu: buổi ôn qua 0h → ngày đã qua chỉ cần 1 lượt (đã gộp).
- Hỏi em Hà Phương 04/12 có bỏ dở không; câu soi từng buổi + SOI-CA-TRUONG.sql (chưa có kết quả).

## Chờ PG làm / quyết (hỏi khi phù hợp, đừng tự làm)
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
