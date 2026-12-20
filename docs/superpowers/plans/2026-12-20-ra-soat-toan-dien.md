# Rà soát toàn diện — 20/12/2026

Lời PG nguyên văn: "rà soát lại website, mọi ngóc ngách, mọi logic, mọi thứ, nâng cấp UI/UX nếu có thể, đưa rà đề xuất nâng cấp web luôn"

Nền: main sau PR #114 (CACHE v191), kho thật đã chạy V24→V25→V26 (phien_ban_ghi_luot() = 26).

## Cách làm chung (mọi session con)
- SỬA NGAY: lỗi rõ ràng (sai số, vỡ giao diện, chữ khó hiểu, mất dữ liệu, kẹt luồng) + nâng cấp UI/UX AN TOÀN
  (không đổi luật học, không thêm lượt mạng, theo DESIGN.md: dịu, một màu nhấn, không nhấp nháy/rung, vùng chạm ≥ 44px).
  Mỗi sửa một phép thử ĐỎ→XANH.
- ĐỀ XUẤT (không tự làm): việc đổi luật, đổi số liệu thầy xem, cần SQL mới, hay công sức lớn → báo cáo
  `docs/ra-soat/2026-12-20-<tên>.md`: bảng | # | Mức (Nặng/Vừa/Nhẹ) | Chuyện của em/thầy (trước) | Đề xuất (sau) | Công sức | Cần PG quyết? |.
- Không đụng: bảo mật (RLS, mật khẩu), AI soạn câu, App Store.
- Nhánh riêng, push sau mỗi bước, không PR, không tăng CACHE, không ghi tên model vào commit.
- npm test 4 bộ 0 lỗi; ảnh `kiem-thu/chup-man-hinh.js` d1366 + m390, sáng + tối.

## Chia việc
| Tên | Phạm vi | Model |
|---|---|---|
| R1 | Logic học phía em: SRS/bậc, 3 mục ôn + trần 80, chuỗi + 🧊 + qua 0h, từ mới tuần (V26), bài tập/flashcard/gõ/nghe/nói, ưu tiên ⚡, đã thuộc, hàng chờ, Đoán từ | Opus high |
| R2 | Logic + số liệu trang thầy: Tổng quan (V25), Tiến độ, Lớp & HS, Bộ từ, Kho câu hỏi, giao bộ/hạn, báo cáo tuần, chuông, Cài đặt, In; số nào cũng khớp phía em | Opus high |
| R3 | Dữ liệu & độ bền: hàm SQL V13–V26 đối chiếu web, ghi lượt idempotent, mất mạng/thử lại, nhiều tab, service worker/cache, sao lưu, tốc độ sau V25/V26 | Opus high |
| U1 | UI/UX phía em mọi màn (360/390/768/1366, sáng/tối, bàn phím, chữ cho HS lớp nhỏ) + nâng cấp an toàn | Opus high |
| U2 | UI/UX trang thầy + đăng nhập/đăng ký + Đoán từ + game nháp + trang in + nâng cấp an toàn | Opus high |

Gộp R1 → R2 → R3 → U1 → U2, npm test + ảnh, CACHE v192, 1 PR. Điều phối gộp 5 báo cáo thành 1 bảng đề xuất cho PG.
