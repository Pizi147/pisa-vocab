# Bàn giao — session Q (quy trình mới)

- Nhánh: `claude/quy-trinh-q` (từ `claude/compassionate-rubin-t1n5qm`)
- Kế hoạch: `docs/superpowers/plans/2026-12-24-quy-trinh-moi.md` (phần Session Q)

## Đã xong
- Q1 (b41dd41): chép 8 skill + 7 agent, `.claude/skills/NGUON.md`, `.claude/giay-phep/`.
- Q2 (f305f47): `.claude/settings.json` khai báo plugin + `.claude/hooks/session-start.sh`.
- Q3 (d1d825d): `.claude/skills/quy-trinh/{SKILL.md,de-mau.md}` — subagent mới xếp 11/11 đúng loại.

- Q4 (1320ea6): CLAUDE.md mục "Quy trình làm việc", BAT-DAU §5 một dòng, `.gitignore` thêm `.impeccable/`.
- Đã merge `origin/claude/compassionate-rubin-t1n5qm` (b47eb91 + trạng thái mới). `npm test`: logic 1237 · SQL 173 · mobile 306 · sao lưu 15 — 0 lỗi; `npm run test:mobile:goi` 306 — 0 lỗi.

- Rà cả nhánh (reviewer mới): sửa I-1 (dấu hiệu khớp đầu tiên chỉ cho loại CHÍNH; đề chạm nhiều loại thì tách việc — vd đổi định nghĩa số trong hàm SQL = 3 + 5), cổng §3 thêm loại 2 khi đổi luật, NGUON.md bỏ tên model, `.gitignore` thêm `__pycache__/`. Người đọc mới chạy lại: 11/11 + ca tách 3 + 5 đúng. Phép thử chạy lại: 0 lỗi.
- GitHub: check `kiem-thu` đỏ vì job KHÔNG được khởi động ("recent account payments have failed or your spending limit needs to be increased") — nhánh điều phối (b47eb91, 3bcfa5e) bị y vậy. Không phải lỗi code.

## Còn lại
- Không còn việc Q. Thầy cần xử lý thanh toán GitHub Actions thì mới có GitHub xanh.
- D2 (điều phối): kiểm "session mới thấy đủ" + hai bản `impeccable` cùng tên: `~/.claude/skills/impeccable` (môi trường "PG" cài) đang trùng với `.claude/skills/impeccable` của repo — hiện giống hệt (0.1.55, `diff -rq` rỗng); sau này nâng bản repo thì bản người dùng có thể thắng.
- Chỗ spec chưa nói mà người đọc thử Q3 hỏi: bước "hỏi / soát" có bỏ ở loại 2, 3, 5, 6, 8 không; loại 2 tái hiện bằng người dùng thử thì ai gọi; thầy chốt luật loại 3 ở bước nào; loại 6 đo bằng lệnh nào (spec ghi 3G + CPU ×6, `do-toc-do-trinh-duyet.js` đang là Slow 4G ×4).

## Lệnh kiểm
- `ls .claude/skills` · `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "education vocabulary app calm" --domain style -n 3`
- `CLAUDE_CODE_REMOTE=true bash .claude/hooks/session-start.sh; echo $?` → 0
- `npm test` · `npm run test:mobile:goi`
