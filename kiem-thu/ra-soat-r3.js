// ============================================================
// RÀ SOÁT R3 (09/12/2026) — chấm bài · phiên học · ghi dữ liệu
// ============================================================
// KHÔNG phải phép thử (không nằm trong `npm test`). Mỗi mục in ra BẰNG CHỨNG cho một
// phát hiện trong docs/ra-soat/2026-12-09-ra-soat-cham-phien.md, chạy bằng ĐÚNG
// code thật của trang em (hoc-sinh.html + engine3.js) trên kho giả của kiem-thu.js.
//
// Chạy:  node kiem-thu/ra-soat-r3.js
//
// Dùng lại cách nạp của mo-phong-hs-keu.js: cắt phần khai báo kho giả + loadPage của
// kiem-thu.js, đồng hồ giả cho cả Node lẫn jsdom.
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
const wait = ms => new Promise(r => setTimeout(r, ms));
async function lam(P, js) {
  return JSON.parse(await P.win.eval(`(async function(){ ${js} })().then(x => JSON.stringify(x))`));
}
const HOM_NAY = "2026-12-09";

// Kho sạch: một lớp, một em s1, một bộ W1 giao cả lớp.
function khoSach(tu) {
  Object.keys(DB).forEach(k => { if (Array.isArray(DB[k])) DB[k].length = 0; });
  DB.classes.push({ id: "c1", name: "Lớp A", sort_order: 0, level: "5.5" });
  DB.students.push({ id: "s1", display_name: "Em Thử", username: "thu", class_id: "c1", is_active: true, sort_order: 0 });
  DB.vocab_set_groups.push({ id: "g1", name: "CP", sort_order: 0 });
  DB.admin_settings.push({ id: 1, password_hash: "x" });
  DB.vocab_sets.push({ id: "W1", title: "Bộ 1", group_id: "g1", is_published: false, sort_order: 0, description: "" });
  DB.vocab_set_assignments.push({ id: "a1", set_id: "W1", class_id: "c1", student_id: null, deadline: congNgay(HOM_NAY, 30), deadline_done: false });
  tu.forEach(([id, term, pos, def, cau, dapAn], i) => {
    DB.vocab_words.push({ id, term, phonetic: null, set_id: "W1", created_at: "2026-11-01T00:00:00Z" });
    DB.word_senses.push({ id: "d" + id, word_id: id, part_of_speech: pos, definition: def, example_sentence: `x ${term}.`, sort_order: 0 });
    DB.word_synonyms.push({ id: "y" + id, sense_id: "d" + id, synonym_text: "syn" + i, sort_order: 0 });
    if (cau) DB.questions.push({ id: "q" + id, word_id: id, sense_id: "d" + id, kind: "cloze_mc", is_active: true,
                                 content: { sentence: cau, answer: dapAn } });
  });
}
async function moTrang() { const P = M.loadPage("hoc-sinh.html"); await wait(400); return P; }

