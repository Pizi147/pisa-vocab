// ============================================================
// CHỤP MÀN HÌNH — xem giao diện bằng mắt, không phải phép thử
// ============================================================
// Mở từng màn bằng Chromium thật với một Supabase giả CÓ DỮ LIỆU (khác
// kiem-thu-mobile.js: bên đó kho giả trả rỗng để đo khung), rồi chụp ở điện
// thoại 390px và máy tính 1366px, cả sáng lẫn tối.
//
//   node kiem-thu/chup-man-hinh.js [thu-muc-ra=kiem-thu/anh-chup]
//
// Ảnh: <may>-<che-do>-<man>.png, may ∈ {m390, d1366}, che-do ∈ {sang, toi}.
// Thêm màn: thêm một dòng vào MAN = [ten, trang, jsSauKhiNap].
// Chỉ chụp vài màn: CHI="lam-bai,flashcard" (khớp đầu tên màn).
// Dữ liệu giả dựng theo đúng hình dạng bảng DB ở đầu kiem-thu.js
// (vocab_sets.title, word_senses.part_of_speech/definition, srs_states.stage…).
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright-core");
const APP = path.join(__dirname, "..", "vocab-app");
const OUT = path.resolve(process.argv[2] || path.join(__dirname, "anh-chup"));

