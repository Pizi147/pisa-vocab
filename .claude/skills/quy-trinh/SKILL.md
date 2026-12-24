---
name: quy-trinh
description: Gọi ĐẦU mỗi việc có đổi repo pisa-vocab (code, SQL, giao diện, tài liệu, kiểm thử). Xếp việc vào một trong 9 loại rồi chỉ ra bước, skill, cách kiểm, ai duyệt; điều phối làm gì, session con làm gì; mẫu đề bài session con và mẫu báo thầy. Không cần khi chỉ trả lời câu hỏi của thầy mà không đổi repo.
---

# Quy trình làm việc pisa-vocab (thầy duyệt 24/12/2026)

Nguồn: `docs/superpowers/specs/2026-12-24-skills-baseline-design.md` (phương án B). Skill này không thêm luật; vướng chỗ nào thì theo thứ tự thắng dưới đây (bản thiết kế đứng ở bậc kế hoạch).

**Thứ tự thắng:** lời thầy > DESIGN.md + PRODUCT.md > kế hoạch đợt > skill / tham chiếu.
**Sự thật về dự án** (luật học, bản đồ tệp, kho): tra `BAT-DAU-TAI-DAY.md`, `CAY-CODE.md`, `KHO-THAT.md`. Không chép vào đây.

## 1. Luồng chuẩn

```
Ý tưởng → Hỏi cho rõ → Kế hoạch → [Tham chiếu → Mockup → THẦY DUYỆT] → Code (đỏ → xanh)
  → Soát giao diện → Máy kiểm → (gộp các nhánh) → Người dùng thử → sửa → Máy kiểm lại → Đưa lên → Báo thầy
```

| Bước | Ai | Skill | Ra |
|---|---|---|---|
| Hỏi cho rõ | điều phối | superpowers:brainstorming | bản thiết kế ngắn / đủ |
| Kế hoạch | điều phối | superpowers:writing-plans | kế hoạch + chia session con |
| Tham chiếu | session con | ui-ux-pro-max, 21st MCP | vài mẫu, ghi lý do chọn |
| Mockup | session con | impeccable (shape, craft) | `thiet-ke/<yyyy-mm-dd>-<tên>/` |
| Thầy duyệt | điều phối | — | lời thầy chép nguyên văn vào kế hoạch |
| Code | session con | karpathy-guidelines, ponytail, superpowers:test-driven-development, impeccable craft | phép thử đỏ → xanh |
| Soát giao diện | session con | unslop (polish), impeccable critique / audit, accessibility | sửa trong phạm vi việc |
| Máy kiểm | session con, rồi điều phối | superpowers:verification-before-completion | `npm test` 4 bộ + `npm run test:mobile:goi` 0 lỗi · `npm run dong-goi` · ảnh sáng + tối 390 / 1366 · GitHub xanh |
| Người dùng thử | điều phối gọi agent | nguoi-dung-thu | báo cáo giọng người dùng + ảnh |
| Đưa lên, báo thầy | điều phối | — | PR, merge, CACHE, mẫu §7 |

Phần trong `[ ]` chỉ đi khi loại việc đòi (bảng §2).

## 2. Chín loại việc

Một đợt nhiều loại thì mỗi việc theo loại của nó; người dùng thử chung một lượt cuối đợt.

