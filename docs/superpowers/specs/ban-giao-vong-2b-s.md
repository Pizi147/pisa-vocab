# Bàn giao — vòng 2B · S SQL gom số (24/12/2026)

Nhánh `claude/vong-2b-s-sql-gom-so` (từ `claude/compassionate-rubin-t1n5qm`, đã gộp lại nhánh ấy). Không PR, không đổi CACHE.
Báo cáo + số đo: `docs/ra-soat/2026-12-24-sql-gom-so.md`. Luật giữ: `docs/nhat-ky-luat.md` §6a-v27.

## Đã xong
- `sql/V27-MIGRATION-GOM-SO.sql`: `srs_gon` · `tu_sap_het_cau` · `luot_theo_tu` · `tu_cua_bo` (chỉ đọc), `phien_ban_ghi_luot()` = 27.
- Web: engine3.js `docSrsGon` · `docSapHetCau` · `docLuotTheoTu` · `docTuCuaBo`, đường lui nằm trong từng hàm. KHO_CAN_BAN 27, `KHO_BAN_CHI_TOC_DO` có 27.
- admin.html: chuông, Tồn đọng, Lớp & HS, Tiến độ, trang một em, bản in. Tiến độ bỏ nhịp hai (`_coThuoc`, `thuocHT` không còn).
- `kiem-thu/kho-v27.js`: bản JS của bốn hàm cho kho giả + trường thử 16 em. Sửa file SQL thì sửa cả đây, phép thử SQL canh.
- KHO-THAT §4 + §8, HUONG-DAN-CHAY-SQL, CAY-CODE, BAT-DAU.

## ⚠️ Người gộp nhánh cần biết
1. Tăng CACHE xong chạy `npm run dong-goi`, commit `web-dua-len-netlify/`.
2. PG phải chạy file V27. Đưa web lên trước hay chạy V27 trước đều được.
3. Mọi vòng đếm trên `docSrsGon().rows` phải cộng `r.n || 1`.

## Còn lại
- PG chạy V27 → sửa dòng V27 ở KHO-THAT §8 (⏳ → ✅) và đầu HUONG-DAN-CHAY-SQL.md.

## Lệnh kiểm
`npm test` · `npm run test:mobile:goi` · `node kiem-thu/kiem-thu-sql.js` · `node kiem-thu/kiem-thu-2.js`
