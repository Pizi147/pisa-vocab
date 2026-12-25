// ============================================================
// KIỂM THỬ SQL — CHẠY V13 TRÊN POSTGRES THẬT
// ============================================================
// Vì sao cần thêm bộ này khi đã có kiem-thu.js:
//   Kho giả bằng JavaScript không biết gì về lược đồ bảng. Nó không biết cột nào
//   NOT NULL, không biết CHECK nào đang canh, và quan trọng nhất: nó KHÔNG THỂ
//   phát hiện một cột bị bỏ quên trong câu lệnh INSERT của hàm chạy trên máy chủ.
//   Đúng chỗ đó là nơi lỗi "mất recover_stage" đã sống suốt từ V8 tới nay.
//
// Bộ này dựng một Postgres TẠM ngay trên máy, chạy lần lượt mọi file migration
// của dự án, rồi chạy V13 và soi kết quả. Không đụng gì tới kho thật.
//
//   node kiem-thu/kiem-thu-sql.js              → thiếu Postgres thì BỎ QUA
//   REQUIRE_SQL=1 node kiem-thu/kiem-thu-sql.js → thiếu Postgres thì BÁO HỎNG
// ============================================================
const { execFileSync, spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

const GOC = path.join(__dirname, "..");
const SQL = path.join(GOC, "sql");
const BAT_BUOC = process.env.REQUIRE_SQL === "1";
const CONG = process.env.KT_PG_PORT || "55433";
const THU_MUC = process.env.KT_PG_DIR || path.join("/var/tmp", "pisa-kt-pg");
const SOCK = "/var/tmp";

// Thứ tự chạy migration — đúng thứ tự PG đã chạy trên kho thật.
const MIGRATIONS = [
  "DATABASE-setup.sql", "MIGRATION-1.sql", "MIGRATION-2.sql", "MIGRATION-3.sql",
  "V3-MIGRATION.sql", "V3-MIGRATION-2.sql", "V3-MIGRATION-3.sql", "V3-MIGRATION-4.sql",
  "V4-MIGRATION-1.sql", "CHAY-TAT-CA-V6.sql", "V7-PHAN-LOAI-FOLDER.sql",
  "V8-MIGRATION-BAC-HOI-PHUC.sql", "V9-MIGRATION-TU-DAY-DO-QUA-HAN.sql",
  "V10-MIGRATION-NGAY-RANH.sql", "V11-MIGRATION-CHUOI-NGAY-HOC.sql",
  "V12-MIGRATION-GHI-NGUYEN-KHOI.sql"
];

function co(lenh) {
  return spawnSync("which", [lenh], { encoding: "utf8" }).status === 0;
}
function timBin() {
  // Ubuntu để các lệnh máy chủ ở /usr/lib/postgresql/<phiên bản>/bin
  const goc = "/usr/lib/postgresql";
  if (!fs.existsSync(goc)) return null;
  const v = fs.readdirSync(goc).sort().pop();
  return v ? path.join(goc, v, "bin") : null;
}

function boQua(lyDo) {
  if (BAT_BUOC) {
    console.error("\n  ✗ BỘ KIỂM THỬ SQL KHÔNG CHẠY ĐƯỢC: " + lyDo);
    console.error("    (REQUIRE_SQL=1 nên đây tính là HỎNG, không phải bỏ qua)\n");
    process.exit(1);
  }
  console.log("\n  ⏭  Bỏ qua bộ kiểm thử SQL: " + lyDo);
  console.log("     Cài PostgreSQL rồi chạy lại để kiểm tra V13 trên kho thật.\n");
  process.exit(0);
}

if (!co("psql")) boQua("máy này không có psql");
const BIN = timBin();
if (!BIN || !fs.existsSync(path.join(BIN, "initdb"))) boQua("không tìm thấy initdb của PostgreSQL");

const moiTruong = { ...process.env, PATH: BIN + ":" + process.env.PATH };
const chay = (lenh, args, opt = {}) =>
  execFileSync(lenh, args, { encoding: "utf8", env: moiTruong, stdio: "pipe", ...opt });

// Postgres không cho chạy bằng root, nên khi là root thì mượn tài khoản postgres.
const laRoot = typeof process.getuid === "function" && process.getuid() === 0;
const nguoi = laRoot ? (spawnSync("id", ["postgres"]).status === 0 ? "postgres" : null) : null;
if (laRoot && !nguoi) boQua("đang chạy bằng root mà máy không có tài khoản postgres");
const suChay = (dong) => laRoot
  ? chay("su", [nguoi, "-c", `PATH=${BIN}:$PATH ` + dong])
  : chay("bash", ["-lc", `PATH=${BIN}:$PATH ` + dong]);

let daBat = false;
function dungMay() {
  if (!daBat) return;
  try { suChay(`pg_ctl -D ${THU_MUC} -m immediate stop`); } catch { /* thôi */ }
  daBat = false;
}
process.on("exit", dungMay);

console.log("\n" + "=".repeat(70));
console.log(" KIỂM THỬ SQL — V13 trên PostgreSQL thật");
console.log("=".repeat(70));

try {
  chay("rm", ["-rf", THU_MUC]);
  chay("mkdir", ["-p", THU_MUC]);
  if (laRoot) { chay("chown", ["-R", nguoi, THU_MUC]); chay("chmod", ["700", THU_MUC]); }
  suChay(`initdb -D ${THU_MUC} -U pisa --auth=trust`);
  suChay(`pg_ctl -D ${THU_MUC} -o "-p ${CONG} -k ${SOCK}" -l ${THU_MUC}/log start`);
  daBat = true;
} catch (e) {
  boQua("không dựng được Postgres tạm: " + String(e.message || e).split("\n")[0]);
}

const psql = (args, opt) => chay("psql",
  ["-h", SOCK, "-p", CONG, "-U", "pisa", "-v", "ON_ERROR_STOP=1", ...args], opt);

// ⚠️ NGÀY PHẢI TÍNH THEO GIỜ VIỆT NAM, KHÔNG DÙNG `current_date`.
// `current_date` là ngày của MÁY CHỦ. Máy CI chạy giờ UTC, mà cả dự án tính ngày
// theo giờ Việt Nam (UTC+7). Từ 17h UTC trở đi hai ngày đó KHÁC NHAU: máy chủ còn
// hôm qua, Việt Nam đã sang hôm nay. Phép thử cắm dòng theo ngày máy chủ rồi hỏi
// một hàm tính theo ngày Việt Nam là hàm tìm không ra — mục đỏ lên mà code không sai.
// Đã dính thật 25/08/2026: chạy lúc chiều thì xanh, CI chạy lúc 00h05 giờ Việt Nam
// thì KT19b đỏ.
const NGAY_VN = "(now() at time zone 'Asia/Ho_Chi_Minh')::date";

// ============================================================
// ⚠️ ĐỌC CẢ HAI LUỒNG RA — KHÔNG THÌ CẢ BỘ PHÉP THỬ SQL LÀ RỖNG
// ============================================================
// Các file .sql báo hỏng bằng `raise notice 'HỎNG ...'`. Postgres đưa notice ra
// luồng LỖI (stderr), còn execFileSync chỉ trả về luồng RA (stdout). Nên phép
// kiểm /HỎNG/ không bao giờ nhìn thấy lời báo hỏng nào — mọi mục đều xanh kể cả
// khi hàm dưới kho sai hoàn toàn.
//
// Đã đo thật 24/08/2026: bẻ phien_con_thieu cho nó luôn trả "buổi đã xong" mà bộ
// SQL vẫn 32/32 đạt.
//
// Hàm này gộp cả hai luồng lại rồi mới đem đi soi.
const psqlCaHai = (args) => {
  const r = spawnSync("psql",
    ["-h", SOCK, "-p", CONG, "-U", "pisa", "-v", "ON_ERROR_STOP=1", ...args],
    { encoding: "utf8", env: moiTruong });
  if (r.error) throw r.error;
  const ra = String(r.stdout || "") + "\n" + String(r.stderr || "");
  if (r.status !== 0) { const e = new Error("psql thoát với mã " + r.status); e.stdout = ra; throw e; }
  return ra;
};

let dat = 0, hong = 0;
const bao = (ten, ok, chiTiet) => {
  if (ok) { dat++; console.log(" ✓ " + ten); }
  else { hong++; console.log(" ✗ " + ten + "\n     → " + String(chiTiet).trim().split("\n").slice(-4).join("\n       ")); }
};

try {
  psql(["-d", "postgres", "-q", "-c", "create database pisa"]);
  psql(["-d", "pisa", "-q", "-c",
        "create extension if not exists pgcrypto; create role anon; create role authenticated;"]);
  bao("dựng được kho trống + vai trò anon/authenticated", true);
} catch (e) { bao("dựng kho trống", false, e.stdout || e.message); }

for (const f of MIGRATIONS) {
  try { psql(["-d", "pisa", "-q", "-f", path.join(SQL, f)]); bao("chạy được " + f, true); }
  catch (e) { bao("chạy được " + f, false, e.stderr || e.stdout || e.message); }
}

// ---- V13: chạy CẢ FILE, rồi chạy LẠI để chắc chắn vô hại khi lặp ----
const V13 = path.join(SQL, "V13-MIGRATION-TOAN-VEN-HOC-TAP.sql");
try { psql(["-d", "pisa", "-q", "-f", V13]); bao("chạy được V13 (cả ba phần)", true); }
catch (e) { bao("chạy được V13 (cả ba phần)", false, e.stderr || e.stdout || e.message); }
try { psql(["-d", "pisa", "-q", "-f", V13]); bao("chạy V13 LẦN HAI vẫn không lỗi (idempotent)", true); }
catch (e) { bao("chạy V13 LẦN HAI vẫn không lỗi (idempotent)", false, e.stderr || e.stdout || e.message); }

try {
  const v = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("phien_ban_ghi_luot() trả về 13", v === "13", "trả về " + v);
} catch (e) { bao("phien_ban_ghi_luot() trả về 13", false, e.stderr || e.message); }

// ---- dựng dữ liệu thử rồi kiểm tra hàm ghi ----
try {
  const loi = psqlCaHai(["-d", "pisa", "-f", path.join(__dirname, "kiem-thu-sql.sql")]);
  bao("hàm ghi V13: lưu recover_stage · xoá đúng lúc · phiên chỉ đi một chiều",
      !/HỎNG/.test(loi), loi);
} catch (e) { bao("hàm ghi V13 (KT1-KT3)", false, e.stderr || e.stdout || e.message); }

// ---- chạy riêng PHẦN C rồi soi kết quả dọn dữ liệu ----
try {
  const cả = fs.readFileSync(V13, "utf8");
  const i = cả.indexOf("-- PHẦN C — SỬA THẬT");
  if (i < 0) throw new Error("không tìm thấy PHẦN C trong V13");
  const tam = path.join(os.tmpdir(), "v13-phan-c.sql");
  fs.writeFileSync(tam, cả.slice(i));
  if (laRoot) chay("chmod", ["644", tam]);
  psql(["-d", "pisa", "-q", "-f", tam]);
  const out = psqlCaHai(["-d", "pisa", "-f", path.join(__dirname, "kiem-thu-sql-sau.sql")]);
  bao("PHẦN C dọn đúng dòng chỉ-bỏ-qua, không đụng dòng trả lời thật, không xoá lịch sử",
      !/HỎNG/.test(String(out)), String(out));
} catch (e) { bao("PHẦN C dọn dữ liệu cũ", false, e.stderr || e.stdout || e.message); }

// ============================================================
// V14 — chạy CẢ FILE, chạy HAI LẦN, rồi kiểm tra từng luật mới
// ============================================================
// ⚠️ Chạy SAU V13 và sau khi PHẦN C đã dọn dữ liệu, đúng thứ tự PG sẽ làm thật.
const V14 = path.join(SQL, "V14-MIGRATION-GHI-CHAC-CHAN.sql");
try { psql(["-d", "pisa", "-q", "-f", V14]); bao("chạy được V14", true); }
catch (e) { bao("chạy được V14", false, e.stderr || e.stdout || e.message); }
try { psql(["-d", "pisa", "-q", "-f", V14]); bao("chạy V14 LẦN HAI vẫn không lỗi (idempotent)", true); }
catch (e) { bao("chạy V14 LẦN HAI vẫn không lỗi (idempotent)", false, e.stderr || e.stdout || e.message); }

try {
  const v = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("phien_ban_ghi_luot() trả về 14", v === "14", "trả về " + v);
} catch (e) { bao("phien_ban_ghi_luot() trả về 14", false, e.stderr || e.message); }

// ⚠️ CHỈ ĐƯỢC CÒN MỘT hàm ghi. Postgres cho hai hàm cùng tên khác số tham số cùng
// tồn tại; để cả hai thì lời gọi 9 tham số của bản web cũ vẫn rơi vào hàm V13 —
// nghĩa là bản vá recover_stage không có tác dụng với đúng máy cần nó nhất.
try {
  const n = psql(["-d", "pisa", "-t", "-A", "-c",
    "select count(*) from pg_proc where proname = 'ghi_luot_tra_loi'"]).trim();
  bao("chỉ còn MỘT hàm ghi (bản 9 tham số của V13 đã bị bỏ)", n === "1",
      "đang có " + n + " hàm cùng tên — lời gọi kiểu cũ sẽ rơi vào hàm V13");
} catch (e) { bao("chỉ còn MỘT hàm ghi", false, e.stderr || e.message); }

try {
  const out = psqlCaHai(["-d", "pisa", "-f", path.join(__dirname, "kiem-thu-sql-v14.sql")]);
  bao("V14: chống ghi trùng · xong-phải-đủ-câu · giữ mốc cho bản web cũ · buổi ôn không nhân đôi",
      !/HỎNG/.test(String(out)), String(out));
} catch (e) { bao("V14 (KT7-KT11)", false, e.stderr || e.stdout || e.message); }

// ============================================================
// FILE SOI PHẢI CHẠY ĐƯỢC KHI KHO CÒN Ở V14 — TỨC LÀ TRƯỚC KHI CHẠY V15
// ============================================================
// ⚠️ Đây là chuyện đã xảy ra thật 25/08/2026. File soi tự nhận là "chạy được
// TRƯỚC và SAU khi chạy V15", PG dán vào kho thật lúc còn ở V14 và nhận lỗi
// `column a.item_index does not exist`. Postgres báo lỗi ngay lúc ĐỌC câu lệnh,
// không đợi tới lúc chạy — nên chỉ cần viết thẳng tên một cột chưa có là cả file
// chết đứng từ đó trở đi.
//
// Phép thử cũ chỉ chạy file soi SAU khi V15 đã chạy, nên lúc ấy cột và hàm đều
// có sẵn — không bao giờ nhìn thấy lỗi này. Mục dưới đây chạy nó ở ĐÚNG lúc PG
// dùng nó lần đầu: kho mới có V14.
try {
  const truoc14 = psql(["-d", "pisa", "-t", "-A", "-c",
    "select (select count(*) from question_attempts) || '/' || (select count(*) from study_sessions)"]).trim();
  const ra14 = psqlCaHai(["-d", "pisa", "-f", path.join(SQL, "KIEM-TRA-TRUOC-SAU-V15.sql")]);
  const sau14 = psql(["-d", "pisa", "-t", "-A", "-c",
    "select (select count(*) from question_attempts) || '/' || (select count(*) from study_sessions)"]).trim();
  bao("KIEM-TRA-TRUOC-SAU-V15.sql chạy được khi kho CHƯA có V15 (còn ở V14)",
      truoc14 === sau14, `trước ${truoc14} · sau ${sau14}`);
  // ⚠️ Mục 7 hỏi chính hàm của V15 nên chưa chạy V15 thì phải NÓI RA là chưa hỏi
  // được — chứ không phải lặng lẽ biến mất. PG nhìn kết quả phải biết mục nào
  // đã soi, mục nào còn để đó.
  bao("chưa có V15 thì mục 7 nói rõ 'CHƯA CHẠY V15' chứ không lặng lẽ bỏ qua",
      /CHƯA CHẠY V15/.test(ra14), ra14.slice(-400));
} catch (e) {
  bao("KIEM-TRA-TRUOC-SAU-V15.sql chạy được khi kho CHƯA có V15 (còn ở V14)",
      false, e.stdout || e.stderr || e.message);
}

// ⚠️ Chạy được thôi CHƯA ĐỦ. Sửa kiểu lười nhất là bỏ hẳn mục 4 đi, hoặc bọc nó
// lại cho nó im lặng trả về rỗng khi chưa có cột — mục trên vẫn xanh. Nên phải
// đo thêm: mục 4 có THẬT SỰ tìm ra ô câu trùng khi cột item_index còn chưa tồn
// tại không. Nó tự suy lại số thứ tự ô y cách PHẦN 2 của V15 sẽ suy. Có thế PG
// mới biết TRƯỚC khi chạy V15 rằng chỉ mục chống trùng sẽ tạo được hay không.
//
// Dựng đúng cảnh thật: một buổi có ĐÚNG MỘT ô, hai dòng trả lời cho ô đó —
// một dòng của bản web mới (có mã lượt), một dòng của bản web cũ (không có mã).
// Hai dòng cùng chỉ về ô số 0, tức là trùng.
try {
  const sid = psql(["-d", "pisa", "-t", "-A", "-c", `
    with base as (select student_id, word_id from question_attempts limit 1),
    s as (
      insert into study_sessions (student_id, kind, mode, session_date, status, question_order)
      select b.student_id, 'daily_review', 'kt-soi-truoc-v15', current_date, 'in_progress',
             jsonb_build_array(jsonb_build_object('word_id', b.word_id::text))
        from base b
      returning id, student_id, (question_order->0->>'word_id')::uuid as w
    )
    insert into question_attempts (student_id, session_id, word_id, exercise_kind, result, idem_key)
    select s.student_id, s.id, s.w, 'meaning_mc', 'correct', k.v
      from s cross join lateral (values (s.id::text || ':0:' || s.w::text), (null)) k(v)
    returning session_id`]).trim().split("\n")[0];
  if (!sid) throw new Error("không dựng được buổi thử — bảng question_attempts đang rỗng");
  const ra = psqlCaHai(["-d", "pisa", "-f", path.join(SQL, "KIEM-TRA-TRUOC-SAU-V15.sql")]);
  // File soi in 8 ký tự đầu của mã buổi cho gọn, nên so 8 ký tự đó — vẫn đủ chỉ
  // ra đúng buổi ta vừa dựng.
  bao("mục 4 của file soi tìm ra ô câu trùng NGAY KHI chưa có cột item_index",
      ra.includes(sid.slice(0, 8)), "không thấy mã buổi " + sid + " trong kết quả file soi");
  psql(["-d", "pisa", "-q", "-c",
        `delete from question_attempts where session_id = '${sid}';
         delete from study_sessions where id = '${sid}';`]);
} catch (e) {
  bao("mục 4 của file soi tìm ra ô câu trùng NGAY KHI chưa có cột item_index",
      false, e.stdout || e.stderr || e.message);
}

// ============================================================
// V15 — chạy SAU V14, chạy HAI LẦN, rồi kiểm tra từng luật mới
// ============================================================
const V15 = path.join(SQL, "V15-MIGRATION-PHIEN-HOC-CHINH-XAC.sql");
try { psql(["-d", "pisa", "-q", "-f", V15]); bao("chạy được V15", true); }
catch (e) { bao("chạy được V15", false, e.stderr || e.stdout || e.message); }
try { psql(["-d", "pisa", "-q", "-f", V15]); bao("chạy V15 LẦN HAI vẫn không lỗi (idempotent)", true); }
catch (e) { bao("chạy V15 LẦN HAI vẫn không lỗi (idempotent)", false, e.stderr || e.stdout || e.message); }

try {
  const v = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("phien_ban_ghi_luot() trả về 15", v === "15", "trả về " + v);
} catch (e) { bao("phien_ban_ghi_luot() trả về 15", false, e.stderr || e.message); }

// ⚠️ Hàm V14 PHẢI CÒN. Máy nào đang giữ bản web cũ trong bộ nhớ đệm vẫn gọi nó;
// xoá đi là em không làm bài được cho tới khi tải lại trang.
try {
  const n = psql(["-d", "pisa", "-t", "-A", "-c",
    "select count(*) from pg_proc where proname = 'ghi_luot_tra_loi'"]).trim();
  bao("hàm ghi V14 vẫn còn cho máy chưa tải lại trang", n === "1", "đang có " + n + " hàm");
} catch (e) { bao("hàm ghi V14 vẫn còn", false, e.stderr || e.message); }

try {
  const out = psqlCaHai(["-d", "pisa", "-f", path.join(__dirname, "kiem-thu-sql-v15.sql")]);
  bao("V15: đóng buổi theo Ô CÂU · nối từ phải đủ từ · hai tab một buổi · buổi cũ vẫn đóng được",
      !/HỎNG/.test(String(out)), String(out));
} catch (e) { bao("V15 (KT12-KT18)", false, e.stderr || e.stdout || e.message); }

// ---- file soi V16 phải chạy được KHI KHO MỚI Ở V15 ----
// ⚠️ Đây là đúng lúc PG dán nó lần đầu: V16 chưa cài, hai hàm mới chưa có. Đọc
// một hàm chưa tồn tại là Postgres báo lỗi ngay lúc ĐỌC câu lệnh và cả file chết
// từ đó — đã dính đúng lỗi này với file soi V15 (xem docs/nhat-ky-luat.md §6a-3sexies-2).
try {
  const dem15 = () => psql(["-d", "pisa", "-t", "-A", "-c",
    "select (select count(*) from study_sessions) || '/' || (select count(*) from question_attempts)"]).trim();
  const truoc15 = dem15();
  const ra15 = psqlCaHai(["-d", "pisa", "-f", path.join(SQL, "KIEM-TRA-TRUOC-SAU-V16.sql")]);
  bao("KIEM-TRA-TRUOC-SAU-V16.sql chạy được khi kho MỚI Ở V15, không sửa dòng nào",
      truoc15 === dem15(), `trước ${truoc15} · sau ${dem15()}`);
  // Và phải NÓI RA là chưa chạy V16, chứ không lặng lẽ bỏ qua.
  bao("chưa cài V16 thì file soi nói rõ 'CHƯA chạy V16'",
      /CHƯA chạy V16/.test(ra15), ra15.slice(-400));
} catch (e) {
  bao("KIEM-TRA-TRUOC-SAU-V16.sql chạy được khi kho MỚI Ở V15", false, e.stdout || e.stderr || e.message);
}

// ============================================================
// V16 — MỘT HOẠT ĐỘNG CHỈ CÓ MỘT PHIÊN ĐANG CHẠY
// ============================================================
const V16 = path.join(SQL, "V16-MIGRATION-TOAN-VEN-PHIEN-VA-NOI-DUNG.sql");

// ---- DỰNG ĐÚNG CẢNH BẨN CỦA KHO THẬT TRƯỚC KHI CÀI V16 ----
// File soi kho thật đếm được: 11 buổi ôn cũ còn đang chạy, cộng vài phiên bài tập
// và thẻ ghi nhớ trùng nhau. V16 phải tự dọn được đống đó, không thì chỉ mục lặng
// lẽ không tạo được và chốt chặn hai tab không bao giờ bật.
// Ba dòng dưới đây là ba cảnh KHÁC NHAU, phải ra ba kết quả khác nhau.
try {
  psql(["-d", "pisa", "-q", "-c", `
    insert into students (id, username, display_name, password_hash)
    values ('c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1', 'kt_don', 'KT don', 'x')
      on conflict (id) do nothing;
    insert into vocab_sets (id, title) values ('c1c1c1c1-0000-0000-0000-000000000001', 'KT don bo')
      on conflict (id) do nothing;
    delete from study_sessions where student_id = 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1';
    -- (a) HAI phiên bài tập trùng của cùng một hoạt động: phải giữ lại dòng ĐI XA NHẤT
    insert into study_sessions (id, student_id, kind, set_id, mode, session_date, current_index, status)
    values ('c1c1c1c1-aaaa-0000-0000-000000000001', 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1',
            'exercise', 'c1c1c1c1-0000-0000-0000-000000000001', 'meaning_mc', ${NGAY_VN}, 3, 'in_progress'),
           ('c1c1c1c1-aaaa-0000-0000-000000000002', 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1',
            'exercise', 'c1c1c1c1-0000-0000-0000-000000000001', 'meaning_mc', ${NGAY_VN}, 9, 'in_progress'),
    -- (b) MỘT phiên bài tập dở của bộ KHÁC, từ 5 ngày trước: KHÔNG được đụng vào
           ('c1c1c1c1-bbbb-0000-0000-000000000001', 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1',
            'exercise', 'c1c1c1c1-0000-0000-0000-000000000001', 'cloze_mc', ${NGAY_VN} - 5, 4, 'in_progress'),
    -- (c) buổi ÔN của ngày cũ: phải được đóng
           ('c1c1c1c1-cccc-0000-0000-000000000001', 'c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1',
            'daily_review', null, 'today', ${NGAY_VN} - 3, 2, 'in_progress');`]);
  bao("dựng được cảnh kho bẩn (phiên trùng + buổi ôn cũ) trước khi cài V16", true);
} catch (e) { bao("dựng được cảnh kho bẩn trước khi cài V16", false, e.stderr || e.stdout || e.message); }

try {
  const ra16 = psqlCaHai(["-d", "pisa", "-f", V16]);
  if (process.env.KT_DUMP16) fs.writeFileSync(process.env.KT_DUMP16, ra16);
  bao("chạy được V16", true);
} catch (e) { bao("chạy được V16", false, e.stderr || e.stdout || e.message); }
try { psql(["-d", "pisa", "-q", "-f", V16]); bao("chạy V16 LẦN HAI vẫn không lỗi (idempotent)", true); }
catch (e) { bao("chạy V16 LẦN HAI vẫn không lỗi (idempotent)", false, e.stderr || e.stdout || e.message); }
try {
  const v = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("phien_ban_ghi_luot() trả về 16", v === "16", "trả về " + v);
} catch (e) { bao("phien_ban_ghi_luot() trả về 16", false, e.stderr || e.message); }

// ---- V16 PHẢI TỰ DỌN ĐƯỢC KHO BẨN VÀ TẠO ĐƯỢC CHỈ MỤC NGAY LẦN ĐẦU ----
// ⚠️ Trước đây chỗ này tự tay dọn phiên trùng rồi mới chạy lại V16. Làm vậy là đo
// chính câu lệnh dọn của phép thử, không đo V16. Trên máy PG không ai chạy câu lệnh
// đó cả: PG chỉ dán V16 rồi thôi. Nên phải đòi V16 TỰ dọn.
//
// Và phải đòi cả bốn điều dưới đây cùng lúc. Chỉ đòi "chỉ mục có tồn tại" thì một
// bản dọn thô bạo (đóng sạch mọi phiên đang chạy) cũng qua được — mà như thế là
// cướp mất bài đang làm dở của em.
try {
  const tt = ma => psql(["-d", "pisa", "-t", "-A", "-c",
    `select status from study_sessions where id = '${ma}'`]).trim();
  const co = psql(["-d", "pisa", "-t", "-A", "-c",
    "select count(*) from pg_indexes where indexname = 'uq_phien_dang_lam'"]).trim();
  bao("V16 tự dọn kho bẩn nên chỉ mục uq_phien_dang_lam TẠO ĐƯỢC ngay lần chạy đầu",
      co === "1", "chỉ mục vẫn chưa có — mọi phép thử về nó đều rỗng");
  bao("dọn phiên trùng thì GIỮ dòng đi xa nhất, đóng dòng còn lại",
      tt("c1c1c1c1-aaaa-0000-0000-000000000002") === "in_progress" &&
      tt("c1c1c1c1-aaaa-0000-0000-000000000001") === "abandoned",
      `dòng tới thẻ 9: ${tt("c1c1c1c1-aaaa-0000-0000-000000000002")} · dòng tới thẻ 3: ${tt("c1c1c1c1-aaaa-0000-0000-000000000001")}`);
  bao("bài tập dở của ngày cũ KHÔNG bị đóng oan",
      tt("c1c1c1c1-bbbb-0000-0000-000000000001") === "in_progress",
      "đang là " + tt("c1c1c1c1-bbbb-0000-0000-000000000001"));
  bao("buổi ôn của ngày cũ được đóng lại",
      tt("c1c1c1c1-cccc-0000-0000-000000000001") === "abandoned",
      "đang là " + tt("c1c1c1c1-cccc-0000-0000-000000000001"));
} catch (e) {
  bao("V16 tự dọn kho bẩn nên chỉ mục uq_phien_dang_lam TẠO ĐƯỢC ngay lần chạy đầu",
      false, e.stderr || e.stdout || e.message);
}

// ⚠️ KT_DUMP phải ghi CẢ KHI file .sql chết giữa chừng. Trước đây lệnh ghi nằm
// SAU lời gọi, mà lời gọi lỗi thì nó ném ngay → không ghi gì, file dump giữ nguyên
// nội dung của lần chạy TRƯỚC. Đọc nhầm file cũ đó tưởng là kết quả mới, mất cả
// buổi đi tìm một lời báo "biến mất" trong khi nó chưa từng được ghi ra.
try {
  let out;
  try { out = psqlCaHai(["-d", "pisa", "-f", path.join(__dirname, "kiem-thu-sql-v16.sql")]); }
  catch (e) { if (process.env.KT_DUMP) fs.writeFileSync(process.env.KT_DUMP, String(e.stdout || e.message)); throw e; }
  if (process.env.KT_DUMP) fs.writeFileSync(process.env.KT_DUMP, String(out));
  bao("V16: phiên đã đóng không sống lại · chỉ số không lùi · state được trộn · bài tập cũ vẫn làm tiếp",
      !/HỎNG/.test(String(out)), String(out));
} catch (e) { bao("V16 (KT19-KT26)", false, e.stderr || e.stdout || e.message); }

// ============================================================
// V17 — BẬC 5 CÓ MỘT LẦN KIỂM TRA CUỐI
// ============================================================
const V17 = path.join(SQL, "V17-MIGRATION-HOAN-TAT-BAC-5-VA-LUU-NGUYEN-KHOI.sql");

// ---- file soi V17 phải chạy được KHI KHO CHƯA CÓ CỘT ----
// Đây là đúng lúc PG dán nó lần đầu. Viết thẳng tên cột chưa tồn tại là Postgres
// báo lỗi ngay lúc ĐỌC câu lệnh và cả file chết từ đó (xem §6a-3sexies-2).
try {
  const demSrs = () => psql(["-d", "pisa", "-t", "-A", "-c", "select count(*) from srs_states"]).trim();
  const truoc = demSrs();
  const ra = psqlCaHai(["-d", "pisa", "-f", path.join(SQL, "KIEM-TRA-TRUOC-SAU-V17.sql")]);
  bao("KIEM-TRA-TRUOC-SAU-V17.sql chạy được khi kho CHƯA có cột, không sửa dòng nào",
      truoc === demSrs(), `trước ${truoc} · sau ${demSrs()}`);
  bao("chưa cài V17 thì file soi nói rõ 'CHƯA chạy V17'", /CHƯA chạy V17/.test(ra), ra.slice(-300));
} catch (e) {
  bao("KIEM-TRA-TRUOC-SAU-V17.sql chạy được khi kho CHƯA có cột", false, e.stdout || e.message);
}

try { psqlCaHai(["-d", "pisa", "-f", V17]); bao("chạy được V17", true); }
catch (e) { bao("chạy được V17", false, e.stdout || e.message); }
try { psql(["-d", "pisa", "-q", "-f", V17]); bao("chạy V17 LẦN HAI vẫn không lỗi (idempotent)", true); }
catch (e) { bao("chạy V17 LẦN HAI vẫn không lỗi (idempotent)", false, e.stderr || e.stdout || e.message); }
try {
  const v = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("phien_ban_ghi_luot() trả về 17", v === "17", "trả về " + v);
} catch (e) { bao("phien_ban_ghi_luot() trả về 17", false, e.stderr || e.message); }

// ---- V17 TUYỆT ĐỐI KHÔNG được tự đánh dấu sẵn cho dòng đang có ----
// ⚠️ Đây là mục quan trọng nhất của cả V17. Kho thật đang có từ ở bậc 5 quá 30
// ngày. Đánh dấu sẵn chúng là "đã hoàn tất" nghĩa là tuyên bố em đã qua một bài
// em CHƯA TỪNG LÀM, và những từ ấy biến mất khỏi việc học mà không ai kiểm chứng.
try {
  psql(["-d", "pisa", "-q", "-c", `
    insert into students (id, username, display_name, password_hash)
    values ('17171717-1717-1717-1717-171717171717', 'kt_v17', 'KT V17', 'x')
      on conflict (id) do nothing;
    insert into vocab_sets (id, title) values ('17171717-0000-0000-0000-000000000001', 'KT V17 bo')
      on conflict (id) do nothing;
    insert into vocab_words (id, set_id, term)
    values ('17171717-0000-0000-0000-0000000000a1', '17171717-0000-0000-0000-000000000001', 'v17_mot')
      on conflict (id) do nothing;
    delete from srs_states where student_id = '17171717-1717-1717-1717-171717171717';
    -- từ ở bậc 5, quá hạn 90 ngày: đúng cảnh cám dỗ nhất
    insert into srs_states (student_id, word_id, stage, correct_days, lapses,
                            is_retired, self_retired, next_review_date, last_result_date)
    values ('17171717-1717-1717-1717-171717171717', '17171717-0000-0000-0000-0000000000a1',
            5, 12, 0, false, false, current_date - 90, current_date - 90);`]);
  psql(["-d", "pisa", "-q", "-f", V17]);
  const n = psql(["-d", "pisa", "-t", "-A", "-c",
    "select count(*) from srs_states where hoan_tat_bac_5 is not null"]).trim();
  bao("V17 KHÔNG tự đánh dấu 'đã thuộc hoàn toàn' cho bất kỳ từ nào đang có",
      n === "0", `${n} từ bị đánh dấu sẵn — em chưa từng làm bài kiểm tra cuối nào`);
  const bac5 = psql(["-d", "pisa", "-t", "-A", "-c",
    `select stage || '|' || next_review_date from srs_states
      where student_id = '17171717-1717-1717-1717-171717171717'`]).trim();
  bao("V17 không đụng vào bậc và ngày ôn của dòng đang có",
      bac5.startsWith("5|"), "dòng bị sửa thành " + bac5);
} catch (e) {
  bao("V17 KHÔNG tự đánh dấu 'đã thuộc hoàn toàn' cho bất kỳ từ nào đang có",
      false, e.stderr || e.stdout || e.message);
}

// ---- cột phải NHẬN được ngày, và mặc định là trống ----
try {
  psql(["-d", "pisa", "-q", "-c", `
    update srs_states set hoan_tat_bac_5 = current_date
     where student_id = '17171717-1717-1717-1717-171717171717';`]);
  const v = psql(["-d", "pisa", "-t", "-A", "-c",
    `select hoan_tat_bac_5 is not null from srs_states
      where student_id = '17171717-1717-1717-1717-171717171717'`]).trim();
  bao("cột hoan_tat_bac_5 ghi được ngày hoàn tất", v === "t", "ghi xong đọc lại ra " + v);
  psql(["-d", "pisa", "-q", "-c", `
    delete from srs_states where student_id = '17171717-1717-1717-1717-171717171717';
    delete from students where username = 'kt_v17';
    delete from vocab_words where set_id = '17171717-0000-0000-0000-000000000001';
    delete from vocab_sets where title = 'KT V17 bo';`]);
} catch (e) { bao("cột hoan_tat_bac_5 ghi được ngày hoàn tất", false, e.stderr || e.stdout || e.message); }

// ---- SỬA TỪ VÀ NGHĨA PHẢI NGUYÊN KHỐI ----
// ⚠️ Chỉ đo được ở đây, không đo được bằng kho giả: cả điểm của nó là GIAO DỊCH
// của Postgres. Cảnh thật: từ "bank" có nghĩa (1) ngân hàng và (2) bờ sông, nghĩa
// (2) có câu hỏi gắn vào. Thầy/cô xoá nghĩa (2) và chọn "chuyển câu sang nghĩa (1)".
// Rớt mạng giữa chừng mà không nguyên khối là câu đã chuyển sang nghĩa (1) trong
// khi nghĩa (2) VẪN CÒN — em học nghĩa này nhưng nhận câu của nghĩa kia.
try {
  const dung = () => psql(["-d", "pisa", "-q", "-c", `
    delete from questions where id = '17171717-0000-0000-0000-0000000000e1'::uuid;
    delete from word_senses where word_id = '17171717-0000-0000-0000-0000000000b1';
    delete from vocab_words where id = '17171717-0000-0000-0000-0000000000b1';
    insert into vocab_sets (id, title) values ('17171717-0000-0000-0000-000000000002', 'KT V17 nguyen khoi')
      on conflict (id) do nothing;
    insert into vocab_words (id, set_id, term)
      values ('17171717-0000-0000-0000-0000000000b1', '17171717-0000-0000-0000-000000000002', 'bank');
    insert into word_senses (id, word_id, part_of_speech, definition, sort_order) values
      ('17171717-0000-0000-0000-0000000000f1', '17171717-0000-0000-0000-0000000000b1', 'noun', 'ngan hang', 0),
      ('17171717-0000-0000-0000-0000000000f2', '17171717-0000-0000-0000-0000000000b1', 'noun', 'bo song', 1);
    insert into questions (id, word_id, sense_id, kind, content, is_active)
      values ('17171717-0000-0000-0000-0000000000e1', '17171717-0000-0000-0000-0000000000b1',
              '17171717-0000-0000-0000-0000000000f2', 'cloze_mc', '{}'::jsonb, true);`]);
  const nghiaCua = () => psql(["-d", "pisa", "-t", "-A", "-c",
    `select coalesce(sense_id::text, '(rỗng)') from questions
      where id = '17171717-0000-0000-0000-0000000000e1'`]).trim();
  const conNghia = () => psql(["-d", "pisa", "-t", "-A", "-c",
    `select count(*) from word_senses where id = '17171717-0000-0000-0000-0000000000f2'`]).trim();

  // (1) LƯU HỎNG NỬA CHỪNG → câu KHÔNG được chuyển đi đâu cả
  dung();
  let noLoi = false;
  try {
    // p_term rỗng làm bước lưu từ hỏng — đúng cảnh "rớt mạng ở bước hai"
    psql(["-d", "pisa", "-q", "-c", `
      select luu_tu_va_nghia_v17(
        '17171717-0000-0000-0000-0000000000b1', null, null,
        '[{"id":"17171717-0000-0000-0000-0000000000f1","pos":"noun","def":"ngan hang","ex":"","syn":[]}]'::jsonb,
        array['17171717-0000-0000-0000-0000000000e1']::uuid[],
        '17171717-0000-0000-0000-0000000000f1'::uuid, null)`]);
  } catch { noLoi = true; }
  bao("lưu từ hỏng nửa chừng thì hàm BÁO LỖI, không lặng lẽ làm một nửa", noLoi,
      "chạy trót lọt dù tên từ rỗng");
  bao("lưu hỏng thì câu KHÔNG bị chuyển sang nghĩa khác (nguyên khối)",
      nghiaCua() === "17171717-0000-0000-0000-0000000000f2",
      `câu đã bị chuyển sang ${nghiaCua()} trong khi nghĩa cũ vẫn còn — em học nghĩa này nhận câu nghĩa kia`);
  bao("lưu hỏng thì nghĩa cũ vẫn còn nguyên", conNghia() === "1", "nghĩa đã bị xoá dù lệnh lưu hỏng");

  // (2) LƯU ĐƯỢC → câu chuyển sang nghĩa mới VÀ nghĩa cũ bị xoá, cùng một lượt
  dung();
  psql(["-d", "pisa", "-q", "-c", `
    select luu_tu_va_nghia_v17(
      '17171717-0000-0000-0000-0000000000b1', 'bank', null,
      '[{"id":"17171717-0000-0000-0000-0000000000f1","pos":"noun","def":"ngan hang","ex":"","syn":[]}]'::jsonb,
      array['17171717-0000-0000-0000-0000000000e1']::uuid[],
      '17171717-0000-0000-0000-0000000000f1'::uuid, null)`]);
  bao("lưu được thì câu sang đúng nghĩa còn lại",
      nghiaCua() === "17171717-0000-0000-0000-0000000000f1", "câu đang ở " + nghiaCua());
  bao("lưu được thì nghĩa bị bỏ đã xoá hẳn", conNghia() === "0", "nghĩa vẫn còn");

  // (3) không cho vừa chuyển vừa tắt trong một lượt
  // ⚠️ PHẢI truyền danh sách nghĩa HỢP LỆ. Bản đầu truyền '[]' cho nhanh — lúc đó
  // hàm vẫn ném lỗi, nhưng vì danh sách nghĩa rỗng chứ không phải vì cái chốt đang
  // đo. Gỡ hẳn chốt đi mà phép thử vẫn xanh: RỖNG. Đã đo thật.
  dung();
  let chan = false;
  try {
    psql(["-d", "pisa", "-q", "-c", `
      select luu_tu_va_nghia_v17(
        '17171717-0000-0000-0000-0000000000b1', 'bank', null,
        '[{"id":"17171717-0000-0000-0000-0000000000f1","pos":"noun","def":"ngan hang","ex":"","syn":[]}]'::jsonb,
        array['17171717-0000-0000-0000-0000000000e1']::uuid[],
        '17171717-0000-0000-0000-0000000000f1'::uuid,
        array['17171717-0000-0000-0000-0000000000e1']::uuid[])`]);
  } catch { chan = true; }
  bao("không cho vừa CHUYỂN vừa TẮT cùng một câu trong một lượt", chan,
      "nhận cả hai — không ai đọc nổi chuyện gì đã xảy ra với câu nào");

  psql(["-d", "pisa", "-q", "-c", `
    delete from questions where word_id = '17171717-0000-0000-0000-0000000000b1';
    delete from word_senses where word_id = '17171717-0000-0000-0000-0000000000b1';
    delete from vocab_words where id = '17171717-0000-0000-0000-0000000000b1';
    delete from vocab_sets where id = '17171717-0000-0000-0000-000000000002';`]);
} catch (e) {
  bao("sửa từ và nghĩa phải nguyên khối", false, e.stderr || e.stdout || e.message);
}

// ---- V17 TỪ CHỐI cài khi kho chưa đủ V16 ----
// ⚠️ PHẢI SOI LỜI BÁO LỖI, không chỉ soi "có lỗi hay không".
// Bản đầu của phép thử này chạy V17 lên một kho TRỐNG rồi thấy có lỗi là kêu đạt.
// Nhưng kho trống thì V17 chết vì KHÔNG CÓ BẢNG srs_states, chẳng liên quan gì tới
// canh gác phiên bản: gỡ hẳn canh gác đi phép thử vẫn xanh. Đã đo thật.
// Nay dựng đúng cảnh cần chặn: kho CÓ bảng, CÓ hàm báo phiên bản, nhưng mới ở V15.
try {
  const thu = (ten, dung) => {
    psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]);
    psql(["-d", "postgres", "-q", "-c", `create database ${ten}`]);
    psql(["-d", ten, "-q", "-c", dung]);
    try { psql(["-d", ten, "-q", "-f", V17]); return null; }
    catch (e) { return String(e.stderr || e.stdout || e.message); }
    finally { psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]); }
  };
  // (1) có bảng, có hàm, nhưng mới ở V15
  const l1 = thu("pisa_v17_v15", `
    create table srs_states (student_id uuid, word_id uuid, stage int);
    create function phien_ban_ghi_luot() returns int language sql immutable as $x$ select 15 $x$;`);
  bao("V17 TỪ CHỐI cài khi kho mới ở V15, và NÓI RÕ vì sao",
      !!l1 && /cần ít nhất 16/.test(l1),
      l1 ? "báo lỗi nhưng không phải vì canh gác: " + l1.trim().split("\n").slice(-2).join(" ")
         : "CÀI TUỐT lên kho mới ở V15 — để lại kho nửa vời");
  // (2) chưa có cả hàm báo phiên bản
  const l2 = thu("pisa_v17_trong", "create table srs_states (student_id uuid, word_id uuid, stage int);");
  bao("V17 TỪ CHỐI cài khi kho chưa có cả hàm báo phiên bản, và NÓI RÕ vì sao",
      !!l2 && /phien_ban_ghi_luot/.test(l2),
      l2 ? "báo lỗi nhưng không phải vì canh gác: " + l2.trim().split("\n").slice(-2).join(" ")
         : "CÀI TUỐT lên kho chưa có hàm nào");
} catch (e) { bao("V17 TỪ CHỐI cài khi kho chưa đủ V16", false, e.stderr || e.stdout || e.message); }

