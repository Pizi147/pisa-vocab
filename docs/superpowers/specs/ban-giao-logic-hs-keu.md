# Bàn giao — sửa logic "học sinh kêu" (09/12/2026)

- Nhánh: `claude/sua-logic-hs-keu` · Điều phối: session_01QgWEDBgF91BxUx7KXDZPvA
- Lệnh kiểm: `cd kiem-thu && npm ci && cd .. && npm test` (4 bộ, 0 lỗi)

## Đã xong
- Nền: 1 lỗi sẵn (KHO-THAT §8 chưa kể SOI-HOC-SINH-KEU.sql) → đã thêm vào danh sách file chỉ đọc.

## Trạng thái: XONG phần việc code (09/12)
- npm test: logic 993/993 · SQL 154/154 · mobile 255/255 · sao lưu 8/8. Ảnh chụp sáng/tối đã xem.
- Đã push, đã báo điều phối. Không PR, không tăng CACHE.

## Còn lại
- Chờ PG chọn phương án ở báo cáo `2026-12-09-logic-hs-keu.md` §4; chờ kết quả SOI-HOC-SINH-KEU.sql thật.

## Nhật ký (cập nhật 09/12)
- Đã có `kiem-thu/mo-phong-hs-keu.js` (công cụ, không nằm trong npm test): cắt phần khai báo kho giả
  của kiem-thu.js, đồng hồ giả cả Node lẫn jsdom, em s1 làm HẾT ôn mỗi ngày 21 ngày. Chạy:
  `node kiem-thu/mo-phong-hs-keu.js` (biến KB=mot-lan|dan, TU_MOI_BO, TI_LE_SAI, SO_NGAY).
- Kết quả đầu: em chăm 30 từ/bộ → chuỗi đủ mọi ngày trừ ngày 1; vượt trần 50 vào thứ Sáu
  (54 đến hạn → 4 dồn) → thứ Bảy "Quá hạn 1 ngày: 4" — LUẬT (trần 50), không phải lỗi.
- Nghi lỗi thật #1: `activitySeries` (biểu đồ 1 em) `ranh: ranhSet.has(d) && !cnt[d]` — ngày rảnh mà
  em có làm câu thì ô "Đạt chuỗi" KHÔNG tính, trong khi chuỗi trang chủ (getStudentActivity) tính.
  Trái §4b-3 + rà soát 25/11 V1. Chưa viết phép thử.
- SOI-HOC-SINH-KEU.sql đếm phiên flashcard vào "buoi_mo" → "mở buổi mà 0 câu = web ghi hụt" sai với thẻ.

## Đã sửa (commit sau mục này)
1. `activitySeries`: `ranh` bỏ điều kiện "0 câu" → ô "Đạt chuỗi" biểu đồ = chuỗi trang chủ. Gạch ngày rảnh
   chỉ vẽ cho ngày 0 câu (`ranhKhongCau`). Phép thử: "ngày rảnh có làm câu: chuỗi biểu đồ = chuỗi trang chủ".
2. Buổi ôn vắt qua 0h: `reviewBucketStatus` trả `daQuaNgay`; `trangThaiMucOn` cho ngày đã qua: mục hôm nay
   1 lượt là đủ. Phép thử: "buổi ôn vắt qua nửa đêm có câu sai: vẫn ghi dấu chuỗi cho ngày của buổi".
   Mô phỏng trước sửa: GIO=23:40 QUA_DEM=1 → chuỗi trang chủ = 1 suốt 21 ngày.
3. Kho giả kiem-thu.js: lượt đầu ngày so theo ngày VN (trước cắt UTC → sai trước 7h sáng).
4. SOI-HOC-SINH-KEU.sql: tách buổi thẻ (buoi_the, the_lat), thêm ma_em/username (lộ tài khoản trùng tên).
5. Lời 'xong' (`xongThiLamGi`) + ghi chú mục od1 nói rõ phần vượt trần 50 (luật giữ nguyên).
6. Báo cáo + đề xuất: `docs/superpowers/specs/2026-12-09-logic-hs-keu.md`; BAT-DAU §4b-3 + mục 6a-hs-keu-09-12; CAY-CODE.
7. Chữ thẻ ghi nhớ: 'Thẻ chỉ để xem, chưa tính là ngày học' (màn chọn thẻ + fcFinish). Mô phỏng sai 50%: không buổi nào kẹt.
