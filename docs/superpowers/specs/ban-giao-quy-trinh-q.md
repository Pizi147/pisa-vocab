# Bàn giao — session Q (quy trình mới)

- Nhánh: `claude/quy-trinh-q` (từ `claude/compassionate-rubin-t1n5qm`)
- Kế hoạch: `docs/superpowers/plans/2026-12-24-quy-trinh-moi.md` (phần Session Q)

## Đã xong
- Q1 (b41dd41): chép 8 skill + 7 agent, `.claude/skills/NGUON.md`, `.claude/giay-phep/`.
- Q2 (f305f47): `.claude/settings.json` khai báo plugin + `.claude/hooks/session-start.sh`.
- Q3: `.claude/skills/quy-trinh/{SKILL.md,de-mau.md}` — subagent mới xếp 11/11 đúng loại.

## Còn lại
- Q3 kiểm 11/11, commit. Q4 CLAUDE.md / BAT-DAU §5 / .gitignore. Merge nhánh điều phối, npm test, GitHub xanh, báo điều phối.

## Lệnh kiểm
- `ls .claude/skills` · `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "education vocabulary app calm" --domain style -n 3`
- `CLAUDE_CODE_REMOTE=true bash .claude/hooks/session-start.sh; echo $?` → 0
- `npm test` · `npm run test:mobile:goi`