// ---- file soi V17 SAU khi cài: phải soi thật ----
try {
  const ra = psqlCaHai(["-d", "pisa", "-f", path.join(SQL, "KIEM-TRA-TRUOC-SAU-V17.sql")]);
  bao("cài V17 xong thì file soi báo 'đã chạy V17', không còn 'CHƯA chạy'",
      /đã chạy V17/.test(ra) && !/CHƯA chạy V17/.test(ra), ra.slice(-300));
} catch (e) { bao("cài V17 xong thì file soi báo 'đã chạy V17'", false, e.stdout || e.message); }

// ============================================================
// V18 — HÀM GHI LƯỢT PHẢI LƯU ĐƯỢC DẤU HOÀN TẤT BẬC 5
// ============================================================
// ⚠️ MỌI MỤC DƯỚI ĐÂY GỌI HÀM THẬT `ghi_luot_tra_loi_v15` RỒI ĐỌC LẠI BẢNG.
// Không mục nào soi chữ trong file .sql. Lý do: V17 đã "xanh hết" mà trên kho
// thật cột hoan_tat_bac_5 vĩnh viễn trống — vì phép thử chỉ đo tới chỗ web GỬI
// gì đi, không đo tới chỗ kho GHI được gì. Xem docs/nhat-ky-luat.md §6a-3octodecies.
const V18 = path.join(SQL, "V18-MIGRATION-HOAN-TAT-BAC-5.sql");

