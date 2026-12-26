# CÂY CODE — bản đồ tìm đường của Pisa Vocab

> **File này để trả lời đúng một câu hỏi: "muốn sửa chuyện này thì mở file nào,
> tìm chữ gì?"**
> Không giải thích luật (luật nằm ở `BAT-DAU-TAI-DAY.md`), không kể lịch sử
> (lịch sử nằm ở `BAN-GIAO-COWORK.md`).

## Đọc theo thứ tự này, đừng đọc hết mọi thứ

| Sắp làm gì | Đọc gì trước |
|---|---|
| Bất kể việc gì | **File này** (mục 3 — tra theo triệu chứng) |
| **Đụng vào kho: chỉ mục, CHECK, cột mới, hàm SQL** | **`KHO-THAT.md` — BẮT BUỘC.** Nó nói kho thật đang chứa gì. Bỏ qua bước này là chuyện đã xảy ra: thiết kế một chỉ mục mù rồi suýt làm đứng chuỗi ngày học của tất cả các em |
| Sửa luật học tập (bậc, lịch ôn, mốc từ mới) | `BAT-DAU-TAI-DAY.md` §4 và §7 |
| Viết phép thử | `BAT-DAU-TAI-DAY.md` §2 và §4.9 |
| Muốn biết vì sao chỗ này viết kỳ thế | `docs/nhat-ky-luat.md` — nhật ký từng cái bẫy đã dính (mã §6a-…) |

**Đừng đọc hết `BAT-DAU-TAI-DAY.md` + nhật ký rồi mới bắt đầu.** Mở đúng mục cần.

## ⚠️ LUẬT: sửa xong việc gì cũng phải cập nhật lại file này

Thêm một màn mới, đổi tên một hàm, tách một khối ra chỗ khác — **cập nhật ngay
vào đây trong cùng lần sửa đó**. Bản đồ sai còn tệ hơn không có bản đồ: người đọc
tin nó, đi theo, rồi mất thời gian gấp đôi mới nhận ra nó sai.

Có phép thử canh: mọi tên hàm / tên khối nhắc trong file này **phải có thật**
trong mã nguồn (xem `kiem-thu/kiem-thu.js`, mục "cây code"). Đổi tên hàm mà quên
sửa đây là bộ phép thử báo đỏ ngay.

---

## 1. Cây thư mục — cái gì nằm ở đâu

```
Pisa Vocab/                    ← thư mục dự án trên máy PG
│
├── web-dua-len-netlify/       ★ CHỈ THƯ MỤC NÀY ĐEM LÊN NETLIFY — bản gói, máy sinh ra từ vocab-app/ (npm run dong-goi). ĐỪNG SỬA TAY
├── vocab-app/                 ★ mã gốc — sửa ở đây, xong chạy npm run dong-goi
│   ├── dang-nhap.html           em đăng nhập / đăng ký
│   ├── hoc-sinh.html            TOÀN BỘ trang học sinh (HTML + JS trong cùng file)
│   ├── admin-login.html         thầy/cô đăng nhập
│   ├── admin.html               TOÀN BỘ trang quản trị (HTML + JS trong cùng file)
│   ├── admin-progress.html      chỉ là trang chuyển hướng, không còn nội dung
│   ├── index.html               trang vào, đẩy sang đăng nhập
│   ├── doan-tu.html             ĐOÁN TỪ TRÊN TRÁN — trò chơi cả lớp, CHỈ ĐỌC từ + nghĩa (HUONG-DAN-DOAN-TU.md)
│   ├── game-thu.html            GAME NHÁP — trang thử KHÔNG có link, gõ thẳng địa chỉ (§9a, HUONG-DAN-GAME-NHAP.md)
│   ├── js/
│   │   ├── engine3.js         ★ BỘ NÃO — luật ôn tập, ra đề, chấm, ghi kết quả
│   │   ├── common.js            dùng chung hai trang: đăng nhập, ngày giờ, hộp thoại
│   │   ├── chuoi.js             `demChuoi` — hàm DUY NHẤT đếm chuỗi ngày học (có ngày đóng băng), thuần, chạy cả trong Node
│   │   ├── doan-tu.js           ĐOÁN TỪ — nhận gập/ngửa (taoBoNhanDien, trucZ), dựng lượt (taoLuotDoan), đồng hồ, kết quả
│   │   ├── game-rules.js        GAME NHÁP — luật thuần (LUAT, tinhXP, capDo, huyHieuDatDuoc, moPhongLop), chạy cả trong Node
│   │   ├── game-du-lieu.js      GAME NHÁP — đọc dữ liệu một em/cả lớp (CHỈ ĐỌC) bằng hàm engine3
│   │   ├── supabase.js          thư viện Supabase 2.119.0 tự chứa — KHÔNG sửa tay, nâng cấp = chép đè bản mới
│   │   ├── config.mau.js        mẫu của config.js, không có khoá thật
│   │   └── config.js          ⚠️ KHOÁ SUPABASE — bị chặn khỏi GitHub, chỉ có trên máy PG
│   ├── css/style.css            toàn bộ giao diện
│   ├── css/dang-nhap.css        TỰ SINH từ style.css cho hai trang đăng nhập (tach-css-dang-nhap.js) — đừng sửa tay
│   ├── service-worker.js      ⚠️ TĂNG SỐ CACHE mỗi lần sửa, không thì em vẫn thấy bản cũ
│   └── manifest.webmanifest · icon.svg · icon-192.png · icon-512.png
│
├── kiem-thu/                  ★ BỐN BỘ PHÉP THỬ (xem kiem-thu/README.md)
│   ├── chay-logic.js            gọi ba phần logic dưới đây chạy SONG SONG
│   ├── kiem-thu.js · kiem-thu-2.js · kiem-thu-3.js   logic (jsdom) — chạy code thật của cả hai trang; phép mới vào cuối kiem-thu-3.js
│   ├── kiem-thu-sql.js          dựng PostgreSQL tạm rồi chạy toàn bộ migration
│   ├── kiem-thu-mobile.js       bố cục + luồng thật (Chromium)
│   ├── kiem-thu-d1-e.js         khối đợt 1 sau rà soát 25/12, phía em (kiem-thu-mobile.js gọi) — chạy riêng: node kiem-thu/kiem-thu-d1-e.js "B5"
│   ├── chup-man-hinh.js         chụp ảnh sáng/tối × m360/m390/d1366 để xem bằng mắt (không phải phép thử)
│   ├── do-toc-do.js           ★ CỖ MÁY ĐO — dựng đúng cỡ dữ liệu của PG rồi đếm
│   │                            LƯỢT + BYTE + GIÂY. Không phải phép thử, không
│   │                            chạy trong test:ci. Dùng để so TRƯỚC/SAU khi tối ưu
│   ├── do-toc-do-trinh-duyet.js ★ ĐO TRÊN CHROMIUM — Slow 4G + CPU ×4 (hoặc MANG=3g CPU=6 MAY_YEU=1), kho giả cỡ PG của
│   │                            do-toc-do.js qua HTTP/2: chữ đầu · nội dung · byte · lượt
│   │                            · ĐỢT NỐI TIẾP · lần mở 2 có SW. APP=<bản cũ> để so TRƯỚC/SAU
│   ├── sao-luu.js             chép MỌI bảng Supabase ra file JSON (chạy bởi .github/workflows/sao-luu.yml mỗi Chủ nhật)
│   ├── khoi-phuc.js           nạp lại MỘT bảng từ bản sao lưu (chạy thử trước, `--ghi` mới ghi)
│   ├── dong-goi.js            npm run dong-goi: sinh web-dua-len-netlify/ từ vocab-app/ — chạy sau mỗi lần sửa vocab-app/
│   ├── phong/                 phông Lexend thật cho phép thử trình duyệt (phong.js gắn vào mọi trang thử)
│   ├── tach-css-dang-nhap.js  dựng lại css/dang-nhap.css — chạy sau khi sửa style.css
│   ├── kiem-thu-sao-luu.js    phép thử sao lưu bằng máy chủ giả (2500 dòng, bảng lỗi) — nối vào `npm test`
│   ├── mo-phong-game.js       GAME NHÁP — chạy luật game trên bản sao lưu, in cân bằng cả lớp (không phải phép thử)
│   ├── kich-ban-ngay.js       KHUNG kịch bản nhiều ngày phía em (đồng hồ giả): so số mọi màn mỗi ngày
│   ├── kho-v27.js             bốn hàm V27 viết bằng JS cho kho giả + "trường thử" 16 em (dùng chung SQL · logic)
│   ├── kich-ban-ds.js         DANH SÁCH kịch bản (nghỉ mấy ngày · qua 0h · hai máy · đổi lớp · em bất kỳ…)
│   ├── kich-ban-chay-tay.js   In bảng từng ngày của một kịch bản (không phải phép thử)
│   ├── mo-web-gia.js          Web giả có nhớ cho người dùng thử (kèm web-gia-canh.js: dữ liệu cảnh)
│   ├── mo-phong-hs-keu.js     MÔ PHỎNG một em làm hết ôn N ngày bằng code thật trang em (đồng hồ giả) — in bảng mục/chuỗi/quá hạn (không phải phép thử)
│   └── kiem-thu-sql*.sql        phần SQL của bộ thứ hai
│
├── sql/                         mọi file .sql: lịch sử migration + file soi chỉ đọc — file nào đã chạy: KHO-THAT.md §8
│                              ⚠️ Repo có file KHÔNG có nghĩa kho đã chạy nó.
│                              Hỏi kho: select phien_ban_ghi_luot(); → so với KHO_CAN_BAN (engine3.js)
│                              ⚠️ V6 chỉ còn MỘT file `CHAY-TAT-CA-V6.sql`
│                              (ba file lẻ A/B/C đã gộp vào nó, xoá 24/08/2026)
├── *.md                         tài liệu (xem mục 5 bên dưới)
├── docs/                        kế hoạch · báo cáo rà soát · bàn giao từng đợt · trang-thai.md (đang làm tới đâu)
└── CHAY-THU-TAI-MAY.bat         bấm đúp để xem thử tại máy
```

---

## 2. Mười nhánh — chia theo VIỆC, không theo file

Mỗi nhánh là **một việc thật**. Muốn sửa việc nào thì mở đúng nhánh đó.

| # | Nhánh | Việc thật của nó | Nằm ở |
|---|---|---|---|
| 1 | **Em vào học** | em mở web, thấy hôm nay phải ôn gì, bấm vào học | `hoc-sinh.html` |
| 2 | **Máy chọn từ cho buổi hôm nay** | từ nào đến hạn, từ nào quá hạn, trần 50 từ/mục · 80 từ/ngày | `engine3.js` |
| 3 | **Máy ra đề** | biến một từ thành câu hỏi, che chỗ trống, trộn phương án | `engine3.js` |
| 4 | **Máy chấm bài** | đúng/sai, gõ thiếu chữ có tính không | `engine3.js` |
| 5 | **Ghi kết quả xuống kho** | lượt trả lời, bậc mới, ngày ôn kế tiếp, chuỗi ngày | `engine3.js` + `sql/` |
| 6 | **Thầy/cô soạn nội dung** | bộ từ, nhập hàng loạt, kho câu hỏi | `admin.html` |
| 7 | **Thầy/cô theo dõi** | tổng quan, chuông, tiến độ, báo cáo tuần | `admin.html` |
| 8 | **Giao bài & hạn nộp** | giao bộ cho lớp/em, hạn nộp, ai còn nợ | `admin.html` + `engine3.js` |
| 9 | **Nền dùng chung** | đọc dữ liệu, ngày giờ, hộp thoại, giao diện | `common.js` + `engine3.js` + `style.css` |
| 10 | **Phép thử** | bốn bộ canh cả web | `kiem-thu/` |

---

### Nhánh 1 — EM VÀO HỌC  (`vocab-app/hoc-sinh.html`)

Trang học sinh chia thành các **màn**, mỗi màn là một khối `<div id="view-…">`.
Đổi màn bằng `switchView(...)` (vào `session`/`flashcard` thì bật `body.dang-lam-bai` — ẩn thanh đáy).

**Khung (bố cục Pop sticker 11/2026 · hình thức Giấy & Mực 22/11/2026):** `<body class="trang-hs">`; `.topbar nav` (3 tab) dính ĐÁY màn hình khi < 768px, nằm trên khi rộng hơn; menu tài khoản `<details id="tai-khoan">` chứa `#whoami` · Đổi mật khẩu · `#theme-btn` · Đăng xuất.

