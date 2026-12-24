# Quy trình làm việc mới + bộ skill — thiết kế (24/12/2026)

Trạng thái: **PG ĐÃ DUYỆT 24/12** (nguyên văn: "Duyệt bản thiết kế"). Ghi chú dò (pisa-tracking, ECC, game): `2026-12-24-skills-baseline-ghi-chu.md`.
Cỡ việc: một đợt vừa — thêm skill, agent, tài liệu và một script trong `kiem-thu/`; **không đổi web** (`vocab-app/`).

## 1. Lời PG (nguyên văn, 24/12)
1. "bây giờ bạn học tập theo repo pisa-tracking, thấy có skills gì hữu dụng lôi hết về đây cài global trên mọi mặt trận và thiết kế một baseline workflow mới cho mỗi lần làm việc"
2. "vì app của chúng ta hơi khác nên thoải mái /superpowers:brainstorming xem cái nào oke thì cài thêm nữa và không cần phải học tập bắt chước toàn bộ, cái gì phù hợp với mình thì làm. Có cái skills gì ecc ebp gì à? nghe nói khá hay, thử coi" (+ "cái này này: https://github.com/affaan-m/ecc")
3. "Tôi đơn giản là muốn nâng cấp quá trình làm việc của chúng ta nên cho chắc chắn và hiệu quả, nhanh chóng hơn và làm tốt hơn về trải nghiệm người dùng. UI/UX có mấy skills bên đó kiểu có hẳn một kho referrence tôi nghĩ cũng sẽ cần thiết. Cài những skills phù hợp và lên baseline workflow hợp lý khi chúng ta làm việc. Idea -> brainstorm -> Planning -> Mockup (nếu cần thiết) -> code -> những bước rà check bấm thử ở góc nhìn người dùng thực tế chỉ bằng mắt, hình ảnh, thao tác (không phải góc nhìn web coder, developer). Nói chung cứ brainstorm thêm xem có những trường hợp nào cần những bước nào skills gì cho phù hợp, sau này còn phát triển gamification nữa nhé, cũng là một lưu ý."
4. "Làm theo phương án B"

## 2. Hiện trạng (vì sao cần)
- Luật làm việc rải nhiều chỗ: CLAUDE.md (chỉ luật compact), BAT-DAU §5, mục "Cách làm chung" chép lại vào từng kế hoạch và đề bài session con.
- Kiểm hiện nay là của người code: phép thử + ảnh các màn cố định (`chup-man-hinh.js`). Chưa ai đi trọn một việc như em / thầy trước khi đưa lên. Thầy không có thời gian thử điện thoại (CHECKLIST-CHAY-THU §3b, gác 24/12).
- Skill giao diện tuỳ session nhớ gọi; chưa có kho tham chiếu.
- Repo không khai báo skill / plugin nào: session ở môi trường khác "PG" (vd Default) hoặc trên máy thầy có thể thiếu superpowers, ponytail, impeccable.

## 3. Mục tiêu · Không làm · Phản mục tiêu
**Mục tiêu**
- M1 Một điểm vào: skill `quy-trinh`, gọi đầu mỗi việc, xếp việc vào một loại (§6.2) rồi chỉ ra bước, skill, cách kiểm, ai duyệt.
- M2 Người dùng thử: agent đóng vai em / thầy, chỉ dùng mắt, ảnh, thao tác; nói bằng lời người dùng (§6.3).
- M3 Kho tham chiếu UI/UX ở bước thiết kế; DESIGN.md vẫn thắng (§6.5).
- M4 Có ở mọi nơi mở pisa-vocab: cloud mọi môi trường, máy thầy (§6.7).
- M5 Nhanh hơn: việc nhỏ đi đường tắt; người dùng thử một lượt mỗi đợt; tình huống và web giả dùng lại được.
- M6 Có sẵn chỗ cho game (loại 7), chưa làm game.

