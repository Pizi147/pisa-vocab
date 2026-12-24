# Quy trình làm việc mới + bộ skill — Kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mọi session mở pisa-vocab có cùng bộ skill + skill điểm vào `quy-trinh`, và có "người dùng thử" đóng vai em / thầy bấm trên một web giả có nhớ thao tác.

**Architecture:** Skill, agent, hook nằm trong `.claude/` của repo (đi theo repo tới cloud mọi môi trường và máy thầy). Web giả = máy chủ Node phục vụ `vocab-app/` thật, thay `js/supabase.js` bằng một lớp chuyển mọi lệnh kho về máy chủ, nơi kho giả CÓ NHỚ của `kiem-thu.js` (`sbMock` + `DB`) trả lời — trạng thái chung cho mọi trang, mọi vai. Không đổi `vocab-app/`.

**Tech Stack:** Node (http, playwright-core trong `kiem-thu/node_modules`), Chromium, Markdown skill / agent của Claude Code, bash hook.

**Spec:** `docs/superpowers/specs/2026-12-24-skills-baseline-design.md` (PG duyệt 24/12: "Duyệt bản thiết kế").

## Global Constraints
- KHÔNG sửa `vocab-app/`, `sql/`, `web-dua-len-netlify/`. Không tăng CACHE, không `npm run dong-goi`.
- Mỗi session một nhánh riêng; commit + push sau mỗi task; không PR. Commit kết thúc bằng hai dòng `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` và `Claude-Session: <link session của mình>`.
- Không ghi tên model vào tệp trong repo; frontmatter agent dùng `model: inherit`.
- Skill / agent tự viết bằng tiếng Việt, ngắn; skill bên ngoài giữ nguyên văn gốc (chỉ sửa đường dẫn / `model:` và ghi việc sửa vào `.claude/skills/NGUON.md`).
- Giấy phép: ECC (MIT) · ui-ux-pro-max (MIT) · karpathy-guidelines (MIT) · unslop (CC BY 4.0, giữ dòng ghi công) · impeccable (Apache-2.0: chép kèm LICENSE + NOTICE). Mỗi skill bên ngoài chép từ repo GỐC, ghi commit.
- Chữ cho thầy: không nhắc bảo mật, AI soạn câu, App Store.
- Tên chung (hai session phải khớp): skill `quy-trinh`, skill + agent `nguoi-dung-thu`, lệnh `node kiem-thu/mo-web-gia.js [--cong N] [--mang cham|loi] [--ngay YYYY-MM-DD]`, địa chỉ `hoc-sinh.html?vai=em`, `admin.html?vai=thay`, báo cáo `docs/ra-soat/<yyyy-mm-dd>-nguoi-dung-thu-<đợt>.md`, mã tình huống `E-nn` (em) / `T-nn` (thầy).
- Xong: merge `origin/claude/compassionate-rubin-t1n5qm` vào nhánh mình, `npm test` 4 bộ + `npm run test:mobile:goi` 0 lỗi, GitHub xanh trên commit cuối, cập nhật bàn giao `docs/superpowers/specs/ban-giao-quy-trinh-{q,w}.md` (nhánh · commit · xong · còn lại · lệnh kiểm), rồi `send_message` báo điều phối `session_01QgWEDBgF91BxUx7KXDZPvA`.

## Review Focus
1. App gọi một lệnh kho mà kho giả không có → web giả phải trả LỖI ghi rõ tên lệnh, không trả rỗng như thể đúng (phép thử ở W1).
2. Service worker giữ bản cũ của lớp giả → sau khi sửa vẫn chạy mã cũ: web giả không cho đăng ký service worker (phép thử ở W1).
3. Hook SessionStart chậm / lỗi ở môi trường Default hay trên máy Windows → session không mở được: hook luôn thoát 0, nhanh khi đã cài (phép thử ở Q2).
4. Hai bản `impeccable` cùng tên trong một session (bản người dùng do môi trường "PG" cài + bản trong repo) → kiểm ở D2, có đường lui.
5. Ngày giả lệch giữa trình duyệt và kho giả → số "quá hạn / chuỗi" sai: hai bên cùng đổi ngày (phép thử ở W2).

---

## Session Q — nhánh `claude/quy-trinh-q` (skill, cấu hình, tài liệu)

