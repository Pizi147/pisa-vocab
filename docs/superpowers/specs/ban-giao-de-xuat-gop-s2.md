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
| A14 (UT1) | CSS ≤ 600px: `#sd-words > tr` thành thẻ (kiem-thu-mobile) |
| A15 (UT3) | ≥ 601px: `[data-class-wrap] .tablewrap` hết overflow, `th` dính `top: var(--cao-thanh-tren)` (ResizeObserver đo thanh trên) |
| A16 (UT4) | menu ••• "▲ Lên trên / ▼ Xuống dưới" → `doiChoHS` (đang sắp kiểu khác thì về "Thứ tự đã xếp" trước) |
| A17 (UT5) | `ghiNgayBangChu`: mọi ô `type=date` có `.ngay-chu` "→ Thứ ba 22/12/2026" |
| A18 (UT6) | CSS ≤ 600px: ẩn tên bộ cuối đường dẫn + `#sd-doi-bo` |
| D6 | `kiem-thu/khoi-phuc.js <thư mục> <bảng> [--ghi]`: mặc định chạy thử; `--ghi` upsert 500 dòng/lượt theo khoá trong `BANG` (sao-luu.js). Phép thử trong `kiem-thu-sao-luu.js`. HUONG-DAN-SAO-LUU.md cập nhật |
| B13 (UT2) | bảng 5 cột (bỏ Mật khẩu; dòng mật khẩu trong ••• mọi cỡ màn); ô hoạt động một dòng, "lần cuối" vào chú thích. Lớp 40 em @1366: 106 → 67px/dòng |

## Kết quả kiểm (21/12)
`npm test`: logic 1103/1103 · SQL 173/173 · mobile 287/287 · sao lưu 13/13 — 0 lỗi.
Phép thử mới: 10 (kiem-thu.js) + 6 (kiem-thu-mobile.js) + 4 (kiem-thu-sao-luu.js) = 20.
Ảnh (sáng + tối, d1366 + m390): `docs/superpowers/specs/anh-de-xuat-gop-s2/` — 10 màn, 40 ảnh.
`chup-man-hinh.js` thêm 5 màn: quan-tri-xoa-hs, -menu-hs, -sua-hs, -ds-hoc-hom-nay, -chi-tiet-bo-han.

## Còn lại
Không. Lưu ý khi gộp: S1/S3 cũng chèn khối phép thử cuối kiem-thu.js (trước "chờ mọi phép thử") → xung đột chỗ chèn, giữ cả hai khối.

Phép thử cũ đã chỉnh theo B13: "bảng Lớp & HS đúng 5 cột", "đã thuộc" ở td:nth-child(3), GIAO DIỆN U2 (mật khẩu đọc trong menu), A5 mobile (máy tính không còn cột mật khẩu).

## Lệnh kiểm
`npm test` (4 bộ). Ảnh: `CHI=... MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục tạm>`.
