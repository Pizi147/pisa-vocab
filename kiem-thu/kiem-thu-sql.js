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
  try { psql(["-d", "pisa", "-q", "-f", path.join(GOC, f)]); bao("chạy được " + f, true); }
  catch (e) { bao("chạy được " + f, false, e.stderr || e.stdout || e.message); }
}

// ---- V13: chạy CẢ FILE, rồi chạy LẠI để chắc chắn vô hại khi lặp ----
const V13 = path.join(GOC, "V13-MIGRATION-TOAN-VEN-HOC-TAP.sql");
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
  const out = psql(["-d", "pisa", "-f", path.join(__dirname, "kiem-thu-sql.sql")],
                   { stdio: ["ignore", "pipe", "pipe"] });
  const loi = String(out);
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
  const out = psql(["-d", "pisa", "-f", path.join(__dirname, "kiem-thu-sql-sau.sql")],
                   { stdio: ["ignore", "pipe", "pipe"] });
  bao("PHẦN C dọn đúng dòng chỉ-bỏ-qua, không đụng dòng trả lời thật, không xoá lịch sử",
      !/HỎNG/.test(String(out)), String(out));
} catch (e) { bao("PHẦN C dọn dữ liệu cũ", false, e.stderr || e.stdout || e.message); }

// ============================================================
// V14 — chạy CẢ FILE, chạy HAI LẦN, rồi kiểm tra từng luật mới
// ============================================================
// ⚠️ Chạy SAU V13 và sau khi PHẦN C đã dọn dữ liệu, đúng thứ tự PG sẽ làm thật.
const V14 = path.join(GOC, "V14-MIGRATION-GHI-CHAC-CHAN.sql");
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
  const out = psql(["-d", "pisa", "-f", path.join(__dirname, "kiem-thu-sql-v14.sql")],
                   { stdio: ["ignore", "pipe", "pipe"] });
  bao("V14: chống ghi trùng · xong-phải-đủ-câu · giữ mốc cho bản web cũ · buổi ôn không nhân đôi",
      !/HỎNG/.test(String(out)), String(out));
} catch (e) { bao("V14 (KT7-KT11)", false, e.stderr || e.stdout || e.message); }

dungMay();
console.log("-".repeat(70));
console.log(` Tổng: ${dat + hong} mục · ${dat} đạt · ${hong} lỗi`);
process.exit(hong ? 1 : 0);