### Task Q1: Chép skill + agent bên ngoài, ghi nguồn
**Files:**
- Create: `.claude/skills/{karpathy-guidelines,unslop,ui-ux-pro-max,impeccable,postgres-patterns,database-migrations,click-path-audit,accessibility}/` (nguyên thư mục, kèm references / scripts / agents con)
- Create: `.claude/agents/{database-reviewer,silent-failure-hunter,impeccable-asset-producer,impeccable-documenter,impeccable-finish-reviewer,impeccable-manual-edit-applier,impeccable-motion-reviewer}.md`
- Create: `.claude/skills/NGUON.md`, `.claude/giay-phep/` (LICENSE / NOTICE của từng nguồn)

**Interfaces:** Produces: tên skill / agent ở trên (Q3 và W3 nhắc tới).

Nguồn (clone `--depth 1` vào thư mục tạm, ghi `git rev-parse HEAD`):
| Skill / agent | Repo | Đường trong repo |
|---|---|---|
| karpathy-guidelines | forrestchang/andrej-karpathy-skills | `skills/karpathy-guidelines/` |
| ui-ux-pro-max | nextlevelbuilder/ui-ux-pro-max-skill | `.claude/skills/ui-ux-pro-max/` |
| impeccable + 5 agent | pbakaus/impeccable | `.claude/skills/impeccable/`, `.claude/agents/impeccable-*.md` (cùng commit) |
| unslop (bảng trên) | heydamir/unslop | `skills/unslop/` (kèm agents / references / scripts) |
| postgres-patterns, database-migrations, click-path-audit, accessibility | affaan-m/ECC | `skills/<tên>/` |
| database-reviewer, silent-failure-hunter | affaan-m/ECC | `agents/<tên>.md` |

- [ ] **Step 1:** Chép đúng bảng trên. Agent ECC: đổi `model: sonnet` → `model: inherit`. ui-ux-pro-max: thay mọi `${CLAUDE_PLUGIN_ROOT}/.claude/skills/ui-ux-pro-max/` trong SKILL.md bằng `"$CLAUDE_PROJECT_DIR"/.claude/skills/ui-ux-pro-max/`. click-path-audit: thêm 2 dòng ngay dưới frontmatter "Áp vào pisa-vocab: JS thuần, không React / Zustand; trạng thái nằm ở biến toàn cục của trang, localStorage và kho Supabase."
- [ ] **Step 2:** `NGUON.md`: mỗi dòng `tên · repo · commit · giấy phép · ngày lấy · đã sửa gì`.
- [ ] **Step 3: Kiểm**
  - `ls .claude/skills` → đúng 8 thư mục trên + `NGUON.md`.
  - `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "education vocabulary app calm" --domain style -n 3` → thoát 0, có kết quả.
  - `grep -rn "model: sonnet\|CLAUDE_PLUGIN_ROOT" .claude/agents .claude/skills/ui-ux-pro-max/SKILL.md` → không dòng nào.
- [ ] **Step 4: Commit + push**

### Task Q2: Khai báo plugin + hook cài cho cloud
**Files:** Modify `.claude/settings.json` · Create `.claude/hooks/session-start.sh`
Dùng skill `session-start-hook` khi viết. Mẫu đã chép sẵn: `docs/superpowers/specs/2026-12-24-tham-khao-pisa-tracking/{session-start.sh,settings.json}` — lấy khung, KHÔNG lấy marketplace `claude-plugins-official`, `statusLine`, `autoCompactWindow` và bước `claude plugin configure` của ponytail (để mặc định như môi trường "PG").
- [ ] **Step 1:** `settings.json` thêm (giữ nguyên hai hook compact):
  - `extraKnownMarketplaces`: `ponytail` → github `DietrichGebert/ponytail`; `superpowers-marketplace` → github `obra/superpowers-marketplace` (cùng nguồn môi trường "PG" đang dùng — KHÔNG dùng claude-plugins-official, kẻo hai superpowers).
  - `enabledPlugins`: `ponytail@ponytail`, `superpowers@superpowers-marketplace` = true.
  - `hooks.SessionStart`: thêm một mục không matcher chạy `bash "$CLAUDE_PROJECT_DIR/.claude/hooks/session-start.sh"`.
