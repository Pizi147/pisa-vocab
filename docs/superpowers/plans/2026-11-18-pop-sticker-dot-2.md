# Pop sticker — đợt 2: sửa theo audit + critique (18/11/2026)

Nguồn: 3 bản rà độc lập trên `main` @ 02f8cd6 — critique thiết kế (28/40 trang học sinh, ~23/40 quản trị),
detector Impeccable + đo trong Chrome thật, audit kỹ thuật (13/20). Spec gốc vẫn là
`docs/superpowers/specs/2026-11-17-giao-dien-pop-sticker-design.md` — đợt này KHÔNG đổi thế giới thiết kế
(palette, font, sticker, Mực đêm), chỉ sửa lỗi và làm gọn.

Nhánh tích hợp: `giao-dien-pop-2` (cắt từ main). Mỗi phase một worktree cắt từ nhánh này; session planning rà rồi merge.

## Luật chung cho mọi phase
- Giữ logic học (engine3.js, SRS, chấm điểm) nguyên vẹn. Chỉ đổi trình bày / tương tác.
- Phép thử: test đỏ vì lý do trình bày → được sửa, kèm `// Pop sticker đợt 2: <lý do>`. Test canh nghĩa/luật học → sửa code, không sửa test. Không hạ ngưỡng mà không nêu lý do.
- Thêm phép thử cho mỗi lỗi đã sửa nếu đo được (contrast thật, kích thước nút, aria…), đặt trong `kiem-thu/kiem-thu.js` hoặc `kiem-thu/kiem-thu-mobile.js`.
- Chạy trước khi báo xong: `node kiem-thu/kiem-thu.js`, `CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe" REQUIRE_BROWSER=1 node kiem-thu/kiem-thu-mobile.js`, rồi chụp lại màn liên quan bằng `node kiem-thu/chup-man-hinh.js` (CHI="…") và tự xem ảnh m360/m390 sáng+tối.
- Không commit `vocab-app/js/config.js`. Không đổi SQL. Commit trên nhánh của worktree, không push, không merge.
- Chữ hiển thị tiếng Việt, giọng "em" như hiện tại. Không đổi nghĩa câu chữ có sẵn trừ chỗ plan ghi.
- Báo cáo cuối: liệt kê từng mục đã làm / bỏ (kèm lý do), số test trước→sau, ảnh đã xem.

---

## Phase A — Nền kỹ thuật chung (làm trước, các phase khác cắt từ đây sau khi merge)
Tệp: `css/style.css` (token + quy tắc chung), `js/common.js`, `<head>` của 4 trang HTML, `service-worker.js`, `manifest.webmanifest`, `dang-nhap.html`, `admin-login.html`, `kiem-thu/*`.

