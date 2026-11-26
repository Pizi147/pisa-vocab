// ============================================================
// ĐOÁN TỪ TRÊN TRÁN (26/11/2026) — trò chơi cả lớp, CHỈ ĐỌC kho
// ============================================================
// Spec: docs/superpowers/specs/2026-11-26-doan-tu-tren-tran-design.md (PG duyệt).
// ⚠️ File này KHÔNG được có lệnh ghi Supabase nào — trò chơi không đụng lịch ôn,
// không ghi lượt trả lời (trả lời vội khi chơi không phản ánh mức nhớ). Phép thử canh.

// ---------- NHẬN ĐỘNG TÁC GẬP / NGỬA ----------
// Vì sao dùng "z" thay cho đọc thẳng beta hay gamma: khi máy nằm ngang trên trán, gamma
// đi qua ±90° và NHẢY dấu, beta lật 0↔180 (máy nào cũng vậy, iPhone rõ nhất), lại còn
// đổi theo landscape-primary/secondary. Tích cos(beta)·cos(gamma) là thành phần "hướng
// lên trời" của mặt màn hình: +1 ngửa hẳn, −1 úp hẳn, 0 khi máy đứng thẳng — liền mạch
// qua mọi chỗ nhảy ấy và không cần biết máy xoay ngang về phía nào.
function trucZ(beta, gamma) {
  const r = Math.PI / 180;
  return Math.cos(beta * r) * Math.cos(gamma * r);
}
// Ngưỡng: nghiêng quá ~40° và GIỮ 250ms mới tính (lắc đầu cười không thành "đúng");
// phải về dưới ~20° ("thẳng") mới nhận động tác kế; nhận xong khoá 1 giây.
// shortcut: số chọn theo cảm giác, chưa đo trên máy thật — PG thử thấy nhạy/lì thì chỉnh ở đây.
const NGUONG_NGHIENG = { vao: Math.sin(40 * Math.PI / 180), ve: Math.sin(20 * Math.PI / 180), giuMs: 250, khoaMs: 1000 };

function taoBoNhanDien(c = NGUONG_NGHIENG) {
  let daThang = false, huong = null, tuLuc = 0, khoaDen = 0;
  return (beta, gamma, t) => {
    if (beta == null || gamma == null) return null;
    const z = trucZ(beta, gamma);
    if (Math.abs(z) < c.ve) { daThang = true; huong = null; return null; }
    // Bắt đầu lượt mà máy đang úp/ngửa sẵn: chưa "thẳng" lần nào thì chưa nhận.
    if (!daThang || t < khoaDen) return null;
    const h = z <= -c.vao ? "dung" : z >= c.vao ? "bo" : null;
    if (h !== huong) { huong = h; tuLuc = t; return null; }
    if (!h || t - tuLuc < c.giuMs) return null;
    daThang = false; huong = null; khoaDen = t + c.khoaMs;
    return h;
  };
}

// ---------- DỰNG MỘT LƯỢT ----------
// Mỗi từ một lần (trùng chữ trong bộ thì gộp), xáo ngẫu nhiên. "Trộn" chọn Anh/Việt
// cho TỪNG từ; từ chưa có nghĩa thì đành hiện tiếng Anh thay vì một ô trống.
function taoLuotDoan(tu, cheDo) {
  const daCo = new Set(), the = [];
  for (const w of tu) {
    const khoa = String(w.term || "").trim().toLowerCase();
    if (!khoa || daCo.has(khoa)) continue;
    daCo.add(khoa);
    const nghia = (w.word_senses || []).slice().sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      .map(s => String(s.definition || "").trim()).find(Boolean) || "";
    const viet = nghia && (cheDo === "vi" || (cheDo === "tron" && Math.random() < .5));
    the.push({ term: w.term.trim(), nghia, hien: viet ? nghia : w.term.trim() });
  }
  return shuffle(the);
}

// ---------- TRẠNG THÁI TRANG ----------
const $ = id => document.getElementById(id);
const CHE_DO_THAY = isAdmin() && (new URLSearchParams(location.search).has("thay") || !getStudentSession());
let dsBo = [], tuCuaBo = null;          // tuCuaBo = { setId, p: Promise<rows> }
let luot = null;                        // { the, i, dung, bo, het, cheDo, giay, tenBo }
let camBien = "cho";                    // cho | co | khong | tu-choi
let nhanDien = null, choChuyen = null, henGio = null, khoaSang = null;

function baoLoi(e) {
  $("dt-loi").textContent = e ? String(e.message || e) : "";
  $("dt-loi").classList.toggle("hidden", !e);
}
const chonRadio = ten => document.querySelector(`input[name="${ten}"]:checked`).value;