const MAN = [
  ["dang-nhap", "dang-nhap.html", null],
  ["dang-nhap-loi", "dang-nhap.html", "document.getElementById('username').value = 'trang01'; document.getElementById('form-login').requestSubmit()"],
  ["dang-ky", "dang-nhap.html", "showBox('reg')"],
  ["dang-nhap-gv", "admin-login.html", null],
  ["trang-chu", "hoc-sinh.html", null],
  ["menu-tai-khoan", "hoc-sinh.html", "document.getElementById('tai-khoan').open = true"],
  ["chi-tiet-bo", "hoc-sinh.html", "openSet('set1')"],
  ["chon-dang-bai", "hoc-sinh.html", "openSet('set1').then(() => openModePicker())"],
  ["chon-flashcard", "hoc-sinh.html", "openSet('set1').then(() => openFlashcardPicker())"],
  // U1 10/12: cảnh khó — tên rất dài, bộ 0 từ, bộ 80 từ, mạng lỗi (kho trả lỗi mọi truy vấn)
  ["trang-chu-ten-dai", "hoc-sinh.html", "student.display_name = 'Nguyễn Hoàng Phương Thảo Nguyên Khánh Linh'; showHome()"],
  ["chi-tiet-bo-trong", "hoc-sinh.html", "openSet('set4')"],
  ["chi-tiet-bo-menu", "hoc-sinh.html", "openSet('set1').then(() => document.querySelector('[data-menu-tu]').click())"],
  ["chi-tiet-bo-nhieu", "hoc-sinh.html", "openSet('set5')"],
  ["mang-loi-trang-chu", "hoc-sinh.html", "LOI_MANG(); showHome()"],
  ["mang-loi-tien-do", "hoc-sinh.html", "LOI_MANG(); showMyProgress()"],
  ["mang-loi-bo", "hoc-sinh.html", "LOI_MANG(); openSet('set2')"],
  // E2 11/12: mất mạng GIỮA bài (lưu hụt câu đang làm) và lúc kết thúc lượt thẻ
  ["mang-loi-lam-bai", "hoc-sinh.html", "phienGia('chon').then(it => { LOI_MANG(); _choGuiLai = [0,0,0]; return answer(it, 0); })"],
  ["mang-loi-flashcard", "hoc-sinh.html", "openSet('set1').then(() => openFlashcard('meaning')).then(() => { LOI_MANG(); return fcFinish(); })"],
  // D1 25/12: danh sách mục ôn lúc mất mạng · Trang chủ đang chờ số mới · bộ chưa có câu · khung chờ kết quả · thoát khi câu chưa lưu
  ["mang-loi-ds-on", "hoc-sinh.html", "LOI_MANG(); danhDauBucketsCu(); openReviewList('od2')"],
  ["d1-dang-tai", "hoc-sinh.html", "veDangTaiHomNay()"],
  ["d1-chua-co-cau", "hoc-sinh.html", "(() => { curSetId = 'set1'; moManBai(false, MODES_V3.cloze_mc.label, ''); renderEmpty({ empty: true, outOfQ: ['a'], lyDo: 'chua-cau' }, 'cloze_mc'); })()"],
  ["mang-loi-thoat", "hoc-sinh.html", "phienGia('chon').then(it => { LOI_MANG(); _choGuiLai = [0,0,0]; return answer(it, 0); }).then(() => confirmExit())"],
  ["on-tap", "hoc-sinh.html", "showReviewHub()"],
  // RÀ SOÁT 20/12 R1#1: lượt 1 còn 5 từ sai — khối Hôm nay không chúc xong (B3 20/12: "đã làm 20/20 từ", số 5 ở nút)
  ["trang-chu-con-sai", "hoc-sinh.html", "veMucTieu({ need: 20, doneW: 20, soMuc: 1, con: 5, xong: false, chuoi: 'Ôn xong là giữ chuỗi 🔥' })"],
  // Vòng 2 K1 23/12: chưa đủ 15 từ đang học + thẻ bộ học dở còn 3 ngày (một nhãn hạn) · lượt phụ "không bắt buộc" · chuỗi 🧊
  ["k1-trang-chu", "hoc-sinh.html", "(() => { veMucTieu({ need: 10, doneW: 0, soMuc: 1, con: 10, xong: false, chuoi: loiGiuChuoi({ soTuDangHoc: 10 }, {}, false, [], 0, addDaysStr(-2)) }); document.getElementById('sets-list').innerHTML = '<div class=\"grid cols2\">' + theBoHtml({ id: 'x', title: 'Unit 4 — Technology', _deadline: addDaysStr(3), _via: 'class' }, { total: 18, unfinished: 6, learned: 12, mastered: 3, due: 0, overdue: 0, maxOverdue: 0, pending: 0 }, todayStr()) + '</div>'; })()"],
  ["k1-on-tap", "hoc-sinh.html", "(() => { mucBatBuocTiepTheo = () => null; demConLaiTong = () => ({ tu: 2, cau: 2 }); return showReviewHub(); })()"],
  ["k1-tien-do", "hoc-sinh.html", "(() => { const g = getStudentActivity; getStudentActivity = async (...a) => ({ ...(await g(...a)), streak: 0, choGiuChuoi: 9 }); return showMyProgress(); })()"],
  // Vòng 2b L 23/12 (dữ liệu sửa ở GIA theo tên): chưa đủ 20 từ, không có bài ôn · chuỗi về 0 sau 2 ngày nghỉ · đổi lớp ·
  // em mới vào lớp hôm nay (bộ hết hạn 3 ngày trước không ghi Trễ hạn), phía em và phía thầy
  ["l-thieu-tu", "hoc-sinh.html", null],
  ["l-chuoi-moi", "hoc-sinh.html", null],
  ["l-lop-cu", "hoc-sinh.html", "showMyProgress().then(() => new Promise(r => setTimeout(r, 800))).then(() => document.getElementById('pg-body').scrollIntoView())"],
  ["l-vao-lop", "hoc-sinh.html", "document.getElementById('sets-list').scrollIntoView()"],
  ["quan-tri-l-vao-lop", "admin.html", "loadNotifications().then(() => { document.getElementById('ov-viec').open = true; })"],
  ["on-tap-ds", "hoc-sinh.html", "openReviewList('od2')"],
  ["tien-do", "hoc-sinh.html", "showMyProgress()"],
  // A7 23/12: bộ gập sẵn, bấm mở mới dựng dòng từ — chụp cảnh đã bấm mở bộ đầu tiên
  ["tien-do-mo-bo", "hoc-sinh.html", "showMyProgress().then(() => new Promise(r => setTimeout(r, 800))).then(() => { const b = document.querySelector('#pg-body details[data-key^=\"s:\"]'); b.querySelector('summary').click(); b.scrollIntoView({ block: 'center' }); })"],
  // Đề xuất gộp S3 20/12: ô "?" bung lời giải dưới ô (chỉ máy cảm ứng) · băng "Có bản mới" · Nối từ có từ rất dài
  ["tien-do-hoi", "hoc-sinh.html", "showMyProgress().then(() => new Promise(r => setTimeout(r, 1500))).then(() => { const h = document.querySelector('#view-progress .k-hoi'); h.click(); h.closest('.kpi').scrollIntoView({ block: 'center' }); })"],
  ["ban-moi", "hoc-sinh.html", "(() => { const t = new EventTarget(); t.controller = {}; t.getRegistration = () => Promise.resolve(null); theoDoiBanMoi(t, () => {}); t.dispatchEvent(new Event('controllerchange')); })()"],
  ["lam-bai-noi-dai", "hoc-sinh.html", "phienGia('noi').then(() => renderMatchingGroup({ kind: 'matching_meaning', group: [{ word_id: 'A', sense_id: 'sA', term: 'deinstitutionalization', right: 'phi thể chế hoá' }, { word_id: 'B', sense_id: 'sB', term: 'arid', right: 'khô cằn' }, { word_id: 'C', sense_id: 'sC', term: 'counterproductive', right: 'phản tác dụng' }] }))"],
  ["hop-thoai", "hoc-sinh.html", "openChangePw()"],
  // Pop sticker đợt 2: hộp xác nhận dựng bằng confirmBox (common.js) — role=dialog, focus vào nút chính
  ["hop-xac-nhan", "hoc-sinh.html", "confirmBox({ title: 'Xoá bộ từ này?', message: 'Bộ <b>Unit 4 — Technology</b> sẽ mất cùng 12 từ trong đó.', note: 'Không khôi phục được.', danger: true, okText: 'Xoá' }); 0"],   // '; 0': evaluate đợi Promise của hộp (không bao giờ xong)
  ["huong-dan", "hoc-sinh.html", "veBuocHuongDan(2, 'x')"],
  ["bang-canh-bao", "hoc-sinh.html", "bangCanhBao('anh', 'Chưa lưu được tiến độ — mạng đang chập chờn. Bài làm của em vẫn ở đây, bấm thử lại nhé.', () => {}); toast('Đã đưa \"habitat\" vào phần ôn hôm nay')"],
  // Màn làm bài: Supabase giả không giữ dòng ghi nên không mở phiên thật được —
  // dựng curSession sẵn rồi gọi đúng hàm vẽ (xem PHIEN bên dưới).
  ["lam-bai-sai", "hoc-sinh.html", "phienGia('chon').then(it => answer(it, 2))"],
  ["lam-bai-dung", "hoc-sinh.html", "phienGia('chon').then(it => answer(it, 0))"],
  ["lam-bai-go", "hoc-sinh.html", "phienGia('go')"],
  ["lam-bai-go-sai", "hoc-sinh.html", "phienGia('go').then(it => answerTyped(it, 'habbitat'))"],
  ["lam-bai-nghe", "hoc-sinh.html", "phienGia('nghe')"],
  ["lam-bai-noi", "hoc-sinh.html", "phienGia('noi').then(() => document.querySelector('#m-left .match-item').click())"],
  ["ket-qua", "hoc-sinh.html", "phienGia('chon').then(() => { curSession.current_index = 9; return renderDone(); })"],
  // Pop sticker đợt 2: màn kết thúc có số thật (kho giả không giữ lượt trả lời nên
  // thay hai hàm đọc kết quả) — bài tập còn câu sai, và bài ôn xong hết hôm nay.
  ["xong-bai", "hoc-sinh.html", "phienGia('chon').then(() => { sessionResults = async () => ({ correct: 7, wrong: 2, skipped: 1, tu: { a: 'wrong', b: 'wrong', c: 'skipped' } }); sessionWrongWords = async () => curBundle.words.slice(0, 3); curSession.current_index = 12; return renderDone(); })"],
  ["xong-on-tap", "hoc-sinh.html", "phienGia('chon').then(() => { sessionResults = async () => ({ correct: 11, wrong: 1, skipped: 0 }); sessionWrongWords = async () => curBundle.words.slice(2, 3); ghiDauXongFlow = async () => true; xongBatBuoc = () => true; Object.assign(curSession, { kind: 'daily_review', mode: 'od1', current_index: 12 }); return renderDone(); })"],
  ["flashcard-truoc", "hoc-sinh.html", "openSet('set1').then(() => openFlashcard('meaning'))"],
  ["flashcard-sau", "hoc-sinh.html", "openSet('set1').then(() => openFlashcard('meaning')).then(() => fcFlip())"],
  // GAME NHÁP (§9a): trang thử riêng, mô phỏng chạy trên kho giả của file này
  ["game-thu", "game-thu.html", null],
  ["game-thu-mo-phong", "game-thu.html", "document.getElementById('gm-tai-lop').click(); 0"],
  // ĐOÁN TỪ TRÊN TRÁN (26/11): màn chọn, đang chơi (chữ to + nền "đúng"), kết quả.
  // Màn chơi chụp thêm ở n844 (điện thoại xoay ngang 844×390) — đó là cách chơi thật.
  ["doan-tu", "doan-tu.html", null],
  ["doan-tu-dem", "doan-tu.html", "document.getElementById('dt-bat-dau').click(); 0"],
  ["doan-tu-choi", "doan-tu.html", "document.getElementById('dt-bat-dau').click(); new Promise(r => setTimeout(r, 3300))"],
  ["doan-tu-choi-viet", "doan-tu.html", "document.querySelector('input[name=dt-hien][value=vi]').checked = true; document.getElementById('dt-bat-dau').click(); new Promise(r => setTimeout(r, 3300))"],
  ["doan-tu-dung", "doan-tu.html", "document.getElementById('dt-bat-dau').click(); new Promise(r => setTimeout(r, 3300)).then(() => { setTimeout(() => document.getElementById('dt-nut-dung').click(), 800); })"],
  ["doan-tu-ket", "doan-tu.html", "document.getElementById('dt-bat-dau').click(); const b = id => () => { document.getElementById(id).click(); return new Promise(r => setTimeout(r, 800)); }; new Promise(r => setTimeout(r, 3300)).then(b('dt-nut-dung')).then(b('dt-nut-dung')).then(b('dt-nut-bo')).then(b('dt-nut-dung')).then(b('dt-dung-lai'))"],
  ["quan-tri", "admin.html", null],
  // Quản trị (Phase 6): chuyển tab bằng showTab có sẵn trong admin.html
  ["quan-tri-menu", "admin.html", "document.getElementById('tai-khoan').open = true"],
  ["quan-tri-nhieu-viec", "admin.html", "setTimeout(() => { _notisAll = _notisAll.concat([1,2,3].map(i => ({ key: 'emptyq|x' + i, sig: 2, lv: 0, ico: icon('pencil'), html: 'Unit ' + i, bo: { setId: 'x' + i, title: 'Unit ' + i + ' — Bộ mẫu', kind: 'noq', n: 2 } }))); dungNotis(); }, 0)"],
  ["quan-tri-mo", "admin.html", "document.getElementById('ov-viec').open = true; document.getElementById('ov-lichsu').open = true"],
  ["quan-tri-lop", "admin.html", "showTab('classes')"],
  ["quan-tri-bo", "admin.html", "showTab('sets')"],
  ["quan-tri-kho", "admin.html", "showTab('bank')"],
  ["quan-tri-tien-do", "admin.html", "showTab('progress')"],
  ["quan-tri-mot-em", "admin.html", "loadProgressData().then(() => openStudentProgress('s1'))"],
  ["quan-tri-mo-bo-cua-em", "admin.html", "loadProgressData().then(() => openStudentProgress('s1')).then(() => new Promise(r => setTimeout(r, 800))).then(() => { const b = document.querySelector('#dt-body details[data-key^=\"s:\"]'); b.parentElement.closest('details').open = true; b.querySelector('summary .s-name').click(); b.scrollIntoView({ block: 'center' }); })"],
  ["quan-tri-cai-dat", "admin.html", "showTab('settings')"],
  // L7: đã đổi khoảng ôn + trọng số mà chưa lưu → dòng nhắc dịu cạnh nút Lưu
  ["quan-tri-cai-dat-canh-bao", "admin.html", "showTab('settings'); loadSrsConfig().then(() => { for (const [id, v] of [['cfg-intervals','2,4,8,16,32'],['cfg-stagew','50'],['cfg-accw','50']]) { const o = document.getElementById(id); o.value = v; o.dispatchEvent(new Event('input', { bubbles: true })); } document.getElementById('cfg-canh-bao').scrollIntoView({ block: 'center' }); })"],
  // GIAO DIỆN U2 (10/12): lớp đông 40 em tên dài + bộ 200 từ (dữ liệu thêm ở GIA khi tên có "-dong"),
  // và bản in báo cáo (tên có "-in": chụp ở chế độ in).
  ["quan-tri-dong-lop", "admin.html", "showTab('classes')"],
  ["quan-tri-dong-tien-do", "admin.html", "loadProgressData().then(() => openClassProgress('c1'))"],
  ["quan-tri-dong-mot-em", "admin.html", "loadProgressData().then(() => openStudentProgress('s1'))"],
  ["quan-tri-dong-tong-quan", "admin.html", null],
  // RÀ SOÁT 20/12 U2: các màn thầy dùng hằng ngày còn thiếu ảnh
  ["quan-tri-bang-lenh", "admin.html", "moBangLenh('trang')"],
  ["quan-tri-chuong", "admin.html", "openBell(); new Promise(r => setTimeout(r, 1500))"],
  ["quan-tri-gan-nhanh", "admin.html", "showTab('sets'); new Promise(r => setTimeout(r, 800)).then(() => quickAssign('set1'))"],
  ["quan-tri-chi-tiet-bo", "admin.html", "openSetDetail('set1')"],
  // Người dùng thử 24/12: dòng bộ có nút "Giao" (thư mục đã mở) · hộp hỏi lại khi giao bộ còn thiếu · từ chuông tới nút Duyệt
  ["quan-tri-bo-mo", "admin.html", "showTab('sets'); new Promise(r => setTimeout(r, 800)).then(() => document.querySelectorAll('#sets-groups details').forEach(d => { d.open = true; }))"],
  ["quan-tri-hoi-giao", "admin.html", "vanDeKhiGiao = async () => ['Bộ còn 2 từ chưa có nghĩa: Adapt, deplete.', 'Bộ còn 5 từ chưa có câu hỏi: adapt, deplete, habitat, erosion, glacier.']; showTab('sets'); new Promise(r => setTimeout(r, 800)).then(() => quickAssign('set1')).then(() => { document.getElementById('qa-class').value = 'c1'; qaAdd('set1'); })"],
  ["quan-tri-toi-duyet", "admin.html", "openStudentProgress('s1', 'pending')"],
  ["quan-tri-bao-cao-tuan", "admin.html", "weeklyReport()"],
  ["quan-tri-hop-xac-nhan", "admin.html", "confirmBox({ title: 'Xoá học sinh này?', message: 'Em <b>Nguyễn Thị Thuỳ Trang</b> sẽ mất toàn bộ tiến độ.', note: 'Không khôi phục được.', danger: true, okText: 'Xoá' }); 0"],
  // ĐỀ XUẤT GỘP 20/12 S2: hộp xoá (A8), menu ••• (A16 + B13), đổi lớp (A10), danh sách hôm nay (A9), ngày hạn bằng chữ (A17)
  ["quan-tri-xoa-hs", "admin.html", "showTab('classes'); new Promise(r => setTimeout(r, 800)).then(() => { delStudent('s1'); })"],
  ["quan-tri-menu-hs", "admin.html", "showTab('classes'); new Promise(r => setTimeout(r, 800)).then(() => document.querySelector(\"#cls-cards tr[data-stu] button[aria-label='Việc khác']\").click())"],
  ["quan-tri-sua-hs", "admin.html", "showTab('classes'); new Promise(r => setTimeout(r, 800)).then(() => { editStudent('s1'); const o = document.getElementById('es-class'); o.value = ''; o.dispatchEvent(new Event('change')); })"],
  ["quan-tri-ds-hoc-hom-nay", "admin.html", "moDsHocSinh('chua-hoc-hom-nay')"],
  ["quan-tri-chi-tiet-bo-han", "admin.html", "openSetDetail('set1').then(() => { const o = document.getElementById('sd-asg-deadline'); o.value = '2026-12-22'; o.dispatchEvent(new Event('input', { bubbles: true })); o.scrollIntoView({ block: 'center' }); })"],
  // VÒNG 2 23/12 K2: dán có dòng lỗi (Xem trước), đổi chữ trong câu, thẻ "Chưa xếp lớp"
  ["quan-tri-nhap-loi", "admin.html", "openSetDetail('set2').then(() => { const o = document.getElementById('bulk-input'); o.closest('details').open = true; o.value = 'STT\\tTừ\\tTừ loại\\tNghĩa\\n1\\tglacier\\tnoun\\tsông băng\\n2\\terosion\\tnoun\\n3\\tglacier\\tnoun\\tsông băng\\n4\\tthaw\\tverb\\ttan băng'; previewBulkImport(); o.scrollIntoView({ block: 'start' }); })"],
  ["quan-tri-doi-chu", "admin.html", "openSetDetail('set1').then(() => new Promise(r => setTimeout(r, 500))).then(() => { doiChuTrongCau('w1', 'sustainable', 'sustainability'); })"],
  ["quan-tri-chua-xep-lop", "admin.html", "ovCache.lop.push({ id: null, name: 'Chưa xếp lớp', si: 40, hoc: 12, pct: 74, od: 35 }); veBangTin(); document.getElementById('ov-lop').scrollIntoView()"],
  // VÒNG 2b 23/12 G: chuyển cả lớp 40 em · hộp Xóa lớp · số em đang học từ · đổi tên thư mục · xếp lại danh sách · băng bản mới
  ["quan-tri-g-menu-lop", "admin.html", "showTab('classes'); new Promise(r => setTimeout(r, 800)).then(() => document.querySelector('#cls-cards .lop-nut .nut-menu').click())"],
  ["quan-tri-g-chuyen-lop", "admin.html", "showTab('classes'); new Promise(r => setTimeout(r, 800)).then(() => { classes.push({ id: 'c9', name: 'Lớp 9A1' }); for (let i = 3; i <= 40; i++) students.push({ id: 's' + i, display_name: ['Lê Minh Dũng','Phạm Hoàng Phương Thảo Nguyên','Đỗ Gia Hân'][i % 3] + ' ' + i, username: 'hs' + i, class_id: 'c1', is_active: i !== 5 }); chuyenLop('c1'); })"],
  ["quan-tri-g-xoa-lop", "admin.html", "showTab('classes'); new Promise(r => setTimeout(r, 800)).then(() => { classes.push({ id: 'c9', name: 'Lớp 9A1' }); for (let i = 3; i <= 40; i++) students.push({ id: 's' + i, display_name: ['Lê Minh Dũng','Phạm Hoàng Phương Thảo Nguyên','Đỗ Gia Hân'][i % 3] + ' ' + i, username: 'hs' + i, class_id: 'c1', is_active: i !== 5 }); delClass('c1'); })"],
  ["quan-tri-g-xoa-tu", "admin.html", "openSetDetail('set1').then(() => new Promise(r => setTimeout(r, 500))).then(() => { delWord(curWords[0].id); })"],
  ["quan-tri-g-thu-muc", "admin.html", "showTab('classes'); new Promise(r => setTimeout(r, 800)).then(() => { classes.push({ id: 'c9', name: 'Lớp 9A1' }); for (let i = 3; i <= 40; i++) students.push({ id: 's' + i, display_name: ['Lê Minh Dũng','Phạm Hoàng Phương Thảo Nguyên','Đỗ Gia Hân'][i % 3] + ' ' + i, username: 'hs' + i, class_id: 'c1', is_active: i !== 5 }); fetchAllStrict = async () => [{ id: 'g8', name: 'Lớp 8A1' }, { id: 'g9', name: '8A1 - ôn hè' }]; hoiDoiTenThuMuc('c1', 'Lớp 8A1', 'Lớp 9A2'); })"],
  ["quan-tri-g-xep-menu", "admin.html", "openSetDetail('set1').then(() => new Promise(r => setTimeout(r, 500))).then(() => { const n = document.querySelector('[aria-label=\"Công cụ cho danh sách từ\"]'); n.scrollIntoView({ block: 'center' }); n.click(); })"],
  ["quan-tri-g-xep-lai", "admin.html", "openSetDetail('set1').then(() => new Promise(r => setTimeout(r, 500))).then(() => popXepLai())"],
  ["quan-tri-g-xep-lech", "admin.html", "openSetDetail('set1').then(() => new Promise(r => setTimeout(r, 500))).then(() => { popXepLai(); document.getElementById('xl-dan').value = 'habitat\\npollution\\nglacier'; luuXepLai(); })"],
  ["quan-tri-g-ban-moi", "admin.html", "(() => { const t = new EventTarget(); t.controller = {}; t.getRegistration = () => Promise.resolve(null); theoDoiBanMoi(t, () => {}); t.dispatchEvent(new Event('controllerchange')); })()"],
  ["quan-tri-g-so-quen", "admin.html", "showTab('settings'); loadSrsConfig().then(() => { const o = document.getElementById('cfg-lapseth'); o.closest('.cfg-item').classList.add('show-help'); o.scrollIntoView({ block: 'center' }); })"],
  ["quan-tri-in", "admin.html", "loadProgressData().then(() => dungBaoCao(pgStudents.slice(0, 2), 7)).then(() => document.body.classList.add('dang-in'))"]
];
const CHI = (process.env.CHI || "").split(",").filter(Boolean);
const MAN_CHUP = CHI.length ? MAN.filter(([t]) => CHI.some(c => t.startsWith(c))) : MAN;
// t768 (máy tính bảng dọc, rà soát 20/12) chỉ chụp khi gọi tên: MAY=t768
const MAY = [["m360", 360, 780, true], ["m390", 390, 844, true], ["t768", 768, 1024, true], ["n844", 844, 390, true], ["d1366", 1366, 860, false]]
  .filter(([m]) => process.env.MAY ? process.env.MAY.split(",").includes(m) : m !== "t768");   // MAY=m360,m390: bỏ máy tính cho nhanh
