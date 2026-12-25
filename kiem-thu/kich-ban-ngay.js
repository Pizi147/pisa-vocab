// ============================================================
// KỊCH BẢN NHIỀU NGÀY PHÍA EM — khung dùng lại (vòng 2 rà soát 23/12/2026 · K1)
// ============================================================
// Đồng hồ giả + trang em THẬT + kho giả. Mỗi ngày: thầy đổi gì đó (kb.thay) → em học qua đúng
// cửa của giao diện (moMucOn / startMode / renderDone) → đọc số ở Trang chủ · Ôn tập · Tiến độ ·
// biểu đồ · bảng thầy rồi so với nhau (doiChieu). Phép thử gọi ở cuối kiem-thu-3.js.
//
// Chạy tay, in bảng từng ngày:   node kiem-thu/kich-ban-chay-tay.js [tên kịch bản]
//
// kb = { ngayDau, soNgay, gio, phut,          ngày đầu "YYYY-MM-DD" · số ngày · giờ học
//        giuTrang,                            true = không đóng trang giữa các ngày (web cài trên điện thoại)
//        dung(k),                             dựng lớp / em / bộ ban đầu
//        thay(k, i, ngay),                    việc của thầy đầu ngày thứ i (đếm từ 0)
//        hoc: async (k, i, ngay) => …,        em làm gì hôm đó; trả "vang" = không mở web
//        soThay: false,                       bỏ so với bảng Tồn đọng của thầy (đỡ dựng trang admin)
//        khongDau,                            true = em không đi qua trang chủ: khung không tự đọc số
//        khongCuoi,                           true = em đóng tab ở màn kết quả: không đọc số cuối buổi
//        them(k, i, so) }                     lỗi riêng của kịch bản: trả chuỗi / mảng chuỗi
const congNgay = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const cho = ms => new Promise(r => setTimeout(r, ms));

