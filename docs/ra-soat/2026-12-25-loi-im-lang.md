# Rà lỗi im lặng (25/12/2026), đợt A, mục 4

Phạm vi: `vocab-app/js/*.js`, `hoc-sinh.html`, `admin.html`, `dang-nhap.html`, `admin-login.html`, `doan-tu.html`, `game-thu.html`, `index.html`, `service-worker.js`. Chỉ đọc mã ở HEAD d5a5db2 (mã web không đổi so với c4dc40d), không chạy web.
Không tính: bảo mật, AI soạn câu, và các mục A1–A10 / B1–B8 / C của `2026-12-24-de-xuat-nguoi-dung-thu.md`.
Tổng: 12 mục. (a) 8 · (b) 0 · (c) 4. Mục 4 có thêm một nhánh (b) nếu thầy muốn web báo thật.
Xếp theo mức hại: mất dữ liệu học > số sai > báo nhầm > khó chịu.

## I. Mất dữ liệu học

### 1. Em xong bài mà chuỗi ngày học có thể không được cộng, không có lời báo nào
- Em gặp: em làm xong bài tập đầu tiên trong ngày (hoặc xong buổi ôn lúc vừa qua 0 giờ) rồi đóng web. Màn kết quả vẫn bình thường, không có băng vàng. Hôm sau chuỗi về 0.
- Ở đâu: `vocab-app/hoc-sinh.html:930-937` (vá dấu ngày ở màn xong bài tập, lúc sang ngày mới, lúc tải lại trang); `vocab-app/hoc-sinh.html:4017-4021` cùng `965-969` (buổi ôn vắt qua 0 giờ).
- Vì sao: trước khi ghi dấu, web phải đọc lại gói ôn và trạng thái buổi ôn. Nếu lượt ĐỌC hụt thì lỗi chỉ được ghi vào bảng điều khiển trình duyệt: không ghi dấu, không có băng, không có nút Thử lại. Lượt GHI hụt thì đã có băng (dòng 880, 886), chỉ lượt đọc là lọt. Có đường tự vá: em mở lại Trang chủ trong ngày (với buổi vắt qua 0 giờ thì trước 3 giờ sáng) là web tự ghi. Nếu em đóng web luôn và không quay lại trong khoảng đó thì mất dấu ngày ấy.
- Sửa: ở hai màn kết quả, đọc hụt thì hiện băng `dau-ngay` kèm Thử lại. Băng cần câu chữ riêng, vì câu hiện có "Bài em làm đã lưu xong rồi" không đúng khi web gọi lúc tải lại trang. Đường tải lại trang giữ nguyên vì đã tự vá.
- Mức: (a) · Độ chắc: nghi (cần mạng hụt đúng lúc đọc, và em không quay lại trong ngày).

## II. Số sai

### 2. Chuông và "Việc cần làm" của thầy bỏ sót các em im ắng mà không báo
- Thầy gặp: chuông không có dòng "N em im ắng từ 5 ngày trở lên", và "Việc cần làm" không có em nào bị ghi "im ắng" hay "chưa học lần nào", dù có em đã bỏ học cả tuần. Không có băng "chưa đọc đủ dữ liệu".
- Ở đâu: `vocab-app/admin.html:1951` và `vocab-app/admin.html:2025` (`catch (e) { }` rỗng, không có ghi chú).
- Vì sao: hai khối này đọc lượt trả lời 30 ngày và dấu ngày của cả trường. Đọc hụt thì lỗi bị nuốt: khối đầu bỏ hẳn dòng chuông, khối sau để trống bảng số ngày im ắng nên không em nào bị gắn "im ắng" (ô trống không bằng null và cũng không ≥ 3). Băng "Chưa đọc đủ dữ liệu để dựng danh sách việc cần làm" chỉ hiện khi lỗi lọt ra tới ngoài, mà ở đây lỗi không lọt. Gặp khi chuông tự làm mới (lúc mở trang, sau một thao tác, khi số liệu hết hạn) đúng lúc mạng hụt. Nếu thầy đang ở Tổng quan và Tổng quan cũng đọc hụt thì còn có băng của Tổng quan; các trường hợp khác thì không có gì.
- Sửa: trong hai catch, đặt `_acCu = true` và gọi `bangCanhBao("chuong-bao", …)` như `loadNotifications` đang làm (1542-1548).
- Mức: (a) · Độ chắc: chắc.

