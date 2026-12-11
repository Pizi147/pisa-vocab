# Bàn giao — Đề xuất nhóm A (trang thầy) · 10/12/2026

- Nhánh: `claude/de-xuat-a-trang-thay` (tách từ cb50ea3 = main + tệp kế hoạch)
- Kế hoạch: docs/superpowers/plans/2026-12-10-de-xuat-dot-10-12.md (Task A1 → A5)
- PR: không tạo (điều phối gộp)
- Lệnh kiểm: `npm test` (4 bộ). Riêng logic: `node kiem-thu/kiem-thu.js` (~75 giây).

## ĐỊNH NGHĨA `demQuaHanThat` (cho D2 / V25 đối chiếu)

`vocab-app/js/engine3.js`, ngay sau `overdueSummary`:

```js
function demQuaHanThat(states, moc) {
  const s = overdueSummary(states || [], moc);
  return { boQuen: s.od, cho: s.cho };
}
```

Nói bằng lời, với mỗi dòng srs của một em (`moc = mocChoToiLuot(giuTheoDau(flow[em], visit[em]))`):
- `d = overdueDays(st)`; bỏ qua nếu `d === null` (chưa học / retire / xong bậc 5) hoặc `d === 0` (đến hạn hôm nay).
- `d > 0` và `laChoToiLuot(st, moc)` (KHÔNG auto_qua_han, và `moc.homNay` hoặc `d <= moc.n`) → `cho`.
- `d > 0` còn lại (kể cả mọi từ auto_qua_han) → `boQuen`.
- `moc.homNay` = hôm nay em có dấu flow hoặc visit; `moc.n` = số ngày liền tới hôm qua có flow/visit (tối đa 30).

**`qua_han_that` của V25 = `boQuen`**. `cho_toi_luot` = `cho`. Đây đúng là con số đường cũ của Tổng quan
(`odThat` trong `_loadOverviewThat` = od − odDs lọc `laOdCho`) — A1 KHÔNG đổi số Tổng quan.

## Đã xong
- A1 (commit sau): `demQuaHanThat`; Tiến độ (ô toàn trường, thẻ lớp, sắp lớp theo quá hạn, chip "Em bỏ quên nhiều từ",
  ô "Từ quá hạn/em" trang lớp, ô "Từ đã quá hạn" trang một em) và Lớp & HS đọc qua hàm này. Số chính = bỏ quên thật,
  phần phụ "· N chờ tới lượt". Phép thử "ĐỀ XUẤT A1".
  - Tổng quan (`_loadOverviewThat`) GIỮ cách đếm cũ (cùng định nghĩa) để D2 đổi nguồn không đụng dòng.

- A2: dòng em ở Tiến độ › một lớp: "im ắng N ngày · trừ M ngày rảnh" (imAngCua = soNgayImAng + pgStat._nghi,
  cùng nguồn docDauNgayAdmin với Lớp & HS; không thêm lượt mạng); cờ "cần nhắc" = laImAng. Phép thử "ĐỀ XUẤT A2".

- A3: badge dòng em (Tiến độ › lớp) ghi chữ "N đến hạn" · "N quá hạn" (quá hạn = odThatCua = demQuaHanThat.boQuen);
  sắp "quá hạn" theo bỏ quên thật; cột .stu-row d1366: 150px / 224px; điện thoại: hạn nằm cột giữa, được xuống dòng.
  Ô "Từ quá hạn/em" trang lớp chỉ ghi "· N chờ tới lượt" khi trung bình ≥ 1. Ảnh d1366/m390 sáng+tối đã xem.
  npm test: 1027 · 163 · 262 · 8, 0 lỗi.

## Còn lại
- A4 (phép thử đã viết, đang ĐỎ), A5.
