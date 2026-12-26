// ĐỢT 3 SAU RÀ SOÁT 25/12 — trang thầy: chữ, nút, biểu tượng (kế hoạch docs/superpowers/plans/2026-12-26-dot-3-chu-nut.md, Session T).
// Chromium thật trên web giả CÓ NHỚ. kiem-thu-mobile.js gọi khối này; chạy riêng: node kiem-thu/kiem-thu-d3-t.js ["A39|B18"]
const { gomPhep, chayRieng, cho } = require("./kiem-thu-d1-e.js"), { moWebGia } = require("./mo-web-gia.js");

module.exports = async function ({ browser, APP, ghi, loc = null }) {
  const moThay = async ({ rong = 1366, cao = 768, kho = 27, sua = null, mat = false, hash = "" } = {}) => {
    const W = await moWebGia({ thuMuc: APP, kho }), loiJs = [], mang = { mat, ms: 0 };
    if (sua) sua(W.DB);
    const ctx = await browser.newContext({ viewport: { width: rong, height: cao }, isMobile: rong < 700, hasTouch: rong < 700 }), p = await ctx.newPage();
    p.setDefaultTimeout(8000); p.on("pageerror", e => loiJs.push(e.message));
    await p.route("**/__kho", async r => { if (mang.mat) return r.abort(); if (mang.ms) await cho(mang.ms); return r.continue().catch(() => {}); });
    await p.goto(W.goc + "admin.html?vai=thay" + hash, { waitUntil: "load" });
    if (!mat) await p.waitForFunction(() => _notiDu, null, { timeout: 15000 });
    return { p, W, DB: W.DB, mang, loiJs, dong: async () => { await ctx.close(); await W.dong(); } };
  };
  const { em: thay, chay } = gomPhep({ moEm: moThay, ghi, loc });
  const chu = (p, sel) => p.locator(sel).first().innerText().then(t => t.replace(/\s+/g, " ").trim());

  // ---------- T1 · chuông, Việc cần làm, băng mất mạng ----------
  thay("D3 A39: 'Hiện lại' giữ hộp các mục đã ẩn mở; không có gì ẩn thì không có dòng '(0)'; mở chuông lần hai đứng ở đầu danh sách", {}, async ({ p }, L) => {
    await p.click("#bell-btn"); if (await p.locator("#bell-an").isVisible()) L.push("chưa ẩn gì mà vẫn hiện: " + await chu(p, "#bell-an"));
    await p.evaluate(() => { document.getElementById("bell-panel").scrollTop = 9999; }); await p.click("#bell-btn"); await p.click("#bell-btn"); await cho(400);
    const y = await p.evaluate(() => document.getElementById("bell-panel").scrollTop); if (y) L.push("mở lần hai đứng ở " + y);
    await p.evaluate(() => { notiDismiss(0); notiDismiss(0); showDismissedNotis(); }); const nut = p.locator("#modal-root button", { hasText: "Hiện lại" });
    if (await nut.count() !== 2) L.push("dựng sai cảnh: " + await nut.count()); await nut.first().click();
    if (await nut.count() !== 1) L.push("hiện lại một mục: hộp còn " + await nut.count() + " mục (0 = hộp tự đóng)"); else await nut.first().click();
    if (/\(0\)/.test(await p.locator("#modal-root").textContent())) L.push("tiêu đề hộp ghi (0)");
  });
  thay("D3 B18: kho thiếu file → chuông và Việc cần làm không có chữ SQL / Supabase; Cài đặt có dòng chữ thường nhắn người hỗ trợ", { kho: 26 }, async ({ p }, L) => {
    await p.click("#bell-btn"); await cho(300);
    for (const o of ["#bell-body", "#action-center"]) { const t = await p.locator(o).textContent(); if (/SQL|Supabase|kho dữ liệu/i.test(t)) L.push(o + " còn nhắc kho"); }
    await p.evaluate(() => { closeBell(); showTab("settings"); }); const t = await p.locator("#tab-settings").innerText();
    if (!/Kho dữ liệu cần cập nhật — nhắn người hỗ trợ/.test(t)) L.push("Cài đặt không có dòng nhắc"); if (/SQL|Supabase/.test(t)) L.push("Cài đặt hiện sẵn chữ máy");
  });
  thay("D3 A74: mất mạng lúc mở trang → một băng, không chữ máy, không khung xám / 'đang kiểm tra…' đứng mãi; có mạng lại bấm Thử lại là đủ", { mat: true }, async ({ p, mang }, L) => {
    await p.waitForSelector("#bang-canh-bao"); await cho(5000);
    const t = await p.evaluate(() => document.body.innerText), n = await p.locator("#bang-canh-bao .cb-item").count();
    if (n !== 1) L.push(n + " băng"); if (/TypeError|Failed to fetch/.test(t)) L.push("chữ máy: " + t.match(/.{0,50}(TypeError|Failed to fetch).{0,20}/)[0]);
    if (/đang kiểm tra|Đang tải/i.test(t)) L.push("còn chữ đang tải: " + t.match(/.{0,30}(đang kiểm tra|Đang tải).{0,20}/i)[0]); const sk = await p.locator("#tab-overview .sk:visible").count(); if (sk) L.push(sk + " khung xám");
    mang.mat = false; await p.click("#bang-canh-bao .cb-btn"); await p.waitForFunction(() => _notiDu && ovCache, null, { timeout: 15000 }); await cho(300);
    if (await p.locator("#bang-canh-bao").count() || /Chưa tải được|chưa tải được/.test(await p.locator("#tab-overview").innerText())) L.push("có mạng lại mà còn báo chưa tải được");
  });
  thay("D3 A40 A62: hộp Dời hạn ghi bộ, giao cho ai, hạn cũ; bài chưa có hạn thì hộp tên 'Đặt hạn'", {}, async ({ p }, L) => {
    await p.locator("#action-center").getByRole("button", { name: "Dời hạn" }).first().click(); const t = await chu(p, "[data-dlg]");
    if (!/Bộ .+ · giao cho .+ · hạn cũ \d\d\/\d\d\/\d{4}/.test(t)) L.push(t.slice(0, 160)); await p.click("[data-dlg] [data-no]");
    await p.evaluate(() => openSetDetail("set5")); await p.locator("#sd-asg-list a", { hasText: "đặt hạn" }).click(); const d = await chu(p, "[data-dlg]");
    if (!/^Đặt hạn/.test(d) || !/IELTS Health/.test(d) || /[Dd]ời hạn/.test(d)) L.push(d.slice(0, 120)); await p.click("[data-dlg] [data-yes]"); await cho(300); const b = await chu(p, "#toast"); if (!/Đã đặt hạn/.test(b)) L.push(b);
  });
  thay("D3 D2b: việc 'từ chưa có nghĩa' ghi tên bộ; việc chờ duyệt tách từ đã học / chưa học, mức Gấp giữ nguyên", { sua: DB => { DB.srs_states.push({ id: "x41", student_id: "s1", word_id: "w41", stage: 0, correct_days: 0, lapses: 0, is_retired: false, self_retired: true }); DB.vocab_words.push({ id: "wx", term: "blank", phonetic: null, set_id: "set4", created_at: new Date().toISOString() }); } }, async ({ p }, L) => {
    const v = await p.evaluate(() => _notisAll.filter(n => n.key === "tutrong" || n.key === "self|s1").map(n => [n.key, n.lv, n.html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ")]));
    const [tt, xin] = ["tutrong", "self|s1"].map(k => v.find(x => x[0] === k) || []); if (!/blank \(bộ IELTS Education\)/.test(tt[2])) L.push("từ trống: " + tt[2]);
    if (!/xin nghỉ 2 từ — 1 từ đã học, 1 từ chưa học/.test(xin[2]) || xin[1] !== 2) L.push(`chờ duyệt: mức ${xin[1]}, ${xin[2]}`);
  });

  // ---------- T2 · lớp và học sinh ----------
  const them = (DB, id, ten, o = {}) => DB.students.push({ id, display_name: ten, username: id, class_id: "c1", is_active: true, password_plain: "x", level: null, sort_order: 50, created_at: new Date().toISOString(), ...o });
  const modalMo = p => p.locator("#modal-root .modal").count(), hoiBo = p => p.locator("[data-dlg]", { hasText: "Bỏ thay đổi chưa lưu?" });
  thay("D3 B29: 'Tên A → Z' xếp theo tên gọi ở Lớp & HS, Tiến độ, ô chọn em khi giao; tên một chữ, có dấu, trùng tên gọi thì theo họ", { sua: DB => { DB.students.filter(s => s.class_id === "c1").forEach(s => { s.class_id = "c2"; }); ["Lê Ý", "Trần Văn Đức", "Nguyễn Ánh", "Dũng", "Phạm An", "Bùi An", "Vũ Tú Anh"].forEach((t, i) => them(DB, "t" + i, t)); } }, async ({ p }, L) => {
    const dung = "Bùi An|Phạm An|Vũ Tú Anh|Nguyễn Ánh|Dũng|Trần Văn Đức|Lê Ý", xem = (noi, ds) => { if (ds.join("|") !== dung) L.push(`${noi}: ${ds.join("|")}`); };
    await p.evaluate(async () => { showTab("classes", { noLoad: true }); await loadClasses(); chonLop("c1"); await doiSapXepHS("name"); }); xem("Lớp & HS", await p.locator('#cls-cards [data-class="c1"] tr td:first-child a b').allInnerTexts());
    await p.evaluate(async () => { await openClassProgress("c1"); const o = document.getElementById("pgc-sort"); o.value = "name"; renderClassStudents(); }); xem("Tiến độ", await p.locator("#pgc-students .stu-id b").allInnerTexts());
    await p.evaluate(async () => { await loadSets(); await quickAssign("set1"); const o = document.getElementById("qa-class"); o.value = "c1"; qaFilter(); }); xem("Giao nhanh", (await p.locator("#qa-student option").allTextContents()).slice(1).map(x => x.replace(/ \(.*/, "")));
  });
  thay("D3 NB9: Thêm học sinh — chưa gõ gì thì chạm ra ngoài / Esc đóng luôn; đã gõ thì hỏi, 'Ở lại' giữ chữ, 'Bỏ thay đổi' mới đóng; lưu xong không hỏi", {}, async ({ p }, L) => {
    await p.click('nav [data-tab="classes"]'); const mo = async () => { await p.getByRole("button", { name: "Thêm học sinh" }).click(); await p.waitForSelector("#st-username"); await cho(50); }, ngoai = () => p.mouse.click(5, 400);
    await mo(); await ngoai(); await cho(60); if (await modalMo(p)) L.push("chưa gõ mà chạm ngoài không đóng"); await p.evaluate(() => { document.getElementById("dlg-root") && (document.getElementById("dlg-root").innerHTML = ""); closeModal(); });
    for (const [ten, roi] of [["chạm ngoài", ngoai], ["Esc", () => p.keyboard.press("Escape")]]) {
      await mo(); await p.fill("#st-name", "Em Thử"); await roi(); await cho(80); if (!await hoiBo(p).count()) { L.push(ten + ": không hỏi"); continue; }
      await p.keyboard.press("Escape"); await cho(80); if (await p.inputValue("#st-name").catch(() => "") !== "Em Thử") { L.push(ten + ": Ở lại mà mất chữ"); continue; }
      await p.fill("#st-name", ""); await roi(); await cho(80); if (await modalMo(p)) L.push(ten + ": xoá hết chữ vừa gõ mà vẫn hỏi"); else { await mo(); await p.fill("#st-name", "Em Thử"); await roi(); await hoiBo(p).getByRole("button", { name: "Bỏ thay đổi" }).click(); await cho(80); if (await modalMo(p)) L.push(ten + ": Bỏ thay đổi mà hộp còn"); }
    }
    await mo(); await p.fill("#st-username", "moi1"); await p.fill("#st-name", "Em Mới"); await p.fill("#st-pass", "abcd"); await p.getByRole("button", { name: "+ Thêm học sinh" }).click(); await cho(500); if (await modalMo(p) || await hoiBo(p).count()) L.push("lưu xong mà còn hỏi / hộp còn");
  });
  thay("D3 NB9: Cài đặt — đổi tab, Vừa xem, Back khi có số chưa lưu thì hỏi; Ở lại giữ số và giữ tab; chưa đổi hoặc vừa lưu thì đi luôn", {}, async ({ p }, L) => {
    const oTab = t => p.locator("#tab-" + t).isVisible(), vao = async () => { await p.evaluate(() => showTab("settings")); await p.waitForFunction(() => document.getElementById("cfg-rounds").value); await cho(150); };
    await p.click('nav [data-tab="classes"]'); await vao(); await p.focus("#cfg-rounds"); await p.click('nav [data-tab="progress"]'); await cho(60); if (!await oTab("progress")) L.push("chưa đổi gì mà không sang tab được");
    await vao(); const cu = await p.inputValue("#cfg-rounds"); await p.fill("#cfg-rounds", "7");
    await p.click('nav [data-tab="progress"]'); await cho(80); if (!await hoiBo(p).count()) return L.push("đổi tab không hỏi"); await p.getByRole("button", { name: "Ở lại" }).click(); await cho(60);
    if (!await oTab("settings") || await p.inputValue("#cfg-rounds") !== "7") L.push("Ở lại mà mất số / sang tab");
    await p.goBack(); await cho(150); if (!await hoiBo(p).count()) L.push("Back không hỏi"); else { await p.getByRole("button", { name: "Ở lại" }).click(); await cho(100); if (!await oTab("settings") || !/#settings$/.test(p.url())) L.push("Back + Ở lại: " + p.url()); }
    await p.click('nav [data-tab="classes"]'); await p.getByRole("button", { name: "Bỏ thay đổi" }).click(); await cho(80); if (!await oTab("classes")) L.push("Bỏ thay đổi mà không sang tab"); await vao(); if (await p.inputValue("#cfg-rounds") !== cu) L.push("bỏ rồi mà số mới còn");
    await p.fill("#cfg-rounds", "6"); await p.getByRole("button", { name: "Lưu cài đặt" }).click(); await p.waitForFunction(() => /Đã lưu/.test(document.getElementById("toast").textContent)); await p.click('nav [data-tab="progress"]'); await cho(80); if (await hoiBo(p).count()) L.push("vừa lưu xong mà còn hỏi");
  });
  thay("D3 NB9: Sắp xếp lớp — đổi chỗ chưa lưu mà ✕ / Esc / chạm ngoài thì hỏi; đổi rồi đổi lại thì không hỏi", {}, async ({ p }, L) => {
    await p.click('nav [data-tab="classes"]'); await p.waitForSelector("#cls-cards table"); const mo = async () => { await p.getByRole("button", { name: "Sắp xếp lớp" }).click(); await p.waitForSelector(".sx-dong"); await cho(250); }, xuong = () => p.locator('.sx-dong [aria-label="Xuống dưới"]').first().click(), con = () => p.locator(".panel-back.hien").count();
    for (const [ten, roi] of [["✕", () => p.click('.panel-dau [aria-label="Đóng"]')], ["Esc", () => p.keyboard.press("Escape")], ["chạm ngoài", () => p.mouse.click(5, 400)]]) {
      await mo(); await xuong(); await roi(); await cho(100); if (!await hoiBo(p).count()) { L.push(ten + ": không hỏi"); await cho(250); continue; }
      await p.getByRole("button", { name: "Ở lại" }).click(); await cho(60); if (!await con()) L.push(ten + ": Ở lại mà bảng đóng"); await xuong(); await roi(); await cho(300); if (await hoiBo(p).count() || await con()) L.push(ten + ": đã về thứ tự cũ mà vẫn hỏi");
    }
  });
  thay("D3 B15: tạo lớp / bộ / thư mục trùng tên thì hỏi 'Đã có … — vẫn tạo?'; đặt tên khác thì chưa tạo gì, vẫn tạo thì tạo; tên mới không hỏi", {}, async ({ p, DB }, L) => {
    for (const [mo, o, luu, bang, cot, ten, hoi] of [["popThemLop()", "#cls-name", "+ Thêm lớp", "classes", "name", " lớp 9b2 ", "Đã có Lớp 9B2 — vẫn tạo?"], ["popTaoNhom()", "#grp-name", "+ Tạo thư mục", "vocab_set_groups", "name", null, "Đã có thư mục"], ["popTaoBo()", "#set-title", "+ Tạo bộ", "vocab_sets", "title", "IELTS Health", 'Đã có bộ "IELTS Health" — vẫn tạo?']]) {
      const n = DB[bang].length; await p.evaluate(m => { eval(m); }, mo); await p.waitForSelector(o); await p.fill(o, ten || DB[bang][0][cot]); await p.getByRole("button", { name: luu }).click(); await cho(200);
      if (!await p.locator("[data-dlg]", { hasText: hoi }).count()) { L.push(bang + ": không hỏi"); continue; } await p.click("[data-dlg] [data-no]"); await cho(80); if (DB[bang].length !== n || !await p.locator(o).count()) L.push(bang + ": chưa đồng ý mà đã tạo / hộp đóng");
      await p.getByRole("button", { name: luu }).click(); await p.click("[data-dlg] [data-yes]"); await cho(500); if (DB[bang].length !== n + 1) L.push(`${bang}: vẫn tạo mà có ${DB[bang].length - n}`);
    }
    await p.evaluate(() => { popThemLop(); }); await p.waitForSelector("#cls-name"); await p.fill("#cls-name", "Lớp Mới 1"); await p.getByRole("button", { name: "+ Thêm lớp" }).click(); await cho(300); const t = await chu(p, "#toast"); if (t !== "Đã thêm Lớp Mới 1") L.push("tên mới: " + t);
  });
  thay("D3 A49: đổi tên lớp để trống → báo ngay trong hộp, hộp không đóng, tên giữ nguyên", {}, async ({ p, DB }, L) => {
    await p.click('nav [data-tab="classes"]'); await p.waitForSelector("#cls-cards table"); const ten = DB.classes[0].name; await p.locator('#cls-cards .card:visible .lop-dau .nut-menu').click(); await p.locator("#hs-menu").getByRole("button", { name: "Đổi tên lớp" }).click();
    await p.fill("#dlg-input", "  "); await p.click("[data-dlg] [data-yes]"); await cho(150); if (!await p.locator("[data-dlg] .cfg-loi").count()) L.push("hộp đóng / không báo"); if (DB.classes[0].name !== ten) L.push("tên đổi thành '" + DB.classes[0].name + "'");
  });
  thay("D3 N7: ••• của em có 'Chuyển lớp', chỉ chuyển em ấy; lời báo có tên em", {}, async ({ p, DB }, L) => {
    await p.click('nav [data-tab="classes"]'); await p.waitForSelector('tr[data-stu="s1"]'); await p.locator('tr[data-stu="s1"] button[aria-label="Việc khác"]').click(); await p.locator("#hs-menu").getByRole("button", { name: "Chuyển lớp", exact: true }).click();
    if (await p.locator("#modal-root input:visible").count()) L.push("còn ô tick chọn em"); await p.selectOption("#cl-toi", "c2"); await p.click("#cl-luu"); await cho(500); const t = await chu(p, "#toast");
    if (DB.students.find(s => s.id === "s1").class_id !== "c2" || DB.students.filter(s => s.class_id === "c1").length < 2) L.push("chuyển sai em"); if (!/Đã chuyển Nguyễn Văn An sang Lớp 9B2/.test(t)) L.push(t);
  });
  thay("D3 A51 A52: em đã khoá đọc được và ghi 'đã khóa' khi tìm, không mời giao thêm từ; bộ vừa xoá rời 'Vừa xem'", {}, async ({ p }, L) => {
    await p.evaluate(async () => { showTab("classes", { noLoad: true }); await loadClasses(); chonLop("c2"); }); await cho(500);
    // máy chậm (CI): hiệu ứng hiện dần của bảng còn chạy thì opacity < 1 → chờ hết hiệu ứng rồi mới đo tương phản
    await p.evaluate(() => Promise.race([Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))), new Promise(r => setTimeout(r, 3000))]));
    const tp = await p.evaluate(() => { const so = c => c.match(/[\d.]+/g).slice(0, 3).map(Number), sang = c => { const [r, g, b] = so(c).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, e = document.querySelector('tr[data-stu="s4"] b'), a = sang(getComputedStyle(e).color), n = sang(getComputedStyle(e.closest(".card")).backgroundColor); let mo = 1; for (let x = e; x; x = x.parentElement) mo *= +getComputedStyle(x).opacity; return mo < 1 ? 0 : (Math.max(a, n) + .05) / (Math.min(a, n) + .05); }); if (tp < 4.5) L.push("tương phản tên em đã khoá: " + tp);
    await p.evaluate(() => moBangLenh("Gia Huy")); await p.waitForSelector(".bl-muc"); await cho(300); const t = await p.locator("#bl-ds").innerText(); if (!/đã khóa/.test(t) || /Giao thêm từ/.test(t)) L.push("tìm em đã khoá: " + t.replace(/\s+/g, " ").slice(0, 120)); await p.keyboard.press("Escape");
    await p.evaluate(async () => { await openSetDetail("set5"); await loadSets(); }); if (!/IELTS Health/.test(await p.locator("#vua-xem").innerText())) L.push("dựng sai cảnh"); await p.evaluate(() => { delSet("set5"); }); await p.click("[data-dlg] [data-yes]"); await cho(300); if (/IELTS Health/.test(await p.locator("#vua-xem").innerText())) L.push("bộ đã xoá còn ở Vừa xem");
  });
  thay("D3 A77 A69: 390px — ô tick chạm lệch 18px vẫn trúng, ô chọn bộ / thư mục có tên; thanh 'Đã chọn' không bị thanh trên che", { rong: 390, cao: 844 }, async ({ p }, L) => {
    await p.evaluate(async () => { showTab("sets", { noLoad: true }); await loadSets(); document.querySelector("#sets-groups details").open = true; }); await cho(200);
    const r = await p.evaluate(() => { const o = document.querySelector("#sets-groups details[open] .setchk"); o.scrollIntoView({ block: "center" }); const h = o.getBoundingClientRect(); return { trung: [[-18, 0], [18, 0], [0, -18], [0, 18]].filter(([x, y]) => document.elementFromPoint(h.left + 11 + x, h.top + 11 + y) !== o), khong: [...document.querySelectorAll("#sets-groups input[type=checkbox]")].filter(x => !x.getAttribute("aria-label")).length }; }); if (r.trung.length) L.push("chạm lệch trượt: " + JSON.stringify(r.trung)); if (r.khong) L.push(r.khong + " ô không có tên");
    await p.evaluate(() => openStudentProgress("s1")); await p.waitForSelector("#dt-body details"); await p.evaluate(() => { document.querySelectorAll("#dt-body details").forEach(d => { d.open = true; }); }); await cho(200); await p.evaluate(() => { cur.rows.slice(0, 2).forEach(r => selected.add(r.id)); updateSelCount(); window.scrollTo(0, document.body.scrollHeight / 2); }); await cho(400);
    const b = await p.evaluate(() => [...document.querySelectorAll("#word-bulk-bar button")].map(n => { const h = n.getBoundingClientRect(), e = document.elementFromPoint(h.left + h.width / 2, h.top + h.height / 2); return n.contains(e) ? "" : n.textContent.trim() + " bị " + (e?.closest("[id], [class]")?.className || "ngoài màn") + " che"; }).filter(Boolean)); if (b.length) L.push(b.join(" · "));
  });

  // ---------- T3 · bộ từ, nội dung, bảng lệnh ----------
  const bangLenh = async (p, go = "") => { await p.keyboard.press("Control+k"); await p.waitForSelector(".bl-muc"); if (go) { await p.fill("#bl-o", go); await cho(400); } };
  thay("D3 B27: giao nhiều bộ bằng ô tick (Tab + Space tick được), không 'giữ Ctrl'; tick 2 chỗ, bấm đúp Giao chỉ giao một lần", { sua: DB => DB.vocab_words.filter(w => ["set4", "set5"].includes(w.set_id)).forEach(w => DB.questions.push({ id: "q" + w.id, word_id: w.id, kind: "cloze_mc", is_active: true, content: { sentence: "x", answer: "x" } })) }, async ({ p, DB }, L) => {
    DB.vocab_set_assignments.length = 0; await p.evaluate(async () => { showTab("sets", { noLoad: true }); await loadSets(); ["set4", "set5"].forEach(x => selectedSets.add(x)); updateSetSelCount(); bulkAssignSets(); });
    if (/Ctrl/.test(await p.locator("#modal-root").innerText())) L.push("còn 'giữ Ctrl'"); await p.focus('#ba-targets input[value="c:c1"]'); await p.keyboard.press("Space"); await p.locator("#ba-targets [data-lop=c2] summary").click(); await p.locator('#ba-targets input[value="s:s6"]').check();
    if (await p.locator('#ba-targets input[value="s:s4"]').count()) L.push("còn em đã khoá"); const nut = p.locator("#modal-root").getByRole("button", { name: "Giao", exact: true }); await nut.dblclick(); await cho(200); if (await p.locator("[data-dlg] [data-yes]").count()) await p.click("[data-dlg] [data-yes]"); await cho(700);
    const g = DB.vocab_set_assignments.map(a => `${a.set_id}:${a.class_id || a.student_id}`).sort().join(); if (g !== "set4:c1,set4:s6,set5:c1,set5:s6") L.push("đã giao: " + g);
  });
  thay("D3 B25: bật Công khai một bộ cũng hỏi 'Mọi em trong trường sẽ thấy bộ này' (Giao nhanh, chi tiết bộ); Hủy thì giữ nguyên; về giới hạn không hỏi", {}, async ({ p, DB }, L) => {
    const bo = DB.vocab_sets.find(s => s.id === "set5"), hop = () => p.locator("[data-dlg]", { hasText: "Mọi em trong trường sẽ thấy bộ này" }).count(); await p.evaluate(async () => { showTab("sets", { noLoad: true }); await loadSets(); });
    for (const [noi, mo] of [["Giao nhanh", () => p.evaluate(() => quickAssign("set5"))], ["chi tiết bộ", () => p.evaluate(() => { closeModal(); return openSetDetail("set5"); })]]) {
      await mo(); const nut = t => p.locator("#modal-root, #sd-publish").getByRole("button", { name: t }).first(); await nut("Công khai toàn trường").click(); await cho(150); if (!await hop()) { L.push(noi + ": không hỏi"); bo.is_published = false; continue; }
      await p.click("[data-dlg] [data-no]"); await cho(150); if (bo.is_published) L.push(noi + ": Hủy mà vẫn công khai"); await nut("Công khai toàn trường").click(); await p.click("[data-dlg] [data-yes]"); await cho(500); if (!bo.is_published) L.push(noi + ": đồng ý mà chưa công khai");
      await nut("Chuyển sang giới hạn").click(); await cho(500); if (await p.locator("[data-dlg]").count() || bo.is_published) L.push(noi + ": về giới hạn không ăn");
    }
  });
  thay("D3 B26 A78: Ctrl K luôn có Tạo bộ / Tạo thư mục ở đầu dù có 'vừa xem'; Tab xuống kết quả: Enter mở đúng dòng ấy, Esc đóng, Tab vòng trong bảng", {}, async ({ p }, L) => {
    await p.evaluate(async () => { await openSetDetail("set5"); await openStudentProgress("s1"); }); await bangLenh(p); const ds = await p.locator(".bl-muc").allInnerTexts();
    if (!/Tạo bộ từ mới/.test(ds[0]) || !/Tạo thư mục/.test(ds[1]) || !/vừa xem/.test(ds[2] || "")) L.push("đầu bảng: " + ds.slice(0, 3).join(" / ").replace(/\s+/g, " "));
    await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); await p.keyboard.press("Escape"); await cho(60); if (await p.locator(".bl-hop").count()) L.push("Esc ở kết quả không đóng"); else await bangLenh(p);
    const n = await p.locator(".bl-muc").count(); for (let i = 0; i < n + 4; i++) { await p.keyboard.press("Tab"); if (!await p.evaluate(() => !!document.activeElement.closest(".bl-hop"))) { L.push(`Tab lần ${i + 1} ra trang sau`); break; } }
    await p.evaluate(() => { dongBangLenh(); }); await bangLenh(p, "IELTS Health"); const i = (await p.locator(".bl-muc").allInnerTexts()).findIndex(t => /IELTS Health/.test(t)); await p.locator(".bl-muc").nth(i).focus(); await p.keyboard.press("Enter"); await cho(500); if (await p.locator("#sd-title").innerText() !== "IELTS Health" || !await p.locator("#tab-setdetail").isVisible()) L.push("Enter ở kết quả không mở đúng bộ");
  });
  thay("D3 N1: hộp Xoá từ / bộ / câu đặt con trỏ ở 'Hủy' — Enter ngay lúc hộp mở không xoá gì", {}, async ({ p, DB }, L) => {
    await p.evaluate(async () => { await loadSets(); await openSetDetail("set5"); }); await p.waitForSelector("#sd-words .wchk"); const n = [DB.vocab_words.length, DB.vocab_sets.length, DB.questions.length].join(); await p.evaluate(async () => { await loadBank(); bankSelQ.add(1); });
    for (const lenh of ["delWord('w500')", "delSet('set5')", "bankBulkDelete()"]) { await p.evaluate(l => { eval(l); }, lenh); await p.waitForSelector("[data-dlg]"); await cho(80); if (!await p.evaluate(() => document.activeElement?.hasAttribute("data-no"))) L.push(lenh + ": con trỏ không ở Hủy"); await p.keyboard.press("Escape"); await cho(60); }
    if ([DB.vocab_words.length, DB.vocab_sets.length, DB.questions.length].join() !== n) L.push("đã xoá mất gì đó");
    // hộp dùng chung hai trang: "Hủy lượt đang làm dở?" của em cũng đứng ở nút không mất gì; hộp thường vẫn đứng ở nút chính
    await p.goto(p.url().replace(/admin\.html.*/, "hoc-sinh.html?vai=em")); await p.waitForFunction(() => typeof confirmBox === "function"); for (const [danger, mong] of [[true, "data-no"], [false, "data-yes"]]) { await p.evaluate(d => { confirmBox({ title: "x", danger: d }); }, danger); await cho(100); if (!await p.evaluate(m => document.activeElement?.hasAttribute(m), mong)) L.push(`trang em, danger=${danger}: con trỏ sai nút`); await p.keyboard.press("Escape"); }
  });
  thay("D3 N2: nút 'Xóa mục đã chọn' chỉ hiện khi đã tick; xoá xong ẩn lại", {}, async ({ p, DB }, L) => {
    await p.evaluate(() => openSetDetail("set5")); await p.waitForSelector("#sd-words .wchk"); const nut = p.getByRole("button", { name: "Xóa mục đã chọn" }), hien = () => nut.isVisible(); if (await hien()) L.push("chưa tick mà đã hiện");
    await p.locator("#sd-words .wchk").first().check(); if (!await hien()) return L.push("tick rồi mà không hiện"); await p.locator("#sd-words .wchk").first().uncheck(); if (await hien()) L.push("bỏ tick mà còn hiện"); await p.locator('[aria-label="Chọn tất cả từ"]').check(); if (!await hien()) L.push("chọn tất cả mà không hiện");
    await p.locator("#sd-words .wchk").first().uncheck(); await nut.click(); await p.click("[data-dlg] [data-yes]"); await cho(500); if (await hien() || DB.vocab_words.filter(w => w.set_id === "set5").length !== 1) L.push("xoá xong: nút còn, hoặc xoá sai số từ");
  });
  thay("D3 A61 A62 A63: Xem trước báo từ đã có; Giao nhanh hiện hạn; mạng chậm 'Lưu từ này' ghi Đang lưu…; menu Nội dung chọn xong tự đóng", {}, async ({ p, mang }, L) => {
    await p.evaluate(() => openSetDetail("set5")); await p.waitForSelector("#sd-words .wchk"); await p.evaluate(() => { document.getElementById("bulk-input").closest("details").open = true; document.getElementById("nw-term").closest("details").open = true; previewBulkImport(); document.getElementById("bulk-input").value = "Diet | noun | chế độ ăn\nhygiene | noun | vệ sinh"; previewBulkImport(); }); await cho(300);
    const x = await chu(p, "#bulk-preview"); if (!/1 từ bộ đã có/.test(x) || !/Diet đã có/.test(x) || /hygiene đã có/.test(x)) L.push("xem trước: " + x.slice(0, 160)); if (await p.evaluate(() => document.getElementById("toast").classList.contains("show"))) L.push("lời nhắc cũ còn đè");
    await p.fill("#nw-term", "vitamin"); await p.fill('#nw-senses [data-f="def"]', "vitamin"); mang.ms = 500; await p.click("#tab-setdetail button:has-text('Lưu từ này')"); await cho(120); if (!await p.getByRole("button", { name: "Đang lưu…" }).count()) L.push("không ghi Đang lưu…"); mang.ms = 0; await p.waitForFunction(() => /Đã thêm từ/.test(document.getElementById("toast").textContent)); if (!await p.getByRole("button", { name: "Lưu từ này" }).isEnabled()) L.push("nút không trở lại");
    const menu = (state, bao) => p.locator(".nav-sub").waitFor({ state, timeout: 5000 }).catch(() => L.push(bao));   // chờ menu hiện / ẩn, không chờ cứng: máy chậm (GitHub) hiệu ứng chạy lâu hơn (D4 U7)
    await p.hover(".nav-cha"); await menu("visible", "rê mà menu không mở"); await p.click('.nav-sub [data-tab="sets"]'); await menu("hidden", "menu Nội dung còn mở"); await p.mouse.move(700, 700); await p.hover(".nav-cha"); await menu("visible", "rê lại mà menu không mở");
    await p.evaluate(() => quickAssign("set4")); if (!/Hạn: \d\d\/\d\d\/\d{4}/.test(await chu(p, "#qa-list"))) L.push("Giao nhanh không hiện hạn");
  });
  thay("D3 N8: 390px — chép Báo cáo tuần báo ngay trên nút, không lời báo nổi che chữ; ô gợi ý bảng lệnh không cắt chữ", { rong: 390, cao: 844 }, async ({ p }, L) => {
    await p.evaluate(() => weeklyReport()); await p.waitForSelector("#wr-text"); await p.evaluate(() => { document.getElementById("toast").className = ""; }); await p.locator("#modal-root").getByRole("button", { name: "Sao chép" }).click(); await cho(300);
    if (await p.evaluate(() => document.getElementById("toast").classList.contains("show"))) L.push("lời báo nổi: " + await chu(p, "#toast")); if (!await p.getByRole("button", { name: "Đã chép" }).count()) L.push("nút không báo Đã chép");
    await p.evaluate(() => { closeModal(); moBangLenh(); }); const t = await p.evaluate(() => { const o = document.getElementById("bl-o"), s = getComputedStyle(o), c = document.createElement("canvas").getContext("2d"); c.font = s.font; return c.measureText(o.placeholder).width - (o.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)); }); if (t > 0) L.push(`gợi ý dài hơn ô ${Math.round(t)}px`);
  });

  // ---------- T4 · trang một em, Tiến độ, Cài đặt, bản in ----------
  const moEm = async p => { await p.evaluate(() => openStudentProgress("s1")); await p.waitForSelector("#dt-body details"); };
  thay("D3 NB12: bấm ô 'Chờ duyệt 1' đầu trang một em → lọc ngay các từ chờ duyệt, kể cả khi đang lọc bộ khác; Enter cũng được", {}, async ({ p }, L) => {
    await moEm(p); const o = p.locator("#dt-tiles .tile", { hasText: "Chờ duyệt" });
    for (const [ten, bam] of [["chuột", () => o.click()], ["Enter", async () => { await o.focus(); await p.keyboard.press("Enter"); }]]) {
      await p.evaluate(() => { document.getElementById("dt-status").value = ""; const s = document.getElementById("dt-set"); s.value = "set5"; renderDetail(); window.scrollTo(0, 0); }); await bam(); await cho(700);
      const r = await p.evaluate(() => ({ tt: document.getElementById("dt-status").value, tu: cur._visible.map(id => cur.rows.find(x => x.id === id)).every(x => laChoDuyet(x._srs)), n: cur._visible.length, y: document.getElementById("dt-body").getBoundingClientRect().top })); if (r.tt !== "pending" || !r.tu || r.n !== 1) L.push(`${ten}: ${JSON.stringify(r)}`); if (r.y < 0 || r.y > 700) L.push(`${ten}: danh sách ở ${r.y}`);
    }
  });
  thay("D3 A28: 390px — chạm lệch 15px ô '?' của biểu đồ vẫn hiện lời giải, ô ⓘ ở Cài đặt vẫn mở phần giải thích", { rong: 390, cao: 844 }, async ({ p }, L) => {
    // elementFromPoint, không chỉ tap: Chromium tự dời cú chạm về nút gần nhất nên tap lệch vẫn "trúng" trên bản hỏng
    const trung = o => o.evaluate(e => { e.scrollIntoView({ block: "center" }); const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; return [[15, 0], [-15, 0], [0, 15], [0, -15]].filter(([u, v]) => document.elementFromPoint(x + u, y + v) !== e).join(" / "); });
    await moEm(p); await p.waitForSelector("#dt-chart .k-hoi"); { const t = await trung(p.locator("#dt-chart .k-hoi").first()); if (t) L.push('"?" không nhận chạm ở ' + t); } const o = p.locator("#dt-chart .k-hoi").first(); await o.scrollIntoViewIfNeeded(); await cho(200);
    for (const [x, y] of [[15, 0], [-15, 0], [0, 15], [0, -15]]) { await p.evaluate(() => { document.getElementById("toast").className = ""; }); const b = await o.boundingBox(); await p.touchscreen.tap(b.x + b.width / 2 + x, b.y + b.height / 2 + y); await cho(80); if (!await p.evaluate(() => document.getElementById("toast").classList.contains("show"))) L.push(`"?" lệch ${x},${y}`); }
    await p.evaluate(() => showTab("settings")); await cho(500); const i = p.locator("#cfg-fields .info-dot").nth(1); { const t = await trung(i); if (t) L.push("ⓘ không nhận chạm ở " + t); } await i.scrollIntoViewIfNeeded(); for (const [x, y] of [[15, 0], [0, -15]]) { const b = await i.boundingBox(), mo = () => i.evaluate(e => e.closest(".cfg-item").classList.contains("show-help")); const cu = await mo(); await p.touchscreen.tap(b.x + b.width / 2 + x, b.y + b.height / 2 + y); await cho(80); if (await mo() === cu) L.push(`ⓘ lệch ${x},${y}`); }
  });
  thay("D3 A71: Cài đặt — số sai thì lời báo nằm ngay dưới ô, không lời báo nổi; Số lượt báo đúng khoảng 1–10; không ghi gì vào kho", {}, async ({ p, DB }, L) => {
    await p.evaluate(() => showTab("settings")); await p.waitForFunction(() => document.getElementById("cfg-rounds").value); const n = JSON.stringify(DB.app_config);
    for (const [o, v, mong] of [["cfg-rounds", "0", /từ 1 đến 10/], ["cfg-rounds", "", /từ 1 đến 10/], ["cfg-rounds", "11", /từ 1 đến 10/], ["cfg-lapsefactor", "5", /không quá 1/], ["cfg-intervals", "1,3,x", /đúng 5 số/], ["cfg-intervals", "1,3,3,14,30", /tăng dần/], ["cfg-stagew", "90", /cộng đúng 100/]]) {
      const cu = await p.inputValue("#" + o); await p.evaluate(() => { document.getElementById("toast").className = ""; }); await p.fill("#" + o, v); await p.getByRole("button", { name: "Lưu cài đặt" }).click(); await cho(200); const loi = await p.locator("#cfg-fields .cfg-loi").allInnerTexts();
      if (loi.length !== 1 || !mong.test(loi[0])) L.push(`${o}=${v}: ${loi.join("|") || "không báo dưới ô"}`); if (await p.evaluate(() => document.getElementById("toast").classList.contains("show"))) L.push(`${o}=${v}: lời báo nổi`); await p.fill("#" + o, cu);
    }
    if (JSON.stringify(DB.app_config) !== n) L.push("đã ghi số sai vào kho");
    await p.locator(".info-dot").nth(1).click(); await p.fill("#cfg-rounds", "0"); await p.getByRole("button", { name: "Lưu cài đặt" }).click(); await cho(200);   // cả lời báo lẫn phần giải thích đang bung: không cái nào đè lên ô
    const de = await p.evaluate(() => { const m = document.getElementById("cfg-rounds").closest(".cfg-item"), h = s => m.querySelector(s).getBoundingClientRect(), o = h("input"), l = h(".cfg-loi"), g = h(".cfg-help"); return [l.top < o.bottom && "lời báo đè ô nhập", g.top < l.bottom && "giải thích đè lời báo", g.height < 20 && "giải thích không hiện"].filter(Boolean); }); L.push(...de);
  });
  thay("D3 A70: bản in — một từ ở hai bộ in một lần, không dư dấu cách; em chưa làm bài ghi 'Em chưa làm bài trong khoảng này'", { sua: DB => { DB.vocab_words.push({ id: "wd", term: "obesity ", phonetic: null, set_id: "set1", created_at: new Date().toISOString() }); DB.srs_states.push({ id: "rwd", student_id: "s1", word_id: "wd", stage: 1, correct_days: 0, lapses: 0, is_retired: false, self_retired: false, next_review_date: "2020-01-01", last_result_date: "2020-01-01" }); them(DB, "sm", "Em Nghỉ"); } }, async ({ p }, L) => {
    await moEm(p); const t = await p.evaluate(async () => { const el = await dungBaoCao([pgStudents.find(s => s.id === "s1"), pgStudents.find(s => s.id === "sm")], 7); return [...el.querySelectorAll(".in-trang")].map(x => ({ tu: [...x.querySelectorAll(".in-yeu b")].map(b => b.textContent), chu: x.textContent.replace(/\s+/g, " "), nx: x.querySelector(".in-nx").textContent })); });
    const tu = t[0].tu.map(x => x.toLowerCase()); if (!tu.some(x => x.trim() === "obesity")) L.push("dựng sai cảnh: " + tu); if (new Set(tu.map(x => x.trim())).size !== tu.length) L.push("lặp từ: " + tu); if (/ [,.]|\s{2}/.test(t[0].nx)) L.push("dư dấu cách: " + t[0].nx); if (!/Em chưa làm bài trong khoảng này/.test(t[1].chu) || /Chưa có từ yếu/.test(t[1].chu)) L.push("em chưa làm bài: " + t[1].chu.slice(0, 260));
  });
  thay("D3 A75: trang thầy không còn emoji làm biểu tượng ở các màn chính", {}, async ({ p }, L) => {
    const xem = async noi => { await cho(250); const m = await p.evaluate(() => [...new Set(document.body.innerText.match(/[\u{1F000}-\u{1FAFF}\u2705\u2757\u26A0\u2753\u2728\u23F3\u23ED]/gu) || [])].join("")); if (m) L.push(noi + ": " + m); };
    await xem("Tổng quan"); for (const t of ["classes", "sets", "bank", "progress", "settings"]) { await p.evaluate(t => showTab(t), t); await cho(400); await xem(t); }
    await moEm(p); await p.evaluate(() => document.querySelectorAll("#dt-body details").forEach(d => { d.open = true; })); await xem("trang một em"); await p.evaluate(() => moPanelGiaoTu()); await xem("Giao thêm từ"); await p.evaluate(() => xemNhuHocSinh()); await xem("màn hình của em"); if (await p.evaluate(() => { const o = document.querySelector(".vnh-nut"); return getComputedStyle(o).backgroundColor === getComputedStyle(document.querySelector("button:not(.btn-ghost):not(.btn-icon)")).backgroundColor; })) L.push("ô 'Ôn tập hôm nay' còn trông như nút (A72)");
    await p.evaluate(() => { dongPanel(); return weeklyReport(); }); await xem("Báo cáo tuần"); await p.evaluate(() => { closeModal(); moBangLenh("adapt"); }); await cho(300); await xem("bảng lệnh");
  });

  thay("D3 A74 A76: biểu đồ đọc hụt nói bằng lời thường; 390px, 14 ngày: số trong dải cỡ 12px không đè nhau", { rong: 390, cao: 844 }, async ({ p }, L) => {
    await moEm(p); await p.waitForSelector("#dt-chart .ch-daiso"); await p.locator("#dt-chart .act-pills button", { hasText: "14 ngày" }).click(); await p.waitForSelector("#dt-chart .ch-daiso");
    const r = await p.evaluate(() => { const ds = [...document.querySelectorAll("#dt-chart .ch-daiso")].map(e => ({ h: e.getBoundingClientRect(), c: parseFloat(getComputedStyle(e).fontSize) })); return { co: Math.min(...ds.map(x => x.c)), de: ds.some((x, i) => i && x.h.left < ds[i - 1].h.right) }; }); if (r.co < 12 || r.de) L.push(JSON.stringify(r));
    await p.evaluate(() => { activitySeries = async () => { throw new TypeError("Failed to fetch"); }; return drawActivity("dt-chart", "14"); }); await cho(200); const t = await p.locator("#dt-chart").innerText(); if (/TypeError|Failed/.test(t) || !/mất kết nối mạng/i.test(t)) L.push("biểu đồ hỏng: " + t.slice(-90));
  });

  // ---------- R1–R3 · /code-review trên bản gộp ----------
  thay("D3 R1: Đổi tên lớp / thư mục, Dời hạn — đã gõ mà Esc / chạm ngoài thì hỏi, Ở lại giữ chữ và hộp còn chạy; chưa đổi, đổi rồi trả lại, bấm Hủy thì không hỏi", {}, async ({ p, DB }, L) => {
    await p.evaluate(async () => { await loadClasses(); await loadSets(); }); const g = DB.vocab_set_groups[0].id, con = () => p.locator("#dlg-input").count(), ngoai = () => p.mouse.click(5, 400), esc = () => p.keyboard.press("Escape");
    for (const [ten, mo, moi] of [["đổi tên lớp", "renameClass('c1')", "Lớp Khác"], ["đổi tên thư mục", `renameGroup('${g}')`, "Thư mục khác"], ["dời hạn", "acExtend('a1')", "2027-03-05"]]) for (const [cach, roi] of [["Esc", esc], ["chạm ngoài", ngoai]]) {
      const moHop = async () => { await p.evaluate(m => { eval(m); }, mo); await p.waitForSelector("#dlg-input"); await cho(60); }, n = `${ten}, ${cach}`;
      await moHop(); const cu = await p.inputValue("#dlg-input"); await roi(); await cho(60); if (await con() || await hoiBo(p).count()) { L.push(n + ": chưa đổi mà không đóng luôn"); return; }
      await moHop(); await p.fill("#dlg-input", moi); await roi(); await cho(80); if (!await hoiBo(p).count()) { L.push(n + ": không hỏi"); continue; }
      await esc(); await cho(80); if (await p.inputValue("#dlg-input").catch(() => "") !== moi) { L.push(n + ": Ở lại mà mất chữ"); return; } if (!await p.evaluate(() => document.activeElement.id === "dlg-input")) L.push(n + ": con trỏ không về ô");
      await p.fill("#dlg-input", cu); await roi(); await cho(60); if (await con() || await hoiBo(p).count()) { L.push(n + ": trả lại như cũ mà vẫn hỏi"); return; }
      await moHop(); await p.fill("#dlg-input", moi); await roi(); await hoiBo(p).getByRole("button", { name: "Bỏ thay đổi" }).click(); await cho(80); if (await con() || await p.locator("[data-dlg]").count()) L.push(n + ": bỏ rồi mà hộp còn");
      await moHop(); await p.fill("#dlg-input", moi); await p.click("[data-dlg] [data-no]"); await cho(60); if (await p.locator("[data-dlg]").count()) L.push(n + ": Hủy mà còn hỏi");
    }
    if (DB.classes[0].name === "Lớp Khác") L.push("chưa bấm Lưu mà đã đổi tên"); await p.evaluate(() => { renameClass("c1"); }); await p.fill("#dlg-input", "Lớp Khác"); await p.keyboard.press("Escape"); await cho(80); await p.keyboard.press("Escape"); await cho(80); await p.keyboard.press("Enter"); await cho(500); if (DB.classes.find(c => c.id === "c1").name !== "Lớp Khác") L.push("Ở lại rồi Enter không lưu");
  });
  thay("D3 R2: Gắn nghĩa đổi ô tròn, Giao thêm từ đã tick → ✕ / Esc / chạm ngoài thì hỏi; chọn lại như cũ, bỏ tick, hoặc chỉ gõ ô tìm thì không hỏi", {}, async ({ p, DB }, L) => {
    const con = () => p.locator(".panel-back.hien").count(), cach = [["✕", () => p.click('.panel-dau [aria-label="Đóng"]')], ["Esc", () => p.keyboard.press("Escape")], ["chạm ngoài", () => p.mouse.click(5, 400)]];
    const thu = async (noi, mo, doi, tra) => { for (const [ten, roi] of cach) { await mo(); await cho(250); await doi(); await roi(); await cho(100); if (!await hoiBo(p).count()) { L.push(`${noi}, ${ten}: không hỏi`); await cho(250); continue; } await p.getByRole("button", { name: "Ở lại" }).click(); await cho(60); if (!await con()) { L.push(`${noi}, ${ten}: Ở lại mà bảng đóng`); continue; } await tra(); await roi(); await cho(300); if (await hoiBo(p).count() || await con()) { L.push(`${noi}, ${ten}: đã trả lại như cũ mà vẫn hỏi`); await p.evaluate(() => { document.getElementById("dlg-root").innerHTML = ""; dongPanel(); }); await cho(250); } } };
    const w = DB.vocab_words.find(x => DB.word_senses.filter(s => s.word_id === x.id).length > 1 && DB.questions.some(q => q.word_id === x.id)); await p.evaluate(b => gotoBankAdd(b, ""), w.set_id); await p.waitForFunction(id => bankWords.some(x => x.id === id), w.id); await cho(400); let dau;
    const o = i => p.locator("#panel-than input[type=radio]").nth(i); await thu("Gắn nghĩa", () => p.evaluate(id => bangGanNghia(id), w.id), async () => { dau = await p.evaluate(() => { const g = [...document.querySelectorAll("#panel-than input[type=radio]")], n = g.filter(x => x.name === g[0].name); return { cu: g.indexOf(n.find(x => x.checked)), moi: g.indexOf(n.find(x => !x.checked)) }; }); await o(dau.moi).click(); }, () => o(dau.cu).click());
    await p.evaluate(() => openStudentProgress("s1")); await p.waitForSelector("#dt-body details"); const tick = () => p.locator('#panel-than input[type="checkbox"]').first();
    await thu("Giao thêm từ", async () => { await p.evaluate(() => moPanelGiaoTu()); await p.waitForSelector("#gt-dem"); }, () => tick().check(), async () => { await tick().uncheck(); await p.fill("#gt-tim", "a"); await cho(400); });
  });
  thay("D3 R3: giao nhiều bộ — tick cả lớp và một em của lớp ấy → chỉ giao cho lớp, lời báo nói rõ; em lớp khác vẫn được giao riêng", { sua: DB => DB.vocab_words.filter(w => ["set4", "set5"].includes(w.set_id)).forEach(w => DB.questions.push({ id: "q" + w.id, word_id: w.id, kind: "cloze_mc", is_active: true, content: { sentence: "x", answer: "x" } })) }, async ({ p, DB }, L) => {
    DB.vocab_set_assignments.length = 0; await p.evaluate(async () => { showTab("sets", { noLoad: true }); await loadSets(); ["set4", "set5"].forEach(x => selectedSets.add(x)); bulkAssignSets(); document.querySelectorAll("#ba-targets details").forEach(d => { d.open = true; }); });
    for (const v of ["c:c1", "s:s1", "s:s3", "s:s6"]) await p.locator(`#ba-targets input[value="${v}"]`).check(); await p.locator("#modal-root").getByRole("button", { name: "Giao", exact: true }).click(); await cho(700);
    const g = DB.vocab_set_assignments.map(a => `${a.set_id}:${a.class_id || a.student_id}`).sort().join(), t = await chu(p, "#toast"); if (g !== "set4:c1,set4:s6,set5:c1,set5:s6") L.push("đã giao: " + g); if (!/2 em đã có trong lớp được giao/.test(t)) L.push("báo: " + t);
  });

  await chay();
};

if (require.main === module) chayRieng(module.exports);