// Mã chạy TRONG trang em: đi đúng cửa giao diện, chỉ thay cú bấm từng câu bằng submitAnswer.
const MA_TRANG = `
  window.__sai = window.__sai || (() => false);
  hopKhuyenNghi = async o => { (window.__hop = window.__hop || []).push(o.tieuDe + "|" + o.loi.replace(/<[^>]+>/g, "")); return false; };
  confirmBox = async o => { (window.__hop = window.__hop || []).push(o.title + "|" + String(o.message).replace(/<[^>]+>/g, "")); return true; };
  window.__lamNot = async function (dung) {
    const ss = curSession; let n = 0;
    while (ss.status !== "completed" && ss.current_index < ss.question_order.length) {
      if (dung != null && n >= dung) return n;
      const it = ss.question_order[ss.current_index];
      const kq = Array.isArray(it.group)
        ? await submitMatchingGroup(student.id, ss, it, Object.fromEntries(it.group.map(g => [g.word_id, "correct"])))
        : await submitAnswer(student.id, ss, it, window.__sai(it.word_id, ss) || "correct");
      danhDauBucketsCu();
      await ghiNhanTuMoi(kq && kq.soTuMoi);
      if (++n > 400) throw new Error("vòng lặp không dừng");
    }
    await renderDone();
    return n;
  };
  window.__on = async function (k, dung) {          // một lượt của mục k; trả số câu, null = không mở được
    curSession = null; await moMucOn(k, true);
    return curSession && curSession.kind === "daily_review" ? window.__lamNot(dung) : null;
  };
  window.__onHet = async function () {              // làm tới khi nút chính trang chủ hết việc bắt buộc
    for (let v = 0; v < 12; v++) {
      const k = mucBatBuocTiepTheo(await layBuckets(), await reviewBucketStatus(student.id));
      if (!k || await window.__on(k) == null) return v;
    }
    return -1;
  };
  window.__bai = async function (setId, mode, dung) {   // một lượt bài tập trong bộ
    curSetId = setId; curSession = null; await startMode(mode || "meaning_mc");
    return curSession && curSession.kind === "exercise" ? window.__lamNot(dung) : null;
  };
  window.__so = async function () {
    const chu = id => { const e = document.getElementById(id);      // thẻ đang ẩn = em không đọc được
      return !e || e.style.display === "none" || e.classList.contains("hidden") ? "" : e.textContent.replace(/\\s+/g, " ").trim(); };
    const r = {};
    await showHome(); await new Promise(x => setTimeout(x, 20));
    // về trang chủ lần nữa: dấu chuỗi ghi ở nền lúc vẽ lần đầu, em thấy số đúng ở lần vẽ sau
    r.chipDau = chu("chip-chuoi"); await showHome();
    r.chip = chu("chip-chuoi"); r.nut = chu("cta-main"); r.khoi = chu("goal-card"); r.the = chu("sets-list");
    r.theBo = Object.fromEntries([...document.querySelectorAll("#sets-list .set-card")].map(e =>
      [e.querySelector(".sc-title").textContent, { hoc: e.querySelector(".sc-bar b").textContent, mo: e.querySelector(".sc-bar").title, nhan: [...e.querySelectorAll(".sc-tags .badge")].map(b => b.textContent.replace(/\\s+/g, " ").trim()) }]));
    const bk = await layBuckets(), st = await reviewBucketStatus(student.id), act = await getStudentActivity(student.id);
    r.od2 = bk.od2.length; r.od1 = bk.od1.length; r.today = bk.today.length; r.cho = bk.hoanLai.length; r.quaCu = bk.quaCu.length;
    r.dangHoc = bk.soTuDangHoc; r.batBuoc = demConLaiBatBuoc(bk, st).tu; r.xong = xongToanBoReviewFlow(bk, st);
    r.moc = mocTuChuoi(act.ngayDau); r.chuoi = act.streak; r.choGiu = act.choGiuChuoi; r.ngayChuoi = act.ngayChuoi.sort(); r.tuMoi = _tuMoiTuan;
    await showReviewHub(); r.hub = chu("rh-tong"); r.hubSub = chu("rh-sub"); r.hubKhoi = chu("rh-khoi");
    await showMyProgress();
    for (let t = 0; t < 40 && !document.querySelector("#pg-chart .kpi"); t++) await new Promise(x => setTimeout(x, 10));
    const o = [...document.querySelectorAll("#pg-tiles .tile")].map(e => ({ so: e.querySelector(".t-val").textContent, phu: e.querySelector(".t-sub").textContent }));
    r.tdBo = Object.fromEntries([...document.querySelectorAll('#pg-body [data-key^="s:"] > summary')].map(e => [e.querySelector(".s-name").textContent, e.querySelector(".s-stat").textContent]));
    r.oCanOn = o[1]; r.oChuoi = o[2]; r.oNho = o[0]; r.nhip = chu("pg-nhip");
    const kpi = [...document.querySelectorAll("#pg-chart .kpi")].map(e => e.textContent.replace(/\\s+/g, " ").trim());
    r.bdChuoi = (kpi.find(x => /Đạt chuỗi/.test(x)) || "").match(/^(\\d+|—)/)?.[1]; r.bdTu = _actState["pg-chart"].opts.tuDangHoc; r.bdNgayHoc = (kpi.find(x => /Ngày học/.test(x)) || "").match(/^\\d+/)?.[0];
    await showHome();
    return r;
  };`;

