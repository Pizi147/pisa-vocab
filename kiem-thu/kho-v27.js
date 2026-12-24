// Bốn hàm chỉ đọc của V27, viết lại bằng JavaScript cho kho giả (kiem-thu.js, do-toc-do.js).
// kiem-thu-sql.js so TỪNG DÒNG kết quả ở đây với hàm SQL thật → kho giả không thể trôi khỏi file .sql.
const soSanh = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const theo = (...k) => (a, b) => k.reduce((r, x) => r || soSanh(String(a[x]), String(b[x])), 0);
const COT = ["id", "student_id", "word_id", "stage", "correct_days", "lapses", "is_retired", "self_retired",
             "next_review_date", "auto_qua_han", "hoan_tat_bac_5", "recover_stage", "lan_quen_cuoi"];
const laNghi = s => !!s.is_retired && !s.self_retired;

function srsGon(DB, { p_hom_nay }) {
  const tuCua = new Map(DB.vocab_words.map(w => [String(w.id), w])), dong = [], gom = new Map(), coDong = new Set();
  const boHan = new Set((DB.vocab_set_assignments || []).filter(a => a.deadline && !a.deadline_done).map(a => String(a.set_id)));
  const boTre = new Set((DB.vocab_set_assignments || []).filter(a => a.deadline && a.deadline < p_hom_nay && !a.deadline_done).map(a => String(a.set_id)));
  (DB.srs_states || []).forEach(s => {
    const w = tuCua.get(String(s.word_id)); if (!w) return;
    coDong.add(s.student_id + "|" + s.word_id);
    if (s.self_retired || (!s.is_retired && ((s.stage || 0) < 1 || s.auto_qua_han
        || (!s.hoan_tat_bac_5 && s.next_review_date && s.next_review_date <= p_hom_nay)))) {
      dong.push(Object.fromEntries(COT.filter(c => c in s).map(c => [c, s[c]]))); return;
    }
    const g = { student_id: s.student_id, set_id: boHan.has(String(w.set_id)) ? w.set_id : null, stage: s.stage || 0, is_retired: laNghi(s), hoan_tat_bac_5: !!s.hoan_tat_bac_5 };
    const k = Object.values(g).join("|"); if (!gom.has(k)) gom.set(k, { ...g, n: 0 }); gom.get(k).n++;
  });
  const cap = new Map([...gom.values()].filter(g => boTre.has(String(g.set_id))).map(g => [g.student_id + "|" + g.set_id, g]));
  const thieu = [...cap.values()].flatMap(g => DB.vocab_words.filter(w => String(w.set_id) === String(g.set_id) && !coDong.has(g.student_id + "|" + w.id))
    .map(w => ({ student_id: g.student_id, word_id: w.id })));
  return { dong: dong.sort(theo("student_id", "id")), gom: [...gom.values()], thieu };
}

function tuSapHetCau(DB, { p_moc, p_gop, p_tu_fod, p_so, p_nguong }) {
  const bat = new Map(), soCau = {}, dung = new Map(), fod = new Map();
  (DB.questions || []).forEach(q => { if (q.is_active) { bat.set(String(q.id), String(q.word_id)); soCau[q.word_id] = (soCau[q.word_id] || 0) + 1; } });
  (DB.question_attempts || []).forEach(a => {
    const k = a.student_id + "|" + a.word_id;
    if (a.is_first_of_day && a.answered_at >= p_tu_fod) { if (!fod.has(k)) fod.set(k, []); fod.get(k).push(a); }
    if (a.result !== "correct" || !a.question_id || !(a.answered_at > p_moc) || bat.get(String(a.question_id)) !== String(a.word_id)) return;
    Object.entries(p_gop).forEach(([d, ds]) => { if (!ds.includes(a.exercise_kind)) return;
      if (!dung.has(k)) dung.set(k, {}); (dung.get(k)[d] = dung.get(k)[d] || new Set()).add(String(a.question_id)); });
  });
  const tu = [], it = {};
  (DB.srs_states || []).filter(s => s.stage > 0 && !laNghi(s) && soCau[s.word_id]).sort(theo("student_id", "id")).forEach(s => {
    const d = dung.get(s.student_id + "|" + s.word_id), n = soCau[s.word_id];
    const k = d && Object.fromEntries(Object.entries(d).map(([x, y]) => [x, y.size])), nhieu = k ? Math.max(...Object.values(k)) : 0;
    if (n - nhieu > p_nguong) return;
    if (n <= p_nguong && nhieu < n) { (it[s.student_id] = it[s.student_id] || []).push(s.word_id); return; }
    const f = (fod.get(s.student_id + "|" + s.word_id) || []).sort((x, y) => soSanh(y.answered_at, x.answered_at)).slice(0, Math.max(1, p_so));
    tu.push({ s: s.student_id, w: s.word_id, b: s.stage, c: s.correct_days || 0, k, t: f.length, d: f.filter(a => a.result === "correct").length });
  });
  return { tu, it: Object.entries(it).map(([s, ds]) => ({ s, n: ds.length, w: ds.slice(0, 4) })) };
}