1. **[P1] Fallback hex của token oklch đang chết** (`style.css:24-147`, cả `--muted` ở ~3151/3306): custom property khai báo 2 lần thì dòng oklch luôn thắng, trình duyệt cũ mất hết màu. Bỏ dòng oklch trên custom property (giá trị sRGB như nhau) hoặc bọc trong `@supports (color: oklch(0 0 0))`. Chọn cách ít dòng nhất; cập nhật comment đầu tệp + spec §4 cho đúng.
2. **[P1] Contrast badge**: `.badge.red` 3.67:1 ở tối (`:436`); `.bac-chip.b1/b2/b5` (`:825-829`) dưới 4.5 cả hai chế độ. Sửa màu; mở rộng phép thử contrast để đo cặp `color-mix` thật (màu tính toán trong Chrome), không chỉ cặp token phẳng.
3. **[P1] `confirmBox` Enter** (`common.js:363`): Enter khi đang focus "Hủy" vẫn xác nhận (11 hộp xoá ở admin). Chỉ nhận Enter khi target không phải button, hoặc bỏ phím tắt Enter. Thêm test.
4. **[P1] Font**: bỏ `@import` Google Fonts trong style.css; dùng `<link rel=preconnect>` (googleapis + gstatic crossorigin) + `<link rel=stylesheet>` trong `<head>` từng trang; Lexend dải `400..800` (800 đang dùng mà không nạp). `display=swap`. (Self-host là tuỳ chọn — chỉ làm nếu gọn.)
5. **[P1] Thông báo cho trình đọc màn hình**: `#toast` tạo sẵn với `role="status" aria-live="polite"`; hàm báo lỗi dùng `role="alert"`.
6. **[P2] Hộp thoại**: `confirmBox`/`promptBox`/… và `modal()` có `role="dialog" aria-modal="true" aria-labelledby`, Esc đóng, giữ focus trong hộp, trả focus về nút đã mở khi đóng. Ưu tiên cách ít code (native `<dialog>` + `showModal()` nếu không phá style/test).
7. **[P2] Khối CSS cũ đè luật mới** (`style.css:1233-1234`): xoá `button:active{translateY(1px)}` và `:focus-visible` 2px — để luật nhấn `translate(2px,2px)` (:340) và vòng focus 3px (:193) có hiệu lực; kiểm tra lại reduced-motion.
8. **[P2] Viền/ô nhập chế độ tối gần như vô hình**: viền ink trên nền 1.27:1; `--bg2` trùng `--noi`. Thêm token viền tối sáng hơn cho ô nhập + nút ghost (≥3:1 với nền, WCAG 1.4.11); tách `--bg2` khỏi `--noi`.
9. **[P2] Vòng focus yếu**: trong `#khoi-hom-nay` dùng `outline-color: var(--ink)` (đang 1.46:1); bỏ override `--ring` ở `.chip-search:focus` (`:484`).
10. **[P2] Chớp tối khi nạp ở chế độ sáng**: script nội tuyến nhỏ trong `<head>` mỗi trang đặt `html.light` từ localStorage/matchMedia trước khi vẽ (dùng chung logic `chonCheDoMau`).
11. **[P2] Service worker**: nhánh CDN ghi cache khi `res.ok`; ghim phiên bản supabase-js chính xác (cùng số ở 4 trang + SW). Tăng `CACHE` lên `vocab-shell-v171`.
12. **[P2] Đăng nhập**: bọc ô nhập trong `<form>` (Enter ở ô tên cũng đăng nhập), lỗi hiện ngay dưới nút với `role="alert"` + `aria-invalid`, không chỉ toast 3.2s. Placeholder `••••••••` ở ô mật khẩu đổi thành chữ gợi ý ("Mật khẩu của em").
13. **[P3] Màu cứng**: ~20 rgba bảng màu cũ (`248,113,113`, `52,211,153`, `91,140,255`, `251,191,36`) ở `:509,544-545,676-677,702,785,1068-1082,1133`… → token. `#17130B` lặp 6 lần → một token. `.drop-line` glow xanh cũ → màu accent, bỏ glow (detector `dark-glow`).
14. **[P3] Thanh tiến độ** animate `width` (`.membar-fill :445`, `.progress-line div :667`, `.sc-thanh-o :738`) → `transform: scaleX` + `transform-origin: left` nếu không phá nhãn %; nếu phá thì giữ, ghi lý do.
15. **[P3] Nhảy layout icon**: `span[data-ic]{display:inline-block;width:1.15em;height:1.15em}`.
16. **[P3] Manifest**: tách icon `any` / `maskable`.
17. Dọn: `.cta-main` gốc bị đè hoàn toàn (`:1674-1693`), `.ch-daiso` khai báo 3 lần, `.w-lite` thừa.

Model: Sonnet · effort high.

## Phase B — Màn làm bài, flashcard, màn kết thúc (sau A)
Tệp: `hoc-sinh.html` (vùng phiên làm bài ~3200-3630, `renderFlashcard` ~2579, `switchView` focus), phần CSS phiên làm bài/flashcard trong `style.css`.

