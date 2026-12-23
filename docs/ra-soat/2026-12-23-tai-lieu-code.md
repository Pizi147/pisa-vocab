# Rà soát vòng 2 — T: tài liệu cho thầy + sức khoẻ code (23/12/2026)

Nền: main sau PR #117. Nhánh `claude/vong-2-t-tai-lieu-code`. Web không đổi hành vi.

## Đã sửa

**Nặng nhất — hai chỗ có thể gây hại thật:**
- `HUONG-DAN-BACKUP-GITHUB.md` bảo thầy, khi lệch lịch sử, chạy lệnh **ghi đè GitHub bằng bản trên máy**. Nay web sửa thẳng
  trên GitHub nên bản trên máy là bản CŨ → chạy là mất hết phần vừa sửa. Đã bỏ lệnh, thay bằng "dừng lại, chụp màn hình gửi".
- **Sao lưu hằng tuần chắc chắn báo đỏ**: danh sách đòi 4 bảng đã bị `V3-MIGRATION.sql` xoá (`student_progress`, `review_logs`,
  `daily_activity`, `exercise_bank_sentences`). Nay thiếu 4 bảng đó thì bỏ qua; mất bảng đang dùng vẫn đỏ. Phép thử ĐỎ→XANH.
  *(Suy từ file SQL, chưa hỏi kho thật. Bảng nào còn thì vẫn được chép.)*

| Tài liệu | Sai gì → sửa gì |
|---|---|
| `CACH-DEPLOY-NETLIFY.md` | thiếu bước **Pull origin** trước khi kéo lên Netlify; ví dụ số bản v47; thêm băng "Có bản mới" |
| `HUONG-DAN-BACKUP-GITHUB.md` | viết theo cách làm cũ (sửa thẳng trên máy, đổi tên thư mục tháng 8) → viết lại theo PR + Pull |
| `CHECKLIST-CHAY-THU.md` | ~20 mục nhắc thứ đã bỏ: vòng tròn %, chuông của em, Ôn nhanh 5 phút, 5 ô số, cột mật khẩu, 📣 nhắc học… |
| `HUONG-DAN-CHAY-V24/V25/V26.md` | gom vào `HUONG-DAN-CHAY-SQL.md` (đã chạy, giữ nội dung + cách chạy file sau này) |
| `HUONG-DAN-CO-CHE-VA-THAM-SO.md` (mới) | thay bản Word 28/07: Word nói sai → rơi về bậc 1, 100 từ/ngày, 60/40, 10 ô, flashcard tự chấm… |
| `PRODUCT.md` · `BAN-GIAO-COWORK.md` | 9 dạng bài, trần 80 từ/ngày, 4 bộ phép thử; nhật ký cũ ghi rõ là cũ |
| `BAT-DAU-TAI-DAY.md` | bảng SQL dừng ở V12 "CHƯA chạy" → trỏ một nguồn `KHO-THAT.md` §8; `phien_ban` "phải ra 18"; `fetchAll` đã bỏ; câu mở đầu §10 |
| `CAY-CODE.md` · `KHO-THAT.md` · `kiem-thu/README.md` | tệp mới (chuoi.js, supabase.js, 3 phần logic, khoi-phuc.js), hàm V21–V25, 4 bảng đã xoá, 4 bộ phép thử |

**Code:** xoá 7 biến CSS, 2 hàm (`onLuonTu`, `v3FirstDef`), tham số `soMuc` và các biến tính ra rồi không dùng; sửa chú thích nhắc tên hàm không còn.

## Đề xuất (chưa làm)

Thầy/em **nhìn thấy** khác đi: T1, T2, T5, T9, T10 (chỉ lúc mạng lỗi), T12. Còn lại là việc trong bếp: màn hình của thầy và em y nguyên.

