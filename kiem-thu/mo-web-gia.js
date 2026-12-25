// WEB GIẢ CÓ NHỚ cho người dùng thử (spec 2026-12-24 §6.4).
//   node kiem-thu/mo-web-gia.js [--cong N] [--mang cham|loi] [--ngay YYYY-MM-DD] [--kho 26|27]   (kho 27 = đã chạy V27)
//   Đổi lúc đang chạy: POST /__ngay {"ngay":"YYYY-MM-DD"} (có hiệu lực từ lần nạp trang kế) · POST /__mang {"mang":"cham"|"loi"|null}
// Phục vụ vocab-app/ thật; thay js/supabase.js bằng một lớp chuyển mọi lệnh kho về máy chủ này, nơi kho giả
// CÓ NHỚ của kiem-thu.js (sbMock + DB) trả lời → em làm bài thì trang thầy thấy, tải lại trang vẫn còn.
// Không đụng kho thật: js/config.js trả bản giả, service worker bị chặn (để không giữ lớp giả cũ).
const fs = require("fs"), path = require("path"), http = require("http");
const { themCanh } = require("./web-gia-canh.js");
const { lopNgay } = require("./kich-ban-ngay.js");
const APP = path.join(__dirname, "..", "vocab-app"), PHONG = path.join(__dirname, "phong");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/json", ".woff2": "font/woff2" };

// Kho giả: phần dùng chung của kiem-thu.js, nạp như kich-ban-chay-tay.js; mỗi lần gọi một kho mới.
function napKho(ban) {
  const goc = fs.readFileSync(path.join(__dirname, "kiem-thu.js"), "utf8");
  return new Function("require", "__dirname", goc.slice(0, goc.indexOf("// ---------- hết phần dùng chung"))
    + "\nclearTimeout(HARD); RPC_BAT = V21_BAT = V22_BAT = V23_BAT = true; RPC_VER = " + ban + "; V27_BAT = " + (ban >= 27) + "; return { DB, sbMock };")(require, __dirname);
}

// Lớp giả chạy trong trình duyệt: from(...) ghi lại chuỗi lệnh (Proxy), gửi khi `then`; rpc gửi ngay.
const lopGia = (em, lech) => `(() => {
  ${lech ? `window.Date = (${lopNgay})(Date, () => ${lech});` : ""}
  const vai = new URLSearchParams(location.search).get("vai");
  if (vai === "em") { localStorage.setItem("vocab_student", ${JSON.stringify(JSON.stringify(em))}); localStorage.setItem("vocab_guide_seen_${em.id}", "1"); }
  if (vai === "thay") localStorage.setItem("vocab_admin", "1");
  const gui = than => fetch("/__kho", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(than) })
    .then(r => r.json()).catch(() => ({ data: null, error: { message: "TypeError: Failed to fetch" } }));
  // Phép gán lên lệnh (common.js wrapWrites bọc insert/update để xoá đệm, gọi khiGhiKho) phải được giữ lại: có thì trả nó.
  const lenh = (bang, chuoi) => new Proxy({}, { get: (giu, k) => typeof k !== "string" ? undefined
    : Object.prototype.hasOwnProperty.call(giu, k) ? giu[k]
    : k === "then" ? (ok, hong) => gui({ bang, chuoi }).then(ok, hong)
    : (...doi) => lenh(bang, [...chuoi, [k, doi]]) });
  const client = { from: bang => lenh(bang, []), rpc: (rpc, doi) => gui({ rpc, doi }),
    auth: { getSession: async () => ({ data: { session: null } }) } };
  window.supabase = { createClient: () => client };
})();`;

const doc = req => new Promise(r => { let s = ""; req.on("data", c => s += c); req.on("end", () => r(s)); });
const chuaHo = ten => ({ data: null, error: { message: "web giả chưa hỗ trợ: " + ten } });

// Cột kho thật tự điền (default now() trong sql/) mà kho giả không điền. Thiếu answered_at là Tổng quan của thầy
// ghi "0 em đã học hôm nay" oan. Chỉ điền khi INSERT dòng chưa có (upsert dòng cũ thì kho thật giữ giá trị cũ).
const GIO_MAC_DINH = { question_attempts: ["answered_at"], study_sessions: ["created_at", "updated_at"], flashcard_marks: ["marked_at"],
  vocab_words: ["created_at"], students: ["created_at"], student_class_history: ["changed_at"], vocab_set_assignments: ["assigned_at"], srs_states: ["created_at", "updated_at"] };