**22/11 — trang em gọn + chuyển động:** dạng GÕ dùng `#answer-zone.vung-go` (không dính đáy); `_openModePickerThat`
dựng 1 thẻ nổi `.mode-card.noi` + dòng gọn `.mode-dong` (`.mode-ds`); nút kết thúc có `.nut-chu/.nut-phu`
(`nextSetBtn`, `renderDone`, retryBtn); chuyển động ở khối cuối `style.css` (`tick-hien`, `man-vao`, `fc-flip-in` chỉ opacity). Xem docs/nhat-ky-luat.md §6a-trang-em-gon.

**22/11 — cài vào màn hình:** `#moi-cai` (lời mời dưới khối Hôm nay, trong `#view-home` nên tự mất khi vào bài) + mục `#menu-cai` trong menu tài khoản. Khối script cuối `hoc-sinh.html` "CÀI VÀO MÀN HÌNH": `veMoiCai` · `tatMoiCai` (nhớ `vocab_tat_moi_cai`, có try/catch) · `caiNgay` (gọi `prompt()` một lần) · `caiTuMenu` · `huongDanIOSHtml` (2 bước, SVG tự vẽ). Android = sự kiện `beforeinstallprompt`; iPhone = chỉ Safari, chưa `navigator.standalone`; ẩn khi `display-mode: standalone`. `<link rel="apple-touch-icon">` ở `hoc-sinh.html` + `dang-nhap.html`. CSS: khối cuối `style.css` "CÀI VÀO MÀN HÌNH". Phép thử: `// NÂNG CẤP 22/11 — HỌC SINH` ở `kiem-thu.js` (manifest/head) và `kiem-thu-mobile.js` (6 ca). Danh sách thử tay: `CHECKLIST-CHAY-THU.md` §3b. Muốn sửa chữ lời mời → `veMoiCai`.

| Màn | Em thấy gì | Khối |
|---|---|---|
| Trang chủ | lời chào + chip chuỗi, khối "Hôm nay" (số từ + một câu + nút chính), lối vào Ôn tập, các bộ được giao | `view-home` |
| Tiến độ của tôi | biểu đồ 7/14/30 ngày (điện thoại mở sẵn 7), ba ô số, danh sách từ | `view-progress` |
| Một bộ từ | danh sách từ trong bộ, nút vào bài | `view-set` |
| Chọn dạng bài | 9 dạng bài để em tự chọn (một dạng nổi, còn lại dòng gọn) | `view-modes` |
| Flashcard | chỉ lật thẻ · nghe · trước/sau · kết thúc | `view-fcmodes` · `view-flashcard` |
| Ôn tập | ba khối: hôm nay · quá hạn 1 · quá hạn 2 | `view-review-hub` · `view-review-list` |
| Đang làm bài | đề bài + ô trả lời + phản hồi | `view-session` |

**Trang chủ (bố cục Giấy & Mực bước 2, 22/11/2026):** `#khoi-hom-nay` chứa `#goal-card` (vẽ bằng `veMucTieu({ need, doneW, chuoi })` — `chuoi` = `loiGiuChuoi(...)`: nhãn · số "X/Y từ" · một câu — KHÔNG còn vòng tròn %) và `#cta-main` (vẽ trong `renderReviewBuckets`). `veDauTrangChu()` chỉ vẽ chip `#chip-chuoi` (chuỗi `null` → "—", title "chuỗi KHÔNG bị mất"). Dải 7 ô ngày `#bay-ngay` + hàm `phanLoaiBayNgay` đã BỎ ở bước 2 (chip đã nói chuỗi; dải nói lại lần hai). Máy tính ≥ 1024px: `.home-luoi` hai cột. Thẻ bộ: `theBoHtml(s, st, today)` = tên → tối đa 2 nhãn `.sc-tags` (hạn · trạng thái nặng nhất · "Giao riêng cho em" nếu còn chỗ) → hàng đáy `.sc-day` = thanh `.sc-bar` "đã học/tổng" (chỉ 100% mới xanh; số đang học/chưa học/đã thuộc nằm trong title + `.sr-only`) + MỘT nút ghost `.sc-vao` bên phải. Cả thẻ có `onclick="openSet(…)"`, nút KHÔNG có onclick riêng (cú bấm nổi lên thẻ → mở một lần). Flashcard / Bài tập chỉ còn ở màn chi tiết bộ (`.hai-nut-lon`).

**Chi tiết bộ (bố cục Pop sticker 11/2026 · hình thức Giấy & Mực 22/11/2026):** đầu màn `.dau-bo` = nút về tròn `.nut-ve` + nhãn hạn `#set-han` (`nhanHanHtml(s, st, today)` — dùng CHUNG với `theBoHtml`); `#set-tien-do` vẽ bằng `veTienDoBo(st)` từ `soLieuBo(words, cfg)` (tính trên gói bộ đã nạp, đúng luật `getSetStats`); `.hai-nut-lon` = Flashcard · Bài tập, hai nút bằng nhau cùng một hàng. Dòng từ `dongTuHtml`: ô bậc nhớ `.bac-chip.w-bac` (I–V, vuông 34px, năm màu cùng độ sáng L) là một ô lưới riêng — máy tính ở đầu cột Mức thuộc, điện thoại ở góc phải ngang tên từ (CSS `#set-words`, không đụng bảng của thầy/cô). Chữ nút Ưu tiên ở một chỗ: hằng `NUT_UU_TIEN` (`icon("zap")`). Chọn dạng bài / chế độ flashcard: `.mode-card` là thẻ sticker (ô biểu tượng · tên · mô tả · trạng thái), một cột < 768px, hai cột từ 768px; `MODES_V3[k].icon` / `FC_MODES[k].icon` (engine3.js) nay là TÊN biểu tượng trong `ICON`, vẽ bằng `icon()`.

**Làm bài (bố cục Pop sticker 11/2026 · hình thức Giấy & Mực 22/11/2026):** hàng đầu `.bai-dau` = nút ✕ tròn `.nut-thoat` (`confirmExit()`) + thanh `#session-bar` + số câu `#bai-dem` "i/N"; `#session-label` là dòng chữ nhỏ in hoa (dạng bài · lượt). Đề trong `.card.the-de` (`.q-term` / `.de-cau` + `.de-phu`); phương án `.choice` = `.keycap` + `.ch-chu` (+ `.ch-nghia` chèn khi sai). Mọi dạng gõ/nghe dựng vùng trả lời bằng `vungGoHtml(item, goiY, ghiChu)` (giữ id `#type-input` `#btn-check` `#type-hint` `#btn-hint` `#btn-skip`). Phản hồi sai: `hienPhanHoi(html, "sai")` → thẻ `.phan-hoi.sai` THAY vào `#answer-zone`, nút Tiếp + đồng hồ 5s từ `nutTiepHtml()`; đồng hồ do `henGioTiep()` chạy và DỪNG HẲN khi em chạm/cuộn/bấm phím/focus (đợt 2, WCAG 2.2.1). Đúng: `hienPhanHoi(…, "dung")` = dải bạc hà "✓ Đúng rồi!"; ô phím đáp án đúng/sai đổi thành ✓/✗; `loaKetQua(chu)` ghi lời đọc vào `#bai-loa` (role=status, có sẵn trong `#view-session`). Điện thoại < 768px: `#answer-zone` dính đáy (`position: sticky`, trần 50dvh); trong phiên (`body.dang-lam-bai`) ẩn cả đầu trang (logo + tài khoản). Màn hết lượt / không còn bài / chưa tải được: `.card.the-bao`. Màn kết quả (`_renderDoneThat`, `_renderReviewDoneThat`): thẻ `.man-xong`, ba ô số `kqSoHtml(r)` (đúng bạc hà · sai san hô · bỏ qua), MỘT nút chính `.btn-sun` (`nextSetBtn(chinh)` thành nút chính khi không còn lượt để làm tiếp); tối đa 3 nút hiện, phần còn lại + hàng đi đâu `.nut-hang.phu` gom vào `<details class="xong-them">` "Đi đâu khác" (`nutXongHtml(chinh, hangDiDau, cho)`); khối chúc mừng `.xong-hom-nay` đứng ĐẦU thẻ kèm chuỗi ngày `.xong-chuoi`; dòng từ chưa đúng `#ds-sai` do `renderRecap` điền; nút mục ôn dùng `ICON_MUC_ON` thay emoji của `BUCKET_META.ico`. Flashcard (`renderFlashcard`): cùng hàng đầu `.bai-dau` (nút thoát gọi `exitFlashcard()`, số thẻ `#fc-dem`); thẻ `#fc-card.flashcard` trong xấp `.fc-xap` (`::before` = thẻ xanh phía sau), mặt trước vàng, mặt sau trắng; hàng bốn nút `.fc-nut` Trước · Nghe (`data-doc`) · Lật · Sau, dính đáy < 768px; "Kết thúc lượt" (`.fc-xong`, `fcFinish()`) chỉ ở thẻ cuối.

**Ôn tập · Tiến độ · hộp thoại (bố cục Pop sticker phase 5 · hình thức Giấy & Mực 22/11/2026):** trang Ôn tập (`showReviewHub`) vẽ ba `.rh-box` — có việc = THẺ TRUNG TÍNH `.od2/.od1/.today` (mức gấp chỉ ở màu ô biểu tượng `.rh-ico`: đỏ/cam/màu nhấn qua biến `--mau-muc`; 4 ô `.rv-stat` thẳng trên nền thẻ; nút `.rh-nut.btn-ink` vẽ GHOST vì nút đậm duy nhất của màn là `#rh-tong .cta-main` "Ôn tất cả"; hai nút phụ `.rh-nut2`), trống = `.rh-box.trong` (viền đứt, không nút); biểu tượng mục lấy `ICON_MUC_ON` (đầu script). Danh sách ôn (`openReviewList` / `renderReviewList`): đầu `#rl-head` là CÙNG khối màu của mục, dòng từ cùng khuôn chi tiết bộ (ô bậc `.w-bac`, `.nut-doc`) — CSS dòng từ áp cho `:is(#set-words, #review-list-body)`. Tiến độ: `#pg-tiles` ba ô TRUNG TÍNH `.tile.mint/.sun/.blue` (tên lớp giữ, màu chỉ ở biểu tượng nhãn); chip `#pg-chips .chip` viên thuốc (đang chọn `.on` = nền nhấn nhạt + chữ nhấn); ô tìm `#pg-search` trong nhãn `.chip-tim` (kính lúp SVG). Bước 2 (22/11/2026): danh sách từ `#pg-body` = mỗi THƯ MỤC một thẻ (`<details class="card">`, khoá `f:`, tiêu đề `.folder-sum` + số bộ `.fd-so` + tối đa 2 nhãn `.fd-tags`), BỘ bên trong là dòng phẳng `.pg-bo` (`<details>`) kẻ mảnh (không còn thẻ xám lồng thẻ), tối đa 2 nhãn `.s-alert`; bốn ô số `.kpi` trong "Lịch sử học" không nền (CSS `#view-progress .kpi`, bảng thầy/cô giữ ô xám). Hộp thoại (`.modal`, `confirmBox` → `.modal.dlg`): nền `--noi`, viền 1px + bóng mềm `--bong-noi`, hàng nút `.dlg-actions` (nút chính `.btn-sun`); < 768px là tấm trượt bám đáy rộng hết màn. Toast `#toast`: viên thuốc lớp nổi `--noi` chữ thường + chấm màu đầu dòng (lỗi `.err` = nền đỏ nhạt). Băng `bangCanhBao` (common.js): lớp nổi `--noi` + bóng mềm, biểu tượng cam, `.cb-btn.btn-ink` Thử lại (nút chính), `.cb-x` biểu tượng — vẫn THAY chứ không chồng theo `data-cb`.

**Đề xuất B (10/12/2026, phía em):** bộ 0 từ ẩn `.hai-nut-lon` + ô tìm + chú thích I–V, chỉ còn dòng "Bộ này chưa có từ — thầy cô sẽ thêm sau." (`_openSetThat`, `renderSetWords`). Mọi câu lỗi cho em đọc đi qua `loiDeHieu(e)` (engine3.js, dựa `laLoiMang`) — KHÔNG in `e.message` ra màn hình (chỉ `console.warn`); `taiMan` vẽ câu đó + nút `.nut-thu-lai` ≥ 44px trong khối. Tên bộ `.sc-title` kẹp 3 dòng + `title` đủ tên. Dòng từ `dongTuHtml`: `hangNutTu` trả MỘT nút `.nut-them` (⋯, `data-menu-tu`, aria-haspopup/aria-expanded) + menu `.w-menu` chứa Ưu tiên / Đã thuộc (vẫn là `data-uutien` / `data-nghi`); mở/đóng ở `nutTheoDuLieu("data-menu-tu")`, Esc và chạm ngoài đóng. Khung chờ `KHUNG_CHO_THE / _DONG / _BIEUDO` (class `.sk`, tĩnh — `.trang-hs .sk { animation: none }`) thay chữ "Đang tải...". Phép thử: khối `ĐỀ XUẤT B` trong kiem-thu-2.js + kiem-thu-mobile.js.