- [ ] **Step 2:** `session-start.sh`: `CLAUDE_CODE_REMOTE` khác `true` → `exit 0` ngay. Trên cloud: marketplace / plugin nào chưa có (`claude plugin marketplace list`, `claude plugin list`) thì thêm / cài; mỗi lệnh `|| true`; cuối `exit 0`. Không in khoá, không mạng nếu đã đủ.
- [ ] **Step 3: Kiểm**
  - `python3 -c "import json;json.load(open('.claude/settings.json'))"` thoát 0; `grep -c "compact" .claude/settings.json` ≥ 2.
  - `env -u CLAUDE_CODE_REMOTE bash .claude/hooks/session-start.sh; echo $?` → `0`, tức thì.
  - `time CLAUDE_CODE_REMOTE=true bash .claude/hooks/session-start.sh` (plugin đã có sẵn) → thoát 0, dưới 5 giây.
  - `CLAUDE_CODE_REMOTE=true PATH=/usr/bin:/bin bash .claude/hooks/session-start.sh; echo $?` (không có lệnh `claude`) → `0`.
- [ ] **Step 4: Commit + push**

### Task Q3: Skill điểm vào `quy-trinh`
**Files:** Create `.claude/skills/quy-trinh/SKILL.md` (≤ 220 dòng) · Create `.claude/skills/quy-trinh/de-mau.md` (đề bài mẫu + đáp án)
**Interfaces:** Consumes: tên ở Global Constraints. Produces: số loại 1–9 (điều phối ghi "loại X" vào đề bài session con).
- [ ] **Step 1:** Viết `de-mau.md` (đề → loại đúng): "Đổi chữ 'Ôn tập hôm nay' thành 'Ôn hôm nay'" → 1 · "Thêm nút Xin nghỉ từ vào màn Tiến độ, giống nút sẵn có ở màn bộ" → 1 · "Em Ngọc kêu bấm Nộp bài mà không thấy gì" → 2 · "Từ đúng 3 lần liền thì 30 ngày sau mới hỏi lại" → 3 · "Làm trang Thành tích riêng cho em" → 4 · "Xếp lại màn Tổng quan của thầy cho dễ nhìn" → 4 · "Thêm hàm SQL đếm từ quá hạn của cả lớp" → 5 · "Trang Tiến độ của thầy mở chậm trên điện thoại" → 6 · "Thêm huy hiệu khi em giữ chuỗi 30 ngày" → 7 · "Viết hướng dẫn cho thầy cách thêm học sinh mới" → 8 · "Rà soát lại toàn bộ trang em" → 9.
- [ ] **Step 2:** Viết SKILL.md. Frontmatter `description` nói rõ: gọi ĐẦU mỗi việc đổi repo pisa-vocab; không cần khi chỉ trả lời câu hỏi. Nội dung lấy NGUYÊN từ spec, không thêm luật: §6.1 luồng chuẩn + bảng bước · §6.2 chín loại + dấu hiệu nhận ra từng loại + mức suy nghĩ gợi ý (loại 1, 8: vừa; còn lại: cao) · cổng duyệt của thầy và cách điều phối hỏi · việc của điều phối / session con (lệnh kiểm: `npm test`, `npm run test:mobile:goi`, `npm --prefix kiem-thu ci && npm run dong-goi` khi đổi vocab-app, `CHI=… MAY=d1366,m390 node kiem-thu/chup-man-hinh.js <thư mục tạm>`, GitHub check-runs, PR + merge bằng `gh api`) · mẫu đề bài session con ("theo skill quy-trinh, loại X" + điểm riêng) · §6.5 tham chiếu + mockup (nơi lưu, cỡ, sáng / tối, thứ tự thắng) · mẫu báo thầy §6.6 · hàng rào game (dòng "Giữ nguyên cho game" ở §6.2) · lỗi hay gặp (dẫn tới BAT-DAU, không chép: sửa style.css thì chạy `node kiem-thu/tach-css-dang-nhap.js`; khối phép thử mới đặt cuối `kiem-thu-3.js`; lời thầy chép nguyên văn; quên `dong-goi`). Sự thật về dự án: trỏ BAT-DAU / CAY-CODE / KHO-THAT, không chép.
- [ ] **Step 3: Kiểm (người đọc mới)** — đưa SKILL.md + các đề trong `de-mau.md` (KHÔNG kèm đáp án) cho một subagent `general-purpose` mới, hỏi "mỗi đề thuộc loại nào, đi những bước nào". Đạt: 11/11 đúng loại. Sai → sửa phần "dấu hiệu nhận ra", chạy lại.
- [ ] **Step 4: Commit + push**

