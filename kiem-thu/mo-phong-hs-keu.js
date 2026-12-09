// ============================================================
// MÔ PHỎNG MỘT EM CHĂM HỌC 21 NGÀY — bằng ĐÚNG code thật của trang em
// ============================================================
// Không phải phép thử (không nằm trong `npm test`). Dùng để trả lời câu PG hỏi
// 09/12/2026: "em làm hết ôn tập mà không có chuỗi? hôm nay 50 từ, mai lại thêm
// mười mấy từ quá hạn?".
//
// Cách chạy:   node kiem-thu/mo-phong-hs-keu.js            (kịch bản mặc định)
//              KB=dan node kiem-thu/mo-phong-hs-keu.js      (học bộ mới rải 3 ngày)
//
// ⚠️ DÙNG LẠI kho giả + loadPage của kiem-thu.js (cắt phần khai báo, không chạy
// phép thử nào) để kho giả ở đây CHÍNH LÀ kho giả mà 900+ phép thử đang tin. Viết
// một kho giả thứ hai là có hai thứ để lệch nhau.
// ⚠️ ĐỒNG HỒ GIẢ cho CẢ HAI phía: Node (kho giả ghi answered_at, ngày của hàm ghi)
// và cửa sổ jsdom (todayStr của trang em). Lệch một phía là mọi ngày sai một nấc.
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
// ⚠️ KHO GIẢ LỆCH KHO THẬT (rà soát R1 09/12): conThieuCua của kiem-thu.js chép luật
// phien_con_thieu bản V15, THIẾU vế `tu_dong_cu` của V16 (dòng trả lời không có số ô —
// vd "Bỏ qua" từ nợ bộ trễ hạn — vẫn tính là ô đó đã làm). Kho thật đang V23 nên có vế
// này. Không vá thì buổi ôn có từ nợ bị bỏ qua KẸT "đang làm" mãi trong mô phỏng.
// KHO_GIA_V15=1 để thấy lại lỗi của kho giả.
const lib2 = process.env.KHO_GIA_V15 === "1" ? lib : lib.replace(
  "if (con.length) thieu.push({ o: i2, tu: con });",
  "const con2 = con.filter(w2 => !DB.question_attempts.some(a2 => String(a2.session_id) === String(sid) && a2.item_index == null && String(a2.word_id) === String(w2))); if (con2.length) thieu.push({ o: i2, tu: con2 });");
if (lib2 === lib && process.env.KHO_GIA_V15 !== "1") throw new Error("không vá được conThieuCua — kiem-thu.js đã đổi?");
const M = new Function("require", "__dirname", lib2)(require, __dirname);
const DB = M.DB;
// Kho thật đang ở V23 → bật đủ mọi hàm (đường mới), đừng thử trên đường lui.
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