**Không làm (đợt này)**: đổi web, luật học, giao diện · cài cả bộ ECC · hook chặn sửa tệp (gateguard, delivery-gate…) · sửa setup script của môi trường cloud chung "PG" (trừ khi §7 kiểm thấy bắt buộc) · cài skill game.

**Phản mục tiêu** (chạy được vẫn là hỏng)
- Việc nhỏ chậm hơn hôm nay (sửa một chữ mà phải hỏi, vẽ mockup, gọi agent).
- Người dùng thử đọc code, nói giọng người code, hay ăn quá 30 phút một đợt.
- Thầy bị hỏi nhiều hơn hôm nay.
- Tham chiếu kéo giao diện khỏi DESIGN.md (rực, nhiều màu nhấn, nhấp nháy, rung).
- Session nào cũng nạp một danh sách skill dài vô ích; hai skill trùng tên trong một session.

## 4. Ràng buộc
- PG không biết code. Báo bằng tiếng Việt ngắn, kể chuyện em / thầy. Không nhắc: bảo mật, AI soạn câu, App Store.
- Cloud mạng hạn chế: không vào web thật trên Netlify, không vào Supabase thật → người dùng thử chạy trên **web giả** (§6.4).
- Không dữ liệu thật của em trong ảnh hay commit.
- Session con chạy tự động: không bước nào phải chờ người trả lời giữa chừng; cổng duyệt của thầy do điều phối hỏi.
- Giữ giấy phép và ghi công: ECC (MIT) · ui-ux-pro-max (MIT, nextlevelbuilder) · karpathy-guidelines (MIT) · unslop (CC BY 4.0, giữ dòng ghi công) · impeccable (theo LICENSE của repo) · skill game sau này (kiểm khi cài).
- Bản Netlify không chứa gì mới: `dong-goi.js` chỉ chép `vocab-app/` (đã đúng, giữ phép thử canh).
- ui-ux-pro-max cần Python 3. Không ghi tên model vào tệp trong repo.

## 5. Phương án (PG chọn **B**, 24/12)
| | Cách | Được | Mất |
|---|---|---|---|
| A Nhẹ | Cài skill + một trang quy trình; thầy chỉ nghe báo | Nhanh, ít việc | Session dễ bỏ bước; không ai thử như người dùng |
| **B Cổng duyệt đúng chỗ** | Skill `quy-trinh` gọi đầu mỗi việc; thầy chỉ duyệt mockup màn mới / đổi bố cục / game; người dùng thử một lượt cuối đợt | Chắc và nhanh cân nhau; thầy ít bận | Phải dựng web giả nhớ thao tác (§6.4) |
| C Chặt như pisa-tracking | Thầy duyệt mockup + ảnh mọi thay đổi giao diện; hook chặn | Chắc nhất | Chậm; thầy bận nhiều |

## 6. Thiết kế
### 6.1 Luồng chuẩn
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
| Đưa lên, báo thầy | điều phối | — | PR, merge, CACHE, mẫu §6.6 |

