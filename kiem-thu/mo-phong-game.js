// ============================================================
// MÁY MÔ PHỎNG GAME (BAT-DAU-TAI-DAY §9a, lớp 4) — CHỈ ĐỌC, chạy trong Node
// ============================================================
// Vì sao có: lỗi thật của gamification là CÂN BẰNG (đường cong quá dốc/quá thoải), mà
// bấm thử không lộ ra được. File này lấy lịch sử trả lời THẬT trong bản sao lưu, cho
// chạy qua vocab-app/js/game-rules.js rồi in hậu quả cho cả lớp.
//
// Cách dùng:   node kiem-thu/mo-phong-game.js <thư mục sao lưu>
//   (thư mục do kiem-thu/sao-luu.js tạo: question_attempts.json, students.json, ...)
// Đổi luật: sửa LUAT trong game-rules.js rồi chạy lại.
//
// ⚠️ Không viết lại luật chuỗi/ngày có học ở đây: nạp NGUYÊN common.js + engine3.js +
// game-du-lieu.js vào jsdom, thay Supabase bằng một kho giả đọc từ các file JSON. Nhờ
// vậy con số ở đây và con số trên trang thử đi qua cùng một đoạn mã.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const APP = path.join(__dirname, "..", "vocab-app");

// Kho giả CHỈ ĐỌC: đúng những phép lọc mà lớp đọc dữ liệu dùng. Gọi lệnh ghi là nổ —
// máy mô phỏng tuyệt đối không được ghi gì.
function khoTuSaoLuu(thuMuc) {
  const cache = {};
  const bang = t => cache[t] || (cache[t] = (() => {
    const f = path.join(thuMuc, t + ".json");
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : [];
  })());
  const from = t => {
    let rows = bang(t).slice();
    const q = {
      select() { return q; },
      eq(c, v) { rows = rows.filter(r => String(r[c]) === String(v)); return q; },
      gte(c, v) { rows = rows.filter(r => r[c] != null && r[c] >= v); return q; },
      lte(c, v) { rows = rows.filter(r => r[c] != null && r[c] <= v); return q; },
      order(c, o) {
        const giam = o && o.ascending === false;
        rows = rows.map((r, i) => [r, i]).sort((x, y) => {
          const a = x[0][c], b = y[0][c];
          return a === b ? x[1] - y[1] : (a < b ? -1 : 1) * (giam ? -1 : 1);
        }).map(x => x[0]);
        return q;
      },
      range(a, b) { return Promise.resolve({ data: rows.slice(a, b + 1), error: null }); },
      limit(n) { rows = rows.slice(0, n); return q; },
      then(ok, loi) { return Promise.resolve({ data: rows, error: null }).then(ok, loi); }
    };
    for (const m of ["insert", "update", "upsert", "delete", "rpc"])
      q[m] = () => { throw new Error("Máy mô phỏng không được ghi (" + m + " " + t + ")"); };
    return q;
  };
  return { from, rpc() { throw new Error("Máy mô phỏng không gọi hàm ghi"); } };
}

async function chayMoPhong(thuMuc, luat) {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>",
    { runScripts: "outside-only", url: "https://mo-phong.local/" });
  const w = dom.window;
  w.APP_CONFIG = { SUPABASE_URL: "https://mo-phong.local", SUPABASE_ANON_KEY: "x" };
  const kho = khoTuSaoLuu(thuMuc);
  w.supabase = { createClient: () => kho };
  // MỘT lần eval cho cả năm file: const/let cấp cao nhất của lần eval này không nhìn thấy
  // từ lần eval khác (khác hẳn <script> trong trình duyệt, nơi chúng dùng chung).
  const ma = ["common.js", "chuoi.js", "engine3.js", "game-rules.js", "game-du-lieu.js"]
    .map(f => fs.readFileSync(path.join(APP, "js", f), "utf8")).join("\n;\n");
  const G = w.eval(ma + "\n;({ docDuLieuGameLop, moPhongLop, LUAT })");
  const ds = await G.docDuLieuGameLop();
  const kq = G.moPhongLop(ds, luat || G.LUAT);
  return JSON.parse(JSON.stringify(kq));   // ra khỏi jsdom: đối tượng thường của Node
}

function inBaoCao(kq) {
  const d = [];
  d.push(`MÔ PHỎNG GAME — ${kq.soEm} em đang học, ${kq.soEmCoHoc} em có XP`);
  d.push(`Cấp: cao nhất ${kq.capCaoNhat ?? "—"} · thấp nhất ${kq.capThapNhat ?? "—"} · trung vị ${kq.capTrungVi ?? "—"}`);
  d.push(`Lên cấp ngay tuần đầu: ${kq.lenCapTuanDau} em · Không lên cấp nào: ${kq.khongLenCap} em`);
  d.push("Huy hiệu:");
  kq.huyHieu.forEach(h => d.push(`  ${h.ten.padEnd(16)} ${h.soEm} em`));
  d.push("Số ngày trung bình để chạm mỗi cấp (tính từ ngày đầu có XP):");
  kq.ngayTBMoiNac.forEach(n => d.push(`  cấp ${String(n.cap).padStart(2)}: ${n.ngayTB} ngày (${n.soEm} em)`));
  return d.join("\n");
}

module.exports = { chayMoPhong, inBaoCao, khoTuSaoLuu };
if (require.main === module) {
  const thuMuc = process.argv[2];
  if (!thuMuc || !fs.existsSync(path.join(thuMuc, "question_attempts.json"))) {
    console.error("Cần thư mục sao lưu có question_attempts.json.\n" +
      "Cách dùng: node kiem-thu/mo-phong-game.js <thư mục sao lưu>  (xem HUONG-DAN-GAME-NHAP.md)");
    process.exit(2);
  }
  chayMoPhong(thuMuc).then(kq => console.log(inBaoCao(kq)))
    .catch(e => { console.error("LỖI: " + (e.stack || e.message)); process.exit(1); });
}
