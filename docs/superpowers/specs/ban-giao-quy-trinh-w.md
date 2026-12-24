# Bàn giao — session W (quy trình mới: web giả + người dùng thử)
Kế hoạch: `docs/superpowers/plans/2026-12-24-quy-trinh-moi.md` (phần Session W) · spec `2026-12-24-skills-baseline-design.md` §6.3, §6.4.
Session: https://claude.ai/code/session_01QgWEDESgenTXXt2H61a6C5 · điều phối `session_01QgWEDBgF91BxUx7KXDZPvA`.

- Nhánh: `claude/quy-trinh-w` (từ `claude/compassionate-rubin-t1n5qm`). Không PR, không tăng CACHE, không sửa vocab-app/ sql/ web-dua-len-netlify/.
- Commit cuối: xem `git log -1 origin/claude/quy-trinh-w` (commit bàn giao này).

## Đã xong
- W1 web giả `kiem-thu/mo-web-gia.js` + `web-gia-canh.js` (195135c).
- W2 ngày giả (`--ngay`, POST /__ngay, `lopNgay` tách ra kich-ban-ngay.js), mạng (`--mang cham|loi`, POST /__mang), đăng nhập thật (mật khẩu abc123) (117fb9c).
- W3 skill + agent `nguoi-dung-thu`, 30 tình huống E-01..E-18, T-01..T-12 (bf44321).
- W4 lượt thử đầu 6 tình huống, 11 phút; báo cáo `docs/ra-soat/2026-12-24-nguoi-dung-thu-thu-lan-dau.md` (mục 0 tách web giả / chưa chắc / web thật). Sửa web giả: tự điền giờ mặc định như kho thật, An ≥ 20 từ đang học, không sập khi địa chỉ hỏng (e7c1376). Bấm lại ca "0/6": em ôn xong → Tổng quan "1/6 em".
- Đã gộp origin/claude/compassionate-rubin-t1n5qm (tới cf9260d).

## Còn lại
- Không còn việc của W. Kiểm cuối tại chỗ (sau gộp cf9260d): npm test logic 1242 · SQL 183 · trình duyệt 316 · sao lưu 15, 0 lỗi; test:mobile:goi 316, 0 lỗi. GitHub: bỏ điều kiện (điều phối 24/12, hết phút).
- Cho điều phối: báo cáo mục 0 đã tách web giả / chưa chắc / web thật; bảng đề xuất cho thầy lấy từ phần "web thật".

## Lệnh kiểm
- `npm --prefix kiem-thu ci` (lần đầu) · `npm run test:mobile` · `npm run test:mobile:goi` · `npm test` (4 bộ).
- Mở tay: `node kiem-thu/mo-web-gia.js --cong 8080` → in 4 địa chỉ.
- Trình duyệt trên cloud: `executablePath: "/opt/pw-browsers/chromium"` (playwright-core của kiem-thu khác bản cài sẵn).
