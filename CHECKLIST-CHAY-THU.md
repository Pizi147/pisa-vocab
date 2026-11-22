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

## 3b. Thử trên điện thoại thật (sau Giấy & Mực)

Làm trên **điện thoại** (PG hoặc một em), dùng tài khoản `test01`. Mỗi bước có hai dòng:
**Đúng thì thấy** và **Khác thì chụp màn hình gửi lại** (chụp cả lúc lỗi, ghi rõ đang ở bước nào).
Làm hai vòng nếu được: một vòng nền sáng, một vòng nền tối (bước 10).

1. **Đăng nhập**
   - [ ] Mở link web trên điện thoại, gõ tên + mật khẩu, bấm Đăng nhập.
   - Đúng thì thấy: vào **Trang chủ**, có lời chào + tên em. Không có chữ nào bị cắt, không phải kéo sang ngang.
2. **Ôn tập hôm nay**
   - [ ] Ở Trang chủ bấm nút đậm **Ôn tập hôm nay** (hoặc tab **Ôn tập** ở dưới).
   - Đúng thì thấy: màn có các mục ôn; mỗi màn chỉ **một** nút đậm. Bấm vào một mục thì ra danh sách từ.
3. **Dạng trắc nghiệm** (*Chọn nghĩa đúng*, *Điền từ vào câu*)
   - [ ] Vào một bộ → **Bài tập** → chọn dạng có 4 đáp án → bấm một đáp án.
   - Đúng thì thấy: đáp án nằm sát đáy, vừa ngón cái. Đúng → dải xanh "Đúng rồi!"; sai → hiện đáp án đúng + nút **Tiếp**.
4. **Dạng gõ từ — bàn phím mở** (*Điền từ — tự gõ*, *Gõ từ theo nghĩa*)
   - [ ] Chọn một dạng phải gõ. Chạm vào ô để bàn phím hiện lên.
   - Đúng thì thấy: ô gõ và nút **Kiểm tra** vẫn **nhìn thấy được** khi bàn phím đang mở, không bị bàn phím che. Câu đề vẫn đọc được.
5. **Bài nghe có tiếng** (*Nghe rồi viết*)
   - [ ] Mở dạng nghe, bấm nút loa. (Bật tiếng, tắt chế độ im lặng của máy.)
   - Đúng thì thấy: **nghe được tiếng đọc từ**, bấm lại thì đọc lại. ⚠️ iPhone hay chặn tiếng — nếu im lặng, chụp màn hình + ghi là iPhone hay Android.
6. **Nối từ** (*Nối từ — nghĩa*)
   - [ ] Chạm một từ rồi chạm nghĩa tương ứng.
   - Đúng thì thấy: hai ô chọn được dễ dàng, nối đúng thì đổi màu/biến mất, không bấm nhầm ô bên cạnh.
7. **Flashcard**
   - [ ] Vào một bộ → **Flashcard** → chọn kiểu → bấm **Lật**, bấm **Nghe**, vuốt trái/phải (hoặc bấm Sau/Trước).
   - Đúng thì thấy: thẻ **mờ hiện** sang mặt sau (không xoay vòng), nghe được tiếng, vuốt là sang thẻ khác. Thẻ cuối có nút **Kết thúc lượt**.
8. **Màn kết thúc**
   - [ ] Làm cho hết một lượt bài.
   - Đúng thì thấy: ba ô số (đúng · sai · bỏ qua), **một** nút đậm, các nút khác nhỏ hơn; các từ chưa đúng nằm bên dưới.
9. **Cài vào màn hình**
   - [ ] Ở **Trang chủ**, tìm khung nhỏ dưới khối "Hôm nay". Hoặc bấm hình người (góc trên phải) → **Cài vào màn hình**.
   - Android (Chrome): bấm **Cài vào màn hình** → xác nhận → có biểu tượng PISA Vocab trên màn hình chính; mở từ đó thì **không còn thanh địa chỉ**.
   - iPhone (Safari): khung hiện 2 bước: **Chia sẻ → Thêm vào MH chính**. Làm theo → có biểu tượng trên màn hình chính.
   - Bấm dấu **✕** của khung → tắt web đi mở lại, khung **không hiện lại**, nhưng mục trong menu hình người **vẫn còn**.
   - Đã cài và mở từ biểu tượng → khung và mục menu **biến mất**. Đang làm bài thì không có khung nào hiện ra.
   - Không thấy khung dù dùng Android? Có thể Chrome chưa cho cài (mở bằng Zalo/Facebook thì không được — mở bằng Chrome). Chụp màn hình gửi lại.
10. **Chế độ tối**
    - [ ] Bấm hình người → nút đổi nền (hoặc đổi chế độ tối của điện thoại), rồi đi lại bước 1–3 và 8.
    - Đúng thì thấy: nền xám than, chữ sáng, **không có chỗ nào chói trắng hay chữ mờ không đọc nổi**.
11. **Rớt mạng giữa bài**
    - [ ] Đang làm bài (đã trả lời được vài câu) → bật **chế độ máy bay** → trả lời tiếp một câu → tắt chế độ máy bay.
    - Đúng thì thấy: lúc mất mạng có **thông báo/nút "Gửi lại"**, câu vừa làm **không bị mất**; có mạng lại thì bấm gửi lại, bài chạy tiếp được. Mở lại trang (kéo xuống tải lại) vẫn về đúng màn đang làm hoặc Trang chủ, **không màn hình trắng**.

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