### Task Q4: CLAUDE.md, BAT-DAU, .gitignore
**Files:** Modify `CLAUDE.md` (thêm mục, không đổi phần compact) · `BAT-DAU-TAI-DAY.md` §5 (một dòng) · `.gitignore`
- [ ] **Step 1:** CLAUDE.md thêm mục `# Quy trình làm việc (PG duyệt 24/12)` đúng 3 dòng: gọi skill `quy-trinh` trước mỗi việc đổi repo · thứ tự thắng: lời thầy > DESIGN.md + PRODUCT.md > kế hoạch đợt > skill / tham chiếu · sự thật về dự án: BAT-DAU-TAI-DAY.md, CAY-CODE.md, KHO-THAT.md.
- [ ] **Step 2:** BAT-DAU §5 thêm dòng trỏ `.claude/skills/quy-trinh/SKILL.md`. `.gitignore` thêm `.impeccable/`.
- [ ] **Step 3: Kiểm** `grep -n "quy-trinh" CLAUDE.md BAT-DAU-TAI-DAY.md` → mỗi tệp ≥ 1 · `npm test` 4 bộ 0 lỗi (phép thử canh tài liệu còn xanh).
- [ ] **Step 4: Commit + push**, merge origin nhánh điều phối, kiểm lại, bàn giao, báo điều phối.

---

## Session W — nhánh `claude/quy-trinh-w` (web giả + người dùng thử)

### Task W1: Web giả có nhớ — `kiem-thu/mo-web-gia.js`
**Files:** Create `kiem-thu/mo-web-gia.js`, `kiem-thu/web-gia-canh.js` · Modify `kiem-thu/kiem-thu-mobile.js` (khối mới trước phần tổng kết cuối tệp) · `kiem-thu/README.md` (một dòng ở bảng tệp) · `CAY-CODE.md` (một dòng ở cây `kiem-thu/`, cạnh `kich-ban-chay-tay.js`)
**Interfaces — Produces:**
- `moWebGia({ cong = 0, mang = null, ngay = null, thuMuc = <vocab-app> } = {})` → `Promise<{ goc: string, DB: object, doiNgay(ngay: string): void, dong(): Promise<void> }>`; `module.exports = { moWebGia }`.
- CLI in đúng 4 dòng rồi giữ máy chạy tới Ctrl+C: `Web giả: <goc>` · `Em: <goc>hoc-sinh.html?vai=em` · `Thầy: <goc>admin.html?vai=thay` · `Đăng nhập: <goc>dang-nhap.html`.
- Máy chủ: tệp tĩnh từ `thuMuc`; `GET /js/supabase.js` → lớp giả; `GET /js/config.js` → `window.APP_CONFIG` giả; `GET /service-worker.js` → 404; `POST /__kho` thân `{ bang, chuoi: [[ten, doi], …] }` hoặc `{ rpc, doi }` → `{ data, error, count }`.
- `themCanh(DB)` trong `web-gia-canh.js`.