const HS18 = "18181818-1818-1818-1818-181818181818";
const BO18 = "18181818-0000-0000-0000-000000000001";
const TU18 = n => `18181818-0000-0000-0000-0000000000a${n}`;

// Gọi hàm ghi lượt Y HỆT cách web gọi: đúng thứ tự tham số, p_srs là cả khối.
const ghi18 = (tu, srs, kq = "correct") => psql(["-d", "pisa", "-t", "-A", "-c",
  `select ghi_luot_tra_loi_v15('${HS18}'::uuid, null, '${tu}'::uuid, null,
     'daily_review', '${kq}', '${srs}'::jsonb, null, false, null, null, null)`]).trim();
// Đọc lại dấu hoàn tất — đọc BẢNG, không đọc giá trị hàm trả về.
const dau18 = tu => psql(["-d", "pisa", "-t", "-A", "-c",
  `select coalesce(to_jsonb(s)->>'hoan_tat_bac_5', '(trống)') from srs_states s
    where student_id = '${HS18}' and word_id = '${tu}'`]).trim();
const bac18 = tu => psql(["-d", "pisa", "-t", "-A", "-c",
  `select coalesce(stage::text, '(trống)') from srs_states
    where student_id = '${HS18}' and word_id = '${tu}'`]).trim();
// Sang ngày mới: xoá lượt đã ghi hôm nay để lượt sau lại là "lượt đầu ngày".
const sangNgayMoi18 = () => psql(["-d", "pisa", "-q", "-c",
  `delete from question_attempts where student_id = '${HS18}'`]);
// ⚠️ Ngày phải tính theo GIỜ VIỆT NAM, không dùng ngày của máy chủ (xem NGAY_VN).
const homNay18 = () => psql(["-d", "pisa", "-t", "-A", "-c", `select ${NGAY_VN}`]).trim();

try {
  psql(["-d", "pisa", "-q", "-c", `
    delete from question_attempts where student_id = '${HS18}';
    delete from srs_states where student_id = '${HS18}';
    delete from study_sessions where student_id = '${HS18}';
    delete from vocab_words where set_id = '${BO18}';
    delete from vocab_sets where id = '${BO18}';
    delete from students where id = '${HS18}';
    insert into students (id, username, display_name, password_hash)
      values ('${HS18}', 'kt_v18', 'KT V18', 'x');
    insert into vocab_sets (id, title) values ('${BO18}', 'KT V18 bo');
    insert into vocab_words (id, set_id, term) values
      ('${TU18(1)}', '${BO18}', 'v18_mot'),   ('${TU18(2)}', '${BO18}', 'v18_hai'),
      ('${TU18(3)}', '${BO18}', 'v18_ba'),    ('${TU18(4)}', '${BO18}', 'v18_bon'),
      ('${TU18(5)}', '${BO18}', 'v18_nam'),   ('${TU18(6)}', '${BO18}', 'v18_sau');`]);

  // ---------------------------------------------------------
  // TRƯỚC V18 — phải NHÌN THẤY lỗi. Đây là phần chống phép thử rỗng.
  // ---------------------------------------------------------
  // Nếu mục này xanh (dấu bị bỏ qua) rồi mục "SAU V18" cũng xanh (dấu được ghi),
  // thì hai mục đo được ĐÚNG cái V18 thay đổi. Còn nếu ai đó gỡ hết ruột V18 đi,
  // mục dưới đỏ ngay.
  const ng = homNay18();
  const srsXong = t => `{"stage":5,"next_review_date":"${t}","correct_days":12,` +
                       `"lapses":0,"last_result_date":"${ng}","hoan_tat_bac_5":"${ng}"}`;
  ghi18(TU18(1), srsXong(ng));
  bao("TRƯỚC V18: kho ÂM THẦM BỎ QUA dấu hoàn tất bậc 5 (đúng lỗi V18 sinh ra để sửa)",
      dau18(TU18(1)) === "(trống)",
      "dấu đã ghi được từ trước — vậy V18 không sửa gì cả, hoặc V15 trong repo đã bị đổi");

  // file soi V18 chạy TRƯỚC khi cài: phải nói thẳng là hàm ghi đang bỏ qua dấu
  const demSrs18 = () => psql(["-d", "pisa", "-t", "-A", "-c", "select count(*) from srs_states"]).trim();
  const truoc18 = demSrs18();
  const ra18t = psqlCaHai(["-d", "pisa", "-f", path.join(SQL, "KIEM-TRA-TRUOC-SAU-V18.sql")]);
  bao("KIEM-TRA-TRUOC-SAU-V18.sql chạy được TRƯỚC V18 và không sửa dòng nào",
      truoc18 === demSrs18(), `trước ${truoc18} · sau ${demSrs18()}`);
  bao("chưa cài V18 thì file soi nói rõ 'CHƯA chạy V18'", /CHƯA chạy V18/.test(ra18t), ra18t.slice(-400));
  bao("file soi V18 CHỈ THẲNG ra hàm ghi đang bỏ qua dấu hoàn tất",
      /ÂM THẦM BỎ QUA/.test(ra18t),
      "mục 2 không báo gì — người đọc không biết lỗi đang ở đó: " + ra18t.slice(-400));
} catch (e) { bao("TRƯỚC V18: kho ÂM THẦM BỎ QUA dấu hoàn tất bậc 5", false, e.stderr || e.stdout || e.message); }

// ---- cài V18 ----
try { psqlCaHai(["-d", "pisa", "-f", V18]); bao("chạy được V18", true); }
catch (e) { bao("chạy được V18", false, e.stdout || e.message); }
try { psql(["-d", "pisa", "-q", "-f", V18]); bao("chạy V18 LẦN HAI vẫn không lỗi (idempotent)", true); }
catch (e) { bao("chạy V18 LẦN HAI vẫn không lỗi (idempotent)", false, e.stderr || e.stdout || e.message); }
try {
  const v = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("phien_ban_ghi_luot() trả về 18", v === "18", "trả về " + v);
} catch (e) { bao("phien_ban_ghi_luot() trả về 18", false, e.stderr || e.message); }

// ---- V18 KHÔNG được đánh dấu sẵn, cũng không được sửa dòng nào ----
try {
  const n = psql(["-d", "pisa", "-t", "-A", "-c",
    "select count(*) from srs_states s where to_jsonb(s)->>'hoan_tat_bac_5' is not null"]).trim();
  bao("V18 KHÔNG tự đánh dấu 'đã thuộc hoàn toàn' cho bất kỳ từ nào đang có",
      n === "0", `${n} từ bị đánh dấu sẵn — em chưa từng làm bài kiểm tra cuối nào`);
} catch (e) { bao("V18 KHÔNG tự đánh dấu sẵn", false, e.stderr || e.message); }

// ---- chữ ký hàm PHẢI GIỮ NGUYÊN ----
// ⚠️ Máy nào còn giữ bản web cũ trong bộ nhớ đệm vẫn gọi hàm này theo đúng thứ tự
// tham số đó. Đổi chữ ký là em bấm nút mà không có gì xảy ra, tới khi tải lại trang.
try {
  const n = psql(["-d", "pisa", "-t", "-A", "-c",
    "select count(*) from pg_proc where proname = 'ghi_luot_tra_loi_v15'"]).trim();
  bao("V18 không đẻ thêm hàm ghi lượt bản thứ hai (chữ ký giữ nguyên)",
      n === "1", `đang có ${n} hàm ghi_luot_tra_loi_v15 — máy giữ bản web cũ sẽ gọi nhầm bản`);
  const v = JSON.parse(psql(["-d", "pisa", "-t", "-A", "-c",
    `select ghi_luot_tra_loi_v15('${HS18}'::uuid, null, '${TU18(6)}'::uuid, null,
       'daily_review', 'correct', null, null, false, null, null, null)`]).trim());
  bao("hàm vẫn trả về đúng khối kết quả web đang đọc (v: 15)", v.v === 15 && v.persisted === true,
      JSON.stringify(v));
} catch (e) { bao("V18 giữ nguyên chữ ký hàm ghi lượt", false, e.stderr || e.stdout || e.message); }

// ---- SAU V18: SÁU CẢNH THẬT CỦA EM ----
try {
  const ng = homNay18();
  const mai = psql(["-d", "pisa", "-t", "-A", "-c", `select ${NGAY_VN} + 30`]).trim();

  // 1. Bậc 5 nhưng CHƯA tới ngày kiểm tra cuối → web không gửi dấu → dấu vẫn trống.
  sangNgayMoi18();
  ghi18(TU18(2), `{"stage":5,"next_review_date":"${mai}","correct_days":6,"lapses":0,"last_result_date":"${ng}"}`);
  bao("bậc 5 chưa tới hạn kiểm tra cuối → CHƯA có dấu hoàn tất",
      dau18(TU18(2)) === "(trống)", "đã đánh dấu sẵn: " + dau18(TU18(2)));

  // 2. Tới ngày thứ 30, trả lời ĐÚNG → dấu được ghi xuống kho.
  sangNgayMoi18();
  ghi18(TU18(3), `{"stage":5,"next_review_date":"${mai}","correct_days":12,"lapses":0,` +
                 `"last_result_date":"${ng}","hoan_tat_bac_5":"${ng}"}`);
  bao("qua lần kiểm tra cuối của bậc 5 → kho GHI ĐƯỢC ngày hoàn tất",
      dau18(TU18(3)) === ng, "kho ghi lại: " + dau18(TU18(3)) + " (mong đợi " + ng + ")");

  // 3. Hôm sau em gặp lại từ đó trong bài tập → dấu KHÔNG được mất.
  sangNgayMoi18();
  ghi18(TU18(3), `{"stage":5,"next_review_date":"${mai}","correct_days":13,"lapses":0,"last_result_date":"${ng}"}`);
  bao("hôm sau làm lại từ đã hoàn tất → dấu KHÔNG bị xoá",
      dau18(TU18(3)) === ng, "dấu thành: " + dau18(TU18(3)));

  // 4. Máy còn giữ BẢN WEB CŨ (không biết cột này) → cũng không được xoá dấu.
  //    Bản web cũ gửi p_srs không có khoá; nếu code viết `= excluded.hoan_tat_bac_5`
  //    thì mỗi lượt của máy cũ sẽ xoá sạch dấu của em.
  sangNgayMoi18();
  ghi18(TU18(3), `{"stage":5,"next_review_date":"${mai}","correct_days":14,"lapses":0}`);
  bao("máy giữ bản web CŨ trả lời → dấu vẫn còn nguyên",
      dau18(TU18(3)) === ng, "dấu thành: " + dau18(TU18(3)));

  // 5. Gửi lên một ngày hoàn tất KHÁC → giữ NGÀY CŨ. Đây là mốc lịch sử của em,
  //    không phải giá trị hiện tại; đè lên là mất ngày em thật sự vượt qua.
  sangNgayMoi18();
  ghi18(TU18(3), `{"stage":5,"next_review_date":"${mai}","correct_days":15,"lapses":0,` +
                 `"last_result_date":"${ng}","hoan_tat_bac_5":"${mai}"}`);
  bao("đã có dấu rồi thì GIỮ NGÀY CŨ, không đè bằng ngày mới",
      dau18(TU18(3)) === ng, "ngày bị đè thành: " + dau18(TU18(3)));

  // 6. Trả lời SAI ở lần kiểm tra cuối → không có dấu, và từ vẫn ôn tiếp.
  sangNgayMoi18();
  ghi18(TU18(4), `{"stage":3,"next_review_date":"${ng}","correct_days":0,"lapses":1,"last_result_date":"${ng}"}`,
        "wrong");
  bao("trả lời SAI ở lần kiểm tra cuối → KHÔNG có dấu, từ vẫn ôn tiếp",
      dau18(TU18(4)) === "(trống)" && bac18(TU18(4)) === "3",
      `dấu ${dau18(TU18(4))} · bậc ${bac18(TU18(4))}`);

  // 7. Khoá có mặt nhưng rỗng → không phải lệnh xoá.
  sangNgayMoi18();
  ghi18(TU18(3), `{"stage":5,"next_review_date":"${mai}","correct_days":16,"lapses":0,"hoan_tat_bac_5":null}`);
  bao("gửi dấu RỖNG không phải là lệnh xoá dấu đã có",
      dau18(TU18(3)) === ng, "dấu thành: " + dau18(TU18(3)));
  sangNgayMoi18();
  ghi18(TU18(5), `{"stage":5,"next_review_date":"${mai}","correct_days":3,"lapses":0,"hoan_tat_bac_5":null}`);
  bao("gửi dấu RỖNG cho từ chưa hoàn tất → vẫn là chưa hoàn tất",
      dau18(TU18(5)) === "(trống)", "dấu thành: " + dau18(TU18(5)));

  // 8. V18 không được làm hỏng luật cũ: recover_stage vẫn phân biệt "không nhắc
  //    tới" với "bảo xoá" — đúng lỗi đã sống từ V8 tới V14.
  sangNgayMoi18();
  ghi18(TU18(5), `{"stage":2,"next_review_date":"${ng}","correct_days":0,"lapses":1,"recover_stage":4}`, "wrong");
  const r1 = psql(["-d", "pisa", "-t", "-A", "-c",
    `select coalesce(recover_stage::text,'(trống)') from srs_states
      where student_id = '${HS18}' and word_id = '${TU18(5)}'`]).trim();
  sangNgayMoi18();
  ghi18(TU18(5), `{"stage":3,"next_review_date":"${ng}","correct_days":1,"lapses":1}`);
  const r2 = psql(["-d", "pisa", "-t", "-A", "-c",
    `select coalesce(recover_stage::text,'(trống)') from srs_states
      where student_id = '${HS18}' and word_id = '${TU18(5)}'`]).trim();
  bao("V18 không làm hỏng luật cũ: bậc hồi phục vẫn giữ khi web không nhắc tới",
      r1 === "4" && r2 === "4", `ghi ${r1} · sau lượt không nhắc tới còn ${r2}`);
} catch (e) { bao("SAU V18: sáu cảnh thật của dấu hoàn tất bậc 5", false, e.stderr || e.stdout || e.message); }

// ---- file soi V18 SAU khi cài ----
try {
  const ra = psqlCaHai(["-d", "pisa", "-f", path.join(SQL, "KIEM-TRA-TRUOC-SAU-V18.sql")]);
  bao("cài V18 xong thì file soi báo 'đã chạy V18' và hàm ghi CÓ lưu dấu",
      /đã chạy V18/.test(ra) && !/CHƯA chạy V18/.test(ra) && !/ÂM THẦM BỎ QUA/.test(ra),
      ra.slice(-400));
} catch (e) { bao("cài V18 xong thì file soi báo 'đã chạy V18'", false, e.stdout || e.message); }

// ============================================================
// V19 — CHỈ MỤC CHO NHỮNG CÂU ĐỌC NẶNG
// ============================================================
// ⚠️ Bộ MIGRATIONS ở đầu file là danh sách CỐ ĐỊNH, không tự quét thư mục. Thêm một
// file .sql vào repo mà quên thêm mục ở đây thì file đó KHÔNG BAO GIỜ được chạy thử —
// y hệt cái bẫy của V17: "xanh hết" mà kho thật thì không. Nên V19 được cài THẬT ở
// đây rồi ĐỌC LẠI pg_indexes để xem chỉ mục có mặt thật không.
const V19 = path.join(SQL, "V19-MIGRATION-CHI-MUC-CHO-NHANH.sql");
try {
  psql(["-d", "pisa", "-q", "-f", V19]);
  const ver19 = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("V19 cài được, và kho báo đúng bản 19", ver19 === "19", "trả về: " + ver19);

  const coCm = ten => psql(["-d", "pisa", "-t", "-A", "-c",
    `select count(*) from pg_indexes where indexname = '${ten}'`]).trim() === "1";
  for (const [ten, viec] of [
    ["idx_attempts_time", "lọc theo thời gian cho MỌI em (att:14 / att:30)"],
    ["idx_attempts_fod_time", "lượt đầu ngày trong một khoảng thời gian (fod:all)"],
    ["idx_attempts_correct_q", "những câu em đã làm đúng (att:correct)"],
    ["idx_fcmarks_student_word", "dấu thẻ ghi nhớ theo (em, từ)"]
  ]) bao(`V19: có chỉ mục ${ten} — ${viec}`, coCm(ten), "không thấy trong pg_indexes");

  // Chạy lại lần nữa: migration phải dán lại được mà không hỏng.
  psql(["-d", "pisa", "-q", "-f", V19]);
  bao("V19 dán lại lần hai vẫn chạy được", true, "");

  // ⚠️ ĐO THẬT: PostgreSQL có THỰC SỰ dùng chỉ mục không, hay vẫn quét cả bảng?
  // Chỉ mục tồn tại mà bộ lập kế hoạch bỏ qua thì nó không giúp được gì.
  psql(["-d", "pisa", "-q", "-c", `
    insert into students(id, display_name, username, password_hash)
      values ('19191919-1919-1919-1919-191919191919', 'Em V19', 'emv19', 'x')
      on conflict (id) do nothing;
    insert into vocab_sets(id, title) values ('19191919-0000-0000-0000-000000000001', 'Bo V19')
      on conflict (id) do nothing;
    -- ⚠️ NHIỀU TỪ, đừng chỉ một. Cắm hết vào MỘT từ thì câu lọc theo (em, từ) khớp
    -- toàn bộ bảng — và lúc đó quét cả bảng MỚI là kế hoạch đúng, chỉ mục không giúp
    -- gì, phép thử đỏ oan. Đúng cái đã dính ở V19 với cửa sổ thời gian.
    insert into vocab_words(id, set_id, term)
      select ('19191919-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid,
             '19191919-0000-0000-0000-000000000001', 'speed' || i
      from generate_series(1, 60) i
      on conflict (id) do nothing;
    insert into question_attempts(student_id, word_id, exercise_kind, result, is_first_of_day, answered_at)
      select '19191919-1919-1919-1919-191919191919',
             ('19191919-0000-0000-0000-' || lpad(((i % 60) + 1)::text, 12, '0'))::uuid,
             -- ⚠️ is_first_of_day = false cho tất cả: kho có ràng buộc CHỈ MỘT lượt
             -- đầu ngày cho mỗi (em, từ, ngày) — cắm bừa là vi phạm ngay.
             -- ⚠️ TRẢI RA GẦN MỘT NĂM, đừng dồn hết vào 14 ngày. Dồn hết thì cửa sổ
             -- 14 ngày lấy về TOÀN BỘ bảng, và lúc đó quét cả bảng MỚI là đúng —
             -- chỉ mục không giúp gì, phép thử đỏ oan. Kho thật của PG là mấy tháng
             -- dữ liệu, cửa sổ 14 ngày chỉ là một lát mỏng.
             'daily_review', 'correct', false, now() - (i || ' hours')::interval
      from generate_series(1, 6000) i;
    analyze question_attempts;`]);
  const keHoach = psql(["-d", "pisa", "-t", "-A", "-c",
    `explain select student_id, result, answered_at from question_attempts
       where answered_at >= now() - interval '14 days'`]);
  bao("V19: câu đọc theo thời gian KHÔNG còn quét cả bảng",
      !/Seq Scan/i.test(keHoach), keHoach.replace(/\s+/g, " ").slice(0, 200));
} catch (e) {
  bao("V19 cài được, và kho báo đúng bản 19", false, String(e.stderr || e.stdout || e.message).slice(0, 300));
}

