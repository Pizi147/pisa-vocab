# Bàn giao — Đề xuất gộp 20/12 · S2 trang thầy

- Nhánh: `claude/de-xuat-gop-s2-trang-thay` (từ 6dbbe47). Không PR, không tăng CACHE, không SQL.
- Session điều phối: session_01QgWEDBgF91BxUx7KXDZPvA.
- Phép thử: khối `ĐỀ XUẤT GỘP 20/12 — S2 trang thầy` cuối `kiem-thu/kiem-thu.js` (mỗi mục `// --- ĐỀ XUẤT GỘP S2 <mã> ---`).

## Đã xong (đỏ → xanh)
| Mã | Sửa ở đâu |
|---|---|
| A6 (D3) | `common.js` `xoaLaiKhiXong`: lệnh ghi (sb.from + RPC có ghi) xoá đệm thêm 1 lần khi xong |
| A8 (T3) | `delStudent` dùng `choiceBox`: "Khoá tài khoản thay vì xoá" / "Xóa học sinh" |
| A9 (T5) | `ovCache.vaiCau` + nhóm "Mới làm vài câu" trong `moDsHocSinh` |
| A10 (T6) | `editStudent`: `#es-lop-nhac` hiện khi đổi lớp |
| A11 (T7) | Tiến độ theo bộ: "N từ đến hạn (cộng các em)" |
| B4 (T1) | `_ac.tuTreChuaMo` → ô "Từ quá hạn" thêm "N từ của bộ trễ hạn em chưa mở" |
| B5 (T2) | `.tieu-nguong` dưới tiêu đề "Em cần chú ý" (≥ 3 ngày) và "Em cần nhắc hôm nay" (≥ 1 ngày) |

## Còn lại
A14 (UT1) · A15 (UT3) · A16 (UT4) · A17 (UT5) · A18 (UT6) · B13 (UT2) · D6 (`kiem-thu/khoi-phuc.js`) · ảnh · nhắn điều phối.

## Lệnh kiểm
`npm test` (4 bộ). Ảnh: `CHI=... MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục tạm>`.