const KQ = {};
(async () => {
  datGio(HOM_NAY, 19, 30);

  // ------------------------------------------------------------
  // A. Sai câu ĐIỀN TỪ (trắc nghiệm) mà đáp án ở DẠNG CHIA → nghĩa của các phương án
  // ------------------------------------------------------------
  khoSach([
    ["t1", "attack", "verb", "tấn công", "The army attacked the city at night.", "attacked"],
    ["t2", "study", "verb", "nghiên cứu", "She studied the data.", "studied"],
    ["t3", "panic", "verb", "hoảng loạn", "People panicked.", "panicked"],
    ["t4", "adapt", "verb", "thích nghi", "Animals adapted well.", "adapted"],
    ["t5", "reduce", "verb", "giảm", "They reduced costs.", "reduced"],
    ["t6", "corner", "noun", "góc", "Two corners of the room.", "corners"],
  ]);
  let P = await moTrang();
  KQ.A = await lam(P, `
    const b = await loadSetBundle(student.id, "W1");
    curBundle = b;
    const w = b.words.find(x => x.term === "attack");
    let tong = 0, coNghia = 0, mau = null;
    for (let i = 0; i < 30; i++) {
      const it = buildChoiceItem(w, "cloze_mc", b.all || b.words);
      if (!it) continue;
      it.options.forEach(o => { tong++; if (traNghiaPhuongAn(o)) coNghia++; });
      if (!mau) mau = it.options.map(o => o + " → " + (traNghiaPhuongAn(o) || "(KHÔNG CÓ NGHĨA)"));
    }
    // đối chứng: cùng hàm, phương án ở dạng gốc
    const doiChung = ["attack", "study", "panic"].map(o => o + " → " + (traNghiaPhuongAn(o) || "(KHÔNG)"));
    return { tong, coNghia, mau, doiChung };`);
  P.win.close();

  // ------------------------------------------------------------
  // A2. Cùng chuyện đó theo ĐÚNG LUỒNG THẬT: mở buổi ôn / bài tập, trả lời SAI một câu
  //     bằng answer()/answerTyped() thật, đếm nghĩa hiện trên màn hình.
  // ------------------------------------------------------------
  const tuA2 = [["t1", "attack", "verb", "tấn công", "They attack at dawn.", "attack"],
    ["t2", "defend", "verb", "phòng thủ", "They defend the city.", "defend"],
    ["t3", "retreat", "verb", "rút lui", "They retreat now.", "retreat"],
    ["t4", "hide", "verb", "trốn", "They hide well.", "hide"],
    ["t5", "corner", "noun", "góc", "A corner of the room.", "corner"],
    ["t6", "arid", "adj", "khô cằn", "An arid land.", "arid"]];
  khoSach(tuA2);
  tuA2.forEach(([id]) => DB.srs_states.push({ id: "st" + id, student_id: "s1", word_id: id, stage: 2,
    next_review_date: HOM_NAY, correct_days: 2, lapses: 0, last_result_date: congNgay(HOM_NAY, -3), auto_qua_han: false,
    is_retired: false, self_retired: false, recover_stage: null }));
  P = await moTrang();
  KQ.A2 = await lam(P, `
    const out = {};
    const goc = renderQuestion;
    async function thu(ss, nhan) {
      curSession = ss; switchView("session");
      for (let i = 0; i < ss.question_order.length; i++) {
        const it = ss.question_order[i];
        if (it.options && !out[nhan + "_tracNghiem"]) {
          ss.current_index = i; renderQuestion();
          await answer(it, (it.correct + 1) % 4);
          const nut = [...document.querySelectorAll(".choice")];
          out[nhan + "_tracNghiem"] = { kind: it.kind, phuongAnCoNghia: nut.filter(b => b.querySelector(".ch-nghia")).length + "/" + nut.length };
          renderQuestion = () => {}; if (window._reviewProceed) window._reviewProceed(); renderQuestion = goc;
          answering = false;
        }
        if (!it.options && !it.group && !out[nhan + "_tuGo"]) {
          ss.current_index = i; renderQuestion();
          await answerTyped(it, "zzzz");
          out[nhan + "_tuGo"] = { kind: it.kind, dongNghia: document.querySelectorAll("#answer-zone .sense-line").length };
          renderQuestion = () => {}; if (window._reviewProceed) window._reviewProceed(); renderQuestion = goc;
          answering = false;
        }
      }
    }
    // 1) buổi ôn: y như em bấm "Ôn tập hôm nay" (curBuckets nạp qua layBuckets)
    curBuckets = null; const bk = await layBuckets();
    out.truocKhiTraLoi_khoTraNghia = (curBuckets && curBuckets.all || []).length;
    const r = await startReviewBucket(student, "today", bk, true);
    await thu(r.session, "onTap");
    out.sauKhiTraLoi_curBuckets = curBuckets === null ? "null (đã bị xoá)" : "còn";
    // 2) bài tập trong bộ: y như em mở bộ rồi chọn dạng
    curBundle = await loadSetBundle(student.id, "W1");
    out.curBundle_coAll = !!curBundle.all;
    const x = await startExerciseSession(student.id, "W1", "cloze_mc");
    if (x && x.session) await thu(x.session, "baiTap");
    const y = await startExerciseSession(student.id, "W1", "meaning_type");
    if (y && y.session) await thu(y.session, "baiTap");
    return out;`);
  P.win.close();

  // ------------------------------------------------------------
  // B. NỐI TỪ: nối nhầm MỘT lần → mấy từ bị ghi "sai"?
  // ------------------------------------------------------------
  P = await moTrang();
  KQ.B = await lam(P, `
    let bat = null;
    window.submitMatchingGroup = async (sid, ss, item, perWord) => { bat = perWord; return { done: false, soTuMoi: 0 }; };
    window.renderQuestion = () => {};
    window.ghiNhanTuMoi = async () => false;
    curSession = { id: "fake", question_order: [], current_index: 0, kind: "set_exercise" };
    const item = { kind: "matching_meaning", group: [
      { word_id: "A", sense_id: "sA", term: "adapt", label: "adapt", right: "thích nghi" },
      { word_id: "B", sense_id: "sB", term: "deplete", label: "deplete", right: "làm cạn kiệt" },
      { word_id: "C", sense_id: "sC", term: "arid", label: "arid", right: "khô cằn" },
      { word_id: "D", sense_id: "sD", term: "panic", label: "panic", right: "hoảng loạn" }] };
    renderMatchingGroup(item);
    const nut = (ben, id) => document.querySelector("#m-" + ben + " .match-item[data-id='" + id + "']");
    // em chọn "adapt" rồi bấm nhầm "làm cạn kiệt" (nghĩa của deplete) — MỘT lần nhầm
    nut("left", "sA").click(); nut("right", "sB").click();
    await new Promise(r => setTimeout(r, 600));
    for (const k of ["sA", "sB", "sC", "sD"]) { nut("left", k).click(); nut("right", k).click(); }
    await new Promise(r => setTimeout(r, 50));
    return bat;`);
  P.win.close();

  // ------------------------------------------------------------
  // C. BẤM "BỎ QUA" HẾT buổi ôn (40 từ đã học, đến hạn hôm nay)
  // ------------------------------------------------------------
  const tu40 = Array.from({ length: 40 }, (_, i) => [`u${i}`, `word${i}x`, "noun", `nghĩa ${i}`, `We saw word${i}x today.`, `word${i}x`]);
  khoSach(tu40);
  tu40.forEach(([id], i) => DB.srs_states.push({ id: "st" + id, student_id: "s1", word_id: id, stage: 2 + (i % 3),
    next_review_date: HOM_NAY, correct_days: 3, lapses: 0, last_result_date: congNgay(HOM_NAY, -3), auto_qua_han: false,
    is_retired: false, self_retired: false, recover_stage: null }));
  // em đã học từ 20 ngày trước (qua ngưỡng "ngày 1")
  DB.question_attempts.push({ id: 9e6, student_id: "s1", word_id: "u0", result: "correct", is_first_of_day: true,
    exercise_kind: "meaning_mc", answered_at: congNgay(HOM_NAY, -20) + "T12:00:00Z" });
  const bacTruoc = DB.srs_states.map(s => s.stage);
  P = await moTrang();
  KQ.C = await lam(P, `
    bustQueryCache && bustQueryCache();
    let bk = await loadDueBuckets(student);
    const luot = [];
    let soCau = 0;
    for (let v = 0; v < 5; v++) {
      const r = await startReviewBucket(student, "today", bk, true);
      if (!r.session) { luot.push(Object.keys(r).join(",")); break; }
      const ss = r.session;
      while (ss.status !== "completed" && ss.current_index < ss.question_order.length) {
        await submitAnswer(student.id, ss, ss.question_order[ss.current_index], "skipped"); soCau++;
      }
      luot.push("lượt " + (r.roundNo || ss.round_no) + ": " + ss.question_order.length + " câu");
      curBuckets = null; bk = await loadDueBuckets(student);
      curBuckets = bk;
      await ghiDauXongFlow(await reviewBucketStatus(student.id));
    }
    bustQueryCache && bustQueryCache();
    const act = await getStudentActivity(student.id);
    return { luot, soCau, chuoi: act.streak, coHoc: laNgayCoHoc(soCau, false, false) };`);
  P.win.close();
  const bacSau = DB.srs_states.map(s => s.stage);
  KQ.C.flow = DB.study_sessions.some(s => s.kind === "flow" && String(s.session_date) === HOM_NAY);
  KQ.C.tut = bacSau.filter((b, i) => b < bacTruoc[i]).length;
  KQ.C.hanMai = DB.srs_states.filter(s => s.next_review_date === congNgay(HOM_NAY, 1)).length;
  KQ.C.dung = DB.question_attempts.filter(a => a.result === "correct" && String(a.answered_at).startsWith(HOM_NAY)).length;

  // ------------------------------------------------------------
  // D. 10 lần "Bỏ qua" ở bài tập trong bộ (từ chưa học) → "có học" không?
  // ------------------------------------------------------------
  khoSach(tu40.slice(0, 12));
  P = await moTrang();
  KQ.D = await lam(P, `
    const x = await startExerciseSession(student.id, "W1", "meaning_mc");
    const ss = x.session; let n = 0;
    while (n < 10 && ss.current_index < ss.question_order.length) {
      await submitAnswer(student.id, ss, ss.question_order[ss.current_index], "skipped"); n++;
    }
    bustQueryCache && bustQueryCache();
    const ser = await activitySeries(student.id, 7);
    const homNay = (ser.days || ser).find ? (ser.days || ser).find(d => (d.date || d.ngay || d.d) === todayStr()) : null;
    return { boQua: n, coHocTheoLuat: laNgayCoHoc(n, false, false), mocCau: MOC_CAU_CO_HOC, homNay };`);
  P.win.close();
  KQ.D.dongLuu = DB.question_attempts.filter(a => a.result === "skipped").length;
  KQ.D.srs = DB.srs_states.length;

  // ------------------------------------------------------------
  // E. Bấm bừa trắc nghiệm (đúng 25%) ở buổi ôn: bao nhiêu từ LÊN bậc nhờ đoán trúng?
  //    Dùng thẳng applyFirstOfDay (nơi DUY NHẤT tính lịch ôn).
  // ------------------------------------------------------------
  P = await moTrang();
  KQ.E = await lam(P, `
    const cfg = await loadConfig();
    let len = 0, xuong = 0, len5 = 0, quaCuoi = 0; const N = 4000;
    let seed = 11; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let i = 0; i < N; i++) {
      const bac = 1 + (i % 5);
      const st = { stage: bac, next_review_date: todayStr(), correct_days: 3, lapses: 0 };
      const u = applyFirstOfDay(cfg, st, rnd() < 0.25);
      if (u.stage > bac) len++; if (u.stage < bac) xuong++;
      if (bac === 4 && u.stage === 5) len5++;
      if (u.hoan_tat_bac_5) quaCuoi++;
    }
    return { N, len, xuong, len5, quaCuoi };`);
  P.win.close();

  // ------------------------------------------------------------
  // F. Buổi ôn vắt qua 0h: từ có 2 câu trong lượt 1 — câu 1 SAI lúc 23:50, câu 2 ĐÚNG
  //    lúc 00:05 (vừa xem đáp án xong). Lịch ôn ra sao?
  // ------------------------------------------------------------
  datGio(HOM_NAY, 23, 50);
  P = await moTrang();
  KQ.F = await lam(P, `
    const cfg = await loadConfig();
    const st0 = { stage: 3, next_review_date: todayStr(), correct_days: 4, lapses: 0 };
    const sai = applyFirstOfDay(cfg, st0, false);
    window.__sai = sai;
    return { truoc: st0, sauSai: { stage: sai.stage, han: sai.next_review_date, recover: sai.recover_stage } };`);
  datGio(congNgay(HOM_NAY, 1), 0, 5);
  KQ.F.sauDung = await lam(P, `
    const cfg = await loadConfig();
    const d = applyFirstOfDay(cfg, window.__sai, true);
    return { stage: d.stage, han: d.next_review_date, recover: d.recover_stage || null, homNay: todayStr() };`);
  P.win.close();
  datGio(HOM_NAY, 19, 30);

  // ------------------------------------------------------------
  // G. Lượt 1 có 2 câu cho cùng một từ: câu đầu SAI, câu sau ĐÚNG → lượt 2 có hỏi lại không?
  // ------------------------------------------------------------
  khoSach(tu40.slice(0, 3));
  DB.study_sessions.push({ id: "rv1", student_id: "s1", kind: "daily_review", mode: "today", round_no: 1, status: "completed",
    current_index: 3, question_order: [{}, {}, {}], session_date: HOM_NAY, created_at: HOM_NAY + "T12:00:00Z", state: {} });
  const att = (id, w, r, t, i) => DB.question_attempts.push({ id, student_id: "s1", word_id: w, session_id: "rv1", result: r,
    is_first_of_day: i === 0, exercise_kind: "meaning_mc", item_index: i, answered_at: HOM_NAY + "T12:0" + t + ":00Z" });
  att(9e6 + 1, "u0", "wrong", 1, 0); att(9e6 + 2, "u1", "correct", 2, 1); att(9e6 + 3, "u0", "correct", 3, 2);
  P = await moTrang();
  KQ.G = await lam(P, `
    const st = await reviewBucketStatus(student.id);
    return { conSai: [...(st.wrong.today || [])], luotDauNgayCuaU0: "wrong (đã tụt bậc)" };`);
  P.win.close();

  // ------------------------------------------------------------
  // H. Bài tập TRONG BỘ, dạng điền từ: câu đã làm ĐÚNG 10 ngày trước có được dùng lại
  //    không? (luật PG chốt 03/09: quá reuse_correct_after_days = 7 ngày là dùng lại)
  // ------------------------------------------------------------
  khoSach(tuA2.slice(0, 5));          // 5 từ, mỗi từ đúng 1 câu trong kho
  datGio(congNgay(HOM_NAY, -10), 19, 30);
  P = await moTrang();
  KQ.H = { truoc: await lam(P, `
    const x = await startExerciseSession(student.id, "W1", "cloze_mc");
    const ss = x.session;
    while (ss.status !== "completed" && ss.current_index < ss.question_order.length)
      await submitAnswer(student.id, ss, ss.question_order[ss.current_index], "correct");
    return { ngay: todayStr(), soCau: ss.question_order.length };`) };
  P.win.close();
  datGio(HOM_NAY, 19, 30);
  P = await moTrang();
  KQ.H.sau = await lam(P, `
    bustQueryCache && bustQueryCache();
    const x = await startExerciseSession(student.id, "W1", "cloze_mc");
    const cfg = await loadConfig();
    const dd = await docSoCauDaDung(cfg);
    return { ngay: todayStr(), reuse_ngay: cfg.reuse_correct_after_days,
             ketQua: x.empty ? "KHÔNG CÒN CÂU NÀO (empty)" : (x.session.question_order.length + " câu"),
             outOfQ: x.outOfQ, chuongThayDemDaDung_t1: dd.daDung("s1", "t1", "cloze_mc") };`);
  P.win.close();

  // ------------------------------------------------------------
  // I. Buổi ôn: câu thầy/cô soạn (kho câu) có được ƯU TIÊN hơn câu máy tự sinh không?
  //    (chú thích đầu mục ÔN TẬP HÔM NAY trong engine3.js hứa: kho câu → tự sinh)
  // ------------------------------------------------------------
  khoSach(tuA2);
  P = await moTrang();
  KQ.I = await lam(P, `
    const b = await loadSetBundle(student.id, "W1");
    const cfg = await loadConfig();
    const dem = {};
    for (const bac of [1, 2]) for (let i = 0; i < 600; i++) {
      const w = { ...b.words[0], _srs: { stage: bac, next_review_date: todayStr() }, _fodResults: [true, true, true] };
      const it = buildReviewItems(w, b.words, {}, cfg)[0];
      const k = "bậc " + bac + ": " + (it ? it.kind : "none");
      dem[k] = (dem[k] || 0) + 1;
    }
    return dem;`);
  P.win.close();

  // ------------------------------------------------------------
  // J. Buổi ôn bắt đầu 23:50, làm được nửa thì qua 0h, em TẢI LẠI TRANG rồi bấm Ôn tập.
  //    Buổi của hôm qua ra sao, hôm qua có dấu chuỗi không?
  // ------------------------------------------------------------
  const tu20 = tu40.slice(0, 20);
  khoSach(tu20);
  tu20.forEach(([id]) => DB.srs_states.push({ id: "st" + id, student_id: "s1", word_id: id, stage: 2,
    next_review_date: HOM_NAY, correct_days: 3, lapses: 0, last_result_date: congNgay(HOM_NAY, -3), auto_qua_han: false,
    is_retired: false, self_retired: false, recover_stage: null }));
  DB.question_attempts.push({ id: 9e6, student_id: "s1", word_id: "u0", result: "correct", is_first_of_day: true,
    exercise_kind: "meaning_mc", answered_at: congNgay(HOM_NAY, -20) + "T12:00:00Z" });
  datGio(HOM_NAY, 23, 50);
  P = await moTrang();
  KQ.J = { truoc0h: await lam(P, `
    curBuckets = null; const bk = await layBuckets();
    const r = await startReviewBucket(student, "today", bk, true);
    const ss = r.session; const nua = Math.floor(ss.question_order.length / 2);
    while (ss.current_index < nua)
      await submitAnswer(student.id, ss, ss.question_order[ss.current_index], "correct");
    return { id: ss.id, ngay: ss.session_date, daLam: ss.current_index, tong: ss.question_order.length };`) };
  P.win.close();
  datGio(congNgay(HOM_NAY, 1), 0, 5);
  P = await moTrang();               // tải lại trang sau 0h
  KQ.J.sau0h = await lam(P, `
    curBuckets = null; const bk = await layBuckets();
    const r = await startReviewBucket(student, "today", bk, true);
    return { moi: r.session ? { ngay: r.session.session_date, cau: r.session.question_order.length } : Object.keys(r) };`);
  P.win.close();
  const cu = DB.study_sessions.find(s => s.id === KQ.J.truoc0h.id);
  KQ.J.buoiHomQua = cu && cu.status;
  KQ.J.dauChuoiHomQua = DB.study_sessions.some(s => s.kind === "flow" && String(s.session_date) === HOM_NAY);
  datGio(HOM_NAY, 19, 30);

  console.log(JSON.stringify(KQ, null, 2));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