### 6.2 Loại việc (skill `quy-trinh` xếp loại; một đợt nhiều loại thì mỗi việc theo loại của nó, người dùng thử chung một lượt cuối đợt)
| Loại | Ví dụ | Bước (ngoài Code + Máy kiểm) | Skill thêm | Thầy duyệt |
|---|---|---|---|---|
| 1 Sửa nhỏ | chữ, màu, căn lệch, một nút / ô theo mẫu có sẵn | soát + ảnh đúng màn đó; KHÔNG hỏi, KHÔNG kế hoạch riêng, KHÔNG người dùng thử | — | không |
| 2 Lỗi thầy / em báo | "em bấm X không được" | tái hiện (phép thử đỏ, hoặc người dùng thử đúng ca) → tìm gốc → sửa → người dùng thử đúng ca | systematic-debugging, click-path-audit, agent silent-failure-hunter | không (trừ khi phải đổi luật) |
| 3 Luật học & con số | hạn, chuỗi, mức nhớ, số trên trang thầy | hỏi → kế hoạch → TDD + kịch bản nhiều ngày (`kich-ban-ngay.js`) → người dùng thử (em qua nhiều ngày giả, thầy xem số) → `/code-review high` trước khi gộp | — | thầy chốt luật (như nay) |
| 4 Màn mới / đổi bố cục | trang mới, sắp xếp lại một màn | hỏi → tham chiếu → mockup → **thầy duyệt** → code → soát → người dùng thử | impeccable, ui-ux-pro-max, 21st, unslop, accessibility | **mockup** |
| 5 SQL / kho | hàm mới, gom số, tăng tốc kho | kế hoạch → `sql/Vxx-…sql` theo quy ước → `npm run test:sql` → agent database-reviewer → web chạy được cả khi thầy chưa dán → HUONG-DAN-CHAY-SQL từng bước → `/code-review high` | postgres-patterns, database-migrations | thầy chạy file |
| 6 Tốc độ | tải chậm trên 3G | đo trước (3G + CPU ×6) → sửa → đo sau, số vào báo cáo | — | không |
| 7 Game (sau này) | XP, huy hiệu, nhiệm vụ | hỏi → luật nháp → mô phỏng nhiều ngày (`mo-phong-game.js`, khu Mô phỏng `game-thu.html`) → **thầy duyệt luật** → tham chiếu + mockup → **thầy duyệt mockup** → code → soát → người dùng thử vai em nhiều ngày | chọn khi bắt đầu (ứng viên `gamification-loops`); impeccable delight / animate trong khuôn DESIGN.md | **luật + mockup** |
| 8 Tài liệu cho thầy | HUONG-DAN-*, hướng dẫn chạy SQL | viết theo lời thầy; có thao tác trên web thì người dùng thử vai thầy làm theo trên web giả | — | không |
| 9 Rà soát / đề xuất | "rà soát lại website" | người dùng thử cả bộ tình huống mọi vai + impeccable critique / audit + click-path-audit → bảng đề xuất (giọng người dùng) → **thầy duyệt** → chia đợt theo loại 1–7 | như loại 2 + 4 | **bảng đề xuất** |

Ai làm: `/code-review high` (loại 3, 5) do điều phối chạy trên diff đã gộp, trước khi mở PR. Cổng mockup: session con vẽ xong thì đẩy nhánh, báo điều phối và dừng; điều phối gửi ảnh cho thầy, thầy duyệt thì nhắn session con làm tiếp.
Giữ nguyên cho game: lượt chơi game không bao giờ vào lịch ôn, mức nhớ hay thống kê học (hàng rào trong `recordAttempt`, BAT-DAU §9a, PROMPT-THIET-KE-GAME.md).
`quy-trinh` cũng ghi: điều phối làm gì / session con làm gì; mức suy nghĩ gợi ý theo loại; đề bài session con chỉ cần "theo skill quy-trinh, loại X" + điểm riêng của đợt (thay cho mục "Cách làm chung" chép lại). Trả lời câu hỏi của thầy (không đổi repo) không cần `quy-trinh`.

