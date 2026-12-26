// Khung mockup đợt 4 (trang em). Mở tệp nb*.html: thấy mọi cảnh, TRƯỚC | SAU cạnh nhau, sáng rồi tối.
// Mỗi điện thoại là một iframe của chính tệp đó (?canh=…&ban=truoc|sau&nen=sang|toi) để @media và dvh của CSS thật chạy đúng cỡ máy.
// ?xem=<cảnh>&nen=sang|toi: chỉ một cặp (chup-e.js dùng, vì iframe nằm ngoài khung nhìn thì trình duyệt không vẽ).
// Biểu tượng chép từ ICON trong vocab-app/js/common.js (nạp thẳng common.js thì nó đòi kết nối kho).
const ICON = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-6.8 0-3.2-2-5.6-3.6-7.4-.4 1.8-1.4 3-2.9 3.6C12.9 7.6 11.3 4.6 9 2c.2 3.2-1.4 5.2-2.9 7C4.9 10.5 5 12.6 5 15.2 5 19.3 8 22 12 22Z"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  next: '<path d="m9 18 6-6-6-6"/>',
  xuong: '<path d="m6 9 6 6 6-6"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  keyboard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M18 13h.01M8 15.5h8"/>',
  shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<path d="M10.3 3.9 2.4 17.5a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  calendar: '<rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M8 2.5v4M16 2.5v4M3 10h18"/>',
  sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 3v4M17 5h4M5 17v4M3 19h4"/>',
  book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  cards: '<rect x="2.5" y="6" width="13" height="16" rx="2"/><path d="M7 2h12.5a2 2 0 0 1 2 2v14"/>',
  pencil: '<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>'
};
const icon = ten => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${ICON[ten]}</svg>`;

const dauWeb = () => `<div class="topbar"><span class="brand">${icon("book")} PISA <span class="brand-accent">Vocab</span></span>
  <nav><a href="#" class="active">${icon("home")}<span>Trang chủ</span></a><a href="#">${icon("flame")}<span>Ôn tập</span></a><a href="#">${icon("chart")}<span>Tiến độ</span></a></nav>
  <span class="spacer"></span><details id="tai-khoan" class="tai-khoan"><summary aria-label="Tài khoản">${icon("user")}</summary></details></div>`;
// Màn làm bài / kết quả: hàng đầu ✕ · thanh · "Câu i/N"
const manBai = ({ nhan, dem, pt, than }) => `<main class="container"><div id="view-session">
  <div class="bai-dau"><button class="btn-ghost nut-thoat" aria-label="Thoát bài">${icon("x")}</button>
    <div class="progress-line"><div id="session-bar" style="width:${pt}%"></div></div><span class="bai-dem">${dem}</span></div>
  <p class="bai-nhan">${nhan}</p><div id="session-area">${than}</div></div></main>`;

// CANH = [{ id, ten, ghi, w, h, trong(sau) → html, sauKhiVe?(sau) }], lamBai: ẩn thanh trên/dưới như trong bài
function chay({ tieuDe, loi, lamBai, CANH, them = "" }) {
  const q = new URLSearchParams(location.search), c = CANH.find(x => x.id === q.get("canh"));
  if (c) {
    const sau = q.get("ban") === "sau";
    document.documentElement.classList.toggle("light", q.get("nen") !== "toi");
    document.documentElement.classList.toggle("sau", sau);      // CSS đề xuất nằm dưới html.sau trong tệp nb*
    document.body.className = "trang-hs" + (lamBai ? " dang-lam-bai" : "");
    document.body.innerHTML = (lamBai ? "" : dauWeb()) + c.trong(sau);
    (document.fonts?.ready || Promise.resolve()).then(() => { c.sauKhiVe?.(sau); document.body.dataset.xong = "1"; });
    return;
  }
  document.body.className = "trung-bay";
  const khung = (x, ban, nen) => `<figure><figcaption>${ban === "sau" ? "SAU" : "TRƯỚC (đang có)"}</figcaption>
    <iframe title="${x.ten} — ${ban}" width="${x.w}" height="${x.h}" src="?canh=${x.id}&ban=${ban}&nen=${nen}"></iframe></figure>`;
  window.DS_CANH = CANH.map(x => x.id);
  document.body.innerHTML = `<h1>${tieuDe}</h1><p>${loi}</p>${them}` + ["sang", "toi"].filter(n => !q.get("xem") || n === q.get("nen")).map(nen => CANH.filter(x => !q.get("xem") || x.id === q.get("xem")).map(x =>
    `<section class="canh ${nen}" data-canh="${x.id}" data-nen="${nen}"><h2>${x.ten}</h2><p>${x.ghi}</p>
     <div class="cap">${khung(x, "truoc", nen)}${khung(x, "sau", nen)}</div></section>`).join("")).join("<div></div>");
}
