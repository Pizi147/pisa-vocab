# Bàn giao vòng 2b — N (đợt A13 nội bộ)

Nhánh `claude/vong-2b-n-noi-bo`, từ main sau PR #119 (CACHE v195, không tăng). Không PR, không SQL mới.
Việc: cuối `docs/superpowers/plans/2026-12-23-lam-de-xuat-gop.md`. Lời PG: "Làm tiếp A13".

| Mã | Trạng thái |
|---|---|
| T8 modal/closeModal → common.js | xong |
| T9 bỏ #due-summary / #due-actions | xong |
| T11 xoá biến màu khối cũ | xong |
| T7 DATABASE-setup.sql bỏ danh sách dừng ở V12 | xong |
| T3 §6a → docs/nhat-ky-luat.md | xong |
| T12 dời .sql → sql/ | xong |
| T4 bỏ đường lui V12–V18 | xong |

Lệnh kiểm: `npm test` · `npm run test:mobile:goi`. Sửa vocab-app/ → `npm run dong-goi`.

Kiểm lần cuối (commit 5ce74d2): logic 1237 · SQL 173 · trình duyệt 306 · sao lưu 15 · bản gói 306, 0 lỗi.
Ảnh trước/sau các màn chính (em + thầy, 390px + 1366px, sáng + tối): y nguyên.
Báo cáo: `docs/ra-soat/2026-12-23c-noi-bo.md`. Còn lại: điều phối gộp + tăng CACHE.
