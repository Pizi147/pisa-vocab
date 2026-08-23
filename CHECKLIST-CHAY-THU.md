# ✅ Checklist chạy thử trước khi deploy

Mục tiêu: bắt lỗi **trước** khi học sinh gặp phải. Làm hết khoảng **25–30 phút**.

---

## 0. Chuẩn bị (5 phút) — QUAN TRỌNG

Web chạy thử ở máy vẫn nối vào **đúng cơ sở dữ liệu thật**. Nên tuyệt đối không nghịch trên dữ liệu học sinh thật.

1. Nhấp đúp `CHAY-THU-TAI-MAY.bat` ở thư mục này. Trình duyệt sẽ tự mở trang đăng nhập.
2. Vào **Quản trị → Lớp & Học sinh**, tạo:
   - Lớp mới tên `ZZ - Lớp thử`
   - Học sinh: tên đăng nhập `test01`, mật khẩu `test123`, xếp vào lớp `ZZ - Lớp thử`
3. Vào **Bộ từ vựng**, tạo bộ `ZZ - Bộ thử`, nhập khoảng 8–10 từ, rồi **gán cho lớp `ZZ - Lớp thử`** kèm deadline là **ngày hôm qua** (để thử phần quá hạn).
4. Vào **Kho câu hỏi**, chọn bộ thử, dán vài câu có `**từ**` để có dữ liệu.
   - [ ] Dán **lại y hệt** lần nữa → mỗi dòng hiện "✔ đã có trong kho", kho **không** thêm câu trùng

> ⚠️ **Chỉ xoá / reset / tắt từ trên lớp và học sinh `ZZ`.** Đừng đụng vào lớp thật.
> Test xong nhớ xoá lớp `ZZ` và bộ `ZZ`.

---

## 1. Trang học sinh — đăng nhập bằng `test01`

Mở **cửa sổ ẩn danh** (Ctrl+Shift+N) để không đăng xuất tài khoản quản trị.

### Trang chủ
- [ ] Có lời chào theo giờ (Chào buổi sáng/chiều/tối)
- [ ] **Vòng tròn mục tiêu** hiện đúng kiểu `0/N từ`, không phải `NaN` hay `0/0`
- [ ] **Nút lớn màu** hiện ra, chữ đúng tình huống (`✏️ Làm bài ôn tập — N từ`)
- [ ] Bấm nút lớn → vào thẳng bài, không phải chọn gì thêm
- [ ] Khối **"Chi tiết từng mục ôn tập"** đang **mở sẵn**
- [ ] Thẻ bộ từ hiện badge đỏ `🚨 Quá hạn N ngày` (vì ta đặt deadline hôm qua)
- [ ] Bấm 🔔 góc phải → có thông báo về bộ quá hạn

### Làm bài — thử **từng dạng** trong Bộ từ vựng → Bài tập
- [ ] **Điền từ (trắc nghiệm)** — chọn đáp án, sai thì hiện đáp án đúng + đếm ngược 5s
- [ ] **Điền từ (tự gõ)** — gõ đúng thì qua; gõ `ADAPT` viết hoa vẫn tính đúng; bấm 💡 Gợi ý có hiện chữ cái đầu
- [ ] **Nghe → viết lại từ** ⚠️ *dạng mới, chưa từng chạy thật*
  - [ ] Có **nghe được tiếng** khi câu vừa hiện ra
  - [ ] Dòng chữ ghi **"còn 3 lượt"** (lần tự đọc KHÔNG bị trừ)
  - [ ] Bấm loa 3 lần thì nút mờ đi và báo hết lượt
  - [ ] Gõ đúng → qua câu; gõ sai → hiện đáp án đúng
- [ ] **Trắc nghiệm nghĩa**, **Trắc nghiệm đồng nghĩa**, **Nối từ** — chạy bình thường
- [ ] Không còn dạng **"Đồng nghĩa theo câu"** trong danh sách

### Ôn tập
- [ ] Làm hết một mục → màn kết thúc ghi `Xong lượt 1/3`
- [ ] Nếu có câu sai → có nút **`↺ Làm lại N từ sai`**, bấm vào chỉ hiện đúng những từ đã sai
- [ ] Cuối buổi có mục **"📖 Đọc lại N từ em chưa đúng"** kèm nghĩa và nút 🔊
- [ ] Làm đủ 3 lượt → nút chuyển thành `✅ Hết lượt hôm nay`
- [ ] **⚡ Ôn nhanh 5 phút** ở khối Mục tiêu → chạy được, tối đa 10 từ

### Kiểm tra lỗi từng mắc (mục 3 phiên trước)
- [ ] Làm xong mục **"Quá hạn 1 ngày"** → quay về trang chủ → từ đó **KHÔNG** nhảy sang mục "Ôn tập hôm nay"