Cách làm: nạp phần dùng chung của `kiem-thu.js` đúng như `kich-ban-chay-tay.js` dòng 5–7 (`new Function`, cắt tới "// ---------- hết phần dùng chung", `clearTimeout(HARD)`), chỉ thêm `sbMock` vào đối tượng trả về; bật kho như `batKhoMoi` dòng 11 ở đó (`RPC_BAT`, `V21_BAT`, `V22_BAT`, `V23_BAT` = true, `RPC_VER` = 26). App không gọi `sb.auth` — lớp giả chỉ cần `from`, `rpc` và `auth.getSession` trả phiên rỗng như `chup-man-hinh.js` dòng 309. Lớp giả trong trình duyệt ghi lại chuỗi lệnh của `sb.from(...)` (Proxy) và gửi khi `then`; `sb.rpc(ten, doi)` gửi ngay; máy chủ chạy lại chuỗi trên `sbMock`, tên lệnh lạ → lỗi `web giả chưa hỗ trợ: <tên>`. `?vai=em` → localStorage như `chup-man-hinh.js` dòng 311–316 (em `s1`); `?vai=thay` → `vocab_admin = "1"`. Mở trình duyệt (khi cần): `CHROME_PATH` / Chrome Windows như `chup-man-hinh.js`, cloud `chromium.launch()`.
`themCanh(DB)` thêm (đúng hình dạng bảng của `kiem-thu.js`, KHO-THAT.md): ≥ 2 lớp · ≥ 6 em, trong đó 1 em `is_active = false`, 1 em vào lớp hôm nay (`student_class_history`), 1 em đổi lớp · 1 bộ hạn trong tuần, 1 bộ trễ hạn · em `s1` có từ quá hạn, 1 từ cho nghỉ, lượt làm bài 5 ngày liền trước hôm nay.

- [ ] **Step 1: Phép thử đỏ** (khối cuối `kiem-thu-mobile.js`; `thuMuc` = bản gói khi `APP_GOI=1`):
  - `web giả: em trả lời một câu, tải lại trang, câu vẫn được tính` — mở `hoc-sinh.html?vai=em` (390×844); tới một câu (được gọi hàm trang như `chup-man-hinh.js`, vd `openSet(<bộ đầu của s1>)` rồi bắt đầu dạng trắc nghiệm); bấm một đáp án bằng `getByRole("button")`; `DB.question_attempts.length === truoc + 1` (app ghi ngay mỗi câu, `engine3.js` dòng 2274); tải lại trang → trong trang `(await sb.from("question_attempts").select("id")).data.length === truoc + 1`.
  - `web giả: vai thầy mở thẳng trang quản trị` — `admin.html?vai=thay` → địa chỉ vẫn là `admin.html`, thấy chữ "Tổng quan".
  - `web giả: không gọi ra ngoài` — mọi request chỉ tới `127.0.0.1` (cho thêm phông Google nếu trang có dùng); `GET /js/config.js` KHÔNG trả tệp thật trên đĩa (máy thầy có khoá thật trong đó).
  - `web giả: lệnh lạ báo lỗi` — `POST /__kho` với `chuoi: [["khongCo", []]]` → `error.message` chứa `web giả chưa hỗ trợ: khongCo`.
  - `web giả: không có service worker` — sau khi nạp trang em, `navigator.serviceWorker.getRegistrations()` → mảng rỗng.
  - `web giả: đủ cảnh` — sau `themCanh`: ≥ 2 lớp, ≥ 6 em, có em `is_active === false`.
- [ ] **Step 2:** `npm run test:mobile` → các phép thử trên ĐỎ (chưa có tệp).
- [ ] **Step 3:** Viết `mo-web-gia.js`, `web-gia-canh.js`.
- [ ] **Step 4:** `npm run test:mobile` và `npm run test:mobile:goi` → xanh, cả bộ 0 lỗi.
- [ ] **Step 5: Commit + push**

### Task W2: Ngày giả + mạng chậm / lỗi
**Files:** Modify `kiem-thu/mo-web-gia.js`, `kiem-thu/kich-ban-ngay.js` (tách đồng hồ giả) · khối cuối `kiem-thu-mobile.js`
**Interfaces:** Produces `lopNgay(R, layLech)` export từ `kich-ban-ngay.js` (lớp Date con: `new Date()` / `Date.now()` cộng `layLech()` ms — chính 3 dòng `lop` đang có ở dòng 152, `taoKhung` dùng lại nó). `POST /__ngay` thân `{ ngay: "YYYY-MM-DD" }` → đổi lệch cho CẢ máy chủ (`globalThis.Date`) lẫn trình duyệt (lớp giả nhúng `lopNgay.toString()` + lệch hiện tại, có hiệu lực từ lần nạp trang kế). `--ngay` đặt lệch TRƯỚC khi nạp phần dùng chung của `kiem-thu.js` (để dữ liệu giả tính theo ngày giả). `--mang cham` → mỗi `/__kho` chờ 2000 ms; `--mang loi` → trả lỗi như `LOI_MANG` của `chup-man-hinh.js`.
- [ ] **Step 1: Phép thử đỏ**
  - `web giả: ngày giả hai phía khớp` — `moWebGia({ ngay: "2027-01-04" })`: trong trang `ngayVN() === "2027-01-04"`; `doiNgay("2027-01-05")` + tải lại → trang `ngayVN() === "2027-01-05"` và phía máy chủ `ngày VN của Date.now()` cũng `2027-01-05`.
  - `web giả: mạng lỗi` — `moWebGia({ mang: "loi" })`, trang em → thấy băng báo mạng (chữ có "mạng").
  - `kịch bản nhiều ngày vẫn xanh sau khi tách lopNgay` — `npm run test:logic` 0 lỗi.
