# Bàn giao — Rà soát 20/12 · U1 (ui-phia-em)

- Nhánh: `claude/ra-soat-2012-u1-ui-em` · không PR · điều phối `session_01QgWEDBgF91BxUx7KXDZPvA`
- Báo cáo: `docs/ra-soat/2026-12-20-ui-phia-em.md` · ảnh `docs/ra-soat/anh-2012-u1/`
- Phép thử: khối `RÀ SOÁT 20/12 ui-phia-em` cuối `kiem-thu.js` / `kiem-thu-mobile.js`

## Đã xong
- `chup-man-hinh.js`: thêm máy `t768` (chỉ khi `MAY=t768`).

## Còn lại
- soi ảnh, sửa, báo cáo

## Lệnh kiểm
- Chụp: `CHROME_PATH=/opt/pw-browsers/chromium DO=1 M360=1 MAY=m360,m390,t768,d1366 CHI=trang-chu,... node kiem-thu/chup-man-hinh.js <thư mục>`
- `node kiem-thu/kiem-thu.js` · `REQUIRE_BROWSER=1 node kiem-thu/kiem-thu-mobile.js` · cuối: `npm test`
