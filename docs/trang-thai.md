# Trạng thái — session điều phối "PVA Plan"
Cập nhật: 09/12/2026 · GHI ĐÈ tệp này, ≤ 80 dòng.

## Session
- Điều phối: nhánh `claude/compassionate-rubin-t1n5qm`. main có PR #97–#107. Cache v184.
- Session con "PVA Logic — HS kêu" · session_01QgWEDE2SPabqcBMHMBrdVj · nhánh claude/sua-logic-hs-keu
  · XONG, đã gộp PR #105. CHƯA archive — giữ để làm tiếp phần PG chọn ở 4.1–4.4.

## Hàng chạy kiểm
- (trống) · Sau PR #105: `npm test` 993 · 154 · 255 · 8 — 0 lỗi.

## Đợt HS kêu — PG đã trả lời 09/12 (nguyên văn)
- 4.1: "giữ luật và thêm giải thích ok, nhưng cần phải tính streak thế nào cho hợp lý, còn nếu không xử lý được việc đó, thì cho giới hạn từ mỗi ngày lên 100"
  → Mô phỏng: phần vượt trần KHÔNG làm mất chuỗi (bộ 50 từ sai 20%: chuỗi 20/21, ngày 1 rảnh). Giữ 50. Giao session con thêm phép thử canh điều này.
- 4.2: "thì học sinh của tôi trong các trường hợp kia là vẫn đủ 20 từ đổ lên mà?" → đúng (Hồng Anh 235, Hà Phương 193 từ) — ngưỡng không phải nguyên nhân; giữ im lặng.
- 4.3: "Giữ như vừa sửa (Khuyên dùng)" · 4.4: "Đồng ý (Khuyên dùng)".
- Hà Phương từng buổi: 22/11 bỏ ở 34/79 (34 câu trong 21:48–21:50, 3 bỏ qua); 04/12 bỏ ở 61/83 (22:36–22:47, 11 bỏ qua), 0 câu sau 0h → em tự dừng, KHÔNG phải lỗi web, KHÔNG liên quan 0h. Đợt HS kêu XONG.
- PG 09/12: "học sinh làm thường xuyên luôn ấy chứ"
- SOI-CA-TRUONG (16 em active): KHÔNG em nào có ngày mở bài mà web nuốt câu (chỉ 'trần hữu đạt' 1 ngày, nghi mở rồi thoát). Phát hiện: Trần Hữu Đạt có 2 TÀI KHOẢN ('trần hữu đạt' + 'Trần Hữu Đạt'). Học mà 0 chuỗi: Đỗ Thế Hưng 3/0, Trần Hữu Đạt 2/0, Phương Anh 4/1 → soi từng ngày: Đạt (dat.tran) 04/12 làm 233 câu CHỈ bài trong bộ, 08/12 ôn dở; Thế Hưng 25–26/11 chỉ bài trong bộ, 04/12 ôn xong 1 buổi 33 câu + 17 câu ngày 05/12 không có buổi (nghi buổi 04/12 vắt qua 0h — đúng lỗi (b) đã sửa PR #105). Kết luận: em làm BÀI TRONG BỘ nhiều nhưng không xong ÔN TẬP → không chuỗi (đúng luật). PG 09/12 chọn: "A" (giữ luật, thêm dòng nhỏ cạnh chuỗi: chuỗi tính khi xong Ôn tập, bài trong bộ chưa tính) → đã làm (PR #107, dòng mờ trong khối "Ôn hôm nay").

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