| Loại | Ví dụ | Bước (ngoài Code + Máy kiểm) | Skill thêm | Thầy duyệt | Mức suy nghĩ |
|---|---|---|---|---|---|
| 1 Sửa nhỏ | chữ, màu, căn lệch, một nút / ô theo mẫu có sẵn | soát + ảnh đúng màn đó; KHÔNG hỏi, KHÔNG kế hoạch riêng, KHÔNG người dùng thử | — | không | vừa |
| 2 Lỗi thầy / em báo | "em bấm X không được" | tái hiện (phép thử đỏ, hoặc người dùng thử đúng ca) → tìm gốc → sửa → người dùng thử đúng ca | systematic-debugging, click-path-audit, agent silent-failure-hunter | không (trừ khi phải đổi luật) | cao |
| 3 Luật học & con số | hạn, chuỗi, mức nhớ, số trên trang thầy | hỏi → kế hoạch → TDD + kịch bản nhiều ngày (`kiem-thu/kich-ban-ngay.js`) → người dùng thử (em qua nhiều ngày giả, thầy xem số) → `/code-review high` trước khi gộp (điều phối chạy, §4) | — | thầy chốt luật | cao |
| 4 Màn mới / đổi bố cục | trang mới, sắp xếp lại một màn | hỏi → tham chiếu → mockup → **thầy duyệt** → code → soát → người dùng thử | impeccable, ui-ux-pro-max, 21st, unslop, accessibility | **mockup** | cao |
| 5 SQL / kho | hàm mới, gom số, tăng tốc kho | kế hoạch → `sql/Vxx-…sql` theo quy ước → `npm run test:sql` → agent database-reviewer → web chạy được cả khi thầy chưa dán → HUONG-DAN-CHAY-SQL từng bước → `/code-review high` | postgres-patterns, database-migrations | thầy chạy file | cao |
| 6 Tốc độ | tải chậm trên 3G | đo trước (3G + CPU ×6) → sửa → đo sau, số vào báo cáo | — | không | cao |
| 7 Game (sau này) | XP, huy hiệu, nhiệm vụ | hỏi → luật nháp → mô phỏng nhiều ngày (`kiem-thu/mo-phong-game.js`, khu Mô phỏng `game-thu.html`) → **thầy duyệt luật** → tham chiếu + mockup → **thầy duyệt mockup** → code → soát → người dùng thử vai em nhiều ngày | chọn khi bắt đầu (ứng viên `gamification-loops`); impeccable delight / animate trong khuôn DESIGN.md | **luật + mockup** | cao |
| 8 Tài liệu cho thầy | HUONG-DAN-*, hướng dẫn chạy SQL | viết theo lời thầy; có thao tác trên web thì người dùng thử vai thầy làm theo trên web giả | — | không | vừa |
| 9 Rà soát / đề xuất | "rà soát lại website" | người dùng thử cả bộ tình huống mọi vai + impeccable critique / audit + click-path-audit → bảng đề xuất (giọng người dùng) → **thầy duyệt** → chia đợt theo loại 1–7 | như loại 2 + 4 | **bảng đề xuất** | cao |

Người dùng thử: loại 1, 5, 6 không gọi. "Mức suy nghĩ": mức gợi ý khi giao việc cho session con / agent.

### Dấu hiệu nhận ra — xét theo thứ tự, dấu hiệu đầu tiên khớp cho loại CHÍNH

Một đề khớp thêm dấu hiệu loại khác thì tách thành từng việc, mỗi việc theo loại của nó (đi đủ bước và cổng duyệt của từng loại). Vd "đổi cách đếm từ quá hạn trong hàm SQL" = việc loại 3 (luật, thầy chốt) + việc loại 5 (SQL).

1. **Loại 9** — đề nói *rà soát / soát lại / đề xuất / xem còn gì* cho cả một trang, một vai hay cả web; chưa nêu việc cụ thể nào để sửa.
2. **Loại 7** — đề thêm hay đổi một **luật thưởng của game**: XP, điểm thưởng, huy hiệu, nhiệm vụ, phần thưởng khi đạt mốc. Chỉ làm một trang / màn hiển thị (kể cả tên "Thành tích") mà không đặt luật thưởng nào → không phải 7, xét tiếp (thường là 4).
3. **Loại 8** — sản phẩm là **chữ để thầy đọc**: hướng dẫn, HUONG-DAN-*, cách làm từng bước. Không đổi web.
4. **Loại 5** — việc nằm ở **kho / SQL**: hàm SQL, bảng, chỉ mục, migration `sql/Vxx-…`, gom số trong kho. Thêm hàm đếm một con số đã có định nghĩa là 5; đổi định nghĩa con số thì thêm việc loại 3.
5. **Loại 6** — vấn đề là **chậm**: mở chậm, tải lâu, giật, đứng hình — dù ai báo.
6. **Loại 3** — đổi **luật học hay cách tính con số**: khi nào hỏi lại, bao nhiêu ngày, mấy lần đúng, hạn, chuỗi, mức nhớ, ngưỡng "đã thuộc", số nào đếm gì.
7. **Loại 2** — có người (em / thầy) **báo một chỗ đang hỏng**: bấm không được, không thấy gì, sai, mất, lỗi. Web đang làm khác điều đã chốt.
8. **Loại 4** — **trang / màn mới**, hoặc **sắp xếp lại / đổi bố cục** một màn có sẵn ("cho dễ nhìn", "xếp lại", "làm lại màn").
9. **Loại 1** — còn lại: đổi chữ, màu, căn lệch, thêm **một** nút / ô **giống mẫu đã có** ở chỗ khác. Không đổi bố cục, không luật mới.

