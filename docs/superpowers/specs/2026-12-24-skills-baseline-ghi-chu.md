# Ghi chú dò skill (24/12) — nháp, CHƯA phải bản thiết kế, PG chưa duyệt

Lời PG: xem `docs/trang-thai.md` mục "Việc mới 24/12".

## Hiện có
- Môi trường cloud "PG" (setup script): ponytail, superpowers (obra), impeccable 4.13.1 → mọi session cloud trong môi trường này, mọi repo.
- Repo pisa-vocab: `.claude/settings.json` chỉ có hook compact. Không khai báo plugin, không `.claude/skills`. Session ở môi trường khác / máy PG có thể thiếu.
- Tài khoản claude.ai: superpowers (plugin đồng bộ), các skill Anthropic (docx, pdf…), vocab-lookup-*.

## pisa-tracking (Pizi147/pisa-tracking, clone /home/user/pisa-tracking)
- Lấy được: `karpathy-guidelines` (MIT, 8K) · `unslop` (CC BY 4.0, 1,5 MB, bước soát cuối giao diện) · ý "người dùng bấm thử" (`nguoi-dung-bam-thu` skill + agent) → làm lại cho vai thầy / em · khai báo plugin trong `.claude/settings.json` + `hooks/session-start.sh` cài plugin cho session cloud.
- Không hợp: luật nghiệp vụ trung tâm, mockup 1440, tuyến `thiet-ke` (chỉ ở máy PG, cần kiem.mjs), các skill họ đã cấm (ui-ux-pro-max, claude-frontforge, frontend-design*, frontend-ui-engineering, web-design-guidelines, ui-canvas).

## ECC (github.com/affaan-m/ecc, v2.2.3, MIT): 329 skill · 72 agent · 99 lệnh
- Cài cả bộ (plugin ecc@ecc): KHÔNG — danh sách skill rất dài trong mọi session, trùng superpowers (tdd, verification, plan), phần lớn cho stack khác (React, Python, Go, video…), hook runtime riêng. ECC tự khuyên cài chọn lọc.
- Ứng viên hợp: `postgres-patterns` (8K) · `database-migrations` (32K) · agent `database-reviewer` (SQL Vxx Supabase) · `click-path-audit` (nút bấm làm hỏng trạng thái của nhau) · agent `silent-failure-hunter` (lỗi bị nuốt) · `accessibility` (WCAG 2.2, điện thoại).
- Cân nhắc: `santa-method` (2 người soát độc lập trước khi giao — chữ cho em, đổi luật học) · `council` (4 góc nhìn cho quyết định có đánh đổi) · ý `living-docs-governance` (vai từng tài liệu: luật / bản đồ / trạng thái / lịch sử).
- Bỏ: verification-loop, tdd-workflow, intent-driven-development, search-first (trùng superpowers / ponytail) · strategic-compact (đã có luật compact) · gateguard, continuous-learning-v2, delivery-gate (hook runtime ECC) · make-interfaces-feel-better, design-system, frontend-* (trùng impeccable / unslop) · browser-qa (cloud không vào được Netlify).
- "ebp": không tìm thấy skill nào tên vậy.

## Sau khi PG nói "vì sao" (24/12): chắc chắn · nhanh · trải nghiệm người dùng tốt · kho tham chiếu UI/UX · luồng Ý tưởng → brainstorm → kế hoạch → mockup (nếu cần) → code → bấm thử như người dùng (mắt, ảnh, thao tác) · game sau này
- Kho tham chiếu: `ui-ux-pro-max` (pisa-tracking, 3,1 MB dữ liệu tra bằng python: 79 phong cách, 192 bảng màu, 74 cặp phông, 119 luật UX, biểu đồ) + 21st MCP (đã nối, dùng được trên cloud: mẫu giao diện thật). DESIGN.md vẫn thắng.
- impeccable 4.13.1 có: shape, craft, critique, audit, polish, clarify, onboard, delight, harden, adapt, quieter, distill.
- Bấm thử: chup-man-hinh.js đã có kho giả CÓ DỮ LIỆU + đăng nhập giả (localStorage) → cần thêm chế độ "giữ web giả mở" cho agent tự bấm.
- Game (sau): ứng viên `gamification-loops` (omer-metin/skills-for-antigravity: có patterns / sharp_edges / validations, chú trọng không thao túng). `gamified-app` (nexu-io/open-design) KHÔNG hợp (nền tối rực, trái DESIGN.md).
- Phương án đưa PG: A nhẹ (skill + 1 trang quy trình, PG chỉ nghe báo) · B cổng duyệt đúng chỗ (skill điều phối `quy-trinh` phân loại việc → bước + skill; PG chỉ duyệt mockup màn mới / game; agent "người dùng thử" vai thầy / em trước khi gộp) — KHUYÊN · C chặt như pisa-tracking (PG duyệt mockup + ảnh mọi PR giao diện, hook chặn).