| # | Mức | Chuyện (trước) | Đề xuất (sau) | Công sức | Cần PG quyết? |
|---|---|---|---|---|---|
| T1 | Vừa | File Word `HUONG-DAN-CO-CHE-VA-THAM-SO.docx` còn trong thư mục, nói sai luật. Thầy mở nhầm là hiểu sai web | Xoá file Word (GitHub vẫn giữ bản cũ), dùng bản `.md` mới. Thầy thích Word thì xuất lại từ bản mới | 5 phút | **Có** |
| T2 | Vừa | Trang thầy mở cả ngày không biết có bản web mới (trang em có băng "Có bản mới — bấm để tải lại") | Dời `theoDoiBanMoi` sang `common.js`, bật cho trang thầy | 1 giờ | Không |
| T3 | Vừa | `BAT-DAU-TAI-DAY.md` ~3.400 dòng, khoảng 2.400 dòng là nhật ký §6a, thứ tự lộn xộn. Phiên mới đọc tốn thời gian | Dời §6a sang `docs/nhat-ky-luat.md`, sửa phép thử + các chỗ trỏ tới | 2–3 giờ | Không |
| T4 | Vừa | Kho đã V26 nhưng `engine3.js` vẫn mang đường lui cho kho V12–V25: khó đọc, hai đường phải giữ khớp nhau | Bỏ đường lui V12–V18 trước. Chỉ làm khi `phien_ban_ghi_luot()` hỏi trực tiếp vẫn ra 26 | 1 ngày | Không |
| T5 | Nhẹ | Cài đặt, ô "Số lần quên": lời giải thích chưa nói chỉ đếm **30 ngày gần nhất** (luật V24) | Thêm một câu | 5 phút | Không |
| T6 | Nhẹ | Bộ sao lưu không chạy trên GitHub, chỉ chạy trong `npm test` tại chỗ | Thêm một bước vào `kiem-thu.yml` | 5 phút | Không |
| T7 | Nhẹ | Cuối `DATABASE-setup.sql` liệt kê file phải chạy nhưng dừng ở V12 → dựng kho mới theo đó là thiếu V13–V26 | Thay danh sách bằng một dòng trỏ `KHO-THAT.md` §8 (đợt này không đụng chú thích .sql) | 5 phút | Không |
| T8 | Nhẹ | `modal`/`closeModal` viết hai lần giống hệt (trang thầy, trang em) | Dời vào `common.js` | 30 phút | Không |
| T9 | Nhẹ | Trang em, `renderReviewBuckets`: khối báo lỗi vẽ vào `#due-summary` đang ẩn, em không thấy (nút lớn đã báo thay) | Bỏ hai ô ẩn + phần vẽ thừa, sửa 3 phép thử đang đọc ô đó | 1 giờ | Không |
| T10 | Nhẹ | Bốn chỗ chờ `loadConfig()` mà không dùng kết quả (Lớp & HS, báo cáo tuần, Trang chủ và Ôn tập của em). Đọc cài đặt hụt là cả màn báo lỗi oan | Bỏ lượt chờ thừa (đổi hành vi lúc lỗi mạng nên chưa tự làm) | 30 phút | Không |
| T11 | Nhẹ | 16 biến màu khối cũ (`--sun --mint… --on-sun…`) web không dùng, chỉ phép thử tương phản đọc | Xoá cả hai cùng lúc | 30 phút | Không |
| T12 | Nhẹ | Thư mục gốc có hơn 30 file `.sql`, thầy khó tìm file hướng dẫn | Dời vào `sql/`, sửa đường dẫn trong phép thử, chuông và tài liệu | 2 giờ | Không |

**12 đề xuất: 0 Nặng · 4 Vừa · 8 Nhẹ. Cần PG quyết: 1 (T1).** Không đề xuất tách `admin.html` / `engine3.js`: web không có bước
build, tách ra chỉ thêm tệp phải tải.

## Đã kiểm, khớp (vòng sau khỏi soi lại)

- **Hàm chết: không còn.** ESLint `no-unused-vars` + đếm tên trên cả `vocab-app/`; mọi hàm "không ai gọi" đều có chỗ gọi ở tệp khác
  hoặc trong `onclick`. Class/id CSS thừa: không có.
- Bỏ `--on-sun…--on-tim` làm phép thử tương phản đỏ (nó ghép tên lúc chạy, grep không ra) → đã giữ lại, xem T11.
- **Khối trùng ≥ 6 dòng giữa các trang:** chỉ còn phần `<head>` (biểu tượng, chống chớp nền) và phần hiện nghĩa từ ở trang em.
- `fetchAll` trong `engine3.js` cố tình nổ — không phải code chết. `admin-progress.html` là trang chuyển hướng cho link cũ — giữ.
- `HUONG-DAN-DOAN-TU.md` (thời gian, chế độ, 40° / 250ms / 1 giây) và `HUONG-DAN-GAME-NHAP.md` (mọi số trong `LUAT`) khớp code.
- `HUONG-DAN-SAO-LUU.md`: tên workflow, giờ chạy, 90 ngày, lệnh `khoi-phuc.js` khớp.
- `KHO-THAT.md` §1–§3 (loại phiên, chỉ mục), §8 (mọi file .sql) khớp, có phép thử canh.
- Danh sách `SHELL` của service worker đủ tệp mà các trang cần (`game-thu.html` cố ý không có).

**Chưa kiểm:** không hỏi kho Supabase thật; chưa mở web thật trên Netlify; các mục §6a trong BAT-DAU (nhật ký) chỉ soát mục có luật đã đổi.
