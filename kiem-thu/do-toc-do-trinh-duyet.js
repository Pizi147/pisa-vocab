// ĐO TỐC ĐỘ TRÊN CHROMIUM THẬT — giả lập điện thoại của em: Slow 4G + CPU chậm ×4
// ---------------------------------------------------------------------
// do-toc-do.js đếm lượt mạng trong jsdom (không có thời gian vẽ, không có byte
// tải trang, không có service worker). File này lấp phần đó:
//   • nạp đúng các tệp trong vocab-app/ qua một máy chủ http nén gzip (như Netlify)
//   • mạng Slow 4G (RTT 150ms, 1,6 Mbps xuống) + CPU ×4 bằng DevTools của Chromium
//   • Supabase: dùng KHO GIẢ cỡ lớp PG của do-toc-do.js (32 em · 3.000 từ ·
//     30.000 dòng srs · 60.000 lượt trả lời), mỗi lượt chờ thêm TRE_KHO ms ở máy
//     chủ → tổng ~250ms một lượt như từ VN sang Supabase. Coi như kho ĐÃ chạy V21–V23.
//   • đếm: thời gian tới lúc thấy chữ (FCP), tới lúc vẽ xong (DOM đứng yên),
//     tới lúc bấm được (hết tác vụ dài), byte theo loại, số lượt Supabase và số
//     lượt NỐI TIẾP NHAU (độ sâu chuỗi chờ), lần mở thứ 2 có service worker.
//
//  CÁCH CHẠY
//    node kiem-thu/do-toc-do-trinh-duyet.js                 # đo bản hiện tại
//    APP=/tmp/cu/vocab-app node kiem-thu/do-toc-do-trinh-duyet.js   # đo bản cũ
//    LAN=3 ...   chạy 3 lần, lấy trung vị (mặc định 1)
//    CPU=6      CPU chậm mấy lần (mặc định 4)
//    MANG=3g    3G chậm (RTT 400ms, 400 kbps) bóp ở MÁY CHỦ: mọi kết nối — cả service worker,
//               cả phông — chung MỘT đường truyền như ngoài đời (CDP không bóp service worker)
//    MAY_YEU=1  thêm các bước máy yếu: bộ nhiều từ, 30 câu liền (bộ nhớ), lớp đông, sửa bộ...
//    BUOC=regex chỉ đo các bước khớp (vd BUOC='Tiến độ'), bỏ lần mở 2 — để soi một chỗ cho nhanh
//    TRE_KHO=100 độ trễ thêm mỗi lượt Supabase ở máy chủ (ms)
//
//  ⚠️ GIỚI HẠN: thư viện (js/supabase.js tự chứa từ 10/12; bản cũ nạp từ cdn.jsdelivr.net, bị chặn ở máy đo) được trả
//  từ tệp npm cùng phiên bản, cộng trễ "mở kết nối mới" (3 RTT) + thời gian tải
//  theo băng thông. Phông Google đi mạng thật (có bóp băng thông).
const fs = require("fs"), path = require("path"), http = require("http"), zlib = require("zlib"), crypto = require("crypto");
const { chromium } = require("playwright-core");
const APP = process.env.APP || path.join(__dirname, "..", "vocab-app");
const LAN = +(process.env.LAN || 1);
const TRE_KHO = +(process.env.TRE_KHO || 100);
const CPU = +(process.env.CPU || 4), BA_G = process.env.MANG === "3g", MAY_YEU = !!process.env.MAY_YEU;
const RTT = BA_G ? 400 : 150, XUONG = (BA_G ? 0.4 : 1.6) * 1024 * 1024 / 8, LEN = 750 * 1024 / 8;
// 3G: một đường truyền chung, mỗi 25ms chia đều băng thông cho mọi tệp đang tải.
const DANG_GUI = new Set();
let BYTE_VO = {}, xongVo = 0;     // byte vỏ trang máy chủ thật sự gửi (gồm cả service worker)
if (BA_G) setInterval(() => {
  let con = XUONG * .025;
  for (const g of [...DANG_GUI]) {
    const n = Math.min(Math.ceil(con / DANG_GUI.size) || 1, g.buf.length - g.i);
    g.res.write(g.buf.subarray(g.i, g.i += n));
    if (g.i >= g.buf.length || g.res.destroyed) { DANG_GUI.delete(g); g.res.end(); g.xong(); }
  }
}, 25);
const gui = (res, buf) => new Promise(xong => {
  if (!BA_G) { res.end(buf); return xong(); }
  setTimeout(() => buf && buf.length ? DANG_GUI.add({ res, buf, i: 0, xong }) : (res.end(), xong()), RTT);
});
globalThis.V21 = globalThis.V22 = globalThis.V23 = true;
globalThis.V25 = process.env.V25 === "1";   // V25=1: kho đã chạy V25 (Tổng quan nhận số tính sẵn)
globalThis.V27 = process.env.V27 === "1";   // V27=1: kho đã chạy V27 (gom số cho chuông, Lớp & HS, Tiến độ)
// Kho giả dựng ngày theo giờ UTC, còn web tính "hôm nay" theo giờ VN. Từ 17h UTC tới
// nửa đêm hai bên lệch một ngày và cảnh đo đổi hẳn (bài ôn trống...). Dựng kho ở 12h trưa
// giờ VN của chính ngày hôm nay (giờ VN) để số đo không phụ thuộc giờ chạy.
const _now = Date.now;
Date.now = () => Date.parse(new Date(_now() + 7 * 3600e3).toISOString().slice(0, 10) + "T05:00:00Z");
const { DB, sbMock, uuid } = require("./do-toc-do.js");
Date.now = _now;
// Mỗi lần mở trang đo trên kho NGUYÊN BẢN: lệnh ghi của lần trước (phiên ôn vừa tạo...)
// không được rơi sang lần sau, không thì lần 2-3 "làm tiếp bài dở" và số đo sai cảnh.
const DB_GOC = structuredClone(DB);
const datLaiKho = () => { for (const k of Object.keys(DB)) delete DB[k]; Object.assign(DB, structuredClone(DB_GOC)); };