### 3. Web tự cho nghỉ một phần từ mà thầy không được báo
- Thầy gặp: một số từ của các em đã chuyển sang "Đã cho nghỉ", nhưng chuông chưa từng hiện dòng "Đã cho nghỉ N từ của M em".
- Ở đâu: `vocab-app/admin.html:1782-1799`.
- Vì sao: việc tự cho nghỉ các từ quá hạn 28 ngày được ghi theo lô, mỗi lô 100 từ. Một lô hỏng thì cả lệnh trả lỗi, nhưng các lô trước đã ghi xong. Chỗ này chỉ ghi lỗi vào bảng điều khiển, không hiện gì cho thầy. Lần chạy sau, những từ đã nghỉ không còn trong danh sách nên dòng chuông chỉ đếm phần còn lại. Điều này trái với ghi chú ở 1698-1699 ("PG phải nhìn thấy nó xảy ra"). Dưới 100 từ thì không mất gì: chưa ghi gì cả và lần sau web tự thử lại.
- Sửa: khi có lỗi vẫn hiện một dòng chuông mức 2, ví dụ "Cho nghỉ từ quá hạn bị lỗi giữa chừng, có thể một phần đã nghỉ", kèm nút mở Tiến độ.
- Mức: (a) · Độ chắc: chắc về mã; hiếm gặp (cần hơn 100 từ cùng lúc và một lô bị hụt).

## III. Báo nhầm

### 4. Em được báo "đã báo thầy/cô bổ sung" nhưng thầy không nhận được gì
- Em gặp: vào bài Đồng nghĩa hoặc Nối từ, hiện dòng đỏ "3 từ đã hết câu mới (…) — đã báo thầy/cô bổ sung". Em yên tâm chờ, còn thầy không thấy gì.
- Ở đâu: `vocab-app/hoc-sinh.html:3222`; danh sách từ được dựng ở `vocab-app/js/engine3.js:2112` và `2138`.
- Vì sao: danh sách này chỉ được lưu vào trạng thái buổi học, trang thầy không đọc nó ở đâu cả (grep admin.html: 0 chỗ). Chuông chỉ có "từ chưa có nghĩa nào" và "em tạm hết câu điền từ" (nhịp hai, chỉ chạy khi thầy mở chuông). Từ thiếu đồng nghĩa và từ không xếp được vào nhóm nối thì không ai được báo. Ghi chú ở engine3.js 2133-2135 nói danh sách này "được ghi xuống kho thành cờ cho chuông bên trang thầy/cô", nhưng chuông hiện không đọc cờ ấy.
- Sửa: (a) đổi chữ thành lời khuyên giống màn trống ở 3284: "Em nhắn thầy/cô thêm câu, hoặc thử dạng khác". Nếu muốn báo thật cho thầy (thêm một dòng chuông đọc từ buổi học) thì là việc (b).
- Mức: (a) đổi chữ; (b) nếu muốn báo thật · Độ chắc: chắc với Đồng nghĩa / Nối từ; nghi với Điền từ (chuông đã có mục "tạm hết câu" riêng).

### 5. Thầy kéo đổi thứ tự: vừa hiện "✓ đã lưu" vừa hiện "Chưa lưu được"
- Thầy gặp: kéo lớp, học sinh, bộ hoặc thư mục sang chỗ mới đúng lúc mạng hụt. Góc dưới phải hiện "✓ đã lưu thứ tự học sinh", cùng lúc có dòng đỏ "Chưa lưu được thứ tự 3/12 học sinh". Màn hình vẫn giữ thứ tự mới, tải lại trang thì mọi thứ nhảy về chỗ cũ.
- Ở đâu: `vocab-app/admin.html:4063-4072` (ô báo lưu ngầm); bốn hàm lưu ở 3308, 3326, 4113, 4141 (khi lỗi thì `return toast(...)` ở 3322, 3344, 4138, 4151).
- Vì sao: ô báo lưu ngầm chỉ xét "hàm có ném lỗi không". Bốn hàm lưu báo lỗi bằng dòng đỏ rồi kết thúc bình thường, nên ô báo vẫn hiện dấu ✓. Thầy nhận hai lời ngược nhau, và màn hình không trả về thứ tự cũ.
- Sửa: khi kho chối, bốn hàm ném lỗi (hoặc trả false) để ô báo đi nhánh lỗi, đồng thời vẽ lại thứ tự cũ.
- Mức: (a) · Độ chắc: chắc.

### 6. Em làm thêm lượt phụ thì bị báo "chuỗi có thể bị đứt" dù đã có dấu ngày
- Em gặp: em xong phần ôn bắt buộc (đã có dấu ngày) rồi làm thêm "Làm lại từ sai". Lúc này mạng hụt thì hiện băng vàng: "Chỉ có DẤU NGÀY HỌC hôm nay là chưa ghi được — chuỗi ngày học của em có thể bị đứt". Em lo và bấm Thử lại mãi.
- Ở đâu: `vocab-app/js/engine3.js:5636-5638` → `vocab-app/hoc-sinh.html:880`.
- Vì sao: dòng dấu ngày đã có từ lần trước, lần này web chỉ cập nhật độ chính xác (con số phụ dành cho game). Cập nhật hụt thì hàm trả "chưa ghi", và trang của em hiểu thành mất dấu ngày. Chuỗi thật không đứt, đây là báo động giả.
- Sửa: cập nhật hụt thì hàm vẫn trả "đã có dấu" và chỉ ghi lỗi vào bảng điều khiển.
- Mức: (a) · Độ chắc: chắc về mã; hiếm gặp.

