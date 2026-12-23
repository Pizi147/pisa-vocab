// ĐÓNG GÓI web để đưa lên Netlify (B15, 23/12/2026): vocab-app/ → web-dua-len-netlify/, bỏ chú thích + khoảng trắng.
// Gần nửa dung lượng trang là chú thích cho người viết code; máy em trên 3G phải tải hết mới thấy bài.
// CHỈ bỏ chú thích và khoảng trắng — không đổi tên biến, không viết lại lệnh — nên bản gói chạy y như mã gốc.
// Chạy: npm run dong-goi   sau MỌI lần sửa vocab-app/ (kiem-thu-3.js canh bản gói khớp mã gốc, quên là đỏ).
// KHÔNG đụng web-dua-len-netlify/js/config.js: khoá của thầy, chép một lần, git bỏ qua.
const fs = require("fs"), path = require("path");
const csstree = require(path.join(__dirname, "node_modules", "css-tree"));
const { minify_sync } = require(path.join(__dirname, "node_modules", "terser"));
const GOC = path.join(__dirname, "..", "vocab-app"), RA = path.join(__dirname, "..", "web-dua-len-netlify");
const KHOA = path.join("js", "config.js");

const gonJs = (ma, ten) => {
  try { return minify_sync(ma, { compress: false, mangle: false, format: { comments: false } }).code; }
  catch (e) { throw new Error(`${ten} dòng ${e.line}: ${e.message}`); }
};
const gonHtml = (ma, ten) => ma.split(/(<script\b[^>]*>[\s\S]*?<\/script>)/).map((p, i) => i % 2
  ? p.replace(/^(<script\b[^>]*>)([\s\S]*)(<\/script>)$/, (_, mo, js, dong) => mo + (js.trim() ? gonJs(js, ten) : "") + dong)
  : p.replace(/<!--[\s\S]*?-->/g, "").replace(/\s*\n\s*/g, "\n")).join("");

const lietKe = (goc, con = "") => fs.readdirSync(path.join(goc, con), { withFileTypes: true })
  .flatMap(d => d.isDirectory() ? lietKe(goc, path.join(con, d.name)) : [path.join(con, d.name)])
  .filter(f => f !== KHOA).sort();

// Trả { tệp: nội dung (Buffer) } của bản gói, chưa ghi gì ra đĩa.
function sinhBanGoi() {
  return Object.fromEntries(lietKe(GOC).map(f => {
    const tho = fs.readFileSync(path.join(GOC, f)), chu = () => tho.toString("utf8");
    const ra = f.endsWith(".html") ? gonHtml(chu(), f)
      : /^(supabase|config\.mau)\.js$/.test(path.basename(f)) ? tho   // thư viện ngoài vốn đã gọn (giữ bản quyền) · tệp mẫu có lời dặn cho thầy
      : f.endsWith(".js") ? gonJs(chu(), f)
      : f.endsWith(".css") ? csstree.generate(csstree.parse(chu())) : tho;
    return [f, Buffer.from(ra)];
  }));
}
// Danh sách tệp lệch giữa bản gói trên đĩa và mã gốc ([] = khớp).
function lechBanGoi() {
  const dung = sinhBanGoi(), co = fs.existsSync(RA) ? lietKe(RA) : [];
  return [...Object.keys(dung).filter(f => !co.includes(f) || !fs.readFileSync(path.join(RA, f)).equals(dung[f])),
          ...co.filter(f => !dung[f]).map(f => f + " (thừa)")];
}

module.exports = { sinhBanGoi, lechBanGoi, RA };
if (require.main === module) {
  const goi = sinhBanGoi(), nen = b => require("zlib").gzipSync(b).length, KB = n => Math.round(n / 1024) + " KB";
  if (fs.existsSync(RA)) lietKe(RA).filter(f => !goi[f]).forEach(f => fs.unlinkSync(path.join(RA, f)));
  for (const [f, b] of Object.entries(goi)) {
    fs.mkdirSync(path.dirname(path.join(RA, f)), { recursive: true });
    fs.writeFileSync(path.join(RA, f), b);
    const g = fs.readFileSync(path.join(GOC, f));
    if (g.length - b.length > 2048) console.log(`${f}: ${KB(g.length)} → ${KB(b.length)} · đã nén ${KB(nen(g))} → ${KB(nen(b))}`);
  }
  console.log("Xong: " + path.relative(process.cwd(), RA));
}