// Thư viện supabase-js cùng phiên bản thẻ <script> (lấy từ npm: npm pack @supabase/supabase-js@x)
const SB_LIB = process.env.SB_LIB || path.join(__dirname, "..", "vocab-app", "js", "supabase.js");

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2", ".json": "application/json" };
const CONFIG = `window.APP_CONFIG = { SUPABASE_URL: "https://kho.supabase.co", SUPABASE_ANON_KEY: "x" };`;

// Thay createClient bằng một client chuyển mọi truy vấn về /__kho (kho giả trong node).
const CLIENT = `;(function(){
  var goi = function(b){ try { b.st = (new Error().stack || "").split("\\n").slice(2).map(function(x){ return (x.match(/at (?:async )?([\\w$.]+) /) || [])[1]; }).filter(function(x){ return x && !/^(Object|Proxy|Promise|chay|q|goi)\\b/.test(x); }).slice(0, 4).join("<"); } catch (e) {}
    return fetch("https://kho.supabase.co/__kho", { method: "POST", mode: "cors", body: JSON.stringify(b) }).then(function(r){ return r.json(); }); };
  var tao = function(){
    var from = function(t){ var ops = [], p = null;
      var chay = function(){ return p || (p = goi({ k: "from", t: t, ops: ops })); };
      var q = new Proxy({}, { get: function(_, k){
        if (k === "then") return function(a, b){ return chay().then(a, b); };
        if (k === "catch") return function(b){ return chay().catch(b); };
        if (k === "finally") return function(b){ return chay().finally(b); };
        if (k === "range") return function(){ ops.push(["range", [].slice.call(arguments)]); return chay(); };
        return function(){ ops.push([k, [].slice.call(arguments)]); return q; };
      } });
      return q; };
    return { from: from, rpc: function(ten, args){ return goi({ k: "rpc", ten: ten, args: args || {} }); } };
  };
  window.supabase = window.supabase || {};
  window.supabase.createClient = tao;
})();`;

