// ============================================================
// HÀM DÙNG CHUNG — khởi tạo Supabase, hash mật khẩu, phiên đăng nhập
// ============================================================
// ⚠️ Thiếu APP_CONFIG là cả trang chết ngay từ dòng dưới, và trình duyệt chỉ
// báo một lỗi khó hiểu ở tận nơi khác (vd "requireAdmin is not defined").
// HAI nguyên nhân thường gặp:
//   1. Mở thẳng file bằng cách bấm đúp (file:///...) → trình duyệt CHẶN tải
//      js/*.js và css/*.css vì lý do bảo mật. Phải chạy qua http://localhost.
//   2. Deploy từ bản tải về GitHub → bản đó không có js/config.js (cố ý chặn
//      để khoá Supabase không bị lộ).
// Báo rõ ràng thay vì để người dùng tự đoán.
if (typeof APP_CONFIG === "undefined" || !APP_CONFIG?.SUPABASE_URL) {
  const laFile = location.protocol === "file:";
  document.addEventListener("DOMContentLoaded", () => {
    document.body.innerHTML = `
      <div style="max-width:640px;margin:12vh auto;padding:28px;font-family:system-ui,sans-serif;
                  background:#1a1f2e;color:#e8edf7;border:1px solid #f87171;border-radius:16px;line-height:1.65">
        <h2 style="margin:0 0 14px;color:#f87171">⚠️ Trang chưa nạp được cấu hình</h2>
        ${laFile ? `
          <p><b>Nguyên nhân:</b> bạn đang mở thẳng file trong máy
             (địa chỉ bắt đầu bằng <code>file:///</code>).
             Trình duyệt <b>chặn</b> tải file JS/CSS theo kiểu này vì lý do bảo mật —
             không phải web bị lỗi.</p>
          <p style="margin-top:14px"><b>Cách chạy thử đúng:</b> bấm đúp file
             <code>CHAY-THU-TAI-MAY.bat</code> ở thư mục gốc dự án.
             Nó sẽ mở qua <code>http://localhost:8000</code> và mọi thứ chạy bình thường.</p>
        ` : `
          <p><b>Nguyên nhân:</b> thiếu file <code>js/config.js</code> — file chứa
             thông tin kết nối Supabase.</p>
          <p style="margin-top:14px">File này <i>cố ý</i> không có trên GitHub để khóa không bị lộ,
             nên trên máy phải tự chép một lần.</p>
          <p style="margin-top:14px"><b>Cách sửa:</b> chép <code>vocab-app\\js\\config.js</code>
             sang <code>web-dua-len-netlify\\js</code>, rồi kéo-thả lại cả thư mục
             <code>web-dua-len-netlify</code>. Xem <code>CACH-DEPLOY-NETLIFY.md</code>.</p>
        `}
      </div>`;
  });
  throw new Error(laFile
    ? "Đang mở bằng file:// — hãy chạy CHAY-THU-TAI-MAY.bat"
    : "Thiếu js/config.js — xem thông báo trên màn hình");
}
// Mở sẵn đường tới Supabase ngay lúc này, đừng đợi truy vấn đầu tiên mới bắt tay.
// DNS + TLS tới máy chủ Supabase tốn khoảng 200-300ms trên mạng 4G, và truy vấn
// đầu tiên luôn xảy ra vài chục ms sau đây — làm trước thì phần chờ đó biến mất.
// Phải chèn bằng JS chứ không viết thẳng vào <head> được, vì địa chỉ nằm trong
// config.js (file cố ý không đưa lên GitHub) nên HTML không thể biết trước.
(function preconnectSupabase() {
  try {
    const l = document.createElement("link");
    l.rel = "preconnect"; l.href = new URL(APP_CONFIG.SUPABASE_URL).origin; l.crossOrigin = "";
    document.head.appendChild(l);
  } catch {}
})();

const sb = supabase.createClient(APP_CONFIG.SUPABASE_URL, APP_CONFIG.SUPABASE_ANON_KEY);

// Ô ghi tạm dùng khi engine3 muốn biết "câu truy vấn này đụng vào bảng nào".
// Khai ở đây vì hàm bọc sb.from nằm ngay dưới, mà file này nạp TRƯỚC engine3.
let _dangSoiBang = null;

// Mọi thao tác GHI đều tự xoá bộ nhớ đệm truy vấn (cachedFetchAll trong engine3),
// để không bao giờ hiển thị số liệu cũ sau khi vừa sửa dữ liệu.
// Bọc ở một chỗ duy nhất nên không thể quên chỗ nào.
// Xoá đệm THÊM MỘT LẦN khi lệnh ghi xong (đề xuất gộp A6/D3): một lượt đọc cùng bảng chạy chen
// đúng lúc đang ghi có thể nhớ số CŨ tới 25 giây — thầy lưu xong mà ô số chưa đổi. Lỗi mạng cũng xoá.
function xoaLaiKhiXong(q, xoa) {
  if (!q || typeof q.then !== "function") return q;
  const then = q.then;
  q.then = function (ok, loi) {
    return then.call(this, v => { xoa(); return ok ? ok(v) : v; }, e => { xoa(); if (loi) return loi(e); throw e; });
  };
  return q;
}
// Xoá một dòng thì kho xoá / gỡ luôn các bảng phụ thuộc (khoá ngoại) → đệm của chúng cũng cũ theo.
// Thiếu bảng này: thầy xoá lớp, danh sách em trong đệm vẫn trỏ lớp đã xoá → cả lớp biến mất khỏi màn hình (vòng 2 K2).
const BANG_XOA_KEO = {
  classes: ["students", "vocab_set_assignments"],
  students: ["srs_states", "question_attempts", "study_sessions", "vocab_set_assignments"],
  vocab_set_groups: ["vocab_sets"],
  vocab_sets: ["vocab_words", "word_senses", "word_synonyms", "questions", "srs_states", "question_attempts", "vocab_set_assignments"],
  vocab_words: ["word_senses", "word_synonyms", "questions", "srs_states", "question_attempts"],
  word_senses: ["word_synonyms", "questions"]
};
(function wrapWrites() {
  const rawFrom = sb.from.bind(sb);
  sb.from = table => {
    // Đang soi xem một câu truy vấn đụng vào bảng nào (soiBangTrongKhiDoc bên engine3)
    if (_dangSoiBang) _dangSoiBang.add(table);
    const q = rawFrom(table);
    ["insert", "update", "upsert", "delete"].forEach(m => {
      const orig = q[m];
      if (typeof orig !== "function") return;
      q[m] = (...args) => {
        // ⚠️ XOÁ ĐÚNG BẢNG VỪA GHI, KHÔNG XOÁ SẠCH.
        //
        // Đo được 27/08/2026: trang chủ của em GHI hai lần vào study_sessions ngay
        // trong lúc đang mở. Bản cũ mỗi lệnh ghi xoá SẠCH mọi bộ nhớ đệm, nên tất
        // cả những gì đọc sau đó phải hỏi lại kho từ đầu — cùng một bảng bị hỏi
        // tới BA lần trong một lần mở trang. Đó là 46 lượt đi mạng, 2,3 giây.
        //
        // Ghi vào study_sessions thì danh sách bộ từ, kho từ, câu hỏi... không hề
        // đổi. Xoá chúng đi là tự bắt mình đọc lại thứ vẫn còn đúng nguyên.
        const xoa = () => [table, ...(m === "delete" && BANG_XOA_KEO[table] || [])].forEach(b => {
          if (typeof bustQueryCache === "function") bustQueryCache(b);
          xoaCacheBoThay(b);
          if (typeof khiGhiKho === "function") khiGhiKho(b);   // chỉ trang thầy có
        });
        xoa();
        return xoaLaiKhiXong(orig.apply(q, args), xoa);
      };
    });
    return q;
  };
})();

// ============================================================
// LỆNH GHI QUA RPC CŨNG PHẢI XOÁ ĐỆM — wrapWrites KHÔNG với tới chúng
// ============================================================
// ⚠️ LỖI THẬT, PG bắt 04/09/2026: em học một từ lần đầu (hoặc bấm ⚡ Ưu tiên, hoặc
// PG duyệt cho nghỉ) mà số liệu trên màn hình không đổi, phải F5 mới thấy.
//
// Gốc: đường ghi CHÍNH đi bằng sb.rpc(...), mà wrapWrites phía trên chỉ bọc
// sb.from(...). Nên mọi lượt ghi qua RPC KHÔNG xoá đệm lần nào — bản tóm tắt
// srs_states và danh mục từ của em giữ nguyên số cũ tới hết TTL.
// (Trước đây chỉ có xoaGoiCuaEm vá tay đúng một chỗ, xem chú thích của nó.)
//
// ⚠️ CHỈ KỂ HÀM CÓ GHI. Ba hàm tóm tắt V21/V22/V23 chỉ đọc — cho chúng vào đây là
// mỗi lần hỏi tóm tắt lại tự xoá đệm của chính mình, đọc lại vô tận.
// ⚠️ THÊM MỘT HÀM RPC CÓ GHI THÌ PHẢI THÊM MỘT DÒNG Ở ĐÂY. Có phép thử canh.
const RPC_GHI_BANG = {
  ghi_luot_tra_loi_v15:       ["question_attempts", "srs_states", "study_sessions"],
  lay_hoac_tao_phien_v16:     ["study_sessions"],
  cap_nhat_tien_do_phien_v16: ["study_sessions"],
  luu_tu_va_nghia_v17:        ["vocab_words", "word_senses", "word_synonyms", "questions"]
};
(function wrapRpc() {
  const rawRpc = sb.rpc.bind(sb);
  sb.rpc = (ten, args) => {
    const bangs = RPC_GHI_BANG[ten];
    // ⚠️ XOÁ HẸP (chỉ mục đã khai báo bảng), KHÔNG dùng bustQueryCache.
    // Xoá rộng là cuốn theo cả `bundle:<em>:<bộ>` — mỗi câu trả lời của một em
    // kéo lại gói bài của mọi em, mọi bộ. Gói ấy đã có xoaGoiCuaEm lo riêng.
    const xoa = () => (bangs || []).forEach(b => {
      if (typeof bustQueryCacheKhaiBao === "function") bustQueryCacheKhaiBao(b);
      xoaCacheBoThay(b);
      if (typeof khiGhiKho === "function") khiGhiKho(b);
    });
    xoa();
    return bangs ? xoaLaiKhiXong(rawRpc(ten, args), xoa) : rawRpc(ten, args);
  };
})();

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

// ---------- Phiên đăng nhập ----------
function setStudentSession(student) { localStorage.setItem("vocab_student", JSON.stringify(student)); }
function getStudentSession() {
  try { return JSON.parse(localStorage.getItem("vocab_student")); } catch { return null; }
}
function clearStudentSession() { localStorage.removeItem("vocab_student"); }
function requireStudent() {
  const s = getStudentSession();
  if (!s) { location.href = "dang-nhap.html"; throw new Error("chưa đăng nhập"); }
  return s;
}
function setAdminSession() { localStorage.setItem("vocab_admin", "1"); }
function isAdmin() { return localStorage.getItem("vocab_admin") === "1"; }
function clearAdminSession() { localStorage.removeItem("vocab_admin"); }
function requireAdmin() {
  if (!isAdmin()) { location.href = "admin-login.html"; throw new Error("chưa đăng nhập admin"); }
}

// ---------- Chủ đề sáng / tối ----------
// Áp dụng NGAY khi file được nạp để tránh chớp màu khi tải trang.
// Cơ chế lớp: :root = tối, html.light = sáng.
// ⚠️ Luật PG chốt 17/11/2026: em ĐÃ từng bấm nút đổi (vocab_theme = "light"/"dark")
// thì giữ đúng lựa chọn đó; CHƯA từng chọn thì theo cài đặt máy.
function chonCheDoMau(daLuu, mayToi) {
  if (daLuu === "light" || daLuu === "dark") return daLuu;
  return mayToi ? "dark" : "light";
}
(function applySavedTheme() {
  let daLuu = null;
  try { daLuu = localStorage.getItem("vocab_theme"); } catch {}
  // jsdom và trình duyệt rất cũ không có matchMedia → coi là máy sáng, không ném lỗi
  const mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const ap = () => {
    document.documentElement.classList.toggle("light",
      chonCheDoMau(daLuu, !!(mq && mq.matches)) === "light");
    capNhatThemeColor();
  };
  ap();
  // Chưa chọn thì đổi theo máy ngay khi máy đổi (vd điện thoại tự tối lúc 18h).
  // Bấm nút rồi thì toggleTheme ghi vocab_theme và lựa chọn đó thắng.
  if (mq && mq.addEventListener) mq.addEventListener("change", () => {
    try { daLuu = localStorage.getItem("vocab_theme"); } catch {}
    ap(); capNhatNutMau();
  });
})();
// Thanh trình duyệt trên điện thoại: hai thẻ theme-color theo máy (HTML), nhưng em
// tự đổi chế độ thì ép CẢ HAI về màu đang hiệu lực để thanh đổi theo nút.
function capNhatThemeColor() {
  const mau = document.documentElement.classList.contains("light") ? "#F3F0E8" : "#1C1B19";
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute("content", mau));
}
function toggleTheme() {
  const light = document.documentElement.classList.toggle("light");
  try { localStorage.setItem("vocab_theme", light ? "light" : "dark"); } catch {}
  capNhatThemeColor();
  capNhatNutMau();
}
// Nút sáng/tối chứa SẴN cả hai biểu tượng trong .ic-doi; đổi chế độ chỉ bật/tắt
// lớp .tat để biểu tượng cũ mờ dần (blur) và cái mới hiện lên (style.css).
function capNhatNutMau() {
  const b = document.getElementById("theme-btn");
  if (!b) return;
  const light = document.documentElement.classList.contains("light");
  const sun = b.querySelector(".ic-sun"), moon = b.querySelector(".ic-moon");
  if (sun) sun.classList.toggle("tat", light);     // nền tối: hiện mặt trời (bấm để sáng)
  if (moon) moon.classList.toggle("tat", !light);  // nền sáng: hiện mặt trăng (bấm để tối)
  b.title = light ? "Chuyển sang nền tối" : "Chuyển sang nền sáng";
  b.setAttribute("aria-label", b.title);
}

