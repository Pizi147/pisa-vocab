# Bàn giao — vòng 2B · H tốc độ + GitHub xanh (23/12/2026)

Nhánh `claude/vong-2b-h-toc-do` (từ `claude/compassionate-rubin-t1n5qm` @ f97552a). Không PR, không đổi CACHE, không SQL.
Báo cáo + số đo: `docs/ra-soat/2026-12-23b-toc-do.md`.

## Đã xong (phép thử: khối "VÒNG 2B · H" cuối kiem-thu-3.js, mỗi mục đỏ → xanh)
- **A12** style.css `.nut-doc` trong dòng từ ≤ 900px: bỏ viền, lề âm. Phép thử trình duyệt dùng Lexend thật từ `kiem-thu/phong/`
  (gắn một chỗ: `phong.js` bọc `browser.newContext`), không cần mạng.
- **B15** `kiem-thu/dong-goi.js` (`npm run dong-goi`) sinh `web-dua-len-netlify/` từ `vocab-app/`. Chỉ bỏ chú thích + khoảng trắng.
  Phép thử "bản gói … khớp mã gốc" đỏ nếu quên. `npm run test:mobile:goi` = bộ trình duyệt trên bản gói.
- **A7** common.js `moMoiDung` / `dungBoDangMo`: bộ gập mở ra mới dựng dòng (Tiến độ em, trang một em). Phép thử soi dòng gọi `moHetBo` trước.
- **A8** engine3.js `_taoPhienOn`: đọc sẵn kho câu cùng vòng với trạng thái mục (tham số `dangDo`: đang có bài dở thì không đọc sẵn).
- **A11** bỏ `loadConfig()` thừa ở Tổng quan (thêm, cùng bệnh), Lớp & HS, báo cáo tuần, Trang chủ, Ôn tập em;
  `loadDueBuckets` + `docLichSuOn` chịu được hụt cài đặt. Vào bài ôn vẫn đòi đọc được cài đặt thật.
- **Nút Thử lại** ở băng "chưa ghi được ngày học" (hoc-sinh.html `ghiDauXongFlow`) giữ ngày + gói của lần ghi hụt. Tìm ra khi GitHub đỏ
  chập chờn một lần (0d92839) ở phép thử này; không dựng lại được, chỉ khớp cơ chế.
- **T6** GitHub Actions chạy thêm bộ sao lưu và bộ trình duyệt trên bản gói.

## ⚠️ Người gộp nhánh cần biết
1. Nhánh nào sửa `vocab-app/` thì sau khi gộp **phải chạy `npm run dong-goi`** rồi commit, kể cả sau khi tăng CACHE. Quên là đỏ.
2. Xung đột trong `web-dua-len-netlify/`: đừng gỡ tay. Gỡ xong `vocab-app/`, chạy lại lệnh trên, `git add web-dua-len-netlify`.
3. Lần đầu: `npm --prefix kiem-thu ci` (thêm thư viện `terser`).
4. PG cần làm MỘT LẦN: chép `config.js` sang `web-dua-len-netlify\js` (CACH-DEPLOY-NETLIFY.md) và từ nay kéo thư mục đó.

## Kiểm (đã gộp L + G từ nhánh chung @ 89012f0)
`npm test`: logic 1236 · SQL 173 · mobile 306 · sao lưu 15 — 0 lỗi; mobile trên bản gói 306/306. Ảnh sáng + tối, m390 + d1366 đã xem.

## Còn lại
- C gộp sau: merge xong chạy `npm run dong-goi`. Phép thử nào của C soi dòng từ trong bộ gập thì gọi `moHetBo` trước.

## Lệnh kiểm
`npm test` · `npm run test:mobile:goi` · `node kiem-thu/kiem-thu-3.js` · lệnh đo: cuối báo cáo.