### Giữ nguyên cho game

Lượt chơi game không bao giờ vào lịch ôn, mức nhớ hay thống kê học (hàng rào trong `recordAttempt`, BAT-DAU §9a, PROMPT-THIET-KE-GAME.md).

## 3. Cổng duyệt của thầy

- Thầy chỉ duyệt: **mockup** (loại 4, 7) · **luật** (loại 3, 7) · **bảng đề xuất** (loại 9) · loại 2 khi phải đổi luật. Loại 5: thầy chạy file SQL theo HUONG-DAN-CHAY-SQL. Còn lại thầy chỉ nghe báo.
- Session con không hỏi thầy, không đứng chờ người. Cổng mockup: session con vẽ xong thì đẩy nhánh, báo điều phối và dừng; điều phối gửi ảnh PNG cho thầy ngay trong cuộc trò chuyện; thầy duyệt thì điều phối nhắn session con làm tiếp.
- Lời thầy chép **nguyên văn** vào kế hoạch ngay trong lượt nghe được.

## 4. Điều phối làm gì · session con làm gì

**Điều phối**
- Hỏi cho rõ, viết kế hoạch, xếp loại từng việc, chia session con (mỗi session một nhánh).
- Hỏi thầy ở các cổng §3; chép lời thầy nguyên văn.
- Gộp các nhánh; chạy `/code-review high` trên diff đã gộp trước khi mở PR (loại 3, 5).
- Gọi người dùng thử một lượt cuối đợt sau khi gộp: Agent tool `subagent_type: nguoi-dung-thu` (session mở trước khi có agent → `general-purpose` + dán thân tệp `.claude/agents/nguoi-dung-thu.md`). Chỉ vai bị ảnh hưởng, 10–15 tình huống, ≤ 30 phút; loại 9 được nhiều lượt, mỗi nhóm tình huống một agent. Lỗi nhỏ điều phối tự sửa hoặc gửi lại session con còn sống của vùng đó; sửa xong tự bấm lại đúng ca, không gọi lượt hai.
- Đưa lên: PR, merge, CACHE; báo thầy theo mẫu §7.

**Session con**
- Làm đúng phần được giao theo loại của nó; commit + push sau mỗi bước; không PR, không tăng CACHE (trừ khi đề bài nói).
- Bàn giao `docs/superpowers/specs/ban-giao-<tên>.md` (nhánh · commit · xong · còn lại · lệnh kiểm).
- Máy kiểm trước khi báo xong; báo điều phối bằng `send_message`.

### Lệnh kiểm

