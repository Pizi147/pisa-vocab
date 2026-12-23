# Bàn giao — Vòng 2b G (trang thầy)

- Nhánh: `claude/vong-2b-g-trang-thay`. Không PR, không SQL, CACHE giữ v194.
- Đã merge L (`6d578a3`): phép thử A3 canh luôn luật hạn B1 (em vừa chuyển không nợ bộ cũ của lớp mới).
- Xong: A3 `50282ed` · A4 `c338164` · A5 `912d6d9` · A6 `6a7ad46` · A9 `fc9e32b` · A10 `8a874d9` · sửa hộp nhiều lựa chọn `68c0412`.
- Còn lại: không. Báo cáo: `docs/ra-soat/2026-12-23b-trang-thay.md`.
- Phép thử: 10 mục khối "VÒNG 2b 23/12 G" cuối `kiem-thu/kiem-thu-3.js`. Phép K2#9 đổi nút bấm (hộp Xóa lớp nay có hai lối).
- Hàm mới (admin.html): `chuyenLop` `demChuyenLop` `luuChuyenLop` · `hoiDoiTenThuMuc` `tenThuMucMoi` · `popXepLai` `luuXepLai` · `emDangHocTu`. `theoDoiBanMoi` nay ở `js/common.js`.
- Khi gộp:
  - C: hộp Xóa lớp vẫn ghi "bị bỏ gán" (chữ cũ, phép thử kiem-thu-2 đang canh) — C đổi cả hai chỗ.
  - L: `student_class_history` nay có thêm dòng khi chuyển cả lớp (old/new như đổi từng em).
  - H: `hoc-sinh.html` bớt hàm `theoDoiBanMoi`, `common.js` thêm.
- Lệnh kiểm: `npm test` · ảnh: `CHI=quan-tri-g-,quan-tri-xoa-hs MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục tạm>`
