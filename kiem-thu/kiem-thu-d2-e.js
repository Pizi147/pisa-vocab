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
    if (!/đã cho nghỉ/.test(await chu(p, '#pg-body [data-key="w:w5"]')) || !await p.locator('#pg-body [data-key="w:w5"]').getByRole("button", { name: "Học lại từ này" }).count()) L.push("dòng từ đã nghỉ: " + await chu(p, '#pg-body [data-key="w:w5"]'));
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
    await moTienDo(p); await p.locator('#pg-body [data-key="s:set1"] > summary').click(); await p.locator('#pg-body [data-key="w:w3"]').getByRole("button", { name: "Rút lời xin nghỉ" }).click(); await cho(1200);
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

  await chay();
};

if (require.main === module) chayRieng(module.exports);