### 6.3 Người dùng thử — skill + agent `nguoi-dung-thu` (làm lại từ `nguoi-dung-bam-thu` của pisa-tracking)
- **Vai** (theo PRODUCT.md): *Em* — học sinh IELTS (khoảng 33 em, 4 lớp), điện thoại 390 px, mở web mỗi ngày, muốn ôn nhanh, sợ mất bài, mạng có lúc chậm. *Thầy* — một giáo viên, máy tính 1366 px (đôi khi điện thoại), không biết code, muốn thấy ngay em nào cần nhắc và giao bài nhanh.
- **Đề bài** gồm đúng 4 phần: mục tiêu bằng lời người dùng · vai + mã nhóm tình huống · cách mở web giả (lệnh, thư mục ra) · "đúng là gì" (lời thầy / luật đã chốt) để đối chiếu SAU khi bấm. Không diff, không code.
- **Cách bấm**: chỉ qua thứ thấy trên màn — bấm chữ / nút nhìn thấy, gõ ô nhìn thấy, cuộn, chờ (script tìm theo chữ / vai hiện trên màn, vd `getByRole`, `getByText`; không theo id / class). Mỗi bước chụp ảnh và NHÌN ảnh rồi mới đi tiếp. Không gọi hàm của trang, không đọc mã nguồn, không sửa tệp repo; script và ảnh chỉ ở thư mục ra.
- **Nhìn kèm**: chữ quá nhỏ, nút khó bấm (dưới 44 px), chữ tràn / xuống dòng lạ, khó đọc ở chế độ tối, nhấp nháy / rung, chờ lâu mà không báo, mất chữ đang gõ.
- **Báo cáo** mỗi tình huống: làm gì · thấy gì (ảnh) · ổn / khó / thừa / thiếu / sai · mức: (a) hiển nhiên → sửa luôn, (b) cần thầy quyết, (c) ngoài đợt. Giọng người dùng, dùng thuật ngữ của web (bảng thuật ngữ 2026-12-23). Tệp `docs/ra-soat/<ngày>-nguoi-dung-thu-<đợt>.md`; ảnh không commit, 2–4 ảnh chính gửi thầy.
- **Giới hạn**: một lượt cuối mỗi đợt (sau khi gộp các nhánh), chỉ vai bị ảnh hưởng, 10–15 tình huống, ≤ 30 phút. Sửa xong thì tự bấm lại đúng ca, không gọi lượt hai. Loại 1, 5, 6 không gọi.
- **Mức**: agent chạy với mức suy nghĩ cao; frontmatter `model: inherit` (không ghi tên model trong repo). Loại 9 được chạy nhiều lượt, mỗi nhóm tình huống một agent, mỗi lượt ≤ 30 phút.
- **Ai gọi**: điều phối, Agent tool `subagent_type: nguoi-dung-thu`; session mở trước khi có agent → `general-purpose` + dán thân tệp agent. Sửa: lỗi nhỏ điều phối tự sửa hoặc gửi lại session con còn sống của vùng đó.
- **Bộ tình huống** `tinh-huong.md` (trong skill): nhóm cho em (đăng nhập, ôn hôm nay, làm bộ mới, flashcard, mất mạng giữa bài, tiến độ, xin nghỉ từ…) và cho thầy (chuông, Tổng quan, Lớp & HS, tiến độ một em, giao bộ, cho nghỉ từ, đổi lớp…). Lấy từ CHECKLIST-CHAY-THU.md, BAT-DAU, PRODUCT.md, `specs/2026-12-09-logic-hs-keu.md`.
- Chỗ web giả không thử được (nghiêng máy ở Đoán từ, cài vào màn hình, mạng thật) → ghi "Cần máy thật" trong báo cáo; gom cho thầy khi thầy rảnh.

### 6.4 Web giả cho người dùng thử — `kiem-thu/mo-web-gia.js`
- Một lệnh mở web trên máy, in địa chỉ: trang em (đã đăng nhập sẵn), trang thầy (đã đăng nhập sẵn), trang đăng nhập.
- Dữ liệu giả đủ cảnh: nhiều lớp, nhiều em, bộ có hạn / trễ hạn, từ quá hạn, từ cho nghỉ, em bị khóa, em mới vào lớp, chuỗi ngày.
- **Nhớ thao tác trong cả lượt, kể cả khi đổi trang**: em làm bài xong thì Trang chủ / Tiến độ đổi; thầy giao bộ thì trang em thấy.
- Dùng lại kho giả có sẵn, không viết cái thứ ba: `chup-man-hinh.js` (trình duyệt thật, đọc được, ghi thì chưa nhớ) và `kiem-thu.js` (có nhớ ghi, chạy jsdom). Chung một nguồn dữ liệu với `chup-man-hinh.js`.
- Tuỳ chọn: ngày giả (đi nhiều ngày), mạng chậm, mạng lỗi. Không đụng kho thật; `js/config.js` trả rỗng như `chup-man-hinh.js`.
- Có phép thử: mở web giả → em trả lời một câu → tải lại trang → câu đó vẫn được tính.

