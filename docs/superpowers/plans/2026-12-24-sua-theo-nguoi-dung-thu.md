# Sửa theo lượt người dùng thử đầu — kế hoạch

> Session con làm theo skill `quy-trinh` (loại ghi ở từng việc). Bước có ô `- [ ]`.

**Goal:** Làm 18 mục thầy duyệt trong `docs/ra-soat/2026-12-24-de-xuat-nguoi-dung-thu.md` (A1–A10 + B1–B8).
**Architecture:** Hai session con song song: E sửa trang em (`vocab-app/hoc-sinh.html`, phần biểu đồ / lưu câu của `vocab-app/js/engine3.js`), T sửa trang thầy (`vocab-app/admin.html`). Điều phối gộp, tăng CACHE v198, gọi người dùng thử một lượt, PR, merge.
**Tech Stack:** HTML + JS thuần, Supabase (không đổi kho), phép thử `kiem-thu/` (logic, Chromium thật).
**Spec:** bảng đề xuất trên (cột "Lời khuyên" là đặc tả). Lời thầy 24/12, nguyên văn: "Duyệt theo lời khuyên".
**Nền:** main sau PR #122 (b8f5cb2, CACHE v197). Không SQL mới.

## Global Constraints
- KHÔNG đổi luật học (khi nào hỏi, hạn, chuỗi, mức nhớ, mốc 20 từ) và KHÔNG đụng `sql/`, `js/config.js`. Mục nào chỉ làm được bằng cách đổi luật → dừng mục đó, báo điều phối.
- Chữ cho em: tiếng Việt ngắn, xưng "em"; không thêm emoji. Giao diện: một màu nhấn, không nhấp nháy / rung, vùng chạm ≥ 44px, sáng + tối, 390 + 1366 (DESIGN.md: thân 16px, chữ phụ .85–.9rem).
- Nhánh riêng, commit + push sau mỗi việc, không PR, không tăng CACHE. Sửa `vocab-app/` → `npm --prefix kiem-thu ci && npm run dong-goi`, commit `web-dua-len-netlify/` (phép thử canh đòi).
- Phép thử mới: khối cuối `kiem-thu/kiem-thu-3.js` (logic) hoặc `kiem-thu/kiem-thu-mobile.js` (trình duyệt), tên bắt đầu `NDT <mã>:`; thấy đỏ trước khi sửa.
- E không sửa `admin.html`; T không sửa `hoc-sinh.html`, `engine3.js`. Cần chạm vùng kia → nhắn điều phối.

## Review Focus (ca không ai nói mà dễ hỏng)
1. Mất mạng: bấm "Thử lại" hai lần liền → không lưu trùng câu (phép thử ở E1).
2. Biểu đồ: 390 + "1 tháng" + nền tối → trang không tràn ngang; gợi ý vuốt chỉ hiện khi biểu đồ thật sự tràn (E2).
3. "Đã học hôm nay": đúng 9 câu / đúng 10 câu / xong ôn mà < 10 câu / em đã khoá (T1).
4. Hỏi lại khi giao: bấm "Để sau" → không có dòng giao nào được ghi; giao cho một em (không phải cả lớp) cũng hỏi (T2).
5. Dòng "Ai thấy": bộ chưa giao ai, bộ giao nhiều lớp + vài em lẻ, ở 390 (T2).

---

## Session E — trang em · nhánh `claude/ndt-e` · bàn giao `docs/superpowers/specs/ban-giao-ndt-e.md`

### E1 · Mất mạng (A2, A3, B3) — loại 2
- [ ] Phép thử đỏ:
  - `NDT A2`: mất mạng, bấm "Thử lại" ở thông báo Trang chủ → nút ghi "Đang thử lại…" và bị khoá trong lúc thử; thử hụt → thông báo đổi thành "Vẫn chưa có mạng — em thử lại sau ít phút nhé." (không im lặng). Cùng luật cho nút "Thử lại" ở thẻ lưu câu hụt.
  - `NDT A3`: tải lại trang khi mất mạng → chỉ còn thông báo lỗi; mọi chữ "Đang tải…" / "chờ thêm" đã tắt.
  - `NDT B3`: lưu câu hụt → chữ "Đang lưu…" hiện ngay dưới câu; thẻ "Thử lại" hiện trong ≤ 5 giây (hiện 10–20 giây); có mạng lại, bấm "Thử lại" hai lần liền → câu vào kho đúng một lần.
- [ ] Tìm gốc rồi sửa (đường thử lại đang có: `_choGuiLai`, thẻ "Chưa lưu được câu này"). Giữ câu khi tải lại: KHÔNG làm (để sau).
- [ ] Phép thử xanh · ảnh `mang-loi-*` sáng + tối 390 · commit + push.

