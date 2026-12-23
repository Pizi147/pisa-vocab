# Product

<!-- impeccable:product-schema 1 -->

> Rút từ `BAT-DAU-TAI-DAY.md` (§0–§5) và spec giao diện 22/11/2026, không phỏng vấn lại PG.
> Chỗ nào nói khác `BAT-DAU-TAI-DAY.md` thì file kia đúng — sửa file này theo.

## Platform

web

## Users

- **Học sinh** của thầy PG: khoảng 33 em, 4 lớp, đang học IELTS. Mở web **mỗi ngày, chủ yếu
  trên điện thoại** (360–412px), nhiều em ở nền tối của máy, nhìn lâu trong một buổi ôn.
  Việc cần làm: vào thẳng phần ôn hôm nay, làm bài, xem flashcard, xem mình tiến tới đâu.
- **Giáo viên (PG)**: một người, **không biết code**. Dùng trang quản trị để quản lý lớp/học sinh,
  soạn bộ từ và kho câu hỏi, giao bài kèm hạn, theo dõi tiến độ. Đọc giải thích "như người tiền
  sử": câu ngắn, từ thường, nói chuyện gì xảy ra với học sinh — không thuật ngữ.

## Product Purpose

Web học từ vựng tiếng Anh cho học sinh IELTS bằng **lặp lại ngắt quãng** (SM-2 tuỳ chỉnh): máy
chọn từ đến hạn mỗi ngày, ra 9 dạng bài, chấm, ghi lịch ôn. Thành công = em ôn đều mỗi ngày,
từ leo dần lên bậc 5 ("đã thuộc"), và PG thấy ngay em nào / bộ nào cần xử lý.

## Positioning

Không phải app từ vựng chung: nội dung (bộ từ, câu luyện) do chính thầy soạn theo lớp, giao có
hạn, và web giữ đúng các luật học thầy đã chốt (trần 50 từ mỗi mục và 80 từ mỗi ngày, ép bậc 1 cho bộ quá hạn,
tự cho nghỉ sau 4 tuần, chấm chỉ hai luật…). Nhãn trạng thái phải **nói đúng sự thật** —
"null ≠ 0", mạng hỏng thì báo lỗi chứ không báo "xong hết".

## Operating Context

- Hai trang chính: `hoc-sinh.html` (em) và `admin.html` (thầy), cộng hai trang đăng nhập.
- Trang tĩnh + Supabase (PostgreSQL), không backend riêng; PG kéo-thả thư mục `web-dua-len-netlify/` (bản gói sinh từ `vocab-app/`)
  lên Netlify. Mỗi lần đổi giao diện phải tăng số cache trong `service-worker.js`.
- Chế độ sáng/tối: theo máy cho tới khi em tự bấm đổi, quyết trước khi trang vẽ (không chớp).
- Cả web tính theo giờ Việt Nam (UTC+7 cố định).

## Capabilities and Constraints

- 9 dạng bài, flashcard (chỉ lật thẻ), ôn tập 3 mục (quá hạn 2 ngày · quá hạn 1 ngày · hôm nay),
  tiến độ của em, chuỗi ngày học; quản trị: tổng quan, lớp & học sinh, bộ từ, kho câu hỏi, tiến độ (in báo cáo), cài đặt.
- Trò chơi cả lớp "Đoán từ trên trán" (`doan-tu.html`, chỉ đọc từ). Game XP mới là bản nháp, em chưa thấy.
- Sáu điều chốt ở `BAT-DAU-TAI-DAY.md` §4b là nguồn đúng duy nhất cho luật học — giao diện không
  được đổi chúng.
- HTML + CSS + JS thuần, không framework, không bước build. Toàn bộ giao diện ở
  `vocab-app/css/style.css` (token ở đầu file).
- Bốn bộ phép thử (`npm test`: logic · SQL · trình duyệt · sao lưu) phải 0 lỗi; sửa giao diện thì bắt buộc chạy bộ trình duyệt.

## Brand Commitments

- Tên: **PISA Vocab** (chữ "Vocab" màu nhấn).
- Mọi chữ giao diện, chú thích code và trả lời: **tiếng Việt**. Chú thích giải thích VÌ SAO.
- Biểu tượng là SVG nét dùng chung (`icon()` trong `common.js`), không emoji làm biểu tượng;
  emoji chỉ trong câu chữ khi là cảm xúc (🎉 khi xong bài không sai).
- Hệ hình thức hiện hành: **Giấy & Mực** (`DESIGN.md`), PG chọn 22/11/2026, thay Pop sticker.

## Evidence on Hand

- Dữ liệu thật nằm trong kho Supabase của PG; repo chỉ có dữ liệu giả cho phép thử
  (`kiem-thu/kiem-thu.js`, `kiem-thu/chup-man-hinh.js`). Không bịa số liệu học sinh thật.

## Product Principles

1. **Mỗi màn một việc chính.** Việc hôm nay + nút làm phải thấy ngay trên điện thoại, không cuộn.
2. **Gọn, ít cú bấm.** PG nhiều lần yêu cầu bỏ thứ thừa (nút gập khi chỉ một mục, nhãn lặp,
   câu hướng dẫn thừa). "Gọn" = dời vào trong, không xoá tính năng.
3. **Nhãn nói đúng tình trạng.** Màu không bao giờ là kênh duy nhất; chưa đọc được dữ liệu
   thì nói chưa đọc được.
4. **Nhìn lâu không mỏi.** Học sinh dùng hằng ngày — giao diện dịu, không chói, không rung.
5. **Chỉ số theo trung bình mỗi em**, không cộng dồn cả lớp.

## Accessibility & Inclusion

- Chữ ≥ 4,5:1 trên mọi bậc nền, viền ô nhập / nút ghost ≥ 3:1 (WCAG 1.4.11), cả sáng lẫn tối.
- Đúng/sai, bậc nhớ I–V, dải biểu đồ: luôn có chữ/ký hiệu kèm màu (đã đo cho người mù màu).
- Nút ≥ 44px trên điện thoại; chữ thân ≥ 16px; vòng focus rõ; tôn trọng giảm chuyển động;
  hộp thoại giữ focus, Esc đóng (`giuHopThoai`).