**Rớt mạng · F5 · tab giữa bài (rà soát 21/11/2026):** lưu hụt một câu → `hienLuuLai(e, thửLại)` hiện nút `#btn-luu-lai` gửi lại ĐÚNG kết quả cũ. Cả ba đường ghi (chọn, gõ, nối) đi qua `luuCau`: "Đang lưu…" ngay, 4,5 giây chưa xong thì hiện thẻ, mỗi câu chỉ một lượt gửi đang bay; lượt treo bị `coHan` (engine3.js) cắt sau 8 giây rồi gửi lại — KHÔNG BAO GIỜ hiện lại "Bỏ qua". Màn nào có "Đang tải..." bọc bằng `taiMan` (băng cảnh báo + Thử lại qua `bangThuLai`: nút khoá "Đang thử lại…", hụt nữa thì "Vẫn chưa có mạng"): `showReviewHub` → `_showReviewHubThat`, `openModePicker` → `_openModePickerThat`, `openFlashcardPicker` → `_openFlashcardPickerThat`, `openFlashcard` → `_openFlashcardThat`. F5 mở lại đúng màn: `moManLucVao` đọc `history.state` qua bảng `MO` (dùng chung với Back) — thêm màn mở lại được thì thêm vào `MO`. Đang làm bài/flashcard mà bấm tab trên cùng → `moTab`: đi qua lối thoát như ✕ rồi mở đúng tab vừa bấm. **Câu đã trả lời mà chưa vào kho (D1 B5, 25/12):** `giuCau` ghi vào localStorage khoá theo em TRƯỚC khi gửi, `boCau` xoá khi kho nhận; `guiCauCho` gửi ngầm (đầu mỗi màn qua `guiTruoc`, và lúc máy báo có mạng), `veBaiVuaMo` trả lời lại khi em vào đúng buổi đó. Chỉ trong ngày, cùng biên nhận nên không trùng. Thanh "tải hụt" chỉ có một, của màn đang đứng (`goThanhTaiHut`). Mở bài mới đi qua `moManBai` (xoá đầu đề + phiên cũ). Nối từ: `.match-item` là `<button>` có `aria-pressed`. Chế độ flashcard trống: `theCuaCheDo` (engine3.js).

Chỗ hay phải sửa:
- **thứ tự việc em phải làm** → `THỨ TỰ ƯU TIÊN VIỆC CỦA EM`
- **em xin bỏ một từ** → `EM XIN CHO NGHỈ MỘT TỪ`
- **sai rồi thì hiện gì** → `hienPhanHoi` · `xemDayDu` · nghĩa các phương án gắn sẵn vào câu lúc dựng buổi: `ganGiaiNghia` (engine3.js) — `traNghiaPhuongAn` chỉ còn cho câu cũ dở trong phiên
- **lật thẻ lần đầu = +5% mức nhớ, đúng một lần** → `fcFlip` → `ghiDaXemThe`
  (⚠️ ba nút "Khó nhớ / Bình thường / Dễ nhớ", phím `1/2/3` và vuốt lên đã **bỏ hẳn**
  27/08/2026 — đừng dựng lại)
- **câu thiếu nội dung: chỉ đi tiếp khi kho đã ghi xong** → `boQuaCauHong`
- **từ vượt trần 50** → `curBuckets.hoanLai`, hiện nhãn "⏳ chờ tới lượt"
  (⚠️ trang học sinh **không có** nút tự dời lịch — đã bỏ ở v85, xem chú thích
  "TỪ QUÁ HẠN QUÁ 3 NGÀY — CHỈ THẦY/CÔ XỬ LÝ" trong `hoc-sinh.html`)

---

### Nhánh 2 — MÁY CHỌN TỪ CHO BUỔI HÔM NAY  (`vocab-app/js/engine3.js`)

Đây là nhánh **dễ gây hiểu nhầm nhất**: mọi con số "em còn bao nhiêu từ" đều ra từ đây.

| Việc | Tìm chữ |
|---|---|
| Gom từ đến hạn thành ba mục | `loadDueBuckets` |
| Trần 50 từ mỗi mục (`CAP_ON_TAP`), 80 từ/ngày cho cả ba (`TRAN_CHUNG_NGAY`), xếp yếu nhất trước | `chiaTuTheoTran` · `xepHangOnTap` |
| Bắt đầu một mục ôn | `startReviewBucket` · `reviewBucketStatus` (trước 3h sáng làm tiếp buổi hôm qua: `phienOnDoHomQua`) |
| Từ quá hạn bao nhiêu ngày | `overdueDays` · `overdueBadge` · `overdueSummary` · `overdueMeta` |
| **"Từ này còn nợ ôn không?" — MỘT chỗ trả lời** | `denHanRoi` · `quaHanRoi` (đều đi qua `overdueDays`) |
| Từ đã thi xong bậc 5 → hết nợ vĩnh viễn | `daHoanTatBac5` (kiểm trong chính `overdueDays`) |
| Bộ cột đọc `srs_states` — MỘT chỗ liệt kê | `cotSrs` · `SRS_COT_CO_BAN` |
| Hạn nào tính cho em nào (em mới vào lớp · hạn riêng thắng hạn lớp) — trang em, chuông, Việc cần làm, Tồn đọng, Đánh dấu đã xong | `taoLuatHan` · `ngayVaoLop` (common.js) |
| Bộ giao quá hạn → ép từ chưa học lên bậc 1 | `loadReviewBundle` · dòng ép dựng ở MỘT chỗ `dongEpNo` (bảng Tồn đọng của thầy dùng lại để đếm em chưa mở web) |
| Từ nợ (`auto_qua_han`) luôn ở "Ôn hôm nay", kể cả sau "Đã xong"/dời hạn | `laTuNoHomNay` (dùng ở `bucketOf` + `chiaTuTheoTran`) |
| Máy tự cho nghỉ sau 4 tuần | `NGAY_CHO_NGHI` |
| Ảnh chụp mục ôn (để tải lại trang không đổi mục) | `review_bucket_snapshot` |

---

### Nhánh 3 — MÁY RA ĐỀ  (`vocab-app/js/engine3.js`)

