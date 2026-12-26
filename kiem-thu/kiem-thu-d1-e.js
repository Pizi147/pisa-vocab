// ĐỢT 1 SAU RÀ SOÁT 25/12 — trang em (kế hoạch docs/superpowers/plans/2026-12-25-dot-1-sua-loi.md, Session E).
// Chromium thật trên web giả CÓ NHỚ. kiem-thu-mobile.js gọi khối này; chạy riêng: node kiem-thu/kiem-thu-d1-e.js ["A3|B5"]
const path = require("path");
const { moWebGia } = require("./mo-web-gia.js");
const ngayVn = n => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const SO_LUONG = Math.min(8, Math.max(4, require("os").cpus().length * 2));
const cho = ms => new Promise(r => setTimeout(r, ms));

// Dụng cụ dùng chung cho các khối phép thử phía em (D1, D2): mở em trên web giả, đổi mạng, làm bài.
function dungCu({ browser, APP }) {
  // mang.kieu: tot · mat (rớt ngay) · cham (mang.ms mỗi lượt) · treo · tre (kho nhận, trả lời không về) ; mang.hong(b) = true → riêng lượt ấy rớt
  const moEm = async ({ rong = 390, cao = 844, toi = false, sua = null, vao = true, chanCode = 0, huongDan = false, kho = 26 } = {}) => {
    const W = await moWebGia({ thuMuc: APP, kho }), mang = { kieu: "tot", ms: 2000, hong: null, xuLy: null, goi: [] };   // xuLy(b, r) → true: phép thử tự lo lượt ấy
    if (sua) sua(W.DB);
    const ctx = await browser.newContext({ viewport: { width: rong, height: cao }, isMobile: rong < 700, hasTouch: rong < 700, colorScheme: toi ? "dark" : "light" });
    const p = await ctx.newPage(), loiJs = [];
    p.on("pageerror", e => loiJs.push(e.message));
    await p.route("**/__kho", async r => {
      const b = JSON.parse(r.request().postData() || "{}"), k = mang.kieu;
      mang.goi.push(b);
      if (mang.hong && mang.hong(b)) return r.abort();
      if (mang.xuLy && await mang.xuLy(b, r)) return;
      if (k === "treo") return;
      if (k === "mat") return r.abort();
      if (k === "cham") await cho(mang.ms);
      if (k === "tre") { await r.fetch(); return; }
      return r.continue().catch(() => {});
    });
    if (chanCode) await p.route("**/js/engine3.js", async r => { await cho(chanCode); return r.continue().catch(() => {}); });
    if (huongDan) await p.addInitScript(() => localStorage.setItem("vocab_student", JSON.stringify({ id: "s1", display_name: "Nguyễn Văn An", class_id: "c1" })));
    const M = { W, mang, ctx, p, loiJs, url: W.goc + "hoc-sinh.html" + (huongDan ? "" : "?vai=em"), dong: async () => { await ctx.close(); await W.dong(); } };
    if (vao) { await p.goto(M.url, { waitUntil: "load" }); await xongTrangChu(p); }
    return M;
  };
  const xongTrangChu = p => p.waitForFunction(() => document.querySelector("#sets-list .set-card") && document.querySelector("#cta-main:not(.hidden) b")
    && !document.querySelector("#khoi-hom-nay [aria-busy=true]"), null, { timeout: 15000 });
  const vanHoc = async p => { const n = p.getByRole("button", { name: "Vẫn học bài tập" });
    await Promise.race([n.waitFor({ timeout: 6000 }).then(() => n.click({ timeout: 6000 })), p.waitForSelector("#session-area .the-de, #session-area .match-grid, #session-area .the-bao", { timeout: 9000 })]).catch(() => {}); };
  const vaoBai = async (p, dang = "Chọn nghĩa đúng", bo = "set4") => {
    await p.evaluate(b => openSet(b), bo);
    await p.getByRole("button", { name: "Bài tập" }).click();
    // dạng đang nổi "Nên làm trước" là thẻ có nút riêng; các dạng khác cả dòng là nút
    const noi = p.locator("#mode-buttons .noi", { hasText: dang }); await p.waitForSelector("#mode-buttons .mode-dong");
    await (await noi.count() ? noi.locator(".m-nut") : p.locator("#mode-buttons").getByText(dang, { exact: true })).click();
    await vanHoc(p);
    await p.waitForSelector("#session-area .the-de, #session-area .match-grid, #session-area .the-bao", { timeout: 9000 });
  };
  const toast = p => p.evaluate(() => document.getElementById("toast")?.textContent || "");
  const xoaToast = p => p.evaluate(() => { const t = document.getElementById("toast"); if (t) t.textContent = ""; });
  const man = p => p.evaluate(() => curView);
  // mọi từ đến hạn của An dời hẳn về sau, trừ những từ trong giu = { mã từ: lệch ngày }; bộ đã trễ hạn thì bỏ hạn
  const lich = giu => DB => { DB.vocab_set_assignments.forEach(a => { if (a.deadline && a.deadline < ngayVn(0)) a.deadline = null; });
    DB.srs_states.filter(x => x.student_id === "s1" && !x.is_retired).forEach(x => {
      if (x.word_id in giu) x.next_review_date = ngayVn(giu[x.word_id]); else if (x.next_review_date <= ngayVn(0)) x.next_review_date = ngayVn(5); }); };
  const luotMoi = (W, truoc) => W.DB.question_attempts.slice(truoc);
  // bấm đáp án đúng / sai của câu trắc nghiệm đang hiện; câu gõ thì gõ đáp án
  const traLoi = async (p, dung = true) => {
    const k = await p.evaluate(d => { const it = curSession.question_order[curSession.current_index];
      return it.options ? { j: d ? it.correct : (it.correct + 1) % it.options.length } : { go: d ? (it.answer || it.term) : "zzz" }; }, dung);
    if ("j" in k) return p.locator(".choice").nth(k.j).click();
    await p.fill("#type-input", k.go); await p.click("#btn-check");
  };
  // làm hết bài đang mở tới màn kết quả (chuaCuoi: dừng trước câu cuối)
  const lamHet = async (p, { dung = () => true, chuaCuoi = false } = {}) => {
    for (let lan = 0; lan < 60; lan++) {
      const o = await p.evaluate(() => ({ i: curSession.current_index, n: curSession.question_order.length }));
      if (o.i >= o.n || (chuaCuoi && o.i === o.n - 1)) break;
      await traLoi(p, dung(o.i));
      await p.waitForFunction(i => curSession.current_index > i, o.i, { timeout: 9000 });
      if (await p.locator("#btn-next").waitFor({ timeout: 250 }).then(() => true, () => false)) await p.locator("#btn-next").click();
      if (o.i + 1 < o.n) await p.waitForFunction(() => document.querySelector(".choice:not(:disabled), #type-input:not(:disabled)"), null, { timeout: 4000 });
    }
    if (!chuaCuoi) await p.waitForSelector(".man-xong", { timeout: 15000 });
  };
  return { moEm, xongTrangChu, vanHoc, vaoBai, toast, xoaToast, man, lich, luotMoi, traLoi, lamHet };
}
// Gom phép thử: em(tên, tuỳ chọn moEm, việc(M, L)) mở em riêng, lỗi đẩy vào L; chay() chạy vài phép một lúc.
function gomPhep({ moEm, ghi, loc }) {
  const ds = [];
  const thu = (ten, viec) => { if (!loc || loc.test(ten)) ds.push([ten, viec]); };
  // mỗi phép: mở em riêng, gom lỗi vào L
  const em = (ten, tuy, viec) => thu(ten, async () => { const M = await moEm(tuy), L = []; try { await viec(M, L); if (M.loiJs.length) L.push("lỗi JS: " + M.loiJs[0]); } finally { await M.dong(); } return L.length ? L.join(" · ") : true; });
  // phần lớn thời gian là chờ mạng giả, không phải máy tính
  const chay = async () => { let i = 0;
  await Promise.all(Array.from({ length: SO_LUONG }, async () => { while (i < ds.length) { const [ten, viec] = ds[i++]; let kq;
    try { kq = await viec(); } catch (e) { kq = "nổ: " + e.message.split("\n").slice(0, 3).join(" ").slice(0, 260); } ghi(ten, kq === true, String(kq)); } }));
  };
  return { thu, em, chay };
}
async function chayRieng(khoi) {     // node <tệp> ["mẫu tên"]
  const { chromium } = require("playwright-core"), fs = require("fs");
  const goc = "/opt/pw-browsers", exe = process.env.CHROME_PATH || fs.readdirSync(goc).map(d => path.join(goc, d, "chrome-linux/chrome")).find(f => fs.existsSync(f));
  const browser = await chromium.launch({ executablePath: exe }); require("./phong/phong.js")(browser);
  let hong = 0;
  await khoi({ browser, APP: process.env.APP_GOI === "1" ? require("./dong-goi.js").RA : path.join(__dirname, "..", "vocab-app"), loc: process.argv[2] ? new RegExp(process.argv[2]) : null,
    ghi: (ten, ok, ct) => { if (!ok) hong++; console.log((ok ? "✓ " : "✗ ") + ten + (ok ? "" : "\n     → " + ct)); } });
  await browser.close(); process.exit(hong ? 1 : 0);
}

