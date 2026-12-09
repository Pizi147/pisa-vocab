# Bàn giao — Rà soát R1: lịch ôn (SRS) và khối lượng mỗi ngày

- Nhánh: `claude/ra-soat-r1-lich-on` (CHỈ ĐỌC — không sửa code web/SQL) · không PR
- Điều phối: session_01QgWEDBgF91BxUx7KXDZPvA
- Báo cáo: `docs/ra-soat/2026-12-09-ra-soat-lich-on.md`

## Đã xong
- Đọc luật (§4.5*, §4b, §7, 6a-3b, rà soát 25/11, đợt 09/12). `npm test` nền 0 lỗi.
- Mở rộng `kiem-thu/mo-phong-hs-keu.js`: VANG, CHI_BT, BT_MOI_NGAY, GON, KQ_JSON, cột "thầy" (chiaTuTheoTran trước khi em mở web),
  vá kho giả thiếu vế V16 `tu_dong_cu` (KHO_GIA_V15=1 để thấy lỗi kho giả). Thêm `kiem-thu/mo-phong-r1.js` (3 tình huống).
- 10 kịch bản (28 + 70 ngày), báo cáo 8 mục, gửi điều phối.

## Còn lại
- Chờ PG chọn mục 1, 2, 4, 6, 7. Mục 3, 5, 8 đề xuất sửa luôn (đợt code sau, có phép thử đỏ mô tả trong báo cáo).

## Lệnh kiểm
- `cd kiem-thu && npm ci && cd .. && npm test`
- mô phỏng: xem khối "Lệnh" trong báo cáo; `node kiem-thu/mo-phong-r1.js`
