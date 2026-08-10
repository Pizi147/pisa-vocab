// ============================================================
// KIỂM THỬ GIAO DIỆN ĐIỆN THOẠI — dựng bố cục THẬT bằng Chromium
// ============================================================
// Bộ kiểm thử chính (kiem-thu.js) chạy bằng jsdom, mà jsdom KHÔNG dựng bố cục:
// nó không biết phần tử rộng bao nhiêu, có tràn ra ngoài màn hình không, chữ có
// đè lên nhau không. Vì thế mọi lỗi kiểu "trên điện thoại bị vỡ" đều lọt lưới.
//
// File này mở trang bằng trình duyệt thật ở đúng kích thước điện thoại rồi ĐO.
// Chạy riêng:  node kiem-thu/kiem-thu-mobile.js
//
// Cần: playwright-core + Chromium có sẵn trong máy. Không có thì báo rõ rồi
// thoát 0 — để nó không làm hỏng quy trình của người chưa cài.
const fs = require("fs"), path = require("path"), http = require("http");
const APP = path.join(__dirname, "..", "vocab-app");

let chromium;
try { ({ chromium } = require("playwright-core")); }
catch { console.log("⚠ Chưa cài playwright-core — bỏ qua kiểm thử giao diện điện thoại."); process.exit(0); }

// Các cỡ máy thật hay gặp nhất ở học sinh Việt Nam
const MAY = [
  { ten: "iPhone SE / Android nhỏ", rong: 375, cao: 667 },
  { ten: "iPhone 14",               rong: 390, cao: 844 },
  { ten: "Android phổ thông",       rong: 412, cao: 915 }
];
const TRANG = ["dang-nhap.html", "hoc-sinh.html", "admin.html"];

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
               ".png": "image/png", ".webmanifest": "application/json" };

// Supabase giả: mọi truy vấn trả mảng rỗng. Đủ để trang vẽ xong khung.
const GIA = `
window.APP_CONFIG = { SUPABASE_URL: "https://x.supabase.co", SUPABASE_ANON_KEY: "x" };
window.supabase = { createClient: () => {
  const q = {}; const self = () => q;
  ["select","eq","neq","in","is","not","gte","lte","gt","lt","or","filter","match",
   "contains","order","limit","range","insert","update","delete","upsert","single","maybeSingle"]
    .forEach(m => q[m] = self);
  q.then = r => Promise.resolve({ data: [], count: 0, error: null }).then(r);
  return { from: () => q };
} };
localStorage.setItem("vocab_admin", "1");
localStorage.setItem("vocab_student", JSON.stringify({
  id: "s1", display_name: "Nguyễn Thị Thuỳ Trang", class_id: "c1" }));
`;

const ketQua = [];
const ghi = (ten, ok, chiTiet) => ketQua.push({ ten, ok, chiTiet: chiTiet || "" });