module.exports = async function ({ browser, APP, ghi, loc = null }) {
  const { moEm, xongTrangChu, vanHoc, vaoBai, toast, xoaToast, man, lich, luotMoi, traLoi, lamHet } = dungCu({ browser, APP });
  const { thu, em, chay } = gomPhep({ moEm, ghi, loc });

  // ---------- E1 · ngày học ----------
  const dauHomNay = W => W.DB.study_sessions.filter(s => s.student_id === "s1" && ["visit", "flow"].includes(s.kind) && s.session_date === ngayVn(0));
  em("D1 A1: ngày rảnh, bấm tab Ôn tập khi trang chưa tải xong → ngày rảnh vẫn được ghi, đúng một dòng", { sua: lich({}), vao: false, chanCode: 1500 }, async ({ p, W, url }, L) => {
    await p.goto(url, { waitUntil: "commit" });
    await p.locator("#nav-review").click();
    await p.waitForFunction(() => window._sanSang && curView === "review-hub" && document.querySelector("#rh-tong > *"), null, { timeout: 12000 });
    await cho(800);
    if (dauHomNay(W).length !== 1) L.push("dấu ngày: " + dauHomNay(W).length);
    await p.locator("#nav-home").click(); await xongTrangChu(p); await cho(500);
    if (dauHomNay(W).length !== 1) L.push("về Trang chủ xong dấu ngày: " + dauHomNay(W).length);
  });
  em("D1 A1: em mới bấm tab khi trang chưa tải xong → vẫn thấy hướng dẫn lần đầu, màn vừa bấm vẫn mở", { vao: false, chanCode: 1500, huongDan: true }, async ({ p, url }, L) => {
    await p.goto(url, { waitUntil: "commit" });
    await p.locator("#nav-progress").click();
    await p.waitForFunction(() => window._sanSang, null, { timeout: 12000 }); await cho(1200);
    if (!await p.locator(".hd-buoc").count()) L.push("không thấy hướng dẫn");
    if (await man(p) !== "progress") L.push("màn " + await man(p));
  });
  em("D1 A2: xong bài tập, lượt đọc trước khi ghi dấu ngày bị hụt → có băng + Thử lại, bấm là ghi đúng một dấu", { sua: lich({}) }, async ({ p, W, mang }, L) => {
    await vaoBai(p); await lamHet(p, { chuaCuoi: true });
    for (let i = W.DB.study_sessions.length - 1; i >= 0; i--) if (dauHomNay(W).includes(W.DB.study_sessions[i])) W.DB.study_sessions.splice(i, 1);
    await p.evaluate(() => { _coDauNgay = null; });
    mang.hong = b => b.bang === "study_sessions" && /daily_review/.test(JSON.stringify(b.chuoi)) && /"select"/.test(JSON.stringify(b.chuoi));
    await traLoi(p); await p.waitForSelector(".man-xong", { timeout: 15000 });
    const bang = p.locator('[data-cb="dau-ngay"]');
    await bang.waitFor({ timeout: 15000 }).catch(() => L.push("đọc hụt mà không báo em"));
    mang.hong = null;
    if (!L.length) { await bang.locator(".cb-btn").click(); await cho(1500); }
    if (dauHomNay(W).length !== 1) L.push("dấu ngày: " + dauHomNay(W).length);
    if (await bang.count()) L.push("ghi xong mà băng còn");
  });
  em("D1 A2: buổi ôn vắt qua 0 giờ, lượt đọc của ngày buổi bị hụt → có băng, Thử lại ghi dấu cho đúng ngày của buổi", { sua: lich({ w1: 0 }) }, async ({ p, W, mang }, L) => {
    await p.locator("#cta-main").click(); await p.waitForSelector("#session-area .the-de"); await lamHet(p, { chuaCuoi: true });
    const qua = ngayVn(-1), S = W.DB.study_sessions, cuaBuoi = () => S.filter(s => s.kind === "flow" && s.session_date === qua && s.student_id === "s1");
    cuaBuoi().forEach(s => S.splice(S.indexOf(s), 1));
    const id = await p.evaluate(d => { curSession.session_date = d; return curSession.id; }, qua); S.find(s => s.id === id).session_date = qua;
    mang.hong = b => b.bang === "study_sessions" && /daily_review/.test(JSON.stringify(b.chuoi)) && JSON.stringify(b.chuoi).includes('"' + qua + '"') && /"select"/.test(JSON.stringify(b.chuoi)) && !/in_progress/.test(JSON.stringify(b.chuoi));
    await traLoi(p); await p.waitForSelector(".man-xong", { timeout: 15000 });
    const bang = p.locator('[data-cb="dau-ngay"]');
    await bang.waitFor({ timeout: 9000 }).catch(() => L.push("đọc hụt mà không báo em"));
    mang.hong = null;
    if (!L.length) { await bang.locator(".cb-btn").click(); await cho(1500); }
    if (cuaBuoi().length !== 1) L.push("dấu của ngày buổi: " + cuaBuoi().length);
  });
  em("D1 A10: đã có dấu ngày, làm lượt phụ lúc mạng hụt → không hiện băng 'chuỗi có thể bị đứt'", {}, async ({ p, mang }, L) => {
    const thuGhi = () => p.evaluate(() => { xoaCanhBao("dau-ngay"); return ghiNgayXongFlow(student.id, { acc: 1, cau: 3 }); });
    if (!await thuGhi()) L.push("lượt đầu không ghi được");
    mang.hong = b => /"update"/.test(JSON.stringify(b.chuoi || "")) && b.bang === "study_sessions";
    if (await thuGhi() !== true) L.push("cập nhật độ chính xác hụt → hàm nói chưa có dấu");
    // cả lượt chèn cũng rớt mạng: em đã chắc có dấu thì vẫn không được báo động
    mang.hong = null; mang.kieu = "mat";
    await p.evaluate(async () => { _coDauNgay = todayStr(); curBuckets = { od2: [], od1: [], today: [], soTuDangHoc: 25 };
      await ghiDauXongFlow({ done: { today: 1 }, inProg: {}, wrong: {}, thieu: {}, daTraLoi: {}, luotBoQua: {}, doneIds: {} }); });
    if (await p.locator('[data-cb="dau-ngay"]').count()) L.push("đã có dấu mà vẫn hiện băng");
  });

  // ---------- E2 · lưu câu, thoát, giữ câu ----------
  const chonMatMang = async ({ p, mang }) => { mang.kieu = "mat"; await traLoi(p, false); await p.waitForSelector("#btn-luu-lai", { timeout: 9000 }); };
  em("D1 A3: câu chưa lưu được, bấm ✕ → không nói 'đã được lưu'; vào lại khi có mạng thì câu đã nằm trong kho, đúng kết quả cũ", {}, async (M, L) => {
    const { p, W, mang } = M; await vaoBai(p); const truoc = W.DB.question_attempts.length;
    await chonMatMang(M); await xoaToast(p); await p.locator("#view-session .nut-thoat").click();
    const t = await toast(p);
    if (/đã được lưu/.test(t) || !/chưa lưu/.test(t)) L.push("toast: " + t);
    mang.kieu = "tot"; await vaoBai(p); await cho(700);
    const moi = luotMoi(W, truoc);
    if (moi.length !== 1 || moi[0].result !== "wrong") L.push("kho: " + JSON.stringify(moi.map(a => a.result)));
    if (await p.evaluate(() => curSession.current_index) !== 1) L.push("không ở câu 2");
  });
  em("D1 A3: vào lại mà câu giữ trong máy chưa gửi kịp → web tự trả lời lại đúng ô em đã chọn, một dòng", {}, async (M, L) => {
    const { p, W, mang } = M; await vaoBai(p); const truoc = W.DB.question_attempts.length;
    await chonMatMang(M); await p.locator("#view-session .nut-thoat").click();
    await p.evaluate(() => { guiCauCho = async () => 0; }); mang.kieu = "tot";
    await vaoBai(p); await p.waitForSelector("#btn-next", { timeout: 6000 }).catch(() => L.push("không hiện lại câu đã trả lời"));
    const moi = luotMoi(W, truoc);
    if (moi.length !== 1 || moi[0].result !== "wrong") L.push("kho: " + JSON.stringify(moi.map(a => a.result)));
  });
  em("D1 A6: ✕ và Back ở màn 'Nên làm mục quá hạn trước' → về Ôn tập, không có câu 'Tiến độ đã được lưu'", {}, async ({ p }, L) => {
    await p.evaluate(() => openSet("set4"));
    for (const cach of ["x", "back"]) {
      await p.locator("#nav-review").click(); await p.waitForSelector("#rh-khoi .rh-nut");
      await p.locator("#rh-khoi .rh-box.today .rh-nut").click(); await p.getByText("Nên làm mục quá hạn trước").waitFor({ timeout: 5000 });
      await xoaToast(p);
      if (cach === "x") await p.locator("#view-session .nut-thoat").click(); else await p.goBack();
      await cho(500);
      if (await man(p) !== "review-hub") L.push(cach + ": về " + await man(p));
      if (/lưu/.test(await toast(p))) L.push(cach + ": toast " + await toast(p));
    }
    // vừa mở bài, chưa làm câu nào → cũng không khoe đã lưu
    await p.locator("#rh-khoi .rh-box.od2 .rh-nut").click(); await p.waitForSelector("#session-area .the-de"); await xoaToast(p);
    await p.locator("#view-session .nut-thoat").click(); if (/lưu/.test(await toast(p))) L.push("chưa làm câu nào: " + await toast(p));
  });
  em("D1 A6: ✕ lúc 'Đang chuẩn bị bài ôn tập…' (mạng chậm) → về Ôn tập, bài tải xong muộn không vẽ / không báo gì thêm", {}, async ({ p, mang }, L) => {
    await p.locator("#nav-review").click(); await p.waitForSelector("#rh-khoi .rh-nut");
    mang.kieu = "cham"; mang.ms = 600; await p.locator("#rh-khoi .rh-box.od2 .rh-nut").click(); await cho(200);
    await xoaToast(p); await p.locator("#view-session .nut-thoat").click(); await cho(4500);
    if (await man(p) !== "review-hub") L.push("ở " + await man(p));
    if (await p.evaluate(() => !!document.querySelector("#session-area .the-de"))) L.push("vẫn dựng câu sau lưng em");
    if (await toast(p)) L.push("toast " + await toast(p));
  });
  em("D1 A4: mạng chậm, xong hết ôn tập → màn kết quả ghi chuỗi đã tính cả hôm nay, không lúc nào ghi số cũ", { sua: lich({ w1: 0 }) }, async ({ p, mang }, L) => {
    const cu = await p.evaluate(() => _homeAct.streak || _homeAct.choGiuChuoi || 0);
    await p.locator("#cta-main").click(); await p.waitForSelector("#session-area .the-de"); await lamHet(p, { chuaCuoi: true });
    mang.kieu = "cham"; mang.ms = 2500; await traLoi(p); const thay = new Set();
    for (let i = 0; i < 160; i++) { const s = await p.evaluate(() => document.querySelector(".xong-chuoi")?.innerText.replace(/\s+/g, " ").trim()); if (s) thay.add(s); if (/Chuỗi \d+/.test(s || "") && i > 115) break; await cho(200); }
    const so = [...thay].flatMap(s => s.match(/\d+/g) || []).map(Number), dung = await p.evaluate(async () => { bustQueryCache(); return (await getStudentActivity(student.id)).streak; });
    if (!so.length) L.push("không thấy chuỗi: " + [...thay]); if (so.some(n => n !== dung)) L.push(`thấy ${[...thay].join(" | ")} · đúng ${dung} · cũ ${cu}`);
    if (dung === cu) L.push("cảnh thử sai: chuỗi không đổi");
  });
  em("D1 A4: mạng chậm, vừa làm xong về Trang chủ → có dấu đang tải, không ghi số cũ 'đã làm 0/…'; tải xong thì số mới", {}, async ({ p, mang }, L) => {
    if (!/đã làm 0\/\d/.test(await p.locator("#goal-card").innerText())) L.push("cảnh thử sai: " + await p.locator("#goal-card").innerText());
    await p.locator("#cta-main").click(); await p.waitForSelector("#session-area .the-de"); await lamHet(p);
    mang.kieu = "cham"; mang.ms = 1000; await p.evaluate(() => { showHome(); });
    await cho(250);
    const a = await p.evaluate(() => { const o = document.getElementById("khoi-hom-nay"); return { chu: o.innerText.replace(/\s+/g, " "), ban: !!o.querySelector("[aria-busy=true]")?.getBoundingClientRect().height }; });
    if (/đã làm 0\//.test(a.chu) || !a.ban || !/Đang tải/.test(a.chu)) L.push("đang chờ: " + JSON.stringify(a));
    mang.ms = 100; await xongTrangChu(p);
    if (!/đã làm [1-9]\d*\/\d/.test(await p.locator("#goal-card").innerText())) L.push("tải xong: " + await p.locator("#goal-card").innerText());
  });
  em("D1 A9: mạng chậm, sai ở câu cuối → bấm Tiếp ăn ngay (có chữ đang tính kết quả), không đứng ở 'Tự chuyển sau 0s'", {}, async ({ p, mang }, L) => {
    await vaoBai(p); await lamHet(p, { chuaCuoi: true });
    mang.kieu = "cham"; mang.ms = 1500; await traLoi(p, false); await p.locator("#btn-next").click({ timeout: 12000 }); await cho(200);
    if (await p.locator("#btn-next").count()) L.push("bấm Tiếp mà màn đứng yên");
    if (!/Đang/.test(await p.locator("#session-area").innerText())) L.push("không có chữ báo đang tính");
    await p.waitForSelector(".man-xong", { timeout: 15000 }).catch(() => L.push("không ra màn kết quả"));
  });
  em("D1 A9: để đồng hồ tự chạy hết ở câu cuối, mạng chậm → không đứng ở 0s; thoát ra lúc đang tính thì không bị vẽ đè", {}, async ({ p, mang }, L) => {
    await vaoBai(p); await lamHet(p, { chuaCuoi: true });
    mang.kieu = "cham"; mang.ms = 1200; await traLoi(p, false); await p.waitForSelector("#btn-next", { timeout: 12000 }); await cho(5600);
    if (await p.locator("#cd").count()) L.push("còn đồng hồ: " + await p.locator(".ph-dem").innerText());
    await p.locator("#view-session .nut-thoat").click(); mang.kieu = "tot"; await cho(4000);
    if (await man(p) !== "set") L.push("ở " + await man(p));
  });
  const taiLai = async ({ p }) => { await p.reload({ waitUntil: "load" }); await cho(600); };
  for (const [kieu, ten] of [["mat", "rớt mạng"], ["treo", "sóng treo, câu còn 'Đang lưu…'"], ["tre", "kho đã nhận nhưng trả lời không về"]])
    em(`D1 B5: ${ten}, tải lại trang hai lần liền rồi có mạng → câu vào kho đúng MỘT lần, đúng kết quả, máy hết giữ`, {}, async (M, L) => {
      const { p, W, mang } = M; await vaoBai(p); const truoc = W.DB.question_attempts.length;
      const id = await p.evaluate(() => curSession.id + ":0:" + curSession.question_order[0].word_id);
      mang.kieu = kieu; await traLoi(p, false); await cho(kieu === "mat" ? 5200 : 400);
      mang.kieu = "mat"; await taiLai(M); await taiLai(M);
      if (await p.evaluate(() => Object.keys(docCauCho()).length) !== 1) L.push("tải lại hai lần là mất câu trong máy");
      mang.kieu = "tot"; await p.reload({ waitUntil: "load" }); await xongTrangChu(p); await cho(500);
      const moi = luotMoi(W, truoc);
      if (moi.length !== 1 || moi[0].result !== "wrong" || moi[0].idem_key !== id) L.push("kho: " + JSON.stringify(moi.map(a => [a.result, a.idem_key])));
      if (W.DB.study_sessions.find(s => id.startsWith(s.id + ":")).current_index !== 1) L.push("buổi không sang câu 2");
      if (await p.evaluate(() => Object.keys(docCauCho()).length)) L.push("gửi xong mà máy vẫn giữ");
      await p.reload({ waitUntil: "load" }); await xongTrangChu(p); if (luotMoi(W, truoc).length !== 1) L.push("tải lại nữa là gửi thêm");
    });
  em("D1 B5: em An còn câu chưa gửi, em Khoa đăng nhập cùng máy → không gửi dưới tên Khoa; An vào lại thì câu mới được gửi, tên An", {}, async (M, L) => {
    const { p, W, mang } = M; await vaoBai(p); const truoc = W.DB.question_attempts.length; await chonMatMang(M);
    mang.kieu = "tot"; const vao = async (id, ten) => { await p.goto("about:blank"); await p.goto(W.goc + "manifest.webmanifest");
      await p.evaluate(([i, t]) => localStorage.setItem("vocab_student", JSON.stringify({ id: i, display_name: t, class_id: "c1" })), [id, ten]);
      await p.goto(W.goc + "hoc-sinh.html", { waitUntil: "load" }); await p.waitForSelector("#sets-list .set-card"); await cho(1200); };
    await vao("s3", "Lê Minh Khoa"); if (luotMoi(W, truoc).length) L.push("gửi khi Khoa đăng nhập: " + JSON.stringify(luotMoi(W, truoc)));
    await vao("s1", "Nguyễn Văn An"); const moi = luotMoi(W, truoc);
    if (moi.length !== 1 || moi[0].student_id !== "s1") L.push("An vào lại: " + JSON.stringify(moi));
  });
  em("D1 B5: câu gõ và câu nối từ chưa lưu, tải lại rồi có mạng → vào kho đúng kết quả, đủ từ, không trùng", {}, async (M, L) => {
    const { p, W, mang } = M; await vaoBai(p, "Gõ từ theo nghĩa"); let truoc = W.DB.question_attempts.length;
    mang.kieu = "mat"; await traLoi(p, true); await cho(300); await p.reload({ waitUntil: "load" }); await cho(400);
    mang.kieu = "tot"; await p.reload({ waitUntil: "load" }); await xongTrangChu(p); await cho(400);
    if (luotMoi(W, truoc).map(a => a.result).join() !== "correct") L.push("gõ: " + luotMoi(W, truoc).map(a => a.result));
    await vaoBai(p, "Nối từ — nghĩa"); truoc = W.DB.question_attempts.length;
    const nhom = await p.evaluate(() => curSession.question_order[0].group.map(g => g.sense_id || g.word_id + "#0"));
    // nối nhầm một lần ở từ đầu, rồi nối đúng hết; từ thứ hai trở đi rớt mạng giữa chừng
    await p.locator(`#m-left [data-id="${nhom[0]}"]`).click(); await p.locator(`#m-right [data-id="${nhom[1]}"]`).click(); await cho(700);
    let lan = 0; mang.hong = b => b.rpc === "ghi_luot_tra_loi_v15" && ++lan > 1;
    for (const id of nhom) { await p.locator(`#m-left [data-id="${id}"]`).click(); await p.locator(`#m-right [data-id="${id}"]`).click(); }
    await cho(500); mang.hong = null; await p.reload({ waitUntil: "load" }); await xongTrangChu(p); await cho(600);
    const moi = luotMoi(W, truoc);
    if (moi.length !== nhom.length || moi.filter(a => a.result === "wrong").length !== 1 || new Set(moi.map(a => a.word_id)).size !== nhom.length) L.push("nối: " + JSON.stringify(moi.map(a => [a.word_id, a.result])));
  });
  em("D1 B5: có mạng lại lúc em đang ở Trang chủ → tự gửi, số trên Trang chủ đổi theo", {}, async (M, L) => {
    const { p, W, mang } = M; const truoc = W.DB.question_attempts.length;
    await p.locator("#cta-main").click(); await p.waitForSelector("#session-area .the-de"); await chonMatMang(M);
    await p.reload({ waitUntil: "load" }); await cho(5500); mang.kieu = "tot";
    await p.evaluate(() => window.dispatchEvent(new Event("online"))); await xongTrangChu(p); await cho(500);
    if (luotMoi(W, truoc).length !== 1) L.push("kho thêm " + luotMoi(W, truoc).length);
    if (!/đã làm [1-9]/.test(await p.locator("#goal-card").innerText())) L.push("số cũ: " + await p.locator("#goal-card").innerText());
    if (await p.locator(".cb-item").count()) L.push("băng còn: " + await p.locator(".cb-item").first().innerText());
  });
  em("D1 B5: câu CUỐI của phần ôn chưa lưu được, em ✕ về Ôn tập, có mạng rồi bấm lại tab → câu vào kho, buổi đóng, dấu ngày được ghi", { sua: lich({ w1: 0 }) }, async (M, L) => {
    const { p, W, mang } = M; await p.locator("#nav-review").click(); await p.locator("#rh-khoi .rh-box.today .rh-nut").click(); await p.waitForSelector("#session-area .the-de"); await lamHet(p, { chuaCuoi: true });
    if (dauHomNay(W).length) L.push("cảnh thử sai: đã có dấu"); const truoc = W.DB.question_attempts.length, id = await p.evaluate(() => curSession.id);
    mang.kieu = "mat"; await traLoi(p, true); await p.waitForSelector("#btn-luu-lai", { timeout: 9000 }); await p.locator("#view-session .nut-thoat").click(); await cho(800);
    mang.kieu = "tot"; await p.locator("#nav-review").click(); await cho(2500);
    if (luotMoi(W, truoc).length !== 1) L.push("kho thêm " + luotMoi(W, truoc).length); if (W.DB.study_sessions.find(s => s.id === id).status !== "completed") L.push("buổi chưa đóng");
    if (dauHomNay(W).length !== 1) L.push("dấu ngày: " + dauHomNay(W).length); if (await p.locator("#rh-khoi .rh-nut:not(:disabled)").count()) L.push("Ôn tập vẫn còn việc: " + await p.locator("#rh-khoi").innerText());
  });
  em("D1 B5: câu giữ từ hôm trước, hoặc buổi đã sang câu khác ở máy kia → không gửi, bỏ khỏi máy", {}, async (M, L) => {
    const { p, W, mang } = M; await vaoBai(p); const truoc = W.DB.question_attempts.length; await chonMatMang(M);
    const giu = await p.evaluate(() => { const k = Object.keys(localStorage).find(x => /cau_cho/.test(x)); return [k, localStorage.getItem(k)]; });
    const nap = async v => { await p.evaluate(([k, x]) => localStorage.setItem(k, x), [giu[0], v]); await p.reload({ waitUntil: "load" }); await xongTrangChu(p); await cho(400); };
    mang.kieu = "tot"; await nap(giu[1].replaceAll(ngayVn(0), ngayVn(-2)));
    if (luotMoi(W, truoc).length) L.push("gửi câu của hôm kia");
    const ss = W.DB.study_sessions.find(s => giu[1].includes(s.id)); ss.current_index = 2; await nap(giu[1]);
    if (luotMoi(W, truoc).length) L.push("gửi câu mà buổi đã qua");
    if (await p.evaluate(() => Object.keys(docCauCho()).length)) L.push("máy còn giữ");
  });

  // ---- soát mã sau khi gộp (R1–R3) ----
  const laGhi = b => b.rpc === "ghi_luot_tra_loi_v15";
  em("D1 R1: có câu giữ trong máy mà lượt gửi bị treo → Trang chủ, Ôn tập, bộ từ vẫn hiện số trong 3 giây; gửi xong muộn thì số tự mới, câu vào kho một lần", {}, async (M, L) => {
    const { p, W, mang } = M; const truoc = W.DB.question_attempts.length;
    await p.locator("#cta-main").click(); await p.waitForSelector("#session-area .the-de"); await chonMatMang(M);
    mang.kieu = "tot"; mang.xuLy = async b => laGhi(b);                      // riêng lượt ghi treo, đọc vẫn chạy
    const do_ = async (ten, viec, xong) => { const t0 = Date.now(); await viec(); await xong().catch(() => {}); const g = (Date.now() - t0) / 1000; if (g > 3) L.push(`${ten}: ${g.toFixed(1)} giây`); };
    await do_("Trang chủ", () => p.reload({ waitUntil: "load" }), () => xongTrangChu(p));
    await do_("Ôn tập", () => p.locator("#nav-review").click(), () => p.waitForSelector("#rh-khoi .rh-nut", { timeout: 9000 }));
    await do_("Bộ từ", () => p.evaluate(() => { openSet("set1"); }), () => p.waitForSelector("#set-words .word-row", { timeout: 9000 }));
    await p.locator("#nav-home").click(); await xongTrangChu(p);
    if (!/đã làm 0\//.test(await p.locator("#goal-card").innerText())) L.push("cảnh thử sai: câu đã vào kho");
    mang.xuLy = null; await p.waitForFunction(() => /đã làm [1-9]/.test(document.getElementById("goal-card").innerText), null, { timeout: 14000 }).catch(() => L.push("gửi xong mà Trang chủ giữ số cũ"));
    if (luotMoi(W, truoc).length !== 1) L.push("kho thêm " + luotMoi(W, truoc).length);
  });
  em("D1 R2: chọn sai, lưu treo, ✕ rồi mở lại ngay → câu hiện đã chọn và khoá, không chọn lại được; lưu xong đúng một dòng 'sai'", {}, async (M, L) => {
    const { p, W, mang } = M; await vaoBai(p); const truoc = W.DB.question_attempts.length; mang.xuLy = async b => laGhi(b);
    await traLoi(p, false); const sai = await p.locator(".choice.wrong").innerText(); await cho(200); await p.locator("#view-session .nut-thoat").click(); await vaoBai(p); await cho(300);
    const xem = async luc => { const o = await p.evaluate(() => ({ mo: document.querySelectorAll(".choice:not(:disabled)").length, sai: document.querySelector(".choice.wrong")?.innerText }));
      if (o.mo || o.sai !== sai) L.push(`${luc}: ${o.mo} ô còn bấm được, ô sai «${o.sai}», đúng ra «${sai}»`); };
    await xem("vừa mở lại"); await p.keyboard.press("1"); await cho(4800); await xem("sau khi lượt cũ quá 4,5 giây");
    mang.xuLy = null; await p.waitForSelector("#btn-next", { timeout: 15000 }).catch(() => L.push("lưu xong mà không đi tiếp"));
    const moi = luotMoi(W, truoc); if (moi.length !== 1 || moi[0].result !== "wrong") L.push("kho: " + JSON.stringify(moi.map(a => a.result)));
  });
  em("D1 R2: câu gõ, lưu treo, ✕ rồi mở lại ngay → ô gõ khoá, còn chữ em đã gõ", {}, async (M, L) => {
    const { p, mang } = M; await vaoBai(p, "Gõ từ theo nghĩa"); mang.xuLy = async b => laGhi(b);
    await traLoi(p, false); await cho(200); await p.locator("#view-session .nut-thoat").click(); await p.evaluate(() => { moBaiTap("meaning_type"); }); await vanHoc(p); await p.waitForSelector("#type-input"); await cho(400);
    const o = await p.evaluate(() => { const i = document.getElementById("type-input"); return { khoa: i?.disabled, chu: i?.value }; }); if (!o.khoa || o.chu !== "zzz") L.push(JSON.stringify(o));
  });
  em("D1 R3: kho từ chối có mã lỗi (57014) → câu bị bỏ khỏi máy, báo em một lần, đổi tab không gửi lại; vào bài thì gặp lại câu đó", {}, async (M, L) => {
    const { p, W, mang } = M; await vaoBai(p); const truoc = W.DB.question_attempts.length; await chonMatMang(M); mang.kieu = "tot"; let lan = 0;
    mang.xuLy = async (b, r) => { if (!laGhi(b)) return false; lan++; await r.fulfill({ contentType: "application/json", body: JSON.stringify({ data: null, error: { code: "57014", message: "canceling statement due to statement timeout" } }) }); return true; };
    await p.reload({ waitUntil: "load" }); await xongTrangChu(p); await cho(500);
    if (await p.evaluate(() => Object.keys(docCauCho()).length)) L.push("máy còn giữ"); if (!lan) L.push("cảnh thử sai: chưa gửi lần nào");
    const bao = p.locator('[data-cb="cau-cho"]'); if (!await bao.count()) L.push("không báo em"); else { if (/57014|statement/.test(await bao.innerText())) L.push("chữ máy: " + await bao.innerText()); await bao.locator(".cb-x").click(); }
    const cu = lan; await p.locator("#nav-review").click(); await cho(700); await p.locator("#nav-progress").click(); await cho(700); if (lan !== cu) L.push("đổi tab vẫn gửi lại " + (lan - cu)); if (await bao.count()) L.push("báo lần hai");
    mang.xuLy = null; await vaoBai(p); if (await p.locator(".choice:not(:disabled)").count() !== 4 || luotMoi(W, truoc).length) L.push("vào bài không gặp lại câu");
  });

  // ---- sau người dùng thử (V1–V4) ----
  for (const [toi, dung] of [[false, true], [true, false]])
    em(`D1 V1: mất mạng, câu gõ ${dung ? "đúng" : "sai"} → khung 'Chưa lưu được' hiện THÊM dưới ô gõ; chữ em gõ, màu${dung ? "" : ", đáp án"} vẫn thấy, vừa màn 390`, { toi, cao: 667 }, async (M, L) => {
      const { p, mang } = M; await vaoBai(p, "Gõ từ theo nghĩa"); mang.kieu = "mat"; await traLoi(p, dung);
      const mong = await p.evaluate(() => { const it = curSession.question_order[0]; return it.answer || it.term; });
      const xem = async luc => { const o = await p.evaluate(() => { const i = document.getElementById("type-input"), k = document.querySelector(".phan-hoi.luu"), r = e => { const b = e?.getBoundingClientRect(); return b && b.height ? [Math.round(b.top), Math.round(b.bottom)] : null; };
          return { chu: i?.value, lop: i?.className, khoa: i?.disabled, i: r(i), k: r(k), de: r(document.querySelector(".the-de")), khung: document.querySelectorAll(".phan-hoi.luu").length, loi: k?.innerText || "", cao: innerHeight, boQua: !!r(document.getElementById("btn-skip")) }; });
        if (o.chu !== (dung ? mong : "zzz") || !new RegExp(dung ? "ok" : "bad").test(o.lop || "") || !o.khoa || !o.i) L.push(luc + " mất ô gõ: " + JSON.stringify(o));
        else if (!o.k || o.khung !== 1 || o.k[0] < o.i[1] || o.k[1] > o.cao || o.i[0] < 0 || !o.de) L.push(luc + " khung: " + JSON.stringify(o));
        if (o.boQua) L.push(luc + ": còn nút Bỏ qua"); if (dung ? !/đúng rồi/.test(o.loi) : !o.loi.includes(mong) || !/Chưa đúng/.test(o.loi)) L.push(luc + " không nói đúng/sai: " + o.loi); };
      await p.waitForSelector("#btn-luu-lai", { timeout: 9000 }); await xem("hụt lần một"); await p.locator("#btn-luu-lai").click(); await cho(300);
      await p.waitForSelector("#btn-luu-lai:not(:disabled)", { timeout: 9000 }); await xem("hụt lần hai");
      mang.kieu = "tot"; await p.locator("#btn-luu-lai").click(); await p.waitForSelector(dung ? ".phan-hoi.dung" : "#btn-next", { timeout: 6000 }).catch(() => L.push("có mạng mà không đi tiếp")); if (await p.locator(".phan-hoi.luu").count()) L.push("lưu xong khung còn");
    });
  em("D1 V1: mất mạng, câu chọn và câu nối → đáp án đã tô vẫn thấy, khung 'Chưa lưu được' nằm dưới", {}, async (M, L) => {
    const { p, mang } = M; await vaoBai(p); await chonMatMang(M);
    const o = await p.evaluate(() => ({ dung: !!document.querySelector(".choice.correct .ic"), sai: !!document.querySelector(".choice.wrong .ic"), duoi: document.querySelector(".phan-hoi.luu").getBoundingClientRect().top - document.querySelector(".choices").getBoundingClientRect().bottom, bo: document.querySelector("#btn-skip")?.offsetHeight, meo: document.querySelector(".meo-phim")?.offsetHeight }));
    if (!o.dung || !o.sai || o.duoi < 0 || o.bo || o.meo) L.push("chọn: " + JSON.stringify(o));
    mang.kieu = "tot"; await p.locator("#view-session .nut-thoat").click(); await cho(500); await vaoBai(p, "Nối từ — nghĩa"); mang.kieu = "mat";
    for (const id of await p.evaluate(() => curSession.question_order[0].group.map(g => g.sense_id || g.word_id + "#0"))) { await p.locator(`#m-left [data-id="${id}"]`).click(); await p.locator(`#m-right [data-id="${id}"]`).click(); }
    await p.waitForSelector("#btn-luu-lai", { timeout: 15000 }); const n = await p.evaluate(() => ({ noi: document.querySelectorAll(".match-item.matched").length, tong: document.querySelectorAll(".match-item").length })); if (!n.tong || n.noi !== n.tong) L.push("nối: " + JSON.stringify(n));
  });
  em("D1 V2: bộ chưa có câu / chưa có từ đồng nghĩa → đầu đề 'Chưa có bài', không 'Không còn bài'; hết câu thật thì vẫn 'Không còn bài'", {}, async ({ p }, L) => {
    const dau = () => p.locator("#session-area h2").innerText();
    for (const d of ["Điền từ vào câu", "Chọn từ đồng nghĩa"]) { await vaoBai(p, d); if (!/^Chưa có bài/.test(await dau())) L.push(d + ": " + await dau()); }
    await p.evaluate(() => renderEmpty({ empty: true, outOfQ: ["a"], lyDo: "het-cau" }, "cloze_mc")); if (!/^Không còn bài/.test(await dau())) L.push("hết câu: " + await dau());
  });
  em("D1 V3: chạm từ ở Tiến độ → lời báo và nhãn trong bộ nói cùng một mục (quá hạn 2 ngày · quá hạn 1 ngày · hôm nay); từ vừa ôn xong thì không nói 'đang ở mục'", { sua: DB => { lich({ w1: -2, w2: -1, w4: 0 })(DB); } }, async ({ p }, L) => {
    const MUC = { od2: "Quá hạn 2 ngày", od1: "Quá hạn 1 ngày", today: "Ôn tập hôm nay" };
    const cham = async w => { await p.locator("#nav-progress").click(); await p.waitForSelector('#pg-body [data-key="s:set1"]'); if (!await p.locator(`#pg-body [data-key="w:${w}"]`).count()) await p.locator('#pg-body [data-key="s:set1"] > summary').click();
      await xoaToast(p); await p.locator(`#pg-body [data-key="w:${w}"] .wl-main`).click(); await p.waitForSelector(`#set-words [data-tu="${w}"]`); await cho(300);
      return { t: await toast(p), n: await p.locator(`#set-words [data-tu="${w}"] .w-state`).innerText(), k: await p.evaluate(id => ["od2", "od1", "today"].find(k => curBuckets[k].some(x => x.id === id)), w) }; };
    const thay = new Set();
    for (const w of ["w1", "w2", "w4"]) { const o = await cham(w); thay.add(o.k); if (!o.t.includes(MUC[o.k]) || !(o.k === "today" ? /ôn hôm nay/ : new RegExp(MUC[o.k])).test(o.n) || (o.k !== "today" && /ôn hôm nay/.test(o.n))) L.push(w + ": " + JSON.stringify(o)); }
    if (thay.size !== 3) L.push("cảnh thử sai, chỉ có mục: " + [...thay]);
    await p.locator("#nav-review").click(); await p.locator("#rh-khoi .rh-box.od2 .rh-nut").click(); await p.waitForSelector("#session-area .the-de, #type-input"); await lamHet(p); await p.locator("#nav-review").evaluate(n => n.click()); await p.waitForSelector("#rh-khoi .rh-box");
    const o = await cham("w1"); if (/đang ở mục/.test(o.t) || /Quá hạn/.test(o.n)) L.push("ôn xong rồi: " + JSON.stringify(o));
  });
  em("D1 V4: mọi nút trang em có tên cho trình đọc màn hình (nút hình người = 'Tài khoản')", {}, async ({ p, ctx }, L) => {
    const cdp = await ctx.newCDPSession(p), soi = async ten => { const { nodes } = await cdp.send("Accessibility.getFullAXTree");
      const nut = nodes.filter(n => !n.ignored && ["button", "link", "DisclosureTriangle", "textbox", "searchbox", "menuitem", "checkbox"].includes(n.role?.value)); nut.filter(n => !n.name?.value?.trim()).forEach(n => L.push(`${ten}: ${n.role.value} không tên (nút ${n.backendDOMNodeId})`)); return nut.map(n => n.name?.value); };
    if (!(await soi("Trang chủ")).includes("Tài khoản")) L.push("nút hình người không tên 'Tài khoản'");
    await p.locator("#tai-khoan summary").click(); await soi("Menu"); await p.keyboard.press("Escape");
    for (const [ten, js, cho_] of [["Ôn tập", "showReviewHub()", "#rh-khoi .rh-nut"], ["Danh sách mục", "openReviewList('od2')", "#review-list-body .word-row"], ["Bộ từ", "openSet('set5')", "#set-words .word-row"], ["Dạng bài", "openModePicker()", ".mode-dong"], ["Chọn thẻ", "openFlashcardPicker()", "#fc-mode-buttons .mode-card"], ["Thẻ", "openFlashcard('meaning')", "#fc-card"], ["Tiến độ", "showMyProgress()", "#pg-body details"]]) {
      await p.evaluate(j => { eval(j); }, js); await p.waitForSelector(cho_); if (ten === "Tiến độ") await p.locator('#pg-body [data-key="s:set5"] > summary').click(); if (ten === "Bộ từ") await p.locator("[data-menu-tu]").first().click(); await cho(300); await soi(ten); }
    for (const d of ["Chọn nghĩa đúng", "Nghe rồi viết", "Nối từ — nghĩa"]) { await vaoBai(p, d); await soi(d); }
  });

  // ---------- E3 · mất mạng ở màn phụ ----------
  em("D1 A7: mất mạng, mở danh sách từ / flashcard của mục ôn → có chữ báo + Thử lại, không đứng ở khung xám; có mạng thì mở được", {}, async ({ p, mang }, L) => {
    await p.locator("#nav-review").click(); await p.waitForSelector("#rh-khoi .rh-xem");
    mang.kieu = "mat"; await p.evaluate(() => danhDauBucketsCu()); await p.locator("#rh-khoi .rh-xem").first().click();
    // chờ đúng điều kiện, không ngủ cứng: máy bận thì 1,2 giây chưa vẽ xong, cú bấm hụt lại bị nuốt (chập chờn 25/12)
    const o = p.locator("#view-review-list"), lai = o.getByRole("button", { name: "Thử lại" }); await lai.waitFor({ timeout: 15000 }).catch(() => {});
    if (await o.locator(".khung-cho:visible").count()) L.push("còn khung xám");
    if (await o.locator(".card:visible").count()) L.push("còn thẻ rỗng");
    if (!/mạng/.test(await o.innerText()) || !await lai.count()) L.push("không báo: " + (await o.innerText()).slice(0, 80));
    mang.kieu = "tot"; await lai.click({ timeout: 10000 }).catch(() => L.push("không bấm được Thử lại"));
    await p.waitForSelector("#review-list-body .word-row", { timeout: 15000 }).catch(() => L.push("thử lại không ra danh sách"));
    await p.waitForFunction(() => !document.querySelector(".cb-item"), null, { timeout: 5000 }).catch(() => L.push("có mạng rồi mà băng còn"));
    mang.kieu = "mat"; await p.evaluate(() => { danhDauBucketsCu(); moTheOnTap("od2"); });
    const bang = p.locator(".cb-item"); await bang.first().waitFor({ timeout: 15000 }).catch(() => {}); if (await bang.count() !== 1 || !/Thử lại/.test(await bang.first().innerText())) L.push("flashcard: không có băng Thử lại");
    mang.kieu = "tot"; await bang.locator(".cb-btn").first().click({ timeout: 10000 }).catch(() => L.push("flashcard: không bấm được Thử lại")); await p.waitForFunction(() => curView === "flashcard", null, { timeout: 15000 }).catch(() => {}); if (await man(p) !== "flashcard") L.push("flashcard: thử lại ra " + await man(p));
  });
  em("D1 A8: mở web lúc mất mạng rồi sang Ôn tập, bấm Thử lại → luôn chỉ một thanh báo, vẫn ở Ôn tập; có mạng thì hết thanh", {}, async ({ p, mang }, L) => {
    mang.kieu = "mat"; await p.reload({ waitUntil: "load" }); await p.waitForSelector(".cb-item");
    await p.locator("#nav-review").click(); await cho(1200);
    const bang = p.locator(".cb-item");
    for (let i = 0; i < 3; i++) {
      if (await bang.count() !== 1) L.push(`lần ${i}: ${await bang.count()} thanh báo`);
      if (await man(p) !== "review-hub") { L.push(`lần ${i}: ở ${await man(p)}`); break; }
      if (i < 2) { await bang.first().locator(".cb-btn").click(); await cho(1200); }
    }
    mang.kieu = "tot"; await bang.first().locator(".cb-btn").click(); await cho(1500);
    if (await man(p) !== "review-hub" || !await p.locator("#rh-khoi .rh-nut").count()) L.push("có mạng: ở " + await man(p));
    if (await bang.count()) L.push("có mạng mà còn thanh báo");
  });
  em("D1 A8: Trang chủ tải hụt muộn khi em đã sang Tiến độ → không kéo em về Trang chủ", {}, async ({ p, mang }, L) => {
    mang.kieu = "tot"; mang.hong = null; await p.route("**/__kho", async r => { if (/vocab_set/.test(r.request().postData())) { await cho(900); return r.abort().catch(() => {}); } return r.fallback(); });
    await p.evaluate(() => { _boThayCache = null; bustQueryCache(); danhDauBucketsCu(); showHome(); }); await cho(150); await p.locator("#nav-progress").click(); await cho(8000);
    if (await man(p) !== "progress") L.push("ở " + await man(p));
  });
  em("D1 A18: Xin nghỉ / Học lại lúc lượt đọc hụt mạng → không ghi mò, lời báo nói mất mạng; kho từ chối thì không đổ cho mạng", {}, async ({ p, W, mang }, L) => {
    await p.evaluate(() => openSet("set5"));
    const nguon = JSON.stringify(W.DB.srs_states.find(r => r.word_id === "w500")), chen = () => mang.goi.filter(b => b.bang === "srs_states" && /"insert"|"update"/.test(JSON.stringify(b.chuoi))).length;
    for (const [ten, viec] of [["xin nghỉ", () => p.evaluate(() => selfRetireWord("w500", "obesity"))], ["học lại", () => p.evaluate(() => restoreWord("w500"))]]) {
      const t0 = chen(); mang.hong = b => b.bang === "srs_states" && /"select"/.test(JSON.stringify(b.chuoi)); await xoaToast(p); await viec();
      if (chen() !== t0) L.push(ten + ": đọc hụt mà vẫn ghi"); if (!/mất kết nối mạng/i.test(await toast(p))) L.push(ten + ": " + await toast(p));
      mang.hong = null;
    }
    if (JSON.stringify(W.DB.srs_states.find(r => r.word_id === "w500")) !== nguon) L.push("dòng từ bị đổi");
    await p.evaluate(() => { window._gocFrom = sb.from; sb.from = b => b === "srs_states" ? { select: () => ({ eq() { return this; }, maybeSingle: async () => ({ data: { id: "x" }, error: null }) }), update: () => ({ eq: async () => ({ error: { code: "23514", message: "violates check constraint" } }) }) } : _gocFrom.call(sb, b); });
    await xoaToast(p); await p.evaluate(() => selfRetireWord("w500", "obesity")); if (/mạng|constraint/.test(await toast(p)) || !/Chưa gửi được/.test(await toast(p))) L.push("kho từ chối: " + await toast(p));
  });

  // ---------- E4 · bài và số nói sai ----------
  em("D1 A5: bộ mới chưa có câu / chưa có từ đồng nghĩa → nói đúng lý do, đầu đề là dạng đang mở, không khuyên chính dạng đó", {}, async ({ p }, L) => {
    await vaoBai(p, "Gõ từ theo nghĩa");                       // bài trước ở bộ khác: đầu đề của nó không được ở lại
    const xem = async (bo, dang, mong) => {
      await vaoBai(p, dang, bo); const o = await p.evaluate(() => ({ dau: document.getElementById("session-label").textContent, dem: document.getElementById("bai-dem").textContent, chu: document.getElementById("session-area").innerText.replace(/\s+/g, " ") }));
      if (/đã làm hết câu mới|đã làm đúng hết/.test(o.chu)) L.push(dang + ": " + o.chu); if (!mong.test(o.chu)) L.push(dang + " không nói lý do: " + o.chu);
      if (!o.dau.startsWith(dang) || o.dem) L.push(dang + " đầu đề: " + o.dau + " " + o.dem); if (o.chu.includes(`"${dang}"`)) L.push(dang + ": khuyên chính dạng đang ở");
    };
    await xem("set4", "Điền từ vào câu", /chưa có câu/); await xem("set4", "Chọn từ đồng nghĩa", /chưa có từ đồng nghĩa/); await xem("set4", "Nối từ — đồng nghĩa", /chưa có từ đồng nghĩa/);
    await xem("set2", "Chọn nghĩa đúng", /cho nghỉ|chưa có nghĩa/);
  });
  // ---------- E5 · Tiến độ ----------
  const dayCho = DB => { lich({})(DB); for (let i = 0; i < 52; i++) { const id = "wd" + i; DB.vocab_words.push({ id, term: "daycho" + i, phonetic: null, set_id: "set5", created_at: new Date().toISOString() });
    DB.word_senses.push({ id: "dd" + i, word_id: id, part_of_speech: "noun", definition: "nghĩa " + i, example_sentence: "", sort_order: 0 });
    DB.srs_states.push({ id: "rd" + i, student_id: "s1", word_id: id, stage: 2, correct_days: 2, lapses: 0, is_retired: false, self_retired: false, next_review_date: ngayVn(0), last_result_date: ngayVn(-3) }); } };
  const chonUuTien = async (p, tu) => { const d = p.locator(`#set-words [data-tu="${tu}"]`); await d.locator("[data-menu-tu]").click(); await d.locator("[data-uutien]").click(); };
  em("D1 A20: hôm nay đã đủ chỗ, em vừa làm một câu → ⚡ hỏi trước rồi nói thật là XẾP HÀNG, dòng từ ghi 'chờ tới lượt'", { sua: dayCho }, async ({ p }, L) => {
    await vaoBai(p); await traLoi(p); await p.waitForFunction(() => curSession.current_index === 1); await cho(600);
    await p.evaluate(() => { danhDauBucketsCu(); return openSet("set5"); }); await xoaToast(p); await chonUuTien(p, "w501");
    const hop = p.getByRole("button", { name: "Vẫn xếp hàng nhé" }); await hop.click({ timeout: 6000 }).catch(() => L.push("không hỏi trước")); await cho(800);
    if (!/XẾP HÀNG/.test(await toast(p))) L.push("toast: " + await toast(p)); if (!/chờ tới lượt/.test(await p.locator('#set-words [data-tu="w501"]').innerText())) L.push("dòng: " + await p.locator('#set-words [data-tu="w501"]').innerText());
  });
  em("D1 A20: đọc gói ôn hụt → chỉ nói đã đưa vào lịch ôn, không hứa 'hôm nay'", {}, async ({ p, mang }, L) => {
    await p.evaluate(() => openSet("set5")); await p.evaluate(() => { danhDauBucketsCu(); layBuckets = async () => { throw new Error("Failed to fetch"); }; }); await xoaToast(p);
    await chonUuTien(p, "w501"); await cho(800); const t = await toast(p); if (!/lịch ôn/.test(t) || /hôm nay/.test(t)) L.push("toast: " + t); void mang;
  });
  em("D1 A20: ⚡ ở Tiến độ khi bộ đã mở trước → dòng từ và ô 'Cần ôn hôm nay' đổi ngay; bấm lại không được mời nữa", {}, async ({ p }, L) => {
    await p.evaluate(() => openSet("set5")); await p.locator("#nav-progress").click(); await p.waitForSelector("#pg-tiles .tile.sun");
    const so = async () => +(await p.locator("#pg-tiles .tile.sun .t-val").innerText()), a = await so();
    await p.locator('#pg-body [data-key="s:set5"] > summary').click(); await p.locator('#pg-body [data-key="w:w510"] [data-menu-tu]').click(); await p.locator('#pg-body [data-uutien="w510"]').click(); await cho(900);
    if (await p.locator('#pg-body [data-uutien="w510"]').count()) L.push("dòng vẫn mời ⚡"); if (!/cần ôn/.test(await p.locator('#pg-body [data-key="w:w510"]').innerText())) L.push("dòng không ghi cần ôn");
    if (await so() !== a + 1) L.push(`ô Cần ôn: ${a} → ${await so()}`);
  });
  em("D1 A20: từ đã nằm trong bài hôm nay (vừa làm đúng, hẹn hôm khác) → không mời ⚡ ở bộ lẫn Tiến độ, ngày hẹn giữ nguyên", { sua: lich({ w1: 0, w2: 0 }) }, async ({ p, W }, L) => {
    await p.locator("#cta-main").click(); await p.waitForSelector("#session-area .the-de"); await lamHet(p); await p.evaluate(() => showHome()); await xongTrangChu(p);
    await p.evaluate(() => openSet("set1")); await p.waitForSelector('#set-words [data-tu="w1"]');
    if (await p.locator('#set-words [data-uutien="w1"]').count()) L.push("bộ từ vẫn mời ⚡");
    await p.locator("#nav-progress").click(); await p.waitForSelector('#pg-body [data-key="s:set1"]'); await p.locator('#pg-body [data-key="s:set1"] > summary').click();
    if (await p.locator('#pg-body [data-uutien="w1"]').count()) L.push("Tiến độ vẫn mời ⚡");
    const hen = W.DB.srs_states.find(r => r.student_id === "s1" && r.word_id === "w1").next_review_date;
    // gói chưa có lúc vẽ (vừa làm bài xong) thì nút còn đó — bấm vào phải nói thật, không kéo lịch về hôm nay
    await p.evaluate(() => uuTienTu("w1", "adapt")); if (!/đã nằm trong phần ôn/.test(await toast(p))) L.push("toast: " + await toast(p));
    if (W.DB.srs_states.find(r => r.student_id === "s1" && r.word_id === "w1").next_review_date !== hen) L.push("ngày hẹn bị đổi");
  });
  const moBoTienDo = async (p, bo) => { await p.locator("#nav-progress").click(); await p.waitForSelector(`#pg-body [data-key="s:${bo}"]`); await p.locator(`#pg-body [data-key="s:${bo}"] > summary`).click(); };
  em("D1 B13 + A23: Tiến độ, bấm từ quá hạn → mở bộ lọc sẵn từ đó, nói đúng mục 'Quá hạn 2 ngày'; không ném vào bài ôn", {}, async ({ p }, L) => {
    await moBoTienDo(p, "set1"); await xoaToast(p); await p.locator('#pg-body [data-key="w:w1"] .wl-main').click(); await p.waitForSelector("#set-words .word-row", { timeout: 5000 }).catch(() => {}); await cho(300);
    if (await man(p) !== "set") L.push("ở " + await man(p)); else if (await p.locator("#set-search").inputValue() !== "adapt" || await p.locator("#set-words .word-row").count() !== 1) L.push("không lọc sẵn");
    if (!/Quá hạn 2 ngày/.test(await toast(p))) L.push("toast: " + await toast(p));
  });
  em("D1 A23: Tiến độ, bấm một từ lúc mất mạng → báo chưa tải được + Thử lại, không 'Không tìm thấy từ nào khớp'; có mạng Thử lại thì ra đúng từ", {}, async ({ p, mang }, L) => {
    await p.evaluate(() => openSet("set1")); await moBoTienDo(p, "set5"); await xoaToast(p); mang.kieu = "mat"; await p.evaluate(() => bustQueryCache());
    await p.locator('#pg-body [data-key="w:w510"] .wl-main').click(); await p.waitForSelector("#btn-thu-lai-bo", { timeout: 9000 }).catch(() => {}); await cho(300);
    const o = await p.locator("#set-words").innerText(); if (/Không tìm thấy/.test(o) || !/Chưa tải được/.test(o)) L.push("màn: " + o.slice(0, 80)); if (/Đã mở/.test(await toast(p))) L.push("toast: " + await toast(p));
    await p.fill("#set-search", "ad"); await cho(400); if (await p.locator("#set-words .word-row").count()) L.push("gõ ô tìm là hiện từ của bộ khác"); await p.fill("#set-search", "");
    mang.kieu = "tot"; await p.locator("#btn-thu-lai-bo").click({ timeout: 2000 }).catch(() => {}); await cho(800);
    if (await p.locator("#set-words .word-row").count() !== 1 || !await p.locator('#set-words [data-tu="w510"]').count()) L.push("thử lại: " + await p.locator("#set-words .word-row").count() + " dòng");
  });
  em("D1 A24: từ Tiến độ mở bộ → ← về Tiến độ, bộ đang mở vẫn mở, đúng chỗ đang xem; mở từ Trang chủ thì ← về Trang chủ", {}, async ({ p }, L) => {
    await moBoTienDo(p, "set5"); const nut = p.locator('#pg-body [data-key="w:w515"] .wl-main'); await nut.scrollIntoViewIfNeeded(); await nut.click(); await p.waitForSelector('#set-words [data-tu="w515"]');
    const ve = p.locator("#view-set .nut-ve"); if (!/Tiến độ/.test(await ve.getAttribute("aria-label"))) L.push("nhãn ←: " + await ve.getAttribute("aria-label"));
    await ve.click(); await p.waitForFunction(() => curView === "progress" && document.querySelector('#pg-body [data-key="s:set5"]'), null, { timeout: 5000 }).catch(() => L.push("← về " + p.url())); await cho(900);
    if (await man(p) !== "progress") return L.push("← về " + await man(p));
    if (!await nut.count()) L.push("bộ đang mở bị gập"); else { const y = await nut.boundingBox(); if (!y || y.y < 0 || y.y > 844) L.push("không ở chỗ đang xem: " + JSON.stringify(y)); }
    await p.locator("#nav-home").click(); await xongTrangChu(p); await p.evaluate(() => openSet("set5")); await ve.click(); await cho(500); if (await man(p) !== "home") L.push("từ Trang chủ: ← về " + await man(p));
  });
  em("D1 A24: ô tìm ở Tiến độ ra từ thì bộ chứa nó mở sẵn; xóa chữ thì gập lại như cũ", {}, async ({ p }, L) => {
    await p.locator("#nav-progress").click(); await p.waitForSelector('#pg-body [data-key="s:set5"]'); await p.fill("#pg-search", "allergy"); await cho(500);
    if (!await p.locator('#pg-body [data-key="w:w510"]:visible').count()) L.push("tìm ra mà bộ vẫn gập"); await p.fill("#pg-search", ""); await cho(500);
    if (await p.locator("#pg-body details.pg-bo[open]").count()) L.push("xóa chữ mà bộ còn mở");
  });

  // ---------- E6 · máy tính, chạm xuyên ----------
  em("D1 A11: 1366, đang làm bài / xem thẻ mà bấm tab trên cùng → mở đúng tab vừa bấm", { rong: 1366, cao: 768 }, async ({ p }, L) => {
    const MAN = { "nav-home": "home", "nav-review": "review-hub", "nav-progress": "progress" };
    for (const [tab, dich] of Object.entries(MAN)) for (const kieu of ["bài ôn", "bài tập", "thẻ"]) {
      if (kieu === "bài ôn") { await p.evaluate(() => showReviewHub()); await p.waitForSelector("#rh-khoi .rh-nut"); await p.locator("#rh-khoi .rh-nut").first().click(); await p.waitForSelector("#session-area .the-de"); }
      else if (kieu === "bài tập") await vaoBai(p); else { await p.evaluate(() => openSet("set4").then(() => openFlashcard("meaning"))); await p.waitForSelector("#fc-card"); }
      await p.locator("#" + tab).click(); await cho(900);
      const v = await man(p), sang = await p.evaluate(() => document.querySelector(".topbar nav a.active")?.id); if (v !== dich || sang !== tab) L.push(`${kieu} → ${tab}: ra ${v}, tab sáng ${sang}`);
    }
  });
  em("D1 A73e: 390, mở menu hình người rồi chạm ra ngoài lên một thẻ bộ → menu đóng, KHÔNG mở bộ; chạm lần nữa mới mở", {}, async ({ p }, L) => {
    const menu = p.locator("#tai-khoan"), the = p.locator("#sets-list .set-card").first(); await the.scrollIntoViewIfNeeded(); await menu.locator("summary").tap();
    const o = await the.boundingBox(); await p.touchscreen.tap(o.x + 30, o.y + o.height - 20); await cho(500);
    if (await menu.evaluate(m => m.open)) L.push("menu còn mở"); if (await man(p) !== "home") return L.push("mở luôn " + await man(p));
    await p.touchscreen.tap(o.x + 30, o.y + o.height - 20); await cho(500); if (await man(p) !== "set") L.push("chạm lần hai không mở bộ");
    // hộp mở từ menu: nút trong hộp phải ăn ngay lần đầu
    await p.locator("#nav-home").tap(); await menu.locator("summary").tap(); await menu.getByRole("button", { name: "Đổi mật khẩu" }).tap(); await p.locator(".hop-mk").getByRole("button", { name: "Hủy" }).tap(); await cho(200);
    if (await p.locator(".hop-mk").count()) L.push("nút Hủy trong hộp bị nuốt cú chạm");
  });

  await chay();
};
Object.assign(module.exports, { dungCu, gomPhep, chayRieng, ngayVn, cho });

if (require.main === module) chayRieng(module.exports);
