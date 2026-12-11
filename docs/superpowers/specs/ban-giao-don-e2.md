# Bàn giao E2 — V2 (từ mới trong tuần) + mất mạng giữa bài

- Nhánh: `claude/don-e2-v2-mat-mang` · Điều phối: session_01QgWEDBgF91BxUx7KXDZPvA
- Kế hoạch: docs/superpowers/plans/2026-12-11-don-viec-con-lai.md mục E2
- Luật: commit + push sau mỗi bước · không PR · không tăng CACHE · npm test 4 bộ 0 lỗi.

## Thiết kế V2 (đã chốt trong session)
- Cờ đi qua `p_srs.tu_moi` (khoá thêm trong jsonb) → KHÔNG đổi chữ ký `ghi_luot_tra_loi_v15`;
  kho cũ (≤ V25) đọc khoá cố định nên bỏ qua khoá lạ → web mới chạy được trên kho cũ.
- V26: cột `question_attempts.tu_moi boolean` (null = dòng cũ/web cũ). Hàm ghi: lượt đầu ngày lưu
  `p_srs.tu_moi`, lượt thường lưu false (khi có khoá).
- `demTuMoiTuanNay`: đọc thêm cột `tu_moi` (thiếu cột → 42703 → `_coCotTuMoi=false`, đọc như cũ).
  Từ có cờ (true/false) theo cờ; từ cờ null đếm luật cũ.

## Đã xong
- (đang làm)

## Còn lại
- Việc 1 V2 · Việc 2 mất mạng giữa bài.

## Lệnh kiểm
- `npm test` (4 bộ). Nền trước khi sửa: (đang chạy)
- Ảnh: `CHI=mang-loi,lam-bai MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục tạm>`
