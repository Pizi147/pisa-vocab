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
