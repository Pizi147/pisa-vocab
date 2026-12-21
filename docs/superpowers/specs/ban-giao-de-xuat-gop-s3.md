# Bàn giao S3 — UI phía em (đề xuất gộp 20/12)

- Nhánh: `claude/de-xuat-gop-s3-ui-em` (từ 6dbbe47)
- Session điều phối: session_01QgWEDBgF91BxUx7KXDZPvA · PR: không (gộp chung sau)
- Phép thử: khối `// --- đề xuất gộp S3 <mã> ---` cuối kiem-thu.js / kiem-thu-mobile.js
- Nền: logic 1093 · mobile 281, 0 lỗi → sau S3: logic 1101 · mobile 286

## Đã xong (mỗi việc 1 commit, phép thử đỏ → xanh)
- A12 UE6: bỏ "chạm vào thẻ để lật" trên thẻ (+ CSS .fc-cham)
- A7 D5: `theoDoiBanMoi(sw)` trong hoc-sinh.html — controllerchange (chỉ khi đã có bản cũ nắm trang) → băng
  "Có bản mới — bấm để tải lại" (dùng bangCanhBao, role=status, nút Tải lại); quay lại tab → reg.update().
  icon.svg vào SHELL. CACHE giữ v192.
- B3 E4·UE2: "đã làm 20/20 từ"; bỏ câu "Còn N từ trong M mục"; loiGiuChuoi (engine3.js) → "Ôn xong là giữ chuỗi 🔥".
  Sửa 4 phép thử cũ theo chữ mới (R1#1 ×2, G1 R2#7, "HS: mục tiêu…", "giấy & mực bước 2").
- B6 UE1: `tenGoi()` 2 chữ cuối ở #home-greet (menu tài khoản giữ tên đủ). Sửa do-toc-do-trinh-duyet.js.
- B7 UE3: ô Từ nhớ tốt — dòng dưới "trên N từ của các bộ em có · …"
- B8 UE4: dạng tự do không còn nhãn/ô .m-status
- B9 UE5: bỏ #ds-sai (+ CSS), giữ #recap
- B10 UE8: mountActivity key "7" khi max-width 767px (em vẫn bấm 14/30 được)
- B11 UE9: hoc-sinh chạm "?" (hover:none) → chèn/gỡ `<p class="k-giai">` trong .kpi. admin.html giữ toast; engine3 kpi() không đổi.
- B12 UE10: #bai-dem "Câu i/N" (cả màn xong bài). Flashcard #fc-dem giữ "i/N".
- A13 UE7: match-item từ ≥ 14 chữ → .dai (.82rem, hyphens:auto, lang=en)

## Còn lại
Không.

## Kiểm cuối
- npm test: logic 1101 · sql 173 · mobile 286 · sao lưu 9 — 0 lỗi
- Ảnh (m360 + m390 + d1366, sáng + tối, 78 ảnh, không lưu repo):
  `CHI="trang-chu,tien-do,chon-dang-bai,xong-bai,lam-bai-sai,lam-bai-noi,flashcard-truoc,ban-moi" MAY=m360,m390,d1366 M360=1 node kiem-thu/chup-man-hinh.js <thư mục>`
  chup-man-hinh.js thêm 3 màn: tien-do-hoi · ban-moi · lam-bai-noi-dai

## Lệnh kiểm
`npm test` (4 bộ) · sửa style.css → `node kiem-thu/tach-css-dang-nhap.js`
