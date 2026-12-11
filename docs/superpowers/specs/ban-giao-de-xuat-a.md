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

- A4: Tổng quan, ngay dưới 3 ô số: khối #ov-nhac "Em cần nhắc hôm nay" (veNhac). `danhSachCanNhac(students, ctx)`
  (admin.html, ctx = { imAng(id), boQuen(id), tenLop(classId) }) → ≤ 8 em { id, ten, lop, lyDo }: im ắng (laImAng, đã trừ
  ngày rảnh) HOẶC bỏ quên > 0; xếp chưa học → im ắng lâu → nhiều từ bỏ quên → tên. lyDo ghép "im ắng N ngày · N từ bỏ quên".
  Tên là liên kết openStudentProgress. Nút "Chép danh sách" → `Nhắc học hôm nay (dd/mm):\n- Tên (Lớp): lý do`; clipboard
  lỗi → ô chữ tự chép. Dữ liệu lấy từ per/dauNgay/odThat sẵn có trong _loadOverviewThat (1 dòng gọi + `nhac` trong ovCache),
  KHÔNG thêm lượt mạng (Tổng quan vẫn 14). **D2 lưu ý:** khi đổi nguồn, giữ `nhac` trong ovCache (imAng + boQuen của em).
  npm test: 1029 · 163 · 262 · 8, 0 lỗi.

- A5: Lớp & HS ≤ 600px = thẻ từng em (CSS trên HTML sẵn có): tên + "Tiến độ"/"•••" (≥ 44px) · hoạt động 7 ngày + nhãn
  im ắng · mức thuộc; không cuộn ngang. Mật khẩu/Level ẩn khỏi thẻ, thêm vào `menuHocSinh` (`.ctx-dt`, chỉ hiện ≤ 600px).
  Bỏ gợi ý "Vuốt ngang…" (.cuon-goi-y). Sửa 2 phép thử mobile cũ giả định bảng cuộn ngang (giữ ý: không tràn, tên không vỡ,
  ô Level đủ chữ — nay đo ô Level trong menu). Phép thử "ĐỀ XUẤT A5" (390 + 1366). Ảnh m390 sáng/tối + d1366 đã xem.
- CAY-CODE.md + BAT-DAU-TAI-DAY.md §6a-de-xuat-a-10-12 đã cập nhật.
- npm test cuối: 1029 · 163 · 264 · 8, 0 lỗi.

## Rà soát cuối (reviewer mới, toàn nhánh) — đã sửa
- #1 Ô "Em cần chú ý"/Việc cần làm (`_ac`, `odBy`) nay trừ phần chờ tới lượt (laChoToiLuot, dấu ngày đọc chung lượt đệm).
  Không đọc được dấu ngày → giữ cách cũ (qua3By).
- #2 `p.last` (Tổng quan `per`, Tiến độ `pgStat`) đọc đủ 30 ngày trước khi cắt 14 → em học 20 ngày trước là "im ắng 20 ngày",
  không còn "chưa học buổi nào". Số "Em im ắng" không đổi. **D2 lưu ý:** giữ `last` theo cửa sổ 30 ngày.
- #3 Dòng em Tiến độ chuyển bố cục điện thoại ở ≤ 960px (trước 720px) — máy tính bảng không bóp mất tên.
- #4 `danhSachCanNhac(students, ctx, toiDa = 8)`; Tổng quan giữ ĐỦ (`Infinity`), màn hiện 8 + "+N em nữa — có đủ trong bản chép",
  bản chép có mọi em.
- #7 Tên trong "Em cần nhắc" là vùng chạm ≥ 44px.
- Hoãn (minor): chip nhanh Tiến độ còn `quietLabel(daysSince)` thô; "đến hạn" khác nghĩa giữa các màn; `odMax` gồm cả từ chờ;
  khung #ov-nhac rỗng trước khi tải; chữ "nghỉ ngày rảnh · trừ N ngày rảnh"; ô chữ dự phòng bị vẽ lại mất;
  chuông "từ bỏ quên ≥ 7 ngày" (longOv) còn đếm cả từ chờ tới lượt.
- npm test: 1032 · 163 · 267 · 8, 0 lỗi.

## Còn lại
- Không. Chờ điều phối gộp (A → C → B → D).
