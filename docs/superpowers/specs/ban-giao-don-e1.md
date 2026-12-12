# Bàn giao — E1 trang thầy (7 điểm hoãn nhóm A)

Kế hoạch: docs/superpowers/plans/2026-12-11-don-viec-con-lai.md (mục E1). Điều phối: session_01QgWEDBgF91BxUx7KXDZPvA.
- Nhánh: `claude/don-e1-trang-thay` (từ 041857e). Không PR, không tăng CACHE.
- Phép thử: khối "ĐỀ XUẤT E1" cuối kiem-thu/kiem-thu.js, ngay trước "chờ mọi phép thử bất đồng bộ".

## Đã xong
- E1.1 chip lọc nhanh: lanCuoiEm(id) dùng chung với dòng em (imAngCua trừ ngày rảnh).
- E1.2 "đến hạn" = denHanRoi mọi màn: Tiến độ đếm cả từ chờ duyệt; dòng em ghi p.due; Lớp & HS đầu lớp ghi clsDue; thư mục trang một em ghi si.due. Sửa A3 (16 đến hạn) + M2 theo nghĩa mới. Ghi BAT-DAU §6a-don-e1.
- E1.3 odMax bỏ: choToiLuot(id).max = overdueSummary(qh, moc).max (chỉ bỏ quên thật) — dòng em, ô một em, thẻ lớp, trang lớp, sắp xếp.
- E1.4 chuông longOv: docDauNgayAdmin() thêm vào Promise.all đầu loadNotifications (đệm chung, 0 lượt mới), bỏ từ laChoToiLuot.
- E1.5 #ov-nhac: HTML tĩnh có tiêu đề + 2 khung chờ .sk-row (veNhac vẽ đè). Kèm: choToiLuot nhớ theo lượt tải (pgStat._cho) — "mốc 2 giây" Tiến độ 8.6 → 4.0 nhịp.
- E1.6 "nghỉ N ngày rảnh" một cụm (lanCuoiEm + quietCell Lớp & HS); dòng phụ Lớp & HS chỉ ghi "trừ N ngày rảnh" khi còn im ắng. Sửa regex mobile.
- E1.7 veNhac giữ textarea.ov-nhac-chep khi vẽ lại (cập nhật chữ, bỏ khi danh sách rỗng).

- Đã gộp claude/compassionate-rubin-t1n5qm (E2+E3, 8925042) vào E1 — 4d4a4e8. Xung đột duy nhất: hai khối phép thử cùng chỗ, giữ cả hai.

- npm test sau gộp: 1064 · 173 · 271 · 8, 0 lỗi. Ảnh CHI=quan-tri d1366+m390 sáng/tối: 60 ảnh, không vỡ.

## Còn lại
- Không. Chờ điều phối tăng CACHE + mở PR.
- Lưu ý: "mốc 2 giây" Tổng quan 7.5/8 nhịp (sát trần, không do E1).

## Lệnh kiểm
- `npm test` (4 bộ, 0 lỗi) · `CHI=quan-tri MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục tạm>` sáng + tối.
