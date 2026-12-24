# Nguồn các skill / agent chép từ bên ngoài

Mỗi dòng: tên · repo · commit · giấy phép · ngày lấy · đã sửa gì. Bản gốc giữ nguyên văn; tệp giấy phép ở `.claude/giay-phep/`.
Skill tự viết (`quy-trinh`, `nguoi-dung-thu`) không có ở đây.

- karpathy-guidelines · forrestchang/andrej-karpathy-skills (`skills/karpathy-guidelines/`) · 2c606141936f1eeef17fa3043a72095b4765b9c2 · MIT · 24/12/2026 · không sửa
- ui-ux-pro-max · nextlevelbuilder/ui-ux-pro-max-skill (`.claude/skills/ui-ux-pro-max/`) · 813772fca40395c162d07851e652ce9f01d1c0f1 · MIT · 24/12/2026 · không sửa (bản này đã gọi `scripts/search.py` theo đường tương đối, không còn `${CLAUDE_PLUGIN_ROOT}`; chạy từ thư mục chứa SKILL.md hoặc gọi `python3 "$CLAUDE_PROJECT_DIR"/.claude/skills/ui-ux-pro-max/scripts/search.py`)
- impeccable · pbakaus/impeccable (`.claude/skills/impeccable/`) · a6ee310ec2cd7dd51334d47a111dd25fc38ecdef · Apache-2.0 (kèm LICENSE + NOTICE) · 24/12/2026 · không sửa
- impeccable-asset-producer, impeccable-documenter, impeccable-finish-reviewer, impeccable-manual-edit-applier, impeccable-motion-reviewer (agent) · pbakaus/impeccable (`.claude/agents/`) · a6ee310ec2cd7dd51334d47a111dd25fc38ecdef · Apache-2.0 · 24/12/2026 · không sửa (gốc đã `model: inherit`)
- unslop · heydamir/unslop (`skills/unslop/`, kèm agents / references / scripts) · 7b01aa91a3f0074dadc00d6d4b3d098ab12dcbfd · CC BY 4.0 — "unslop by Damir Sokolovsky (@heydamir)" · 24/12/2026 · không sửa (giữ dòng ghi công trong các tệp)
- postgres-patterns · affaan-m/ECC (`skills/postgres-patterns/`) · 88e768f5966094ce7ee163d205ce61c0a566ae31 · MIT · 24/12/2026 · không sửa
- database-migrations · affaan-m/ECC (`skills/database-migrations/`) · 88e768f5966094ce7ee163d205ce61c0a566ae31 · MIT · 24/12/2026 · không sửa
- click-path-audit · affaan-m/ECC (`skills/click-path-audit/`) · 88e768f5966094ce7ee163d205ce61c0a566ae31 · MIT · 24/12/2026 · thêm dòng "Áp vào pisa-vocab…" ngay dưới frontmatter
- accessibility · affaan-m/ECC (`skills/accessibility/`) · 88e768f5966094ce7ee163d205ce61c0a566ae31 · MIT · 24/12/2026 · không sửa
- database-reviewer (agent) · affaan-m/ECC (`agents/database-reviewer.md`) · 88e768f5966094ce7ee163d205ce61c0a566ae31 · MIT · 24/12/2026 · `model: sonnet` → `model: inherit`
- silent-failure-hunter (agent) · affaan-m/ECC (`agents/silent-failure-hunter.md`) · 88e768f5966094ce7ee163d205ce61c0a566ae31 · MIT · 24/12/2026 · `model: sonnet` → `model: inherit`
