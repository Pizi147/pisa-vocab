Sau compact / session mới: đọc docs/trang-thai.md (điều phối) hoặc ban-giao-<tên>.md của đợt (code) TRƯỚC khi làm.

# Luật giữ context khi compact

Cái gì phải nhớ thì nằm trong TỆP, không chỉ trong hội thoại. Compact chỉ còn bản tóm tắt; tệp thì không mất.
- Việc quan trọng ghi ra tệp NGAY khi xảy ra, không đợi tới lúc compact.
- Sau compact, tóm tắt lệch với tệp / git → tin tệp + git.

## Tệp trạng thái
- **Session điều phối**: `docs/trang-thai.md`, ≤ 80 dòng, GHI ĐÈ (không viết nối).
  Ghi: session con (tên · id · việc · đang ở đâu) · hàng chờ chạy kiểm · việc chờ chủ dự án quyết · đợt kế tiếp · bảng "Tra nhanh".
  Cập nhật NGAY ở mỗi mốc: giao việc · PR mở / merge · chủ dự án quyết điều gì · đổi hàng chạy kiểm.
- **Session code**: `ban-giao-<tên>.md` trong thư mục đặc tả của đợt (`docs/superpowers/specs/`).
  Ghi: nhánh · commit · PR · đã xong · còn lại · lệnh kiểm. Cập nhật trước khi chạy kiểm và trước khi dừng.
  Commit WIP sau mỗi bước xong; không giữ thay đổi chưa commit qua một lượt kiểm dài hay khi sắp hết hạn mức.
- **Lời chủ dự án**: chép NGUYÊN VĂN vào tài liệu kế hoạch ngay trong lượt nghe được.

## Compact chủ động
- Compact ở MỐC: vừa merge xong một đợt, trước khi sang đợt mới, hoặc context dài mà đang rảnh.
- KHÔNG compact khi đang rà hay đang chờ quyết định.
- Trước khi compact: cập nhật tệp trạng thái / ban-giao rồi commit.
- Điều phối: `/compact Giữ: vai session, session con + id, hàng chạy kiểm, việc đang dở, lời chủ dự án chưa ghi vào tệp, PR chờ duyệt. Bỏ: diff, log, nội dung tệp đã đọc.`
- Code: `/compact Giữ: nhánh, PR, bước đang làm, lỗi đang sửa, quyết định đã nhận. Bỏ: diff, log, nội dung tệp.`

Hook tự động: `.claude/settings.json` (PreCompact → `.claude/compact/giu-gi.md`; SessionStart "compact" → `.claude/compact/sau-compact.md`).

# Quy trình làm việc (PG duyệt 24/12)
- Gọi skill `quy-trinh` (`.claude/skills/quy-trinh/SKILL.md`) trước mỗi việc đổi repo; chỉ trả lời câu hỏi thì không cần.
- Thứ tự thắng: lời thầy > DESIGN.md + PRODUCT.md > kế hoạch đợt > skill / tham chiếu.
- Sự thật về dự án: BAT-DAU-TAI-DAY.md, CAY-CODE.md, KHO-THAT.md.
