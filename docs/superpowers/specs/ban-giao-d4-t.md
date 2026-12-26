# Bàn giao D4-T — NB4, NB5 (đợt 4, trang thầy)

- Nhánh `claude/d4-t` (đã gộp `claude/compassionate-rubin-t1n5qm` 7323885). Không PR, không tăng CACHE, không SQL.
- Thầy 26/12: "Duyệt cả 5 màn" (nguyên văn ở kế hoạch). M1–M3 mockup xong, **M5 code xong**. Còn lại: M6 của điều phối.

## Code (M5)
| Mục | Sửa ở đâu |
|---|---|
| NB4 | `admin.html`: `nhanQuaHanBo` + `tinhTrangBo` (mới) cho dòng gập trong `renderDetail`; `badgeHanBo` bỏ, số của nó sang đầu phần mở (`.bo-chi-tiet`). CSS `.trang-thay .set-sum` 5 cột (trang em giữ 6 cột) |
| NB5 | `admin.html` `loadClasses`: `a.ten-em` gồm tên + tên đăng nhập, bỏ nút "Tiến độ" ở dòng em. CSS cuối `style.css` |

- Không đụng `hoc-sinh.html`, `common.js`, `engine3.js`.
- Phép thử: `kiem-thu/kiem-thu-d4-t.js` (14 phép "D4 NB4 / NB5 / R3 / U1–U4 / U6", gọi cuối `kiem-thu-mobile.js`). Chạy riêng: `node kiem-thu/kiem-thu-d4-t.js "NB4|NB5"`. Trên bản cũ đỏ 6/7; phép "NB4 390px" xanh cả trên bản cũ, giữ để canh.
- Phép thử cũ phải đổi vì bố cục đổi (ý canh giữ nguyên): đếm cột dòng bộ, gonHan, M3 tách mức 2 ngày (`kiem-thu.js`); hạn nói bằng chữ (`kiem-thu-2.js`); D2 A67 đọc cả phần mở (`kiem-thu-3.js`); D3 B29 đọc tên trong `a b`; thẻ em 390px đo chỗ bấm tên thay nút Tiến độ (`kiem-thu-mobile.js`).
- **Soát R3 (trước khi gộp):** số "N chưa học" ở phần mở **không thiếu**: `demNhomTu` đã tính từ `auto_qua_han` là chưa học, nên `chuaHoc` = `unfinished` (dựng cảnh trễ hạn, 12 từ chưa xong, 5 từ máy đẩy lên bậc 1: mở ra ghi "12 chưa học"). Không thêm câu thứ hai để khỏi lặp số. Phần hụt thật: bộ sắp tới hạn mà dòng gập đã có nhãn thì mở ra không có số ngày còn lại → dòng hạn nay ghi "Hạn học xong 28/12/2026 (2 ngày nữa)" (`sapToiHan`). Bỏ `title` ở nhãn quá hạn. Phép "D4 R3" (1366 + 390).
- **Người dùng thử v203 (U1–U7):**
  - U1: giao thêm từ xong gọi `sauKhiSuaTu(cur)` → ô đầu trang đếm lại ngay.
  - U2: bộ đã học xong ghi "Hạn 21/12/2026 · đã học xong", không ghi trễ hạn.
  - U3: hạn đúng hôm nay còn từ chưa học → nhãn cam "Hạn hôm nay · N từ chưa học"; có từ quá hạn thì nhãn đỏ "Hạn hôm nay · N từ quá hạn". Vẫn tối đa 2 nhãn. **Khác mockup thầy đã duyệt** (mockup: hạn chỉ là chữ thường) → nhắc khi báo thầy.
  - U4: thanh % của bộ ghi "35% mức nhớ" (CSS `::after`, không đụng `memoryBarHtml` dùng chung); dòng từ ≤ 900px (mất tiêu đề cột) cũng ghi.
  - U5 (chỉ điều tra): không thấy lỗi đếm. Dựng lại được "16 từ đến hạn cả lớp": 14 từ của bộ trễ hạn vào lịch ôn khi em mở web hoặc thầy bấm "Đánh dấu đã xong". Tải lại trang thì Tổng quan = trang lớp = tổng từng em (thử sang ngày sau: 16 = 16 = 16). Trang mở từ trước vẫn giữ số cũ tới 5 phút (`HAN_SO_LIEU`), nên hai màn nạp ở hai lúc thì lệch — có từ trước đợt 4. Cặp số 13 / 0 chưa dựng lại được đúng.
  - U6 (lỗi cũ gặp khi viết phép thử U1): Giao thêm từ có một từ đang xin nghỉ thì kho chối cả lô. Nay lệnh ghi lọc `self_retired = false`: từ đó bị bỏ qua, các từ khác vẫn giao, lời báo nói rõ mấy từ đang chờ duyệt. Trong panel, từ đó có nhãn "chờ duyệt", ô tick mờ và khoá, "Chọn tất cả" cũng bỏ qua. Luật duyệt giữ nguyên.
  - U7: phép "D3 A61 A62 A63" chờ menu hiện / ẩn (trần 5 giây) thay cho chờ cứng.
- Ảnh web thật 1366 + 390, sáng + tối: đã xem, khớp mockup.

## Xem và chụp
Tệp ở `thiet-ke/2026-12-26-dot-4/` (mở bằng trình duyệt, đổi cảnh / cỡ máy / sáng tối bằng hàng link đầu trang):