- [ ] **Step 2:** chạy → đỏ. **Step 3:** làm. **Step 4:** `npm test` + `npm run test:mobile:goi` 0 lỗi. **Step 5:** Commit + push.

### Task W3: Skill + agent `nguoi-dung-thu`
**Files:** Create `.claude/skills/nguoi-dung-thu/SKILL.md`, `.claude/skills/nguoi-dung-thu/tinh-huong.md`, `.claude/agents/nguoi-dung-thu.md`
Đọc mẫu pisa-tracking (đã chép sẵn): `docs/superpowers/specs/2026-12-24-tham-khao-pisa-tracking/` — học cách viết, không chép luật của trung tâm.
- [ ] **Step 1:** `tinh-huong.md`: 20–30 tình huống, mỗi dòng `mã · vai · máy (390 / 1366) · mục tiêu bằng lời người dùng · đại ý các bước · thấy gì là đúng`. Nhóm em `E-nn`: đăng nhập, ôn bài hôm nay, làm bộ mới từng dạng bài, flashcard, mất mạng giữa bài, Tiến độ, Lỗi từng mắc, xin nghỉ từ, chế độ tối, tên rất dài. Nhóm thầy `T-nn`: chuông, Tổng quan, Lớp & HS, tiến độ một em, giao bộ, cho nghỉ từ, đổi lớp, khoá em, in báo cáo. Lấy từ CHECKLIST-CHAY-THU.md §1–3b, PRODUCT.md, `specs/2026-12-09-logic-hs-keu.md`; ca cần máy thật (nghiêng máy ở Đoán từ, cài vào màn hình) ghi "Cần máy thật".
- [ ] **Step 2:** Agent `nguoi-dung-thu.md`: frontmatter `name: nguoi-dung-thu`, `description` (một câu: đóng vai em hoặc thầy, bấm thử web giả chỉ bằng mắt và thao tác, báo cáo giọng người dùng), `tools: Read, Write, Bash, Glob, Grep`, `model: inherit`, `effort: high`. Thân theo spec §6.3: vai em / thầy (PRODUCT.md) · chỉ bấm / gõ / cuộn theo chữ thấy trên màn (`getByRole`, `getByText`), mỗi bước chụp ảnh và Read ảnh rồi mới đi tiếp · cấm đọc `vocab-app/`, `sql/`, diff, phép thử; cấm sửa tệp repo · mở web giả bằng lệnh `node kiem-thu/mo-web-gia.js --cong <cổng>` chạy nền, Playwright từ `kiem-thu/node_modules/playwright-core` · nhìn kèm: chữ nhỏ, nút dưới 44 px, chữ tràn, chế độ tối khó đọc, nhấp nháy / rung, chờ lâu không báo, mất chữ đang gõ · mẫu báo cáo từng tình huống (làm gì · thấy gì + tên ảnh · ổn / khó / thừa / thiếu / sai · mức a / b / c) · giọng người dùng, thuật ngữ theo `docs/ra-soat/2026-12-23-chu-thuat-ngu.md` · giới hạn 10–15 tình huống, ≤ 30 phút · ảnh và script chỉ ở thư mục ra đề bài cho.
- [ ] **Step 3:** SKILL.md: khi gọi (loại 2, 3, 4, 7, 8, 9; một lượt cuối đợt sau khi gộp; loại 9 nhiều lượt, mỗi nhóm một agent) · cách gọi (`subagent_type: "nguoi-dung-thu"`; session mở trước khi có agent → `general-purpose` + dán thân tệp agent) · đề bài đúng 4 phần (spec §6.3) · nhận báo cáo (a sửa luôn rồi tự bấm lại đúng ca · b gửi thầy · c ghi việc sau) · nơi lưu báo cáo, ảnh không commit.
- [ ] **Step 4: Kiểm** — `grep -n "mo-web-gia.js --cong" .claude/agents/nguoi-dung-thu.md` có; mọi mã tình huống trong SKILL.md có trong `tinh-huong.md`.
- [ ] **Step 5: Commit + push**

