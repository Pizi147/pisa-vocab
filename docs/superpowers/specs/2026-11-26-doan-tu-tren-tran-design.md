# "Đoán từ trên trán" — trò chơi đoán từ trên lớp — 26/11/2026

PG duyệt ("oke làm đi"). Trò chơi nghiêng máy kiểu đoán từ áp trán (thể loại chung, KHÔNG sao chép tên/giao diện app thương mại nào).

## Vì sao
PG muốn trò chơi cả lớp chơi trên lớp: một em áp điện thoại lên trán (màn hình quay ra lớp), các bạn gợi ý (tiếng Anh / tiếng Việt / động tác — lớp tự chọn), em đoán. Máy CHỈ hiện từ cần đoán.

## Thiết kế (PG duyệt)
- Trước khi chơi: chọn bộ từ (bộ em được giao / thầy chọn mọi bộ), hiện **Từ tiếng Anh / Nghĩa tiếng Việt / Trộn cả hai**, thời gian (mặc định 60 giây; 30/60/90/120), nút Bắt đầu.
- Đang chơi: xoay ngang, chữ thật to; đếm ngược 3-2-1; **gập xuống = ĐÚNG** (nền xanh nhạt thoáng qua), **ngửa lên = BỎ QUA** (nền xám), đồng hồ góc.
- Hết giờ: số từ đúng, danh sách đúng / bỏ qua (bỏ qua nhạt hơn), "Chơi lại".
- Từ xáo ngẫu nhiên, không lặp trong một lượt; hết từ thì kết thúc sớm.
- Không có cảm biến / không cho phép: 2 nút lớn Đúng / Bỏ qua.
- iPhone: `DeviceOrientationEvent.requestPermission()` gọi ngay trong cú bấm "Bắt đầu".
- **Không ghi gì vào lịch ôn hay kho** (chỉ ĐỌC từ/nghĩa).
- Dịu mắt (PG từng chóng mặt): đổi nền rất nhẹ, không nhấp nháy, không rung; tắt chuyển động khi reduced-motion.
- Lối vào: mục "Chơi đoán từ" trong menu tài khoản trang em + nút ở trang thầy.
- Tên tạm: "Đoán từ trên trán".

## Không làm
Không đổi luật học, không ghi kho, không thêm thư viện.