### 7. Xin nghỉ / Học lại lúc mạng hụt: lời báo nói sai lý do
- Em gặp: bấm "Xin nghỉ" hoặc "Học lại" lúc mạng chập chờn, có khi nhận "Chưa gửi được — mạng đang chập chờn" trong khi lỗi thật là "dòng đã có".
- Ở đâu: `vocab-app/hoc-sinh.html:2213` (lượt đọc bỏ qua `error`), được dùng ở 2242, 2265, 2780.
- Vì sao: lượt đọc hụt bị coi như "chưa có dòng", nên web chuyển sang thêm dòng mới. Nếu dòng thật đã có thì kho chối vì trùng. Không có báo thành công giả và không mất dữ liệu; chỉ sai lý do, và em phải bấm lại.
- Sửa: lượt đọc có `error` thì trả false ngay.
- Mức: (a) · Độ chắc: chắc · Hại thấp.

## IV. Khó chịu

### 8. Danh sách từ ôn tập và flashcard ôn tập đứng ở khung xám, không có nút Thử lại
- Em gặp: tải lại trang khi đang ở "Danh sách từ" của một mục ôn (hoặc khi mở flashcard của mục ôn) lúc mạng hụt. Khung xám đứng mãi, hoặc bấm nút mà không có gì xảy ra. Không có lời báo, không có nút Thử lại.
- Ở đâu: `vocab-app/hoc-sinh.html:1721-1760` (danh sách) và `1815-1826` (flashcard ôn). Được gọi qua 1586 (chống bấm hai lần, không có catch), 388 (mở lại màn khi tải trang) và 1622 (về chỗ cũ sau buổi ôn).
- Vì sao: hai màn này không có lưới "đang tải" (băng + Thử lại) như các màn khác. Gói ôn đọc hụt thì lỗi bay ra ngoài, mà cả web không có chỗ bắt lỗi chung. Chỉ gặp khi gói ôn chưa có sẵn trong máy (tải lại trang, sang ngày mới).
- Sửa: bọc hai màn bằng lưới đang tải sẵn có (`taiMan`) như các màn khác.
- Mức: (a) · Độ chắc: chắc.

### 9. Ghi xong rồi mà danh sách không đổi
- Em gặp: hiện "Đã gửi lời xin nghỉ…" hoặc "Đã đưa từ trở lại danh sách học", nhưng danh sách từ vẫn y như cũ (chưa có nhãn chờ duyệt, hoặc từ vẫn nằm ở mục cũ).
- Ở đâu: `vocab-app/hoc-sinh.html:2247`, `2268`, `2783`.
- Vì sao: lệnh ghi đã thành công. Chỉ lượt tải lại danh sách sau đó bị hụt, lỗi bay ra ngoài và không có lời nào. Dữ liệu không mất. Em có thể bấm gửi lại, việc này vô hại.
- Mức: (c) · Độ chắc: chắc.

### 10. Tải lại trang ở màn bộ từ lúc mất mạng thì bị đưa về Trang chủ
- Em gặp: đang ở màn một bộ, em tải lại trang lúc mạng hụt và bị đưa về Trang chủ, như thể bộ đã bị thôi giao.
- Ở đâu: `vocab-app/hoc-sinh.html:4295` (`.catch(() => [])`).
- Vì sao: đọc hụt danh sách bộ bị hiểu thành "không còn bộ nào", nên web không phân biệt được với "thầy đã thôi giao". Trang chủ có băng lỗi riêng nên em vẫn biết mạng hụt, chỉ mất chỗ đang đứng.
- Mức: (c) · Độ chắc: chắc.

### 11. Thầy giao bộ: cảnh báo "từ trùng với bộ khác" lặng lẽ không hiện
- Thầy gặp: giao một bộ có từ trùng với bộ khác của lớp hoặc em đó. Nếu mạng hụt lúc kiểm trùng thì không có cảnh báo, cũng không có câu "chưa kiểm được trùng".
- Ở đâu: `vocab-app/admin.html:4671` (`catch {}`).
- Vì sao: đây là cảnh báo phụ trước khi giao, đọc hụt thì im luôn. Việc giao vẫn đúng, chỉ thiếu lời nhắc.
- Mức: (c) · Độ chắc: chắc · Hại thấp.