### 6.5 Kho tham chiếu và mockup
- **ui-ux-pro-max**: tra ở bước Tham chiếu (loại 4, 7, 9), vd "education vocabulary app for teens, calm, mobile". Lấy luật UX, cách sắp xếp, loại biểu đồ hợp dữ liệu. Bảng màu / phông mới chỉ thành đề xuất.
- **21st MCP** (đã nối trên tài khoản, dùng được trên cloud): tìm mẫu thật cùng loại màn; lấy cấu trúc + hành vi, giữ phông / màu của mình; ghi link mẫu đã dùng.
- **Thứ tự thắng**: lời thầy > DESIGN.md + PRODUCT.md > kế hoạch > skill / tham chiếu. Skill gợi ý trái DESIGN.md → đề xuất kèm mockup trước | sau, thầy duyệt mới làm.
- **Mockup**: HTML tĩnh trong `thiet-ke/<yyyy-mm-dd>-<tên>/`, dùng CSS thật của web; 390 px (em) + 1366 px (thầy), sáng + tối, đủ trạng thái (trống, nhiều, lỗi mạng). Thầy xem ảnh PNG gửi ngay trong cuộc trò chuyện. Một phương án; hai khi có đánh đổi thật, kèm lời khuyên. HTML commit, ảnh không commit.

### 6.6 Báo thầy (mẫu cuối mỗi đợt)
1. Một hai câu: xong gì, đã lên bản chính (vX). 2. Chuyện em / thầy: trước → sau. 3. 2–4 ảnh. 4. Người dùng thử: bao nhiêu tình huống, đã sửa gì, việc cần thầy quyết. 5. Việc thầy phải làm, từng bước (nếu có). 6. Một dòng kiểm: 0 lỗi, GitHub xanh.

### 6.7 Bộ skill và nơi cài
| Tên | Nguồn (giấy phép) | Loại | Nơi |
|---|---|---|---|
| quy-trinh (mới) | tự viết | mọi việc | repo skill |
| nguoi-dung-thu (mới) | tự viết, học từ pisa-tracking | 2, 3, 4, 7, 8, 9 | repo skill + agent |
| karpathy-guidelines | pisa-tracking (MIT) | mọi việc có code | repo skill |
| unslop | heydamir/unslop (CC BY 4.0) | 1, 4, 7, 9 | repo skill (kèm agents / scripts của nó) |
| ui-ux-pro-max | nextlevelbuilder/ui-ux-pro-max-skill (MIT) | 4, 7, 9 | repo skill |
| postgres-patterns, database-migrations | ECC (MIT) | 5 | repo skill |
| click-path-audit, accessibility | ECC (MIT) | 2, 4, 9 | repo skill |
| database-reviewer, silent-failure-hunter | ECC (MIT) | 5 · 2, 9 | repo agent |
| impeccable + 5 agent của nó | pbakaus/impeccable | 1, 4, 7, 9 | cùng một bản skill + agent ở mọi session (cách: §7) |
| superpowers, ponytail | plugin (cùng marketplace môi trường "PG" đang dùng) | mọi việc | khai báo trong `.claude/settings.json` + hook cài cho cloud |
| 21st | MCP trên tài khoản | 4, 7, 9 | đã nối, không cài thêm |
| gamification-loops | omer-metin/skills-for-antigravity | 7 | CHƯA cài |

- **Bỏ**: phần còn lại của ECC (trùng superpowers / ponytail / impeccable, hoặc cho công nghệ mình không dùng, hoặc cần hook riêng của ECC) · các skill pisa-tracking đã gạt (ui-canvas, claude-frontforge, frontend-design*, frontend-ui-engineering, web-design-guidelines) · `gamified-app` (nền tối rực, trái DESIGN.md).
- Ghi nguồn: `.claude/skills/NGUON.md` (tên · repo · commit · giấy phép · ngày lấy); giữ tệp LICENSE / dòng ghi công của từng skill.
- CLAUDE.md thêm mục "Quy trình" ≤ 4 dòng: gọi skill `quy-trinh` đầu mỗi việc · thứ tự thắng · sự thật về dự án tra BAT-DAU. Giữ nguyên luật compact. BAT-DAU §5 thêm một dòng trỏ sang `quy-trinh`.
- Hiệu lực: mọi session mở pisa-vocab sau khi vào main — cloud (mọi môi trường), máy thầy (Claude Code mở thư mục repo). Môi trường cloud "PG" giữ nguyên.
- `.gitignore`: thêm thư mục trạng thái của impeccable (`.impeccable/`) và ảnh mockup / người dùng thử nếu có thư mục riêng.

