# Bàn giao — đợt NÂNG CẤP G2 (trang thầy + SQL) — 10/12/2026

- Nhánh: `claude/nang-cap-g2-trang-thay` (từ cfebc7a). KHÔNG PR, KHÔNG tăng CACHE.
- Điều phối: session_01QgWEDBgF91BxUx7KXDZPvA. Song song: G1 (phía em: chuỗi bỏ qua, luyện sớm, chip chuỗi, rải hẹn) — tránh.
- Lời PG nguyên văn: "Nâng cấp hết đi".
- Phép thử: khối `// NÂNG CẤP G2` trong `kiem-thu/kiem-thu.js`, ngay trước "chờ mọi phép thử".

## Việc
| # | Việc | Trạng thái |
|---|---|---|
| 1 | L3 "hay quên" chỉ tính 30 ngày + V24 | XONG — `soLanQuen` (engine3) đọc cột `lan_quen_cuoi`; khoá vắng = kho chưa V24 → luật cũ. V24 + `HUONG-DAN-CHAY-V24.md`. `KHO_BAN_DOI_LUAT` cho chuông |
| 2 | Cờ "làm vội" trang thầy | XONG — `dauLamVoi` (admin): 7 ngày ≥20 câu, trung vị <3s & đúng <50%, hoặc bỏ qua ≥30%. Ô "Nhịp làm bài" trang một em |
| 3 | Cảnh báo trùng tên | XONG — `khoaTenHS` (admin), dòng "trùng tên với …" ở Lớp & HS |
| 4a | Lớp & HS im ắng trừ ngày rảnh (≤ 8 lượt) | XONG — bỏ lượt `sets:min` (tên bộ nhúng vào `asg:all`), thêm `docDauNgayAdmin` → vẫn 8 |
| 4b | quá hạn/em · Đang nợ · nhãn bỏ quên trừ phần chờ | XONG — `mocChoToiLuot`/`laChoToiLuot`/`overdueSummary(states, moc)` (engine3); Tổng quan, Lớp & HS, Tiến độ, báo cáo tuần chữ, thẻ bộ hai trang. (Bản in "Đang nợ" F2 đã trừ) |

## Lệnh kiểm
`cd kiem-thu && npm ci && cd .. && npm test` · nhanh: `node kiem-thu/kiem-thu.js`

## Đang ở đâu
- 4/4 mục XONG, mỗi mục có phép thử `G2 · …` đỏ trên code cũ (đã kiểm bằng git stash), xanh trên code mới.
- `npm test` 4 bộ 0 lỗi: logic 1013 · sql 161 · mobile 255 · sao lưu 8. "mốc 2 giây" đo bằng đồng hồ thật — chạy chồng việc nặng có thể nhích 8.1/8; chạy riêng Lớp & HS 5.9.
- Ảnh `CHI=quan-tri-lop,quan-tri-mot-em,quan-tri-tien-do MAY=d1366,m390` đã xem sáng + tối.
- (Đã gỡ ở V24: `srs_tat_ca` trả `lan_quen_cuoi`.) Tổng quan chưa có cờ "làm vội" (chỉ trang một em).
- PG phải tự làm: chạy V24 (`HUONG-DAN-CHAY-V24.md`). Chưa chạy thì web giữ luật cũ.

## Giao thêm 10/12 (điều phối, sau G1)
- Đã gộp nhánh G1 `claude/nang-cap-g1-phia-em` (f4d33f1). Xung đột ở `applyFirstOfDay` (giữ cả `soLanQuen` lẫn `lechNgayHen` + nhánh "sai chưa tới hạn" của G1) và khối phép thử (giữ cả hai khối).
- V24 thêm `bo_qua` vào `tom_tat_luot_theo_ngay` (G1 `cauTinhNgayHoc` đọc) và `lan_quen_cuoi` vào `srs_tat_ca` (gỡ rủi ro trang thầy xếp hàng theo luật cũ). Phép thử SQL: "V24: tom_tat_luot_theo_ngay trả thêm bo_qua", "V24: srs_tat_ca trả lan_quen_cuoi".
- npm test: 1018 · 163 · 255 · 8, 0 lỗi. "mốc 2 giây" dao động theo tải máy (Lớp & HS chuỗi chờ thật ~5 nhịp, đã đo từng lượt).
