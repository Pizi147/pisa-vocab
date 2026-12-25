# Bàn giao D1-T — trang thầy (đợt 1 sau rà soát 25/12)

- Nhánh `claude/d1-t` từ `claude/compassionate-rubin-t1n5qm` (aff0a9d). Không PR, không tăng CACHE. Kế hoạch: `docs/superpowers/plans/2026-12-25-dot-1-sua-loi.md`, phần Session T.
- Phép thử: khối `D1-T` cuối `kiem-thu/kiem-thu-3.js` và cuối `kiem-thu/kiem-thu-mobile.js` (tên `D1 <mã>:`), mục nào cũng thấy đỏ trước khi sửa.
- Không đụng `hoc-sinh.html`, `engine3.js`, `sql/`, `config.js`. Không đổi luật.

## Đã xong (26 mục + X1, X2, R4)
| Việc | Mục | Cách sửa ngắn |
|---|---|---|
| T1 | A42 A43 A44 A54 A55 A56 A65 | `motLan` cho Sửa thông tin + giao nhiều bộ · level theo danh sách `LEVELS` · "chưa chọn" khác "Không thư mục" · câu chưa lưu ở lại ô dán + bảng xem trước |
| T2 | A31 A32 A37 A41 A45 A46 A64 | chuông đánh số lượt · đọc hụt lượt học thì có băng · `luuNgam` nối đuôi, hỏng thì trả màn về chỗ cũ rồi đọc lại kho · khoá / xoá / sắp xếp lớp: ghi xong mới tải lại, báo rõ tên |
| T3 | A34 A35 A59 B21 | `lamMoiChuong` trả lời hứa · `questions` / `word_senses` làm cũ "Việc cần làm" · `capNhatBo` + `doiTenVuaXem` · giao xong bỏ bộ lọc cũ, mở sẵn bộ, nhãn "mới giao, chưa học" |
| T4 | A30 A38 A57 A58 A60 | hỏi chọn bộ, ghi tên bộ · chỉ mời Duyệt khi có từ chờ · ô thư mục + nút ✕ Bỏ chọn · thanh "Đã chọn" đè lên hàng nút phía trên · nhãn "đang tắt N câu", 5 nút đủ to |
| T5 | A53 A73t B17 | thả em lên tên lớp · lớp phủ khi chuông mở · hỏi lại trước khi ẩn, Việc cần làm dùng chung sổ đã ẩn với chuông |

## Kết quả các mục "(nghi)"
- **A64 — không phải lỗi web.** Tái hiện được trên web giả: lưu Cài đặt lần hai thì tải lại trống. Gốc ở kho giả: nhiều dòng thêm trong cùng mili giây nhận CÙNG mã, lệnh sửa sau đó ghi nhầm dòng. Kho thật khoá theo `key` nên không dính. Đã sửa kho giả (`maMoi` trong `kiem-thu.js`) + phép thử canh; web không đổi.
- **A43 — kho thật đã chặn** (`username text not null unique`). Chỉ đổi lời báo (nói tên nào, em nào đang dùng) và thêm ràng buộc này vào kho giả.
- **A53 — tái hiện được** bằng chuột thật: từ khi mỗi lúc chỉ bày một lớp, tên lớp không nhận thả. Kéo bằng NGÓN TAY vẫn không được (kéo-thả HTML5 không chạy trên cảm ứng); điện thoại dùng ••• › Sửa thông tin hoặc Chuyển các em.
- **B21 — phần "không hiện" là do web giả** (thiếu bảng nối từ của `srs_states`, đã sửa). Trên web thật từ có trong danh sách nhưng bị bộ lọc còn nhớ giấu đi hoặc nằm trong bộ đang gập, và nhãn ghi "Đang học" → đã sửa cả ba.

## Tìm thêm khi làm
- **"Ai đang sai câu này?" (Kho câu hỏi)** đọc cột `questions.exercise_kind`; theo `sql/` bảng này không có cột ấy → trên kho thật bảng luôn báo "Chưa tải được". Đã bỏ cột khỏi lượt đọc (cùng chỗ với tiêu đề A60) và cho kho giả báo lỗi như kho thật.
- Thanh "Đã chọn" (cả ba bảng) trước đây dính khuất dưới thanh trên ở điện thoại; nay dính theo `--cao-thanh-tren`. Riêng tab Bộ từ ở điện thoại: một hàng vuốt ngang (trước cao ~290px).
- **X1** (điều phối giao thêm 25/12): mở thẳng bộ bằng đường dẫn thì "Nhân bản bộ này" bấm không ăn (`sets` còn rỗng) → nạp danh sách bộ trước khi mở hộp (`coBoNhom`), đọc hụt thì báo.
- **X2** (điều phối giao thêm 25/12): đang sắp em theo kiểu khác mà kéo trong lớp thì thứ tự tạm đè thứ tự đã lưu → không ghi, nhắc chọn "Thứ tự đã xếp"; kéo sang lớp khác vẫn chạy.
- **R4** (soát mã sau khi gộp): ẩn hết rồi em nặng thêm mà không hiện lại. Nay mỗi vấn đề của em một khoá trong sổ đã ẩn, sig là số thật (từ quá hạn, từ hết câu, từ chờ duyệt); xin nghỉ / hết câu dùng chung khoá với chuông; dòng "im ắng" của chuông cũng tính theo mốc.