// Hàm GHI mà kho thật đã có (V12–V23 đã chạy, xem KHO-THAT.md §8) nhưng kho giả của
// do-toc-do.js thiếu: không có thì web đi đường lui "ghi ba bước" và số đo trả lời sai.
function rpcGhi(ten, a) {
  DB.study_sessions = DB.study_sessions || [];
  if (ten === "phien_ban_ghi_luot") return { data: globalThis.V27 ? 27 : 26, error: null };
  if (ten === "lay_hoac_tao_phien_v16") {
    const cu = DB.study_sessions.find(x => x.student_id === a.p_student && x.kind === a.p_kind && x.status === "in_progress"
      && String(x.set_id || "") === String(a.p_set || "") && String(x.mode || "") === String(a.p_mode || ""));
    if (cu) return { data: cu, error: null };
    const moi = { id: "ss" + DB.study_sessions.length, student_id: a.p_student, kind: a.p_kind, set_id: a.p_set || null,
      mode: a.p_mode || null, round_no: a.p_round || 1, session_date: a.p_ngay, question_order: a.p_cau || [],
      current_index: 0, status: "in_progress", state: a.p_state || {}, created_at: new Date().toISOString() };
    DB.study_sessions.push(moi);
    return { data: moi, error: null };
  }
  if (ten === "cap_nhat_tien_do_phien_v16") {
    const ss = DB.study_sessions.find(x => x.id === a.p_session);
    if (!ss) return { data: null, error: { message: "không có phiên" } };
    if (a.p_index != null && a.p_index > ss.current_index) ss.current_index = a.p_index;
    if (a.p_status) ss.status = a.p_status;
    return { data: { ...ss }, error: null };
  }
  if (ten === "ghi_luot_tra_loi_v15") {
    DB.question_attempts.push({ id: DB.question_attempts.length + 1, student_id: a.p_student, word_id: a.p_word,
      question_id: a.p_question, session_id: a.p_session, exercise_kind: a.p_kind, result: a.p_result,
      is_first_of_day: false, answered_at: new Date().toISOString(), item_index: a.p_item_index });
    const ss = DB.study_sessions.find(x => x.id === a.p_session);
    if (ss && a.p_next_index != null) ss.current_index = Math.max(ss.current_index, a.p_next_index);
    return { data: { first_of_day: false, persisted: true, o_xong: true, phien_xong: false, con_thieu: [],
      current_index: ss ? ss.current_index : null, status: "in_progress", v: 15 }, error: null };
  }
  return null;
}
// Kho giả của do-toc-do.js KHÔNG lưu lệnh ghi (upsert/update chỉ trả lại dòng), nên
// lần mở sau web lại ghi y như lần đầu — chuỗi chờ dài hơn ngoài đời. Ghi thật vào DB.
function ghiThat(t, ops) {
  const m = Object.fromEntries(ops.map(([k, a]) => [k, a]));
  DB[t] = DB[t] || [];
  const loc = r => ops.every(([k, a]) => k === "eq" ? String(r[a[0]]) === String(a[1])
    : k === "in" ? (a[1] || []).map(String).includes(String(r[a[0]]))
    : k === "lt" ? r[a[0]] < a[1] : true);
  if (m.update) DB[t].filter(loc).forEach(r => Object.assign(r, m.update[0]));
  const moi = m.upsert || m.insert;
  if (moi) [].concat(moi[0]).forEach(r => {
    const cu = t === "srs_states" && DB[t].find(x => x.student_id === r.student_id && x.word_id === r.word_id);
    if (cu) { if (!(moi[1] && moi[1].ignoreDuplicates)) Object.assign(cu, r); }
    else DB[t].push({ id: t + DB[t].length, ...r });
  });
}
let GOI = [];          // { bat, xong, nhan } mỗi lượt Supabase, theo giờ máy chủ
const ETAG = {};
function phucVu(req, res) {
  if (req.url === "/__kho") {
    if (req.method === "OPTIONS") { res.writeHead(204, { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" }); return res.end(); }
    let s = ""; req.on("data", c => s += c);
    req.on("end", async () => {
      const bat = Date.now(), b = JSON.parse(s);
      let kq;
      try {
        if (b.k === "rpc") kq = rpcGhi(b.ten, b.args) || await sbMock.rpc(b.ten, b.args);
        else {
          ghiThat(b.t, b.ops);
          let q = sbMock.from(b.t);
          for (const [m, a] of b.ops) if (q && typeof q[m] === "function") q = q[m](...a);
          kq = await q;
        }
      } catch (e) { kq = { data: null, error: { message: String(e && e.message) } }; }
      await new Promise(r => setTimeout(r, TRE_KHO));
      const body = zlib.gzipSync(JSON.stringify(kq || { data: null, error: null }));
      const g = { bat, xong: Date.now() + 1e6, nhan: (b.k === "rpc" ? "rpc:" + b.ten : b.t) + "  " + (b.st || ""), byte: body.length };
      GOI.push(g);
      res.writeHead(200, { "Content-Type": "application/json", "Content-Encoding": "gzip", "Access-Control-Allow-Origin": "*" });
      await gui(res, body);
      g.xong = Date.now();
    });
    return;
  }
  const u = decodeURIComponent(req.url.split("?")[0]);
  let buf;
  if (u === "/js/config.js") buf = Buffer.from(CONFIG);
  else {
    const f = path.join(APP, u === "/" ? "index.html" : u);
    if (!f.startsWith(APP) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    buf = fs.readFileSync(f);
    // Bản tự chứa thư viện: chèn client giả vào cuối chính tệp ấy
    if (/\/js\/(vendor\/)?supabase[^/]*\.js$/.test(u)) buf = Buffer.concat([buf, Buffer.from(CLIENT)]);
  }
  const ext = path.extname(u) || ".html";
  // Như Netlify mặc định: nén gzip, cache-control max-age=0 + ETag (trình duyệt hỏi lại, máy chủ trả 304)
  const tag = ETAG[u + buf.length] || (ETAG[u + buf.length] = '"' + crypto.createHash("md5").update(buf).digest("hex") + '"');
  if (req.headers["if-none-match"] === tag) { res.writeHead(304, { ETag: tag }); return void gui(res, null); }
  const nen = /text|javascript|json|svg|manifest/.test(MIME[ext] || "") ? zlib.gzipSync(buf) : buf;
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream", ETag: tag,
    "Cache-Control": "public, max-age=0, must-revalidate", ...(nen !== buf ? { "Content-Encoding": "gzip" } : {}) });
  BYTE_VO[u] = (BYTE_VO[u] || 0) + nen.length;
  gui(res, nen).then(() => { xongVo = Date.now(); });
}

// Độ sâu chuỗi chờ: lượt B "nối sau" lượt A nếu B bắt đầu sau khi A xong.
function doSau(ds) {
  const a = ds.slice().sort((x, y) => x.bat - y.bat), d = [];
  let max = 0;
  a.forEach((g, i) => { d[i] = 1; for (let j = 0; j < i; j++) if (a[j].xong <= g.bat) d[i] = Math.max(d[i], d[j] + 1); max = Math.max(max, d[i]); });
  return max;
}

function inChuoi(ten) {
  if (!GOI.length) return;
  const t0 = Math.min(...GOI.map(g => g.bat));
  console.log("  lượt Supabase của " + ten + ":");
  GOI.slice().sort((a, b) => a.bat - b.bat).forEach(g => console.log(`    ${String(g.bat - t0).padStart(6)} → ${String(g.xong - t0).padStart(6)} ms  ${(g.byte / 1024).toFixed(1).padStart(6)} KB  ${g.nhan}`));
}
async function moTrinhDuyet(browser, file) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true,
    serviceWorkers: "allow" });
  const page = await ctx.newPage();
  if (process.env.SOI) { page.on("console", m => /error|warn/.test(m.type()) && console.log("  [console]", m.text().slice(0, 200)));
    page.on("pageerror", e => console.log("  [lỗi trang]", e.message)); }
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  if (!BA_G) await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: RTT,
    downloadThroughput: XUONG, uploadThroughput: LEN });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
  const loai = {}, byte = {};
  cdp.on("Network.responseReceived", e => { loai[e.requestId] = { t: e.type, url: e.response.url,
    cache: e.response.fromServiceWorker || e.response.fromDiskCache || e.response.fromPrefetchCache }; });
  cdp.on("Network.loadingFinished", e => { const l = loai[e.requestId]; if (!l) return;
    let k = l.url.includes("/__kho") ? "Supabase" : l.url.includes("fonts.g") ? "Phông" : l.t === "Document" ? "HTML"
      : l.t === "Script" ? "JS" : l.t === "Stylesheet" ? "CSS" : l.t === "Image" ? "Ảnh" : l.t === "Font" ? "Phông" : "Khác";
    const n = l.cache ? 0 : e.encodedDataLength;
    byte[k] = (byte[k] || 0) + n; });
  await page.addInitScript(([sv]) => {
    try {
      // trang đăng nhập: đo đúng cảnh em CHƯA đăng nhập (có phiên thì nó tự chuyển trang)
      if (!/dang-nhap/.test(location.pathname)) {
        localStorage.setItem("vocab_admin", "1");
        localStorage.setItem("vocab_student", JSON.stringify(sv));
      }
    } catch (e) {}
    // Math.random cố định: bài ôn xáo câu giống nhau mỗi lần đo → so TRƯỚC/SAU được
    let hat = 12345; Math.random = () => (hat = (hat * 16807) % 2147483647) / 2147483647;
    window.__lt = []; window.__ltd = []; window.__mut = 0;
    try { new PerformanceObserver(l => l.getEntries().forEach(e => { __lt.push(e.startTime + e.duration); __ltd.push([Math.round(e.startTime), Math.round(e.duration)]); })).observe({ type: "longtask", buffered: true }); } catch (e) {}
    // "Thấy nội dung": lúc màn hình có DỮ LIỆU THẬT (không phải khung trống / "Đang tải")
    const coNoiDung = () => {
      const t = document.body ? document.body.innerText : "";
      if (/hoc-sinh/.test(location.pathname)) return (document.getElementById("home-greet") || {}).textContent === sv.display_name.trim().split(/\s+/).slice(-2).join(" ") && !!document.querySelector(".set-card");
      if (/admin\.html/.test(location.pathname)) return /em đã học hôm nay/.test(t);
      return !!document.querySelector("input");
    };
    window.__nd = 0; window.__on = 0;
    // khối "Ôn hôm nay x/y" của trang em chỉ đúng khi gói ôn tập đã tải xong
    const coOn = () => /hoc-sinh/.test(location.pathname) && /Ôn hôm nay\s+(đã làm\s+)?\d+\/\d+\s+từ/.test(document.body ? document.body.innerText : "");
    const hoi = () => { if (!window.__nd && coNoiDung()) window.__nd = performance.now();
      if (!window.__on && coOn()) window.__on = performance.now();
      if (!window.__nd || (/hoc-sinh/.test(location.pathname) && !window.__on)) setTimeout(hoi, 30); };
    setTimeout(hoi, 0);
    new MutationObserver(() => { window.__mut = performance.now(); }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
    window.speechSynthesis && (window.speechSynthesis.speak = () => {});
  }, [{ id: uuid("s", 0), display_name: "HS 0", class_id: uuid("c", 0) }]);
  return { ctx, page, cdp, byte };
}

