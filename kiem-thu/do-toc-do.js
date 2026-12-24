// ĐO THẬT — dựng lại đúng cỡ dữ liệu của PG (ảnh chụp 31/08/2026) và mô phỏng
// TRẦN ĐỘ DÀI URL của Supabase, thứ mà kho giả trong bộ kiểm thử không có.
//
//   • 32 em · 4 lớp · ~3.000 từ · 25 bộ
//   • srs_states ~30.000 dòng · question_attempts ~60.000 dòng
//   • URL dài quá 8.000 ký tự → 400 Bad Request (đúng như Kong/PostgREST thật)
//
// ---------------------------------------------------------------------
//  CÁCH CHẠY
// ---------------------------------------------------------------------
//    node kiem-thu/do-toc-do.js
//
//  Bật các hàm tóm tắt (giả lập kho đã chạy V21/V22/V23) và dựng đúng hình
//  dạng lớp của PG:
//    V21=1 V22=1 V23=1 BO_GIAO=2 BO_DANG_HOC=2 node kiem-thu/do-toc-do.js
//
//  Nút vặn (đều có mặc định, không đặt cũng chạy):
//    HS   số em          LOP số lớp        TU  số từ         BO   số bộ
//    SRS  số dòng srs    ATT số lượt trả lời
//    BO_CU        thêm N bộ CŨ đã học xong (em 0 hoàn tất bậc 5 hết)
//    KHONG_DEN_HAN=1  dựng cảnh em mở trang mà hôm nay không có bài ôn
//    NGAY_DUNG    số ngày đã dùng web (mặc định 30; đặt 365 để xem sau một năm)
//    BO_GIAO      số bộ được giao mỗi lớp   BO_DANG_HOC  số bộ đang có bài
//    CHITIET=1    in kèm bảng "nặng nhất trước"
//    APP          trỏ sang một bản vocab-app khác, để so TRƯỚC/SAU
//
//  ĐO TRƯỚC/SAU trên CÙNG dữ liệu, CÙNG máy:
//    git archive <commit cũ> vocab-app | tar -x -C /tmp/cu
//    APP=/tmp/cu/vocab-app node kiem-thu/do-toc-do.js   # trước
//    node kiem-thu/do-toc-do.js                          # sau
//
// ---------------------------------------------------------------------
//  ⚠️ BYTE Ở ĐÂY LÀ BYTE CHƯA NÉN
// ---------------------------------------------------------------------
//  Nó đếm JSON.stringify(...) của thứ kho trả về. Supabase bật gzip, mà JSON
//  lặp đi lặp lại thì nén được nhiều lần. Nên:
//    • so TRƯỚC/SAU  → đúng, dùng thoải mái;
//    • đọc như số MB thật trên đường truyền → SAI.
//  Số thật chỉ có trong tab Network của trình duyệt PG.
//
//  ⚠️ VÀ ĐO CẢ GÓI RPC, không chỉ lượt đọc bảng. Bản đầu quên đúng chỗ này,
//  nên thứ đang tối ưu (gói JSON của hàm tóm tắt) thì vô hình, và "trước/sau"
//  ra y hệt nhau dù gói đã nhỏ đi mấy chục lần.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const APP = process.env.APP || path.join(__dirname, "..", "vocab-app");

const HS = +(process.env.HS || 32), LOP = +(process.env.LOP || 4);
const TU = +(process.env.TU || 3000);
const BO = +(process.env.BO || 25);
const SRS = +(process.env.SRS || 30000);
const ATT = +(process.env.ATT || 60000);
const TRAN_URL = +(process.env.TRAN_URL || 8000);

const pad = n => String(n).padStart(7, "0");
// Từ thứ k mà em học: chỉ lấy trong các bộ của LỚP em (bộ i thuộc lớp i % LOP).
// ⚠️ TỪ ĐẾN HẠN CHỈ NẰM Ở VÀI BỘ ĐANG HỌC, không rải khắp mọi bộ đã giao.
// Lớp thật mỗi lúc chỉ học 1-2 bộ; những bộ giao từ các tuần trước đã học xong.
// Mô hình cũ rải đều nên MỌI bộ đã giao đều có từ đến hạn — và thế thì không thể
// đo được lợi ích của việc "chỉ tải nội dung cho bộ đang thật sự học".
// BO_DANG_HOC: số bộ đang có bài (mặc định 2, đúng cảnh trong ảnh PG gửi).
function _tuCuaEm(em, k) {
  const lop = em % LOP;
  const boCuaLop = [];
  for (let b = 0; b < +(process.env.BO || 25); b++) if (b % LOP === lop) boCuaLop.push(b);
  const dangHoc = Math.min(+(process.env.BO_DANG_HOC || 2), boCuaLop.length);
  boCuaLop.length = Math.max(1, dangHoc);
  const TU_ = +(process.env.TU || 3000), BO_ = +(process.env.BO || 25);
  const bo = boCuaLop[k % boCuaLop.length];
  // từ thuộc bộ b là những từ có (chỉ số % BO_) === b
  const trongBo = Math.floor(k / boCuaLop.length);
  return (bo + trongBo * BO_) % TU_;
}
const uuid = (p, n) => `${p}${pad(n)}-fa42-4e9b-8c1d-${String(n).padStart(12, "0")}`;
const iso = n => new Date(Date.now() + n * 864e5).toISOString();
const ngay = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

