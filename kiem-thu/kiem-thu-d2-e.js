// ĐỢT 2 SAU RÀ SOÁT 25/12 — trang em, số khớp nhau (kế hoạch docs/superpowers/plans/2026-12-25-dot-2-so-khop.md, Session E).
// Chromium thật trên web giả CÓ NHỚ. kiem-thu-mobile.js gọi khối này; chạy riêng: node kiem-thu/kiem-thu-d2-e.js ["A19|B1"]
const { dungCu, gomPhep, chayRieng, ngayVn, cho } = require("./kiem-thu-d1-e.js");

module.exports = async function ({ browser, APP, ghi, loc = null }) {
  const { moEm: moEmGoc, xongTrangChu, vanHoc, vaoBai, toast, xoaToast, man, lich, traLoi, lamHet } = dungCu({ browser, APP });
  const moEm = async o => { const M = await moEmGoc(o); M.p.setDefaultTimeout(10000); return M; };
  const { em, chay } = gomPhep({ moEm, ghi, loc });
  const srs = (DB, w) => DB.srs_states.find(r => r.student_id === "s1" && r.word_id === w);
  const chu = (p, sel) => p.locator(sel).first().innerText().then(t => t.replace(/\s+/g, " ").trim());

  // ---------- E1 · đếm từ một luật ----------
  // Trang chủ: { mã bộ: { so: "4/4", mo: chữ mô tả của thanh, nut } }
  const soTrangChu = p => p.evaluate(() => Object.fromEntries([...document.querySelectorAll("#sets-list .set-card")].map(c =>
    [c.getAttribute("onclick").match(/'(.+)'/)[1], { so: c.querySelector(".sc-bar b").textContent, mo: c.querySelector(".sc-bar").title, nut: c.querySelector(".sc-vao").textContent.trim(), nhan: c.querySelector(".sc-tags")?.textContent.replace(/\s+/g, " ").trim() || "" }])));
  const moTienDo = async p => { await p.locator("#nav-progress").click(); await p.waitForFunction(() => document.querySelector("#pg-tiles .tile") && !document.querySelector("#pg-body [aria-busy]"), null, { timeout: 15000 }); };
  const soTienDo = p => p.evaluate(() => { const g = o => (o?.textContent || "").replace(/\s+/g, " ").trim();
    return { o: g(document.querySelector("#pg-tiles .tile.mint")), dem: g(document.getElementById("pg-count")),
      bo: Object.fromEntries([...document.querySelectorAll('#pg-body [data-key^="s:"]')].map(d => [d.dataset.key.slice(2), g(d.querySelector("summary"))])) }; });
  const moBo = async (p, bo) => { await p.evaluate(b => openSet(b), bo); await p.waitForSelector("#set-words .word-row"); };
  // Ba chỗ cùng số "đã học / tổng" cho mọi bộ được giao. chuaHoc: bộ chưa học từ nào (Tiến độ không liệt kê)
  const baCho = async (p, L, mong) => {
    const nha = await soTrangChu(p); for (const [b, s] of Object.entries(mong)) if (nha[b]?.so !== s) L.push(`Trang chủ ${b}: ${nha[b]?.so}, đúng là ${s}`);
    for (const [b, s] of Object.entries(mong)) { await moBo(p, b); const t = await chu(p, "#set-tien-do"); if (!t.startsWith(s + " từ đã học")) L.push(`chi tiết ${b}: ${t}`); }
    await moTienDo(p); const td = await soTienDo(p);
    let hoc = 0, tong = 0;
    for (const [b, s] of Object.entries(mong)) { const [h, n] = s.split("/").map(Number); hoc += h; tong += n;
      if (h ? !td.bo[b]?.includes(s + " từ đã học") : td.bo[b]) L.push(`Tiến độ ${b}: ${td.bo[b]}, đúng là ${s}`); }
    if (!td.o.includes(`đã học ${hoc}/${tong} từ`)) L.push(`ô Từ nhớ tốt: ${td.o} — đúng là đã học ${hoc}/${tong}`);
    if (!td.dem.endsWith(`/${hoc} từ đã học`)) L.push(`dòng đếm: ${td.dem}, đúng là ${hoc}`);
    const so = re => +(td.o.match(re) || [0, 0])[1], yeu = so(/(\d+) từ còn yếu/), dang = so(/(\d+) từ đang học/);
    if (yeu > dang) L.push(`còn yếu ${yeu} > đang học ${dang}`);
    return td;
  };
  em("D2 A19: Trang chủ, chi tiết bộ, Tiến độ cùng số 'đã học / tổng'; bộ có từ đã cho nghỉ vẫn hiện ở Tiến độ; 'còn yếu' ≤ 'đang học'", {}, async ({ p }, L) => {
    await baCho(p, L, { set1: "4/4", set2: "1/1", set4: "0/5", set5: "20/20" });
    // từ đã cho nghỉ nằm trong bộ của nó, có nút Học lại
    await p.locator('#pg-body [data-key="s:set2"] > summary').click();
    if (!/đã cho nghỉ/.test(await chu(p, '#pg-body [data-key="w:w5"]')) || (await p.locator('#pg-body [data-key="w:w5"] [data-menu-tu]').click(), !await p.locator('#pg-body [data-key="w:w5"]').getByText("Học lại").isVisible())) L.push("dòng từ đã nghỉ: " + await chu(p, '#pg-body [data-key="w:w5"]'));
  });
  em("D2 A19: bộ mới trễ hạn (máy đẩy từ vào bài ôn, em chưa làm) → Tiến độ và Trang chủ cùng ghi chưa học", { sua: DB => { DB.vocab_set_assignments.find(a => a.id === "a4c1").deadline = ngayVn(-1); } }, async ({ p, W }, L) => {
    if (!srs(W.DB, "w41")?.auto_qua_han) { await cho(1500); if (!srs(W.DB, "w41")?.auto_qua_han) L.push("dựng sai cảnh: máy chưa đẩy từ"); }
    await baCho(p, L, { set1: "4/4", set2: "1/1", set4: "0/5", set5: "20/20" });
  });
  em("D2 A19: bộ chung em chỉ xem thẻ → KHÔNG tính 'đã học', không làm tổng từ của em phình ra", { sua: DB => DB.flashcard_marks.push({ id: "f9", student_id: "s1", word_id: "w6", self_rating: "normal" }, { id: "f8", student_id: "s1", word_id: "w41", self_rating: "normal" }) }, async ({ p }, L) => {
    const nha = await soTrangChu(p); if (nha.set3.so !== "0/1") L.push("Trang chủ bộ chung: " + nha.set3.so);
    const td = await baCho(p, L, { set1: "4/4", set2: "1/1", set4: "0/5", set5: "20/20" }); if (td.bo.set3) L.push("Tiến độ kê bộ chung: " + td.bo.set3);
  });
  em("D2 A19: bộ có hạn, 1 từ thầy cho nghỉ từ lâu + 4 từ chưa đụng → 1/5 ở mọi chỗ, không phải 2/5", { sua: DB => DB.srs_states.push({ id: "r41", student_id: "s1", word_id: "w41", stage: 2, correct_days: 1, lapses: 0, is_retired: true, self_retired: false, next_review_date: ngayVn(3), last_result_date: ngayVn(-200) }) }, async ({ p }, L) => {
    await baCho(p, L, { set1: "4/4", set2: "1/1", set4: "1/5", set5: "20/20" });
  });
  em("D2 B1: từ đã học rồi xin nghỉ vẫn tính 'đã học', 'chờ duyệt' ghi riêng ở cả ba chỗ; từ đã cho nghỉ không gọi là 'đang học'", { sua: DB => Object.assign(srs(DB, "w500"), { is_retired: true, self_retired: true }) }, async ({ p }, L) => {
    const nha = await soTrangChu(p);
    if (nha.set5.nut !== "Xem lại") L.push("nút bộ Health: " + nha.set5.nut); if (!/1 chờ duyệt/.test(nha.set5.mo)) L.push("Trang chủ: " + nha.set5.mo);
    if (/đang học/.test(nha.set2.mo) || !/1 đã cho nghỉ/.test(nha.set2.mo)) L.push("bộ chỉ có từ đã nghỉ: " + nha.set2.mo);
    await moBo(p, "set5"); if (!/1 chờ duyệt/.test(await chu(p, "#set-tien-do"))) L.push("chi tiết: " + await chu(p, "#set-tien-do"));
    const td = await baCho(p, L, { set1: "4/4", set2: "1/1", set4: "0/5", set5: "20/20" });
    if (!/1 chờ duyệt/.test(td.bo.set5) || !/2 từ chờ duyệt/.test(td.o)) L.push("Tiến độ: " + td.bo.set5 + " · " + td.o);
  });
  em("D2 B3: thầy chưa duyệt → em rút được lời xin nghỉ ở bộ từ, từ về đúng như cũ, thầy hết thấy việc chờ duyệt", {}, async ({ p, W }, L) => {
    const r = srs(W.DB, "w3"), cu = { ...r }; await moBo(p, "set1"); const dong = p.locator('#set-words [data-tu="w3"]');
    if (!/chờ thầy\/cô duyệt/i.test(await dong.innerText())) L.push("dòng từ không ghi chờ duyệt");
    await dong.locator("[data-menu-tu]").click(); await dong.getByRole("menuitem", { name: "Rút lời xin nghỉ" }).click(); await cho(900);
    if (r.self_retired || r.is_retired || r.stage !== cu.stage || r.next_review_date !== cu.next_review_date) L.push("kho: " + JSON.stringify(r));
    if (!/rút lời xin nghỉ/i.test(await toast(p))) L.push("toast: " + await toast(p));
    await dong.locator("[data-menu-tu]").click(); if (!await dong.getByRole("menuitem", { name: "Xin nghỉ từ này" }).count()) L.push("rút xong không xin lại được");
    // xin lại rồi rút ở Tiến độ
    await dong.getByRole("menuitem", { name: "Xin nghỉ từ này" }).click(); await cho(900); if (!r.self_retired) L.push("xin lại không ghi");
    await moTienDo(p); await p.locator('#pg-body [data-key="s:set1"] > summary').click(); await p.locator('#pg-body [data-key="w:w3"] [data-menu-tu]').click(); await p.locator('#pg-body [data-key="w:w3"]').getByText("Rút lời xin nghỉ").click(); await cho(1200);
    if (r.self_retired || r.is_retired) L.push("rút ở Tiến độ không ghi"); if (/chờ duyệt/.test((await soTienDo(p)).o)) L.push("ô còn ghi chờ duyệt");
    if (!await p.locator('#pg-body [data-key="s:set1"]').evaluate(d => d.open)) L.push("rút xong bộ đang mở bị gập");
  });
  em("D2 B3: thầy duyệt đúng lúc em bấm rút → từ vẫn nghỉ, web nói thật", {}, async ({ p, W }, L) => {
    const r = srs(W.DB, "w3"); await moBo(p, "set1"); const dong = p.locator('#set-words [data-tu="w3"]'); await dong.locator("[data-menu-tu]").click();
    r.self_retired = false; await dong.getByRole("menuitem", { name: "Rút lời xin nghỉ" }).click(); await cho(900);
    if (!r.is_retired) L.push("rút đè lên quyết định của thầy"); if (!/đã duyệt/.test(await toast(p))) L.push("toast: " + await toast(p));
    if (!/đã cho nghỉ/.test(await dong.innerText())) L.push("dòng từ: " + (await dong.innerText()).slice(0, 80));
  });
  em("D2 B3: mất mạng lúc rút → báo chưa gửi được, từ vẫn chờ duyệt", {}, async ({ p, W, mang }, L) => {
    await moBo(p, "set1"); const dong = p.locator('#set-words [data-tu="w3"]'); await dong.locator("[data-menu-tu]").click(); mang.kieu = "mat";
    await dong.getByRole("menuitem", { name: "Rút lời xin nghỉ" }).click(); await cho(900);
    if (!srs(W.DB, "w3").self_retired) L.push("kho đổi"); if (!/mất kết nối mạng/.test(await toast(p))) L.push("toast: " + await toast(p));
  });

  // ---------- E2 · chuỗi và bài hôm nay nói đúng ----------
  const khoi = p => chu(p, "#goal-card"), veNha = async p => { await p.evaluate(() => showHome()); await xongTrangChu(p); };
  // dấu xong ôn của em: chỉ còn đúng những ngày này (lệch so với hôm nay)
  const dauNgay = (DB, ngay) => { DB.study_sessions.splice(0, DB.study_sessions.length, ...ngay.map(n => ({ id: "dn" + n, student_id: "s1", kind: "flow", status: "completed", session_date: ngayVn(n) }))); };
  const chiLam = (DB, ngay) => { for (let i = DB.question_attempts.length - 1; i >= 0; i--) if (DB.question_attempts[i].student_id === "s1") DB.question_attempts.splice(i, 1);
    ngay.forEach((n, k) => DB.question_attempts.push({ id: 900000 + k, student_id: "s1", session_id: "x" + n, word_id: "w501", question_id: null, exercise_kind: "meaning_mc", result: "correct", is_first_of_day: true, answered_at: new Date(Date.now() + n * 864e5).toISOString() })); };
  em("D2 B6: ngày được giữ chuỗi ghi 'mỗi 7 ngày được giữ 1 lần', không ghi 'mỗi tuần 1 ngày'", { sua: DB => { dauNgay(DB, [-6, -5, -3, -2, -1]); chiLam(DB, [-6, -5, -3, -2, -1]); } }, async ({ p }, L) => {
    const t = await khoi(p); if (!/được giữ chuỗi \(mỗi 7 ngày được giữ 1 lần\)/.test(t) || /mỗi tuần/.test(t)) L.push(t);
  });
  for (const [ten, lam, mong] of [["nghỉ", [-6, -5, -3, -2], /Hôm qua em nghỉ, mà 7 ngày qua đã được giữ chuỗi 1 lần rồi nên chuỗi tính lại từ đầu/], ["làm dở", [-6, -5, -3, -2, -1], /Hôm qua em chưa xong phần ôn, mà 7 ngày qua đã được giữ chuỗi 1 lần rồi nên chuỗi tính lại từ đầu/]])
    em(`D2 B6: hụt ngày thứ hai trong 7 ngày (${ten}) → chuỗi đứt và nói lý do`, { sua: DB => { dauNgay(DB, [-6, -5, -3, -2]); chiLam(DB, lam); } }, async ({ p }, L) => {
      const t = await khoi(p); if (!mong.test(t)) L.push(t); if (!/0 ngày/.test(await chu(p, "#chip-chuoi"))) L.push("dựng sai cảnh: " + await chu(p, "#chip-chuoi"));
    });
  const lamLuot1 = async (p, kq) => { await p.locator("#cta-main").click(); await p.waitForSelector("#session-area .the-de, #session-area .type-box");
    const daBo = new Set(); for (let i = 0; i < 40 && !await p.locator(".man-xong").count(); i++) {
      const w = await p.evaluate(() => curSession.question_order[curSession.current_index]?.word_id); if (!w) break;
      const vt = await p.evaluate(() => curSession.current_index), k = kq[w] || "dung"; daBo.add(w);
      if (k === "bo") await p.locator("#btn-skip").click(); else await traLoi(p, k === "dung");
      await p.waitForFunction(v => curSession.current_index > v, vt); if (k !== "dung") await p.locator("#btn-next").click();
      await p.waitForFunction(() => document.querySelector(".man-xong") || document.querySelector(".choice:not(:disabled), #type-input:not(:disabled)")); }
    await p.waitForSelector(".man-xong"); };
  em("D2 B7: đã làm 2/2 từ mà còn 1 từ Bỏ qua → 'Còn 1 từ em bỏ qua — làm lại để giữ chuỗi'", { sua: lich({ w1: 0, w2: 0 }) }, async ({ p }, L) => {
    await lamLuot1(p, { w1: "bo" }); await veNha(p); const t = await khoi(p);
    if (!/đã làm 2\/2 từ/.test(t) || !/Còn 1 từ em bỏ qua — làm lại để giữ chuỗi/.test(t)) L.push(t);
  });
  em("D2 A22: đã làm 3/3 từ mà nút còn đòi 2 từ → nói rõ 'còn 2 từ sai cần làm lại'; vừa sai vừa bỏ qua thì kể cả hai", { sua: lich({ w1: 0, w2: 0, w501: 0 }) }, async ({ p }, L) => {
    await lamLuot1(p, { w1: "sai", w2: "sai" }); await veNha(p); const t = await khoi(p);
    if (!/đã làm 3\/3 từ/.test(t) || !/còn 2 từ sai cần làm lại/i.test(t)) L.push(t); if (!/— 2 từ/.test(await chu(p, "#cta-main"))) L.push("nút: " + await chu(p, "#cta-main"));
    await lamLuot1(p, { w1: "sai", w2: "bo" }); await veNha(p); if (!/còn 1 từ sai và 1 từ em bỏ qua cần làm lại/i.test(await khoi(p))) L.push("lượt 2: " + await khoi(p));
  });
  em("D2 B8: đủ 3 lượt vẫn sai → màn kết quả có nút mờ 'Hết lượt hôm nay — mai ôn tiếp'", { sua: lich({ w1: 0 }) }, async ({ p }, L) => {
    for (let l = 0; l < 3; l++) { await lamLuot1(p, { w1: "sai" }); const n = await p.locator(".man-xong").getByRole("button", { name: "Hết lượt hôm nay — mai ôn tiếp" }).count(); if (n !== (l === 2 ? 1 : 0)) L.push(`lượt ${l + 1}: ${n} nút`); if (l < 2) await veNha(p); }
    if (!await p.getByRole("button", { name: "Hết lượt hôm nay" }).isDisabled()) L.push("nút bấm được");
  });
  em("D2 B9: từ đã trong bài hôm nay chỉ ghi 'ôn hôm nay' — không 'ôn tiếp', không 'lẽ ra ôn', ở bộ từ lẫn danh sách mục ôn", { sua: DB => { lich({ w2: 0, w501: 0 })(DB); srs(DB, "w3").next_review_date = ngayVn(-4); /* quá 3 ngày → mục hôm nay; D2b: bộ trễ hạn thôi kéo từ đã học */ DB.vocab_set_assignments.find(a => a.id === "a1").deadline = ngayVn(-5); } }, async ({ p }, L) => {
    const xet = async (o, ten) => { const t = (await o.innerText()).replace(/\s+/g, " ").trim(); if (!/ôn hôm nay/.test(t) || /ôn tiếp|lẽ ra ôn|hạn:|quá hạn/.test(t)) L.push(`${ten}: ${t}`); };
    if (await p.evaluate(() => layBuckets().then(b => b.today.some(w => w.id === "w3"))) !== true) L.push("dựng sai cảnh: arid không nằm trong mục hôm nay");
    await moBo(p, "set1"); await xet(p.locator('#set-words [data-tu="w3"] .w-state'), "bộ, arid"); await xet(p.locator('#set-words [data-tu="w2"] .w-state'), "bộ, deplete");
    await p.evaluate(() => openReviewList("today")); await p.waitForSelector('#review-list-body [data-tu="w3"]'); await xet(p.locator('#review-list-body [data-tu="w3"] .w-state'), "mục, arid");
    // vừa ôn xong: lịch đã hẹn hôm khác, từ vẫn thuộc bài hôm nay
    await veNha(p); await lamLuot1(p, {}); await p.evaluate(() => layBuckets()); await moBo(p, "set5"); await xet(p.locator('#set-words [data-tu="w501"] .w-state'), "bộ, vừa ôn xong");
  });
  em("D2 D1a: thẻ bộ 'N từ quá hạn · 2 ngày' = số từ bộ đó trong mục Quá hạn 2 ngày", { sua: lich({ w500: -2, w501: -2, w502: -2, w503: -2, w504: -1, w505: -1, w506: -1 }) }, async ({ p }, L) => {
    const the = (await soTrangChu(p)).set5.nhan, muc = await p.evaluate(() => layBuckets().then(b => b.od2.filter(w => w.set_id === "set5").length));
    if (muc !== 4 || !the.includes(`${muc} từ quá hạn · 2 ngày`)) L.push(`mục ${muc} từ, thẻ: ${the}`); if (!/3 từ ít ngày hơn/.test(the)) L.push("mất 3 từ quá hạn 1 ngày: " + the);
  });
  em("D2 D1b: từ chưa học của bộ trễ hạn → 'chưa học', 'trễ hạn' cùng số ngày với thẻ bộ; không 'Bậc nhớ 1/5', không 'hạn: hôm nay'", { sua: DB => { DB.vocab_set_assignments.find(a => a.id === "a4c1").deadline = ngayVn(-1); } }, async ({ p }, L) => {
    await cho(600); const the = (await soTrangChu(p)).set4.nhan; if (!/Trễ hạn 1 ngày/.test(the)) L.push("thẻ: " + the);
    const xet = async (o, ten) => { const t = (await o.textContent()).replace(/\s+/g, " "); if (!/chưa học/i.test(t) || !/trễ hạn 1 ngày/i.test(t) || /Bậc nhớ|hạn: hôm nay|quá hạn/.test(t)) L.push(`${ten}: ${t.slice(0, 200)}`); };
    await moBo(p, "set4"); await xet(p.locator('#set-words [data-tu="w41"]'), "bộ"); await p.evaluate(() => openReviewList("today")); await p.waitForSelector('#review-list-body [data-tu="w41"]'); await xet(p.locator('#review-list-body [data-tu="w41"]'), "mục hôm nay");
  });

  // ---------- E3 · gợi ý bộ, nghe rồi viết (B14 khung 0–3 giờ: kịch bản hubQuaDem trong kich-ban-ds.js) ----------
  const boTiep = async p => { await p.locator(".man-xong").waitFor(); return p.evaluate(() => { const b = [...document.querySelectorAll(".man-xong button")].find(x => /Học bộ tiếp theo/.test(x.textContent)); return b ? b.textContent.replace(/\s+/g, " ").trim() : ""; }); };
  const boQuen = (DB, ds) => { for (let i = DB.srs_states.length - 1; i >= 0; i--) if (DB.srs_states[i].student_id === "s1" && ds.includes(DB.srs_states[i].word_id)) DB.srs_states.splice(i, 1); };
  em("D2 B10: 'Học bộ tiếp theo' → bộ trễ hạn trước, rồi bộ sắp tới hạn; bỏ bộ đã xong / chỉ còn từ đã nghỉ; hết bộ thì thôi", { sua: DB => { lich({})(DB); boQuen(DB, ["w500", "w501"]); DB.vocab_set_assignments.find(a => a.id === "a5c1").deadline = ngayVn(-6); } }, async ({ p, W }, L) => {
    const xet = async (mong, ten) => { await vaoBai(p, "Chọn nghĩa đúng", "set1"); await lamHet(p); const t = await boTiep(p); if (mong ? !t.includes(mong) : t) L.push(`${ten}: "${t}"`); };
    await xet("IELTS Health", "có bộ trễ hạn"); const hoc = w => W.DB.srs_states.push({ id: "h" + w, student_id: "s1", word_id: w, stage: 1, correct_days: 1, lapses: 0, is_retired: false, self_retired: false, next_review_date: ngayVn(4), last_result_date: ngayVn(0) });
    W.DB.vocab_words.filter(w => w.set_id === "set5").forEach(w => { const r = srs(W.DB, w.id); if (r) Object.assign(r, { stage: r.stage || 1, auto_qua_han: false, next_review_date: ngayVn(4) }); else hoc(w.id); });
    await p.reload(); await xongTrangChu(p); await xet("IELTS Education", "hết bộ trễ → bộ sắp tới hạn");
    W.DB.vocab_words.filter(w => ["set4", "set3"].includes(w.set_id)).forEach(w => hoc(w.id)); await p.reload(); await xongTrangChu(p); await xet("", "không còn bộ nào có từ chưa học");
    if (!await p.locator(".man-xong .nut-hang button").count()) L.push("màn kết quả không còn nút nào");
  });

  // ---------- E4 · 9 ý thầy duyệt, phần em ----------
  const dongCho = p => p.evaluate(() => { const o = document.getElementById("cau-cho-gui"); return o && !o.classList.contains("hidden") && o.offsetParent ? o.textContent.replace(/\s+/g, " ").trim() : ""; });
  em("D2 Y7: còn câu giữ trong máy, tải lại lúc mất mạng → 'Còn 1 câu chờ gửi — có mạng web tự gửi'; gửi xong dòng mất, kho nhận một lần", {}, async ({ p, W, mang }, L) => {
    if (await dongCho(p)) L.push("chưa có gì đã hiện: " + await dongCho(p)); await vaoBai(p); const n = W.DB.question_attempts.length; mang.kieu = "mat"; await traLoi(p, false); await p.waitForSelector("#btn-luu-lai");
    if (await dongCho(p)) L.push("đang trong bài mà hiện dòng chờ"); await p.reload(); await cho(2500); const MONG = "Còn 1 câu chờ gửi — có mạng web tự gửi";
    if (await dongCho(p) !== MONG) L.push("Trang chủ: " + await dongCho(p)); for (const t of ["#nav-review", "#nav-progress"]) { await p.locator(t).click(); await cho(1200); if (await dongCho(p) !== MONG) L.push(t + ": " + await dongCho(p)); }
    mang.kieu = "tot"; await p.evaluate(() => dispatchEvent(new Event("online"))); await cho(2000); if (await dongCho(p)) L.push("gửi xong còn: " + await dongCho(p)); if (W.DB.question_attempts.length !== n + 1) L.push("kho thêm " + (W.DB.question_attempts.length - n));
  });
  em("D2 Y8: 'Nên làm trước' chỉ gợi ý dạng có câu — bộ chưa có câu điền từ thì gợi ý Gõ từ theo nghĩa, chưa có nghĩa thì Nghe rồi viết", { sua: DB => srs(DB, "w5").is_retired = false }, async ({ p }, L) => {
    for (const [bo, mong] of [["set1", "Điền từ vào câu"], ["set4", "Gõ từ theo nghĩa"], ["set2", "Nghe rồi viết"]]) { await p.evaluate(b => openSet(b).then(openModePicker), bo); await p.waitForSelector("#mode-buttons .mode-dong");
      const t = await chu(p, "#mode-buttons .noi .m-name"); if (t !== mong) L.push(`${bo}: ${t}`); if (await p.locator("#mode-buttons .mode-dong").count() !== 8) L.push(bo + " mất dạng"); }
  });
  // giữ mọi lượt ĐỌC sau câu cuối lại cho tới khi thả; lượt ghi câu thì cho qua
  const giuDoc = mang => { let tha; const cong = new Promise(r => { tha = r; }); mang.xuLy = async (b, r) => { if (!b.rpc || !/ghi_luot/.test(b.rpc)) await cong; return false; }; return () => { mang.xuLy = null; tha(); }; };
  const soKq = p => p.evaluate(() => [...document.querySelectorAll("#session-area .kq-so b")].map(b => +b.textContent).join("/"));
  for (const [ten, vao] of [["bài ôn", async p => { await p.locator("#cta-main").click(); await p.waitForSelector("#session-area .the-de"); }], ["bài tập", p => vaoBai(p, "Chọn nghĩa đúng", "set5")]])
    em(`D2 Y9: mạng chậm, xong câu cuối ${ten} → số đúng / sai hiện ngay, phần còn lại điền sau`, { sua: lich({ w500: 0, w501: 0, w502: 0, w503: 0 }) }, async ({ p, mang }, L) => {
      await vao(p); await lamHet(p, { dung: i => i !== 1, chuaCuoi: true }); const n = await p.evaluate(() => curSession.question_order.length); const tha = giuDoc(mang); await traLoi(p);
      await p.waitForSelector("#session-area .kq-so", { timeout: 4000 }).catch(() => L.push("chưa đọc xong thì không thấy số nào: " + ""));
      const ngay = await soKq(p); if (ngay !== `${n - 1}/1/0`) L.push(`số hiện ngay: ${ngay}, đúng là ${n - 1}/1/0`); if (!/Đang tính/.test(await chu(p, "#session-area"))) L.push("không nói phần còn đang tính"); if (await p.locator(".man-xong").count()) L.push("dựng sai cảnh: đã đọc xong");
      tha(); await p.waitForSelector(".man-xong"); if (await soKq(p) !== ngay) L.push("số cuối khác số hiện ngay: " + await soKq(p));
    });
  em("D2 Y9: làm tiếp bài dở (tải lại giữa chừng) → chỉ nói số câu vừa làm, không nhận là cả bài", { sua: lich({ w500: 0, w501: 0, w502: 0 }) }, async ({ p, mang }, L) => {
    await p.locator("#cta-main").click(); await p.waitForSelector("#session-area .the-de"); await traLoi(p, false); await p.waitForFunction(() => curSession.current_index === 1); await p.reload(); await xongTrangChu(p);
    await p.locator("#cta-main").click(); await p.waitForSelector("#session-area .the-de"); await lamHet(p, { chuaCuoi: true }); const n = await p.evaluate(() => curSession.question_order.length); const tha = giuDoc(mang); await traLoi(p);
    await p.waitForFunction(() => /vừa làm đúng/.test(document.getElementById("session-area").textContent), null, { timeout: 4000 }).catch(() => {}); const t = await chu(p, "#session-area"); if (!t.includes(`Em vừa làm đúng ${n - 1}/${n - 1} câu`)) L.push(t.slice(0, 160));
    tha(); await p.waitForSelector(".man-xong"); if (await soKq(p) !== `${n - 1}/1/0`) L.push("số cuối: " + await soKq(p));
  });

  // ---------- Sau người dùng thử vai em (V1–V9, docs/ra-soat/2026-12-25-nguoi-dung-thu-d2-em.md) ----------
  em("D2 V1: từ chờ duyệt ghi riêng, không nằm trong 'đang học' — thẻ bộ lẫn Tiến độ; ngưỡng chuỗi vẫn tính nó", { sua: DB => Object.assign(srs(DB, "w2"), { is_retired: true, self_retired: true }) }, async ({ p }, L) => {
    const mo = (await soTrangChu(p)).set1.mo; if (!/2 đang học/.test(mo) || !/2 chờ duyệt/.test(mo)) L.push("thẻ: " + mo);
    await moTienDo(p); const o = (await soTienDo(p)).o; if (!/22 từ đang học/.test(o) || !/2 từ chờ duyệt/.test(o)) L.push("Tiến độ: " + o);
    if (await p.evaluate(() => curBuckets.soTuDangHoc) !== 24) L.push("ngưỡng chuỗi đổi: " + await p.evaluate(() => curBuckets.soTuDangHoc));
  });
  // nhãn "phải ôn hôm nay" ở bộ từ và Tiến độ: cùng những từ, và bằng số của nút lớn
  const phaiOn = async (p, bo) => { const ds = []; for (const b of bo) { await moBo(p, b); await cho(500); ds.push(...await p.evaluate(() => [...document.querySelectorAll("#set-words .word-row")].filter(r => /(^|\s)ôn hôm nay|Quá hạn \d ngày/.test(r.querySelector(".w-state").textContent) && !/đã ôn hôm nay/.test(r.querySelector(".w-state").textContent)).map(r => r.dataset.tu))); }
    await moTienDo(p); await cho(400); for (const b of bo) await p.evaluate(x => { document.querySelector(`#pg-body [data-key="s:${x}"]`).open = true; }, b); await cho(300);
    const td = await p.evaluate(() => [...document.querySelectorAll('#pg-body [data-key^="w:"]')].filter(r => /cần ôn|\d+ ngày/.test(r.querySelector(".wl-tags").textContent)).map(r => r.dataset.key.slice(2)));
    return { ds: ds.sort().join(), td: td.sort().join(), o: +await p.locator("#pg-tiles .tile.sun .t-val").innerText() }; };
  em("D2 V2: xin nghỉ rồi rút → lịch, bài hôm nay về y như trước khi xin; trang bộ và Tiến độ chỉ cùng những từ phải ôn", {}, async ({ p, W }, L) => {
    const k = await phaiOn(p, ["set1", "set5"]); if (k.ds !== k.td || k.ds.split(",").length !== k.o) L.push("trước khi rút: " + JSON.stringify(k));
    for (const w of ["w2", "w4"]) { await veNha(p); const r = srs(W.DB, w), cu = JSON.stringify([r.stage, r.next_review_date, r.self_retired, r.is_retired]), nut = await chu(p, "#cta-main"); const id = w === "w2" ? "deplete" : "attack";
      await moBo(p, "set1"); await p.evaluate(([a, b]) => selfRetireWord(a, b), [w, id]); await p.evaluate(([a, b]) => rutXinNghi(a, b), [w, id]); await veNha(p);
      if (JSON.stringify([r.stage, r.next_review_date, r.self_retired, r.is_retired]) !== cu) L.push(w + " kho: " + JSON.stringify(r)); if (await chu(p, "#cta-main") !== nut) L.push(`${w} nút: ${nut} → ${await chu(p, "#cta-main")}`); }
  });
  em("D2 V3: ôn xong thì từ trong bộ ghi 'đã ôn hôm nay', khớp ô Cần ôn 0; từ còn sai phải làm lại thì vẫn 'ôn hôm nay'", { sua: lich({ w500: 0, w501: 0 }) }, async ({ p }, L) => {
    await lamLuot1(p, { w500: "sai" }); await veNha(p); let k = await phaiOn(p, ["set5"]); if (k.ds !== "w500" || k.td !== "w500" || k.o !== 1) L.push("còn 1 từ sai: " + JSON.stringify(k));
    await moBo(p, "set5"); await cho(400); if (!/đã ôn hôm nay/.test(await chu(p, '#set-words [data-tu="w501"] .w-state'))) L.push("w501: " + await chu(p, '#set-words [data-tu="w501"] .w-state'));
    await veNha(p); await lamLuot1(p, {}); await p.evaluate(b => openSet(b), "set5"); await cho(1500); for (const w of ["w500", "w501"]) { const t = await chu(p, `#set-words [data-tu="${w}"] .w-state`); if (!/đã ôn hôm nay/.test(t)) L.push(`xong hết, ${w}: ${t}`); }
    k = await phaiOn(p, ["set5"]); if (k.ds || k.td || k.o) L.push("xong hết: " + JSON.stringify(k));
    await p.evaluate(() => openReviewList("today")); await p.waitForSelector("#review-list-body .word-row"); if (/(^|\s)ôn hôm nay/.test((await chu(p, "#review-list-body")).replace(/đã ôn hôm nay/g, ""))) L.push("danh sách mục còn 'ôn hôm nay'");
  });
  em("D2 V4: màn kết quả và tab Ôn tập nói lượt cùng một cách", { sua: lich({ w500: 0, w501: 0 }) }, async ({ p }, L) => {
    const muc = async () => { await p.locator("#nav-review").click().catch(() => p.evaluate(() => showReviewHub())); await p.waitForSelector("#rh-khoi .rh-box"); return chu(p, "#rh-khoi .rh-box.today .rh-dong"); };
    await lamLuot1(p, { w500: "sai" }); if (!/Xong lượt 1\/3/.test(await chu(p, ".man-xong"))) L.push("kết quả: " + await chu(p, ".man-xong h2")); await veNha(p); let t = await muc(); if (!/đã xong lượt 1\/3 · tiếp lượt 2/.test(t)) L.push("còn từ sai: " + t);
    await veNha(p); await lamLuot1(p, {}); await veNha(p); t = await muc(); if (!/đã xong lượt 2\/3/.test(t) || /tiếp|lượt 3/.test(t)) L.push("xong hẳn: " + t);
  });
  em("D2 V5: bỏ qua cả mục quá hạn, còn mục hôm nay → một câu nói đủ việc còn thiếu, không 'chưa được tính'", { sua: lich({ w1: -2, w2: 0 }) }, async ({ p }, L) => {
    await lamLuot1(p, { w1: "bo" }); await veNha(p); const t = await khoi(p); if (!/Còn 1 từ em bỏ qua — làm lại và ôn nốt 1 từ nữa để giữ chuỗi/.test(t) || /chưa được tính/.test(t)) L.push(t);
  });
  em("D2 V6: hôm qua hụt, còn được giữ → Trang chủ và Tiến độ nói 'mỗi 7 ngày được giữ 1 lần'; ⓘ và ô '?' giải thích 🧊", { sua: DB => { dauNgay(DB, [-5, -4, -3, -2]); chiLam(DB, [-5, -4, -3, -2]); } }, async ({ p }, L) => {
    const t = await khoi(p), MOI = /mỗi 7 ngày được giữ 1 lần/; if (!/giữ chuỗi 4 ngày/.test(t) || !MOI.test(t)) L.push("Trang chủ: " + t); await p.locator(".nut-cach-hoc").first().click(); if (!MOI.test(await chu(p, "#modal-root")) || !/Giữ chuỗi:/.test(await chu(p, "#modal-root"))) L.push("ⓘ không nói giữ chuỗi"); await p.evaluate(() => closeModal());
    await moTienDo(p); if (!MOI.test(await chu(p, "#pg-tiles .tile.blue"))) L.push("Tiến độ: " + await chu(p, "#pg-tiles .tile.blue")); await p.waitForSelector("#pg-chart .k-hoi"); if (!MOI.test(await p.locator("#pg-chart .k-hoi").first().getAttribute("data-tip"))) L.push("ô ?: " + await p.locator("#pg-chart .k-hoi").first().getAttribute("data-tip"));
  });
  em("D2 V6: nghỉ 2 ngày liền → chuỗi đứt, Tiến độ nói cùng lý do với Trang chủ, kể cả vì sao không được giữ", { sua: DB => { dauNgay(DB, [-6, -5, -4, -3]); chiLam(DB, [-6, -5, -4, -3]); } }, async ({ p }, L) => {
    const MONG = /Em nghỉ 2 ngày nên chuỗi tính lại từ đầu\. Chuỗi chỉ được giữ khi hụt đúng 1 ngày\./, t = await khoi(p); if (!MONG.test(t)) L.push("Trang chủ: " + t); await moTienDo(p); if (!MONG.test(await chu(p, "#pg-tiles .tile.blue"))) L.push("Tiến độ: " + await chu(p, "#pg-tiles .tile.blue"));
  });
  em("D2 V7: chạm quanh ô '?' và chữ 'xem từ bằng chữ' trong 44px đều ăn", {}, async ({ p }, L) => {
    // vùng chạm thật: đi từ tâm ra bốn phía xem còn trúng chính nó không
    const vung = sel => p.evaluate(q => { const e = document.querySelector(q); e.scrollIntoView({ block: "center" }); const o = e.getBoundingClientRect(), x = o.left + o.width / 2, y = o.top + o.height / 2, di = (dx, dy) => { let n = 0; while (n < 60 && document.elementFromPoint(x + dx * n, y + dy * n)?.closest(q) === e) n++; return n; }; return { rong: di(1, 0) + di(-1, 0) - 1, cao: di(0, 1) + di(0, -1) - 1 }; }, sel);
    await moTienDo(p); await p.waitForSelector("#pg-chart .k-hoi"); const h = await vung("#pg-chart .k-hoi"); if (h.rong < 43 || h.cao < 43) L.push("ô ?: " + JSON.stringify(h));
    await p.evaluate(() => { speak = async () => false; }); await vaoBai(p, "Nghe rồi viết"); await p.locator("#btn-play").click(); const c = await vung("#btn-chu"); if (c.cao < 43 || c.rong < 43) L.push("xem chữ: " + JSON.stringify(c));
  });
  em("D2 V8: xong hết việc → câu 'Em đã xong hết việc' chỉ một lần; mở menu ⋯ thì lời báo không che menu", { sua: DB => { lich({ w500: 0 })(DB); DB.vocab_words.filter(w => w.set_id === "set4").forEach(w => DB.srs_states.push({ id: "v8" + w.id, student_id: "s1", word_id: w.id, stage: 1, correct_days: 1, lapses: 0, is_retired: false, self_retired: false, next_review_date: ngayVn(4), last_result_date: ngayVn(-1) })); } }, async ({ p }, L) => {
    await lamLuot1(p, {}); await veNha(p); const t = await chu(p, "#khoi-hom-nay"), n = (t.match(/Em đã xong hết việc hôm nay/g) || []).length; if (n !== 1) L.push(`${n} lần: ${t}`);
    await moBo(p, "set1"); await p.evaluate(() => toast("Đã gửi lời xin nghỉ, em vẫn học từ này bình thường nhé")); await p.locator('#set-words [data-tu="w2"] [data-menu-tu]').click(); await cho(500); if (await p.evaluate(() => +getComputedStyle(document.getElementById("toast")).opacity)) L.push("lời báo còn che menu");
  });
  em("D2 V8: mạng chậm, trang chưa tải xong → lời chào đã có tên em, không 'Chào em' hai lần", { vao: false }, async ({ p, mang, url }, L) => {
    mang.kieu = "treo"; await p.goto(url, { waitUntil: "load" }); await cho(600); const t = await chu(p, ".dtc-ten"); if (!/^Chào buổi (sáng|chiều|tối).*Văn An$/.test(t)) L.push(t);
  });
  em("D2 V9: bấm Kiểm tra khi ô gõ còn trống → web nói phải gõ từ, không đứng im", {}, async ({ p, W }, L) => {
    await vaoBai(p, "Gõ từ theo nghĩa", "set4"); const n = W.DB.question_attempts.length; await xoaToast(p); await p.click("#btn-check"); await cho(200); if (!/gõ/i.test(await toast(p))) L.push("toast: " + await toast(p)); if (W.DB.question_attempts.length !== n) L.push("ghi cả câu trống");
  });

  // ---------- Sau soát mã bản gộp (W1–W4) ----------
  const nhanTu = (p, khung) => p.evaluate(q => Object.fromEntries([...document.querySelectorAll(q + " .word-row")].map(r => [r.dataset.tu, r.querySelector(".w-state").textContent.replace(/\s+/g, " ").trim()])), khung);
  const vaoMuc = async p => { await p.evaluate(() => moMucOn("today")); await p.waitForSelector("#session-area .the-de, #session-area .type-box"); };
  em("D2 W1: từ chờ duyệt mức nhớ thấp không là 'còn yếu' ở đâu cả — ô, thẻ bộ, chip lọc, chấm màu cùng một số", { sua: DB => { srs(DB, "w2").stage = 1; Object.assign(srs(DB, "w2"), { is_retired: true, self_retired: true }); } }, async ({ p }, L) => {
    await moTienDo(p); const tu = await p.evaluate(() => { const r = pgData.rows.find(x => x.id === "w2"); return { pct: r._pct, cho: laChoDuyet(r._srs) }; }); if (!tu.cho || tu.pct >= 50) L.push("dựng sai cảnh: " + JSON.stringify(tu));
    const o = +((await soTienDo(p)).o.match(/(\d+) từ còn yếu/) || [0, 0])[1]; await p.locator('#pg-chips .chip[data-f="weak"]').click(); const dem = (await soTienDo(p)).dem; if (!dem.startsWith("hiện " + o + "/")) L.push("ô " + o + " từ còn yếu, chip: " + dem);
    await p.locator('#pg-chips .chip[data-f=""]').click(); await p.evaluate(() => document.querySelectorAll('#pg-body [data-key^="s:"]').forEach(d => { d.open = true; })); await cho(300);
    const c = await p.evaluate(() => { const d = document.querySelector('#pg-body [data-key="w:w2"] .wl-dot'); return { lop: d.className, chu: d.title, cam: document.querySelectorAll("#pg-body .wl-dot.warn").length }; }); if (/warn/.test(c.lop) || /yếu|Đang học/.test(c.chu)) L.push("chấm của từ chờ duyệt: " + JSON.stringify(c)); if (c.cam > o) L.push(c.cam + " chấm cam, ô ghi " + o);
  });
  for (const [ten, veLai] of [["qua tab Ôn tập", p => p.evaluate(() => showReviewHub().then(() => openReviewList("today")))], ["mở thẳng danh sách", p => p.evaluate(() => openReviewList("today"))]])
    em("D2 W2: lượt 1 sai 3 từ, lượt 2 làm 1 câu rồi ra (" + ten + ") → 2 từ chưa làm lại vẫn 'ôn hôm nay', bằng số ở nút", { sua: lich({ w500: 0, w501: 0, w502: 0 }) }, async ({ p }, L) => {
      await lamLuot1(p, { w500: "sai", w501: "sai", w502: "sai" }); await p.evaluate(() => showReviewHub()); await vaoMuc(p); const xong = await p.evaluate(() => curSession.question_order[0].word_id); await traLoi(p); await p.waitForFunction(() => curSession.current_index === 1);
      await veLai(p); await p.waitForSelector("#review-list-body .word-row"); await cho(300); const n = await nhanTu(p, "#review-list-body"), con = Object.keys(n).filter(w => !/đã ôn hôm nay/.test(n[w])).sort().join();
      if (con !== ["w500", "w501", "w502"].filter(w => w !== xong).join()) L.push("vừa làm " + xong + ", nhãn: " + JSON.stringify(n)); await veNha(p); if (!/còn 2 câu/.test(await chu(p, "#cta-main"))) L.push("nút: " + await chu(p, "#cta-main"));
    });
  // lượt đọc trạng thái mục về máy rồi mà bị giữ lại (mạng chậm) cho tới khi thả — bản cầm về là bản TRƯỚC những câu làm trong lúc chờ
  const giuTrangThai = p => p.evaluate(() => { const goc = reviewBucketStatus; let tha; const cong = new Promise(r => { tha = r; }); window.__dangGiu = 0; reviewBucketStatus = async (...a) => { const st = await goc(...a); window.__dangGiu++; await cong; return st; }; window.__thoiGiu = () => { reviewBucketStatus = goc; }; window.__tha = tha; });
  for (const [ten, mo] of [["bộ từ", async p => { await p.evaluate(() => { _rvCu = true; }); await moBo(p, "set5"); }], ["Tiến độ", p => p.evaluate(() => { showMyProgress(); })]])
    em("D2 W3: lượt đọc cũ từ " + ten + " về muộn, em đã làm thêm 2 câu → không nhận bản thiếu 2 câu là mới", { sua: lich({ w500: 0, w501: 0, w502: 0 }) }, async ({ p }, L) => {
      await giuTrangThai(p); await mo(p); await p.waitForFunction(() => window.__dangGiu > 0); await p.evaluate(() => window.__thoiGiu());
      await vaoMuc(p); for (let i = 0; i < 2; i++) { await traLoi(p); await p.waitForFunction(k => curSession.current_index === k + 1, i); await p.waitForSelector(".choice:not(:disabled), #type-input:not(:disabled)"); }
      await p.evaluate(() => window.__tha()); await cho(500); const r = await p.evaluate(() => rvMoi()?.inProg.today?.current_index ?? (rvMoi() ? "không có bài dở" : null)); if (r !== null && r !== 2) L.push("coi là mới bản ghi đang ở câu " + r);
    });
  const boGoi = async (p, L, w, mong, ten) => { await p.evaluate(x => { curBuckets = null; loadDueBuckets = async () => { throw new Error("Failed to fetch"); }; veLaiMotTu(x, null); }, w); const t = (await nhanTu(p, "#set-words"))[w]; if (!mong.test(t)) L.push(ten + ": " + t); };
  em("D2 W4: gói mục ôn bị bỏ mà đọc lại hụt mạng → vẽ lại dòng từ chưa ôn vẫn 'ôn hôm nay'", { sua: lich({ w500: 0, w501: 0, w502: 0 }) }, async ({ p }, L) => {
    await moBo(p, "set5"); await cho(600); await boGoi(p, L, "w500", /^ôn hôm nay/, "chưa ôn");
  });
  em("D2 W4: cũng thế với từ làm sai còn phải làm lại; từ đã đúng thì vẫn 'đã ôn hôm nay'", { sua: lich({ w500: 0, w501: 0, w502: 0 }) }, async ({ p }, L) => {
    await lamLuot1(p, { w501: "sai" }); await veNha(p); await moBo(p, "set5"); await cho(600); await boGoi(p, L, "w501", /^ôn hôm nay/, "còn sai"); await boGoi(p, L, "w502", /đã ôn hôm nay/, "đã đúng");
  });

  // ---------- D2b (25/12, thầy: "Duyệt theo lời khuyên") ----------
  // set1 trễ hạn 5 ngày, An đã học cả 4 từ, w3 đang chờ duyệt (dữ liệu cũ: hai cờ cùng bật). sua: đổi vài từ rồi mở trang
  const homNay = p => p.evaluate(async () => { const b = await loadDueBuckets(student); return ["od2", "od1", "today"].flatMap(k => b[k].map(w => w.id)).sort().join(); });
  const treHan = p => p.evaluate(async () => (await getSetStats(student.id, ["set1"], mySets)).set1.unfinished);
  const doiTu = (o, chung = {}) => DB => ["w1", "w2", "w3", "w4"].forEach(w => Object.assign(srs(DB, w), { stage: 2, auto_qua_han: false, is_retired: false, self_retired: false, next_review_date: ngayVn(4), last_result_date: ngayVn(-1) }, chung, o[w]));
  // trang thầy: { no: số từ An còn thiếu ở dòng bộ trễ hạn (chuông + Việc cần làm), bo: nhãn trễ hạn ở trang một em, ton: từ chờ ở Tồn đọng }
  const thayXem = async M => { const p = await M.ctx.newPage(); await p.setViewportSize({ width: 1366, height: 768 }); await p.goto(M.W.goc + "admin.html?vai=thay", { waitUntil: "load" }); await p.waitForFunction(() => _notiDu, null, { timeout: 15000 });
    const no = await p.evaluate(() => _notis.filter(n => n.bo?.setId === "set1" && n.bo.debtors).flatMap(n => n.bo.debtors).filter(x => x.s.id === "s1").reduce((t, x) => t + x.n, 0));
    await p.evaluate(() => openStudentProgress("s1")); await p.waitForSelector('#dt-body [data-key="s:set1"]', { state: "attached" }); const bo = await p.evaluate(() => document.querySelector('#dt-body [data-key="s:set1"] summary').textContent.replace(/\s+/g, " ").trim()); await p.close(); return { no, bo }; };
  for (const kho of [26, 27]) {
    em(`D2b 2: kho v${kho} — học hết bộ trễ hạn rồi xin nghỉ 1 từ → từ không vào Ôn hôm nay, trang thầy không tính em thiếu; rút lời vẫn xong`, { kho, sua: doiTu({ w3: { is_retired: true, self_retired: true } }) }, async (M, L) => {
      const { p, W } = M, xem = async ten => { const h = await homNay(p), t = await thayXem(M); if (h) L.push(`${ten}, Ôn hôm nay có ${h}`); if (await treHan(p)) L.push(ten + ": trang em còn tính thiếu"); if (t.no) L.push(`${ten}, chuông tính An thiếu ${t.no} từ`); if (/Trễ hạn/.test(t.bo)) L.push(`${ten}, trang một em: ${t.bo}`); };
      await xem("chờ duyệt"); await moBo(p, "set1"); await p.evaluate(() => rutXinNghi("w3", "x")); if (srs(W.DB, "w3").self_retired) L.push("rút không ghi"); await xem("rút lời");
    });
    em(`D2b 3: kho v${kho} — xin nghỉ từ CHƯA học của bộ trễ hạn (bậc 0, cờ cũ, máy đẩy) → vẫn chưa xong, vẫn ở Ôn hôm nay, thầy vẫn thấy`, { kho, sua: doiTu({ w1: { stage: 0, self_retired: true }, w2: { stage: 0, is_retired: true, self_retired: true }, w3: { stage: 1, auto_qua_han: true, self_retired: true, next_review_date: ngayVn(0) } }) }, async (M, L) => {
      const { p } = M, h = await homNay(p), t = await thayXem(M); if (h !== "w1,w2,w3") L.push("Ôn hôm nay: " + h); if (await treHan(p) !== 3) L.push("trang em thiếu " + await treHan(p)); if (t.no !== 3) L.push("chuông: thiếu " + t.no); if (!/Trễ hạn/.test(t.bo)) L.push("trang một em: " + t.bo);
    });
  }

  const tatTieng = p => p.evaluate(() => { speak = async () => false; });
  const xemChu = async p => { await p.waitForSelector("#type-input:not(:disabled)"); await p.locator("#btn-play").click(); await p.locator("#btn-chu").click(); };
  const goDung = async p => { await p.fill("#type-input", await p.evaluate(() => curSession.question_order[curSession.current_index].say)); await p.click("#btn-check"); };
  const toiCau = (p, n) => p.waitForFunction(k => curSession.current_index === k, n);
  const nghe = DB => DB.study_sessions.filter(s => s.student_id === "s1" && s.mode === "listen_type").pop();
  // mọi thứ câu xem chữ KHÔNG được đụng: lượt trả lời, dòng lịch ôn, dấu ngày
  const daGhi = DB => JSON.stringify([DB.question_attempts.length, DB.srs_states.filter(r => r.student_id === "s1"), DB.study_sessions.filter(s => ["flow", "visit"].includes(s.kind)).length]);
  for (const kho of [26, 27]) {
    em(`D2b 4: kho v${kho} — xem từ bằng chữ → câu đó không ghi lượt nào (gõ đúng hay bấm sang câu), câu khác vẫn ghi, buổi đóng, kết quả chỉ đếm câu thật`, { kho }, async ({ p, W }, L) => {
      await tatTieng(p); await vaoBai(p, "Nghe rồi viết"); const truoc = daGhi(W.DB); await p.locator("#btn-play").click(); await p.waitForSelector("#btn-chu");
      if (!/câu này sẽ không tính/.test(await chu(p, "#play-left"))) L.push("không nói trước: " + await chu(p, "#play-left"));
      await p.locator("#btn-chu").click(); if (!/câu này không tính/.test(await chu(p, "#type-hint")) || /chưa nhớ/.test(await chu(p, "#session-area"))) L.push("sau khi xem: " + await chu(p, "#answer-zone"));
      const cao = await p.locator("#btn-skip").evaluate(e => e.getBoundingClientRect().height); if (cao < 44) L.push("nút sang câu cao " + cao);
      await goDung(p); await toiCau(p, 1); const bao = await chu(p, "#session-area .phan-hoi"); if (!/không tính/.test(bao) || /chưa nhớ|bỏ qua/i.test(bao)) L.push("lời báo: " + bao); await p.locator("#btn-chu").click(); await p.locator("#btn-next").click();
      await p.waitForSelector("#type-input:not(:disabled)"); if (/không tính/.test(await chu(p, "#type-hint"))) L.push("bấm 'xem từ bằng chữ' ở câu vừa xong mà câu sau thành đã xem"); await xemChu(p); await p.locator("#btn-skip").click(); await toiCau(p, 2); if (daGhi(W.DB) !== truoc) L.push("hai câu xem chữ mà kho đổi");
      await p.waitForSelector("#type-input:not(:disabled)"); await goDung(p); await toiCau(p, 3); await p.waitForSelector("#type-input:not(:disabled)"); await p.fill("#type-input", "zzz"); await p.click("#btn-check"); await toiCau(p, 4); await p.locator("#btn-next").click(); await p.waitForSelector("#type-input:not(:disabled)"); await goDung(p);
      await p.waitForSelector(".man-xong"); const s = await chu(p, ".man-xong .kq-so"), n = W.DB.question_attempts.filter(a => a.session_id === nghe(W.DB).id).map(a => a.result).join(); if (s !== "2 đúng 1 sai 0 bỏ qua") L.push("kết quả: " + s); if (n !== "correct,wrong,correct") L.push("kho ghi " + n); if (nghe(W.DB).status !== "completed") L.push("buổi " + nghe(W.DB).status);
    });
    em(`D2b 5: kho v${kho} — máy hỏng tiếng, xem chữ MỌI câu → buổi vẫn đóng, từ đến hạn vẫn ở Ôn hôm nay, lịch ôn và chuỗi không đổi`, { kho, sua: doiTu({ w1: { next_review_date: ngayVn(0) }, w2: { next_review_date: ngayVn(-1) } }) }, async ({ p, W }, L) => {
      const chuoi = () => p.evaluate(async () => JSON.stringify(await getStudentActivity(student.id).then(a => [a.streak, a.choGiuChuoi]))); await tatTieng(p); await cho(500); const h = await homNay(p), truoc = daGhi(W.DB), c = await chuoi(); if (h !== "w1,w2") L.push("dựng sai cảnh: " + h);
      await vaoBai(p, "Nghe rồi viết", "set1"); const n = await p.evaluate(() => curSession.question_order.length); for (let i = 0; i < n; i++) { await xemChu(p); await p.locator("#btn-skip").click(); await toiCau(p, i + 1); }
      await p.waitForSelector(".man-xong"); if (nghe(W.DB).status !== "completed") L.push("buổi " + nghe(W.DB).status); if (!/chưa có câu nào được chấm/.test(await chu(p, ".man-xong"))) L.push("kết quả: " + await chu(p, ".man-xong"));
      await cho(300); if (daGhi(W.DB) !== truoc) L.push("kho đổi"); if (await homNay(p) !== h) L.push("Ôn hôm nay: " + await homNay(p)); if (await chuoi() !== c) L.push(`chuỗi ${c} → ${await chuoi()}`);
    });
  }
  em("D2b 6: xem chữ rồi tải lại trang → vẫn là đã xem; mất mạng lúc sang câu → Thử lại đi đúng một câu, không ghi gì", {}, async ({ p, W, mang }, L) => {
    await tatTieng(p); await vaoBai(p, "Nghe rồi viết"); await xemChu(p); const truoc = daGhi(W.DB);
    await p.reload(); await xongTrangChu(p); await tatTieng(p); await vaoBai(p, "Nghe rồi viết"); if (!/câu này không tính/.test(await chu(p, "#type-hint"))) L.push("tải lại: " + await chu(p, "#type-hint"));
    mang.kieu = "mat"; await goDung(p); await p.waitForSelector("#btn-luu-lai"); const the = await chu(p, "#session-area .phan-hoi.luu"); if (/chưa đúng|bỏ qua|đúng rồi/i.test(the)) L.push("thẻ Thử lại chấm câu không tính: " + the); if (nghe(W.DB).current_index) L.push("chưa lưu mà kho đã sang câu");
    mang.kieu = "tot"; await p.click("#btn-luu-lai"); await toiCau(p, 1); await p.locator("#btn-next").click(); await xemChu(p);
    // kho nhận mà trả lời không về: gửi lại không nhảy hai câu
    mang.kieu = "tre"; await p.locator("#btn-skip").click(); await p.waitForSelector("#btn-luu-lai"); mang.kieu = "tot"; if (nghe(W.DB).current_index !== 2) L.push("dựng sai cảnh: kho ở câu " + nghe(W.DB).current_index);
    await cho(4000); await p.locator("#btn-luu-lai:not(:disabled)").click(); await toiCau(p, 2); await p.waitForSelector("#type-input:not(:disabled)"); await cho(400);
    const i = await p.evaluate(() => curSession.current_index); if (i !== 2 || nghe(W.DB).current_index !== 2) L.push(`trang câu ${i}, kho câu ${nghe(W.DB).current_index}`); if (daGhi(W.DB) !== truoc) L.push("kho đổi");
  });

  // ---------- D2b X1–X6 (sau người dùng thử 25/12: docs/ra-soat/2026-12-25-nguoi-dung-thu-d2b.md) ----------
  const moThay = async (M, viec) => { const p = await M.ctx.newPage(); await p.setViewportSize({ width: 1366, height: 768 }); await p.goto(M.W.goc + "admin.html?vai=thay", { waitUntil: "load" }); await p.waitForFunction(() => _notiDu, null, { timeout: 15000 });
    await p.evaluate(() => openStudentProgress("s1")); await p.waitForSelector('#dt-body [data-key="s:set1"]', { state: "attached" }); const kq = await viec(p); await p.close(); return kq; };
  em("D2b X1: em xin nghỉ từ đã thuộc (bậc 5) → ô 'Từ đã thuộc' trang thầy không tụt, chờ duyệt vẫn đếm riêng", { sua: doiTu({ w3: { stage: 5, self_retired: true } }) }, async (M, L) => {
    const o = await moThay(M, p => p.evaluate(() => [...document.querySelectorAll("#dt-tiles .tile")].map(t => t.textContent.replace(/\s+/g, " ").trim()))), thuoc = o.find(t => /Từ đã thuộc/.test(t)) || "", cho = o.find(t => /Chờ duyệt/.test(t)) || "";
    if (!/Từ đã thuộc1\/24/.test(thuoc) || !/còn 23 từ đang học/.test(thuoc)) L.push("ô: " + thuoc); if (!/Chờ duyệt1/.test(cho)) L.push("ô: " + cho);
  });
  em("D2b X2: em xin nghỉ từ chưa học bao giờ → không đâu ghi NaN (trang thầy, trang em); web giả điền giá trị mặc định như kho thật", {}, async (M, L) => {
    const { p, W } = M; await moBo(p, "set4"); await p.evaluate(() => selfRetireWord("w41", "curriculum")); const r = srs(W.DB, "w41"); if (!r?.self_retired) return L.push("dựng sai cảnh"); if (r.stage !== 0 || r.correct_days !== 0) L.push("web giả: " + JSON.stringify(r));
    if (await p.evaluate(() => memoryPercentV3(V3_DEFAULTS, { self_retired: true }, [], false)) !== 0) L.push("dòng thiếu bậc không ra 0%");
    const thay = await moThay(M, q => q.evaluate(() => { document.querySelectorAll("#dt-body details").forEach(d => { d.open = true; }); return new Promise(x => setTimeout(() => x(document.getElementById("dt-body").textContent), 600)); })); if (!/curriculum/.test(thay)) L.push("trang thầy chưa mở tới từ"); if (/NaN/.test(thay)) L.push("trang thầy có NaN");
    await moTienDo(p); if (/NaN/.test(await p.evaluate(() => document.body.innerText))) L.push("trang em có NaN");
  });
  // w2 tới hẹn hôm nay, em mới làm đúng nó ở BÀI TẬP: bài ôn vẫn còn đòi
  em("D2b X3: từ trong mục Ôn hôm nay đã làm ở bài tập mà chưa ôn → thẻ mục và đầu danh sách cùng ghi còn 1 từ; ôn xong cùng về 0", { sua: DB => { lich({ w2: 0 })(DB); DB.question_attempts.push({ id: 900001, student_id: "s1", session_id: "bt", word_id: "w2", question_id: null, exercise_kind: "listen_type", result: "correct", is_first_of_day: true, answered_at: new Date().toISOString() }); } }, async ({ p }, L) => {
    const xem = async (ten, mong) => { await p.evaluate(() => showReviewHub()); await p.waitForSelector("#rh-khoi .rh-box.today .rh-so"); const the = await chu(p, "#rh-khoi .rh-box.today .rh-so"); await p.evaluate(() => openReviewList("today")); await p.waitForSelector("#review-list-body .word-row");
      const o = await p.evaluate(() => [...document.querySelectorAll("#rl-head .rv-stat")].map(e => e.textContent.replace(/\s+/g, " ").trim())[1]), n = (o.match(/còn (\d+) từ/) || [])[1]; if (the !== mong || n !== mong) L.push(`${ten}: thẻ ${the}, danh sách "${o}", đúng là ${mong}`); };
    await xem("chưa ôn", "1"); await veNha(p); await lamLuot1(p, {}); await xem("ôn xong", "0");
  });
  em("D2b X4: danh sách mục Ôn tập — từ chờ duyệt có nhãn 'chờ thầy/cô duyệt' như ở trang bộ, từ khác thì không", { sua: DB => { lich({ w2: 0, w4: 0 })(DB); srs(DB, "w2").self_retired = true; } }, async ({ p }, L) => {
    await p.evaluate(() => openReviewList("today")); await p.waitForSelector("#review-list-body .word-row"); const n = await nhanTu(p, "#review-list-body"); if (!/chờ thầy\/cô duyệt/.test(n.w2)) L.push("w2: " + n.w2); if (/chờ thầy/.test(n.w4 ?? "chờ thầy")) L.push("w4: " + n.w4);
  });
  em("D2b X5: màn kết quả nói có mấy câu không tính; buổi không xem chữ câu nào thì không nói", {}, async ({ p }, L) => {
    await tatTieng(p); for (const xem of [2, 0]) { await vaoBai(p, "Nghe rồi viết", "set1"); for (let i = 0; i < 4; i++) { if (i < xem) { await xemChu(p); await p.locator("#btn-skip").click(); } else { await p.waitForSelector("#type-input:not(:disabled)"); await goDung(p); } await toiCau(p, i + 1); }
      await p.waitForSelector(".man-xong"); const t = await chu(p, ".man-xong"); if (/2 câu không tính — em đã xem từ bằng chữ/.test(t) !== (xem > 0)) L.push(`xem chữ ${xem} câu: ${t.slice(0, 140)}`); }
  });
  em("D2b X6: chạm lệch 15px trên / dưới chữ 'xem từ bằng chữ' vẫn trúng", {}, async ({ p }, L) => {
    await tatTieng(p); await vaoBai(p, "Nghe rồi viết"); await p.locator("#btn-play").click(); await p.waitForSelector("#btn-chu"); const r = await p.evaluate(() => { const e = document.getElementById("btn-chu"), o = e.getBoundingClientRect(); return [-15, 0, 15].map(d => document.elementFromPoint(o.left + o.width / 2, o.top + o.height / 2 + d)?.closest("a") === e).join(); }); if (r !== "true,true,true") L.push("lệch -15, 0, 15: " + r);
  });

  await chay();
};

if (require.main === module) chayRieng(module.exports);
