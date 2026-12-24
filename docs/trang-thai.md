# Trạng thái — session điều phối "PVA Plan"
Cập nhật: 24/12/2026 · GHI ĐÈ tệp này, ≤ 80 dòng.

## Session
- Điều phối: nhánh `claude/compassionate-rubin-t1n5qm` (= main sau PR #120). main có PR #97–#120. Cache v196.
- Session con đang chạy (giao 24/12, Opus high): S B16 XONG (chưa archive, chờ merge) · Q session_01QgWEDBNDBpUvJBKJCobNwt nhánh claude/quy-trinh-q XONG bd7e4f4 (đã rà: ổn; đề mẫu 11/11; +7,3 MB skill ngoài; chờ gộp sau #121 + W; khi gộp thêm vào quy-trinh dòng tốc độ `MANG=3g CPU=6 node kiem-thu/do-toc-do-trinh-duyet.js` + GitHub "chỉ chạy ở PR"; báo thầy: máy thầy lần đầu mở repo Claude Code hỏi tin/cài marketplace) · W session_01QgWEDESgenTXXt2H61a6C5 nhánh claude/quy-trinh-w (W1–W3 đã đẩy; W4 dở: dừng 15:20 UTC vì giới hạn 5 giờ của tài khoản — dùng chung mọi session; 18:00 đã nhắn làm tiếp: web giả chưa tự điền answered_at → thầy thấy "0 em đã học hôm nay" oan). L G C H N đã archive.
- A13 — PG 23/12 nguyên văn: "Làm tiếp A13" → PR #120 ĐÃ MERGE (v196; 1237·173·306·15 + goi 306). File .sql ở sql/; nhật ký §6a ở docs/nhat-ky-luat.md.

## ĐỀ XUẤT GỘP VÒNG 2 (vòng 2b) — PG 23/12 nguyên văn: "Duyệt theo lời khuyên" → PR #119 ĐÃ MERGE (v195, GitHub xanh)
- Bảng docs/ra-soat/2026-12-23-de-xuat-gop.md · kế hoạch docs/superpowers/plans/2026-12-23-lam-de-xuat-gop.md · báo cáo docs/ra-soat/2026-12-23b-*.md.
- Đã làm A1–A12 + B1–B12, B14, B15. B13 BỎ (mục "Quá hạn 2 ngày" chỉ chứa từ trễ đúng 2 ngày — bảng ghi sai, đã báo PG).
- B16: PG 24/12 dán kết quả SOI-TRUY-VAN-CHAM.sql, nguyên văn chữ kèm: "Bước 9" → docs/ra-soat/2026-12-24-truy-van-cham-kho-that.md → session S XONG (báo cáo docs/ra-soat/2026-12-24-sql-gom-so.md; chuông 15,3→6,7 s, Tiến độ em 4,7→2,6 s). /code-review high: không lỗi quan trọng. ĐÃ GỘP vào nhánh điều phối d6fcb93 (CACHE v197, dong-goi, kiem-thu.yml chỉ chạy ở PR + bấm tay). npm test 1242·183·306·15 + goi 306, 0 lỗi; ảnh sáng/tối ổn → PR #121 MỞ, chờ PG quyết GitHub (chọn "Chờ đầu tháng" = cho merge theo kiểm tại chỗ) rồi merge, archive S, báo PG chạy V27. PG phải chạy sql/V27-MIGRATION-GOM-SO.sql (HUONG-DAN-CHAY-SQL); chạy xong → sửa dòng V27 ở KHO-THAT §8 + đầu HUONG-DAN-CHAY-SQL.
- Đã báo PG: em vào lớp/được gia hạn TRƯỚC bản này mà đã mở web thì từ bộ cũ vẫn trong lịch ôn (chỉ hết nhãn "Trễ hạn"); muốn gỡ thì thầy cho nghỉ.
- BẢN GÓI: sửa vocab-app/ hoặc tăng CACHE → `npm --prefix kiem-thu ci && npm run dong-goi`, commit web-dua-len-netlify/ (phép thử canh). GitHub chạy thêm test:mobile:goi + sao lưu.
- npm test cuối: 1246 · 173 · 306 · 15 + test:mobile:goi 306, 0 lỗi.

## Đợt RÀ SOÁT VÒNG 2 23/12 — lời PG nguyên văn: "Rà soát và nâng cấp website tiếp nhé" → PR #118 ĐÃ MERGE (v194)
- PG 23/12: "nhớ là mỗi lần bấm thử và xem kế hoạch/ mockup định làm gì thì phải đứng dưới góc độ người dùng: GV/ HS nhé!"
- PG 23/12 trong phiên T: "Xoá file Word cũ" → đã xoá HUONG-DAN-CO-CHE-VA-THAM-SO.docx.
- K1 13 sửa · K2 20 · H 6 · C 32 · T tài liệu + code chết. npm test 1199 · 173 · 306 · 15, 0 lỗi. Kế hoạch docs/superpowers/plans/2026-12-23-ra-soat-vong-2.md.
- Khung kịch bản nhiều ngày: kiem-thu/kich-ban-ngay.js (K1). KHỐI PHÉP THỬ MỚI: cuối kiem-thu-3.js (cần F/FA/dungEmF/chuE1 → kiem-thu-2.js).

## Hàng chạy kiểm
- (trống) — thứ tự gộp dự kiến: S (PR riêng, v197) rồi Q+W (PR riêng).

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

- DỌN VIỆC 11/12 ("còn gì chưa làm thì làm đi" · L6 "oke tăng giới hạn chung lên") → PR #113. 09/12 "Thiết lập 'luật giữ context khi compact' cho repo này." → đã làm. Lời HS kêu: specs/2026-12-09-logic-hs-keu.md.
- L7+L8 15/12, PG: "Làm 2 việc nhỏ" (cảnh báo cạnh nút Lưu Cài đặt · tài liệu tự mâu thuẫn) → PR #114 (v191).
## Lịch đã hẹn
- trig_0155i7foi6DcKYs9Mt8xcL1i: 20:00 UTC 24/12 dự phòng kiểm W.

## Chờ PG làm / quyết (hỏi khi phù hợp, đừng tự làm)
00. GitHub HẾT 2.000 phút miễn phí tháng 12 (~2.080 phút, 361 lượt từ 1/12) → mọi lượt chạy kiểm từ 14:35 UTC 24/12 không khởi động; sao lưu Chủ nhật 27/12 cũng sẽ không chạy. Hỏi PG: thêm hạn mức trả tiền (Settings → Billing) hay chờ đầu tháng; và cho merge dựa trên kiểm tại chỗ không.
0. ✓ PG ĐÃ chạy V24→V25→V26 (15/12, phien_ban_ghi_luot() = 26). PG: "xong rồi nhé".
1. ✓ PG 24/12: kiểm phien_ban_ghi_luot, đưa v196 lên Netlify, Max rows 5000, Về mặc định — PG: "làm mọi thứ rồi".
2. ✓ Sao lưu: PG 24/12 thêm 2 secret, chạy tay lần đầu xanh (run #6, bản 6,3 MB, giữ tới 24/3/2027). PG: "và oke rồi nhé".
4. Thử điện thoại thật: CHECKLIST-CHAY-THU.md §3b + Đoán từ. PG 24/12: "thử trên đt thật thì tôi không có thời gian, tính sau".
5. Game XP: chốt luật ở khu Mô phỏng (HUONG-DAN-GAME-NHAP.md). PG 24/12: "chốt luật game thì để sau đi".

## Việc mới 24/12 — PG nguyên văn: "bây giờ bạn học tập theo repo pisa-tracking, thấy có skills gì hữu dụng lôi hết về đây cài global trên mọi mặt trận và thiết kế một baseline workflow mới cho mỗi lần làm việc"
- PG nói thêm (nguyên văn): "vì app của chúng ta hơi khác nên thoải mái /superpowers:brainstorming xem cái nào oke thì cài thêm nữa và không cần phải học tập bắt chước toàn bộ, cái gì phù hợp với mình thì làm. Có cái skills gì ecc ebp gì à? nghe nói khá hay, thử coi"
- PG trả lời câu "chỗ nào mệt nhất" (nguyên văn): "Tôi đơn giản là muốn nâng cấp quá trình làm việc của chúng ta nên cho chắc chắn và hiệu quả, nhanh chóng hơn và làm tốt hơn về trải nghiệm người dùng. UI/UX có mấy skills bên đó kiểu có hẳn một kho referrence tôi nghĩ cũng sẽ cần thiết. Cài những skills phù hợp và lên baseline workflow hợp lý khi chúng ta làm việc. Idea -> brainstorm -> Planning -> Mockup (nếu cần thiết) -> code -> những bước rà check bấm thử ở góc nhìn người dùng thực tế chỉ bằng mắt, hình ảnh, thao tác (không phải góc nhìn web coder, developer). Nói chung cứ brainstorm thêm xem có những trường hợp nào cần những bước nào skills gì cho phù hợp, sau này còn phát triển gamification nữa nhé, cũng là một lưu ý. /superpowers:brainstorming"
- PG chọn (nguyên văn): "Làm theo phương án B" (B = skill `quy-trinh` gọi đầu mỗi việc; PG chỉ duyệt mockup màn mới/đổi bố cục/game; agent người dùng thử vai em/thầy cuối đợt; cài trong repo). → ĐÃ VIẾT specs/2026-12-24-skills-baseline-design.md (commit 232ffc5), PG DUYỆT (nguyên văn: "Duyệt bản thiết kế") → KẾ HOẠCH plans/2026-12-24-quy-trinh-moi.md (commit b47eb91; ghi chú dò specs/2026-12-24-skills-baseline-ghi-chu.md) → giao Q + W.
- Khi Q, W báo xong: D1 rà diff, gộp Q rồi W, npm test + goi, xoá specs/2026-12-24-tham-khao-pisa-tracking/ · D2 hai session ngắn (môi trường PG + Default) thấy đủ skill/agent, impeccable một lần · D3 PR, merge, báo thầy mẫu §6.6 + bảng đề xuất từ lượt người dùng thử đầu. Không đổi web → không tăng CACHE.

## Đợt kế tiếp (ứng viên, chờ PG chọn)
- Chưa kiểm điện thoại thật (cần PG, để sau). Gamification sau này (PG 24/12: "cũng là một lưu ý").

## Không làm / gác lại (đừng nhắc): Bảo mật (RLS, mật khẩu) · AI soạn câu hỏi · App Store. Giao diện dịu, một màu nhấn, không nhấp nháy/rung.


## Tra nhanh (grep, đừng đọc cả tệp)
| Cần | Lệnh |
|---|---|
| Mục lục BAT-DAU | `grep -n "^#" BAT-DAU-TAI-DAY.md` |
| Chín điều phải biết | `grep -n "^### 4\." BAT-DAU-TAI-DAY.md` |
| Sáu điều chốt | `grep -n -A16 "^## 4b" BAT-DAU-TAI-DAY.md` |
| Nhật ký luật (§6a-…) | `grep -n "^### " docs/nhat-ky-luat.md` |
| Bản đồ code | `grep -n "^#" CAY-CODE.md` |
| Kho thật (bảng, cột hợp lệ) | `grep -n "^## " KHO-THAT.md` |
| Hệ giao diện | `grep -n "^#" DESIGN.md` |
| Luật học chưa làm | `grep -n "V2\|L3\|L6" docs/ra-soat/2026-11-25-ra-soat-luat-hoc.md` |
| Cache hiện tại | `grep -n "CACHE" vocab-app/service-worker.js \| head -3` |
| Đặc tả các đợt | `ls docs/superpowers/specs/` |
| PR mở | `gh api repos/Pizi147/pisa-vocab/pulls --jq '.[].title'` |