const DB = {
  classes: Array.from({ length: LOP }, (_, i) => ({ id: uuid("c", i), name: "CP.FT13" + i, sort_order: i })),
  students: Array.from({ length: HS }, (_, i) => ({ id: uuid("s", i), display_name: "HS " + i,
    username: "u" + i, class_id: uuid("c", i % LOP), is_active: true, sort_order: i, level: "5.5" })),
  vocab_set_groups: [{ id: uuid("g", 0), name: "IELTS", sort_order: 0 }],
  vocab_sets: Array.from({ length: BO }, (_, i) => ({ id: uuid("e", i), title: "Bộ " + i,
    group_id: uuid("g", 0), is_published: i % 3 === 0, sort_order: i })),
  vocab_words: Array.from({ length: TU }, (_, i) => ({ id: uuid("w", i), term: "term" + i,
    set_id: uuid("e", i % BO), created_at: iso(-60) })),
  // ⚠️ ĐỘ DÀI CHỮ PHẢI GẦN THẬT, không thì đo byte ra con số vô nghĩa.
  // Nghĩa tiếng Việt ~35 ký tự, câu ví dụ ~85 ký tự — đúng cỡ PG soạn.
  word_senses: Array.from({ length: TU }, (_, i) => ({ id: uuid("n", i), word_id: uuid("w", i),
    definition: "nghĩa tiếng Việt của từ số " + i + " ở đây",
    example_sentence: "This is a fairly typical example sentence for word number " + i + " in the set.",
    part_of_speech: "noun", sort_order: 0, created_at: iso(-60) })),
  word_synonyms: Array.from({ length: TU }, (_, i) => ({ id: uuid("y", i),
    sense_id: uuid("n", i), synonym_text: "synonym" + i, sort_order: 0 })),
  questions: Array.from({ length: TU }, (_, i) => ({ id: uuid("q", i), word_id: uuid("w", i),
    kind: "cloze_mc", is_active: true, content: { sentence: "term" + i + " here.", answer: "term" + i } })),
  // ⚠️ TỈ LỆ ĐẾN HẠN PHẢI GIỐNG THẬT. Ảnh PG 31/08/2026: "91 từ đến hạn, trung bình
  // mỗi em · 2922 từ ở 32 em". Em nặng nhất (336 từ tồn + 50 vào buổi) ≈ 386 từ.
  // Bản đo đầu tiên của tôi cho MỌI dòng đều đến hạn — em nào cũng ~937 từ đến hạn,
  // gấp mười lần thật. Đo sai cỡ là tối ưu nhầm chỗ.
  srs_states: Array.from({ length: SRS }, (_, i) => {
    const em = i % HS;
    // KHONG_DEN_HAN=1 → dựng cảnh 'em mở trang mà hôm nay không có bài ôn'
    const denHanCuaEm = process.env.KHONG_DEN_HAN ? 0 : (em === 0 ? 386 : 91);   // em 0 là em nặng nhất
    const thuTuTrongEm = Math.floor(i / HS);
    const denHan = thuTuTrongEm < denHanCuaEm;
    return { id: uuid("r", i),
      // ⚠️ TỪ CỦA EM NẰM TRONG BỘ CỦA LỚP EM, không rải khắp kho (đây là hình
      // dạng THẬT: ảnh chụp của PG 03/09/2026 cho thấy em được giao 2 bộ, còn
      // thư viện công khai của trường thì lớn hơn nhiều lần). Mô hình cũ rải đều
      // nên nó KHÔNG đo được đúng thứ đang làm web chậm.
      student_id: uuid("s", em), word_id: uuid("w", _tuCuaEm(em, thuTuTrongEm)), stage: i % 6,
      correct_days: i % 4, lapses: 0, is_retired: false, self_retired: false,
      auto_qua_han: false, recover_stage: null, hoan_tat_bac_5: false,
      next_review_date: denHan ? ngay(-(i % 3)) : ngay(3 + (i % 20)),
      last_result_date: ngay(-(i % 5)) };
  }),
  question_attempts: Array.from({ length: ATT }, (_, i) => ({ id: i + 1,
    student_id: uuid("s", i % HS), word_id: uuid("w", i % TU), question_id: uuid("q", i % TU),
    // ⚠️ TRỘN DẠNG BÀI như thật. Mô hình cũ cho MỌI lượt cùng dạng "cloze_mc",
    // nên nó không đo được lợi ích của việc chỉ đọc đúng dạng bài cần tới —
    // mà ngoài đời em làm đủ 5-6 dạng, phần lớn không liên quan tới phép trừ ấy.
    session_id: null,
    exercise_kind: ["cloze_mc", "cloze_type", "meaning_mc", "synonym_pick_mc", "listening"][i % 5],
    result: i % 3 ? "correct" : "wrong",
    // ⚠️ TRẢI LỊCH SỬ RA CẢ NGÀY THÁNG SỬ DỤNG, đừng dồn hết vào 30 ngày.
    // Mô hình cũ dồn mọi lượt vào 30 ngày gần nhất, nên nó KHÔNG THỂ phát hiện
    // loại lỗi "câu đọc không có mốc ngày → nặng dần theo tháng" — đúng loại lỗi
    // đã làm web của PG chậm dần mà đo mãi không ra. NGAY_DUNG = số ngày đã dùng
    // web (mặc định 30; đặt NGAY_DUNG=365 để xem sau một năm thì thế nào).
    is_first_of_day: i % 5 === 0,
    answered_at: iso(-(i % +(process.env.NGAY_DUNG || 30))) })),
  flashcard_marks: [], study_sessions: [], app_config: [], admin_settings: [{ id: 1, password_hash: "x" }],
  // ⚠️ HÌNH DẠNG THẬT CỦA PG (ảnh chụp 03/09/2026): mỗi lớp được giao VÀI bộ,
  // còn thư viện công khai của trường thì lớn hơn nhiều lần. Đặt BO_GIAO để đo
  // đúng cảnh ấy; để trống thì giao hết như mô hình cũ.
  vocab_set_assignments: Array.from({ length: BO }, (_, i) => ({ id: uuid("a", i),
    set_id: uuid("e", i), class_id: uuid("c", i % LOP), student_id: null,
    deadline: i % 5 === 0 ? ngay(-3) : null, deadline_done: false }))
    .filter((_, i) => !process.env.BO_GIAO || Math.floor(i / LOP) < +process.env.BO_GIAO),
};