// So các màn trong CÙNG một lần đọc. Trả mảng lỗi (rỗng = khớp). Luật: BAT-DAU-TAI-DAY.md §4b, docs/nhat-ky-luat.md.
function doiChieu(r, ngay) {
  const loi = [], so = (chu, re) => { const m = String(chu || "").match(re); return m ? +m[1] : null; };
  const noi = (dk, chu) => { if (!dk) loi.push(chu); };
  const nut = so(r.nut, /— (\d+) từ/), hub = so(r.hub, /— (\d+) từ/);   // lượt phụ ở Ôn tập phải nói rõ là "không bắt buộc"
  noi(r.od2 <= 50 && r.od1 <= 50 && r.today <= 50 && r.od2 + r.od1 + r.today <= 80, `vượt trần 50/80: ${r.od2}+${r.od1}+${r.today}`);
  if (nut != null || (hub != null && !/không bắt buộc/.test(r.hub))) noi(nut === hub, `nút trang chủ ${nut} ≠ nút Ôn tập ${hub}`);
  if (nut != null) noi(nut === r.batBuoc, `nút trang chủ ${nut} ≠ còn bắt buộc ${r.batBuoc}`);
  noi(String(r.oCanOn?.so) === String(r.batBuoc), `ô Cần ôn ${r.oCanOn?.so} ≠ còn bắt buộc ${r.batBuoc}`);
  // đã làm X/Y ở trang chủ = "Hôm nay có Y từ đến hạn — em đã làm X từ" ở Ôn tập
  const dl = String(r.khoi).match(/đã làm (\d+)\/(\d+) từ/), hs = String(r.hubSub).match(/có (\d+) từ đến hạn — em đã làm (\d+)/);
  if (dl && hs) noi(dl[1] === hs[2] && dl[2] === hs[1], `khối Hôm nay ${dl[1]}/${dl[2]} ≠ dòng đầu Ôn tập ${hs[2]}/${hs[1]}`);
  if (dl) noi(+dl[1] <= +dl[2], `đã làm ${dl[1]}/${dl[2]}`);
  const choTD = so(r.oCanOn?.phu, /(\d+) từ chờ tới lượt/);
  noi((choTD || 0) === r.cho, `Tiến độ ghi ${choTD || 0} từ chờ, gói ôn ${r.cho}`);
  // chuỗi: chip · ô Tiến độ · biểu đồ · hàm đếm
  const chip = so(r.chip, /(\d+) ngày/), hienDung = r.chuoi || (r.dangHoc >= r.moc ? r.choGiu : 0) || 0;   // chưa đủ 15/20 từ thì 🧊 không cứu được
  noi(chip === hienDung, `chip chuỗi ${chip} ≠ ${hienDung}`);
  noi(so(r.oChuoi?.so, /(\d+)/) === hienDung, `ô Chuỗi ở Tiến độ ${r.oChuoi?.so} ≠ chip trang chủ ${chip}`);
  noi(r.bdChuoi === String(hienDung), `biểu đồ Đạt chuỗi ${r.bdChuoi} ≠ ${hienDung}`);
  noi(r.bdTu === r.dangHoc, `biểu đồ xét ngưỡng 20 từ bằng ${r.bdTu} từ đang học, chuỗi dùng ${r.dangHoc}`);
  if (r.dangHoc < r.moc) noi(!/🧊|giữ chuỗi/.test(r.chip + r.oChuoi?.so + r.oChuoi?.phu), `mới ${r.dangHoc}/${r.moc} từ mà còn hứa giữ chuỗi: "${r.chip}" · "${r.oChuoi?.so} ${r.oChuoi?.phu}"`);
  // D2 A19: "còn yếu" là một phần của "đang học", và "đang học" + chờ duyệt khớp số luật chuỗi dùng
  const dang = so(r.oNho?.phu, /(\d+) từ đang học/), yeu = so(r.oNho?.phu, /(\d+) từ còn yếu/) || 0;
  noi(yeu <= dang, `còn yếu ${yeu} > đang học ${dang}`); const duyetTD = so(r.oNho?.phu, /(\d+) từ chờ duyệt/) || 0;   // V1: chờ duyệt không nằm trong "đang học", nhưng luật chuỗi vẫn tính
  noi(dang <= r.dangHoc && dang + duyetTD >= r.dangHoc, `Tiến độ ghi ${dang} từ đang học + ${duyetTD} chờ duyệt, chuỗi dùng ${r.dangHoc}`);
  // lời hứa phải đúng với kho: nói "đã giữ" / "vẫn giữ nguyên" thì hôm nay phải nằm trong chuỗi
  const coHomNay = r.ngayChuoi.includes(ngay);
  if (/đã giữ được chuỗi|chuỗi vẫn giữ nguyên/.test(r.khoi)) noi(coHomNay, `khối Hôm nay nói giữ chuỗi mà kho chưa có dấu: "${r.khoi.slice(-90)}"`);
  if (coHomNay) noi(!/Ôn xong là|Làm xong/.test(r.khoi), `đã có dấu mà khối còn đòi: "${r.khoi.slice(-90)}"`);
  // B3: chưa đủ 15/20 từ thì LUÔN nói ra, kể cả ngày không có bài ôn · B4: chuỗi đang 0 thì không hứa "giữ"
  if (!coHomNay && r.dangHoc < r.moc) noi(new RegExp(`Học thêm ${r.moc - r.dangHoc} từ mới thì ngày ôn được cộng vào chuỗi`).test(r.khoi), `mới ${r.dangHoc}/${r.moc} từ, hôm nay không có chuỗi mà khối Hôm nay không nói: "${r.khoi}"`);
  if (!hienDung) noi(!/(là|để) giữ chuỗi/.test(r.khoi.replace(/Em còn dở buổi ôn hôm qua[^.]*\./, "")), `chuỗi đang 0 mà khối Hôm nay nói "giữ chuỗi": "${r.khoi.slice(-90)}"`);
  return loi;
}

