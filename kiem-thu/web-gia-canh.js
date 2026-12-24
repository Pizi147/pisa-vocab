// Dữ liệu cảnh cho web giả (mo-web-gia.js): thêm vào kho giả của kiem-thu.js đủ cảnh để em / thầy bấm thử.
// Hình dạng bảng y như kiem-thu.js (KHO-THAT.md). Ngày tính theo giờ Việt Nam, từ đồng hồ lúc gọi (ngày giả cũng theo).
const LECH_VN = 7 * 3600e3;
const ds = n => new Date(Date.now() + LECH_VN + n * 864e5).toISOString().slice(0, 10);
const iso = n => new Date(Date.now() + n * 864e5).toISOString();

function themCanh(DB) {
  DB.classes.push({ id: "c2", name: "Lớp 9B2", sort_order: 1, level: "6.0" });
  const em = (id, ten, user, lop, o = {}) => DB.students.push({ id, display_name: ten, username: user, class_id: lop,
    is_active: true, password_plain: "abc123", level: null, sort_order: DB.students.length, ...o });
  em("s3", "Lê Minh Khoa", "khoa03", "c1");
  em("s4", "Phạm Gia Huy", "huy04", "c2", { is_active: false });                 // em bị khoá
  em("s5", "Đỗ Thị Hồng Nhung", "nhung05", "c2");                                 // vào lớp hôm nay
  em("s6", "Vũ Quốc Bảo", "bao06", "c2");                                         // đổi lớp c1 → c2
  em("s7", "Nguyễn Hoàng Bảo Ngọc Phương Thảo Anh", "thao07", "c1");              // tên rất dài
  DB.student_class_history.push(
    { id: "h5", student_id: "s5", old_class_id: null, new_class_id: "c2", changed_at: iso(0) },
    { id: "h6a", student_id: "s6", old_class_id: null, new_class_id: "c1", changed_at: iso(-40) },
    { id: "h6b", student_id: "s6", old_class_id: "c1", new_class_id: "c2", changed_at: iso(-6) });

  // bộ hạn trong tuần (lớp c1 + c2); bộ trễ hạn đã có sẵn (a1, a2 của kiem-thu.js)
  DB.vocab_sets.push({ id: "set4", title: "IELTS Education", group_id: "g1", is_published: false, sort_order: 3, description: "bộ hạn trong tuần" });
  [["w41", "curriculum", "chương trình học"], ["w42", "assess", "đánh giá"], ["w43", "literacy", "khả năng đọc viết"],
   ["w44", "tuition", "học phí"], ["w45", "compulsory", "bắt buộc"]].forEach(([id, term, nghia], i) => {
    DB.vocab_words.push({ id, term, phonetic: null, set_id: "set4", created_at: iso(-2) });
    DB.word_senses.push({ id: "d" + id, word_id: id, part_of_speech: i === 1 ? "verb" : i === 4 ? "adj" : "noun",
      definition: nghia, example_sentence: "", sort_order: 0 });
  });
  DB.vocab_set_assignments.push(
    { id: "a4c1", set_id: "set4", class_id: "c1", student_id: null, deadline: ds(3), deadline_done: false },
    { id: "a4c2", set_id: "set4", class_id: "c2", student_id: null, deadline: ds(3), deadline_done: false },
    { id: "a1c2", set_id: "set1", class_id: "c2", student_id: null, deadline: ds(-2), deadline_done: false });

  // em s1: bộ 20 từ đang học, chưa tới hạn — trang em chỉ tính chuỗi / "đã xong ôn" khi em có ≥ 20 từ đang học,
  // thiếu thì cảnh "chuỗi 5 ngày" bên dưới là vô lý và Tổng quan của thầy ghi "0 em đã học" dù em ôn xong.
  DB.vocab_sets.push({ id: "set5", title: "IELTS Health", group_id: "g1", is_published: false, sort_order: 4, description: "bộ đang học" });
  DB.vocab_set_assignments.push({ id: "a5c1", set_id: "set5", class_id: "c1", student_id: null, deadline: null, deadline_done: false });
  ["obesity|béo phì", "nutrition|dinh dưỡng", "diet|chế độ ăn", "exercise|tập thể dục", "symptom|triệu chứng", "disease|bệnh",
   "treatment|sự điều trị", "prevent|phòng ngừa", "recover|hồi phục", "vaccine|vắc-xin", "allergy|dị ứng", "stress|căng thẳng",
   "sleep|giấc ngủ", "lifestyle|lối sống", "infection|sự nhiễm trùng", "medicine|thuốc", "surgery|phẫu thuật", "fitness|thể lực",
   "habit|thói quen", "wellbeing|sức khoẻ tinh thần"].forEach((x, i) => {
    const [term, nghia] = x.split("|"), id = "w5" + String(i).padStart(2, "0");
    DB.vocab_words.push({ id, term, phonetic: null, set_id: "set5", created_at: iso(-20) });
    DB.word_senses.push({ id: "d" + id, word_id: id, part_of_speech: ["prevent", "recover"].includes(term) ? "verb" : "noun",
      definition: nghia, example_sentence: "", sort_order: 0 });
    DB.srs_states.push({ id: "r" + id, student_id: "s1", word_id: id, stage: 2 + i % 2, correct_days: 2, lapses: 0, is_retired: false,
      self_retired: false, next_review_date: ds(2 + i % 5), last_result_date: ds(-1 - i % 5) });
  });

  // em s1: từ thầy cho nghỉ (r3 sẵn có là em tự xin nghỉ; r1 quá hạn 2 ngày)
  DB.srs_states.push({ id: "r9", student_id: "s1", word_id: "w5", stage: 2, correct_days: 1, lapses: 1,
    is_retired: true, self_retired: false, next_review_date: ds(5), last_result_date: ds(-4) });
  // em s1: làm bài 5 ngày liền trước hôm nay (lượt đầu ngày + dấu xong buổi ôn) → chuỗi 5 ngày
  let id = 100000;
  for (let d = 1; d <= 5; d++) {
    ["w1", "w2"].forEach((w, k) => DB.question_attempts.push({ id: ++id, student_id: "s1", session_id: "canh" + d, word_id: w,
      question_id: null, exercise_kind: "cloze_mc", result: k ? "wrong" : "correct", is_first_of_day: true, answered_at: iso(-d) }));
    DB.study_sessions.push({ id: "canh-flow" + d, student_id: "s1", kind: "flow", status: "completed", session_date: ds(-d) });
  }
  // đăng nhập thật ở dang-nhap.html: trang so sha256 của mật khẩu gõ vào → mọi em mật khẩu "abc123"
  DB.students.forEach(s => { s.password_hash = require("crypto").createHash("sha256").update("abc123").digest("hex"); });
  return DB;
}

module.exports = { themCanh };