// ============================================================
// BỘ CŨ ĐÃ HỌC XONG — đúng cảnh mục 3 của PG
// ============================================================
// BO_CU=N thêm N bộ công khai, mỗi bộ 20 từ, em 0 đã hoàn tất bậc 5 hết. Đây là
// thứ dồn lại theo năm tháng: PG soạn thêm bộ, lớp học xong rồi để đó. Câu hỏi
// cần trả lời bằng số: thêm 1.000 bộ như thế thì trang của em nặng thêm bao nhiêu?
const BO_CU = +(process.env.BO_CU || 0);
if (BO_CU) {
  const em0 = uuid("s", 0);
  for (let b = 0; b < BO_CU; b++) {
    const sid = uuid("k", b);
    DB.vocab_sets.push({ id: sid, title: "Bộ cũ " + b, group_id: uuid("g", 0),
                         is_published: true, sort_order: 1000 + b });
    DB.vocab_set_assignments.push({ id: uuid("j", b), set_id: sid, class_id: uuid("c", 0),
                                    student_id: null, deadline: null, deadline_done: false });
    for (let t = 0; t < 20; t++) {
      const n = b * 20 + t, wid = uuid("x", n);
      DB.vocab_words.push({ id: wid, term: "oldterm" + n, set_id: sid, created_at: iso(-400) });
      DB.word_senses.push({ id: uuid("m", n), word_id: wid,
        definition: "nghĩa tiếng Việt của từ cũ số " + n + " ở đây",
        example_sentence: "This is a fairly typical example sentence for old word number " + n + ".",
        part_of_speech: "noun", sort_order: 0, created_at: iso(-400) });
      DB.word_synonyms.push({ id: uuid("v", n), sense_id: uuid("m", n),
        synonym_text: "oldsyn" + n, sort_order: 0 });
      DB.questions.push({ id: uuid("p", n), word_id: wid, kind: "cloze_mc", is_active: true,
        content: { sentence: "oldterm" + n + " here.", answer: "oldterm" + n } });
      DB.srs_states.push({ id: uuid("z", n), student_id: em0, word_id: wid, stage: 5,
        correct_days: 9, lapses: 0, is_retired: false, self_retired: false,
        auto_qua_han: false, recover_stage: null, hoan_tat_bac_5: ngay(-200),
        next_review_date: ngay(999), last_result_date: ngay(-200) });
    }
  }
}

let LUOT = 0, LOI400 = 0, BYTE = 0;
const THEO_BANG = {}, THEO_URL = {}, THEO_BYTE = {};
const CAP = +(process.env.CAP || 1000);   // PostgREST "Max rows"