// ============================================================
// V20 — BỎ BA CHỈ MỤC TRÙNG
// ============================================================
// Bỏ chỉ mục là việc KHÔNG LÙI LẠI ĐƯỢC bằng một cú bấm, nên phải chứng minh hai
// điều: cái thừa đã đi, và cái thay thế vẫn còn nguyên.
const V20 = path.join(SQL, "V20-MIGRATION-BO-CHI-MUC-TRUNG.sql");
try {
  psql(["-d", "pisa", "-q", "-f", V20]);
  const ver20 = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("V20 cài được, và kho báo đúng bản 20", ver20 === "20", "trả về: " + ver20);
  const coCm = ten => psql(["-d", "pisa", "-t", "-A", "-c",
    `select count(*) from pg_indexes where indexname = '${ten}'`]).trim() === "1";
  for (const t of ["idx_attempts_student_word", "idx_attempts_student_time", "ix_attempt_phien"])
    bao(`V20: đã bỏ chỉ mục thừa ${t}`, !coCm(t), "vẫn còn trong pg_indexes");
  for (const t of ["idx_attempts_student_word_time", "ix_attempt_hs_thoigian", "idx_attempts_session"])
    bao(`V20: GIỮ NGUYÊN chỉ mục thay thế ${t}`, coCm(t), "đã bị bỏ nhầm — mất khả năng tìm nhanh");
  psql(["-d", "pisa", "-q", "-f", V20]);
  bao("V20 dán lại lần hai vẫn chạy được", true, "");
  // Câu tìm theo (em, từ) vẫn phải dùng chỉ mục, không được quay về quét cả bảng.
  const kh = psql(["-d", "pisa", "-t", "-A", "-c",
    `explain select * from question_attempts
       where student_id = '19191919-1919-1919-1919-191919191919'::uuid
         and word_id = '19191919-0000-0000-0000-000000000007'::uuid`]);
  bao("V20: bỏ chỉ mục xong, tìm theo (em, từ) VẪN nhanh",
      !/Seq Scan/i.test(kh), kh.replace(/\s+/g, " ").slice(0, 200));
} catch (e) {
  bao("V20 cài được, và kho báo đúng bản 20", false, String(e.stderr || e.stdout || e.message).slice(0, 300));
}

// ============================================================
// V21 — BA HÀM TÓM TẮT
// ============================================================
// ⚠️ Ba hàm này thay cho những câu đọc nặng nhất cả web. Nếu chúng trả về con số
// KHÁC với cách đọc cũ thì mọi ô số của PG đổi ngay khi chạy migration — và không
// màn hình nào kêu lên được. Nên ở đây so từng con số với chính SQL thô.
//
// ⚠️ ĐẶC BIỆT SOI PHẦN NGÀY. Máy chủ chạy giờ UTC; web quy mọi ngày về giờ Việt
// Nam. Lượt trả lời lúc 23h ngày 8 (giờ VN) là 16h ngày 8 UTC — cùng ngày; nhưng
// lượt lúc 00h30 ngày 9 (giờ VN) là 17h30 ngày 8 UTC — KHÁC ngày. Đây đúng chỗ
// từng làm tám phép thử đỏ oan hồi 23/08.
const V21 = path.join(SQL, "V21-MIGRATION-TOM-TAT-CHO-NHANH.sql");
const HS21 = "21212121-2121-2121-2121-212121212121";
const TU21 = "21212121-0000-0000-0000-00000000000a";
try {
  psql(["-d", "pisa", "-q", "-f", V21]);
  const ver21 = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("V21 cài được, và kho báo đúng bản 21", ver21 === "21", "trả về: " + ver21);
  psql(["-d", "pisa", "-q", "-f", V21]);
  bao("V21 dán lại lần hai vẫn chạy được", true, "");

  // --- dựng dữ liệu có chủ đích: hai lượt cùng ngày VN nhưng KHÁC ngày UTC ---
  psql(["-d", "pisa", "-q", "-c", `
    delete from question_attempts where student_id = '${HS21}';
    insert into students (id, display_name, username, password_hash)
      values ('${HS21}', 'KT V21', 'kt_v21', 'x')
      on conflict (id) do nothing;
    insert into vocab_sets (id, title) values ('21212121-0000-0000-0000-000000000001', 'KT V21 bo')
      on conflict (id) do nothing;
    insert into vocab_words (id, set_id, term)
      values ('${TU21}', '21212121-0000-0000-0000-000000000001', 'v21_mot')
      on conflict (id) do nothing;
    insert into question_attempts (student_id, word_id, result, is_first_of_day, exercise_kind, answered_at) values
      -- 8/8 lúc 23:30 giờ VN  = 8/8 16:30 UTC  → ngày VN 2026-08-08
      ('${HS21}', '${TU21}', 'correct', true,  'mcq', '2026-08-08T16:30:00Z'),
      -- 9/8 lúc 00:30 giờ VN  = 8/8 17:30 UTC  → ngày VN 2026-08-09  (KHÁC ngày UTC!)
      ('${HS21}', '${TU21}', 'wrong',   false, 'mcq', '2026-08-08T17:30:00Z'),
      ('${HS21}', '${TU21}', 'correct', false, 'mcq', '2026-08-08T18:00:00Z');`]);

  // ⚠️ Dùng json_array_elements chứ KHÔNG dùng json_to_recordset: mảng rỗng làm
  // json_to_recordset nổ ("must be an array of objects"), và lúc đó phép thử đỏ vì
  // cách hỏi chứ không phải vì hàm sai — che mất chuyện thật.
  const luot = (tu, loc) => psql(["-d", "pisa", "-t", "-A", "-c",
    `select ${loc} from json_array_elements(tom_tat_luot_theo_ngay('${tu}')) e
      where e->>'student_id' = '${HS21}'`]).trim();
  const ngay = luot("2026-08-01T00:00:00Z",
    `string_agg((e->>'ngay') || ':' || (e->>'tong') || '/' || (e->>'dung'), ' ' order by e->>'ngay')`);
  bao("V21: gom lượt theo NGÀY VIỆT NAM, không theo ngày của máy chủ",
      ngay === "2026-08-08:1/1 2026-08-09:2/1",
      "trả về: " + ngay + " — mốc nửa đêm bị lệch, mọi ô 'hôm nay' của PG sẽ sai vào buổi tối");

  const tong = luot("2026-08-01T00:00:00Z",
    `sum((e->>'tong')::int) || '/' || sum((e->>'dung')::int)`);
  const thoTong = psql(["-d", "pisa", "-t", "-A", "-c",
    `select count(*) || '/' || count(*) filter (where result = 'correct')
       from question_attempts
      where student_id = '${HS21}' and answered_at >= '2026-08-01T00:00:00Z'`]).trim();
  bao("V21: tổng của bản gom KHỚP với đếm thô", tong === thoTong,
      `hàm nói ${tong}, đếm thẳng ra ${thoTong}`);

  // Cắt ở 17:00 UTC ngày 8/8: bỏ lượt 16:30 (ngày VN 8/8), giữ hai lượt sau
  // (ngày VN 9/8). Còn đúng MỘT nhóm ngày, và nhóm ấy phải là 2026-08-09.
  const sauMoc = luot("2026-08-08T17:00:00Z",
    `string_agg((e->>'ngay') || ':' || (e->>'tong') || '/' || (e->>'dung'), ' ' order by e->>'ngay')`);
  bao("V21: mốc thời gian có tác dụng thật (không trả về cả lịch sử)",
      sauMoc === "2026-08-09:2/1", `lọc từ 8/8 17:00 UTC mà ra: ${sauMoc}`);

  // --- srs_tat_ca: đủ dòng, đủ cột ---
  const soSrs = psql(["-d", "pisa", "-t", "-A", "-c",
    "select json_array_length(srs_tat_ca())"]).trim();
  const soThat = psql(["-d", "pisa", "-t", "-A", "-c", "select count(*) from srs_states"]).trim();
  bao("V21: srs_tat_ca trả ĐỦ số dòng của bảng", soSrs === soThat,
      `hàm trả ${soSrs} dòng, bảng có ${soThat}`);
  // ⚠️ Thiếu một cột là màn hình nhận undefined mà KHÔNG có lỗi nào — đúng loại
  // lỗi "từ đang nợ bị tính là đã học" đã sống sót qua nhiều lần kiểm thử.
  const cot = psql(["-d", "pisa", "-t", "-A", "-c",
    "select string_agg(k, ',' order by k) from (select json_object_keys(srs_tat_ca()->0) k) z"]).trim();
  const canCo = ["auto_qua_han", "correct_days", "hoan_tat_bac_5", "id", "is_retired",
                 "lapses", "next_review_date", "recover_stage", "self_retired",
                 "stage", "student_id", "word_id"];
  const thieu = canCo.filter(c => !cot.split(",").includes(c));
  bao("V21: srs_tat_ca trả ĐỦ các cột engine3.js cần", thieu.length === 0,
      "thiếu cột: " + thieu.join(", ") + " (đang có: " + cot + ")");
  const ngayHen = psql(["-d", "pisa", "-t", "-A", "-c",
    "select srs_tat_ca()->0->>'next_review_date'"]).trim();
  bao("V21: next_review_date là chuỗi YYYY-MM-DD như web vẫn nhận",
      /^\d{4}-\d{2}-\d{2}$/.test(ngayHen), "trả về: " + ngayHen);

  // --- fod_gan_day: đúng nghĩa GẦN NHẤT, không phải bất kỳ ---
  psql(["-d", "pisa", "-q", "-c", `
    delete from question_attempts where student_id = '${HS21}';
    insert into question_attempts (student_id, word_id, result, is_first_of_day, exercise_kind, answered_at) values
      ('${HS21}', '${TU21}', 'wrong',   true, 'mcq', '2026-08-01T03:00:00Z'),
      ('${HS21}', '${TU21}', 'wrong',   true, 'mcq', '2026-08-02T03:00:00Z'),
      ('${HS21}', '${TU21}', 'correct', true, 'mcq', '2026-08-03T03:00:00Z'),
      ('${HS21}', '${TU21}', 'correct', true, 'mcq', '2026-08-04T03:00:00Z');`]);
  const fod = (tu, so, loc) => psql(["-d", "pisa", "-t", "-A", "-c",
    `select ${loc} from json_array_elements(fod_gan_day('${tu}', ${so})) e
      where e->>'student_id' = '${HS21}'`]).trim();
  const gan = fod("2026-07-01T00:00:00Z", 2, `(e->>'t') || '/' || (e->>'d')`);
  // Hai lượt GẦN NHẤT là 3/8 và 4/8 — cả hai đều đúng. Lấy bừa hai lượt bất kỳ
  // trong bốn lượt thì con số sẽ ra 2/1 hoặc 2/0.
  bao("V21: fod_gan_day lấy đúng những lượt GẦN NHẤT (không phải bất kỳ)",
      gan === "2/2", "trả về " + gan + ", phải là 2/2 — sai nghĩa 'gần nhất'");
  const bo1 = fod("2026-08-04T00:00:00Z", 5, `(e->>'t') || '/' || (e->>'d')`);
  bao("V21: fod_gan_day tôn trọng mốc ngày", bo1 === "1/1",
      "lọc từ 4/8 mà ra " + bo1 + ", phải là 1/1");
  // Lượt KHÔNG phải đầu ngày thì không được tính vào.
  psql(["-d", "pisa", "-q", "-c", `
    insert into question_attempts (student_id, word_id, result, is_first_of_day, exercise_kind, answered_at)
    values ('${HS21}', '${TU21}', 'wrong', false, 'mcq', '2026-08-05T03:00:00Z');`]);
  const gan2 = fod("2026-07-01T00:00:00Z", 2, `(e->>'t') || '/' || (e->>'d')`);
  bao("V21: fod_gan_day CHỈ đếm lượt đầu ngày", gan2 === "2/2",
      "trả về " + gan2 + " — lượt không phải đầu ngày đã lọt vào");

  psql(["-d", "pisa", "-q", "-c", `
    delete from question_attempts where student_id = '${HS21}';
    delete from students where id = '${HS21}';
    delete from vocab_words where id = '${TU21}';
    delete from vocab_sets where id = '21212121-0000-0000-0000-000000000001';`]);
} catch (e) {
  bao("V21 cài được, và kho báo đúng bản 21", false,
      String(e.stderr || e.stdout || e.message).slice(0, 400));
}

// ---- V21 TỪ CHỐI cài khi kho chưa đủ V20 ----
try {
  const thu21 = (ten, dung) => {
    psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]);
    psql(["-d", "postgres", "-q", "-c", `create database ${ten}`]);
    psql(["-d", ten, "-q", "-c", dung]);
    try { psql(["-d", ten, "-q", "-f", V21]); return null; }
    catch (e) { return String(e.stderr || e.stdout || e.message); }
    finally { psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]); }
  };
  const l1 = thu21("pisa_v21_v19", `
    create table srs_states (student_id uuid, word_id uuid, stage int, hoan_tat_bac_5 date);
    create function phien_ban_ghi_luot() returns int language sql immutable as $x$ select 19 $x$;`);
  bao("V21 TỪ CHỐI cài khi kho mới ở V19, và NÓI RÕ vì sao",
      !!l1 && /cần ít nhất 20/.test(l1),
      l1 ? "báo lỗi nhưng không phải vì canh gác: " + l1.trim().split("\n").slice(-2).join(" ")
         : "CÀI TUỐT lên kho mới ở V19");
  const l2 = thu21("pisa_v21_thieucot", `
    create table srs_states (student_id uuid, word_id uuid, stage int);
    create function phien_ban_ghi_luot() returns int language sql immutable as $x$ select 20 $x$;`);
  bao("V21 TỪ CHỐI cài khi srs_states chưa có cột hoan_tat_bac_5",
      !!l2 && /chưa có cột hoan_tat_bac_5/.test(l2),
      l2 ? "báo lỗi nhưng không phải vì canh gác: " + l2.trim().split("\n").slice(-2).join(" ")
         : "CÀI TUỐT lên kho thiếu cột — hàm srs_tat_ca sẽ nổ lúc PG mở trang");
} catch (e) { bao("V21 TỪ CHỐI cài khi kho chưa đủ V20", false, e.stderr || e.stdout || e.message); }

// ============================================================
// V22 — MỘT HÀM TÓM TẮT NỘI DUNG CHO CHUÔNG
// ============================================================
// ⚠️ Hàm này thay cho BA lượt quét cả bảng của chuông (questions · vocab_words ·
// word_senses). Nó chỉ ĐẾM và GOM, không biết luật nghiệp vụ nào — nhưng nếu đếm
// sai thì chuông báo sai, và PG đi tìm nội dung thiếu không có thật. Nên ở đây so
// từng con số với chính SQL thô.
const V22 = path.join(SQL, "V22-MIGRATION-TOM-TAT-NOI-DUNG.sql");
const BO22 = "22222222-0000-0000-0000-000000000001";
const TU22A = "22222222-0000-0000-0000-00000000000a";   // 2 nghĩa, 1 nghĩa có câu
const TU22B = "22222222-0000-0000-0000-00000000000b";   // 0 nghĩa, 0 câu
try {
  psql(["-d", "pisa", "-q", "-f", V22]);
  const ver22 = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("V22 cài được, và kho báo đúng bản 22", ver22 === "22", "trả về: " + ver22);
  psql(["-d", "pisa", "-q", "-f", V22]);
  bao("V22 dán lại lần hai vẫn chạy được", true, "");

  psql(["-d", "pisa", "-q", "-c", `
    insert into vocab_sets (id, title) values ('${BO22}', 'KT V22 bo')
      on conflict (id) do nothing;
    insert into vocab_words (id, set_id, term) values
      ('${TU22A}', '${BO22}', 'v22_da_nghia'),
      ('${TU22B}', '${BO22}', 'v22_trong')
      on conflict (id) do nothing;
    insert into word_senses (id, word_id, part_of_speech, definition, sort_order) values
      ('22222222-0000-0000-0000-0000000000a1', '${TU22A}', 'noun', 'nghia mot', 0),
      ('22222222-0000-0000-0000-0000000000a2', '${TU22A}', 'verb', 'nghia hai', 1)
      on conflict (id) do nothing;
    -- MỘT câu đang bật gắn vào nghĩa thứ nhất, MỘT câu ĐÃ TẮT gắn vào nghĩa thứ hai.
    -- Câu đã tắt KHÔNG được tính, nếu không chuông sẽ im khi đáng lẽ phải kêu.
    insert into questions (id, word_id, sense_id, kind, is_active, content) values
      ('22222222-0000-0000-0000-0000000000c1', '${TU22A}', '22222222-0000-0000-0000-0000000000a1',
       'cloze_mc', true,  '{}'::jsonb),
      ('22222222-0000-0000-0000-0000000000c2', '${TU22A}', '22222222-0000-0000-0000-0000000000a2',
       'cloze_mc', false, '{}'::jsonb)
      on conflict (id) do nothing;`]);

  const oTu = (id, loc) => psql(["-d", "pisa", "-t", "-A", "-c",
    `select ${loc} from json_array_elements(tom_tat_noi_dung_tu()) e where e->>'id' = '${id}'`]).trim();

  // --- đủ số dòng: MỘT phần tử cho MỖI từ trong kho ---
  const soTu = psql(["-d", "pisa", "-t", "-A", "-c",
    "select json_array_length(tom_tat_noi_dung_tu())"]).trim();
  const soThat = psql(["-d", "pisa", "-t", "-A", "-c", "select count(*) from vocab_words"]).trim();
  bao("V22: trả về ĐÚNG một phần tử cho mỗi từ", soTu === soThat,
      `hàm trả ${soTu} từ, bảng có ${soThat} — thiếu từ nào là chuông bỏ sót từ ấy`);

  // --- đủ cột engine cần ---
  const cot22 = psql(["-d", "pisa", "-t", "-A", "-c",
    "select string_agg(k, ',' order by k) from (select json_object_keys(tom_tat_noi_dung_tu()->0) k) z"]).trim();
  const can22 = ["id", "nghia", "set_id", "so_cau", "term"];
  const thieu22 = can22.filter(c => !cot22.split(",").includes(c));
  bao("V22: trả ĐỦ các cột chuông cần", thieu22.length === 0,
      "thiếu: " + thieu22.join(", ") + " (đang có: " + cot22 + ")");

  // --- CHỈ đếm câu ĐANG BẬT ---
  const soCauA = oTu(TU22A, "e->>'so_cau'");
  bao("V22: so_cau CHỈ đếm câu đang bật, không đếm câu đã tắt", soCauA === "1",
      `ra ${soCauA}, phải là 1 — câu đã tắt lọt vào thì chuông im khi đáng lẽ phải kêu`);
  const soCauB = oTu(TU22B, "e->>'so_cau'");
  bao("V22: từ chưa có câu nào ra so_cau = 0 (không phải null)", soCauB === "0",
      "ra " + soCauB + " — chuông sẽ không đếm được từ chưa có câu");

  // --- nghĩa: đủ số, đúng thứ tự, đúng cờ co_cau ---
  const dsNghia22 = oTu(TU22A,
    `(select string_agg((n->>'definition') || ':' || (n->>'co_cau'), ' ')
        from json_array_elements(e->'nghia') n)`);
  bao("V22: gom đủ CẢ HAI nghĩa, đúng thứ tự, và cờ co_cau đúng",
      dsNghia22 === "nghia mot:true nghia hai:false",
      `ra "${dsNghia22}" — phải là "nghia mot:true nghia hai:false"; sai cờ này là ` +
      `chuông báo nhầm "nghĩa chưa gắn câu"`);
  const nghiaB = oTu(TU22B, "json_array_length(e->'nghia')");
  bao("V22: từ chưa có nghĩa nào ra mảng RỖNG (không phải null)", nghiaB === "0",
      "ra " + nghiaB + " — chuông không nhận ra từ chưa có nghĩa");

  // --- tổng số câu đang bật KHỚP với đếm thô ---
  const tongCau = psql(["-d", "pisa", "-t", "-A", "-c",
    "select sum((e->>'so_cau')::int) from json_array_elements(tom_tat_noi_dung_tu()) e"]).trim();
  const thoCau = psql(["-d", "pisa", "-t", "-A", "-c",
    "select count(*) from questions where is_active"]).trim();
  bao("V22: tổng so_cau KHỚP với đếm thẳng trên bảng", tongCau === thoCau,
      `hàm cộng lại ra ${tongCau}, đếm thẳng ra ${thoCau}`);

  // ============================================================
  // MÀN "NỘI DUNG" ĐI NHỜ so_cau — LỜI HỨA NÀY CHỈ POSTGRES MỚI KIỂM ĐƯỢC
  // ============================================================
  // Từ 05/09/2026 danh sách bộ không tự đọc `vocab_words + questions` nữa mà đi
  // nhờ so_cau của V22 (xem docSoCauTheoTu trong engine3.js). Đường lui của nó —
  // dùng khi chuông chưa tải gì — vẫn đếm bằng luật cũ của JavaScript:
  //     (w.questions || []).filter(q => q.is_active !== false).length
  //
  // Hai luật ấy CHỈ khớp nhau khi is_active không bao giờ NULL: SQL đếm
  // `where is_active` (NULL bị loại), JavaScript đếm `!== false` (NULL được tính).
  // Kho giả bằng JavaScript không biết gì về NOT NULL, nên nó KHÔNG kiểm được điều
  // này — đúng loại khe mà bộ SQL sinh ra để bịt.
  const nullDuoc = psql(["-d", "pisa", "-t", "-A", "-c",
    `select is_nullable from information_schema.columns
      where table_name = 'questions' and column_name = 'is_active'`]).trim();
  bao("V22: questions.is_active phải NOT NULL — hai đường đếm câu mới khớp",
      nullDuoc === "NO",
      `is_nullable = ${nullDuoc}. Cột cho phép NULL thì so_cau (SQL, bỏ NULL) và `
      + `đường lui của màn Nội dung (JavaScript, tính NULL là đang bật) đếm ra HAI `
      + `con số khác nhau — danh sách bộ đổi số tuỳ theo chuông đã tải hay chưa.`);

  // Và đối chiếu thẳng hai luật trên CHÍNH bảng questions của kho.
  const theoSql = psql(["-d", "pisa", "-t", "-A", "-c",
    "select count(*) from questions where is_active"]).trim();
  const theoJs = psql(["-d", "pisa", "-t", "-A", "-c",
    "select count(*) from questions where is_active is distinct from false"]).trim();
  bao("V22: 'đang bật' theo SQL và theo luật JavaScript ra CÙNG một số",
      theoSql === theoJs,
      `where is_active ra ${theoSql}, còn 'khác false' ra ${theoJs} — `
      + `chênh nhau đúng bằng số dòng is_active NULL`);

  psql(["-d", "pisa", "-q", "-c", `
    delete from questions where word_id in ('${TU22A}', '${TU22B}');
    delete from word_senses where word_id in ('${TU22A}', '${TU22B}');
    delete from vocab_words where id in ('${TU22A}', '${TU22B}');
    delete from vocab_sets where id = '${BO22}';`]);
} catch (e) {
  bao("V22 cài được, và kho báo đúng bản 22", false,
      String(e.stderr || e.stdout || e.message).slice(0, 400));
}

