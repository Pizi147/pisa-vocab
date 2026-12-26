// ĐỢT 4 — trang em, bố cục NB2 · NB3 · NB6 (kế hoạch docs/superpowers/plans/2026-12-26-dot-4-bo-cuc.md, mockup thiet-ke/2026-12-26-dot-4/).
// Chromium thật trên web giả CÓ NHỚ. kiem-thu-mobile.js gọi khối này; chạy riêng: node kiem-thu/kiem-thu-d4-e.js ["NB2|NB6"]
const { dungCu, gomPhep, chayRieng, cho } = require("./kiem-thu-d1-e.js");

module.exports = async function ({ browser, APP, ghi, loc = null }) {
  const { moEm: moEmGoc, vaoBai, lich, traLoi, lamHet, man } = dungCu({ browser, APP });
  const moEm = async o => { const M = await moEmGoc(o); M.p.setDefaultTimeout(10000); return M; };
  const { em, chay } = gomPhep({ moEm, ghi, loc });
  const MAY_TINH = { rong: 1366, cao: 768 }, KHONG_ON = { sua: lich({}) };

  // ---------- NB2 · đáp án nửa dưới màn ----------
  const o = p => p.evaluate(() => { const r = s => document.querySelector(s)?.getBoundingClientRect(), c = [...document.querySelectorAll(".choice")].map(e => e.getBoundingClientRect()), z = r("#answer-zone");
    return { cao: innerHeight, cuon: scrollY, dai: document.documentElement.scrollHeight, de: r(".the-de").top, deDay: r(".the-de").bottom, tren: c[0].top, duoi: c[3].bottom, vung: z.top, vungDay: z.bottom, boQua: r("#btn-skip")?.bottom, ch: c.map(x => Math.round(x.top)).join() }; });
  // câu đang đứng đổi sang bốn đáp án ba dòng (chỉ trong máy), vẽ lại bằng hàm thật
  const cauDai = p => p.evaluate(() => { const it = curSession.question_order[curSession.current_index];
    it.options = it.options.map((x, i) => x + " " + ["có hại cho sức khoẻ con người hoặc cho môi trường khi dùng quá nhiều", "có thể tái tạo, dùng đi dùng lại nhiều lần mà không bao giờ hết, như gió", "có thể duy trì lâu dài mà không làm cạn kiệt tài nguyên thiên nhiên", "dễ bị ảnh hưởng xấu khi điều kiện sống thay đổi quá đột ngột"][i]); renderQuestion(); });
  em("D4 NB2: 390×844 — bốn đáp án ở nửa dưới màn, 'Bỏ qua' cách đáp án 4; chọn đúng hay sai đáp án đều đứng yên", KHONG_ON, async ({ p }, L) => {
    await vaoBai(p); const a = await o(p);
    if (a.tren < a.cao * .42 || a.duoi < a.cao * .75) L.push(`đáp án ${Math.round(a.tren)}–${Math.round(a.duoi)} / ${a.cao}`);
    if (a.dai > a.cao + 1) L.push("phải cuộn"); if (a.boQua > a.cao || await p.evaluate(() => document.getElementById("btn-skip").getBoundingClientRect().top - document.querySelectorAll(".choice")[3].getBoundingClientRect().bottom) < 40) L.push("Bỏ qua sát đáp án 4 hoặc ra ngoài màn");
    // chữ đứng giữa ô số
    const lech = await p.evaluate(() => { const b = document.querySelector(".choice"), g = e => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; }; return Math.abs(g(b.querySelector(".keycap")) - g(b.querySelector(".ch-chu"))); }); if (lech > 2) L.push("chữ lệch ô số " + lech.toFixed(1) + "px");
    await p.evaluate(() => { const goc = hienPhanHoi; window._luc = []; hienPhanHoi = (...x) => { const kq = goc(...x); _luc.push([x[1], [...document.querySelectorAll(".choice")].map(e => Math.round(e.getBoundingClientRect().top)).join()]); return kq; }; });
    await traLoi(p); await p.waitForFunction(() => curSession.current_index === 1 && document.querySelector(".choice:not(:disabled)"));
    const truoc = await o(p); await traLoi(p, false); await p.waitForSelector("#btn-next"); const sau = await o(p);
    const luc = await p.evaluate(() => _luc); if (luc[0][0] !== "dung" || luc[0][1] !== a.ch) L.push(`câu đúng: ${a.ch} → ${luc[0]}`); if (truoc.ch !== sau.ch) L.push(`câu sai: ${truoc.ch} → ${sau.ch}`);
    if (sau.duoi > sau.vung + 1 || sau.vungDay > sau.cao + 1) L.push("khung sai che đáp án / ra ngoài màn");
    const nut = await p.evaluate(() => { const n = document.getElementById("btn-next").getBoundingClientRect(), t = document.querySelector(".ph-tieu-de").getBoundingClientRect(); return { cao: n.height, rong: n.width, ngang: t.right <= n.left + 1 && Math.abs(t.top + t.height / 2 - n.top - n.height / 2) < 4 }; });
    if (nut.cao < 44 || nut.rong < 120 || !nut.ngang) L.push("nút Tiếp: " + JSON.stringify(nut));
  });
  em("D4 NB2: máy thấp 390×640, đáp án ba dòng — thấy đủ đề, bốn đáp án, Bỏ qua, không cuộn; sai thì khung không che đáp án; câu sau về đầu màn", { ...KHONG_ON, cao: 640 }, async ({ p }, L) => {
    await vaoBai(p); await cauDai(p); const a = await o(p);
    if (a.de < 0 || a.duoi > a.vung + 1 || a.boQua > a.cao) L.push("chưa trả lời: " + JSON.stringify(a)); if (a.duoi - a.tren < 4 * 70) L.push("dựng sai cảnh: đáp án không dài");
    await traLoi(p, false); await p.waitForSelector("#btn-next"); const s = await o(p);
    if (s.duoi > s.vung + 1) L.push(`khung sai che đáp án ${Math.round(s.duoi - s.vung)}px`); if (s.tren < 0) L.push("đáp án 1 bị cuộn khuất"); if (s.vungDay > s.cao + 1) L.push("nút Tiếp ngoài màn"); if (!s.cuon) L.push("dựng sai cảnh: không phải cuộn");
    await p.locator("#btn-next").click(); await p.waitForSelector(".choice:not(:disabled)"); if ((await o(p)).cuon) L.push("câu sau vẫn đứng ở giữa trang");
  });
  em("D4 NB2: mất mạng lúc lưu, máy thấp — khung 'Chưa lưu được' không che đáp án", { ...KHONG_ON, cao: 640 }, async ({ p, mang }, L) => {
    await vaoBai(p); await cauDai(p); mang.kieu = "mat"; await traLoi(p); await p.waitForSelector("#btn-luu-lai", { timeout: 20000 }); const s = await o(p);
    if (s.duoi > s.vung + 1 || s.vungDay > s.cao + 1) L.push(JSON.stringify(s));
  });
  em("D4 NB2: máy tính giữ nguyên — thẻ đề không nở, nút Tiếp cả hàng", { ...MAY_TINH, ...KHONG_ON }, async ({ p }, L) => {
    await vaoBai(p); const a = await o(p); if (a.deDay - a.de > 180 || a.tren - a.deDay > 24) L.push(`thẻ đề cao ${Math.round(a.deDay - a.de)}`);
    await traLoi(p, false); await p.waitForSelector("#btn-next"); const r = await p.evaluate(() => [document.getElementById("btn-next").offsetWidth, document.querySelector(".phan-hoi").clientWidth]); if (r[1] - r[0] > 30) L.push("nút Tiếp rộng " + r);
  });
  em("D4 NB2: dạng gõ trên điện thoại giữ nguyên — ô gõ vẫn ngay dưới đề, thẻ đề không nở", KHONG_ON, async ({ p }, L) => {
    await vaoBai(p, "Gõ từ theo nghĩa"); const r = await p.evaluate(() => { const d = document.querySelector(".the-de").getBoundingClientRect(); return [Math.round(d.height), Math.round(document.getElementById("type-input").getBoundingClientRect().top - d.bottom)]; }); if (r[0] > 200 || r[1] > 40) L.push(r.join());
  });

  // ---------- NB3 · "Làm lại N từ sai" ----------
  const nutKq = p => p.evaluate(() => [...document.querySelectorAll(".man-xong > .nut-hang button")].map(b => ({ dam: b.classList.contains("btn-sun"), chu: b.querySelector(".nut-chu")?.textContent, phu: b.querySelector(".nut-phu")?.textContent })));
  const tuCua = p => p.evaluate(() => [...new Set(curSession.question_order.flatMap(q => q.group ? q.group.map(g => g.word_id) : [q.word_id]))].sort());
  em("D4 NB3: Chọn nghĩa đúng, 1 sai + 1 bỏ qua — nút đậm 'Làm lại 1 từ sai, 1 từ bỏ qua'; bấm thì chỉ hỏi đúng hai từ ấy, làm lại không đổi lịch ôn của từ đã tính hôm nay; hết sai thì nút mất", KHONG_ON, async ({ p, W }, L) => {
    await vaoBai(p); const ds = await tuCua(p); if (ds.length < 4) return L.push("dựng sai cảnh: bộ ít từ");
    const sai = await p.evaluate(() => curSession.question_order.slice(0, 2).map(q => q.word_id)); if (sai[0] === sai[1]) return L.push("dựng sai cảnh: hai câu một từ");
    // câu 1 sai, câu 2 bỏ qua, còn lại đúng (từ nhiều nghĩa: mọi câu khác của nó vẫn đúng)
    await traLoi(p, false); await p.waitForSelector("#btn-next"); await p.locator("#btn-next").click(); await p.waitForSelector(".choice:not(:disabled)");
    await p.locator("#btn-skip").click(); await p.waitForSelector("#btn-next"); await p.locator("#btn-next").click(); await p.waitForSelector(".choice:not(:disabled)"); await lamHet(p);
    const n = await nutKq(p); if (n[0]?.chu !== "Làm lại 1 từ sai, 1 từ bỏ qua" || !n[0].dam || n[0].phu !== "Chỉ hỏi lại từ chưa đúng") L.push("nút: " + JSON.stringify(n)); if (n[1]?.chu !== "Làm lượt mới" || n[1].dam || n.length > 3) L.push("nút hai: " + JSON.stringify(n));
    await p.waitForSelector("#recap .word-row"); if (await p.locator("#recap .word-row").count() !== 2) L.push("Đọc lại " + await p.locator("#recap .word-row").count() + " từ"); if (L.length) return;
    const lichCu = () => JSON.stringify(W.DB.srs_states.filter(x => x.student_id === "s1" && x.word_id === sai[0]).map(x => [x.stage, x.next_review_date])), cu = lichCu();
    await p.locator(".man-xong .btn-sun").click(); await p.waitForSelector(".choice:not(:disabled)"); const lai = await tuCua(p); if (lai.join() !== [...sai].sort().join()) L.push(`hỏi lại ${lai}, đáng lẽ ${sai}`);
    await lamHet(p); if (lichCu() !== cu) L.push("làm lại mà đổi lịch: " + cu + " → " + lichCu());
    const n2 = await nutKq(p); if (n2.some(x => /Làm lại/.test(x.chu)) || n2[0].chu !== "Làm lượt mới" || !n2[0].dam) L.push("đúng hết: " + JSON.stringify(n2));
    await p.locator(".man-xong .btn-sun").click(); await p.waitForSelector(".choice:not(:disabled)"); if ((await tuCua(p)).join() !== ds.join()) L.push("Làm lượt mới không hỏi đủ bộ");
  });
  em("D4 NB3: cả 9 dạng — còn từ sai thì nút đậm là 'Làm lại …'; chỉ bỏ qua thì không gọi là sai; câu xem chữ không cộng; hết sai / hết lượt thì không có nút", KHONG_ON, async ({ p }, L) => {
    const kq = await p.evaluate(async () => { const g = [sessionResults, getModeStatuses, sessionWrongWords], ra = [], dem = MODES_V3; switchView("session"); curSetId = "set4"; sessionWrongWords = async () => [];
      const xem = async (mode, r, xong = 1, them = {}) => { const st = {}; Object.keys(dem).forEach(m => st[m] = { completedToday: xong, completedTotal: 1 }); getModeStatuses = async () => st; sessionResults = async () => r;
        curSession = { id: "x", kind: "exercise", mode, round_no: xong, question_order: [{ word_id: "a" }, { word_id: null, xem_chu: "b" }], current_index: 2, ...them }; await renderDone();
        return [...document.querySelectorAll(".man-xong > .nut-hang button")].map(b => (b.classList.contains("btn-sun") ? "*" : "") + b.querySelector(".nut-chu").textContent + "|" + b.querySelector(".nut-phu").textContent); };
      for (const m of Object.keys(dem)) ra.push([m, !!dem[m].limited, await xem(m, { correct: 3, wrong: 3, skipped: 0, tu: { a: "wrong", b: "wrong" } })]);
      const rieng = { boQua: await xem("meaning_type", { correct: 1, wrong: 0, skipped: 3, tu: { a: "skipped", b: "skipped", c: "skipped" } }), xemChu: await xem("listen_type", { correct: 1, wrong: 1, skipped: 0, tu: { a: "wrong" } }),
        chiXemChu: await xem("listen_type", { correct: 0, wrong: 0, skipped: 0, tu: {} }), hetSai: await xem("cloze_mc", { correct: 3, wrong: 0, skipped: 0, tu: {} }), hetLuot: await xem("cloze_mc", { correct: 1, wrong: 1, skipped: 0, tu: { a: "wrong" } }, 3) };
      [sessionResults, getModeStatuses, sessionWrongWords] = g; return { ra, rieng }; });
    if (kq.ra.length !== 9) L.push(kq.ra.length + " dạng");
    kq.ra.forEach(([m, gh, n]) => { const mong = "*Làm lại 2 từ sai|" + (gh ? "Còn 2 lượt hôm nay" : /^matching/.test(m) ? "Kèm vài từ khác cho đủ cặp nối" : "Chỉ hỏi lại từ chưa đúng"); if (n[0] !== mong || n.filter(x => x[0] === "*").length !== 1 || n.length > 3) L.push(`${m}: ${n.join(" / ")}`); });
    const r = kq.rieng; if (!r.boQua[0].startsWith("*Làm lại 3 từ bỏ qua|")) L.push("bỏ qua: " + r.boQua); if (!r.xemChu[0].startsWith("*Làm lại 1 từ sai|")) L.push("xem chữ: " + r.xemChu);
    for (const k of ["chiXemChu", "hetSai", "hetLuot"]) if (r[k].some(x => /Làm lại/.test(x))) L.push(k + ": " + r[k]);
  });
  em("D4 NB3: Nối từ sai một từ — làm lại có đủ cặp để nối, trong đó có từ sai", KHONG_ON, async ({ p }, L) => {
    await vaoBai(p, "Nối từ — nghĩa"); const w = await p.evaluate(() => curSession.question_order[0].group[0].word_id);
    const r = await p.evaluate(async w => { await cancelSession(curSession.id); const x = await startExerciseSession(student.id, "set4", "matching_meaning", null, [w]); return x.empty ? "rỗng" : x.session.question_order.map(q => q.group.map(g => g.word_id)); }, w)
      .catch(e => String(e)); if (!Array.isArray(r)) return L.push(String(r));
    if (r.length !== 1 || r[0].length < 4 || !r[0].includes(w)) L.push(JSON.stringify(r));
  });
  em("D4 NB3: từ nhiều nghĩa, sai một nghĩa rồi đúng nghĩa kia — vẫn là từ chưa đúng, số ở nút khớp 'Đọc lại'", KHONG_ON, async ({ p, W }, L) => {
    const w = W.DB.vocab_words.filter(x => x.set_id === "set4").slice(0, 3).map(x => x.id);
    [[w[0], "wrong"], [w[0], "correct"], [w[1], "skipped"], [w[1], "wrong"], [w[2], "correct"]].forEach(([word_id, result], i) => W.DB.question_attempts.push({ id: 910001 + i, student_id: "s1", session_id: "nhieu-nghia", word_id, exercise_kind: "meaning_mc", result, is_first_of_day: false, answered_at: new Date().toISOString() }));
    await p.evaluate(async () => { switchView("session"); curSetId = "set4"; curSession = { id: "nhieu-nghia", kind: "exercise", mode: "meaning_mc", round_no: 1, question_order: [{ word_id: "a" }], current_index: 1 }; await renderDone(); });
    await p.waitForSelector("#recap .word-row"); const n = await nutKq(p), d = await p.locator("#recap .word-row").count(); if (n[0].chu !== "Làm lại 2 từ sai" || d !== 2) L.push(`${n[0].chu} · Đọc lại ${d}`);
  });

  // ---------- NB6 · tên bộ dài ----------
  const TEN = "CP.FT130 - AUG W1 — Từ vựng chủ đề môi trường và biến đổi khí hậu (Phần 2)", LIEN = "Unit12-ReadingPassage-Sustainability-AdvancedVocabularyList-Part2";
  const datTen = (ten, lien) => DB => { DB.vocab_sets.find(s => s.id === "set4").title = ten; if (lien) DB.vocab_sets.find(s => s.id === "set5").title = lien; };
  const dau = p => p.evaluate(() => { const h = document.getElementById("set-title"), n = document.querySelector(".nut-xem-ten"), r = h.getBoundingClientRect(), b = n?.getBoundingClientRect(), cs = getComputedStyle(h);
    return { cao: r.height, dong: Math.round(r.height / parseFloat(cs.lineHeight)), co: parseFloat(cs.fontSize), nut: !!b?.width, nutCo: b && Math.min(b.width, b.height), mo: n?.getAttribute("aria-expanded"), nhan: n?.getAttribute("aria-label"), tran: document.documentElement.scrollWidth - innerWidth, chu: h.textContent }; });
  em("D4 NB6: 360px — tên bộ dài 1,55rem, tối đa 2 dòng, ⌄ mở cả tên; tên viết liền không tràn; bộ khác thì gập lại; tên ngắn không có ⌄", { rong: 360, cao: 780, sua: datTen(TEN, LIEN) }, async ({ p }, L) => {
    await p.evaluate(() => openSet("set4")); await p.waitForSelector("#set-words .word-row"); const a = await dau(p); if (Math.abs(a.co - 24.8) > .3 || a.dong !== 2 || !a.nut || a.nutCo < 44 || a.mo !== "false" || a.tran > 0 || a.chu !== TEN) return L.push("gập: " + JSON.stringify(a));
    await p.locator(".nut-xem-ten").click(); const b = await dau(p); if (b.dong < 3 || !b.nut || b.mo !== "true" || !/Thu gọn/.test(b.nhan)) L.push("mở: " + JSON.stringify(b)); await p.locator(".nut-xem-ten").click(); if ((await dau(p)).dong !== 2) L.push("bấm lại không gập"); await p.locator(".nut-xem-ten").click();
    await p.evaluate(() => openSet("set5")); await p.waitForSelector("#set-words .word-row"); const c = await dau(p); if (c.dong !== 2 || !c.nut || c.tran > 0 || c.mo !== "false") L.push("viết liền: " + JSON.stringify(c));
    await p.evaluate(() => { mySets.find(s => s.id === "set4").title = "Unit 4"; return openSet("set4"); }); const d = await dau(p); if (d.nut || d.dong !== 1) L.push("tên ngắn: " + JSON.stringify(d));
  });
  em("D4 NB6: màn chọn dạng / chọn thẻ — điện thoại bỏ đường dẫn, ‹ mang tên bộ một dòng, bấm vào tên là về bộ; máy tính giữ đường dẫn", { rong: 360, cao: 780, sua: datTen(TEN) }, async ({ p }, L) => {
    for (const [mo, v] of [["openModePicker()", "modes"], ["openFlashcardPicker()", "fcmodes"]]) {
      await p.setViewportSize({ width: 360, height: 780 }); await p.evaluate(() => openSet("set4")); await p.evaluate(mo); await cho(300);
      const xem = () => p.evaluate(v => { const n = document.querySelector(`#view-${v} .nut-ve`), t = n.querySelector(".ve-ten"), h = document.querySelector(`#view-${v} h1`); return { dan: document.getElementById("crumb").offsetHeight, rong: n.offsetWidth, cao: n.offsetHeight, ten: t?.offsetWidth ? t.textContent : "", dongTen: t?.offsetHeight, nhan: n.getAttribute("aria-label"), co: parseFloat(getComputedStyle(h).fontSize), tran: document.documentElement.scrollWidth - innerWidth }; }, v);
      const a = await xem(); if (a.dan || a.ten !== TEN || a.dongTen > 30 || a.rong < 300 || a.cao < 44 || !a.nhan.includes(TEN) || Math.abs(a.co - 24.8) > .3 || a.tran > 0) { L.push(v + ": " + JSON.stringify(a)); continue; }
      const h = await p.locator(`#view-${v} .nut-ve`).boundingBox(); await p.touchscreen.tap(h.x + h.width - 30, h.y + h.height / 2); await p.waitForFunction(() => curView === "set");
      await p.evaluate(mo); await p.setViewportSize({ width: 1366, height: 768 }); await cho(200); const m = await xem(); if (!m.dan || m.ten || m.rong !== 46 || m.cao !== 46) L.push(v + " máy tính: " + JSON.stringify(m));
    }
  });

  await chay();
};
if (require.main === module) chayRieng(module.exports);