| Việc | Lệnh |
|---|---|
| Phép thử | `npm test` (4 bộ) và `npm run test:mobile:goi` — 0 lỗi (thiếu thư viện: `npm --prefix kiem-thu ci`) |
| Đổi `vocab-app/` | `npm --prefix kiem-thu ci && npm run dong-goi` |
| Ảnh các màn đã đổi | `CHI=… MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục tạm>` (sáng + tối) |
| Người dùng thử / web giả | `node kiem-thu/mo-web-gia.js [--cong N] [--mang cham\|loi] [--ngay YYYY-MM-DD]` → `hoc-sinh.html?vai=em`, `admin.html?vai=thay` |
| Tốc độ (loại 6) | `MANG=3g CPU=6 node kiem-thu/do-toc-do-trinh-duyet.js` — đo trước và sau bằng cùng lệnh, số vào báo cáo |
| GitHub | `gh api repos/Pizi147/pisa-vocab/commits/<sha>/check-runs` → mọi check xanh. Chỉ chạy ở PR (và khi bấm tay): nhánh con không có check, tự chạy `npm test` |
| PR + merge | chỉ điều phối, bằng `gh api` (`repos/Pizi147/pisa-vocab/pulls`, rồi `.../pulls/<n>/merge`) |

Bẻ code thì chỉ chạy bộ liên quan; chạy đủ các bộ đúng một lần cuối trước khi đẩy (BAT-DAU §5).

## 5. Mẫu đề bài session con

Đề bài chỉ cần nói "theo skill quy-trinh, loại X" + điểm riêng của đợt; không chép lại cách làm chung.

```
Bạn là session con "<tên>" của điều phối <session_id>, dự án pisa-vocab.
Theo skill quy-trinh, loại <X>.
Việc: <mô tả ngắn, mã việc trong kế hoạch <đường dẫn kế hoạch>>.
Đúng là: <lời thầy / luật đã chốt cần đối chiếu>.
Nhánh: claude/<tên> từ <nhánh điều phối>. Bàn giao: docs/superpowers/specs/ban-giao-<tên>.md.
Điểm riêng: <tệp không được đụng, phép thử bắt buộc, mockup cần vẽ, …>.
Xong khi: <bước kiểm>; báo điều phối bằng send_message.
```

## 6. Tham chiếu + mockup (loại 4, 7, 9)

- **ui-ux-pro-max**: tra ở bước Tham chiếu, vd `python3 "$CLAUDE_PROJECT_DIR"/.claude/skills/ui-ux-pro-max/scripts/search.py "education vocabulary app for teens, calm, mobile" --domain style`. Lấy luật UX, cách sắp xếp, loại biểu đồ hợp dữ liệu. Bảng màu / phông mới chỉ thành đề xuất.
- **21st MCP**: tìm mẫu thật cùng loại màn; lấy cấu trúc + hành vi, giữ phông / màu của mình; ghi link mẫu đã dùng.
- Skill gợi ý trái DESIGN.md → đề xuất kèm mockup trước | sau, thầy duyệt mới làm.
- **Mockup**: HTML tĩnh trong `thiet-ke/<yyyy-mm-dd>-<tên>/`, dùng CSS thật của web; 390 px (em) + 1366 px (thầy), sáng + tối, đủ trạng thái (trống, nhiều, lỗi mạng). Thầy xem ảnh PNG gửi ngay trong cuộc trò chuyện. Một phương án; hai khi có đánh đổi thật, kèm lời khuyên. HTML commit, ảnh không commit.

## 7. Báo thầy (mẫu cuối mỗi đợt)

1. Một hai câu: xong gì, đã lên bản chính (vX).
2. Chuyện em / thầy: trước → sau.
3. 2–4 ảnh.
4. Người dùng thử: bao nhiêu tình huống, đã sửa gì, việc cần thầy quyết.
5. Việc thầy phải làm, từng bước (nếu có).
6. Một dòng kiểm: 0 lỗi, GitHub xanh.

Chữ cho thầy: tiếng Việt ngắn, kể chuyện em / thầy; không nhắc bảo mật, AI soạn câu, App Store.

## 8. Lỗi hay gặp (chi tiết ở BAT-DAU, không chép)

- Sửa `style.css` → chạy `node kiem-thu/tach-css-dang-nhap.js`.
- Khối phép thử mới đặt cuối `kiem-thu/kiem-thu-3.js` (xem `kiem-thu/README.md`).
- Lời thầy chép nguyên văn vào kế hoạch, ngay lượt nghe được.
- Đổi `vocab-app/` mà quên `npm run dong-goi` → bản Netlify cũ.
