// ============================================================
// SAO LƯU DỮ LIỆU SUPABASE — chạy hằng tuần bởi .github/workflows/sao-luu.yml
// ============================================================
// Vì sao có file này: GitHub chỉ giữ MÃ NGUỒN. Toàn bộ dữ liệu học sinh nằm ở Supabase,
// mất là mất hẳn. Script đọc MỌI bảng, mỗi bảng một file JSON, kèm tom-tat.json.
//
// Không thêm thư viện: Node 22 có sẵn fetch. Cách dùng:
//   SUPABASE_URL=... SUPABASE_KEY=... node kiem-thu/sao-luu.js [thư mục ra, mặc định: sao-luu]
const fs = require("fs");
const path = require("path");

// Danh sách bảng lấy từ KHO-THAT.md §6. Thêm bảng mới vào kho thì thêm ở đây
// (phép thử so danh sách này với file migration nên quên là báo đỏ).
// Giá trị = cột dùng để xếp thứ tự. Phân trang mà không xếp thứ tự cố định thì
// hai trang có thể trùng/hụt dòng.
const BANG = {
  admin_settings: "id", app_config: "key", classes: "id",
  daily_activity: "student_id,activity_date", exercise_bank_sentences: "id",
  flashcard_marks: "id", question_attempts: "id", questions: "id",
  review_logs: "id", srs_states: "id", student_class_history: "id",
  student_progress: "id", students: "id", study_sessions: "id",
  vocab_set_assignments: "id", vocab_set_groups: "id", vocab_sets: "id",
  vocab_words: "id", word_senses: "id", word_synonyms: "id",
};
// V3-MIGRATION.sql đã bỏ bốn bảng này. Còn thì chép, không còn (404) thì thôi — không phải lỗi.
const BANG_DA_BO = ["daily_activity", "exercise_bank_sentences", "review_logs", "student_progress"];
const TRANG = 1000; // Supabase chặn cứng 1000 dòng/lượt (BAT-DAU-TAI-DAY §4.1)

async function docBang(url, key, bang, cot) {
  const order = cot.split(",").map(c => c + ".asc").join(",");
  // Một cột → lật trang bằng MỐC (cot > dòng cuối). offset trên mã uuid ngẫu nhiên: em làm bài lúc
  // sao lưu chèn dòng vào giữa là trang sau lệch → trùng/sót dòng (rà soát 20/12 R3).
  const moc = !cot.includes(",");
  const hang = [];
  for (;;) {
    const sau = moc ? (hang.length ? `&${cot}=gt.${encodeURIComponent(hang[hang.length - 1][cot])}` : "")
                    : `&offset=${hang.length}`;
    const u = `${url}/rest/v1/${bang}?select=*&order=${order}&limit=${TRANG}${sau}`;
    const r = await fetch(u, { headers: { apikey: key, Authorization: "Bearer " + key } });
    if (!r.ok) throw new Error(`HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
    const trang = await r.json();
    // Dừng khi trang RỖNG chứ không phải khi "ít hơn 1000": máy chủ có thể cắt thấp hơn
    // mức ta xin, và dừng sớm là âm thầm mất dữ liệu.
    if (!trang.length) return hang;
    // Không đọc được mốc thì lần sau lại xin y hệt → lặp mãi. Dừng và báo đỏ.
    if (moc && trang[trang.length - 1][cot] == null) throw new Error(`dòng cuối thiếu cột ${cot} — không lật trang được`);
    hang.push(...trang);
  }
}

async function chay(env, thuMucRa) {
  const url = (env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = env.SUPABASE_KEY || "";
  if (!url || !key) {
    console.error("THIẾU SECRET: cần cả SUPABASE_URL và SUPABASE_KEY.\n" +
      "Vào GitHub → Settings → Secrets and variables → Actions để thêm (xem HUONG-DAN-SAO-LUU.md).");
    return 2;
  }
  fs.mkdirSync(thuMucRa, { recursive: true });
  const tomTat = { thoi_diem: new Date().toISOString(), bang: {}, loi: {} };
  for (const [bang, cot] of Object.entries(BANG)) {
    try {
      const hang = await docBang(url, key, bang, cot);
      fs.writeFileSync(path.join(thuMucRa, bang + ".json"), JSON.stringify(hang));
      tomTat.bang[bang] = hang.length;
      console.log(`✓ ${bang}: ${hang.length} dòng`);
    } catch (e) {
      if (BANG_DA_BO.includes(bang) && /PGRST205/.test(e.message)) { console.log(`– ${bang}: bảng cũ, kho không còn`); continue; }
      tomTat.loi[bang] = String(e.message || e);
      console.error(`✗ LỖI bảng ${bang}: ${tomTat.loi[bang]}`);
    }
  }
  fs.writeFileSync(path.join(thuMucRa, "tom-tat.json"), JSON.stringify(tomTat, null, 2));
  const soLoi = Object.keys(tomTat.loi).length;
  // Thoát 1 để GitHub báo ĐỎ — sao lưu hụt mà báo xanh là cái bẫy tệ nhất.
  if (soLoi) { console.error(`\n${soLoi} bảng lỗi: ${Object.keys(tomTat.loi).join(", ")}`); return 1; }
  console.log(`\nXong: ${Object.keys(BANG).length} bảng.`);
  return 0;
}

module.exports = { BANG, chay };
if (require.main === module)
  chay(process.env, process.argv[2] || "sao-luu").then(c => process.exit(c));