| Việc | Tìm chữ |
|---|---|
| Dựng danh sách câu cho một buổi | `buildReviewItems` · `loadSetBundle` |
| Khoét chỗ trống trong câu điền từ | `cheChoTrong` |
| Gom đủ 4 phương án, bỏ trùng | `dungBoPhuongAn` · `napNguonNhieu` |
| Chín dạng bài và tên gọi của chúng | `MODES_V3` |
| Nạp câu do thầy/cô soạn | `napCauHoiChoTu` |
| Từ không dựng nổi câu nào | `ghiTuHongVaoPhien` (ghi hụt là **ném lỗi**; ô bỏ qua chuyển `word_id` → `tu_hong` để kho V15/V16 đóng được buổi — R1#2 20/12) · `kiemTraLaiThieuNoiDung` |

---

### Nhánh 4 — MÁY CHẤM BÀI  (`vocab-app/js/engine3.js`)

| Việc | Tìm chữ |
|---|---|
| Chấm câu tự gõ (phải đúng chính tả) | `checkTyped` |
| **Chấm bài: đúng HAI luật, máy không tự chia đuôi** | `checkTyped` |
| Gắn câu thầy dán vào đúng từ (chỉ phía thầy/cô) | `inflectForms` · `wordsMatch` · `posCuaTu` |
| Chấm cả nhóm đồng nghĩa | `item.alt` trong `checkTyped` |
| Bỏ qua = trả lời sai | `submitAnswer` · `laTraLoiThat` |
| Nối từ nhiều vòng | `submitMatchingGroup` |

---

### Nhánh 5 — GHI KẾT QUẢ XUỐNG KHO  (`engine3.js` + các file migration)

⚠️ Nhánh nguy hiểm nhất: ghi hỏng ở đây là **tiến độ học của em sai**, mà nhìn
màn hình không thấy gì lạ.

| Việc | Tìm chữ |
|---|---|
| Ghi một lượt trả lời | `recordAttempt` · `chenLuotTraLoi` |
| Ghi nguyên khối trên máy chủ — đường ghi DUY NHẤT (T4 23/12 bỏ đường lui V12–V18) · kho thiếu hàm thì báo tên file | `ghiLuotNguyenKhoi` · hàm SQL `ghi_luot_tra_loi_v15` · `loiKho` |
| Buổi học xong chưa — đếm theo Ô CÂU (V15) | `phien_con_thieu` · `ghi_luot_tra_loi_v15` · `item_index` |
| Hai tab chỉ ra MỘT phiên | `layHoacTaoPhien` · `lay_hoac_tao_phien_v16` |
| Mã chống ghi trùng khi bấm lại | `idem_key` (V14) |
| Tính bậc mới sau lượt đầu ngày | `applyFirstOfDay` · `dungSrsMoi` |
| Tụt tạm rồi leo lại từng bậc | `recover_stage` |
| Chuỗi ngày học | `CHUỖI NGÀY HỌC` · `ghiNgayRanh` |
| Mốc 45/60 từ mới mỗi tuần | `demTuMoiTuanNay` · `chuaVaoBac1` · `MOC_TU_MOI_1` |
| Cửa vào bài tập nhắc "học đủ rồi" | `startMode` (chỉ MỘT mốc, dùng `_tuMoiTuan`) |
| Mục ôn xong chưa — MỘT nguồn duy nhất | `trangThaiMucOn` (từ thiếu nội dung chặn `xong`, KHÔNG chặn `duLuot` — R1#8) |
| Số từ BẮT BUỘC còn lại (nút chính, khối Hôm nay, tab Ôn tập, ô Cần ôn) | `demConLaiBatBuoc` (engine3) — lượt phụ mục quá hạn không tính (R1#1 20/12) |
| Xong HẲN (hiện dấu, chuyển mục, thưởng) | `xongBatBuoc` |
| ⚠️ Chuỗi ngày học dùng luật RỘNG HƠN, đừng nhầm | `duChoChuoi` → `xongFlowBatBuoc` |
| Đủ để CỘNG CHUỖI ngày học (quá hạn: 1 lượt) | `duChoChuoi` |
| Lượt ≥ 80% Bỏ qua không tính chuỗi (G1) | `luotBoQua` · `TI_LE_BO_QUA_LUOT` · `soLuotThat` |
| Câu "còn thiếu gì để giữ chuỗi" (khối Hôm nay) | `loiGiuChuoi` → `veMucTieu({ chuoi })` |
| Đếm chuỗi ngày học + ngày đóng băng (đề xuất 17) — MỘT hàm cho trang em, biểu đồ, bản in, game | `demChuoi` (`js/chuoi.js`) · `getStudentActivity().ngayDongBang` · câu 🧊 trong `loiGiuChuoi(…, dongBang, choGiu)` · sáng sau ngày hụt: `choGiuChuoi` → chip "N ngày 🧊" (`veDauTrangChu`) |
| Hôm qua xong 1 lượt mọi mục, qua 0h mới mở lại (trước 3h) → ghi dấu cho hôm qua | `vaDauHomQua` (gọi trong `layBuckets`) |
| Buổi ôn hôm qua còn dở, trước 3h sáng → làm tiếp (đề xuất 14) | `GIO_CHO_LAM_TIEP` · `phienOnDoHomQua` · `choLamTiepHomQua` · `gioVN` (common.js) · `_bkLucMoBuoi` + `mucCuaNgayCu` (dấu chuỗi ngày của buổi) · `bk.phienHomQua` → `mucBatBuocTiepTheo` (nút chính + câu nhắc trang chủ) |
| Mốc 10 câu không đếm Bỏ qua | `cauTinhNgayHoc` · `activitySeries().hoc` · `byDay` |
| Sai khi luyện sớm không đổi lịch · rải ngày hẹn ±1 | `applyFirstOfDay` · `lechNgayHen` |
| Từ nằm trong mục mà chưa hề được hỏi | `chuaHoi` · `daTraLoi` |
| Đóng phiên ôn dở của ngày cũ | `dongPhienOnCu` |
| **Web tự biết kho còn thiếu file .sql nào** | `khoThieuFile` · `KHO_CAN_BAN` · `KHO_FILE_BAN` |

⚠️ **Thêm một file `V…-MIGRATION-….sql` mới thì phải sửa kèm hai chỗ trong
`engine3.js`: tăng `KHO_CAN_BAN` và thêm một dòng vào `KHO_FILE_BAN`.** Không thì
chuông vẫn im khi kho chưa chạy file đó — đúng cái đã hỏng ở V17. Có phép thử canh
(tìm *"kho thiếu file"* trong `kiem-thu.js`), quên là báo đỏ ngay.

Bên phía kho, theo đúng thứ tự:
- `V13-MIGRATION-TOAN-VEN-HOC-TAP.sql` (hàm ghi) — **đã chạy, không đụng lại**
- `V14-MIGRATION-GHI-CHAC-CHAN.sql` (chống trùng, `luu_tu_va_nghia`) — **đã chạy, không đụng lại**
- `V15-MIGRATION-PHIEN-HOC-CHINH-XAC.sql` — **đã chạy, không đụng lại**
- `V17-MIGRATION-HOAN-TAT-BAC-5-VA-LUU-NGUYEN-KHOI.sql` — **đã chạy 26/08/2026**.
  Thêm đúng một cột `srs_states.hoan_tat_bac_5`. Không sửa một dòng dữ liệu nào.
- `V18-MIGRATION-HOAN-TAT-BAC-5.sql` — **đã chạy 26/08/2026**. V17 thêm cột nhưng QUÊN
  dạy hàm ghi biết cột đó, nên dấu "đã thi xong" bị kho im lặng bỏ qua. V18 thay
  `ghi_luot_tra_loi_v15` bằng bản cùng chữ ký, cùng luật, chỉ thêm việc ghi cột mới.
  Không sửa dòng dữ liệu nào — nên ngay sau khi chạy vẫn là **0 từ có dấu**, đúng
  thiết kế. Xem docs/nhat-ky-luat.md §6a-3octodecies.
- `V16-MIGRATION-TOAN-VEN-PHIEN-VA-NOI-DUNG.sql` — **đã chạy 26/08/2026, không đụng lại**.
  Là file migration đầu tiên có SỬA DỮ LIỆU: trước khi tạo chỉ mục
  `uq_phien_dang_lam` nó đã đóng 15 buổi ôn cũ còn kẹt và dọn 5 hoạt động bị nhân
  đôi (giữ dòng đi xa nhất). Không xoá dòng nào.
- `KIEM-TRA-TRUOC-SAU-V16.sql` — **chỉ đọc**, dán được cả trước lẫn sau khi chạy V16.
- `KIEM-TRA-TRUOC-SAU-V15.sql` — **chỉ đọc**, dán được cả TRƯỚC lẫn SAU khi chạy V15.
  Mục 4 tự suy lại số thứ tự ô nên trả lời được "chỉ mục chống trùng có tạo được không"
  ngay từ trước. Mục 7 hỏi chính hàm của V15 nên chưa chạy V15 thì nó báo *CHƯA CHẠY V15*.

---

### Nhánh 6 — THẦY/CÔ SOẠN NỘI DUNG  (`vocab-app/admin.html`)

Đây là nhánh có nhiều việc "dán hàng trăm dòng một lúc" nên **rất hay gặp lỗi
nửa chừng**. Toàn bộ nhánh này đã được làm cho "ghi tới đâu chắc tới đó".

| Màn | Khối HTML | Việc |
|---|---|---|
| Danh sách bộ từ | `tab-sets` | tạo bộ, xếp vào thư mục, nhân bản |
| Chi tiết một bộ | `tab-setdetail` | thêm từ, sửa từ, nhập hàng loạt |
| Kho câu hỏi | `tab-bank` | dán câu, gắn nghĩa, soát câu tồi |

Panel trượt (`moPanel` / `dongPanel`): đọc hụt trong `moPanelTu` / `moPanelCauHoi` / `moPanelGiaoTu` → `panelDocHut` (lời báo + Thử lại); mở panel thì focus vào nút ✕, Tab bị giữ trong panel và bảng lệnh ⌘K (bẫy Tab đặt ngay dưới `dongPanel`), đóng thì trả focus về nút đã mở (rà soát đợt 2). Đọc hụt ở Chi tiết bộ / Kho câu hỏi / Cài đặt → băng `bangCanhBao` id `chi-tiet-bo` / `kho-cau-hoi` / `cai-dat` + Thử lại (rà soát 21/11). Đổi tên bộ: nút `#sd-sua-ten` hoặc bấm đúp `#sd-title` → `suaTaiCho`. Cài đặt SRS (`saveSrsConfig`): ô trống/không phải số báo ngay dưới ô (`.cfg-loi`), không tự điền mặc định; hai trọng số phải cộng đúng 100. Tên đăng nhập LUÔN chữ thường (`addStudent`, trang đăng nhập, đăng ký).

**Nhập hàng loạt (dán từ Excel):**

| Việc | Tìm chữ |
|---|---|
| Tách từng dòng đã dán | `parseBulkText` · `parseBulkLine` |
| Dòng `>` là câu luyện tập của nghĩa ngay trên | `cauTuDongTuBulk` |
| Xem trước trước khi nhập | `previewBulkImport` |
| Ghi xuống kho theo từng lô, chỉ ghi phần thiếu | `nhapTuTheoLo` · `docNoiDungBo` |
| Sổ ghi dở (nhớ lô nào đã xong, đối chiếu lại được) | `soDoc` · `soLuu` · `veSoNhapTu` · `soDoiChieu` |
| Báo cáo từng dòng thành/bại | `veBaoCaoNhap` |
| Nút "Nhập" | `bulkImport` |

**Kho câu hỏi:**

| Việc | Tìm chữ |
|---|---|
| Phân tích các dòng vừa dán | `bankAnalyze` · `bankPreview` |
| Lưu câu, bỏ qua câu kho đã có | `bankSave` · `docCauDaCo` |
| Sổ ghi dở của phần câu | `veSoNhapCau` · `soCauLuuTiep` · `soCauDoiChieu` |
| Nhãn nghĩa `**attack**(v)` · `**bank**#2` | `RE_DANH_DAU` · `nghiaTheoNhan` · `boNhanNghia` |
| Bảng gắn nghĩa cho cả một từ | `dnMotTu` · `ganNghiaBangHtml` · `panelDaNghia` |
| Máy xếp thử (chỉ báo cáo, không tự ghi) | `dnXepThu` · `dnApGoiY` |
| Dựng câu từ ví dụ sẵn có | `dungCauTuViDu` |
| Câu hay bị sai | `panelCauToi` |
| Làm thử một câu như em thấy | `lamThuCau` |

**Sửa một từ:** `saveEditWord` — sửa tại chỗ, giữ nguyên mã nghĩa, bước xoá để
cuối cùng. Đừng quay lại kiểu "xoá sạch rồi chèn lại".

---

### Nhánh 7 — THẦY/CÔ THEO DÕI  (`vocab-app/admin.html`)

| Màn | Khối HTML | Việc |
|---|---|---|
| Tổng quan | `tab-overview` | "bảng tin" (22/11): dòng tóm tắt `#ov-today` → 3 ô số `#ov-pulse` → thẻ Việc cần làm `#ov-viec` (bọc `#action-center`, hiện sẵn 3 việc nặng nhất, còn lại sau "Xem cả N việc") → thẻ lớp `#ov-lop` → Lịch sử học gập `#ov-lichsu` |
| Lớp & Học sinh | `tab-classes` | danh sách em, đổi mật khẩu, nhắc em |
| Tiến độ | `tab-progress` | lớp → em → từng từ, và nhánh "theo bộ từ" |
| Cài đặt | `tab-settings` | 9 tham số của thuật toán + đổi mật khẩu thầy |

| Việc | Tìm chữ |
|---|---|
| Chuông thông báo, ẩn vĩnh viễn việc đã xử lý | `loadNotifications` (hai nhịp nối nhau, nhịp sau = `viecHetCau`) · `dungNotis` (danh sách việc DUY NHẤT của chuông + Việc cần làm) · `notiIsHidden` |
| Hỏi trước khi bỏ chữ chưa lưu (hộp, panel, Cài đặt) | `oDaSua` · `hoiBoThayDoi` · `roiCaiDat` · `roiPanel` |
| Xếp tên em như sổ điểm (theo tên gọi) | `soTen` |
| Danh sách việc ở Tổng quan (gộp "Nên làm trước" + "Việc cần xử lý", Giấy & Mực bước 3) | `TRUNG TÂM XỬ LÝ` · `renderActionCenter` · `viecDong` / `chamMuc` (chấm mức chữ+màu) · vẽ từ `_notis`: `acSetRow` (n.bo) · `acXinRow` (n.xin) · `acClassRow` / `acStudentRow` (n.em, câu ở `cauLop`) · `viecChuong` (tối đa 3 việc khác) · còn lại đếm ở "Còn N việc trong chuông" → số chuông = số dòng + N |
| Bảng tin Tổng quan: dòng tóm tắt · 3 ô (chỉ ô đáng lo có màu) · thẻ lớp | `BẢNG TIN TỔNG QUAN` · `veBangTin` (vẽ lại khi `loadOverview` HOẶC `loadNotifications` về) · `ovCache.tom` / `ovCache.lop` (số từ `per[]`: `laNgayCoHoc`, `quaHanRoi`, % đúng 7 ngày) · `chuYTheoLop` (em cần chú ý = `_ac.students`) · `NGUONG_QUA_HAN_TB` (ngưỡng tô cam ô quá hạn) · `_acTong` (số việc, `renderActionCenter` ghi) |
| Menu tài khoản quản trị (Cài đặt · đổi nền · Đăng xuất) | `#tai-khoan` trong `.tb-phai` · `MENU TÀI KHOẢN` (nút `#theme-btn` viết sẵn → `mountThemeButton` không gắn thêm) |
| Bảng từ bị đẩy lùi khỏi buổi ôn | dòng `#ov-tondong` (`tonDongDong`, vẽ trong `renderActionCenter`) → panel · `tdBoQua` · `tdDuyetBo` |
| Menu ••• của mọi dòng quản trị | `nutMenu(khoá, tiêu đề, việc)` → `moMenuDat` → `moMenu` (dựng động, ↑↓ Esc) · `moMenuTinh` (menu viết sẵn trong HTML: Chi tiết bộ, Kho câu hỏi) · `menuHocSinh` (dòng em ở Lớp & HS) |
| Trung bình mỗi em (không dùng tổng) | `TRUNG BÌNH MỖI EM` |
| Tiến độ: 3 cấp trong một tab | `pgShow` · `loadProgress` |
| Tiến độ theo bộ từ | `loadSetProgress` |
| Báo cáo tuần để gửi phụ huynh | `weeklyReport` |
| "Im ắng N ngày" — MỘT cách đếm (trừ ngày rảnh) | `soNgayImAng` · `laImAng` (engine3.js) · `emImAng(s, d)` (admin.html — em nào LÀ im ắng: ≥ 3 ngày, trừ em vừa tạo; mọi màn gọi hàm này) · `imAngCua` / `pgImAng` (Tiến độ, `pgStat._nghi`) — Tổng quan · Em cần chú ý · Tiến độ · báo cáo tuần · Lớp & HS (`quietOf`, G2: tên bộ nhúng vào `asg:all` để giữ trần 8 lượt) |
| Một con số "quá hạn" (bỏ quên thật) cho trang thầy — A1 | `demQuaHanThat(states, moc)` (engine3) → `boQuen` / `cho` · Tiến độ `p.qh` → `choToiLuot`/`odThatCua` · Lớp & HS `g.qh` |
| Em cần nhắc hôm nay + Chép danh sách (Tổng quan) — A4 | `danhSachCanNhac` · `veNhac` (`#ov-nhac`) · `chepDsNhac` / `vanBanNhac` (admin.html) |
| Lớp & HS dạng thẻ trên điện thoại — A5 | CSS `@media (max-width: 600px)` `[data-class-wrap] .tablewrap` · Mật khẩu/Level trong `menuHocSinh` (`.ctx-dt`) |
| Phần "chờ tới lượt" (vượt trần 50) không gọi là cần ôn/bỏ quên | mốc chung `mocChoToiLuot` · `laChoToiLuot` · `overdueSummary(states, moc)` (engine3) · trang thầy `choToiLuot`/`odThatCua` (Tiến độ, báo cáo tuần, bản in, thẻ bộ), `odThat` (Tổng quan), Lớp & HS · trang em `_mocChoEm` (thẻ bộ) + ô "Cần ôn hôm nay" = `demConLaiBatBuoc` + `bk.hoanLai` |
| "Hay quên" chỉ tính 30 ngày (L3, V24) | `soLanQuen` (engine3) đọc `lan_quen_cuoi`; dùng ở `applyFirstOfDay`, `needsExtraDrill`, `doKhoOnTap`; `dungSrsMoi` gửi cột khi kho có. Kho chưa V24 → luật cũ |
| Cờ "làm vội" | `dauLamVoi` · `LAM_VOI` (admin.html) → ô "Nhịp làm bài" trang một em |
| Trùng tên hai tài khoản | `khoaTenHS` (admin.html) → dòng "trùng tên với …" ở Lớp & HS |
| Xem như học sinh thấy (chỉ đọc) | `XEM NHƯ HỌC SINH THẤY` |
| Bảng lệnh ⌘K | `BẢNG LỆNH` |
| Cài đặt báo kho chưa chạy đủ file .sql | `ghiKhoCaiDat` (đi qua `khoThieuFile`) |
| Ca nặng (em không làm bài được / mất kết quả): việc Gấp ở chuông, không ẩn được | `khothieu` · `laKhongAnDuoc` |
| In báo cáo từng em (A4) / cả lớp (mỗi em một trang) | `IN BÁO CÁO HỌC SINH` · `duLieuBaoCao` · `trangBaoCaoHtml` · `dungBaoCao` · `inBaoCaoEm` / `inBaoCaoLop` · CSS `BÁO CÁO IN ĐƯỢC` (`#in-bao-cao`, `body.dang-in`) |
| Chuông gọn: nhóm Gấp / Nên làm / Khi rảnh, 1 câu + 1 hành động | `notiNhomHtml` · `notiHtml` · CSS `CHUÔNG THÔNG BÁO GỌN` |

---

### Nhánh 8 — GIAO BÀI & HẠN NỘP

| Việc | Tìm chữ | File |
|---|---|---|
| Giao bộ cho lớp / cho em | `renderAssignments` · `filterAsgStudents` | `admin.html` |
| Giao thêm từ lẻ | `PANEL "GIAO THÊM TỪ"` | `admin.html` |
| Bộ nào em nhìn thấy | `getVisibleSets` | `common.js` |
| Một bộ đã xong chưa | `getSetStats` · `unfinished` | `engine3.js` |
| Đếm từ trên trang em (đã học · đang học · nhớ tốt · còn yếu · chờ duyệt · quá hạn) | `congTuEm` · `laTuDaHoc` — gọi từ `getSetStats` (Trang chủ), `soLieuBo` (chi tiết bộ), `demTienDo` (Tiến độ) | `engine3.js` · `hoc-sinh.html` |
| Câu nghe khi máy không phát tiếng ("xem từ bằng chữ" = không tính gì) | `renderListenQuestion` · `boCauXemChu` → `sangCauXemChu` | `hoc-sinh.html` · `engine3.js` |
| Em xin nghỉ / rút lời xin nghỉ một từ | `guiXinNghi` · `rutXinNghi` · `napLaiSauDoiTu` | `hoc-sinh.html` |
| Nhãn lịch của một dòng từ (bộ từ + danh sách mục ôn) | `lichTuHtml` | `hoc-sinh.html` |
| Dòng "Còn N câu chờ gửi" | `veCauCho` | `hoc-sinh.html` |
| Bộ quá hạn kéo từ vào bài ôn | `loadReviewBundle` | `engine3.js` |

---

### Nhánh 9 — NỀN DÙNG CHUNG

**Đọc dữ liệu (`engine3.js`)** — ⚠️ đọc hụt mà im lặng là gốc của gần hết mọi lỗi cũ:

| Dùng khi | Hàm |
|---|---|
| Đọc để ra quyết định — hỏng thì NÉM LỖI | `fetchAllStrict` |
| Cần tự xử lý phần đọc hụt | `fetchAllCo` |
| Danh sách mã dài (URL dễ quá dài) | `docTheoLo` · `chiaLo` — ⚠️ các lô chạy SONG SONG qua `runPooled` |
| Đệm 25 giây, xoá ngay khi có lệnh ghi **ĐÚNG BẢNG ĐÓ** | `cachedFetchAll` · `bustQueryCache(bang)` · `soiBangTrongKhiDoc` |
| **Lật trang bằng MỐC (không "bỏ qua N dòng")** | `fetchAllCo` tham số `khoa` · `_fetchAllTheoMoc` |
| **Xin 5000 dòng/lượt, có lưới chống đọc thiếu** | `XIN_MOI_LUOT` · `daDoTran` trong `_fetchAllTheoMoc` |
| Nhớ tạm kết quả của MỘT việc đọc (không chỉ một câu) | `nhoTam` — dùng cho `loadSetBundle` |
| **Đi nhờ** thứ màn khác đã tải, KHÔNG tự đi tải | `nhoTamCoSan` — thiếu thì trả null, không hỏi kho |
| Số câu đang bật của từng từ (cho danh sách bộ) | `docSoCauTheoTu` — đi nhờ `so_cau` của V22, không được thì đọc như cũ |
| Bản cũ nuốt lỗi — **cố tình để nổ** | `fetchAll` |

**Ba hàm tóm tắt của V21** — hỏi kho **một lượt** thay vì hàng chục. Cả ba đều có
**đường lui** về lối đọc cũ khi kho chưa chạy V21 (`_coHamTomTat`, `_goiTomTat`):

| Cần gì | Hàm phía web | Hàm dưới kho |
|---|---|---|
| Lượt trả lời gom theo (em, ngày VN) | `docLuotTheoNgay` · `docLuotAdmin` | `tom_tat_luot_theo_ngay` |
| Toàn bộ `srs_states` trong một lượt | `docSrs` · `docSrsTatCa` | `srs_tat_ca` |
| Số Tổng quan từng em (đến hạn · quá hạn thật · chờ tới lượt · đang học) | `docTomTatTongQuan` (V25) · đường lui `tomTatTongQuanJs(docSrs(), dauNgay)` — cùng luật, kiem-thu-sql.js so từng ô | `tom_tat_tong_quan` |
| Trạng thái từ cả trường, bản gọn: chuông · Lớp & HS · Tiến độ (dòng gom có `n` → cộng `r.n \|\| 1`) | `docSrsGon` (V27) · đường lui `docSrs` | `srs_gon` |
| Từ sắp hết câu (chuông) | `docSapHetCau` (V27) · đường lui `docSoCauDaDung` + `docFodChoMucNho` | `tu_sap_het_cau` |
| Lượt trả lời của MỘT em gom theo từ (Tiến độ em · trang một em) | `docLuotTheoTu` (V27, đường lui ngay trong hàm) | `luot_theo_tu` |
| Từ + nghĩa của các bộ (Tiến độ em) | `docTuCuaBo` (V27, đường lui ngay trong hàm) | `tu_cua_bo` |
| Lượt đầu ngày **gần nhất** của từng từ | `docFodChoMucNho` · `docFodGanDay` · `fodThanhMang` | `fod_gan_day` |

⚠️ Cả trang thầy/cô dùng **một cửa sổ ngày duy nhất** (`ADMIN_NGAY_LUOT` = 30), màn
hình nào cần hẹp hơn thì tự lọc dưới máy — lọc dưới máy không tốn lượt mạng nào.

**Ngày giờ (`common.js`)** — cả web tính theo **giờ Việt Nam (UTC+7 cố định)**:
`ngayVN` · `todayStr` · `dauNgayVN` · `addDaysStr`.
⚠️ Không bao giờ cắt chuỗi `toISOString()` để lấy ngày.

**Giao diện chung (`common.js`)**: `toast` · `confirmBox` · `modal` · `esc` ·
`bangCanhBao` · `toggleTheme` · `chonCheDoMau` (chưa bấm nút đổi thì theo màu máy) · `capNhatThemeColor` (đồng bộ hai thẻ `<meta name="theme-color">` #F3F0E8 / #1C1B19 với chế độ đang hiệu lực) · `capNhatNutMau` · `icon(ten)` (biểu tượng SVG dùng chung, bảng `ICON`; thay emoji làm biểu tượng) · `veBieuTuongTinh` (thay `<span data-ic="tên">` trong HTML tĩnh bằng `icon()`) · `taoToast` (#toast tạo sẵn lúc nạp, role=status; `toast(msg, true)` đổi sang role=alert) · `giuHopThoai` (đợt 2: role=dialog/aria-modal/aria-labelledby, Tab xoay vòng trong hộp, Esc = bấm ra ngoài, trả focus khi đóng — gắn cho MỌI `.modal-back`, kể cả `modal()` của hoc-sinh/admin, nhờ MutationObserver ở cuối nhóm hộp thoại). Trang đăng nhập: `<form id="form-login">` + hàm baoLoi trong script của trang (lỗi tại chỗ `#dn-loi` role=alert, `aria-invalid`). Chống chớp tối: script nhỏ ở `<head>` 4 trang (cùng luật `chonCheDoMau`). Font nạp bằng `<link>` ở `<head>`. Thư viện Supabase TỰ CHỨA: `js/supabase.js` (bản UMD 2.119.0 từ npm, lệnh npm pack @supabase/supabase-js@2.119.0, lấy tệp dist/umd/supabase.js trong gói; 10/12/2026 thay cho cdn.jsdelivr.net), nạp ở 6 trang và nằm trong `SHELL` của `service-worker.js`. Nâng cấp = chép tệp mới đè lên + tăng CACHE. Hai trang đăng nhập nạp `css/dang-nhap.css` (TỰ SINH từ style.css bằng `node kiem-thu/tach-css-dang-nhap.js`, ~22 KB) thay cho style.css — sửa style.css xong phải chạy lại lệnh đó (phép thử "ĐỀ XUẤT D1" canh).

**CSS (`css/style.css`)** — hệ token **"Giấy & Mực"** ở đầu file (22/11/2026, thay Pop sticker + "mỗi khu một màu"; tóm tắt cho người: `DESIGN.md` ở gốc repo). `:root` = tối "than ấm", `html.light` = sáng "giấy"; mỗi token MỘT dòng hex (phép thử tương phản đọc dòng hex): bề mặt `--bg/--card/--bg2/--card2/--noi`, chữ `--text/--muted`, kẻ mảnh `--border`, viền thẻ `--vien-mau` (alpha), viền ô nhập + nút ghost `--edge` (≥ 3:1), **màu nhấn duy nhất** `--accent` (chữ) / `--accent-btn` + `--on-fill` (nút chính), chữ trạng thái `--green/--red/--orange` (+ `--chu-reu/--chu-cham` cho nhãn bậc b3/b4), nền nhạt `--ok-bg/--no-bg`, dải biểu đồ `--st-xanh/--st-vang/--st-cam/--st-do`, bóng lớp nổi `--bong-noi`, viền `--vien`/`--vien-ui` (1px), bo `--r-*` (8/12/16), font `--font-chu` = `--font-tieu-de` = Lexend. Luật có phép thử canh (`giấy & mực:` trong cả hai bộ): không bóng lệch cứng, mỗi màn ≤ 1 nút nền màu nhấn, tab đang chọn một kiểu cho mọi khu, chữ ≥ 4.5:1 trên mọi bậc nền, không font 800/Baloo. Khối riêng: `.trang-hs` (class trên body) (áo trang học sinh), `body.dang-lam-bai` (đang làm bài: ẩn điều hướng), `#khoi-hom-nay` (khối "Hôm nay"), `#tai-khoan` (thẻ tài khoản). Sau đó chia khối theo màn:
tiến độ học sinh · thẻ bộ từ · hàng từ vựng · chuông · panel trượt · ba tab ôn
tập · dòng học sinh trong lớp. ⚠️ Ba lưới cột cố định phải sửa kèm khi thêm ô:
`.stu-row` · `.gt-dong` · `.set-sum`. Quản trị (Giấy & Mực bước 3): `.ac-row` / `.cham-muc` (danh sách việc Tổng quan), `#pg-alltiles` (ô số trung tính một hàng), bảng tin Tổng quan 22/11: `#ov-pulse.ov-so3` (3 ô to) · `.ov-viec` (thẻ Việc cần làm, nền theo mức `.co-gap`/`.co-nen`/`.rong`; `#action-center:not(.mo-het)` ẩn dòng thứ 4+) · `.ov-lichsu` (hộp gập) · `.ov-the` (thẻ lớp) · `.ov-den` (đèn chữ+chấm); khối cuối file **"CHỮ QUẢN TRỊ TO LÊN"** (`body:not(.trang-hs) :is(...)` nâng nhãn ≥ 13px, `th` ≥ 14px — thêm class chữ nhỏ mới cho trang thầy thì thêm vào đây), `.menu-tinh` (menu ••• viết sẵn), `body:not(.trang-hs) .kpi` (ô số trong thẻ biểu đồ, không nền).

---

### Nhánh 10 — PHÉP THỬ  (`kiem-thu/`)

| Bộ | Chạy bằng | Thấy được |
|---|---|---|
| Logic | `npm run test:logic` | luật, luồng dữ liệu, mọi nhánh if |
| SQL | `npm run test:sql` | ràng buộc kho, cột bị bỏ quên trong hàm máy chủ |
| Trình duyệt | `npm run test:mobile` | bố cục, tải lại trang, mạng hỏng, service worker |
| Sao lưu | `npm run test:sao-luu` | bản sao lưu đủ bảng đủ dòng, nạp lại đúng |

Trong `kiem-thu.js` (phần dùng chung ở đầu tệp, phần 2 và 3 chạy tiếp sau nó):
- **Kho Supabase giả** — `makeQuery`, mô phỏng cả ràng buộc chống trùng lẫn CHECK.
- **Tiêm lỗi mạng** — `LOI_DOC[bảng]` (đọc hỏng) · `LOI_GHI[bảng]` (ghi hỏng),
  kèm `chi: "insert"` để chỉ một loại lệnh hỏng và `bo: n` để cho qua n lượt đầu.
- **Ngày giả** — `ngayThu(ms)` quy về giờ Việt Nam. ⚠️ Đừng tự cắt chuỗi UTC.
- **Game nháp** — khối `// GAME NHÁP — 22/11` (kiem-thu-2.js): luật thuần, ví dụ tay, mô phỏng trên
  bản sao lưu giả, không link trỏ tới `game-thu.html`, không lệnh ghi Supabase.
- **Đoán từ trên trán** — khối `// ĐOÁN TỪ TRÊN TRÁN — 26/11` (kiem-thu-2.js: giả lập nghiêng máy,
  không nhận lặp, chế độ Anh/Việt/trộn, nút tay, xin quyền iPhone trong cú bấm, không lệnh ghi;
  kiem-thu-mobile.js: 390 dọc + 844×390 ngang không tràn).
- **Canh code chết** — có phép thử quét mọi hàm/hằng/class CSS khai báo mà không
  ai gọi. Thêm một hàm rồi quên gọi là báo đỏ ngay, không để nó nằm lại nhiều tháng.

---

## 3. Tra nhanh — "TRIỆU CHỨNG của em → mở đâu, tìm chữ gì"

> **Cách dùng bảng này:** PG kể lỗi bằng lời của học sinh ("em làm xong mà nó
> không tính"), cột đầu tra đúng câu đó, hai cột sau là chỗ Cowork nhảy tới ngay.
> Kể càng giống chuyện thật của em càng dễ tìm — đừng cần biết tên hàm.

**Em vào học & làm bài**

| Triệu chứng (lời của em) | Mở | Tìm chữ |
|---|---|---|
| Em gõ thiếu chữ mà vẫn cho đúng | `js/engine3.js` | `checkTyped` |
| Sai câu thì hiện gì | `hoc-sinh.html` | `hienPhanHoi` |
| Em bị hộp "học đủ rồi" chặn oan | `js/engine3.js` | `demTuMoiTuanNay` |
| Số từ mỗi buổi | `js/engine3.js` | `CAP_ON_TAP` |
| Dạng bài nào ra với từ mới học | `js/engine3.js` | `buildReviewItems` |

**Buổi học đóng sai lúc (V15)**

| Triệu chứng (lời của em) | Mở | Tìm chữ |
|---|---|---|
| Em làm xong hết mà buổi không tính là xong | `js/engine3.js` + `V15-…PHIEN-HOC…sql` | `phien_con_thieu` |
| Mới làm được vài câu đã báo "chúc mừng, xong rồi" | `js/engine3.js` | `submitAnswer`, `phienXong` |
| Câu nối từ: kéo vài từ là nó nhảy câu, mấy từ kia mất | `js/engine3.js` | `submitMatchingGroup`, `oXong` |
| Mở hai tab thì thành hai buổi, điểm chia đôi | `js/engine3.js` | `_taoPhienOn` → `layHoacTaoPhien` |
| Từ em thuộc từ lâu vẫn cứ 30 ngày lại bắt ôn lại | `js/engine3.js` | `daHoanTatBac5`, `applyFirstOfDay` (kho lưu được dấu từ V18) |
| Từ đã thi xong bậc 5 mà bảng vẫn ghi "quá hạn 40 ngày" | `js/engine3.js` | `overdueDays` · `denHanRoi` · `cotSrs` |
| Ô "Đã học hôm nay" đếm cả em chỉ bấm một câu | `admin.html` | `studiedToday` → `laNgayCoHoc` |
| "hoped" bị gắn nhầm vào từ "hop" | `js/engine3.js` | `inflectForms` (`_isCVC`, `_soAmTiet`) · `wordsMatch` |
| Em gõ "taked" / "studys" / "paniced" mà vẫn cho đúng | `js/engine3.js` | `checkTyped` — chỉ HAI luật: từ gốc, và đúng chữ trong `**...**` |
| Biểu đồ vẽ như thật trong khi đọc chưa đủ | `js/engine3.js` | `activitySeries` → `duDuLieu` · `loiDoc` · `loiNgan` |
| **Web chậm DẦN theo tháng, không lần sửa nào gây ra** | `js/engine3.js` | `docTuGon` / `docNoiDungTheoTu` — trang em từng đọc nghĩa+ví dụ+đồng nghĩa cho **mọi bộ CÔNG KHAI của trường**. PG soạn thêm bộ = mọi em chậm đi. Phép thử: "thêm bộ CÔNG KHAI… KHÔNG được làm trang của em nặng thêm" |
| **Chuông thầy/cô mở mất cả phút** | `admin.html` | `att:correct` — phải có `.gt("answered_at", mocTaiDungCau(cfg))` VÀ `.in("exercise_kind", [...])`. Không có là đọc cả đời lịch sử đúng của cả trường: đo được 149 lượt · 15,4s |
| **Chuông báo "em hết câu" mà em mở bài vẫn có câu** | `js/engine3.js` | `mocTaiDungCau(cfg)` — MỘT mốc cho cả chuông lẫn bài tập. Câu đúng quá `reuse_correct_after_days` ngày là dùng lại được, đừng coi là mất hẳn |
| **Lớp lâu năm: trang em tải nghĩa của cả trăm bộ đã học xong** | `js/engine3.js` | `napNoiDungChoTu` — nạp nghĩa/ví dụ/đồng nghĩa **sau khi đã chia mục và cắt trần 50 từ**, cho đúng những TỪ vào buổi hôm nay. Từ bị hoãn / quá cũ / bộ chưa tới hạn thì đợi em mở, `loadSetBundle` lo |
| **Chuông báo "hết câu" mà em mở bài ra vẫn còn câu (dạng tự gõ)** | `js/engine3.js` | `buildReviewItems` — nhánh `bankGen(..., true)` phải có ĐỦ cả `cloze_mc` lẫn `cloze_type`. Thiếu một dạng là hai màn hình lệch nhau. Phép thử: "câu đúng TRƯỚC/SAU mốc dùng lại…" |
| **Chuông IM LẶNG dù em đã hết câu kho** | `admin.html` · `js/engine3.js` | `moDangTuGo` — chuông chỉ được đếm dạng em ĐÃ ĐƯỢC MỞ (mức nhớ ≥ 75%). Cộng cả cột tự gõ cho em bậc thấp là đếm những câu em chưa được phép làm. Phép thử: "chuông KHÔNG được đếm dạng TỰ GÕ cho em chưa mở dạng ấy" |
| **Phép thử lúc xanh lúc đỏ, mã không đổi** | `kiem-thu/kiem-thu.js` | `donDauThe` — mọi mục flashcard phải CHỜ hàng đợi ghi rỗng rồi mới cắt `DB.flashcard_marks`. Cắt sớm thì lượt ghi về muộn nằm lại trong bảng và mục SAU báo đỏ oan. Và mọi phép so phải đo TRƯỚC/SAU cú bấm, không quét cả lịch sử bảng |
| **Chuông đoán bừa là em đã lật thẻ ghi nhớ** | `admin.html` · `js/engine3.js` | `dauTheCoTheDoiY` — dấu thẻ cộng 5% mức nhớ, chỉ đổi được kết quả ở dải sát dưới 75%. Chỉ đọc dấu THẬT cho đúng những (em, từ) trong dải ấy, không đọc cả trường và không đoán |
| **Trang em kéo cả kho từ của trường mỗi lần mở** | `js/engine3.js` | `docDanhMucTrangChu` — kho đã chạy V23 thì hỏi hàm tóm tắt: SỐ TỪ từng bộ cho thẻ bộ từ, chỉ TỪ CỦA EM cho bài ôn. Đừng cắt danh mục mà quên con số — thẻ bộ cũ sẽ hiện "0 từ" |
| **Web CHẬM dù ít lượt tải — nghẽn ở DUNG LƯỢNG** | `js/engine3.js` | `docSoCauDaDung` — đo bằng BYTE trước khi tối ưu; hàm tóm tắt SQL đổi nhiều lượt lấy một gói TO có thể làm chậm đi. ⚠️ Con số "~0,3 Mbps" từng ghi ở dòng này **ĐÃ SAI** — xem dòng ngay dưới |
| **⚠️ ĐỪNG TIN CON SỐ "0,3 Mbps" TRONG CÁC CHÚ THÍCH CŨ** | `kiem-thu/do-toc-do.js` | Ảnh DevTools của PG **05/09/2026, bản deploy thật**: trang thầy/cô **58 lượt · 979 kB · xong trong 10,46 s**; trang học sinh **73 lượt · 174 kB · 2,42 s**. Riêng `srs_tat_ca` chỉ **503 ms**. Ở 0,3 Mbps thì một mình nó đã là ~25 giây — nên đường truyền THẬT nhanh hơn con số cũ hàng chục lần. Phần lớn lượt nhỏ mất **78–90 ms**, tức là **ĐỘ TRỄ MỖI VÒNG**, không phải dung lượng. Kết luận: ở kho hiện nay **số LƯỢT và độ trễ mới là thứ tính ra giây**, dung lượng chỉ đáng lo với vài gói to nhất. Đừng bỏ công cắt MB mà làm tăng số vòng |
| **Chuông kéo cả bảng lượt trả lời chỉ để ĐẾM** | `js/engine3.js` · V23 | `cau_dung_gan_day` — chuông chỉ cần MỘT CON SỐ mỗi (em, từ, dạng). Kho đếm hộ: 0,97 MB → 0,01 MB. Và khi đã có số thì thôi đọc bảng `questions` (dùng `so_cau` của V22) |
| **Danh sách bộ kéo cả kho từ KÈM CÂU chỉ để đếm 3 số** | `admin.html` · `js/engine3.js` | `docSoCauTheoTu` — màn "Nội dung" chỉ cần *số từ · số câu đang bật · số từ chưa có câu* của mỗi bộ. Bản cũ đọc `vocab_words + questions(...)`: **644 ms + 279 ms** trong ảnh DevTools của PG, nặng hơn cả `srs_tat_ca`. Nay ĐI NHỜ `so_cau` của V22 mà chuông đã tải (`nhoTamCoSan`) → **1,03 MB · 9 lượt còn 0,01 MB · 5 lượt** |
| **"Đi nhờ" bộ đệm màn khác mà lại TỐN THÊM một lượt** | `js/engine3.js` | `nhoTamCoSan` — chỉ lấy thứ ĐÃ có sẵn, KHÔNG tự đi tải. Gọi thẳng `docNoiDungTu()` để đi nhờ là sai: kho chưa chạy V22 thì đường lui của nó đọc BA bảng, và chỉ riêng cú dò "kho có hàm không" đã mất một vòng mạng. Phép thử trần-6-lượt của tab Bộ từ vựng canh đúng chỗ này |
| **Ba màn hình nói ba con số khác nhau về CÙNG một từ** | `admin.html` | `mocDungLai` trong `_openStudentProgressThat` — bảng chi tiết của thầy/cô phải cắt lượt đúng theo `mocTaiDungCau(cfg)` y như bài tập và chuông. Thiếu mốc là câu em làm đúng 10 ngày trước vẫn hiện "đã dùng" |
| **Bấm xong mà số không đổi, phải F5 mới thấy** | `js/common.js` | `RPC_GHI_BANG` + `wrapRpc` — đường ghi CHÍNH đi bằng `sb.rpc(...)`, mà `wrapWrites` chỉ bọc `sb.from(...)`. Thêm một hàm RPC CÓ GHI thì phải thêm một dòng ở bảng ấy. Và xoá HẸP (`bustQueryCacheKhaiBao`), đừng xoá lây `bundle:*` |
| **Xoá lớp/em/bộ xong màn khác vẫn số cũ; Tiến độ giữ số từ sáng** | `js/common.js` · `admin.html` | `BANG_XOA_KEO` (xoá đệm bảng kho xoá theo) · `khiGhiKho` · `pgConMoi` (quá `HAN_SO_LIEU` 5 phút là đọc lại) |
| **Danh mục từ của em đứng im sau khi học/ưu tiên/cho nghỉ** | `js/common.js` | `BANG_ANH_HUONG_DANH_MUC_EM` — `_dmTrangChu` phụ thuộc THÊM `srs_states`, khác với danh mục GỌN (`_tuGonCache`) vốn chỉ đổi khi sửa kho từ |
| **Tắt/bật một câu xong, chuông vẫn hiện số như chưa tắt** | `js/engine3.js` | `docCauDungGanDay` — `nhoTam(..., ["question_attempts", "questions"])`. Hàm SQL join `questions` để lọc câu đang bật, nên khai thiếu bảng là giữ kết quả cũ tới hết TTL |
| **Cắt danh mục cho nhẹ thì THẺ BỘ TỪ mất số liệu** | `V23-…sql` · `js/engine3.js` | `tom_tat_tu_cua_em(p_student, p_tu_fod)` trả `dem` + `cua_em` + `cu`; `getSetStats` dựng lại số từ phần `cu`. Ranh giới an toàn: từ còn lượt ĐẦU NGÀY trong cửa sổ `FOD_NGAY` phải giữ CHI TIẾT, vì mức nhớ và "học xong ngày nào" đọc từ chính lịch sử ấy |
| **Đổ lỗi cho V21 khi trang thầy/cô nặng — ĐÃ SOI, KHÔNG PHẢI NÓ** | `V21-…sql` | `srs_tat_ca()` trả về **đúng 12 cột y hệt** `SRS_COT_CO_BAN` mà đường lui vẫn tự đọc — không thêm một chữ nào, chỉ gộp 12-30 lượt thành 1. Con số ~10 MB là **kích thước thật của bảng `srs_states`** (30.000 dòng), có hay không có V21 cũng thế. Câu hỏi đúng là: vì sao trang thầy/cô cần tiến độ của **mọi em** chỉ để vẽ 4 ô Tổng quan — đúng loại việc V23 đã gỡ cho trang của em |
| **Em chờ lâu dù số lượt không đổi — lượt ĐỌC NỐI ĐUÔI nhau** | `js/engine3.js` · `admin.html` | Thời gian chờ = số ĐỢT nối tiếp × ~250ms, không phải tổng số lượt. Lượt đọc chỉ cần mã em thì cho vào CÙNG `Promise.all` (T1 10/12/2026: `loadDueBuckets`, `getSetStats`, `_taoPhienOn`, `_openStudentProgressThat`). Phép thử canh: "TỐC ĐỘ T1" (kiem-thu-2.js). Đo: `kiem-thu/do-toc-do-trinh-duyet.js` |
| **Đo byte xong tưởng đó là số trên đường truyền** | `kiem-thu/do-toc-do.js` | Nó đếm `JSON.stringify(...)` tức là **CHƯA NÉN**. Supabase bật gzip, JSON lặp lại nén được nhiều lần. Dùng để so TRƯỚC/SAU thì đúng; đọc như số tuyệt đối thì sai. Số thật chỉ có trong tab Network của PG |
| **Cùng một hàm tóm tắt chạy 2-3 lần một lần mở trang** | `js/engine3.js` | `nhoTam(..., bang)` — mục đệm KHÔNG khai báo bảng bị `bustQueryCache(bảng)` xoá oan sau mỗi lượt ghi |
| **Cửa sổ hẹp lại là MẤT hẳn một tab trên thanh trên** | `css/style.css` | `.topbar` phải `flex-wrap: wrap`, tab phải `flex: 0 0 auto`, cụm nút phải nằm trong `.tb-phai`. Cho tab co là nó bị cắt chữ rồi biến mất |
| **Web nặng dần theo THÁNG dùng, không ai đụng gì** | `js/engine3.js` | Câu đọc `question_attempts` của MỘT em mà thiếu `.gte("answered_at", …)` — bảng này chỉ có to lên. Mốc chung là `FOD_NGAY` (150 ngày). Phép thử: "mọi lượt đọc lịch sử trả lời của MỘT EM phải có GIỚI HẠN NGÀY" |
| **Cùng một bảng bị đọc 2 lần trong một lần mở trang** | `js/engine3.js` | `docSrsCuaEm` · `getStudentActivity` (bọc `nhoTam`) — đừng để mỗi màn hình tự đọc một bộ cột riêng |
| **Đệm bị xoá oan sau mỗi lượt ghi của em** | `js/common.js` | `bustQueryCache` xoá mọi mục KHÔNG khai báo bảng. Dữ liệu chỉ đổi khi thầy/cô sửa (danh mục từ) thì để đệm RIÊNG — xem `_tuGonCache` · `BANG_ANH_HUONG_DANH_MUC_TU` |
| **Cửa sổ rộng mà thẻ vẫn vỡ: mỗi dòng một chữ, nút đè tiêu đề** | `css/style.css` | Khối "HÀNG CHỮ + NÚT". Media query đo **CỬA SỔ**, không đo **KHUNG CHỨA** — thẻ trong bố cục 2 cột chỉ rộng ~600px dù cửa sổ 1250px. Dùng `flex-wrap: wrap` + `flex: 1 1 240px`, KHÔNG dùng `@media` |
| **Web chậm — trang thầy/cô chờ hàng chục giây** | `js/engine3.js` | `docLuotAdmin` · `docSrs` · `XIN_MOI_LUOT` · phép thử "số lượt đi mạng" |
| **Web chậm — request xếp hàng, mỗi lượt ~1,5 giây** | `js/engine3.js` | `docTheoLo` → `runPooled` · phép thử "ĐỌC theo lô phải chạy SONG SONG" |
| **Mở trang mà cùng một bảng bị hỏi 2-3 lần** | `js/common.js` | `wrapWrites` truyền tên bảng · `BANG_ANH_HUONG_BO_THAY` |
| **Muốn biết một thao tác mất bao lâu** | `kiem-thu/kiem-thu.js` | phép thử "mốc 2 giây" (đếm vòng mạng nối đuôi) · `demVong` · `V21_BAT` |
| **Trang quản trị nặng ngay lúc mở** | `admin.html` | chuông chạy MỘT nhịp lúc rảnh (`khiRanh`), nhịp hai chỉ khi bấm — `_chuongDaTai` · `lamMoiChuong` |
| **Ô "Việc cần xử lý" đứng mãi ở "—"** | `admin.html` | `_chuongDaTai` phải bật trong `loadNotifications`, và đoạn khởi động phải gọi nó |
| **Lượt 2 mở ngay sau lượt 1 báo "hết câu"** | `js/engine3.js` | `xoaGoiCuaEm` — đường ghi `sb.rpc` KHÔNG đi qua `wrapWrites` |
| **"Không lưu được: Bad Request" khi bấm nút hàng loạt** | `js/engine3.js` | `ghiTheoLo` — URL quá dài vì nhồi cả nghìn mã vào `.in()` |
| **Bấm Ôn tập lại đợi y như lúc mở trang chủ** | `hoc-sinh.html` | `layBuckets()` — đừng gọi thẳng `loadDueBuckets`. Gói mang `_ngay`: sang ngày mới tự nạp lại (R1#5) |
| **Một câu đọc mất mấy giây, càng nhiều từ càng chậm** | `js/engine3.js` | `docTheoLo(..., "id")` — lật trang bằng MỐC, không bằng `.range()` |
| **Phép thử đỏ kiểu "2 từ mà ra 3"** | `kiem-thu/kiem-thu.js` | kho giả `order()` — nó có sắp xếp thật không? |
| **Chuông chiếm gần hết lượt mạng của trang thầy/cô** | `js/engine3.js` | `docNoiDungTu` — kho đã dán V22 chưa? |
| **Dán một file SQL mới xong, trang khác lại chậm đi** | `js/engine3.js` | `_coHamTomTat[ten]` — nhớ theo TỪNG hàm, không phải một cờ chung |
| **Xong bài ôn lại bị ném về trang chủ** | `hoc-sinh.html` | `nhoDuongLui` · `veChoCu` — và đừng ghi đè khi `curView === "session"` |
| **Ô "Ngày học" không tính ngày kho không giao gì** | `js/engine3.js` | `laNgayCoHoc(soCau, datChuoi, ngayRanhDuTu)` — BA đường vào · `MOC_TU_DANG_HOC` |
| **Xem cả lớp mà ô "Đạt chuỗi" ghi "—"** | `js/engine3.js` | `chartKpis` — `bietChuoi` sai thì bỏ hẳn ô, không vẽ "—" |
| **Biểu đồ khó theo dõi** | `js/engine3.js` | `chartSvg` — ĐƯỜNG mượt có tô bóng + CHẤM từng ngày cho số câu, `ch-dai` (dải BỐN mức, in % bên trong) cho % đúng. Bỏ chấm đi là quay lại bản PG đã bác |
| **Muốn thêm ô chỉ số riêng cho thầy/cô** | `js/engine3.js` | `mountActivity(..., { oThem: [...] })` → `chartKpis` |
| **Ô "Ngày học" của lớp luôn đầy (14/14)** | `js/engine3.js` | `emCoHocKy` — đếm theo TỪNG em, đừng cộng tổng cả lớp |
| **Em hụt một ngày mà chuỗi không đứt** (hoặc hụt mà vẫn đứt) | `js/chuoi.js` | `demChuoi` — 1 ngày thiếu kẹp giữa 2 ngày có chuỗi, mỗi 7 ngày 1 lần |
| **Em học rồi đóng web / không qua Trang chủ mà mất chuỗi** | `hoc-sinh.html` | `vaDauNgay` — gọi ở màn xong bài tập (đọc hụt thì có băng), lúc mở thẳng màn khác, lúc bấm tab khi trang còn đang tải, lúc quay lại web sang ngày mới |
| **Em làm hết mà không có chuỗi vì chưa đủ 15/20 từ** | `engine3.js` | `mocTuChuoi` · câu báo ở `loiGiuChuoi` |
| **Học 23:50, tải lại trang sau 0h mất buổi** | `js/engine3.js` | `phienOnDoHomQua` · `dongPhienOnCu` (chừa hôm qua khi < `GIO_CHO_LAM_TIEP`) |
| **Câu đúng sang câu kế nhanh/chậm quá** | `hoc-sinh.html` | `CHO_SAU_DUNG_MS` (400) |
| **Nối từ nhầm một lần mà hai từ bị sai** | `hoc-sinh.html` | `renderMatchingGroup` — chỉ `mistakes[sel.id]` |
| **Em xong hết ôn mà không được chuỗi** | `hoc-sinh.html` | `duDieuKienChuoi` — ngưỡng 15 từ (ngày 2-7) / 20 từ (từ ngày 8) |
| **Số từ đang học luôn ra 0** | `js/engine3.js` + `hoc-sinh.html` | `bk.soTuDangHoc` — engine tính sẵn lúc đọc `srs_states`. ĐỪNG `demTuDangHoc(bk.all)`: `all` không mang `_srs` |
| **"Từ đang học" ba trang ra ba số** | `js/engine3.js` | `laTuDangHoc` — một định nghĩa duy nhất: bậc ≥1, chưa duyệt nghỉ, chưa xong bậc 5. Chờ duyệt VẪN tính |
| **Em chưa học gì mà vẫn lên chuỗi 30 ngày** | `js/engine3.js` + `hoc-sinh.html` | `tungHocThat` trong `getStudentActivity` · `bk.daTungTraLoi` — ngày rảnh chỉ GIỮ chuỗi, không MỞ chuỗi |
| **"Có học"/"Im ắng" mỗi màn hình một kiểu** | `js/engine3.js` + `admin.html` | `docDauNgayAdmin()` — MỘT lượt đọc chung dấu `visit`+`flow` cả trường, dùng ở Tổng quan · biểu đồ · báo cáo tuần |
| **Bấm ⚡ Ưu tiên mà buổi hôm nay đã đủ 50 từ** | `hoc-sinh.html` | `uuTienTu` — hỏi `hoiTranOnTap` MỘT lần/phiên, rồi đẩy vào `curBuckets.hoanLai`, KHÔNG báo "đã vào ôn hôm nay" |
| **Bấm hai lần liền tay mở hai buổi ôn** | `hoc-sinh.html` | `moMotLan` — năm cửa: `moMucOn` · `moBaiTap` · `moTheGhiNho` · `moDsOnTap` · `moTheOnTap`. Đừng gọi tắt hàm bên trong |
| **Bấm một nút mà cả trang tải lại** | `hoc-sinh.html` | `veLaiMotTu` · `veLaiMotTuTienDo` — thay ĐÚNG một dòng |
| **Chú thích hover tràn ra ngoài / in hoa** | `css/style.css` + `js/common.js` | `[data-tip]::after` (bỏ nowrap, thêm text-transform) · `tipTuLat` |
| **Lật flashcard rồi thoát ngay thì mất thẻ** | `hoc-sinh.html` | `exitFlashcard` phải đi qua `xepHangGhiThe` |
| **Em muốn học sớm một từ chưa tới hạn** | `js/engine3.js` | `uuTienOnTu` — chỉ đổi `next_review_date`, KHÔNG đụng luật xếp mục |
| **Nút trên thanh trên hiện ô vuông rỗng** | `admin.html` | ký hiệu kỹ thuật Unicode (vd `⏻`) — font điện thoại không có, dùng CHỮ |
| **Dòng bộ từ tràn ngang trên điện thoại** | `css/style.css` | `.assign-row` — `flex-wrap` ở khối `max-width: 720px` |
| **Danh sách bộ đã giao dài lê thê** | `admin.html` | `lop-bo` — `<details>`, chỉ hiện bộ gần nhất |
| **Con số trên chuông đổi ngay sau khi dán migration** | `kiem-thu/kiem-thu.js` | phép thử "hai đường phải cho CÙNG MỘT kết quả" |
| **Lật nhanh 20 thẻ, tải lại chỉ thấy "đã xem 1/20"** | `hoc-sinh.html` | `xepHangGhiThe` — mọi lượt ghi của màn thẻ phải xếp hàng một |
| **Chuỗi ngày học đứt mà không báo gì** | `hoc-sinh.html` | `canhBaoDauNgay` · `ghiDauNgayNghi` — băng dai có nút Thử lại, KHÔNG tự thử lại |
| **Web nói "thầy/cô chưa soạn nội dung" mà thầy/cô soạn đủ rồi** | `js/engine3.js` + `hoc-sinh.html` | `napNguonNhieu` trả `{ ds, loi }` · `thieuViLoi` (đừng lẫn vào `outOfQ`) · `bangNhieuHong` |
| **Báo cáo tuần khoe "có học" cho em chỉ bấm 1 câu** | `admin.html` | `soNgayCoHoc` trong `_weeklyReportThat` · im ắng: `soNgayImAng` (engine3.js) |
| **Ô "Đạt chuỗi" biểu đồ/bản in khác chip trang chủ** | `js/engine3.js` + `admin.html` | `drawActivity` truyền `chuoi` (từ `getStudentActivity`) vào `chartKpis` · `duLieuBaoCao` dùng `act.streak` |
| **Em bị chặn cứng khi bấm "Ôn tập hôm nay"** | `hoc-sinh.html` + `js/engine3.js` | `moMucOn(k, boQua)` → `startReviewBucket(..., boQuaThuTu)` · nhánh `res.blocked` |
| Ô "đã thuộc" của thầy/cô hiện con số sai | `js/engine3.js` | `docFodChoMucNho` — phải lấy lượt **gần nhất**, không phải bất kỳ |
| Web trắng màn hình sau một lần tải hụt vỏ | `service-worker.js` | bước `install` (`addAll` ném lỗi → giữ bản cũ) |
| Thầy/cô bổ sung nội dung rồi mà em vẫn không vào học được | `hoc-sinh.html` + `js/engine3.js` | `chuaHoiCua`, `demConLai` |
| Thống kê khoe "đã học" dù em chỉ bấm một câu | `js/engine3.js` | `laNgayCoHoc`, `MOC_CAU_CO_HOC` |
| Em học từ này nhưng câu hỏi lại hỏi từ khác | `admin.html` | `danhDauDungTu`, `chuanTuSoSanh` |
| Xoá nghĩa xong, câu gắn nhầm sang nghĩa khác | `admin.html` + `V17-…sql` | `hoiTruocKhiXoaNghia` → `luu_tu_va_nghia_v17` |
| Bấm lưu ở trang thầy/cô mà không ăn gì | `admin.html` | tìm `runPooled` — mọi chỗ phải soi `{error}` trong mảng trả về |
| Từ có dấu nháy (`can't`) bấm nút không ăn gì | `js/common.js` | `nutTheoDuLieu` — dùng `data-*`, đừng nhồi vào `onclick` |
| Bấm loa 3 lần không nghe được gì mà báo hết lượt | `hoc-sinh.html` | `speak` (trả về Promise), `play` trong `renderListenQuestion` |
| Gõ đúng từ nhưng sai thì quá khứ mà bị chấm sai | `js/engine3.js` | `checkTyped` → `wordsMatch` |
| Hôm qua bỏ dở buổi ôn, hôm nay mở ra chỉ thấy lỗi | `V16-…PHIEN-VA-NOI-DUNG.sql` | `lay_hoac_tao_phien_v16` → chỗ `p_ngay is not null` |
| Học xong mà chuỗi ngày học đứng im | `V16-…PHIEN-VA-NOI-DUNG.sql` | `uq_phien_dang_lam` (phải loại trừ `flow`/`visit`) |
| Web tự bảo "xong" dù kho chưa nhận | `js/engine3.js` | `phienDaTien` (KHÔNG dùng `tienDoPhien`) |

**Thầy/cô soạn nội dung**

| Triệu chứng (lời của thầy/cô) | Mở | Tìm chữ |
|---|---|---|
| Dán từ Excel vào bị lỗi | `admin.html` | `parseBulkText` |
| Nhập hàng loạt dừng giữa chừng, dán lại bị mất | `admin.html` | `nhapTuTheoLo`, `bulkImport` |
| Lưu câu bị trùng | `admin.html` | `docCauDaCo` |
| Bấm "lưu" báo thành công mà kho không có gì | `admin.html` | `bulkSetGroup`, `bulkPublish`, `danhDauXongHan` |
| Đổi mật khẩu xong mà em không đăng nhập được | `admin.html` | `resetPw`, `changeAdminPw` |
| Trường nhiều hơn 1000 bộ, em không thấy bộ mới giao | `js/common.js` | `docHetTrang` |
| Gộp/xoá nghĩa xong câu hỏi hỏi sai nghĩa | `admin.html` | `hoiTruocKhiXoaNghia` |
| Em gặp mãi một nghĩa, nghĩa kia không bao giờ ra | `js/engine3.js` | `chonNghiaXoayVong` |
| Câu nối từ có hai dòng nối kiểu gì cũng đúng | `js/engine3.js` | `buildMatchingItems` |
| Em được giao nhiều bộ quá, trang chủ không mở | `js/engine3.js` | `docTheoLo` trong `loadReviewBundle` |
| Chuông hiện lại việc đã ẩn | `admin.html` | `notiIsHidden` |

**Kho dữ liệu (SQL) & deploy**

| Việc | Mở / Chạy | Tìm chữ |
|---|---|---|
| Kho đang ở phiên bản nào | Supabase → Run | `select phien_ban_ghi_luot();` rồi so với `KHO_CAN_BAN` trong `engine3.js`. **Đừng cắm số vào tài liệu** — nó lạc hậu ngay sau file V… kế tiếp |
| Chuông doạ "mất kết quả học" mà file thiếu chỉ là chỉ mục | `js/engine3.js` | `KHO_BAN_CHI_TOC_DO` (V19–V23, V25, V27: chỉ nhanh hơn) · `KHO_BAN_DOI_LUAT` (V24, V26: giữ luật cũ) |
| Chuông nói "kho ở bản cũ hơn 13" trong khi kho vẫn đủ | `js/engine3.js` | `khoThieuFile` → nhánh `chuaBiet` (đừng đoán khi không đọc ra số) |
| Dán file SQL xong mà không chắc kho đã nhận | trang thầy/cô → Tổng quan → chuông | `khoThieuFile` — kho thiếu file thì chuông đỏ, gọi đúng tên file |
| Soi kho trước/sau khi chạy V15 | `KIEM-TRA-TRUOC-SAU-V15.sql` | dán cả file, Run |
| Màu sắc, cỡ chữ | `css/style.css` | khối biến ở đầu file |
| Điện thoại vỡ bố cục | `css/style.css` + `kiem-thu-mobile.js` | `@media` |
| Em đang làm bài thì rớt sóng, báo lỗi ngay | `js/engine3.js` | `guiLaiNeuRotMang` |
| Bấm hai lần / hai tab thành hai phiên | `js/engine3.js` + `hoc-sinh.html` | `layHoacTaoPhien` · `moMotLan` |
| Tab cũ kéo em về thẻ cũ, hoặc buổi đã xong bị mở lại | `js/engine3.js` | `ghiTienDoPhien` |
| Em bấm mãi mà câu hỏng không qua được | `hoc-sinh.html` | `boQuaCauHong` — kho chưa ghi được thì đứng yên, có nút Thử lại |
| Thầy/cô xoá từ / câu / nghĩa khi em đang làm, em kẹt "Chưa lưu được" | `js/engine3.js` | `submitAnswer` → `laLoiKhoaNgoai`: ghi lại không kèm mã câu/nghĩa; từ đã xoá → cờ `tuDaXoa` → `boQuaCauHong(…, true)` (R1#2) |
| Lật thẻ mà không thấy cộng 5% | `hoc-sinh.html` | `ghiDaXemThe` — chỉ khen sau khi kho nhận |
| Mở flashcard / bài tập phải chờ mấy giây | `js/engine3.js` | `nhoTam` (đệm bộ từ) · `getModeStatuses` · `getFlashcardStatuses` |
| Trang thầy/cô mở tab nào cũng chậm | `admin.html` | `loadClasses` · `loadOverview` — xem khoá `att:30` · `fod:all` |
| Em vẫn thấy bản cũ sau khi deploy | `service-worker.js` | `CACHE` |

---

## 4. Ba quy tắc không được quên khi sửa bất cứ thứ gì

1. **Chạy đủ bốn bộ phép thử** (`npm test`) — phải 0 lỗi.
2. **Tăng số cache** ở `vocab-app/service-worker.js` — dòng `CACHE`, tăng số cuối lên 1.
3. **Cập nhật lại chính file này** nếu có gì đổi chỗ hoặc đổi tên.

---

## 5. Tài liệu nào nói gì

| File | Nói về |
|---|---|
| `BAT-DAU-TAI-DAY.md` | **đọc trước tiên** — luật, những cái bẫy đã gặp |
| `docs/nhat-ky-luat.md` | nhật ký luật: từng cái bẫy, từng lần PG chốt (§6a-… cũ) — grep đúng mục |
| `CAY-CODE.md` | file bạn đang đọc — bản đồ tìm đường |
| `PRODUCT.md` | sự thật sản phẩm (ai dùng, để làm gì, luật nào giữ) — tóm từ BAT-DAU-TAI-DAY.md |
| `DESIGN.md` | hệ hình thức **Giấy & Mực** (màu, chữ, nút, bóng, luật) — token gốc ở đầu `style.css` |
| `BAN-GIAO-COWORK.md` | nhật ký CŨ (07–08/2026), chỉ để tra lịch sử |
| `KHO-THAT.md` | kho thật có bảng nào, giá trị nào hợp lệ, file SQL nào đã chạy |
| `HUONG-DAN-CHAY-SQL.md` | PG chạy một file SQL thế nào; V24–V26 đã chạy, V27 đang chờ; mỗi file làm gì |
| `HUONG-DAN-SAO-LUU.md` | sao lưu dữ liệu hằng tuần, khôi phục |
| `HUONG-DAN-DOAN-TU.md` | trò chơi Đoán từ trên trán |
| `CACH-DEPLOY-NETLIFY.md` | chạy thử tại máy + đưa lên mạng |
| `HUONG-DAN-BACKUP-GITHUB.md` | GitHub Desktop: lấy bản mới về máy, cất bản lưu |
| `CHECKLIST-CHAY-THU.md` | việc kiểm tra tay trước khi deploy |
| `HUONG-DAN-CO-CHE-VA-THAM-SO.md` | luật ôn + 9 tham số ở tab Cài đặt (viết cho PG đọc). |
| `PROMPT-THIET-KE-GAME.md` | phần game — đề bài thiết kế gốc |
| `HUONG-DAN-GAME-NHAP.md` | game nháp: mở trang thử ở đâu, bảng luật nháp, chạy mô phỏng, các bước khi chốt |