const ngayVaoLopKB = (DB, em) => {
  const h = (DB.student_class_history || []).filter(x => x.student_id === em.id && x.new_class_id === em.class_id).map(x => x.changed_at).sort().pop() || em.created_at;
  return h ? new Date(Date.parse(h) + 7 * 3600e3).toISOString().slice(0, 10) : "";
};
// Thẻ bộ "đã học x/y" + nhãn trễ hạn so với đếm thẳng trong kho (không mượn hàm của web).
function doiTheBo(r, DB, ngay) {
  const loi = [], em = DB.students.find(s => s.id === "s1");
  DB.vocab_sets.forEach(b => {
    const giao = DB.vocab_set_assignments.filter(a => a.set_id === b.id && (a.student_id === em.id || (a.class_id && a.class_id === em.class_id)));
    const the = r.theBo[b.title];
    if (!giao.length && !b.is_published) { if (the) loi.push(`thẻ "${b.title}" còn hiện dù em không được giao`); return; }
    if (!the) return loi.push(`thiếu thẻ "${b.title}"`);
    const tu = DB.vocab_words.filter(w => w.set_id === b.id);
    const hoc = tu.filter(w => { const s = DB.srs_states.find(x => x.word_id === w.id && x.student_id === em.id);
      return s && ((s.is_retired && !s.self_retired) || (s.stage >= 1 && !s.auto_qua_han)); }).length;   // D2 B1: chờ duyệt vẫn là đã học
    const dang = tu.filter(w => DB.srs_states.some(x => x.word_id === w.id && x.student_id === em.id && x.stage >= 1 && !x.auto_qua_han && !x.is_retired && !x.self_retired && !x.hoan_tat_bac_5)).length;
    if ((the.mo.match(/(\d+) đang học/) || [0, 0])[1] != dang) loi.push(`thẻ "${b.title}" ghi "${the.mo}", kho ${dang} từ đang học`);
    const cho = tu.filter(w => DB.srs_states.some(x => x.word_id === w.id && x.student_id === em.id && x.self_retired)).length;
    if (the.hoc !== hoc + "/" + tu.length) loi.push(`thẻ "${b.title}" ghi ${the.hoc}, kho ${hoc}/${tu.length}`);
    // D2 A19 · B1: Tiến độ cùng số với thẻ bộ; chờ duyệt ghi riêng ở cả hai. Bộ chưa học từ nào thì Tiến độ không kê.
    const td = r.tdBo[b.title], duyet = t => +(String(t).match(/(\d+) chờ duyệt/) || [0, 0])[1];
    if (hoc ? !String(td).startsWith(`${hoc}/${tu.length} từ đã học`) : td) loi.push(`Tiến độ "${b.title}" ghi "${td}", kho ${hoc}/${tu.length}`);
    if (duyet(the.mo) !== cho || (hoc && duyet(td) !== cho)) loi.push(`"${b.title}" chờ duyệt: thẻ "${the.mo}", Tiến độ "${td}", kho ${cho}`);
    // hạn riêng của em thắng hạn lớp (B5) · hạn lớp trước ngày em vào lớp không tính (B1)
    const rieng = giao.find(a => a.student_id && a.deadline), vao = ngayVaoLopKB(DB, em);
    const han = (rieng ? [rieng] : giao).filter(a => a.deadline && !a.deadline_done && (a.student_id || a.deadline >= vao)).map(a => a.deadline).sort()[0], tre = han ? Math.round((Date.parse(ngay) - Date.parse(han)) / 864e5) : 0;
    const ghi = (the.nhan.join(" | ").match(/Trễ hạn (\d+)/) || [])[1];
    const dau = the.nhan.map(x => x.split(" · ")[0]);
    if (new Set(dau).size < dau.length) loi.push(`thẻ "${b.title}" lặp nhãn: ${the.nhan.join(" | ")}`);
    if (tre > 0 && hoc < tu.length ? +ghi !== tre : ghi) loi.push(`thẻ "${b.title}" nhãn "${the.nhan.join(" | ")}", kho trễ ${tre} ngày, còn ${tu.length - hoc} từ`);
  });
  return loi;
}

