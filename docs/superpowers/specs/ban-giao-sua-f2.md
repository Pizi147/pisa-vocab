# Bàn giao — đợt sửa F2 (số liệu hai trang) — 09/12/2026

- Nhánh: `claude/sua-f2-so-lieu` (từ 1b8f9bf). KHÔNG PR, KHÔNG tăng CACHE.
- Điều phối: session_01QgWEDBgF91BxUx7KXDZPvA. Song song: F1 (phía học sinh: nghĩa khi sai, loadSetBundle, ghi lượt Bỏ qua, conThieuCua) — tránh.
- Phép thử mới: khối riêng `// SỬA F2 — SỐ LIỆU HAI TRANG` trong `kiem-thu/kiem-thu.js`.

## Việc (mỗi lỗi: thử đỏ → sửa một chỗ dùng chung → xanh)
| # | Lỗi | Trạng thái |
|---|---|---|
| 1 | R2#2 chuỗi biểu đồ/bản in | XONG — drawActivity truyền `opts.chuoi` (getStudentActivity) vào chartKpis; duLieuBaoCao dùng act.streak |
| 2 | R2#3 chờ tới lượt | XONG — trang em: ô Cần ôn = demConLaiTong(layBuckets) + bk.hoanLai; trang thầy: `choToiLuot` (dấu flow/visit) cho ô đến hạn/quá hạn + bản in. CÒN: Tổng quan "quá hạn/em", báo cáo tuần "Đang nợ" vẫn đếm thô |
| 3 | R2#9 chuỗi >91 ngày | XONG — layNgayRanh(…, "2000-01-01") trong _getStudentActivityThat |
| 4 | R2#10 im ắng | XONG — `soNgayImAng`/`laImAng` (engine3) cho Tổng quan (ô + Em cần chú ý) · Tiến độ (`imAngCua`, pgStat._nghi) · báo cáo tuần; ô "Lần làm bài gần nhất". CÒN: tab Lớp & HS chưa trừ (thêm lượt đọc = vượt trần 8 lượt) |
| 5 | R1#3 từ nợ sau "Đã xong"/dời hạn rơi QH1/QH2 | XONG — `laTuNoHomNay` (engine3) dùng ở bucketOf + chiaTuTheoTran |
| 6 | R1#5 tinhTonDong thiếu từ bộ quá hạn chưa có dòng srs | XONG — `dongEpNo` (engine3) dùng ở loadReviewBundle + tinhTonDong; ô tick dòng tạm bị khoá |
| 7 | R3#11 KHO-THAT §0/§4 | XONG — bỏ số bản, chỉ cách hỏi kho + phép thử |

## Lệnh kiểm
`cd kiem-thu && npm ci && cd .. && npm test` · nhanh: `node kiem-thu/kiem-thu.js`

## Đang ở đâu (cập nhật trước lượt kiểm dài)
- 7/7 lỗi xong, mỗi lỗi một phép thử `F2 · …` (khối "SỬA F2" cuối kiem-thu.js, nạp trang sạch F/FA riêng). CAY-CODE.md đã cập nhật.
- `npm test` 4 bộ 0 lỗi (logic 1002 · sql 154 · mobile 255 · sao lưu 8); ảnh `CHI=tien-do,quan-tri-mot-em MAY=d1366,m390` đã xem sáng + tối (thêm màn `quan-tri-mot-em` vào chup-man-hinh.js).
- Nhãn "bỏ quên" trên THẺ BỘ (trang em + dòng bộ trang thầy) vẫn đếm thô — ngoài phạm vi "ô số".
- Còn lại (ghi cho điều phối): tab Lớp & HS chưa trừ ngày rảnh (thêm docDauNgayAdmin = 9 lượt > trần 8); Tổng quan "quá hạn/em" + báo cáo tuần "Đang nợ" vẫn đếm cả phần chờ tới lượt.