### Task W4: Chạy thử lần đầu
- [ ] **Step 1:** Gọi agent theo SKILL.md (đường `general-purpose` + dán thân agent, vì agent mới tạo trong session này) trên nhánh của mình: vai em — ôn bài hôm nay rồi xem Tiến độ; vai thầy — mở chuông rồi xem một em; chọn thêm 2 tình huống có sẵn. Thư mục ra: thư mục tạm ngoài repo.
- [ ] **Step 2: Kiểm báo cáo** `docs/ra-soat/2026-12-24-nguoi-dung-thu-thu-lan-dau.md`: ≥ 4 tình huống, đủ hai vai, mỗi tình huống có tên ảnh + đánh giá + mức; ghi thời gian chạy ≤ 30 phút; phần nhận xét không có tên hàm / tệp mã (`grep -nE "\.js|function|getElementById|querySelector"` trên phần nhận xét → không dòng nào).
- [ ] **Step 3:** Agent kẹt / sai cách → sửa lời trong agent / skill, chạy lại đúng ca kẹt. Điều nó tìm ra về WEB: KHÔNG sửa, để nguyên trong báo cáo (thành bảng đề xuất cho thầy).
- [ ] **Step 4: Commit + push**, merge origin nhánh điều phối, `npm test` + `npm run test:mobile:goi`, bàn giao, báo điều phối.

---

## Điều phối (sau khi Q và W báo xong)
### Task D1: Rà + gộp
- [x] Rà diff từng nhánh: chỉ chạm tệp trong kế hoạch (`git diff --stat`), không đụng `vocab-app/`. Gộp Q rồi W vào `claude/compassionate-rubin-t1n5qm`; `npm test` + `npm run test:mobile:goi` 0 lỗi. Không đổi web → không tăng CACHE, không `dong-goi`; `find web-dua-len-netlify -name .claude -o -name thiet-ke` → rỗng. Xoá `docs/superpowers/specs/2026-12-24-tham-khao-pisa-tracking/` (chỉ để hai session đọc).
### Task D2: Session mới thấy đủ
- [x] Mở hai session ngắn từ nhánh điều phối — môi trường "PG" và "Default" — đề bài: liệt kê skill + agent đang có, chạy `search.py` của ui-ux-pro-max, rồi dừng. Đạt: đủ tên ở spec §8, `impeccable` chỉ MỘT lần, không lỗi hook.
- [x] Môi trường "Default" thiếu superpowers / ponytail (plugin cài bởi hook chỉ hiện từ session sau) → ghi vào `quy-trinh` (môi trường chính là "PG") và báo thầy một dòng; không chặn đợt.
- [x] `impeccable` hiện hai lần → bỏ `.claude/skills/impeccable` khỏi repo (giữ 5 agent), thêm vào `session-start.sh`: thiếu `~/.claude/skills/impeccable` thì chép từ pbakaus/impeccable (như setup script môi trường "PG"); kiểm lại D2.
### Task D3: Đưa lên + báo thầy
- [x] PR, GitHub xanh, merge. Báo thầy theo mẫu spec §6.6 + bảng đề xuất từ lượt người dùng thử đầu (giọng người dùng, mức b / c), hỏi thầy duyệt.

**Kết quả (24/12):** D1 gộp Q + W, 0 lỗi · D2 hai session (PG + Default) đủ skill/agent, impeccable một bản, superpowers + ponytail có ngay session đầu, không lỗi hook → không phải bỏ impeccable, không phải ghi gì thêm cho Default · D3 PR #122 merge (b8f5cb2, GitHub xanh). Thêm: `kiem-thu.yml` chỉ đòi tăng cache khi PR đổi `vocab-app/`. Bảng đề xuất: `docs/ra-soat/2026-12-24-de-xuat-nguoi-dung-thu.md`.