// ============================================================
// BIỂU TƯỢNG SVG DÙNG CHUNG (Pop sticker 11/2026)
// ============================================================
// Thay emoji làm biểu tượng (nút, nhãn, tab). Emoji chỉ còn trong CÂU CHỮ cảm xúc.
// Nét vẽ kiểu Lucide trên lưới 24, bo tròn, màu = currentColor.
// ⚠️ KHÔNG ghi stroke-width trong SVG: độ dày nét lấy từ CSS (--ic-net) theo độ
// đậm chữ cạnh nó — chữ 700 thì nét 2.5, chữ 400 thì nét 1.75 (luật UI chung).
const ICON = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-6.8 0-3.2-2-5.6-3.6-7.4-.4 1.8-1.4 3-2.9 3.6C12.9 7.6 11.3 4.6 9 2c.2 3.2-1.4 5.2-2.9 7C4.9 10.5 5 12.6 5 15.2 5 19.3 8 22 12 22Z"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  next: '<path d="m9 18 6-6-6-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  keyboard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M18 13h.01M8 15.5h8"/>',
  headphones: '<path d="M3 15v-3a9 9 0 0 1 18 0v3"/><path d="M21 16a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3ZM3 16a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3Z"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  bulb: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2Z"/>',
  shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  magnet: '<path d="m6 15-4-4 6.8-6.8a7 7 0 0 1 9.9 9.9L12 21l-4-4 6.8-6.8a1.4 1.4 0 0 0-2-2Z"/><path d="m5 8 4 4M12 15l4 4"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M16 4.1a4 4 0 0 1 0 7.8M22 21a7 7 0 0 0-4-6.3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<path d="M10.3 3.9 2.4 17.5a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar: '<rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M8 2.5v4M16 2.5v4M3 10h18"/>',
  // bông tuyết = chuỗi được giữ (NB8, thay 🧊)
  snow: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17"/><path d="m9 4 3 3 3-3M9 20l3-3 3 3M3 11.2l3.9-1.6L6.2 5.4M21 12.8l-3.9 1.6.7 4.2M3 12.8l3.9 1.6-.7 4.2M21 11.2l-3.9-1.6.7-4.2"/>',
  sleep: '<path d="M3 10h6l-6 8h6"/><path d="M13 4h7l-7 8h7"/>',
  sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 3v4M17 5h4M5 17v4M3 19h4"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  cards: '<rect x="2.5" y="6" width="13" height="16" rx="2"/><path d="M7 2h12.5a2 2 0 0 1 2 2v14"/>',
  pencil: '<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5 17 11"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  // --- thêm cho trang quản trị (Phase 6, 11/2026) ---
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  play: '<path d="M7 4v16l13-8Z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  save: '<path d="M5 3h11l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  settings: '<path d="M4 6h10M20 6h-2M4 12h2M20 12H10M4 18h12M22 18h-2"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  skip: '<path d="M5 4v16l10-8ZM19 5v14"/>',
  pin: '<path d="M12 17v5M9 3h6l-1 7 3 3v2H7v-2l3-3Z"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  flag: '<path d="M5 22V4M5 4h13l-2 4 2 4H5"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>'
};
// aria-hidden: biểu tượng chỉ để liếc; nghĩa luôn nằm ở chữ bên cạnh (hoặc aria-label của nút).
function icon(ten, cls = "") {
  const ve = ICON[ten];
  if (!ve) { console.warn("icon(): không có biểu tượng tên", ten); return ""; }
  return `<svg class="ic${cls ? " " + cls : ""}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${ve}</svg>`;
}
// Tự chèn nút chuyển chủ đề vào thanh trên cùng của mọi trang có .topbar
function mountThemeButton() {
  // ⚠️ Chèn vào CỤM PHẢI (.tb-phai) nếu có. Thanh trên nay được xuống dòng, và
  // cụm phải là một bọc để mọi nút cùng xuống một lượt — thả nút này ra ngoài
  // bọc là nó thành cái nút lẻ rớt xuống dòng dưới, đúng thứ vừa phải chữa.
  const bar = document.querySelector(".topbar .tb-phai") || document.querySelector(".topbar");
  if (!bar || document.getElementById("theme-btn")) return;
  const b = document.createElement("button");
  b.id = "theme-btn"; b.className = "btn-ghost btn-sm";
  b.style.cssText = "padding:7px 11px;margin:0";
  b.innerHTML = `<span class="ic-doi">${icon("sun", "ic-sun")}${icon("moon", "ic-moon")}</span>`;
  b.onclick = toggleTheme;
  bar.appendChild(b);
  capNhatNutMau();
}
document.addEventListener("DOMContentLoaded", mountThemeButton);
// HTML tĩnh không gọi được icon(): đánh dấu <span data-ic="tên"> rồi thay bằng SVG
// ở đây — một bộ nét duy nhất cho cả HTML tĩnh lẫn template JS.
function veBieuTuongTinh(goc = document) {
  goc.querySelectorAll("span[data-ic]").forEach(el => { el.outerHTML = icon(el.dataset.ic); });
}
document.addEventListener("DOMContentLoaded", () => veBieuTuongTinh());