// ---- V22 TỪ CHỐI cài khi kho chưa đủ V21 ----
try {
  const thu22 = (ten, dung) => {
    psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]);
    psql(["-d", "postgres", "-q", "-c", `create database ${ten}`]);
    psql(["-d", ten, "-q", "-c", dung]);
    try { psql(["-d", ten, "-q", "-f", V22]); return null; }
    catch (e) { return String(e.stderr || e.stdout || e.message); }
    finally { psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]); }
  };
  const m1 = thu22("pisa_v22_v20", `
    create table questions (word_id uuid, sense_id uuid, is_active boolean);
    create function phien_ban_ghi_luot() returns int language sql immutable as $x$ select 20 $x$;`);
  bao("V22 TỪ CHỐI cài khi kho mới ở V20, và NÓI RÕ vì sao",
      !!m1 && /cần ít nhất 21/.test(m1),
      m1 ? "báo lỗi nhưng không phải vì canh gác: " + m1.trim().split("\n").slice(-2).join(" ")
         : "CÀI TUỐT lên kho mới ở V20");
  const m2 = thu22("pisa_v22_thieucot", `
    create table questions (word_id uuid, is_active boolean);
    create function phien_ban_ghi_luot() returns int language sql immutable as $x$ select 21 $x$;`);
  bao("V22 TỪ CHỐI cài khi questions chưa có cột sense_id",
      !!m2 && /chưa có cột sense_id/.test(m2),
      m2 ? "báo lỗi nhưng không phải vì canh gác: " + m2.trim().split("\n").slice(-2).join(" ")
         : "CÀI TUỐT lên kho thiếu cột — hàm sẽ nổ lúc PG mở trang");
} catch (e) { bao("V22 TỪ CHỐI cài khi kho chưa đủ V21", false, e.stderr || e.stdout || e.message); }

// ============================================================
// V23 — DANH MỤC TỪ CỦA MỘT EM + ĐẾM CÂU EM ĐÃ LÀM ĐÚNG
// ============================================================
// ⚠️ VÌ SAO PHẢI CÓ BỘ NÀY, KHI ĐÃ CÓ BẢN GIẢ BẰNG JAVASCRIPT
// Kho giả trong kiem-thu.js là do CHÍNH TÔI viết lại luật của hàm SQL. Nó chứng
// minh được JavaScript dùng đúng thứ hàm trả về, nhưng KHÔNG chứng minh được hàm
// SQL thật trả về đúng thứ ấy — hai bản lệch nhau thì cả hai phép thử vẫn xanh.
// Đúng cái bẫy đã dính ở V17. Nên ở đây chạy hàm THẬT trên Postgres THẬT.
//
// Hai hàm này gánh hai câu đọc nặng nhất của cả web (0,23 MB + 3,78 MB mỗi lần
// mở trang). Sai một con số là thẻ bộ từ hiện sai hoặc chuông báo nhầm — nên mọi
// con số ở đây đều được đối chiếu với SQL THÔ viết độc lập, không tin hàm.
const V23  = path.join(SQL, "V23-MIGRATION-DANH-MUC-TU-CUA-EM.sql");
const BO23  = "23232323-0000-0000-0000-000000000001";   // bộ em đang học
const BO23C = "23232323-0000-0000-0000-000000000002";   // bộ cũ, đã xong hết
const HS23  = "23232323-0000-0000-0000-00000000aaaa";   // em chính
const HS23B = "23232323-0000-0000-0000-00000000bbbb";   // em khác — không được lẫn
const T23 = n => `23232323-0000-0000-0000-0000000000${n}`;   // mã từ
const Q23 = n => `23232323-0000-0000-0000-0000000000c${n}`;    // mã câu hỏi
// Mốc cửa sổ lượt đầu ngày. Cố định để phép thử không đổi kết quả theo ngày chạy.
const FOD23 = "2026-08-01T00:00:00Z";
// Mốc "câu đúng quá N ngày là dùng lại được" — JavaScript tính rồi truyền xuống.
const TU23 = "2026-08-10T00:00:00Z";
// Bảng gộp dạng bài, đúng thứ engine3.js dựng từ normAttemptKind.
const GOP23 = '{"cloze_mc":["cloze_mc","synonym_mc"],"cloze_type":["cloze_type"]}';
try {
  // ---- (1) cài được sau V22, dán lại được, báo đúng bản 23 ----
  psql(["-d", "pisa", "-q", "-f", V23]);
  const ver23 = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("V23 cài được sau V22, và kho báo đúng bản 23", ver23 === "23", "trả về: " + ver23);
  psql(["-d", "pisa", "-q", "-f", V23]);
  const ver23b = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("V23 dán lại lần hai vẫn chạy được và vẫn báo bản 23", ver23b === "23", "trả về: " + ver23b);

  // ---- dựng dữ liệu: NĂM cảnh khác nhau, mỗi cảnh một từ ----
  //   t1  đang học (bậc 2)                                  → phải có CHI TIẾT
  //   t2  em xin nghỉ, PG chưa duyệt (self_retired)          → phải có CHI TIẾT
  //   t3  PG đã duyệt cho nghỉ hẳn (is_retired, không tự xin)→ chỉ ĐẾM
  //   t4  hoàn tất bậc 5 NHƯNG còn lượt đầu ngày trong cửa sổ→ phải có CHI TIẾT
  //   t5  hoàn tất bậc 5 và nằm im (lượt đầu ngày đã quá cũ) → chỉ ĐẾM
  psql(["-d", "pisa", "-q", "-c", `
    insert into students (id, display_name, username, password_hash) values
      ('${HS23}',  'KT V23 chinh', 'kt_v23_a', 'x'),
      ('${HS23B}', 'KT V23 khac',  'kt_v23_b', 'x')
      on conflict (id) do nothing;
    insert into vocab_sets (id, title) values
      ('${BO23}',  'KT V23 bo dang hoc'),
      ('${BO23C}', 'KT V23 bo cu')
      on conflict (id) do nothing;
    insert into vocab_words (id, set_id, term) values
      ('${T23("a1")}', '${BO23}', 'v23_dang_hoc'),
      ('${T23("a2")}', '${BO23}', 'v23_cho_duyet'),
      ('${T23("a3")}', '${BO23}', 'v23_da_nghi'),
      ('${T23("a4")}', '${BO23}', 'v23_vua_xong'),
      ('${T23("a5")}', '${BO23}', 'v23_nam_im')
      on conflict (id) do nothing;
    delete from srs_states       where student_id in ('${HS23}', '${HS23B}');
    delete from question_attempts where student_id in ('${HS23}', '${HS23B}');
    insert into srs_states (student_id, word_id, stage, correct_days, lapses,
                            is_retired, self_retired, auto_qua_han, hoan_tat_bac_5) values
      ('${HS23}', '${T23("a1")}', 2, 1, 0, false, false, false, null),
      ('${HS23}', '${T23("a2")}', 3, 2, 0, true,  true,  false, null),
      ('${HS23}', '${T23("a3")}', 1, 0, 0, true,  false, false, null),
      ('${HS23}', '${T23("a4")}', 5, 9, 0, false, false, false, date '2026-08-20'),
      ('${HS23}', '${T23("a5")}', 5, 9, 0, false, false, true,  date '2026-06-01');
    -- EM KHÁC cũng có dòng srs ở CHÍNH NHỮNG TỪ ẤY — không được lẫn sang nhau.
    insert into srs_states (student_id, word_id, stage, correct_days, lapses,
                            is_retired, self_retired, auto_qua_han, hoan_tat_bac_5) values
      ('${HS23B}', '${T23("a1")}', 4, 5, 0, false, false, false, null),
      ('${HS23B}', '${T23("a5")}', 1, 0, 0, false, false, false, null);
    insert into question_attempts (student_id, word_id, result, is_first_of_day, exercise_kind, answered_at) values
      -- t4: lượt đầu ngày SAU mốc cửa sổ → phải giữ chi tiết dù đã hoàn tất bậc 5
      ('${HS23}', '${T23("a4")}', 'correct', true, 'meaning_mc', '2026-08-15T03:00:00Z'),
      -- t5: lượt đầu ngày TRƯỚC mốc → đã nằm im, chỉ cần đếm
      ('${HS23}', '${T23("a5")}', 'correct', true, 'meaning_mc', '2026-05-01T03:00:00Z');`]);

  const dm = (hs, loc) => psql(["-d", "pisa", "-t", "-A", "-c",
    `select ${loc} from (select tom_tat_tu_cua_em('${hs}', '${FOD23}') j) z`]).trim();
  const dsChiTiet = hs => dm(hs,
    `(select string_agg(e->>'term', ',' order by e->>'term')
        from json_array_elements(j->'cua_em') e where e->>'set_id' = '${BO23}')`);

  // ---- (2) đúng NĂM cảnh: ai giữ chi tiết, ai chỉ đếm ----
  const ct = dsChiTiet(HS23);
  bao("V23: giữ CHI TIẾT cho từ đang học · chờ duyệt · vừa xong còn lượt gần đây",
      ct === "v23_cho_duyet,v23_dang_hoc,v23_vua_xong",
      `trả về "${ct}" — phải là "v23_cho_duyet,v23_dang_hoc,v23_vua_xong". `
      + `Thiếu từ vừa xong là mất set_id của nó, và số "đã thuộc" của bộ tụt xuống; `
      + `thừa từ đã nằm im là danh mục phình lại như cũ.`);

  const dsGom = dm(HS23,
    `(select string_agg((e->>'stage') || ':' || (e->>'rt') || (e->>'sr') || (e->>'xong')
                        || ':' || (e->>'n'), ' ' order by e->>'stage')
        from json_array_elements(j->'cu') e where e->>'set_id' = '${BO23}')`);
  bao("V23: từ đã nằm im chỉ còn SỐ ĐẾM, kèm đủ cờ thô để JavaScript áp luật",
      dsGom === "1:truefalsefalse:1 5:falsefalsetrue:1",
      `trả về "${dsGom}" — phải là "1:truefalsefalse:1 5:falsefalsetrue:1" `
      + `(t3 đã duyệt nghỉ ở bậc 1, t5 hoàn tất bậc 5)`);

  // ---- (3) TÁCH ĐÚNG GIỮA CÁC EM ----
  const ctB = dsChiTiet(HS23B);
  bao("V23: em khác chỉ thấy từ CỦA MÌNH, không thấy từ của em bên cạnh",
      ctB === "v23_dang_hoc,v23_nam_im",
      `em thứ hai nhận được "${ctB}" — phải là "v23_dang_hoc,v23_nam_im"`);
  // Cùng một từ, hai em, hai trạng thái khác nhau: t5 của em A đã hoàn tất bậc 5
  // (chỉ đếm), của em B thì đang học (phải có chi tiết). Lẫn sang nhau là hai em
  // nhìn thấy tiến độ của người khác.
  const gomB = dm(HS23B, "json_array_length(j->'cu')");
  bao("V23: em khác chưa xong từ nào thì phần GOM của em ấy RỖNG", gomB === "0",
      `ra ${gomB} nhóm — trạng thái của em này đang lẫn sang em kia`);

  // ---- (4) 'dem' đếm ĐÚNG số từ của mỗi bộ, không phụ thuộc em nào ----
  const demBo = hs => dm(hs,
    `(select e->>'so_tu' from json_array_elements(j->'dem') e where e->>'set_id' = '${BO23}')`);
  const demThat = psql(["-d", "pisa", "-t", "-A", "-c",
    `select count(*) from vocab_words where set_id = '${BO23}'`]).trim();
  bao("V23: 'dem' khớp với đếm thẳng trên bảng, và giống nhau ở mọi em",
      demBo(HS23) === demThat && demBo(HS23B) === demThat,
      `hàm ra ${demBo(HS23)} / ${demBo(HS23B)}, đếm thẳng ra ${demThat} — `
      + `sai chỗ này là thẻ bộ từ hiện "0 từ"`);

  // ---- (5) THÊM 1.000 TỪ ĐÃ XONG: chi tiết KHÔNG dài thêm, số liệu KHÔNG đổi ----
  // Đây là chính điều PG dặn: "không được giảm dung lượng bằng cách làm mất số liệu".
  const truocCT = dm(HS23, "json_array_length(j->'cua_em')");
  const truocCu = dm(HS23, "json_array_length(j->'cu')");
  psql(["-d", "pisa", "-q", "-c", `
    insert into vocab_words (id, set_id, term)
      select ('23232323-1111-0000-0000-' || lpad(g::text, 12, '0'))::uuid, '${BO23C}', 'v23_cu_' || g
        from generate_series(1, 1000) g
      on conflict (id) do nothing;
    insert into srs_states (student_id, word_id, stage, correct_days, lapses,
                            is_retired, self_retired, auto_qua_han, hoan_tat_bac_5)
      select '${HS23}', ('23232323-1111-0000-0000-' || lpad(g::text, 12, '0'))::uuid,
             5, 9, 0, false, false, false, date '2026-06-01'
        from generate_series(1, 1000) g
      on conflict do nothing;`]);
  const sauCT = dm(HS23, "json_array_length(j->'cua_em')");
  const sauCu = dm(HS23, "json_array_length(j->'cu')");
  bao("V23: thêm 1.000 từ ĐÃ XONG mà phần chi tiết KHÔNG dài thêm một dòng",
      sauCT === truocCT,
      `trước ${truocCT} dòng, sau ${sauCT} dòng — danh mục vẫn phình theo số từ cũ, `
      + `đúng thứ V23 sinh ra để cắt`);
  bao("V23: 1.000 từ ấy gom lại thành ĐÚNG MỘT nhóm đếm",
      Number(sauCu) - Number(truocCu) === 1,
      `phần gom tăng ${Number(sauCu) - Number(truocCu)} dòng — phải đúng 1 `
      + `(cùng bộ, cùng bậc, cùng cờ thì phải nằm chung một nhóm)`);
  // Số liệu KHÔNG được mất: chi tiết + gom cộng lại phải bằng đúng số dòng srs của em.
  const tongTra = dm(HS23,
    `(select json_array_length(j->'cua_em')
            + coalesce((select sum((e->>'n')::int) from json_array_elements(j->'cu') e), 0))`);
  const tongSrs = psql(["-d", "pisa", "-t", "-A", "-c",
    `select count(*) from srs_states s join vocab_words w on w.id = s.word_id
      where s.student_id = '${HS23}'`]).trim();
  bao("V23: chi tiết + gom cộng lại ĐÚNG BẰNG số từ em có, không mất từ nào",
      tongTra === tongSrs,
      `hàm trả về ${tongTra} từ, kho có ${tongSrs} — đang làm mất số liệu`);
  const demCu = dm(HS23,
    `(select e->>'so_tu' from json_array_elements(j->'dem') e where e->>'set_id' = '${BO23C}')`);
  bao("V23: thẻ của bộ cũ vẫn biết nó có 1.000 từ (không hiện 0)", demCu === "1000",
      `ra ${demCu} — cắt danh mục xong là thẻ bộ cũ mất số liệu`);

  // ---- (6) cau_dung_gan_day: chỉ ĐÚNG · ĐANG BẬT · SAU MỐC · ĐÚNG TỪ ----
  psql(["-d", "pisa", "-q", "-c", `
    delete from questions where word_id in ('${T23("a1")}', '${T23("a2")}');
    insert into questions (id, word_id, kind, is_active, content) values
      ('${Q23("1")}', '${T23("a1")}', 'cloze_mc', true,  '{}'::jsonb),
      ('${Q23("2")}', '${T23("a1")}', 'cloze_mc', false, '{}'::jsonb),
      ('${Q23("3")}', '${T23("a2")}', 'cloze_mc', true,  '{}'::jsonb);
    delete from question_attempts where student_id in ('${HS23}', '${HS23B}');
    insert into question_attempts (student_id, word_id, question_id, result, is_first_of_day,
                                   exercise_kind, answered_at) values
      -- ĐƯỢC TÍNH:
      ('${HS23}', '${T23("a1")}', '${Q23("1")}', 'correct', false, 'cloze_mc',   '2026-08-20T03:00:00Z'),
      -- cùng CÂU ẤY, làm lại lần nữa → vẫn chỉ là MỘT câu đã dùng (distinct)
      ('${HS23}', '${T23("a1")}', '${Q23("1")}', 'correct', false, 'cloze_mc',   '2026-08-21T03:00:00Z'),
      -- synonym_mc phải GỘP vào cloze_mc (normAttemptKind), vẫn cùng câu ấy → vẫn 1
      ('${HS23}', '${T23("a1")}', '${Q23("1")}', 'correct', false, 'synonym_mc', '2026-08-22T03:00:00Z'),
      -- cùng câu nhưng dạng TỰ GÕ → nhóm RIÊNG, không cộng chung
      ('${HS23}', '${T23("a1")}', '${Q23("1")}', 'correct', false, 'cloze_type', '2026-08-22T04:00:00Z'),
      -- KHÔNG ĐƯỢC TÍNH:
      ('${HS23}', '${T23("a1")}', '${Q23("2")}', 'correct', false, 'cloze_mc',   '2026-08-23T03:00:00Z'),  -- câu ĐÃ TẮT
      ('${HS23}', '${T23("a1")}', '${Q23("1")}', 'wrong',   false, 'cloze_mc',   '2026-08-24T03:00:00Z'),  -- làm SAI
      ('${HS23}', '${T23("a1")}', '${Q23("1")}', 'correct', false, 'cloze_mc',   '2026-08-01T03:00:00Z'),  -- TRƯỚC mốc
      ('${HS23}', '${T23("a1")}', '${Q23("3")}', 'correct', false, 'cloze_mc',   '2026-08-25T03:00:00Z'),  -- câu của TỪ KHÁC
      ('${HS23}', '${T23("a1")}', null,          'correct', false, 'cloze_mc',   '2026-08-26T03:00:00Z'),  -- không có mã câu
      -- em KHÁC: phải ra dòng riêng, không cộng vào em này
      ('${HS23B}', '${T23("a1")}', '${Q23("1")}', 'correct', false, 'cloze_mc',  '2026-08-20T03:00:00Z');`]);

  const cdgd = loc => psql(["-d", "pisa", "-t", "-A", "-c",
    `select ${loc} from (select cau_dung_gan_day('${TU23}', '${GOP23}'::json) j) z`]).trim();
  const bang = cdgd(
    `(select string_agg((e->>'s') || '|' || (e->>'w') || '|' || (e->>'k') || '=' || (e->>'n'), ' '
                        order by (e->>'s'), (e->>'k'))
        from json_array_elements(j) e
       where (e->>'w') in ('${T23("a1")}', '${T23("a2")}'))`);
  const mong = `${HS23}|${T23("a1")}|cloze_mc=1 ${HS23}|${T23("a1")}|cloze_type=1 `
             + `${HS23B}|${T23("a1")}|cloze_mc=1`;
  bao("V23: cau_dung_gan_day chỉ đếm câu ĐÚNG · ĐANG BẬT · SAU MỐC · ĐÚNG TỪ",
      bang === mong,
      `trả về:\n      ${bang}\n    phải là:\n      ${mong}\n    `
      + `(cùng một câu làm đúng ba lần vẫn là 1; synonym_mc gộp vào cloze_mc; `
      + `cloze_type đếm riêng; câu đã tắt / làm sai / trước mốc / lệch từ đều bị loại)`);

  // ---- (7) đối chiếu với SQL THÔ viết ĐỘC LẬP (không tin hàm) ----
  // Đây là bản "đường lui" của JavaScript viết lại bằng SQL: đọc lượt trả lời thô,
  // tự lọc, tự gộp dạng, tự đếm. Hai lối phải ra CÙNG một con số.
  const tho = psql(["-d", "pisa", "-t", "-A", "-c", `
    select string_agg(x.s || '|' || x.w || '|' || x.k || '=' || x.n, ' ' order by x.s, x.k)
      from (
        select a.student_id::text s, a.word_id::text w,
               case when a.exercise_kind in ('cloze_mc','synonym_mc') then 'cloze_mc'
                    when a.exercise_kind = 'cloze_type' then 'cloze_type' end k,
               count(distinct a.question_id)::int n
          from question_attempts a
          join questions q on q.id = a.question_id
         where a.result = 'correct' and q.is_active and q.word_id = a.word_id
           and a.answered_at > timestamptz '${TU23}'
           and a.exercise_kind in ('cloze_mc','synonym_mc','cloze_type')
           and a.word_id in ('${T23("a1")}', '${T23("a2")}')
         group by 1, 2, 3
      ) x`]).trim();
  bao("V23: cau_dung_gan_day khớp từng con số với SQL thô viết độc lập",
      bang === tho, `hàm ra "${bang}", SQL thô ra "${tho}"`);

  // ---- (8) TẮT MỘT CÂU LÀ ĐỔI NGAY, trong cùng một phiên ----
  // ⚠️ PG bắt 04/09/2026: tắt một câu xong, chuông vẫn hiện số như chưa tắt.
  // Bên JavaScript đã sửa (docCauDungGanDay khai báo nó đọc cả bảng questions).
  // Ở đây kiểm phía kho: cùng MỘT phiên, sửa xong hỏi lại là phải ra số mới —
  // hàm khai `stable` mà lỡ thành `immutable` thì Postgres được phép giữ số cũ.
  const doiNgay = psql(["-d", "pisa", "-t", "-A", "-c", `
    select 'truoc=' || coalesce((select e->>'n' from json_array_elements(
             cau_dung_gan_day('${TU23}', '${GOP23}'::json)) e
             where e->>'s' = '${HS23}' and e->>'w' = '${T23("a1")}' and e->>'k' = 'cloze_mc'), 'khong');
    update questions set is_active = false where id = '${Q23("1")}';
    select 'sau=' || coalesce((select e->>'n' from json_array_elements(
             cau_dung_gan_day('${TU23}', '${GOP23}'::json)) e
             where e->>'s' = '${HS23}' and e->>'w' = '${T23("a1")}' and e->>'k' = 'cloze_mc'), 'khong');
    update questions set is_active = true where id = '${Q23("1")}';`]).trim().split("\n").map(x => x.trim())
      // psql in kèm nhãn lệnh ("UPDATE 1") giữa hai kết quả select — bỏ đi.
      .filter(x => x && !/^[A-Z]+ \d+$/.test(x)).join(" ");
  bao("V23: tắt một câu là con số đổi NGAY trong cùng phiên, không giữ bản cũ",
      doiNgay === "truoc=1 sau=khong",
      `ra "${doiNgay}" — phải là "truoc=1 sau=khong"`);

  // ---- dọn ----
  psql(["-d", "pisa", "-q", "-c", `
    delete from question_attempts where student_id in ('${HS23}', '${HS23B}');
    delete from srs_states       where student_id in ('${HS23}', '${HS23B}');
    delete from questions        where word_id in ('${T23("a1")}', '${T23("a2")}');
    delete from vocab_words      where set_id in ('${BO23}', '${BO23C}');
    delete from vocab_sets       where id in ('${BO23}', '${BO23C}');
    delete from students         where id in ('${HS23}', '${HS23B}');`]);
} catch (e) {
  bao("V23 cài được sau V22, và kho báo đúng bản 23", false,
      String(e.stderr || e.stdout || e.message).slice(0, 500));
}

