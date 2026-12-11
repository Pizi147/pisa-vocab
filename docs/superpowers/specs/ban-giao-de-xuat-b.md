# Bàn giao — ĐỀ XUẤT B (phía em, giao diện)

- Nhánh: `claude/de-xuat-b-phia-em` (từ cb50ea3, nhánh điều phối). KHÔNG PR, KHÔNG tăng CACHE.
- Điều phối: PVA Plan (session_01QgWEDBgF91BxUx7KXDZPvA). Kế hoạch: `docs/superpowers/plans/2026-12-10-de-xuat-dot-10-12.md` (Nhóm B).
- Ảnh: `docs/ra-soat/anh-de-xuat-b/` (m390 + d1366, sáng + tối).

## Đã xong (cả 5 task)
- B1 bộ 0 từ: ẩn Flashcard/Bài tập, ô tìm và chú thích I–V; hiện "Bộ này chưa có từ — thầy cô sẽ thêm sau." (`_openSetThat`, `renderSetWords`).
- B2 lỗi dễ hiểu: `loiDeHieu(e)` (engine3.js). Mọi `e.message` hiện cho em đã bỏ (chỉ còn `console.warn`). `taiMan` vẽ câu + nút Thử lại ≥ 44px trong khối; băng cảnh báo giữ.
- B3 tên bộ: `.sc-title` kẹp 3 dòng + `title` đủ tên.
- B4 chi tiết bộ: Ưu tiên / Đã thuộc vào menu ⋯ (`hangNutTu`, `.nut-them`, `.w-menu`). Esc / chạm ngoài / chọn mục đều đóng. Dòng mẫu @390 ~112px (trước ~160px).
- B5 khung chờ xám tĩnh (`KHUNG_CHO_*`), thay mọi "Đang tải..." phía em.
- CAY-CODE.md + BAT-DAU-TAI-DAY.md (mục 6a-de-xuat-b) đã cập nhật.

## Quyết định tôi tự chốt (Ruling)
1. B4 trần chiều cao dòng đặt ≤ 120px @390, KHÔNG phải ≤ 96px: dòng đủ thông tin (từ+loa+phiên âm, nhãn, nghĩa + ví dụ) thấp nhất ~112px nếu không bỏ thông tin. Muốn ≤ 96px thì phải bỏ câu ví dụ hoặc nhãn — chờ PG.
2. B1 ẩn thêm ô tìm + chú thích I–V ở bộ 0 từ (không còn gì để tìm).
3. B2 nút Thử lại có ở CẢ khối lỗi và băng cảnh báo (băng cũ giữ nguyên cho các đường khác).
4. B5 chỉ đổi khung chờ ở LẦN MỞ ĐẦU; vào lại trang chủ vẫn giữ danh sách cũ (không nháy).
5. Phép thử cũ đổi theo hợp đồng mới của B4: "hai nút Ưu tiên/Đã thuộc hai đầu" → "menu ⋯, mục ≥ 44px"; "luôn 2 ô nút" → "một nút ⋯".

## Phép thử (đỏ trước khi sửa, xanh sau)
- kiem-thu.js: `ĐỀ XUẤT B1`, `B2`, `B3`, `B4`, `B5`. kiem-thu-mobile.js: B2 (nút 44px @360), B3 (3 dòng @360), B4 (≤120px @390).
- Chưa kiểm: chạy trên điện thoại thật; mạng mất giữa chừng ở bài làm (chỉ kiểm Ôn tập, Tiến độ, chi tiết bộ, trang chủ).

## Việc PG phải làm
- Không có (không SQL). Xem ảnh, nếu muốn dòng từ gọn hơn nữa → quyết bỏ ví dụ/nhãn trên điện thoại.

## Lệnh kiểm
- Nhánh B đã gộp nhánh điều phối (A+C, d4c695e; xung đột chỉ ở kiem-thu.js + BAT-DAU-TAI-DAY.md, giữ đủ các khối).
- `npm test` → 1047 · 163 · 270 · 8 — 0 lỗi (11/12, sau gộp).
- Chưa tăng CACHE, chưa tạo PR (điều phối làm).
