# Rà soát 20/12 — R3 dữ liệu · độ bền · tốc độ

Nhánh `claude/ra-soat-2012-r3-du-lieu`. Phép thử: khối `RÀ SOÁT 20/12 du-lieu-do-ben (R3)` cuối `kiem-thu/kiem-thu.js`,
và một mục `RÀ SOÁT 20/12 R3` trong `kiem-thu/kiem-thu-sao-luu.js`. Không cần SQL mới (không có V27).

## Đã rà
- Hàm ghi lượt `ghi_luot_tra_loi_v15` bản V26 ↔ `ghiLuotNguyenKhoi`/`recordAttempt`: đủ 12 tham số, `p_srs.tu_moi`, `p_idem`,
  `p_item_index`, `p_sense_id`; các nhánh trùng lượt (biên nhận · ô câu · lượt đầu ngày) trả `trung_lap` đúng như web đọc.
- `tom_tat_tong_quan` (V25) ↔ `tomTatTongQuanJs` (đường lui), `phien_ban_ghi_luot` ↔ `KHO_CAN_BAN = 26` + chuông.
- Gửi lại sau mất mạng, hai tab, qua 0h: phép thử SQL thật (173 mục) đã phủ; tìm thêm một lỗ ở nhánh Bỏ qua (mục S1).
- Service worker: `SHELL` đủ mọi tệp 7 trang chính dùng (thiếu `icon.svg` — chỉ là biểu tượng tab), cài lỗi thì giữ bản cũ.
  `js/supabase.js` tự chứa (UMD 2.119.0), không trang nào còn gọi CDN. `css/dang-nhap.css` khớp `style.css` (phép thử có sẵn).
- Sao lưu (`sao-luu.yml`, `sao-luu.js`): đủ 20 bảng; phân trang có lỗi (mục S2).
- Bộ đệm (`bustQueryCache`, `bustQueryCacheKhaiBao`, bọc `sb.rpc`): khai báo bảng đủ; còn một khe nhỏ (đề xuất 3).
- Lỗi console khi mở mọi màn (Chromium thật, `chup-man-hinh.js` + bắt `console.error`): xem cuối báo cáo.

## Đã sửa ngay (mỗi mục một phép thử đỏ → xanh)

| # | Chuyện của em/thầy (trước) | Sau khi sửa |
|---|---|---|
| S1 | Em bấm **Bỏ qua** một từ chưa học đúng lúc mạng chập chờn: câu đã vào kho nhưng máy em không nhận được trả lời. Web gửi lại, kho báo "trùng" → em thấy lỗi đỏ "Không lưu được câu trả lời". Bấm Thử lại, tải lại trang vẫn lỗi y hệt — **em kẹt mãi ở câu đó** của buổi. Hai tab cùng bỏ qua một ô cũng dính. | Kho báo trùng biên nhận = câu đã lưu rồi → web đi tiếp bình thường, kho vẫn đúng 1 dòng (`daGhiTheoBienNhan`, engine3). |
| S2 | Sao lưu hằng tuần đọc bảng theo "trang thứ mấy". Mã dòng là ngẫu nhiên, nên em nào làm bài đúng lúc sao lưu (22h17 Chủ nhật) là trang sau lệch: bản sao lưu có **dòng trùng** (nạp lại sẽ báo lỗi) hoặc **sót dòng** khi có dòng bị xoá. | Đọc theo mốc "sau dòng cuối" — không trùng, không sót, và không còn phải đếm lại từ đầu bảng mỗi trang (`kiem-thu/sao-luu.js`). |
| S3 | Mọi lần đọc "lật trang bằng mốc" (danh sách từ, dấu thẻ, dấu ngày cả trường ở Tổng quan…) dù bảng chỉ vài trăm dòng vẫn tốn **thêm một vòng mạng chờ nối đuôi** (~250 ms trên 4G) chỉ để kiểm chứng "đã hết chưa". | Nhận về dưới 1000 dòng là hết (Supabase không bao giờ cắt dưới 1000 — nhánh đọc thường đã dựa vào đó). Bảng nhỏ: 2 vòng → 1. Bảng lớn vẫn đọc đủ (phép thử máy chủ cắt 1000/lượt, 2.350 dòng). |
| S4 | Chuông "kho thiếu file": nếu chỉ thiếu V26, chuông kể hậu quả của V24 ("hay quên tính mãi mãi") — nói sai cho thầy. | Kể đúng luật cũ của từng file còn thiếu (`KHO_LUAT_CU`). Kho thật đang đủ 26 nên hôm nay thầy chưa gặp. |
| S5 | `KHO-THAT.md` §8 còn ghi V24, V25, V26 "CHƯA chạy" — người sau đọc dễ đi dán lại. | Ghi đã chạy (PG báo 15/12). |