| Tệp | Cảnh |
|---|---|
| `nb4-trang-mot-em.html` | `gap` các bộ đang gập · `mo` một bộ mở ra, một bộ đã tick |
| `nb5-lop-hoc-sinh.html` | `lop-40` · `kho` (tên dài, trùng tên, đã khóa, chưa học; con trỏ bàn phím ở tên đầu) · `menu` đang mở ••• · `rong` lớp chưa có em |
| `nb4-nb5-khung.js`, `nb4-nb5-khung.css` | khung so sánh TRƯỚC / SAU, dùng chung |

```
npm --prefix kiem-thu ci
node thiet-ke/2026-12-26-dot-4/nb4-nb5-chup.js <thư mục ngoài repo> [chữ lọc: nb4 | nb5-lop-40 | -toi]
```
Ra 20 ảnh `<mã>-<cảnh>-<1366|390>-<sang|toi>.png` (~10 giây). Script tự báo lỗi nếu: tràn ngang, sai phông, sai sáng / tối, dòng bộ quá 2 nhãn, chỗ bấm tên em < 44 px. Máy tính: TRƯỚC trên, SAU dưới (đặt cạnh nhau thì chữ quá nhỏ khi xem trong cuộc trò chuyện); điện thoại: cạnh nhau.

Gửi thầy trước: `nb4-gap-1366-sang`, `nb4-mo-1366-sang`, `nb5-lop-40-1366-sang`, `nb5-kho-390-sang`.

Bản TRƯỚC vẽ bằng CSS thật + hàm thật của web (`setSummaryBadge`, `setBlockerBadge`, `setSummaryStats`, `memoryBarHtml`, `icon`); `badgeHanBo` và dòng học sinh chép từ `admin.html`. Số liệu, tên em là giả. NB4 bỏ các ô số, biểu đồ và ô lọc phía trên (không đổi) cho ảnh gọn.

## NB4 đổi gì
1. Dòng gập còn: ô tick · tên bộ · tối đa **2 nhãn** · thanh %.
   - Nhãn đỏ "quá hạn" gộp hai thứ: `Trễ hạn 2 ngày · 5 từ quá hạn` (trễ hạn của bộ + từ quá hạn ôn). Có một thì ghi một.
   - Nhãn cam "N việc cần xử lý": giữ nguyên.
2. Bộ không có nhãn nào ghi **một câu chữ thường**: "Còn 6 từ chưa học · hạn 28/12 (2 ngày nữa)", "Đã học hết 16 từ", "Chưa học từ nào · hạn 05/01", "Đã thuộc cả bộ".
3. Phần còn lại (✓ 18/18, hôm nay, chờ tới lượt, thuộc / đang học / chưa học) nằm ở đầu phần mở. Dòng chi tiết có sẵn thêm "N từ đã 2 ngày trở lên".
4. Các nhãn thẳng một cột; tên bộ dài đọc đủ trên một dòng ở 1366 px.

Cần biết khi duyệt: bộ vừa có việc cần xử lý vừa sắp tới hạn thì dòng gập chỉ hiện việc cần xử lý; hạn xem khi mở bộ (đúng lời khuyên "chỉ quá hạn, việc cần xử lý, thanh %").

## NB5 đổi gì
1. Bỏ nút "Tiến độ" ở từng dòng; nút "Tiến độ" của cả lớp ở đầu thẻ giữ nguyên. Lớp 40 em: 80 nút trong bảng còn 40.
2. Tên + tên đăng nhập là một chỗ bấm cao ≥ 44 px, vào Tiến độ của em. Điện thoại có dấu › sau tên (không rê chuột được nên phải có dấu nói là bấm được); máy tính rê chuột thì gạch chân.
3. ••• thẳng mép phải; tên đăng nhập thẳng dưới tên. Chiều cao dòng ở máy tính không đổi (67 px).
4. Tay cầm ⠿, ô Level, ••• nằm ngoài chỗ bấm tên. Đã thử trên mockup: bấm •••, đặt con trỏ vào Level thì link tên không chạy; Enter trên tên thì chạy.

**Lệch với đề bài:** Review Focus 4 nhắc "ô tick" cạnh tên em, nhưng bảng Lớp & Học sinh hiện **không có ô tick** nào (cạnh tên là ⠿, Level, •••). Không vẽ thêm vì đó là tính năng mới.

## Tham chiếu và lý do chọn
| Mẫu | Lấy gì |
|---|---|
| [Table Row Actions](https://21st.dev/@felipemenezes098/components/table-row-actions) (21st) | tên + dòng phụ bên trái, mỗi dòng chỉ một nút ••• ở mép phải → NB5 |
| [Data Table: API keys](https://21st.dev/@cnippet-dev/components/cnippet-v-data-table-7) (21st) | cùng cấu trúc với nhiều cột số → NB5 |
| [Accordion, Origin UI](https://21st.dev/@originui/components/accordion) (21st) | dòng gập: tên + một câu phụ, chi tiết ở phần mở → câu tình trạng của NB4 |
| [Task Progress Card](https://21st.dev/@emiralbayrak038/components/task-progress-card) (21st) | chỉ nhãn mức gấp mới có màu, tiến độ là thanh % → NB4 |
| [Clickable table rows are a bad idea](https://www.tempertemper.net/blog/clickable-table-rows-are-a-bad-idea) · [Adrian Roselli](https://adrianroselli.com/2023/11/dont-turn-a-table-into-an-aria-grid-just-for-a-clickable-row.html) (đọc qua kết quả tìm kiếm) | đặt link ở tên, không biến cả dòng thành nút → bấm lệch ô Level / ••• không mở nhầm |
| ui-ux-pro-max: "Compact Control Semantics", "Data-Dense Dashboard" | dùng link / nút thật, có viền con trỏ bàn phím; giữ bảng dày. Màu, phông của skill không lấy |

Một phương án cho mỗi màn: không có đánh đổi đủ lớn để vẽ hai.
