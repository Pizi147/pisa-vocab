# Rà soát & nâng cấp vòng 2 — 23/12/2026

Lời PG nguyên văn: "Rà soát và nâng cấp website tiếp nhé"
Lời PG nguyên văn (23/12, ngay sau khi giao): "nhớ là mỗi lần bấm thử và xem kế hoạch/ mockup định làm gì thì phải đứng dưới góc độ người dùng: GV/ HS nhé!"
→ Mọi lần bấm thử, mọi kế hoạch / ảnh / mockup: kể bằng chuyện của THẦY (GV) hoặc EM (HS) — họ thấy gì, bấm gì, hiểu gì, vướng ở đâu.
  Báo cáo và đề xuất viết theo cột "Chuyện của em/thầy", không viết theo tên hàm.

Nền: main sau PR #117 (CACHE v193). Kho thật đã chạy V24→V25→V26. Vòng 1 (20/12) đã soi theo MẢNG (logic em · logic thầy ·
dữ liệu · UI em · UI thầy) và làm hết bảng đề xuất gộp. Vòng 2 soi theo GÓC KHÁC để không lặp:
chuyện kéo dài nhiều ngày, công việc thật trong tuần của thầy, máy yếu, chữ & thuật ngữ, tài liệu & code.

## Cách làm chung (mọi session con)
- ĐỌC TRƯỚC: CLAUDE.md · docs/ra-soat/2026-12-20-de-xuat-gop.md · báo cáo 20/12 của mảng gần mình
  (docs/ra-soat/2026-12-20-*.md, mục "Đã kiểm, khớp" + "Đề xuất"). KHÔNG báo lại điều đã có ở đó.
- SỬA NGAY: lỗi rõ ràng (sai số, vỡ giao diện, chữ khó hiểu, mất dữ liệu, kẹt luồng) + nâng cấp AN TOÀN
  (không đổi luật học, không thêm lượt mạng, theo DESIGN.md: dịu, một màu nhấn, không nhấp nháy/rung, vùng chạm ≥ 44px).
  Mỗi sửa một phép thử ĐỎ→XANH.
- ĐỀ XUẤT (không tự làm): đổi luật, đổi số liệu thầy xem, cần SQL mới, công sức lớn → báo cáo
  `docs/ra-soat/2026-12-23-<tên>.md`: bảng | # | Mức (Nặng/Vừa/Nhẹ) | Chuyện của em/thầy (trước) | Đề xuất (sau) | Công sức | Cần PG quyết? |
  + mục "Đã kiểm, khớp" (để vòng sau khỏi soi lại).
- Phép thử: bộ logic chia 3 tệp (kiem-thu/README.md). Khối MỚI đặt cuối kiem-thu/kiem-thu-3.js
  (cần F/FA/dungEmF/chuE1 thì cuối kiem-thu-2.js), hoặc kiem-thu-mobile.js; trước "chờ mọi phép thử bất đồng bộ",
  dòng đầu khối `// --- VÒNG 2 23/12 <tên> ---`.
- Không đụng: bảo mật (RLS, mật khẩu), AI soạn câu, App Store. Tệp .sql không có dòng chú thích.
- Sửa style.css → chạy `node kiem-thu/tach-css-dang-nhap.js`.
- Nhánh riêng, commit + push sau mỗi việc, không PR, không tăng CACHE, không ghi tên model vào commit.
- Bàn giao `docs/superpowers/specs/ban-giao-vong-2-<tên>.md` (nhánh · commit · xong · còn lại · lệnh kiểm), cập nhật trước khi chạy kiểm dài.
- Xong: npm test 4 bộ 0 lỗi; ảnh `CHI=... MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục tạm>` sáng + tối các màn đã đổi;
  nhắn session điều phối (session_01QgWEDBgF91BxUx7KXDZPvA) bằng send_message: commit cuối · số phép thử · số sửa · số đề xuất (Nặng/Vừa/Nhẹ, cần PG mấy mục).

## Chia việc
| Tên | Góc soi | Model |
|---|---|---|
| K1 ngay-em | KỊCH BẢN NHIỀU NGÀY phía em, đồng hồ giả chạy 21 ngày: ngày đầu tiên · học đều · bỏ 1/2/3/5 ngày · 🧊 đóng băng · qua 0h giữa bài · bộ có hạn sắp hết / hết hạn · thầy thêm/xoá/sửa từ giữa tuần · đổi lớp · 2 máy cùng ngày (điện thoại + máy tính) · trần 80 từ/ngày · từ mới tuần 45/60 · em mới vào giữa năm. Mỗi ngày: số ở Trang chủ / Ôn tập / Tiến độ / chuỗi / chuông thầy phải khớp nhau. | Opus high |
| K2 tuan-thay | MỘT TUẦN LÀM VIỆC CỦA THẦY: lớp 40 em · bộ 200 từ · nhập hàng loạt (dán từ Word/Excel, dòng lỗi) · giao bộ có hạn cho lớp + em lẻ · theo dõi Tổng quan / Tiến độ · báo cáo tuần · In · sửa/xoá từ đang được học · khoá em · chuyển lớp · đầu học kỳ (lên lớp, xoá lớp cũ). Đếm số lần bấm cho việc hay làm, tìm chỗ vướng; số thầy thấy khớp số em thấy. | Opus high |
| H may-yeu | MÁY YẾU + MẠNG YẾU: CPU chậm 4×–6×, 3G chậm, bộ 200 từ, lớp 40 em, dữ liệu 6 tháng. Đo: thời gian tới khi bấm được, khối JS dài (> 50 ms), bộ nhớ, dung lượng tải lần đầu / lần sau, việc chạy nền (đồng hồ, lắng nghe sự kiện) khi tab ẩn. Mọi trang: em · thầy · đăng nhập · Đoán từ. | Opus high |
| C chu-thuat-ngu | CHỮ & THUẬT NGỮ & TIẾP CẬN: lập bảng thuật ngữ (bộ · mục · lượt · đến hạn · quá hạn · bỏ quên · đã thuộc · nhớ tốt · im ắng · chuỗi…) và soát mọi màn em + thầy + tài liệu dùng thống nhất; chính tả, dấu câu, giọng nói với em lớp nhỏ, lời báo lỗi có nói em/thầy làm gì tiếp; phóng chữ 200%, trình đọc màn hình, chỉ dùng bàn phím, giảm chuyển động. Đổi chữ nhỏ thì sửa; đổi tên thuật ngữ chính → đề xuất. | Opus high |
| T tai-lieu-code | TÀI LIỆU CHO THẦY + SỨC KHOẺ CODE: BAT-DAU-TAI-DAY.md, CHECKLIST-CHAY-THU.md, CACH-DEPLOY-NETLIFY.md, HUONG-DAN-*.md có còn đúng với web hiện tại, có gom gọn được (V24/V25/V26 đã chạy xong); CAY-CODE.md đúng không; code chết, hàm trùng giữa các trang, chú thích lỗi thời, tệp thừa trong vocab-app/. Xoá chỉ khi chắc chắn không ai gọi (grep + npm test). | Opus medium |

Gộp K1 → K2 → H → C → T, npm test + ảnh, CACHE v194, 1 PR. Điều phối gộp 5 báo cáo thành 1 bảng đề xuất cho PG (như 2026-12-20-de-xuat-gop.md).
