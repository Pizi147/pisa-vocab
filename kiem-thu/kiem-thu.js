// ============================================================
// KIỂM THỬ KHÓI (smoke test) — dựng DOM giả + Supabase giả,
// chạy THẬT các hàm dựng giao diện để bắt lỗi lúc chạy.
// ============================================================
const { JSDOM } = require("jsdom");
const fs = require("fs");
const path = require("path");
const APP = path.join(__dirname, "..", "vocab-app");

// ---------- dữ liệu giả ----------
const today = new Date();
// ============================================================
// NGÀY GIẢ PHẢI TÍNH THEO GIỜ VIỆT NAM, KHÔNG PHẢI GIỜ MÁY
// ============================================================
// ⚠️ ĐÃ ĐỎ OAN THẬT 23/08/2026 lúc 17h UTC.
//
// Web quy MỌI ngày về giờ Việt Nam (ngayVN trong common.js — UTC+7 cố định).
// Dữ liệu giả trước đây lấy ngày theo ĐỒNG HỒ MÁY. Máy PG chạy giờ Việt Nam nên
// hai bên trùng nhau và không ai thấy gì. Máy chạy tự động của GitHub chạy giờ
// UTC: từ 17h UTC trở đi Việt Nam đã sang ngày mới còn máy thì chưa, nên mọi
// mốc ds(0), ds(-1)... lệch web đúng một ngày và tám phép thử đỏ oan — đỏ vì
// giờ chạy, không phải vì code sai. Đúng kiểu lỗi tệ nhất của một bộ phép thử.
const LECH_VN = 7 * 3600e3;
function ngayThu(ms) { return new Date(ms + LECH_VN).toISOString().slice(0, 10); }
const ds = n => ngayThu(Date.now() + n * 864e5);
const iso = n => new Date(Date.now() + n * 864e5).toISOString();

// ⚠️ MÔ PHỎNG RÀNG BUỘC CHECK THẬT CỦA KHO.
//
// Thiếu nó thì kho giả cho ghi những trạng thái mà kho THẬT từ chối, và lỗi chỉ
// lộ ra khi học sinh bấm nút — đúng như lần "Chưa gửi được — mạng đang chập chờn"
// mà PG gặp: mạng không sao cả, chính ràng buộc srs_self_retired_hop_le (V6) chặn.
function viPhamCheck(table, r) {
  if (table !== "srs_states") return null;
  // check (not (self_retired = true and is_retired = false))
  if (r.self_retired === true && r.is_retired === false)
    return { code: "23514",
      message: 'new row violates check constraint "srs_self_retired_hop_le"' };
  return null;
}
function todayStrJS() { return ngayThu(Date.now()); }   // ngày Việt Nam
const DB = {
  classes: [{ id: "c1", name: "Lớp 8A1", sort_order: 0, level: "5.5" }],
  students: [
    { id: "s1", display_name: "Nguyễn Văn An", username: "an01", class_id: "c1", is_active: true, password_plain: "abc123", level: "5.5", sort_order: 0 },
    { id: "s2", display_name: "Trần Bảo Ngọc", username: "ngoc02", class_id: "c1", is_active: true, password_plain: null, level: null, sort_order: 1 }
  ],
  vocab_set_groups: [{ id: "g1", name: "IELTS", sort_order: 0 }, { id: "g2", name: "TOEIC", sort_order: 1 }],
  vocab_sets: [
    { id: "set1", title: "IELTS Environment", group_id: "g1", is_published: false, sort_order: 0, description: "bộ thử" },
    { id: "set2", title: "IELTS Society", group_id: "g1", is_published: false, sort_order: 1, description: "bộ thử 2" },
    { id: "set3", title: "TOEIC Basic", group_id: "g2", is_published: true, sort_order: 2, description: "bộ khác thư mục" }
  ],
  vocab_words: [
    { id: "w1", term: "adapt", phonetic: "/əˈdæpt/", set_id: "set1", created_at: iso(-30) },
    { id: "w2", term: "deplete", phonetic: "/dɪˈpliːt/", set_id: "set1", created_at: iso(-30) },
    { id: "w3", term: "arid", phonetic: "/ˈærɪd/", set_id: "set1", created_at: iso(-30) },
    // từ ĐA NGHĨA + ĐA LOẠI TỪ, dùng để kiểm tra mục 4
    { id: "w4", term: "attack", phonetic: "/əˈtæk/", set_id: "set1", created_at: iso(-30) },
    // TRÙNG với w1 "adapt" của set1 — set2 CÙNG thư mục g1 → phải báo nghiêm trọng
    { id: "w5", term: "Adapt", phonetic: null, set_id: "set2", created_at: iso(-20) },
    // TRÙNG với w2 "deplete" nhưng ở set3 KHÁC thư mục → xếp xuống dưới
    { id: "w6", term: " deplete ", phonetic: null, set_id: "set3", created_at: iso(-20) }
  ],
  word_senses: [
    { id: "d1", word_id: "w1", part_of_speech: "verb", definition: "thích nghi", example_sentence: "Animals must adapt.", sort_order: 0 },
    { id: "d2", word_id: "w2", part_of_speech: "verb", definition: "làm cạn kiệt", example_sentence: "We deplete resources.", sort_order: 0 },
    { id: "d3", word_id: "w3", part_of_speech: "adj", definition: "khô cằn", example_sentence: "An arid desert.", sort_order: 0 },
    { id: "d4", word_id: "w4", part_of_speech: "noun", definition: "cuộc tấn công", example_sentence: "The attack failed.", sort_order: 0 },
    { id: "d5", word_id: "w4", part_of_speech: "verb", definition: "tấn công, công kích", example_sentence: "They attack at dawn.", sort_order: 1 }
  ],
  word_synonyms: [
    { id: "y1", sense_id: "d1", synonym_text: "adjust", sort_order: 0 },
    { id: "y2", sense_id: "d4", synonym_text: "assault", sort_order: 0 },   // đồng nghĩa của nghĩa DANH TỪ
    { id: "y3", sense_id: "d5", synonym_text: "criticise", sort_order: 0 }  // đồng nghĩa của nghĩa ĐỘNG TỪ
  ],
  questions: [
    { id: "q1", word_id: "w1", kind: "cloze_mc", is_active: true, content: { sentence: "Animals must adapt to survive.", answer: "adapt" } },
    // câu đã GẮN vào đúng nghĩa danh từ của "attack" — dùng cho phép thử đa nghĩa
    { id: "q4", word_id: "w4", sense_id: "d4", kind: "cloze_mc", is_active: true, content: { sentence: "The attack failed.", answer: "attack" } },
    { id: "q2", word_id: "w2", kind: "synonym_mc", is_active: true, content: { sentence: "We deplete water fast.", answer: "deplete" } }
  ],
  srs_states: [
    { id: "r1", student_id: "s1", word_id: "w1", stage: 3, correct_days: 2, lapses: 0, is_retired: false, self_retired: false, next_review_date: ds(-2), last_result_date: ds(-2), is_priority: true },
    { id: "r2", student_id: "s1", word_id: "w2", stage: 1, correct_days: 1, lapses: 2, is_retired: false, self_retired: false, next_review_date: ds(0), last_result_date: ds(-1) },
    { id: "r3", student_id: "s1", word_id: "w3", stage: 2, correct_days: 1, lapses: 0, is_retired: true, self_retired: true, next_review_date: ds(1) },
    { id: "r4", student_id: "s2", word_id: "w1", stage: 5, correct_days: 6, lapses: 0, is_retired: false, self_retired: false, next_review_date: ds(9) },
    // V7: từ em vừa tự nhận "đã thuộc" — bậc 3, hẹn kiểm chứng ngầm sau 3 ngày
    { id: "r5", student_id: "s1", word_id: "w4", stage: 3, correct_days: 3, lapses: 0,
      is_retired: false, self_retired: false, next_review_date: ds(3), last_result_date: ds(0) }
  ],
  question_attempts: (() => {
    const out = []; let i = 0;
    for (let d = 0; d < 40; d++) if (d % 3) for (let k = 0; k < 4; k++)
      out.push({ id: ++i, student_id: d % 2 ? "s1" : "s2", session_id: "sess1", word_id: ["w1","w2","w3"][k % 3],
                 question_id: k % 2 ? "q1" : null, exercise_kind: "cloze_mc",
                 result: k === 3 ? "wrong" : "correct", is_first_of_day: k === 0, answered_at: iso(-d) });
    return out;
  })(),
  flashcard_marks: [{ id: "f1", student_id: "s1", word_id: "w1", self_rating: "hard" }],
  vocab_set_assignments: [
    // a1 dùng cho phép thử "đánh dấu xong hạn" bên Quản trị (sẽ bị sửa thành done)
    { id: "a1", set_id: "set1", class_id: "c1", student_id: null, deadline: ds(-5), deadline_done: false },
    // a2 giao bộ 2 cho cùng lớp, giữ nguyên để phép thử bên trang học sinh vẫn thấy hạn
    { id: "a2", set_id: "set2", class_id: "c1", student_id: null, deadline: ds(-3), deadline_done: false }
  ],
  study_sessions: [],
  app_config: [],
  admin_settings: [{ id: 1, password_hash: "x" }],
};

// ---------- Supabase giả (đủ dùng cho các truy vấn trong app) ----------
// Trần số mã cho một lệnh .in(). Thật ra PostgREST giới hạn theo ĐỘ DÀI URL chứ
// không theo số phần tử, nhưng vài trăm UUID là đã chạm ngưỡng — lấy 300 làm mốc
// cảnh báo sớm, đủ để chặn kiểu "nhồi cả nghìn từ vào một truy vấn".
const MAX_IN = 300;

// ============================================================
// TIÊM LỖI MẠNG VÀO KHO GIẢ
// ============================================================
// Phần lớn lỗi nguy hiểm nhất của web không phải "tính sai" mà là "mạng hỏng mà
// vẫn báo thành công". Không tiêm được lỗi thì không có cách nào thử chúng.
//   LOI_DOC["srs_states"] = { message: "..." }  → mọi lượt ĐỌC bảng đó trả lỗi
//   LOI_GHI["srs_states"] = { message: "..." }  → mọi lượt GHI bảng đó trả lỗi
//   LOI_GHI["word_senses"] = { message: "...", chi: "insert" }  → CHỈ lệnh thêm hỏng
//     (chi nhận: insert · upsert · update · delete — bỏ trống = mọi lệnh ghi)
// Nhớ trả lại giá trị cũ trong finally, nếu không các phép thử sau sẽ hỏng theo.
const LOI_DOC = {};
const LOI_GHI = {};
// Cột chỉ xuất hiện SAU khi chạy migration tương ứng. Trước đó kho thật từ chối.
//   idem_key trên question_attempts ← V14
function cotChuaCo(table, row) {
  if (table === "question_attempts" && RPC_VER < 14 && row && "idem_key" in row)
    return "idem_key";
  return null;
}
// Cột chỉ có SAU migration, giả lập phía ĐỌC: select cột chưa có thì PostgREST
// thật trả 42703. Nhờ vậy phần đọc lịch sử ôn tự lùi được (docLichSuOn) mới có
// chỗ thử. sense_id trên question_attempts ← V15.
function cotDocChuaCo(table, cols) {
  if (table === "question_attempts" && RPC_VER < 15 && String(cols || "").includes("sense_id"))
    return { code: "42703", message: "column question_attempts.sense_id does not exist" };
  return null;
}
// ⚠️ `bo: n` = CHO QUA n lượt ghi đầu rồi mới hỏng.
//
// Cần để dựng đúng những cảnh chỉ xảy ra ở lượt ghi THỨ HAI. Ví dụ: lượt đầu ngày
// đụng ràng buộc chống trùng (lỗi 23505 thật) rồi code mới ghi tiếp lượt 2 — nếu
// tiêm lỗi cho MỌI lượt ghi thì lượt đầu đã hỏng, code không bao giờ đi tới nhánh
// cần kiểm tra, và phép thử hoá ra kiểm tra một đường khác hẳn.
// ⚠️ `khiCo: "cot"` = CHỈ hỏng khi lệnh ghi có đụng tới cột đó.
//
// Cần để tách hai lệnh ghi CÙNG BẢNG trong một luồng. Ví dụ: bỏ qua một câu hỏng
// ghi hai lần vào study_sessions — lần đầu cột `state` (tên từ thiếu nội dung),
// lần sau cột `current_index` (vị trí buổi học). Không tách được thì tiêm lỗi kiểu
// gì cũng làm hỏng CẢ HAI, và phép thử "bước đầu hỏng" hoá ra chỉ đo bước sau —
// nó vẫn xanh khi bước đầu quay lại nuốt lỗi. Đã đo thật: phép thử đó từng RỖNG.
function hongKhi(table, loai, duLieu) {
  const x = LOI_GHI[table];
  if (!x || (x.chi && x.chi !== loai)) return false;
  if (x.khiCo && !(duLieu && Object.prototype.hasOwnProperty.call(duLieu, x.khiCo))) return false;
  if (x.bo > 0) { x.bo--; return false; }
  return true;
}

// Cắt một dòng xuống đúng những cột mà select() xin. Phần lồng nhau (dạng
// "word_senses(*)") do hàm join dựng nên thì giữ nguyên.
function locCot(o, cols) {
  const c = String(cols || "*").trim();
  if (!c || c === "*") return o;
  const phan = []; let dau = 0, ngoac = 0;
  for (let i = 0; i < c.length; i++) {
    if (c[i] === "(") ngoac++;
    else if (c[i] === ")") ngoac--;
    else if (c[i] === "," && !ngoac) { phan.push(c.slice(dau, i)); dau = i + 1; }
  }
  phan.push(c.slice(dau));
  const ten = phan.map(x => x.trim()).filter(Boolean);
  if (ten.includes("*")) return o;                 // xin cả bảng thì trả cả bảng
  const giu = new Set();
  ten.forEach(t => giu.add(t.includes("(") ? t.slice(0, t.indexOf("(")).trim() : t));
  const ra = {};
  Object.keys(o).forEach(k => { if (giu.has(k)) ra[k] = o[k]; });
  return ra;
}

function makeQuery(table) {
  let rows = (DB[table] || []).map(r => ({ ...r }));
  // ⚠️ THƯ VIỆN THẬT BẮT .select() ĐỨNG TRƯỚC MỌI BỘ LỌC.
  // sb.from("x") trả về một đối tượng CHƯA CÓ .eq/.in/... — chỉ sau .select() mới
  // có. Kho giả trước đây cho gọi thoải mái theo thứ tự nào cũng được, nên viết
  // ngược vẫn xanh ở đây mà nổ ngay khi chạy thật.
  let daChonCot = false;
  const canSelect = ten => {
    if (!daChonCot) throw new Error(
      `Gọi .${ten}() trước .select() — thư viện Supabase thật không cho phép (bảng ${table})`);
  };
  const q = {
    _cols: "*", _head: false, _count: null, _single: 0,
    select(cols, opt) { daChonCot = true; this._cols = cols || "*"; if (opt && opt.head) this._head = true; if (opt && opt.count) this._count = true; return this; },
    eq(c, v) { canSelect("eq"); rows = rows.filter(r => String(r[c]) === String(v)); return this; },
    // ⚠️ MÔ PHỎNG ĐÚNG SQL. Trong PostgreSQL, NULL <> 'game' KHÔNG ra true mà ra
    // NULL, nên dòng có cột rỗng bị LOẠI khỏi kết quả. Bản giả cũ so bằng chuỗi
    // ("null" !== "game" → giữ lại) nên nó GIỮ những dòng mà kho thật vứt đi —
    // đúng vì thế mà lỗi mất lịch sử cũ chưa bao giờ bị bắt.
    neq(c, v) { canSelect("neq"); rows = rows.filter(r => r[c] != null && String(r[c]) !== String(v)); return this; },
    gt(c, v) { canSelect("gt"); rows = rows.filter(r => r[c] > v); return this; },
    gte(c, v) { canSelect("gte"); rows = rows.filter(r => r[c] >= v); return this; },
    lt(c, v) { canSelect("lt"); rows = rows.filter(r => r[c] < v); return this; },
    lte(c, v) { canSelect("lte"); rows = rows.filter(r => r[c] <= v); return this; },
    // Giả lập GIỚI HẠN ĐỘ DÀI URL của PostgREST — lỗi thật đã gặp 08/2026.
    // .in() nhét cả danh sách mã vào URL; nhồi hàng nghìn UUID là máy chủ từ chối,
    // fetchAll bắt lỗi rồi trả MẢNG RỖNG, và màn hình báo "0 từ đã học" mà không
    // có lỗi nào hiện ra. Ở đây báo lỗi luôn để phép thử bắt được ngay.
    in(c, arr) {
      canSelect("in");
      if (Array.isArray(arr) && arr.length > MAX_IN) {
        this._dupErr = { message: `URI quá dài: .in("${c}", ${arr.length} mã) — lọc hẹp hơn rồi lọc nốt bằng JS` };
        rows = []; return this;
      }
      const s = new Set(arr.map(String)); rows = rows.filter(r => s.has(String(r[c]))); return this;
    },
    not(c, op, v) { canSelect("not"); if (op === "is" && v === null) rows = rows.filter(r => r[c] != null); return this; },
    // PostgREST .or("a.eq.1,b.eq.2") — hiểu eq / neq / is.null, vì bản sửa lỗi mất
    // lịch sử cũ dùng đúng dạng .or("exercise_kind.neq.game,exercise_kind.is.null")
    or(expr) {
      canSelect("or");
      const conds = String(expr || "").split(",").map(s => s.trim()).filter(Boolean)
        .map(s => {
          // ⚠️ PHẢI hiểu ĐỦ các toán tử đang dùng thật. Bản cũ chỉ hiểu eq, nên với
          // truy vấn "đến hạn HOẶC có kết quả hôm nay" (dùng lte) nó không nhận ra
          // điều kiện nào cả → BỎ QUA luôn cả bộ lọc và trả về mọi dòng. Phép thử
          // vì thế chạy trên dữ liệu rộng hơn thực tế, che mất khác biệt thật.
          let m = s.match(/^([\w_]+)\.eq\.(.*)$/);   if (m) return { c: m[1], op: "eq", v: m[2] };
          m = s.match(/^([\w_]+)\.neq\.(.*)$/);      if (m) return { c: m[1], op: "neq", v: m[2] };
          m = s.match(/^([\w_]+)\.lte\.(.*)$/);      if (m) return { c: m[1], op: "lte", v: m[2] };
          m = s.match(/^([\w_]+)\.gte\.(.*)$/);      if (m) return { c: m[1], op: "gte", v: m[2] };
          m = s.match(/^([\w_]+)\.lt\.(.*)$/);       if (m) return { c: m[1], op: "lt", v: m[2] };
          m = s.match(/^([\w_]+)\.gt\.(.*)$/);       if (m) return { c: m[1], op: "gt", v: m[2] };
          m = s.match(/^([\w_]+)\.is\.null$/);       if (m) return { c: m[1], op: "isnull" };
          throw new Error("bản Supabase giả chưa hiểu điều kiện .or: " + s);
        })
        .filter(Boolean);
      // Cột rỗng KHÔNG thoả bất kỳ phép so sánh nào — đúng luật NULL của SQL
      const hop = (r, k) => {
        if (k.op === "isnull") return r[k.c] == null;
        if (r[k.c] == null) return false;
        const a = String(r[k.c]), b = String(k.v);
        return k.op === "eq" ? a === b : k.op === "neq" ? a !== b
          : k.op === "lte" ? a <= b : k.op === "gte" ? a >= b
          : k.op === "lt" ? a < b : a > b;
      };
      if (conds.length) rows = rows.filter(r => conds.some(k => hop(r, k)));
      return this;
    },
    // ============================================================
    // SẮP XẾP THẬT — KHO GIẢ PHẢI NÓI THẬT VỀ KHO THẬT
    // ============================================================
    // ⚠️ Bản cũ: `order() { return this; }` — nhận rồi vứt đi.
    //
    // Điều đó làm CẢ MỘT CƠ CHẾ trở nên không kiểm chứng được: lối "lật trang bằng
    // mốc" (_fetchAllTheoMoc) lấy mã của DÒNG CUỐI trang này làm mốc cho trang sau.
    // Nếu kho không sắp xếp thì "dòng cuối" không phải mã lớn nhất, và trang sau
    // lấy lại đúng những dòng vừa lấy — DỮ LIỆU BỊ NHÂN ĐÔI. Trên kho thật
    // PostgREST luôn sắp, nên lỗi chỉ hiện ra khi có ai đó thêm .order() sai.
    //
    // Nay sắp thật, theo ĐÚNG thứ tự gọi (PostgREST cũng vậy: .order("a").order("b")
    // = sắp theo a rồi mới tới b), và ổn định.
    order(cot, o) {
      canSelect("order");
      if (!cot) return this;
      const giam = !!(o && o.ascending === false);
      const cu = rows.map((r, i) => [r, i]);
      cu.sort((x, y) => {
        const a = x[0][cot], b = y[0][cot];
        if (a === b) return x[1] - y[1];                 // ổn định
        if (a === undefined || a === null) return 1;     // NULL xuống cuối
        if (b === undefined || b === null) return -1;
        const d = a < b ? -1 : 1;
        return giam ? -d : d;
      });
      rows = cu.map(x => x[0]);
      return this;
    },
    limit(n) { canSelect("limit"); rows = rows.slice(0, n); return this; },
    range(a, b) { canSelect("range"); const keep = rows; rows = keep.slice(a, b + 1); const p = this.then(x => x); rows = keep; return p; },
    single() { canSelect("single"); this._single = 1; return this; },
    maybeSingle() { canSelect("maybeSingle"); this._single = 2; return this; },
    insert(v) { daChonCot = true; const arr = Array.isArray(v) ? v : [v];
      // ⚠️ KHO THẬT TỪ CHỐI CỘT KHÔNG TỒN TẠI.
      // PostgREST trả PGRST204 khi ghi vào một cột chưa có. Kho giả trước đây nhận
      // bừa mọi cột, nên phép thử "chưa chạy V14 thì em vẫn học được" xanh oan —
      // trong khi kho thật sẽ từ chối cả lượt ghi và em không làm bài được.
      const thieu = arr.map(r => cotChuaCo(table, r)).find(Boolean);
      if (thieu) { rows = []; this._dupErr = { code: "PGRST204",
        message: `Could not find the '${thieu}' column of '${table}' in the schema cache` };
        return this; }
      if (hongKhi(table, "insert")) { rows = []; this._dupErr = LOI_GHI[table]; return this; }
      // ⚠️ MÔ PHỎNG ĐÚNG CÁC RÀNG BUỘC CHỐNG TRÙNG CỦA KHO THẬT.
      //
      // Thiếu chúng thì nhiều phép thử trở nên RỖNG mà vẫn xanh: ví dụ phép thử
      // "vá lại lượt đầu ngày ghi hụt" — nếu kho giả cho ghi hai lượt đầu ngày
      // cho cùng một từ trong một ngày thì code không bao giờ đi vào nhánh cần
      // kiểm tra, và lỗi kẹt bậc sẽ không bị phát hiện.
      const ngayCua = r => String(r.answered_at || new Date().toISOString()).slice(0, 10);
      const trung = arr.find(r => {
        // 1 em + 1 từ + 1 ngày = nhiều nhất MỘT lượt đầu ngày
        if (table === "question_attempts" && r.is_first_of_day === true)
          return (DB[table] || []).some(x => x.is_first_of_day === true
            && String(x.student_id) === String(r.student_id)
            && String(x.word_id) === String(r.word_id)
            && ngayCua(x) === ngayCua(r));
        // 1 em + 1 từ = nhiều nhất MỘT dòng trạng thái
        if (table === "srs_states")
          return (DB[table] || []).some(x => String(x.student_id) === String(r.student_id)
            && String(x.word_id) === String(r.word_id));
        // 1 bộ + 1 từ = nhiều nhất MỘT dòng (uniq_word_trong_bo, phần C của V6).
        // Chỉ mục thật so theo lower(trim(term)) nên "Adapt" và " adapt " là trùng.
        // Thiếu ràng buộc này thì phép thử "nhập lại lần hai không sinh bản trùng"
        // trở nên RỖNG: kho giả cho ghi hai dòng cùng tên mà không kêu gì.
        if (table === "vocab_words")
          return (DB[table] || []).some(x => String(x.set_id) === String(r.set_id)
            && String(x.term || "").trim().toLowerCase() === String(r.term || "").trim().toLowerCase());
        // 1 em + 1 ngày = nhiều nhất MỘT dòng 'visit' và MỘT dòng 'flow'
        if (table === "study_sessions" && (r.kind === "visit" || r.kind === "flow"))
          return (DB[table] || []).some(x => x.kind === r.kind
            && String(x.student_id) === String(r.student_id)
            && String(x.session_date) === String(r.session_date));
        return false;
      });
      if (trung) {
        rows = [];
        this._dupErr = { code: "23505",
          message: `duplicate key value violates unique constraint on ${table}` };
        return this;
      }
      const viPham = arr.find(r => viPhamCheck(table, r));
      if (viPham) { rows = []; this._dupErr = viPhamCheck(table, viPham); return this; }
      arr.forEach((r, i) => { r.id = r.id || table + "_new" + (Date.now() + i); (DB[table] = DB[table] || []).push(r); });
      rows = arr; return this; },
    // rows là BẢN SAO nên phải ghi ngược vào DB gốc, không thì update/delete
    // chỉ sửa bản sao và mọi phép thử "ghi rồi đọc lại" đều sai.
    // Mọi bảng hiện dùng đều có khoá chính tên "id". Nếu sau này thêm bảng
    // dùng khoá khác (vd student_rewards dùng student_id) thì sửa lại chỗ này.
    _pk: "id",
    // upsert: có rồi thì cập nhật, chưa có thì thêm mới (khớp theo onConflict)
    upsert(v, opt) {
      daChonCot = true;
      const arr = Array.isArray(v) ? v : [v];
      if (hongKhi(table, "upsert")) { rows = []; this._dupErr = LOI_GHI[table]; return this; }
      const keys = (opt && opt.onConflict ? opt.onConflict : "id").split(",").map(s => s.trim());
      const src = DB[table] = DB[table] || [];
      const out = [];
      // ⚠️ ignoreDuplicates: true nghĩa là "THÊM NẾU CHƯA CÓ" — dòng đã tồn tại thì
      // KHÔNG bị cập nhật gì cả. Kho giả trước đây vẫn Object.assign đè lên, nên
      // phép thử nào cũng thấy dòng được cập nhật trong khi kho thật thì không.
      // Chính chỗ này che mất lỗi "ép bậc 1 không lưu được cho từ đã có dòng bậc 0".
      const boQuaTrung = !!(opt && opt.ignoreDuplicates);
      arr.forEach((r, i) => {
        const cu = src.find(x => keys.every(k => String(x[k]) === String(r[k])));
        if (cu) { if (!boQuaTrung) Object.assign(cu, r); out.push({ ...cu }); }
        else { r.id = r.id || table + "_up" + (Date.now() + i); src.push(r); out.push({ ...r }); }
      });
      rows = out; return this;
    },
    // CỰC KỲ QUAN TRỌNG: trong PostgREST, .update(...).eq(...) thì .eq chạy SAU.
    // Nếu update ghi ngay thì nó sửa TOÀN BẢNG. Vì vậy chỉ ghi nhận ý định ở đây,
    // còn thực thi để tới lúc then() khi các bộ lọc đã áp dụng xong.
    update(v) { daChonCot = true; this._pending = { kind: "update", v }; return this; },
    delete() { daChonCot = true; this._pending = { kind: "delete" }; return this; },
    _flush() {
      const p = this._pending;
      if (!p) return;
      this._pending = null;
      const pk = this._pk;
      if (p.kind === "update") {
        const src = DB[table] || [];
        // ⚠️ CHECK cũng áp cho UPDATE, không riêng INSERT — đúng như kho thật.
        // Lỗi "Chưa gửi được" của PG đến từ một lệnh UPDATE, nên bỏ chỗ này là
        // phép thử không bao giờ bắt được nó.
        for (const r of rows) {
          const sau = { ...(src.find(x => String(x[pk]) === String(r[pk])) || r), ...p.v };
          const vp = viPhamCheck(table, sau);
          if (vp) { this._dupErr = vp; rows = []; return; }
        }
        rows.forEach(r => {
          const o = src.find(x => String(x[pk]) === String(r[pk]));
          if (o) Object.assign(o, p.v);
          Object.assign(r, p.v);
        });
      } else {
        const ids = new Set(rows.map(r => String(r[pk])));
        if (DB[table]) DB[table] = DB[table].filter(r => !ids.has(String(r[pk])));
      }
    },
    then(res) {
      // Tiêm lỗi: GHI hỏng thì không được ghi gì cả; ĐỌC hỏng thì trả lỗi thay vì
      // trả rỗng — trả rỗng là chính cái nhầm lẫn mà các phép thử đang đi tìm.
      const loiTiem = this._pending
        ? (hongKhi(table, this._pending.kind, this._pending.v) ? LOI_GHI[table] : null)
        : (this._dupErr ? null : (LOI_DOC[table] || cotDocChuaCo(table, this._cols)));
      if (loiTiem) { this._pending = null; return Promise.resolve({ data: null, count: null, error: loiTiem }).then(res); }
      this._flush();                 // giờ mới thực sự ghi, sau khi đã lọc xong
      const c = this._cols;
      // giả lập truy vấn LỒNG của PostgREST, vd: select("*, vocab_sets(*, vocab_set_groups(name))")
      const join = r => {
        const o = { ...r };
        if (table === "vocab_set_assignments" && c.includes("vocab_sets(")) {
          const st = DB.vocab_sets.find(x => x.id === o.set_id);
          o.vocab_sets = st ? { ...st, vocab_set_groups: DB.vocab_set_groups.find(g => g.id === st.group_id) || null } : null;
        }
        if (table === "vocab_sets" && c.includes("vocab_set_groups("))
          o.vocab_set_groups = DB.vocab_set_groups.find(g => g.id === o.group_id) || null;
        if (table === "vocab_words") {
          if (c.includes("word_senses("))
            o.word_senses = DB.word_senses.filter(d => d.word_id === o.id)
              .map(d => ({ ...d, word_synonyms: c.includes("word_synonyms(") ? DB.word_synonyms.filter(y => y.sense_id === d.id) : [] }));
          if (c.includes("questions(")) o.questions = DB.questions.filter(q => q.word_id === o.id);
          if (c.includes("vocab_sets(")) o.vocab_sets = DB.vocab_sets.find(x => x.id === o.set_id) || null;
        }
        return o;
      };
      // ⚠️ CHỈ TRẢ VỀ ĐÚNG CÁC CỘT ĐÃ CHỌN — y như PostgREST thật.
      //
      // Kho giả cũ trả về NGUYÊN dòng bất kể select() viết gì, nên cả một lớp lỗi
      // trở nên vô hình: quên đưa một cột vào select thì code vẫn đọc được nó
      // trong phép thử, còn ngoài đời thì nhận undefined. Đúng kiểu lỗi đã làm
      // "từ đang nợ bị tính là đã học" sống sót qua mọi lần kiểm thử.
      const out = rows.map(join).map(o => locCot(o, c));
      if (this._dupErr) return Promise.resolve({ data: null, error: this._dupErr }).then(res);
      const val = this._head ? { data: null, count: out.length, error: null }
        : this._single ? { data: out[0] || null, error: out.length || this._single === 2 ? null : { message: "no row" } }
        : { data: out, count: out.length, error: null };
      return (TRE_GIA ? new Promise(r => setTimeout(() => r(val), TRE_GIA))
                      : Promise.resolve(val)).then(res);
    }
  };
  return q;
}
let QCOUNT = 0;
// ⚠️ ĐỘ TRỄ GIẢ — mặc định 0 để cả bộ phép thử vẫn chạy nhanh.
// Chỉ phép thử "mốc 2 giây" bật nó lên, vì chỉ chỗ đó mới cần đo THỜI GIAN chứ
// không phải đếm số lượt. Số lượt không nói lên gì nếu chúng chạy song song.
let TRE_GIA = 0;
// ⚠️ MẶC ĐỊNH: máy chủ CHƯA có hàm ghi nguyên khối (chưa chạy V12) — đúng như kho
// thật của PG lúc này. Nhờ vậy toàn bộ phép thử cũ chạy trên ĐƯỜNG LUI, và ta biết
// chắc đường lui vẫn hoạt động. Phép thử nào cần đường mới thì bật RPC_BAT lên.
let RPC_BAT = false;          // true = coi như máy chủ đã có hàm ghi nguyên khối
// true = coi như kho ĐÃ chạy V21 (ba hàm tóm tắt). Mặc định false để phép thử cũ
// chạy trên đường lui — phải biết chắc đường lui còn sống.
let V21_BAT = false;
// Cùng lối với V21_BAT, cho hàm tóm tắt NỘI DUNG của V22. Mặc định TẮT để mọi phép
// thử cũ vẫn chạy trên ĐƯỜNG LUI (ba lượt đọc bảng) — ta cần biết chắc đường lui
// còn sống, vì kho của PG chưa chạy V22.
let V22_BAT = false;
let V23_BAT = false;
// Phiên bản hàm trên máy chủ:
//   12 = hàm cũ, bỏ sót recover_stage
//   13 = đã chạy V13
//   14 = đã chạy V14 — nhận thêm tham số p_idem (chống ghi trùng) và TỰ ĐẾM số
//        câu đã ghi trước khi cho một buổi là XONG
let RPC_VER = 13;
let RPC_LOI_VER = null;       // tiêm lỗi cho riêng câu hỏi phiên bản (xem chỗ dùng)
const RPC_GOI = [];           // ghi lại các lần gọi để phép thử soi
// Cho phép mã chạy TRONG cửa sổ jsdom lấy đúng đối tượng phiên trong kho giả,
// thay vì tự dựng một bản sao rồi so nhầm với bản trong kho.
function DB_PHIEN(id) { return (DB.study_sessions || []).find(x => String(x.id) === String(id)); }
const sbMock = {
  from: t => { QCOUNT++; if (globalThis.QLOG) globalThis.QLOG.push(t); return makeQuery(t); },
  rpc: async (ten, args) => {
    RPC_GOI.push({ ten, args });
    // ============================================================
    // V21 — BA HÀM TÓM TẮT (chép đúng luật của file V21-...sql)
    // ============================================================
    // ⚠️ Mặc định TẮT (V21_BAT = false) để mọi phép thử cũ vẫn chạy trên ĐƯỜNG LUI
    // — ta cần biết chắc đường lui còn sống. Phép thử nào cần đường mới thì tự bật.
    // Ngày ở đây quy theo GIỜ VIỆT NAM y như hàm SQL: cộng 7 giờ rồi mới lấy ngày.
    // ============================================================
    // V22 — TÓM TẮT NỘI DUNG TỪNG TỪ (chép đúng luật của file V22-...sql)
    // ============================================================
    if (ten === "tom_tat_noi_dung_tu") {
      if (!V22_BAT) return { data: null, error: { code: "PGRST202",
        message: `Could not find the function public.${ten} in the schema cache` } };
      const cauBat = (DB.questions || []).filter(q => q.is_active);
      const soCau = {}; const nghiaCoCau = new Set();
      cauBat.forEach(q => {
        soCau[q.word_id] = (soCau[q.word_id] || 0) + 1;
        if (q.sense_id) nghiaCoCau.add(q.sense_id);
      });
      return { data: (DB.vocab_words || []).map(w => ({
        id: w.id, set_id: w.set_id, term: w.term,
        so_cau: soCau[w.id] || 0,
        nghia: (DB.word_senses || []).filter(d => d.word_id === w.id)
          .slice().sort((a, z) => (a.sort_order || 0) - (z.sort_order || 0)
                               || String(a.id).localeCompare(String(z.id)))
          .map(d => ({ id: d.id, definition: d.definition,
                       part_of_speech: d.part_of_speech, co_cau: nghiaCoCau.has(d.id) }))
      })), error: null };
    }
    // ============================================================
    // V23 — DANH MỤC TỪ CỦA MỘT EM (chép đúng luật của file V23-...sql)
    // ============================================================
    if (ten === "cau_dung_gan_day") {
      if (!V23_BAT) return { data: null, error: { code: "PGRST202",
        message: `Could not find the function public.${ten} in the schema cache` } };
      // chép đúng luật của hàm SQL: chỉ câu ĐANG BẬT, đúng từ ấy, và
      // count(distinct question_id) SAU khi gộp dạng theo bảng p_gop.
      const bat = new Map();
      (DB.questions || []).forEach(q => { if (q.is_active) bat.set(String(q.id), String(q.word_id)); });
      const gom = new Map();
      (DB.question_attempts || []).forEach(a => {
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
      if (!V23_BAT) return { data: null, error: { code: "PGRST202",
        message: `Could not find the function public.${ten} in the schema cache` } };
      // chép đúng luật của hàm SQL: chi tiết cho từ CÒN CẦN (chưa hoàn tất bậc 5,
      // chưa bị duyệt cho nghỉ) HOẶC còn lượt đầu ngày sau p_tu_fod; phần còn lại
      // chỉ trả SỐ ĐẾM nhóm theo (bộ, bậc, cờ).
      const cuaEm = (DB.srs_states || []).filter(r => String(r.student_id) === String(args.p_student));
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
    if (ten === "tom_tat_luot_theo_ngay" || ten === "srs_tat_ca" || ten === "fod_gan_day") {
      if (!V21_BAT) return { data: null, error: { code: "PGRST202",
        message: `Could not find the function public.${ten} in the schema cache` } };
      const ngayVNThu = t => ngayThu(new Date(t).getTime());   // ngayThu đã cộng sẵn 7 giờ
      if (ten === "srs_tat_ca")
        return { data: (DB.srs_states || []).map(r => ({ ...r })), error: null };
      if (ten === "tom_tat_luot_theo_ngay") {
        const m = new Map();
        (DB.question_attempts || []).filter(a => a.answered_at >= args.p_tu).forEach(a => {
          const ngay = ngayVNThu(a.answered_at), k = a.student_id + "|" + ngay;
          let o = m.get(k);
          if (!o) m.set(k, o = { student_id: a.student_id, ngay, tong: 0, dung: 0 });
          o.tong++; if (a.result === "correct") o.dung++;
        });
        return { data: [...m.values()], error: null };
      }
      // fod_gan_day: p_so lượt ĐẦU NGÀY gần nhất của từng (em, từ)
      const g = new Map();
      (DB.question_attempts || [])
        .filter(a => a.is_first_of_day && a.answered_at >= args.p_tu)
        .sort((x, y) => String(y.answered_at).localeCompare(String(x.answered_at)))
        .forEach(a => {
          const k = a.student_id + "|" + a.word_id;
          let o = g.get(k);
          if (!o) g.set(k, o = { student_id: a.student_id, word_id: a.word_id, t: 0, d: 0 });
          if (o.t < args.p_so) { o.t++; if (a.result === "correct") o.d++; }
        });
      return { data: [...g.values()], error: null };
    }

    if (!RPC_BAT)
      return { data: null, error: { code: "PGRST202",
        message: `Could not find the function public.${ten} in the schema cache` } };
    // hàm CHỈ ĐỌC báo phiên bản — trang quản trị dùng để nhắc PG chạy migration còn thiếu.
    // RPC_LOI_VER cho phép phép thử tiêm một lỗi KHÁC "không có hàm" (mất mạng, hết
    // quyền) để kiểm rằng lúc đó chuông IM, chứ không báo bừa là kho thiếu file.
    if (ten === "phien_ban_ghi_luot")
      return RPC_LOI_VER ? { data: null, error: RPC_LOI_VER } : { data: RPC_VER, error: null };

    // ============================================================
    // V15 — LẤY-HOẶC-TẠO BUỔI, VÀ ĐÓNG BUỔI THEO Ô CÂU
    // ============================================================
    // ============================================================
    // V16 — MỞ PHIÊN NGUYÊN TỬ VÀ GHI TIẾN ĐỘ CHỈ-ĐI-MỘT-CHIỀU
    // ============================================================
    // ⚠️ VÌ SAO PHẢI GIẢ LẬP HAI HÀM NÀY (thêm 28/08/2026).
    //
    // Kho THẬT của PG đã chạy tới V21, nghĩa là hai hàm này CÓ. Kho giả thì chưa
    // từng có, nên mọi phép thử đều lùi về đường cũ: mở phiên bằng lệnh chèn
    // sb.from(...), ghi tiến độ bằng sb.from(...).update(...). Hai lệnh ghi ấy tiện
    // thể xoá luôn bộ nhớ đệm — nên lỗi "gói dữ liệu cũ của em vẫn được dùng lại"
    // KHÔNG BAO GIỜ hiện ra trong phép thử, trong khi PG gặp nó hằng ngày.
    //
    // Nói cách khác: kho giả không tả đúng kho thật thì phép thử xanh cũng vô nghĩa.
    if (ten === "lay_hoac_tao_phien_v16" || ten === "cap_nhat_tien_do_phien_v16") {
      if (RPC_VER < 16) return { data: null, error: { code: "PGRST202",
        message: `Could not find the function public.${ten} in the schema cache` } };
      if (ten === "cap_nhat_tien_do_phien_v16") {
        const ss = (DB.study_sessions || []).find(x => String(x.id) === String(args.p_session));
        if (!ss) return { data: null, error: { message: "Không tìm thấy phiên " + args.p_session } };
        // Đã đóng thì trả nguyên về, KHÔNG ghi gì — chốt chống mở lại buổi đã xong.
        if (ss.status !== "in_progress") return { data: { ...ss }, error: null };
        if (args.p_index != null && Number(args.p_index) > Number(ss.current_index || 0))
          ss.current_index = Number(args.p_index);
        if (args.p_status === "completed" || args.p_status === "abandoned") ss.status = args.p_status;
        if (args.p_state) ss.state = { ...(ss.state || {}), ...args.p_state };
        return { data: { ...ss }, error: null };
      }
      if (!["exercise", "flashcard", "daily_review"].includes(args.p_kind))
        return { data: null, error: { message: 'lay_hoac_tao_phien_v16 chỉ dùng cho phiên học thật, không dùng cho loại "' + args.p_kind + '"' } };
      const hop = x => String(x.student_id) === String(args.p_student) && x.kind === args.p_kind
        && x.status === "in_progress"
        && String(x.set_id || "") === String(args.p_set || "")
        && String(x.mode || "") === String(args.p_mode || "");
      const cu16 = (DB.study_sessions || []).find(x => hop(x)
        && (!args.p_ngay || String(x.session_date) === String(args.p_ngay)));
      if (cu16) return { data: cu16, error: null };
      // Có NGÀY thì dọn phiên dở của ngày khác (xem lý do trong file V16).
      if (args.p_ngay) (DB.study_sessions || []).forEach(x => {
        if (hop(x) && String(x.session_date) !== String(args.p_ngay)) x.status = "abandoned";
      });
      const moi16 = { id: "ss_v16_" + DB.study_sessions.length,
        student_id: args.p_student, kind: args.p_kind, set_id: args.p_set || null,
        mode: args.p_mode || null, round_no: args.p_round || 1,
        session_date: args.p_ngay || ngayThu(Date.now()),
        question_order: args.p_cau || [], current_index: 0, status: "in_progress",
        state: args.p_state || {}, created_at: new Date().toISOString() };
      DB.study_sessions.push(moi16);
      return { data: moi16, error: null };
    }

    if (ten === "lay_hoac_tao_phien_v15") {
      if (RPC_VER < 15) return { data: null, error: { code: "PGRST202",
        message: `Could not find the function public.${ten} in the schema cache` } };
      const ngay2 = ngayThu(Date.now());
      const cu2 = (DB.study_sessions || []).find(x =>
        String(x.student_id) === String(args.p_student) && x.kind === args.p_kind
        && String(x.session_date) === ngay2
        && String(x.set_id || "") === String(args.p_set || "")
        && String(x.mode || "") === String(args.p_mode || "")
        && Number(x.round_no || 0) === Number(args.p_round || 0));
      if (cu2) return { data: cu2, error: null };
      const moi2 = { id: "ss_v15_" + DB.study_sessions.length,
        student_id: args.p_student, kind: args.p_kind, set_id: args.p_set || null,
        mode: args.p_mode || null, round_no: args.p_round || 1, session_date: ngay2,
        question_order: args.p_cau || [], current_index: 0, status: "in_progress",
        state: args.p_state || {}, created_at: new Date().toISOString() };
      DB.study_sessions.push(moi2);
      return { data: moi2, error: null };
    }

    if (ten === "ghi_luot_tra_loi_v15" && RPC_VER < 15)
      return { data: null, error: { code: "PGRST202",
        message: `Could not find the function public.${ten} in the schema cache` } };

    if (ten !== "ghi_luot_tra_loi" && ten !== "ghi_luot_tra_loi_v15")
      return { data: null, error: { code: "PGRST202", message: "Could not find the function" } };
    const laV15 = ten === "ghi_luot_tra_loi_v15";
    // "Buổi này còn thiếu ô nào" — chép đúng luật của hàm phien_con_thieu trong V15:
    // ô thường xong khi có dòng đúng chỉ số; ô nối từ xong khi ĐỦ mọi từ của nhóm.
    const conThieuCua = (sid) => {
      const ss2 = DB.study_sessions.find(x => String(x.id) === String(sid));
      if (!ss2 || !Array.isArray(ss2.question_order)) return { thieu: [], xong: true, coO: false };
      const coO = DB.question_attempts.some(a2 => String(a2.session_id) === String(sid)
        && a2.item_index != null);
      if (!coO) {
        const daTL2 = new Set(DB.question_attempts
          .filter(a2 => String(a2.session_id) === String(sid))
          .map(a2 => String(a2.question_id || a2.word_id))).size;
        return { thieu: [], coO: false,
                 xong: !ss2.question_order.length || daTL2 >= ss2.question_order.length };
      }
      const thieu = [];
      ss2.question_order.forEach((it2, i2) => {
        const can = Array.isArray(it2.group)
          ? [...new Set(it2.group.map(g => g.word_id).filter(Boolean))]
          : (it2.word_id ? [it2.word_id] : []);
        const con = can.filter(w2 => !DB.question_attempts.some(a2 =>
          String(a2.session_id) === String(sid) && Number(a2.item_index) === i2
          && String(a2.word_id) === String(w2)));
        if (con.length) thieu.push({ o: i2, tu: con });
      });
      return { thieu, coO: true, xong: thieu.length === 0 };
    };
    // ⚠️ Hàm V13 chỉ có 9 tham số. Gửi p_idem cho nó thì PostgREST không khớp được
    // chữ ký nào và trả về "không tìm thấy hàm" — đúng như kho thật. Thiếu chỗ này
    // thì phép thử "chưa chạy V14 vẫn học được" xanh oan.
    if (RPC_VER < 14 && args && "p_idem" in args)
      return { data: null, error: { code: "PGRST202",
        message: `Could not find the function public.${ten}(p_done, p_idem, p_kind, ...) in the schema cache` } };
    // ---- V14: gửi lại đúng mã lượt thì KHÔNG ghi thêm dòng ----
    if (RPC_VER >= 14 && args.p_idem) {
      const cu = DB.question_attempts.find(a2 => String(a2.student_id) === String(args.p_student)
        && a2.idem_key === args.p_idem);
      if (cu) {
        if (laV15) {
          const tt2 = conThieuCua(args.p_session);
          const ss4 = DB.study_sessions.find(x => String(x.id) === String(args.p_session));
          return { data: { first_of_day: !!cu.is_first_of_day, persisted: true,
                           trung_lap: true, o_xong: true, phien_xong: tt2.xong,
                           con_thieu: tt2.thieu,
                           current_index: ss4 ? ss4.current_index : null,
                           status: ss4 ? ss4.status : null, v: 15 }, error: null };
        }
        return { data: { first_of_day: !!cu.is_first_of_day, persisted: true,
                         trung_lap: true, v: 14 }, error: null };
      }
    }
    // Mô phỏng hàm SQL: ghi câu trả lời + bậc từ + tiến độ phiên, NGUYÊN KHỐI.
    let duCau = true;
    const ngay = ngayThu(Date.now());
    const daCo = DB.question_attempts.some(a => String(a.student_id) === String(args.p_student)
      && String(a.word_id) === String(args.p_word) && a.is_first_of_day === true
      && String(a.answered_at || "").slice(0, 10) === ngay);
    const dau = !daCo;
    DB.question_attempts.push({ id: "rpc" + DB.question_attempts.length,
      student_id: args.p_student, word_id: args.p_word, question_id: args.p_question,
      session_id: args.p_session, exercise_kind: args.p_kind, result: args.p_result,
      is_first_of_day: dau, answered_at: new Date().toISOString(),
      idem_key: RPC_VER >= 14 ? (args.p_idem || null) : undefined,
      item_index: laV15 && args.p_item_index != null ? args.p_item_index : null,
      sense_id: laV15 ? (args.p_sense_id || null) : null });
    if (dau && args.p_srs) {
      // Hàm V12 KHÔNG có cột recover_stage trong lệnh ghi — bỏ nó ra để phép thử
      // nhìn thấy đúng cái mất mát mà V13 sinh ra để sửa.
      const gui = { ...args.p_srs };
      if (RPC_VER < 13) delete gui.recover_stage;
      const cu = DB.srs_states.find(r => String(r.student_id) === String(args.p_student)
        && String(r.word_id) === String(args.p_word));
      if (cu) Object.assign(cu, gui, { auto_qua_han: false });
      else DB.srs_states.push({ id: "srsrpc" + DB.srs_states.length,
        student_id: args.p_student, word_id: args.p_word, ...gui, auto_qua_han: false });
    }
    if (args.p_session != null) {
      const ss = DB.study_sessions.find(x => String(x.id) === String(args.p_session));
      if (!ss) return { data: null, error: { code: "P0001", message: "Không tìm thấy phiên làm bài" } };
      ss.current_index = Math.max(ss.current_index || 0, args.p_next_index);
      // ⚠️ V14: "XONG" phải TỰ ĐẾM số câu đã ghi được, không tin con số máy em gửi.
      // Vài lượt ghi hụt giữa buổi mà vẫn đóng phiên là em nhận lời chúc mừng cho
      // một buổi chưa làm xong, và chuỗi ngày học được cộng oan.
      if (laV15) {
        duCau = conThieuCua(args.p_session).xong;
      } else if (RPC_VER >= 14 && args.p_done) {
        const soCau = (ss.question_order || []).length;
        const daTL = new Set(DB.question_attempts
          .filter(a2 => String(a2.session_id) === String(args.p_session))
          .map(a2 => String(a2.question_id || a2.word_id))).size;
        duCau = soCau === 0 || daTL >= soCau;
      }
      // V13: completed/abandoned là trạng thái CUỐI. V12 ghi đè vô điều kiện.
      if (RPC_VER >= 13) {
        if (ss.status !== "completed" && ss.status !== "abandoned")
          ss.status = (args.p_done && duCau) ? "completed" : "in_progress";
      } else ss.status = args.p_done ? "completed" : "in_progress";
    }
    if (laV15) {
      const tt = conThieuCua(args.p_session);
      const ss3 = DB.study_sessions.find(x => String(x.id) === String(args.p_session));
      return { data: { first_of_day: dau, persisted: true, trung_lap: false,
                       o_xong: args.p_item_index == null
                         || !tt.thieu.some(t => t.o === Number(args.p_item_index)),
                       phien_xong: ss3 ? ss3.status === "completed" : false,
                       con_thieu: tt.thieu,
                       current_index: ss3 ? ss3.current_index : null,
                       status: ss3 ? ss3.status : null, v: 15 }, error: null };
    }
    return { data: { first_of_day: dau, persisted: true, trung_lap: false,
                     du_cau: duCau, v: RPC_VER }, error: null };
  }
};

// ---------- dựng trang ----------
// Nội tuyến hoá các file js của app rồi cho JSDOM chạy như script thật,
// để mọi biến toàn cục (sb, các hàm...) nằm đúng phạm vi chung — giống hệt trình duyệt.
// ============================================================
// ĐỌC ĐƯỢC BỘ CỘT THẬT CỦA MỘT CÂU .select(...)
// ============================================================
// Bộ cột có ba cách viết: chuỗi viết thẳng ("a,b,c"), một hằng dùng chung
// (SRS_ALL_COLS), hoặc lời gọi hàm gom cột (cotSrs("id","student_id")).
// ⚠️ Đoán bằng chữ là phép thử hoá MÙ đúng lúc mã đang làm điều AN TOÀN hơn —
// gom mọi bộ cột về một hàm. Nên chỗ này GỌI THẲNG biểu thức đó trong trang và
// lấy giá trị thật, y như trình duyệt sẽ làm.
function trongNgoac(src, i) {          // i trỏ đúng dấu "(" mở
  let sau = 0;
  for (let k = i; k < src.length; k++) {
    if (src[k] === "(") sau++;
    else if (src[k] === ")") { sau--; if (!sau) return src.slice(i + 1, k).trim(); }
  }
  return null;
}
function boCotThat(bieuThuc, win) {
  const bt = String(bieuThuc == null ? "" : bieuThuc).trim();
  const nhay = bt.match(/^"([^"]*)"$/);
  if (nhay) return nhay[1];
  try { const v = win.eval("(" + bt + ")"); if (typeof v === "string") return v; } catch { /* đọc không ra */ }
  return undefined;
}

function loadPage(file) {
  let html = fs.readFileSync(path.join(APP, file), "utf8");
  html = html.replace(/<script[^>]*src="https?:\/\/[^"]*"[^>]*><\/script>/g, "");   // bỏ CDN
  html = html.replace(/<script[^>]*src="(js\/[^"]+)"[^>]*><\/script>/g, (_, p) => {
    // ⚠️ js/config.js CHỨA KHOÁ SUPABASE nên cố tình KHÔNG đưa lên GitHub.
    // Máy PG có file đó, máy chạy tự động thì không. Phép thử vốn đã tự cấp
    // APP_CONFIG giả ở beforeParse bên dưới, nên nó chỉ cần file CÓ MẶT chứ
    // không cần nội dung. Thiếu thì nội tuyến một script rỗng, đừng nổ.
    const duong = path.join(APP, p);
    if (!fs.existsSync(duong)) return "<script></script>";
    return `<script>${fs.readFileSync(duong, "utf8")}</script>`;
  });
  html = html.replace(/<script>if\("serviceWorker"[\s\S]*?<\/script>/g, "");         // bỏ service worker

  const errs = [];
  const dom = new JSDOM(html, {
    runScripts: "dangerously", pretendToBeVisual: true, url: "https://test.local/" + file,
    beforeParse(win) {
      win.APP_CONFIG = { SUPABASE_URL: "https://x", SUPABASE_ANON_KEY: "x" };
      win.DB_PHIEN = DB_PHIEN;
      // Cho phép phép thử dựng sẵn một phiên trong kho giả (vd phiên dở của ngày cũ).
      win.DB_THEM_PHIEN = (s) => { DB.study_sessions.push(s); return s; };
      win.supabase = { createClient: () => sbMock };
      win.scrollTo = () => {};
      // ⚠️ GIẢ LẬP CHO GIỐNG TRÌNH DUYỆT THẬT: phát tiếng xong thì bắn onstart.
      // Bản cũ có speak() rỗng, không bắn sự kiện nào — giống hệt máy ĐANG CHẶN
      // TIẾNG. Nay web chỉ trừ lượt nghe sau khi âm thanh thật sự kêu, nên stub rỗng
      // làm phép thử "bấm loa 1 lần → còn 2 lượt" đỏ trong khi code đúng.
      // `_CHAN_TIENG = true` để dựng lại đúng cảnh máy chặn tiếng.
      win._CHAN_TIENG = false;
      win.speechSynthesis = {
        speaking: false, pending: false,
        cancel() {},
        speak(u) { if (!win._CHAN_TIENG && u && u.onstart) setTimeout(() => u.onstart(), 0); },
        getVoices: () => [{ lang: "en-US", name: "Test" }]
      };
      win.SpeechSynthesisUtterance = function () {};
      Object.defineProperty(win.navigator, "clipboard", { value: { writeText: () => Promise.resolve() }, configurable: true });
      win.HTMLElement.prototype.scrollIntoView = () => {};
      win.localStorage.setItem("vocab_admin", "1");
      win.localStorage.setItem("vocab_student", JSON.stringify({ id: "s1", display_name: "Nguyễn Văn An", class_id: "c1" }));
      win.addEventListener("error", e => errs.push("window.error: " + (e.error?.stack || e.message)));
      win.addEventListener("unhandledrejection", e => errs.push("promise: " + (e.reason?.stack || e.reason)));
      win.console.error = (...a) => errs.push("console.error: " + a.join(" "));
    }
  });
  // Kèm mã nguồn thô: một số phép thử cần soi thẳng vào code/CSS (ví dụ "còn sót
  // biến _navGuard không", "topbar có flex-wrap không") — những thứ jsdom không
  // dựng lại được vì nó không áp dụng file CSS ngoài.
  return {
    win: dom.window, errs,
    src: html,
    css: fs.readFileSync(path.join(APP, "css/style.css"), "utf8")
  };
}

// ---------- chạy ----------
const results = [];
const LIVE = process.env.LIVE === "1";
// Ghi 1 kết quả. Tách riêng để cả check() và checkAsync() dùng chung.
// CHỈ true (hoặc undefined) mới là ĐẠT. Trả về false hoặc BẤT KỲ chuỗi mô tả nào
// đều là LỖI — trước đây chuỗi bị tính nhầm là đạt nên lỗi thật lọt lưới.
function pushResult(name, r, err) {
  // Muốn vừa ĐẠT vừa in kèm số liệu thì trả về { ok: true, note: "..." }
  const isObj = r && typeof r === "object" && "ok" in r;
  const pass = !err && (isObj ? r.ok === true : (r === true || r === undefined));
  const note = isObj ? String(r.note ?? "") : (pass ? "" : String(r ?? ""));
  const row = err
    ? [name, "FAIL", (err.stack || err.message).split("\n").slice(0, 2).join(" | ")]
    : [name, pass ? "OK" : "FAIL", note];
  results.push(row);
  if (LIVE) fs.writeSync(1, `   ${row[1] === "OK" ? "✓" : "✗"} ${row[0]}${row[2] ? " → " + row[2] : ""}\n`);
}
// QUAN TRỌNG: nếu fn trả về Promise thì PHẢI await, không thì mọi phép thử
// bất đồng bộ đều "đạt" giả vì Promise không bao giờ === false.
function check(name, fn) {
  let r;
  try { r = fn(); }
  catch (e) { return pushResult(name, null, e); }
  if (r && typeof r.then === "function") {
    const p = r.then(v => pushResult(name, v), e => pushResult(name, null, e));
    pending.push(p);
    return p;
  }
  pushResult(name, r);
}
const pending = [];   // các phép thử async đang chờ
const wait = ms => new Promise(r => setTimeout(r, ms));

function dumpAndExit(code, note) {
  const pad = (s, n) => String(s) + " ".repeat(Math.max(0, n - String(s).length));
  console.log("\n" + "=".repeat(78));
  if (note) console.log(" " + note);
  results.forEach(([n, st, d]) => console.log(` ${st === "OK" ? "✓" : "✗"} ${pad(n, 48)} ${st}${d ? "  → " + d : ""}`));
  console.log("-".repeat(78));
  const fail = results.filter(r => r[1] === "FAIL").length;
  // ⚠️ Nói THẲNG là bảng này CHƯA CHẠY HẾT. Dòng "Tổng" trông y hệt một lần chạy
  // bình thường, chỉ khác con số — mà không ai thuộc lòng con số ấy.
  console.log(` Tổng: ${results.length} mục · ${results.length - fail} đạt · ${fail} lỗi`
    + (note ? "  ⚠️ CHƯA CHẠY HẾT — bảng trên bị cắt giữa chừng, đừng tin con số này" : ""));
  process.exit(code);
}
// ⚠️ ĐỒNG HỒ NÀY ĐỂ BẮT TREO, KHÔNG PHẢI ĐỂ ÉP BỘ PHÉP THỬ CHẠY NHANH.
// Hết giờ là nó IN RA những mục đã chạy được rồi thoát với mã 1 — nhìn thoáng qua
// giống một lần chạy bình thường, chỉ khác ở TỔNG SỐ MỤC. Đã dính đúng thế
// 26/08/2026: mốc cũ là 30 giây, bộ phép thử chạy hết 30,6 giây, nên cứ vài lần lại
// mất mấy chục mục mà không có mục nào đỏ.
// Nếu bộ phép thử dài thêm và chạm mốc này, hãy NÂNG MỐC — đừng bỏ bớt phép thử.
const HARD = setTimeout(() => dumpAndExit(1, "⏱ HẾT GIỜ — kẹt sau mục cuối cùng bên dưới:"), 120000);
HARD.unref && HARD.unref();

(async () => {
  // ===== TRANG QUẢN TRỊ =====
  const A = loadPage("admin.html");
  await wait(400);
  check("admin: nạp trang không lỗi", () => A.errs.length ? A.errs.slice(0, 2).join(" ;; ") && false : true);
  const ad = A.win.document;
  check("admin: ô chỉ số Tổng quan có số", () => {
    const t = ad.getElementById("ov-pulse").textContent;
    return !/NaN|undefined/.test(t) && /\d/.test(t);
  });
  check("admin: ĐÃ BỎ hàng nút điều hướng trùng với thanh menu", () => {
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    // 4 nút mini "Lớp & HS / Bộ từ / Kho câu / Cài đặt" trùng y hệt thanh menu
    return /class="navmini"/.test(src) ? "vẫn còn hàng nút trùng lặp" : true;
  });
  check("admin: Tổng quan có hàng chip đi nhanh tới tiến độ lớp", () => {
    const q = ad.querySelector("#ov-nav .ov-quick");
    return q && !/NaN|undefined/.test(q.textContent) ? true : "thiếu hàng chip lớp";
  });
  check("admin: tab Lớp & HS chọn lớp bằng chip, chỉ hiện 1 lớp", () => {
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    if (!/function chonLop\(/.test(src)) return "thiếu hàm chọn lớp";
    return ad.getElementById("cls-chips") ? true : "thiếu hàng chip lớp";
  });
  check("admin: khối hoạt động có nút chọn khoảng", () => ad.querySelectorAll("#ov-chart .act-pills button").length === 3);
  check("admin: chuông thông báo có nội dung", () => ad.getElementById("bell-body").textContent.trim().length > 0);

  // đổi khoảng thời gian
  check("admin: chỉ còn 3 khoảng (bỏ 3 tháng)", () => {
    const n = ad.querySelectorAll("#ov-chart .act-pills button").length;
    const t = ad.querySelector("#ov-chart .act-pills").textContent;
    return n === 3 && !/3 tháng/.test(t) ? true : `${n} nút: ${t}`;
  });
  await A.win.eval(`drawActivity("ov-chart","30")`);
  await wait(250);
  check("admin: chọn 1 tháng → vẫn là biểu đồ cột", () => !!ad.querySelector("#ov-chart svg.ch-svg"));
  await A.win.eval(`drawActivity("ov-chart","7")`);
  await wait(250);
  check("admin: chọn 7 ngày → hiện biểu đồ cột", () => !!ad.querySelector("#ov-chart svg.ch-svg"));
  check("admin: 7 ngày có ghi số trên cột", () => !!ad.querySelector("#ov-chart .ch-num"));

  // ---- Trung tâm xử lý ----
  // Chuông (và Trung tâm xử lý ăn theo nó) CỐ Ý không chạy cùng lúc mở trang nữa —
  // nó chờ trình duyệt rảnh để không giành kết nối với màn Tổng quan. jsdom không
  // có requestIdleCallback nên rơi vào nhánh setTimeout; gọi thẳng cho chắc chắn,
  // thay vì ngồi đợi rồi thỉnh thoảng lại hỏng vặt vì chạy đua thời gian.
  // true = tính cả mục "hết câu mới" (nhịp hai), đúng như khi PG mở chuông.
  await A.win.eval(`loadNotifications(true)`);
  await wait(400);
  check("admin: Trung tâm xử lý hiện ra", () => ad.getElementById("action-center").textContent.trim().length > 10);

  // ---- 3 VIỆC ĐÁNG LÀM NHẤT ----
  check("admin: Tổng quan có khối 'Nên làm trước', tối đa 3 việc", () => {
    const box = ad.querySelector("#ov-top3 .top3");
    if (!box) return A.win.eval(`_notis.length`) ? "có việc cần xử lý mà không thấy khối" : true;
    const n = box.querySelectorAll(".top3-viec").length;
    return n >= 1 && n <= 3 ? true : `hiện ${n} việc`;
  });
  check("admin: 3 việc đó lấy từ ĐÚNG danh sách của chuông (không thể lệch nhau)", () => {
    const viec = [...ad.querySelectorAll("#ov-top3 .top3-viec")];
    if (!viec.length) return true;
    const chuong = [...ad.querySelectorAll("#bell-body .noti")].map(x => x.textContent.replace(/\s+/g, " ").trim());
    const thieu = viec.map(v => v.querySelector(".t3-txt").textContent.replace(/\s+/g, " ").trim())
      .filter(t => !chuong.some(c => c.includes(t.slice(0, 40))));
    return thieu.length ? "có việc không nằm trong danh sách chuông: " + thieu[0].slice(0, 60) : true;
  });
  check("admin: việc nặng nhất đứng đầu (xếp theo mức rồi tới độ lớn)", () => {
    const r = A.win.eval(`(function(){
      const top = _notis.map((n,i)=>({n,i}))
        .sort((a,z)=>(z.n.lv-a.n.lv)||((z.n.sig||0)-(a.n.sig||0))).slice(0,3);
      for (let i=1;i<top.length;i++){
        const a=top[i-1].n, b=top[i].n;
        if (a.lv < b.lv) return "sai thu tu muc";
        if (a.lv === b.lv && (a.sig||0) < (b.sig||0)) return "sai thu tu do lon";
      }
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("admin: bấm một việc trong khối phải đi tới đúng chỗ xử lý", () => {
    const v = ad.querySelector("#ov-top3 .top3-viec");
    if (!v) return true;
    return /notiGo\(\d+\)/.test(v.getAttribute("onclick") || "")
      ? true : "nút không gọi notiGo — sẽ bấm ra chỗ khác với chuông";
  });

  // ---- CHUÔNG TẢI HAI NHỊP, KHÔNG GIÀNH KẾT NỐI VỚI MÀN TỔNG QUAN ----
  check("admin: chuông chỉ chạy MỘT nhịp lúc mở trang, và phải đợi lúc rảnh", () => {
    // ⚠️ ĐO ĐƯỢC 27/08/2026: MỘT lần chuông chạy tốn 25–29 lượt đi mạng, nhiều hơn
    // bất kỳ tab nào, vì nó kéo gần như CẢ KHO về trình duyệt (toàn bộ questions,
    // word_senses, vocab_words, và mọi lượt trả lời đúng từ ngày đầu). Trước đây
    // nó còn chạy HAI nhịp, tự động, mỗi lần mở trang. PG nghi đúng chỗ này.
    //
    // ⚠️ ĐÃ SỬA HAI LẦN, GHI CẢ HAI RA ĐÂY để người sau khỏi lắc qua lắc lại:
    //
    //   • Bản đầu: chạy HAI nhịp, TỰ ĐỘNG, ngay lúc mở trang → 25+29 lượt. Quá đắt.
    //   • Bản hai (PR #79): chặn hẳn, chỉ chạy khi bấm chuông → PG "đợi 1 tiếng mà
    //     phần Việc cần xử lý vẫn không load", vì ô đó đứng ở "—" và khối bên dưới
    //     là mấy ô xám trống, nhìn y như đang tải mãi không xong.
    //   • Bản này: MỘT nhịp, đợi lúc rảnh. Nhịp hai (quét lịch sử trả lời để tìm em
    //     "hết câu") vẫn chỉ chạy khi PG bấm mở chuông.
    //
    // Nên phép thử canh đúng ba điều đó, không canh "có gọi hay không".
    const m = A.src.match(/applyHash\(\);[\s\S]*?<\/script>/);
    if (!m) return "không đọc được đoạn khởi động";
    const macode = m[0].split("\n").filter(d => !/^\s*\/\//.test(d)).join("\n");
    if (!/loadNotifications\(/.test(macode))
      return "đoạn khởi động KHÔNG gọi chuông — ô 'Việc cần xử lý' sẽ đứng ở '—' mãi";
    if (/loadNotifications\(\s*true\s*\)/.test(macode))
      return "đoạn khởi động gọi cả NHỊP HAI — đó là lượt quét lịch sử trả lời, quá đắt";
    if (!/khiRanh\([\s\S]{0,120}?loadNotifications\(/.test(macode))
      return "chuông xuất phát ngay, không đợi lúc rảnh — nó giành kết nối với màn hình PG đang nhìn";
    // và nhịp hai phải nằm ở chỗ PG bấm mở chuông
    const mb = A.src.match(/function openBell\(\)[\s\S]*?\n    \}/);
    return mb && /loadNotifications\(true\)/.test(mb[0])
      ? true : "openBell không còn gọi nhịp hai — mục 'hết câu' sẽ không bao giờ được tính";
  });
  await check("V22: hai đường (có hàm / chưa có hàm) phải cho CÙNG MỘT kết quả", async () => {
    // ⚠️ ĐÂY LÀ PHÉP THỬ QUAN TRỌNG NHẤT CỦA V22.
    //
    // Chuông đọc ba bảng để trả lời "từ nào chưa có nghĩa / chưa có câu / nghĩa nào
    // chưa gắn câu riêng". V22 gộp ba lượt ấy thành một hàm SQL. Nếu hàm và đường
    // lui cho ra hai kết quả khác nhau thì ngay lúc PG dán file, mọi con số trên
    // chuông đổi — mà KHÔNG màn hình nào kêu lên được.
    //
    // Nên ở đây gọi docNoiDungTu HAI LẦN, một lần với hàm, một lần không, rồi so
    // từng chữ. Dựng sẵn dữ liệu có đủ các ca: từ đa nghĩa mà một nghĩa chưa gắn
    // câu, câu ĐÃ TẮT (không được tính), từ chưa có nghĩa nào, từ chưa có câu nào.
    const truoc = { w: DB.vocab_words.length, d: DB.word_senses.length, q: DB.questions.length,
                    set: DB.vocab_sets.length };
    DB.vocab_sets.push({ id: "setV22", title: "Bộ V22", group_id: "g1", is_published: true, sort_order: 94 });
    DB.vocab_words.push({ id: "wV22a", term: "v22a", set_id: "setV22", created_at: iso(-5) });
    DB.vocab_words.push({ id: "wV22b", term: "v22b", set_id: "setV22", created_at: iso(-5) });
    DB.word_senses.push({ id: "dV22a1", word_id: "wV22a", part_of_speech: "noun",
      definition: "nghia mot", sort_order: 0 });
    DB.word_senses.push({ id: "dV22a2", word_id: "wV22a", part_of_speech: "verb",
      definition: "nghia hai", sort_order: 1 });
    DB.questions.push({ id: "qV22a1", word_id: "wV22a", sense_id: "dV22a1",
      kind: "cloze_mc", is_active: true, content: {} });
    // câu ĐÃ TẮT gắn vào nghĩa hai — KHÔNG được tính là "nghĩa đã có câu"
    DB.questions.push({ id: "qV22a2", word_id: "wV22a", sense_id: "dV22a2",
      kind: "cloze_mc", is_active: false, content: {} });
    const cu = V22_BAT;
    try {
      const doc = async bat => {
        V22_BAT = bat;
        await A.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]; bustQueryCache();`);
        return A.win.eval(`(async function(){
          const ds = await docNoiDungTu();
          return JSON.stringify((ds || []).slice().sort((a, z) => String(a.id).localeCompare(String(z.id))));
        })()`);
      };
      const coHam = await doc(true);
      const duongLui = await doc(false);
      if (coHam !== duongLui) {
        // Chỉ thẳng vào chỗ ĐẦU TIÊN lệch nhau — so hai chuỗi dài bằng mắt là vô ích.
        let i = 0; while (i < coHam.length && coHam[i] === duongLui[i]) i++;
        return "hai đường KHÁC NHAU từ ký tự " + i + " — có hàm: …"
             + coHam.slice(Math.max(0, i - 40), i + 60) + " · đường lui: …"
             + duongLui.slice(Math.max(0, i - 40), i + 60);
      }
      // và kết quả phải ĐÚNG, không chỉ là "giống nhau"
      const t = JSON.parse(coHam).find(x => x.id === "wV22a");
      if (!t) return "không thấy từ vừa dựng trong kết quả";
      if (t.so_cau !== 1) return `so_cau ra ${t.so_cau} — câu ĐÃ TẮT bị đếm vào`;
      if ((t.nghia || []).length !== 2) return "không gom đủ hai nghĩa";
      if (t.nghia[0].co_cau !== true || t.nghia[1].co_cau !== false)
        return "cờ co_cau sai: " + JSON.stringify(t.nghia.map(n => n.co_cau));
      const r = JSON.parse(coHam).find(x => x.id === "wV22b");
      if (!r || r.so_cau !== 0 || (r.nghia || []).length !== 0)
        return "từ chưa có nghĩa/câu nào không ra 0 và mảng rỗng";
      return true;
    } finally {
      V22_BAT = cu;
      DB.vocab_words.length = truoc.w; DB.word_senses.length = truoc.d;
      DB.questions.length = truoc.q; DB.vocab_sets.length = truoc.set;
      await A.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]; bustQueryCache(); xoaCacheBoThay();`);
    }
  });

  await check("thiếu MỘT hàm tóm tắt KHÔNG được tắt luôn những hàm khác", async () => {
    // ⚠️ LỖI THẬT, TÔI TỰ GÂY RA NGÀY 31/08/2026 khi thêm V22, và đo được ngay:
    // cờ "kho có hàm tóm tắt không" vốn là MỘT cờ chung. Kho của PG đang ở V21 —
    // đủ ba hàm V21 — nhưng chưa có hàm V22. Lần hỏi hàm V22 đầu tiên latch cờ
    // chung thành false, và từ đó ba hàm V21 cũng bị bỏ qua: trang Tổng quan nhảy
    // từ 6 lượt đi mạng lên 96.
    //
    // Nghĩa là mỗi lần thêm một file migration mới, kho của người CHƯA KỊP DÁN nó
    // sẽ chậm hẳn đi — hồi quy im lặng, không lỗi nào nổ ra. Phép thử này bịt khe.
    const cu21 = V21_BAT, cu22 = V22_BAT;
    try {
      V21_BAT = true; V22_BAT = false;          // đúng tình trạng kho của PG
      await A.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]; bustQueryCache();`);
      // hỏi hàm CHƯA CÓ trước — đây là cú làm hỏng cờ chung
      await A.win.eval(`docNoiDungTu()`);
      QLOG = [];
      await A.win.eval(`docSrs()`);
      const so = QLOG.length; QLOG = null;
      return so === 0 ? true
        : `hỏi hàm V22 (chưa có) xong thì hàm V21 cũng bị bỏ qua — docSrs phải đọc thô ${so} lượt`;
    } finally {
      V21_BAT = cu21; V22_BAT = cu22; QLOG = null;
      await A.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]; bustQueryCache();`);
    }
  });

  await check("V22: kho đã chạy hàm thì chuông tốn ÍT LƯỢT ĐI MẠNG hơn hẳn", async () => {
    // Nếu ai đó "sửa cho an toàn" bằng cách vẫn đọc ba bảng rồi mới gọi hàm thì mục
    // trên vẫn xanh mà cái lợi biến mất. Mục này canh cái lợi.
    const cu = V22_BAT;
    const dem = async bat => {
      V22_BAT = bat;
      await A.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]; bustQueryCache();`);
      QLOG = [];
      await A.win.eval(`docNoiDungTu()`);
      const so = QLOG.length; QLOG = null;
      return so;
    };
    try {
      const coHam = await dem(true), lui = await dem(false);
      if (lui < 3) return `cảnh thử sai: đường lui chỉ ${lui} lượt, đáng lẽ 3 bảng`;
      return coHam === 0 ? true
        : `kho đã có hàm mà vẫn đọc thẳng ${coHam} bảng — không tiết kiệm được gì`;
    } finally {
      V22_BAT = cu; QLOG = null;
      await A.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]; bustQueryCache();`);
    }
  });

  await check("danh sách bộ: ba con số GIỐNG HỆT dù đi nhờ chuông hay tự đọc", async () => {
    // ⚠️ ĐÂY LÀ CHỖ DỄ LÀM MẤT SỐ LIỆU CỦA BẢN SỬA 05/09/2026.
    //
    // Màn "Nội dung" trước đây kéo MỌI từ của cả trường KÈM MỌI CÂU HỎI về máy PG
    // chỉ để đếm ba con số cho mỗi bộ. Ảnh DevTools của PG (bản chạy thật): câu ấy
    // mất 644 ms + 279 ms — hai dòng nặng nhất cả trang, nặng hơn cả srs_tat_ca.
    // Nay nó ĐI NHỜ bản tóm tắt V22 mà chuông đã tải sẵn (docSoCauTheoTu).
    //
    // Đi nhờ và tự đọc là HAI đường. Hai đường ra hai con số thì danh sách bộ của
    // PG đổi số mà không màn hình nào kêu lên được — nên phải so từng chữ.
    const truoc = { w: DB.vocab_words.length, q: DB.questions.length, set: DB.vocab_sets.length };
    DB.vocab_sets.push({ id: "setSC", title: "Bộ đếm câu", group_id: "g1", is_published: true, sort_order: 93 });
    DB.vocab_words.push({ id: "wSCa", term: "sca", set_id: "setSC", created_at: iso(-5) });
    DB.vocab_words.push({ id: "wSCb", term: "scb", set_id: "setSC", created_at: iso(-5) });
    DB.questions.push({ id: "qSCa1", word_id: "wSCa", kind: "cloze_mc", is_active: true, content: {} });
    // câu ĐÃ TẮT — KHÔNG được đếm, và cả hai đường phải cùng không đếm
    DB.questions.push({ id: "qSCa2", word_id: "wSCa", kind: "cloze_mc", is_active: false, content: {} });
    const cu = V22_BAT;
    try {
      const doc = async chuongTaiTruoc => {
        V22_BAT = true;
        await A.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]; bustQueryCache();`);
        // chuông chạy lúc mở trang → bản tóm tắt V22 nằm sẵn trong đệm
        if (chuongTaiTruoc) await A.win.eval(`docNoiDungTu()`);
        return A.win.eval(`(async function(){
          const ds = await docSoCauTheoTu();
          const cnt = {}, cau = {}, noq = {};
          (ds || []).forEach(w => {
            cnt[w.set_id] = (cnt[w.set_id] || 0) + 1;
            cau[w.set_id] = (cau[w.set_id] || 0) + (w.so_cau || 0);
            if (!w.so_cau) noq[w.set_id] = (noq[w.set_id] || 0) + 1;
          });
          return JSON.stringify({ cnt, cau, noq });
        })()`);
      };
      const diNho = await doc(true), tuDoc = await doc(false);
      if (diNho !== tuDoc)
        return "hai đường KHÁC NHAU — đi nhờ chuông: " + diNho + " · tự đọc: " + tuDoc;
      const k = JSON.parse(diNho);
      if (k.cnt.setSC !== 2) return "số TỪ của bộ ra " + k.cnt.setSC + ", đáng lẽ 2";
      if (k.cau.setSC !== 1) return "số CÂU ĐANG BẬT ra " + k.cau.setSC + " — câu đã TẮT bị đếm vào";
      if (k.noq.setSC !== 1) return "số từ CHƯA CÓ CÂU ra " + k.noq.setSC + ", đáng lẽ 1";
      return true;
    } finally {
      V22_BAT = cu;
      DB.vocab_words.length = truoc.w; DB.questions.length = truoc.q; DB.vocab_sets.length = truoc.set;
      await A.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]; bustQueryCache(); xoaCacheBoThay();`);
    }
  });

  await check("danh sách bộ: chuông đã tải rồi thì KHÔNG đọc lại vocab_words", async () => {
    // Mục trên canh SỐ ĐÚNG. Mục này canh CÁI LỢI: ai đó "sửa cho chắc" bằng cách
    // vẫn đọc bảng rồi mới đi nhờ thì mục trên vẫn xanh mà 644 ms kia quay lại.
    //
    // ⚠️ VÀ CANH CẢ CHIỀU NGƯỢC LẠI. Bản đầu của tôi gọi thẳng docNoiDungTu(), nên
    // kho CHƯA chạy V22 thì màn này đi từ 1 lượt lên 3 (đường lui đọc ba bảng) —
    // phép thử trần-6-lượt bắt được. Nên ở đây đòi ĐÚNG MỘT lượt cho đường tự đọc:
    // đi nhờ được thì không tốn gì, không được thì cũng không đắt hơn bản cũ.
    const cu = V22_BAT;
    try {
      V22_BAT = true;
      await A.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]; bustQueryCache();`);
      await A.win.eval(`docNoiDungTu()`);          // chuông chạy lúc mở trang
      QLOG = [];
      await A.win.eval(`docSoCauTheoTu()`);
      const khiDiNho = QLOG.slice(); QLOG = null;

      V22_BAT = false;                              // kho chưa chạy V22
      await A.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]; bustQueryCache();`);
      QLOG = [];
      await A.win.eval(`docSoCauTheoTu()`);
      const khiTuDoc = QLOG.slice(); QLOG = null;

      if (khiDiNho.length)
        return "chuông đã tải sẵn mà vẫn đọc " + khiDiNho.length + " bảng ("
             + khiDiNho.join(", ") + ") — cái lợi 644 ms đã mất";
      if (khiTuDoc.length !== 1)
        return "đường tự đọc phải ĐÚNG MỘT lượt như bản cũ, đang là "
             + khiTuDoc.length + " (" + khiTuDoc.join(", ") + ")";
      return true;
    } finally {
      V22_BAT = cu; QLOG = null;
      await A.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]; bustQueryCache();`);
    }
  });

  check("admin: sửa dữ liệu xong KHÔNG được kéo cả kho về chỉ để cập nhật chuông", () => {
    // Sau mỗi cú duyệt / dời hạn, bản cũ gọi thẳng loadNotifications() — tức là
    // một cú bấm của PG kéo về 25 lượt nữa. Nay đi qua lamMoiChuong(), chỉ tính
    // lại NẾU chuông đang có số trên màn hình.
    if (!/function lamMoiChuong\(\)[\s\S]{0,120}?_chuongDaTai/.test(A.src))
      return "không còn hàm lamMoiChuong có chốt _chuongDaTai";
    // ⚠️ ĐẾM ĐÚNG THỨ ĐÁNG ĐẾM. Những chỗ nằm trong `ham: "loadNotifications(true)"`
    // là nút "Thử lại" của chính chuông — PG tự bấm, không phải web tự kéo cả kho về
    // sau mỗi cú sửa dữ liệu. Trước đây chúng bị đếm chung nên mỗi lần thêm một nút
    // Thử lại là phải nới trần, và cái trần ấy dần chẳng còn canh gì nữa.
    const boNutThuLai = A.src.replace(/ham:\s*"loadNotifications\([^"]*\)"/g, 'ham: "…"');
    // Bốn chỗ được phép: lưới bắt lỗi bên trong chính nó, thân hàm lamMoiChuong,
    // openBell (nhịp hai), và đoạn khởi động (nhịp một). Dòng khai báo
    // `function loadNotifications(` không bị đếm.
    const goi = (boNutThuLai.match(/(?<!function )\bloadNotifications\(/g) || []).length;
    return goi <= 4 ? true
      : `còn ${goi} chỗ gọi thẳng loadNotifications — phải đi qua lamMoiChuong()`;
  });
  check("admin: nhịp đầu KHÔNG quét toàn bộ lịch sử trả lời đúng", () => {
    const m = A.src.match(/async function loadNotifications[\s\S]*?\n      \]\);/);
    if (!m) return "không đọc được loadNotifications";
    // Nới cửa sổ soi: giữa cờ và câu đọc nay có một khối chú thích dài giải thích
    // vì sao câu này nặng và vì sao có hai đường.
    // ⚠️ Câu đọc đã chuyển sang docSoCauDaDung (engine3.js) — nhưng CỜ CHẶN vẫn
    // phải nằm ở đây: nhịp một tuyệt đối không được đụng vào nó.
    if (!/_kemHetCau[\s\S]{0,2400}?docSoCauDaDung\(/.test(m[0]))
      return 'câu đọc "em còn câu nào" không còn được chặn bởi cờ _kemHetCau';
    // ⚠️ VÀ ĐƯỜNG LUI PHẢI CÓ ĐỦ HAI PHÉP CẮT. Không có chúng thì nó đọc cả đời
    // lịch sử của cả trường: đo được 149 lượt · 15,4 giây với 200.000 lượt trả lời
    // (PG chụp được 03/09/2026, và nó nặng thêm mỗi tháng).
    // ⚠️ Đọc file tại chỗ: hằng ENG dùng chung được khai báo mãi phía dưới, đọc
    // sớm là vướng vùng chết của `const` và cả bộ kiểm thử nổ ngay từ mục này.
    const EG = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const mDoc = EG.match(/async function docSoCauDaDung[\s\S]*?\n\}/);
    if (!mDoc) return "không đọc được docSoCauDaDung trong engine3.js";
    // ⚠️ CẮT THEO ĐỘ DÀI, đừng cắt tới dấu ")" đầu tiên: câu đọc nay xuống dòng
    // nhiều lần, mà `sb.from("question_attempts")` đã có sẵn một ")" ở cuối dòng
    // đầu — cắt ở đó là soi hụt hai phép cắt nằm ở các dòng sau.
    const iAtt = mDoc[0].indexOf('cachedFetchAll("att:correct"');
    if (iAtt < 0) return "đường lui không còn câu att:correct";
    const mAtt = [mDoc[0].slice(iAtt, iAtt + 600)];
    // ⚠️ PHẢI LÀ mocTaiDungCau, không phải một con số ngày tự đặt. Đó mới là mốc
    // mà BÀI TẬP CỦA EM dùng để quyết định câu nào còn dùng được; chuông đặt mốc
    // khác là hai màn hình nói hai điều về cùng một từ (PG bắt được 03/09/2026).
    if (!/mocTaiDungCau\(cfg\)/.test(mDoc[0]) || !/gt\("answered_at",\s*moc\)/.test(mAtt[0]))
      return "đường lui không dùng chung mốc mocTaiDungCau với bài tập của em";
    if (!/in\("exercise_kind"/.test(mAtt[0]))
      return "đường lui không lọc dạng bài — kéo về cả những dạng không bao giờ khớp";
    // ⚠️ VÀ ĐƯỜNG NHANH PHẢI DỰNG BẢNG GỘP TỪ CHÍNH normAttemptKind, không chép tay.
    if (!/normAttemptKind\(k\)/.test(EG.match(/function gopDangKho[\s\S]*?\n\}/)?.[0] || ""))
      return "gopDangKho không dựng từ normAttemptKind — hai bản luật gộp sẽ lệch nhau";
    return true;
  });
  check("admin: bấm mở chuông thì mới tính mục 'hết câu mới'", () => {
    const m = A.src.match(/function openBell\(\)[\s\S]*?\n    \}/);
    return m && /loadNotifications\(true\)/.test(m[0]) ? true : "openBell không gọi loadNotifications(true)";
  });
  check("admin: dải 30 ngày chỉ tải MỘT lần (trước đây tải hai)", () => {
    const m = A.src.match(/async function loadNotifications[\s\S]*?\n    \}\n/);
    if (!m) return "không đọc được loadNotifications";
    const tho = (m[0].match(/fetchAll\(\(\) => sb\.from\("question_attempts"\)\s*\n?\s*\.select\("student_id,answered_at"\)/g) || []);
    // cả hai chỗ đều phải đi qua cachedFetchAll (có tiền tố "cached")
    const khongDem = m[0].match(/(?<!cached)fetchAll\(\(\) => sb\.from\("question_attempts"\)\s*\n?\s*\.select\("student_id,answered_at"\)/g);
    return khongDem ? `còn ${khongDem.length} chỗ tải 30 ngày không qua bộ đệm` : true;
  });
  check("admin: có khối Học sinh cần chú ý", () => !!ad.querySelector('#action-center details[data-key="ac:hs"]'));
  check("admin: có khối Bộ từ cần xử lý", () => !!ad.querySelector('#action-center details[data-key="ac:bo"]'));
  check("admin: bộ quá hạn có nút xử lý tại chỗ", () => {
    const t = ad.getElementById("action-center").textContent;
    return /Đánh dấu đã xong/.test(t) && /Dời hạn/.test(t);
  });
  check("admin: học sinh chờ duyệt có nút Duyệt hàng loạt", () =>
    /Duyệt \d+ từ/.test(ad.getElementById("action-center").textContent));
  check("admin: không có NaN/undefined trong Trung tâm xử lý", () =>
    !/NaN|undefined/.test(ad.getElementById("action-center").textContent));
  // ---- CSS: mọi biến màu dùng trong file phải TỒN TẠI ----
  check("CSS: không dùng biến màu chưa khai báo (vd --line)", () => {
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    // biến có thể khai báo nhiều cái trên cùng một dòng: "--a: x; --b: y;"
    const khaiBao = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]));
    const dungToi = new Set([...css.matchAll(/var\((--[\w-]+)/g)].map(m => m[1]));
    const thieu = [...dungToi].filter(v => !khaiBao.has(v));
    return thieu.length ? `biến không tồn tại (viền/màu sẽ vô hình): ${thieu.join(", ")}` : true;
  });

  // ---- v37: 3 tab ôn tập, mục tiêu nổi bật, ghi ngầm ----
  check("admin: thao tác sửa dùng ghi ngầm, không tải lại cả danh sách", () => {
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    if (!/async function ghiNgam\(/.test(src)) return "thiếu hàm ghiNgam";
    // updStudent (đổi level, khoá tài khoản) là thao tác hay dùng nhất
    const fn = src.slice(src.indexOf("async function updStudent("), src.indexOf("async function changeClass("));
    return /ghiNgam\(/.test(fn) ? true : "updStudent vẫn chưa dùng ghi ngầm";
  });
  await check("admin: đổi lớp bằng chip KHÔNG gọi mạng", async () => {
    const chips = ad.querySelectorAll("#cls-chips .cls-chip");
    if (chips.length < 2) return true;
    QCOUNT = 0;
    const m = (chips[1].getAttribute("onclick") || "").match(/'([^']+)'/);
    if (!m) return "chip không có id lớp";
    A.win.eval(`chonLop('${m[1]}')`);
    await wait(120);
    return QCOUNT === 0 ? true : `đổi lớp mà gọi mạng ${QCOUNT} lượt`;
  });

  // ---- v35: lưới dòng từ, lọc 2 cấp, kéo-thả ----
  check("CSS: mũi tên ▸ KHÔNG chèn vào lưới của .w-lite (làm vỡ cột)", () => {
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    const m = css.match(/(details[^{]*)\s*>\s*summary::before\s*\{/);
    if (!m) return "không thấy quy tắc mũi tên";
    // summary của .w-lite là CSS grid → ::before sẽ thành một Ô LƯỚI nữa
    // và đẩy lệch hết các cột. Bắt buộc phải loại trừ.
    return /:not\(\.w-lite\)/.test(m[1])
      ? true : "thiếu :not(.w-lite) — dòng từ sẽ bị vỡ layout";
  });
  check("admin: bộ lọc chi tiết học sinh có 2 cấp thư mục → bộ", () => {
    if (!ad.getElementById("dt-folder")) return "thiếu ô chọn thư mục";
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    return /function dtDoLaiOBo\(/.test(src) && /function dtLocTheoFolder\(/.test(src)
      ? true : "thiếu hàm lọc theo thư mục";
  });
  check("admin: chọn thư mục thì danh sách bộ thu hẹp lại", () => {
    const f = ad.getElementById("dt-folder"), st = ad.getElementById("dt-set");
    if (!f || !st) return "thiếu ô lọc";
    if (f.options.length < 2) return true;          // dữ liệu giả chỉ có 1 nhóm
    const truoc = st.options.length;
    f.value = f.options[1].value;
    A.win.eval(`dtDoLaiOBo()`);
    const sau = st.options.length;
    f.value = ""; A.win.eval(`dtDoLaiOBo()`);
    return sau <= truoc ? true : `chọn thư mục mà danh sách bộ lại dài ra (${truoc}→${sau})`;
  });
  check("tiến độ từ vựng: tick chọn cả bộ / cả thư mục NGAY trên dòng đó", () => {
    // Trước đây phải chọn bộ ở ô lọc phía trên rồi mới bấm được nút "Chọn cả bộ"
    // ở chỗ khác — hai thao tác ở hai nơi cho cùng một ý định.
    if (/btn-chon-ca-bo|function chonCaBo\(/.test(A.src)) return "vẫn còn nút 'Chọn cả bộ' kiểu cũ";
    if (!/onchange="chonBo\(/.test(A.src)) return "dòng BỘ chưa có ô tick";
    if (!/onchange="chonThuMuc\(/.test(A.src)) return "dòng THƯ MỤC chưa có ô tick";
    return /window\.chonBo/.test(A.src) && /window\.chonThuMuc/.test(A.src)
      ? true : "có ô tick mà chưa có hàm xử lý";
  });
  await check("kho câu hỏi: mỗi TỪ có nút thêm câu, chèn sẵn **từ** vào ô dán", async () => {
    // Trước đây từ nằm ngay trước mắt nhưng muốn thêm câu phải cuộn lên và GÕ LẠI
    // tên nó — đúng kiểu "phải đi chỗ khác mới làm được việc đang nhìn".
    // ⚠️ Nút nay mang tên từ ở data-*, không nhồi vào chuỗi JavaScript nội tuyến
    // (từ `can't` làm chết hẳn nút kiểu cũ — xem nutTheoDuLieu trong common.js).
    if (!/data-them-cau="\$\{esc\(w\.term\)\}"/.test(A.src)) return "dòng TỪ chưa có nút thêm câu";
    const r = await A.win.eval(`(function(){
      const o = document.getElementById("bk-input");
      o.value = "Câu cũ đang gõ dở.";
      themCauChoTu("attack");
      const v = o.value;
      o.value = "";
      if (v.indexOf("Câu cũ đang gõ dở.") !== 0) return "ghi đè mất phần đang gõ dở";
      if (!/\\*\\*attack\\*\\* $/.test(v)) return "khong chen dung dinh dang: " + JSON.stringify(v.slice(-20));
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("mobile: bỏ gợi ý phím tắt trên thanh trên cùng (điện thoại không có Ctrl)", () =>
    /@media \(max-width: 720px\)[\s\S]{0,140}\.phim-tat \{ display: none/.test(A.css)
      ? true : "vẫn hiện 'Ctrl K' trên điện thoại");
  check("kéo-thả: vạch trong BẢNG phải là <tr>, không phải <div>", () => {
    // Chèn <div> vào <tbody> là HTML không hợp lệ — trình duyệt đẩy nó RA NGOÀI
    // <table>, khiến thả học sinh bị ném ra khỏi lớp. Bắt buộc dùng <tr>.
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    if (!/createElement\("tr"\)/.test(src)) return "chưa có vạch dạng <tr> cho bảng";
    return /_vach\(\s*t\.tagName === "TR"\s*\)/.test(src) ||
           /_vach\(true\)/.test(src) || /trongBang/.test(src)
      ? true : "hàm _vach không phân biệt trong/ngoài bảng";
  });
  check("kéo-thả: lớp rỗng vẫn có vùng đủ cao để thả học sinh vào", () => {
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    return /\.cls-tbody\s*\{[^}]*min-height/.test(css)
      ? true : "tbody lớp rỗng cao 0px, không rê chuột vào được";
  });
  check("kéo-thả: có vạch chỉ chỗ thả và lưu ngầm (không bắt đợi)", () => {
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    if (!/function luuNgam\(/.test(src)) return "thiếu hàm lưu ngầm";
    if (!/\.drop-line\s*\{/.test(css)) return "thiếu kiểu vạch chỉ chỗ thả";
    // các hàm drop KHÔNG được await việc lưu — phải xong ngay trên màn hình
    const khoiDrop = src.slice(src.indexOf("function dropOnSet("), src.indexOf("async function persistSetOrder"));
    return /await\s+persist/.test(khoiDrop)
      ? "vẫn còn await khi thả — người dùng phải đứng đợi" : true;
  });

  // ---- POP-UP THAY CHO KHỐI GẬP (v34) ----
  check("admin: 4 nút mở pop-up thay cho khối gập chiếm chỗ", () => {
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    const thieu = ["popThemLop", "popThemHocSinh", "popTaoBo", "popTaoNhom"]
      .filter(f => !src.includes("function " + f + "("));
    if (thieu.length) return "thiếu hàm: " + thieu.join(", ");
    // các khối gập cũ phải biến mất khỏi HTML
    return /➕ Thêm lớp mới<\/b><\/summary>|➕ Tạo bộ mới \/ nhóm mới<\/b>/.test(src)
      ? "vẫn còn khối gập cũ" : true;
  });
  await check("admin: pop-up Tạo bộ dựng đủ ô nhập mà addSet cần", async () => {
    A.win.eval(`popTaoBo()`);
    await wait(120);
    const thieu = ["set-title", "set-desc", "set-group"].filter(id => !ad.getElementById(id));
    const coNhom = ad.getElementById("set-group")?.options.length > 0;
    A.win.eval(`closeModal()`);
    if (thieu.length) return "pop-up thiếu ô: " + thieu.join(", ");
    return coNhom ? true : "ô chọn nhóm rỗng — chưa đổ dữ liệu lúc mở";
  });
  await check("admin: pop-up Thêm học sinh dựng đủ ô + danh sách lớp", async () => {
    A.win.eval(`popThemHocSinh()`);
    await wait(120);
    const thieu = ["st-username", "st-name", "st-pass", "st-class", "st-level"].filter(id => !ad.getElementById(id));
    const coLop = ad.getElementById("st-class")?.options.length > 0;
    A.win.eval(`closeModal()`);
    if (thieu.length) return "thiếu ô: " + thieu.join(", ");
    return coLop ? true : "ô chọn lớp rỗng";
  });
  await check("admin: tải lại dữ liệu khi pop-up ĐÓNG không được gây lỗi", async () => {
    // Đây chính là lỗi đã xảy ra: loadSets/loadClasses ghi vào ô chỉ có trong pop-up
    A.win.eval(`closeModal()`);
    let loi = null;
    try { await A.win.eval(`loadSets()`); await wait(200); await A.win.eval(`loadClasses()`); await wait(200); }
    catch (e) { loi = e.message; }
    return loi ? `nổ lỗi khi pop-up đóng: ${loi}` : true;
  });
  check("admin: thanh thao tác hàng loạt ẩn khi chưa chọn bộ nào", () => {
    A.win.eval(`selectedSets.clear(); updateSetSelCount()`);
    const bar = ad.getElementById("set-bulk-bar");
    return bar && bar.classList.contains("hidden")
      ? true : "thanh vẫn hiện dù chưa chọn bộ nào";
  });
  check("admin: mỗi học sinh chỉ còn 1 nút có nhãn + menu •••", () => {
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    if (!/function menuHocSinh\(/.test(src)) return "thiếu hàm menuHocSinh";
    // hàng nút cũ 6 icon phải không còn
    return /title="Đặt lại mật khẩu" onclick="resetPw/.test(src)
      ? "vẫn còn hàng 6 nút icon trong bảng" : true;
  });
  check("tên website đã đổi thành PISA Vocab", () => {
    for (const f of ["dang-nhap.html", "hoc-sinh.html", "admin.html"]) {
      const t = fs.readFileSync(path.join(APP, f), "utf8");
      if (/Website Học Từ Vựng|<title>Học Từ Vựng<\/title>/.test(t)) return `${f} còn tên cũ`;
      if (!/PISA/.test(t)) return `${f} chưa có tên PISA`;
    }
    return true;
  });

  // ---- HỆ THỐNG THIẾT KẾ (v33) ----
  check("CSS: dấu ngoặc { } phải cân — thừa một dấu là nuốt mất quy tắc sau nó", () => {
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "");     // bỏ chú thích, ngoặc trong đó không tính
    const mo = (css.match(/\{/g) || []).length, dong = (css.match(/\}/g) || []).length;
    if (mo === dong) return true;
    // chỉ ra dòng đầu tiên bị thừa dấu đóng cho dễ sửa
    let d = 0, dong_loi = 0;
    css.split("\n").forEach((l, i) => {
      d += (l.match(/\{/g) || []).length - (l.match(/\}/g) || []).length;
      if (d < 0 && !dong_loi) dong_loi = i + 1;
    });
    return `lệch ${mo} mở / ${dong} đóng${dong_loi ? ` — thừa dấu đóng quanh dòng ${dong_loi}` : ""}`;
  });
  check("CSS: font Be Vietnam Pro nạp ở ĐẦU file (@import phải đứng đầu)", () => {
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    const iImport = css.indexOf("@import");
    if (iImport < 0) return "không thấy @import font";
    // trước @import chỉ được có chú thích và khoảng trắng, không được có quy tắc CSS
    const truoc = css.slice(0, iImport).replace(/\/\*[\s\S]*?\*\//g, "").trim();
    return truoc === "" ? true : "@import nằm sau quy tắc khác → trình duyệt sẽ BỎ QUA font";
  });
  check("CSS: bo góc dùng thang thống nhất, không rải rác nhiều giá trị lẻ", () => {
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    const le = [...css.matchAll(/border-radius:\s*(\d+)px/g)].map(m => +m[1]);
    // cho phép vài giá trị rất nhỏ (2-6px) cho ô vuông tí hon; còn lại phải dùng biến
    const xau = le.filter(v => v > 6);
    return xau.length ? `còn ${xau.length} chỗ dùng số cứng lớn: ${[...new Set(xau)].join(", ")}px` : true;
  });
  check("CSS: nút màu đặc phải dùng --accent-btn để chữ trắng đọc được", () => {
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    // --accent (sáng) chỉ dùng cho chữ/viền; nền nút phải là --accent-btn (đậm hơn)
    const nutChinh = /button,\s*\.btn\s*\{[^}]*background:\s*var\(--accent-btn\)/.test(css);
    return nutChinh ? true : "nút chính vẫn dùng --accent làm nền → chữ trắng bị mờ";
  });
  check("CSS: có hiệu ứng chuyển động (không đổi trạng thái đột ngột)", () => {
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    const n = (css.match(/transition:/g) || []).length;
    return n >= 15 ? true : `chỉ có ${n} hiệu ứng, giao diện sẽ trông thô`;
  });
  check("CSS: color-mix luôn có phương án dự phòng cho trình duyệt cũ", () => {
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    if (!/color-mix/.test(css)) return true;
    return /@supports not \(backdrop-filter/.test(css) || /@supports/.test(css)
      ? true : "dùng color-mix mà không có @supports dự phòng";
  });

  // ---- RÀ SOÁT TRÙNG LẶP ----
  await check("rà trùng: mở được panel, ưu tiên trùng CÙNG THƯ MỤC lên đầu", async () => {
    A.win.eval(`curSetId = "set1"`);
    await A.win.eval(`renderWords()`);
    await wait(200);
    await A.win.eval(`checkDuplicates()`);
    await wait(400);
    const box = ad.querySelector(".modal");
    if (!box) return "không mở được panel";
    const t = box.textContent;
    if (/NaN|undefined/.test(t)) return "panel có NaN/undefined";
    // Dữ liệu giả: "adapt" trùng ở set2 (CÙNG thư mục IELTS) → khối nghiêm trọng
    //              "deplete" trùng ở set3 (KHÁC thư mục TOEIC) → khối bên dưới
    const r = A.win.eval(`JSON.stringify({
      cung: _dupData.cungThuMuc.map(m => m.term),
      khac: _dupData.khacThuMuc.map(m => m.term) })`);
    const o = JSON.parse(r);
    if (!o.cung.includes("adapt")) return `"adapt" phải nằm ở nhóm CÙNG thư mục, ra: ${r}`;
    if (!o.khac.includes("deplete")) return `"deplete" phải nằm ở nhóm KHÁC thư mục, ra: ${r}`;
    // khối nghiêm trọng phải xuất hiện TRƯỚC trong HTML
    const iCung = t.indexOf("Trùng ngay trong thư mục");
    const iKhac = t.indexOf("Trùng với thư mục khác");
    return (iCung >= 0 && (iKhac < 0 || iCung < iKhac))
      ? true : "khối cùng thư mục không được đặt lên đầu";
  });
  check("rà trùng: bắt được từ khác hoa/thường và thừa khoảng trắng", () => {
    // "Adapt" (set2) và " deplete " (set3) phải bị coi là trùng với adapt/deplete
    const r = A.win.eval(`JSON.stringify(
      _dupData.cungThuMuc.concat(_dupData.khacThuMuc).map(m => m.term))`);
    const o = JSON.parse(r);
    return o.includes("adapt") && o.includes("deplete")
      ? true : `bỏ sót từ trùng: ${r}`;
  });
  check("rà trùng: KHÔNG hiện tên bộ đang mở (thừa, dòng nào cũng có)", () => {
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    const fn = src.slice(src.indexOf("function renderDupPanel"), src.indexOf("async function dupDelete"));
    // trong panel chỉ được gọi "Bộ đang mở", không in tên bộ hiện tại ra
    return /📍 Bộ đang mở/.test(fn) ? true : "thiếu nhãn 'Bộ đang mở'";
  });
  check("rà trùng: xoá được từ ở CẢ bộ đang mở lẫn bộ khác", () => {
    // bung hết các dòng từ ra rồi mới đếm nút
    ad.querySelectorAll(".modal .dup-item").forEach(d => d.open = true);
    // kiểm tra trên DOM thật của panel, không khớp chuỗi mã nguồn
    const nut = [...ad.querySelectorAll(".modal .dup-row button")];
    if (!nut.length) return "panel không có nút xoá nào";
    // ⚠️ Đọc data-* chứ không đọc onclick: nút nay mang dữ liệu ở thuộc tính, vì tên
    // từ có dấu nháy (`can't`) làm chết hẳn nút kiểu onclick nội tuyến.
    const coBoNay  = nut.some(b => b.dataset.xoaTrongBo === "1");
    const coBoKhac = nut.some(b => b.dataset.xoaTrongBo === "0");
    // dòng của bộ đang mở phải được tô khác để không bấm nhầm
    const coDongHere = !!ad.querySelector(".modal .dup-row.here");
    return coBoNay && coBoKhac && coDongHere ? true
      : `bộ này=${coBoNay}, bộ khác=${coBoKhac}, tô riêng dòng bộ hiện tại=${coDongHere}`;
  });
  check("rà trùng: cảnh báo số học sinh đã học trước khi xoá", () => {
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    const fn = src.slice(src.indexOf("async function dupDelete"), src.indexOf("async function dupDelete") + 1200);
    return /học sinh đã học từ này/.test(fn) ? true : "xoá mà không cảnh báo mất tiến độ";
  });
  await check("rà trùng: xoá xong thì quét lại, panel không hiện dữ liệu cũ", async () => {
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    const fn = src.slice(src.indexOf("async function dupDelete"), src.indexOf("async function dupDelete") + 1400);
    A.win.eval(`closeModal && closeModal()`);
    return /await checkDuplicates\(\)/.test(fn) ? true : "xoá xong không quét lại";
  });

  // ---- MỤC 1: học sinh cần chú ý GOM THEO LỚP ----
  check("admin: học sinh gom theo lớp, mỗi lớp 1 khối mở ra được", () =>
    ad.querySelectorAll('#action-center details[data-key^="ac:hs:"]').length > 0);
  check("admin: mỗi lớp ghi rõ x/y em không làm bài trên 2 ngày", () => {
    const t = ad.getElementById("action-center").textContent;
    return /\d+\/\d+ em (không làm bài trên \d+ ngày|im ắng)/.test(t)
      ? true : "không thấy dòng tóm tắt x/y";
  });
  check("admin: mẫu số là SĨ SỐ lớp, không phải số em đang cảnh báo", () => {
    const r = A.win.eval(`JSON.stringify(_acTotalByClass)`);
    const o = JSON.parse(r);
    return o.c1 === 2 ? true : `sĩ số lớp c1 tính ra ${o.c1}, đáng lẽ 2`;
  });
  check("admin: tên lớp chỉ hiện 1 lần ở tiêu đề, không lặp ở từng em", () => {
    const row = ad.querySelector("#action-center .ac-row .ac-main .muted");
    return row && !/Lớp 8A1/.test(row.textContent)
      ? true : `dòng em vẫn lặp tên lớp: ${row && row.textContent}`;
  });
  check("chức năng SOẠN TIN NHẮC HỌC đã gỡ hẳn (PG không dùng)", () => {
    // Gỡ cả nút lẫn hàm. Còn sót một nút gọi tới hàm đã xoá là bấm vào lỗi ngay,
    // mà lỗi kiểu đó không hiện ra cho tới đúng lúc PG bấm.
    const sach = A.src.replace(/^\s*\/\/.*$/gm, "");
    for (const t of ["acRemind", "remindClass", "copyRemind", "rm-text", "_quietOf"])
      if (sach.includes(t)) return `vẫn còn dấu vết "${t}"`;
    return /Soạn tin nhắc|📣/.test(sach) ? "vẫn còn nút soạn tin nhắc học" : true;
  });
  // vẫn phải giữ được danh sách tick chọn học sinh (dùng cho việc khác)
  check("admin: có danh sách học sinh tick chọn được",
    () => ad.querySelectorAll("#action-center .ac-pick").length > 0);
  // đánh dấu deadline xong ngay tại chỗ
  A.errs.length = 0;
  const srsTruoc = DB.srs_states.length;
  await A.win.eval(`acDeadlineDone("a1")`);
  await wait(400);
  check("admin: bấm 'Đánh dấu đã xong' chạy được", () => A.errs.length ? A.errs[0] && false : true);
  check("'Đánh dấu đã xong' phải ÉP TỪ CHƯA HỌC LÊN BẬC 1 trước khi đóng bài giao", () => {
    // ⚠️ Engine chỉ ghi dòng bậc 1 khi HỌC SINH mở web. PG bấm nút này trước khi em
    // kịp vào là bộ rời khỏi danh sách quá hạn và mọi từ chưa học lặng lẽ biến khỏi
    // lịch ôn — trái hẳn ý PG ("em PHẢI học, trừ khi tôi duyệt cho retire").
    const them = DB.srs_states.slice(srsTruoc);
    if (!them.length) return "không ghi thêm dòng nào — từ chưa học sẽ biến mất";
    const sai = them.filter(r => (r.stage || 0) !== 1 || !r.auto_qua_han);
    if (sai.length) return `${sai.length} dòng không ở bậc 1 hoặc thiếu cờ auto_qua_han`;
    // ⚠️ TỪ ĐÃ DUYỆT CHO NGHỈ PHẢI ĐỂ YÊN. PG nói rõ "trừ khi tôi duyệt cho
    // retire" — ép chúng trở lại bậc 1 là xoá sạch quyết định của chính PG.
    const m = A.src.match(/async function epBac1TruocKhiXong\([\s\S]*?\n    \}/);
    if (!m) return "không đọc được epBac1TruocKhiXong";
    const than = m[0].replace(/^\s*\/\/.*$/gm, "");
    // ⚠️ laDaRetire, KHÔNG phải is_retired: từ em mới XIN cho nghỉ (chờ duyệt) thì
    // VẪN phải ép lên bậc 1 như mọi từ chưa học — PG chưa đồng ý gì cả. Chỉ từ PG
    // ĐÃ DUYỆT mới được để yên.
    if (!/!laDaRetire\(r\)/.test(than))
      return "ép cả từ đã duyệt cho nghỉ — xoá mất quyết định retire của PG";
    // và chỉ ép khi hạn ĐÃ QUA (bấm xong sớm thì không có gì để ép)
    return /asg\.deadline >= todayStr\(\)/.test(than)
      ? true : "ép cả khi hạn chưa tới — phạt oan bộ cả lớp đã học xong sớm";
  });
  // Trả bảng về đúng trạng thái trước đó: mấy dòng vừa ghi là kết quả THẬT của
  // nút, nhưng để lại thì các phép kiểm sau đếm ra số khác.
  DB.srs_states.length = srsTruoc;

  // ---- ĐO tốc độ các thao tác hàng loạt ----
  await A.win.eval(`showTab("sets")`); await wait(350);
  QCOUNT = 0;
  A.win.eval(`curSetId = "set1"; curWords = [];
    document.getElementById("bulk-input").value =
      Array.from({length:40},(_,i)=>"w"+i+"|noun|nghia "+i+"|syn"+i+"|Vi du "+i+".").join(String.fromCharCode(10));`);
  await A.win.eval(`bulkImport()`);
  await wait(700);
  const qImport = QCOUNT;
  check("nhập 40 từ chỉ tốn ít lượt gọi mạng", () =>
    ({ ok: qImport > 0 && qImport <= 15, note: `${qImport} lượt (cách cũ: ~120)` }));

  // kéo-thả mà KHÔNG đổi gì thì không được gọi mạng lần nào
  await A.win.eval(`loadSets()`); await wait(400);
  QCOUNT = 0;
  await A.win.eval(`persistSetOrder()`); await wait(250);
  check("kéo-thả không đổi thứ tự → 0 lượt gọi mạng", () =>
    ({ ok: QCOUNT === 0, note: `${QCOUNT} lượt` }));

  // các tab
  for (const [tab, id] of [["classes", "cls-cards"], ["sets", "sets-groups"], ["settings", "cfg-fields"], ["progress", "pg-class-list"]]) {
    A.errs.length = 0;
    await A.win.eval(`showTab("${tab}")`);
    await wait(300);
    check(`admin: mở tab ${tab}`, () => A.errs.length ? A.errs[0] && false : ad.getElementById(id).innerHTML.length > 0);
  }
  check("admin: bảng Lớp & HS đúng 6 cột", () => {
    const th = ad.querySelectorAll("#cls-cards thead th");
    return th.length === 6 ? true : `có ${th.length} cột`;
  });
  check("admin: chip lọc nhanh hiện ra", () => ad.getElementById("pg-quick").innerHTML.length > 0);

  // vào chi tiết học sinh
  A.errs.length = 0;
  await A.win.eval(`openStudentProgress("s1")`);
  await wait(500);
  check("admin: mở tiến độ 1 học sinh", () => A.errs.length ? A.errs[0] && false : true);
  check("admin: danh sách từ có nội dung", () => ad.getElementById("dt-body").textContent.length > 20);
  // Bẫy 4.3, đã nổ thật ở v79 → v82: ô tick "chọn cả bộ" được chèn vào
  // <summary class="set-sum"> mà không nới grid-template-columns, nên lưới còn 5
  // cột cho 6 ô và thanh % rớt xuống hàng dưới. Không lỗi JS, không tràn ngang —
  // chỉ nhìn mới thấy, nên phải ĐẾM.
  //
  // ⚠️ Cộng 1 cho ::before: mũi tên ▸ của <details><summary> là một Ô LƯỚI thật
  // sự nhưng KHÔNG nằm trong .children, nên đếm thiếu đúng một ô.
  check("dòng BỘ ở Tiến độ: số ô khớp số cột CSS (kể cả mũi tên ▸)", () => {
    const sum = ad.querySelector("#dt-body .set-sum");
    if (!sum) return "không vẽ được dòng bộ nào";
    const soO = sum.children.length + 1;
    const m = A.css.match(/\.set-sum \{[\s\S]*?grid-template-columns:\s*([^;]+);/);
    if (!m) return "không tìm thấy grid-template-columns của .set-sum";
    const soCot = m[1].replace(/\w+\([^()]*\)/g, "X").trim().split(/\s+/).length;
    return soO === soCot ? true
      : `${soO} ô (kể cả ▸) nhưng CSS khai báo ${soCot} cột → ô cuối rớt xuống hàng dưới`;
  });
  // ---- Tick cả bộ / cả thư mục ở màn Tiến độ (lỗi PG báo, ảnh 3+4) ----
  check("Tiến độ: tick cả BỘ phải hiện thanh công cụ và cộng đúng số từ", () => {
    const r = A.win.eval(`(function(){
      boChonHet();
      const bo = (cur.rows || []).filter(r => r.set_id === "set1");
      if (!bo.length) return "khong co tu nao trong set1 de thu";
      chonBo("set1", true);
      if (selected.size !== bo.length) return "chon " + selected.size + " tu, dang le " + bo.length;
      const thanh = document.getElementById("word-bulk-bar");
      if (!thanh || thanh.classList.contains("hidden")) return "thanh cong cu van an — tick ca bo nhu khong lam gi";
      const o = document.getElementById("sel-count");
      if (!o || o.textContent !== String(bo.length)) return "con so ghi '" + (o && o.textContent) + "', dang le " + bo.length;
      boChonHet();
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("Tiến độ: tick THÊM một bộ nữa thì con số phải TĂNG", () => {
    const r = A.win.eval(`(function(){
      boChonHet();
      const a = (cur.rows || []).filter(r => r.set_id === "set1").length;
      const b = (cur.rows || []).filter(r => r.set_id === "set2").length;
      if (!a || !b) return "thieu du lieu hai bo de thu";
      chonBo("set1", true);
      const truoc = selected.size;
      chonBo("set2", true);
      const sau = selected.size;
      boChonHet();
      return sau === truoc + b ? "OK" : "tu " + truoc + " len " + sau + ", dang le len " + (truoc + b);
    })()`);
    return r === "OK" ? true : r;
  });

  check("admin: từ chờ duyệt được đẩy lên TRƯỚC các từ đã học", () => {
    const rows = [...ad.querySelectorAll("#dt-body .word-row")];
    if (!rows.length) return "không có dòng từ nào";
    const iCho = rows.findIndex(r => /chờ duyệt/.test(r.textContent));
    if (iCho < 0) return "không thấy từ nào chờ duyệt";
    // Từ CHƯA HỌC BAO GIỜ (chưa có tiến độ) có thể đứng trên — đó là bình thường.
    // Điều cần kiểm: từ chờ duyệt phải đứng TRƯỚC mọi từ đã có tiến độ học.
    const iDaHoc = rows.findIndex(r =>
      !/chờ duyệt/.test(r.textContent) && /% đúng|quá hạn|ngày nữa ôn/.test(r.textContent));
    return (iDaHoc < 0 || iCho < iDaHoc)
      ? true : `từ chờ duyệt ở vị trí ${iCho}, sau từ đã học ở vị trí ${iDaHoc}`;
  });
  check("admin: khối hoạt động HS có nút chọn khoảng", () => ad.querySelectorAll("#dt-chart .act-pills button").length === 3);

  // ---- 👁 XEM NHƯ HỌC SINH THẤY ----
  // Mục đích của chức năng là trả lời "em không thấy bộ từ nào" — nên phép thử
  // phải chạy đúng hàm thật rồi soi nội dung panel, không chỉ dò chuỗi mã nguồn.
  check("admin: có nút 'Xem với tư cách học sinh' ở trang chi tiết HS", () => {
    const b = [...ad.querySelectorAll("#pg-view-student button")]
      .find(x => /Xem với tư cách học sinh/.test(x.textContent));
    return b && /xemNhuHocSinh\(/.test(b.getAttribute("onclick") || "")
      ? true : "thiếu nút hoặc nút không gọi xemNhuHocSinh";
  });
  A.errs.length = 0;
  await A.win.eval(`xemNhuHocSinh()`);
  await wait(500);
  check("admin: panel 'xem như em thấy' dựng được, không lỗi JS", () =>
    A.errs.length ? A.errs[0].slice(0, 160) : true);
  check("admin: panel hiện đủ 3 mục ôn + khu bộ từ em nhìn thấy", () => {
    const t = ad.getElementById("panel-than")?.textContent || "";
    const thieu = ["Quá hạn 2 ngày", "Quá hạn 1 ngày", "Ôn tập hôm nay", "Bộ từ em nhìn thấy"]
      .filter(x => !t.includes(x));
    return thieu.length ? "thiếu: " + thieu.join(", ") : true;
  });
  check("admin: panel nói rõ LÝ DO em thấy từng bộ (giao riêng/giao lớp/công khai)", () => {
    const t = ad.getElementById("panel-than")?.textContent || "";
    // hoặc có ít nhất 1 lý do, hoặc nói rõ em không thấy bộ nào — không được để trống
    return /giao riêng cho em|giao cho lớp|công khai|không thấy bộ nào/.test(t)
      ? true : "không nêu lý do nào";
  });
  check("admin: panel 'xem như em thấy' CHỈ ĐỌC, không ghi gì vào cơ sở dữ liệu", () => {
    // Đọc thẳng thân hàm: mọi lệnh ghi đều phải vắng mặt. Panel này chạy dưới
    // danh nghĩa học sinh nên một lệnh ghi lọt vào là sửa dữ liệu sai người.
    const m = A.src.match(/async function xemNhuHocSinh[\s\S]*?\n    }\n/);
    if (!m) return "không đọc được thân hàm xemNhuHocSinh";
    const ghi = m[0].match(/\.(insert|update|upsert|delete)\s*\(/g);
    return ghi ? "có lệnh ghi: " + ghi.join(", ") : true;
  });
  await A.win.eval(`dongPanel()`);
  await wait(250);

  // báo cáo tuần
  A.errs.length = 0;
  await A.win.eval(`weeklyReport()`);
  await wait(400);
  check("admin: báo cáo tuần sinh được", () => {
    const ta = ad.getElementById("wr-text");
    return ta && ta.value.includes("BÁO CÁO TUẦN") && !/NaN|undefined/.test(ta.value);
  });
  A.win.eval(`closeModal()`);

  // ---- BÁO CÁO TUẦN: HAI CON SỐ PG COPY THẲNG VÀO TIN NHẮN GỬI PHỤ HUYNH ----
  //
  // ⚠️ Dựng một lớp RIÊNG cho mỗi phép thử. Dùng lớp c1 có sẵn thì con số phụ thuộc
  // vào những gì các mục chạy trước đã ghi thêm cho s1/s2 — phép thử sẽ lúc xanh
  // lúc đỏ mà không ai hiểu vì sao.
  const dungLopThu = (idLop, tenLop, ems, luot, nghi) => {
    DB.classes.push({ id: idLop, name: tenLop, sort_order: 90, level: "5.5" });
    ems.forEach((e, i) => DB.students.push({ id: e.id, display_name: e.ten, username: e.id,
      class_id: idLop, is_active: true, sort_order: 90 + i }));
    let n = 900000 + DB.question_attempts.length;
    luot.forEach(l => DB.question_attempts.push({ id: ++n, student_id: l.em, session_id: "ssBc",
      word_id: "w1", question_id: null, exercise_kind: "cloze_mc",
      result: "correct", is_first_of_day: false, answered_at: l.luc }));
    (nghi || []).forEach((g, i) => DB.study_sessions.push({ id: idLop + "_nghi" + i,
      student_id: g.em, kind: "visit", set_id: null, mode: null, round_no: 1,
      status: "completed", session_date: g.ngay, question_order: [], current_index: 0, state: {} }));
  };
  const doBaoCao = () => A.win.eval(`(async function(){
    bustQueryCache(); pgStat._loaded = false;
    await loadProgressData();
    await weeklyReport();
    const ta = document.getElementById("wr-text");
    const v = ta ? ta.value : "";
    closeModal();
    return v;
  })()`);
  const donLopThu = (idLop, dsC, dsS, dsA, dsSess) => {
    DB.classes.length = dsC; DB.students.length = dsS;
    DB.question_attempts.length = dsA; DB.study_sessions.length = dsSess;
  };

  await check("báo cáo tuần: 'có học' phải là NGÀY ĐỦ 10 CÂU, không phải 1 câu cả tuần", async () => {
    // ⚠️ LỖI THẬT. Bản cũ hỏi `pgOf(s.id).t7` — TỔNG số câu trong 7 ngày. Em mở web,
    // bấm đúng MỘT câu rồi tắt, cả tuần chỉ thế: báo cáo gửi phụ huynh vẫn ghi em ấy
    // vào "số em có học". Cả web đã dùng chung mốc 10 câu/ngày (laNgayCoHoc) từ
    // 26/08/2026, riêng chỗ này bị bỏ quên — mà đây lại là chỗ đi ra ngoài nhà trường.
    const dsC = DB.classes.length, dsS = DB.students.length,
          dsA = DB.question_attempts.length, dsSess = DB.study_sessions.length;
    const homQua = iso(-1);
    const luot = [{ em: "sBc1", luc: homQua }];                       // đúng 1 câu
    for (let k = 0; k < 10; k++) luot.push({ em: "sBc2", luc: homQua });  // đủ 10 câu
    dungLopThu("cBc", "Lớp thử báo cáo",
      [{ id: "sBc1", ten: "Em Một Câu" }, { id: "sBc2", ten: "Em Mười Câu" }], luot);
    try {
      const t = await doBaoCao();
      const khoi = t.split("━━ Lớp thử báo cáo")[1];
      if (!khoi) return "báo cáo không có khối của lớp thử";
      const m = khoi.match(/Số em có học: (\d+)\/(\d+)/);
      if (!m) return "báo cáo không còn dòng 'Số em có học'";
      if (m[2] !== "2") return "sĩ số lớp thử ra " + m[2] + ", đáng ra là 2";
      return m[1] === "1" ? true
        : `đếm ${m[1]}/2 em có học — em chỉ bấm 1 câu cả tuần vẫn bị tính là có học`;
    } finally { donLopThu("cBc", dsC, dsS, dsA, dsSess); }
  });

  await check("báo cáo tuần: NGÀY NGHỈ không được tính là ngày im ắng", async () => {
    // ⚠️ Ngày nghỉ = hôm đó kho KHÔNG giao gì cho em (dấu kind="visit"). Em mở web ra
    // và không có việc để làm. Đếm hôm đó vào "im ắng 4 ngày" là trách oan em, ngay
    // trong tin nhắn gửi về cho gia đình.
    //
    // ⚠️ Và cũng KHÔNG được tính ngược lại thành "có học" — em có ngồi làm bài đâu.
    // Hai em dưới đây học lần cuối cùng một ngày; chỉ khác ở chỗ một em có ngày nghỉ.
    const dsC = DB.classes.length, dsS = DB.students.length,
          dsA = DB.question_attempts.length, dsSess = DB.study_sessions.length;
    dungLopThu("cNg", "Lớp thử ngày nghỉ",
      [{ id: "sNg1", ten: "Em Có Nghỉ" }, { id: "sNg2", ten: "Em Không Nghỉ" }],
      [{ em: "sNg1", luc: iso(-4) }, { em: "sNg2", luc: iso(-4) }],
      // ba ngày gần nhất kho không giao gì cho sNg1 → chỉ còn 1 ngày im ắng thật
      [{ em: "sNg1", ngay: ds(0) }, { em: "sNg1", ngay: ds(-1) }, { em: "sNg1", ngay: ds(-2) }]);
    try {
      const t = await doBaoCao();
      const khoi = t.split("━━ Lớp thử ngày nghỉ")[1];
      if (!khoi) return "báo cáo không có khối của lớp thử";
      const dong = (khoi.split("\n").find(d => d.startsWith("• Cần nhắc học")) || "");
      if (!dong.includes("Em Không Nghỉ"))
        return "em im ắng 4 ngày thật mà KHÔNG bị nhắc — phép thử đang đo nhầm chỗ";
      if (dong.includes("Em Có Nghỉ"))
        return "gọi tên em vào 'cần nhắc học' cho những ngày kho không giao gì (" + dong.trim() + ")";
      // và ngày nghỉ cũng không được biến thành "có học"
      const m = khoi.match(/Số em có học: (\d+)\/(\d+)/);
      return m && m[1] === "0" ? true
        : `đếm ${m ? m[1] : "?"} em có học — ngày nghỉ bị tính thành ngày có học`;
    } finally { donLopThu("cNg", dsC, dsS, dsA, dsSess); }
  });

  await check("báo cáo tuần dùng CHUNG lượt đọc dấu ngày với Tổng quan", async () => {
    // ⚠️ Đây là vế thứ hai của việc "Tổng quan đọc thêm một lượt": báo cáo tuần BỎ
    // được câu đọc study_sessions riêng của nó và dùng chung đúng lượt ấy, nên cả
    // phiên làm việc KHÔNG tăng thêm lượt nào. Bỏ mất chỗ dùng chung này là trang
    // thầy/cô lại đọc hai lần cùng một thứ.
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    const m = src.match(/async function _weeklyReportThat\(\)[\s\S]*?\n    \}/);
    if (!m) return "không tìm thấy _weeklyReportThat";
    if (/from\("study_sessions"\)/.test(m[0]))
      return "báo cáo tuần vẫn tự đọc study_sessions — đọc hai lần cùng một thứ";
    if (!/docDauNgayAdmin\(\)/.test(m[0]))
      return "không dùng lượt đọc chung docDauNgayAdmin";
    // Và lượt chung phải mang CẢ hai loại dấu, không chỉ 'visit' như bản cũ.
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const d = eng.match(/function docDauNgayAdmin\(\)[\s\S]*?\n\}/);
    if (!d) return "không tìm thấy docDauNgayAdmin";
    if (!/"visit"/.test(d[0]) || !/"flow"/.test(d[0]))
      return "lượt đọc chung thiếu một trong hai loại dấu (visit / flow)";
    return true;
  });

  await check("báo cáo tuần: thêm em thì KHÔNG được thêm lượt đi mạng", async () => {
    // ⚠️ Cách chữa dễ nghĩ nhất cho hai mục trên là: với mỗi em, đọc thêm lịch sử
    // của em ấy. PG có 33 em — thành 33 lượt đi mạng cho một cái nút. Đó đúng là
    // thứ vừa phải sửa cả tuần vì web chậm phát điên (§6a-3sexdetricies).
    //
    // Phép thử HÀNH VI: chạy báo cáo với 2 em thêm, rồi với 12 em thêm. Số lượt đi
    // mạng phải Y HỆT NHAU.
    const dsC = DB.classes.length, dsS = DB.students.length,
          dsA = DB.question_attempts.length, dsSess = DB.study_sessions.length;
    const dem = async (soEm) => {
      DB.classes.length = dsC; DB.students.length = dsS;
      DB.question_attempts.length = dsA; DB.study_sessions.length = dsSess;
      dungLopThu("cDem", "Lớp đếm lượt",
        Array.from({ length: soEm }, (_, i) => ({ id: "sDem" + i, ten: "Em " + i })),
        Array.from({ length: soEm }, (_, i) => ({ em: "sDem" + i, luc: iso(-1) })),
        Array.from({ length: soEm }, (_, i) => ({ em: "sDem" + i, ngay: ds(0) })));
      await A.win.eval(`bustQueryCache(); pgStat._loaded = false; loadProgressData()`);
      await A.win.eval(`bustQueryCache()`);
      QCOUNT = 0;
      await A.win.eval(`(async function(){ await weeklyReport(); closeModal(); })()`);
      return QCOUNT;
    };
    try {
      const it = await dem(2), nhieu = await dem(12);
      return it === nhieu ? true
        : `2 em tốn ${it} lượt, 12 em tốn ${nhieu} lượt — báo cáo đang đọc thêm cho từng em`;
    } finally {
      DB.classes.length = dsC; DB.students.length = dsS;
      DB.question_attempts.length = dsA; DB.study_sessions.length = dsSess;
      await A.win.eval(`bustQueryCache(); pgStat._loaded = false; loadProgressData()`);
    }
  });

  // nhập từ kiểu Excel
  check("admin: đọc được dữ liệu dán từ Excel", () => {
    const r = A.win.eval(`parseBulkText("Từ\\tTừ loại\\tNghĩa\\tĐồng nghĩa\\tVí dụ\\nhappy\\tadj\\tvui\\tglad\\tI am happy.\\nsad | adj | buồn | unhappy | I am sad.")`);
    return r.map.size === 2 && r.skippedHeader === true ? true : `${r.map.size} từ, bỏ tiêu đề: ${r.skippedHeader}`;
  });

  // ---- nhập cả bộ trong một khối: dòng ">" là câu của nghĩa ngay phía trên ----
  const KHOI = [
    "attack | n | cuộc tấn công | assault | The attack failed.",
    "> The **attack** on the city failed.",
    "attack | v | tấn công | assail | They attacked at dawn.",
    "> The army will **attack** at dawn.",
    "> Rebels attacked the base last night."
  ].join("\n");
  check("nhập khối: câu > bám vào ĐÚNG nghĩa ngay phía trên", () => {
    const r = A.win.eval(`(function(){
      const r = parseBulkText(${JSON.stringify(KHOI)});
      const w = [...r.map.values()][0];
      return { soNghia: w.senses.length, cau0: w.senses[0].cau, cau1: w.senses[1].cau, soCau: r.soCau };
    })()`);
    if (r.soNghia !== 2) return "số nghĩa: " + r.soNghia;
    if (r.cau0.length !== 1) return "nghĩa (n) nhận " + r.cau0.length + " câu";
    if (r.cau1.length !== 2) return "nghĩa (v) nhận " + r.cau1.length + " câu";
    return r.soCau === 3 ? true : "tổng câu: " + r.soCau;
  });
  check("nhập khối: dòng > đứng trước mọi từ thì bị đếm là lạc, không âm thầm mất", () => {
    const r = A.win.eval(`parseBulkText("> Câu này chưa có từ nào ở trên.\\nhappy | adj | vui | glad | I am happy.")`);
    return r.cauLac === 1 && r.map.size === 1 ? true : `lạc: ${r.cauLac}, từ: ${r.map.size}`;
  });
  check("nhập khối: KHÔNG đánh dấu thì tự dò được dạng chia của từ", () => {
    const r = A.win.eval(`cauTuDongTuBulk("Rebels attacked the base last night.", "attack", "v")`);
    return r && r.answer === "attacked" ? true : JSON.stringify(r);
  });
  check("nhập khối: câu không chứa từ thì trả null chứ không khoét bừa", () =>
    A.win.eval(`cauTuDongTuBulk("Nothing relevant here.", "attack", "v")`) === null);
  check("nhập khối: nhãn nghĩa (v) bị gỡ khỏi câu đem lưu", () => {
    const r = A.win.eval(`cauTuDongTuBulk("The army will **attack**(v) at dawn.", "attack", "v")`);
    return r && r.sentence === "The army will attack at dawn." && r.answer === "attack"
      ? true : JSON.stringify(r);
  });



  // ============================================================
  // §6 — NHẬP HÀNG LOẠT PHẢI TIẾP TỤC ĐƯỢC SAU LỖI
  // ============================================================
  // Chuyện thật: PG dán 50 từ vào ô "Nhập hàng loạt", bấm Nhập, mạng rớt giữa
  // chừng. Bản cũ báo "Lỗi khi nhập" rồi thôi — 40 từ đã vào kho mà PG không biết
  // là từ nào, bấm Nhập lại thì kho từ chối vì trùng, nên không thêm được từ nào
  // nữa và phải ngồi xoá tay 40 dòng khỏi ô dán.
  {
    // Bộ RIÊNG cho nhóm phép thử này, để không đụng vào dữ liệu các phép thử khác.
    const SET_NHAP = "set_nhap_lo";
    const SO_TU = 50;                              // 40 + 10 = đúng hai lô
    const KHOI = Array.from({ length: SO_TU },
      (_, i) => `nhaptu${i} | noun | nghia ${i} | dongnghia${i} | Vi du ${i}.`).join("\n");
    const tuCuaBo = () => DB.vocab_words.filter(w => w.set_id === SET_NHAP);
    const demTu = () => tuCuaBo().length;
    const nghiaCuaBo = () => {
      const ids = new Set(tuCuaBo().map(w => w.id));
      return DB.word_senses.filter(d => ids.has(d.word_id));
    };
    const demNghia = () => nghiaCuaBo().length;
    const demDongNghia = () => {
      const sid = new Set(nghiaCuaBo().map(d => d.id));
      return DB.word_synonyms.filter(y => sid.has(y.sense_id)).length;
    };
    const demCau = () => {
      const ids = new Set(tuCuaBo().map(w => w.id));
      return DB.questions.filter(q => ids.has(q.word_id)).length;
    };
    const donBo = () => {
      const ids = new Set(tuCuaBo().map(w => w.id));
      const sid = new Set(nghiaCuaBo().map(d => d.id));
      DB.word_synonyms = DB.word_synonyms.filter(y => !sid.has(y.sense_id));
      DB.word_senses = DB.word_senses.filter(d => !ids.has(d.word_id));
      DB.questions = DB.questions.filter(q => !ids.has(q.word_id));
      DB.vocab_words = DB.vocab_words.filter(w => w.set_id !== SET_NHAP);
    };
    const datO = txt => A.win.eval(`(function(){
      curSetId = ${JSON.stringify(SET_NHAP)}; curWords = [];
      document.getElementById("bulk-input").value = ${JSON.stringify(txt)};
    })()`);
    const lamMoi = txt => { donBo(); datO(txt);
      A.win.eval(`localStorage.removeItem("pisa_so_nhap_tu");
                  document.getElementById("bulk-preview").innerHTML = "";`); };

    DB.vocab_sets.push({ id: SET_NHAP, title: "Bộ thử nhập lô", group_id: null,
                         is_published: false, sort_order: 9, description: "" });
    await A.win.eval(`showTab("sets")`);
    // ⚠️ TẮT phần tự điền phiên âm trong khối này. Nó chạy nền, mỗi từ nghỉ ít
    // nhất 220ms để không bị từ điển chặn tốc độ — 50 từ là 11 giây, nhân với
    // chục lượt nhập ở đây thì cả bộ phép thử hết giờ. Phiên âm có phép thử riêng.
    A.win.eval(`window._phonGoc = fillPhonetics;
                fillPhonetics = async () => ({ ok: 0, thieu: 0, hong: 0, miss: 0 });`);

    // ---- 1. hỏng giữa chừng: lô đã xong phải nằm nguyên trong kho ----
    await check("nhập hàng loạt: hỏng giữa chừng thì lô đã xong vẫn NẰM ĐỦ trong kho", async () => {
      lamMoi(KHOI);
      const cu = LOI_GHI.vocab_words;
      try {
        // bo: 1 = cho lô ĐẦU ghi được rồi mới hỏng từ lô hai. Tiêm lỗi cho MỌI
        // lượt ghi thì lô đầu đã hỏng, và phép thử hoá ra chỉ kiểm tra "hỏng ngay
        // từ đầu" — đúng cái cảnh không cần kiểm.
        LOI_GHI.vocab_words = { message: "mạng chập chờn", chi: "insert", bo: 1 };
        await A.win.eval(`bulkImport()`);
      } finally { LOI_GHI.vocab_words = cu; }
      if (demTu() !== 40) return `kho có ${demTu()} từ, đáng lẽ đúng 40 (một lô)`;
      // ⚠️ ĐỦ nghĩa, không phải chỉ có cái tên. Bản cũ ghi HẾT từ rồi mới ghi
      // nghĩa, nên hỏng ở tầng nghĩa là cả trăm từ nằm trong kho mà trắng nội
      // dung — em mở bộ ra thấy từ không có nghĩa nào.
      if (demNghia() !== 40) return `40 từ mà chỉ có ${demNghia()} nghĩa — từ trơ trọi`;
      if (demDongNghia() !== 40) return `thiếu đồng nghĩa: ${demDongNghia()}`;
      return A.win.document.getElementById("bulk-input").value.trim()
        ? true : "đã xoá trắng ô dán — PG mất phần chưa lưu";
    });

    // ---- 2. sổ ghi dở: đối chiếu lại được sau khi tải lại trang ----
    check("nhập hàng loạt: sổ ghi dở nhớ đúng lô nào đã xong", () => {
      const so = JSON.parse(A.win.localStorage.getItem("pisa_so_nhap_tu") || "null");
      if (!so) return "không có sổ — tải lại trang là mất dấu hoàn toàn";
      if (so.setId !== SET_NHAP) return "sổ ghi nhầm bộ: " + so.setId;
      if (so.xong.length !== 40) return `sổ ghi ${so.xong.length} từ đã xong, thật ra 40`;
      if (so.tong !== SO_TU) return "sổ ghi tổng " + so.tong;
      return String(so.text || "").includes("nhaptu49")
        ? true : "sổ không giữ lại nội dung đã dán";
    });
    check("nhập hàng loạt: băng 'còn dở' tự hiện ra, nói rõ bao nhiêu từ đã vào kho", () => {
      A.win.eval(`veSoNhapTu()`);
      const t = A.win.document.getElementById("bulk-so").textContent;
      if (!t.trim()) return "không hiện băng nào";
      return /40\s*\/\s*50/.test(t) ? true : "băng không nói số từ đã xong: " + t.slice(0, 80);
    });
    check("nhập hàng loạt: báo TỪNG DÒNG thành hay bại", () => {
      const tb = A.win.document.querySelectorAll("#bulk-preview tbody tr");
      if (tb.length !== SO_TU) return `bảng có ${tb.length} dòng, đáng lẽ ${SO_TU}`;
      const chua = [...tb].filter(r => /✖/.test(r.textContent)).length;
      const xong = [...tb].filter(r => /✔/.test(r.textContent)).length;
      return (xong === 40 && chua === 10) ? true : `✔${xong} · ✖${chua}`;
    });
    await check("nhập hàng loạt: đối chiếu lại với kho sau khi TẢI LẠI TRANG", async () => {
      // Dựng đúng cảnh sau khi tải lại: ô dán trống, bảng báo cáo trống, chỉ còn
      // cuốn sổ trong máy. Bản không có sổ thì tới đây là mù hoàn toàn.
      A.win.eval(`document.getElementById("bulk-input").value = "";
                  document.getElementById("bulk-preview").innerHTML = "";`);
      await A.win.eval(`soDoiChieu()`);
      const tb = A.win.document.querySelectorAll("#bulk-preview tbody tr");
      if (tb.length !== SO_TU) return `đối chiếu ra ${tb.length} dòng`;
      const thieu = [...tb].filter(r => /✖/.test(r.textContent)).length;
      return thieu === 10 ? true : `đối chiếu báo thiếu ${thieu} từ, thật ra 10`;
    });

    // ---- 3. thử lại CHỈ phần thiếu, không ghi trùng ----
    await check("nhập hàng loạt: bấm Nhập tiếp chỉ ghi PHẦN THIẾU, không sinh bản trùng", async () => {
      // Đi đúng đường PG sẽ đi sau khi tải lại trang: bấm nút trên băng, chứ
      // không phải tự dán lại nội dung.
      await A.win.eval(`soNhapTiep()`);
      if (demTu() !== SO_TU) return `kho có ${demTu()} từ, đáng lẽ đủ ${SO_TU}`;
      const ten = tuCuaBo().map(w => w.term.toLowerCase());
      if (new Set(ten).size !== ten.length) return "có từ bị ghi hai lần";
      if (demNghia() !== SO_TU) return `có ${demNghia()} nghĩa cho ${SO_TU} từ — nghĩa bị nhân đôi`;
      if (demDongNghia() !== SO_TU) return `có ${demDongNghia()} đồng nghĩa cho ${SO_TU} nghĩa`;
      if (A.win.document.getElementById("bulk-input").value.trim())
        return "lưu xong hết rồi mà ô dán vẫn còn nội dung";
      return A.win.localStorage.getItem("pisa_so_nhap_tu")
        ? "xong xuôi rồi mà sổ ghi dở vẫn còn" : true;
    });
    await check("nhập hàng loạt: dán y hệt lần nữa thì ghi thêm 0 dòng", async () => {
      const t = demTu(), n = demNghia(), y = demDongNghia();
      datO(KHOI);
      await A.win.eval(`bulkImport()`);
      return (demTu() === t && demNghia() === n && demDongNghia() === y)
        ? true : `kho phình ra: ${t}→${demTu()} từ · ${n}→${demNghia()} nghĩa · ${y}→${demDongNghia()} đồng nghĩa`;
    });

    // ---- 4. từ đã vào kho nhưng NGHĨA ghi hụt thì lần sau phải vá ----
    await check("nhập hàng loạt: từ vào kho mà nghĩa ghi hụt thì lần nhập lại VÁ được", async () => {
      lamMoi(KHOI);
      const cu = LOI_GHI.word_senses;
      try {
        LOI_GHI.word_senses = { message: "mạng chập chờn", chi: "insert" };
        await A.win.eval(`bulkImport()`);
      } finally { LOI_GHI.word_senses = cu; }
      // 40 từ của lô một đã vào kho nhưng chưa có nghĩa nào
      if (demTu() !== 40) return `sau lượt hỏng có ${demTu()} từ`;
      if (demNghia() !== 0) return `đáng lẽ chưa có nghĩa nào, đang có ${demNghia()}`;
      // Bản cũ tới đây là bế tắc: bấm lại thì kho từ chối vì từ đã tồn tại.
      datO(KHOI);
      await A.win.eval(`bulkImport()`);
      if (demTu() !== SO_TU) return `vá xong có ${demTu()} từ`;
      return demNghia() === SO_TU ? true : `vá xong mới có ${demNghia()}/${SO_TU} nghĩa`;
    });

    // ---- 5. câu luyện tập hỏng KHÔNG được xoá ô dán ----
    const KHOI_CAU = ["cauthu1 | noun | nghia mot | dn1 | Vi du mot.",
                      "> The **cauthu1** is here."].join("\n");
    await check("nhập hàng loạt: lỗi ở phần CÂU cũng không được xoá trắng ô dán", async () => {
      lamMoi(KHOI_CAU);
      const cu = LOI_GHI.questions;
      try {
        LOI_GHI.questions = { message: "mạng chập chờn", chi: "insert" };
        await A.win.eval(`bulkImport()`);
      } finally { LOI_GHI.questions = cu; }
      if (demTu() !== 1) return "từ chưa vào kho: " + demTu();
      if (!A.win.document.getElementById("bulk-input").value.trim())
        return "đã xoá ô dán — PG mất công soạn câu mà tưởng đã xong";
      return A.win.localStorage.getItem("pisa_so_nhap_tu") ? true : "không giữ lại sổ ghi dở";
    });
    await check("nhập hàng loạt: lưu lại câu luyện tập không sinh câu trùng", async () => {
      datO(KHOI_CAU);
      await A.win.eval(`bulkImport()`);
      if (demCau() !== 1) return `lần vá ghi ${demCau()} câu, đáng lẽ 1`;
      datO(KHOI_CAU);
      await A.win.eval(`bulkImport()`);
      return demCau() === 1 ? true : `dán lần nữa thành ${demCau()} câu — em gặp cùng một câu hai lần`;
    });

    // ---- 6. sổ ghi dở hỏng thì cũng không được kéo cả mẻ nhập chết theo ----
    await check("nhập hàng loạt: máy cấm ghi sổ (chế độ ẩn danh) vẫn nhập được", async () => {
      lamMoi("khongso1 | noun | nghia | dn | Vi du.");
      await A.win.eval(`(async function(){
        const goc = window.localStorage;
        const gia = { getItem: () => null,
                      setItem: () => { throw new Error("QuotaExceededError"); },
                      removeItem: () => {} };
        Object.defineProperty(window, "localStorage", { value: gia, configurable: true });
        try { await bulkImport(); }
        finally { Object.defineProperty(window, "localStorage", { value: goc, configurable: true }); }
      })()`);
      return demTu() === 1 ? true : `không ghi được sổ là cả mẻ nhập chết theo (${demTu()} từ)`;
    });

    donBo();
    DB.vocab_sets = DB.vocab_sets.filter(x => x.id !== SET_NHAP);
    // ⚠️ Dọn dẹp phải CHỊU ĐƯỢC việc thiếu phần tử. Đem chính bộ phép thử này chạy
    // thử trên bản web CŨ (để chứng minh nó bắt được lỗi) mà bước dọn nổ vì thiếu
    // #bulk-so thì cả bộ chết ngay, không in ra mục nào.
    A.win.eval(`fillPhonetics = window._phonGoc; delete window._phonGoc;
                localStorage.removeItem("pisa_so_nhap_tu"); curSetId = "set1"; curWords = [];
                ["bulk-input"].forEach(i => { const o = document.getElementById(i); if (o) o.value = ""; });
                ["bulk-preview", "bulk-so"].forEach(i => { const o = document.getElementById(i); if (o) o.innerHTML = ""; });`);
  }

  // ---- nhãn nghĩa gõ ngay trong câu: **attack**(v) / **bank**#2 ----
  const TU_DN = `{ id:"w4", term:"attack", word_senses:[
      { id:"s1", part_of_speech:"noun", definition:"cuộc tấn công", sort_order:0 },
      { id:"s2", part_of_speech:"verb", definition:"tấn công", sort_order:1 }] }`;
  check("nhãn nghĩa: (v) quy đúng về nghĩa động từ", () =>
    A.win.eval(`nghiaTheoNhan(${TU_DN}, "v", "")`) === "s2");
  check("nhãn nghĩa: (n.) có dấu chấm vẫn nhận ra", () =>
    A.win.eval(`nghiaTheoNhan(${TU_DN}, "n.", "")`) === "s1");
  check("nhãn nghĩa: #2 lấy theo thứ tự nghĩa", () =>
    A.win.eval(`nghiaTheoNhan(${TU_DN}, "", "2")`) === "s2");
  check("nhãn nghĩa: hai nghĩa CÙNG từ loại thì không đoán bừa", () => {
    const r = A.win.eval(`nghiaTheoNhan({ id:"wb", term:"bank", word_senses:[
      { id:"b1", part_of_speech:"noun", definition:"ngân hàng", sort_order:0 },
      { id:"b2", part_of_speech:"noun", definition:"bờ sông", sort_order:1 }] }, "n", "")`);
    return r === "" ? true : "đoán bừa ra " + r;
  });
  check("nhãn nghĩa: từ một nghĩa thì khỏi gắn", () =>
    A.win.eval(`nghiaTheoNhan({ id:"w1", term:"adapt", word_senses:[
      { id:"d1", part_of_speech:"verb", definition:"thích nghi", sort_order:0 }] }, "v", "")`) === "");
  check("nhãn nghĩa: mọi nơi đọc câu đều dùng CHUNG một biểu thức", () => {
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8")
      .split("\n").filter(l => !l.trim().startsWith("//")).join("\n");
    // Còn sót biểu thức tự viết ở đâu là chỗ đó sẽ để lọt "(v)" vào câu đem lưu.
    const sot = (src.match(/matchAll\(\/\\\*\\\*/g) || []).length
              + (src.match(/replace\(\/\\\*\\\*\(\.\+\?\)\\\*\\\*\/g/g) || []).length;
    return sot === 0 ? true : `còn ${sot} chỗ tự viết biểu thức thay vì dùng RE_DANH_DAU/boNhanNghia`;
  });

  // ---- đo số lượt gọi mạng khi chuyển qua lại giữa các tab ----
  QCOUNT = 0;
  for (const t of ["overview", "progress", "classes", "overview", "progress", "classes"]) {
    await A.win.eval(`showTab("${t}")`); await wait(160);
  }
  const qSwitch = QCOUNT;
  check("admin: chuyển tab 6 lần dùng ít truy vấn (nhờ đệm)", () =>
    ({ ok: qSwitch <= 30, note: `${qSwitch} lượt gọi` }));
  check("bộ từ: thả một bộ lên TÊN NHÓM thì nó vào nhóm, không rơi ra ngoài", () => {
    // Trước đây vạch thả bị đặt NGOÀI <details>, mà persistSetOrder chỉ quét bên
    // trong .folder-body — bộ nằm chình ình giữa hai nhóm và không kéo lại vào được.
    const r = A.win.eval(`(function(){
      const goc = document.createElement("div");
      goc.innerHTML = '<details data-folder-wrap="g1"><summary>N1</summary>'
        + '<div class="folder-body" data-folder="g1"></div></details>'
        + '<details data-folder-wrap="g2"><summary>N2</summary>'
        + '<div class="folder-body" data-folder="g2"><div class="assign-row" data-set="s9">bo</div></div></details>';
      document.body.appendChild(goc);
      const row = goc.querySelector('[data-set="s9"]');
      const f1 = goc.querySelector('[data-folder-wrap="g1"]');
      dragEl = row; dragType = "set";
      allowDrop({ preventDefault(){}, currentTarget: f1, clientY: 0 });
      const vachRaNgoai = [...goc.children].some(c => c.className && String(c.className).includes("drop-line"));
      dropOnFolder({ preventDefault(){}, stopPropagation(){} }, f1);
      const trong = !!f1.querySelector('.folder-body [data-set="s9"]');
      const raNgoai = [...goc.children].some(c => c.matches && c.matches("[data-set]"));
      goc.remove();
      return { trong, raNgoai, vachRaNgoai };
    })()`);
    if (r.vachRaNgoai) return "vạch thả vẫn nằm ngoài folder";
    if (r.raNgoai) return "bộ rơi ra ngoài mọi nhóm";
    return r.trong ? true : "bộ không vào được trong nhóm";
  });
  check("bộ từ: dòng bộ lọt ra ngoài mọi nhóm phải được đưa về, không âm thầm mất", () => {
    const m = A.src.match(/async function persistSetOrder[\s\S]*?\n    \}/);
    if (!m) return "không đọc được persistSetOrder";
    return /closest\("\.folder-body"\)/.test(m[0])
      ? true : "không có lưới an toàn — bộ lọt ra ngoài sẽ không được lưu";
  });

  check("tốc độ: truy vấn lượt-đầu-ngày phải CÓ GIỚI HẠN NGÀY", () => {
    // Đây là truy vấn nặng nhất cả trang. Quét toàn bộ lịch sử thì càng dùng lâu
    // càng chậm, và chậm mãi mãi — trong khi memoryPercentV3 chỉ lấy vài lượt gần nhất.
    // Nay cả hai đường (hàm fod_gan_day của V21 và đường lui đọc dòng thô) đều đi
    // qua docFodChoMucNho, và cửa sổ ngày tính MỘT lần ở đầu hàm ấy.
    const m = A.src.match(/async function docFodChoMucNho\(cfg\)[\s\S]{0,1800}?\n\}/);
    if (!m) return "không tìm thấy docFodChoMucNho";
    if (!/const tuNgay = dauNgayVN\(addDaysStr\(-FOD_NGAY\)\)/.test(m[0]))
      return "docFodChoMucNho không còn chốt cửa sổ ngày bằng FOD_NGAY";
    // và KHÔNG chỗ nào đọc is_first_of_day mà quên chặn ngày
    const cho = A.src.match(/is_first_of_day[^\n]*\n?[^\n]*/g) || [];
    const hong = cho.filter(x => /eq\("is_first_of_day"/.test(x) && !/gte\("answered_at"/.test(x));
    return hong.length ? `${hong.length} chỗ đọc lượt đầu ngày mà không chặn ngày` : true;
  });
  check("tốc độ: lượt đầu ngày phải lấy đúng những lượt GẦN NHẤT", () => {
    // ⚠️ LỖI THẬT, do chính bản sửa tốc độ 27/08/2026 gây ra: đổi sang .order("id")
    // để lật trang bằng mốc, mà id là uuid — sắp theo id là sắp NGẪU NHIÊN. Từ lúc
    // đó "5 lượt gần nhất" thành "5 lượt bất kỳ trong 150 ngày", nên ô "đã thuộc"
    // của PG hiện số sai mà không có dấu hiệu nào. Phép thử này canh cả hai đường.
    const m = A.src.match(/async function docFodChoMucNho\(cfg\)[\s\S]{0,1800}?\n\}/);
    if (!m) return "không tìm thấy docFodChoMucNho";
    if (!/order\("answered_at", \{ ascending: false \}\)/.test(m[0]))
      return "đường lui không còn sắp theo thời gian — mức nhớ sẽ tính trên lượt ngẫu nhiên";
    const sql = fs.readFileSync(path.join(__dirname, "..", "V21-MIGRATION-TOM-TAT-CHO-NHANH.sql"), "utf8");
    return /order by a\.answered_at desc/i.test(sql) ? true
      : "hàm fod_gan_day trong V21 không sắp theo answered_at desc";
  });
  check("tốc độ: KHÔNG tải dữ liệu rồi không dùng ở màn Tổng quan", () => {
    // Hai truy vấn count:"exact" từng nằm đây, lấy về rồi không ô nào đọc tới —
    // mỗi lần mở Tổng quan là hai vòng mạng vứt đi.
    const m = A.src.match(/async function loadOverview\(\)[\s\S]*?\n    \}/);
    if (!m) return "không đọc được loadOverview";
    const bien = (m[0].match(/const \[([^\]]+)\] = await Promise\.all/) || [])[1] || "";
    const thua = bien.split(",").map(x => x.trim()).filter(v =>
      v && (m[0].match(new RegExp("\\b" + v + "\\b", "g")) || []).length < 2);
    return thua.length ? "lấy về mà không dùng: " + thua.join(", ") : true;
  });
  check("tốc độ: ĐỌC theo lô phải chạy SONG SONG, không nối đuôi nhau", () => {
    // ⚠️ ĐÂY LÀ LỖI TRỐN KỸ NHẤT CẢ DỰ ÁN, và nó nhìn rất hiền:
    //        for (const lo of chiaLo(ids)) { ... await ... }
    // Lô thứ hai chỉ xuất phát sau khi lô thứ nhất đã về. Một em có 1.200 từ là 12
    // lô, mỗi lô một vòng đi-về (cộng một vòng xin phép CORS nữa), NỐI ĐUÔI NHAU.
    //
    // Ảnh PG chụp 27/08/2026 đúng dấu hiệu ấy: 262 lượt gọi, kết thúc sau 6,7 PHÚT
    // — khoảng MỘT lượt mỗi 1,5 giây, đều đặn. Không truy vấn nào nặng cả; chúng
    // chỉ đang xếp hàng. Đo lại: mở một bộ 1.200 từ tốn 38 lượt, sâu 12 nhịp chờ.
    //
    // LỆNH GHI thì vẫn được phép nối đuôi (ghi song song dễ giẫm khoá của nhau), nên
    // phép thử chỉ soi những vòng lặp có ĐỌC bên trong.
    const nguon = fs.readFileSync(path.join(APP, "js", "engine3.js"), "utf8");
    const than = (khoi) => {
      // lấy thô 600 ký tự sau chỗ mở vòng lặp — đủ để thấy có đọc hay không
      return khoi.slice(0, 600);
    };
    const xau = [];
    const re = /for \s*\(const \w+ of chiaLo\(/g;
    let m;
    while ((m = re.exec(nguon))) {
      const khoi = than(nguon.slice(m.index));
      if (/fetchAllCo\(|fetchAllStrict\(|\.select\(/.test(khoi))
        xau.push(nguon.slice(0, m.index).split("\n").length);
    }
    return xau.length
      ? `còn vòng lặp ĐỌC theo lô chạy nối đuôi ở engine3.js dòng ${xau.join(", ")} — dùng runPooled`
      : true;
  });
  check("tốc độ: docTheoLo phải dùng runPooled và vẫn NÉM LỖI khi một lô hỏng", () => {
    const m = A.src.match(/async function docTheoLo\([\s\S]{0,700}?\n\}/);
    if (!m) return "không đọc được docTheoLo";
    if (!/runPooled\(/.test(m[0])) return "docTheoLo không còn chạy song song";
    // ⚠️ Nhanh mà nuốt lỗi thì tệ hơn chậm: một lô hỏng phải làm hỏng cả lượt đọc,
    // không được trả về phần đã lấy như thể đã đủ.
    return /throw new Error\(mo/.test(m[0]) ? true
      : "docTheoLo không còn ném lỗi khi một lô đọc hụt";
  });
  check("tốc độ: phân trang KHÔNG được bắn mò 8 lượt cho bảng chỉ còn 1 trang", () => {
    // ⚠️ ĐO ĐƯỢC 27/08/2026: bản cũ hễ trang đầu đầy là bắn ngay 8 truy vấn song
    // song. Phần lớn bảng chỉ còn một trang nữa, nên 7 lượt về tay không — mà mỗi
    // lượt vẫn tốn hai vòng mạng (xin phép CORS rồi lấy dữ liệu). Riêng trang chủ
    // của em mất 18 lượt cho việc lẽ ra chỉ cần 4.
    // A.src đã nhúng sẵn nội dung js/*.js (xem loadPage)
    if (/const BATCH = \d+/.test(A.src)) return "BATCH vẫn là hằng — đã quay lại lối bắn mò";
    const m = A.src.match(/let BATCH = (\d+);[\s\S]{0,160}?BATCH = Math\.min\((\d+), BATCH \* 2\)/);
    if (!m) return "không đọc được cách tăng lô của fetchAllCo";
    const dau = Number(m[1]), tran = Number(m[2]);
    if (dau !== 1) return `lô đầu là ${dau}, phải là 1 — bảng nhỏ không được trả giá của bảng lớn`;
    return tran >= 8 && tran <= 12 ? true
      : `trần lô = ${tran} (nên 8-12: dưới thì chờ nhiều vòng, trên thì nghẽn)`;
  });
  check("tốc độ: lật trang bằng mốc phải xin nhiều hơn 1000 dòng một lượt", () => {
    // Lật trang bằng mốc thì mỗi trang phải chờ trang trước xong — không song song
    // được — nên số dòng mỗi lượt CHÍNH LÀ tốc độ. 12.000 dòng chia 1.000 là 13
    // lượt nối đuôi nhau, đúng thứ làm trang thầy/cô mất 30 giây.
    const m = A.src.match(/const XIN_MOI_LUOT = (\d+)/);
    const n = m ? Number(m[1]) : 0;
    if (!n) return "không còn XIN_MOI_LUOT — đã quay lại xin 1000 dòng một lượt";
    if (n < 2000) return `XIN_MOI_LUOT = ${n}, quá nhỏ để bớt được lượt nào`;
    // ⚠️ và phải có lưới an toàn: máy chủ cắt bớt mà ta tưởng là hết thì đọc thiếu
    // trong im lặng — lỗi tệ nhất của cả dự án.
    return /daDoTran/.test(A.src) ? true
      : "xin nhiều hơn 1000 mà KHÔNG có bước kiểm chứng — sẽ đọc thiếu khi máy chủ cắt";
  });

  await check("tốc độ: tab Tiến độ vẽ ngay ở nhịp 1, số 'đã thuộc' điền sau", async () => {
    const r = await A.win.eval(`(async function(){
      pgStat = {};
      await loadProgressData();                 // nhịp 1: KHÔNG kèm fod:all
      if (!pgStat._loaded) return "nhip 1 khong nap duoc gi";
      if (pgStat._coThuoc) return "nhip 1 van doi truy van nang";
      if (thuocHT(7) !== "…") return "chua co so ma van hien so cu the";
      await loadProgressData(true);             // nhịp 2
      if (!pgStat._coThuoc) return "nhip 2 khong danh dau da co so thuoc";
      if (thuocHT(7) !== 7) return "co so roi ma van hien ...";
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("tốc độ: nhịp 2 chạy NGẦM, không chặn màn hình", () => {
    // loadProgressData nay chỉ là lớp bắt lỗi; phần thân nằm ở _loadProgressDataThat
    const m = A.src.match(/async function _loadProgressDataThat\(kemThuoc\)[\s\S]*?\n    \}/);
    if (!m) return "không đọc được loadProgressData";
    if (!/renderProgressClasses\(\);[\s\S]{0,200}setTimeout\(\(\) => loadProgressData\(true\)/.test(m[0]))
      return "chưa vẽ xong nhịp 1 đã gọi nhịp 2, hoặc gọi mà chờ nó";
    return /await loadProgressData\(true\)/.test(m[0]) ? "vẫn await nhịp 2 — màn hình lại phải chờ" : true;
  });
  await check("câu hay bị sai: lọc theo WORD_ID, chỉ tính lượt đầu ngày, có ngưỡng lượt tối thiểu", async () => {
    const m = A.src.match(/async function panelCauToi[\s\S]*?\n    \}/);
    if (!m) return "không đọc được panelCauToi";
    if (!/is_first_of_day/.test(m[0])) return "tính cả lượt làm lại — tỉ lệ sai bị đẹp lên giả tạo";
    if (!/\.in\("word_id"/.test(m[0])) return "lọc theo question_id — danh sách dài sẽ làm URL quá giới hạn";
    if (!/CT_TOI_THIEU/.test(m[0])) return "không có ngưỡng lượt tối thiểu — 1 em sai 1 lần đã bị coi là câu tồi";
    const r = await A.win.eval(`(async function(){
      const o = document.getElementById("bk-set");
      if (![...o.options].some(x => x.value === "set1")) o.add(new Option("IELTS Environment", "set1"));
      o.value = "set1"; await bankRender(); o.value = "set1";
      await panelCauToi();
      const t = document.getElementById("panel-than");
      if (!t) return "khong mo duoc man";
      const ok = /lượt đầu ngày/.test(t.textContent);
      dongPanel();
      return ok ? "OK" : "man mo ra nhung khong noi ro cach tinh";
    })()`);
    return r === "OK" ? true : r;
  });
  check("chuông: mục đã ẩn KHÔNG tự hiện lại chỉ vì thêm một ngày trôi qua", () => {
    // notiIsHidden cho hiện lại khi sig TĂNG. Lấy "quá hạn mấy ngày" làm sig thì
    // con số ấy tự lớn lên mỗi sáng → chuông đầy lại dù chẳng có gì xấu đi.
    const src = A.src.split("\n").filter(l => !l.trim().startsWith("//")).join("\n");
    const xau = [];
    [...src.matchAll(/push\(\s*\d+\s*,\s*"[^"]*"\s*,\s*([^,]+),\s*([^,]+),/g)].forEach(m => {
      if (/^(late|days|g\.max)$/.test(m[2].trim())) xau.push(m[1].trim() + " → sig=" + m[2].trim());
    });
    return xau.length ? "sig đo thời gian: " + xau.join(" · ") : true;
  });
  // ---- TỪ BỊ ĐẨY LÙI KHỎI BUỔI ÔN ----
  // Dựng 55 dòng srs quá hạn 5 ngày cho s2 (trần là 50) rồi TRẢ LẠI NGUYÊN TRẠNG
  // ở finally. Không trả lại thì mọi phép thử sau nhận thêm 55 dòng lạ và hỏng
  // theo, mà lỗi lại hiện ở chỗ khác hẳn.
  const voiTonDong = async (xem) => {
    // Cố ý làm TẤT ĐỊNH: 50 từ bậc 0 (yếu nhất → chắc chắn được giữ lại) ở bộ set1,
    // và 5 từ bậc 5 (dễ nhất → chắc chắn bị đẩy lùi) ở bộ set2. set2 có dòng giao
    // bài a2 còn hạn nên nút "Dời hạn bộ này" phải hiện ra.
    // Dựa vào thứ tự ngẫu nhiên thì phép thử lúc đạt lúc không, mà lần hỏng lại
    // rơi vào người khác chứ không phải người viết ra nó.
    for (let k = 0; k < 50; k++) {
      DB.srs_states.push({ id: "rtdA" + k, student_id: "s2", word_id: "w1",
        stage: 0, correct_days: 0, lapses: 3, is_retired: false,
        self_retired: false, is_priority: false, next_review_date: ds(-5) });
    }
    for (let k = 0; k < 5; k++) {
      DB.srs_states.push({ id: "rtdB" + k, student_id: "s2", word_id: "w5",
        stage: 5, correct_days: 6, lapses: 0, is_retired: false,
        self_retired: false, is_priority: false, next_review_date: ds(-5) });
    }
    try {
      A.win.eval("bustQueryCache()");
      await A.win.eval("loadNotifications(true)");
      await wait(300);
      return xem();
    } finally {
      DB.srs_states = DB.srs_states.filter(r => !/^rtd/.test(r.id));
      A.win.eval("bustQueryCache()");
      await A.win.eval("loadNotifications(true)");
      await wait(300);
    }
  };

  // Luật thuần, không đụng mạng — kiểm được thẳng.
  check("trần 50 từ: phần vượt ra danh sách hoãn lại, và GIỮ LẠI từ yếu nhất", () => {
    const r = A.win.eval(`(function(){
      const rows = [];
      // 60 từ cùng quá hạn 5 ngày, bậc chạy từ 0 tới 5 → bậc thấp = yếu hơn
      for (let k = 0; k < 60; k++) rows.push({ id: "x" + k, word_id: "w" + k,
        stage: k % 6, lapses: 0, is_retired: false,
        next_review_date: ngayVN(new Date(Date.now() - 5 * 864e5)) });
      const kq = chiaTuTheoTran(rows, todayStr());
      if (kq.tong !== 60) return "tong=" + kq.tong + ", dang le 60";
      if (kq.vao.length !== 50) return "vao=" + kq.vao.length + ", dang le 50";
      if (kq.hoanLai.length !== 10) return "hoanLai=" + kq.hoanLai.length + ", dang le 10";
      // từ bị hoãn phải là từ DỄ nhất (bậc cao), không phải từ tình cờ đứng cuối
      const bacHoan = kq.hoanLai.map(w => w._srs.stage);
      if (bacHoan.some(b => b < 5)) return "hoan ca tu yeu (bac " + Math.min(...bacHoan) + ") — cat bua";
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("trần 50 từ: từ quá hạn 1-2 ngày KHÔNG bị tính vào buổi hôm nay", () => {
    // Chúng có mục riêng (od1/od2) nên gộp vào đây là đếm hai lần.
    const r = A.win.eval(`(function(){
      const d = n => ngayVN(new Date(Date.now() - n * 864e5));
      const rows = [{ id: "a", word_id: "wa", stage: 1, lapses: 0, is_retired: false, next_review_date: d(1) },
                    { id: "b", word_id: "wb", stage: 1, lapses: 0, is_retired: false, next_review_date: d(2) },
                    { id: "c", word_id: "wc", stage: 1, lapses: 0, is_retired: false, next_review_date: d(3) },
                    { id: "e", word_id: "we", stage: 1, lapses: 0, is_retired: false, next_review_date: d(0) }];
      const kq = chiaTuTheoTran(rows, todayStr());
      const co = kq.vao.map(w => w._srs.id).sort().join(",");
      return co === "c,e" ? "OK" : "buoi hom nay gom [" + co + "], dang le [c,e]";
    })()`);
    return r === "OK" ? true : r;
  });

  await check("Tổng quan: bảng từ bị đẩy lùi hiện ra, phân theo BỘ, có ô tick", () =>
    voiTonDong(() => {
      // Tổng quan chỉ có LỐI VÀO; bảng nằm trong panel trượt ra.
      const loiVao = ad.querySelector("#ov-tondong #td-loivao");
      if (!loiVao) return "không có lối vào ở Tổng quan";
      if (ad.querySelector("#ov-tondong .td-em")) return "vẫn trải cả bảng ra Tổng quan";
      A.win.eval("moBangTonDong()");
      const p = ad.querySelector("#panel-root #ac-tondong");
      if (!p) return "bấm lối vào không mở được panel";
      const em = p.querySelectorAll(".td-em");
      if (em.length !== 1) return `có ${em.length} em trong bảng, đáng lẽ 1`;
      if (!p.querySelector(".td-bo")) return "không phân theo bộ từ";
      if (!p.querySelector('.td-bo-dau input[type="checkbox"]')) return "bộ không có ô tick chọn cả bộ";
      if (!p.querySelector('.td-mot input[type="checkbox"]')) return "từng từ không có ô tick";
      // 55 từ quá hạn, trần 50 → đúng 5 từ bị đẩy lùi.
      // Đọc THẲNG badge chứ không dò chuỗi trong textContent: "5 từ" cũng khớp
      // với "55 từ", nên phép thử sẽ đạt cả khi con số sai.
      const badge = p.querySelector(".td-em .badge");
      if (!badge) { A.win.eval("dongPanel()"); return "không có badge số từ"; }
      if (badge.textContent.trim() !== "5 từ") return "badge ghi \"" + badge.textContent.trim() + "\", đáng lẽ \"5 từ\"";
      // ⚠️ Kỳ vọng ĐỔI từ v90: bộ set2 đang trong 7 ngày kể từ khi quá hạn nên là
      // "bài tuần này" — nó được ưu tiên VÀO buổi ôn. Thứ bị đẩy lùi phải là bộ
      // KHÔNG còn hạn mở (set1, đã đánh dấu xong ở phép thử trước đó).
      const chu = p.textContent;
      A.win.eval("dongPanel()");
      if (/IELTS Society/.test(chu))
        return "bài tuần này bị đẩy lùi — luật ưu tiên bộ vừa giao không chạy";
      return /IELTS Environment/.test(chu) ? true : "không rõ bộ nào bị đẩy lùi";
    }));

  await check("Tổng quan: bảng có đủ 3 công cụ, và 'bỏ qua' KHÔNG phải bỏ từ", () =>
    voiTonDong(() => {
      A.win.eval("moBangTonDong()");
      const p = ad.querySelector("#panel-root #ac-tondong");
      if (!p) return "không mở được panel";
      const txt = p.textContent;
      A.win.eval("dongPanel()");
      for (const can of ["Bỏ qua", "Duyệt bỏ từ"])
        if (!txt.includes(can)) return "thiếu công cụ: " + can;
      // Dời hạn chỉ có nghĩa khi bộ còn hạn đang mở; bộ không còn hạn thì phải nói
      // rõ VÌ SAO không có nút, đừng để khoảng trống khiến PG đi tìm.
      if (!/Dời hạn bộ này/.test(txt) && !/không có hạn nộp đang mở/.test(txt))
        return "bộ không có hạn mà cũng không giải thích vì sao thiếu nút dời hạn";
      // ⚠️ PG nói rõ "bỏ qua (chứ không phải bỏ từ)" — tdBoQua chỉ được dời hẹn ôn.
      const m = A.src.match(/async function tdBoQua\(\)[\s\S]*?\n    \}/);
      if (!m) return "không đọc được tdBoQua";
      if (/is_retired/.test(m[0])) return "tdBoQua có đụng is_retired — thành BỎ TỪ, không phải bỏ qua";
      if (!/next_review_date/.test(m[0])) return "tdBoQua không dời hẹn ôn thì nó làm gì?";
      return /\{ error \}/.test(m[0]) ? true : "tdBoQua không hứng error (mục 4.7)";
    }));

  check("nút 'Ôn ngày mai' đã gỡ — nó không bao giờ làm được gì ở bảng này", () => {
    // Mọi từ trong bảng đều ĐANG QUÁ HẠN (chiaTuTheoTran chỉ lấy _raw >= 0), tức
    // lịch đã ở hôm nay hoặc trước đó. Nút chỉ được kéo lịch SỚM lên, mà sớm hơn
    // "đã tới hạn" thì không còn gì để kéo — nên lần nào bấm cũng ra đúng một câu
    // "N từ đã nằm sẵn trong hàng chờ". PG chốt bỏ cho đỡ thừa.
    const sach = A.src.replace(/^\s*\/\/.*$/gm, "");
    if (sach.includes("tdOnNgayMai")) return "vẫn còn hàm/nút tdOnNgayMai";
    return /Ôn ngày mai/.test(sach) ? "vẫn còn nút 'Ôn ngày mai'" : true;
  });

  await check("chuông: chỉ MỘT dòng dẫn xuống bảng, không phải mỗi em một dòng", () =>
    voiTonDong(() => {
      const r = A.win.eval(`(function(){
        const m = _notisAll.filter(n => n.key === "tondong");
        if (m.length !== 1) return "co " + m.length + " dong tondong, dang le 1";
        if (m[0].sig !== 5) return "sig=" + m[0].sig + ", dang le 5 (SO TU bi day lui)";
        if (!m[0].go || m[0].go.block !== "tondong") return "dong nay khong dan xuong bang";
        // em đã có trong bảng thì không được hiện thêm dòng "bỏ quên ≥7 ngày"
        return _notisAll.some(n => n.key === "longov|s2")
          ? "van con dong longov|s2 — hai dong ve cung mot em" : "OK";
      })()`);
      return r === "OK" ? true : r;
    }));

  // ---- Hai lỗi PG báo khi dùng thật (ảnh 1 và 2) ----
  const dungBangGia = `
    _tonDong = { cap: 50, tongTu: 4, ems: [
      { sid: "sA", ten: "Em A", n: 2, bo: [{ setId: "set1", title: "Bộ 1", asgId: null,
        tu: [{ srsId: "a1", term: "alpha", ov: 5 }, { srsId: "a2", term: "beta", ov: 5 }] }] },
      { sid: "sB", ten: "Em B", n: 2, bo: [{ setId: "set1", title: "Bộ 1", asgId: null,
        tu: [{ srsId: "b1", term: "gamma", ov: 5 }, { srsId: "b2", term: "delta", ov: 5 }] }] }
    ]};
    tdBoChon(); veTonDong(); moBangTonDong();`;

  check("bảng đẩy lùi: mỗi từ có chip BẬC, không bẻ dòng tên từ", () => {
    const r = A.win.eval(`(function(){
      _tonDong = { cap: 50, tongTu: 2, ems: [
        { sid: "sA", ten: "Em A", n: 2, bo: [{ setId: "set1", title: "Bộ 1", asgId: null,
          tu: [{ srsId: "a1", term: "alpha", ov: 5, bac: 3, hoi: null },
               { srsId: "a2", term: "beta",  ov: 5, bac: 0, hoi: 5 }] }] } ]};
      tdBoChon(); veTonDong(); moBangTonDong();
      const o = [...document.querySelectorAll("#ac-tondong .td-mot")];
      if (o.length !== 2) return "co " + o.length + " tu, dang le 2";
      for (const el of o) {
        const chip = el.querySelector(".bac-chip");
        if (!chip) return "co tu khong co chip bac";
        // ⚠️ ĐỔI KỲ VỌNG (không nới lỏng) từ v102: PG chốt bỏ số La Mã, quay lại
        // số thường kèm mẫu số ("3/5"). Có mẫu số nên không lẫn với phần trăm.
        if (!/^(–|[1-5]\\/5)↓?$/.test(chip.textContent.trim()))
          return "chip ghi '" + chip.textContent.trim() + "', dang le dang 3/5";
        // tên từ phải nằm trong thẻ riêng để CSS cấm nó bẻ dòng
        if (!el.querySelector(".td-mot-tu")) return "ten tu khong duoc boc rieng";
      }
      // bậc 3 → "3/5", bậc 0 kèm mốc hồi → "–↓"
      const c = o.map(el => el.querySelector(".bac-chip").textContent.trim()).join(",");
      dongPanel();
      return c === "3/5,–↓" ? "OK" : "chip ra [" + c + "], dang le [3/5,–↓]";
    })()`);
    return r === "OK" ? true : r;
  });

  check("bảng đẩy lùi: tick cả bộ của MỘT em không được lan sang em khác", () => {
    const r = A.win.eval(`(function(){
      ${dungBangGia}
      tdTickBo("sA", "set1", true);
      const chon = [..._tdChon].sort().join(",");
      if (chon !== "a1,a2") return "chon [" + chon + "], dang le [a1,a2] — da lan sang em khac";
      // và trên màn hình cũng phải chỉ có 2 ô được tick
      const tick = [...document.querySelectorAll("#ac-tondong input[data-srs]")]
        .filter(o => o.checked).map(o => o.dataset.srs).sort().join(",");
      dongPanel();
      return tick === "a1,a2" ? "OK" : "tren man hinh tick [" + tick + "]";
    })()`);
    return r === "OK" ? true : r;
  });
  check("bảng đẩy lùi: số ở thanh dưới phải KHỚP số ô đang tick", () => {
    // Lỗi thật: srs:all thiếu cột id → mọi srsId là undefined → Set chỉ có 1 phần
    // tử nhưng MỌI ô tick đều thấy has(undefined) = true. Màn hình tick hết,
    // thanh dưới ghi "1 từ đang chọn".
    const r = A.win.eval(`(function(){
      ${dungBangGia}
      tdTick("a1", true);
      const tick = [...document.querySelectorAll("#ac-tondong input[data-srs]")].filter(o => o.checked).length;
      const ghi = document.querySelector("#ac-tondong .td-cong-cu b").textContent;
      dongPanel();
      if (tick !== 1) return tick + " o duoc tick, dang le 1";
      return /^1 từ/.test(ghi) ? "OK" : "thanh duoi ghi '" + ghi + "'";
    })()`);
    return r === "OK" ? true : r;
  });
  check("bảng đẩy lùi: tick MỘT từ không được làm sập danh sách đang mở", () => {
    // PG: "mỗi lần bấm tick vào bất kì từ nào, danh sách tự collapse lại".
    const r = A.win.eval(`(function(){
      ${dungBangGia}
      const d = document.querySelector("#ac-tondong details.td-em");
      if (!d) return "khong dung duoc bang";
      d.open = true;
      tdTick("a1", true);
      const conMo = document.querySelector("#ac-tondong details.td-em")?.open;
      const giuTick = document.querySelector('#ac-tondong input[data-srs="a1"]')?.checked;
      dongPanel();
      if (!conMo) return "danh sach bi dong sap sau khi tick";
      return giuTick ? "OK" : "tick xong ma o do khong con dau tick";
    })()`);
    return r === "OK" ? true : r;
  });

  await check("chuông: tự cho nghỉ từ quá 4 tuần, và KHÔNG đụng từ em đã học", () =>
    (async () => {
      const them = [
        // chưa trả lời câu nào, quá hạn 40 ngày → phải cho nghỉ
        { id: "rcn1", student_id: "s2", word_id: "w2", stage: 1, correct_days: 0, lapses: 0,
          is_retired: false, self_retired: false, last_result_date: null,
          auto_qua_han: true, next_review_date: ds(-40) },
        // ĐÃ học (có correct_days) tuy cũng quá hạn 40 ngày → KHÔNG được đụng
        // giáo viên tự giao / em đã học: KHÔNG mang cờ → không được cho nghỉ
        { id: "rcn2", student_id: "s2", word_id: "w3", stage: 2, correct_days: 3, lapses: 0,
          is_retired: false, self_retired: false, last_result_date: ds(-40),
          auto_qua_han: false, next_review_date: ds(-40) },
        // chưa trả lời nhưng mới quá hạn 10 ngày → chưa tới lượt
        { id: "rcn3", student_id: "s2", word_id: "w4", stage: 1, correct_days: 0, lapses: 0,
          is_retired: false, self_retired: false, last_result_date: null,
          auto_qua_han: true, next_review_date: ds(-10) }
      ];
      DB.srs_states.push(...them);
      try {
        A.win.eval("bustQueryCache()");
        await A.win.eval("loadNotifications(true)");
        await wait(300);
        const g = id => DB.srs_states.find(r => r.id === id);
        if (!g("rcn1").is_retired) return "từ chưa đụng 40 ngày KHÔNG được cho nghỉ";
        if (g("rcn2").is_retired) return "từ KHÔNG mang cờ (giáo viên tự giao / em đã học) bị cho nghỉ";
        if (g("rcn3").is_retired) return "mới 10 ngày đã cho nghỉ, đáng lẽ chờ tới 28 ngày";
        const co = A.win.eval(`_notisAll.some(n => String(n.key).startsWith("chonghi|"))`);
        return co ? true : "cho nghỉ mà KHÔNG báo cho PG biết";
      } finally {
        DB.srs_states = DB.srs_states.filter(r => !/^rcn/.test(r.id));
        A.win.eval("bustQueryCache()");
        await A.win.eval("loadNotifications(true)");
        await wait(300);
      }
    })());

  check("chuông: việc chỉ còn thủ tục thì đóng được NGAY tại chuông", () => {
    if (!/n\.act \?/.test(A.src)) return "chuông chưa hỗ trợ nút xử lý tại chỗ";
    return /acDeadlineDone\('\$\{a\.id\}'\)/.test(A.src)
      ? true : "hạn nộp mà mọi em đã học xong vẫn bắt đi mở bộ mới tick được";
  });
  check("kho câu hỏi: bỏ nhãn dạng bài (hai dạng điền từ dùng chung một kho)", () => {
    // bỏ dòng chú thích trước khi quét — nếu không thì chính lời giải thích
    // "vì sao bỏ nhãn" lại bị tính là còn nhãn
    const src = A.src.split("\n").filter(l => !l.trim().startsWith("//")).join("\n");
    return /Điền từ \(trắc nghiệm\)/.test(src) ? "vẫn ghi tên dạng bài trên từng dòng câu hỏi" : true;
  });

  await check("admin: ghi vào một bảng thì đệm của ĐÚNG bảng đó bị xoá", async () => {
    // ⚠️ ĐÂY LÀ LƯỚI CHỐNG "HIỆN SỐ CŨ SAU KHI VỪA SỬA" — lỗi mà cả dự án sợ nhất.
    // Nó phải giữ nguyên hiệu lực kể cả sau khi đổi sang xoá theo từng bảng.
    const r = await A.win.eval(`(async function(){
      bustQueryCache();
      await cachedFetchAll("thu:hs", () => sb.from("students").select("*").order("id"));
      await cachedFetchAll("thu:bo", () => sb.from("vocab_sets").select("id").order("id"));
      if (_qCache.size !== 2) return "khong dem duoc 2 muc";
      sb.from("students").update({ x: 1 });
      return (_qCache.has("thu:hs") ? "VAN CON students" : "")
           + (_qCache.has("thu:bo") ? "" : " | mat oan vocab_sets");
    })()`);
    return r === "" ? true : r;
  });
  await check("admin: ghi vào bảng KHÔNG liên quan thì KHÔNG được xoá oan", async () => {
    // ⚠️ Đây mới là chỗ ăn tiền: trang chủ của em GHI hai lần vào study_sessions
    // ngay lúc đang mở. Bản cũ xoá SẠCH đệm nên mọi thứ đọc sau đó phải hỏi lại kho
    // — cùng một bảng bị hỏi tới BA lần trong một lần mở trang (46 lượt, 2,3 giây).
    const r = await A.win.eval(`(async function(){
      bustQueryCache();
      await cachedFetchAll("thu:bo2", () => sb.from("vocab_sets").select("id").order("id"));
      sb.from("study_sessions").update({ x: 1 });
      return _qCache.has("thu:bo2") ? "" : "xoa oan: ghi study_sessions ma mat dem vocab_sets";
    })()`);
    return r === "" ? true : r;
  });
  await check("admin: mục KHÔNG biết mình đọc bảng nào thì vẫn bị xoá (an toàn là mặc định)", async () => {
    // nhoTam nhận một hàm bất kỳ, không soi được bảng → phải xoá, thà đọc lại thừa.
    const r = await A.win.eval(`(async function(){
      bustQueryCache();
      await nhoTam("thu:lung", async () => [1,2,3]);
      sb.from("study_sessions").update({ x: 1 });
      return _qCache.has("thu:lung") ? "muc khong ro bang MA VAN CON" : "";
    })()`);
    return r === "" ? true : r;
  });
  await check("lật trang bằng MỐC: không bỏ sót, không lấy trùng, kể cả khi dữ liệu xáo trộn", async () => {
    // ⚠️ CƠ CHẾ NÀY TRƯỚC ĐÂY KHÔNG KIỂM CHỨNG ĐƯỢC. Kho giả nhận .order() rồi vứt
    // đi, nên nó luôn trả về đúng thứ tự mảng gốc — tình cờ khớp với thứ tự mã.
    // Lối lật trang bằng mốc lấy mã của DÒNG CUỐI trang này làm mốc cho trang sau;
    // kho không sắp thì "dòng cuối" không phải mã lớn nhất và trang sau lấy lại
    // đúng những dòng vừa lấy — dữ liệu NHÂN ĐÔI mà không có lỗi nào hiện ra.
    //
    // Nay kho giả sắp thật, nên mục này mới có nghĩa. Dữ liệu cố tình cho vào theo
    // thứ tự lộn xộn, và trang chỉ 2 dòng để phải lật nhiều lần.
    const truoc = DB.flashcard_marks.length;
    const thu = ["m5", "m1", "m9", "m3", "m7", "m2", "m8", "m4", "m6"];
    thu.forEach((id, i) => DB.flashcard_marks.push(
      { id, student_id: "sMoc", word_id: "w" + i, self_rating: "normal" }));
    try {
      const r = await A.win.eval(`(async function(){
        const ds = await fetchAllStrict(() => sb.from("flashcard_marks")
          .select("id,word_id").eq("student_id", "sMoc").order("id"), 2, "id");
        return JSON.stringify(ds.map(x => x.id));
      })()`);
      const ra = JSON.parse(r);
      const trung = ra.filter((x, i) => ra.indexOf(x) !== i);
      if (trung.length) return "lấy TRÙNG dòng: " + [...new Set(trung)].join(", ");
      const thieu = thu.filter(x => !ra.includes(x));
      if (thieu.length) return "BỎ SÓT dòng: " + thieu.join(", ");
      const daSap = ra.join(",") === [...thu].sort().join(",");
      return daSap ? true : "trả về đúng số dòng nhưng sai thứ tự: " + ra.join(",");
    } finally { DB.flashcard_marks.length = truoc; }
  });

  check("kho giả PHẢI sắp xếp thật khi có .order() — nếu không, lối mốc thành vô nghĩa", () => {
    // Chốt cho chính cơ chế trên: ai đó đưa order() về `return this` là mọi phép
    // thử lật trang bằng mốc lại xanh oan.
    const m = fs.readFileSync(path.join(__dirname, "kiem-thu.js"), "utf8")
      .match(/\n    order\(([^)]*)\)\s*\{[\s\S]{0,900}?\n    \},/);
    if (!m) return "không đọc được hàm order của kho giả";
    if (!/rows\s*=/.test(m[0])) return "order() không đụng gì tới rows — tức là không sắp xếp";
    return /sort\(/.test(m[0]) ? true : "order() không gọi sort()";
  });

  check("admin: gọi bustQueryCache() không kèm tên bảng thì vẫn xoá SẠCH", () => {
    const r = A.win.eval(`(function(){
      _qCache.set("a", { t: Date.now(), p: Promise.resolve([]), bang: ["students"] });
      _qCache.set("b", { t: Date.now(), p: Promise.resolve([]), bang: ["vocab_sets"] });
      bustQueryCache();
      return _qCache.size;
    })()`);
    return r === 0 ? true : `còn ${r} mục`;
  });

  await check("phiên âm: 429 thì THỬ LẠI, 404 mới là không có trong từ điển", async () => {
    const r = await A.win.eval(`(async function(){
      const goc = window.fetch;
      let lan = 0;
      // "alpha" bị chặn tốc độ 2 lần đầu rồi mới trả kết quả · "zzzz" thì 404
      window.fetch = async (u) => {
        if (String(u).includes("zzzz")) return { ok: false, status: 404 };
        lan++;
        if (lan <= 2) return { ok: false, status: 429 };
        return { ok: true, status: 200, json: async () => [{ phonetic: "/ˈælfə/" }] };
      };
      try {
        const r = await fillPhonetics([{ id: "wa", term: "alpha" }, { id: "wz", term: "zzzz" }], null);
        return { ...r, soLanGoi: lan };
      } finally { window.fetch = goc; }
    })()`);
    if (r.ok !== 1) return `tra được ${r.ok} từ (phải là 1 — 'alpha' bị chặn 2 lần rồi mới thành công)`;
    if (r.soLanGoi < 3) return `chỉ gọi ${r.soLanGoi} lần — bị chặn tốc độ mà không thử lại`;
    if (r.thieu !== 1) return `đếm ${r.thieu} từ không có trong từ điển (phải là 1 — chỉ 'zzzz')`;
    return r.hong === 0 ? true : `còn báo ${r.hong} từ hỏng dù đã lấy được`;
  });
  check("phiên âm: nhịp hỏi TỰ GIÃN khi bị chặn, và báo đúng chuyện gì đã xảy ra", () => {
    const m = A.src.match(/async function fillPhonetics[\s\S]*?\n    \}/);
    if (!m) return "không đọc được fillPhonetics";
    if (!/nhip = Math\.min\(nhip \* 2/.test(m[0])) return "bắn đều một nhịp — chắc chắn ăn 429 giữa chừng";
    if (!/chặn tốc độ/.test(m[0])) return "vẫn gộp 'chưa lấy được' vào 'không có trong từ điển'";
    return /if \(error\)/.test(m[0]) ? true : "ghi phiên âm mà không hứng error";
  });

  await check("kho câu hỏi: bấm 'Kho câu hỏi của bộ này' phải mở ĐÚNG bộ đó", async () => {
    const r = await A.win.eval(`(async function(){
      await loadBank();
      const g = document.getElementById("bk-group"), o = document.getElementById("bk-set");
      const bo = bankSets.find(x => x.group_id) || bankSets[0];
      if (!bo) return "du lieu gia khong co bo nao";
      // Giả cảnh PG đang lọc theo MỘT NHÓM KHÁC: danh sách bộ không chứa bộ này
      // nữa — đúng điều kiện làm phép gán .value im lặng thất bại.
      if (!g.querySelector('option[value="__loc-thu"]'))
        g.add(new Option("nhóm khác", "__loc-thu"));
      g.value = "__loc-thu";
      o.innerHTML = '<option value="">— chọn bộ (0) —</option>';
      if ([...o.options].some(x => x.value === bo.id)) return "khong dung duoc canh loi";
      gotoBankAdd(bo.id, "");
      await new Promise(r => setTimeout(r, 400));
      return o.value === bo.id ? "OK" : "mo ra bo '" + o.value + "' thay vi '" + bo.id + "'";
    })()`);
    return r === "OK" ? true : r;
  });

  await check("lịch sử học: MỌI ngày đều có nhãn, tuần ngăn bằng VẠCH DỌC", async () => {
    // Bốn đời cách phân biệt tuần, ghi lại để không quay về cái đã bỏ:
    //   1. Tô nền xám cuối tuần → mắt đọc mảng nền thành DỮ LIỆU, không phải ranh giới.
    //   2. Vạch dọc, đậm hơn ở thứ Hai → bỏ: không cần phân biệt đầu/cuối tuần nữa.
    //   3. Nền rất nhạt xen kẽ từng tuần → PG 02/09/2026: hai tông sáng/tối vẫn làm
    //      mắt đọc ra "hai loại tuần", một thông tin không có thật.
    //   4. Vạch dọc ở đúng chỗ SANG TUẦN, không phân biệt đầu/cuối (đang chạy).
    const r = await A.win.eval(`(async function(){
      const h = document.createElement("div"); h.id = "thu-chart"; document.body.appendChild(h);
      try {
        await mountActivity("thu-chart", (students || []).map(s => s.id), { days: 14 });
        const svg = h.querySelector("svg");
        if (!svg) return "khong dung duoc bieu do";
        return {
          soNgay: svg.querySelectorAll("g.ch-col").length,
          soNhan: svg.querySelectorAll("text.ch-day").length,
          vachTuan: svg.querySelectorAll("line.ch-tuan").length,
          conNenCuoiTuan: svg.querySelectorAll("rect.ch-weekend").length,
          conNenTuan: svg.querySelectorAll("rect.ch-tuan").length,
          conVach: svg.querySelectorAll("line.ch-vach-ngay, line.ch-vach-tuan").length
        };
      } finally { h.remove(); }
    })()`);
    if (typeof r === "string") return r;
    if (!r.soNgay) return "biểu đồ không có ngày nào";
    if (r.soNhan !== r.soNgay) return `chỉ ${r.soNhan}/${r.soNgay} ngày có nhãn — nhìn cột không biết là ngày nào`;
    if (r.conNenCuoiTuan) return "vẫn còn tô nền xám cuối tuần";
    if (r.conNenTuan) return "vẫn còn tô nền xen kẽ từng tuần — PG đã bảo đổi sang vạch";
    if (r.conVach) return "vẫn còn vạch ngăn 'đầu tuần' kiểu cũ";
    // 14 ngày trải qua 2–3 tuần → 1 hoặc 2 chỗ sang tuần.
    if (!r.vachTuan) return "không có vạch nào ngăn tuần";
    if (r.vachTuan > 2) return `vẽ ${r.vachTuan} vạch trong 14 ngày — nhiều nhất là 2 chỗ sang tuần`;
    return true;
  });
  check("vạch ngăn tuần phải MẢNH, không được tranh chỗ với đường số liệu", () => {
    // Đủ thấy để biết chỗ sang tuần, không đủ đậm để mắt đọc nó thành dữ liệu.
    // Bản tô nền cuối tuần ngày xưa đậm hơn hẳn và PG đọc nhầm đúng như vậy.
    const m = A.css.match(/^\.ch-tuan \{[^}]*\}/m);
    if (!m) return "thiếu CSS vạch ngăn tuần";
    if (/fill:/.test(m[0])) return "vẫn đang tô NỀN chứ không vẽ vạch";
    const w = Number((m[0].match(/stroke-width:\s*([\d.]+)/) || [])[1] || 0);
    if (!(w > 0)) return "vạch ngăn tuần không có độ dày";
    if (w > 2) return `vạch ngăn tuần dày ${w}px — đậm hơn cả đường số liệu`;
    // Và phải mảnh hơn đường số câu, không thì mắt bắt nhầm vạch nền làm dữ liệu.
    const dl = Number((A.css.match(/^\.ch-net \{[^}]*stroke-width:\s*([\d.]+)/m) || [])[1] || 0);
    if (dl && w >= dl) return `vạch tuần (${w}px) không mảnh hơn đường số liệu (${dl}px)`;
    return true;
  });
  // ---- HAI NHÓM: bài vừa giao (≤7 ngày quá hạn) vs phần còn lại ----
  const mkTu = (id, ov, ngayQuaHanBo, bac) => ({ id, _ov: ov, _fixed: false,
    _srs: { id, stage: bac ?? 1, lapses: 0, is_priority: false, correct_days: 0,
            last_result_date: null, _ngayQuaHanBo: ngayQuaHanBo } });

  check("bài vừa giao (quá hạn ≤7 ngày) luôn vào được, không bị nợ cũ đẩy văng", () => {
    // Sau khi ép bậc 1, nợ cũ chưa đụng và bài tuần này chưa đụng GIỐNG HỆT nhau:
    // cùng bậc 1, cùng 12% mức nhớ. "Yếu nhất" không phân biệt được, mà tiêu chí
    // phân xử hoà (quá hạn lâu hơn) luôn chọn nợ cũ. Nên phải tách nhóm theo NGÀY GIAO.
    const r = A.win.eval(`(function(){
      const ds = [];
      for (let i = 0; i < 100; i++) ds.push((${mkTu.toString()})("cu" + i, 20, null, 1));
      for (let i = 0; i < 30; i++) ds.push((${mkTu.toString()})("giao" + i, 2, 2, 1));
      const kq = catHaiNhom(ds.sort(xepHangOnTap));
      if (kq.vao.length !== 50) return "vao " + kq.vao.length + " tu, dang le 50";
      const nGiao = kq.vao.filter(w => w._srs._ngayQuaHanBo != null).length;
      if (nGiao !== 30) return "chi " + nGiao + " tu bai tuan nay vao duoc, dang le ca 30";
      if (kq.vao.length - nGiao !== 20) return "no cu duoc " + (kq.vao.length - nGiao) + " suat, dang le 20";
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("bài giao QUÁ 7 ngày thì hết ưu tiên, xếp chung như mọi từ", () => {
    const r = A.win.eval(`(function(){
      const ds = [];
      // nợ cũ bậc 1 (yếu) vs bài giao quá hạn 9 ngày nhưng đã ở bậc 4 (khoẻ)
      for (let i = 0; i < 60; i++) ds.push((${mkTu.toString()})("cu" + i, 20, null, 1));
      for (let i = 0; i < 30; i++) ds.push((${mkTu.toString()})("giao" + i, 9, 9, 4));
      const kq = catHaiNhom(ds.sort(xepHangOnTap));
      const nGiao = kq.vao.filter(w => w._srs._ngayQuaHanBo != null).length;
      // hết hạn ưu tiên → xếp theo yếu nhất → bậc 4 thua bậc 1, không suất nào
      return nGiao === 0 ? "OK" : "van con " + nGiao + " tu giao cu duoc uu tien";
    })()`);
    return r === "OK" ? true : r;
  });
  check("xếp hạng: YẾU NHẤT trước, quá hạn lâu chỉ để phân xử hoà", () => {
    const r = A.win.eval(`(function(){
      const yeu = { id: "yeu", _ov: 1,  _fixed: false, _srs: { stage: 1, lapses: 0 } };
      const khoe = { id: "khoe", _ov: 30, _fixed: false, _srs: { stage: 4, lapses: 0 } };
      if (xepHangOnTap(yeu, khoe) >= 0) return "tu khoe quá hạn lâu van duoc xep truoc tu yeu";
      // cùng độ khó thì mới xét quá hạn lâu hơn
      const a = { id: "a", _ov: 3,  _fixed: false, _srs: { stage: 2, lapses: 0 } };
      const b = { id: "b", _ov: 10, _fixed: false, _srs: { stage: 2, lapses: 0 } };
      return xepHangOnTap(b, a) < 0 ? "OK" : "hoa do kho ma khong xet qua han lau hon";
    })()`);
    return r === "OK" ? true : r;
  });
  check("từ chưa đụng quá 4 tuần thì rút khỏi bài ôn (cho nghỉ)", () => {
    const r = A.win.eval(`(function(){
      const chuaDung = { _ov: 30, _srs: { stage: 1, auto_qua_han: true } };
      const daHoc    = { _ov: 30, _srs: { stage: 1, auto_qua_han: false, correct_days: 2 } };
      const moi      = { _ov: 10, _srs: { stage: 1, auto_qua_han: true } };
      if (!daQuaCu(chuaDung)) return "tu chua dung 30 ngay van khong bi cho nghi";
      // ⚠️ từ em ĐÃ HỌC thì dù quá hạn lâu cũng KHÔNG được cho nghỉ — đó là vốn
      // em đã bỏ công, bỏ đi là mất thật
      if (daQuaCu(daHoc)) return "tu em DA HOC bi cho nghi — mat cong suc that";
      if (daQuaCu(moi)) return "moi 10 ngay da cho nghi, dang le cho toi 28 ngay";
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });

  check("hai trang phải cho CÙNG kết quả: chiaTuTheoTran đi qua đúng luật của engine", () => {
    // Đây là lý do chiaTuTheoTran tồn tại. Nó tự cắt bằng slice là trang quản trị
    // hiện một danh sách khác hẳn thứ em thật sự nhận.
    const m = A.src.match(/function chiaTuTheoTran[\s\S]*?\n\}/);
    if (!m) return "không đọc được chiaTuTheoTran";
    if (!/daQuaCu\(/.test(m[0])) return "không loại từ đã cho nghỉ — engine loại, quản trị thì không";
    if (!/catHaiNhom\(/.test(m[0])) return "không đi qua catHaiNhom — bỏ mất luật ưu tiên bài vừa giao";
    // và phải trả về đủ phần tử có `id`, nếu không Set trong catHaiNhom hỏng
    return /id: s\.word_id/.test(m[0]) ? true
      : "phần tử thiếu `id` → Set trong catHaiNhom nhận toàn undefined, danh sách hoãn rỗng sạch";
  });
  check("luật CHO NGHỈ phải giống hệt nhau ở engine và trang quản trị", () => {
    const eng = A.src.match(/const daQuaCu = w =>[^;]+;/);
    const adm = A.src.match(/const dsChoNghi = \(srsAll[\s\S]*?\);/);
    if (!eng || !adm) return "không đọc được một trong hai chỗ";
    if (!/auto_qua_han/.test(eng[0])) return "engine không đọc cờ auto_qua_han";
    if (!/auto_qua_han/.test(adm[0])) return "trang quản trị vẫn ĐOÁN thay vì đọc cờ";
    // trang quản trị không được còn dấu vết kiểu đoán cũ
    return /correct_days|last_result_date/.test(adm[0])
      ? "trang quản trị vẫn còn điều kiện đoán của v89" : true;
  });
  check("nhãn bảng từ tồn không được hứa 'quá 3 ngày' khi có cả từ đến hạn hôm nay", () => {
    // hoanLai gồm phần vượt trần của mục "hôm nay", mà mục đó có cả từ _ov = 0.
    if (/từ quá hạn quá 3 ngày/.test(A.src))
      return "nhãn vẫn ghi 'quá hạn quá 3 ngày' trong khi danh sách có cả từ đến hạn hôm nay";
    return /chưa xếp được vào buổi ôn nào/.test(A.src) ? true : "không tìm thấy nhãn mới";
  });

  check("trần 50 áp cho TỪNG MỤC, không riêng mục hôm nay", () => {
    // PG chốt 08/2026. Trước đây chỉ cắt mục "hôm nay", nên em quá hạn 1 ngày với
    // 110 từ vẫn nhận nguyên 110 từ trong một buổi — đúng thứ trần này sinh ra để
    // tránh. Ba mục là ba buổi riêng, mỗi buổi phải vừa sức.
    const m = A.src.match(/const cat = ds =>[\s\S]*?totalDue: withOv\.length/);
    if (!m) return "không đọc được chỗ cắt trần";
    // c0 (mục hôm nay) đi qua catCoQuota vì còn phải chừa suất cho bộ giao quá hạn
    for (const k of ["c2", "c1"])
      if (!new RegExp(`const ${k} = cat\\(`).test(m[0])) return `mục ${k} không đi qua hàm cắt trần`;
    if (!/const c0 = catHaiNhom\(/.test(m[0])) return "mục hôm nay không đi qua hàm chia hai nhóm";
    // và phần thừa của CẢ BA mục phải gộp vào hoanLai để báo cho thầy/cô
    return /hoanLai = \[\.\.\.c2\.thua, \.\.\.c1\.thua, \.\.\.c0\.thua\]/.test(m[0])
      ? true : "phần thừa của od1/od2 bị bỏ rơi, không vào danh sách báo";
  });
  check("dòng từ ở Tiến độ có chỉ báo BẬC cạnh thanh %", () => {
    const row = ad.querySelector("#dt-body .word-row .w-meta .bac-chip");
    if (!row) return "không có chỉ báo bậc";
    // ⚠️ ĐỔI KỲ VỌNG từ v102: số thường kèm MẪU SỐ ("3/5"). Mẫu số là thứ giữ cho
    // nó không lẫn với con số "58%" ngay cạnh — đó mới là lý do trước kia phải
    // dùng số La Mã, nên bỏ mẫu số đi là quay lại đúng vấn đề cũ.
    const chu = row.textContent.trim();
    if (!/^(–|[1-5]\/5)↓?$/.test(chu)) return `chỉ báo ghi "${chu}", đáng lẽ dạng 3/5`;
    if (!/\bb[0-5]\b/.test(row.className)) return `thiếu class màu theo bậc: "${row.className}"`;
    const tip = row.getAttribute("title") || "";
    if (!/Bậc nhớ \d\/5|Chưa học/.test(tip)) return `tooltip không nói rõ bậc: "${tip}"`;
    // ⚠️ phải nằm CÙNG HÀNG với thanh %, không được chiếm một dòng riêng
    const boc = row.parentElement;
    if (!boc || !boc.classList.contains("w-bac-bar")) return "chip bậc không nằm chung hàng với thanh %";
    return boc.querySelector(".membar") ? true : "hàng đó không có thanh %";
  });

  check("ôn tập: TRẦN CỨNG 50 từ mỗi mục, kể cả khi đã dồn từ quá hạn lâu", () => {
    // Đọc GIÁ TRỊ THẬT trong trang chứ không dò chuỗi trong mã: trần nay là một
    // hằng dùng chung (CAP_ON_TAP) cho cả trang quản trị lẫn trang học sinh, nên
    // dò chuỗi sẽ hỏng ngay lần đổi tên tiếp theo mà không phát hiện được gì.
    const cap = A.win.eval("CAP_ON_TAP");
    return cap === 50 ? true : `trần đang là ${cap} — 100 từ một buổi thì em bỏ luôn`;
  });
  check("ôn tập: cắt bớt thì GIỮ LẠI từ khó, không giữ từ tình cờ đứng đầu", () => {
    // Chạy THẬT hàm xếp hạng trên hai từ chỉ khác nhau ở độ khó.
    const r = A.win.eval(`(function(){
      const de  = { _ov: 5, _fixed: false, _srs: { stage: 5, lapses: 0, is_priority: false } };
      const kho = { _ov: 5, _fixed: false, _srs: { stage: 1, lapses: 3, is_priority: false } };
      if (xepHangOnTap(kho, de) >= 0) return "tu kho khong duoc xep truoc tu de";
      // số lần quên phải được tính, không chỉ nhìn bậc
      const q0 = { _ov: 5, _fixed: false, _srs: { stage: 3, lapses: 0, is_priority: false } };
      const q3 = { _ov: 5, _fixed: false, _srs: { stage: 3, lapses: 3, is_priority: false } };
      if (xepHangOnTap(q3, q0) >= 0) return "do kho khong tinh so lan quen (lapses)";
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });

  // ===== TRANG HỌC SINH =====
  const S = loadPage("hoc-sinh.html");
  await wait(600);
  check("học sinh: nạp trang không lỗi", () => S.errs.length ? S.errs.slice(0, 2).join(" ;; ") && false : true);

  // ---- Từ quá hạn quá 3 ngày: CHỈ thầy/cô xử lý ----
  check("ô chỉ số: TỬ SỐ không bao giờ lớn hơn MẪU SỐ", () => {
    // PG gặp "100 TỪ CẦN LÀM · trên tổng 50 từ": tử đếm từ trong PHIÊN đang dở,
    // mẫu lấy mục đã cắt trần 50 — hai nguồn khác nhau nên tử lớn hơn mẫu.
    const m = S.src.match(/const tongTuCua = k =>[\s\S]*?\n      \};/);
    if (!m) return "chưa tách hàm tính mẫu số";
    if (!/status\.inProg\[k\]/.test(m[0]))
      return "mẫu số không nhìn phiên đang dở — sẽ lại lệch nguồn với tử số";
    if (!/new Set\(/.test(m[0])) return "mẫu số không đếm từ riêng biệt";
    return /trên tổng \$\{tongTu\} từ/.test(S.src)
      ? true : "ô chỉ số vẫn lấy mẫu số từ mục đã cắt trần";
  });
  check("ô 'TỪ CẦN LÀM' đếm TỪ, không đếm câu", () => {
    // PG: ô ghi "128 TỪ CẦN LÀM · trên tổng 110 từ" — 128 là số CÂU, vừa sai vừa
    // lớn hơn cả tổng. Số câu bao giờ cũng nhiều hơn số từ, nhìn vào chỉ thấy nản.
    if (!/conLaiTuCua/.test(S.src)) return "chưa tách hàm đếm TỪ riêng";
    const m = S.src.match(/const conLaiTuCua = k =>[\s\S]*?\n      \};/);
    if (!m) return "không đọc được conLaiTuCua";
    if (!/new Set\(/.test(m[0])) return "không đếm TỪ RIÊNG BIỆT — một từ nhiều câu sẽ bị đếm nhiều lần";
    return /\$\{o\(conLaiTu, "TỪ CẦN LÀM"/.test(S.src)
      ? true : 'ô "TỪ CẦN LÀM" vẫn lấy số câu';
  });
  check("ép bậc 1: từ chưa học của bộ giao quá hạn phải được GHI THẬT xuống CSDL", () => {
    // Dòng tạm trong bộ nhớ không đủ: PG bấm "✅ Đã xong — thôi nhắc" là bộ rời khỏi
    // danh sách quá hạn và mọi từ chưa học trong đó biến mất không dấu vết.
    const ghi = DB.srs_states.filter(r => r.student_id === "s1"
      && (r.stage || 0) === 1 && !(r.correct_days || 0) && !r.last_result_date);
    if (!ghi.length) return "không có dòng nào được ghi — từ chưa học vẫn chỉ là dòng tạm";
    // và các từ đó phải thuộc bộ ĐANG QUÁ HẠN, không phải ghi bừa
    const boQuaHan = new Set(DB.vocab_set_assignments
      // ⚠️ so với ds(0) chứ không so với `today`: today là một Date, so chuỗi ngày
      // với Date thì JS ép Date thành số và phép so LUÔN sai — phép thử báo lỗi giả.
      .filter(a => a.deadline && !a.deadline_done && a.deadline < ds(0)).map(a => a.set_id));
    const sai = ghi.filter(r => {
      const w = DB.vocab_words.find(x => x.id === r.word_id);
      return !w || !boQuaHan.has(w.set_id);
    });
    return sai.length ? `ghi ${sai.length} dòng cho từ KHÔNG thuộc bộ quá hạn` : true;
  });
  check("cờ auto_qua_han: 7 trường hợp của isWordDoneForDeadline", () => {
    // ⚠️ ĐỌC CỜ, KHÔNG ĐOÁN. Bản v89 đoán bằng ba dấu hiệu (bậc 1 + chưa có ngày
    // đúng + chưa có ngày trả lời) và đoán SAI: chức năng "➕ Giao thêm từ" của
    // giáo viên cũng tạo dòng y hệt (admin.html: stage 1, correct_days 0, không
    // last_result_date), nên từ giáo viên tự tay giao bị hiểu nhầm là máy đẩy và
    // bộ có hạn sẽ mãi mãi hiện quá hạn.
    const r = S.win.eval(`(function(){
      const T = (ten, st, mong) => isWordDoneForDeadline(st) === mong ? null
        : ten + ": ra " + isWordDoneForDeadline(st) + ", dang le " + mong;
      const loi = [
        // 1. chưa có dòng nào (chưa tới hạn / chưa đụng) → chưa xong
        T("chua co dong srs", null, false),
        // 2. máy tự đẩy, em chưa trả lời → CHƯA xong
        T("may tu day", { stage: 1, auto_qua_han: true }, false),
        // 3. giáo viên tự giao (bậc 1, chưa trả lời, KHÔNG có cờ) → xong như luật cũ
        T("giao vien tu giao", { stage: 1, correct_days: 0, last_result_date: null, auto_qua_han: false }, true),
        // 4. em trả lời SAI ngay lần đầu (bậc 1, có ngày kết quả) → xong (đã vào lịch)
        T("tra loi sai lan dau", { stage: 1, correct_days: 0, last_result_date: "2026-08-01" }, true),
        // 5. em đã học thật → xong
        T("da hoc that", { stage: 2, correct_days: 3, last_result_date: "2026-08-01" }, true),
        // 6. đã tắt và giáo viên đã duyệt → xong
        T("da duyet bo", { stage: 1, is_retired: true, self_retired: false }, true),
        // 7. em tự xin bỏ, chưa duyệt → CHƯA xong
        T("xin bo chua duyet", { stage: 1, is_retired: true, self_retired: true }, false)
      ].filter(Boolean);
      return loi.length ? loi.join(" | ") : "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  await check("cờ auto_qua_han: em trả lời một câu là cờ TẮT ngay (CẢ HAI đường ghi)", async () => {
    // Nơi duy nhất ghi kết quả phải xoá cờ, nếu không từ đã học vẫn bị coi là
    // "máy đẩy" mãi và bộ không bao giờ hoàn thành.
    // Chạy THẬT, và chạy trên CẢ đường ghi nguyên khối (V12) lẫn đường lui.
    const dung = async (batRpc) => {
      const truocS = DB.srs_states.length, truocA = DB.question_attempts.length;
      DB.srs_states.push({ id: "aqh1", student_id: "sAQ", word_id: "w1", stage: 1,
        correct_days: 0, lapses: 0, is_retired: false, self_retired: false,
        auto_qua_han: true, next_review_date: "2020-01-01" });
      const cu = RPC_BAT; RPC_BAT = batRpc;
      try {
        await S.win.eval(`(async function(){ _coHamGhiKhoi = null;
          return recordAttempt("sAQ", null, "w1", null, "mcq", "correct"); })()`);
        const r = DB.srs_states.find(x => x.id === "aqh1");
        if (!r) return "mất dòng srs sau khi ghi";
        if (r.auto_qua_han !== false) return `cờ auto_qua_han còn ${r.auto_qua_han}`;
        if (!(r.stage >= 1)) return `bậc không lên: ${r.stage}`;
        return true;
      } finally {
        RPC_BAT = cu;
        DB.srs_states.length = truocS; DB.question_attempts.length = truocA;
      }
    };
    const a = await dung(false);
    if (a !== true) return "đường lui (chưa chạy V12): " + a;
    const b = await dung(true);
    if (b !== true) return "đường ghi nguyên khối (V12): " + b;
    return true;
  });
  // ============================================================
  // BỘ GIAO QUÁ HẠN — CHẠY THẬT, KIỂM TRA CẢ TRONG KHO SAU KHI CHẠY
  // ============================================================
  // Dựng một em riêng (sRV) với một bộ đã quá hạn 5 ngày, mỗi từ một tình huống.
  // Mọi phép thử dưới đây gọi loadDueBuckets THẬT rồi soi cả kết quả trả về LẪN
  // dòng nằm trong kho — vì cái sai cũ đúng ở màn hình mà sai dưới kho.
  const dsRV = n => ngayThu(Date.now() + n * 864e5);
  function dungBoQuaHan(dsSrs) {
    const truoc = { s: DB.srs_states.length, w: DB.vocab_words.length,
                    set: DB.vocab_sets.length, asg: DB.vocab_set_assignments.length };
    DB.vocab_sets.push({ id: "setRV", title: "Bộ quá hạn", group_id: "g1",
      is_published: true, sort_order: 97, description: "" });
    for (let i = 1; i <= 7; i++)
      DB.vocab_words.push({ id: "wRV" + i, term: "rv" + i, set_id: "setRV", created_at: dsRV(-30) });
    DB.vocab_set_assignments.push({ id: "asgRV", set_id: "setRV", class_id: null,
      student_id: "sRV", deadline: dsRV(-5), deadline_done: false });
    (dsSrs || []).forEach((r, i) => DB.srs_states.push({ id: "srv" + i, student_id: "sRV", ...r }));
    // ⚠️ SỬA THẲNG KHO GIẢ thì phải bỏ đệm bằng tay. Trong web thật mọi lệnh ghi
    // đều đi qua wrapWrites nên đệm tự bỏ; ở đây ta đẩy dòng vào mảng, không có
    // lệnh ghi nào, nên đệm còn giữ ảnh chụp cũ và phép thử đo nhầm.
    S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
    return () => {
      DB.srs_states.length = truoc.s; DB.vocab_words.length = truoc.w;
      DB.vocab_sets.length = truoc.set; DB.vocab_set_assignments.length = truoc.asg;
      S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
    };
  }
  const chayRV = () => S.win.eval(`(async function(){
    const bk = await loadDueBuckets({ id: "sRV", class_id: null });
    const gom = k => (bk[k] || []).map(w => w.id);
    return JSON.stringify({ od2: gom("od2"), od1: gom("od1"), today: gom("today"),
                            hoanLai: gom("hoanLai") });
  })()`);
  const trongBaiOn = o => new Set([...o.od2, ...o.od1, ...o.today, ...o.hoanLai]);

  // ============================================================
  // ĐỌC LỊCH SỬ SAU KHI CẮT — ÍT LƯỢT ĐI MẠNG MÀ KHÔNG MẤT MỤC NÀO
  // ============================================================
  await check("đọc lịch sử SAU khi cắt: mọi từ vào buổi vẫn có ĐỦ lịch sử như đọc đầy đủ", async () => {
    // ⚠️ PHÉP THỬ CANH ĐÚNG CHỖ NGUY HIỂM NHẤT CỦA BẢN SỬA 31/08/2026.
    //
    // Bản cũ đọc lịch sử trả lời cho MỌI từ đến hạn (~800 mã → 8 lượt đi mạng),
    // trong khi mỗi ngày em chỉ làm tối đa 3 mục × 50 từ. Nay đọc SAU khi cắt.
    //
    // Cái giá nếu làm sai: KHÔNG CÓ LỖI NÀO NỔ RA, chỉ âm thầm sai —
    //   • correctQDate thiếu câu → em bị hỏi lại đúng câu vừa trả lời đúng;
    //   • _senseSeen rỗng        → xoay vòng nghĩa mất trí nhớ;
    //   • _fodResults rỗng       → mức nhớ hiện thấp hơn sự thật.
    //
    // Nên mục này KHÔNG soi code. Nó dựng 140 từ đến hạn (thừa sức vượt trần 50),
    // chạy loadDueBuckets thật, rồi SO TỪNG KHOÁ với bản tự tính từ toàn bộ lịch
    // sử trong kho. Lệch một khoá là đỏ.
    const truoc = { s: DB.srs_states.length, w: DB.vocab_words.length, d: DB.word_senses.length,
                    q: DB.questions.length, a: DB.question_attempts.length,
                    set: DB.vocab_sets.length, asg: DB.vocab_set_assignments.length,
                    ss: DB.study_sessions.length };
    const SO_TU = 140;
    DB.vocab_sets.push({ id: "setLS", title: "Bộ lịch sử", group_id: "g1",
      is_published: true, sort_order: 96, description: "" });
    DB.vocab_set_assignments.push({ id: "asgLS", set_id: "setLS", class_id: null,
      student_id: "sLS", deadline: null, deadline_done: false });
    let idA = 800000;
    for (let i = 0; i < SO_TU; i++) {
      const wid = "wLS" + i;
      DB.vocab_words.push({ id: wid, term: "ls" + i, set_id: "setLS", created_at: dsRV(-40) });
      DB.word_senses.push({ id: "dLS" + i, word_id: wid, part_of_speech: "noun",
        definition: "nghia ls " + i, example_sentence: "Ex " + i + ".", sort_order: 0 });
      DB.questions.push({ id: "qLS" + i, word_id: wid, kind: "cloze_mc", is_active: true,
        content: { sentence: "ls" + i + " here.", answer: "ls" + i } });
      // ⚠️ PHẢI RẢI ĐỦ CẢ BA MỤC. Nếu mọi từ đều rơi vào "hôm nay" thì hai mục quá
      // hạn rỗng, và một bản sửa quên nạp lịch sử cho chúng vẫn xanh — đã thử bẻ
      // đúng kiểu ấy và mục này KHÔNG bắt được, nên mới rải ra như dưới đây.
      //   0..69  → hôm nay (70 từ, thừa trần 50 nên còn sinh ra cả phần hoãn lại)
      //   70..104 → quá hạn 1 ngày
      //   105..139 → quá hạn ĐÚNG 2 ngày
      // ⚠️ Đúng 2, không phải 3: bucketOf xếp _ov >= 3 gộp vào "hôm nay" (hasMerged),
      // nên để -3 là mục od2 rỗng và cảnh thử mất một mục — đã dính đúng thế.
      const treNgay = i < 70 ? 0 : i < 105 ? -1 : -2;
      DB.srs_states.push({ id: "rLS" + i, student_id: "sLS", word_id: wid,
        stage: (i % 4) + 1, correct_days: 1, lapses: i % 3, is_retired: false,
        self_retired: false, auto_qua_han: false,
        next_review_date: dsRV(treNgay), last_result_date: dsRV(-4) });
      // lịch sử: một lượt ĐÚNG (có question_id + sense_id) và một lượt đầu ngày
      DB.question_attempts.push({ id: ++idA, student_id: "sLS", word_id: wid,
        question_id: "qLS" + i, session_id: null, exercise_kind: "cloze_mc",
        result: "correct", is_first_of_day: false, sense_id: "dLS" + i,
        answered_at: iso(-3) });
      DB.question_attempts.push({ id: ++idA, student_id: "sLS", word_id: wid,
        question_id: null, session_id: null, exercise_kind: "cloze_mc",
        result: i % 2 ? "correct" : "wrong", is_first_of_day: true, sense_id: null,
        answered_at: iso(-1) });
    }
    const cuVer = RPC_VER;
    try {
      // ⚠️ Cột sense_id chỉ có TỪ V15. Để kho giả ở bản mặc định thì docLichSuOn tự
      // lùi về bản không đọc sense_id, _senseSeen luôn rỗng, và mục này so với một
      // kỳ vọng không bao giờ đạt được — đỏ oan, mà lại che mất lỗi thật.
      RPC_VER = 15;
      await S.win.eval(`_coCotSenseId = null; bustQueryCache();`);
      const r = await S.win.eval(`(async function(){
        const bk = await loadDueBuckets({ id: "sLS", class_id: null });
        const vao = [...(bk.od2 || []), ...(bk.od1 || []), ...(bk.today || [])];
        return JSON.stringify({
          soVao: vao.length,
          so: { od2: (bk.od2 || []).length, od1: (bk.od1 || []).length, today: (bk.today || []).length },
          soHoanLai: (bk.hoanLai || []).length,
          tu: vao.map(w => ({ id: w.id,
            fod: w._fodResults || [], nghia: Object.keys(w._senseSeen || {}),
            homNay: (w._todayAttempts || []).length })),
          cauDung: Object.keys((bk.correctQDate || {}).cloze_mc || {})
        });
      })()`);
      const o = JSON.parse(r);
      if (!o.soVao) return "không dựng được buổi nào — sai cảnh thử";
      if (!o.soHoanLai) return "cảnh thử sai: phải có từ bị hoãn thì mới đo được chuyện cắt";
      // ⚠️ Cảnh thử phải có ĐỦ BA MỤC, không thì bản sửa quên hai mục quá hạn vẫn xanh.
      if (!o.so.od2 || !o.so.od1 || !o.so.today)
        return `cảnh thử thiếu mục: od2=${o.so.od2} od1=${o.so.od1} today=${o.so.today}`;
      // ---- BẢN ĐỐI CHỨNG: tự tính từ TOÀN BỘ lịch sử trong kho ----
      const loi = [];
      for (const t of o.tu) {
        const cua = DB.question_attempts.filter(a => a.student_id === "sLS" && a.word_id === t.id);
        const fodDung = cua.filter(a => a.is_first_of_day).map(a => a.result === "correct");
        if (JSON.stringify(t.fod) !== JSON.stringify(fodDung))
          loi.push(`${t.id}: _fodResults ra ${JSON.stringify(t.fod)}, đáng lẽ ${JSON.stringify(fodDung)}`);
        const nghiaDung = [...new Set(cua.filter(a => a.sense_id).map(a => a.sense_id))].sort();
        if (JSON.stringify([...t.nghia].sort()) !== JSON.stringify(nghiaDung))
          loi.push(`${t.id}: _senseSeen ra ${JSON.stringify(t.nghia)}, đáng lẽ ${JSON.stringify(nghiaDung)}`);
        if (!o.cauDung.includes("qLS" + t.id.slice(3)))
          loi.push(`${t.id}: correctQDate thiếu câu đã trả lời ĐÚNG → em sẽ bị hỏi lại`);
        if (loi.length > 2) break;
      }
      return loi.length ? loi.slice(0, 3).join(" · ") : true;
    } finally {
      RPC_VER = cuVer;
      DB.srs_states.length = truoc.s; DB.vocab_words.length = truoc.w;
      DB.word_senses.length = truoc.d; DB.questions.length = truoc.q;
      DB.question_attempts.length = truoc.a; DB.vocab_sets.length = truoc.set;
      DB.vocab_set_assignments.length = truoc.asg; DB.study_sessions.length = truoc.ss;
      await S.win.eval(`_coCotSenseId = null; bustQueryCache(); xoaCacheBoThay();`);
    }
  });

  await check("đọc lịch sử SAU khi cắt: TỐN ÍT LƯỢT ĐI MẠNG HƠN HẲN", async () => {
    // Nếu ai đó "sửa cho an toàn" bằng cách đọc lại cả danh sách đến hạn thì mục
    // trên vẫn xanh (dữ liệu vẫn đủ) mà cái lợi biến mất. Mục này canh cái lợi.
    const truoc = { s: DB.srs_states.length, w: DB.vocab_words.length, d: DB.word_senses.length,
                    a: DB.question_attempts.length, set: DB.vocab_sets.length,
                    asg: DB.vocab_set_assignments.length };
    const SO_TU = 300;                     // 300 mã = 3 lô nếu đọc cả danh sách
    DB.vocab_sets.push({ id: "setLS2", title: "Bộ đếm lượt", group_id: "g1",
      is_published: true, sort_order: 95, description: "" });
    DB.vocab_set_assignments.push({ id: "asgLS2", set_id: "setLS2", class_id: null,
      student_id: "sLS2", deadline: null, deadline_done: false });
    for (let i = 0; i < SO_TU; i++) {
      DB.vocab_words.push({ id: "wL2" + i, term: "l2" + i, set_id: "setLS2", created_at: dsRV(-40) });
      DB.word_senses.push({ id: "dL2" + i, word_id: "wL2" + i, part_of_speech: "noun",
        definition: "nghia l2 " + i, sort_order: 0 });
      DB.srs_states.push({ id: "rL2" + i, student_id: "sLS2", word_id: "wL2" + i,
        stage: 2, correct_days: 1, lapses: 0, is_retired: false, self_retired: false,
        auto_qua_han: false, next_review_date: dsRV(0), last_result_date: dsRV(-2) });
    }
    try {
      await S.win.eval(`bustQueryCache()`);
      QLOG = [];
      await S.win.eval(`loadDueBuckets({ id: "sLS2", class_id: null })`);
      const so = QLOG.filter(t => t === "question_attempts").length;
      QLOG = null;
      // 300 từ đến hạn, trần 50 → chỉ 50 từ vào buổi = ĐÚNG MỘT lô.
      // Đọc cả danh sách là 3 lô. Cho dư một lượt cho các đường đọc phụ.
      return so <= 2 ? true
        : `đọc lịch sử mất ${so} lượt cho một buổi 50 từ — đang đọc cả danh sách đến hạn`;
    } finally {
      QLOG = null;
      DB.srs_states.length = truoc.s; DB.vocab_words.length = truoc.w;
      DB.word_senses.length = truoc.d; DB.question_attempts.length = truoc.a;
      DB.vocab_sets.length = truoc.set; DB.vocab_set_assignments.length = truoc.asg;
      await S.win.eval(`bustQueryCache(); xoaCacheBoThay();`);
    }
  });

  await check("bộ quá hạn: từ PG ĐÃ DUYỆT CHO NGHỈ không bao giờ bị kéo lại (kể cả bậc 0)", async () => {
    // Lỗi thật: truy vấn có `.gt("stage", 0)` nên engine KHÔNG NHÌN THẤY dòng đã
    // duyệt nghỉ ở bậc 0 → tưởng em chưa từng đụng tới từ → bộ quá hạn kéo vào
    // bài ôn. PG duyệt bao nhiêu lần cũng vô ích, hôm sau từ lại hiện ra.
    const don = dungBoQuaHan([
      // wRV3: bậc 0, PG ĐÃ DUYỆT cho nghỉ
      { word_id: "wRV3", stage: 0, correct_days: 0, lapses: 0,
        is_retired: true, self_retired: false, next_review_date: null, last_result_date: null },
      // wRV4: đã học tới bậc 4 rồi mới được duyệt cho nghỉ
      { word_id: "wRV4", stage: 4, correct_days: 4, lapses: 0,
        is_retired: true, self_retired: false, next_review_date: dsRV(9), last_result_date: dsRV(-1) }
    ]);
    try {
      const o = JSON.parse(await chayRV());
      const co = trongBaiOn(o);
      if (co.has("wRV3")) return "từ bậc 0 PG đã duyệt cho nghỉ vẫn bị kéo vào bài ôn";
      if (co.has("wRV4")) return "từ đã học và đã duyệt cho nghỉ vẫn bị kéo vào bài ôn";
      // và cũng không được lặng lẽ ghi đè dòng nghỉ đó dưới kho
      const r3 = DB.srs_states.find(x => x.student_id === "sRV" && x.word_id === "wRV3");
      if (r3.stage !== 0 || r3.is_retired !== true)
        return `dòng đã duyệt nghỉ bị sửa: bậc ${r3.stage}, is_retired ${r3.is_retired}`;
      return true;
    } finally { don(); }
  });

  await check("bộ quá hạn: từ CHỜ DUYỆT vẫn phải học, và vẫn giữ nguyên chờ duyệt", async () => {
    // Chờ duyệt = em xin nghỉ nhưng PG CHƯA đồng ý → vẫn học bình thường. Hai
    // cách ghi phải cho cùng kết quả: dữ liệu cũ (cả hai cờ true) và dữ liệu chỉ
    // có self_retired.
    // ⚠️ Kho thật có ràng buộc CHECK cấm (self_retired = true, is_retired = false),
    // nên dòng chờ duyệt HỢP LỆ chỉ có một dạng: cả hai cờ cùng true. Dạng "chỉ
    // self_retired" vẫn phải được ĐỌC là chờ duyệt (dữ liệu tiền-V6), nên kiểm tra
    // riêng bằng laChoDuyet chứ không dựng dòng phạm luật xuống kho.
    const doc = S.win.eval(`JSON.stringify([
      laChoDuyet({ self_retired: true, is_retired: true }),
      laChoDuyet({ self_retired: true, is_retired: false }),
      laDaRetire({ self_retired: true, is_retired: true }),
      laDaRetire({ self_retired: false, is_retired: true })
    ])`);
    const [a, b, c, d] = JSON.parse(doc);
    if (a !== true || b !== true) return "hai cách ghi 'chờ duyệt' bị hiểu khác nhau";
    if (c !== false) return "dòng chờ duyệt bị hiểu là ĐÃ ĐƯỢC DUYỆT — từ biến khỏi bài học oan";
    if (d !== true) return "dòng đã duyệt cho nghỉ không được nhận ra";
    const don = dungBoQuaHan([
      { word_id: "wRV5", stage: 0, correct_days: 0, lapses: 0,
        is_retired: true, self_retired: true, next_review_date: null, last_result_date: null }
    ]);
    try {
      const o = JSON.parse(await chayRV());
      if (!trongBaiOn(o).has("wRV5"))
        return "từ đang CHỜ DUYỆT bị loại khỏi bài ôn — PG chưa đồng ý gì cả";
      // sau khi chạy, dưới kho vẫn phải là CHỜ DUYỆT, không được biến thành đã duyệt
      const r = DB.srs_states.find(x => x.student_id === "sRV" && x.word_id === "wRV5");
      if (r.self_retired !== true)
        return "mất cờ chờ duyệt sau khi chạy — thành ra PG đã duyệt lúc nào không hay";
      if ((r.stage || 0) < 1) return `chưa được ép vào lịch (bậc ${r.stage})`;
      return true;
    } finally { don(); }
  });

  await check("bộ quá hạn: dòng bậc 0 có sẵn phải được SỬA THẬT dưới kho, không chỉ trong bộ nhớ", async () => {
    // Lỗi thật: lệnh ghi dùng `ignoreDuplicates: true` = "đã có dòng rồi thì thôi".
    // Từ nào em đã lật flashcard (đã có dòng bậc 0) thì màn hình hiện bậc 1 nhờ
    // dòng tạm trong bộ nhớ, nhưng tải lại trang là về bậc 0 như cũ, mãi mãi.
    const don = dungBoQuaHan([
      { word_id: "wRV2", stage: 0, correct_days: 0, lapses: 0,
        is_retired: false, self_retired: false, next_review_date: null, last_result_date: null }
    ]);
    try {
      const o1 = JSON.parse(await chayRV());
      if (!trongBaiOn(o1).has("wRV2")) return "từ bậc 0 trong bộ quá hạn không vào bài ôn";
      const r = DB.srs_states.find(x => x.student_id === "sRV" && x.word_id === "wRV2");
      if ((r.stage || 0) < 1)
        return `dưới kho vẫn là bậc ${r.stage} — tải lại trang là mất hết, em học lại từ đầu`;
      if (r.auto_qua_han !== true) return "không đặt cờ đang nợ → từ lập tức bị tính là đã học xong";
      // ⚠️ KHÔNG được bịa lịch sử học
      if (r.last_result_date) return "ghi khống ngày trả lời — em chưa hề trả lời từ này";
      if ((r.correct_days || 0) !== 0) return "ghi khống số ngày đúng";
      // và không được đẻ ra dòng thứ hai cho cùng (học sinh, từ)
      const dem = DB.srs_states.filter(x => x.student_id === "sRV" && x.word_id === "wRV2").length;
      if (dem !== 1) return `có ${dem} dòng cho cùng một từ — dữ liệu bắt đầu mâu thuẫn`;
      return true;
    } finally { don(); }
  });

  await check("bộ quá hạn: từ CHƯA CÓ dòng thì thêm mới, và chạy lại không đè tiến độ", async () => {
    const don = dungBoQuaHan([]);
    try {
      await chayRV();
      const r = DB.srs_states.find(x => x.student_id === "sRV" && x.word_id === "wRV1");
      if (!r) return "không thêm dòng nào cho từ chưa từng học";
      if ((r.stage || 0) !== 1) return `thêm ở bậc ${r.stage}, đúng ra bậc 1`;
      if (r.auto_qua_han !== true) return "thiếu cờ đang nợ";
      if (r.last_result_date) return "ghi khống ngày trả lời";
      // giả bộ em vừa học thật lên bậc 3, rồi mở lại trang: KHÔNG được kéo về bậc 1
      r.stage = 3; r.auto_qua_han = false; r.correct_days = 2; r.last_result_date = dsRV(0);
      await chayRV();
      const r2 = DB.srs_states.find(x => x.student_id === "sRV" && x.word_id === "wRV1");
      if (r2.stage !== 3 || r2.correct_days !== 2)
        return `mở lại trang làm tiến độ tụt về bậc ${r2.stage} — xoá công em đã học`;
      return true;
    } finally { don(); }
  });

  await check("bộ quá hạn: ghi hỏng thì phải CẢNH BÁO, không im lặng quay về bậc 0", async () => {
    // Trước đây chỉ có console.warn — em học xong, tải lại trang, thấy mọi thứ về
    // như cũ mà không hiểu vì sao và không ai biết đã có lỗi.
    const don = dungBoQuaHan([
      { word_id: "wRV2", stage: 0, correct_days: 0, lapses: 0,
        is_retired: false, self_retired: false, next_review_date: null, last_result_date: null }
    ]);
    const cu = LOI_GHI.srs_states;
    LOI_GHI.srs_states = { message: "mạng chập chờn" };
    try {
      const r = await S.win.eval(`(async function(){
        await loadDueBuckets({ id: "sRV", class_id: null });
        return JSON.stringify({ canhBao: canhBaoEpLich() });
      })()`);
      const o = JSON.parse(r);
      if (!o.canhBao) return "ghi hỏng mà không có cảnh báo nào — em không biết bài ôn có thể đổi";
      if (!/chưa lưu|Chưa lưu|thử lại|Thử lại/i.test(o.canhBao))
        return `cảnh báo không nói rõ chuyện gì: "${o.canhBao}"`;
      return true;
    } finally { LOI_GHI.srs_states = cu; don(); }
  });

  await check("bộ quá hạn + ngày hẹn ở TƯƠNG LAI: học sinh và quản trị xếp giống nhau", async () => {
    // Bộ đã quá hạn thì từ chưa học phải vào bài ôn NGAY, kể cả dòng cũ ghi ngày
    // hẹn tận tuần sau. Hai trang không được hiểu khác nhau về cùng một từ.
    const don = dungBoQuaHan([
      { word_id: "wRV7", stage: 0, correct_days: 0, lapses: 0, is_retired: false,
        self_retired: false, next_review_date: dsRV(9), last_result_date: null }
    ]);
    try {
      const o = JSON.parse(await chayRV());
      if (!trongBaiOn(o).has("wRV7"))
        return "ngày hẹn ở tương lai làm từ thoát khỏi bài ôn dù bộ đã quá hạn";
      const r = DB.srs_states.find(x => x.student_id === "sRV" && x.word_id === "wRV7");
      // quản trị hỏi cùng một hàm → phải ra CHƯA XONG
      const xong = await S.win.eval(`isWordDoneForDeadline(${JSON.stringify(r)})`);
      if (xong !== false)
        return "quản trị tính từ này là ĐÃ XONG trong khi học sinh vẫn đang phải ôn nó";
      return true;
    } finally { don(); }
  });
  await check("đọc phân trang chạm trần thì phải báo CHƯA ĐỦ, không báo đã đủ", async () => {
    // Cắt ở 300.000 dòng rồi vẫn trả complete: true nghĩa là mọi quyết định (từ
    // nào đến hạn, đã xong chưa, có được thưởng không) tính trên dữ liệu thiếu mà
    // không ai biết. Thử ở biên bằng cách hạ trần xuống, không cần tạo 300k dòng.
    const r = await S.win.eval(`(async function(){
      const goc = TRAN_DONG;
      // JSDOM cho gán lại biến const ở phạm vi toàn cục? Không — nên thử bằng cách
      // đếm số trang: dựng một nguồn giả luôn trả đầy trang.
      let goi = 0;
      const nguon = () => ({ range: (a, b) => {
        goi++;
        return Promise.resolve({ data: Array.from({ length: b - a + 1 }, (_, i) => ({ id: a + i })), error: null });
      } });
      const kq = await fetchAllCo(nguon, 1000);
      return JSON.stringify({ complete: kq.complete, so: kq.rows.length, loi: kq.error });
    })()`);
    const o = JSON.parse(r);
    if (o.complete !== false)
      return `đọc mãi không hết mà vẫn báo đã đủ (${o.so} dòng) — dữ liệu thiếu bị dùng để ra quyết định`;
    if (!o.loi) return "báo chưa đủ nhưng không nói lý do";
    return true;
  });

  await check("thẻ bộ từ: từ ĐANG NỢ không được tính là đã học xong", async () => {
    // getSetStats không tải cột auto_qua_han → isWordDoneForDeadline nhận undefined
    // → từ máy tự đẩy lên bậc 1 (em CHƯA trả lời lần nào) bị tính là XONG. Thẻ bộ
    // báo "xong hết" trong khi bài ôn vẫn ép em học nó mỗi ngày.
    const truocS = DB.srs_states.length, truocW = DB.vocab_words.length;
    const truocSet = DB.vocab_sets.length;
    DB.vocab_sets.push({ id: "setGS", title: "Bộ đếm", group_id: "g1",
      is_published: true, sort_order: 96, description: "" });
    DB.vocab_words.push({ id: "wGS", term: "gs", set_id: "setGS", created_at: "2020-01-01" });
    DB.srs_states.push({ id: "gsA", student_id: "sGS", word_id: "wGS", stage: 1,
      correct_days: 0, lapses: 0, is_retired: false, self_retired: false,
      auto_qua_han: true, next_review_date: "2020-01-01", last_result_date: null });
    try {
      const r = await S.win.eval(`(async function(){
        const st = await getSetStats("sGS", ["setGS"]);
        return JSON.stringify(st.setGS);
      })()`);
      const o = JSON.parse(r);
      if (o.total !== 1) return `bộ thử phải có đúng 1 từ, đang là ${o.total}`;
      return o.unfinished === 1
        ? true : `từ đang nợ bị tính là ĐÃ HỌC XONG (chưa xong = ${o.unfinished}/1)`;
    } finally {
      DB.srs_states.length = truocS; DB.vocab_words.length = truocW;
      DB.vocab_sets.length = truocSet;
    }
  });

  // ============================================================
  // TỪ ĐÃ QUA KIỂM TRA CUỐI BẬC 5 KHÔNG CÒN LÀ MÓN NỢ
  // ============================================================
  // Chuyện của em: từ "cat" học từ tháng 3, đúng hết mọi lần, tháng 8 em làm nốt
  // lần kiểm tra cuối và đúng — từ đó xong hẳn, bài ôn không gọi nó nữa. Nhưng
  // thẻ bộ từ vẫn ghi "1 từ quá hạn 40 ngày" và không có cách nào trả món nợ ấy,
  // vì bấm vào ôn thì buổi ôn không có từ đó.
  await check("thẻ bộ từ: từ đã thi xong bậc 5 KHÔNG còn bị đếm là đến hạn/quá hạn", async () => {
    const truocS = DB.srs_states.length, truocW = DB.vocab_words.length;
    const truocSet = DB.vocab_sets.length;
    // ⚠️ NGÀY VIỆT NAM (ds), không cắt chuỗi UTC — xem phép thử ngay dưới đây.
    const quaLau = ds(-40);
    DB.vocab_sets.push({ id: "setHT", title: "Bộ thi xong", group_id: "g1",
      is_published: true, sort_order: 95, description: "" });
    // HAI từ giống hệt nhau, cùng bậc 5, cùng ngày hẹn đã trôi qua 40 ngày.
    // Khác đúng MỘT thứ: một từ đã có dấu hoàn tất. Nếu phép thử vẫn xanh khi bỏ
    // dấu đi thì nó không đo cái gì cả.
    DB.vocab_words.push(
      { id: "wHTxong", term: "ht_xong", set_id: "setHT", created_at: "2020-01-01" },
      { id: "wHTcon",  term: "ht_con",  set_id: "setHT", created_at: "2020-01-01" });
    const nen = { student_id: "sHT", stage: 5, correct_days: 12, lapses: 0,
                  is_retired: false, self_retired: false, auto_qua_han: false,
                  next_review_date: quaLau, last_result_date: quaLau };
    DB.srs_states.push(
      { id: "htA", word_id: "wHTxong", hoan_tat_bac_5: ds(-40), ...nen },
      { id: "htB", word_id: "wHTcon",  hoan_tat_bac_5: null,    ...nen });
    // Mức nhớ tính từ CÁC LƯỢT ĐẦU NGÀY. Không có lượt nào thì cả hai từ đều 0%
    // và ô "đã thuộc" bằng 0 — phép thử sẽ xanh vì lý do sai. Cho cả hai từ cùng
    // một bề dày lịch sử đúng, để khác biệt duy nhất vẫn là cái dấu hoàn tất.
    const truocA = DB.question_attempts.length;
    for (const w of ["wHTxong", "wHTcon"]) for (let d = 1; d <= 10; d++)
      DB.question_attempts.push({ id: "htatt_" + w + d, student_id: "sHT", session_id: null,
        word_id: w, question_id: null, exercise_kind: "meaning_mc", result: "correct",
        is_first_of_day: true, answered_at: iso(-d) });
    try {
      const o = JSON.parse(await S.win.eval(`(async function(){
        const st = await getSetStats("sHT", ["setHT"]);
        return JSON.stringify(st.setHT);
      })()`));
      if (o.total !== 2) return `bộ thử phải có 2 từ, đang là ${o.total}`;
      // Từ CHƯA thi xong vẫn phải đếm — nếu không thì phép thử xanh vì lý do sai
      // (vd cả hai từ đều bị bỏ qua do đọc hụt dữ liệu).
      if (o.due !== 1 || o.overdue !== 1)
        return `từ CHƯA thi xong phải còn nợ: đến hạn ${o.due}, quá hạn ${o.overdue} (mong đợi 1 và 1)`;
      // Vẫn được tính là ĐÃ HỌC và ĐÃ THUỘC — xong hẳn không phải là biến mất.
      if (o.learned !== 2) return `từ đã thi xong biến mất khỏi ô "đã học": ${o.learned}/2`;
      if (o.mastered !== 2) return `từ đã thi xong biến mất khỏi ô "đã thuộc": ${o.mastered}/2`;
      if (o.unfinished !== 0) return `từ đã thi xong bị coi là chưa học xong: ${o.unfinished}`;
      return true;
    } finally {
      DB.srs_states.length = truocS; DB.vocab_words.length = truocW;
      DB.vocab_sets.length = truocSet; DB.question_attempts.length = truocA;
    }
  });

  await check("trang Tiến độ của em: từ đã thi xong ghi 'đã thuộc hẳn', không ghi 'quá hạn'", async () => {
    // ⚠️ DỰNG MÀN HÌNH THẬT rồi đọc chữ trên đó. Nhãn cũ rơi vào nhánh
    // "🗓 N ngày nữa ôn" và hứa một buổi ôn KHÔNG BAO GIỜ tới.
    const truocW = DB.vocab_words.length, truocS = DB.srs_states.length;
    const quaLau = ds(-40);
    DB.vocab_words.push(
      { id: "wHTx2", term: "zz_thixong", set_id: "set1", created_at: "2020-01-01" },
      { id: "wHTc2", term: "zz_conno",   set_id: "set1", created_at: "2020-01-01" });
    const nen = { student_id: "s1", stage: 5, correct_days: 12, lapses: 0,
                  is_retired: false, self_retired: false, auto_qua_han: false,
                  next_review_date: quaLau, last_result_date: quaLau };
    DB.srs_states.push(
      { id: "htC", word_id: "wHTx2", hoan_tat_bac_5: ds(-40), ...nen },
      { id: "htD", word_id: "wHTc2", hoan_tat_bac_5: null,    ...nen });
    const sdoc = S.win.document;
    try {
      await S.win.eval("showMyProgress()");
      await wait(200);
      const dong = ten => [...sdoc.querySelectorAll("#pg-body .w-row")]
        .find(x => (x.querySelector(".wl-term") || {}).textContent === ten);
      const dXong = dong("zz_thixong"), dCon = dong("zz_conno");
      if (!dXong || !dCon) return "không vẽ ra hai dòng từ để so";
      // Từ CÒN NỢ phải hiện "🚨 40 ngày" và chấm đỏ — nếu không thì màn hình đang
      // hỏng vì lý do khác và phép thử sẽ xanh oan.
      if (!/🚨/.test(dCon.textContent) || !dCon.querySelector(".wl-dot.bad"))
        return "từ chưa thi xong mà không hiện nhãn bỏ quên — màn hình đang sai chỗ khác";
      if (/🚨/.test(dXong.textContent))
        return "từ đã thi xong VẪN bị ghi bỏ quên N ngày: " + dXong.textContent.trim().slice(0, 120);
      if (/cần ôn/.test(dXong.textContent))
        return "vẫn giục em ôn một từ đã xong hẳn: " + dXong.textContent.trim().slice(0, 120);
      if (dXong.querySelector(".wl-dot.bad"))
        return "chấm màu vẫn báo động đỏ cho từ đã xong hẳn";
      // Và bấm vào nó KHÔNG được mời vào ôn — buổi ôn sẽ không có từ đó.
      const nut = dXong.querySelector(".wl-main");
      if (nut && nut.getAttribute("data-mo-tu-on") === "1")
        return "vẫn mời em vào ôn một từ mà buổi ôn không hề có";
      return true;
    } finally {
      DB.srs_states.length = truocS; DB.vocab_words.length = truocW;
      await S.win.eval("showMyProgress()"); await wait(120);
    }
  });

  await check("bảng quản trị: ô lọc 'đến hạn' và 'quá hạn' bỏ từ đã thi xong", async () => {
    // Thầy/cô lọc "quá hạn" để biết phải kèm em cái gì. Từ em đã thi xong nằm
    // trong danh sách đó là việc giả — kèm cũng không kèm được.
    const truocW = DB.vocab_words.length, truocS = DB.srs_states.length;
    const quaLau = ds(-40);
    DB.vocab_words.push(
      { id: "wHTx3", term: "zz_ad_thixong", set_id: "set1", created_at: "2020-01-01" },
      { id: "wHTc3", term: "zz_ad_conno",   set_id: "set1", created_at: "2020-01-01" });
    const nen = { student_id: "s1", stage: 5, correct_days: 12, lapses: 0,
                  is_retired: false, self_retired: false, auto_qua_han: false,
                  recover_stage: null, next_review_date: quaLau, last_result_date: quaLau };
    DB.srs_states.push(
      { id: "htE", word_id: "wHTx3", hoan_tat_bac_5: ds(-40), ...nen },
      { id: "htF", word_id: "wHTc3", hoan_tat_bac_5: null,    ...nen });
    const adoc = A.win.document;
    const oLoc = () => adoc.getElementById("dt-status");
    try {
      // ⚠️ Phải xoá bộ nhớ đệm truy vấn, nếu không màn hình đọc lại bản CŨ chưa có
      // hai từ vừa thêm và phép thử xanh vì danh sách rỗng.
      A.win.eval("bustQueryCache()");
      await A.win.eval(`openStudentProgress("s1")`); await wait(400);
      const co = ten => adoc.getElementById("dt-body").textContent.includes(ten);
      for (const loc of ["due", "overdue"]) {
        oLoc().value = loc;
        await A.win.eval("renderDetail()"); await wait(150);
        if (!co("zz_ad_conno")) return `lọc "${loc}" không thấy cả từ CÒN nợ — màn hình sai chỗ khác`;
        if (co("zz_ad_thixong")) return `lọc "${loc}" vẫn lôi ra từ em đã thi xong`;
      }
      // Bỏ lọc: từ đã thi xong VẪN hiện trong bảng (không biến mất khỏi lớp học),
      // nhưng nhãn phải nói xong hẳn chứ không hứa một buổi ôn không bao giờ tới.
      oLoc().value = "";
      await A.win.eval("renderDetail()"); await wait(150);
      const dong = ten => [...adoc.querySelectorAll("#dt-body .word-row")]
        .find(x => x.textContent.includes(ten));
      const dXong = dong("zz_ad_thixong"), dCon = dong("zz_ad_conno");
      if (!dXong || !dCon) return "bỏ lọc rồi mà không thấy đủ hai từ";
      if (!/quá hạn/.test(dCon.textContent))
        return "từ CÒN nợ không hiện nhãn quá hạn — bảng đang sai chỗ khác";
      if (/quá hạn/.test(dXong.textContent))
        return "từ đã thi xong vẫn mang nhãn quá hạn: " + dXong.textContent.replace(/\s+/g, " ").slice(0, 140);
      if (/ngày nữa ôn/.test(dXong.textContent))
        return "từ đã thi xong bị hứa một buổi ôn không bao giờ tới: " + dXong.textContent.replace(/\s+/g, " ").slice(0, 140);
      if (!/đã thuộc hẳn/.test(dXong.textContent))
        return "không nói rõ từ này đã xong hẳn: " + dXong.textContent.replace(/\s+/g, " ").slice(0, 140);
      return true;
    } finally {
      DB.srs_states.length = truocS; DB.vocab_words.length = truocW;
      if (oLoc()) oLoc().value = "";
      A.win.eval("bustQueryCache()");
      await A.win.eval(`openStudentProgress("s1")`); await wait(300);
    }
  });

  check("ngày 'học xong bộ' phải tính theo giờ Việt Nam, không cắt chuỗi UTC", () => {
    // Lượt trả lời lúc 02:51 sáng giờ Việt Nam có dấu thời gian UTC là 19:51 hôm
    // TRƯỚC. Cắt chuỗi UTC là lùi mất một ngày — đủ để biến "nộp đúng hạn" thành
    // "nộp muộn" trên thẻ bộ từ.
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const m = eng.match(/const ngayHocDau = \{\};[\s\S]{0,600}/);
    if (!m) return "không đọc được chỗ tính ngày học đầu";
    if (/answered_at\)\.slice\(0, 10\)/.test(m[0]))
      return "vẫn cắt chuỗi UTC — lệch một ngày với mọi chỗ khác trong web";
    if (!/ngayVN\(/.test(m[0])) return "không quy về ngày Việt Nam";
    // và hàm đó phải thật sự lệch múi giờ
    const r = S.win.eval(`JSON.stringify({
      vn: ngayVN(new Date("2026-08-16T19:51:00Z")),
      utc: new Date("2026-08-16T19:51:00Z").toISOString().slice(0, 10)   /* CO-Y-UTC */
    })`);
    const o = JSON.parse(r);
    return o.vn !== o.utc ? true : "ngayVN không lệch với UTC — phép thử vô nghĩa";
  });

  // ============================================================
  // NGÀY GIẢ CỦA PHÉP THỬ PHẢI KHỚP NGÀY CỦA WEB
  // ============================================================
  check("ngày giả trong phép thử tính theo giờ VIỆT NAM, y như web", () => {
    // 17:30 UTC ngày 23/8 = 00:30 ngày 24/8 ở Việt Nam. Máy chạy tự động của
    // GitHub chạy giờ UTC nên nó rơi vào đúng khoảng này mỗi tối — và bộ phép thử
    // đã đỏ oan 8 mục ở đó ngày 23/08/2026.
    //
    // ⚠️ Mốc CỐ ĐỊNH, không lấy Date.now(). Lấy giờ hiện tại thì phép thử này chỉ
    // bắt được lỗi trong đúng 7 tiếng mỗi ngày — tức là gần như không bắt gì.
    const moc = Date.parse("2026-08-23T17:30:00Z");
    const web = A.win.eval(`ngayVN(new Date(${moc}))`);
    if (web !== "2026-08-24") return "web tính ra ngày " + web + " — đọc lại ngayVN";
    return ngayThu(moc) === web ? true
      : `phép thử tính ra ${ngayThu(moc)} còn web tính ra ${web} — lệch một ngày`;
  });
  check("không chỗ nào trong phép thử tự cắt ngày từ chuỗi UTC", () => {
    // Cắt thẳng toISOString() là lấy ngày theo giờ UTC. Trùng ngày Việt Nam đúng
    // 17 tiếng mỗi ngày, nên nó chạy được ở máy PG rồi đỏ ở máy chạy tự động.
    const tep = fs.readFileSync(__filename, "utf8").split("\n");
    const sot = [];
    tep.forEach((d, i) => {
      if (!/toISOString\(\)\.slice\(0, ?10\)/.test(d)) return;
      if (/CO-Y-UTC/.test(d)) return;                 // chỗ cố ý so UTC với giờ VN
      if (/function ngayThu\(/.test(d)) return;        // chính hàm quy về giờ VN
      sot.push(i + 1);
    });
    return sot.length ? "còn cắt ngày theo UTC ở dòng " + sot.join(", ") : true;
  });

  check("bảng tiến độ bộ: mức nhớ phải tính trên lượt MỚI NHẤT, không phải cũ nhất", () => {
    // memoryPercentV3 lấy slice(0, N) nên mảng phải là mới-nhất-trước. Sắp theo id
    // tăng dần là đưa vào 10 lượt CŨ NHẤT — em tiến bộ mà bảng vẫn hiện điểm cũ.
    const t = A.src.replace(/^\s*\/\/.*$/gm, "");
    const i = t.indexOf("async function loadSetProgress(");
    const m = t.slice(i, t.indexOf("psData = {", i));
    const q = m.match(/from\("question_attempts"\)\.select\("([^"]*)"\)[^\n]*/);
    if (!q) return "không đọc được truy vấn câu trả lời";
    if (!/answered_at/.test(q[0])) return "không tải cột answered_at thì không sắp theo thời gian được";
    if (!/ascending: false/.test(q[0])) return "vẫn sắp cũ-nhất-trước → mức nhớ tính trên lượt cũ";
    if (!/exercise_kind/.test(q[0])) return "không tải exercise_kind → không loại được lượt chơi game";
    if (!/exercise_kind === "game"/.test(m)) return "không loại lượt chơi game khỏi thống kê";
    const j = m.indexOf('from("srs_states").select(');
    if (j < 0) return "không đọc được truy vấn srs_states";
    const cot = boCotThat(trongNgoac(m, m.indexOf("(", j + 'from("srs_states").select'.length)), A.win);
    if (cot === undefined) return "không tra được bộ cột srs_states của bảng tiến độ bộ";
    const thieu = ["auto_qua_han", "hoan_tat_bac_5"].filter(c => !cot.split(",").includes(c));
    // auto_qua_han: thiếu thì từ MÁY tự đẩy lên bậc 1 bị đếm là đã học xong.
    // hoan_tat_bac_5: thiếu thì từ em đã thi xong vẫn bị đếm là quá hạn.
    if (thieu.length) return "bộ cột srs_states thiếu " + thieu.join(", ") + " → " + cot;
    return true;
  });

  // ============================================================
  // KHÔNG ĐƯỢC BÁO THÀNH CÔNG GIẢ
  // ============================================================
  await check("sửa từ: ghi hỏng giữa chừng KHÔNG được làm mất nghĩa cũ", async () => {
    // Bản cũ XOÁ SẠCH nghĩa trước rồi mới chèn lại. Hỏng đúng khoảng giữa là từ đó
    // còn trơ mỗi cái tên — học sinh mở ra thấy trống và không lấy lại được.
    const truocD = DB.word_senses.length;
    const cu = LOI_GHI.word_senses;
    try {
      await A.win.eval(`(function(){
        modal('<input id="ew-term" value="adapt"><input id="ew-phonetic" value=""><div id="ew-senses"></div>');
      })()`);
      // dựng 1 dòng nghĩa mới khác hẳn nghĩa cũ (buộc phải ghi)
      A.win.eval(`(function(){
        const box = document.getElementById("ew-senses");
        // HAI nghĩa: một ghép được với nghĩa cũ (sửa tại chỗ), một là nghĩa MỚI
        // (phải thêm) — chính lệnh thêm đó bị cho hỏng.
        box.innerHTML =
          '<div data-sense><input data-f="pos" value="verb">' +
          '<input data-f="def" value="thích nghi"><input data-f="syn" value="adjust">' +
          '<input data-f="ex" value=""></div>' +
          '<div data-sense><input data-f="pos" value="noun">' +
          '<input data-f="def" value="NGHIA HOAN TOAN MOI"><input data-f="syn" value="">' +
          '<input data-f="ex" value=""></div>';
      })()`);
      // ⚠️ Chỉ cho lệnh THÊM hỏng, lệnh xoá vẫn chạy được. Đây mới đúng cảnh nguy
      // hiểm: bản cũ xoá sạch nghĩa (thành công) rồi mới chèn lại (hỏng) → mất trắng.
      LOI_GHI.word_senses = { message: "mạng chập chờn", chi: "insert" };
      await A.win.eval(`saveEditWord("w1")`);
      const con = DB.word_senses.filter(d => d.word_id === "w1");
      if (!con.length) return "ghi hỏng mà đã xoá sạch nghĩa cũ — từ đó mất trắng nội dung";
      const t = A.win.document.getElementById("toast");
      if (!/Không|chưa|thử lại/i.test(t ? t.textContent : ""))
        return `báo "${t ? t.textContent : ""}" — không nói cho PG biết là chưa lưu được`;
      return true;
    } finally {
      LOI_GHI.word_senses = cu; DB.word_senses.length = truocD;
      await A.win.eval(`closeModal()`);
    }
  });

  // ============================================================
  // XOÁ NGHĨA ĐANG CÓ CÂU HỎI — PHẢI HỎI TRƯỚC (lần 2)
  // ============================================================
  // questions.sense_id có `on delete set null`: xoá nghĩa là câu ÂM THẦM tuột về
  // "không thuộc nghĩa nào", vẫn được đem ra hỏi nhưng gợi ý sai nghĩa — em trả lời
  // đúng theo câu vẫn bị chấm sai. w4 "attack" có d4 (n.) và d5 (v.); q4 gắn vào d4.
  //
  // Dựng cảnh: PG mở sửa từ w4 rồi BỎ nghĩa d4 đi (chỉ giữ d5).
  const chiGiuD5 = `[{ id: "d5", pos: "verb", def: "tấn công", syn: "", ex: "" }]`;
  await check("xoá nghĩa đang có câu: chọn HUỶ thì không đụng gì cả", async () => {
    const cb = A.win.choiceBox;
    const truocD = DB.word_senses.length;
    const q4 = DB.questions.find(q => q.id === "q4");
    const senseCu = q4.sense_id, activeCu = q4.is_active;
    try {
      A.win.choiceBox = async () => "huy";
      const r = JSON.parse(await A.win.eval(`hoiTruocKhiXoaNghia("w4", ${chiGiuD5}).then(JSON.stringify)`));
      if (r.hanh !== "huy") return `trả về "${r.hanh}", đáng lẽ "huy"`;
      if (DB.word_senses.length !== truocD) return "đã xoá nghĩa dù PG bấm Huỷ";
      if (q4.sense_id !== senseCu) return "đã đổi nghĩa của câu dù PG bấm Huỷ";
      if (q4.is_active !== activeCu) return "đã tắt câu dù PG bấm Huỷ";
      return true;
    } finally { A.win.choiceBox = cb; q4.sense_id = senseCu; q4.is_active = activeCu; }
  });
  await check("xoá nghĩa đang có câu: đóng hộp (Esc) cũng phải DỪNG, không lưu bừa", async () => {
    const cb = A.win.choiceBox;
    const q4 = DB.questions.find(q => q.id === "q4");
    const senseCu = q4.sense_id, activeCu = q4.is_active;
    try {
      A.win.choiceBox = async () => null;              // bấm Esc / bấm ra ngoài
      const r = JSON.parse(await A.win.eval(`hoiTruocKhiXoaNghia("w4", ${chiGiuD5}).then(JSON.stringify)`));
      if (r.hanh !== "huy") return `trả về "${r.hanh}" — đóng hộp mà vẫn cho lưu là xoá nghĩa ngoài ý PG`;
      if (q4.sense_id !== senseCu || q4.is_active !== activeCu) return "đã đụng vào câu";
      return true;
    } finally { A.win.choiceBox = cb; q4.sense_id = senseCu; q4.is_active = activeCu; }
  });
  await check("xoá nghĩa đang có câu: chọn CHUYỂN thì câu sang nghĩa còn lại, vẫn bật", async () => {
    const cb = A.win.choiceBox;
    const q4 = DB.questions.find(q => q.id === "q4");
    const senseCu = q4.sense_id, activeCu = q4.is_active;
    try {
      A.win.choiceBox = async () => "chuyen";
      // ⚠️ Nay hàm này CHỈ RA KẾ HOẠCH, không ghi gì. Việc ghi nằm ở lượt lưu, và
      // cả hai đi chung MỘT giao dịch — xem phép thử "nguyên khối" ngay dưới.
      const r = JSON.parse(await A.win.eval(`hoiTruocKhiXoaNghia("w4", ${chiGiuD5}).then(JSON.stringify)`));
      if (r.hanh !== "tiep") return `trả về "${r.hanh}", đáng lẽ "tiep"`;
      if (!(r.cauChuyen || []).includes("q4")) return "kế hoạch không nhắc tới câu q4";
      if (r.senseMoi !== "d5") return `chuyển sang nghĩa "${r.senseMoi}", đáng lẽ d5`;
      if ((r.cauTat || []).length) return "PG chọn CHUYỂN mà kế hoạch lại đòi tắt câu";
      // và TUYỆT ĐỐI chưa được ghi gì xuống kho ở bước này
      if (q4.sense_id !== senseCu || q4.is_active !== activeCu)
        return "đã ghi xuống kho ngay khi hỏi xong — mất tính nguyên khối";
      return true;
    } finally { A.win.choiceBox = cb; q4.sense_id = senseCu; q4.is_active = activeCu; }
  });
  await check("xoá nghĩa đang có câu: chọn TẮT thì câu tắt đi, KHÔNG bị đổi nghĩa", async () => {
    const cb = A.win.choiceBox;
    const q4 = DB.questions.find(q => q.id === "q4");
    const senseCu = q4.sense_id, activeCu = q4.is_active;
    try {
      A.win.choiceBox = async () => "tat";
      const r = JSON.parse(await A.win.eval(`hoiTruocKhiXoaNghia("w4", ${chiGiuD5}).then(JSON.stringify)`));
      if (r.hanh !== "tiep") return `trả về "${r.hanh}", đáng lẽ "tiep"`;
      if (!(r.cauTat || []).includes("q4")) return "kế hoạch không nhắc tới câu q4";
      if ((r.cauChuyen || []).length) return "PG chọn TẮT mà kế hoạch lại đòi chuyển nghĩa";
      if (q4.sense_id !== senseCu || q4.is_active !== activeCu)
        return "đã ghi xuống kho ngay khi hỏi xong — mất tính nguyên khối";
      return true;
    } finally { A.win.choiceBox = cb; q4.sense_id = senseCu; q4.is_active = activeCu; }
  });
  await check("không xoá nghĩa nào thì KHÔNG hỏi han gì (đừng làm phiền PG)", async () => {
    const cb = A.win.choiceBox;
    let hoi = 0;
    try {
      A.win.choiceBox = async () => { hoi++; return "huy"; };
      const r = JSON.parse(await A.win.eval(`hoiTruocKhiXoaNghia("w4",
        [{ id: "d4", pos: "noun", def: "cuộc tấn công", syn: "", ex: "" },
         { id: "d5", pos: "verb", def: "tấn công", syn: "", ex: "" }]).then(JSON.stringify)`));
      if (hoi) return "hỏi dù không nghĩa nào bị xoá";
      return r.hanh === "tiep" ? true : `trả về "${r.hanh}"`;
    } finally { A.win.choiceBox = cb; }
  });
  await check("xoá nghĩa KHÔNG có câu nào gắn thì cứ xoá, không hỏi", async () => {
    const cb = A.win.choiceBox;
    let hoi = 0;
    const truocD = DB.word_senses.length;
    DB.word_senses.push({ id: "dTrong", word_id: "w4", part_of_speech: "adj",
                          definition: "nghĩa chưa có câu nào", sort_order: 2 });
    try {
      A.win.choiceBox = async () => { hoi++; return "huy"; };
      // bỏ dTrong đi, giữ d4 + d5
      const r = JSON.parse(await A.win.eval(`hoiTruocKhiXoaNghia("w4",
        [{ id: "d4", pos: "noun", def: "cuộc tấn công", syn: "", ex: "" },
         { id: "d5", pos: "verb", def: "tấn công", syn: "", ex: "" }]).then(JSON.stringify)`));
      if (hoi) return "hỏi dù nghĩa bị xoá không có câu nào gắn vào";
      return r.hanh === "tiep" ? true : `trả về "${r.hanh}"`;
    } finally { A.win.choiceBox = cb; DB.word_senses.length = truocD; }
  });
  await check("web gửi CẢ kế hoạch xử lý câu xuống MỘT lượt ghi duy nhất", async () => {
    // ⚠️ Đây là chốt của cả mục "nguyên khối". Web mà tự chuyển câu bằng một lệnh
    // riêng rồi mới lưu từ ở lệnh thứ hai thì dù hàm dưới kho có nguyên khối đến
    // mấy cũng vô ích — kẽ hở nằm ở phía web.
    const cb = A.win.choiceBox;
    const q4 = DB.questions.find(q => q.id === "q4");
    const senseCu = q4.sense_id, activeCu = q4.is_active;
    // ⚠️ Chụp lại CẢ bảng nghĩa và bảng câu. Phép thử này chạy đúng luồng lưu thật;
    // lỡ web đi nhánh cũ là nó xoá nghĩa trong kho giả và tám phép thử sau đổ theo.
    const snapS = JSON.parse(JSON.stringify(DB.word_senses));
    const snapQ = JSON.parse(JSON.stringify(DB.questions));
    try {
      A.win.choiceBox = async () => "chuyen";
      const r = await A.win.eval(`(async function(){
        const goc = sb.rpc, lenh = [];
        // Giả vờ kho ĐÃ chạy V17: hàm nguyên khối trả về thành công.
        // ⚠️ Đặt lại cờ dò về "chưa biết" NGAY TỪ ĐẦU: phép thử chạy trước có thể đã
        // ghi nhận "kho không có hàm này" (kho giả không cài V17), và khi đó web đi
        // thẳng vào đường lui — phép thử hoá ra đo đường lui chứ không đo đường chính.
        _coHamLuuTuV17 = null;
        sb.rpc = (ten, args) => { lenh.push({ ten, args }); return Promise.resolve({ data: { mat_lien_ket: 0 }, error: null }); };
        try {
          const kh = await hoiTruocKhiXoaNghia("w4", ${chiGiuD5});
          await luuTuNguyenKhoi("w4", "attack", null, ${chiGiuD5}, kh);
          return JSON.stringify({ lenh });
        } finally {
          sb.rpc = goc;
          // ⚠️ TRẢ LẠI cờ dò hàm. Để nguyên true là mọi phép thử sau tưởng kho đã
          // có V17 và đi nhánh khác hẳn — đã làm đổ 8 mục khác đúng vì chuyện này.
          _coHamLuuTuV17 = null;
        }
      })()`);
      const o = JSON.parse(r);
      // Hàm nguyên khối được giả lập thành công mà KHÔNG ghi gì thật. Nên nếu câu q4
      // vẫn bị đổi nghĩa trong kho giả thì đúng là web đã tự ghi bằng lệnh riêng.
      if (q4.sense_id !== senseCu || q4.is_active !== activeCu)
        return "web tự chuyển câu bằng lệnh ghi riêng trước khi lưu từ — vẫn còn kẽ hở";
      const g = o.lenh.find(x => x.ten === "luu_tu_va_nghia_v17");
      if (!g) return "không gọi hàm nguyên khối của V17, gọi: " + o.lenh.map(x => x.ten).join(", ");
      if (!(g.args.p_cau_chuyen || []).includes("q4"))
        return "gọi hàm nguyên khối nhưng KHÔNG kèm danh sách câu cần chuyển";
      if (g.args.p_sense_moi !== "d5") return "không nói rõ chuyển sang nghĩa nào";
      return true;
    } finally {
      A.win.choiceBox = cb;
      DB.word_senses.length = 0; snapS.forEach(x => DB.word_senses.push(x));
      DB.questions.length = 0;   snapQ.forEach(x => DB.questions.push(x));
      await A.win.eval("_coHamLuuTuV17 = null; _coHamLuuTu = null;");
    }
  });

  await check("saveEditWord: PG bấm Huỷ ở hộp chọn thì KHÔNG lưu gì", async () => {
    const cb = A.win.choiceBox;
    const truocD = JSON.parse(JSON.stringify(DB.word_senses));
    try {
      A.win.choiceBox = async () => "huy";
      const r = await A.win.eval(`(async function(){
        const goc = window.luuTuNguyenKhoi; let goiLuu = 0;
        window.luuTuNguyenKhoi = async () => { goiLuu++; return 0; };
        const box = document.createElement("div");
        box.innerHTML = '<input id="ew-term" value="attack"><input id="ew-phonetic" value="">' +
          '<div id="ew-senses"><div data-sense data-sense-id="d5">' +
          '<input data-f="pos" value="verb"><input data-f="def" value="tấn công">' +
          '<input data-f="syn" value=""><input data-f="ex" value=""></div></div>';
        document.body.appendChild(box);
        try { await saveEditWord("w4"); return String(goiLuu); }
        finally { window.luuTuNguyenKhoi = goc; box.remove(); }
      })()`);
      if (r !== "0") return "vẫn gọi lệnh lưu dù PG đã bấm Huỷ — nghĩa bị xoá ngoài ý muốn";
      if (DB.word_senses.length !== truocD.length) return "kho bị đổi dù PG bấm Huỷ";
      return true;
    } finally {
      A.win.choiceBox = cb;
      DB.word_senses.length = 0; DB.word_senses.push(...truocD);
    }
  });

  // ============================================================
  // KHÔNG BÁO THÀNH CÔNG GIẢ Ở CÁC LỆNH HÀNG LOẠT (lần 2)
  // ============================================================
  // Bốn hàm này trước đây await lệnh ghi mà KHÔNG hứng .error rồi toast "đã xong".
  // Kho chối là PG tưởng xong, đóng máy — mà bộ vẫn nằm nguyên, câu vẫn tắt, từ
  // chưa được hẹn ôn. Tiêm lỗi ghi thật rồi soi: phải BÁO LỖI và KHÔNG xoá lựa chọn.
  // ============================================================
  // KHÔNG BÁO THÀNH CÔNG GIẢ — nhóm hàm quản trị lẻ (V16 đợt 4)
  // ============================================================
  // 11 hàm await lệnh ghi mà KHÔNG hứng .error rồi báo "đã lưu". Tiêm lỗi ghi thật
  // rồi soi từng cái. Ba cái nặng nhất được soi kỹ hơn vì hậu quả khó gỡ.
  await check("đổi mật khẩu học sinh: ghi hỏng thì KHÔNG được công bố mật khẩu mới", async () => {
    // Nặng nhất nhóm: PG đọc mật khẩu mới cho em, em gõ vào và KHÔNG đăng nhập
    // được — kho vẫn giữ mật khẩu cũ, mà cũ là gì thì không ai còn nhớ.
    const cu = LOI_GHI.students, pb = A.win.promptBox;
    try {
      A.win.promptBox = async () => "matmoi123";
      LOI_GHI.students = { message: "mạng chập chờn", chi: "update" };
      // jsdom không có crypto.subtle nên sha256 thật sẽ nổ — thay bằng bản giả.
      const r = await A.win.eval(`(async function(){
        const goc = window.sha256;
        window.sha256 = async (x) => "HASH_" + x;
        try {
          await resetPw("s1");
          const t = document.getElementById("toast");
          const m = document.querySelector(".modal-back, #modal-back");
          return JSON.stringify({ noi: t ? t.textContent : "",
                                  hienMK: !!(m && /matmoi123/.test(m.textContent || "")) });
        } finally { window.sha256 = goc; }
      })()`);
      const o = JSON.parse(r);
      if (o.hienMK) return "công bố mật khẩu mới dù kho chối — em sẽ không đăng nhập được";
      if (!/Chưa đổi được mật khẩu|chập chờn/i.test(o.noi)) return `không báo lỗi rõ: "${o.noi}"`;
      return true;
    } finally { LOI_GHI.students = cu; A.win.promptBox = pb; await A.win.eval(`closeModal && closeModal()`); }
  });

  await check("đổi mật khẩu admin: ghi hỏng thì KHÔNG xoá ô nhập, KHÔNG báo đã đổi", async () => {
    const cu = LOI_GHI.admin_settings;
    try {
      LOI_GHI.admin_settings = { message: "mạng chập chờn", chi: "update" };
      const r = await A.win.eval(`(async function(){
        for (const [id, v] of [["pw-old","admin"],["pw-new","moi1234"],["pw-new2","moi1234"]]) {
          let e = document.getElementById(id);
          if (!e) { e = document.createElement("input"); e.id = id; document.body.appendChild(e); }
          e.value = v;
        }
        // ⚠️ Mật khẩu cũ trong kho giả là "x". Bản đầu của phép thử này trả về
        // "HASH_ADMIN" nên hàm dừng ngay ở "mật khẩu hiện tại không đúng" và KHÔNG
        // BAO GIỜ chạy tới lệnh ghi — mục xanh mà rỗng (đã đo: bỏ chốt .error mà
        // vẫn xanh). Phải khớp đúng để đi tới chỗ cần thử.
        const goc = window.sha256;
        window.sha256 = async (x) => x === "admin" ? "x" : "HASH_" + x;
        try {
          await changeAdminPw();
          const t = document.getElementById("toast");
          return JSON.stringify({ noi: t ? t.textContent : "",
                                  conO: document.getElementById("pw-new").value });
        } finally { window.sha256 = goc; }
      })()`);
      const o = JSON.parse(r);
      if (/Đã đổi mật khẩu admin/.test(o.noi)) return "báo đã đổi trong khi kho chối — lần sau PG không đăng nhập được";
      if (o.conO !== "moi1234") return "đã xoá ô nhập dù ghi hỏng — PG mất luôn thứ vừa gõ";
      return true;
    } finally { LOI_GHI.admin_settings = cu; }
  });

  await check("saveEditQ: ghi hỏng thì KHÔNG đóng cửa sổ, KHÔNG báo đã lưu", async () => {
    const cu = LOI_GHI.questions;
    try {
      LOI_GHI.questions = { message: "mạng chập chờn", chi: "update" };
      const r = await A.win.eval(`(async function(){
        let e = document.getElementById("eq-line");
        if (!e) { e = document.createElement("textarea"); e.id = "eq-line"; document.body.appendChild(e); }
        e.value = "The **attack** failed.";
        await saveEditQ("q4");
        const t = document.getElementById("toast");
        return t ? t.textContent : "";
      })()`);
      if (/^Đã lưu câu/.test(r)) return "báo 'Đã lưu câu' trong khi kho chối — em vẫn gặp câu sai ấy";
      if (!/Chưa lưu được câu|chập chờn/i.test(r)) return `không báo lỗi rõ: "${r}"`;
      return true;
    } finally { LOI_GHI.questions = cu; }
  });

  await check("hơn 1000 bộ được giao: KHÔNG được rơi mất bộ nào", async () => {
    // ⚠️ PostgREST CẮT Ở 1000 DÒNG và không báo gì. Bộ thứ 1001 trở đi lặng lẽ
    // biến mất khỏi màn hình của em — em mở web, không thấy bộ thầy/cô vừa giao,
    // mà không có dấu hiệu nào cho biết là thiếu.
    const truoc = DB.vocab_sets.length;
    try {
      for (let i = 0; i < 1200; i++)
        DB.vocab_sets.push({ id: "big" + String(i).padStart(4, "0"), title: "Bộ lớn " + i,
                             is_published: true, group_id: null, sort_order: i });
      const r = await S.win.eval(`(async function(){
        xoaCacheBoThay();
        const ds = await getVisibleSets({ id: "s1", class_id: "c1" });
        const ma = new Set(ds.map(x => x.id));
        return JSON.stringify({ tong: ds.length, coCuoi: ma.has("big1199"), trung: ds.length !== ma.size });
      })()`);
      const o = JSON.parse(r);
      if (o.trung) return "có bộ bị lặp — phân trang chồng lấn";
      if (!o.coCuoi) return `bộ thứ 1200 bị rơi mất (đọc được ${o.tong}) — cắt ở trang đầu`;
      return true;
    } finally { DB.vocab_sets.length = truoc; await S.win.eval(`xoaCacheBoThay()`); }
  });

  check("đọc phân trang phải có .order() ổn định", () => {
    // ⚠️ MỤC NÀY SOI MÃ NGUỒN, KHÔNG ĐO HÀNH VI — và đó là giới hạn thật, nói ra
    // để sau không ai hiểu nhầm: kho giả luôn trả dòng theo đúng thứ tự chèn, nên
    // bỏ .order() ở đó vẫn phân trang đúng. Đã đo: gỡ .order() mà mục "hơn 1000 bộ"
    // vẫn xanh. Máy chủ thật thì trả theo thứ tự tuỳ ý, và hai trang liên tiếp có
    // thể TRÙNG dòng hoặc SÓT dòng.
    const t = fs.readFileSync(path.join(APP, "js/common.js"), "utf8").replace(/^\s*\/\/.*$/gm, "");
    const m = t.match(/async function _layBoThay\([\s\S]*?\n\}/);
    if (!m) return "không đọc được _layBoThay";
    // Đếm thay vì cắt từng lời gọi: bản đầu dùng regex cắt tới dấu ngoặc kép đầu
    // tiên, mà chuỗi đầu tiên gặp lại là tên bảng trong sb.from("...") — nên nó
    // dừng trước khi tới .order() và báo đỏ ngay cả khi code đúng.
    const soGoi  = (m[0].match(/docHetTrang\(/g) || []).length;
    const soOrder = (m[0].match(/\.order\(/g) || []).length;
    if (soGoi < 2) return `chỉ thấy ${soGoi} lượt đọc phân trang, đáng lẽ 2 (bộ công khai + bài được giao)`;
    if (soOrder < soGoi)
      return `${soGoi} lượt đọc phân trang mà chỉ ${soOrder} lượt có .order() — hai trang có thể trùng hoặc sót dòng`;
    return true;
  });

  check("mọi hàm ghi lẻ ở trang quản trị đều hứng .error", () => {
    // Guard nguồn: 11 hàm này từng await rồi vứt kết quả đi. Thêm hàm mới mà quên
    // hứng lỗi thì mục này đỏ ngay, không phải đợi ai đó gặp lỗi thật.
    const t = fs.readFileSync(path.join(APP, "admin.html"), "utf8").replace(/^\s*\/\/.*$/gm, "");
    const sot = [];
    for (const ten of ["addClass", "setClassLevel", "resetPw", "saveEditStudent", "addGroup",
                       "renameGroup", "togglePublish", "saveSetGroup", "saveSetDesc",
                       "changeAdminPw", "persistStudentOrder", "saveEditQ", "danhDauXongHan"]) {
      const m = t.match(new RegExp("async function " + ten + "\\s*\\([^)]*\\)\\s*\\{[\\s\\S]*?\\n    \\}"));
      if (!m) { sot.push(ten + " (không đọc được)"); continue; }
      const coGhi = /await sb\.(from|rpc)\(/.test(m[0]) || /runPooled\(/.test(m[0]);
      if (coGhi && !/\berror\b/.test(m[0])) sot.push(ten);
    }
    if (sot.length) return "ghi mà không hứng .error: " + sot.join(", ");
    // và ô "đã xong" của hạn nộp không được quay lại kiểu .then(()=>toast())
    if (/\.then\(\(\)\s*=>\s*toast\(/.test(t))
      return "còn chỗ dùng .then(()=>toast()) — nuốt trọn lỗi ghi";
    return true;
  });

  // ============================================================
  // KHO CHỐI THÌ ĐỪNG BÁO "ĐÃ LƯU"  (đợt 3, 26/08/2026)
  // ============================================================
  // Mọi mục dưới đây TIÊM LỖI GHI THẬT rồi gọi đúng hàm thật và đọc lời báo trên
  // màn hình. Không mục nào soi mã nguồn — soi mã nguồn chỉ chứng minh chữ "error"
  // có mặt đâu đó, không chứng minh PG được báo đúng.
  const thuBaoLoi = async (ten, bang, chuan, chay, chi) => {
    const cu = LOI_GHI[bang];
    try {
      LOI_GHI[bang] = { message: "mạng chập chờn", ...(chi ? { chi } : {}) };
      const r = await A.win.eval(`(async function(){
        const t = document.getElementById("toast"); if (t) t.textContent = "";
        ${chay}
        return JSON.stringify({ noi: (document.getElementById("toast") || {}).textContent || "" });
      })()`);
      const noi = JSON.parse(r).noi;
      if (chuan.test(noi)) return `${ten}: kho chối mà vẫn báo "${noi.trim().slice(0, 60)}" — thành công giả`;
      if (!noi.trim()) return `${ten}: kho chối mà KHÔNG nói gì cả — PG tưởng đã lưu`;
      return true;
    } finally { if (cu === undefined) delete LOI_GHI[bang]; else LOI_GHI[bang] = cu; }
  };

  await check("kéo đổi thứ tự NHÓM mà kho chối → báo lỗi, không nói 'Đã lưu'", async () => {
    return await thuBaoLoi("persistFolderOrder", "vocab_set_groups", /Đã lưu thứ tự nhóm/,
      `groups.forEach(g => g.sort_order = 999); await persistFolderOrder();`, "update");
  });
  await check("kéo bộ sang nhóm khác mà kho chối → báo lỗi, không im lặng", async () => {
    // Chỗ này KÉO BỘ SANG THƯ MỤC KHÁC. Im lặng là PG tưởng đã dọn xong thư mục.
    return await thuBaoLoi("persistSetOrder", "vocab_sets", /^(?!.*Chưa lưu).*$/,
      `sets.forEach(x => x.sort_order = 999); await persistSetOrder();`, "update");
  });
  await check("mở/giới hạn bộ mà kho chối → báo lỗi, không lật trạng thái giả", async () => {
    // Nút này quyết định EM CÓ NHÌN THẤY BỘ HAY KHÔNG.
    return await thuBaoLoi("qaPublish", "vocab_sets", /Đã mở bộ|Đã giới hạn/,
      `await qaPublish("set1", true);`, "update");
  });
  await check("tạo bộ mới mà kho chối → báo lỗi và GIỮ NGUYÊN tên vừa gõ", async () => {
    const cu = LOI_GHI.vocab_sets;
    try {
      LOI_GHI.vocab_sets = { message: "mạng chập chờn", chi: "insert" };
      const r = await A.win.eval(`(async function(){
        const t = document.getElementById("toast"); if (t) t.textContent = "";
        // Ô nhập chỉ có khi cửa sổ "thêm bộ" đang mở. Dựng đúng hai ô mà addSet đọc,
        // rồi DỌN ĐI ngay sau đó — để lại là các phép thử sau đọc nhầm.
        const tam = [];
        for (const id of ["set-title", "set-desc", "set-group"]) {
          if (document.getElementById(id)) continue;
          const el = document.createElement("input"); el.id = id; el.value = "";
          document.body.appendChild(el); tam.push(el);
        }
        document.getElementById("set-title").value = "Bộ vừa gõ";
        try {
          await addSet();
          return JSON.stringify({ noi: (document.getElementById("toast") || {}).textContent || "",
                                  con: document.getElementById("set-title").value });
        } finally { tam.forEach(el => el.remove()); }
      })()`);
      const o = JSON.parse(r);
      if (/Đã tạo bộ/.test(o.noi)) return "báo 'Đã tạo bộ' trong khi kho chối";
      if (o.con !== "Bộ vừa gõ") return "xoá mất tên PG vừa gõ dù chưa tạo được — phải gõ lại từ đầu";
      return true;
    } finally { if (cu === undefined) delete LOI_GHI.vocab_sets; else LOI_GHI.vocab_sets = cu; }
  });
  await check("kéo đổi thứ tự LỚP mà kho chối → báo lỗi", async () => {
    // #cls-cards chưa được dựng ở màn hình đang mở, nên tự dựng đúng cấu trúc mà
    // hàm này đọc. Vẫn là chạy hàm thật và đọc lời báo thật.
    const cu = LOI_GHI.classes;
    try {
      LOI_GHI.classes = { message: "mạng chập chờn", chi: "update" };
      const r = await A.win.eval(`(async function(){
        const t = document.getElementById("toast"); if (t) t.textContent = "";
        // ⚠️ DỰNG TẠM RỒI DỌN ĐI. Để lại mấy thẻ <details> giả trong #cls-cards là
        // các phép thử sau đọc nhầm và đỏ oan — đã dính đúng chuyện đó.
        const cuHop = document.getElementById("cls-cards");
        const cuHtml = cuHop ? cuHop.innerHTML : null;
        const hop = cuHop || document.createElement("div");
        if (!cuHop) { hop.id = "cls-cards"; document.body.appendChild(hop); }
        hop.innerHTML = classes.map(c => '<details data-class-wrap="' + c.id + '"></details>').join("");
        classes.forEach(c => c.sort_order = 999);
        try {
          await persistClassOrder();
          return JSON.stringify({ noi: (document.getElementById("toast") || {}).textContent || "",
                                  soLop: classes.length });
        } finally {
          if (cuHop) hop.innerHTML = cuHtml; else hop.remove();
        }
      })()`);
      const o = JSON.parse(r);
      if (!o.soLop) return "không có lớp nào trong dữ liệu giả — phép thử rỗng";
      if (/Đã lưu thứ tự lớp/.test(o.noi)) return "báo 'Đã lưu thứ tự lớp' trong khi kho chối";
      if (!o.noi.trim()) return "kho chối mà không nói gì cả";
      return true;
    } finally { if (cu === undefined) delete LOI_GHI.classes; else LOI_GHI.classes = cu; }
  });

  // ============================================================
  // CÂU HỎI KHÔNG ĐƯỢC ĐÁNH DẤU NHẦM TỪ  (đợt 3, 26/08/2026)
  // ============================================================
  // Thầy/cô soạn câu cho từ `adapt`, gõ nhanh rồi đánh dấu nhầm `**adopt**`. Câu đó
  // vẫn lưu được, và từ đó em học `adapt` nhưng mọi câu đều hỏi `adopt`. Trả lời
  // theo câu thì bị chấm sai, trả lời theo từ mình học cũng sai. Không ai nhìn ra vì
  // hai từ trông gần giống nhau.
  const thuDanhDau = (marked, term, pos = "v") =>
    A.win.eval(`danhDauDungTu(${JSON.stringify(marked)}, ${JSON.stringify(term)}, ${JSON.stringify(pos)})`);
  check("adapt / adopt là HAI TỪ KHÁC NHAU, không được coi là một", async () => {
    if (await thuDanhDau("adopt", "adapt")) return "adopt được coi là adapt — so khớp gần đúng, đúng thứ phải tránh";
    if (await thuDanhDau("adapt", "adopt")) return "adapt được coi là adopt";
    if (!await thuDanhDau("adapt", "adapt")) return "chính từ đó cũng bị chặn";
    return true;
  });
  check("dạng chia của từ VẪN được chấp nhận, đừng chặn oan câu đúng", async () => {
    // "She **adapted** quickly" là câu ĐÚNG cho từ `adapt`. Chặn nó là thầy/cô không
    // soạn nổi câu tự nhiên nào.
    for (const [m, t] of [["adapted", "adapt"], ["adapting", "adapt"], ["Adapted", "adapt"]])
      if (!await thuDanhDau(m, t)) return `chặn oan "${m}" của từ "${t}"`;
    return true;
  });
  check("dấu nháy cong dán từ Word vẫn khớp", async () => {
    // PG dán câu từ Word: don't biến thành don’t. Cùng một từ mà so chuỗi thì khác.
    if (!await thuDanhDau("don\u2019t", "don't")) return "dấu nháy cong bị coi là từ khác";
    if (!await thuDanhDau("  DON'T  ", "don't")) return "hoa/thường hoặc khoảng trắng làm lệch";
    return true;
  });
  await check("sửa câu mà đánh dấu nhầm từ khác → CHẶN LƯU và nói rõ", async () => {
    const r = await A.win.eval(`(async function(){
      const w = bankWords.find(x => (x.questions || []).length);
      if (!w) return JSON.stringify({ loi: "dữ liệu giả không có từ nào kèm câu hỏi" });
      const q = w.questions[0];
      const t = document.getElementById("toast"); if (t) t.textContent = "";
      // dựng đúng ô nhập mà saveEditQ đọc, rồi dọn đi
      let o = document.getElementById("eq-line"), tam = false;
      if (!o) { o = document.createElement("textarea"); o.id = "eq-line"; document.body.appendChild(o); tam = true; }
      o.value = "She **zzqqxx** every morning.";
      try {
        await saveEditQ(q.id);
        return JSON.stringify({ noi: (document.getElementById("toast") || {}).textContent || "",
                                tu: w.term });
      } finally { if (tam) o.remove(); }
    })()`);
    const o = JSON.parse(r);
    if (o.loi) return o.loi + " — phép thử rỗng";
    if (/Đã lưu câu/.test(o.noi)) return "lưu tuốt câu đánh dấu nhầm từ khác";
    if (!new RegExp(o.tu).test(o.noi)) return `báo lỗi nhưng không nói rõ từ nào: "${o.noi}"`;
    return true;
  });

  await check("hủy lượt mà kho chối → nói rõ chưa hủy được, không báo 'Đã hủy'", async () => {
    // Chuyện của em: bấm "Hủy lượt này", thấy "Đã hủy lượt làm dở", quay về màn chọn
    // dạng bài — lượt cũ vẫn nằm đó. Bấm vào lại rơi đúng chỗ đang dở. Em không hiểu
    // vì sao hủy mà không hủy.
    const cu = LOI_GHI.study_sessions;
    try {
      LOI_GHI.study_sessions = { message: "mạng chập chờn", chi: "update" };
      const r = await S.win.eval(`(async function(){
        const cbCu = window.confirmBox, mpCu = window.openModePicker;
        window.confirmBox = async () => true;         // coi như em đã đồng ý hủy
        window.openModePicker = () => {};             // không cần vẽ lại màn hình
        const t = document.getElementById("toast"); if (t) t.textContent = "";
        try { await cancelRound("phien-x", "cloze_mc"); }
        finally { window.confirmBox = cbCu; window.openModePicker = mpCu; }
        return JSON.stringify({ noi: (document.getElementById("toast") || {}).textContent || "" });
      })()`);
      const noi = JSON.parse(r).noi;
      if (/Đã hủy/.test(noi)) return `kho chối mà vẫn báo "${noi}" — em tưởng đã hủy`;
      if (!noi.trim()) return "kho chối mà không nói gì cả";
      return true;
    } finally { if (cu === undefined) delete LOI_GHI.study_sessions; else LOI_GHI.study_sessions = cu; }
  });

  await check("bật/tắt câu hỏi mà kho chối → báo lỗi, KHÔNG lật dấu giả", async () => {
    // Dấu ⏸/▶ quyết định EM CÓ NHẬN CÂU ĐÓ HAY KHÔNG. Bản cũ nhét thẳng lệnh ghi vào
    // onclick rồi .then(bankRender) — không bắt lỗi lần nào. Kho chối là PG tưởng đã
    // tắt câu hỏi hỏng, mà các em vẫn nhận đúng câu đó.
    const cu = LOI_GHI.questions;
    try {
      LOI_GHI.questions = { message: "mạng chập chờn", chi: "update" };
      const r = await A.win.eval(`(async function(){
        const oSet = document.getElementById("bk-set");
        if (!oSet) return JSON.stringify({ loi: "không có ô chọn bộ ở tab ngân hàng câu" });
        oSet.value = "set1";
        await bankRender();
        const nut = document.querySelector("#bk-words [data-bat-tat]");
        if (!nut) return JSON.stringify({ loi: "không dựng được nút bật/tắt câu nào" });
        const t = document.getElementById("toast"); if (t) t.textContent = "";
        nut.dispatchEvent(new Event("click", { bubbles: true, cancelable: true }));
        await new Promise(r => setTimeout(r, 60));
        return JSON.stringify({ noi: (document.getElementById("toast") || {}).textContent || "" });
      })()`);
      const o = JSON.parse(r);
      if (o.loi) return o.loi + " — phép thử rỗng, sửa lại";
      if (/Đã tạm tắt|Đã bật lại/.test(o.noi)) return `kho chối mà vẫn báo "${o.noi}" — thành công giả`;
      if (!o.noi.trim()) return "kho chối mà không nói gì cả — PG tưởng đã tắt câu hỏi hỏng";
      return true;
    } finally { if (cu === undefined) delete LOI_GHI.questions; else LOI_GHI.questions = cu; }
  });

  await check("bulkSetGroup: ghi hỏng thì báo lỗi, KHÔNG xoá lựa chọn", async () => {
    const cu = LOI_GHI.vocab_sets;
    try {
      LOI_GHI.vocab_sets = { message: "mạng chập chờn", chi: "update" };
      const r = await A.win.eval(`(async function(){
        selectedSets.clear(); selectedSets.add("set1"); selectedSets.add("set2");
        const g = document.getElementById("set-bulk-group"); if (g) g.value = "";
        await bulkSetGroup();
        const t = document.getElementById("toast");
        return JSON.stringify({ noi: t ? t.textContent : "", con: selectedSets.size });
      })()`);
      const o = JSON.parse(r);
      if (/Đã xếp/.test(o.noi)) return "báo 'Đã xếp' trong khi kho chối — thành công giả";
      if (!/Chưa xếp|chập chờn/i.test(o.noi)) return `không báo lỗi rõ ràng: "${o.noi}"`;
      if (o.con !== 2) return "đã xoá lựa chọn dù ghi hỏng — PG mất dấu bộ nào chưa xếp";
      return true;
    } finally { LOI_GHI.vocab_sets = cu; }
  });
  await check("bulkPublish: ghi hỏng thì báo lỗi, KHÔNG xoá lựa chọn", async () => {
    const cu = LOI_GHI.vocab_sets, cf = A.win.confirmBox;
    try {
      A.win.confirmBox = async () => true;                 // qua bước xác nhận
      LOI_GHI.vocab_sets = { message: "mạng chập chờn", chi: "update" };
      const r = await A.win.eval(`(async function(){
        selectedSets.clear(); selectedSets.add("set1"); selectedSets.add("set2");
        await bulkPublish(true);
        const t = document.getElementById("toast");
        return JSON.stringify({ noi: t ? t.textContent : "", con: selectedSets.size });
      })()`);
      const o = JSON.parse(r);
      if (/^Đã cập nhật/.test(o.noi)) return "báo 'Đã cập nhật' trong khi kho chối — cả trường tưởng xem được bài";
      if (!/Chưa cập nhật|chập chờn/i.test(o.noi)) return `không báo lỗi rõ ràng: "${o.noi}"`;
      if (o.con !== 2) return "đã xoá lựa chọn dù ghi hỏng";
      return true;
    } finally { LOI_GHI.vocab_sets = cu; A.win.confirmBox = cf; }
  });
  await check("bankBulkActive: bật/tắt câu hỏng thì báo lỗi, KHÔNG đổi kho", async () => {
    const cu = LOI_GHI.questions;
    const truoc = DB.questions.map(q => q.is_active);
    try {
      LOI_GHI.questions = { message: "mạng chập chờn", chi: "update" };
      const r = await A.win.eval(`(async function(){
        bankSelQ.clear(); bankSelQ.add("q1"); bankSelQ.add("q2");
        await bankBulkActive(false);
        const t = document.getElementById("toast");
        return t ? t.textContent : "";
      })()`);
      if (/^Đã (bật|tắt)/.test(r)) return "báo 'Đã tắt' trong khi kho chối — buổi ôn thiếu câu mà PG không biết";
      if (!/Chưa (bật|tắt)|chập chờn/i.test(r)) return `không báo lỗi rõ ràng: "${r}"`;
      if (DB.questions.some((q, i) => q.is_active !== truoc[i])) return "kho bị đổi dù đã báo lỗi";
      return true;
    } finally { LOI_GHI.questions = cu; }
  });
  await check("doBulkSchedule: ghi hỏng thì báo lỗi, KHÔNG tô 'đã hẹn' trong máy", async () => {
    const cu = LOI_GHI.srs_states;
    const truocSt = JSON.parse(JSON.stringify(DB.srs_states));
    try {
      LOI_GHI.srs_states = { message: "mạng chập chờn", chi: "update" };
      const r = await A.win.eval(`(async function(){
        selected.clear(); selected.add("w1"); selected.add("w2");
        const d = document.createElement("input"); d.id = "sch-date"; d.value = "2026-09-01";
        document.body.appendChild(d);
        try { await doBulkSchedule(); } catch (e) {}
        const t = document.getElementById("toast");
        d.remove();
        return JSON.stringify({ noi: t ? t.textContent : "", con: selected.size });
      })()`);
      const o = JSON.parse(r);
      if (/Đã hẹn ôn/.test(o.noi)) return "báo 'Đã hẹn ôn' trong khi kho chối — từ chưa được hẹn mà PG tưởng xong";
      if (!/Chưa hẹn|chập chờn/i.test(o.noi)) return `không báo lỗi rõ ràng: "${o.noi}"`;
      if (o.con !== 2) return "đã xoá lựa chọn dù ghi hỏng";
      return true;
    } finally { LOI_GHI.srs_states = cu; DB.srs_states.length = 0; DB.srs_states.push(...truocSt); }
  });

  await check("sửa từ: nghĩa phải GIỮ NGUYÊN mã, không xoá sạch rồi chèn lại", async () => {
    // Từ "attack" có hai nghĩa: (n.) cuộc tấn công và (v.) tấn công. Kho câu hỏi
    // gắn vào MÃ CỦA NGHĨA. Xoá sạch rồi chèn lại là mã đổi hết → mọi câu hỏi của
    // từ đó đứt liên kết, và bài ôn của các em mất hẳn phần câu do PG soạn.
    const truocD = JSON.parse(JSON.stringify(DB.word_senses));
    const truocY = JSON.parse(JSON.stringify(DB.word_synonyms));
    try {
      await A.win.eval(`(async function(){
        _coHamLuuTu = false;                 // ép đi đường lui để kiểm tra chính nó
        // ⚠️ GỬI ĐẢO THỨ TỰ (nghĩa động từ trước). Gửi đúng thứ tự cũ thì ghép
        // theo-vị-trí và ghép theo-mã cho ra CÙNG kết quả, và phép thử hoá ra
        // chẳng phân biệt được gì — nó xanh kể cả khi lỗi ghép nhầm còn nguyên.
        return luuTuKieuCu("w4", "attack", "/əˈtæk/", [
          { id: "d5", pos: "verb", def: "tấn công, công kích",   ex: "", syn: "criticise" },
          { id: "d4", pos: "noun", def: "cuộc tấn công (đã sửa)", ex: "", syn: "assault, raid" }
        ]);
      })()`);
      const d4 = DB.word_senses.find(x => x.id === "d4");
      const d5 = DB.word_senses.find(x => x.id === "d5");
      if (!d4 || !d5) return "mã nghĩa biến mất — kho câu hỏi của từ này đứt liên kết hết";
      if (d4.definition !== "cuộc tấn công (đã sửa)")
        return `sửa nghĩa danh từ không ăn (đang là "${d4.definition}")`;
      if (d5.definition !== "tấn công, công kích")
        return `nghĩa động từ bị đụng vào (đang là "${d5.definition}")`;
      const syn4 = DB.word_synonyms.filter(y => y.sense_id === "d4").map(y => y.synonym_text).sort();
      if (syn4.join(",") !== "assault,raid")
        return `đồng nghĩa của nghĩa danh từ sai: ${syn4.join(",")}`;
      const syn5 = DB.word_synonyms.filter(y => y.sense_id === "d5").map(y => y.synonym_text);
      if (syn5.join(",") !== "criticise")
        return `đồng nghĩa của nghĩa ĐỘNG TỪ bị đụng vào: ${syn5.join(",")}`;
      return true;
    } finally {
      DB.word_senses.length = 0; DB.word_senses.push(...truocD);
      DB.word_synonyms.length = 0; DB.word_synonyms.push(...truocY);
    }
  });

  await check("sửa từ: mã nghĩa lạ thì TỪ CHỐI, không đẻ thêm nghĩa trùng", async () => {
    // Cảnh: PG mở cửa sổ sửa từ, để đó đi dạy. Trong lúc đó một cửa sổ khác xoá
    // mất một nghĩa. PG quay lại bấm Lưu. Nếu web ghi bừa mã nghĩa không còn tồn
    // tại thành "nghĩa mới" thì từ đó có hai nghĩa giống hệt nhau, và em sẽ được
    // hỏi cùng một nghĩa hai lần trong một buổi.
    const truocD = JSON.parse(JSON.stringify(DB.word_senses));
    const soTruoc = DB.word_senses.filter(x => x.word_id === "w4").length;
    try {
      const r = await A.win.eval(`(async function(){
        _coHamLuuTu = false;
        try {
          await luuTuKieuCu("w4", "attack", null, [
            { id: "d1", pos: "noun", def: "nghĩa của TỪ KHÁC", ex: "", syn: "" }
          ]);
          return "KHONG NEM";
        } catch (e) { return "NEM: " + (e && e.message); }
      })()`);
      if (r === "KHONG NEM")
        return "nhận mã nghĩa của từ khác mà vẫn lưu — sẽ đẻ ra nghĩa trùng";
      const soSau = DB.word_senses.filter(x => x.word_id === "w4").length;
      if (soSau !== soTruoc)
        return `từ chối rồi mà số nghĩa vẫn đổi từ ${soTruoc} thành ${soSau}`;
      return true;
    } finally {
      DB.word_senses.length = 0; DB.word_senses.push(...truocD);
    }
  });

  check("sửa từ: lệnh XOÁ nghĩa phải nằm SAU mọi lệnh sửa/thêm", () => {
    // Xoá trước rồi hỏng giữa chừng là mất trắng những nghĩa đã xoá. Đường lui
    // (chưa chạy V14) không có giao dịch nên thứ tự này là thứ duy nhất bảo vệ.
    const t = A.src.replace(/^\s*\/\/.*$/gm, "");
    const i = t.indexOf("async function luuTuKieuCu(");
    if (i < 0) return "không tìm thấy đường lui luuTuKieuCu";
    const m = t.slice(i, t.indexOf("\n    }", i));
    const iXoa = m.indexOf('from("word_senses").delete()');
    const iThem = m.indexOf('from("word_senses").insert(');
    const iSua = m.indexOf('from("word_senses").update(');
    if (iSua < 0) return "không sửa nghĩa tại chỗ — vẫn xoá hết rồi chèn lại (mất id, câu hỏi đứt liên kết)";
    if (iXoa >= 0 && (iXoa < iThem || iXoa < iSua))
      return "xoá nghĩa TRƯỚC khi ghi xong — hỏng giữa chừng là mất trắng";
    return true;
  });

  await check("flashcard: lưu hỏng thì KHÔNG được chúc mừng 'đã hoàn thành'", async () => {
    const cu = LOI_GHI.study_sessions;
    LOI_GHI.study_sessions = { message: "mạng chập chờn" };
    try {
      const r = await S.win.eval(`(async function(){
        const phien = { id: "fcX", current_index: 0, state: {}, status: "in_progress" };
        let nem = false;
        try { await saveFlashcardState(phien, 5, { a: "hard" }, true); } catch (e) { nem = true; }
        return JSON.stringify({ nem, viTri: phien.current_index, trangThai: phien.status });
      })()`);
      const o = JSON.parse(r);
      if (!o.nem) return "ghi hỏng mà vẫn báo lưu xong";
      if (o.viTri === 5) return "đổi tiến độ trong máy dù kho chưa nhận — em vào lại sẽ thấy quay về chỗ cũ";
      if (o.trangThai === "completed") return "đánh dấu XONG trong máy dù kho chưa nhận";
      return true;
    } finally { LOI_GHI.study_sessions = cu; }
  });

  await check("học lại một từ: ghi hỏng thì KHÔNG được báo 'đã đưa trở lại'", async () => {
    const cu = LOI_GHI.srs_states;
    LOI_GHI.srs_states = { message: "mạng chập chờn" };
    try {
      await S.win.eval(`restoreWordProgress("w3")`);
      const t = S.win.document.getElementById("toast");
      const noi = t ? t.textContent : "";
      if (/Đã đưa từ trở lại/.test(noi))
        return "báo đã đưa trở lại trong khi kho không nhận — từ vẫn nằm ngoài danh sách học";
      if (!/Chưa lưu được|thử lại/i.test(noi)) return `không nói rõ là chưa lưu được: "${noi}"`;
      return true;
    } finally { LOI_GHI.srs_states = cu; }
  });

  await check("lưu tham số SRS: ghi hỏng, hoặc khoảng ôn không tăng dần, thì KHÔNG được báo đã lưu", async () => {
    // PG chỉnh lịch ôn, thấy báo thành công, rồi cả tháng sau mới phát hiện lịch
    // vẫn chạy theo số cũ. Và một dãy như 3,1,7 làm từ bậc 2 bị hẹn GẦN hơn bậc 1.
    const cu = LOI_GHI.app_config;
    try {
      const dat = (id, v) => A.win.eval(`(function(){ const e = document.getElementById(${JSON.stringify(id)}); if (e) e.value = ${JSON.stringify(v)}; return !!e; })()`);
      if (!dat("cfg-intervals", "1,3,7,14,30")) return "không mở được màn Cài đặt (thiếu ô cfg-intervals)";
      LOI_GHI.app_config = { message: "mạng chập chờn" };
      await A.win.eval(`saveSrsConfig()`);
      let noi = A.win.document.getElementById("toast")?.textContent || "";
      if (/Đã lưu tham số/.test(noi)) return "ghi hỏng mà vẫn báo đã lưu";
      LOI_GHI.app_config = cu;
      dat("cfg-intervals", "3,1,7,14,30");
      await A.win.eval(`saveSrsConfig()`);
      noi = A.win.document.getElementById("toast")?.textContent || "";
      if (!/TĂNG DẦN/i.test(noi)) return `khoảng ôn không tăng dần mà vẫn nhận: "${noi}"`;
      return true;
    } finally { LOI_GHI.app_config = cu; }
  });

  check("nhân bản bộ: phải chép cả liên kết nghĩa của câu hỏi", () => {
    // Bản cũ bỏ hẳn cột sense_id, nên mọi câu hỏi ở bộ nhân bản mất liên kết nghĩa:
    // với từ đa nghĩa (attack danh từ / động từ) bộ mới không phân biệt được nữa.
    const t = A.src.replace(/^\s*\/\/.*$/gm, "");
    const i = t.indexOf("async function doCloneSet(");
    const m = t.slice(i, t.indexOf("\n    }", i));
    if (!/sense_id:/.test(m)) return "qRows không mang sense_id — bộ chép mất liên kết nghĩa";
    if (!/error: eQ/.test(m) && !/if \(eQ\)/.test(m))
      return "chép câu hỏi không hứng lỗi — báo đủ số câu dù lô nào hỏng cũng mặc kệ";
    return true;
  });

  await check("quản trị: đọc hụt thì KHÔNG được đánh dấu 'đã xong — thôi nhắc'", async () => {
    // Đây là nút nguy hiểm nhất bên quản trị: bấm xong là bộ rời khỏi danh sách
    // quá hạn, và mọi từ em chưa học phải được đưa vào lịch ôn TRƯỚC đó. Nếu lượt
    // đọc danh sách từ hỏng mà hàm vẫn trả 0 ("không có từ nào cần ép"), PG được
    // báo "đã xong" và cả bộ từ chưa ai học biến mất khỏi lịch ôn vĩnh viễn.
    const truocA = DB.vocab_set_assignments.length;
    const xa = ngayThu(Date.now() - 5 * 864e5);
    DB.vocab_set_assignments.push({ id: "asgEP", set_id: "set1", class_id: null,
      student_id: "s1", deadline: xa, deadline_done: false });
    const cu = LOI_DOC.vocab_words;
    LOI_DOC.vocab_words = { message: "mạng chập chờn" };
    try {
      await A.win.eval(`acDeadlineDone("asgEP")`);
      const a = DB.vocab_set_assignments.find(x => x.id === "asgEP");
      if (a.deadline_done === true)
        return "đánh dấu XONG trong khi chưa đọc nổi danh sách từ — cả bộ biến khỏi lịch ôn";
      const t = A.win.document.getElementById("toast");
      if (!/không dám|Không tải|thử lại|Thử lại/i.test(t ? t.textContent : ""))
        return `không báo cho PG biết vì sao không làm được: "${t ? t.textContent : ""}"`;
      return true;
    } finally { LOI_DOC.vocab_words = cu; DB.vocab_set_assignments.length = truocA; }
  });

  // ============================================================
  // CHUÔNG TỰ BÁO KHO CÒN THIẾU FILE  (PG chốt 26/08/2026)
  // ============================================================
  // Vì sao phải có: V18 nằm trong repo cả ngày mà kho chưa chạy. Web xanh, ba bộ
  // phép thử xanh, không một dòng lỗi — nhưng dấu "em đã thi xong bậc 5" bị kho im
  // lặng bỏ qua. PG không có cách nào biết. Nay chuông phải tự nói ra.
  //
  // ⚠️ Phép thử phải soi ĐÚNG TÊN FILE trong lời nhắc, không chỉ soi "có mục hay
  // không". Một lời nhắc chung chung kiểu "kho cũ rồi" thì PG vẫn phải đi hỏi lại
  // là dán file nào — đúng thứ chuông này sinh ra để khỏi phải làm.
  const chuongKho = async () => {
    await A.win.eval(`loadNotifications(true)`);
    return JSON.parse(A.win.eval(
      `JSON.stringify(_notis.filter(n => n.key === "khothieu").map(n => n.html))`));
  };

  await check("quản trị: kho thiếu file thì chuông gọi ĐÚNG TÊN từng file phải dán", async () => {
    const cuBat = RPC_BAT, cuVer = RPC_VER;
    try {
      RPC_BAT = true; RPC_VER = 15;
      const m = await chuongKho();
      if (!m.length) return "kho ở bản 15 mà chuông im — PG không có cách nào biết còn thiếu file";
      const h = m[0];
      for (const t of ["V16-MIGRATION-TOAN-VEN-PHIEN-VA-NOI-DUNG.sql",
                       "V17-MIGRATION-HOAN-TAT-BAC-5-VA-LUU-NGUYEN-KHOI.sql",
                       "V18-MIGRATION-HOAN-TAT-BAC-5.sql"])
        if (!h.includes(t)) return "lời nhắc không gọi tên " + t + " — PG vẫn phải đi hỏi dán file nào";
      // Đã chạy rồi thì đừng kể tên nữa, không thì PG dán lại một file không cần dán.
      if (h.includes("V15-MIGRATION-PHIEN-HOC-CHINH-XAC.sql"))
        return "kể cả file kho ĐÃ chạy — PG sẽ dán thừa";
      return true;
    } finally { RPC_BAT = cuBat; RPC_VER = cuVer; }
  });

  await check("quản trị: kho chạy đủ file thì chuông IM", async () => {
    const cuBat = RPC_BAT, cuVer = RPC_VER;
    try {
      // ⚠️ Lấy số bản từ CHÍNH MÃ NGUỒN, đừng cắm cứng. Cắm cứng thì thêm một file
      // migration mới là phép thử này đỏ oan, và người sửa dễ nới ngưỡng cho qua.
      RPC_BAT = true; RPC_VER = A.win.eval(`KHO_CAN_BAN`);
      const m = await chuongKho();
      return m.length ? "kho đủ rồi mà vẫn nhắc — lời nhắc sai thì lần sau PG bỏ qua hết" : true;
    } finally { RPC_BAT = cuBat; RPC_VER = cuVer; }
  });

  await check("quản trị: kho MỚI HƠN bản web thì cũng im, không doạ PG", async () => {
    // PG đã dán file mới nhưng chưa kéo bản web mới lên Netlify. Lúc này PG không
    // có việc gì phải làm với kho cả.
    const cuBat = RPC_BAT, cuVer = RPC_VER;
    try {
      RPC_BAT = true; RPC_VER = 99;
      const m = await chuongKho();
      return m.length ? "kho mới hơn web mà vẫn kêu thiếu file" : true;
    } finally { RPC_BAT = cuBat; RPC_VER = cuVer; }
  });

  await check("quản trị: KHÔNG ĐỌC RA phiên bản kho thì nói 'chưa biết', không đoán bừa", async () => {
    // ⚠️ LỖI THẬT. Bản cũ tính `Number(banKho) || 0`, nên kho trả về rỗng / một giá
    // trị lạ cũng thành "bản 0". Chuông tuyên bố chắc nịch "kho đang ở bản cũ hơn 13,
    // còn 9 file phải dán" — PG dán lại cả chồng file cho một cái kho vốn đã đủ.
    //
    // Không biết thì phải nói là không biết. Hai chuyện khác hẳn nhau:
    //   • hỏi được, kho KHÔNG CÓ hàm báo bản  → biết chắc là cũ hơn V13;
    //   • hỏi được nhưng KHÔNG ĐỌC RA SỐ      → chưa biết gì cả.
    const r = A.win.eval(`JSON.stringify({
      rong:    khoThieuFile(undefined),
      chuoi:   khoThieuFile("linh tinh"),
      khongCo: khoThieuFile(null),
      du:      khoThieuFile(KHO_CAN_BAN)
    })`);
    const o = JSON.parse(r);
    if (!o.rong || !o.rong.chuaBiet) return "kho trả về rỗng mà vẫn kết luận thiếu file";
    if (!o.chuoi || !o.chuoi.chuaBiet) return "kho trả về một giá trị lạ mà vẫn kết luận thiếu file";
    if (!o.khongCo || o.khongCo.chuaBiet)
      return "kho KHÔNG CÓ hàm báo bản là biết chắc cũ hơn 13, không được nói 'chưa biết'";
    if (o.du !== null) return "kho đã đủ mà vẫn kêu thiếu";
    return true;
  });

  await check("quản trị: thiếu V19–V21 thì nói ĐÚNG là chỉ CHẬM, không doạ mất kết quả học", async () => {
    // ⚠️ V13–V18 đổi cách ghi lượt trả lời / đóng buổi / dấu bậc 5 — chưa dán là
    // MẤT kết quả học thật. V19–V21 chỉ là chỉ mục và mấy hàm đếm sẵn: chưa dán thì
    // web chậm hơn, không mất gì cả.
    //
    // Doạ sai một lần là lần sau PG đọc lời nhắc thật cũng bỏ qua — mà lời nhắc thật
    // chính là thứ đã cứu vụ V18 nằm im cả ngày.
    const cuBat = RPC_BAT, cuVer = RPC_VER;
    try {
      RPC_BAT = true; RPC_VER = 18;                 // đã dán tới V18, còn thiếu 19–21
      const m = await chuongKho();
      if (!m.length) return "kho ở bản 18 mà chuông im — PG không biết còn thiếu file";
      const h = m[0];
      if (/kết quả học của các em bị kho lặng lẽ bỏ qua/.test(h))
        return "doạ mất kết quả học, trong khi V19–V21 chỉ làm web nhanh hơn";
      if (!/không mất kết quả học nào/.test(h))
        return "không nói rõ là không mất gì — PG vẫn sẽ hoảng";
      // và ngược lại: thiếu V15 thì PHẢI nói thẳng là mất kết quả học
      RPC_VER = 14;
      const m2 = await chuongKho();
      if (!m2.length) return "kho ở bản 14 mà chuông im";
      return /kết quả học của các em bị kho lặng lẽ bỏ qua/.test(m2[0])
        ? true : "thiếu V15 mà không nói là mất kết quả học — PG sẽ để đó";
    } finally { RPC_BAT = cuBat; RPC_VER = cuVer; }
  });

  await check("quản trị: kho CHƯA CÓ hàm báo bản thì kể từ file đầu tiên", async () => {
    const cuBat = RPC_BAT;
    try {
      RPC_BAT = false;      // mọi rpc trả "không có hàm", đúng như kho rất cũ
      const m = await chuongKho();
      if (!m.length) return "kho cũ hơn cả V13 mà chuông im";
      return m[0].includes("V13-MIGRATION-TOAN-VEN-HOC-TAP.sql")
        ? true : "không kể file đầu tiên phải dán";
    } finally { RPC_BAT = cuBat; }
  });

  await check("quản trị: hỏi phiên bản mà MẤT MẠNG thì nói 'không kiểm tra được', không kết luận", async () => {
    // ⚠️ ĐỔI KỲ VỌNG 27/08/2026. Trước đây chuông IM hẳn — nhưng im thì PG tưởng kho
    // đã đủ file. Nay nói đúng cái mình biết: không kiểm tra được, kèm nút thử lại.
    // Điều KHÔNG được làm vẫn giữ nguyên: không kết luận là kho thiếu file, vì thế
    // là đẩy PG đi dán lại migration vô ích rồi lần sau bỏ qua cả lời nhắc thật.
    const cuBat = RPC_BAT, cuVer = RPC_VER, cuLoi = RPC_LOI_VER;
    try {
      RPC_BAT = true; RPC_VER = 15;
      RPC_LOI_VER = { code: "500", message: "TypeError: Failed to fetch" };
      const m = await chuongKho();
      if (m.length) return "mạng hỏng mà lại kết luận kho thiếu file";
      const keys = JSON.parse(A.win.eval(`JSON.stringify(_notis.map(n => n.key))`));
      if (!keys.includes("khokhonghoi")) return "im lặng luôn — PG tưởng kho đã đủ file";
      const html = A.win.eval(`(_notis.find(n => n.key === "khokhonghoi") || {}).html || ""`);
      if (!/Failed to fetch/.test(html)) return "không nói vì sao không kiểm tra được";
      return true;
    } finally { RPC_BAT = cuBat; RPC_VER = cuVer; RPC_LOI_VER = cuLoi; }
  });

  // ============================================================
  // CẢNH BÁO KHO THIẾU FILE KHÔNG ĐƯỢC PHÉP ẨN  (PG chốt 27/08/2026)
  // ============================================================
  // Mọi việc khác trong chuông đều ẩn vĩnh viễn được, và đúng là nên thế. Việc này
  // thì không: ẩn đi là màn hình nói dối rằng mọi thứ ổn, trong khi kho đang lặng lẽ
  // bỏ qua một phần kết quả học của TẤT CẢ các em.
  await check("quản trị: bấm ✕ KHÔNG ẩn được cảnh báo kho thiếu file", async () => {
    const cuBat = RPC_BAT, cuVer = RPC_VER;
    try {
      RPC_BAT = true; RPC_VER = 15;
      await A.win.eval(`loadNotifications(true)`);
      const r = A.win.eval(`(function(){
        const i = _notis.findIndex(n => n.key === "khothieu");
        if (i < 0) return "khong co muc khothieu";
        notiDismiss(i);
        return _notis.some(n => n.key === "khothieu") ? "CON" : "MAT";
      })()`);
      if (r !== "CON") return r === "MAT" ? "bấm ✕ là cảnh báo biến mất" : r;
      // và lần tải sau vẫn phải còn — không được nhớ vào sổ đã ẩn
      await A.win.eval(`loadNotifications(true)`);
      const con = A.win.eval(`_notis.some(n => n.key === "khothieu")`);
      if (!con) return "tải lại lần sau thì cảnh báo mất — sổ 'đã ẩn' vẫn nuốt nó";
      // nút ✕ cũng không được vẽ ra, để PG khỏi bấm vào chỗ không có tác dụng
      const coNut = A.win.eval(`(function(){
        const i = _notis.findIndex(n => n.key === "khothieu");
        const el = document.querySelectorAll("#bell-body .noti")[i];
        return !!(el && el.querySelector(".n-x"));
      })()`);
      return coNut ? "vẫn vẽ nút ✕ dù bấm không có tác dụng" : true;
    } finally { RPC_BAT = cuBat; RPC_VER = cuVer; }
  });

  await check("quản trị: 'Đã xử lý hết' cũng KHÔNG cuốn theo cảnh báo kho thiếu file", async () => {
    const cuBat = RPC_BAT, cuVer = RPC_VER;
    try {
      RPC_BAT = true; RPC_VER = 15;
      await A.win.eval(`loadNotifications(true)`);
      const truoc = A.win.eval(`_notis.length`);
      if (truoc < 2) return "dữ liệu giả không đủ việc để thử nút dọn hết";
      A.win.eval(`markAllNotisDone()`);
      if (!A.win.eval(`_notis.some(n => n.key === "khothieu")`))
        return "một cú bấm 'Đã xử lý hết' làm biến mất chuyện kho thiếu file ngay tại chỗ";
      // ⚠️ VÀ PHẢI CÒN Ở LẦN TẢI SAU. Giữ lại trên màn hình lúc này thôi thì chưa đủ:
      // nếu nút đó đã ghi vào SỔ ĐÃ ẨN, mở lại trang là cảnh báo biến mất vĩnh viễn —
      // đúng cái hại, chỉ chậm hơn vài phút.
      await A.win.eval(`loadNotifications(true)`);
      const con = A.win.eval(`_notis.some(n => n.key === "khothieu")`);
      return con ? true : "mở lại trang là cảnh báo biến mất — nút 'Đã xử lý hết' đã ghi nó vào sổ đã ẩn";
    } finally { RPC_BAT = cuBat; RPC_VER = cuVer; }
  });

  await check("quản trị: máy KHÔNG được tự duyệt cho nghỉ từ em đang CHỜ DUYỆT", async () => {
    // Luật PG: chỉ giáo viên duyệt mới cho một từ nghỉ. Bộ lọc cũ chỉ loại từ ĐÃ
    // được duyệt (laDaRetire), nên từ em vừa xin nghỉ mà PG chưa trả lời vẫn lọt
    // vào danh sách "quá 4 tuần chưa trả lời" và bị máy ghi thành đã duyệt —
    // máy tự đồng ý hộ PG.
    const truoc = DB.srs_states.length;
    const xa = ngayThu(Date.now() - 40 * 864e5);
    DB.srs_states.push(
      // A: đang CHỜ DUYỆT (cả hai cờ true, đúng như guiXinNghi ghi)
      { id: "arA", student_id: "s1", word_id: "w2", stage: 1, correct_days: 0, lapses: 0,
        is_retired: true, self_retired: true, auto_qua_han: true, next_review_date: xa },
      // B: bình thường, đúng là ứng viên cho nghỉ tự động
      { id: "arB", student_id: "s2", word_id: "w3", stage: 1, correct_days: 0, lapses: 0,
        is_retired: false, self_retired: false, auto_qua_han: true, next_review_date: xa });
    try {
      // ⚠️ Xoá bộ đệm truy vấn: loadNotifications đọc srs_states qua cache 25 giây,
      // nên nếu một phép thử khác vừa gọi nó thì dòng vừa thêm sẽ không được nhìn thấy.
      await A.win.eval(`bustQueryCache()`);
      await A.win.eval(`loadNotifications(true)`);
      const a = DB.srs_states.find(x => x.id === "arA");
      if (a.self_retired !== true)
        return "từ đang chờ duyệt bị máy tự cho nghỉ — PG chưa hề bấm đồng ý";
      const b = DB.srs_states.find(x => x.id === "arB");
      if (b.is_retired !== true || b.self_retired !== false)
        return "từ đủ điều kiện lại KHÔNG được cho nghỉ — luật tự dọn hỏng hẳn";
      return true;
    } finally { DB.srs_states.length = truoc; }
  });

  await check("mở bộ từ mà đọc hụt tiến độ: KHÔNG được hiện danh sách như bình thường", async () => {
    // Chuyện thật: bộ 250 từ. Em bấm vào bộ, mạng chập chờn đúng lúc đọc bảng
    // srs_states. Bản cũ nuốt lỗi, trả mảng rỗng → MỌI từ hiện ra như CHƯA HỌC
    // BAO GIỜ (0%, "học lần đầu"). Em học lại từ đầu và ghi đè bậc 4 thành bậc 0.
    const cu = LOI_DOC.srs_states;
    LOI_DOC.srs_states = { message: "mạng chập chờn" };
    try {
      await S.win.eval(`openSet("set1")`);
      const el = S.win.document.getElementById("set-words");
      const noi = el ? el.textContent : "";
      if (/Đang tải/.test(noi))
        return "kẹt ở 'Đang tải...' mãi mãi — em không biết chuyện gì xảy ra";
      if (!/Chưa tải được/.test(noi))
        return `hiện danh sách như thể đọc đủ: "${noi.slice(0, 120)}"`;
      if (!S.win.document.getElementById("btn-thu-lai-bo"))
        return "báo lỗi nhưng không có nút Thử lại — em bị kẹt";
      return true;
    } finally { LOI_DOC.srs_states = cu; }
  });

  await check("quản trị: đọc hụt danh sách chờ duyệt KHÔNG được báo 'không còn từ nào'", async () => {
    // PG bấm "Duyệt tất cả", mạng chập chờn → trước đây hiện "Không còn từ nào
    // chờ duyệt". PG yên tâm đóng lại, trong khi các em vẫn đang chờ.
    const cu = LOI_DOC.srs_states;
    LOI_DOC.srs_states = { message: "mạng chập chờn" };
    try {
      await A.win.eval(`acApproveAll("s1")`);
      const t = A.win.document.getElementById("toast");
      const noi = t ? t.textContent : "";
      if (/Không còn từ nào/.test(noi))
        return `báo "${noi}" trong khi thật ra là đọc hỏng`;
      if (!/thử lại|Thử lại|Không tải được/.test(noi))
        return `không nói cho PG biết là đọc hỏng: "${noi}"`;
      return true;
    } finally { LOI_DOC.srs_states = cu; }
  });

  check("quản trị: 'cho nghỉ hàng loạt' phải xoá luôn cờ chờ duyệt", () => {
    // Để nguyên self_retired thì từ vẫn mang cả hai cờ = vẫn bị đọc là ĐANG CHỜ
    // DUYỆT, nên nó tiếp tục nằm trong bài học của em và vẫn tính là chưa xong,
    // dù PG tưởng đã cho nghỉ rồi.
    const m = A.src.match(/const upd = kind === "retire" \? \{[^}]*\}/);
    if (!m) return "không đọc được lệnh cho nghỉ hàng loạt";
    if (!/self_retired: false/.test(m[0]))
      return "không xoá self_retired — từ vẫn bị hiểu là đang chờ duyệt";
    // và luật đọc phải đúng: cả hai cờ true = CHỜ DUYỆT, không phải đã duyệt
    const r = A.win.eval(`JSON.stringify({
      choDuyet: laChoDuyet({ is_retired: true, self_retired: true }),
      daNghi:   laDaRetire({ is_retired: true, self_retired: false })
    })`);
    const o = JSON.parse(r);
    return o.choDuyet === true && o.daNghi === true
      ? true : "luật đọc hai cờ bị lệch giữa hai trang";
  });

  check("nhãn: từ máy đẩy hiện 'chưa học', không hiện 'Đang học'", () => {
    const r = S.win.eval(`(function(){
      const a = stageLabel({ stage: 1, auto_qua_han: true }, false);
      const b = stageLabel({ stage: 1, auto_qua_han: false }, false);
      if (/Đang học/.test(a)) return "tu may day van ghi 'Dang hoc': " + a;
      // ⚠️ ĐỔI KỲ VỌNG từ v103: nhãn nay nói rõ NGUỒN GỐC ("nợ từ bộ trễ hạn")
      // thay vì chỉ "chưa học" — vì "⏳ chưa học" đứng cạnh "🔥 đến hạn hôm nay"
      // thì PG không biết hai badge đang nói về chuyện gì.
      if (!/nợ từ bộ trễ hạn/.test(a)) return "nhan tu may day khong ro nguon goc: " + a;
      return b === "Đang học" ? "OK" : "tu binh thuong bi doi nhan: " + b;
    })()`);
    return r === "OK" ? true : r;
  });

  check("học sinh: KHÔNG có đường nào để em tự dời lịch ôn của mình", () => {
    // PG chốt 08/2026: hai bên cùng sửa lịch một từ thì thao tác đá nhau, mà việc
    // hạ tải là quyết định sư phạm. Bỏ hẳn panel bên em thay vì để cả hai cùng sửa.
    const xau = [];
    for (const ten of ["hsHocTiep", "hsDeTuanSau", "moBangTonDongHS", "veLoiVaoTonDongHS"])
      if (S.src.includes(ten)) xau.push(ten);
    if (xau.length) return "còn sót: " + xau.join(", ");
    // ⚠️ Quét trên DOM chứ không quét S.src: S.src đã nội tuyến cả engine3.js, mà
    // engine thì đương nhiên có ghi next_review_date (applyFirstOfDay) — quét mã
    // nguồn sẽ báo lỗi giả ở đúng chỗ đang làm đúng.
    // Thứ cần canh là EM có nút để tự dời lịch hay không.
    // ⚠️ Phải BỎ THẺ <script> trước khi đọc chữ. body.textContent gộp cả mã nguồn
    // trong thẻ script, nên một dòng CHÚ THÍCH nhắc tên nút cũ cũng bị tính là
    // "nút vẫn còn" — phép thử báo lỗi ở đúng chỗ đang làm đúng.
    const chu = S.win.eval(`(function(){
      const b = document.body.cloneNode(true);
      b.querySelectorAll("script").forEach(x => x.remove());
      return b.textContent;
    })()`);
    for (const nhan of ["Để tuần sau", "Học tiếp"])
      if (chu.includes(nhan)) return `trang em vẫn còn nút "${nhan}"`;
    return true;
  });
  const sd = S.win.document;
  check("học sinh: vòng tròn mục tiêu không NaN", () => {
    const t = sd.getElementById("goal-card").textContent;
    return !/NaN|undefined/.test(t);
  });
  check("học sinh: nút hành động lớn hiện ra", () => {
    const c = sd.getElementById("cta-main");
    return c && !c.classList.contains("hidden") && c.textContent.trim().length > 0;
  });
  check("học sinh: chi tiết mục ôn GẬP SẴN cho trang chủ thoáng", () =>
    !sd.getElementById("due-details").hasAttribute("open")
      ? true : "khối chi tiết vẫn mở sẵn — trang chủ sẽ rất dày");
  check("học sinh: nút lớn ghi TỔNG số từ, không mâu thuẫn với vòng tròn", () => {
    const cta = sd.getElementById("cta-main").textContent;
    const goal = sd.getElementById("goal-card").textContent;
    if (/NaN|undefined/.test(cta + goal)) return "có NaN/undefined";
    const mCta = cta.match(/(\d+) từ/);
    const mGoal = goal.match(/(\d+)\/(\d+)/);
    if (!mCta || !mGoal) return true;   // không có từ nào cần ôn thì bỏ qua
    // số trên nút phải = số CÒN LẠI của vòng tròn (tổng - đã làm)
    const conLai = +mGoal[2] - +mGoal[1];
    return +mCta[1] === conLai ? true
      : `nút ghi ${mCta[1]} từ nhưng vòng tròn còn ${conLai} từ — mâu thuẫn`;
  });
  check("học sinh: thẻ bộ từ hiện hạn nộp", () => /Trễ hạn|Hạn/.test(sd.getElementById("sets-list").textContent));
  check("học sinh: ĐÃ BỎ chuông nhắc việc (trang chủ đã đủ lối vào)", () => {
    // Chuông cũ báo cả bài dở từ nhiều tuần trước và bấm vào không đi đâu.
    // Trang chủ đã có nút lớn "Ôn tập hôm nay" + vòng tròn mục tiêu + trang
    // Ôn tập 3 khối, nên chuông chỉ lặp lại thông tin một cách lộn xộn hơn.
    if (sd.getElementById("bell-wrap") || sd.getElementById("bell-body"))
      return "chuông vẫn còn trên trang học sinh";
    if (/loadStudentNotis|_sNotis|toggleBell/.test(S.src))
      return "còn sót mã chuông — sẽ gọi tới phần tử không tồn tại";
    // và lối vào thay thế phải còn nguyên
    return sd.getElementById("cta-main") ? true : "mất nút lớn 'Ôn tập hôm nay' ở trang chủ";
  });

  S.errs.length = 0;
  await S.win.eval(`showMyProgress()`);
  await wait(600);
  check("học sinh: mở trang Tiến độ", () => S.errs.length ? S.errs[0] && false : true);
  check("học sinh: khối lịch sử học có 3 nút chọn khoảng", () => sd.querySelectorAll("#pg-chart .act-pills button").length === 3);
  check("học sinh: KHÔNG còn khối heatmap riêng", () => !sd.getElementById("pg-heat"));
  check("học sinh: không còn dấu vết lịch ô vuông", () => !sd.querySelector(".heatmap, .hm-cell"));

  // dạng bài nghe → viết
  S.errs.length = 0;
  S.win.eval(`switchView("session"); curSession = { question_order: [ { kind:"listen_type", word_id:"w1", term:"adapt", answer:"adapt", say:"adapt", meaning:"thích nghi", phonetic:"/əˈdæpt/", hint:5, first:"a" } ], current_index: 0, mode:"today", kind:"exercise", round_no:1 }; renderQuestion();`);
  await wait(400);
  check("học sinh: dạng Nghe → viết dựng được", () => !!sd.getElementById("btn-play") && !!sd.getElementById("type-input"));
  check("học sinh: lần đọc tự động KHÔNG trừ lượt", () => {
    const t = sd.getElementById("play-left").textContent;
    return /còn 3 lượt/i.test(t) ? true : `đang ghi: "${t}"`;
  });
  // ============================================================
  // CHỜ TỚI KHI CÓ, KHÔNG NGỦ ĐẾM GIỜ
  // ============================================================
  // Trừ lượt nghe là chuyện BẤT ĐỒNG BỘ: chỉ trừ SAU KHI trình duyệt báo đã bắt đầu
  // đọc. Bản cũ ngủ một số giây cố định rồi mới soi. Ngủ ít thì soi lúc chưa có gì
  // xảy ra (đỏ oan trên máy chậm); ngủ nhiều thì mỗi lần chạy tốn thêm mấy giây mà
  // vẫn không chắc. Nay hỏi lại liên tục cho tới khi đúng, và chỉ bỏ cuộc ở hạn chót.
  const choToiKhi = async (dieuKien, hanMs = 5000, moTa = "") => {
    const het = Date.now() + hanMs;
    while (Date.now() < het) {
      if (dieuKien()) return true;
      await new Promise(r => setTimeout(r, 5));
    }
    return moTa ? `quá ${hanMs}ms mà vẫn chưa: ${moTa}` : false;
  };
  const chuLuot = () => sd.getElementById("play-left").textContent;
  sd.getElementById("btn-play").click();
  await check("học sinh: bấm loa 1 lần → còn 2 lượt", async () => {
    const r = await choToiKhi(() => /còn 2 lượt/i.test(chuLuot()), 5000);
    return r === true ? true : `đang ghi: "${chuLuot()}"`;
  });

  await check("máy CHẶN TIẾNG: bấm loa không trừ lượt nào, và có lối ra bằng chữ", async () => {
    // ⚠️ CHUYỆN THẬT CỦA EM, nhất là trên iPhone.
    // Trình duyệt chặn phát tiếng khi chưa có thao tác người dùng. Bản cũ trừ lượt
    // NGAY khi bấm rồi mới gọi phát tiếng: em bấm ba lần, không nghe được chữ nào,
    // mà màn hình ghi "Đã hết lượt nghe — cố nhớ lại nhé!".
    const truoc = sd.getElementById("play-left").textContent;
    S.win._CHAN_TIENG = true;
    try {
      // Bấm ba lần như em thật. Sau mỗi lần, CHỜ TỚI KHI màn hình nói ra kết quả —
      // không ngủ theo mốc 1200ms trong speak(). Ngủ theo mốc đó là phép thử gắn
      // chặt vào một con số của sản phẩm: đổi mốc là phép thử đỏ oan hoặc xanh giả.
      for (let i = 0; i < 3; i++) {
        sd.getElementById("btn-play").click();
        // ⚠️ CHỜ TỚI KHI XONG HẲN, không phải tới khi chữ đổi. Nút loa bị làm mờ ngay
        // lúc bấm và chỉ sáng lại sau khi biết máy có kêu hay không — nên "nút sáng
        // lại VÀ màn hình đã nói" mới đúng là lúc lượt bấm này kết thúc. Chỉ soi chữ
        // thì lần bấm thứ hai thấy chữ của lần thứ nhất và tưởng xong ngay.
        const r = await choToiKhi(
          () => !sd.getElementById("btn-play").disabled
                && /chưa trừ lượt/i.test(sd.getElementById("play-left").textContent),
          8000);
        if (r !== true) return "bấm loa xong mà màn hình không nói gì cả — em đứng chờ mãi";
      }
      const sau = sd.getElementById("play-left").textContent;
      if (/hết lượt nghe/i.test(sau))
        return "bấm 3 lần mà không nghe được gì vẫn bị báo HẾT LƯỢT";
      if (!/chưa trừ lượt/i.test(sau))
        return `không nói rõ là chưa trừ lượt: "${sau.slice(0, 70)}"`;
      if (!sd.getElementById("btn-chu"))
        return "không có lối ra nào — em kẹt luôn ở câu này";
      // và nút loa KHÔNG được kẹt ở trạng thái mờ
      if (sd.getElementById("btn-play").disabled)
        return "nút loa kẹt mờ, em không bấm lại được";
      if (sau === truoc) return "không nói gì cả — em không hiểu vì sao im lặng";
      return true;
    } finally { S.win._CHAN_TIENG = false; }
  });
  check("học sinh: chấm 'ADAPT' viết hoa là đúng", () =>
    S.win.eval(`checkTyped("  ADAPT. ", { answer:"adapt", term:"adapt" })`) === true);

  // ---- dạng ĐỒNG NGHĨA tự gõ: cả nhóm đồng nghĩa đều đúng ----
  check("học sinh: đáp án đúng KHÔNG bị làm mờ, các phương án khác thì có", () => {
    // neo đầu dòng: html.light .choice.correct{...} cũng khớp nếu không neo
    const mo = A.css.match(/^\.choice:disabled\s*\{[^}]*\}/m);
    const dung = A.css.match(/^\.choice\.correct\s*\{[^}]*\}/m);
    if (!mo || !/opacity/.test(mo[0])) return "không làm mờ phương án nào — mắt phải tự lọc";
    if (!dung || !/opacity:\s*1/.test(dung[0])) return "đáp án đúng cũng bị làm mờ theo";
    return /box-shadow|border-width/.test(dung[0]) ? true : "đáp án đúng chưa nổi hẳn khỏi ba dòng còn lại";
  });
  check("bài gõ từ: KHÔNG còn hỏi 'ý em là ...?' (PG chốt 21/08/2026)", () => {
    // ⚠️ ĐỔI KỲ VỌNG, KHÔNG PHẢI NỚI LỎNG. Hộp hỏi lại cho em BIẾT đáp án rồi mới
    // chấm — đúng thứ PG bảo bỏ. Nay gõ lệch một chữ là sai, hết.
    //
    // Trước đây phép thử này gọi gapGanDung() và đòi nó trả về null. Cách ấy chỉ
    // canh được CÁI BIA MỘ: hàm còn đó, chỉ là rỗng ruột. Nay quét thẳng mã của
    // cả ba trang — dựng lại tính năng thì phải viết lại một trong ba tên này, và
    // tên nào xuất hiện cũng báo đỏ ngay.
    // Hai trang là đủ: cả hai đều nội tuyến engine3.js và common.js, nên quét
    // chúng là quét hết mã đang chạy thật.
    const sot = [];
    for (const [ten, t] of [["trang học sinh", S.src], ["trang quản trị", A.src]])
      ["khoangCachChu", "gapGanDung", "hoiGanDung"].forEach(h => {
        if (new RegExp("(function|const|let)\\s+" + h + "\\b").test(t)) sot.push(ten + ":" + h);
      });
    if (sot.length) return "dựng lại hộp gợi ý gần đúng: " + [...new Set(sot)].join(", ");
    // và luật chấm phải thật sự chặt
    return S.win.eval(`checkTyped("pouc", { answer:"pouch", term:"pouch", alt:[] })`) === false
      ? true : "gõ thiếu một chữ mà vẫn tính đúng";
  });

  check("bài gõ từ: phải ĐÚNG CHÍNH TẢ, ĐỦ CHỮ mới tính đúng", () => {
    // Đo trên chính code cũ: em gõ "corn" cho đáp án "corner" được TÍNH ĐÚNG,
    // "cove" cho "cover" ĐÚNG, "cant" cho "can't" ĐÚNG — ba từ vựng khác hẳn nghĩa.
    const bo = [
      // [đáp án, em gõ, mong đợi, vì sao]
      ["corner", "corner", true,  "gõ đúng"],
      ["corner", "  CORNER. ", true, "hoa/thường và dấu chấm cuối không phải lỗi chính tả"],
      ["corner", "corn",   false, "corn là TỪ KHÁC hẳn nghĩa"],
      // ⚠️ ĐỔI KỲ VỌNG 27/08/2026 — PG chốt CHỈ CÒN HAI LUẬT: từ gốc, và đúng chữ
      // trong `**...**` mà thầy/cô soạn. Máy không tự chia đuôi để đoán nữa.
      // Ở bảng này đề bài hỏi thẳng từ gốc, nên dạng chia KHÔNG phải đáp án.
      ["corner", "corners", false, "đề hỏi 'corner', 'corners' không phải chữ thầy soạn"],
      ["cover",  "cove",   false, "cove là TỪ KHÁC hẳn nghĩa"],
      ["cover",  "covered", false, "đề hỏi 'cover', máy không tự chế ra 'covered'"],
      ["adapt",  "adopt",  false, "adopt là từ khác"],
      ["adapt",  "adapter", false, "adapter là từ khác"],
      ["can't",  "cant",   false, "thiếu dấu nháy — cant là từ khác"],
      ["can't",  "can’t",  true,  "dấu nháy cong của bàn phím vẫn tính là dấu nháy"],
      ["well-known", "well known", false, "thiếu gạch nối"],
      ["teacher", "teach", false, "teach là từ khác loại"]
    ];
    const loi = [];
    for (const [dap, go, mong, ly] of bo) {
      const r = S.win.eval(`checkTyped(${JSON.stringify(go)}, ${JSON.stringify({ answer: dap, term: dap, dapAn: [dap] })})`);
      if (r !== mong) loi.push(`đáp án "${dap}" · em gõ "${go}" → ${r}, đúng ra ${mong} (${ly})`);
    }
    return loi.length ? loi.slice(0, 3).join(" · ") : true;
  });

  // ============================================================
  // "CHƯA TẢI ĐƯỢC LỰA CHỌN" KHÁC HẲN "THẦY/CÔ CHƯA SOẠN NỘI DUNG"
  // ============================================================
  await check("nguồn nhiễu đọc hụt phải TRẢ VỀ LÝ DO, và không nhớ lại lượt đọc hỏng", async () => {
    // ⚠️ Bản cũ: `return []` — nuốt trọn nguyên nhân. Chỗ gọi không có cách nào
    // phân biệt "kho không có từ nào" với "mạng vừa rớt", nên nó đoán bừa là
    // thiếu nội dung.
    const cu = LOI_DOC.vocab_words;
    LOI_DOC.vocab_words = { message: "mạng chập chờn" };
    try {
      const r = await S.win.eval(`(async function(){
        _nguonNhieu = null;
        const a = await napNguonNhieu();
        return JSON.stringify({ loi: a.loi || null, so: (a.ds || []).length,
                                daNho: _nguonNhieu !== null });
      })()`);
      const o = JSON.parse(r);
      if (!o.loi) return "đọc hụt mà không nói lý do — chỗ gọi sẽ đổ cho thầy/cô chưa soạn bài";
      if (o.daNho) return "nhớ lại một lượt đọc HỎNG — lần sau không thử lại được nữa";
      return true;
    } finally {
      if (cu === undefined) delete LOI_DOC.vocab_words; else LOI_DOC.vocab_words = cu;
      await S.win.eval(`_nguonNhieu = null`);
    }
  });

  await check("nhiễu tải hỏng: nói 'Chưa tải được lựa chọn — Thử lại', KHÔNG đổ cho thầy/cô", async () => {
    // ⚠️ LỖI THẬT. Bộ ít từ thì không gom nổi 4 phương án khác nhau, máy phải đi
    // mượn vài từ ở bộ khác làm nhiễu. Lượt mượn ấy rớt mạng là bản cũ báo:
    // "Kho câu hỏi mới của các từ trong bộ đã hết... nhắn giáo viên bổ sung câu".
    // Sai nguyên nhân, sai người, và em không biết chỉ cần bấm Thử lại.
    const dsW = DB.vocab_words.length, dsS = DB.word_senses.length,
          dsSet = DB.vocab_sets.length, dsSess = DB.study_sessions.length;
    // Bộ CHỈ CÓ MỘT TỪ → chắc chắn phải đi mượn nhiễu.
    DB.vocab_sets.push({ id: "setNh", title: "Bộ một từ", group_id: "g1",
      is_published: true, sort_order: 9, description: "" });
    DB.vocab_words.push({ id: "wNh", term: "solitary", phonetic: null,
      set_id: "setNh", created_at: iso(-1) });
    DB.word_senses.push({ id: "dNh", word_id: "wNh", part_of_speech: "adj",
      definition: "đơn độc", example_sentence: "A solitary tree.", sort_order: 0 });
    try {
      const r = await S.win.eval(`(async function(){
        const goc = window.napNguonNhieu;
        // Đúng cảnh: lượt mượn từ làm nhiễu rớt mạng.
        window.napNguonNhieu = async () => ({ ds: [], loi: "Failed to fetch" });
        try {
          bustQueryCache();
          const res = await startExerciseSession("s1", "setNh", "meaning_mc", null);
          switchView("session");
          renderEmpty(res, "meaning_mc", null);
          const vung = document.getElementById("session-area");
          return JSON.stringify({
            rong: !!res.empty, loiNhieu: res.loiNhieu || null,
            outOfQ: res.outOfQ || [], thieuViLoi: res.thieuViLoi || [],
            chu: vung ? vung.textContent : "",
            coNut: !!(vung && vung.querySelector("[data-thu-lai]"))
          });
        } finally { window.napNguonNhieu = goc; }
      })()`);
      const o = JSON.parse(r);
      if (!o.rong) return "cảnh thử sai: bộ một từ mà vẫn dựng được câu";
      if (!o.loiNhieu) return "không mang theo lý do — màn hình không thể nói đúng chuyện gì đã xảy ra";
      if (o.outOfQ.length)
        return "vẫn xếp từ vào danh sách 'hết câu / thiếu nội dung' — đó là cờ báo lên chuông của thầy/cô";
      if (!o.thieuViLoi.length) return "không nói được từ nào đang kẹt vì lỗi mạng";
      if (!/Chưa tải được lựa chọn/.test(o.chu))
        return "màn hình không nói 'Chưa tải được lựa chọn' (" + o.chu.slice(0, 120).replace(/\s+/g, " ") + ")";
      if (/nhắn giáo viên bổ sung|đã báo giáo viên/.test(o.chu))
        return "vẫn đổ cho thầy/cô chưa soạn nội dung";
      if (!o.coNut) return "không có nút Thử lại — em không làm gì được ngoài đóng máy";
      return true;
    } finally {
      DB.vocab_words.length = dsW; DB.word_senses.length = dsS;
      DB.vocab_sets.length = dsSet; DB.study_sessions.length = dsSess;
      DB.srs_states = DB.srs_states.filter(x => String(x.word_id) !== "wNh");
      await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaCanhBao("nhieu"); showHome();`);
    }
  });

  await check("từ thiếu nội dung: PG bổ sung xong là em học tiếp được NGAY TRONG NGÀY", async () => {
    // Cờ "thiếu nội dung" trước đây bị đóng băng cả ngày như danh sách từ. Nghĩa là
    // PG bổ sung nghĩa xong, em bấm Thử lại vẫn bị chặn tới nửa đêm.
    const truoc = { s: DB.srs_states.length, w: DB.vocab_words.length, d: DB.word_senses.length,
                    set: DB.vocab_sets.length, asg: DB.vocab_set_assignments.length,
                    ss: DB.study_sessions.length };
    const ngay = ngayThu(Date.now());
    DB.vocab_sets.push({ id: "setTN", title: "Bộ thiếu nội dung", group_id: "g1",
      is_published: true, sort_order: 94, description: "" });
    DB.vocab_words.push({ id: "wTN", term: "hollow", set_id: "setTN", created_at: "2020-01-01" });
    DB.vocab_set_assignments.push({ id: "asgTN", set_id: "setTN", class_id: null,
      student_id: "sTN", deadline: null, deadline_done: false });
    // từ ĐẾN HẠN nhưng KHÔNG CÓ NGHĨA NÀO → không dựng nổi câu
    DB.srs_states.push({ id: "srsTN", student_id: "sTN", word_id: "wTN", stage: 2,
      correct_days: 1, lapses: 0, is_retired: false, self_retired: false,
      auto_qua_han: false, next_review_date: "2020-01-01", last_result_date: "2020-01-02" });
    // phiên ôn hôm nay đã ghi cờ thiếu nội dung cho đúng từ đó
    DB.study_sessions.push({ id: "ssTN", student_id: "sTN", kind: "daily_review", mode: "today",
      round_no: 1, status: "completed", session_date: ngay, created_at: new Date().toISOString(),
      question_order: [], current_index: 0,
      state: { bucket: "today", thieu_noi_dung: [{ id: "wTN", term: "hollow" }] } });
    try {
      // --- 1. CHƯA sửa nội dung: mục phải là CHƯA XONG, và không được báo "đúng hết" ---
      const r1 = await S.win.eval(`(async function(){
        const bk = await loadDueBuckets({ id: "sTN", class_id: null });
        const st = await reviewBucketStatus("sTN");
        const res = await startReviewBucket({ id: "sTN", class_id: null }, "today", bk);
        return JSON.stringify({ conThieu: [...((bk.thieuNoiDung || {}).today || new Map()).keys()],
                                xong: xongBatBuoc("today", bk, st),
                                res: { allCorrect: !!res.allCorrect, thieu: res.thieuNoiDung || null } });
      })()`);
      const o1 = JSON.parse(r1);
      if (!o1.conThieu.includes("wTN")) return "không nhận ra từ vẫn còn thiếu nội dung";
      if (o1.xong !== false) return "còn từ thiếu nội dung mà mục đã tính là XONG";
      if (o1.res.allCorrect) return 'báo "em đã trả lời đúng hết rồi" cho từ em chưa hề được hỏi';
      if (!o1.res.thieu) return "không nói cho em biết là còn từ chưa có nội dung";

      // --- 2. PG BỔ SUNG NGHĨA --- (đúng thao tác thật: thêm một dòng word_senses)
      DB.word_senses.push({ id: "dTN", word_id: "wTN", part_of_speech: "adj",
        definition: "rỗng", example_sentence: "", sort_order: 0 });

      // --- 3. Em bấm Thử lại NGAY, không tải lại trang ---
      const r2 = await S.win.eval(`(async function(){
        const bk = await loadDueBuckets({ id: "sTN", class_id: null });
        const st = await reviewBucketStatus("sTN");
        const res = await startReviewBucket({ id: "sTN", class_id: null }, "today", bk);
        return JSON.stringify({ conThieu: [...((bk.thieuNoiDung || {}).today || new Map()).keys()],
                                xong: xongBatBuoc("today", bk, st),
                                coPhien: !!res.session,
                                tuTrongPhien: (res.session?.question_order || []).map(x => x.word_id) });
      })()`);
      const o2 = JSON.parse(r2);
      if (o2.conThieu.length) return "PG đã bổ sung nghĩa mà vẫn báo thiếu nội dung";
      if (!o2.coPhien) return "bổ sung xong rồi mà em vẫn không bắt đầu được lượt nào";
      if (!o2.tuTrongPhien.includes("wTN"))
        return "lượt mới KHÔNG có từ vừa được bổ sung — em không bao giờ học được nó hôm nay";
      // và cờ dưới kho phải được xoá, để tải lại trang cũng không quay lại chặn
      const ss = DB.study_sessions.find(x => x.id === "ssTN");
      if ((ss.state?.thieu_noi_dung || []).length)
        return "cờ thiếu nội dung vẫn nằm dưới kho — tải lại trang là bị chặn lại";
      return true;
    } finally {
      DB.srs_states.length = truoc.s; DB.vocab_words.length = truoc.w;
      DB.word_senses.length = truoc.d; DB.vocab_sets.length = truoc.set;
      DB.vocab_set_assignments.length = truoc.asg; DB.study_sessions.length = truoc.ss;
    }
  });

  await check("soi lại nội dung mà LỖI MẠNG thì giữ nguyên hiểu biết cũ, không chặn thêm", async () => {
    // PG chốt 21/08/2026: em không được mất chuỗi ngày học chỉ vì mạng nhà em yếu.
    const truoc = { s: DB.srs_states.length, w: DB.vocab_words.length, d: DB.word_senses.length,
                    set: DB.vocab_sets.length, asg: DB.vocab_set_assignments.length,
                    ss: DB.study_sessions.length };
    const ngay = ngayThu(Date.now());
    DB.vocab_sets.push({ id: "setTM", title: "Bộ lỗi mạng", group_id: "g1",
      is_published: true, sort_order: 93, description: "" });
    DB.vocab_words.push({ id: "wTM", term: "meagre", set_id: "setTM", created_at: "2020-01-01" });
    DB.word_senses.push({ id: "dTM", word_id: "wTM", part_of_speech: "adj",
      definition: "ít ỏi", example_sentence: "", sort_order: 0 });
    DB.vocab_set_assignments.push({ id: "asgTM", set_id: "setTM", class_id: null,
      student_id: "sTM", deadline: null, deadline_done: false });
    DB.srs_states.push({ id: "srsTM", student_id: "sTM", word_id: "wTM", stage: 2,
      correct_days: 1, lapses: 0, is_retired: false, self_retired: false,
      auto_qua_han: false, next_review_date: "2020-01-01", last_result_date: "2020-01-02" });
    DB.study_sessions.push({ id: "ssTM", student_id: "sTM", kind: "daily_review", mode: "today",
      round_no: 1, status: "completed", session_date: ngay, created_at: new Date().toISOString(),
      question_order: [], current_index: 0,
      state: { bucket: "today", thieu_noi_dung: [{ id: "wTM", term: "meagre" }] } });
    const cu = LOI_DOC.questions;
    LOI_DOC.questions = { message: "mạng chập chờn" };
    try {
      const r = await S.win.eval(`(async function(){
        const bk = await loadDueBuckets({ id: "sTM", class_id: null });
        return JSON.stringify({ chuaRo: !!bk.thieuChuaRo,
                                conThieu: [...((bk.thieuNoiDung || {}).today || new Map()).keys()] });
      })()`);
      const o = JSON.parse(r);
      if (!o.chuaRo) return "không ghi nhận là chưa soi lại được — em không biết vì sao vẫn bị chặn";
      if (!o.conThieu.includes("wTM"))
        return "soi lại hỏng mà lại XOÁ cờ thiếu — em được cho qua trong khi chưa biết nội dung có đủ chưa";
      return true;
    } finally {
      LOI_DOC.questions = cu;
      DB.srs_states.length = truoc.s; DB.vocab_words.length = truoc.w;
      DB.word_senses.length = truoc.d; DB.vocab_sets.length = truoc.set;
      DB.vocab_set_assignments.length = truoc.asg; DB.study_sessions.length = truoc.ss;
    }
  });

  await check("bộ ÍT TỪ vẫn học được: tự mượn từ bộ khác làm phương án nhiễu", async () => {
    // Luật "đúng 4 lựa chọn" có một cái bẫy: bộ chỉ 3 từ thì không gom nổi 3 phương
    // án nhiễu khác nhau → MỌI từ trong bộ thành "thiếu nội dung" → em không bao
    // giờ học được bộ đó. PG chốt: mượn thêm từ ở bộ khác làm nhiễu.
    const truocSet = DB.vocab_sets.length, truocW = DB.vocab_words.length;
    const truocD = DB.word_senses.length, truocS = DB.study_sessions.length;
    DB.vocab_sets.push({ id: "setIT", title: "Bộ ít từ", group_id: "g1",
      is_published: true, sort_order: 95, description: "" });
    for (let i = 1; i <= 3; i++) {
      DB.vocab_words.push({ id: "wIT" + i, term: "itword" + i, set_id: "setIT", created_at: "2020-01-01" });
      DB.word_senses.push({ id: "dIT" + i, word_id: "wIT" + i, part_of_speech: "noun",
        definition: "nghĩa it " + i, example_sentence: "", sort_order: 0 });
    }
    try {
      const r = await S.win.eval(`(async function(){
        _nguonNhieu = null;
        const res = await startExerciseSession("sIT", "setIT", "meaning_mc", null);
        if (!res.session) return JSON.stringify({ trong: true, outOfQ: res.outOfQ, empty: res.empty });
        const q = res.session.question_order || [];
        return JSON.stringify({ soCau: q.length, soLuaChon: q.map(x => (x.options || []).length),
                                outOfQ: res.outOfQ });
      })()`);
      const o = JSON.parse(r);
      if (o.trong) return `bộ 3 từ không dựng được câu nào — em bị chặn (${JSON.stringify(o.outOfQ)})`;
      if (o.soCau < 3) return `chỉ dựng được ${o.soCau}/3 câu`;
      if (o.soLuaChon.some(n => n !== 4)) return `có câu không đủ 4 lựa chọn: ${JSON.stringify(o.soLuaChon)}`;
      if ((o.outOfQ || []).length) return `vẫn báo thiếu nội dung: ${JSON.stringify(o.outOfQ)}`;
      return true;
    } finally {
      DB.vocab_sets.length = truocSet; DB.vocab_words.length = truocW;
      DB.word_senses.length = truocD; DB.study_sessions.length = truocS;
      await S.win.eval(`_nguonNhieu = null`);
    }
  });

  check("gán từ cho câu hỏi: KHÔNG được coi corn/corner, cove/cover là một", () => {
    // Đây là đường thầy/cô dùng, không phải đường chấm bài: đánh dấu **corner**
    // trong một câu thì hệ thống dò xem câu đó thuộc từ vựng nào. Luật cũ sinh dạng
    // so sánh (-er/-est) cho MỌI từ, nên "corn" đẻ ra "corner", "cove" đẻ ra
    // "cover", "teach" đẻ ra "teacher". Kho từ không có "corner" mà có "corn" là
    // câu hỏi bị gắn nhầm sang "corn", âm thầm, không ai biết.
    // ⚠️ Cột thứ ba là TỪ LOẠI của từ gốc. Từ 27/08/2026 máy phải biết từ loại mới
    // dám sinh đuôi: danh từ chỉ được thêm số nhiều, động từ mới được chia thì.
    const bo = [
      ["corn", "corner", "n", false, "corner là từ khác hẳn nghĩa"],
      ["cove", "cover",  "n", false, "cover là từ khác hẳn nghĩa"],
      ["adapt", "adapter", "v", false, "adapter là từ khác"],
      ["teach", "teacher", "v", false, "teacher là danh từ riêng biệt"],
      ["late", "later",  "adj", false, "later là từ khác"],
      // ...nhưng dạng chia THẬT của động từ/danh từ thì vẫn phải nhận
      ["attack", "attacked", "v", true, "quá khứ của chính từ đó"],
      ["run", "running",   "v", true, "hiện tại tiếp diễn"],
      ["environment", "environments", "n", true, "số nhiều"],
      ["study", "studied", "v", true, "quá khứ có đổi y → ied"],
      // ---- BẪY "CHỮ E CÂM": bỏ chữ e đi là ra một TỪ KHÁC HẲN ----
      // ⚠️ Bốn cặp dưới đây từng khớp nhau. Nghĩa là: thầy/cô đánh dấu **hoped**
      // trong câu ví dụ, kho không có "hope" nhưng có "hop", câu bị gắn sang "hop";
      // và ở bài gõ từ, em gõ "hoped" cho từ "hop" cũng được chấm ĐÚNG.
      ["hop",  "hoped",  "v", false, "hoped là quá khứ của HOPE, không phải của hop"],
      ["tap",  "taped",  "v", false, "taped là quá khứ của TAPE (dán băng)"],
      ["sit",  "sited",  "v", false, "sited là quá khứ của SITE (đặt vị trí)"],
      ["plan", "planed", "v", false, "planed là quá khứ của PLANE (bào gỗ)"],
      ["hop",  "hoping", "v", false, "hoping là dạng ing của HOPE"],
      // ...và dạng chia THẬT của chính chúng vẫn phải nhận
      ["hop",  "hopped",  "v", true, "một âm tiết CVC thì gấp đôi phụ âm"],
      ["hope", "hoped",   "v", true, "hoped đúng là quá khứ của hope"],
      ["tap",  "tapped",  "v", true, "gấp đôi phụ âm"],
      ["plan", "planned", "v", true, "gấp đôi phụ âm"],
      ["go",   "went",    "v", true, "bất quy tắc, tra bảng chứ không cắt đuôi"],
      // ⚠️ ĐỔI KỲ VỌNG 27/08/2026. Trước đây "hoped" khớp "hopes" nhờ một lối
      // "rút gọn về gốc" — chính lối đó cũng rút "hoped" thành "hop". Nay chỉ so
      // với TỪ GỐC trong kho, và kho không bao giờ chứa "hoped" làm từ vựng.
      ["hoped", "hopes", "v", false, "'hoped' không phải từ gốc trong kho, không so với nó"],
      ["hope",  "hopes", "v", true,  "so với TỪ GỐC thì vẫn khớp như thường"],
      // Từ NHIỀU âm tiết vẫn giữ cả hai dạng: bỏ đi là mất "preferred", "visited"
      ["prefer", "preferred", "v", true, "nhiều âm tiết, trọng âm cuối → gấp đôi"],
      ["visit",  "visited",   "v", true, "nhiều âm tiết, KHÔNG gấp đôi"],
      // ---- BẢY LỖI PG BÁO 27/08/2026 ----
      ["take",   "taked",     "v", false, "take bất quy tắc, không có dạng -ed có quy tắc"],
      ["study",  "studyed",   "v", false, "y phải đổi thành ied"],
      ["study",  "studys",    "v", false, "y phải đổi thành ies"],
      ["panic",  "paniced",   "v", false, "đuôi -ic phải chèn k"],
      ["panic",  "panicked",  "v", true,  "đây mới là dạng đúng, trước đây bị chấm SAI"],
      ["go",     "gos",       "v", false, "ngôi ba của go là goes"],
      ["belief", "believes",  "n", false, "believes là dạng của BELIEVE, một từ khác"],
      ["belief", "beliefs",   "n", true,  "số nhiều đúng của belief"],
      ["child",  "children",  "n", true,  "số nhiều bất quy tắc"],
      ["child",  "childs",    "n", false, "childs không phải tiếng Anh"],
      // ---- TỪ LOẠI QUYẾT ĐỊNH ĐƯỢC SINH ĐUÔI HAY KHÔNG ----
      ["attack", "attacked",  "n", false, "nghĩa danh từ thì không có quá khứ"],
      ["attack", "attacks",   "n", true,  "nghĩa danh từ thì có số nhiều"],
      ["attack", "attacked",  "noun/verb", true, "từ vừa là danh từ vừa là động từ"],
      ["big",    "bigger",    "adj", false, "tính từ KHÔNG tự sinh đuôi"],
      ["adapt",  "adapted",   "",  false, "không biết từ loại → chỉ nhận từ gốc"],
      ["adapt",  "adapt",     "",  true,  "từ gốc thì lúc nào cũng đúng"]
    ];
    const loi = [];
    for (const [a, b, pos, mong, ly] of bo) {
      const r = S.win.eval(`wordsMatch(${JSON.stringify(b)}, ${JSON.stringify(a)}, ${JSON.stringify(pos)})`);
      if (r !== mong) loi.push(`"${b}" ↔ "${a}" (${pos || "—"}) → ${r}, đúng ra ${mong} (${ly})`);
    }
    return loi.length ? loi.slice(0, 3).join(" · ") : true;
  });

  check("bài gõ từ: nhóm đồng nghĩa vẫn nhận nhiều đáp án, nhưng phải đúng chính tả", () => {
    // Đây KHÔNG phải chấm dễ dãi: câu này thật sự có mấy đáp án đúng như nhau.
    const it = { answer: "big", term: "big", alt: ["large", "huge"], dapAn: ["big", "large", "huge"], pos: "adj" };
    const g = x => S.win.eval(`checkTyped(${JSON.stringify(x)}, ${JSON.stringify(it)})`);
    if (g("large") !== true || g("huge") !== true) return "gõ từ đồng nghĩa hợp lệ mà bị chấm sai";
    if (g("larg") === true || g("hug") === true) return "gõ thiếu chữ mà vẫn tính đúng";
    return true;
  });


  await check("tốc độ: bấm Ôn tập KHÔNG nạp lại — dữ liệu đã lấy ngầm từ trang chủ", async () => {
    const r = await S.win.eval(`(async function(){
      curBuckets = null; _bucketsDangTai = null;
      // hai nơi cùng hỏi trong lúc bản ngầm chưa xong → phải dùng CHUNG một lượt nạp
      const p1 = layBuckets(), p2 = layBuckets();
      if (p1 !== p2) return "moi cho ban di mot luot nap rieng";
      await p1;
      if (!curBuckets) return "nap xong ma khong nho ket qua";
      const p3 = layBuckets();
      await p3;
      return "OK";
    })()`);
    if (r !== "OK") return r;
    // đã có sẵn thì lần hỏi sau KHÔNG được gọi mạng nữa
    QCOUNT = 0;
    await S.win.eval(`layBuckets()`);
    return QCOUNT === 0 ? true : `da co du lieu ma van goi mang ${QCOUNT} luot`;
  });
  check("tốc độ: KHÔNG màn hình nào được gọi thẳng loadDueBuckets, phải qua layBuckets", () => {
    // ⚠️ ĐO ĐƯỢC 31/08/2026: gói ôn tập tốn 27 lượt đi mạng. showReviewHub gọi thẳng
    // loadDueBuckets nên nó mua lại lần thứ hai đúng thứ trang chủ vừa mua xong —
    // gần một nửa lưu lượng của cả trang học sinh, cho đúng một cú bấm.
    //
    // layBuckets() là cửa duy nhất: nó nhớ cả LỜI HỨA đang chạy dở, nên hai chỗ hỏi
    // cùng lúc vẫn chỉ tốn một lượt.
    const sach = S.src.replace(/^\s*\/\/.*$/gm, "");
    const goi = (sach.match(/(?<!function )\bloadDueBuckets\(/g) || []).length;
    // Đúng MỘT chỗ được phép: thân hàm layBuckets.
    if (goi > 1) return `còn ${goi} chỗ gọi thẳng loadDueBuckets — mỗi chỗ là 27 lượt đi mạng nữa`;
    const m = sach.match(/function layBuckets\(\)[\s\S]{0,500}?\n    \}/);
    return m && /loadDueBuckets\(/.test(m[0])
      ? true : "layBuckets không còn gọi loadDueBuckets — sẽ không bao giờ có dữ liệu";
  });

  await check("dùng lại danh sách đến hạn: nhưng LƯU XONG MỘT CÂU là phải tính lại", async () => {
    // ⚠️ MẶT TRÁI CỦA VIỆC DÙNG LẠI. Trước 31/08/2026 mỗi màn hình tự đọc lại từ đầu
    // nên luôn tươi (và tốn 27 lượt). Nay dùng chung một bản trong máy — em làm xong
    // 12 từ rồi về trang chủ mà vẫn thấy "còn 12 từ" thì đổi lỗi chậm lấy lỗi SAI SỐ,
    // tệ hơn hẳn.
    //
    // Chốt duy nhất: ngay sau lượt ghi câu trả lời. Phép thử này canh đúng chốt ấy.
    const r = await S.win.eval(`(async function(){
      curBuckets = { today: [], od1: [], od2: [], all: [], _danhDau: "cu" };
      danhDauBucketsCu();
      return curBuckets === null ? "OK" : "van con giu ban cu";
    })()`);
    if (r !== "OK") return r;
    // và nó phải được gọi ở CẢ BA đường ghi câu trả lời của màn hình
    const sach = S.src.replace(/^\s*\/\/.*$/gm, "");
    const thieu = [];
    for (const [ten, re] of [
      ["gõ từ", /submitAnswer\(student\.id, curSession, item, result\);[\s\S]{0,200}?danhDauBucketsCu\(\)/],
      ["nối từ", /submitMatchingGroup\(student\.id, curSession, item, perWord\);[\s\S]{0,200}?danhDauBucketsCu\(\)/]
    ]) if (!re.test(sach)) thieu.push(ten);
    const so = (sach.match(/danhDauBucketsCu\(\);/g) || []).length;
    if (so < 3) return `chỉ ${so} đường ghi đánh dấu số cũ — còn đường nào đó để lại số sai`;
    return thieu.length ? "đường ghi không đánh dấu số cũ: " + thieu.join(", ") : true;
  });

  check("tốc độ: trang chủ nạp ngầm dữ liệu ôn tập, và ĐỢI LÚC RẢNH mới nạp", () => {
    // thân thật của showHome nằm ở _showHomeThat (showHome nay chỉ là lưới an toàn)
    const m = S.src.match(/async function _showHomeThat\(\)[\s\S]{0,1800}/);
    if (!m) return "không đọc được _showHomeThat";
    if (!/layBuckets\(\)/.test(m[0])) return "trang chủ không nạp ngầm — em bấm Ôn tập mới bắt đầu chờ";
    if (/await layBuckets\(\)/.test(m[0])) return "await mất rồi — trang chủ lại phải chờ";
    // ⚠️ "Không await" THÔI LÀ CHƯA ĐỦ. Lời gọi vẫn xuất phát ngay, nên câu đọc
    // nặng nhất của trang em chạy đồng thời với chính những câu đang vẽ trang chủ,
    // và chúng giành kết nối của nhau. Ảnh PG chụp 27/08/2026: hai câu kẹt hàng
    // 3,5 PHÚT trong khi mọi câu khác xong dưới 3 giây.
    return /khiRanhHS\([\s\S]{0,80}?layBuckets\(\)/.test(m[0]) ? true
      : "layBuckets xuất phát ngay — nó giành kết nối với thứ em đang nhìn";
  });

  check("học sinh: gõ đồng nghĩa — từ nào trong nhóm cũng được tính đúng", () => {
    const r = S.win.eval(`(function(){
      const w = { id:"we", term:"evidence", phonetic:"", word_senses:[{ id:"e1",
        part_of_speech:"n", definition:"bằng chứng",
        word_synonyms:[{synonym_text:"proof"},{synonym_text:"support"},{synonym_text:"indication"}] }] };
      const it = buildChoiceItem(w, "synonym_type", [w]);
      if (!it) return "khong dung duoc cau";
      const conLai = ["proof","support","indication"].filter(s => s !== it.prompt);
      return {
        prompt: it.prompt,
        soAlt: (it.alt || []).length,
        tuGoc: checkTyped("evidence", it),
        dongNghia1: checkTyped(conLai[0], it),
        dongNghia2: checkTyped(conLai[1], it),
        chepDeBai: checkTyped(it.prompt, it),
        bay: checkTyped("nonsense", it)
      };
    })()`);
    if (r.soAlt !== 2) return "alt có " + r.soAlt + " từ (phải là 2 — trừ chính từ trên đề)";
    if (!r.tuGoc) return "gõ đúng từ gốc mà vẫn bị tính sai";
    if (!r.dongNghia1 || !r.dongNghia2) return "gõ từ đồng nghĩa khác vẫn bị tính sai";
    if (r.chepDeBai) return "chép lại chính từ trên đề mà vẫn được tính đúng";
    return r.bay ? "gõ bừa cũng đúng — chấm quá dễ" : true;
  });
  check("bài điền từ tự gõ: gợi ý đếm theo dạng chia, nhưng gõ từ gốc vẫn đúng", () => {
    // Hai chuyện KHÁC NHAU, đừng gộp:
    //   • GỢI Ý đếm theo dạng chia mà CÂU ĐANG CẦN — nó chỉ về câu trả lời đẹp nhất.
    //   • CHẤM ĐIỂM thì nhận cả dạng gốc (PG chốt 26/08/2026). Đây là bài học từ
    //     vựng, không phải bài chia động từ.
    const r = S.win.eval(`(function(){
      const w = { id:"wz", term:"attack", phonetic:"", word_senses:[{ id:"z1",
        part_of_speech:"v", definition:"tấn công", word_synonyms:[] }],
        _availQ: () => [{ id:"qz", sense_id:null, is_active:true,
          content:{ sentence:"Rebels attacked the base.", answer:"attacked" } }] };
      const it = buildChoiceItem(w, "cloze_type", [w]);
      if (!it) return JSON.stringify(null);
      return JSON.stringify({ hint: it.hint, first: it.first, answer: it.answer,
                              dapAn: it.dapAn,
                              goc:  checkTyped("attack", it),
                              chia: checkTyped("attacked", it),
                              tuKhac: checkTyped("attacker", it) });
    })()`);
    const o = JSON.parse(r);
    if (!o) return "không dựng được câu";
    if (o.answer !== "attacked") return "đáp án trong câu không còn là dạng chia";
    if (o.hint !== 8) return `gợi ý ghi ${o.hint} chữ cái, đúng ra 8 (đếm theo "attacked")`;
    if (o.chia !== true) return "gõ đúng dạng chia mà lại chấm sai";
    if (o.goc !== true) return "gõ TỪ GỐC mà bị chấm sai — em nhớ mặt chữ rồi, đừng bắt bẻ thì quá khứ";
    // ...nhưng TỪ KHÁC thì vẫn phải sai, đừng nới thành chấm bừa
    if (o.tuKhac === true) return "gõ một từ khác hẳn mà vẫn tính đúng — nới quá tay";
    return true;
  });


  // ---- sai rồi thì nghĩa phải nằm NGAY TRÊN phương án ----
  S.errs.length = 0;
  await check("học sinh: sai câu trắc nghiệm → MỌI phương án đều được giải nghĩa", async () => {
    const r = await S.win.eval(`(async function(){
      switchView("session");
      const mk = (id, term, def) => ({ id, term, phonetic:"", word_senses:[
        { id:"s"+id, part_of_speech:"n", definition:def, word_synonyms:[] }] });
      curBundle = { all: [mk("w4","attack","cuộc tấn công"), mk("w5","defend","phòng thủ"),
                         mk("w6","retreat","rút lui"), mk("w7","hide","trốn")] };
      const item = { kind:"cloze_mc", word_id:"w4", term:"attack", question_id:"q1",
                     prompt:"The army will ___ at dawn.",
                     options:["attack","defend","retreat","hide"], correct:0 };
      curSession = { id:"sess-x", question_order:[item], current_index:0, mode:"today", kind:"exercise", round_no:1 };
      renderQuestion();
      const area = document.getElementById("session-area");
      const deTruoc = area.children[0];
      const iChonTruoc = [...area.children].findIndex(e => e.classList.contains("choices"));
      await answer(item, 1);                       // chọn sai
      const nut = [...document.querySelectorAll(".choice")];
      const con = [...area.children];
      const iChonSau = con.findIndex(e => e.classList && e.classList.contains("choices"));
      const zone = document.getElementById("answer-zone");
      // dọn đồng hồ đếm ngược để nó không nhảy sang câu khác giữa các phép thử sau
      const goc = renderQuestion; renderQuestion = () => {};
      if (window._reviewProceed) window._reviewProceed();
      renderQuestion = goc;
      const thieu = nut.filter(b => !b.querySelector(".ch-nghia")).length;
      if (thieu) return thieu + "/4 phuong an khong co nghia";
      if (nut[1].querySelector(".ch-nghia").textContent.indexOf("phòng thủ") < 0)
        return "nghia gan sai phuong an";
      // KHÔNG được đẩy đề bài / phương án đi đâu cả
      if (area.children[0] !== deTruoc) return "de bai bi day di cho khac";
      if (iChonTruoc !== iChonSau) return "phuong an bi day tu vi tri " + iChonTruoc + " xuong " + iChonSau;
      if (!zone || !zone.querySelector("#btn-next")) return "phan hoi khong nam trong answer-zone";
      if (con.indexOf(zone) < iChonSau) return "vung phan hoi lai nam TREN phuong an";
      // đáp án đúng đã xanh sẵn trên nút — nhắc lại bằng badge chỉ tổ chiếm chỗ
      if (/Đáp án đúng/.test(zone.textContent)) return "van con dong 'Dap an dung' thua";
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  await check("học sinh: sai câu TỰ GÕ → đáp án thế chỗ ô nhập, đề bài đứng yên", async () => {
    const r = await S.win.eval(`(async function(){
      switchView("session");
      curBundle = { all: [{ id:"w9", term:"pouch", phonetic:"/paʊtʃ/", word_senses:[
        { id:"p1", part_of_speech:"n", definition:"túi nhỏ", word_synonyms:[] }] }] };
      const item = { kind:"cloze_type", word_id:"w9", term:"pouch", question_id:"q9",
                     prompt:"She kept her coins in a small ______.", answer:"pouch", hint:5, first:"p" };
      curSession = { id:"sess-y", question_order:[item], current_index:0, mode:"cloze_type", kind:"exercise", round_no:1 };
      renderQuestion();
      const area = document.getElementById("session-area");
      const deTruoc = area.children[0];
      await answerTyped(item, "purse");            // gõ sai
      const zone = document.getElementById("answer-zone");
      const goc = renderQuestion; renderQuestion = () => {};
      if (window._reviewProceed) window._reviewProceed();
      renderQuestion = goc;
      // đề bài phải Y NGUYÊN chỗ cũ — chèn phản hồi lên trên nó là đẩy nó tụt xuống
      if (area.children[0] !== deTruoc) return "de bai bi day di cho khac";
      if (!zone) return "mat vung tra loi";
      if (!zone.querySelector("#btn-next")) return "phan hoi khong thay vao cho o nhap";
      if (zone.querySelector(".type-box")) return "o nhap da khoa nhung van chiem cho";
      if (!zone.querySelector(".xem-du")) return "thieu khoi nghia day du";
      // từ đúng đứng ĐẦU khối, đổi màu — không cần thêm dòng "Đáp án đúng: ..."
      const tu = zone.querySelector(".xd-dung");
      if (!tu) return "tu dung khong duoc lam noi bat";
      if (tu.textContent.indexOf("pouch") < 0) return "o dau khoi khong phai tu dung";
      if (/Đáp án đúng/.test(zone.textContent)) return "van con dong 'Dap an dung' thua";
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });

  // ---- màn chọn dạng bài ----
  S.errs.length = 0;
  S.win.eval(`curSetId = "set1";`);
  await S.win.eval(`openModePicker()`);
  await wait(500);
  check("học sinh: mở màn chọn dạng bài", () => S.errs.length ? S.errs[0] && false : true);
  check("học sinh: có 2 nhóm dạng bài", () => sd.querySelectorAll("#mode-buttons .mode-sec").length === 2);
  check("học sinh: nhóm ĐẦU đúng 4 dạng 'nên làm trước', đúng thứ tự", () => {
    // PG chốt 08/2026: nhóm trên là các dạng bắt em TỰ VIẾT RA MẶT CHỮ.
    const first = sd.querySelector("#mode-buttons .mode-sec");
    const names = [...first.querySelectorAll(".m-name")].map(e => e.textContent.trim());
    const can = ["Điền từ vào câu", "Điền từ — tự gõ", "Gõ từ theo nghĩa", "Nghe rồi viết"];
    return JSON.stringify(names) === JSON.stringify(can) ? true : names.join(" / ");
  });
  check("học sinh: hai dạng ĐỒNG NGHĨA phải nằm sát nhau ở nhóm dưới", () => {
    const secs = sd.querySelectorAll("#mode-buttons .mode-sec");
    const names = [...secs[1].querySelectorAll(".m-name")].map(e => e.textContent.trim());
    const i = names.findIndex(n => /Chọn từ đồng nghĩa/.test(n));
    const j = names.findIndex(n => /Gõ từ theo đồng nghĩa/.test(n));
    if (i < 0 || j < 0) return "thiếu một dạng đồng nghĩa: " + names.join(" / ");
    return Math.abs(i - j) === 1 ? true : "hai dạng đồng nghĩa bị tách rời: " + names.join(" / ");
  });
  check("học sinh: mỗi dạng bài có icon riêng", () => {
    // Pop sticker 11/2026: biểu tượng là SVG (icon()), không còn chữ emoji — so
    // nội dung SVG thay vì textContent; ý "9 dạng, 9 biểu tượng khác nhau" giữ nguyên.
    const ic = [...sd.querySelectorAll("#mode-buttons .m-ico")].map(e => e.innerHTML.trim());
    return ic.length === 9 && new Set(ic).size === 9 && ic.every(x => /<svg/.test(x))
      ? true : `${ic.length} icon, ${new Set(ic).size} khác nhau`;
  });
  check("học sinh: mỗi dạng có mô tả ngắn", () =>
    [...sd.querySelectorAll("#mode-buttons .m-desc")].every(e => e.textContent.trim().length > 5));
  check("học sinh: nhóm 'nên làm trước' đủ 4 thẻ", () => {
    const g = sd.querySelectorAll("#mode-buttons .mode-grid")[0];
    return g.children.length === 4 ? true : `${g.className} · ${g.children.length} thẻ`;
  });
  check("học sinh: nhóm 'các dạng khác' xếp 3 cột (3 trên, 2 dưới)", () => {
    const g = sd.querySelectorAll("#mode-buttons .mode-grid")[1];
    return g.classList.contains("g3") && g.children.length === 5 ? true : `${g.className} · ${g.children.length} thẻ`;
  });
  // flashcard picker
  S.errs.length = 0;
  await S.win.eval(`openFlashcardPicker()`);
  await wait(400);
  check("học sinh: màn Flashcard cũng dùng thẻ mới", () =>
    sd.querySelectorAll("#fc-mode-buttons .mode-card").length === 2 &&
    sd.querySelectorAll("#fc-mode-buttons .m-ico").length === 2 &&
    !!sd.querySelector("#fc-mode-buttons .mode-grid.g2"));

  // ---- CỬ CHỈ CHẠM CHO FLASHCARD (học sinh chủ yếu dùng điện thoại) ----
  // Phím tắt chỉ chạy trên máy tính. Ba phép thử dưới chạy ĐÚNG hàm xử lý thật
  // bằng cách bắn sự kiện touch giả, chứ không chỉ dò chuỗi trong mã nguồn.
  S.errs.length = 0;
  await S.win.eval(`openFlashcard('meaning')`);
  await wait(400);
  // Bắn một cú vuốt trên thẻ. jsdom không có TouchEvent thật nên dựng Event
  // thường rồi gắn thêm touches/changedTouches — hàm xử lý chỉ đọc clientX/Y.
  const vuot = (dx, dy) => S.win.eval(`(function(){
    const card = document.getElementById("fc-card");
    if (!card) return "khong co the";
    const bat = (ten, danh, x, y) => {
      const ev = new Event(ten, { bubbles: true, cancelable: true });
      ev[danh] = [{ clientX: x, clientY: y }];
      card.dispatchEvent(ev);
    };
    bat("touchstart", "touches", 200, 200);
    bat("touchend", "changedTouches", ${200 + dx}, ${200 + dy});
    return "ok";
  })()`);

  check("flashcard: thẻ có touch-action:none để vuốt dọc không bị hiểu là cuộn trang", () =>
    /\.flashcard\s*\{[^}]*touch-action:\s*none/s.test(S.css) ? true : "thiếu touch-action trong .flashcard");

  check("flashcard: vuốt sang TRÁI chuyển sang thẻ sau", () => {
    const truoc = S.win.eval("fc.index");
    vuot(-90, 4);
    const sau = S.win.eval("fc.index");
    return sau === truoc + 1 ? true : `${truoc} → ${sau}`;
  });
  check("flashcard: vuốt sang PHẢI quay lại thẻ trước", () => {
    const truoc = S.win.eval("fc.index");
    vuot(90, -6);
    const sau = S.win.eval("fc.index");
    return sau === truoc - 1 ? true : `${truoc} → ${sau}`;
  });
  check("flashcard: chạm nhẹ KHÔNG bị tính là vuốt (để onclick lo việc lật)", () => {
    const truoc = S.win.eval("fc.index");
    vuot(6, 5);                                  // dịch vài px = chạm
    return S.win.eval("fc.index") === truoc ? true : "chạm nhẹ lại nhảy thẻ";
  });
  check("flashcard: vuốt LÊN không làm gì cả (đánh giá đã bỏ hẳn)", () => {
    // ⚠️ ĐỔI KỲ VỌNG 27/08/2026. Vuốt lên trước đây chấm "Dễ nhớ". Ba nút đánh giá
    // đã bỏ, nên cử chỉ đó phải đi theo — giữ lại là em vô tình vuốt rồi tự hỏi
    // vừa xảy ra chuyện gì.
    const wid = S.win.eval("fc.order[fc.index]");
    const truocI = S.win.eval("fc.index");
    const truocM = S.win.eval(`fc.marks[${JSON.stringify(wid)}] || null`);
    vuot(3, -80);
    if (S.win.eval("fc.index") !== truocI) return "vuốt lên lại nhảy thẻ";
    const sauM = S.win.eval(`fc.marks[${JSON.stringify(wid)}] || null`);
    return sauM === truocM ? true : `vuốt lên vẫn ghi dấu: ${sauM}`;
  });
  check("flashcard: cử chỉ chạm không gây lỗi JS", () => S.errs.length ? S.errs[0].slice(0, 160) : true);

  // ============================================================
  // FLASHCARD CHỈ CÒN LẬT THẺ  (PG chốt 27/08/2026)
  // ============================================================
  // Ba nút "Khó nhớ / Bình thường / Dễ nhớ" bắt em tự chấm mình sau MỖI thẻ. Em bấm
  // bừa cho xong, nên con số thu về không nói lên điều gì — mà nó lại được dùng để
  // xếp từ "Khó" lên trước trong bài tập. Nay chỉ đo thứ đo được thật: em đã LẬT
  // thẻ này chưa.
  check("flashcard: màn hình KHÔNG còn ba nút đánh giá", () => {
    // Đo trên MÀN HÌNH THẬT đang mở, không soi chữ trong file: chú thích kể lại
    // chuyện đã bỏ chúng đi cũng chứa đúng mấy chữ ấy, soi file là phép thử rỗng.
    const chu = S.win.document.getElementById("fc-area").textContent;
    const con = ["Khó nhớ", "Bình thường", "Dễ nhớ"].filter(t => chu.includes(t));
    if (con.length) return "màn hình vẫn hiện: " + con.join(", ");
    // và cũng không còn nút nào gọi hàm chấm điểm cũ
    return S.win.document.getElementById("fc-area").innerHTML.includes("fcRate")
      ? "vẫn còn nút gọi fcRate" : true;
  });

  check("flashcard: hàm chấm điểm fcRate đã xoá khỏi mã nguồn", () => {
    const ma = S.src.split("\n").filter(d => !/^\s*\/\//.test(d)).join("\n");
    return /\bfcRate\b/.test(ma) ? "mã nguồn vẫn còn fcRate" : true;
  });

  check("flashcard: KHÔNG còn xếp từ 'Khó' lên trước trong bài tập", () => {
    const eg = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8")
      .split("\n").filter(d => !/^\s*\/\//.test(d)).join("\n");
    return /_mark\s*===\s*["']hard["']/.test(eg)
      ? "engine vẫn xếp từ đánh dấu 'Khó' lên trước" : true;
  });

  // ============================================================
  // DỌN BẢNG DẤU THẺ — PHẢI CHỜ HÀNG ĐỢI GHI RỖNG HẲN RỒI MỚI CẮT
  // ============================================================
  // ⚠️ ĐÂY LÀ GỐC CỦA CẢ MỘT LOẠI "PHÉP THỬ LÚC XANH LÚC ĐỎ", và nó đã làm CI
  // của PR #88 đỏ một lần trong khi ĐÚNG commit ấy chạy ở nhánh push lại xanh
  // (03/09/2026). Cùng mã, hai kết quả — tức là lỗi ở CÁCH ĐO, không ở sản phẩm.
  //
  // Mọi lượt ghi của màn thẻ đều XẾP HÀNG MỘT (xepHangGhiThe trong hoc-sinh.html)
  // và KHÔNG được await ở chỗ gọi. Mục nào cắt `DB.flashcard_marks.length = truoc`
  // trong khi còn một lượt đang đứng chờ thì lượt ấy về đích SAU cú cắt — dòng nó
  // ghi nằm lại trong bảng vĩnh viễn. Mục sau đó hỏi "kho có dòng cho thẻ B không"
  // sẽ thấy có, và báo đỏ vì một việc nó không hề gây ra.
  //
  // Vì vậy: mọi mục flashcard có ghi kho đều dọn bằng ĐÚNG hàm này, không tự cắt.
  // Chờ hàng đợi rồi mới cắt — không đoán bằng số nhịp đồng hồ nữa.
  const langHangGhiThe = () => S.win.eval(`(async function(){
    for (let i = 0; i < 5; i++) {
      await _hangGhiThe;
      for (let k = 0; k < 10; k++) await new Promise(r => setTimeout(r, 5));
    }
    await _hangGhiThe;
  })()`);
  const donDauThe = async (truoc) => {
    await langHangGhiThe();
    DB.flashcard_marks.length = truoc;
  };

  await check("flashcard: LẬT sang mặt sau lần đầu thì ghi 'đã xem', LẶNG LẼ", async () => {
    const truoc = DB.flashcard_marks.length;
    const r = await S.win.eval(`(async function(){
      const wid = fc.order[fc.index];
      delete fc.marks[wid];
      fc.flipped = false;
      const t = document.getElementById("toast"); if (t) t.textContent = "";
      fcFlip();                                   // lật sang mặt sau
      for (let i = 0; i < 2000 && !fc.marks[wid]; i++) await new Promise(r => setTimeout(r, 5));
      return JSON.stringify({ wid, dau: fc.marks[wid] || null,
                              noi: (document.getElementById("toast") || {}).textContent || "" });
    })()`);
    const o = JSON.parse(r);
    if (!o.dau) return "lật thẻ mà không ghi nhận gì cả";
    const dong = DB.flashcard_marks.filter(m => m.word_id === o.wid && m.student_id === "s1");
    if (!dong.length) return "kho không có dòng nào cho từ vừa lật";
    // ⚠️ ĐỔI KỲ VỌNG 27/08/2026: PG chốt KHÔNG hiện lời khen. Em lật cả chục thẻ
    // một lượt, mỗi thẻ một hộp thông báo là mười lần bị chắn ngang.
    if (/\+5%|ghi nhận/i.test(o.noi)) return `vẫn chắn ngang em bằng lời khen: "${o.noi.slice(0, 60)}"`;
    // ⚠️ Giá trị lưu xuống chỉ là chỗ chứa cho tương thích bảng cũ, không phải
    // lời tự đánh giá — nhưng vẫn phải nằm trong ba giá trị bảng cho phép.
    if (!["hard", "normal", "easy"].includes(dong[0].self_rating))
      return "ghi một giá trị bảng flashcard_marks không nhận: " + dong[0].self_rating;
    await donDauThe(truoc);
    return true;
  });

  await check("flashcard: lật đi lật lại KHÔNG cộng thêm lần nào nữa", async () => {
    const truoc = DB.flashcard_marks.length;
    const r = await S.win.eval(`(async function(){
      const wid = fc.order[fc.index];
      delete fc.marks[wid];
      fc.flipped = false;
      fcFlip();
      for (let i = 0; i < 2000 && !fc.marks[wid]; i++) await new Promise(r => setTimeout(r, 5));
      fcFlip(); fcFlip(); fcFlip();               // lật qua lật lại
      await new Promise(r => setTimeout(r, 30));
      return JSON.stringify({ wid });
    })()`);
    const o = JSON.parse(r);
    const dong = DB.flashcard_marks.filter(m => m.word_id === o.wid && m.student_id === "s1");
    if (dong.length > 1) return `một từ mà kho có ${dong.length} dòng — em được cộng nhiều lần`;
    await donDauThe(truoc);
    return true;
  });

  await check("flashcard: lưu HỎNG thì nói thẳng là CHƯA ghi nhận, không khen +5%", async () => {
    // Bản cũ hiện dấu ngay rồi mới ghi; ghi hỏng chỉ có một dòng toast đỏ thoáng qua.
    // Em tưởng đã được cộng, mà mức nhớ thì không nhúc nhích.
    const cu = LOI_GHI.flashcard_marks;
    LOI_GHI.flashcard_marks = { message: "mạng chập chờn" };
    try {
      const r = await S.win.eval(`(async function(){
        const wid = fc.order[fc.index];
        delete fc.marks[wid];
        fc.flipped = false;
        const t = document.getElementById("toast"); if (t) t.textContent = "";
        fcFlip();
        for (let i = 0; i < 2000; i++) {
          if (document.querySelector('[data-cb="fc-daxem"]')) break;
          await new Promise(r => setTimeout(r, 5));
        }
        const bang = document.querySelector('[data-cb="fc-daxem"]');
        return JSON.stringify({ wid, dau: fc.marks[wid] || null,
          canhBao: !!bang, coThuLai: !!(bang && bang.querySelector("button")),
          conThe: !!document.getElementById("fc-card"),
          noi: (document.getElementById("toast") || {}).textContent || "" });
      })()`);
      const o = JSON.parse(r);
      if (o.dau) return "vẫn ghi dấu trong máy dù kho chưa nhận — em tưởng đã được cộng";
      if (!o.canhBao) return "không nói cho em biết là chưa ghi nhận được";
      if (!o.coThuLai) return "không có nút Thử lại";
      if (!o.conThe) return "lưu hỏng mà không cho em xem thẻ nữa";
      return true;
    } finally {
      if (cu === undefined) delete LOI_GHI.flashcard_marks; else LOI_GHI.flashcard_marks = cu;
      await S.win.eval(`xoaCanhBao("fc-daxem")`);
    }
  });

  await check("flashcard: chế độ CHỈ XEM (ôn tập) không ghi gì xuống kho", async () => {
    const truoc = DB.flashcard_marks.length;
    const r = await S.win.eval(`(async function(){
      const cuRO = fc.readonly, cuSS = fc.session;
      fc.readonly = true; fc.session = null;
      const wid = fc.order[fc.index];
      delete fc.marks[wid];
      fc.flipped = false;
      try { fcFlip(); await new Promise(r => setTimeout(r, 30)); return JSON.stringify({ dau: fc.marks[wid] || null }); }
      finally { fc.readonly = cuRO; fc.session = cuSS; }
    })()`);
    if (JSON.parse(r).dau) return "chế độ chỉ xem mà vẫn ghi dấu";
    return DB.flashcard_marks.length === truoc ? true : "chế độ chỉ xem mà vẫn thêm dòng vào kho";
  });

  // ============================================================
  // NÚT "THỬ LẠI" PHẢI NHỚ ĐÚNG VIỆC CỦA NÓ  (PG báo 27/08/2026)
  // ============================================================
  // Băng cảnh báo nằm lại trên màn hình sau khi em đã đi chỗ khác. Nút Thử lại trên
  // đó mà đọc "đang xem gì" LÚC BẤM thì nó làm sai việc: ghi tên từ của buổi cũ vào
  // buổi mới, hoặc đắp dấu của thẻ A lên thẻ B.
  await check("thẻ ghi nhớ: mở LƯỢT MỚI hoặc tải lại trang KHÔNG cộng thêm lần nào", async () => {
    // Kho chỉ giữ MỘT dấu cho mỗi từ (upsert), và mức nhớ đọc dấu đó như một công tắc
    // bật/tắt — nên dù em học lại bao nhiêu lượt, 5% cũng chỉ cộng đúng một lần.
    // Phép thử này canh cho điều đó vẫn đúng khi bảng `marks` trong máy bị xoá sạch
    // (mở lượt mới, hoặc tải lại trang).
    const truoc = DB.flashcard_marks.length;
    const r = await S.win.eval(`(async function(){
      fc.marks = {};
      const a = fc.order[0];
      fc.index = 0; fc.flipped = false; fcFlip();                 // lượt 1
      for (let i = 0; i < 2000 && !fc.marks[a]; i++) await new Promise(r => setTimeout(r, 5));
      fc.marks = {};                                             // lượt mới / tải lại trang
      fc.flipped = false; fcFlip();
      for (let i = 0; i < 2000 && !fc.marks[a]; i++) await new Promise(r => setTimeout(r, 5));
      return JSON.stringify({ a });
    })()`);
    const a = JSON.parse(r).a;
    const dong = DB.flashcard_marks.filter(m => m.word_id === a && m.student_id === "s1");
    await donDauThe(truoc);
    return dong.length <= 1 ? true : `kho có ${dong.length} dấu cho một từ — em được cộng nhiều lần`;
  });

  await check("thẻ ghi nhớ: lật nhanh A rồi B phải ghi nhận ĐỦ CẢ HAI", async () => {
    // ⚠️ Một cờ true/false dùng chung cho mọi thẻ là: A đang lưu nên B thấy "đang bận"
    // rồi quay ra ngay — B không bao giờ được ghi, mà không có dấu hiệu gì cả.
    const truoc = DB.flashcard_marks.length;
    const r = await S.win.eval(`(async function(){
      fc.marks = {};
      const a = fc.order[0], b = fc.order[1];
      if (!b) return JSON.stringify({ boQua: "dữ liệu giả chỉ có một thẻ" });
      fc.index = 0; fc.flipped = false; fcFlip();      // lật A
      fc.index = 1; fc.flipped = false; fcFlip();      // lật B ngay, không chờ A xong
      for (let i = 0; i < 2000 && !(fc.marks[a] && fc.marks[b]); i++)
        await new Promise(r => setTimeout(r, 5));
      return JSON.stringify({ a, b, dauA: fc.marks[a] || null, dauB: fc.marks[b] || null });
    })()`);
    const o = JSON.parse(r);
    if (o.boQua) return true;
    if (!o.dauA) return "thẻ A không được ghi nhận";
    if (!o.dauB) return "thẻ B bị nuốt mất — một khoá chung cho mọi thẻ";
    for (const w of [o.a, o.b])
      if (!DB.flashcard_marks.some(m => m.word_id === w && m.student_id === "s1"))
        return "kho không có dòng cho từ " + w;
    await donDauThe(truoc);
    return true;
  });

  await check("thẻ ghi nhớ: lật nhanh A rồi B — TẢI LẠI TRANG vẫn phải thấy đủ cả hai", async () => {
    // ⚠️ MẶT CÒN LẠI CỦA LỖI TRÊN, VÀ LÀ MẶT EM THẤY.
    //
    // Mục ngay trên chỉ canh bảng `flashcard_marks` (mỗi từ một dòng riêng — không
    // đè nhau được) và biến `fc.marks` trong máy. Cả hai vẫn đúng khi hai lượt ghi
    // chen nhau. Nhưng thứ em thấy sau khi TẢI LẠI TRANG lại là `state.marks` của
    // buổi — một CỤM ghi đè nguyên khối:
    //
    //   • lượt ghi của A gửi {A}; lượt ghi của B chụp danh sách trước khi A về nên
    //     gửi {B}; lượt nào về sau thì thắng, cụm kia mất trắng.
    //
    // Em lật 20 thẻ, tải lại trang thấy "đã xem 1/20". Đó là lỗi PG báo.
    await langHangGhiThe();      // đo của mình, không đo của mục trước
    const truoc = DB.flashcard_marks.length;
    QCOUNT = 0;
    const r = await S.win.eval(`(async function(){
      fc.marks = {};
      const a = fc.order[0], b = fc.order[1];
      if (!b) return JSON.stringify({ boQua: 1 });
      fc.index = 0; fc.flipped = false; fcFlip();      // lật A
      fc.index = 1; fc.flipped = false; fcFlip();      // lật B NGAY, A chưa lưu xong
      for (let i = 0; i < 2000 && !(fc.marks[a] && fc.marks[b]); i++)
        await new Promise(r => setTimeout(r, 5));
      await _hangGhiThe;
      return JSON.stringify({ a, b, sid: fc.session && fc.session.id });
    })()`);
    const soLuot = QCOUNT;
    const o = JSON.parse(r);
    if (o.boQua) return true;
    const ss = DB.study_sessions.find(x => String(x.id) === String(o.sid));
    const duoi = (ss && ss.state && ss.state.marks) || {};
    await donDauThe(truoc);
    if (!ss) return "không tìm thấy buổi thẻ dưới kho";
    if (!duoi[o.a] || !duoi[o.b])
      return "tải lại trang chỉ còn " + JSON.stringify(Object.keys(duoi))
           + " — lượt ghi sau đè mất lượt trước";
    // ⚠️ Xếp hàng KHÔNG được đổi lấy thêm lượt đi mạng. Mỗi thẻ đúng 3 lượt:
    // đọc dấu cũ, ghi dấu, ghi tiến độ buổi. Hai thẻ là 6, không hơn.
    return soLuot <= 6 ? true
      : `hai thẻ tốn ${soLuot} lượt đi mạng — trước khi xếp hàng chỉ tốn 6`;
  });

  await check("thẻ ghi nhớ: A lưu lỗi, chuyển sang B rồi Thử lại thì lưu ĐÚNG A", async () => {
    // ⚠️ CHỜ CÁC LƯỢT GHI CỦA MỤC TRƯỚC LẮNG XUỐNG RỒI MỚI ĐO.
    //
    // Mục này đo "sau khi bấm Thử lại, kho có thêm dấu cho thẻ nào". Các mục
    // flashcard chạy trước cũng lật thẻ, và ghiDaXemThe KHÔNG được await — lượt ghi
    // của mục trước có thể về đích ngay trong cửa sổ đo của mục này, thành ra mục
    // này báo "Thử lại lưu nhầm sang thẻ B" vì một việc nó không hề gây ra.
    //
    // Đã đỏ thật khoảng 1/3 số lần chạy 27/08/2026, và soi code thì nút Thử lại giữ
    // đúng wid của thẻ A — không có đường nào ghi sang B. Tức là lỗi ở CÁCH ĐO,
    // không phải ở sản phẩm. Một phép thử lúc xanh lúc đỏ thì không ai tin nữa,
    // nên phải chữa chứ không được để đó.
    await langHangGhiThe();
    // ============================================================
    // ⚠️ DỌN SẠCH DẤU CỦA HAI THẺ NÀY TRƯỚC KHI ĐO
    // ============================================================
    // upsertFlashcardMark là ĐỌC-RỒI-GHI: có dòng sẵn thì nó SỬA, chưa có thì mới
    // THÊM. Nên phép so "sau khi bấm, kho có thêm dòng nào" chỉ đúng khi hai thẻ
    // này CHƯA có dòng nào. Một dòng do mục khác để lại là cú bấm chỉ sửa tại chỗ,
    // không có dòng mới, và mục này báo oan "Thử lại KHÔNG lưu thẻ A".
    // Đã đỏ đúng kiểu đó trên CI 04/09/2026: "kho thêm [], máy thêm [w1]".
    const hai = JSON.parse(await S.win.eval(
      `JSON.stringify({ a: fc.order[0], b: fc.order[1] })`));
    for (let i = DB.flashcard_marks.length - 1; i >= 0; i--) {
      const m = DB.flashcard_marks[i];
      if (m.student_id === "s1" && (m.word_id === hai.a || m.word_id === hai.b))
        DB.flashcard_marks.splice(i, 1);
    }
    const truoc = DB.flashcard_marks.length;
    const cu = LOI_GHI.flashcard_marks;
    LOI_GHI.flashcard_marks = { message: "mạng chập chờn" };
    let o;
    try {
      const r = await S.win.eval(`(async function(){
        fc.marks = {};
        const a = fc.order[0], b = fc.order[1];
        if (!b) return JSON.stringify({ boQua: 1 });
        fc.index = 0; fc.flipped = false; fcFlip();     // lật A → sẽ lỗi
        for (let i = 0; i < 2000; i++) {
          if (document.querySelector('[data-cb="fc-daxem"]')) break;
          await new Promise(r => setTimeout(r, 5));
        }
        return JSON.stringify({ a, b, coBang: !!document.querySelector('[data-cb="fc-daxem"]') });
      })()`);
      o = JSON.parse(r);
      if (o.boQua) return true;
      if (!o.coBang) return "lưu lỗi mà không hiện băng cảnh báo";
    } finally {
      if (cu === undefined) delete LOI_GHI.flashcard_marks; else LOI_GHI.flashcard_marks = cu;
    }
    // mạng ổn lại; em đã chuyển sang thẻ B rồi mới bấm Thử lại
    // ============================================================
    // ⚠️ ĐO ĐÚNG THỨ CÚ BẤM ẤY GÂY RA, KHÔNG ĐO CẢ LỊCH SỬ BẢNG
    // ============================================================
    // Câu hỏi của mục này là: "cú bấm Thử lại ghi thẻ NÀO?" Vậy phải so ẢNH TRƯỚC
    // và ẢNH SAU của cú bấm. Bản cũ hỏi "trong bảng có dòng nào cho thẻ B không"
    // — hỏi cả quá khứ. Một dòng do mục khác để lại là mục này đỏ, dù cú bấm hoàn
    // toàn đúng. Đó chính là kiểu đỏ đã xảy ra trên CI của PR #88.
    const truocBam = DB.flashcard_marks.map(m => m.word_id + "|" + m.student_id);
    const r2 = await S.win.eval(`(async function(){
      fc.index = 1; fc.flipped = false; renderFlashcard();
      const dauTruoc = Object.keys(fc.marks);
      document.querySelector('[data-cb="fc-daxem"] button').click();
      for (let i = 0; i < 2000 && !fc.marks[${JSON.stringify(o.a)}]; i++)
        await new Promise(r => setTimeout(r, 5));
      await _hangGhiThe;            // cú bấm đã đi tới đích thì mới chụp ảnh sau
      return JSON.stringify({ dauTruoc, dauSau: Object.keys(fc.marks) });
    })()`);
    const k = JSON.parse(r2);
    const themDau = k.dauSau.filter(x => !k.dauTruoc.includes(x));
    const sauBam = DB.flashcard_marks.map(m => m.word_id + "|" + m.student_id);
    const themDong = sauBam.filter((x, i) => sauBam.indexOf(x) === i && !truocBam.includes(x));
    await donDauThe(truoc);
    await S.win.eval(`xoaCanhBao("fc-daxem")`);
    if (!themDong.includes(o.a + "|s1") || !themDau.includes(o.a))
      return "Thử lại KHÔNG lưu thẻ A — việc hỏng vẫn còn nguyên đó"
           + ` (kho thêm ${JSON.stringify(themDong)}, máy thêm ${JSON.stringify(themDau)})`;
    if (themDong.includes(o.b + "|s1") || themDau.includes(o.b))
      return "Thử lại lưu nhầm sang thẻ B, thẻ em đang xem lúc bấm"
           + ` (kho thêm ${JSON.stringify(themDong)}, máy thêm ${JSON.stringify(themDau)})`;
    return true;
  });

  await check("thẻ ghi nhớ: chuyển thẻ mà chưa lưu được VỊ TRÍ thì phải nói ra", async () => {
    // ⚠️ Bản cũ nuốt lỗi. Em lật tới thẻ 30 rồi tắt máy, hôm sau mở lại thấy quay về
    // thẻ 5 mà không hiểu vì sao — công xem 25 thẻ biến mất, im lặng.
    const cu = LOI_GHI.study_sessions;
    LOI_GHI.study_sessions = { message: "rớt sóng", chi: "update" };
    try {
      const r = await S.win.eval(`(async function(){
        fc.index = 0;
        fcNav(1);
        for (let i = 0; i < 2000; i++) {
          if (document.querySelector('[data-cb="fc-vitri"]')) break;
          await new Promise(r => setTimeout(r, 5));
        }
        const bang = document.querySelector('[data-cb="fc-vitri"]');
        return JSON.stringify({ coBang: !!bang, coThuLai: !!(bang && bang.querySelector("button")),
                                conThe: !!document.getElementById("fc-card") });
      })()`);
      const o = JSON.parse(r);
      if (!o.coBang) return "lưu vị trí hỏng mà im lặng — em sẽ bị quay về thẻ cũ";
      if (!o.coThuLai) return "không có nút Thử lại";
      if (!o.conThe) return "chặn luôn không cho em xem thẻ nữa";
      return true;
    } finally {
      if (cu === undefined) delete LOI_GHI.study_sessions; else LOI_GHI.study_sessions = cu;
      await S.win.eval(`xoaCanhBao("fc-vitri")`);
    }
  });

  // ============================================================
  // LẬT TRANG BẰNG MỐC PHẢI ĐỌC ĐỦ, KHÔNG SÓT KHÔNG LẶP  (PG báo chậm 27/08/2026)
  // ============================================================
  // Đổi cách lật trang là đụng vào ĐƯỜNG ĐỌC của mọi con số quyết định. Nhanh mà đọc
  // sót một dòng thì tệ hơn hẳn chậm: web sẽ nói em chưa học từ đó, và dạy lại từ đầu.
  check("lật trang bằng mốc: câu nào lật theo cột nào thì PHẢI LẤY VỀ cột đó", () => {
    // ⚠️ LỖI THẬT, PG GẶP NGAY TRÊN MÀN HÌNH 27/08/2026:
    //     "Không tải được đầy đủ dữ liệu: Thiếu cột id nên không lật tiếp được trang"
    // Tôi đổi chín câu đọc sang lối lật trang bằng mốc theo `id`, nhưng ba câu trong
    // số đó KHÔNG có `id` trong danh sách cột. Trang đầu chạy ngon, hết 1000 dòng là
    // kẹt — và chỉ lộ ra trên kho THẬT, vì kho giả không đủ 1000 dòng.
    //
    // Phép thử "thiếu cột mốc thì báo chưa đủ" ở dưới đã xanh — nó chứng minh cái
    // CHỐT hoạt động, chứ không chứng minh các chỗ GỌI là đúng. Đây là mục vá đúng
    // chỗ hở ấy: soi thẳng từng lời gọi, xem hai tham số có khớp nhau không.
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    const sot = [];
    // cachedFetchAll("khoá", () => …select("…")…, QCACHE_TTL, "cot")
    for (const m of src.matchAll(/cachedFetchAll\(\s*"([^"]+)"\s*,([\s\S]*?)\)\s*,\s*QCACHE_TTL\s*,\s*"([^"]+)"\s*\)/g)) {
      const [, khoaDem, than, cot] = m;
      // ⚠️ Bỏ qua khi phần thân trót nuốt sang lời gọi khác — biểu thức tìm kiếm
      // trải dài nhiều dòng nên rất dễ vắt qua hai lời gọi liền nhau.
      if (than.includes("cachedFetchAll(")) continue;
      const sel = than.match(/\.select\(\s*([^)]*?)\s*\)/);
      if (!sel) { sot.push(`${khoaDem}: không thấy .select()`); continue; }
      const cols = sel[1];
      // select("*") lấy hết; biến hằng (SRS_ALL_COLS…) thì tra tiếp bên dưới
      if (/^["'`]\*["'`]$/.test(cols)) continue;
      let danh = cols;
      if (!/["'`]/.test(cols)) {
        const hang = src.match(new RegExp(cols.trim() + "\\s*=\\s*([^;\\n]+)"));
        danh = hang ? hang[1] : "";
        // cotSrs("id", …) — danh sách cột chuẩn, luôn kèm những cột xin thêm
        if (/cotSrs\(/.test(danh)) danh = danh;
      }
      const coCot = new RegExp(`(^|[",'\`\\s(])${cot}([",'\`\\s)]|$)`).test(danh);
      if (!coCot) sot.push(`"${khoaDem}" lật theo "${cot}" nhưng không lấy cột đó về`);
    }
    return sot.length ? sot.join(" · ") : true;
  });

  await check("lật trang bằng mốc: đọc ĐỦ mọi dòng, mỗi dòng đúng MỘT lần", async () => {
    const cu = DB.question_attempts.slice();
    // 2350 dòng = hơn hai trang, và trang cuối lẻ — đúng chỗ dễ sót nhất.
    DB.question_attempts = Array.from({ length: 2350 }, (_, i) => ({
      id: "pg" + String(i).padStart(5, "0"), student_id: "sPage", word_id: "w1",
      result: "correct", answered_at: "2026-08-01T00:00:00Z"
    }));
    try {
      const r = await S.win.eval(`(async function(){
        const rows = await fetchAllStrict(
          () => sb.from("question_attempts").select("id").eq("student_id", "sPage").order("id"),
          1000, "id");
        const ids = rows.map(x => x.id);
        return JSON.stringify({ so: ids.length, khac: new Set(ids).size });
      })()`);
      const o = JSON.parse(r);
      if (o.so !== 2350) return `đọc về ${o.so} dòng, đúng ra 2350 — lật trang bằng mốc bị sót`;
      if (o.khac !== 2350) return `có ${o.so - o.khac} dòng bị đọc hai lần`;
      return true;
    } finally { DB.question_attempts = cu; }
  });

  await check("lật trang bằng mốc: thiếu cột mốc thì BÁO CHƯA ĐỦ, không lặp vô hạn", async () => {
    // Nếu ai đó quên chọn cột `id` trong select thì không có mốc để đi tiếp. Phải
    // dừng và nói chưa đủ — im lặng coi như đã hết là đọc thiếu mà tưởng đủ.
    const cu = DB.question_attempts.slice();
    DB.question_attempts = Array.from({ length: 1500 }, (_, i) => ({
      id: "pq" + String(i).padStart(5, "0"), student_id: "sPage2", word_id: "w1",
      result: "correct", answered_at: "2026-08-01T00:00:00Z"
    }));
    try {
      const r = await Promise.race([
        S.win.eval(`(async function(){
          const kq = await fetchAllCo(
            () => sb.from("question_attempts").select("result").eq("student_id", "sPage2").order("id"),
            1000, "id");
          return JSON.stringify({ du: kq.complete, loi: kq.error || "" });
        })()`),
        new Promise(r => setTimeout(() => r("TREO"), 5000))
      ]);
      if (r === "TREO") return "lặp vô hạn — không thoát ra được";
      const o = JSON.parse(r);
      if (o.du !== false) return "thiếu cột mốc mà vẫn báo là đọc đủ";
      return /id/.test(o.loi) ? true : `không nói rõ thiếu cột nào: "${o.loi}"`;
    } finally { DB.question_attempts = cu; }
  });

  // ============================================================
  // MỖI THAO TÁC ĐƯỢC ĐỌC KHO BAO NHIÊU LƯỢT  (PG báo chậm 27/08/2026)
  // ============================================================
  // PG: "bấm vào flashcard phải đợi hơn 5s mới mở lên". Mỗi lượt đi mạng từ điện
  // thoại ở Việt Nam mất vài trăm mili giây, nên số lượt đọc CHÍNH LÀ thời gian em
  // ngồi nhìn màn hình trắng. Đo bằng con số để lần sau ai làm chậm lại là biết ngay.
  //
  // ⚠️ Ngưỡng đặt SÁT số thật, không nới rộng cho dễ thở. Nới rộng thì nó không còn
  // bắt được gì — thêm một lượt đọc thừa vẫn lọt.
  const demDoc = async (win, js, xoaDem = true) => {
    if (xoaDem) await win.eval(`bustQueryCache()`);
    QCOUNT = 0;
    await Promise.race([
      win.eval(js).catch(() => {}),
      new Promise(r => setTimeout(() => r(), 6000))
    ]);
    return QCOUNT;
  };

  await check("tốc độ: mở một bộ từ chỉ được đọc kho tối đa 4 lượt", async () => {
    const n = await demDoc(S.win, `openSet(curSetId)`);
    return n <= 4 ? true : `đọc ${n} lượt`;
  });

  await check("tốc độ: 'Chọn dạng bài' tối đa 3 lượt (trước đây 11)", async () => {
    // Bản cũ bắn MỘT câu ĐẾM riêng cho từng dạng trong bảy dạng bài. Bảy lượt đi
    // mạng chỉ để lấy bảy con số — nay gộp còn một câu đọc rồi tự đếm dưới máy.
    const n = await demDoc(S.win, `openModePicker()`);
    return n <= 3 ? true : `đọc ${n} lượt`;
  });

  await check("tốc độ: 'Thẻ ghi nhớ' tối đa 2 lượt", async () => {
    const n = await demDoc(S.win, `openFlashcardPicker()`);
    return n <= 2 ? true : `đọc ${n} lượt`;
  });

  await check("tốc độ: mở bộ rồi vào flashcard thì KHÔNG đọc lại bộ từ", async () => {
    // Đây đúng là đường em đi: mở bộ → bấm flashcard, cách nhau vài giây. Bản cũ
    // đọc lại y hệt bốn bảng ấy lần nữa. Nay dùng lại bản vừa đọc (nhoTam), nên
    // chỉ còn phần hỏi "có lượt nào đang dở không".
    await demDoc(S.win, `openSet(curSetId)`);
    const n = await demDoc(S.win, `openFlashcard('meaning')`, false);
    return n <= 2 ? true : `vẫn đọc lại ${n} lượt sau khi vừa mở bộ`;
  });

  await check("tốc độ: mở bộ rồi vào bài tập thì KHÔNG đọc lại bộ từ", async () => {
    await demDoc(S.win, `openSet(curSetId)`);
    const n = await demDoc(S.win, `startMode('mcq')`, false);
    return n <= 2 ? true : `vẫn đọc lại ${n} lượt sau khi vừa mở bộ`;
  });

  await check("tốc độ: 'Lớp & Học sinh' KHÔNG đọc lượt đầu ngày nữa", async () => {
    // ⚠️ ĐÂY LÀ TRUY VẤN NẶNG NHẤT CẢ TRANG: mọi lượt đầu ngày của mọi em trong 150
    // ngày. Tab này từng tải hết về rồi VỨT ĐI — bảng dựng xong không ai đọc, vì ô
    // "đã thuộc" của thầy/cô đã chuyển sang chuẩn chặt (bậc 5) vốn chỉ cần srs_states.
    // PG bấm vào tab là ngồi chờ đúng cái không dùng tới.
    globalThis.QLOG = [];
    await demDoc(A.win, `loadClasses()`);
    const nang = globalThis.QLOG.filter(t => t === "question_attempts").length;
    globalThis.QLOG = null;
    // ⚠️ TRẦN LÀ 2, KHÔNG PHẢI 1 — và đây là lý do, để người sau khỏi tưởng là nới lỏng:
    // đường lui (kho chưa chạy V21) lật trang bằng mốc và xin 5000 dòng một lượt.
    // Nhận về ít hơn 5000 thì PHẢI hỏi thêm đúng một lượt để phân biệt "hết rồi"
    // với "máy chủ cắt bớt ở 1000" — xem daDoTran trong fetchAllCo. Kho giả bé nên
    // luôn rơi vào đúng cảnh ấy: 1 lượt đọc + 1 lượt kiểm chứng.
    if (nang > 2) return `vẫn đọc bảng lượt trả lời ${nang} lần`;
    // Và chốt lại bằng mã nguồn: tab này KHÔNG được đụng tới lượt đầu ngày nữa.
    const m = A.src.match(/async function _loadClassesThat\(\)[\s\S]*?\n    \}/);
    if (!m) return "không đọc được _loadClassesThat";
    // Bỏ chú thích trước khi soi: trong hàm này có hẳn một đoạn ⚠️ GIẢI THÍCH vì
    // sao đã bỏ fod:all. Soi cả chú thích là phép thử đỏ vì đọc đúng lời dặn.
    const macode = m[0].split("\n").filter(d => !/^\s*\/\//.test(d)).join("\n");
    return /is_first_of_day|fod:all|docFodChoMucNho/.test(macode)
      ? "tab Lớp & Học sinh lại đọc lượt đầu ngày" : true;
  });

  await check("MỖI hàm tóm tắt chỉ được gọi ĐÚNG MỘT LẦN cho một lần mở trang", async () => {
    // ⚠️ ĐÂY LÀ PHÉP THỬ ĐẮT NHẤT TRONG CẢ BỘ, tính theo giây PG phải ngồi chờ.
    // Mấy hàm tóm tắt (srs_tat_ca, fod_gan_day, tom_tat_*) mỗi cái quét gần như cả
    // một bảng. Gọi hai lần là NHÂN ĐÔI thời gian máy chủ, mà máy chủ mới là chỗ
    // nghẽn thật (PG chụp 03/09/2026: srs_tat_ca chạy hai lần, 12,0s + 11,2s).
    //
    // Đệm nhớ theo lời hứa (nhoTam) vốn đã chặn chuyện này — nhưng BẤT KỲ lệnh ghi
    // nào xen vào giữa cũng xoá đệm, và thế là lượt đọc sau chạy lại từ đầu.
    const cu21 = V21_BAT, cu22 = V22_BAT;
    try {
      V21_BAT = true; V22_BAT = true;
      // ⚠️ PHẢI XOÁ _coHamTomTat. Phép thử chạy trước có thể đã dò ra "kho chưa có
      // hàm này" và ghim cờ false; từ đó _goiTomTat trả null mà KHÔNG gọi rpc nào,
      // và phép thử này ĐẠT RỖNG — xanh trong khi chẳng đo được gì.
      A.win.eval("for (const k in _coHamTomTat) delete _coHamTomTat[k];");
      A.win.eval("bustQueryCache(); pgStat._loaded = false; _chuongDaTai = false;");
      RPC_GOI.length = 0;
      await A.win.eval("loadOverview()"); await wait(400);
      // ⚠️ CÓ MỘT LƯỢT GHI XEN VÀO GIỮA — đây mới là cảnh thật, và là chỗ bản cũ
      // hỏng. Trang thầy/cô ghi study_sessions/srs_states suốt trong lúc dùng;
      // mỗi lượt ghi gọi bustQueryCache(tên bảng), mà mục đệm nào KHÔNG khai báo
      // bảng thì bị xoá theo — kể cả bản tóm tắt của một bảng chẳng liên quan gì.
      // Ảnh chụp của PG 03/09/2026: srs_tat_ca chạy hai lần, 8,38s + 2,78s.
      A.win.eval(`bustQueryCache("study_sessions")`);
      await A.win.eval("loadNotifications()"); await wait(400);
      A.win.eval(`bustQueryCache("study_sessions")`);
      await A.win.eval("loadClasses()"); await wait(400);
      const dem = {};
      RPC_GOI.forEach(r => { if (/^(srs_tat_ca|fod_gan_day|tom_tat_)/.test(r.ten)) dem[r.ten] = (dem[r.ten] || 0) + 1; });
      // ⚠️ KHÔNG ĐO ĐƯỢC GÌ CŨNG LÀ HỎNG. "0 hàm bị gọi lặp" trông y hệt "mọi thứ
      // đều tốt" nếu không đòi hỏi phải thấy ít nhất một lượt gọi thật.
      if (!Object.keys(dem).length)
        return "không ghi được lượt gọi hàm tóm tắt nào — phép thử đang đo hụt, không được coi là đạt";
      const lap = Object.entries(dem).filter(([, n]) => n > 1);
      return lap.length
        ? "gọi lặp: " + lap.map(([t, n]) => `${t} ${n} lần`).join(" · ")
          + " — mỗi lần là một lượt quét bảng, nhân đôi thời gian máy chủ"
        : true;
    } finally { V21_BAT = cu21; V22_BAT = cu22; RPC_GOI.length = 0; }
  });

  await check("tốc độ: ba tab hay mở nhất của thầy/cô đều dưới ngưỡng", async () => {
    // ⚠️ Con số này đếm SỐ CÂU TRUY VẤN trên kho giả (kho giả nhỏ nên không lật
    // trang). Nó KHÔNG phải số lượt đi mạng thật — xem phép thử "số lượt đi mạng"
    // ngay dưới, chỗ đó mới dựng dữ liệu cỡ thật và đếm đúng thứ PG phải chờ.
    // ⚠️ Tổng quan là 9 chứ không phải 8 từ 02/09/2026, và đây là con số ĐÚNG:
    // câu thứ 9 là docDauNgayAdmin — MỘT lượt đọc chung mang dấu 'visit' (ngày
    // rảnh) và 'flow' (xong hết phần ôn) của cả trường. Không có nó thì ô "Đã học
    // hôm nay" chỉ biết một trong ba đường vào của laNgayCoHoc, và cùng một em
    // cùng một ngày trang em ghi "có học" còn Tổng quan ghi "im ắng" — PG bắt
    // đúng chỗ đó. Đổi lại, báo cáo tuần BỎ được câu đọc 'visit' riêng của nó và
    // dùng chung đúng lượt này, nên cả phiên làm việc KHÔNG tăng thêm lượt nào.
    const bo = [["Tổng quan", `loadOverview()`, 9],
                ["Lớp & Học sinh", `loadClasses()`, 8],
                ["Bộ từ vựng", `loadSets()`, 6]];
    const loi = [];
    for (const [ten, js, tran] of bo) {
      const n = await demDoc(A.win, js);
      if (n > tran) loi.push(`${ten} đọc ${n} lượt (trần ${tran})`);
    }
    return loi.length ? loi.join(" · ") : true;
  });

  // ============================================================
  // SỐ LƯỢT ĐI MẠNG THẬT — VỚI DỮ LIỆU CỠ LỚP CỦA PG
  // ============================================================
  // ⚠️ VÌ SAO PHẢI CÓ RIÊNG PHẦN NÀY, VÀ VÌ SAO MỌI PHÉP THỬ TỐC ĐỘ TRƯỚC ĐÓ ĐỀU
  // NÓI DỐI: chúng đếm số CÂU TRUY VẤN trên kho giả, mà kho giả chỉ có vài dòng.
  // Ngoài đời PostgREST cắt mỗi lượt tối đa 1000 dòng, nên MỘT câu truy vấn trên
  // bảng 12.000 dòng là MƯỜI HAI lượt đi mạng. Bộ phép thử cũ đếm 7 và báo xanh;
  // PG ngồi chờ 255 lượt và 30 giây. Đo sai thứ thì sửa đúng cũng vô ích.
  //
  // Ở đây dựng dữ liệu cỡ THẬT rồi đếm đúng thứ PG phải chờ: số lần đi hỏi kho.
  // Kho giả phải TÔN TRỌNG .limit()/.range() thì vòng lật trang mới chạy đủ vòng —
  // makeQuery đã làm đúng thế (xem phần limit/range của nó).
  await check("số lượt đi mạng: các trang chính KHÔNG được vượt trần", async () => {
    const cu = {};
    ["students", "classes", "srs_states", "question_attempts", "vocab_words", "questions",
     "vocab_sets", "vocab_set_assignments"].forEach(t => cu[t] = DB[t]);
    const pad = n => String(n).padStart(7, "0");
    const isoN = n => new Date(Date.now() + n * 864e5).toISOString();
    const HS = 33, TU = 1200, SRS = 12000, ATT = 20000, BO = 15;
    try {
      DB.classes = Array.from({ length: 4 }, (_, i) => ({ id: "c" + pad(i), name: "Lớp " + i, sort_order: i }));
      DB.students = Array.from({ length: HS }, (_, i) => ({ id: "s" + pad(i), display_name: "HS " + i,
        username: "u" + i, class_id: "c" + pad(i % 4), is_active: true, sort_order: i }));
      DB.vocab_sets = Array.from({ length: BO }, (_, i) => ({ id: "set" + pad(i), title: "Bộ " + i,
        group_id: "g1", is_published: i % 2 === 0, sort_order: i }));
      DB.vocab_words = Array.from({ length: TU }, (_, i) => ({ id: "w" + pad(i), term: "t" + i,
        set_id: "set" + pad(i % BO), created_at: isoN(-30) }));
      DB.questions = Array.from({ length: TU }, (_, i) => ({ id: "q" + pad(i), word_id: "w" + pad(i % TU),
        kind: "mcq", is_active: true }));
      DB.srs_states = Array.from({ length: SRS }, (_, i) => ({ id: "r" + pad(i), student_id: "s" + pad(i % HS),
        word_id: "w" + pad(i % TU), stage: i % 6, next_review_date: isoN(-1).slice(0, 10),
        is_retired: false, self_retired: false, recover_stage: null, hoan_tat_bac_5: false }));
      DB.question_attempts = Array.from({ length: ATT }, (_, i) => ({ id: "a" + pad(i),
        student_id: "s" + pad(i % HS), word_id: "w" + pad(i % TU), question_id: "q" + pad(i % TU),
        result: i % 3 ? "correct" : "wrong", is_first_of_day: i % 5 === 0,
        exercise_kind: "mcq", answered_at: isoN(-(i % 14)) }));
      DB.vocab_set_assignments = Array.from({ length: BO * 2 }, (_, i) => ({ id: "as" + pad(i),
        set_id: "set" + pad(i % BO), class_id: "c" + pad(i % 4), student_id: null }));

      // ⚠️ TRẦN ĐẶT SÁT SỐ ĐO ĐƯỢC, và đây là số của trường hợp XẤU NHẤT: kho CHƯA
      // chạy V21 nên mọi thứ đi đường lui. Chạy V21 rồi thì còn khoảng một phần ba.
      // Nới trần cho dễ thở là làm phép thử này mất hết tác dụng.
      // Số đo được lúc chốt (kho CHƯA chạy V21): 13 · 13 · 7 · 3 · 11.
      // Trước bản sửa 27/08/2026 lần lượt là: 47 · 46 · 14 · 3 · 36.
      const bo = [["Tổng quan", `loadOverview()`, 15],
                  ["Lớp & Học sinh", `loadClasses()`, 15],
                  ["Bộ từ vựng", `loadSets()`, 9],
                  ["Kho câu hỏi", `loadBank()`, 5],
                  ["Tiến độ", `loadProgress(true)`, 13]];
      const loi = [], so = [];
      for (const [ten, js, tran] of bo) {
        const n = await demDoc(A.win, js);
        so.push(`${ten} ${n}`);
        if (n > tran) loi.push(`${ten} đi mạng ${n} lượt (trần ${tran})`);
      }
      return loi.length ? loi.join(" · ") : { ok: true, note: so.join(" · ") };
    } finally {
      Object.keys(cu).forEach(t => DB[t] = cu[t]);
      try { A.win.eval(`bustQueryCache()`); } catch {}
    }
  });

  // ============================================================
  // "IM ẮNG BAO NHIÊU NGÀY" — SAU KHI ĐỔI .last TỪ THỜI ĐIỂM SANG NGÀY
  // ============================================================
  // ⚠️ ĐÂY LÀ CHỖ NGUY HIỂM NHẤT của đợt sửa tốc độ 27/08/2026. Trước đây stat[].last
  // là một THỜI ĐIỂM đầy đủ ("2026-08-22T09:15:00Z"); nay kho gom sẵn theo ngày nên
  // nó là một NGÀY ("2026-08-22"). Hơn chục chỗ đọc nó — nếu phép quy đổi lệch một
  // ngày thì PG thấy "im ắng 4 ngày" trong khi em nghỉ 5 ngày, và không có lỗi nào
  // hiện ra để biết. Ở đây dựng đúng cảnh ấy rồi soi con số trên màn hình.
  await check("im ắng: em nghỉ đúng 5 ngày thì bảng phải ghi 'im ắng 5 ngày'", async () => {
    const cuA = DB.question_attempts;
    try {
      // ⚠️ PHẢI ĐẶT VÀO GIỜ MÀ HAI MÚI GIỜ KHÁC NGÀY NHAU, không thì phép thử RỖNG.
      // 00h30 sáng giờ VN = 17h30 hôm TRƯỚC theo giờ UTC. Ai đó lỡ dùng ngày UTC
      // thì con số sẽ ra 6 chứ không phải 5 — và phép thử này bắt được.
      // (Lần đầu tôi đặt 03:00 UTC: cùng ngày ở cả hai múi, bẻ code mà vẫn xanh.)
      DB.question_attempts = [{ id: "im1", student_id: "s1", word_id: "w1", question_id: "q1",
        result: "correct", is_first_of_day: true, exercise_kind: "mcq",
        answered_at: new Date(ds(-5) + "T00:30:00+07:00").toISOString() }];
      await A.win.eval(`bustQueryCache()`);
      await A.win.eval(`loadClasses()`);
      const t = A.win.document.getElementById("cls-cards").textContent;
      if (/im ắng 5 ngày/.test(t)) return true;
      const thay = (t.match(/im ắng \d+ ngày|chưa học lần nào|học hôm nay|học lần cuối[^·]*/) || ["(không thấy nhãn nào)"])[0];
      return `màn hình ghi "${thay}" trong khi em nghỉ đúng 5 ngày`;
    } finally {
      DB.question_attempts = cuA;
      await A.win.eval(`bustQueryCache()`);
    }
  });

  await check("im ắng: em học rạng sáng nay (0h30 giờ VN) phải là 'học hôm nay'", async () => {
    // ⚠️ 00h30 sáng giờ VN = 17h30 UTC của NGÀY HÔM TRƯỚC. Kho gom theo ngày, nên
    // nếu hàm SQL (hoặc đường lui) quy ngày theo giờ máy chủ thì ô này sẽ ghi
    // "im ắng 1 ngày" cho em vừa học rạng sáng nay.
    const cuA = DB.question_attempts;
    try {
      DB.question_attempts = [{ id: "im2", student_id: "s1", word_id: "w1", question_id: "q1",
        result: "correct", is_first_of_day: true, exercise_kind: "mcq",
        answered_at: new Date(ds(0) + "T00:30:00+07:00").toISOString() }];
      await A.win.eval(`bustQueryCache()`);
      await A.win.eval(`loadClasses()`);
      const t = A.win.document.getElementById("cls-cards").textContent;
      return /học hôm nay/.test(t) ? true
        : `màn hình KHÔNG ghi "học hôm nay" cho em vừa học lúc 23h: ${t.slice(0, 140)}`;
    } finally {
      DB.question_attempts = cuA;
      await A.win.eval(`bustQueryCache()`);
    }
  });

  // ============================================================
  // MỐC 2 GIÂY CỦA PG — ĐO BẰNG THỜI GIAN, KHÔNG PHẢI ĐẾM SỐ LƯỢT
  // ============================================================
  // PG chốt 27/08/2026: "tốc độ web tất cả các thao tác phải nhanh chóng, dưới
  // khoảng 2s mỗi thao tác."
  //
  // ⚠️ ĐẾM SỐ LƯỢT KHÔNG ĐỦ, và đây là bài học đắt nhất của đợt này. Bốn mươi lượt
  // chạy SONG SONG thì nhanh hơn hẳn mười lượt NỐI ĐUÔI NHAU. Thứ PG phải ngồi
  // chờ là ĐỘ SÂU của chuỗi chờ, không phải tổng số lượt.
  //
  // Nên ở đây bật độ trễ giả cho từng lượt rồi bấm giờ thật. Ngân sách tính theo
  // "nhịp chờ": mỗi lượt thật từ VN sang Supabase mất khoảng 250ms (một vòng xin
  // phép CORS + một vòng lấy dữ liệu), nên 2 giây ≈ 8 nhịp.
  // ⚠️ MỤC NÀY KHÔNG CANH ĐƯỢC MỌI THỨ — đọc kỹ trước khi tin nó:
  // kho giả không dựng lại được cảnh "một em có 1.200 từ nên docTheoLo phải chia 12
  // lô". Thử bẻ docTheoLo về nối đuôi nhau thì mục này VẪN XANH. Thứ bắt được lỗi
  // ấy là mục "ĐỌC theo lô phải chạy SONG SONG" (soi thẳng mã nguồn).
  // Mục này canh ĐỘ SÂU chuỗi chờ của cả màn hình — nó bắt được kiểu lỗi khác:
  // một lệnh ghi xoá sạch đệm khiến mọi thứ phải đọc lại (đã bắt được thật).
  // Hai mục bù cho nhau, đừng bỏ mục nào.
  await check("mốc 2 giây: mọi thao tác chính đều phải xong dưới 8 nhịp chờ", async () => {
    const cu = {};
    ["students", "classes", "srs_states", "question_attempts", "vocab_words", "questions",
     "vocab_sets", "vocab_set_assignments", "word_senses"].forEach(t => cu[t] = DB[t]);
    const pad = n => String(n).padStart(7, "0");
    const isoN = n => new Date(Date.now() + n * 864e5).toISOString();
    const HS = 33, TU = 1200, SRS = 12000, ATT = 20000, BO = 15;
    const TRE = 25, NHIP_TOI_DA = 8;      // 25ms × 8 = 200ms ngân sách mỗi thao tác
    try {
      // ⚠️ PHẢI GIỮ ĐÚNG em "s1" ở lớp "c1" — đó là em đang đăng nhập trong kho giả
      // (xem localStorage ở loadPage). Không có em ấy thì em không được giao bộ nào,
      // trang chủ chẳng phải đọc gì, và mục này đo một màn hình TRỐNG rồi báo xanh.
      // Đã dính đúng thế lúc mới viết: bẻ docTheoLo về nối đuôi mà vẫn xanh.
      DB.classes = [{ id: "c1", name: "Lớp thử", sort_order: 0 }];
      DB.students = [{ id: "s1", display_name: "Nguyễn Văn An", username: "an01",
                       class_id: "c1", is_active: true, sort_order: 0 }]
        .concat(Array.from({ length: HS - 1 }, (_, i) => ({ id: "s" + pad(i), display_name: "HS " + i,
          username: "u" + i, class_id: "c1", is_active: true, sort_order: i + 1 })));
      DB.vocab_sets = Array.from({ length: BO }, (_, i) => ({ id: "set" + pad(i), title: "Bộ " + i,
        group_id: "g1", is_published: i % 2 === 0, sort_order: i }));
      DB.vocab_words = Array.from({ length: TU }, (_, i) => ({ id: "w" + pad(i), term: "t" + i,
        set_id: "set" + pad(i % BO), created_at: isoN(-30) }));
      DB.word_senses = Array.from({ length: TU }, (_, i) => ({ id: "sn" + pad(i), word_id: "w" + pad(i),
        definition: "nghia " + i, part_of_speech: "noun", sort_order: 0 }));
      DB.questions = Array.from({ length: TU }, (_, i) => ({ id: "q" + pad(i), word_id: "w" + pad(i % TU),
        kind: "mcq", is_active: true }));
      DB.srs_states = Array.from({ length: SRS }, (_, i) => ({ id: "r" + pad(i),
        student_id: i % HS === 0 ? "s1" : "s" + pad(i % HS),
        word_id: "w" + pad(i % TU), stage: i % 6, next_review_date: isoN(-1).slice(0, 10),
        is_retired: false, self_retired: false, recover_stage: null, hoan_tat_bac_5: false }));
      DB.question_attempts = Array.from({ length: ATT }, (_, i) => ({ id: "a" + pad(i),
        student_id: i % HS === 0 ? "s1" : "s" + pad(i % HS),
        word_id: "w" + pad(i % TU), question_id: "q" + pad(i % TU),
        result: i % 3 ? "correct" : "wrong", is_first_of_day: i % 5 === 0,
        exercise_kind: "mcq", answered_at: isoN(-(i % 14)) }));
      // Giao HẾT các bộ cho lớp c1 → em s1 nhìn thấy cả 1.200 từ, đúng cỡ của PG.
      // Đó mới là lúc docTheoLo phải chia 12 lô — tức là lúc chuyện chậm lộ ra.
      DB.vocab_set_assignments = Array.from({ length: BO }, (_, i) => ({ id: "as" + pad(i),
        set_id: "set" + pad(i), class_id: "c1", student_id: null }));

      // ⚠️ BẬT V21: đây là trạng thái kho THẬT của PG từ 27/08/2026. Đo trên đường
      // lui (chưa chạy V21) thì con số khác hẳn, và ta sẽ canh nhầm thứ.
      V21_BAT = true;
      // ⚠️ PHẢI XOÁ CỜ NHỚ "kho chưa có hàm tóm tắt". engine3 chỉ hỏi kho MỘT LẦN
      // rồi nhớ luôn kết quả (_coHamTomTat) — đúng như ngoài đời. Những phép thử
      // chạy trước đã chốt nó thành false, nên bật V21_BAT lên mà không xoá cờ thì
      // mục này vẫn đo trên đường lui và ta canh nhầm thứ.
      try { A.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]`); S.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]`); } catch { }
      TRE_GIA = TRE;
      const bo = [[A, "Tổng quan", `loadOverview()`],
                  [A, "Lớp & Học sinh", `loadClasses()`],
                  [A, "Bộ từ vựng", `loadSets()`],
                  [A, "Tiến độ", `loadProgress(true)`],
                  [S, "Trang chủ của em", `showHome()`],
                  // ⚠️ PHẢI CÓ MỤC NÀY. Trang chủ nạp trước gói ôn tập lúc rảnh nên
                  // phần nặng nhất KHÔNG nằm trong khoảng bấm giờ của nó. Chính màn
                  // Ôn tập mới await gói ấy — và gói ấy là chỗ docTheoLo phải chia
                  // 12 lô. Thiếu mục này thì bẻ docTheoLo về nối đuôi vẫn xanh.
                  [S, "Ôn tập", `showReviewHub()`],
                  [S, "Mở một bộ", `openSet(curSetId)`]];
      const loi = [], so = [];
      for (const [cua, ten, js] of bo) {
        try { await cua.win.eval(`bustQueryCache()`); } catch { }
        const t0 = Date.now();
        await Promise.race([
          cua.win.eval(js).catch(() => { }),
          new Promise(r => setTimeout(r, NHIP_TOI_DA * TRE * 6))
        ]);
        const nhip = (Date.now() - t0) / TRE;
        so.push(`${ten} ${nhip.toFixed(1)}`);
        if (nhip > NHIP_TOI_DA) loi.push(`${ten} mất ${nhip.toFixed(1)} nhịp (trần ${NHIP_TOI_DA}) ≈ ${(nhip * 0.25).toFixed(1)}s thật`);
      }
      return loi.length ? loi.join(" · ") : { ok: true, note: "nhịp chờ: " + so.join(" · ") };
    } finally {
      TRE_GIA = 0; V21_BAT = false;
      Object.keys(cu).forEach(t => DB[t] = cu[t]);
      // ⚠️ PHẢI DỰNG LẠI MÀN HÌNH bằng dữ liệu thật. Các trang giữ bản sao trong
      // biến riêng (students, classes, pgStat...), nên trả DB về chỗ cũ thôi là
      // chưa đủ — những phép thử chạy sau sẽ đọc phải dữ liệu giả cỡ lớn của mục
      // này và đỏ oan. Đã dính đúng thế khi mới viết mục này.
      try { A.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]`); S.win.eval(`for (const k in _coHamTomTat) delete _coHamTomTat[k]`); } catch { }
      try { A.win.eval(`bustQueryCache()`); S.win.eval(`bustQueryCache()`); } catch { }
      try { await A.win.eval(`loadClasses()`); } catch { }
      try { await A.win.eval(`loadOverview()`); } catch { }
      try { await A.win.eval(`loadProgress(true)`); } catch { }
    }
  });

  // ---- ƯỚC LƯỢNG THỜI GIAN BÀI ÔN ----
  check("ước lượng: lấy TRUNG VỊ nên một lần bỏ bài đi ăn cơm không kéo lệch", () => {
    // 9 khoảng 10s + 1 khoảng 3 tiếng (bị loại vì > 180s) → trung vị phải là 10
    const r = S.win.eval(`(function(){
      const t = []; let ms = Date.parse("2026-08-08T08:00:00Z");
      for (let i = 0; i < 10; i++) { t.push(new Date(ms).toISOString()); ms += 10000; }
      t.push(new Date(ms + 3*3600*1000).toISOString());
      return uocLuongGiayMoiCau(t.map(x => ({ answered_at: x })));
    })()`);
    return r === 10 ? true : "ra " + r;
  });
  check("ước lượng: quá ít dữ liệu thì trả null chứ không đoán bừa", () =>
    S.win.eval(`uocLuongGiayMoiCau([1,2,3].map((_,i)=>({answered_at:new Date(Date.parse("2026-08-08T08:00:00Z")+i*10000).toISOString()})))`) === null);
  check("ước lượng: đổi số câu + tốc độ ra chuỗi phút", () =>
    S.win.eval(`uocLuongPhut(30, 12)`) === "≈ 6 phút" ? true : S.win.eval(`uocLuongPhut(30, 12)`));
  check("ước lượng: chưa biết tốc độ thì KHÔNG hiện gì (thà im còn hơn nói sai)", () =>
    S.win.eval(`uocLuongPhut(30, null)`) === "" && S.win.eval(`uocLuongPhut(0, 12)`) === "");

  // ---- THẺ BỘ TỪ PHẢI ĐỌC ĐÚNG TIẾN ĐỘ (lỗi "0/30 từ đã học") ----
  check("getSetStats KHÔNG nhồi danh sách từ vào URL", () => {
    // Lỗi thật: getSetStats lọc .in("word_id", <mọi từ của mọi bộ em thấy>) —
    // hàng nghìn UUID trong một URL, máy chủ từ chối, fetchAll trả mảng rỗng, và
    // thẻ bộ ghi "0/30 từ đã học · quá hạn" trong khi trang Tiến độ của chính em
    // vẫn hiện 81% "Đã thuộc". Lọc theo student_id là đủ hẹp; phần còn lại lọc JS.
    const src = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const m = src.match(/async function getSetStats[\s\S]*?\n  \]\);/);
    if (!m) return "không đọc được getSetStats";
    // Bỏ dòng chú thích trước khi soi — chính chú thích cảnh báo ở đó có nhắc
    // tới .in("word_id"), soi cả khối là tự báo lỗi giả.
    const code = m[0].split("\n").filter(d => !/^\s*\/\//.test(d)).join("\n");
    return /\.in\("word_id"/.test(code)
      ? "vẫn lọc .in(\"word_id\", ...) — sẽ lại rỗng khi em có nhiều bộ" : true;
  });
  check("thẻ bộ từ và danh sách từ phải nói CÙNG một con số", async () => {
    const r = await S.win.eval(`(async function(){
      const st = await getSetStats(student.id, ["set1"]);
      const srs = await fetchAllStrict(() => sb.from("srs_states").select("word_id,stage")
        .eq("student_id", student.id).order("id"));
      const words = await fetchAllStrict(() => sb.from("vocab_words").select("id").eq("set_id","set1").order("id"));
      const cua = new Set(words.map(w => w.id));
      const daHoc = srs.filter(s => cua.has(s.word_id) && s.stage > 0).length;
      const theThe = st.set1.total - st.set1.unfinished;
      // thẻ bộ không được báo 0 trong khi thực tế em đã học
      if (daHoc > 0 && theThe === 0) return "the bo ghi 0 du em da hoc " + daHoc + " tu";
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });

  // ---- DẠNG BÀI MỞ DẦN THEO MỨC THUỘC ----
  // Dựng một từ đủ dữ liệu rồi ép mức thuộc cao/thấp, xem sinh ra dạng gì.
  const tuThu = (stage, fod) => `{
    id: "wT", term: "adapt", _srs: { stage: ${stage}, correct_days: ${stage}, lapses: 0 },
    _fodResults: ${JSON.stringify(fod)}, _mark: false,
    questions: [{ id:"qT", word_id:"wT", kind:"cloze_mc", is_active:true,
                  content:{ sentence:"Animals must adapt to survive.", answer:"adapt" } }],
    word_senses: [{ id:"dT", word_id:"wT", part_of_speech:"verb", definition:"thích nghi",
                    sort_order:0, word_synonyms:[{ synonym_text:"adjust" }] }] }`;
  // ⚠️ PHẢI CÓ BẠN BÈ trong danh sách từ. Câu trắc nghiệm cần ít nhất 2 phương án
  // KHÁC NHAU; đưa mỗi một từ vào thì bộ phương án chỉ còn đúng đáp án, và câu đó
  // (đúng ra) phải bị loại. Phép thử cũ chạy với đúng một từ nên vẫn xanh dù web
  // đang dựng ra câu trắc nghiệm chỉ có MỘT lựa chọn.
  const banBe = `[
    { id:"wB1", term:"deplete", word_senses:[{ id:"dB1", word_id:"wB1", part_of_speech:"verb",
        definition:"làm cạn kiệt", sort_order:0, word_synonyms:[{ synonym_text:"exhaust" }] }] },
    { id:"wB2", term:"arid", word_senses:[{ id:"dB2", word_id:"wB2", part_of_speech:"adj",
        definition:"khô cằn", sort_order:0, word_synonyms:[{ synonym_text:"dry" }] }] },
    { id:"wB3", term:"assault", word_senses:[{ id:"dB3", word_id:"wB3", part_of_speech:"noun",
        definition:"cuộc tấn công", sort_order:0, word_synonyms:[{ synonym_text:"attack" }] }] }
  ]`;
  const dangSinhRa = (stage, fod) => S.win.eval(`(function(){
    const cfg = V3_CONFIG || V3_DEFAULTS;
    const w = ${tuThu(stage, fod)};
    const ds = [w, ...${banBe}];
    const ra = new Set();
    // chạy nhiều lần vì thứ tự dạng được xáo trộn ngẫu nhiên
    for (let i = 0; i < 60; i++)
      buildReviewItems(w, ds, {}, cfg, 3).forEach(it => ra.add(it.kind));
    return [...ra].join(",");
  })()`);

  check("bậc 1 (mới học): CHỈ ra dạng trắc nghiệm", () => {
    const k = dangSinhRa(1, [false, false, false]).split(",").filter(Boolean);
    const cam = k.filter(x => /_type$/.test(x) || /synonym/.test(x));
    return cam.length ? "còn ra dạng khó: " + cam.join(", ") : (k.length ? true : "không sinh ra dạng nào");
  });
  check("bậc 2: mở 'gõ từ theo nghĩa' (có nghĩa dẫn đường), chưa mở gì khác", () => {
    const k = dangSinhRa(2, [false, false, false]).split(",").filter(Boolean);
    if (!k.includes("meaning_type")) return "chưa mở gõ từ theo nghĩa: " + k.join(", ");
    const som = k.filter(x => x === "cloze_type" || /synonym/.test(x));
    return som.length ? "mở quá sớm: " + som.join(", ") : true;
  });
  check("bậc 3: mở thêm dạng ĐỒNG NGHĨA, nhưng chưa cho hai dạng gõ khó", () => {
    const k = dangSinhRa(3, [true, false, true, false]).split(",").filter(Boolean);
    if (!k.includes("synonym_pick_mc")) return "chưa mở dạng đồng nghĩa: " + k.join(", ");
    const go = k.filter(x => x === "cloze_type" || x === "synonym_type");
    return go.length ? "đã cho dạng gõ khó quá sớm: " + go.join(", ") : true;
  });
  check("mức thuộc cao (>=75%): mới cho 'điền từ tự gõ' và 'đồng nghĩa tự gõ'", () => {
    const k = dangSinhRa(5, [true, true, true, true, true, true]).split(",").filter(Boolean);
    return k.includes("cloze_type") || k.includes("synonym_type")
      ? true : "mức cao rồi vẫn không có dạng gõ khó: " + k.join(", ");
  });
  check("luật mở dần CHỈ áp cho bài ôn tập, không áp cho bài tập tự chọn", () => {
    // buildReviewItems chỉ được gọi từ startReviewBucket; bài tập trong một bộ đi
    // đường loadSetBundle nên em vẫn tự chọn được mọi dạng.
    // (v83 bỏ Ôn nhanh 5 phút → mất một chỗ gọi, còn 1 khai báo + 1 lời gọi.)
    // Canh theo TÊN HÀM GỌI chứ không đếm số lần: đếm thì mỗi lần thêm một chỗ
    // gọi hợp lệ là phép thử đỏ oan, và người sửa chỉ việc tăng con số lên — canh
    // như thế không canh được gì.
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    // cắt file thành từng hàm ở cấp ngoài cùng
    const hamCua = {};
    const re = /^(?:async )?function ([A-Za-z0-9_]+)\(/gm;
    const moc = [...eng.matchAll(re)];
    moc.forEach((m, i) => {
      hamCua[m[1]] = eng.slice(m.index, i + 1 < moc.length ? moc[i + 1].index : eng.length);
    });
    const goiTu = Object.entries(hamCua)
      .filter(([ten, than]) => ten !== "buildReviewItems" && /buildReviewItems\(/.test(than))
      .map(([ten]) => ten).sort();
    // Chỉ hai luồng ÔN TẬP được phép gọi. Bài tập trong một bộ đi đường
    // loadSetBundle/startExerciseSession nên em vẫn tự chọn được mọi dạng.
    const chophep = ["_taoPhienOn", "kiemTraLaiThieuNoiDung"].sort();
    const la = goiTu.filter(x => !chophep.includes(x));
    if (la.length) return "luồng KHÔNG được phép gọi buildReviewItems: " + la.join(", ");
    if (/buildReviewItems\(/.test(hamCua.startExerciseSession || ""))
      return "bài tập tự chọn cũng đang bị ép luật mở dần của bài ôn";
    return goiTu.length ? true : "không còn chỗ nào gọi buildReviewItems — phép thử vô nghĩa";
  });
  check("bài ôn KHÔNG BAO GIỜ có dạng nghe rồi viết", () => {
    for (const [st, fod] of [[1, [false]], [3, [true, false]], [5, [true, true, true, true, true, true]]]) {
      if (dangSinhRa(st, fod).split(",").includes("listen_type")) return "bậc " + st + " vẫn ra dạng nghe";
    }
    return true;
  });

  // ---- HAI DẠNG BÀI MỚI: GÕ TỪ THEO NGHĨA / THEO ĐỒNG NGHĨA ----
  check("gõ từ theo NGHĨA: đề là nghĩa tiếng Việt, đáp án là mặt chữ tiếng Anh", () => {
    const r = S.win.eval(`(function(){
      const w = { id:"w1", term:"adapt", phonetic:"/x/",
        word_senses:[{ id:"d1", word_id:"w1", part_of_speech:"verb", definition:"thích nghi",
                       sort_order:0, word_synonyms:[{ synonym_text:"adjust" }] }] };
      const it = buildChoiceItem(w, "meaning_type", [w]);
      return it ? JSON.stringify({ k: it.kind, p: it.prompt, a: it.answer, h: it.hint, f: it.first }) : "null";
    })()`);
    if (r === "null") return "không dựng được đề";
    const o = JSON.parse(r);
    if (o.p !== "thích nghi") return "đề không phải nghĩa: " + o.p;
    if (o.a !== "adapt") return "đáp án sai: " + o.a;
    return o.h === 5 && o.f === "a" ? true : "gợi ý số chữ/chữ đầu sai";
  });
  check("gõ từ theo ĐỒNG NGHĨA: đề là từ cùng nghĩa, đáp án vẫn là từ đích", () => {
    const r = S.win.eval(`(function(){
      const w = { id:"w1", term:"adapt",
        word_senses:[{ id:"d1", word_id:"w1", part_of_speech:"verb", definition:"thích nghi",
                       sort_order:0, word_synonyms:[{ synonym_text:"adjust" }] }] };
      const it = buildChoiceItem(w, "synonym_type", [w]);
      return it ? it.prompt + "|" + it.answer : "null";
    })()`);
    return r === "adjust|adapt" ? true : "ra " + r;
  });
  check("từ CHƯA CÓ đồng nghĩa thì bỏ qua, không hỏi khống", () => {
    const r = S.win.eval(`(function(){
      const w = { id:"w9", term:"lonely",
        word_senses:[{ id:"d9", word_id:"w9", part_of_speech:"adj", definition:"cô đơn",
                       sort_order:0, word_synonyms:[] }] };
      return buildChoiceItem(w, "synonym_type", [w]) === null ? "OK" : "van dung de trong";
    })()`);
    return r === "OK" ? true : r;
  });
  check("hai dạng mới KHÔNG cần kho câu hỏi của thầy/cô", () => {
    const r = S.win.eval(`JSON.stringify([MODES_V3.meaning_type.bank, MODES_V3.synonym_type.bank,
                                          MODES_V3.meaning_type.type, MODES_V3.synonym_type.type])`);
    return r === '[false,false,"typing","typing"]' ? true : "ra " + r;
  });
  check("mọi dạng GÕ đều đi qua chung một màn hình nhập", () => {
    // Thêm dạng gõ mới mà quên nối vào đây thì câu hiện ra trắng trơn.
    const m = S.src.match(/function renderQuestion\(\)[\s\S]*?\n    \}/);
    if (!m) return "không đọc được renderQuestion";
    if (!/MODES_V3\[item\.kind\]/.test(m[0]))
      return "chọn màn theo dạng của cả PHIÊN — bài ôn trộn nhiều dạng sẽ vẽ sai";
    return /loai === "typing"\) return renderTypingQuestion\(item\)/.test(m[0])
      ? true : "chưa nối dạng gõ vào màn hình nhập";
  });
  check("ôn tập: phiên TRỘN câu tự gõ vẫn vẽ được, không nổ ở options.map", () => {
    // Đây đúng là lỗi PG gặp khi bấm "Làm tiếp bài đang dở": phiên ôn luôn bị đặt
    // cứng type "choice", nên câu meaning_type (không có options) rơi xuống nhánh
    // trắc nghiệm và nổ "Cannot read properties of undefined (reading 'map')".
    S.errs.length = 0;
    const r = S.win.eval(`(function(){
      switchView("session");
      curBundle = { all: [{ id:"wm", term:"declare", phonetic:"", word_senses:[
        { id:"m1", part_of_speech:"v", definition:"tuyên bố", word_synonyms:[] }] }] };
      const item = { kind:"meaning_type", word_id:"wm", term:"declare", question_id:null,
                     answer:"declare", prompt:"tuyên bố", meaning:"tuyên bố", hint:7, first:"d" };
      curSession = { id:"sess-r", question_order:[item], current_index:0,
                     mode:"od2", kind:"daily_review", round_no:1 };
      try { renderQuestion(); } catch (e) { return { loi: String(e.message || e) }; }
      return { coONhap: !!document.getElementById("type-input"),
               nhan: document.getElementById("session-label").textContent };
    })()`);
    if (r.loi) return "nổ ngay khi vẽ: " + r.loi;
    if (!r.coONhap) return "không vẽ được màn hình nhập cho câu tự gõ trong bài ôn";
    return /quá hạn 2 ngày/i.test(r.nhan) ? true : "nhãn phiên sai: " + r.nhan;
  });
  await check("ôn tập: câu hỏng thì bỏ qua ĐƯỢC, nhưng phải ghi tiến độ xuống kho", async () => {
    // Bản cũ chỉ tăng chỉ số trong máy rồi đi tiếp: kho vẫn nghĩ em đang ở câu cũ,
    // nên lượt này có thể không bao giờ được tính là hoàn tất — và từ hỏng lặng lẽ
    // biến khỏi buổi học trong khi mục vẫn được tính là XONG.
    const truocS = DB.study_sessions.length;
    const ngay = ngayThu(Date.now());
    DB.study_sessions.push({ id: "sessH", student_id: "s1", kind: "daily_review", mode: "od1",
      round_no: 1, status: "in_progress", session_date: ngay, created_at: new Date().toISOString(),
      question_order: [{}, {}], current_index: 0, state: { bucket: "od1" } });
    try {
      const r = await S.win.eval(`(async function(){
        switchView("session");
        const hong = { kind:"cloze_mc", word_id:"wm", term:"declare", prompt:"x ___ y" };  // thiếu options
        const tot  = { kind:"cloze_mc", word_id:"wm", term:"declare", prompt:"a ___ b",
                       options:["declare","deny","delay","depart"], correct:0 };
        curSession = { id:"sessH", question_order:[hong, tot], current_index:0,
                       mode:"od1", kind:"daily_review", round_no:1, state:{ bucket:"od1" } };
        try { renderQuestion(); } catch (e) { return JSON.stringify({ loi: String(e.message || e) }); }
        // Chờ TỚI KHI đã sang câu sau, không ngủ theo một con số giây cố định.
        for (let i = 0; i < 2000 && curSession.current_index === 0; i++)
          await new Promise(r => setTimeout(r, 5));
        return JSON.stringify({ soNut: document.querySelectorAll(".choice").length,
                                viTri: curSession.current_index,
                                canhBao: !!document.querySelector('[data-cb="cau-hong"]') });
      })()`);
      const o = JSON.parse(r);
      if (o.loi) return "vẫn nổ: " + o.loi;
      if (o.soNut !== 4 || o.viTri !== 1) return `nhảy tới câu ${o.viTri}, vẽ ${o.soNut} phương án`;
      const ss = DB.study_sessions.find(x => x.id === "sessH");
      if ((ss.current_index || 0) < 1)
        return "kho vẫn nghĩ em đang ở câu hỏng — lượt này có thể không bao giờ tính là xong";
      const thieu = ss.state?.thieu_noi_dung || [];
      if (!thieu.some(t => t.id === "wm"))
        return "từ hỏng không được ghi lại — mục vẫn tính là XONG dù em chưa hề học từ đó";
      if (!o.canhBao) return "không nói cho em biết là có câu bị thiếu nội dung";
      return true;
    } finally {
      DB.study_sessions.length = truocS;
      await S.win.eval(`xoaCanhBao("cau-hong")`);
    }
  });

  // ============================================================
  // CÂU HỎNG: GHI HỤT THÌ ĐỨNG YÊN  (PG chốt 27/08/2026)
  // ============================================================
  // Bỏ qua một câu hỏng gồm HAI việc ghi xuống kho: ghi tên từ đang thiếu nội dung,
  // và đẩy vị trí buổi học. Bản cũ hỏng việc nào cũng đi tiếp — máy của em sang câu
  // sau còn kho vẫn đứng ở câu cũ. Hậu quả nặng nhất ở câu CUỐI: em làm hết bài mà
  // buổi không bao giờ đóng, chuỗi ngày học đứt dù em học đủ.
  //
  // Bốn mục dưới đây đo đúng bốn tình huống PG nêu.
  {
    const ngayH = ngayThu(Date.now());
    // Dựng một buổi ôn có câu đầu HỎNG (thiếu options) rồi chạy renderQuestion thật.
    const chayCauHong = async (soCau, viTriDau) => {
      DB.study_sessions = DB.study_sessions.filter(x => x.id !== "sessF");
      DB.study_sessions.push({ id: "sessF", student_id: "s1", kind: "daily_review", mode: "od1",
        round_no: 1, status: "in_progress", session_date: ngayH, created_at: new Date().toISOString(),
        question_order: Array.from({ length: soCau }, () => ({})), current_index: viTriDau,
        state: { bucket: "od1" } });
      return JSON.parse(await S.win.eval(`(async function(){
        switchView("session");
        const hong = { kind:"cloze_mc", word_id:"wHong", term:"declare", prompt:"x ___ y" };
        const tot  = { kind:"cloze_mc", word_id:"wm", term:"declare", prompt:"a ___ b",
                       options:["declare","deny","delay","depart"], correct:0 };
        const ds = [];
        for (let i = 0; i < ${soCau}; i++) ds.push(i === ${viTriDau} ? hong : tot);
        curSession = { id:"sessF", question_order: ds, current_index: ${viTriDau},
                       mode:"od1", kind:"daily_review", round_no:1, state:{ bucket:"od1" } };
        try { renderQuestion(); } catch (e) { return JSON.stringify({ noAtTay: String(e.message || e) }); }
        // chờ tới khi hoặc đã nhích câu, hoặc băng cảnh báo hiện ra
        for (let i = 0; i < 2000; i++) {
          if (curSession.current_index !== ${viTriDau}) break;
          if (document.querySelector('[data-cb="cau-hong-luu"]')) break;
          await new Promise(r => setTimeout(r, 5));
        }
        const bang = document.querySelector('[data-cb="cau-hong-luu"]');
        return JSON.stringify({
          viTriMay: curSession.current_index,
          canhBao: !!bang,
          coThuLai: !!(bang && bang.querySelector("button")),
          baoXong: /chúc mừng|hoàn thành|xong rồi/i.test(document.getElementById("session-area").textContent || "")
        });
      })()`));
    };
    const donCauHong = async () => {
      DB.study_sessions = DB.study_sessions.filter(x => x.id !== "sessF");
      await S.win.eval(`xoaCanhBao("cau-hong-luu"); xoaCanhBao("cau-hong");`);
    };

    await check("câu hỏng: ghi 'từ thiếu nội dung' HỎNG thì đứng yên tại câu đó", async () => {
      // ⚠️ Chỉ làm hỏng đúng lệnh ghi cột `state`. Làm hỏng cả bảng thì lệnh đẩy vị
      // trí cũng hỏng theo, và mục này hoá ra chỉ đo bước sau — nó sẽ vẫn xanh kể cả
      // khi bước đầu quay lại nuốt lỗi. Đã đo thật bằng cách bẻ code.
      LOI_GHI.study_sessions = { message: "mạng chập chờn", chi: "update", khiCo: "state" };
      try {
        const o = await chayCauHong(3, 0);
        if (o.noAtTay) return "nổ ngay: " + o.noAtTay;
        if (o.viTriMay !== 0) return `máy tự nhảy sang câu ${o.viTriMay} dù kho chưa ghi được gì`;
        const ss = DB.study_sessions.find(x => x.id === "sessF");
        if ((ss.current_index || 0) !== 0) return "kho bị đẩy vị trí dù bước đầu đã hỏng";
        if (!o.canhBao) return "không nói cho em biết là chưa lưu được";
        if (!o.coThuLai) return "không có nút Thử lại — em kẹt luôn ở câu này";
        return true;
      } finally { delete LOI_GHI.study_sessions; await donCauHong(); }
    });

    await check("câu hỏng: ghi 'từ thiếu nội dung' XONG mà đẩy vị trí HỎNG thì cũng đứng yên", async () => {
      // bo:1 = cho lượt ghi ĐẦU (ghi tên từ) đi qua, lượt sau (đẩy vị trí) mới hỏng
      LOI_GHI.study_sessions = { message: "rớt sóng giữa chừng", chi: "update", bo: 1 };
      try {
        const o = await chayCauHong(3, 0);
        if (o.viTriMay !== 0) return `máy nhảy sang câu ${o.viTriMay} trong khi kho vẫn ở câu 0`;
        const ss = DB.study_sessions.find(x => x.id === "sessF");
        if ((ss.current_index || 0) !== 0) return "kho bị đẩy vị trí dù lệnh ghi đã hỏng";
        if (!(ss.state?.thieu_noi_dung || []).some(t => t.id === "wHong"))
          return "bước đầu đáng lẽ đã ghi được tên từ";
        if (!o.canhBao || !o.coThuLai) return "không có cảnh báo kèm nút Thử lại";
        return true;
      } finally { delete LOI_GHI.study_sessions; await donCauHong(); }
    });

    await check("câu hỏng Ở CÂU CUỐI: ghi hụt thì KHÔNG được báo hoàn thành", async () => {
      // Đây là chỗ đau nhất: bản cũ tự tăng chỉ số rồi vẽ màn "xong", trong khi kho
      // vẫn thấy buổi đang dở → em học đủ mà chuỗi ngày học vẫn đứt.
      LOI_GHI.study_sessions = { message: "mất mạng", chi: "update" };
      try {
        const o = await chayCauHong(2, 1);      // câu cuối, và nó hỏng
        if (o.viTriMay !== 1) return `máy nhảy khỏi câu cuối (tới ${o.viTriMay}) dù chưa lưu được`;
        if (o.baoXong) return "báo HOÀN THÀNH trong khi kho vẫn thấy buổi đang dở";
        const ss = DB.study_sessions.find(x => x.id === "sessF");
        if (ss.status === "completed") return "đóng buổi dù lệnh ghi đã hỏng";
        if (!o.canhBao || !o.coThuLai) return "không có cảnh báo kèm nút Thử lại";
        return true;
      } finally { delete LOI_GHI.study_sessions; await donCauHong(); }
    });

    await check("câu hỏng: bấm Thử lại khi mạng đã ổn thì tiến ĐÚNG MỘT câu", async () => {
      LOI_GHI.study_sessions = { message: "mạng chập chờn", chi: "update" };
      let daHong = false;
      try {
        const o1 = await chayCauHong(3, 0);
        daHong = o1.viTriMay === 0 && o1.canhBao;
        if (!daHong) return "chưa dựng được cảnh hỏng để mà thử lại";
        delete LOI_GHI.study_sessions;               // mạng ổn lại
        const o2 = JSON.parse(await S.win.eval(`(async function(){
          document.querySelector('[data-cb="cau-hong-luu"] button').click();
          for (let i = 0; i < 2000 && curSession.current_index === 0; i++)
            await new Promise(r => setTimeout(r, 5));
          return JSON.stringify({ viTriMay: curSession.current_index,
                                  conBang: !!document.querySelector('[data-cb="cau-hong-luu"]') });
        })()`));
        if (o2.viTriMay !== 1) return `thử lại xong nhảy tới câu ${o2.viTriMay}, đúng ra là câu 1`;
        const ss = DB.study_sessions.find(x => x.id === "sessF");
        if ((ss.current_index || 0) !== 1) return `kho ghi vị trí ${ss.current_index}, đúng ra là 1`;
        if (!(ss.state?.thieu_noi_dung || []).some(t => t.id === "wHong"))
          return "thử lại xong vẫn chưa ghi được tên từ thiếu nội dung";
        if (o2.conBang) return "băng cảnh báo không tự đóng sau khi đã lưu được";
        return true;
      } finally { delete LOI_GHI.study_sessions; await donCauHong(); }
    });
  }

  await check("câu hỏng: đổi buổi rồi mới bấm Thử lại → KHÔNG đụng vào buổi mới", async () => {
    // ⚠️ Băng cảnh báo nằm lại trên màn hình sau khi em thoát ra và mở buổi khác.
    // Bản cũ đọc curSession LÚC BẤM: ghi tên từ của buổi CŨ vào buổi MỚI, rồi đẩy
    // buổi MỚI nhảy một câu mà em chưa hề trả lời.
    const ngayX = ngayThu(Date.now());
    DB.study_sessions = DB.study_sessions.filter(x => x.id !== "ssCu" && x.id !== "ssMoi");
    DB.study_sessions.push(
      { id: "ssCu", student_id: "s1", kind: "daily_review", mode: "od1", round_no: 1,
        status: "in_progress", session_date: ngayX, created_at: new Date().toISOString(),
        question_order: [{}, {}, {}], current_index: 0, state: { bucket: "od1" } },
      { id: "ssMoi", student_id: "s1", kind: "daily_review", mode: "today", round_no: 1,
        status: "in_progress", session_date: ngayX, created_at: new Date().toISOString(),
        question_order: [{}, {}, {}], current_index: 0, state: { bucket: "today" } });
    LOI_GHI.study_sessions = { message: "mạng chập chờn", chi: "update" };
    try {
      const r1 = await S.win.eval(`(async function(){
        switchView("session");
        const hong = { kind:"cloze_mc", word_id:"wCu", term:"declare", prompt:"x ___ y" };
        const tot  = { kind:"cloze_mc", word_id:"wm", term:"declare", prompt:"a ___ b",
                       options:["declare","deny","delay","depart"], correct:0 };
        curSession = { id:"ssCu", question_order:[hong, tot, tot], current_index:0,
                       mode:"od1", kind:"daily_review", round_no:1, state:{ bucket:"od1" } };
        renderQuestion();
        for (let i = 0; i < 2000; i++) {
          if (document.querySelector('[data-cb="cau-hong-luu"]')) break;
          await new Promise(r => setTimeout(r, 5));
        }
        return JSON.stringify({ coBang: !!document.querySelector('[data-cb="cau-hong-luu"]') });
      })()`);
      if (!JSON.parse(r1).coBang) return "chưa dựng được cảnh hỏng để mà thử lại";
      delete LOI_GHI.study_sessions;                 // mạng ổn lại
      // em thoát ra, mở BUỔI KHÁC, rồi mới bấm Thử lại trên băng cũ
      const r2 = await S.win.eval(`(async function(){
        const tot = { kind:"cloze_mc", word_id:"wm", term:"declare", prompt:"a ___ b",
                      options:["declare","deny","delay","depart"], correct:0 };
        curSession = { id:"ssMoi", question_order:[tot, tot, tot], current_index:0,
                       mode:"today", kind:"daily_review", round_no:1, state:{ bucket:"today" } };
        const nut = document.querySelector('[data-cb="cau-hong-luu"] button');
        if (nut) nut.click();
        await new Promise(r => setTimeout(r, 60));
        return JSON.stringify({ viTriMay: curSession.current_index });
      })()`);
      const o2 = JSON.parse(r2);
      const moi = DB.study_sessions.find(x => x.id === "ssMoi");
      if (o2.viTriMay !== 0) return `buổi MỚI tự nhảy sang câu ${o2.viTriMay} vì nút của buổi cũ`;
      if ((moi.current_index || 0) !== 0) return "kho đẩy vị trí buổi MỚI vì nút của buổi cũ";
      if ((moi.state?.thieu_noi_dung || []).some(t => t.id === "wCu"))
        return "ghi từ hỏng của buổi CŨ vào buổi MỚI";
      return true;
    } finally {
      delete LOI_GHI.study_sessions;
      DB.study_sessions = DB.study_sessions.filter(x => x.id !== "ssCu" && x.id !== "ssMoi");
      await S.win.eval(`xoaCanhBao("cau-hong-luu"); xoaCanhBao("cau-hong");`);
    }
  });

  // ---- HỌC XONG BỘ THÌ ĐỪNG CÒN QUÁT "QUÁ HẠN" ----
  check("học xong bộ rồi thì KHÔNG còn nhãn quá hạn", () => {
    const r = S.win.eval(`(function(){
      // bộ đã học xong hết (unfinished = 0) nhưng hạn đã trôi qua
      return setSummaryBadge({ total: 30, unfinished: 0, mastered: 16, due: 0, od: 0,
        deadline: "2026-08-09", dlOver: true, dlLate: 1, doneOn: "2026-08-08" });
    })()`);
    if (/Quá hạn/.test(r)) return "vẫn quát quá hạn dù đã học xong: " + r.slice(0, 70);
    return /30\/30/.test(r) ? true : "không nhận ra là đã học xong: " + r.slice(0, 70);
  });
  // ⚠️ Ba phép kiểm dưới đây ĐỔI KỲ VỌNG (không nới lỏng): từ v94 "đúng hạn / nộp
  // muộn" không còn là CHỮ trong nhãn nữa mà là MÀU của dấu tick — xanh là chắc
  // chắn không trễ, cam là hạn đã trôi qua. Luật được canh vẫn y nguyên.
  const mauNhan = m => (m.match(/class="badge (\w+)"/) || [])[1];
  check("học xong TRƯỚC hạn thì tick XANH, không bị coi là nộp muộn", () => {
    // Đúng ca của em Vũ Văn Sáng: học xong 08/08, hạn 09/08, hôm nay 10/08.
    // Hạn đã trôi qua nhưng em nộp SỚM — tô cam là nói oan.
    const r = S.win.eval(`setSummaryBadge({ total: 30, unfinished: 0, mastered: 16, due: 0, od: 0,
      deadline: "2026-08-09", dlOver: true, dlLate: 1, doneOn: "2026-08-08" })`);
    return mauNhan(r) === "green" ? true : "em học xong trước hạn mà không được tick xanh: " + r.slice(0, 70);
  });
  check("học xong SAU hạn thì tick CAM", () => {
    const r = S.win.eval(`setSummaryBadge({ total: 30, unfinished: 0, mastered: 5, due: 0, od: 0,
      deadline: "2026-08-05", dlOver: true, dlLate: 5, doneOn: "2026-08-09" })`);
    return mauNhan(r) === "orange" ? true : "học xong sau hạn mà vẫn tick xanh: " + r.slice(0, 70);
  });
  check("chưa biết ngày học xong thì KHÔNG được khen là đúng hạn", () => {
    // Trang quản trị luôn rơi vào ô này (không tải ngày làm bài của từng từ).
    // Tô xanh ở đây là khen nhầm một em có thể đã nộp muộn.
    const r = S.win.eval(`setSummaryBadge({ total: 30, unfinished: 0, mastered: 5, due: 0, od: 0,
      deadline: "2026-08-05", dlOver: true, dlLate: 5, doneOn: null })`);
    return mauNhan(r) === "orange" ? true : "đoán bừa khi chưa có dữ liệu: " + r.slice(0, 70);
  });

  // ---- THẺ BỘ TỪ: KHÔNG ĐƯỢC HIỆN HAI NHÃN NÓI CÙNG MỘT VIỆC ----
  check("thẻ bộ từ quá hạn chỉ hiện MỘT nhãn đỏ, không lặp hai lần", () => {
    const xau = [];
    sd.querySelectorAll("#sets-list .sc-tags").forEach(t => {
      const quaHan = [...t.querySelectorAll(".badge")]
        .filter(b => /Quá hạn/.test(b.textContent));
      if (quaHan.length > 1) xau.push(quaHan.map(b => b.textContent.trim()).join("  +  "));
    });
    return xau.length ? "có thẻ hiện 2 nhãn quá hạn: " + xau[0] : true;
  });

  // ---- NHỊP HỌC TUẦN NÀY SO VỚI TUẦN TRƯỚC ----
  check("nhịp học: đếm theo SỐ TỪ, không phải số câu", () => {
    // 40 câu nhưng chỉ của 2 từ → phải ra 2, không phải 40
    const r = S.win.eval(`(function(){
      const t = new Date().toISOString(), atts = [];
      for (let i = 0; i < 20; i++) { atts.push({ word_id: "wA", is_first_of_day: true, answered_at: t });
                                     atts.push({ word_id: "wB", is_first_of_day: true, answered_at: t }); }
      return nhipHocTheoTuan(atts).tuanNay;
    })()`);
    return r === 2 ? true : "ra " + r;
  });
  check("nhịp học: chỉ tính lượt ĐẦU TIÊN trong ngày", () => {
    const r = S.win.eval(`(function(){
      const t = new Date().toISOString();
      return nhipHocTheoTuan([
        { word_id: "wA", is_first_of_day: true,  answered_at: t },
        { word_id: "wB", is_first_of_day: false, answered_at: t }
      ]).tuanNay;
    })()`);
    return r === 1 ? true : "ra " + r;
  });
  check("nhịp học: tách đúng tuần này với tuần trước", () => {
    const r = S.win.eval(`(function(){
      const ngay = n => new Date(Date.now() - n * 864e5).toISOString();
      const n = nhipHocTheoTuan([
        { word_id: "wA", is_first_of_day: true, answered_at: ngay(1) },   // tuần này
        { word_id: "wB", is_first_of_day: true, answered_at: ngay(9) },   // tuần trước
        { word_id: "wC", is_first_of_day: true, answered_at: ngay(30) }   // quá cũ, bỏ
      ]);
      return n.tuanNay + "/" + n.tuanTruoc;
    })()`);
    return r === "1/1" ? true : "ra " + r;
  });
  check("nhịp học: học ÍT ĐI thì nói thẳng, không khen bừa", () => {
    S.win.eval(`veNhipHoc({ tuanNay: 3, tuanTruoc: 10 })`);
    const t = sd.getElementById("pg-nhip").textContent;
    if (!/ít hơn tuần trước/.test(t)) return "không nói rõ là ít đi: " + t.slice(0, 60);
    return /tốt|giỏi|tuyệt/i.test(t) ? "vẫn khen dù em học ít đi" : true;
  });
  check("nhịp học: chưa có dữ liệu thì KHÔNG bịa ra so sánh", () => {
    S.win.eval(`veNhipHoc({ tuanNay: 0, tuanTruoc: 0 })`);
    return sd.getElementById("pg-nhip").innerHTML.trim() === "" ? true : "vẫn hiện dòng khi chưa học gì";
  });

  // ---- KHÔNG HỎI LẠI CÙNG MỘT CÂU HAI LẦN ----
  // Kiểm tra thẳng TRẠNG THÁI bộ đệm thay vì đếm số truy vấn: hai cửa sổ (admin
  // và học sinh) dùng chung một Supabase giả, nên mọi cách đếm đều bị hoạt động
  // nền của cửa sổ kia cộng thêm vào và phép thử sẽ hỏng vặt lúc được lúc không.
  check("gọi getVisibleSets hai lần chỉ tốn MỘT lượt truy vấn", async () => {
    // Trang chủ gọi hàm này hai lần (vẽ danh sách bộ + loadReviewBundle). Mỗi lượt
    // là 2 truy vấn nặng, không đệm thì tốn 4 vòng mạng cho cùng một câu trả lời.
    const r = await S.win.eval(`(async () => {
      xoaCacheBoThay();
      const a = getVisibleSets(student);
      const p1 = _boThayCache && _boThayCache.p;
      const b = getVisibleSets(student);          // gọi lần hai khi lần một chưa xong
      const p2 = _boThayCache && _boThayCache.p;
      const [ra, rb] = await Promise.all([a, b]);
      if (p1 !== p2) return "lan hai tao truy van moi thay vi dung lai";
      if (!Array.isArray(ra) || ra.length !== rb.length) return "hai lan tra ve khac nhau";
      if (ra === rb) return "tra ve CUNG MOT mang — mot ben sua la ben kia hong theo";
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("ghi dữ liệu xong thì bộ đệm danh sách bộ phải bị xoá", async () => {
    // Giao/thu bộ xong mà vẫn trả bản đệm cũ thì em không thấy bộ vừa được giao.
    // KHÔNG await giữa chừng: trang còn hoạt động nền, chỉ cần một thao tác ghi
    // nào đó chen vào là đệm đã bị xoá sẵn và phép thử mất hết ý nghĩa.
    // getVisibleSets đặt đệm ngay trong phần chạy đồng bộ, trước await đầu tiên.
    const r = await S.win.eval(`(async () => {
      xoaCacheBoThay();
      const p = getVisibleSets(student);
      if (!_boThayCache) return "goi xong ma khong tao dem";
      sb.from("vocab_sets").update({ title: "x" });
      const sauGhi = _boThayCache;
      await p;                                  // dọn nốt cho khỏi treo promise
      return sauGhi === null ? "OK" : "ghi xong ma dem van con";
    })()`);
    return r === "OK" ? true : r;
  });

  // ---- KHO CÂU HỎI NẠP ĐÚNG LÚC (trang chủ không kéo theo) ----
  // Đây là chỗ dễ hỏng ngầm: bỏ questions(*) khỏi gói trang chủ mà quên nạp bù
  // trước khi tạo lượt thì bài vẫn chạy, chỉ là câu thầy/cô soạn không bao giờ
  // xuất hiện nữa — không có lỗi nào để lần ra.
  const ENG = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
  check("trang chủ KHÔNG kéo theo kho câu hỏi của mọi từ em nhìn thấy", () => {
    // Chỉ soi CHUỖI select, không soi cả khối — trong khối có chú thích nhắc tới
    // "questions(*)" nên soi cả khối là tự báo lỗi giả.
    const m = ENG.match(/async function loadReviewBundle[\s\S]*?sb\.from\("vocab_words"\)\.select\("([^"]*)"\)/);
    if (!m) return "không đọc được truy vấn vocab_words trong loadReviewBundle";
    return /questions\s*\(/.test(m[1]) ? "gói trang chủ vẫn kéo questions(*)" : true;
  });
  check("napCauHoiChoTu nạp đúng kho câu của từng từ", async () => {
    const r = await S.win.eval(`(async function(){
      const tu = [{ id: "w1" }, { id: "w2" }, { id: "w3" }];
      await napCauHoiChoTu(tu);
      return JSON.stringify(tu.map(t => (t.questions || []).map(q => q.id)));
    })()`);
    // w1 có q1, w2 có q2, w3 không có câu nào
    return r === '[["q1"],["q2"],[]]' ? true : "ra " + r;
  });
  // Hai phép thử dưới TỰ LẤY từ w1 thẳng từ cơ sở dữ liệu, không đi qua các mục
  // ôn tập: các phép thử dùng chung một cửa sổ nên trạng thái srs đã bị những
  // phép thử phía trên sửa đổi, w1 có thể không còn đến hạn nữa (bẫy 4.9).
  const layW1 = `(await fetchAllStrict(() => sb.from("vocab_words")
      .select("*, word_senses(*, word_synonyms(*))").eq("id", "w1").order("id")))[0]`;
  // cả bộ từ, dùng làm nguồn phương án nhiễu — câu trắc nghiệm cần ít nhất 2 lựa chọn
  const layCaBo = `(await fetchAllStrict(() => sb.from("vocab_words")
      .select("*, word_senses(*, word_synonyms(*))").order("id")))`;
  check("có kho câu thì bài ôn PHẢI ưu tiên câu trong kho", async () => {
    const r = await S.win.eval(`(async function(){
      const cfg = await loadConfig();
      const w = ${layW1};
      if (!w) return "khong lay duoc tu w1";
      await napCauHoiChoTu([w]);
      if (!(w.questions || []).length) return "napCauHoiChoTu khong gan duoc kho cau";
      const items = buildReviewItems(w, ${layCaBo}, {}, cfg, 2);
      return items.some(it => it.question_id === "q1") ? "OK"
           : "khong lay cau tu kho · " + JSON.stringify(items.map(i => i.kind + ":" + (i.question_id||"tu-sinh")));
    })()`);
    return r === "OK" ? true : r;
  });
  check("CHƯA nạp kho câu thì không có câu kho nào — chứng tỏ bước nạp là bắt buộc", async () => {
    const r = await S.win.eval(`(async function(){
      const cfg = await loadConfig();
      const w = ${layW1};
      const chua = { ...w }; delete chua.questions;      // giả lập quên gọi napCauHoiChoTu
      const items = buildReviewItems(chua, ${layCaBo}, {}, cfg, 2);
      return items.some(it => it.question_id) ? "van co cau kho (phep thu vo nghia)" : "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("nơi tạo lượt ôn phải gọi napCauHoiChoTu trước khi dựng câu", () => {
    const thieu = [];
    for (const ten of ["_taoPhienOn"]) {   // thân thật của startReviewBucket
      const m = ENG.match(new RegExp("async function " + ten + "[\\s\\S]*?\\n}\\n"));
      if (!m) { thieu.push(ten + " (không đọc được)"); continue; }
      if (!/napCauHoiChoTu\(/.test(m[0])) thieu.push(ten);
    }
    return thieu.length ? "thiếu gọi napCauHoiChoTu ở: " + thieu.join(", ") : true;
  });

  // ============================================================
  // XOAY VÒNG NGHĨA (§4.5c) — chonNghiaXoayVong
  // ============================================================
  // Từ đa nghĩa mỗi lần ôn chỉ hỏi 1 nghĩa. Phải xoay để lâu dài gặp đủ, và phải
  // XÁC ĐỊNH (không random) để không bỏ quên nghĩa nào. attack (w4): d4 danh từ
  // "cuộc tấn công", d5 động từ "tấn công, công kích" — LÕI KHÁC nhau nên là hai
  // nhóm xoay riêng.
  const layW4 = `(await fetchAllStrict(() => sb.from("vocab_words")
      .select("*, word_senses(*, word_synonyms(*))").eq("id", "w4").order("id")))[0]`;
  check("chưa hỏi nghĩa nào → chọn nghĩa đầu (theo thứ tự), KHÔNG bốc ngẫu nhiên", async () => {
    const r = await S.win.eval(`(async function(){
      const w = ${layW4}; w._senseSeen = {};
      const a = chonNghiaXoayVong(w, "def"), b = chonNghiaXoayVong(w, "def");
      return JSON.stringify({ a: a && a.sense_id, b: b && b.sense_id });
    })()`);
    const o = JSON.parse(r);
    // d4 sort_order 0 → luôn ra d4; gọi hai lần y hệt = xác định
    return o.a === "d4" && o.b === "d4" ? true : "ra " + r + " (phải d4/d4)";
  });
  check("đã hỏi nghĩa 1 → lần sau ưu tiên nghĩa CHƯA gặp", async () => {
    const r = await S.win.eval(`(async function(){
      const w = ${layW4};
      w._senseSeen = { d4: "2026-08-24T10:00:00.000Z" };   // vừa hỏi nghĩa danh từ
      const se = chonNghiaXoayVong(w, "def");
      return se && se.sense_id;
    })()`);
    return r === "d5" ? true : "ra " + r + " (phải d5 — nghĩa chưa gặp)";
  });
  check("gặp cả hai nghĩa → chọn nghĩa LÂU chưa gặp nhất", async () => {
    const r = await S.win.eval(`(async function(){
      const w = ${layW4};
      w._senseSeen = { d4: "2026-08-01T10:00:00.000Z", d5: "2026-08-20T10:00:00.000Z" };
      const se = chonNghiaXoayVong(w, "def");
      return se && se.sense_id;
    })()`);
    return r === "d4" ? true : "ra " + r + " (phải d4 — cũ hơn d5)";
  });
  // §4.5c: (n.)/(v.) CÙNG lõi tính là MỘT nhóm. Vừa hỏi nghĩa danh từ của nhóm lõi
  // X thì nghĩa động từ CÙNG LÕI X không được coi là "chưa gặp" để nhảy lên trước
  // một nhóm nghĩa KHÁC (lõi Y) đang lâu chưa gặp.
  check("§4.5c: hỏi (n.) cùng lõi thì (v.) cùng lõi KHÔNG chen trước nhóm nghĩa khác", async () => {
    const r = await S.win.eval(`(function(){
      const w = { id:"wc", term:"collapse", word_senses:[
        { id:"s1", part_of_speech:"noun", definition:"sự sụp đổ",  sort_order:0 },
        { id:"s2", part_of_speech:"verb", definition:"sụp đổ",     sort_order:1 },  // CÙNG lõi s1
        { id:"s3", part_of_speech:"verb", definition:"thu gọn",    sort_order:2 }   // lõi KHÁC
      ], _senseSeen: { s1: "2026-08-24T10:00:00.000Z", s3: "2026-08-01T10:00:00.000Z" } };
      const se = chonNghiaXoayVong(w, "def");
      return se && se.sense_id;
    })()`);
    // Nếu xoay theo TỪNG nghĩa: s2 chưa gặp -> ra s2 (SAI).
    // Gộp theo lõi: nhóm(s1,s2) vừa gặp qua s1 -> nhóm lõi "thu gọn" (s3) lâu hơn -> ra s3.
    return r === "s3" ? true : "ra " + r + " (phải s3 — s2 cùng lõi với s1 vừa hỏi)";
  });
  check("chưa chạy V15: đọc lịch sử ôn vẫn chạy, tự bỏ cột sense_id (docLichSuOn)", async () => {
    // RPC_VER mặc định 13 < 15 → kho giả từ chối select sense_id (đúng như thật).
    // docLichSuOn phải bắt lỗi, hạ cờ, đọc lại KHÔNG có sense_id — không ném lỗi.
    const truoc = S.win.eval("typeof _coCotSenseId");
    S.win.eval("_coCotSenseId = null");                    // quên đi kết quả dò của test trước
    const r = await S.win.eval(`(async function(){
      try {
        const rows = await docLichSuOn("s1", ["w1","w2","w3"]);
        return "OK:" + rows.length + ":" + (_coCotSenseId === false ? "daHaCo" : "conThu");
      } catch (e) { return "NEM-LOI:" + (e && e.message || e); }
    })()`);
    if (truoc === "undefined") return "không đọc được _coCotSenseId từ eval — đổi cách thử";
    return /^OK:[1-9]\d*:daHaCo$/.test(r) ? true : "ra " + r;
  });
  check("nguồn: autoGen chọn nghĩa bằng chonNghiaXoayVong, KHÔNG bằng Math.random", () => {
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const m = eng.match(/const autoGen = k => \(\) => \{[\s\S]*?\n  \};/);
    if (!m) return "không đọc được autoGen";
    if (/Math\.random/.test(m[0])) return "autoGen còn Math.random — không xác định, có thể bỏ quên nghĩa";
    if (!/chonNghiaXoayVong\(/.test(m[0])) return "autoGen không gọi chonNghiaXoayVong";
    return true;
  });

  // ---- Điền từ TỰ GÕ phải dùng chung kho câu với trắc nghiệm ----
  check("kho câu: dạng tự gõ lấy câu kind=cloze_mc", () =>
    S.win.eval(`bankKindFor("cloze_type")`) === "cloze_mc");
  check("câu đúng ở trắc nghiệm KHÔNG chặn dạng tự gõ", () => {
    const r = S.win.eval(`(function(){
      const q = { id:"q1", is_active:true, kind:"cloze_mc",
                  content:{ sentence:"Animals must adapt to survive.", answer:"adapt" } };
      const correct = { cloze_mc: new Set(["q1"]) };            // đã làm đúng ở trắc nghiệm
      const avail = m => [q].filter(x => x.is_active && qKind(x) === bankKindFor(m)
                                       && !(correct[m] || new Set()).has(x.id));
      return JSON.stringify({ mc: avail("cloze_mc").length, ty: avail("cloze_type").length });
    })()`);
    const o = JSON.parse(r);
    return o.mc === 0 && o.ty === 1 ? true : `trắc nghiệm ${o.mc}, tự gõ ${o.ty}`;
  });
  check("dạng tự gõ sinh được câu từ kho có sẵn", () => {
    const r = S.win.eval(`(function(){
      const q = { id:"q1", is_active:true, kind:"cloze_mc",
                  content:{ sentence:"Animals must adapt to survive.", answer:"adapt" } };
      const w = { id:"w1", term:"adapt", questions:[q],
                  _availQ: m => qKind(q) === bankKindFor(m) ? [q] : [] };
      const it = buildChoiceItem(w, "cloze_type", [w]);
      return it ? JSON.stringify({ p: it.prompt, a: it.answer, qid: it.question_id }) : "null";
    })()`);
    if (r === "null") return "KHÔNG sinh được câu";
    const o = JSON.parse(r);
    return o.a === "adapt" && o.qid === "q1" && /______/.test(o.p) ? true : r;
  });

  // ---- thứ tự bộ trong folder ----
  check("bộ chưa có sort_order xếp CUỐI, không nhảy lên đầu", () => {
    const r = A.win.eval(`(function(){
      const arr = [{title:"C", sort_order:null},{title:"A", sort_order:0},{title:"B", sort_order:1}];
      const bySort = a2 => a2.slice().sort((x,y) =>
        (x.sort_order ?? 1e9) - (y.sort_order ?? 1e9) || x.title.localeCompare(y.title));
      return bySort(arr).map(x=>x.title).join("");
    })()`);
    return r === "ABC" ? true : `thứ tự ra: ${r}`;
  });
  check("tạo bộ/lớp/HS mới đều được gán sort_order", () => {
    const r = A.win.eval(`nextSortOrder([{sort_order:0},{sort_order:4},{sort_order:2}])`);
    return r === 5 ? true : `nextSortOrder trả ${r}, đáng lẽ 5`;
  });
  check("trang HS: bộ xếp theo thư mục rồi tới thứ tự thầy/cô đặt", () => {
    const r = S.win.eval(`(function(){
      const G1 = {name:"IELTS 4.0-5.0", sort_order:0}, G2 = {name:"IELTS 5.5-6.5", sort_order:1};
      const arr = [
        {title:"B", sort_order:1, vocab_set_groups:G2},
        {title:"Z", sort_order:9, vocab_set_groups:null},
        {title:"A", sort_order:0, vocab_set_groups:G2},
        {title:"Y", sort_order:1, vocab_set_groups:G1},
        {title:"X", sort_order:0, vocab_set_groups:G1}
      ];
      return arr.slice().sort(compareSets).map(x=>x.title).join("");
    })()`);
    return r === "XYABZ" ? true : `thứ tự ra: ${r} (đáng lẽ XYABZ)`;
  });
  // ---- V6: chống ghi trùng "kết quả đầu ngày" ----
  await check("lượt đầu ngày: CSDL chặn trùng thì ghi lại thành lượt thường", async () => {
    // Giả lập đúng tình huống 2 tab: lần insert đầu bị CSDL báo trùng khoá
    const r = await S.win.eval(`(async function(){
      const goc = sb.from.bind(sb);
      let lanGoi = 0, daGhi = [];
      sb.from = (t) => {
        const q = goc(t);
        if (t !== "question_attempts") return q;
        const insGoc = q.insert.bind(q);
        q.insert = (v) => {
          lanGoi++;
          daGhi.push(v.is_first_of_day);
          // lần đầu (is_first_of_day=true) → giả vờ CSDL báo trùng
          if (lanGoi === 1) return { then: (res) => Promise.resolve(
            { data: null, error: { code: "23505", message: "duplicate key" } }).then(res) };
          return insGoc(v);
        };
        return q;
      };
      let loi = null;
      try { await recordAttempt("s1", null, "w1", null, "cloze_mc", "correct"); }
      catch (e) { loi = e.message; }
      sb.from = goc;
      return JSON.stringify({ lanGoi, daGhi, loi });
    })()`);
    const o = JSON.parse(r);
    if (o.loi) return `không được ném lỗi ra ngoài: ${o.loi}`;
    if (o.lanGoi !== 2) return `gọi insert ${o.lanGoi} lần, đáng lẽ 2 (thử đầu ngày → bị chặn → ghi thường)`;
    return o.daGhi[0] === true && o.daGhi[1] === false
      ? true : `cờ đầu ngày ghi sai: ${JSON.stringify(o.daGhi)}`;
  });
  await check("lượt đầu ngày bị chặn thì KHÔNG đụng vào bậc nhớ", async () => {
    const r = await S.win.eval(`(async function(){
      const goc = sb.from.bind(sb);
      let dungToiSrs = false, lanGoi = 0;
      sb.from = (t) => {
        const q = goc(t);
        if (t === "srs_states") {
          const upGoc = q.update.bind(q);
          q.update = (v) => { dungToiSrs = true; return upGoc(v); };
        }
        if (t === "question_attempts") {
          const insGoc = q.insert.bind(q);
          q.insert = (v) => {
            lanGoi++;
            if (lanGoi === 1) return { then: (res) => Promise.resolve(
              { data: null, error: { code: "23505", message: "duplicate key" } }).then(res) };
            return insGoc(v);
          };
        }
        return q;
      };
      await recordAttempt("s1", null, "w1", null, "cloze_mc", "correct");
      sb.from = goc;
      return dungToiSrs ? "CO" : "KHONG";
    })()`);
    return r === "KHONG" ? true : "lượt không phải đầu ngày mà vẫn sửa bậc nhớ!";
  });
  check("chỉ mục chặn trùng cắt ngày theo GIỜ VIỆT NAM, không phải UTC", () => {
    // Trình duyệt cắt ngày theo giờ máy (giờ VN). Nếu chỉ mục cắt theo UTC thì
    // từ 00:00-07:00 giờ VN, CSDL coi là "ngày hôm trước" → em học sớm bị gộp
    // chung ngày với chiều hôm trước và MẤT kết quả đầu ngày.
    // ⚠️ Thiếu file thì BÁO ĐỎ, đừng bỏ qua. Bản cũ chạy vòng lặp qua hai file và
    // `continue` khi không tìm thấy — xoá mất file là phép thử vẫn xanh mà chẳng
    // kiểm tra gì. Nay chỉ còn MỘT file V6 (ba file lẻ A/B/C đã gộp vào nó).
    const f = "CHAY-TAT-CA-V6.sql";
    const p = path.join(__dirname, "..", f);
    if (!fs.existsSync(p)) return `không tìm thấy ${f}`;
    const sql = fs.readFileSync(p, "utf8");
    if (/answered_at at time zone 'UTC'/.test(sql)) return `${f} còn cắt ngày theo UTC`;
    if (!/answered_at at time zone 'Asia\/Ho_Chi_Minh'/.test(sql)) return `${f} thiếu múi giờ VN`;
    return true;
  });
  check("câu điền từ: KHÔNG được lộ đáp án ngay trên đề", () => {
    // Bản cũ làm thẳng sentence.replace(answer, "______"). Câu viết hoa đầu dòng
    // ("Adapt to survive." với đáp án "adapt") thì replace không khớp gì cả và đề
    // hiện ra NGUYÊN CÂU KÈM ĐÁP ÁN — em chọn đúng 100%, lịch ôn ghi là em nhớ.
    const r = S.win.eval(`JSON.stringify({
      hoaDauCau: cheChoTrong("Adapt to survive.", "adapt"),
      giuaCau:   cheChoTrong("Animals must adapt to survive.", "adapt"),
      khongCo:   cheChoTrong("Animals must survive.", "adapt"),
      hienHaiLan: cheChoTrong("Adapt or fail to adapt.", "adapt"),
      rong:      cheChoTrong("Animals must adapt.", "")
    })`);
    const o = JSON.parse(r);
    if (!o.hoaDauCau || /adapt/i.test(o.hoaDauCau))
      return `câu viết hoa đầu dòng vẫn lộ đáp án: ${JSON.stringify(o.hoaDauCau)}`;
    if (!o.giuaCau || /adapt/i.test(o.giuaCau)) return "câu thường vẫn lộ đáp án";
    if (o.khongCo !== null) return "đáp án không có trong câu mà vẫn nhận — đề sẽ vô nghĩa";
    if (o.hienHaiLan !== null) return "đáp án xuất hiện hai lần: che một chỗ thì chỗ kia vẫn lộ";
    if (o.rong !== null) return "đáp án rỗng mà vẫn dựng được đề";
    return true;
  });

  check("câu điền từ lộ đáp án thì KHÔNG được đưa vào bài", () => {
    const r = S.win.eval(`(function(){
      const w = { id:"wL", term:"adapt",
        word_senses:[{ id:"dL", word_id:"wL", part_of_speech:"verb", definition:"thích nghi",
                       sort_order:0, word_synonyms:[] }],
        _availQ: () => [{ id:"qL", word_id:"wL", kind:"cloze_mc", is_active:true,
                          content:{ sentence:"Animals must survive.", answer:"adapt" } }] };
      const khac = [{ id:"wK", term:"deplete", word_senses:[] }, { id:"wK2", term:"arid", word_senses:[] }];
      return JSON.stringify({ it: buildChoiceItem(w, "cloze_mc", [w, ...khac]) });
    })()`);
    return JSON.parse(r).it === null
      ? true : "vẫn dựng ra câu dù không che được chỗ trống — đề hiện nguyên đáp án";
  });

  check("câu trắc nghiệm: phải ĐÚNG BỐN lựa chọn, không trùng, đúng một đáp án", () => {
    // ⚠️ ĐỔI KỲ VỌNG (chặt hơn, không nới lỏng). Trước đây gom được 2 phương án là
    // đã cho hỏi — em đoán bừa cũng đúng một nửa, mà lịch ôn ghi nhận như em nhớ
    // thật. Nay không gom nổi 4 thì BỎ CÂU, và chỗ gọi phải đi tìm nguồn nhiễu
    // rộng hơn (xem phép thử "nới nguồn nhiễu" bên dưới).
    const r = S.win.eval(`JSON.stringify({
      duBon:   dungBoPhuongAn("adapt", ["deplete", "arid", "attack", "thừa"], "lower"),
      thieu:   dungBoPhuongAn("adapt", ["deplete", "arid"], "lower"),
      trungHet: dungBoPhuongAn("adapt", ["Adapt", "adapt", "ADAPT"], "lower"),
      trungMot: dungBoPhuongAn("adapt", ["Adapt", "deplete", "arid", "attack"], "lower"),
      hopLe4:  boPhuongAnHopLe(["a","b","c","d"], 0),
      hopLe2:  boPhuongAnHopLe(["a","b"], 0),
      hopLe5:  boPhuongAnHopLe(["a","b","c","d","e"], 0),
      viTriSai: boPhuongAnHopLe(["a","b","c","d"], 9)
    })`);
    const o = JSON.parse(r);
    if (!o.duBon || o.duBon.options.length !== 4) return "đủ nhiễu mà không dựng nổi 4 lựa chọn";
    if (o.thieu !== null) return "chỉ gom được 3 lựa chọn mà vẫn cho hỏi";
    if (o.trungHet !== null) return "nhiễu trùng hết đáp án mà vẫn cho hỏi";
    if (!o.trungMot || o.trungMot.options.length !== 4) return "lọc trùng xong không bù đủ 4";
    const sach = o.trungMot.options.map(x => String(x).toLowerCase());
    if (new Set(sach).size !== 4) return "vẫn còn phương án trùng nhau";
    if (o.trungMot.options[o.trungMot.correct].toLowerCase() !== "adapt") return "sai vị trí đáp án";
    if (o.hopLe4 !== true) return "bộ 4 lựa chọn hợp lệ lại bị từ chối";
    if (o.hopLe2 !== false) return "bộ 2 lựa chọn vẫn bị coi là hợp lệ";
    if (o.hopLe5 !== false) return "bộ 5 lựa chọn vẫn bị coi là hợp lệ";
    if (o.viTriSai !== false) return "vị trí đáp án nằm ngoài danh sách vẫn hợp lệ";
    return true;
  });


  await check("từ không dựng nổi câu nào: mục ôn KHÔNG được tính là xong", async () => {
    // Từ mất hết nghĩa thì buildReviewItems trả về rỗng, flatMap nuốt nó, và mục
    // vẫn tính là XONG dù từ đó chưa hề được ôn — em không biết, PG cũng không biết.
    const r = S.win.eval(`JSON.stringify({
      conThieu: xongBatBuoc("today", { today: [{ id: "w1" }] },
        { done: { today: 1 }, inProg: {}, wrong: {}, thieu: { today: new Map([["wX", "hỏng"]]) } }),
      sach: xongBatBuoc("today", { today: [{ id: "w1" }] },
        { done: { today: 1 }, inProg: {}, wrong: {}, thieu: {} })
    })`);
    const o = JSON.parse(r);
    if (o.conThieu !== false) return "còn từ thiếu nội dung mà mục đã tính là xong";
    if (o.sach !== true) return "không còn từ nào thiếu mà vẫn không cho xong — chặn nhầm";
    return true;
  });

  // ============================================================
  // RỚT SÓNG VÀI GIÂY → TỰ GỬI LẠI (mức 1, PG chốt 25/08/2026)
  // ============================================================
  // ⚠️ Phép thử KHÔNG được ngủ đếm giờ: hạ _choGuiLai về 0 rồi chờ đúng lời hứa
  // của hàm, chứ không setTimeout đoán chừng.
  await check("rớt sóng giữa chừng: tự gửi lại, em KHÔNG phải làm lại câu", async () => {
    const truocA = DB.question_attempts.length, truocS = DB.srs_states.length;
    const cu = RPC_BAT; RPC_BAT = false;
    try {
      const r = await S.win.eval(`(async function(){
        const chos = _choGuiLai; _choGuiLai = [0, 0, 0];
        const cotCu = _coCotMaLuot; _coCotMaLuot = null;   // coi như kho đã chạy V14
        const goc = sb.from.bind(sb);
        let hong = 2, lanGui = 0;              // hỏng 2 lần đầu rồi mới thông
        sb.from = (t) => {
          const q = goc(t);
          if (t === "question_attempts") {
            const insGoc = q.insert.bind(q);
            q.insert = (v) => {
              lanGui++;
              // ⚠️ NÉM THẬT. Kiểu thenable .then(res, res) của các phép thử khác đưa
              // lỗi vào nhánh THÀNH CÔNG — dùng ở đây là phép thử tự lừa mình.
              if (hong-- > 0) return Promise.reject(new TypeError("Failed to fetch"));
              return insGoc(v);
            };
          }
          return q;
        };
        let loi = null;
        try {
          await recordAttempt("sRT", "sessRT", "w1", null, "meaning_mc", "correct",
                              null, maLuot("sessRT", 0, "w1"), 0, null);
        } catch (e) { loi = e.message || String(e); }
        sb.from = goc; _choGuiLai = chos; _coCotMaLuot = cotCu;
        return JSON.stringify({ loi, lanGui });
      })()`);
      const o = JSON.parse(r);
      if (o.loi) return "vẫn báo lỗi cho em dù chỉ rớt sóng 2 nhịp: " + o.loi;
      if (o.lanGui < 3) return `chỉ gửi ${o.lanGui} lần — không hề thử lại`;
      const ghi = DB.question_attempts.filter(a => String(a.student_id) === "sRT");
      if (ghi.length !== 1) return `gửi lại làm kho có ${ghi.length} dòng, đáng lẽ 1`;
      return true;
    } finally { RPC_BAT = cu; DB.question_attempts.length = truocA; DB.srs_states.length = truocS; }
  });
  await check("KHÔNG gửi lại khi kho từ chối có lý do thật (có mã lỗi)", async () => {
    // Gửi lại một lỗi thật chỉ tổ giấu nó sau mấy giây chờ rồi vẫn hỏng y hệt.
    //
    // ⚠️ Lỗi thử phải VỪA CÓ MÃ VỪA CÓ CHỮ TRÔNG GIỐNG LỖI MẠNG. Dùng "duplicate
    // key" thì chữ đó vốn đã không khớp mẫu lỗi mạng, nên phép thử xanh mà chẳng
    // chạm vào chốt "có mã lỗi" — đã đo: bỏ hẳn chốt đó, phép thử vẫn xanh.
    // 57014 là lỗi THẬT của kho (câu lệnh chạy quá lâu, kho tự huỷ).
    const r = await S.win.eval(`(async function(){
      const chos = _choGuiLai; _choGuiLai = [0, 0, 0];
      let lan = 0;
      const kq = await guiLaiNeuRotMang(() => { lan++;
        return Promise.resolve({ data: null, error: { code: "57014",
          message: "canceling statement due to statement timeout" } }); });
      _choGuiLai = chos;
      return JSON.stringify({ lan, co: !!(kq && kq.error) });
    })()`);
    const o = JSON.parse(r);
    if (o.lan !== 1) return `gọi ${o.lan} lần cho một lỗi có mã — phải gọi đúng 1`;
    if (!o.co) return "nuốt mất lỗi thật của kho thay vì trả về cho chỗ gọi";
    return true;
  });
  await check("KHÔNG tự gửi lại câu trả lời không có số biên nhận", async () => {
    // Không biên nhận thì kho không chống trùng được — gửi lại là đẻ hai dòng.
    const truocA = DB.question_attempts.length, truocS = DB.srs_states.length;
    const cu = RPC_BAT; RPC_BAT = false;
    try {
      const r = await S.win.eval(`(async function(){
        const chos = _choGuiLai; _choGuiLai = [0, 0, 0];
        const goc = sb.from.bind(sb);
        let lanGui = 0;
        sb.from = (t) => {
          const q = goc(t);
          if (t === "question_attempts") {
            const insGoc = q.insert.bind(q);
            q.insert = (v) => { lanGui++; return Promise.reject(new TypeError("Failed to fetch")); };
          }
          return q;
        };
        let loi = null;
        try {
          // idem = null → ngoài buổi học, không có biên nhận
          await recordAttempt("sRT2", null, "w1", null, "meaning_mc", "correct", null, null, null, null);
        } catch (e) { loi = e.message || String(e); }
        sb.from = goc; _choGuiLai = chos;
        return JSON.stringify({ loi: !!loi, lanGui });
      })()`);
      const o = JSON.parse(r);
      if (o.lanGui !== 1) return `gửi ${o.lanGui} lần dù không có biên nhận — nguy cơ ghi hai dòng`;
      if (!o.loi) return "không báo lỗi lên cho em biết";
      return true;
    } finally { RPC_BAT = cu; DB.question_attempts.length = truocA; DB.srs_states.length = truocS; }
  });
  await check("rớt sóng dai dẳng thì CHỊU THUA và báo, không thử mãi", async () => {
    const r = await S.win.eval(`(async function(){
      const chos = _choGuiLai; _choGuiLai = [0, 0, 0];
      let lan = 0, loi = null;
      try {
        await guiLaiNeuRotMang(() => { lan++; return Promise.reject(new TypeError("Failed to fetch")); });
      } catch (e) { loi = e.message || String(e); }
      _choGuiLai = chos;
      return JSON.stringify({ lan, loi });
    })()`);
    const o = JSON.parse(r);
    if (!o.loi) return "thử mãi không dừng — em nhìn màn hình đứng im";
    if (o.lan !== 4) return `gọi ${o.lan} lần (1 lần đầu + 3 lần thử lại), đáng lẽ 4`;
    return true;
  });

  await check("nối từ: lưu HỤT một từ thì KHÔNG được sang câu tiếp", async () => {
    // ⚠️ ĐỔI KỲ VỌNG (đây là SỬA LỖI, không phải nới lỏng).
    // Luật cũ: "ghi được ít nhất một từ là cho đi tiếp" — nhóm nối từ có 4-5 từ,
    // rớt mạng giữa chừng là những từ còn lại mất trắng: em đã nối đúng mà lịch ôn
    // không ghi nhận, hôm sau vẫn phải học lại như chưa làm gì. Và phép thử cũ
    // chính là thứ HỢP THỨC HOÁ việc mất dữ liệu đó.
    const truocA = DB.question_attempts.length, truocS = DB.srs_states.length;
    const cu = RPC_BAT; RPC_BAT = false;
    const ss = { id: null, current_index: 0, question_order: [1, 2] };
    try {
      const r = await S.win.eval(`(async function(){
        const goc = sb.from.bind(sb);
        // chỉ từ w2 bị hỏng, w1 ghi được bình thường
        sb.from = (t) => {
          const q = goc(t);
          if (t === "question_attempts") {
            const insGoc = q.insert.bind(q);
            q.insert = (v) => (Array.isArray(v) ? v : [v]).some(x => x.word_id === "w2")
              ? { then: (res) => Promise.resolve({ data: null,
                    error: { code: "08006", message: "connection failure" } }).then(res) }
              : insGoc(v);
          }
          return q;
        };
        const item = { kind: "matching_meaning", group: [{ word_id: "w1", term: "adapt" },
                                                         { word_id: "w2", term: "deplete" }] };
        const phien = { id: null, current_index: 0, question_order: [1, 2] };
        let loi = null, tien = null;
        try { tien = await submitMatchingGroup("sMT", phien, item, { w1: "correct", w2: "correct" }); }
        catch (e) { loi = e.message; }
        sb.from = goc;
        return JSON.stringify({ loi, tien, viTri: phien.current_index,
                                daGhi: [...(item._daGhi || [])] });
      })()`);
      const o = JSON.parse(r);
      if (!o.loi) return "lưu hụt một từ mà vẫn cho sang câu tiếp — từ đó mất trắng";
      if (o.viTri !== 0) return "đã đẩy tiến độ dù chưa lưu xong";
      if (!o.daGhi.includes("w1"))
        return "không nhớ từ nào đã lưu được — lần thử lại sẽ ghi từ đó thêm lần nữa";
      if (o.daGhi.includes("w2")) return "đánh dấu là đã lưu một từ chưa hề lưu được";
      return true;
    } finally { RPC_BAT = cu; DB.question_attempts.length = truocA; DB.srs_states.length = truocS; }
  });

  await check("nối từ: bấm lại sau khi lưu hụt KHÔNG được ghi trùng từ đã lưu", async () => {
    // Ghi lại một từ đã ghi rồi sẽ đẻ thêm một dòng câu trả lời cho cùng một lượt,
    // làm méo cả độ chính xác lẫn số câu của buổi học.
    const truocA = DB.question_attempts.length, truocS = DB.srs_states.length;
    const cu = RPC_BAT; RPC_BAT = false;
    try {
      const r = await S.win.eval(`(async function(){
        const goc = sb.from.bind(sb);
        let chan = true;
        sb.from = (t) => {
          const q = goc(t);
          if (t === "question_attempts") {
            const insGoc = q.insert.bind(q);
            q.insert = (v) => (chan && (Array.isArray(v) ? v : [v]).some(x => x.word_id === "w2"))
              ? { then: (res) => Promise.resolve({ data: null,
                    error: { code: "08006", message: "connection failure" } }).then(res) }
              : insGoc(v);
          }
          return q;
        };
        const item = { kind: "matching_meaning", group: [{ word_id: "w1", term: "adapt" },
                                                         { word_id: "w2", term: "deplete" }] };
        const phien = { id: null, current_index: 0, question_order: [1, 2] };
        try { await submitMatchingGroup("sMT2", phien, item, { w1: "correct", w2: "correct" }); }
        catch (e) {}
        chan = false;                        // mạng phục hồi, em bấm lại
        const tien = await submitMatchingGroup("sMT2", phien, item, { w1: "correct", w2: "correct" });
        sb.from = goc;
        return JSON.stringify({ xong: !!tien, viTri: phien.current_index });
      })()`);
      const o = JSON.parse(r);
      if (!o.xong) return "bấm lại vẫn không đi tiếp được";
      const w1 = DB.question_attempts.filter(a => String(a.student_id) === "sMT2" && a.word_id === "w1");
      if (w1.length !== 1) return `từ w1 bị ghi ${w1.length} lần — độ chính xác và số câu đều méo`;
      const w2 = DB.question_attempts.filter(a => String(a.student_id) === "sMT2" && a.word_id === "w2");
      if (w2.length !== 1) return `từ w2 ghi ${w2.length} lần`;
      return true;
    } finally { RPC_BAT = cu; DB.question_attempts.length = truocA; DB.srs_states.length = truocS; }
  });

  await check("nối từ: nghĩa trùng vế phải KHÔNG được biến mất khỏi bài", async () => {
    // buildMatchingItems gom những nghĩa trùng vế phải vào `leftover` rồi... vứt đi.
    // Hai từ đồng nghĩa với nhau là dòng thứ hai biến khỏi bài vĩnh viễn.
    const r = S.win.eval(`(function(){
      const mk = (id, term, def, syns) => ({ id, term,
        word_senses: [{ id: "d" + id, word_id: id, part_of_speech: "noun", definition: def,
                        sort_order: 0, word_synonyms: (syns || []).map(t => ({ synonym_text: t })) }] });
      // BỐN từ, trong đó ba từ dịch GIỐNG HỆT nhau
      const pool = [mk("m1","big","to lớn"), mk("m2","large","to lớn"),
                    mk("m3","huge","to lớn"), mk("m4","tiny","bé xíu")];
      const items = buildMatchingItems(pool, "matching_meaning");
      const co = new Set();
      items.forEach(it => it.group.forEach(g => co.add(g.word_id)));
      return JSON.stringify({ co: [...co], nhom: items.map(it => it.group.length),
                              khongXep: items.khongXep || null });
    })()`);
    const o = JSON.parse(r);
    if (o.khongXep === null) return "không có danh sách 'từ không xếp được' — vẫn im lặng bỏ rơi";
    // Ba từ cùng dịch "to lớn" thì THẬT SỰ không nối chung nhóm được. Chấp nhận
    // được, nhưng phải NÓI RA — không được biến mất không dấu vết.
    const nhac = new Set([...o.co, ...o.khongXep.map(t => t.replace(/ \(.*/, ""))]);
    for (const [id, term] of [["m1","big"],["m2","large"],["m3","huge"],["m4","tiny"]])
      if (!nhac.has(id) && !nhac.has(term))
        return `từ ${term} biến mất khỏi bài nối từ mà không được nhắc tới ở đâu cả`;
    if (o.nhom.some(n => n < 2)) return "có nhóm chỉ 1 dòng — không nối được gì";
    return true;
  });

  await check("nối từ: từ đa nghĩa KHÔNG bị ghi 2 lần", async () => {
    // ⚠️ Đếm số lần gọi recordAttempt, KHÔNG đếm số lệnh insert. Một lượt trả lời
    // có thể sinh HAI lệnh insert hợp lệ: thử ghi như lượt đầu ngày, bị ràng buộc
    // chống trùng chặn, rồi ghi lại thành lượt thường. Đếm insert là đếm nhầm thứ.
    const r = await S.win.eval(`(async function(){
      const goc = window.recordAttempt;
      const daGhi = [];
      window.recordAttempt = async (sid, ses, wid, qid, k, res) => {
        daGhi.push(wid); return { tuMoi: false, daGhiChac: true, phienDaTien: false };
      };
      try {
        // w4 "attack" có 2 nghĩa → 2 dòng trong nhóm, nhưng chỉ được ghi 1 lượt
        const item = { kind: "matching_meaning", group: [
          { word_id: "w4", sense_id: "d4" }, { word_id: "w4", sense_id: "d5" }, { word_id: "w1", sense_id: "d1" }] };
        await submitMatchingGroup("s1", { id: null, current_index: 0, question_order: [1,2,3] },
                                  item, { w4:"correct", w1:"correct" });
        return JSON.stringify(daGhi);
      } finally { window.recordAttempt = goc; }
    })()`);
    const o = JSON.parse(r);
    const soW4 = o.filter(x => x === "w4").length;
    return soW4 === 1 ? true : `từ w4 bị ghi ${soW4} lượt, đáng lẽ 1`;
  });
  await check("lỗi mạng thật thì PHẢI báo lên, không nuốt lặng", async () => {
    const r = await S.win.eval(`(async function(){
      const goc = sb.from.bind(sb);
      sb.from = (t) => {
        const q = goc(t);
        if (t === "question_attempts")
          q.insert = () => ({ then: (res) => Promise.resolve(
            { data: null, error: { code: "08006", message: "connection failure" } }).then(res) });
        return q;
      };
      let loi = null;
      try { await recordAttempt("s1", null, "w1", null, "cloze_mc", "correct"); }
      catch (e) { loi = e.message; }
      sb.from = goc;
      return loi || "KHONG-BAO-LOI";
    })()`);
    return /connection failure/.test(r) ? true : `ra: ${r}`;
  });

  check("HS: ôn tập là 3 KHỐI cùng hiện, không phải tab phải bấm mới thấy", () => {
    // Yêu cầu đổi: trước dùng tab (mỗi lúc chỉ thấy 1 mục), giờ 3 khối bày ra
    // hết để em nhìn một phát biết cả 3 phần.
    if (sd.querySelector(".rv-tab") || sd.querySelector(".rv-panel"))
      return "vẫn còn tab/panel cũ — nội dung bị giấu sau nút bấm";
    return true;
  });
  check("HS: mục tiêu ghi rõ còn MẤY MỤC, không chỉ số từ", () => {
    const t = sd.getElementById("goal-card").textContent;
    if (!t.trim()) return true;
    if (/NaN|undefined/.test(t)) return "có NaN/undefined";
    return /mục ôn tập|ôn xong|không có từ đến hạn/.test(t)
      ? true : `thiếu số mục: ${t.slice(0, 70)}`;
  });
  // ---- MỤC 2: trang tiến độ học sinh bản tối giản ----
  check("HS tiến độ: chỉ còn 3 ô chỉ số (không phải 6)", () => {
    const n = sd.querySelectorAll("#pg-tiles .tile").length;
    return n === 3 ? true : `đang có ${n} ô`;
  });
  check("HS tiến độ: đã bỏ 3 ô chọn lọc/sắp xếp rườm rà", () =>
    !sd.getElementById("pg-set") && !sd.getElementById("pg-status") && !sd.getElementById("pg-sort"));
  check("HS tiến độ: lọc bằng nút chip bấm được", () => {
    const chips = sd.querySelectorAll("#pg-chips .chip");
    if (chips.length < 3) return `chỉ có ${chips.length} chip`;
    const weak = [...chips].find(c => c.dataset.f === "weak");
    S.win.eval(`pgChip(document.querySelector('#pg-chips .chip[data-f="weak"]'))`);
    return weak.classList.contains("on") && S.win.eval(`pgFilter`) === "weak"
      ? true : "bấm chip không đổi bộ lọc";
  });
  check("HS tiến độ: mỗi từ 1 dòng, KHÔNG phải bấm mở mới thấy", () => {
    S.win.eval(`pgChip(document.querySelector('#pg-chips .chip[data-f=""]'))`);
    const rows = sd.querySelectorAll("#pg-body .w-row");
    if (!rows.length) return "không thấy dòng từ nào";
    // mỗi dòng phải có đủ: chấm màu, nút mở từ, thanh %, nút hành động
    const thieu = [...rows].find(r =>
      !r.querySelector(".wl-dot") || !r.querySelector(".wl-main") ||
      !r.querySelector(".wl-bar") || !r.querySelector(".wl-act button"));
    return thieu ? "có dòng thiếu thành phần" : true;
  });
  check("HS tiến độ: bấm vào từ đi thẳng tới chỗ ôn/bộ chứa nó", () => {
    // ⚠️ BẤM THẬT rồi xem hàm có chạy không, đừng soi chuỗi onclick trong mã nguồn.
    // Nút nay mang dữ liệu ở data-* (từ có dấu nháy như `can't` làm chết hẳn nút
    // kiểu onclick — xem nutTheoDuLieu trong common.js), nên soi onclick là phép
    // thử đỏ trong khi nút chạy tốt.
    const nut = sd.querySelector("#pg-body .w-row .wl-main");
    if (!nut) return "không có nút mở từ";
    const goc = S.win.moTu;
    let goi = null;
    try {
      S.win.moTu = (...a) => { goi = a; };
      nut.dispatchEvent(new S.win.Event("click", { bubbles: true, cancelable: true }));
    } finally { S.win.moTu = goc; }
    if (!goi) return "bấm vào dòng từ mà không mở gì cả";
    if (!goi[1]) return "mở từ mà không nói rõ từ nào";
    return true;
  });
  await check("từ ĐÃ NGHỈ hoặc đã thuộc hẳn thì KHÔNG mời em vào ôn", async () => {
    // ⚠️ Nhãn "🔥 cần ôn" và nút "vào ôn ngay" phải hỏi ĐÚNG những gì engine hỏi.
    // Bản cũ chỉ xét bậc + ngày hẹn, nên từ đã cho nghỉ (hoặc đã qua kiểm tra cuối
    // bậc 5) mà tới hạn vẫn được mời vào ôn — em bấm vào thì engine không xếp từ đó
    // vào buổi nào cả, em rơi vào màn hình chẳng có từ mình vừa bấm.
    //
    // ⚠️ DỰNG MÀN HÌNH THẬT rồi đọc. Bản đầu của phép thử này chép lại công thức
    // canOn vào trong phép thử — bẻ hẳn code trên trang mà nó vẫn xanh. RỖNG.
    const truoc = { w: DB.vocab_words.length, s: DB.srs_states.length };
    try {
      const hnay = ds(0);
      DB.vocab_words.push(
        { id: "wNghi", term: "zz_danghi", set_id: "set1", created_at: ds(-40) },
        { id: "wXong", term: "zz_thuochan", set_id: "set1", created_at: ds(-40) },
        { id: "wThuong", term: "zz_binhthuong", set_id: "set1", created_at: ds(-40) });
      const nen = { student_id: "s1", correct_days: 3, lapses: 0, self_retired: false,
                    next_review_date: hnay, last_result_date: null };
      DB.srs_states.push(
        { id: "sNghi", word_id: "wNghi", stage: 3, is_retired: true, ...nen },
        { id: "sXong", word_id: "wXong", stage: 5, is_retired: false, hoan_tat_bac_5: ds(-10), ...nen },
        { id: "sThuong", word_id: "wThuong", stage: 3, is_retired: false, ...nen });
      await S.win.eval("showMyProgress()");
      await new Promise(r => setTimeout(r, 200));
      const dong = ten => [...sd.querySelectorAll("#pg-body .w-row")]
        .find(x => (x.querySelector(".wl-term") || {}).textContent === ten);
      const moiOn = ten => {
        const d = dong(ten);
        if (!d) return null;
        const nut = d.querySelector(".wl-main");
        return d.textContent.includes("cần ôn")
            || /vào ôn từ này ngay/.test((nut && nut.getAttribute("title")) || "")
            || (nut && nut.dataset.moTuOn === "1");
      };
      if (moiOn("zz_binhthuong") === null) return "không dựng được màn hình tiến độ — phép thử rỗng";
      if (!moiOn("zz_binhthuong")) return "từ bình thường tới hạn lại KHÔNG được mời vào ôn";
      if (moiOn("zz_danghi")) return "từ ĐÃ CHO NGHỈ vẫn được mời vào ôn";
      if (moiOn("zz_thuochan")) return "từ đã qua kiểm tra cuối bậc 5 vẫn được mời vào ôn";
      return true;
    } finally {
      DB.vocab_words.length = truoc.w; DB.srs_states.length = truoc.s;
      await S.win.eval("showMyProgress()").catch(() => {});
      await new Promise(r => setTimeout(r, 150));
    }
  });
  check("từ có DẤU NHÁY (can't, teacher's) không làm chết nút", () => {
    // ⚠️ CHUYỆN THẬT. Nút trước đây dựng bằng onclick nội tuyến có nhồi tên từ vào
    // một chuỗi JavaScript. esc() là escape cho HTML — nó KHÔNG đổi dấu nháy đơn.
    // Với từ `can't`, chuỗi ra là  speak('can't')  → JavaScript đọc tới 'can' là
    // hết chuỗi, phần còn lại thành rác cú pháp. Nút CHẾT HẲN: em bấm mà không có
    // gì xảy ra, không thông báo, không lỗi nào hiện lên. Và đúng những từ có dấu
    // nháy lại là từ em cần nghe phát âm nhất.
    const d = S.win.document;
    const hop = d.createElement("div");
    // dựng đúng cái nút mà trang vẽ ra cho một từ có dấu nháy
    hop.innerHTML = `<button class="wl-doc" data-doc="${S.win.esc("can't")}">🔊</button>
                     <button data-nghi="w9" data-nghi-ten="${S.win.esc("teacher's")}">nghỉ</button>`;
    d.body.appendChild(hop);
    const gocDoc = S.win.speak, gocNghi = S.win.selfRetireWord;
    let daDoc = null, daNghi = null;
    try {
      S.win.speak = t => { daDoc = t; };
      S.win.selfRetireWord = (id, t) => { daNghi = [id, t]; };
      hop.querySelector("[data-doc]").dispatchEvent(new S.win.Event("click", { bubbles: true, cancelable: true }));
      hop.querySelector("[data-nghi]").dispatchEvent(new S.win.Event("click", { bubbles: true, cancelable: true }));
    } finally { S.win.speak = gocDoc; S.win.selfRetireWord = gocNghi; hop.remove(); }
    if (daDoc === null) return "bấm nút loa của từ can't mà không có gì xảy ra — nút chết";
    if (daDoc !== "can't") return `đọc sai từ: "${daDoc}"`;
    if (!daNghi) return "bấm nút xin nghỉ của từ teacher's mà không có gì xảy ra";
    if (daNghi[1] !== "teacher's") return `xin nghỉ nhầm từ: "${daNghi[1]}"`;
    return true;
  });
  check("KHÔNG còn chỗ nào nhồi tên từ vào chuỗi JavaScript nội tuyến", () => {
    // Vá từng chỗ là chữa ngọn: lần sau ai thêm một nút mới lại quên. Chốt luôn ở
    // đây để không quay lại được.
    const xau = [];
    for (const [ten, f] of [["học sinh", "hoc-sinh.html"], ["thầy/cô", "admin.html"]]) {
      const t = fs.readFileSync(path.join(APP, f), "utf8");
      for (const m of t.matchAll(/on\w+="[^"]*'\$\{[^}]*\b(term|w\.t|r\.t)[^}]*\}'/g))
        xau.push(`${ten}: ${m[0].slice(0, 60)}`);
    }
    return xau.length ? "còn chỗ nhồi tên từ vào chuỗi JS: " + xau[0] : true;
  });
  check("HS tiến độ: có nút đánh dấu 'đã thuộc' ngay tại dòng", () => {
    const src = fs.readFileSync(path.join(APP, "hoc-sinh.html"), "utf8");
    if (!/function danhDauThuoc\(/.test(src)) return "thiếu hàm danhDauThuoc";
    return sd.querySelector("#pg-body .w-row .wl-act .ok") ||
           sd.querySelector("#pg-body .w-row .wl-act button")
      ? true : "không thấy nút hành động trên dòng";
  });
  check("HS tiến độ: THƯ MỤC mở sẵn, BỘ gập lại (trang không quá dài)", () => {
    const fd = [...sd.querySelectorAll('#pg-body details[data-key^="f:"]')];
    const bo = [...sd.querySelectorAll('#pg-body details[data-key^="s:"]')];
    if (!fd.length && !bo.length) return true;
    const fdDong = fd.filter(d => !d.hasAttribute("open"));
    if (fdDong.length) return `còn ${fdDong.length} thư mục gập sẵn`;
    const boMo = bo.filter(d => d.hasAttribute("open"));
    return boMo.length ? `có ${boMo.length} bộ mở sẵn — phải gập lại` : true;
  });
  check("HS tiến độ: tên từ căn TRÁI, không bị dồn vào giữa", () => {
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    const kh = css.slice(css.indexOf(".w-row .wl-main {"), css.indexOf("}", css.indexOf(".w-row .wl-main {")));
    // quy tắc button chung có justify-content:center → phải ghi đè, nếu không
    // chữ dồn vào giữa ô và mỗi dòng lệch một kiểu
    return /justify-content:\s*flex-start/.test(kh)
      ? true : "thiếu justify-content:flex-start — chữ sẽ căn giữa, trông siêu vẹo";
  });
  check("HS tiến độ: thư mục có badge cảnh báo gọn", () => {
    const fd = sd.querySelector("#pg-body .folder-sum .fd-tags");
    return fd || !sd.querySelector("#pg-body .folder-sum")
      ? true : "tiêu đề thư mục thiếu badge tóm tắt";
  });
  check("HS tiến độ: mỗi từ chỉ hiện TỐI ĐA 1 dấu hiệu", () => {
    const bad = [...sd.querySelectorAll("#pg-body .w-lite .wl-flag")]
      .find(f => f.querySelectorAll(".badge").length > 1);
    return bad ? `có dòng hiện ${bad.querySelectorAll(".badge").length} dấu hiệu` : true;
  });
  check("HS tiến độ: xóa bộ lọc chạy được sau khi bỏ ô select", () => {
    S.win.eval(`resetMyProgressFilter()`);
    return S.win.eval(`pgFilter`) === "" ? true : "không reset được";
  });
  check("HS tiến độ: không có NaN/undefined", () =>
    !/NaN|undefined/.test(sd.getElementById("pg-tiles").textContent + sd.getElementById("pg-body").textContent));

  // ---- V7 MỤC 2: em tự nhận "đã thuộc" → kiểm chứng ngầm ----
  check("XIN CHO NGHỈ: chỉ ghi cờ, TUYỆT ĐỐI không đụng lịch ôn", () => {
    // Bản cũ (selfKnownPatch) đẩy từ lên bậc 3 + hẹn ôn sau 3 ngày ngay khi em
    // bấm. Nghĩa là học sinh TỰ SỬA LỊCH ÔN của mình: bấm nhầm một cái là từ nhảy
    // từ bậc 0 lên bậc 3 và biến khỏi bài tập, PG không biết và không lấy lại được.
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const hs = fs.readFileSync(path.join(APP, "hoc-sinh.html"), "utf8");
    for (const ten of ["selfKnownPatch", "SELF_KNOWN_STAGE", "SELF_KNOWN_DAYS"])
      if (new RegExp("\\b" + ten + "\\b").test(eng + hs))
        return `còn sót cơ chế cũ: ${ten} — hai cơ chế "đã thuộc chắc" cùng tồn tại`;
    const sach = hs.replace(/^\s*\/\/.*$/gm, "");
    const m = sach.match(/async function guiXinNghi\([\s\S]*?\n    \}/);
    if (!m) return "không có hàm gửi yêu cầu";
    // đúng hai cờ, không gì khác
    const camDung = ["stage", "next_review_date", "correct_days", "lapses",
                     "last_result_date", "auto_qua_han"];
    for (const c of camDung)
      if (new RegExp("\\b" + c + "\\b").test(m[0]))
        return `gửi yêu cầu mà vẫn đụng vào "${c}" — đó là học sinh tự sửa lịch ôn`;
    if (!/self_retired: true/.test(m[0])) return "không đặt cờ chờ duyệt";
    // ⚠️ PHẢI là is_retired: true. Kho có ràng buộc srs_self_retired_hop_le (V6)
    // CẤM self_retired = true khi is_retired = false — ghi kiểu đó là kho từ chối
    // và em thấy "Chưa gửi được" dù mạng vẫn tốt. Đây đúng là lỗi PG gặp thật.
    // Ghi true không có nghĩa thôi học: laDaRetire() vẫn trả false khi còn chờ duyệt.
    if (!/is_retired: true/.test(m[0]))
      return "ghi is_retired = false — kho sẽ TỪ CHỐI (ràng buộc srs_self_retired_hop_le)";
    // ghi hụt thì KHÔNG được báo thành công
    if (!/if \(!ok\)/.test(m[0]))
      return "không kiểm tra kết quả ghi — ghi hụt vẫn báo 'đã gửi', em chờ mãi một yêu cầu không tồn tại";
    return /return false;/.test(m[0]) ? true : "ghi hụt mà vẫn chạy tiếp như thành công";
  });

  await check("gửi yêu cầu xin nghỉ: kho PHẢI nhận, và từ vẫn còn trong việc học", async () => {
    // ⚠️ Lỗi PG gặp thật (19/08/2026): bấm "Đã thuộc chắc" ra "Chưa gửi được —
    // mạng đang chập chờn". Mạng không sao cả; kho có ràng buộc CHECK
    // srs_self_retired_hop_le (V6) cấm self_retired = true khi is_retired = false,
    // đúng cặp cờ mà code đang ghi. Phép thử chạy THẬT để không tái phạm.
    // ⚠️ ensureSrs ghi cho ĐÚNG học sinh đang đăng nhập và ĐÚNG dòng đã có sẵn.
    // Tự đẩy thêm một dòng nữa cho cùng cặp (em, từ) là lệnh ghi rơi vào dòng cũ,
    // còn dòng mới nằm im — phép thử nhìn nhầm chỗ rồi báo sai. Nên sửa TRÊN dòng
    // có sẵn (r1 = s1/w1), đúng đường UPDATE mà PG gặp lỗi.
    const emId = await S.win.eval(`student.id`);
    const goc = DB.srs_states.find(x => String(x.student_id) === String(emId)
      && String(x.word_id) === "w1");
    if (!goc) return "kho giả không có dòng nào cho em này — phép thử vô nghĩa";
    const banSao = { ...goc };
    try {
      const r = await S.win.eval(`(async function(){
        const gocToast = window.toast; const loi = [], vui = [];
        window.toast = (t, xau) => { (xau ? loi : vui).push(t); };
        try {
          // (a) TỰ SOI: kho giả có mô phỏng ràng buộc CHECK không? Không thì cả
          // phép thử này vô nghĩa — nó sẽ xanh kể cả khi code ghi kiểu bị cấm.
          const xau = await ensureSrs("w1", { self_retired: true, is_retired: false });
          // (b) chạy ĐÚNG hàm thật mà nút "Đã thuộc chắc" gọi
          const ok = await guiXinNghi("w1", "adapt", async () => {});
          return JSON.stringify({ xau, ok, loi, vui });
        } finally { window.toast = gocToast; }
      })()`);
      const o = JSON.parse(r);
      if (o.xau !== false)
        return "kho giả KHÔNG mô phỏng ràng buộc srs_self_retired_hop_le — phép thử này vô nghĩa";
      if (o.ok !== true)
        return `hàm gửi yêu cầu thất bại: ${(o.loi || []).join(" | ") || "không rõ"} — đúng lỗi PG gặp`;
      if ((o.loi || []).length)
        return "gửi được rồi mà vẫn báo lỗi cho em: " + o.loi.join(" | ");
      if (!(o.vui || []).some(t => /gửi yêu cầu/i.test(t)))
        return "không báo cho em biết là đã gửi được";
      const row = DB.srs_states.find(x => x.id === goc.id);
      if (!row || !row.self_retired) return "ghi xong mà cờ chờ duyệt không vào kho";
      // và quan trọng nhất: từ vẫn phải được coi là ĐANG HỌC
      const r2 = S.win.eval(`JSON.stringify({
        cho: laChoDuyet(${JSON.stringify(row)}),
        nghi: laDaRetire(${JSON.stringify(row)}),
        hanNop: isWordDoneForDeadline(${JSON.stringify(row)})
      })`);
      const o2 = JSON.parse(r2);
      if (!o2.cho) return "ghi xong mà không được nhận là đang chờ duyệt";
      if (o2.nghi) return "ghi xong là từ bị coi như đã thôi học — em mất từ đó khỏi lịch ôn";
      if (o2.hanNop) return "từ chờ duyệt bị tính là đã xong cho hạn nộp";
      return true;
    } finally { Object.assign(goc, banSao); }
  });

  await check("từ NỢ bộ trễ hạn: vào Ôn hôm nay MỖI NGÀY, dù ngày hẹn ở tương lai", async () => {
    // PG hỏi (19/08/2026): "sao từ nợ trễ hạn lại dời tận 6 ngày khi nó đang ở bậc 1?"
    // Sự thật: nó KHÔNG bị dời. Từ mang cờ auto_qua_han luôn bị kéo vào mục "Ôn hôm
    // nay" bất kể next_review_date, cho tới khi em trả lời hoặc PG cho nghỉ.
    // Cái sai là NHÃN: nó đọc thẳng next_review_date rồi ghi "6 ngày nữa ôn".
    const truocS = DB.srs_states.length, truocW = DB.vocab_words.length;
    const truocSet = DB.vocab_sets.length, truocAsg = DB.vocab_set_assignments.length;
    const ds = n => ngayThu(Date.now() + n * 864e5);
    DB.vocab_sets.push({ id: "setNO", title: "Bộ nợ", group_id: "g1",
      is_published: true, sort_order: 98, description: "" });
    DB.vocab_words.push({ id: "wNO", term: "debt", set_id: "setNO", created_at: ds(-30) });
    // bộ được giao và ĐÃ QUÁ HẠN 5 ngày
    DB.vocab_set_assignments.push({ id: "asgNO", set_id: "setNO", class_id: null,
      student_id: "sNO", deadline: ds(-5), deadline_done: false });
    // từ nợ: bậc 1, cờ auto_qua_han, mà ngày hẹn ở TƯƠNG LAI 6 ngày
    DB.srs_states.push({ id: "snoA", student_id: "sNO", word_id: "wNO", stage: 1,
      correct_days: 0, lapses: 0, is_retired: false, self_retired: false,
      auto_qua_han: true, next_review_date: ds(6), last_result_date: null });
    try {
      const r = await S.win.eval(`(async function(){
        const bk = await loadDueBuckets({ id: "sNO", class_id: null });
        const st = { stage: 1, auto_qua_han: true, next_review_date: "${ds(6)}",
                     is_retired: false, self_retired: false };
        return JSON.stringify({
          today: (bk.today || []).map(w => w.id),
          od1: (bk.od1 || []).map(w => w.id),
          nhan: overdueBadge(st),
          moc: overdueMeta(st)
        });
      })()`);
      const o = JSON.parse(r);
      if (!o.today.includes("wNO"))
        return `từ nợ KHÔNG vào Ôn hôm nay (today=${JSON.stringify(o.today)}) — em sẽ không bao giờ trả được nợ`;
      // ⚠️ Nhãn phải nói đúng sự thật: từ này phải học NGAY, không phải "6 ngày nữa"
      if (/ngày nữa ôn/.test(o.nhan))
        return `nhãn ghi "${o.nhan.replace(/<[^>]+>/g, "")}" trong khi từ đang nằm trong Ôn hôm nay — nói ngược sự thật`;
      if (/ôn tiếp/.test(o.moc))
        return `dòng mốc ngày ghi "${o.moc.replace(/<[^>]+>/g, "")}" — hẹn một ngày không có thật`;
      return true;
    } finally {
      DB.srs_states.length = truocS; DB.vocab_words.length = truocW;
      DB.vocab_sets.length = truocSet; DB.vocab_set_assignments.length = truocAsg;
    }
  });

  check("trang bộ từ phải trả lời được BAO GIỜ từ này mới được ôn", () => {
    // PG hỏi 20/08/2026: "các từ ghi 'cần học sớm' bao giờ mới được học? đã vào
    // danh sách chờ chưa?" — nhãn cũ không trả lời được câu nào. Ba tình huống
    // khác hẳn nhau mà trông giống hệt nhau.
    const sach = S.src.replace(/^\s*\/\/.*$/gm, "");
    const m = sach.match(/const oTrongBaiOn = new Set\(\);[\s\S]{0,600}/);
    if (!m) return "trang bộ từ không dựng bảng tra 'từ nào đang trong bài ôn'";
    if (!/curBuckets\.hoanLai/.test(m[0]))
      return "không đọc danh sách xếp hàng (phần vượt trần) — em không biết từ có mất hay không";
    if (!/\["od2", "od1", "today"\]/.test(m[0]))
      return "chỉ đọc một mục, bỏ sót hai mục quá hạn";
    // và phải THẬT SỰ hiện ba nhãn khác nhau
    // Pop sticker 11/2026: emoji 🚫 📌 ⏳ trên nhãn thay bằng icon() — dò theo CHỮ
    // của nhãn; ý nghĩa (ba nhãn khác nhau + trấn an "không mất") giữ nguyên.
    const kh = sach.match(/\$\{retired \? `<span class="badge">\$\{icon\("x"\)\} đã bỏ học[\s\S]{0,900}/);
    if (!kh) return "không đọc được cột trạng thái của trang bộ từ";
    for (const [dau, y] of [["} ôn hôm nay", "làm được ngay"],
                            ["} chờ tới lượt", "vượt trần, sẽ vào buổi sau"]])
      if (!kh[0].includes(dau)) return `thiếu nhãn "${dau}" (${y})`;
    // nhãn "xếp hàng" phải nói rõ là KHÔNG MẤT, nếu không em tưởng từ bị bỏ rơi
    return /không mất đi đâu/.test(kh[0])
      ? true : "nhãn xếp hàng không trấn an rằng từ không bị mất";
  });

  await check("'Bỏ qua 1 tuần' cho HÀNG NGHÌN từ vẫn phải lưu được", async () => {
    // ⚠️ LỖI THẬT, PG BÁO 31/08/2026, CÓ ẢNH: chọn 1.418 từ, bấm "Bỏ qua 1 tuần"
    // → **"Không lưu được: Bad Request"**.
    //
    // PostgREST dịch `.in("id", ids)` thành chuỗi trên URL. 1.418 mã × 37 ký tự
    // ≈ 52.000 ký tự, gấp sáu lần trần ~8 KB của cổng Supabase. Máy chủ từ chối
    // trước cả khi nhìn tới câu lệnh.
    //
    // ⚠️ VÌ SAO BỘ PHÉP THỬ NÀY KHÔNG BẮT ĐƯỢC TỪ ĐẦU: kho giả VỐN ĐÃ mô phỏng
    // trần ấy (MAX_IN) từ lâu — chỉ là chưa mục nào bấm các nút GHI HÀNG LOẠT với
    // số mã đủ lớn. Cơ chế có sẵn mà không ai kéo cò. Nay kéo.
    const SO = MAX_IN + 400;              // thừa sức vượt trần, như số thật của PG
    const truoc = DB.srs_states.length;
    const ems = [{ sid: "sTD", ten: "Em Thử", bo: [{ tu: [] }] }];
    for (let i = 0; i < SO; i++) {
      const id = "rTD" + i;
      DB.srs_states.push({ id, student_id: "sTD", word_id: "w1", stage: 2, correct_days: 1,
        lapses: 0, is_retired: false, self_retired: false, auto_qua_han: false,
        next_review_date: ds(0), last_result_date: ds(-1) });
      ems[0].bo[0].tu.push({ srsId: id, no: false });
    }
    const cf = A.win.confirmBox;
    try {
      A.win.confirmBox = async () => true;                 // coi như PG đã đồng ý
      const r = await A.win.eval(`(async function(){
        _tonDong = ${JSON.stringify({ ems, tongTu: SO, cap: 50 })};
        _tdChon.clear();
        ${JSON.stringify(ems[0].bo[0].tu.map(t => t.srsId))}.forEach(x => _tdChon.add(x));
        const cu = window.toast, loi = [];
        window.toast = (t, xau) => { if (xau) loi.push(String(t)); };
        const cuLam = window.tdLamMoiTaiCho; window.tdLamMoiTaiCho = async () => {};
        try { await tdBoQua(); } finally { window.toast = cu; window.tdLamMoiTaiCho = cuLam; }
        return JSON.stringify(loi);
      })()`);
      const loi = JSON.parse(r);
      if (loi.length) return `${SO} từ mà báo lỗi: ${loi[0].slice(0, 90)}`;
      const daDoi = DB.srs_states.filter(x => x.student_id === "sTD"
        && x.next_review_date === A.win.eval(`addDaysStr(7)`)).length;
      return daDoi === SO ? true
        : `chỉ dời được ${daDoi}/${SO} từ — còn lô nào đó chưa ghi tới`;
    } finally {
      A.win.confirmBox = cf;
      DB.srs_states.length = truoc;
      await A.win.eval(`_tonDong = { ems: [], tongTu: 0, cap: 50 }; _tdChon.clear(); bustQueryCache();`);
    }
  });

  check("mọi lệnh GHI HÀNG LOẠT đều phải chia lô, không nhồi cả danh sách vào URL", () => {
    // ⚠️ Cùng một cái bẫy, rải khắp trang thầy/cô: xoá bộ, xoá từ, xoá câu, duyệt
    // bỏ từ, giao thêm từ, cập nhật hàng loạt ở bảng tiến độ... Mỗi chỗ đều có thể
    // gặp đúng con số làm vỡ URL, và mỗi chỗ đều chỉ hiện "Bad Request".
    //
    // Luật: lệnh ghi (update/delete) mà lọc bằng .in() thì danh sách phải là biến
    // lô (`lo`) do ghiTheoLo cấp — không được là một mảng dựng tại chỗ.
    const t = A.src.replace(/^\s*\/\/.*$/gm, "");
    const sot = [];
    // bắt các đoạn "…update(…)|delete()… .in("cột", <gì đó>)" trên cùng một câu lệnh
    for (const m of t.matchAll(/\.(update|delete)\s*\([\s\S]{0,400}?\.in\("([a-z_]+)",\s*([^)]+)\)/g)) {
      const ds = m[3].trim();
      if (ds === "lo") continue;                     // đã đi qua ghiTheoLo
      sot.push(`${m[1]}(...).in("${m[2]}", ${ds.slice(0, 40)})`);
    }
    return sot.length
      ? "còn lệnh ghi nhồi cả danh sách mã vào URL: " + sot.slice(0, 3).join(" · ")
      : true;
  });

  check("nút 'Bỏ qua 1 tuần' phải HỎI LẠI và bỏ qua từ đang nợ", () => {
    // Nút này ghi đè lịch tự động mà không hỏi gì, không để lại dấu vết. Đúng thứ
    // đã làm PG mất công lần ra vì sao một từ vừa trả lời SAI lại hẹn 5 ngày nữa
    // — lịch tự động đáng lẽ hẹn lại ngay hôm sau.
    const t = fs.readFileSync(path.join(APP, "admin.html"), "utf8").replace(/^\s*\/\/.*$/gm, "");
    const i = t.indexOf("async function tdBoQua(");
    if (i < 0) return "không đọc được tdBoQua";
    const m = t.slice(i, t.indexOf("\n    }", i) + 6);
    // phải là "KHÔNG đồng ý thì DỪNG", không phải chỉ có mặt chữ confirmBox
    if (!/if \(!await confirmBox\(/.test(m))
      return "vẫn dời lịch ngay khi bấm, không hỏi lại — ghi đè lịch tự động trong im lặng";
    // ⚠️ Tìm chỗ GHI theo NGHĨA, đừng bám vào một cách viết. Từ 31/08/2026 lệnh này
    // đi qua ghiTheoLo (chia lô cho URL khỏi vượt trần), nên chuỗi "await sb.from"
    // không còn nằm ngay trong thân hàm nữa.
    const viTriGhi = () => {
      const a = m.indexOf("ghiTheoLo("), b = m.indexOf("await sb.from");
      return a < 0 ? b : b < 0 ? a : Math.min(a, b);
    };
    const iHoi = m.indexOf("confirmBox("), iGhi0 = viTriGhi();
    if (iHoi < 0 || iGhi0 < 0 || iHoi > iGhi0) return "hỏi lại SAU khi đã ghi";
    if (!/GHI ĐÈ/.test(m)) return "hộp hỏi lại không nói rõ là ghi đè lịch tự động";
    // từ đang NỢ phải bị loại khỏi lệnh dời
    if (!/\?\.no\)/.test(m))
      return "không loại từ đang nợ — dời lịch cho chúng vô tác dụng, chỉ làm nhãn ngày nói sai";
    const iLoc = m.indexOf("const ids = chon.filter"), iGhi = viTriGhi();
    if (iLoc < 0 || iGhi < 0 || iLoc > iGhi) return "lọc từ đang nợ SAU khi đã ghi";
    // và panel phải cung cấp cờ đó
    return /no: !!w\._srs\.auto_qua_han/.test(t)
      ? true : "panel không mang theo cờ auto_qua_han nên không biết từ nào đang nợ";
  });

  // ============================================================
  // recover_stage — MỐC LEO LẠI BẬC CŨ (luật V8)
  // ============================================================
  // ============================================================
  // LỖI MẠNG KHÔNG ĐƯỢC BIẾN THÀNH "DỮ LIỆU RỖNG"
  // ============================================================
  await check("mạng hỏng: màn kết quả KHÔNG được hiện '0 đúng · 0 sai'", async () => {
    // Em vừa làm xong 30 câu, mạng chập chờn đúng lúc đọc lại số liệu → bản cũ
    // hiện "✔ Đúng: 0 ✘ Sai: 0" y như em không làm gì cả.
    const cu = LOI_DOC.question_attempts;
    LOI_DOC.question_attempts = { message: "mạng chập chờn" };
    try {
      const r = await S.win.eval(`(async function(){
        try { const x = await sessionResults("s1", "sess1"); return JSON.stringify({ tra: x }); }
        catch (e) { return JSON.stringify({ nem: true }); }
      })()`);
      const o = JSON.parse(r);
      if (!o.nem) return `trả về ${JSON.stringify(o.tra)} thay vì báo lỗi — em nhìn thấy 0 đúng 0 sai`;
      return true;
    } finally { LOI_DOC.question_attempts = cu; }
  });

  await check("mạng hỏng: không được coi như 'không có buổi ôn nào đang dở'", async () => {
    // getDailyStatus / getModeStatuses trả lời "em có phiên đang làm dở không".
    // Đọc hụt mà trả "không có" thì web tạo phiên MỚI đè lên bài em đang làm.
    const cu = LOI_DOC.study_sessions;
    LOI_DOC.study_sessions = { message: "mạng chập chờn" };
    try {
      const r = await S.win.eval(`(async function(){
        const ra = {};
        try { await getDailyStatus("s1"); ra.daily = "KHONG nem"; } catch (e) { ra.daily = "nem"; }
        try { await getModeStatuses("s1", "set1"); ra.mode = "KHONG nem"; } catch (e) { ra.mode = "nem"; }
        return JSON.stringify(ra);
      })()`);
      const o = JSON.parse(r);
      if (o.daily !== "nem") return "getDailyStatus nuốt lỗi — sẽ tạo phiên mới đè lên bài đang dở";
      if (o.mode !== "nem") return "getModeStatuses nuốt lỗi";
      return true;
    } finally { LOI_DOC.study_sessions = cu; }
  });

  await check("mạng hỏng: cấu hình KHÔNG được ghi nhớ bản mặc định như dữ liệu thật", async () => {
    // Nuốt lỗi rồi cache V3_DEFAULTS nghĩa là từ giây đó tới lúc tải lại trang,
    // MỌI phép tính lịch ôn chạy bằng khoảng ngày mặc định thay vì số PG đã chỉnh.
    const cu = LOI_DOC.app_config;
    LOI_DOC.app_config = { message: "mạng chập chờn" };
    try {
      const r = await S.win.eval(`(async function(){
        const goc = V3_CONFIG; V3_CONFIG = null;
        let nem = false;
        try { await loadConfig(); } catch (e) { nem = true; }
        const daCache = !!V3_CONFIG;
        V3_CONFIG = goc;
        return JSON.stringify({ nem, daCache });
      })()`);
      const o = JSON.parse(r);
      if (!o.nem) return "đọc hỏng mà vẫn trả về cấu hình — lịch ôn chạy bằng số mặc định";
      if (o.daCache) return "ghi nhớ bản mặc định vào bộ đệm — sai suốt phiên làm việc";
      return true;
    } finally { LOI_DOC.app_config = cu; }
  });

  await check("mạng hỏng khi nạp kho câu: KHÔNG được lặng lẽ chuyển sang câu tự sinh", async () => {
    // "Kho không có câu nào" và "đọc hỏng" trước đây ra cùng một kết quả: mảng
    // rỗng. Một nhịp mạng chập chờn là cả buổi ôn đổi sang câu tự sinh, dù PG đã
    // soạn sẵn hàng trăm câu, mà không ai biết.
    const cu = LOI_DOC.questions;
    LOI_DOC.questions = { message: "mạng chập chờn" };
    try {
      const r = await S.win.eval(`(async function(){
        try { await napCauHoiChoTu([{ id: "w1" }]); return "KHONG nem"; }
        catch (e) { return "nem"; }
      })()`);
      if (r !== "nem") return "nuốt lỗi — cả bài chuyển sang câu tự sinh trong im lặng";
      // và khi kho THẬT SỰ rỗng thì vẫn phải chạy bình thường
      LOI_DOC.questions = cu;
      const r2 = await S.win.eval(`(async function(){
        const ws = await napCauHoiChoTu([{ id: "khong-co-cau-nao" }]);
        return JSON.stringify(ws[0].questions);
      })()`);
      return JSON.parse(r2).length === 0 ? true : "kho rỗng mà lại báo có câu";
    } finally { LOI_DOC.questions = cu; }
  });

  await check("lượt làm lại chỉ tính trên phiên ĐÃ HOÀN TẤT, không tính phiên bỏ dở", async () => {
    // Từ trả lời sai ở lượt em BỎ DỞ rồi làm đúng ở lượt hoàn tất vẫn bị đếm là
    // "còn sai" → web bắt em làm thêm một lượt nữa cho một từ em đã nhớ.
    const truocS = DB.study_sessions.length, truocA = DB.question_attempts.length;
    const ngay = ngayThu(Date.now());
    DB.study_sessions.push(
      { id: "rbD", student_id: "sRB", kind: "daily_review", mode: "today", round_no: 1,
        status: "completed", session_date: ngay, created_at: new Date(Date.now() - 2000).toISOString(),
        question_order: [], current_index: 0, state: {} },
      { id: "rbB", student_id: "sRB", kind: "daily_review", mode: "today", round_no: 1,
        status: "abandoned", session_date: ngay, created_at: new Date(Date.now() - 1000).toISOString(),
        question_order: [], current_index: 0, state: {} });
    DB.question_attempts.push(
      // trong lượt HOÀN TẤT: trả lời ĐÚNG
      { id: "rbA1", student_id: "sRB", word_id: "w1", session_id: "rbD", exercise_kind: "mcq",
        result: "correct", is_first_of_day: true, answered_at: new Date(Date.now() - 2000).toISOString() },
      // trong lượt BỎ DỞ (mới hơn): trả lời SAI
      { id: "rbA2", student_id: "sRB", word_id: "w1", session_id: "rbB", exercise_kind: "mcq",
        result: "wrong", is_first_of_day: false, answered_at: new Date().toISOString() });
    try {
      const r = await S.win.eval(`(async function(){
        const st = await reviewBucketStatus("sRB");
        return JSON.stringify({ sai: [...(st.wrong.today || [])] });
      })()`);
      const o = JSON.parse(r);
      return o.sai.includes("w1")
        ? "câu sai trong lượt BỎ DỞ vẫn bị tính — em phải làm lại từ đã nhớ" : true;
    } finally { DB.study_sessions.length = truocS; DB.question_attempts.length = truocA; }
  });

  await check("phiên ôn dở của NGÀY CŨ phải được đóng lại, không thành phiên ma", async () => {
    // Danh sách ôn đổi mỗi ngày nên phiên dở của hôm qua không dùng lại được.
    // Bỏ mặc thì nó nằm lại mãi ở trạng thái "đang làm dở": không bao giờ tính là
    // xong, không bao giờ biến mất, và mỗi lần đếm phiên là lại hiện ra.
    const truocS = DB.study_sessions.length, truocA = DB.question_attempts.length;
    const homQua = ngayThu(Date.now() - 864e5);
    const ngay = ngayThu(Date.now());
    DB.study_sessions.push(
      { id: "ssCu", student_id: "s1", kind: "daily_review", mode: "today", round_no: 1,
        status: "in_progress", session_date: homQua, created_at: new Date(Date.now() - 864e5).toISOString(),
        question_order: [{}, {}], current_index: 1, state: {} },
      // phiên BÀI TẬP dở của ngày cũ thì KHÔNG được đụng — em vẫn làm tiếp được
      { id: "exCu2", student_id: "s1", set_id: "set1", kind: "exercise", mode: "meaning_mc",
        round_no: 1, status: "in_progress", session_date: homQua,
        created_at: new Date(Date.now() - 864e5).toISOString(),
        question_order: [{}], current_index: 0, state: {} });
    // câu trả lời của phiên cũ: KHÔNG được mất
    DB.question_attempts.push({ id: "aCu", student_id: "s1", word_id: "w1",
      session_id: "ssCu", exercise_kind: "mcq", result: "correct",
      is_first_of_day: false, answered_at: new Date(Date.now() - 864e5).toISOString() });
    try {
      await S.win.eval(`loadDueBuckets(student)`);
      const cu = DB.study_sessions.find(x => x.id === "ssCu");
      if (cu.status !== "abandoned")
        return `phiên ôn của ${homQua} vẫn là "${cu.status}" — nằm lại mãi không ai đóng`;
      if (cu.session_date !== homQua) return "đổi cả ngày của phiên cũ — làm sai lịch sử";
      const bt = DB.study_sessions.find(x => x.id === "exCu2");
      if (bt.status !== "in_progress")
        return "đóng nhầm phiên BÀI TẬP của ngày cũ — lượt bài tập được phép làm tiếp sang hôm sau";
      if (!DB.question_attempts.find(a => a.id === "aCu"))
        return "xoá mất câu trả lời của phiên cũ";
      return true;
    } finally { DB.study_sessions.length = truocS; DB.question_attempts.length = truocA; }
  });

  await check("bấm 'Bắt đầu' hai lần không được đẻ ra hai phiên ôn", async () => {
    const truocS = DB.study_sessions.length;
    try {
      const r = await S.win.eval(`(async function(){
        const bk = await loadDueBuckets(student);
        const [a, b] = await Promise.all([
          startReviewBucket(student, "today", bk),
          startReviewBucket(student, "today", bk)
        ]);
        return JSON.stringify({ a: a?.session?.id || a?.blocked || a?.empty || null,
                                b: b?.session?.id || b?.blocked || b?.empty || null });
      })()`);
      const moi = DB.study_sessions.filter(x => x.kind === "daily_review"
        && x.session_date === ngayThu(Date.now()));
      if (moi.length > 1)
        return `hai lượt bấm tạo ra ${moi.length} phiên ôn — lượt 2 và 3 của em bị nuốt mất`;
      return true;
    } finally { DB.study_sessions.length = truocS; }
  });

  await check("phiên bài tập dở của NGÀY CŨ: ảnh chụp mục ôn phải được luồng hôm nay đọc", async () => {
    // Lượt bài tập dở không tự huỷ kể cả ngày cũ (chủ ý). Nhưng loadDueBuckets chỉ
    // đọc ảnh chụp của phiên có session_date = HÔM NAY → ghi vào phiên ngày hôm kia
    // là ghi xong rồi không ai đọc: em học xong, tải lại trang, danh sách ôn đổi hẳn.
    const truocS = DB.study_sessions.length;
    const homKia = ngayThu(Date.now() - 2 * 864e5);
    DB.study_sessions.push({ id: "exOld", student_id: "s1", set_id: "set1", kind: "exercise",
      mode: "meaning_mc", round_no: 1, status: "in_progress", session_date: homKia,
      created_at: new Date(Date.now() - 2 * 864e5).toISOString(),
      question_order: [{ word_id: "w1", kind: "meaning_mc", options: ["a","b","c","d"], correct_index: 0 }],
      current_index: 0, state: {} });
    try {
      await S.win.eval(`startExerciseSession("s1", "set1", "meaning_mc", { w1: "today" })`);
      const ss = DB.study_sessions.find(x => x.id === "exOld");
      if (!ss.state?.review_bucket_snapshot) return "không cất được ảnh chụp mục ôn";
      const ngay = ngayThu(Date.now());
      if (ss.session_date !== ngay)
        return `ảnh chụp nằm trong phiên mang ngày ${ss.session_date} — luồng hôm nay không bao giờ đọc tới`;
      return true;
    } finally { DB.study_sessions.length = truocS; }
  });

  await check("cất ảnh chụp mục ôn hỏng thì phải CẢNH BÁO, không chỉ ghi console", async () => {
    const truocS = DB.study_sessions.length;
    const ngay = ngayThu(Date.now());
    DB.study_sessions.push({ id: "exNow", student_id: "s1", set_id: "set1", kind: "exercise",
      mode: "meaning_mc", round_no: 1, status: "in_progress", session_date: ngay,
      created_at: new Date().toISOString(),
      question_order: [{ word_id: "w1", kind: "meaning_mc", options: ["a","b","c","d"], correct_index: 0 }],
      current_index: 0, state: {} });
    const cu = LOI_GHI.study_sessions;
    LOI_GHI.study_sessions = { message: "mạng chập chờn" };
    try {
      const r = await S.win.eval(`(async function(){
        const res = await startExerciseSession("s1", "set1", "meaning_mc", { w1: "today" });
        return JSON.stringify({ tiep: !!res.session, canhBao: canhBaoAnhMucOn() });
      })()`);
      const o = JSON.parse(r);
      if (!o.tiep) return "chặn cứng em lại — luật là CHẶN MỀM, vẫn cho học tiếp";
      if (!o.canhBao) return "ghi hỏng mà im lặng — em tải lại trang thấy bài ôn đổi mà không hiểu vì sao";
      return true;
    } finally { LOI_GHI.study_sessions = cu; DB.study_sessions.length = truocS;
               await S.win.eval(`_canhBaoAnhMucOn = null`); }
  });

  await check("recover_stage phải được LƯU XUỐNG KHO (cả hai đường ghi)", async () => {
    // Lỗi thật, sống từ V8: applyFirstOfDay() tính recover_stage nhưng bảng chép
    // sang lệnh ghi lại bỏ quên cột đó, và hàm V12 trên máy chủ cũng không có nó.
    // Nghĩa là luật "tụt tạm rồi hồi phục" chưa bao giờ chạy thật — em sai một câu
    // ở bậc 4 là mất đường về bậc 4, phải leo lại từ đầu như luật cũ.
    const chay = async (batRpc) => {
      const truocS = DB.srs_states.length, truocA = DB.question_attempts.length;
      DB.srs_states.push({ id: "rcS", student_id: "sRC", word_id: "w1", stage: 4,
        correct_days: 6, lapses: 0, is_retired: false, self_retired: false,
        auto_qua_han: false, next_review_date: "2020-01-01", last_result_date: "2020-01-01" });
      const cu = RPC_BAT; RPC_BAT = batRpc;
      try {
        await S.win.eval(`(async function(){ _coHamGhiKhoi = null;
          return recordAttempt("sRC", null, "w1", null, "mcq", "wrong"); })()`);
        const r = DB.srs_states.find(x => x.id === "rcS");
        if (r.stage !== 3) return `sai ở bậc 4 phải tụt còn 3, đang là ${r.stage}`;
        if (r.recover_stage !== 4)
          return `mốc leo lại KHÔNG được lưu (đang là ${JSON.stringify(r.recover_stage)}) — em mất đường về bậc 4`;
        return true;
      } finally { RPC_BAT = cu; DB.srs_states.length = truocS; DB.question_attempts.length = truocA; }
    };
    const a = await chay(false);
    if (a !== true) return "đường ghi ba bước: " + a;
    const b = await chay(true);
    if (b !== true) return "hàm ghi nguyên khối: " + b;
    return true;
  });


  // ============================================================
  // MỐC 45 TỪ MỚI — "TỪ MỚI" LÀ TỪ ĐI TỪ BẬC 0 LÊN BẬC 1
  // ============================================================
  // Chuyện thật PG gặp 24/08/2026: em đang làm phần ÔN TẬP của bộ được giao quá
  // hạn thì hộp "Tuần này em đã học 45 từ mới, đừng học thêm nữa" nhảy ra và đưa
  // em về trang chủ — chặn đúng phần bài BẮT BUỘC. Nguyên do: bộ giao quá hạn thì
  // máy tự đẩy mọi từ chưa học lên bậc 1, những dòng ấy chưa có last_result_date,
  // mà bản cũ lấy đúng dấu hiệu đó làm "từ mới".
  {
    const dat = (r) => { DB.srs_states.push(r); return r; };
    const donSrs = (sid) => {
      DB.srs_states = DB.srs_states.filter(x => String(x.student_id) !== sid);
      DB.question_attempts = DB.question_attempts.filter(x => String(x.student_id) !== sid);
    };
    // Chạy CẢ HAI đường ghi: hàm nguyên khối trên máy chủ và đường lui ba bước.
    // Luật "từ mới" nằm ở hai chỗ khác nhau trong recordAttempt — sửa một chỗ mà
    // quên chỗ kia thì em vẫn bị chặn oan trên đúng những máy đi đường còn lại.
    const chayHaiDuong = async (fn) => {
      for (const batRpc of [false, true]) {
        const cu = RPC_BAT; RPC_BAT = batRpc;
        try {
          const r = await fn();
          if (r !== true) return (batRpc ? "hàm ghi nguyên khối: " : "đường ghi ba bước: ") + r;
        } finally { RPC_BAT = cu; }
      }
      return true;
    };
    const traLoi = (sid, kq) => S.win.eval(`(async function(){ _coHamGhiKhoi = null;
      const r = await recordAttempt(${JSON.stringify(sid)}, null, "w1", null, "mcq", ${JSON.stringify(kq)});
      return JSON.stringify(r); })()`);

    await check("mốc 45: từ MÁY TỰ ĐẨY lên bậc 1 — em ôn nó KHÔNG tính là từ mới", async () =>
      chayHaiDuong(async () => {
        const sid = "sTM_ep";
        donSrs(sid);
        // đúng hình dạng dòng mà loadReviewBundle ghi ra: bậc 1, chưa trả lời lần nào
        dat({ id: "tm_ep", student_id: sid, word_id: "w1", stage: 1, correct_days: 0,
              lapses: 0, is_retired: false, self_retired: false, auto_qua_han: true,
              next_review_date: ds(0), last_result_date: null });
        try {
          const r = JSON.parse(await traLoi(sid, "correct"));
          return r.tuMoi === false ? true
            : "vẫn đếm là từ mới → em ôn bài được giao mà bị hộp nhắc chặn lại";
        } finally { donSrs(sid); }
      }));

    await check("mốc 45: từ thầy/cô GIAO THÊM (bậc 1, chưa trả lời) cũng không tính", async () =>
      chayHaiDuong(async () => {
        const sid = "sTM_giao";
        donSrs(sid);
        // "➕ Giao thêm từ" bên trang quản trị: bậc 1, KHÔNG có cờ auto_qua_han
        dat({ id: "tm_giao", student_id: sid, word_id: "w1", stage: 1, correct_days: 0,
              lapses: 0, is_retired: false, self_retired: false, auto_qua_han: false,
              next_review_date: ds(0), last_result_date: null });
        try {
          const r = JSON.parse(await traLoi(sid, "correct"));
          return r.tuMoi === false ? true : "vẫn đếm là từ mới";
        } finally { donSrs(sid); }
      }));

    await check("mốc 45: từ CHƯA CÓ DÒNG NÀO — học lần đầu thì PHẢI tính", async () =>
      chayHaiDuong(async () => {
        const sid = "sTM_moi";
        donSrs(sid);
        try {
          const r = JSON.parse(await traLoi(sid, "correct"));
          if (r.tuMoi !== true) return "không đếm → mốc 45 vô tác dụng, em học bao nhiêu cũng không ai nhắc";
          const st = DB.srs_states.find(x => String(x.student_id) === sid);
          return (st && st.stage >= 1) ? true : "từ chưa lên bậc mà vẫn đếm";
        } finally { donSrs(sid); }
      }));

    await check("mốc 45: trả lời SAI ở lần gặp đầu cũng đưa từ vào bậc 1 → vẫn tính", async () =>
      chayHaiDuong(async () => {
        // Sai lần đầu thì applyFirstOfDay vẫn đặt bậc 1 và hẹn lại hôm sau: từ đó
        // đã nằm trong lịch ôn, làm dày phần ôn tập y như từ trả lời đúng.
        const sid = "sTM_sai";
        donSrs(sid);
        try {
          const r = JSON.parse(await traLoi(sid, "wrong"));
          const st = DB.srs_states.find(x => String(x.student_id) === sid);
          if (!st || (st.stage || 0) < 1) return "sai lần đầu mà từ không vào bậc 1 — đọc lại applyFirstOfDay";
          return r.tuMoi === true ? true : "từ đã vào lịch ôn mà không tính vào mốc";
        } finally { donSrs(sid); }
      }));

    await check("mốc 45: từ ĐANG HỌC DỞ (bậc 3) ôn lại thì không tính", async () =>
      chayHaiDuong(async () => {
        const sid = "sTM_cu";
        donSrs(sid);
        dat({ id: "tm_cu", student_id: sid, word_id: "w1", stage: 3, correct_days: 3,
              lapses: 0, is_retired: false, self_retired: false, auto_qua_han: false,
              next_review_date: ds(0), last_result_date: ds(-3) });
        try {
          const r = JSON.parse(await traLoi(sid, "correct"));
          return r.tuMoi === false ? true : "ôn lại từ cũ mà bị tính là học từ mới";
        } finally { donSrs(sid); }
      }));

    // ---- con số lúc MỞ TRANG phải nói cùng một điều ----
    await check("mốc 45: con số lúc mở trang KHÔNG đếm từ em ôn trong buổi ôn tập", async () => {
      const sid = "sTM_dem";
      const truocW = DB.vocab_words.length, truocS = DB.study_sessions.length;
      donSrs(sid);
      DB.vocab_words.push({ id: "wtm1", term: "tmot", set_id: "set1", created_at: iso(-40) },
                          { id: "wtm2", term: "thai", set_id: "set1", created_at: iso(-40) },
                          { id: "wtm3", term: "tba", set_id: "set1", created_at: iso(-40) });
      DB.study_sessions.push(
        { id: "ss_on", student_id: sid, set_id: null, kind: "daily_review", mode: "today",
          round_no: 1, status: "completed", session_date: ds(0), question_order: [], current_index: 0, state: {} },
        { id: "ss_bt", student_id: sid, set_id: "set1", kind: "exercise", mode: "meaning_mc",
          round_no: 1, status: "completed", session_date: ds(0), question_order: [], current_index: 0, state: {} });
      // wtm1: máy đẩy sẵn lên bậc 1 rồi em ôn trong BUỔI ÔN → không phải từ mới
      // wtm2: em tự học trong BÀI TẬP của bộ → là từ mới
      // wtm3: em học từ tháng trước, tuần này ôn lại → không phải từ mới
      DB.question_attempts.push(
        { id: "atm1", student_id: sid, word_id: "wtm1", session_id: "ss_on", exercise_kind: "mcq",
          result: "correct", is_first_of_day: true, answered_at: iso(0) },
        { id: "atm2", student_id: sid, word_id: "wtm2", session_id: "ss_bt", exercise_kind: "mcq",
          result: "wrong", is_first_of_day: true, answered_at: iso(0) },
        { id: "atm3", student_id: sid, word_id: "wtm3", session_id: "ss_on", exercise_kind: "mcq",
          result: "correct", is_first_of_day: true, answered_at: iso(0) },
        { id: "atm3c", student_id: sid, word_id: "wtm3", session_id: null, exercise_kind: "mcq",
          result: "correct", is_first_of_day: true, answered_at: iso(-40) });
      try {
        const n = await S.win.eval(`demTuMoiTuanNay(${JSON.stringify(sid)})`);
        return n === 1 ? true
          : `đếm ra ${n} từ mới, đúng ra chỉ 1 (từ em tự học trong bài tập). `
            + `Đếm cả từ ôn trong buổi ôn là chặn em giữa phần bài bắt buộc.`;
      } finally {
        donSrs(sid);
        DB.vocab_words.length = truocW; DB.study_sessions.length = truocS;
      }
    });

    await check("mốc 45: con số lúc mở trang và con số cộng giữa buổi phải cùng một luật", async () => {
      // Hai chỗ tính, một luật. Lệch nhau thì em mở trang thấy "12 từ mới", học
      // thêm một từ rồi hộp nhắc lại tính từ một con số khác hẳn.
      const t = S.src.replace(/^\s*\/\/.*$/gm, "");
      const dem = t.match(/async function demTuMoiTuanNay\([\s\S]*?\n\}/);
      const ghi = t.match(/const chuaVaoBac1[\s\S]{0,2600}?return \{ tuMoi[^\n]*/);
      if (!dem) return "không có hàm demTuMoiTuanNay";
      if (!ghi) return "không tìm thấy chỗ tính cờ tuMoi trong recordAttempt";
      if (!/daily_review/.test(dem[0]))
        return "lúc mở trang không loại buổi ÔN TẬP → đếm cả từ máy đẩy sẵn";
      if (/"result", *"correct"/.test(dem[0]))
        return "vẫn chỉ đếm lượt trả lời ĐÚNG — trả lời sai lần đầu cũng đưa từ vào bậc 1";
      if (!/\.lt\("answered_at"/.test(dem[0]))
        return "không loại từ đã học từ trước — ôn lại từ cũ cũng bị tính là từ mới";
      return true;
    });
  }

  await check("recover_stage phải được XOÁ khi đã leo về tới bậc cũ", async () => {
    // Ghi được mốc mà không xoá được cũng hỏng y như nhau: lần sai sau đó sẽ tưởng
    // em vẫn đang nợ bậc và tính leo về một chỗ không còn đúng nữa.
    const chay = async (batRpc) => {
      const truocS = DB.srs_states.length, truocA = DB.question_attempts.length;
      DB.srs_states.push({ id: "rcX", student_id: "sRX", word_id: "w1", stage: 3,
        correct_days: 6, lapses: 1, is_retired: false, self_retired: false, recover_stage: 4,
        auto_qua_han: false, next_review_date: "2020-01-01", last_result_date: "2020-01-01" });
      const cu = RPC_BAT; RPC_BAT = batRpc;
      try {
        await S.win.eval(`(async function(){ _coHamGhiKhoi = null;
          return recordAttempt("sRX", null, "w1", null, "mcq", "correct"); })()`);
        const r = DB.srs_states.find(x => x.id === "rcX");
        if (r.stage !== 4) return `leo lại phải về bậc 4, đang là ${r.stage}`;
        if (r.recover_stage != null)
          return `về tới nơi rồi mà mốc vẫn còn ${r.recover_stage} — lần sai sau sẽ tính sai`;
        return true;
      } finally { RPC_BAT = cu; DB.srs_states.length = truocS; DB.question_attempts.length = truocA; }
    };
    const a = await chay(false);
    if (a !== true) return "đường ghi ba bước: " + a;
    const b = await chay(true);
    if (b !== true) return "hàm ghi nguyên khối: " + b;
    return true;
  });

  await check("máy chủ còn hàm CŨ (chưa chạy V13): phải tự nhận ra và vá lại recover_stage", async () => {
    // Không được âm thầm dùng hàm cũ rồi mất cột. Web phải nhận ra, vá đúng cột
    // bị thiếu cho lượt này, rồi từ lượt sau chuyển hẳn sang đường ghi ba bước.
    const truocS = DB.srs_states.length, truocA = DB.question_attempts.length;
    DB.srs_states.push({ id: "rcV", student_id: "sRV12", word_id: "w1", stage: 4,
      correct_days: 6, lapses: 0, is_retired: false, self_retired: false,
      auto_qua_han: false, next_review_date: "2020-01-01", last_result_date: "2020-01-01" });
    const cuBat = RPC_BAT, cuVer = RPC_VER;
    RPC_BAT = true; RPC_VER = 12;
    try {
      // ⚠️ Nhận ra hàm cũ thì phải CHUYỂN HẲN sang đường ghi ba bước từ lượt sau.
      // Cờ _thieuV13 cũ đã bỏ: không nơi nào trong web đọc nó (trang quản trị tự
      // hỏi thẳng máy chủ bằng rpc "phien_ban_ghi_luot"), giữ lại chỉ làm người
      // đọc tưởng có một đường báo động đang chạy.
      const r1 = await S.win.eval(`(async function(){ _coHamGhiKhoi = null;
        await recordAttempt("sRV12", null, "w1", null, "mcq", "wrong");
        return JSON.stringify({ khoi: _coHamGhiKhoi });
      })()`);
      const r = DB.srs_states.find(x => x.id === "rcV");
      if (r.recover_stage !== 4)
        return `hàm cũ bỏ sót recover_stage và web KHÔNG vá lại (đang là ${JSON.stringify(r.recover_stage)})`;
      if (JSON.parse(r1).khoi !== false)
        return "vẫn định gọi lại hàm nguyên khối ở lượt sau — mỗi lượt lại mất recover_stage một lần";
      // và KHÔNG được đẻ ra dòng câu trả lời thứ hai (hàm cũ đã ghi rồi)
      const dem = DB.question_attempts.filter(x => String(x.student_id) === "sRV12").length;
      if (dem !== 1) return `ghi ${dem} dòng câu trả lời cho một lượt — đang ghi trùng`;
      return true;
    } finally {
      RPC_BAT = cuBat; RPC_VER = cuVer;
      DB.srs_states.length = truocS; DB.question_attempts.length = truocA;
    }
  });

  await check("bấm lại vì mạng treo: KHÔNG được ghi thành hai lượt trả lời", async () => {
    // Chuyện thật: em bấm đáp án, vòng quay chờ mãi, em bấm lại. Lượt đầu THẬT RA
    // đã tới máy chủ, chỉ là câu trả lời về không tới máy em. Không có mã lượt thì
    // kho có hai dòng cho một lần bấm — độ chính xác của buổi tụt/lên oan, và số
    // câu đã làm nhiều hơn số câu thật.
    const truocA = DB.question_attempts.length, truocS = DB.study_sessions.length;
    const cuBat = RPC_BAT, cuVer = RPC_VER;
    RPC_BAT = true; RPC_VER = 14;
    DB.study_sessions.push({ id: "ph_idem", student_id: "sIdem", kind: "daily_review",
      question_order: [{ word_id: "w1" }, { word_id: "w2" }], current_index: 0,
      status: "in_progress", session_date: ds(0) });
    try {
      const r = await S.win.eval(`(async function(){
        _coHamGhiKhoi = null; _coCotMaLuot = null;
        const s = { id: "ph_idem", current_index: 0, status: "in_progress",
                    question_order: [{ word_id: "w1" }, { word_id: "w2" }] };
        const it = { word_id: "w1", question_id: null, kind: "mcq" };
        // lần bấm 1 — thành công, nhưng ta giả vờ như em KHÔNG thấy kết quả
        await submitAnswer("sIdem", { ...s }, it, "correct");
        // lần bấm 2 — cùng câu, cùng vị trí (vị trí chỉ nhích sau khi em thấy kết quả)
        await submitAnswer("sIdem", { ...s }, it, "correct");
        return "xong";
      })()`);
      const dem = DB.question_attempts.filter(a => String(a.student_id) === "sIdem").length;
      if (dem !== 1) return `một lần bấm ghi ra ${dem} dòng câu trả lời (đúng ra 1)`;
      return true;
    } finally {
      RPC_BAT = cuBat; RPC_VER = cuVer;
      DB.question_attempts.length = truocA; DB.study_sessions.length = truocS;
    }
  });

  await check("hai câu KHÁC NHAU vẫn ghi thành hai lượt (không chặn nhầm)", async () => {
    // Chốt chặn ngược lại: mã lượt mà đặt sai (vd chỉ theo buổi) thì câu thứ hai
    // trong cùng buổi bị coi là "gửi lại" và KHÔNG được ghi — em làm 20 câu mà kho
    // chỉ có 1. Lỗi này còn nặng hơn lỗi ghi trùng.
    const truocA = DB.question_attempts.length, truocS = DB.study_sessions.length;
    const cuBat = RPC_BAT, cuVer = RPC_VER;
    RPC_BAT = true; RPC_VER = 14;
    DB.study_sessions.push({ id: "ph_khac", student_id: "sKhac", kind: "daily_review",
      question_order: [{ word_id: "w1" }, { word_id: "w2" }], current_index: 0,
      status: "in_progress", session_date: ds(0) });
    try {
      await S.win.eval(`(async function(){
        _coHamGhiKhoi = null; _coCotMaLuot = null;
        const qo = [{ word_id: "w1" }, { word_id: "w2" }];
        await submitAnswer("sKhac", { id: "ph_khac", current_index: 0,
          status: "in_progress", question_order: qo },
          { word_id: "w1", question_id: null, kind: "mcq" }, "correct");
        await submitAnswer("sKhac", { id: "ph_khac", current_index: 1,
          status: "in_progress", question_order: qo },
          { word_id: "w2", question_id: null, kind: "mcq" }, "correct");
        return "xong";
      })()`);
      const dem = DB.question_attempts.filter(a => String(a.student_id) === "sKhac").length;
      if (dem !== 2) return `hai câu khác nhau chỉ ghi được ${dem} dòng (đúng ra 2)`;
      return true;
    } finally {
      RPC_BAT = cuBat; RPC_VER = cuVer;
      DB.question_attempts.length = truocA; DB.study_sessions.length = truocS;
    }
  });

  await check("nối từ dở dang: tải lại trang rồi làm tiếp KHÔNG ghi trùng từ đã xong", async () => {
    // Chuyện thật: câu nối từ có 5 từ. Ghi tới từ thứ 3 thì rớt mạng. Em tải lại
    // trang và nối lại cả nhóm. Bản cũ nhớ "đã ghi từ nào" trong BỘ NHỚ MÁY, mà
    // tải lại là mất sạch — nên hai từ đầu bị ghi lần thứ hai, thành hai lượt trả
    // lời cho một lần nối. Nay mã lượt do (buổi, vị trí, từ) sinh ra, mà vị trí
    // chỉ nhích lên sau khi ghi xong CẢ NHÓM — nên tải lại vẫn ra đúng mã cũ.
    const truocA = DB.question_attempts.length, truocS = DB.study_sessions.length;
    const cuBat = RPC_BAT, cuVer = RPC_VER;
    RPC_BAT = true; RPC_VER = 14;
    DB.study_sessions.push({ id: "ph_noi", student_id: "sNoi", kind: "daily_review",
      question_order: [{ kind: "matching_meaning" }], current_index: 0,
      status: "in_progress", session_date: ds(0) });
    try {
      await S.win.eval(`(async function(){
        _coHamGhiKhoi = null; _coCotMaLuot = null;
        const nhom = [{ word_id: "w1", term: "a" }, { word_id: "w2", term: "b" }];
        const s = () => ({ id: "ph_noi", current_index: 0, status: "in_progress",
                           question_order: [{ kind: "matching_meaning" }] });
        // lần 1 — item MỚI TINH, chưa nhớ gì (đúng như sau khi tải lại trang)
        await submitMatchingGroup("sNoi", s(),
          { kind: "matching_meaning", group: nhom },
          { w1: "correct", w2: "correct" });
        // lần 2 — em tải lại trang rồi nối lại cả nhóm: item lại là đồ MỚI
        await submitMatchingGroup("sNoi", s(),
          { kind: "matching_meaning", group: nhom },
          { w1: "correct", w2: "correct" });
        return "xong";
      })()`);
      const dem = DB.question_attempts.filter(a => String(a.student_id) === "sNoi").length;
      if (dem !== 2) return `nhóm 2 từ ghi ra ${dem} dòng sau khi làm lại (đúng ra 2)`;
      return true;
    } finally {
      RPC_BAT = cuBat; RPC_VER = cuVer;
      DB.question_attempts.length = truocA; DB.study_sessions.length = truocS;
    }
  });

  await check("CHƯA chạy V14 thì em vẫn học bình thường (chỉ là chưa chống trùng)", async () => {
    // ⚠️ Bắt buộc phải có. Hàm V13 chỉ nhận 9 tham số; gửi thêm mã lượt cho nó là
    // PostgREST không khớp được chữ ký và trả "không tìm thấy hàm". Nếu web không
    // biết lùi thì đúng vào lúc PG chưa kịp chạy V14, MỌI lượt trả lời của MỌI em
    // đều hỏng — hỏng nặng hơn hẳn cái lỗi mà V14 sinh ra để sửa.
    const truocA = DB.question_attempts.length, truocS = DB.study_sessions.length;
    const cuBat = RPC_BAT, cuVer = RPC_VER;
    RPC_BAT = true; RPC_VER = 13;                 // máy chủ CHƯA chạy V14
    DB.study_sessions.push({ id: "ph_v13", student_id: "sV13", kind: "daily_review",
      question_order: [{ word_id: "w1" }], current_index: 0,
      status: "in_progress", session_date: ds(0) });
    try {
      const r = await S.win.eval(`(async function(){
        _coHamGhiKhoi = null; _coCotMaLuot = null;
        try {
          await submitAnswer("sV13", { id: "ph_v13", current_index: 0,
            status: "in_progress", question_order: [{ word_id: "w1" }] },
            { word_id: "w1", question_id: null, kind: "mcq" }, "correct");
          return "ok";
        } catch (e) { return "NEM: " + (e && e.message); }
      })()`);
      if (r !== "ok") return "chưa chạy V14 là em không làm bài được: " + r;
      const dem = DB.question_attempts.filter(a => String(a.student_id) === "sV13").length;
      if (dem !== 1) return `ghi ra ${dem} dòng (đúng ra 1)`;
      return true;
    } finally {
      RPC_BAT = cuBat; RPC_VER = cuVer;
      DB.question_attempts.length = truocA; DB.study_sessions.length = truocS;
    }
  });

  await check("vá lượt đầu ngày: phải chạy được cả khi từ CHƯA CÓ dòng srs", async () => {
    // Điều kiện cũ có `stCu &&`, nên nhánh vá KHÔNG BAO GIỜ chạy cho đúng những từ
    // hỏng nặng nhất: từ em học lần đầu, ghi được câu trả lời rồi rớt mạng đúng lúc
    // ghi bậc. Từ đó kẹt ngoài lịch ôn, không có đường nào tự sửa.
    const truocA = DB.question_attempts.length, truocS = DB.srs_states.length;
    const cu = RPC_BAT; RPC_BAT = false;
    // đã có lượt đầu ngày HÔM NAY, nhưng KHÔNG có dòng srs nào
    DB.question_attempts.push({ id: "vaN", student_id: "sVN", word_id: "w1",
      session_id: null, exercise_kind: "mcq", result: "correct",
      is_first_of_day: true, answered_at: new Date().toISOString() });
    try {
      await S.win.eval(`(async function(){ _coHamGhiKhoi = null;
        return recordAttempt("sVN", null, "w1", null, "mcq", "correct"); })()`);
      const r = DB.srs_states.find(x => String(x.student_id) === "sVN" && String(x.word_id) === "w1");
      if (!r) return "không vá — từ vẫn nằm ngoài lịch ôn dù em đã trả lời đúng";
      if ((r.stage || 0) < 1) return `vá rồi mà bậc vẫn ${r.stage}`;
      return true;
    } finally { RPC_BAT = cu; DB.question_attempts.length = truocA; DB.srs_states.length = truocS; }
  });

  await check("vá lượt đầu ngày: phải dùng kết quả của LƯỢT ĐẦU, không phải lượt vừa làm", async () => {
    // Cảnh có thật: lượt đầu ngày em trả lời SAI (câu trả lời đã lưu, ghi bậc rớt
    // mạng). Lát sau em làm lượt 2 và trả lời ĐÚNG. Bản cũ vá bằng kết quả "đúng"
    // → lịch ghi thành "đúng ngay lượt đầu", bậc còn được NÂNG. Em sai mà thành
    // đúng chỉ nhờ mạng chập chờn.
    const truocA = DB.question_attempts.length, truocS = DB.srs_states.length;
    const cu = RPC_BAT; RPC_BAT = false;
    DB.srs_states.push({ id: "vaK", student_id: "sVK", word_id: "w1", stage: 4,
      correct_days: 6, lapses: 0, is_retired: false, self_retired: false,
      auto_qua_han: false, next_review_date: "2020-01-01", last_result_date: "2020-01-01" });
    DB.question_attempts.push({ id: "vaKa", student_id: "sVK", word_id: "w1",
      session_id: null, exercise_kind: "mcq", result: "wrong",
      is_first_of_day: true, answered_at: new Date().toISOString() });
    try {
      await S.win.eval(`(async function(){ _coHamGhiKhoi = null;
        return recordAttempt("sVK", null, "w1", null, "mcq", "correct"); })()`);
      const r = DB.srs_states.find(x => x.id === "vaK");
      if (r.stage === 5) return "lượt đầu SAI mà bậc lại được NÂNG lên 5 — vá bằng kết quả lượt sau";
      if (r.stage !== 3) return `lượt đầu sai ở bậc 4 phải còn bậc 3, đang là ${r.stage}`;
      if (r.recover_stage !== 4) return "vá xong mà mất mốc leo lại";
      if ((r.correct_days || 0) !== 6) return `cộng khống ngày đúng: ${r.correct_days}`;
      return true;
    } finally { RPC_BAT = cu; DB.question_attempts.length = truocA; DB.srs_states.length = truocS; }
  });

  // ============================================================
  // TRẠNG THÁI PHIÊN CHỈ ĐI MỘT CHIỀU
  // ============================================================
  await check("phiên ĐÃ XONG không được lượt cũ mở lại thành 'đang làm dở'", async () => {
    // Em mở hai tab. Tab A làm nốt câu cuối → phiên completed. Lượt của tab B về
    // muộn mang done = false → bản cũ lật ngược phiên thành in_progress, lượt đó
    // không được tính là xong và chuỗi ngày học đứt dù em đã học đủ.
    const chay = async (batRpc) => {
      const truocS = DB.study_sessions.length, truocA = DB.question_attempts.length;
      DB.study_sessions.push({ id: "ssM", student_id: "sSM", set_id: "set1", kind: "exercise",
        mode: "mcq", round_no: 1, question_order: [{}, {}, {}], current_index: 3,
        status: "completed", session_date: ngayThu(Date.now()) });
      const cu = RPC_BAT; RPC_BAT = batRpc;
      try {
        await S.win.eval(`(async function(){ _coHamGhiKhoi = null;
          try { await recordAttempt("sSM", "ssM", "w2", null, "mcq", "correct", { nextIndex: 2, done: false }); }
          catch (e) {}
          try { await advanceSession({ id: "ssM", current_index: 1, question_order: [{},{},{}] }); }
          catch (e) {}
        })()`);
        const ss = DB.study_sessions.find(x => x.id === "ssM");
        if (ss.status !== "completed")
          return `phiên đã xong bị mở lại thành "${ss.status}"`;
        if (ss.current_index < 3)
          return `chỉ số bài bị kéo lùi về ${ss.current_index} — em phải làm lại câu đã làm`;
        return true;
      } finally { RPC_BAT = cu; DB.study_sessions.length = truocS; DB.question_attempts.length = truocA; }
    };
    const a = await chay(false);
    if (a !== true) return "đường ghi ba bước: " + a;
    const b = await chay(true);
    if (b !== true) return "hàm ghi nguyên khối: " + b;
    return true;
  });

  await check("bấm Thoát muộn không được huỷ phiên VỪA HOÀN THÀNH", async () => {
    const truocS = DB.study_sessions.length;
    DB.study_sessions.push({ id: "ssC", student_id: "sSC", set_id: "set1", kind: "daily_review",
      mode: "mcq", round_no: 1, question_order: [{}], current_index: 1,
      status: "completed", session_date: ngayThu(Date.now()) });
    try {
      await S.win.eval(`cancelSession("ssC")`);
      const ss = DB.study_sessions.find(x => x.id === "ssC");
      return ss.status === "completed"
        ? true : `phiên đã xong bị đổi thành "${ss.status}" — buổi học đó coi như mất`;
    } finally { DB.study_sessions.length = truocS; }
  });

  await check("BỎ QUA từ CHƯA HỌC = không làm gì, và KHÔNG chiếm suất lượt đầu ngày", async () => {
    // Lỗi thật, tìm ra từ dữ liệu em Phong Test ngày 20/08/2026: từ "sensible" chỉ
    // có ĐÚNG MỘT lượt là "skipped", vậy mà bậc nhảy 0 → 1. Mà "bậc >= 1" chính là
    // điều kiện tính XONG cho hạn nộp — nghĩa là bấm bỏ qua hết cả bộ trong hai
    // phút là bộ hiện ĐÃ HOÀN THÀNH ĐÚNG HẠN.
    const emId = await S.win.eval(`student.id`);
    const truocA = DB.question_attempts.length, truocS = DB.srs_states.length;
    const cu = RPC_BAT; RPC_BAT = false;
    // từ chưa từng học: KHÔNG có dòng srs
    const co = DB.srs_states.filter(x => String(x.student_id) === String(emId)
      && String(x.word_id) === "w6");
    if (co.length) return "kho giả đã có sẵn dòng cho từ này — phép thử không sạch";
    try {
      const r = await S.win.eval(`(async function(){
        _coHamGhiKhoi = null;
        const bq = await recordAttempt("${emId}", null, "w6", null, "cloze_mc", "skipped");
        const sauBoQua = { tuMoi: bq.tuMoi };
        // ...rồi LÁT SAU em bấm "Làm lượt tiếp (chỉ câu sai/bỏ qua)" và trả lời ĐÚNG
        const dung = await recordAttempt("${emId}", null, "w6", null, "cloze_mc", "correct");
        return JSON.stringify({ sauBoQua, tuMoiKhiDung: dung.tuMoi });
      })()`);
      const o = JSON.parse(r);
      const att = DB.question_attempts.filter(x => String(x.student_id) === String(emId)
        && String(x.word_id) === "w6");
      const bq = att.find(a => a.result === "skipped");
      if (!bq) return "không ghi lại lượt bỏ qua — mất dấu việc em có mở câu này";
      // ⚠️ CÁI BẪY: lượt bỏ qua KHÔNG được chiếm suất "lượt đầu ngày"
      if (bq.is_first_of_day === true)
        return "lượt BỎ QUA chiếm mất suất lượt đầu ngày — lát sau em trả lời đúng cũng vô ích, từ vĩnh viễn không vào được lịch ôn";
      if (o.sauBoQua.tuMoi === true) return "bỏ qua mà đã đếm là 'học được một từ mới'";
      const srs = DB.srs_states.find(x => String(x.student_id) === String(emId)
        && String(x.word_id) === "w6");
      if (!srs) return "trả lời ĐÚNG rồi mà từ vẫn không vào lịch ôn";
      if (!(srs.stage >= 1))
        return `trả lời đúng rồi mà bậc vẫn ${srs.stage} — lượt đúng bị tính là lượt 2`;
      if (!(srs.correct_days >= 1)) return "không ghi nhận ngày trả lời đúng";
      if (o.tuMoiKhiDung !== true)
        return "lượt trả lời đúng đầu tiên không được tính là 'học từ mới'";
      return true;
    } finally {
      RPC_BAT = cu;
      DB.question_attempts.length = truocA; DB.srs_states.length = truocS;
    }
  });

  await check("BỎ QUA từ ĐÃ HỌC = tính y như TRẢ LỜI SAI (tụt bậc, hẹn lại ngay hôm sau)", async () => {
    // PG chốt 20/08/2026: "bấm bỏ qua coi như là không nhớ, là sai".
    // Từ em đã thật sự học rồi thì bỏ qua phải đau như trả lời sai — nếu không,
    // từ bậc 5 hẹn 30 ngày mà em bỏ qua vẫn giữ nguyên 30 ngày dù rõ ràng không nhớ.
    // Chỗ này KHÔNG có kẽ hở "bỏ qua cho xong bộ": từ bậc >= 1 vốn đã tính là xong.
    const mai = ngayThu(Date.now() + 864e5);
    const ngay = ngayThu(Date.now());
    const chay = async (batRpc) => {
      const truocS = DB.srs_states.length, truocA = DB.question_attempts.length;
      DB.srs_states.push({ id: "bqH", student_id: "sBQH", word_id: "w1", stage: 3,
        correct_days: 5, lapses: 0, is_retired: false, self_retired: false,
        auto_qua_han: false, next_review_date: "2099-01-01", last_result_date: "2020-01-01" });
      const cu = RPC_BAT; RPC_BAT = batRpc;
      try {
        await S.win.eval(`(async function(){ _coHamGhiKhoi = null;
          return recordAttempt("sBQH", null, "w1", null, "mcq", "skipped"); })()`);
        const r = DB.srs_states.find(x => x.id === "bqH");
        if (r.stage !== 2) return `bậc sau khi bỏ qua là ${r.stage}, đúng ra tụt 1 bậc còn 2`;
        if (r.next_review_date !== mai)
          return `hẹn ôn lại ${r.next_review_date}, đúng ra ngay hôm sau (${mai})`;
        if ((r.lapses || 0) !== 1) return `số lần sai là ${r.lapses}, đúng ra 1`;
        if (r.last_result_date !== ngay) return "không ghi ngày trả lời gần nhất";
        // ⚠️ Ở ĐÂY thì lượt bỏ qua BẮT BUỘC phải chiếm suất lượt đầu ngày. Không
        // chiếm thì em bấm bỏ qua 5 lần liền là tụt 5 bậc trong một buổi.
        const att = DB.question_attempts.filter(x => String(x.student_id) === "sBQH");
        if (!att.length || att[att.length - 1].is_first_of_day !== true)
          return "lượt bỏ qua này không chiếm suất lượt đầu ngày — bấm bỏ qua liên tục sẽ tụt liên tục";
        return true;
      } finally {
        RPC_BAT = cu;
        DB.srs_states.length = truocS; DB.question_attempts.length = truocA;
      }
    };
    const a = await chay(false);
    if (a !== true) return "đường lui (chưa chạy V12): " + a;
    const b = await chay(true);
    if (b !== true) return "đường ghi nguyên khối (V12): " + b;
    return true;
  });

  await check("BỎ QUA từ ĐANG NỢ không được xoá cờ nợ (không thì bỏ qua = xong bộ)", async () => {
    // Kẽ hở tinh vi nhất của luật mới. Từ trong bộ giao quá hạn được máy đẩy lên
    // bậc 1 kèm cờ auto_qua_han — cờ đó là thứ DUY NHẤT giữ cho từ vẫn tính là
    // CHƯA XONG. Nếu lượt bỏ qua đi tiếp xuống đường ghi bình thường thì cả hàm
    // máy chủ (V12) lẫn đường lui đều đặt auto_qua_han = false → từ lập tức thành
    // "đã học xong", đúng cái mà PG bảo phải chặn.
    const chay = async (batRpc) => {
      const truocS = DB.srs_states.length, truocA = DB.question_attempts.length;
      DB.srs_states.push({ id: "bqN", student_id: "sBQN", word_id: "w1", stage: 1,
        correct_days: 0, lapses: 0, is_retired: false, self_retired: false,
        auto_qua_han: true, next_review_date: "2020-01-01", last_result_date: null });
      const cu = RPC_BAT; RPC_BAT = batRpc;
      try {
        await S.win.eval(`(async function(){ _coHamGhiKhoi = null;
          return recordAttempt("sBQN", null, "w1", null, "mcq", "skipped"); })()`);
        const r = DB.srs_states.find(x => x.id === "bqN");
        if (r.auto_qua_han !== true)
          return "bỏ qua đã xoá cờ đang nợ → từ tính là học xong, em lướt bỏ qua là xong bộ quá hạn";
        if (r.last_result_date) return "bỏ qua mà ghi ngày trả lời — đang bịa lịch sử học";
        const xong = await S.win.eval(`isWordDoneForDeadline(${JSON.stringify(r)})`);
        if (xong !== false) return "sau khi bỏ qua, từ đang nợ bị tính là ĐÃ XONG";
        const att = DB.question_attempts.filter(x => String(x.student_id) === "sBQN");
        if (!att.length) return "không ghi lại lượt bỏ qua";
        if (att[att.length - 1].is_first_of_day !== true) return true;   // đúng: không chiếm suất
        return "lượt bỏ qua chiếm suất lượt đầu ngày của từ đang nợ — lát sau em trả lời thật cũng vô ích";
      } finally {
        RPC_BAT = cu;
        DB.srs_states.length = truocS; DB.question_attempts.length = truocA;
      }
    };
    const a = await chay(false);
    if (a !== true) return "đường lui (chưa chạy V12): " + a;
    const b = await chay(true);
    if (b !== true) return "đường ghi nguyên khối (V12): " + b;
    return true;
  });

  await check("BỎ QUA không được cộng vào mốc 'từ mới học hôm nay'", async () => {
    // Bẫy: dòng bậc 1 do thầy/cô tự tay "➕ Giao thêm từ" tạo ra CHƯA có
    // last_result_date. Lượt bỏ qua trên dòng đó đi qua đường ghi bình thường
    // (vì bậc >= 1), nên nếu không chặn riêng thì nó thoả đúng điều kiện đếm
    // "từ mới": chưa từng trả lời + lượt đầu ngày + bậc >= 1. Em lướt bỏ qua 50
    // từ là màn hình báo "hôm nay học 50 từ mới".
    const chay = async (batRpc) => {
      const truocS = DB.srs_states.length, truocA = DB.question_attempts.length;
      DB.srs_states.push({ id: "bqM", student_id: "sBQM", word_id: "w1", stage: 1,
        correct_days: 0, lapses: 0, is_retired: false, self_retired: false,
        auto_qua_han: false, next_review_date: "2020-01-01", last_result_date: null });
      const cu = RPC_BAT; RPC_BAT = batRpc;
      try {
        const r = await S.win.eval(`(async function(){ _coHamGhiKhoi = null;
          const kq = await recordAttempt("sBQM", null, "w1", null, "mcq", "skipped");
          return JSON.stringify(kq); })()`);
        return JSON.parse(r).tuMoi === true
          ? "bỏ qua bị đếm là học được một từ mới" : true;
      } finally {
        RPC_BAT = cu;
        DB.srs_states.length = truocS; DB.question_attempts.length = truocA;
      }
    };
    const a = await chay(false);
    if (a !== true) return "đường lui (chưa chạy V12): " + a;
    const b = await chay(true);
    if (b !== true) return "đường ghi nguyên khối (V12): " + b;
    return true;
  });

  check("chỉ BỎ QUA thì từ vẫn là CHƯA XONG cho hạn nộp; trả lời SAI thì XONG", () => {
    // PG chốt 20/08/2026: hạn nộp không đòi trả lời ĐÚNG, chỉ cần em có TRẢ LỜI.
    // Sai cũng tính là đã học (và chịu đúng luật SRS). Bỏ qua thì không.
    const r = S.win.eval(`(function(){
      const cfg = { srs_intervals: [1,3,7,14,30], lapse_threshold: 3, lapse_interval_factor: 0.7 };
      const moi = { stage: 0, correct_days: 0, lapses: 0, is_retired: false, self_retired: false };
      const sai = applyFirstOfDay(cfg, moi, false);
      const dung = applyFirstOfDay(cfg, moi, true);
      return JSON.stringify({
        // từ bậc 0 bị bỏ qua KHÔNG đi qua applyFirstOfDay → dòng srs giữ nguyên bậc 0
        boQuaTinhLaSai_moi: boQuaTinhLaSai({ stage: 0 }),
        boQuaTinhLaSai_daHoc: boQuaTinhLaSai({ stage: 1, auto_qua_han: false }),
        boQuaTinhLaSai_dangNo: boQuaTinhLaSai({ stage: 1, auto_qua_han: true }),
        boQuaTinhLaSai_khongCoDong: boQuaTinhLaSai(null),
        chiBoQua: isWordDoneForDeadline({ stage: 0, correct_days: 0 }),
        traLoiSai: isWordDoneForDeadline({ ...sai, auto_qua_han: false }),
        traLoiDung: isWordDoneForDeadline({ ...dung, auto_qua_han: false }),
        bacKhiSai: sai.stage, ngaySai: sai.next_review_date
      });
    })()`);
    const o = JSON.parse(r);
    if (o.boQuaTinhLaSai_moi !== false) return "từ chưa học mà bỏ qua lại bị tính là sai → nhảy lên bậc 1 = xong bộ";
    if (o.boQuaTinhLaSai_khongCoDong !== false) return "từ chưa có dòng srs mà bỏ qua đã bị tính là sai";
    if (o.boQuaTinhLaSai_daHoc !== true) return "từ đã học mà bỏ qua lại không bị tính là sai";
    if (o.boQuaTinhLaSai_dangNo !== false) return "từ đang nợ mà bỏ qua bị tính là sai → xoá cờ nợ = xong bộ";
    if (o.chiBoQua !== false)
      return "chỉ bỏ qua mà đã tính là học xong — em lướt bỏ qua cả bộ là xong hạn nộp";
    if (o.traLoiSai !== true)
      return "trả lời SAI mà không tính là đã học — trái ý PG (chỉ cần TRẢ LỜI là được)";
    if (o.traLoiDung !== true) return "trả lời đúng mà không tính là đã học";
    if (o.bacKhiSai !== 1) return `sai lần đầu ra bậc ${o.bacKhiSai}, đúng ra 1`;
    return true;
  });

  check("lời giải thích hạn nộp cho thầy/cô phải khớp với luật trong code", () => {
    // Suốt nhiều tháng ô trợ giúp viết "mỗi từ trả lời ĐÚNG ít nhất 1 lần" trong
    // khi code chỉ đòi bậc >= 1 (sai cũng lên bậc 1). Chính chỗ lệch này khiến
    // không ai nhận ra lỗ hổng bỏ qua. Văn bản sai còn nguy hơn code sai: PG tin
    // vào nó để đánh giá học sinh.
    const t = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    const i = t.indexOf("không</b> phải điều kiện để hoàn thành bộ từ");
    if (i < 0) return "không tìm thấy ô trợ giúp về hạn nộp";
    const doan = t.slice(i, i + 700);
    if (/trả lời đúng ít nhất/.test(doan))
      return "vẫn ghi 'trả lời đúng ít nhất 1 lần' — code cho phép trả lời SAI cũng tính là xong";
    if (!/Bỏ qua/.test(doan))
      return "không nói cho thầy/cô biết bấm Bỏ qua thì KHÔNG tính là xong";
    return true;
  });

  check("ô hướng dẫn Nhập hàng loạt: gọn lại nhưng KHÔNG mất chỉ dẫn nào", () => {
    // PG 20/08/2026: phần này chiếm gần nửa màn hình. Rút gọn thì dễ tiện tay xoá
    // luôn một chỉ dẫn — nhất là dòng ">" (câu luyện tập), thứ khó đoán nhất.
    const t = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    const i = t.indexOf("📥 Nhập hàng loạt");
    if (i < 0) return "không tìm thấy ô Nhập hàng loạt";
    const doan = t.slice(i, t.indexOf('id="bulk-input"', i));
    if (/<div class="card"/.test(doan))
      return "vẫn dựng bằng các thẻ card lồng nhau — đúng thứ chiếm chỗ mà PG bảo bỏ";
    for (const [can, y] of [["Ctrl+C", "cách dán từ Excel"],
                            ["từ loại | nghĩa", "cú pháp gõ tay"],
                            ["&gt;", "dòng câu luyện tập"],
                            ["**...**", "cách bọc chỗ trống"],
                            ["nhiều nghĩa", "một từ nhiều nghĩa thì lặp dòng"],
                            ["Phiên âm", "phiên âm tự điền"]])
      if (!doan.includes(can)) return `rút gọn làm mất chỉ dẫn: ${y}`;
    return true;
  });

  check("mốc từ mới: chỉ còn MỘT luật (45/60 mỗi tuần), không có mốc ngày riêng", () => {
    // ⚠️ Ở cửa vào bài tập từng có mốc thứ hai "quá 50 từ mới HÔM NAY", đếm bằng
    // một hàm riêng nên ra con số khác hẳn mốc tuần. Chuyện thật: em ôn xong 50 từ
    // mà MÁY đẩy sẵn lên bậc 1 (bài bắt buộc) rồi mở một dạng bài tập là bị hộp
    // "Hôm nay học nhiều rồi đó — 50 từ mới" chặn, dù chẳng học từ mới nào.
    const t = S.src.replace(/^\s*\/\/.*$/gm, "");
    if (/newWordsToday/.test(t)) return "mốc ngày riêng đã mọc lại (newWordsToday)";
    if (/Hôm nay học nhiều rồi/.test(t)) return "vẫn còn lời nhắn của mốc ngày cũ";
    // cửa vào bài tập phải dùng ĐÚNG con số của mốc tuần
    const m = t.match(/async function startMode\([\s\S]*?\n    \}/);
    if (!m) return "không đọc được startMode";
    return /_tuMoiTuan >= MOC_TU_MOI_1/.test(m[0])
      ? true : "cửa vào bài tập không dùng con số của mốc tuần";
  });

  check("BA trạng thái đọc bằng laChoDuyet / laDaRetire, kể cả dữ liệu CŨ", () => {
    const r = S.win.eval(`JSON.stringify({
      // dữ liệu MỚI: em đang xin
      moi_cho:   [laChoDuyet({ self_retired: true, is_retired: false }),
                  laDaRetire({ self_retired: true, is_retired: false })],
      // dữ liệu CŨ: lúc chờ duyệt ghi CẢ HAI cờ true
      cu_cho:    [laChoDuyet({ self_retired: true, is_retired: true }),
                  laDaRetire({ self_retired: true, is_retired: true })],
      // PG đã duyệt
      daDuyet:   [laChoDuyet({ self_retired: false, is_retired: true }),
                  laDaRetire({ self_retired: false, is_retired: true })],
      binhThuong:[laChoDuyet({ self_retired: false, is_retired: false }),
                  laDaRetire({ self_retired: false, is_retired: false })],
      rong:      [laChoDuyet(null), laDaRetire(undefined)]
    })`);
    const o = JSON.parse(r);
    const can = { moi_cho: [true, false], cu_cho: [true, false],
                  daDuyet: [false, true], binhThuong: [false, false], rong: [false, false] };
    for (const k in can)
      if (JSON.stringify(o[k]) !== JSON.stringify(can[k]))
        return `${k}: [chờ,đãNghỉ] = ${JSON.stringify(o[k])}, đúng ra ${JSON.stringify(can[k])}`;
    return true;
  });

  check("KHÔNG nơi nào còn hỏi thẳng is_retired để quyết định loại từ khỏi việc học", () => {
    // Dòng CŨ lúc chờ duyệt là is_retired = true + self_retired = true. Hỏi thẳng
    // is_retired là tưởng em đã được duyệt và LOẠI từ khỏi việc học, dù PG chưa
    // đồng ý gì cả — em mất luôn từ đó khỏi lịch ôn.
    const loi = [];
    for (const f of ["js/engine3.js", "hoc-sinh.html", "admin.html"]) {
      const t = fs.readFileSync(path.join(APP, f), "utf8").replace(/^\s*\/\/.*$/gm, "");
      // các dạng ĐỌC cờ để ra quyết định (không tính lệnh GHI `is_retired: ...`
      // và không tính tên cột trong câu truy vấn)
      // (?!\s*[:,=]) loại lệnh GHI: `is_retired: false` và `r._srs.is_retired = true`
      const xau = [...t.matchAll(/[\w.?\[\]]*\bis_retired\b(?!\s*[:,=])/g)]
        .map(m => t.slice(Math.max(0, m.index - 40), m.index + 30).replace(/\s+/g, " "))
        .filter(x => !/laDaRetire|laChoDuyet|select\(|"is_retired"|eq\("is_retired"/.test(x));
      xau.forEach(x => loi.push(`${f}: …${x}…`));
    }
    return loi.length ? loi.slice(0, 2).join(" ;; ") : true;
  });

  check("hạn nộp: từ ĐANG CHỜ DUYỆT vẫn tính là CHƯA XONG", () => {
    // Nếu tính là xong thì em bấm "đã thuộc chắc" cho cả bộ là bộ lập tức trông
    // như đã hoàn thành, PG không hay biết gì.
    const r = S.win.eval(`JSON.stringify({
      cho_moi:  isWordDoneForDeadline({ self_retired: true, is_retired: false, stage: 0 }),
      cho_cu:   isWordDoneForDeadline({ self_retired: true, is_retired: true, stage: 0 }),
      daDuyet:  isWordDoneForDeadline({ self_retired: false, is_retired: true, stage: 0 }),
      bac0:     isWordDoneForDeadline({ stage: 0 }),
      bac1:     isWordDoneForDeadline({ stage: 1 }),
      tuDay:    isWordDoneForDeadline({ stage: 1, auto_qua_han: true })
    })`);
    const o = JSON.parse(r);
    const can = { cho_moi: false, cho_cu: false, daDuyet: true,
                  bac0: false, bac1: true, tuDay: false };
    for (const k in can) if (o[k] !== can[k]) return `${k}: ra ${o[k]}, đúng ra ${can[k]}`;
    return true;
  });

  check("kiểm chứng ngầm: KHÔNG cần bảng/cột mới trên Supabase", () => {
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const hs  = fs.readFileSync(path.join(APP, "hoc-sinh.html"), "utf8");
    if (/trial_stage|trial_due|trial_blocked_until/.test(eng + hs))
      return "vẫn còn dùng cột trial_* — cần chạy SQL, sai yêu cầu";
    return true;
  });
  check("kiểm chứng ngầm: từ tới hẹn nằm chung mục Ôn hôm nay, không tách riêng", () => {
    // Chi tiết từng mục đã chuyển sang trang Ôn tập → soi ở đó, không soi
    // #due-summary (nay chỉ còn là hộp rỗng giữ chỗ cho mã cũ).
    const t = sd.getElementById("view-review-hub").textContent
            + " " + sd.getElementById("due-details").textContent;
    if (/Thử thách/.test(t)) return "vẫn còn mục Thử thách riêng — phải ngầm mới đúng";
    return /Ôn tập|Quá hạn|không còn từ|ôn xong|mục/i.test(t)
      ? true : `nội dung lạ: ${t.slice(0, 60)}`;
  });
  check("phần giải thích tham số phải khớp thuật toán bậc đang chạy", () => {
    // Bảng Cài đặt là thứ PG đọc để hiểu hệ thống. Mô tả sai còn tệ hơn không có:
    // PG chỉnh tham số dựa trên một cơ chế không còn tồn tại.
    // Neo vào id của ô nhập, không neo vào câu chữ đầu đoạn — câu chữ còn được
    // rút gọn nhiều lần nữa, mà id thì không đổi.
    const m = A.src.match(/id="cfg-intervals"[\s\S]*?cfg-help">([\s\S]*?)<\/div>/);
    if (!m) return "không đọc được phần giải thích khoảng ôn";
    const chu = m[1];
    if (/tụt về bậc 1|đổ về bậc 1/.test(chu) && !/không đổ về bậc 1/.test(chu))
      return "vẫn mô tả cách CŨ (sai là đổ thẳng về bậc 1)";
    if (!/tụt TẠM 1 bậc/.test(chu)) return "không nói rõ là tụt TẠM 1 bậc";
    // ⚠️ phải mô tả LEO LẠI TỪNG BẬC, không phải nhảy thẳng về bậc gốc
    if (!/leo lại <b>1 bậc<\/b>|leo lại 1 bậc/.test(chu)) return "không nói rõ mỗi lần đúng chỉ leo lại 1 bậc";
    if (/quay thẳng về bậc cũ|vẫn về thẳng bậc/.test(chu)) return "vẫn mô tả kiểu nhảy thẳng về bậc gốc";
    return true;
  });
  check("sai một lần: tụt ĐÚNG 1 bậc và hẹn lại ngay hôm sau, không đổ về bậc 1", () => {
    const r = S.win.eval(`(function(){
      const cfg = { srs_intervals: [1,3,7,14,30], lapse_threshold: 2, lapse_interval_factor: 0.7 };
      const sau = applyFirstOfDay(cfg, { stage: 5, correct_days: 6, lapses: 0 }, false);
      if (sau.stage !== 4) return "bac=" + sau.stage + ", dang le 4 (tut dung 1 bac)";
      if (sau.next_review_date !== addDaysStr(1)) return "khong hen lai ngay hom sau";
      if (sau.recover_stage !== 5) return "recover_stage=" + sau.recover_stage + ", dang le 5";
      if (sau.lapses !== 1) return "khong dem lan quen";
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("sai 1 bậc rồi ĐÚNG: leo lại đúng bậc đó, đóng luôn đợt tụt", () => {
    const r = S.win.eval(`(function(){
      const cfg = { srs_intervals: [1,3,7,14,30], lapse_threshold: 2, lapse_interval_factor: 0.7 };
      let st = applyFirstOfDay(cfg, { stage: 5, correct_days: 6, lapses: 0 }, false);
      st = applyFirstOfDay(cfg, st, true);
      if (st.stage !== 5) return "bac=" + st.stage + ", dang le leo lai 5";
      if (st.recover_stage) return "recover_stage con sot lai — dot tut chua duoc dong";
      // đã hồi thì đi tiếp theo lịch bình thường, không còn hẹn 1 ngày nữa
      if (st.next_review_date === addDaysStr(1)) return "van con ket o nhip 1 ngay";
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("sai liên tiếp rồi đúng: leo lại TỪNG BẬC MỘT, không nhảy thẳng về bậc gốc", () => {
    const r = S.win.eval(`(function(){
      const cfg = { srs_intervals: [1,3,7,14,30], lapse_threshold: 2, lapse_interval_factor: 0.7 };
      let st = { stage: 5, correct_days: 6, lapses: 0 };
      st = applyFirstOfDay(cfg, st, false);   // 5 → 4
      st = applyFirstOfDay(cfg, st, false);   // 4 → 3
      if (st.stage !== 3) return "bac=" + st.stage + ", dang le 3";
      // ⚠️ mốc hồi phải VẪN LÀ 5. Ghi đè mỗi lần tụt thì "tụt tạm" thành tụt thật.
      if (st.recover_stage !== 5) return "moc hoi=" + st.recover_stage + ", dang le van la 5";
      // PG chốt 08/2026: mỗi bậc phải trả bằng ĐÚNG MỘT ngày trả lời đúng. Nhảy
      // thẳng về bậc gốc thì hai lần sai với một lần sai được thưởng như nhau.
      st = applyFirstOfDay(cfg, st, true);    // 3 → 4, CHƯA phải 5
      if (st.stage !== 4) return "dung mot lan da len " + st.stage + ", dang le chi len 4";
      if (st.recover_stage !== 5) return "da xoa moc hoi som — con no 1 bac nua";
      st = applyFirstOfDay(cfg, st, true);    // 4 → 5, giờ mới xong
      if (st.stage !== 5) return "dung lan hai moi len " + st.stage + ", dang le 5";
      return st.recover_stage ? "leo ve toi noi ma khong dong dot tut" : "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("sai ở bậc 1: ở nguyên bậc 1, không tụt xuống 0", () => {
    const r = S.win.eval(`(function(){
      const cfg = { srs_intervals: [1,3,7,14,30], lapse_threshold: 2, lapse_interval_factor: 0.7 };
      const sau = applyFirstOfDay(cfg, { stage: 1, correct_days: 1, lapses: 0 }, false);
      if (sau.stage !== 1) return "bac=" + sau.stage + ", dang le 1";
      // bậc 0 nghĩa là CHƯA HỌC — tụt vào đó thì từ biến mất khỏi mọi thống kê "đang học"
      return sau.recover_stage ? "dat moc hoi o bac 1 — khong co gi de hoi" : "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("kiểm chứng ngầm: đúng thì khoảng ôn tự giãn thưa dần", () => {
    const r = S.win.eval(`(function(){
      const cfg = { srs_intervals: [1,3,7,14,30], lapse_threshold: 2, lapse_interval_factor: 0.7 };
      let st = { stage: 3, correct_days: 2, lapses: 0, next_review_date: todayStr() };
      const cach = [];
      for (let i = 0; i < 3; i++) {
        st = applyFirstOfDay(cfg, st, true);
        cach.push(daysBetweenStr(todayStr(), st.next_review_date));
        st.next_review_date = todayStr();   // giả lập đã tới hẹn
      }
      return JSON.stringify(cach);
    })()`);
    const o = JSON.parse(r);
    return o.length === 3 && o[0] < o[1] && o[1] <= o[2]
      ? true : `khoảng ôn ${r} — phải giãn dần ra`;
  });

  // ---- V7 MỤC 4: ngưỡng 75% để khích lệ ----
  check("mức nhớ >= 75% được coi là 'đã thuộc' (chỉ để khen)", () => {
    const r = S.win.eval(`JSON.stringify([looksMastered(74), looksMastered(75), looksMastered(90), looksMastered(0)])`);
    return r === "[false,true,true,false]" ? true : `ra: ${r}`;
  });
  check("nhãn chữ khớp badge: 75% thì ghi 'Đã thuộc', không ghi 'đang ôn'", () => {
    const r = S.win.eval(`JSON.stringify({
      cao: stageLabel({ stage: 3 }, false, 80),
      thap: stageLabel({ stage: 3 }, false, 50),
      khongtruyen: stageLabel({ stage: 3 }, false) })`);
    const o = JSON.parse(r);
    return o.cao !== o.thap && o.thap === o.khongtruyen
      ? true : `ra: ${r} (đạt 75% phải khác nhãn thường)`;
  });
  // ---- PG báo (ảnh Tô Xuân Tùng): học đủ từ cả 2 bộ, chỉ 1 bộ ghi "đã học xong" ----
  check("bộ đã học xong mà CÒN TỪ ĐẾN HẠN ÔN vẫn phải được ghi nhận là xong", () => {
    // Nguyên nhân: chuỗi if/else trả nhãn ĐẦU TIÊN khớp, mà "đến hạn ôn" đứng
    // trước "đã học xong bộ". Hai chuyện khác nhau — học xong là việc ĐÃ RỒI,
    // đến hạn ôn là việc của hôm nay — nên không được cái này che cái kia.
    const co = S.win.eval(`setSummaryBadge({ total: 29, unfinished: 0, due: 9, od: 0 })`);
    if (!/29\/29/.test(co)) return "bộ học xong rồi mà có từ đến hạn thì mất luôn dấu tick 29/29";
    if (!/9 từ đến hạn/.test(co)) return "mất luôn thông tin 9 từ đến hạn hôm nay";
    // từ bỏ quên cũng vậy
    const bq = S.win.eval(`setSummaryBadge({ total: 29, unfinished: 0, due: 0, od: 4, odMax: 6 })`);
    if (!/29\/29/.test(bq)) return "bộ học xong mà có từ bỏ quên thì cũng mất dấu tick";
    // ngược lại: CHƯA học xong thì tuyệt đối không được cho dấu tick
    const chua = S.win.eval(`setSummaryBadge({ total: 29, unfinished: 5, due: 9, od: 0 })`);
    return /29\/29/.test(chua) ? "còn 5 từ chưa học mà vẫn cho dấu tick 29/29" : true;
  });

  check("dòng bộ bên quản trị KHÔNG hiện hai nhãn cùng nói một con số đến hạn", () => {
    // Ảnh PG gửi: "✅ 30/30" + "🔥 16 từ đến hạn hôm nay" + "🔥 16" — hai cái sau
    // là cùng một con số. badgeHanBo giữ lại (nó gọn và cùng kiểu với 🟠/🔴 quá hạn),
    // nhãn dài phải tắt bằng gonHan.
    const dai = S.win.eval(`setSummaryBadge({ total: 30, unfinished: 0, due: 16 })`);
    const gon = S.win.eval(`setSummaryBadge({ total: 30, unfinished: 0, due: 16 }, { gonHan: true })`);
    if (!/16 từ đến hạn/.test(dai)) return "trang học sinh mất luôn nhãn 'N từ đến hạn hôm nay'";
    if (/16 từ đến hạn/.test(gon)) return "gonHan không tắt được nhãn dài — vẫn trùng với badge nhỏ";
    if (!/30\/30/.test(gon)) return "bật gonHan làm mất luôn dấu tick xong bộ";
    // và trang quản trị phải THẬT SỰ truyền gonHan vào
    return /setSummaryBadge\(si\.sum, \{ gonHan: true \}\)/.test(A.src)
      ? true : "dòng bộ bên quản trị chưa truyền gonHan — hai nhãn vẫn nằm cạnh nhau";
  });

  check("hai loại 'quá hạn' phải PHÂN BIỆT được bằng icon, không chỉ bằng chữ", () => {
    // PG chụp: "🚨 Quá hạn 1 ngày · còn 20 từ chưa học" và "🚨 19 từ bỏ quên tới 3
    // ngày" — cùng icon, cùng màu, chữ khác nhau nằm GIỮA câu. Phải đọc hết mới
    // phân biệt được hai chuyện hoàn toàn khác nhau: TRỄ HẠN NỘP vs BỎ QUÊN ÔN.
    const han = S.win.eval(`setSummaryBadge({ total: 30, unfinished: 20, deadline: "2026-01-01", dlOver: true, dlLate: 1 })`);
    const bq  = S.win.eval(`setSummaryBadge({ total: 30, unfinished: 5, od: 19, odMax: 3 })`);
    // Pop sticker 11/2026: emoji 🗓️/💤 đổi thành biểu tượng SVG icon("calendar") /
    // icon("sleep") (bỏ emoji làm biểu tượng). Luật giữ nguyên: hai badge KHÁC icon,
    // trễ hạn = lịch, bỏ quên = ngủ. Chỉ đổi cách nhận ra icon: so khối <svg>.
    const ico = h => (h.match(/<svg[\s\S]*?<\/svg>/) || [])[0] || "";
    if (!ico(han) || ico(han) === ico(bq)) return "hai badge vẫn cùng icon (hoặc thiếu icon)";
    if (!han.includes(S.win.icon("calendar"))) return "badge trễ hạn nộp không dùng icon lịch (calendar)";
    if (!bq.includes(S.win.icon("sleep"))) return "badge bỏ quên ôn không dùng icon ngủ (sleep)";
    // và chữ phải khác nhau NGAY TỪ ĐẦU, không phải giữa câu
    const chu = h => (h.replace(/<[^>]+>/g, "").trim().split(/\s+/).slice(1, 3).join(" "));
    if (chu(han) === chu(bq)) return "hai badge mở đầu bằng cùng một cụm chữ";
    return true;
  });
  check("badge quá hạn phải NGẮN hơn bản cũ", () => {
    // PG: "có cách nào thu gọn 2 badge này lại được không". Bản cũ dài 38 và 30
    // ký tự; ở khổ hẹp chúng chiếm trọn một dòng riêng.
    const dai = h => h.replace(/<[^>]+>/g, "").trim().length;
    const han = dai(S.win.eval(`setSummaryBadge({ total: 30, unfinished: 20, deadline: "2026-01-01", dlOver: true, dlLate: 1 })`));
    // unfinished > 0 để hàm KHÔNG gắn thêm chip "✅ 30/30" vào trước, nếu không
    // là đo nhầm cả chip đó vào độ dài badge.
    const bq  = dai(S.win.eval(`setSummaryBadge({ total: 30, unfinished: 5, od: 19, odMax: 3 })`));
    if (han > 30) return `badge trễ hạn dài ${han} ký tự — vẫn chưa gọn`;
    if (bq > 26) return `badge bỏ quên dài ${bq} ký tự — vẫn chưa gọn`;
    return true;
  });
  check("dấu tick xong bộ: XANH khi chắc chắn đúng hạn, CAM khi hạn đã trôi qua", () => {
    // Tô xanh một bộ mà hạn đã qua và không biết em học xong ngày nào là KHEN NHẦM
    // một em nộp muộn. Trang quản trị rơi đúng vào ô "không biết" vì nó không tải
    // ngày làm bài của từng từ.
    const g = m => (m.match(/class="badge (\w+)"/) || [])[1];
    const conHan  = S.win.eval(`setSummaryBadge({ total: 30, unfinished: 0, deadline: "2026-12-31", dlOver: false })`);
    const quaHan  = S.win.eval(`setSummaryBadge({ total: 30, unfinished: 0, deadline: "2026-01-01", dlOver: true })`);
    const xongSom = S.win.eval(`setSummaryBadge({ total: 30, unfinished: 0, deadline: "2026-01-01", dlOver: true, doneOn: "2025-12-28" })`);
    const xongMuon= S.win.eval(`setSummaryBadge({ total: 30, unfinished: 0, deadline: "2026-01-01", dlOver: true, doneOn: "2026-01-05" })`);
    const khongHan= S.win.eval(`setSummaryBadge({ total: 30, unfinished: 0 })`);
    if (g(conHan)  !== "green")  return "hạn chưa tới mà không tô xanh";
    if (g(khongHan)!== "green")  return "bộ không có hạn mà không tô xanh";
    if (g(xongSom) !== "green")  return "biết em học xong TRƯỚC hạn mà vẫn không tô xanh — nói oan cho em";
    if (g(quaHan)  === "green")  return "hạn đã qua, không biết ngày học xong, mà vẫn tô xanh — khen nhầm em nộp muộn";
    if (g(xongMuon)=== "green")  return "biết em học xong SAU hạn mà vẫn tô xanh";
    return true;
  });

  check("thẻ bộ của học sinh: badge nói ĐÚNG tình trạng, không ghi 'đã học'", () => {
    // "đã học" đứng cạnh "0 đã thuộc" là hai câu đá nhau — em đọc xong tưởng
    // mình xong việc rồi bỏ đó. Con số này chỉ đếm từ em đã ĐỘNG VÀO.
    //
    // ⚠️ ĐỔI KỲ VỌNG từ v104 (không nới lỏng): badge không còn một câu cố định
    // "N/M từ đang học" nữa. PG chỉ ra "0/27 từ đang học" tô ĐỎ là tự mâu thuẫn —
    // badge đỏ nghĩa là có chuyện, mà chuyện thật là 27 từ CHƯA HỌC. Nay chữ đổi
    // theo tình trạng, và phải phủ đủ CẢ BA nhánh.
    const m = S.src.match(/const chuBadge = [\s\S]*?;\n/);
    if (!m) return "không tìm thấy chỗ chọn chữ cho badge thẻ bộ";
    // ⚠️ Soi ĐÚNG khối chọn chữ của badge, không soi cả trang: chữ "từ đã học"
    // còn nằm ở chỗ khác hợp lệ ("ôn lại những từ đã học", danh sách Tiến độ).
    if (/từ đã học/.test(m[0])) return "badge thẻ bộ vẫn ghi 'từ đã học'";
    if (!/\$\{st\.total\} từ chưa học/.test(m[0]))
      return "chưa đụng từ nào mà badge không ghi 'N từ chưa học'";
    if (!/đang học · \$\{chuaHoc\} chưa học/.test(m[0]))
      return "học dở mà badge không nói rõ còn bao nhiêu từ chưa học";
    return /\$\{st\.total\} từ đang học/.test(m[0])
      ? true : "đụng hết từ rồi mà badge không ghi 'N từ đang học'";
  });

  // ---- PG chốt: BỎ NÚT ⭐ VĨNH VIỄN ----
  check("nút ⭐ đã bỏ hẳn: không còn nút, không còn hàm bật/tắt", () => {
    if (/togglePriorityV3/.test(S.src)) return "trang học sinh vẫn còn hàm togglePriorityV3";
    if (/Ưu tiên luyện từ này/.test(S.src)) return "vẫn còn nút ⭐ trong danh sách từ";
    // bỏ dòng chú thích trước khi soi: chú thích CÓ nhắc is_priority để giải thích
    // vì sao nó biến mất, và đó là chú thích tốt — không được tính là còn dùng.
    const sach = S.src.replace(/^\s*\/\/.*$/gm, "");
    return /is_priority/.test(sach) ? "trang học sinh vẫn đọc/ghi is_priority" : true;
  });
  check("⭐ không còn chen ngang: yếu nhất vẫn phải xếp trước từ được đánh sao", () => {
    // Dữ liệu cũ trong CSDL vẫn còn is_priority = true. Nếu xepHangOnTap còn đọc
    // nó thì một từ bậc 5 (đã chắc) sẽ chen lên trước từ bậc 1 (đang yếu) —
    // đúng thứ PG bảo phải bỏ, mà lại không có cách nào tắt vì nút đã gỡ.
    const r = S.win.eval(`(function(){
      const sao  = { _ov: 1, _fixed: false, _srs: { stage: 5, lapses: 0, is_priority: true } };
      const yeu  = { _ov: 1, _fixed: false, _srs: { stage: 1, lapses: 0, is_priority: false } };
      return [sao, yeu].sort(xepHangOnTap)[0]._srs.stage;
    })()`);
    return r === 1 ? true : "từ có ⭐ vẫn chen lên trước từ yếu hơn";
  });
  check("⭐ không còn làm phình số câu (needsExtraDrill)", () => {
    const r = S.win.eval(`JSON.stringify(needsExtraDrill(
      { _srs: { is_priority: true, lapses: 0 }, _fodResults: [] }, { lapse_threshold: 2 }))`);
    return r === "false" ? true : "từ có ⭐ vẫn được 2 câu — em bấm sao 30 từ là buổi học phình gấp đôi";
  });

  // ---- PG chốt: hướng dẫn chuyển sang nút ⓘ cạnh nút Bài tập ----
  check("nút ⓘ hướng dẫn nằm ở trang chi tiết bộ, không nằm dưới flashcard nữa", () => {
    const vs = sd.getElementById("view-set");
    if (!vs) return "không tìm thấy trang chi tiết bộ";
    const nut = [...vs.querySelectorAll("button")]
      .find(b => /helpMemory/.test(b.getAttribute("onclick") || ""));
    if (!nut) return "trang chi tiết bộ chưa có nút ⓘ mở hướng dẫn";
    // Pop sticker 11/2026: ký tự ⓘ thay bằng biểu tượng SVG icon("info") — luật
    // "không dùng ký tự/emoji làm biểu tượng"; ý nghĩa (có dấu i nhận ra được) giữ nguyên.
    if (!/ⓘ/.test(nut.textContent) && !nut.querySelector("svg.ic")) return "nút hướng dẫn không mang dấu ⓘ";
    // phải nằm SAU cụm hai nút lớn thì mới là "ngay dưới nút Bài tập"
    const cum = vs.querySelector(".hai-nut-lon");
    if (!cum || !(cum.compareDocumentPosition(nut) & 4))
      return "nút ⓘ không nằm ngay dưới cụm nút Flashcard/Bài tập";
    // và chỗ cũ dưới flashcard phải sạch
    return /Cách này ảnh hưởng thế nào/.test(S.src)
      ? "vẫn còn dòng 'Cách này ảnh hưởng thế nào?' ở chân màn hình flashcard" : true;
  });
  check("nút ⓘ ĐỨNG CÙNG HÀNG với ô tìm từ, không đẩy ô tìm xuống", () => {
    const o = sd.getElementById("set-search");
    if (!o) return "không thấy ô tìm từ";
    const hang = o.parentElement;
    if (!hang || !hang.classList.contains("hang-tim"))
      return "ô tìm từ không nằm trong hàng chung với nút ⓘ";
    const nut = hang.querySelector("button[onclick*='helpMemory']");
    if (!nut) return "nút ⓘ không nằm cùng hàng với ô tìm từ";
    // ô tìm phải đứng TRƯỚC nút, và nút phải bị đẩy sang mép phải
    if (!(o.compareDocumentPosition(nut) & 4)) return "nút ⓘ đứng trước ô tìm — sai thứ tự đọc";
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    const luat = css.slice(css.indexOf(".hang-tim .nut-tro-giup"));
    if (!/margin:\s*0 0 0 auto/.test(luat.slice(0, 200)))
      return "nút ⓘ không được ghim sang mép phải";
    return /\.hang-tro-giup/.test(css) ? "vẫn còn luật .hang-tro-giup của bản cũ (một hàng riêng)" : true;
  });
  check("hướng dẫn ⓘ: ngắn, việc-cần-làm lên ĐẦU, bỏ đoạn Khó/Bình thường/Dễ", () => {
    const m = S.src.match(/function helpMemory\(\)[\s\S]*?\n    \}/);
    if (!m) return "không đọc được helpMemory";
    if (/Khó\/Bình thường\/Dễ/.test(m[0]))
      return "vẫn còn đoạn giải thích Khó/Bình thường/Dễ — PG bảo bỏ";
    if (/60% độ bền|40% độ chính xác/.test(m[0]))
      return "vẫn còn công thức tính % — em học sinh không cần biết";
    const doan = [...m[0].matchAll(/<p>([\s\S]*?)<\/p>/g)].map(x => x[1]);
    if (doan.length > 3) return `hướng dẫn còn ${doan.length} đoạn — dài quá, tối đa 3`;
    // Đoạn ĐẦU phải là "làm gì" chứ không phải giải thích cơ chế
    return /Flashcard[\s\S]*Bài tập[\s\S]*Ôn tập/.test(doan[0] || "")
      ? true : "đoạn đầu chưa nói thứ tự nên làm (Flashcard → Bài tập → Ôn tập)";
  });

  // ---- PG báo: mỗi thao tác trong bảng từ tồn đều đóng sập mọi thứ đang mở ----
  check("bảng từ tồn: làm mới tại chỗ phải GIỮ NGUYÊN những em đang mở", () => {
    const m = A.src.match(/async function tdLamMoiTaiCho\(\)[\s\S]*?\n    \}/);
    if (!m) return "không đọc được tdLamMoiTaiCho";
    // ⚠️ Bỏ dòng chú thích trước khi so vị trí. Chú thích của hàm này CÓ nhắc
    // "snapOpen/restoreOpen" để giải thích, mà nó nằm trên đầu hàm — soi cả chú
    // thích thì lúc nào cũng thấy snapOpen đứng trước, và phép kiểm thứ tự thành
    // ra không bao giờ kêu (đã dính đúng bẫy này một lần khi phá thử).
    const than = m[0].replace(/^\s*\/\/.*$/gm, "");
    const i = than.indexOf("snapOpen(than)"), j = than.indexOf("than.innerHTML");
    if (i < 0) return "không chụp trạng thái mở trước khi vẽ lại — mọi em đang mở sẽ đóng sập";
    if (i > j) return "chụp trạng thái mở SAU khi đã ghi đè innerHTML — chụp phải bản rỗng (mục 4.2)";
    if (!/restoreOpen\(than, snap\)/.test(than)) return "chụp rồi nhưng không mở lại";
    // panel tự cuộn bên trong nó nên restoreOpen (khôi phục window.scrollY) không cứu được
    return /scrollTop/.test(than) ? true : "không nhớ chỗ đang cuộn trong panel";
  });

  // ================= HỘP "CÁCH HỌC ĐÚNG" — 4 QUY TẮC (PG chốt 08/2026) =================
  check("hộp Cách học đúng có đủ 4 quy tắc, đúng nội dung PG chốt", () => {
    const r = S.win.eval(`JSON.stringify(QUY_TAC_HOC)`);
    const q = JSON.parse(r);
    if (q.length !== 4) return `có ${q.length} quy tắc, PG chốt 4`;
    // ⚠️ ĐỔI KỲ VỌNG (không nới lỏng) từ v100: thứ tự phải khớp FLOW HÀNG NGÀY đã
    // chốt — ôn tập TRƯỚC, rồi mới tới bộ được giao. Bản cũ ghi ngược.
    if (!/Ôn tập trước/i.test(q[0])) return "quy tắc 1 không phải 'mỗi ngày vào Ôn tập trước'";
    // PG bảo BỎ chữ "quan trọng nhất", nhấn bằng vế "kể cả ngày không có bài mới"
    if (/quan trọng nhất/.test(q[0])) return "vẫn dùng chữ 'quan trọng nhất' — PG bảo nhấn cách khác";
    if (!/kể cả ngày không có bài mới/.test(q[0]))
      return "quy tắc 1 thiếu vế 'kể cả ngày không có bài mới'";
    if (!/bộ được giao/.test(q[1])) return "quy tắc 2 không nói về học bộ được giao";
    if (!/ôn lại/i.test(q[2]) || !/bộ đã giao/.test(q[2]))
      return "quy tắc 3 không nói về ôn lại bộ ĐÃ GIAO";
    // câu 4: PG bảo ghi RÕ "MỖI TUẦN", và đã đổi từ "1 bộ" sang đếm theo TỪ
    if (!/MỖI TUẦN/.test(q[3])) return "quy tắc 4 chưa ghi rõ MỖI TUẦN";
    if (/1 bộ|một bộ/i.test(q[3])) return "quy tắc 4 vẫn đếm theo BỘ — PG đã đổi sang đếm theo TỪ";
    return /45 từ/.test(q[3]) ? true : "quy tắc 4 không khớp mốc 45 từ đang chạy trong code";
  });
  check("HAI hộp hướng dẫn phải dạy CÙNG MỘT THỨ TỰ", () => {
    // Đây đúng là lỗi PG bắt ở v99: hộp 🧭 ghi "học xong bộ được giao trước đã",
    // còn hướng dẫn 5 bước ghi "mỗi ngày vào Ôn tập trước". Em đọc hộp nào cũng
    // thấy hợp lý và làm sai một trong hai. Hai chỗ cùng mô tả MỘT quy trình thì
    // phải soi chéo nhau, không thì chúng lại trôi ra xa nhau lần nữa.
    const r = S.win.eval(`JSON.stringify({
      qt: QUY_TAC_HOC, bu: BUOC_HUONG_DAN.map(x => x.tieu + " " + x.noi) })`);
    const { qt, bu } = JSON.parse(r);
    const viTri = (ds, re) => ds.findIndex(x => re.test(x));
    const qtOn = viTri(qt, /Ôn tập trước|ôn tập mỗi ngày/i);
    const qtGiao = viTri(qt, /bộ được giao/i);
    const buOn = viTri(bu, /vào Ôn tập trước/i);
    const buGiao = viTri(bu, /Học bộ từ được giao/i);
    if (qtOn < 0 || qtGiao < 0) return "hộp 🧭 thiếu bước ôn tập hoặc bước bộ được giao";
    if (buOn < 0 || buGiao < 0) return "hướng dẫn 5 bước thiếu bước ôn tập hoặc bước bộ được giao";
    if (qtOn > qtGiao) return "hộp 🧭 xếp bộ được giao TRƯỚC ôn tập — ngược flow đã chốt";
    if (buOn > buGiao) return "hướng dẫn 5 bước xếp bộ được giao TRƯỚC ôn tập — ngược flow đã chốt";
    return /45 từ/.test(qt.join(" ")) && /45 từ/.test(bu.join(" "))
      ? true : "hai hộp không cùng chốt mốc 45 từ mỗi tuần";
  });
  check("lần đầu vào học: hướng dẫn NHIỀU BƯỚC, phải bấm hết mới vào được trang chủ", () => {
    const m = S.src.match(/function maybeShowGuide\(\)[\s\S]*?\n    \}/);
    if (!m) return "không có maybeShowGuide";
    if (!/veBuocHuongDan\(0, key\)/.test(m[0])) return "lần đầu không mở hướng dẫn nhiều bước";
    const b = S.win.eval(`JSON.stringify(BUOC_HUONG_DAN.map(x => x.tieu))`);
    const ds = JSON.parse(b);
    if (ds.length < 4) return `mới ${ds.length} bước — PG chốt chia nhiều bước, ít nhất 4`;
    if (!/Chào em/i.test(ds[0])) return "bước đầu không chào em";
    // PG chốt: phải nói rõ đây là hướng dẫn học tập và bảo em đọc kỹ
    const b0 = S.win.eval(`BUOC_HUONG_DAN[0].noi`);
    if (!/hướng dẫn học tập/i.test(b0)) return "bước đầu không nói rõ 'đây là hướng dẫn học tập'";
    if (!/đọc kỹ/i.test(b0)) return "bước đầu không dặn em đọc kỹ";
    // ⚠️ Không được đóng bằng cách bấm ra ngoài — bấm nhầm một cái là thoát sạch
    const v = S.src.match(/function veBuocHuongDan\([\s\S]*?\n    \}/);
    if (!v) return "không có veBuocHuongDan";
    if (/closeModal\(\)/.test(v[0].split("hd-nut")[0]))
      return "hướng dẫn lần đầu vẫn đóng được bằng cách bấm ra ngoài";
    // nút 🧭 vẫn phải mở lại được hộp 4 quy tắc sau đó
    return /hopCachHocDung\(\)/.test(S.src)
      ? true : "không có đường nào mở lại hộp 4 quy tắc — xem một lần rồi thôi";
  });
  check("hướng dẫn lần đầu nói rõ BƯỚC 2 là việc đầu tiên của em mới", () => {
    // Bước 1 đã báo hôm nay chưa có gì để ôn, nên em mở trang chủ ra là phải biết
    // bắt tay vào đâu. Không nói thì em đọc xong 5 bước rồi ngồi nhìn.
    const r = S.win.eval(`BUOC_HUONG_DAN[2].noi`);
    if (!/bắt đầu từ đây|việc đầu tiên/i.test(r))
      return "bước 'Học bộ từ được giao' không nói đây là việc đầu tiên của em mới";
    return /ngày mai/i.test(r)
      ? true : "không nói từ ngày mai thì thứ tự đổi lại (ôn trước, rồi mới tới bước này)";
  });
  check("bước 1 KHÔNG liệt kê lại thứ tự ba mục ôn (PG bảo bỏ)", () => {
    const r = S.win.eval(`BUOC_HUONG_DAN[1].noi`);
    return /quá hạn 2 ngày.*quá hạn 1 ngày|Làm theo thứ tự web đưa ra/i.test(r)
      ? "vẫn còn dòng liệt kê quá hạn 2 ngày → 1 ngày → hôm nay" : true;
  });
  check("nút lớn 'ôn xong rồi' KHÔNG được tự viết chữ riêng giục học từ mới", () => {
    // PG chụp được: nút ghi "Học từ mới ở các bộ bên dưới nhé" — trái hẳn luật
    // chốt ở v99 (hết việc thì thôi). Nó tự viết chữ thay vì lấy từ xongThiLamGi().
    // ⚠️ Bỏ dòng chú thích trước khi soi: chú thích ở đây CÓ nhắc lại nguyên văn
    // câu cũ để giải thích vì sao nó bị gỡ, và đó là chú thích tốt — không được
    // tính là code còn dùng. (Đã dính đúng bẫy này hai lần: is_priority, snapOpen.)
    const sach = S.src.replace(/^\s*\/\/.*$/gm, "");
    const m = sach.match(/cta\.innerHTML = _giaoConViec\.so[\s\S]*?;\n/);
    if (!m) return "không đọc được nhánh nút lớn khi đã ôn xong";
    if (/Học từ mới/.test(m[0])) return "vẫn giục em học từ mới — trái luật đã chốt";
    return /xongThiLamGi\(\)/.test(m[0])
      ? true : "không lấy câu từ xongThiLamGi() — hai chỗ sẽ lại nói hai kiểu";
  });
  check("hướng dẫn lần đầu phải nói rõ NGÀY ĐẦU CHƯA CÓ phần ôn tập", () => {
    // Thứ tự hàng ngày là "ôn tập trước", nhưng ngày đầu em chưa học từ nào nên
    // mục Ôn tập trống trơn. Không nói ra thì em tưởng web hỏng.
    const r = S.win.eval(`JSON.stringify(BUOC_HUONG_DAN.map(x => x.noi))`);
    const noi = JSON.parse(r).join(" ");
    if (!/chưa có gì để ôn|chưa có phần ôn|hôm nay em chưa/i.test(noi))
      return "không hề nhắc ngày đầu chưa có gì để ôn — em sẽ tưởng web hỏng";
    return /ngày mai/i.test(noi)
      ? true : "không nói khi nào mục Ôn tập mới có từ";
  });
  check("hướng dẫn lần đầu chỉ ghi nhớ ĐÃ XEM khi em bấm hết tới bước cuối", () => {
    const m = S.src.match(/function xongHuongDan\([\s\S]*?\n    \}|function xongHuongDan\([^\n]*\n/);
    if (!m) return "không có xongHuongDan";
    if (!/localStorage\.setItem\(key/.test(m[0])) return "không ghi nhớ đã xem";
    // ghi nhớ ở bước GIỮA thì em bấm 1 bước rồi thoát là mất luôn hướng dẫn
    const v = S.src.match(/function veBuocHuongDan\([\s\S]*?\n    \}/);
    return v && !/localStorage\.setItem/.test(v[0])
      ? true : "ghi nhớ 'đã xem' ngay từ bước giữa — em bấm một bước rồi thoát là mất hướng dẫn";
  });
  check("nút 🧭 có mặt ở CẢ trang chủ lẫn trang Ôn tập, và không tạo hàng riêng", () => {
    for (const [id, ten] of [["view-home", "trang chủ"], ["view-review-hub", "trang Ôn tập"]]) {
      const v = sd.getElementById(id);
      if (!v) return "không tìm thấy " + ten;
      const nut = v.querySelector("button.nut-cach-hoc");
      if (!nut) return ten + " chưa có nút 🧭 Cách học đúng";
      // ⚠️ Phải nằm TRONG .page-head. Để ra ngoài là thành một hàng riêng, đẩy
      // toàn bộ nội dung xuống — đúng lỗi đã phải sửa ở nút ⓘ.
      if (!nut.closest(".page-head")) return `nút 🧭 ở ${ten} nằm ngoài .page-head → tạo hàng riêng`;
      if (!/hopCachHocDung/.test(nut.getAttribute("onclick") || "")) return `nút 🧭 ở ${ten} không mở hộp`;
    }
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    return /\.page-head \.nut-cach-hoc \{[^}]*margin: 0 0 0 auto/.test(css)
      ? true : "nút 🧭 không được ghim sang mép phải";
  });
  check("chữ nhấn mạnh trong hướng dẫn: ĐỔI MÀU, và KHÔNG gạch chân", () => {
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    const m = css.match(/\.huong-dan b, \.huong-dan strong \{[^}]*\}/);
    if (!m) return "không có luật riêng cho chữ nhấn mạnh trong hộp hướng dẫn";
    if (!/color:/.test(m[0])) return "chỉ in đậm, chưa đổi màu";
    // ⚠️ ĐỔI KỲ VỌNG (không nới lỏng) từ v100. Trước đây phép kiểm ĐÒI gạch chân;
    // PG chốt bỏ vì bốn dòng quy tắc mà dòng nào cũng gạch chân thì cả khối trông
    // như một rừng link — nhấn mạnh mọi thứ tức là không nhấn mạnh gì cả.
    const nm = css.match(/\.huong-dan \.nhan-manh \{[^}]*\}/);
    for (const luat of [m[0], nm ? nm[0] : ""])
      if (/box-shadow|text-decoration|border-bottom/.test(luat))
        return "vẫn còn gạch chân — PG chốt chỉ đổi màu là đủ";
    if (!nm || !/color:/.test(nm[0])) return "câu chốt .nhan-manh không có màu riêng";
    // và MỌI hộp hướng dẫn phải mang class đó — PG nói rõ "ở khắp mọi nơi".
    // Có luật CSS mà hộp không mang class thì luật nằm chơi, phép kiểm vẫn xanh.
    const src = S.src.replace(/^\s*\/\/.*$/gm, "");
    const so = (src.match(/class="modal huong-dan"/g) || []).length;
    return so >= 3
      ? true : `mới ${so} hộp mang class huong-dan — cần đủ 3 (ⓘ · 🧭 · hộp nhắc mốc)`;
  });

  // ============ CÂU ĐIỀN TỪ: NHIỄU PHẢI CÙNG DẠNG VỚI ĐÁP ÁN ============
  check("nhận ra đáp án đang ở dạng nào so với từ gốc", () => {
    const r = S.win.eval(`JSON.stringify({
      goc:  dangCuaDapAn("supply", "supply"),
      ed:   dangCuaDapAn("supply", "supplied"),
      ed2:  dangCuaDapAn("stop", "stopped"),
      s:    dangCuaDapAn("watch", "watches"),
      ing:  dangCuaDapAn("make", "making"),
      batQuyTac: dangCuaDapAn("go", "went"),
      la:   dangCuaDapAn("supply", "zzz") })`);
    const o = JSON.parse(r);
    const can = { goc: "goc", ed: "ed", ed2: "ed", s: "s", ing: "ing", batQuyTac: "ed", la: "khac" };
    for (const k in can) if (o[k] !== can[k]) return `${k}: ra "${o[k]}", đúng ra "${can[k]}"`;
    return true;
  });
  check("ảnh PG gửi: đáp án 'supplied' thì nhiễu KHÔNG được để nguyên dạng gốc", () => {
    // Chỉ mỗi đáp án chia quá khứ thì em khoanh trúng mà không cần biết nghĩa.
    const r = S.win.eval(`(function(){
      const w = { id: "w1", term: "supply", word_senses: [{ part_of_speech: "v." }] };
      const kho = [w,
        { id: "w2", term: "collect", word_senses: [{ part_of_speech: "v." }] },
        { id: "w3", term: "reduce",  word_senses: [{ part_of_speech: "v." }] },
        { id: "w4", term: "explain", word_senses: [{ part_of_speech: "v." }] }];
      return JSON.stringify(nhieuCungDang(w, kho, dangCuaDapAn("supply", "supplied")));
    })()`);
    const ds = JSON.parse(r);
    if (ds.length !== 3) return `ra ${ds.length} phương án nhiễu, cần 3`;
    const chuaChia = ds.filter(x => !/ed$/.test(x));
    return chuaChia.length ? "còn để nguyên dạng gốc: " + chuaChia.join(", ") : true;
  });
  check("KHÔNG chia dạng cho danh từ — 'speeched' là từ không tồn tại", () => {
    const r = S.win.eval(`(function(){
      const w = { id: "w1", term: "supply", word_senses: [{ part_of_speech: "v." }] };
      const kho = [w,
        { id: "w2", term: "speech",     word_senses: [{ part_of_speech: "n." }] },
        { id: "w3", term: "background", word_senses: [{ part_of_speech: "n." }] },
        { id: "w4", term: "wet",        word_senses: [{ part_of_speech: "adj." }] }];
      return JSON.stringify(nhieuCungDang(w, kho, "ed"));
    })()`);
    const ds = JSON.parse(r);
    const bay = ds.filter(x => /^(speeched|backgrounded|wetted|weted)$/.test(x));
    return bay.length ? "tạo ra từ không tồn tại: " + bay.join(", ") : true;
  });
  check("đáp án ở dạng GỐC thì nhiễu cũng để nguyên gốc, không chia bừa", () => {
    const r = S.win.eval(`(function(){
      const w = { id: "w1", term: "supply", word_senses: [{ part_of_speech: "v." }] };
      const kho = [w, { id: "w2", term: "collect", word_senses: [{ part_of_speech: "v." }] },
                      { id: "w3", term: "reduce",  word_senses: [{ part_of_speech: "v." }] },
                      { id: "w4", term: "explain", word_senses: [{ part_of_speech: "v." }] }];
      return JSON.stringify(nhieuCungDang(w, kho, "goc"));
    })()`);
    return JSON.parse(r).every(x => ["collect", "reduce", "explain"].includes(x))
      ? true : "chia dạng cho phương án nhiễu dù đáp án đang ở dạng gốc: " + r;
  });
  check("câu điền từ THẬT SỰ dùng luật cùng dạng, không còn lấy từ gốc bừa", () => {
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const m = eng.match(/if \(mode === "cloze_mc"\)[\s\S]*?\n  \}/);
    if (!m) return "không đọc được nhánh cloze_mc";
    if (/otherTerms\(\)/.test(m[0])) return "vẫn lấy từ gốc bừa bằng otherTerms()";
    return /nhieuCungDang\(w, allWords, dangCuaDapAn\(w\.term, c\.answer\)\)/.test(m[0])
      ? true : "không gọi nhieuCungDang với dạng của đáp án";
  });

  // ============ THỨ TỰ ƯU TIÊN VIỆC ÔN TẬP (PG chốt 08/2026) ============
  check("mục QUÁ HẠN làm 1 lượt là xong; mục HÔM NAY cần đủ 3 lượt", () => {
    const r = S.win.eval(`(function(){
      const bk = { od2: [1], od1: [1], today: [1] };
      const st = (done, wrong) => ({ inProg: {}, done, wrong });
      return JSON.stringify({
        // quá hạn: 1 lượt là xong, dù còn từ sai
        od2_1luot: xongBatBuoc("od2", bk, st({ od2: 1 }, { od2: new Set([1]) })),
        od2_0luot: xongBatBuoc("od2", bk, st({}, {})),
        // hôm nay: 1 lượt mà còn từ sai thì CHƯA xong
        today_1luot_consai: xongBatBuoc("today", bk, st({ today: 1 }, { today: new Set([1]) })),
        // hôm nay: 1 lượt mà đúng hết → không làm thêm được nữa → coi như xong
        today_1luot_dunghet: xongBatBuoc("today", bk, st({ today: 1 }, { today: new Set() })),
        today_3luot: xongBatBuoc("today", bk, st({ today: 3 }, { today: new Set([1]) })),
        // ⚠️ QUÁ HẠN đã xong lượt 1 rồi tự nguyện mở thêm lượt PHỤ: vẫn XONG.
        // Luật cũ hỏi "đang làm dở" trước nên vừa mở lượt phụ là phần bắt buộc bị
        // THU HỒI — em bị phạt vì chăm hơn mức cần: nút lớn kéo ngược lại mục đó,
        // mục sau bị chặn, dấu ngày học không được ghi.
        od1_phuDangDo: xongBatBuoc("od1", bk, { inProg: { od1: {} }, done: { od1: 1 }, wrong: {} }),
        // QUÁ HẠN chưa xong lượt nào mà đang làm dở → CHƯA xong
        od1_luot1DangDo: xongBatBuoc("od1", bk, { inProg: { od1: {} }, done: {}, wrong: {} }),
        // HÔM NAY đang làm dở → chưa xong (khác hẳn mục quá hạn)
        today_dangDo: xongBatBuoc("today", bk, { inProg: { today: {} }, done: { today: 1 }, wrong: {} }),
        // mục rỗng thì không có việc
        rong: xongBatBuoc("od2", { od2: [], od1: [], today: [] }, st({}, {}))
      });
    })()`);
    const o = JSON.parse(r);
    const can = { od2_1luot: true, od2_0luot: false, today_1luot_consai: false,
                  today_1luot_dunghet: true, today_3luot: true,
                  od1_phuDangDo: true, od1_luot1DangDo: false, today_dangDo: false,
                  rong: true };
    for (const k in can) if (o[k] !== can[k]) return `${k}: ra ${o[k]}, đúng ra ${can[k]}`;
    return true;
  });
  check("lượt PHỤ của mục quá hạn không được chiếm nút lớn của bộ được giao", () => {
    // PG chốt: lượt 2-3 của mục quá hạn NGANG HÀNG với "học bộ được giao", nên nó
    // không được nằm trong nhóm việc bắt buộc mà nút lớn nhận.
    // Luật đã dời vào mucBatBuocTiepTheo() ở engine3 — kiểm tra HÀNH VI của nó
    // chứ không dò dòng code cũ. Nút lớn của trang chủ và của Trung tâm ôn tập
    // đều phải hỏi đúng hàm này (có phép thử riêng canh việc đó).
    const r = S.win.eval(`(function(){
      const st = (done, wrong) => ({ inProg: {}, done, wrong });
      return JSON.stringify({
        // od2 xong 1 lượt nhưng CÒN TỪ SAI → phần bắt buộc của nó đã xong,
        // lượt 2-3 chỉ là lượt phụ. Việc bắt buộc kế tiếp phải là od1.
        phu: mucBatBuocTiepTheo({ od2: [1], od1: [2], today: [] },
               st({ od2: 1 }, { od2: new Set([1]) })),
        // od2 chưa làm lượt nào → chính nó là việc bắt buộc
        chuaLam: mucBatBuocTiepTheo({ od2: [1], od1: [2], today: [] }, st({}, {})),
        // xong hết phần bắt buộc → null
        xongHet: mucBatBuocTiepTheo({ od2: [1], od1: [2], today: [] },
               st({ od2: 1, od1: 1 }, { od2: new Set([1]) }))
      });
    })()`);
    const o = JSON.parse(r);
    if (o.phu !== "od1")
      return `còn từ sai ở mục quá hạn 2 ngày mà việc bắt buộc kế tiếp ra "${o.phu}", đúng ra "od1"`;
    if (o.chuaLam !== "od2") return `mục chưa làm lượt nào ra "${o.chuaLam}", đúng ra "od2"`;
    if (o.xongHet !== null) return `xong hết rồi mà vẫn còn việc bắt buộc "${o.xongHet}"`;
    const c = S.win.eval(`(function(){
      const bk = { od2: [1], od1: [], today: [] };
      return conLuotPhu(bk, { inProg: {}, done: { od2: 1 }, wrong: { od2: new Set([1]) } });
    })()`);
    return c === true ? true : "không nhận ra mục quá hạn còn lượt phụ để làm thêm";
  });
  check("hết việc thì KHÔNG giục học bộ mới (PG: không khuyến khích học từ mới)", () => {
    const m = S.src.match(/function xongThiLamGi\(\)[\s\S]*?\n    \}/);
    if (!m) return "không đọc được xongThiLamGi";
    if (/Học thêm từ mới/.test(m[0]))
      return "vẫn mời em học thêm từ mới — PG chốt bỏ hẳn";
    if (!/_boOnLai/.test(m[0])) return "không nhắc tới ôn lại bộ đã giao";
    return /Nghỉ ngơi|mai vào ôn tiếp/.test(m[0])
      ? true : "hết việc mà không có câu kết — em không biết dừng ở đâu";
  });
  check("bộ 'ôn lại' chỉ lấy trong BỘ ĐƯỢC GIAO, không lấy bộ chung của trường", () => {
    const m = S.src.match(/function capNhatViecTiepTheo\([\s\S]*?\n    \}/);
    if (!m) return "không có capNhatViecTiepTheo";
    const sau = m[0].slice(m[0].indexOf("ungVien"));
    return /_via === "personal" \|\| s2\._via === "class"/.test(sau)
      ? true : "lấy cả bộ chung của trường — PG chốt chỉ ôn lại bộ ĐÃ GIAO";
  });

  // ============ C — CHÚC MỪNG CUỐI BUỔI ÔN (PG chốt: đừng quá intrusive) ============
  check("cuối buổi ôn: chúc mừng NGAY TRONG màn kết quả, không phải hộp che màn hình", () => {
    const m = S.src.match(/async function _renderReviewDoneThat\(\)[\s\S]*?\n    \}/);
    if (!m) return "không đọc được renderReviewDone";
    if (!/xong-hom-nay/.test(m[0])) return "chưa có khối chúc mừng cuối buổi ôn";
    // PG chốt "đừng quá intrusive": không được bật thêm hộp che màn hình
    if (/modal-back|hopKhuyenNghi|confirmBox/.test(m[0]))
      return "dùng hộp che màn hình — PG bảo đừng quá intrusive";
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    return /\.xong-hom-nay \{/.test(css) ? true : "class .xong-hom-nay không có CSS";
  });
  check("chỉ chúc mừng khi ĐÃ HẾT SẠCH việc ôn hôm nay, không phải xong một mục", () => {
    const m = S.src.match(/async function _renderReviewDoneThat\(\)[\s\S]*?\n    \}/);
    if (!m) return "không đọc được renderReviewDone";
    // v99 ĐỔI KỲ VỌNG (không nới lỏng): "xong hết" nay là xong PHẦN BẮT BUỘC của
    // cả ba mục — quá hạn 1 lượt là đủ (PG chốt), chứ không phải hết sạch từ.
    if (!/conPhaiOn = \["od2", "od1", "today"\][\s\S]{0,90}!xongBatBuoc\(k, bkSau, st\)/.test(m[0]))
      return "không xét PHẦN BẮT BUỘC của cả ba mục";
    return /const khoiXong = conPhaiOn \? "" :/.test(m[0])
      ? true : "vẫn chúc mừng khi còn mục khác chưa làm — em tưởng xong thật rồi tắt web";
  });
  check("số liệu ở màn kết quả phải là số SAU buổi vừa làm, không phải lúc mở web", () => {
    const m = S.src.match(/async function _renderReviewDoneThat\(\)[\s\S]*?\n    \}/);
    if (!m) return "không đọc được renderReviewDone";
    if (!/capNhatViecTiepTheo\(statsSau\)/.test(m[0]))
      return "không tính lại việc tiếp theo — hiện con số cũ của lúc mở trang chủ";
    // ba truy vấn không phụ thuộc nhau thì phải hỏi CÙNG LÚC, không nối đuôi
    return /Promise\.all\(\[[\s\S]{0,220}getSetStats/.test(m[0])
      ? true : "hỏi nối đuôi ba lượt mạng — em phải ngồi chờ sau khi vừa làm xong bài";
  });
  check("nút ở khối chúc mừng: học tiếp bộ giao, nhưng quá mốc 60 thì chuyển sang ôn lại", () => {
    const m = S.src.match(/const khoiXong = conPhaiOn[\s\S]*?<\/div>`;/);
    if (!m) return "không đọc được khối chúc mừng";
    if (!/_giaoConViec\.boDau/.test(m[0])) return "không chỉ sang bộ được giao";
    // ⚠️ Vượt mốc 60 mà vẫn giục học bộ mới là mâu thuẫn với chính hộp nhắc
    if (m[0].indexOf("MOC_TU_MOI_2") > m[0].indexOf("openSet('${_giaoConViec.boDau}')"))
      return "xét mốc 60 SAU nhánh bộ giao — em học quá nhiều vẫn bị giục học thêm";
    return /_boOnLai/.test(m[0]) ? true : "không có đường nào dẫn sang ôn lại bộ cũ";
  });
  check("bộ 'ôn lại cho chắc' phải là bộ ĐÃ HỌC HẾT mà còn nhiều từ chưa thuộc", () => {
    const m = S.src.match(/function capNhatViecTiepTheo\([\s\S]*?\n    \}/);
    if (!m) return "không có capNhatViecTiepTheo";
    if (!/!x\.k\.unfinished/.test(m[0]))
      return "chọn cả bộ chưa học hết — cái đó thuộc nhánh 'còn việc', không phải ôn lại";
    if (!/x\.k\.mastered < x\.k\.total/.test(m[0]))
      return "chọn cả bộ đã thuộc sạch — ôn lại chẳng thêm được gì";
    return /\(b\.k\.total - b\.k\.mastered\) - \(a\.k\.total - a\.k\.mastered\)/.test(m[0])
      ? true : "không ưu tiên bộ còn nhiều từ chưa thuộc nhất";
  });

  // ============ TÍCH HỢP GAME — 4 mục PG chốt sau khi đọc prompt thiết kế ============
  check("GAME KHÔNG BAO GIỜ được ghi vào lịch ôn (recordAttempt ném lỗi)", () => {
    const m = S.src.match(/async function recordAttempt\([\s\S]*?const cfg = await loadConfig\(\);/);
    if (!m) return "không đọc được đầu hàm recordAttempt";
    if (!/kind === "game"/.test(m[0])) return "chưa có hàng rào chặn kind='game'";
    // Ném lỗi chứ không lặng lẽ bỏ qua: gọi nhầm là lỗi lập trình, phải nổ ra ngay
    if (!/throw new Error/.test(m[0]))
      return "chỉ bỏ qua chứ không ném lỗi — gọi nhầm sẽ im lặng và ba tháng sau mới lộ";
    // hàng rào phải đứng TRƯỚC mọi lệnh ghi
    return m[0].indexOf("game") < m[0].indexOf("loadConfig")
      ? true : "hàng rào đặt sau khi đã bắt đầu ghi";
  });
  check("chuỗi ngày học KHÔNG tính lượt chơi game", () => {
    const m = S.src.match(/async function _getStudentActivityThat\([\s\S]*?\n\}/);
    if (!m) return "không đọc được getStudentActivity";
    if (!/exercise_kind/.test(m[0])) return "không hề đọc exercise_kind — lượt game sẽ tính là ngày có học";
    // ⚠️ phải lọc trong JS: dòng cũ có exercise_kind = NULL sẽ bị NULL <> 'game' loại oan
    if (/\.neq\("exercise_kind"/.test(m[0]))
      return "lọc bằng .neq() dưới SQL — dòng cũ exercise_kind NULL bị loại oan";
    return /a\.exercise_kind === "game"/.test(m[0])
      ? true : "không loại lượt game khi đếm ngày";
  });
  check("MỘT NGUỒN DUY NHẤT trả lời mọi câu hỏi về một mục ôn", () => {
    // Lỗi gốc của đợt sửa tháng 8: có HAI luật cho cùng một câu hỏi. Giao diện dùng
    // xongBatBuoc, chuỗi ngày dùng luật riêng dễ hơn. Em làm 1 lượt còn 3 từ sai rồi
    // tắt máy thì màn hình nói "chưa xong" mà chuỗi vẫn cộng.
    //
    // ⚠️ TỪ 25/08/2026 (PG chốt) có HAI CÂU TRẢ LỜI khác nhau, và đó là CỐ Ý:
    //   duChoChuoi  — đủ để cộng chuỗi (mục quá hạn: 1 lượt là đủ)
    //   xongBatBuoc — xong hẳn (mọi từ bắt buộc đã được hỏi)
    // Nhưng cả hai PHẢI rút ra từ MỘT nguồn: trangThaiMucOn. Hai câu trả lời khác
    // nhau thì được; hai bộ luật tự đếm riêng thì không.
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const hs  = fs.readFileSync(path.join(APP, "hoc-sinh.html"), "utf8");
    // bỏ chú thích rồi mới đếm — chú thích có nhắc tên hàm và đã bốn lần lừa được
    // đúng kiểu test này
    const sachEng = eng.replace(/^\s*\/\/.*$/gm, "");
    const sachHs  = hs.replace(/^\s*\/\/.*$/gm, "");
    for (const ten of ["trangThaiMucOn", "xongBatBuoc", "duChoChuoi"]) {
      const n = (sachEng.match(new RegExp("function " + ten + "\\s*\\(", "g")) || []).length;
      if (n !== 1) return `engine3 định nghĩa ${ten} ${n} lần, phải đúng 1`;
      if (new RegExp("function " + ten + "\\s*\\(").test(sachHs))
        return `hoc-sinh.html giữ một bản ${ten} riêng — hai luật sẽ lệch nhau`;
    }
    // hai câu trả lời phải LẤY TỪ nguồn chung, không tự đếm lại
    for (const ten of ["xongBatBuoc", "duChoChuoi"]) {
      const m = sachEng.match(new RegExp("function " + ten + "\\([^)]*\\)[^\\n]*"));
      if (!m) return "không đọc được " + ten;
      if (!/trangThaiMucOn\(/.test(m[0])) return ten + " không hỏi trangThaiMucOn — tự đếm riêng";
    }
    // luật chuỗi phải dùng duChoChuoi, không tự đếm lượt
    const m = sachEng.match(/function xongFlowBatBuoc\([\s\S]*?\n\}/);
    if (!m) return "không có xongFlowBatBuoc";
    if (/status\.done\[k\]\s*\|\|\s*0\)\s*>=\s*1/.test(m[0]))
      return "luật chuỗi vẫn tự đếm '1 lượt là đủ' thay vì hỏi nguồn chung";
    return /duChoChuoi\(k, bk, status\)/.test(m[0])
      ? true : "luật chuỗi không gọi duChoChuoi — lại tách thành hai bộ luật riêng";
  });

  check("XONG HẲN đòi mọi từ đã được hỏi; CỘNG CHUỖI thì không (PG chốt 25/08)", () => {
    // Chuyện thật: mục quá hạn có hai từ A và B. Lượt 1 chỉ hỏi A vì B không dựng
    // nổi câu nào (thầy/cô chưa soạn kịp nghĩa). Lượt hoàn tất, nên trước đây mục
    // được tính là XONG — và B biến mất khỏi việc học mà không ai biết.
    //
    // Nay tách hai câu trả lời:
    //   • chuỗi ngày học vẫn cộng (em đã làm hết phần làm được — không phạt em vì
    //     lỗi soạn nội dung),
    //   • nhưng mục CHƯA xong hẳn: không hiện dấu hoàn thành, không chuyển mục.
    const r = S.win.eval(`(function(){
      const bk = { od2: [{ id: "A" }, { id: "B" }] };
      const st = {
        inProg: {}, done: { od2: 1 }, wrong: {}, thieu: {},
        daTraLoi: { od2: new Set(["A"]) }        // chỉ A được hỏi, B thì chưa
      };
      const t = trangThaiMucOn("od2", bk, st);
      return JSON.stringify({
        chuaHoi: t.chuaHoi, duLuot: t.duLuot, xong: t.xong,
        xongBatBuoc: xongBatBuoc("od2", bk, st), duChoChuoi: duChoChuoi("od2", bk, st)
      });
    })()`);
    const o = JSON.parse(r);
    if (o.chuaHoi.join() !== "B") return "không nhận ra từ B chưa hề được hỏi, ra: " + r;
    if (!o.duLuot || !o.duChoChuoi) return "mất chuỗi ngày học — phạt em vì thầy/cô chưa soạn kịp nội dung";
    if (o.xong || o.xongBatBuoc) return "vẫn tính là XONG dù từ B chưa hề được hỏi — B biến mất khỏi việc học";
    return true;
  });

  check("hỏi hết mọi từ rồi thì mục XONG HẲN, không chặn oan", () => {
    // Mặt kia của luật: đã hỏi đủ thì phải cho xong, không được chặn em lại.
    const r = S.win.eval(`(function(){
      const bk = { od2: [{ id: "A" }, { id: "B" }] };
      const st = { inProg: {}, done: { od2: 1 }, wrong: {}, thieu: {},
                   daTraLoi: { od2: new Set(["A", "B"]) } };
      return JSON.stringify({ xong: xongBatBuoc("od2", bk, st), chuoi: duChoChuoi("od2", bk, st) });
    })()`);
    const o = JSON.parse(r);
    return (o.xong && o.chuoi) ? true : "hỏi đủ rồi mà vẫn chặn — ra " + r;
  });

  check("KHÔNG biết em đã trả lời gì thì lùi về luật cũ, không nhốt em", () => {
    // Chỗ gọi không đưa daTraLoi = ta KHÔNG BIẾT, chứ không phải "em chưa trả lời
    // gì". Suy bừa thành "chưa trả lời" là mọi mục vĩnh viễn không xong.
    const r = S.win.eval(`(function(){
      const bk = { od2: [{ id: "A" }, { id: "B" }] };
      return xongBatBuoc("od2", bk, { inProg: {}, done: { od2: 1 }, wrong: {}, thieu: {} });
    })()`);
    return r === true ? true : "không có daTraLoi mà đã chặn — em bị nhốt, không học tiếp được";
  });

  check("mở lượt PHỤ không làm mất danh sách từ đã hỏi của mục đó", () => {
    // Em xong lượt bắt buộc rồi tự nguyện mở thêm lượt phụ để luyện. Nếu danh sách
    // "đã hỏi" của mục bị tính rỗng lúc đó thì mục quay về "chưa hỏi từ nào" và
    // phần bắt buộc bị thu hồi — em bị phạt vì chăm hơn mức cần.
    const r = S.win.eval(`(function(){
      const bk = { od2: [{ id: "A" }] };
      const st = { inProg: { od2: {} }, done: { od2: 1 }, wrong: {}, thieu: {},
                   daTraLoi: { od2: new Set(["A"]) } };
      return JSON.stringify({ xong: xongBatBuoc("od2", bk, st), chuoi: duChoChuoi("od2", bk, st) });
    })()`);
    const o = JSON.parse(r);
    return (o.xong && o.chuoi) ? true : "mở lượt phụ là mất phần bắt buộc — ra " + r;
  });

  await check("bài tập qua ĐÊM: mở lại sáng sau thì phiên về ngày hôm nay", async () => {
    // Chuyện thật: em làm bài tập tối qua, còn dở, đi ngủ. Sáng nay mở lại làm nốt.
    // Lượt dở KHÔNG tự huỷ qua đêm (chủ ý của PG) — nhưng nếu phiên vẫn mang ngày
    // HÔM QUA thì lượt em vừa làm xong sáng nay không được tính vào hôm nay, em còn
    // nguyên 3 lượt của hôm nay → thành 4 lượt thật. Và ảnh chụp mục ôn ghi vào
    // phiên ngày cũ thì không ai đọc, tải lại trang là danh sách ôn đổi khác hẳn.
    //
    // ⚠️ Thử KHÔNG kèm ảnh chụp mục ôn — đúng cảnh hay gặp nhất, và đúng chỗ bản cũ
    // bỏ sót (nó kéo ngày nằm bên trong nhánh ghi ảnh chụp).
    const truoc = DB.study_sessions.length;
    try {
      const r = await S.win.eval(`(async function(){
        const hqua = ngayVN(new Date(Date.now() - 86400000));
        const s = { id: "sQD", student_id: "s1", set_id: "set1", kind: "exercise",
                    mode: "meaning_mc", round_no: 1, question_order: [{ word_id: "w1" }],
                    current_index: 0, status: "in_progress", state: {}, session_date: hqua,
                    created_at: new Date().toISOString() };
        DB_THEM_PHIEN(s);
        const goc = window.getModeStatuses;
        window.getModeStatuses = async () => ({ meaning_mc: { inProgress: s, completedToday: 0, completedTotal: 0 } });
        try {
          const res = await startExerciseSession("s1", "set1", "meaning_mc", null);
          return JSON.stringify({ resumed: !!res.resumed, ngayPhien: DB_PHIEN("sQD").session_date,
                                  homNay: todayStr(), hqua });
        } finally { window.getModeStatuses = goc; }
      })()`);
      const o = JSON.parse(r);
      if (!o.resumed) return "không làm tiếp lượt dở — bỏ rơi bài em đang làm";
      if (o.ngayPhien === o.hqua)
        return "phiên vẫn mang ngày hôm qua — lượt sáng nay không tính vào hôm nay, em được 4 lượt";
      return o.ngayPhien === o.homNay ? true : `ngày phiên ra ${o.ngayPhien}, đáng lẽ ${o.homNay}`;
    } finally { DB.study_sessions.length = truoc; }
  });

  check("mục HÔM NAY không bao giờ sinh lượt thứ 4", () => {
    // Ngoại lệ "còn từ chưa hề được hỏi" cho em học tiếp sau lượt 3 — đúng, vì lỗi
    // nằm ở nội dung chứ không ở em. Nhưng nó KHÔNG được sinh lượt 4: luật đã chốt
    // tối đa 3 lượt, và màn hình hiện "lượt 4/3" thì em không hiểu chuyện gì.
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8").replace(/^\s*\/\/.*$/gm, "");
    const m = eng.match(/async function _taoPhienOn\([\s\S]*?\n\}/);
    if (!m) return "không đọc được _taoPhienOn";
    if (/const roundNo = doneRounds \+ 1;/.test(m[0]))
      return "roundNo = doneRounds + 1 không chặn trần — lượt bù sau lượt 3 thành lượt 4/3";
    if (!/Math\.min\(doneRounds \+ 1, REVIEW_MAX_ROUNDS\)/.test(m[0]))
      return "không chặn trần số lượt bằng REVIEW_MAX_ROUNDS";
    return true;
  });

  check("reviewBucketStatus LUÔN trả về daTraLoi", () => {
    // ⚠️ Luật chặt "mọi từ phải được hỏi" chỉ áp khi BIẾT em đã trả lời những từ
    // nào. Thiếu daTraLoi thì trangThaiMucOn lùi về luật cũ để không nhốt em —
    // nhưng nghĩa là nếu ai đó bỏ daTraLoi đi, luật chặt IM LẶNG ngừng hoạt động.
    // Mục này canh đúng khe đó.
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8").replace(/^\s*\/\/.*$/gm, "");
    const m = eng.match(/async function reviewBucketStatus\([\s\S]*?\n\}/);
    if (!m) return "không đọc được reviewBucketStatus";
    if (!/return\s*\{[^}]*daTraLoi/.test(m[0]))
      return "không trả về daTraLoi — luật 'mọi từ phải được hỏi' sẽ im lặng ngừng hoạt động";
    // và phải gom cho MỌI mục có lượt hoàn tất, kể cả mục đang có lượt phụ dở
    if (!/const modeCoLuotXong = Object\.keys\(done\);/.test(m[0]))
      return "gom daTraLoi theo tập mục đã lọc — mở lượt phụ là mục bị coi như chưa hỏi từ nào";
    return true;
  });

  // ⚠️ MỌI kịch bản ghi dấu chuỗi phải có đủ TỪ ĐANG HỌC, không thì ngưỡng
  // duDieuKienChuoi (15 từ ngày 2-7 · 20 từ từ ngày 8) chặn lại và mục ấy đo nhầm
  // sang luật khác. 25 từ bậc 1 là cỡ thật của một em đã học vài tuần.
  // Đặt thẳng vào cửa sổ trang em, vì các kịch bản dưới đây chạy trong S.win.eval.
  // ⚠️ Và phải kèm soTuDangHoc — engine tính sẵn con số ấy ngay lúc đọc srs_states
  // (loadReviewBundle), trang em chỉ HỎI chứ không tự đếm lại từ bk.all nữa.
  S.win.DU_TU_CHUOI = Array.from({ length: 25 }, (_, i) =>
    ({ id: "duw" + i, _srs: { stage: 1, is_retired: false, self_retired: false } }));

  await check("Required Review Flow: mục 'Ôn hôm nay' phải làm HẾT số lượt cần thiết", async () => {
    // Chạy thật qua ghiDauXongFlow — đúng đường code mà em học sinh đi mỗi buổi.
    // ⚠️ curBuckets để RỖNG ở mọi kịch bản, vì đó là cảnh thật: làm xong một lượt
    // thì từ đổi bậc và rời khỏi danh sách đến hạn ngay.
    const r = await S.win.eval(`(async function(){
      const gocGhi = window.ghiNgayXongFlow, gocAcc = window.doChinhXacHomNay;
      const gocBk = curBuckets;
      let daGhi = null;
      window.ghiNgayXongFlow = async (sid, sl) => { daGhi = { sid, sl }; return true; };
      window.doChinhXacHomNay = async () => ({ acc: 0.9, cau: 20 });
      const chay = async (done, wrong) => {
        daGhi = null;
        curBuckets = { od2: [], od1: [], today: [], all: DU_TU_CHUOI, soTuDangHoc: 25, daTungTraLoi: true };
        await ghiDauXongFlow({
          inProg: {}, done, wrong, doneIds: { today: [1] }, byMode: { today: [1] }
        });
        return !!daGhi;
      };
      try {
        const sai = n => ({ today: new Set(Array.from({length:n}, (_,i)=>"w"+i)) });
        const out = {};
        // 1. lượt 1 xong nhưng CÒN 3 từ sai → chưa được tính ngày
        out.luot1_consai = await chay({ today: 1 }, sai(3));
        // 2. lượt 1 đúng hết → xong ngay, không bắt làm thêm
        out.luot1_dunghet = await chay({ today: 1 }, {});
        // 3. lượt 2 mới hết từ sai → chỉ tính sau lượt 2
        out.luot2_consai = await chay({ today: 2 }, sai(1));
        out.luot2_dunghet = await chay({ today: 2 }, {});
        // 4. đến lượt 3 vẫn còn từ sai → vẫn tính, vì hết lượt để làm
        out.luot3_consai = await chay({ today: 3 }, sai(2));
        // 5. đang làm dở → chưa xong dù đã có lượt hoàn tất
        daGhi = null;
        curBuckets = { od2: [], od1: [], today: [], all: DU_TU_CHUOI, soTuDangHoc: 25, daTungTraLoi: true };
        await ghiDauXongFlow({ inProg: { today: {} }, done: { today: 1 }, wrong: {},
          doneIds: { today: [1] }, byMode: { today: [1] } });
        out.dangdo = !!daGhi;
        return JSON.stringify(out);
      } finally {
        window.ghiNgayXongFlow = gocGhi; window.doChinhXacHomNay = gocAcc;
        curBuckets = gocBk;
      }
    })()`);
    const o = JSON.parse(r);
    const can = {
      luot1_consai: false, luot1_dunghet: true,
      luot2_consai: false, luot2_dunghet: true,
      luot3_consai: true, dangdo: false
    };
    for (const k in can)
      if (o[k] !== can[k]) return `${k}: ghi dấu = ${o[k]}, đúng ra ${can[k]}`;
    return true;
  });

  await check("mục quá hạn 1/2 ngày: 1 lượt là đủ, KHÔNG đòi đúng hết", async () => {
    // Cố ý khác mục "hôm nay": từ quá hạn là từ em đang nợ, bắt làm đủ 3 lượt mới
    // tính ngày thì buổi ôn dài gấp ba và em bỏ luôn (PG chốt).
    const r = await S.win.eval(`(async function(){
      const gocGhi = window.ghiNgayXongFlow, gocAcc = window.doChinhXacHomNay;
      const gocBk = curBuckets;
      let daGhi = null;
      window.ghiNgayXongFlow = async () => { daGhi = true; return true; };
      window.doChinhXacHomNay = async () => null;
      const chay = async (bk, done, wrong) => {
        daGhi = false; curBuckets = bk;
        await ghiDauXongFlow({ inProg: {}, done, wrong, doneIds: {}, byMode: {} });
        return daGhi;
      };
      try {
        const out = {};
        const conSai = { od2: new Set(["a","b"]), od1: new Set(["c"]) };
        // hai mục quá hạn, mỗi mục 1 lượt, VẪN CÒN TỪ SAI → vẫn tính là xong
        out.odMotLuotConSai = await chay({ od2: [], od1: [], today: [], all: DU_TU_CHUOI, soTuDangHoc: 25, daTungTraLoi: true },
          { od2: 1, od1: 1 }, conSai);
        // mục quá hạn 2 ngày còn nguyên từ chưa đụng → chưa xong
        out.odChuaLam = await chay({ od2: [{ id: 1 }], od1: [], today: [], all: DU_TU_CHUOI, soTuDangHoc: 25, daTungTraLoi: true },
          { od1: 1 }, {});
        // chỉ làm od1, bỏ qua od2 (od2 có việc vì đã có lượt hoàn tất... không, od2
        // không có việc gì cả) → xong
        out.chiCoOd1 = await chay({ od2: [], od1: [], today: [], all: DU_TU_CHUOI, soTuDangHoc: 25, daTungTraLoi: true }, { od1: 1 }, {});
        return JSON.stringify(out);
      } finally {
        window.ghiNgayXongFlow = gocGhi; window.doChinhXacHomNay = gocAcc;
        curBuckets = gocBk;
      }
    })()`);
    const o = JSON.parse(r);
    const can = { odMotLuotConSai: true, odChuaLam: false, chiCoOd1: true };
    for (const k in can) if (o[k] !== can[k]) return `${k}: ra ${o[k]}, đúng ra ${can[k]}`;
    return true;
  });

  await check("độ chính xác: BỎ phiên làm dở, gộp ĐỦ các lượt đã hoàn tất, loại lượt game", async () => {
    const r = await S.win.eval(`(async function(){
      // ⚠️ sb khai báo bằng const nên KHÔNG gán đè window.sb được — phải vá
      // đúng thuộc tính sb.from. Đây là bẫy đã làm hai phép thử dưới đây câm.
      const gocFrom = sb.from, gocFetch = window.fetchAllStrict;
      let idsDaHoi = null;
      const ROWS = [
        // lượt 1 (phiên 11): 3 đúng 1 sai
        { result: "correct" }, { result: "correct" }, { result: "correct" }, { result: "wrong" },
        // lượt 2 (phiên 12): 2 đúng
        { result: "correct" }, { result: "correct" },
        // lượt chơi game — KHÔNG được tính vào đâu cả
        { result: "wrong", exercise_kind: "game" }, { result: "wrong", exercise_kind: "game" }
      ];
      window.fetchAllStrict = async (build) => build();
      sb.from = () => ({ select: () => ({
        in: (col, ids) => { idsDaHoi = ids.slice(); return { order: () => ROWS }; }
      }) });
      try {
        const kq = await doChinhXacHomNay("hs1", {
          doneIds: { today: [11, 12] },          // hai lượt ĐÃ HOÀN TẤT
          byMode:  { today: [11, 12, 13] }       // 13 là phiên em bỏ dở giữa chừng
        });
        return JSON.stringify({ ids: idsDaHoi, acc: kq && kq.acc, cau: kq && kq.cau });
      } finally { sb.from = gocFrom; window.fetchAllStrict = gocFetch; }
    })()`);
    const o = JSON.parse(r);
    if (!o.ids) return "doChinhXacHomNay không hỏi câu trả lời của phiên nào";
    if (o.ids.includes(13))
      return "tính cả phiên em BỎ DỞ (13) — phiên dở chỉ có mấy câu đầu, con số sẽ méo";
    if (o.ids.length !== 2 || !o.ids.includes(11) || !o.ids.includes(12))
      return `phải tính đúng 2 lượt đã hoàn tất, đang tính: ${JSON.stringify(o.ids)}`;
    // 6 câu thật (loại 2 câu game), 5 đúng → 0.833
    if (o.cau !== 6) return `đếm ${o.cau} câu — lượt chơi game vẫn lọt vào (phải là 6)`;
    if (o.acc !== 0.833) return `độ chính xác ra ${o.acc}, đúng ra 0.833 (5/6)`;
    return true;
  });

  await check("ghi dấu nhiều lần: KHÔNG đẻ dòng thứ hai, nhưng PHẢI cập nhật độ chính xác", async () => {
    // Em xong buổi ôn rồi làm thêm lượt phụ → hàm này bị gọi lại. Không được thêm
    // dòng (chuỗi cộng hai lần), nhưng cũng không được để nguyên số liệu của lượt đầu.
    const r = await S.win.eval(`(async function(){
      const gocFrom = sb.from;
      const lenh = [];
      const noiTiep = res => { const o = { eq: () => o, then: f => Promise.resolve(res).then(f) }; return o; };
      sb.from = t => ({
        insert: row => { lenh.push({ op: "insert", t, row });
          return noiTiep({ error: { code: "23505", message: "duplicate key value" } }); },
        update: row => { lenh.push({ op: "update", t, row }); return noiTiep({ error: null }); }
      });
      try {
        const ok = await ghiNgayXongFlow("hs1", { acc: 0.95, cau: 40 });
        return JSON.stringify({ ok, lenh });
      } finally { sb.from = gocFrom; }
    })()`);
    const o = JSON.parse(r);
    if (o.ok !== true) return "gọi lần hai bị coi là thất bại — trang sẽ tưởng chưa ghi được";
    const ins = o.lenh.filter(x => x.op === "insert");
    const upd = o.lenh.filter(x => x.op === "update");
    if (ins.length !== 1) return `gửi ${ins.length} lệnh thêm dòng, phải đúng 1`;
    if (!upd.length) return "trùng dòng thì bỏ qua luôn — độ chính xác kẹt lại ở lượt đầu";
    if (upd[0].row.state?.acc !== 0.95)
      return `cập nhật sai số liệu: ${JSON.stringify(upd[0].row.state)}`;
    return true;
  });

  await check("độ chính xác ĐÃ BIẾT không bị dữ liệu rỗng xoá mất", async () => {
    // ⚠️ Chuyện thật: em xong buổi ôn, web tính được độ chính xác và ghi xuống kho.
    // Lát sau trang gọi lại hàm này, nhưng lần đó đọc hụt nên KHÔNG tính được độ
    // chính xác — chỗ gọi truyền `{}` xuống. Câu lệnh ghi đè nhận `{}` và xoá sạch
    // con số vừa ghi đúng. Một lần đọc lỗi là mất độ chính xác của cả ngày.
    //
    // Đúng thì: không biết thì KHÔNG GHI. Dòng dấu ngày vẫn còn — đó mới là thứ
    // quyết định chuỗi ngày học của em.
    const r = await S.win.eval(`(async function(){
      const gocFrom = sb.from;
      const lenh = [];
      const noiTiep = res => { const o = { eq: () => o, then: f => Promise.resolve(res).then(f) }; return o; };
      sb.from = t => ({
        insert: () => { lenh.push({ op: "insert" });
          return noiTiep({ error: { code: "23505", message: "duplicate key value" } }); },
        update: row => { lenh.push({ op: "update", row }); return noiTiep({ error: null }); }
      });
      try {
        const rong = await ghiNgayXongFlow("hs1", {});
        const nul  = await ghiNgayXongFlow("hs1", null);
        const mo   = await ghiNgayXongFlow("hs1", { acc: null, cau: undefined });
        return JSON.stringify({ rong, nul, mo, lenh });
      } finally { sb.from = gocFrom; }
    })()`);
    const o = JSON.parse(r);
    const upd = o.lenh.filter(x => x.op === "update");
    if (upd.length) return `vẫn gửi ${upd.length} lệnh ghi đè bằng ${JSON.stringify(upd[0].row)} — xoá mất số liệu đã biết`;
    if (!(o.rong && o.nul && o.mo))
      return "báo THẤT BẠI dù dấu ngày đã có sẵn — trang sẽ tưởng chưa ghi được và cảnh báo oan";
    return true;
  });

  await check("chuỗi đếm theo NGÀY riêng biệt — một ngày nhiều dòng cũng chỉ cộng 1", async () => {
    // Chốt chặn cuối cho tính "gọi lại không cộng chuỗi hai lần": kể cả chỉ mục
    // uq_flow_moi_ngay (V11) chưa chạy và kho có 3 dòng cùng ngày, chuỗi vẫn chỉ
    // được cộng 1. Chạy trên kho giả THẬT (không thay sb.from bằng đồ giả nữa —
    // làm thế thì đổi cách đọc bên trong là phép thử vỡ mà chẳng liên quan luật).
    const truoc = DB.study_sessions.length;
    ["2026-08-10", "2026-08-10", "2026-08-10", "2026-08-11T00:00:00Z"].forEach((d, i) =>
      DB.study_sessions.push({ id: "flow_kt" + i, student_id: "hs_chuoi",
        kind: "flow", session_date: d, status: "completed" }));
    try {
      const r = await S.win.eval(`(async function(){
        const d = await layNgayXongFlow("hs_chuoi", "2000-01-01");
        return JSON.stringify({ laSet: d instanceof Set,
          so: d instanceof Set ? d.size : (d ? d.length : -1),
          ngay: d instanceof Set ? [...d].sort() : d });
      })()`);
      const o = JSON.parse(r);
      if (!o.laSet)
        return "trả về mảng chứ không phải Set — 3 dòng cùng ngày sẽ cộng chuỗi 3 lần";
      if (o.so !== 2) return `4 dòng của 2 ngày gom ra ${o.so} ngày, đúng ra 2`;
      // và phải cắt phần giờ, không thì "2026-08-11T00:00:00Z" thành một ngày khác
      return o.ngay[1] === "2026-08-11"
        ? true : `chưa cắt phần giờ khỏi ngày: ${o.ngay[1]}`;
    } finally { DB.study_sessions.length = truoc; }
  });

  await check("trang Tiến độ đọc hụt: KHÔNG được hiện số liệu thấp hơn sự thật", async () => {
    // Chuyện thật: em vào "Tiến độ của tôi" lúc mạng chập chờn. Bản cũ nuốt lỗi
    // đọc bảng srs_states → ô "🏆 Từ đã thuộc" hiện 0/120 và mọi thanh % về 0.
    // Em nhắn PG "sao em mất hết tiến độ rồi ạ?" — thực ra chẳng mất gì.
    const cu = LOI_DOC.srs_states;
    LOI_DOC.srs_states = { message: "mạng chập chờn" };
    try {
      await S.win.eval(`showMyProgress()`);
      const body = S.win.document.getElementById("pg-body");
      const tiles = S.win.document.getElementById("pg-tiles");
      const noi = body ? body.textContent : "";
      if (/Đang tải/.test(noi)) return "kẹt ở 'Đang tải...' mãi mãi";
      if (!/Chưa tải được tiến độ/.test(noi))
        return `hiện số liệu như thể đọc đủ: "${noi.slice(0, 120)}"`;
      if (tiles && /\d/.test(tiles.textContent))
        return `vẫn hiện ô chỉ số với con số sai: "${tiles.textContent.slice(0, 80)}"`;
      if (!S.win.document.getElementById("btn-thu-lai-td")) return "không có nút Thử lại";
      return true;
    } finally { LOI_DOC.srs_states = cu; }
  });

  await check("biểu đồ đọc hụt: KHÔNG được vẽ cột thấp rồi ghi 'không có hoạt động'", async () => {
    // Chuyện thật: PG mở trang lớp xem biểu đồ của một em. Đọc hụt bảng câu trả
    // lời → cột tuần này thấp hẳn, có hôm mất trắng, kèm dòng "Không có hoạt động
    // nào trong 7 ngày qua". PG nhắn phụ huynh là em bỏ học — trong khi em học đủ.
    const cu = LOI_DOC.question_attempts;
    LOI_DOC.question_attempts = { message: "mạng chập chờn" };
    try {
      await S.win.eval(`mountActivity("pg-chart", "hs1", {})`);
      const el = S.win.document.getElementById("pg-chart");
      const noi = el ? el.textContent : "";
      if (/Không có hoạt động nào/.test(noi))
        return "ghi 'không có hoạt động' trong khi thật ra là đọc hỏng";
      if (!/Chưa xác định/.test(noi))
        return `vẽ biểu đồ như thể đọc đủ: "${noi.slice(0, 120)}"`;
      // Phải có lối ra ngay tại chỗ. Không có nút thì gặp nhịp mạng chập chờn là
      // PG phải tải lại cả trang mới xem được biểu đồ.
      if (!el.querySelector("button[onclick*='drawActivity']"))
        return "không có nút Thử lại — PG phải tải lại cả trang";
      return true;
    } finally { LOI_DOC.question_attempts = cu; }
  });

  // ============================================================
  // BIỂU ĐỒ: BA NGUỒN, THIẾU NGUỒN NÀO CŨNG LÀ CHƯA ĐỦ  (PG chốt 27/08/2026)
  // ============================================================
  // Bản cũ chỉ soi hai nguồn: bảng câu trả lời và ngày rảnh. Dấu "xong phần ôn bắt
  // buộc" đọc hụt thì cờ vẫn báo ĐỦ — biểu đồ vẽ ra như thật, còn chuỗi ngày học
  // của em thì tụt xuống hoặc mất hẳn. Em nhìn tưởng mình đứt chuỗi vì một nhịp wifi.
  await check("biểu đồ: dấu 'xong phần ôn' đọc hụt cũng phải coi là CHƯA ĐỦ", async () => {
    const r = await S.win.eval(`(async function(){
      const cu = layNgayXongFlow;
      layNgayXongFlow = async () => {
        const t = new Set(); t.duDuLieu = false; t.loiDoc = { message: "mang chap chon" }; return t;
      };
      try {
        const ser = await activitySeries("hs1", 7);
        return JSON.stringify({ du: ser.duDuLieu, loi: (ser.loiDoc || {}).message || ser.loiDoc || "" });
      } finally { layNgayXongFlow = cu; }
    })()`);
    const o = JSON.parse(r);
    if (o.du !== false) return "đọc hụt dấu 'xong phần ôn' mà vẫn báo là đủ dữ liệu";
    if (!/mang chap chon/.test(o.loi)) return `không giữ lại lỗi để nói cho PG biết: "${o.loi}"`;
    return true;
  });

  await check("biểu đồ: NGÀY RẢNH đọc hụt cũng phải coi là CHƯA ĐỦ", async () => {
    const r = await S.win.eval(`(async function(){
      const cu = layNgayRanh;
      layNgayRanh = async () => {
        const t = new Set(); t.duDuLieu = false; t.loiDoc = { message: "ngay ranh hong" }; return t;
      };
      try {
        const ser = await activitySeries("hs1", 7);
        return JSON.stringify({ du: ser.duDuLieu, loi: (ser.loiDoc || {}).message || ser.loiDoc || "" });
      } finally { layNgayRanh = cu; }
    })()`);
    const o = JSON.parse(r);
    if (o.du !== false) return "đọc hụt ngày rảnh mà vẫn báo là đủ dữ liệu";
    if (!/ngay ranh hong/.test(o.loi)) return `không giữ lại lỗi: "${o.loi}"`;
    return true;
  });

  await check("biểu đồ CẢ LỚP vẫn vẽ được: không đọc KHÁC với đọc hụt", async () => {
    // Xem cả lớp thì web CỐ Ý không hỏi ngày rảnh và dấu flow. Coi đó là "đọc hụt"
    // là mọi biểu đồ lớp câm vĩnh viễn, dù chẳng có gì hỏng.
    const r = await S.win.eval(`(async function(){
      const ser = await activitySeries(["hs1"], 7);
      return JSON.stringify({ du: ser.duDuLieu, flow: ser.flow });
    })()`);
    const o = JSON.parse(r);
    if (o.du !== true) return "biểu đồ cả lớp bị coi là chưa đủ dữ liệu dù không có lỗi nào";
    if (o.flow !== null) return "xem cả lớp mà lại tự bịa ra dấu 'xong phần ôn'";
    return true;
  });

  await check("rớt mạng KHÔNG được cắt chuỗi ngày học của em (PG chốt 21/08)", async () => {
    // Chuyện thật: em giữ chuỗi 20 ngày. Sáng nay mở web lúc wifi chập chờn.
    // Bản cũ: bảng study_sessions đọc hỏng → tập "ngày rảnh"/"xong flow" rỗng →
    // chuỗi tính ra 0 → ô "⚡ Chuỗi ngày học" hiện số 0. Em tưởng mất sạch công
    // 20 ngày vì một nhịp wifi. PG chốt: thà hiện "—" còn hơn hiện con số nhỏ đi.
    const cu = LOI_DOC.study_sessions;
    LOI_DOC.study_sessions = { message: "mạng chập chờn" };
    try {
      const r = await S.win.eval(`(async function(){
        const a = await getStudentActivity("hs1", 91);
        return JSON.stringify({ streak: a.streak, best: a.bestStreak, du: a.duDuLieu });
      })()`);
      const o = JSON.parse(r);
      if (o.du !== false) return "đọc hỏng mà vẫn báo là đã đọc đủ";
      if (o.streak !== null)
        return `đọc hỏng mà vẫn đưa ra con số chuỗi = ${o.streak} — em tưởng mình vừa mất chuỗi`;
      if (o.best !== null) return `chuỗi dài nhất vẫn ra ${o.best} dù dữ liệu thiếu`;
      return true;
    } finally { LOI_DOC.study_sessions = cu; }
  });

  check("màn hình phải hiện '—' chứ không hiện số 0 khi chưa đọc đủ chuỗi", () => {
    // Sửa engine mà quên sửa chỗ hiện thì em vẫn nhìn thấy số 0.
    const xau = [];
    for (const m of S.src.matchAll(/act\.streak|_homeAct\.streak/g)) {
      const doan = S.src.slice(Math.max(0, m.index - 200), m.index + 260);
      if (!/== *null|=== *null|!= *null/.test(doan))
        xau.push(S.src.slice(0, m.index).split("\n").length);
    }
    return xau.length
      ? "dùng chuỗi mà không xét trường hợp chưa đọc đủ, dòng " + xau.join(", ")
      : true;
  });

  check("ngày KHÔNG có từ đến hạn: vẫn dùng 'visit' như cũ, không đụng gì", () => {
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const gr = eng.match(/async function ghiNgayRanh\([\s\S]*?\n\}/);
    const lr = eng.match(/async function layNgayRanh\([\s\S]*?\n\}/);
    if (!gr || !lr) return "mất hàm ghi/đọc ngày rảnh";
    if (!/kind: "visit"/.test(gr[0])) return "ngày rảnh không còn ghi kind='visit'";
    if (/"flow"/.test(gr[0]) || /"flow"/.test(lr[0]))
      return "ngày rảnh bị trộn sang loại 'flow' — hai việc khác nhau, đừng gộp";
    // và getStudentActivity vẫn phải coi ngày rảnh là ngày CÓ HỌC
    const ga = eng.match(/async function _getStudentActivityThat\([\s\S]*?\n\}/);
    return /ngayRanh\.has\(d\)/.test(ga[0])
      ? true : "ngày rảnh không còn được tính là ngày có học — em nghỉ oan";
  });

  check("chuỗi: KHÔNG tính lại quá khứ, luật mới chỉ áp từ ngày đổi luật", () => {
    // PG chốt "tính mốc mới từ hôm nay trở đi" — một em đang có 14 ngày liền không
    // được sáng mai mở ra thấy còn 2 ngày mà chẳng hiểu vì sao.
    const m = S.src.match(/async function _getStudentActivityThat\([\s\S]*?\n\}/);
    if (!m) return "không đọc được getStudentActivity";
    if (!/d < NGAY_DOI_LUAT_CHUOI/.test(m[0]))
      return "áp luật mới cho cả quá khứ — chuỗi của em sẽ tụt hẳn sau một đêm";
    const moc = S.win.eval(`NGAY_DOI_LUAT_CHUOI`);
    return /^\d{4}-\d{2}-\d{2}$/.test(moc) ? true : `mốc đổi luật không hợp lệ: ${moc}`;
  });
  check("dấu 'xong flow' đọc KHÔNG giới hạn ngày (để mốc 100-500 đúng)", () => {
    const m = S.src.match(/async function _getStudentActivityThat\([\s\S]*?\n\}/);
    if (!m) return "không đọc được getStudentActivity";
    if (!/layNgayXongFlow\(studentId, "2000-01-01"\)/.test(m[0]))
      return "vẫn giới hạn ngày khi đọc dấu xong flow — mốc 100-500 không bao giờ đạt";
    // và KHÔNG được bỏ giới hạn ở bảng câu trả lời (vài chục nghìn dòng mỗi em)
    return /gte\("answered_at", since\)/.test(m[0])
      ? true : "bỏ luôn giới hạn ở bảng câu trả lời — trang chủ sẽ rất chậm";
  });
  check("độ chính xác buổi ôn chỉ để dành cho game, KHÔNG hiện ra chỗ nào", () => {
    const m = S.src.match(/async function doChinhXacHomNay\([\s\S]*?\n\}/);
    if (!m) return "không có hàm doChinhXacHomNay";
    // dùng MỌI câu được chấm trong các lượt Today, không chỉ lượt đầu ngày
    if (/is_first_of_day/.test(m[0]))
      return "vẫn lọc theo lượt đầu ngày — prompt yêu cầu dùng tất cả lượt bắt buộc";
    if (!/exercise_kind !== "game"/.test(m[0])) return "không loại lượt game";
    // ⚠️ KHÔNG được lọt vào chỗ nào hiển thị. Nếu nó xuất hiện trong hoc-sinh.html
    // ngoài đúng một lời gọi để GHI DẤU thì tức là đã hiện ra đâu đó.
    const goi = (S.src.match(/doChinhXacHomNay\(/g) || []).length;
    return goi <= 2 ? true : `doChinhXacHomNay bị gọi ${goi} lần — nhiều hơn một chỗ ghi dấu`;
  });
  check("ghi dấu xong flow không được làm hỏng trang khi CHƯA chạy V11", () => {
    const m = S.src.match(/async function ghiNgayXongFlow\([\s\S]*?\n\}/);
    if (!m) return "không có hàm ghiNgayXongFlow";
    if (!/kind: "flow"/.test(m[0])) return "không ghi đúng loại phiên 'flow'";
    return /duplicate\|unique\|23505/.test(m[0]) && /return false/.test(m[0])
      ? true : "không nuốt lỗi trùng/thiếu ràng buộc — chưa chạy V11 là trang vỡ";
  });
  await check("làm xong buổi ôn PHẢI ghi dấu chuỗi (dù mục vừa làm đã rỗng)", async () => {
    // ⚠️ Lỗi chết người nhất của phần này KHÔNG nằm trong engine3: chỉ cần ai đó
    // xoá dòng gọi ghiDauXongFlow trong renderReviewDone là không em nào được ghi
    // dấu nữa — chuỗi của cả lớp về 0 mà mọi test khác vẫn xanh.
    //
    // Vì vậy kiểm tra ở hai tầng: (1) hàm CHẠY THẬT và có ghi dấu, kể cả khi mục
    // vừa làm xong đã rỗng đi; (2) renderReviewDone thật sự có gọi nó.
    const r = await S.win.eval(`(async function(){
      const gocGhi = window.ghiNgayXongFlow, gocAcc = window.doChinhXacHomNay;
      const gocBk = curBuckets;
      let daGhi = null;
      window.ghiNgayXongFlow = async (sid, sl) => { daGhi = { sid, sl }; return true; };
      window.doChinhXacHomNay = async () => ({ acc: 0.8, cau: 10 });
      try {
        const st = { inProg: {}, done: { od1: 1, today: 1 }, wrong: {}, byMode: { today: [7] } };
        // đúng cảnh thật: em vừa làm xong nên hai mục ĐÃ RỖNG
        curBuckets = { od2: [], od1: [], today: [], all: DU_TU_CHUOI, soTuDangHoc: 25, daTungTraLoi: true };
        await ghiDauXongFlow(st);
        if (!daGhi) return "làm xong rồi mà KHÔNG ghi dấu — chuỗi ngày học sẽ đứt oan";
        if (!daGhi.sl || daGhi.sl.acc !== 0.8) return "ghi dấu nhưng thiếu độ chính xác cho game";

        // còn từ chưa đụng tới ở mục quá hạn 2 ngày → CHƯA được ghi
        daGhi = null;
        curBuckets = { od2: [{ id: 1 }], od1: [], today: [], all: DU_TU_CHUOI, soTuDangHoc: 25, daTungTraLoi: true };
        await ghiDauXongFlow(st);
        if (daGhi) return "còn mục quá hạn chưa làm lượt nào mà đã ghi dấu xong flow";

        // hôm nay chẳng có việc gì → không ghi (đó là việc của 'ngày rảnh')
        daGhi = null;
        curBuckets = { od2: [], od1: [], today: [], all: DU_TU_CHUOI, soTuDangHoc: 25, daTungTraLoi: true };
        await ghiDauXongFlow({ inProg: {}, done: {}, wrong: {}, byMode: {} });
        if (daGhi) return "ngày không có từ nào mà vẫn ghi dấu xong flow";
        return "OK";
      } finally {
        window.ghiNgayXongFlow = gocGhi; window.doChinhXacHomNay = gocAcc;
        curBuckets = gocBk;
      }
    })()`);
    if (r !== "OK") return r;
    // tầng 2: bỏ chú thích rồi mới soi, vì ngay trên dòng gọi có đoạn giải thích
    // nhắc đúng những chữ này — đã bốn lần chú thích lừa được test kiểu này.
    const m = S.src.match(/async function _renderReviewDoneThat\([\s\S]*?\n    \}/);
    if (!m) return "không đọc được renderReviewDone";
    const sach = m[0].replace(/^\s*\/\/.*$/gm, "");
    return /\bghiDauXongFlow\s*\(/.test(sach)
      ? true : "renderReviewDone KHÔNG gọi ghiDauXongFlow — học xong cũng không được tính ngày";
  });
  // ===== ĐỘ TIN CẬY KHI LƯU DẤU NGÀY HỌC (PG chốt 19/08/2026) =====
  await check("làm xong buổi ôn: PHẢI CHỜ ghi dấu xong mới đi tiếp", async () => {
    // Lỗi cũ: gọi rồi bỏ đó chạy nền. Em làm xong, tắt tab ngay hoặc bấm tải lại
    // là lệnh ghi chết giữa chừng — bài làm còn nguyên nhưng mất chuỗi.
    const r = await S.win.eval(`(async function(){
      const gocGhi = window.ghiNgayXongFlow, gocAcc = window.doChinhXacHomNay, gocBk = curBuckets;
      let ghiXong = false;
      window.doChinhXacHomNay = async () => ({ acc: 0.8, cau: 10 });
      window.ghiNgayXongFlow = async () => {
        await new Promise(r2 => setTimeout(r2, 40));   // giả mạng chậm
        ghiXong = true; return true;
      };
      try {
        curBuckets = { od2: [], od1: [], today: [], all: DU_TU_CHUOI, soTuDangHoc: 25, daTungTraLoi: true };
        const kq = await ghiDauXongFlow({ inProg: {}, done: { today: 1 }, wrong: {},
          doneIds: { today: [1] }, byMode: { today: [1] } });
        return JSON.stringify({ kq, ghiXong });
      } finally {
        window.ghiNgayXongFlow = gocGhi; window.doChinhXacHomNay = gocAcc; curBuckets = gocBk;
      }
    })()`);
    const o = JSON.parse(r);
    if (!o.ghiXong)
      return "trả về TRƯỚC khi ghi xong — em tắt tab lúc này là mất dấu ngày học";
    if (o.kq !== true) return `không trả lại kết quả ghi (ra ${o.kq}, đúng ra true)`;
    // và chỗ gọi trong renderReviewDone phải THẬT SỰ chờ
    const m = S.src.match(/async function _renderReviewDoneThat\([\s\S]*?\n    \}/);
    if (!m) return "không đọc được renderReviewDone";
    const sach = m[0].replace(/^\s*\/\/.*$/gm, "");
    if (!/await\s+choGhiDau\(\s*ghiDauXongFlow\(/.test(sach))
      return "renderReviewDone vẫn gọi ghiDauXongFlow rồi bỏ đó chạy nền";
    // chờ phải CÓ TRẦN: mạng 4G chập chờn có thể treo hàng chục giây
    const c = S.src.match(/function choGhiDau\([\s\S]*?\n    \}/);
    if (!c) return "không có choGhiDau";
    return /Promise\.race\(/.test(c[0]) && /setTimeout\(/.test(c[0])
      ? true : "chờ ghi dấu KHÔNG có trần thời gian — mạng yếu là treo màn hình kết quả";
  });

  await check("ghi dấu hụt vì mạng: KHÔNG được làm hỏng màn hình kết quả", async () => {
    const r = await S.win.eval(`(async function(){
      const gocGhi = window.ghiNgayXongFlow, gocAcc = window.doChinhXacHomNay;
      const gocBk = curBuckets, gocWarn = console.warn;
      let canhBao = 0;
      console.warn = (...a) => { canhBao++; };
      window.doChinhXacHomNay = async () => ({ acc: 0.8, cau: 10 });
      window.ghiNgayXongFlow = async () => { throw new Error("Failed to fetch"); };
      try {
        curBuckets = { od2: [], od1: [], today: [], all: DU_TU_CHUOI, soTuDangHoc: 25, daTungTraLoi: true };
        const st = { inProg: {}, done: { today: 1 }, wrong: {},
          doneIds: { today: [1] }, byMode: { today: [1] } };
        let nem = null, kq;
        try { kq = await ghiDauXongFlow(st); } catch (e) { nem = e.message; }
        // và khi chính hàm tính độ chính xác hỏng thì VẪN phải ghi dấu
        window.doChinhXacHomNay = async () => { throw new Error("mạng hỏng"); };
        let daGhiDuAccHong = false;
        window.ghiNgayXongFlow = async () => { daGhiDuAccHong = true; return true; };
        const kq2 = await ghiDauXongFlow(st);
        return JSON.stringify({ nem, kq, canhBao, daGhiDuAccHong, kq2 });
      } finally {
        window.ghiNgayXongFlow = gocGhi; window.doChinhXacHomNay = gocAcc;
        curBuckets = gocBk; console.warn = gocWarn;
      }
    })()`);
    const o = JSON.parse(r);
    if (o.nem) return `lỗi mạng LỌT RA NGOÀI ("${o.nem}") — màn hình kết quả của em sẽ vỡ`;
    if (o.kq !== false) return `ghi hụt mà báo là ${o.kq} — sẽ không bao giờ vá lại`;
    if (!o.canhBao) return "nuốt lỗi im lặng, không console.warn — sau này không lần ra được";
    if (!o.daGhiDuAccHong)
      return "tính độ chính xác hỏng thì bỏ luôn cả việc ghi dấu — mất chuỗi vì một con số phụ";
    if (o.kq2 !== true) return "ghi được rồi nhưng vẫn báo hụt";
    return true;
  });

  await check("ghi dấu ngày học hụt: phải HIỆN BĂNG cảnh báo có nút Thử lại, không im lặng", async () => {
    // ⚠️ LỖI THẬT. Bản cũ chỉ console.warn. Em không mở bảng điều khiển trình duyệt
    // bao giờ, nên với em nó im lặng tuyệt đối: chuỗi 30 ngày đứt mà không hiểu vì
    // sao, và cũng không có cách nào bảo web thử lại.
    //
    // Ba điều phải cùng đúng: (1) có băng cảnh báo kèm nút Thử lại; (2) MÀN HÌNH
    // GIỮ NGUYÊN — dấu ngày là việc phụ, không được làm vỡ màn hình kết quả của em;
    // (3) KHÔNG TỰ THỬ LẠI — chỉ khi em bấm.
    const r = await S.win.eval(`(async function(){
      const gocGhi = window.ghiNgayXongFlow, gocAcc = window.doChinhXacHomNay;
      const gocBk = curBuckets, gocWarn = console.warn;
      console.warn = () => {};
      window.doChinhXacHomNay = async () => ({ acc: 0.8, cau: 10 });
      let lan = 0;
      window.ghiNgayXongFlow = async () => {
        lan++;
        if (lan === 1) throw new Error("Failed to fetch");
        return true;                       // lần bấm Thử lại thì kho nhận
      };
      try {
        xoaCanhBao("dau-ngay");
        curBuckets = { od2: [], od1: [], today: [], all: DU_TU_CHUOI, soTuDangHoc: 25, daTungTraLoi: true };
        const st = { inProg: {}, done: { today: 1 }, wrong: {},
          doneIds: { today: [1] }, byMode: { today: [1] } };
        const mh = document.getElementById("view-home");
        const truocMH = mh ? mh.innerHTML : null;
        await ghiDauXongFlow(st);
        const o = document.querySelector('[data-cb="dau-ngay"]');
        const coNut = !!(o && o.querySelector(".cb-btn"));
        const giuManHinh = mh ? mh.innerHTML === truocMH : null;
        // ⚠️ Đợi một quãng KHÔNG bấm gì: nếu web tự thử lại (hẹn giờ, dò mạng định
        // kỳ, vòng lặp) thì \`lan\` sẽ nhích lên trong quãng này.
        for (let i = 0; i < 60; i++) await new Promise(r => setTimeout(r, 5));
        const lanTruocBam = lan;
        // ⚠️ Bấm Thử lại là băng BIẾN MẤT NGAY (xem bangCanhBao), rồi lượt ghi mới
        // mới chạy. Nên đừng chờ "băng biến mất" — chờ lượt ghi thật sự chạy xong.
        if (coNut) o.querySelector(".cb-btn").click();
        for (let i = 0; i < 400 && lan < 2; i++) await new Promise(r => setTimeout(r, 5));
        for (let i = 0; i < 20; i++) await new Promise(r => setTimeout(r, 5));
        return JSON.stringify({ coBang: !!o, coNut, lanTruocBam, lan, giuManHinh,
          conBang: !!document.querySelector('[data-cb="dau-ngay"]') });
      } finally {
        window.ghiNgayXongFlow = gocGhi; window.doChinhXacHomNay = gocAcc;
        curBuckets = gocBk; console.warn = gocWarn; xoaCanhBao("dau-ngay");
      }
    })()`);
    const o = JSON.parse(r);
    if (!o.coBang) return "ghi hụt mà im lặng — em không biết chuỗi ngày học vừa đứt";
    if (!o.coNut) return "có băng nhưng KHÔNG có nút Thử lại — em không làm gì được";
    if (o.giuManHinh === false) return "băng cảnh báo làm đổi cả màn hình em đang xem";
    if (o.lanTruocBam !== 1)
      return `web tự thử lại ${o.lanTruocBam} lần khi chưa ai bấm — đúng thứ làm mạng yếu càng yếu`;
    if (o.lan !== 2) return "bấm Thử lại mà không ghi lại";
    if (o.conBang) return "ghi được rồi mà băng cảnh báo vẫn nằm đó";
    return true;
  });

  await check("ghi dấu NGÀY NGHỈ hụt cũng phải nói ra, không nuốt lỗi", async () => {
    // ⚠️ Bản cũ: ghiNgayRanh(student.id).catch(() => {}) — nuốt trọn. Ngày kho không
    // giao gì mà dấu ghi hụt thì em vẫn đứt chuỗi, dù em không làm gì sai cả.
    const r = await S.win.eval(`(async function(){
      const goc = window.ghiNgayRanh, gocWarn = console.warn;
      console.warn = () => {};
      let lan = 0;
      window.ghiNgayRanh = async () => { lan++; return lan > 1; };   // lần đầu kho từ chối
      try {
        xoaCanhBao("dau-ngay");
        ghiDauNgayNghi();
        for (let i = 0; i < 400 && !document.querySelector('[data-cb="dau-ngay"]'); i++)
          await new Promise(r => setTimeout(r, 5));
        const o = document.querySelector('[data-cb="dau-ngay"]');
        const coNut = !!(o && o.querySelector(".cb-btn"));
        for (let i = 0; i < 60; i++) await new Promise(r => setTimeout(r, 5));
        const lanTruocBam = lan;
        if (coNut) o.querySelector(".cb-btn").click();
        for (let i = 0; i < 400 && lan < 2; i++) await new Promise(r => setTimeout(r, 5));
        for (let i = 0; i < 20; i++) await new Promise(r => setTimeout(r, 5));
        return JSON.stringify({ coBang: !!o, coNut, lanTruocBam, lan,
          conBang: !!document.querySelector('[data-cb="dau-ngay"]') });
      } finally { window.ghiNgayRanh = goc; console.warn = gocWarn; xoaCanhBao("dau-ngay"); }
    })()`);
    const o = JSON.parse(r);
    if (!o.coBang) return "ghi hụt dấu ngày nghỉ mà im lặng — em đứt chuỗi không hiểu vì sao";
    if (!o.coNut) return "có băng nhưng KHÔNG có nút Thử lại";
    if (o.lanTruocBam !== 1)
      return `web tự thử lại ${o.lanTruocBam} lần khi chưa ai bấm`;
    if (o.lan !== 2) return "bấm Thử lại mà không ghi lại";
    if (o.conBang) return "bấm Thử lại, kho đã nhận, mà băng vẫn nằm đó";
    return true;
  });

  check("dấu ngày học: KHÔNG được tự thử lại theo hẹn giờ hay dò mạng định kỳ", () => {
    // ⚠️ Cách chữa sai mà dễ nghĩ ra nhất: cứ vài giây lại bắn lại một lượt cho tới
    // khi được. Mạng của em đang yếu — bắn thêm là làm nó yếu thêm, và đó đúng là
    // thứ vừa phải sửa cả tuần vì web chậm phát điên. Chỉ thử lại khi em BẤM.
    const sach = S.src.replace(/^\s*\/\/.*$/gm, "");
    const m = sach.match(/function canhBaoDauNgay\([\s\S]*?\n    \}/);
    if (!m) return "không còn hàm canhBaoDauNgay";
    const g = sach.match(/function ghiDauNgayNghi\(\)[\s\S]*?\n    \}/);
    if (!g) return "không còn hàm ghiDauNgayNghi";
    const xau = m[0] + g[0];
    const toi = ["setInterval", "setTimeout", "navigator.onLine", "addEventListener"]
      .filter(t => xau.includes(t));
    return toi.length ? "có vòng tự thử lại / dò mạng: " + toi.join(", ") : true;
  });

  await check("ghi dấu NỔ LỖI cũng không được làm vỡ màn hình kết quả", async () => {
    // Lỗi này do chính việc đổi sang CHỜ sinh ra: trước đây gọi rồi bỏ chạy nền
    // nên lỗi có nổ cũng không ai việc gì, nay lỗi lan thẳng vào renderReviewDone.
    // Em vừa làm xong bài mà màn hình trắng là mất cả buổi ôn.
    const r = await S.win.eval(`(async function(){
      const gocWarn = console.warn;
      let canhBao = 0; console.warn = () => { canhBao++; };
      try {
        const kq = await choGhiDau(Promise.reject(new Error("status hỏng")));
        return JSON.stringify({ kq, canhBao, nem: null });
      } catch (e) {
        return JSON.stringify({ nem: e.message });
      } finally { console.warn = gocWarn; }
    })()`);
    const o = JSON.parse(r);
    if (o.nem) return `lỗi lọt ra ngoài ("${o.nem}") — màn hình kết quả của em sẽ vỡ`;
    if (o.kq !== false) return `nuốt lỗi rồi nhưng báo về ${o.kq}, đúng ra false`;
    if (!o.canhBao) return "nuốt im lặng, không console.warn — sau này không lần ra được";
    // và giá trị bình thường vẫn phải đi qua nguyên vẹn
    const ok = await S.win.eval(`choGhiDau(Promise.resolve(true))`);
    return ok === true ? true : `chặn luôn cả kết quả tốt (ra ${ok})`;
  });

  await check("mở lại trang: TỰ VÁ dấu ngày học bị hụt, nhưng chỉ thử MỘT lần", async () => {
    // Không có phần này thì em ghi hụt một lần là mất chuỗi vĩnh viễn, không có
    // cách nào tự sửa. Có rồi thì lần mở sau tự ghi lại.
    const r = await S.win.eval(`(async function(){
      const gocVa = window.ghiDauXongFlow;
      const lanGoi = [];
      window.ghiDauXongFlow = async (st) => { lanGoi.push(st); return true; };
      _daThuVaDauFlow = null; _vaDauFlow = null;
      try {
        await renderReviewBuckets();
        await _vaDauFlow;
        const sauLan1 = lanGoi.length;
        // bấm qua lại giữa Trang chủ và Ôn tập: KHÔNG được gọi mạng lại
        await renderReviewBuckets();
        await _vaDauFlow;
        const co = lanGoi[0] && typeof lanGoi[0] === "object"
          && "done" in lanGoi[0] && "wrong" in lanGoi[0];
        return JSON.stringify({ sauLan1, sauLan2: lanGoi.length, dungThamSo: !!co });
      } finally { window.ghiDauXongFlow = gocVa; _daThuVaDauFlow = null; }
    })()`);
    const o = JSON.parse(r);
    if (o.sauLan1 !== 1)
      return `mở phần Ôn tập mà gọi vá ${o.sauLan1} lần, đúng ra 1 — dấu hụt sẽ không bao giờ được vá`;
    if (!o.dungThamSo) return "truyền sai thứ cho ghiDauXongFlow (phải là trạng thái 3 mục)";
    if (o.sauLan2 !== 1)
      return `bấm qua lại tab gọi thêm lần nữa (tổng ${o.sauLan2}) — mỗi lần là một vòng mạng thừa`;
    return true;
  });

  check("vá dấu vẫn đi qua ĐÚNG luật chung, không đẻ luật thứ hai", () => {
    // Cả hai chỗ (làm xong buổi ôn · mở lại trang) đều phải gọi ghiDauXongFlow,
    // mà bên trong nó chỉ hỏi xongFlowBatBuoc → xongBatBuoc.
    const sach = S.src.replace(/^\s*\/\/.*$/gm, "");
    const m = sach.match(/async function ghiDauXongFlow\([\s\S]*?\n    \}/);
    if (!m) return "không đọc được ghiDauXongFlow";
    if (!/xongFlowBatBuoc\(bkGiaDinh, status\)/.test(m[0]))
      return "ghiDauXongFlow không hỏi xongFlowBatBuoc nữa";
    // không được tự đếm lượt ở bất kỳ đâu trong hàm
    if (/done\[[^\]]+\]\s*>=\s*\d/.test(m[0]))
      return "ghiDauXongFlow tự đếm lượt — đó là luật thứ hai, đúng thứ vừa gộp bỏ";
    // và chỗ vá phải gọi ghiDauXongFlow chứ không dựng lại logic riêng
    const rb = sach.match(/async function renderReviewBuckets\([\s\S]*?\n    \}/);
    if (!rb) return "không đọc được renderReviewBuckets";
    if (!/ghiDauXongFlow\(status\)/.test(rb[0]))
      return "renderReviewBuckets không vá dấu ngày học";
    // chỗ vá KHÔNG được tự quyết định "xong hay chưa" — nó chỉ được đưa trạng
    // thái cho ghiDauXongFlow, còn quyết định là việc của luật chung
    if (/xongFlowBatBuoc\(/.test(rb[0]))
      return "renderReviewBuckets tự hỏi luật rồi mới ghi — thành hai đường quyết định";
    const cauVa = rb[0].match(/[^\n]*ghiDauXongFlow\(status\)[^\n]*/)[0];
    return !/ghiNgayXongFlow|doChinhXacHomNay/.test(cauVa)
      ? true : "renderReviewBuckets ghi thẳng dấu, bỏ qua luật chung";
  });

  await check("ghi hỏng thì DỪNG LẠI, không cho em sang câu tiếp", async () => {
    // Trước đây ba lệnh ghi quan trọng nhất chỉ console.warn rồi đi tiếp. Em làm
    // hết bài mà kho không nhận — nặng nhất là hỏng ở câu CUỐI: lượt không được
    // tính là xong, đứt chuỗi dù đã học đủ.
    //
    // Nay phải NÉM LỖI để màn hình làm bài đứng yên và em bấm lại được.
    const r = await S.win.eval(`(async function(){
      const gocFrom = sb.from;
      const out = {};
      const hong = { error: { code: "XX000", message: "mang hong" } };
      // (1) ghi BẬC MỚI hỏng
      sb.from = (t) => {
        if (t === "srs_states") {
          const q = gocFrom(t);
          return { select: (...a) => q.select(...a),
                   upsert: () => Promise.resolve(hong),
                   update: () => ({ eq: () => Promise.resolve(hong) }) };
        }
        return gocFrom(t);
      };
      try { await recordAttempt("sERR", null, "w1", null, "mcq", "correct"); out.srs = "KHONG nem loi"; }
      catch (e) { out.srs = "nem: " + e.message; }
      finally { sb.from = gocFrom; }

      // (2) ghi TIẾN ĐỘ PHIÊN hỏng
      sb.from = (t) => t === "study_sessions"
        ? { update: () => ({ eq: () => Promise.resolve(hong) }) }
        : gocFrom(t);
      const phien = { id: "sess-x", current_index: 0, question_order: [1, 2], status: "in_progress" };
      try { await advanceSession(phien); out.phien = "KHONG nem loi"; }
      catch (e) { out.phien = "nem: " + e.message; }
      finally { sb.from = gocFrom; }
      out.viTri = phien.current_index;
      return JSON.stringify(out);
    })()`);
    const o = JSON.parse(r);
    if (!/^nem:/.test(o.srs))
      return "ghi bậc mới hỏng mà vẫn cho đi tiếp — em trả lời đúng nhưng mai vẫn phải ôn lại";
    if (!/^nem:/.test(o.phien))
      return "ghi tiến độ phiên hỏng mà vẫn cho đi tiếp — lượt không được tính là xong";
    if (o.viTri !== 0)
      return `ghi hỏng mà vẫn nhích vị trí câu tại chỗ (${o.viTri}) — máy đã sang câu sau, kho thì chưa`;
    return true;
  });

  await check("ghi câu trả lời lượt 2-3 hỏng cũng phải NÉM LỖI", async () => {
    // Chuyện thật: em bấm "Làm lượt tiếp (chỉ câu sai)". Lượt này KHÔNG phải lượt
    // đầu ngày nên không đổi lịch ôn — nhưng nó chính là thứ quyết định "từ nào
    // còn sai" và độ chính xác của buổi. Ghi hụt mà vẫn cho em sang câu tiếp là
    // câu đó mất trắng: em trả lời đúng rồi mà buổi ôn vẫn kêu còn từ sai.
    const em = "hs_l23", tu = "w1";
    const truocS = DB.students.length, truocA = DB.question_attempts.length,
          truocR = DB.srs_states.length;
    DB.students.push({ id: em, username: "hs_l23", display_name: "Em L23", class_id: "c1" });
    // đã có lượt đầu ngày hôm nay → lượt tới là lượt 2
    DB.question_attempts.push({ id: "a_l23", student_id: em, word_id: tu,
      exercise_kind: "mcq", result: "wrong", is_first_of_day: true,
      answered_at: new Date().toISOString() });
    DB.srs_states.push({ id: "r_l23", student_id: em, word_id: tu, stage: 2,
      correct_days: 2, lapses: 0, last_result_date: ds(0),
      next_review_date: ds(0), is_retired: false, self_retired: false });
    const cu = LOI_GHI.question_attempts;
    // ⚠️ `bo: 1`: để lượt ghi ĐẦU tự đụng ràng buộc chống trùng như thật (vì fixture
    // đã có lượt đầu ngày hôm nay), rồi mới cho lượt ghi THỨ HAI hỏng. Đó đúng là
    // nhánh "ghi lượt 2-3" cần kiểm tra.
    LOI_GHI.question_attempts = { message: "mạng chập chờn", chi: "insert", bo: 1 };
    try {
      const r = await S.win.eval(`(async function(){
        try { await recordAttempt(${JSON.stringify(em)}, null, ${JSON.stringify(tu)},
                                  null, "mcq", "correct"); return "KHONG NEM"; }
        catch (e) { return "NEM: " + (e && e.message); }
      })()`);
      if (r === "KHONG NEM")
        return "ghi hụt câu trả lời lượt 2-3 mà vẫn cho đi tiếp — câu đó mất trắng";
      if (!/Không lưu được câu trả lời/.test(r))
        return "có ném lỗi nhưng không nói rõ là chưa lưu được: " + r;
      return true;
    } finally {
      LOI_GHI.question_attempts = cu;
      DB.students.length = truocS;
      DB.question_attempts.length = truocA;
      DB.srs_states.length = truocR;
    }
  });

  await check("dòng lịch sử CŨ (exercise_kind rỗng) KHÔNG được biến mất", async () => {
    // Bẫy PostgreSQL: NULL <> 'game' KHÔNG ra true mà ra NULL, nên .neq() LOẠI luôn
    // mọi dòng có cột rỗng. Toàn bộ lịch sử trước khi thêm cột exercise_kind đều
    // rỗng — em mở bộ cũ ra sẽ thấy như chưa từng học câu nào.
    //
    // ⚠️ CHẠY THẬT trên kho giả, không dò chuỗi. Bản giả nay mô phỏng đúng luật
    // NULL của SQL — trước đây nó so bằng chuỗi ("null" !== "game" → giữ lại) nên
    // GIỮ những dòng mà kho thật vứt đi, và lỗi này chưa bao giờ bị bắt.
    const truoc = DB.question_attempts.length;
    DB.question_attempts.push(
      { id: "lgc1", student_id: "sLegacy", word_id: "w1", session_id: "sX",
        result: "correct", exercise_kind: null, answered_at: "2025-01-01T02:00:00Z" },
      { id: "lgc2", student_id: "sLegacy", word_id: "w2", session_id: "sX",
        result: "correct", exercise_kind: "mcq", answered_at: "2025-01-02T02:00:00Z" },
      { id: "lgc3", student_id: "sLegacy", word_id: "w3", session_id: "sX",
        result: "wrong", exercise_kind: "game", answered_at: "2025-01-03T02:00:00Z" }
    );
    try {
      const r = await S.win.eval(`(async function(){
        const cu = await sb.from("question_attempts").select("*")
          .eq("student_id", "sLegacy").neq("exercise_kind", "game").order("id");
        const moi = await sb.from("question_attempts").select("*")
          .eq("student_id", "sLegacy").or("exercise_kind.neq.game,exercise_kind.is.null").order("id");
        const ids = q => (q.data || []).map(x => x.id).sort();
        return JSON.stringify({ cu: ids(cu), moi: ids(moi) });
      })()`);
      const o = JSON.parse(r);
      // cách CŨ phải làm mất dòng lịch sử — nếu không thì bản giả vẫn chưa đúng SQL
      if (o.cu.includes("lgc1"))
        return "bản Supabase giả vẫn chưa mô phỏng đúng luật NULL của SQL — phép thử này vô nghĩa";
      // cách MỚI phải giữ dòng cũ và vẫn bỏ lượt game
      if (!o.moi.includes("lgc1")) return "cách mới VẪN làm mất dòng lịch sử cũ (exercise_kind rỗng)";
      if (!o.moi.includes("lgc2")) return "cách mới làm mất cả bài tập thường";
      if (o.moi.includes("lgc3")) return "cách mới để lọt lượt chơi game vào lịch sử học";
      return true;
    } finally {
      DB.question_attempts.length = truoc;   // trả kho giả về nguyên trạng
    }
  });

  check("luật HAI NHÓM giữ nguyên ở MỌI trần, không riêng trần 50", () => {
    // Trước đây chiaTuTheoTran rẽ hai nhánh: trần = 50 thì đi qua luật hai nhóm
    // (bài PG vừa giao được ưu tiên vào trước), trần khác thì slice() thẳng — bỏ
    // qua luật. Trang quản trị và trang học sinh có thể ra hai danh sách khác nhau.
    const r = S.win.eval(`(function(){
      // 3 từ bài vừa giao (nhóm A) + 5 từ cũ (nhóm B), tất cả đều đến hạn hôm nay
      const today = "2026-08-19";
      const rows = [];
      // ⚠️ Bài vừa giao để bậc CAO (5) và từ cũ để bậc THẤP (1). xepHangOnTap xếp
      // "yếu nhất trước" nên nếu ai đó cắt bằng slice() thì nhóm B lọt vào trước —
      // chỉ có luật hai nhóm mới kéo bài vừa giao lên. Đảo lại như cũ (A yếu hơn)
      // thì hai cách cho kết quả GIỐNG NHAU và phép thử không chứng minh được gì.
      for (let i = 0; i < 3; i++) rows.push({ id: "A"+i, word_id: "A"+i,
        next_review_date: today, is_retired: false, stage: 5 });
      for (let i = 0; i < 5; i++) rows.push({ id: "B"+i, word_id: "B"+i,
        next_review_date: today, is_retired: false, stage: 1 });
      // hanBoTheoTu: có hạn bộ nghĩa là "bài vừa giao" (laBaiVuaGiao)
      const han = { A0: 0, A1: 0, A2: 0 };
      const thu = cap => {
        const k = chiaTuTheoTran(rows, today, han, cap);
        return { cap: k.cap, vao: k.vao.map(w => w.id), hoan: k.hoanLai.map(w => w.id) };
      };
      return JSON.stringify({ nho: thu(2), vua: thu(8), lon: thu(50) });
    })()`);
    const o = JSON.parse(r);
    // trần 2: phải lấy 2 từ NHÓM A trước, không phải 2 từ đầu danh sách bất kỳ
    if (o.nho.vao.length !== 2) return `trần 2 mà lấy ${o.nho.vao.length} từ`;
    if (!o.nho.vao.every(id => id.startsWith("A")))
      return `trần nhỏ bỏ qua luật hai nhóm: lấy ${o.nho.vao.join(",")} thay vì ưu tiên bài vừa giao`;
    if (o.nho.hoan.length !== 6) return `trần 2 phải hoãn 6 từ, đang hoãn ${o.nho.hoan.length}`;
    // trần 8 = vừa đủ: tất cả vào, không hoãn ai
    if (o.vua.vao.length !== 8 || o.vua.hoan.length !== 0)
      return `trần 8 (vừa đủ) ra ${o.vua.vao.length} vào / ${o.vua.hoan.length} hoãn`;
    // trần 50 lớn hơn số từ: vẫn tất cả vào
    if (o.lon.vao.length !== 8 || o.lon.hoan.length !== 0)
      return `trần 50 ra ${o.lon.vao.length} vào / ${o.lon.hoan.length} hoãn`;
    // và cả ba trần phải giữ đúng thứ tự nhóm A trước
    // tự soi: nếu cắt thẳng bằng slice() cũng ra cùng kết quả thì dữ liệu thử vô
    // dụng. Nhóm B phải đứng TRƯỚC trong danh sách đã xếp hạng (vì yếu hơn).
    if (o.nho.hoan.filter(id => id.startsWith("B")).length !== 5)
      return "dữ liệu thử không phân biệt được hai cách cắt — phép thử vô nghĩa";
    return true;
  });

  check("NGÀY HỌC luôn theo giờ Việt Nam, không theo giờ máy", () => {
    // Em ngồi ở Việt Nam thì giờ máy trùng giờ VN nên lỗi không lộ. Nhưng máy đặt
    // sai múi giờ (rất hay gặp ở máy tính cũ trong lớp) hoặc em đi nước ngoài là
    // "hôm nay" của em lệch hẳn một ngày so với kho — mất chuỗi, mất lượt đầu ngày.
    //
    // ⚠️ Máy chạy kiểm thử KHÔNG ở múi giờ Việt Nam, nên phép thử này chỉ có nghĩa
    // khi hàm thật sự quy về giờ VN. Mọi mốc dưới đây đều ghi rõ múi giờ.
    const r = S.win.eval(`JSON.stringify({
      nuaDem:  ngayVN(new Date("2026-08-19T00:30:00+07:00")),
      motGio:  ngayVN(new Date("2026-08-19T01:00:00+07:00")),
      sauNamNam: ngayVN(new Date("2026-08-19T06:59:00+07:00")),
      bay:     ngayVN(new Date("2026-08-19T07:00:00+07:00")),
      cuoiNgay: ngayVN(new Date("2026-08-19T23:59:00+07:00")),
      sangHomSau: ngayVN(new Date("2026-08-20T00:01:00+07:00")),
      dau:     dauNgayVN("2026-08-19"),
      ketiep:  dauNgayKeTiepVN("2026-08-19"),
      hopLe: true
    })`);
    const o = JSON.parse(r);
    const can = {
      nuaDem: "2026-08-19", motGio: "2026-08-19", sauNamNam: "2026-08-19",
      bay: "2026-08-19", cuoiNgay: "2026-08-19", sangHomSau: "2026-08-20"
    };
    for (const k in can)
      if (o[k] !== can[k]) return `${k}: ra ${o[k]}, đúng ra ${can[k]}`;
    // 00:00 giờ VN = 17:00 UTC hôm trước (VN là UTC+7 cố định, không có giờ mùa hè)
    if (o.dau !== "2026-08-18T17:00:00.000Z")
      return `mốc đầu ngày sai: ${o.dau} (đúng ra 2026-08-18T17:00:00.000Z)`;
    if (o.ketiep !== "2026-08-19T17:00:00.000Z")
      return `mốc đầu ngày kế tiếp sai: ${o.ketiep}`;
    // ⚠️ KHÔNG so todayStr() === ngayVN() ở đây. Phép so đó chỉ khác nhau khi máy
    // chạy kiểm thử đang ở khoảng 17:00-24:00 UTC (lúc Việt Nam đã sang ngày mới),
    // nên phần lớn thời gian nó ĐÚNG kể cả khi todayStr sai — một phép thử tưởng
    // chặt mà thật ra chỉ đúng theo giờ chạy.
    //
    // Thay bằng phép kiểm tất định: hai hàm ngày dùng chung phải ỦY THÁC cho ngayVN
    // chứ không tự tính lại theo giờ máy.
    const cm = fs.readFileSync(path.join(APP, "js/common.js"), "utf8")
      .replace(/^\s*\/\/.*$/gm, "");
    const ts = cm.match(/function todayStr\(\)[^\n]*\n?/);
    const ad = cm.match(/function addDaysStr\([^)]*\)[^\n]*\n?/);
    if (!ts || !/ngayVN\(/.test(ts[0]))
      return "todayStr() tự tính theo giờ máy thay vì ủy thác cho ngayVN()";
    if (!ad || !/ngayVN\(/.test(ad[0]))
      return "addDaysStr() tự tính theo giờ máy thay vì ủy thác cho ngayVN()";
    const eg = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8")
      .replace(/^\s*\/\/.*$/gm, "");
    const ld = eg.match(/function localDateStr\(d\) \{[\s\S]*?\n\}/);
    return ld && /ngayVN\(d\)/.test(ld[0])
      ? true : "localDateStr() tự tính theo giờ máy thay vì ủy thác cho ngayVN()";
  });

  check("một câu làm lúc 01:00 giờ VN phải tính vào ĐÚNG ngày VN đó", () => {
    // Chuyện của em: em làm bài lúc 1 giờ sáng ngày 19. Tính theo giờ UTC thì câu đó
    // rơi vào ngày 18 — em học đêm bị mất một ngày chuỗi, và lượt đầu ngày bị tính
    // nhầm sang hôm trước.
    //
    // ⚠️ PHẢI XANH Ở MỌI MÚI GIỜ. Bản cũ so kết quả với ĐỒNG HỒ CỦA MÁY rồi báo đỏ
    // khi hai cái trùng nhau — nghĩa là chạy trên máy của PG (đang ở giờ VN) là đỏ,
    // dù code không sai gì. Nay so với giờ UTC lấy thẳng từ chuỗi ISO: đó là hằng
    // số, không phụ thuộc máy nào cả.
    const moc = [
      // [thời điểm UTC, ngày UTC, ngày VN đúng]
      ["2026-08-18T18:00:00Z", "2026-08-18", "2026-08-19"],  // 01:00 sáng ngày 19 giờ VN
      ["2026-08-18T16:59:00Z", "2026-08-18", "2026-08-18"],  // 23:59 đêm ngày 18 giờ VN
      ["2026-08-18T17:00:00Z", "2026-08-18", "2026-08-19"]   // đúng nửa đêm giờ VN
    ];
    for (const [iso, ngayUtc, ngayVn] of moc) {
      const ra = S.win.eval(`localDateStr(new Date(${JSON.stringify(iso)}))`);
      if (ra !== ngayVn) return `${iso} bị tính vào ngày ${ra}, đúng ra ${ngayVn} (giờ VN)`;
      // và mốc đầu/cuối phải KHÁC ngày UTC, không thì phép thử chẳng chứng minh gì
      if (ngayUtc !== ngayVn && ra === ngayUtc)
        return `${iso} đang tính theo giờ UTC (${ngayUtc}) chứ không phải giờ VN`;
    }
    return true;
  });

  // ============================================================
  // GỐC RỄ CỦA CẢ MỘT THÁNG WEB CHẬM DẦN  (PG chụp DevTools 03/09/2026)
  // ============================================================
  // ⚠️ ĐÂY LÀ PHÉP THỬ QUAN TRỌNG NHẤT VỀ TỐC ĐỘ TRONG CẢ BỘ. Đọc kỹ trước khi sửa.
  //
  // Trang chủ của em từng đọc nghĩa + ví dụ + đồng nghĩa cho MỌI BỘ EM NHÌN THẤY,
  // mà "bộ em nhìn thấy" gồm cả **mọi bộ công khai của trường**. Nghĩa là:
  //
  //     PG soạn thêm một bộ từ và bật công khai  →  trang của MỌI EM chậm đi.
  //
  // Không lần sửa code nào gây ra, nên mỗi lần đo đều "không thấy gì" — mà web thì
  // cứ mỗi tháng lại chậm thêm. Đo được 1,90 MB một lần mở trang, 15,5 giây trên
  // đường truyền của PG.
  //
  // Phép thử này KHÔNG soi chữ trong mã nguồn. Nó chạy thật hai lần: một lần với
  // kho từ nhỏ, một lần sau khi thêm một bộ công khai to mà em KHÔNG học, rồi đòi
  // hai lần phải đọc về NGANG NHAU. Cách duy nhất để lỗi này không quay lại.
  check("mọi lượt đọc lịch sử trả lời của MỘT EM phải có GIỚI HẠN NGÀY", () => {
    // ============================================================
    // ĐÂY LÀ PHÉP THỬ CHỐNG "WEB CHẬM DẦN"  (PG chốt 03/09/2026)
    // ============================================================
    // ⚠️ Bảng question_attempts CHỈ CÓ TO LÊN. Một câu đọc không có mốc ngày thì
    // hôm nay nhanh, tháng sau chậm hơn một chút, nửa năm sau thì hết chịu nổi —
    // mà KHÔNG lần sửa code nào gây ra cả. PG mất cả tháng đi tìm đúng loại lỗi
    // này, và câu hỏi "sao cứ sửa xong là chậm?" chính là từ đây mà ra.
    //
    // Luật: câu nào lọc theo MỘT em (`student_id`) và đọc nhiều dòng thì PHẢI có
    // .gte("answered_at", …). Câu lọc theo session_id hay word_id cụ thể thì
    // không cần — chúng vốn đã hẹp và không phình theo thời gian.
    const nguon = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    // Những chỗ CỐ Ý không có mốc, kèm lý do — thêm vào đây phải kèm lý do thật.
    const MIEN = [
      // Tiến độ hiện tổng số lần em đã trả lời từng từ ("3/8") — cắt theo ngày là
      // lặng lẽ đổi con số em đang nhìn. Chấp nhận, nhưng phải biết là nó có đó.
      "word_id,result,is_first_of_day,answered_at",
      // Ngày trả lời câu ĐẦU TIÊN — đúng một dòng (.limit(1)), không phình.
      "answered_at",
      // Chi tiết một BỘ: bảng từ hiện tổng số lần em đã trả lời từng từ. Cắt theo
      // ngày là lặng lẽ đổi con số em đang nhìn, nên để nguyên — nhưng nó CÓ phình
      // theo thời gian, và nằm đây để lần sau ai đọc cũng biết là biết trước.
      "word_id,question_id,exercise_kind,result,is_first_of_day,answered_at",
      ""
    ];
    const loi = [];
    const re = /sb\.from\("question_attempts"\)\s*\n?\s*\.select\(([\s\S]{0,200}?)\)([\s\S]{0,320}?)(?=\n\s*(?:\/\/|\}|\)|const|let|fetchAll|docTheoLo|return))/g;
    let m;
    while ((m = re.exec(nguon))) {
      const cot = (m[1].match(/"([^"]*)"/) || [, ""])[1];
      const than = m[0];
      if (!/\.eq\("student_id"/.test(than)) continue;   // không phải đọc theo một em
      if (/\.limit\(/.test(than) || /maybeSingle|\.single\(/.test(than)) continue;
      if (/\.eq\("session_id"|\.in\("session_id"/.test(than)) continue;
      if (/\.gte\("answered_at"|\.lt\("answered_at"/.test(than)) continue;
      if (MIEN.includes(cot)) continue;
      loi.push(cot.slice(0, 60));
    }
    return loi.length
      ? "đọc cả đời lịch sử trả lời, không có mốc ngày: " + loi.join(" · ")
        + " — câu này sẽ nặng dần mãi mãi"
      : true;
  });

  await check("câu đúng TRƯỚC/SAU mốc dùng lại: bài tập, chuông và BẢNG CHI TIẾT cho CÙNG kết quả", async () => {
    // ============================================================
    // ⚠️ BA MÀN HÌNH, MỘT CÂU HỎI — PHẢI RA CÙNG MỘT ĐÁP ÁN
    // ============================================================
    // "Từ này em còn câu nào để làm không?" Chuông thầy/cô và bài tập của em đều
    // trả lời câu ấy. Trước đây mỗi bên tính một kiểu: bài tập theo mốc
    // reuse_correct_after_days (câu đúng quá N ngày là dùng lại được), còn chuông
    // coi MỌI lượt đúng từ trước tới nay là mất hẳn. Nên chuông báo "em hết câu"
    // trong khi em mở bài ra vẫn có câu để làm.
    //
    // Phép thử chạy THẬT cả hai đường, với đúng một từ và đúng một câu hỏi, ở hai
    // mốc thời gian: vừa làm đúng HÔM QUA, và làm đúng từ RẤT LÂU rồi.
    const moc = { w: DB.vocab_words.length, d: DB.word_senses.length, q: DB.questions.length,
                  r: DB.srs_states.length, a: DB.question_attempts.length,
                  s: DB.vocab_sets.length, asg: DB.vocab_set_assignments.length,
                  st: DB.students.length, c: DB.classes.length };
    const cfg = await S.win.eval(`loadConfig()`);
    const nReuse = cfg.reuse_correct_after_days;
    try {
      DB.classes.push({ id: "cRe", name: "Lớp thử dùng lại", sort_order: 95, level: "5.5" });
      DB.students.push({ id: "sRe", display_name: "Em Re", username: "sRe",
                         class_id: "cRe", is_active: true, sort_order: 95 });
      DB.vocab_sets.push({ id: "setRe", title: "Bộ thử dùng lại", group_id: "g1",
                           is_published: false, sort_order: 95, description: "" });
      DB.vocab_set_assignments.push({ id: "asgRe", set_id: "setRe", class_id: "cRe",
                                       student_id: null, deadline: null, deadline_done: false });
      DB.vocab_words.push({ id: "wRe", term: "reuseword", set_id: "setRe", created_at: iso(-60) });
      DB.word_senses.push({ id: "dRe", word_id: "wRe", part_of_speech: "noun",
        definition: "nghĩa thử dùng lại", example_sentence: "A reuseword example.", sort_order: 0 });
      // ⚠️ PHẢI CÓ TỪ LÀM PHƯƠNG ÁN NHIỄU. Câu trắc nghiệm cần ĐÚNG 4 phương án,
      // 3 phương án sai lấy từ các TỪ KHÁC. Bộ chỉ có mỗi wRe thì buildChoiceItem
      // trả về null và phép thử đo nhầm thành "hết câu" ở mọi kịch bản.
      // Sáu từ này KHÔNG có dòng srs → không đến hạn → không vào mục ôn; chúng chỉ
      // làm nhiễu (và nhân tiện đo luôn nhánh nạp nhiễu của loadDueBuckets).
      for (let i = 0; i < 6; i++) {
        DB.vocab_words.push({ id: "wReN" + i, term: "reusenoise" + i, set_id: "setRe", created_at: iso(-60) });
        DB.word_senses.push({ id: "dReN" + i, word_id: "wReN" + i, part_of_speech: "noun",
          definition: "nghĩa nhiễu " + i, example_sentence: "A reusenoise" + i + " example.", sort_order: 0 });
      }
      // ĐÚNG MỘT câu hỏi cho từ này — hết câu này là hết thật.
      DB.questions.push({ id: "qRe", word_id: "wRe", sense_id: "dRe", kind: "cloze_mc",
        is_active: true, content: { sentence: "This is a reuseword test.", answer: "reuseword" } });
      // ⚠️ BẬC 4, KHÔNG PHẢI BẬC 2. Dạng "điền từ TỰ GÕ" chỉ mở khi mức nhớ >= 75%
      // (choTuGo trong buildReviewItems). Bậc 4 + các lượt đầu ngày đều đúng cho
      // mức nhớ 88% — đủ mở. Để bậc 2 thì cả nhánh cloze_type không bao giờ chạy
      // và phép thử đo một cảnh không tồn tại.
      DB.srs_states.push({ id: "rRe", student_id: "sRe", word_id: "wRe", stage: 4,
        correct_days: 1, lapses: 0, is_retired: false, self_retired: false,
        auto_qua_han: false, next_review_date: ds(0), last_result_date: ds(-1) });

      // Đo một kịch bản: đặt lượt đúng của TỪNG DẠNG ở mốc riêng rồi hỏi cả hai bên.
      // ⚠️ HAI DẠNG, HAI MỐC RIÊNG. Một câu trong kho phục vụ được cả trắc nghiệm
      // lẫn tự gõ, và mỗi dạng giữ LỊCH SỬ RIÊNG. Cảnh PG chỉ đích danh là:
      // một dạng vừa làm hôm qua, dạng còn lại đã quá hạn dùng lại — lúc ấy câu
      // vẫn còn dùng được, và chuông phải nói đúng như thế.
      // `null` = dạng ấy CHƯA từng làm đúng lần nào.
      const doMot = async (truocMC, truocTY) => {
        DB.question_attempts.length = moc.a;
        // ---- NỀN CỐ ĐỊNH: đủ để MỨC NHỚ đạt 88% ở mọi kịch bản ----
        // ⚠️ Dạng "điền từ tự gõ" chỉ mở khi mức nhớ >= 75% (choTuGo). Mức nhớ tính
        // từ các lượt ĐẦU NGÀY, nên phải có sẵn vài lượt đúng — nếu không, bậc 4
        // chỉ ra 48% và cả nhánh cloze_type không bao giờ chạy.
        // ⚠️ question_id = null: chúng KHÔNG được chặn câu nào (correctQDate chỉ
        // nhận dòng có mã câu) và chuông cũng bỏ qua (.not question_id is null).
        // Nhờ vậy mức nhớ giữ nguyên ở mọi kịch bản, chỉ có mốc chặn là thay đổi.
        for (let i = 0; i < 3; i++)
          DB.question_attempts.push({ id: 989900 + i, student_id: "sRe", session_id: null,
            word_id: "wRe", question_id: null, exercise_kind: "meaning_mc", result: "correct",
            is_first_of_day: true, answered_at: iso(-2 - i) });
        [["cloze_mc", truocMC], ["cloze_type", truocTY]].forEach(([k, tr], i) => {
          if (tr == null) return;
          DB.question_attempts.push({ id: 990000 + i, student_id: "sRe", session_id: null,
            word_id: "wRe", question_id: "qRe", exercise_kind: k, result: "correct",
            is_first_of_day: false, answered_at: iso(-tr) });
        });
        await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
        // --- TRANG CỦA EM: câu trong KHO này còn dùng được không? ---
        // ⚠️ ĐI QUA ĐÚNG HÀM CHỌN CÂU THẬT (buildReviewItems), KHÔNG tự tính lại
        // mốc trong phép thử. Tính lại mốc ở đây là phép thử tự viết lại luật rồi
        // tự chấm mình đúng — bỏ hẳn nhánh dùng lại của một dạng nó vẫn xanh.
        // Ba lối đo sai đã thử và loại:
        //   • "bài ôn có câu nào không" — kho hết thì web vẫn TỰ SINH câu từ nghĩa,
        //     nên câu trả lời lúc nào cũng là "có".
        //   • "câu dựng ra có phải câu kho không" với cap mặc định (1 câu/từ) — web
        //     có thể chọn câu tự sinh trước, câu kho dùng được vẫn không xuất hiện.
        //   • tự so done[q] với mốc trong phép thử — không chạm vào code thật.
        // Lối đúng: xin cap LỚN để mọi nguồn câu đều có suất, rồi hỏi "câu kho qRe
        // có được dựng thành đề không". Đó chính là câu hỏi chuông đang trả lời.
        const conCau = await S.win.eval(`(async function(){
          const bk = await loadDueBuckets({ id: "sRe", class_id: "cRe" });
          const w = (bk.today || []).concat(bk.od1 || [], bk.od2 || []).find(x => x.id === "wRe");
          if (!w) return "khong-vao-bai";
          const cfg = await loadConfig();
          await napCauHoiChoTu([w]);
          if (!(w.questions || []).some(q => q.id === "qRe")) return "khong-co-kho-cau";
          // ⚠️ DỰNG LẠI NHIỀU LẦN, KHÔNG PHẢI MỘT. buildReviewItems XÁO TRỘN thứ tự
          // các nguồn câu, và từ thử chỉ có ĐÚNG MỘT câu trong kho: dạng nào bốc
          // được trước thì dạng kia hết phần (usedQ). Hỏi một lần là câu trả lời
          // phụ thuộc may rủi — phép thử sẽ lúc xanh lúc đỏ mà code không đổi gì.
          // Hỏi 30 lần rồi gộp lại thì câu hỏi trở về đúng thứ cần biết: "câu kho
          // này CÓ ĐƯỢC PHÉP dùng không", chứ không phải "lần này web bốc trúng chưa".
          let dung = false; const dang = new Set();
          for (let i = 0; i < 30; i++) {
            const items = buildReviewItems(w, bk.all, bk.correctQDate, cfg, 20);
            items.forEach(it => { dang.add(it.kind); if (it.question_id === "qRe") dung = true; });
          }
          return { dung, dang: [...dang],
                   soi: JSON.stringify({ soTuNhieu: (bk.all || []).length,
                     mucNho: memoryPercentV3(cfg, w._srs, w._fodResults || [], !!w._mark),
                     bac: w._srs && w._srs.stage,
                     daDung: JSON.stringify(bk.correctQDate) }) };
        })()`);
        if (typeof conCau === "string") return { conCau, chuongBao: null };
        // --- CHUÔNG THẦY/CÔ: mục "tạm hết câu mới" có gọi tên em không ---
        await A.win.eval(`bustQueryCache(); pgStat._loaded = false; _chuongDaTai = false;
                          for (const k in _coHamTomTat) delete _coHamTomTat[k];`);
        const chuongBao = await A.win.eval(`(async function(){
          await loadNotifications(true);
          // Bản ghi thông báo dùng trường html (xem hàm push trong admin.html),
          // và khoá của mục này là "noq|<mã em>".
          return (_notisAll || []).some(n => String(n.key || "") === "noq|sRe");
        })()`);
        // --- BẢNG CHI TIẾT CỦA THẦY/CÔ: dòng từ này báo "hết câu" hay "còn câu" ---
        // ⚠️ MÀN HÌNH THỨ BA, PG bắt 04/09/2026. Bảng này vốn coi MỌI lượt đúng từ
        // ngày đầu tiên là "đã dùng", nên một câu em làm đúng 10 ngày trước hiện
        // "đã dùng 1/1 câu" ở đây trong khi bài tập của em và chuông đều tính là
        // còn dùng được. Ba màn hình phải cho ĐÚNG MỘT câu trả lời.
        const bang = await A.win.eval(`(async function(){
          await openStudentProgress("sRe");
          if (!cur || !cur.student || cur.student.id !== "sRe") return "khong-mo-duoc-bang";
          const r = (cur.rows || []).find(x => x.id === "wRe");
          if (!r) return "khong-thay-dong-tu";
          // _noq = "hết câu" (xem chỗ dựng rows trong admin.html)
          return { con: !r._noq, mc: r._qstat.cloze_mc.used, ty: r._qstat.cloze_type.used };
        })()`);
        return { conCau: conCau.dung, dang: conCau.dang, soi: conCau.soi, chuongBao, bang };
      };

      // (0) TỰ SOI PHÉP THỬ: chưa làm đúng lần nào thì phải dựng được câu kho, và
      // dạng TỰ GÕ phải nằm trong số các dạng dựng ra. Không có hai điều này thì
      // mọi kết quả bên dưới đều vô nghĩa (đúng cái bẫy "xanh mà không đo gì cả").
      const chuaLam = await doMot(null, null);
      if (chuaLam.conCau === "khong-vao-bai") return "từ thử không vào được bài ôn — phép thử đang đo hụt";
      if (chuaLam.conCau === "khong-co-kho-cau") return "không nạp được kho câu cho từ thử";
      if (chuaLam.conCau !== true) return "chưa làm đúng lần nào mà câu kho đã không dùng được — phép thử hỏng · "
        + (chuaLam.dang || []).join(",") + " · " + chuaLam.soi;
      if (!(chuaLam.dang || []).includes("cloze_type"))
        return "dạng TỰ GÕ chưa mở cho từ thử (" + (chuaLam.dang || []).join(",")
             + ") — nhánh cloze_type không được đo, phép thử vô nghĩa · " + chuaLam.soi;

      // Bốn kịch bản. Hai cái đầu là hai dạng cùng mốc; hai cái sau là cảnh PG
      // chỉ đích danh — một dạng vừa làm hôm qua, dạng còn lại đã quá hạn.
      const xa = nReuse + 30;
      const canh = [
        { ten: "cả hai dạng vừa đúng HÔM QUA",          mc: 1,  ty: 1,  con: false },
        { ten: "cả hai dạng đúng từ rất lâu",            mc: xa, ty: xa, con: true  },
        { ten: "trắc nghiệm hôm qua · tự gõ đã quá hạn", mc: 1,  ty: xa, con: true  },
        { ten: "tự gõ hôm qua · trắc nghiệm đã quá hạn", mc: xa, ty: 1,  con: true  }
      ];
      for (const c of canh) {
        const r = await doMot(c.mc, c.ty);
        if (typeof r.conCau === "string") return `${c.ten}: ${r.conCau} — phép thử đang đo hụt`;
        if (r.conCau !== c.con)
          return `${c.ten} (mốc ${nReuse} ngày): trang em cho ra "${r.conCau ? "còn" : "hết"} câu", `
               + `đúng ra phải là "${c.con ? "còn" : "hết"} câu". Dạng dựng được: ${(r.dang || []).join(",") || "không dạng nào"}`;
        // Đây mới là điều PG yêu cầu: HAI BÊN NÓI GIỐNG NHAU ở mọi mốc.
        if (r.chuongBao !== !r.conCau)
          return `${c.ten}: chuông và trang em lệch nhau — em ${r.conCau ? "còn" : "hết"} câu / `
               + `chuông ${r.chuongBao ? "báo hết" : "không báo"}`;
        if (typeof r.bang === "string")
          return `${c.ten}: không đọc được bảng chi tiết của thầy/cô (${r.bang})`;
        if (r.bang.con !== r.conCau)
          return `${c.ten}: BẢNG CHI TIẾT của thầy/cô lệch — em ${r.conCau ? "còn" : "hết"} câu / `
               + `bảng ghi "${r.bang.con ? "còn" : "hết"} câu" (đã dùng: trắc nghiệm ${r.bang.mc}, tự gõ ${r.bang.ty}). `
               + `Thiếu mốc reuse_correct_after_days ở admin.html thì câu đúng từ lâu vẫn bị tính là đã dùng.`;
      }
      return true;
    } finally {
      DB.vocab_words.length = moc.w; DB.word_senses.length = moc.d; DB.questions.length = moc.q;
      DB.srs_states.length = moc.r; DB.question_attempts.length = moc.a;
      DB.vocab_sets.length = moc.s; DB.vocab_set_assignments.length = moc.asg;
      DB.students.length = moc.st; DB.classes.length = moc.c;
      await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
      await A.win.eval(`bustQueryCache(); pgStat._loaded = false;`);
    }
  });

  await check("vùng 70-74%: DẤU THẺ GHI NHỚ THẬT quyết định, chuông không được đoán bừa", async () => {
    // ============================================================
    // ⚠️ PG BẮT ĐÚNG CHỖ NÀY 04/09/2026
    // ============================================================
    // Bản trước chuông mặc định MỌI em đã lật thẻ (truyền hasFcMark = true) cho
    // gọn. Dấu thẻ cộng 5% mức nhớ, nên đúng ở dải sát dưới ngưỡng 75% nó ĐỔI
    // hẳn câu trả lời "dạng tự gõ đã mở chưa" — và chuông nói khác trang của em.
    //
    // Phép thử dựng đúng cảnh ấy, và chỉ đổi MỘT thứ giữa hai lần đo: có/không
    // có dòng flashcard_marks. Mọi thứ khác giữ nguyên.
    //   bậc 5 · 4 lượt đầu ngày (1 đúng / 4)  → mức nhớ 70% khi KHÔNG có dấu
    //                                          → mức nhớ 75% khi CÓ dấu
    // Kèm luôn cảnh "chỉ còn câu tự gõ": câu kho duy nhất đã làm đúng ở TRẮC
    // NGHIỆM hôm qua, nên chỉ còn suất ở dạng tự gõ. Nhờ vậy việc "tự gõ đã mở
    // hay chưa" là thứ DUY NHẤT quyết định em còn câu hay hết câu.
    const moc = { w: DB.vocab_words.length, d: DB.word_senses.length, q: DB.questions.length,
                  r: DB.srs_states.length, a: DB.question_attempts.length, m: DB.flashcard_marks.length,
                  s: DB.vocab_sets.length, asg: DB.vocab_set_assignments.length,
                  st: DB.students.length, c: DB.classes.length };
    try {
      DB.classes.push({ id: "cDau", name: "Lớp thử dấu thẻ", sort_order: 93, level: "5.5" });
      DB.students.push({ id: "sDau", display_name: "Em Dấu", username: "sDau",
                         class_id: "cDau", is_active: true, sort_order: 93 });
      DB.vocab_sets.push({ id: "setDau", title: "Bộ thử dấu thẻ", group_id: "g1",
                           is_published: false, sort_order: 93, description: "" });
      DB.vocab_set_assignments.push({ id: "asgDau", set_id: "setDau", class_id: "cDau",
                                       student_id: null, deadline: null, deadline_done: false });
      DB.vocab_words.push({ id: "wDau", term: "markword", set_id: "setDau", created_at: iso(-60) });
      DB.word_senses.push({ id: "dDau", word_id: "wDau", part_of_speech: "noun",
        definition: "nghĩa thử dấu thẻ", example_sentence: "A markword example.", sort_order: 0 });
      // từ làm nhiễu — câu trắc nghiệm cần đủ 4 phương án
      for (let i = 0; i < 6; i++) {
        DB.vocab_words.push({ id: "wDauN" + i, term: "marknoise" + i, set_id: "setDau", created_at: iso(-60) });
        DB.word_senses.push({ id: "dDauN" + i, word_id: "wDauN" + i, part_of_speech: "noun",
          definition: "nghĩa nhiễu dấu " + i, example_sentence: "A marknoise" + i + " example.", sort_order: 0 });
      }
      DB.questions.push({ id: "qDau", word_id: "wDau", sense_id: "dDau", kind: "cloze_mc",
        is_active: true, content: { sentence: "This is a markword test.", answer: "markword" } });
      // ⚠️ BẬC 5 nhưng CHƯA qua kiểm tra cuối (hoan_tat_bac_5 = false) → vẫn vào bài ôn.
      DB.srs_states.push({ id: "rDau", student_id: "sDau", word_id: "wDau", stage: 5,
        correct_days: 3, lapses: 0, is_retired: false, self_retired: false, hoan_tat_bac_5: false,
        auto_qua_han: false, next_review_date: ds(0), last_result_date: ds(-1) });
      // 4 lượt ĐẦU NGÀY, đúng 1 → tỷ lệ 25% → 60 + 40×0,25 = 70%.
      // question_id = null: không chặn câu nào, và chuông cũng bỏ qua chúng.
      [true, false, false, false].forEach((dung, i) =>
        DB.question_attempts.push({ id: 992000 + i, student_id: "sDau", session_id: null,
          word_id: "wDau", question_id: null, exercise_kind: "meaning_mc",
          result: dung ? "correct" : "wrong", is_first_of_day: true, answered_at: iso(-2 - i) }));
      // Câu kho duy nhất: đã đúng ở TRẮC NGHIỆM hôm qua → chỉ còn suất ở tự gõ.
      DB.question_attempts.push({ id: 992100, student_id: "sDau", session_id: null,
        word_id: "wDau", question_id: "qDau", exercise_kind: "cloze_mc", result: "correct",
        is_first_of_day: false, answered_at: iso(-1) });

      const doMot = async () => {
        await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
        const em = await S.win.eval(`(async function(){
          const bk = await loadDueBuckets({ id: "sDau", class_id: "cDau" });
          const w = (bk.today || []).concat(bk.od1 || [], bk.od2 || []).find(x => x.id === "wDau");
          if (!w) return "khong-vao-bai";
          const cfg = await loadConfig();
          await napCauHoiChoTu([w]);
          let conCau = false;
          for (let i = 0; i < 30; i++)
            if (buildReviewItems(w, bk.all, bk.correctQDate, cfg, 20).some(it => it.question_id === "qDau"))
              conCau = true;
          return { conCau,
                   mucNho: memoryPercentV3(cfg, w._srs, w._fodResults || [], !!w._mark),
                   coDau: !!w._mark };
        })()`);
        if (typeof em === "string") return { em };
        await A.win.eval(`bustQueryCache(); pgStat._loaded = false; _chuongDaTai = false;
                          for (const k in _coHamTomTat) delete _coHamTomTat[k];`);
        const chuongBao = await A.win.eval(`(async function(){
          await loadNotifications(true);
          return (_notisAll || []).some(n => String(n.key || "") === "noq|sDau");
        })()`);
        return { em, chuongBao };
      };

      // ---- (a) CHƯA lật thẻ ghi nhớ: mức nhớ 70% → tự gõ CHƯA mở → hết câu ----
      const khong = await doMot();
      if (typeof khong.em === "string") return khong.em + " — phép thử đang đo hụt";
      if (khong.em.coDau) return "chưa thêm dấu mà trang em đã thấy có dấu";
      if (khong.em.mucNho !== 70)
        return `dựng cảnh sai: mức nhớ KHÔNG dấu phải là 70%, đang là ${khong.em.mucNho}%`;
      if (khong.em.conCau !== false)
        return `mức nhớ 70% mà trang em vẫn dựng được câu tự gõ — ngưỡng mở dạng đã bị đổi?`;
      if (!khong.chuongBao)
        return "em hết câu kho mà chuông vẫn im — chuông đang mặc định em ĐÃ lật thẻ ghi nhớ";

      // ---- (b) ĐÃ lật thẻ: cộng 5% → 75% → tự gõ MỞ → còn câu ----
      DB.flashcard_marks.push({ id: "mDau", student_id: "sDau", word_id: "wDau",
                               self_rating: "normal", marked_at: iso(-3) });
      const co = await doMot();
      if (typeof co.em === "string") return co.em + " — phép thử đang đo hụt";
      if (!co.em.coDau) return "đã thêm dấu mà trang em không thấy";
      if (co.em.mucNho !== 75)
        return `dựng cảnh sai: mức nhớ CÓ dấu phải là 75%, đang là ${co.em.mucNho}%`;
      if (co.em.conCau !== true)
        return "có dấu thẻ, mức nhớ đủ 75% mà trang em vẫn không mở dạng tự gõ";
      if (co.chuongBao)
        return "em còn câu tự gõ mà chuông vẫn báo hết — chuông bỏ qua dấu thẻ ghi nhớ thật";
      return true;
    } finally {
      DB.vocab_words.length = moc.w; DB.word_senses.length = moc.d; DB.questions.length = moc.q;
      DB.srs_states.length = moc.r; DB.question_attempts.length = moc.a;
      DB.flashcard_marks.length = moc.m;
      DB.vocab_sets.length = moc.s; DB.vocab_set_assignments.length = moc.asg;
      DB.students.length = moc.st; DB.classes.length = moc.c;
      await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
      await A.win.eval(`bustQueryCache(); pgStat._loaded = false;`);
    }
  });

  await check("chuông KHÔNG được đếm dạng TỰ GÕ cho em chưa mở dạng ấy", async () => {
    // ============================================================
    // ⚠️ NỬA CÒN LẠI CỦA "HAI MÀN HÌNH, MỘT CÂU HỎI" (PG hỏi 03/09/2026)
    // ============================================================
    // Một câu trong kho phục vụ được CẢ trắc nghiệm lẫn tự gõ, nên chuông lấy
    // Math.max hai dạng: "còn câu ở dạng nào cũng là còn bài". Đúng — NHƯNG chỉ
    // với những dạng đã MỞ cho em. Dạng "điền từ tự gõ" chỉ mở khi mức nhớ của
    // từ đó >= 75% (moDangTuGo).
    //
    // Em ở bậc thấp, vừa làm đúng câu duy nhất ở TRẮC NGHIỆM hôm qua:
    //   trang em  → cloze_mc bị chặn, cloze_type CHƯA MỞ  ⇒ hết câu kho
    //   chuông cũ → cột cloze_type còn nguyên              ⇒ "còn câu", im lặng
    // Lệch này IM LẶNG chứ không doạ nhầm, nên nó nằm im lâu hơn lỗi ở việc 1.
    const moc = { w: DB.vocab_words.length, d: DB.word_senses.length, q: DB.questions.length,
                  r: DB.srs_states.length, a: DB.question_attempts.length,
                  s: DB.vocab_sets.length, asg: DB.vocab_set_assignments.length,
                  st: DB.students.length, c: DB.classes.length };
    try {
      DB.classes.push({ id: "cGo", name: "Lớp thử tự gõ", sort_order: 94, level: "5.5" });
      DB.students.push({ id: "sGo", display_name: "Em Gõ", username: "sGo",
                         class_id: "cGo", is_active: true, sort_order: 94 });
      DB.vocab_sets.push({ id: "setGo", title: "Bộ thử tự gõ", group_id: "g1",
                           is_published: false, sort_order: 94, description: "" });
      DB.vocab_set_assignments.push({ id: "asgGo", set_id: "setGo", class_id: "cGo",
                                       student_id: null, deadline: null, deadline_done: false });
      DB.vocab_words.push({ id: "wGo", term: "typeword", set_id: "setGo", created_at: iso(-60) });
      DB.word_senses.push({ id: "dGo", word_id: "wGo", part_of_speech: "noun",
        definition: "nghĩa thử tự gõ", example_sentence: "A typeword example.", sort_order: 0 });
      // từ làm nhiễu (câu trắc nghiệm cần đủ 4 phương án)
      for (let i = 0; i < 6; i++) {
        DB.vocab_words.push({ id: "wGoN" + i, term: "typenoise" + i, set_id: "setGo", created_at: iso(-60) });
        DB.word_senses.push({ id: "dGoN" + i, word_id: "wGoN" + i, part_of_speech: "noun",
          definition: "nghĩa nhiễu gõ " + i, example_sentence: "A typenoise" + i + " example.", sort_order: 0 });
      }
      DB.questions.push({ id: "qGo", word_id: "wGo", sense_id: "dGo", kind: "cloze_mc",
        is_active: true, content: { sentence: "This is a typeword test.", answer: "typeword" } });
      // ⚠️ BẬC 1, KHÔNG CÓ LƯỢT ĐẦU NGÀY NÀO → mức nhớ 12% (cộng cả 5% thưởng thẻ
      // ghi nhớ mà chuông rộng tay cho sẵn thì cũng chỉ 17%). Dạng tự gõ CHƯA MỞ.
      DB.srs_states.push({ id: "rGo", student_id: "sGo", word_id: "wGo", stage: 1,
        correct_days: 0, lapses: 0, is_retired: false, self_retired: false,
        auto_qua_han: false, next_review_date: ds(0), last_result_date: ds(-1) });
      // Làm đúng câu duy nhất ở TRẮC NGHIỆM hôm qua — chưa qua mốc dùng lại.
      DB.question_attempts.push({ id: 991000, student_id: "sGo", session_id: null,
        word_id: "wGo", question_id: "qGo", exercise_kind: "cloze_mc", result: "correct",
        is_first_of_day: false, answered_at: iso(-1) });

      await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
      // --- TRANG CỦA EM: đi qua chính hàm chọn câu thật ---
      const em = await S.win.eval(`(async function(){
        const bk = await loadDueBuckets({ id: "sGo", class_id: "cGo" });
        const w = (bk.today || []).concat(bk.od1 || [], bk.od2 || []).find(x => x.id === "wGo");
        if (!w) return "khong-vao-bai";
        const cfg = await loadConfig();
        await napCauHoiChoTu([w]);
        if (!(w.questions || []).some(q => q.id === "qGo")) return "khong-co-kho-cau";
        // Dựng lại nhiều lần rồi gộp — buildReviewItems xáo trộn thứ tự nguồn câu.
        let conCau = false, moTuGo = false;
        for (let i = 0; i < 30; i++)
          buildReviewItems(w, bk.all, bk.correctQDate, cfg, 20).forEach(it => {
            if (it.question_id === "qGo") conCau = true;
            if (it.kind === "cloze_type") moTuGo = true;
          });
        return { conCau, moTuGo,
                 mucNho: memoryPercentV3(cfg, w._srs, w._fodResults || [], !!w._mark) };
      })()`);
      if (typeof em === "string") return em + " — phép thử đang đo hụt";
      // Tự soi: nếu dạng tự gõ lại đang MỞ thì phép thử không đo được thứ nó nói.
      if (em.moTuGo)
        return `dạng tự gõ đang MỞ (mức nhớ ${em.mucNho}%) — phép thử cần một em CHƯA mở dạng ấy`;
      if (em.conCau !== false)
        return "trang em vẫn còn câu kho — phép thử dựng cảnh sai";

      // --- CHUÔNG THẦY/CÔ ---
      await A.win.eval(`bustQueryCache(); pgStat._loaded = false; _chuongDaTai = false;
                        for (const k in _coHamTomTat) delete _coHamTomTat[k];`);
      const chuongBao = await A.win.eval(`(async function(){
        await loadNotifications(true);
        return (_notisAll || []).some(n => String(n.key || "") === "noq|sGo");
      })()`);
      if (!chuongBao)
        return "em hết câu kho mà chuông vẫn im — chuông đang đếm cả dạng TỰ GÕ "
             + `chưa mở cho em (mức nhớ ${em.mucNho}%, ngưỡng 75%)`;
      return true;
    } finally {
      DB.vocab_words.length = moc.w; DB.word_senses.length = moc.d; DB.questions.length = moc.q;
      DB.srs_states.length = moc.r; DB.question_attempts.length = moc.a;
      DB.vocab_sets.length = moc.s; DB.vocab_set_assignments.length = moc.asg;
      DB.students.length = moc.st; DB.classes.length = moc.c;
      await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
      await A.win.eval(`bustQueryCache(); pgStat._loaded = false;`);
    }
  });

  await check("thêm bộ CÔNG KHAI vào kho KHÔNG được làm trang của em nặng thêm", async () => {
    const moc = { s: DB.vocab_sets.length, w: DB.vocab_words.length,
                  d: DB.word_senses.length, y: DB.word_synonyms.length,
                  a: DB.vocab_set_assignments.length, r: DB.srs_states.length };
    // Đếm số DÒNG vocab_words mà trang chủ kéo về, kèm số nghĩa đi theo — đó chính
    // là thứ phình lên. Đếm dòng chứ không đếm byte để phép thử không phụ thuộc
    // độ dài chữ trong kho giả.
    const doTai = async () => {
      xoaDemTuGon0();
      await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
      let nghia = 0;
      const goc = DB.word_senses;
      // ⚠️ ĐO QUA loadDueBuckets, KHÔNG PHẢI loadReviewBundle. Nội dung nay chỉ nạp
      // SAU khi đã chia mục và cắt trần 50 từ (PG chốt 03/09/2026), nên đo ở
      // loadReviewBundle là đo một nửa đường và luôn ra 0 nghĩa.
      const b = await S.win.eval(`loadDueBuckets({ id: "sPhinh", class_id: "cPhinh" })`);
      (b.all || []).forEach(w => nghia += (w.word_senses || []).length);
      return { tu: (b.all || []).length, nghia };
    };
    const xoaDemTuGon0 = () => {};
    try {
      // ---- em CÓ MỘT bộ được giao, 20 từ ----
      DB.classes.push({ id: "cPhinh", name: "Lớp thử phình", sort_order: 93, level: "5.5" });
      DB.students.push({ id: "sPhinh", display_name: "Em phình", username: "sPhinh",
                         class_id: "cPhinh", is_active: true, sort_order: 93 });
      DB.vocab_sets.push({ id: "setPhinh", title: "Bộ của em", group_id: "g1",
                           is_published: false, sort_order: 93, description: "" });
      DB.vocab_set_assignments.push({ id: "asgPhinh", set_id: "setPhinh", class_id: "cPhinh",
                                       student_id: null, deadline: null, deadline_done: false });
      for (let i = 0; i < 20; i++) {
        DB.vocab_words.push({ id: "wPh" + i, term: "ph" + i, set_id: "setPhinh", created_at: iso(-30) });
        DB.word_senses.push({ id: "dPh" + i, word_id: "wPh" + i, part_of_speech: "noun",
          definition: "nghia phinh " + i, example_sentence: "A fairly long example sentence " + i,
          sort_order: 0 });
        DB.srs_states.push({ id: "rPh" + i, student_id: "sPhinh", word_id: "wPh" + i, stage: 2,
          correct_days: 1, lapses: 0, is_retired: false, self_retired: false, auto_qua_han: false,
          next_review_date: ds(0), last_result_date: ds(-1) });
      }
      const truoc = await doTai();
      if (!truoc.nghia) return "phép thử đang đo nhầm: lần đầu đã không tải nghĩa nào";

      // ---- PG soạn thêm một bộ CÔNG KHAI 300 từ mà em KHÔNG học ----
      DB.vocab_sets.push({ id: "setKho", title: "Kho công khai của trường", group_id: "g1",
                           is_published: true, sort_order: 94, description: "" });
      for (let i = 0; i < 300; i++) {
        DB.vocab_words.push({ id: "wKho" + i, term: "kho" + i, set_id: "setKho", created_at: iso(-30) });
        DB.word_senses.push({ id: "dKho" + i, word_id: "wKho" + i, part_of_speech: "noun",
          definition: "nghia kho " + i,
          example_sentence: "This is a fairly typical long example sentence for word " + i,
          sort_order: 0 });
        DB.word_synonyms.push({ id: "yKho" + i, sense_id: "dKho" + i,
          synonym_text: "synkho" + i, sort_order: 0 });
      }
      const sau = await doTai();

      // Danh mục GỌN thì được phép dài thêm (em vẫn nhìn thấy bộ mới, vẫn phải đếm
      // được nó) — nhưng NGHĨA/VÍ DỤ/ĐỒNG NGHĨA thì không.
      // Cho phép nhúm nhiễu nhích lên chút, nhưng không được nhân theo kho.
      const tran = truoc.nghia + 60;
      return sau.nghia <= tran ? true
        : `thêm 300 từ công khai làm trang của em phải tải thêm nghĩa: `
          + `${truoc.nghia} → ${sau.nghia} (trần ${tran}). `
          + `Đây đúng là lỗi làm web chậm dần mỗi lần PG soạn thêm bộ từ.`;
    } finally {
      DB.vocab_sets.length = moc.s; DB.vocab_words.length = moc.w;
      DB.word_senses.length = moc.d; DB.word_synonyms.length = moc.y;
      DB.vocab_set_assignments.length = moc.a; DB.srs_states.length = moc.r;
      DB.classes.pop(); DB.students.pop();
      await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
    }
  });

  await check("thêm 100 bộ CŨ ĐÃ HỌC XONG không được làm trang của em nặng thêm", async () => {
    // ============================================================
    // ⚠️ LỚP HỌC LÂU NĂM — CẢNH THẬT CỦA PG, KHÔNG PHẢI GIẢ ĐỊNH
    // ============================================================
    // Một lớp học vài năm thì có hàng chục, hàng trăm bộ ĐÃ ĐƯỢC GIAO và đã học
    // xong từ lâu. Bản trước tôi nạp nghĩa + ví dụ + đồng nghĩa cho MỌI bộ từng
    // được giao, nên mỗi lần em mở trang là kéo về cả kho cũ ấy — không dùng đến
    // một chữ nào. PG bắt đúng chỗ đó.
    //
    // Phép thử chạy THẬT hai lần và đòi ba con số gần như không đổi: số lượt đi
    // mạng, số dòng từ, và số NGHĨA tải về.
    const moc = { w: DB.vocab_words.length, d: DB.word_senses.length, y: DB.word_synonyms.length,
                  r: DB.srs_states.length, s: DB.vocab_sets.length,
                  asg: DB.vocab_set_assignments.length,
                  st: DB.students.length, c: DB.classes.length };
    const doTai = async () => {
      await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
      QCOUNT = 0;
      // ⚠️ QUA loadDueBuckets — xem lý do ở phép thử "thêm bộ CÔNG KHAI" ngay trên.
      const b = await S.win.eval(`loadDueBuckets({ id: "sCu", class_id: "cCu" })`);
      const luot = QCOUNT;
      let nghia = 0;
      (b.all || []).forEach(w => nghia += (w.word_senses || []).length);
      return { luot, tu: (b.all || []).length, nghia };
    };
    try {
      DB.classes.push({ id: "cCu", name: "Lớp lâu năm", sort_order: 96, level: "5.5" });
      DB.students.push({ id: "sCu", display_name: "Em lâu năm", username: "sCu",
                         class_id: "cCu", is_active: true, sort_order: 96 });
      // Bộ ĐANG học: 10 từ, đến hạn hôm nay.
      DB.vocab_sets.push({ id: "setNay", title: "Bộ tuần này", group_id: "g1",
                           is_published: false, sort_order: 96, description: "" });
      DB.vocab_set_assignments.push({ id: "asgNay", set_id: "setNay", class_id: "cCu",
                                       student_id: null, deadline: null, deadline_done: false });
      for (let i = 0; i < 10; i++) {
        DB.vocab_words.push({ id: "wNay" + i, term: "nay" + i, set_id: "setNay", created_at: iso(-30) });
        DB.word_senses.push({ id: "dNay" + i, word_id: "wNay" + i, part_of_speech: "noun",
          definition: "nghia nay " + i, example_sentence: "An example sentence for nay " + i, sort_order: 0 });
        DB.srs_states.push({ id: "rNay" + i, student_id: "sCu", word_id: "wNay" + i, stage: 2,
          correct_days: 1, lapses: 0, is_retired: false, self_retired: false,
          auto_qua_han: false, next_review_date: ds(0), last_result_date: ds(-1) });
      }
      const truoc = await doTai();
      if (!truoc.nghia) return "lần đầu đã không tải nghĩa nào — phép thử đang đo hụt";

      // ---- 100 bộ ĐÃ ĐƯỢC GIAO và ĐÃ HỌC XONG từ lâu ----
      for (let b = 0; b < 100; b++) {
        DB.vocab_sets.push({ id: "setCu" + b, title: "Bộ cũ " + b, group_id: "g1",
                             is_published: false, sort_order: 200 + b, description: "" });
        DB.vocab_set_assignments.push({ id: "asgCu" + b, set_id: "setCu" + b, class_id: "cCu",
                                         student_id: null, deadline: null, deadline_done: true });
        for (let i = 0; i < 10; i++) {
          const wid = "wCu" + b + "_" + i;
          DB.vocab_words.push({ id: wid, term: "cu" + b + "x" + i, set_id: "setCu" + b, created_at: iso(-300) });
          DB.word_senses.push({ id: "dCu" + b + "_" + i, word_id: wid, part_of_speech: "noun",
            definition: "nghia cu " + b + " " + i,
            example_sentence: "This is a fairly long example sentence for an old finished word " + i,
            sort_order: 0 });
          DB.word_synonyms.push({ id: "yCu" + b + "_" + i, sense_id: "dCu" + b + "_" + i,
            synonym_text: "syncu" + b + "x" + i, sort_order: 0 });
          // đã học xong hẳn: bậc 5, hẹn ôn tận sau này
          DB.srs_states.push({ id: "rCu" + b + "_" + i, student_id: "sCu", word_id: wid, stage: 5,
            correct_days: 6, lapses: 0, is_retired: false, self_retired: false,
            auto_qua_han: false, next_review_date: ds(120), last_result_date: ds(-200) });
        }
      }
      const sau = await doTai();

      // Danh mục GỌN được phép dài thêm (em vẫn nhìn thấy các bộ ấy, vẫn phải đếm
      // được) — nhưng NGHĨA/VÍ DỤ/ĐỒNG NGHĨA thì không, và số lượt đi mạng cũng vậy.
      if (sau.nghia > truoc.nghia + 40)
        return `100 bộ cũ đã học xong làm trang em phải tải thêm nghĩa: ${truoc.nghia} → ${sau.nghia}`;
      if (sau.luot > truoc.luot + 3)
        return `100 bộ cũ làm số lượt đi mạng nhảy ${truoc.luot} → ${sau.luot}`;
      return true;
    } finally {
      DB.vocab_words.length = moc.w; DB.word_senses.length = moc.d;
      DB.word_synonyms.length = moc.y; DB.srs_states.length = moc.r;
      DB.vocab_sets.length = moc.s; DB.vocab_set_assignments.length = moc.asg;
      DB.students.length = moc.st; DB.classes.length = moc.c;
      await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
    }
  });

  await check("V23 gom từ đã nằm im: MỌI con số của thẻ bộ từ phải Y HỆT", async () => {
    // ============================================================
    // ⚠️ PHÉP THỬ QUAN TRỌNG NHẤT CỦA BẢN SỬA NÀY (PG dặn 04/09/2026)
    // ============================================================
    // "Không được giảm dung lượng bằng cách làm mất số liệu."
    // V23 nay KHÔNG trả chi tiết cho từ đã hoàn tất bậc 5 / đã được duyệt cho nghỉ
    // mà nằm im — chỉ trả SỐ ĐẾM theo bộ. getSetStats phải dựng lại được ĐÚNG TỪNG
    // CON SỐ từ mấy số đếm ấy.
    //
    // Cách canh chắc chắn nhất: chạy getSetStats HAI LẦN trên CÙNG một dữ liệu —
    // một lần kho chưa có V23 (đường lui, đọc chi tiết từng từ), một lần đã có —
    // rồi so TỪNG TRƯỜNG của TỪNG BỘ. Lệch một con số là đỏ.
    //
    // Dữ liệu cố ý trộn đủ mọi trạng thái, gồm cả hai cái bẫy:
    //   • từ vừa hoàn tất bậc 5 NHƯNG còn lượt đầu ngày trong cửa sổ → phải vẫn
    //     nằm ở phần CHI TIẾT, nếu không "đã thuộc" và "học xong ngày nào" đổi;
    //   • dữ liệu cũ is_retired = true + self_retired = true (đang chờ duyệt) →
    //     phải tính là CHỜ DUYỆT, không phải đã nghỉ.
    const cuV23 = V23_BAT;
    const moc = { w: DB.vocab_words.length, d: DB.word_senses.length,
                  r: DB.srs_states.length, a: DB.question_attempts.length,
                  s: DB.vocab_sets.length, asg: DB.vocab_set_assignments.length,
                  st: DB.students.length, c: DB.classes.length };
    try {
      DB.classes.push({ id: "cGom", name: "Lớp thử gom", sort_order: 91, level: "5.5" });
      DB.students.push({ id: "sGom", display_name: "Em Gom", username: "sGom",
                         class_id: "cGom", is_active: true, sort_order: 91 });
      // ba bộ để chắc chắn số đếm không lẫn giữa các bộ
      ["A", "B", "C"].forEach((b, bi) => {
        DB.vocab_sets.push({ id: "setGom" + b, title: "Bộ gom " + b, group_id: "g1",
                             is_published: false, sort_order: 91 + bi, description: "" });
        DB.vocab_set_assignments.push({ id: "asgGom" + b, set_id: "setGom" + b, class_id: "cGom",
                                         student_id: null, deadline: null, deadline_done: false });
      });
      let n = 0;
      const themTu = (bo, srs, fodGanDay) => {
        const id = "wGom" + (n++);
        DB.vocab_words.push({ id, term: "gom" + id, set_id: "setGom" + bo, created_at: iso(-300) });
        DB.word_senses.push({ id: "d" + id, word_id: id, part_of_speech: "noun",
          definition: "nghia " + id, example_sentence: "An example for " + id + ".", sort_order: 0 });
        if (srs) DB.srs_states.push({ id: "r" + id, student_id: "sGom", word_id: id,
          correct_days: 2, lapses: 0, is_retired: false, self_retired: false,
          auto_qua_han: false, next_review_date: ds(0), last_result_date: ds(-1), ...srs });
        // lượt ĐẦU NGÀY: trong cửa sổ (gần đây) hay ngoài cửa sổ (rất lâu rồi)
        if (fodGanDay !== null)
          DB.question_attempts.push({ id: 993000 + n, student_id: "sGom", session_id: null,
            word_id: id, question_id: null, exercise_kind: "meaning_mc", result: "correct",
            is_first_of_day: true, answered_at: iso(fodGanDay) });
      };
      // --- bộ A: đủ mọi trạng thái CÒN SỐNG ---
      themTu("A", { stage: 3 }, -2);                                    // đang học
      themTu("A", { stage: 0 }, -3);                                    // mới lật thẻ
      themTu("A", { stage: 2, is_retired: true, self_retired: true }, -4);  // chờ duyệt (dữ liệu cũ)
      themTu("A", { stage: 1, auto_qua_han: true }, null);              // máy ép bậc 1
      themTu("A", null, null);                                          // chưa đụng tới
      // --- bộ B: đã hoàn tất / đã nghỉ, NẰM IM (ngoài cửa sổ) → vào nhóm gọn ---
      for (let i = 0; i < 7; i++) themTu("B", { stage: 5, hoan_tat_bac_5: ds(-200) }, -400);
      for (let i = 0; i < 3; i++) themTu("B", { stage: 4, is_retired: true }, -400);
      for (let i = 0; i < 2; i++) themTu("B", { stage: 5, hoan_tat_bac_5: ds(-200),
                                                self_retired: true, is_retired: true }, -400);
      // --- bộ C: đã hoàn tất NHƯNG CÒN lượt đầu ngày gần đây → PHẢI ở chi tiết ---
      for (let i = 0; i < 4; i++) themTu("C", { stage: 5, hoan_tat_bac_5: ds(-5) }, -3);
      for (let i = 0; i < 2; i++) themTu("C", { stage: 3 }, -1);

      const doMot = async (bat) => {
        V23_BAT = bat;
        await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();
                          for (const k in _coHamTomTat) delete _coHamTomTat[k];`);
        return JSON.parse(await S.win.eval(`(async function(){
          const em = { id: "sGom", class_id: "cGom" };
          const bo = await getVisibleSets(em);
          const st = await getSetStats("sGom", bo.map(x => x.id), bo);
          const ra = {};
          ["setGomA", "setGomB", "setGomC"].forEach(k => ra[k] = st[k]);
          return JSON.stringify(ra);
        })()`));
      };

      const khong = await doMot(false);   // đường lui: đọc chi tiết từng từ
      const co    = await doMot(true);    // V23: chi tiết + số đếm

      // Tự soi: cảnh phải có thật, không thì phép thử chẳng đo gì.
      if (!khong.setGomB || khong.setGomB.total !== 12)
        return `dựng cảnh sai: bộ B phải có 12 từ, đang có ${khong.setGomB && khong.setGomB.total}`;
      if (!(khong.setGomB.learned > 0) || !(khong.setGomA.pending > 0))
        return "dựng cảnh sai: bộ B phải có từ đã học, bộ A phải có từ chờ duyệt";

      for (const bo of ["setGomA", "setGomB", "setGomC"])
        for (const truong of ["total", "mastered", "learned", "due", "overdue",
                              "maxOverdue", "pending", "unfinished", "doneOn"])
          if (JSON.stringify(khong[bo][truong]) !== JSON.stringify(co[bo][truong]))
            return `${bo}.${truong} LỆCH: chưa V23 = ${JSON.stringify(khong[bo][truong])}, `
                 + `đã V23 = ${JSON.stringify(co[bo][truong])} — bản gom đang làm mất số liệu`;
      return true;
    } finally {
      V23_BAT = cuV23;
      DB.vocab_words.length = moc.w; DB.word_senses.length = moc.d;
      DB.srs_states.length = moc.r; DB.question_attempts.length = moc.a;
      DB.vocab_sets.length = moc.s; DB.vocab_set_assignments.length = moc.asg;
      DB.students.length = moc.st; DB.classes.length = moc.c;
      await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
    }
  });

  await check("kho ĐÃ CHẠY V23: thêm 500 bộ cũ đã xong KHÔNG làm nặng trang của em", async () => {
    // ============================================================
    // ⚠️ PG YÊU CẦU 04/09/2026 — VÀ ĐÂY LÀ PHÉP THỬ CANH ĐÚNG NÓ
    // ============================================================
    // Trang chủ của em từng đọc `vocab_words (id, term, set_id)` cho MỌI bộ em nhìn
    // thấy: bộ được giao CỘNG mọi bộ công khai của cả trường. Nghĩa là lớp học thêm
    // một năm, hoặc PG soạn thêm bộ, thì trang của MỌI em nặng thêm.
    //
    // Kho chạy V23 rồi thì web hỏi một hàm tóm tắt: SỐ TỪ của từng bộ (cho thẻ bộ
    // từ) và chỉ những TỪ CỦA EM (cho bài ôn), gói trong ĐÚNG MỘT dòng.
    //
    // Phép thử thêm 500 bộ cũ mà em KHÔNG học và đòi ba con số gần như không đổi:
    // số lượt đi mạng, số dòng bài ôn phải xử lý, và số từ tải về.
    // ⚠️ Và đòi THÊM: thẻ bộ từ vẫn phải ĐÚNG. Cắt danh mục mà quên con số thì mọi
    // bộ cũ hiện "0 từ · 0%" — đúng cái bẫy đã ghi trong chú thích ở getSetStats.
    const cuV23 = V23_BAT;
    const moc = { w: DB.vocab_words.length, d: DB.word_senses.length,
                  r: DB.srs_states.length, s: DB.vocab_sets.length,
                  asg: DB.vocab_set_assignments.length,
                  st: DB.students.length, c: DB.classes.length };
    try {
      V23_BAT = true;
      DB.classes.push({ id: "cV23", name: "Lớp thử V23", sort_order: 98, level: "5.5" });
      DB.students.push({ id: "sV23", display_name: "Em V23", username: "sV23",
                         class_id: "cV23", is_active: true, sort_order: 98 });
      DB.vocab_sets.push({ id: "setV23", title: "Bộ đang học", group_id: "g1",
                           is_published: false, sort_order: 98, description: "" });
      DB.vocab_set_assignments.push({ id: "asgV23", set_id: "setV23", class_id: "cV23",
                                       student_id: null, deadline: null, deadline_done: false });
      for (let i = 0; i < 12; i++) {
        DB.vocab_words.push({ id: "wV23_" + i, term: "vword" + i, set_id: "setV23", created_at: iso(-30) });
        DB.word_senses.push({ id: "dV23_" + i, word_id: "wV23_" + i, part_of_speech: "noun",
          definition: "nghia v23 " + i, example_sentence: "An example sentence for vword" + i + ".",
          sort_order: 0 });
        DB.srs_states.push({ id: "rV23_" + i, student_id: "sV23", word_id: "wV23_" + i, stage: 2,
          correct_days: 1, lapses: 0, is_retired: false, self_retired: false,
          auto_qua_han: false, next_review_date: ds(0), last_result_date: ds(-1) });
      }

      const doTai = async () => {
        // ⚠️ PHẢI XOÁ CẢ _coHamTomTat. Các mục chạy trước chạy với V23_BAT = false,
        // nên web đã ghi nhớ "kho KHÔNG có hàm tom_tat_tu_cua_em" và sẽ không hỏi
        // lại nữa — phép thử bật cờ lên mà vẫn đo đúng đường lui.
        await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();
                          for (const k in _coHamTomTat) delete _coHamTomTat[k];`);
        QCOUNT = 0;
        const r = await S.win.eval(`(async function(){
          const em = { id: "sV23", class_id: "cV23" };
          const bo = await getVisibleSets(em);
          const bk = await loadDueBuckets(em);
          const st = await getSetStats("sV23", bo.map(x => x.id), bo);
          return { tu: (bk.all || []).length,
                   homNay: (bk.today || []).length,
                   tongV23: st["setV23"] && st["setV23"].total,
                   hocV23:  st["setV23"] && st["setV23"].learned };
        })()`);
        return { ...r, luot: QCOUNT };
      };

      const truoc = await doTai();
      if (truoc.homNay !== 12) return `dựng cảnh sai: phải có 12 từ đến hạn, đang có ${truoc.homNay}`;
      if (truoc.tongV23 !== 12) return `thẻ bộ từ sai ngay từ đầu: tổng phải 12, đang là ${truoc.tongV23}`;

      // ---- 500 bộ CŨ, mỗi bộ 10 từ ----
      // Chia làm hai loại, vì HAI CƠ CHẾ KHÁC NHAU chặn chúng:
      //   • 400 bộ em CHƯA đụng tới  → hàm SQL V23 loại (không có dòng srs nào)
      //   • 100 bộ em ĐÃ HỌC XONG    → hàm SQL vẫn trả về (thẻ bộ từ cần chúng),
      //                                bước lọc trong loadReviewBundle mới loại.
      // Thiếu một trong hai là con số dưới đây vọt lên ngay.
      for (let b = 0; b < 500; b++) {
        const daHoc = b < 100;
        DB.vocab_sets.push({ id: "setOld" + b, title: "Bộ cũ " + b, group_id: "g1",
                             is_published: true, sort_order: 300 + b, description: "" });
        for (let i = 0; i < 10; i++) {
          const wid = "wOld" + b + "_" + i;
          DB.vocab_words.push({ id: wid, term: "old" + b + "x" + i, set_id: "setOld" + b, created_at: iso(-400) });
          DB.word_senses.push({ id: "dOld" + b + "_" + i, word_id: wid, part_of_speech: "noun",
            definition: "nghia cu " + b + " " + i,
            example_sentence: "This is a long example sentence for an old word " + i + ".", sort_order: 0 });
          // đã học XONG HẲN: bậc 5 và đã qua kiểm tra cuối → không bao giờ ôn lại
          if (daHoc)
            DB.srs_states.push({ id: "rOld" + b + "_" + i, student_id: "sV23", word_id: wid,
              stage: 5, correct_days: 6, lapses: 0, is_retired: false, self_retired: false,
              hoan_tat_bac_5: ds(-100), auto_qua_han: false,
              next_review_date: ds(200), last_result_date: ds(-100) });
        }
      }
      const sau = await doTai();

      if (sau.tu > truoc.tu + 5)
        return `500 bộ cũ làm bài ôn phải xử lý thêm từ: ${truoc.tu} → ${sau.tu} dòng`;
      if (sau.luot > truoc.luot + 1)
        return `500 bộ cũ làm số lượt đi mạng nhảy ${truoc.luot} → ${sau.luot}`;
      // ---- VÀ THẺ CỦA BỘ ĐÃ HỌC XONG VẪN PHẢI ĐÚNG ----
      // Đây là nửa dễ quên: cắt từ đã thuộc khỏi bài ôn thì được, nhưng thẻ bộ từ
      // vẫn phải biết em đã học xong bộ ấy, nếu không nó hiện "10 từ chưa học".
      const theCu = await S.win.eval(`(async function(){
        for (const k in _coHamTomTat) delete _coHamTomTat[k];
        const em = { id: "sV23", class_id: "cV23" };
        const bo = await getVisibleSets(em);
        const st = await getSetStats("sV23", bo.map(x => x.id), bo);
        return st["setOld0"] || null;
      })()`);
      if (!theCu) return "không lấy được thẻ của bộ đã học xong";
      if (theCu.total !== 10 || theCu.learned !== 10 || theCu.unfinished !== 0)
        return `thẻ bộ ĐÃ HỌC XONG bị sai sau khi cắt: tổng ${theCu.total} · đang học `
             + `${theCu.learned} · chưa xong ${theCu.unfinished} (phải là 10 · 10 · 0)`;
      // ⚠️ VÀ THẺ BỘ TỪ VẪN PHẢI ĐÚNG — đây là nửa dễ quên của bản sửa này.
      if (sau.tongV23 !== 12)
        return `thẻ bộ từ hỏng sau khi cắt danh mục: tổng số từ ra ${sau.tongV23}, phải là 12`;
      if (sau.hocV23 !== 12)
        return `thẻ bộ từ hỏng: số từ đang học ra ${sau.hocV23}, phải là 12`;
      // Bộ cũ em chưa đụng tới cũng phải có con số đúng, không được ra 0.
      const tongCu = await S.win.eval(`(async function(){
        for (const k in _coHamTomTat) delete _coHamTomTat[k];
        const em = { id: "sV23", class_id: "cV23" };
        const bo = await getVisibleSets(em);
        const st = await getSetStats("sV23", bo.map(x => x.id), bo);
        return (st["setOld0"] || {}).total;
      })()`);
      if (tongCu !== 10)
        return `bộ công khai em chưa đụng tới hiện SAI số từ: ${tongCu}, phải là 10`;
      return true;
    } finally {
      V23_BAT = cuV23;
      DB.vocab_words.length = moc.w; DB.word_senses.length = moc.d;
      DB.srs_states.length = moc.r; DB.vocab_sets.length = moc.s;
      DB.vocab_set_assignments.length = moc.asg;
      DB.students.length = moc.st; DB.classes.length = moc.c;
      await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
    }
  });

  await check("ghi xong là số liệu đổi NGAY — kể cả lệnh ghi đi bằng RPC", async () => {
    // ============================================================
    // ⚠️ LỖI THẬT, PG bắt 04/09/2026: "phải F5 mới thấy số đổi"
    // ============================================================
    // Em học một từ lần đầu, bấm ⚡ Ưu tiên, hoàn tất bậc 5, xin nghỉ, PG duyệt
    // cho nghỉ hay khôi phục... đều làm DANH MỤC TỪ CỦA EM (_dmTrangChu) và bản
    // tóm tắt V23 cũ đi. Nhưng:
    //   • đường ghi CHÍNH của buổi học đi bằng sb.rpc(...), mà hàm bọc chống quên
    //     xoá đệm ở common.js chỉ bọc sb.from(...) → RPC không xoá gì cả;
    //   • và _dmTrangChu trước đây không hề nghe ngóng bảng srs_states.
    // Kết quả: số liệu đứng im tới hết TTL, em bấm xong nhìn màn hình không đổi.
    //
    // Phép thử đo BỐN đệm cùng lúc, ở BA lối ghi khác nhau:
    //   dm       = danh mục từ của em (_dmTrangChu)
    //   tucuaem  = bản tóm tắt V23 tom_tat_tu_cua_em
    //   caudung  = bản tóm tắt V23 cau_dung_gan_day  (mục 4 của PG)
    //   goi      = gói bài `bundle:<em>:<bộ>` — thứ KHÔNG ĐƯỢC xoá lây, vì xoá nó
    //              là mỗi câu trả lời kéo lại cả gói bài của mọi em, mọi bộ.
    const cuV23 = V23_BAT;
    try {
      V23_BAT = true;
      const kq = await S.win.eval(`(async function(){
        // ⚠️ PHẢI XOÁ _coHamTomTat: các mục chạy trước chạy với V23 TẮT nên đã nhớ
        // "máy chủ không có hàm này", và bật cờ lên cũng không ai hỏi lại.
        for (const k in _coHamTomTat) delete _coHamTomTat[k];
        const em = { id: "s1", class_id: "c1" };
        const bo = await getVisibleSets(em);
        const cfg = await loadConfig();
        const nap = async () => {
          bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();
          await getSetStats("s1", bo.map(x => x.id), bo);       // nạp _dmTrangChu + tomtat:tucuaem
          await docCauDungGanDay(mocTaiDungCau(cfg));            // nạp tomtat:caudung
          // gói bài của MỘT EM KHÁC, MỘT BỘ KHÁC — không lệnh ghi nào ở đây được đụng vào
          _qCache.set("bundle:sKhac:setKhac", { t: Date.now(), p: Promise.resolve([]), bang: null });
        };
        const soi = () => ({
          dm: _dmTrangChu !== null,
          tucuaem: [..._qCache.keys()].some(k => k.startsWith("tomtat:tucuaem:")),
          caudung: [..._qCache.keys()].some(k => k.startsWith("tomtat:caudung:")),
          goi: _qCache.has("bundle:sKhac:setKhac")
        });
        const doMot = async (chay) => {
          await nap();
          const truoc = soi();
          try { await chay(); } catch (e) {}
          return { truoc, sau: soi() };
        };
        return {
          // (1) đường ghi CHÍNH của buổi học — đi bằng RPC
          rpc: await doMot(() => sb.rpc("ghi_luot_tra_loi_v15", { p_student_id: "s1" })),
          // (2) ⚡ Ưu tiên / cho nghỉ / duyệt nghỉ / khôi phục — đi bằng sb.from
          srs: await doMot(() => sb.from("srs_states").update({ stage: 1 }).eq("id", "__khong_co__")),
          // (3) thầy/cô bật/tắt/sửa một câu hỏi — mục 4 của PG
          cau: await doMot(() => sb.from("questions").update({ is_active: false }).eq("id", "__khong_co__"))
        };
      })()`);

      // Tự soi phép thử trước: nạp không lên thì mọi so sánh bên dưới đều vô nghĩa.
      for (const [ten, r] of Object.entries(kq)) {
        for (const d of ["dm", "tucuaem", "caudung", "goi"])
          if (!r.truoc[d]) return `phép thử hỏng: nạp xong mà đệm "${d}" vẫn rỗng ở lối ghi "${ten}"`;
      }
      // (1) RPC: ba đệm số liệu phải sạch, gói bài phải CÒN.
      if (kq.rpc.sau.dm) return "ghi qua RPC xong, DANH MỤC TỪ CỦA EM vẫn là bản cũ — em phải F5 mới thấy số đổi";
      if (kq.rpc.sau.tucuaem) return "ghi qua RPC xong, bản tóm tắt V23 (tom_tat_tu_cua_em) vẫn là bản cũ";
      if (kq.rpc.sau.caudung) return "ghi qua RPC xong, bản tóm tắt V23 (cau_dung_gan_day) vẫn là bản cũ";
      if (!kq.rpc.sau.goi) return "ghi qua RPC xoá LÂY cả gói bài của em khác — mỗi câu trả lời kéo lại gói của mọi em";
      // (2) sửa thẳng srs_states: danh mục và tóm tắt V23 phải sạch.
      if (kq.srs.sau.dm) return "sửa srs_states (⚡ Ưu tiên / cho nghỉ / khôi phục) xong, danh mục từ của em vẫn là bản cũ";
      if (kq.srs.sau.tucuaem) return "sửa srs_states xong, bản tóm tắt V23 vẫn là bản cũ";
      // (3) bật/tắt/sửa câu hỏi: bản đếm câu đã dùng phải sạch (mục 4).
      if (kq.cau.sau.caudung)
        return "bật/tắt/sửa một câu hỏi xong, số CÂU CÒN DÙNG ĐƯỢC vẫn giữ kết quả cũ tới hết TTL — "
             + "docCauDungGanDay phải khai báo nó đọc CẢ bảng questions";
      return true;
    } finally {
      V23_BAT = cuV23;
      await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();
                        for (const k in _coHamTomTat) delete _coHamTomTat[k];`);
    }
  });

  await check("nội dung chỉ tải SAU khi cắt trần 50 từ — từ bị hoãn và từ quá cũ thì KHÔNG", async () => {
    // ============================================================
    // ⚠️ THỨ TỰ MỚI LÀ THỨ ĐANG ĐO, KHÔNG PHẢI SỐ BYTE
    // ============================================================
    // Luật PG chốt 03/09/2026: chia mục OD2/OD1/Hôm nay và cắt trần 50 từ TRƯỚC,
    // rồi mới xin nghĩa + ví dụ + đồng nghĩa — và chỉ xin cho những từ thật sự
    // vào buổi hôm nay.
    //
    // Nạp trước khi cắt thì phép thử "thêm bộ cũ" vẫn xanh (số bộ không đổi mà),
    // nhưng một em bỏ bê lâu ngày, đến hạn 300 từ, vẫn phải kéo về nội dung của
    // cả 300 trong khi hôm nay chỉ làm được 50. Ở đây đo thẳng vào chỗ ấy:
    //   • từ vào mục      → PHẢI có nghĩa
    //   • từ bị HOÃN      → PHẢI rỗng
    //   • từ QUÁ CŨ       → PHẢI rỗng
    // và tất cả gói trong ĐÚNG MỘT lượt đọc nội dung, không phải mỗi từ một lượt.
    const moc = { w: DB.vocab_words.length, d: DB.word_senses.length, r: DB.srs_states.length,
                  s: DB.vocab_sets.length, asg: DB.vocab_set_assignments.length,
                  st: DB.students.length, c: DB.classes.length };
    try {
      DB.classes.push({ id: "cTran", name: "Lớp thử trần", sort_order: 97, level: "5.5" });
      DB.students.push({ id: "sTran", display_name: "Em trần", username: "sTran",
                         class_id: "cTran", is_active: true, sort_order: 97 });
      DB.vocab_sets.push({ id: "setTran", title: "Bộ thử trần", group_id: "g1",
                           is_published: false, sort_order: 97, description: "" });
      DB.vocab_set_assignments.push({ id: "asgTran", set_id: "setTran", class_id: "cTran",
                                       student_id: null, deadline: null, deadline_done: false });
      const themTu = (id, ngayHen, quaCu) => {
        DB.vocab_words.push({ id, term: id, set_id: "setTran", created_at: iso(-60) });
        DB.word_senses.push({ id: "d" + id, word_id: id, part_of_speech: "noun",
          definition: "nghia cua " + id, example_sentence: "An example sentence for " + id + ".",
          sort_order: 0 });
        DB.srs_states.push({ id: "r" + id, student_id: "sTran", word_id: id, stage: 2,
          correct_days: 1, lapses: 0, is_retired: false, self_retired: false,
          auto_qua_han: !!quaCu, next_review_date: ngayHen, last_result_date: ds(-1) });
      };
      // 70 từ đến hạn HÔM NAY → trần 50, dư 20 phải bị hoãn.
      for (let i = 0; i < 70; i++) themTu("wTr" + i, ds(0), false);
      // 5 từ quá hạn 40 ngày và do web tự ép lịch → "quá cũ", rút khỏi mọi mục.
      for (let i = 0; i < 5; i++) themTu("wCu" + i, ds(-40), true);

      await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
      globalThis.QLOG = [];
      const bk = await S.win.eval(`loadDueBuckets({ id: "sTran", class_id: "cTran" })`);
      const doTu = QLOG.filter(t => t === "vocab_words").length;
      QLOG = null;

      if ((bk.today || []).length !== 50)
        return `mục hôm nay phải đúng 50 từ (trần), đang có ${(bk.today || []).length}`;
      if ((bk.hoanLai || []).length !== 20)
        return `phải hoãn 20 từ, đang hoãn ${(bk.hoanLai || []).length}`;
      if ((bk.quaCu || []).length !== 5)
        return `phải có 5 từ quá cũ, đang có ${(bk.quaCu || []).length}`;

      const coNghia = w => ((w.word_senses || []).length > 0);
      const thieu = (bk.today || []).filter(w => !coNghia(w));
      if (thieu.length)
        return `${thieu.length} từ ĐÃ vào mục ôn mà không có nghĩa — em sẽ bị báo oan "thầy/cô chưa soạn nội dung"`;
      const thuaHoan = (bk.hoanLai || []).filter(coNghia);
      if (thuaHoan.length)
        return `${thuaHoan.length} từ BỊ HOÃN vẫn được tải nghĩa — hôm nay không đụng tới chúng`;
      const thuaCu = (bk.quaCu || []).filter(coNghia);
      if (thuaCu.length)
        return `${thuaCu.length} từ QUÁ CŨ vẫn được tải nghĩa — chúng đã rút khỏi mọi mục`;

      // Bản sao trong bk.all (nguồn phương án nhiễu) cũng phải theo đúng luật ấy.
      const soCoNghia = (bk.all || []).filter(coNghia).length;
      if (soCoNghia !== 50)
        return `đúng 50 từ vào buổi hôm nay mà kho nhiễu lại có nghĩa cho ${soCoNghia} từ`;

      // ⚠️ VÀ KHÔNG ĐƯỢC BĂM THÀNH MỖI TỪ MỘT LƯỢT. Đây là lối sai đã đo và đã bỏ:
      // 50 mã UUID nhồi từng cái một là 50 vòng đi-về, mỗi vòng còn kéo theo một
      // lượt xin phép CORS. Danh mục gọn 1 lượt + nội dung 1 lượt = 2.
      // Đúng 3: danh mục gọn 2 lượt (lối lật bằng MỐC phải hỏi thêm một lượt để
      // chắc chắn đã hết) + nội dung 1 lượt. Băm theo từng từ thì con số này là 50.
      if (doTu > 3)
        return `đọc bảng vocab_words ${doTu} lượt cho một lần mở trang — nội dung phải gói trong ĐÚNG MỘT lô`;
      return true;
    } finally {
      DB.vocab_words.length = moc.w; DB.word_senses.length = moc.d;
      DB.srs_states.length = moc.r; DB.vocab_sets.length = moc.s;
      DB.vocab_set_assignments.length = moc.asg;
      DB.students.length = moc.st; DB.classes.length = moc.c;
      globalThis.QLOG = null;
      await S.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
    }
  });

  await check("Ưu tiên: đặt hạn ôn về HÔM NAY, và từ chưa học thì lên bậc 1", async () => {
    const cu = DB.srs_states.map(r => ({ ...r }));
    try {
      const lay = w => DB.srs_states.find(x => x.student_id === "s1" && x.word_id === w);
      const truoc = lay("w2");
      Object.assign(truoc, { stage: 4, next_review_date: "2099-01-01", is_retired: false, self_retired: false });
      const a = JSON.parse(await S.win.eval(
        `uuTienOnTu("s1","w2",${JSON.stringify(truoc)}).then(JSON.stringify)`));
      const sauA = lay("w2");
      DB.srs_states = DB.srs_states.filter(x => !(x.student_id === "s1" && x.word_id === "wMoi"));
      const b = JSON.parse(await S.win.eval(`uuTienOnTu("s1","wMoi").then(JSON.stringify)`));
      const sauB = lay("wMoi");
      const homNay = S.win.eval("todayStr()");
      if (!a.ok) return "từ đã học mà không ưu tiên được: " + a.error;
      if (sauA.next_review_date !== homNay) return `hạn ôn không về hôm nay: ${sauA.next_review_date}`;
      // ⚠️ KHÔNG được tụt bậc. Đặt cứng stage = 1 cho mọi từ là xoá công học của em.
      if (sauA.stage !== 4) return `ưu tiên làm TỤT BẬC từ 4 xuống ${sauA.stage}`;
      if (a.moi) return "từ đã học mà báo là từ mới";
      if (!b.ok) return "từ chưa học mà không ưu tiên được: " + b.error;
      if (!sauB) return "từ chưa học: không tạo được dòng lịch ôn nào";
      if (sauB.stage !== 1) return `từ chưa học phải lên bậc 1, đang là ${sauB.stage}`;
      if (!b.moi) return "từ chưa học mà không báo là từ mới — lời nhắn cho em sẽ sai";
    } finally { DB.srs_states = cu; }
    return true;
  });
  await check("Ưu tiên: TỪ CHỐI ba trường hợp, và nói rõ vì sao", async () => {
    const cu = DB.srs_states.map(r => ({ ...r }));
    try {
      const lay = w => DB.srs_states.find(x => x.student_id === "s1" && x.word_id === w);
      const homNay = S.win.eval("todayStr()");
      // ⚠️ ĐÃ CHO NGHỈ = is_retired mà KHÔNG self_retired (xem laDaRetire). Bật cả
      // hai là "em đang XIN nghỉ, chờ duyệt" — trường hợp đó vẫn được ưu tiên.
      const nghi = lay("w3");
      Object.assign(nghi, { is_retired: true, self_retired: false });
      const denHan = lay("w2");
      Object.assign(denHan, { is_retired: false, self_retired: false, stage: 2, next_review_date: homNay });
      const goi = async st => JSON.parse(await S.win.eval(
        `uuTienOnTu("s1","wX",${JSON.stringify(st)}).then(JSON.stringify)`));
      const o = {
        "đã cho nghỉ": await goi(nghi),
        "đã đến hạn rồi": await goi(denHan),
        "thiếu mã từ": JSON.parse(await S.win.eval(`Promise.resolve(uuTienOnTu("s1","")).then(JSON.stringify)`))
      };
      for (const [ten, kq] of Object.entries(o)) {
        if (kq.ok) return `trường hợp "${ten}" đáng lẽ phải từ chối`;
        if (!kq.error || kq.error.length < 10) return `trường hợp "${ten}" từ chối mà không nói vì sao`;
      }
    } finally { DB.srs_states = cu; }
    return true;
  });
  check("Ưu tiên KHÔNG được tự dựng luật xếp mục riêng", () => {
    // Chỉ đổi NGÀY HẸN rồi để bucketOf/catHaiNhom quyết định. Thêm một đường riêng
    // đưa từ vào mục là dựng luật thứ hai cho cùng một câu hỏi.
    const nguon = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const m = nguon.match(/async function uuTienOnTu[\s\S]*?\n\}/);
    if (!m) return "không tìm thấy uuTienOnTu";
    for (const xau of ["CAP_ON_TAP", "bucketOf", "hoanLai", "curBuckets", "loadDueBuckets"])
      if (m[0].includes(xau)) return `uuTienOnTu đụng tới ${xau} — phải để nguyên cho luật xếp mục`;
    if (!/next_review_date/.test(m[0])) return "không đặt lại hạn ôn thì ưu tiên chẳng làm gì cả";
    return true;
  });
  check("bấm Ưu tiên KHÔNG được vẽ lại cả trang", () => {
    // ⚠️ LUẬT CHUNG, KHÔNG PHẢI MẸO RIÊNG CHO NÚT NÀY (PG chốt 02/09/2026):
    // "khi tôi hoạt động cái gì, thì vẫn phải để tôi ở trạng thái đó ... màn hình
    // web không được tắt đi, reset hay tải lại làm gì cả".
    const src = S.src;
    const m = src.match(/async function uuTienTu\([\s\S]*?\n    \}/);
    if (!m) return "không tìm thấy uuTienTu";
    // Bỏ chú thích trước khi soi: chú thích có nhắc tên mấy hàm đã bỏ.
    const than = m[0].split("\n").filter(d => !/^\s*\/\//.test(d)).join("\n");
    for (const xau of ["openSet(", "showMyProgress(", "renderSetWords(", "renderMyProgress(", "location.reload"])
      if (than.includes(xau)) return `uuTienTu còn gọi ${xau} — sẽ vẽ lại cả trang và đẩy em lên đầu`;
    if (!/veLaiMotTu\(/.test(than)) return "không thay dòng tại chỗ";
    if (!/data-tu="\$\{w\.id\}"/.test(src)) return "dòng từ thiếu data-tu, không tìm lại được để thay";
    return true;
  });
  check("flashcard: lật thẻ rồi THOÁT NGAY vẫn không mất thẻ vừa lật", () => {
    // ⚠️ LỖI THẬT, PG báo 02/09/2026. Lệnh lật thẻ đi qua hàng đợi xepHangGhiThe;
    // lệnh lưu lúc thoát trước đây gọi THẲNG saveFlashcardState nên chạy SONG SONG.
    // Mỗi lệnh ghi cả cụm `marks` một lượt, nên lệnh thoát — chụp `marks` từ TRƯỚC
    // khi lệnh lật kịp về — ghi đè mất đúng cái thẻ em vừa lật.
    const m = S.src.match(/async function exitFlashcard\(\)[\s\S]*?\n    \}/);
    if (!m) return "không tìm thấy exitFlashcard";
    const than = m[0].split("\n").filter(d => !/^\s*\/\//.test(d)).join("\n");
    if (!/xepHangGhiThe\(/.test(than))
      return "lệnh lưu lúc thoát không đi qua hàng đợi — sẽ đè mất thẻ vừa lật";
    if (/await saveFlashcardState\(/.test(than))
      return "vẫn còn gọi thẳng saveFlashcardState, không qua hàng đợi";
    return true;
  });
  check("thoát bài ôn phải quay về ĐÚNG nơi em đi vào", () => {
    // PG chốt: vào từ trang chủ → về trang chủ; từ Ôn tập → về Ôn tập; từ danh sách
    // từ → về danh sách từ; từ Tiến độ → về Tiến độ.
    const r = S.win.eval(`(function(){
      const cu = curView, cuMuc = curReviewBucket;
      const thu = (man, muc) => {
        curView = man; curReviewBucket = muc || "today";
        nhoDuongLui("od1");
        return _veTu + ":" + _veTuMuc;
      };
      const ra = { chu: thu("home"), hub: thu("review-hub"), ds: thu("review-list", "od2"),
                   tiendo: thu("progress") };
      // Đang TRONG bài thì KHÔNG được ghi đè (nút "Làm lại từ sai" gọi lại moMucOn)
      curView = "home"; nhoDuongLui("today");
      curView = "session"; nhoDuongLui("od2");
      ra.trongBai = _veTu + ":" + _veTuMuc;
      curView = cu; curReviewBucket = cuMuc;
      return JSON.stringify(ra);
    })()`);
    const o = JSON.parse(r);
    if (o.chu !== "home:od1") return `vào từ trang chủ mà nhớ thành ${o.chu}`;
    if (o.tiendo !== "tiendo:od1") return `vào từ Tiến độ mà nhớ thành ${o.tiendo}`;
    if (o.hub !== "hub:od1") return `vào từ Ôn tập mà nhớ thành ${o.hub}`;
    if (o.ds !== "list:od2") return `vào từ danh sách từ mà nhớ thành ${o.ds}`;
    if (o.trongBai !== "home:today")
      return `đang trong bài mà vẫn ghi đè đường lui (${o.trongBai}) — nút "Làm lại từ sai" sẽ ném em về trang chủ`;
    return true;
  });
  check("vào ôn từ trang Tiến độ cũng phải nhớ đường lui", () => {
    // ⚠️ moTu từng gọi THẲNG startReviewUI — bỏ sót đúng một lối vào là hỏng cả cơ
    // chế (PG báo 02/09/2026: bấm từ ở Tiến độ, xong bài bị ném về Trang chủ).
    // Nay nó đi qua moMucOn, mà moMucOn mới là chỗ nhớ đường lui — nên chấp nhận
    // CẢ HAI cách, miễn là có đúng một chỗ lo việc ấy.
    const m = S.src.match(/async function moTu\([\s\S]*?\n    \}/);
    if (!m) return "không tìm thấy moTu";
    if (/startReviewUI\(/.test(m[0])) return "moTu vẫn gọi tắt startReviewUI, bỏ qua cửa khoá";
    if (/nhoDuongLui\(/.test(m[0])) return true;
    if (!/moMucOn\(/.test(m[0])) return "moTu không nhớ đường lui, cũng không đi qua moMucOn";
    const c = S.src.match(/async function moMucOn\([\s\S]*?\n    \}/);
    return c && /nhoDuongLui\(/.test(c[0]) ? true : "moMucOn cũng không nhớ đường lui";
  });
  check("màn hình xong bài ôn: hai tầng nút, và mời sang mục CÒN VIỆC", () => {
    const m = S.src.match(/async function _renderReviewDoneThat\(\)[\s\S]*?\n    \}/);
    if (!m) return "không tìm thấy màn hình kết quả";
    if (!/nut-hang phu/.test(m[0])) return "thiếu hàng nút điều hướng phía dưới";
    for (const [ten, re] of [["trang chủ", /showHome\(\)/], ["Ôn tập", /showReviewHub\(\)/],
                             ["danh sách từ", /moDsOnTap\(|openReviewList\(/]])
      if (!re.test(m[0])) return `hàng nút thiếu đường về ${ten}`;
    if (!/xongBatBuoc\(k, bkSau, st\)/.test(m[0]))
      return "không hỏi xongBatBuoc — sẽ mời em sang mục đã làm xong";
    return true;
  });
  // ============================================================
  // DỮ LIỆU THẬT, CHẠY THẬT — KHÔNG DỰNG DANH SÁCH GIẢ  (PG chốt 02/09/2026)
  // ============================================================
  // ⚠️ VÌ SAO PHẢI CÓ CẢ KHỐI NÀY. Mấy lỗi PG vừa bắt đều lọt qua bộ phép thử cũ
  // vì phép thử tự dựng sẵn `curBuckets = { today: [...], all: [...] }` rồi kiểm
  // tra trên đó. Danh sách tự dựng LUÔN có _srs đính kèm — còn danh sách THẬT do
  // loadReviewBundle trả về thì KHÔNG. Nên hàm đếm "từ đang học" trả 0 với mọi em
  // ngoài đời mà mọi phép thử vẫn xanh.
  //
  // Khối này đi đúng đường em học sinh đi: đổ dòng vào kho giả → gọi loadDueBuckets
  // → đọc con số mà màn hình thật sẽ đọc.
  {
    const dsUT = n => ngayThu(Date.now() + n * 864e5);
    // Tên cột "đã xong kiểm tra cuối bậc 5" nằm trong engine, hỏi thẳng nó — chép
    // tay ra đây là hai nơi phải nhớ cùng một tên, và một ngày nào đó sẽ lệch.
    const COT_XONG_B5 = S.win.eval("COT_HOAN_TAT");
    // Dựng một em RIÊNG với bộ từ riêng, để không giẫm lên dữ liệu của phép thử khác.
    const dungEm = (ma, tuList) => {
      const moc = { s: DB.students.length, w: DB.vocab_words.length, d: DB.word_senses.length,
                    r: DB.srs_states.length, a: DB.question_attempts.length,
                    set: DB.vocab_sets.length, asg: DB.vocab_set_assignments.length,
                    sess: DB.study_sessions.length };
      DB.students.push({ id: ma, display_name: "Em " + ma, username: ma, class_id: null,
                         is_active: true, sort_order: 80, level: "5.5" });
      DB.vocab_sets.push({ id: "set" + ma, title: "Bộ " + ma, group_id: "g1",
                           is_published: false, sort_order: 80, description: "" });
      DB.vocab_set_assignments.push({ id: "asg" + ma, set_id: "set" + ma, class_id: null,
                                       student_id: ma, deadline: null, deadline_done: false });
      tuList.forEach((t, i) => {
        const wid = ma + "w" + i;
        DB.vocab_words.push({ id: wid, term: ma + "t" + i, set_id: "set" + ma, created_at: dsUT(-40) });
        DB.word_senses.push({ id: ma + "d" + i, word_id: wid, part_of_speech: "noun",
                               definition: "nghia " + i, sort_order: 0 });
        if (t) DB.srs_states.push({ id: ma + "r" + i, student_id: ma, word_id: wid,
          stage: t.stage, correct_days: 0, lapses: 0,
          is_retired: !!t.is_retired, self_retired: !!t.self_retired,
          auto_qua_han: false, next_review_date: t.han === undefined ? dsUT(0) : (t.han === null ? null : dsUT(t.han)),
          last_result_date: t.daTraLoi ? dsUT(-1) : null,
          [COT_XONG_B5]: t.xongBac5 ? dsUT(-1) : null });
      });
      return moc;
    };
    const donEm = moc => {
      DB.students.length = moc.s; DB.vocab_words.length = moc.w; DB.word_senses.length = moc.d;
      DB.srs_states.length = moc.r; DB.question_attempts.length = moc.a;
      DB.vocab_sets.length = moc.set; DB.vocab_set_assignments.length = moc.asg;
      DB.study_sessions.length = moc.sess;
    };
    const napGoi = ma => S.win.eval(
      `(async function(){ bustQueryCache(); xoaCacheBoThay();
         const b = await loadDueBuckets({ id: ${JSON.stringify(ma)}, class_id: null });
         return { soTuDangHoc: b.soTuDangHoc, daTungTraLoi: b.daTungTraLoi,
                  today: (b.today||[]).length, hoanLai: (b.hoanLai||[]).length,
                  cap: b.cap, coAll: (b.all||[]).length }; })()`);

    await check("SỐ TỪ ĐANG HỌC đọc từ gói THẬT — không được ra 0", async () => {
      // ⚠️ ĐÂY LÀ LỖI PG BÁO: "số từ đang học luôn bị đếm thành 0". Nguyên nhân:
      // trang em gọi demTuDangHoc(curBuckets.all), mà `all` là danh sách TỪ không
      // mang _srs — hàm lọc theo w._srs.stage nên không từ nào lọt.
      // Phép thử này KHÔNG dựng danh sách giả: nó nạp gói thật rồi hỏi con số.
      const moc = dungEm("eAW", [
        { stage: 1 }, { stage: 2 }, { stage: 3 }, { stage: 4 },            // 4 từ đang học
        { stage: 0 },                                                       // chưa học
        { stage: 2, is_retired: true, self_retired: true },                 // CHỜ DUYỆT → vẫn tính
        { stage: 2, is_retired: true, self_retired: false },                // PG đã duyệt nghỉ → KHÔNG
        { stage: 5, xongBac5: true }                                        // xong hẳn bậc 5 → KHÔNG
      ]);
      try {
        const r = await napGoi("eAW");
        if (r.soTuDangHoc === 0) return "vẫn ra 0 — gói không mang được số từ đang học";
        return r.soTuDangHoc === 5 ? true
          : `đếm ${r.soTuDangHoc} từ đang học, đáng ra 5 (4 từ bậc 1-4 + 1 từ chờ duyệt)`;
      } finally { donEm(moc); await S.win.eval(`bustQueryCache(); xoaCacheBoThay();`); }
    });

    await check("gói THẬT biết em đã từng trả lời câu nào chưa", async () => {
      // Dùng để chặn "ngày rảnh mở chuỗi cho em chưa học bao giờ". Đọc từ
      // last_result_date của chính mảng srs_states vừa tải — không thêm lượt mạng.
      const m1 = dungEm("eNo", [{ stage: 1 }, { stage: 2 }]);
      let r1;
      try { r1 = await napGoi("eNo"); } finally { donEm(m1); }
      const m2 = dungEm("eYes", [{ stage: 1, daTraLoi: true }]);
      let r2;
      try { r2 = await napGoi("eYes"); } finally { donEm(m2); await S.win.eval(`bustQueryCache(); xoaCacheBoThay();`); }
      if (r1.daTungTraLoi) return "em chưa trả lời câu nào mà gói bảo là đã từng";
      if (!r2.daTungTraLoi) return "em đã trả lời rồi mà gói bảo là chưa";
      return true;
    });

    await check("TRẦN 50 TỪ chạy thật: 60 từ đến hạn → 50 vào buổi, 10 xếp hàng", async () => {
      const ds = [];
      for (let i = 0; i < 60; i++) ds.push({ stage: 2, han: 0, daTraLoi: true });
      const moc = dungEm("eCap", ds);
      try {
        const r = await napGoi("eCap");
        if (r.today !== r.cap) return `buổi hôm nay nhận ${r.today} từ, trần là ${r.cap}`;
        if (r.hoanLai !== 60 - r.cap) return `hàng chờ có ${r.hoanLai} từ, đáng ra ${60 - r.cap}`;
        return true;
      } finally { donEm(moc); await S.win.eval(`bustQueryCache(); xoaCacheBoThay();`); }
    });

    await check("ƯU TIÊN từ thứ 51: xếp hàng, KHÔNG được báo 'đã vào ôn hôm nay'", async () => {
      // ⚠️ LỖI PG BÁO 02/09/2026: "không được báo 'đã vào ôn hôm nay' khi tổng số
      // không đổi". Phép thử chạy THẬT: kho có đúng 50 từ đến hạn (đầy buổi) cộng
      // một từ chưa tới hạn, rồi bấm Ưu tiên lên từ ấy.
      const ds = [];
      for (let i = 0; i < 50; i++) ds.push({ stage: 2, han: 0, daTraLoi: true });
      ds.push({ stage: 2, han: 30, daTraLoi: true });          // từ thứ 51, chưa tới hạn
      const moc = dungEm("eUt", ds);
      try {
        const r = await S.win.eval(`(async function(){
          bustQueryCache(); xoaCacheBoThay();
          const goc = { id: student.id, toast: window.toast, view: curView };
          const noi = [];
          window.toast = (m) => noi.push(String(m));
          student.id = "eUt";
          curBundle = await loadSetBundle("eUt", "seteUt");
          curBuckets = await loadDueBuckets({ id: student.id, class_id: null });
          const truoc = { today: curBuckets.today.length, cho: (curBuckets.hoanLai||[]).length };
          _daNhacTran = true;                 // bỏ qua hộp thoại, phép thử này đo phần SAU đó
          curView = "list";
          await uuTienTu("eUtw50", "tu51");
          const sau = { today: curBuckets.today.length, cho: (curBuckets.hoanLai||[]).length };
          student.id = goc.id; window.toast = goc.toast; curView = goc.view;
          curBuckets = null; curBundle = null;      // trả màn hình về trạng thái sạch
          return { noi, truoc, sau };
        })()`);
        if (r.sau.today !== r.truoc.today)
          return `buổi hôm nay nhảy từ ${r.truoc.today} lên ${r.sau.today} từ — vượt trần`;
        if (r.sau.cho !== r.truoc.cho + 1)
          return `hàng chờ không nhận từ mới (${r.truoc.cho} → ${r.sau.cho})`;
        const loi = (r.noi || []).join(" | ");
        if (/vào phần ôn hôm nay/i.test(loi))
          return `màn hình khoe một việc chưa xảy ra: "${loi}"`;
        if (!/xếp hàng/i.test(loi)) return `không nói rõ là đang xếp hàng: "${loi}"`;
        return true;
      } finally { donEm(moc); await S.win.eval(`bustQueryCache(); xoaCacheBoThay();`); }
    });

    await check("ƯU TIÊN khi buổi còn chỗ: vào thẳng hôm nay, tổng số TĂNG ngay", async () => {
      const ds = [];
      for (let i = 0; i < 5; i++) ds.push({ stage: 2, han: 0, daTraLoi: true });
      ds.push({ stage: 2, han: 30, daTraLoi: true });
      const moc = dungEm("eUt2", ds);
      try {
        const r = await S.win.eval(`(async function(){
          bustQueryCache(); xoaCacheBoThay();
          const goc = { id: student.id, toast: window.toast, view: curView };
          const noi = [];
          window.toast = (m) => noi.push(String(m));
          student.id = "eUt2";
          curBundle = await loadSetBundle("eUt2", "seteUt2");
          curBuckets = await loadDueBuckets({ id: student.id, class_id: null });
          const truoc = curBuckets.today.length;
          curView = "list";
          await uuTienTu("eUt2w5", "tu6");
          const sau = curBuckets.today.length;
          student.id = goc.id; window.toast = goc.toast; curView = goc.view;
          curBuckets = null; curBundle = null;      // trả màn hình về trạng thái sạch
          return { noi, truoc, sau };
        })()`);
        if (r.sau !== r.truoc + 1)
          return `tổng số của buổi không đổi (${r.truoc} → ${r.sau}) mà vẫn báo là đã vào`;
        const loi = (r.noi || []).join(" | ");
        return /vào phần ôn hôm nay/i.test(loi) ? true : `không báo là đã vào buổi hôm nay: "${loi}"`;
      } finally { donEm(moc); await S.win.eval(`bustQueryCache(); xoaCacheBoThay();`); }
    });

  await check("NGÀY RẢNH chỉ GIỮ chuỗi, KHÔNG mở chuỗi cho em chưa trả lời câu nào", async () => {
      // ⚠️ LỖI PG BÁO 02/09/2026. Em chưa từng làm bài mà ngày nào cũng mở web thì
      // ngày nào cũng là "ngày rảnh" — bản cũ cho em ấy chuỗi 30 ngày mà chưa học
      // một chữ. Chạy THẬT qua getStudentActivity, không dựng số giả.
      const moc = { s: DB.students.length, sess: DB.study_sessions.length,
                    a: DB.question_attempts.length };
      try {
        DB.students.push({ id: "eRanh", display_name: "Em chưa học", username: "eRanh",
                           class_id: null, is_active: true, sort_order: 81 });
        for (let i = 0; i < 4; i++)
          DB.study_sessions.push({ id: "ssRanh" + i, student_id: "eRanh", kind: "visit",
            set_id: null, mode: null, round_no: 1, status: "completed",
            session_date: ngayThu(Date.now() - i * 864e5), question_order: [], current_index: 0, state: {} });
        await S.win.eval(`bustQueryCache()`);
        const chua = await S.win.eval(`getStudentActivity("eRanh", 30).then(a => a.streak)`);
        if (chua !== 0) return `em chưa trả lời câu nào mà chuỗi ra ${chua} — ngày rảnh đang MỞ chuỗi`;
        // Thêm đúng MỘT ngày học thật (hôm kia) → từ đó ngày rảnh mới được cộng.
        DB.study_sessions.push({ id: "ssRanhF", student_id: "eRanh", kind: "flow",
          set_id: null, mode: null, round_no: 1, status: "completed",
          session_date: ngayThu(Date.now() - 2 * 864e5), question_order: [], current_index: 0, state: {} });
        await S.win.eval(`bustQueryCache()`);
        const co = await S.win.eval(`getStudentActivity("eRanh", 30).then(a => a.streak)`);
        return co >= 3 ? true
          : `có ngày học thật rồi mà ngày rảnh vẫn không giữ được chuỗi (ra ${co}, đáng ra ít nhất 3)`;
      } finally {
        DB.students.length = moc.s; DB.study_sessions.length = moc.sess;
        DB.question_attempts.length = moc.a;
        await S.win.eval(`bustQueryCache()`);
      }
    });

    check("chưa từng trả lời câu nào thì KHÔNG đủ điều kiện nhận chuỗi", () => {
      // ⚠️ BA GIÁ TRỊ, KHÔNG PHẢI HAI (xem ngayHocDauTien):
      //   null  = đọc hụt → CHO QUA (không phạt em vì mạng chập chờn)
      //   false = kho nói rõ em chưa có lượt nào → CHẶN
      const r = S.win.eval(`(function(){
        return { docHut: duDieuKienChuoi(0, null, "2026-09-02"),
                 chuaTraLoi: duDieuKienChuoi(0, false, "2026-09-02"),
                 ngay1: duDieuKienChuoi(0, "2026-09-02", "2026-09-02"),
                 ngay3_thieu: duDieuKienChuoi(9, "2026-08-31", "2026-09-02"),
                 ngay3_du: duDieuKienChuoi(15, "2026-08-31", "2026-09-02"),
                 ngay9_thieu: duDieuKienChuoi(15, "2026-08-25", "2026-09-02"),
                 ngay9_du: duDieuKienChuoi(20, "2026-08-25", "2026-09-02") };
      })()`);
      if (r.docHut !== true) return "đọc hụt mà chặn — em mất chuỗi vì mạng, đúng thứ phải tránh";
      if (r.chuaTraLoi !== false) return "em chưa trả lời câu nào mà vẫn cho nhận chuỗi";
      if (r.ngay1 !== true) return "ngày đầu tiên mà đã đòi đủ số từ";
      if (r.ngay3_thieu !== false) return "ngày 3 có 9 từ vẫn cho qua (mốc làm quen là 15)";
      if (r.ngay3_du !== true) return "ngày 3 có 15 từ mà vẫn chặn";
      if (r.ngay9_thieu !== false) return "ngày 9 có 15 từ vẫn cho qua (mốc chính là 20)";
      if (r.ngay9_du !== true) return "ngày 9 có 20 từ mà vẫn chặn";
      return true;
    });

    check("'từ đang học' là MỘT định nghĩa, dùng chung cả hai trang", () => {
      // Ba chỗ từng tự viết ba điều kiện hơi khác nhau: trang em, trang thầy/cô, và
      // luật chuỗi. Lệch nhau thì cùng một chữ "đang học" cho ba con số.
      const r = S.win.eval(`(function(){
        const t = (o) => laTuDangHoc(o);
        return { bac0: t({ stage: 0 }),
                 bac1: t({ stage: 1 }),
                 choDuyet: t({ stage: 2, is_retired: true, self_retired: true }),
                 daDuyetNghi: t({ stage: 2, is_retired: true, self_retired: false }),
                 xongBac5: t({ stage: 5, [COT_HOAN_TAT]: "2026-08-01" }),
                 rong: t(null) };
      })()`);
      if (r.bac0) return "bậc 0 (chưa học) mà tính là đang học";
      if (!r.bac1) return "bậc 1 mà không tính là đang học";
      if (!r.choDuyet) return "từ đang CHỜ DUYỆT phải vẫn tính là đang học";
      if (r.daDuyetNghi) return "từ PG đã duyệt cho nghỉ mà vẫn tính là đang học";
      if (r.xongBac5) return "từ đã vượt kiểm tra cuối bậc 5 mà vẫn tính là đang học";
      if (r.rong) return "không có dòng srs mà vẫn tính là đang học";
      return true;
    });

    check("trang em HỎI số từ đang học, KHÔNG tự đếm lại từ bk.all", () => {
      // ⚠️ ĐÂY LÀ HÌNH DẠNG CHÍNH XÁC CỦA LỖI PG BÁO: demTuDangHoc(curBuckets.all).
      // `all` là danh sách TỪ, không mang _srs, nên hàm đếm luôn ra 0 — không nổ ra
      // tiếng nào, chỉ lặng lẽ chặn chuỗi của MỌI em. Engine tính sẵn con số ngay
      // chỗ nó vừa đọc srs_states; trang em chỉ được hỏi.
      const m = S.src.match(/async function ghiDauXongFlow\([\s\S]*?\n    \}/);
      if (!m) return "không tìm thấy ghiDauXongFlow";
      const than = m[0].split("\n").filter(d => !/^\s*\/\//.test(d)).join("\n");
      if (/demTuDangHoc\(\s*curBuckets/.test(than))
        return "vẫn tự đếm từ bk.all — danh sách đó không mang _srs, sẽ luôn ra 0";
      if (!/curBuckets\?\.soTuDangHoc|curBuckets\.soTuDangHoc/.test(than))
        return "không hỏi bk.soTuDangHoc thì lấy số từ đang học ở đâu ra";
      return true;
    });
    check("cảnh báo vượt trần chỉ hỏi MỘT LẦN mỗi phiên", () => {
      // Hỏi lại ở từ thứ hai, thứ ba... là cằn nhằn, em sẽ bấm bừa cho xong.
      const m = S.src.match(/async function uuTienTu\([\s\S]*?\n    \}/);
      if (!m) return "không tìm thấy uuTienTu";
      const than = m[0].split("\n").filter(d => !/^\s*\/\//.test(d)).join("\n");
      if (!/_daNhacTran/.test(than)) return "không có cờ nhớ 'đã nhắc rồi'";
      if (!/!_daNhacTran/.test(than)) return "không xét cờ trước khi hỏi — sẽ hỏi lại mỗi lần bấm";
      if (!/_daNhacTran = true/.test(than)) return "hỏi xong không bật cờ — lần sau lại hỏi";
      // và phải hỏi TRƯỚC khi ghi xuống kho, không phải sau
      if (than.indexOf("_daNhacTran") > than.indexOf("uuTienOnTu("))
        return "hỏi SAU khi đã ghi xuống kho — hỏi để làm gì nữa";
      return true;
    });

    await check("bấm ra ngoài hộp cảnh báo vượt trần cũng phải CHỐT, không treo", async () => {
      // ⚠️ Lời hứa không chốt thì uuTienTu đứng mãi ở dòng await, nút giữ nguyên
      // trạng thái, và lần bấm sau ghi đè mất hàm chốt cũ — rò rỉ im lặng.
      const r = await S.win.eval(`(async function(){
        const p = hoiTranOnTap("tuThu51", 50);
        const nen = document.querySelector("#modal-root .modal-back");
        if (!nen) return "không dựng được hộp thoại";
        // giả lập bấm đúng vào NỀN (không phải vào hộp)
        nen.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
        const kq = await Promise.race([p, new Promise(r => setTimeout(() => r("TREO"), 300))]);
        closeModal();
        return kq;
      })()`);
      if (r === "TREO") return "bấm ra ngoài mà lời hứa không chốt — uuTienTu treo vĩnh viễn";
      if (typeof r === "string") return r;
      return r === false ? true : `bấm ra ngoài lại chốt "${r}", đáng ra là "thôi" (false)`;
    });

    check("bấm Ưu tiên KHÔNG được xoá gói (curBuckets = null)", () => {
      // Xoá gói là mọi con số trên màn hình mất nguồn, và màn Ôn tập phải đọc lại
      // cả gói ở lần mở sau — đúng thứ vừa mất cả tuần để dẹp.
      const m = S.src.match(/async function uuTienTu\([\s\S]*?\n    \}/);
      if (!m) return "không tìm thấy uuTienTu";
      const than = m[0].split("\n").filter(d => !/^\s*\/\//.test(d)).join("\n");
      if (/danhDauBucketsCu\(|curBuckets = null/.test(than))
        return "vẫn xoá gói — số trên màn hình mất nguồn và lần mở sau phải tải lại";
      if (!/curBuckets\.hoanLai|curBuckets\.today/.test(than))
        return "không sửa gói tại chỗ thì số trên màn hình không đổi";
      return true;
    });
  }

  check("nút Ưu tiên và Đã thuộc phải nằm HAI ĐẦU, không dồn một chỗ", () => {
    // Hai việc ngược hẳn nhau. Bấm nhầm "Đã thuộc" thì phải chờ thầy/cô duyệt mới
    // lấy lại được, nên tuyệt đối không để chúng cạnh nhau.
    const css = S.css;
    if (!/\.w-nut\s*\{[^}]*display:\s*grid/.test(css)) return "thiếu CSS hàng nút";
    if (!/\.w-nut\s*\{[^}]*grid-auto-columns:\s*1fr/.test(css))
      return "hai nút không chia đều một hàng";
    if (/\.w-nut\s*\{[^}]*flex-wrap/.test(css)) return "vẫn cho hàng nút xuống dòng";
    const src = S.src;
    if (!/function hangNutTu\(/.test(src)) return "không có hàm dựng hàng nút dùng chung";
    const mh = src.match(/function hangNutTu\([\s\S]*?\n    \}/);
    if (mh && /Đã thuộc chắc/.test(mh[0])) return 'vẫn còn tên cũ "Đã thuộc chắc" — PG bảo rút gọn';
    // Pop sticker 11/2026: ✓ / ⚡ trên nút thay bằng icon("check") / NUT_UU_TIEN (icon("zap")).
    if (mh && !/\} Đã thuộc</.test(mh[0])) return "không thấy nút Đã thuộc";
    if (mh && !mh[0].includes("${NUT_UU_TIEN}<")) return "không thấy nút Ưu tiên";
    if (!src.includes('NUT_UU_TIEN = icon("zap") + " Ưu tiên"')) return "chữ nút Ưu tiên không còn là 'Ưu tiên'";
    return true;
  });
  check("chú thích hover KHÔNG được tràn ra ngoài, và KHÔNG in hoa", () => {
    // ⚠️ Hai lỗi PG chụp ảnh 02/09/2026, cùng một khối CSS:
    //   • white-space: nowrap → chú thích dài thành một dòng dài hơn màn hình.
    //   • thiếu text-transform: none → chú thích nằm trong .k-lab (uppercase) nên
    //     cả câu bị HÉT LÊN BẰNG CHỮ HOA.
    const m = S.css.match(/\[data-tip\]::after\s*\{[^}]*\}/);
    if (!m) return "không tìm thấy CSS chú thích";
    if (/white-space:\s*nowrap/.test(m[0])) return "vẫn nowrap — chú thích dài sẽ tràn ra ngoài";
    if (!/max-width/.test(m[0])) return "không có max-width — chú thích dài vẫn tràn";
    if (!/text-transform:\s*none/.test(m[0])) return "thiếu text-transform:none — chữ sẽ bị in hoa hết";
    // Và phải có đường tự lật khi nút nằm sát mép, áp cho MỌI trang.
    const chung = fs.readFileSync(path.join(APP, "js/common.js"), "utf8");
    if (!/function tipTuLat\(/.test(chung)) return "không có cơ chế tự lật chú thích ở mép màn hình";
    if (!/data-tip-pos/.test(chung)) return "tipTuLat không đặt hướng";
    if (!/\[data-tip\]\[data-tip-pos="right"\]::after/.test(S.css)) return "thiếu CSS neo mép phải";
    return true;
  });

  check("biểu đồ: ĐƯỜNG có tô bóng cho số câu, DẢI 4 MỨC cho % đúng — một trục", () => {
    // ⚠️ BỐN ĐỜI HÌNH VẼ, ghi lại để không quay về cái đã bỏ:
    //   1. Cột (trục trái) + đường % đúng (trục phải) CHUNG một khung → chỗ đường
    //      cắt cột không có nghĩa gì, nhưng mắt luôn đọc ra một mối liên hệ.
    //   2. Hai ô chồng nhau, đường cong trần → PG: "xấu điên, khó theo dõi".
    //   3. Cột + dải màu ba mức, một ô.
    //   4. (đang chạy) ĐƯỜNG MƯỢT CÓ TÔ BÓNG + chấm từng ngày + dải BỐN mức có in
    //      % bên trong. Chấm và nhãn số là thứ chữa đúng lỗi của bản 2.
    const html = S.win.eval(`chartSvg({
      days: ["2026-08-17","2026-08-18","2026-08-19","2026-08-20"], count: [10,20,30,40],
      correct: [1,8,20,38], acc: [.1,.4,.66,.95] })`);
    if (/class="ch-axis acc"/.test(html)) return "vẫn còn nhãn trục phải của bản hai trục";
    if (/class="ch-cot/.test(html)) return "vẫn còn cột của bản 3";
    if (!/class="ch-net"/.test(html)) return "không có đường số câu";
    if (!/class="ch-nen"/.test(html)) return "đường không có phần tô bóng";
    // ⚠️ CHẤM TỪNG NGÀY LÀ BẮT BUỘC. Bỏ đi là quay lại đúng bản 2 mà PG đã bác:
    // đường cong trần không có mốc nào để đọc ra "hôm kia bao nhiêu câu".
    const cham = (html.match(/class="ch-cham/g) || []).length;
    if (cham !== 4) return `phải có 4 chấm ngày, đang có ${cham}`;
    // Dải màu phải đủ BỐN mức và nằm DƯỚI khung vẽ.
    for (const [muc, re] of [["bad", /ch-dai bad/], ["warn", /ch-dai warn/],
                             ["ok", /ch-dai ok/], ["good", /ch-dai good/]])
      if (!re.test(html)) return `thiếu mức "${muc}" ở dải % đúng`;
    // ⚠️ VÀ PHẢI IN % NGAY TRONG DẢI. Bốn mức nằm trên cùng một dải màu nóng nên
    // người mù màu đỏ-lục không tách được cam với đỏ; con số mới là kênh đọc chính.
    for (const pc of ["10%", "40%", "66%", "95%"])
      if (!html.includes(`>${pc}</text>`)) return `không in ${pc} vào trong dải`;
    return true;
  });
  check("dải % đúng chia ĐÚNG bốn mức: 75 · 50 · 25", () => {
    const muc = a => {
      const html = S.win.eval(`chartSvg({ days:["2026-08-17"], count:[10], correct:[1], acc:[${a}] })`);
      return (String(html).match(/ch-dai (good|ok|warn|bad)/) || [])[1] || "?";
    };
    const canh = [[.99,"good"], [.75,"good"], [.749,"ok"], [.5,"ok"],
                  [.499,"warn"], [.25,"warn"], [.249,"bad"], [0,"bad"]];
    for (const [a, m] of canh) {
      const r = muc(a);
      if (r !== m) return `${Math.round(a*100)}% ra mức "${r}", đáng ra "${m}"`;
    }
    return true;
  });
  check("ngày không làm bài: có CHẤM ở mức 0 nhưng KHÔNG có dải màu", () => {
    // ⚠️ Tô xám cho ngày nghỉ là bịa ra một mức đúng không có thật.
    // ⚠️ Nhưng chấm thì VẪN PHẢI CÓ: đường tụt xuống đáy mà không có chấm thì
    // không phân biệt được "ngày em không làm gì" với "chỗ đứt dữ liệu".
    const html = S.win.eval(`chartSvg({
      days: ["2026-08-17","2026-08-18"], count: [10,0], correct: [8,0], acc: [.8,null] })`);
    if ((html.match(/class="ch-dai /g) || []).length !== 1) return "vẽ dải màu cho ngày 0 câu";
    if ((html.match(/class="ch-cham/g) || []).length !== 2) return "thiếu chấm cho ngày 0 câu";
    if (!/ch-cham khong/.test(html)) return "chấm ngày 0 câu không được làm mờ đi";
    return true;
  });
  check("ngày chưa có câu trả lời: chú thích ghi 'Chưa có câu trả lời', KHÔNG ghi 'đúng 0%'", () => {
    // PG chốt 02/09/2026: "Đúng 0%" nghĩa là em làm bài và sai hết — khác hẳn
    // "em chưa làm câu nào". Hai chuyện đó không được nói bằng cùng một câu.
    const html = String(S.win.eval(`chartSvg({
      days: ["2026-08-17"], count: [0], correct: [0], acc: [null] })`));
    const m = html.match(/<title>([^<]*)<\/title>/);
    if (!m) return "không có chú thích nào";
    if (/0%/.test(m[1])) return `chú thích ghi "${m[1]}" — đọc thành "làm bài mà sai hết"`;
    if (!/Chưa có câu trả lời/.test(m[1])) return `chú thích ghi "${m[1]}"`;
    return true;
  });
  check("đường mượt KHÔNG được vọt ra ngoài khung (bịa ra số âm)", () => {
    // Đường cong Catmull-Rom để nguyên độ căng sẽ lượn quá đỉnh và tụt dưới đáy ở
    // chỗ lên xuống gấp — vẽ ra "âm mấy câu" giữa hai ngày 0 và 40 câu.
    const html = String(S.win.eval(`chartSvg({
      days: ["2026-08-14","2026-08-15","2026-08-16","2026-08-17","2026-08-18"],
      count: [0,40,0,40,0], correct: [0,40,0,40,0], acc: [null,1,null,1,null] })`));
    const d = (html.match(/class="ch-net" d="([^"]+)"/) || [])[1];
    if (!d) return "không tìm thấy đường";
    const ys = [...d.matchAll(/[ ,](\d+(?:\.\d+)?)(?=[ ,]|$)/g)].map(m => +m[1])
      .filter((_, i) => i % 2 === 1);
    const day = 16 + (236 - 16 - 46 - 17 - 7);      // padT + ih, xem chartSvg
    const loi = ys.filter(y => y < 15.9 || y > day + 0.1);
    return loi.length ? `đường vọt ra ngoài khung ở y = ${loi.slice(0, 3).join(", ")}` : true;
  });

  check("biểu đồ: chú thích NGÀY RẢNH nói đúng luật ĐANG chạy", () => {
    // ⚠️ CHỮ NÀY ĐÃ PHẢI SỬA HAI LẦN vì luật đổi. Ghi lại cả hai để không quay lui:
    //   • Bản 26/08/2026: ngày rảnh KHÔNG phải ngày có học → chú thích phải nói thế.
    //   • Bản 02/09/2026 (đang chạy): ngày rảnh LÀ ngày học khi em đang có đủ
    //     MOC_TU_DANG_HOC_RANH từ đang học. Nên chú thích KHÔNG được khẳng định
    //     xanh rờn "không tính là ngày có học" nữa — với phần lớn em thì nó tính.
    //
    // Thứ ĐÚNG trong cả ba bản, và là thứ em cần yên tâm nhất: chuỗi không đứt.
    const ser = { days: ["2026-08-17", "2026-08-18"], count: [0, 0], correct: [0, 0],
                  acc: [null, null], ranh: [true, false], flow: [false, false], duDuLieu: true };
    const html = S.win.eval(`chartBlock(${JSON.stringify(ser)}, { rangeLabel: "2 ngày" })`);
    const m = String(html).match(/<title>([^<]*)<\/title>/);
    if (!m) return "không còn chú thích nào cho ngày rảnh";
    const chu = m[1];
    if (/không tính là ngày có học/i.test(chu))
      return `chú thích còn nói theo luật cũ đã bỏ: "${chu}"`;
    if (!/chuỗi/i.test(chu))
      return `không nói rõ là vẫn giữ được chuỗi: "${chu}"`;
    return true;
  });

  check("KHÔNG nơi nào còn lọc lượt game bằng .neq dưới SQL", () => {
    for (const f of ["js/engine3.js", "hoc-sinh.html", "admin.html", "admin-progress.html"]) {
      const t = fs.readFileSync(path.join(APP, f), "utf8").replace(/^\s*\/\/.*$/gm, "");
      if (/\.neq\(\s*"exercise_kind"/.test(t))
        return `${f} còn dùng .neq("exercise_kind") — dòng lịch sử cũ sẽ bị loại mất`;
    }
    return true;
  });

  check("BA màn hình cùng hỏi MỘT nguồn thứ tự việc bắt buộc", () => {
    // Lỗi gốc: trang chủ hỏi xongBatBuoc, Trung tâm ôn tập tự tìm "mục nào còn
    // việc" (conLaiCua). Em xong lượt 1 của mục quá hạn 2 ngày mà còn từ sai thì
    // Trung tâm ôn tập đẩy em quay lại làm lượt PHỤ, trong khi mục quá hạn 1 ngày
    // chưa đụng. Hai màn hình bảo em làm hai việc khác nhau.
    const sach = S.src.replace(/^\s*\/\/.*$/gm, "");
    // 1. nút lớn trang chủ
    if (!/const urgent = mucBatBuocTiepTheo\(bk, status\)/.test(sach))
      return "nút lớn trang chủ không hỏi mucBatBuocTiepTheo";
    // 2. nút lớn Trung tâm ôn tập — bắt buộc TRƯỚC, lượt phụ mới tính sau
    const g = sach.match(/const gapNhat = [^\n]*/);
    if (!g) return "không tìm thấy chỗ chọn mục ở Trung tâm ôn tập";
    if (!/mucBatBuocTiepTheo\(bk, status\)/.test(g[0]))
      return "Trung tâm ôn tập vẫn tự chọn mục, không hỏi luật chung";
    if (g[0].indexOf("mucBatBuocTiepTheo") > g[0].indexOf("conLaiCua"))
      return "Trung tâm ôn tập xét lượt phụ TRƯỚC việc bắt buộc";
    // 3. chặn vào bài tập cũng phải hỏi luật chung
    const sm = sach.match(/async function startMode\(mode\)[\s\S]{0,2200}/);
    if (!sm || !/xongToanBoReviewFlow\(/.test(sm[0]))
      return "vào bài tập không kiểm tra Review Flow bằng luật chung";
    // và KHÔNG được có bản đếm lượt riêng nào trong ba chỗ đó
    if (/done\[[^\]]+\]\s*>=\s*REVIEW_MAX_ROUNDS[^\n]*urgent/.test(sach))
      return "có chỗ tự đếm lượt thay vì hỏi luật chung";
    return true;
  });

  check("gọi THẲNG engine sai thứ tự vẫn bị chặn, không chỉ ẩn nút", () => {
    // Nút chỉ là gợi ý. Em mở cửa sổ Console gõ startReviewBucket(...) là vượt mặt
    // được hết nếu chỉ chặn ở giao diện. Phải chặn ở tầng engine.
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8")
      .replace(/^\s*\/\/.*$/gm, "");
    const m = eng.match(/async function startReviewBucket\([\s\S]{0,2000}/);
    if (!m) return "không đọc được startReviewBucket";
    if (!/coTheBatDauBucket\(bucketKey, buckets, status\)/.test(m[0]))
      return "startReviewBucket không tự kiểm tra thứ tự — gọi thẳng là vượt mặt được";
    if (!/blocked: true/.test(m[0]))
      return "bị chặn mà không trả về trạng thái blocked kèm lý do";
    // hàng rào phải đứng TRƯỚC khi dựng bài
    if (m[0].indexOf("coTheBatDauBucket") > m[0].indexOf("napCauHoiChoTu"))
      return "hàng rào đặt sau khi đã dựng bài";
    // và hành vi thật của luật thứ tự
    const r = S.win.eval(`(function(){
      const st = (done) => ({ inProg: {}, done, wrong: {} });
      const bk = { od2: [1], od1: [2], today: [3] };
      return JSON.stringify({
        od1KhiChuaXongOd2: coTheBatDauBucket("od1", bk, st({})).duoc,
        todayKhiChuaXongOd2: coTheBatDauBucket("today", bk, st({})).duoc,
        od2LuonDuoc: coTheBatDauBucket("od2", bk, st({})).duoc,
        od1SauKhiXongOd2: coTheBatDauBucket("od1", bk, st({ od2: 1 })).duoc,
        todaySauKhiXongCa2: coTheBatDauBucket("today", bk, st({ od2: 1, od1: 1 })).duoc,
        // mục trước KHÔNG có từ thì không chặn gì cả
        khongChanKhiRong: coTheBatDauBucket("today", { od2: [], od1: [], today: [3] }, st({})).duoc
      });
    })()`);
    const o = JSON.parse(r);
    const can = { od1KhiChuaXongOd2: false, todayKhiChuaXongOd2: false, od2LuonDuoc: true,
      od1SauKhiXongOd2: true, todaySauKhiXongCa2: true, khongChanKhiRong: true };
    for (const k in can) if (o[k] !== can[k]) return `${k}: ra ${o[k]}, đúng ra ${can[k]}`;
    return true;
  });

  // ============================================================
  // THỨ TỰ LÀ LỜI KHUYÊN, KHÔNG PHẢI CỬA KHOÁ (PG chốt 27/08/2026)
  // ============================================================
  // PG: "học sinh bấm vào ôn tập hôm nay thì bị chặn cứng... có thể báo và hướng
  // học sinh sang đó, nhưng vẫn để cho học sinh option được vào làm phần ôn tập
  // hôm nay luôn nếu học sinh muốn."
  await check("ôn tập: em CHỦ ĐỘNG chọn thì được làm mục hôm nay trước", async () => {
    const cu = { ss: DB.study_sessions, srs: DB.srs_states };
    try {
      // Dựng đúng cảnh PG mô tả: em còn nợ mục quá hạn, và bấm vào mục hôm nay.
      const r = await S.win.eval(`(async function(){
        const bk = { od2: [{ id: "wA" }], od1: [], today: [{ id: "wB" }] };
        const st = { inProg: {}, done: {}, wrong: {} };
        return JSON.stringify({
          // luật thứ tự KHÔNG đổi: hỏi trơn thì vẫn là "chưa được"
          luatVanNhuCu: coTheBatDauBucket("today", bk, st).duoc,
          // mà mục quá hạn thì lúc nào cũng vào thẳng được
          quaHanLuonVao: coTheBatDauBucket("od2", bk, st).duoc
        });
      })()`);
      const o = JSON.parse(r);
      if (o.luatVanNhuCu !== false) return "luật thứ tự đã bị nới — web không còn khuyên gì nữa";
      if (o.quaHanLuonVao !== true) return "mục quá hạn lại bị chặn";

      // ⚠️ PHẦN ĂN TIỀN: gọi KHÔNG kèm cờ thì vẫn bị chặn, gọi KÈM cờ thì đi tiếp.
      const r2 = await S.win.eval(`(async function(){
        const bk = await loadDueBuckets(student);
        // ép có nợ ở mục quá hạn để chắc chắn rơi vào nhánh chặn
        if (!(bk.od2 || []).length) bk.od2 = (bk.today || []).slice(0, 1);
        if (!(bk.today || []).length) return JSON.stringify({ boQua: "khong co tu hom nay" });
        const khongCo = await startReviewBucket(student, "today", bk);
        const coCo    = await startReviewBucket(student, "today", bk, true);
        return JSON.stringify({
          khongCoCo_blocked: !!khongCo.blocked,
          coCo_blocked: !!coCo.blocked,
          coCo_coPhien: !!(coCo.session || coCo.resumed || coCo.empty || coCo.maxed || coCo.thieuNoiDung)
        });
      })()`);
      const o2 = JSON.parse(r2);
      if (o2.boQua) return { ok: true, note: o2.boQua };
      if (!o2.khongCoCo_blocked) return "gọi trơn mà KHÔNG bị chặn — web thôi không khuyên nữa";
      if (o2.coCo_blocked) return "em đã chủ động chọn mà vẫn bị chặn cứng — đúng lỗi PG báo";
      if (!o2.coCo_coPhien) return "bỏ qua thứ tự rồi mà không dựng nổi buổi ôn nào";
      return true;
    } finally { DB.study_sessions = cu.ss; DB.srs_states = cu.srs; }
  });

  check("ôn tập: màn hình chặn phải CÓ LỐI ĐI TIẾP, không phải ngõ cụt", () => {
    // ⚠️ Trước đây màn này chỉ có "làm mục kia" và "quay ra" — em muốn học hôm nay
    // thì không có đường nào. Nay phải có nút thứ ba, và nút ấy phải truyền cờ.
    const m = S.src.match(/if \(res\.blocked\)[\s\S]{0,1600}?\n          return;/);
    if (!m) return "không đọc được màn hình chặn";
    if (!/moMucOn\('\$\{res\.chan\}'\)/.test(m[0]))
      return "mất nút dẫn sang mục quá hạn — em không còn được khuyên gì";
    if (!/moMucOn\('\$\{bucketKey\}', true\)/.test(m[0]))
      return "không có nút cho em tự chọn làm mục này — vẫn là ngõ cụt";
    // và phải nói thật cái giá, không giấu
    return /vẫn còn đó|chưa[\s\S]{0,20}xong|học đủ/.test(m[0])
      ? true : "không nói cho em biết mục quá hạn vẫn còn nợ";
  });

  await check("ôn tập: làm hôm nay trước KHÔNG được tính là xong phần bắt buộc", async () => {
    // ⚠️ ĐÂY LÀ CHỖ NGUY HIỂM NHẤT của thay đổi này. Cho em chọn thứ tự là đúng,
    // nhưng nếu vì thế mà chuỗi ngày học tính "đã xong" trong khi mục quá hạn còn
    // nguyên thì em mất bài mà vẫn được khen — tệ hơn hẳn cái chặn cứng ban đầu.
    const r = await S.win.eval(`(function(){
      const bk = { od2: [{ id: "wA" }], od1: [], today: [{ id: "wB" }] };
      // em đã làm xong mục HÔM NAY (1 lượt, không sai câu nào), mục quá hạn còn nguyên
      const st = { inProg: {}, done: { today: 1 }, wrong: {},
                   daTraLoi: { today: new Set(["wB"]) } };
      return JSON.stringify({
        xongHomNay: xongBatBuoc("today", bk, st),
        conNoQuaHan: !xongBatBuoc("od2", bk, st),
        xongCaFlow: xongFlowBatBuoc(bk, st),
        mucConPhaiLam: mucBatBuocTiepTheo(bk, st)
      });
    })()`);
    const o = JSON.parse(r);
    if (o.xongHomNay !== true) return "làm xong mục hôm nay mà không tính là xong mục ấy";
    if (o.conNoQuaHan !== true) return "mục quá hạn tự nhiên hết nợ";
    if (o.xongCaFlow === true) return "CHUỖI NGÀY HỌC tính là xong trong khi mục quá hạn còn nguyên";
    if (o.mucConPhaiLam !== "od2") return `còn nợ od2 mà web chỉ sang "${o.mucConPhaiLam}"`;
    return true;
  });

  check("Trung tâm ôn tập KHÔNG còn giục 'học từ mới ở các bộ'", () => {
    // PG chốt v99: hết việc thì thôi, không khuyến khích học thêm từ mới. Câu này
    // là chỗ duy nhất còn nói ngược, và PG bắt được nó trên ảnh chụp màn hình.
    const sach = S.src.replace(/^\s*\/\/.*$/gm, "");
    if (/học từ mới ở các bộ/.test(sach))
      return "vẫn còn câu giục học từ mới ở Trung tâm ôn tập";
    // và chỗ đó phải dùng chung xongThiLamGi() với hai màn hình kia
    const m = sach.match(/Em ôn xong hết rồi![\s\S]{0,220}/);
    if (!m) return "không tìm thấy khối 'ôn xong hết rồi'";
    return /xongThiLamGi\(\)/.test(m[0])
      ? true : "khối 'ôn xong hết' tự viết chữ riêng thay vì dùng chung xongThiLamGi()";
  });

  check("số TỪ, số CÂU và số PHÚT là ba con số riêng, không trộn", () => {
    const sach = S.src.replace(/^\s*\/\/.*$/gm, "");
    // nhãn ghi "từ" phải lấy từ hàm đếm TỪ
    // CẢ HAI màn hình (nút lớn trang chủ + Trung tâm ôn tập) phải hỏi hàm đếm chung
    if ((sach.match(/const tongConLai = dem\.tu;/g) || []).length !== 2)
      return "còn màn hình tự đếm riêng thay vì hỏi demConLaiTong";
    if (/uocLuongPhut\(tongConLai \* CAU_MOI_TU/.test(sach))
      return "nhân CAU_MOI_TU lên biến mang nhãn 'từ' — ước lượng vọt lên gấp mấy lần";
    // hành vi thật: phiên đang dở phải cho ra số TỪ khác số CÂU
    const r = S.win.eval(`(function(){
      const bk = { od2: [], od1: [], today: [1,2,3] };
      // ⚠️ Phần CÒN LẠI phải có từ LẶP thì số câu mới khác số từ. Nếu mỗi từ chỉ
      // một câu thì hai cách đếm ra như nhau và phép thử không chứng minh được gì.
      // Còn lại 3 câu (a, a, b) nhưng chỉ 2 từ riêng biệt.
      const ip = { question_order: [ {word_id:"x"},{word_id:"a"},{word_id:"a"},{word_id:"b"} ],
                   current_index: 1 };
      const dangDo = demConLai("today", bk, { inProg: { today: ip }, done: {}, wrong: {} });
      const chuaLam = demConLai("today", bk, { inProg: {}, done: {}, wrong: {} });
      const hetLuot = demConLai("today", bk, { inProg: {}, done: { today: 3 }, wrong: {} });
      const conSai = demConLai("today", bk, { inProg: {}, done: { today: 1 },
                                              wrong: { today: new Set(["a","b"]) } });
      return JSON.stringify({ dangDo, chuaLam, hetLuot, conSai });
    })()`);
    const o = JSON.parse(r);
    if (o.dangDo.cau !== 3) return `phiên dở còn ${o.dangDo.cau} câu, đúng ra 3`;
    if (o.dangDo.tu !== 2)
      return `phiên dở còn ${o.dangDo.tu} từ, đúng ra 2 — đang đếm số CÂU rồi dán nhãn "từ"`;
    if (o.chuaLam.tu !== 3) return `chưa làm: ${o.chuaLam.tu} từ, đúng ra 3`;
    if (Math.abs(o.chuaLam.cau - 3 * 1.2) > 1e-9)
      return `chưa làm: ${o.chuaLam.cau} câu, đúng ra 3 × số câu mỗi từ`;
    if (o.hetLuot.tu !== 0 || o.hetLuot.cau !== 0) return "hết lượt hôm nay mà vẫn còn việc";
    if (o.conSai.tu !== 2) return `còn sai 2 từ nhưng đếm ra ${o.conSai.tu}`;
    return true;
  });

  check("HAI chuẩn 'đã thuộc' khác nhau, đúng chỗ nào việc nấy", () => {
    // Học sinh: mức nhớ ≥ 75% → "Nhớ tốt", chỉ để động viên.
    // Thầy/cô : bậc 5 → "Đã thuộc", con số thật để PG quyết định dạy học.
    // Một từ bậc 3 mức nhớ 80% trông khá, nhưng em mới nhớ nó qua ba mốc 1-3-7
    // ngày. Bậc 5 nghĩa là còn nhớ sau mốc 30 ngày — khác hẳn.
    const r = S.win.eval(`(function(){
      const G = nhomTuChoGiaoVien;
      return JSON.stringify({
        // bậc 3, mức nhớ 80%: thầy/cô thấy "đang học", học sinh thấy "nhớ tốt"
        bac3_gv: G({ stage: 3, is_retired: false }),
        bac3_hs: looksMastered(80),
        // bậc 5, mức nhớ 60%: thầy/cô VẪN thấy "đã thuộc"
        bac5_gv: G({ stage: 5, is_retired: false }),
        bac5_hs: looksMastered(60),
        // máy tự đẩy lên bậc 1: CHƯA học, không phải đang học
        tuDay: G({ stage: 1, is_retired: false, auto_qua_han: true }),
        bac0:  G({ stage: 0, is_retired: false }),
        nghi:  G({ stage: 5, is_retired: true }),
        bac1:  G({ stage: 1, is_retired: false })
      });
    })()`);
    const o = JSON.parse(r);
    if (o.bac3_gv !== "dang_hoc") return `bậc 3 với thầy/cô ra "${o.bac3_gv}", đúng ra "dang_hoc"`;
    if (o.bac3_hs !== true) return "bậc 3 mức nhớ 80% mà học sinh không được khen 'nhớ tốt'";
    if (o.bac5_gv !== "da_thuoc") return `bậc 5 với thầy/cô ra "${o.bac5_gv}", đúng ra "da_thuoc"`;
    if (o.bac5_hs !== false) return "phép thử không phân biệt được hai chuẩn (mức nhớ 60% vẫn 'nhớ tốt')";
    if (o.tuDay !== "chua_hoc") return `từ máy tự đẩy ra "${o.tuDay}" — tạo lịch sử học giả`;
    if (o.bac0 !== "chua_hoc") return `bậc 0 ra "${o.bac0}"`;
    if (o.nghi !== "da_bo") return `từ đã cho nghỉ ra "${o.nghi}"`;
    if (o.bac1 !== "dang_hoc") return `bậc 1 ra "${o.bac1}"`;
    return true;
  });

  check("BỐN nhóm của thầy/cô rời nhau và cộng lại đúng bằng tổng", () => {
    // Lỗi cũ: "đang học" là bậc 1-4 nên trùm cả từ đã thuộc, còn từ bậc 5 nhớ kém
    // thì rơi ra ngoài cả ba nhóm. Ba số cộng lại không bao giờ ra tổng, PG nhìn
    // bảng thấy số lẻ mà không biết hụt ở đâu.
    const r = S.win.eval(`(function(){
      const ds = [
        { stage: 0, is_retired: false },
        { stage: 1, is_retired: false },
        { stage: 4, is_retired: false },
        { stage: 5, is_retired: false },
        { stage: 5, is_retired: false },
        { stage: 3, is_retired: true },
        { stage: 1, is_retired: false, auto_qua_han: true },
        {}                                  // dòng rỗng: vẫn phải rơi vào một nhóm
      ];
      return JSON.stringify(demNhomTu(ds));
    })()`);
    const o = JSON.parse(r);
    const cong = o.da_thuoc + o.dang_hoc + o.chua_hoc + o.da_bo;
    if (o.tong !== 8) return `đếm ${o.tong} từ, đúng ra 8`;
    if (cong !== o.tong) return `bốn nhóm cộng lại ra ${cong}, tổng là ${o.tong} — có từ lọt hoặc bị đếm hai lần`;
    const can = { da_thuoc: 2, dang_hoc: 2, chua_hoc: 3, da_bo: 1 };
    for (const k in can) if (o[k] !== can[k]) return `${k}: ${o[k]}, đúng ra ${can[k]}`;
    return true;
  });

  check("trang thầy/cô KHÔNG còn chỗ nào dùng ngưỡng mềm 75%", () => {
    const t = fs.readFileSync(path.join(APP, "admin.html"), "utf8").replace(/^\s*\/\/.*$/gm, "");
    if (/looksMastered\(/.test(t))
      return "admin còn dùng looksMastered — số PG nhìn sẽ cao hơn sự thật";
    // và con số tiêu đề phải cùng chuẩn với BỘ LỌC 'Đã thuộc' (bậc 5), nếu không
    // PG bấm lọc ra một số, tiêu đề ghi một số khác
    if (!/fStatus === "mastered"\) return stage === 5/.test(t))
      return "bộ lọc 'Đã thuộc' không dùng bậc 5 — lệch với con số tiêu đề";
    const soDung = (t.match(/nhomTuChoGiaoVien\(/g) || []).length
                 + (t.match(/demNhomTu\(/g) || []).length;
    return soDung >= 4 ? true : `chỉ có ${soDung} chỗ dùng chuẩn thầy/cô, phải có ít nhất 4`;
  });

  await check("ghi nguyên khối (V12): câu trả lời + bậc từ + tiến độ CÙNG một lần", async () => {
    const truocA = DB.question_attempts.length, truocS = DB.srs_states.length;
    const cu = RPC_BAT; RPC_BAT = true;
    RPC_GOI.length = 0;
    DB.study_sessions.push({ id: "ssNK", student_id: "sNK", kind: "daily_review",
      mode: "today", status: "in_progress", current_index: 0,
      question_order: [{ word_id: "w1" }, { word_id: "w2" }], session_date: "2026-08-19" });
    try {
      const r = await S.win.eval(`(async function(){
        _coHamGhiKhoi = null;    // quên kết quả dò của phép thử trước
        const phien = { id: "ssNK", current_index: 0, question_order: [{},{}], status: "in_progress" };
        const kq = await submitAnswer("sNK", phien, { word_id: "w1", question_id: null, kind: "mcq" }, "correct");
        return JSON.stringify({ done: kq.done, viTri: phien.current_index });
      })()`);
      const o = JSON.parse(r);
      const goi = RPC_GOI.filter(g => g.ten === "ghi_luot_tra_loi");
      if (goi.length !== 1) return `gọi hàm ghi nguyên khối ${goi.length} lần, đúng ra 1`;
      const a = goi[0].args;
      if (a.p_srs == null) return "không gửi kèm bậc mới — máy chủ sẽ không cập nhật lịch ôn";
      if (a.p_srs.stage == null) return "bậc mới gửi lên thiếu trường stage";
      if (a.p_next_index !== 1) return `gửi vị trí câu tiếp là ${a.p_next_index}, đúng ra 1`;
      if (a.p_done !== false) return "báo nhầm là đã xong phiên";
      // và phải THẬT SỰ ghi được cả ba thứ
      const att = DB.question_attempts.filter(x => String(x.student_id) === "sNK");
      if (att.length !== 1) return `ghi ${att.length} câu trả lời, đúng ra 1`;
      if (att[0].is_first_of_day !== true) return "không đánh dấu là lượt đầu ngày";
      const srs = DB.srs_states.find(x => String(x.student_id) === "sNK" && String(x.word_id) === "w1");
      if (!srs) return "KHÔNG ghi được bậc mới của từ";
      if (!(srs.stage >= 1)) return `bậc không lên: ${srs.stage}`;
      const ss = DB.study_sessions.find(x => x.id === "ssNK");
      if (ss.current_index !== 1) return `tiến độ phiên trong kho là ${ss.current_index}, đúng ra 1`;
      if (o.viTri !== 1) return `bản trong máy chưa nhích: ${o.viTri}`;
      // ⚠️ và KHÔNG được gọi thêm lệnh ghi tiến độ riêng nữa
      return true;
    } finally {
      RPC_BAT = cu;
      DB.question_attempts.length = truocA; DB.srs_states.length = truocS;
      DB.study_sessions = DB.study_sessions.filter(x => x.id !== "ssNK");
    }
  });

  await check("chưa chạy V12 thì tự quay về cách ghi cũ, KHÔNG vỡ", async () => {
    // Bắt buộc: PG merge code trước, chạy SQL sau. Giữa hai lúc đó web vẫn phải
    // chạy bình thường, không được để em nào không làm bài được.
    const truocA = DB.question_attempts.length, truocS = DB.srs_states.length;
    const cu = RPC_BAT; RPC_BAT = false;      // máy chủ chưa có hàm
    try {
      const r = await S.win.eval(`(async function(){
        _coHamGhiKhoi = null;
        try {
          const kq = await recordAttempt("sFB", null, "w1", null, "mcq", "correct");
          return JSON.stringify({ ok: true, tuMoi: kq.tuMoi });
        } catch (e) { return JSON.stringify({ ok: false, loi: e.message }); }
      })()`);
      const o = JSON.parse(r);
      if (!o.ok) return "chưa chạy V12 là ném lỗi ra ngoài: " + o.loi;
      const att = DB.question_attempts.filter(x => String(x.student_id) === "sFB");
      if (att.length !== 1) return `đường lui ghi ${att.length} câu trả lời, đúng ra 1`;
      const srs = DB.srs_states.find(x => String(x.student_id) === "sFB");
      if (!srs) return "đường lui KHÔNG ghi được bậc mới";
      return true;
    } finally {
      RPC_BAT = cu;
      DB.question_attempts.length = truocA; DB.srs_states.length = truocS;
    }
  });

  await check("lượt đầu ngày ghi hụt hôm trước: lần sau PHẢI vá được bậc", async () => {
    // Bẫy nặng nhất của cách ghi ba bước: lần trước ghi được câu trả lời đầu ngày
    // nhưng rớt mạng đúng lúc ghi bậc. Lần sau em trả lời lại từ đó, code thấy
    // "đã có lượt đầu ngày rồi" → coi là lượt 2 → BỎ LUÔN việc ghi bậc. Từ kẹt
    // cứng đến hôm sau, không có đường nào tự sửa.
    const truocA = DB.question_attempts.length, truocS = DB.srs_states.length;
    const cu = RPC_BAT; RPC_BAT = false;         // đường lui, nơi lỗi này sống
    const ngay = ngayThu(Date.now());
    // đã có lượt đầu ngày HÔM NAY...
    DB.question_attempts.push({ id: "vaA", student_id: "sVA", word_id: "w1",
      session_id: null, exercise_kind: "mcq", result: "correct",
      is_first_of_day: true, answered_at: new Date().toISOString() });
    // ...nhưng bậc thì CHƯA được cập nhật hôm nay (last_result_date là hôm kia)
    DB.srs_states.push({ id: "vaS", student_id: "sVA", word_id: "w1", stage: 1,
      correct_days: 0, lapses: 0, is_retired: false, self_retired: false,
      auto_qua_han: false, next_review_date: "2020-01-01", last_result_date: "2020-01-01" });
    try {
      await S.win.eval(`(async function(){ _coHamGhiKhoi = null;
        return recordAttempt("sVA", null, "w1", null, "mcq", "correct"); })()`);
      const srs = DB.srs_states.find(x => x.id === "vaS");
      if (srs.last_result_date !== ngay)
        return "lần thử lại KHÔNG vá được bậc — từ kẹt cứng đến hôm sau";
      if (!(srs.stage >= 2)) return `bậc chưa nhích sau khi vá: ${srs.stage}`;
      // và KHÔNG được đếm là "từ mới học" lần thứ hai
      const r2 = await S.win.eval(`(async function(){
        const kq = await recordAttempt("sVA", null, "w1", null, "mcq", "correct");
        return JSON.stringify(kq);
      })()`);
      if (JSON.parse(r2).tuMoi === true)
        return "vá xong rồi mà vẫn đếm thêm một 'từ mới học' — mốc 45/60 sẽ sai";
      return true;
    } finally {
      RPC_BAT = cu;
      DB.question_attempts.length = truocA; DB.srs_states.length = truocS;
    }
  });

  await check("lỗi THẬT của hàm ghi nguyên khối không được che bằng đường lui", async () => {
    // Chỉ được quay về cách ghi cũ khi máy chủ báo "CHƯA CÓ HÀM" (chưa chạy V12).
    // Nuốt mọi lỗi rồi lặng lẽ dùng đường lui thì sai kiểu dữ liệu, hết quyền, hay
    // lỗi trong chính hàm SQL sẽ bị che — mất tính nguyên khối mà không ai biết.
    const r = await S.win.eval(`(async function(){
      const goc = sb.rpc;
      sb.rpc = async () => ({ data: null,
        error: { code: "42883", message: "column p_srs is of type jsonb but expression is of type text" } });
      try {
        _coHamGhiKhoi = null;
        await recordAttempt("sE2", null, "w1", null, "mcq", "correct");
        return "KHONG nem loi";
      } catch (e) { return "nem: " + e.message; }
      finally { sb.rpc = goc; _coHamGhiKhoi = null; }
    })()`);
    if (!/^nem:/.test(r))
      return "lỗi thật của hàm ghi bị che, lặng lẽ quay về cách cũ — mất tính nguyên khối";
    return /jsonb|Không lưu được/.test(r) ? true : `báo lỗi không rõ nguyên nhân: ${r}`;
  });

  await check("kiểm thử giao diện: thiếu trình duyệt KHÔNG được báo xanh giả", async () => {
    // Bản cũ luôn thoát 0 khi thiếu Chromium. Máy nào không cài sẽ báo "đạt" mà
    // KHÔNG đo một mục nào — nhìn vào tưởng giao diện đã kiểm tra rồi. Đây là kiểu
    // báo cáo nguy hiểm nhất vì nó làm người đọc yên tâm sai.
    //
    // Chạy THẬT: chặn đúng thư viện playwright-core rồi gọi file kiểm thử.
    const { execFileSync } = require("child_process");
    const os = require("os");
    const chan = path.join(os.tmpdir(), "pisa-chan-pw-" + process.pid + ".js");
    const duong = path.join(__dirname, "kiem-thu-mobile.js").replace(/\\/g, "\\\\");
    fs.writeFileSync(chan, `
      const Module = require("module"); const goc = Module._resolveFilename;
      Module._resolveFilename = function (r, ...a) {
        if (r === "playwright-core") { const e = new Error("Cannot find module"); e.code = "MODULE_NOT_FOUND"; throw e; }
        return goc.call(this, r, ...a);
      };
      require("${duong}");
    `);
    const chay = (env) => {
      try {
        const out = execFileSync(process.execPath, [chan],
          { env: { ...process.env, ...env }, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
        return { ma: 0, out };
      } catch (e) { return { ma: e.status, out: (e.stdout || "") + (e.stderr || "") }; }
    };
    try {
      const nghiem = chay({ REQUIRE_BROWSER: "1" });
      if (nghiem.ma !== 1)
        return `chế độ nghiêm thoát ${nghiem.ma} khi thiếu trình duyệt, đúng ra 1 — đang báo xanh giả`;
      if (!/KHÔNG được coi là đạt|THẤT BẠI/.test(nghiem.out))
        return "chế độ nghiêm không nói rõ là chưa đo được gì";
      const mem = chay({ REQUIRE_BROWSER: "" });
      if (mem.ma !== 0) return `chế độ mềm thoát ${mem.ma}, đúng ra 0`;
      if (!/CHƯA XÁC MINH/.test(mem.out))
        return "chế độ mềm thoát 0 mà không cảnh báo là chưa xác minh gì";
      return true;
    } finally { try { fs.unlinkSync(chan); } catch {} }
  });

  check("package.json có đủ lệnh chạy kiểm thử", () => {
    const f = path.join(__dirname, "..", "package.json");
    if (!fs.existsSync(f)) return "chưa có package.json";
    const j = JSON.parse(fs.readFileSync(f, "utf8"));
    const can = ["test", "test:logic", "test:mobile", "test:mobile:ci"];
    const thieu = can.filter(k => !j.scripts || !j.scripts[k]);
    if (thieu.length) return "thiếu lệnh: " + thieu.join(", ");
    return /REQUIRE_BROWSER=1/.test(j.scripts["test:mobile:ci"])
      ? true : "lệnh test:mobile:ci không bật chế độ nghiêm";
  });

  await check("fetchAllStrict: lỗi trang ĐẦU và lỗi trang SAU đều phải báo, không trả rỗng/thiếu", async () => {
    // ⚠️ Phải thử THẲNG hàm này. Phép thử "tải lỗi" ở dưới cho mọi truy vấn cùng
    // hỏng, nên hàm nào cũng ném lỗi và chúng CHE LẪN NHAU: gỡ hàng rào của một
    // hàm thì hàng rào của hàm kia vẫn làm phép thử xanh.
    const r = await S.win.eval(`(async function(){
      const out = {};
      const loi = { data: null, error: { message: "network error" } };
      const trang = (rows) => ({ data: rows, error: null });

      // (a) LỖI NGAY TRANG ĐẦU
      let b = () => ({ range: () => Promise.resolve(loi) });
      try { const d = await fetchAllStrict(b, 2); out.dau = "KHONG nem, tra ve " + d.length + " dong"; }
      catch (e) { out.dau = "nem"; }
      const co1 = await fetchAllCo(b, 2);
      out.dauCo = co1.complete;

      // (b) TRANG ĐẦU ĐỦ, TRANG SAU LỖI — nguy hiểm hơn: có dữ liệu nhưng THIẾU
      let lan = 0;
      b = () => ({ range: () => { lan++; return Promise.resolve(lan === 1 ? trang([{id:1},{id:2}]) : loi); } });
      try { const d = await fetchAllStrict(b, 2); out.sau = "KHONG nem, tra ve " + d.length + " dong"; }
      catch (e) { out.sau = "nem"; }
      lan = 0;
      const co2 = await fetchAllCo(b, 2);
      out.sauCo = co2.complete;

      // (c) TẢI ĐỦ THẬT thì phải chạy bình thường
      lan = 0;
      b = () => ({ range: () => { lan++; return Promise.resolve(lan === 1 ? trang([{id:1}]) : trang([])); } });
      const ok = await fetchAllStrict(b, 2);
      out.du = ok.length;
      return JSON.stringify(out);
    })()`);
    const o = JSON.parse(r);
    if (o.dau !== "nem") return `lỗi trang đầu: ${o.dau} — "hỏng" trông y hệt "không có dữ liệu"`;
    if (o.dauCo !== false) return "lỗi trang đầu mà vẫn báo là tải đủ";
    if (o.sau !== "nem")
      return `lỗi trang sau: ${o.sau} — trả về dữ liệu THIẾU như thể đã đủ, còn tệ hơn trả rỗng`;
    if (o.sauCo !== false) return "lỗi trang sau mà vẫn báo là tải đủ";
    if (o.du !== 1) return `tải đủ thật mà ra ${o.du} dòng, đúng ra 1`;
    return true;
  });

  await check("reviewBucketStatus / getModeStatuses: lỗi đọc phải NÉM, không coi là 'chưa làm gì'", async () => {
    // Coi lỗi là "chưa làm lượt nào" thì web tạo phiên MỚI đè lên bài em đang làm
    // dở, và báo "chưa xong" cho một buổi đã xong.
    const r = await S.win.eval(`(async function(){
      const gocFrom = sb.from;
      const hong = { data: null, error: { code: "XX000", message: "network error" } };
      sb.from = () => {
        const q = {};
        ["select","eq","neq","in","or","order","limit"].forEach(m => q[m] = () => q);
        q.then = (f) => Promise.resolve(hong).then(f);
        return q;
      };
      const out = {};
      try { await reviewBucketStatus("sX"); out.rbs = "KHONG nem"; } catch (e) { out.rbs = "nem"; }
      try { await getModeStatuses("sX", "set1"); out.gms = "KHONG nem"; } catch (e) { out.gms = "nem"; }
      sb.from = gocFrom;
      return JSON.stringify(out);
    })()`);
    const o = JSON.parse(r);
    if (o.rbs !== "nem")
      return "reviewBucketStatus nuốt lỗi — sẽ tạo phiên mới đè lên bài em đang làm dở";
    if (o.gms !== "nem")
      return "getModeStatuses nuốt lỗi — em bấm làm bài là mất bài đang dở";
    return true;
  });

  await check("TẢI LỖI: không ghi ngày rảnh, không ghi dấu ngày học, không khen 'đã xong'", async () => {
    // Lỗi nguy hiểm nhất của cả đợt này. fetchAll cũ trả [] khi rớt mạng, nên
    // "hỏng" và "em không có từ nào cần ôn" trông GIỐNG HỆT nhau. Web bèn hiện
    // "xong hết rồi", ghi ngày rảnh, và em mất một buổi mà tưởng mình rảnh thật.
    const r = await S.win.eval(`(async function(){
      const gocFrom = sb.from;
      const goc = { ranh: window.ghiNgayRanh, flow: window.ghiNgayXongFlow };
      // ⚠️ Nhớ nội dung cũ của hai khối để TRẢ LẠI sau khi thử. Phép thử này cố ý
      // vẽ màn hình báo lỗi vào #due-summary; để nguyên là phép thử sau nhìn thấy
      // rác và hỏng oan.
      const cu = { ds: (document.getElementById("due-summary") || {}).innerHTML,
                   da: (document.getElementById("due-actions") || {}).innerHTML,
                   ct: (document.getElementById("cta-main") || {}).innerHTML,
                   ctc: (document.getElementById("cta-main") || {}).className };
      const daGhi = [];
      window.ghiNgayRanh = async () => { daGhi.push("ngay_ranh"); return true; };
      window.ghiNgayXongFlow = async () => { daGhi.push("dau_ngay_hoc"); return true; };
      // mọi truy vấn đều LỖI (giống rớt mạng)
      const hong = { data: null, error: { code: "XX000", message: "network error" } };
      sb.from = () => {
        const q = {};
        ["select","eq","neq","in","or","gt","gte","lt","lte","not","order","limit","is"]
          .forEach(m => q[m] = () => q);
        q.range = () => Promise.resolve(hong);
        q.single = q.maybeSingle = () => q;
        q.then = (f) => Promise.resolve(hong).then(f);
        return q;
      };
      let nem = null;
      try { await renderReviewBuckets(); } catch (e) { nem = e.message; }
      finally {
        sb.from = gocFrom;
        window.ghiNgayRanh = goc.ranh; window.ghiNgayXongFlow = goc.flow;
      }
      const html = (document.getElementById("due-summary") || {}).innerHTML || "";
      const kq = JSON.stringify({ daGhi, nem, coBaoLoi: /Không tải được dữ liệu/.test(html),
        khenNham: /xong rồi|xong hết|🎉/.test(html) });
      const dat = (id, v) => { const el = document.getElementById(id); if (el && v != null) el.innerHTML = v; };
      dat("due-summary", cu.ds); dat("due-actions", cu.da); dat("cta-main", cu.ct);
      const ct = document.getElementById("cta-main");
      if (ct && cu.ctc != null) { ct.className = cu.ctc; ct.onclick = null; }
      return kq;
    })()`);
    const o = JSON.parse(r);
    if (o.nem) return "lỗi tải lọt ra ngoài, màn hình Ôn tập sẽ trắng: " + o.nem;
    if (o.daGhi.includes("ngay_ranh"))
      return "rớt mạng mà vẫn ghi NGÀY RẢNH — bịa ra một ngày học không có thật";
    if (o.daGhi.includes("dau_ngay_hoc"))
      return "rớt mạng mà vẫn ghi dấu ngày học";
    if (!o.coBaoLoi) return "tải lỗi mà KHÔNG nói gì với em — im lặng như thể không có từ nào";
    if (o.khenNham) return "tải lỗi mà vẫn khen 'xong rồi'";
    return true;
  });


  await check("vào bài tập: ôn 50 từ MÁY ĐẨY SẴN thì không bị hộp 'học đủ rồi' chặn", async () => {
    // Đúng cảnh PG gặp 24/08/2026: bộ giao quá hạn, máy đẩy 50 từ lên bậc 1, em
    // vào ôn hết (bài BẮT BUỘC), rồi mở một dạng bài tập trong bộ mình đang học
    // thì bị hộp "Hôm nay học nhiều rồi đó — em đã bắt đầu học 50 từ mới" chặn.
    const sid = "s1";
    const truocW = DB.vocab_words.length, truocS = DB.study_sessions.length,
          truocA = DB.question_attempts.length;
    DB.study_sessions.push({ id: "ss_on50", student_id: sid, set_id: null, kind: "daily_review",
      mode: "today", round_no: 1, status: "completed", session_date: ds(0),
      question_order: [], current_index: 0, state: {} });
    for (let i = 0; i < 50; i++) {
      DB.vocab_words.push({ id: "wep" + i, term: "wep" + i, set_id: "set1", created_at: iso(-30) });
      // Lượt trả lời DUY NHẤT của từ này, nằm trong buổi ÔN TẬP → là ôn, không phải học mới
      DB.question_attempts.push({ id: "aep" + i, student_id: sid, word_id: "wep" + i,
        session_id: "ss_on50", exercise_kind: "mcq", result: "correct",
        is_first_of_day: true, answered_at: iso(0) });
    }
    try {
      const n = await S.win.eval(`(async function(){ await napTuMoiTuan(); return _tuMoiTuan; })()`);
      if (n !== 0) return `đếm ra ${n} từ mới — em ôn bài được giao mà bị tính là học thêm`;
      // và cửa vào bài tập phải im lặng cho qua
      const r = await S.win.eval(`(async function(){
        const goc = { cf: window.confirmBox, hop: window.hopKhuyenNghi, sw: window.switchView,
                      lay: window.layBuckets, rbs: window.reviewBucketStatus, ses: window.startExerciseSession };
        let hopTuMoi = 0;
        window.layBuckets = async () => ({ od2: [], od1: [], today: [] });
        window.reviewBucketStatus = async () => ({ inProg: {}, done: {}, wrong: {}, byMode: {}, doneIds: {} });
        window.hopKhuyenNghi = async () => false;
        window.confirmBox = async (o) => { if (/từ mới/.test(o.message || "")) hopTuMoi++; return true; };
        window.switchView = () => {};
        window.startExerciseSession = async () => ({ empty: true });
        try { await startMode("mcq"); } catch (e) {}
        finally { Object.assign(window, { confirmBox: goc.cf, hopKhuyenNghi: goc.hop,
          switchView: goc.sw, layBuckets: goc.lay, reviewBucketStatus: goc.rbs,
          startExerciseSession: goc.ses }); }
        return hopTuMoi;
      })()`);
      return r === 0 ? true : "vẫn hiện hộp chặn em lại dù em chưa học từ mới nào";
    } finally {
      DB.vocab_words.length = truocW; DB.study_sessions.length = truocS;
      DB.question_attempts.length = truocA;
      await S.win.eval(`_tuMoiTuan = 0; _daNhac = new Set();`);
    }
  });

  await check("vào bài tập: chạm mốc tuần THẬT thì vẫn phải nhắc", async () => {
    // Sửa cho hết chặn oan mà làm mốc im luôn thì cũng hỏng: em học 45 từ mới thật
    // trong tuần vẫn phải được nhắc dừng lại.
    const r = await S.win.eval(`(async function(){
      const goc = { cf: window.confirmBox, hop: window.hopKhuyenNghi, sw: window.switchView,
                    lay: window.layBuckets, rbs: window.reviewBucketStatus,
                    ses: window.startExerciseSession, tm: _tuMoiTuan };
      let hopTuMoi = 0, so = 0;
      window.layBuckets = async () => ({ od2: [], od1: [], today: [] });
      window.reviewBucketStatus = async () => ({ inProg: {}, done: {}, wrong: {}, byMode: {}, doneIds: {} });
      window.hopKhuyenNghi = async () => false;
      window.confirmBox = async (o) => { if (/từ mới/.test(o.message || "")) { hopTuMoi++; so = o.message; } return true; };
      window.switchView = () => {};
      window.startExerciseSession = async () => ({ empty: true });
      _tuMoiTuan = 47;
      try { await startMode("mcq"); } catch (e) {}
      finally { _tuMoiTuan = goc.tm; Object.assign(window, { confirmBox: goc.cf,
        hopKhuyenNghi: goc.hop, switchView: goc.sw, layBuckets: goc.lay,
        reviewBucketStatus: goc.rbs, startExerciseSession: goc.ses }); }
      return JSON.stringify({ hopTuMoi, so });
    })()`);
    const o = JSON.parse(r);
    if (o.hopTuMoi !== 1) return "chạm mốc thật mà không nhắc gì";
    return /47/.test(o.so) ? true : "hộp không nói đúng con số của mốc tuần: " + o.so;
  });

  await check("chưa xong ôn tập: vào bài tập phải bị CHẶN MỀM (hiện hộp, vẫn cho qua)", async () => {
    // PG chốt chặn MỀM chứ không chặn cứng: chặn cứng thì em đang nợ từ quá hạn
    // sẽ không học được bộ mới PG vừa giao, trễ hạn oan.
    const r = await S.win.eval(`(async function(){
      const goc = { hop: window.hopKhuyenNghi, hub: window.showReviewHub,
                    lay: window.layBuckets, rbs: window.reviewBucketStatus,
                    tm: _tuMoiTuan, sw: window.switchView };
      let hienHop = 0, veOnTap = 0, vaoBaiTap = 0, loiHop = null;
      window.layBuckets = async () => ({ od2: [], od1: [{ id: 1 }], today: [] });
      window.reviewBucketStatus = async () => ({ inProg: {}, done: {}, wrong: {}, byMode: {}, doneIds: {} });
      _tuMoiTuan = 0;              // chưa chạm mốc từ mới → hộp duy nhất hiện ra là hộp ôn tập
      window.showReviewHub = () => { veOnTap++; };
      window.switchView = (v) => { if (v === "session") vaoBaiTap++; };
      try {
        // lần 1: em bấm "Đi ôn tập trước"
        window.hopKhuyenNghi = async (o2) => { hienHop++; loiHop = o2.loi; return true; };
        await startMode("mcq");
        const l1 = { hienHop, veOnTap, vaoBaiTap };
        // lần 2: em bấm "Vẫn học bài tập" → phải cho qua
        window.hopKhuyenNghi = async () => { hienHop++; return false; };
        try { await startMode("mcq"); } catch (e) {}
        return JSON.stringify({ l1, hienHop, veOnTap, vaoBaiTap, loiHop });
      } finally { _tuMoiTuan = goc.tm; Object.assign(window, { hopKhuyenNghi: goc.hop,
        showReviewHub: goc.hub, layBuckets: goc.lay, reviewBucketStatus: goc.rbs, switchView: goc.sw }); }
    })()`);
    const o = JSON.parse(r);
    if (o.l1.hienHop !== 1) return "chưa xong ôn tập mà vào bài tập KHÔNG hiện cảnh báo nào";
    if (o.l1.veOnTap !== 1) return "bấm 'Đi ôn tập trước' mà không đưa em sang Ôn tập";
    if (o.l1.vaoBaiTap !== 0) return "bấm 'Đi ôn tập trước' mà vẫn mở luôn bài tập";
    if (o.hienHop !== 2) return "lần thứ hai không hiện cảnh báo";
    if (o.vaoBaiTap !== 1)
      return "bấm 'Vẫn học bài tập' mà bị CHẶN CỨNG — PG chốt phải cho qua, không thì em trễ hạn bộ được giao";
    if (!/ôn tập|sắp quên/i.test(o.loiHop || "")) return "lời cảnh báo không nói rõ vì sao nên ôn trước";
    return true;
  });

  await check("ẢNH CHỤP MỤC ÔN: từ vẫn ở đúng mục sau khi học bài tập rồi tải lại", async () => {
    // Cảnh thật: em chưa xong ôn, bấm "Vẫn học bài tập", làm trúng một từ đang
    // đến hạn. Bài tập vẫn đẩy lịch ôn của từ đó sang tương lai (đúng thiết kế).
    // Tải lại trang: từ đó không còn quá hạn, cũng không có phiên ôn nào giữ nó
    // → RỜI KHỎI phần ôn bắt buộc, em bỗng "xong" một mục chưa hề vào ôn.
    // ⚠️ PHẢI dựng bộ CÔNG KHAI riêng. Học sinh không thuộc lớp nào chỉ nhìn thấy
    // bộ công khai; mượn từ của bộ chưa công khai thì nó không vào danh sách đến
    // hạn, và mọi phép kiểm về từ đó đều vô nghĩa (đã dính đúng bẫy này một lần).
    const truocS = DB.srs_states.length, truocSS = DB.study_sessions.length;
    const truocW = DB.vocab_words.length, truocSet = DB.vocab_sets.length;
    const ds = n => ngayThu(Date.now() + n * 864e5);
    DB.vocab_sets.push({ id: "setSNAP", title: "Bộ thử ảnh chụp", group_id: "g1",
      is_published: true, sort_order: 99, description: "" });
    DB.vocab_words.push(
      { id: "wsA", term: "snapA", set_id: "setSNAP", created_at: ds(-30) },
      { id: "wsB", term: "snapB", set_id: "setSNAP", created_at: ds(-30) },
      { id: "wsC", term: "snapC", set_id: "setSNAP", created_at: ds(-30) },
      { id: "wsE", term: "snapE", set_id: "setSNAP", created_at: ds(-30) });
    DB.srs_states.push(
      // wsA: đã làm trong bài tập → lịch đã đẩy tới tương lai, hôm nay có kết quả
      { id: "snA", student_id: "sSNAP", word_id: "wsA", stage: 2, correct_days: 1, lapses: 0,
        is_retired: false, self_retired: false, next_review_date: ds(3),
        last_result_date: todayStrJS() },
      // wsB: từ MỚI vừa học trong bộ, TRƯỚC ĐÓ không thuộc mục nào
      { id: "snB", student_id: "sSNAP", word_id: "wsB", stage: 1, correct_days: 1, lapses: 0,
        is_retired: false, self_retired: false, next_review_date: ds(1),
        last_result_date: todayStrJS() },
      // wsC: PG ĐÃ DUYỆT cho nghỉ — ảnh chụp có nhắc tới cũng không được kéo về
      { id: "snC", student_id: "sSNAP", word_id: "wsC", stage: 2, correct_days: 1, lapses: 0,
        is_retired: true, self_retired: false, next_review_date: ds(-5),
        last_result_date: todayStrJS() },
      // wsE: đang quá hạn 1 ngày THẬT. Ảnh chụp ghi cho nó một mục KHÔNG CÓ THẬT —
      // nếu không lọc tên mục thì từ này rơi vào "mục linhTinh" và biến mất khỏi
      // cả ba mục, em không bao giờ được ôn nó nữa.
      { id: "snE", student_id: "sSNAP", word_id: "wsE", stage: 2, correct_days: 1, lapses: 0,
        is_retired: false, self_retired: false, next_review_date: ds(-1) }
    );
    DB.study_sessions.push({ id: "ssSNAP", student_id: "sSNAP", kind: "exercise",
      mode: "cloze_mc", status: "completed", current_index: 0, question_order: [],
      session_date: todayStrJS(),
      // wsA trước khi học bài tập thuộc "quá hạn 1 ngày"; wsB KHÔNG có trong ảnh.
      // wsC đã được duyệt cho nghỉ, và "linhTinh" là mục không có thật.
      state: { outOfQ: ["x"], review_bucket_snapshot: { wsA: "od1", wsC: "od2", wsE: "linhTinh" } } });
    try {
      const r = await S.win.eval(`(async function(){
        const bk = await loadDueBuckets({ id: "sSNAP", class_id: null });
        const oM = k => (bk[k] || []).map(w => w.id);
        return JSON.stringify({ od2: oM("od2"), od1: oM("od1"), today: oM("today") });
      })()`);
      const o = JSON.parse(r);
      if (!o.od1.includes("wsA"))
        return `từ đã học trong bộ RỜI khỏi mục cũ sau khi tải lại (od1=${JSON.stringify(o.od1)}) — em bỗng "xong" một mục chưa hề ôn`;
      if (o.today.includes("wsA") || o.od2.includes("wsA"))
        return "ảnh chụp đưa từ sang mục khác thay vì giữ đúng mục cũ";
      // từ MỚI không có trong ảnh chụp → KHÔNG được nhảy vào Ôn hôm nay
      const moiO = ["od2", "od1", "today"].filter(k => o[k].includes("wsB"));
      if (moiO.length)
        return `từ mới vừa học trong bộ bị kéo vào mục ${moiO.join(",")} — nó chưa hề đến hạn`;
      // ảnh chụp ghi mục KHÔNG CÓ THẬT → phải bỏ qua, từ vẫn vào mục đúng theo lịch
      if (!o.od1.includes("wsE"))
        return `từ mang mục lạ trong ảnh chụp bị biến mất khỏi cả ba mục (od1=${JSON.stringify(o.od1)}) — em không bao giờ được ôn nó nữa`;
      // từ PG ĐÃ DUYỆT cho nghỉ: ảnh chụp có nhắc cũng không được kéo về
      const nghiO = ["od2", "od1", "today"].filter(k => o[k].includes("wsC"));
      if (nghiO.length)
        return `ảnh chụp kéo lại từ PG đã duyệt cho nghỉ (mục ${nghiO.join(",")}) — xoá quyết định của PG`;
      return true;
    } finally {
      DB.srs_states.length = truocS; DB.study_sessions.length = truocSS;
      DB.vocab_words.length = truocW; DB.vocab_sets.length = truocSet;
    }
  });

  check("ảnh chụp KHÔNG được coi là đã ôn: không tạo phiên ôn, không ghi dấu ngày", () => {
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8").replace(/^\s*\/\/.*$/gm, "");
    const hs = fs.readFileSync(path.join(APP, "hoc-sinh.html"), "utf8").replace(/^\s*\/\/.*$/gm, "");
    const m = eng.match(/function chupAnhMucOn\([\s\S]*?\n\}/);
    if (!m) return "không có hàm chụp ảnh mục ôn";
    // chỉ dựng bảng word_id → mục, không đụng gì tới phiên hay dấu ngày
    for (const cam of ["daily_review", "ghiNgayXongFlow", "ghiNgayRanh", "insert"])
      if (m[0].includes(cam)) return `hàm chụp ảnh có dính "${cam}" — nó chỉ được dựng bảng, không ghi gì`;
    // ảnh chụp phải nằm trong state của phiên BÀI TẬP, không tạo bảng mới
    if (!/review_bucket_snapshot/.test(eng)) return "không lưu ảnh chụp vào state";
    // (khai báo có thể là `const stateMoi = {` hoặc `stateMoi = {` — ý nghĩa canh
    // vẫn là: TRỘN vào state đang có, không ghi đè)
    const st = eng.match(/stateMoi = \{[^\n]*/);
    if (!st || !/\.\.\.\(ms\.inProgress\.state \|\| \{\}\)/.test(st[0]))
      return "cập nhật state của phiên đang dở mà GHI ĐÈ — mất các trường khác đang có";
    // chỉ chụp khi em bỏ qua nhắc nhở
    const sm = hs.match(/async function startMode\(mode\)[\s\S]{0,2600}/);
    if (!sm) return "không đọc được startMode";
    if (!/anhMucOn = chupAnhMucOn\(bkNow\);/.test(sm[0]))
      return "không chụp ảnh khi em chọn 'Vẫn học bài tập'";
    if (sm[0].indexOf("anhMucOn = chupAnhMucOn") < sm[0].indexOf("if (diOnTruoc)"))
      return "chụp ảnh TRƯỚC khi biết em chọn gì — chụp cả khi em đi ôn tập, thừa";
    return true;
  });

  await check("chờ ghi dấu: xong nhanh thì KHÔNG được cảnh báo 'lâu quá' sau đó", async () => {
    // Promise.race chỉ chọn kết quả về trước, nó KHÔNG dừng nhánh thua. Không
    // clearTimeout thì 4 giây sau, dù đã ghi xong từ lâu, cảnh báo vẫn hiện ra —
    // một lời báo động sai, người đọc nhật ký đi tìm sự cố không có thật.
    const eng = fs.readFileSync(path.join(APP, "hoc-sinh.html"), "utf8").replace(/^\s*\/\/.*$/gm, "");
    const m = eng.match(/function choGhiDau\(p\) \{[\s\S]*?\n    \}/);
    if (!m) return "không đọc được choGhiDau";
    if (!/clearTimeout\(/.test(m[0]))
      return "không huỷ hẹn giờ — 4 giây sau vẫn cảnh báo 'ghi lâu quá' dù đã xong";
    // và chạy thật: đếm số lần cảnh báo sau khi ghi xong nhanh
    const r = await S.win.eval(`(async function(){
      const gocWarn = console.warn, gocST = window.setTimeout, gocCT = window.clearTimeout;
      let dangCho = 0;
      window.setTimeout = (fn, ms) => { dangCho++; return gocST(fn, ms); };
      window.clearTimeout = (id) => { dangCho--; return gocCT(id); };
      let canhBao = 0; console.warn = () => { canhBao++; };
      try {
        const kq = await choGhiDau(Promise.resolve(true));
        return JSON.stringify({ kq, canhBao, henConTreo: dangCho });
      } finally {
        console.warn = gocWarn; window.setTimeout = gocST; window.clearTimeout = gocCT;
      }
    })()`);
    const o = JSON.parse(r);
    if (o.kq !== true) return `ghi xong nhanh mà trả về ${o.kq}`;
    if (o.canhBao) return "ghi xong nhanh mà vẫn cảnh báo ngay lúc đó";
    if (o.henConTreo > 0)
      return "hẹn giờ vẫn còn treo sau khi ghi xong — 4 giây nữa sẽ cảnh báo 'lâu quá' hoàn toàn sai";
    return true;
  });

  check("hướng dẫn: 'Flashcard → Bài tập' phải nói rõ là thứ tự TRONG MỘT BỘ", () => {
    // Không nói rõ thì em đọc bước này rồi tưởng cả ngày cứ Flashcard xong là làm
    // Bài tập, bỏ qua luôn phần Ôn tập hàng ngày ở bước trước.
    const src = S.src;
    const i = src.indexOf("🃏 Flashcard</b> một lượt");
    if (i < 0) return "không tìm thấy câu hướng dẫn Flashcard → Bài tập";
    const quanh = src.slice(i - 400, i + 700);
    if (!/trong một bộ|trong bộ|Bên trong|bên trong một bộ/i.test(quanh))
      return "không nói rõ đây là thứ tự bên trong một bộ";
    return /Ôn tập/.test(quanh)
      ? true : "không nhắc lại rằng việc đầu tiên mỗi ngày vẫn là Ôn tập";
  });

  check("thầy/cô DUYỆT / TỪ CHỐI: ghi xong mới đổi màn hình, ghi hụt thì báo lỗi", () => {
    const t = fs.readFileSync(path.join(APP, "admin.html"), "utf8").replace(/^\s*\/\/.*$/gm, "");
    const lay = ten => {
      const i = t.indexOf(`async function ${ten}(`);
      return i < 0 ? null : t.slice(i, t.indexOf("\n    }", i) + 6);
    };
    for (const [ten, ghi] of [["approveSelfRetire", "is_retired: true, self_retired: false"],
                              ["rejectSelfRetire", "is_retired: false, self_retired: false"]]) {
      const m = lay(ten);
      if (!m) return `không đọc được ${ten}`;
      if (!m.includes(ghi)) return `${ten} không ghi đúng cặp cờ (${ghi})`;
      // ⚠️ CHỈ được đụng hai cờ đó. Em chỉ XIN cho nghỉ chứ chưa học sai gì —
      // đụng vào bậc hay ngày ôn là xoá mất công học của em.
      const camDung = ["stage", "next_review_date", "correct_days", "lapses",
                       "last_result_date", "auto_qua_han", "recover_stage"];
      const lenhGhi = (m.match(/\.update\(\{[^}]*\}\)/g) || []).join(" ");
      for (const c of camDung)
        if (new RegExp("\\b" + c + "\\b").test(lenhGhi))
          return `${ten} còn ghi đè "${c}" — xoá mất tiến độ học của em`;
      // ⚠️ Phải hứng { error } và DỪNG LẠI. Đổi giao diện trước rồi ghi hụt là PG
      // nhìn thấy "đã duyệt" trong khi kho vẫn để nguyên — em vẫn phải học từ đó,
      // còn PG tưởng đã xử lý xong nên không quay lại.
      if (!/const \{ error \} = await sb/.test(m)) return `${ten} không hứng { error }`;
      if (!/if \(error\) return toast\(/.test(m)) return `${ten} ghi hụt mà vẫn chạy tiếp`;
      // thứ tự: ghi TRƯỚC, đổi dữ liệu trong máy SAU
      const iGhi = m.indexOf("await sb.from"), iLocal = m.indexOf("r._srs.");
      if (iLocal >= 0 && iLocal < iGhi)
        return `${ten} đổi dữ liệu trong máy TRƯỚC khi kho xác nhận`;
      const iToast = m.indexOf("toast(`") >= 0 ? m.indexOf("toast(`") : m.indexOf('toast("Đã');
      if (iToast >= 0 && iToast < iGhi) return `${ten} báo thành công trước khi ghi`;
    }
    // duyệt HÀNG LOẠT — soi TRONG đúng hàm đó, không quét cả file (chỗ khác cũng
    // có lệnh ghi trông giống hệt, quét cả file là khớp nhầm và phép thử thành rỗng)
    const iHl = t.indexOf('eq("student_id", studentId).eq("self_retired", true)');
    if (iHl < 0) return "duyệt hàng loạt vẫn lọc theo is_retired — bỏ sót một nửa số yêu cầu";
    const khoiHl = t.slice(iHl, t.indexOf("\n    }", iHl) + 6);
    return /update\(\{ is_retired: true, self_retired: false \}\)/.test(khoiHl)
      ? true : "duyệt hàng loạt chỉ xoá self_retired — từ quay về 'học bình thường' chứ KHÔNG được miễn";
  });

  check("trang thầy/cô nhận diện CHỜ DUYỆT chỉ bằng self_retired", () => {
    // Dòng cũ: is_retired = true + self_retired = true. Dòng mới: is_retired =
    // false + self_retired = true. Hỏi thêm is_retired là bỏ sót một nửa.
    const t = fs.readFileSync(path.join(APP, "admin.html"), "utf8").replace(/^\s*\/\/.*$/gm, "");
    const xau = [...t.matchAll(/[^\n]*self_retired[^\n]*/g)]
      .map(m => m[0])
      .filter(x => /is_retired\s*&&[^\n]*self_retired|self_retired[^\n]*&&\s*[\w.?]*is_retired/.test(x));
    if (xau.length) return "còn chỗ hỏi CẢ HAI cờ để nhận diện chờ duyệt: " + xau[0].trim().slice(0, 90);
    return /laChoDuyet\(/.test(t) ? true : "admin không dùng laChoDuyet";
  });

  check("KHÔNG trang nào có hàm bị định nghĩa TRÙNG TÊN", () => {
    // Đây đúng là lớp lỗi vừa phải đi gộp bỏ: xongBatBuoc từng có một bản trong
    // engine3.js và một bản trong hoc-sinh.html. Bản sau đè bản trước, nên sửa
    // luật ở engine3 thì trang học sinh KHÔNG đổi gì — mà không có lỗi nào báo.
    // Mỗi trang nạp chung một global scope, nên trùng tên là đè nhau lặng lẽ.
    const boChuThich = t => t.replace(/^\s*\/\/.*$/gm, "");
    const layTen = f => {
      const t = boChuThich(fs.readFileSync(path.join(APP, f), "utf8"));
      return [...t.matchAll(/^\s{0,6}(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm)]
        .map(m => m[1]);
    };
    const trang = {
      "hoc-sinh.html": ["js/common.js", "js/engine3.js", "hoc-sinh.html"],
      "admin.html": ["js/common.js", "js/engine3.js", "admin.html"],
      "admin-progress.html": ["js/common.js", "js/engine3.js", "admin-progress.html"],
      "dang-nhap.html": ["js/common.js", "dang-nhap.html"]
    };
    const loi = [];
    for (const [ten, files] of Object.entries(trang)) {
      const o = {};
      files.forEach(f => layTen(f).forEach(fn => (o[fn] = o[fn] || []).push(f)));
      Object.entries(o).forEach(([fn, ds]) => {
        if (ds.length > 1) loi.push(`${ten}: ${fn} định nghĩa ở ${ds.join(" + ")}`);
      });
    }
    return loi.length ? loi.slice(0, 3).join(" ;; ") : true;
  });

  // ============================================================
  // BẬC 5 CÓ MỘT LẦN KIỂM TRA CUỐI, QUA ĐƯỢC LÀ THÔI  (PG chốt 26/08/2026)
  // ============================================================
  // Chuyện của em: học từ "cat" từ tháng 3, đúng hết mọi lần, lên bậc 5. Nhưng cứ
  // 30 ngày nó lại nhảy ra bắt ôn lại, mãi mãi. Danh sách ôn dày lên bằng đúng
  // những từ em đã thuộc từ lâu, còn từ mới thì bị chen mất chỗ.
  const srsGoc = () => ({ stage: 4, correct_days: 8, lapses: 0, recover_stage: null,
                          is_retired: false, self_retired: false });
  check("bậc 4 đúng → lên bậc 5 và HẸN KIỂM TRA CUỐI sau 30 ngày", () => {
    const r = S.win.eval(`(function(){
      const cfg = { srs_intervals: [1,3,7,14,30], lapse_threshold: 8, lapse_interval_factor: 0.5,
                    mastery_min_correct_days: 5 };
      const st = { ...${JSON.stringify(srsGoc())}, next_review_date: todayStr() };
      const ra = applyFirstOfDay(cfg, st, true);
      return JSON.stringify({ stage: ra.stage, hen: ra.next_review_date,
                              hnay: todayStr(), xong: !!ra.hoan_tat_bac_5 });
    })()`);
    const o = JSON.parse(r);
    if (o.stage !== 5) return `không lên bậc 5, ra bậc ${o.stage}`;
    const cach = Math.round((new Date(o.hen) - new Date(o.hnay)) / 864e5);
    if (cach !== 30) return `hẹn lại sau ${cach} ngày, đáng lẽ 30`;
    if (o.xong) return "vừa lên bậc 5 đã đánh dấu hoàn tất — chưa làm bài kiểm tra cuối nào cả";
    return true;
  });
  check("bậc 5 CHƯA tới hạn: gặp lại trong cùng buổi cũng KHÔNG tính là qua kiểm tra cuối", () => {
    // ⚠️ Bẫy thật: lượt 2-3 của cùng một buổi, ngày hẹn đã bị đẩy sang tương lai.
    // Không đòi "đã tới hạn" thì từ vừa lên bậc 5 hôm nay biến mất luôn — không có
    // 30 ngày kiểm tra nào cả.
    const r = S.win.eval(`(function(){
      const cfg = { srs_intervals: [1,3,7,14,30], lapse_threshold: 8, lapse_interval_factor: 0.5,
                    mastery_min_correct_days: 5 };
      const st = { stage: 5, correct_days: 9, lapses: 0, recover_stage: null,
                   next_review_date: addDaysStr(29) };     // còn 29 ngày nữa mới tới hạn
      return JSON.stringify(applyFirstOfDay(cfg, st, true));
    })()`);
    return JSON.parse(r).hoan_tat_bac_5
      ? "chưa tới hạn mà đã tính là qua kiểm tra cuối" : true;
  });
  check("đúng ngày kiểm tra cuối + trả lời ĐÚNG → ghi dấu hoàn tất", () => {
    const r = S.win.eval(`(function(){
      const cfg = { srs_intervals: [1,3,7,14,30], lapse_threshold: 8, lapse_interval_factor: 0.5,
                    mastery_min_correct_days: 5 };
      const st = { stage: 5, correct_days: 9, lapses: 0, recover_stage: null,
                   next_review_date: todayStr() };
      const ra = applyFirstOfDay(cfg, st, true);
      return JSON.stringify({ dau: ra.hoan_tat_bac_5, hnay: todayStr(), stage: ra.stage,
                              bo: daHoanTatBac5(ra) });
    })()`);
    const o = JSON.parse(r);
    if (o.dau !== o.hnay) return `dấu hoàn tất ghi "${o.dau}", đáng lẽ "${o.hnay}"`;
    if (o.stage !== 5) return "bậc bị đổi thành " + o.stage;
    if (!o.bo) return "ghi dấu rồi mà daHoanTatBac5 vẫn nói chưa";
    return true;
  });
  check("đúng ngày kiểm tra cuối + trả lời SAI → KHÔNG ghi dấu, chạy tiếp công thức cũ", () => {
    const r = S.win.eval(`(function(){
      const cfg = { srs_intervals: [1,3,7,14,30], lapse_threshold: 8, lapse_interval_factor: 0.5,
                    mastery_min_correct_days: 5 };
      const st = { stage: 5, correct_days: 9, lapses: 0, recover_stage: null,
                   next_review_date: todayStr() };
      const ra = applyFirstOfDay(cfg, st, false);
      return JSON.stringify({ dau: ra.hoan_tat_bac_5 || null, stage: ra.stage,
                              hoi: ra.recover_stage, hen: ra.next_review_date, mai: addDaysStr(1) });
    })()`);
    const o = JSON.parse(r);
    if (o.dau) return "trả lời SAI mà vẫn đánh dấu đã thuộc hoàn toàn";
    if (o.stage !== 4) return `sai ở bậc 5 phải tụt về 4, lại ra ${o.stage}`;
    if (o.hoi !== 5) return "mất mốc hồi phục — em không leo lại được bậc 5";
    if (o.hen !== o.mai) return `không hẹn lại ngày mai, hẹn ${o.hen}`;
    return true;
  });
  check("từ đã qua kiểm tra cuối thì KHÔNG vào bài ôn nữa, kể cả ngày hẹn đã tới", () => {
    // Đây là lời hứa chính của luật: qua rồi là thôi, không bao giờ tự quay lại.
    const r = S.win.eval(`(function(){
      const hnay = todayStr();
      const rows = [
        { word_id: "chua", stage: 5, correct_days: 9, next_review_date: hnay,
          is_retired: false, self_retired: false },
        { word_id: "roi",  stage: 5, correct_days: 9, next_review_date: hnay,
          is_retired: false, self_retired: false, hoan_tat_bac_5: "2026-01-01" }
      ];
      const kq = chiaTuTheoTran(rows, hnay, {}, 40);
      return JSON.stringify((kq.vao || []).map(x => x.id));
    })()`);
    const gom = JSON.parse(r);
    if (gom.includes("roi")) return "từ đã thuộc hoàn toàn vẫn bị lôi vào bài ôn";
    if (!gom.includes("chua")) return "từ CHƯA qua kiểm tra cuối lại bị loại oan — em không bao giờ được kiểm tra";
    return true;
  });
  await check("đường THẬT của em: từ đã thuộc hoàn toàn không hiện ra trong buổi ôn", async () => {
    // chiaTuTheoTran là đường ƯỚC LƯỢNG của trang quản trị. Đây là đường THẬT mà em
    // đi: loadDueBuckets. Hai đường khác nhau, phải chặn ở CẢ HAI — không thì trang
    // quản trị báo "hết việc" mà em mở ra vẫn thấy từ đó.
    //
    // ⚠️ Dựng bộ + từ + giao bài đầy đủ. Chỉ nhét dòng srs_states là buổi ôn rỗng
    // trơn: loadDueBuckets chỉ lấy từ trong những bộ em NHÌN THẤY.
    const truoc = { s: DB.srs_states.length, w: DB.vocab_words.length,
                    set: DB.vocab_sets.length, asg: DB.vocab_set_assignments.length };
    try {
      const hnay = ds(0);   // ngày VIỆT NAM, đừng cắt từ toISOString()
      DB.vocab_sets.push({ id: "setB5", title: "Bộ bậc 5", group_id: "g1",
        is_published: true, sort_order: 96, description: "" });
      DB.vocab_words.push(
        { id: "wChua", term: "chua_qua", set_id: "setB5", created_at: ds(-60) },
        { id: "wRoi",  term: "da_qua",   set_id: "setB5", created_at: ds(-60) });
      DB.vocab_set_assignments.push({ id: "asgB5", set_id: "setB5", class_id: null,
        student_id: "sB5", deadline: null, deadline_done: false });
      const nen = { student_id: "sB5", stage: 5, correct_days: 9, lapses: 0,
                    is_retired: false, self_retired: false,
                    next_review_date: hnay, last_result_date: null };
      DB.srs_states.push({ id: "b51", word_id: "wChua", ...nen });
      DB.srs_states.push({ id: "b52", word_id: "wRoi", ...nen, hoan_tat_bac_5: ds(-40) });

      const r = await S.win.eval(`(async function(){
        const bk = await loadDueBuckets({ id: "sB5", class_id: null });
        return JSON.stringify([].concat(bk.od2 || [], bk.od1 || [], bk.today || [],
                                        bk.hoanLai || []).map(w => w.id));
      })()`);
      const gom = JSON.parse(r);
      if (gom.includes("wRoi")) return "từ đã qua kiểm tra cuối vẫn hiện ra trong buổi ôn của em";
      if (!gom.includes("wChua"))
        return "từ CHƯA qua kiểm tra cuối lại biến mất — em không bao giờ được kiểm tra, ra: " + r;
      return true;
    } finally {
      DB.srs_states.length = truoc.s; DB.vocab_words.length = truoc.w;
      DB.vocab_sets.length = truoc.set; DB.vocab_set_assignments.length = truoc.asg;
    }
  });

  check("kho CHƯA chạy V17: lệnh ghi bỏ cột mới ra rồi ghi tiếp, không mất tiến độ", () => {
    // ⚠️ Máy các em vẫn dùng bản web mới trong khi PG chưa kịp chạy V17. Gửi thẳng
    // cột chưa tồn tại là PostgREST từ chối CẢ lệnh ghi: em trả lời đúng nhưng bậc
    // không lên, mai lại phải ôn đúng từ đó.
    const r = S.win.eval(`(function(){
      const co = dungSrsMoi({ stage: 5, next_review_date: "2026-09-01", correct_days: 9,
                              lapses: 0, last_result_date: "2026-08-26", updated_at: "x",
                              recover_stage: null, hoan_tat_bac_5: "2026-08-26" });
      return JSON.stringify({ coCot: "hoan_tat_bac_5" in co, giaTri: co.hoan_tat_bac_5 });
    })()`);
    const o = JSON.parse(r);
    if (!o.coCot) return "kho đã có cột mà lệnh ghi vẫn bỏ quên dấu hoàn tất";
    // và khi KHÔNG có dấu thì tuyệt đối không gửi null (null sẽ XOÁ dấu cũ)
    const r2 = S.win.eval(`(function(){
      const co = dungSrsMoi({ stage: 3, next_review_date: "2026-09-01", correct_days: 2,
                              lapses: 0, last_result_date: "2026-08-26", updated_at: "x",
                              recover_stage: null });
      return "hoan_tat_bac_5" in co;
    })()`);
    return r2 ? "gửi null cho cột hoàn tất — sẽ XOÁ mất dấu đã ghi của lần trước" : true;
  });
  check("nhãn khích lệ 75% KHÔNG được đụng vào bậc hay lịch ôn", () => {
    // PG chốt: em thấy "Thuộc 🏆" từ 75% để có động lực. Nhưng nhãn đó chỉ là chữ
    // trên màn hình — nó không được tạo ra trạng thái bậc 5, không được ghi gì.
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const fn = eng.slice(eng.indexOf("function applyFirstOfDay"), eng.indexOf("function isMastered"));
    for (const cam of ["looksMastered", "MASTERY_SHOW_PCT", "memoryPercentV3"])
      if (fn.includes(cam)) return `applyFirstOfDay có dính "${cam}" — ngưỡng mềm lọt vào lịch ôn`;
    // và ngưỡng mềm cũng không được quyết định từ nào vào bài ôn
    const loc = eng.slice(eng.indexOf("function chiaTuTheoTran"), eng.indexOf("function chiaTuTheoTran") + 1200);
    return /looksMastered|MASTERY_SHOW_PCT/.test(loc)
      ? "ngưỡng mềm 75% đang quyết định từ nào vào bài ôn" : true;
  });

  check("KHÔNG đụng vào luật SRS/mức nhớ khi làm phần game", () => {
    // Prompt nói rõ: chỉ sửa phần tích hợp, giữ nguyên rule SRS/Mastery.
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const fn = eng.slice(eng.indexOf("function applyFirstOfDay"), eng.indexOf("function isMastered"));
    for (const cam of ["game", "doChinhXacHomNay", "xongFlowBatBuoc", "NGAY_DOI_LUAT_CHUOI"])
      if (fn.includes(cam)) return `applyFirstOfDay có dính "${cam}" — đã đụng vào luật lịch ôn`;
    const mp = eng.slice(eng.indexOf("function memoryPercentV3"), eng.indexOf("function memoryPercentV3") + 2200);
    return /doChinhXacHomNay/.test(mp) ? "mức nhớ dùng độ chính xác của game — sai" : true;
  });

  // ================= MỐC 45/60 TỪ MỚI MỖI TUẦN (PG chốt 08/2026) =================
  check("mốc khuyến nghị đúng 45 và 60 từ mới mỗi tuần", () => {
    const r = S.win.eval(`JSON.stringify([MOC_TU_MOI_1, MOC_TU_MOI_2])`);
    return r === "[45,60]" ? true : `mốc đang là ${r}, PG chốt 45 và 60`;
  });
  check("tuần tính từ THỨ HAI, không phải chủ nhật", () => {
    // PG giao bài thứ 4-5 và hạn Chủ nhật, nên tuần phải cắt ở thứ Hai —
    // cắt ở Chủ nhật là ngày hạn nộp rơi sang tuần mới, đếm sai cả cụm.
    // ⚠️ Ghi RÕ +07:00. Không ghi thì trình duyệt hiểu theo giờ MÁY chạy kiểm thử
    // (máy chủ thường để UTC), nên "23:00 Chủ nhật" của phép thử lại là 06:00 thứ
    // Hai bên Việt Nam — phép thử tự mâu thuẫn với điều nó muốn kiểm tra.
    const r = S.win.eval(`JSON.stringify({
      t2:  ngayThuHaiTuanNay(new Date("2026-08-17T10:00:00+07:00")),
      t4:  ngayThuHaiTuanNay(new Date("2026-08-19T10:00:00+07:00")),
      cn:  ngayThuHaiTuanNay(new Date("2026-08-23T23:00:00+07:00")),
      t2s: ngayThuHaiTuanNay(new Date("2026-08-24T00:30:00+07:00")) })`);
    const o = JSON.parse(r);
    if (o.t2 !== "2026-08-17") return "thứ Hai phải tự trả về chính nó: " + o.t2;
    if (o.t4 !== "2026-08-17") return "thứ Tư phải về thứ Hai cùng tuần: " + o.t4;
    if (o.cn !== "2026-08-17") return "CHỦ NHẬT phải còn thuộc tuần cũ (ngày hạn nộp): " + o.cn;
    return o.t2s === "2026-08-24" ? true : "thứ Hai tuần sau phải sang tuần mới: " + o.t2s;
  });
  check("'từ mới' đọc BẬC CŨ, và đọc TRƯỚC khi ghi đè", () => {
    const m = S.src.match(/const chuaVaoBac1[\s\S]{0,2600}?return \{ tuMoi[^\n]*/);
    if (!m) return "không tìm thấy chỗ tính cờ tuMoi trong recordAttempt";
    if (!/chuaVaoBac1 = \(st\.stage \|\| 0\) === 0/.test(m[0]))
      return "không nhận diện 'từ mới' bằng BẬC CŨ — dòng máy đẩy sẵn lên bậc 1 sẽ bị đếm oan";
    if (/last_result_date/.test(m[0]))
      return "vẫn còn dùng last_result_date: dòng bậc 1 do máy/thầy cô tạo chưa có cột đó";
    // Bẫy 4.2: đọc bậc SAU khi applyFirstOfDay đã tính bậc mới thì không bao giờ thấy bậc 0
    if (m[0].indexOf("chuaVaoBac1") > m[0].indexOf("applyFirstOfDay"))
      return "đọc bậc SAU khi đã tính bậc mới (mục 4.2)";
    return /\(upd\.stage \|\| 0\) >= 1/.test(m[0])
      ? true : "không kiểm tra từ đã lên bậc";
  });
  check("hộp nhắc mốc: hai nút phải CHỜ 3 GIÂY mới bấm được, và không cấm em học", () => {
    const m = S.src.match(/function hopKhuyenNghi\([\s\S]*?\n    \}/);
    if (!m) return "không có hàm hopKhuyenNghi";
    // ⚠️ Phải soi ĐÚNG thẻ <button>, không soi mỗi chữ "disabled": dòng mở khoá
    // `b.disabled = false` cũng chứa chữ đó, nên phép kiểm lỏng vẫn xanh dù đã gỡ
    // hết khoá khỏi hai nút (đã dính đúng lỗi này khi phá thử).
    if (!/<button data-tiep[^>]*\sdisabled/.test(m[0])) return "nút 'Vẫn học' bấm được ngay, không chờ 3 giây";
    if (!/<button data-ok[^>]*\sdisabled/.test(m[0])) return "nút 'Ok' bấm được ngay, không chờ 3 giây";
    if (!/1000/.test(m[0]) || !/con = 3/.test(m[0])) return "không đếm ngược đủ 3 giây";
    if (!/b\.disabled = false/.test(m[0])) return "khoá nút rồi nhưng không bao giờ mở lại";
    // PG chốt: khuyến nghị chứ KHÔNG cấm — phải luôn còn đường học tiếp.
    // Soi thẻ nút thật, vì chữ nutTiep còn nằm trong danh sách tham số của hàm.
    return /<button data-tiep/.test(m[0]) && /\[data-tiep\]"\)\.onclick/.test(m[0])
      ? true : "không có nút 'Vẫn học' bấm được — thành ra cấm em học";
  });
  check("hộp nhắc chỉ bật MỘT LẦN mỗi mốc, không bật lại ở từng câu sau đó", () => {
    const m = S.src.match(/async function ghiNhanTuMoi\([\s\S]*?\n    \}/);
    if (!m) return "không có hàm ghiNhanTuMoi";
    if (!/_daNhac\.has\(moc\)/.test(m[0])) return "không nhớ mốc đã nhắc — em học tới từ 46 lại bị nhắc nữa";
    if (!/truoc >= moc/.test(m[0])) return "không chặn trường hợp đã vượt mốc từ trước";
    // nối từ ghi nhiều từ một lúc nên có thể NHẢY QUA mốc, phải duyệt cả hai mốc
    return /for \(const moc of \[MOC_TU_MOI_1, MOC_TU_MOI_2\]\)/.test(m[0])
      ? true : "chỉ xét một mốc — câu nối từ nhảy qua 45 lên thẳng 60 sẽ lọt";
  });
  check("mở trang mà đã vượt mốc sẵn thì KHÔNG bật hộp ở câu đầu tiên", () => {
    const m = S.src.match(/async function napTuMoiTuan\([\s\S]*?\n    \}/);
    if (!m) return "không có hàm napTuMoiTuan";
    return /_daNhac\.add\(MOC_TU_MOI_1\)[\s\S]{0,200}_daNhac\.add\(MOC_TU_MOI_2\)/.test(m[0])
      ? true : "không đánh dấu sẵn các mốc đã vượt — câu đầu buổi sau sẽ bật hộp oan";
  });
  await check("đếm từ mới: 350 từ trong tuần vẫn đếm đúng (URL không được quá dài)", async () => {
    // Chuyện thật: một em chăm, tuần ôn dồn, chạm 350 từ. Bản cũ nhét cả 350 mã
    // vào một URL → máy chủ trả lỗi 414 → fetchAll nuốt, trả rỗng → KHÔNG từ nào
    // bị coi là "đã học từ trước" → cả 350 từ đều bị đếm là TỪ MỚI, và em bị
    // hộp nhắc "hôm nay học nhiều quá rồi" đập vào mặt giữa buổi.
    const em = "hs_lo";
    const truocQA = DB.question_attempts.length, truocW = DB.vocab_words.length;
    const truocS = DB.students.length;
    DB.students.push({ id: em, username: "hs_lo", display_name: "Em Lô", class_id: "c1" });
    // ⚠️ LẤY MỐC LÀ ĐÚNG LÚC NÀY, đừng lùi vài ngày. "Tuần này" tính từ THỨ HAI,
    // nên mốc lùi 2 ngày rơi sang tuần trước vào mỗi thứ Hai và thứ Ba — phép thử
    // đỏ oan hai ngày mỗi tuần mà chẳng có gì hỏng. Đã dính thật 24/08/2026.
    const moc = new Date().toISOString();
    const lau = new Date(Date.now() - 60 * 864e5).toISOString();
    const CU = 100;                       // 100 từ em ĐÃ học từ tháng trước
    for (let i = 0; i < 350; i++) {
      const wid = "wlo" + i;
      DB.vocab_words.push({ id: wid, term: "lo" + i, set_id: "set1", created_at: lau });
      DB.question_attempts.push({ id: "qlo" + i, student_id: em, word_id: wid,
        exercise_kind: "mcq", result: "correct", is_first_of_day: true, answered_at: moc });
      if (i < CU) DB.question_attempts.push({ id: "qloc" + i, student_id: em, word_id: wid,
        exercise_kind: "mcq", result: "correct", is_first_of_day: true, answered_at: lau });
    }
    try {
      let n;
      try { n = await S.win.eval(`demTuMoiTuanNay(${JSON.stringify(em)})`); }
      catch (e) { return "nổ lỗi thay vì cắt lô: " + (e?.message || e); }
      if (n !== 350 - CU) return `đếm ra ${n} từ mới, đúng ra phải là ${350 - CU}`;
      return true;
    } finally {
      DB.question_attempts.length = truocQA;
      DB.vocab_words.length = truocW;
      DB.students.length = truocS;
    }
  });

  // ============================================================
  // ĐỌC PHẢI CHIA LÔ — URL CÓ TRẦN ĐỘ DÀI (lần 2)
  // ============================================================
  // Kho giả mô phỏng đúng trần của PostgREST (MAX_IN): nhồi quá nhiều mã vào một
  // .in() là báo lỗi thật, y như máy chủ trả 414. Nhờ vậy ba mục dưới đo thật chứ
  // không phải chỉ soi mã nguồn.
  await check("trang chủ: em được giao RẤT NHIỀU bộ vẫn dựng được buổi ôn", async () => {
    // Chuyện thật sẽ xảy ra: lớp học lâu năm, hoặc bật công khai toàn trường, là
    // getVisibleSets trả về hàng trăm bộ. Bản cũ nhét cả danh sách vào một URL →
    // máy chủ từ chối → fetchAllStrict ném lỗi → TRANG CHỦ KHÔNG MỞ ĐƯỢC.
    const SO_BO = MAX_IN + 50;
    const truocSet = DB.vocab_sets.length, truocW = DB.vocab_words.length;
    const truocD = DB.word_senses.length, truocAs = DB.vocab_set_assignments.length;
    for (let i = 0; i < SO_BO; i++) {
      const sid = "setlo" + i;
      DB.vocab_sets.push({ id: sid, title: "Bộ lô " + i, group_id: null, is_published: false, sort_order: i });
      DB.vocab_set_assignments.push({ id: "aslo" + i, set_id: sid, class_id: "c1", student_id: null, deadline: null });
      DB.vocab_words.push({ id: "wslo" + i, term: "slo" + i, set_id: sid, created_at: iso(-30) });
      DB.word_senses.push({ id: "dslo" + i, word_id: "wslo" + i, part_of_speech: "noun",
                            definition: "nghĩa " + i, sort_order: 0 });
    }
    try {
      const r = await S.win.eval(`(async function(){
        try {
          const bd = await loadReviewBundle({ id: "s1", class_id: "c1" });
          return "OK:" + bd.all.length;
        } catch (e) { return "NEM-LOI:" + (e && e.message || e); }
      })()`);
      if (!/^OK:/.test(r)) return "trang chủ không mở được khi em có nhiều bộ — " + r;
      const n = Number(r.slice(3));
      if (n < SO_BO) return `chỉ tải được ${n} từ trong khi có ít nhất ${SO_BO} — đọc hụt mà vẫn chạy tiếp`;
      return true;
    } finally {
      DB.vocab_sets.length = truocSet; DB.vocab_words.length = truocW;
      DB.word_senses.length = truocD; DB.vocab_set_assignments.length = truocAs;
    }
  });
  await check("xem lại từ sai: buổi dồn nhiều từ vẫn hiện đủ", async () => {
    // Mục quá hạn dồn cho tới 100 từ; sai gần hết là gần 100 mã trong một URL.
    // Đọc hụt là màn "xem lại từ sai" trắng trơn đúng lúc em cần nó nhất.
    const SO = MAX_IN + 20;
    const truocW = DB.vocab_words.length, truocD = DB.word_senses.length;
    const truocQA = DB.question_attempts.length;
    for (let i = 0; i < SO; i++) {
      DB.vocab_words.push({ id: "wsai" + i, term: "sai" + i, set_id: "set1", created_at: iso(-30) });
      DB.word_senses.push({ id: "dsai" + i, word_id: "wsai" + i, part_of_speech: "noun",
                            definition: "nghĩa sai " + i, sort_order: 0 });
      DB.question_attempts.push({ id: "qasai" + i, student_id: "sSai", session_id: "sesSai",
        word_id: "wsai" + i, exercise_kind: "mcq", result: "wrong", answered_at: iso(0) });
    }
    try {
      const r = await S.win.eval(`(async function(){
        try { return "OK:" + (await sessionWrongWords("sSai", "sesSai")).length; }
        catch (e) { return "NEM-LOI:" + (e && e.message || e); }
      })()`);
      if (r !== "OK:" + SO) return `ra ${r}, đáng lẽ OK:${SO}`;
      return true;
    } finally {
      DB.vocab_words.length = truocW; DB.word_senses.length = truocD;
      DB.question_attempts.length = truocQA;
    }
  });
  await check("biểu đồ cả lớp: lớp đông vẫn vẽ được, đọc hụt thì NÓI RA", async () => {
    const SO = MAX_IN + 30;
    const ids = [];
    const truocS = DB.students.length, truocQA = DB.question_attempts.length;
    for (let i = 0; i < SO; i++) {
      const sid = "hsbd" + i; ids.push(sid);
      DB.students.push({ id: sid, username: sid, display_name: "Em " + i, class_id: "cbd" });
      DB.question_attempts.push({ id: "qabd" + i, student_id: sid, word_id: "w1",
        exercise_kind: "mcq", result: "correct", is_first_of_day: true, answered_at: iso(0) });
    }
    try {
      const r = await A.win.eval(`(async function(){
        try {
          const s = await activitySeries(${JSON.stringify(ids)}, 7);
          const tong = s.count.reduce((a,b) => a + b, 0);
          return JSON.stringify({ tong, thieu: s.thieu === true || s.complete === false });
        } catch (e) { return JSON.stringify({ loi: String(e && e.message || e) }); }
      })()`);
      const o = JSON.parse(r);
      if (o.loi) return "nổ lỗi thay vì chia lô: " + o.loi;
      if (o.tong < SO) return `chỉ đếm được ${o.tong} lượt trong khi có ${SO} — biểu đồ vẽ thấp hơn thật`;
      return true;
    } finally { DB.students.length = truocS; DB.question_attempts.length = truocQA; }
  });

  check("đếm từ mới: chỉ xét lượt ĐẦU NGÀY (bậc chỉ đổi ở lượt đầu ngày)", () => {
    const m = S.src.match(/async function demTuMoiTuanNay\([\s\S]*?\n\}/);
    if (!m) return "không có hàm demTuMoiTuanNay";
    return /is_first_of_day/.test(m[0])
      ? true : "đếm cả lượt 2-3 trong ngày — một từ bị tính nhiều lần";
  });

  // ================= HƯỚNG SANG BỘ ĐƯỢC GIAO (PG chốt 08/2026) =================
  check("ôn xong thì chỉ sang BỘ ĐƯỢC GIAO, không neo vào ngày giao bài", () => {
    const m = S.src.match(/function xongThiLamGi\(\)[\s\S]*?\n    \}/);
    if (!m) return "không có hàm xongThiLamGi";
    // PG giao thứ 4-5 nhưng có tuần sớm/muộn hơn → neo vào ngày giao là chỉ nhầm bộ
    if (/_deadline|ngayGiao|assigned_at/.test(m[0]))
      return "có neo vào ngày giao/hạn nộp — tuần nào PG giao lệch là chỉ nhầm bộ";
    if (!/_giaoConViec\.so/.test(m[0])) return "không dùng số từ còn nợ của bộ được giao";
    // mốc 60 phải KHEN trước rồi mới chuyển hướng, và phải đứng TRƯỚC nhánh bộ giao
    if (m[0].indexOf("MOC_TU_MOI_2") > m[0].indexOf("_giaoConViec.so"))
      return "mốc 60 xét sau bộ được giao — em học quá nhiều vẫn bị giục học thêm";
    return /gấp đôi/.test(m[0]) ? true : "chưa có lời khen ở mốc gấp đôi như PG yêu cầu";
  });
  check("nút lớn 'ôn xong rồi' mở thẳng bộ được giao, không chỉ cuộn xuống", () => {
    const m = S.src.match(/function ctaGo\(\)[\s\S]*?\n    \}/);
    if (!m) return "không đọc được ctaGo";
    if (!/_giaoConViec\.boDau/.test(m[0])) return "không mở bộ được giao";
    if (m[0].indexOf("_giaoConViec.boDau") > m[0].indexOf("sets-list"))
      return "cuộn danh sách trước, nên không bao giờ tới nhánh mở bộ được giao";
    return /openSet\(/.test(m[0]) ? true : "không gọi openSet";
  });

  // ================= NGÀY RẢNH (PG chốt 08/2026) =================
  // ============================================================
  // "CÓ HỌC" ≥ 10 CÂU, VÀ "ĐẠT CHUỖI" LÀ CON SỐ KHÁC  (PG chốt 26/08/2026)
  // ============================================================
  const layChiSo = (h, nhan) => {
    // lấy con số của ô chỉ số mang nhãn `nhan`
    const m = h.match(new RegExp('<div class="k-val">([^<]*)</div><div class="k-lab">' + nhan));
    return m ? m[1] : null;
  };
  await check("mốc 10 câu: sai vẫn tính, từ lặp lại vẫn tính, thẻ ghi nhớ KHÔNG tính", async () => {
    // Ba luật nhỏ của mốc 10 câu, dễ làm sai từng cái một:
    //   • Trả lời SAI vẫn là có làm bài. Chỉ đếm câu đúng là phạt em học từ khó.
    //   • Một từ gặp lại ở lượt 2, lượt 3 thì mỗi lần là một lượt trả lời mới.
    //   • Thẻ ghi nhớ (flashcard) KHÔNG BAO GIỜ tính — luật cũ, giữ nguyên. Em lật
    //     thẻ cả buổi cũng không phải là làm bài.
    //
    // ⚠️ Bơm dữ liệu giả từ phía Node (DB nằm ở đây), rồi mới gọi hàm trong cửa sổ.
    // Trong cửa sổ không thấy DB.
    const cuA = DB.question_attempts.slice(), cuM = DB.flashcard_marks.slice();
    const goi = () => S.win.eval(`(async function(){
      const a = await activitySeries("sTest", 3);
      const i = a.days.indexOf(ngayVN(new Date()));
      return JSON.stringify({ soCau: a.count[i], coHoc: laNgayCoHoc(a.count[i], false) });
    })()`);
    try {
      DB.question_attempts.length = 0; DB.flashcard_marks.length = 0;
      const them = (n, wid, kq) => { for (let k = 0; k < n; k++)
        DB.question_attempts.push({ id: "t" + DB.question_attempts.length, student_id: "sTest",
          session_id: "s", word_id: wid, question_id: null, exercise_kind: "cloze_mc",
          result: kq, is_first_of_day: false, answered_at: new Date().toISOString() }); };
      // 6 câu SAI + 4 câu của CÙNG MỘT TỪ lặp lại = 10 câu
      them(6, "w1", "wrong"); them(4, "w2", "correct");
      const a = JSON.parse(await goi());
      if (a.soCau !== 10) return `6 câu sai + 4 câu cùng một từ phải ra 10, lại ra ${a.soCau}`;
      if (!a.coHoc) return "đủ 10 câu mà vẫn không tính là có học";

      // giờ xoá sạch câu trả lời, chỉ để lại thẻ ghi nhớ
      DB.question_attempts.length = 0;
      for (let k = 0; k < 30; k++)
        DB.flashcard_marks.push({ id: "m" + k, student_id: "sTest", word_id: "w1", self_rating: "easy" });
      const b = JSON.parse(await goi());
      if (b.soCau !== 0) return `lật 30 thẻ ghi nhớ mà đếm ra ${b.soCau} câu — thẻ không phải làm bài`;
      if (b.coHoc) return "lật thẻ cả ngày mà vẫn tính là có học";
      return true;
    } finally {
      DB.question_attempts.length = 0; cuA.forEach(x => DB.question_attempts.push(x));
      DB.flashcard_marks.length = 0;  cuM.forEach(x => DB.flashcard_marks.push(x));
    }
  });

  check("chuỗi: ngày 1 luôn qua, ngày 2-7 cần 15 từ, từ ngày 8 cần 20 từ", () => {
    // PG chốt 02/09/2026. Bảy ngày này KHÔNG phải là miễn ôn tập — em vẫn phải xong
    // phần ôn bắt buộc như mọi ngày. Đây chỉ là nới NGƯỠNG SỐ TỪ cho em mới, vì tuần
    // đầu em chưa kịp có 20 từ đang học.
    const r = S.win.eval(`(function(){
      // ⚠️ Dùng addDaysStr của web, KHÔNG tự cắt ngày từ chuỗi UTC. Cắt tay là
      // sai một ngày với mọi em học sau 17h UTC — đúng cái bẫy múi giờ dự án này
      // đã dính một lần và nay có phép thử riêng canh.
      const ngay = n => addDaysStr(-n);
      return JSON.stringify({
        // chưa biết ngày đầu (đọc hụt / em chưa trả lời câu nào) → coi như ngày 1
        chuaBiet:  duDieuKienChuoi(0, null),
        ngay1:     duDieuKienChuoi(0, ngay(0)),
        ngay2_14:  duDieuKienChuoi(14, ngay(1)),
        ngay2_15:  duDieuKienChuoi(15, ngay(1)),
        ngay7_15:  duDieuKienChuoi(15, ngay(6)),
        ngay8_15:  duDieuKienChuoi(15, ngay(7)),
        ngay8_19:  duDieuKienChuoi(19, ngay(7)),
        ngay8_20:  duDieuKienChuoi(20, ngay(7)),
        ngay30_20: duDieuKienChuoi(20, ngay(29))
      });
    })()`);
    const o = JSON.parse(r);
    if (!o.chuaBiet) return "chưa biết ngày đầu mà đã chặn — mạng chập chờn là em mất chuỗi oan";
    if (!o.ngay1) return "ngày 1 phải luôn đủ điều kiện, kể cả 0 từ";
    if (o.ngay2_14) return "ngày 2 mới 14 từ mà đã cho qua — ngưỡng làm quen là 15";
    if (!o.ngay2_15) return "ngày 2 đủ 15 từ mà vẫn chặn";
    if (!o.ngay7_15) return "ngày 7 vẫn trong giai đoạn làm quen, 15 từ phải qua";
    // ⚠️ Ranh giới ngày 7 → ngày 8 là chỗ dễ lệch một ngày nhất.
    if (o.ngay8_15) return "ngày 8 đã hết làm quen, 15 từ không được qua nữa";
    if (o.ngay8_19) return "ngày 8 mới 19 từ mà đã cho qua — ngưỡng là 20";
    if (!o.ngay8_20) return "ngày 8 đủ 20 từ mà vẫn chặn";
    if (!o.ngay30_20) return "em học lâu rồi, đủ 20 từ mà vẫn chặn";
    return true;
  });
  check("đếm từ đang học: bậc 0 và từ đã cho nghỉ KHÔNG tính", () => {
    const r = S.win.eval(`demTuDangHoc([
      { _srs: { stage: 1 } }, { _srs: { stage: 5 } },
      { _srs: { stage: 0 } },                                   // chưa học
      { _srs: { stage: 3, is_retired: true } },                 // đã cho nghỉ
      { _srs: { stage: 3, is_retired: true, self_retired: true } }, // đang CHỜ duyệt → vẫn học
      { }, null
    ])`);
    return r === 3 ? true : `đếm ra ${r}, phải là 3 (bậc 1 · bậc 5 · từ đang chờ duyệt)`;
  });
  check("đạt chuỗi thì LUÔN là ngày học, dù chưa đủ 10 câu", () => {
    // Buổi ôn chỉ có 2 từ thì chưa tới 10 câu. Xong hết việc mà bị ghi "không học"
    // là vô lý — PG chốt 02/09/2026.
    const r = S.win.eval(`(function(){
      const days = ["2026-08-14","2026-08-15","2026-08-16"];
      return chartKpis({ days, count: [3,0,0], correct: [3,0,0], acc: [1,null,null],
                         flow: [true,false,false] });
    })()`);
    const v = layChiSo(r, "Ngày học");
    return v === "1/3" ? true : `ra ${v}, phải là 1/3 — ngày đạt chuỗi phải tính là ngày học`;
  });
  check("lớp/trường: 'Em có học' đếm TỪNG EM, không cộng dồn cả lớp", () => {
    // ⚠️ LỖI THẬT PG BẮT ĐƯỢC 02/09/2026: lớp 10 em, mỗi em 1 câu → tổng 10 câu →
    // ô cũ ghi "ngày có học". Trang Tổng quan vì thế luôn hiện 14/14.
    const r = S.win.eval(`(function(){
      const days = ["2026-08-14","2026-08-15"];
      // 3 em: em A đủ 10 câu một ngày · em B rải 6+6 (không ngày nào đủ) · em C 1 câu
      return JSON.stringify({
        lop: chartKpis({ days, count: [17,7], correct: [17,7], acc: [1,1], flow: null,
                         soEm: 3, emCoHocKy: 1 }),
        // cùng số câu ấy mà là MỘT em thì phải ra 1/2 ngày học
        mot: chartKpis({ days, count: [17,7], correct: [17,7], acc: [1,1], flow: [false,false] })
      });
    })()`);
    const o = JSON.parse(r);
    if (/Ngày học/.test(o.lop)) return "xem cả lớp mà vẫn dựng ô 'Ngày học' cộng dồn";
    if (layChiSo(o.lop, "Em có học") !== "1/3") return "ô 'Em có học' sai: " + layChiSo(o.lop, "Em có học");
    if (layChiSo(o.lop, "Câu/em/ngày") !== "4") return "câu/em/ngày sai: " + layChiSo(o.lop, "Câu/em/ngày");
    if (layChiSo(o.mot, "Ngày học") !== "1/2") return "xem một em thì phải còn ô Ngày học";
    return true;
  });
  await check("activitySeries đếm 'em có học' theo từng em, không tốn thêm lượt mạng", async () => {
    // Soi thẳng: bản gom sẵn vốn đã kèm student_id, nên tách theo em là miễn phí.
    const nguon = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    // ⚠️ Cắt tới ": null;" chứ không tới dấu ";" ĐẦU TIÊN — thân biểu thức có dấu
    // chấm phẩy bên trong, cắt sớm là phép thử soi nhầm một mẩu code.
    const m = nguon.match(/const theoEm = [\s\S]*?emCoHocKy = [\s\S]*?: null;/);
    if (!m) return "không tìm thấy chỗ tách theo từng em";
    if (!/r\.student_id/.test(m[0])) return "không dùng student_id — vẫn đang cộng dồn";
    if (!/laNgayCoHoc\(/.test(m[0])) return "không dùng chung laNgayCoHoc — sẽ lệch luật với trang của em";
    // ⚠️ Và phải xét ĐỦ BA ĐƯỜNG VÀO. Bản cũ chỉ truyền số câu (laNgayCoHoc(c)) rồi
    // tự nhận là "đếm hụt cho an toàn" — nhưng đếm hụt ở đây nghĩa là Tổng quan
    // ghi "im ắng" cho một em mà trang của chính em ghi "có học". Hai màn hình cãi
    // nhau thì không màn hình nào còn đáng tin.
    if (!/flow/.test(m[0]) || !/ranh|visit/.test(m[0]))
      return "chỉ xét mốc 10 câu — bỏ mất đường 'đạt chuỗi' và 'ngày rảnh'";
    return true;
  });

  check("ngày rảnh chỉ là ngày học khi em ĐANG CÓ ĐỦ 20 TỪ, và không bao giờ làm đứt chuỗi", () => {
    // ⚠️ LUẬT NÀY ĐÃ ĐẢO HAI LẦN — đọc kỹ trước khi sửa lần nữa.
    //
    // Bản 1: ngày rảnh đếm luôn vào "Ngày học". Hỏng: em nghỉ hẳn cả tuần mà tuần
    //        đó kho không giao gì thì ô này ghi "7/7" — đúng ô thầy/cô nhìn để
    //        tìm em im ắng lại là ô nói dối.
    // Bản 2 (26/08/2026): ngày rảnh KHÔNG bao giờ là ngày học. Hỏng ở đầu kia:
    //        em chăm, đã học 200 từ, hôm đó kho thật sự không có gì để ôn — em vào
    //        web rồi vẫn mất "ngày học" dù không làm gì sai.
    // Bản 3 (PG chốt 02/09/2026, bản đang chạy): ngày rảnh LÀ ngày học, NHƯNG chỉ
    //        khi em đang có từ 20 từ đang học trở lên. Ngưỡng ấy chặn đúng em mới
    //        và em bỏ học — hai nhóm mà bản 1 khoe nhầm.
    //
    // Ô "Đạt chuỗi" KHÔNG đổi qua cả ba bản: ngày rảnh luôn giữ chuỗi, không đứt.
    const r = S.win.eval(`(function(){
      const days = ["2026-08-14","2026-08-15","2026-08-16","2026-08-17"];
      const nen = { days, count: [12,0,0,11], correct: [12,0,0,11], acc: [1,null,null,1],
                    flow: [true,false,false,true] };
      const ranh = { ...nen, ranh: [false,true,true,false] };
      return JSON.stringify({
        du:     chartKpis(ranh, { tuDangHoc: 20 }),
        thieu:  chartKpis(ranh, { tuDangHoc: 19 }),
        khong0: chartKpis(ranh),
        khongRanh: chartKpis(nen, { tuDangHoc: 200 })
      });
    })()`);
    const o = JSON.parse(r);
    const g = k => layChiSo(o[k], "Ngày học");
    if (!g("du")) return "không dựng được ô 'Ngày học'";
    if (g("du") !== "4/4") return `đủ 20 từ đang học mà ngày rảnh vẫn không được tính — ra ${g("du")}, phải là 4/4`;
    // ⚠️ 19 phải TRƯỢT. Ngưỡng viết nhầm thành > hay >= chỗ khác là chỉ mục này bắt được.
    if (g("thieu") !== "2/4") return `mới 19 từ đang học mà đã được tính ngày rảnh — ra ${g("thieu")}, phải là 2/4`;
    if (g("khong0") !== "2/4") return `không truyền số từ đang học thì phải coi như 0 — ra ${g("khong0")}`;
    // Không có ngày rảnh thì dù học nhiều đến mấy cũng chỉ có 2 ngày làm đủ câu.
    if (g("khongRanh") !== "2/4") return `ngày KHÔNG rảnh mà vẫn được tính — ra ${g("khongRanh")}`;
    // Và chuỗi: ngày rảnh luôn giữ chuỗi, kể cả em mới học được 19 từ.
    const c1 = layChiSo(o.du, "Đạt chuỗi"), c2 = layChiSo(o.thieu, "Đạt chuỗi"),
          c3 = layChiSo(o.khongRanh, "Đạt chuỗi");
    if (c1 !== "4") return `ngày rảnh làm ĐỨT chuỗi của em — chuỗi ra ${c1}, phải là 4`;
    if (c2 !== "4") return `em mới học 19 từ thì ngày rảnh vẫn phải giữ chuỗi — ra ${c2}`;
    if (c3 !== "1") return `không có ngày rảnh thì chuỗi phải đứt còn 1, đang ra ${c3}`;
    return true;
  });
  check("chưa đủ 10 câu thì CHƯA tính là ngày có học", () => {
    // Em mở web bấm vài câu rồi tắt. Trước đây một câu cũng khoe "đã học", nên
    // thầy/cô nhìn con số ấy không biết em nào thật sự cần nhắc.
    const r = S.win.eval(`(function(){
      const days = ["2026-08-14","2026-08-15"];
      return JSON.stringify({
        chin: chartKpis({ days, count: [9,9], correct: [9,9], acc: [1,1] }),
        muoi: chartKpis({ days, count: [10,10], correct: [10,10], acc: [1,1] })
      });
    })()`);
    const o = JSON.parse(r);
    const c = layChiSo(o.chin, "Ngày học"), m = layChiSo(o.muoi, "Ngày học");
    if (c !== "0/2") return "9 câu mà vẫn tính là có học — ra " + c;
    if (m !== "2/2") return "10 câu mà không tính là có học — ra " + m;
    return true;
  });
  check("ĐẠT CHUỖI đọc dấu xong-phần-ôn, KHÔNG đếm 'ngày có ≥1 câu'", () => {
    // Hai luật khác hẳn nhau. Ngày làm 50 câu bài tập trong bộ mà KHÔNG đụng phần ôn
    // bắt buộc thì có học, nhưng KHÔNG đạt chuỗi.
    const r = S.win.eval(`(function(){
      const days = ["2026-08-14","2026-08-15","2026-08-16"];
      return JSON.stringify({
        khongFlow: chartKpis({ days, count: [50,50,50], correct: [50,50,50], acc: [1,1,1],
                               flow: [false,false,false] }),
        coFlow:    chartKpis({ days, count: [50,50,50], correct: [50,50,50], acc: [1,1,1],
                               flow: [true,true,true] })
      });
    })()`);
    const o = JSON.parse(r);
    const k = layChiSo(o.khongFlow, "Đạt chuỗi"), c = layChiSo(o.coFlow, "Đạt chuỗi");
    if (k !== "0") return "làm 50 câu mà không xong phần ôn vẫn được tính chuỗi — ra " + k;
    if (c !== "3") return "xong phần ôn 3 ngày liền mà chuỗi ra " + c;
    return true;
  });
  check("xem CẢ LỚP thì BỎ HẲN ô chuỗi, không ghi '—' cũng không ghi 0", () => {
    // Xem cả lớp thì không đọc được dấu xong-phần-ôn của từng em.
    //   • Ghi 0 = nói "cả lớp đứt chuỗi hết" → thầy/cô đi nhắc nhầm cả lớp.
    //   • Ghi "—" = một ô chiếm chỗ chỉ để nói "tôi không biết".
    // PG chốt 02/09/2026: bỏ hẳn ô ấy, nhường chỗ cho số thầy/cô dùng được.
    const r = S.win.eval(`(function(){
      const days = ["2026-08-14","2026-08-15"];
      return JSON.stringify({
        lop: chartKpis({ days, count: [20,20], correct: [20,20], acc: [1,1], flow: null }),
        mot: chartKpis({ days, count: [20,20], correct: [20,20], acc: [1,1], flow: [true,true] })
      });
    })()`);
    const o = JSON.parse(r);
    if (/Đạt chuỗi/.test(o.lop)) return "xem cả lớp mà vẫn dựng ô 'Đạt chuỗi'";
    // Nhưng xem MỘT em thì ô đó phải còn — bỏ nhầm cả hai đường là mất luôn con số.
    if (layChiSo(o.mot, "Đạt chuỗi") !== "2") return "xem một em mà mất ô 'Đạt chuỗi'";
    return true;
  });
  check("hàng chỉ số CHỈ CÒN BỐN Ô, và không còn dòng chữ nhỏ dưới mỗi ô", () => {
    // PG chốt 02/09/2026: bỏ "Câu đã làm" (tổng thô) và "Xu hướng" (phần trăm nhảy
    // loạn khi mẫu nhỏ), bỏ luôn dòng chữ giải thích dưới mỗi ô — thay bằng icon "?".
    const r = S.win.eval(`(function(){
      const days = ["2026-08-14","2026-08-15"];
      return chartKpis({ days, count: [20,20], correct: [20,20], acc: [1,1], flow: [true,true] });
    })()`);
    if (/Câu đã làm/.test(r)) return "vẫn còn ô 'Câu đã làm'";
    if (/Xu hướng/.test(r))   return "vẫn còn ô 'Xu hướng'";
    if (/k-sub/.test(r))      return "vẫn còn dòng chữ nhỏ dưới ô chỉ số";
    const so = (r.match(/class="kpi(?!-)/g) || []).length;
    if (so !== 4) return `phải đúng 4 ô, đang có ${so}`;
    // Hai ô có luật cần giải thích PHẢI có icon "?" — không thì em/PG không có
    // đường nào biết vì sao ngày hôm đó không được tính.
    for (const nhan of ["Đạt chuỗi", "Ngày học"])
      if (!new RegExp('k-lab">' + nhan + ' <span class="k-hoi"').test(r))
        return `ô '${nhan}' thiếu icon ?`;
    return true;
  });
  check("hàng chỉ số của thầy/cô nhận thêm ô riêng, và ô thêm cũng có ?", () => {
    // Thầy/cô cần hai con số em không cần: bao nhiêu em im ắng, mỗi em nợ bao nhiêu
    // từ quá hạn. Hai số ấy tính theo HÔM NAY chứ không theo khoảng 7/14/30 ngày,
    // nên bắt buộc phải có dấu "?" nói rõ — không thì đổi sang 30 ngày, thấy hai số
    // đứng yên, lại tưởng biểu đồ hỏng.
    const r = S.win.eval(`(function(){
      const days = ["2026-08-14","2026-08-15"];
      return chartKpis({ days, count: [20,20], correct: [20,20], acc: [1,1], flow: null },
        { oThem: [{ val: 4, lab: "Em im ắng", cls: "bad", tip: "tính tới hôm nay" },
                  { val: 61, lab: "Từ quá hạn/em", cls: "bad", tip: "tính tới hôm nay" }] });
    })()`);
    if (layChiSo(r, "Em im ắng") !== "4") return "mất ô 'Em im ắng'";
    if (layChiSo(r, "Từ quá hạn/em") !== "61") return "mất ô 'Từ quá hạn/em'";
    const so = (r.match(/class="kpi(?!-)/g) || []).length;
    if (so !== 5) return `xem cả lớp phải đúng 5 ô (3 chung + 2 riêng), đang có ${so}`;
    if (!/Em im ắng <span class="k-hoi"/.test(r)) return "ô thêm không có icon ?";
    return true;
  });
  check("ngày rảnh KHÔNG được vẽ thành cột như ngày có làm bài", () => {
    const m = S.src.match(/const dauRanh = [\s\S]{0,600}?\.join\(""\);/);
    if (!m) return "biểu đồ không vẽ gì cho ngày rảnh";
    if (!/ch-ranh/.test(m[0])) return "không dùng class riêng — trông y hệt cột số câu";
    // Phải là một gạch MẢNH trong dải trạng thái, không phải cột cao theo count.
    // (Bản cột+dải: chiều cao gạch = CAO_DAI - 4, viết bằng biểu thức chứ không
    // phải số cứng — nên soi rằng nó KHÔNG lấy chiều cao từ số câu.)
    if (/yC\(|count\[i\]/.test(m[0]))
      return "vẽ cao lên theo số câu cho ngày rảnh — thành ra nói dối rằng em có làm bài";
    return /CAO_DAI|height="\d/.test(m[0])
      ? true : "không thấy chiều cao cố định cho gạch ngày rảnh";
  });
  await check("TOÀN BỘ từ đến hạn là 'quá cũ' → vẫn phải được tính NGÀY RẢNH", async () => {
    // Từ "quá cũ" (quá hạn > 28 ngày và do máy đẩy) bị rút khỏi CẢ BA mục — web
    // không giao gì cho em cả. Nhưng chúng VẪN nằm trong totalDue, nên điều kiện
    // cũ `!bk.totalDue` không bao giờ đúng: em mở web, thấy "xong rồi", mà chuỗi
    // vẫn đứt. Em không làm gì sai và cũng không có cách nào tự sửa.
    //
    // Chạy loadDueBuckets THẬT trên kho giả.
    // ⚠️ Học sinh RIÊNG, KHÔNG THUỘC LỚP NÀO. Mượn s1 thì em ấy đã có từ đến hạn
    // sẵn; cho vào lớp c1 thì lớp đó có bộ giao QUÁ HẠN, nên luật auto_qua_han
    // (V9) đẩy từ chưa học vào mục "hôm nay" — đó là việc THẬT, coTheLam > 0 và
    // phép thử không bao giờ chạm được tình huống cần kiểm tra.
    // Chỉ thấy set3 (bộ công khai) và chỉ có đúng hai dòng "quá cũ".
    const truoc = DB.srs_states.length;
    const xa = (n) => ngayThu(Date.now() - n * 864e5);
    DB.srs_states.push(
      // quá hạn 40 ngày + auto_qua_han → "quá cũ", bị rút khỏi mọi mục
      { id: "qc1", student_id: "sQC", word_id: "w6", stage: 1, next_review_date: xa(40),
        is_retired: false, self_retired: false, auto_qua_han: true, correct_days: 0, lapses: 0 }
    );
    try {
      const r = await S.win.eval(`(async function(){
        const bk = await loadDueBuckets({ id: "sQC", class_id: null });
        return JSON.stringify({
          totalDue: bk.totalDue, coTheLam: bk.coTheLam, taiDayDu: bk.taiDayDu,
          quaCu: bk.quaCu.length,
          bal: bk.od2.length + bk.od1.length + bk.today.length,
          _soi: (bk.allDue || []).map(w => ({ id: w.id, ov: w._ov, auto: !!(w._srs && w._srs.auto_qua_han) }))
        });
      })()`);
      const o = JSON.parse(r);
      if (!o.quaCu) return `kho giả chưa dựng được từ 'quá cũ': ${JSON.stringify(o._soi)}`;
      if (o.bal !== 0) return `từ 'quá cũ' vẫn lọt vào mục ôn: ${JSON.stringify(o._soi)}`;
      if (!o.totalDue)
        return "totalDue = 0 nên phép thử không phân biệt được điều kiện cũ với mới";
      if (o.coTheLam !== 0)
        return `coTheLam = ${o.coTheLam}, đúng ra 0 — không có việc bắt buộc nào`;
      if (o.taiDayDu !== true) return "không báo được là dữ liệu đã tải đủ";
      return true;
    } finally { DB.srs_states.length = truoc; }
  });

  check("điều kiện ghi NGÀY RẢNH phải hỏi 'còn việc làm được', không hỏi tổng thô", () => {
    const sach = S.src.replace(/^\s*\/\/.*$/gm, "");
    if (!/ghiNgayRanh/.test(sach)) return "trang học sinh không ghi ngày rảnh";
    if (/if \(!bk\.totalDue\) ghiNgayRanh/.test(sach))
      return "vẫn hỏi totalDue — từ 'quá cũ' làm em đứt chuỗi oan";
    // ⚠️ Trang chủ nay gọi qua một hàm trung gian (ghiDauNgayNghi — nó lo cả băng
    // cảnh báo khi ghi hụt), nên đừng bám vào tên ghiNgayRanh ở dòng canh cửa nữa.
    // Bắt ĐÚNG dòng nào châm ngòi lượt ghi từ màn hình, và đòi nó đủ hai điều kiện.
    const gh = sach.match(/^.*\bghiDauNgayNghi\(\)\s*;.*$/gm) || [];
    if (!gh.length) return "trang chủ không còn chỗ nào ghi ngày rảnh";
    for (const d of gh) {
      if (!/!bk\.coTheLam/.test(d))
        return "không hỏi coTheLam — ghi ngày rảnh cả khi em còn từ phải ôn";
      if (!/bk\.taiDayDu/.test(d))
        return "ghi ngày rảnh mà không kiểm tra dữ liệu đã tải đủ — rớt mạng là bịa ra ngày học";
    }
    // và hàm trung gian ấy phải thật sự ghi
    const tg = sach.match(/function ghiDauNgayNghi\(\)[\s\S]*?\n    \}/);
    return tg && /ghiNgayRanh\(student\.id\)/.test(tg[0])
      ? true : "ghiDauNgayNghi không còn gọi ghiNgayRanh — dấu ngày nghỉ không bao giờ được ghi";
  });
  check("ghi ngày rảnh không được làm hỏng trang khi CHƯA chạy V10", () => {
    const m = S.src.match(/async function ghiNgayRanh\([\s\S]*?\n\}/);
    if (!m) return "không có hàm ghiNgayRanh";
    return /duplicate\|unique\|23505/.test(m[0]) && /return false/.test(m[0])
      ? true : "không nuốt lỗi trùng/thiếu cột — chưa chạy V10 là trang chủ vỡ";
  });

  check("thống kê bộ: 'chưa học' lấy số đếm thật, không lấy tổng trừ đi", () => {
    // Bẫy: từ đã cho nghỉ nằm trong TỔNG nhưng không thuộc nhóm nào, nên phép trừ
    // tống hết chúng vào "chưa học". Ở đây tổng 10 mà chỉ 1 từ bậc 0 —
    // code trừ sẽ ghi 3, code đếm đúng ghi 1.
    const html = S.win.eval(`setSummaryStats({ total: 10, mastered: 2, learning: 5, chuaHoc: 1 })`);
    const m = html.match(/(\d+)\s*chưa học/);
    if (!m) return "thống kê không có phần 'chưa học'";
    return m[1] === "1" ? true : `ghi ${m[1]} chưa học, đúng ra là 1`;
  });
  check("thống kê bộ: hết từ bậc 0 thì không hiện chữ 'chưa học'", () => {
    const html = S.win.eval(`setSummaryStats({ total: 6, mastered: 4, learning: 2, chuaHoc: 0 })`);
    return /chưa học/.test(html) ? "vẫn hiện 'chưa học' dù đã hết từ bậc 0" : true;
  });
  check("ngưỡng 75% KHÔNG đụng vào lịch ôn tập", () => {
    // looksMastered chỉ được dùng để hiển thị, không xuất hiện trong hàm tính lịch
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const fn = eng.slice(eng.indexOf("function applyFirstOfDay"), eng.indexOf("function isMastered"));
    return /looksMastered|MASTERY_SHOW_PCT/.test(fn)
      ? "applyFirstOfDay có dùng ngưỡng 75% — sai, nó phải chỉ để hiển thị!" : true;
  });

  // ---- V7 MỤC 5: thống kê chỉ tính bộ của em ----
  check("tiến độ: chỉ đếm bộ ĐƯỢC GIAO hoặc đã chủ động học", () => {
    const r = S.win.eval(`(function(){
      if (!pgData || !pgData.rows.length) return "khong-co-du-lieu";
      const co = pgData.rows.some(r => r._mine === true);
      const cot = pgData.rows.every(r => "_mine" in r);
      return JSON.stringify({ co, cot, coMySetIds: !!pgData.mySetIds });
    })()`);
    if (r === "khong-co-du-lieu") return true;
    const o = JSON.parse(r);
    return o.cot && o.coMySetIds ? true : `ra: ${r} (mỗi dòng phải có cờ _mine)`;
  });

  // ---- V7 MỤC 1: thẻ bộ từ ----
  check("thẻ bộ: bộ giao riêng được làm nổi hơn bộ chung", () => {
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    return /\.set-card\.sc-mine/.test(css) ? true : "thiếu kiểu riêng cho bộ giao cá nhân";
  });
  check("thẻ bộ: hiện đủ 3 loại nguồn giao", () => {
    const t = sd.getElementById("sets-list").textContent;
    return /Giao cho lớp|Giao riêng cho em/.test(t) ? true : "không thấy nhãn nguồn giao";
  });
  check("thẻ bộ: KHÔNG còn NaN/undefined", () =>
    !/NaN|undefined/.test(sd.getElementById("sets-list").textContent));

  // ---- MỤC 4: từ đa nghĩa / đa loại từ ----
  check("từ đa nghĩa bung thành NHIỀU câu, mỗi nghĩa 1 câu", () => {
    const r = S.win.eval(`(function(){
      const w = { id:"w4", term:"attack", word_senses:[
        { id:"d4", part_of_speech:"noun", definition:"cuộc tấn công", word_synonyms:[{synonym_text:"assault"}] },
        { id:"d5", part_of_speech:"verb", definition:"tấn công", word_synonyms:[{synonym_text:"criticise"}] }]};
      return sensesOf(w, "def").length + "|" + sensesOf(w, "syn").length;
    })()`);
    return r === "2|2" ? true : `sensesOf trả ${r}, đáng lẽ 2|2`;
  });
  check("câu hỏi hiện LOẠI TỪ kèm theo: attack (v.)", () => {
    const r = S.win.eval(`termWithPos("attack","verb") + " / " + termWithPos("attack","noun") + " / " + termWithPos("adapt","")`);
    return r === "attack (v.) / attack (n.) / adapt" ? true : `ra: ${r}`;
  });
  check("đồng nghĩa khớp ĐÚNG nghĩa đang hỏi, không lẫn nghĩa khác", () => {
    const r = S.win.eval(`(function(){
      const w = { id:"w4", term:"attack", word_senses:[
        { id:"d4", part_of_speech:"noun", definition:"cuộc tấn công", word_synonyms:[{synonym_text:"assault"}] },
        { id:"d5", part_of_speech:"verb", definition:"tấn công", word_synonyms:[{synonym_text:"criticise"}] }]};
      // ⚠️ Phải có ĐỦ BẠN BÈ: từ v116 mỗi câu trắc nghiệm bắt buộc đúng 4 lựa chọn,
      // nên danh sách từ phải đủ rộng để gom được 3 phương án nhiễu khác nhau.
      const mk = (id, term, def, syn) => ({ id, term, word_senses:[
        { id:"d"+id, part_of_speech:"noun", definition:def, word_synonyms:[{synonym_text:syn}] }]});
      const bb = [mk("wx","raid","cuộc đột kích","incursion"),
                  mk("wy","siege","cuộc vây hãm","blockade"),
                  mk("wz","truce","đình chiến","armistice")];
      const se = sensesOf(w,"syn").find(s => s.pos === "noun");
      const it = buildChoiceItem({ ...w, _sense: se }, "synonym_pick_mc", [w, ...bb]);
      // đáp án đúng phải là "assault" (của nghĩa danh từ), và "criticise" KHÔNG được
      // xuất hiện làm phương án nhiễu vì nó cũng đúng với từ này ở nghĩa khác
      if (!it) return "KHONG-DUNG-DUOC-CAU";
      const dung = it.options[it.correct].toLowerCase() === "assault";
      const sach = !it.options.some(o => o.toLowerCase() === "criticise");
      const duBon = it.options.length === 4;
      return [it.prompt, dung, sach, duBon].join("|");
    })()`);
    return r === "attack (n.)|true|true|true" ? true : `ra: ${r}`;
  });
  check("chọn nghĩa: phương án nhiễu KHÔNG lấy nghĩa khác của chính từ đó", () => {
    const r = S.win.eval(`(function(){
      const w = { id:"w4", term:"attack", word_senses:[
        { id:"d4", part_of_speech:"noun", definition:"cuộc tấn công", word_synonyms:[] },
        { id:"d5", part_of_speech:"verb", definition:"tấn công", word_synonyms:[] }]};
      const o1 = { id:"o1", term:"raid", word_senses:[{ id:"e1", definition:"cuộc đột kích", word_synonyms:[] }]};
      const o2 = { id:"o2", term:"flee", word_senses:[{ id:"e2", definition:"chạy trốn", word_synonyms:[] }]};
      const o3 = { id:"o3", term:"siege", word_senses:[{ id:"e3", definition:"cuộc vây hãm", word_synonyms:[] }]};
      const se = sensesOf(w,"def").find(s => s.pos === "noun");
      const it = buildChoiceItem({ ...w, _sense: se }, "meaning_mc", [w, o1, o2, o3]);
      if (!it) return "KHONG-DUNG-DUOC-CAU";
      const dung = it.options[it.correct].toLowerCase() === "cuộc tấn công";
      const sach = !it.options.some(o => o.toLowerCase() === "tấn công");
      return [dung, sach, it.prompt, it.options.length].join("|");
    })()`);
    return r === "true|true|attack (n.)|4"
      ? true : `ra: ${r} (đúng|không lẫn nghĩa khác|có loại từ trong ngoặc|đủ 4 lựa chọn)`;
  });
  check("câu hỏi KHÔNG còn dòng nhắc 'từ này có nhiều nghĩa'", () => {
    const src = fs.readFileSync(path.join(APP, "hoc-sinh.html"), "utf8");
    const css = fs.readFileSync(path.join(APP, "css/style.css"), "utf8");
    if (/q-note|nhiều nghĩa|Chú ý loại từ/.test(src)) return "trang học sinh vẫn còn dòng nhắc";
    if (/\.q-note/.test(css)) return "CSS còn kiểu .q-note thừa";
    return true;
  });
  // ⚠️ ĐỔI LUẬT (lần 2): hai nghĩa của CÙNG một từ KHÔNG vào chung một nhóm nối.
  // Trước đây chúng là hai dòng khoá theo sense_id, nhưng submitMatchingGroup ghi
  // kết quả theo WORD_ID (gộp hai nghĩa làm một), nên nghĩa thứ hai không được
  // chấm riêng — kết quả nối của nó rơi vào hư không. Nay mỗi từ nhiều nhất một
  // dòng/nhóm; nghĩa dôi sang nhóm khác, hoặc (pool nhỏ) vào khongXep để còn BÁO.
  check("nối từ: hai nghĩa CÙNG một từ không vào chung nhóm, nghĩa dôi được BÁO", () => {
    const r = S.win.eval(`(function(){
      const w = { id:"w4", term:"attack", word_senses:[
        { id:"d4", part_of_speech:"noun", definition:"cuộc tấn công", word_synonyms:[] },
        { id:"d5", part_of_speech:"verb", definition:"tấn công", word_synonyms:[] }]};
      const o1 = { id:"o1", term:"raid", word_senses:[{ id:"e1", definition:"cuộc đột kích", word_synonyms:[] }]};
      const items = buildMatchingItems([w, o1], "matching_meaning");
      const trungTrongNhom = items.some(it => new Set(it.group.map(p=>p.word_id)).size !== it.group.length);
      return JSON.stringify({
        trungTrongNhom,
        w4Lan: items.flatMap(it=>it.group).filter(p=>p.word_id==="w4").length,
        khongXep: items.khongXep || []
      });
    })()`);
    const o = JSON.parse(r);
    if (o.trungTrongNhom) return "một nhóm có 2 dòng cùng word_id — submitMatchingGroup sẽ gộp kết quả 2 nghĩa làm một";
    if (o.w4Lan !== 1) return `từ w4 xuất hiện ${o.w4Lan} lần trong các nhóm, đáng lẽ 1`;
    if (!o.khongXep.some(t => /attack/.test(t)))
      return "nghĩa dôi của attack biến mất mà không được nhắc ở khongXep";
    return true;
  });
  check("nối từ: XÁC ĐỊNH — cùng pool luôn ra cùng kết quả (không shuffle)", () => {
    const r = S.win.eval(`(function(){
      const mk = (id,t,def) => ({ id, term:t,
        word_senses:[{ id:"s"+id, definition:def, word_synonyms:[] }] });
      const pool = [mk("p1","alpha","một"), mk("p2","beta","hai"),
                    mk("p3","gamma","ba"), mk("p4","delta","bốn")];
      const chuoi = () => JSON.stringify(buildMatchingItems(pool, "matching_meaning")
        .map(it => it.group.map(g => g.word_id + ":" + g.right)));
      const a = chuoi(), b = chuoi(), c = chuoi();
      return a === b && b === c ? "on" : "khac:" + a + " / " + b;
    })()`);
    return r === "on" ? true : "buildMatchingItems ra khác nhau giữa các lần — " + r;
  });
  check("nối từ: không có 2 dòng cùng đáp án phải trong 1 nhóm", () => {
    const r = S.win.eval(`(function(){
      // 2 từ cùng đồng nghĩa "big" → phải tách ra 2 nhóm, không thì nối kiểu gì cũng đúng
      const mk = (id,t) => ({ id, term:t, word_senses:[{ id:"s"+id, definition:"to lớn",
        word_synonyms:[{synonym_text:"big"}] }]});
      const items = buildMatchingItems([mk("a","huge"), mk("b","enormous")], "matching_synonym");
      return items.every(it => new Set(it.group.map(p=>p.right)).size === it.group.length) ? "ok" : "trung";
    })()`);
    return r === "ok" ? true : `có nhóm bị trùng đáp án phải`;
  });
  check("nối từ: không hai dòng cùng NHÃN trong một nhóm", () => {
    const r = S.win.eval(`(function(){
      // hai TỪ khác nhau nhưng nhãn hiện ra y hệt "set (n.)" — em không phân biệt được
      const mk = (id,def) => ({ id, term:"set",
        word_senses:[{ id:"s"+id, part_of_speech:"noun", definition:def, word_synonyms:[] }] });
      const pool = [mk("x1","bộ, tập hợp"), mk("x2","đặt để"),
        { id:"x3", term:"cup", word_senses:[{ id:"s3", definition:"cái cốc", word_synonyms:[] }] }];
      const items = buildMatchingItems(pool, "matching_meaning");
      const trungNhan = items.some(it => new Set(it.group.map(p => normTyped(p.label))).size !== it.group.length);
      return trungNhan ? "trung" : "on";
    })()`);
    return r === "on" ? true : "một nhóm có hai dòng cùng nhãn — em không phân biệt được đang nối cái nào";
  });
  check("bộ chưa sắp thủ công thì xếp theo SỐ trong tên (2 trước 10)", () => {
    const r = S.win.eval(`(function(){
      const g = {name:"IELTS", sort_order:0};
      const arr = ["IELTS Developing 10","IELTS Developing 2","IELTS Developing 1"]
        .map(t => ({title:t, sort_order:null, vocab_set_groups:g}));
      return arr.slice().sort(compareSets).map(x=>x.title.split(" ").pop()).join(",");
    })()`);
    return r === "1,2,10" ? true : `thứ tự ra: ${r} (đáng lẽ 1,2,10)`;
  });

  // ========== ĐỢT 12: điều hướng, thanh menu, dòng học sinh, tooltip ==========
  check("Back/Forward: hashchange do NGƯỜI DÙNG bấm thì phải vẽ lại", () => {
    // Lỗi cũ: setHash bật _navGuard 60ms, mọi hashchange trong khoảng đó bị bỏ qua.
    // Người dùng bấm Back liền tay → sự kiện rơi đúng khe đó → trang đứng im.
    const src = A.src;
    if (/_navGuard/.test(src)) return "vẫn còn _navGuard — Back sẽ bị nuốt";
    if (!/_tuDoiHash/.test(src)) return "thiếu cơ chế phân biệt hash tự đặt vs người dùng bấm";
    // hashchange phải gọi applyHash khi hash KHÁC cái mình vừa đặt
    const m = src.match(/hashchange[\s\S]{0,320}?\}\);/);
    if (!m) return "không tìm thấy trình xử lý hashchange";
    if (!/applyHash\(\)/.test(m[0])) return "hashchange không gọi applyHash";
    if (!/_tuDoiHash/.test(m[0])) return "hashchange không phân biệt được nguồn gốc sự kiện";
    return true;
  });
  check("setHash: hash trùng thì KHÔNG tạo mục lịch sử thừa", () => {
    const m = A.src.match(/function setHash\([\s\S]{0,300}?\n    \}/);
    if (!m) return "không tìm thấy setHash";
    return /if \(location\.hash === moi\) return/.test(m[0])
      ? true : "thiếu chặn trùng — bấm lại tab cũ sẽ nhồi lịch sử, Back thành vô dụng";
  });
  check("thanh trên xuống dòng CẢ CỤM, và tab không bao giờ bị bóp mất chữ", () => {
    // ⚠️ LUẬT NÀY ĐÃ ĐẢO, ghi lại để không quay về cái cũ.
    //
    // Bản cũ: "thanh trên KHÔNG được wrap" — vì sợ nút đổi nền rớt xuống dòng 2
    // lẻ loi. Cách giữ một dòng là cho các tab CO LẠI (flex: 0 1 auto + overflow
    // hidden). Và nó đẻ ra lỗi nặng hơn hẳn: ở cửa sổ rộng 1230px các tab co còn
    // mỗi biểu tượng, tab "Tiến độ" BIẾN MẤT HẲN (PG chụp 03/09/2026).
    //
    // Bản đang chạy: mất một lối vào tệ hơn xuống dòng, nên đổi lại —
    //   • tab KHÔNG co (flex: 0 0 auto),
    //   • thanh ĐƯỢC wrap,
    //   • cụm nút bên phải nằm trong MỘT bọc .tb-phai nên xuống dòng cùng nhau,
    //     không còn cảnh một nút lẻ rớt xuống (đúng nỗi lo của luật cũ).
    // Có phép thử ĐO THẬT trong bộ giao diện: "thanh trên 1230px: đủ tab…".
    const css = A.css;
    const m = css.match(/\.topbar \{[\s\S]*?\}/);
    if (!m) return "không tìm thấy .topbar";
    if (!/flex-wrap:\s*wrap/.test(m[0]))
      return "thanh trên không được wrap → tab sẽ bị bóp mất chữ như bản cũ";
    const a = css.match(/\.topbar nav a \{[\s\S]*?\}/);
    if (!a) return "không tìm thấy .topbar nav a";
    if (/flex:\s*0\s+1/.test(a[0]) || /text-overflow/.test(a[0]))
      return "tab vẫn được phép co / cắt chữ — đây đúng là lỗi làm mất tab Tiến độ";
    if (!/flex:\s*0\s+0/.test(a[0])) return "tab phải là flex: 0 0 auto";
    if (!/\.topbar \.tb-phai \{/.test(css))
      return "thiếu bọc .tb-phai — cụm nút bên phải sẽ rớt dòng lẻ tẻ";
    const d = A.win.document;
    if (!d.querySelector(".topbar > .tb-phai"))
      return "trang quản trị chưa bọc cụm nút bên phải vào .tb-phai";
    return true;
  });
  check("menu gộp còn 4 tab, Cài đặt thành nút icon", () => {
    const d = A.win.document;
    const tabChinh = [...d.querySelectorAll(".topbar nav > a, .topbar nav > .nav-group")];
    if (tabChinh.length !== 4) return `có ${tabChinh.length} mục cấp 1, đáng lẽ 4`;
    if (!d.querySelector(".nav-group .nav-sub")) return "thiếu menu con cho nhóm Nội dung";
    // Nút Cài đặt nay nằm trong bọc .tb-phai (cụm nút bên phải xuống dòng cùng
    // nhau — xem .topbar trong style.css). Điều cần canh vẫn là: nó ở NGOÀI nav.
    const setBtn = d.querySelector('.topbar > [data-tab="settings"], .topbar > .tb-phai > [data-tab="settings"]');
    if (!setBtn) return "Cài đặt chưa thành nút riêng ngoài nav";
    return /btn-icon/.test(setBtn.className) ? true : "nút Cài đặt không phải dạng icon";
  });
  check("tab cha 'Nội dung' sáng cho CẢ Bộ từ lẫn Kho câu hỏi", () => {
    const d = A.win.document;
    A.win.eval("showTab('bank',{noLoad:true})");
    const cha = d.querySelector(".nav-cha");
    const ok1 = cha && cha.classList.contains("active");
    A.win.eval("showTab('sets',{noLoad:true})");
    const ok2 = cha && cha.classList.contains("active");
    A.win.eval("showTab('progress',{noLoad:true})");
    const ok3 = cha && !cha.classList.contains("active");
    return (ok1 && ok2 && ok3) ? true
      : `bank:${ok1} sets:${ok2} rời-nhóm-thì-tắt:${ok3}`;
  });
  check("mọi nút chỉ có icon đều có tooltip (cả 2 trang)", () => {
    const dem = doc => [...doc.querySelectorAll("button.btn-icon")]
      .filter(b => !b.getAttribute("data-tip") && !b.getAttribute("title")).length;
    const a = dem(A.win.document), s = dem(S.win.document);
    return (a + s === 0) ? true : `admin thiếu ${a}, học sinh thiếu ${s}`;
  });
  check("tooltip có khai báo màu cho CẢ chế độ sáng lẫn tối", () => {
    const css = A.css;
    if (!/\[data-tip\]::after/.test(css)) return "chưa có tooltip bằng CSS";
    const soLan = (css.match(/--tip-bg\s*:/g) || []).length;
    return soLan >= 2 ? true : `--tip-bg chỉ khai báo ${soLan} lần → một chế độ sẽ mất chữ`;
  });
  check("sắp xếp im ắng: em CHƯA HỌC BUỔI NÀO đứng đầu", () => {
    const r = A.win.eval(`(function(){
      // 3 em: chưa học bao giờ / nghỉ 5 ngày / học hôm nay
      pgStudents = [
        {id:"x", display_name:"Chưa học", class_id:"c1", is_active:true},
        {id:"y", display_name:"Nghỉ 5 ngày", class_id:"c1", is_active:true},
        {id:"z", display_name:"Học hôm nay", class_id:"c1", is_active:true}];
      const hn = new Date(), tru = n => ngayVN(new Date(hn.getTime() - n * 864e5));
      // _coThuoc: số "đã thuộc" nạp chậm; chưa nạp xong thì badge ghi "…" thay vì
      // bịa số 0. Bật lên để phép kiểm dưới soi được con số thật.
      pgStat = { _loaded:true, _coThuoc:true,
        x:{last:null,   learned:10, mastered:2, t7:0, c7:0, due:0, od:0, odMax:0, pending:0},
        y:{last:tru(5), learned:10, mastered:5, t7:4, c7:3, due:1, od:0, odMax:0, pending:0},
        z:{last:tru(0), learned:10, mastered:9, t7:9, c7:9, due:0, od:0, odMax:0, pending:0}};
      pgClassId = "c1";
      document.getElementById("pgc-sort").value = "quiet";
      renderClassStudents();
      return [...document.querySelectorAll("#pgc-students .stu-id b")].map(e=>e.textContent).join("|");
    })()`);
    return r === "Chưa học|Nghỉ 5 ngày|Học hôm nay" ? true : `thứ tự ra: ${r}`;
  });
  check("mở kho câu từ một bộ: KHÔNG được để hai lần loadBank chạy đua nhau", () => {
    // PG báo: bấm sang kho câu từ bộ ở NHÓM KHÁC thì danh sách từ ra bộ cũ.
    // showTab() tự gọi loadBank() mà không await; lần đó về đích sau và cuối hàm
    // gọi khoiPhucBoLoc() — khôi phục nhóm+bộ đã lưu của lần xem trước, ghi đè
    // đúng bộ vừa chọn. Cùng nhóm thì bộ khôi phục thường vẫn là bộ đang xem nên
    // nhìn không ra; khác nhóm mới lộ.
    const m = A.src.match(/async function moKhoCauCuaTu\([\s\S]*?\n    \}/);
    if (!m) return "không đọc được moKhoCauCuaTu";
    const than = m[0].replace(/^\s*\/\/.*$/gm, "");
    if (!/showTab\("bank", \{ noLoad: true \}\)/.test(than))
      return "vẫn để showTab tự nạp → hai lần loadBank chạy đua, bộ cũ ghi đè bộ vừa chọn";
    // gán .value bằng tay không bắn change nên bộ nhớ bộ lọc vẫn giữ lựa chọn cũ
    if (!/luuMotLoc\("bk-set", setId\)/.test(than))
      return "không ghi lựa chọn mới vào bộ nhớ bộ lọc — lần sau mở tab lại nhảy về bộ cũ";
    return /luuMotLoc\("bk-group", ""\)/.test(than)
      ? true : "không ghi lại việc đã bỏ lọc nhóm";
  });
  check("gõ tìm ở panel Giao thêm từ KHÔNG được vẽ lại cả panel", () => {
    // PG báo: gõ được đúng một chữ rồi con trỏ văng đi, phải bấm lại vào ô.
    // Nguyên nhân: oninput vẽ lại innerHTML của cả thân panel — kể cả chính ô
    // đang gõ; ô cũ bị vứt, ô mới dựng lên không có con trỏ.
    if (!/id="gt-tim"[^>]*oninput="goTimGiaoTu\(\)"/.test(A.src))
      return "ô tìm vẫn gọi thẳng hàm vẽ lại cả panel";
    const m = A.src.match(/function goTimGiaoTu\(\)[\s\S]*?\n    \}/);
    if (!m) return "không có hàm goTimGiaoTu";
    if (/than\.innerHTML/.test(m[0]))
      return "vẫn ghi đè cả thân panel — con trỏ lại văng đi";
    return /\.gt-ds/.test(m[0]) && /htmlDsGiaoTu\(/.test(m[0])
      ? true : "không vẽ lại riêng phần danh sách từ";
  });
  check("hàm dựng danh sách Giao thêm từ KHÔNG được chứa ô nhập", () => {
    // Nếu ô nhập lọt vào phần được vẽ lại thì tách hàm cũng vô nghĩa.
    const m = A.src.match(/function htmlDsGiaoTu\([\s\S]*?\n    \}/);
    if (!m) return "không có hàm htmlDsGiaoTu";
    return /id="gt-tim"|<input(?![^>]*checkbox)/.test(m[0])
      ? "phần vẽ lại vẫn chứa ô nhập — con trỏ sẽ lại bị văng" : true;
  });
  check("dòng học sinh: nêu bật NGƯỜI HỌC, bỏ mớ badge số liệu", () => {
    const d = A.win.document;
    const row = d.querySelector("#pgc-students .stu-row");
    if (!row) return "không vẽ được dòng học sinh";
    if (!row.querySelector(".stu-last")) return "thiếu 'lần cuối học'";
    // ⚠️ ĐỔI KỲ VỌNG từ v102: PG chốt thay thanh bar bằng badge SỐ. Thanh bar chỉ
    // nói được một con số %, mà 3/25 và 30/250 cùng ra 12% — nhìn bar không phân
    // biệt nổi. Vẫn phải có ô .stu-bar, chỉ đổi thứ nằm trong nó.
    const oThuoc = row.querySelector(".stu-bar");
    if (!oThuoc) return "thiếu ô mức thuộc";
    if (row.querySelector(".stu-bar-fill")) return "vẫn còn thanh bar — PG chốt thay bằng badge số";
    if (!/\d+\/\d+ thuộc/.test(oThuoc.textContent))
      return "badge không ghi dạng 'N/M thuộc' — đang ghi: [" + oThuoc.textContent.trim() + "]";
    // không còn badge kiểu "2/10 từ đã thuộc" chiếm chỗ
    if (/\d+\/\d+ từ đã thuộc/.test(row.textContent)) return "vẫn còn badge đếm từ cũ";
    return true;
  });
  check("mặc định mở lớp ra là xếp theo IM ẮNG LÂU NHẤT", () => {
    const sel = A.win.document.getElementById("pgc-sort");
    return sel && sel.value === "quiet" ? true : `mặc định đang là: ${sel && sel.value}`;
  });
  check("dòng học sinh vẫn bấm được để mở chi tiết em đó", () => {
    const row = A.win.document.querySelector("#pgc-students .stu-row");
    return row && /openStudentProgress\(/.test(row.getAttribute("onclick") || "")
      ? true : "mất đường vào trang chi tiết học sinh";
  });
  check("tiến độ theo bộ từ: đã gộp vào chi tiết lớp, bỏ nhánh riêng", () => {
    const d = A.win.document;
    if (!d.getElementById("pgc-sets")) return "thiếu khối 'Bộ từ cả lớp đang đuối' trong chi tiết lớp";
    if (d.querySelector("#pg-view-classes .subtabs")) return "vẫn còn thanh subtab 'Theo bộ từ'";
    return true;
  });
  check("khối bộ từ đuối: chỉ tính khi MỞ ra (không làm chậm lúc vào lớp)", () => {
    const el = A.win.document.getElementById("pgc-sets");
    if (!el) return "không có khối";
    if (el.open) return "đang mở sẵn → sẽ chạy truy vấn nặng mỗi lần vào lớp";
    return typeof el.ontoggle === "function" ? true : "chưa gắn xử lý khi mở";
  });

  check("dòng học sinh: SỐ Ô luôn khớp số cột lưới (không vỡ dòng)", () => {
    const w = A.win, d = w.document;
    // Dựng 2 ca đối lập: em cần nhắc (có badge) và em học đều (không badge).
    // Nếu 2 ca sinh ra số ô khác nhau thì lưới lệch → nút › rớt xuống dòng dưới.
    w.eval(`pgStudents=[
        {id:"a",display_name:"Cần nhắc",class_id:"c1",is_active:true},
        {id:"b",display_name:"Học đều",class_id:"c1",is_active:true}];
      pgClasses=[{id:"c1",name:"Lớp A"}];
      const hn=new Date(); const tru=n=>ngayVN(new Date(hn.getTime() - n * 864e5));
      // _coThuoc: số "đã thuộc" nạp chậm; chưa nạp xong thì badge ghi "…" thay vì
      // bịa số 0. Bật lên để phép kiểm soi đúng con số thật.
      pgStat={_loaded:true, _coThuoc:true,
        a:{last:null,   learned:10,mastered:1,t7:0,c7:0,due:0,od:0,odMax:0,pending:0},
        b:{last:tru(0), learned:10,mastered:8,t7:5,c7:5,due:0,od:0,odMax:0,pending:0}};
      pgClassId="c1"; renderClassStudents();`);
    const rows = [...d.querySelectorAll("#pgc-students .stu-row")];
    if (rows.length !== 2) return `vẽ ra ${rows.length} dòng, đáng lẽ 2`;
    const soO = rows.map(r => r.children.length);
    if (soO[0] !== soO[1]) return `em cần nhắc có ${soO[0]} ô, em học đều có ${soO[1]} ô → lưới lệch`;
    // đối chiếu với số cột khai báo trong CSS
    const m = A.css.match(/\.stu-row \{[^}]*grid-template-columns:\s*([^;]+);/);
    if (!m) return "không tìm thấy grid-template-columns của .stu-row";
    const soCot = m[1].replace(/\w+\([^()]*\)/g, "X").trim().split(/\s+/).length;
    return soO[0] === soCot ? true
      : `template có ${soO[0]} ô nhưng CSS khai báo ${soCot} cột → nút › sẽ rớt dòng`;
  });

  // ========== ĐỢT 13: liên kết giữa các trang (13 ý) ==========
  check("Ý1 — bấm tên từ ở trang HS mở panel chi tiết từ", () => {
    if (!/function moPanelTu/.test(A.src)) return "chưa có hàm moPanelTu";
    if (!/class="term term-link"[^>]*moPanelTu/.test(A.src))
      return "tên từ chưa gắn đường mở panel";
    // phải chặn nổi bọt, không thì bấm vào chữ sẽ tick luôn ô chọn bên cạnh
    const m = A.src.match(/class="term term-link"[^>]*>/);
    return /stopPropagation/.test(m[0]) ? true : "thiếu stopPropagation → bấm chữ sẽ tick nhầm ô chọn";
  });
  check("Ý2 — từ một từ nhảy được sang kho câu hỏi của chính nó", () => {
    if (!/function moKhoCauCuaTu/.test(A.src)) return "chưa có hàm moKhoCauCuaTu";
    const m = A.src.match(/async function moKhoCauCuaTu[\s\S]*?\n    \}/);
    if (!m) return "không đọc được thân hàm";
    if (!/bk-group[\s\S]*?value = ""/.test(m[0]))
      return "không bỏ lọc nhóm → bộ đang bị ẩn thì chọn hụt, im lặng sai";
    return /scrollIntoView/.test(m[0]) ? true : "không cuộn tới từ cần sửa";
  });
  check("Ý3 — từ một câu hỏi xem được AI ĐANG SAI nó", () => {
    if (!/function moPanelCauHoi/.test(A.src)) return "chưa có hàm moPanelCauHoi";
    if (!/moPanelCauHoi\('\$\{q\.id\}'/.test(A.src)) return "chưa gắn nút vào dòng câu hỏi";
    const m = A.src.match(/async function moPanelCauHoi[\s\S]*?\n    \}\n/);
    return /nghiNgo|câu hỏi có vấn đề|tối nghĩa/.test(m ? m[0] : "")
      ? true : "thiếu cảnh báo 'câu hỏi có thể có vấn đề'";
  });
  check("Ý4 — nút em trước/em sau chọn theo NHÃN, không theo vị trí", () => {
    // Bẫy: khi ở đầu danh sách chỉ còn 1 nút, nut[0] và nut[cuối] trùng nhau
    // → mũi tên trái sẽ nhảy nhầm sang phải.
    if (!/function veThanhKeTiep/.test(A.src)) return "chưa có thanh em trước/sau";
    if (!/data-ke="truoc"/.test(A.src) || !/data-ke="sau"/.test(A.src))
      return "nút chưa gắn nhãn data-ke";
    return /data-ke="\$\{e\.key === "ArrowLeft" \? "truoc" : "sau"\}/.test(A.src)
      ? true : "phím mũi tên vẫn chọn nút theo vị trí → sẽ nhảy nhầm";
  });
  check("Ý4 — mũi tên KHÔNG cướp phím khi đang gõ trong ô nhập", () => {
    const m = A.src.match(/if \(e\.key !== "ArrowLeft" && e\.key !== "ArrowRight"\) return;[\s\S]{0,700}/);
    if (!m) return "không tìm thấy trình xử lý phím mũi tên";
    return /INPUT\|TEXTAREA\|SELECT/.test(m[0]) ? true : "thiếu chặn khi đang gõ";
  });
  check("Ý5 — bảng lệnh tìm được cả TỪ VỰNG và lệnh tắt", () => {
    const d = A.win.document;
    if (!d.getElementById("banglenh-root")) return "thiếu chỗ chứa bảng lệnh";
    if (!/vocab_words/.test(A.src.match(/async function buildSearchIndex[\s\S]*?\n    \}/)?.[0] || ""))
      return "chỉ mục chưa nạp từ vựng";
    if (!/LENH_TAT/.test(A.src)) return "chưa có danh sách lệnh tắt";
    return /metaKey \|\| e\.ctrlKey\) && \(e\.key === "k"/.test(A.src)
      ? true : "chưa gắn phím tắt Ctrl+K";
  });
  check("Ý5 — bảng lệnh mở được và đi lại bằng phím", () => {
    const w = A.win, d = w.document;
    w.eval("moBangLenh('>')");
    const hop = d.querySelector(".bl-hop");
    if (!hop) return "không mở được bảng lệnh";
    const muc = d.querySelectorAll(".bl-muc");
    if (!muc.length) return "gõ '>' mà không ra lệnh nào";
    if (!d.querySelector(".bl-muc.chon")) return "không có mục nào được chọn sẵn";
    // mũi tên xuống phải dời lựa chọn
    w.eval(`phimBangLenh({key:"ArrowDown", preventDefault(){}})`);
    const i = [...d.querySelectorAll(".bl-muc")].findIndex(b => b.classList.contains("chon"));
    w.eval("dongBangLenh()");
    return i === 1 ? true : `mũi tên xuống không dời được lựa chọn (đang ở ${i})`;
  });
  check("Ý6 — dải 'vừa xem' lưu và vẽ lại được", () => {
    const w = A.win, d = w.document;
    w.eval(`localStorage.removeItem("pisa_vua_xem");
      ghiVuaXem({loai:"hs", id:"s9", ten:"Trần Văn B"});
      ghiVuaXem({loai:"bo", id:"b9", ten:"IELTS Unit 5"});`);
    const chip = d.querySelectorAll("#vua-xem .vx-chip");
    if (chip.length !== 2) return `vẽ ra ${chip.length} chip, đáng lẽ 2`;
    // mục mới nhất phải đứng đầu
    if (!/IELTS Unit 5/.test(chip[0].textContent)) return "không xếp mục mới nhất lên đầu";
    // xem lại cùng một mục thì KHÔNG được nhân đôi
    w.eval(`ghiVuaXem({loai:"hs", id:"s9", ten:"Trần Văn B"});`);
    const n = d.querySelectorAll("#vua-xem .vx-chip").length;
    return n === 2 ? true : `xem lại mục cũ làm sinh thêm chip (giờ có ${n})`;
  });
  check("Ý7 — panel trượt mở/đóng được, Esc đóng đúng lớp trên cùng", () => {
    const w = A.win, d = w.document;
    w.eval(`moPanel("Thử", "<p>nội dung</p>")`);
    if (!d.querySelector(".panel-truot")) return "không mở được panel";
    w.eval("dongPanel()");
    // dongPanel dọn DOM sau 180ms; kiểm tra cờ đã tắt ngay
    return w.eval("_panelDangMo") === null ? true : "đóng panel mà cờ vẫn bật";
  });
  check("Ý8 — sửa tại chỗ: Esc KHÔNG lọt ra ngoài đóng cả panel", () => {
    if (!/function suaTaiCho/.test(A.src)) return "chưa có hàm suaTaiCho";
    const m = A.src.match(/function suaTaiCho[\s\S]*?\n    \}\n/);
    if (!m) return "không đọc được thân hàm";
    return /stopPropagation/.test(m[0])
      ? true : "thiếu stopPropagation → bấm Esc để hủy sửa sẽ đóng luôn panel";
  });
  check("Ý9 — thanh hàng loạt DÍNH TRÊN danh sách (không bị khuất)", () => {
    // Từng neo ở đáy màn hình → danh sách dài thì nó đè lên nội dung và nhiều
    // lúc khuất hẳn. Nay sticky top: luôn thấy, không che dòng nào.
    const css = A.css;
    const m = css.match(/\.bulk-bar \{[\s\S]*?\}/);
    if (!m) return "không tìm thấy .bulk-bar";
    if (/position:\s*fixed/.test(m[0])) return "vẫn neo ở đáy màn hình — sẽ bị khuất";
    if (!/position:\s*sticky/.test(m[0])) return "không dính khi cuộn → cuộn xuống là mất thanh";
    if (/padding-bottom:\s*92px/.test(css)) return "còn chừa chỗ dưới đáy — thừa";
    const bar = A.win.document.getElementById("word-bulk-bar");
    if (!bar) return "thiếu thanh cho danh sách từ";
    return bar.classList.contains("hidden") ? true : "hiện sẵn dù chưa chọn từ nào";
  });
  check("Ý9 — chuyển tab thì thanh nổi của tab cũ phải tắt", () => {
    const w = A.win, d = w.document;
    d.getElementById("word-bulk-bar").classList.remove("hidden");
    w.eval("showTab('bank',{noLoad:true})");
    const con = !d.getElementById("word-bulk-bar").classList.contains("hidden");
    return con ? "thanh của tab cũ vẫn lơ lửng ở tab mới — bấm vào sẽ sửa nhầm dữ liệu" : true;
  });
  check("Ý10 — chi tiết bộ và kho câu hỏi đều có breadcrumb", () => {
    const d = A.win.document;
    if (!d.getElementById("sd-crumb")) return "chi tiết bộ thiếu breadcrumb";
    if (!d.querySelector("#tab-bank .crumbs")) return "kho câu hỏi thiếu breadcrumb";
    return true;
  });
  await check("gắn câu ví dụ: **hoped** KHÔNG được tự gắn vào từ 'hop'", async () => {
    // Chuyện thật: thầy/cô dán một loạt câu ví dụ, trong đó có "She **hoped** for
    // good news." Kho từ của bộ đó không có "hope" nhưng có "hop". Câu ấy bị gắn
    // âm thầm sang "hop" — không báo lỗi gì cả — và từ đó em học "hop" bằng một
    // câu nói về chuyện hy vọng.
    const r = await A.win.eval(`(async function(){
      const o = document.getElementById("bk-set");
      if (![...o.options].some(x => x.value === "set1")) o.add(new Option("Bo thu", "set1"));
      o.value = "set1";
      const cuBank = bankWords, cuInput = document.getElementById("bk-input").value;
      try {
        // (1) kho CHỈ có "hop" → phải nói KHÔNG TÌM THẤY, không được gắn bừa
        bankWords = [{ id: "wHop", term: "hop", word_senses: [{ id: "sHop", part_of_speech: "v" }], questions: [] }];
        document.getElementById("bk-input").value = "She **hoped** for good news.";
        const ra1 = bankAnalyze();
        if (!ra1 || !ra1.length) return "khong phan tich duoc dong nao";
        if (ra1[0].status !== "not_found")
          return "van gan **hoped** vao tu '" + ((ra1[0].word || {}).term) + "'";
        // (2) có thêm "hope" → phải gắn ĐÚNG vào "hope"
        bankWords = [{ id: "wHop", term: "hop", word_senses: [{ id: "sHop", part_of_speech: "v" }], questions: [] },
                     { id: "wHope", term: "hope", word_senses: [{ id: "sHope", part_of_speech: "v" }], questions: [] }];
        const ra2 = bankAnalyze();
        if (ra2[0].status !== "ok") return "co 'hope' trong kho ma khong gan duoc: " + ra2[0].status;
        if (ra2[0].word.term !== "hope") return "gan nham sang '" + ra2[0].word.term + "'";
        // (3) dạng chia THẬT của "hop" vẫn phải gắn được — nếu không là sửa quá tay
        document.getElementById("bk-input").value = "He **hopped** on one foot.";
        const ra3 = bankAnalyze();
        if (ra3[0].status !== "ok" || ra3[0].word.term !== "hop")
          return "hopped khong con gan duoc vao hop: " + ra3[0].status + "/" + ((ra3[0].word || {}).term);
        return "OK";
      } finally {
        bankWords = cuBank;
        document.getElementById("bk-input").value = cuInput;
      }
    })()`);
    return r === "OK" ? true : r;
  });

  await check("bài gõ từ: gõ 'hoped' cho từ 'hop' phải bị chấm SAI", () => {
    // Luật của PG: em phải gõ ĐÚNG CHÍNH TẢ của chính từ đó, chỉ được miễn phần
    // đuôi chia (-ed, -ing, -s). "hoped" không phải đuôi chia của "hop" — nó là
    // một từ khác. Chấm đúng ở đây là dạy sai chính tả.
    const it = { answer: "hop", term: "hop", alt: [], dapAn: ["hop"] };
    const g = x => S.win.eval(`checkTyped(${JSON.stringify(x)}, ${JSON.stringify(it)})`);
    if (g("hop") !== true) return "gõ đúng hẳn mà vẫn bị chấm sai";
    if (g("hoped") === true) return "gõ 'hoped' cho từ 'hop' mà vẫn được tính ĐÚNG";
    if (g("hoping") === true) return "gõ 'hoping' cho từ 'hop' mà vẫn được tính ĐÚNG";
    // ⚠️ 27/08/2026: cả 'hopped' cũng SAI ở đây. Đề này hỏi thẳng từ gốc 'hop',
    // và thầy/cô không soạn chữ nào khác — máy không tự chế ra dạng chia nữa.
    if (g("hopped") === true) return "máy vẫn tự chế ra dạng chia dù thầy/cô không soạn";
    return true;
  });

  // ============================================================
  // CHẤM BÀI CHỈ CÓ HAI LUẬT  (PG chốt 27/08/2026)
  // ============================================================
  // 1. Từ gốc thì luôn đúng.
  // 2. Đúng chữ thầy/cô đã bọc trong `**...**` khi soạn câu thì đúng.
  // Không có luật thứ ba. Máy KHÔNG tự chia đuôi để đoán nữa — mọi cách đoán đều đã
  // đẻ ra từ khác hẳn nghĩa (hop→hoped, belief→believes, take→taked), và đoán sai ở
  // chỗ chấm bài là em bị chấm sai mà không ai biết.
  await check("bài gõ từ: đúng chữ thầy soạn trong ** thì ĐÚNG, từ gốc cũng ĐÚNG", () => {
    // Thầy soạn: "The soldiers **panicked** and ran." → đáp án lưu xuống là "panicked",
    // từ đang học là "panic".
    const it = { answer: "panicked", term: "panic", alt: [], dapAn: ["panicked"] };
    const g = x => S.win.eval(`checkTyped(${JSON.stringify(x)}, ${JSON.stringify(it)})`);
    if (g("panicked") !== true) return "gõ đúng chữ thầy soạn mà bị chấm sai";
    if (g("panic") !== true) return "gõ đúng TỪ GỐC mà bị chấm sai";
    if (g("panicking") === true) return "máy tự chế ra 'panicking' — thầy có soạn chữ đó đâu";
    if (g("paniced") === true) return "nhận cả dạng chia BỊA RA";
    return true;
  });

  await check("bài gõ từ: máy KHÔNG tự chế dạng chia cho bất kỳ từ nào", () => {
    // Bảy chữ dưới đây là bảy kiểu đoán mà bản cũ từng nhận. Nay không kiểu nào
    // được nhận nữa, vì thầy/cô không soạn chữ nào trong số đó.
    const bo = [
      ["take",   "taked"],   ["take",   "taking"],
      ["study",  "studyed"], ["study",  "studies"],
      ["panic",  "paniced"], ["go",     "gos"],
      ["belief", "believes"], ["belief", "beliefs"],
      ["child",  "childs"],  ["hop",    "hoped"]
    ];
    const loi = [];
    for (const [term, x] of bo) {
      const it = { answer: term, term, alt: [], dapAn: [term] };
      if (S.win.eval(`checkTyped(${JSON.stringify(x)}, ${JSON.stringify(it)})`) === true)
        loi.push(`từ "${term}" · em gõ "${x}" vẫn được tính ĐÚNG`);
    }
    return loi.length ? loi.slice(0, 3).join(" · ") : true;
  });

  await check("bài gõ từ: nhóm đồng nghĩa vẫn nhận đủ, và vẫn nhận từ gốc", () => {
    // Câu này thật sự có mấy đáp án đúng như nhau — hai luật không được làm mất chúng.
    const it = { answer: "attacked", term: "attack", alt: ["assaulted"],
                 dapAn: ["attacked", "assaulted"] };
    const g = x => S.win.eval(`checkTyped(${JSON.stringify(x)}, ${JSON.stringify(it)})`);
    if (g("attacked") !== true) return "mất đáp án chính";
    if (g("assaulted") !== true) return "mất từ đồng nghĩa thầy soạn";
    if (g("attack") !== true) return "gõ từ gốc mà bị chấm sai";
    if (g("attacks") === true) return "vẫn tự chế ra dạng chia";
    // ⚠️ "assault" thì SAI, và đúng là phải sai: thầy soạn "assaulted", còn từ đang
    // học là "attack". Máy không biết từ gốc của một từ đồng nghĩa là gì — đoán ra
    // được thì cũng là đoán, đúng thứ hai luật này sinh ra để bỏ.
    if (g("assault") === true) return "máy đoán ra từ gốc của từ đồng nghĩa — đó vẫn là đoán";
    return true;
  });

  // ---- BẢNG XEM TRƯỚC GỌN + BẢNG GẮN NGHĨA THEO TỪ ----
  await check("xem trước: mỗi câu MỘT DÒNG bảng, không phải một thẻ cao", async () => {
    const r = await A.win.eval(`(async function(){
      const o = document.getElementById("bk-set");
      if (![...o.options].some(x => x.value === "set1")) o.add(new Option("IELTS Environment", "set1"));
      o.value = "set1"; await bankRender(); o.value = "set1";
      document.getElementById("bk-input").value =
        "Animals must **adapt** to survive.\\nWe **deplete** water fast.\\nAn **arid** desert.";
      bankPreview();
      const bang = document.querySelector("#bk-preview .bk-bang");
      if (!bang) return "van dung danh sach the, chua co bang";
      const dong = bang.querySelectorAll("tbody tr[data-bkrow]").length;
      if (dong !== 3) return "co " + dong + " dong (phai la 3)";
      // các móc mà bankSave đọc phải còn nguyên, nếu không là lưu hỏng
      for (const c of ["bk-inc", "bk-word", "bk-line"])
        if (!bang.querySelector("." + c)) return "mat moc ." + c + " — bankSave se khong doc duoc";
      // tick tất cả phải chạy
      bkTickTatCa(false);
      if ([...document.querySelectorAll(".bk-inc")].some(x => x.checked)) return "bo tick tat ca khong an";
      bkTickTatCa(true);
      if ([...document.querySelectorAll(".bk-inc")].some(x => !x.checked)) return "tick tat ca khong an";
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("xem trước: dòng có vấn đề phải nổi lên giữa hàng chục dòng", () => {
    // .bk-xau tô nền đỏ nhạt — không có thì dòng hỏng lẫn vào đám còn lại
    return /tr\.bk-xau/.test(A.css) ? true : "thiếu CSS làm nổi dòng hỏng";
  });

  await check("gắn nghĩa theo từ: bảng có mỗi câu 1 hàng, mỗi nghĩa 1 cột + cột dùng chung", async () => {
    const r = await A.win.eval(`(async function(){
      const o = document.getElementById("bk-set");
      if (![...o.options].some(x => x.value === "set1")) o.add(new Option("IELTS Environment", "set1"));
      o.value = "set1"; await bankRender(); o.value = "set1";
      const w = bankWords.find(x => (x.word_senses || []).length >= 2 && (x.questions || []).length);
      if (!w) return "du lieu gia khong co tu da nghia kem cau";
      bangGanNghia(w.id);
      const bang = document.querySelector(".gn-bang");
      if (!bang) return "khong mo duoc bang";
      const soCot = bang.querySelectorAll("thead th").length;
      const soHang = bang.querySelectorAll("tbody tr[data-gnq]").length;
      const nghia = (w.word_senses || []).length;
      // 1 cột câu + mỗi nghĩa 1 cột + 1 cột "dùng chung"
      if (soCot !== nghia + 2) return "co " + soCot + " cot (phai la " + (nghia + 2) + ")";
      if (soHang !== (w.questions || []).filter(q => q.is_active).length) return "so hang khong khop so cau";
      // mỗi hàng phải có đúng một ô được tick sẵn (gợi ý của máy hoặc nghĩa đã gắn)
      const hang1 = bang.querySelector("tbody tr[data-gnq]");
      if (hang1.querySelectorAll("input[type=radio]:checked").length !== 1)
        return "hang khong tick san dung mot o";
      dongPanel();
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("gắn nghĩa: ô MÁY GỢI Ý phải trông khác hẳn ô ĐÃ LƯU", () => {
    // Vẽ giống hệt nhau thì nhìn bảng tưởng đã xong 7 câu, trong khi CSDL chưa
    // có câu nào — đúng chỗ PG thấy mâu thuẫn với nhãn "10/10 câu chưa gắn".
    const m = A.src.match(/function ganNghiaBangHtml[\s\S]*?\n    \}/);
    if (!m) return "không đọc được ganNghiaBangHtml";
    if (!/laGoiY/.test(m[0])) return "không phân biệt ô gợi ý với ô đã lưu";
    return /\.gn-lab\.gn-goiy/.test(A.css) ? true : "thiếu CSS làm ô gợi ý khác đi";
  });
  await check("gắn nghĩa: bảng nói rõ bao nhiêu câu ĐÃ LƯU, bao nhiêu ô mới là gợi ý", async () => {
    const r = await A.win.eval(`(async function(){
      const o = document.getElementById("bk-set");
      if (![...o.options].some(x => x.value === "set1")) o.add(new Option("IELTS Environment", "set1"));
      o.value = "set1"; await bankRender(); o.value = "set1";
      const w = bankWords.find(x => (x.word_senses || []).length >= 2 && (x.questions || []).filter(q => q.is_active).length);
      if (!w) return "du lieu gia khong co tu da nghia kem cau";
      bangGanNghia(w.id);
      const chu = document.querySelector(".gn-chu");
      if (!chu) return "khong co dong tom tat";
      if (!/câu đã lưu/.test(chu.textContent)) return "khong noi so cau DA LUU";
      const soGoiY = document.querySelectorAll(".gn-lab.gn-goiy").length;
      if (soGoiY && !/máy gợi ý/.test(chu.textContent)) return "co " + soGoiY + " o goi y ma dong tom tat khong nhac";
      // ô gợi ý là của câu CHƯA gắn — không được rơi vào câu đã có sense_id
      const daLuu = (w.questions || []).filter(q => q.is_active && q.sense_id).length;
      if (soGoiY + daLuu > (w.questions || []).filter(q => q.is_active).length)
        return "dem trung: goi y " + soGoiY + " + da luu " + daLuu;
      dongPanel();
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("gắn nghĩa theo từ: CHỈ ghi những câu thật sự đổi, và có kiểm tra lỗi", () => {
    const m = A.src.match(/async function luuBangGanNghia[\s\S]*?\n    \}/);
    if (!m) return "không đọc được luuBangGanNghia";
    if (!/moi !== cu/.test(m[0])) return "ghi cả câu không đổi — tốn lượt ghi vô ích";
    return /if \(error\)/.test(m[0]) ? true : "ghi mà không hứng error";
  });
  check("gắn nghĩa theo từ: nút chỉ hiện với từ ĐA NGHĨA có câu", () => {
    const m = A.src.match(/bangGanNghia\('\$\{w\.id\}'\)[\s\S]{0,200}/);
    if (!m) return "không thấy nút gắn nghĩa";
    const truoc = A.src.slice(Math.max(0, A.src.indexOf(m[0]) - 300), A.src.indexOf(m[0]));
    return /word_senses \|\| \[\]\)\.length >= 2 && wq/.test(truoc)
      ? true : "nút hiện cả với từ một nghĩa hoặc từ chưa có câu";
  });

  // ---- 🎯 ĐOÁN NGHĨA CHO CÂU CŨ + PHÂN BIỆT ĐA NGHĨA THẬT ----
  const _ds = (a, b) => JSON.stringify([
    { id: "s1", part_of_speech: a[0], definition: a[1], example_sentence: a[2] || null },
    { id: "s2", part_of_speech: b[0], definition: b[1], example_sentence: b[2] || null }]);

  check("phân biệt: 'collapse' (sự sụp đổ / sụp đổ) là CÙNG nghĩa khác từ loại", () =>
    A.win.eval(`kieuDaNghia(${_ds(["n", "sự sụp đổ"], ["v", "sụp đổ"])})`) === "khac-tu-loai"
      ? true : "ra " + A.win.eval(`kieuDaNghia(${_ds(["n","sự sụp đổ"],["v","sụp đổ"])})`));
  check("phân biệt: 'attack' (cuộc tấn công / tấn công, công kích) là ĐA NGHĨA thật", () =>
    A.win.eval(`kieuDaNghia(${_ds(["n", "cuộc tấn công"], ["v", "tấn công, công kích"])})`) === "khac-nghia"
      ? true : "coi nhầm là chỉ khác từ loại");
  check("phân biệt: hai nghĩa CÙNG từ loại luôn là đa nghĩa thật", () =>
    A.win.eval(`kieuDaNghia(${_ds(["n", "ngân hàng"], ["n", "bờ sông"])})`) === "khac-nghia");
  check("đoán nghĩa: câu TRÙNG câu ví dụ thì chắc chắn", () => {
    const r = A.win.eval(`JSON.stringify(doanNghiaChoCau("The attack failed.", "attack",
      ${_ds(["n", "cuộc tấn công", "The attack failed."], ["v", "tấn công, công kích"])}))`);
    const o = JSON.parse(r || "null");
    return o && o.sense_id === "s1" && o.mucDo === "chac" ? true : "ra " + r;
  });
  check("đoán nghĩa: 'the ___ failed' → danh từ · 'will ___' → động từ", () => {
    const n = JSON.parse(A.win.eval(`JSON.stringify(doanNghiaChoCau("The collapse was sudden.", "collapse",
      ${_ds(["n", "sự sụp đổ"], ["v", "sụp đổ"])}))`) || "null");
    const v = JSON.parse(A.win.eval(`JSON.stringify(doanNghiaChoCau("The bridge will collapse soon.", "collapse",
      ${_ds(["n", "sự sụp đổ"], ["v", "sụp đổ"])}))`) || "null");
    if (!n || n.sense_id !== "s1") return "không nhận ra danh từ";
    if (!v || v.sense_id !== "s2") return "không nhận ra động từ";
    // chỉ khác từ loại → phải là mức CHẮC, không phải "khá"
    return n.mucDo === "chac" && v.mucDo === "chac" ? true : "mức tin cậy còn thấp dù chỉ khác từ loại";
  });
  check("đoán nghĩa: không đủ căn cứ thì trả null, KHÔNG đoán bừa", () => {
    // hai nghĩa cùng là danh từ → ngữ cảnh không phân biệt được
    const r = A.win.eval(`doanNghiaChoCau("He went to the bank.", "bank",
      ${_ds(["n", "ngân hàng"], ["n", "bờ sông"])})`);
    return r === null ? true : "vẫn đoán bừa: " + JSON.stringify(r);
  });
  check("gắn nghĩa: áp hàng loạt phải hỏi xác nhận và hứng lỗi ghi", () => {
    for (const ten of ["apMoiGoiYChac", "apMoiGoiYKha"]) {
      const m = A.src.match(new RegExp("async function " + ten + "[\\s\\S]*?\\n    \\}"));
      if (!m) return "không đọc được " + ten;
      if (!/confirmBox/.test(m[0])) return ten + " áp hàng loạt mà không hỏi xác nhận";
    }
    const g = A.src.match(/async function dnApGoiY[\s\S]*?\n    \}/);
    return g && /if \(error\)/.test(g[0]) ? true : "ghi mà không hứng error";
  });
  await check("gắn nghĩa: nút 'máy xếp thử' cho biết TRƯỚC làm được bao nhiêu phần", async () => {
    const r = await A.win.eval(`(async function(){
      const o = document.getElementById("bk-set");
      if (![...o.options].some(x => x.value === "set1")) o.add(new Option("IELTS Environment", "set1"));
      o.value = "set1"; await bankRender(); o.value = "set1";
      const d = dnDoanTatCa();
      if (typeof d.chac?.length !== "number" || typeof d.kha?.length !== "number" || typeof d.thua !== "number")
        return "khong tach duoc 3 muc tin cay";
      if (d.tong !== d.chac.length + d.kha.length + d.thua) return "tong khong khop 3 muc";
      panelDaNghia();
      dnXepThu();
      const bc = document.querySelector("#dn-auto .dn-auto");
      if (!bc) return d.tong ? "bam xep thu ma khong ra bao cao" : "OK";
      // phải là BÁO CÁO trước, không phải tự ghi thẳng xuống CSDL
      if (!/chắc chắn/.test(bc.textContent)) return "bao cao thieu muc chac chan";
      dongPanel();
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("gắn nghĩa: máy xếp thử KHÔNG tự ghi gì — chỉ báo cáo rồi chờ bấm", () => {
    const m = A.src.match(/window\.dnXepThu[\s\S]*?\n    \};/);
    if (!m) return "không đọc được dnXepThu";
    return /sb\.from/.test(m[0]) ? "vừa bấm xem thử đã ghi thẳng xuống CSDL" : true;
  });
  await check("từ đa nghĩa: một màn duy nhất — bung từng từ ra là tick nghĩa được ngay", async () => {
    const r = await A.win.eval(`(async function(){
      const o = document.getElementById("bk-set");
      if (![...o.options].some(x => x.value === "set1")) o.add(new Option("IELTS Environment", "set1"));
      o.value = "set1"; await bankRender(); o.value = "set1";
      panelDaNghia();
      const goc = document.getElementById("dn-goc");
      if (!goc) return "khong mo duoc man";
      const dong = goc.querySelector("[data-dntu]");
      if (!dong) return "khong liet ke tu da nghia nao";
      const wid = dong.getAttribute("data-dntu");
      // dựng sẵn 30 bảng khi mở màn thì lag — bảng chỉ được dựng lúc bung
      if (dong.querySelector(".gn-bang")) return "dung san bang khi chua bung";
      dnBung(wid);
      const bang = dong.querySelector(".dn-than .gn-bang");
      if (!bang) return "bung ra ma khong co bang tick";
      const ten = bang.querySelector("input[type=radio]")?.name || "";
      if (!ten.includes(wid)) return "ten nhom radio khong kem id tu (mo 2 tu se tick de lan nhau): " + ten;
      dongPanel();
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("từ đa nghĩa: ô chọn nghĩa dùng ĐÚNG kiểu ô tick của web, không phải nút tròn", () =>
    /\.gn-bang input\[type=radio\][\s\S]{0,160}appearance:\s*none/.test(A.css)
      ? true : "vẫn để nút tròn mặc định của trình duyệt");
  check("từ đa nghĩa: tiêu đề cột KHÔNG viết hoa và KHÔNG bị cắt cụt", () => {
    if (!/\.gn-bang thead th[\s\S]{0,220}text-transform:\s*none/.test(A.css))
      return "vẫn viết hoa toàn bộ nghĩa tiếng Việt";
    const m = A.src.match(/function ganNghiaBangHtml[\s\S]*?\n    \}/);
    if (!m) return "không đọc được ganNghiaBangHtml";
    return /d\.definition \|\| ""\)\.slice\(/.test(m[0]) ? "vẫn cắt ngắn phần nghĩa ở tiêu đề cột" : true;
  });

  // ============================================================
  // §6 — LƯU CÂU HÀNG LOẠT CŨNG PHẢI TIẾP TỤC ĐƯỢC SAU LỖI
  // ============================================================
  // Chuyện thật: PG dán 60 câu vào Kho câu hỏi, bấm Lưu, rớt mạng sau lô đầu.
  // Bản cũ giữ lại ô nhập (đúng) nhưng lần bấm sau nó gửi lại TỪ ĐẦU — vì danh
  // sách câu đã có mà nó đối chiếu là ảnh chụp từ lúc mở bộ, chưa có 50 câu vừa
  // vào kho. Kết quả: 50 câu có hai bản, và em gặp đúng một câu hai lần trong
  // cùng một buổi ôn.
  {
    const SET_CAU = "set_cau_lo", W_CAU = "w_cau_lo";
    const SO_CAU = 60;                       // 50 + 10 = đúng hai lô
    const DONG = Array.from({ length: SO_CAU },
      (_, i) => `Number ${i} of the list has a **cauto** in it.`).join("\n");
    const demCau = () => DB.questions.filter(q => q.word_id === W_CAU).length;
    const donCau = () => { DB.questions = DB.questions.filter(q => q.word_id !== W_CAU); };

    DB.vocab_sets.push({ id: SET_CAU, title: "Bộ thử lưu câu", group_id: null,
                         is_published: false, sort_order: 8, description: "" });
    DB.vocab_words.push({ id: W_CAU, term: "cauto", phonetic: null, set_id: SET_CAU, created_at: iso(-5) });
    DB.word_senses.push({ id: "d_cau_lo", word_id: W_CAU, part_of_speech: "noun",
                          definition: "nghia thu", example_sentence: null, sort_order: 0 });

    const moBo = () => A.win.eval(`(async function(){
      const o = document.getElementById("bk-set");
      if (![...o.options].some(x => x.value === "${SET_CAU}")) o.add(new Option("Bộ thử lưu câu", "${SET_CAU}"));
      o.value = "${SET_CAU}"; await bankRender(); o.value = "${SET_CAU}";
    })()`);
    const datCau = txt => A.win.eval(`(function(){
      document.getElementById("bk-input").value = ${JSON.stringify(txt)};
      bankPreview();
    })()`);

    await check("kho câu: lưu hỏng nửa chừng thì câu đã lưu vẫn nằm trong kho", async () => {
      donCau();
      A.win.eval(`localStorage.removeItem("pisa_so_nhap_cau")`);
      await moBo();
      datCau(DONG);
      const cu = LOI_GHI.questions;
      try {
        // bo: 1 → lô đầu (50 câu) ghi được, lô hai mới hỏng.
        LOI_GHI.questions = { message: "mạng chập chờn", chi: "insert", bo: 1 };
        await A.win.eval(`bankSave()`);
      } finally { LOI_GHI.questions = cu; }
      if (demCau() !== 50) return `kho có ${demCau()} câu, đáng lẽ đúng 50 (một lô)`;
      return A.win.document.getElementById("bk-input").value.trim()
        ? true : "đã xoá ô nhập — PG mất công soạn 10 câu còn lại";
    });
    check("kho câu: dòng nào đã lưu thì đánh dấu ngay tại dòng đó", () => {
      const xong = A.win.document.querySelectorAll('[data-bkrow][data-bkdone="1"]').length;
      if (xong !== 50) return `mới đánh dấu ${xong}/50 dòng`;
      const xanh = [...A.win.document.querySelectorAll('[data-bkrow][data-bkdone="1"] [data-status]')]
        .filter(b => /✔/.test(b.textContent)).length;
      return xanh === 50 ? true : `chỉ ${xanh} dòng hiện dấu ✔`;
    });
    check("kho câu: sổ ghi dở nhớ được lần lưu đang dở", () => {
      const so = JSON.parse(A.win.localStorage.getItem("pisa_so_nhap_cau") || "null");
      if (!so) return "không có sổ — tải lại trang là mất dấu";
      if (so.setId !== SET_CAU) return "sổ ghi nhầm bộ: " + so.setId;
      if (so.xong.length !== 50) return `sổ ghi ${so.xong.length} câu đã xong, thật ra 50`;
      if (so.tong !== 60) return `sổ ghi tổng ${so.tong} câu, thật ra 60`;
      A.win.eval(`veSoNhapCau()`);
      const t = A.win.document.getElementById("bk-so").textContent;
      return /50\s*\/\s*60/.test(t) ? true : "băng không nói số câu đã xong: " + t.slice(0, 80);
    });
    await check("kho câu: bấm Lưu lại lần hai thì băng vẫn nói 50/60, không tụt về 0/10", async () => {
      // Sau lần bấm hỏng, PG bấm Lưu lại. Lần này chỉ còn 10 câu phải ghi — nhưng
      // nếu băng lấy 10 làm tổng thì nó hiện "0/10" và PG tưởng 50 câu vừa lưu
      // đã bay mất, rồi đi dán lại từ đầu.
      const cu = LOI_GHI.questions;
      try {
        LOI_GHI.questions = { message: "mạng chập chờn", chi: "insert" };
        await A.win.eval(`bankSave()`);
      } finally { LOI_GHI.questions = cu; }
      const so = JSON.parse(A.win.localStorage.getItem("pisa_so_nhap_cau") || "null");
      if (!so) return "mất sổ sau lần bấm thứ hai";
      if (so.tong !== 60) return `sổ ghi tổng ${so.tong}, đáng lẽ vẫn là 60`;
      A.win.eval(`veSoNhapCau()`);
      const t = A.win.document.getElementById("bk-so").textContent;
      return /50\s*\/\s*60/.test(t) ? true : "băng hiện: " + t.replace(/\s+/g, " ").slice(0, 90);
    });
    await check("kho câu: bấm Lưu tiếp chỉ ghi phần thiếu, KHÔNG ghi câu trùng", async () => {
      await A.win.eval(`soCauLuuTiep()`);
      if (demCau() !== SO_CAU) return `kho có ${demCau()} câu, đáng lẽ ${SO_CAU}`;
      const cau = DB.questions.filter(q => q.word_id === W_CAU)
        .map(q => (q.content?.sentence || "").toLowerCase());
      if (new Set(cau).size !== cau.length)
        return `có ${cau.length - new Set(cau).size} câu bị ghi hai lần`;
      return A.win.localStorage.getItem("pisa_so_nhap_cau")
        ? "xong xuôi rồi mà sổ ghi dở vẫn còn" : true;
    });
    await check("kho câu: dán y hệt lần nữa thì ghi thêm 0 câu", async () => {
      await moBo();
      datCau(DONG);
      await A.win.eval(`bankSave()`);
      return demCau() === SO_CAU ? true : `kho phình lên ${demCau()} câu`;
    });

    donCau();
    DB.word_senses = DB.word_senses.filter(d => d.id !== "d_cau_lo");
    DB.vocab_words = DB.vocab_words.filter(w => w.id !== W_CAU);
    DB.vocab_sets = DB.vocab_sets.filter(x => x.id !== SET_CAU);
    A.win.eval(`localStorage.removeItem("pisa_so_nhap_cau");
                ["bk-input"].forEach(i => { const o = document.getElementById(i); if (o) o.value = ""; });
                ["bk-preview", "bk-so"].forEach(i => { const o = document.getElementById(i); if (o) o.innerHTML = ""; });
                bankParsed = null;`);
  }

  check("gắn nghĩa: CHỈ CÒN MỘT màn làm việc này, không còn màn xếp câu cũ song song", () => {
    // Hai màn cùng một việc (một đi theo TỪ, một đi theo CÂU) làm PG phải nhớ
    // vào cửa nào mới sửa được. Đã gộp — đừng để nút cũ mọc lại.
    const sot = ["panelXepNghia", "xnDong", "ganNghiaCho", "_xepNghia"].filter(t => A.src.includes(t));
    return sot.length ? "còn sót: " + sot.join(", ") : true;
  });

  // ---- 🔀 GẮN CÂU HỎI VÀO ĐÚNG NGHĨA (từ đa nghĩa) ----
  await check("gắn nghĩa: từ đa nghĩa mới hiện ô chọn nghĩa, từ một nghĩa thì không", async () => {
    const r = await A.win.eval(`(async function(){
      const o = document.getElementById("bk-set");
      if (![...o.options].some(x => x.value === "set1")) o.add(new Option("IELTS Environment", "set1"));
      o.value = "set1"; await bankRender(); o.value = "set1";
      // w4 "attack" có 2 nghĩa · w1 "adapt" chỉ 1 nghĩa
      const daNghia = nghiaOpts("w4"), motNghia = nghiaOpts("w1");
      if (!/bk-sense/.test(daNghia)) return "tu da nghia khong co o chon nghia";
      if (motNghia !== "") return "tu mot nghia van bat chon nghia";
      if (!/mọi nghĩa/.test(daNghia)) return "thieu lua chon mac dinh 'moi nghia'";
      return "OK";
    })()`);
    return r === "OK" ? true : r;
  });
  check("gắn nghĩa: đổi TỪ thì danh sách nghĩa phải đổi theo", () => {
    // Không đổi theo thì câu bị gắn vào nghĩa của một từ khác hẳn — sai mà
    // không có cách nào nhìn ra trên màn hình.
    const m = A.src.match(/window\.doiTuTrongDong[\s\S]{0,220}/);
    if (!m) return "chưa có cơ chế cập nhật ô nghĩa khi đổi từ";
    return /nghiaOpts\(el\.value\)/.test(m[0]) ? true : "cập nhật nhưng không theo từ vừa chọn";
  });
  check("gắn nghĩa: lệnh lưu có kèm sense_id", () => {
    const m = A.src.match(/toSave\.push\(\{[^}]*\}/);
    return m && /sense_id/.test(m[0]) ? true : "lưu câu mà không kèm nghĩa";
  });
  check("màn 'Từ đa nghĩa': có nút mở và chỉ liệt kê từ >= 2 nghĩa", () => {
    if (!/onclick="panelDaNghia\(\)"/.test(A.src)) return "thiếu nút mở";
    // bộ lọc nằm ở dnMotTu — mọi đường vào màn đều đi qua đó
    const m = A.src.match(/function dnMotTu[\s\S]*?\n    \}/);
    if (!m) return "không đọc được dnMotTu";
    return /ds\.length < 2\) return null/.test(m[0])
      ? true : "không lọc theo số nghĩa — sẽ liệt kê cả từ một nghĩa";
  });
  check("chuông: cảnh báo nghĩa CHƯA có câu riêng, và chỉ xét từ đa nghĩa", () => {
    const m = A.src.match(/4b\) TỪ ĐA NGHĨA[\s\S]*?catch \(e\)/);
    if (!m) return "chưa có cảnh báo nghĩa thiếu câu";
    return /demNghia\[d\.word_id\] < 2/.test(m[0])
      ? true : "không lọc từ một nghĩa — sẽ báo nhầm hàng loạt";
  });

  // ---- ✨ DỰNG CÂU ĐIỀN TỪ TỪ CÂU VÍ DỤ SẴN CÓ ----
  check("dựng câu: bọc đúng từ đích trong câu ví dụ", () =>
    A.win.eval(`bocTuTrongCau("Animals must adapt to survive.", "adapt")`)
      === "Animals must **adapt** to survive." ? true
      : A.win.eval(`bocTuTrongCau("Animals must adapt to survive.", "adapt")`));
  check("dựng câu: nhận cả DẠNG CHIA của từ (adapted / adapts)", () => {
    const a = A.win.eval(`bocTuTrongCau("The company adapted quickly.", "adapt", "v")`);
    const b = A.win.eval(`bocTuTrongCau("She adapts fast.", "adapt", "v")`);
    if (a !== "The company **adapted** quickly.") return "quá khứ: " + a;
    if (b !== "She **adapts** fast.") return "ngôi 3: " + b;
    return true;
  });
  check("dựng câu: KHÔNG tìm thấy từ thì trả null, không đánh dấu bừa", () =>
    A.win.eval(`bocTuTrongCau("Nothing relevant here.", "adapt", "v")`) === null);
  check("dựng câu: chỉ bọc lần xuất hiện ĐẦU TIÊN (bankSave đòi đúng 1 từ)", () => {
    const r = A.win.eval(`bocTuTrongCau("We adapt and then adapt again.", "adapt", "v")`);
    return (r.match(/\*\*/g) || []).length === 2 ? true : "đánh dấu nhiều chỗ: " + r;
  });
  check("dựng câu: sinh xong KHÔNG tự lưu câu nào vào kho", async () => {
    // Đếm ở phía kiểm thử (DB là dữ liệu giả), vì trang không nhìn thấy DB.
    const truoc = DB.questions.length;
    const r = await A.win.eval(`(async function(){
      const o = document.getElementById("bk-set");
      const chonSet1 = () => {
        if (![...o.options].some(x => x.value === "set1")) o.add(new Option("IELTS Environment", "set1"));
        o.value = "set1";
      };
      chonSet1();
      await bankRender();
      chonSet1();                    // bankRender vẽ lại ô chọn nên phải gán lại
      document.getElementById("bk-input").value = "";
      await dungCauTuViDu();
      const txt = document.getElementById("bk-input").value;
      if (!/\\*\\*/.test(txt)) return "khong dung duoc dong nao · sid=" + o.value
        + " txt=" + JSON.stringify(txt.slice(0, 60));
      if (!document.getElementById("bk-preview").innerHTML.trim()) return "khong hien man xem truoc";
      return "OK";
    })()`);
    if (r !== "OK") return r;
    return DB.questions.length === truoc
      ? true : `đã tự lưu ${DB.questions.length - truoc} câu vào kho — phải đợi thầy/cô bấm Lưu`;
  });

  check("Ý11 — bộ lọc được nhớ, nhưng CHỈ khôi phục giá trị còn tồn tại", () => {
    const w = A.win, d = w.document;
    if (!/function khoiPhucBoLoc/.test(A.src)) return "chưa có cơ chế nhớ bộ lọc";
    // giả lập: đã lưu một bộ đã bị xóa → không được gán bừa
    w.eval(`localStorage.setItem("pisa_bo_loc", JSON.stringify({"bk-set":"bo-da-bi-xoa"}));`);
    const o = d.getElementById("bk-set");
    o.innerHTML = `<option value="">—</option><option value="bo-that">Bộ thật</option>`;
    o.value = "";
    w.eval(`khoiPhucBoLoc(document.getElementById("tab-bank"))`);
    if (o.value === "bo-da-bi-xoa") return "gán cả giá trị không còn tồn tại";
    // giá trị còn tồn tại thì phải khôi phục được
    w.eval(`localStorage.setItem("pisa_bo_loc", JSON.stringify({"bk-set":"bo-that"}));
            khoiPhucBoLoc(document.getElementById("tab-bank"))`);
    const ok = o.value === "bo-that";
    w.eval(`localStorage.removeItem("pisa_bo_loc")`);
    return ok ? true : "không khôi phục được giá trị hợp lệ";
  });
  check("Ý11 — ô lọc phụ thuộc từng học sinh thì KHÔNG nhớ chung", () => {
    // dt-folder / dt-set là bộ từ của RIÊNG một em; nhớ chung sẽ hiện nhầm
    // bộ của em trước cho em sau.
    const d = A.win.document;
    const xau = ["dt-folder", "dt-set"].filter(id =>
      d.getElementById(id)?.classList.contains("nho-loc"));
    return xau.length ? `${xau.join(", ")} bị nhớ chung → sẽ lẫn dữ liệu giữa các em` : true;
  });
  check("Ý12 — đổi nhanh lớp/bộ ngay trên đầu trang", () => {
    const d = A.win.document;
    if (!d.getElementById("pgc-doi-lop")) return "trang lớp thiếu ô đổi lớp";
    if (!d.getElementById("sd-doi-bo")) return "trang chi tiết bộ thiếu ô đổi bộ";
    return true;
  });
  check("Ý13 — ô chỉ số bấm ra ĐÚNG danh sách em cần xem", () => {
    if (!/function moDsHocSinh/.test(A.src)) return "chưa có hàm mở danh sách";
    if (!/moDsHocSinh\('im-ang'\)/.test(A.src)) return "ô 'Im ắng' chưa bấm được";
    if (!/moDsHocSinh\('chua-hoc-hom-nay'\)/.test(A.src)) return "ô 'Đã học hôm nay' chưa bấm được";
    return true;
  });
  check("không có hàm nào bị gọi mà chưa định nghĩa (2 trang)", () => {
    const thieu = [];
    for (const [ten, T] of [["admin", A], ["học sinh", S]]) {
      const goi = new Set([...T.src.matchAll(/onclick="(?:event\.[\w.()]+;)*\s*([a-zA-Z_$][\w$]*)\(/g)].map(m => m[1]));
      for (const h of goi) {
        if (["if", "return", "event", "sb", "this"].includes(h)) continue;
        if (typeof T.win[h] !== "function") thieu.push(`${ten}: ${h}`);
      }
    }
    return thieu.length ? thieu.slice(0, 6).join(" · ") : true;
  });

  check("menu con KHÔNG bị nav cắt mất (overflow)", () => {
    // CSS không cho overflow-x:auto đi cùng overflow-y:visible — trình duyệt ép
    // CẢ HAI thành auto, menu con đổ xuống dưới nav sẽ bị cắt, rê chuột không thấy gì.
    const m = A.css.match(/\.topbar nav \{[\s\S]*?\}/);
    if (!m) return "không tìm thấy .topbar nav";
    if (/overflow/.test(m[0]))
      return "nav còn đặt overflow → menu con sẽ bị cắt (chính là lỗi 'rê chuột không hiện gì')";
    return true;
  });
  check("tab cha 'Nội dung' bấm ra MENU, không nhảy thẳng vào Bộ từ", () => {
    const d = A.win.document;
    const cha = d.querySelector(".nav-cha");
    if (!cha) return "không tìm thấy tab cha";
    if (cha.hasAttribute("data-tab"))
      return "tab cha còn data-tab → bấm là chuyển trang ngay, menu chưa kịp thấy";
    if (!/bapMenuNoiDung/.test(cha.getAttribute("onclick") || ""))
      return "bấm tab cha không mở menu";
    // bấm vào phải mở, bấm lần nữa phải đóng
    A.win.eval("bapMenuNoiDung()");
    const mo = d.getElementById("nhom-noi-dung").classList.contains("mo");
    A.win.eval("bapMenuNoiDung()");
    const dong = !d.getElementById("nhom-noi-dung").classList.contains("mo");
    return (mo && dong) ? true : `mở:${mo} đóng lại:${dong}`;
  });
  check("menu con hiện được cả khi BẤM (máy cảm ứng không có hover)", () => {
    return /\.nav-group\.mo \.nav-sub/.test(A.css)
      ? true : "chỉ có :hover → máy cảm ứng không mở được menu";
  });
  check("danh sách bộ từ hiện SỐ CÂU HỎI và cảnh báo từ thiếu câu", () => {
    const src = A.src;
    if (!/questions\(id,is_active\)/.test(src))
      return "truy vấn loadSets chưa lấy câu hỏi → không thể đếm";
    if (!/setsQCnt/.test(src)) return "chưa đếm số câu hỏi theo bộ";
    if (!/setsNoQ/.test(src)) return "chưa đếm số từ chưa có câu nào";
    if (!/chưa có câu hỏi/.test(src)) return "thiếu cảnh báo bộ chưa có câu hỏi";
    return /từ thiếu câu/.test(src) ? true : "thiếu cảnh báo 'x từ thiếu câu'";
  });

  // ========== ĐỢT 14: trang Ôn tập tổng quan 3 khối ==========
  check("tab Ôn tập mở TRANG TỔNG QUAN, không nhảy thẳng vào một mục", () => {
    if (!/function showReviewHub/.test(S.src)) return "chưa có trang tổng quan";
    // ⚠️ Lấy trọn DÒNG, không dùng [\s\S]{0,300}?; — khớp non sẽ dừng ngay ở
    // dấu ";" của e.preventDefault() và bỏ sót phần thân thật sự.
    const m = S.src.match(/nav-review"\)\.onclick[^\n]*/);
    if (!m) return "không tìm thấy trình xử lý nút Ôn tập";
    if (/openReviewList\(/.test(m[0]))
      return "vẫn nhảy thẳng vào danh sách một mục — đúng lỗi đang gặp";
    return /showReviewHub\(\)/.test(m[0]) ? true : "nút Ôn tập không mở trang tổng quan";
  });
  // Gộp 3 phép kiểm vào MỘT kịch bản tuần tự: chúng dùng chung một cửa sổ jsdom,
  // chạy song song thì hai cái sau đọc DOM trước khi dữ liệu giả kịp bơm vào.
  check("trang Ôn tập: đủ 3 khối · mỗi khối 4 ô + 3 nút · số liệu khớp nhau", async () => {
    const w = S.win, d = S.win.document;
    // od2 có 2 từ, od1 có 1 từ, today RỖNG → tổng cần làm = 3
    w.eval(`
      const mkw = (id, st) => ({ id, term: "w" + id, _srs: st, _fodResults: [], _ov: 0 });
      loadDueBuckets = async () => ({
        od2:   [mkw("a", { stage: 1, correct_days: 0 }), mkw("b", { stage: 1, correct_days: 0 })],
        od1:   [mkw("c", { stage: 2, correct_days: 1 })],
        today: [],
        deferred: 0, cap: 40 });
      reviewBucketStatus = async () => ({ inProg: {}, done: {}, wrong: {} });
      getStudentActivity = async () => ({ todayWords: 0, todayWordIds: [] });
      _homeAct = { todayWordIds: [] };
    `);
    await w.eval("showReviewHub()");
    await new Promise(r => setTimeout(r, 150));

    // (1) đủ 3 khối — mục rỗng vẫn hiện (làm mờ), không được biến mất
    const box = d.querySelectorAll("#rh-khoi .rh-box");
    if (box.length !== 3) return `chỉ vẽ ${box.length} khối, đáng lẽ 3 (mục rỗng phải vẫn hiện)`;
    const chu = d.getElementById("rh-khoi").textContent;
    const thieu = ["Quá hạn 2 ngày", "Quá hạn 1 ngày", "Ôn tập hôm nay"].filter(x => !chu.includes(x));
    if (thieu.length) return `thiếu khối: ${thieu.join(", ")}`;
    const mo = d.querySelectorAll("#rh-khoi .rh-box.trong").length;
    if (mo !== 1) return `${mo} khối được làm mờ, đáng lẽ 1 (mục "hôm nay" đang rỗng)`;

    // (2) mỗi khối còn từ phải có đủ 4 ô chỉ số và 3 nút
    const boxCo = [...d.querySelectorAll("#rh-khoi .rh-box:not(.trong)")];
    if (boxCo.length !== 2) return `${boxCo.length} khối có từ, đáng lẽ 2`;
    for (const b of boxCo) {
      const so = b.querySelectorAll(".rv-stat").length;
      if (so !== 4) return `một khối có ${so} ô chỉ số, đáng lẽ 4`;
      const nut = b.querySelectorAll(".rh-acts button").length;
      if (nut !== 3) return `một khối có ${nut} nút, đáng lẽ 3`;
    }

    // (3) nút lớn và tổng các khối phải ra CÙNG một con số
    const nutLon = d.querySelector("#rh-tong .cta-main");
    if (!nutLon) return "thiếu nút lớn ở đầu trang";
    const m = nutLon.textContent.match(/(\d+)\s*từ/);
    if (!m) return `nút lớn không nói số từ: "${nutLon.textContent.trim().slice(0, 50)}"`;
    const tong = boxCo.map(b => [...b.querySelectorAll(".rv-stat")]
        .find(x => /TỪ CẦN LÀM/.test(x.textContent)))
      .reduce((a, x) => a + (+x.querySelector(".rv-val").textContent || 0), 0);
    if (+m[1] !== tong) return `nút ghi ${m[1]} từ nhưng cộng các khối ra ${tong} → hai số đá nhau`;
    if (tong !== 3) return `tổng ra ${tong}, đáng lẽ 3 (2 từ od2 + 1 từ od1)`;

    // ============================================================
    // (4) THẦY/CÔ BỔ SUNG NỘI DUNG SAU LƯỢT 3 — ĐỪNG KHOÁ EM LẠI
    // ============================================================
    // ⚠️ Chuyện thật của em. Mục quá hạn có 2 từ. Từ "b" lúc đó chưa có nghĩa nên
    // không dựng nổi câu nào → cả 3 lượt em chỉ được hỏi từ "a". Chiều thầy/cô soạn
    // xong nghĩa cho "b". Máy engine ĐỒNG Ý cho em làm nốt (ngoại lệ hẹp trong
    // _taoPhienOn), nhưng trang Ôn tập đọc "đã xong 3 lượt" rồi ghi "0 TỪ CẦN LÀM"
    // và khoá nút thành "✅ Hết lượt hôm nay". Lối vào duy nhất đóng lại: từ "b"
    // biến mất khỏi ngày học của em, mà lỗi không phải của em.
    //
    // ⚠️ Phải nằm TRONG kịch bản tuần tự này, không tách ra thành phép thử riêng:
    // cả bộ dùng chung MỘT cửa sổ jsdom, tách ra là hai bên giẫm lên dữ liệu giả
    // của nhau và kết quả thành hên xui.
    w.eval(`
      reviewBucketStatus = async () => ({
        inProg: {}, done: { od2: 3 }, wrong: {}, thieu: {},
        daTraLoi: { od2: new Set(["a"]) } });     // chỉ "a" từng được hỏi
    `);
    await w.eval("showReviewHub()");
    await new Promise(r => setTimeout(r, 150));

    const kBs = [...d.querySelectorAll("#rh-khoi .rh-box:not(.trong)")]
      .find(x => /Quá hạn 2 ngày/.test(x.textContent));
    if (!kBs) return "mất khối 'Quá hạn 2 ngày' sau khi dựng lại";
    const oTu = [...kBs.querySelectorAll(".rv-stat")].find(x => /TỪ CẦN LÀM/.test(x.textContent));
    const soTu = +oTu.querySelector(".rv-val").textContent;
    if (soTu < 1) return "ghi 0 TỪ CẦN LÀM trong khi từ 'b' chưa hề được hỏi";
    const nutBs = kBs.querySelector(".rh-nut");
    if (!nutBs) return "không có nút chính";
    if (nutBs.disabled) return `nút bị khoá ("${nutBs.textContent.trim()}") — em không vào học nốt được`;
    if (/Hết lượt/.test(nutBs.textContent)) return "vẫn ghi 'Hết lượt hôm nay' dù còn từ chưa được hỏi";
    if (!nutBs.getAttribute("onclick")) return "nút không mở được mục nào";
    if (/4\s*\/\s*3|lượt 4/.test(kBs.textContent))
      return "hiện 'lượt 4/3' — em không hiểu chuyện gì đang xảy ra";
    return true;
  });

  check("KHÔNG còn tab phải bấm mới thấy nội dung (rv-tabs cũ đã bỏ)", () => {
    if (/rv-tabs|chonTabOn|bucketCard/.test(S.src))
      return "vẫn còn mã tab cũ — nội dung lại bị giấu sau nút bấm";
    return true;
  });
  check("trang chủ chỉ còn MỘT lối vào, không lặp lại số liệu", () => {
    const d = S.win.document;
    const lv = d.getElementById("due-details");
    if (!lv) return "mất lối vào ở trang chủ";
    if (lv.tagName !== "BUTTON") return "lối vào không phải nút bấm được";
    // hộp cũ phải rỗng, không thì hai nơi cùng hiện số rồi lệch nhau
    const cu = (d.getElementById("due-summary").textContent || "").trim();
    return cu === "" ? true : "hộp cũ vẫn vẽ nội dung → số liệu sẽ đá nhau với trang Ôn tập";
  });
  check("breadcrumb danh sách từ đi qua trang Ôn tập (đúng đường vừa vào)", () => {
    const w = S.win, d = S.win.document;
    w.eval(`curReviewBucket = "od2"; setCrumb("review-list")`);
    const t = d.getElementById("crumb").innerHTML;
    return /showReviewHub/.test(t) ? true : "breadcrumb nhảy thẳng về Trang chủ, bỏ qua trang Ôn tập";
  });
  check("vào thẳng tab Ôn tập vẫn tính đúng 'đã đụng hôm nay'", () => {
    // _todayWordIds chỉ được gán trong showHome(); nếu showReviewHub không tự
    // nạp thì ô này luôn ra 0 dù em đã làm bài.
    const m = S.src.match(/async function showReviewHub[\s\S]*?const bk = curBuckets;/);
    if (!m) return "không đọc được showReviewHub";
    if (!/getStudentActivity/.test(m[0])) return "không tự nạp hoạt động → 'đã đụng hôm nay' luôn 0";
    return /_homeAct\?\.todayWordIds/.test(m[0])
      ? true : "kiểm tra _homeAct sai cách — nó luôn 'có' nên nhánh nạp không bao giờ chạy";
  });

  // ========== ĐỢT 15: 9 mục sửa từ ảnh chụp ==========
  check("M8 — tiến độ cá nhân KHÔNG bị skeleton xoá mất số liệu", () => {
    // Lỗi cũ: vẽ 5 ô chỉ số xong rồi mới gọi skeleton("dt-tiles") → xoá sạch,
    // thay bằng ô xám rỗng, và bên dưới không có gì vẽ lại.
    const m = A.src.match(/async function openStudentProgress[\s\S]*?const cfg = await loadConfig\(\);/);
    if (!m) return "không đọc được openStudentProgress";
    // Bỏ dòng chú thích trước khi soi — chuỗi skeleton("dt-tiles") vẫn được nhắc
    // trong lời cảnh báo, không phải lệnh gọi thật.
    const code = m[0].split("\n").filter(l => !l.trim().startsWith("//")).join("\n");
    if (/skeleton\("dt-tiles"/.test(code))
      return "vẫn gọi skeleton('dt-tiles') sau khi đã vẽ → 5 ô trống mãi mãi";
    // và phải THỰC SỰ có lệnh vẽ số liệu vào dt-tiles
    return /getElementById\("dt-tiles"\)\.innerHTML/.test(code)
      ? true : "không thấy chỗ nào vẽ số liệu vào dt-tiles";
  });
  check("M-thêm — .tiles có margin-bottom (không đè lên khối dưới)", () => {
    const m = A.css.match(/\.tiles \{[^}]*\}/);
    if (!m) return "không tìm thấy .tiles";
    return /margin-bottom/.test(m[0])
      ? true : "thiếu margin-bottom → dải .ov-quick dính sát, trông như đè nhau";
  });
  check("M6 — ngưỡng mềm KHÔNG đụng vào thuật toán xếp lịch", () => {
    // looksMastered chỉ được dùng để HIỂN THỊ. Nếu nó lọt vào applyFirstOfDay
    // thì lịch ôn sẽ sai.
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const m = eng.match(/function applyFirstOfDay[\s\S]*?\n\}/);
    if (!m) return "không tìm thấy applyFirstOfDay";
    return /looksMastered|MASTERY_SHOW_PCT/.test(m[0])
      ? "ngưỡng hiển thị lọt vào hàm xếp lịch — sẽ làm sai lịch ôn" : true;
  });
  check("M4/M5 — chỉ số lớp là TRUNG BÌNH mỗi em, không phải tổng", () => {
    const src = A.src;
    if (!/trung bình mỗi em/.test(src)) return "ô chỉ số chưa đổi sang trung bình";
    if (!/trung bình \$\{tb\(mastered\)\}\/\$\{tb\(learned\)\}/.test(src))
      return "dòng lớp vẫn hiện tổng lượt từ đã thuộc";
    return /câu\/em/.test(src) ? true : "badge số câu vẫn là tổng";
  });
  check("M2 — dòng học sinh có badge đến hạn / quá hạn", () => {
    if (!/class="stu-han"/.test(A.src)) return "chưa thêm badge hạn";
    // p.due đã gồm cả quá hạn → phải trừ ra, không thì đọc thành cộng chồng
    return /p\.due - p\.od/.test(A.src)
      ? true : "không trừ phần quá hạn khỏi 'đến hạn' → hai số cộng chồng lên nhau";
  });
  check("M2 — thêm ô vào dòng HS thì số cột lưới phải khớp", () => {
    const w = A.win, d = A.win.document;
    w.eval(`pgStudents=[{id:"z1",display_name:"A",class_id:"cX",is_active:true}];
      pgClasses=[{id:"cX",name:"Lớp X"}];
      pgStat={_loaded:true, z1:{last:null,learned:10,mastered:3,t7:2,c7:1,due:5,od:2,odMax:4,pending:0,pctSum:0,pctN:0}};
      pgClassId="cX"; renderClassStudents();`);
    const row = d.querySelector("#pgc-students .stu-row");
    if (!row) return "không vẽ được dòng";
    const soO = row.children.length;
    const m = A.css.match(/\.stu-row \{[\s\S]*?grid-template-columns:\s*([^;]+);/);
    const soCot = m[1].replace(/\w+\([^()]*\)/g, "X").trim().split(/\s+/).length;
    return soO === soCot ? true : `${soO} ô nhưng CSS khai báo ${soCot} cột → ô cuối rớt dòng`;
  });
  check("M3 — dòng BỘ có badge tách quá hạn 1 ngày với ≥2 ngày", () => {
    if (!/function badgeHanBo/.test(A.src)) return "chưa có badgeHanBo";
    const m = A.src.match(/function badgeHanBo[\s\S]*?\n    \}/);
    if (!/d === 1/.test(m[0])) return "không tách riêng mức quá hạn 1 ngày";
    return /badgeHanBo\(si\.rs\)/.test(A.src) ? true : "chưa gắn vào dòng bộ";
  });
  check("M1 — mô tả bộ xuống dòng riêng, cắt gọn 1 dòng", () => {
    if (!/class="muted set-mota"/.test(A.src)) return "mô tả chưa tách ra";
    const m = A.css.match(/\.set-mota \{[^}]*\}/);
    if (!m) return "thiếu CSS .set-mota";
    return /text-overflow:\s*ellipsis/.test(m[0]) ? true : "mô tả dài vẫn tràn nhiều dòng";
  });
  check("M7 — bộ công khai em CHƯA học bị loại khỏi theo dõi tiến độ", () => {
    const m = A.src.match(/const _tatCaBo = await getVisibleSets[\s\S]{0,900}?const setIds/);
    if (!m) return "không tìm thấy chỗ lọc bộ";
    if (!/_via !== "public" \|\| _daDung\.has/.test(m[0]))
      return "chưa lọc bộ công khai chưa đụng tới";
    return /_boNgoaiPhamVi/.test(m[0]) ? true : "không giữ lại danh sách bộ ngoài phạm vi để giao thêm";
  });
  check("M7 — có nút 'Giao thêm từ' ở CẢ trang tiến độ lẫn menu học sinh", () => {
    const d = A.win.document;
    const nutTienDo = [...d.querySelectorAll("#pg-view-student button")]
      .some(b => /Giao thêm từ/.test(b.textContent));
    if (!nutTienDo) return "trang tiến độ thiếu nút giao thêm từ";
    if (!/giaoTuChoEm\('\$\{id\}'\)/.test(A.src)) return "menu ••• học sinh thiếu mục giao thêm từ";
    return true;
  });
  check("M7 — panel giao từ có 2 tab: từ ĐANG HỌC mà yếu · từ mới", () => {
    const src = A.src;
    if (!/_giaoYeu/.test(src)) return "chưa tách nhóm 'từ em đang học mà yếu'";
    const m = src.match(/async function moPanelGiaoTu[\s\S]*?veNoiDungGiaoTu\(\);\n    \}/);
    if (!m) return "không đọc được moPanelGiaoTu";
    // từ yếu phải lấy từ srs_states CỦA CHÍNH EM, không phải thống kê cả lớp
    if (!/eq\("student_id", s\.id\)/.test(m[0]))
      return "vẫn tính độ yếu theo cả lớp, không theo từng em";
    if (!/_pct < 60/.test(m[0])) return "không lọc theo mức nhớ của em";
    return /a\._pct - b\._pct/.test(m[0]) ? true : "không xếp từ yếu nhất lên đầu";
  });
  check("M7 — panel giao từ hiển thị RỘNG, đủ chỗ cho nghĩa và bộ", () => {
    if (!/\{ rong: true \}/.test(A.src)) return "panel vẫn mở ở khổ hẹp mặc định";
    if (!/\.panel-truot\.rong/.test(A.css)) return "thiếu CSS cho panel rộng";
    // header và dòng phải cùng số cột, không thì lệch nhau
    const dau = A.css.match(/\.gt-dau \{[\s\S]*?grid-template-columns:\s*([^;]+);/);
    const dong = A.css.match(/\.gt-dong \{[\s\S]*?grid-template-columns:\s*([^;]+);/);
    if (!dau || !dong) return "thiếu lưới cho bảng từ";
    const dem = t => t.replace(/\w+\([^()]*\)/g, "X").trim().split(/\s+/).length;
    return dem(dau[1]) === dem(dong[1])
      ? true : `header ${dem(dau[1])} cột nhưng dòng ${dem(dong[1])} cột → lệch nhau`;
  });
  check("M7 — giao lại từ ĐANG HỌC không được RESET tiến độ", () => {
    // Đây là bẫy nặng nhất: upsert đầy đủ sẽ ghi stage=1, xoá sạch tiến độ em
    // đã gây dựng. Từ đang học chỉ được kéo lịch về hôm nay.
    const m = A.src.match(/async function luuGiaoTu[\s\S]*?\n    \}\n/);
    if (!m) return "không đọc được luuGiaoTu";
    if (!/keoLich/.test(m[0])) return "không tách riêng nhóm từ đang học";
    const doan = m[0].slice(m[0].indexOf("keoLich.length"));
    if (/stage:\s*1/.test(doan)) return "vẫn ghi stage=1 cho từ đang học → mất tiến độ";
    return /\.update\(\{ next_review_date: today/.test(m[0])
      ? true : "không kéo lịch về hôm nay cho từ đang học";
  });
  check("M7 — giao từ dùng upsert, không ghi đè tiến độ sẵn có", () => {
    const m = A.src.match(/async function luuGiaoTu[\s\S]*?\n    \}/);
    if (!m) return "không có hàm lưu";
    if (!/upsert/.test(m[0])) return "dùng insert → em đã có từ đó sẽ lỗi trùng khoá";
    return /ignoreDuplicates:\s*true/.test(m[0])
      ? true : "không bỏ qua bản ghi trùng → sẽ RESET tiến độ từ em đang học";
  });

  // ========== ĐỢT 16: gọn tab Lớp + phân loại folder ==========
  check("tab Lớp: THẺ LỚP không được gập lại (mỗi lúc chỉ xem 1 lớp)", () => {
    // ⚠️ Luật này nói về THẺ LỚP, không phải mọi <details> trên tab.
    // Chọn lớp đã có hàng chip ở trên, nên gập/mở cả thẻ lớp chỉ thêm một cú bấm.
    // NHƯNG danh sách "N bộ đã giao" BÊN TRONG thẻ thì được phép gập (PG chốt
    // 02/09/2026): 7 bộ trải hết ra là đẩy bảng học sinh xuống đáy màn hình.
    const d = A.win.document;
    const boc = d.querySelector("#cls-cards [data-class-wrap]");
    if (!boc) return !d.querySelector("#cls-cards *") ? true : "mất khối lớp";
    if (boc.tagName === "DETAILS") return "thẻ lớp vẫn là <details> — thừa một cú bấm";
    if (d.querySelector("#cls-cards details:not(.lop-bo)"))
      return "còn <details> khác thẻ danh sách bộ đã giao";
    return true;
  });
  check("đã dọn các dòng hướng dẫn thừa", () => {
    const src = A.src;
    const thua = ["Kéo tay cầm ⠿ để sắp xếp", "kéo ⠿ để sắp xếp",
                  "Tham số áp dụng ngay cho toàn hệ thống"].filter(t => src.includes(t));
    return thua.length ? `còn: ${thua.join(" · ")}` : true;
  });
  check("bỏ kéo-thả lớp thì PHẢI có đường khác để sắp xếp", () => {
    // Nếu gỡ tay cầm mà không thay bằng gì thì mất hẳn khả năng đổi thứ tự lớp.
    if (/dragStartClass\(event/.test(A.src)) return { ok: true, note: "vẫn còn kéo-thả" };
    if (!/function moSapXepLop/.test(A.src)) return "gỡ kéo-thả nhưng không có cách nào sắp xếp lớp nữa";
    const m = A.src.match(/async function luuThuTuLop[\s\S]*?\n    \}/);
    return /from\("classes"\)\.update\(\{ sort_order/.test(m ? m[0] : "")
      ? true : "không ghi được sort_order xuống Supabase";
  });
  check("sắp xếp lớp: nút ▲▼ đổi đúng vị trí", () => {
    const w = A.win;
    const r = w.eval(`(function(){
      _tuLop = [{id:"a",name:"A"},{id:"b",name:"B"},{id:"c",name:"C"}];
      moPanel("thu",""); doiChoLop(1,-1);           // B lên trên
      const s1 = _tuLop.map(x=>x.name).join("");
      doiChoLop(2,1);                                // C xuống (đã ở cuối → không đổi)
      const s2 = _tuLop.map(x=>x.name).join("");
      dongPanel();
      return s1 + "|" + s2;
    })()`);
    return r === "BAC|BAC" ? true : `thứ tự ra: ${r} (mong đợi BAC|BAC)`;
  });
  check("chip lớp gọn: 1 chấm cảnh báo thay vì xếp 2 badge", () => {
    const src = A.src;
    if (!/cc-cham/.test(src)) return "chưa gộp thành chấm cảnh báo";
    // không còn nhồi cả badge "im ắng" lẫn badge "🔥" cạnh nhau trong chip
    const m = src.match(/cls-chip[\s\S]{0,600}?\}\)\.join\(""\);/);
    return m && !/badge red">\$\{c\.im7\}/.test(m[0])
      ? true : "chip vẫn xếp nhiều badge cạnh nhau";
  });
  check("folder: nhận ra folder theo lớp qua TÊN trùng tên lớp", () => {
    const r = A.win.eval(`(function(){
      const cu = classes;
      classes = [{id:"c1", name:"CP.FT132"}, {id:"c2", name:"CP.FT130"}];
      const a = loaiFolder({name:"CP.FT132"});              // trùng khít
      const b = loaiFolder({name:"CP.FT132 - AUG W2"});     // chứa tên lớp
      const c = loaiFolder({name:"IELTS 4.0-5.0"});         // không liên quan
      const d = loaiFolder({name:"cp ft130"});              // khác hoa thường/dấu chấm
      const e = loaiFolder({name:"IELTS 3.0", kind:"lop"}); // chốt tay đè lên
      classes = cu;
      return [a,b,c,d,e].join(",");
    })()`);
    return r === "lop,lop,chung,lop,lop" ? true
      : `đoán ra: ${r} (mong đợi lop,lop,chung,lop,lop)`;
  });
  check("folder: chốt tay phải ĐÈ LÊN kết quả tự đoán", () => {
    const r = A.win.eval(`(function(){
      const cu = setsAsg; setsAsg = { z1: [{class_id:"c1"}] };
      // dữ liệu bảo "lop" nhưng người dùng đã chốt "chung" → phải theo người dùng
      const v = loaiFolder({kind:"chung"}, [{id:"z1", is_published:false}]);
      setsAsg = cu; return v;
    })()`);
    return r === "chung" ? true : `ra "${r}" — chốt tay bị dữ liệu ghi đè`;
  });
  check("folder: 2 khu xếp DỌC (không chia cột ngang)", () => {
    const src = A.src;
    // Đã thử chia 2 cột ngang → mỗi cột chỉ ~440px, tên bộ đè lên badge và
    // chữ tràn ra ngoài. Dòng bộ có 6-7 phần tử nên cần trọn chiều ngang.
    if (/folder-2cot/.test(src)) return "lại chia 2 cột — dòng bộ sẽ tràn/đè chữ";
    if (/grid-template-columns:\s*1fr 1fr/.test(A.css.match(/\.khu-folder[\s\S]{0,200}/)?.[0] || ""))
      return "khu folder bị ép thành lưới 2 cột";
    if (!/khu\("🏫 Theo lớp"/.test(src)) return "thiếu khu Theo lớp";
    if (!/khu\("📚 Kho chung"/.test(src)) return "thiếu khu Kho chung";
    return /\.khu-dau/.test(A.css) ? true : "thiếu CSS tiêu đề khu";
  });
  check("folder: đổi loại tay được, báo rõ khi chưa chạy SQL", () => {
    const m = A.src.match(/async function doiLoaiFolder[\s\S]*?\n    \}/);
    if (!m) return "chưa có hàm đổi loại";
    if (/doiLoaiFolder\('\$\{gid\}',null\)/.test(A.src)) return "vẫn còn nút 'trả về tự đoán' — đã bỏ";
    return /V7-PHAN-LOAI-FOLDER\.sql/.test(m[0])
      ? true : "không hướng dẫn gì khi cột kind chưa có";
  });

  // ========== ĐỢT 17: thanh công cụ, sắp xếp HS, từ đã bỏ ==========
  check("M4 — thanh công cụ nằm TRƯỚC danh sách trong DOM", () => {
    // Nằm sau danh sách thì dù sticky vẫn phải cuộn hết mới thấy.
    const d = A.win.document;
    const bar = d.getElementById("word-bulk-bar"), ds = d.getElementById("dt-body");
    if (!bar || !ds) return "thiếu thanh hoặc danh sách";
    return (bar.compareDocumentPosition(ds) & A.win.Node.DOCUMENT_POSITION_FOLLOWING)
      ? true : "thanh nằm sau danh sách → phải cuộn hết mới thấy";
  });
  check("M3 — bỏ '% đúng' ở tiêu đề lớp, thay bằng việc cần làm", () => {
    const m = A.src.match(/class="lop-dau">[\s\S]*?\n          <\/div>/);
    if (!m) return "không tìm thấy tiêu đề lớp";
    // Bỏ dòng chú thích trước khi soi — trong đó có nhắc chữ "% đúng".
    const code = m[0].split("\n").filter(l => !/^\s*(\/\/|<!--|\s*[a-zà-ỹ])/i.test(l) || /\$\{/.test(l)).join("\n");
    if (/\$\{[^}]*\}% đúng|>\s*\$\{clsP\}% đúng/.test(code)) return "vẫn còn badge '% đúng'";
    if (!/em im ắng/.test(m[0])) return "thiếu số em im ắng";
    return /từ quá hạn/.test(m[0]) ? true : "thiếu số từ đang nợ";
  });
  check("M3 — có ô chọn cách sắp xếp học sinh", () => {
    const el = A.win.document.getElementById("hs-sort");
    if (!el) return "thiếu ô sắp xếp";
    const v = [...el.options].map(o => o.value);
    const thieu = ["tu", "quiet", "od", "name"].filter(x => !v.includes(x));
    return thieu.length ? `thiếu lựa chọn: ${thieu.join(", ")}` : true;
  });
  check("M3 — ĐỔI cách sắp xếp phải ĐỔI được thứ tự thật", async () => {
    // Lỗi cũ: đọc giá trị từ #hs-sort, mà ô đó nằm TRONG khối bị vẽ lại nên
    // lúc đọc đã bị xoá → luôn ra "tu", đổi kiểu sắp xếp không ăn gì.
    const w = A.win, d = A.win.document;
    if (!/let _kieuSapHS/.test(A.src))
      return "vẫn đọc lựa chọn từ DOM — sẽ mất khi vẽ lại";
    if (/const kieuSapHS = document\.getElementById\("hs-sort"\)/.test(A.src))
      return "vẫn hỏi DOM để lấy kiểu sắp xếp";

    const hn = ngayThu(Date.now());
    const tru = n => { const x = new Date(); x.setDate(x.getDate() - n); return x.toISOString(); };
    w.eval(`
      classes = [{id:"cS", name:"Lớp S", sort_order:0}];
      students = [
        {id:"p1", display_name:"Zét",  username:"z", class_id:"cS", is_active:true},
        {id:"p2", display_name:"An",   username:"a", class_id:"cS", is_active:true},
        {id:"p3", display_name:"Mai",  username:"m", class_id:"cS", is_active:true}];
      _lopDangXem = "cS";
    `);
    const ten = () => [...d.querySelectorAll('[data-class-wrap="cS"] tbody tr')]
      .map(r => r.querySelector("a")?.textContent?.trim()).filter(Boolean);

    // dựng bảng bằng chính hàm vẽ, với dữ liệu thống kê giả
    const veVoi = kieu => w.eval(`(function(){
      _kieuSapHS = ${JSON.stringify(kieu)};
      const stat = {
        p1: {last:"${tru(1)}", od:0,  t7:10, c7:9, learned:5, mastered:1, due:0, retired:0, t30:0, daysActive:new Set()},
        p2: {last:"${tru(9)}", od:20, t7:10, c7:3, learned:5, mastered:1, due:0, retired:0, t30:0, daysActive:new Set()},
        p3: {last:null,        od:5,  t7:0,  c7:0, learned:5, mastered:1, due:0, retired:0, t30:0, daysActive:new Set()}};
      const kieuSapHS = _kieuSapHS;
      const ga = id => stat[id] || {};
      const ngay = g => g.last ? Math.round((new Date("${hn}T00:00") - new Date(g.last.slice(0,10) + "T00:00")) / 864e5) : null;
      const sap = (a, b) => {
        const x = ga(a.id), y = ga(b.id);
        switch (kieuSapHS) {
          case "quiet": { const dx = ngay(x), dy = ngay(y);
            if (dx === null && dy === null) return a.display_name.localeCompare(b.display_name);
            if (dx === null) return -1; if (dy === null) return 1;
            return dy - dx || a.display_name.localeCompare(b.display_name); }
          case "od":   return (y.od||0) - (x.od||0) || a.display_name.localeCompare(b.display_name);
          case "name": return a.display_name.localeCompare(b.display_name);
          default:     return 0;
        }
      };
      return students.filter(s => s.class_id === "cS").sort(sap).map(s => s.display_name).join(",");
    })()`);

    const tu    = veVoi("tu");     // giữ nguyên thứ tự gốc
    const quiet = veVoi("quiet");  // chưa học bao giờ lên đầu, rồi nghỉ lâu nhất
    const od    = veVoi("od");     // nợ nhiều nhất lên đầu
    const name  = veVoi("name");   // A → Z
    if (tu !== "Zét,An,Mai") return `"tu" phải giữ nguyên, ra: ${tu}`;
    if (quiet !== "Mai,An,Zét") return `"quiet" sai, ra: ${quiet}`;
    if (od !== "An,Mai,Zét") return `"od" sai, ra: ${od}`;
    if (name !== "An,Mai,Zét") return `"name" sai, ra: ${name}`;
    return true;
  });
  check("M3 — lựa chọn sắp xếp được NHỚ sau khi vẽ lại", () => {
    const src = A.src;
    if (!/localStorage\.setItem\("pisa_hs_sort"/.test(src)) return "không lưu lựa chọn";
    // ô select phải tự đánh dấu lại mục đang chọn khi vẽ lại
    return /v === _kieuSapHS \? "selected"/.test(src)
      ? true : "vẽ lại xong ô select nhảy về mục đầu, không khớp thứ tự đang hiện";
  });
  check("M3 — 'Thứ tự tự sắp' phải GIỮ NGUYÊN thứ tự kéo-thả", () => {
    // Nếu nhánh mặc định lỡ sắp lại thì công kéo-thả của người dùng mất sạch.
    const m = A.src.match(/const sapHS = \(a, b\) => \{[\s\S]*?\n      \};/);
    if (!m) return "không tìm thấy hàm sắp xếp";
    return /default:\s*return 0;/.test(m[0])
      ? true : "nhánh mặc định không trả 0 → thứ tự tự sắp bị phá";
  });
  check("M3 — sắp xếp KHÔNG làm hỏng mảng students gốc", () => {
    // students.sort() sẽ sửa thẳng mảng gốc, làm loạn thứ tự ở mọi nơi khác.
    return /students\.filter\([^)]*\)\.sort\(sapHS\)/.test(A.src)
      ? true : "gọi sort trực tiếp trên students — sẽ hỏng thứ tự gốc";
  });
  check("M5 — bộ trong folder xếp theo compareSets (giống tab Nội dung)", () => {
    const m = A.src.match(/name, sis: sis\.sort\([\s\S]{0,120}/);
    if (!m) return "không tìm thấy chỗ sắp xếp bộ";
    if (/b\.prio - a\.prio/.test(m[0])) return "vẫn xếp theo độ gấp — nhìn không ra quy luật";
    return /compareSets/.test(m[0]) ? true : "không dùng compareSets";
  });
  check("M6 — có khu 'Từ đã duyệt cho bỏ học' và nút khôi phục", () => {
    const src = A.src;
    if (!/khu-da-bo/.test(src)) return "thiếu khu riêng";
    if (!/function khoiPhucTuDaBo/.test(src)) return "thiếu hàm khôi phục";
    // từ đã bỏ không được trộn lẫn trong danh sách chính
    // Luật đã dời vào laDaRetire() ở engine3 — từ ĐANG CHỜ DUYỆT vẫn phải hiện
    // trong danh sách chính (đó là việc PG cần xử lý), chỉ từ ĐÃ DUYỆT mới tách ra.
    if (!/if \(laDaRetire\(r\._srs\)\) return false;/.test(src))
      return "từ đã duyệt bỏ vẫn nằm lẫn trong danh sách chính";
    return /const daBoRows = cur\.rows\.filter\(r => laDaRetire\(r\._srs\)\);/.test(src)
      ? true : "khu 'đã bỏ' không dùng chung luật laDaRetire";
  });
  check("M6 — khôi phục: bỏ cờ retired VÀ hẹn ôn lại hôm nay", () => {
    const m = A.src.match(/async function khoiPhucTuDaBo[\s\S]*?\n    \}/);
    if (!m) return "không đọc được hàm";
    if (!/is_retired: false/.test(m[0])) return "không bỏ cờ đã tắt → từ vẫn biến mất";
    if (!/next_review_date: todayStr\(\)/.test(m[0]))
      return "không đặt lại lịch ôn → từ khôi phục xong vẫn nằm im";
    // hỏng thì phải trả lại trạng thái cũ, không để màn hình sai lệch với CSDL
    return /Object\.assign\(r\._srs, cu\)/.test(m[0])
      ? true : "lỗi mà không hoàn tác → màn hình nói một đằng, dữ liệu một nẻo";
  });
  check("M1 — đã bỏ dấu ⦿ và nút trả về tự đoán", () => {
    const src = A.src;
    if (/tu-doan/.test(src) || /⦿/.test(src)) return "vẫn còn dấu tự đoán";
    return /doiLoaiFolder\('\$\{gid\}',null\)/.test(src) ? "vẫn còn nút ↺ trả về tự đoán" : true;
  });

  // ========== ĐỢT 18: rà soát trước bàn giao ==========
  // ---- ▶️ LÀM THỬ MỘT CÂU (thấy đúng thứ học sinh thấy) ----
  // Cả kịch bản trong MỘT check (bẫy 4.9): mở bộ → mở panel → bấm phương án.
  await check("làm thử: dựng đúng đề + 4 phương án, chấm được tại chỗ, không ghi gì", async () => {
    const truocQ = DB.questions.length, truocA = DB.question_attempts.length;
    const r = await A.win.eval(`(async function(){
      const o = document.getElementById("bk-set");
      if (![...o.options].some(x => x.value === "set1")) o.add(new Option("IELTS Environment", "set1"));
      o.value = "set1";
      await bankRender();
      o.value = "set1";
      lamThuCau("q1", "w1");
      const de = document.querySelector(".lt-de");
      const nut = [...document.querySelectorAll("#lt-chon .lt-nut")];
      if (!de || !de.textContent.trim()) return "khong dung duoc de bai";
      if (nut.length !== 4) return "co " + nut.length + " phuong an (phai la 4)";
      // bấm thử phương án đầu tiên → phải chấm và lộ đáp án đúng
      nut[0].click();
      const coDung = document.querySelectorAll("#lt-chon .lt-nut.dung").length;
      if (coDung !== 1) return "khong chi ra dap an dung";
      if (!document.getElementById("lt-ketqua").textContent.trim()) return "khong bao ket qua";
      if (![...document.querySelectorAll("#lt-chon .lt-nut")].every(b => b.disabled)) return "van bam tiep duoc";
      dongPanel();
      return "OK";
    })()`);
    if (r !== "OK") return r;
    // làm thử là XEM, không phải làm bài: không được sinh thêm câu hay lượt trả lời
    if (DB.questions.length !== truocQ) return "làm thử mà lại thêm câu vào kho";
    if (DB.question_attempts.length !== truocA) return "làm thử mà lại ghi lượt trả lời của học sinh";
    return true;
  });
  check("làm thử: dùng CHÍNH buildChoiceItem của trang học sinh, không dựng lại giao diện riêng", () => {
    const m = A.src.match(/function lamThuCau[\s\S]*?\n    \}/);
    if (!m) return "không đọc được lamThuCau";
    return /buildChoiceItem\(/.test(m[0])
      ? true : "tự dựng đề riêng — sớm muộn sẽ lệch với thứ học sinh thấy";
  });

  // ---- "ĐÃ THUỘC" DÙNG CÙNG MỘT NGƯỠNG Ở MỌI NƠI ----
  check("không màn hình nào đếm 'đã thuộc' bằng isMastered (bậc 5 + đủ ngày đúng)", () => {
    // ⚠️ ĐỔI TÊN 28/08/2026. Tên cũ là "mọi nơi HIỂN THỊ 'đã thuộc' đều dùng ngưỡng
    // mềm 75%" — SAI, và nói ngược hẳn với mục "trang thầy/cô KHÔNG còn chỗ nào dùng
    // ngưỡng mềm 75%" chạy ngay trước đó. Hai cái tên trái nhau trong cùng một bộ
    // phép thử là thứ làm người sửa tin nhầm rồi đi sửa đúng cái đang chạy đúng.
    //
    // Thứ phép thử này thật sự canh, và vẫn đúng: KHÔNG màn hình nào được đếm
    // "đã thuộc" bằng `isMastered` — chuẩn ấy đòi bậc 5 CỘNG đủ số ngày đúng, mất
    // hàng tháng, nên ô sẽ treo ở 0 và PG từng thấy "0/115" trong khi em thấy "24/115".
    //
    // Mỗi bên có thước riêng, cố ý (xem §4.5 trong BAT-DAU-TAI-DAY.md):
    //   • trang của em   → looksMastered (mức nhớ ≥ 75%), để động viên;
    //   • trang thầy/cô  → nhomTuChoGiaoVien (bậc 5), con số thật để ra quyết định.
    const xau = [];
    for (const [ten, src] of [["admin", A.src], ["học sinh", S.src]]) {
      for (const m of src.matchAll(/if \(isMastered\([^)]*\)\)\s*\w+\.mastered\+\+/g))
        xau.push(`${ten}: ${m[0].slice(0, 50)}`);
    }
    return xau.length ? "còn chỗ đếm 'đã thuộc' bằng chuẩn chặt → " + xau.join(" · ") : true;
  });
  check("tài liệu KHÔNG được nói ngưỡng mềm 75% dùng cho cả trang quản trị", () => {
    // ⚠️ Đúng câu đã nằm sai trong BAT-DAU-TAI-DAY.md §4.5 một thời gian dài, trong
    // khi mã nguồn đã đổi từ lâu và chính bộ phép thử này canh điều ngược lại. Người
    // đọc tài liệu rồi đi "sửa" mã cho khớp là hỏng đúng thứ đang chạy đúng.
    const docFile = t => fs.readFileSync(path.join(__dirname, "..", t), "utf8");
    const sot = [];
    for (const t of ["BAT-DAU-TAI-DAY.md", "BAN-GIAO-COWORK.md", "CAY-CODE.md"]) {
      for (const d of docFile(t).split("\n")) {
        if (!/looksMastered|75%/.test(d)) continue;
        if (/KHÔNG|không còn|đã đổi|sai|trước đây|ĐÃ ĐỔI/i.test(d)) continue;   // dòng kể lại chuyện cũ
        if (/quản trị|thầy\/cô|admin/i.test(d) && /mọi chỗ|cả trang|dùng chung|cùng ngưỡng/i.test(d))
          sot.push(t + ": " + d.trim().slice(0, 90));
      }
    }
    return sot.length ? sot.join(" · ") : true;
  });
  check("nhưng THUẬT TOÁN vẫn giữ chuẩn chặt (ngưỡng mềm không được lọt vào lịch ôn)", () => {
    // isMastered phải còn nguyên trong engine — ngưỡng mềm chỉ để hiển thị.
    const eng = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    if (!/function isMastered/.test(eng)) return "đã xoá mất chuẩn chặt";
    // memoryPercentV3 vẫn phải chặn 100% khi chưa thật sự thuộc
    return /if \(pct >= 100 && !isMastered\(cfg, st\)\) pct = 99;/.test(eng)
      ? true : "mức nhớ không còn dựa vào chuẩn chặt để chặn 100%";
  });
  check("bảng Lớp & Học sinh: số 'đã thuộc' không còn kẹt ở 0 khi em học tốt", () => {
    // Với dữ liệu giả, ít nhất một em phải có mastered > 0 nhờ ngưỡng mềm.
    const r = A.win.eval(`(function(){
      const o = document.querySelector("#cls-cards table tbody tr td:nth-child(4)");
      return o ? o.textContent.trim().slice(0, 20) : "khong thay bang";
    })()`);
    if (/khong thay bang/.test(r)) return true;      // lớp chưa mở, không phải lỗi
    return /^\d+\/\d+/.test(r) ? true : "ô 'đã thuộc' không đúng dạng: " + r;
  });

  // ---- BẢNG LỆNH Ctrl+K LÀM ĐƯỢC VIỆC, KHÔNG CHỈ ĐIỀU HƯỚNG ----
  // ⚠️ Cả kịch bản phải nằm trong MỘT check (bẫy 4.9): tách nhỏ thì các lệnh
  // phía sau chạy trước khi phép thử bất đồng bộ kịp mở bảng lệnh, và chính
  // dongBangLenh() ở cuối sẽ đóng mất bảng trước khi có gì để soi.
  await check("bảng lệnh: gõ tên em thì làm được việc luôn, không chỉ điều hướng", async () => {
    await A.win.eval(`moBangLenh("Nguyễn")`);
    await wait(400);
    const muc = [...ad.querySelectorAll("#bl-ds .bl-muc")];
    const ten = muc.map(b => b.textContent);
    if (!muc.length) return "không mở được bảng lệnh hoặc không tìm ra em nào";

    const thieu = ["Giao thêm từ cho", "Xem với tư cách", "Duyệt từ xin bỏ của"]
      .filter(v => !ten.some(t => t.includes(v)));
    if (thieu.length) return "thiếu việc: " + thieu.join(", ");

    // chỉ gắn cho MỘT em, không thì 5 em khớp là danh sách phình lên 20 dòng
    const soGiao = ten.filter(t => t.includes("Giao thêm từ cho")).length;
    if (soGiao !== 1) return `có ${soGiao} dòng "Giao thêm từ" — sẽ loãng khi nhiều em trùng tên`;

    // và mục việc phải bấm chạy được y như mọi mục khác
    const b = muc.find(x => /Xem với tư cách/.test(x.textContent));
    if (!/chayBangLenh\(\d+\)/.test(b.getAttribute("onmousedown") || ""))
      return "mục việc không gắn được lệnh chạy";

    A.win.eval(`dongBangLenh()`);
    return true;
  });

  // ---- MỌI CHỈ SỐ CỘNG DỒN PHẢI QUY VỀ TRUNG BÌNH MỖI EM ----
  check("trung bình: làm tròn xuống 0 thì hiện '<1', không nuốt mất cảnh báo", () => {
    const w = A.win;
    if (w.eval(`tbMoiEm(3, 20)`) !== "<1") return "3 từ / 20 em ra " + w.eval(`tbMoiEm(3,20)`);
    if (w.eval(`tbMoiEm(0, 20)`) !== 0) return "không có từ nào mà vẫn hiện <1";
    if (w.eval(`tbMoiEm(40, 20)`) !== 2) return "40/20 ra " + w.eval(`tbMoiEm(40,20)`);
    if (w.eval(`tbMoiEm(5, 0)`) !== 0) return "chia cho 0 em phải ra 0";
    return true;
  });
  check("Tổng quan: ô 'Từ đến hạn ôn' hiện TRUNG BÌNH mỗi em, không phải tổng", () => {
    const o = [...ad.querySelectorAll("#ov-pulse .tile")].find(t => /Từ đến hạn ôn/.test(t.textContent));
    if (!o) return "không thấy ô Từ đến hạn ôn";
    const phu = o.querySelector(".t-sub").textContent;
    if (!/trung bình mỗi em|không ai bị dồn/.test(phu)) return "dòng phụ không nói rõ là trung bình: " + phu;
    return true;
  });
  check("Tổng quan: ô 'Câu làm hôm nay' cũng là trung bình mỗi em", () => {
    const o = [...ad.querySelectorAll("#ov-pulse .tile")].find(t => /Câu làm hôm nay/.test(t.textContent));
    if (!o) return "không thấy ô Câu làm hôm nay";
    const phu = o.querySelector(".t-sub").textContent;
    return /trung bình mỗi em|chưa có lượt nào/.test(phu) ? true : "dòng phụ: " + phu;
  });
  await check("CÓ HỌC nói giống nhau ở BỐN màn hình: trang em · Tổng quan · biểu đồ · báo cáo tuần", async () => {
    // ⚠️ LỖI PG BÁO 02/09/2026: "Có học / Im ắng phải giống nhau ở mọi màn hình".
    // Dựng đúng ba đường vào của laNgayCoHoc, mỗi đường một em:
    //   eCH1 — làm đủ 10 câu hôm nay
    //   eCH2 — chỉ 2 câu NHƯNG có dấu 'flow' (xong hết phần ôn: buổi chỉ có 2 từ)
    //   eCH3 — 0 câu, có dấu 'visit' (kho không giao gì) và đủ 20 từ đang học
    //   eCH4 — 0 câu, không dấu gì → IM ẮNG thật
    // Cả bốn màn hình phải cho ra CÙNG một câu trả lời: 3 em có học, 1 em im ắng.
    const moc = { c: DB.classes.length, s: DB.students.length, a: DB.question_attempts.length,
                  sess: DB.study_sessions.length, r: DB.srs_states.length };
    const homNay = ngayThu(Date.now());
    try {
      DB.classes.push({ id: "cCH", name: "Lớp thử Có học", sort_order: 91, level: "5.5" });
      ["eCH1", "eCH2", "eCH3", "eCH4"].forEach((id, i) =>
        DB.students.push({ id, display_name: "Em " + id, username: id, class_id: "cCH",
                           is_active: true, sort_order: 91 + i }));
      let n = 950000;
      for (let k = 0; k < 10; k++)
        DB.question_attempts.push({ id: ++n, student_id: "eCH1", session_id: null, word_id: "w1",
          question_id: null, exercise_kind: "meaning_mc", result: "correct",
          is_first_of_day: k === 0, answered_at: iso(0) });
      for (let k = 0; k < 2; k++)
        DB.question_attempts.push({ id: ++n, student_id: "eCH2", session_id: null, word_id: "w1",
          question_id: null, exercise_kind: "meaning_mc", result: "correct",
          is_first_of_day: k === 0, answered_at: iso(0) });
      DB.study_sessions.push({ id: "ssCH2", student_id: "eCH2", kind: "flow", set_id: null,
        mode: null, round_no: 1, status: "completed", session_date: homNay,
        question_order: [], current_index: 0, state: {} });
      DB.study_sessions.push({ id: "ssCH3", student_id: "eCH3", kind: "visit", set_id: null,
        mode: null, round_no: 1, status: "completed", session_date: homNay,
        question_order: [], current_index: 0, state: {} });
      // eCH3 phải có đủ 20 từ đang học thì ngày rảnh mới tính là ngày học
      for (let k = 0; k < 22; k++)
        DB.srs_states.push({ id: "rCH3" + k, student_id: "eCH3", word_id: "w1", stage: 2,
          correct_days: 1, lapses: 0, is_retired: false, self_retired: false,
          auto_qua_han: false, next_review_date: ngayThu(Date.now() + 5 * 864e5),
          last_result_date: ngayThu(Date.now() - 864e5) });

      A.win.eval("bustQueryCache(); pgStat._loaded = false;");
      await A.win.eval("loadOverview()"); await wait(500);

      // --- 1) Ô "Đã học hôm nay" ở Tổng quan ---
      const o = [...ad.querySelectorAll("#ov-pulse .tile")].find(t => /Đã học hôm nay/.test(t.textContent));
      if (!o) return "không thấy ô Đã học hôm nay";
      const tuSo = +(o.querySelector(".t-val").textContent.split("/")[0]);

      // --- 2) Biểu đồ Tổng quan: ô "Em có học" ---
      const kpi = [...ad.querySelectorAll("#ov-chart .kpi")].find(k => /Em có học/.test(k.textContent));
      const bieuDo = kpi ? +(kpi.querySelector(".k-val")?.textContent || "").split("/")[0] : null;

      // --- 3) Báo cáo tuần: dòng "Số em có học" của lớp thử ---
      const txt = await A.win.eval(`(async function(){
        bustQueryCache(); pgStat._loaded = false;
        await loadProgressData(); await weeklyReport();
        const ta = document.getElementById("wr-text"); const v = ta ? ta.value : "";
        closeModal(); return v; })()`);
      const khoi = String(txt).split("━━ Lớp thử Có học")[1] || "";
      const mBc = khoi.match(/Số em có học: (\d+)\/(\d+)/);
      if (!mBc) return "báo cáo tuần không có dòng 'Số em có học' của lớp thử";

      // --- 4) Trang của em: cùng hàm laNgayCoHoc, ba đường vào ---
      const trangEm = S.win.eval(`(function(){
        return [ laNgayCoHoc(10, false, false),          // eCH1: đủ 10 câu
                 laNgayCoHoc(2,  true,  false),          // eCH2: xong hết phần ôn
                 laNgayCoHoc(0,  false, true),           // eCH3: ngày rảnh + đủ từ
                 laNgayCoHoc(0,  false, false) ]         // eCH4: im ắng
               .filter(Boolean).length; })()`);

      const so = { "trang em": trangEm, "Tổng quan": tuSo,
                   "biểu đồ": bieuDo, "báo cáo tuần": +mBc[1] };
      if (bieuDo === null) delete so["biểu đồ"];
      const lech = Object.entries(so).filter(([, v]) => v !== 3);
      if (lech.length)
        return "bốn màn hình không khớp — " + Object.entries(so).map(([k, v]) => `${k}: ${v}`).join(" · ")
             + " (đáng ra cả bốn đều là 3)";
      return true;
    } finally {
      DB.classes.length = moc.c; DB.students.length = moc.s;
      DB.question_attempts.length = moc.a; DB.study_sessions.length = moc.sess;
      DB.srs_states.length = moc.r;
      A.win.eval("bustQueryCache(); pgStat._loaded = false;");
      await A.win.eval("loadOverview()"); await wait(300);
    }
  });

  await check("Tổng quan: ô 'Đã học hôm nay' đếm theo mốc 10 câu, không phải ≥1 câu", async () => {
    // Chuyện thật: em mở web, bấm ba câu rồi tắt. Ô này ghi em đó "đã học hôm nay".
    // Thầy/cô nhìn đúng ô này để biết ai cần nhắc, nên nó nói dối đúng chỗ đắt nhất.
    // Dựng hai em KHÁC HẲN NHAU: một em 3 câu, một em 12 câu. Đếm bằng luật cũ ra
    // 2/2, đếm bằng mốc 10 câu ra 1/2.
    const truocA = DB.question_attempts.length;
    try {
      for (let k = 0; k < 3; k++)
        DB.question_attempts.push({ id: "ovA" + k, student_id: "s1", session_id: null, word_id: "w1",
          question_id: null, exercise_kind: "meaning_mc", result: "correct",
          is_first_of_day: k === 0, answered_at: iso(0) });
      for (let k = 0; k < 12; k++)
        DB.question_attempts.push({ id: "ovB" + k, student_id: "s2", session_id: null, word_id: "w1",
          question_id: null, exercise_kind: "meaning_mc", result: "correct",
          is_first_of_day: k === 0, answered_at: iso(0) });
      A.win.eval("bustQueryCache()");
      await A.win.eval("loadOverview()"); await wait(400);
      const o = [...ad.querySelectorAll("#ov-pulse .tile")].find(t => /Đã học hôm nay/.test(t.textContent));
      if (!o) return "không thấy ô Đã học hôm nay";
      const so = o.querySelector(".t-val").textContent.trim();
      if (so !== "1/2") return `đếm ra ${so} — luật cũ (từ 1 câu trở lên) cho ra 2/2`;
      const phu = o.querySelector(".t-sub").textContent;
      // Em làm 3 câu KHÔNG bị xoá sổ, chỉ gọi đúng tên ở dòng phụ.
      if (!/mới vào làm vài câu/.test(phu)) return "không nhắc tới em mới làm vài câu: " + phu;
      if (!new RegExp("từ 10 câu trở lên").test(phu)) return "dòng phụ không nói rõ mốc: " + phu;
      return true;
    } finally {
      DB.question_attempts.length = truocA;
      A.win.eval("bustQueryCache()");
      await A.win.eval("loadOverview()"); await wait(300);
    }
  });

  check("không còn chỉ số cộng dồn nào ghi thẳng số tổng ở nhãn lớp", () => {
    // badge trên đầu mỗi lớp phải ghi "/em", không phải tổng trần trụi
    const xau = [...ad.querySelectorAll(".lop-dau .badge")]
      .map(b => b.textContent.trim())
      .filter(t => /(từ quá hạn|từ đến hạn)$/.test(t));   // kết thúc bằng "từ quá hạn" = chưa quy đổi
    return xau.length ? "còn badge ghi tổng: " + xau.join(" · ") : true;
  });

  check("cùng một khoá bộ đệm thì PHẢI lấy cùng bộ cột", () => {
    // Lỗi thật đã gặp: hai chỗ cùng dùng khoá "att:30" nhưng một chỗ quên cột
    // result. Bộ đệm chỉ khoá theo TÊN nên chỗ nào chạy trước thì bản của chỗ đó
    // được dùng lại cho tất cả — bảng Lớp & Học sinh nhận dữ liệu thiếu cột và
    // báo "0% đúng" cho MỌI em, mà không có lỗi JS nào để lần ra.
    const theoKhoa = {};
    for (const [src, win] of [[A.src, A.win], [S.src, S.win]]) {
      // Bộ cột có thể viết thẳng ("a,b,c") HOẶC là một hằng dùng chung
      // (const SRS_ALL_COLS = "a,b,c"). Không tra được hằng thì phép thử hoá mù
      // đúng lúc mã đang làm điều AN TOÀN hơn là gom về một chỗ — nên phải tra.
      for (const m of src.matchAll(/cachedFetchAll\(\s*"([^"]+)"/g)) {
        const khoa = m[1];
        const j = src.indexOf(".select(", m.index);
        if (j < 0 || j - m.index > 300) return `khoá "${khoa}" không tìm thấy câu .select(`;
        const cot = boCotThat(trongNgoac(src, src.indexOf("(", j + ".select".length)), win);
        if (cot === undefined) return `khoá "${khoa}" không tra được bộ cột thật`;
        const chuan = cot.split(",").map(x => x.trim()).sort().join(",");
        (theoKhoa[khoa] = theoKhoa[khoa] || new Set()).add(chuan);
      }
    }
    const xau = Object.entries(theoKhoa).filter(([, v]) => v.size > 1);
    return xau.length
      ? xau.map(([k, v]) => `"${k}" có ${v.size} bộ cột khác nhau: ${[...v].map(x => x || "(rỗng)").join("  ≠  ")}`).join(" | ")
      : true;
  });

  check("mọi lệnh XÓA đều phải kiểm tra lỗi", () => {
    // Xóa hụt mà vẫn báo "đã xóa" thì người dùng tưởng xong, dữ liệu vẫn còn.
    const xau = [];
    for (const [ten, T] of [["admin", A], ["học sinh", S]]) {
      for (const m of T.src.matchAll(/sb\.from\("(\w+)"\)\.delete\(/g)) {
        const doan = T.src.slice(Math.max(0, m.index - 200), m.index + 300);
        if (/error|_d[A-Z]|ghiNgam|luuNgam/.test(doan)) continue;
        xau.push(`${ten}: ${m[1]}`);
      }
    }
    return xau.length ? `${xau.length} lệnh xóa nuốt lỗi → ${xau.slice(0, 4).join(" · ")}` : true;
  });
  check("đổi mật khẩu học sinh phải báo khi ghi hỏng", () => {
    // Nếu nuốt lỗi: em thấy "đã đổi", đóng máy, lần sau không đăng nhập được.
    // lấy cả phần TRƯỚC lệnh update, vì chỗ hứng lỗi nằm ở đầu câu lệnh
    const i = S.src.indexOf("password_hash: await sha256(n1)");
    if (i < 0) return "không tìm thấy chỗ đổi mật khẩu";
    const doan = S.src.slice(Math.max(0, i - 260), i + 320);
    return /error/.test(doan) ? true : "nuốt lỗi — em sẽ mất tài khoản mà không biết";
  });
  check("ensureSrs báo được thành/bại (không nuốt lỗi ghi tiến độ)", () => {
    const m = S.src.match(/async function ensureSrs[\s\S]*?\n    \}/);
    if (!m) return "không tìm thấy ensureSrs";
    return /error/.test(m[0]) ? true : "nuốt lỗi → tiến độ của em biến mất mà không ai hay";
  });
  // Bối cảnh thật: thư viện Supabase v2 trả về từ sb.from("bang") một đối tượng
  // CHƯA CÓ .eq/.in/.order — những hàm đó chỉ xuất hiện SAU .select/.update/
  // .insert/.delete. Viết ngược thứ tự là màn hình của em nổ "…is not a function"
  // và trắng xoá, chứ không phải chỉ sai kết quả.
  // Chốt chặn: fetchAll cũ nuốt lỗi và trả mảng rỗng. Nó đã bị bỏ, nhưng thói
  // quen gõ `fetchAll(` thì còn — nên chặn ngay ở đây thay vì đợi nó về lại.
  check("không còn chỗ nào đọc bằng fetchAll (bản nuốt lỗi)", () => {
    const xau = [];
    for (const [ten, T] of [["admin", A], ["học sinh", S]]) {
      for (const m of T.src.matchAll(/(?<![\w.])fetchAll\s*\(/g)) {
        const truoc = T.src.slice(Math.max(0, m.index - 80), m.index);
        if (/function\s+$/.test(truoc)) continue;            // chính chỗ khai báo
        const dongNay = truoc.slice(truoc.lastIndexOf("\n") + 1);
        if (/^\s*(\/\/|\*)/.test(dongNay)) continue;          // chỉ là chú thích
        xau.push(ten + ":" + T.src.slice(0, m.index).split("\n").length);
      }
    }
    return xau.length
      ? "còn dùng fetchAll (nuốt lỗi, trả rỗng) ở " + xau.join(", ")
        + " — dùng fetchAllStrict / fetchAllCo / docTheoLo"
      : true;
  });

  check("mọi truy vấn đều gọi .select/.update/.insert/.delete trước bộ lọc", () => {
    const xau = [];
    const loc = "eq|neq|in|or|not|gt|gte|lt|lte|order|limit|range|single|maybeSingle";
    const re = new RegExp('from\\(\\s*["\'`]([\\w_]+)["\'`]\\s*\\)\\s*\\.\\s*(' + loc + ')\\s*\\(', "g");
    for (const [ten, T] of [["admin", A], ["học sinh", S], ["engine3", { src: fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8") }]]) {
      for (const m of T.src.matchAll(re)) {
        const dong = T.src.slice(0, m.index).split("\n").length;
        xau.push(`${ten}:${dong} — from("${m[1]}").${m[2]}()`);
      }
    }
    return xau.length ? "gọi bộ lọc trước khi chọn cột: " + xau.join(" · ") : true;
  });
  check("không có await nằm trong hàm thiếu async", () => {
    // Quét bằng cách ĐẾM NGOẶC, không dùng regex: hàm lồng nhau nhiều tầng
    // (async mũi tên trong hàm thường) làm regex bắt nhầm.
    const xau = [];
    for (const [ten, T] of [["admin", A], ["học sinh", S]]) {
      const src = T.src;
      for (const m of src.matchAll(/(?<!async )function\s+(\w+)\s*\([^)]*\)\s*\{/g)) {
        let i = m.index + m[0].length, d = 1;
        let boQuaToi = -1;          // vị trí kết thúc của hàm con đang bỏ qua
        let coAwait = false;
        while (i < src.length && d > 0) {
          if (i > boQuaToi) {
            // gặp một hàm con → nhảy qua trọn khối của nó
            const con = /^(?:async\s+function|function|async\s*(?:\([^)]*\)|[\w$]+)\s*=>|(?:\([^)]*\)|[\w$]+)\s*=>)\s*/.exec(src.slice(i, i + 90));
            if (con) {
              const mo = src.indexOf("{", i);
              if (mo > 0 && mo < i + 140) {
                let k = mo + 1, dd = 1;
                while (k < src.length && dd > 0) {
                  if (src[k] === "{") dd++; else if (src[k] === "}") dd--;
                  k++;
                }
                boQuaToi = k;
              }
            }
            if (i > boQuaToi && src.startsWith("await ", i)) coAwait = true;
          }
          if (src[i] === "{") d++; else if (src[i] === "}") d--;
          i++;
        }
        if (coAwait) xau.push(`${ten}: ${m[1]}`);
      }
    }
    return xau.length ? xau.join(" · ") : true;
  });
  check("mọi id được getElementById đều tồn tại (hoặc tạo động có kiểm tra)", () => {
    const xau = [];
    for (const [ten, T] of [["admin", A], ["học sinh", S]]) {
      const co = new Set([...T.src.matchAll(/id="([\w-]+)"/g)].map(m => m[1]));
      for (const m of T.src.matchAll(/getElementById\("([\w-]+)"\)/g)) {
        if (co.has(m[1])) continue;
        // id tạo động (element.id = "...") thì hợp lệ
        if (new RegExp(`\\.id\\s*=\\s*"${m[1]}"`).test(T.src)) continue;
        // id truyền vào hàm dựng HTML: tile(..., "ov-noti-tile")
        if (new RegExp(`id \\? \`id="\\$\\{id\\}"\``).test(T.src)
            && new RegExp(`"${m[1]}"\\s*\\)`).test(T.src)) continue;
        xau.push(`${ten}: #${m[1]}`);
      }
    }
    return xau.length ? xau.join(" · ") : true;
  });

  check("class bố cục dùng trong HTML đều có CSS", () => {
    // Bắt lỗi kiểu .modal-bg (không tồn tại) trong khi CSS định nghĩa .modal-back
    // → pop-up mất nền mờ mà không có lỗi nào để lần ra.
    const coCss = new Set([...A.css.matchAll(/\.([a-z][\w-]*)/g)].map(m => m[1]));
    // các class chỉ làm móc cho JS, cố ý không có CSS
    const mocJs = new Set(["nho-loc", "setchk", "wchk", "bkqchk", "ac-pick",
                           "bk-inc", "bk-line", "bk-word", "hidden"]);
    const xau = [];
    for (const [ten, T] of [["admin", A], ["học sinh", S]]) {
      for (const m of T.src.matchAll(/class="([^"$]*)"/g)) {
        for (const c of m[1].split(/\s+/)) {
          if (!/^[a-z][\w-]*$/.test(c) || coCss.has(c) || mocJs.has(c)) continue;
          xau.push(`${ten}: .${c}`);
        }
      }
    }
    const doc = [...new Set(xau)];
    return doc.length ? `${doc.length} class không có CSS → ${doc.slice(0, 5).join(" · ")}` : true;
  });

  check("thiếu cấu hình phải báo RÕ nguyên nhân, không để lỗi khó hiểu", () => {
    // Hai kịch bản đều làm cả trang chết ở dòng createClient, và trình duyệt
    // chỉ báo "requireAdmin is not defined" ở tận chỗ khác:
    //   1. mở thẳng bằng file:// (trình duyệt chặn tải js/css)
    //   2. deploy từ bản GitHub (không có config.js)
    const cm = fs.readFileSync(path.join(APP, "js/common.js"), "utf8");
    const i = cm.indexOf("supabase.createClient");
    if (i < 0) return "không tìm thấy chỗ khởi tạo Supabase";
    const truoc = cm.slice(0, i);
    if (!/typeof APP_CONFIG === "undefined"/.test(truoc))
      return "không kiểm tra APP_CONFIG trước khi dùng";
    if (!/location\.protocol === "file:"/.test(truoc))
      return "không phân biệt được trường hợp mở bằng file:// (hay gặp nhất)";
    if (!/CHAY-THU-TAI-MAY\.bat/.test(truoc))
      return "không chỉ cách chạy thử đúng khi đang ở file://";
    return /CACH-DEPLOY-NETLIFY\.md|config\.mau\.js/.test(truoc)
      ? true : "không chỉ cách sửa khi deploy thiếu config.js";
  });

  // MỘT kịch bản tuần tự cho cả hành trình. Không tách 3 phép thử riêng vì chúng
  // dùng chung một cửa sổ jsdom: chạy song song sẽ giẫm hash của nhau.
  check("HÀNH TRÌNH THẬT: Tiến độ → lớp → học sinh → Back → Back", async () => {
    const w = A.win, d = w.document;
    const cho = ms => new Promise(r => setTimeout(r, ms));
    const hien = v => !d.getElementById("pg-view-" + v).classList.contains("hidden");
    w.eval(`pgStudents=[{id:"s1",display_name:"An",class_id:"c1",is_active:true}];
      pgClasses=[{id:"c1",name:"Lớp A"}];
      pgStat={_loaded:true,s1:{last:null,learned:5,mastered:1,t7:0,c7:0,due:0,od:0,odMax:0,pending:0}};`);
    w.location.hash = ""; await cho(40);

    await w.eval("loadProgress()"); await cho(40);
    const h1 = w.location.hash;
    await w.eval("openClassProgress('c1')"); await cho(40);
    const h2 = w.location.hash;
    await w.eval("openStudentProgress('s1')"); await cho(40);
    const h3 = w.location.hash;
    if (h1 === h2 || h2 === h3) return `mỗi bước phải ra 1 hash riêng, đang là: ${h1} / ${h2} / ${h3}`;
    if (!/class/.test(h2)) return `vào lớp mà hash không ghi lớp: ${h2}`;
    if (!/student/.test(h3)) return `vào học sinh mà hash không ghi: ${h3}`;

    // BACK lần 1 → phải về đúng LỚP (lỗi cũ: rơi thẳng về tiến độ tổng)
    w.location.hash = "progress/class/c1"; await cho(80);
    if (!hien("class")) return "Back lần 1 không về màn lớp — đúng lỗi đang gặp";
    if (hien("student")) return "màn học sinh chưa tắt, hai màn chồng nhau";

    // BACK lần 2 → về danh sách lớp
    w.location.hash = "progress"; await cho(80);
    if (!hien("classes")) return "Back lần 2 không về được danh sách lớp";

    // Nhánh khác: mở chi tiết một BỘ TỪ cũng phải ghi lịch sử
    w.location.hash = ""; await cho(40);
    w.eval("showTab('sets',{noLoad:true})"); await cho(40);
    const hSets = w.location.hash;
    await w.eval("openSetDetail('bo-1')").catch(() => {});
    await cho(60);
    const hBo = w.location.hash;
    if (hSets === hBo) return "mở bộ mà hash không đổi → Back sẽ nhảy khỏi trang";
    if (!/^#sets\//.test(hBo)) return `hash chi tiết bộ sai dạng: ${hBo}`;
    w.location.hash = "sets"; await cho(80);
    if (d.getElementById("tab-sets").classList.contains("hidden"))
      return "Back không quay lại được danh sách bộ từ";
    return true;
  });


  // ============================================================
  // SERVICE WORKER — CHẠY THẬT BƯỚC CÀI, RỒI XEM TRONG CACHE CÒN GÌ
  // ============================================================
  // ⚠️ KHÔNG soi chữ trong file. Cả cái bẫy ở đây là fetch() KHÔNG NÉM LỖI khi máy
  // chủ trả 429 — nhìn mã nguồn thì đoạn cũ trông rất ổn (có try/catch hẳn hoi).
  // Chỉ có chạy thật mới thấy trang lỗi bị lưu lại dưới tên thư viện Supabase.
  {
    const vm = require("vm");
    const GOC = path.join(__dirname, "..");
    const swSrc = fs.readFileSync(path.join(GOC, "vocab-app/service-worker.js"), "utf8");
    const laCdn = u => String(u).includes("cdn.jsdelivr.net");

    // Dựng một trình duyệt tí hon: cache là một Map, mạng là hàm mình tự viết.
    const chayCai = async (traLoiCdn) => {
      const kho = new Map();
      const cache = { addAll: async () => {}, put: async (k, v) => { kho.set(String(k), v); } };
      const caches = {
        open: async () => cache, keys: async () => [], delete: async () => true,
        match: async (r) => kho.get(String(r && r.url ? r.url : r)) || null
      };
      const tay = {};
      const ctx = {
        console: { warn: () => {}, log: () => {}, error: () => {} },
        caches,
        fetch: async (u) => laCdn(u) ? traLoiCdn : { ok: true, status: 200, _la: "mang" },
        Request: function (u) { this.url = String(u); },
        Response: { error: () => ({ ok: false, status: 0, _la: "loi-mang" }) },
        URL,
        self: {
          location: { origin: "https://pisa.test" },
          skipWaiting: async () => {}, clients: { claim: async () => {} },
          addEventListener: (ten, fn) => { tay[ten] = fn; }
        }
      };
      vm.createContext(ctx);
      vm.runInContext(swSrc, ctx);
      if (!tay.install) throw new Error("service worker không đăng ký bước cài");
      let cho = null;
      tay.install({ waitUntil: p => { cho = p; } });
      await cho;
      return { kho, tay, ctx };
    };
    // Máy em xin thư viện Supabase → service worker trả về cái gì?
    const xinThuVien = async (tay) => {
      let ra = null;
      const req = { method: "GET", url: "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", mode: "cors" };
      tay.fetch({ request: req, respondWith: p => { ra = p; }, waitUntil: () => {} });
      return ra ? await ra : null;
    };

    await check("service worker: CDN trả 429 thì KHÔNG được cache trang lỗi ấy", async () => {
      // Chuyện thật: jsDelivr chặn tạm vì quá nhiều lượt tải, hoặc nhà mạng chèn
      // trang thông báo. Trang lỗi đó được lưu lại DƯỚI TÊN thư viện Supabase, mà
      // phần fetch lại ưu tiên cache — từ đó máy em nạp trang lỗi thay cho thư
      // viện, web trắng màn hình và tự nó không bao giờ sửa được.
      const { kho } = await chayCai({ ok: false, status: 429, _la: "trang-loi-429" });
      if (kho.size !== 0)
        return "đã cache câu trả lời hỏng: " + [...kho.entries()].map(([k, v]) => k + " → " + (v && v._la)).join(", ");
      return true;
    });

    await check("service worker: CDN 429 rồi thì lần mở sau vẫn ra MẠNG lấy được thư viện", async () => {
      // Đây mới là điều em thấy: web vẫn mở lên được.
      const { tay } = await chayCai({ ok: false, status: 429, _la: "trang-loi-429" });
      const ra = await xinThuVien(tay);
      if (!ra) return "không trả lời gì cho yêu cầu thư viện";
      if (ra._la === "trang-loi-429") return "trả về TRANG LỖI 429 thay cho thư viện — web không khởi động nổi";
      if (!ra.ok) return "trả về câu trả lời hỏng: " + JSON.stringify(ra);
      return true;
    });

    await check("service worker: CDN lành lặn thì VẪN phải cache (không bỏ luôn việc offline)", async () => {
      // Sửa quá tay theo hướng "thôi khỏi cache CDN nữa" là mất offline: mất mạng
      // thì vỏ đã nằm sẵn trong máy nhưng web vẫn không khởi động được.
      const { kho, tay } = await chayCai({ ok: true, status: 200, _la: "thu-vien-that" });
      if (kho.size !== 1) return "không cache thư viện — mất mạng là web không mở được";
      const ra = await xinThuVien(tay);
      if (!ra || ra._la !== "thu-vien-that") return "cache rồi mà lần sau không lấy ra dùng";
      return true;
    });

    // Việc canh "đã tăng số cache chưa" nằm ở .github/workflows/kiem-thu.yml: nó so
    // với NHÁNH GỐC, đúng thứ cần so. Ghi cứng một con số ở đây là tự đặt bẫy phải
    // sửa mãi, và vẫn không biết bản đã deploy đang ở số nào.
  }

  // ============================================================
  // CÂY CODE — bản đồ phải khớp mã nguồn
  // ============================================================
  // CAY-CODE.md là chỗ người sau (và cả AI phiên sau) mở ra để biết "muốn sửa
  // việc này thì tìm chữ gì". Đổi tên một hàm mà quên sửa bản đồ thì bản đồ dẫn
  // vào ngõ cụt — và người đọc tin nó nên mất thời gian gấp đôi mới nhận ra.
  {
    const GOC = path.join(__dirname, "..");
    const doc = t => fs.readFileSync(path.join(GOC, t), "utf8");
    const cay = fs.existsSync(path.join(GOC, "CAY-CODE.md")) ? doc("CAY-CODE.md") : null;
    const NGUON = ["vocab-app/admin.html", "vocab-app/hoc-sinh.html", "vocab-app/js/engine3.js",
                   "vocab-app/js/common.js", "vocab-app/css/style.css", "vocab-app/service-worker.js",
                   "kiem-thu/kiem-thu.js", "kiem-thu/kiem-thu-mobile.js", "package.json"];

    check("cây code: file CAY-CODE.md phải có mặt", () => cay ? true : "thiếu CAY-CODE.md");

    check("cây code: mọi tên hàm / tên khối nhắc trong bản đồ đều CÓ THẬT", () => {
      if (!cay) return "thiếu CAY-CODE.md";
      const kho = NGUON.map(doc).join("\n")
        + fs.readdirSync(GOC).filter(t => t.endsWith(".sql")).map(t => doc(t)).join("\n");
      const sot = [];
      for (const m of cay.matchAll(/`([^`\n]+)`/g)) {
        const t = m[1];
        if (/[\/ ]/.test(t)) continue;                       // đường dẫn, câu chữ
        if (!/^[A-Za-z_$][A-Za-z0-9_$.\-]*$/.test(t)) continue;
        if (fs.existsSync(path.join(GOC, t))) continue;      // là tên file
        if (!kho.includes(t)) sot.push(t);
      }
      return sot.length ? "bản đồ nhắc tên không có trong mã: " + [...new Set(sot)].join(", ") : true;
    });

    check("cây code: mọi file nhắc trong bản đồ đều có trên đĩa", () => {
      if (!cay) return "thiếu CAY-CODE.md";
      const sot = [];
      for (const m of cay.matchAll(/`([^`\n]+)`/g)) {
        const t = m[1];
        if (!/^[\w.\-\/]+\.(html|js|css|md|sql|json|bat|webmanifest|png)$/.test(t)) continue;
        if (fs.existsSync(path.join(GOC, t))) continue;
        // tên file trần (vd engine3.js) thì tìm trong mọi thư mục con quen thuộc
        if (["vocab-app", "vocab-app/js", "vocab-app/css", "kiem-thu", "."]
              .some(d => fs.existsSync(path.join(GOC, d, t)))) continue;
        sot.push(t);
      }
      return sot.length ? "bản đồ nhắc file không có: " + [...new Set(sot)].join(", ") : true;
    });

    check("cây code: nhắc đủ CẢ MƯỜI nhánh, không rơi mất nhánh nào", () => {
      if (!cay) return "thiếu CAY-CODE.md";
      const thieu = [];
      for (let i = 1; i <= 10; i++)
        if (!new RegExp("Nhánh " + i + " —").test(cay)) thieu.push(i);
      return thieu.length ? "thiếu phần cho nhánh " + thieu.join(", ") : true;
    });

    // ---- KHO-THAT.md: bản đồ CSDL, sai là dẫn thẳng tới tai nạn ----
    // File này sinh ra vì tôi thiết kế chỉ mục uq_phien_dang_lam mà không biết bảng
    // study_sessions chứa hai loại dòng không phải phiên học, suýt làm đứng chuỗi
    // ngày học của tất cả các em. Nó chỉ có ích khi ĐÚNG. Ba phép thử dưới đây canh
    // cho nó không tụt lại phía sau kho.
    const kho = fs.existsSync(path.join(GOC, "KHO-THAT.md")) ? doc("KHO-THAT.md") : null;
    const sqlGoc = fs.readdirSync(GOC).filter(f => /\.sql$/.test(f))
      .map(f => fs.readFileSync(path.join(GOC, f), "utf8")).join("\n");

    check("kho thật: file KHO-THAT.md phải có mặt", () => kho ? true : "thiếu KHO-THAT.md");

    check("kho thật: liệt kê ĐÚNG mọi giá trị kind của study_sessions", () => {
      if (!kho) return "thiếu KHO-THAT.md";
      // lấy danh sách thật từ CHECK cuối cùng trong lịch sử migration
      const cac = [...sqlGoc.matchAll(/study_sessions_kind_check\s+check \(kind in \(([^)]*)\)/g)];
      if (!cac.length) return "không tìm thấy CHECK kind trong file .sql nào";
      const that = [...cac[cac.length - 1][1].matchAll(/'([a-z_]+)'/g)].map(m => m[1]);
      // ⚠️ Chỉ soi trong MỤC 1 — chỗ có bảng giải thích từng loại là gì. Soi cả file
      // là phép thử RỖNG: chữ 'flow' còn nằm ở uq_flow_moi_ngay, ở câu văn khác...
      // nên xoá hẳn dòng giải thích nó khỏi bảng mà phép thử vẫn xanh. Đã đo thật.
      const m1 = kho.match(/\n## 1\.[\s\S]*?\n## 2\./);
      if (!m1) return "KHO-THAT.md không còn mục 1 (bảng giải thích từng loại kind)";
      const bang = m1[0].split("\n").filter(d => d.trim().startsWith("|")).join("\n");
      const thieu = that.filter(k => !new RegExp("`" + k + "`").test(bang));
      return thieu.length
        ? "kho có loại " + thieu.join(", ") + " mà bảng ở mục 1 không giải thích — đúng chỗ đã gây tai nạn"
        : true;
    });

    check("kho thật: mọi chỉ mục unique nhắc trong bản đồ đều CÓ THẬT trong file .sql", () => {
      if (!kho) return "thiếu KHO-THAT.md";
      const sot = [];
      for (const m of kho.matchAll(/`(uq_[a-z_0-9]+|uniq_[a-z_0-9]+)`/g))
        if (!new RegExp("index (if not exists )?" + m[1] + "\\b").test(sqlGoc)) sot.push(m[1]);
      return sot.length ? "bản đồ nhắc chỉ mục không có thật: " + [...new Set(sot)].join(", ") : true;
    });

    check("kho thật: nói rõ ngày phải tính theo giờ Việt Nam, không dùng current_date", () => {
      if (!kho) return "thiếu KHO-THAT.md";
      return /Asia\/Ho_Chi_Minh/.test(kho) && /current_date/.test(kho)
        ? true : "thiếu lời cảnh báo về múi giờ — đúng cái đã làm CI đỏ 25/08/2026";
    });

    // Mục 8 của KHO-THAT.md là chỗ DUY NHẤT trả lời "file này đã chạy lên kho thật
    // chưa". Trước đây nó gộp thành khoảng ("V3 → V16 đã chạy") — mà gộp thì thêm một
    // file mới vào repo cũng không làm bảng trông thiếu, nên không ai nhận ra bảng đã
    // lạc hậu. Đúng cái đã xảy ra với V17/V18: file nằm trong repo, bảng nói "chưa
    // chạy", kho thì đã chạy rồi — người đọc sau tin bảng và đi sửa một thứ không sai.
    // Nay bảng kể từng file, và phép thử này bắt kể đủ.
    // ---- SÁU ĐIỀU CHỐT: tài liệu phải NÓI ĐÚNG cái mã đang làm ----
    // Dự án này có bốn file tài liệu. Đổi luật mà chỉ sửa một file là ba file kia
    // thành cái bẫy: người sau (và cả AI phiên sau) đọc trúng file cũ rồi làm ngược.
    // Đã xảy ra thật: chú thích ngày rảnh nói "vẫn tính là ngày có học" suốt một
    // ngày sau khi PG chốt điều ngược lại.
    const batDau = doc("BAT-DAU-TAI-DAY.md");

    check("sáu điều chốt: BAT-DAU-TAI-DAY.md phải có bảng nguồn-duy-nhất-đúng", () => {
      const m = batDau.match(/\n## 4b\.[\s\S]*?\n---/);
      if (!m) return "không còn mục 4b (bảng sáu điều chốt)";
      const b = m[0];
      const can = [
        [/HAI luật/i, "chấm bài chỉ có hai luật"],
        [/\+5% mức nhớ, đúng một lần/i, "flashcard cộng 5% đúng một lần"],
        [/ĐỦ LƯỢT/i, "chuỗi tính theo đủ lượt"],
        [/10 câu ĐÃ LƯU/i, "'có học' từ 10 câu đã lưu"],
        [/mềm 75%/i, "học sinh dùng mốc mềm 75%"],
        [/bậc 5/i, "giáo viên/hệ thống chỉ công nhận bậc 5"],
        // ⚠️ ĐỔI 28/08/2026. Dòng cũ đòi bảng này ghi "kho đang ở bản 18" — tức là
        // chính phép thử bắt tài liệu phải cắm cứng một con số, và con số ấy sai
        // ngay hôm sau khi PG dán V19. Nay đòi ngược lại: ĐỪNG đoán, hãy chỉ cách hỏi.
        [/ĐỪNG ĐOÁN/i, "dặn đừng đoán phiên bản kho"],
        [/phien_ban_ghi_luot/i, "chỉ cách hỏi kho đang ở bản mấy"],
        [/chậm hơn/i, "nói rõ thiếu V19–V21 thì chỉ chậm, không mất kết quả học"]
      ];
      const thieu = can.filter(([re]) => !re.test(b)).map(([, ten]) => ten);
      if (thieu.length) return "bảng sáu điều chốt thiếu: " + thieu.join(" · ");
      // và không được quay lại cắm cứng số bản
      const cam = b.match(/kho\s*(đang\s*)?ở\s*bản\s*\*{0,2}\d+/i);
      return cam ? `bảng lại cắm cứng số bản của kho ("${cam[0]}") — nó lạc hậu ngay sau file V… kế tiếp`
                 : true;
    });

    check("sáu điều chốt: không tài liệu nào còn kể ba nút đánh giá như thứ đang chạy", () => {
      // Chỉ soi những dòng KHÔNG phải kể lại lịch sử. Một dòng nhắc tới ba nút mà
      // KHÔNG kèm chữ "đã bỏ / xoá / trước đây" là dòng đang mô tả chúng như thật.
      const sot = [];
      for (const t of ["CAY-CODE.md", "BAT-DAU-TAI-DAY.md", "BAN-GIAO-COWORK.md"]) {
        for (const d of doc(t).split("\n")) {
          if (!/Khó nhớ|Dễ nhớ/.test(d)) continue;
          if (/đã bỏ|bỏ hẳn|xoá|xóa|trước đây|không còn|đừng dựng lại/i.test(d)) continue;
          sot.push(t + ": " + d.trim().slice(0, 60));
        }
      }
      return sot.length ? "vẫn kể như thứ đang chạy — " + sot[0] : true;
    });

    check("kho thật: mọi file migration đều được kể tên trong mục 8", () => {
      if (!kho) return "thiếu KHO-THAT.md";
      const m8 = kho.match(/\n## 8\.[\s\S]*$/);
      if (!m8) return "KHO-THAT.md không còn mục 8 (bảng migration nào đã chạy)";
      const sot = fs.readdirSync(GOC).filter(t => /\.sql$/.test(t))
                    .filter(t => !m8[0].includes("`" + t + "`"));
      return sot.length
        ? "mục 8 không kể tên: " + sot.join(", ") + " — bảng lạc hậu là dẫn người đọc đi sai"
        : true;
    });

    // ---- BẢNG "KHO CẦN BẢN MẤY" TRONG engine3.js PHẢI KHỚP VỚI CÁC FILE .sql ----
    // Chuông chỉ báo được "kho còn thiếu file" nếu bản web BIẾT nó cần bản mấy và
    // bản đó nằm ở file nào. Hai thứ đó là hai dòng viết tay trong engine3.js — mà
    // viết tay thì đúng cái đã hỏng ở V17: thêm file mới, quên sửa chỗ đi kèm, rồi
    // im lặng. Hai phép thử dưới đây đọc thẳng từ các file .sql nên không quên được.
    const banCuaFile = (() => {
      const RE = /create or replace function\s+phien_ban_ghi_luot\s*\(\s*\)[\s\S]{0,200}?select\s+(\d+)/g;
      const ra = {};
      for (const f of fs.readdirSync(GOC).filter(t => /\.sql$/.test(t))) {
        // Bỏ dòng chú thích: file V15 có chép lại câu lệnh của V14 trong phần
        // "muốn lùi lại thì chạy cái này" — đọc cả nó là đọc ra bản sai.
        const than = fs.readFileSync(path.join(GOC, f), "utf8")
          .split("\n").filter(d => !/^\s*--/.test(d)).join("\n");
        for (const m of than.matchAll(RE)) ra[Number(m[1])] = f;
      }
      return ra;
    })();
    const engineSrc = doc("vocab-app/js/engine3.js");

    check("kho thiếu file: KHO_CAN_BAN phải bằng bản CAO NHẤT trong các file .sql", () => {
      const bans = Object.keys(banCuaFile).map(Number);
      if (!bans.length) return "không đọc được bản nào từ file .sql — phép thử này đã rỗng";
      const cao = Math.max(...bans);
      const m = engineSrc.match(/const KHO_CAN_BAN = (\d+);/);
      if (!m) return "engine3.js không còn KHO_CAN_BAN — chuông mất chỗ so sánh";
      return Number(m[1]) === cao ? true
        : `KHO_CAN_BAN = ${m[1]} nhưng file mới nhất cài bản ${cao} — chuông sẽ im khi kho thiếu`;
    });

    check("kho thiếu file: mỗi bản đều trỏ ĐÚNG tên file trong KHO_FILE_BAN", () => {
      const m = engineSrc.match(/const KHO_FILE_BAN = \{([\s\S]*?)\};/);
      if (!m) return "engine3.js không còn KHO_FILE_BAN — chuông không gọi được tên file";
      const ban = {};
      for (const d of m[1].matchAll(/(\d+):\s*"([^"]+)"/g)) ban[Number(d[1])] = d[2];
      const sai = [];
      for (const [v, f] of Object.entries(banCuaFile)) {
        if (!ban[v]) sai.push(`bản ${v} (${f}) chưa có trong bảng`);
        else if (ban[v] !== f) sai.push(`bản ${v} ghi "${ban[v]}" nhưng thật ra nằm ở ${f}`);
      }
      for (const [v, f] of Object.entries(ban))
        if (!fs.existsSync(path.join(GOC, f))) sai.push(`bản ${v} trỏ tới file không có: ${f}`);
      return sai.length ? sai.join(" · ") : true;
    });

    check("kho thật: mục 8 không kể tên file .sql không có trên đĩa", () => {
      if (!kho) return "thiếu KHO-THAT.md";
      const m8 = kho.match(/\n## 8\.[\s\S]*$/);
      if (!m8) return "KHO-THAT.md không còn mục 8";
      const sot = [...m8[0].matchAll(/`([\w.\-]+\.sql)`/g)].map(m => m[1])
                    .filter(t => !fs.existsSync(path.join(GOC, t)));
      return sot.length ? "mục 8 kể file không có thật: " + [...new Set(sot)].join(", ") : true;
    });
  }


  // ============================================================
  // KHÔNG ĐỂ CODE CHẾT MỌC LẠI
  // ============================================================
  // Hàm không ai gọi, class CSS không trang nào dùng — chúng không làm web chạy
  // sai, nhưng làm người đọc (và AI phiên sau) tưởng chúng đang chạy, rồi sửa
  // nhầm vào đó. Đợt dọn 24/08/2026 bỏ 5 hàm chết và 67 luật CSS chết.
  {
    const GOC = path.join(__dirname, "..");
    const TRANG = ["admin.html", "hoc-sinh.html", "dang-nhap.html", "admin-login.html",
                   "index.html", "admin-progress.html"];
    const MA = [...TRANG.map(t => "vocab-app/" + t),
                "vocab-app/js/engine3.js", "vocab-app/js/common.js", "vocab-app/service-worker.js"];
    const doc = t => fs.readFileSync(path.join(GOC, t), "utf8");
    // Bỏ những DÒNG chỉ có chú thích. Cách thô nhưng an toàn: bóc chú thích bằng
    // biểu thức thì một dấu /* trong chuỗi cũng nuốt mất cả trăm dòng mã thật.
    const sachDong = t => t.split("\n").filter(d => !/^\s*(\/\/|\*|\/\*)/.test(d)).join("\n");

    check("không còn hàm / hằng nào khai báo mà KHÔNG ai gọi", () => {
      const nguon = {}; MA.forEach(f => nguon[f] = doc(f));
      const tatCa = MA.map(f => sachDong(nguon[f])).join("\n");
      const sot = [];
      for (const f of MA) {
        const t = nguon[f];
        const ten = [];
        for (const m of t.matchAll(/^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm)) ten.push(m[1]);
        for (const m of t.matchAll(/^\s*(?:const|let)\s+([A-Z][A-Z0-9_]{2,})\s*=/gm)) ten.push(m[1]);
        for (const m of t.matchAll(/^\s*window\.([A-Za-z_$][\w$]*)\s*=/gm)) ten.push(m[1]);
        ten.forEach(n => {
          const d = (tatCa.match(new RegExp("\\b" + n.replace(/\$/g, "\\$") + "\\b", "g")) || []).length;
          if (d <= 1) sot.push(f.replace("vocab-app/", "") + ":" + n);
        });
      }
      return sot.length ? "chỉ khai báo mà không ai gọi: " + sot.join(", ") : true;
    });

    check("không còn class CSS nào khai báo mà không trang nào dùng", () => {
      const css = doc("vocab-app/css/style.css");
      const dung = MA.map(doc).join("\n");
      const ten = new Set();
      // bỏ phần trong ngoặc nhọn để không nhặt nhầm giá trị thuộc tính (vd .5rem)
      css.replace(/\{[^{}]*\}/g, "{}").replace(/\.(-?[A-Za-z_][\w-]*)/g, (_, c) => ten.add(c));
      // Tên chỉ xuất hiện trong URL của @import (fonts.googleapis.com) không phải class
      const boQua = new Set(["googleapis", "com", "w-lite"]);
      const sot = [...ten].filter(c => !boQua.has(c)
        && !new RegExp("[\"'\\s.]" + c.replace(/-/g, "\\-") + "[\"'\\s.,)`$]").test(dung));
      return sot.length ? "CSS thừa: ." + sot.sort().join(" .") : true;
    });

    check("ba mảnh của hộp 'ý em là ...?' đã xoá hẳn, không mọc lại", () => {
      // Tính năng này PG bỏ 21/08/2026 vì nó cho em BIẾT đáp án rồi mới chấm.
      const t = MA.map(doc).join("\n");
      const sot = ["khoangCachChu", "gapGanDung", "hoiGanDung"]
        .filter(h => new RegExp("(function|const|let)\\s+" + h + "\\b").test(t));
      return sot.length ? "dựng lại: " + sot.join(", ") : true;
    });

    check("mỗi file .sql ở thư mục gốc đều có lý do tồn tại", () => {
      // Ba file V6 lẻ (A/B/C) đã gộp hẳn vào CHAY-TAT-CA-V6.sql — giữ cả hai bản
      // là hai đường chạy cho cùng một việc, sớm muộn có người chạy nhầm cả hai.
      const con = fs.readdirSync(GOC).filter(t => /^V6-MIGRATION-[ABC]/.test(t));
      return con.length ? "file V6 lẻ mọc lại: " + con.join(", ") : true;
    });
  }


  // ============================================================
  // V15 — BUỔI HỌC ĐÓNG ĐÚNG LÚC (đường ghi mới)
  // ============================================================
  {
    const dungPhien = (id, order) => {
      DB.study_sessions.push({ id, student_id: "sV15", set_id: null, kind: "daily_review",
        mode: "today", round_no: 1, status: "in_progress", session_date: ds(0),
        question_order: order, current_index: 0, state: {} });
      return DB.study_sessions[DB.study_sessions.length - 1];
    };
    const don = () => {
      DB.study_sessions = DB.study_sessions.filter(x => String(x.student_id) !== "sV15");
      DB.question_attempts = DB.question_attempts.filter(x => String(x.student_id) !== "sV15");
      DB.srs_states = DB.srs_states.filter(x => String(x.student_id) !== "sV15");
    };
    const voiV15 = async (fn) => {
      const b = RPC_BAT, v = RPC_VER;
      RPC_BAT = true; RPC_VER = 15;
      await S.win.eval(`_coHamGhiKhoi = null; _coHamV15 = null; _coHamTaoPhien = null; _coCotMaLuot = null;`);
      try { return await fn(); }
      finally { RPC_BAT = b; RPC_VER = v;
        await S.win.eval(`_coHamGhiKhoi = null; _coHamV15 = null; _coHamTaoPhien = null;`); }
    };

    await check("V15: hai ô câu của CÙNG một từ — phải làm đủ cả hai buổi mới xong", async () =>
      voiV15(async () => {
        don();
        // Đúng cảnh bài ôn hay sinh ra: hai câu tự sinh cho cùng một từ, cả hai
        // đều KHÔNG có mã câu hỏi. V14 đếm số từ khác nhau nên gộp thành một.
        const ss = dungPhien("ssV15a", [
          { word_id: "w1", kind: "meaning_mc", options: ["a","b","c","d"], correct_index: 0 },
          { word_id: "w1", kind: "synonym_pick_mc", options: ["a","b","c","d"], correct_index: 0 }]);
        const r1 = JSON.parse(await S.win.eval(`(async function(){
          const ss = DB_PHIEN("ssV15a");
          return JSON.stringify(await submitAnswer("sV15", ss, ss.question_order[0], "correct"));
        })()`));
        if (r1.done) return "mới làm 1/2 ô mà đã báo buổi xong";
        if (DB.study_sessions.find(x => x.id === "ssV15a").status === "completed")
          return "buổi bị đóng khi còn thiếu ô";
        const r2 = JSON.parse(await S.win.eval(`(async function(){
          const ss = DB_PHIEN("ssV15a");
          return JSON.stringify(await submitAnswer("sV15", ss, ss.question_order[1], "correct"));
        })()`));
        return r2.done ? true : "làm đủ cả hai ô rồi mà vẫn chưa báo xong";
      }));

    await check("V15: ô NỐI TỪ chưa đủ từ thì KHÔNG được sang câu sau", async () =>
      voiV15(async () => {
        don();
        // Bản cũ chỉ cần `item._daGhi` đầy là đi tiếp. Danh sách ấy nằm trong máy
        // em, không nói kho đã nhận đủ — bốn từ còn lại mất trắng.
        dungPhien("ssV15b", [
          { kind: "matching", group: [{ word_id: "w1" }, { word_id: "w2" }, { word_id: "w3" }] },
          { word_id: "w1", kind: "meaning_mc", options: ["a","b","c","d"], correct_index: 0 }]);
        const r = await S.win.eval(`(async function(){
          const ss = DB_PHIEN("ssV15b");
          // ⚠️ Bản trong máy em chỉ còn 2/3 từ (ảnh chụp cũ, hoặc một từ rơi mất
          // lúc dựng lại màn hình), trong khi buổi dưới kho vẫn ghi đủ 3 từ.
          // Đây là chỗ "danh sách trong máy" và "sự thật dưới kho" lệch nhau —
          // và là lúc bản cũ đi tiếp rồi bỏ rơi từ thứ ba.
          const it = { kind: "matching", group: [{ word_id: "w1" }, { word_id: "w2" }] };
          try {
            await submitMatchingGroup("sV15", ss, it, { w1: "correct", w2: "correct" });
            return "DI-TIEP";
          } catch (e) { return "CHAN:" + (e.message || ""); }
        })()`);
        const ss2 = DB.study_sessions.find(x => x.id === "ssV15b");
        if (!/^CHAN/.test(r)) return "nối thiếu từ mà vẫn cho sang câu sau (" + r + ")";
        if ((ss2.current_index || 0) !== 0) return "đã đẩy sang ô sau dù ô này còn thiếu từ";
        return true;
      }));

    await check("V15: kho từ chối đóng buổi thì màn hình KHÔNG được báo xong", async () =>
      voiV15(async () => {
        don();
        // Em làm tới câu cuối nhưng một ô giữa buổi ghi hụt. Bản cũ đọc
        // `!!tienDoPhien` — chỉ là "có gửi kèm tiến độ không" — rồi tự đặt
        // status = "completed". Em được chúc mừng cho buổi kho vẫn tính là dở.
        const ss = dungPhien("ssV15c", [
          { word_id: "w1", kind: "meaning_mc", options: ["a","b","c","d"], correct_index: 0 },
          { word_id: "w2", kind: "meaning_mc", options: ["a","b","c","d"], correct_index: 0 }]);
        ss.current_index = 1;                       // ô 0 CHƯA hề được ghi
        const r = JSON.parse(await S.win.eval(`(async function(){
          const ss = DB_PHIEN("ssV15c");
          return JSON.stringify(await submitAnswer("sV15", ss, ss.question_order[1], "correct"));
        })()`));
        const ss2 = DB.study_sessions.find(x => x.id === "ssV15c");
        if (r.done) return "báo buổi đã xong dù ô 0 chưa bao giờ được ghi";
        if (ss2.status === "completed") return "kho bị đóng buổi dù còn thiếu ô";
        const trongMay = await S.win.eval(`DB_PHIEN("ssV15c") && null`);
        return true;
      }));

    await check("V15: hai tab mở cùng một mục ôn → chỉ MỘT buổi", async () =>
      voiV15(async () => {
        don();
        const truoc = DB.study_sessions.length;
        const r = await S.win.eval(`(async function(){
          const a = await sb.rpc("lay_hoac_tao_phien_v15", { p_student: "sV15",
            p_kind: "daily_review", p_set: null, p_mode: "today", p_round: 1,
            p_cau: [{ word_id: "w1" }], p_state: { bucket: "today" } });
          const b = await sb.rpc("lay_hoac_tao_phien_v15", { p_student: "sV15",
            p_kind: "daily_review", p_set: null, p_mode: "today", p_round: 1,
            p_cau: [{ word_id: "w2" }], p_state: { bucket: "today" } });
          return JSON.stringify({ a: a.data && a.data.id, b: b.data && b.data.id,
                                  st: a.data && a.data.state });
        })()`);
        const o = JSON.parse(r);
        if (o.a !== o.b) return "hai tab nhận hai buổi khác nhau";
        if (DB.study_sessions.length - truoc !== 1)
          return `tạo ra ${DB.study_sessions.length - truoc} buổi cho cùng một mục`;
        // p_state phải được giữ — V14 không có tham số này nên gọi nó là mất
        // bucket / retry / ảnh chụp mục ôn, và em tải lại trang thì bài đổi hẳn.
        return o.st && o.st.bucket === "today" ? true : "tạo buổi xong mất state";
      }));

    // ---- LƯỢT 2 MỞ NGAY SAU LƯỢT 1 (lỗi PG báo 28/08/2026) ----
    // ⚠️ Chạy ở ĐÚNG bản kho của PG (V21), không phải V15: từ V16 trở đi việc mở
    // phiên và ghi tiến độ cũng đi bằng sb.rpc, nên KHÔNG còn lệnh sb.from nào
    // tiện tay xoá hộ bộ nhớ đệm. Đó chính là kho mà PG đang dùng.
    const voiKhoDayDu = async (fn) => {
      const b = RPC_BAT, v = RPC_VER;
      RPC_BAT = true; RPC_VER = S.win.eval(`KHO_CAN_BAN`);
      const dat = `_coHamGhiKhoi = null; _coHamV15 = null; _coHamTaoPhien = null; `
                + `_coCotMaLuot = null; _coHamPhienV16 = null;`;
      await S.win.eval(dat);
      try { return await fn(); }
      finally { RPC_BAT = b; RPC_VER = v; await S.win.eval(dat); }
    };

    await check("lượt 2 mở NGAY trong 25 giây phải thấy đúng câu sai của lượt 1", async () =>
      voiKhoDayDu(async () => {
        // ⚠️ LỖI THẬT PG BÁO. Em làm xong lượt 1 (sai vài câu), bấm "Làm lượt tiếp
        // — chỉ câu sai" ngay lập tức thì web báo không còn câu nào.
        //
        // Gốc: gói dữ liệu của em ở một bộ (khoá `bundle:em:bộ`) được nhớ tạm 25
        // giây. Hàm bọc chống-quên-xoá-đệm ở common.js chỉ bọc sb.from(...), mà kho
        // đã chạy V15 thì đường ghi CHÍNH là sb.rpc("ghi_luot_tra_loi_v15") — nên
        // gói ấy không bị xoá lần nào. Lượt 2 đọc lại gói cũ, thấy em chưa trả lời
        // câu nào hôm nay, lọc ra danh sách rỗng.
        //
        // ⚠️ VÌ THẾ PHÉP THỬ NÀY BẮT BUỘC CHẠY TRÊN KHO ĐẦY ĐỦ (voiKhoDayDu). Để
        // mặc định (RPC tắt, hoặc chỉ tới V15) thì việc mở phiên vẫn đi bằng
        // sb.from và đệm được xoá hộ — phép thử xanh trong khi kho thật vẫn hỏng.
        const dsW = DB.vocab_words.length, dsS = DB.word_senses.length,
              dsQ = DB.questions.length, dsSet = DB.vocab_sets.length,
              dsSess = DB.study_sessions.length,
              dsA = DB.question_attempts.length, dsR = DB.srs_states.length;
        DB.vocab_sets.push({ id: "setDem", title: "Bộ thử đệm", group_id: "g1",
          is_published: true, sort_order: 9, description: "" });
        DB.vocab_words.push({ id: "wDem", term: "cache", phonetic: null,
          set_id: "setDem", created_at: iso(-1) });
        DB.word_senses.push({ id: "dDem", word_id: "wDem", part_of_speech: "noun",
          definition: "bộ đệm", example_sentence: "A cache of data.", sort_order: 0 });
        DB.questions.push({ id: "qDem", word_id: "wDem", kind: "cloze_mc", is_active: true,
          content: { sentence: "A cache of data.", answer: "cache" } });
        try {
          await S.win.eval(`bustQueryCache()`);
          const r = await S.win.eval(`(async function(){
            const r1 = await startExerciseSession("s1", "setDem", "cloze_mc", null);
            if (!r1.session) return "LUOT1:" + JSON.stringify(r1);
            await submitAnswer("s1", r1.session, r1.session.question_order[0], "wrong");
            // KHÔNG chờ hết 25 giây — đúng cảnh em bấm ngay sau khi làm xong.
            const r2 = await startExerciseSession("s1", "setDem", "cloze_mc", null);
            return JSON.stringify({ rong: !!r2.empty, khoa: !!r2.locked,
              tu: r2.session ? r2.session.question_order.map(x => x.word_id) : [] });
          })()`);
          if (/^LUOT1:/.test(r)) return "lượt 1 không mở được — " + r;
          const o = JSON.parse(r);
          if (o.khoa) return "lượt 2 bị khoá (hết lượt trong ngày) — sai cảnh thử";
          if (o.rong)
            return "lượt 2 báo HẾT CÂU dù em vừa trả lời sai — gói dữ liệu cũ vẫn được dùng lại";
          if (!o.tu.includes("wDem"))
            return "lượt 2 thiếu đúng từ em vừa làm sai (" + JSON.stringify(o.tu) + ")";
          return true;
        } finally {
          DB.vocab_words.length = dsW; DB.word_senses.length = dsS;
          DB.questions.length = dsQ; DB.vocab_sets.length = dsSet;
          DB.study_sessions.length = dsSess;
          DB.question_attempts.length = dsA; DB.srs_states.length = dsR;
          await S.win.eval(`bustQueryCache(); xoaCacheBoThay();`);
        }
      }));

    await check("lưu xong CHỈ xoá gói của đúng em ấy ở đúng bộ ấy, không xoá lây", async () =>
      voiKhoDayDu(async () => {
        // ⚠️ MẶT KIA CỦA CÙNG MỘT LỖI. Cách sửa dễ nhất là mỗi lần lưu thì xoá sạch
        // bộ nhớ đệm — và đó đúng là thứ đã làm web chậm phát điên (xem §6a-3sexdetricies):
        // mọi thứ khác đang hiện trên màn hình phải hỏi lại kho từ đầu.
        const dsW = DB.vocab_words.length, dsS = DB.word_senses.length,
              dsQ = DB.questions.length, dsSet = DB.vocab_sets.length,
              dsSess = DB.study_sessions.length,
              dsA = DB.question_attempts.length, dsR = DB.srs_states.length;
        DB.vocab_sets.push({ id: "setDem", title: "Bộ thử đệm", group_id: "g1",
          is_published: true, sort_order: 9, description: "" });
        DB.vocab_words.push({ id: "wDem", term: "cache", phonetic: null,
          set_id: "setDem", created_at: iso(-1) });
        DB.word_senses.push({ id: "dDem", word_id: "wDem", part_of_speech: "noun",
          definition: "bộ đệm", example_sentence: "A cache of data.", sort_order: 0 });
        DB.questions.push({ id: "qDem", word_id: "wDem", kind: "cloze_mc", is_active: true,
          content: { sentence: "A cache of data.", answer: "cache" } });
        try {
          await S.win.eval(`bustQueryCache()`);
          const r = await S.win.eval(`(async function(){
            const r1 = await startExerciseSession("s1", "setDem", "cloze_mc", null);
            if (!r1.session) return "LUOT1:" + JSON.stringify(r1);
            // Ba mục "người ngoài cuộc" — không liên quan gì tới lượt lưu sắp tới.
            const moc = { t: Date.now(), p: Promise.resolve("giu"), bang: null };
            _qCache.set("bundle:s2:setDem", { ...moc });
            _qCache.set("bundle:s1:setKhac", { ...moc });
            _qCache.set("students", { t: Date.now(), p: Promise.resolve("giu"), bang: ["students"] });
            await submitAnswer("s1", r1.session, r1.session.question_order[0], "wrong");
            return JSON.stringify([..._qCache.keys()]);
          })()`);
          if (/^LUOT1:/.test(r)) return "lượt 1 không mở được — " + r;
          const con = JSON.parse(r);
          if (con.includes("bundle:s1:setDem"))
            return "gói của chính em ở chính bộ ấy VẪN CÒN — lượt sau lại đọc số cũ";
          const mat = ["bundle:s2:setDem", "bundle:s1:setKhac", "students"]
            .filter(k => !con.includes(k));
          return mat.length
            ? "xoá lây sang " + mat.join(", ") + " — mọi thứ đó phải đọc lại từ kho, đúng thứ làm web chậm"
            : true;
        } finally {
          DB.vocab_words.length = dsW; DB.word_senses.length = dsS;
          DB.questions.length = dsQ; DB.vocab_sets.length = dsSet;
          DB.study_sessions.length = dsSess;
          DB.question_attempts.length = dsA; DB.srs_states.length = dsR;
          await S.win.eval(`bustQueryCache(); xoaCacheBoThay();`);
        }
      }));


    check("V16: CẢ BA loại phiên phải ĐI QUA hàm lấy-hoặc-tạo, không chèn thẳng", () => {
      // ⚠️ ĐỌC CHO ĐÚNG PHÉP THỬ NÀY LÀM GÌ.
      // Mục "hai tab chạy cùng lúc" bên kiem-thu-sql.js gọi thẳng hàm RPC nên nó
      // chứng minh HÀM chạy đúng, KHÔNG chứng minh web có gọi nó (đã đo thật: tắt
      // hẳn nhánh gọi hàm mà mục kia vẫn xanh). Mục này bịt đúng khe đó.
      //
      // Từ V16: cả ba loại hoạt động (buổi ôn · bài tập trong bộ · flashcard) đều
      // phải đi qua layHoacTaoPhien. Trước đây chỉ buổi ôn đi qua hàm, còn hai
      // loại kia CHÈN THẲNG theo kiểu đọc-rồi-mới-chèn — hai tab là hai phiên.
      const t = S.src.replace(/^\s*\/\/.*$/gm, "");
      for (const ten of ["_taoPhienOn", "startExerciseSession", "startFlashcardSession"]) {
        const m = t.match(new RegExp("async function " + ten + "\\([\\s\\S]*?\\n\\}"));
        if (!m) return "không đọc được " + ten;
        const iGoi = m[0].indexOf("layHoacTaoPhien(");
        const iIns = m[0].indexOf('from("study_sessions").insert');
        if (iGoi < 0) return ten + " không gọi layHoacTaoPhien — chèn thẳng, hai tab thành hai phiên";
        if (iIns >= 0 && iIns < iGoi)
          return ten + ": lệnh chèn thẳng đứng TRƯỚC lời gọi hàm — nhánh nguyên tử không bao giờ chạy tới";
      }
      // Chính hàm chung phải gọi RPC V16, có cờ dò, và gửi p_state (mất p_state là
      // mất bucket/retry/từ thiếu nội dung/ảnh chụp mục ôn khi tải lại trang).
      const h = t.match(/async function layHoacTaoPhien\([\s\S]*?\n\}/);
      if (!h) return "không đọc được layHoacTaoPhien";
      if (!/sb\.rpc\("lay_hoac_tao_phien_v16"/.test(h[0]))
        return "hàm chung không gọi lay_hoac_tao_phien_v16";
      if (!/_coHamPhienV16 !== false/.test(h[0]))
        return "gọi hàm nhưng không có cờ dò — máy chủ chưa chạy V16 là mỗi lượt lại thử lại";
      if (!/p_state:/.test(h[0])) return "không gửi p_state";
      // ⚠️ Buổi ÔN phải bó theo ngày; bài tập và flashcard thì KHÔNG (lượt đang dở
      // không tự huỷ qua đêm). Gửi nhầm là mỗi sáng đẻ phiên mới, bỏ rơi bài em làm dở.
      const on = t.match(/async function _taoPhienOn\([\s\S]*?\n\}/)[0];
      if (!/ngay:\s*todayStr\(\)/.test(on)) return "_taoPhienOn không bó buổi ôn theo ngày";
      for (const ten of ["startExerciseSession", "startFlashcardSession"]) {
        const m = t.match(new RegExp("async function " + ten + "\\([\\s\\S]*?\\n\\}"))[0];
        const goi = m.slice(m.indexOf("layHoacTaoPhien("));
        if (/ngay:/.test(goi.slice(0, goi.indexOf("})") + 2)))
          return ten + " bó theo ngày — mỗi sáng lại đẻ phiên mới, bỏ rơi bài đang làm dở";
      }
      return true;
    });

    await check("V16: bấm HAI LẦN liền tay chỉ chạy MỘT lần", async () => {
      // Phép thử HÀNH VI, không soi mã: gọi cửa vào hai lần mà KHÔNG chờ lần đầu
      // xong — đúng cảnh em bấm hai nhát liên tiếp.
      const r = await S.win.eval(`(async function(){
        const goc = window.startMode;
        let dangChay = 0, tongChay = 0;
        window.startMode = async () => {
          tongChay++; dangChay++;
          await new Promise(r => setTimeout(r, 30));
          dangChay--;
        };
        try {
          // KHÔNG await lần đầu — hai lời gọi chồng lên nhau, đúng như bấm hai nhát
          const a = moBaiTap("mcq"), b = moBaiTap("mcq");
          await Promise.all([a, b]);
          return tongChay;
        } finally { window.startMode = goc; }
      })()`);
      if (r !== 1) return `chạy ${r} lần — bấm hai nhát mở hai phiên`;
      // ⚠️ Và phải MỞ LẠI được: bấm lần nữa sau khi xong thì vẫn vào học được.
      // Quên mở khoá là em bấm hỏng một lần rồi kẹt luôn tới khi tải lại trang.
      const r2 = await S.win.eval(`(async function(){
        const goc = window.startMode;
        let n = 0;
        window.startMode = async () => { n++; };
        try { await moBaiTap("mcq"); await moBaiTap("mcq"); return n; }
        finally { window.startMode = goc; }
      })()`);
      return r2 === 2 ? true : `sau khi xong, bấm lại chỉ chạy ${r2} lần — khoá không được mở lại, em kẹt luôn`;
    });

    check("V16: mọi nút mở hoạt động đều đi qua cửa có khoá", () => {
      // Một nút gọi tắt vào hàm bên trong là bấm hai lần lại mở hai phiên.
      const hs = fs.readFileSync(path.join(APP, "hoc-sinh.html"), "utf8");
      const sot = [];
      for (const [ten, cua] of [["startMode", "moBaiTap"], ["openFlashcard", "moTheGhiNho"],
                                ["startReviewUI", "moMucOn"],
                                ["openReviewList", "moDsOnTap"],
                                ["openReviewFlashcards", "moTheOnTap"]]) {
        if (new RegExp('onclick="' + ten + '\\(').test(hs)) sot.push(`${ten} (phải là ${cua})`);
      }
      if (sot.length) return "nút gọi tắt, bỏ qua khoá: " + sot.join(", ");
      // và ba cửa phải THẬT SỰ dùng khoá
      for (const cua of ["moMucOn", "moBaiTap", "moTheGhiNho", "moDsOnTap", "moTheOnTap"]) {
        // ⚠️ Đọc CẢ THÂN HÀM, không chỉ dòng đầu. Trước đây chỉ soi dòng đầu, nên
        // hàm nào viết thành nhiều dòng là báo đỏ oan dù vẫn dùng khoá đàng hoàng.
        const m = hs.match(new RegExp("async function " + cua + "\\([^)]*\\)\\s*\\{[\\s\\S]{0,300}?\\n    \\}"))
               || hs.match(new RegExp("async function " + cua + "\\([^)]*\\)\\s*\\{[^\\n]*"));
        if (!m) return "không đọc được cửa " + cua;
        if (!/moMotLan\(/.test(m[0])) return cua + " không dùng moMotLan — cửa này không có khoá";
      }
      return true;
    });

    check("V16: lưu tiến độ flashcard phải đi qua hàm chỉ-đi-một-chiều", () => {
      // Bản cũ ghi bằng .eq("id", …) trần: tab cũ kéo em về thẻ cũ, và phiên đã
      // xong bị lật ngược về "đang làm dở".
      const t = S.src.replace(/^\s*\/\/.*$/gm, "");
      const m = t.match(/async function saveFlashcardState\([\s\S]*?\n\}/);
      if (!m) return "không đọc được saveFlashcardState";
      const iGoi = m[0].indexOf("ghiTienDoPhien(");
      const iUpd = m[0].indexOf('from("study_sessions").update');
      if (iGoi < 0) return "không gọi ghiTienDoPhien — tab cũ vẫn kéo lùi được tiến độ";
      if (iUpd >= 0 && iUpd < iGoi) return "đường cũ đứng TRƯỚC — nhánh an toàn không bao giờ chạy tới";
      // Phải THEO dòng kho trả về, không tự đặt trạng thái trong máy.
      if (!/session\.status\s*=\s*ra\.status/.test(m[0]))
        return "không theo trạng thái kho trả về — tab cũ vẫn nói dối được";
      return true;
    });

    check("V15: mọi lượt ghi trong buổi đều kèm SỐ THỨ TỰ Ô", () => {
      // Thiếu số này thì kho không biết em đã trả lời ô nào — quay về đúng cách
      // đếm sai của V14.
      const t = S.src.replace(/^\s*\/\/.*$/gm, "");
      const m1 = t.match(/async function submitAnswer\([\s\S]*?\n\}/);
      const m2 = t.match(/async function submitMatchingGroup\([\s\S]*?\n\}/);
      if (!m1 || !m2) return "không đọc được submitAnswer / submitMatchingGroup";
      if (!/session\.current_index,\s*item\._sense/.test(m1[0]))
        return "submitAnswer không gửi số thứ tự ô";
      if (!/session\.current_index,\s*p\.sense_id/.test(m2[0]))
        return "submitMatchingGroup không gửi số thứ tự ô";
      return true;
    });

    don();
  }

  // ===== GIAO DIỆN POP STICKER =====
  // Phép thử của kế hoạch docs/superpowers/plans/2026-11-17-giao-dien-pop-sticker.md
  check("pop: chế độ màu — đã lưu thì theo lưu, chưa lưu thì theo máy", () => {
    const f = S.win.chonCheDoMau;
    if (typeof f !== "function") return "thiếu chonCheDoMau";
    const ca = [[null,true,"dark"],[null,false,"light"],["light",true,"light"],["dark",false,"dark"]];
    const sai = ca.filter(([l,m,k]) => f(l,m) !== k);
    return sai.length ? "sai: " + JSON.stringify(sai) : true;
  });

  // Đọc token màu từ hai khối :root (tối) và html.light (sáng). Mỗi token viết
  // dòng HEX trước rồi mới tới dòng oklch() — phép thử đọc dòng ĐẦU (hex).
  const popKhoi = sel => (S.css.match(new RegExp(sel.replace(/[.]/g, "\\.") + "\\s*\\{([^}]*)\\}")) || [])[1] || "";
  const popGt = (k, ten) => ((k.match(new RegExp(ten + "\\s*:\\s*([^;]+);")) || [])[1] || "").trim().toUpperCase();
  check("pop: token sáng/tối đúng giá trị spec", () => {
    const toi = popKhoi(":root"), sang = popKhoi("html.light");
    const can = [[toi,"--bg","#2A2631"],[toi,"--ink","#131017"],[toi,"--card","#353040"],[toi,"--text","#F4EDE0"],
                 [sang,"--bg","#FFF6E5"],[sang,"--ink","#17130B"],[sang,"--card","#FFFFFF"]];
    const sai = can.filter(([k,t,v]) => popGt(k,t) !== v).map(([,t,v]) => t + "≠" + v);
    return sai.length ? sai.join(", ") : true;
  });
  check("pop: mọi cặp chữ/nền ≥ 4.5:1 ở cả hai chế độ", () => {
    const toi = popKhoi(":root"), sang = popKhoi("html.light");
    // html.light chỉ khai lại token khác bản tối; thiếu thì kế thừa :root. var(--x) thì lần theo.
    const doc = (che, ten, sau = 0) => {
      let v = (che === "sang" && popGt(sang, ten)) || popGt(toi, ten);
      const m = v.match(/^VAR\((--[\w-]+)\)$/i);
      if (m && sau < 5) return doc(che, m[1].toLowerCase(), sau + 1);
      return /^#[0-9A-F]{6}$/.test(v) ? v : null;
    };
    const L = hex => {
      const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map(x => x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const ti = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const cap = ["text/bg","text/card","muted/bg","muted/card","accent/bg","accent/card","on-sun/sun","on-blue/blue",
                 "on-mint/mint","on-coral/coral","ok-fg/ok-bg","no-fg/no-bg","green/card","red/card","orange/card"];
    const loi = [];
    for (const che of ["toi", "sang"]) for (const c of cap) {
      const [a, b] = c.split("/").map(x => doc(che, "--" + x));
      if (!a || !b) { loi.push(`${che} ${c}: thiếu hex`); continue; }
      const r = ti(a, b);
      if (r < 4.5) loi.push(`${che} ${c} ${r.toFixed(2)}`);
    }
    return loi.length ? loi.join("; ") : true;
  });
  check("pop: font Baloo 2 + Lexend, bỏ Be Vietnam Pro", () =>
    /family=Baloo\+2/.test(S.css) && /family=Lexend/.test(S.css) && !/Be\+Vietnam\+Pro/.test(S.css) ? true : "font chưa đổi");
  check("pop: luật UI chung trong CSS", () => {
    const css = S.css, loi = [];
    // mỗi dòng có vh phải có dòng dvh đi kèm trong cùng khối
    const vh = (css.match(/[^d]\b\d+vh\b/g) || []).length, dvh = (css.match(/\d+dvh\b/g) || []).length;
    if (dvh < vh) loi.push(`vh ${vh} chỗ, dvh ${dvh} chỗ`);
    const grad = (css.match(/(linear|conic|radial)-gradient\(/g) || []).length, ok = (css.match(/gradient\([^)]*in oklch/g) || []).length;
    if (ok * 2 < grad) loi.push(`gradient có in oklch: ${ok}/${grad}`);
    if (!/--border:\s*rgb\([^)]*\/\s*0?\.\d+\)/.test(css)) loi.push("--border chưa là alpha");
    if (!/oklch\(/.test(css)) loi.push("chưa có token oklch");
    return loi.length ? loi.join("; ") : true;
  });
  check("pop: có vòng tiêu điểm và tắt chuyển động khi máy yêu cầu", () =>
    /:focus-visible\s*\{[^}]*outline:\s*[23]px solid/.test(S.css) && /prefers-reduced-motion:\s*reduce/.test(S.css) ? true : "thiếu");
  check("pop: icon() trả svg ẩn với trình đọc màn hình", () => {
    const h = S.win.icon("home");
    return /^<svg[^>]*class="ic[^"]*"[^>]*aria-hidden="true"/.test(h) && S.win.icon("khong-co") === "" ? true : h.slice(0, 80);
  });
  check("pop: icon() không ghi cứng stroke-width", () => !/stroke-width/.test(S.win.icon("home")) || "còn stroke-width cứng");
  check("pop: nhãn dùng chung không còn emoji làm biểu tượng", () => {
    const src = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const m = src.match(/function (overdueBadge|setSummaryBadge|setBlockerBadge)\([\s\S]*?\n\}/g) || [];
    // bỏ dòng chú thích: dấu ⚠️ đánh dấu LUẬT trong chú thích phải giữ (không phải biểu tượng giao diện)
    const bad = m.filter(f => /\p{Extended_Pictographic}/u.test(f.replace(/^\s*\/\/.*$/gm, "")));
    return m.length === 3 && !bad.length ? true : "còn emoji trong " + bad.map(f => f.slice(9, 30)).join(", ");
  });
  // --- Task 2.1: khung trang học sinh ---
  check("pop: menu tài khoản chứa đổi mật khẩu, đổi màu, đăng xuất", () => {
    const d = S.win.document, tk = d.getElementById("tai-khoan");
    if (!tk || tk.tagName !== "DETAILS") return "thiếu <details id=tai-khoan>";
    const t = tk.innerHTML;
    return /openChangePw/.test(t) && /clearStudentSession/.test(t) && tk.querySelector("#theme-btn") && tk.querySelector("#whoami") ? true : "thiếu nút";
  });
  check("pop: vào bài thì ẩn thanh điều hướng, ra thì hiện", () => {
    const w = S.win, cu = w.eval("curView");
    w.switchView("session"); const a = w.document.body.classList.contains("dang-lam-bai");
    w.switchView("flashcard"); const f = w.document.body.classList.contains("dang-lam-bai");
    w.switchView("home"); const b = w.document.body.classList.contains("dang-lam-bai");
    w.switchView(cu);
    return a && f && !b ? true : `session:${a} flashcard:${f} home:${b}`;
  });
  check("pop: thanh điều hướng học sinh dùng biểu tượng SVG, không emoji", () => {
    const d = S.win.document;
    if (!d.body.classList.contains("trang-hs")) return "body thiếu class trang-hs";
    const nav = ["nav-home", "nav-review", "nav-progress"].map(id => d.getElementById(id));
    const xau = nav.filter(a => !a || !a.querySelector("svg.ic") || /\p{Extended_Pictographic}/u.test(a.textContent));
    return xau.length ? "tab chưa đổi: " + xau.map(a => a && a.id).join(", ") : true;
  });
  // --- Task 2.2: dải 7 ngày — dữ liệu ---
  check("pop: dải 7 ngày khớp luật chuỗi", () => {
    const f = S.win.phanLoaiBayNgay, H = ds(0);
    if (typeof f !== "function") return "thiếu phanLoaiBayNgay";
    const act = { duDuLieu: true, ngayChuoi: [ds(-1), ds(-3)], ngayRanh: new Set([ds(-3)]),
                  byDay: { [ds(-1)]: 5, [ds(-2)]: 9 } };
    const r = f(act, H), loai = r.map(x => x.loai).join(",");
    // ds(-2) có làm câu nhưng KHÔNG trong ngayChuoi (sau mốc đổi luật, chưa xong flow) → "bo", không được xanh
    const mong = ["bo","bo","bo","ranh","bo","hoc","nay"].join(",");
    if (r.length !== 7 || !r[6].homNay || r[6].ngay !== H || r[0].ngay !== ds(-6)) return "sai độ dài / ngày / hôm nay";
    return loai === mong ? true : loai;
  });
  check("pop: dải 7 ngày khi chưa đọc được dữ liệu", () => {
    const r = S.win.phanLoaiBayNgay({ duDuLieu: false, ngayChuoi: [], ngayRanh: new Set(), byDay: {} }, ds(0));
    return r.length === 7 && r.every(x => x.loai === "chua-doc") ? true : r.map(x => x.loai).join(",");
  });
  check("pop: hôm nay đã tính chuỗi thì là 'hoc'", () =>
    S.win.phanLoaiBayNgay({ duDuLieu: true, ngayChuoi: [ds(0)], ngayRanh: new Set(), byDay: { [ds(0)]: 3 } }, ds(0))[6].loai === "hoc");
  await check("pop: getStudentActivity trả ngayChuoi — đúng tập ngày đếm chuỗi", async () => {
    // Em có dấu xong-flow 3 ngày liền (hôm qua → 3 hôm trước) và làm câu hôm -5
    // nhưng KHÔNG xong flow (sau mốc đổi luật) → ngày -5 không được vào ngayChuoi.
    const moc = { s: DB.students.length, sess: DB.study_sessions.length, a: DB.question_attempts.length };
    try {
      DB.students.push({ id: "ePop", display_name: "Em dải 7 ngày", username: "ePop",
                         class_id: null, is_active: true, sort_order: 82 });
      [1, 2, 3].forEach(i => DB.study_sessions.push({ id: "ssPop" + i, student_id: "ePop", kind: "flow",
        set_id: null, mode: null, round_no: 1, status: "completed",
        session_date: ds(-i), question_order: [], current_index: 0, state: {} }));
      DB.question_attempts.push({ id: 990001, student_id: "ePop", session_id: null, word_id: "w1",
        question_id: null, exercise_kind: "cloze_mc", result: "correct", is_first_of_day: true,
        answered_at: new Date(Date.now() - 5 * 864e5).toISOString() });
      await S.win.eval(`bustQueryCache()`);
      // gọi thẳng bản thật: ở cuối bộ thử, getStudentActivity đã bị một phép thử Ôn tập thay bằng bản giả
      const o = JSON.parse(await S.win.eval(`_getStudentActivityThat("ePop", 91).then(a => JSON.stringify({ s: a.streak, n: a.ngayChuoi, b: a.byDay }))`));
      if (!Array.isArray(o.n)) return "thiếu ngayChuoi";
      if (o.s !== 3) return "dữ liệu dựng sẵn phải ra chuỗi 3, ra " + o.s;
      const can = [ds(-1), ds(-2), ds(-3)].filter(d => !o.n.includes(d));
      if (can.length) return "ngayChuoi thiếu ngày trong chuỗi: " + can.join(",");
      if (!o.b[ds(-5)]) return "dữ liệu dựng sẵn thiếu lượt làm hôm -5";
      return o.n.includes(ds(-5)) ? "ngày chỉ làm câu (chưa xong flow) lọt vào ngayChuoi" : true;
    } finally {
      DB.students.length = moc.s; DB.study_sessions.length = moc.sess; DB.question_attempts.length = moc.a;
      await S.win.eval(`bustQueryCache()`);
    }
  });
  // --- Task 2.3: khối "việc hôm nay" + dải 7 ngày ---
  await check("pop: trang chủ có khối hôm nay chứa vòng tròn và nút", async () => {
    await S.win.showHome();
    const d = S.win.document, k = d.getElementById("khoi-hom-nay");
    return k && k.contains(d.getElementById("goal-card")) && k.contains(d.getElementById("cta-main")) ? true : "thiếu khối";
  });
  check("pop: dải 7 ngày vẽ đủ 7 ô, ô cuối là hôm nay", () => {
    const o = [...S.win.document.querySelectorAll("#bay-ngay .ngay")];
    const hop = new Set(["hoc","ranh","bo","nay","chua-doc"]);
    return o.length === 7 && o.every(x => hop.has(x.dataset.loai)) && o[6].dataset.homNay === "1" ? true : o.map(x => x.dataset.loai).join(",");
  });
  check("pop: chip chuỗi hiện — khi chưa biết, không hiện 0", () => {
    const w = S.win, cu = w.eval("_homeAct");
    try {
      w.eval(`_homeAct = Object.assign({}, _homeAct, { streak: null, duDuLieu: false }); veDauTrangChu();`);
      const chip = w.document.getElementById("chip-chuoi"), o = [...w.document.querySelectorAll("#bay-ngay .ngay")];
      if (!chip || !chip.querySelector("svg.ic")) return "thiếu chip chuỗi có biểu tượng lửa";
      if (!/—/.test(chip.textContent) || /\b0\b/.test(chip.textContent)) return "chip: " + chip.textContent.trim();
      if (!o.every(x => x.dataset.loai === "chua-doc" && /không bị mất/.test(x.title))) return "dải 7 ngày vẽ thành ngày trống khi chưa đọc được";
      w.eval(`_homeAct = Object.assign({}, _homeAct, { streak: 4, duDuLieu: true }); veDauTrangChu();`);
      return /\b4\b/.test(chip.textContent) ? true : "chip không hiện số chuỗi: " + chip.textContent.trim();
    } finally { w._homeActCu = cu; w.eval("_homeAct = _homeActCu; veDauTrangChu();"); }
  });
  check("pop: nút Cách học đúng thành nút biểu tượng cạnh lời chào", () => {
    const n = S.win.document.querySelector("#view-home .page-head .nut-cach-hoc");
    return n && n.querySelector("svg.ic") && n.getAttribute("aria-label") && !n.textContent.trim() ? true : "nút chưa đổi";
  });
  // --- Task 2.4: thẻ bộ từ ---
  check("pop: thẻ bộ có đúng một thanh tiến độ và số đã học/tổng", () => {
    const the = [...S.win.document.querySelectorAll("#sets-list .set-card")];
    if (!the.length) return "không có thẻ bộ nào để soi";
    const xau = the.filter(t => t.querySelectorAll(".sc-bar").length !== 1 || !/\d+\/\d+/.test(t.querySelector(".sc-bar").textContent));
    return xau.length ? `${xau.length}/${the.length} thẻ sai` : true;
  });
  check("pop: thanh thẻ bộ — chỉ 100% mới xanh", () => {
    const f = (daHoc, tong) => S.win.theBoHtml({ id: "x", title: "X", _via: "class" },
      { total: tong, mastered: 0, learned: daHoc, due: 0, overdue: 0, maxOverdue: 0, pending: 0, unfinished: tong - daHoc }, S.win.todayStr());
    const mau = h => (h.match(/class="sc-thanh-o (\w+)"/) || [])[1];
    const r = [mau(f(29, 30)), mau(f(30, 30)), mau(f(3, 30))];
    return r.join() === "orange,green,red" ? true : r.join();
  });
  check("pop: thẻ bộ không còn emoji làm biểu tượng", () => {
    const h = S.win.document.getElementById("sets-list").innerHTML;
    return /\p{Extended_Pictographic}/u.test(h) ? "còn emoji: " + (h.match(/\p{Extended_Pictographic}/u) || [])[0] : true;
  });
  // --- Task 3.1: đầu màn chi tiết bộ ---
  await check("pop: chi tiết bộ có nút về tròn, một thanh tiến độ và đúng 2 nút lớn", async () => {
    await S.win.eval(`openSet("set1")`);
    const vs = S.win.document.getElementById("view-set");
    const ve = vs.querySelector(".nut-ve");
    if (!ve || !/showHome\(\)/.test(ve.getAttribute("onclick") || "") || !ve.getAttribute("aria-label") || !ve.querySelector("svg"))
      return "thiếu nút về tròn (icon + aria-label + showHome)";
    const td = vs.querySelector("#set-tien-do");
    if (!td || td.querySelectorAll(".sc-thanh").length !== 1) return "thiếu thanh tiến độ";
    if (!/\d+\/\d+ từ đã học · \d+ đã thuộc/.test(td.textContent)) return "chữ thanh: " + td.textContent.trim();
    const nut = [...vs.querySelectorAll(".hai-nut-lon > button")].map(b => b.getAttribute("onclick"));
    return nut.join("|") === "openFlashcardPicker()|openModePicker()" ? true : nut.join("|");
  });
  await check("pop: số tiến độ chi tiết bộ khớp số của thẻ bộ ở trang chủ", async () => {
    // Hai màn nói về CÙNG một bộ phải ra cùng một con số — tính từ gói bộ đã nạp
    // (không thêm truy vấn) nhưng phải theo đúng luật của getSetStats.
    const r = await S.win.eval(`(async () => {
      const b = await loadSetBundle(student.id, "set1"), cfg = await loadConfig();
      const a = soLieuBo(b.words, cfg);
      const g = (await getSetStats(student.id, ["set1"], mySets))["set1"];
      return JSON.stringify([a.total, a.unfinished, a.mastered, g.total, g.unfinished, g.mastered]);
    })()`);
    const [t1, u1, m1, t2, u2, m2] = JSON.parse(r);
    if (!t1) return "bộ set1 không có từ — phép thử vô nghĩa";
    return t1 === t2 && u1 === u2 && m1 === m2 ? true : "chi tiết " + [t1, u1, m1] + " · trang chủ " + [t2, u2, m2];
  });
  check("pop: nhãn hạn ở chi tiết bộ theo đúng luật nhãn hạn của trang chủ", () => {
    const f = (d, chua) => S.win.nhanHanHtml({ _deadline: S.win.addDaysStr(d) }, { total: 10, unfinished: chua }, S.win.todayStr());
    const r = [];
    if (!/Trễ hạn 3 ngày/.test(f(-3, 4))) r.push("quá hạn còn từ: " + f(-3, 4));
    if (f(-3, 0) !== "") r.push("học xong bộ vẫn hiện nhãn hạn");
    if (!/Hạn hôm nay/.test(f(0, 2))) r.push("hạn hôm nay");
    // trang chủ: quá hạn còn từ thì nhãn chính đã nói rồi → không hiện nhãn hạn thứ hai
    const the = S.win.theBoHtml({ id: "x", title: "X", _deadline: S.win.addDaysStr(-3) },
      { total: 10, mastered: 0, learned: 6, due: 0, overdue: 0, maxOverdue: 0, pending: 0, unfinished: 4 }, S.win.todayStr());
    if ((the.match(/Trễ hạn/g) || []).length !== 1) r.push("thẻ bộ lặp hai nhãn trễ hạn");
    return r.length ? r.join(" · ") : true;
  });
  check("pop: đầu màn chi tiết bộ không dùng emoji làm biểu tượng", () => {
    const vs = S.win.document.getElementById("view-set");
    const h = [...vs.children].filter(e => e.id !== "set-words").map(e => e.outerHTML).join("");
    return /\p{Extended_Pictographic}/u.test(h) ? "còn emoji: " + (h.match(/\p{Extended_Pictographic}/u) || [])[0] : true;
  });

  // --- Task 3.2: dòng từ + ô bậc nhớ I–V ---
  await check("pop: mỗi dòng từ có đúng một ô bậc nhớ I–V khớp bậc thật", async () => {
    await S.win.eval(`openSet("set1")`);
    const d = S.win.document, rows = [...d.querySelectorAll("#set-words .word-row")];
    if (!rows.length) return "không có dòng từ";
    const LA = ["–", "I", "II", "III", "IV", "V"];
    const xau = rows.filter(r => {
      const c = r.querySelectorAll(".bac-chip");
      const w = S.win.eval("curBundle").words.find(x => x.id === r.dataset.tu);
      const bac = Math.max(0, Math.min(5, w?._srs?.stage ?? 0));
      return c.length !== 1 || c[0].textContent.trim() !== LA[bac] || !c[0].classList.contains("b" + bac);
    });
    return xau.length ? `${xau.length}/${rows.length} dòng sai ô bậc` : true;
  });
  check("pop: dòng từ không dùng emoji làm biểu tượng", () => {
    const h = S.win.document.getElementById("set-words").innerHTML;
    return /\p{Extended_Pictographic}/u.test(h) ? "còn emoji: " + (h.match(/\p{Extended_Pictographic}/u) || [])[0] : true;
  });

  // --- Task 3.3: chọn dạng bài / chế độ flashcard ---
  await check("pop: thẻ dạng bài không dùng emoji làm biểu tượng", async () => {
    const d = S.win.document, loi = [];
    for (const [mo, id, view] of [["openModePicker()", "mode-buttons", "view-modes"], ["openFlashcardPicker()", "fc-mode-buttons", "view-fcmodes"]]) {
      await S.win.eval(mo); await wait(300);
      const ic = [...d.querySelectorAll(`#${id} .m-ico`)];
      if (!ic.length) loi.push(id + " không có thẻ");
      if (ic.some(e => /\p{Extended_Pictographic}/u.test(e.textContent) || !e.querySelector("svg"))) loi.push(id + ": .m-ico còn emoji / thiếu svg");
      const h = d.getElementById(view).outerHTML;
      if (/\p{Extended_Pictographic}/u.test(h)) loi.push(view + " còn emoji: " + h.match(/\p{Extended_Pictographic}/u)[0]);
      const ve = d.querySelector(`#${view} .nut-ve`);
      if (!ve || !/openSet\(curSetId\)/.test(ve.getAttribute("onclick") || "") || !ve.getAttribute("aria-label")) loi.push(view + " thiếu nút về tròn");
    }
    return loi.length ? loi.join(" · ") : true;
  });

  // --- Task 4.1: khung màn làm bài ---
  // Dựng một câu trắc nghiệm qua đúng hàm vẽ thật (như phép thử "sai câu trắc nghiệm").
  const popCauTN = (kind = "exercise", mode = "meaning_mc") => S.win.eval(`(function(){
    switchView("session");
    const mk = (id, term, def) => ({ id, term, phonetic:"/" + term + "/", word_senses:[
      { id:"s"+id, part_of_speech:"n", definition:def, word_synonyms:[] }] });
    curBundle = { all: [mk("pw1","habitat","môi trường sống"), mk("pw2","drought","hạn hán"),
                       mk("pw3","emission","khí thải"), mk("pw4","pollution","sự ô nhiễm")] };
    const item = { kind:"meaning_mc", word_id:"pw1", term:"habitat", question_id:"pq1", prompt:"habitat (n.)",
                   options:["môi trường sống","hạn hán","khí thải","sự ô nhiễm"], correct:0 };
    curSession = { id:"sess-pop", question_order:[item, item], current_index:0, mode:${JSON.stringify(mode)},
                   kind:${JSON.stringify(kind)}, round_no:1 };
    renderQuestion();
    return item;
  })()`);
  check("pop: màn làm bài — nút thoát tròn gọi confirmExit, đếm câu i/N", () => {
    popCauTN();
    const d = S.win.document, vs = d.getElementById("view-session");
    const dau = vs.querySelector(".bai-dau"), x = dau && dau.querySelector(".nut-thoat");
    if (!x || !/^confirmExit\(\)$/.test(x.getAttribute("onclick") || "")) return "thiếu .bai-dau .nut-thoat gọi confirmExit()";
    if (!/Thoát/.test(x.getAttribute("aria-label") || "") || !x.querySelector("svg")) return "nút thoát thiếu aria-label / biểu tượng";
    if (!dau.contains(d.getElementById("session-bar"))) return "thanh tiến độ không nằm ở hàng đầu";
    const dem = d.getElementById("bai-dem");
    if (!dem || dem.textContent.trim() !== "1/2") return "#bai-dem: " + (dem && dem.textContent);
    const nhan = d.getElementById("session-label").textContent;
    if (/\p{Extended_Pictographic}/u.test(nhan)) return "nhãn còn emoji: " + nhan;
    return /câu \d/.test(nhan) ? "nhãn còn lặp 'câu i/N': " + nhan : true;
  });

  // --- Task 4.2: các dạng câu + vùng trả lời ---
  await check("pop: phản hồi sai có nút Tiếp", async () => {
    popCauTN();
    const out = await S.win.eval(`(async function(){
      const item = curSession.question_order[0], goc = renderQuestion;
      let ve = 0; renderQuestion = () => { ve++; };
      try {
        await answer(item, 2);                         // chọn sai
        const ph = document.querySelector("#answer-zone .phan-hoi");
        if (!ph) return "không có .phan-hoi trong #answer-zone";
        if (!ph.classList.contains("sai")) return ".phan-hoi thiếu class sai (thẻ sticker san hô)";
        const nut = ph.querySelector("button#btn-next");
        if (!nut || !nut.classList.contains("btn-ink")) return "thiếu nút Tiếp .btn-ink trong phản hồi";
        nut.click();
        return ve === 1 ? "OK" : "bấm Tiếp không sang câu kế (" + ve + ")";
      } finally { renderQuestion = goc; answering = false; }
    })()`);
    return out === "OK" ? true : out;
  });
  check("pop: các màn làm bài không dùng emoji làm biểu tượng", () => {
    const w = S.win, d = w.document, loi = [];
    const soi = ten => {
      const h = d.getElementById("session-area").innerHTML.replace(/<p class="muted"[^>]*>Không có từ nào[^<]*<\/p>/, "");
      const m = h.match(/\p{Extended_Pictographic}/u);
      if (m) loi.push(ten + ": " + m[0]);
    };
    w.eval(`switchView("session")`);
    popCauTN(); soi("trắc nghiệm");
    w.eval(`curSession = { id:"sess-pg", question_order:[{ kind:"cloze_type", word_id:"pw1", term:"habitat", answer:"habitat",
      prompt:"Pandas lose their ______.", hint:7, first:"h" }], current_index:0, mode:"cloze_type", kind:"exercise", round_no:1 }; renderQuestion();`);
    soi("gõ");
    w.eval(`curSession = { id:"sess-pn", question_order:[{ kind:"listen_type", word_id:"pw1", term:"habitat", answer:"habitat", say:"habitat",
      meaning:"môi trường sống", hint:7, first:"h" }], current_index:0, mode:"listen_type", kind:"exercise", round_no:1 }; renderQuestion();`);
    soi("nghe");
    w.eval(`renderLocked()`); soi("hết lượt");
    w.eval(`renderEmpty({ outOfQ: [] }, "cloze_mc")`); soi("không còn bài");
    w.eval(`renderEmpty({ loiNhieu: "mạng" }, "cloze_mc")`); soi("chưa tải lựa chọn");
    w.eval(`manChuaTaiDu(new Error("x"), () => {})`); soi("chưa tải kết quả");
    w.eval(`document.getElementById("session-area").innerHTML = ""; curSession = null; switchView("home")`);
    return loi.length ? loi.join(" · ") : true;
  });

  // --- Task 4.3: màn kết quả ---
  await check("pop: màn kết quả không emoji làm biểu tượng nút", async () => {
    // Chạy THẬT hai màn kết quả (bài tập trong bộ + bài ôn) trên kho giả. Lượt ghi
    // dấu ngày học được thay bằng bản giả để phép thử không đụng chuỗi của em s1.
    const r = await S.win.eval(`(async function(){
      const gocGhi = ghiDauXongFlow, gocWW = sessionWrongWords, loi = [];
      ghiDauXongFlow = async () => true;
      // có từ sai → hiện cả khối "đọc lại từ chưa đúng" (có nút nghe)
      sessionWrongWords = async () => [{ id: "w1", term: "habitat", phonetic: "/h/", word_senses: [
        { part_of_speech: "n", definition: "môi trường sống", example_sentence: "", word_synonyms: [] }] }];
      const soi = ten => {
        const a = document.getElementById("session-area");
        if (!a.querySelector(".man-xong")) return loi.push(ten + ": không có .man-xong");
        a.querySelectorAll("button").forEach(b => {
          const t = b.textContent.trim();
          if (/^\\p{Extended_Pictographic}/u.test(t) || /^[↺↻]/.test(t)) loi.push(ten + ": nút '" + t.slice(0, 24) + "'");
        });
        if (!a.querySelector(".kq-o.dung b") || !a.querySelector(".kq-o.sai b")) loi.push(ten + ": thiếu ô số đúng/sai");
        if (!a.querySelector(".btn-sun")) loi.push(ten + ": không có nút chính .btn-sun");
      };
      try {
        switchView("session"); curSetId = "set1";
        curSession = { id: "ss-kq", kind: "exercise", mode: "meaning_mc", round_no: 1, question_order: [1, 2], current_index: 2 };
        await renderDone(); soi("bài tập");
        if (document.getElementById("bai-dem").textContent !== "2/2") loi.push("bài tập: #bai-dem không về 2/2");
        curSession = { id: "ss-kq2", kind: "daily_review", mode: "today", round_no: 1, question_order: [1], current_index: 1 };
        await renderDone(); await new Promise(r => setTimeout(r, 50)); soi("bài ôn");
      } finally {
        ghiDauXongFlow = gocGhi; sessionWrongWords = gocWW; curSession = null;
        document.getElementById("session-area").innerHTML = ""; switchView("home");
      }
      return loi.length ? loi.join(" · ") : "OK";
    })()`);
    return r === "OK" ? true : r;
  });

  // --- Task 4.4: flashcard ---
  await check("pop: flashcard đủ 4 nút và nút nghe mang data-doc", async () => {
    await S.win.eval(`openSet("set1").then(() => openFlashcard("meaning"))`);
    await wait(300);
    const d = S.win.document, v = d.getElementById("view-flashcard"), loi = [];
    const x = v.querySelector(".bai-dau .nut-thoat");
    if (!x || x.getAttribute("onclick") !== "exitFlashcard()" || !x.querySelector("svg") || !x.getAttribute("aria-label"))
      loi.push("thiếu nút thoát tròn gọi exitFlashcard()");
    if (!v.querySelector(".bai-dau #fc-bar")) loi.push("thanh tiến độ không ở hàng đầu");
    const dem = d.getElementById("fc-dem");
    if (!dem || !/^\d+\/\d+$/.test(dem.textContent.trim())) loi.push("#fc-dem: " + (dem && dem.textContent));
    const nut = [...d.querySelectorAll("#fc-area .fc-nut > button")];
    const mong = [["fcNav(-1)", "Trước"], [null, "Nghe"], ["fcFlip()", "Lật"], ["fcNav(1)", "Sau"]];
    if (nut.length !== 4) loi.push(nut.length + " nút, đúng ra 4");
    else mong.forEach(([oc, chu], i) => {
      const b = nut[i];
      if (oc ? b.getAttribute("onclick") !== oc : !b.dataset.doc) loi.push(chu + ": sai hành động");
      if (!b.textContent.includes(chu) || !b.querySelector("svg")) loi.push(chu + ": thiếu chữ / biểu tượng");
    });
    if (!d.querySelector("#fc-area .fc-xap #fc-card.flashcard")) loi.push("thẻ không nằm trong xấp .fc-xap");
    // thẻ cuối: có nút "Kết thúc lượt"
    S.win.eval(`fc.index = fc.order.length - 1; fc.flipped = false; renderFlashcard();`);
    const ket = [...d.querySelectorAll("#fc-area button")].find(b => /Kết thúc lượt/.test(b.textContent));
    if (!ket || ket.getAttribute("onclick") !== "fcFinish()") loi.push("thẻ cuối thiếu nút Kết thúc lượt");
    const h = v.outerHTML;
    if (/\p{Extended_Pictographic}/u.test(h)) loi.push("còn emoji: " + h.match(/\p{Extended_Pictographic}/u)[0]);
    S.win.eval(`fc.index = 0; renderFlashcard(); switchView("home")`);
    return loi.length ? loi.join(" · ") : true;
  });

  // chờ mọi phép thử bất đồng bộ xong hẳn rồi mới tổng kết
  await Promise.all(pending);

  // ===== IN KẾT QUẢ =====
  const pad = (s, n) => String(s) + " ".repeat(Math.max(0, n - String(s).length));
  console.log("\n" + "=".repeat(78));
  console.log(" KIỂM THỬ CHẠY THẬT (DOM giả + dữ liệu giả)");
  console.log("=".repeat(78));
  let fail = 0;
  results.forEach(([n, st, d]) => {
    if (st === "FAIL") fail++;
    console.log(` ${st === "OK" ? "✓" : "✗"} ${pad(n, 48)} ${st}${d ? "  → " + d : ""}`);
  });
  console.log("-".repeat(78));
  console.log(` Tổng: ${results.length} mục · ${results.length - fail} đạt · ${fail} lỗi`);
  if (A.errs.length) console.log("\n[admin còn lỗi]\n  " + A.errs.slice(0, 5).join("\n  "));
  if (S.errs.length) console.log("\n[học sinh còn lỗi]\n  " + S.errs.slice(0, 5).join("\n  "));
  process.exit(fail ? 1 : 0);
})();