// ---------- Tiện ích ----------
function esc(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
// ============================================================
// NGÀY HỌC — LUÔN THEO GIỜ VIỆT NAM, KHÔNG THEO GIỜ MÁY
// ============================================================
// ⚠️ Trước đây mọi hàm ngày đọc thẳng giờ của MÁY. Với em ngồi ở Việt Nam thì
// giống hệt nhau, nên lỗi không lộ ra. Nhưng:
//   • máy đặt sai múi giờ (chuyện rất hay gặp trên máy tính cũ ở lớp),
//   • em đi du học / đi chơi nước ngoài mở web,
// là "hôm nay" của em lệch hẳn một ngày so với "hôm nay" trong kho dữ liệu —
// mất chuỗi, mất lượt đầu ngày, mà không ai hiểu vì sao.
//
// Việt Nam là UTC+7 CỐ ĐỊNH, không có giờ mùa hè. Nên chỉ cần cộng 7 tiếng rồi
// đọc phần UTC là ra đúng ngày Việt Nam — không cần thư viện múi giờ nào.
const LECH_GIO_VN = 7 * 3600e3;
function ngayVN(d = new Date()) {
  const t = new Date(d.getTime() + LECH_GIO_VN);
  return t.getUTCFullYear() + "-" + String(t.getUTCMonth() + 1).padStart(2, "0")
       + "-" + String(t.getUTCDate()).padStart(2, "0");
}
// Mốc 00:00 giờ Việt Nam của một ngày, viết dưới dạng UTC để so với cột thời gian
// trong kho (answered_at là timestamptz).
//
// ⚠️ TUYỆT ĐỐI KHÔNG ghép chuỗi kiểu todayStr() + "T00:00:00" nữa. Chuỗi đó không
// mang múi giờ nên trình duyệt hiểu là giờ MÁY, còn kho hiểu là giờ khác —
// hai bên lệch nhau đúng 7 tiếng. Câu em làm lúc 1 giờ sáng bị tính sang hôm qua.
function dauNgayVN(ngay) { return new Date(ngay + "T00:00:00+07:00").toISOString(); }
function todayStr() { return ngayVN(); }
function gioVN(d = new Date()) { return new Date(d.getTime() + LECH_GIO_VN).getUTCHours(); }
function addDaysStr(n) { return ngayVN(new Date(Date.now() + n * 864e5)); }
function fmtDate(s) {
  if (!s) return "—";
  const [y, m, d] = s.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// ============================================================
// HỘP THOẠI TRONG WEB — thay confirm() / prompt() / alert() của trình duyệt
// ============================================================
// Hộp thoại gốc của trình duyệt xấu, không theo màu giao diện và chặn cả trang.
// Ba hàm dưới trả về Promise nên dùng y hệt: `if (!await confirmBox(...)) return;`
// ------------------------------------------------------------
// NGỮ NGHĨA + BÀN PHÍM CHO MỌI HỘP THOẠI (.modal-back) — Pop sticker đợt 2, 18/11/2026
// ------------------------------------------------------------
// Một chỗ lo cho CẢ hộp trong common.js (confirmBox/choiceBox/promptBox) lẫn modal()
// và các hộp hoc-sinh.html / admin.html tự dựng .modal-back bằng innerHTML: role="dialog",
// aria-modal, aria-labelledby trỏ vào tiêu đề, Tab xoay vòng TRONG hộp, Esc = bấm ra ngoài,
// đóng xong trả focus về nút đã mở hộp. Không dùng <dialog>/showModal: phải đổi cả chục
// nơi dựng hộp và jsdom của bộ phép thử chưa chạy được showModal.
let _dlgSo = 0;
// Chỗ focus cuối cùng NGOÀI hộp thoại = nút đã mở hộp. Không đọc activeElement lúc hộp hiện:
// giuHopThoai chạy từ MutationObserver, lúc đó hàm mở hộp (popThemLop…) đã focus ô nhập
// TRONG hộp rồi — trả focus về ô nhập vừa bị gỡ là rơi xuống <body>.
let _focusNgoaiHop = null;
document.addEventListener("focusin", e => {
  if (e.target && e.target.closest && !e.target.closest(".modal-back")) _focusNgoaiHop = e.target;
});
// <label> đứng ngay trên ô mà thiếu for= thì trình đọc màn hình không biết ô tên gì, bấm nhãn cũng không vào ô.
function ganNhan(goc) {
  goc.querySelectorAll("label:not([for])").forEach(l => {
    const o = l.nextElementSibling;
    if (l.control || !o || !o.matches("input:not([type=hidden]), select, textarea")) return;
    const nut = l.querySelector("[role=button]");
    // nhãn có nút ⓘ bên trong: chỉ đặt tên cho ô, không nối for= (bấm ⓘ sẽ nhảy vào ô, bật bàn phím)
    if (nut) o.setAttribute("aria-label", l.textContent.slice(0, -nut.textContent.length).trim());
    else l.htmlFor = o.id = o.id || "o-nhan-" + (++_dlgSo);
  });
}
document.addEventListener("DOMContentLoaded", () => ganNhan(document));
function giuHopThoai(boc) {
  if (!boc || boc._gt) return;
  boc._gt = true;
  const a = document.activeElement;
  boc._opener = a && a.closest && !a.closest(".modal-back") && a !== document.body ? a : _focusNgoaiHop;
  const hop = boc.querySelector(".modal");
  if (!hop) return;
  // Hộp mở mà focus còn ở ngoài (modal() không tự focus) → đưa vào: ô nhập đầu, không có thì
  // nút chính (không phải nút ghost "Quay lại/Hủy"), cuối cùng mới tới thứ bấm được đầu tiên.
  if (!hop.contains(document.activeElement)) {
    const dich = hop.querySelector("input:not([type=hidden]):not(:disabled), textarea:not(:disabled), select:not(:disabled)")
      || hop.querySelector("button:not(.btn-ghost):not(:disabled)")
      || hop.querySelector(_DLG_DUNG_DUOC);
    if (dich) dich.focus({ preventScroll: true });
  }
  if (!hop.hasAttribute("role")) hop.setAttribute("role", "dialog");
  hop.setAttribute("aria-modal", "true");
  ganNhan(hop);
  const tieuDe = hop.querySelector("h1, h2, h3");
  if (tieuDe && !hop.hasAttribute("aria-labelledby")) {
    if (!tieuDe.id) tieuDe.id = "dlg-tieu-de-" + (++_dlgSo);
    hop.setAttribute("aria-labelledby", tieuDe.id);
  }
}
const _DLG_DUNG_DUOC = 'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], summary, [tabindex]:not([tabindex="-1"])';
document.addEventListener("keydown", e => {
  const bocs = document.querySelectorAll(".modal-back");
  const boc = bocs[bocs.length - 1];            // hộp trên cùng
  if (!boc) return;
  if (e.key === "Escape" && !boc.hasAttribute("data-dlg") && !e.defaultPrevented) {
    // hộp dựng bằng modal(): Esc làm đúng việc "bấm ra ngoài" của chính hộp đó (đóng, hoặc
    // gọi hàm riêng như _chotUuTien(false)); hộp không có lối bấm-ra-ngoài thì Esc không đóng.
    boc.click();
    return;
  }
  if (e.key !== "Tab") return;
  const hop = boc.querySelector(".modal") || boc;
  const ds = [...hop.querySelectorAll(_DLG_DUNG_DUOC)];
  if (!ds.length) { e.preventDefault(); return; }
  const dau = ds[0], cuoi = ds[ds.length - 1], a = document.activeElement;
  if (!hop.contains(a)) { e.preventDefault(); dau.focus(); }
  else if (e.shiftKey && a === dau) { e.preventDefault(); cuoi.focus(); }
  else if (!e.shiftKey && a === cuoi) { e.preventDefault(); dau.focus(); }
});
if (typeof MutationObserver === "function") {
  // chỉ nhìn các nút con TRỰC TIẾP vừa thêm/bớt (innerHTML = "<div class='modal-back'>…") —
  // không quét sâu nên không tốn máy khi admin vẽ lại cả bảng lớn.
  const laBoc = n => n && n.nodeType === 1 && n.classList.contains("modal-back");
  new MutationObserver(ds => ds.forEach(d => {
    d.removedNodes.forEach(n => {
      if (!laBoc(n)) return;
      const o = n._opener, a = document.activeElement;
      // chỉ trả focus khi nó đang mồ côi (nút đã đóng hộp bị gỡ → focus về body)
      if (o && o.isConnected && o.focus && (!a || a === document.body || !a.isConnected)) {
        o.focus({ preventScroll: true });
        // nút mở hộp nằm trong menu vừa đóng (vd "Đổi mật khẩu" trong menu tài khoản) thì
        // không nhận focus được → về nút mở menu đó
        if (document.activeElement !== o) o.closest("details")?.querySelector("summary")?.focus({ preventScroll: true });
      }
    });
    d.addedNodes.forEach(n => { if (laBoc(n)) giuHopThoai(n); });
  })).observe(document.documentElement, { childList: true, subtree: true });
}

function _dlgRoot() {
  let r = document.getElementById("dlg-root");
  if (!r) { r = document.createElement("div"); r.id = "dlg-root"; document.body.appendChild(r); }
  return r;
}

function confirmBox(opts) {
  const o = typeof opts === "string" ? { message: opts } : (opts || {});
  return new Promise(resolve => {
    const root = _dlgRoot();
    const done = v => { root.innerHTML = ""; document.removeEventListener("keydown", onKey); resolve(v); };
    // Pop sticker đợt 2: Enter chỉ xác nhận khi KHÔNG đang đứng trên một nút. Trước đây Enter
    // lúc focus ở "Hủy" vẫn thành "Đồng ý" (11 hộp xoá ở admin) — nút tự lo Enter của nó.
    const onKey = e => {
      if (e.key === "Escape") done(false);
      if (e.key === "Enter" && !(e.target && e.target.closest && e.target.closest("button"))) done(true);
    };
    root.innerHTML = `
      <div class="modal-back" data-dlg>
        <div class="modal dlg">
          <h3>${o.title || "Xác nhận"}</h3>
          <div class="dlg-msg">${o.message || ""}</div>
          ${o.note ? `<p class="muted" style="margin-top:10px">${o.note}</p>` : ""}
          <div class="dlg-actions">
            ${o._noCancel ? "" : `<button class="btn-ghost" data-no>${o.cancelText || "Hủy"}</button>`}
            <button class="${o.danger ? "btn-red" : "btn-sun"}" data-yes>${o.okText || "Đồng ý"}</button>
          </div>
        </div></div>`;
    giuHopThoai(root.querySelector(".modal-back"));   // ngữ nghĩa + bẫy focus (đồng bộ, khỏi chờ MutationObserver)
    root.querySelector("[data-yes]").onclick = () => done(true);
    root.querySelector("[data-no]")?.addEventListener("click", () => done(false));
    root.querySelector("[data-dlg]").onclick = e => { if (e.target === e.currentTarget) done(false); };
    document.addEventListener("keydown", onKey);
    setTimeout(() => root.querySelector(o.danger ? "[data-no]" : "[data-yes]")?.focus(), 30);   // hộp xoá: con trỏ ở "Hủy" (D3 N1)
  });
}

// ============================================================
// HỘP CHỌN NHIỀU ĐƯỜNG — khi "Đồng ý / Hủy" là không đủ
// ============================================================
// confirmBox chỉ có hai đường. Có những lúc ép về hai đường là ép PG chọn bừa:
// xoá một nghĩa đang có mấy chục câu hỏi gắn vào thì "Đồng ý" nghĩa là gì? Mất câu?
// Giữ câu? Không ai biết. Hộp này bắt nói rõ từng đường và hậu quả của nó.
//
// opts.choices = [{ value, label, note, danger }]
// Trả về `value` đã chọn, hoặc null khi bấm Hủy / Esc / bấm ra ngoài.
function choiceBox(opts) {
  const o = opts || {};
  const ds = (o.choices || []).filter(Boolean);
  return new Promise(resolve => {
    const root = _dlgRoot();
    const done = v => { root.innerHTML = ""; document.removeEventListener("keydown", onKey); resolve(v); };
    // ⚠️ KHÔNG bắt Enter. Ở đây không có đường nào là "mặc định đúng"; để Enter tự
    // chọn một đường là chọn hộ PG đúng cái quyết định không được chọn hộ.
    const onKey = e => { if (e.key === "Escape") done(null); };
    // Nút display:block: lời giải thích nằm DƯỚI nhãn, màu theo chữ của nút (chữ phụ trên nền nút đậm không đọc được).
    root.innerHTML = `
      <div class="modal-back" data-dlg>
        <div class="modal dlg">
          <h3>${o.title || "Chọn cách xử lý"}</h3>
          <div class="dlg-msg">${o.message || ""}</div>
          ${o.note ? `<p class="muted" style="margin-top:10px">${o.note}</p>` : ""}
          <div class="dlg-actions" style="flex-direction:column;align-items:stretch;gap:8px;margin-top:14px">
            ${ds.map((c, i) => `
              <button class="${c.danger ? "btn-red" : ""}" data-choice="${i}"
                      style="display:block;text-align:left;width:100%">
                ${c.label}${c.note ? `<span style="display:block;font-weight:400;font-size:.82rem;margin-top:2px">${c.note}</span>` : ""}
              </button>`).join("")}
            <button class="btn-ghost" data-no style="width:100%">${o.cancelText || "Hủy"}</button>
          </div>
        </div></div>`;
    giuHopThoai(root.querySelector(".modal-back"));
    root.querySelectorAll("[data-choice]").forEach(b =>
      b.addEventListener("click", () => done(ds[Number(b.getAttribute("data-choice"))].value)));
    root.querySelector("[data-no]").addEventListener("click", () => done(null));
    root.querySelector("[data-dlg]").onclick = e => { if (e.target === e.currentTarget) done(null); };
    document.addEventListener("keydown", onKey);
    setTimeout(() => root.querySelector("[data-choice]")?.focus(), 30);
  });
}

// Trả về chuỗi đã nhập, hoặc null nếu bấm Hủy
// o.luu(giá trị) (tuỳ chọn): GHI ngay trong hộp. Trả câu lỗi → hiện dưới ô, hộp còn mở để sửa; trả rỗng → đã xong, đóng hộp.
// Đang ghi thì nút ghi "Đang lưu…" và khoá — mạng chậm mà hộp đóng trước là thầy tưởng chưa ăn, làm lại lần nữa.
function promptBox(opts) {
  const o = typeof opts === "string" ? { title: opts } : (opts || {});
  return new Promise(resolve => {
    const root = _dlgRoot();
    const done = v => { root.innerHTML = ""; document.removeEventListener("keydown", onKey); resolve(v); };
    const val = () => root.querySelector("#dlg-input").value;
    let dangLuu = false;
    const huy = () => { if (!dangLuu) done(null); };
    // Esc / chạm ra ngoài lúc đã gõ khác ban đầu: hỏi trước (D3 R1). Nút "Hủy" thì không hỏi — thầy đã nói rõ là bỏ.
    // confirmBox dùng chung #dlg-root nên cất nguyên hộp này đi rồi đặt lại, chữ đã gõ còn nguyên.
    let goc = null;
    const roi = async () => {
      if (dangLuu || val() === goc) return huy();
      const hop = root.firstElementChild;
      document.removeEventListener("keydown", onKey);
      if (await confirmBox({ title: "Bỏ thay đổi chưa lưu?", danger: true, okText: "Bỏ thay đổi", cancelText: "Ở lại", message: "Phần vừa sửa chưa được lưu." })) return done(null);
      root.replaceChildren(hop); document.addEventListener("keydown", onKey); hop.querySelector("#dlg-input").focus();
    };
    const nhan = async v => {
      if (!o.luu) return done(v);
      if (dangLuu) return;
      const hop = root.querySelector("[data-dlg]"), nut = hop.querySelectorAll("[data-yes], [data-no]"), yes = hop.querySelector("[data-yes]"), chu = yes.textContent, i = hop.querySelector("#dlg-input");
      dangLuu = true; nut.forEach(b => { b.disabled = true; }); yes.textContent = "Đang lưu…";
      hop.querySelector(".cfg-loi")?.remove(); i.removeAttribute("aria-invalid");
      let loi;
      try { loi = await o.luu(v); } catch (e) { loi = e?.message || String(e); }
      dangLuu = false;
      if (!loi) return done(v);
      nut.forEach(b => { b.disabled = false; }); yes.textContent = chu;
      const p = document.createElement("p"); p.className = "cfg-loi"; p.setAttribute("role", "alert"); p.textContent = chuLoi(loi);
      i.after(p); i.setAttribute("aria-invalid", "true"); i.focus();
    };
    const onKey = e => {
      if (e.key === "Escape") roi();
      // đang đứng trên nút (vd "Hủy") thì để nút tự xử Enter, đừng lưu hộ
      if (e.key === "Enter" && o.type !== "textarea" && !(e.target && e.target.closest && e.target.closest("button"))) {
        const v = val().trim(); if (v) nhan(v);
      }
    };
    root.innerHTML = `
      <div class="modal-back" data-dlg>
        <div class="modal dlg">
          <h3>${o.title || "Nhập thông tin"}</h3>
          ${o.message ? `<div class="dlg-msg">${o.message}</div>` : ""}
          ${o.label ? `<label>${o.label}</label>` : ""}
          ${o.type === "textarea"
            ? `<textarea id="dlg-input" placeholder="${esc(o.placeholder || "")}">${esc(o.value || "")}</textarea>`
            : `<input id="dlg-input" type="${o.type || "text"}" value="${esc(o.value ?? "")}"
                 placeholder="${esc(o.placeholder || "")}" ${o.min ? `min="${o.min}"` : ""}>`}
          ${o.note ? `<p class="muted">${o.note}</p>` : ""}
          <div class="dlg-actions">
            <button class="btn-ghost" data-no>Hủy</button>
            <button data-yes>${o.okText || "Lưu"}</button>
          </div>
        </div></div>`;
    giuHopThoai(root.querySelector(".modal-back"));
    root.querySelector("[data-yes]").onclick = () => { const v = val(); nhan(o.allowEmpty || o.luu ? v.trim() : (v.trim() ? v.trim() : null)); };
    root.querySelector("[data-no]").onclick = huy;
    root.querySelector("[data-dlg]").onclick = e => { if (e.target === e.currentTarget) roi(); };
    goc = val();
    document.addEventListener("keydown", onKey);
    setTimeout(() => { const i = root.querySelector("#dlg-input"); i?.focus(); i?.select?.(); }, 30);
  });
}

// ============================================================
// GIỮ NGUYÊN TRẠNG THÁI KHI VẼ LẠI DANH SÁCH
// ============================================================
// Sau mỗi thao tác (duyệt từ, hẹn ôn, xóa câu...) danh sách được vẽ lại,
// làm mọi khối <details> đóng sập và trang nhảy về đầu — rất mất thời gian.
// Cách dùng:
//     const snap = snapOpen(el);
//     el.innerHTML = ...;
//     restoreOpen(el, snap);
// Mỗi <details> cần có data-key ổn định để nhận ra sau khi vẽ lại.
function snapOpen(root) {
  if (!root) return null;
  return {
    keys: new Set([...root.querySelectorAll("details[data-key]")].filter(d => d.open).map(d => d.dataset.key)),
    y: window.scrollY,
    had: root.querySelector("details[data-key]") !== null
  };
}
function restoreOpen(root, snap) {
  if (!root || !snap || !snap.had) return;
  root.querySelectorAll("details[data-key]").forEach(d => {
    if (snap.keys.has(d.dataset.key)) { d.open = true; dungBoDangMo(root, d); }
  });
  // vẽ lại xong mới cuộn về đúng chỗ cũ (bỏ qua nếu đang ở đầu trang)
  if (snap.y > 4) requestAnimationFrame(() => window.scrollTo({ top: snap.y }));
}

// BỘ ĐANG GẬP THÌ MỞ RA MỚI DỰNG DÒNG TỪ (A7, 23/12/2026) — Tiến độ của em, trang một em của thầy.
// Trước đây dựng sẵn mọi dòng của mọi bộ: 600 từ là 40.000–100.000 phần tử, máy yếu đứng 0,4–0,9 giây.
// Trong <details data-key="…"> đặt một <div data-cho-mo></div> rỗng; ve = { "<data-key>": () => html }.
// Gọi SAU khi gán innerHTML và TRƯỚC restoreOpen (bộ em đang mở phải có dòng ngay, không thì cuộn sai chỗ).
function moMoiDung(root, ve) {
  if (!root._veBo) root.addEventListener("toggle", e => dungBoDangMo(root, e.target), true);   // toggle không nổi bọt
  root._veBo = ve;
}
function dungBoDangMo(root, d) {
  const o = d.open && d.querySelector(":scope > [data-cho-mo]"), ve = root._veBo?.[d.dataset.key];
  if (!o || !ve) return;
  o.removeAttribute("data-cho-mo");
  o.innerHTML = ve();
}

// ⚠️ Vùng báo cho trình đọc màn hình PHẢI có sẵn trong trang TRƯỚC khi chữ đổi, nếu không thông
// báo đầu tiên bị nuốt — nên #toast được tạo lúc nạp trang (taoToast), không đợi lần gọi đầu.
// Đợt 2 (18/11/2026): thông báo thường role=status (đọc lịch sự, không ngắt lời), báo LỖI
// role=alert (đọc ngay).
function taoToast() {
  let t = document.getElementById("toast");
  if (!t && document.body) {
    t = document.createElement("div"); t.id = "toast";
    t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); t.setAttribute("aria-atomic", "true");
    document.body.appendChild(t);
  }
  return t;
}
document.addEventListener("DOMContentLoaded", taoToast);
// Rớt mạng thì trình duyệt ném chữ tiếng Anh ("TypeError: Failed to fetch") — đổi sang lời hiểu được + việc cần làm.
function chuLoi(t) {
  return String(t).replace(/(TypeError: ?)?(Failed to fetch|NetworkError when attempting to fetch resource|Load failed)\.?/i,
    (m, a, b, i) => (i ? "mất" : "Mất") + " kết nối mạng — kiểm tra wifi/4G rồi thử lại");
}
// Cuộn trượt chỉ khi máy KHÔNG xin giảm chuyển động (CSS không chặn được scrollIntoView({behavior})).
function kieuCuon() { return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"; }
function toast(msg, isErr) {
  const t = taoToast();
  t.setAttribute("role", isErr ? "alert" : "status");
  t.setAttribute("aria-live", isErr ? "assertive" : "polite");
  t.textContent = isErr ? chuLoi(msg) : msg;
  // Trong bài / flashcard: ngay dưới hàng ✕ + thanh tiến độ (CSS .dang-lam-bai dùng --tren). Đo lúc hiện vì phía trên có khi còn
  // thanh menu (máy tính), băng cảnh báo.
  const dau = [...document.querySelectorAll(".dang-lam-bai .bai-dau")].find(e => e.offsetParent);
  t.style.setProperty("--tren", dau ? Math.max(8, Math.round(dau.getBoundingClientRect().bottom)) + "px" : "8px");
  t.className = "show" + (isErr ? " err" : "");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.className = "", Math.max(3200, t.textContent.length * 60));   // câu dài thì ở lại lâu hơn cho kịp đọc
}

// ============================================================
// BĂNG CẢNH BÁO BỀN VỮNG (khác toast: KHÔNG tự biến mất)
// ============================================================
// toast() hiện 3 giây rồi tắt — hợp cho "đã lưu", KHÔNG hợp cho "chưa lưu được".
// Em đang cắm mặt vào câu hỏi, toast trôi qua là mất luôn thông tin quan trọng,
// rồi tải lại trang thấy tiến độ khác đi mà không hiểu vì sao.
//
// Băng này nằm lì trên đầu trang cho tới khi việc đó được sửa xong (gọi
// xoaCanhBao) hoặc em tự bấm ✕. Mỗi loại sự cố dùng một `id` riêng để lần sau
// gọi lại thì THAY nội dung chứ không chồng thêm một băng nữa.
function bangCanhBao(id, text, thuLai) {
  if (typeof document === "undefined") return;
  let boc = document.getElementById("bang-canh-bao");
  if (!boc) {
    boc = document.createElement("div");
    boc.id = "bang-canh-bao";
    document.body.insertBefore(boc, document.body.firstChild);
  }
  let o = boc.querySelector(`[data-cb="${id}"]`);
  if (!o) {
    o = document.createElement("div");
    o.className = "cb-item";
    o.setAttribute("data-cb", id);
    // aria-live: trình đọc màn hình đọc lên khi nội dung đổi, không cần em nhìn thấy.
    // Đợt 2: đây là báo SỰ CỐ (chưa lưu được…) nên role=alert chứ không phải status.
    o.setAttribute("role", "alert");
    o.setAttribute("aria-live", "assertive");
    boc.appendChild(o);
  }
  // Pop sticker 11/2026: biểu tượng SVG thay ⚠️/✕; nút Thử lại là nút đen .btn-ink.
  o.innerHTML = `<span class="cb-txt">${icon("alert")}<span>${esc(chuLoi(text))}</span></span>`
    + (thuLai ? `<button class="cb-btn btn-ink" type="button">${icon("refresh")} Thử lại</button>` : "")
    + `<button class="cb-x" type="button" aria-label="Đóng">${icon("x")}</button>`;
  if (thuLai) o.querySelector(".cb-btn").onclick = () => { xoaCanhBao(id); thuLai(); };
  o.querySelector(".cb-x").onclick = () => xoaCanhBao(id);
}
function xoaCanhBao(id) {
  if (typeof document === "undefined") return;
  const boc = document.getElementById("bang-canh-bao");
  const o = boc && boc.querySelector(`[data-cb="${id}"]`);
  if (o) o.remove();
  if (boc && !boc.children.length) boc.remove();
}

// ================= CÓ BẢN WEB MỚI (D5, 20/12 · trang thầy từ 23/12) =================
// Em / thầy để tab mở cả ngày thì vẫn chạy bản cũ. Service worker mới cài xong nắm trang
// (skipWaiting + clients.claim) → "controllerchange". Lần cài ĐẦU cũng bắn sự kiện này,
// nên chỉ báo khi lúc mở trang đã có một bản nắm trang.
function theoDoiBanMoi(sw, taiLai = () => location.reload()) {
  if (!sw || !sw.controller) return;
  sw.addEventListener("controllerchange", () => {
    bangCanhBao("ban-moi", "Có bản mới — bấm để tải lại", taiLai);
    const o = document.querySelector('[data-cb="ban-moi"]');
    o.setAttribute("role", "status"); o.setAttribute("aria-live", "polite");   // tin vui, không phải sự cố
    o.querySelector(".cb-txt > .ic").outerHTML = icon("sparkles");
    o.querySelector(".cb-btn").innerHTML = `${icon("refresh")} Tải lại`;
  });
  // Trình duyệt chỉ dò bản mới khi chuyển trang — tab để nguyên cả ngày thì dò lúc quay lại tab.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) sw.getRegistration().then(r => r && r.update()).catch(() => {});
  });
}

