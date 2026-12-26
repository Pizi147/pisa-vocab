# Bàn giao D4-T — mockup NB4, NB5 (đợt 4, bước M1–M3)

- Nhánh `claude/d4-t` từ `claude/compassionate-rubin-t1n5qm` (937523a). Không PR, không tăng CACHE, **không sửa `vocab-app/`**.
- Đang ở: xong M3, **chờ thầy duyệt mockup**. Còn lại: M5 (code + phép thử `D4 NB4:`, `D4 NB5:`).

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

## Ghi cho M5 (sau khi duyệt)
- CSS cần chép nằm trong khối `<style>` "PHẦN ĐỔI CỦA NB4 / NB5" của hai tệp HTML (bỏ tiền tố `.sau`). `.set-sum` có luật 6 ô ghi trong `style.css`: bỏ `.s-stat` khỏi dòng gập thì còn 5 cột.
- `.set-sum` dùng cả ở `hoc-sinh.html` (trang em): CSS mới phải giới hạn trong `.trang-thay`, chỗ sửa HTML là `renderDetail` của `admin.html`. `setSummaryBadge` dùng chung với trang em: viết nhãn mới trong `admin.html`, không sửa `engine3.js`.
- Mockup coi "chưa học" = "chưa học xong". Web thật có hai số khác nhau (`chuaHoc` theo bậc, `unfinished` theo hạn, lệch khi máy tự đẩy từ lên bậc 1): câu tình trạng và nhãn trễ hạn phải dùng `unfinished`; hai số khác nhau thì phần mở ghi thêm "N chưa học xong".
- NB4 ở 390 px đã xem bằng mắt trên mockup: không tràn ngang, 2 nhãn xuống hai hàng.
- Phép thử cũ có thể tìm nút "Tiến độ" trong dòng em hoặc nhãn ở dòng gập → grep `kiem-thu/` trước.
