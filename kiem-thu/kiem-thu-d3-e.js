// ĐỢT 3 SAU RÀ SOÁT 25/12 — trang em, chữ / nút / biểu tượng (kế hoạch docs/superpowers/plans/2026-12-26-dot-3-chu-nut.md, Session E).
// Chromium thật trên web giả CÓ NHỚ. kiem-thu-mobile.js gọi khối này; chạy riêng: node kiem-thu/kiem-thu-d3-e.js ["B4|A14"]
const { dungCu, gomPhep, chayRieng, ngayVn, cho } = require("./kiem-thu-d1-e.js");

module.exports = async function ({ browser, APP, ghi, loc = null }) {
  const { moEm: moEmGoc, xongTrangChu, vanHoc, vaoBai, toast, xoaToast, man, lich, traLoi, lamHet } = dungCu({ browser, APP });
  const moEm = async o => { const M = await moEmGoc(o); M.p.setDefaultTimeout(10000); return M; };
  const { em, chay } = gomPhep({ moEm, ghi, loc });
  const srs = (DB, w) => DB.srs_states.find(r => r.student_id === "s1" && r.word_id === w);
  const chu = (p, sel) => p.locator(sel).first().innerText().then(t => t.replace(/\s+/g, " ").trim());
  const MAY_TINH = { rong: 1366, cao: 768 };
  // cao / rộng vùng bấm thật (kể cả ::before nới vùng): dò điểm quanh tâm nút
  const vungCham = (p, sel) => p.locator(sel).first().evaluate(e => { e.scrollIntoView({ block: "center" }); const o = e.getBoundingClientRect(), x = o.left + o.width / 2, y = o.top + o.height / 2;
    const trung = (dx, dy) => { const t = document.elementFromPoint(x + dx, y + dy); return !!t && (t === e || e.contains(t)); };
    return trung(0, -21) && trung(0, 21) && trung(-21, 0) && trung(21, 0) ? "" : `${Math.round(o.width)}×${Math.round(o.height)}`; });

  // ---------- E1 · lời báo, hộp, màn kết quả ----------
  const HOP = "#modal-root .modal-back";
  const bamDang = async (p, dang) => { await p.waitForSelector("#mode-buttons .mode-dong"); const noi = p.locator("#mode-buttons .noi", { hasText: dang });
    await (await noi.count() ? noi.locator(".m-nut") : p.locator("#mode-buttons").getByText(dang, { exact: true })).click(); };
  const moDang = async (p, dang, bo = "set4") => { await p.evaluate(b => openSet(b), bo); await p.getByRole("button", { name: "Bài tập" }).click(); await bamDang(p, dang); };
  // mở một dạng rồi xem: "hop" = hộp hỏi, "bai" = vào thẳng bài
  const raGi = p => Promise.race([p.waitForSelector(HOP).then(() => "hop"), p.waitForSelector("#session-area .the-de, #session-area .match-grid").then(() => "bai")]);
  em("D3 B4: hộp 'Em còn ôn tập chưa xong' chỉ hiện lần đầu mỗi ngày — đổi dạng, làm tiếp, tải lại, tab thứ hai đều vào thẳng; sang ngày VN khác thì hỏi lại", {}, async ({ p, ctx, url }, L) => {
    const xem = async (q, ten, dang, mong) => { await moDang(q, dang); const r = await raGi(q); if (r !== mong) L.push(`${ten}: ${r}`); if (r === "hop") await vanHoc(q); await q.waitForSelector("#session-area .the-de, #session-area .match-grid"); };
    await xem(p, "lần đầu", "Chọn nghĩa đúng", "hop"); await xem(p, "đổi dạng", "Nối từ — nghĩa", "bai"); await xem(p, "làm tiếp", "Chọn nghĩa đúng", "bai");
    await p.reload(); await xongTrangChu(p); await xem(p, "tải lại", "Chọn nghĩa đúng", "bai");
    const p2 = await ctx.newPage(); await p2.goto(url); await xongTrangChu(p2); await xem(p2, "tab hai", "Nối từ — nghĩa", "bai"); await p2.close();
    const khoa = await p.evaluate(() => Object.keys(localStorage).find(k => k.startsWith("vocab_nhac_on_"))); if (!khoa?.endsWith("s1")) L.push("không nhớ theo em: " + khoa);
    await p.evaluate(([k, n]) => localStorage.setItem(k, n), [khoa, ngayVn(-1)]); await p.reload(); await xongTrangChu(p); await xem(p, "ngày khác", "Chọn nghĩa đúng", "hop");
  });
  em("D3 A14: hộp 'Em còn ôn tập chưa xong' — con trỏ vào hộp ngay, Tab không ra ngoài, Esc và ✕ đóng được; đóng thì ở lại màn chọn dạng, chưa mở bài", MAY_TINH, async ({ p, W }, L) => {
    const trong = () => p.evaluate(() => !!document.activeElement?.closest("#modal-root .modal"));
    await moDang(p, "Chọn nghĩa đúng"); await p.waitForSelector(HOP); if (!await trong()) L.push("mở hộp: con trỏ ở ngoài"); await p.keyboard.press("Tab"); if (!await trong()) L.push("Tab ra khỏi hộp");
    await p.keyboard.press("Escape"); await cho(150); if (await p.locator(HOP).count()) L.push("Esc không đóng"); await cho(500); if (await man(p) !== "modes") L.push("sau Esc ở màn " + await man(p));
    if (W.DB.study_sessions.some(s => s.kind === "exercise" && s.status === "in_progress" && s.set_id === "set4")) L.push("đóng hộp mà vẫn mở bài");
    await p.evaluate(() => { localStorage.removeItem("vocab_nhac_on_s1"); _ngayNhacOn = null; }); await bamDang(p, "Chọn nghĩa đúng"); await p.waitForSelector(HOP); await p.locator(HOP + " .hop-x").click(); await cho(200); if (await p.locator(HOP).count()) L.push("✕ không đóng");
    await p.evaluate(() => { localStorage.removeItem("vocab_nhac_on_s1"); _ngayNhacOn = null; }); await bamDang(p, "Chọn nghĩa đúng"); await p.waitForSelector("#modal-root [data-ok]:not(:disabled)"); if (await p.evaluate(() => document.activeElement?.dataset?.ok === undefined)) L.push("hết 3 giây con trỏ không ở nút chính");
  });
  const moOn = async (p, muc) => { await p.evaluate(m => moMucOn(m, true), muc); await p.waitForSelector("#session-area .the-de, #session-area .type-box"); };
  em("D3 A13: màn kết quả bài ôn — từ em Bỏ qua gọi là 'từ bỏ qua', không phải 'từ sai'; nút sang mục khác ghi số từ CÒN phải ôn", { sua: lich({ w1: -1, w2: 0, w4: 0, w500: 0 }) }, async ({ p }, L) => {
    // mục hôm nay: làm dở (1 câu) rồi thoát → còn ít hơn tổng
    await moOn(p, "today"); const con = async () => p.evaluate(async () => { const b = await layBuckets(), s = await docRv(); return [demConLai("today", b, s).tu, b.today.length]; });
    const n0 = (await con())[1]; for (let i = 0; i < 6; i++) { const [c, n] = await con(); if (c < n) break; const k = await p.evaluate(() => curSession.current_index); await traLoi(p); await p.waitForFunction(x => curSession.current_index > x, k); await cho(700); }
    const [c1, n1] = await con(); if (!(c1 < n1)) return L.push(`dựng sai cảnh: ${c1}/${n1} (${n0})`);
    await p.evaluate(() => confirmExit()); await moOn(p, "od1");
    for (let i = 0; i < 6 && !await p.locator(".man-xong").count(); i++) { const k = await p.evaluate(() => curSession.current_index), n = await p.evaluate(() => curSession.question_order.length); if (k >= n) break; await p.locator("#btn-skip").click(); await p.waitForSelector("#btn-next"); await p.locator("#btn-next").click(); await cho(200); }
    await p.waitForSelector(".man-xong"); const t = (await p.evaluate(() => document.querySelector(".man-xong").textContent)).replace(/\s+/g, " ");
    if (!/Làm lại 1 từ bỏ qua/.test(t) || /từ sai/.test(t)) L.push("kết quả: " + t); const k = (t.match(/Ôn tập hôm nay — (\d+) từ/) || [])[1]; if (+k !== c1) L.push(`nút mục hôm nay ghi ${k}, còn ${c1}/${n1}`);
    await p.evaluate(() => showReviewHub()); await p.waitForSelector("#rh-khoi .rh-box.od1 .rh-nut"); const h = await chu(p, "#rh-khoi .rh-box.od1 .rh-nut"); if (!/Làm lại 1 từ bỏ qua/.test(h)) L.push("tab Ôn tập: " + h);
  });
  em("D3 A12: từ chưa có câu — lời báo không nói 'đã báo thầy/cô'; kê hết thì không có '…', còn thì ghi '+N từ'", {}, async ({ p }, L) => {
    const goc = await p.evaluate(async () => { const cu = startExerciseSession, ra = []; for (const ds of [["adapt", "arid"], ["a", "b", "c", "d"]]) { startExerciseSession = async (...a) => ({ ...await cu(...a), outOfQ: ds }); hopKhuyenNghi = async () => false; curSetId = "set4"; await startMode("meaning_mc"); ra.push(document.getElementById("bai-bao").textContent); } return ra; });
    if (goc.some(t => /đã báo/.test(t) || !/Em nhắn thầy\/cô thêm câu, hoặc thử dạng khác/.test(t))) L.push(goc[0]); if (/…|\.\.\./.test(goc[0])) L.push("2 từ mà có ba chấm: " + goc[0]); if (!/a, b \+2 từ/.test(goc[1])) L.push("4 từ: " + goc[1]);
  });
  em("D3 N6: flashcard mở từ màn kết quả — thẻ cuối có 'Kết thúc lượt', bấm thì ra khỏi thẻ, không ghi gì vào kho", { sua: lich({ w1: 0, w2: 0 }) }, async ({ p, W }, L) => {
    await p.locator("#cta-main").click(); await p.waitForSelector("#session-area .the-de, #session-area .type-box"); await lamHet(p); const dau = W.DB.flashcard_marks.length;
    await p.evaluate(() => document.querySelectorAll(".xong-them").forEach(d => d.open = true)); await p.getByRole("button", { name: "Xem flashcard" }).click(); await p.waitForSelector("#fc-card");
    const n = await p.evaluate(() => fc.order.length); if (n > 1 && await p.locator(".fc-xong").count()) L.push("chưa tới thẻ cuối đã có nút"); for (let i = 1; i < n; i++) await p.evaluate(() => fcNav(1));
    if (!await p.locator(".fc-xong").count()) return L.push("thẻ cuối không có nút Kết thúc lượt"); await p.locator(".fc-xong").click(); await cho(400); if (await man(p) === "flashcard") L.push("bấm mà vẫn ở màn thẻ"); if (W.DB.flashcard_marks.length !== dau) L.push("thẻ chỉ xem mà ghi kho");
  });
  em("D3 N6: màn kết quả khuyên 'làm thêm một lượt ở mục quá hạn' thì có nút tới đúng mục ấy", { sua: lich({ w1: -1, w2: 0 }) }, async ({ p }, L) => {
    await moOn(p, "od1"); for (let i = 0; i < 6; i++) { if (await p.evaluate(() => curSession.current_index >= curSession.question_order.length)) break; const k = await p.evaluate(() => curSession.current_index); await traLoi(p, false); await p.waitForSelector("#btn-next"); await p.locator("#btn-next").click(); await cho(250); if (await p.evaluate(() => curSession.current_index) <= k) break; }
    await p.waitForSelector(".man-xong"); await moOn(p, "today"); await lamHet(p); const t = await p.evaluate(() => document.querySelector(".man-xong").textContent);
    if (!/ở mục quá hạn/.test(t)) return L.push("dựng sai cảnh: " + t.replace(/\s+/g, " ")); const nut = p.locator(".man-xong button", { hasText: "Quá hạn 1 ngày" }); if (!await nut.count()) return L.push("không có nút tới mục quá hạn"); await nut.first().click(); await p.waitForFunction(() => curSession?.mode === "od1" && curSession.round_no === 2, null, { timeout: 8000 });
  });
  em("D3 A17: 'Nên làm mục quá hạn trước' — nút đậm có chữ 'Làm'; đếm đúng số mục", { sua: lich({ w1: -2, w2: -1, w4: 0 }) }, async ({ p }, L) => {
    await p.evaluate(() => moMucOn("today")); await p.waitForSelector("#session-area .btn-sun"); const t = await chu(p, "#session-area"), n = await chu(p, "#session-area .btn-sun"); if (!/^Làm mục "Quá hạn 2 ngày"/.test(n)) L.push("nút: " + n); if (/cả hai/.test(t) || !/làm xong cả 3 mục/.test(t)) L.push(t.slice(-90));
  });
  em("D3 A21: hôm nay không có từ phải ôn → Trang chủ và Ôn tập không khen 'xong ôn tập'; hướng dẫn lần đầu không nói ngược nút", { sua: lich({}) }, async ({ p }, L) => {
    const c = await chu(p, "#cta-main"); if (/Xong ôn tập|ôn xong/.test(c) || !/Hôm nay không có từ phải ôn/.test(c)) L.push("Trang chủ: " + c); await p.evaluate(() => showReviewHub()); await p.waitForSelector("#rh-tong .cta-main"); const h = await chu(p, "#rh-tong"); if (/ôn xong hết/.test(h)) L.push("Ôn tập: " + h);
    const hd = await p.evaluate(() => BUOC_HUONG_DAN.map(b => b.noi).join(" ")); if (/Hôm nay em chưa có gì để ôn|vì chưa có gì để ôn/.test(hd)) L.push("hướng dẫn khẳng định hôm nay chưa có gì để ôn");
  });

  // ---------- E2 · nhãn và số ----------
  const moTienDo = async p => { await p.locator("#nav-progress").click(); await p.waitForFunction(() => document.querySelector("#pg-tiles .tile.sun .t-val") && document.querySelector("#pg-body summary"), null, { timeout: 15000 }); };
  const dong = w => `#pg-body [data-key="w:${w}"]`;
  em("D3 B2: Tiến độ — 'Xin nghỉ' và ⚡ nằm trong menu ⋯ có chữ như ở bộ từ, không còn nút ✓; bấm trong menu ăn, rút lời được", { sua: lich({ w1: 0 }) }, async ({ p, W }, L) => {
    await moTienDo(p); await p.locator('#pg-body [data-key="s:set5"] > summary').click(); const d = p.locator(dong("w500")); await d.waitFor();
    if (await p.locator("#pg-body .wl-act .ok").count()) L.push("còn nút ✓ xanh"); if (await d.locator(".wl-act > .btn-icon").count() !== 1) L.push("ngoài menu còn " + await d.locator(".wl-act > .btn-icon").count() + " nút (chỉ nút nghe)");
    await d.locator("[data-menu-tu]").click(); const m = (await d.locator(".w-menu").innerText()).replace(/\s+/g, " ").trim(); if (m !== "Ưu tiên Xin nghỉ từ này") return L.push("menu: " + m);
    const o = await d.locator(".w-menu").boundingBox(); if (o.x < 0 || o.x + o.width > 390) L.push("menu tràn màn"); if (await vungCham(p, dong("w500") + " .w-menu [data-nghi]")) L.push("mục menu nhỏ hoặc bị che");
    await d.getByText("Xin nghỉ từ này").click(); await p.waitForFunction(q => /chờ thầy\/cô duyệt/.test(document.querySelector(q)?.textContent), dong("w500")); if (!srs(W.DB, "w500").self_retired) L.push("không ghi lời xin");
    await d.locator("[data-menu-tu]").click(); await d.getByText("Rút lời xin nghỉ").click(); await p.waitForFunction(q => !/chờ thầy/.test(document.querySelector(q)?.textContent), dong("w500")); if (srs(W.DB, "w500").self_retired) L.push("không rút được");
    await p.locator(dong("w501") + " [data-menu-tu]").click(); await p.locator(dong("w501")).getByText("Ưu tiên").click(); await p.waitForFunction(q => /cần ôn/.test(document.querySelector(q)?.textContent), dong("w501"));
  });
  em("D3 A26: dòng từ ở Tiến độ — chấm màu có chữ 'còn yếu' / 'nhớ tốt'; '1/2' ghi rõ 'đúng 1/2 câu'; quá hạn ghi 'quá hạn N ngày'", { sua: lich({ w1: -2 }) }, async ({ p }, L) => {
    await moTienDo(p); await p.evaluate(() => document.querySelectorAll("#pg-body details").forEach(d => { d.open = true; })); await cho(300);
    const ds = await p.evaluate(() => [...document.querySelectorAll("#pg-body .w-row")].map(r => ({ w: r.dataset.key, mau: r.querySelector(".wl-dot").className, c: r.querySelector(".wl-tags").textContent.replace(/\s+/g, " ").trim() })));
    for (const d of ds) { if (/warn/.test(d.mau) !== /còn yếu/.test(d.c) && !/bad/.test(d.mau)) L.push(d.w + ": " + d.mau + " · " + d.c); if (/good/.test(d.mau) && !/nhớ tốt/.test(d.c)) L.push(d.w + ": " + d.c); if (/\d+\/\d+/.test(d.c) && !/đúng \d+\/\d+ câu/.test(d.c)) L.push(d.w + " số trơ: " + d.c); }
    const w1 = ds.find(d => d.w === "w:w1").c; if (!/quá hạn 2 ngày/.test(w1) || !/đúng \d+\/\d+ câu/.test(w1)) L.push("w1: " + w1);
  });
  em("D3 D2b-the: thẻ bộ có từ chờ duyệt chưa học — số không cộng quá tổng; chờ duyệt đã học thì vẫn ghi riêng", { sua: DB => { DB.srs_states.push({ id: "r41", student_id: "s1", word_id: "w41", stage: 0, correct_days: 0, lapses: 0, is_retired: true, self_retired: true, auto_qua_han: false }); Object.assign(srs(DB, "w500"), { is_retired: true, self_retired: true }); } }, async ({ p }, L) => {
    const mo = b => p.evaluate(x => [...document.querySelectorAll("#sets-list .set-card")].find(c => c.getAttribute("onclick").includes(`'${x}'`)).querySelector(".sc-bar").title, b);
    const a = await mo("set4"); if (!/5 chưa học, có 1 đang chờ duyệt/.test(a) || /· 1 chờ duyệt/.test(a)) L.push("set4: " + a); const b = await mo("set5"); if (!/19 đang học/.test(b) || !/· 1 chờ duyệt/.test(b)) L.push("set5: " + b);
  });
  em("D3 A27: thẻ bộ đã học hết — không lặp '20/20' cạnh thanh; bộ hạn đã qua ghi bằng chữ 'hạn đã qua'", { sua: DB => { lich({})(DB); DB.vocab_set_assignments.filter(a => a.set_id === "set1").forEach(a => { a.deadline = ngayVn(-20); }); } }, async ({ p }, L) => {
    const ds = await p.evaluate(() => [...document.querySelectorAll("#sets-list .set-card")].map(c => [c.getAttribute("onclick").match(/'(.+)'/)[1], c.querySelector(".sc-tags")?.textContent.replace(/\s+/g, " ").trim() || ""]));
    ds.forEach(([b, t]) => { if (/\d+\/\d+/.test(t)) L.push(`${b}: ${t}`); }); const s1 = ds.find(d => d[0] === "set1")[1]; if (!/hạn đã qua/.test(s1)) L.push("set1: " + s1); if (/hạn đã qua/.test(ds.find(d => d[0] === "set5")[1])) L.push("set5 không hạn mà ghi hạn đã qua");
  });
  em("D3 cần ôn: từ mới làm ở bài tập, chưa ôn → 'đã làm 0/2' · nút '2 từ' · Tiến độ '2'; làm 1 từ trong bài ôn → 1/2 · còn 1", { sua: DB => { lich({ w1: 0, w2: 0 })(DB); DB.question_attempts.push({ id: 900001, student_id: "s1", session_id: "bt", word_id: "w2", question_id: null, exercise_kind: "listen_type", result: "correct", is_first_of_day: true, answered_at: new Date().toISOString() }); } }, async ({ p }, L) => {
    const xem = async (ten, da, con) => { const a = await chu(p, "#goal-card .goal-so"), n = await chu(p, "#cta-main"); if (!a.includes(`${da}/2 từ`)) L.push(`${ten} khối Hôm nay: ${a}`); if (con && !da && !n.includes(`${con} từ`)) L.push(`${ten} nút: ${n}`);
      await p.evaluate(() => showReviewHub()); await p.waitForSelector("#rh-khoi .rh-box"); const s = await chu(p, "#rh-sub"); if (!s.includes(`đã làm ${da} từ`)) L.push(`${ten} Ôn tập: ${s}`); await moTienDo(p); await p.waitForFunction(() => /\d/.test(document.querySelector("#pg-tiles .tile.sun .t-val").textContent)); const t = await chu(p, "#pg-tiles .tile.sun .t-val"); if (t !== String(con)) L.push(`${ten} Tiến độ: ${t}`); };
    await xem("chưa ôn", 0, 2); await moOn(p, "today"); for (let i = 0; i < 4 && await p.evaluate(() => demConLai("today", { today: [{ id: "w1" }, { id: "w2" }] }, { inProg: { today: curSession }, done: {} }).tu) > 1; i++) { const k = await p.evaluate(() => curSession.current_index); await traLoi(p); await p.waitForFunction(x => curSession.current_index > x, k); await cho(700); }
    await p.evaluate(() => { confirmExit(); showHome(); }); await cho(300); await xongTrangChu(p); await xem("ôn 1 từ", 1, 1);
  });

  // ---------- E3 · nút, vùng chạm, bàn phím, chữ ----------
  const quenNhac = p => p.evaluate(() => { hopKhuyenNghi = async () => false; localStorage.setItem("vocab_nhac_on_s1", todayStr()); });
  em("D3 N5: máy tính — Esc thoát bài (chọn, gõ) và flashcard như ✕; Esc đang đóng hộp / menu thì không thoát bài", MAY_TINH, async ({ p }, L) => {
    await quenNhac(p); for (const dang of ["Chọn nghĩa đúng", "Gõ từ theo nghĩa"]) { await moDang(p, dang); await p.waitForSelector("#session-area .the-de"); await p.waitForTimeout(200); await p.keyboard.press("Escape"); await p.waitForFunction(() => curView === "set", null, { timeout: 4000 }).catch(() => L.push(dang + ": Esc không thoát")); }
    await p.evaluate(() => moTheGhiNho("meaning")); await p.waitForSelector("#fc-card"); await p.keyboard.press("Escape"); await p.waitForFunction(() => curView === "set", null, { timeout: 4000 }).catch(() => L.push("flashcard: Esc không thoát"));
    await moDang(p, "Chọn nghĩa đúng"); await p.waitForSelector("#session-area .the-de"); await p.evaluate(() => modal("<h3>Thử</h3><button>Đóng</button>")); await cho(100); await p.keyboard.press("Escape"); await cho(200); if (await p.locator(HOP).count()) L.push("Esc không đóng hộp"); if (await man(p) !== "session") L.push("Esc đóng hộp mà thoát luôn bài");
  });
  em("D3 A15: nối sai có chữ báo (đọc được cho trình đọc màn hình), nối đúng thì chữ mất; mất mạng lúc gõ thì chữ em gõ còn nguyên", {}, async ({ p, mang }, L) => {
    await quenNhac(p); await moDang(p, "Nối từ — nghĩa"); await p.waitForSelector(".match-grid"); const cap = async dung => { const [a, b] = await p.evaluate(d => { const t = document.querySelector("#m-left .match-item:not(.matched)"), ds = [...document.querySelectorAll("#m-right .match-item:not(.matched)")]; const q = ds.find(x => (x.dataset.id === t.dataset.id) === d); return [t.dataset.id, q.dataset.id]; }, dung); await p.locator(`#m-left [data-id="${a}"]`).click(); await p.locator(`#m-right [data-id="${b}"]`).click(); };
    const y0 = (await p.locator(".match-grid").boundingBox()).y; await cap(false); const b = p.locator("#session-area [role=status]"); if (!await b.count() || !/Chưa đúng/.test(await b.first().innerText())) return L.push("nối sai không có chữ"); if ((await p.locator(".match-grid").boundingBox()).y !== y0) L.push("chữ báo làm các ô nhảy chỗ"); await cho(600); await cap(true); if (/Chưa đúng/.test(await b.first().innerText())) L.push("nối đúng rồi chữ sai còn đó");
    await p.evaluate(() => confirmExit()); await cho(300); await moDang(p, "Gõ từ theo nghĩa"); await p.waitForSelector("#type-input"); mang.kieu = "mat"; await p.fill("#type-input", "zebra"); await p.click("#btn-check"); await p.waitForSelector("#btn-luu-lai"); if (await p.locator("#type-input").inputValue() !== "zebra" || !await p.locator("#type-input").isVisible()) L.push("mất chữ đã gõ");
  });
  em("D3 A16: 390 — 'Hủy lượt này', các nút ở 'Nên làm mục quá hạn trước' / 'Em đã trả lời đúng hết' ≥ 44px; hộp hủy không có 'Hủy lượt' cạnh 'Hủy'; không hai nút làm cùng việc", { sua: lich({ w1: -1, w2: 0 }) }, async ({ p }, L) => {
    const nho = async ten => { const ds = await p.evaluate(() => [...document.querySelectorAll("#session-area button")].filter(b => b.offsetHeight < 44).map(b => b.textContent.trim() + " " + b.offsetHeight)); if (ds.length) L.push(`${ten}: ${ds.join(", ")}`); };
    await p.evaluate(() => moMucOn("today")); await p.waitForSelector("#session-area .btn-sun"); await nho("nên làm trước"); await p.evaluate(() => openReviewList("today")); await p.waitForSelector("#review-list-body .word-row");
    await p.evaluate(() => { startReviewBucket = async () => ({ allCorrect: true }); return moMucOn("today"); }); await p.waitForSelector("#session-area .btn-green"); await nho("đúng hết"); const n = await p.locator("#session-area button").allInnerTexts(); if (n.length !== 1) L.push("vào từ danh sách mà có " + n.join(" | "));
    await quenNhac(p); await moDang(p, "Chọn nghĩa đúng"); await p.waitForSelector("#session-area .the-de"); await traLoi(p); await cho(700); await p.evaluate(() => { confirmExit(); openModePicker(); }); await p.waitForSelector(".m-cancel"); const o = await vungCham(p, ".m-cancel"); if (o) L.push("Hủy lượt này: " + o);
    await p.locator(".m-cancel").click(); await p.waitForSelector("#dlg-root .dlg-actions"); const nut = await p.locator("#dlg-root .dlg-actions button").allInnerTexts(); if (nut.includes("Hủy")) L.push("hộp: " + nut.join(" | "));
  });
  em("D3 NB7: hướng dẫn lần đầu có 'Bỏ qua' (nhớ luôn), mở lại được ở ⓘ; bước 2 đúng 2 câu", { huongDan: true }, async ({ p }, L) => {
    await p.waitForSelector(".hd-buoc"); const b = p.locator(".hd-buoc").getByRole("button", { name: /Bỏ qua/ }); if (!await b.count()) return L.push("không có nút Bỏ qua"); await b.click(); await cho(200); if (await p.locator(".hd-buoc").count()) L.push("bấm mà không đóng"); await p.reload(); await xongTrangChu(p); await cho(300); if (await p.locator(".hd-buoc").count()) L.push("tải lại hiện nữa");
    await p.locator("#view-home .nut-cach-hoc").click(); await p.getByRole("button", { name: "Xem hướng dẫn từng bước" }).click(); if (!await p.locator(".hd-buoc").count()) L.push("ⓘ không mở lại được"); const so = await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = BUOC_HUONG_DAN[2].noi; return d.textContent.split(/[.!](?=\s|$)/).filter(x => x.trim()).length; }); if (so !== 2) L.push("bước 2 có " + so + " câu");
  });
  em("D3 B12: gõ từ theo đồng nghĩa, sai → 'Các từ được tính đúng' kê đúng những từ web nhận, không kê từ ở đề", { sua: DB => { const g = DB.word_senses.find(x => x.word_id === "w41"); ["syllabus", "programme"].forEach((t, i) => DB.word_synonyms.push({ id: "yd" + i, sense_id: g.id, synonym_text: t })); } }, async ({ p }, L) => {
    await quenNhac(p); await moDang(p, "Gõ từ theo đồng nghĩa"); await p.waitForSelector("#type-input"); await p.fill("#type-input", "zzz"); await p.click("#btn-check"); await p.waitForSelector(".xem-du");
    const r = await p.evaluate(() => { const it = curSession.question_order[curSession.current_index - 1], ds = [...document.querySelectorAll(".xem-du .badge")].map(b => b.textContent); return { chu: document.querySelector(".xd-ghi").textContent, ds, sai: ds.filter(t => !checkTyped(t, it)), de: it.prompt }; });
    if (r.chu !== "Các từ được tính đúng") L.push(r.chu); if (r.sai.length || r.ds.includes(r.de) || r.ds.length !== 2) L.push(`đề ${r.de}: kê ${r.ds.join(", ")}`);
  });
  em("D3 NB11: menu hình người có dòng tên đăng nhập · lớp; mở Đổi mật khẩu thì menu đóng, lời báo không đè nút", {}, async ({ p }, L) => {
    await p.locator("#tai-khoan > summary").click(); await p.waitForFunction(() => document.getElementById("whoami-phu")?.textContent).catch(() => {}); const t = await chu(p, ".tb-phai"); if (!/an01 · Lớp /.test(t)) L.push("menu: " + t);
    await p.getByRole("button", { name: "Đổi mật khẩu" }).click(); await p.waitForSelector(".hop-mk"); if (await p.evaluate(() => document.getElementById("tai-khoan").open)) L.push("menu còn mở sau hộp"); await p.locator(".hop-mk .btn-sun").click(); await cho(450);
    const de = await p.evaluate(() => { const a = document.getElementById("toast").getBoundingClientRect(), b = document.querySelector(".hop-mk .btn-sun").getBoundingClientRect(); return !document.querySelector("#toast.show") ? "không có lời báo" : a.bottom > b.top && a.top < b.bottom && a.right > b.left && a.left < b.right ? "lời báo đè nút" : ""; }); if (de) L.push(de);
  });
  em("D3 N4: 390 có bàn phím — Tab tới đâu, nút đang chọn không nằm khuất sau thanh dưới; flashcard không có dòng phím tắt", {}, async ({ p }, L) => {
    const khuat = []; for (let i = 0; i < 24; i++) { await p.keyboard.press("Tab"); await cho(30); const r = await p.evaluate(() => { const a = document.activeElement, o = a.getBoundingClientRect(), n = document.querySelector(".topbar nav").getBoundingClientRect(); return a !== document.body && !a.closest(".topbar") && o.bottom > n.top + 1 ? a.textContent.trim().slice(0, 20) + " " + Math.round(o.bottom - n.top) : ""; }); if (r) khuat.push(r); } if (khuat.length) L.push("khuất: " + khuat.join(", "));
    await p.evaluate(() => openSet("set4")); await p.evaluate(() => moTheGhiNho("meaning")); await p.waitForSelector("#fc-card"); if (/Phím:/.test(await chu(p, ".fc-goi-y"))) L.push("flashcard còn dòng phím tắt");
  });
  em("D3 A29: bấm ⓘ rồi đóng hộp → không bong bóng nào đè nút hình người; nút đậm không có dòng phụ lặp tên nút", MAY_TINH, async ({ p }, L) => {
    await p.locator("#view-home .nut-cach-hoc").click(); await p.waitForSelector(HOP); await p.keyboard.press("Escape"); await p.mouse.move(5, 700); await cho(400); const r = await p.evaluate(() => { const b = document.querySelector("#view-home .nut-cach-hoc"), s = getComputedStyle(b, "::after"); return b.dataset.tip && s.visibility !== "hidden" && s.opacity !== "0" ? b.dataset.tip : ""; }); if (r) L.push("còn bong bóng: " + r);
    const [a, b] = await p.evaluate(() => [document.querySelector("#cta-main b").textContent, document.querySelector("#cta-main b + span").textContent]); if (/Ôn tập hôm nay/.test(a) && /Ôn tập hôm nay/.test(b)) L.push(`${a} / ${b}`);
  });
  em("D3 A79: từ tiếng Anh có lang='en' — dòng từ, đề, phương án, thẻ, Tiến độ; nghĩa tiếng Việt thì không", {}, async ({ p }, L) => {
    const xem = async (ten, sel, co = true) => { const r = await p.evaluate(s => [...document.querySelectorAll(s)].filter(e => e.offsetParent).map(e => e.closest("[lang]").lang), sel); if (!r.length || r.some(x => (x === "en") !== co)) L.push(`${ten}: ${[...new Set(r)].join() || "không thấy"}`); };
    await p.evaluate(() => openSet("set4")); await p.waitForSelector("#set-words .word-row"); await xem("bộ từ", "#set-words .term"); await xem("nghĩa", "#set-words .sense-line", false); await quenNhac(p); await moDang(p, "Chọn nghĩa đúng"); await p.waitForSelector(".choice"); await xem("đề", ".q-term"); await xem("phương án nghĩa", ".ch-chu", false); await p.evaluate(() => confirmExit()); await cho(200);
    await moDang(p, "Nối từ — nghĩa"); await p.waitForSelector(".match-grid"); await xem("nối trái", "#m-left .match-item"); await xem("nối phải", "#m-right .match-item", false); await p.evaluate(() => { confirmExit(); return moTheGhiNho("meaning"); }); await p.waitForSelector("#fc-card"); await xem("thẻ", "#fc-card .term"); await p.evaluate(() => exitFlashcard()); await moTienDo(p); await p.evaluate(() => document.querySelectorAll("#pg-body details").forEach(d => { d.open = true; })); await p.waitForSelector(".wl-term"); await xem("Tiến độ", ".wl-term");
  });
  em("D3 xem chữ: câu nghe đã xem chữ → đóng hẳn tab, mở lại vẫn 'câu này không tính'", {}, async ({ p, ctx, url }, L) => {
    await quenNhac(p); await p.evaluate(() => { speak = async () => false; }); await moDang(p, "Nghe rồi viết"); await p.waitForSelector("#type-input"); await p.locator("#btn-play").click(); await p.locator("#btn-chu").click(); await p.close();
    const q = await ctx.newPage(); await q.goto(url); await xongTrangChu(q); await quenNhac(q); await moDang(q, "Nghe rồi viết"); await q.waitForSelector("#type-hint"); if (!/câu này không tính/.test(await chu(q, "#type-hint"))) L.push("mở lại: " + await chu(q, "#type-hint"));
  });

  em("D3 NB10: nghĩa của từ (bộ từ, Tiến độ, phương án sau khi sai) và chữ ô nối ≥ 16px", {}, async ({ p }, L) => {
    const co = async (ten, sel) => { const r = await p.evaluate(s => [...document.querySelectorAll(s)].filter(e => e.offsetParent).map(e => parseFloat(getComputedStyle(e).fontSize)), sel); if (!r.length || Math.min(...r) < 16) L.push(`${ten}: ${r.length ? Math.min(...r) : "không thấy"}`); };
    await p.evaluate(() => openSet("set4")); await p.waitForSelector("#set-words .word-row"); await co("bộ từ", "#set-words .sense-line"); await quenNhac(p); await moDang(p, "Nối từ — nghĩa"); await p.waitForSelector(".match-grid"); await co("ô nối", ".match-item:not(.dai)"); await p.evaluate(() => confirmExit()); await cho(200);
    await moDang(p, "Chọn nghĩa đúng"); await p.waitForSelector(".choice"); await traLoi(p, false); await p.waitForSelector(".ch-nghia"); await co("nghĩa phương án", ".ch-nghia"); await p.evaluate(() => confirmExit()); await moTienDo(p); await p.locator('#pg-body [data-key="s:set5"] > summary').click(); await p.waitForSelector(".wl-mean"); await co("Tiến độ", ".wl-mean");
  });

  await chay();
};

if (require.main === module) chayRieng(module.exports);