function makeQuery(table) {
  let rows = DB[table] || [];           // chỉ đọc: join() ở dưới đã chép từng dòng trả ra
  let urlLen = table.length + 8;        // đủ gần để canh trần
  let daRange = false;
  const q = {
    _cols: "*", _head: false, _single: 0, _nhan: table,
    select(c, o) { this._cols = c || "*"; urlLen += String(c || "*").length;
      this._nhan = table + " :: " + String(c || "*").slice(0, 60);
      if (o && o.head) this._head = true; return this; },
    eq(c, v) { urlLen += c.length + String(v).length + 6; rows = rows.filter(r => String(r[c]) === String(v)); return this; },
    neq(c, v) { urlLen += c.length + String(v).length + 7; rows = rows.filter(r => r[c] != null && String(r[c]) !== String(v)); return this; },
    gt(c, v) { urlLen += c.length + String(v).length + 6; rows = rows.filter(r => r[c] > v); return this; },
    gte(c, v) { urlLen += c.length + String(v).length + 7; rows = rows.filter(r => r[c] >= v); return this; },
    lt(c, v) { urlLen += c.length + String(v).length + 6; rows = rows.filter(r => r[c] < v); return this; },
    lte(c, v) { urlLen += c.length + String(v).length + 7; rows = rows.filter(r => r[c] <= v); return this; },
    in(c, a) { const ds = (a || []).map(String);
      urlLen += c.length + 8 + ds.reduce((s, x) => s + x.length + 1, 0);
      const s = new Set(ds); rows = rows.filter(r => s.has(String(r[c]))); return this; },
    not(c, op, v) { urlLen += c.length + 10; if (op === "is" && v === null) rows = rows.filter(r => r[c] != null); return this; },
    // ⚠️ PHẢI LỌC THẬT. Bản cũ nuốt .or() nên MỌI bộ của MỌI lớp đều trả về —
    // đo ra "em nhìn thấy 25 bộ" trong khi thực tế em chỉ được giao vài bộ. Sai
    // hình dạng thì con số đo được cũng vô nghĩa.
    or(s) {
      urlLen += String(s || "").length + 4;
      const dk = String(s || "").split(",").map(x => x.trim()).filter(Boolean).map(x => {
        const m = x.match(/^([\w.]+)\.(eq|neq|is)\.(.*)$/);
        return m ? { cot: m[1], op: m[2], gt: m[3] === "null" ? null : m[3] } : null;
      }).filter(Boolean);
      if (dk.length) rows = rows.filter(r => dk.some(d =>
        d.op === "eq" ? String(r[d.cot]) === String(d.gt)
        : d.op === "neq" ? (r[d.cot] != null && String(r[d.cot]) !== String(d.gt))
        : r[d.cot] == null));
      return this;
    },
    order(c) { urlLen += String(c || "").length + 12; return this; },
    limit(n) { rows = rows.slice(0, n); return this; },
    range(a, b) { daRange = true; const k = rows; rows = k.slice(a, b + 1);
      const p = this.then(x => x); rows = k; return p; },
    single() { this._single = 1; return this; }, maybeSingle() { this._single = 2; return this; },
    insert(v) { rows = Array.isArray(v) ? v : [v]; return this; },
    upsert(v) { rows = Array.isArray(v) ? v : [v]; return this; },
    update() { return this; }, delete() { return this; },
    then(res) {
      LUOT++;
      THEO_BANG[table] = (THEO_BANG[table] || 0) + 1;
      THEO_URL[this._nhan] = (THEO_URL[this._nhan] || 0) + 1;
      // ⚠️ TRẦN ĐỘ DÀI URL — đúng thứ kho giả trong bộ kiểm thử KHÔNG có.
      if (urlLen > TRAN_URL) {
        LOI400++;
        return Promise.resolve({ data: null, error: { message: "Bad Request", code: "PGRST000" } }).then(res);
      }
      const join = r => { const o = { ...r };
        if (table === "vocab_words") {
          if (this._cols.includes("questions(")) o.questions = DB.questions.filter(x => x.word_id === o.id);
          if (this._cols.includes("word_senses(")) o.word_senses =
            DB.word_senses.filter(x => x.word_id === o.id).map(se => ({ ...se,
              word_synonyms: DB.word_synonyms.filter(y => y.sense_id === se.id) }));
        }
        if (table === "vocab_set_assignments" && this._cols.includes("vocab_sets("))
          o.vocab_sets = DB.vocab_sets.find(x => x.id === o.set_id) || null;
        if (table === "vocab_sets" && this._cols.includes("vocab_set_groups("))
          o.vocab_set_groups = DB.vocab_set_groups[0];
        return o; };
      // Trần 1000 dòng của PostgREST — chỉ áp khi KHÔNG tự phân trang bằng range
      const cat = daRange ? rows : rows.slice(0, CAP);
      const out = cat.map(join);
      const val = this._head ? { data: null, count: rows.length, error: null }
        : this._single ? { data: out[0] || null, error: out.length || this._single === 2 ? null : { message: "no row" } }
        : { data: out, count: out.length, error: null };
      const b = Buffer.byteLength(JSON.stringify(val.data || []), "utf8");
      BYTE += b; THEO_BYTE[this._nhan] = (THEO_BYTE[this._nhan] || 0) + b;
      return Promise.resolve(val).then(res);
    }
  };
  return q;
}
let ARGS = null;
const HAM_V27 = require("./kho-v27.js").HAM;   // V27=1: kho đã chạy V27
const sbMock = {
  from: t => makeQuery(t),
  // ⚠️ ĐO CẢ DUNG LƯỢNG GÓI RPC TRẢ VỀ. Bản đầu chỉ đếm byte của sb.from(...), nên
  // đúng thứ đang tối ưu — gói JSON của hàm tóm tắt — thì VÔ HÌNH, và "trước/sau"
  // ra y hệt nhau dù gói đã nhỏ đi mấy chục lần. Bọc ở MỘT chỗ, ngoài cùng, để
  // không phải nhớ sửa từng lối return bên trong.
  rpc: async (ten, args) => {
    const kq = await sbMock._rpcThat(ten, args);
    const b = Buffer.byteLength(JSON.stringify(kq && kq.data != null ? kq.data : "") || "");
    BYTE += b; THEO_BYTE["rpc:" + ten] = (THEO_BYTE["rpc:" + ten] || 0) + b;
    return kq;
  },
  _rpcThat: async (ten, args) => {
    LUOT++; THEO_BANG["rpc:" + ten] = (THEO_BANG["rpc:" + ten] || 0) + 1;
    THEO_URL["rpc:" + ten] = (THEO_URL["rpc:" + ten] || 0) + 1;
    ARGS = args;
    const vn = t => new Date(new Date(t).getTime() + 7 * 3600e3).toISOString().slice(0, 10);
    if (ten === "phien_ban_ghi_luot") return { data: 21, error: null };
    if (globalThis.V27 && HAM_V27[ten]) return { data: HAM_V27[ten](DB, args), error: null };
    if (ten === "tom_tat_luot_theo_ngay") {
      const m = new Map();
      DB.question_attempts.filter(a => a.answered_at >= args.p_tu).forEach(a => {
        const k = a.student_id + "|" + vn(a.answered_at); let o = m.get(k);
        if (!o) m.set(k, o = { student_id: a.student_id, ngay: vn(a.answered_at), tong: 0, dung: 0 });
        o.tong++; if (a.result === "correct") o.dung++; });
      return { data: [...m.values()], error: null };
    }
    if (ten === "tom_tat_noi_dung_tu") {
      if (!globalThis.V22) return { data: null, error: { code: "PGRST202", message: "Could not find the function" } };
      const soCau = {}, nghiaCoCau = new Set();
      DB.questions.filter(q => q.is_active).forEach(q => {
        soCau[q.word_id] = (soCau[q.word_id] || 0) + 1;
        if (q.sense_id) nghiaCoCau.add(q.sense_id);
      });
      return { data: DB.vocab_words.map(w => ({ id: w.id, set_id: w.set_id, term: w.term,
        so_cau: soCau[w.id] || 0,
        nghia: DB.word_senses.filter(d => d.word_id === w.id).map(d => ({ id: d.id,
          definition: d.definition, part_of_speech: d.part_of_speech, co_cau: nghiaCoCau.has(d.id) })) })),
        error: null };
    }
    if (ten === "cau_dung_gan_day") {
      if (!globalThis.V23) return { data: null, error: { code: "PGRST202", message: "Could not find the function" } };
      const bat = new Map();
      DB.questions.forEach(q => { if (q.is_active) bat.set(String(q.id), String(q.word_id)); });
      const gom = new Map();
      DB.question_attempts.forEach(a => {
        if (a.result !== "correct" || !a.question_id) return;
        if (!(a.answered_at > args.p_tu)) return;
        if (bat.get(String(a.question_id)) !== String(a.word_id)) return;
        Object.entries(args.p_gop || {}).forEach(([k, ds]) => {
          if (!ds.includes(a.exercise_kind)) return;
          const key = a.student_id + "|" + a.word_id + "|" + k;
          if (!gom.has(key)) gom.set(key, new Set());
          gom.get(key).add(String(a.question_id));
        });
      });
      return { data: [...gom.entries()].map(([key, bo]) => {
        const [s0, w0, k0] = key.split("|");
        return { s: s0, w: w0, k: k0, n: bo.size };
      }), error: null };
    }
    if (ten === "tom_tat_tu_cua_em") {
      if (!globalThis.V23) return { data: null, error: { code: "PGRST202", message: "Could not find the function" } };
      const cuaEm = (DB.srs_states || []).filter(r => String(r.student_id) === String(args.p_student));
      // ⚠️ BẢN TRƯỚC (PR #90) gọi hàm một tham số và nhận CHI TIẾT cho MỌI từ em
      // từng có dòng srs. Đo "trước/sau" trên cùng một cỗ máy thì cỗ máy phải
      // phục vụ đúng cả hai chữ ký, nếu không con số "trước" bị bịa nhẹ đi.
      if (args.p_tu_fod === undefined) {
        const co = new Set(cuaEm.map(r => String(r.word_id)));
        const dem0 = new Map();
        (DB.vocab_words || []).forEach(w => dem0.set(w.set_id, (dem0.get(w.set_id) || 0) + 1));
        return { data: {
          dem: [...dem0.entries()].map(([set_id, so_tu]) => ({ set_id, so_tu })),
          cua_em: (DB.vocab_words || []).filter(w => co.has(String(w.id)))
            .map(w => ({ id: w.id, set_id: w.set_id, term: w.term }))
        }, error: null };
      }
      const boCuaTu = {}; (DB.vocab_words || []).forEach(w => boCuaTu[String(w.id)] = w.set_id);
      const moi = new Set((DB.question_attempts || [])
        .filter(a => String(a.student_id) === String(args.p_student)
                  && a.is_first_of_day && a.answered_at >= args.p_tu_fod)
        .map(a => String(a.word_id)));
      const dem = new Map();
      (DB.vocab_words || []).forEach(w => dem.set(w.set_id, (dem.get(w.set_id) || 0) + 1));
      const chiTiet = new Set(), gom = new Map();
      cuaEm.forEach(r => {
        const rt = !!r.is_retired, sr = !!r.self_retired, xong = !!r.hoan_tat_bac_5;
        const nghiHan = xong || (rt && !sr);
        if (!nghiHan || moi.has(String(r.word_id))) { chiTiet.add(String(r.word_id)); return; }
        const setId = boCuaTu[String(r.word_id)];
        if (setId === undefined) return;
        const k = [setId, r.stage || 0, rt, sr, xong, !!r.auto_qua_han].join("|");
        gom.set(k, (gom.get(k) || 0) + 1);
      });
      return { data: {
        dem: [...dem.entries()].map(([set_id, so_tu]) => ({ set_id, so_tu })),
        cua_em: (DB.vocab_words || []).filter(w => chiTiet.has(String(w.id)))
          .map(w => ({ id: w.id, set_id: w.set_id, term: w.term })),
        cu: [...gom.entries()].map(([k, n]) => {
          const [set_id, stage, rt, sr, xong, auto] = k.split("|");
          return { set_id, stage: +stage, rt: rt === "true", sr: sr === "true",
                   xong: xong === "true", auto: auto === "true", n };
        })
      }, error: null };
    }
    if (ten === "tom_tat_tong_quan") {   // V25: cùng luật tomTatTongQuanJs (kiem-thu-sql.js so từng ô với SQL)
      if (!globalThis.V25) return { data: null, error: { code: "PGRST202", message: "Could not find the function" } };
      if (!_e3) { const js = f => `<script>${fs.readFileSync(path.join(APP, "js", f), "utf8")}</script>`;
        _e3 = new JSDOM(`<body>${js("common.js")}${js("engine3.js")}`, { runScripts: "dangerously", beforeParse(w) {
          w.APP_CONFIG = { SUPABASE_URL: "https://x", SUPABASE_ANON_KEY: "x" }; w.supabase = { createClient: () => sbMock }; } }).window; }
      const dau = { flow: {}, visit: {} };
      DB.study_sessions.forEach(r => { if (dau[r.kind]) (dau[r.kind][r.student_id] = dau[r.kind][r.student_id] || new Set()).add(String(r.session_date).slice(0, 10)); });
      return { data: JSON.parse(JSON.stringify(_e3.tomTatTongQuanJs(DB.srs_states, dau))), error: null };
    }
    if (ten === "srs_tat_ca") return { data: DB.srs_states.map(r => ({ ...r })), error: null };
    if (ten === "fod_gan_day") {
      const g = new Map();
      DB.question_attempts.filter(a => a.is_first_of_day && a.answered_at >= args.p_tu)
        .sort((x, y) => String(y.answered_at).localeCompare(String(x.answered_at)))
        .forEach(a => { const k = a.student_id + "|" + a.word_id; let o = g.get(k);
          if (!o) g.set(k, o = { student_id: a.student_id, word_id: a.word_id, t: 0, d: 0 });
          if (o.t < args.p_so) { o.t++; if (a.result === "correct") o.d++; } });
      return { data: [...g.values()], error: null };
    }
    return { data: null, error: { code: "PGRST202", message: "Could not find the function" } };
  }
};

