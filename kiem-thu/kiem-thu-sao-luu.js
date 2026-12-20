// Phép thử sao lưu: máy chủ giả trả 2500 dòng (bắt lỗi quên phân trang),
// một bảng lỗi (các bảng khác vẫn phải có file), thiếu secret, và danh sách bảng khớp kho.
const http = require("http"), fs = require("fs"), os = require("os"), path = require("path");
const { spawn } = require("child_process");
const { BANG } = require("./sao-luu.js");
const GOC = path.join(__dirname, "..");
let loi = 0, tong = 0;
const kiem = (ten, ok) => { tong++; if (!ok) { loi++; console.log("  ✗ " + ten); } else console.log("  ✓ " + ten); };

// --- danh sách bảng khớp file migration ---
const cacBang = new Set();
for (const f of fs.readdirSync(GOC).filter(f => f.endsWith(".sql")))
  for (const m of fs.readFileSync(path.join(GOC, f), "utf8").matchAll(/create table( if not exists)?\s+(?:public\.)?(\w+)/gi))
    cacBang.add(m[2]);
kiem("danh sách bảng sao lưu = mọi bảng trong migration", [...cacBang].sort().join() === Object.keys(BANG).sort().join());

// --- máy chủ giả: kho_lon có 2500 dòng, cắt cứng 1000/lượt như Supabase; kho_hong trả 500 ---
const HONG = "word_senses";
const sv = http.createServer((q, r) => {
  const u = new URL(q.url, "http://x");
  const bang = u.pathname.split("/").pop();
  if (bang === HONG) { r.writeHead(500); return r.end("hỏng giả"); }
  const cot = (u.searchParams.get("order") || "id.asc").split(",")[0].split(".")[0];
  const ds = KHO[bang] = KHO[bang] || Array.from({ length: bang === "students" ? 2500 : bang === "study_sessions" ? 1500 : 3 }, (_, i) => ({ [cot]: i }));
  const off = +u.searchParams.get("offset") || 0;
  const lim = Math.min(+u.searchParams.get("limit") || 1000, 1000);
  const gt = u.searchParams.get(cot);                   // lật trang bằng mốc: <cột>=gt.<mốc>
  const loc = gt ? ds.filter(x => x[cot] > +gt.slice(3)) : ds;
  const trang = loc.slice(off, off + lim);
  // RÀ SOÁT 20/12 R3: em đang làm bài lúc sao lưu → một dòng mới chen vào ĐẦU bảng (mã uuid ngẫu nhiên)
  if (bang === "study_sessions" && !KHO._chen) { KHO._chen = 1; ds.unshift({ id: -1 }); }
  r.writeHead(200, { "content-type": "application/json" });
  r.end(JSON.stringify(trang));
});
const KHO = {};
sv.listen(0, async () => {
  const ra = fs.mkdtempSync(path.join(os.tmpdir(), "sl-"));
  // Phải spawn bất đồng bộ: spawnSync chặn vòng lặp nên máy chủ giả không trả lời được → treo.
  const chay = env => new Promise(xong => {
    const c = spawn("node", [path.join(__dirname, "sao-luu.js"), ra], { env: { PATH: process.env.PATH, ...env } });
    let stderr = ""; c.stderr.on("data", d => stderr += d); c.stdout.resume();
    c.on("close", status => xong({ status, stderr }));
  });
  const doc = f => JSON.parse(fs.readFileSync(path.join(ra, f), "utf8"));

  const thieu = await chay({});
  kiem("thiếu secret → thoát khác 0 + báo tiếng Việt", thieu.status !== 0 && /THIẾU SECRET/.test(thieu.stderr));

  const kq = await chay({ SUPABASE_URL: `http://127.0.0.1:${sv.address().port}`, SUPABASE_KEY: "k" });
  kiem("có bảng lỗi → exit 1", kq.status === 1);
  kiem("báo đúng tên bảng lỗi", kq.stderr.includes("LỖI bảng " + HONG));
  kiem("bảng 2500 dòng lưu ĐỦ 2500 (không quên phân trang)", doc("students.json").length === 2500);
  kiem("không trùng/hụt dòng giữa các trang", new Set(doc("students.json").map(x => x.id)).size === 2500);
  kiem("bảng lỗi không có file, bảng khác vẫn có", !fs.existsSync(path.join(ra, HONG + ".json")) && fs.existsSync(path.join(ra, "classes.json")));
  const ss = doc("study_sessions.json").map(x => x.id);
  kiem("RÀ SOÁT 20/12 R3: có dòng mới chen vào giữa lúc sao lưu → không trùng dòng, không sót dòng cũ",
    new Set(ss).size === ss.length && Array.from({ length: 1500 }, (_, i) => i).every(i => ss.includes(i)));
  const tt = doc("tom-tat.json");
  kiem("tom-tat.json ghi số dòng + bảng lỗi", tt.bang.students === 2500 && HONG in tt.loi && tt.thoi_diem);
  sv.close(); fs.rmSync(ra, { recursive: true, force: true });
  console.log(`Tổng: ${tong} phép thử, ${loi} lỗi`);
  process.exit(loi ? 1 : 0);
});
