// ============================================================
// RÀ SOÁT R1 (09/12/2026) — BA TÌNH HUỐNG NHỎ, CHẠY BẰNG CODE THẬT
// ============================================================
// Không phải phép thử (không nằm trong `npm test`). Mỗi mục in KẾT QUẢ THẬT của
// engine3.js trong trang em (jsdom + kho giả của kiem-thu.js, đồng hồ giả).
//   node kiem-thu/mo-phong-r1.js
// 1. Luyện sớm trong bài tập: đúng → không gì; sai → tụt bậc + cộng "lần quên" (N3 lệch một chiều)
// 2. "Đã xong — thôi nhắc" / dời hạn: từ nợ chưa trả lời rơi sang "Quá hạn 1/2 ngày"
// 3. Lịch dồn cục: bộ học cùng một ngày → mọi lần ôn rơi đúng thứ Ba/thứ Sáu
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
const lib = goc.slice(0, goc.indexOf("// ---------- chạy ----------"))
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
  win.Date = F; win.console.warn = () => {}; win.console.log = () => {};
};
const datNgay = d => { const [y, m, dd] = d.split("-").map(Number); LECH = RealDate.UTC(y, m - 1, dd, 12, 30) - RealDate.now(); };
const wait = ms => new Promise(r => setTimeout(r, ms));
async function moTrang() { const P = M.loadPage("hoc-sinh.html"); await wait(400); return P; }
const lam = async (P, js) => JSON.parse(await P.win.eval(`(async function(){ ${js} })().then(x => JSON.stringify(x))`));

function dungKho(soTu) {
  Object.keys(DB).forEach(k => { if (Array.isArray(DB[k])) DB[k].length = 0; });
  DB.classes.push({ id: "c1", name: "Lớp A", sort_order: 0, level: "5.5" });
  DB.students.push({ id: "s1", display_name: "Em", username: "em", class_id: "c1", is_active: true, sort_order: 0 });
  DB.vocab_set_groups.push({ id: "g1", name: "G", sort_order: 0 });
  DB.admin_settings.push({ id: 1, password_hash: "x" });
  DB.vocab_sets.push({ id: "W1", title: "Bộ 1", group_id: "g1", is_published: false, sort_order: 0, description: "" });
  for (let i = 0; i < soTu; i++) {
    const id = "W1w" + i, term = "term" + "abcdefghijklmnopqrstuvwxyz"[i % 26] + i;
    DB.vocab_words.push({ id, term, phonetic: null, set_id: "W1", created_at: "2026-11-01T00:00:00Z" });
    DB.word_senses.push({ id: "d" + id, word_id: id, part_of_speech: "noun", definition: "nghĩa " + id, example_sentence: `The ${term} is here.`, sort_order: 0 });
    DB.questions.push({ id: "q" + id, word_id: id, sense_id: "d" + id, kind: "cloze_mc", is_active: true,
      content: { sentence: `We saw a ${term} today.`, answer: term } });
  }
}
const muc = `bustQueryCache && bustQueryCache(); curBuckets = null; const bk = await loadDueBuckets(student);
  return { od2: bk.od2.length, od1: bk.od1.length, homNay: bk.today.length, no: bk.today.concat(bk.od1, bk.od2).filter(w => w._srs && w._srs.auto_qua_han).length };`;

