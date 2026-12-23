// Chạy tay các kịch bản nhiều ngày (khung: kich-ban-ngay.js), in bảng từng ngày + chỗ lệch.
//   node kiem-thu/kich-ban-chay-tay.js            mọi kịch bản
//   node kiem-thu/kich-ban-chay-tay.js nghi2 dem   chỉ các kịch bản tên bắt đầu như thế
const fs = require("fs"), path = require("path");
const goc = fs.readFileSync(path.join(__dirname, "kiem-thu.js"), "utf8");
const M = new Function("require", "__dirname", goc.slice(0, goc.indexOf("// ---------- hết phần dùng chung"))
  + "\nclearTimeout(HARD); return { DB, loadPage, dat(k, v) { eval(k + ' = v'); } };")(require, __dirname);
const { taoKhung } = require("./kich-ban-ngay");
const KB = require("./kich-ban-ds");
const chay = taoKhung({ DB: M.DB, loadPage: M.loadPage,
  batKhoMoi() { ["RPC_BAT", "V21_BAT", "V22_BAT", "V23_BAT"].forEach(x => M.dat(x, true)); M.dat("RPC_VER", 26); return () => {}; } });
(async () => {
  const chon = process.argv.slice(2);
  for (const [ten, kb] of Object.entries(KB)) {
    if (chon.length && !chon.some(c => ten.startsWith(c))) continue;
    const t0 = process.hrtime.bigint(), { bang, loi } = await chay({ ngayDau: "2027-01-04", soNgay: 21, ...kb });
    console.log(`\n=== ${ten} — ${kb.ta || ""} (${Number((process.hrtime.bigint() - t0) / 10n ** 8n) / 10} giây)`);
    console.table(bang.map(b => b.vang ? { ngày: b.ngay.slice(5), "": "VẮNG" } : { ngày: b.ngay.slice(5),
      "qh2/qh1/nay": `${b.dau.od2}/${b.dau.od1}/${b.dau.today}`, chờ: b.dau.cho, "đang học": b.cuoi.dangHoc, "từ mới": b.cuoi.tuMoi,
      "chuỗi đầu→cuối": `${b.dau.chuoi}${b.dau.choGiu ? "(🧊" + b.dau.choGiu + ")" : ""}→${b.cuoi.chuoi}`, "chuỗi có hôm nay": b.cuoi.ngayChuoi.includes(b.ngay),
      "khối cuối ngày": b.cuoi.khoi.slice(0, 110) }));
    if (process.env.THE) bang.forEach(b => b.dau && console.log(b.ngay.slice(5), JSON.stringify(b.cuoi.theBo), b.cuoi.nut));
    console.log(loi.length ? "LỆCH:\n  " + [...new Set(loi)].slice(0, 40).join("\n  ") : "✓ mọi màn khớp");
  }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