// Giá trị mặc định khác của kho thật (sql/: default true) — thiếu thì câu mới thêm bị coi là đang tắt.
const GIA_TRI_MAC_DINH = { questions: { is_active: true }, exercise_bank_sentences: { is_active: true }, students: { is_active: true },
  srs_states: { stage: 0, correct_days: 0, lapses: 0, is_retired: false, self_retired: false, auto_qua_han: false } };   // thiếu stage là mức nhớ ra NaN% oan (D2b X2)
const dienGio = (bang, v) => {
  const cot = GIO_MAC_DINH[bang] || [], them = GIA_TRI_MAC_DINH[bang] || {};
  if (!cot.length && !Object.keys(them).length) return v;
  const bay = new Date().toISOString(), dien = r => r && typeof r === "object" ? { ...them, ...Object.fromEntries(cot.map(c => [c, bay])), ...r } : r;
  return Array.isArray(v) ? v.map(dien) : dien(v);
};

// Chạy lại một lệnh của trang trên sbMock. Tên lệnh lạ → lỗi ghi rõ tên, không trả rỗng như thể đúng.
async function chayLenh(K, than) {
  try {
    if (than.rpc) {
      const kq = await K.sbMock.rpc(than.rpc, than.doi || {});
      // "chưa có hàm" giữ mã PGRST202 để trang đi đường lui y như kho thật thiếu hàm
      if (kq && kq.error && kq.error.code === "PGRST202") kq.error.message = `web giả chưa hỗ trợ: ${than.rpc} (${kq.error.message})`;
      return kq;
    }
    let q = K.sbMock.from(than.bang);
    for (const [ten, doi] of than.chuoi || []) {
      if (ten === "then" || ten.startsWith("_") || typeof (q && q[ten]) !== "function") return chuaHo(ten);
      const d = doi || [];
      q = ten === "insert" ? q.insert(dienGio(than.bang, d[0]), ...d.slice(1)) : q[ten](...d);
    }
    return await q;
  } catch (e) { return { data: null, error: { message: String(e && e.message || e) } }; }
}

// Ngày giả: lệch = số ngày (VN) từ hôm nay thật tới `ngay`, giữ nguyên giờ trong ngày. Máy chủ đổi globalThis.Date
// (kho giả tính "hôm nay" theo nó), trang nhận cùng lệch qua lớp giả. dong() trả lại đồng hồ thật.
// shortcut: một đồng hồ chung cho cả tiến trình — đừng mở hai web giả có ngày giả cùng lúc trong một tiến trình.
function dongHo() {
  const RD = Date, homNay = () => new RD(RD.now() + 7 * 3600e3).toISOString().slice(0, 10), ms = d => RD.UTC(...d.split("-").map((x, i) => +x - (i === 1)));
  const o = { lech: 0, dat(ngay) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ngay || "")) throw new Error("ngày phải dạng YYYY-MM-DD: " + ngay);
    o.lech = ms(ngay) - ms(homNay());
    if (globalThis.Date === RD) globalThis.Date = lopNgay(RD, () => o.lech);
  }, traLai() { globalThis.Date = RD; } };
  return o;
}