(async () => {
  // máy chủ nội bộ: trang chỉ chạy qua http://, không chạy bằng file:// (mục 4.8)
  const server = http.createServer((req, res) => {
    const p = path.join(APP, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, ""));
    if (!p.startsWith(APP) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
      res.writeHead(404); return res.end("khong co");
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" });
    fs.createReadStream(p).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  const goc = "http://127.0.0.1:" + server.address().port + "/";

  // Tìm Chromium có sẵn trong máy. Số hiệu bản (chromium-1194) đổi theo thời
  // gian nên phải dò bằng glob, đừng ghi cứng đường dẫn.
  const timChrome = () => {
    const goc = "/opt/pw-browsers";
    if (!fs.existsSync(goc)) return null;
    for (const d of fs.readdirSync(goc)) {
      for (const duoi of ["chrome-linux/chrome", "chrome-linux/headless_shell"]) {
        const p = path.join(goc, d, duoi);
        if (fs.existsSync(p)) return p;
      }
    }
    return null;
  };
  let browser;
  const exe = timChrome();
  try {
    browser = await chromium.launch(exe ? { executablePath: exe } : {});
  } catch {
    try { browser = await chromium.launch(); }
    catch (e) {
      console.log("⚠ Không mở được Chromium — bỏ qua kiểm thử giao diện điện thoại.\n  " + e.message);
      server.close(); process.exit(0);
    }
  }

  for (const may of MAY) {
    for (const trang of TRANG) {
      const ctx = await browser.newContext({
        viewport: { width: may.rong, height: may.cao },
        deviceScaleFactor: 2, isMobile: true, hasTouch: true
      });
      await ctx.addInitScript(GIA);
      const page = await ctx.newPage();
      const loi = [];
      page.on("pageerror", e => loi.push(String(e.message).slice(0, 120)));
      await page.goto(goc + trang, { waitUntil: "load" });
      await page.waitForTimeout(700);

      const nhan = `${trang} @ ${may.rong}px (${may.ten})`;

      // ---- 1. Cả trang không được cuộn NGANG ----
      const tran = await page.evaluate(() => ({
        doc: document.documentElement.scrollWidth,
        khung: document.documentElement.clientWidth
      }));
      ghi(`${nhan} — không tràn ngang`, tran.doc <= tran.khung + 1,
          tran.doc > tran.khung + 1 ? `rộng ${tran.doc}px trong khung ${tran.khung}px` : "");

      // ---- 2. Không phần tử nào thò ra ngoài mép phải ----
      const thoRa = await page.evaluate(() => {
        const w = document.documentElement.clientWidth, ra = [];
        document.querySelectorAll("body *").forEach(el => {
          const s = getComputedStyle(el);
          if (s.display === "none" || s.visibility === "hidden" || s.position === "fixed") return;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;
          if (r.right > w + 1) {
            const mo = el.tagName.toLowerCase() + (el.id ? "#" + el.id : "")
              + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : "");
            ra.push(mo.slice(0, 60) + " → " + Math.round(r.right) + "px");
          }
        });
        return [...new Set(ra)].slice(0, 5);
      });
      ghi(`${nhan} — không phần tử nào thò khỏi mép phải`, thoRa.length === 0, thoRa.join(" · "));

      // ---- 3. Thanh trên cùng: các nút phải bấm được (không chồng nhau) ----
      const deBam = await page.evaluate(() => {
        const bar = document.querySelector(".topbar");
        if (!bar) return { ok: true, xau: [] };
        const w = document.documentElement.clientWidth, xau = [];
        bar.querySelectorAll("button, nav a").forEach(el => {
          const s = getComputedStyle(el);
          if (s.display === "none" || s.visibility === "hidden") return;
          const r = el.getBoundingClientRect();
          if (r.width < 1) return;
          if (r.right > w + 1 || r.left < -1)
            xau.push((el.textContent || "").trim().slice(0, 18) + " (nằm ngoài màn hình)");
          else if (r.height < 24)
            xau.push((el.textContent || "").trim().slice(0, 18) + ` (cao ${Math.round(r.height)}px, quá nhỏ để chạm)`);
        });
        return { ok: xau.length === 0, xau: [...new Set(xau)].slice(0, 4) };
      });
      ghi(`${nhan} — mọi nút trên thanh đều bấm tới được`, deBam.ok, deBam.xau.join(" · "));

      // ---- 4. Không có lỗi JS khi nạp ----
      ghi(`${nhan} — không lỗi JS`, loi.length === 0, loi.slice(0, 2).join(" | "));

      await ctx.close();
    }
  }
  await browser.close();
  server.close();

  const pad = (s, n) => String(s) + " ".repeat(Math.max(0, n - String(s).length));
  console.log("\n" + "=".repeat(86));
  ketQua.forEach(r => console.log(` ${r.ok ? "✓" : "✗"} ${pad(r.ten, 62)} ${r.ok ? "OK" : "LỖI  → " + r.chiTiet}`));
  console.log("-".repeat(86));
  const hong = ketQua.filter(r => !r.ok).length;
  console.log(` Tổng: ${ketQua.length} mục · ${ketQua.length - hong} đạt · ${hong} lỗi`);
  process.exit(hong ? 1 : 0);
})();
