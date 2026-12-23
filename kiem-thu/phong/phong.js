// Phông Lexend THẬT cho mọi phép thử trình duyệt. Máy của session bị chặn mạng ra Google Fonts nên trước 23/12/2026
// phép thử đo bằng phông hệ thống (hẹp hơn), còn GitHub và máy em đo bằng Lexend → GitHub đỏ mà ở đây xanh.
// Trả phông từ thư mục này: máy nào cũng đo đúng thứ em nhìn thấy, không cần mạng.
const fs = require("fs"), path = require("path");
module.exports = browser => {
  const moi = browser.newContext.bind(browser);
  browser.newContext = async tuy => {
    const ctx = await moi(tuy);
    await ctx.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, r => {
      const u = new URL(r.request().url()), css = u.pathname === "/css2";
      const f = path.join(__dirname, css ? "lexend.css" : path.basename(u.pathname));
      if (!fs.existsSync(f)) return r.abort();
      return r.fulfill({ contentType: css ? "text/css" : "font/woff2", body: fs.readFileSync(f), headers: { "access-control-allow-origin": "*" } });
    });
    return ctx;
  };
  return browser;
};
