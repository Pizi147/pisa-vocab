// Chụp mockup NB4, NB5 ra PNG (không commit ảnh).
//   npm --prefix kiem-thu ci     (một lần)
//   node thiet-ke/2026-12-26-dot-4/nb4-nb5-chup.js <thư mục ngoài repo> [chữ lọc, vd nb4 | nb5-lop-40 | -toi]
const path = require("path"), fs = require("fs"), { pathToFileURL } = require("url");
const KT = path.join(__dirname, "..", "..", "kiem-thu");
const { chromium } = require(path.join(KT, "node_modules", "playwright-core"));
const OUT = process.argv[2], LOC = process.argv[3] || "";
if (!OUT) { console.error("Thiếu thư mục ra"); process.exit(1); }
const MAN = [["nb4", "nb4-trang-mot-em.html", ["gap", "mo"], [1366]], ["nb5", "nb5-lop-hoc-sinh.html", ["lop-40", "kho", "menu", "rong"], [1366, 390]]];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium" });
  require(path.join(KT, "phong", "phong.js"))(b);   // phông Lexend từ kiem-thu/phong, không gọi mạng
  const viec = MAN.flatMap(([ma, tep, canh, may]) => canh.flatMap(c => may.flatMap(m => ["sang", "toi"].map(che => ({ ma, tep, c, m, che, ten: `${ma}-${c}-${m}-${che}` })))))
    .filter(v => v.ten.includes(LOC));
  let loi = 0;
  const lam = async () => { for (let v; (v = viec.shift());) {
    const ctx = await b.newContext({ viewport: { width: v.m === 390 ? 880 : 1416, height: 1000 }, deviceScaleFactor: 2 }), p = await ctx.newPage();
    const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => m.type() === "warning" && errs.push(m.text()));
    await p.goto(pathToFileURL(path.join(__dirname, v.tep)) + `?canh=${v.c}&may=${v.m}&che=${v.che}`);
    await p.waitForFunction(() => document.querySelectorAll("iframe[data-xong]").length === 2);
    await p.addStyleTag({ content: ".ss-dau nav { display: none !important; }" });
    // khung nằm ngoài màn thì trình duyệt không vẽ → kéo màn cao bằng cả trang rồi mới chụp
    await p.setViewportSize({ width: p.viewportSize().width, height: await p.evaluate(() => document.documentElement.scrollHeight) });
    await p.waitForTimeout(500);
    for (const f of p.frames().slice(1)) {
      const r = await f.evaluate(() => ({ ngang: document.documentElement.scrollWidth - innerWidth, phong: document.fonts.check("16px Lexend"), che: document.documentElement.classList.contains("light") ? "sang" : "toi",
        // chỗ bấm tên em ≥ 44px và không chứa nút / ô nào khác
        ten: [...document.querySelectorAll(".sau .ten-em")].filter(a => a.getBoundingClientRect().height < 44 || a.querySelector("button,input,select")).length,
        nhan: Math.max(0, ...[...document.querySelectorAll(".sau .set-sum")].map(s => s.querySelectorAll(".badge").length)) }));
      if (r.ngang > 0 || !r.phong || r.ten || r.nhan > 2 || r.che !== v.che) errs.push(JSON.stringify(r));
    }
    await p.screenshot({ path: path.join(OUT, v.ten + ".png"), fullPage: true });
    if (errs.length) { loi++; console.log("✗", v.ten, errs.slice(0, 3).join(" | ")); }
    await ctx.close();
  } };
  const n = viec.length;
  await Promise.all([lam(), lam(), lam(), lam()]);
  await b.close();
  console.log(`Đã chụp ${n} ảnh vào ${OUT}` + (loi ? `, ${loi} ảnh có lỗi` : ""));
  process.exit(loi ? 1 : 0);
})();