### E2 · Biểu đồ "7 ngày" và chữ nhỏ (A1, A5) — loại 2
- [ ] Phép thử đỏ:
  - `NDT A1`: Tiến độ em ở 390, chế độ "7 ngày" → thấy đủ 7 nhãn ngày, `.ch-wrap` không cuộn ngang (scrollWidth ≤ clientWidth + 1).
  - `NDT A1`: "14 ngày" / "1 tháng" tràn → có dòng "Vuốt ngang để xem các ngày trước"; không tràn → không có dòng đó. Biểu đồ vẫn mở ở ngày mới nhất.
  - `NDT A5`: chữ phụ trong Tiến độ em ≥ 13,6px (.85rem); nhãn ngày dưới biểu đồ ≥ 12px.
- [ ] Sửa trong code biểu đồ của `engine3.js` (dùng chung với trang thầy: chạy cả ảnh `quan-tri-tien-do`, `quan-tri-dong-tien-do` để chắc trang thầy không vỡ).
- [ ] Phép thử xanh · ảnh `tien-do*` + hai ảnh thầy trên, sáng + tối 390 / 1366 · commit + push.

### E3 · Câu chọn đáp án vừa mở đã sáng ô 4 (A4) — loại 2
- [ ] Phép thử đỏ `NDT A4`: mở câu chọn đáp án, và câu thứ hai sau khi bấm câu một → không ô đáp án nào có viền chọn / focus nhìn thấy; phím 1–4 và Tab vẫn chọn được.
- [ ] Tìm gốc (focus còn sót từ câu trước? tự focus ô cuối?) rồi sửa · phép thử xanh · ảnh `lam-bai*` · commit + push.

### E4 · Chữ và số trên trang em (A6, A7, B1, B2, B5) — loại 1 / 2
- [ ] `NDT A6`: "Còn N từ trong bộ được giao" hiện đúng một lần trên cùng màn.
- [ ] `NDT A7`: bộ đã học hết (vd 1/1) → nút "Xem lại"; đã học một phần → "Vào học"; chưa học từ nào → "Bắt đầu học". Tìm vì sao `notStarted` sai.
- [ ] `NDT B1`: đi từ nút "Ôn tập hôm nay" mà mục đầu là từ trễ → chữ nhỏ dưới nút: "Làm từ trễ trước"; đầu bài: "Ôn tập hôm nay · làm từ trễ trước". Mở một mục cụ thể từ "Chi tiết từng mục ôn tập" thì giữ tên mục như cũ. Thứ tự mục không đổi.
- [ ] `NDT B2`: số trên nút "Ôn tập hôm nay — N từ" khớp số trong bài. Tìm gốc: (a) đếm sai → sửa cho khớp; (b) đúng luật một từ hỏi ≥ 2 câu → nút giữ "N từ", ô đếm trong bài ghi "Câu i/n · N từ". Không đổi luật hỏi.
- [ ] `NDT B5`: thiếu từ cho chuỗi (mốc `moc`, đang có `soTuDangHoc`) → "Học thêm ${moc - soTuDangHoc} từ mới thì ngày ôn được cộng vào chuỗi." (thay dòng `engine3.js` "Chuỗi ngày cần ít nhất…"); vd mốc 20, có 4 → "Học thêm 16 từ mới…". Đối chiếu luật ngày 1 / ngày 2–7 / từ ngày 8 trong `engine3.js` để câu luôn đúng.
- [ ] Phép thử xanh · ảnh `trang-chu*`, `chi-tiet-bo*`, `lam-bai*` · commit + push.

### E-cuối
- [ ] `npm test` (4 bộ) + `npm run test:mobile:goi` 0 lỗi · bàn giao · `send_message` điều phối.

---

## Session T — trang thầy · nhánh `claude/ndt-t` · bàn giao `docs/superpowers/specs/ban-giao-ndt-t.md`

### T1 · "Đã học hôm nay" một nghĩa (B4) — loại 3 (luật con số đã chốt: nghĩa của Tổng quan)
- [ ] Phép thử đỏ `NDT B4` (logic, qua hai ngày giả bằng `kiem-thu/kich-ban-ngay.js` nếu tiện): em làm 4 câu hôm nay, chưa xong ôn → dòng em ở Tiến độ lớp + trang một em ghi "mới làm 4 câu hôm nay", Tổng quan không đếm em; làm đủ 10 câu HOẶC xong ôn → cả ba chỗ "đã học hôm nay" và Tổng quan đếm em; đúng 9 câu → "mới làm 9 câu hôm nay"; hôm sau → "lần cuối 1 ngày trước"; em đã khoá → như Tổng quan.
- [ ] Sửa ba chỗ ghi "học hôm nay" trong `admin.html` (huy hiệu dòng em ở Tiến độ lớp, `lanCuoi` trang một em, chỗ thứ ba cùng chữ) bằng ĐÚNG điều kiện Tổng quan đang dùng (dùng lại hàm / dữ liệu, không viết điều kiện thứ hai).
- [ ] Phép thử xanh · ảnh `quan-tri-dong-tien-do`, `quan-tri-mot-em`, `quan-tri-tien-do` · commit + push.