// ---------- Thanh % mức độ nhớ ----------
// (Giá trị % do memoryPercentV3() trong engine3.js tính — xem tab Cài đặt để chỉnh trọng số.)
function memoryBarHtml(pct) {
  const cls = pct >= 100 ? "done" : pct >= 70 ? "good" : pct >= 40 ? "mid" : "low";
  return `<div class="membar"><div class="membar-fill ${cls}" style="width:${Math.min(pct,100)}%"></div><span>${pct}%</span></div>`;
}

// ---------- Bộ từ vựng mà 1 học sinh nhìn thấy ----------
// So sánh 2 bộ từ theo ĐÚNG thứ tự thầy/cô đã sắp bên Quản trị:
//   nhóm (folder) trước → vị trí bộ trong nhóm → cuối cùng mới theo tên.
// Bộ/nhóm chưa có số thứ tự thì xếp xuống cuối chứ không nhảy lên đầu.
function compareSets(a, b) {
  const gA = a.vocab_set_groups, gB = b.vocab_set_groups;
  const go = g => g ? (g.sort_order ?? 1e8) : 1e9;          // bộ không có nhóm xếp sau cùng
  const gn = g => g ? (g.name || "") : "￿";
  return go(gA) - go(gB)
    || gn(gA).localeCompare(gn(gB))
    || (a.sort_order ?? 1e9) - (b.sort_order ?? 1e9)
    || String(a.title || "").localeCompare(String(b.title || ""), "vi", { numeric: true });
}