// 19:30 giờ VN của ngày d ("YYYY-MM-DD") → đặt đồng hồ giả
function datGio(d, gio = 19, phut = 30) {
  const [y, m, dd] = d.split("-").map(Number);
  LECH = RealDate.UTC(y, m - 1, dd, gio - 7, phut) - RealDate.now();
}
const congNgay = (d, n) => new RealDate(RealDate.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const thuCua = d => new RealDate(d + "T00:00:00Z").getUTCDay();   // 0 = CN

// ---------- dữ liệu: 3 bộ tuần, mỗi bộ 30 từ, giao cả lớp, hạn Chủ nhật ----------
const NGAY_DAU = process.env.NGAY_DAU || "2026-11-16";            // thứ Hai
const SO_NGAY = Number(process.env.SO_NGAY || 21);
const KB = process.env.KB || "mot-lan";                            // mot-lan | dan
const TU_MOI_BO = Number(process.env.TU_MOI_BO || 30);
const TI_LE_SAI = Number(process.env.TI_LE_SAI || 10);             // % câu sai ở lượt 1
const THU_TU = process.env.THU_TU || "on-truoc";                   // on-truoc | moi-truoc
const GIO = (process.env.GIO || "19:30").split(":").map(Number);   // giờ VN em học
const QUA_DEM = process.env.QUA_DEM === "1";                       // buổi ôn vắt qua nửa đêm
// VANG="8-17": em không mở web các ngày thứ 8..17 (đếm từ 0) — kịch bản "vắng 10 ngày rồi quay lại"
const VANG = (process.env.VANG || "").split("-").map(Number);
const vang = i => VANG.length === 2 && i >= VANG[0] && i <= VANG[1];
// CHI_BT=1: em chỉ làm BÀI TẬP TRONG BỘ (mọi bộ đang thấy, 1 lượt nghĩa/ngày), không mở Ôn tập
const CHI_BT = process.env.CHI_BT === "1";
// BT_MOI_NGAY=1: làm HẾT ôn rồi MỖI NGÀY làm thêm 1 lượt bài tập mọi bộ đã giao (em chăm "cày")
const BT_MOI_NGAY = CHI_BT || process.env.BT_MOI_NGAY === "1";
const BO_HOC_MOI = new Set((process.env.BO_HOC_MOI || "").split(",").filter(Boolean)); // bỏ học mới tuần này (vd W2)
Object.keys(DB).forEach(k => { if (Array.isArray(DB[k])) DB[k].length = 0; });
DB.classes.push({ id: "c1", name: "Lớp A", sort_order: 0, level: "5.5" });
DB.students.push({ id: "s1", display_name: "Em Chăm", username: "cham", class_id: "c1", is_active: true, sort_order: 0 });
DB.vocab_set_groups.push({ id: "g1", name: "CP.FT", sort_order: 0 });
DB.admin_settings.push({ id: 1, password_hash: "x" });
const BO = [];
for (let b = 0; b < Math.ceil(SO_NGAY / 7); b++) {
  const setId = "W" + (b + 1), giao = congNgay(NGAY_DAU, 7 * b), han = congNgay(giao, 6);
  BO.push({ setId, giao, han });
  DB.vocab_sets.push({ id: setId, title: "Tuần " + (b + 1), group_id: "g1", is_published: false, sort_order: b, description: "" });
  // ⚠️ Giao ĐÚNG NGÀY ĐẦU TUẦN: trước đó em không thấy bộ. Đẩy vào trước ngày giao
  // thì em được "học trước", không đúng thực tế.
  BO[b].asg = { id: "a" + setId, set_id: setId, class_id: "c1", student_id: null, deadline: han, deadline_done: false };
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
// sai có kiểm soát: cùng (từ, ngày) thì luôn cùng kết quả — chạy lại ra y hệt
function bam(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
// TI_LE_SAI_LAI: % sai ở lượt 2-3 · TI_LE_BO_QUA: % bấm "Bỏ qua" (lấy trong phần sai)
const TI_LE_SAI_LAI = Number(process.env.TI_LE_SAI_LAI || 0), TI_LE_BO_QUA = Number(process.env.TI_LE_BO_QUA || 0);
const traLoi = (wid, ngay, vong) => {
  const h = bam(wid + ngay + vong) % 100;
  if (h >= (vong > 1 ? TI_LE_SAI_LAI : TI_LE_SAI)) return "correct";
  return h < TI_LE_BO_QUA ? "skipped" : "wrong";
};

const wait = ms => new Promise(r => setTimeout(r, ms));
async function moTrang() {
  const P = M.loadPage("hoc-sinh.html");
  await wait(400);
  return P;
}
async function lam(P, js) {
  return JSON.parse(await P.win.eval(`(async function(){ ${js} })().then(x => JSON.stringify(x))`));
}
// Dựng sẵn bộ đáp vào trang: trả lời mọi câu của một phiên, theo luật sai ở trên.
const MA_LAM_PHIEN = `
  async function lamPhien(ss, ngay, vong) {
    let n = 0;
    while (ss.status !== "completed" && ss.current_index < ss.question_order.length) {
      const it = ss.question_order[ss.current_index];
      if (Array.isArray(it.group)) {
        const kq = {}; it.group.forEach(g => kq[g.word_id] = window.__TRA(g.word_id, ngay, vong));
        await submitMatchingGroup(student.id, ss, it, kq);
      } else await submitAnswer(student.id, ss, it, window.__TRA(it.word_id, ngay, vong));
      n++;
      // QUA_DEM: buổi ôn bắt đầu trước 0h, làm được nửa thì đồng hồ sang ngày mới
      if (window.__QUA_DEM && !window.__daNhay && n === Math.floor(ss.question_order.length / 2)) {
        window.__daNhay = true; window.__NHAY();
      }
      if (n > 500) throw new Error("vòng lặp không dừng");
    }
    if (window.__GO) window.__GO.push({ id: ss.id, st: ss.status, idx: ss.current_index, len: ss.question_order.length, n, ngay: ss.session_date });
    return n;
  }`;

async function hocBoMoi(P, ngay) {
    let hocMoi = 0;
    const boDangGiao = BO.filter(b => b.giao <= ngay && (BT_MOI_NGAY || ngay <= b.han));
    const ngayTrongTuan = (thuCua(ngay) + 6) % 7;   // 0 = thứ Hai
    for (const b of boDangGiao) {
      if (BO_HOC_MOI.has(b.setId)) continue;
      if (KB === "mot-lan" && ngayTrongTuan !== 0 && !BT_MOI_NGAY) continue;
      if (KB === "dan" && ngayTrongTuan > 2) continue;
      const r = await lam(P, `${MA_LAM_PHIEN}
        const ngay = todayStr();
        ${CHI_BT ? `const bkA = await loadDueBuckets(student); const stA = await reviewBucketStatus(student.id);
        const anh = xongToanBoReviewFlow(bkA, stA) ? undefined : chupAnhMucOn(bkA);` : "const anh = undefined;"}
        const x = await startExerciseSession(student.id, "${b.setId}", "meaning_mc", anh);
        if (!x || !x.session) return { loi: Object.keys(x || {}) };
        ${KB === "dan" ? `x.session.question_order = x.session.question_order; ` : ""}
        const n = await lamPhien(x.session, ngay, 1);
        return { n };`);
      hocMoi += r.n || 0;
    }
    return hocMoi;
}

function demSrs(ngay) {
  const r = DB.srs_states.filter(x => x.student_id === "s1");
  const bac = [0,0,0,0,0,0]; r.forEach(x => bac[Math.min(5, x.stage || 0)]++);
  return { bac: bac.join("/"), hayQuen: r.filter(x => (x.lapses || 0) >= 2).length,
           no: r.filter(x => x.auto_qua_han).length, xongB5: r.filter(x => x.hoan_tat_bac_5).length,
           tutTam: r.filter(x => x.recover_stage).length };
}
(async () => {
  const bang = [];
  let homQua = null;
  for (let i = 0; i < SO_NGAY; i++) {
    const ngay = congNgay(NGAY_DAU, i);
    datGio(ngay, GIO[0], GIO[1]);
    // PG giao bộ tuần mới đúng thứ Hai
    BO.filter(b => b.giao === ngay).forEach(b => DB.vocab_set_assignments.push(b.asg));
    if (vang(i)) { bang.push({ ngay, thu: ["CN","T2","T3","T4","T5","T6","T7"][thuCua(ngay)], vangMat: true, ...demSrs(ngay) }); continue; }
    // ADMIN: trang thầy ước lượng "hôm nay / tồn đọng" của em bằng chiaTuTheoTran (đúng như
    // tinhTonDong bên admin.html) — trên dòng srs TRƯỚC khi em mở web hôm nay (thầy xem buổi sáng)
    const srsTruocMo = JSON.parse(JSON.stringify(DB.srs_states.filter(x => x.student_id === "s1")));
    const P = await moTrang();
    P.win.__TRA = traLoi;
    P.win.__QUA_DEM = QUA_DEM;
    P.win.__NHAY = () => { LECH += 40 * 60e3; };
    if (process.env.GO) P.win.__GO = [];
    const truocCau = DB.question_attempts.length;
    let hocMoi = THU_TU === "moi-truoc" ? await hocBoMoi(P, ngay) : 0;
    // ---- 1. ÔN BẮT BUỘC: làm HẾT cả ba mục, mỗi mục làm tới khi engine nói thôi ----
    const kq = CHI_BT ? await lam(P, `
      bustQueryCache && bustQueryCache();
      const bk = await loadDueBuckets(student);
      return { dau: { od2: bk.od2.map(w => w.id), od1: bk.od1.map(w => w.id), today: bk.today.map(w => w.id),
               hoanLai: bk.hoanLai.map(w => w.id), quaCu: bk.quaCu.length, auto: 0, soTuDangHoc: bk.soTuDangHoc },
               luot: {}, xongFlow: false, duDK: true, soTuDangHocSau: bk.soTuDangHoc };`) : await lam(P, `${MA_LAM_PHIEN}
      const ngay = todayStr();
      bustQueryCache && bustQueryCache();
      let bk = await loadDueBuckets(student);
      const dau = { od2: bk.od2.map(w => w.id), od1: bk.od1.map(w => w.id), today: bk.today.map(w => w.id),
                    hoanLai: bk.hoanLai.map(w => w.id), quaCu: bk.quaCu.length,
                    auto: bk.today.filter(w => w._srs && w._srs.auto_qua_han).length,
                    soTuDangHoc: bk.soTuDangHoc };
      const luot = {};
      for (const k of ["od2", "od1", "today"]) {
        for (let v = 0; v < 6; v++) {
          const r = await startReviewBucket(student, k, bk, true);
          if (!r.session) { luot[k] = (luot[k] || "") + (r.allCorrect ? "" : r.maxed ? "" : r.empty ? "" : "[" + Object.keys(r).join(",") + "]"); break; }
          const vong = r.roundNo || r.session.round_no || 1;
          const bkTruoc = bk;
          const n = await lamPhien(r.session, ngay, vong);
          luot[k] = (luot[k] || "") + "L" + vong + ":" + n + " ";
          curBuckets = null; bk = await loadDueBuckets(student);
          // y như _renderReviewDoneThat SAU MỖI LƯỢT: buổi vắt qua nửa đêm thì ghi
          // dấu cho NGÀY CỦA BUỔI bằng danh sách mục của buổi (V8), không thì hôm nay
          const ngayBuoi = String(r.session.session_date || "").slice(0, 10);
          if (ngayBuoi && ngayBuoi < todayStr())
            await reviewBucketStatus(student.id, ngayBuoi).then(stCu => ghiDauXongFlow(stCu, { ngay: ngayBuoi, bk: bkTruoc }));
          else { curBuckets = bk; await ghiDauXongFlow(await reviewBucketStatus(student.id)); }
        }
      }
      // y như _renderReviewDoneThat: tính lại rồi ghi dấu chuỗi
      const st = await reviewBucketStatus(student.id);
      curBuckets = bk;
      const daGhi = await ghiDauXongFlow(st);
      const bkGD = {}; ["od2","od1","today"].forEach(k => { const c = bk[k] || []; bkGD[k] = c.length ? c : (((st.done[k]||0) > 0 || st.inProg[k]) ? [1] : []); });
      const muc = {}; ["od2","od1","today"].forEach(k => { const t = trangThaiMucOn(k, bkGD, st); muc[k] = { du: t.duLuot, xong: t.xong, luotXong: t.soLuotXong, conSai: t.conSai.size, dangDo: t.dangDo }; });
      bustQueryCache && bustQueryCache();
      const ngayDau = await ngayHocDauTien(student.id);
      return { dau, luot, daGhi, xongFlow: xongFlowBatBuoc(bkGD, st), muc, ngayDau,
               duDK: duDieuKienChuoi(bk.soTuDangHoc, ngayDau, ngay), soTuDangHocSau: bk.soTuDangHoc };
    `);
    const hanTheoTu = {};
    BO.filter(b => b.giao <= ngay && b.han < ngay).forEach(b => {
      const d = Math.round((RealDate.parse(ngay) - RealDate.parse(b.han)) / 864e5);
      DB.vocab_words.filter(w => w.set_id === b.setId).forEach(w => { if (hanTheoTu[w.id] == null || d < hanTheoTu[w.id]) hanTheoTu[w.id] = d; });
    });
    const thay = await lam(P, `const h = ${JSON.stringify(hanTheoTu)};
      const a = chiaTuTheoTran(${JSON.stringify(srsTruocMo)}, todayStr(), h);
      return { homNay: a.vao.length, tonDong: a.hoanLai.length };`);
    if (THU_TU !== "moi-truoc") hocMoi = await hocBoMoi(P, ngay);
    // học xong thì em quay về trang chủ — y như bấm nút "Về trang chủ" (trang tự vá dấu
    // chuỗi, ghi ngày rảnh nếu hết việc)
    await lam(P, `curBuckets = null; bustQueryCache && bustQueryCache(); await showHome(); return 1;`);
    await wait(300);
    const hienThi = await lam(P, `
      bustQueryCache && bustQueryCache();
      const act = await getStudentActivity(student.id);
      const ser = await activitySeries(student.id, 30);
      const html = chartKpis(ser, { tuDangHoc: ${kq.soTuDangHocSau} });
      const m = html.match(/k-val">(\\d+)<\\/div><div class="k-lab">Đạt chuỗi/);
      const mh = html.match(/k-val">(\\d+)\\/(\\d+)<\\/div><div class="k-lab">Ngày học/);
      return { chuoiTrangChu: act.streak, chuoiBieuDo: m ? +m[1] : null, ngayHoc: mh ? mh[1] : null };`);
    const cauLuu = DB.question_attempts.length - truocCau;
    const cauOn = cauLuu - hocMoi;
    const moi = DB.question_attempts.slice(truocCau), fod = moi.filter(a => a.is_first_of_day);
    const dungDau = fod.length ? Math.round(100 * fod.filter(a => a.result === "correct").length / fod.length) + "%/" + fod.length : "-";
    const dungTatCa = moi.length ? Math.round(100 * moi.filter(a => a.result === "correct").length / moi.length) + "%" : "-";
    const flow = DB.study_sessions.some(s => s.kind === "flow" && String(s.session_date) === ngay);
    const visit = DB.study_sessions.some(s => s.kind === "visit" && String(s.session_date) === ngay);
    // nguồn của "quá hạn" hôm nay: từ đâu ra?
    const nguon = { vuotTran: 0, khac: 0 };
    if (homQua) [...kq.dau.od1, ...kq.dau.od2].forEach(id => homQua.hoanLai.includes(id) ? nguon.vuotTran++ : nguon.khac++);
    bang.push({ ngay, thu: ["CN","T2","T3","T4","T5","T6","T7"][thuCua(ngay)],
      od2: kq.dau.od2.length, od1: kq.dau.od1.length, homNay: kq.dau.today.length,
      trongDoNo: kq.dau.auto, vuotTranHoan: kq.dau.hoanLai.length,
      quaHanTuDau: homQua ? `${nguon.vuotTran} vượt trần hôm qua / ${nguon.khac} khác` : "-",
      luot: Object.entries(kq.luot).map(([k, v]) => k + " " + v.trim()).join(" | "),
      hocMoi, cauLuu, cauOn, thay, dungDau, dungTatCa, tuDangHoc: kq.dau.soTuDangHoc, quaCu: kq.dau.quaCu, ...demSrs(ngay),
      xongFlow: kq.xongFlow, duDK: kq.duDK, flow, visit, ...hienThi,
      vi: flow ? "" : visit ? "ngày rảnh (visit)" : (kq.xongFlow !== true ? "mục chưa đủ lượt: " + JSON.stringify(kq.muc) : !kq.duDK ? `chưa đủ từ đang học (${kq.dau.soTuDangHoc})` : "ghi hụt") });
    homQua = kq.dau;
    if (P.win.__GO) console.log("GO", ngay, JSON.stringify(P.win.__GO));
    P.win.close();
  }
  bang.forEach(r => { if (r.vangMat) { r.vi = "VẮNG"; r.luot = ""; return; }
    r.flow = DB.study_sessions.some(s => s.kind === "flow" && String(s.session_date) === r.ngay);
    r.visit = DB.study_sessions.some(s => s.kind === "visit" && String(s.session_date) === r.ngay);
    if (r.flow) r.vi = "";
    const buoi = DB.study_sessions.filter(s => s.kind === "daily_review" && String(s.session_date) === r.ngay);
    r.buoi = `${buoi.filter(s => s.status === "completed").length}/${buoi.length}`;
  });
  console.log(`\nKỊCH BẢN:${QUA_DEM ? " QUA ĐÊM ·" : ""} ${KB} · ${THU_TU} · ${GIO.join(":")}${BO_HOC_MOI.size ? " · bỏ học mới " + [...BO_HOC_MOI] : ""} · ${TU_MOI_BO} từ/bộ · sai ${TI_LE_SAI}% lượt 1 · từ ${NGAY_DAU}, ${SO_NGAY} ngày\n`);
  if (process.env.DEBUG_TU) process.env.DEBUG_TU.split(",").forEach(id => {
    console.log(id, JSON.stringify(DB.srs_states.find(x => x.word_id === id)));
    console.log("  " + DB.question_attempts.filter(a => a.word_id === id && a.is_first_of_day).map(a => String(a.answered_at).slice(5,10) + (a.result === "correct" ? "✓" : a.result === "skipped" ? "s" : "✗")).join(" "));
  });
  if (process.env.GON) { console.log(`\nKỊCH BẢN: ${process.env.TEN || ""} · ${TU_MOI_BO} từ/bộ · sai ${TI_LE_SAI}% lượt 1, ${TI_LE_SAI_LAI}% lượt 2-3, bỏ qua ${TI_LE_BO_QUA}% · vắng ${VANG.join("-") || "không"} · chỉ BT ${CHI_BT}`);
    console.table(bang.map(r => r.vangMat ? { ngày: r.ngay.slice(5) + " " + r.thu, "QH2": "VẮNG", "bậc 0/1/2/3/4/5": r.bac, "hay quên": r.hayQuen, "nợ": r.no } : ({ ngày: r.ngay.slice(5) + " " + r.thu, "QH2": r.od2, "QH1": r.od1, "hôm nay": r.homNay,
      "vượt trần": r.vuotTranHoan, "quá cũ": r.quaCu, "câu ôn": r.cauOn, "câu BT": r.hocMoi, "đúng lượt đầu": r.dungDau, "đúng mọi câu": r.dungTatCa, "buổi": r.buoi, "lượt": r.luot.replace(/od2 |od1 |today /g, "").slice(0, 30),
      "bậc 0/1/2/3/4/5": r.bac, "hay quên": r.hayQuen, "nợ": r.no, "tụt tạm": r.tutTam, "đang học": r.tuDangHoc, "dấu": r.flow ? "flow" : r.visit ? "visit" : "✘", "chuỗi": r.chuoiTrangChu })));
    if (process.env.KQ_JSON) fs.writeFileSync(process.env.KQ_JSON, JSON.stringify(bang, null, 1));
    process.exit(0); }
  console.table(bang.map(r => ({ ngày: r.ngay.slice(5) + " " + r.thu, "QH2": r.od2, "QH1": r.od1, "hôm nay": r.homNay,
    "(nợ)": r.trongDoNo, "vượt trần": r.vuotTranHoan, "QH từ đâu": r.quaHanTuDau, "học mới": r.hocMoi,
    "câu lưu": r.cauLuu, "buổi xong": r.buoi, "từ đang học": r.tuDangHoc, "dấu": r.flow ? "flow" : r.visit ? "visit" : "✘", "chuỗi trang chủ": r.chuoiTrangChu, "chuỗi biểu đồ": r.chuoiBieuDo, "ngày học": r.ngayHoc, "vì sao không": r.vi.slice(0, 60) })));
  bang.forEach(r => console.log(r.ngay, r.luot));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
