# Bàn giao — session W (quy trình mới: web giả + người dùng thử)
Kế hoạch: `docs/superpowers/plans/2026-12-24-quy-trinh-moi.md` (phần Session W) · spec `2026-12-24-skills-baseline-design.md` §6.3, §6.4.
Session: https://claude.ai/code/session_01QgWEDESgenTXXt2H61a6C5 · điều phối `session_01QgWEDBgF91BxUx7KXDZPvA`.

- Nhánh: `claude/quy-trinh-w` (từ `claude/compassionate-rubin-t1n5qm`). Không PR, không tăng CACHE, không sửa vocab-app/ sql/ web-dua-len-netlify/.
- Commit cuối: (cập nhật khi commit)

## Đã xong
- W1 web giả `kiem-thu/mo-web-gia.js` + `web-gia-canh.js` — commit 195135c, test:mobile + goi 313/313.
- W2 ngày giả (`--ngay`, POST /__ngay, `lopNgay` tách ra kich-ban-ngay.js) + mạng (`--mang cham|loi`, POST /__mang) + đăng nhập thật (mật khẩu abc123) — đang chạy npm test + goi.
- W3 nháp: `.claude/skills/nguoi-dung-thu/{SKILL,tinh-huong}.md`, `.claude/agents/nguoi-dung-thu.md`.

## Còn lại
- W2 chờ kiểm xanh · W3 kiểm grep · W4 chạy thử lần đầu + báo cáo · merge nhánh điều phối · GitHub xanh · báo điều phối.

## Lệnh kiểm
- `npm --prefix kiem-thu ci` (lần đầu) · `npm run test:mobile` · `npm run test:mobile:goi` · `npm test` (4 bộ).
- Mở tay: `node kiem-thu/mo-web-gia.js --cong 8080` → in 4 địa chỉ.
- Trình duyệt trên cloud: `executablePath: "/opt/pw-browsers/chromium"` (playwright-core của kiem-thu khác bản cài sẵn).