(async () => {
  // ---------- 1. LUYỆN SỚM: đúng thì không gì, sai thì phạt ----------
  dungKho(10);
  datNgay("2026-12-01");
  // 10 từ đang ở bậc 3, hẹn ôn 08/12 (chưa tới hạn), chưa từng quên
  DB.srs_states.push(...Array.from({ length: 10 }, (_, i) => ({ id: "r" + i, student_id: "s1", word_id: "W1w" + i,
    stage: 3, correct_days: 3, lapses: 0, is_retired: false, self_retired: false,
    next_review_date: "2026-12-08", last_result_date: "2026-11-24", recover_stage: null, auto_qua_han: false })));
  DB.vocab_set_assignments.push({ id: "a1", set_id: "W1", class_id: "c1", student_id: null, deadline: null, deadline_done: false });
  const nhatKy = [];
  for (let n = 0; n < 4; n++) {        // 4 ngày liền, mỗi ngày 1 lượt bài tập; từ chẵn đúng, từ lẻ sai
    const ngay = `2026-12-0${1 + n}`; datNgay(ngay);
    const P = await moTrang();
    await lam(P, `const x = await startExerciseSession(student.id, "W1", "meaning_mc");
      const ss = x.session;
      while (ss.status !== "completed" && ss.current_index < ss.question_order.length) {
        const it = ss.question_order[ss.current_index];
        await submitAnswer(student.id, ss, it, Number(it.word_id.slice(3)) % 2 ? "wrong" : "correct");
      } return 1;`);
    const r = DB.srs_states;
    nhatKy.push({ ngay, "từ CHẴN (luôn đúng) bậc/hạn/lần quên": [...new Set(r.filter(x => +x.word_id.slice(3) % 2 === 0).map(x => `${x.stage}/${x.next_review_date.slice(5)}/${x.lapses}`))].join(" "),
                  "từ LẺ (luôn sai) bậc/hạn/lần quên": [...new Set(r.filter(x => +x.word_id.slice(3) % 2).map(x => `${x.stage}/${x.next_review_date.slice(5)}/${x.lapses}`))].join(" ") });
    P.win.close();
  }
  console.log("\n1. LUYỆN SỚM trong bài tập — 10 từ bậc 3, hẹn 08/12, làm bài tập mỗi ngày (chẵn đúng, lẻ sai)");
  console.table(nhatKy);

  // ---------- 2. "ĐÃ XONG — THÔI NHẮC" với từ nợ chưa trả lời ----------
  dungKho(30);
  DB.vocab_set_assignments.push({ id: "a1", set_id: "W1", class_id: "c1", student_id: null, deadline: "2026-11-29", deadline_done: false });
  const kq2 = [];
  for (const [ngay, viec] of [["2026-11-30", "em mở web (máy ép bậc 1), KHÔNG làm bài"],
                              ["2026-12-01", "thầy bấm 'Đã xong — thôi nhắc' rồi em mở web"],
                              ["2026-12-02", "em mở web"], ["2026-12-03", "em mở web"]]) {
    datNgay(ngay);
    if (viec.startsWith("thầy")) DB.vocab_set_assignments[0].deadline_done = true;
    const P = await moTrang();
    kq2.push({ ngay, viec, ...(await lam(P, muc)) });
    P.win.close();
  }
  // cùng chuyện, nhưng thầy DỜI HẠN sang 13/12 thay vì "Đã xong"
  dungKho(30);
  DB.vocab_set_assignments.push({ id: "a1", set_id: "W1", class_id: "c1", student_id: null, deadline: "2026-11-29", deadline_done: false });
  for (const [ngay, viec] of [["2026-11-30", "em mở web (máy ép bậc 1), KHÔNG làm bài"],
                              ["2026-12-02", "thầy DỜI HẠN sang 13/12 rồi em mở web"]]) {
    datNgay(ngay);
    if (viec.includes("DỜI")) DB.vocab_set_assignments[0].deadline = "2026-12-13";
    const P = await moTrang();
    kq2.push({ ngay, viec, ...(await lam(P, muc)) });
    P.win.close();
  }
  console.log("\n2. TỪ NỢ (bậc 1 máy ép, chưa trả lời) sau khi thầy 'Đã xong' / dời hạn — 30 từ");
  console.table(kq2);

  // ---------- 3. LỊCH DỒN CỤC ----------
  // Bộ học xong thứ Hai, đúng hết: 1 → 3 → 7 → 14 ngày, cộng dồn = thứ Ba, thứ Sáu, thứ Sáu...
  const thu = d => ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][new RealDate(d + "T00:00:00Z").getUTCDay()];
  let d = "2026-11-16", ra = [];
  for (const k of [1, 3, 7, 14, 30]) { d = new RealDate(RealDate.parse(d + "T00:00:00Z") + k * 864e5).toISOString().slice(0, 10); ra.push(d.slice(5) + " " + thu(d)); }
  console.log("\n3. Học thứ Hai 16/11, đúng hết → các ngày ôn:", ra.join(" · "));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
