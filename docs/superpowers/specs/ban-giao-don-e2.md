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
- Việc 1 V2: V26-MIGRATION-TU-MOI-TRONG-TUAN.sql (+ sửa dòng coalesce thừa `lan_quen_cuoi` trong `hoan_tat_bac_5`
  của V24 — vô hại vì web chỉ gửi khoá khi có giá trị, hành vi không đổi) · HUONG-DAN-CHAY-V26.md · KHO-THAT §8 ·
  engine3 KHO_CAN_BAN 26, KHO_BAN_DOI_LUAT {24,26} · phép thử kiem-thu.js (2) + kiem-thu-sql.js (5).
- Việc 2 mất mạng giữa bài: đường ghi đã có sẵn gửi lại + biên nhận + giữ câu. Sửa: khung "Chưa lưu được câu này"
  nay nói lý do qua loiDeHieu, nút "Thử lại" (id #btn-luu-lai giữ nguyên); Kết thúc lượt thẻ lưu hụt → băng
  loiDeHieu + Thử lại (trước: toast không nút). Phép thử: trắc nghiệm bài tập / ôn tập / gõ-nghe + flashcard.
  Ảnh: thêm màn mang-loi-lam-bai, mang-loi-flashcard (chup-man-hinh.js).

## Còn lại
- Không. Đã báo điều phối. Thầy chạy V26 SAU V25 (HUONG-DAN-CHAY-V26.md).

## Lệnh kiểm
- `npm test` (4 bộ). Nền: 1048 · 168 · 271 · 8 → sau E2: **1054 · 173 · 271 · 8, 0 lỗi**.
- Ảnh: `CHI=mang-loi,lam-bai MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục tạm>`