## 7. Để người làm tự quyết (có kiểm)
- Lời văn chi tiết của `quy-trinh`, `nguoi-dung-thu`, `tinh-huong.md`.
- Cách web giả nhớ thao tác (§6.4).
- impeccable đủ bộ ở mọi session: chép vào repo, hook cài ở mức người dùng, hay sửa setup script môi trường — chọn cách không sinh hai bản trùng tên trong một session; kiểm trên một session mới.
- Hook cài plugin cho cloud: viết theo skill `session-start-hook`; nhanh, chạy lại an toàn, không lỗi khi đã có sẵn.
- `accessibility` cài riêng hay nhập phần cần vào `nguoi-dung-thu`.
- Skill bên ngoài viết cho công nghệ khác (vd click-path-audit nói React / Zustand): giữ bản gốc, có thể thêm vài dòng đầu "áp vào pisa-vocab"; ghi việc sửa vào NGUON.md.

**Điều người làm phải nhớ** (sai là hỏng): đường dẫn script trong SKILL.md của ui-ux-pro-max (`${CLAUDE_PLUGIN_ROOT}/…`) phải sửa cho bản cài ở repo · hook SessionStart chỉ chạy trên cloud, trên máy thầy (Windows) thoát êm, không báo lỗi · agent lấy từ ECC đổi `model:` thành `inherit` · kiểm "session mới thấy đủ" bằng một session mở từ nhánh của đợt, trước khi merge.

## 8. Xong là gì (kiểm của đợt này)
- Session cloud MỚI trên main thấy đủ: skill quy-trinh, nguoi-dung-thu, karpathy-guidelines, unslop, ui-ux-pro-max, 4 skill ECC · agent nguoi-dung-thu, database-reviewer, silent-failure-hunter, impeccable-* · superpowers + ponytail · không tên trùng. `search.py` của ui-ux-pro-max chạy được.
- `quy-trinh` với 9 đề bài mẫu (mỗi loại một) → xếp đúng loại, ra đúng bước.
- Người dùng thử chạy thật một lượt nhỏ trên main hiện tại (em: ôn bài hôm nay → xem Tiến độ; thầy: mở chuông → xem một em): báo cáo đúng mẫu, giọng người dùng, có ảnh, ≤ 30 phút. Điều nó tìm ra → bảng đề xuất cho thầy, không sửa trong đợt này.
- `npm test` 4 bộ + `npm run test:mobile:goi` 0 lỗi; phép thử mới của web giả; bản gói không chứa `.claude/` hay `thiet-ke/`.

## 9. Điều phối đã tự quyết (thầy xem lại)
1. Không cài cả ECC; chỉ 4 skill + 2 agent.
2. Không đổi môi trường cloud chung, để khỏi lẫn với pisa-tracking.
3. Người dùng thử: điều phối gọi một lượt mỗi đợt sau khi gộp; không đọc code; ≤ 30 phút.
4. Thầy duyệt mockup chỉ ở màn mới / đổi bố cục / game; luật học, luật game, bảng đề xuất: thầy chốt như nay.
5. Mockup ở `thiet-ke/`; thầy xem bằng ảnh trong cuộc trò chuyện.
6. Chưa cài skill game; ứng viên `gamification-loops`.
7. Lượt người dùng thử đầu tiên tìm ra gì thì thành bảng đề xuất cho thầy, không tự sửa.
