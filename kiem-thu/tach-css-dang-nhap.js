// Sinh vocab-app/css/dang-nhap.css từ style.css (đề xuất 11, 10/12/2026).
// Trang đăng nhập chỉ cần vài phần trăm của style.css (246 KB, chặn vẽ). Giữ một luật khi MỌI
// class/id ở vế chính của một bộ chọn đều có mặt trong chữ của 2 trang đăng nhập + common.js
// (common.js tự chèn class lúc chạy). Còn lại bỏ. Biến màu, phông, @keyframes giữ hết.
// Chạy: node kiem-thu/tach-css-dang-nhap.js   (kiem-thu.js canh tệp ra luôn khớp style.css)
const fs = require("fs"), path = require("path");
const csstree = require(path.join(__dirname, "node_modules", "css-tree"));
const APP = path.join(__dirname, "..", "vocab-app");
const NGUON = ["dang-nhap.html", "admin-login.html", "js/common.js"];
const DAU = "/* TỰ SINH từ style.css bởi kiem-thu/tach-css-dang-nhap.js — ĐỪNG SỬA TAY. Sửa style.css rồi chạy lại lệnh đó. */\n";

function sinhCssDangNhap() {
  const chu = new Set(NGUON.map(f => fs.readFileSync(path.join(APP, f), "utf8")).join(" ").split(/[^A-Za-z0-9_-]+/));
  // class/id ở vế chính (không tính bên trong :not()/:is()/:has()...): thiếu một cái là bộ chọn không khớp được gì
  const canCo = sel => { const ra = [];
    sel.children.forEach(n => { if (n.type === "ClassSelector" || n.type === "IdSelector") ra.push(n.name); });
    return ra; };
  const loc = list => list.filter(node => {
    if (node.type === "Atrule" && node.block) {
      if (node.name === "keyframes" || node.name === "font-face") return true;
      node.block.children = loc(node.block.children);
      return !node.block.children.isEmpty;
    }
    if (node.type !== "Rule" || node.prelude.type !== "SelectorList") return true;
    node.prelude.children = node.prelude.children.filter(s => canCo(s).every(t => chu.has(t)));
    return !node.prelude.children.isEmpty;
  });
  const ast = csstree.parse(fs.readFileSync(path.join(APP, "css", "style.css"), "utf8"));
  ast.children = loc(ast.children);
  return DAU + csstree.generate(ast) + "\n";
}

module.exports = { sinhCssDangNhap };
if (require.main === module) {
  const ra = sinhCssDangNhap();
  fs.writeFileSync(path.join(APP, "css", "dang-nhap.css"), ra);
  console.log("dang-nhap.css: " + ra.length + " byte");
}