// m360 chỉ cho các màn quản trị (Phase 6); học sinh đã có m390.
const CO_M360 = ten => ten.startsWith("quan-tri") || process.env.M360 === "1";   // M360=1: chụp cả màn học sinh ở 360px (đợt 2)
const CHE_DO = [["sang", "light"], ["toi", "dark"]];

// Chạy TRONG trình duyệt trước mọi script của trang.
const GIA = (theme, ten = "") => `(() => {
const LECH_VN = 7 * 3600e3;
const ds = n => new Date(Date.now() + LECH_VN + n * 864e5).toISOString().slice(0, 10);
const iso = n => new Date(Date.now() + n * 864e5).toISOString();
const TU = [
  ["sustainable","adj","bền vững"],["pollution","noun","sự ô nhiễm"],["habitat","noun","môi trường sống"],
  ["emission","noun","khí thải"],["conserve","verb","bảo tồn"],["drought","noun","hạn hán"],
  ["renewable","adj","có thể tái tạo"],["deforestation","noun","nạn phá rừng"]];
const DB = {
  classes: [{ id: "c1", name: "Lớp 8A1", sort_order: 0, level: "5.5" }],
  students: [
    { id: "s1", display_name: "Nguyễn Thị Thuỳ Trang", username: "trang01", class_id: "c1", is_active: true, level: "5.5", sort_order: 0 },
    { id: "s2", display_name: "Trần Bảo Ngọc", username: "ngoc02", class_id: "c1", is_active: true, level: null, sort_order: 1 }],
  vocab_set_groups: [{ id: "g1", name: "IELTS", sort_order: 0 }, { id: "g2", name: "PISA", sort_order: 1 }],
  vocab_sets: [
    { id: "set1", title: "CP.FT130 - AUG W1 — Từ vựng chủ đề môi trường và biến đổi khí hậu", group_id: "g1", is_published: true, sort_order: 0, description: "Từ vựng chủ đề môi trường" },
    { id: "set2", title: "Unit 4 — Technology", group_id: "g1", is_published: true, sort_order: 1, description: "Công nghệ & đổi mới" },
    { id: "set3", title: "PISA Reading 1", group_id: "g2", is_published: true, sort_order: 2, description: "" },
    { id: "set4", title: "Unit12-ReadingPassage-Sustainability-AdvancedVocabularyList-Part2 (bộ chưa có từ nào)", group_id: "g2", is_published: true, sort_order: 3, description: "" },
    { id: "set5", title: "Bộ 80 từ", group_id: "g2", is_published: true, sort_order: 4, description: "" }],
  vocab_words: [], word_senses: [], word_synonyms: [], questions: [], srs_states: [],
  question_attempts: [], flashcard_marks: [], study_sessions: [], app_config: [],
  vocab_set_assignments: [
    { id: "a1", set_id: "set1", class_id: "c1", student_id: null, deadline: ds(-3), deadline_done: false },
    { id: "a2", set_id: "set2", class_id: "c1", student_id: null, deadline: ds(2), deadline_done: false }],
  admin_settings: [{ id: 1, password_hash: "x" }]
};
if (${JSON.stringify(ten)}.includes("-dong")) {
  for (let i = 3; i <= 40; i++) DB.students.push({ id: "s" + i, display_name: i % 7 ? "Nguyễn Hoàng Bảo " + i : "Tôn Nữ Hoàng Phương Thảo Nguyên Khánh " + i,
    username: "hs" + i, class_id: "c1", is_active: true, level: "5.5", sort_order: i });
  DB.vocab_sets.push({ id: "set4", title: "Bộ 200 từ — Academic Word List đầy đủ cho lớp luyện thi", group_id: "g1", is_published: true, sort_order: 3, description: "" });
  DB.vocab_set_assignments.push({ id: "a4", set_id: "set4", class_id: "c1", student_id: null, deadline: ds(-1), deadline_done: false });
}
let n = 0;
(${JSON.stringify(ten)}.includes("-dong") ? ["set1","set2","set3","set4"] : ["set1","set2","set3"]).forEach(sid => (sid === "set4" ? Array.from({ length: 200 }, (_, i) => [TU[i % 8][0] + (i >= 8 ? i : ""), TU[i % 8][1], TU[i % 8][2]]) : TU).forEach(([t, p, d]) => {
  const id = "w" + (++n);
  DB.vocab_words.push({ id, term: t, phonetic: "/" + t + "/", set_id: sid, created_at: iso(-30) });
  DB.word_senses.push({ id: "d" + n, word_id: id, part_of_speech: p, definition: d, example_sentence: "The " + t + " matters.", sort_order: 0 });
  DB.questions.push({ id: "q" + n, word_id: id, kind: "cloze_mc", is_active: true, content: { sentence: "We talk about " + t + " today.", answer: t } });
}));
for (let k = 0; k < 80; k++) { const [t, p, d] = TU[k % TU.length], id = "w" + (++n);
  DB.vocab_words.push({ id, term: t + (k >= TU.length ? k : ""), phonetic: "", set_id: "set5", created_at: iso(-30) });
  DB.word_senses.push({ id: "d" + n, word_id: id, part_of_speech: p, definition: d, example_sentence: "", sort_order: 0 }); }
DB.vocab_words.slice(0, 14).forEach((w, i) => DB.srs_states.push({ id: "r" + i, student_id: "s1", word_id: w.id,
  stage: (i % 5) + 1, correct_days: (i % 5) + 1, lapses: i % 3 ? 0 : 1, is_retired: i === 13, self_retired: false,
  next_review_date: ds((i % 4) - 2), last_result_date: ds(-(i % 3) - 1), is_priority: i === 2 }));
if (${JSON.stringify(ten)}.includes("-dong")) DB.students.slice(2).forEach((st, j) => DB.vocab_words.slice(0, 20).forEach((w, i) =>
  DB.srs_states.push({ id: "rd" + j + "_" + i, student_id: st.id, word_id: w.id, stage: (i + j) % 5 + 1, correct_days: 1, lapses: 0,
    is_retired: false, self_retired: false, next_review_date: ds(((i + j) % 6) - 3), last_result_date: ds(-(j % 9)), is_priority: false })));
for (let d = 0; d < 30; d++) if (d % 4) for (let k = 0; k < 4; k++)
  DB.question_attempts.push({ id: d * 10 + k, student_id: d % 5 ? "s1" : "s2", session_id: "x", word_id: DB.vocab_words[k].id,
    question_id: null, exercise_kind: "cloze_mc", result: k === 3 ? "wrong" : "correct", is_first_of_day: k === 0, answered_at: iso(-d) });
// hụt hôm kia-1 (ds(-3)) → ngày đóng băng (đề xuất 17): chuỗi vẫn 5, khối Hôm nay có câu 🧊
for (const d of [1, 2, 4, 5, 6]) DB.study_sessions.push({ id: "ss" + d, student_id: "s1", kind: "flow", session_date: ds(-d), started_at: iso(-d) });

const CANH_L = ${JSON.stringify(ten)};
if (CANH_L === "l-thieu-tu") { DB.srs_states.forEach(r => { r.next_review_date = ds(3); r.last_result_date = ds(-2); });
  DB.question_attempts = DB.question_attempts.filter(a => a.answered_at < iso(-1)); DB.study_sessions = DB.study_sessions.filter(s => s.session_date !== ds(-1)); }
if (CANH_L === "l-chuoi-moi") { DB.question_attempts = DB.question_attempts.filter(a => a.answered_at < iso(-2.9)); DB.study_sessions = [3, 4, 5, 6].map(d => ({ id: "ss" + d, student_id: "s1", kind: "flow", session_date: ds(-d) }));
  for (let i = 14; i < 24; i++) DB.srs_states.push({ id: "rl" + i, student_id: "s1", word_id: DB.vocab_words[i].id, stage: 2, correct_days: 2, lapses: 0, is_retired: false, self_retired: false, next_review_date: ds(2), last_result_date: ds(-3) }); }
if (CANH_L === "l-lop-cu") { DB.vocab_set_assignments[0].class_id = "c-cu"; DB.vocab_sets[0].is_published = false; }
if (CANH_L.endsWith("l-vao-lop")) { DB.students.forEach(s => { s.created_at = iso(0); }); DB.srs_states = DB.srs_states.slice(0, 3); }

const cot = (c, k) => new RegExp("(^|[,\\\\s(])" + k + "\\\\(").test(c);
function noi(t, r, c) {
  const o = { ...r }, tim = (b, id) => DB[b].find(x => x.id === id) || null;
  if (t === "vocab_sets" && cot(c, "vocab_set_groups")) o.vocab_set_groups = tim("vocab_set_groups", o.group_id);
  if (t === "vocab_set_assignments" && cot(c, "vocab_sets")) {
    const s = tim("vocab_sets", o.set_id); o.vocab_sets = s && { ...s, vocab_set_groups: tim("vocab_set_groups", s.group_id) }; }
  if (t === "vocab_words") {
    if (cot(c, "word_senses")) o.word_senses = DB.word_senses.filter(d => d.word_id === o.id)
      .map(d => ({ ...d, word_synonyms: DB.word_synonyms.filter(y => y.sense_id === d.id) }));
    if (cot(c, "questions")) o.questions = DB.questions.filter(q => q.word_id === o.id);
    if (cot(c, "vocab_sets")) o.vocab_sets = tim("vocab_sets", o.set_id);
  }
  if (o.word_id && cot(c, "vocab_words")) {
    const w = tim("vocab_words", o.word_id);
    o.vocab_words = w && noi("vocab_words", w, c.slice(c.indexOf("vocab_words(")));
  }
  return o;
}
function tu(t) {
  let rows = (DB[t] || []).slice(), sap = [], c = "*", one = 0, opts = {}, ghi = null;
  const loc = f => { rows = rows.filter(f); return q; };
  const so = (op, a, b) => a == null ? false : op === "eq" ? String(a) === String(b) : op === "neq" ? String(a) !== String(b)
    : op === "lt" ? a < b : op === "lte" ? a <= b : op === "gt" ? a > b : a >= b;
  const q = {
    select(x, o) { c = x || "*"; opts = o || {}; return q; },
    eq: (k, v) => loc(r => so("eq", r[k], v)), neq: (k, v) => loc(r => so("neq", r[k], v)),
    gt: (k, v) => loc(r => so("gt", r[k], v)), gte: (k, v) => loc(r => so("gte", r[k], v)),
    lt: (k, v) => loc(r => so("lt", r[k], v)), lte: (k, v) => loc(r => so("lte", r[k], v)),
    in: (k, a) => { const s = new Set((a || []).map(String)); return loc(r => s.has(String(r[k]))); },
    is: (k, v) => loc(r => v === null ? r[k] == null : r[k] === v),
    not: (k, op, v) => op === "is" && v === null ? loc(r => r[k] != null) : q,
    or(e) {
      const dk = String(e).split(",").map(s => s.trim().match(/^(\\w+)\\.(eq|neq|lte|gte|lt|gt|is)\\.(.*)$/)).filter(Boolean);
      return dk.length ? loc(r => dk.some(([, k, op, v]) => op === "is" ? r[k] == null : so(op, r[k], v))) : q;
    },
    filter: () => q, match: () => q, contains: () => q, ilike: () => q, like: () => q, textSearch: () => q,
    order(k, o) { const g = o && o.ascending === false ? -1 : 1;
      sap.push((a, b) => a[k] === b[k] ? 0 : a[k] == null ? 1 : b[k] == null ? -1 : (a[k] < b[k] ? -g : g));
      rows.sort((a, b) => sap.reduce((d, f) => d || f(a, b), 0)); return q; },   // khoá gọi trước thắng, như kho thật
    limit: k => { rows = rows.slice(0, k); return q; },
    range: (a, b) => { rows = rows.slice(a, b + 1); return q; },
    single: () => { one = 1; return q; }, maybeSingle: () => { one = 2; return q; },
    // ghi: không lưu gì, chỉ trả lại dòng như kho thật trả về
    insert: v => { ghi = [].concat(v); return q; }, upsert: v => { ghi = [].concat(v); return q; },
    update: v => { ghi = rows.map(r => ({ ...r, ...v })); return q; }, delete: () => { ghi = rows; return q; },
    then(res, rej) {
      const ra = (ghi || rows).map(r => noi(t, r, c));
      const data = opts.head ? null : one ? (ra[0] || null) : ra;
      return Promise.resolve({ data, count: ra.length, error: null }).then(res, rej);
    }
  };
  return q;
}
// Dựng một phiên làm bài giả rồi vẽ câu đầu bằng hàm thật. renderQuestion bị
// chặn sau lần vẽ đầu để ảnh chụp giữ đúng trạng thái vừa trả lời (đúng chuyển
// câu sau 0,7s, sai sau 5s).
window.phienGia = async loai => {
  await openSet("set1");
  const w = curBundle.words, tu = t => w.find(x => x.term === t);
  const h = tu("habitat");
  const item = {
    chon: { kind: "meaning_mc", word_id: h.id, term: "habitat", prompt: "habitat (noun)", question_id: null,
            options: ["môi trường sống", "hạn hán", "khí thải", "sự ô nhiễm"], correct: 0 },
    go: { kind: "cloze_type", word_id: h.id, term: "habitat", question_id: null, answer: "habitat",
          prompt: "Pandas are losing their natural ______ because of farming.", hint: 7, first: "h" },
    nghe: { kind: "listen_type", word_id: h.id, term: "habitat", answer: "habitat", say: "habitat",
            meaning: "môi trường sống", phonetic: "/habitat/", hint: 7, first: "h" },
    noi: { kind: "matching_meaning", group: ["habitat", "drought", "emission", "conserve"].map((t, i) => {
            const x = tu(t); return { word_id: x.id, sense_id: x.word_senses[0].id, term: t, right: x.word_senses[0].definition }; }) }
  }[loai];
  // nghĩa phương án / thẻ xem đủ gắn vào câu như lúc web dựng buổi thật
  await ganGiaiNghia([item], w);
  const mode = { chon: "meaning_mc", go: "cloze_type", nghe: "listen_type", noi: "matching_meaning" }[loai];
  curSession = { id: "ss-anh", question_order: Array(12).fill(item), current_index: 3, mode, kind: "exercise", round_no: 1 };
  switchView("session");
  renderQuestion();
  const goc = renderQuestion; renderQuestion = () => {}; window._renderQuestionGoc = goc;
  return item;
};
// mạng lỗi: mọi truy vấn kho trả lỗi "Failed to fetch" như lúc mất sóng
window.LOI_MANG = () => { const q = new Proxy({}, { get: (_, k) => k === "then"
  ? r => Promise.resolve({ data: null, error: { message: "TypeError: Failed to fetch" } }).then(r) : () => q });
  sb.from = () => q; sb.rpc = () => q; };
window.APP_CONFIG = { SUPABASE_URL: "https://x.supabase.co", SUPABASE_ANON_KEY: "x" };
// Hàm tóm tắt trả "chưa có hàm" = đường lui (đọc bảng trực tiếp); hàm GHI thì phải có (T4 23/12), như kiem-thu-mobile.js
window.supabase = { createClient: () => ({ from: tu,
  rpc: (ten, a) => Promise.resolve(ten === "ghi_luot_tra_loi_v15"
    ? { data: { first_of_day: true, o_xong: true, phien_xong: !!a.p_done, current_index: a.p_next_index, status: "in_progress", con_thieu: [], v: 15 }, error: null }
    : ten === "lay_hoac_tao_phien_v16" ? { data: { id: "ss-v16", kind: a.p_kind, mode: a.p_mode, set_id: a.p_set, round_no: a.p_round,
        question_order: a.p_cau, current_index: 0, state: a.p_state, status: "in_progress" }, error: null }
    : ten === "cap_nhat_tien_do_phien_v16" ? { data: { current_index: a.p_index, state: a.p_state, status: a.p_status || "in_progress" }, error: null }
    : { data: null, error: { code: "PGRST202", message: "Could not find the function" } }),
  auth: { getSession: async () => ({ data: { session: null } }) } }) };
// trang đăng nhập giáo viên có phiên quản trị là tự chuyển sang admin.html
if (!location.pathname.endsWith("admin-login.html")) localStorage.setItem("vocab_admin", "1");
else localStorage.removeItem("vocab_admin");
localStorage.setItem("vocab_guide_seen_s1", "1");
localStorage.setItem("vocab_theme", ${JSON.stringify(theme)});
if (!location.pathname.endsWith("dang-nhap.html"))
  localStorage.setItem("vocab_student", JSON.stringify({ id: "s1", display_name: "Nguyễn Thị Thuỳ Trang", class_id: "c1" }));
})();`;

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
               ".png": "image/png", ".webmanifest": "application/json" };

