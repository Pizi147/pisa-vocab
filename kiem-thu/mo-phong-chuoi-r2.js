// ============================================================
// MÔ PHỎNG RÀ SOÁT R2 (09/12/2026) — chuỗi ngày học · "ngày học" · số liệu hai trang
// ============================================================
// Không phải phép thử (không nằm trong `npm test`). Chạy ĐÚNG code thật của trang em
// (hoc-sinh.html + engine3.js) trên kho giả của kiem-thu.js, đồng hồ giả, 21 ngày.
// Khung dựng lại từ mo-phong-hs-keu.js (cùng kho giả, cùng đồng hồ giả).
//
//   R2=chuan     node kiem-thu/mo-phong-chuoi-r2.js   — em chăm, làm hết mỗi ngày
//   R2=chi-bo    … ngày 8–14 em CHỈ làm bài trong bộ (~230 câu/ngày), không vào Ôn tập
//   R2=bo-qua    … ngày 8–14 em vào Ôn tập nhưng bấm "Bỏ qua" mọi câu
//   R2=do-dang   … thứ Sáu (ngày 12, 19) em ôn được 30/~55 câu rồi bỏ dở
//   R2=vang      … vắng ngày 10, 11 rồi quay lại
//   R2=the       … ngày 8–14 em chỉ mở web (lật thẻ = 0 câu lưu)
//   R2=khuya     … học 22:00; ngày thường xong ôn rồi học bộ mới lúc 00:30
// Thêm: TU_MOI_BO=50 TI_LE_SAI=20 để có phần vượt trần 50. ADMIN=1 để mở trang thầy
// (openStudentProgress) mỗi ngày và chép các ô chỉ số.
const fs = require("fs");
const path = require("path");

const RealDate = Date;
let LECH = 0;
class FDate extends RealDate {
  constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + LECH); }
  static now() { return RealDate.now() + LECH; }
}
globalThis.Date = FDate;

const goc = fs.readFileSync(path.join(__dirname, "kiem-thu.js"), "utf8");
const cat = goc.indexOf("// ---------- chạy ----------");
if (cat < 0) throw new Error("không tìm thấy mốc cắt trong kiem-thu.js");
const lib = goc.slice(0, cat)
  .replace("beforeParse(win) {", "beforeParse(win) { if (globalThis.__HOOK) globalThis.__HOOK(win);")
  + "\nreturn { DB, loadPage, dat(k, v) { eval(k + ' = v'); } };";
const M = new Function("require", "__dirname", lib)(require, __dirname);
const DB = M.DB;
M.dat("RPC_BAT", true); M.dat("RPC_VER", 23);
M.dat("V21_BAT", true); M.dat("V22_BAT", true); M.dat("V23_BAT", true);