// ---- V23 TỪ CHỐI cài khi kho chưa đủ V22 ----
try {
  const thu23 = (ten, dung) => {
    psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]);
    psql(["-d", "postgres", "-q", "-c", `create database ${ten}`]);
    psql(["-d", ten, "-q", "-c", dung]);
    try { psql(["-d", ten, "-q", "-f", V23]); return null; }
    catch (e) { return String(e.stderr || e.stdout || e.message); }
    finally { psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]); }
  };
  const n1 = thu23("pisa_v23_v21", `
    create function phien_ban_ghi_luot() returns int language sql immutable as $x$ select 21 $x$;`);
  bao("V23 TỪ CHỐI cài khi kho mới ở V21, và NÓI RÕ vì sao",
      !!n1 && /cần ít nhất 22/.test(n1),
      n1 ? "báo lỗi nhưng không phải vì canh gác: " + n1.trim().split("\n").slice(-2).join(" ")
         : "CÀI TUỐT lên kho mới ở V21");
  const n2 = thu23("pisa_v23_trong", "select 1;");
  bao("V23 TỪ CHỐI cài lên kho chưa có phien_ban_ghi_luot()",
      !!n2 && /chưa có hàm phien_ban_ghi_luot/.test(n2),
      n2 ? "báo lỗi nhưng không phải vì canh gác: " + n2.trim().split("\n").slice(-2).join(" ")
         : "CÀI TUỐT lên kho trống");
} catch (e) { bao("V23 TỪ CHỐI cài khi kho chưa đủ V22", false, e.stderr || e.stdout || e.message); }

// ============================================================
// V24 — "HAY QUÊN" CHỈ TÍNH 30 NGÀY (L3, nâng cấp G2 10/12/2026)
// ============================================================
// Cột lan_quen_cuoi + điền sẵn từ lượt đầu ngày sai/bỏ qua + hàm ghi lượt biết cột.
// JavaScript (soLanQuen) đọc cột này; kho chưa có cột thì web giữ luật cũ.
const V24 = path.join(SQL, "V24-MIGRATION-HAY-QUEN-30-NGAY.sql");
const HS24 = "24242424-0000-0000-0000-00000000aaaa";
const BO24 = "24242424-0000-0000-0000-000000000001";
const T24 = n => `24242424-0000-0000-0000-0000000000a${n}`;
try {
  const v24txt = fs.readFileSync(V24, "utf8");
  bao("V24 không có dòng chú thích (trình soạn SQL của Supabase báo lỗi)", !/--/.test(v24txt),
      "còn chú thích: " + (v24txt.split("\n").find(d => /--/.test(d)) || "").trim());
  psql(["-d", "pisa", "-q", "-c", `
    insert into students (id, display_name, username, password_hash) values ('${HS24}', 'KT V24', 'kt_v24', 'x')
      on conflict (id) do nothing;
    insert into vocab_sets (id, title) values ('${BO24}', 'KT V24 bo') on conflict (id) do nothing;
    insert into vocab_words (id, set_id, term) values
      ('${T24(1)}', '${BO24}', 'v24_quen_cu'), ('${T24(2)}', '${BO24}', 'v24_chua_quen'),
      ('${T24(3)}', '${BO24}', 'v24_ghi')
      on conflict (id) do nothing;
    delete from srs_states where student_id = '${HS24}';
    delete from question_attempts where student_id = '${HS24}';
    insert into srs_states (student_id, word_id, stage, correct_days, lapses) values
      ('${HS24}', '${T24(1)}', 3, 4, 2), ('${HS24}', '${T24(2)}', 3, 4, 0), ('${HS24}', '${T24(3)}', 3, 4, 2);
    insert into question_attempts (student_id, word_id, result, is_first_of_day, exercise_kind, answered_at) values
      ('${HS24}', '${T24(1)}', 'wrong',   true,  'meaning_mc', '2026-09-01T03:00:00Z'),
      ('${HS24}', '${T24(1)}', 'skipped', true,  'meaning_mc', '2026-09-20T18:00:00Z'),
      ('${HS24}', '${T24(1)}', 'wrong',   false, 'meaning_mc', '2026-10-05T03:00:00Z'),
      ('${HS24}', '${T24(1)}', 'correct', true,  'meaning_mc', '2026-10-06T03:00:00Z'),
      ('${HS24}', '${T24(2)}', 'wrong',   true,  'meaning_mc', '2026-10-01T03:00:00Z');`]);
  psql(["-d", "pisa", "-q", "-f", V24]);
  psql(["-d", "pisa", "-q", "-f", V24]);
  const ver24 = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("V24 cài được sau V23, dán lại lần hai vẫn chạy, kho báo bản 24", ver24 === "24", "trả về: " + ver24);
  const quen = tu => psql(["-d", "pisa", "-t", "-A", "-c",
    `select coalesce(lan_quen_cuoi::text, '(trống)') from srs_states where student_id = '${HS24}' and word_id = '${tu}'`]).trim();
  // lượt đầu ngày sai/bỏ qua gần nhất, theo GIỜ VN (18:00Z 20/09 = 01:00 21/09 VN);
  // lượt thường (không đầu ngày) không tính; từ lapses = 0 không điền.
  bao("V24 điền sẵn ngày quên gần nhất (giờ VN, chỉ lượt đầu ngày, chỉ từ có lapses)",
      quen(T24(1)) === "2026-09-21" && quen(T24(2)) === "(trống)",
      `từ quên: ${quen(T24(1))} (phải 2026-09-21) · từ lapses 0: ${quen(T24(2))}`);
  const ghi24 = srs => psql(["-d", "pisa", "-t", "-A", "-c",
    `select ghi_luot_tra_loi_v15('${HS24}'::uuid, null, '${T24(3)}'::uuid, null,
       'daily_review', 'wrong', '${srs}'::jsonb, null, false, null, null, null)`]);
  ghi24(`{"stage":2,"next_review_date":"2026-12-11","correct_days":4,"lapses":1,"lan_quen_cuoi":"2026-12-10"}`);
  const sau1 = quen(T24(3));
  psql(["-d", "pisa", "-q", "-c", `delete from question_attempts where student_id = '${HS24}' and word_id = '${T24(3)}'`]);
  ghi24(`{"stage":2,"next_review_date":"2026-12-12","correct_days":4,"lapses":1}`);
  const sau2 = quen(T24(3));
  bao("V24: hàm ghi lượt LƯU lan_quen_cuoi, và web cũ (không gửi khoá) không xoá nó",
      sau1 === "2026-12-10" && sau2 === "2026-12-10", `ghi có khoá: ${sau1} · ghi không khoá: ${sau2}`);
  // bo_qua: mốc "10 câu = có học" (G1) trừ câu Bỏ qua — kho phải đếm đúng theo NGÀY GIỜ VN.
  const gom24 = psql(["-d", "pisa", "-t", "-A", "-c",
    `select string_agg(e->>'ngay' || ':' || (e->>'tong') || '/' || (e->>'dung') || '/' || (e->>'bo_qua'), ' ' order by e->>'ngay')
       from json_array_elements(tom_tat_luot_theo_ngay('2026-08-01T00:00:00Z')) e
      where e->>'student_id' = '${HS24}' and e->>'ngay' < '2026-11-01'`]).trim();
  bao("V24: tom_tat_luot_theo_ngay trả thêm bo_qua (số câu Bỏ qua mỗi ngày, giờ VN)",
      gom24 === "2026-09-01:1/0/0 2026-09-21:1/0/1 2026-10-01:1/0/0 2026-10-05:1/0/0 2026-10-06:1/1/0",
      "ra: " + gom24);
  const srs24 = psql(["-d", "pisa", "-t", "-A", "-c",
    `select e->>'lan_quen_cuoi' from json_array_elements(srs_tat_ca()) e
      where e->>'student_id' = '${HS24}' and e->>'word_id' = '${T24(1)}'`]).trim();
  bao("V24: srs_tat_ca trả lan_quen_cuoi (trang thầy xếp hàng cùng luật 30 ngày với trang em)",
      srs24 === "2026-09-21", "ra: " + srs24);
  psql(["-d", "pisa", "-q", "-c", `
    delete from question_attempts where student_id = '${HS24}';
    delete from srs_states where student_id = '${HS24}';
    delete from vocab_words where set_id = '${BO24}';
    delete from vocab_sets where id = '${BO24}';
    delete from students where id = '${HS24}';`]);
} catch (e) {
  bao("V24 cài được sau V23, dán lại lần hai vẫn chạy, kho báo bản 24", false,
      String(e.stderr || e.stdout || e.message).slice(0, 500));
}
try {
  const ten = "pisa_v24_v22";
  psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]);
  psql(["-d", "postgres", "-q", "-c", `create database ${ten}`]);
  psql(["-d", ten, "-q", "-c",
    `create function phien_ban_ghi_luot() returns int language sql immutable as $x$ select 22 $x$;`]);
  let n = null;
  try { psql(["-d", ten, "-q", "-f", V24]); } catch (e) { n = String(e.stderr || e.stdout || e.message); }
  psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]);
  bao("V24 TỪ CHỐI cài khi kho mới ở V22, và NÓI RÕ vì sao", !!n && /cần ít nhất 23/.test(n),
      n ? "báo lỗi khác: " + n.trim().split("\n").slice(-2).join(" ") : "CÀI TUỐT lên kho V22");
} catch (e) { bao("V24 TỪ CHỐI cài khi kho chưa đủ V23", false, e.stderr || e.stdout || e.message); }

// ============================================================
// ĐỀ XUẤT D2 — V25: tom_tat_tong_quan() (10/12/2026)
// ============================================================
// Máy chủ tính sẵn số Tổng quan cho từng em. Số phải KHỚP TỪNG Ô với hàm JS mà web dùng khi
// kho chưa có V25 (tomTatTongQuanJs trong engine3.js) — chạy CODE THẬT của engine3 trong jsdom
// trên CÙNG dữ liệu: 32 em × 40 từ đủ kiểu (bậc 0–5, nghỉ, chờ duyệt, từ nợ, xong bậc 5,
// hạn -40…+5 ngày) và dấu flow/visit đủ kiểu (hôm nay, chuỗi 0–32 ngày, có ngày hụt).
const V25 = path.join(SQL, "V25-MIGRATION-TONG-QUAN.sql");
try {
  const v25txt = fs.existsSync(V25) ? fs.readFileSync(V25, "utf8") : "";
  bao("V25 có mặt và không có dòng chú thích (trình soạn SQL của Supabase báo lỗi)", !!v25txt && !/--/.test(v25txt),
      !v25txt ? "thiếu V25-MIGRATION-TONG-QUAN.sql" : "còn chú thích: " + (v25txt.split("\n").find(d => /--/.test(d)) || "").trim());
  const id = (k, n) => `25252525-0000-0000-000${k}-${n.toString(16).padStart(12, "0")}`;
  psql(["-d", "pisa", "-q", "-c", `
    delete from study_sessions where student_id::text like '25252525-%';
    delete from srs_states where student_id::text like '25252525-%';
    delete from students where id::text like '25252525-%';
    delete from vocab_words where set_id = '${id(2, 1)}';
    delete from vocab_sets where id = '${id(2, 1)}';
    insert into vocab_sets (id, title) values ('${id(2, 1)}', 'KT V25 bo');
    insert into vocab_words (id, set_id, term)
      select ('25252525-0000-0000-0001-' || lpad(to_hex(j), 12, '0'))::uuid, '${id(2, 1)}', 'v25_' || j from generate_series(1, 40) j;
    insert into students (id, display_name, username, password_hash)
      select ('25252525-0000-0000-0000-' || lpad(to_hex(i), 12, '0'))::uuid, 'KT V25 ' || i, 'kt_v25_' || i, 'x' from generate_series(1, 32) i;
    insert into srs_states (student_id, word_id, stage, correct_days, lapses, is_retired, self_retired, auto_qua_han, hoan_tat_bac_5, next_review_date)
      select ('25252525-0000-0000-0000-' || lpad(to_hex(i), 12, '0'))::uuid, ('25252525-0000-0000-0001-' || lpad(to_hex(j), 12, '0'))::uuid,
             (i * 7 + j * 3) % 6, 0, 0, (i + j) % 11 = 0 or (i + j) % 13 = 0, (i + j) % 13 = 0, (i * j) % 9 = 0,
             case when (i + 2 * j) % 17 = 0 then (now() at time zone 'Asia/Ho_Chi_Minh')::date - 3 end,
             (now() at time zone 'Asia/Ho_Chi_Minh')::date + ((i * 5 + j * 7) % 46 - 40)
        from generate_series(1, 32) i, generate_series(1, 40) j;
    insert into study_sessions (student_id, kind, session_date, status)
      select ('25252525-0000-0000-0000-' || lpad(to_hex(i), 12, '0'))::uuid, case when (i + k) % 2 = 0 then 'flow' else 'visit' end,
             (now() at time zone 'Asia/Ho_Chi_Minh')::date - k, 'in_progress'
        from generate_series(1, 32) i, generate_series(0, 35) k
       where (k = 0 and i % 3 = 0) or (k >= 1 and k <= (i % 9) * 4 and not (i % 5 = 0 and k = i % 9 + 1));`]);
  psql(["-d", "pisa", "-q", "-f", V25]);
  psql(["-d", "pisa", "-q", "-f", V25]);
  const ver25 = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("V25 cài được sau V24, dán lại lần hai vẫn chạy, kho báo bản 25", ver25 === "25", "trả về: " + ver25);

  const docJson = sql => JSON.parse(psql(["-d", "pisa", "-t", "-A", "-c", sql]).trim() || "null");
  const may = docJson(`select tom_tat_tong_quan()`).filter(r => String(r.student_id).startsWith("25252525-"));
  const srs = docJson(`select json_agg(e) from json_array_elements(srs_tat_ca()) e where e->>'student_id' like '25252525-%'`);
  const dau = { flow: {}, visit: {} };
  (docJson(`select json_agg(json_build_object('s', student_id, 'k', kind, 'd', session_date::text))
              from study_sessions where student_id::text like '25252525-%' and kind in ('flow', 'visit')`) || [])
    .forEach(r => (dau[r.k][r.s] = dau[r.k][r.s] || new Set()).add(r.d));
  // CODE THẬT của web: common.js + engine3.js trong jsdom (thư viện Supabase giả, không gọi mạng)
  const { JSDOM } = require(path.join(__dirname, "node_modules", "jsdom"));
  const js = f => `<script>${fs.readFileSync(path.join(GOC, "vocab-app", "js", f), "utf8")}</script>`;
  const win = new JSDOM(`<!doctype html><body>${js("common.js")}${js("engine3.js")}`, { runScripts: "dangerously",
    beforeParse(w) { w.APP_CONFIG = { SUPABASE_URL: "https://x", SUPABASE_ANON_KEY: "x" };
      w.supabase = { createClient: () => ({ from: () => ({}), rpc: async () => ({ data: null, error: null }) }) }; } }).window;
  const web = win.tomTatTongQuanJs ? win.tomTatTongQuanJs(srs, dau) : null;
  const O = ["den_han", "qua_han_that", "cho_toi_luot", "dang_hoc"];
  const lech = [];
  if (!web) lech.push("engine3.js chưa có tomTatTongQuanJs");
  else {
    const theo = ds => Object.fromEntries(ds.map(r => [r.student_id, r]));
    const a = theo(may), b = theo(web);
    if (may.length !== 32 || web.length !== 32) lech.push(`số em: máy chủ ${may.length} · JS ${web.length} (phải 32)`);
    for (const s of Object.keys(b)) for (const o of O)
      if (a[s]?.[o] !== b[s][o]) lech.push(`${s.slice(-2)}.${o}: máy chủ ${a[s]?.[o]} ≠ JS ${b[s][o]}`);
  }
  // dữ liệu phải phủ đủ cảnh, không thì "khớp" là khớp trên số 0
  const tong = o => web ? web.reduce((t, r) => t + r[o], 0) : 0;
  bao("V25: tom_tat_tong_quan khớp TỪNG Ô với tomTatTongQuanJs (32 em, đủ cảnh chờ tới lượt / từ nợ / nghỉ)",
      !lech.length && O.every(o => tong(o) > 0), lech.slice(0, 6).join(" · ") || "có ô tổng = 0: " + O.map(o => o + "=" + tong(o)).join(" "));
  const chi = psql(["-d", "pisa", "-t", "-A", "-c",
    `select count(*) from json_array_elements(tom_tat_tong_quan()) e, json_object_keys(e) k`]).trim();
  bao("V25: mỗi em đúng 5 ô, không kéo dòng srs nào về máy", +chi === 5 * docJson(`select json_array_length(tom_tat_tong_quan())`), "số ô: " + chi);
  psql(["-d", "pisa", "-q", "-c", `
    delete from study_sessions where student_id::text like '25252525-%';
    delete from srs_states where student_id::text like '25252525-%';
    delete from students where id::text like '25252525-%';
    delete from vocab_words where set_id = '${id(2, 1)}';
    delete from vocab_sets where id = '${id(2, 1)}';`]);
} catch (e) {
  bao("V25 cài được sau V24 và khớp tomTatTongQuanJs", false, String(e.stderr || e.stdout || e.message).slice(0, 500));
}
try {
  const ten = "pisa_v25_v23";
  psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]);
  psql(["-d", "postgres", "-q", "-c", `create database ${ten}`]);
  psql(["-d", ten, "-q", "-c", `create function phien_ban_ghi_luot() returns int language sql immutable as $x$ select 23 $x$;`]);
  let n = null;
  try { psql(["-d", ten, "-q", "-f", V25]); } catch (e) { n = String(e.stderr || e.stdout || e.message); }
  psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]);
  bao("V25 TỪ CHỐI cài khi kho mới ở V23, và NÓI RÕ vì sao", !!n && /cần ít nhất 24/.test(n),
      n ? "báo lỗi khác: " + n.trim().split("\n").slice(-2).join(" ") : "CÀI TUỐT lên kho V23");
} catch (e) { bao("V25 TỪ CHỐI cài khi kho chưa đủ V24", false, e.stderr || e.stdout || e.message); }