async function docBo() {
  if (CHE_DO_THAY) {
    const rows = await docHetTrang(() => sb.from("vocab_sets")
      .select("id,title,sort_order,group_id,vocab_set_groups(name,sort_order)").order("id"),
      "Không tải được danh sách bộ từ");
    return rows.sort(compareSets);
  }
  return getVisibleSets(getStudentSession());
}
function docTuCuaBo(setId) {
  if (tuCuaBo?.setId !== setId) {
    const p = docTheoLo([setId], lo => sb.from("vocab_words")
      .select("id,term,word_senses(definition,sort_order)").in("set_id", lo).order("id"),
      "Không tải được danh sách từ", "id");
    tuCuaBo = { setId, p };
    p.catch(() => { if (tuCuaBo?.p === p) tuCuaBo = null; });
  }
  return tuCuaBo.p;
}
async function chonBo() {
  const id = $("dt-bo").value, nut = $("dt-bat-dau");
  nut.disabled = true; $("dt-dem").textContent = "Đang đọc từ…";
  try {
    const rows = await docTuCuaBo(id);
    if ($("dt-bo").value !== id) return;   // em đã chọn bộ khác trong lúc chờ
    const n = taoLuotDoan(rows, "en").length;
    $("dt-dem").textContent = n ? `${n} từ trong bộ này` : "Bộ này chưa có từ nào.";
    nut.disabled = !n; baoLoi(null);
  } catch (e) { $("dt-dem").textContent = ""; baoLoi(e); }
}

// ---------- BẮT ĐẦU: mọi thứ cần "cú bấm" phải gọi NGAY, trước mọi await ----------
// iPhone chỉ cho xin quyền cảm biến bên trong chính cú bấm; một await đứng trước là
// mất "cú bấm" và requestPermission bị từ chối im lặng. Toàn màn hình cũng vậy.
function batDau() {
  const DOE = window.DeviceOrientationEvent;
  const xin = DOE && typeof DOE.requestPermission === "function"
    ? DOE.requestPermission().catch(() => "denied") : Promise.resolve(DOE ? "granted" : "none");
  const goc = document.documentElement;
  if (goc.requestFullscreen && !document.fullscreenElement)
    goc.requestFullscreen().then(() => screen.orientation?.lock?.("landscape")).catch(() => {});
  navigator.wakeLock?.request("screen").then(k => { khoaSang = k; }).catch(() => {});
  const cheDo = chonRadio("dt-hien"), giay = +chonRadio("dt-giay"), sel = $("dt-bo");
  const tenBo = sel.options[sel.selectedIndex]?.text || "";
  Promise.all([xin, docTuCuaBo(sel.value)]).then(([q, rows]) => {
    camBien = q === "granted" ? "cho" : q === "none" ? "khong" : "tu-choi";
    luot = { the: taoLuotDoan(rows, cheDo), i: 0, dung: [], bo: [], het: 0, cheDo, giay, tenBo };
    if (!luot.the.length) { baoLoi("Bộ này chưa có từ nào."); return; }
    baoLoi(null); demNguoc();
  }).catch(baoLoi);
}

function hienChu(text, loai = "") {
  const el = $("dt-chu");
  el.className = "dt-chu" + (loai ? " " + loai : "");
  el.textContent = text;
  vuaKhung();
}
// Chữ to nhất còn vừa ô (một dòng, hoặc hai dòng cho nghĩa dài). Tìm nhị phân 9 bước.
function vuaKhung() {
  const el = $("dt-chu"), o = $("dt-o-chu");
  if (!o.clientWidth || !o.clientHeight) return;   // jsdom / ô đang ẩn: không đo được
  let lo = 18, hi = Math.min(o.clientHeight * .75, o.clientWidth * .3, 200);
  for (let k = 0; k < 9; k++) {
    const m = (lo + hi) / 2;
    el.style.fontSize = m + "px";
    if (el.scrollWidth <= el.clientWidth && el.scrollHeight <= o.clientHeight) lo = m; else hi = m;
  }
  el.style.fontSize = lo + "px";
}

function demNguoc() {
  ["dt-chon", "dt-ket"].forEach(id => $(id).classList.add("hidden"));
  $("dt-choi").classList.remove("hidden");
  document.body.classList.add("dt-dang-choi");
  $("dt-choi").removeAttribute("data-kq");
  $("dt-gio").textContent = luot.giay;
  $("dt-goi-y").textContent = camBien === "tu-choi" ? "Chưa cho phép cảm biến — bấm nút Đúng / Bỏ qua."
    : camBien === "khong" ? "Máy không có cảm biến nghiêng — bấm nút Đúng / Bỏ qua." : "";
  let n = 3;
  const buoc = () => {
    if (!luot) return;
    if (n) { hienChu(String(n--), "dt-dem-nguoc"); henGio = setTimeout(buoc, 1000); return; }
    luot.het = Date.now() + luot.giay * 1000;
    nhanDien = taoBoNhanDien();
    if (camBien === "cho") henGio = setTimeout(() => {
      if (camBien === "cho") { camBien = "khong"; $("dt-goi-y").textContent = "Máy không gửi tín hiệu nghiêng — bấm nút Đúng / Bỏ qua."; }
    }, 1500);
    hienThe();
    dongHo();
  };
  buoc();
}
function hienThe() {
  $("dt-choi").removeAttribute("data-kq");
  if (luot.i >= luot.the.length) return ketThuc();   // hết từ: kết thúc sớm
  hienChu(luot.the[luot.i].hien);
}
function dongHo() {
  if (!luot || !luot.het) return;
  const con = Math.max(0, Math.ceil((luot.het - Date.now()) / 1000));
  $("dt-gio").textContent = con;
  if (con <= 0 && !choChuyen) return ketThuc();
  setTimeout(dongHo, 250);
}