1. **[P1] Phản hồi đúng/sai chỉ bằng màu và lệch tông** (`style.css:3124-3132`, `hoc-sinh.html:3390-3425`): thêm ✓/✗ (icon()) vào keycap của đáp án đúng/sai; khi đúng hiện chữ ngắn "Đúng rồi!" trong `#answer-zone` (giữ nhịp ~700ms); phương án bị làm mờ dùng `--muted` đủ đậm, không `opacity:.5` (`.ch-nghia` đang 2.3–2.7:1); ẩn `#btn-skip` sau khi đã trả lời. Vùng phản hồi là live region polite, ghi "Đúng" / "Chưa đúng — đáp án: X" cho trình đọc màn hình.
2. **[P1] Tự chuyển 5 giây sau câu sai** (`:3224-3228`, `:3419-3423`, WCAG 2.2.1): giữ hẹn giờ nhưng dừng hẳn khi em chạm/cuộn/focus trong vùng phiên; khi dừng, thay chữ đếm ngược bằng nút "Tiếp" rõ ràng. Không đổi luật chấm.
3. **[P1] Flashcard chặn cuộn và phóng to** (`style.css:3291` `touch-action:none`): đổi thành `pan-y pinch-zoom`; kiểm tra vuốt ngang vẫn chạy (test mobile đã có — giữ xanh).
4. **[P2] Vùng trả lời dính che câu hỏi** khi phản hồi dài / xoay ngang: `max-height: 50dvh; overflow:auto` hoặc bỏ sticky khi có phản hồi.
5. **[P2] Màn kết thúc** (`:3481-3493`, `:3609-3627`): khối chúc mừng (`khoiXong`) lên đầu, là khối chính, kèm số ngày chuỗi; 🎉 chỉ khi sai + bỏ qua = 0 (cả chế độ bộ, như chế độ ôn đã làm); thêm danh sách ngắn các từ sai trong lượt; tối đa 3 nút hiện, các nút điều hướng còn lại gom vào một nút/khối phụ. Màn 0/0/0 có thông báo rỗng hợp lý.
6. **[P2] Khung phiên**: trong phiên (`body.dang-lam-bai`) ẩn logo + nút tài khoản (spec §5: chỉ ✕ + tiến độ); trên desktop không tô "Trang chủ" là đang chọn.
7. **[P2] Focus**: sau khi vẽ lại câu hỏi/flashcard, đưa focus tới `#btn-next` / phương án đầu / nút "Lật"; sau `switchView`, focus `h1` của view (`tabindex=-1`).
8. **[P3] Flashcard**: tiêu đề không viết hoa cả câu 2 dòng; bỏ trùng "1/8" với "đã xem 0/8". Phím Space không nuốt khi đang focus một nút.
9. Kiểm tra ở 360×640 với bàn phím mở (chế độ gõ): placeholder "Nghe rồi gõ lại từ em ngh…" bị cắt → rút ngắn.

Model: Opus · effort high.

## Phase C — Danh sách từ, Ôn tập, Trang chủ, Tiến độ (sau A, song song B)
Tệp: `hoc-sinh.html` (`dongTuHtml` ~1738, `hangNutTu` ~1822, `renderReviewBuckets` ~1159, trang chủ ~560-900, tiến độ, `switchView` ~297 cho history), CSS tương ứng. KHÔNG đụng vùng phiên làm bài/flashcard (Phase B).

1. **[P1] Hàng từ nói quá nhiều** (`dongTuHtml`/`hangNutTu`): một tín hiệu trạng thái (giữ ô bậc + một cụm ngày; bỏ thanh % hoặc chip trùng nghĩa); nút "Đã thuộc" thành nút ghost nhỏ, không còn là thứ nổi nhất danh sách, và không trùng chữ với chip trạng thái (dòng conserve). Luôn giữ đủ 2 ô nút bằng nhau, đúng hàng lối (luật của thầy/cô). Khoảng cách giữa "Ưu tiên" và "Đã thuộc" ≥16px hoặc có toast "Hoàn tác". Nút ≥40px cao nếu giữ được dòng ≤170px ở 360px; nếu không thì giữ 36px và ghi số đo.
2. **[P1] Hub Ôn tập là bảng số** (`renderReviewBuckets`, `style.css:1717-1719`): mỗi mục một dòng ("4 từ · quá hạn 2 ngày") + một nút; 4 chỉ số chuyển vào "Xem chi tiết" (đã có ở `on-tap-ds`). Nhãn ≥0.8rem, bỏ viết hoa.
3. **[P2] Va chạm nghĩa màu**: chuỗi ngày (Tiến độ, Trang chủ) không dùng coral (coral = sai/quá hạn); nút "Vào học" trên thẻ bộ ở Trang chủ thành kiểu ink/ghost để nút đen trong khối "Ôn hôm nay" là việc chính duy nhất. Thẻ bộ: cân nhắc 1 nút chính + gom Flashcard/Bài tập (đã có trong chi tiết bộ) — giữ nếu PG cần, ghi lựa chọn.
4. **[P2] Thuật ngữ không chú thích**: "MỨC THUỘC TB", "ĐÃ ĐỤNG HÔM NAY", bậc I–V, "ĐẠT CHUỖI" → chữ thường dễ hiểu + chú thích bậc I–V một lần (ⓘ hoặc dòng nhỏ). Nhãn chữ hoa ~11px (`.rv-lab`, `.bai-nhan :3069-3071`, `.kpi .k-lab`, trục biểu đồ :1414/:1450) lên ≥0.8rem, không viết hoa.
5. **[P2] Nút nhỏ**: `.nut-doc` 26×26 (`:1023`) → ≥40; nút hàng Tiến độ `.w-row .wl-act button` ~33px, icon-only, cách 4px (`hoc-sinh.html:2348-2356`) → ≥40, có chữ hoặc aria-label, cách ≥8px; bộ lọc Tiến độ 31px cao → ≥40.
6. **[P2] Dải 7 ngày & chip bậc** chỉ có `title`/màu: thêm chữ ẩn `.sr-only` cho từng ô ("Thứ 2: đã học") và chip bậc; "học" vs "rảnh" phân biệt thêm bằng hình (không chỉ độ sáng).
7. **[P2] Tìm kiếm** (`oninput` ở `:127,155`): debounce ~150ms; chống kết quả về sai thứ tự ở `renderSetWords`.
8. **[P2] Nút Back của Android thoát app**: `history.pushState` trong `switchView` + `popstate` quay về view trước (trong phiên làm bài thì gọi đúng luồng xác nhận thoát hiện có).
9. **[P3]** Lời chào trang chủ xuống dòng xấu ở 390px; thẻ bộ đầu tiên rộng hơn khung 12px ở 360px (bóng/transform) — sửa; tên bộ dài (3 dòng) — kẹp 2 dòng; biểu đồ lịch sử dùng đoạn thẳng thay đường cong mượt; lời khen "đúng bằng tuần trước — nhịp rất đều" khi chỉ 1 từ/tuần → câu trung tính khi số quá nhỏ; menu tài khoản đóng khi chạm ra ngoài/Esc và ghi chế độ đang dùng ("Đổi sang sáng"); hướng dẫn: chữ đậm xanh trông như link → đổi kiểu; hộp đổi mật khẩu dùng viền sticker như trang đăng nhập; `<main>`, `aria-current="page"` cho nav dưới.
10. Kiểm tra lại số đếm Tiến độ (0/15 thuộc, 13/14 đã học, 0/13 thuộc trên cùng màn) — nếu là dữ liệu giả lệch thì ghi chú, nếu là lỗi tính thì báo lại (KHÔNG tự đổi luật tính).

