# Bàn giao R1 · logic-em (rà soát 20/12)
- Nhánh: `claude/ra-soat-2012-r1-logic-em` (từ `claude/compassionate-rubin-t1n5qm` @ 0899ff4). Không PR, không tăng CACHE.
- Phép thử: khối "RÀ SOÁT 20/12 logic-em (R1)" cuối `kiem-thu/kiem-thu.js` (em riêng sR1, luồng thật, `khoR1`, đồng hồ giả `voiDongHoR1`).
- Báo cáo: `docs/ra-soat/2026-12-20-logic-em.md` (8 đã sửa · 7 đề xuất: Vừa 4 · Nhẹ 3).

## Đã xong
1. R1#1 `demConLaiBatBuoc` — nút chính, khối Hôm nay (`veMucTieu` nhận `xong`/`con`), tab Ôn tập, ô Cần ôn, câu giữ chuỗi cùng một số.
2. R1#2 `submitAnswer` + `laLoiKhoaNgoai` (xoá câu/nghĩa/từ giữa buổi) · `ghiTuHongVaoPhien(…, viTri)` đổi ô bỏ qua `word_id` → `tu_hong`.
3. R1#3 `nhanHanHtml`: bộ 0 từ không "Trễ hạn". 4. R1#4 em mới tinh: nút chính "Bắt đầu học nhé!".
5. R1#5 `layBuckets` gói mang `_ngay`; `reviewBucketStatus` trả `ngay`; `startMode` không dùng `_rvStatus` ngày cũ.
6. R1#6 `demConLai` lượt làm lại 1 câu/từ. 7. R1#7 `_taoPhienOn` trả `chiChuaHoi`. 8. R1#8 `trangThaiMucOn`: thiếu nội dung chỉ chặn `xong`.
- Phụ: mốc treo kiem-thu.js 120s → 180s · màn ảnh `trang-chu-con-sai` · CAY-CODE.md.

## Còn lại
- Đề xuất C1–C7 trong báo cáo (chờ PG). Không còn việc code dở.

## Lệnh kiểm
`npm test` 1084 · 173 · 271 · 8 — 0 lỗi (20/12, sau khi gộp R2) · ảnh `CHI=trang-chu-con-sai,on-tap,tien-do MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <tạm>`.