const ngu = ms => new Promise(r => setTimeout(r, ms));
// Chờ tới khi DOM đứng yên YEN ms và không còn lượt Supabase nào đang chạy
async function choYen(page, YEN = 1500, TOI_DA = 60000) {
  const t0 = Date.now();
  for (;;) {
    await ngu(200);
    const m = await page.evaluate(() => performance.now() - window.__mut).catch(() => 0);
    const dangChay = GOI.length && Date.now() - Math.max(...GOI.map(g => g.xong)) < 400;
    const dangTai = await page.evaluate(() => /đang kiểm tra…|Đang tải/.test(document.body.innerText)).catch(() => false);
    // mạng 3G: DOM đứng yên vì còn chờ tải tệp vỏ, chưa phải trang đã xong
    const taiXong = await page.evaluate(() => document.readyState === "complete").catch(() => false);
    if (taiXong && m > YEN && !dangChay && !dangTai) {
      if (await page.evaluate(() => typeof supabase === "undefined").catch(() => false)) throw new Error("thư viện Supabase không nạp được — số đo vô nghĩa");
      return;
    }
    if (Date.now() - t0 > TOI_DA) return;
  }
}

// Khối JS dài (> 50ms) kể từ t0: số khối, khối dài nhất, tổng phần vượt 50ms (TBT)
const khoiDai = (page, t0) => page.evaluate(t0 => { const d = __ltd.filter(x => x[0] >= t0 - 5).map(x => x[1]);
  return { khoi: d.length, dai: Math.max(0, ...d), tbt: d.reduce((a, x) => a + x - 50, 0) }; }, t0);
