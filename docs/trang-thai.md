# Trạng thái — session điều phối "PVA Plan"
Cập nhật: 25/12/2026 · GHI ĐÈ tệp này, ≤ 80 dòng.

## Session
- Điều phối: nhánh `claude/compassionate-rubin-t1n5qm` (= main sau PR #124, 2385b73). main có PR #97–#124. Cache v199.
- Session con đợt 2: D2-E session_01QgWED9sNZo2gdUQ8bsbfsW claude/d2-e XONG 386dbc6 · D2-T session_01QgWEDBo1hRyqbbJsnK7LN8 claude/d2-t XONG 1ec7581 — cả hai ĐÃ GỘP (de45e50, CACHE v200, nhat-ky-luat 6a-so-khop-25-12). /code-review high: R1 viecTonDong, R2 duyệt đè lời rút xin nghỉ → D2-T XONG 8e46278 → ĐÃ GỘP b04843c. Kiểm v200 de45e50: logic 1314 · SQL 185 · trình duyệt 425 · sao lưu 15 · goi 425 — 0 lỗi. Người dùng thử em XONG (docs/ra-soat/2026-12-25-nguoi-dung-thu-d2-em.md) → V1–V9 gửi D2-E (chưa gộp tới khi agent thầy xong — engine3 dùng chung). Người dùng thử thầy XONG (docs/ra-soat/2026-12-25-nguoi-dung-thu-d2-thay.md) → U1–U11 D2-T XONG 722103b → ĐÃ GỘP 72539c2 (U1 U2 do web giả; chartKpis 'Câu / ngày có làm bài' đã duyệt). D2-T xong hẳn. Chờ D2-E V1–V9. Hỏi thầy khi báo: hạn nộp với từ chờ duyệt; B11 máy hỏng tiếng. Lịch dự phòng trig_013kEDd6mgjJrY4y4Fmim4vB 14:59 UTC.

## Đợt QUY TRÌNH MỚI 24/12 → PR #122 ĐÃ MERGE (không đổi web, v197; GitHub xanh)
- PG nguyên văn: "bây giờ bạn học tập theo repo pisa-tracking, thấy có skills gì hữu dụng lôi hết về đây cài global trên mọi mặt trận và thiết kế một baseline workflow mới cho mỗi lần làm việc"
- PG nói thêm (nguyên văn): "vì app của chúng ta hơi khác nên thoải mái /superpowers:brainstorming xem cái nào oke thì cài thêm nữa và không cần phải học tập bắt chước toàn bộ, cái gì phù hợp với mình thì làm. Có cái skills gì ecc ebp gì à? nghe nói khá hay, thử coi"
- PG trả lời câu "chỗ nào mệt nhất" (nguyên văn): "Tôi đơn giản là muốn nâng cấp quá trình làm việc của chúng ta nên cho chắc chắn và hiệu quả, nhanh chóng hơn và làm tốt hơn về trải nghiệm người dùng. UI/UX có mấy skills bên đó kiểu có hẳn một kho referrence tôi nghĩ cũng sẽ cần thiết. Cài những skills phù hợp và lên baseline workflow hợp lý khi chúng ta làm việc. Idea -> brainstorm -> Planning -> Mockup (nếu cần thiết) -> code -> những bước rà check bấm thử ở góc nhìn người dùng thực tế chỉ bằng mắt, hình ảnh, thao tác (không phải góc nhìn web coder, developer). Nói chung cứ brainstorm thêm xem có những trường hợp nào cần những bước nào skills gì cho phù hợp, sau này còn phát triển gamification nữa nhé, cũng là một lưu ý. /superpowers:brainstorming"
- PG chọn (nguyên văn): "Làm theo phương án B" (B = skill `quy-trinh` gọi đầu mỗi việc; PG chỉ duyệt mockup màn mới/đổi bố cục/game; agent người dùng thử vai em/thầy cuối đợt; cài trong repo). → ĐÃ VIẾT specs/2026-12-24-skills-baseline-design.md (commit 232ffc5), PG DUYỆT (nguyên văn: "Duyệt bản thiết kế") → KẾ HOẠCH plans/2026-12-24-quy-trinh-moi.md (commit b47eb91; ghi chú dò specs/2026-12-24-skills-baseline-ghi-chu.md) → giao Q + W.
- Có: skill quy-trinh (gọi đầu mỗi việc) · 8 skill + 7 agent ngoài · plugin superpowers + ponytail + hook cloud · web giả `kiem-thu/mo-web-gia.js` · skill + agent nguoi-dung-thu (30 tình huống). Spec: docs/superpowers/specs/2026-12-24-skills-baseline-design.md · kế hoạch: docs/superpowers/plans/2026-12-24-quy-trinh-moi.md.
- D2: session mới ở "PG" và "Default" đều đủ skill/agent, impeccable một bản, không lỗi hook.
- `kiem-thu.yml`: bước "cache phải TĂNG" chỉ đòi khi PR đổi `vocab-app/`.
- Web giả mô phỏng kho v26 (RPC_VER 26): PG chạy V27 xong → bật V27 trong mo-web-gia.js.

## RÀ SOÁT TOÀN BỘ 25/12 (loại 9) — PG nguyên văn: "RÀ SOÁT TOÀN BỘ WEBSITE Ở TẤT CẢ CÁC GÓC NHÌN VÀ XEM CÓ LỖI GÌ KHÔNG, DÙNG THÊM AGENT KHÁC ĐỂ XEM WEBSITE VỚI TƯ CÁCH LÀ NGƯỜI DÙNG Ở TẤT CẢ MỌI NGÓC NGÁCH CỦA WEBSITE, TẤT CẢ MỌI THAO TÁC TẤT CẢ CÁC NÚT, VÀ LÊN KẾ HOẠCH ĐỂ SỬA + NÂNG CẤP WEB"
- Kế hoạch docs/superpowers/plans/2026-12-25-ra-soat-toan-bo.md. Đợt A (ngay): click-path ×2, lỗi im lặng, giao diện, tốc độ · Đợt B (sau khi gộp E + T): 8 agent người dùng thử (4 em, 4 thầy) — thay D3 của E/T. → bảng docs/ra-soat/2026-12-25-de-xuat-gop.md → PG duyệt → chia đợt.
- Đợt A + B XONG. PR #123 (v198) ĐÃ MERGE 07:40 UTC (6aac2ad), GitHub xanh. Bảng gộp docs/ra-soat/2026-12-25-de-xuat-gop.md (I-A 80 · I-B 30 · II 20 · III 18 · IV 5 đợt) PG DUYỆT 25/12 nguyên văn: "Duyệt theo lời khuyên" → kế hoạch đợt 1 docs/superpowers/plans/2026-12-25-dot-1-sua-loi.md (E 18 · T 26, L2), giao E + T 25/12.

## Hàng chạy kiểm
- (trống). Kế: đợt 2 (L3 số khớp nhau, Phần IV bảng gộp + mục 'Để đợt 2' cuối kế hoạch đợt 1) + 9 ý (b) PG đã duyệt → kế hoạch docs/superpowers/plans/2026-12-25-dot-2-so-khop.md, giao D2-E + D2-T 25/12.

## Chờ PG làm / quyết (hỏi khi phù hợp, đừng tự làm)
A. ✓ Bảng đề xuất người dùng thử docs/ra-soat/2026-12-24-de-xuat-nguoi-dung-thu.md — PG 24/12 nguyên văn: "Duyệt theo lời khuyên" → làm A1–A10 + B1–B8 (đợt mới, đang lập kế hoạch); C xem lại sau V27.
B. Câu hỏi về sao lưu đã gửi PG trong chat 24/12 — chờ trả lời (chi tiết chỉ nói trong chat). PG "Để vậy" thì thôi, không nhắc lại.
C. 9 ý (b) sau người dùng thử đợt 1 (cuối docs/superpowers/plans/2026-12-25-dot-1-sua-loi.md) — PG 25/12 nguyên văn: "Duyệt theo lời khuyên" → đưa vào đợt 2. Nhờ thầy bấm thử "Ai đang sai câu này?" ở Kho câu trên v199.
0. Đưa v199 lên Netlify (kéo-thả web-dua-len-netlify/) + chạy sql/V27-MIGRATION-GOM-SO.sql (HUONG-DAN-CHAY-SQL, 7 bước) — nhắc PG 25/12. PG báo "xong V27" → sửa dòng V27 ở KHO-THAT §8 + đầu HUONG-DAN-CHAY-SQL, bật V27 trong kiem-thu/mo-web-gia.js (RPC_VER 26→27).
00. ✓ GitHub hết 2.000 phút miễn phí tháng 12 → PG 24/12 (nguyên văn): "tôi để public rồi, không sao, triển đê, web nội bộ vớ vẩn thôi không phải lo" → repo công khai, GitHub chạy kiểm lại được; merge #121 khi xanh. kiem-thu.yml giữ chỉ chạy ở PR + bấm tay.
0. ✓ PG ĐÃ chạy V24→V25→V26 (15/12, phien_ban_ghi_luot() = 26). PG: "xong rồi nhé".
1. ✓ PG 24/12: kiểm phien_ban_ghi_luot, đưa v196 lên Netlify, Max rows 5000, Về mặc định — PG: "làm mọi thứ rồi".
2. ✓ Sao lưu: PG 24/12 thêm 2 secret, chạy tay lần đầu xanh (run #6, bản 6,3 MB, giữ tới 24/3/2027). PG: "và oke rồi nhé".
4. Thử điện thoại thật: CHECKLIST-CHAY-THU.md §3b + Đoán từ. PG 24/12: "thử trên đt thật thì tôi không có thời gian, tính sau".
5. Game XP: chốt luật ở khu Mô phỏng (HUONG-DAN-GAME-NHAP.md). PG 24/12: "chốt luật game thì để sau đi".
- Báo trước PG: máy thầy lần đầu mở repo bằng Claude Code sẽ hỏi có tin / cài plugin (superpowers, ponytail) không.

## Đợt kế tiếp (ứng viên, chờ PG chọn)
- Làm bảng đề xuất người dùng thử (mục A ngay khi PG gật; B theo lựa chọn). Chưa kiểm điện thoại thật (cần PG, để sau). Gamification sau này (PG 24/12: "cũng là một lưu ý").

## Không làm / gác lại (đừng nhắc): Bảo mật (RLS, mật khẩu) · AI soạn câu hỏi · App Store. Giao diện dịu, một màu nhấn, không nhấp nháy/rung.

## Đợt đã xong (chi tiết ở tài liệu, đừng đọc lại nếu không cần)
- VÒNG 2B 23–24/12 ("Duyệt theo lời khuyên"): PR #119 (v195) · A13 PR #120 (v196) · B16 SQL gom số V27 PR #121 (v197). Bảng docs/ra-soat/2026-12-23-de-xuat-gop.md, kế hoạch docs/superpowers/plans/2026-12-23-lam-de-xuat-gop.md. B13 bỏ.
- RÀ SOÁT VÒNG 2 23/12 ("Rà soát và nâng cấp website tiếp nhé") → PR #118 (v194). Kế hoạch docs/superpowers/plans/2026-12-23-ra-soat-vong-2.md.
  PG 23/12: "nhớ là mỗi lần bấm thử và xem kế hoạch/ mockup định làm gì thì phải đứng dưới góc độ người dùng: GV/ HS nhé!"
- BẢN GÓI: sửa vocab-app/ hoặc tăng CACHE → `npm --prefix kiem-thu ci && npm run dong-goi`, commit web-dua-len-netlify/.
- Phép thử: kịch bản nhiều ngày kiem-thu/kich-ban-ngay.js · KHỐI PHÉP THỬ MỚI cuối kiem-thu-3.js (cần F/FA/dungEmF/chuE1 → kiem-thu-2.js) · web giả kiem-thu/mo-web-gia.js.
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