let _e3 = null;   // cửa sổ jsdom chỉ để mượn tomTatTongQuanJs cho mock V25
function loadPage(file, ai) {
  let html = fs.readFileSync(path.join(APP, file), "utf8");
  html = html.replace(/<script[^>]*src="https?:\/\/[^"]*"[^>]*><\/script>/g, "");
  html = html.replace(/<script[^>]*src="(js\/[^"]+)"[^>]*><\/script>/g, (_, p) => {
    const d = path.join(APP, p);
    return fs.existsSync(d) && p !== "js/supabase.js" ? `<script>${fs.readFileSync(d, "utf8")}</script>` : "<script></script>"; });   // thư viện thật đè sbMock
  html = html.replace(/<script>if\("serviceWorker"[\s\S]*?<\/script>/g, "");
  const errs = [];
  const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true,
    url: "https://test.local/" + file,
    beforeParse(win) {
      win.APP_CONFIG = { SUPABASE_URL: "https://x", SUPABASE_ANON_KEY: "x" };
      win.supabase = { createClient: () => sbMock };
      win.scrollTo = () => {}; win.HTMLElement.prototype.scrollIntoView = () => {};
      win.speechSynthesis = { speaking: false, pending: false, cancel() {}, speak() {}, getVoices: () => [] };
      win.SpeechSynthesisUtterance = function () {};
      win.localStorage.setItem("vocab_admin", "1");
      win.localStorage.setItem("vocab_student", JSON.stringify(
        { id: uuid("s", ai || 0), display_name: "HS 0", class_id: uuid("c", 0) }));
      win.addEventListener("error", e => errs.push("err: " + (e.error?.message || e.message)));
      win.addEventListener("unhandledrejection", e => errs.push("rej: " + (e.reason?.message || e.reason)));
      win.console.error = (...a) => errs.push("console.error: " + a.join(" ").slice(0, 200));
    } });
  dom.window.SOI_BO = process.env.SOI_BO ? 1 : 0;
  dom.window.console.log = (...a) => console.log(String(a.join(" ")).slice(0,200));
  return { win: dom.window, errs };
}
const wait = ms => new Promise(r => setTimeout(r, ms));