// Một chỗ ghi nhận cho cả cảm biến lẫn nút bấm. Đang hiện "Đúng/Bỏ qua" thì bỏ qua
// mọi tín hiệu khác — không thể nhận hai lần cho một từ.
function ghiNhan(kq) {
  if (!luot || !luot.het || choChuyen || luot.i >= luot.the.length) return;
  const the = luot.the[luot.i++];
  (kq === "dung" ? luot.dung : luot.bo).push(the);
  $("dt-choi").dataset.kq = kq;
  hienChu(kq === "dung" ? "Đúng" : "Bỏ qua", "dt-phan-hoi");
  choChuyen = setTimeout(() => {
    choChuyen = null;
    if (!luot) return;
    if (Date.now() >= luot.het) return ketThuc();
    hienThe();
  }, 700);
}

function dungChoi() {
  clearTimeout(henGio); clearTimeout(choChuyen); choChuyen = null;
  nhanDien = null;
  khoaSang?.release?.().catch(() => {}); khoaSang = null;
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  $("dt-choi").classList.add("hidden");
  document.body.classList.remove("dt-dang-choi");
}
function ketThuc() {
  if (!luot) return;
  const l = luot; luot = null;
  dungChoi();
  const dong = t => `<li><b>${esc(t.hien)}</b>${t.hien !== t.term ? `<span>${esc(t.term)}</span>`
    : t.nghia ? `<span>${esc(t.nghia)}</span>` : ""}</li>`;
  $("dt-ket-so").textContent = `Đúng ${l.dung.length} từ`;
  $("dt-ket-phu").textContent = `Bỏ qua ${l.bo.length} · ${l.giay} giây · ${l.tenBo}`;
  $("dt-ds-dung").innerHTML = l.dung.map(dong).join("") || `<li class="muted">Chưa đoán đúng từ nào.</li>`;
  $("dt-ds-bo").innerHTML = l.bo.map(dong).join("") || `<li class="muted">Không bỏ qua từ nào.</li>`;
  $("dt-ket").classList.remove("hidden");
}

// ---------- GẮN SỰ KIỆN ----------
addEventListener("deviceorientation", e => {
  if (e.beta == null || e.gamma == null) return;   // máy tính: có sự kiện nhưng không số
  if (camBien === "cho" || camBien === "khong") { camBien = "co"; $("dt-goi-y").textContent = ""; }
  const kq = nhanDien && nhanDien(e.beta, e.gamma, Date.now());
  if (kq) ghiNhan(kq);
});
addEventListener("resize", () => { if (luot) vuaKhung(); });
$("dt-bo").addEventListener("change", chonBo);
$("dt-bat-dau").addEventListener("click", batDau);
$("dt-choi-lai").addEventListener("click", batDau);
$("dt-nut-dung").addEventListener("click", () => ghiNhan("dung"));
$("dt-nut-bo").addEventListener("click", () => ghiNhan("bo"));
$("dt-dung-lai").addEventListener("click", ketThuc);
$("dt-doi").addEventListener("click", () => { $("dt-ket").classList.add("hidden"); $("dt-chon").classList.remove("hidden"); });

(async () => {
  if (!CHE_DO_THAY && !getStudentSession()) { requireStudent(); return; }
  if (CHE_DO_THAY) { $("dt-ve").href = "admin.html"; $("dt-ve").lastChild.textContent = "Về trang quản trị"; }
  try {
    dsBo = await docBo();
    const sel = $("dt-bo");
    sel.innerHTML = dsBo.length ? dsBo.map(b => `<option value="${esc(b.id)}">${esc(b.title || "Bộ chưa đặt tên")}</option>`).join("")
      : `<option value="">Chưa có bộ nào</option>`;
    sel.disabled = !dsBo.length;
    if (dsBo.length) chonBo(); else $("dt-dem").textContent = "Thầy/cô chưa giao bộ từ nào.";
  } catch (e) { baoLoi(e); $("dt-bo").innerHTML = `<option value="">Chưa tải được</option>`; }
})();