(async () => {
  const server = http.createServer((req, res) => {
    const p = path.join(APP, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, ""));
    // js/config.js chứa khoá thật, không có trên GitHub — trả file rỗng (y như kiem-thu-mobile.js)
    if (p === path.join(APP, "js", "config.js")) {
      res.writeHead(200, { "Content-Type": "text/javascript" }); return res.end("");
    }
    if (!p.startsWith(APP) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" });
    fs.createReadStream(p).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  const goc = "http://127.0.0.1:" + server.address().port + "/";
  const exe = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
  const browser = await chromium.launch(fs.existsSync(exe) ? { executablePath: exe } : {});
  require("./phong/phong.js")(browser);
  fs.mkdirSync(OUT, { recursive: true });
  let loi = 0, nAnh = 0;
  for (const [may, w, h, dt] of MAY) for (const [cd, theme] of CHE_DO) for (const [ten, trang, js] of MAN_CHUP) {
    if (may === "m360" && !CO_M360(ten)) continue;
    if (may === "n844" && !ten.startsWith("doan-tu")) continue;   // máy xoay ngang: chỉ trò đoán từ
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1,
      isMobile: dt, hasTouch: dt, colorScheme: theme });
    await ctx.addInitScript(GIA(theme, ten));
    // thư viện Supabase thật trên CDN: chặn, đã có bản giả ở trên
    await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
    const p = await ctx.newPage();
    const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(goc + trang, { waitUntil: "load" }).catch(e => errs.push(String(e)));
    await p.waitForTimeout(1200);
    if (js) { await p.evaluate(js).catch(e => errs.push(String(e))); await p.waitForTimeout(1200); }
    // switchTab đặt focus vào h1 (tabIndex -1) của tab mới. Người thật luôn bấm/chạm trước nên h1
    // không :focus-visible; máy chụp gọi thẳng hàm, chưa bấm gì → Chrome coi là focus bàn phím và
    // vẽ tooltip data-tip của h1 ("Bấm đúp để đổi tên bộ") đè góc trái ảnh. Bỏ focus ấy (S4 21/12).
    if (await p.evaluate(() => { const e = document.activeElement; return !!(e && e.matches("h1[tabindex='-1'], h2[tabindex='-1']") && (e.blur(), 1)); }))
      await p.waitForTimeout(400);   // chờ tooltip mờ hẳn, không chụp dính bóng mờ
    // Quản trị trên điện thoại: đo tràn ngang + nút thấp < 24px (Phase 6) — in ra để sửa tay
    if (dt && ten.startsWith("quan-tri") && cd === "sang") {
      const d = await p.evaluate(W => {
        const ten = e => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
        const thay = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
          return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && !e.closest("[hidden],.hidden,details:not([open]) > :not(summary)"); };
        const tran = [...document.querySelectorAll("body *")].filter(e => thay(e) && e.getBoundingClientRect().right > W + 1 && !e.closest(".nav-sub, .tip, [data-tip]::after"))
          .filter(e => { let a = e.parentElement; while (a && a !== document.body) { const o = getComputedStyle(a).overflowX; if (o === "auto" || o === "scroll" || o === "hidden") return false; a = a.parentElement; } return true; })
          .slice(0, 6).map(e => ten(e) + " r=" + Math.round(e.getBoundingClientRect().right));
        const thap = [...document.querySelectorAll("button, input:not([type=checkbox]):not([type=radio]), select, summary, .btn-icon")].filter(e => thay(e) && e.getBoundingClientRect().height < 24)
          .slice(0, 6).map(e => ten(e) + " h=" + Math.round(e.getBoundingClientRect().height));
        return { ngang: document.documentElement.scrollWidth - W, tran, thap };
      }, w).catch(e => ({ loi: String(e) }));
      if (d.loi || d.ngang > 0 || d.tran.length || d.thap.length) console.log("  ⚠", may, ten, JSON.stringify(d));
    }
    // DO=1 (U1 10/12): dò màn học sinh — nút chạm < 44px, tràn ngang, chữ bị cắt, tương phản
    // chữ < 4.5:1 (màu quy về rgb bằng canvas nên đọc được cả color-mix/oklab). Công cụ dò để sửa tay.
    if (process.env.DO === "1" && (!ten.startsWith("quan-tri") || process.env.DO_QT === "1")) {   // DO_QT=1: dò cả màn quản trị (U2 20/12)
      const d = await p.evaluate(([W, dt]) => {
        const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const rgba = s => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
        const lum = ([r, g, b]) => { const f = c => (c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const tron = (t, n) => { const a = t[3] / 255; return [0, 1, 2].map(i => t[i] * a + n[i] * (1 - a)); };
        const nen = e => { const lop = []; for (let a = e; a; a = a.parentElement) { const c = rgba(getComputedStyle(a).backgroundColor); if (c[3]) { lop.push(c); if (c[3] === 255) break; } }
          let n = rgba(getComputedStyle(document.body).backgroundColor); for (const c of lop.reverse()) n = tron(c, n); return n; };
        const ten = e => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
        const thay = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
          return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.opacity !== "0" && !e.closest("[hidden],.hidden,details:not([open]) > :not(summary)"); };
        const ra = { ngang: document.documentElement.scrollWidth - W, thap: [], cat: [], mo: [] };
        if (dt) for (const e of document.querySelectorAll("button, a[href], summary, select, input:not([type=hidden]), [role=button], label.chip")) {
          if (!thay(e) || e.disabled) continue; const r = e.getBoundingClientRect();
          if (r.height < 44 || r.width < 44) ra.thap.push(ten(e) + " " + Math.round(r.width) + "×" + Math.round(r.height) + " «" + (e.textContent || e.value || "").trim().slice(0, 14) + "»");
        }
        for (const e of document.querySelectorAll("body *")) {
          if (!thay(e) || e.closest(".sr-only") || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
          const cs = getComputedStyle(e);
          if ((cs.overflow + cs.overflowX).includes("hidden") && e.scrollWidth > e.clientWidth + 1 && cs.textOverflow !== "ellipsis") ra.cat.push(ten(e) + " «" + e.textContent.trim().slice(0, 20) + "»");
          const c = rgba(cs.color); if (!c[3]) continue;
          const n = nen(e), ch = tron(c, n), L1 = lum(ch), L2 = lum(n), tl = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
          const lon = parseFloat(cs.fontSize) >= 24 || parseFloat(cs.fontSize) >= 18.6 && +cs.fontWeight >= 700;
          if (tl < (lon ? 3 : 4.5)) ra.mo.push(ten(e) + " " + tl.toFixed(2) + " «" + e.textContent.trim().slice(0, 18) + "»");
        }
        for (const k of ["thap", "cat", "mo"]) ra[k] = [...new Set(ra[k])].slice(0, 12);
        return ra;
      }, [w, dt]).catch(e => ({ loi: String(e) }));
      if (d.loi || d.ngang > 0 || d.thap.length || d.cat.length || d.mo.length) console.log("  ⚠", may, cd, ten, JSON.stringify(d));
    }
    // CO_CHU=1: in mọi chữ quản trị nhỏ hơn mốc 22/11 (nhãn ≥13px, bảng/danh sách ≥14px)
    // — công cụ dò để sửa tay; phép thử thật nằm ở kiem-thu-mobile.js.
    if (process.env.CO_CHU === "1" && ten.startsWith("quan-tri") && cd === "sang") {
      const nho = await p.evaluate(() => {
        const out = new Set();
        for (const el of document.querySelectorAll("body *")) {
          if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
          const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
          if (!r.width || !r.height || cs.visibility === "hidden" || el.closest(".hidden,[hidden],details:not([open]) > :not(summary)")) continue;
          const fs = parseFloat(cs.fontSize), bang = el.matches("td, th, .ac-main, .rowlink");
          if (fs < (bang ? 14 : 13)) out.add(`${el.tagName.toLowerCase()}.${[...el.classList].join(".")} ${fs}px "${el.textContent.trim().slice(0, 24)}"`);
        }
        return [...out].slice(0, 40);
      });
      if (nho.length) console.log("  chữ nhỏ", may, ten, "\n    " + nho.join("\n    "));
    }
    if (ten.includes("-in")) await p.emulateMedia({ media: "print" });
    const file = `${may}-${cd}-${ten}.png`; nAnh++;
    await p.screenshot({ path: path.join(OUT, file), fullPage: true });
    if (errs.length) { loi++; console.log("  ✗", file, errs.slice(0, 2).join(" | ")); }
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(`Đã chụp ${nAnh} ảnh vào ${OUT}` + (loi ? ` · ${loi} màn có lỗi JS` : ""));
})();
