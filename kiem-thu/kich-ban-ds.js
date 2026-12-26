// Danh sách kịch bản nhiều ngày — xem kich-ban-ngay.js. Ngày 0 = thứ Hai 04/01/2027.
const { congNgay } = require("./kich-ban-ngay");
const bam = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
// sai ~12% ở lượt 1, cố định theo (từ, ngày) — chạy lại ra y hệt
const sai = (w, ss) => (ss.round_no || 1) === 1 && bam(w + ss.session_date) % 100 < 12 ? "wrong" : null;
const D0 = "2027-01-04", n = i => congNgay(D0, i);
const cho = ms => new Promise(r => setTimeout(r, ms));
const het = k => k.lam("return await __onHet();");
const baBo = k => { k.bo("A", 15, { han: n(6) }); k.bo("B", 15, { han: n(13) }); k.bo("C", 15, { han: n(20) }); };
// học bộ tuần này vào thứ Hai, mỗi ngày ôn hết
const deu = async (k, i) => { await het(k); const b = { 0: "A", 7: "B", 14: "C" }[i]; if (b) await k.lam(`return await __bai("${b}");`); };
const vangNgay = ds => i => ds.includes(i);
// Em bất kỳ: mỗi ngày bốc thăm việc của thầy và của em theo hạt giống → chạy lại ra y hệt (trừ thứ tự câu do trang xáo).
const ngauNhien = hat => {
  let h = hat * 7919 + 1; const r = (m = 100) => { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8) % m; };
  return { ta: "em bất kỳ, hạt giống " + hat, giuTrang: hat % 2 === 0,
    dung: k => { baBo(k); k.bo("D", 40, { han: n(-2) }); k.bo("E", 25, { chung: true }); },
    sai: (w, ss) => { const x = bam(w + ss.session_date + ss.id + hat) % 100; return x < 15 ? "wrong" : x < 22 ? "skipped" : null; },
    vang: () => r() < 22,
    thay: (k, i) => {
      const x = r(), a = k.DB.vocab_set_assignments, tu = k.DB.vocab_words;
      if (x < 8) k.themTu("ABCD"[r(4)], 1 + r(5));
      else if (x < 16) k.xoaTu(tu[r(tu.length)].id);
      else if (x < 22) a[r(a.length)].deadline_done = true;
      else if (x < 28) a[r(a.length)].deadline = n(i + r(6) - 3);
      else if (x < 34) { const s = k.DB.srs_states[r(Math.max(1, k.DB.srs_states.length))]; if (s) { s.is_retired = true; s.self_retired = false; } }
    },
    hoc: async (k, i) => {
      for (let v = 0; v < 1 + r(4); v++) {
        const x = r();
        if (x < 45) await het(k);
        else if (x < 60) await k.lam(`return await __on("${["od2", "od1", "today"][r(3)]}", ${1 + r(6)});`);
        else if (x < 80) await k.lam(`return await __bai("${"ABCDE"[r(5)]}", "${["meaning_mc", "meaning_type", "matching"][r(3)]}", ${r(3) ? "null" : 1 + r(8)});`);
        else if (x < 90) { const s = k.DB.srs_states[r(Math.max(1, k.DB.srs_states.length))];
          if (s) await k.lam(`await showMyProgress(); await uuTienTu("${s.word_id}", "x");`); }
        else { const s = k.DB.srs_states[r(Math.max(1, k.DB.srs_states.length))];
          if (s && !s.is_retired) await k.lam(`await guiXinNghi("${s.word_id}", "x", async () => {});`); }
      }
    } };
};
module.exports = {
  deu: { ta: "em mới, học đều 21 ngày", dung: baBo, sai, hoc: deu },
  nghi1: { ta: "nghỉ 1 ngày (ngày 9)", dung: baBo, sai, hoc: deu, vang: vangNgay([9]) },
  nghi2: { ta: "nghỉ 2 ngày (9-10)", dung: baBo, sai, hoc: deu, vang: vangNgay([9, 10]),
    them: (k, i, d) => i === 11 && !/Ôn xong là bắt đầu chuỗi mới 🔥 Em nghỉ 2 ngày nên chuỗi tính lại từ đầu\./.test(d.dau.khoi) ? "sáng quay lại không nói vì sao chuỗi về 0: " + d.dau.khoi
      : i !== 11 && /Em nghỉ/.test(d.dau.khoi + d.cuoi.khoi) ? "nói 'Em nghỉ' sai ngày: " + d.dau.khoi : null },
  doBuoi: { ta: "chuỗi đứt vì ôn dở, KHÔNG phải nghỉ → không trách 'Em nghỉ'", soNgay: 5, dung: baBo, hoc: async (k, i) => { if (!i) return deu(k, i); await k.lam('return await __on("today", 1);'); },
    them: (k, i, d) => /Em nghỉ/.test(d.dau.khoi) ? "ngày nào em cũng làm bài mà web nói: " + d.dau.khoi : null },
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
  quaDemTai: { ta: "ôn 23:50, 0:10 điện thoại tự tải lại trang", gio: 23, phut: 50, soNgay: 12, dung: baBo, hoc: async (k, i) => {
    const b = { 0: "A", 7: "B" }[i];
    if (b) await k.lam(`return await __bai("${b}");`);
    const m = await k.lam("return mucBatBuocTiepTheo(await layBuckets(), await reviewBucketStatus(student.id));");
    if (!m) return;
    await k.lam(`return await __on("${m}", 1);`);
    if (await k.lam('return curSession.status') === "completed") return;      // mục chỉ có 1 câu: không còn gì dở
    k.datGio(n(i + 1), 0, 10);
    k.P.win.close(); k.P = await k.moTrang();
    const r = await k.lam("return await __so();");
    if (!/còn dở buổi ôn hôm qua/.test(r.khoi)) k.bao("0:10 tải lại mà không nhắc buổi dở: " + r.khoi.slice(-120));
    await k.lam(`return await __on("${m}");`);
  }, them: (k, i, d) => i && !d.cuoi.ngayChuoi.includes(d.ngay) ? "ôn vắt qua 0h (tải lại) mà không có dấu cho " + d.ngay : null },
  // B2 (23/12): lượt 1 xong 23:50 còn từ sai → qua 0h, trước 3 giờ sáng mở web / bấm Làm lại là ghi dấu cho hôm qua
  lamLaiQuaDem: { ta: "lượt 1 xong trước 0h còn từ sai, bấm Làm lại lúc 0:05", gio: 23, phut: 50, soNgay: 3, dung: k => k.bo("A", 30), sai: (w, ss) => (ss.round_no || 1) === 1 && bam(w) % 5 === 0 ? "wrong" : null,
    hoc: async (k, i) => { if (!i) return k.lam('return await __bai("A");'); if (i > 1) return het(k);
      await k.lam('return await __on("today");');
      if (k.coDau(n(1))) k.bao("dựng sai cảnh: 23:50 còn từ sai mà đã có dấu");
      k.datGio(n(2), 0, 5); await k.lam('await moMucOn("today", true);');
      if (!k.coDau(n(1))) k.bao("0:05 bấm Làm lại: mất chuỗi hôm qua"); } },
  moLaiQuaDem: { ta: "lượt 1 xong 23:50 còn từ sai, tắt web, mở lại lúc 0:30: Trang chủ ghi ngay chuỗi có hôm qua", gio: 23, phut: 50, soNgay: 2, dung: k => k.bo("A", 30), sai: (w, ss) => (ss.round_no || 1) === 1 && bam(w) % 5 === 0 ? "wrong" : null,
    hoc: async (k, i) => { if (!i) return k.lam('return await __bai("A");');
      await k.lam('return await __on("today");'); k.datGio(n(2), 0, 30); k.P.win.close(); k.P = await k.moTrang();
      await k.lam("await showHome();"); const chip = await k.lam('return document.getElementById("chip-chuoi").textContent;');
      if (!/2 ngày/.test(chip) || /giữ chuỗi/.test(chip)) k.bao("0:30 mở lại, chip: " + chip); } },
  thieuMucQuaDem: { ta: "0:05 mà hôm qua còn nguyên một mục chưa đụng / đã quá 3 giờ sáng: KHÔNG ghi bù", gio: 23, phut: 50, soNgay: 3, dung: k => { k.bo("A", 20); k.bo("B", 20); }, sai: (w, ss) => (ss.round_no || 1) === 1 && bam(w) % 5 === 0 ? "wrong" : null,
    hoc: async (k, i) => {
      if (!i) { await k.lam('return await __bai("A");'); return k.lam('return await __bai("B");'); }
      if (i === 1) { k.DB.srs_states.forEach(s => { if (/^B/.test(s.word_id)) s.next_review_date = n(0); }); k.P.win.close(); k.P = await k.moTrang();
        await k.lam('return await __on("today");'); k.datGio(n(2), 0, 5); await k.lam("await showHome();"); await cho(40);
        if (k.coDau(n(1))) k.bao("mục Quá hạn hôm qua chưa làm mà vẫn ghi chuỗi"); return; }
      k.P.win.close(); k.P = await k.moTrang(); await k.lam('return await __on("od1");'); await k.lam('return await __on("today");'); const co = k.coDau(n(2));
      k.datGio(n(3), 3, 5); k.P.win.close(); k.P = await k.moTrang(); await k.lam("await showHome();"); await cho(40);
      if (!co && k.coDau(n(2))) k.bao("3:05 sáng vẫn ghi bù cho hôm qua"); } },
  lopMuoiLam: { ta: "bộ 15 từ mỗi tuần, em học bộ mới vào thứ Ba", soNgay: 15, dung: baBo, sai, hoc: async (k, i) => { await het(k); const b = { 0: "A", 8: "B", 15: "C" }[i]; if (b) await k.lam(`return await __bai("${b}");`); } },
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
  doiLopNgay: { ta: "học 20 từ, hôm sau chuyển sang lớp có bộ 5 từ", soNgay: 2, dung: k => { k.bo("A", 20); k.bo("Z", 5, { lop: "c2" }); },
    hoc: async (k, i) => i ? het(k) : k.lam('return await __bai("A");'), thay: (k, i) => { if (i === 1) k.em().class_id = "c2"; } },
  // ---- em mới vào giữa năm: lớp có 8 bộ cũ đã hết hạn ----
  giuaNam: { ta: "em mới vào lớp đã có 8 bộ 25 từ hết hạn + 1 bộ tuần này", soNgay: 21,
    dung: k => { for (let b = 1; b <= 8; b++) k.bo("O" + b, 25, { han: n(-7 * b - 1) }); k.bo("A", 15, { han: n(6) }); }, sai, hoc: het },
  // A1: từ lớp cũ còn đang ôn phải thấy được ở Tiến độ; từ thầy đã cho nghỉ thì không
  lopCu: { ta: "học 20 từ, thầy cho nghỉ 1 từ, hôm sau chuyển sang lớp khác", soNgay: 2, dung: k => { k.bo("A", 20); k.bo("Z", 5, { lop: "c2" }); },
    hoc: async (k, i) => i ? null : k.lam('return await __bai("A");'),
    thay: (k, i) => { if (i === 1) { k.em().class_id = "c2"; k.srs("Aw7").is_retired = true; } },
    them: async (k, i, d) => { if (!i) return null; const loi = [];
      const t = await k.lam(`await showMyProgress(); const f = [...document.querySelectorAll("#pg-body > details")].map(e => e.textContent.replace(/\\s+/g, " "));
        document.querySelector('#pg-body [data-mo-tu="A"]')?.click(); await new Promise(r => setTimeout(r, 30));
        return { f, o: document.querySelector("#pg-tiles .t-sub").textContent, view: curView };`);
      const cu = t.f.find(x => /Bộ của lớp cũ/.test(x)) || "";
      if (!/Bộ A/.test(cu) || !/0\/19|\d+\/19/.test(cu) || /naw7\b/.test(cu)) loi.push("Tiến độ: " + (cu.slice(0, 160) || "không có mục 'Bộ của lớp cũ' — " + t.f.join(" ## ").slice(0, 120)));
      if (!/19 từ đang học/.test(t.o)) loi.push("ô Từ nhớ tốt: " + t.o);
      return loi; } },
  // A2: máy tính để mở Trang chủ, em ôn xong trên điện thoại rồi quay lại máy tính
  haiMayNghi: { ta: "quay lại tab: sau 2 phút giữ nguyên, sau 6 phút vẽ lại số mới", soNgay: 2, dung: k => k.bo("A", 20), hoc: async (k, i) => {
      if (!i) return k.lam('return await __bai("A");');
      const nut = () => k.lam('return document.getElementById("cta-main").textContent.replace(/\\s+/g, " ").trim();');
      const an = () => k.P.win.eval(`Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new window.Event("visibilitychange"));`);
      await k.lam("await showHome();"); if (!/— 20 từ/.test(await nut())) k.bao("dựng sai cảnh: " + await nut());
      const dt = await k.moTrang(); await k.lam("return await __onHet();", dt); dt.win.close();
      k.P.win.eval("window.__ve = 0; { const g = showHome; showHome = (...a) => { window.__ve++; return g(...a); }; }");
      an(); k.datGio(k.ngay, 19, 32); await k.quayLaiTab(); await cho(80);
      if (await k.lam("return window.__ve;")) k.bao("mới rời tab 2 phút đã tải lại");
      an(); k.datGio(k.ngay, 19, 38); await k.quayLaiTab(); await cho(150);
      if (/— 20 từ/.test(await nut()) || await k.lam("return window.__ve;") !== 1) k.bao("rời tab 6 phút, Trang chủ vẫn ghi: " + await nut()); } },
  // ---- VÒNG 2b L: hạn giao cho lớp với em mới vào lớp / em có hạn riêng ----
  vaoLopMuon: { ta: "như giuaNam nhưng kho biết em vào lớp ngày 0 → 8 bộ cũ không tính nợ; thầy giao riêng O2 thì có hạn", soNgay: 7, sai, hoc: async (k, i) => { await het(k); if (!i) await k.lam('return await __bai("A");'); },
    dung: k => { k.em().created_at = n(0) + "T02:00:00Z"; for (let b = 1; b <= 8; b++) k.bo("O" + b, 25, { han: n(-7 * b - 1) }); k.bo("A", 15, { han: n(6) }); k.giao("O2", { em: "s1", han: n(5) }); },
    them: (k, i, d) => {
      const nhan = b => d.dau.theBo["Bộ " + b].nhan.join(" | "), loi = [];
      ["O1", "O3", "O8"].forEach(b => { if (/hạn/i.test(nhan(b))) loi.push(`bộ ${b} hết hạn trước khi em vào lớp mà ghi "${nhan(b)}"`); });
      if (i < 6 && d.dau.today + d.dau.od1 + d.dau.od2 + d.dau.cho > 15) loi.push(`em phải ôn ${d.dau.today + d.dau.od1 + d.dau.od2} + chờ ${d.dau.cho} từ, mới học 15`);
      if (k.DB.srs_states.some(s => /^O[1345678]w/.test(s.word_id))) loi.push("kho bị ghi từ nợ của bộ cũ");
      if (i === 6 && !/Trễ hạn/.test(nhan("O2"))) loi.push("thầy giao RIÊNG O2, hạn đã qua mà không ghi Trễ hạn: " + nhan("O2"));
      return loi;
    } },
  chuyenVaoLop: { ta: "em cũ, tạo tài khoản từ lâu, ngày 2 thầy chuyển từ lớp B sang lớp A có 2 bộ đã hết hạn", soNgay: 5, sai, hoc: het,
    dung: k => { const e = k.em(); e.created_at = "2026-01-01T00:00:00Z"; e.class_id = "c2"; k.bo("Z", 12, { lop: "c2", han: n(-1) }); k.bo("O1", 25, { han: n(-3) }); k.bo("O2", 25, { han: n(2) }); },
    thay: (k, i) => { if (i === 2) { k.em().class_id = "c1"; k.DB.student_class_history.push({ id: "h1", student_id: "s1", old_class_id: "c2", new_class_id: "c1", changed_at: n(2) + "T03:00:00Z" }); } },
    them: (k, i, d) => i < 2 ? null : /Trễ/.test(d.dau.theBo["Bộ O1"].nhan.join()) ? "O1 hết hạn trước ngày chuyển lớp mà ghi Trễ hạn"
      : i === 3 && !/Trễ/.test(d.dau.theBo["Bộ O2"].nhan.join()) ? "O2 hết hạn đúng ngày em vào lớp thì vẫn tính: " + d.dau.theBo["Bộ O2"].nhan.join() : null },
  hanRieng: { ta: "em ốm: lớp hết hạn từ hôm kia, thầy giao riêng cho em hạn mới", soNgay: 5, sai, hoc: het,
    dung: k => { k.bo("A", 60, { han: n(-2) }); k.giao("A", { em: "s1", han: n(3) }); },
    them: (k, i, d) => { const t = d.dau.theBo["Bộ A"].nhan.join(" | "), no = d.dau.today + d.dau.od1 + d.dau.od2;
      return i <= 3 ? (/Trễ/.test(t) || no ? `còn trong hạn riêng mà thẻ ghi "${t}", bị ép ôn ${no} từ` : null) : /Trễ hạn 1 ngày/.test(t) ? null : `hạn riêng đã qua 1 ngày, thẻ ghi "${t}"`; } },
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
  dongTab: { ta: "em làm xong là đóng tab ngay ở màn kết quả (không về trang chủ)", soNgay: 5, dung: k => k.bo("A", 20), sai, khongCuoi: true,
    hoc: async (k, i) => { await het(k); if (i === 0) await k.lam('return await __bai("A");'); await cho(60); },
    them: (k, i, d) => k.coDau(d.ngay) ? null : "học xong, đóng tab — kho không có dấu ngày" },
  moThangBo: { ta: "web mở thẳng ở màn bộ từ / Ôn tập / Tiến độ (không qua trang chủ) vào ngày rảnh", soNgay: 4, dung: k => { k.bo("A", 20); k.bo("B", 20); }, sai, khongDau: true, giuTrang: true,
    hoc: async (k, i) => {
      if (i === 0) await k.lam('await openSet("A"); return await __bai("A");');
      if (i === 1) { await het(k); await k.lam("await showReviewHub();"); }          // rồi để nguyên màn Ôn tập qua đêm
      await cho(80);                                 // ngày 2–3: chỉ mở lại web, màn đang đứng giữ nguyên
      if (i > 1) { const t = await k.lam('return document.getElementById("rh-sub").textContent;');
        if (!/không có từ nào đến hạn/.test(t)) k.bao("sang ngày mới, màn Ôn tập để mở vẫn ghi số hôm qua: " + t); } },
    thay: (k, i) => { if (i === 2) k.xoaHan(); },
    them: (k, i) => k.coDau(k.ngay) ? null : "em có vào web, không còn việc bắt buộc — kho không có dấu ngày (ngày thứ " + (i + 1) + ")" },
  duTuGiuaNgay: { ta: "8 từ (chưa đủ 15), ôn xong rồi học thêm 10 từ → đủ 15 ngay trong ngày", soNgay: 2, dung: k => { k.bo("A", 8); k.bo("B", 10); }, hoc: async (k, i) => {
      await het(k); await k.lam(`return await __bai("${i ? "B" : "A"}", null, ${i ? 9 : "null"});`); await k.lam("await showHome();"); await cho(60); },
    them: (k, i, d) => d.cuoi.ngayChuoi.includes(d.ngay) ? null : "đã đủ 15 từ đang học + ôn xong mà không có chuỗi hôm nay" },
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(h => ["ngau" + h, ngauNhien(h)])),
  // ---- D2 (25/12): xin nghỉ → rút → xin lại (qua 0h) → thầy duyệt → bỏ ngày → học lại. Số ba màn do doiTheBo / doiChieu so với kho mỗi lần đọc ----
  xinNghiRut: { ta: "em xin nghỉ 1 từ, rút, xin lại, thầy duyệt, bỏ 1 ngày, bấm Học lại", soNgay: 7, dung: k => k.bo("A", 25, { han: n(1) }), sai, vang: vangNgay([5]),
    hoc: async (k, i) => {
      await het(k); const s = () => k.srs("Aw3"), nho = () => JSON.stringify([s().stage, s().next_review_date, s().correct_days, s().lapses]);
      if (i === 0) return k.lam('return await __bai("A");');
      if (i === 1) { const cu = nho(); await k.lam('await openSet("A"); await selfRetireWord("Aw3", "x");'); if (!s().self_retired) k.bao("xin nghỉ không ghi");
        if (nho() !== cu) k.bao("xin nghỉ làm đổi lịch: " + nho()); }
      if (i === 2) { const cu = nho(); await k.lam('await openSet("A"); await rutXinNghi("Aw3", "x");'); if (s().self_retired || s().is_retired || nho() !== cu) k.bao("rút xong từ không về như cũ: " + JSON.stringify(s()));
        k.datGio(n(3), 0, 5); await k.quayLaiTab(); await k.lam('await showMyProgress(); await selfRetireWord("Aw3", "x");'); }
      if (i === 6) { await k.lam('await openSet("A"); await restoreWord("Aw3");'); if (s().is_retired) k.bao("Học lại không ghi"); }
    },
    thay: (k, i) => { if (i === 4) { if (!k.srs("Aw3").self_retired) k.bao("dựng sai cảnh: không có lời xin để duyệt"); Object.assign(k.srs("Aw3"), { is_retired: true, self_retired: false }); } },
    them: async (k, i, d) => { const ct = await k.lam('return soLieuBo((await loadSetBundle(student.id, "A")).words, await loadConfig());'), so = `${ct.total - ct.unfinished}/${ct.total}`, loi = [];
      if (so !== d.cuoi.theBo["Bộ A"].hoc || so !== "25/25") loi.push(`chi tiết bộ ${so}, thẻ ${d.cuoi.theBo["Bộ A"].hoc}, đúng là 25/25`);
      if (/Trễ hạn/.test(d.cuoi.theBo["Bộ A"].nhan.join())) loi.push("đã học hết mà ghi trễ hạn: " + d.cuoi.theBo["Bộ A"].nhan.join());
      // D2b: hạn đã qua, từ đã học mà đang chờ duyệt (ngày 3) hay đã rút lời thì không bị kéo vào bài như từ nợ
      const no = await k.lam('return (await layBuckets()).allDue.filter(w => w._srs._quaHanBoGiao).map(w => w.id);'); if (no.length) loi.push("đã học hết mà bộ trễ hạn còn kéo vào bài: " + no);
      if (i === 4 && (ct.nghi !== 1 || ct.learned !== 24 || !/24 đang học · 1 đã cho nghỉ/.test(d.cuoi.theBo["Bộ A"].mo))) loi.push("thầy duyệt xong: " + d.cuoi.theBo["Bộ A"].mo);
      return loi; } },
  // D2 B14: 0:10 còn buổi dở của hôm qua → tab Ôn tập nói cùng buổi với Trang chủ; quá 3 giờ sáng thì cả hai thôi nhắc
  hubQuaDem: { ta: "ôn dở lúc 23:50, 0:10 mở Ôn tập, 3:05 mở lại", gio: 23, phut: 50, soNgay: 2, dung: k => k.bo("A", 20), khongCuoi: true, hoc: async (k, i) => {
      if (!i) return k.lam('return await __bai("A");');
      await k.lam('return await __on("today", 5);');
      const doc = async gio => { k.datGio(n(2), ...gio); k.P.win.close(); k.P = await k.moTrang();
        return k.lam(`await showHome(); const c = id => document.getElementById(id).textContent.replace(/\\s+/g, " ").trim(); const nha = c("cta-main"); await showReviewHub();
          return { nha, tong: c("rh-tong"), khoi: [...document.querySelectorAll("#rh-khoi .rh-box")].map(e => e.textContent.replace(/\\s+/g, " ").trim()) };`); };
      const so = t => (t.match(/còn (\d+) câu/) || [])[1], a = await doc([0, 10]), muc = a.khoi.find(x => /Ôn tập hôm nay/.test(x)) || "";
      if (!/Làm tiếp bài đang dở/.test(a.nha)) k.bao("dựng sai cảnh, Trang chủ 0:10: " + a.nha);
      if (!/Làm tiếp bài đang dở/.test(a.tong)) k.bao("0:10 nút Ôn tập: " + a.tong);
      if (!/Làm tiếp — còn \d+ câu/.test(muc) || so(muc) !== so(a.nha) || !/hôm qua/.test(muc)) k.bao(`0:10 mục: ${muc} — Trang chủ: ${a.nha}`);
      const b = await doc([3, 5]); if (/Làm tiếp/.test(b.nha + b.tong + b.khoi.join())) k.bao("3:05 còn mời làm tiếp buổi hôm qua: " + JSON.stringify(b)); } },
  sangHub: { ta: "ôn xong bấm thẳng tab Ôn tập (không qua trang chủ)", soNgay: 3, dung: k => k.bo("A", 20), hoc: async (k, i) => {
      if (!i) return k.lam('return await __bai("A");');
      await het(k); const t = await k.lam('await showReviewHub(); return document.getElementById("rh-sub").textContent;');
      const m = t.match(/có (\d+) từ đến hạn — em đã làm (\d+)/); if (m && m[1] !== m[2]) k.bao("vừa ôn xong mà tab Ôn tập ghi: " + t); } },
};