// Mỗi lần mở trang chủ, getVisibleSets bị gọi HAI lần: một lần để vẽ danh sách
// bộ, một lần nữa từ loadReviewBundle. Mỗi lần là 2 truy vấn nặng (SELECT * kèm
// join lồng nhau) → 4 vòng mạng cho cùng một câu trả lời.
// Đệm 25 giây, cùng tuổi thọ với cachedFetchAll bên engine3, và xoá ngay khi có
// thao tác ghi (hàm bọc sb.from ở trên đã gọi xoaCacheBoThay).
let _boThayCache = null;
// Danh sách bộ em NHÌN THẤY chỉ phụ thuộc đúng mấy bảng này. Ghi vào bảng khác
// (study_sessions, question_attempts, srs_states, flashcard_marks...) thì danh
// sách ấy không đổi một chữ nào — xoá đi chỉ tổ bắt đọc lại.
// ⚠️ Gọi KHÔNG kèm tên bảng thì vẫn xoá, để những chỗ gọi tay giữ nguyên ý nghĩa cũ.
const BANG_ANH_HUONG_BO_THAY = ["vocab_sets", "vocab_set_assignments",
                                "vocab_set_groups", "classes", "students", "student_class_history"];
// Bảng nào đổi thì DANH MỤC TỪ GỌN (engine3) hết hạn. Khác với danh sách BỘ:
// thầy/cô thêm một từ vào bộ cũ thì danh sách bộ không đổi, nhưng danh mục từ đổi.
const BANG_ANH_HUONG_DANH_MUC_TU = ["vocab_words", "vocab_sets", "vocab_set_assignments"];
// ⚠️ DANH MỤC TỪ CỦA MỘT EM (_dmTrangChu) PHỤ THUỘC THÊM srs_states.
// Kho đã chạy V23 thì danh mục ấy là "mọi từ EM có dòng srs_states" — nên em học
// một từ lần đầu, bấm ⚡ Ưu tiên, hoàn tất bậc 5, xin nghỉ, PG duyệt nghỉ hay
// khôi phục... đều làm nó cũ ngay. Thiếu bảng này là số liệu đứng im tới 5 phút
// và PG phải F5 mới thấy (PG bắt 04/09/2026).
// ⚠️ KHÔNG gộp vào danh sách trên: danh mục GỌN (_tuGonCache) chỉ đổi khi thầy/cô
// sửa kho từ — em trả lời một câu thì nó không đổi, xoá nó là đọc lại thừa.
const BANG_ANH_HUONG_DANH_MUC_EM = BANG_ANH_HUONG_DANH_MUC_TU.concat(["srs_states"]);
function xoaCacheBoThay(bang) {
  // ⚠️ Ba đệm, ba danh sách bảng — đừng gộp. Gộp thì mỗi lần thầy/cô sửa một từ
  // là danh sách bộ cũng bị đọc lại, thêm một vòng mạng chẳng để làm gì.
  if (!bang || BANG_ANH_HUONG_DANH_MUC_TU.includes(bang)) {
    if (typeof xoaDemTuGon === "function") xoaDemTuGon();
  }
  if (!bang || BANG_ANH_HUONG_DANH_MUC_EM.includes(bang)) {
    if (typeof xoaDemDanhMucEm === "function") xoaDemDanhMucEm();
  }
  if (bang && !BANG_ANH_HUONG_BO_THAY.includes(bang)) return;
  _boThayCache = null;
}