// Đồng hồ giả: lớp Date con, new Date() / Date.now() cộng thêm layLech() ms. Phải TỰ CHỨA:
// mo-web-gia.js nhúng lopNgay.toString() vào trang để trình duyệt và kho giả cùng một ngày.
function lopNgay(R, layLech) {
  return class extends R {
    constructor(...a) { if (a.length) super(...a); else super(R.now() + layLech()); }
    static now() { return R.now() + layLech(); } };
}

// m = { DB, loadPage, batKhoMoi() → hàm trả lại cờ cũ } — lấy từ phạm vi kiem-thu.js
function taoKhung(m) {
  const { DB, loadPage } = m;
  // Bảng Tồn đọng của trang thầy, tính bằng đúng hàm của admin.html, trên kho lúc em CHƯA mở web hôm đó.
  const thayNhin = async k => {
    if (!k.A) { k.A = loadPage("admin.html"); k.mo.push(k.A); await cho(300); }
    const t = k.A.win.tinhTonDong(JSON.parse(JSON.stringify(DB.srs_states)), DB.students, DB.vocab_words, DB.vocab_sets, DB.vocab_set_assignments, DB.student_class_history || []);
    return { tonDong: (t.ems.find(e => e.sid === "s1") || { n: 0 }).n };
  };
  return async function chay(kb) {
    const RD = Date; let lech = 0;
    const lop = R => lopNgay(R, () => lech);
    const goc = {}; Object.keys(DB).forEach(x => { if (Array.isArray(DB[x])) goc[x] = DB[x].splice(0); });
    const bat = m.batKhoMoi();
    globalThis.Date = lop(RD); globalThis.__DONG_HO_GIA = win => { win.Date = lop(win.Date); win.console.warn = () => {}; };
    const bang = [], loi = [], mo = [];
    const k = {
      DB, bang, mo, ngay: kb.ngayDau, P: null,
      datGio(d, h = 19, p = 30) { const [y, mo2, dd] = d.split("-").map(Number); lech = RD.UTC(y, mo2 - 1, dd, h - 7, p) - RD.now(); k.ngay = d; },
      bo(id, soTu, o = {}) {
        DB.vocab_sets.push({ id, title: o.ten || "Bộ " + id, group_id: "g1", is_published: !!o.chung, sort_order: DB.vocab_sets.length, description: "" });
        k.themTu(id, soTu);
        if (o.giao !== false && !o.chung) k.giao(id, o);
      },
      giao(id, o = {}) { DB.vocab_set_assignments.push({ id: "a" + id + (o.em || o.lop || "c1"), set_id: id, class_id: o.em ? null : o.lop || "c1", student_id: o.em || null, deadline: o.han || null, deadline_done: false }); },
      themTu(id, soTu) {
        const n0 = Math.max(-1, ...DB.vocab_words.filter(w => w.set_id === id).map(w => +w.id.slice(id.length + 1))) + 1;
        for (let i = n0; i < n0 + soTu; i++) {
          const w = `${id}w${i}`;
          DB.vocab_words.push({ id: w, term: `${"bcdfghjklm"[i % 10]}${"aeiou"[i % 5]}n${w.toLowerCase()}`, phonetic: null, set_id: id, created_at: "2026-01-01T00:00:00Z" });
          DB.word_senses.push({ id: "d" + w, word_id: w, part_of_speech: "noun", definition: "nghĩa " + w, example_sentence: "", sort_order: 0 });
          DB.word_synonyms.push({ id: "y" + w, sense_id: "d" + w, synonym_text: "dn" + w, sort_order: 0 });
        }
      },
      xoaTu(w) { ["vocab_words", "word_senses", "srs_states"].forEach(b => { for (let i = DB[b].length - 1; i >= 0; i--) if (DB[b][i].id === w || DB[b][i].word_id === w) DB[b].splice(i, 1); }); },
      xoaHan() { DB.srs_states.forEach(x => { x.next_review_date = congNgay(k.ngay, 5); }); },     // hôm nay thành ngày rảnh
      coDau: d => DB.study_sessions.some(s => (s.kind === "flow" || s.kind === "visit") && String(s.session_date).slice(0, 10) === d),
      srs: w => DB.srs_states.find(x => x.word_id === w),
      em: () => DB.students.find(s => s.id === "s1"),
      async moTrang() {
        const e = k.em(), P = loadPage("hoc-sinh.html", { id: e.id, display_name: e.display_name, class_id: e.class_id });
        mo.push(P); await cho(120); P.win.eval(MA_TRANG); if (kb.sai) P.win.__sai = kb.sai; return P;
      },
      lam: async (js, P = k.P) => {
        // kho thật có khoá ngoại: từ đã xoá thì không còn dòng srs nào (kho giả để em trả lời nốt là đẻ dòng mồ côi)
        for (let i = DB.srs_states.length - 1; i >= 0; i--) if (!DB.vocab_words.some(w => w.id === DB.srs_states[i].word_id)) DB.srs_states.splice(i, 1);
        const t = await P.win.eval(`(async()=>{ ${js} })().then(x => JSON.stringify(x === undefined ? null : x))`); return JSON.parse(t); },
      quayLaiTab: async (P = k.P) => { P.win.eval(`Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
        document.dispatchEvent(new window.Event("visibilitychange"));`); await cho(60); },
      bao: chu => loi.push(`${k.ngay.slice(5)}: ${chu}`)
    };
    try {
      DB.classes.push({ id: "c1", name: "Lớp A", sort_order: 0, level: "5.5" }, { id: "c2", name: "Lớp B", sort_order: 1, level: "6.0" });
      DB.students.push({ id: "s1", display_name: "Em Thử", username: "thu", class_id: "c1", is_active: true, sort_order: 0 });
      DB.vocab_set_groups.push({ id: "g1", name: "IELTS", sort_order: 0 });
      k.datGio(kb.ngayDau, kb.gio, kb.phut);
      await kb.dung(k);
      for (let i = 0; i < kb.soNgay; i++) {
        const ngay = congNgay(kb.ngayDau, i);
        k.datGio(ngay, kb.gio, kb.phut);
        if (kb.thay) await kb.thay(k, i, ngay);
        if (kb.vang && kb.vang(i)) { bang.push({ ngay, vang: true }); continue; }
        if (!k.P || !kb.giuTrang) k.P = await k.moTrang(); else await k.quayLaiTab();
        const thay = kb.soThay === false ? null : await thayNhin(k);      // thầy xem TRƯỚC khi em mở web
        if (kb.khongDau) {                       // em không đi qua trang chủ hôm đó
          await kb.hoc(k, i, ngay); bang.push({ ngay, vang: true });
          [].concat(await kb.them(k, i, {}) || []).forEach(l => k.bao(l));
          if (!kb.giuTrang) k.P.win.close(); continue;
        }
        const dau = await k.lam("return await __so();");
        if (thay && thay.tonDong !== dau.cho) k.bao(`bảng Tồn đọng của thầy ${thay.tonDong} từ ≠ em có ${dau.cho} từ chờ`);
        doiTheBo(dau, DB, ngay).forEach(l => k.bao("đầu buổi — " + l));
        doiChieu(dau, ngay).forEach(l => k.bao("đầu buổi — " + l));
        await (kb.hoc ? kb.hoc(k, i, ngay, dau) : k.lam("return await __onHet();"));
        // khongCuoi: em đóng tab ngay ở màn kết quả → chỉ có số đọc đầu buổi
        const cuoi = kb.khongCuoi ? dau : await k.lam("return await __so();");
        if (!kb.khongCuoi) doiTheBo(cuoi, DB, k.ngay).forEach(l => k.bao("cuối buổi — " + l));
        // xong phần bắt buộc + đủ 20 từ đang học → kho phải có dấu ngày
        if (!kb.khongCuoi && k.ngay === ngay && cuoi.xong && cuoi.dangHoc >= 20 && !cuoi.ngayChuoi.includes(ngay)) k.bao("xong hết, " + cuoi.dangHoc + " từ đang học mà không có dấu hôm nay");
        if (!kb.khongCuoi) doiChieu(cuoi, k.ngay).forEach(l => k.bao("cuối buổi — " + l));
        // khối Hôm nay hứa "xong là giữ chuỗi" lúc đầu buổi, em xong hết → kho phải có dấu
        if (/giữ chuỗi|bắt đầu chuỗi/.test(dau.khoi) && !/đã giữ được/.test(dau.khoi) && cuoi.xong && !kb.khongCuoi && k.ngay === ngay && !cuoi.ngayChuoi.includes(ngay))
          k.bao(`hứa giữ chuỗi mà em làm xong vẫn không có: "${dau.khoi.slice(-70)}"`);
        // "mai chúng tự vào mục X" — sáng sau từ chờ phải nằm đúng chỗ đã nói
        const truoc = bang[bang.length - 1];
        if (truoc && /tự vào mục Quá hạn/.test(truoc.cuoi?.khoi) && !dau.od1) k.bao("hôm qua hứa từ chờ 'tự vào mục Quá hạn', sáng nay mục đó rỗng (Ôn hôm nay có " + dau.today + ")");
        const dong = { ngay, dau, cuoi, thay };
        bang.push(dong);
        if (kb.them) [].concat(await kb.them(k, i, dong) || []).forEach(l => k.bao(l));
        k.P.errs.splice(0).forEach(e => k.bao("lỗi trang: " + String(e).slice(0, 200)));
        if (!kb.giuTrang) k.P.win.close();
      }
      return { bang, loi };
    } finally {
      mo.forEach(P => { try { P.win.close(); } catch {} });
      Object.entries(goc).forEach(([x, ds]) => { DB[x].length = 0; DB[x].push(...ds); });
      globalThis.Date = RD; globalThis.__DONG_HO_GIA = null; bat();
    }
  };
}
module.exports = { taoKhung, doiChieu, congNgay, lopNgay };