## Sau người dùng thử vai thầy (U1–U10, báo cáo `docs/ra-soat/2026-12-25-nguoi-dung-thu-d1-thay.md`)
| Mục | Gốc | Sửa |
|---|---|---|
| U1 | giao nhiều bộ bỏ qua dòng đã giao, kèm cả hạn vừa điền | chưa có hạn → đặt hạn chung; có hạn khác → giữ, báo "N bộ đã có hạn riêng, giữ nguyên"; đặt hạn hụt thì hộp còn mở |
| U2 | `bangCanhBao` không qua `chuLoi` | sửa ở `common.js` → mọi dải báo của CẢ HAI trang hết chữ máy |
| U3 U4 | vạch thả chiếm ~10px, đẩy dòng xê dưới con trỏ → trình duyệt từ chối cú thả (im lặng) hoặc rơi lệch; rê vào khe thì vạch nhảy xuống cuối | vạch cao 0; `datVach` tính theo con trỏ, chung cho em / bộ / thư mục; kéo em ra ngoài bảng không thêm vạch |
| U5 | chỉ báo khi xong | "Đang xóa…" rồi "Đã xóa…" |
| U6 | đánh số thứ tự xuyên cả trường nên ghi lại cả lớp khác | đánh số trong từng lớp, chỉ ghi lớp có đổi; báo "N em của Lớp …" |
| U7 | hộp đóng trước khi ghi | `promptBox({ luu })`: ghi trong hộp, lỗi dưới ô, "Đang lưu…", khoá nút |
| U7 U8 | chuông đợi lượt đọc lại | `boViecNgay`: ghi xong là gỡ dòng ngay ở chuông + Việc cần làm |
| U9 | khung "còn dở" vẽ cả lúc đang chạy | chỉ hiện khi đã dừng (Nhập hàng loạt + Lưu câu); Nhập có khoá bấm đúp |
| U10 | — | "— chưa đặt —"; dòng Kết quả đếm lại; ô chọn đủ chữ |

Khi bấm thử kéo-thả bằng Playwright: sau khi rê tới nơi phải nhích thêm 1–2 px rồi mới nhả — Playwright không bắn `dragover` liên tục như Chrome thật nên vạch trên ảnh có thể là của bước trước.

## Lệnh kiểm
`npm test` · `npm run test:mobile:goi` · riêng phần này: tìm `D1 ` trong kết quả.

## Kết quả kiểm (commit dcea1fa = sau khi gộp nhánh điều phối b5bf58c + R4, mã thoát 0 cả năm)
logic 1285 · SQL 185 · trình duyệt 383 · sao lưu 15 · bản gói (`test:mobile:goi`) 383 — 0 lỗi (gồm cả phép thử của D1-E). Riêng `D1 …` phía thầy: 28 (logic) + 7 (Chromium thật).
Đã xem ảnh trên web giả 390 + 1366, chủ yếu nền sáng, vài màn nền tối: Bộ từ đang chọn · Kho câu có câu tắt · hộp "Ẩn hết các việc?" · Tổng quan sau khi ẩn · Các mục đã ẩn · Rà soát trùng · từ mới giao (chỉ 1366).

## Còn chưa chắc
- Chưa thử trên kho thật và điện thoại thật. "Ai đang sai câu này?": kết luận thiếu cột là đọc từ `sql/`, chưa hỏi kho thật.
- Bốn phép thử cũ phải sửa cảnh dựng (hạn đã qua, thư mục trống, nút ẩn hết nay hỏi lại, sổ đã ẩn), hai phép thử trỏ lại tên hàm `_loadNotificationsThat`, một phép thử dựng thêm em có từ chờ duyệt (A38).
- R4 / B17: **im ắng không dùng số ngày thô** như điều phối gợi ý — trái BAT-DAU §4.5e (sig không đo thời gian: ẩn hôm nay, mai lại nhảy ra). Dùng số MỐC đã qua (3 · 5 · 7 · 14 · 28 ngày): qua mốc mới thì hiện lại. Các mốc này tự chọn, đổi ở `mocImAng`.
