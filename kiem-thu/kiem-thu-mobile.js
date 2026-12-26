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
// Cần: playwright-core + Chromium có sẵn trong máy.
//
// ⚠️ HAI CHẾ ĐỘ — ĐỌC KỸ TRƯỚC KHI TIN CON SỐ "ĐẠT".
//
//   Mặc định (chạy ở máy PG): thiếu Chromium thì báo rõ rồi thoát 0, để người
//   chưa cài vẫn làm việc được.
//
//   REQUIRE_BROWSER=1 (kiểm tra nghiêm túc / chạy tự động): thiếu Chromium là
//   THẤT BẠI, thoát 1.
//
// Vì sao phải có chế độ nghiêm: bản cũ LUÔN thoát 0 khi thiếu trình duyệt, nên
// máy nào không cài Chromium sẽ báo "xanh" mà KHÔNG đo một mục nào. Nhìn vào
// tưởng giao diện đã được kiểm tra, thật ra chưa đo gì cả — đó là kiểu báo cáo
// nguy hiểm nhất, vì nó làm người đọc yên tâm sai.
//
// Chạy nghiêm:  REQUIRE_BROWSER=1 node kiem-thu/kiem-thu-mobile.js
const fs = require("fs"), path = require("path"), http = require("http");
// APP_GOI=1: đo trên BẢN GÓI (web-dua-len-netlify/) — đúng thứ thầy đưa lên mạng, không phải mã gốc.
const APP = process.env.APP_GOI === "1" ? require("./dong-goi.js").RA : path.join(__dirname, "..", "vocab-app");
const NGHIEM = process.env.REQUIRE_BROWSER === "1";

function boQua(lyDo) {
  if (NGHIEM) {
    console.error(`✗ KHÔNG CHẠY ĐƯỢC kiểm thử giao diện: ${lyDo}`);
    console.error("  Đang ở chế độ nghiêm (REQUIRE_BROWSER=1) nên đây là THẤT BẠI.");
    console.error("  Số mục đã đo: 0 — KHÔNG được coi là đạt.");
    process.exit(1);
  }
  console.log(`⚠ ${lyDo} — bỏ qua kiểm thử giao diện điện thoại.`);
  console.log("  ⚠️ CHƯA XÁC MINH giao diện. Muốn thiếu trình duyệt là báo lỗi:");
  console.log("     REQUIRE_BROWSER=1 node kiem-thu/kiem-thu-mobile.js");
  process.exit(0);
}

let chromium;
try { ({ chromium } = require("playwright-core")); }
catch { boQua("Chưa cài playwright-core"); }

// Các cỡ máy thật hay gặp nhất ở học sinh Việt Nam
const MAY = [
  // ⚠️ 360px phải có. Rất nhiều em dùng Galaxy A/S đời cũ. Trang quản trị vốn đã
  // đo ở mốc này, nhưng TRANG HỌC SINH thì chưa — mà đây mới là trang 33 em mở
  // hằng ngày. Thiếu nó thì mọi thứ vỡ ở đúng 360px đều lọt lưới.
  { ten: "Android nhỏ (Galaxy A/S cũ)", rong: 360, cao: 740 },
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
  // ⚠️ PHẢI CÓ rpc, KHÔNG ĐƯỢC THIẾU. Bản giả cũ chỉ có from(), nên khi web bắt đầu
  // gọi hàm tóm tắt của V21 thì sb.rpc là undefined — mọi trang quản trị nổ ngay lúc
  // nạp, và bộ phép thử này TREO thay vì báo đỏ (đã dính đúng thế 27/08/2026).
  // Hàm tóm tắt: trả đúng lỗi "chưa có hàm" của PostgREST = dựng lại cảnh kho CHƯA chạy V21,
  // tức là ĐƯỜNG LUI. Hàm GHI lượt trả lời thì phải có: web không còn đường ghi cũ (T4, 23/12/2026).
  return { from: () => q, rpc: (ten, a) => Promise.resolve(ten === "ghi_luot_tra_loi_v15"
    ? { data: { first_of_day: true, o_xong: true, phien_xong: !!a.p_done, current_index: a.p_next_index,
                status: a.p_done ? "completed" : "in_progress", con_thieu: [], v: 15 }, error: null }
    : { data: null, error: { code: "PGRST202", message: "Could not find the function" } }) };
} };
localStorage.setItem("vocab_admin", "1");
localStorage.setItem("vocab_student", JSON.stringify({
  id: "s1", display_name: "Nguyễn Thị Thuỳ Trang", class_id: "c1" }));
`;

// Số phiên bản cache đang khai trong service-worker.js — đọc thẳng từ file để
// phép thử không bao giờ lệch với mã thật.
const CACHE_MONG_DOI = (fs.readFileSync(path.join(APP, "service-worker.js"), "utf8")
  .match(/const CACHE\s*=\s*"([^"]+)"/) || [])[1];

const ketQua = [];
const ghi = (ten, ok, chiTiet) => ketQua.push({ ten, ok, chiTiet: chiTiet || "" });

(async () => {
  // máy chủ nội bộ: trang chỉ chạy qua http://, không chạy bằng file:// (mục 4.8)
  const server = http.createServer((req, res) => {
    const p = path.join(APP, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, ""));
    // ⚠️ js/config.js CHỨA KHOÁ SUPABASE nên cố tình KHÔNG đưa lên GitHub.
    // Máy PG có, máy chạy tự động thì không. Phép thử tự cấp APP_CONFIG giả (xem
    // biến GIA), nên trả về một file rỗng là đủ — trả 404 thì trang tưởng thiếu
    // cấu hình thật và hiện màn hình báo lỗi thay vì hiện bài.
    if (p === path.join(APP, "js", "config.js") && !fs.existsSync(p)) {
      res.writeHead(200, { "Content-Type": "text/javascript" });
      return res.end("");
    }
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
  // ⚠️ PHẢI DÒ NHIỀU CHỖ, không chỉ một.
  // Máy này để Chromium ở /opt/pw-browsers, nhưng máy chạy tự động của GitHub thì
  // không có thư mục đó — nó có sẵn Google Chrome ở /usr/bin. Chỉ dò một chỗ là bộ
  // phép thử trình duyệt lặng lẽ không chạy được (đã dính đúng lỗi này 21/08/2026).
  const timChrome = () => {
    // 1. ai gọi chỉ định thẳng thì nghe theo
    if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH))
      return process.env.CHROME_PATH;
    // 2. bản Chromium do Playwright tải về
    const goc = "/opt/pw-browsers";
    if (fs.existsSync(goc)) {
      for (const d of fs.readdirSync(goc)) {
        for (const duoi of ["chrome-linux/chrome", "chrome-linux/headless_shell"]) {
          const p = path.join(goc, d, duoi);
          if (fs.existsSync(p)) return p;
        }
      }
    }
    // 3. trình duyệt cài sẵn trong máy
    for (const p of ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable",
                     "/usr/bin/chromium", "/usr/bin/chromium-browser"])
      if (fs.existsSync(p)) return p;
    return null;
  };
  let browser;
  const exe = timChrome();
  try {
    browser = await chromium.launch(exe ? { executablePath: exe } : {});
  } catch {
    try { browser = await chromium.launch(); }
    catch (e) {
      server.close();
      boQua("Không mở được Chromium — " + e.message);
    }
  }
  require("./phong/phong.js")(browser);

  for (const may of MAY) {
    for (const trang of TRANG) {
      const ctx = await browser.newContext({
        viewport: { width: may.rong, height: may.cao },
        deviceScaleFactor: 2, isMobile: true, hasTouch: true
      });
      await ctx.addInitScript(GIA);
      // ⚠️ CHẶN THƯ VIỆN SUPABASE THẬT (js/supabase.js — trước 10/12/2026 nạp từ cdn.jsdelivr.net,
      // CI mạng chậm là chờ đủ 30 giây rồi TimeoutError; đã dính thật 26/08/2026).
      //
      // Chặn được vì GIA (addInitScript ở trên) đã dựng sẵn window.supabase giả:
      // phép thử này đo BỐ CỤC và lỗi JS của trang, không đo thư viện của người ta.
      // Chặn còn làm phép thử ĐÚNG HƠN: không còn cảnh thư viện thật ghi đè bản giả.
      await ctx.route("**/js/supabase.js", r =>
        r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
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

      // ---- 5. Các KHỐI BÊN TRONG (chỉ trang học sinh) ----
      // Supabase giả trả rỗng nên không điều hướng sâu được; thay vào đó dựng
      // đúng markup của các khối rồi ĐO. Thứ hay vỡ là CSS, không phải dữ liệu.
      if (trang === "hoc-sinh.html") {
        const xau = await page.evaluate(() => {
          const khung = document.querySelector(".container") || document.body;
          const thu = document.createElement("div");
          thu.innerHTML = `
            <div class="hai-nut-lon">
              <button class="btn-green">🃏 Flashcard</button><button>✏️ Bài tập</button></div>
            <!-- GIẤY & MỰC BƯỚC 2 — HỌC SINH: thẻ bộ mới (tối đa 2 nhãn · hàng đáy thanh + MỘT nút);
                 trước dựng .sc-stat + .sc-acts 3 nút — đã bỏ khỏi thẻ. Nhãn dài nhất giữ để đo 360px. -->
            <div class="card set-card sc-mine">
              <h3 class="sc-title">CP.FT130 - AUG W1 — Từ vựng chủ đề môi trường và biến đổi khí hậu</h3>
              <div class="sc-tags"><span class="badge red">Trễ hạn 12 ngày · 21 từ chưa học</span>
                <span class="badge red">5 từ quá hạn · 12 ngày</span></div>
              <div class="sc-day">
                <div class="sc-bar"><span class="sc-thanh"><span class="sc-thanh-o red" style="width:19%"></span></span>
                  <b>129/130</b></div>
                <button class="btn-ghost sc-vao">Bắt đầu học ›</button></div>
            </div>
            <div class="mode-grid g3">${Array.from({ length: 5 }, (_, i) => `
              <button class="mode-card"><span class="m-ico">✍️</span>
                <span class="m-name">Gõ từ theo đồng nghĩa</span>
                <span class="m-desc">Nhìn từ cùng nghĩa, em tự viết ra từ</span>
                <span class="m-status"><span class="badge">lượt 1/3 hôm nay</span></span></button>`).join("")}</div>`;
          khung.appendChild(thu);
          const w = document.documentElement.clientWidth, ra = [];
          thu.querySelectorAll("*").forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.width === 0) return;
            if (r.right > w + 1 || r.left < -1)
              ra.push((el.className || el.tagName) + " → " + Math.round(r.right) + "px");
            // nút phải đủ cao để ngón tay chạm trúng
            if (el.tagName === "BUTTON" && r.height > 0 && r.height < 34)
              ra.push((el.textContent || "").trim().slice(0, 16) + ` (cao ${Math.round(r.height)}px)`);
          });
          const tranNgang = document.documentElement.scrollWidth > w + 1;
          thu.remove();
          return { ra: [...new Set(ra)].slice(0, 4), tranNgang };
        });
        ghi(`${nhan} — khối nút/lưới dạng bài không vỡ`,
            xau.ra.length === 0 && !xau.tranNgang,
            xau.ra.join(" · ") + (xau.tranNgang ? " (trang tràn ngang)" : ""));

        // ---- Hàng "ô tìm từ + nút ⓘ" ở trang chi tiết bộ ----
        // ⚠️ Trang #view-set mặc định bị ẩn nên các phép đo phía trên KHÔNG chạm
        // tới nó — trước khi có khối này, đổi bố cục ở đó bao nhiêu cũng vẫn 55/55.
        // Phải bỏ .hidden rồi mới đo được bố cục thật.
        const ht = await page.evaluate(() => {
          const vs = document.getElementById("view-set");
          if (!vs) return { loi: "không có #view-set" };
          const daAn = vs.classList.contains("hidden");
          if (daAn) vs.classList.remove("hidden");
          const hang = vs.querySelector(".hang-tim");
          if (!hang) { if (daAn) vs.classList.add("hidden"); return { loi: "không có hàng .hang-tim" }; }
          const o = hang.querySelector("#set-search");
          const nut = hang.querySelector("button");
          const ro = o.getBoundingClientRect(), rn = nut.getBoundingClientRect();
          const w = document.documentElement.clientWidth;
          const kq = {
            thoRa: [ro, rn].some(r => r.right > w + 1 || r.left < -1),
            // đè lên nhau = hai thứ cùng hàng mà chồng chỗ của nhau
            deNhau: !(ro.right <= rn.left + 1 || rn.right <= ro.left + 1)
                    && !(ro.bottom <= rn.top + 1 || rn.bottom <= ro.top + 1),
            oHep: ro.width < 150,                 // gõ không nổi
            nutThap: rn.height < 34,              // ngón tay chạm không trúng
            // cùng hàng thì phải chạm sang mép PHẢI; xuống dòng thì vẫn phải bên phải
            lechTrai: rn.right < w * 0.5,
            tranNgang: document.documentElement.scrollWidth > w + 1
          };
          if (daAn) vs.classList.add("hidden");
          return kq;
        });
        // ---- HÀNG TỪ VỰNG: nhãn trạng thái KHÔNG được tràn sang cột nghĩa ----
        //
        // ⚠️ Lỗi PG bắt được 20/08/2026: lưới cột CỐ ĐỊNH (186px) cộng với
        // .badge{white-space:nowrap} nghĩa là bất kỳ nhãn nào dài hơn cột đều thò
        // sang cột bên cạnh và ĐÈ LÊN phần nghĩa. jsdom không dựng bố cục nên bộ
        // kiểm thử chính không bao giờ thấy — phải đo bằng trình duyệt thật.
        const wr = await page.evaluate(() => {
          const vs = document.getElementById("view-set");
          if (!vs) return { loi: "không có #view-set" };
          const an = vs.classList.contains("hidden");
          if (an) vs.classList.remove("hidden");
          const khung = vs.querySelector("#set-words") || vs;
          // dựng một hàng từ THẬT với nhãn dài nhất mà web có thể sinh ra
          const cu = khung.innerHTML;
          khung.innerHTML = `
            <div class="word-row">
              <div class="w-head"><span class="term">characteristic</span>
                <span class="ph">/ˌkærəktəˈrɪstɪk/</span></div>
              <div class="w-state">
                <span class="badge orange">📌 ôn hôm nay</span>
                <span class="badge">⏳ chờ tới lượt</span>
                <span class="badge">⏳ nợ từ bộ trễ hạn</span>
                <span class="badge orange">⏳ chờ thầy/cô duyệt</span>
              </div>
              <div class="w-body"><div class="sense-line">
                <span class="pos">(n.)</span> đặc điểm</div></div>
              <div class="w-meta">14%</div>
            </div>`;
          const row = khung.querySelector(".word-row");
          const state = row.querySelector(".w-state");
          const body = row.querySelector(".w-body");
          const rs = state.getBoundingClientRect(), rb = body.getBoundingClientRect();
          const xau = [];
          [...state.querySelectorAll(".badge")].forEach(b => {
            const r = b.getBoundingClientRect();
            // thò khỏi ô trạng thái của chính nó
            if (r.right > rs.right + 1)
              xau.push(`"${b.textContent.trim()}" thò ${Math.round(r.right - rs.right)}px khỏi cột`);
            // và tệ hơn: đè lên cột nghĩa
            if (rb.width && r.right > rb.left + 1 && r.bottom > rb.top + 1 && r.top < rb.bottom - 1)
              xau.push(`"${b.textContent.trim()}" ĐÈ LÊN phần nghĩa`);
            // chữ bị cắt cụt cũng không được
            if (b.scrollWidth > b.clientWidth + 1)
              xau.push(`"${b.textContent.trim()}" bị cắt chữ`);
          });
          khung.innerHTML = cu;
          if (an) vs.classList.add("hidden");
          return { xau: [...new Set(xau)].slice(0, 3),
                   tran: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
        });
        ghi(`${nhan} — nhãn trạng thái của từ không tràn sang cột nghĩa`,
            !wr.loi && wr.xau.length === 0 && !wr.tran,
            (wr.loi || "") + wr.xau.join(" · ") + (wr.tran ? " (trang tràn ngang)" : ""));

        // ---- Thanh tiêu đề + nút 🧭 ở trang chủ VÀ trang Ôn tập ----
        // ⚠️ Trước v101 bộ đo KHÔNG hề chạm tới trang chủ học sinh: khối duy nhất
        // đo trang này là markup tự dựng ở trên. Mọi thứ thêm vào .page-head
        // (nút 🧭, và trước đó là hàng ⓘ) đều chưa từng được đo ở khổ điện thoại.
        const ph = await page.evaluate(() => {
          const ra = [], w = document.documentElement.clientWidth;
          for (const [id, ten] of [["view-home", "trang chủ"], ["view-review-hub", "Ôn tập"]]) {
            const v = document.getElementById(id);
            if (!v) { ra.push(ten + ": không có trang"); continue; }
            const an = v.classList.contains("hidden");
            if (an) v.classList.remove("hidden");
            const head = v.querySelector(".page-head");
            const nut = head && head.querySelector(".nut-cach-hoc");
            if (!head || !nut) ra.push(ten + ": thiếu .page-head hoặc nút 🧭");
            else {
              const rh = head.getBoundingClientRect(), rn = nut.getBoundingClientRect();
              if (rn.right > w + 1 || rn.left < -1) ra.push(ten + ": nút 🧭 thò khỏi màn hình");
              if (rn.height < 34) ra.push(`${ten}: nút 🧭 cao ${Math.round(rn.height)}px, khó chạm`);
              // PG chốt "to hơn nhưng đừng để lấn dòng" → chữ không được cắt bằng "…"
              if (nut.scrollWidth > nut.clientWidth + 1) ra.push(ten + ": chữ trong nút 🧭 bị cắt");
              // thanh tiêu đề phình quá là đẩy hết nội dung xuống dưới màn hình
              if (rh.height > 150) ra.push(`${ten}: thanh tiêu đề cao ${Math.round(rh.height)}px`);
              const h1 = head.querySelector("h1");
              if (h1) {
                const r1 = h1.getBoundingClientRect();
                if (!(r1.right <= rn.left + 1 || rn.right <= r1.left + 1)
                    && !(r1.bottom <= rn.top + 1 || rn.bottom <= r1.top + 1))
                  ra.push(ten + ": nút 🧭 đè lên tiêu đề");
              }
            }
            if (an) v.classList.add("hidden");
          }
          return { ra: [...new Set(ra)].slice(0, 4),
                   tran: document.documentElement.scrollWidth > w + 1 };
        });
        ghi(`${nhan} — thanh tiêu đề + nút 🧭 (trang chủ & Ôn tập) không vỡ`,
            ph.ra.length === 0 && !ph.tran,
            ph.ra.join(" · ") + (ph.tran ? " (trang tràn ngang)" : ""));

        // ---- Khối "Mục tiêu hôm nay" + nút lớn ----
        // Hai khối này đổi nhiều nhất trong loạt v96-v100 (vòng tròn, câu chữ theo
        // tình trạng, nhãn nút dài) mà chưa có phép đo nào.
        const mt = await page.evaluate(() => {
          const gc = document.getElementById("goal-card");
          const cta = document.getElementById("cta-main");
          if (!gc || !cta) return { loi: "thiếu goal-card hoặc cta-main" };
          // GIẤY & MỰC BƯỚC 2 — HỌC SINH: trước dựng tay vòng tròn % + chip emoji rồi đo "vòng
          // tròn không bị bóp méo". Vòng tròn đã bỏ → vẽ bằng CHÍNH veMucTieu với số mẫu, đo tràn.
          _todayWords = 0; veMucTieu({ need: 80, doneW: 12, soMuc: 2 });
          cta.classList.remove("hidden");
          cta.className = "cta-main done co-viec";
          cta.innerHTML = `<span class="c-ico">📘</span>
            <span class="c-txt"><b>Xong ôn tập hôm nay! Còn 24 từ trong bộ được giao</b>
              <span>Bấm để tới bộ được giao</span></span><span class="c-go">›</span>`;
          const w = document.documentElement.clientWidth, ra = [];
          [gc, cta, ...gc.querySelectorAll(".goal-text, .goal-text p"),
           ...cta.querySelectorAll(".c-txt, .c-txt b")].forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.width && (r.right > w + 1 || r.left < -1))
              ra.push((el.className || el.tagName).split(" ")[0] + " → " + Math.round(r.right) + "px");
          });
          const rc = cta.getBoundingClientRect();
          if (rc.height < 44) ra.push(`nút lớn cao ${Math.round(rc.height)}px, khó chạm`);
          if (gc.querySelector(".goal-ring, svg")) ra.push("còn vòng tròn %");
          const tran = document.documentElement.scrollWidth > w + 1;
          gc.innerHTML = ""; gc.style.display = "none";
          cta.innerHTML = ""; cta.className = "cta-main hidden";
          return { ra: [...new Set(ra)].slice(0, 4), tran };
        });
        ghi(`${nhan} — khối "Mục tiêu hôm nay" + nút lớn không vỡ`,
            !mt.loi && mt.ra.length === 0 && !mt.tran,
            (mt.loi || "") + mt.ra.join(" · ") + (mt.tran ? " (trang tràn ngang)" : ""));

        // ---- Hướng dẫn lần đầu (nhiều bước) ----
        // Chỉ hiện đúng một lần cho em mới nên không phép đo nào chạm tới. Chỗ dễ
        // vỡ: hàng hai nút "← Quay lại" / "Tiếp →" và dãy chấm tiến trình, trong
        // một hộp có max-width 460px trên màn 375px.
        const hd = await page.evaluate(() => {
          const root = document.getElementById("modal-root");
          root.innerHTML = `
            <div class="modal-back"><div class="modal huong-dan hd-buoc">
              <div class="hd-cham"><span class="roi"></span><span class="roi"></span><span class="nay"></span><span></span><span></span></div>
              <h3>📘 Bước 2 — Học bộ từ được giao</h3>
              <div class="hd-noi">
                <p>Ôn xong thì học tiếp <b>bộ từ thầy/cô giao</b>. Mỗi tuần em cần <span class="nhan-manh">học xong bộ được giao</span> trước hạn.</p>
                <p class="muted">Chỉ <b>Bài tập</b> mới được tính là đã học từ và đưa từ vào lịch ôn.</p>
              </div>
              <div class="hd-nut">
                <button class="btn-ghost">← Quay lại</button>
                <button class="btn-green">Tiếp →</button>
              </div>
            </div></div>`;
          const w = document.documentElement.clientWidth, ra = [];
          root.querySelectorAll(".modal, .hd-nut button, .hd-cham").forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.right > w + 1 || r.left < -1)
              ra.push((el.className || el.tagName).split(" ")[0] + " → " + Math.round(r.right) + "px");
          });
          const nut = [...root.querySelectorAll(".hd-nut button")].map(b => b.getBoundingClientRect());
          nut.forEach((r, i) => { if (r.height < 34) ra.push(`nút ${i + 1} cao ${Math.round(r.height)}px`); });
          // hai nút không được đè lên nhau
          if (nut.length === 2 && !(nut[0].right <= nut[1].left + 1 || nut[1].right <= nut[0].left + 1)
              && !(nut[0].bottom <= nut[1].top + 1 || nut[1].bottom <= nut[0].top + 1))
            ra.push("hai nút đè lên nhau");
          const tran = document.documentElement.scrollWidth > w + 1;
          root.innerHTML = "";
          return { ra: [...new Set(ra)].slice(0, 3), tran };
        });
        ghi(`${nhan} — hướng dẫn lần đầu (nhiều bước) không vỡ`,
            hd.ra.length === 0 && !hd.tran,
            hd.ra.join(" · ") + (hd.tran ? " (trang tràn ngang)" : ""));

        // ---- Khối chúc mừng cuối buổi ôn ----
        // Chỉ hiện sau khi làm xong cả buổi ôn nên không phép đo nào chạm tới.
        // Chỗ dễ vỡ: nút có nhãn dài ("📘 Học tiếp bộ được giao — 24 từ") nằm
        // trong một khối có max-width, ở máy 375px rất dễ tràn.
        const xh = await page.evaluate(() => {
          const o = document.createElement("div");
          o.innerHTML = `
            <div class="card" style="text-align:center;padding:36px">
              <div class="xong-hom-nay huong-dan">
                <b>🎉 Xong hết ôn tập hôm nay!</b>
                <p>Còn <b>24 từ</b> trong bộ được giao. Học nốt cho xong nhé!</p>
                <button class="btn-green">📘 Học tiếp bộ được giao — 24 từ</button>
              </div>
            </div>`;
          (document.querySelector(".container") || document.body).appendChild(o);
          const w = document.documentElement.clientWidth, ra = [];
          o.querySelectorAll(".xong-hom-nay, .xong-hom-nay button").forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.right > w + 1 || r.left < -1)
              ra.push((el.className || el.tagName) + " → " + Math.round(r.right) + "px");
          });
          const nut = o.querySelector("button").getBoundingClientRect();
          if (nut.height < 34) ra.push(`nút cao ${Math.round(nut.height)}px, khó chạm`);
          // chữ trong nút bị cắt bằng "…" thì em không đọc được mình sắp bấm gì
          const b = o.querySelector("button");
          if (b.scrollWidth > b.clientWidth + 1) ra.push("chữ trong nút bị cắt");
          const tran = document.documentElement.scrollWidth > w + 1;
          o.remove();
          return { ra: [...new Set(ra)].slice(0, 3), tran };
        });
        ghi(`${nhan} — khối chúc mừng cuối buổi ôn không vỡ`,
            xh.ra.length === 0 && !xh.tran,
            xh.ra.join(" · ") + (xh.tran ? " (trang tràn ngang)" : ""));

        // ---- Hộp khuyến nghị mốc 45/60 từ ----
        // Hộp này chỉ bật giữa buổi làm bài nên không có đường nào để phép đo
        // thường chạm tới. Dựng thẳng markup của nó rồi đo — hai nút nằm cạnh
        // nhau trong một hộp hẹp là chỗ rất dễ tràn ở máy 375px.
        const hk = await page.evaluate(() => {
          const root = document.getElementById("modal-root");
          root.innerHTML = `
            <div class="modal-back"><div class="modal">
              <h3>🛑 Học nhiều quá rồi</h3>
              <p style="font-size:1rem;line-height:1.6">Tuần này em đã học <b>60 từ mới</b>. Học thêm nữa sẽ không hiệu quả và làm phần ôn tập dày lên rất nhiều. Ôn lại từ cũ cho chắc đã nhé.</p>
              <div class="dlg-actions">
                <button class="btn-ghost">Vẫn học</button>
                <button class="btn-green">Ok, để ôn lại</button>
              </div>
              <p class="muted" style="text-align:right;font-size:.8rem;margin:8px 0 0">Đọc kỹ nhé — còn 3 giây…</p>
            </div></div>`;
          const w = document.documentElement.clientWidth, ra = [];
          const hop = root.querySelector(".modal");
          const rh = hop.getBoundingClientRect();
          if (rh.right > w + 1 || rh.left < -1) ra.push("hộp thò khỏi màn hình");
          root.querySelectorAll("button").forEach(b => {
            const r = b.getBoundingClientRect();
            if (r.right > w + 1 || r.left < -1) ra.push((b.textContent || "").trim() + " nằm ngoài màn hình");
            if (r.height < 34) ra.push((b.textContent || "").trim() + ` (cao ${Math.round(r.height)}px)`);
          });
          const nut = [...root.querySelectorAll("button")].map(b => b.getBoundingClientRect());
          // hai nút cạnh nhau không được đè lên nhau
          if (nut.length === 2 && !(nut[0].right <= nut[1].left + 1 || nut[1].right <= nut[0].left + 1)
              && !(nut[0].bottom <= nut[1].top + 1 || nut[1].bottom <= nut[0].top + 1))
            ra.push("hai nút đè lên nhau");
          const tran = document.documentElement.scrollWidth > w + 1;
          root.innerHTML = "";
          return { ra: [...new Set(ra)].slice(0, 3), tran };
        });
        ghi(`${nhan} — hộp khuyến nghị mốc 45/60 từ không vỡ`,
            hk.ra.length === 0 && !hk.tran,
            hk.ra.join(" · ") + (hk.tran ? " (trang tràn ngang)" : ""));

        ghi(`${nhan} — hàng "ô tìm từ + nút ⓘ" không vỡ`,
            !ht.loi && !ht.thoRa && !ht.deNhau && !ht.oHep && !ht.nutThap && !ht.lechTrai && !ht.tranNgang,
            [ht.loi || "", ht.thoRa ? "thò khỏi mép phải" : "", ht.deNhau ? "ô tìm và nút ⓘ đè lên nhau" : "",
             ht.oHep ? "ô tìm bị bóp hẹp dưới 150px, gõ không nổi" : "",
             ht.nutThap ? "nút ⓘ quá thấp để chạm" : "",
             ht.lechTrai ? "nút ⓘ không nằm bên phải" : "",
             ht.tranNgang ? "trang tràn ngang" : ""].filter(Boolean).join(" · "));
      }

      await ctx.close();
    }
  }

  // ============================================================
  // THANH TRÊN CÙNG TRANG QUẢN TRỊ — đo riêng, và đo cả 360px
  // ============================================================
  // Đo riêng chứ không nhét vào vòng lặp máy ở trên vì cần thêm mốc 360px
  // (Galaxy A/S đời cũ — rất nhiều em dùng) mà không muốn nhân đôi mọi phép đo khác.
  //
  // Vì sao phải canh: trước v82 thanh này cao 231px ở 375px — riêng hàng tab đã
  // 103px xếp 4 hàng, tức gần một phần ba màn hình trôi mất trước khi tới nội
  // dung. Không phép đo nào cũ kêu, vì thanh cao thì chỉ đẩy nội dung xuống chứ
  // không tràn ngang, không chồng nhau, không lỗi JS. Phải đo THẲNG chiều cao.
  const CAO_TOI_DA = 120;   // đo được 88px ở 375px; để dư cho khác biệt phông chữ
  for (const rong of [360, 375, 390, 412]) {
    // ⚠️ PHẢI khai isMobile/hasTouch giống vòng lặp chính. Thiếu nó thì Chromium
    // dựng thanh cuộn CỔ ĐIỂN (chiếm ~15px bề ngang) thay vì thanh cuộn nổi của
    // điện thoại, và phép đo báo "tràn ngang" ở một tình huống không em nào gặp.
    const ctx = await browser.newContext({ viewport: { width: rong, height: 800 },
      deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.addInitScript(GIA);
    const page = await ctx.newPage();
    await page.goto(goc + "admin.html", { waitUntil: "networkidle" }).catch(() => {});
    await page.waitForTimeout(250);

    const d = await page.evaluate(() => {
      const bar = document.querySelector(".topbar");
      const tabs = [...document.querySelectorAll(".topbar nav a")]
        .filter(a => getComputedStyle(a).display !== "none");
      const hang = new Set(tabs.map(a => Math.round(a.getBoundingClientRect().top)));
      return {
        cao: Math.round(bar.getBoundingClientRect().height),
        soTab: tabs.length,
        soHang: hang.size,
        // scrollWidth > clientWidth = chữ đang bị cắt bằng "…" (do text-overflow)
        catChu: tabs.filter(a => a.scrollWidth > a.clientWidth + 1).map(a => a.innerText.trim())
      };
    });

    ghi(`admin.html @ ${rong}px — thanh trên cùng không quá ${CAO_TOI_DA}px`,
        d.cao <= CAO_TOI_DA, `cao ${d.cao}px`);
    ghi(`admin.html @ ${rong}px — cả ${d.soTab} tab nằm gọn MỘT hàng`,
        d.soHang === 1, `xếp ${d.soHang} hàng`);
    // Tab cắt chữ vẫn "gọn" và không phép đo nào kêu, nhưng PG đọc thấy "Tổng qu…"
    ghi(`admin.html @ ${rong}px — không tab nào bị cắt chữ`,
        d.catChu.length === 0, d.catChu.join(" · "));

    // ---- Dòng BỘ trong Tiến độ cá nhân: cụm badge có đè nhau không ----
    // PG chụp: badge của các bộ "siêu vẹo". Đây là chỗ nhiều badge cao thấp khác
    // nhau xếp cạnh nhau (dấu tick xong bộ · 🔥 đến hạn · chip bậc · quá hạn),
    // và jsdom không dựng bố cục nên chỉ đo bằng trình duyệt thật mới thấy lệch.
    const sb2 = await page.evaluate(() => {
      const o = document.createElement("div");
      o.innerHTML = `
        <details class="card" open style="padding:12px 16px;background:var(--bg2)">
          <summary class="set-sum">
            <input type="checkbox" class="dt-chk">
            <b class="s-name">CP.FT132 - AUG W3</b>
            <span class="s-alert">
              <span class="badge green">✅ 29/29</span>
              <span class="badge red">🚨 Quá hạn 1 ngày · còn 9 từ chưa học</span>
              <span class="badge orange">🔥 16</span>
            </span>
            <span class="s-stat"><span class="stat-line" style="margin:0"><b>0</b>/24 thuộc · 15 đang học · 9 chưa học</span></span>
            <span class="s-bar"><span class="membar"><span style="width:19%"></span></span></span>
          </summary></details>`;
      (document.querySelector(".container") || document.body).appendChild(o);
      const w = document.documentElement.clientWidth, ra = [];
      const badges = [...o.querySelectorAll(".s-alert .badge")];
      badges.forEach(b => {
        const r = b.getBoundingClientRect();
        if (r.right > w + 1 || r.left < -1) ra.push("badge thò khỏi mép phải");
        if (r.height < 16) ra.push("badge quá dẹt");
      });
      // hai badge KỀ NHAU trên cùng một dòng không được chồng chỗ của nhau
      for (let i = 0; i < badges.length - 1; i++) {
        const a = badges[i].getBoundingClientRect(), b = badges[i + 1].getBoundingClientRect();
        if (!(a.right <= b.left + 1 || b.right <= a.left + 1)
            && !(a.bottom <= b.top + 1 || b.bottom <= a.top + 1)) ra.push("hai badge đè lên nhau");
      }
      // "Siêu vẹo" = hai badge NẰM CÙNG MỘT DÒNG mà không thẳng tâm nhau.
      //
      // ⚠️ Không được gom nhóm theo tâm rồi mới so: badge lệch sẽ rơi sang nhóm
      // khác, mỗi nhóm còn một badge nên chẳng có gì để so và phép đo không bao
      // giờ kêu (đã thử phá và nó im re đúng như vậy). Phải so TỪNG CẶP: hễ hai
      // badge có phần chồng nhau theo chiều dọc thì chúng đang ở cùng một dòng,
      // và tâm của chúng phải trùng nhau.
      //
      // Đo TÂM chứ không đo chiều cao: badge dài được phép xuống dòng thành 2 dòng
      // chữ nên cao hơn hẳn, nhưng chỉ cần vẫn căn giữa thì nhìn vẫn thẳng hàng.
      const hcn = badges.map(b => b.getBoundingClientRect());
      for (let i = 0; i < hcn.length; i++) for (let j = i + 1; j < hcn.length; j++) {
        const a = hcn[i], b = hcn[j];
        if (!(a.top < b.bottom && b.top < a.bottom)) continue;   // khác dòng, khỏi so
        const lech = Math.abs((a.top + a.height / 2) - (b.top + b.height / 2));
        if (lech > 3) ra.push("badge cùng dòng không thẳng tâm (lệch " + Math.round(lech) + "px)");
      }
      const tran = document.documentElement.scrollWidth > w + 1;
      o.remove();
      return { ra: [...new Set(ra)].slice(0, 3), tran };
    });
    ghi(`admin.html @ ${rong}px — cụm badge của một bộ không lệch/đè nhau`,
        sb2.ra.length === 0 && !sb2.tran,
        sb2.ra.join(" · ") + (sb2.tran ? " (trang tràn ngang)" : ""));

    // ---- Bảng soát câu hỏi vừa dán (tab Bộ câu hỏi) ----
    // PG báo bằng ảnh: hai cột "Từ" và "Nghĩa" tụt còn đúng cái mũi tên, ô Nghĩa
    // chỉ đọc được "(c". Nguyên nhân: cột cuối đặt width:100% nên trình duyệt bóp
    // mọi cột khác về nhỏ nhất, mà <select> thì không có bề ngang tối thiểu.
    // jsdom không dựng bố cục nên chỉ đo bằng trình duyệt thật mới thấy.
    const bk = await page.evaluate(() => {
      const o = document.createElement("div");
      o.innerHTML = `
        <div class="bk-cuon"><table class="bk-bang">
          <thead><tr><th><input type="checkbox"></th>
            <th>Trạng thái</th><th>Từ</th><th>Nghĩa</th><th>Câu</th></tr></thead>
          <tbody><tr data-bkrow="0">
            <td><input type="checkbox" class="bk-inc" checked></td>
            <td><span class="badge green">✓ Hợp lệ</span></td>
            <td><select class="bk-word"><option>potential</option></select></td>
            <td class="bk-sense-o"><select class="bk-sense"><option>(adj) tiềm năng</option></select></td>
            <td><input class="bk-line" value="The area has **potential** risks."></td>
          </tr></tbody></table></div>`;
      (document.querySelector(".container") || document.body).appendChild(o);
      const w = [...o.querySelectorAll("select")].map(s => Math.round(s.getBoundingClientRect().width));
      const tran = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
      o.remove();
      return { w, tran };
    });
    ghi(`admin.html @ ${rong}px — hai ô chọn Từ/Nghĩa trong bảng soát câu đủ rộng để đọc`,
        bk.w.length === 2 && bk.w.every(x => x >= 90) && !bk.tran,
        (bk.w.some(x => x < 90) ? `bề ngang chỉ ${bk.w.join(" / ")}px — bị bóp mất chữ` : "")
        + (bk.tran ? " · trang tràn ngang" : ""));

    // ---- Pop sticker 11/2026 (Phase 6): hàng nhóm bộ từ ở tab Bộ từ ----
    // Tên nhóm + badge + 3 nút biểu tượng là MỘT hàng flex; ở 360px cụm nút thò khỏi
    // mép phải khiến cả trang kéo ngang (chụp ảnh 06/2026 mới thấy, jsdom không đo được).
    const fd = await page.evaluate(() => {
      const o = document.createElement("div");
      o.innerHTML = `
        <details class="card" style="padding:14px 20px" data-folder-wrap="g1" open>
          <summary style="cursor:pointer;display:flex;align-items:center;gap:10px">
            <span class="draghandle">⠿</span>
            <input type="checkbox" title="Chọn cả nhóm">
            <b>CP.FT130 - AUG W1 — Từ vựng chủ đề môi trường</b> <span class="badge">12 bộ</span>
            <span style="margin-left:auto;display:flex;gap:6px">
              <button class="btn-icon btn-sm" aria-label="a">${icon("home")}</button>
              <button class="btn-icon btn-sm" aria-label="b">${icon("pencil")}</button>
              <button class="btn-icon btn-sm" aria-label="c">${icon("trash")}</button></span>
          </summary></details>`;
      (document.querySelector(".container") || document.body).appendChild(o);
      const w = document.documentElement.clientWidth;
      const nut = [...o.querySelectorAll("button")].map(b => b.getBoundingClientRect());
      const thoMep = nut.some(r => r.right > w + 1);
      const thap = nut.some(r => r.height < 24 || r.width < 24);
      const tran = document.documentElement.scrollWidth > w + 1;
      o.remove();
      return { thoMep, thap, tran };
    });
    ghi(`pop: quản trị — hàng nhóm bộ từ không tràn ở ${rong}px, nút không thấp hơn 24px`,
        !fd.thoMep && !fd.thap && !fd.tran,
        (fd.thoMep ? "cụm nút thò khỏi mép phải · " : "") + (fd.thap ? "nút nhỏ hơn 24px · " : "") + (fd.tran ? "trang tràn ngang" : ""));

    // ---- Pop sticker 11/2026 (Phase 6): bảng học sinh trong lớp ----
    // Sáu cột bị ép vào ~330px: tên học sinh rớt thành MỖI TỪ MỘT DÒNG, đầu cột gãy chữ.
    // Nay (đề xuất A5, 10/12) mỗi em là một THẺ, không cuộn ngang nữa; trang không được tràn.
    const hs = await page.evaluate(() => {
      const o = document.createElement("div");
      o.innerHTML = `
        <div class="card" data-class-wrap="c1"><div class="tablewrap"><table>
          <thead><tr><th>Học sinh</th><th>Level</th><th>Tiến độ</th><th>Hoạt động 7 ngày</th><th></th></tr></thead>
          <tbody><tr><td><b>Nguyễn Thị Thuỳ Trang</b><div class="muted">trang01</div></td>
            <td><select style="max-width:75px"><option>5.5</option></select></td>
            <td><b>2/13</b> từ đã thuộc</td><td><b>16</b> câu · <span class="badge green">75%</span></td>
            <td><button class="btn-sm btn-ghost">Tiến độ</button></td></tr></tbody></table></div></div>`;
      (document.querySelector(".container") || document.body).appendChild(o);
      const w = document.documentElement.clientWidth;
      const ten = o.querySelector("td b").getBoundingClientRect();
      const khung = o.querySelector(".tablewrap");
      const tran = document.documentElement.scrollWidth > w + 1;
      const cuonDuoc = khung.scrollWidth > khung.clientWidth;
      o.remove();
      return { cao: Math.round(ten.height), rong: Math.round(ten.width), tran, cuonDuoc };
    });
    ghi(`pop: quản trị — bảng học sinh trong lớp không tràn ở ${rong}px, tên không bị bẻ từng chữ`,
        hs.rong >= 120 && hs.cao <= 50 && !hs.tran && !hs.cuonDuoc,
        `tên rộng ${hs.rong}px cao ${hs.cao}px` + (hs.tran ? " · trang tràn ngang" : "") + (hs.cuonDuoc ? " · còn cuộn ngang (phải là thẻ)" : ""));

    // ---- Bảng "từ quá hạn quá 3 ngày" (panel trượt) ----
    // Dựng thẳng markup TRONG panel rồi ĐO, vì Supabase giả trả rỗng nên không có
    // dữ liệu thật. Thứ hay vỡ ở đây là CSS: bảng lồng ba tầng (em → bộ → từ) nằm
    // trong một panel chỉ rộng bằng màn hình, cộng thanh công cụ dính đáy.
    const td = await page.evaluate(() => {
      document.getElementById("panel-root").innerHTML = `
        <div class="panel-back hien"><aside class="panel-truot rong">
          <header class="panel-dau"><b>🕒 153 từ quá hạn quá 3 ngày</b></header>
          <div class="panel-than"><div id="ac-tondong">
            <p class="muted td-giai">Engine đã tự dồn những từ yếu nhất vào buổi ôn kế tiếp của em.</p>
            <details class="td-em" open><summary><b>Nguyễn Hoa Ngọc Huyền</b>
              <span class="badge red">121 từ</span> <span class="muted">14 bộ</span></summary>
              <div class="td-bo">
                <label class="td-bo-dau"><input type="checkbox"><b>IELTS Developing 3 (4.0 - 5.0)</b>
                  <span class="muted">18 từ</span></label>
                <div class="td-tu">${["celebrate","contain","pick","goal","screen","tool","cause",
                  "receive","pack","site","invention","accept","sail","gas","guide","tour",
                  // ⚠️ Phải có cụm DÀI thật. Danh sách toàn từ ngắn thì mỗi ô đều
                  // vừa một dòng, flex không bao giờ phải bóp ai — hai phép đo
                  // "chip bị cắt" và "tên từ bị bẻ dòng" thành ra không bao giờ
                  // kêu, kể cả khi CSS giữ-nguyên-bề-ngang bị xoá mất.
                  "take something into consideration", "environmentally friendly",
                  "designer","compete"].map((t, i) =>
                  `<label class="td-mot"><input type="checkbox">
                    <span class="bac-chip b${i % 6}">${["–","I","II","III","IV","V"][i % 6]}</span>
                    <span class="td-mot-tu">${t}</span></label>`).join("")}</div>
                <button class="btn-sm btn-ghost td-han">📅 Dời hạn bộ này</button>
              </div>
            </details>
            <div class="td-cong-cu"><b>2 từ đang chọn</b>
              <span class="n-acts nhieu">
                <button class="btn-sm n-act">📅 Ôn ngày mai</button>
                <button class="btn-sm n-act">⏭ Bỏ qua 1 tuần</button>
                <button class="btn-sm n-act">Cho nghỉ</button>
                <button class="btn-sm btn-ghost n-act">Bỏ chọn</button>
              </span></div>
          </div></div>
        </aside></div>`;
      const khung = document.querySelector(".panel-truot").getBoundingClientRect();
      const ra = [], nut = [...document.querySelectorAll("#ac-tondong button")];
      document.querySelectorAll("#ac-tondong *").forEach(x => {
        const r = x.getBoundingClientRect();
        if (r.width && r.height && r.right > khung.right + 1)
          ra.push(((typeof x.className === "string" ? x.className : x.tagName) || "?") + " → " + Math.round(r.right) + "px");
      });
      const kq = {
        thoRa: [...new Set(ra)].slice(0, 3),
        nutThap: nut.filter(b => b.getBoundingClientRect().height < 24)
                    .map(b => b.textContent.trim()).slice(0, 3),
        tickNho: [...document.querySelectorAll('#ac-tondong input[type="checkbox"]')]
                    .filter(c => c.getBoundingClientRect().width < 12).length,
        // Tên từ bị bẻ dòng giữa chừng ngay trong một ô — cái này CÓ kêu thật:
        // thử xoá luật `flex:0 0 auto; white-space:nowrap` của .td-mot .td-mot-tu
        // thì 360/375/390px đều báo lỗi ngay.
        //
        // ⚠️ Đã từng có thêm phép đo "chip bậc bị cắt chữ" ở đây và ĐÃ BỎ:
        // thử xoá luật giữ bề ngang của chip thì cả 4 khổ màn hình vẫn xanh —
        // chip chỉ rộng ~22px nên không bao giờ bị bóp. Một phép đo không bao giờ
        // kêu thì tệ hơn là không có, vì nó làm mình tưởng chỗ đó đang được canh.
        tuBeDong: [...document.querySelectorAll("#ac-tondong .td-mot-tu")]
                    .filter(x => x.getBoundingClientRect().height > 26).length,
        tranNgang: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
      };
      document.getElementById("panel-root").innerHTML = "";
      return kq;
    });
    ghi(`admin.html @ ${rong}px — panel "từ quá hạn quá 3 ngày" không vỡ`,
        td.thoRa.length === 0 && td.nutThap.length === 0 && td.tickNho === 0
          && td.tuBeDong === 0 && !td.tranNgang,
        [td.thoRa.length ? "thò ra: " + td.thoRa.join(" · ") : "",
         td.nutThap.length ? "nút quá thấp: " + td.nutThap.join(",") : "",
         td.tickNho ? td.tickNho + " ô tick quá nhỏ để chạm" : "",
         td.tuBeDong ? td.tuBeDong + " tên từ bị bẻ dòng" : "",
         td.tranNgang ? "trang tràn ngang" : ""].filter(Boolean).join(" · "));

    await ctx.close();
  }

  // ============================================================
  // KHỔ MÁY TÍNH — cụm badge của một bộ (Tiến độ cá nhân)
  // ============================================================
  // ⚠️ PHẢI đo ở khổ RỘNG. PG báo badge "siêu vẹo" bằng ảnh chụp màn hình máy
  // tính, mà ở khổ điện thoại cột badge hẹp tới mức MỖI BADGE MỘT DÒNG — không
  // cặp nào cùng dòng để so, nên phép đo bên trên không thể thấy gì (đã thử phá
  // và nó im re đúng như vậy). Chỉ khi đủ rộng cho ba badge nằm cạnh nhau thì
  // việc chúng có thẳng tâm hay không mới có nghĩa.
  for (const rong of [1280, 1700]) {
    const ctx = await browser.newContext({ viewport: { width: rong, height: 900 } });
    await ctx.addInitScript(GIA);
    const page = await ctx.newPage();
    await page.goto(goc + "admin.html", { waitUntil: "load" }).catch(() => {});
    await page.waitForTimeout(250);
    const d = await page.evaluate(() => {
      const o = document.createElement("div");
      o.innerHTML = `
        <details class="card" open style="padding:12px 16px;background:var(--bg2)">
          <summary class="set-sum">
            <input type="checkbox" class="dt-chk">
            <b class="s-name">CP.FT132 - AUG W3</b>
            <span class="s-alert">
              <span class="badge green">✅ 29/29</span>
              <span class="badge red">🚨 Quá hạn 1 ngày · còn 9 từ chưa học</span>
              <span class="badge orange">🔥 16</span>
            </span>
            <span class="s-stat"><span class="stat-line" style="margin:0"><b>0</b>/24 thuộc · 15 đang học</span></span>
            <span class="s-bar"><span class="membar"><span style="width:19%"></span></span></span>
          </summary></details>`;
      (document.querySelector(".container") || document.body).appendChild(o);
      const w = document.documentElement.clientWidth, ra = [];
      const bs = [...o.querySelectorAll(".s-alert .badge")];
      const hcn = bs.map(b => b.getBoundingClientRect());
      let cungDong = 0;
      for (let i = 0; i < hcn.length; i++) for (let j = i + 1; j < hcn.length; j++) {
        const a = hcn[i], b = hcn[j];
        if (!(a.top < b.bottom && b.top < a.bottom)) continue;   // khác dòng, khỏi so
        cungDong++;
        const lech = Math.abs((a.top + a.height / 2) - (b.top + b.height / 2));
        if (lech > 3) ra.push("badge cùng dòng không thẳng tâm (lệch " + Math.round(lech) + "px)");
        // chồng chỗ của nhau
        if (!(a.right <= b.left + 1 || b.right <= a.left + 1)) ra.push("hai badge đè lên nhau");
      }
      // Nếu KHÔNG cặp nào cùng dòng thì phép đo chẳng canh được gì — phải báo lỗi
      // chứ không được lặng lẽ xanh.
      if (!cungDong) ra.push("không badge nào nằm cùng dòng — phép đo không canh được gì");
      hcn.forEach(r => { if (r.right > w + 1) ra.push("badge thò khỏi mép phải"); });
      o.remove();
      return { ra: [...new Set(ra)].slice(0, 3) };
    });
    ghi(`admin.html @ ${rong}px (máy tính) — cụm badge của một bộ thẳng hàng`,
        d.ra.length === 0, d.ra.join(" · "));

    // ---- HÀNG TỪ VỰNG Ở KHỔ MÁY TÍNH ----
    //
    // ⚠️ BẮT BUỘC ĐO Ở ĐÂY. Dưới 900px lưới .word-row rút còn HAI cột, nhãn trạng
    // thái được cả hàng nên không bao giờ tràn — phép đo ở khổ điện thoại im re.
    // Lỗi PG bắt được 20/08/2026 chỉ xuất hiện ở khổ máy tính, nơi lưới đủ BỐN cột
    // và cột trạng thái có bề rộng CỐ ĐỊNH.
    const pageHS = await ctx.newPage();
    await pageHS.goto(goc + "hoc-sinh.html", { waitUntil: "load" }).catch(() => {});
    await pageHS.waitForTimeout(250);
    const wd = await pageHS.evaluate(() => {
      const o = document.createElement("div");
      o.style.cssText = "padding:12px 16px";
      o.innerHTML = `
        <div class="word-row">
          <div class="w-head"><span class="term">characteristic</span>
            <span class="ph">/ˌkærəktəˈrɪstɪk/</span></div>
          <div class="w-state">
            <span class="badge orange">📌 ôn hôm nay</span>
            <span class="badge">⏳ chờ tới lượt</span>
            <span class="badge">⏳ nợ từ bộ trễ hạn</span>
            <span class="badge orange">⏳ chờ thầy/cô duyệt</span>
          </div>
          <div class="w-body"><div class="sense-line">
            <span class="pos">(n.)</span> đặc điểm, đặc trưng tiêu biểu</div></div>
          <div class="w-meta">14%</div>
        </div>`;
      document.body.appendChild(o);
      const row = o.querySelector(".word-row");
      const state = row.querySelector(".w-state"), body = row.querySelector(".w-body");
      const rs = state.getBoundingClientRect(), rb = body.getBoundingClientRect();
      const ra = [];
      // tự soi: đúng là đang ở lưới 4 cột chứ không phải bản rút gọn
      if (rb.left <= rs.left + 1)
        ra.push("không phải lưới 4 cột — phép đo này vô nghĩa ở khổ hiện tại");
      [...state.querySelectorAll(".badge")].forEach(b => {
        const r = b.getBoundingClientRect();
        if (r.right > rs.right + 1)
          ra.push(`"${b.textContent.trim()}" thò ${Math.round(r.right - rs.right)}px khỏi cột trạng thái`);
        if (r.right > rb.left + 1 && r.bottom > rb.top + 1 && r.top < rb.bottom - 1)
          ra.push(`"${b.textContent.trim()}" ĐÈ LÊN phần nghĩa`);
        if (b.scrollWidth > b.clientWidth + 1)
          ra.push(`"${b.textContent.trim()}" bị cắt chữ`);
      });
      o.remove();
      return { ra: [...new Set(ra)].slice(0, 3) };
    });
    ghi(`hoc-sinh.html @ ${rong}px (máy tính) — nhãn trạng thái không tràn sang cột nghĩa`,
        wd.ra.length === 0, wd.ra.join(" · "));
    await pageHS.close();
    await ctx.close();
  }

  // ============================================================
  // LUỒNG THẬT TRONG TRÌNH DUYỆT — không chỉ đo bố cục
  // ============================================================
  // Ba thứ chỉ trình duyệt thật mới kiểm được: tải lại trang, mạng hỏng giữa
  // chừng, và service worker. jsdom không có cái nào trong ba cái đó.
  {
    // ---- 1. MẠNG HỎNG: không được hiện màn "không có gì phải ôn" ----
    // Đây là khuôn lỗi nguy hiểm nhất của cả web: lỗi đọc biến thành dữ liệu
    // rỗng, rồi dữ liệu rỗng được đọc thành "em rảnh, xong hết rồi".
    const ctxL = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctxL.addInitScript(GIA);
    await ctxL.addInitScript(`
      // Supabase giả PHIÊN BẢN HỎNG: mọi truy vấn trả về lỗi mạng.
      window.supabase = { createClient: () => {
        const q = {}; const self = () => q;
        ["select","eq","neq","in","is","not","gte","lte","gt","lt","or","filter","match",
         "contains","order","limit","range","insert","update","delete","upsert","single","maybeSingle"]
          .forEach(m => q[m] = self);
        q.then = r => Promise.resolve({ data: null, count: null,
          error: { code: "08006", message: "mang chap chon" } }).then(r);
        return { from: () => q, rpc: () => Promise.resolve({ data: null,
          error: { code: "08006", message: "mang chap chon" } }) };
      } };
    `);
    const pL = await ctxL.newPage();
    const loiJs = [];
    pL.on("pageerror", e => loiJs.push(String(e.message).slice(0, 140)));
    await pL.goto(goc + "hoc-sinh.html", { waitUntil: "load" });
    // ⚠️ CHỜ TỚI KHI CÓ, ĐỪNG NGỦ ĐẾM GIỜ.
    // Bản cũ ngủ cứng 1,5 giây rồi mới nhìn màn hình. Máy tôi kịp, máy chạy tự
    // động của GitHub chậm hơn nên chưa kịp — phép thử đỏ mà code chẳng sai gì.
    // Ngủ đếm giờ còn nguy theo chiều ngược lại: một hôm nào đó web hiện chậm
    // hơn thật thì phép thử vẫn xanh vì đã ngủ đủ lâu.
    // Nay chờ tối đa 15 giây, có dòng báo lỗi là đi tiếp ngay.
    await pL.waitForFunction(
      () => /Không tải được|chưa tải|thử lại|Thử lại|mạng/i.test(document.body.innerText),
      null, { timeout: 15000 }
    ).catch(() => {});          // hết giờ vẫn không có → để phần kiểm tra dưới báo đỏ
    const man = await pL.evaluate(() => document.body.innerText);
    const khoe = /Không tải được|chưa tải|thử lại|Thử lại|mạng/i.test(man);
    const noiDoi = /không có gì|Xong hết|đã hoàn thành|Chúc mừng/i.test(man)
                   && !/Không tải được|Thử lại/i.test(man);
    ghi("luồng: mạng hỏng thì BÁO LỖI, không báo 'xong hết rồi'",
        khoe && !noiDoi,
        noiDoi ? "màn hình báo đã xong trong khi thật ra là lỗi mạng"
               : "không thấy dòng nào nói cho em biết là chưa tải được");
    ghi("luồng: mạng hỏng không làm nổ trang (không có lỗi JS chưa bắt)",
        loiJs.length === 0, loiJs.slice(0, 2).join(" · "));
    await pL.close(); await ctxL.close();

    // ---- 2. BĂNG CẢNH BÁO BỀN VỮNG + nút Thử lại ----
    const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctxB.addInitScript(GIA);
    const pB = await ctxB.newPage();
    await pB.goto(goc + "hoc-sinh.html", { waitUntil: "load" });
    await pB.waitForTimeout(600);
    const bang = await pB.evaluate(() => {
      let daBam = 0;
      bangCanhBao("kt", "Chưa lưu được tiến độ — thử lại nhé", () => { daBam++; });
      const o = document.querySelector('[data-cb="kt"]');
      if (!o) return { co: false };
      const r = o.getBoundingClientRect();
      const nut = o.querySelector(".cb-btn");
      nut && nut.click();
      const conSau = !!document.querySelector('[data-cb="kt"]');
      // gọi lại lần nữa: phải THAY chứ không chồng thêm băng thứ hai
      bangCanhBao("kt", "Lần hai");
      bangCanhBao("kt", "Lần ba");
      const so = document.querySelectorAll('[data-cb="kt"]').length;
      xoaCanhBao("kt");
      return { co: true, rong: r.width, trongKhung: r.left >= -1 && r.right <= innerWidth + 1,
               daBam, conSau, so, hetSauKhiXoa: !document.querySelector('[data-cb="kt"]') };
    });
    ghi("luồng: băng cảnh báo hiện được, nằm gọn trong màn hình",
        bang.co && bang.trongKhung && bang.rong > 100,
        JSON.stringify(bang));
    ghi("luồng: nút Thử lại chạy đúng một lần và băng tự đóng sau khi bấm",
        bang.daBam === 1 && bang.conSau === false, JSON.stringify(bang));
    ghi("luồng: gọi lại cùng một cảnh báo thì THAY, không chồng thêm băng",
        bang.so === 1 && bang.hetSauKhiXoa === true, JSON.stringify(bang));
    await pB.close(); await ctxB.close();

    // ---- 3. TẢI LẠI TRANG: vẫn ở đúng màn hình đang xem ----
    const ctxR = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctxR.addInitScript(GIA);
    const pR = await ctxR.newPage();
    await pR.goto(goc + "hoc-sinh.html#progress", { waitUntil: "load" });
    await pR.waitForTimeout(900);
    const truoc = await pR.evaluate(() => location.hash + "|" +
      [...document.querySelectorAll("[id^='view-']")].filter(v => !v.classList.contains("hidden")).map(v => v.id).join(","));
    await pR.reload({ waitUntil: "load" });
    await pR.waitForTimeout(900);
    const sau = await pR.evaluate(() => location.hash + "|" +
      [...document.querySelectorAll("[id^='view-']")].filter(v => !v.classList.contains("hidden")).map(v => v.id).join(","));
    ghi("luồng: tải lại trang vẫn ở đúng màn hình đang xem",
        truoc === sau && /view-/.test(sau), `trước: ${truoc} · sau: ${sau}`);
    await pR.close(); await ctxR.close();

    // ---- 4. SERVICE WORKER: cài được và cache đủ vỏ ----
    // Bước install nay KHÔNG nuốt lỗi nữa, nên nếu thiếu một file vỏ thì lần cài
    // này phải THẤT BẠI (giữ nguyên cache cũ) chứ không âm thầm coi như xong.
    const ctxS = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctxS.addInitScript(GIA);
    const pS = await ctxS.newPage();
    await pS.goto(goc + "dang-nhap.html", { waitUntil: "load" });
    const sw = await pS.evaluate(async () => {
      if (!navigator.serviceWorker) return { boQua: "trình duyệt không có service worker" };
      try {
        const reg = await navigator.serviceWorker.register("service-worker.js");
        for (let i = 0; i < 60 && !navigator.serviceWorker.controller && !reg.active; i++)
          await new Promise(r => setTimeout(r, 100));
        const ten = await caches.keys();
        const c = ten.length ? await caches.open(ten[0]) : null;
        const co = c ? (await c.keys()).map(r => new URL(r.url).pathname.split("/").pop()) : [];
        return { ten, co };
      } catch (e) { return { loi: String(e.message || e) }; }
    });
    if (sw.boQua) ghi("luồng: service worker cache đủ vỏ ứng dụng", true, sw.boQua);
    else {
      const can = ["hoc-sinh.html", "admin.html", "style.css", "engine3.js", "common.js"];
      const thieu = can.filter(f => !(sw.co || []).includes(f));
      ghi("luồng: service worker cài được và cache đủ vỏ ứng dụng",
          !sw.loi && thieu.length === 0,
          sw.loi ? sw.loi : "thiếu trong cache: " + thieu.join(", "));
      ghi("luồng: tên cache đúng phiên bản đang khai trong service-worker.js",
          (sw.ten || []).some(t => t === CACHE_MONG_DOI),
          `cache thấy: ${JSON.stringify(sw.ten)} · mong đợi: ${CACHE_MONG_DOI}`);
    }
    await pS.close(); await ctxS.close();
  }

  // ============================================================
  // POP STICKER — CHẾ ĐỘ MÀU THEO ĐIỆN THOẠI (kế hoạch 17/11/2026, Task 1.2)
  // ============================================================
  // Em chưa từng bấm nút đổi màu thì web theo cài đặt máy. Đo ở 360px vì đây là
  // cỡ dễ vỡ nhất, và đổi chế độ không được làm thứ gì thò khỏi mép phải.
  for (const [cs, mongToi] of [["dark", true], ["light", false]]) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 },
      isMobile: true, hasTouch: true, colorScheme: cs });
    await ctx.addInitScript(GIA);
    await ctx.route("**/js/supabase.js", r =>
      r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const p = await ctx.newPage();
    await p.goto(goc + "hoc-sinh.html", { waitUntil: "load" });
    await p.waitForTimeout(500);
    const kq = await p.evaluate(() => {
      const w = document.documentElement.clientWidth, ra = [];
      document.querySelectorAll("body *").forEach(el => {
        const s = getComputedStyle(el);
        if (s.display === "none" || s.visibility === "hidden" || s.position === "fixed") return;
        const r = el.getBoundingClientRect();
        if (r.width && r.height && r.right > w + 1) ra.push(el.tagName.toLowerCase() + (el.id ? "#" + el.id : ""));
      });
      return { toi: !document.documentElement.classList.contains("light"), thoRa: [...new Set(ra)].slice(0, 5) };
    });
    ghi(`pop: máy ${mongToi ? "tối → web tối" : "sáng → web sáng"}`, kq.toi === mongToi,
        kq.toi === mongToi ? "" : `web đang ${kq.toi ? "tối" : "sáng"}`);
    ghi(`pop: máy ${mongToi ? "tối" : "sáng"} @360px — không phần tử nào thò khỏi mép phải`,
        kq.thoRa.length === 0, kq.thoRa.join(" · "));
    await ctx.close();
  }

  // ============================================================
  // POP STICKER — HAI TRANG ĐĂNG NHẬP (Task 5.4)
  // ============================================================
  // ⚠️ GIA có sẵn phiên học sinh + quản trị nên mở thẳng hai trang này là bị đẩy
  // sang hoc-sinh.html / admin.html. Ở đây XOÁ phiên trước khi trang chạy, để đo
  // đúng màn hình đăng nhập em và thầy/cô thật sự thấy.
  for (const [rong, cao] of [[360, 740], [375, 667], [390, 844], [412, 915], [1366, 768]]) {
    const dt = rong < 768;
    const ctx = await browser.newContext({ viewport: { width: rong, height: cao }, isMobile: dt, hasTouch: dt });
    await ctx.addInitScript(GIA);
    await ctx.addInitScript(() => { localStorage.removeItem("vocab_admin"); localStorage.removeItem("vocab_student"); });
    await ctx.route("**/js/supabase.js", r =>
      r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    for (const trang of ["dang-nhap.html", "admin-login.html"]) {
      const p = await ctx.newPage();
      const loiJs = []; p.on("pageerror", e => loiJs.push(String(e.message).slice(0, 100)));
      await p.goto(goc + trang, { waitUntil: "load" });
      await p.waitForTimeout(300);
      const kq = await p.evaluate(() => {
        const loi = [];
        if (!/dang-nhap|admin-login/.test(location.pathname)) return ["bị chuyển trang sang " + location.pathname];
        if (document.documentElement.scrollWidth > innerWidth + 1) loi.push("tràn ngang");
        const hien = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"; };
        document.querySelectorAll("input, select").forEach(i => {
          if (!hien(i)) return;
          const r = i.getBoundingClientRect();
          if (r.height < 44) loi.push(`#${i.id} cao ${Math.round(r.height)}px`);
          if (r.right > innerWidth + 1) loi.push(`#${i.id} tràn`);
          const nhan = i.labels && i.labels[0];
          if (!nhan || !hien(nhan)) loi.push(`#${i.id} không có nhãn hiển thị`);
          if (parseFloat(getComputedStyle(i).fontSize) < 16) loi.push(`#${i.id} chữ < 16px`);
        });
        const b = document.getElementById("loginBtn"), the = b && b.closest(".the-dn");
        if (!b || !the) loi.push("thiếu nút Đăng nhập trong thẻ .the-dn");
        else {
          const rb = b.getBoundingClientRect(), rt = the.getBoundingClientRect();
          if (rb.height < 48) loi.push(`nút Đăng nhập cao ${Math.round(rb.height)}px`);
          if (rb.width < rt.width - 2 * parseFloat(getComputedStyle(the).paddingLeft) - 8) loi.push("nút Đăng nhập không trải cả chiều ngang");
          if (rt.right > innerWidth + 1) loi.push("thẻ form tràn");
        }
        const logo = document.querySelector(".login-hero .logo");
        if (!logo || !logo.querySelector("svg")) loi.push("ô logo thiếu biểu tượng SVG");
        return loi;
      });
      if (loiJs.length) kq.push("lỗi JS: " + loiJs[0]);
      ghi(`pop: ${trang} @${rong}px — nhãn hiển thị, ô ≥44px chữ 16px, nút chính cả chiều ngang, không tràn`, !kq.length, kq.join(" · "));
      await p.close();
    }
    await ctx.close();
  }

  // ============================================================
  // POP STICKER — THANH ĐÁY TRANG HỌC SINH (Task 2.1)
  // ============================================================
  // Điện thoại: 3 tab dính đáy, đủ to để ngón cái chạm, và phần cuối trang không
  // bị thanh che (container chừa đệm đáy ≥ chiều cao thanh). Máy tính: thanh nằm trên.
  // Pop sticker 11/2026: thêm 412px (mốc "một hàng ba ô" của Tiến độ, Task 5.2)
  for (const [rong, cao] of [[360, 740], [390, 844], [412, 915], [1366, 768]]) {
    const dt = rong < 768;
    const ctx = await browser.newContext({ viewport: { width: rong, height: cao }, isMobile: dt, hasTouch: dt });
    await ctx.addInitScript(GIA);
    await ctx.route("**/js/supabase.js", r =>
      r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const p = await ctx.newPage();
    await p.goto(goc + "hoc-sinh.html", { waitUntil: "load" });
    await p.waitForTimeout(400);
    const kq = await p.evaluate(() => {
      const nav = document.querySelector(".topbar nav"), r = nav.getBoundingClientRect();
      const tab = [...nav.querySelectorAll("a")].map(a => a.getBoundingClientRect());
      const dem = parseFloat(getComputedStyle(document.querySelector(".container")).paddingBottom);
      return { fixed: getComputedStyle(nav).position === "fixed", day: Math.abs(r.bottom - innerHeight),
               cao: r.height, dem, nho: tab.filter(t => t.height < 44 || t.width < 64).length, so: tab.length };
    });
    if (dt) {
      ghi(`pop: thanh đáy @${rong}px — dính đáy màn hình`, kq.fixed && kq.day <= 1,
          `fixed:${kq.fixed} lệch đáy ${Math.round(kq.day)}px`);
      ghi(`pop: thanh đáy @${rong}px — 3 tab đủ to để chạm (≥44×64)`, kq.so === 3 && !kq.nho, `${kq.nho}/${kq.so} tab nhỏ`);
      ghi(`pop: thanh đáy @${rong}px — không che cuối trang`, kq.dem >= kq.cao,
          `đệm đáy ${kq.dem}px < thanh ${Math.round(kq.cao)}px`);
    } else {
      ghi(`pop: thanh đáy @${rong}px — máy tính để thanh ở trên`, !kq.fixed, "nav đang fixed");
      // tooltip (::after) của nút ⓘ sát mép phải từng đẩy trang rộng 1402px — phần
      // tử giả không nằm trong querySelectorAll nên phải đo scrollWidth cả trang
      const sw = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ghi(`pop: trang chủ @${rong}px — không tràn ngang`, sw <= 1, `thừa ${sw}px`);
    }
    // ---- Task 2.3: khối "việc hôm nay" thấy ngay, không phải cuộn ----
    // Kho giả trả rỗng nên vòng tròn bị ẩn; vẽ nó bằng chính hàm của trang với số
    // mẫu (24 từ, đã làm 10, 3 mục) + chuỗi 7 ngày, rồi đo.
    if (dt) {
      const k = await p.evaluate(() => {
        _homeAct = Object.assign({}, _homeAct, { streak: 7, duDuLieu: true, ngayChuoi: [], ngayRanh: new Set(), byDay: {} });
        veDauTrangChu(); veMucTieu({ need: 24, doneW: 10, soMuc: 3 });
        const day = document.querySelector(".topbar nav").getBoundingClientRect().top;
        const r = id => document.getElementById(id).getBoundingClientRect();
        // GIẤY & MỰC BƯỚC 2 — HỌC SINH: dải 7 ngày đã bỏ → phép "dải 7 ngày không tràn ngang"
        // viết lại thành "khối Hôm nay không tràn ngang" (khối giờ là thứ duy nhất trên đầu trang).
        const kh = document.getElementById("khoi-hom-nay");
        return { khoi: r("khoi-hom-nay").bottom, cta: r("cta-main").bottom, ctaCao: r("cta-main").height, day,
                 tran: kh.scrollWidth > kh.clientWidth + 1 || kh.getBoundingClientRect().right > innerWidth + 1 };
      });
      ghi(`pop: trang chủ @${rong}px — khối hôm nay + nút thấy ngay, không bị thanh đáy che`,
          k.khoi <= k.day && k.cta <= k.day && k.ctaCao >= 44,
          `khối đáy ${Math.round(k.khoi)} · nút đáy ${Math.round(k.cta)} (cao ${Math.round(k.ctaCao)}) · thanh đáy bắt đầu ${Math.round(k.day)}`);
      ghi(`giấy & mực bước 2: trang chủ @${rong}px — khối Hôm nay không tràn ngang`, !k.tran, "tràn");
      // ---- Task 2.4: thẻ bộ với tên dài + nhãn dài (Review Focus 1) ----
      const t = await p.evaluate(() => {
        const s = { id: "x", title: "CP.FT130 - AUG W1 — Từ vựng chủ đề môi trường và biến đổi khí hậu",
                    _deadline: addDaysStr(-12), _via: "personal" };
        const st = { total: 30, mastered: 0, learned: 9, due: 0, overdue: 0, maxOverdue: 0, pending: 0, unfinished: 21 };
        const bo = document.createElement("div");
        bo.className = "grid cols2"; bo.innerHTML = theBoHtml(s, st, todayStr());
        document.getElementById("sets-list").appendChild(bo);
        const the = bo.querySelector(".set-card"), r = the.getBoundingClientRect(), loi = [];
        // đợt 2: thẻ không rộng hơn khung danh sách (bóng sticker 3px được nằm trong lề trang)
        const khung = document.getElementById("sets-list").getBoundingClientRect();
        if (r.right > khung.right + 1) loi.push(`thẻ thò ${Math.round(r.right - khung.right)}px khỏi khung`);
        the.querySelectorAll("*").forEach(el => {
          const e = el.getBoundingClientRect();
          if (e.width && (e.right > r.right + 1 || e.left < r.left - 1)) loi.push((el.className.baseVal ?? el.className) + " tràn khung");
        });
        // GIẤY & MỰC BƯỚC 2: hàng nút .sc-acts (3 nút) → hàng đáy .sc-day (thanh + MỘT nút "Vào học"
        // bên phải). Luật giữ: nhãn không đè hàng đáy, nút ≥ 44px; thêm: nút nằm PHẢI thanh, cùng hàng.
        const day = the.querySelector(".sc-day").getBoundingClientRect();
        the.querySelectorAll(".badge").forEach(b => { if (b.getBoundingClientRect().bottom > day.top + 1) loi.push("nhãn đè nút"); });
        const nut = the.querySelectorAll(".sc-day button");
        if (nut.length !== 1) loi.push(nut.length + " nút ở hàng đáy");
        nut.forEach(b => { if (b.getBoundingClientRect().height < 44) loi.push("nút thấp " + Math.round(b.getBoundingClientRect().height)); });
        const bar = the.querySelector(".sc-bar").getBoundingClientRect(), n0 = nut[0]?.getBoundingClientRect();
        if (n0 && (n0.left < bar.right - 1 || n0.top > bar.bottom || n0.bottom < bar.top)) loi.push("nút không nằm bên phải thanh");
        if (!/Trễ hạn/.test(the.textContent)) loi.push("thiếu nhãn trễ hạn");
        bo.remove();
        return [...new Set(loi)].slice(0, 4);
      });
      ghi(`giấy & mực bước 2: thẻ bộ @${rong}px — tên dài + nhãn dài không tràn, nhãn không đè nút, MỘT nút ≥ 44px bên phải thanh`, !t.length, t.join(" · "));
      // ---- Task 3.1: đầu màn chi tiết bộ — tên dài, nhãn hạn, hai nút lớn bằng nhau ----
      const cb = await p.evaluate(() => {
        switchView("set");
        document.getElementById("set-title").textContent = "CP.FT130 - AUG W1 — Từ vựng chủ đề môi trường và biến đổi khí hậu";
        document.getElementById("set-han").innerHTML = nhanHanHtml({ _deadline: addDaysStr(-12) }, { total: 30, unfinished: 21 }, todayStr());
        veTienDoBo({ total: 30, unfinished: 21, mastered: 4 });
        const vs = document.getElementById("view-set"), w = document.documentElement.clientWidth, loi = [];
        vs.querySelectorAll("*").forEach(el => {
          const e = el.getBoundingClientRect();
          if (e.width && (e.right > w + 1 || e.left < -1)) loi.push((el.className.baseVal ?? el.className ?? el.tagName) + " tràn");
        });
        const [a, b] = [...vs.querySelectorAll(".hai-nut-lon > button")].map(x => x.getBoundingClientRect());
        if (Math.abs(a.width - b.width) > 1) loi.push(`hai nút lệch ${Math.round(a.width)}/${Math.round(b.width)}`);
        if (Math.abs(a.top - b.top) > 1) loi.push("hai nút không cùng hàng");
        if (a.height < 44 || b.height < 44) loi.push("nút thấp");
        const ve = vs.querySelector(".nut-ve").getBoundingClientRect();
        if (ve.width < 44 || Math.abs(ve.width - ve.height) > 1) loi.push(`nút về ${Math.round(ve.width)}×${Math.round(ve.height)}`);
        const han = document.getElementById("set-han").getBoundingClientRect();
        if (han.width && han.top > ve.bottom) loi.push("nhãn hạn rơi xuống dưới nút về");
        // luật PG 08/2026: ô tìm + nút ⓘ CÙNG MỘT HÀNG (spec §5)
        const ot = document.getElementById("set-search").getBoundingClientRect();
        const ng = vs.querySelector(".nut-tro-giup").getBoundingClientRect();
        if (ng.top >= ot.bottom - 1) loi.push("nút ⓘ rơi xuống dòng dưới ô tìm");
        if (document.documentElement.scrollWidth > w + 1) loi.push("trang tràn ngang");
        switchView("home");
        return [...new Set(loi)].slice(0, 4);
      });
      ghi(`pop: chi tiết bộ @${rong}px — tên dài không tràn, hai nút lớn bằng nhau cùng hàng`, !cb.length, cb.join(" · "));
    }
    {
      // ---- Task 3.2: dòng từ THẬT (dongTuHtml) — ô bậc nhớ vuông, không bị bóp ----
      const dt2 = await p.evaluate(async () => {
        switchView("set");
        const cfg = await loadConfig();
        const tu = (id, term, stage, nghia) => ({ id, term, phonetic: "/" + term + "/", _fodResults: [], _mark: null,
          _srs: stage == null ? null : { stage, next_review_date: addDaysStr(-2), interval_days: 3 },
          word_senses: [{ part_of_speech: "adj", definition: nghia, example_sentence: "It is " + term + ".", word_synonyms: [{ synonym_text: "durable" }] }] });
        const ws = [tu("a", "environmentally friendly", 4, "thân thiện với môi trường, không gây hại cho thiên nhiên"),
                    tu("b", "sustainable", 1, "bền vững"), tu("c", "habitat", null, "môi trường sống")];
        const bc = { cfg, oTrongBaiOn: new Map([["a", "today"]]), oXepHang: new Set(["b"]) };
        const khung = document.getElementById("set-words");
        khung.innerHTML = ws.map(w => dongTuHtml(w, bc)).join("");
        const w = document.documentElement.clientWidth, loi = [];
        khung.querySelectorAll(".word-row").forEach(r => {
          const c = r.querySelectorAll(".bac-chip");
          if (c.length !== 1) { loi.push(`${c.length} ô bậc`); return; }
          const b = c[0].getBoundingClientRect(), rr = r.getBoundingClientRect();
          if (Math.abs(b.width - b.height) > 1 || b.width < 30) loi.push(`ô bậc ${Math.round(b.width)}×${Math.round(b.height)}`);
          // ô bậc nằm bên PHẢI, ngang hàng với chữ của từ
          const term = r.querySelector(".term").getBoundingClientRect();
          if (b.left < term.right - 1 || b.top > term.bottom) loi.push("ô bậc không nằm bên phải từ");
          if (b.right > rr.right + 1) loi.push("ô bậc thò khỏi dòng");
          // B4 (10/12): Ưu tiên / Đã thuộc nằm trong menu ⋯; ngoài dòng chỉ còn MỘT nút ⋯ ≥ 44px
          const n = [...r.querySelectorAll(".w-nut > button")].map(x => x.getBoundingClientRect());
          if (n.length !== 1) loi.push(n.length + " nút ngoài menu");
          n.forEach(x => { if (x.height < 44 || x.width < 44) loi.push("nút ⋯ " + Math.round(x.width) + "×" + Math.round(x.height)); });
          const doc = r.querySelector(".nut-doc").getBoundingClientRect();
          if (doc.width < 40 || doc.height < 40) loi.push(`nút nghe ${Math.round(doc.width)}×${Math.round(doc.height)}`);
          r.querySelectorAll("*").forEach(el => { const e = el.getBoundingClientRect(); if (e.width && e.right > w + 1) loi.push((el.className.baseVal ?? el.className) + " tràn"); });
        });
        // máy tính: tiêu đề cột phải thẳng cột với ô bên dưới
        const hd = document.createElement("div"); hd.innerHTML = WORD_HEAD_S; khung.prepend(hd.firstElementChild);
        const r0 = khung.querySelector(".word-row"), h0 = khung.querySelector(".word-head-row");
        if (getComputedStyle(h0).display !== "none" && Math.abs(h0.children[1].getBoundingClientRect().left - r0.querySelector(".w-state").getBoundingClientRect().left) > 2)
          loi.push("tiêu đề cột Trạng thái lệch cột");
        khung.innerHTML = ""; switchView("home");
        return [...new Set(loi)].slice(0, 4);
      });
      ghi(`pop: ô bậc nhớ vuông, không bị bóp @${rong}px — dòng từ thật; một nút ⋯ ≥ 44px, nút nghe ≥ 40px`, !dt2.length, dt2.join(" · "));
      // ---- Dòng từ GỌN trên điện thoại: một dòng mẫu đủ thông tin ≤ 170px ----
      // Bộ 29 từ mà mỗi từ ~250px là cuộn 7 màn hình. Dòng mẫu có ĐỦ: từ + loa +
      // phiên âm, ô bậc, nhãn lịch ôn + nhãn trạng thái, nghĩa, câu ví dụ, thanh %
      // + lịch ôn, hai nút. Nhãn trạng thái nằm một hàng ngang bên trái; góc phải chỉ
      // còn ô bậc.
      // Pop sticker đợt 2: đo thêm ở 360px (máy nhỏ nhất — chỗ dòng cao nhất)
      if (rong === 360 || rong === 390) {
        const cao = await p.evaluate(async () => {
          switchView("set");
          const cfg = await loadConfig();
          const w = { id: "m", term: "sustainable", phonetic: "/səˈsteɪnəbl/", _fodResults: [false, true], _mark: null,
            _srs: { stage: 2, next_review_date: addDaysStr(3), interval_days: 3 },
            word_senses: [{ part_of_speech: "adj", definition: "bền vững", example_sentence: "The sustainable matters.", word_synonyms: [] }] };
          const khung = document.getElementById("set-words");
          khung.innerHTML = dongTuHtml(w, { cfg, oTrongBaiOn: new Map([["m", "today"]]), oXepHang: new Set() });
          const r = khung.querySelector(".word-row"), loi = [];
          const h = Math.round(r.getBoundingClientRect().height);
          const bac = r.querySelector(".w-bac").getBoundingClientRect(), st = r.querySelector(".w-state").getBoundingClientRect();
          const term = r.querySelector(".term").getBoundingClientRect(), ph = r.querySelector(".ph").getBoundingClientRect();
          if (st.left > term.left + 1) loi.push("nhãn trạng thái không nằm bên trái");
          const nhan = [...r.querySelectorAll(".w-state .badge")].map(b => b.getBoundingClientRect());
          if (nhan.length >= 2 && Math.abs(nhan[0].top - nhan[1].top) > 2) loi.push("nhãn trạng thái xếp dọc");
          if (st.top < bac.bottom - 1 && st.right > bac.left) loi.push("nhãn đè cột ô bậc");
          if (ph.top > term.bottom - 2) loi.push("phiên âm rơi xuống dòng dù vừa");
          // A12 (23/12): Lexend không có ɪ ʊ ʌ ʃ θ ː… nên mỗi máy mượn một phông khác cho các chữ đó.
          // Nới phiên âm thêm ~8% (0,5px mỗi chữ) = máy có phông mượn rộng hơn; hàng vẫn phải giữ nguyên.
          if (!document.fonts.check("16px Lexend") || ![...document.fonts].some(f => f.status === "loaded")) loi.push("chưa nạp được Lexend — đang đo nhầm phông");
          r.querySelector(".ph").style.letterSpacing = ".5px";
          if (r.querySelector(".ph").getBoundingClientRect().top > r.querySelector(".term").getBoundingClientRect().bottom - 2) loi.push("phông mượn cho phiên âm rộng hơn 8% là rớt dòng");
          r.querySelector(".ph").style.letterSpacing = "";
          // khi đỏ: in chiều cao từng phần để biết cắt chỗ nào
          const phan = [".w-head", ".w-state", ".w-body", ".w-meta", ".w-nut"].map(s => s + " " + Math.round(r.querySelector(s).getBoundingClientRect().height)).join(" ");
          khung.innerHTML = ""; switchView("home");
          return { h, loi, phan };
        });
        ghi(`pop: dòng từ @${rong}px — một từ đầy đủ ≤ 170px, nhãn một hàng bên trái`, cao.h <= 170 && !cao.loi.length,
            `cao ${cao.h}px (${cao.phan}) ` + cao.loi.join(" · "));
        // ĐỀ XUẤT B4: hai nút đã gom vào ⋯ nên dòng mẫu phải thấp hơn nhiều (trước ~190px)
        if (rong === 390) ghi("ĐỀ XUẤT B4: dòng từ @390px — cao ≤ 120px (trước ≥ 170px)", cao.h <= 120, `cao ${cao.h}px (${cao.phan})`);
      }
      // ---- Task 3.3: lưới dạng bài — MỘT cột < 768px, HAI cột từ 768px; thẻ khoá không bóng ----
      const mg = await p.evaluate(() => {
        switchView("modes");
        const o = document.getElementById("mode-buttons");
        o.innerHTML = `<div class="mode-sec"><div class="mode-grid g3">${Array.from({ length: 5 }, (_, i) => `
          <button class="mode-card${i === 4 ? " locked" : ""}"><span class="m-ico">${icon("pencil")}</span>
            <span class="m-name">Gõ từ theo đồng nghĩa</span>
            <span class="m-desc">Nhìn từ cùng nghĩa, em tự viết ra từ</span>
            <span class="m-status"><span class="badge">lượt 1/3 hôm nay</span></span></button>`).join("")}</div></div>`;
        const the = [...o.querySelectorAll(".mode-card")], r = the.map(x => x.getBoundingClientRect());
        const cot = new Set(r.map(x => Math.round(x.left))).size, loi = [];
        const mong = innerWidth < 768 ? 1 : 2;
        if (cot !== mong) loi.push(`${cot} cột, đúng ra ${mong}`);
        if (getComputedStyle(the[4]).boxShadow !== "none") loi.push("thẻ khoá vẫn có bóng");
        r.forEach(x => { if (x.right > document.documentElement.clientWidth + 1) loi.push("thẻ tràn"); if (x.height < 44) loi.push("thẻ thấp"); });
        o.innerHTML = ""; switchView("home");
        return [...new Set(loi)];
      });
      ghi(`pop: thẻ dạng bài @${rong}px — một cột trên điện thoại, hai cột máy tính, thẻ khoá không bóng`, !mg.length, mg.join(" · "));

      // ---- Task 4.2: câu trắc nghiệm đã trả lời SAI + câu gõ — vùng trả lời dính đáy ----
      // Dựng bằng đúng hàm vẽ thật (renderQuestion → answer). renderQuestion bị chặn
      // sau lần vẽ đầu để trạng thái "vừa trả lời sai" đứng yên mà đo.
      const lb = await p.evaluate(async () => {
        const loi = [], dt = innerWidth < 768;
        const mk = (id, t, d) => ({ id, term: t, phonetic: "", word_senses: [{ id: "s" + id, part_of_speech: "n", definition: d, word_synonyms: [] }] });
        const goc = renderQuestion;
        curBundle = { all: [mk("a1", "deforestation", "nạn phá rừng chặt cây trên diện rộng"), mk("a2", "pollution", "sự ô nhiễm"),
                            mk("a3", "emission", "khí thải"), mk("a4", "drought", "hạn hán kéo dài")] };
        const it = { kind: "meaning_mc", word_id: "a1", term: "deforestation", prompt: "deforestation (noun)", question_id: null,
                     options: ["sự ô nhiễm", "nạn phá rừng chặt cây trên diện rộng", "khí thải", "hạn hán kéo dài"], correct: 1 };
        curSession = { id: "ss-do", question_order: Array(12).fill(it), current_index: 3, mode: "meaning_mc", kind: "exercise", round_no: 1 };
        switchView("session"); renderQuestion(); renderQuestion = () => {};
        try {
          const ch = [...document.querySelectorAll(".choice")];
          ch.forEach((c, i) => { if (c.getBoundingClientRect().height < 48) loi.push(`phương án ${i + 1} cao ${Math.round(c.getBoundingClientRect().height)}px`); });
          await answer(it, 0);
          const z = document.getElementById("answer-zone");
          if (!z || !z.querySelector(".phan-hoi")) loi.push("không có phản hồi trong #answer-zone");
          else {
            if (dt && getComputedStyle(z).position !== "sticky") loi.push("#answer-zone không sticky");
            const nut = z.querySelector("#btn-next");
            if (!nut || nut.getBoundingClientRect().height < 44) loi.push("nút Tiếp thấp / thiếu");
            scrollTo(0, document.documentElement.scrollHeight);
            await new Promise(r => setTimeout(r, 60));
            const cuoi = [...document.querySelectorAll(".choice")].pop().getBoundingClientRect();
            if (cuoi.bottom > z.getBoundingClientRect().top + 1) loi.push("phương án cuối bị vùng trả lời che");
            if (z.getBoundingClientRect().bottom > innerHeight + 1) loi.push("vùng trả lời thò khỏi đáy màn hình");
          }
          if (document.documentElement.scrollWidth > innerWidth + 1) loi.push("tràn ngang");
          if (window._reviewProceed) window._reviewProceed();   // dừng đồng hồ 5s (renderQuestion đang bị chặn)
          // câu gõ: ô nhập nằm TRONG vùng dính đáy
          answering = false;
          const go = { kind: "cloze_type", word_id: "a1", term: "deforestation", question_id: null, answer: "deforestation",
                       prompt: "Large-scale ______ destroys the habitat of many animals.", hint: 13, first: "d" };
          curSession = { id: "ss-go", question_order: [go], current_index: 0, mode: "cloze_type", kind: "exercise", round_no: 1 };
          goc();
          const z2 = document.getElementById("answer-zone"), inp = document.getElementById("type-input");
          if (!z2 || !inp || !z2.contains(inp)) loi.push("#type-input không nằm trong #answer-zone");
          else if (dt && getComputedStyle(z2).position === "sticky") loi.push("vùng gõ còn dính đáy (22/11: dạng gõ nằm ngay dưới thẻ đề)");
          if (inp && parseFloat(getComputedStyle(inp).fontSize) < 16) loi.push("ô nhập chữ < 16px (iPhone tự phóng to)");
          const nop = document.getElementById("btn-check");
          if (nop && nop.getBoundingClientRect().height < 44) loi.push("nút Kiểm tra thấp");
        } finally {
          renderQuestion = goc; answering = false; curSession = null;
          document.getElementById("session-area").innerHTML = ""; switchView("home");
        }
        return [...new Set(loi)];
      });
      ghi(`pop: làm bài @${rong}px — phương án ≥48px, phản hồi sai dính đáy + ô gõ trong vùng trả lời (không dính đáy), không che phương án`, !lb.length, lb.join(" · "));

      // ---- Task 4.4: flashcard — thẻ to, hàng 4 nút dính đáy trong khung nhìn ----
      const fcq = await p.evaluate(async () => {
        const loi = [], dt = innerWidth < 768;
        const ws = ["renewable", "deforestation", "habitat"].map((t, i) => ({ id: "f" + i, term: t, phonetic: "/" + t + "/",
          word_senses: [{ part_of_speech: "adj", definition: "có thể tái tạo được, không bao giờ cạn", example_sentence: "Solar power is " + t + ".", word_synonyms: [] }] }));
        openFlashcardView({ words: ws, mode: "meaning", label: "Flashcard: Nghĩa — lượt 1", backTo: () => switchView("home") });
        try {
          for (const lat of [false, true]) {
            if (lat) fcFlip();
            const card = document.getElementById("fc-card").getBoundingClientRect();
            const hang = document.querySelector(".fc-nut"), nut = [...hang.querySelectorAll("button")].map(b => b.getBoundingClientRect());
            const mat = lat ? "mặt sau" : "mặt trước";
            if (card.right > innerWidth + 1 || card.left < -1) loi.push(mat + ": thẻ tràn ngang");
            if (dt && card.height < innerHeight * 0.55 - 1) loi.push(`${mat}: thẻ cao ${Math.round(card.height)}px < 55% khung`);
            if (nut.length !== 4) loi.push(nut.length + " nút");
            nut.forEach((r, i) => { if (r.height < 48) loi.push(`nút ${i + 1} cao ${Math.round(r.height)}px`); if (r.right > innerWidth + 1) loi.push(`nút ${i + 1} tràn`); });
            if (dt) {
              if (getComputedStyle(hang).position !== "sticky") loi.push("hàng nút không sticky");
              scrollTo(0, 0); await new Promise(r => setTimeout(r, 40));
              const h = hang.getBoundingClientRect();
              if (h.bottom > innerHeight + 1 || h.top < 0) loi.push(`${mat}: hàng nút ngoài khung nhìn (${Math.round(h.top)}–${Math.round(h.bottom)})`);
              if ([...hang.querySelectorAll(".keycap")].some(k => getComputedStyle(k).display !== "none")) loi.push("keycap còn hiện trên điện thoại");
            }
          }
          if (document.documentElement.scrollWidth > innerWidth + 1) loi.push("tràn ngang");
        } finally { switchView("home"); }
        return [...new Set(loi)];
      });
      ghi(`pop: flashcard @${rong}px — thẻ không tràn, cao ≥55% khung, hàng 4 nút ≥48px dính đáy`, !fcq.length, fcq.join(" · "));

      // ---- Task 5.1: Ôn tập — khối có việc tô đặc + bóng, khối trống phẳng; danh sách không tràn ----
      const on = await p.evaluate(async () => {
        const loi = [], dt = innerWidth < 768;
        const goc = { lay: layBuckets, rbs: reviewBucketStatus, gsa: getStudentActivity };
        const mkw = (id, t) => ({ id, term: t, phonetic: "/" + t + "/", _srs: { stage: 2, correct_days: 1 }, _fodResults: [], _todayAttempts: [],
          word_senses: [{ part_of_speech: "noun", definition: "nạn phá rừng chặt cây trên diện rộng để lấy đất canh tác", example_sentence: "Deforestation destroys habitats.", word_synonyms: [{ synonym_text: "clearing" }] }] });
        const bk = { od2: [mkw("a", "deforestation"), mkw("b", "internationalization")], od1: [], today: [mkw("c", "habitat")], hoanLai: [], cap: 50 };
        layBuckets = async () => bk;
        reviewBucketStatus = async () => ({ inProg: {}, done: {}, wrong: {} });
        getStudentActivity = async () => ({ todayWords: 0, todayWordIds: [] });
        try {
          await showReviewHub();
          // Viết lại 22/11 (trước: "khối có việc tô màu đặc + bóng sticker"): Giấy & Mực — ba mục là
          // ba THẺ TRUNG TÍNH không bóng; mức gấp chỉ nói bằng màu ô biểu tượng.
          const mau = c => { const d = document.createElement("div"); d.className = c; document.body.appendChild(d); const v = getComputedStyle(d).backgroundColor; d.remove(); return v; };
          const nenThe = mau("card"), chuThuong = getComputedStyle(document.body).color;
          document.querySelectorAll("#rh-khoi .rh-box").forEach(b => {
            const s = getComputedStyle(b), trong = b.classList.contains("trong");
            if (s.boxShadow !== "none") loi.push("khối còn bóng: " + s.boxShadow);
            if (parseFloat(s.borderTopWidth) > 1) loi.push("khối viền dày " + s.borderTopWidth);
            if (!trong && s.backgroundColor !== nenThe) loi.push("khối có việc không phải nền thẻ trung tính: " + s.backgroundColor);
            const ic = b.querySelector(".rh-ico");
            if (!trong && ic && getComputedStyle(ic).color === chuThuong) loi.push("ô biểu tượng không mang màu mức gấp");
            if (b.getBoundingClientRect().right > innerWidth + 1) loi.push("khối tràn ngang");
          });
          if (dt) document.querySelectorAll("#view-review-hub button").forEach(b => {
            const h = b.getBoundingClientRect().height;
            if (h && h < 44) loi.push(`nút "${b.textContent.trim().slice(0, 16)}" cao ${Math.round(h)}px`);
          });
          if (document.documentElement.scrollWidth > innerWidth + 1) {
            const ra = [...document.querySelectorAll("body *")].filter(el => el.getBoundingClientRect().right > innerWidth + 1);
            loi.push("hub tràn ngang: " + ra.slice(0, 3).map(el => el.tagName.toLowerCase() + "." + [...el.classList].join(".")).join(", "));
          }
          await openReviewList("od2");
          document.querySelectorAll("#review-list-body .word-row, #rl-head").forEach(r => {
            if (r.getBoundingClientRect().right > innerWidth + 1) loi.push("danh sách: phần tử tràn");
          });
          if (dt) document.querySelectorAll("#rl-head button").forEach(b => {
            if (b.getBoundingClientRect().height < 44) loi.push("nút đầu danh sách < 44px");
          });
          if (document.documentElement.scrollWidth > innerWidth + 1) loi.push("danh sách tràn ngang");
        } finally {
          layBuckets = goc.lay; reviewBucketStatus = goc.rbs; getStudentActivity = goc.gsa; curBuckets = null; switchView("home");
        }
        return [...new Set(loi)];
      });
      ghi(`giấy & mực: ôn tập @${rong}px — ba khối thẻ trung tính không bóng, màu mức ở biểu tượng, nút ≥44px, không tràn`, !on.length, on.join(" · "));

      // ---- Task 5.2: Tiến độ — ô chỉ số: một hàng ≥ 412px, 2 + 1 ở 360px, không tràn ----
      const td = await p.evaluate(async () => {
        const loi = [];
        // kho giả bên này trả rỗng → dựng 3 ô bằng đúng markup hàm vẽ thật sinh ra
        await showMyProgress().catch(() => {});
        const tiles = [...document.querySelectorAll("#pg-tiles .tile")];
        if (tiles.length !== 3) loi.push(tiles.length + " ô");
        const r = tiles.map(t => t.getBoundingClientRect());
        r.forEach((x, i) => { if (x.right > innerWidth + 1 || x.left < -1) loi.push(`ô ${i + 1} tràn`); });
        tiles.forEach((t, i) => { if (t.scrollWidth > t.clientWidth + 1) loi.push(`ô ${i + 1} chữ tràn khỏi ô`); });
        if (r.length === 3) {
          const hang = new Set(r.map(x => Math.round(x.top))).size;
          if (innerWidth >= 412 && hang !== 1) loi.push(`${hang} hàng ô ở ${innerWidth}px (đúng ra 1)`);
          if (innerWidth < 412 && hang !== 2) loi.push(`${hang} hàng ô ở ${innerWidth}px (đúng ra 2 + 1)`);
        }
        if (innerWidth < 768) document.querySelectorAll("#pg-chips .chip, #pg-search").forEach(c => {
          const h = c.getBoundingClientRect().height;
          if (h && h < 44) loi.push(`chip/ô tìm cao ${Math.round(h)}px`);
        });
        if (document.documentElement.scrollWidth > innerWidth + 1) loi.push("trang tràn ngang");
        switchView("home");
        return [...new Set(loi)];
      });
      ghi(`pop: ô chỉ số Tiến độ @${rong}px không tràn — một hàng ≥412px, 2 + 1 ở 360px, chip ≥44px`, !td.length, td.join(" · "));

      // ---- Pop sticker đợt 2: nút nhỏ ở Tiến độ ≥ 40px, cách nhau ≥ 8px; bộ lọc khoảng thời gian ≥ 40px ----
      const nutTd = await p.evaluate(async () => {
        const loi = [];
        await showMyProgress().catch(() => {});
        // kho giả rỗng → vẽ MỘT dòng từ bằng đúng hàm của trang (_dongTienDo gán trong renderMyProgress)
        const r = { id: "t1", set_id: "s", term: "accelerate", _pct: 40, _fc: null,
                    _agg: { correct: 3, wrong: 5, skipped: 0 }, _srs: { stage: 2, next_review_date: addDaysStr(3) },
                    word_senses: [{ definition: "tăng tốc, đẩy nhanh" }] };
        const body = document.getElementById("pg-body");
        body.innerHTML = _dongTienDo(r);
        const nut = [...body.querySelectorAll(".wl-act button:not(.w-menu *)")].map(b => b.getBoundingClientRect());
        if (nut.length < 2) loi.push(nut.length + " nút");
        nut.forEach(b => { if (b.width < 40 || b.height < 40) loi.push(`nút ${Math.round(b.width)}×${Math.round(b.height)}`); });
        for (let i = 1; i < nut.length; i++) if (nut[i].left - nut[i - 1].right < 7.5) loi.push(`hai nút cách ${Math.round(nut[i].left - nut[i - 1].right)}px`);
        body.querySelectorAll(".wl-act button:not(.w-menu *)").forEach(b => { if (!b.getAttribute("aria-label")) loi.push("nút biểu tượng thiếu aria-label"); });
        const pill = [...document.querySelectorAll("#pg-chart .act-pills button")];
        pill.forEach(b => { const h = b.getBoundingClientRect().height; if (h && h < 40) loi.push(`bộ lọc thời gian cao ${Math.round(h)}px`); });
        body.innerHTML = ""; switchView("home");
        return [...new Set(loi)];
      });
      ghi(`pop đợt 2: Tiến độ @${rong}px — nút dòng từ ≥ 40×40, cách ≥ 8px, có aria-label; bộ lọc thời gian ≥ 40px`, !nutTd.length, nutTd.join(" · "));

      // ---- Task 5.3: hộp thoại — điện thoại: tấm trượt bám đáy, rộng hết màn; máy tính: giữa, ≤ 520px ----
      const hop = await p.evaluate(async () => {
        const loi = [], dt = innerWidth < 768, cho = () => new Promise(r => setTimeout(r, 450));
        const doHop = ten => {
          const m = [...document.querySelectorAll(".modal")].pop();
          if (!m) return loi.push(ten + ": không có .modal");
          const r = m.getBoundingClientRect(), s = getComputedStyle(m);
          if (dt) {
            if (Math.abs(r.bottom - innerHeight) > 1) loi.push(`${ten}: không bám đáy (đáy ${Math.round(r.bottom)}/${innerHeight})`);
            if (r.left > 1 || r.right < innerWidth - 1) loi.push(`${ten}: không rộng hết màn (${Math.round(r.left)}–${Math.round(r.right)})`);
            if (parseFloat(s.borderTopLeftRadius) < 10 || parseFloat(s.borderBottomLeftRadius) > 0) loi.push(ten + ": bo góc không phải hai góc trên");
          } else {
            if (r.width > 521) loi.push(`${ten}: rộng ${Math.round(r.width)}px > 520`);
            if (Math.abs(r.left - (innerWidth - r.right)) > 2) loi.push(ten + ": không nằm giữa");
          }
          if (r.top < 0 || r.bottom > innerHeight + 1) loi.push(ten + ": thò khỏi khung nhìn");
          if (s.backgroundColor !== getComputedStyle(document.documentElement).getPropertyValue("--noi").trim() && s.backgroundColor === getComputedStyle(document.body).backgroundColor)
            loi.push(ten + ": nền trùng nền trang (không phải lớp nổi)");
          m.querySelectorAll("button").forEach(b => {
            if (dt && b.getBoundingClientRect().height < 44) loi.push(`${ten}: nút "${b.textContent.trim().slice(0, 14)}" < 44px`);
          });
        };
        try {
          openChangePw(); await cho(); doHop("đổi mật khẩu"); closeModal();
          const pr = confirmBox({ title: "Thoát bài?", message: "Tiến độ đã được lưu." }); await cho(); doHop("xác nhận");
          document.querySelector("#dlg-root [data-no]").click(); await pr;
          // toast — viết lại 22/11 (trước: "viên thuốc mực, chữ vàng"): Giấy & Mực — viên thuốc lớp
          // nổi (--noi), chữ thường (--text), bóng MỀM (có nhoè), chấm màu nhấn đầu dòng.
          toast("Đã lưu"); await cho();
          const t = document.getElementById("toast"), tr = t.getBoundingClientRect(), ts = getComputedStyle(t);
          if (parseFloat(ts.borderTopLeftRadius) < tr.height / 2 - 1) loi.push("toast không phải viên thuốc");
          const mau = document.createElement("i"); mau.style.cssText = "color:var(--text);background:var(--noi)"; document.body.appendChild(mau);
          if (ts.color !== getComputedStyle(mau).color) loi.push("toast chữ không phải chữ thường: " + ts.color);
          if (ts.backgroundColor !== getComputedStyle(mau).backgroundColor) loi.push("toast nền không phải lớp nổi: " + ts.backgroundColor);
          mau.remove();
          // bóng lớp nổi phải có nhoè (số đo thứ 3 > 0) — không phải bóng đặc lệch cứng
          const bong = (ts.boxShadow.match(/(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/) || []);
          if (ts.boxShadow === "none" || !(+bong[3] > 0)) loi.push("toast thiếu bóng mềm: " + ts.boxShadow);
          if (getComputedStyle(t, "::before").backgroundColor === "rgba(0, 0, 0, 0)") loi.push("toast thiếu chấm màu đầu dòng");
          if (tr.right > innerWidth + 1 || tr.left < -1) loi.push("toast tràn ngang");
          // băng cảnh báo: nút Thử lại ≥ 44px trên điện thoại, không tràn
          bangCanhBao("pop-do", "Chưa lưu được tiến độ — mạng đang chập chờn, em bấm thử lại nhé", () => {});
          const o = document.querySelector('[data-cb="pop-do"]');
          o.querySelectorAll("button").forEach(b => {
            const r = b.getBoundingClientRect();
            if (dt && r.height < 44) loi.push(`băng: nút cao ${Math.round(r.height)}px`);
            if (r.right > innerWidth + 1) loi.push("băng: nút tràn");
          });
          xoaCanhBao("pop-do");
        } finally { closeModal(); }
        return [...new Set(loi)];
      });
      ghi(`pop: hộp thoại @${rong}px — ${rong < 768 ? "bám đáy, rộng hết màn" : "giữa màn ≤ 520px"}; toast viên thuốc lớp nổi bóng mềm; nút ≥44px`, !hop.length, hop.join(" · "));
    }
    await ctx.close();
  }


  // ============================================================
  // HÀNG "CHỮ + NÚT" PHẢI XUỐNG DÒNG THEO KHUNG, KHÔNG THEO CỬA SỔ
  // ============================================================
  // ⚠️ CẢ BỘ KIỂM THỬ GIAO DIỆN CŨ CHỈ ĐO Ở 360-412px, tức là đo CỬA SỔ hẹp.
  // Nhưng lỗi PG chụp được 03/09/2026 xảy ra ở cửa sổ rộng 1250px: thẻ "Bộ từ cần
  // xử lý" nằm trong bố cục hai cột nên KHUNG của nó chỉ rộng ~600px, mà bản vá
  // cũ lại nằm trong @media (max-width: 620px) — media query đo cửa sổ, không đo
  // khung, nên nó không bao giờ chạy.
  //
  // Phép thử này đặt đúng đoạn HTML thật vào những cái KHUNG hẹp dần và đòi:
  //   • cột chữ không bị bóp dưới 200px (dưới mức đó là mỗi dòng vài từ),
  //   • không có gì tràn ra ngoài khung.
  // Cửa sổ luôn để RỘNG (1280px) để chứng minh nó không phụ thuộc media query.
  {
    const ctxK = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctxK.addInitScript(GIA);
    await ctxK.route("**/js/supabase.js", r =>
      r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const pK = await ctxK.newPage();
    await pK.goto(goc + "admin.html", { waitUntil: "load" });
    await pK.waitForTimeout(500);

    // Đúng cấu trúc DÒNG VIỆC hiện nay (Giấy & Mực bước 3, 22/11/2026): chấm mức ·
    // một câu dài · một nút + •••. Bản cũ là thẻ 3 nút trong ảnh PG gửi 03/09 — luật
    // "chữ trái + nút phải tự xuống dòng theo khung" vẫn y nguyên, chỉ đổi mẫu cho khớp.
    const MAU_AC = `
      <div class="viec-ds"><div class="viec-trong">
        <div class="ac-row" data-khoi="bo">
          <span class="cham-muc lv2"><i></i>Gấp</span>
          <span class="ac-main"><b>CP.FT130 - SEP W1</b> trễ hạn 4 ngày — 12 em chưa học hết
            <span class="muted">(Trang (8), Ngọc (5), Minh (3)…) · giao cho lớp CP.FT130</span></span>
          <span class="ac-act">
            <button class="btn-sm btn-ghost">Dời hạn</button>
            <button class="btn-icon btn-sm nut-menu">•••</button>
          </span></div>
      </div></div>`;

    // Các hàng "chữ + nút" khác trong web — cùng một luật, cùng một cái bẫy.
    const MAU_GIAO = `
      <div class="assign-row">
        <span class="who"><b>Lớp CP.FT130</b> — giao cả lớp, 12 em đang học bộ này</span>
        <span class="dl">hạn 12/09</span>
        <label><input type="checkbox"> đã xong</label>
        <a href="#">Xem chi tiết</a>
      </div>`;
    const MAU_TU = `
      <div class="w-row warn">
        <span class="wl-dot warn"></span>
        <button class="wl-main"><span class="wl-term">accelerate</span>
          <span class="wl-mean">tăng tốc, đẩy nhanh một quá trình nào đó</span></button>
        <span class="wl-tags"><span class="badge red">🚨 7 ngày</span><span class="badge">3/8</span></span>
        <span class="wl-bar"><div class="mem-bar"><i style="width:40%"></i></div></span>
        <span class="wl-act"><button class="btn-icon btn-sm">🔊</button>
          <button class="btn-icon btn-sm">⚡</button>
          <button class="btn-icon btn-sm ok">✓</button></span>
      </div>`;
    const BO_MAU = [["Bộ từ cần xử lý", MAU_AC, ".ac-main", ".ac-act", ".ac-row"],
                    ["dòng bộ đã giao", MAU_GIAO, ".who", "a", ".assign-row"],
                    ["dòng từ ở Tiến độ", MAU_TU, ".wl-main", ".wl-act", ".w-row"]];
    for (const [ten, MAU, selChu, selNut, selHang] of BO_MAU)
    for (const rongKhung of [1100, 820, 640, 520, 400, 330]) {
      const r = await pK.evaluate(({ html, w, sc, sn, sh }) => {
        const hop = document.createElement("div");
        hop.style.cssText = `width:${w}px;position:fixed;left:0;top:0;z-index:99999`;
        hop.innerHTML = html;
        document.body.appendChild(hop);
        const chu = hop.querySelector(sc);
        const nut = hop.querySelector(sn);
        const hang = hop.querySelector(sh);
        const kq = {
          chu: Math.round(chu.getBoundingClientRect().width),
          tran: Math.round(Math.max(0,
            (nut.getBoundingClientRect().right) - hang.getBoundingClientRect().right)),
          // chữ bị bóp tới mức mỗi dòng một từ thì chiều cao khối chữ vọt lên
          cao: Math.round(chu.getBoundingClientRect().height)
        };
        hop.remove();
        return kq;
      }, { html: MAU, w: rongKhung, sc: selChu, sn: selNut, sh: selHang });

      // Sàn 200px ở khung rộng; khung hẹp hơn 260px thì đòi ít nhất một nửa khung.
      const san = Math.min(200, Math.round(rongKhung * 0.45));
      ghi(`${ten} · khung ${rongKhung}px: cột chữ không bị bóp nát`,
          r.chu >= san && r.tran <= 1,
          `cột chữ chỉ còn ${r.chu}px (cần ≥ ${san})` + (r.tran > 1 ? ` · tràn ra ngoài ${r.tran}px` : ""));
    }
    await pK.close(); await ctxK.close();
  }


  // ============================================================
  // THANH TRÊN KHÔNG ĐƯỢC NUỐT MẤT MỘT TAB NÀO
  // ============================================================
  // ⚠️ PG chụp được 03/09/2026: cửa sổ rộng 1230px mà các tab co lại còn mỗi
  // biểu tượng, và tab "Tiến độ" BIẾN MẤT HẲN. Mất một lối vào tệ hơn nhiều so
  // với việc thanh phải xuống hai dòng — mà bản cũ chọn đúng cái tệ hơn, vì nó
  // để tab co (flex: 0 1 auto) để giữ thanh trong một dòng.
  //
  // Đo ở NHIỀU bề ngang, kể cả những bề ngang máy tính mà bộ cũ không hề chạm tới.
  {
    for (const rong of [1400, 1230, 1100, 980, 860]) {
      const ctxN = await browser.newContext({ viewport: { width: rong, height: 700 } });
      await ctxN.addInitScript(GIA);
      await ctxN.addInitScript(() => { try { localStorage.setItem("vocab_admin", "1"); } catch {} });
      await ctxN.route("**/js/supabase.js", r =>
        r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      const pN = await ctxN.newPage();
      await pN.goto(goc + "admin.html", { waitUntil: "load" });
      await pN.waitForTimeout(400);
      const r = await pN.evaluate(() => {
        const bar = document.querySelector(".topbar");
        const tabs = [...document.querySelectorAll(".topbar > nav > a, .topbar > nav > .nav-group > .nav-cha")];
        const bb = bar.getBoundingClientRect();
        return {
          so: tabs.length,
          hep: tabs.filter(a => a.getBoundingClientRect().width < 60)
                   .map(a => a.textContent.trim().slice(0, 12)),
          tran: tabs.filter(a => {
            const b = a.getBoundingClientRect();
            return b.right > bb.right + 1 || b.width === 0;
          }).map(a => a.textContent.trim().slice(0, 12))
        };
      });
      await pN.close(); await ctxN.close();
      ghi(`thanh trên ${rong}px: đủ tab, không tab nào bị bóp mất chữ`,
          r.so >= 4 && !r.hep.length && !r.tran.length,
          `${r.so} tab` + (r.hep.length ? ` · bị bóp còn dưới 60px: ${r.hep.join(", ")}` : "")
            + (r.tran.length ? ` · tràn/mất hẳn: ${r.tran.join(", ")}` : ""));
    }
  }

  // ============================================================
  // POP STICKER ĐỢT 2 — PHASE A: ĐO MÀU TÍNH TOÁN THẬT TRONG CHROME (18/11/2026)
  // ============================================================
  // Phép thử cũ chỉ đọc cặp token PHẲNG trong CSS (--red trên --card). Huy hiệu và chip bậc lại
  // dùng color-mix(): nền là màu PHA, chữ là màu pha — không đọc được từ nguồn. Ở đây dựng phần
  // tử thật, hỏi Chrome màu đã tính, ghép nền lên các lớp cha rồi đo tỉ lệ WCAG, cả sáng lẫn tối,
  // trên nền thẻ và nền trang. Cũng đo viền ô nhập/nút ghost (WCAG 1.4.11 ≥ 3:1).
  {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(GIA);
    await ctx.route("**/js/supabase.js", r =>
      r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const p = await ctx.newPage();
    await p.goto(goc + "hoc-sinh.html", { waitUntil: "load" });
    await p.waitForTimeout(500);
    const kq = await p.evaluate(() => {
      const st = document.createElement("style"); st.textContent = "*{transition:none!important;animation:none!important}";
      document.head.appendChild(st);
      const so = s => {
        let m = s.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/);
        if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : (m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4])];
        m = s.match(/^color\(srgb\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/);
        if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : (m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4])];
        return null;
      };
      const tren = (fg, bg) => [0, 1, 2].map(i => fg[i] * fg[3] + bg[i] * (1 - fg[3]));
      const nen = el => {
        const ch = []; for (let e = el; e; e = e.parentElement) { const c = so(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) ch.push(c); }
        let b = [255, 255, 255]; for (let i = ch.length - 1; i >= 0; i--) b = tren(ch[i], b); return b;
      };
      const L = c => { const k = c.map(v => v / 255).map(x => x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4)); return .2126 * k[0] + .7152 * k[1] + .0722 * k[2]; };
      const ti = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      const the = document.createElement("div"); the.className = "card"; the.style.cssText = "position:fixed;left:0;top:0;width:300px;z-index:9";
      const hopNoi = document.createElement("div"); hopNoi.className = "modal"; hopNoi.style.cssText = "position:fixed;left:0;top:300px;width:300px;z-index:9";
      const mauChu = ["badge green", "badge red", "badge orange", "badge blue", "bac-chip b1", "bac-chip b2", "bac-chip b3", "bac-chip b4", "bac-chip b5"];
      const mau = mauChu.map(c => `<span class="${c}">Chữ</span>`).join("") + '<input class="o-thu"><button class="btn-ghost nut-thu">ghost</button>';
      the.innerHTML = mau; hopNoi.innerHTML = '<input class="o-thu"><button class="btn-ghost nut-thu">ghost</button>';
      document.body.append(the, hopNoi);
      const trong = document.createElement("div"); trong.style.cssText = "position:fixed;left:0;top:500px;width:300px;z-index:9";
      trong.innerHTML = mauChu.map(c => `<span class="${c}">Chữ</span>`).join("") + '<input class="o-thu"><button class="btn-ghost nut-thu">ghost</button>';
      document.body.append(trong);
      const loi = [], dem = { chu: 0, vien: 0 }, thapNhat = {};
      for (const che of ["toi", "sang"]) {
        document.documentElement.classList.toggle("light", che === "sang");
        for (const [ten, goc] of [["thẻ", the], ["nền trang", trong]]) {
          goc.querySelectorAll(".badge, .bac-chip").forEach(el => {
            const f = so(getComputedStyle(el).color), b = nen(el);
            if (!f || !b) { loi.push(`${che} ${ten} .${el.className}: không đọc được màu`); return; }
            const t = ti(tren(f, b), b); dem.chu++;
            const k = che + " " + el.className.replace(/ /g, "."); thapNhat[k] = Math.min(thapNhat[k] || 99, t);
            if (t < 4.5) loi.push(`${che} ${ten} .${el.className.replace(/ /g, ".")} ${t.toFixed(2)}:1`);
          });
        }
        for (const [ten, goc] of [["thẻ", the], ["lớp nổi", hopNoi], ["nền trang", trong]]) {
          goc.querySelectorAll(".o-thu, .nut-thu").forEach(el => {
            const vien = so(getComputedStyle(el).borderTopColor), b = nen(goc);
            if (!vien) { loi.push(`${che} viền ${el.className} trên ${ten}: không đọc được màu (${getComputedStyle(el).borderTopColor})`); return; }
            const t = ti(tren(vien, b), b); dem.vien++;
            if (t < 3) loi.push(`${che} viền ${el.className} trên ${ten} ${t.toFixed(2)}:1 (<3)`);
          });
        }
      }
      document.documentElement.classList.remove("light");
      return { loi, dem };
    });
    ghi("pop đợt 2: huy hiệu + chip bậc đo màu TÍNH TOÁN thật (color-mix) ≥ 4.5:1, viền ô nhập/nút ghost ≥ 3:1, sáng+tối",
        !kq.loi.length && kq.dem.chu >= 36 && kq.dem.vien >= 12,
        kq.loi.slice(0, 6).join(" · ") + (kq.dem.chu < 36 || kq.dem.vien < 12 ? ` · mới đo ${kq.dem.chu} chữ / ${kq.dem.vien} viền` : ""));

    // RÀ SOÁT 2 · T1/T2 (21/11): chữ ĐỎ dùng thẳng var(--red) (nút Xóa, ✕ bỏ gán, .ctx-danger), chữ
    // .muted và số trên tab đang chọn của panel Giao thêm từ — đo trên MỌI bậc nền (trang, thẻ,
    // nút phụ, rãnh, lớp nổi), cả sáng lẫn tối. Spec màu đã duyệt đòi chữ ≥ 4.5:1.
    const kqT = await p.evaluate(() => {
      const so = s => { const m = s.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/);
        if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : (m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4])];
        const n = s.match(/^color\(srgb\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)(?:\s*\/\s*([\d.]+))?\s*\)$/);
        return n ? [n[1] * 255, n[2] * 255, n[3] * 255, n[4] === undefined ? 1 : +n[4]] : null; };
      const tren = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3]));
      const nen = el => { const ch = []; for (let e = el; e; e = e.parentElement) { const c = so(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) ch.push(c); }
        let b = [255, 255, 255]; for (let i = ch.length - 1; i >= 0; i--) b = tren(ch[i], b); return b; };
      const L = c => { const k = c.map(v => v / 255).map(x => x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4)); return .2126 * k[0] + .7152 * k[1] + .0722 * k[2]; };
      const ti = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      const goc = document.createElement("div"); goc.style.cssText = "position:fixed;left:0;top:0;width:340px;z-index:9;background:var(--bg)";
      goc.innerHTML = ["--bg", "--card", "--card2", "--bg2", "--noi"].map(v =>
        `<div style="background:var(${v})" data-nen="${v}"><a style="color:var(--red)">Xóa</a> <span class="muted">mờ</span></div>`).join("")
        + '<button class="gt-tab active"><span class="badge">12</span></button>';
      document.body.appendChild(goc);
      const loi = []; let dem = 0;
      for (const che of ["toi", "sang"]) {
        document.documentElement.classList.toggle("light", che === "sang");
        goc.querySelectorAll("a, .muted, .gt-tab .badge").forEach(el => {
          const f = so(getComputedStyle(el).color), b = nen(el); if (!f) return loi.push("không đọc được màu");
          const t = ti(tren(f, b), b); dem++;
          if (t < 4.5) loi.push(`${che} ${el.tagName === "A" ? "chữ đỏ" : el.className} trên ${el.closest("[data-nen]")?.dataset.nen || "tab chọn"} ${t.toFixed(2)}:1`);
        });
      }
      document.documentElement.classList.remove("light"); goc.remove();
      return { loi, dem };
    });
    ghi("rà soát 2 T1/T2: chữ đỏ, chữ mờ, số trên tab chọn ≥ 4.5:1 trên mọi bậc nền, sáng+tối",
        !kqT.loi.length && kqT.dem === 22, kqT.loi.slice(0, 6).join(" · ") + (kqT.dem !== 22 ? ` · đo ${kqT.dem}/22` : ""));

    // vòng focus 3px thật, nhấn nút nhích xuống 1px thật (Giấy & Mực — trước là "lún" chéo 2px,2px
    // của sticker), chỗ giữ icon tĩnh
    const kq2 = await p.evaluate(async () => {
      const loi = [];
      const b = document.createElement("button"); b.className = "btn-ghost"; b.textContent = "thử"; b.id = "tmp-nut";
      b.style.cssText = "position:fixed;left:20px;top:20px;z-index:99";
      document.body.appendChild(b);
      const sp = document.createElement("span"); sp.setAttribute("data-ic", "book"); sp.style.cssText = "position:fixed;left:100px;top:20px;font-size:20px";
      document.body.appendChild(sp);
      const rs = sp.getBoundingClientRect();
      if (Math.abs(rs.width - 23) > 1 || Math.abs(rs.height - 23) > 1) loi.push(`span[data-ic] rỗng cao ${rs.height}px rộng ${rs.width}px (cần 1.15em = 23px)`);
      sp.remove();
      return { loi, vi: b.getBoundingClientRect().toJSON() };
    });
    await p.keyboard.press("Shift");           // có thao tác bàn phím → focus() lập trình tính là focus-visible
    const ring = await p.evaluate(() => { const b = document.getElementById("tmp-nut"); b.focus(); const s = getComputedStyle(b); return { w: s.outlineWidth, st: s.outlineStyle, off: s.outlineOffset }; });
    if (ring.w !== "3px" || ring.st !== "solid") kq2.loi.push(`vòng focus ${ring.w} ${ring.st} (cần 3px solid — khối :focus-visible 2px cũ còn đè)`);
    await p.evaluate(() => document.getElementById("tmp-nut").blur());
    await p.close(); await ctx.close();
    // nhấn nút: đo ở khung máy tính — chuột thật mới bật :active (cảm ứng giả lập của điện thoại thì không)
    const ctxD = await browser.newContext({ viewport: { width: 1000, height: 700 } });
    await ctxD.addInitScript(GIA);
    await ctxD.route("**/js/supabase.js", r =>
      r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const pD = await ctxD.newPage();
    await pD.goto(goc + "hoc-sinh.html", { waitUntil: "load" });
    await pD.waitForTimeout(400);
    const vi = await pD.evaluate(() => {
      const b = document.createElement("button"); b.className = "btn-ghost"; b.textContent = "thử"; b.id = "tmp-nut";
      b.style.cssText = "position:fixed;left:20px;top:20px;z-index:99999"; document.body.appendChild(b);   // trên cả hộp hướng dẫn lần đầu
      return b.getBoundingClientRect().toJSON();
    });
    await pD.mouse.move(vi.x + 10, vi.y + 10);
    await pD.mouse.down(); await pD.waitForTimeout(350);
    const lun = await pD.evaluate(() => getComputedStyle(document.getElementById("tmp-nut")).transform);
    await pD.mouse.up();
    // Viết lại 22/11: Giấy & Mực nhấn chỉ nhích thẳng xuống 1px — không lệch ngang, không bóng
    if (lun !== "matrix(1, 0, 0, 1, 0, 1)") kq2.loi.push("nhấn nút không nhích translateY(1px): " + lun);
    await pD.close(); await ctxD.close();
    ghi("giấy & mực: vòng focus 3px có hiệu lực, nhấn nút nhích thẳng 1px (không lệch chéo), span[data-ic] giữ chỗ 1.15em", !kq2.loi.length, kq2.loi.join(" · "));
  }

  // ============================================================
  // GIẤY & MỰC (22/11/2026) — LUẬT HÌNH THỨC ĐO TRÊN MÀU / BÓNG TÍNH TOÁN THẬT TRONG CHROME
  // ============================================================
  // Thay ba phép "màu khu" (21/11: mỗi khu một màu, tab mang màu khu, viền khối tối ≥ 2.5:1) —
  // Pop sticker và "mỗi khu một màu" đã bỏ. Phép thay canh đúng luật của spec Giấy & Mực:
  //   (1) chữ thường/phụ ≥ 4.5:1 trên MỌI bậc nền;
  //   (2) trang chủ: nút chính khác hẳn khối chứa nó (giữ nguyên — PG từng báo nút bị chìm);
  //   (3) tab đang chọn: CÙNG một kiểu ở mọi khu (nền nhấn 14% + chữ nhấn), chữ ≥ 4.5:1;
  //   (4) không còn box-shadow lệch cứng zero-blur ở bất kỳ phần tử nào, mọi màn, sáng + tối;
  //   (5) mỗi màn tối đa MỘT nút nền màu nhấn (nút đậm duy nhất).
  // Bộ đọc màu dùng chung: Chrome trả color-mix() về dạng color(srgb …), phải đọc được cả hai.
  const DOC_MAU = `
    window.__so = s => {
      let m = s.match(/^rgba?\\(\\s*([\\d.]+)[,\\s]+([\\d.]+)[,\\s]+([\\d.]+)(?:[,\\s/]+([\\d.]+%?))?\\s*\\)$/);
      if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : (m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4])];
      m = s.match(/^color\\(srgb\\s+([-\\d.e]+)\\s+([-\\d.e]+)\\s+([-\\d.e]+)(?:\\s*\\/\\s*([\\d.]+%?))?\\s*\\)$/);
      if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : (m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4])];
      return null;
    };
    window.__tren = (fg, bg) => [0, 1, 2].map(i => fg[i] * fg[3] + bg[i] * (1 - fg[3]));
    window.__ti = (a, b) => { const L = c => { const k = c.slice(0, 3).map(v => v / 255).map(x => x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4)); return .2126 * k[0] + .7152 * k[1] + .0722 * k[2]; };
      const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    window.__mau = (prop, val) => { const d = document.createElement("i"); d.style[prop] = val; document.body.appendChild(d); const v = getComputedStyle(d)[prop]; d.remove(); return v; };
  `;
  // (1) chữ trên mọi bậc nền
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(GIA);
    await ctx.route("**/js/supabase.js", r =>
      r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const p = await ctx.newPage();
    await p.goto(goc + "hoc-sinh.html", { waitUntil: "load" });
    await p.waitForTimeout(500);
    await p.evaluate(DOC_MAU);
    const kq = await p.evaluate(() => {
      const so = window.__so, ti = window.__ti, tren = window.__tren;
      const NEN = ["bg", "card", "bg2", "card2", "noi"];
      const g = document.createElement("div"); g.style.cssText = "position:fixed;left:0;top:0;width:300px;z-index:9";
      g.innerHTML = NEN.map(k => `<div class="m-nen" data-k="${k}" style="background:var(--${k})"><b style="color:var(--text)">Chữ</b><span style="color:var(--muted)">phụ</span></div>`).join("")
        + '<div class="card" id="m-the">thẻ</div>';
      document.body.appendChild(g);
      const loi = [], dem = { chu: 0, vien: 0 };
      for (const che of ["toi", "sang"]) {
        document.documentElement.classList.toggle("light", che === "sang");
        g.querySelectorAll(".m-nen").forEach(n => {
          const b = so(getComputedStyle(n).backgroundColor);
          if (!b || b[3] < 1) { loi.push(`${che} --${n.dataset.k}: token chưa khai`); return; }
          n.querySelectorAll("b, span").forEach(c => {
            const t = ti(tren(so(getComputedStyle(c).color), b), b); dem.chu++;
            if (t < 4.5) loi.push(`${che} --${n.dataset.k} <${c.tagName.toLowerCase()}> ${t.toFixed(2)}:1`);
          });
        });
        // viền thẻ: đúng 1px (không còn viền sticker 2.5–3px)
        const w = parseFloat(getComputedStyle(g.querySelector("#m-the")).borderTopWidth); dem.vien++;
        if (w !== 1) loi.push(`${che} viền .card ${w}px (cần 1px)`);
      }
      document.documentElement.classList.remove("light"); g.remove();
      return { loi, dem };
    });
    ghi("giấy & mực: chữ thường + chữ phụ ≥ 4.5:1 trên MỌI bậc nền, viền thẻ 1px, sáng+tối",
        !kq.loi.length && kq.dem.chu === 20 && kq.dem.vien === 2,
        kq.loi.slice(0, 8).join(" · ") + ` · đo ${kq.dem.chu} chữ / ${kq.dem.vien} viền`);
    await p.close(); await ctx.close();
  }

  // (2) trang chủ thật: nút chính khác hẳn khối chứa nó (PG báo "Ôn tập hôm nay" bị chìm), ô ngày bỏ xanh lá
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(GIA);
    await ctx.route("**/js/supabase.js", r =>
      r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const p = await ctx.newPage();
    await p.goto(goc + "hoc-sinh.html", { waitUntil: "load" });
    await p.waitForTimeout(500);
    const kq = await p.evaluate(() => {
      const st = document.createElement("style"); st.textContent = "*{transition:none!important;animation:none!important}";
      document.head.appendChild(st);
      const so = s => {
        let m = s.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/);
        if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : (m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4])];
        m = s.match(/^color\(srgb\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/);
        if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : (m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4])];
        return null;
      };
      const tren = (fg, bg) => [0, 1, 2].map(i => fg[i] * fg[3] + bg[i] * (1 - fg[3]));
      const nen = el => {
        const ch = []; for (let e = el; e; e = e.parentElement) { const c = so(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) ch.push(c); }
        let b = [255, 255, 255]; for (let i = ch.length - 1; i >= 0; i--) b = tren(ch[i], b); return b;
      };
      const L = c => { const k = c.map(v => v / 255).map(x => x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4)); return .2126 * k[0] + .7152 * k[1] + .0722 * k[2]; };
      const ti = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      const loi = [], dem = { khoi: 0, chu: 0, o: 0 };
      const cta = document.querySelector("#khoi-hom-nay .cta-main"), khoi = document.querySelector("#khoi-hom-nay");
      // GIẤY & MỰC BƯỚC 2 — HỌC SINH: phần "ô ngày không xanh lá / có học ≠ ngày rảnh" canh dải 7
      // ngày — dải đã bỏ, nên thay bằng: trang chủ KHÔNG còn dải 7 ngày (đếm vào dem.o mỗi chế độ).
      if (!cta || !khoi) loi.push("không thấy #khoi-hom-nay .cta-main");
      else for (const che of ["toi", "sang"]) {
        document.documentElement.classList.toggle("light", che === "sang");
        const coDone = cta.classList.contains("done"), coViec = cta.classList.contains("co-viec");
        cta.classList.remove("done");   // phép đo 1 luôn ở trạng thái "còn việc", dù trang đang ở trạng thái nào
        const bk = nen(khoi), bc = so(getComputedStyle(cta).backgroundColor), fc = so(getComputedStyle(cta).color);
        const t1 = ti(bc, bk); dem.khoi++;
        if (bc[3] < 1 || t1 < 3) loi.push(`${che} nút chính / khối hôm nay ${t1.toFixed(2)}:1 (<3)`);
        const t2 = ti(fc, bc); dem.chu++;
        if (t2 < 4.5) loi.push(`${che} chữ nút chính ${t2.toFixed(2)}:1`);
        cta.classList.add("done"); cta.classList.remove("co-viec");
        const t3 = ti(so(getComputedStyle(cta).color), bk); dem.chu++;
        if (t3 < 4.5) loi.push(`${che} chữ 'xong hết' trên khối ${t3.toFixed(2)}:1`);
        cta.classList.toggle("done", coDone); cta.classList.toggle("co-viec", coViec);
        dem.o++;
        if (document.querySelector("#bay-ngay, .bay-ngay .ngay")) loi.push(`${che} trang chủ còn dải 7 ngày`);
      }
      document.documentElement.classList.remove("light");
      return { loi, dem };
    });
    ghi("giấy & mực: trang chủ — nút chính khác hẳn khối (≥3:1), chữ ≥ 4.5, không còn dải 7 ngày (bước 2), sáng+tối",
        !kq.loi.length && kq.dem.khoi === 2 && kq.dem.chu === 4 && kq.dem.o === 2,
        kq.loi.join(" · ") + ` · đo ${JSON.stringify(kq.dem)}`);
    await p.close(); await ctx.close();
  }

  // (3) tab đang chọn: một kiểu cho mọi khu, điện thoại (thanh dưới) + máy tính (thanh trên)
  {
    const loi = [], dem = { tab: 0 };
    for (const rong of [390, 1366]) {
      const ctx = await browser.newContext(rong < 768 ? { viewport: { width: rong, height: 800 }, isMobile: true, hasTouch: true } : { viewport: { width: rong, height: 800 } });
      await ctx.addInitScript(GIA);
      await ctx.route("**/js/supabase.js", r =>
        r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      const p = await ctx.newPage();
      await p.goto(goc + "hoc-sinh.html", { waitUntil: "load" });
      await p.waitForTimeout(500);
      await p.addStyleTag({ content: "*{transition:none!important;animation:none!important}" });
      await p.evaluate(DOC_MAU);
      for (const id of ["nav-home", "nav-review", "nav-progress"]) {
        await p.evaluate(i => document.getElementById(i).click(), id); await p.waitForTimeout(300);   // hộp hướng dẫn lần đầu chặn chuột thật
        for (const che of ["toi", "sang"]) {
          const r = await p.evaluate(([id, che]) => {
            document.documentElement.classList.toggle("light", che === "sang");
            const a = document.getElementById(id), cs = getComputedStyle(a);
            const mongNen = window.__mau("backgroundColor", "color-mix(in srgb, var(--accent) 14%, var(--card))");
            const mongChu = window.__mau("color", "var(--accent)");
            const b = window.__so(cs.backgroundColor), f = window.__so(cs.color);
            return { act: a.classList.contains("active"), nen: cs.backgroundColor, mongNen, chu: cs.color, mongChu,
                     ti: b && f ? window.__ti(f, b) : 0 };
          }, [id, che]);
          dem.tab++;
          if (!r.act) loi.push(`${rong}px ${che} ${id}: bấm mà không thành 'active'`);
          else {
            if (r.nen !== r.mongNen) loi.push(`${rong}px ${che} ${id}: nền ${r.nen}, cần nhấn 14% = ${r.mongNen}`);
            if (r.chu !== r.mongChu) loi.push(`${rong}px ${che} ${id}: chữ ${r.chu}, cần --accent = ${r.mongChu}`);
          }
          if (r.ti < 4.5) loi.push(`${rong}px ${che} ${id}: chữ ${r.ti.toFixed(2)}:1`);
        }
      }
      await p.evaluate(() => document.documentElement.classList.remove("light"));
      await p.close(); await ctx.close();
    }
    ghi("giấy & mực: tab đang chọn CÙNG một kiểu ở mọi khu (nền nhấn 14% + chữ nhấn), chữ ≥ 4.5, 390px + 1366px, sáng+tối",
        !loi.length && dem.tab === 12, loi.slice(0, 6).join(" · ") + ` · đo ${dem.tab} tab`);
  }

  // (4) + (5) đi qua các màn thật (kho giả rỗng) ở cả hai chế độ:
  //   (4) không phần tử nào có bóng lệch cứng zero-blur — gốc chính của "chóng mặt" (spec §Vì sao 1).
  //       Cho phép: bóng có nhoè (lớp nổi), viền giả 0 0 0 Npx (vòng/quầng), đường kẻ 0 ±1px 0.
  //   (5) tối đa MỘT nút nền màu nhấn đang hiện trên màn.
  {
    const MAN = [
      ["dang-nhap.html", null], ["admin-login.html", null],
      ["hoc-sinh.html", null], ["hoc-sinh.html", "showReviewHub()"], ["hoc-sinh.html", "showMyProgress()"],
      ["admin.html", null], ["admin.html", "showTab('classes')"], ["admin.html", "showTab('sets')"],
      ["admin.html", "showTab('bank')"], ["admin.html", "showTab('progress')"], ["admin.html", "showTab('settings')"]
    ];
    const loiBong = [], loiNut = [];
    let soPhanTu = 0;
    for (const rong of [390, 1366]) {
      const ctx = await browser.newContext(rong < 768 ? { viewport: { width: rong, height: 800 }, isMobile: true, hasTouch: true } : { viewport: { width: rong, height: 800 } });
      await ctx.addInitScript(GIA);
      await ctx.route("**/js/supabase.js", r =>
        r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      const p = await ctx.newPage();
      for (const [trang, js] of MAN) {
        await p.goto(goc + trang, { waitUntil: "load" });
        await p.waitForTimeout(450);
        if (js) { await p.evaluate(j => { try { return Promise.resolve(eval(j)).catch(() => {}); } catch (_) {} }, js); await p.waitForTimeout(450); }
        // hộp hướng dẫn lần đầu (nếu có) không tính là "màn"
        await p.evaluate(() => document.querySelectorAll(".modal-back").forEach(m => m.remove()));
        await p.evaluate(DOC_MAU);
        for (const che of ["toi", "sang"]) {
          const r = await p.evaluate(che => {
            document.documentElement.classList.toggle("light", che === "sang");
            const hien = el => { const b = el.getBoundingClientRect(); const s = getComputedStyle(el); return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
            const lop = s => { const out = []; let d = 0, cur = ""; for (const ch of s) { if (ch === "(") d++; if (ch === ")") d--; if (ch === "," && !d) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out.map(x => x.trim()); };
            const cung = [];
            let n = 0;
            for (const el of document.querySelectorAll("body *")) {
              const bs = getComputedStyle(el).boxShadow; n++;
              if (!bs || bs === "none") continue;
              for (const l of lop(bs)) {
                if (/inset/.test(l)) continue;
                const so = (l.replace(/(rgba?|color)\([^)]*\)/g, "").match(/-?[\d.]+px/g) || []).map(parseFloat);
                const [x = 0, y = 0, blur = 0] = so;
                const mauL = (l.match(/(rgba?|color)\([^)]*\)/) || [""])[0];
                const a = window.__so(mauL); if (a && a[3] === 0) continue;
                if (blur === 0 && (x !== 0 || Math.abs(y) >= 2))
                  cung.push((el.id ? "#" + el.id : el.tagName.toLowerCase() + "." + [...el.classList].slice(0, 2).join(".")) + " → " + l);
              }
            }
            const nhan = window.__mau("backgroundColor", "var(--accent-btn)");
            const dam = [...document.querySelectorAll("button, a, summary")].filter(b => hien(b) && getComputedStyle(b).backgroundColor === nhan)
              .map(b => (b.textContent || "").trim().replace(/\s+/g, " ").slice(0, 24));
            document.documentElement.classList.remove("light");
            return { cung: cung.slice(0, 3), dam, n };
          }, che);
          soPhanTu += r.n;
          const ten = `${rong}px ${che} ${trang}${js ? " " + js : ""}`;
          if (r.cung.length) loiBong.push(ten + ": " + r.cung.join(" | "));
          if (r.dam.length > 1) loiNut.push(`${ten}: ${r.dam.length} nút đậm (${r.dam.join(" · ")})`);
        }
      }
      await p.close(); await ctx.close();
    }
    ghi("giấy & mực: KHÔNG phần tử nào có bóng lệch cứng zero-blur — 11 màn × 390/1366px × sáng+tối",
        !loiBong.length && soPhanTu > 2000, loiBong.slice(0, 4).join(" · ") + ` · soi ${soPhanTu} phần tử`);
    ghi("giấy & mực: mỗi màn tối đa MỘT nút nền màu nhấn — 11 màn × 390/1366px × sáng+tối",
        !loiNut.length, loiNut.slice(0, 4).join(" · "));
  }

  // =====================================================================
  // TỔNG QUAN BẢNG TIN — 22/11
  // =====================================================================
  // (1) Chữ quản trị to lên trên MỌI tab: nhãn phụ ≥ 13px, chữ bảng/danh sách
  //     (td, th, .ac-main, .rowlink) ≥ 14px. Đo cỡ chữ THẬT trình duyệt tính ra.
  //     Không tính: số đếm chuông, phím tắt, nút ⓘ, mũi tên ▾, chữ SVG biểu đồ,
  //     chữ % trong thanh mức nhớ — dấu hiệu/hình, không phải chữ để đọc.
  // (2) Thanh trên: đang HIỆN tối đa 3 điều khiển ngoài tab (tìm · chuông · tài
  //     khoản); mở menu tài khoản thấy Cài đặt · đổi nền · Đăng xuất.
  // (3) Tổng quan: Việc cần làm + Lịch sử học gập sẵn.
  {
    const TAB = [null, "classes", "sets", "bank", "progress", "settings"];
    const loiChu = [], loiTb = [], loiGap = [];
    let soChu = 0;
    for (const rong of [390, 1366]) {
      const ctx = await browser.newContext(rong < 768 ? { viewport: { width: rong, height: 800 }, isMobile: true, hasTouch: true } : { viewport: { width: rong, height: 800 } });
      await ctx.addInitScript(GIA);
      await ctx.route("**/js/supabase.js", r =>
        r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      const p = await ctx.newPage();
      await p.goto(goc + "admin.html", { waitUntil: "load" });
      await p.waitForTimeout(500);
      await p.evaluate(() => document.querySelectorAll(".modal-back").forEach(m => m.remove()));
      for (const tab of TAB) {
        if (tab) { await p.evaluate(t => { try { showTab(t); } catch (_) {} }, tab); await p.waitForTimeout(400); }
        const r = await p.evaluate(() => {
          const BO = ".bell-count, .phim-tat, .info-dot, .nav-caret, svg, .membar span";
          const nho = []; let n = 0;
          for (const el of document.querySelectorAll("body *")) {
            if (![...el.childNodes].some(x => x.nodeType === 3 && x.textContent.trim())) continue;
            if (el.closest(BO)) continue;
            const b = el.getBoundingClientRect(), cs = getComputedStyle(el);
            if (!b.width || !b.height || cs.visibility === "hidden" || el.closest(".hidden, [hidden]")) continue;
            n++;
            const co = parseFloat(cs.fontSize), san = el.matches("td, th, .ac-main, .rowlink") ? 14 : 13;
            if (co < san - 0.05) nho.push(`${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/)[0] : ""} ${co.toFixed(1)}px "${el.textContent.trim().slice(0, 18)}"`);
          }
          return { nho: [...new Set(nho)].slice(0, 4), n };
        });
        soChu += r.n;
        if (r.nho.length) loiChu.push(`${rong}px ${tab || "overview"}: ${r.nho.join(" | ")}`);
      }
      // (2) thanh trên — đếm điều khiển ĐANG HIỆN ngoài nav và ngoài menu/khung nổi
      await p.evaluate(() => showTab("overview")); await p.waitForTimeout(300);
      const tb = await p.evaluate(() => {
        const hien = e => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
        const dk = [...document.querySelectorAll(".topbar button, .topbar summary, .topbar a, .topbar input")]
          .filter(e => hien(e) && !e.closest("nav, .bell-panel, .tai-khoan > .tb-phai"));
        const tk = document.getElementById("tai-khoan");
        tk.open = true;
        const menu = [...tk.querySelectorAll(".tb-phai button")].filter(hien).map(b => (b.textContent || "").trim() || b.getAttribute("aria-label") || "");
        tk.open = false;
        const gap = ["ov-lichsu"].filter(id => document.getElementById(id)?.open);
        // Việc cần làm: thẻ không gập, nhưng chỉ HIỆN tối đa 3 dòng việc tới khi bấm "Xem cả N việc"
        const dongHien = [...document.querySelectorAll("#action-center > :not(.viec-xem-het):not(.viec-them)")].filter(hien).length;
        if (dongHien > 3) gap.push(`hiện ${dongHien} dòng việc (tối đa 3)`);
        return { dk: dk.map(e => e.getAttribute("aria-label") || e.textContent.trim().slice(0, 14)), menu, gap };
      });
      if (tb.dk.length > 3) loiTb.push(`${rong}px: ${tb.dk.length} điều khiển (${tb.dk.join(" · ")})`);
      if (!(tb.menu.length === 3 && /Cài đặt/.test(tb.menu[0]) && /nền/i.test(tb.menu[1]) && /Đăng xuất/.test(tb.menu[2])))
        loiTb.push(`${rong}px: menu tài khoản hiện [${tb.menu.join(" · ")}]`);
      if (tb.gap.length) loiGap.push(`${rong}px: ${tb.gap.join(", ")} đang mở sẵn`);
      await p.close(); await ctx.close();
    }
    ghi("bảng tin: cỡ chữ quản trị — nhãn ≥ 13px, bảng/danh sách ≥ 14px, 6 tab × 390/1366px",
        !loiChu.length && soChu > 300, loiChu.slice(0, 4).join(" · ") + ` · đo ${soChu} chữ`);
    ghi("bảng tin: thanh trên ≤ 3 điều khiển ngoài tab; menu tài khoản có Cài đặt · đổi nền · Đăng xuất (390/1366px)",
        !loiTb.length, loiTb.join(" · "));
    ghi("bảng tin: Lịch sử học gập sẵn, Việc cần làm hiện ≤ 3 dòng khi vào Tổng quan (390/1366px)", !loiGap.length, loiGap.join(" · "));
  }
  // Thẻ Việc cần làm: nền nhạt theo mức (đỏ / cam / xanh) — chữ thường, chữ phụ, chữ mức Gấp/Nên làm
  // và chữ trong nút ghost vẫn ≥ 4.5:1 trên đúng nền thẻ trình duyệt tính ra, cả sáng lẫn tối.
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 800 } });
    await ctx.addInitScript(GIA);
    await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const p = await ctx.newPage();
    await p.goto(goc + "admin.html", { waitUntil: "load" });
    await p.waitForTimeout(500);
    await p.evaluate(DOC_MAU);
    const loi = await p.evaluate(() => {
      const so = window.__so, ti = window.__ti, tren = window.__tren, out = [];
      const hop = document.getElementById("ov-viec");
      for (const che of ["toi", "sang"]) {
        document.documentElement.classList.toggle("light", che === "sang");
        for (const muc of ["co-gap", "co-nen", "rong"]) {
          ["co-gap", "co-nen", "rong"].forEach(c => hop.classList.toggle(c, c === muc));
          const nen = so(getComputedStyle(hop).backgroundColor);
          const CHU = { "chữ": "var(--text)", "chữ phụ": "var(--muted)", "Gấp": "var(--red)", "Nên làm": "var(--orange)", "Ổn": "var(--green)" };
          for (const [ten, v] of Object.entries(CHU)) {
            const c = so(window.__mau("color", v));
            const r = ti(tren(c, nen), nen);
            if (r < 4.5) out.push(`${che} ${muc} ${ten} ${r.toFixed(2)}`);
          }
        }
      }
      document.documentElement.classList.remove("light");
      return out;
    });
    ghi("bảng tin: thẻ Việc cần làm — chữ / chữ phụ / chữ mức ≥ 4.5:1 trên nền đỏ·cam·xanh nhạt, sáng+tối", !loi.length, loi.join(" · "));
    await ctx.close();
  }

  // đăng nhập: Enter ở ô TÊN (không chỉ ô mật khẩu) gửi form; lỗi hiện tại chỗ, role=alert, aria-invalid
  for (const [trang, ten] of [["dang-nhap.html", "đăng nhập học sinh"], ["admin-login.html", "đăng nhập quản trị"]]) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(GIA);
    await ctx.addInitScript(() => { localStorage.removeItem("vocab_admin"); localStorage.removeItem("vocab_student"); });
    await ctx.route("**/js/supabase.js", r =>
      r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const p = await ctx.newPage();
    await p.goto(goc + trang, { waitUntil: "load" });
    await p.waitForTimeout(300);
    const loi = [];
    const dau = trang === "dang-nhap.html" ? "#username" : "#password";
    await p.focus(dau);
    await p.keyboard.press("Enter");        // để trống → phải báo lỗi tại chỗ (chứng tỏ Enter ở ô ĐẦU cũng gửi form)
    await p.waitForTimeout(150);
    const r1 = await p.evaluate(() => {
      const e = document.getElementById("dn-loi"), b = document.getElementById("loginBtn"), rb = b.getBoundingClientRect(), re = e.getBoundingClientRect();
      return { chu: e.textContent.trim(), role: e.getAttribute("role"), hien: re.height > 0, duoiNut: re.top >= rb.bottom - 1,
               invalid: [...document.querySelectorAll("[aria-invalid=true]")].map(i => i.id) };
    });
    if (!r1.chu) loi.push("Enter ở ô đầu không gửi form / không báo lỗi tại chỗ");
    if (r1.role !== "alert") loi.push("vùng lỗi không phải role=alert");
    if (!r1.hien || !r1.duoiNut) loi.push("lỗi không hiện ngay dưới nút");
    if (!r1.invalid.length) loi.push("ô sai không có aria-invalid");
    await p.keyboard.type("a");              // gõ lại → lỗi tự xoá
    await p.waitForTimeout(100);
    const r2 = await p.evaluate(() => ({ chu: document.getElementById("dn-loi").textContent.trim(), inv: document.querySelectorAll("[aria-invalid=true]").length }));
    if (r2.chu || r2.inv) loi.push("gõ lại mà lỗi/aria-invalid không xoá");
    ghi(`pop đợt 2: ${ten} — <form>: Enter báo lỗi tại chỗ (role=alert, dưới nút, aria-invalid), gõ lại thì xoá`, !loi.length, loi.join(" · "));
    await p.close(); await ctx.close();
  }

  // ============================================================
  // POP STICKER ĐỢT 2 — PHASE B: màn làm bài · flashcard (Chrome thật)
  // ============================================================
  // Đo bằng màu TÍNH TOÁN thật và cử chỉ chạm THẬT (touchscreen / CDP), không soi chuỗi CSS.
  {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(GIA);
    await ctx.route("**/js/supabase.js", r =>
      r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const p = await ctx.newPage();
    await p.goto(goc + "hoc-sinh.html", { waitUntil: "load" });
    await p.waitForTimeout(500);
    // 1) phương án bị làm mờ + chữ "Đúng rồi!": ≥ 4.5:1 cả sáng lẫn tối, không opacity
    const kq = await p.evaluate(async () => {
      closeModal();   // hộp hướng dẫn lần đầu đang che màn — chạm thật sẽ rơi vào nó
      const st = document.createElement("style"); st.textContent = "*{transition:none!important;animation:none!important}";
      document.head.appendChild(st);
      const so = s => {
        let m = s.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/);
        if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : (m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4])];
        m = s.match(/^color\(srgb\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/);
        if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : (m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4])];
        return null;
      };
      const tren = (fg, bg) => [0, 1, 2].map(i => fg[i] * fg[3] + bg[i] * (1 - fg[3]));
      const nen = el => {
        const ch = []; for (let e = el; e; e = e.parentElement) { const c = so(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) ch.push(c); }
        let b = [255, 255, 255]; for (let i = ch.length - 1; i >= 0; i--) b = tren(ch[i], b); return b;
      };
      const L = c => { const k = c.map(v => v / 255).map(x => x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4)); return .2126 * k[0] + .7152 * k[1] + .0722 * k[2]; };
      const ti = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      const doTP = el => { const f = so(getComputedStyle(el).color), b = nen(el); return f ? ti(tren(f, b), b) : 0; };
      const mk = (id, t, d) => ({ id, term: t, phonetic: "", word_senses: [{ id: "s" + id, part_of_speech: "n", definition: d, word_synonyms: [] }] });
      curBundle = { all: [mk("b1", "habitat", "môi trường sống"), mk("b2", "drought", "hạn hán"), mk("b3", "emission", "khí thải"), mk("b4", "pollution", "sự ô nhiễm")] };
      const it = { kind: "meaning_mc", word_id: "b1", term: "habitat", prompt: "habitat (noun)", question_id: null,
                   options: ["môi trường sống", "hạn hán", "khí thải", "sự ô nhiễm"], correct: 0 };
      curSession = { id: "ss-b", question_order: Array(12).fill(it), current_index: 3, mode: "meaning_mc", kind: "exercise", round_no: 1 };
      window.__goc = renderQuestion; window.__it = it;
      switchView("session"); renderQuestion = () => {};
      const loi = [], dem = { mo: 0 };
      for (const che of ["toi", "sang"]) {
        document.documentElement.classList.toggle("light", che === "sang");
        answering = false; curSession.current_index = 3; __goc();
        await answer(it, 2);
        document.querySelectorAll(".choice").forEach((b, k) => {
          if (b.classList.contains("correct") || b.classList.contains("wrong")) return;
          if (parseFloat(getComputedStyle(b).opacity) < 1) loi.push(`${che} phương án ${k + 1} còn opacity ${getComputedStyle(b).opacity}`);
          for (const el of [b.querySelector(".ch-chu"), b.querySelector(".ch-nghia")]) {
            if (!el) { loi.push(`${che} phương án ${k + 1} thiếu chữ / nghĩa`); continue; }
            const t = doTP(el); dem.mo++;
            if (t < 4.5) loi.push(`${che} phương án mờ ${k + 1} .${el.className} ${t.toFixed(2)}:1`);
          }
        });
        if (window._reviewProceed) window._reviewProceed();
        answering = false; curSession.current_index = 3; __goc();
        await answer(it, 0);
        const ph = document.querySelector("#answer-zone .phan-hoi.dung .ph-tieu-de");
        if (!ph) loi.push(che + ": không có 'Đúng rồi!'");
        else if (doTP(ph) < 4.5) loi.push(`${che} 'Đúng rồi!' ${doTP(ph).toFixed(2)}:1`);
        await new Promise(r => setTimeout(r, 760));
      }
      document.documentElement.classList.remove("light");
      return { loi, dem };
    });
    ghi("pop đợt 2: phương án bị làm mờ (chữ + nghĩa) và 'Đúng rồi!' ≥ 4.5:1 màu tính toán thật, không opacity, sáng+tối",
        !kq.loi.length && kq.dem.mo >= 8, kq.loi.slice(0, 6).join(" · ") + (kq.dem.mo < 8 ? ` · mới đo ${kq.dem.mo} chữ` : ""));

    // 2) đồng hồ 5s: CHẠM THẬT vào đề bài → dừng hẳn, đổi lời nhắc, không tự sang câu;
    //    khung phiên: đầu trang ẩn; vùng trả lời có trần nửa khung nhìn
    await p.evaluate(async () => {
      window.__ids = new Set(); window.__ve = 0;
      const si = window.setInterval, ci = window.clearInterval;
      window.setInterval = (f, t) => { const id = si(f, t); __ids.add(id); return id; };
      window.clearInterval = id => { __ids.delete(id); ci(id); };
      renderQuestion = () => { __ve++; };
      answering = false; curSession.current_index = 3; __goc();
      await answer(__it, 2);
      scrollTo(0, 0);
    });
    const de = await p.evaluate(() => document.querySelector(".the-de").getBoundingClientRect().toJSON());
    const loiHG = [];
    if (!(await p.evaluate(() => __ids.size === 1))) loiHG.push("sai mà không bật đồng hồ");
    await p.touchscreen.tap(de.x + de.width / 2, de.y + 16);
    await p.waitForTimeout(1300);
    const hg = await p.evaluate(() => {
      const z = document.getElementById("answer-zone");
      return { ids: __ids.size, ve: __ve, dem: (document.querySelector(".ph-dem") || {}).textContent || "",
               tiep: !!document.getElementById("btn-next"), dau: getComputedStyle(document.querySelector(".topbar")).display,
               tran: parseFloat(getComputedStyle(z).maxHeight), cao: innerHeight };
    });
    if (hg.ids) loiHG.push("chạm vào màn bài mà đồng hồ vẫn chạy");
    if (hg.ve) loiHG.push("đã chạm mà vẫn tự sang câu");
    if (!/bấm Tiếp/.test(hg.dem)) loiHG.push("chữ đếm ngược không đổi thành lời nhắc: " + hg.dem);
    if (!hg.tiep) loiHG.push("mất nút Tiếp");
    if (hg.dau !== "none") loiHG.push("trong phiên đầu trang (logo + tài khoản) vẫn hiện");
    if (!(hg.tran <= hg.cao * 0.5 + 1)) loiHG.push(`#answer-zone không có trần nửa khung nhìn (max-height ${hg.tran}px / ${hg.cao}px)`);
    await p.evaluate(() => { if (window._reviewProceed) window._reviewProceed(); document.getElementById("session-area").innerHTML = ""; switchView("home"); });
    ghi("pop đợt 2: chạm thật vào màn bài → đồng hồ 5s dừng hẳn + lời nhắc bấm Tiếp; đầu trang ẩn; vùng trả lời ≤ 50dvh @360px",
        !loiHG.length, loiHG.join(" · "));

    // 3) flashcard: touch-action pan-y pinch-zoom, và vuốt NGANG thật (CDP) vẫn chuyển thẻ
    await p.evaluate(() => {
      const ws = ["renewable", "deforestation", "habitat"].map((t, i) => ({ id: "fb" + i, term: t, phonetic: "/" + t + "/",
        word_senses: [{ part_of_speech: "adj", definition: "nghĩa " + t, example_sentence: "", word_synonyms: [] }] }));
      openFlashcardView({ words: ws, mode: "meaning", label: "Nghĩa — lượt 1", backTo: () => switchView("home") });
      scrollTo(0, 0);
    });
    const the = await p.evaluate(() => ({ ta: getComputedStyle(document.getElementById("fc-card")).touchAction,
      r: document.getElementById("fc-card").getBoundingClientRect().toJSON() }));
    const loiFC = [];
    if (the.ta !== "pan-y pinch-zoom") loiFC.push("touch-action của thẻ: " + the.ta);
    const cdp = await ctx.newCDPSession(p);
    const y = the.r.y + Math.min(the.r.height / 2, 200), x0 = the.r.x + the.r.width * 0.8;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x0, y }] });
    for (let i = 1; i <= 6; i++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x0 - i * 25, y }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await p.waitForTimeout(250);
    const idx = await p.evaluate(() => fc.index);
    if (idx !== 1) loiFC.push(`vuốt trái thật không sang thẻ sau (index ${idx})`);
    await p.evaluate(() => switchView("home"));
    ghi("pop đợt 2: flashcard touch-action pan-y pinch-zoom — vuốt ngang thật (CDP) vẫn chuyển thẻ @360px", !loiFC.length, loiFC.join(" · "));
    await p.close(); await ctx.close();
  }

  // ============================================================
  // TRANG EM GỌN + CHUYỂN ĐỘNG — 22/11
  // ============================================================
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(GIA);
    await ctx.route("**/js/supabase.js", r =>
      r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const p = await ctx.newPage();
    await p.goto(goc + "hoc-sinh.html", { waitUntil: "load" });
    await p.waitForTimeout(500);
    await p.evaluate(() => closeModal());
    // 1) ô gõ nằm SÁT thẻ đề khi bàn phím đóng; bàn phím mở (khung nhìn thấp) vẫn không bị che
    const dungGo = () => p.evaluate(async () => {
      const go = { kind: "cloze_type", word_id: "a1", term: "deforestation", question_id: null, answer: "deforestation",
                   prompt: "Large-scale ______ destroys the habitat of many animals.", hint: 13, first: "d" };
      curSession = { id: "ss-g", question_order: [go], current_index: 0, mode: "cloze_type", kind: "exercise", round_no: 1 };
      switchView("session"); renderQuestion();
      await new Promise(r => setTimeout(r, 400));
      const z = document.getElementById("answer-zone"), de = document.querySelector("#session-area .the-de, #session-area .card");
      return { gap: z.getBoundingClientRect().top - de.getBoundingClientRect().bottom, pos: getComputedStyle(z).position };
    });
    const g = await dungGo(), loiGo = [];
    if (g.pos === "sticky") loiGo.push("vùng gõ còn sticky");
    if (!(g.gap >= 0 && g.gap <= 48)) loiGo.push(`ô gõ cách thẻ đề ${Math.round(g.gap)}px (phải ≤48)`);
    // bàn phím ảo thường ăn ~45% chiều cao: thu khung nhìn rồi focus ô nhập, ô phải còn nằm trọn trong khung
    await p.setViewportSize({ width: 390, height: 440 });
    await p.waitForTimeout(150);
    const kb = await p.evaluate(() => {
      const inp = document.getElementById("type-input"), nut = document.getElementById("btn-check");
      inp.focus(); inp.scrollIntoView({ block: "nearest" });
      const r = inp.getBoundingClientRect(), n = nut.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, nutBottom: n.bottom, cao: innerHeight };
    });
    if (kb.top < 0 || kb.bottom > kb.cao || kb.nutBottom > kb.cao) loiGo.push(`bàn phím mở: ô gõ bị che (${Math.round(kb.top)}–${Math.round(kb.bottom)} / ${kb.cao}px)`);
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate(() => { document.getElementById("session-area").innerHTML = ""; curSession = null; switchView("home"); });
    ghi("trang em 22/11: dạng GÕ — ô trả lời sát thẻ đề (≤48px) khi bàn phím đóng, không bị che khi khung nhìn thấp @390px", !loiGo.length, loiGo.join(" · "));

    // 2) chọn dạng bài: đúng một thẻ nổi, 8 dòng gọn, không tràn ngang, dòng cao ≥44px
    const dm = await p.evaluate(() => {
      const loi = [];
      const dang = (k, extra) => Object.assign({ inProgress: null, completedToday: 0, completedTotal: 0 }, extra || {});
      switchView("modes");
      const o = document.getElementById("mode-buttons");
      const mk = (cls, i) => `<button class="${cls}"><span class="m-ico">${icon("pencil")}</span><span class="m-name">Dạng ${i}</span>
        <span class="m-desc">Mô tả một dòng cho dạng ${i}</span><span class="m-status"><span class="badge">lượt 1/3 hôm nay</span></span></button>`;
      o.innerHTML = `<div class="mode-sec"><div class="mode-card primary noi"><span class="m-ico">${icon("pencil")}</span><span class="m-name">Nổi</span>
        <span class="m-desc">mô tả</span><span class="m-status"><span class="badge">lượt 1/3</span></span><button class="btn-sun m-nut">Làm dạng này</button></div></div>
        <div class="mode-sec"><div class="mode-ds">${Array.from({ length: 8 }, (_, i) => mk("mode-dong" + (i === 7 ? " locked" : ""), i)).join("")}</div></div>`;
      const dong = [...o.querySelectorAll(".mode-dong")].map(e => e.getBoundingClientRect());
      const noi = o.querySelector(".noi").getBoundingClientRect();
      if (dong.some(r => r.height < 44)) loi.push("dòng gọn thấp hơn 44px");
      if (dong.some(r => r.height >= noi.height)) loi.push("dòng gọn không gọn hơn thẻ nổi");
      if ([...dong, noi].some(r => r.right > document.documentElement.clientWidth + 1)) loi.push("tràn ngang");
      if (getComputedStyle(o.querySelector(".noi")).borderTopColor === getComputedStyle(o.querySelector(".mode-dong")).borderTopColor)
        loi.push("thẻ nổi không có viền nhấn khác dòng gọn");
      if (o.querySelectorAll(".btn-sun").length !== 1) loi.push("nhiều hơn một nút chính");
      o.innerHTML = ""; switchView("home");
      return loi;
    });
    ghi("trang em 22/11: chọn dạng bài — thẻ nổi có viền nhấn + nút chính, dòng gọn ≥44px thấp hơn thẻ nổi, không tràn @390px", !dm.length, dm.join(" · "));

    // 3) chuyển động: thời lượng ≤250ms, flashcard không 3D, ✓ scale .8→1 + fade, tắt hết khi reduced-motion
    const doCD = () => p.evaluate(() => {
      const loi = [], ms = v => Math.max(0, ...String(v).split(",").map(x => x.trim().endsWith("ms") ? parseFloat(x) : parseFloat(x) * 1000));
      // flashcard: mở thẻ và lật; keyframe + thẻ KHÔNG được có rotate/perspective/preserve-3d
      const ws = ["renewable"].map((t, i) => ({ id: "m" + i, term: t, phonetic: "", word_senses: [{ part_of_speech: "adj", definition: "x", example_sentence: "", word_synonyms: [] }] }));
      openFlashcardView({ words: ws, mode: "meaning", label: "t", backTo: () => switchView("home") });
      fc._anim = true; renderFlashcard();
      const th = document.getElementById("fc-card"), cs = getComputedStyle(th);
      if (cs.transform !== "none" || cs.transformStyle === "preserve-3d" || cs.perspective !== "none") loi.push("flashcard có transform/3D: " + cs.transform);
      const nhan = [];
      for (const sh of document.styleSheets) {
        let rs; try { rs = sh.cssRules; } catch { continue; }   // sheet khác nguồn (font) không đọc được — bỏ qua
        for (const r of rs) if (r.type === CSSRule.KEYFRAMES_RULE && r.name === "fc-flip-in") nhan.push(r.cssText);
      }
      if (!nhan.length || /rotate|perspective|3d/i.test(nhan.join(""))) loi.push("keyframe lật thẻ còn xoay/3D");
      const dur = { fc: ms(cs.animationDuration), bar: ms(getComputedStyle(document.querySelector(".progress-line div")).transitionDuration) };
      const man = document.getElementById("view-flashcard");
      dur.man = ms(getComputedStyle(man).animationDuration);
      const tick = (() => { const i = document.createElement("span"); i.className = "ic"; const w = document.createElement("div"); w.className = "phan-hoi dung";
        const t = document.createElement("p"); t.className = "ph-tieu-de"; t.appendChild(i); w.appendChild(t); document.body.appendChild(w);
        const d = ms(getComputedStyle(i).animationDuration), n = getComputedStyle(i).animationName; w.remove(); return { d, n }; })();
      dur.tick = tick.d;
      return { loi, dur, tickTen: tick.n, animThe: cs.animationName, animMan: getComputedStyle(man).animationName,
               barTr: getComputedStyle(document.querySelector(".progress-line div")).transitionProperty };
    });
    const cd = await doCD(), loiCD = [...cd.loi];
    for (const [k, v] of Object.entries(cd.dur)) if (v > 250) loiCD.push(`${k} ${v}ms > 250ms`);
    if (cd.dur.tick > 180 || cd.dur.fc > 180) loiCD.push("✓ hoặc lật thẻ > 180ms");
    if (cd.dur.man !== 120) loiCD.push("màn mới phải fade 120ms, đang " + cd.dur.man);
    if (cd.tickTen !== "tick-hien") loiCD.push("✓ đúng chưa có animation tick-hien");
    if (cd.animThe === "none") loiCD.push("flashcard lật không có crossfade");
    ghi("trang em 22/11: chuyển động ≤250ms — ✓ ≤180ms, flashcard crossfade không 3D, màn mới 120ms, thanh tiến độ width ≤250ms", !loiCD.length, loiCD.join(" · "));
    // reduced-motion: mọi animation + transition mới phải tắt hẳn
    await p.emulateMedia({ reducedMotion: "reduce" });
    const rm = await p.evaluate(() => {
      const loi = [], th = document.getElementById("fc-card");
      const i = document.createElement("span"); i.className = "ic"; const w = document.createElement("div"); w.className = "phan-hoi dung";
      const t = document.createElement("p"); t.className = "ph-tieu-de"; t.appendChild(i); w.appendChild(t); document.body.appendChild(w);
      if (getComputedStyle(th).animationName !== "none") loi.push("flashcard còn animation");
      if (getComputedStyle(document.getElementById("view-flashcard")).animationName !== "none") loi.push("màn mới còn animation");
      if (getComputedStyle(i).animationName !== "none") loi.push("✓ còn animation");
      const tr = parseFloat(getComputedStyle(document.querySelector(".progress-line div")).transitionDuration);
      if (tr > 0.001) loi.push("thanh tiến độ còn transition " + tr + "s");
      w.remove();
      return loi;
    });
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await p.evaluate(() => switchView("home"));
    ghi("trang em 22/11: reduced-motion tắt mọi animation/transition mới (✓, màn mới, flashcard, thanh tiến độ)", !rm.length, rm.join(" · "));
    await p.close(); await ctx.close();
  }
  // máy tính: trong phiên ẩn logo + nút tài khoản, "Trang chủ" không tô như đang chọn
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript(GIA);
    await ctx.route("**/js/supabase.js", r =>
      r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const p = await ctx.newPage();
    await p.goto(goc + "hoc-sinh.html", { waitUntil: "load" });
    await p.waitForTimeout(400);
    const d = await p.evaluate(() => {
      const st = document.createElement("style"); st.textContent = "*{transition:none!important}";   // đọc màu cuối, không phải giữa hiệu ứng
      document.head.appendChild(st);
      switchView("session");
      const cs = s => getComputedStyle(document.querySelector(s));
      const r = { brand: cs(".topbar .brand").display, tk: cs("#tai-khoan").display, nav: cs(".topbar nav").display,
                  home: cs("#nav-home").backgroundColor };
      switchView("home");
      r.homeNgoai = cs("#nav-home").backgroundColor;
      return r;
    });
    const loi = [];
    if (d.brand !== "none" || d.tk !== "none") loi.push(`logo ${d.brand} / tài khoản ${d.tk} vẫn hiện trong phiên`);
    if (d.nav === "none") loi.push("máy tính mất hàng tab — không còn đường thoát");
    if (d.home !== "rgba(0, 0, 0, 0)") loi.push("'Trang chủ' vẫn tô như đang chọn: " + d.home);
    if (d.homeNgoai === "rgba(0, 0, 0, 0)") loi.push("ngoài phiên 'Trang chủ' mất tô (sửa quá tay)");
    ghi("pop đợt 2: phiên làm bài @1280px — ẩn logo + tài khoản, giữ tab nhưng không tô 'Trang chủ'", !loi.length, loi.join(" · "));
    await p.close(); await ctx.close();
  }

  // ============================================================
  // ĐỢT RÀ SOÁT 2 — 21/11 (docs/ra-soat/2026-11-21-ra-soat-dot-2.md) — quản trị @360px
  // ============================================================
  // Kho giả CÓ DỮ LIỆU (bỏ qua bộ lọc — chỉ cần đủ dòng để vẽ), vì kho rỗng ở GIA
  // không vẽ ra bảng học sinh / chip lớp nên không đo được.
  {
    const KHO = { classes: [{ id: "c1", name: "Lớp 8A1", sort_order: 0, level: "5.5" }],
      students: [{ id: "s1", display_name: "Nguyễn Thị Thuỳ Trang", username: "trang01", class_id: "c1", is_active: true, level: "5.5", sort_order: 0 },
                 { id: "s2", display_name: "Trần Bảo Ngọc", username: "ngoc02", class_id: "c1", is_active: true, level: null, sort_order: 1 }] };
    const GIA_CO = `window.supabase = { createClient: () => {
      const KHO = ${JSON.stringify(KHO)};
      const tu = t => { const q = {}; const self = () => q;
        ["select","eq","neq","in","is","not","gte","lte","gt","lt","or","filter","match","contains","order","limit",
         "range","insert","update","delete","upsert","single","maybeSingle"].forEach(m => q[m] = self);
        q.then = r => Promise.resolve({ data: (KHO[t] || []).map(x => ({ ...x })), count: (KHO[t] || []).length, error: null }).then(r);
        return q; };
      return { from: tu, rpc: () => Promise.resolve({ data: null, error: { code: "PGRST202", message: "Could not find the function" } }) };
    } };`;
    // chữ đang chọn trong <select> có lọt vừa phần ruột (trừ đệm + mũi tên) không
    const DO_SELECT = `s => { const cs = getComputedStyle(s), cv = document.createElement("canvas").getContext("2d"); cv.font = cs.font;
      const chu = cv.measureText(s.selectedOptions[0].textContent.trim()).width;
      return { chu: Math.round(chu), ruot: Math.round(s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) }; }`;
    for (const theme of ["light", "dark"]) {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, colorScheme: theme });
      await ctx.addInitScript(GIA); await ctx.addInitScript(GIA_CO);
      await ctx.addInitScript(`localStorage.setItem("vocab_theme", "${theme}")`);
      await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      const p = await ctx.newPage();
      await p.goto(goc + "admin.html", { waitUntil: "load" });
      await p.waitForTimeout(500);
      if (theme === "light") {
        // ô Level của từng em: trước đây bị bóp còn 41px, "5.5" mất chữ. Từ A5 ô Level ở điện thoại nằm trong menu •••.
        await p.evaluate(() => showTab("classes")); await p.waitForTimeout(500);
        await p.evaluate(() => document.querySelector("#cls-cards tr[data-stu] button[aria-label='Việc khác']")?.click());
        await p.waitForTimeout(100);
        const lv = await p.evaluate(`[...document.querySelectorAll("#hs-menu select")].map(${DO_SELECT})`);
        await p.evaluate(() => closeMenuHS());
        const hong = lv.filter(x => x.chu > x.ruot + 1);
        ghi("rà soát 2 B2: ô Level trong bảng học sinh @360px đọc được đủ chữ", lv.length > 0 && !hong.length,
            !lv.length ? "không thấy ô Level nào (kho giả không vẽ bảng?)" : hong.map(x => `chữ ${x.chu}px > ruột ${x.ruot}px`).join(" · "));
        // ô sắp xếp "Theo lớp" ở Tiến độ: bị nhãn "Ẩn lớp chưa hoạt động" bóp còn ~53px
        await p.evaluate(() => showTab("progress")); await p.waitForTimeout(500);
        const so = await p.evaluate(`(${DO_SELECT})(document.getElementById("pg-cls-sort"))`);
        const ngang = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        ghi("rà soát 2 B3: ô sắp xếp 'Theo lớp' (Tiến độ) @360px không cắt chữ, không tràn", so.chu <= so.ruot + 1 && ngang <= 0,
            `chữ ${so.chu}px · ruột ${so.ruot}px · tràn ngang ${ngang}px`);
        // xem trước nhập hàng loạt: nhãn đỏ dài không được tràn khỏi thẻ
        await p.evaluate(() => { showTab("setdetail", { noLoad: true });
          document.getElementById("bulk-input").value = "zebra | noun | ngựa vằn\n> | câu không có chỗ trống nào cả\nhỏng";
          previewBulkImport(); });
        await p.waitForTimeout(200);
        const bd = await p.evaluate(() => [...document.querySelectorAll(".badge")].filter(b => b.offsetParent)
          .map(b => { const the = b.closest(".card") || document.body; return { t: b.textContent.trim().slice(0, 30), r: Math.round(b.getBoundingClientRect().right), max: Math.round(the.getBoundingClientRect().right) }; })
          .filter(x => x.r > x.max + 1));
        ghi("rà soát 2 B4: xem trước nhập hàng loạt @360px — nhãn dài xuống dòng, không tràn khỏi thẻ", !bd.length,
            bd.map(x => `«${x.t}» r=${x.r} > ${x.max}`).join(" · "));
      }
      // số em trên chip lớp ĐANG CHỌN: chữ trắng trên nền gần trắng (1.34:1) — sót từ thời chip chọn tô đặc
      await p.evaluate(() => showTab("classes")); await p.waitForTimeout(500);
      const cr = await p.evaluate(() => {
        const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const rgba = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
        const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
        const tron = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3]));
        const chip = document.querySelector(".cls-chip.active") || document.querySelector(".cls-chip");
        if (!chip) return null;
        chip.classList.add("active");
        const so = chip.querySelector(".cc-so"); if (!so) return null;
        const lop = []; for (let a = so; a; a = a.parentElement) { const c = rgba(getComputedStyle(a).backgroundColor); if (c[3] > 0) lop.push(c); if (c[3] >= .99) break; }
        let bg = [255, 255, 255]; for (let i = lop.length - 1; i >= 0; i--) bg = tron(lop[i], bg);
        const fg = tron(rgba(getComputedStyle(so).color), bg), L1 = lum(fg), L2 = lum(bg);
        return +((Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05)).toFixed(2);
      });
      ghi(`rà soát 2 C1: số em trên chip lớp đang chọn đọc được (≥ 4.5:1) — nền ${theme === "light" ? "sáng" : "tối"}`, cr != null && cr >= 4.5,
          cr == null ? "không thấy chip lớp" : "tương phản " + cr);
      await p.close(); await ctx.close();
    }

    // ĐỀ XUẤT A5: Lớp & HS @390px là THẺ từng em (không cuộn ngang); mật khẩu + level vào menu •••; @1366px vẫn là bảng.
    for (const [rong, cao] of [[390, 844], [1366, 860]]) {
      const ctx = await browser.newContext({ viewport: { width: rong, height: cao } });
      await ctx.addInitScript(GIA); await ctx.addInitScript(GIA_CO);
      await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      const p = await ctx.newPage();
      await p.goto(goc + "admin.html", { waitUntil: "load" });
      await p.waitForTimeout(500);
      await p.evaluate(() => showTab("classes")); await p.waitForTimeout(500);
      const r = await p.evaluate(() => {
        const hien = e => !!e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0;
        const tr = [...document.querySelectorAll("#cls-cards tr[data-stu]")].filter(hien);
        const khung = tr[0]?.closest(".tablewrap");
        return { n: tr.length, bang: tr[0] ? getComputedStyle(tr[0].closest("table")).display : "",
          thead: hien(tr[0]?.closest("table").querySelector("thead")),
          tranTrang: document.documentElement.scrollWidth > innerWidth + 1,
          cuonKhung: !!khung && khung.scrollWidth > khung.clientWidth + 1,
          the: tr.map(t => { const nut = t.querySelector("a.ten-em");   // NB5 26/12: tên em là chỗ bấm vào Tiến độ
            const ba = [...t.querySelectorAll("button")].find(b => /•••/.test(b.textContent));
            return { ten: hien(t.querySelector("td b")), nhan: /im ắng|học hôm qua|học hôm nay|mới làm \d+ câu|chưa học|nghỉ \d+ ngày rảnh/.test(t.textContent),
              nut: nut && hien(nut) ? Math.round(nut.getBoundingClientRect().height) : 0,
              ba: ba && hien(ba) ? Math.round(ba.getBoundingClientRect().height) : 0,
              pw: [...t.children].some(td => hien(td) && /không lưu|••••••/.test(td.textContent)), lv: hien(t.querySelector("select")) }; }) };
      });
      const loi = [];
      if (!r.n) loi.push("không thấy dòng học sinh nào");
      if (rong === 390) {
        if (r.tranTrang) loi.push("trang tràn ngang");
        if (r.cuonKhung) loi.push("bảng còn thanh cuộn ngang");
        if (r.thead) loi.push("vẫn hiện đầu bảng (chưa thành thẻ)");
        r.the.forEach((t, i) => {
          if (!t.ten || !t.nhan) loi.push(`thẻ ${i + 1} thiếu tên/nhãn hoạt động`);
          if (t.nut < 44) loi.push(`thẻ ${i + 1}: chỗ bấm tên cao ${t.nut}px (< 44)`);
          if (t.ba < 44) loi.push(`thẻ ${i + 1}: nút ••• cao ${t.ba}px (< 44)`);
          if (t.pw || t.lv) loi.push(`thẻ ${i + 1}: mật khẩu/level vẫn nằm ngoài menu •••`);
        });
        await p.evaluate(() => document.querySelector("#cls-cards tr[data-stu] button[aria-label='Việc khác']").click());
        await p.waitForTimeout(100);
        const m = await p.evaluate(() => { const m = document.getElementById("hs-menu"), hien = e => !!e && e.getBoundingClientRect().width > 0;
          return m ? { lv: hien(m.querySelector("select")), pw: /Mật khẩu/.test(m.textContent) } : null; });
        if (!m) loi.push("bấm ••• không mở menu");
        else { if (!m.lv) loi.push("menu ••• thiếu ô Level"); if (!m.pw) loi.push("menu ••• thiếu Mật khẩu"); }
      } else {
        if (r.bang !== "table" || !r.thead) loi.push(`máy tính không còn là bảng (display ${r.bang})`);
        if (!r.the.every(t => t.lv)) loi.push("máy tính mất cột level");
        if (r.the.some(t => t.pw)) loi.push("máy tính còn cột mật khẩu (B13: vào menu •••)");
      }
      ghi(`ĐỀ XUẤT A5: Lớp & HS @${rong}px — ${rong < 600 ? "thẻ từng em, không cuộn ngang, mật khẩu/level trong •••" : "vẫn là bảng"}`, !loi.length, loi.join(" · "));
      await p.close(); await ctx.close();
    }
  }
  // Chú thích (data-tip) ĐANG ẨN không được làm trang cuộn ngang ở máy có chuột: nút sát mép phải
  // có chú thích dài → Tiến độ của em @1366px từng tràn 18px. Lúc rê chuột vẫn phải hiện đủ rộng.
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 800 } });
    await ctx.addInitScript(GIA);
    await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const p = await ctx.newPage();
    await p.goto(goc + "admin.html", { waitUntil: "load" });
    await p.waitForTimeout(400);
    const d = await p.evaluate(() => {
      document.body.insertAdjacentHTML("beforeend", `<button id="tip-mep" style="position:absolute;right:4px;top:120px"
        data-tip="Dựng lại trang chủ đúng như em đang thấy, gồm cả phần ôn hôm nay và các bộ được giao">↻</button>`);
      return document.documentElement.scrollWidth - innerWidth;
    });
    await p.hover("#tip-mep"); await p.waitForTimeout(700);
    const hien = await p.evaluate(() => { const cs = getComputedStyle(document.getElementById("tip-mep"), "::after");
      return { w: parseFloat(cs.width), op: +cs.opacity }; });
    const loi = [];
    if (d > 0) loi.push(`chú thích đang ẩn làm trang tràn ngang ${d}px`);
    if (!(hien.op > 0.9 && hien.w > 150)) loi.push(`rê chuột mà chú thích không hiện đủ rộng (rộng ${hien.w}px, mờ ${hien.op})`);
    ghi("rà soát 2 B1: chú thích ẩn không làm trang cuộn ngang @1366px; rê chuột vẫn hiện đủ", !loi.length, loi.join(" · "));
    await p.close(); await ctx.close();
  }

  // NÂNG CẤP 22/11 — QUẢN TRỊ · bản in báo cáo (emulate media print)
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 800 } });
    await ctx.addInitScript(GIA);
    await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const p = await ctx.newPage();
    await p.goto(goc + "admin.html", { waitUntil: "load" });
    await p.waitForTimeout(400);
    // Dựng 2 em bằng đúng hàm trang bản in; một em có 10 từ yếu (trang dài nhất vẫn phải gọn 1 trang A4).
    await p.evaluate(() => {
      const yeu = Array.from({ length: 10 }, (_, i) => ({ term: "vocabulary" + i, pct: 20 + i }));
      const dl = (ten, y) => ({ s: { display_name: ten, level: "5.5" }, soNgay: 7, tu: "2026-11-16", den: "2026-11-22", ngayHoc: 5,
        cau: 120, pct: 83, chuoi: 4, bietChuoi: true, thuoc: 12, dangHoc: 30, quaHan: 2, yeu: y });
      document.body.insertAdjacentHTML("beforeend", `<div id="in-bao-cao">${trangBaoCaoHtml(dl("Em Một", yeu), "Lớp thử")}${trangBaoCaoHtml(dl("Em Hai", []), "Lớp thử")}</div>`);
      document.body.classList.add("dang-in");
    });
    await p.emulateMedia({ media: "print" });
    const r = await p.evaluate(() => {
      const thay = [...document.querySelectorAll("body *")].filter(e => !e.closest("#in-bao-cao") && !e.matches("script, style, link, meta, title, head *")
        && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().height > 0);
      const bc = document.getElementById("in-bao-cao");
      return { thay: thay.slice(0, 3).map(e => e.tagName + "." + e.className), nen: getComputedStyle(document.body).backgroundColor,
        mau: getComputedStyle(bc).color, nut: bc.querySelectorAll("button, a, select, input").length, trang: bc.querySelectorAll(".in-trang").length,
        ngat: getComputedStyle(bc.querySelector(".in-trang")).breakAfter, du: ["ngay-hoc", "cau", "pct", "thuoc", "dang-hoc", "chuoi"].every(k => bc.querySelector(`[data-k="${k}"]`)),
        muc: [...bc.querySelector(".in-trang").querySelectorAll("h2")].map(h => h.textContent), nx: !!bc.querySelector(".in-nx").textContent.trim() };
    });
    const pdf = await p.pdf({ preferCSSPageSize: true });
    const soTrang = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
    const loi = [];
    if (r.thay.length) loi.push("còn phần tử ngoài bản in hiện ra: " + r.thay.join(", "));
    if (r.nen !== "rgb(255, 255, 255)" || r.mau !== "rgb(0, 0, 0)") loi.push(`nền ${r.nen} / chữ ${r.mau} (phải trắng/đen)`);
    if (r.nut) loi.push("bản in có nút/liên kết/ô chọn");
    if (r.trang !== 2 || r.ngat !== "page") loi.push(`2 em phải 2 trang có ngắt trang (đang ${r.trang} trang, break-after=${r.ngat})`);
    if (!r.du || !r.nx || r.muc.join() !== "Từ còn yếu,Nhận xét") loi.push("thiếu mục: " + r.muc.join());
    if (soTrang !== 2) loi.push(`PDF ra ${soTrang} trang A4 thay vì 2 (mỗi em đúng một trang)`);
    ghi("báo cáo in: emulate print — chỉ còn bản báo cáo, nền trắng/chữ đen, đủ mục, mỗi em đúng một trang A4", !loi.length, loi.join(" · "));
    await p.close(); await ctx.close();
  }

  // ============================================================
  // NÂNG CẤP 22/11 — HỌC SINH: cài vào màn hình
  // ============================================================
  {
    const SU_KIEN = `window.__gia = () => { const e = new Event("beforeinstallprompt", { cancelable: true });
      e.prompt = () => { window.__daPrompt = (window.__daPrompt || 0) + 1; }; e.userChoice = Promise.resolve({ outcome: "dismissed" });
      window.dispatchEvent(e); };`;
    // ctx dựng mới mỗi ca để localStorage không dây sang ca khác
    const mo = async (opts, init) => {
      const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, opts || {}));
      await ctx.addInitScript(GIA); await ctx.addInitScript(SU_KIEN); if (init) await ctx.addInitScript(init);
      await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      const p = await ctx.newPage();
      await p.goto(goc + "hoc-sinh.html", { waitUntil: "load" }); await p.waitForTimeout(400);
      await p.evaluate(() => closeModal());
      return { ctx, p };
    };
    const thay = (p, id) => p.evaluate(i => { const e = document.getElementById(i); return !!e && e.offsetParent !== null && getComputedStyle(e).display !== "none"; }, id);

    // 1) Android: chưa có sự kiện thì ẩn; có sự kiện thì hiện, nút ghost, không tràn; bấm nút gọi prompt() một lần
    { const { ctx, p } = await mo(), loi = [];
      if (await thay(p, "moi-cai")) loi.push("hiện khi chưa có beforeinstallprompt");
      if (await thay(p, "menu-cai")) loi.push("mục menu hiện khi chưa cài được");
      await p.evaluate(() => window.__gia()); await p.waitForTimeout(100);
      if (!(await thay(p, "moi-cai"))) loi.push("không hiện sau beforeinstallprompt");
      const kq = await p.evaluate(() => { const m = document.getElementById("moi-cai"), n = m.querySelector(".cai-nut"), r = m.getBoundingClientRect();
        return { ghost: n.classList.contains("btn-ghost"), nenDam: m.querySelectorAll(".btn-sun,.btn-ink,.cta-main").length, tran: r.right > document.documentElement.clientWidth + 1,
          cao: Math.min(n.getBoundingClientRect().height, m.querySelector(".cai-tat").getBoundingClientRect().height),
          duoiHomNay: m.getBoundingClientRect().top >= document.getElementById("khoi-hom-nay").getBoundingClientRect().top };
      });
      if (!kq.ghost) loi.push("nút không phải ghost"); if (kq.nenDam) loi.push("có nút đậm thứ hai"); if (kq.tran) loi.push("tràn ngang");
      if (kq.cao < 43.5) loi.push("vùng chạm < 44px: " + kq.cao);
      if (!(await thay(p, "menu-cai"))) loi.push("mục menu không hiện");
      await p.evaluate(() => document.querySelector("#moi-cai .cai-nut").click()); await p.waitForTimeout(150);
      const n = await p.evaluate(() => window.__daPrompt || 0);
      if (n !== 1) loi.push("prompt() gọi " + n + " lần");
      if (await thay(p, "moi-cai")) loi.push("còn hiện sau khi đã bấm cài");
      ghi("nâng cấp 22/11 HS: Android — lời mời hiện khi có beforeinstallprompt, nút ghost ≥44px, không tràn, bấm gọi prompt() đúng 1 lần @390px", !loi.length, loi.join(" · "));
      await p.close(); await ctx.close(); }

    // 2) bấm tắt → tải lại không hiện nữa; mục menu vẫn mở lại được
    { const { ctx, p } = await mo(), loi = [];
      await p.evaluate(() => window.__gia()); await p.waitForTimeout(100);
      await p.evaluate(() => document.querySelector("#moi-cai .cai-tat").click());
      if (await thay(p, "moi-cai")) loi.push("bấm tắt mà vẫn hiện");
      await p.reload({ waitUntil: "load" }); await p.waitForTimeout(400);
      await p.evaluate(() => { closeModal(); window.__gia(); }); await p.waitForTimeout(100);
      if (await thay(p, "moi-cai")) loi.push("hiện lại sau khi tải lại");
      if (!(await thay(p, "menu-cai"))) loi.push("mục menu biến mất sau khi tắt lời mời");
      await p.evaluate(() => caiTuMenu()); await p.waitForTimeout(100);
      if ((await p.evaluate(() => window.__daPrompt || 0)) !== 1) loi.push("mục menu không gọi prompt()");
      ghi("nâng cấp 22/11 HS: bấm tắt thì tải lại không hiện lại; mục menu 'Cài vào màn hình' vẫn dùng được", !loi.length, loi.join(" · "));
      await p.close(); await ctx.close(); }

    // 3) localStorage bị chặn: không nổ, lời mời vẫn hiện và tắt được trong lần này
    { const { ctx, p } = await mo(), loi = [];
      const loiTrang = []; p.on("pageerror", e => loiTrang.push(e.message));
      // chặn SAU khi trang đã nạp: phần còn lại của web (đăng nhập…) không thuộc phạm vi phép thử này
      await p.evaluate(() => Object.defineProperty(window, "localStorage", { get() { throw new Error("chặn"); } }));
      await p.evaluate(() => window.__gia()); await p.waitForTimeout(100);
      if (!(await thay(p, "moi-cai"))) loi.push("không hiện khi localStorage bị chặn");
      await p.evaluate(() => document.querySelector("#moi-cai .cai-tat").click());
      if (await thay(p, "moi-cai")) loi.push("không tắt được khi localStorage bị chặn");
      if (loiTrang.length) loi.push("lỗi trang: " + loiTrang[0]);
      ghi("nâng cấp 22/11 HS: localStorage bị chặn — lời mời không gây lỗi, vẫn tắt được", !loi.length, loi.join(" · "));
      await p.close(); await ctx.close(); }

    // 4) đã chạy dạng ứng dụng (standalone) → ẩn hẳn cả lời mời lẫn mục menu
    { const { ctx, p } = await mo({}, `const mm = matchMedia.bind(window); window.matchMedia = q => /display-mode:\\s*standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm(q);`), loi = [];
      await p.evaluate(() => window.__gia()); await p.waitForTimeout(100);
      if (await thay(p, "moi-cai")) loi.push("lời mời hiện khi đã standalone");
      if (await thay(p, "menu-cai")) loi.push("mục menu hiện khi đã standalone");
      ghi("nâng cấp 22/11 HS: đang chạy ở chế độ ứng dụng (standalone) → không lời mời, không mục menu", !loi.length, loi.join(" · "));
      await p.close(); await ctx.close(); }

    // 5) iPhone Safari: hướng dẫn 2 bước có hình, không emoji; Safari khác / đã cài thì không hiện
    { const UA_IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1";
      const { ctx, p } = await mo({ userAgent: UA_IOS }), loi = [];
      if (!(await thay(p, "moi-cai"))) loi.push("iPhone Safari không thấy hướng dẫn");
      const h = await p.evaluate(() => { const m = document.getElementById("moi-cai");
        return { buoc: m.querySelectorAll(".cai-buoc li").length, svg: m.querySelectorAll(".cai-buoc svg").length, txt: m.textContent,
          tran: m.getBoundingClientRect().right > document.documentElement.clientWidth + 1 }; });
      if (h.buoc !== 2) loi.push("số bước " + h.buoc); if (h.svg < 2) loi.push("thiếu hình vẽ Chia sẻ/Thêm");
      if (!/Chia sẻ/.test(h.txt) || !/Thêm vào MH chính/.test(h.txt)) loi.push("thiếu chữ hướng dẫn");
      if (/[\u{1F300}-\u{1FAFF}⬆➕]/u.test(h.txt)) loi.push("có emoji"); if (h.tran) loi.push("tràn ngang");
      await p.evaluate(() => document.querySelector("#moi-cai .cai-tat").click());
      if (await thay(p, "moi-cai")) loi.push("tắt rồi vẫn hiện");
      await p.evaluate(() => { document.getElementById("tai-khoan").open = true; document.getElementById("menu-cai").click(); }); await p.waitForTimeout(100);
      if (!(await p.evaluate(() => !!document.querySelector("#modal-root .cai-buoc")))) loi.push("mục menu không mở hướng dẫn");
      await p.close(); await ctx.close();
      const ch = await mo({ userAgent: UA_IOS.replace("Version/17.4 Mobile", "CriOS/120 Mobile") });   // Chrome trên iOS
      if (await thay(ch.p, "moi-cai")) loi.push("hiện trên Chrome iOS (không phải Safari)");
      await ch.p.close(); await ch.ctx.close();
      const dc = await mo({ userAgent: UA_IOS }, `Object.defineProperty(navigator, "standalone", { value: true });`);
      if (await thay(dc.p, "moi-cai")) loi.push("hiện khi iOS đã thêm vào MH chính");
      await dc.p.close(); await dc.ctx.close();
      ghi("nâng cấp 22/11 HS: iPhone Safari — hướng dẫn 2 bước có hình SVG, tắt được, menu mở lại; Chrome iOS / đã cài thì không hiện", !loi.length, loi.join(" · ")); }

    // 6) không xuất hiện khi làm bài / flashcard
    { const { ctx, p } = await mo(), loi = [];
      await p.evaluate(() => window.__gia()); await p.waitForTimeout(100);
      if (!(await thay(p, "moi-cai"))) loi.push("tiền đề: lời mời chưa hiện ở trang chủ");
      for (const v of ["session", "flashcard"]) {
        await p.evaluate(x => switchView(x), v); await p.waitForTimeout(100);
        if (await thay(p, "moi-cai")) loi.push("hiện ở màn " + v);
        if (await p.evaluate(() => { const t = document.getElementById("tai-khoan"); return !!t && t.offsetParent !== null; })) loi.push("menu tài khoản hiện ở màn " + v);
      }
      ghi("nâng cấp 22/11 HS: lời mời và mục cài không xuất hiện trong lúc làm bài / flashcard", !loi.length, loi.join(" · "));
      await p.close(); await ctx.close(); }
  }

  // ============================================================
  // GIAO DIỆN U1 (10/12/2026) — rà giao diện phía em: vùng chạm, biểu đồ, "?", chip
  // ============================================================
  // Lời PG: "Rà soát tiếp lỗi giao diện, cải thiện tốc độ website, đề xuất cải thiện cho tôi".
  // Kho giả rỗng nên dựng sẵn đúng markup các màn sinh ra rồi đo bằng CSS thật.
  {
    const mo = async (trang, w = 360) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: 740 }, isMobile: true, hasTouch: true });
      await ctx.addInitScript(GIA);
      // GIA có sẵn phiên em → trang đăng nhập tự chuyển đi; bỏ phiên để đo đúng trang đăng nhập
      if (trang === "dang-nhap.html") await ctx.addInitScript(() => localStorage.removeItem("vocab_student"));
      await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      const p = await ctx.newPage(), loiJs = [];
      p.on("pageerror", e => loiJs.push(e.message));
      await p.goto(goc + trang, { waitUntil: "load" }); await p.waitForTimeout(400);
      if (trang === "hoc-sinh.html") await p.evaluate(() => closeModal());
      return { ctx, p, loiJs };
    };
    // 1) Trang em @360: mọi chỗ chạm ≥ 44px (trước: loa 40, "Đã thuộc" 40, thư mục 25–36, chip 40, ô tìm 42, đường dẫn 18)
    { const { ctx, p, loiJs } = await mo("hoc-sinh.html");
      const thap = await p.evaluate(() => {
        const d = document.createElement("div"); d.id = "u1-mau";
        d.innerHTML = `<button class="btn-icon btn-sm nut-doc">♪</button><button class="btn-sm btn-ghost">Xin nghỉ từ này</button>
          <details class="thu-muc-bo"><summary>PISA <span class="badge">1 bộ</span></summary></details>
          <details class="pg-bo"><summary class="folder-sum"><b>IELTS</b></summary></details>
          <div class="act-pills"><button>7 ngày</button><button class="active">14 ngày</button></div>`;
        document.querySelector("main, .container").appendChild(d);
        document.getElementById("crumb").innerHTML = `<a href="#">Trang chủ</a> › Ôn tập`;
        const ds = [...d.querySelectorAll("button, summary"), document.querySelector("#crumb a")];
        const tim = document.getElementById("set-search"); tim.closest(".hidden, [hidden]")?.classList.remove("hidden");
        const cao = e => e.getBoundingClientRect().height, ra = ds.filter(e => cao(e) < 44).map(e => e.textContent.trim().slice(0, 10) + " " + Math.round(cao(e)));
        const nutLoa = d.querySelector(".btn-icon").getBoundingClientRect().width;
        if (nutLoa < 44) ra.push("nút loa rộng " + Math.round(nutLoa));
        if (!tim.offsetParent) ra.push("ô tìm không đo được"); else if (cao(tim) < 44) ra.push("ô tìm " + Math.round(cao(tim)));
        return ra;
      });
      if (loiJs.length) thap.push("lỗi JS: " + loiJs[0]);
      ghi("GIAO DIỆN U1: trang em @360px — nút loa/Xin nghỉ/thư mục/chip/ô tìm/đường dẫn ≥ 44px", !thap.length, thap.join(" · "));
      await ctx.close(); }
    // 2) Biểu đồ Tiến độ cuộn ngang ở điện thoại phải MỞ Ở NGÀY MỚI NHẤT (mép phải), không phải ngày cũ nhất
    { const { ctx, p } = await mo("hoc-sinh.html");
      const kq = await p.evaluate(() => {
        const d = document.createElement("div"); d.innerHTML = chartSvg({ days: Array.from({ length: 14 }, (_, i) => "2026-12-" + String(i + 1).padStart(2, "0")),
          count: Array(14).fill(3), correct: Array(14).fill(2), acc: Array(14).fill(0.66) });
        document.querySelector(".container").appendChild(d);
        const w = d.querySelector(".ch-wrap"), s = d.querySelector(".ch-svg");
        return { cuon: w.scrollWidth > w.clientWidth + 1, lech: Math.abs(s.getBoundingClientRect().right - w.getBoundingClientRect().right) };
      });
      ghi("GIAO DIỆN U1: biểu đồ Tiến độ @360px cuộn ngang và mở ở ngày mới nhất (mép phải)", kq.cuon && kq.lech < 2, JSON.stringify(kq));
      await ctx.close(); }
    // 3) Ô "?" (Đạt chuỗi, Ngày học): điện thoại chạm là hiện lời giải (trước: không hiện gì); vùng chạm ≥ 44px
    { const { ctx, p } = await mo("hoc-sinh.html");
      const kq = await p.evaluate(() => {
        const d = document.createElement("div");
        d.innerHTML = `<div class="kpi"><div class="k-val">5</div><div class="k-lab">Đạt chuỗi <span class="k-hoi" tabindex="0" role="note" data-tip="Lời giải thử">?</span></div></div>`;
        document.querySelector(".container").appendChild(d);
        const h = d.querySelector(".k-hoi"), r = getComputedStyle(h, "::before");
        return { cham: parseFloat(r.width) >= 43.5 && parseFloat(r.height) >= 43.5, rong: r.width };
      });
      await p.tap(".kpi .k-hoi"); await p.waitForTimeout(100);
      // B11 20/12: lời giải bung ngay dưới ô (.k-giai), không còn toast
      const giai = await p.evaluate(() => (document.querySelector(".kpi .k-giai") || {}).textContent || "");
      ghi("GIAO DIỆN U1: ô \"?\" ở Tiến độ — chạm trên điện thoại hiện lời giải (dưới ô), vùng chạm ≥ 44px", kq.cham && giai === "Lời giải thử", "lời giải=«" + giai + "» " + JSON.stringify(kq));
      await ctx.close(); }
    // 4) Chip lọc Tiến độ: chạm trúng BIỂU TƯỢNG trong chip vẫn lọc (trước: không ăn); aria-pressed theo chip đang chọn.
    //    Chip khoảng thời gian (7/14 ngày) cũng có aria-pressed.
    { const { ctx, p } = await mo("hoc-sinh.html");
      await p.evaluate(() => { window.renderMyProgress = () => {}; document.getElementById("pg-chips").closest(".hidden")?.classList.remove("hidden"); });
      await p.evaluate(() => document.querySelector('#pg-chips .chip[data-f="due"] .ic, #pg-chips .chip[data-f="due"] span').dispatchEvent(new MouseEvent("click", { bubbles: true })));
      const kq = await p.evaluate(() => ({ on: document.querySelector('#pg-chips .chip[data-f="due"]').classList.contains("on"),
        ap: [...document.querySelectorAll("#pg-chips .chip")].map(c => c.getAttribute("aria-pressed")).join(","),
        pill: actPills("x", "14").includes('aria-pressed="true"') }));
      ghi("GIAO DIỆN U1: chip lọc Tiến độ — chạm biểu tượng vẫn lọc, aria-pressed đúng chip; chip 7/14 ngày có aria-pressed",
        kq.on && kq.ap === "false,true,false,false" && kq.pill, JSON.stringify(kq));
      await ctx.close(); }
    // 5) Đăng nhập: "Đăng ký tại đây" / "Quay lại đăng nhập" (trước 23px) và đầu trang Đoán từ (trước 36px) ≥ 44px
    { const loi = [];
      for (const [trang, chon] of [["dang-nhap.html", ".dn-phu a"], ["doan-tu.html", ".topbar .btn-sm"]]) {
        const { ctx, p } = await mo(trang);
        const h = await p.evaluate(s => [...document.querySelectorAll(s)].filter(e => e.offsetParent).map(e => Math.round(e.getBoundingClientRect().height)), chon);
        if (!h.length || h.some(x => x < 44)) loi.push(trang + " " + h.join("/"));
        await ctx.close();
      }
      ghi("GIAO DIỆN U1: liên kết đăng ký/đăng nhập và nút đầu trang Đoán từ ≥ 44px @360px", !loi.length, loi.join(" · "));
    }
    // 6) Mạng lỗi ở trang chủ @360: dòng báo cạnh lời chào không tràn ngang, không chui dưới chip chuỗi (trước: tràn 32px)
    { const { ctx, p } = await mo("hoc-sinh.html");
      const kq = await p.evaluate(async () => {
        const q = new Proxy({}, { get: (_, k) => k === "then"
          ? r => Promise.resolve({ data: null, error: { message: "TypeError: Failed to fetch" } }).then(r) : () => q });
        sb.from = () => q; sb.rpc = () => q;
        await showHome(); await new Promise(r => setTimeout(r, 300));
        const d = document.getElementById("home-date"), c = document.querySelector(".chao");
        return { ngang: document.documentElement.scrollWidth - innerWidth, chu: d.textContent, tran: c.scrollWidth > c.clientWidth + 1 };
      });
      ghi("GIAO DIỆN U1: mạng lỗi @360px — dòng báo cạnh lời chào gọn, trang không tràn ngang", kq.ngang <= 0 && !kq.tran && kq.chu, JSON.stringify(kq));
      await ctx.close(); }
    // ĐỀ XUẤT B2: khối báo lỗi ở Ôn tập có nút Thử lại ≥ 44px và câu tiếng Việt
    { const { ctx, p } = await mo("hoc-sinh.html");
      const kq = await p.evaluate(async () => {
        const q = new Proxy({}, { get: (_, k) => k === "then"
          ? r => Promise.resolve({ data: null, error: { message: "TypeError: Failed to fetch" } }).then(r) : () => q });
        sb.from = () => q; sb.rpc = () => q; curBuckets = null;
        const hCao = id => [...document.querySelectorAll("#" + id + " button")].map(b => Math.round(b.getBoundingClientRect().height));
        await showReviewHub(); await new Promise(r => setTimeout(r, 300)); const cao = hCao("rh-khoi");
        return { cao, ky: /TypeError|Failed to fetch/.test(document.body.innerText) };
      });
      ghi("ĐỀ XUẤT B2: khối báo lỗi Ôn tập @360px — nút Thử lại ≥ 44px, không chữ kỹ thuật", kq.cao.length >= 1 && kq.cao.every(h => h >= 44) && !kq.ky, JSON.stringify(kq));
      await ctx.close(); }
    // ĐỀ XUẤT B3: tên bộ dài kẹp tối đa 3 dòng; tên ≤ 90 ký tự hiện đủ
    { const { ctx, p } = await mo("hoc-sinh.html");
      const kq = await p.evaluate(() => {
        const ten90 = "Từ vựng chủ đề môi trường và biến đổi khí hậu cho lớp IELTS — tuần 1 bộ A".padEnd(88, "x"), ten120 = "CP.FT130 - AUG W1 — " + "Từ vựng chủ đề môi trường và biến đổi khí hậu ".repeat(3);
        const d = document.createElement("div"); d.id = "b3-mau";
        d.innerHTML = [ten90, ten120].map(t => `<div class="card set-card"><h3 class="sc-title" title="${t}">${t}</h3></div>`).join("");
        document.querySelector("main, .container").appendChild(d);
        const [a, b] = [...d.querySelectorAll(".sc-title")], dong = e => Math.round(e.clientHeight / parseFloat(getComputedStyle(e).lineHeight));
        return { dong90: dong(a), cat90: a.scrollHeight > a.clientHeight + 1, dong120: dong(b), cat120: b.scrollHeight > b.clientHeight + 1 };
      });
      ghi("ĐỀ XUẤT B3: tên bộ @360px — 88 ký tự hiện đủ, 120 ký tự kẹp đúng 3 dòng", !kq.cat90 && kq.dong90 <= 3 && kq.dong120 === 3 && kq.cat120, JSON.stringify(kq));
      await ctx.close(); }
  }

  // ============================================================
  // ĐOÁN TỪ TRÊN TRÁN — 26/11: 390 dọc + 844×390 ngang không tràn
  // ============================================================
  // Kho giả ở đây rỗng nên dựng sẵn một lượt (nghĩa tiếng Việt DÀI nhất có thể gặp)
  // rồi gọi đúng hàm đếm ngược của trang. Đo: trang không tràn ngang, chữ từ nằm gọn
  // trong ô (không cắt mép), hai nút Đúng / Bỏ qua nằm trọn trong màn hình.
  for (const [w, h] of [[390, 844], [844, 390]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(GIA);
    const p = await ctx.newPage(), loiJs = [];
    p.on("pageerror", e => loiJs.push(e.message));
    await p.goto(goc + "doan-tu.html", { waitUntil: "load" });
    await p.waitForTimeout(400);
    const loi = [];
    const do1 = () => p.evaluate(W => {
      const r = id => document.getElementById(id).getBoundingClientRect();
      const ra = [];
      if (document.documentElement.scrollWidth > W + 1) ra.push("tràn ngang " + document.documentElement.scrollWidth);
      const choi = !document.getElementById("dt-choi").classList.contains("hidden");
      if (choi) {
        const chu = document.getElementById("dt-chu"), o = r("dt-o-chu"), c = r("dt-chu");
        if (chu.scrollWidth > chu.clientWidth + 1) ra.push("chữ tràn ngang ô");
        if (c.top < o.top - 1 || c.bottom > o.bottom + 1) ra.push("chữ ra ngoài ô " + Math.round(c.top) + "–" + Math.round(c.bottom) + " / " + Math.round(o.top) + "–" + Math.round(o.bottom));
        if (parseFloat(getComputedStyle(chu).fontSize) < 32) ra.push("chữ quá nhỏ " + getComputedStyle(chu).fontSize);
        for (const id of ["dt-nut-dung", "dt-nut-bo", "dt-dung-lai"]) {
          const b = r(id);
          if (b.bottom > innerHeight + 1 || b.right > innerWidth + 1 || b.height < 44 && id !== "dt-dung-lai") ra.push(id + " lệch/thấp");
        }
      }
      return ra;
    }, w);
    loi.push(...(await do1()).map(x => "màn chọn: " + x));
    for (const hien of ["deforestation", "sự suy giảm nghiêm trọng của đa dạng sinh học"]) {
      await p.evaluate(x => { luot = { the: [{ term: "t", nghia: x, hien: x }], i: 0, dung: [], bo: [], het: 0, cheDo: "vi", giay: 60, tenBo: "Bộ" };
        camBien = "tu-choi"; demNguoc(); }, hien);
      await p.waitForTimeout(3300);
      loi.push(...(await do1()).map(x => "«" + hien.slice(0, 12) + "»: " + x));
      await p.evaluate(() => ketThuc());
    }
    loi.push(...(await do1()).map(x => "kết quả: " + x));
    if (loiJs.length) loi.push("lỗi JS: " + loiJs[0]);
    ghi(`đoán từ ${w}×${h}: màn chọn / đang chơi / kết quả không tràn, chữ gọn trong ô`, !loi.length, loi.join(" · "));
    await ctx.close();
  }

  // ============================================================
  // GIAO DIỆN U2 (10/12/2026) — trang thầy
  // ============================================================
  // Tiến độ một lớp @390px: tên dài phải xuống dòng (5 em "Tôn Nữ Hoàng Phương …" từng bị cắt giống hệt nhau),
  // cờ "cần nhắc" vẫn hiện trên điện thoại (trước bị display:none), dòng không tràn ngang.
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(GIA);
    await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const p = await ctx.newPage();
    await p.goto(goc + "admin.html", { waitUntil: "load" });
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => {
      showTab("progress", { noLoad: true, noHash: true }); pgShow("class");
      const ten = "Tôn Nữ Hoàng Phương Thảo Nguyên Khánh 14";
      pgStudents = [{ id: "u1", display_name: ten, username: "hs14", class_id: "cU", is_active: true, level: "5.5" }];
      pgClasses = [{ id: "cU", name: "Lớp U" }];
      pgStat = { _loaded: true, _coThuoc: true, u1: { last: null, learned: 20, daVao: 20, mastered: 4, t7: 0, c7: 0, due: 13, od: 10, odMax: 9, pending: 0, retired: 0, t14: 0, pctSum: 0, pctN: 0 } };
      pgClassId = "cU"; renderClassStudents();
      const row = document.querySelector("#pgc-students .stu-row"), b = row.querySelector(".stu-id b"), f = row.querySelector(".stu-flag");
      return { catTen: b.scrollWidth > b.clientWidth + 1, tenDu: b.textContent === ten,
        co: !!f && getComputedStyle(f).display !== "none" && f.getBoundingClientRect().width > 0 && /nhắc/.test(f.textContent),
        tran: row.getBoundingClientRect().right > innerWidth + 1 || document.documentElement.scrollWidth > innerWidth + 1 };
    });
    const loi = [];
    if (r.catTen || !r.tenDu) loi.push("tên dài bị cắt bằng dấu …");
    if (!r.co) loi.push("cờ 'cần nhắc' bị ẩn trên điện thoại");
    if (r.tran) loi.push("dòng học sinh tràn ngang");
    ghi("GIAO DIỆN U2: Tiến độ lớp @390px — tên dài xuống dòng, cờ 'cần nhắc' còn hiện, không tràn", !loi.length, loi.join(" · "));
    await p.close(); await ctx.close();
  }
  // ĐỀ XUẤT A · rà soát #3 + #7: dòng em Tiến độ ở máy tính bảng (768/844px) không bóp mất tên;
  // tên trong "Em cần nhắc hôm nay" là vùng chạm ≥ 44px trên điện thoại.
  for (const [rong, cao] of [[768, 1024], [844, 390], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: rong, height: cao } });
    await ctx.addInitScript(GIA);
    await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
    const p = await ctx.newPage();
    await p.goto(goc + "admin.html", { waitUntil: "load" });
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => {
      showTab("progress", { noLoad: true, noHash: true }); pgShow("class");
      pgStudents = [{ id: "u1", display_name: "Nguyễn Hoàng Bảo 10", username: "hs10", class_id: "cU", is_active: true, level: "5.5" }];
      pgClasses = [{ id: "cU", name: "Lớp U" }];
      pgStat = { _loaded: true, _coThuoc: true, u1: { last: null, learned: 20, daVao: 20, mastered: 4, t7: 0, c7: 0, due: 14, od: 11, odMax: 9, pending: 0, retired: 0, t14: 0, pctSum: 0, pctN: 0 } };
      pgClassId = "cU"; renderClassStudents();
      const ten = document.querySelector("#pgc-students .stu-row .stu-id b").getBoundingClientRect().width;
      showTab("overview", { noLoad: true, noHash: true });
      ovCache = { ...(ovCache || {}), nhac: [{ id: "u1", ten: "Nguyễn Hoàng Bảo 10", lop: "Lớp U", lyDo: "im ắng 5 ngày" }] }; veNhac();
      const a = document.querySelector("#ov-nhac a")?.getBoundingClientRect();
      return { ten: Math.round(ten), a: a ? Math.round(a.height) : 0 };
    });
    const loi = [];
    if (r.ten < 120) loi.push(`tên dòng em Tiến độ chỉ rộng ${r.ten}px`);
    if (rong === 390 && r.a < 44) loi.push(`tên trong 'Em cần nhắc' cao ${r.a}px (< 44)`);
    ghi(`ĐỀ XUẤT A · rà soát: @${rong}px — tên dòng em Tiến độ đủ rộng${rong === 390 ? ", tên 'cần nhắc' chạm ≥ 44px" : ""}`, !loi.length, loi.join(" · "));
    await p.close(); await ctx.close();
  }

  // ============================================================
  // ĐỀ XUẤT D1 (10/12/2026) — trang đăng nhập chỉ nạp css/dang-nhap.css
  // ============================================================
  // Mở mỗi màn hai lần: một lần với dang-nhap.css, một lần thay nó bằng cả style.css. Kiểu đã tính
  // (getComputedStyle, cả ::before/::after/::placeholder) của MỌI phần tử phải y hệt — CSS tách ra
  // thiếu một luật là lệch. m390 + d1366, sáng + tối. KHÔNG so ảnh: hai lần chụp cùng một CSS đã
  // khác nhau vài điểm ảnh (khử răng cưa), so ảnh là phép thử chập chờn.
  {
    const STYLE = fs.readFileSync(path.join(APP, "css", "style.css"), "utf8");
    const MAN = [["dang-nhap", "dang-nhap.html", null],
      ["dang-nhap-loi", "dang-nhap.html", "document.getElementById('username').value = 'trang01'; document.getElementById('form-login').requestSubmit()"],
      ["dang-ky", "dang-nhap.html", "showBox('reg')"], ["dang-nhap-gv", "admin-login.html", null]];
    const mo = async (w, h, dt, theme, trang, js, thayStyle) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: dt, hasTouch: dt, colorScheme: theme });
      // GIA đặt sẵn "đã đăng nhập" → trang đăng nhập tự chuyển đi; bỏ hai khoá đó
      await ctx.addInitScript(GIA + `localStorage.removeItem("vocab_admin"); localStorage.removeItem("vocab_student"); localStorage.setItem("vocab_theme", "${theme}");`);
      await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: "text/css", body: "" }));
      if (thayStyle) await ctx.route("**/css/dang-nhap.css", r => r.fulfill({ status: 200, contentType: "text/css", body: STYLE }));
      const p = await ctx.newPage(), css = [];
      p.on("request", rq => { if (rq.resourceType() === "stylesheet" && !/fonts/.test(rq.url())) css.push(rq.url().split("/").pop()); });
      await p.goto(goc + trang, { waitUntil: "load" });
      if (js) await p.evaluate(js).catch(() => {});
      await p.waitForTimeout(500);
      const kieu = await p.evaluate(() => [document.documentElement, ...document.querySelectorAll("*")].map(e => {
        const ra = [];
        for (const gia of [null, "::before", "::after", "::placeholder"]) {
          const cs = getComputedStyle(e, gia);
          for (const k of cs) ra.push((gia || "") + k + ":" + cs.getPropertyValue(k));
        }
        return e.tagName + (e.id ? "#" + e.id : "") + " " + ra.sort().join(";");   // biến --x liệt kê không theo thứ tự
      }));
      await ctx.close();
      return { kieu, css };
    };
    const lech = [];
    for (const [may, w, h, dt] of [["m390", 390, 844, true], ["d1366", 1366, 768, false]])
      for (const theme of ["light", "dark"]) for (const [ten, trang, js] of MAN) {
        const moi = await mo(w, h, dt, theme, trang, js, false), cu = await mo(w, h, dt, theme, trang, js, true);
        if (moi.css.includes("style.css") || !moi.css.includes("dang-nhap.css")) lech.push(`${ten} nạp ${moi.css.join("+") || "không css"}`);
        else { const i = moi.kieu.findIndex((k, j) => k !== cu.kieu[j]);
          if (i >= 0 || moi.kieu.length !== cu.kieu.length) lech.push(`${ten} ${may} ${theme}: ${(moi.kieu[i] || "").split(" ")[0]} khác khi dùng style.css`); }
      }
    ghi("ĐỀ XUẤT D1: trang đăng nhập chỉ nạp dang-nhap.css, kiểu mọi phần tử y hệt khi dùng style.css (m390+d1366, sáng+tối)",
        !lech.length, [...new Set(lech)].slice(0, 6).join(" · "));
  }

  // ============================================================
  // RÀ SOÁT 20/12 ui-phia-em (U1) — máy tính bảng, danh sách ôn, màn chọn dạng, focus ô "?"
  // ============================================================
  {
    const mo = async (w, h, cham) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...(cham ? { isMobile: true, hasTouch: true } : {}) });
      await ctx.addInitScript(GIA);
      await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      const p = await ctx.newPage();
      await p.goto(goc + "hoc-sinh.html", { waitUntil: "load" }); await p.waitForTimeout(400);
      await p.evaluate(() => closeModal());
      return { ctx, p };
    };
    // 1) iPad dọc 768px chạm bằng ngón tay: trước tab trên 39px, thư mục 36, chip 40, loa 40, đường dẫn 18
    { const { ctx, p } = await mo(768, 1024, true);
      const thap = await p.evaluate(() => {
        const d = document.createElement("div");
        d.innerHTML = `<button class="btn-icon btn-sm nut-doc">♪</button><button class="btn-sm btn-ghost">Xin nghỉ từ này</button>
          <details class="thu-muc-bo"><summary>PISA <span class="badge">1 bộ</span></summary></details>
          <details class="pg-bo"><summary class="folder-sum"><b>IELTS</b></summary></details>
          <div class="act-pills"><button>7 ngày</button><button class="active">14 ngày</button></div>`;
        document.querySelector(".container").appendChild(d);
        document.getElementById("crumb").innerHTML = `<a href="#">Trang chủ</a> › Ôn tập`;
        const ds = [...document.querySelectorAll(".topbar nav a"), ...d.querySelectorAll("button, summary"), document.querySelector("#crumb a")];
        const cao = e => e.getBoundingClientRect().height;
        return ds.filter(e => cao(e) && cao(e) < 44).map(e => e.textContent.trim().slice(0, 10) + " " + Math.round(cao(e)));
      });
      ghi("RÀ SOÁT 20/12 ui-phia-em: máy tính bảng cảm ứng 768px — tab trên, thư mục, chip, loa, đường dẫn ≥ 44px", !thap.length, thap.join(" · "));
      await ctx.close(); }
    // 2) Danh sách ôn @360: "hôm nay chưa làm" nằm MỘT dòng (trước bị ép vào cột 44px, mỗi chữ một dòng)
    { const { ctx, p } = await mo(360, 740, true);
      const kq = await p.evaluate(() => {
        switchView("review-list");
        document.getElementById("review-list-body").innerHTML = `<div class="word-row"><div class="w-head"><span class="term">sustainable
          <button class="btn-icon btn-sm nut-doc">♪</button></span><span class="ph">/səˈsteɪnəbl/</span></div>
          <span class="bac-chip w-bac b1">I</span><div class="w-state"><span class="badge">quá hạn 2 ngày</span></div>
          <div class="w-body"><div class="sense-line">(adj) bền vững</div></div>
          <div class="w-meta"><div class="stat-line">hôm nay chưa làm</div></div></div>`;
        const s = document.querySelector("#review-list-body .stat-line"), lh = parseFloat(getComputedStyle(s).lineHeight);
        return { dong: Math.round(s.getBoundingClientRect().height / lh), ngang: document.documentElement.scrollWidth - innerWidth };
      });
      ghi("RÀ SOÁT 20/12 ui-phia-em: danh sách ôn @360px — 'hôm nay chưa làm' một dòng, không tràn ngang", kq.dong === 1 && kq.ngang <= 0, JSON.stringify(kq));
      await ctx.close(); }
    // 3) Chọn dạng bài @360: mô tả dòng gọn không bị nhãn "không giới hạn lượt" cắt cụt
    { const { ctx, p } = await mo(360, 740, true);
      const kq = await p.evaluate(() => {
        const d = document.createElement("div");
        d.innerHTML = `<div class="mode-ds"><button class="mode-dong"><span class="m-ico">✎</span><span class="m-name">Gõ từ theo nghĩa</span>
          <span class="m-desc">Nhìn nghĩa tiếng Việt, em tự viết ra từ</span><span class="m-status"><span class="badge green">không giới hạn lượt</span></span></button></div>`;
        document.querySelector(".container").appendChild(d);
        const m = d.querySelector(".m-desc");
        return { cat: m.scrollWidth > m.clientWidth + 1, rong: Math.round(m.clientWidth) };
      });
      ghi("RÀ SOÁT 20/12 ui-phia-em: chọn dạng bài @360px — mô tả dạng hiện đủ, không '…'", !kq.cat, JSON.stringify(kq));
      await ctx.close(); }
    // 4) Bàn phím: Tab tới ô "?" ở Tiến độ phải thấy viền focus (trước outline: none)
    { const { ctx, p } = await mo(1366, 860, false);
      const kq = await p.evaluate(() => {
        const d = document.createElement("div");
        d.innerHTML = `<button id="u1-truoc">a</button><div class="kpi"><div class="k-lab">Đạt chuỗi <span class="k-hoi" tabindex="0" role="note" data-tip="Lời giải">?</span></div></div>`;
        document.querySelector(".container").appendChild(d);
        document.getElementById("u1-truoc").focus();
      });
      await p.keyboard.press("Tab");
      const vien = await p.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a);
        return { la: a.className, vien: cs.outlineStyle + " " + cs.outlineWidth }; });
      ghi("RÀ SOÁT 20/12 ui-phia-em: Tab tới ô '?' (Tiến độ) có viền focus thấy được", vien.la === "k-hoi" && !/^none/.test(vien.vien), JSON.stringify(vien));
      await ctx.close(); }
  }

  // ============================================================
  // RÀ SOÁT 20/12 U2 — trang thầy + trang phụ (docs/ra-soat/2026-12-20-ui-trang-thay.md)
  // ============================================================
  {
    const KHO = { classes: [{ id: "c1", name: "Lớp 8A1", sort_order: 0, level: "5.5" }],
      students: [{ id: "s1", display_name: "Nguyễn Thị Thuỳ Trang", username: "trang01", class_id: "c1", is_active: true, level: "5.5", sort_order: 0 },
                 { id: "s2", display_name: "Trần Bảo Ngọc", username: "ngoc02", class_id: "c1", is_active: true, level: null, sort_order: 1 }] };
    const GIA_U2 = `window.supabase = { createClient: () => {
      const KHO = ${JSON.stringify(KHO)};
      const tu = t => { const q = {}; const self = () => q;
        ["select","eq","neq","in","is","not","gte","lte","gt","lt","or","filter","match","contains","order","limit",
         "range","insert","update","delete","upsert","single","maybeSingle"].forEach(m => q[m] = self);
        q.then = r => Promise.resolve({ data: (KHO[t] || []).map(x => ({ ...x })), count: (KHO[t] || []).length, error: null }).then(r);
        return q; };
      return { from: tu, rpc: () => Promise.resolve({ data: null, error: { code: "PGRST202", message: "Could not find the function" } }) };
    } };`;
    const mo = async (w, h, dt, trang = "admin.html") => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: dt, hasTouch: dt });
      await ctx.addInitScript(GIA); await ctx.addInitScript(GIA_U2);
      await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      const p = await ctx.newPage();
      await p.goto(goc + trang, { waitUntil: "load" }); await p.waitForTimeout(500);
      return { p, ctx };
    };
    // Mọi chỗ chạm thầy hay bấm (tab, ô tìm, chuông, tài khoản, nút, ô chọn, chip) ≥ 44px ở 390px cảm ứng
    const DO_THAP = `() => {
      const thay = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
        return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && !e.disabled && !e.closest("[hidden],.hidden,details:not([open]) > :not(summary)"); };
      return [...document.querySelectorAll(".topbar nav a, button, a.btn, select, summary, .qchip, .vx-chip, input:not([type=checkbox]):not([type=radio])")]
        .filter(e => thay(e) && !e.matches(".k-hoi, .info-dot") && (e.getBoundingClientRect().height < 43.5 || e.matches(".btn-icon") && e.getBoundingClientRect().width < 43.5))
        .map(e => (e.id ? "#" + e.id : e.className || e.tagName) + " «" + e.textContent.trim().slice(0, 14) + "» " + Math.round(e.getBoundingClientRect().height));
    }`;
    {
      const { p, ctx } = await mo(390, 844, true);
      const loi = [];
      for (const [ten, js] of [["Tổng quan", null], ["Lớp & HS", "showTab('classes')"], ["Tiến độ", "showTab('progress')"],
                               ["Cài đặt", "showTab('settings')"], ["chuông", "showTab('overview'); openBell()"], ["menu tài khoản", "closeBell(); document.getElementById('tai-khoan').open = true"]]) {
        if (js) { await p.evaluate(js); await p.waitForTimeout(400); }
        const thap = await p.evaluate(`(${DO_THAP})()`);
        if (thap.length) loi.push(ten + ": " + [...new Set(thap)].slice(0, 5).join(", "));
      }
      // menu tài khoản: "Chơi đoán từ" (thẻ a) cùng dáng các nút — không viền riêng
      const vien = await p.evaluate(() => { const a = document.querySelector("#tai-khoan .tb-phai a.btn"), b = document.querySelector("#tai-khoan .tb-phai button");
        return [getComputedStyle(a).borderTopColor, getComputedStyle(b).borderTopColor]; });
      if (vien[0] !== vien[1]) loi.push(`menu tài khoản: «Chơi đoán từ» viền ${vien[0]} khác các mục khác ${vien[1]}`);
      ghi("rà soát 20/12 U2: trang thầy @390 cảm ứng — mọi tab/nút/ô chọn/chip ≥ 44px, menu tài khoản một dáng", !loi.length, loi.join(" · "));
      // Lớp & HS: tay cầm ⠿ (kéo-thả không chạy bằng ngón tay) ẩn; phím tắt ẩn; ô "?" chạm là hiện lời giải
      const loi2 = [];
      await p.evaluate(() => { document.getElementById("tai-khoan").open = false; showTab("classes"); }); await p.waitForTimeout(500);
      const d = await p.evaluate(() => ({
        tay: [...document.querySelectorAll(".draghandle")].filter(e => e.getBoundingClientRect().width > 0).length,
        tatCa: document.querySelectorAll(".draghandle").length,
        ctrlK: document.querySelector(".o-mo-banglenh .phim-tat")?.getBoundingClientRect().width || 0 }));
      if (!d.tatCa) loi2.push("không thấy tay cầm nào để đo");
      if (d.tay) loi2.push(`${d.tay} tay cầm ⠿ vẫn hiện trên máy cảm ứng`);
      await p.evaluate(() => { showTab("overview"); moBangLenh(""); }); await p.waitForTimeout(200);
      const phim = await p.evaluate(() => [...document.querySelectorAll(".bl-chan span")].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent.trim()));
      if (phim.some(t => /Enter|Esc|chọn/.test(t))) loi2.push("bảng lệnh vẫn hiện phím ↑↓ Enter Esc: " + phim.join(" | "));
      const dong = await p.evaluate(() => { const b = [...document.querySelectorAll(".bl-chan button")].find(x => /Đóng/.test(x.textContent) && x.getBoundingClientRect().height >= 44);
        if (!b) return false; b.click(); return !document.querySelector(".bl-back"); });
      if (!dong) loi2.push("bảng lệnh trên điện thoại không có nút «Đóng» ≥ 44px bấm được");
      await p.evaluate(() => { dongBangLenh(); document.body.insertAdjacentHTML("beforeend", '<div class="kpi" id="u2-kpi" style="padding:40px">Đạt chuỗi <span class="k-hoi" tabindex="0" role="note" data-tip="Ngày em làm đủ ba mục ôn">?</span></div>'); });
      await p.tap("#u2-kpi .k-hoi"); await p.waitForTimeout(200);
      const toast = await p.evaluate(() => document.getElementById("toast")?.textContent || "");
      if (!/đủ ba mục/.test(toast)) loi2.push("chạm ô «?» không hiện lời giải (toast: «" + toast + "»)");
      ghi("rà soát 20/12 U2: @390 cảm ứng — ẩn tay cầm ⠿, ẩn phím tắt bàn phím, chạm «?» hiện lời giải", !loi2.length, loi2.join(" · "));
      await p.close(); await ctx.close();
    }
    {
      // máy tính (chuột): tay cầm ⠿ và "Ctrl K" vẫn còn; dấu › đường dẫn đủ tương phản
      const { p, ctx } = await mo(1366, 860, false);
      await p.evaluate(() => showTab("classes")); await p.waitForTimeout(500);
      const d = await p.evaluate(() => {
        const tay = [...document.querySelectorAll(".draghandle")].filter(e => e.getBoundingClientRect().width > 0).length;
        // "Vừa xem" tên dài: phải thấy ĐẦU tên (cắt đuôi bằng …), không cắt mất đầu
        document.getElementById("vua-xem").innerHTML = '<span class="vx-nhan">Vừa xem</span><button class="vx-chip" id="u2-vx">CP.FT130 - AUG W1 — Từ vựng chủ đề môi trường và biến đổi khí hậu</button>';
        const vx = document.getElementById("u2-vx"), rg = document.createRange(); rg.setStart(vx.firstChild, 0); rg.setEnd(vx.firstChild, 1);
        const vxCat = rg.getBoundingClientRect().left < vx.getBoundingClientRect().left;
        const ck = document.querySelector(".o-mo-banglenh .phim-tat")?.getBoundingClientRect().width || 0;
        document.body.insertAdjacentHTML("beforeend", '<div class="crumbs card" id="u2-cr"><a href="#">Tiến độ</a><span class="sep">›</span><span class="cur">Lớp</span></div>');
        const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const rgba = s => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
        const lum = ([r, g, b]) => { const f = c => (c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const c = rgba(getComputedStyle(document.querySelector("#u2-cr .sep")).color), n = rgba(getComputedStyle(document.getElementById("u2-cr")).backgroundColor);
        const a = c[3] / 255, tr = [0, 1, 2].map(i => c[i] * a + n[i] * (1 - a));
        const L1 = lum(tr), L2 = lum(n);
        return { tay, ck, vxCat, tl: (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05) };
      });
      const loi = [];
      if (!d.tay) loi.push("máy tính mất tay cầm ⠿ (sửa quá tay)");
      if (!d.ck) loi.push("máy tính mất chữ Ctrl K");
      if (d.tl < 4.5) loi.push(`dấu › đường dẫn tương phản ${d.tl.toFixed(2)} (< 4.5)`);
      if (d.vxCat) loi.push("«Vừa xem» cắt mất ĐẦU tên bộ (chỉ thấy phần giữa)");
      ghi("rà soát 20/12 U2: @1366 chuột — giữ tay cầm ⠿ + Ctrl K; dấu › ≥ 4.5:1; «Vừa xem» thấy đầu tên", !loi.length, loi.join(" · "));
      await p.close(); await ctx.close();
    }
    {
      // 768px máy tính bảng cảm ứng: vùng chạm ≥ 44px, không chữ "Ctrl K"; thẻ lớp Tổng quan — ba số cùng MỘT hàng
      const { p, ctx } = await mo(768, 1024, true);
      const thap = await p.evaluate(`(${DO_THAP})()`);
      const ck = await p.evaluate(() => document.querySelector(".o-mo-banglenh .phim-tat")?.getBoundingClientRect().width ?? -1);
      ghi("rà soát 20/12 U2: @768 cảm ứng — mọi tab/nút ≥ 44px, ẩn «Ctrl K»", !thap.length && ck === 0,
          [...new Set(thap)].slice(0, 5).join(", ") + (ck !== 0 ? ` · Ctrl K rộng ${ck}px` : ""));
      await p.evaluate(() => { document.body.insertAdjacentHTML("beforeend", '<div style="width:290px"><div class="ov-the-so" id="u2-so"><span><b>0/2</b>đã học hôm nay</span><span><b>75%</b>đúng tuần này</span><span><b>0</b>từ quá hạn</span></div></div>'); });
      const top = await p.evaluate(() => [...document.querySelectorAll("#u2-so > span")].map(e => Math.round(e.getBoundingClientRect().top)));
      ghi("rà soát 20/12 U2: thẻ lớp Tổng quan — 3 số một hàng (thẻ hẹp 290px, như ở 768px)", new Set(top).size === 1, "đỉnh các số: " + top.join(", "));
      await p.close(); await ctx.close();
    }
    {
      // Đoán từ @390 cảm ứng: nút Dừng lúc chơi + hai nút màn kết quả ≥ 44px
      const { p, ctx } = await mo(390, 844, true, "doan-tu.html?thay");
      const h = await p.evaluate(() => {
        document.getElementById("dt-choi").classList.remove("hidden"); document.getElementById("dt-ket").classList.remove("hidden");
        return ["dt-dung-lai", "dt-choi-lai", "dt-doi"].map(id => [id, Math.round(document.getElementById(id).getBoundingClientRect().height)]);
      });
      const thap = h.filter(([, v]) => v < 44);
      ghi("rà soát 20/12 U2: Đoán từ @390 — Dừng / Chơi lại / Đổi bộ ≥ 44px", !thap.length, thap.map(([i, v]) => i + " " + v + "px").join(" · "));
      await p.close(); await ctx.close();
    }
  }

  // --- đề xuất gộp S3 UE7 · UE8 · UE9 · UE10 ---
  {
    const mo = async (w, h, cham) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...(cham ? { isMobile: true, hasTouch: true } : {}) });
      await ctx.addInitScript(GIA);
      await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      const p = await ctx.newPage();
      await p.goto(goc + "hoc-sinh.html", { waitUntil: "load" }); await p.waitForTimeout(400);
      await p.evaluate(() => closeModal());
      return { ctx, p };
    };
    // UE7: Nối từ @360 — từ rất dài chữ nhỏ một bậc và ngắt có gạch nối (trước "deinstitutionaliza / tion")
    { const { ctx, p } = await mo(360, 740, true);
      const kq = await p.evaluate(() => {
        switchView("session");
        curSession = { id: "s3", question_order: [], current_index: 0, kind: "set_exercise" };
        renderMatchingGroup({ kind: "matching_meaning", group: [
          { word_id: "A", sense_id: "sA", term: "deinstitutionalization", right: "phi thể chế hoá" },
          { word_id: "B", sense_id: "sB", term: "arid", right: "khô cằn" }] });
        const o = id => document.querySelector("#m-left .match-item[data-id='" + id + "']");
        const cs = e => getComputedStyle(e);
        return { dai: parseFloat(cs(o("sA")).fontSize), ngan: parseFloat(cs(o("sB")).fontSize),
                 gach: cs(o("sA")).hyphens, lang: o("sA").lang, ngang: document.documentElement.scrollWidth - innerWidth };
      });
      ghi("ĐỀ XUẤT GỘP S3 UE7: Nối từ @360 — từ rất dài chữ nhỏ một bậc, ngắt có gạch nối, không tràn",
          kq.dai < kq.ngan && kq.gach === "auto" && kq.lang === "en" && kq.ngang <= 0, JSON.stringify(kq));
      // UE10: "Câu 12/12" ở góc không đẩy thanh tiến độ ra ngoài
      const dem = await p.evaluate(() => { const e = document.getElementById("bai-dem"); e.textContent = "Câu 12/12";
        const r = e.getBoundingClientRect(); return { phai: Math.round(r.right), w: innerWidth, cao: Math.round(r.height) }; });
      ghi("ĐỀ XUẤT GỘP S3 UE10: @360 'Câu 12/12' nằm gọn một dòng trong màn", dem.phai <= dem.w && dem.cao < 30, JSON.stringify(dem));
      await ctx.close(); }
    // UE8: Tiến độ trên điện thoại mặc định 7 ngày; máy tính giữ 14
    for (const [w, h, cham, mong] of [[390, 844, true, "7 ngày"], [1366, 860, false, "14 ngày"]]) {
      const { ctx, p } = await mo(w, h, cham);
      const kq = await p.evaluate(async () => { await showMyProgress().catch(() => {});
        await new Promise(r => setTimeout(r, 300));
        return document.querySelector("#pg-chart .act-pills button.active")?.textContent || "(không có)"; });
      ghi(`ĐỀ XUẤT GỘP S3 UE8: biểu đồ Tiến độ @${w} mặc định «${mong}»`, kq === mong, "đang chọn: " + kq);
      await ctx.close();
    }
    // UE9: chạm ô "?" → giải thích bung NGAY DƯỚI ô (không toast 3 giây); chạm lại thì gấp
    { const { ctx, p } = await mo(390, 844, true);
      await p.evaluate(() => { document.querySelector(".container").insertAdjacentHTML("beforeend",
        '<div class="kpi" id="s3-kpi"><div class="k-val">3</div><div class="k-lab">Đạt chuỗi <span class="k-hoi" tabindex="0" role="note" data-tip="Ngày em làm đủ ba mục ôn">?</span></div></div>'); });
      await p.tap("#s3-kpi .k-hoi"); await p.waitForTimeout(150);
      const mo1 = await p.evaluate(() => { const g = document.querySelector("#s3-kpi .k-giai"), k = document.querySelector("#s3-kpi .k-lab");
        return { chu: g ? g.textContent : "", duoi: g ? g.getBoundingClientRect().top >= k.getBoundingClientRect().bottom - 1 : false,
                 thay: g ? g.getBoundingClientRect().height > 0 : false, toast: document.getElementById("toast")?.textContent || "" }; });
      await p.tap("#s3-kpi .k-hoi"); await p.waitForTimeout(150);
      const gap = await p.evaluate(() => !document.querySelector("#s3-kpi .k-giai"));
      const loi = [];
      if (!/đủ ba mục/.test(mo1.chu) || !mo1.thay) loi.push("không bung lời giải dưới ô: " + JSON.stringify(mo1));
      else if (!mo1.duoi) loi.push("lời giải không nằm dưới nhãn");
      if (/đủ ba mục/.test(mo1.toast)) loi.push("vẫn hiện toast");
      if (!gap) loi.push("chạm lại không gấp");
      ghi("ĐỀ XUẤT GỘP S3 UE9: @390 chạm «?» bung giải thích ngay dưới ô, chạm lại gấp, không toast", !loi.length, loi.join(" · "));
      await ctx.close(); }
  }

  // --- ĐỀ XUẤT GỘP S2 A14 A15 A16 A18 B13 --- (trình duyệt thật: lớp 40 em, bộ tên dài)
  {
    const TEN_BO = "CP.FT130 - AUG W1 — Từ vựng chủ đề môi trường và biến đổi khí hậu";
    const KHO = { classes: [{ id: "c1", name: "Lớp 8A1", sort_order: 0, level: "5.5" }],
      students: Array.from({ length: 40 }, (_, i) => ({ id: "s" + i, display_name: "Nguyễn Hoàng Phương Thảo " + i, username: "em" + i,
        class_id: "c1", is_active: true, level: "5.5", sort_order: i, password_plain: i % 2 ? "abc" + i : null })),
      vocab_set_groups: [{ id: "g1", name: "IELTS", sort_order: 0 }],
      vocab_sets: [{ id: "set1", title: TEN_BO, group_id: "g1", is_published: true, sort_order: 0, description: "" },
                   { id: "set2", title: "Unit 4 — Technology", group_id: "g1", is_published: true, sort_order: 1, description: "" }],
      vocab_words: ["sustainable", "deforestation", "habitat", "emission"].map((t, i) => ({ id: "w" + i, term: t, phonetic: "/ˈhæbɪtæt/", set_id: "set1",
        word_senses: [{ id: "d" + i, part_of_speech: "noun", definition: "nghĩa tiếng Việt khá dài của từ số " + i, sort_order: 0,
          word_synonyms: [{ synonym_text: "surroundings" }, { synonym_text: "environment" }] }] })) };
    const GIA_S2 = `window.supabase = { createClient: () => {
      const KHO = ${JSON.stringify(KHO)};
      const tu = t => { const q = {}; let mot = false; const self = () => q;
        ["select","eq","neq","in","is","not","gte","lte","gt","lt","or","filter","match","contains","order","limit",
         "range","insert","update","delete","upsert"].forEach(m => q[m] = self);
        q.single = q.maybeSingle = () => { mot = true; return q; };
        q.then = r => { const ds = (KHO[t] || []).map(x => ({ ...x }));
          return Promise.resolve({ data: mot ? ds[0] || null : ds, count: ds.length, error: null }).then(r); };
        return q; };
      return { from: tu, rpc: () => Promise.resolve({ data: null, error: { code: "PGRST202", message: "Could not find the function" } }) };
    } };`;
    const mo = async (w, h, dt) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: dt, hasTouch: dt });
      await ctx.addInitScript(GIA); await ctx.addInitScript(GIA_S2);
      await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      const p = await ctx.newPage();
      await p.goto(goc + "admin.html", { waitUntil: "load" }); await p.waitForTimeout(500);
      return { p, ctx };
    };
    for (const [w, h, dt] of [[1366, 860, false], [768, 1024, true]]) {
      const { p, ctx } = await mo(w, h, dt);
      await p.evaluate(() => showTab("classes")); await p.waitForTimeout(600);
      const r = await p.evaluate(() => {
        const tr = [...document.querySelectorAll("#cls-cards tr[data-stu]")].filter(e => e.getBoundingClientRect().height > 0);
        const th = tr[0]?.closest("table").querySelector("thead th");
        const cao = tr.map(e => e.getBoundingClientRect().height), tb = cao.reduce((a, b) => a + b, 0) / (cao.length || 1);
        // ô hoạt động (cột 4) một dòng: mọi nhãn cùng một hàng
        const haiDong = tr.filter(e => { const t = [...e.children[3].children].map(x => x.getBoundingClientRect().top); return Math.max(...t) - Math.min(...t) > 12; }).length;
        tr[30]?.scrollIntoView({ block: "center" });
        const tb2 = document.querySelector(".topbar").getBoundingClientRect(), r2 = th?.getBoundingClientRect();
        const giua = r2 && document.elementFromPoint(r2.left + 10, r2.top + r2.height / 2);
        return { n: tr.length, tb: Math.round(tb), haiDong, thead: [...(tr[0]?.closest("table").querySelectorAll("thead th") || [])].map(x => x.textContent.trim()),
          thTop: r2 ? Math.round(r2.top) : null, barDay: Math.round(tb2.bottom), thThay: !!giua && !!giua.closest("thead"),
          tran: document.documentElement.scrollWidth > innerWidth + 1 };
      });
      const loi = [];
      if (r.n !== 40) loi.push(`thấy ${r.n}/40 dòng`);
      if (r.thead.some(t => /Mật khẩu/.test(t))) loi.push("bảng còn cột Mật khẩu");
      // trước B13: 106px/dòng với lớp này (mật khẩu + hoạt động 2–3 dòng). Nay ô tên (tên + tên đăng nhập) quyết định chiều cao.
      if (w === 1366 && r.tb > 70) loi.push(`mỗi dòng cao TB ${r.tb}px (> 70)`);
      if (w === 1366 && r.haiDong) loi.push(`${r.haiDong} dòng có ô hoạt động xuống 2 hàng`);
      if (r.tran) loi.push("trang tràn ngang");
      if (r.thTop === null || r.thTop < r.barDay - 1 || r.thTop > r.barDay + 4 || !r.thThay)
        loi.push(`cuộn xuống: dòng tiêu đề cột ở y=${r.thTop} (thanh trên đáy ${r.barDay}), ${r.thThay ? "" : "bị che/không dính"}`);
      if (w === 1366) {
        await p.evaluate(() => document.querySelector("#cls-cards tr[data-stu] button[aria-label='Việc khác']").click()); await p.waitForTimeout(100);
        const pw = await p.evaluate(() => { const e = [...document.querySelectorAll("#hs-menu .ctx-dong")].find(x => /Mật khẩu/.test(x.textContent)); return e ? Math.round(e.getBoundingClientRect().width) : 0; });
        if (!pw) loi.push("máy tính: menu ••• không thấy mật khẩu");
      }
      ghi(`ĐỀ XUẤT GỘP S2 B13+A15 @${w}: lớp 40 em — không cột Mật khẩu${w === 1366 ? " (vào •••), hoạt động 1 dòng" : ""}, tiêu đề cột dính dưới thanh trên`, !loi.length, loi.join(" · ") + ` [TB ${r.tb}px/dòng]`);
      await p.close(); await ctx.close();
    }
    {
      // @390 cảm ứng: Lên/Xuống trong menu •••; Chi tiết bộ = thẻ từng từ, tên bộ không lặp
      const { p, ctx } = await mo(390, 844, true);
      await p.evaluate(() => showTab("classes")); await p.waitForTimeout(600);
      await p.evaluate(() => document.querySelectorAll("#cls-cards tr[data-stu] button[aria-label='Việc khác']")[1].click()); await p.waitForTimeout(100);
      const lx = await p.evaluate(() => [...document.querySelectorAll("#hs-menu button")].filter(b => /Lên trên|Xuống dưới/.test(b.textContent))
        .map(b => Math.round(b.getBoundingClientRect().height)));
      ghi("ĐỀ XUẤT GỘP S2 A16 @390 cảm ứng: menu ••• có Lên trên / Xuống dưới, chạm ≥ 44px", lx.length === 2 && lx.every(x => x >= 44), "chiều cao: " + lx.join(", "));
      await p.evaluate(() => closeMenuHS());
      await p.evaluate(() => openSetDetail("set1")); await p.waitForTimeout(600);
      const b = await p.evaluate(ten => {
        const hien = e => !!e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0;
        const tr = [...document.querySelectorAll("#sd-words tr")].filter(hien);
        const khung = document.querySelector("#sd-words")?.closest(".tablewrap");
        const lap = [document.querySelector("#sd-crumb .cur:last-child"), document.getElementById("sd-doi-bo"), document.getElementById("sd-title")]
          .filter(e => hien(e) && (e.textContent.includes(ten) || [...(e.options || [])].some(o => o.selected && o.textContent.includes(ten)))).length;
        return { n: tr.length, luoi: tr[0] ? getComputedStyle(tr[0]).display : "",
          cuon: !!khung && khung.scrollWidth > khung.clientWidth + 1, tran: document.documentElement.scrollWidth > innerWidth + 1,
          nghia: tr.every(t => { const td = t.children[3]; const r = td.getBoundingClientRect(); return hien(td) && r.right <= innerWidth && /nghĩa/.test(td.textContent); }),
          nut: tr.flatMap(t => [...t.querySelectorAll("button")].map(x => Math.round(Math.min(x.getBoundingClientRect().height, x.getBoundingClientRect().width)))),
          lap };
      }, TEN_BO);
      const loi = [];
      if (b.n !== 4) loi.push(`thấy ${b.n}/4 từ`);
      if (b.luoi !== "grid") loi.push(`dòng từ chưa thành thẻ (display ${b.luoi})`);
      if (b.cuon) loi.push("bảng từ còn cuộn ngang");
      if (b.tran) loi.push("trang tràn ngang");
      if (!b.nghia) loi.push("cột Nghĩa khuất / ra ngoài màn hình");
      if (b.nut.some(x => x < 44)) loi.push("nút của từ < 44px: " + b.nut.join(","));
      ghi("ĐỀ XUẤT GỘP S2 A14 @390: Chi tiết bộ — mỗi từ một thẻ, thấy Nghĩa, không vuốt ngang, nút ≥ 44px", !loi.length, loi.join(" · "));
      ghi("ĐỀ XUẤT GỘP S2 A18 @390: Chi tiết bộ — tên bộ dài chỉ hiện 1 lần (bỏ ở đường dẫn + ô đổi bộ)", b.lap === 1, `hiện ${b.lap} lần`);
      await p.close(); await ctx.close();
    }
    {
      // @1366: Chi tiết bộ vẫn là bảng, vẫn có ô đổi bộ (không sửa quá tay)
      const { p, ctx } = await mo(1366, 860, false);
      await p.evaluate(() => openSetDetail("set1")); await p.waitForTimeout(600);
      const b = await p.evaluate(() => ({ bang: getComputedStyle(document.querySelector("#sd-words").closest("table")).display,
        doi: document.getElementById("sd-doi-bo").getBoundingClientRect().width > 0,
        dd: getComputedStyle(document.querySelector("#sd-crumb .cur:last-child")).display !== "none" }));
      ghi("ĐỀ XUẤT GỘP S2 A14+A18 @1366: Chi tiết bộ vẫn là bảng, giữ ô đổi bộ + đường dẫn đủ", b.bang === "table" && b.doi && b.dd, JSON.stringify(b));
      await p.close(); await ctx.close();
    }
  }

  // --- VÒNG 2 23/12 H may-yeu ---
  // Mạng chậm: engine3.js về muộn 4 giây. Em/thầy bấm tab ngay khi thấy → không được mất cú bấm.
  for (const [ten, trang, tab, mong] of [
    ["em bấm Ôn tập", "hoc-sinh.html", "#nav-review", () => !document.getElementById("view-review-hub").classList.contains("hidden")],
    ["thầy bấm Lớp & HS", "admin.html", 'nav [data-tab="classes"]', () => !document.getElementById("tab-classes").classList.contains("hidden")]]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    await ctx.addInitScript(GIA);
    const p = await ctx.newPage(), loi = [];
    await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
    await p.route("**/js/engine3.js", async r => { await new Promise(x => setTimeout(x, 4000)); await r.continue(); });
    await p.goto(goc + trang, { waitUntil: "commit" });
    await p.waitForSelector(tab); await p.waitForTimeout(700);
    const chu = () => p.evaluate(() => { const c = document.querySelector("#sets-list .cho-lau"); return c && getComputedStyle(c).visibility; });
    if (trang === "hoc-sinh.html" && await chu() !== "hidden") loi.push("chữ chờ hiện ngay cả khi mạng nhanh: " + await chu());
    await p.evaluate(s => document.querySelector(s).click(), tab);
    if (!await p.evaluate(s => document.querySelector(s).classList.contains("active"), tab)) loi.push("bấm xong tab không sáng lên");
    if (trang === "hoc-sinh.html") { await p.waitForTimeout(2700); if (await chu() !== "visible") loi.push("chờ hơn 3 giây mà không có chữ nào: " + await chu()); }
    await p.waitForFunction(() => window._sanSang, null, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(800);
    if (!await p.evaluate(mong)) loi.push("tải xong không mở màn đã bấm");
    ghi(`VÒNG 2 H6 @390: mạng chậm, ${ten} lúc trang chưa tải xong → tab sáng ngay, tải xong mở đúng màn`, !loi.length, loi.join(" · "));
    await ctx.close();
  }

  // --- VÒNG 2 23/12 chu-thuat-ngu --- phóng chữ 200%, màn 320px, focus bằng phím (docs/ra-soat/2026-12-23-chu-thuat-ngu.md)
  {
    const mo = async (w, h, cham, trang, css) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...(cham ? { isMobile: true, hasTouch: true } : {}) });
      await ctx.addInitScript(GIA);
      await ctx.route("**/js/supabase.js", r => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      const p = await ctx.newPage();
      await p.goto(goc + trang, { waitUntil: "load" });
      if (css) await p.addStyleTag({ content: css });
      await p.waitForTimeout(400); await p.evaluate(() => closeModal());
      return { ctx, p };
    };
    for (const rong of [360, 390]) {
      const { ctx, p } = await mo(rong, 844, true, "hoc-sinh.html", "html{font-size:200%}");
      const r = await p.evaluate(() => {
        const g = document.getElementById("home-greet"); g.textContent = "Thuỳ Trang";
        document.getElementById("chip-chuoi").classList.remove("hidden"); document.getElementById("chip-chuoi").textContent = "5 ngày";
        // chữ "Trang" bị bẻ giữa chữ = hai hộp dòng cho cùng một từ
        const t = g.firstChild, k = document.createRange(); k.setStart(t, 5); k.setEnd(t, 10);
        const d = document.createElement("div");
        d.innerHTML = `<div class="mode-ds"><button class="mode-dong"><span class="m-ico">✎</span><span class="m-name">Điền từ — tự gõ</span>
          <span class="m-desc">Nhìn nghĩa tiếng Việt, em tự viết ra từ</span><span class="m-status"><span class="badge">lượt 1/3 hôm nay</span></span></button></div>
          <div class="card set-card"><h3 class="sc-title">CP.FT130 - AUG W1 — Từ vựng chủ đề môi trường và biến đổi khí hậu</h3></div>`;
        document.querySelector(".container").appendChild(d);
        const cat = e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 3;
        const ten = d.querySelector(".m-name").getBoundingClientRect(), st = d.querySelector(".m-status").getBoundingClientRect();
        return { nav: Math.max(...[...document.querySelectorAll(".topbar nav a")].map(a => a.getBoundingClientRect().right)) - screen.width,
          dongTrang: k.getClientRects().length, moTa: cat(d.querySelector(".m-desc")), tenBo: cat(d.querySelector(".sc-title")),
          de: !(st.top >= ten.bottom - 1 || st.left >= ten.right - 1), than: parseFloat(getComputedStyle(document.body).fontSize), ngang: document.documentElement.scrollWidth - screen.width };
      });
      const L = [];
      if (r.nav > 0) L.push(`thanh đáy thò ra ${r.nav}px`);
      if (r.dongTrang > 1) L.push("tên em bị bẻ giữa chữ");
      if (r.moTa) L.push("mô tả dạng bài bị cắt '…'");
      if (r.tenBo) L.push("tên bộ bị cắt");
      if (r.de) L.push("nhãn lượt đè tên dạng");
      if (r.than < 32) L.push("chữ thân không phóng theo máy: " + r.than + "px");
      if (r.ngang > 0) L.push("tràn ngang " + r.ngang);
      ghi(`VÒNG 2 C: phóng chữ 200% @${rong}px trang em — không mất chữ, không đè, không tràn`, !L.length, L.join(" · "));
      await ctx.close();
    }
    { const { ctx, p } = await mo(390, 844, true, "hoc-sinh.html", "html{font-size:200%}");
      const r = await p.evaluate(() => {
        switchView("review-list");
        const dong = (tu, meta) => `<div class="word-row"><div class="w-head"><span class="term">${tu} <button class="btn-icon btn-sm nut-doc">♪</button></span></div>
          <span class="bac-chip w-bac b3">III</span><div class="w-state"><span class="badge">quá hạn 2 ngày</span></div>
          <div class="w-body"><div class="sense-line">(v) bảo tồn</div></div><div class="w-meta">${meta}</div></div>`;
        const ds = document.getElementById("review-list-body"); ds.innerHTML = dong("conserve", `<div class="stat-line">hôm nay chưa làm</div>`);
        const t = ds.querySelector(".term").firstChild, k = document.createRange(); k.setStart(t, 0); k.setEnd(t, 8);
        const c = ds.querySelector(".w-bac"), o = c.getBoundingClientRect(), chu = document.createRange(); chu.selectNodeContents(c);
        const hop = e => e.getBoundingClientRect(), b = hop(ds.querySelector(".badge")), m = hop(ds.querySelector(".stat-line"));
        return { dongTu: k.getClientRects().length, chip: Math.round(chu.getBoundingClientRect().right - o.right), de: b.right > m.left + 1 && b.bottom > m.top + 1 && m.bottom > b.top + 1 };
      });
      ghi("VÒNG 2 C: phóng chữ 200% — danh sách ôn: từ không bị bẻ đôi, ô bậc III không thò chữ, nhãn không đè nhau",
        r.dongTu === 1 && r.chip <= 0 && !r.de, JSON.stringify(r));
      await ctx.close(); }
    { const { ctx, p } = await mo(390, 844, true, "admin.html", "html{font-size:200%}");
      const r = await p.evaluate(() => Math.max(...[...document.querySelectorAll(".topbar nav a, .topbar nav button")].map(a => a.getBoundingClientRect().right)));
      ghi("VÒNG 2 C: phóng chữ 200% @390px trang thầy — 5 tab đều trong màn (xuống hàng)", r <= 390, "tab cuối tới " + Math.round(r) + "px");
      await ctx.close(); }
    for (const trang of ["hoc-sinh.html", "admin.html"]) {   // 1280px phóng 400% = 320px
      const { ctx, p } = await mo(320, 640, false, trang);
      const r = await p.evaluate(async () => {
        const n = document.documentElement.scrollWidth - innerWidth;
        document.querySelector(".nut-cach-hoc")?.focus(); await new Promise(x => setTimeout(x, 700));
        return [n, document.documentElement.scrollWidth - innerWidth];
      });
      ghi(`VÒNG 2 C: ${trang} @320px (phóng 400%) không cuộn ngang`, r.every(x => x <= 0), "tràn " + r.join(" / ") + "px");
      await ctx.close();
    }
    { const { ctx, p } = await mo(1366, 860, false, "admin.html");
      await p.evaluate(() => { document.querySelector(".container").insertAdjacentHTML("afterbegin",
        `<button id="c-truoc">a</button><div class="kpi"><span class="k-hoi" tabindex="0" role="note" data-tip="Lời giải">?</span></div>`); document.getElementById("c-truoc").focus(); });
      await p.keyboard.press("Tab");
      const v = await p.evaluate(() => { const c = getComputedStyle(document.activeElement); return document.activeElement.className + " " + c.outlineStyle; });
      ghi("VÒNG 2 C: trang thầy — Tab tới ô '?' của biểu đồ thấy được viền", /^k-hoi (?!none)/.test(v), v);
      await ctx.close(); }
    // Chỉ dùng bàn phím + trình đọc màn hình
    { const { ctx, p } = await mo(1366, 860, false, "admin.html");
      const ae = () => p.evaluate(() => { const e = document.activeElement; return e.id || e.className || e.tagName; });
      const L = [];
      await p.focus("#bell-btn"); await p.keyboard.press("Enter"); await p.waitForTimeout(200);
      if (await p.getAttribute("#bell-btn", "aria-expanded") !== "true") L.push("chuông mở mà aria-expanded không true");
      await p.keyboard.press("Tab"); await p.keyboard.press("Escape");
      if (await ae() !== "bell-btn") L.push("Esc chuông: focus rơi về " + await ae());
      if (await p.getAttribute("#bell-btn", "aria-expanded") !== "false") L.push("đóng chuông mà aria-expanded không false");
      await p.focus(".nav-cha"); await p.keyboard.press("Enter"); await p.waitForTimeout(100); await p.keyboard.press("Tab"); await p.keyboard.press("Escape");
      if (!/nav-cha/.test(await ae())) L.push("Esc menu Nội dung: focus kẹt ở mục đã ẩn (" + await ae() + ")");
      await p.evaluate(() => showTab("classes"));
      const nay = await p.evaluate(() => [...document.querySelectorAll(".topbar nav [aria-current=page]")].map(a => a.dataset.tab).join());
      if (nay !== "classes") L.push("tab đang mở không có aria-current: " + (nay || "không có"));
      ghi("VÒNG 2 C: trang thầy bằng phím — chuông, menu Nội dung: Esc trả focus về nút; tab đang mở có aria-current", !L.length, L.join(" · "));
      L.length = 0;
      await p.evaluate(() => { students = [{ id: "s1", display_name: "Em Thử", username: "thu", is_active: true }];
        document.querySelector("main").insertAdjacentHTML("afterbegin", `<button id="c-menu" onclick="menuHocSinh(event,'s1')">•••</button><button id="c-ke">b</button>`); });
      await p.focus("#c-menu"); await p.keyboard.press("Enter"); await p.waitForTimeout(100);
      if (!await p.evaluate(() => document.getElementById("hs-menu")?.contains(document.activeElement))) L.push("mở menu mà focus không vào menu");
      await p.keyboard.press("ArrowDown");
      if (!/Xuống dưới/.test(await p.evaluate(() => document.activeElement.textContent))) L.push("↓ không sang việc kế");
      await p.keyboard.press("Escape");
      if (await p.$("#hs-menu")) L.push("Esc không đóng menu"); else if (await ae() !== "c-menu") L.push("Esc: focus rơi về " + await ae());
      ghi("VÒNG 2 C: menu ••• của học sinh dùng được bằng phím (vào menu, ↑↓, Esc về nút)", !L.length, L.join(" · "));
      await p.keyboard.press("Control+k"); await p.waitForTimeout(200); await p.keyboard.press("ArrowDown");
      const bl = await p.evaluate(() => { const o = document.getElementById("bl-o"), m = document.getElementById(o.getAttribute("aria-activedescendant") || "?");
        return m ? m.className + "|" + m.getAttribute("aria-selected") + "|" + m.getAttribute("role") : "không có aria-activedescendant"; });
      ghi("VÒNG 2 C: bảng tìm Ctrl K — phím ↓ báo mục đang chọn cho trình đọc màn hình", /chon\|true\|option/.test(bl), bl);
      await ctx.close(); }
    { const { ctx, p } = await mo(390, 844, true, "hoc-sinh.html");
      const r = await p.evaluate(() => {
        switchView("session");
        renderMatchingGroup({ kind: "matching_meaning", group: [{ word_id: "A", sense_id: "a", term: "arid", right: "khô cằn" }, { word_id: "B", sense_id: "b", term: "vast", right: "rộng lớn" }] });
        const noi = document.activeElement.classList.contains("noi-huong");
        switchView("flashcard");
        fc = { words: { A: { id: "A", term: "arid", word_senses: [{ part_of_speech: "adj", definition: "khô cằn", word_synonyms: [] }] } }, order: ["A"], index: 0, flipped: false, mode: "meaning", label: "x", readonly: true, seen: new Set(), marks: {} };
        try { renderFlashcard(); const truoc = document.getElementById("fc-loa")?.textContent; fc.flipped = true; renderFlashcard();
          return { noi, truoc, sau: document.getElementById("fc-loa")?.textContent }; } catch (e) { return { noi, loi: e.message }; }
      });
      ghi("VÒNG 2 C: Nối từ — sang câu mới focus vào lời dặn, không rơi về đầu trang", r.noi, "");
      ghi("VÒNG 2 C: flashcard — lật thẻ thì trình đọc màn hình đọc mặt sau", /arid/.test(r.truoc || "") && !/khô cằn/.test(r.truoc) && /khô cằn/.test(r.sau || ""), JSON.stringify(r));
      await ctx.close(); }
  }

  // ---------- WEB GIẢ CHO NGƯỜI DÙNG THỬ (kiem-thu/mo-web-gia.js, đợt quy trình mới 24/12) ----------
  {
    let moWebGia, themCanh;
    try { ({ moWebGia } = require("./mo-web-gia.js")); ({ themCanh } = require("./web-gia-canh.js")); }
    catch (e) { ghi("web giả: nạp được mo-web-gia.js + web-gia-canh.js", false, e.message); }
    if (moWebGia) {
      const W = await moWebGia({ thuMuc: APP });
      const ngoai = [];
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      ctx.on("request", r => { const h = new URL(r.url()).hostname; if (h !== "127.0.0.1") ngoai.push(h); });
      const p = await ctx.newPage();
      const loi = []; p.on("pageerror", e => loi.push(e.message));
      await p.goto(W.goc + "hoc-sinh.html?vai=em", { waitUntil: "load" }); await p.waitForTimeout(1500);
      // em: tới một câu trắc nghiệm, bấm một đáp án bằng nút nhìn thấy → kho nhớ, tải lại vẫn còn
      const truoc = W.DB.question_attempts.length;
      try {
        await p.evaluate(() => openSet("set4"));   // bộ mới hạn trong tuần (web-gia-canh.js)
        await p.getByRole("button", { name: "Bài tập" }).click();
        await p.getByText("Chọn nghĩa đúng", { exact: true }).click();
        const vanHoc = p.getByRole("button", { name: "Vẫn học bài tập" });   // nhắc "còn ôn tập chưa xong"
        if (await vanHoc.isVisible({ timeout: 1500 }).catch(() => false)) await vanHoc.click();
        await p.locator("#view-session").getByRole("button", { name: /^[1-4]/ }).first().click({ timeout: 5000 });
      } catch (e) { loi.push("bấm tới đáp án: " + e.message.split("\n")[0]); }
      await p.waitForTimeout(1200);
      const sauBam = W.DB.question_attempts.length;
      await p.reload({ waitUntil: "load" }); await p.waitForTimeout(1200);
      const sauTai = await p.evaluate(async () => (await sb.from("question_attempts").select("id")).data.length).catch(e => e.message);
      ghi("web giả: em trả lời một câu, tải lại trang, câu vẫn được tính", sauBam === truoc + 1 && sauTai === truoc + 1,
        `trước ${truoc} · sau bấm ${sauBam} · sau tải lại ${sauTai} · ${loi.slice(0, 2).join(" | ")}`);
      // kho thật tự điền answered_at (default now()) khi trang chèn thẳng một lượt (đường gửi lại có biên nhận)
      await fetch(W.goc + "__kho", { method: "POST", body: JSON.stringify({ bang: "question_attempts", chuoi: [["insert", [{ student_id: "s1", word_id: "w41", result: "correct" }]]] }) });
      const gioLam = W.DB.question_attempts[W.DB.question_attempts.length - 1].answered_at;
      ghi("web giả: lượt chèn thẳng có giờ làm bài như kho thật", typeof gioLam === "string" && Date.now() - Date.parse(gioLam) < 60e3, String(gioLam));
      const sw = await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
      ghi("web giả: không có service worker", sw === 0, sw + " bản đăng ký");
      // thầy: mở thẳng trang quản trị, không bị đẩy về trang đăng nhập
      const a = await ctx.newPage();
      await a.goto(W.goc + "admin.html?vai=thay", { waitUntil: "load" }); await a.waitForTimeout(1500);
      const chu = await a.locator("body").innerText();
      ghi("web giả: vai thầy mở thẳng trang quản trị", new URL(a.url()).pathname === "/admin.html" && chu.includes("Tổng quan"), a.url());
      // RS 25/12: trang bọc lệnh ghi để xoá đệm + báo khiGhiKho (common.js) — web giả phải giữ phép bọc đó;
      // câu thêm vào kho câu nhận is_active = true như default của kho thật.
      const ghiKho = await a.evaluate(async () => {
        let bao = 0; const cu = window.khiGhiKho; window.khiGhiKho = (...x) => { bao++; return cu && cu(...x); };
        const kq = await sb.from("questions").insert({ id: "q-rs-web-gia", word_id: "w1", kind: "cloze_mc", prompt: "thử" });
        window.khiGhiKho = cu; return { bao, loi: kq && kq.error };
      });
      ghi("web giả: ghi kho qua trang vẫn chạy phép bọc ghi (xoá đệm, báo khiGhiKho)", ghiKho.bao > 0 && !ghiKho.loi, JSON.stringify(ghiKho));
      const qMoi = W.DB.questions.find(q => q.id === "q-rs-web-gia");
      ghi("web giả: câu mới thêm có is_active = true như kho thật", qMoi && qMoi.is_active === true, JSON.stringify(qMoi));
      ghi("web giả: không gọi ra ngoài", !ngoai.length, [...new Set(ngoai)].join(", "));
      const cfg = await (await fetch(W.goc + "js/config.js")).text(), cfgDia = path.join(APP, "js", "config.js");
      ghi("web giả: js/config.js là bản giả, không phải tệp trên đĩa",
        cfg.includes("APP_CONFIG") && (!fs.existsSync(cfgDia) || cfg !== fs.readFileSync(cfgDia, "utf8")), cfg.slice(0, 80));
      const la = await (await fetch(W.goc + "__kho", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bang: "students", chuoi: [["khongCo", []]] }) })).json();
      ghi("web giả: lệnh lạ báo lỗi", /web giả chưa hỗ trợ: khongCo/.test(la.error && la.error.message), JSON.stringify(la));
      const D = W.DB;
      // em s1 ≥ 20 từ đang học: dưới mốc này trang em không tính chuỗi, cảnh "chuỗi 5 ngày" sẽ vô lý
      const tuS1 = D.srs_states.filter(r => r.student_id === "s1" && !r.is_retired).length;
      ghi("web giả: đủ cảnh (≥ 2 lớp, ≥ 6 em, có em bị khoá, em An ≥ 20 từ đang học)", typeof themCanh === "function" && D.classes.length >= 2
        && D.students.length >= 6 && D.students.some(s => s.is_active === false) && tuS1 >= 20, `${D.classes.length} lớp · ${D.students.length} em · An ${tuS1} từ`);
      await ctx.close(); await W.dong();

      // W2: ngày giả hai phía (trình duyệt + kho giả) cùng đổi · mạng lỗi
      const RD = Date;
      const N = await moWebGia({ thuMuc: APP, ngay: "2027-01-04" });
      const c2 = await browser.newContext({ viewport: { width: 390, height: 844 } }), q = await c2.newPage();
      await q.goto(N.goc + "hoc-sinh.html?vai=em", { waitUntil: "load" }); await q.waitForTimeout(800);
      const n1 = await q.evaluate(() => ngayVN()).catch(e => e.message);
      N.doiNgay("2027-01-05");
      await q.reload({ waitUntil: "load" }); await q.waitForTimeout(800);
      const n2 = await q.evaluate(() => ngayVN()).catch(e => e.message), may = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
      await c2.close(); await N.dong();
      ghi("web giả: ngày giả hai phía khớp", n1 === "2027-01-04" && n2 === "2027-01-05" && may === "2027-01-05" && Date === RD,
        `trang ${n1} → ${n2} · máy chủ ${may} · đồng hồ trả lại: ${Date === RD}`);
      const L = await moWebGia({ thuMuc: APP, mang: "loi" });
      const c3 = await browser.newContext({ viewport: { width: 390, height: 844 } }), r = await c3.newPage();
      await r.goto(L.goc + "hoc-sinh.html?vai=em", { waitUntil: "load" }); await r.waitForTimeout(2500);
      const chuLoi = await r.locator("body").innerText();
      await c3.close(); await L.dong();
      ghi("web giả: mạng lỗi — trang em báo mạng", /mạng/i.test(chuLoi), chuLoi.replace(/\s+/g, " ").slice(0, 120));
    }
  }

  // ---------- NDT E: trang em sửa theo người dùng thử (24/12/2026) ----------
  {
    const { moWebGia } = require("./mo-web-gia.js");
    // mang.kieu: tot · mat (rớt ngay) · mat-cham (0,6 giây rồi rớt) · treo (không bao giờ trả lời) · tre (kho nhận ngay, trả lời sau 6 giây)
    const moEm = async (rong = 390, cao = 844, toi = false, sua = null) => {
      const W = await moWebGia({ thuMuc: APP }), mang = { kieu: "tot" };
      if (sua) sua(W.DB);
      const ctx = await browser.newContext({ viewport: { width: rong, height: cao }, isMobile: rong < 700, hasTouch: rong < 700, colorScheme: toi ? "dark" : "light" });
      const p = await ctx.newPage(), loiJs = [];
      p.on("pageerror", e => loiJs.push(e.message));
      await p.route("**/__kho", async r => {
        const k = mang.kieu;
        if (k === "treo") return;
        if (k === "mat") return r.abort();
        if (k === "mat-cham") { await new Promise(x => setTimeout(x, 600)); return r.abort().catch(() => {}); }
        if (k === "tre") { const t = await r.fetch(); await new Promise(x => setTimeout(x, 6000)); return r.fulfill({ response: t }).catch(() => {}); }
        return r.continue();
      });
      await p.goto(W.goc + "hoc-sinh.html?vai=em", { waitUntil: "load" });
      await p.waitForFunction(() => document.querySelector("#sets-list .set-card") && document.querySelector("#cta-main b"), null, { timeout: 8000 });
      return { W, mang, ctx, p, loiJs, dong: async () => { await ctx.close(); await W.dong(); } };
    };
    const vaoBai = async (p, dang = "Chọn nghĩa đúng") => {
      await p.evaluate(() => openSet("set4"));
      await p.getByRole("button", { name: "Bài tập" }).click();
      await p.getByText(dang, { exact: true }).click();
      const van = p.getByRole("button", { name: "Vẫn học bài tập" });
      await Promise.race([van.waitFor({ timeout: 4000 }).then(() => van.click()), p.waitForSelector("#session-area .the-de", { timeout: 4000 })]).catch(() => {});
      await p.waitForSelector("#session-area .the-de", { timeout: 4000 });
    };
    const thu = async (ten, viec) => { let kq; try { kq = await viec(); } catch (e) { kq = "nổ: " + e.message.split("\n")[0]; } ghi(ten, kq === true, String(kq)); };
    const VAN_MAT = "Vẫn chưa có mạng — em thử lại sau ít phút nhé.";

    await Promise.all([
      thu("NDT A2: Trang chủ mất mạng, bấm Thử lại → nút 'Đang thử lại…' bị khoá, hụt nữa thì nói vẫn chưa có mạng; có mạng thì hết băng", async () => {
        const { p, mang, dong } = await moEm(), L = [];
        try {
          mang.kieu = "mat"; await p.evaluate(() => { bustQueryCache(); return showHome(); });
          const bang = p.locator('[data-cb="tai-trang-chu"]'), nut = bang.locator(".cb-btn");
          mang.kieu = "mat-cham"; await nut.click(); await p.waitForTimeout(150);
          if (!await nut.count()) L.push("bấm xong nút biến mất");
          else if (!/Đang thử lại…/.test(await nut.innerText()) || !await nut.isDisabled()) L.push("đang thử mà nút ghi «" + await nut.innerText() + "», khoá: " + await nut.isDisabled());
          await p.waitForTimeout(1500);
          const chu = await bang.innerText().catch(() => "(mất băng)");
          if (!chu.includes(VAN_MAT)) L.push("thử hụt mà băng ghi: " + chu);
          if (await nut.isDisabled().catch(() => true)) L.push("thử hụt xong nút vẫn khoá");
          mang.kieu = "tot"; await nut.click(); await p.waitForTimeout(1200);
          if (await bang.count()) L.push("có mạng rồi mà băng còn");
          if (!await p.locator("#sets-list .set-card").count()) L.push("có mạng rồi mà không có bộ");
        } finally { await dong(); }
        return L.length ? L.join(" · ") : true;
      }),
      thu("NDT A2: Trang chủ tải hụt phần ôn, bấm 'Thử lại' được rồi → nút 'Ôn tập hôm nay' vào thẳng bài, không tải lại Trang chủ", async () => {
        const { p, dong } = await moEm(), L = [];
        try {
          // chỉ phần ôn tải hụt: nút lớn thành "Không tải được dữ liệu"
          await p.evaluate(() => { window._gocRv = reviewBucketStatus; reviewBucketStatus = async () => { throw new Error("Failed to fetch"); }; return showHome(); });
          const nut = p.locator("#cta-main");
          if (!/Không tải được dữ liệu/.test(await nut.innerText())) L.push("chưa dựng được cảnh tải hụt: " + await nut.innerText());
          await p.evaluate(() => { reviewBucketStatus = window._gocRv; });
          await nut.click(); await p.waitForFunction(() => /Ôn tập hôm nay/.test(document.getElementById("cta-main").innerText), null, { timeout: 5000 });
          await nut.click(); await p.waitForSelector("#session-area .the-de", { timeout: 4000 }).catch(() => L.push("bấm nút chính mà không vào bài"));
        } finally { await dong(); }
        return L.length ? L.join(" · ") : true;
      }),
      thu("NDT A3: tải lại trang khi mất mạng → chỉ còn thông báo lỗi, không còn 'Đang tải…' / 'chờ thêm'", async () => {
        const { p, mang, dong } = await moEm(), L = [];
        try {
          mang.kieu = "mat"; await p.reload({ waitUntil: "load" }); await p.waitForTimeout(3600);   // chữ chờ hiện sau 3 giây
          const chu = await p.locator("body").innerText();
          if (!/Chưa tải được/.test(chu)) L.push("không báo lỗi");
          if (/Đang tải|chờ thêm/.test(chu)) L.push("còn chữ chờ: " + chu.match(/.{0,20}(Đang tải|chờ thêm).{0,30}/)[0]);
          if (await p.locator("#view-home .sk:visible, #view-home [aria-busy=true]:visible").count()) L.push("còn khung chờ xám");
        } finally { await dong(); }
        return L.length ? L.join(" · ") : true;
      }),
      ...[["mat", "rớt mạng"], ["treo", "sóng treo, không báo lỗi"]].map(([kieu, ten]) =>
        thu(`NDT B3: ${ten} giữa câu → 'Đang lưu…' ngay, 'Thử lại' trong 5 giây; bấm hai lần liền khi có mạng → câu vào kho đúng một lần`, async () => {
          const { p, mang, W, dong, loiJs } = await moEm(), L = [];
          try {
            await vaoBai(p);
            const truoc = W.DB.question_attempts.length;
            mang.kieu = kieu; await p.locator(".choice").first().click(); const t0 = Date.now();
            await p.waitForTimeout(500);
            if (!await p.locator("#answer-zone .dang-luu:visible").count()) L.push("không có chữ Đang lưu… dưới câu");
            await p.waitForSelector("#btn-luu-lai", { timeout: 9000 }).catch(() => {});
            const giay = (Date.now() - t0) / 1000;
            if (giay > 5) L.push("nút Thử lại hiện sau " + giay.toFixed(1) + " giây");
            if (await p.locator(".dang-luu").count()) L.push("có thẻ Thử lại rồi mà còn chữ Đang lưu…");
            if (kieu === "mat") {
              mang.kieu = "mat-cham"; const nut = p.locator("#btn-luu-lai");
              await nut.click(); await p.waitForTimeout(150);
              if (!/Đang thử lại…/.test(await nut.innerText()) || !await nut.isDisabled()) L.push("đang thử mà nút ghi «" + await nut.innerText() + "»");
              await p.waitForFunction(c => document.querySelector(".phan-hoi.luu")?.textContent.includes(c), VAN_MAT, { timeout: 9000 })
                .catch(() => L.push("thử hụt mà thẻ không nói vẫn chưa có mạng"));
              await p.waitForFunction(() => document.querySelector("#btn-luu-lai:not(:disabled)"), null, { timeout: 9000 });
            }
            mang.kieu = "tot";
            await p.evaluate(() => { const n = document.getElementById("btn-luu-lai"); n.click(); n.click(); });
            await p.waitForSelector(".phan-hoi.dung, #btn-next", { timeout: 25000 });
            await p.waitForTimeout(600);
            const them = W.DB.question_attempts.length - truoc, vt = await p.evaluate(() => curSession.current_index);
            if (them !== 1) L.push("kho thêm " + them + " dòng, phải 1");
            if (vt !== 1) L.push("vị trí câu " + vt + ", phải 1");
            if (loiJs.length) L.push("lỗi JS " + loiJs[0]);
          } finally { await dong(); }
          return L.length ? L.join(" · ") : true;
        })),
      thu("NDT B3: mạng chậm 6 giây → thẻ Thử lại hiện rồi tự đi tiếp khi lưu xong, một dòng, không nhảy cóc câu", async () => {
        const { p, mang, W, dong } = await moEm(), L = [];
        try {
          await vaoBai(p);
          const truoc = W.DB.question_attempts.length;
          mang.kieu = "tre"; await p.locator(".choice").first().click();
          await p.waitForSelector("#btn-luu-lai", { timeout: 5500 }).catch(() => L.push("không hiện thẻ"));
          await p.waitForSelector(".phan-hoi.dung, #btn-next", { timeout: 6000 }).catch(() => L.push("lưu xong mà không đi tiếp"));
          await p.waitForTimeout(600);
          const them = W.DB.question_attempts.length - truoc, vt = await p.evaluate(() => curSession.current_index);
          if (them !== 1 || vt !== 1) L.push(`kho thêm ${them} dòng, vị trí ${vt}`);
        } finally { await dong(); }
        return L.length ? L.join(" · ") : true;
      }),
      thu("CR: em thoát bài lúc câu còn đang lưu, lưu xong muộn → gói từ đến hạn cũ bị bỏ, Trang chủ / Ôn tập đếm lại", async () => {
        const { p, mang, W, dong } = await moEm(), L = [];
        try {
          await vaoBai(p); const truoc = W.DB.question_attempts.length;
          mang.kieu = "tre"; await p.locator(".choice").first().click(); await p.waitForTimeout(300);
          mang.kieu = "tot"; await p.evaluate(async () => { confirmExit(); await layBuckets(); curBuckets._cu = true; });
          await p.waitForTimeout(5000);                                  // qua mốc 4,5 giây, lượt lưu vẫn đang bay
          if (!await p.evaluate(() => curBuckets?._cu)) L.push("chưa dựng được cảnh: gói cũ mất trước khi lưu xong");
          await p.waitForTimeout(2500);
          if (W.DB.question_attempts.length !== truoc + 1) L.push("câu không vào kho");
          if (await p.evaluate(() => !!curBuckets?._cu)) L.push("câu đã lưu mà vẫn dùng gói từ đến hạn cũ");
          if (await p.evaluate(() => answering)) L.push("khoá trả lời còn kẹt");
        } finally { await dong(); }
        return L.length ? L.join(" · ") : true;
      }),
      thu("NDT B3: em thoát ra khi thẻ Thử lại đang chờ, lưu xong muộn → không vẽ đè lên màn khác", async () => {
        const { p, mang, dong, loiJs } = await moEm(), L = [];
        try {
          await vaoBai(p);
          mang.kieu = "tre"; await p.locator(".choice").first().click();
          await p.waitForSelector("#btn-luu-lai", { timeout: 5500 });
          mang.kieu = "tot"; await p.evaluate(() => confirmExit()); await p.waitForTimeout(3500);
          const o = await p.evaluate(() => ({ man: curView, khoa: answering }));
          if (o.man !== "set" || o.khoa) L.push(JSON.stringify(o));
          if (loiJs.length) L.push(loiJs[0]);
        } finally { await dong(); }
        return L.length ? L.join(" · ") : true;
      })
    ]);

    // ---- E2: biểu đồ "7 ngày" + chữ nhỏ ----
    const moTienDo = async (rong, toi, ngay) => {
      const M = await moEm(rong, 844, toi);
      await M.p.evaluate(() => showMyProgress());
      await M.p.waitForSelector("#pg-chart .ch-svg", { timeout: 6000 });
      await M.p.evaluate(k => drawActivity("pg-chart", k), ngay);
      return M;
    };
    const doBieuDo = p => p.evaluate(() => {
      const w = document.querySelector("#pg-chart .ch-wrap"), k = w.getBoundingClientRect(), s = w.querySelector(".ch-svg");
      const tiLe = s.getBoundingClientRect().width / s.viewBox.baseVal.width, ngay = [...w.querySelectorAll(".ch-day")];
      return { tran: w.scrollWidth > w.clientWidth + 1, trang: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        thay: ngay.filter(t => { const r = t.getBoundingClientRect(); return r.left >= k.left - 1 && r.right <= k.right + 1; }).length, tong: ngay.length,
        chong: ngay.some((t, i) => i && t.getBoundingClientRect().left < ngay[i - 1].getBoundingClientRect().right),
        co: Math.min(...ngay.map(t => parseFloat(getComputedStyle(t).fontSize) * tiLe)),
        cuoi: ngay[ngay.length - 1].getBoundingClientRect().right <= k.right + 1,
        vuot: /Vuốt ngang để xem các ngày trước/.test(document.getElementById("pg-chart").innerText) };
    });
    await Promise.all([
      ...[[390, false], [360, true]].map(([rong, toi]) => thu(`NDT A1: Tiến độ em @${rong}px${toi ? " nền tối" : ""}, '7 ngày' → thấy đủ 7 nhãn ngày, không cuộn ngang, không có lời vuốt`, async () => {
        const { p, dong } = await moTienDo(rong, toi, "7");
        try { const d = await doBieuDo(p); return d.thay === 7 && !d.tran && !d.vuot && !d.chong && d.trang <= 0 && d.co >= 12 ? true : JSON.stringify(d); } finally { await dong(); }
      })),
      ...["14", "30"].map(k => thu(`NDT A1: Tiến độ em @390px nền tối, '${k} ngày' → biểu đồ tràn thì có lời vuốt, mở ở ngày mới nhất, trang không tràn ngang, nhãn ngày ≥ 12px`, async () => {
        const { p, dong } = await moTienDo(390, true, k);
        try { const d = await doBieuDo(p); return d.tran === d.vuot && d.tran && d.cuoi && !d.chong && d.trang <= 0 && d.co >= 12 ? true : JSON.stringify(d); } finally { await dong(); }
      })),
      thu("NDT A1: máy tính 1366, '1 tháng' → không tràn, không có lời vuốt; xoay ngang điện thoại thì vẽ lại, hết tràn hết lời vuốt", async () => {
        const L = [], M = await moTienDo(1366, false, "30");
        try { const d = await doBieuDo(M.p); if (d.tran || d.vuot || d.chong || d.co < 12) L.push("1366: " + JSON.stringify(d)); } finally { await M.dong(); }
        const N = await moTienDo(390, false, "14");
        try { await N.p.setViewportSize({ width: 844, height: 390 }); await N.p.waitForTimeout(400);
          const d = await doBieuDo(N.p); if (d.tran || d.vuot || d.co < 12) L.push("xoay ngang: " + JSON.stringify(d)); } finally { await N.dong(); }
        return L.length ? L.join(" · ") : true;
      }),
      thu("NDT A5: chữ phụ ở Tiến độ và Trang chủ của em ≥ 13,6px (trừ nhãn thanh dưới, dấu '?', số % trong thanh)", async () => {
        const { p, dong } = await moTienDo(390, false, "7");
        const nho = () => p.evaluate(() => [...new Set([...document.querySelectorAll("#view-progress *, #view-home *")].filter(e => e.offsetParent
          && !e.closest("svg, .k-hoi, .sr-only, .sm-bar, .s-bar, .w-bar, .bar") && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13.59)
          .map(e => (e.className || e.tagName) + " " + getComputedStyle(e).fontSize + " «" + e.textContent.trim().slice(0, 24) + "»"))].slice(0, 8));
        try {
          await p.evaluate(() => document.querySelectorAll("#view-progress details > summary").forEach(o => o.click())); await p.waitForTimeout(300);
          const a = await nho(); await p.evaluate(() => showHome()); await p.waitForTimeout(500);
          const b = await nho(); return a.length + b.length ? "Tiến độ: " + a.join(", ") + " · Trang chủ: " + b.join(", ") : true;
        } finally { await dong(); }
      })
    ]);

    // ---- E3: câu chọn vừa mở không được có ô nào sáng như đã chọn sẵn ----
    const khacNhau = p => p.evaluate(() => {
      const k = [...document.querySelectorAll(".choice")].map(b => { const c = getComputedStyle(b); return [c.borderColor, c.backgroundColor, c.outlineStyle, c.boxShadow, c.filter].join("|"); });
      return new Set(k).size === 1 ? "" : "ô " + (k.findIndex(x => k.filter(y => y === x).length === 1) + 1) + " khác các ô còn lại: " + k.join("  ");
    });
    await Promise.all([[390, "điện thoại"], [1366, "máy tính"]].map(([rong, ten]) =>
      thu(`NDT A4: ${ten} — câu chọn vừa mở và câu kế tiếp không ô nào sáng sẵn; rê chuột, Tab, phím 1–4 vẫn dùng được`, async () => {
        const { p, dong } = await moEm(rong), L = [];
        try {
          await vaoBai(p); await p.mouse.move(5, 5);
          const giua = async i => { const b = await p.locator(".choice").nth(i).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
          // con trỏ / ngón tay đang nằm đúng chỗ ô 4 sắp hiện (em vừa bấm nút ở đó)
          const [x, y] = await giua(3);
          await p.evaluate(() => { document.getElementById("session-area").innerHTML = ""; }); await p.mouse.move(x, y); await p.evaluate(() => renderQuestion()); await p.waitForTimeout(250);
          let k = await khacNhau(p); if (k) L.push("câu một: " + k);
          // trả lời bằng cách bấm ô 4, sang câu hai
          await p.mouse.click(x, y); await p.waitForSelector("#btn-next, .phan-hoi.dung"); if (await p.locator("#btn-next").count()) await p.keyboard.press("Enter");
          await p.waitForFunction(() => curSession.current_index === 1 && document.querySelector(".choice:not(:disabled)"), null, { timeout: 4000 }); await p.waitForTimeout(250);
          k = await khacNhau(p); if (k) L.push("câu hai: " + k);
          if (rong > 700) { await p.mouse.move(x + 9, y - 3); await p.waitForTimeout(250); if (!await khacNhau(p)) L.push("máy tính rê chuột mà ô không đổi gì"); }
          await p.keyboard.press("Tab");
          const o = await p.evaluate(() => { const a = document.activeElement; return a.className + "|" + a.dataset.j + "|" + getComputedStyle(a).outlineStyle; });
          if (o !== "choice|0|solid") L.push("Tab tới: " + o);
          await p.keyboard.press("2");
          await p.waitForFunction(() => document.querySelector(".choice:disabled"), null, { timeout: 2000 }).catch(() => L.push("phím 2 không chọn được"));
        } finally { await dong(); }
        return L.length ? L.join(" · ") : true;
      })));

    // ---- E4: chữ và số ----
    const ngayVn = n => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
    // các từ đang đến hạn / trễ của An (s1) dời hẳn về sau, trừ những từ trong giu = { mã từ: lệch ngày }
    // (bỏ cả hạn bộ đã qua: từ của bộ trễ hạn bị ép vào bài ôn)
    const lich = giu => DB => { DB.vocab_set_assignments.forEach(a => { if (a.deadline && a.deadline < ngayVn(0)) a.deadline = null; }); DB.srs_states.filter(x => x.student_id === "s1" && !x.is_retired).forEach(x => {
      if (x.word_id in giu) x.next_review_date = ngayVn(giu[x.word_id]); else if (x.next_review_date <= ngayVn(0)) x.next_review_date = ngayVn(5); }); };
    await Promise.all([
      thu("NDT A6: 'Còn N từ trong bộ được giao' hiện đúng một lần ở Trang chủ, cả khi vừa ôn xong", async () => {
        const { p, dong } = await moEm(390, 844, false, lich({})), L = [];
        const dem = async () => ((await p.locator("#view-home").innerText()).match(/từ trong bộ được giao/g) || []).length;
        try {
          await p.waitForFunction(() => /bộ được giao/.test(document.getElementById("cta-main").innerText), null, { timeout: 5000 });
          const a = await dem(); await p.evaluate(() => veMucTieu({ need: 3, doneW: 3, con: 0, xong: true, chuoi: "✓ Hôm nay em đã giữ được chuỗi." }));
          const b = await dem(); if (a !== 1 || b !== 1) L.push(`không có bài ôn: ${a} lần · vừa ôn xong: ${b} lần`);
          if (!/Xong mục tiêu hôm nay/.test(await p.locator("#goal-card").innerText())) L.push("mất lời khen");
          if (await p.locator("#goal-card p:empty").count()) L.push("còn dòng trống");
        } finally { await dong(); }
        return L.length ? L.join(" · ") : true;
      }),
      thu("NDT A7: nút trên thẻ bộ theo số đã học — hết thì 'Xem lại', dở thì 'Vào học', chưa từ nào thì 'Bắt đầu học'", async () => {
        const { p, dong } = await moEm();
        try {
          const the = await p.evaluate(() => [...document.querySelectorAll("#sets-list .set-card")].map(c => [c.querySelector(".sc-bar b").textContent, c.querySelector(".sc-vao").textContent.trim(), /chưa học từ nào/.test(c.textContent)]));
          const sai = the.filter(([so, nut, moi]) => { const [a, b] = so.split("/").map(Number); return nut !== (!b || (a && a < b) ? "Vào học" : a ? "Xem lại" : "Bắt đầu học") || (moi && a > 0); });
          return !sai.length && the.some(t => t[1] === "Xem lại") && the.some(t => t[1] === "Bắt đầu học") ? true : JSON.stringify(sai.length ? sai : the);
        } finally { await dong(); }
      }),
      thu("NDT B1: nút 'Ôn tập hôm nay' mà mục đầu là từ trễ → 'Làm từ trễ trước', đầu bài nói cùng ý; mở từng mục ở Ôn tập thì giữ tên mục", async () => {
        const { p, dong } = await moEm(), L = [], nhan = () => p.locator("#session-label").innerText();
        try {
          const nut = await p.locator("#cta-main").innerText();
          if (!/Ôn tập hôm nay/.test(nut) || !/Làm từ trễ trước/.test(nut) || /Quá hạn/.test(nut)) L.push("nút: " + nut.replace(/\s+/g, " "));
          await p.locator("#cta-main").click(); await p.waitForSelector("#session-area .the-de");
          if (await nhan() !== "Ôn tập hôm nay · làm từ trễ trước") L.push("đầu bài: " + await nhan());
          await p.evaluate(() => confirmExit()); await p.waitForTimeout(500);
          await p.evaluate(() => showReviewHub()); await p.waitForSelector("#rh-khoi .rh-nut");
          await p.locator("#rh-khoi .rh-nut").first().click(); await p.waitForSelector("#session-area .the-de");
          if (!/^Ôn tập quá hạn \d ngày$/.test(await nhan())) L.push("mở từ chi tiết: " + await nhan());
        } finally { await dong(); }
        return L.length ? L.join(" · ") : true;
      }),
      thu("NDT B2: số từ trên nút 'Ôn tập hôm nay — N từ' = số từ ghi ở đầu bài, @360px không tràn", async () => {
        const L = [];
        for (let lan = 0; lan < 2; lan++) {
          const { p, dong } = await moEm(360, 740, false, lich({ w1: 0, w2: 0 }));
          try {
            const n = +(/— (\d+) từ/.exec(await p.locator("#cta-main").innerText()) || [])[1];
            await p.locator("#cta-main").click(); await p.waitForSelector("#session-area .the-de, #session-area #type-input");
            const d = await p.evaluate(() => { const o = curSession.question_order, b = document.getElementById("bai-dem"), r = b.getBoundingClientRect();
              return { cau: o.length, tu: new Set(o.map(x => x.word_id)).size, chu: b.textContent, tran: r.right > innerWidth || r.height > 40, thanh: document.getElementById("session-bar").parentElement.clientWidth }; });
            const mong = d.cau === d.tu ? `Câu 1/${d.cau}` : `Câu 1/${d.cau} · ${d.tu} từ`;
            if (n !== 2 || d.tu !== n || d.chu !== mong || d.tran || d.thanh < 60) L.push(`nút ${n} từ · ` + JSON.stringify(d));
            await p.evaluate(() => { curSession.question_order = Array.from({ length: 60 }, (_, i) => ({ ...curSession.question_order[0], word_id: "x" + i % 50 })); curSession.current_index = 58; renderQuestion(); });
            const k = await p.evaluate(() => ({ chu: document.getElementById("bai-dem").textContent, thanh: document.getElementById("session-bar").parentElement.clientWidth, tran: document.documentElement.scrollWidth - innerWidth }));
            if (k.chu !== "Câu 59/60 · 50 từ" || k.thanh < 60 || k.tran > 0) L.push("bài dài: " + JSON.stringify(k));
          } finally { await dong(); }
        }
        return L.length ? L.join(" · ") : true;
      })
    ]);
  }
  // ---------- hết NDT E ----------
  // NDT A9 (24/12): bấm dòng chuông "xin nghỉ, chờ duyệt" → đúng em, nút Duyệt nằm giữa khung nhìn và được focus.
  // Ô tìm còn chữ của lần xem trước cũng không được giấu mất nút.
  {
    const { moWebGia } = require("./mo-web-gia.js");
    const W = await moWebGia({ thuMuc: APP });
    for (const [rong, cao] of [[390, 844], [1366, 768]]) {
      const ctx = await browser.newContext({ viewport: { width: rong, height: cao } }), p = await ctx.newPage();
      await p.goto(W.goc + "admin.html?vai=thay", { waitUntil: "load" }); await p.waitForTimeout(1200);
      await p.evaluate(async () => { document.getElementById("dt-search").value = "zzz"; await openBell(); await loadNotifications(); });
      await p.locator("#bell-panel .noti, #bell-panel .ac-row", { hasText: "xin nghỉ" }).first().locator("[data-noti], .n-act").first().click();
      await p.waitForFunction(() => document.querySelector('#dt-body [onclick^="approveSelfRetire"]'), null, { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(1500);
      const r = await p.evaluate(() => {
        const n = document.querySelector('#dt-body [onclick^="approveSelfRetire"]');
        if (!n) return { chu: document.getElementById("dt-body").textContent.slice(0, 80) };
        const h = n.getBoundingClientRect();
        return { giua: Math.round((h.top + h.bottom) / 2 / innerHeight * 100), focus: document.activeElement === n, thay: h.top >= 0 && h.bottom <= innerHeight,
          het: Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1, em: document.getElementById("dt-name").textContent };
      });
      ghi(`NDT A9: chuông "chờ duyệt" → nút Duyệt giữa màn, được focus @${rong}px`, r.focus && r.thay && (r.het || r.giua >= 25 && r.giua <= 75), JSON.stringify(r));
      await ctx.close();
    }
    await W.dong();
  }
  // D1 (25/12): trang em sau rà soát toàn bộ — tệp riêng để chạy lẻ được
  await require("./kiem-thu-d1-e.js")({ browser, APP, ghi });

  // ---- D1-T (đợt 1 sau rà soát 25/12): ba ca phải có trình duyệt thật ----
  {
    const { moWebGia } = require("./mo-web-gia.js");
    const W = await moWebGia({ thuMuc: APP });
    const mo = async (rong, cao, tab) => {
      const ctx = await browser.newContext({ viewport: { width: rong, height: cao }, hasTouch: rong < 700 }), p = await ctx.newPage();
      await p.goto(W.goc + "admin.html?vai=thay" + (tab ? "#" + tab : ""), { waitUntil: "load" }); await p.waitForTimeout(1200);
      return { ctx, p };
    };
    for (const [rong, cao] of [[390, 844], [1366, 768]]) {
      // A73: chuông mở, chạm ra ngoài đúng lên một thẻ lớp / một dòng việc
      { const { ctx, p } = await mo(rong, cao);
        const r = [];
        for (const sel of rong < 700 ? [".ov-the"] : [".ov-the", "#ov-pulse .tile[role=button]"]) {
          await p.evaluate(() => { showTab("overview"); }); await p.waitForTimeout(500);
          await p.locator(sel).first().evaluate(e => e.scrollIntoView({ block: "end" })); await p.waitForTimeout(150);
          await p.evaluate(() => openBell()); await p.waitForTimeout(150);
          // một điểm của phần tử ấy KHÔNG nằm dưới khung chuông và thanh trên
          const d = await p.evaluate(s => { const b = document.getElementById("bell-panel").getBoundingClientRect(), t = document.querySelector(".topbar").getBoundingClientRect();
            for (const e of document.querySelectorAll(s)) { const h = e.getBoundingClientRect(); for (let y = h.top + 4; y < h.bottom - 2; y += 6) for (let x = h.left + 6; x < h.right - 4; x += 10)
              if (y > t.bottom + 2 && y < innerHeight - 2 && !(x > b.left - 2 && x < b.right + 2 && y > b.top - 2 && y < b.bottom + 2)) return { x, y }; } return null; }, sel);
          if (!d) { r.push(sel + ": không có điểm nào ngoài khung chuông"); continue; }
          await p.mouse.click(d.x, d.y); await p.waitForTimeout(350);
          const s = await p.evaluate(() => ({ dong: document.getElementById("bell-panel").classList.contains("hidden"), tab: !document.getElementById("tab-overview").classList.contains("hidden"), bang: !!document.querySelector(".panel-back"), cuon: document.documentElement.scrollWidth <= innerWidth }));
          if (!s.dong) r.push(sel + ": chuông không đóng"); if (!s.tab || s.bang) r.push(sel + ": bấm trúng thứ bên dưới"); if (!s.cuon) r.push("trang tràn ngang");
          await p.mouse.click(d.x, d.y); await p.waitForTimeout(350);
          if (await p.evaluate(() => !document.getElementById("tab-overview").classList.contains("hidden") && !document.querySelector(".panel-back"))) r.push(sel + ": chuông đóng rồi mà bấm vẫn không ăn");
          await p.evaluate(() => { dongPanel(); }); await p.waitForTimeout(220);
        }
        ghi(`D1 A73t: chuông mở, chạm ra ngoài → chuông đóng, KHÔNG bấm trúng thứ bên dưới @${rong}px`, !r.length, r.join(" · "));
        await ctx.close(); }
      // A58: tick ô đầu, danh sách đứng yên — ở đầu trang và lúc đã cuộn
      { const { ctx, p } = await mo(rong, cao, "sets");
        const r = [];
        await p.evaluate(() => document.querySelectorAll("#sets-groups details").forEach(d => { d.open = true; })); await p.waitForTimeout(150);
        for (const cuon of [0, 160]) {
          await p.evaluate(y => { boChonBoThu(); scrollTo(0, y); function boChonBoThu() { selectedSets.clear(); updateSetSelCount(); } }, cuon); await p.waitForTimeout(150);
          const o = p.locator("#sets-groups .setchk").nth(cuon ? 2 : 0), dau = await o.boundingBox();
          await o.click(); await p.waitForTimeout(250); const sau = await o.boundingBox();
          const t = await p.evaluate(() => { const b = document.getElementById("set-bulk-bar"), h = b.getBoundingClientRect(); return { hien: !b.classList.contains("hidden"), tren: h.top, duoi: h.bottom, thanh: document.querySelector(".topbar").getBoundingClientRect().bottom, trai: h.left, phai: h.right, rong: innerWidth }; });
          if (Math.abs(sau.y - dau.y) > 1) r.push(`cuộn ${cuon}: ô vừa tick xê ${Math.round(sau.y - dau.y)}px`);
          if (!t.hien || t.tren < t.thanh - 1 || t.trai < 0 || t.phai > t.rong + 1) r.push(`cuộn ${cuon}: thanh không nằm trọn dưới thanh trên ${JSON.stringify(t)}`);
          if (sau.y < t.duoi && sau.y + sau.height > t.tren) r.push(`cuộn ${cuon}: thanh che ô vừa tick`);
          await o.click(); await p.waitForTimeout(150); const bo = await o.boundingBox();
          if (Math.abs(bo.y - dau.y) > 1) r.push(`cuộn ${cuon}: bỏ tick thì xê ${Math.round(bo.y - dau.y)}px`);
        }
        ghi(`D1 A58: tick ô đầu → danh sách không xô, thanh "Đã chọn" không che ô vừa tick @${rong}px`, !r.length, r.join(" · "));
        await ctx.close(); }
      // A60: năm việc của một câu đủ to, không đè nhau, không tràn
      { const { ctx, p } = await mo(rong, cao);
        const r = await p.evaluate(async rong => { gotoBankAdd("set1", ""); await new Promise(x => setTimeout(x, 900));
          const can = rong < 700 ? 44 : 32, loi = [], hang = document.querySelector("#bk-words .bkq-viec"); if (!hang) return "không có dòng câu";
          const ds = [...hang.querySelectorAll("a")].map(a => a.getBoundingClientRect()); if (ds.length !== 5) loi.push(ds.length + " việc");
          ds.forEach((h, i) => { if (h.width < can - .5 || h.height < can - .5) loi.push(`nút ${i + 1}: ${Math.round(h.width)}×${Math.round(h.height)}`); if (i && h.left < ds[i - 1].right - .5) loi.push(`nút ${i + 1} đè nút trước`); if (h.right > innerWidth) loi.push(`nút ${i + 1} tràn`); });
          return loi.join(" · "); }, rong);
        ghi(`D1 A60: năm nút của mỗi câu ≥ ${rong < 700 ? 44 : 32}px, không đè nhau @${rong}px`, !r, r);
        await ctx.close(); }
    }
    // A53: kéo bằng chuột thật từ ⠿ của một em, thả lên tên lớp khác
    { const { ctx, p } = await mo(1366, 768, "classes");
      const r = await p.evaluate(() => { const tr = document.querySelector("#cls-cards > div:not(.hidden) [data-stu]"), toi = [...document.querySelectorAll("#cls-chips .cls-chip:not(.active)")][0]; return { em: tr.dataset.stu, lop: toi.querySelector("[data-class-name]").dataset.className }; });
      const a = await p.locator(`[data-stu="${r.em}"] .draghandle`).boundingBox(), b = await p.locator(`#cls-chips [data-class-name="${r.lop}"]`).boundingBox();
      await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(a.x + 30, a.y - 20, { steps: 4 }); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 });
      const sang = await p.evaluate(id => getComputedStyle(document.querySelector(`#cls-chips [data-class-name="${id}"]`).closest("button")).outlineStyle, r.lop);
      await p.mouse.up(); await p.waitForTimeout(1200);
      const o = await p.evaluate(({ em }) => { const tr = document.querySelector(`[data-stu="${em}"]`); return tr?.closest("[data-class]")?.dataset.class; }, r);
      ghi("D1 A53: kéo em bằng chuột thật thả lên tên lớp khác → em sang lớp đó, tên lớp sáng lên lúc rê tới", o === r.lop && sang !== "none", `em ở ${o}, đúng là ${r.lop}; viền ${sang}`);
      await ctx.close(); }
    // U3 + U4: chuột thật — rơi đúng chỗ vạch; mất mạng thì có lời báo; kéo em chỉ một vạch
    { const { ctx, p } = await mo(1366, 900, "sets"), r = [];
      const mang = m => fetch(W.goc + "__mang", { method: "POST", body: JSON.stringify({ mang: m }) });
      await p.evaluate(() => { document.querySelectorAll("#sets-groups details").forEach(d => { d.open = true; }); window._bao = []; const t = toast; toast = (m, e) => { _bao.push(m); return t(m, e); }; }); await p.waitForTimeout(150);
      const hang = '#sets-groups [data-folder="g1"] [data-set]', thuTu = () => p.evaluate(h => [...document.querySelectorAll(h)].map(x => x.dataset.set), hang);
      for (const m of [null, "loi"]) for (const [tu, y] of [[3, h => h[1].top + 8], [0, h => h[2].bottom - 8], [3, h => h[1].top - 3], [1, h => h[3].bottom - 6]]) {
        const truoc = await thuTu(), h = await p.evaluate(s => [...document.querySelectorAll(s)].map(e => { const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom }; }), hang), a = await p.locator(hang).nth(tu).locator(".draghandle").boundingBox(), dich = y(h), nhan = `${m ? "mất mạng" : "có mạng"}, kéo dòng ${tu + 1}`;
        await p.mouse.move(a.x + 4, a.y + 6); await p.mouse.down(); await p.mouse.move(a.x + 12, a.y + 2, { steps: 3 }); await p.mouse.move(400, dich, { steps: 8 }); await p.mouse.move(402, dich); await p.mouse.move(404, dich); await p.waitForTimeout(80);
        const v = await p.evaluate(s => { const l = document.querySelectorAll(".drop-line"), ds = [...document.querySelectorAll(s)]; let k = l[0]; while (k && !k.dataset.set) k = k.nextElementSibling; return { so: l.length, sau: k?.dataset.set || "cuối", tops: ds.map(e => e.getBoundingClientRect().top) }; }, hang);
        if (v.so !== 1) r.push(`${nhan}: ${v.so} vạch`); if (v.tops.some((t, i) => Math.abs(t - h[i].top) > 1)) r.push(`${nhan}: vạch đẩy dòng xê ${Math.max(...v.tops.map((t, i) => Math.abs(t - h[i].top)))}px`);
        await p.evaluate(() => { _bao.length = 0; }); if (m) await mang(m); await p.mouse.up();
        const em = truoc[tu], con = truoc.filter(x => x !== em); con.splice(v.sau === "cuối" ? con.length : v.sau === em ? tu : con.indexOf(v.sau), 0, em);
        const ngay = await thuTu(); if (!m && ngay.join() !== con.join()) r.push(`${nhan}: vạch trước ${v.sau} mà rơi thành ${ngay}`);
        await p.waitForTimeout(500); const sau = await thuTu(), bao = await p.evaluate(() => [..._bao]);
        if (m && (sau.join() !== truoc.join() || bao.length !== 1 || !/Chưa lưu được/.test(bao[0]))) r.push(`${nhan}: còn ${sau}, báo ${JSON.stringify(bao)}`);
        await mang(null); await p.waitForTimeout(80);
      }
      ghi("D1 U3 U4: kéo bộ bằng chuột thật → vạch không đẩy dòng, bộ rơi đúng chỗ vạch; mất mạng thì về chỗ cũ kèm MỘT lời báo", !r.length, r.join(" · "));
      await p.evaluate(() => showTab("classes")); await p.waitForTimeout(700);
      const e = p.locator("#cls-cards > div:not(.hidden) [data-stu]"), a = await e.nth(1).locator(".draghandle").boundingBox(), d = await e.nth(0).boundingBox(), c = await p.locator("#cls-chips .cls-chip:not(.active)").first().boundingBox(), dem = () => p.evaluate(() => [...document.querySelectorAll(".drop-line")].length), so = [];
      await p.mouse.move(a.x + 4, a.y + 6); await p.mouse.down(); await p.mouse.move(a.x + 40, a.y - 4, { steps: 3 }); await p.mouse.move(d.x + 200, d.y + 6, { steps: 5 }); await p.mouse.move(d.x + 204, d.y + 6); so.push(await dem());
      await p.mouse.move(d.x + 200, d.y - 60, { steps: 5 }); await p.mouse.move(d.x + 204, d.y - 60); so.push(await dem()); await p.mouse.move(c.x + 20, c.y + 12, { steps: 6 }); await p.mouse.move(c.x + 24, c.y + 12); so.push(await dem()); await p.keyboard.press("Escape"); await p.mouse.up();
      ghi("D1 U4: kéo em — trong bảng một vạch, ra ngoài bảng không thêm vạch, rê lên tên lớp khác thì chỉ tên lớp sáng", so[0] === 1 && so[1] <= 1 && so[2] === 0, "số vạch " + so.join(" / "));
      await ctx.close(); }
    // U10: ô chọn đủ chữ
    for (const [rong, cao] of [[390, 844], [1366, 768]]) { const { ctx, p } = await mo(rong, cao, "sets");
      const r = await p.evaluate(async () => { const loi = [], c = document.createElement("canvas").getContext("2d");
        const du = (o, ten) => { const s = getComputedStyle(o); c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const can = c.measureText(o.selectedOptions[0].textContent).width, co = o.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - (s.appearance === "none" ? 0 : 18); if (co < can) loi.push(`${ten}: chữ ${Math.round(can)}px, ô ${Math.round(co)}px`); };
        selectedSets.add("set1"); updateSetSelCount(); du(document.getElementById("set-bulk-group"), "→ chọn thư mục để xếp"); boChonBo();
        gotoBankAdd("set1", ""); await new Promise(x => setTimeout(x, 900)); document.getElementById("bk-input").value = "Quả **banana** chín."; bankPreview(); du(document.querySelector(".bk-word"), "— tự nhận diện —"); return loi.join(" · "); });
      ghi(`D1 U10: ô chọn thư mục và ô chọn từ hiện đủ chữ @${rong}px`, !r, r); await ctx.close(); }
    await W.dong();
  }
  // ---- hết D1-T ----
  await require("./kiem-thu-d2-e.js")({ browser, APP, ghi });   // đợt 2 trang em — khối riêng, web giả có nhớ
  await require("./kiem-thu-d3-e.js")({ browser, APP, ghi });   // đợt 3 trang em — như trên
  await require("./kiem-thu-d4-e.js")({ browser, APP, ghi });   // đợt 4 trang em — như trên

  // ---- D2-T (đợt 2 sau rà soát 25/12): số khớp trên web giả, cả kho v26 lẫn v27 ----
  {
    const { moWebGia } = require("./mo-web-gia.js");
    const chuongXong = p => p.waitForFunction(() => _notiDu, null, { timeout: 15000 });
    for (const kho of [26, 27]) {
      const W = await moWebGia({ thuMuc: APP, kho });
      const moThay = async (rong, cao) => { const ctx = await browser.newContext({ viewport: { width: rong, height: cao }, hasTouch: rong < 700 }), p = await ctx.newPage(); await p.goto(W.goc + "admin.html?vai=thay", { waitUntil: "load" }); await chuongXong(p); return { ctx, p }; };
      { const { ctx, p } = await moThay(1366, 768), r = [];
        const doc = () => p.evaluate(() => { const so = (e, re) => +((e?.textContent.match(re) || [])[1] || 0), ac = document.getElementById("action-center"), dong = [...ac.children].filter(c => !c.matches(".viec-xem-het, .viec-them"));
          return { chuong: +document.getElementById("bell-count").textContent, viec: dong.length, con: so(ac.querySelector(".viec-them"), /Còn (\d+)/), tieu: so(document.getElementById("ac-sum"), /(\d+) việc/), chu: dong.map(d => d.textContent).join("|"), chuY: +document.querySelectorAll("#ov-pulse .t-val")[1].textContent, ten: ac.querySelectorAll(".ac-class .ac-list .ac-row").length }; });
        const a = await doc(); if (a.viec + a.con !== a.chuong || a.tieu !== a.viec) r.push(`lúc mở: ${a.viec} việc (ghi ${a.tieu}) + còn ${a.con} ≠ chuông ${a.chuong}`); if (a.chuY !== a.ten) r.push(`Em cần chú ý ${a.chuY}, bấm ra ${a.ten} tên`);
        await p.click("#bell-btn"); await p.waitForTimeout(900); const b = await doc(), hien = await p.locator("#bell-body .noti").count(); if (b.chuong !== a.chuong || hien !== b.chuong) r.push(`mở chuông: ${a.chuong} → ${b.chuong}, ${hien} dòng`); if (b.chu !== a.chu) r.push("mở chuông xong Việc cần làm đổi việc");
        await p.evaluate(() => { markAllNotisDone(); }); await p.waitForSelector("[data-dlg] [data-no]"); const hop = await p.locator("[data-dlg]").textContent(), an = +hop.match(/Ẩn (\d+) việc/)?.[1], khong = +(hop.match(/Còn (\d+) việc không ẩn được/)?.[1] || 0); if (an + khong !== b.chuong) r.push(`hộp: ẩn ${an} + không ẩn được ${khong} ≠ ${b.chuong}`);
        ghi(`D2 A33 A36: web giả kho v${kho} — chuông lúc mở = lúc bấm = Việc cần làm + còn trong chuông = hộp Ẩn hết; ô Em cần chú ý = số tên`, !r.length, r.join(" · ")); await ctx.close(); }
      if (kho === 27) for (const [rong, cao] of [[390, 844], [1366, 768]]) { const { ctx, p } = await moThay(rong, cao), r = [];   // ý 5
        // biểu đồ về rất chậm, danh sách từ về chậm: thầy vẫn đứng ở danh sách từ, và tới đúng nút ngay khi nút hiện
        await p.evaluate(() => { const g = mountActivity; mountActivity = async (id, ...a) => { if (id !== "dt-chart") return g(id, ...a); await new Promise(x => setTimeout(x, 2500)); return g(id, ...a); }; const d = docLuotTheoTu; docLuotTheoTu = async (...a) => { await new Promise(x => setTimeout(x, 1200)); return d(...a); }; });
        await p.click("#bell-btn"); await p.waitForTimeout(300); await p.locator("#bell-body .noti", { hasText: "xin nghỉ" }).locator("button.n-act").click(); await p.waitForTimeout(900);
        const khung = await p.evaluate(() => { const b = document.getElementById("dt-body").getBoundingClientRect(); return b.top < innerHeight - 60 && b.bottom > 60; }); if (!khung) r.push("đang tải mà màn đứng ở đầu trang, không ở danh sách từ");
        const thay = () => p.evaluate(() => { const n = document.querySelector('#dt-body [onclick^="approveSelfRetire"]'); if (!n) return null; const b = n.getBoundingClientRect(), t = document.querySelector(".topbar").getBoundingClientRect().bottom; return b.top >= t && b.bottom <= innerHeight && document.activeElement === n; });
        await p.waitForSelector('#dt-body [onclick^="approveSelfRetire"]'); await p.waitForTimeout(700); if (!await thay()) r.push("nút Duyệt đã có mà không nằm trong màn (đang chờ biểu đồ)"); await p.waitForTimeout(2600); if (!await thay()) r.push("biểu đồ về sau đẩy nút Duyệt ra khỏi màn");
        ghi(`D2 Y5: 'Xem rồi duyệt' đưa thẳng tới nút Duyệt, cả khi mạng chậm @${rong}px`, !r.length, r.join(" · ")); await ctx.close(); }
      if (kho === 27) { const { ctx, p } = await moThay(1366, 768);   // sau người dùng thử vai thầy 25/12
        { const r = [], doc = () => p.evaluate(async () => { await loadNotifications(); await loadOverview(); await loadClasses(); return { chuY: _ac.students.length, nhac: ovCache.nhac.length, tre: _ac.tuTreChuaMo, no: _notis.filter(n => n.bo?.kind === "deadline").map(n => n.bo.debtors.length).join(), im: document.querySelector('[data-class-wrap="c1"] .lop-dau .badge')?.textContent.trim() }; }), a = await doc();
          await p.evaluate(async () => { showTab("classes"); await popThemHocSinh(); for (const [i, v] of [["st-username", "minh08"], ["st-name", "Phạm Văn Minh"], ["st-pass", "abc1"], ["st-class", "c1"]]) document.getElementById(i).value = v; await addStudent(); });
          const em = W.DB.students.find(s => s.username === "minh08"), b = await doc(); if (!em?.created_at) r.push("web giả không tự điền created_at như kho thật"); if (!+a.no.split(",")[0]) r.push("dựng sai cảnh: không có bộ trễ hạn");
          if (b.chuY !== a.chuY || b.nhac !== a.nhac || b.im !== a.im) r.push(`cần chú ý ${a.chuY} → ${b.chuY}, cần nhắc ${a.nhac} → ${b.nhac}, nhãn lớp ${a.im} → ${b.im}`);
          ghi("D2 U1: vừa thêm một em → em không bị tính im ắng ở đâu cả", !r.length, r.join(" · "));
          ghi("D2 U2: em vừa vào lớp không nợ bộ đã trễ hạn từ trước ngày vào lớp", b.no === a.no && b.tre === a.tre, `số em nợ ${a.no} → ${b.no}, từ chưa mở ${a.tre} → ${b.tre}`); }
        { const r = []; W.DB.students.forEach(s => { s.display_name = "Nguyễn Hoàng Bảo Ngọc Phương Thảo Quỳnh Anh"; }); W.DB.classes.forEach(c => { c.name = "Nguyễn Hoàng Bảo Ngọc Phương Thảo Quỳnh Anh"; });
          await p.evaluate(async () => { bustQueryCache(); pgStat = {}; await openClassProgress("c1"); }); await p.waitForTimeout(400);
          for (const id of ["pgc-nav", "dt-nav"]) { if (id === "dt-nav") { await p.evaluate(() => openStudentProgress("s1")); await p.waitForTimeout(400); } const n = await p.evaluate(id => [...document.querySelectorAll(`#${id} button`)].map(b => { const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode()) && !/Nguyễn/.test(t.data)); const g = document.createRange(); g.setStart(t, t.data.indexOf("Nguyễn")); g.setEnd(t, t.data.indexOf("Nguyễn") + 1); const c = g.getBoundingClientRect(), h = b.getBoundingClientRect(); return c.left >= h.left && c.width > 0; }), id); if (!n.length || n.includes(false)) r.push(`${id}: chữ đầu nằm ngoài nút (${n})`); }
          ghi("D2 U10: nút sang em kế không cắt chữ đầu của tên dài", !r.length, r.join(" · ")); }
        { const r = [], chay = () => p.evaluate(() => document.getAnimations().filter(a => a.effect.getTiming().iterations === Infinity).map(a => a.animationName + " trong #" + a.effect.target.closest("[id]")?.id));
          for (const t of ["overview", "classes", "sets", "bank", "progress", "settings"]) { await p.evaluate(t => showTab(t), t); await p.waitForTimeout(500); const c = await chay(); if (c.length) r.push(`${t}: ${c}`); }
          await p.evaluate(() => { _loadOverviewThat = async () => { skeleton("ov-pulse", 3, "tile"); throw new Error("mất mạng"); }; showTab("overview"); }); await p.waitForTimeout(300); const c = await chay(); if (c.length) r.push("tải hụt, khung xám nhấp nháy mãi: " + c[0]);
          ghi("D2 U11: trang thầy không có hiệu ứng chạy mãi, kể cả khi tải hụt", !r.length, r.join(" · ")); }
        await ctx.close(); }
      await W.dong();
    }
  }
  // ---- hết D2-T ----

  // ---- D3-T (đợt 3, trang thầy) ----
  await require("./kiem-thu-d3-t.js")({ browser, APP, ghi });
  // ---- hết D3-T ----
  // ---- D4-T (đợt 4, trang thầy: NB4, NB5) ----
  await require("./kiem-thu-d4-t.js")({ browser, APP, ghi });
  // ---- hết D4-T ----

  await browser.close();
  server.close();

  const pad =(s, n) => String(s) + " ".repeat(Math.max(0, n - String(s).length));
  console.log("\n" + "=".repeat(86));
  ketQua.forEach(r => console.log(` ${r.ok ? "✓" : "✗"} ${pad(r.ten, 62)} ${r.ok ? "OK" : "LỖI  → " + r.chiTiet}`));
  console.log("-".repeat(86));
  const hong = ketQua.filter(r => !r.ok).length;
  console.log(` Tổng: ${ketQua.length} mục · ${ketQua.length - hong} đạt · ${hong} lỗi`);
  // ⚠️ Chạy được trình duyệt nhưng KHÔNG đo được mục nào cũng là hỏng. "0 mục · 0
  // lỗi" trông y hệt "mọi thứ đều tốt" nếu chỉ nhìn số lỗi.
  if (!ketQua.length) {
    console.error(" ✗ KHÔNG đo được mục nào — không được coi là đạt.");
    process.exit(1);
  }
  process.exit(hong ? 1 : 0);
})();