async function getVisibleSets(student) {
  const khoa = student.id + "|" + (student.class_id || "");
  if (!(_boThayCache && _boThayCache.khoa === khoa && Date.now() - _boThayCache.t < 25000)) {
    const p = _layBoThay(student).catch(e => { _boThayCache = null; throw e; });
    _boThayCache = { khoa, t: Date.now(), p };
  }
  // Trả BẢN SAO: hai nơi cùng dùng kết quả này, nếu một bên lỡ sort/splice tại
  // chỗ thì bên kia nhận mảng đã bị sửa mà không hiểu vì sao.
  return (await _boThayCache.p).slice();
}

// ============================================================
// ĐỌC HẾT MỘT BẢNG, KHÔNG DỪNG Ở TRANG ĐẦU
// ============================================================
// ⚠️ PostgREST mặc định CẮT Ở 1000 DÒNG và không báo gì cả. Một trường có hơn
// 1000 bộ công khai, hoặc một em được giao qua nhiều lớp tới hơn 1000 lượt, thì
// những dòng sau LẶNG LẼ biến mất: em mở web và không thấy bộ thầy/cô vừa giao,
// mà không có dấu hiệu nào cho biết là thiếu.
//
// ⚠️ PHẢI CÓ .order() ỔN ĐỊNH ở chỗ gọi. Không có thì máy chủ trả về theo thứ tự
// tuỳ ý, và hai trang liên tiếp có thể trùng dòng hoặc sót dòng.
//
// Viết ngay trong common.js (không mượn fetchAllStrict của engine3) vì file này
// nạp TRƯỚC engine3 và còn được dùng ở những trang không nạp engine3.
async function docHetTrang(build, mo) {
  const CO = 1000;
  const ra = [];
  for (let tu = 0; ; tu += CO) {
    const { data, error } = await build().range(tu, tu + CO - 1);
    if (error) throw new Error(mo + ": " + error.message);
    const d = data || [];
    ra.push(...d);
    if (d.length < CO) break;
    // Chốt chặn để một truy vấn viết nhầm không kéo cả kho về và treo máy em.
    if (ra.length >= 300000)
      throw new Error(mo + ": vượt 300.000 dòng — chưa đọc hết, không dùng để ra quyết định được");
  }
  return ra;
}