### 12. Lỗi thật trong hàm tóm tắt bị hiểu nhầm là "kho chưa có hàm"
- Thầy gặp: web chậm hẳn mà không có lời nào (web lặng lẽ đi đường lui, đọc dữ liệu thô). Phía thầy có thể bị nhắc "còn file SQL cần dán" dù đã dán.
- Ở đâu: `vocab-app/js/engine3.js:2425-2428`, `vocab-app/admin.html:1733-1734`.
- Vì sao: mẫu nhận diện bắt cả chữ "does not exist", mà lỗi "cột / bảng không tồn tại" phát ra bên TRONG một hàm có thật cũng chứa chữ ấy. Khi đó web nhớ "kho chưa có hàm" cho cả phiên và lặng lẽ đi đường lui, nên lỗi thật trong kho không lộ ra.
- Sửa: chỉ nhận PGRST202 hoặc "Could not find the function".
- Mức: (c) · Độ chắc: nghi.

## Đã soi, không tính là lỗi (cố ý có ghi chú, hoặc đã có đường báo khác)
- `hoc-sinh.html:803-804`: đọc hụt số từ mới trong tuần thì về 0 và không nhắc mốc 45/60. Cố ý, có ghi chú.
- `hoc-sinh.html:745-753`: vá dấu hôm qua chỉ ghi bảng điều khiển. Có ghi chú, lần mở sau (trước 3 giờ) web tự thử lại.
- `hoc-sinh.html:863-864`, `917`: đọc hụt ngày học đầu tiên thì cho qua ngưỡng. Cố ý.
- `hoc-sinh.html:870-876`: độ chính xác hụt vẫn ghi dấu ngày. Cố ý.
- `hoc-sinh.html:4031`: đọc chuỗi hụt thì không hiện dòng chuỗi (null khác 0). Cố ý.
- `hoc-sinh.html:4143`: bấm thoát khi câu cuối chưa lưu vẫn báo "Tiến độ đã được lưu". Vào lại thì web hỏi đúng câu đó nên không mất gì; phần chờ lâu đã thuộc B3.
- `hoc-sinh.html:3036-3150` (flashcard): mọi lần ghi hụt đều có băng kèm Thử lại.
- `admin.html:1566`: `.catch(() => {})` chỉ để lời hứa chưa ai chờ không thành lỗi trang; chỗ dùng tự báo lỗi.
- `admin.html:1598`: dấu ngày hụt thì đếm theo cách cũ. Có ghi chú.
- `admin.html:1780`: các lỗi khác của bước hỏi phiên bản đã có dòng chuông "không kiểm tra được".
- `admin.html:1967`, `1992`: khối chỉ tính toán trong máy; catch có ghi chú migration.
- `admin.html:3388`: bước hoàn tác chạy sau khi đã báo lỗi.
- `admin.html:4784`, `4796`: tra phiên âm hụt mạng thì hẹn thử lại, có đếm số hỏng.
- Mọi lệnh ghi phía thầy (giao / thôi giao, duyệt, cho nghỉ, dời lịch, chuyển lớp, xoá, nhập hàng loạt, kho câu, cấu hình) đều hứng `{ error }`, không có lời báo xong giả.
- `engine3.js`: các đường đọc đều nghiêm hoặc mang cờ "đủ dữ liệu" (chuỗi, tiến độ, biểu đồ, flashcard, từ mới trong tuần). Các chỗ 4190 và 4468 (đóng phiên ôn cũ chỉ cảnh báo, vì kho tự bỏ phiên cũ), 1722 và 6496 đều có ghi chú.
- `service-worker.js:65-67` (cache phụ); lệnh đăng ký service worker và đọc chế độ sáng/tối `.catch(()=>{})` ở mọi trang; `doan-tu.js:107-111`, `195-196` (toàn màn hình, giữ sáng màn hình); `game-thu.html:91-94` (hồ sơ game thử lưu trong máy).
- `dang-nhap.html`, `admin-login.html` (phần không thuộc bảo mật), `doan-tu.js`, `game-du-lieu.js`: đọc hụt đều có báo.

## Chưa soi / rủi ro
- Chỉ đọc mã, không chạy web thật. Độ chắc dựa trên việc lần theo luồng.
- `engine3.js` (khoảng 7.000 dòng) được rà theo mẫu (catch, `{ data }` không lấy error, `.catch(() => …)`, giá trị mặc định rỗng), còn các đường ghi thì đọc kỹ. Chưa đọc từng dòng ở các phần chỉ tính toán.
- Bỏ qua theo lời dặn: mật khẩu và đăng nhập. Không rà `kiem-thu/` và `web-dua-len-netlify/` (bản dựng).