async function moWebGia({ cong = 0, mang = null, ngay = null, thuMuc = APP, kho = 26 } = {}) {
  const gio = dongHo();
  if (ngay) gio.dat(ngay);          // TRƯỚC khi nạp kho: dữ liệu giả tính theo ngày giả
  const K = napKho(kho);
  themCanh(K.DB);
  const em = K.DB.students.find(s => s.id === "s1");
  const traVe = (res, ma, loai, than) => { res.writeHead(ma, { "Content-Type": loai, "Cache-Control": "no-store" }); res.end(than); };
  // lỗi bất kỳ (địa chỉ hỏng, tệp đọc lỗi) → trả 500, không để sập máy chủ giữa lượt thử
  const server = http.createServer((req, res) => phucVu(req, res).catch(e => { try { traVe(res, 500, "text/plain", "web giả lỗi: " + e.message); } catch { res.destroy(); } }));
  async function phucVu(req, res) {
    const duong = decodeURIComponent(req.url.split("?")[0]);
    if (req.method === "POST" && duong.startsWith("/__")) {
      let than; try { than = JSON.parse(await doc(req) || "{}"); } catch (e) { return traVe(res, 400, "application/json", JSON.stringify({ error: { message: "thân không phải JSON" } })); }
      if (duong === "/__ngay") { try { gio.dat(than.ngay); } catch (e) { return traVe(res, 400, "application/json", JSON.stringify({ error: { message: e.message } })); }
        return traVe(res, 200, "application/json", JSON.stringify({ ngay: than.ngay })); }
      if (duong === "/__mang") { mang = than.mang || null; return traVe(res, 200, "application/json", JSON.stringify({ mang })); }
      if (duong !== "/__kho") return traVe(res, 404, "text/plain", "không có");
      if (mang === "cham") await new Promise(r => setTimeout(r, 2000));
      // như LOI_MANG của chup-man-hinh.js: mọi lượt kho trả lỗi mất sóng
      if (mang === "loi") return traVe(res, 200, "application/json", JSON.stringify({ data: null, error: { message: "TypeError: Failed to fetch" } }));
      return traVe(res, 200, "application/json", JSON.stringify(await chayLenh(K, than)));
    }
    if (duong === "/js/supabase.js") return traVe(res, 200, MIME[".js"], lopGia({ id: em.id, display_name: em.display_name, class_id: em.class_id }, gio.lech));
    if (duong === "/js/config.js") return traVe(res, 200, MIME[".js"], 'window.APP_CONFIG = { SUPABASE_URL: "http://web-gia.invalid", SUPABASE_ANON_KEY: "web-gia" };');
    if (duong === "/service-worker.js") return traVe(res, 404, "text/plain", "web giả không dùng service worker");
    // phông Lexend từ kiem-thu/phong/ thay Google Fonts: không gọi ra ngoài mà vẫn đúng phông em thấy
    if (duong.startsWith("/__phong/")) {
      const f = path.join(PHONG, path.basename(duong));
      if (!fs.existsSync(f)) return traVe(res, 404, "text/plain", "");
      return traVe(res, 200, MIME[path.extname(f)] || "text/css", path.extname(f) === ".css"
        ? fs.readFileSync(f, "utf8").replace(/https:\/\/fonts\.gstatic\.com\/s\/lexend\/v\d+\//g, "/__phong/") : fs.readFileSync(f));
    }
    const p = path.join(thuMuc, duong === "/" ? "index.html" : duong.replace(/^\/+/, ""));
    if (!p.startsWith(thuMuc + path.sep) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) return traVe(res, 404, "text/plain", "không có");
    if (path.extname(p) !== ".html") return traVe(res, 200, MIME[path.extname(p)] || "application/octet-stream", fs.readFileSync(p));
    traVe(res, 200, MIME[".html"], fs.readFileSync(p, "utf8")
      .replace(/<link rel="preconnect" href="https:\/\/fonts\.g[^"]*"[^>]*>/g, "")
      .replace(/https:\/\/fonts\.googleapis\.com\/css2\?[^"]*/g, "/__phong/lexend.css"));
  }
  await new Promise((ok, hong) => server.once("error", hong).listen(cong, "127.0.0.1", ok)).catch(e => { gio.traLai(); throw e; });
  return { goc: `http://127.0.0.1:${server.address().port}/`, DB: K.DB, doiNgay: gio.dat,
    dong: () => new Promise(r => { gio.traLai(); server.closeAllConnections(); server.close(() => r()); }) };
}

module.exports = { moWebGia };

if (require.main === module) {
  const a = process.argv.slice(2), lay = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const mang = lay("--mang");
  if (mang && !["cham", "loi"].includes(mang)) { console.error("--mang chỉ nhận cham hoặc loi"); process.exit(1); }
  moWebGia({ cong: +(lay("--cong") || 0), mang, ngay: lay("--ngay"), kho: +(lay("--kho") || 26) }).then(W => {
    console.log("Web giả: " + W.goc);
    console.log(`Em: ${W.goc}hoc-sinh.html?vai=em`);
    console.log(`Thầy: ${W.goc}admin.html?vai=thay`);
    console.log(`Đăng nhập: ${W.goc}dang-nhap.html`);
  }).catch(e => { console.error("Không mở được web giả: " + e.message); process.exit(1); });
}
