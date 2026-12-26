// ĐỢT 4 SAU RÀ SOÁT 25/12 — trang thầy: bố cục NB4, NB5 (kế hoạch docs/superpowers/plans/2026-12-26-dot-4-bo-cuc.md, thầy duyệt mockup 26/12).
// Chromium thật trên web giả CÓ NHỚ. kiem-thu-mobile.js gọi khối này; chạy riêng: node kiem-thu/kiem-thu-d4-t.js ["NB4|NB5"]
const { gomPhep, chayRieng, cho, ngayVn } = require("./kiem-thu-d1-e.js"), { moWebGia } = require("./mo-web-gia.js");

module.exports = async function ({ browser, APP, ghi, loc = null }) {
  const moThay = async ({ rong = 1366, sua = null } = {}) => {
    const W = await moWebGia({ thuMuc: APP, kho: 27 }), loiJs = [];
    if (sua) sua(W.DB);
    const ctx = await browser.newContext({ viewport: { width: rong, height: 844 }, isMobile: rong < 700, hasTouch: rong < 700 }), p = await ctx.newPage();
    p.setDefaultTimeout(8000); p.on("pageerror", e => loiJs.push(e.message));
    await p.goto(W.goc + "admin.html?vai=thay", { waitUntil: "load" });
    await p.waitForFunction(() => _notiDu, null, { timeout: 15000 });
    return { p, W, DB: W.DB, loiJs, dong: async () => { await ctx.close(); await W.dong(); } };
  };
  const { em: thay, chay } = gomPhep({ moEm: moThay, ghi, loc });
  const gon = t => t.replace(/\s+/g, " ").trim();

  // ---------- NB4 · trang một em ----------
  // Sáu bộ, mỗi bộ một tình trạng. Từ: [bậc, hẹn ôn lệch mấy ngày, thêm]. Mỗi từ có 5 câu trừ khi ghi thieu (không câu mới = "hết câu").
  const TEN_DAI = "CP.FT130 - AUG W1 — Từ vựng chủ đề môi trường và biến đổi khí hậu";
  const BO = {
    nang: { ten: TEN_DAI, han: -2, tu: [[2, -3], [2, -1], [3, 0], [3, 4, { self_retired: true }], [1, 0, { auto_qua_han: true, next_review_date: null }], null] },
    viec: { ten: "Bộ có việc", han: 2, tu: [[2, 3, { self_retired: true }], null] },
    ganhan: { ten: "Bộ gần hạn", han: 2, tu: [[2, 0], [3, 5], null] },
    hocHet: { ten: "Bộ học hết", han: null, tu: [[2, 0], [3, 5]] },
    chuaHoc: { ten: "Bộ chưa học", han: 10, tu: [null, null] },
    thuoc: { ten: "Bộ đã thuộc", han: null, tu: [[5, 9], [5, 9]] }
  };
  const suaNB4 = DB => {
    DB.srs_states = DB.srs_states.filter(r => r.student_id !== "s1"); DB.study_sessions = DB.study_sessions.filter(r => r.student_id !== "s1");
    DB.vocab_set_assignments.length = 0; DB.vocab_sets.forEach(s => { s.is_published = false; });
    Object.entries(BO).forEach(([k, b], i) => {
      DB.vocab_sets.push({ id: "b-" + k, title: b.ten, group_id: DB.vocab_sets[0].group_id, is_published: false, sort_order: 100 + i, description: "" });
      DB.vocab_set_assignments.push({ id: "ab-" + k, set_id: "b-" + k, class_id: null, student_id: "s1", deadline: b.han === null ? null : ngayVn(b.han), deadline_done: false });
      b.tu.forEach((t, j) => {
        const w = `b-${k}-${j}`; DB.vocab_words.push({ id: w, term: `tu${k}${j}`, phonetic: null, set_id: "b-" + k, created_at: new Date().toISOString() });
        for (let q = 0; q < 5; q++) DB.questions.push({ id: w + "q" + q, word_id: w, kind: "cloze_mc", is_active: true, content: { sentence: "x", answer: "x" } });
        if (t) DB.srs_states.push({ id: "r-" + w, student_id: "s1", word_id: w, stage: t[0], correct_days: t[0], lapses: 0, is_retired: false, self_retired: false, auto_qua_han: false,
          next_review_date: ngayVn(t[1]), last_result_date: ngayVn(-5), ...t[2] });
      });
    });
  };
  const moEm = async p => { await p.evaluate(() => openStudentProgress("s1")); await p.waitForSelector('#dt-body details[data-key="s:b-nang"]', { state: "attached" }); await p.evaluate(() => document.querySelectorAll('#dt-body details[data-key^="f:"]').forEach(d => { d.open = true; })); await cho(200); };
  const dongBo = (p, k) => p.evaluate(k => { const s = document.querySelector(`#dt-body details[data-key="s:b-${k}"] > summary`), t = e => e.textContent.replace(/\s+/g, " ").trim();
    return { nhan: [...s.querySelectorAll(".badge")].map(t), alert: t(s.querySelector(".s-alert")), chu: t(s), thanh: !!s.querySelector(".s-bar .membar") }; }, k);

  thay("D4 NB4: dòng bộ gập chỉ có nhãn quá hạn, nhãn việc cần xử lý và thanh %; bộ không có gì cần xử lý ghi một câu tình trạng", { sua: suaNB4 }, async ({ p }, L) => {
    await moEm(p);
    const dung = { nang: ["Trễ hạn 2 ngày · 2 từ quá hạn", "1 việc cần xử lý"], viec: ["1 việc cần xử lý"], ganhan: [], hocHet: [], chuaHoc: [], thuoc: [] };
    const d = n => ngayVn(n).split("-").reverse().slice(0, 2).join("/"), cau = { ganhan: `Còn 1 từ chưa học · hạn ${d(2)} (2 ngày nữa)`, hocHet: "Đã học hết 2 từ", chuaHoc: `Chưa học từ nào · hạn ${d(10)}`, thuoc: "Đã thuộc cả bộ" };
    for (const k of Object.keys(BO)) { const r = await dongBo(p, k);
      if (r.nhan.join("|") !== dung[k].join("|")) L.push(`${k}: nhãn ${JSON.stringify(r.nhan)}`); if (cau[k] && r.alert !== cau[k]) L.push(`${k}: "${r.alert}"`);
      if (/đang học|hôm nay|chờ tới lượt/.test(r.chu)) L.push(`${k}: dòng gập còn số phụ: ${r.chu}`); if (!r.thanh) L.push(k + ": mất thanh %"); }
  });
  thay("D4 NB4: mở bộ ra thấy đủ các số cũ (xong bộ, hôm nay, chờ tới lượt, thuộc / đang học / chưa học, hạn, quá hạn từ 2 ngày), không lặp hai nhãn ở dòng tiêu đề", { sua: suaNB4 }, async ({ p, DB }, L) => {
    const mo = async k => { await p.locator(`#dt-body details[data-key="s:b-${k}"] > summary .s-name`).click(); await cho(150); return gon(await p.evaluate(k => { const d = document.querySelector(`#dt-body details[data-key="s:b-${k}"] > div`).cloneNode(true); d.querySelectorAll(".word-row, .word-head-row").forEach(x => x.remove()); return d.textContent.replace(/·/g, " · "); }, k)); };
    await moEm(p); const a = await mo("nang");
    for (const m of [/1 hôm nay/, /0\/6 thuộc/, /đang học/, /· 2 chưa học/, /Hạn học xong .*trễ hạn 2 ngày/, /2 quá hạn \(1 từ đã 2 ngày trở lên, lâu nhất 3 ngày\)/, /1 chờ duyệt/]) if (!m.test(a)) L.push(`bộ nặng thiếu ${m}: ${a}`);
    if (/việc cần xử lý|2 từ quá hạn/.test(a)) L.push("lặp nhãn của dòng tiêu đề: " + a);
    const b = await mo("hocHet"); if (!/2\/2/.test(b) || !/1 hôm nay/.test(b)) L.push("bộ học hết: " + b); const c = await mo("thuoc"); if (!/Đã thuộc cả bộ/.test(c)) L.push("bộ đã thuộc: " + c);
    for (const i of [1, 2, 3]) DB.study_sessions.push({ id: "f" + i, student_id: "s1", kind: "flow", status: "completed", session_date: ngayVn(-i) });
    await p.evaluate(() => { bustQueryCache(); pgStat = {}; return loadProgressData(); }); await moEm(p);
    const t = await dongBo(p, "nang"), n = await mo("nang"); if (/từ quá hạn/.test(t.chu) || !/2 chờ tới lượt/.test(n)) L.push(`em giữ chuỗi: "${t.chu}" · mở ra: ${n.slice(0, 200)}`);
  });
  // Soát trước khi gộp: 12 từ chưa xong (5 từ máy tự đẩy lên bậc 1 vì bộ trễ hạn) phải ra đủ 12; bộ sắp tới hạn mà dòng gập đã có nhãn thì số ngày còn lại nằm ở phần mở.
  const boR3 = DB => { suaNB4(DB); for (let j = 6; j < 20; j++) { const w = "b-nang-" + j; DB.vocab_words.push({ id: w, term: "tunang" + j, phonetic: null, set_id: "b-nang", created_at: new Date().toISOString() });
    if (j < 10) DB.srs_states.push({ id: "r-" + w, student_id: "s1", word_id: w, stage: 1, correct_days: 0, lapses: 0, is_retired: false, self_retired: false, auto_qua_han: true, next_review_date: ngayVn(-1), last_result_date: null }); else if (j > 15) DB.srs_states.push({ id: "r-" + w, student_id: "s1", word_id: w, stage: 2, correct_days: 2, lapses: 0, is_retired: false, self_retired: false, auto_qua_han: false, next_review_date: ngayVn(5), last_result_date: ngayVn(-2) }); } };
  for (const rong of [1366, 390]) thay(`D4 R3: ${rong}px — mở bộ ra đọc được bằng chữ số từ chưa học (kể cả từ máy tự đẩy lên bậc 1) và số ngày còn lại tới hạn`, { rong, sua: boR3 }, async ({ p }, L) => {
    await moEm(p); const mo = async k => { await p.locator(`#dt-body details[data-key="s:b-${k}"] > summary .s-name`).click(); await cho(150); return gon(await p.evaluate(k => [...document.querySelectorAll(`#dt-body details[data-key="s:b-${k}"] > div > :is(.bo-chi-tiet, .stat-line)`)].map(e => e.innerText).join(" · "), k)); };
    const tu = await p.evaluate(() => { const r = cur.rows.filter(x => x.set_id === "b-nang"); return [r.filter(x => !isWordDoneForDeadline(x._srs)).length, r.filter(x => x._srs?.auto_qua_han).length].join(); }); if (tu !== "12,5") L.push("dựng sai cảnh: " + tu);
    const a = await mo("nang"); if (!/· 12 chưa học/.test(a)) L.push("bộ trễ hạn: " + a); const b = await mo("viec"); if (!/1 chưa học/.test(b) || !/Hạn học xong [\d/]+ \(2 ngày nữa\)/.test(b)) L.push("bộ sắp tới hạn: " + b);
  });
  for (const rong of [1366, 390]) thay(`D4 NB4: ${rong}px — dòng bộ không tràn, không đè, đọc đủ tên bộ dài; tick ô chọn bộ không mở bộ`, { rong, sua: suaNB4 }, async ({ p }, L) => {
    await moEm(p); const r = await p.evaluate(() => { const ra = [];
      if (document.documentElement.scrollWidth > innerWidth) ra.push("trang tràn ngang"); const cot = new Set();
      for (const s of document.querySelectorAll('#dt-body details[data-key^="s:"] > summary')) { const h = s.getBoundingClientRect(), o = [...s.children].map(e => [e.className, e.getBoundingClientRect()]), ten = s.querySelector(".s-name");
        o.forEach(([c, b]) => { if (b.right > h.right + 1 || b.left < h.left - 1) ra.push(c + " thò ra ngoài dòng"); }); cot.add(Math.round(s.querySelector(".s-alert").getBoundingClientRect().left));
        o.forEach(([c, a], i) => o.slice(i + 1).forEach(([d, b]) => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) ra.push(`${c} đè ${d}`); }));
        if (innerWidth > 800 && ten.scrollHeight > ten.clientHeight + 1) ra.push("tên bộ bị cắt: " + ten.textContent); if (innerWidth > 800 && h.height > 50) ra.push(`dòng cao ${Math.round(h.height)}px`); }
      if (cot.size !== 1) ra.push("nhãn không thẳng cột: " + [...cot]); return ra; });
    L.push(...r); const o = p.locator('#dt-body details[data-key="s:b-hocHet"] .dt-chk'); await o.click(); await cho(150);
    if (await p.locator('#dt-body details[data-key="s:b-hocHet"]').evaluate(d => d.open)) L.push("tick mà bộ mở ra"); if (!await o.isChecked() || await p.locator("#sel-count").innerText() !== "2") L.push("tick không ăn");
  });

  // ---------- người dùng thử v203 (26/12) ----------
  thay("D4 U1: Giao thêm từ xong → ô 'Từ đến hạn ôn' đầu trang đổi ngay, bằng số tải lại và bằng số thư mục", {}, async ({ p, DB }, L) => {
    const o = () => p.evaluate(() => [...document.querySelectorAll("#dt-tiles .tile")].find(t => /Từ đến hạn ôn/.test(t.textContent)).querySelector(".t-val").textContent), mo = async () => { await p.evaluate(() => openStudentProgress("s1")); await p.waitForSelector("#dt-body details"); await cho(200); };
    await mo(); const truoc = +await o(); await p.evaluate(() => moPanelGiaoTu()); await p.waitForSelector("#panel-than input[type=checkbox]"); await cho(200);
    // chọn hai từ đang học mà yếu, chưa tới hạn
    await p.evaluate(() => { _giaoYeu.filter(w => { const st = cur.rows.find(r => r.id === w.id)._srs; return !denHanRoi(st) && !laChoDuyet(st); }).slice(0, 2).forEach(w => _giaoChon.add(w.id)); return luuGiaoTu(); }); await cho(400);
    const sau = +await o(), thuMuc = await p.evaluate(() => cur.rows.filter(r => denHanRoi(r._srs)).length); if (sau !== truoc + 2 || thuMuc !== sau) L.push(`trước ${truoc} · sau ${sau} · thư mục ${thuMuc}`);
    if (!await p.locator('#dt-body details[data-key^="s:"][open]').count()) L.push("bộ có từ vừa giao không mở sẵn");
    await p.evaluate(() => { bustQueryCache(); return loadProgressData(); }); await mo(); if (+await o() !== sau) L.push(`tải lại ra ${await o()}, ngay sau khi giao ${sau}`);
  });
  thay("D4 U6: Giao thêm từ — từ em đang xin nghỉ có nhãn 'chờ duyệt', không tick được (cả 'Chọn tất cả'); em xin nghỉ lúc panel đang mở thì chỉ từ đó bị bỏ qua, từ khác vẫn giao, báo bằng lời thường", {}, async ({ p, DB }, L) => {
    const mo = async () => { await p.evaluate(() => openStudentProgress("s1")); await p.waitForSelector("#dt-body details"); await p.evaluate(() => moPanelGiaoTu()); await p.waitForSelector(".gt-dong"); await cho(500); }, dong = id => DB.srs_states.find(r => r.student_id === "s1" && r.word_id === id), bao = () => p.locator("#toast").innerText();
    await mo(); const o = p.locator(".gt-dong", { hasText: "arid" }); if (!/chờ duyệt/.test(await o.innerText()) || !await o.locator("input").isDisabled()) L.push("từ chờ duyệt: " + gon(await o.innerText()));
    if (await o.evaluate(e => { let m = 1; for (let x = e; x; x = x.parentElement) m *= +getComputedStyle(x).opacity; return m < 1; })) L.push("làm mờ bằng opacity (chữ khó đọc)");
    await p.getByRole("button", { name: "Chọn tất cả đang hiện" }).click(); if (await p.evaluate(() => _giaoChon.has("w3"))) L.push("Chọn tất cả gồm cả từ chờ duyệt"); await p.getByRole("button", { name: "Bỏ chọn", exact: true }).click();
    // em xin nghỉ w500 đúng lúc thầy đang chọn w500 + w502
    for (const t of ["obesity", "diet"]) await p.locator(".gt-dong", { hasText: t }).locator("input").check(); Object.assign(dong("w500"), { is_retired: true, self_retired: true }); const cu = dong("w500").next_review_date;
    await p.locator("#panel-than .btn-green").click(); await cho(500); let t = await bao(); if (dong("w502").next_review_date !== ngayVn(0)) L.push("từ còn lại không được giao"); if (dong("w500").next_review_date !== cu || !dong("w500").self_retired) L.push("đụng vào từ đang chờ duyệt");
    if (!/Đã giao 1 từ/.test(t) || !/1 từ đang chờ duyệt xin nghỉ, chưa giao — duyệt hoặc từ chối ở ô Chờ duyệt trước/.test(t) || /constraint|row/.test(t)) L.push("báo: " + t);
    // chỉ chọn đúng một từ vừa bị xin nghỉ → không báo là đã giao
    await mo(); await p.locator(".gt-dong", { hasText: "treatment" }).locator("input").check(); Object.assign(dong("w506"), { is_retired: true, self_retired: true }); await p.locator("#panel-than .btn-green").click(); await cho(500); t = await bao(); if (/Đã giao/.test(t) || !/^Chưa giao từ nào · 1 từ đang chờ duyệt/.test(t)) L.push("chỉ một từ chờ duyệt: " + t);
  });
  thay("D4 U2 U3 U4: bộ học xong không ghi trễ hạn; hạn hôm nay còn từ chưa học có nhãn; thanh % ghi 'mức nhớ'", { sua: DB => { suaNB4(DB); const han = (k, n) => { DB.vocab_set_assignments.find(a => a.set_id === "b-" + k).deadline = ngayVn(n); }; han("hocHet", -5); han("viec", 0); han("chuaHoc", 0); han("ganhan", 1); han("nang", 0); } }, async ({ p }, L) => {
    await moEm(p); const mo = async k => { await p.locator(`#dt-body details[data-key="s:b-${k}"] > summary .s-name`).click(); await cho(150); return gon(await p.locator(`#dt-body details[data-key="s:b-${k}"] .bo-chi-tiet + .stat-line`).innerText()); };
    const a = await mo("hocHet"), d = ngayVn(-5).split("-").reverse().join("/"); if (/trễ hạn/i.test(a) || !a.includes(`Hạn ${d} · đã học xong`)) L.push("U2: " + a);
    const nhan = { chuaHoc: ["Hạn hôm nay · 2 từ chưa học"], viec: ["Hạn hôm nay · 1 từ chưa học", "1 việc cần xử lý"], nang: ["Hạn hôm nay · 2 từ quá hạn", "1 việc cần xử lý"], ganhan: [], hocHet: [] };
    for (const k of Object.keys(nhan)) { const r = await dongBo(p, k); if (r.nhan.join("|") !== nhan[k].join("|")) L.push(`U3 ${k}: ${JSON.stringify(r.nhan)}`); }
    if (!/hạn .* \(ngày mai\)/.test((await dongBo(p, "ganhan")).alert)) L.push("U3 ngày mai: " + (await dongBo(p, "ganhan")).alert);
    const mau = await p.evaluate(() => ["chuaHoc", "nang"].map(k => document.querySelector(`#dt-body details[data-key="s:b-${k}"] .s-alert .badge`).className)); if (!/orange/.test(mau[0]) || !/red/.test(mau[1])) L.push("U3 màu: " + mau);
  });
  for (const rong of [1366, 390]) thay(`D4 U4: ${rong}px — thanh % của bộ ghi rõ 'mức nhớ' ở dòng gập, chữ nằm gọn trong thanh; dòng từ cũng đọc được là mức nhớ`, { rong, sua: suaNB4 }, async ({ p }, L) => {
    await moEm(p); await p.locator('#dt-body details[data-key="s:b-hocHet"] > summary .s-name').click(); await cho(200);
    const r = await p.evaluate(() => { const ra = [], ghi = e => getComputedStyle(e, "::after").content, s = document.querySelector('#dt-body details[data-key="s:b-hocHet"]'), o = s.querySelector(".s-bar .membar span"); if (!/\u00a0mức nhớ/.test(ghi(o))) ra.push("dòng gập: " + ghi(o));
      if (o.scrollWidth > o.clientWidth + 1 || o.getBoundingClientRect().width > o.parentElement.getBoundingClientRect().width + 1 || o.parentElement.scrollHeight > o.parentElement.clientHeight + 2) ra.push("chữ không vừa thanh");
      const dau = s.querySelector(".word-head-row"), coDau = dau && dau.getBoundingClientRect().height > 0 && /Mức nhớ/.test(dau.textContent); if (!coDau && !/\u00a0mức nhớ/.test(ghi(s.querySelector(".word-row .membar span")))) ra.push("dòng từ không nói là % gì"); return ra; });
    L.push(...r);
  });

  // ---------- NB5 · Lớp & Học sinh ----------
  const suaNB5 = DB => { for (let i = 0; i < 36; i++) DB.students.push({ id: "t" + i, display_name: i ? "Nguyễn Hoàng Bảo " + i : "Tôn Nữ Hoàng Phương Thảo Nguyên Khánh Linh Bảo Trâm", username: "hs" + i, class_id: "c1", is_active: true, password_plain: "x", level: "5.5", sort_order: 60 + i, created_at: new Date().toISOString() }); };
  const moLop = async p => { await p.locator('nav [data-tab="classes"]').click(); await p.waitForSelector('tr[data-stu="s1"]'); await cho(300); };
  const oTienDo = p => p.evaluate(() => location.hash === "#progress/student/s1" && !document.getElementById("pg-view-student").classList.contains("hidden"));
  for (const rong of [1366, 390]) thay(`D4 NB5: ${rong}px — dòng em không còn nút "Tiến độ" (đầu lớp vẫn có), tên là chỗ bấm ≥ 44px không trùm lên nút nào; •••, Level, tay cầm không mở Tiến độ`, { rong, sua: suaNB5 }, async ({ p }, L) => {
    await moLop(p); const r = await p.evaluate(() => { const ra = [], the = document.querySelector('[data-class-wrap="c1"]'), nut = o => [...o.querySelectorAll("button")].filter(b => /Tiến độ/.test(b.textContent)).length;
      const tr = [...the.querySelectorAll("tr[data-stu]")]; if (tr.length < 36) ra.push("dựng sai cảnh: " + tr.length + " em"); if (tr.some(nut)) ra.push(`${tr.filter(nut).length} dòng còn nút Tiến độ`); if (nut(the.querySelector(".lop-dau")) !== 1) ra.push("đầu lớp mất nút Tiến độ");
      if (document.documentElement.scrollWidth > innerWidth) ra.push("trang tràn ngang");
      for (const t of tr) { const a = t.querySelector("a"), h = a.getBoundingClientRect(); if (h.height < 44) { ra.push(`${t.dataset.stu}: tên cao ${Math.round(h.height)}px`); break; } if (a.querySelector("button, select, input, .draghandle")) ra.push("nút nằm trong link tên");
        for (const e of t.querySelectorAll("button, select, .draghandle")) { const b = e.getBoundingClientRect(); if (b.width && b.left < h.right - 1 && h.left < b.right - 1 && b.top < h.bottom - 1 && h.top < b.bottom - 1) ra.push(`${t.dataset.stu}: tên đè ${e.className || e.tagName}`); } }
      const m = tr.map(t => Math.round(t.querySelector("button").getBoundingClientRect().right)); if (new Set(m).size !== 1) ra.push("nút ••• không thẳng cột"); return ra; });
    L.push(...r); const tr = p.locator('tr[data-stu="s1"]'); await tr.locator('button[aria-label="Việc khác"]').click(); if (!await p.locator("#hs-menu").isVisible()) L.push("••• không mở menu"); if (await oTienDo(p)) L.push("bấm ••• mà mở Tiến độ"); await p.keyboard.press("Escape");
    if (rong > 700) { await tr.locator("select").click(); await p.keyboard.press("Escape"); await tr.locator(".draghandle").click(); if (await oTienDo(p)) L.push("bấm Level / tay cầm mà mở Tiến độ"); }
    else if (!/›/.test(await tr.locator("a b").evaluate(b => getComputedStyle(b, "::after").content))) L.push("điện thoại: tên không có dấu ›");
    const h = await tr.locator("a").boundingBox(); await p.mouse.click(h.x + 6, h.y + h.height - 4); await cho(400); if (!await oTienDo(p)) L.push("bấm mép dưới tên (tên đăng nhập) không vào Tiến độ");
  });
  thay("D4 NB5: đi bằng bàn phím — Tab tới tên thấy viền, Enter mở Tiến độ của đúng em", {}, async ({ p }, L) => {
    await moLop(p); await p.locator("#hs-sort:visible").focus(); let toi = false;
    for (let i = 0; i < 12 && !toi; i++) { await p.keyboard.press("Tab"); toi = await p.evaluate(() => !!document.activeElement.closest('tr[data-stu="s1"]') && document.activeElement.tagName === "A"); }
    if (!toi) return L.push("Tab không tới tên em"); if (await p.evaluate(() => { const c = getComputedStyle(document.activeElement); return c.outlineStyle === "none" || !parseFloat(c.outlineWidth); })) L.push("không thấy viền con trỏ");
    await p.keyboard.press("Enter"); await cho(400); if (!await oTienDo(p)) L.push("Enter không mở Tiến độ");
  });

  await chay();
};

if (require.main === module) chayRieng(module.exports);