async function batHoSo(cdp) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 200 }); await cdp.send("Profiler.start"); }
async function inHoSo(cdp, ten) {
  const { profile } = await cdp.send("Profiler.stop");
  const tu = {}, dt = profile.timeDeltas; const id2n = new Map(profile.nodes.map(n => [n.id, n]));
  profile.samples.forEach((id, i) => { const n = id2n.get(id), f = n.callFrame;
    const k = (f.functionName || "(vô danh)") + " " + f.url.replace(/^.*\//, "") + ":" + (f.lineNumber + 1);
    tu[k] = (tu[k] || 0) + (dt[i] || 0) / 1000; });
  console.log(`  HỒ SƠ CPU ${ten} (ms tự thân, đã chậm ×${CPU}):`);
  Object.entries(tu).filter(([k]) => !/^\(idle\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 15).forEach(([k, v]) => console.log("    " + v.toFixed(0).padStart(6) + "  " + k));
}
// Bộ nhớ sau khi dọn rác: MB JS · số phần tử DOM · số móc sự kiện
async function boNho(page, cdp) {
  await cdp.send("HeapProfiler.collectGarbage"); await cdp.send("Performance.enable");
  const m = Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map(x => [x.name, x.value]));
  return `${(m.JSHeapUsedSize / 1048576).toFixed(1)} MB · ${m.Nodes} phần tử · ${m.JSEventListeners} móc`;
}

// Tab ẩn 10 giây: đếm lượt mạng + thời gian chạy JS nền (mong đợi 0 lượt, ~0 ms)
async function deYen(page, cdp) {
  await cdp.send("Performance.enable");
  const js = async () => (await cdp.send("Performance.getMetrics")).metrics.find(m => m.name === "ScriptDuration").value * 1000;
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); document.dispatchEvent(new Event("visibilitychange")); });
  await ngu(500); GOI = []; const a = await js(); await ngu(10000); const b = await js();
  await page.evaluate(() => { delete document.hidden; delete document.visibilityState; });
  return `${GOI.length} lượt mạng · JS ${(b - a).toFixed(1)} ms`;
}

// Đo một thao tác: chạy fn (trong trang), chờ yên, trả số đo của riêng đoạn ấy
async function doThaoTac(page, ten, fn, kq) {
  if (process.env.BUOC && !new RegExp(process.env.BUOC).test(ten)) return;
  const cdpHS = process.env.HO_SO && await page.context().newCDPSession(page);
  if (cdpHS) await batHoSo(cdpHS);
  GOI = [];
  const t0 = await page.evaluate(() => performance.now());
  await fn().catch(e => console.log("  [" + ten + "] lỗi: " + e.message.slice(0, 200)));
  await choYen(page);
  if (process.env.SOI) console.log("  [" + ten + "] " + (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, " ").slice(0, 300));
  const s = await page.evaluate(t0 => ({ ve: Math.max(window.__mut - t0, 0), lt: Math.max(0, ...__lt.filter(x => x > t0)) - t0 }), t0);
  if (process.env.SOI || process.env.CHUOI) inChuoi(ten);
  if (cdpHS) await inHoSo(cdpHS, ten);
  kq[ten] = { ...await khoiDai(page, t0), ve: s.ve, bam: Math.max(s.ve, s.lt), luot: GOI.length, sau: doSau(GOI), kb: GOI.reduce((a, g) => a + g.byte, 0) / 1024 };
}