module.exports = { DB, sbMock, uuid };
if (require.main === module) (async () => {
  globalThis.V21 = process.env.V21 === "1";
  globalThis.V22 = process.env.V22 === "1";
  globalThis.V23 = process.env.V23 === "1";
  globalThis.V25 = process.env.V25 === "1";
  globalThis.V27 = process.env.V27 === "1";
  console.log(`\nQUY MÔ: ${HS} em · ${LOP} lớp · ${TU} từ · ${BO} bộ · ${SRS} dòng srs · ${ATT} lượt trả lời`);
  console.log(`TRẦN URL: ${TRAN_URL} ký tự (URL dài hơn → 400 Bad Request)\n`);
  const chiTiet = process.env.CHITIET === "1";

  // ⚠️ ĐẾM TỪ LÚC MỞ TRANG, KHÔNG ĐẾM TỪNG LỜI GỌI.
  // DevTools của PG đếm CẢ PHIÊN: 121 lượt cho một lần mở trang học sinh rồi bấm
  // sang Ôn tập. Đo từng lời gọi thì lượt nạp ngầm rơi ra ngoài cửa sổ đo và con
  // số đẹp lên một cách giả tạo.
  LUOT = 0; LOI400 = 0; BYTE = 0;
  for (const k in THEO_URL) delete THEO_URL[k];
  for (const k in THEO_BYTE) delete THEO_BYTE[k];
  const t0 = Date.now();
  const S = loadPage("hoc-sinh.html", 0);
  for (let i = 0; i < 60; i++) await wait(50);        // trang tự vẽ + nạp ngầm
  const sauMo = LUOT, byteMo = BYTE, tMo = ((Date.now() - t0) / 1000).toFixed(2);
  const mbA = n => (n / 1048576).toFixed(2) + " MB";
  console.log("--- TRANG HỌC SINH (đếm CẢ PHIÊN, như DevTools) ---");
  console.log(`  Mở trang tới lúc đứng yên   ${String(sauMo).padStart(4)} lượt · ${mbA(byteMo)} · ${tMo}s`);
  await S.win.eval(`showReviewHub()`).catch(e => console.log("   (lỗi: " + (e && e.message) + ")"));
  for (let i = 0; i < 20; i++) await wait(50);
  const mb = n => (n / 1048576).toFixed(2) + " MB";
  console.log(`  + bấm sang Ôn tập           ${String(LUOT).padStart(4)} lượt CỘNG DỒN · ${mb(BYTE)} · ${((Date.now() - t0) / 1000).toFixed(2)}s`);
  console.log("  --- dữ liệu tải về, nặng nhất trước ---");
  Object.entries(THEO_BYTE).sort((a, b) => b[1] - a[1]).slice(0, 30)
    .forEach(([k, v]) => console.log(`      ${mb(v).padStart(8)}  ${String(THEO_URL[k] || 0).padStart(2)}×  ${k}`));
  console.log("  --- SỐ LƯỢT ĐI MẠNG, nhiều nhất trước (đây mới là thứ xếp hàng) ---");
  Object.entries(THEO_URL).sort((a, b) => b[1] - a[1]).slice(0, 12)
    .forEach(([k, v]) => console.log(`      ${String(v).padStart(3)}×  ${k}`));
  if (S.errs.length) console.log("  lỗi JS:", S.errs.slice(0, 3).join(" ;; "));

  console.log("\n--- TRANG THẦY/CÔ (đếm CẢ PHIÊN) ---");
  LUOT = 0; LOI400 = 0;
  for (const k in THEO_URL) delete THEO_URL[k];
  const tA = Date.now();
  const A = loadPage("admin.html");
  for (let i = 0; i < 60; i++) await wait(50);
  console.log(`  Mở trang tới lúc đứng yên   ${String(LUOT).padStart(4)} lượt · ${((Date.now() - tA) / 1000).toFixed(2)}s`);
  if (process.env.CHITIET === "1")
    Object.entries(THEO_URL).sort((a, b) => b[1] - a[1]).slice(0, 10)
      .forEach(([k, v]) => console.log(`        ${String(v).padStart(3)}× ${k}`));
  const mb2 = n => (n / 1048576).toFixed(2) + " MB";
  const doA = async (ten, js) => {
    try { await A.win.eval(`bustQueryCache()`); } catch {}
    LUOT = 0; LOI400 = 0;
    for (const k in THEO_BANG) delete THEO_BANG[k];
    for (const k in THEO_URL) delete THEO_URL[k];
    for (const k in THEO_BYTE) delete THEO_BYTE[k];
    const t0 = Date.now();
    await Promise.race([A.win.eval(js).catch(e => console.log("   (lỗi: " + (e && e.message) + ")")), wait(120000)]);
    const tong = Object.values(THEO_BYTE).reduce((a, b) => a + b, 0);
    console.log(`  ${ten.padEnd(26)} ${String(LUOT).padStart(4)} lượt · ${mb2(tong)} · ${LOI400} lỗi 400 · ${((Date.now() - t0) / 1000).toFixed(2)}s`);
    if (chiTiet) Object.entries(THEO_BYTE).sort((a, b) => b[1] - a[1]).slice(0, 12)
      .forEach(([k, v]) => console.log(`      ${mb2(v).padStart(9)}  ${String(THEO_URL[k] || 0).padStart(2)}×  ${k}`));
  };
  await doA("Tổng quan", `loadOverview()`);
  await doA("Chuông nhịp 1", `loadNotifications()`);
  await doA("Tiến độ", `loadProgress(true)`);
  // ⚠️ CẢNH THẬT, KHÔNG PHẢI TỪNG MÀN RIÊNG LẺ. Ảnh chụp của PG 03/09/2026 cho
  // thấy 199 lượt cho MỘT lần mở trang — mà đo từng màn hình riêng thì mỗi màn
  // chỉ vài lượt. Khác nhau ở chỗ: PG mở chuông (nhịp hai, quét sâu) rồi bấm
  // duyệt/đánh dấu, mỗi lượt ghi lại gọi lamMoiChuong() → quét sâu LẦN NỮA.
  await doA("Chuông nhịp 2 (quét sâu)", `loadNotifications(true)`);
  // ⚠️ CẢNH THẬT NHẤT: PG mở trang (Tổng quan chạy) rồi MỚI mở chuông — KHÔNG xoá
  // đệm ở giữa. doA phía trên cố ý xoá sạch đệm trước mỗi bước để đo từng màn
  // hình riêng lẻ; đo như thế thì mọi thứ dùng chung đều bị tính hai lần.
  {
    try { await A.win.eval(`bustQueryCache()`); } catch {}
    LUOT = 0; BYTE = 0;
    for (const k in THEO_BYTE) delete THEO_BYTE[k];
    const t0 = Date.now();
    try { await A.win.eval(`loadOverview()`); } catch {}
    for (let i = 0; i < 20; i++) await wait(50);
    const sauTQ = LUOT, byteTQ = BYTE;
    try { await A.win.eval(`loadNotifications(true)`); } catch {}
    console.log(`  [thật] Tổng quan rồi mở chuông  ${String(sauTQ).padStart(4)} + ${String(LUOT - sauTQ).padStart(3)} = ${String(LUOT).padStart(4)} lượt · `
      + `${mb2(byteTQ)} + ${mb2(BYTE - byteTQ)} = ${mb2(BYTE)} · ${((Date.now() - t0) / 1000).toFixed(2)}s`);
    if (chiTiet) Object.entries(THEO_BYTE).sort((a, b) => b[1] - a[1]).slice(0, 10)
      .forEach(([k, v]) => console.log(`      ${mb2(v).padStart(9)}  ${String(THEO_URL[k] || 0).padStart(2)}×  ${k}`));
  }
  {
    LUOT = 0;
    const t0 = Date.now();
    try { await A.win.eval(`bustQueryCache("srs_states"); lamMoiChuong()`); } catch {}
    for (let i = 0; i < 40; i++) await wait(50);
    console.log(`  ${"+ một lượt ghi rồi làm mới chuông".padEnd(26)} ${String(LUOT).padStart(4)} lượt · ${((Date.now() - t0) / 1000).toFixed(2)}s`);
  }

  // ---- ĐÚNG CÚ BẤM PG LÀM: "Bỏ qua 1 tuần" cho 1418 từ ----
  console.log("\n--- CÚ BẤM 'BỎ QUA 1 TUẦN' (1418 từ) ---");
  LUOT = 0; LOI400 = 0;
  const r = await A.win.eval(`(async function(){
    const ids = ${JSON.stringify(DB.srs_states.slice(0, 1418).map(r => r.id))};
    const a = await sb.from("srs_states").update({ next_review_date: addDaysStr(7) }).in("id", ids);
    const b = await ghiTheoLo(ids, lo => sb.from("srs_states").update({ next_review_date: addDaysStr(7) }).in("id", lo));
    return "CÁCH CŨ (nhồi 1 URL): " + (a.error ? "LOI: " + a.error.message : "OK")
         + "  |  CÁCH MỚI (chia lô): " + (b.error ? "LOI: " + b.error.message : "OK");
  })()`);
  console.log(`  1 lệnh ghi thẳng 1418 mã  →  ${r}   (${LOI400} lỗi 400)`);
  process.exit(0);
})();
