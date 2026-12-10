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
