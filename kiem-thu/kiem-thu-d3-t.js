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

  await chay();
};

if (require.main === module) chayRieng(module.exports);