Model: Opus · effort high.

## Phase D — Trang quản trị (song song A; chỉ đụng admin.html + CSS riêng admin)
1. **[P1] Cảnh báo kho chưa chạy đủ file** trên Tổng quan: một dòng ("Còn 11 file cần dán") + nút/`<details>` "Xem" danh sách.
2. **[P2] Hành động chỉ có icon**: thẻ lớp (biểu đồ/bút/bia/thùng rác), nhóm bộ từ (nhà/bút/thùng rác) → có chữ, ít nhất nút xoá; xoá không nằm sát sửa.
3. **[P2] Bảng học sinh bị cắt ở 360px** không có gợi ý cuộn: mặt nạ mép (luật carousel edge mask trong spec) hoặc hàng xếp chồng trên mobile.
4. **[P2] Bàn phím**: `<i class="info-dot">` ×10, `.tile`/`.noti` div, `.pw-cell`/`.set-giao`/`.term-link` span bấm được → button thật hoặc `tabindex=0` + Enter/Space. `role="menu"` không có phím mũi tên → bỏ role.
5. **[P2] Tiêu đề nhảy cấp** (h1 → h3 ở "Danh sách từ", "Cài đặt") → h2; h1 rỗng có nội dung.
6. **[P3]** Thanh trên 360px: "Thoát" tách xa các nút khác; Kho câu hỏi: "Lưu" là nút chính, đứng đầu/nổi bật; ô KPI thứ 5 nằm lẻ trên mobile + nhãn xuống dòng; tên điều hướng thống nhất giữa desktop/mobile ("Nội dung ▾" vs "Bộ từ / Câu hỏi" vs "Kho câu hỏi"); nút nhỏ admin lên ≥36px trên mobile.
7. Không đụng: luật side-tab trạng thái (`.ac-row` lv, `.bucket`) — giữ vì mang nghĩa; `.drop-line` (Phase A làm).

Model: Sonnet · effort medium.

## Ngoài phạm vi giao diện — báo PG riêng
`students.password_plain` lưu mật khẩu chữ thường (dang-nhap.html, hoc-sinh.html, admin.html); phiên quản trị chỉ là `localStorage.vocab_admin = "1"`. Cần một đợt rà bảo mật riêng (RLS, cách xác thực admin) — không làm trong đợt giao diện.