globalThis.__HOOK = win => {
  const R = win.Date;
  class F extends R {
    constructor(...a) { if (a.length) super(...a); else super(R.now() + LECH); }
    static now() { return R.now() + LECH; }
  }
  win.Date = F;
  win.console.warn = () => {};
  win.console.log = () => {};
};
function datGio(d, gio = 19, phut = 30) {
  const [y, m, dd] = d.split("-").map(Number);
  LECH = RealDate.UTC(y, m - 1, dd, gio - 7, phut) - RealDate.now();
}
const congNgay = (d, n) => new RealDate(RealDate.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const thuCua = d => new RealDate(d + "T00:00:00Z").getUTCDay();

const R2 = process.env.R2 || "chuan";
const NGAY_DAU = "2026-11-16", SO_NGAY = Number(process.env.SO_NGAY || 21);
const TU_MOI_BO = Number(process.env.TU_MOI_BO || 30);
const TI_LE_SAI = Number(process.env.TI_LE_SAI || 10);
const ADMIN = process.env.ADMIN === "1";
Object.keys(DB).forEach(k => { if (Array.isArray(DB[k])) DB[k].length = 0; });
DB.classes.push({ id: "c1", name: "Lớp A", sort_order: 0, level: "5.5" });
DB.students.push({ id: "s1", display_name: "Em Chăm", username: "cham", class_id: "c1", is_active: true, sort_order: 0 });
DB.vocab_set_groups.push({ id: "g1", name: "CP.FT", sort_order: 0 });
DB.admin_settings.push({ id: 1, password_hash: "x" });
const BO = [];
for (let b = 0; b < Math.ceil(SO_NGAY / 7); b++) {
  const setId = "W" + (b + 1), giao = congNgay(NGAY_DAU, 7 * b), han = congNgay(giao, 6);
  BO.push({ setId, giao, han, asg: { id: "a" + setId, set_id: setId, class_id: "c1", student_id: null, deadline: han, deadline_done: false } });
  DB.vocab_sets.push({ id: setId, title: "Tuần " + (b + 1), group_id: "g1", is_published: false, sort_order: b, description: "" });
  for (let i = 0; i < TU_MOI_BO; i++) {
    const id = `${setId}w${i}`, term = `${"bcdfghjklmnpqrstvwz"[i % 19]}${"aeiou"[b % 5]}${"rstln"[i % 5]}${i}${setId.toLowerCase()}`;
    DB.vocab_words.push({ id, term, phonetic: null, set_id: setId, created_at: "2026-11-01T00:00:00Z" });
    DB.word_senses.push({ id: "d" + id, word_id: id, part_of_speech: "noun", definition: "nghĩa " + id, example_sentence: `The ${term} is here.`, sort_order: 0 });
    DB.word_synonyms.push({ id: "y" + id, sense_id: "d" + id, synonym_text: "syn" + id, sort_order: 0 });
    for (let q = 0; q < 2; q++)
      DB.questions.push({ id: `q${q}${id}`, word_id: id, sense_id: "d" + id, kind: "cloze_mc", is_active: true,
        content: { sentence: `We saw a ${term} ${q ? "yesterday" : "today"}.`, answer: term } });
  }
}
function bam(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
const traLoi = (wid, ngay, vong) => (bam(wid + ngay + vong) % 100) >= (vong > 1 ? 0 : TI_LE_SAI) ? "correct" : "wrong";

// ---- kế hoạch từng ngày (i = 0 là ngày 1) ----
function keHoach(i) {
  const k = { mo: true, on: "het", hocMoi: true, chiBo: 0, gio: [19, 30], tra: "binh-thuong", sauNuaDem: false };
  const tuan2 = i >= 7 && i <= 13;
  if (R2 === "chi-bo" && tuan2) Object.assign(k, { on: "khong", chiBo: 230 });
  if (R2 === "bo-qua" && tuan2) k.tra = "bo-qua";
  if (R2 === "do-dang" && (i === 11 || i === 18)) k.on = 30;   // thứ Sáu: buổi ôn ~55 câu, em dừng ở câu 30
  if (R2 === "vang" && (i === 9 || i === 10)) k.mo = false;
  if (R2 === "the" && tuan2) Object.assign(k, { on: "khong", hocMoi: false });
  // em bỏ bộ W2 (không học), hết hạn → máy đẩy 30 từ "nợ"; từ ngày 15 em vào ôn và bấm Bỏ qua mọi câu
  if (R2 === "no-bo-qua") { k.hocMoi = i < 7; if (i >= 14) k.tra = "bo-qua"; }
  if (R2 === "khuya") Object.assign(k, { gio: [22, 0], sauNuaDem: true });
  return k;
}

const wait = ms => new Promise(r => setTimeout(r, ms));
async function lam(P, js) {
  return JSON.parse(await P.win.eval(`(async function(){ ${js} })().then(x => JSON.stringify(x))`));
}
const MA = `
  async function lamPhien(ss, ngay, vong) {
    let n = 0;
    while (ss.status !== "completed" && ss.current_index < ss.question_order.length) {
      if (window.__NGAN != null && window.__NGAN <= 0) return n;
      const it = ss.question_order[ss.current_index];
      const tra = wid => window.__BOQUA ? "skipped" : window.__TRA(wid, ngay, vong);
      if (Array.isArray(it.group)) {
        const kq = {}; it.group.forEach(g => kq[g.word_id] = tra(g.word_id));
        await submitMatchingGroup(student.id, ss, it, kq);
      } else await submitAnswer(student.id, ss, it, tra(it.word_id));
      n++; if (window.__NGAN != null) window.__NGAN--;
      if (n > 600) throw new Error("vòng lặp không dừng");
    }
    return n;
  }`;

async function hocBo(P, ngay, chiBo) {
  // bộ đang giao tuần này: thứ Hai học mới; chiBo>0: làm nhiều lượt bài tập tới đủ số câu
  const bo = BO.filter(b => b.giao <= ngay && ngay <= b.han);
  const laThuHai = thuCua(ngay) === 1;
  let n = 0;
  for (const b of bo) {
    const modes = chiBo ? ["meaning_mc", "cloze_mc", "meaning_type", "listen_type", "cloze_type", "meaning_mc", "cloze_mc"] : (laThuHai ? ["meaning_mc"] : []);
    for (const md of modes) {
      if (chiBo && n >= chiBo) break;
      const r = await lam(P, `${MA}
        const x = await startExerciseSession(student.id, "${b.setId}", "${md}");
        if (!x || !x.session) return { n: 0 };
        return { n: await lamPhien(x.session, todayStr(), 1) };`);
      n += r.n || 0;
    }
  }
  return n;
}

async function trangThay(ngay) {
  const A = M.loadPage("admin.html");
  await wait(500);
  await A.win.eval(`loadProgressData(true)`); await wait(500);
  await A.win.eval(`openStudentProgress("s1")`); await wait(700);
  const d = A.win.document;
  const o = {};
  d.querySelectorAll("#dt-tiles .tile").forEach(t => o[t.querySelector(".t-lab").textContent.trim()] = t.querySelector(".t-val").textContent.trim() + " (" + t.querySelector(".t-sub").textContent.trim() + ")");
  d.querySelectorAll("#dt-chart .kpi").forEach(t => o["biểu đồ: " + t.querySelector(".k-lab").textContent.replace("?", "").trim()] = t.querySelector(".k-val").textContent.trim());
  A.win.close();
  return o;
}

// R2=dai: chuỗi dài hơn 91 ngày có xen ngày rảnh — trang chủ đếm được bao nhiêu?
async function chuoiDai() {
  datGio("2026-12-09", 20, 0);
  const today = "2026-12-09";
  for (let i = 0; i < 120; i++) {
    const d = congNgay(today, -i);
    DB.study_sessions.push({ id: "x" + i, student_id: "s1", kind: i % 7 === 3 ? "visit" : "flow", session_date: d, status: "completed", state: {}, created_at: d + "T12:00:00Z" });
  }
  DB.question_attempts.push({ id: 1, student_id: "s1", word_id: "W1w0", result: "correct", answered_at: congNgay(today, -1) + "T12:00:00Z", exercise_kind: "review", is_first_of_day: true });
  const P = M.loadPage("hoc-sinh.html"); await wait(400);
  const r = await lam(P, `bustQueryCache && bustQueryCache();
    const a = await getStudentActivity(student.id); const g = await getStudentActivity(student.id, 3650);
    return { trangChu: a.streak, best: a.bestStreak, game3650: g.streak };`);
  console.log("120 ngày liền (flow + ngày rảnh mỗi tuần):", JSON.stringify(r));
  process.exit(0);
}
(async () => {
  if (R2 === "dai") return chuoiDai();
  const bang = [], thay = [];
  for (let i = 0; i < SO_NGAY; i++) {
    const ngay = congNgay(NGAY_DAU, i), kh = keHoach(i);
    datGio(ngay, kh.gio[0], kh.gio[1]);
    BO.filter(b => b.giao === ngay).forEach(b => DB.vocab_set_assignments.push(b.asg));
    const truoc = DB.question_attempts.length;
    let dau = null, onCau = 0, hocMoi = 0, xongF = null;
    if (kh.mo) {
      const P = M.loadPage("hoc-sinh.html"); await wait(400);
      P.win.__TRA = traLoi; P.win.__BOQUA = kh.tra === "bo-qua"; P.win.__NGAN = typeof kh.on === "number" ? kh.on : null;
      if (kh.on !== "khong") {
        const kq = await lam(P, `${MA}
          const ngay = todayStr();
          bustQueryCache && bustQueryCache();
          let bk = await loadDueBuckets(student);
          const dau = { od2: bk.od2.length, od1: bk.od1.length, today: bk.today.length, hoanLai: bk.hoanLai.length };
          let cau = 0;
          for (const k of ["od2", "od1", "today"]) {
            for (let v = 0; v < 6; v++) {
              if (window.__NGAN != null && window.__NGAN <= 0) break;
              const r = await startReviewBucket(student, k, bk, true);
              if (!r.session) break;
              cau += await lamPhien(r.session, ngay, r.roundNo || r.session.round_no || 1);
              if (r.session.status !== "completed") break;
              curBuckets = null; bk = await loadDueBuckets(student);
              curBuckets = bk; await ghiDauXongFlow(await reviewBucketStatus(student.id));
            }
          }
          return { dau, cau };`);
        dau = kq.dau; onCau = kq.cau;
      }
      if (!kh.sauNuaDem && (kh.hocMoi || kh.chiBo)) hocMoi = await hocBo(P, ngay, kh.chiBo);
      await lam(P, `curBuckets = null; bustQueryCache && bustQueryCache(); await showHome(); return 1;`);
      await wait(300);
      P.win.close();
      if (kh.sauNuaDem && kh.hocMoi) {           // 00:30 hôm sau mới học bộ mới
        datGio(congNgay(ngay, 1), 0, 30);
        const P2 = M.loadPage("hoc-sinh.html"); await wait(400);
        P2.win.__TRA = traLoi;
        hocMoi = await hocBo(P2, ngay, 0);      // vẫn chọn bộ theo "ngày" học sinh nghĩ
        P2.win.close();
        datGio(ngay, 23, 59);
      }
    }
    // Đọc số liệu bằng trang em, đúng giờ 23:59 của ngày (trước khi sang ngày)
    datGio(ngay, 23, 59);
    const P = M.loadPage("hoc-sinh.html"); await wait(400);
    const ht = await lam(P, `
      bustQueryCache && bustQueryCache();
      const act = await getStudentActivity(student.id);
      const s14 = await activitySeries(student.id, 14);
      const bk = await loadDueBuckets(student);
      const h14 = chartKpis(s14, { tuDangHoc: bk.soTuDangHoc });
      const kv = (h, lab) => { const m = h.match(new RegExp('k-val">([^<]+)</div><div class="k-lab">' + lab)); return m ? m[1] : null; };
      await showMyProgress(); await new Promise(r => setTimeout(r, 300));
      const tiles = [...document.querySelectorAll("#pg-tiles .tile")].map(t => t.querySelector(".t-lab").textContent.trim() + "=" + t.querySelector(".t-val").textContent.trim() + " (" + t.querySelector(".t-sub").textContent.trim() + ")");
      const bd = [...document.querySelectorAll("#pg-chart .kpi")].map(t => t.querySelector(".k-lab").textContent.replace("?","").trim() + "=" + t.querySelector(".k-val").textContent.trim());
      return { chuoi: act.streak, chuoi14: kv(h14, "Đạt chuỗi"), ngayHoc14: kv(h14, "Ngày học"), tiles, bd, soTuDangHoc: bk.soTuDangHoc };`);
    P.win.close();
    const cauHomNay = DB.question_attempts.filter(a => String(a.answered_at).slice(0, 10) >= ngay).length;
    const flow = DB.study_sessions.some(s => s.kind === "flow" && String(s.session_date) === ngay);
    const visit = DB.study_sessions.some(s => s.kind === "visit" && String(s.session_date) === ngay);
    const buoi = DB.study_sessions.filter(s => s.kind === "daily_review" && String(s.session_date) === ngay);
    bang.push({ ngày: ngay.slice(5) + " " + ["CN","T2","T3","T4","T5","T6","T7"][thuCua(ngay)],
      "việc": !kh.mo ? "vắng" : kh.on === "khong" ? (kh.chiBo ? "chỉ bộ" : "chỉ mở web") : kh.tra === "bo-qua" ? "ôn, bỏ qua hết" : typeof kh.on === "number" ? "ôn dở " + kh.on : "ôn hết",
      "QH2/QH1/HN/dư": dau ? `${dau.od2}/${dau.od1}/${dau.today}/${dau.hoanLai}` : "-",
      "câu ôn": onCau, "câu bộ": hocMoi, "câu lưu": DB.question_attempts.length - truoc,
      "buổi xong": `${buoi.filter(s => s.status === "completed").length}/${buoi.length}`,
      "dấu": flow ? "flow" : visit ? "visit" : "✘",
      "từ nợ": DB.srs_states.filter(x => x.student_id === "s1" && x.auto_qua_han).length,
      "chuỗi TC": ht.chuoi, "chuỗi BĐ14": ht.chuoi14, "ngày học/14": ht.ngayHoc14 });
    if (process.env.TILES) console.log(ngay, ht.tiles.join(" | "), " || BĐ:", ht.bd.join(" "));
    if (ADMIN) thay.push({ ngay, ...(await trangThay(ngay)) });
  }
  console.log(`\nR2=${R2} · ${TU_MOI_BO} từ/bộ · sai ${TI_LE_SAI}% lượt 1\n`);
  console.table(bang);
  if (ADMIN) thay.forEach(t => console.log(JSON.stringify(t)));
  if (process.env.SOI_NGAY) DB.study_sessions.filter(x => x.kind === "daily_review" && String(x.session_date) === process.env.SOI_NGAY)
    .forEach(x => console.log("PHIÊN", x.mode, x.status, "câu", x.current_index + "/" + (x.question_order || []).length, "lượt", x.round_no ?? x.state?.round_no,
      "câu cuối:", JSON.stringify((x.question_order || []).slice(-1)[0]), "đã trả lời:", DB.question_attempts.filter(a => a.session_id === x.id).length));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