// ============================================================
// HẠN NÀO TÍNH CHO EM NÀO — MỘT LUẬT CHO CẢ TRANG EM LẪN TRANG THẦY (PG duyệt 23/12/2026, B1 + B5)
// ============================================================
//   • Em có hạn GIAO RIÊNG cho bộ đó → chỉ hạn riêng tính, kể cả khi thầy đã đánh dấu nó "đã xong".
//   • Hạn của lớp TRƯỚC ngày em vào lớp → không tính: em mới vào giữa năm không "nợ" bộ cũ.
// asg phải gồm cả dòng đã đánh dấu xong, không thì hạn riêng đã xong bị bỏ sót.
// Trả hàm (a, em) → dòng giao a có tính cho em không.
function taoLuatHan(asg, lichSuLop) {
  const rieng = new Set((asg || []).filter(a => a.student_id && a.deadline).map(a => a.student_id + "|" + a.set_id));
  const lichSu = {}, vao = {};
  (lichSuLop || []).forEach(h => (lichSu[h.student_id] = lichSu[h.student_id] || []).push(h));
  return (a, em) => {
    if (!a.class_id) return a.student_id === em.id;
    if (a.class_id !== em.class_id || rieng.has(em.id + "|" + a.set_id)) return false;
    return !a.deadline || a.deadline >= (vao[em.id] ??= ngayVaoLop(em, lichSu[em.id]));
  };
}
// Ngày em vào lớp ĐANG HỌC: lần chuyển vào gần nhất, không có thì ngày tạo tài khoản, không biết thì "".
// Rời lớp rồi về lại trong cùng ngày (kéo nhầm) không tính là vào lại.
function ngayVaoLop(em, lichSu) {
  let vao = "", roi = "";
  (lichSu || []).slice().sort((a, b) => new Date(a.changed_at) - new Date(b.changed_at)).forEach(h => {
    const ngay = ngayVN(new Date(h.changed_at));
    if (h.old_class_id === em.class_id) roi = ngay;
    else if (h.new_class_id === em.class_id && roi !== ngay) vao = ngay;
  });
  return vao || (em.created_at ? ngayVN(new Date(em.created_at)) : "");
}

