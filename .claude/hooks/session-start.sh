#!/bin/bash
# Cài marketplace + plugin khai báo trong .claude/settings.json cho session cloud.
# Vì sao luôn thoát 0: hook lỗi thì mỗi lần mở session đều hiện báo lỗi — thiếu plugin
# không đáng làm phiền. Máy thầy (Windows, không phải cloud) thoát ngay, không báo gì.
# Chạy lại an toàn: đã có thì bỏ qua, không gọi mạng.

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi
command -v claude >/dev/null 2>&1 || exit 0

# Cùng nguồn với môi trường "PG" — KHÔNG thêm claude-plugins-official, kẻo hai superpowers.
MARKETPLACES=(
  "DietrichGebert/ponytail"
  "obra/superpowers-marketplace"
)
PLUGINS=(
  "ponytail@ponytail"
  "superpowers@superpowers-marketplace"
)

da_co=$(claude plugin marketplace list 2>&1 || true)
for nguon in "${MARKETPLACES[@]}"; do
  grep -q "$nguon" <<< "$da_co" || claude plugin marketplace add "$nguon" >/dev/null 2>&1 || true
done

da_co=$(claude plugin list 2>&1 || true)
for p in "${PLUGINS[@]}"; do
  grep -q "> $p" <<< "$da_co" || claude plugin install -y "$p" >/dev/null 2>&1 || true
done

exit 0
