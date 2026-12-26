// Chụp mockup NB2 · NB3 · NB6 ra PNG (ảnh KHÔNG commit) và đo những điều Review Focus hỏi.
//   node thiet-ke/2026-12-26-dot-4/chup-e.js <thư mục ngoài repo> [nb2|nb3|nb6]
// Cần: npm --prefix kiem-thu ci. Ra: <nb>-<cảnh>-<sang|toi>.png, mỗi ảnh là cặp TRƯỚC | SAU.
const fs = require("fs"), path = require("path"), { pathToFileURL } = require("url");
const KT = path.join(__dirname, "../../kiem-thu");
const { chromium } = require(path.join(KT, "node_modules/playwright-core"));
const OUT = process.argv[2] && path.resolve(process.argv[2]), CHI = process.argv[3] || "nb";
if (!OUT || !path.relative(path.join(__dirname, "../.."), OUT).startsWith("..")) { console.error("Cần thư mục ra nằm NGOÀI repo."); process.exit(1); }
const EXE = process.env.CHROME_PATH || "/opt/pw-browsers/chromium";

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(fs.existsSync(EXE) ? { executablePath: EXE } : {});
  require(path.join(KT, "phong/phong.js"))(b);
  let loi = 0, anh = 0;
  await Promise.all(fs.readdirSync(__dirname).filter(f => /^nb[236]-.*\.html$/.test(f) && f.startsWith(CHI)).map(async f => {
    const nb = f.slice(0, 3);
    const url = pathToFileURL(path.join(__dirname, f)).href;
    const p = await (await b.newContext({ viewport: { width: 1000, height: 1400 }, deviceScaleFactor: 2 })).newPage();
    p.on("pageerror", e => { loi++; console.log("  ✗", f, e.message); });
    await p.goto(url);
    const ds = await p.evaluate(() => window.DS_CANH);
    for (const canh of ds) for (const nen of ["sang", "toi"]) {
    await p.goto(`${url}?xem=${canh}&nen=${nen}`);
    for (const fr of p.frames().slice(1)) {
      await fr.waitForSelector("body[data-xong]", { state: "attached" });
      const q = new URL(fr.url()).searchParams;
      const d = await fr.evaluate(() => {
        const o = s => document.querySelector(s)?.getBoundingClientRect(), c = [...document.querySelectorAll(".choice")].map(e => e.getBoundingClientRect()), z = o("#answer-zone");
        return { font: document.fonts.check('16px Lexend') && getComputedStyle(document.body).fontFamily.includes("Lexend"), cao: innerHeight, cuon: Math.round(scrollY), tran: document.documentElement.scrollWidth - innerWidth,
          paTren: c.length ? Math.round(c[0].top) : null, paDuoi: c.length ? Math.round(c[3].bottom) : null, vung: z ? Math.round(z.top) : null, vungDay: z ? Math.round(z.bottom) : null,
          h1: o(".set-title") ? Math.round(o(".set-title").height) : null, hangNut: o(".hai-nut-lon") ? Math.round(o(".hai-nut-lon").top) : null,
          nho: [...document.querySelectorAll("button, summary")].filter(e => { const r = e.getBoundingClientRect(); return r.height && (r.height < 44 || r.width < 44); }).map(e => e.className + " " + Math.round(e.getBoundingClientRect().width) + "×" + Math.round(e.getBoundingClientRect().height)) };
      });
      const ten = `${nb} ${q.get("canh")} ${q.get("ban")} ${q.get("nen")}`, sau = q.get("ban") === "sau";
      const sai = [d.tran > 0 && `tràn ngang ${d.tran}px`, !d.font && "thiếu phông Lexend", sau && d.nho.length && `vùng chạm nhỏ: ${d.nho}`,
        sau && d.paDuoi != null && d.paDuoi > d.vung + 1 && "đáp án bị vùng dưới che",
        sau && d.vungDay > d.cao + 1 && `vùng dưới tụt khỏi màn ${d.vungDay - d.cao}px`].filter(Boolean);
      if (sai.length) { loi++; console.log("  ✗", ten, sai.join(" · ")); }
      if (q.get("nen") === "sang" && nb !== "nb3") console.log("   ", ten, nb === "nb2" ? `đáp án ${d.paTren}–${d.paDuoi} / màn ${d.cao}, cuộn ${d.cuon}` : `tên bộ cao ${d.h1}, hàng nút ở ${d.hangNut}`);
    }
    await p.waitForTimeout(250);      // chờ hai điện thoại vẽ xong
    await p.locator("section.canh").screenshot({ path: path.join(OUT, `${nb}-${canh}-${nen}.png`) }); anh++;
    }
  }));
  await b.close();
  console.log(`${anh} ảnh → ${OUT} · ${loi} lỗi`);
  process.exit(loi ? 1 : 0);
})();
