---
name: nguoi-dung-thu
description: Use khi điều phối PISA Vocab cần một lượt "người dùng thử" — agent đóng vai em hoặc thầy bấm web giả chỉ bằng mắt và thao tác, báo cáo giọng người dùng. Gọi một lượt cuối đợt (sau khi gộp nhánh) cho việc loại 2, 3, 4, 7, 8, 9 của skill quy-trinh; không gọi cho loại 1, 5, 6.
---

# Người dùng thử

Kiểm của người code (phép thử, ảnh màn cố định) không đi trọn một việc như em / thầy. Skill này gọi một agent KHÁC (`.claude/agents/nguoi-dung-thu.md`) đóng vai người dùng, bấm trên **web giả có nhớ** (`node kiem-thu/mo-web-gia.js`) và nói bằng lời người dùng. Spec: `docs/superpowers/specs/2026-12-24-skills-baseline-design.md` §6.3.

## Khi nào
- Loại việc (skill `quy-trinh`): **2** lỗi thầy / em báo (đúng ca bị báo) · **3** luật học & con số (em qua nhiều ngày giả, thầy xem số) · **4** màn mới / đổi bố cục · **7** game (vai em nhiều ngày) · **8** tài liệu cho thầy (vai thầy làm theo trên web giả) · **9** rà soát (cả bộ tình huống, nhiều lượt).
- KHÔNG gọi: loại 1 (sửa nhỏ), 5 (SQL / kho), 6 (tốc độ).
- **Một lượt cuối đợt**, sau khi gộp các nhánh, trước khi đưa lên. Chỉ vai bị ảnh hưởng, 10–15 tình huống, ≤ 30 phút. Sửa xong thì session tự bấm lại đúng ca đã sửa, không gọi lượt hai.
- Loại 9: chạy nhiều lượt, mỗi nhóm tình huống một agent (vd một agent nhóm E, một agent nhóm T), mỗi lượt ≤ 30 phút.
- Ai gọi: điều phối (Agent tool). Session con chỉ gọi khi đề bài bảo.

## Cách gọi
- Agent tool, `subagent_type: "nguoi-dung-thu"`.
- Session mở TRƯỚC khi có tệp agent (không thấy loại `nguoi-dung-thu`) → `subagent_type: "general-purpose"`, đầu đề bài dán nguyên phần thân của `.claude/agents/nguoi-dung-thu.md` (bỏ khối `---` đầu).
- Mỗi agent một cổng riêng chưa ai dùng (vd 8301, 8302…) và một thư mục ra riêng: scratchpad của session; cloud không có scratchpad thì thư mục tạm NGOÀI repo (`/tmp/nguoi-dung-thu-<đợt>/`).

## Đề bài — đúng 4 phần, theo thứ tự
1. **Mục tiêu** bằng lời người dùng. Vd: "Em mở web buổi tối, ôn xong bài hôm nay rồi xem mình tiến tới đâu; thầy mở chuông thấy em nào cần nhắc rồi xem một em."
2. **Vai + mã tình huống** trong `tinh-huong.md` (vd `E-02`, `E-11`, `T-01`, `T-04`), thêm mốc ngay trước / ngay sau phần đã sửa.
3. **Cách mở web giả**: thư mục repo, lệnh `node kiem-thu/mo-web-gia.js --cong <cổng>` (+ `--ngay` / `--mang` nếu cần), thư mục ra, tệp báo cáo.
4. **Đúng là gì**: lời thầy / luật đã chốt (chép nguyên văn hoặc trỏ mục BAT-DAU §4b) để agent đối chiếu SAU khi bấm.

Không dán diff, không giải thích code, không kể cách sửa — agent sẽ nhìn bằng mắt người code.

## Nhận báo cáo
| Mức trong báo cáo | Việc của điều phối / session |
|---|---|
| (a) hiển nhiên (chữ sai, nút tràn, lỗi rõ, trái luật đã chốt) | Sửa luôn trong đợt (điều phối tự sửa hoặc gửi session con còn sống của vùng đó), rồi tự bấm lại đúng ca |
| (b) cần thầy quyết | Không tự làm; đưa vào bảng đề xuất cho thầy, kèm ảnh, giọng người dùng |
| (c) ngoài đợt | Ghi việc để sau (trang-thai.md / bảng đề xuất đợt sau) |

Đợt chỉ dựng công cụ (vd lượt thử đầu tiên): KHÔNG sửa web, mọi điều về web thành bảng đề xuất cho thầy.

## Lưu ở đâu
- Báo cáo: `docs/ra-soat/<yyyy-mm-dd>-nguoi-dung-thu-<đợt>.md` (commit). Phần nhận xét không có tên hàm / tệp mã.
- Ảnh, script của agent: chỉ trong thư mục ra, KHÔNG commit. 2–4 ảnh chính gửi thầy trong cuộc trò chuyện.
- Báo thầy (mẫu spec §6.6 mục 4): bao nhiêu tình huống, đã sửa gì, việc cần thầy quyết.

## Lỗi hay gặp
| Lỗi | Hậu quả |
|---|---|
| Dán diff / tên hàm vào đề bài | Agent nhìn bằng mắt người code |
| Chỉ giao một vai khi việc chạm cả hai | Sót phía nhận (thầy giao bộ mà không ai xem trang em) |
| Gạt ý "khó / thừa" vì "đúng luật rồi" | Vẫn gửi thầy: đúng luật chưa chắc dễ dùng |
| Hai agent chung một cổng / thư mục ra | Ảnh đè nhau, web giả của agent này nhận thao tác của agent kia |
| Gọi lượt hai sau khi sửa | Tốn 30 phút; tự bấm lại đúng ca là đủ |