async function _layBoThay(student) {
  // ⚠️ PHẢI NÉM LỖI, không được coi lỗi mạng là "em chẳng có bộ nào".
  // Danh sách bộ là gốc của mọi thứ: hết bộ → hết từ → "hôm nay không có gì phải
  // ôn" → ghi luôn ngày rảnh. Một lần rớt mạng thành một ngày học bốc hơi.
  // Ném lỗi cũng để cache 25 giây phía trên KHÔNG giữ lại kết quả rỗng giả.
  const [pub, asg, lichSu, hoSo] = await Promise.all([
    docHetTrang(() => sb.from("vocab_sets")
      .select("*, vocab_set_groups(name,sort_order)").eq("is_published", true).order("id"),
      "Không tải được danh sách bộ từ"),
    docHetTrang(() => sb.from("vocab_set_assignments")
      .select("*, vocab_sets(*, vocab_set_groups(name,sort_order))")
      .or(`student_id.eq.${student.id}${student.class_id ? ",class_id.eq." + student.class_id : ""}`)
      .order("id"),
      "Không tải được danh sách bài được giao"),
    // Hai lượt nhỏ để biết em vào lớp ngày nào. Hụt cũng phải ném: đoán bừa là cả trăm từ bị ghi thành nợ.
    docHetTrang(() => sb.from("student_class_history")
      .select("student_id,old_class_id,new_class_id,changed_at").eq("student_id", student.id).order("changed_at").order("id"),
      "Không tải được lịch sử chuyển lớp"),
    docHetTrang(() => sb.from("students").select("id,created_at").eq("id", student.id).order("id"),
      "Không tải được ngày vào lớp")
  ]);
  const tinhHan = taoLuatHan(asg, lichSu), em = { ...hoSo[0], id: student.id, class_id: student.class_id };
  const map = new Map();
  (pub || []).forEach(s => map.set(s.id, { ...s, _via: "public" }));
  (asg || []).forEach(a => {
    if (!a.vocab_sets) return;
    const prev = map.get(a.set_id);
    const via = a.student_id ? "personal" : "class";
    const deadline = a.deadline && !a.deadline_done && tinhHan(a, em) ? a.deadline : null;
    if (prev) {
      if (via === "personal" || prev._via === "public") prev._via = prev._via === "public" ? via : prev._via;
      if (deadline && (!prev._deadline || deadline < prev._deadline)) prev._deadline = deadline;
    } else {
      map.set(a.set_id, { ...a.vocab_sets, _via: via, _deadline: deadline });
    }
  });
  // Luôn trả về theo đúng thứ tự thầy/cô đã sắp, không phụ thuộc thứ tự Supabase trả về
  return [...map.values()].sort(compareSets);
}

// ============================================================
// NÚT MANG DỮ LIỆU: dùng data-* + addEventListener, ĐỪNG nhồi vào onclick
// (PG chốt 26/08/2026)
// ============================================================
// ⚠️ CHUYỆN THẬT. Trước đây nút loa được dựng thế này:
//
//     <button  onclick = "speak( '${esc(w.term)}' )" >🔊</button>
//
// (viết thưa ra ở đây là cố ý: có phép thử quét mọi thuộc tính bấm-chuột nội tuyến
//  trong mã nguồn để bắt hàm gọi mà chưa định nghĩa, và nó khớp cả vào chú thích.)
//
// esc() là escape cho HTML — nó đổi & < > " chứ KHÔNG đổi dấu nháy đơn. Nên với
// từ `can't` hay `teacher's`, chuỗi ra là:
//
//     onclick = "speak( 'can't' )"
//
// JavaScript đọc tới `'can'` là hết chuỗi, phần `t')` thành rác cú pháp. Nút CHẾT
// HẲN: em bấm mà không có gì xảy ra, không có thông báo, không có lỗi nào hiện lên.
// Và đúng những từ có dấu nháy lại là từ em cần nghe phát âm nhất.
//
// Vá bằng cách escape thêm dấu nháy là chữa ngọn: lần sau ai thêm một nút mới lại
// quên, và lỗi quay về y nguyên. Cách đúng là ĐỪNG BAO GIỜ nhồi dữ liệu vào một
// chuỗi JavaScript nội tuyến — để nó ở data-*, nơi chỉ cần escape cho HTML.
//
// Hàm này gắn MỘT trình xử lý cho cả trang (uỷ quyền sự kiện), nên vẽ lại danh
// sách bao nhiêu lần cũng không phải gắn lại, và không rò bộ nhớ.
function nutTheoDuLieu(khoa, viec) {
  document.addEventListener("click", ev => {
    const el = ev.target && ev.target.closest && ev.target.closest("[" + khoa + "]");
    if (!el) return;
    ev.preventDefault();
    ev.stopPropagation();
    viec(el, ev);
  });
}

// ============================================================
// CHÚ THÍCH TỰ LẬT KHI SÁT MÉP MÀN HÌNH  (PG chốt 02/09/2026)
// ============================================================
// ⚠️ LỖI THẬT, PG chụp ảnh 02/09/2026: chú thích của mấy nút nằm sát rìa phải
// (dấu "?" ở ô chỉ số cuối, nút ⚡ Ưu tiên trong danh sách từ) trườn hẳn ra ngoài
// màn hình, đọc được đúng nửa câu.
//
// Gốc: CSS neo chú thích vào GIỮA nút (left: 50%). Nút ở giữa trang thì đẹp, nút
// sát mép thì một nửa chú thích rơi ra ngoài. CSS thuần không biết nút đang ở đâu.
//
// Trước đây phải tự đặt data-tip-pos="left" cho từng nút — và ai cũng quên, nên
// cứ thêm nút mới là lại tràn. Nay đo NGAY LÚC RÊ VÀO rồi tự chọn hướng, một lần
// cho cả trang.
//
// ⚠️ Uỷ quyền sự kiện ở cấp document: vẽ lại danh sách bao nhiêu lần cũng không
// phải gắn lại, và không rò bộ nhớ. Không hẹn giờ, không vòng lặp, không quan sát
// gì cả — chỉ tính đúng một phép trừ mỗi lần rê chuột vào một nút CÓ chú thích.
//
// ⚠️ KHÔNG đụng tới nút nào đã tự đặt sẵn data-tip-pos (vd "down" cho nút trong
// bảng chật): người viết chỗ đó biết rõ hơn phép đo này.
function tipTuLat(el) {
  if (!el) return;
  // ⚠️ KHÔNG đụng vào nút đã tự chọn hướng. "down" là hướng DỌC (chú thích xuống
  // dưới, cho nút nằm trong bảng chật) — ghi đè nó bằng "left"/"right" là đưa chú
  // thích ngược lên trên và che mất chính cái nút. Chỉ tự lật những nút chưa đặt,
  // hoặc chính lần trước ta đặt.
  const cu = el.getAttribute("data-tip-pos");
  if (cu && cu !== "left" && cu !== "right") return;
  const chu = el.getAttribute("data-tip");
  if (!chu) return;
  const o = el.getBoundingClientRect();
  const giua = o.left + o.width / 2;
  // Bề ngang chú thích: đúng công thức trong CSS (max-width: min(300px, 78vw)),
  // ước lượng theo số chữ để chú thích ngắn không bị lật oan.
  const rong = Math.min(300, innerWidth * 0.78, Math.max(90, chu.length * 6.4));
  const le = 8;
  if (giua - rong / 2 < le) el.setAttribute("data-tip-pos", "left");
  else if (giua + rong / 2 > innerWidth - le) el.setAttribute("data-tip-pos", "right");
  else el.removeAttribute("data-tip-pos");
}
["pointerover", "focusin"].forEach(loai =>
  document.addEventListener(loai, ev => {
    const el = ev.target?.closest?.("[data-tip]");
    if (el) tipTuLat(el);
  }, true));

// Hộp thoại dùng chung hai trang (cần #modal-root) — bấm ra ngoài để đóng
function modal(html) {
  document.getElementById("modal-root").innerHTML =
    `<div class="modal-back" onclick="if(event.target===this)closeModal()"><div class="modal">${html}</div></div>`;
}
function closeModal() { document.getElementById("modal-root").innerHTML = ""; }
