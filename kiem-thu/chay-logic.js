// ============================================================
// CHẠY BỘ PHÉP THỬ LOGIC — ba phần song song (E7, 21/12/2026)
// ============================================================
// Bộ logic từng là MỘT tệp 22 nghìn dòng chạy ~2 phút 20 giây, mà CPU chỉ bận ~30
// giây: phần lớn là CHỜ (wait, đồng hồ giả, độ trễ giả). Chia ba tệp, chạy ba tiến
// trình cùng lúc thì thời gian chờ chồng lên nhau.
//   kiem-thu.js    phần dùng chung (kho giả, sbMock, loadPage, check…) + phần 1
//   kiem-thu-2.js  phần 2 — chạy NỐI TIẾP phần dùng chung trong CÙNG phạm vi
//   kiem-thu-3.js  phần 3 — như trên
// Cùng phạm vi để phép thử vẫn gán thẳng `RPC_BAT = true`, `QCOUNT = 0`… như cũ.
//
// node kiem-thu/chay-logic.js        → ba phần song song, in bảng từng phần + tổng
// node kiem-thu/kiem-thu-2.js        → chỉ phần 2 (tệp tự gọi chayPhan bên dưới)
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const MOC = "// ---------- hết phần dùng chung";
const PHAN = ["kiem-thu.js", "kiem-thu-2.js", "kiem-thu-3.js"];

// Chạy một tệp phần 2/3: dán phần dùng chung đầu kiem-thu.js lên trước rồi chạy chung một hàm.
function chayPhan(tep) {
  const goc = fs.readFileSync(path.join(__dirname, "kiem-thu.js"), "utf8");
  const cat = goc.indexOf(MOC);
  if (cat < 0) throw new Error("không tìm thấy mốc '" + MOC + "' trong kiem-thu.js");
  const dau = goc.slice(0, cat);
  const than = fs.readFileSync(tep, "utf8");
  // lineOffset âm: số dòng trong báo lỗi khớp đúng dòng của tệp phần (lỗi ở phần dùng chung ra số âm).
  const fn = vm.runInThisContext(`(function (require, __dirname, __filename) {${dau}\n${than}\n})`,
    { filename: tep, lineOffset: -(dau.split("\n").length - 1) });
  fn(require, __dirname, tep);
}

function chaySongSong() {
  const { spawn } = require("child_process");
  const bd = Date.now();
  const tam = fs.mkdtempSync(path.join(require("os").tmpdir(), "kiem-thu-"));
  const chay = PHAN.map(t => new Promise(xong => {
    // Ghi ra TỆP, không qua ống dẫn: process.exit() cắt cụt phần chưa đẩy hết qua ống
    // (đã gặp: bảng 920 dòng của phần 1 mất đuôi, mất luôn dòng Tổng).
    const tep = path.join(tam, t + ".txt"), fd = fs.openSync(tep, "w");
    const p = spawn(process.execPath, [path.join(__dirname, t)], { env: process.env, stdio: ["ignore", fd, fd] });
    p.on("close", ma => { fs.closeSync(fd); xong({ t, ma, ra: fs.readFileSync(tep, "utf8"), giay: (Date.now() - bd) / 1000 }); });
  }));
  Promise.all(chay).then(kq => {
    fs.rmSync(tam, { recursive: true, force: true });
    let tong = 0, dat = 0, loi = 0, hong = false;
    kq.forEach(k => process.stdout.write(k.ra));
    console.log("\n" + "=".repeat(78) + "\n BỘ LOGIC — TỔNG BA PHẦN (chạy song song)\n" + "=".repeat(78));
    kq.forEach(k => {
      const m = k.ra.match(/Tổng: (\d+) mục · (\d+) đạt · (\d+) lỗi(.*)/);
      // Thiếu dòng Tổng = tiến trình chết giữa chừng; có dòng mà mã thoát ≠ 0 cũng là hỏng.
      if (!m || k.ma !== 0) hong = true;
      if (m) { tong += +m[1]; dat += +m[2]; loi += +m[3]; }
      console.log(` ${k.ma === 0 ? "✓" : "✗"} ${k.t.padEnd(14)} ${m ? `${m[1]} mục · ${m[2]} đạt · ${m[3]} lỗi${m[4]}` : "KHÔNG CÓ DÒNG TỔNG — chết giữa chừng"}`
        + `  (${k.giay.toFixed(1)} giây, mã ${k.ma})`);
    });
    console.log("-".repeat(78));
    console.log(` Tổng: ${tong} mục · ${dat} đạt · ${loi} lỗi · ${((Date.now() - bd) / 1000).toFixed(1)} giây`);
    process.exit(hong || loi ? 1 : 0);
  });
}

module.exports = { chayPhan };
if (require.main === module) chaySongSong();
