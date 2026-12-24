# Bàn giao — vòng 2B · S SQL gom số (24/12/2026)

Nhánh `claude/vong-2b-s-sql-gom-so` (từ `claude/compassionate-rubin-t1n5qm` @ 8f1532f, = main sau PR #120 + tài liệu). Không PR, không đổi CACHE.

## Đã xong
- `sql/V27-MIGRATION-GOM-SO.sql` + khối V27 trong kiem-thu-sql.js + `kiem-thu/kho-v27.js` (bản JS của 4 hàm cho kho giả + "trường thử").

## Còn lại
- Web gọi hàm (engine3.js, admin.html), KHO_CAN_BAN 27, phép thử hai đường, tài liệu, đo lại, đóng gói.

## Lệnh kiểm
`npm test` · `npm run test:mobile:goi` · `node kiem-thu/kiem-thu-sql.js`