async function moTrang(browser, port, file, them) {
  const { ctx, page, byte, cdp } = await moTrinhDuyet(browser, file);
  const kq = {};
  const doMo = async (ten) => {
    GOI = [];
    for (const k in byte) delete byte[k];
    // HO_SO=1: ghi hồ sơ CPU của lần mở này, in 15 hàm tốn thời gian tự thân nhất
    const hoSo = process.env.HO_SO && /lần 2/.test(ten);
    if (hoSo) await batHoSo(cdp);
    const tGoto = Date.now();
    await page.goto(`http://localhost:${port}/${file}`, { waitUntil: "commit" });
    await choYen(page);
    const s = await page.evaluate(() => ({
      fcp: (performance.getEntriesByName("first-contentful-paint")[0] || {}).startTime || 0,
      nd: window.__nd, on: window.__on, ve: window.__mut, lt: Math.max(0, ...__lt.filter(x => x <= window.__nd + 50)) }));
    if (process.env.SOI) { const r = await page.evaluate(() => performance.getEntriesByType("resource").concat(performance.getEntriesByType("navigation"))
        .filter(e => !/__kho/.test(e.name)).map(e => [Math.round(e.startTime), Math.round(e.responseEnd), e.name.replace(/^https?:\/\/[^/]+/, "").slice(0, 60)]));
      r.sort((a, b) => a[0] - b[0]).forEach(x => console.log(`    tài nguyên ${String(x[0]).padStart(5)} → ${String(x[1]).padStart(5)} ms  ${x[2]}`)); }
    if (process.env.SOI) console.log("  [" + file + " " + ten + "] " + (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, " ").slice(0, 300));
    if (hoSo) {
      await inHoSo(cdp, file + " " + ten);
    }
    if (process.env.SOI) { inChuoi(file + " " + ten);
      if (GOI.length) console.log("    lượt kho đầu tiên bắt đầu sau goto: " + (Math.min(...GOI.map(g => g.bat)) - tGoto) + " ms · nội dung lúc " + Math.round(s.nd) + " ms");
      console.log("    tác vụ dài (bắt đầu, dài): " + JSON.stringify(await page.evaluate(() => __ltd))); }
    if (s.on) kq[ten + " · khối Ôn hôm nay"] = { nd: s.on, bam: s.on, ve: s.on, luot: 0, sau: 0, kb: 0 };
    kq[ten] = { fcp: s.fcp, nd: s.nd, ve: s.ve, bam: Math.max(s.nd, s.lt), luot: GOI.length, sau: doSau(GOI),
      kb: GOI.reduce((a, g) => a + g.byte, 0) / 1024, byte: { ...byte }, ...await khoiDai(page, 0) };
  };
  BYTE_VO = {}; const tMo = Date.now();
  await doMo("Mở lần 1");
  if (MAY_YEU) console.log(`  ${file}: tab ẩn 10 giây — ` + await deYen(page, cdp));
  if (them) await them(page, kq, cdp);
  if (process.env.BUOC) { await ctx.close(); return kq; }
  // Lần mở thứ 2: service worker đã cài và đã cache vỏ
  await page.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready).catch(() => {});
  while (DANG_GUI.size) await ngu(200);
  await ngu(1500);
  const kb = () => (Object.values(BYTE_VO).reduce((a, b) => a + b, 0) / 1024).toFixed(0);
  console.log(`  ${file}: lần 1 máy chủ gửi ${kb()} KB vỏ trang (trang + service worker), xong lúc ${((xongVo - tMo) / 1000).toFixed(1)}s`);
  if (process.env.SOI) console.log("   ", JSON.stringify(BYTE_VO));
  BYTE_VO = {};
  await doMo("Mở lần 2 (có SW)");
  console.log(`  ${file}: lần 2 máy chủ gửi ${kb()} KB vỏ trang`);
  await ctx.close();
  return kq;
}

