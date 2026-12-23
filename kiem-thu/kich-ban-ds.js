// Danh sách kịch bản nhiều ngày — xem kich-ban-ngay.js. Ngày 0 = thứ Hai 04/01/2027.
const { congNgay } = require("./kich-ban-ngay");
const bam = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
// sai ~12% ở lượt 1, cố định theo (từ, ngày) — chạy lại ra y hệt
const sai = (w, ss) => (ss.round_no || 1) === 1 && bam(w + ss.session_date) % 100 < 12 ? "wrong" : null;
const D0 = "2027-01-04", n = i => congNgay(D0, i);
const het = k => k.lam("return await __onHet();");
const baBo = k => { k.bo("A", 15, { han: n(6) }); k.bo("B", 15, { han: n(13) }); k.bo("C", 15, { han: n(20) }); };
// học bộ tuần này vào thứ Hai, mỗi ngày ôn hết
const deu = async (k, i) => { await het(k); const b = { 0: "A", 7: "B", 14: "C" }[i]; if (b) await k.lam(`return await __bai("${b}");`); };
const vangNgay = ds => i => ds.includes(i);
module.exports = {
  deu: { ta: "em mới, học đều 21 ngày", dung: baBo, sai, hoc: deu },
  nghi1: { ta: "nghỉ 1 ngày (ngày 9)", dung: baBo, sai, hoc: deu, vang: vangNgay([9]) },
  nghi2: { ta: "nghỉ 2 ngày (9-10)", dung: baBo, sai, hoc: deu, vang: vangNgay([9, 10]) },
  nghi3: { ta: "nghỉ 3 ngày (9-11)", dung: baBo, sai, hoc: deu, vang: vangNgay([9, 10, 11]) },
  nghi5: { ta: "nghỉ 5 ngày (9-13), rồi 1 ngày (18)", dung: baBo, sai, hoc: deu, vang: vangNgay([9, 10, 11, 12, 13, 18]) },
  itTu: { ta: "em mới, bộ chỉ 10 từ (dưới ngưỡng 15)", soNgay: 10, dung: k => k.bo("A", 10), sai, hoc: deu },
  giuTrang: { ta: "web cài điện thoại, không đóng trang 21 ngày", giuTrang: true, dung: baBo, sai, hoc: deu, vang: vangNgay([9]) },
  noNhieu: { ta: "3 bộ 50 từ đã quá hạn, em chưa đụng — trần 50/80", soNgay: 14,
    dung: k => { k.bo("A", 50, { han: n(-3) }); k.bo("B", 50, { han: n(-10) }); k.bo("C", 50, { han: n(2) }); }, sai, hoc: het },
  // ---- qua 0h ----
  quaDem: { ta: "ôn 23:50, nửa buổi thì sang ngày mới (không tải lại)", gio: 23, phut: 50, soNgay: 12, dung: baBo, sai, hoc: async (k, i, ngay) => {
    const b = { 0: "A", 7: "B" }[i];
    if (b) await k.lam(`return await __bai("${b}");`);
    const m = await k.lam("return mucBatBuocTiepTheo(await layBuckets(), await reviewBucketStatus(student.id));");
    if (!m) return;
    await k.lam(`return await __on("${m}", 1);`);
    k.datGio(n(i + 1), 0, 10);
    await k.lam("return await __lamNot();");
  }, them: (k, i, d) => i && !d.cuoi.ngayChuoi.includes(d.ngay) ? "ôn vắt qua 0h mà không có dấu cho " + d.ngay : null },
  quaDemTai: { ta: "ôn 23:50, 0:10 điện thoại tự tải lại trang", gio: 23, phut: 50, soNgay: 12, dung: baBo, sai, hoc: async (k, i) => {
    const b = { 0: "A", 7: "B" }[i];
    if (b) await k.lam(`return await __bai("${b}");`);
    const m = await k.lam("return mucBatBuocTiepTheo(await layBuckets(), await reviewBucketStatus(student.id));");
    if (!m) return;
    await k.lam(`return await __on("${m}", 1);`);
    k.datGio(n(i + 1), 0, 10);
    k.P.win.close(); k.P = await k.moTrang();
    const r = await k.lam("return await __so();");
    if (!/còn dở buổi ôn hôm qua/.test(r.khoi)) k.bao("0:10 tải lại mà không nhắc buổi dở: " + r.khoi.slice(-120));
    await k.lam(`return await __on("${m}");`);
  }, them: (k, i, d) => i && !d.cuoi.ngayChuoi.includes(d.ngay) ? "ôn vắt qua 0h (tải lại) mà không có dấu cho " + d.ngay : null },
  // ---- hai máy ----
  haiMay: { ta: "điện thoại làm lượt 1, máy tính (mở từ trước) làm nốt", soNgay: 14, dung: baBo, sai, hoc: async (k, i) => {
    const dt = await k.moTrang(); await k.lam("await showHome();", dt);
    const m = await k.lam("return mucBatBuocTiepTheo(await layBuckets(), await reviewBucketStatus(student.id));", dt);
    if (m) await k.lam(`return await __on("${m}", ${i % 2 ? 2 : "null"});`, dt);       // ngày lẻ: điện thoại chỉ làm 2 câu rồi bỏ
    await k.quayLaiTab();
    const r = await k.lam("return await __so();");
    require("./kich-ban-ngay").doiChieu(r, k.ngay).forEach(l => k.bao("máy tính quay lại tab — " + l));
    await het(k);
    const b = { 0: "A", 7: "B" }[i]; if (b) await k.lam(`return await __bai("${b}");`);
    const r2 = (dt.win.eval("0"), await k.quayLaiTab(dt), await k.lam("return await __so();", dt));
    require("./kich-ban-ngay").doiChieu(r2, k.ngay).forEach(l => k.bao("điện thoại quay lại tab — " + l));
    dt.win.close();
  } },
  // ---- thầy đổi từ giữa tuần ----
  thayDoiTu: { ta: "thầy thêm 6 từ (T4), xoá 3 từ (T5), sửa từ (T6), thêm vào bộ đã hết hạn (T4 tuần sau)", soNgay: 16, giuTrang: true, dung: baBo, sai, hoc: deu,
    thay: (k, i) => {
      if (i === 2) k.themTu("A", 6);
      if (i === 3) ["Aw0", "Aw1", "Aw2"].forEach(k.xoaTu);
      if (i === 4) { k.DB.vocab_words.find(w => w.id === "Aw5").term = "doimoi"; k.DB.word_senses.find(d => d.word_id === "Aw5").definition = "nghĩa mới"; }
      if (i === 9) k.themTu("A", 4);
    } },
  // ---- đổi lớp ----
  doiLop: { ta: "ngày 8 em chuyển sang lớp B (bộ khác)", soNgay: 14, dung: k => { baBo(k); k.bo("Z", 12, { lop: "c2", han: n(12) }); }, sai,
    hoc: async (k, i) => { await het(k); const b = { 0: "A", 7: "B", 8: "Z" }[i]; if (b) await k.lam(`return await __bai("${b}");`); },
    thay: (k, i) => { if (i === 8) k.em().class_id = "c2"; } },
  // ---- em mới vào giữa năm: lớp có 8 bộ cũ đã hết hạn ----
  giuaNam: { ta: "em mới vào lớp đã có 8 bộ 25 từ hết hạn + 1 bộ tuần này", soNgay: 21,
    dung: k => { for (let b = 1; b <= 8; b++) k.bo("O" + b, 25, { han: n(-7 * b - 1) }); k.bo("A", 15, { han: n(6) }); }, sai, hoc: het },
  // ---- từ mới 45/60, web không đóng qua Chủ nhật → thứ Hai ----
  tuMoi: { ta: "học 50 từ mới trong tuần, để nguyên màn bộ từ qua thứ Hai", soNgay: 9, giuTrang: true,
    dung: k => { k.bo("A", 30); k.bo("B", 30); k.bo("C", 30); }, sai,
    hoc: async (k, i) => { await het(k); if (i === 1) await k.lam('return await __bai("A");'); if (i === 3) await k.lam('return await __bai("B");');
      if (i === 6) { await k.lam('window.__hop = []; await openSet("C");'); k.datGio(n(7), 7, 0); await k.quayLaiTab();
        const h = await k.lam('await __bai("C", null, 1); return window.__hop;');
        if (h.some(x => /Tuần này/.test(x))) k.bao("sáng thứ Hai chưa học từ mới nào mà bị nhắc: " + h.find(x => /Tuần này/.test(x))); } },
    them: (k, i, d) => { const that = k.DB.question_attempts.filter(a => a.tu_moi === true && a.answered_at >= new Date(Date.parse(congNgay(k.ngay, -((new Date(k.ngay + "T00:00Z").getUTCDay() + 6) % 7)) + "T00:00:00+07:00")).toISOString()).length;
      return d.cuoi.tuMoi === that ? null : `từ mới trong tuần: trang ${d.cuoi.tuMoi}, kho ${that}`; } },
  // ---- không về trang chủ ----
  dongTab: { ta: "em làm xong là đóng tab ngay ở màn kết quả (không về trang chủ)", soNgay: 9, dung: k => { k.bo("A", 20); k.bo("B", 20); }, sai, khongCuoi: true,
    hoc: async (k, i) => { await het(k); if (i === 0) await k.lam('return await __bai("A");'); },
    them: (k, i, d) => k.DB.study_sessions.some(s => ["flow", "visit"].includes(s.kind) && s.session_date === d.ngay) ? null : "học xong đóng tab — kho không có dấu ngày " + d.ngay },
  moThangBo: { ta: "ngày rảnh em mở lại đúng màn bộ từ (F5 / mở lại web), học, đóng — không qua trang chủ", soNgay: 3, dung: k => { k.bo("A", 20); k.bo("B", 20); }, sai, khongCuoi: true, khongDau: i => i > 0,
    hoc: async (k, i) => { if (i === 0) return k.lam('return await __bai("A");');
      await k.lam(`return await __bai("${i === 1 ? "B" : "A"}");`); },
    them: (k, i, d) => null },
};