### Tiến độ của tôi
- [ ] **Lịch sử học 3 tháng**: các ô vuông **thẳng hàng**, tên tháng đúng cột, không có ô lạc ra ngoài
- [ ] Biểu đồ 14 ngày: chữ ngày **không bị bẹt**, rê chuột vào cột có hiện chi tiết
- [ ] Bấm ⭐ ưu tiên một từ → tải lại trang vẫn giữ
- [ ] Bấm **"✓ Đã thuộc chắc"** → **không hỏi xác nhận**, hiện ngay badge `🙋 chờ thầy/cô duyệt`

---

## 2. Trang quản trị

### Tổng quan
- [ ] 5 ô chỉ số hiện số đúng, không có `NaN` / `undefined`
- [ ] Hàng nút điều hướng gọn (Lớp & HS · Bộ từ · Kho câu · Cài đặt) bấm được
- [ ] Bấm chip tên lớp trong thẻ Tiến độ → vào thẳng lớp đó
- [ ] **📋 Báo cáo tuần** → mở ra có nội dung, bấm Sao chép được

### Lớp & Học sinh
- [ ] Bảng còn **6 cột**, không bị tràn ngang
- [ ] Cột mật khẩu hiện `••••••`, bấm mới lộ
- [ ] Cột "Hoạt động 7 ngày" ghi rõ **im ắng bao nhiêu ngày**
- [ ] Kéo-thả học sinh sang lớp khác vẫn chạy
- [ ] Nút 📣 nhắc học → sinh tin nhắn, sao chép được

### Tiến độ
- [ ] **Chip lọc nhanh** hiện ra, bấm vào ra danh sách học sinh
- [ ] Vào chi tiết 1 học sinh → **từ chờ duyệt nằm trên cùng**
- [ ] Bấm **✅ Duyệt** → **không hỏi xác nhận**, badge đổi ngay
- [ ] **Chọn 5–10 từ → "🔥 Ôn hôm nay"** → xong **dưới 1 giây** (trước đây phải chờ lâu)
- [ ] Sau thao tác đó, các **thư mục vẫn mở nguyên**, không bị sập hết ⭐ *lỗi cũ hay gặp*
- [ ] Tab **"📚 Theo bộ từ"** → xem được bộ nào cả lớp yếu

### Bộ từ vựng
- [ ] **Nhập từ Excel**: mở Google Sheets, gõ 3 dòng 5 cột, copy, dán vào ô Nhập hàng loạt → bấm 👁 Xem trước → bảng hiện đúng
- [ ] Kiểu gõ tay `từ | loại | nghĩa | ...` vẫn nhập được
- [ ] **Dán y hệt lần thứ hai** → báo "kho đã có đủ", **không** sinh ra từ trùng
- [ ] **Thử ngắt mạng giữa chừng** (F12 → tab Network → chọn Offline, bấm Nhập, rồi bật mạng lại):
  - [ ] Ô dán **vẫn còn nguyên nội dung**
  - [ ] Bảng dưới liệt kê **từng từ** ✔ đã lưu / ✖ chưa lưu
  - [ ] **Tải lại trang** → băng cam "📌 Lần nhập lúc … còn dở — N/M từ đã vào kho" tự hiện ra
  - [ ] Bấm **🔍 Đối chiếu với kho** → đếm đúng số từ còn thiếu
  - [ ] Bấm **▶ Nhập tiếp phần thiếu** → nhập nốt, không hỏi lại "có từ bị trùng", không sinh bản trùng
- [ ] **⧉ Nhân bản bộ** → có thanh tiến trình, bộ mới đủ từ
- [ ] Xoá từ / xoá bộ → hộp thoại **đẹp trong web**, không phải hộp xám của trình duyệt

### Chế độ sáng
- [ ] Bấm ☀️ → **đọc được mọi chữ**, không ô nào tàng hình
- [ ] Đặc biệt: thanh **% thuộc**, ô nhập, badge, biểu đồ
- [ ] Bấm 🌙 quay lại nền tối, tải lại trang vẫn nhớ lựa chọn

---

## 3. Trên điện thoại (5 phút)

Mở link Netlify hiện tại bằng điện thoại (bản cũ cũng được, để so sánh cảm giác).
Sau khi deploy bản mới thì kiểm lại:

- [ ] Trang chủ học sinh không bị tràn ngang
- [ ] Biểu đồ **cuộn ngang được**, chữ vẫn đọc rõ
- [ ] Bảng Lớp & Học sinh cuộn ngang được
- [ ] **Nghe → viết** có phát ra tiếng ⚠️ *iPhone hay chặn, cần kiểm kỹ*

---

## 4. Dọn dẹp sau khi thử

- [ ] Xoá học sinh `test01`
- [ ] Xoá lớp `ZZ - Lớp thử`
- [ ] Xoá bộ `ZZ - Bộ thử`

---

## 5. Báo lại

Với mỗi mục **không tick được**, chụp màn hình và ghi giúp:
- Đang ở trang nào, bấm gì thì lỗi
- Nếu màn hình trắng hoặc treo: bấm **F12 → tab Console**, chụp dòng chữ đỏ

Gửi lại cho tôi, tôi sửa rồi bạn chạy lại đúng phần đó thôi.
