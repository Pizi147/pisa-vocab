# Bàn giao — đề xuất gộp S4 (E7 tách bộ phép thử · D7 phép thử tốc độ · soi ảnh)

- Nhánh: `claude/de-xuat-gop-s4-tach-phep-thu` (từ c4667e3) · không PR · không đổi vocab-app/, không tăng CACHE.
- Lệnh kiểm: `npm test` · riêng bộ logic `npm run test:logic` · một phần `node kiem-thu/kiem-thu-2.js`.

## E7 — tách bộ logic (XONG)
- `kiem-thu/kiem-thu.js` = phần dùng chung (kho giả, sbMock, loadPage, check, tongKet, hàm phụ dùng chung) + phần 1.
- `kiem-thu-2.js`, `kiem-thu-3.js` chạy NỐI TIẾP phần dùng chung trong cùng phạm vi (vm, `kiem-thu/chay-logic.js`)
  → phép thử vẫn gán thẳng `RPC_BAT = true`… không đổi chữ nào trong thân phép thử.
- `chay-logic.js`: ba tiến trình song song, in bảng từng phần + dòng tổng; thiếu dòng Tổng / mã ≠ 0 = hỏng.
- Dời lên phần chung: `layChiSo`, `docApp`, `cfgGiaTri`, `CFG_OK`; gắn trang thành nhà máy: `popCauTNCua(S)`, `cfgDatCua(A)`.
- Khối "ĐỀ XUẤT GỘP S2 trang thầy" về cuối phần 2 (dùng FA/chuE1/dungEmE1 của khối F2–E1).
- Mo-phong-*.js, ra-soat-r3.js (cắt ở "// ---------- chạy ----------") vẫn chạy.

| Bộ | Trước | Sau |
|---|---|---|
| kiem-thu.js | 1119 mục · 145 giây | 969 mục · 57 giây |
| kiem-thu-2.js | — | 120 mục · 48 giây |
| kiem-thu-3.js | — | 30 mục · 46 giây |
| **Tổng (song song)** | **1119 · 145 giây** | **1119 · 57 giây** |

Tên 1119 phép thử trước/sau so khớp từng dòng (sort + diff: giống hết).

## D7 — mốc 2 giây đếm vòng (XONG)
- Bỏ `TRE_GIA` (trễ giả 25ms + bấm giờ). Thêm `VONG` + `demVong(fn, tran)` ở phần dùng chung: mọi lượt `.from()` và `rpc`
  xếp hàng, chỉ trả cả hàng (= 1 vòng) khi trang đã chạy hết việc đang dở → số vòng = độ sâu chuỗi chờ, không theo máy.
- Bản cũ bỏ sót rpc (trả ngay); nay rpc cũng là một vòng.
- Tự-kiểm trong cùng phép thử (không thêm mục): 2 lượt song song = 1 vòng; 2 nối đuôi + rpc = 3 vòng.
- Số: cũ (giây/25ms, dao động) Tổng quan 3,2 · Lớp&HS 3,4–4,0 · Bộ từ 3,6–4,0 · Tiến độ 2,1–2,6 · Trang chủ 4,1–4,4 · Ôn tập 1,2–1,3
  → mới (vòng, cố định) 2 · 1 · 2 · 1 · 3 · 1 · Mở một bộ 1. Trần vẫn 8.
- CAY-CODE.md dòng "Muốn biết một thao tác mất bao lâu": `TRE_GIA` → `demVong` (phép thử cây code bắt tên đã xoá).
## Mục 3 — ảnh hộp gợi ý hẹp (chưa làm)