function luotTheoTu(DB, { p_student, p_so, p_ca_game, p_moc7, p_tu }) {
  const ds = (DB.question_attempts || []).filter(a => String(a.student_id) === String(p_student) && (p_ca_game || a.exercise_kind !== "game"))
    .sort((x, y) => soSanh(y.answered_at, x.answered_at) || soSanh(String(x.id), String(y.id)));
  const moc14 = p_moc7 && new Date(Date.parse(p_moc7) - 7 * 864e5).toISOString(), g = new Map();
  ds.forEach(a => {
    if (!g.has(a.word_id)) g.set(a.word_id, { w: a.word_id, d: 0, s: 0, b: 0, n: 0, f: [], t7: false, t14: false });
    const o = g.get(a.word_id);
    if (a.result === "correct") o.d++; else if (a.result === "wrong") o.s++; else if (a.result === "skipped") o.b++;
    if (!a.is_first_of_day) return;
    o.n++; if (o.f.length < Math.max(1, p_so)) o.f.push(a.result === "correct");
    if (p_moc7 && a.answered_at >= p_moc7) o.t7 = true; else if (p_moc7 && a.answered_at >= moc14) o.t14 = true;
  });
  return { tu: [...g.values()].sort(theo("w")),
    gan: p_tu ? ds.filter(a => a.answered_at >= p_tu).map(({ question_id, exercise_kind, result, answered_at }) => ({ question_id, exercise_kind, result, answered_at })) : [] };
}

function tuCuaBo(DB, { p_bo }) {
  const bo = new Set(p_bo.map(String));
  return DB.vocab_words.filter(w => bo.has(String(w.set_id))).sort(theo("term", "id")).map(w => ({ id: w.id, term: w.term, phonetic: w.phonetic ?? null, set_id: w.set_id,
    word_senses: (DB.word_senses || []).filter(d => d.word_id === w.id).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0) || soSanh(String(a.id), String(b.id)))
      .map(d => ({ definition: d.definition, sort_order: d.sort_order ?? null })) }));
}

const HAM = { srs_gon: srsGon, tu_sap_het_cau: tuSapHetCau, luot_theo_tu: luotTheoTu, tu_cua_bo: tuCuaBo };