// ============================================================
// ĐỀ XUẤT E2 — V26: cờ "từ mới" trên question_attempts (rà soát V2, 11/12/2026)
// ============================================================
// Web gửi cờ trong p_srs.tu_moi (chữ ký hàm giữ nguyên). Lượt đầu ngày lưu cờ, lượt thường false,
// web cũ (không gửi khoá) để null — demTuMoiTuanNay đếm null theo luật cũ.
const V26 = path.join(SQL, "V26-MIGRATION-TU-MOI-TRONG-TUAN.sql");
const HS26 = "26262626-0000-0000-0000-00000000aaaa";
const BO26 = "26262626-0000-0000-0000-000000000001";
const T26 = n => `26262626-0000-0000-0000-0000000000a${n}`;
try {
  const v26txt = fs.existsSync(V26) ? fs.readFileSync(V26, "utf8") : "";
  bao("V26 có mặt và không có dòng chú thích (trình soạn SQL của Supabase báo lỗi)", !!v26txt && !/--/.test(v26txt),
      !v26txt ? "thiếu V26-MIGRATION-TU-MOI-TRONG-TUAN.sql" : "còn chú thích: " + (v26txt.split("\n").find(d => /--/.test(d)) || "").trim());
  psql(["-d", "pisa", "-q", "-c", `
    insert into students (id, display_name, username, password_hash) values ('${HS26}', 'KT V26', 'kt_v26', 'x') on conflict (id) do nothing;
    insert into vocab_sets (id, title) values ('${BO26}', 'KT V26 bo') on conflict (id) do nothing;
    insert into vocab_words (id, set_id, term) values
      ('${T26(1)}', '${BO26}', 'v26_moi'), ('${T26(2)}', '${BO26}', 'v26_giao'), ('${T26(3)}', '${BO26}', 'v26_web_cu')
      on conflict (id) do nothing;
    delete from srs_states where student_id = '${HS26}';
    delete from question_attempts where student_id = '${HS26}';`]);
  psql(["-d", "pisa", "-q", "-f", V26]);
  psql(["-d", "pisa", "-q", "-f", V26]);
  const ver26 = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("V26 cài được sau V25, dán lại lần hai vẫn chạy, kho báo bản 26", ver26 === "26", "trả về: " + ver26);
  const ghi26 = (tu, srs) => psql(["-d", "pisa", "-t", "-A", "-c",
    `select ghi_luot_tra_loi_v15('${HS26}'::uuid, null, '${tu}'::uuid, null,
       'meaning_mc', 'correct', '${srs}'::jsonb, null, false, null, null, null)->>'first_of_day'`]).trim();
  const S26 = `"stage":1,"next_review_date":"2026-12-12","correct_days":1,"lapses":0`;
  const f1 = ghi26(T26(1), `{${S26},"tu_moi":true}`);
  const f2 = ghi26(T26(1), `{${S26},"tu_moi":true}`);
  ghi26(T26(2), `{${S26},"tu_moi":false}`);
  ghi26(T26(3), `{${S26}}`);
  const co = psql(["-d", "pisa", "-t", "-A", "-c",
    `select string_agg(w.term || ':' || a.is_first_of_day || ':' || coalesce(a.tu_moi::text, 'null'), ' ' order by w.term, a.is_first_of_day desc)
       from question_attempts a join vocab_words w on w.id = a.word_id where a.student_id = '${HS26}'`]).trim();
  bao("V26: lượt đầu ngày lưu cờ tu_moi, lượt 2 trong ngày ghi false, web cũ (không khoá) để null",
      f1 === "true" && f2 === "false"
        && co === "v26_giao:true:false v26_moi:true:true v26_moi:false:false v26_web_cu:true:null",
      `đầu ngày: ${f1}/${f2} · ${co}`);
  const srs26 = psql(["-d", "pisa", "-t", "-A", "-c",
    `select count(*) from srs_states where student_id = '${HS26}' and stage = 1 and hoan_tat_bac_5 is null`]).trim();
  bao("V26: hàm ghi vẫn ghi bậc như cũ (khoá tu_moi không lọt vào srs_states, không đặt dấu bậc 5)", srs26 === "3", "số dòng đúng: " + srs26);
  psql(["-d", "pisa", "-q", "-c", `
    delete from question_attempts where student_id = '${HS26}';
    delete from srs_states where student_id = '${HS26}';
    delete from vocab_words where set_id = '${BO26}';
    delete from vocab_sets where id = '${BO26}';
    delete from students where id = '${HS26}';`]);
} catch (e) {
  bao("V26 cài được sau V25 và lưu cờ tu_moi", false, String(e.stderr || e.stdout || e.message).slice(0, 500));
}
try {
  const ten = "pisa_v26_v24";
  psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]);
  psql(["-d", "postgres", "-q", "-c", `create database ${ten}`]);
  psql(["-d", ten, "-q", "-c", `create function phien_ban_ghi_luot() returns int language sql immutable as $x$ select 24 $x$;`]);
  let n = null;
  try { psql(["-d", ten, "-q", "-f", V26]); } catch (e) { n = String(e.stderr || e.stdout || e.message); }
  psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]);
  bao("V26 TỪ CHỐI cài khi kho mới ở V24, và NÓI RÕ vì sao", !!n && /cần ít nhất 25/.test(n),
      n ? "báo lỗi khác: " + n.trim().split("\n").slice(-2).join(" ") : "CÀI TUỐT lên kho V24");
} catch (e) { bao("V26 TỪ CHỐI cài khi kho chưa đủ V25", false, e.stderr || e.stdout || e.message); }

// ============================================================
// VÒNG 2b S — V27: gom số cho chuông · Lớp & HS · Tiến độ (24/12/2026)
// ============================================================
// Hai lớp so, trên CÙNG một trường thử (kho-v27.js: 16 em, 3 lớp, em đổi lớp, em khóa, từ nghỉ…):
//   1. hàm SQL thật = bản JavaScript của nó trong kho giả, từng dòng → kho giả đáng tin khi so MÀN HÌNH ở kiem-thu-2.js;
//   2. số từng em tính từ srs_gon = tính từ srs_tat_ca (đường cũ), bằng CHÍNH luật của engine3.js.
const V27 = path.join(SQL, "V27-MIGRATION-GOM-SO.sql");
const K27 = require("./kho-v27.js");
try {
  const v27txt = fs.existsSync(V27) ? fs.readFileSync(V27, "utf8") : "";
  bao("V27 có mặt và không có dòng chú thích (trình soạn SQL của Supabase báo lỗi)", !!v27txt && !/--/.test(v27txt),
      !v27txt ? "thiếu V27-MIGRATION-GOM-SO.sql" : "còn chú thích");
  // Hàm chỉ ĐỌC: ngoài lệnh tạo hàm thì không có lệnh ghi nào — nên không phải kể trong RPC_GHI_BANG.
  bao("V27: không lệnh nào ghi / đổi bảng", !!v27txt && !/\b(insert|update|delete|alter|drop|truncate)\b/i.test(v27txt), "có lệnh ghi");
  psql(["-d", "pisa", "-q", "-f", V27]);
  psql(["-d", "pisa", "-q", "-f", V27]);
  const ver27 = psql(["-d", "pisa", "-t", "-A", "-c", "select phien_ban_ghi_luot()"]).trim();
  bao("V27 cài được sau V26, dán lại lần hai vẫn chạy, kho báo bản 27", ver27 === "27", "trả về: " + ver27);

  const D = K27.truongThu(), tep = path.join(THU_MUC + "-v27.sql");
  const BANG = ["classes", "students", "student_class_history", "vocab_sets", "vocab_words", "word_senses", "questions", "vocab_set_assignments", "srs_states", "question_attempts", "study_sessions", "flashcard_marks"];
  const don27 = `delete from students where id::text like '27272727-%'; delete from vocab_sets where id::text like '27272727-%'; delete from classes where id::text like '27272727-%';`;
  fs.writeFileSync(tep, don27 + BANG.map(b => { const c = Object.keys(D[b][0]).join(", ");
    return `insert into ${b} (${c}) select ${c} from json_populate_recordset(null::${b}, $j$${JSON.stringify(D[b])}$j$);`; }).join("\n"));
  psql(["-d", "pisa", "-q", "-f", tep]);
  const hoi = sql => JSON.parse(psql(["-d", "pisa", "-t", "-A", "-c", sql]).trim() || "null");
  // hàm quét cả trường: bỏ dòng của các em ở khối phép thử khác; giờ quy về mili-giây; cột trống như nhau
  const cuaTruong = x => !(x && typeof x === "object" && !Array.isArray(x)) || ![x.student_id, x.s, x.w, x.id].some(m => typeof m === "string" && !m.startsWith("27272727-"));
  const chuan = x => Array.isArray(x) ? x.filter(cuaTruong).map(chuan) : x && typeof x === "object"
    ? Object.fromEntries(Object.keys(x).sort().map(k => [k, k === "answered_at" ? Date.parse(x[k]) : chuan(x[k])])) : x;
  const xep = x => Array.isArray(x) ? x.map(xep).sort((a, b) => JSON.stringify(a) < JSON.stringify(b) ? -1 : 1) : x;
  const homNay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10), lui = n => new Date(Date.now() - n * 864e5).toISOString();
  const so = (ten, args, sql, giuThuTu) => {
    const a = chuan(hoi(`select ${ten}(${sql})`)), b = chuan(JSON.parse(JSON.stringify(K27.HAM[ten](D, args)))), lech = [];
    const phan = Array.isArray(b) ? { "": [a, b] } : Object.fromEntries(Object.keys(b).map(k => [k, [a[k], b[k]]]));
    for (const [k, [x, y]] of Object.entries(phan)) {
      const [u, v] = (giuThuTu || []).includes(k) ? [x, y] : [xep(x), xep(y)];
      if (!v.length) lech.push(`phần '${k}' rỗng — trường thử chưa phủ cảnh này`);
      if (u.length !== v.length) lech.push(`${k}: SQL ${u.length} dòng ≠ ${v.length}`);
      const i = v.findIndex((_, i) => JSON.stringify(u[i]) !== JSON.stringify(v[i]));
      if (i >= 0) lech.push(`${k}[${i}]: ${JSON.stringify(u[i])} ≠ ${JSON.stringify(v[i])}`);
    }
    return lech;
  };
  let l = so("srs_gon", { p_hom_nay: homNay }, `'${homNay}'`, ["dong"]);
  bao("V27: srs_gon khớp từng dòng (dòng có việc · số gom · từ còn thiếu của bộ trễ hạn)", !l.length, l.join(" · "));
  const gop = { cloze_mc: ["cloze_mc", "synonym_mc"], cloze_type: ["cloze_type"] };
  for (const [moc, nguong] of [[lui(7), 2], [lui(3), 1]]) {
    l = so("tu_sap_het_cau", { p_moc: moc, p_gop: gop, p_tu_fod: lui(150), p_so: 5, p_nguong: nguong }, `'${moc}', '${JSON.stringify(gop)}', '${lui(150)}', 5, ${nguong}`, ["tu"]);
    bao(`V27: tu_sap_het_cau khớp từng dòng (câu đã dùng, 5 lượt đầu ngày, số từ chắc chắn sắp hết · ngưỡng ${nguong})`, !l.length, l.join(" · "));
  }
  l = [0, 3, 14].flatMap(i => [true, false].flatMap(game => { const e = D.students[i].id, moc7 = lui(7), tu = lui(9);
    return so("luot_theo_tu", { p_student: e, p_so: 5, p_ca_game: game, p_moc7: moc7, p_tu: tu }, `'${e}', 5, ${game}, '${moc7}', '${tu}'`, ["gan"]).map(x => `em ${i} game ${game}: ${x}`); }));
  bao("V27: luot_theo_tu khớp từng dòng (đúng/sai/bỏ qua, 5 lượt đầu ngày, hai tuần, lượt gần đây · có và không lượt game)", !l.length, l.slice(0, 3).join(" · "));
  l = so("tu_cua_bo", { p_bo: [D.vocab_sets[1].id, D.vocab_sets[6].id] }, `array['${D.vocab_sets[1].id}', '${D.vocab_sets[6].id}']::uuid[]`, [""]);
  bao("V27: tu_cua_bo khớp từng từ, đúng thứ tự A–Z, đủ nghĩa theo thứ tự", !l.length, l.join(" · "));

  // số từng em: đường cũ (srs_tat_ca) và đường mới (srs_gon) qua CÙNG luật của web
  const { JSDOM } = require(path.join(__dirname, "node_modules", "jsdom"));
  const js = f => `<script>${fs.readFileSync(path.join(GOC, "vocab-app", "js", f), "utf8")}</script>`;
  const w27 = new JSDOM(`<!doctype html><body>${js("common.js")}${js("engine3.js")}`, { runScripts: "dangerously",
    beforeParse(w) { w.APP_CONFIG = { SUPABASE_URL: "https://x", SUPABASE_ANON_KEY: "x" };
      w.supabase = { createClient: () => ({ from: () => ({}), rpc: async () => ({ data: null, error: null }) }) }; } }).window;
  const soEm = rows => { const o = {}; rows.forEach(r => { const p = o[r.student_id] = o[r.student_id] || {}, n = r.n || 1, q = w27.overdueDays(r);
      const cong = (k, dk) => { p[k] = (p[k] || 0) + (dk ? n : 0); };
      cong("tong", true); cong("nghi", w27.laDaRetire(r)); cong("cho", w27.laChoDuyet(r)); cong("dangHoc", w27.laTuDangHoc(r)); cong("xong", w27.isWordDoneForDeadline(r));
      cong("den", q !== null); cong("qua", q > 0); cong("qua3", q >= 3); cong("qua7", q >= 7); cong("no", r.auto_qua_han && !w27.laDaRetire(r));
      cong("nhom_" + w27.nhomTuChoGiaoVien(r), true); }); return o; };
  const cu27 = soEm(chuan(hoi("select srs_tat_ca()"))), g27 = chuan(hoi(`select srs_gon('${homNay}')`)), moi27 = soEm(g27.dong.concat(g27.gom)), lech27 = [];
  for (const e of Object.keys(cu27)) for (const k of Object.keys(cu27[e]))
    if (cu27[e][k] !== (moi27[e] || {})[k]) lech27.push(`em ${parseInt(e.slice(-2), 16)} ${k}: cũ ${cu27[e][k]} ≠ mới ${(moi27[e] || {})[k]}`);
  const tong27 = k => Object.values(cu27).reduce((t, p) => t + (p[k] || 0), 0);
  const trong27 = ["nghi", "cho", "dangHoc", "xong", "den", "qua", "qua3", "qua7", "no", "nhom_da_thuoc", "nhom_dang_hoc", "nhom_chua_hoc", "nhom_da_bo"].filter(k => !tong27(k));
  bao("V27: số từng em (đến hạn, quá hạn, đang học, đã thuộc, nghỉ, chờ duyệt, từ nợ…) tính từ srs_gon = từ srs_tat_ca", Object.keys(cu27).length === 16 && !lech27.length && !trong27.length,
      lech27.slice(0, 6).join(" · ") || "ô chưa có số nào: " + trong27 + " · số em " + Object.keys(cu27).length);
  psql(["-d", "pisa", "-q", "-c", don27]); fs.rmSync(tep);
} catch (e) {
  bao("V27 cài được sau V26 và khớp đường cũ", false, String(e.stderr || e.stdout || e.stack || e.message).slice(0, 700));
}
try {
  const ten = "pisa_v27_v25";
  psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]);
  psql(["-d", "postgres", "-q", "-c", `create database ${ten}`]);
  psql(["-d", ten, "-q", "-c", `create function phien_ban_ghi_luot() returns int language sql immutable as $x$ select 25 $x$;`]);
  let n = null;
  try { psql(["-d", ten, "-q", "-f", V27]); } catch (e) { n = String(e.stderr || e.stdout || e.message); }
  psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]);
  bao("V27 TỪ CHỐI cài khi kho mới ở V25, và NÓI RÕ vì sao", !!n && /cần ít nhất 26/.test(n),
      n ? "báo lỗi khác: " + n.trim().split("\n").slice(-2).join(" ") : "CÀI TUỐT lên kho V25");
} catch (e) { bao("V27 TỪ CHỐI cài khi kho chưa đủ V26", false, e.stderr || e.stdout || e.message); }

// ---- V18 TỪ CHỐI cài khi kho chưa đủ V17 ----
// ⚠️ Cài lên kho chưa có cột là hàm ghi hỏng NGAY với mọi lượt của mọi em.
// Phải soi LỜI BÁO LỖI, không chỉ soi "có lỗi hay không" — kho trống thì file nào
// cũng chết, gỡ hẳn canh gác đi phép thử vẫn xanh (đã dính đúng lỗi này ở V17).
try {
  const thu18 = (ten, dung) => {
    psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]);
    psql(["-d", "postgres", "-q", "-c", `create database ${ten}`]);
    psql(["-d", ten, "-q", "-c", dung]);
    try { psql(["-d", ten, "-q", "-f", V18]); return null; }
    catch (e) { return String(e.stderr || e.stdout || e.message); }
    finally { psql(["-d", "postgres", "-q", "-c", `drop database if exists ${ten}`]); }
  };
  const l1 = thu18("pisa_v18_v16", `
    create table srs_states (student_id uuid, word_id uuid, stage int, hoan_tat_bac_5 date);
    create function phien_ban_ghi_luot() returns int language sql immutable as $x$ select 16 $x$;`);
  bao("V18 TỪ CHỐI cài khi kho mới ở V16, và NÓI RÕ vì sao",
      !!l1 && /cần ít nhất 17/.test(l1),
      l1 ? "báo lỗi nhưng không phải vì canh gác: " + l1.trim().split("\n").slice(-2).join(" ")
         : "CÀI TUỐT lên kho mới ở V16 — hàm ghi hỏng ngay với mọi lượt của mọi em");
  const l2 = thu18("pisa_v18_thieucot", `
    create table srs_states (student_id uuid, word_id uuid, stage int);
    create function phien_ban_ghi_luot() returns int language sql immutable as $x$ select 17 $x$;`);
  bao("V18 TỪ CHỐI cài khi bảng srs_states chưa có cột hoan_tat_bac_5",
      !!l2 && /chưa có cột hoan_tat_bac_5/.test(l2),
      l2 ? "báo lỗi nhưng không phải vì canh gác: " + l2.trim().split("\n").slice(-2).join(" ")
         : "CÀI TUỐT lên kho thiếu cột");
} catch (e) { bao("V18 TỪ CHỐI cài khi kho chưa đủ V17", false, e.stderr || e.stdout || e.message); }

// dọn dẹp dữ liệu của mục V18
try {
  psql(["-d", "pisa", "-q", "-c", `
    delete from question_attempts where student_id = '${HS18}';
    delete from srs_states where student_id = '${HS18}';
    delete from study_sessions where student_id = '${HS18}';
    delete from vocab_words where set_id = '${BO18}';
    delete from vocab_sets where id = '${BO18}';
    delete from students where id = '${HS18}';`]);
} catch { /* dọn không được thì thôi, không phải mục kiểm thử */ }


// ---- file soi V16 sau khi đã cài: phải soi thật, không còn báo "chưa chạy" ----
// Canh gác luôn báo "chưa có hàm" thì file soi vĩnh viễn im lặng — vô dụng.
try {
  const dem = () => psql(["-d", "pisa", "-t", "-A", "-c",
    "select (select count(*) from study_sessions) || '/' || (select count(*) from question_attempts)"]).trim();
  const truoc = dem();
  const ra = psqlCaHai(["-d", "pisa", "-f", path.join(SQL, "KIEM-TRA-TRUOC-SAU-V16.sql")]);
  const sau = dem();
  bao("KIEM-TRA-TRUOC-SAU-V16.sql chạy được SAU V16 và KHÔNG sửa dòng nào", truoc === sau,
      `trước ${truoc} · sau ${sau}`);
  bao("cài V16 xong thì file soi báo 'đã chạy V16', không còn 'CHƯA chạy V16'",
      /đã chạy V16/.test(ra) && !/CHƯA chạy V16/.test(ra), ra.slice(-400));
} catch (e) { bao("KIEM-TRA-TRUOC-SAU-V16.sql chạy được SAU V16", false, e.stdout || e.stderr || e.message); }

// ---- V16 PHẢI TỪ CHỐI CÀI khi kho chưa đủ V15 ----
// ⚠️ Cài V16 lên kho thiếu V15 là để lại một kho nửa vời: hàm mới gọi những thứ
// chưa tồn tại, mà lỗi chỉ nổ ra sau này lúc em đang làm bài. Thử trên kho RIÊNG
// để không đụng gì tới kho chính của bộ phép thử.
for (const [ten, dung, mong] of [
  ["kho chưa có cả hàm báo phiên bản", null, /CHƯA CHẠY V13\/V14\/V15/],
  ["kho mới ở V14", "create or replace function phien_ban_ghi_luot() returns int language sql stable as $x$ select 14 $x$;", /CHƯA ĐỦ ĐỂ CHẠY V16/]
]) {
  const db = "pisa_thieu_" + Math.random().toString(36).slice(2, 8);
  try {
    psql(["-d", "postgres", "-q", "-c", `create database ${db}`]);
    if (dung) psql(["-d", db, "-q", "-c", dung]);
    let ra = "";
    try { ra = psqlCaHai(["-d", db, "-f", V16]); }
    catch (e) { ra = e.stdout || e.message; }
    bao("V16 TỪ CHỐI cài khi " + ten, mong.test(String(ra)),
        "không thấy lời từ chối đúng — ra: " + String(ra).slice(-300));
  } catch (e) {
    bao("V16 TỪ CHỐI cài khi " + ten, false, e.stderr || e.stdout || e.message);
  } finally {
    try { psql(["-d", "postgres", "-q", "-c", `drop database if exists ${db}`]); } catch { /* thôi */ }
  }
}