## Đề xuất (chưa làm)

| # | Mức | Chuyện của em/thầy (trước) | Đề xuất (sau) | Công sức | Cần PG quyết? |
|---|---|---|---|---|---|
| 1 | Vừa | Mỗi câu em trả lời phải chờ **hai vòng mạng nối đuôi**: đọc trạng thái từ, rồi mới ghi. Trên 4G yếu là ~0,5–1 giây mỗi câu trước khi sang câu sau. | Đọc trạng thái của từ **ngay lúc hiện câu** (song song lúc em đang nghĩ), bấm đáp án chỉ còn một vòng ghi. Không đổi luật chấm/lịch ôn. | Vừa (đụng `recordAttempt` + 3 chỗ gọi, cần phép thử hai tab) | Không |
| 2 | Vừa | Tổng quan đọc dấu ngày của cả trường 30 ngày (~1–2 nghìn dòng). Với "Max rows" mặc định 1000 là 2–3 vòng nối đuôi — đây là phần chậm nhất còn lại của Tổng quan. | **Cách miễn phí:** PG vào Supabase → Settings → API → "Max rows" đổi 1000 → 5000 (đã kiểm an toàn, xem `BAT-DAU-TAI-DAY.md` mục "Một nút bấm MIỄN PHÍ"). Còn chậm thì soạn V27 gom dấu ngày thành một dòng. | Nhỏ (PG bấm) · V27: vừa | **Có** (bấm Max rows) |
| 3 | Nhẹ | Lệnh ghi xoá bộ đệm **trước** khi ghi. Một lượt đọc cùng bảng chạy chen đúng lúc đang ghi có thể giữ số cũ tới 25 giây (thầy lưu xong mà ô số chưa đổi, F5 mới đúng). Chưa thấy cảnh thật. | Xoá đệm thêm một lần khi lệnh ghi xong. | Nhỏ | Không |
| 4 | Nhẹ | Gửi lại sau mất phản hồi: bộ đếm "từ mới trong tuần" phía máy em có thể thiếu 1 từ cho tới khi tải lại trang (lúc tải lại thì đếm đúng nhờ cờ V26). | Trả `tu_moi` của dòng cũ trong nhánh trùng của hàm ghi (cần V27) — hoặc để nguyên, vì tự đúng khi tải lại. | Nhỏ (SQL) | Không (khuyên để nguyên) |
| 5 | Nhẹ | Trang đang mở không biết có bản web mới: em để tab cả ngày vẫn chạy bản cũ tới khi đóng tab. Dữ liệu không mất (chuông kho + biên nhận đã che), chỉ chậm thấy tính năng mới. `icon.svg` không nằm trong vỏ offline. | Khi bản mới cài xong, hiện băng nhỏ "Có bản mới — bấm để tải lại"; thêm `icon.svg` vào `SHELL` cùng lần tăng CACHE. | Nhỏ | Không |
| 6 | Nhẹ | Sao lưu có rồi nhưng **khôi phục** vẫn là làm tay (đổi JSON → CSV, nạp từng bảng đúng thứ tự). | Thêm lệnh `node kiem-thu/khoi-phuc.js <thư mục> <bảng>` nạp lại một bảng từ bản sao lưu. | Vừa | Không |
| 7 | Nhẹ | Phép thử "mốc 2 giây" đo Tổng quan trên **đường lui** (kho chưa V25), và kho giả không có dấu ngày — con số 3–7,5/8 nhịp dao động theo độ bận của máy chạy thử, không phải theo mạng. Bật V25 trong kho giả thì số lại tăng vì kho giả tự tính trên cùng máy. | Đổi phép thử sang đếm **độ sâu chuỗi chờ** (số vòng nối đuôi) thay vì bấm giờ đồng hồ — hết dao động. | Vừa | Không |

## Lỗi console khi mở mọi màn
Chromium thật mở mọi màn của `chup-man-hinh.js` (284 ảnh: điện thoại 390 + máy tính 1366, sáng + tối), bắt cả lỗi JS lẫn `console.error`: **0 màn có lỗi**. (Bỏ qua các màn `mang-loi-*` — chúng cố ý giả mất mạng nên có lỗi là đúng.)
