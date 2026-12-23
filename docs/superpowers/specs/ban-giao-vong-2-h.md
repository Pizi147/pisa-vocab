# Bàn giao — vòng 2 · H máy yếu + mạng yếu (23/12/2026)

Nhánh `claude/vong-2-h-may-yeu` (từ `claude/compassionate-rubin-t1n5qm` @ e663fe1). Không PR, không đổi CACHE, không SQL.

## Đã xong (khối `// --- VÒNG 2 23/12 H may-yeu ---` cuối kiem-thu-3.js, mỗi mục đỏ → xanh)
- H1 service-worker.js: cài vỏ bằng `no-cache` (ETag) thay `reload` → lần mở đầu không tải vỏ hai lần.
- H2 engine3.js `_catVaoDem`: hạn đệm 25 giây tính từ lúc dữ liệu VỀ; đang tải thì dùng chung (trần 60 giây).
- H3 engine3.js `activitySeries`: 3 lượt nối đuôi → 1 đợt.
- H4 hoc-sinh.html `_showMyProgressThat`: gói ôn / trạng thái mục / chuỗi / danh sách từ xuất phát cùng lúc.
- H5 hoc-sinh.html `henGioTiep`: tab ẩn thì đồng hồ 5 giây đứng.
- Máy đo `kiem-thu/do-toc-do-trinh-duyet.js`: thêm `MANG=3g CPU=6 MAY_YEU=1 BUOC=…` (khối JS dài, bộ nhớ, byte máy chủ thật gửi).

## Kiểm
`npm test`: logic 1124 · SQL 173 · mobile 292 · sao lưu 13 — 0 lỗi (5 phép thử mới, đều đỏ trên bản cũ).
Báo cáo + bảng số đo + 5 đề xuất: docs/ra-soat/2026-12-23-may-yeu.md. Không màn nào đổi hình, không sửa style.css.

## Còn lại
- Không. Gộp xong nhớ tăng CACHE (H1 nằm trong service-worker.js).

## Lệnh kiểm
`node kiem-thu/kiem-thu-3.js` · `npm test` · lệnh đo: cuối báo cáo.