// TRƯỜNG THỬ dùng chung: kiem-thu-sql.js đổ vào Postgres, kiem-thu-2.js dựng màn thầy + màn em trên đó.
// 16 em · 3 lớp · 8 bộ × 14 từ, đủ cảnh: em đổi lớp, em đã khóa, em chưa xếp lớp, em mới vào, hạn riêng, hạn đã đánh dấu xong,
// từ cho nghỉ / chờ duyệt / từ nợ / xong bậc 5 / bậc 0, em tồn trên 50 từ, em giữ chuỗi, câu đã dùng hết, lượt chơi game.
function truongThu(bayGio = Date.now()) {
  const ma = (k, n) => `27272727-0000-0000-000${k}-${n.toString(16).padStart(12, "0")}`;
  const iso = (ngay, phut = 0) => new Date(bayGio + ngay * 864e5 - phut * 6e4).toISOString();
  const ngay = n => new Date(bayGio + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
  const day = (n, f) => Array.from({ length: n }, (_, i) => f(i)), SO_EM = 16, SO_BO = 8, TU_BO = 14, SO_TU = SO_BO * TU_BO;
  const lop = i => i === 15 ? null : ma(1, i % 3 + 1), em = i => ma(0, i + 1), bo = i => ma(2, i + 1), tu = i => ma(3, i + 1);
  const DB = {
    classes: day(3, i => ({ id: ma(1, i + 1), name: "Lớp thử " + (i + 1), sort_order: i })),
    students: day(SO_EM, i => ({ id: em(i), display_name: "Em thử " + (i + 1), username: "v27_" + i, password_hash: "x",
      class_id: lop(i), is_active: i !== 14, sort_order: i, created_at: iso(i === 4 ? -1 : -90) })),
    student_class_history: [{ id: ma(9, 1), student_id: em(3), old_class_id: ma(1, 2), new_class_id: ma(1, 1), changed_at: iso(-3) }],
    vocab_sets: day(SO_BO, i => ({ id: bo(i), title: "Bộ thử " + (i + 1), is_published: i === 7 })),
    vocab_words: day(SO_TU, i => ({ id: tu(i), set_id: bo(Math.floor(i / TU_BO)), term: "tu" + String((i * 37) % 997).padStart(4, "0"), phonetic: i % 3 ? "/x" + i + "/" : null })),
    word_senses: day(SO_TU, i => i).flatMap(i => day(i % 9 === 0 ? 2 : 1, k => ({ id: ma(4, i * 2 + k + 1), word_id: tu(i),
      definition: "nghĩa " + i + "." + k, part_of_speech: k ? "verb" : "noun", sort_order: 1 - k }))),
    questions: day(SO_TU, i => i).flatMap(i => day(i % 5, k => ({ id: ma(5, i * 5 + k + 1), word_id: tu(i), kind: "cloze_mc",
      content: { sentence: "c" + i, answer: "a" }, is_active: (i + k) % 6 !== 0 }))),
    vocab_set_assignments: [[0, 0, -5], [1, 0, -2], [2, 0, 2], [3, 0, null], [0, 1, -9], [4, 1, -1], [5, 1, 1], [6, 2, -30, true], [1, 2, -4], [2, 2, 0]]
      .map(([b, l, h, xong], i) => ({ id: ma(6, i + 1), set_id: bo(b), class_id: ma(1, l + 1), student_id: null, deadline: h == null ? null : ngay(h), deadline_done: !!xong }))
      .concat([[0, 6, 5], [5, 15, -3], [1, 9, -8, true]].map(([b, e, h, xong], i) => ({ id: ma(6, i + 20), set_id: bo(b), class_id: null, student_id: em(e), deadline: ngay(h), deadline_done: !!xong }))),
    srs_states: [], question_attempts: [], study_sessions: [], flashcard_marks: []
  };
  let n;
  day(SO_EM, i => day(SO_TU, j => {
    // em 0 có đủ dòng và phần lớn đến hạn (tồn > 50); em 4, 12 gần như chưa học; bộ 7 (công khai) ít em đụng
    if (i === 0 ? j >= 104 : (i * 5 + j * 3) % (i === 4 || i === 12 ? 2 : 7) === 0 || (i % 4 === 0 && j < 14) || (j >= 98 && i % 5)) return;
    const no = (i * 3 + j) % 9 === 1, h = no ? 1 : i * 7 + j * 3, nghi = (i + j) % 11 === 0 || (i % 4 === 3 && j > 13 && j < 28), cho = (i + j) % 13 === 0;
    DB.srs_states.push({ id: ma(7, (n = i * SO_TU + j) * 977 % 1801 + 1), student_id: em(i), word_id: tu(j), stage: h % 6, correct_days: h % 5, lapses: h % 4,
      is_retired: nghi || cho, self_retired: cho, auto_qua_han: no,
      hoan_tat_bac_5: h % 6 === 5 && j % 2 ? ngay(-3) : null, recover_stage: j % 17 === 0 ? 3 : null, lan_quen_cuoi: j % 4 ? ngay(-(j % 50)) : null,
      next_review_date: ngay(i === 0 ? -(j % 12) : (i * 5 + j * 7) % 46 - (i % 3 ? 14 : 40)) });
    day((i + j) % 9, k => {   // mỗi (em, từ) tới 8 ngày có làm, lượt đầu ngày + có khi làm thêm
      const lui = -(k * (1 + j % 5)), day2 = (i + j + k) % 3 === 0;
      day(day2 ? 2 : 1, m => { const q = j % 5 ? ma(5, j * 5 + (k + m) % (j % 5) + 1) : null;
        DB.question_attempts.push({ id: ma(8, DB.question_attempts.length + 1), student_id: em(i), word_id: tu(j), question_id: q,
          exercise_kind: ["cloze_mc", "cloze_type", "meaning_mc", "synonym_mc", "game"][(i + j * 2 + k + m) % 5],
          result: ["correct", "correct", "wrong", "correct", "skipped"][(i * 2 + j + k * 3 + m) % 5], is_first_of_day: m === 0, answered_at: iso(lui, m + j / 100) }); });
    });
    if ((i + j) % 10 === 0) DB.flashcard_marks.push({ id: ma(9, 100 + n), student_id: em(i), word_id: tu(j), self_rating: "normal" });
  }));
  DB.srs_states.sort(theo("id"));   // như lượt đọc .order("id") của đường cũ
  // dấu ngày: em 1, 4, 7… giữ chuỗi dài ngắn khác nhau; em 2, 5… hôm nay đã xong; buổi ôn bỏ dở
  day(SO_EM, i => day(20, k => { if (k === 0 ? i % 3 === 2 : i % 3 && k <= i) DB.study_sessions.push({ id: ma(9, 5000 + i * 40 + k), student_id: em(i),
    kind: (i + k) % 4 ? "flow" : "visit", session_date: ngay(-k), status: "in_progress", current_index: 0, question_order: [] }); }));
  DB.study_sessions.push({ id: ma(9, 9000), student_id: em(1), kind: "daily_review", session_date: ngay(-4), status: "in_progress", current_index: 1, question_order: [{ word_id: tu(1) }, { word_id: tu(2) }] });
  return DB;
}
module.exports = { HAM, truongThu };