// "cdn.jsdelivr.net" giả: máy chủ https tự ký, Chromium được trỏ tên miền ấy về đây.
// KHÔNG dùng ctx.route: Playwright tắt bộ nhớ đệm HTTP khi có route, lần mở thứ 2 sẽ sai.
const PHONG = {};
function cdnGia() {
  const { execSync } = require("child_process");
  const d = fs.mkdtempSync(path.join(require("os").tmpdir(), "cdn-"));
  execSync(`openssl req -x509 -newkey rsa:2048 -nodes -keyout ${d}/k.pem -out ${d}/c.pem -days 2 -subj /CN=gia`, { stdio: "ignore" });
  const lib = zlib.gzipSync(Buffer.concat([fs.readFileSync(SB_LIB), Buffer.from(CLIENT)]));
  // HTTP/2 như Supabase (sau Cloudflare) và jsDelivr thật: không có trần 6 kết nối của HTTP/1.1
  return require("http2").createSecureServer({ key: fs.readFileSync(d + "/k.pem"), cert: fs.readFileSync(d + "/c.pem"), allowHTTP1: true }, (req, res) => {
    if (req.url.startsWith("/__kho")) return phucVu(req, res);
    const host = req.headers[":authority"] || req.headers.host || "";
    if (/fonts\.g/.test(host)) {      // MANG=3g: phông cũng đi chung đường truyền chậm (tải thật một lần rồi giữ)
      const u = "https://" + host + req.url;
      try { PHONG[u] = PHONG[u] || execSync(`curl -sf -A "Mozilla/5.0 (Linux; Android 10) Chrome/140.0.0.0" "${u}"`); } catch (e) { res.writeHead(502); return res.end(); }
      res.writeHead(200, { "Content-Type": /gstatic/.test(host) ? "font/woff2" : "text/css", "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=31536000" });
      return void gui(res, PHONG[u]);
    }
    // như jsDelivr với phiên bản ghim: cache 1 năm, CORS mở
    res.writeHead(200, { "Content-Type": "application/javascript", "Content-Encoding": "gzip",
      "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=31536000, immutable" });
    res.end(lib);
  }).listen(0);
}
const trungVi = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
(async () => {
  if (!fs.existsSync(SB_LIB)) { console.error("Thiếu thư viện supabase-js tại " + SB_LIB + " (đặt SB_LIB=...)"); process.exit(1); }
  const server = http.createServer(phucVu).listen(0);
  const port = server.address().port;
  const exe = process.env.CHROME || ["/opt/pw-browsers/chromium/chrome-linux/chrome", "/opt/pw-browsers/chromium"].find(p => fs.existsSync(p) && fs.statSync(p).isFile());
  const cdn = cdnGia();
  await new Promise(r => cdn.once("listening", r));
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}),
    ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: "cdn.jsdelivr.net,kho.supabase.co,localhost,127.0.0.1" } } : {}),
    args: [`--host-resolver-rules=MAP cdn.jsdelivr.net 127.0.0.1:${cdn.address().port}, MAP kho.supabase.co 127.0.0.1:${cdn.address().port}${BA_G ? ["googleapis", "gstatic"].map(x => `, MAP fonts.${x}.com 127.0.0.1:${cdn.address().port}`).join("") : ""}`, "--ignore-certificate-errors"] });
  const CAC = {
    "dang-nhap.html": null,
    ...(MAY_YEU ? { "doan-tu.html": async (page, kq, cdp) => {
      await page.waitForSelector("#dt-bat-dau:not([disabled])", { timeout: 60000 });
      await doThaoTac(page, "Chơi 1 lượt (5s)", async () => { await page.evaluate(() => batDau()); await ngu(5000); await page.evaluate(() => ketThuc()); }, kq);
      console.log("  Đoán từ · bộ nhớ: " + await boNho(page, cdp));
    } } : {}),
    "hoc-sinh.html": async (page, kq, cdp) => {
      if (MAY_YEU) console.log("  em · bộ nhớ sau khi mở: " + await boNho(page, cdp));
      await doThaoTac(page, "Ôn tập", () => page.evaluate(() => showReviewHub()), kq);
      await doThaoTac(page, "Mở bài ôn", () => page.evaluate(() => startReviewUI("od2")), kq);
      // Bấm đáp án ĐÚNG → tới lúc hiện câu kế (gồm 700ms chờ cố ý sau câu đúng)
      if (!process.env.BUOC) {
      const truoc = await page.evaluate(() => document.getElementById("bai-dem")?.textContent);
      GOI = [];
      const t0 = Date.now();
      // Câu hiện tại không phải trắc nghiệm (gõ, nối từ...) → đưa câu trắc nghiệm đầu tiên lên (chỉ trong máy, để đo)
      await page.evaluate(() => { const o = curSession.question_order, i = curSession.current_index;
        if (Array.isArray(o[i].options) && !o[i].group) return;
        const j = o.findIndex((x, k) => k > i && Array.isArray(x.options) && !x.group && x.correct != null);
        if (j > 0) { [o[i], o[j]] = [o[j], o[i]]; renderQuestion(); } }).catch(e => console.log("  đổi câu: " + e.message));
      await ngu(300);
      const co = await page.evaluate(() => { const it = curSession.question_order[curSession.current_index];
        const b = document.querySelectorAll(".choice")[it.correct]; if (!b) return false; b.click(); return true; }).catch(() => false);
      if (!co) console.log("  ⚠ không bấm được câu trắc nghiệm nào — bỏ mục Trả lời");
      if (co) {
        await page.waitForSelector(".choice.correct", { timeout: 30000 }).catch(() => {});
        const tPh = Date.now() - t0;
        await page.waitForFunction(t => document.getElementById("bai-dem")?.textContent !== t, truoc, { timeout: 30000 }).catch(() => {});
        if (process.env.SOI) inChuoi("Trả lời");
        kq["Trả lời → hiện đúng/sai"] = { ve: tPh, bam: tPh, luot: GOI.length, sau: doSau(GOI), kb: GOI.reduce((a, g) => a + g.byte, 0) / 1024 };
        kq["Trả lời → câu kế"] = { ve: Date.now() - t0, bam: Date.now() - t0, luot: GOI.length, sau: doSau(GOI), kb: 0 };
      }
      }
      await page.evaluate(() => showHome());
      await choYen(page);
      await doThaoTac(page, "Mở một bộ", () => page.evaluate(id => openSet(id), uuid("e", 0)), kq);
      if (MAY_YEU) {
        const go = (ten, f) => doThaoTac(page, ten, () => page.evaluate(f), kq);
        await go("Gõ tìm trong bộ", () => { const o = document.querySelector("#view-set input[type=search], #set-search"); o.value = "term1"; o.dispatchEvent(new Event("input", { bubbles: true })); });
        await go("Tiến độ của em", () => showMyProgress());
        await go("Danh sách mục ôn", () => openReviewList("od2"));
        if (process.env.BUOC) return;
        // 30 câu liền: trả lời đúng/sai xen kẽ bằng đúng nút em bấm
        const t30 = await page.evaluate(() => performance.now());
        await page.evaluate(() => startReviewUI("od2"));
        await choYen(page);
        const truoc30 = await boNho(page, cdp);
        const n = await page.evaluate(async () => {
          const ngu = ms => new Promise(r => setTimeout(r, ms)); let n = 0;
          for (; n < 30 && curView === "session"; n++) {
            const it = curSession.question_order[curSession.current_index]; if (!it) break;
            const dem = document.getElementById("bai-dem").textContent;
            if (it.group) { document.getElementById("btn-skip")?.click(); break; }
            const nut = document.querySelectorAll(".choice")[n % 3 ? it.correct : 0];
            if (nut) nut.click(); else document.getElementById("btn-skip").click();
            for (let k = 0; k < 400 && document.getElementById("bai-dem")?.textContent === dem && curView === "session"; k++) {
              await ngu(50); const t = document.getElementById("btn-next"); if (t && !t.disabled) t.click(); }
          }
          return n; }).catch(e => "lỗi " + e.message.slice(0, 200));
        kq[`${n} câu liền`] = { ve: 0, bam: 0, luot: 0, sau: 0, kb: 0, ...await khoiDai(page, t30) };
        console.log(`  em · bộ nhớ: đầu bài ${truoc30} → sau ${n} câu ${await boNho(page, cdp)}`);
      }
      await page.evaluate(() => showHome()); await choYen(page);   // lần mở 2 đo lại trang chủ
    },
    "admin.html": async (page, kq, cdp) => {
      if (MAY_YEU) console.log("  thầy · bộ nhớ sau khi mở: " + await boNho(page, cdp));
      await doThaoTac(page, "Lớp & HS", () => page.evaluate(() => showTab("classes")), kq);
      await doThaoTac(page, "Tiến độ", () => page.evaluate(() => showTab("progress")), kq);
      await doThaoTac(page, "Trang một em", () => page.evaluate(id => openStudentProgress(id), uuid("s", 0)), kq);
      if (MAY_YEU) {
        const go = (ten, f, x) => doThaoTac(page, ten, () => page.evaluate(f, x), kq);
        await go("Tiến độ một lớp", id => openClassProgress(id), uuid("c", 0));
        await go("Bộ từ (danh sách)", () => showTab("sets"));
        await go("Sửa một bộ", id => openSetDetail(id), uuid("e", 0));
        await go("Câu hỏi", () => showTab("bank"));
        await go("Mở chuông", () => toggleBell());
        await go("Đóng chuông", () => closeBell());
      }
      await doThaoTac(page, "Về Tổng quan", () => page.evaluate(() => showTab("overview")), kq);
      if (MAY_YEU) console.log("  thầy · bộ nhớ sau khi đi hết các tab: " + await boNho(page, cdp));
    }
  };
  const tat = {};
  for (let l = 0; l < LAN; l++)
    for (const [f, them] of Object.entries(CAC)) {
      if (process.env.CHI && !process.env.CHI.split(",").includes(f)) continue;
      datLaiKho();
      const kq = await moTrang(browser, port, f, them);
      for (const [ten, v] of Object.entries(kq)) (tat[f + " · " + ten] = tat[f + " · " + ten] || []).push(v);
    }
  await browser.close(); server.close(); cdn.close();
  const s = ms => (ms / 1000).toFixed(2) + "s";
  console.log(`\n${BA_G ? "3G chậm (RTT 400ms, 400 kbps)" : "Slow 4G (RTT 150ms, 1,6 Mbps)"} · CPU ×${CPU} · Supabase +${TRE_KHO}ms/lượt · ${LAN} lần, trung vị\nAPP=${APP}\n`);
  console.log("Màn / thao tác".padEnd(44) + "chữ đầu  nội dung  bấm được  đứng yên  lượt  nối tiếp  KB kho  khối dài/lâu nhất/TBT ms  | byte trang (KB, đã nén)");
  for (const [ten, ds] of Object.entries(tat)) {
    const m = k => trungVi(ds.map(d => d[k] || 0));
    const b = ds[0].byte ? Object.entries(ds[0].byte).map(([k, v]) => `${k} ${(v / 1024).toFixed(0)}`).join(" · ") : "";
    console.log(ten.padEnd(44) + (ds[0].fcp != null ? s(m("fcp")) : "  -  ").padStart(7) + (ds[0].nd != null ? s(m("nd")) : "  -  ").padStart(9) + s(m("bam")).padStart(10) + s(m("ve")).padStart(10)
      + String(m("luot")).padStart(6) + String(m("sau")).padStart(9) + m("kb").toFixed(0).padStart(8)
      + (ds[0].khoi != null ? `${m("khoi")}/${m("dai")}/${m("tbt")}` : "-").padStart(26) + "  | " + b);
  }
  if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(tat, null, 1));
  process.exit(0);
})();
