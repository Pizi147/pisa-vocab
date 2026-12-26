// ĐỢT 4 — trang em, bố cục NB2 · NB3 · NB6 (kế hoạch docs/superpowers/plans/2026-12-26-dot-4-bo-cuc.md, mockup thiet-ke/2026-12-26-dot-4/).
// Chromium thật trên web giả CÓ NHỚ. kiem-thu-mobile.js gọi khối này; chạy riêng: node kiem-thu/kiem-thu-d4-e.js ["NB2|NB6"]
const { dungCu, gomPhep, chayRieng, ngayVn, cho } = require("./kiem-thu-d1-e.js");

module.exports = async function ({ browser, APP, ghi, loc = null }) {
  const { moEm: moEmGoc, xongTrangChu, vaoBai, lich, traLoi, lamHet, man } = dungCu({ browser, APP });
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
  em("D4 NB3: cả 9 dạng — còn từ sai thì nút đậm là 'Làm lại …'; chỉ bỏ qua thì không gọi là sai; câu xem chữ không cộng; hết sai / hết lượt thì không có nút", { sua: DB => { lich({})(DB); DB.vocab_words.filter(w => w.set_id === "set4").forEach((w, i) => DB.word_synonyms.push({ id: "dn" + i, sense_id: "d" + w.id, synonym_text: "syn" + i })); } }, async ({ p }, L) => {
    const kq = await p.evaluate(async () => { const g = [sessionResults, getModeStatuses, sessionWrongWords], ra = [], dem = MODES_V3; switchView("session"); curSetId = "set4"; sessionWrongWords = async () => [];
      const xem = async (mode, r, xong = 1, them = {}) => { const st = {}; Object.keys(dem).forEach(m => st[m] = { completedToday: xong, completedTotal: 1 }); getModeStatuses = async () => st; sessionResults = async () => r;
        curSession = { id: "x", kind: "exercise", mode, round_no: xong, question_order: [{ word_id: "a" }, { word_id: null, xem_chu: "b" }], current_index: 2, ...them }; await renderDone();
        return [...document.querySelectorAll(".man-xong > .nut-hang button")].map(b => (b.classList.contains("btn-sun") ? "*" : "") + b.querySelector(".nut-chu").textContent + "|" + b.querySelector(".nut-phu").textContent); };
      for (const m of Object.keys(dem)) ra.push([m, !!dem[m].limited, await xem(m, { correct: 3, wrong: 3, skipped: 0, tu: { w41: "wrong", w42: "wrong" } })]);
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
    const r = await p.evaluate(async w => { await cancelSession(curSession.id); const x = await startExerciseSession(student.id, "set4", "matching_meaning", null, [w]); return x.empty ? "rỗng" : x.session.question_order.map(q => q.group.map(g => g.word_id || g.muon)); }, w)
      .catch(e => String(e)); if (!Array.isArray(r)) return L.push(String(r));
    if (r.length !== 1 || r[0].length < 4 || !r[0].includes(w)) L.push(JSON.stringify(r));
  });
  em("D4 NB3: từ nhiều nghĩa, sai một nghĩa rồi đúng nghĩa kia — vẫn là từ chưa đúng, số ở nút khớp 'Đọc lại'", KHONG_ON, async ({ p, W }, L) => {
    const w = W.DB.vocab_words.filter(x => x.set_id === "set4").slice(0, 3).map(x => x.id);
    [[w[0], "wrong"], [w[0], "correct"], [w[1], "skipped"], [w[1], "wrong"], [w[2], "correct"]].forEach(([word_id, result], i) => W.DB.question_attempts.push({ id: 910001 + i, student_id: "s1", session_id: "nhieu-nghia", word_id, exercise_kind: "meaning_mc", result, is_first_of_day: false, answered_at: new Date().toISOString() }));
    await p.evaluate(async () => { switchView("session"); curSetId = "set4"; curSession = { id: "nhieu-nghia", kind: "exercise", mode: "meaning_mc", round_no: 1, question_order: [{ word_id: "a" }], current_index: 1 }; await renderDone(); });
    await p.waitForSelector("#recap .word-row"); const n = await nutKq(p), d = await p.locator("#recap .word-row").count(); if (n[0].chu !== "Làm lại 2 từ sai" || d !== 2) L.push(`${n[0].chu} · Đọc lại ${d}`);
  });

  // nối hết các nhóm đang mở; sai(dòng) = true thì chọn từ ấy trước rồi bấm nhầm một nghĩa khác
  const noiHet = async (p, sai = () => false) => {
    for (let lan = 0; lan < 20; lan++) {
      const c = await p.evaluate(() => { const it = curSession.question_order[curSession.current_index]; return it && { i: curSession.current_index, n: curSession.question_order.length, g: it.group.map((g, k) => ({ w: g.word_id, m: g.muon, id: g.sense_id || `${g.word_id}#${k}` })) }; });
      if (!c) break; await p.waitForSelector(`#m-left [data-id="${c.g[0].id}"]:not(:disabled)`);
      for (const d of c.g) if (sai(d)) { await p.locator(`#m-left [data-id="${d.id}"]`).click(); await p.locator(`#m-right [data-id="${c.g.find(x => x.id !== d.id).id}"]`).click(); await cho(600); }
      for (const d of c.g) { await p.locator(`#m-left [data-id="${d.id}"]`).click(); await p.locator(`#m-right [data-id="${d.id}"]`).click(); }
      await p.waitForFunction(i => curSession.current_index > i, c.i); if (c.i + 1 >= c.n) break;
    }
    await p.waitForSelector(".man-xong .nut-hang button", { timeout: 15000 });
  };
  // set4: 3 từ đã học (bậc 2, chưa tới hạn), các từ khác chưa học; từ đầu có hai nghĩa
  const canhNoi = haiNghia => DB => { lich({})(DB); const w = DB.vocab_words.filter(x => x.set_id === "set4").map(x => x.id);
    w.slice(1, 4).forEach((id, i) => { const c = DB.srs_states.find(r => r.student_id === "s1" && r.word_id === id), m = { stage: 2, correct_days: 2, next_review_date: "2099-01-01", is_retired: false, self_retired: false }; if (c) Object.assign(c, m); else DB.srs_states.push({ id: "rn" + i, student_id: "s1", word_id: id, lapses: 0, last_result_date: null, ...m }); });
    if (haiNghia) DB.word_senses.push({ id: "nghia2", word_id: w[0], part_of_speech: "verb", definition: "nghĩa thứ hai của từ này", example_sentence: "", sort_order: 1 }); };
  const boNoi = W => W.DB.vocab_words.filter(x => x.set_id === "set4").map(x => x.id);
  em("D4 R1: Nối từ, từ sai có hai nghĩa — lượt làm lại hỏi cả hai nghĩa, mỗi nghĩa một nhóm đủ cặp, không báo 'chưa có câu mới'; từ mượn là từ em đã học", { sua: canhNoi(true) }, async ({ p, W }, L) => {
    const w = boNoi(W), r = await p.evaluate(async w => { curSetId = "set4"; const x = await startExerciseSession(student.id, "set4", "matching_meaning", null, [w]); return { rong: !!x.empty, thieu: x.outOfQ, nhom: x.session?.question_order.map(q => q.group.map(g => [g.word_id, g.sense_id, g.muon])) }; }, w[0]);
    if (r.rong || r.thieu?.length) return L.push(JSON.stringify(r)); const cua = r.nhom.flat().filter(g => g[0]);
    const nghia = W.DB.word_senses.filter(s => s.word_id === w[0]).map(s => s.id).sort(); if (nghia.length !== 2) L.push("dựng sai cảnh"); if (cua.map(g => g[1]).sort().join() !== nghia.join()) L.push("nghĩa được hỏi: " + cua.map(g => g[1]));
    if (r.nhom.some(n => n.length < 4 || !n.some(g => g[0]))) L.push("nhóm: " + r.nhom.map(n => n.length)); const muon = r.nhom.flat().filter(g => !g[0]).map(g => g[2]); if (muon.some(m => !w.slice(1, 4).includes(m))) L.push("mượn từ em chưa học: " + muon);
  });
  em("D4 R1: Nối từ, làm lại 6 từ — đủ 6 từ, không từ nào rơi khỏi bài", { sua: canhNoi(false) }, async ({ p, W }, L) => {
    const w = W.DB.vocab_words.filter(x => x.set_id === "set5").slice(3, 9).map(x => x.id); const r = await p.evaluate(async w => { curSetId = "set5"; const x = await startExerciseSession(student.id, "set5", "matching_meaning", null, w); return { thieu: x.outOfQ, nhom: x.session?.question_order.map(q => q.group.map(g => g.word_id)) }; }, w);
    if (r.thieu.length || r.nhom.flat().filter(Boolean).sort().join() !== [...w].sort().join() || r.nhom.some(n => n.length < 3)) L.push(JSON.stringify(r));
  });
  em("D4 R2: Nối từ, làm lại 1 từ sai — từ mượn không ghi lượt trả lời, không đổi bậc / lịch / số từ mới; nối nhầm từ mượn cũng không thành từ sai", { sua: canhNoi(false) }, async ({ p, W }, L) => {
    await vaoBai(p, "Nối từ — nghĩa"); const w = await p.evaluate(() => curSession.question_order[0].group[0].word_id); let da = false; await noiHet(p, d => d.w === w && !da && (da = true));
    if ((await nutKq(p))[0]?.chu !== "Làm lại 1 từ sai") return L.push("dựng sai cảnh: " + JSON.stringify(await nutKq(p)));
    // về cảnh "hôm sau, bộ có từ chưa học": lượt trả lời đầu ngày chưa có, vài từ bậc 0
    const la = W.DB.question_attempts.filter(a => a.student_id === "s1"); la.forEach(a => { a.answered_at = new Date(Date.now() - 2 * 864e5).toISOString(); a.is_first_of_day = false; });
    const khac = () => JSON.stringify(W.DB.srs_states.filter(x => x.student_id === "s1" && x.word_id !== w).map(x => [x.word_id, x.stage, x.next_review_date, x.correct_days, x.lapses]).sort()), cu = khac(), n0 = W.DB.question_attempts.length;
    await p.locator(".man-xong .btn-sun").click(); await p.waitForSelector(".match-grid"); if (await p.locator("#m-left .match-item").count() < 4) L.push("không đủ cặp"); let nham = 0;
    await noiHet(p, d => !d.w && !nham++); if (!nham) L.push("dựng sai cảnh: không có từ mượn");
    const moi = W.DB.question_attempts.slice(n0).map(a => a.word_id); if (moi.join() !== w) L.push(`ghi lượt cho ${moi}, đáng lẽ ${w}`); if (khac() !== cu) L.push("từ khác bị đổi lịch / bậc");
    const t = (await p.locator(".man-xong .kq-so").innerText()).replace(/\s+/g, " "); if (!/^1 đúng 0 sai 0 bỏ qua/.test(t)) L.push("số: " + t); if ((await nutKq(p)).some(x => /Làm lại/.test(x.chu))) L.push("nối nhầm từ mượn mà đòi làm lại");
    const ss = W.DB.study_sessions.filter(s => s.mode === "matching_meaning" && s.student_id === "s1").pop(); if (ss.status !== "completed") L.push("buổi chưa đóng: " + ss.status);
  });

  const phuNut = async (p, tu, mode = "matching_meaning") => p.evaluate(async ([tu, mode]) => { const goc = sessionResults, gw = sessionWrongWords; sessionResults = async () => ({ correct: 0, wrong: tu.length, skipped: 0, tu: Object.fromEntries(tu.map(w => [w, "wrong"])) }); sessionWrongWords = async () => [];
    switchView("session"); curSession = { id: "x", kind: "exercise", mode, round_no: 1, question_order: [{ group: [] }], current_index: 1 }; await renderDone(); sessionResults = goc; sessionWrongWords = gw; const phu = document.querySelector(".man-xong .nut-phu").textContent;
    const x = await startExerciseSession(student.id, curSetId, mode, null, tu), muon = x.session.question_order.some(q => q.group.some(g => g.muon)); await cancelSession(x.session.id); return { phu, muon }; }, [tu, mode]);
  em("D4 R4: dòng phụ của nút làm lại Nối từ đúng việc thật — có mượn từ thì ghi 'Kèm vài từ khác…', không mượn thì 'Chỉ hỏi lại từ chưa đúng'", { sua: DB => { lich({})(DB); DB.word_senses.push({ id: "n503", word_id: "w503", part_of_speech: "verb", definition: "nghĩa hai", example_sentence: "", sort_order: 1 }, { id: "n503b", word_id: "w503", part_of_speech: "adj", definition: "nghĩa ba", example_sentence: "", sort_order: 2 }); } }, async ({ p }, L) => {
    await p.evaluate(() => openSet("set5")); await p.waitForSelector("#set-words .word-row"); const KEM = "Kèm vài từ khác cho đủ cặp nối", CHI = "Chỉ hỏi lại từ chưa đúng", b = n => Array.from({ length: n }, (_, i) => "w5" + String(i + 4).padStart(2, "0"));
    for (const [ten, tu, muon] of [["1 từ", b(1), true], ["3 từ", b(3), true], ["4 từ", b(4), false], ["6 từ", b(6), false], ["4 từ, một từ ba nghĩa", ["w503", ...b(3)], true]]) { const r = await phuNut(p, tu); if (r.muon !== muon) L.push(`${ten}: mượn ${r.muon}`); if (r.phu !== (r.muon ? KEM : CHI)) L.push(`${ten}: mượn ${r.muon} mà ghi "${r.phu}"`); }
    // vừa tải lại trang giữa bài: máy chưa cầm gói bộ, vẫn phải nói đúng
    await p.evaluate(() => { curBundle = null; }); const r = await phuNut(p, ["w503", ...b(3)]); if (r.phu !== KEM) L.push("chưa có gói bộ: " + r.phu);
  });
  em("D4 R5: Nối từ lượt thường, bộ 6 / 11 / 16 từ — đủ mọi từ, nhóm 2–5 cặp, không báo 'chưa có câu mới'; trùng nghĩa vẫn không chung nhóm", KHONG_ON, async ({ p, W }, L) => {
    const goc = W.DB.vocab_words.filter(x => x.set_id === "set5").map(x => x.id);
    for (const n of [6, 11, 16]) { W.DB.vocab_words.forEach(x => { const i = goc.indexOf(x.id); if (i >= 0) x.set_id = i < n ? "set5" : "bo-ngoai"; }); await p.reload(); await xongTrangChu(p);
      const r = await p.evaluate(async () => { curSetId = "set5"; const x = await startExerciseSession(student.id, "set5", "matching_meaning"); await cancelSession(x.session.id); return { thieu: x.outOfQ, nhom: x.session.question_order.map(q => q.group.map(g => g.word_id)) }; });
      const co = r.nhom.map(g => g.length); if (r.thieu.length || r.nhom.flat().sort().join() !== goc.slice(0, n).sort().join() || co.some(c => c < 2 || c > 5) || Math.max(...co) - Math.min(...co) > 1) L.push(`${n} từ: ${co.join("+")}, rơi ${r.thieu}`); }
    // chia nhóm thuần: mọi cỡ 3–23, có từ hai nghĩa và từ trùng nghĩa, mọi thứ tự xoay
    const loi = await p.evaluate(() => { const ra = []; const w = (i, ds) => ({ id: "a" + i, term: "t" + i, word_senses: ds.map((d, k) => ({ id: `s${i}_${k}`, part_of_speech: "n" + k, definition: d, word_synonyms: [] })) });
      for (let n = 3; n <= 23; n++) for (const kieu of ["thuong", "hai", "trung"]) for (let x = 0; x < n; x++) { let ds = Array.from({ length: n }, (_, i) => w(i, kieu === "hai" && i < n / 3 ? ["d" + i, "e" + i] : [kieu === "trung" && i < n / 3 ? "to lớn" : "d" + i])); ds = ds.slice(x).concat(ds.slice(0, x));
        const it = buildMatchingItems(ds, "matching_meaning"), g = it.map(q => q.group), tong = ds.flatMap(y => y.word_senses).length; if (it.khongXep.length || g.flat().length !== tong || new Set(g.flat().map(y => y.sense_id)).size !== tong) ra.push(`${kieu} ${n}/${x}: rơi ${it.khongXep}`);
        if (g.some(y => y.length < 2 || y.length > 5 || new Set(y.map(z => z.word_id)).size !== y.length || new Set(y.map(z => z.right)).size !== y.length || y.some(z => "_s" in z))) ra.push(`${kieu} ${n}/${x}: nhóm hỏng`); }
      const ba = buildMatchingItems([0, 1, 2].map(i => w(i, ["to lớn"])), "matching_meaning"); if (ba.length || ba.khongXep.length !== 3) ra.push("ba từ cùng nghĩa: phải nói ra cả ba"); return ra.slice(0, 5); }); L.push(...loi);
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

  // ---------- sau người dùng thử (v203) ----------
  const nhanDang = p => p.evaluate(() => Object.fromEntries([...document.querySelectorAll("#mode-buttons .mode-card, #mode-buttons .mode-dong")].map(e => [e.querySelector(".m-name").textContent.replace(/\s+/g, " "), e.querySelector(".m-status")?.textContent.trim() || ""])));
  const luotXong = (mode, set_id, n) => DB => { for (let i = 0; i < n; i++) DB.study_sessions.push({ id: `lx-${mode}-${i}`, student_id: "s1", kind: "exercise", mode, set_id, status: "completed", round_no: i + 1, session_date: ngayVn(0), created_at: new Date().toISOString(), question_order: [], current_index: 0, state: {} }); };
  em("D4 U1: nhãn lượt ở màn chọn dạng — dạng không có bài, dạng chưa làm lượt nào thì không ghi; đã làm thì ghi đúng số lượt, cả dạng không giới hạn; đủ 3 lượt thì 'hết lượt hôm nay'", { sua: DB => { lich({})(DB); luotXong("cloze_mc", "set1", 1)(DB); luotXong("meaning_mc", "set1", 4)(DB); luotXong("cloze_type", "set2", 3)(DB); } }, async ({ p }, L) => {
    const xem = async b => { await p.evaluate(b => openSet(b).then(() => openModePicker()), b); await p.waitForSelector("#mode-buttons .mode-dong"); return nhanDang(p); };
    const co = await p.evaluate(async () => { const g = await loadSetBundle(student.id, "set1"); return coCauChoDang(g.words, "cloze_mc") && !coCauChoDang((await loadSetBundle(student.id, "set4")).words, "cloze_mc"); }); if (!co) return L.push("dựng sai cảnh");
    const a = await xem("set1"); if (a["Điền từ vào câu"] !== "đã làm 1/3 lượt hôm nay" || a["Chọn nghĩa đúng"] !== "đã làm 4 lượt hôm nay" || a["Điền từ — tự gõ"] || a["Nghe rồi viết"]) L.push("set1: " + JSON.stringify(a));
    const b = await xem("set4"); if (Object.values(b).some(Boolean)) L.push("bộ mới: " + JSON.stringify(b)); const c = await xem("set2"); if (c["Điền từ — tự gõ"] !== "hết lượt hôm nay") L.push("set2: " + JSON.stringify(c));
  });
  const thieuCau = (p, ds) => p.evaluate(ds => { const cu = startExerciseSession; startExerciseSession = async (...a) => ({ ...await cu(...a), outOfQ: ds }); }, ds);
  const dongBao = p => p.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), o = document.getElementById("bai-bao"), c = getComputedStyle(o); return { chu: o.textContent, dong: Math.round(o.offsetHeight / parseFloat(c.lineHeight)), tren: o.getBoundingClientRect().top, duoi: o.getBoundingClientRect().bottom, dau: r(".bai-dau").bottom, de: r(".the-de").top, dai: document.documentElement.scrollHeight - innerHeight, mau: c.color, phu: getComputedStyle(document.getElementById("session-label")).color, toast: !!document.querySelector("#toast.show") }; });
  em("D4 U2: 360×640, vào bài có từ thiếu câu — dòng báo nằm giữa đầu bài và đề, không đè đáp án, không phải màu lỗi, còn đủ tên hai từ; sang câu sau thì mất", { rong: 360, cao: 640, ...KHONG_ON }, async ({ p }, L) => {
    await thieuCau(p, ["arid", "adapt"]); await vaoBai(p); await p.waitForSelector("#btn-skip"); const r = await dongBao(p);
    if (r.chu !== "Chưa có câu mới cho arid, adapt. Em nhắn thầy/cô thêm câu, hoặc thử dạng khác" || r.dong > 2 || r.tren < r.dau || r.duoi > r.de || r.mau !== r.phu || r.toast || r.dai > 0) L.push(JSON.stringify(r));
    await traLoi(p); await p.waitForFunction(() => curSession.current_index === 1 && document.querySelector(".choice:not(:disabled)")); if ((await dongBao(p)).chu) L.push("câu sau vẫn còn");
  });
  for (const [rong, cao] of [[360, 640], [1366, 768]]) em(`D4 U10: ${rong}×${cao} — 12 từ thiếu câu, 3 từ rất dài: báo tối đa 2 dòng; lời báo nổi trong bài và flashcard nằm dưới hàng ✕, không đè nút ✕, thanh tiến độ, đáp án`, { rong, cao, ...KHONG_ON }, async ({ p }, L) => {
    await thieuCau(p, ["deinstitutionalization", "counterproductive", "environmentally friendly", ...Array.from({ length: 9 }, (_, i) => "tu" + i)]); await vaoBai(p); await p.waitForSelector("#btn-skip"); const r = await dongBao(p);
    if (!/^Chưa có câu mới cho .*(12 từ|\+1[01] từ)\. Em nhắn/.test(r.chu) || r.dong > 2 || r.tren < r.dau || r.duoi > r.de || r.toast || (rong < 700 && r.dai > 0)) L.push(JSON.stringify(r));
    const noi = async (khung, chan) => { await p.evaluate(() => toast("Tiếp tục lượt đang làm dở của em")); await cho(400); const t = await p.evaluate(([k, c]) => { const q = s => document.querySelector(s)?.getBoundingClientRect(), t = q("#toast"), x = q(k + " .nut-thoat"), d = q(k + " .bai-dau"), y = document.elementFromPoint(x.left + x.width / 2, x.top + x.height / 2); return { tren: t.top, duoi: t.bottom, dau: d.bottom, chan: q(c).top, x: !!y.closest(".nut-thoat") }; }, [khung, chan]);
      if (t.tren < t.dau || t.duoi > t.chan || !t.x) L.push(khung + " " + JSON.stringify(t)); };
    await noi("#view-session", ".choice"); await p.evaluate(() => { bangCanhBao("thu", "Chưa lưu được dấu ngày học hôm nay.", () => {}); }); await noi("#view-session", ".choice"); await p.evaluate(() => xoaCanhBao("thu"));
    await p.locator("#view-session .nut-thoat").click(); await p.waitForFunction(() => curView !== "session"); const b = await p.evaluate(() => { const t = document.getElementById("toast").getBoundingClientRect(); return t.height; }); if (b > 120) L.push("ra khỏi bài lời báo bị kéo dài " + b);
    await p.evaluate(() => openSet("set4").then(() => openFlashcard("meaning"))); await p.waitForSelector("#fc-card"); await noi("#view-flashcard", ".fc-nut");
  });
  em("D4 U9: Điền từ vào câu làm một lượt đúng hết — màn chọn dạng vẫn ghi 'đã làm 1/3 lượt hôm nay' dù kho hết câu mới", { sua: DB => { lich({})(DB); const cau = DB.questions.filter(q => DB.vocab_words.some(w => w.id === q.word_id && w.set_id === "set1")); cau.forEach((q, i) => DB.question_attempts.push({ id: 930001 + i, student_id: "s1", session_id: "lx-cloze_mc-0", word_id: q.word_id, question_id: q.id, exercise_kind: "cloze_mc", result: "correct", is_first_of_day: false, answered_at: new Date().toISOString() })); luotXong("cloze_mc", "set1", 1)(DB); } }, async ({ p }, L) => {
    await p.evaluate(() => openSet("set1").then(() => openModePicker())); await p.waitForSelector("#mode-buttons .mode-dong"); if (await p.evaluate(async () => coCauChoDang((await loadSetBundle(student.id, "set1")).words, "cloze_mc"))) return L.push("dựng sai cảnh: vẫn còn câu mới");
    const a = await nhanDang(p); if (a["Điền từ vào câu"] !== "đã làm 1/3 lượt hôm nay") L.push(JSON.stringify(a));
  });
  em("D4 U3: máy 390×640 — bấm đúp nhanh vào đáp án 4 không trúng nút Tiếp; nửa giây sau bấm Tiếp thì ăn, phím Enter ăn ngay", { ...KHONG_ON, cao: 640 }, async ({ p }, L) => {
    await vaoBai(p); await p.evaluate(() => { const it = curSession.question_order[curSession.current_index]; const k = it.correct; [it.options[0], it.options[k]] = [it.options[k], it.options[0]]; it.correct = 0; renderQuestion(); });
    const b = await p.locator(".choice").nth(3).boundingBox(), x = b.x + b.width - 40, y = b.y + b.height / 2; await p.touchscreen.tap(x, y); await p.waitForSelector("#btn-next");
    const n = await p.locator("#btn-next").boundingBox(), giua = [n.x + n.width / 2, n.y + n.height / 2]; await p.touchscreen.tap(...giua); await cho(150); if (!await p.locator("#btn-next").count()) return L.push("cú bấm thứ hai trúng Tiếp, mất phần xem đáp án");
    await cho(500); await p.touchscreen.tap(...giua); await cho(200); if (await p.locator("#btn-next").count()) L.push("nửa giây sau bấm Tiếp không ăn");
    await p.waitForSelector(".choice:not(:disabled)"); await traLoi(p, false); await p.waitForSelector("#btn-next"); await p.keyboard.press("Enter"); await cho(200); if (await p.locator("#btn-next").count()) L.push("Enter không ăn");
  });
  em("D4 U4: dòng dưới nút Tiếp — điện thoại luôn ghi 'chạm màn hình' kể cả máy khai có chuột, ghi '5 giây'; ở 360px đứng gọn một dòng nên đáp án không nhích, cả khi đã dừng", { ...KHONG_ON, rong: 360, cao: 780 }, async ({ p }, L) => {
    await vaoBai(p); const truoc = (await o(p)).ch; await p.evaluate(() => { const g = matchMedia.bind(window); window.matchMedia = q => /^\(hover: none\)$/.test(q) ? { matches: false } : g(q); }); await traLoi(p, false); await p.waitForSelector("#btn-next");
    const t = await p.locator(".ph-dem").innerText(); if (!/^Tự chuyển sau \d giây — chạm màn hình để dừng$/.test(t)) L.push(t);
    const cao = () => p.locator(".ph-dem").evaluate(e => e.offsetHeight); if (await cao() > 26) L.push("đếm ngược xuống hai dòng"); if ((await o(p)).ch !== truoc) L.push(`đáp án nhích ${truoc} → ${(await o(p)).ch}`);
    await p.touchscreen.tap(180, 200); await p.waitForFunction(() => /^Đã dừng/.test(document.querySelector(".ph-dem").textContent)); if (await cao() > 26 || (await o(p)).ch !== truoc) L.push("dừng xong thì nhích");
  });
  em("D4 U5: 'Bỏ qua (tính là chưa nhớ)' và 'Hủy lượt này' chữ 16px; 'Hủy lượt này' cách 'Làm tiếp' ít nhất 8px", { ...KHONG_ON, rong: 360, cao: 780 }, async ({ p }, L) => {
    await vaoBai(p, "Gõ từ theo nghĩa"); const co = s => p.evaluate(s => Math.min(...[...document.querySelectorAll(s)].map(e => parseFloat(getComputedStyle(e).fontSize))), s); if (await co("#btn-skip, #btn-skip .nho") < 16) L.push("Bỏ qua " + await co("#btn-skip, #btn-skip .nho"));
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) L.push("tràn ngang"); await traLoi(p); await p.waitForFunction(() => curSession.current_index === 1); await p.evaluate(() => { confirmExit(); return openSet("set4").then(() => openModePicker()); }); await p.waitForSelector("#mode-buttons .noi .m-cancel");
    if (await co(".m-cancel") < 16) L.push("Hủy lượt này " + await co(".m-cancel")); const kc = await p.evaluate(() => { const a = document.querySelector(".noi .m-cancel").getBoundingClientRect(), b = document.querySelector(".noi .m-nut").getBoundingClientRect(); return Math.max(b.top - a.bottom, a.top - b.bottom); }); if (kc < 8) L.push("cách " + kc);
  });
  em("D4 U8: ⌄ tên bộ cùng dáng nút ‹ (tròn, có viền, ≥ 44px, sáng và tối); 360px tên dạng không bẻ giữa 'tự gõ'", { rong: 360, cao: 780, toi: true, sua: DB => { datTen(TEN)(DB); luotXong("cloze_type", "set1", 1)(DB); } }, async ({ p }, L) => {
    await p.evaluate(() => openSet("set4")); await p.waitForSelector(".nut-xem-ten:not([hidden])"); const r = await p.evaluate(() => [".nut-xem-ten", "#view-set .nut-ve"].map(s => { const c = getComputedStyle(document.querySelector(s)); return [c.borderTopColor, c.borderTopWidth, c.color, c.borderRadius].join("|"); })); if (r[0] !== r[1]) L.push(r.join(" ≠ "));
    const n = await p.locator(".nut-xem-ten").boundingBox(); if (n.width < 44 || n.height < 44 || n.x + n.width > 346.5) L.push(JSON.stringify(n));
    await p.evaluate(() => openSet("set1").then(() => openModePicker())); await p.waitForSelector("#mode-buttons .mode-dong"); const g = await p.evaluate(() => { const e = [...document.querySelectorAll(".m-name")].find(x => /tự\sgõ/.test(x.textContent)), t = e.firstChild, i = t.data.search(/tự\sgõ/), y = k => { const q = document.createRange(); q.setStart(t, k); q.setEnd(t, k + 1); return Math.round(q.getBoundingClientRect().top); }; return [y(i), y(i + 3)]; }); if (g[0] !== g[1]) L.push("bẻ giữa 'tự gõ'");
  });

  await chay();
};
if (require.main === module) chayRieng(module.exports);