### T2 · Giao bộ (B6, B7, B8, A10) — loại 1 / 2
- [ ] `NDT B6`: mỗi dòng bộ trong tab Bộ từ vựng có nút "Giao" (kiểu `btn-sm btn-ghost`, vùng chạm ≥ 44px) cạnh nút "⋯", mở hộp Giao nhanh (`quickAssign`) đúng bộ; 390 không tràn.
- [ ] `NDT B7`: hộp Giao nhanh và chi tiết bộ thay nhãn "Công khai toàn trường" / "Giới hạn" bằng một dòng: công khai → "Ai thấy: cả trường · Đã giao: <danh sách>"; giới hạn → "Ai thấy: chỉ lớp / em được giao · Đã giao: <danh sách>"; danh sách rỗng → "chưa giao ai"; giao 2 lớp + 1 em → đủ cả ba tên, 390 không tràn. Giữ nút đổi công khai / giới hạn và danh sách "Đang giao cho" có "× thôi giao". Kiểm nghĩa thật của công khai / giới hạn trong code trước khi viết chữ.
- [ ] `NDT B8`: bấm "Giao" (hộp Giao nhanh, chi tiết bộ; cho cả lớp hay một em) với bộ có từ chưa có nghĩa hoặc chưa có câu hỏi → `confirmBox` tiêu đề "Giao bộ này?", mỗi vấn đề một dòng (vd "Bộ còn 2 từ chưa có nghĩa: Adapt, deplete."), cuối "Vẫn giao?", nút "Vẫn giao" / "Để sau". "Để sau" → không ghi gì vào `vocab_set_assignments`. Bộ đủ → không hỏi. Dùng lại hàm đếm "từ chưa có nghĩa" của chuông và số câu của bộ.
- [ ] `NDT A10`: không còn 🏫 trong `admin.html`: chỗ có HTML dùng `icon("users")` như chip "Lớp 8A1"; trong `<option>` ghi chữ "Lớp …" (không lặp chữ "Lớp" nếu tên lớp đã có). Emoji 🌐 🔒 ở tiêu đề hộp xác nhận công khai / giới hạn đổi luôn. Emoji chỗ khác: ghi vào bàn giao, không quét cả web.
- [ ] Phép thử xanh · ảnh `quan-tri-bo`, `quan-tri-gan-nhanh`, `quan-tri-chi-tiet-bo*` (thêm một màn có dòng bộ đã mở thư mục nếu chưa có) · commit + push.

### T3 · Danh sách học sinh và chuông (A8, A9) — loại 1 / 2
- [ ] `NDT A8`: cột ✓ ở danh sách học sinh có tiêu đề nói đúng cột đó là gì (chữ nhìn thấy hoặc ô "chọn tất cả" có `aria-label`).
- [ ] `NDT A9`: bấm dòng chuông "chờ duyệt" → tới đúng em, khối có nút Duyệt cuộn vào giữa khung nhìn và nút Duyệt được focus (không nhấp nháy).
- [ ] Phép thử xanh · ảnh `quan-tri-lop`, `quan-tri-chuong` · commit + push.

### T-cuối
- [ ] `npm test` (4 bộ) + `npm run test:mobile:goi` 0 lỗi · bàn giao · `send_message` điều phối.

---

## Điều phối
- [ ] D1 Rà diff từng nhánh (chỉ tệp trong kế hoạch) · gộp E rồi T. Xung đột `web-dua-len-netlify/` → lấy một bên rồi `npm run dong-goi`; khối phép thử cuối tệp → giữ cả hai. CACHE v198 · `npm --prefix kiem-thu ci && npm run dong-goi` · `npm test` + goi 0 lỗi · ảnh sáng + tối 390 / 1366 các màn đã đổi.
- [ ] D2 `/code-review high` trên diff đã gộp (T1 là loại 3) · sửa điều đáng sửa.
- [ ] D3 Người dùng thử một lượt (agent `nguoi-dung-thu`): em + thầy, 10–15 tình huống chạm A1–A10, B1–B8, ≤ 30 phút. (a) tự sửa rồi bấm lại đúng ca; (b) vào bảng cho thầy.
- [ ] D4 PR → GitHub xanh → merge → báo thầy (mẫu `quy-trinh` §7, ảnh trước → sau). Nhắc thầy đưa v198 lên Netlify (và V27 nếu chưa).