// ---- file soi CHỈ ĐỌC phải chạy được và không sửa gì ----
// ⚠️ Đếm dòng trước/sau: file này PG sẽ dán vào kho THẬT, nên nó tuyệt đối không
// được đụng vào dữ liệu nào.
try {
  const dem = () => psql(["-d", "pisa", "-t", "-A", "-c",
    "select (select count(*) from question_attempts) || '/' || (select count(*) from study_sessions) || '/' || (select count(*) from srs_states)"]).trim();
  const truoc = dem();
  const raSau = psqlCaHai(["-d", "pisa", "-f", path.join(SQL, "KIEM-TRA-TRUOC-SAU-V15.sql")]);
  const sau = dem();
  bao("KIEM-TRA-TRUOC-SAU-V15.sql chạy được và KHÔNG sửa một dòng nào",
      truoc === sau, `trước ${truoc} · sau ${sau}`);
  // ⚠️ Canh gác luôn báo "chưa có hàm" thì file soi vĩnh viễn im lặng, kể cả khi
  // V15 đã chạy — mục 7 thành vô dụng. Chạy xong V15 là phải hết dòng nhắc ấy.
  bao("chạy V15 xong thì mục 7 soi thật, không còn báo 'CHƯA CHẠY V15'",
      !/CHƯA CHẠY V15/.test(raSau), raSau.slice(-400));
} catch (e) { bao("KIEM-TRA-TRUOC-SAU-V15.sql chạy được", false, e.stdout || e.stderr || e.message); }

// SOI-HOC-SINH-KEU.sql (09/12/2026) — PG dán vào kho THẬT khi em kêu "có học mà ghi
// không". Sai một tên cột là PG nhận về lỗi đỏ đúng lúc cần số liệu; đụng dữ liệu là
// không thể chấp nhận. Chạy trên kho đủ migration, đếm dòng trước/sau.
try {
  const dem = () => psql(["-d", "pisa", "-t", "-A", "-c",
    "select (select count(*) from question_attempts) || '/' || (select count(*) from study_sessions) || '/' || (select count(*) from flashcard_marks)"]).trim();
  const truoc = dem();
  psqlCaHai(["-d", "pisa", "-f", path.join(SQL, "SOI-HOC-SINH-KEU.sql")]);
  bao("SOI-HOC-SINH-KEU.sql chạy được và KHÔNG sửa một dòng nào", truoc === dem(), `trước ${truoc} · sau ${dem()}`);
} catch (e) { bao("SOI-HOC-SINH-KEU.sql chạy được", false, e.stdout || e.stderr || e.message); }

// ============================================================
// SỬA F1 · R2#1 (09/12/2026) — BỎ QUA TỪ NỢ / TỪ BẬC 0 RỒI LÀM HẾT: KHO CÓ ĐÓNG BUỔI?
// ============================================================
// Rà soát R2 nghi: lượt Bỏ qua từ "nợ bộ trễ hạn" (hoặc từ bậc 0 trong bài tập) web ghi
// bằng insert thường, KHÔNG có item_index → phien_con_thieu thấy ô đó mãi thiếu → buổi
// kẹt "đang làm", mất chuỗi. R1 nói chỉ KHO GIẢ kẹt (thiếu vế tu_dong_cu của V16).
// Ở đây ghi Y HỆT web, theo đúng thứ tự gây hỏng (câu CUỐI là từ thường → kho phân xử):
//   1. lay_hoac_tao_phien_v16 tạo buổi [từ nợ, từ thường]
//   2. Bỏ qua từ nợ = recordAttempt nhánh !boQuaTinhLaSai → insert không item_index,
//      rồi advanceSession đẩy current_index (không qua hàm ghi)
//   3. trả lời từ thường qua ghi_luot_tra_loi_v15 với p_done = true
// trên kho ĐỦ migration tới V23 — đúng bản kho thật đang chạy.
try {
  const HSF = "f1f1f1f1-f1f1-f1f1-f1f1-f1f1f1f1f1f1", BOF = "f1f1f1f1-0000-0000-0000-000000000001";
  const TF = n => `f1f1f1f1-0000-0000-0000-0000000000a${n}`;
  const mot = sql => psql(["-d", "pisa", "-t", "-A", "-c", sql]).trim();
  psql(["-d", "pisa", "-q", "-c", `
    insert into students (id, display_name, username, password_hash) values ('${HSF}', 'KT F1', 'kt_f1', 'x') on conflict (id) do nothing;
    insert into vocab_sets (id, title) values ('${BOF}', 'KT F1 bo') on conflict (id) do nothing;
    insert into vocab_words (id, set_id, term) values ('${TF(1)}', '${BOF}', 'f1_no'), ('${TF(2)}', '${BOF}', 'f1_thuong'),
      ('${TF(3)}', '${BOF}', 'f1_bac0'), ('${TF(4)}', '${BOF}', 'f1_khac') on conflict (id) do nothing;
    delete from question_attempts where student_id = '${HSF}';
    delete from study_sessions where student_id = '${HSF}';
    delete from srs_states where student_id = '${HSF}';
    insert into srs_states (student_id, word_id, stage, correct_days, lapses, is_retired, self_retired, auto_qua_han) values
      ('${HSF}', '${TF(1)}', 1, 0, 0, false, false, true),     -- nợ bộ trễ hạn: máy đẩy, chưa trả lời
      ('${HSF}', '${TF(2)}', 2, 1, 0, false, false, false),
      ('${HSF}', '${TF(4)}', 2, 1, 0, false, false, false);`]);
  for (const [ten, loai, bo, che, tuBoQua, tuCuoi] of [
    ["buổi ôn: Bỏ qua từ nợ bộ trễ hạn", "daily_review", "null", "today", TF(1), TF(2)],
    ["bài tập trong bộ: Bỏ qua từ bậc 0", "exercise", `'${BOF}'::uuid`, "meaning_mc", TF(3), TF(4)]]) {
    const sid = mot(`select (lay_hoac_tao_phien_v16('${HSF}', '${loai}', ${bo}, '${che}', 1,
        jsonb_build_array(jsonb_build_object('word_id', '${tuBoQua}', 'kind', 'meaning_mc'),
                          jsonb_build_object('word_id', '${tuCuoi}', 'kind', 'meaning_mc')),
        '{}'::jsonb, ${loai === "daily_review" ? `(now() at time zone 'Asia/Ho_Chi_Minh')::date` : "null"})).id`);
    psql(["-d", "pisa", "-q", "-c", `
      insert into question_attempts (student_id, word_id, question_id, session_id, exercise_kind, result, is_first_of_day, idem_key)
        values ('${HSF}', '${tuBoQua}', null, '${sid}', 'meaning_mc', 'skipped', false, 'f1-${sid}-0');
      update study_sessions set current_index = 1, status = 'in_progress', updated_at = now()
        where id = '${sid}' and current_index < 1 and status = 'in_progress';`]);
    const kq = JSON.parse(mot(`select ghi_luot_tra_loi_v15('${HSF}', '${sid}', '${tuCuoi}', null, 'meaning_mc', 'correct',
        null, 2, true, 'f1-${sid}-1', 1, null)`));
    const st = mot(`select status from study_sessions where id = '${sid}'`);
    bao(`F1 · R2#1 kho thật V23 — ${ten}, làm hết → buổi ĐÓNG`,
        kq.phien_xong === true && st === "completed",
        `phien_xong=${kq.phien_xong} · status=${st} · con_thieu=${JSON.stringify(kq.con_thieu)}`);
  }
  // D2b (25/12): câu nghe đã xem chữ — web chỉ đổi word_id của ô sang xem_chu rồi sang câu (sangCauXemChu), không có lượt nào.
  const xemChu = (sid, o, xong) => psql(["-d", "pisa", "-q", "-c", `update study_sessions set current_index = ${o + 1}, status = '${xong ? "completed" : "in_progress"}', updated_at = now(),
      question_order = jsonb_set(jsonb_set(question_order, '{${o},xem_chu}', question_order->${o}->'word_id'), '{${o},word_id}', 'null'::jsonb)
    where id = '${sid}' and current_index < ${o + 1} and status = 'in_progress'`]);
  const moNghe = () => mot(`select (lay_hoac_tao_phien_v16('${HSF}', 'exercise', '${BOF}'::uuid, 'listen_type', 1,
      jsonb_build_array(jsonb_build_object('word_id', '${TF(2)}', 'kind', 'listen_type'), jsonb_build_object('word_id', '${TF(4)}', 'kind', 'listen_type')), '{}'::jsonb, null)).id`);
  const s1 = moNghe(); xemChu(s1, 0, false);
  const k1 = JSON.parse(mot(`select ghi_luot_tra_loi_v15('${HSF}', '${s1}', '${TF(4)}', null, 'listen_type', 'correct', null, 2, true, 'd2b-${s1}-1', 1, null)`));
  const s2 = moNghe(); xemChu(s2, 0, false); xemChu(s2, 1, true);
  const sau = mot(`select string_agg(status, ',') || '|' || (select count(*) from question_attempts where session_id in ('${s1}', '${s2}')) from study_sessions where id in ('${s1}', '${s2}')`);
  bao("D2b 7: kho thật — câu nghe đã xem chữ không có lượt nào, buổi vẫn ĐÓNG (xem chữ một câu / mọi câu)",
      s1 !== s2 && k1.phien_xong === true && sau === "completed,completed|1", `phien_xong=${k1.phien_xong} · ${sau} · thiếu ${JSON.stringify(k1.con_thieu)}`);
  psql(["-d", "pisa", "-q", "-c", `
    delete from question_attempts where student_id = '${HSF}';
    delete from study_sessions where student_id = '${HSF}';
    delete from srs_states where student_id = '${HSF}';
    delete from vocab_words where set_id = '${BOF}';
    delete from vocab_sets where id = '${BOF}';
    delete from students where id = '${HSF}';`]);
} catch (e) { bao("F1 · R2#1 Bỏ qua từ nợ rồi làm hết — chạy được", false, e.stdout || e.stderr || e.message); }

// ============================================================
// HAI TAB CHẠY CÙNG LÚC — PHẢI CHỈ RA MỘT BUỔI ÔN
// ============================================================
// ⚠️ GỌI TUẦN TỰ LÀ PHÉP THỬ RỖNG. Gọi hàm hai lần liên tiếp thì lần hai đọc
// thấy dòng lần một vừa ghi — không cần khoá nào cũng xanh. Đã đo thật: bỏ hẳn
// pg_advisory_xact_lock mà phép thử tuần tự vẫn 32/32 đạt.
//
// Cách dựng đúng cảnh hai tab: tiến trình A MỞ GIAO DỊCH, gọi hàm, rồi NGỦ 1
// giây trước khi commit. Tiến trình B gọi hàm khi A còn đang mở.
//   • Có khoá  → B phải CHỜ tới lúc A commit, rồi thấy buổi của A → 1 buổi.
//   • Không khoá → B đọc lúc dòng của A chưa commit nên không thấy gì → B tự
//     chèn → 2 buổi.
// Cách này không phụ thuộc may rủi về thời điểm: B luôn nằm trọn trong cửa sổ
// giao dịch của A.
//
// Và chỉ mục chống trùng buổi bị XOÁ trước khi thử — đúng cảnh V14 thua, vì
// chính V14 cho phép chỉ mục ấy không tạo được.
try {
  psql(["-d", "pisa", "-q", "-c", `
    drop index if exists uq_phien_on_moi_ngay;
    delete from question_attempts where student_id in (select id from students where username = 'kt_dongthoi');
    delete from study_sessions where student_id in (select id from students where username = 'kt_dongthoi');
    delete from students where username = 'kt_dongthoi';
    insert into students (id, username, display_name, password_hash)
    values ('0d0d0d0d-0d0d-0d0d-0d0d-0d0d0d0d0d0d', 'kt_dongthoi', 'KT dong thoi', 'x');`]);

  const goi = `select (lay_hoac_tao_phien_v15(
      '0d0d0d0d-0d0d-0d0d-0d0d-0d0d0d0d0d0d', 'daily_review', null, 'dongthoi', 1,
      '[]'::jsonb, '{}'::jsonb)).id`;
  const args = c => ["-h", SOCK, "-p", CONG, "-U", "pisa", "-d", "pisa", "-t", "-A", "-c", c];
  const { spawn } = require("child_process");
  const chayNen = c => new Promise(res => {
    const p2 = spawn("psql", args(c), { env: moiTruong });
    let ra = ""; p2.stdout.on("data", d => ra += d); p2.stderr.on("data", d => ra += d);
    p2.on("close", () => res(ra.trim()));
  });

  (async () => {
    const A = chayNen(`begin; ${goi}; select pg_sleep(1); commit;`);
    await new Promise(r => setTimeout(r, 250));      // để A vào giao dịch trước
    const B = chayNen(goi);
    await Promise.all([A, B]);
    const n = psql(["-d", "pisa", "-t", "-A", "-c",
      `select count(*) from study_sessions
        where student_id = '0d0d0d0d-0d0d-0d0d-0d0d-0d0d0d0d0d0d' and mode = 'dongthoi'`]).trim();
    bao("hai tab CHẠY CÙNG LÚC chỉ ra MỘT buổi ôn (không cần chỉ mục)", n === "1",
        `kho có ${n} buổi — khoá tư vấn không giữ`);

    // ---- HAI TAB VẮT QUA NỬA ĐÊM ----
    // ⚠️ Chỉ mục uq_phien_dang_lam PHẢI CÒN ở đây — cảnh này chỉ lộ ra khi có nó.
    //
    // Chuyện của em: em học khuya, để tab mở qua 12 giờ. Tab cũ vẫn tưởng là hôm
    // qua, tab mới đã sang hôm nay. Hai tab hỏi kho cùng lúc với HAI NGÀY KHÁC
    // NHAU. Khoá tư vấn mà tính cả ngày vào khoá thì hai bên nhận hai khoá khác
    // nhau → không ai chờ ai → cả hai cùng chèn → một bên ăn lỗi trùng khoá đỏ lè
    // ngay giữa màn hình. Khoá phải tính đúng bằng khoá của chỉ mục thì hai bên
    // mới xếp hàng.
    psql(["-d", "pisa", "-q", "-c",
      "delete from study_sessions where student_id = '0d0d0d0d-0d0d-0d0d-0d0d-0d0d0d0d0d0d';"]);
    const goiNgay = d => `select (lay_hoac_tao_phien_v16(
        '0d0d0d0d-0d0d-0d0d-0d0d-0d0d0d0d0d0d', 'daily_review', null, 'nuadem', 1,
        '[]'::jsonb, '{}'::jsonb, ${d})).id`;
    const A3 = chayNen(`begin; ${goiNgay(NGAY_VN + " - 1")}; select pg_sleep(1); commit;`);
    await new Promise(r => setTimeout(r, 250));
    const B3 = chayNen(goiNgay(NGAY_VN));
    const [raA3, raB3] = await Promise.all([A3, B3]);
    const nNua = psql(["-d", "pisa", "-t", "-A", "-c",
      `select count(*) from study_sessions
        where student_id = '0d0d0d0d-0d0d-0d0d-0d0d-0d0d0d0d0d0d'
          and mode = 'nuadem' and status = 'in_progress'`]).trim();
    bao("hai tab vắt qua NỬA ĐÊM: không tab nào ăn lỗi, còn đúng một buổi đang chạy",
        !/ERROR/.test(raA3 + raB3) && nNua === "1",
        `A: ${raA3.split("\n").slice(-2).join(" ")} · B: ${raB3.split("\n").slice(-2).join(" ")} · còn ${nNua} buổi đang chạy`);

    // ---- V16: cùng cảnh đó nhưng cho BÀI TẬP TRONG BỘ và FLASHCARD ----
    // Hai loại này trước đây chèn thẳng, không qua hàm nào — nên hai tab là hai
    // phiên, kết quả chia đôi. Chỉ mục uq_phien_dang_lam bị XOÁ trước khi thử, để
    // chứng minh chính KHOÁ TƯ VẤN giữ được, không phải nhờ chỉ mục.
    psql(["-d", "pisa", "-q", "-c", "drop index if exists uq_phien_dang_lam;"]);
    for (const [loai, dat2, che] of [["exercise", "'0d0d0d0d-0000-0000-0000-000000000001'::uuid", "meaning_mc"],
                                     ["flashcard", "'0d0d0d0d-0000-0000-0000-000000000001'::uuid", "meaning"]]) {
      psql(["-d", "pisa", "-q", "-c", `
        delete from study_sessions where student_id = '0d0d0d0d-0d0d-0d0d-0d0d-0d0d0d0d0d0d';
        insert into vocab_sets (id, title) values (${dat2}, 'KT dong thoi bo')
          on conflict (id) do nothing;`]);
      const goi16 = `select (lay_hoac_tao_phien_v16(
          '0d0d0d0d-0d0d-0d0d-0d0d-0d0d0d0d0d0d', '${loai}', ${dat2}, '${che}', 1,
          '[]'::jsonb, '{}'::jsonb, null)).id`;
      const A2 = chayNen(`begin; ${goi16}; select pg_sleep(1); commit;`);
      await new Promise(r => setTimeout(r, 250));
      const B2 = chayNen(goi16);
      await Promise.all([A2, B2]);
      const n2 = psql(["-d", "pisa", "-t", "-A", "-c",
        `select count(*) from study_sessions
          where student_id = '0d0d0d0d-0d0d-0d0d-0d0d-0d0d0d0d0d0d' and kind = '${loai}'`]).trim();
      bao(`hai tab CHẠY CÙNG LÚC chỉ ra MỘT phiên ${loai === "exercise" ? "bài tập" : "flashcard"} (không cần chỉ mục)`,
          n2 === "1", `kho có ${n2} phiên — khoá tư vấn không giữ`);
    }

    // ---- CR 25/12: hai lượt ghi CÙNG BIÊN NHẬN bay song song (web cắt lượt treo sau 8 giây rồi gửi lại) ----
    // Từ chưa trả lời hôm nay: hàm tự nhận ra trùng. Từ ĐÃ trả lời hôm nay: lệnh chèn thứ hai của hàm nằm trong nhánh
    // bắt lỗi nên 23505 lọt ra ngoài — web phải gọi lại một lần (ghiLuotNguyenKhoi), và lần gọi lại phải nhận kết quả đã lưu.
    psql(["-d", "pisa", "-q", "-c", `insert into vocab_sets (id, title) values ('0d0d0d0d-0000-0000-0000-000000000001', 'KT dong thoi bo') on conflict (id) do nothing;
      insert into vocab_words (id, set_id, term) values ('0d0d0d0d-0000-0000-0000-0000000000a1', '0d0d0d0d-0000-0000-0000-000000000001', 'kt dong thoi');`]);
    const ghiCR = ma => `select ghi_luot_tra_loi_v15('0d0d0d0d-0d0d-0d0d-0d0d-0d0d0d0d0d0d', null, '0d0d0d0d-0000-0000-0000-0000000000a1', null,
        'meaning_mc', 'correct', null, null, null, '${ma}', null, null)`;
    for (const [ma, canh] of [["cr-1", "từ chưa trả lời hôm nay"], ["cr-2", "từ đã trả lời hôm nay"]]) {
      const A4 = chayNen(`begin; ${ghiCR(ma)}; select pg_sleep(1); commit;`);
      await new Promise(r => setTimeout(r, 250));
      const [raA4, raB4] = await Promise.all([A4, chayNen(ghiCR(ma))]);
      const lai = psql(["-d", "pisa", "-t", "-A", "-c", ghiCR(ma)]);
      const nCR = psql(["-d", "pisa", "-t", "-A", "-c", `select count(*) from question_attempts where idem_key = '${ma}'`]).trim();
      console.log(`     (${canh}: lượt song song ${/ERROR/.test(raB4) ? "ăn lỗi trùng khoá" : "nhận kết quả cũ"})`);
      bao(`CR: hai lượt cùng biên nhận chạy song song (${canh}) → kho đúng một dòng, gọi lại nhận kết quả đã lưu`,
          !/ERROR/.test(raA4) && nCR === "1" && /"trung_lap": true/.test(lai) && (!/ERROR/.test(raB4) || /uq_attempt_idem/.test(raB4)),
          `${nCR} dòng · B: ${raB4.trim().slice(0, 300)} · gọi lại: ${lai.trim().slice(0, 120)}`);
    }

    psql(["-d", "pisa", "-q", "-c", `
      delete from question_attempts where student_id = '0d0d0d0d-0d0d-0d0d-0d0d-0d0d0d0d0d0d';
      delete from study_sessions where student_id = '0d0d0d0d-0d0d-0d0d-0d0d-0d0d0d0d0d0d';
      delete from students where username = 'kt_dongthoi';
      delete from vocab_sets where title = 'KT dong thoi bo';`]);
    ketThuc();
  })();
} catch (e) {
  bao("hai tab CHẠY CÙNG LÚC chỉ ra MỘT buổi ôn", false, e.stderr || e.stdout || e.message);
  ketThuc();
}

function ketThuc() {
dungMay();
console.log("-".repeat(70));
console.log(` Tổng: ${dat + hong} mục · ${dat} đạt · ${hong} lỗi`);
process.exit(hong ? 1 : 0);
}
