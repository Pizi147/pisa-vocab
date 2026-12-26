// Khung chung cho hai mockup trang thầy NB4, NB5 (đợt 4). Không thuộc web, không đưa lên Netlify.
// Mở tệp HTML không có ?ban → trang so sánh TRƯỚC | SAU (hai khung nhúng chính tệp đó, đúng bề ngang màn thật).
//   ?canh=<cảnh>  ?may=1366|390  ?che=sang|toi  ·  ?ban=truoc|sau = chỉ một bản, toàn trang
const TS = new URLSearchParams(location.search);
const CHE = TS.get("che") === "toi" ? "toi" : "sang", MAY = TS.get("may") === "390" ? 390 : 1366, BAN = TS.get("ban");
document.documentElement.classList.toggle("light", CHE === "sang");
try { localStorage.setItem("vocab_theme", CHE === "sang" ? "light" : "dark"); } catch {}   // common.js đọc lại chế độ từ đây
// common.js / engine3.js của web đòi kho; mockup không đọc gì nên đưa kho rỗng
window.APP_CONFIG = { SUPABASE_URL: "http://mockup.invalid", SUPABASE_ANON_KEY: "x" };
window.supabase = { createClient: () => ({ from: () => ({}), rpc: async () => ({}) }) };

const thanhTren = tab => `<div class="topbar">
  <span class="brand">${icon("book")} PISA <span class="brand-accent">Vocab</span> <span class="brand-sub">Quản trị</span></span>
  <nav>${[["overview", "chart", "Tổng quan", "Tổng quan"], ["classes", "users", "Lớp &amp; Học sinh", "Lớp &amp; HS"], ["sets", "book", "Nội dung", "Bộ từ"], ["progress", "chart", "Tiến độ", "Tiến độ"]]
    .map(([k, ic, dai, ngan]) => `<a href="#" class="${k === tab ? "active" : ""}"><span class="nav-ico">${icon(ic)}</span><span class="nav-dai">${dai}</span><span class="nav-ngan">${ngan}</span></a>`).join("")}</nav>
  <span class="spacer"></span>
  <div class="tb-phai">
    <button class="o-mo-banglenh" aria-label="Tìm hoặc gõ lệnh">${icon("search")}<span class="bl-chu">Tìm hoặc gõ lệnh</span> <kbd class="phim-tat">Ctrl K</kbd></button>
    <div class="bell-wrap"><button class="bell-btn has-new" aria-label="6 việc cần xử lý">${icon("bell")}<span class="bell-count">6</span></button></div>
    <details class="tai-khoan"><summary aria-label="Tài khoản">${icon("user")}</summary></details>
  </div></div>`;

// ve(ban, canh): trả HTML của một bản; sauKhiVe(ban, canh): đặt con trỏ, mở menu…
function chayMockup({ ten, tab, canh, ghiChu, ve, sauKhiVe }) {
  const c = canh[TS.get("canh")] ? TS.get("canh") : Object.keys(canh)[0];
  document.title = `${ten}: ${canh[c]}`;
  document.body.className = "trang-thay";
  if (BAN) {
    document.body.innerHTML = thanhTren(tab) + `<main class="container">${ve(BAN, c)}</main>`;
    document.addEventListener("click", e => { if (e.target.closest("a[href]")) e.preventDefault(); });
    if (sauKhiVe) sauKhiVe(BAN, c);
    const bao = () => parent.postMessage({ mockup: BAN, cao: document.querySelector("main").getBoundingClientRect().bottom + 16 }, "*");
    document.fonts.ready.then(() => { bao(); setTimeout(bao, 300); });
    return;
  }
  const url = them => { const u = new URLSearchParams({ canh: c, may: MAY, che: CHE, ...them }); return "?" + u; };
  const chon = (ds, k, dang) => ds.map(([v, t]) => `<a href="${url({ [k]: v })}" ${v == dang ? 'aria-current="true"' : ""}>${t}</a>`).join("");
  document.body.classList.add("so-sanh", "may-" + MAY);
  document.body.innerHTML = `<header class="ss-dau"><h1>${ten}</h1><p>${canh[c]}</p>
      <nav>${chon(Object.entries(canh), "canh", c)}</nav>
      <nav>${chon([[1366, "Máy tính 1366"], [390, "Điện thoại 390"]], "may", MAY)}${chon([["sang", "Sáng"], ["toi", "Tối"]], "che", CHE)}</nav></header>
    <div class="ss-cap">${[["truoc", "Trước"], ["sau", "Sau"]].map(([b, t]) => `<section><h2>${t}</h2><p>${ghiChu[c][b]}</p>
      <iframe id="kh-${b}" title="${t}" src="${url({ ban: b })}" width="${MAY}" height="900"></iframe></section>`).join("")}</div>`;
  addEventListener("message", e => {
    const k = document.getElementById("kh-" + e.data?.mockup);
    if (!k) return;
    // lớp 40 em: chỉ cho xem đúng một màn, phần dưới cuộn trong khung
    k.height = Math.min(Math.ceil(e.data.cao), MAY === 390 ? 1500 : 1150); k.dataset.xong = "1";
  });
}
