// ============================================================
// BỘ PHÉP THỬ LOGIC — PHẦN 2/3 (tách từ kiem-thu.js 21/12/2026 để ba phần chạy song song)
// ============================================================
// Tệp này KHÔNG tự đứng: nó chạy NỐI TIẾP phần dùng chung đầu kiem-thu.js (kho giả,
// sbMock, loadPage, check…) trong cùng một phạm vi — xem kiem-thu/chay-logic.js.
// Chạy riêng phần này: node kiem-thu/kiem-thu-2.js · cả bộ: npm run test:logic
if (typeof DB === "undefined") return require("./chay-logic").chayPhan(__filename);

(async () => {
  // Trang + mốc ngày dùng chung mà khối dưới cần (bản gốc dựng ở phần 1).
  const A = loadPage("admin.html");
  await wait(400);
  const S = loadPage("hoc-sinh.html");
  await wait(600);
  const sd = S.win.document;
  const dsRV = n => ngayThu(Date.now() + n * 864e5);
  const cfgDat = cfgDatCua(A);
  const DN = loadPage("dang-nhap.html");   // location.replace của jsdom chỉ in cảnh báo, không sao
  await wait(150);
  DN.win.sha256 = async x => "HASH_" + x;

  // ============================================================
  // GAME NHÁP — 22/11 (BAT-DAU-TAI-DAY §9a: bốn lớp cách ly)
  // ============================================================
  {
    const GR_DUONG = path.join(APP, "js", "game-rules.js");
    const GR = require(GR_DUONG);
    const L = GR.LUAT;
    const nguonGR = fs.readFileSync(GR_DUONG, "utf8").replace(/^\s*\/\/.*$/gm, "");
    check("game nháp: game-rules.js THUẦN — chạy trong Node, không đụng window/document/fetch/sb/localStorage", () => {
      const xau = ["window", "document", "fetch", "sb.", "localStorage", "XMLHttpRequest", "navigator"].filter(t => nguonGR.includes(t));
      if (xau.length) return "còn đụng: " + xau.join(", ");
      return ["tinhXP", "capDo", "huyHieuDatDuoc", "moPhongLop", "lichSuXP"].every(f => typeof GR[f] === "function") && L.ghiChu.includes("BẢN NHÁP")
        ? true : "thiếu hàm hoặc thiếu ghi chú BẢN NHÁP trong LUAT";
    });
    check("game nháp: tinhXP đúng ví dụ tay, KHÔNG BAO GIỜ thưởng bỏ qua (kể cả khi PG đổi số)", () => {
      const t = (result, f, k) => GR.tinhXP({ result, is_first_of_day: f, exercise_kind: k || "cloze_mc" });
      const sai = [];
      if (t("correct", true) !== 10) sai.push("đúng lượt đầu ≠ 10");
      if (t("correct", false) !== 2) sai.push("đúng lượt sau ≠ 2");
      if (t("wrong", true) !== 1 || t("wrong", false) !== 0) sai.push("sai ≠ 1/0");
      if (!(t("correct", true) > t("correct", false))) sai.push("đúng lượt đầu không hơn lượt sau");
      if (t("skipped", true) || t("skipped", false)) sai.push("bỏ qua có XP");
      if (t("correct", true, "game") || t("correct", true, "flashcard")) sai.push("lượt game/flashcard có XP");
      const doi = JSON.parse(JSON.stringify(L)); Object.keys(doi.xpMoiCau).forEach(k => doi.xpMoiCau[k] = 99);
      if (GR.tinhXP({ result: "skipped", is_first_of_day: true }, doi)) sai.push("đổi mọi số thành 99 thì bỏ qua có XP");
      return sai.length ? sai.join("; ") : true;
    });
    check("game nháp: capDo đúng đường cong (200 → +300 → +400…), cấp tối đa, ô nhập 0 không treo", () => {
      const c = x => GR.capDo(x);
      const sai = [];
      const e = (x, cap, xpCap, xpCapSau, con) => { const r = c(x);
        if (r.cap !== cap || r.xpCap !== xpCap || r.xpCapSau !== xpCapSau || r.con !== con) sai.push(`${x}XP → ${JSON.stringify(r)}`); };
      e(0, 1, 0, 200, 200); e(199, 1, 0, 200, 1); e(200, 2, 200, 500, 300); e(3045, 7, 2700, 3500, 455);
      const toiDa = GR.capDo(1e9, { ...L, cap: { ...L.cap, capToiDa: 3 } });
      if (toiDa.cap !== 3 || toiDa.xpCapSau !== null) sai.push("cấp tối đa: " + JSON.stringify(toiDa));
      const khong = GR.capDo(10, { ...L, cap: { xpLenCap2: 0, themMoiCap: 0, capToiDa: 50 } });
      if (khong.cap !== 11) sai.push("XP/cấp = 0 phải ép thành 1: " + JSON.stringify(khong));
      return sai.length ? sai.join("; ") : true;
    });
    // Dữ liệu một em dựng tay: 2 ngày xong ôn liền nhau + 1 ngày cày 40 câu không xong ôn.
    const lp = (ngay, result, f, n) => Array.from({ length: n }, () => ({ ngay, result, is_first_of_day: f, exercise_kind: "cloze_mc" }));
    const emTay = {
      luot: [...lp("2026-11-01", "correct", true, 5), ...lp("2026-11-01", "skipped", false, 50),
             ...lp("2026-11-02", "correct", true, 3), ...lp("2026-11-05", "correct", true, 40)],
      ngayXongOn: ["2026-11-01", "2026-11-02"],
      ngayChuoi: ["2026-11-01", "2026-11-02", "2026-11-03"],   // 03 = ngày rảnh: giữ chuỗi, không thưởng
      ngayCoHoc: ["2026-11-01", "2026-11-02", "2026-11-05"], soTuDaThuoc: 0
    };
    check("game nháp: lichSuXP — trần câu/ngày, thưởng xong ôn + chuỗi CHỈ ngày xong ôn, 'chơi lại' cắt từ ngày", () => {
      const r = GR.lichSuXP(emTay), m = Object.fromEntries(r.map(x => [x.ngay, x]));
      const sai = [];
      // Số theo LUAT rà soát 25/11 (V11): trần câu 100/ngày, xong ôn +100.
      if (m["2026-11-01"]?.xp !== 50 + 100 + 5) sai.push("01/11: " + JSON.stringify(m["2026-11-01"]));
      if (m["2026-11-02"]?.xp !== 30 + 100 + 10) sai.push("02/11 (chuỗi 2): " + JSON.stringify(m["2026-11-02"]));
      if (m["2026-11-03"]) sai.push("ngày rảnh 03/11 lại có XP");
      if (m["2026-11-05"]?.xp !== 100) sai.push("05/11 phải chạm trần 100: " + JSON.stringify(m["2026-11-05"]));
      if (r[r.length - 1].luy !== 395 || r[r.length - 1].cap !== 2) sai.push("tổng ≠ 395 / cấp 2");
      const lai = GR.lichSuXP({ ...emTay, tinhTu: "2026-11-02" });
      if (lai[0]?.ngay !== "2026-11-02" || lai[0].xpChuoi !== 5) sai.push("chơi lại từ 02/11: " + JSON.stringify(lai[0]));
      return sai.length ? sai.join("; ") : true;
    });
    check("game nháp: huyHieuDatDuoc đúng ví dụ tay (ngày đạt, chuỗi, chính xác, bậc 5, cấp)", () => {
      const h = Object.fromEntries(GR.huyHieuDatDuoc({ soTuDaThuoc: 50 }, emTay).map(x => [x.ma, x.ngay]));
      const mong = { "buoc-dau": "2026-11-01", "xong-bai": "2026-11-01", "thuoc-50": null };
      const sai = Object.entries(mong).filter(([k, v]) => !(k in h) || h[k] !== v).map(([k, v]) => `${k} mong ${v}, được ${h[k]}`);
      // 05/11: 40 câu đúng nhưng KHÔNG xong ôn → "Tay chắc" không được tính (rà soát 25/11 L10)
      ["nep-hoc", "chuoi-7", "chuoi-30", "cap-5", "chinh-xac"].forEach(k => { if (k in h) sai.push(k + " đạt oan"); });
      const cx = GR.huyHieuDatDuoc({}, { ...emTay, ngayXongOn: [...emTay.ngayXongOn, "2026-11-05"] });
      if ((cx.find(x => x.ma === "chinh-xac") || {}).ngay !== "2026-11-05") sai.push("ngày xong ôn + 40/40 đúng mà không đạt Tay chắc");
      if (GR.huyHieuDatDuoc({ soTuDaThuoc: 49 }, emTay).some(x => x.ma === "thuoc-50")) sai.push("49 từ bậc 5 vẫn đạt 50");
      const ch = GR.huyHieuDatDuoc({}, { ...emTay, ngayChuoi: Array.from({ length: 7 }, (_, i) => `2026-11-1${i}`) });
      if ((ch.find(x => x.ma === "chuoi-7") || {}).ngay !== "2026-11-16") sai.push("chuỗi 7 không đạt đúng ngày thứ 7");
      return sai.length ? sai.join("; ") : true;
    });

    // --- mô phỏng: bản sao lưu giả, đi QUA NGUYÊN engine3 trong jsdom như máy thật ---
    check("game nháp: máy mô phỏng chạy trên bản sao lưu giả ra đúng số (cấp, tuần đầu, huy hiệu, nấc)", async () => {
      const os = require("os");
      const ra = fs.mkdtempSync(path.join(os.tmpdir(), "game-"));
      try {
        const ngay = n => ngayThu(Date.now() + n * 864e5);
        const luc = n => ngay(n) + "T03:00:00.000Z";   // 10h sáng giờ VN: không lệch ngày
        const qa = [], ss = [], srs = []; let k = 0;
        const them = (s, n, result, f) => qa.push({ id: "q" + String(k++).padStart(5, "0"), student_id: s, word_id: "w" + k,
          result, is_first_of_day: f, answered_at: luc(n), exercise_kind: "cloze_mc" });
        // Em A: 10 ngày liền, mỗi ngày 30 đúng-đầu + 5 sai-đầu + 10 đúng-sau + 20 bỏ qua (=325 → trần 100) + xong ôn
        for (let n = -10; n <= -1; n++) {
          for (let i = 0; i < 30; i++) them("a", n, "correct", true);
          for (let i = 0; i < 5; i++) them("a", n, "wrong", true);
          for (let i = 0; i < 10; i++) them("a", n, "correct", false);
          for (let i = 0; i < 20; i++) them("a", n, "skipped", false);
          ss.push({ id: "f" + (n + 20), student_id: "a", kind: "flow", session_date: ngay(n) });
        }
        // Em B: 2 ngày × 5 câu đúng (chưa tới 10 câu = chưa phải ngày có học), không xong ôn
        for (const n of [-5, -3]) for (let i = 0; i < 5; i++) them("b", n, "correct", true);
        for (let i = 0; i < 60; i++) srs.push({ id: "s" + i, student_id: "a", word_id: "w" + i, stage: 5, is_retired: false, self_retired: false });
        for (let i = 0; i < 99; i++) them("z", -2, "correct", true);   // em đã nghỉ: không được tính
        const ghi = (t, d) => fs.writeFileSync(path.join(ra, t + ".json"), JSON.stringify(d));
        ghi("students", [{ id: "a", display_name: "Em A", is_active: true, sort_order: 0 }, { id: "b", display_name: "Em B", is_active: true, sort_order: 1 },
          { id: "c", display_name: "Em C", is_active: true, sort_order: 2 }, { id: "z", display_name: "Nghỉ", is_active: false, sort_order: 3 }]);
        ghi("question_attempts", qa); ghi("study_sessions", ss); ghi("srs_states", srs);
        const { chayMoPhong } = require("./mo-phong-game.js");
        const kq = await chayMoPhong(ra);
        const sai = [];
        const e = (ten, duoc, mong) => { if (JSON.stringify(duoc) !== JSON.stringify(mong)) sai.push(`${ten}: ${JSON.stringify(duoc)} ≠ ${JSON.stringify(mong)}`); };
        e("số em", [kq.soEm, kq.soEmCoHoc], [3, 2]);
        e("cấp cao/thấp/trung vị", [kq.capCaoNhat, kq.capThapNhat, kq.capTrungVi], [6, 1, 3.5]);
        e("tuần đầu / không lên", [kq.lenCapTuanDau, kq.khongLenCap], [1, 1]);
        e("XP em A", kq.em.find(x => x.ten === "Em A").tongXP, 10 * (100 + 100) + 245);
        const hh = Object.fromEntries(kq.huyHieu.map(h => [h.ma, h.soEm]));
        e("huy hiệu", hh, { "buoc-dau": 1, "xong-bai": 1, "nep-hoc": 1, "chuoi-7": 1, "chuoi-30": 0, "chinh-xac": 0, "thuoc-50": 1, "cap-5": 1 });
        e("ngày mỗi nấc", kq.ngayTBMoiNac.map(n => n.ngayTB), [1, 3, 5, 7, 9]);
        return sai.length ? sai.join("; ") : true;
      } finally { fs.rmSync(ra, { recursive: true, force: true }); }
    });

    // --- lớp 1 + lớp 3: trang riêng không link, không ghi kho, một cửa lưu ---
    const GT = fs.readFileSync(path.join(APP, "game-thu.html"), "utf8");
    check("game nháp: game-thu.html không có link nào trỏ tới, không vào cache, có noindex", () => {
      // Link thật = href/src/action, hoặc tên file trong ngoặc (danh sách cache, location.href).
      // Chú thích nhắc tên trang thì không sao.
      const coLink = fs.readdirSync(APP, { recursive: true }).map(String)
        .filter(f => /\.(html|js|webmanifest|css)$/.test(f) && !/game-thu\.html$/.test(f))
        .filter(f => /(href|src|action)\s*=\s*["'][^"']*game-thu|["'`]\/?game-thu(\.html)?["'`?#]/.test(fs.readFileSync(path.join(APP, f), "utf8")));
      if (coLink.length) return "có file nhắc tới game-thu: " + coLink.join(", ");
      if (!/<meta name="robots" content="noindex/.test(GT)) return "thiếu noindex";
      return /serviceWorker/.test(GT) ? "game-thu.html tự đăng ký service worker" : true;
    });
    check("game nháp: file game KHÔNG có lệnh ghi Supabase nào; localStorage chỉ qua docHoSo/ghiHoSo", () => {
      const ma = [GT, fs.readFileSync(path.join(APP, "js/game-du-lieu.js"), "utf8"), fs.readFileSync(GR_DUONG, "utf8")].join("\n");
      const ghi = ma.match(/\.(insert|update|upsert|delete|rpc)\s*\(/g);
      if (ghi) return "có lệnh ghi: " + ghi.join(", ");
      const ls = (GT.replace(/localStorage\.getItem\("vocab_theme"\)/, "").match(/localStorage\.\w+/g) || []);
      // Dòng đọc "vocab_theme" ở <head> là của chung mọi trang (chọn nền), không phải hồ sơ game.
      const ngoaiCua = GT.replace(/function docHoSo[\s\S]*?\n  }\n  function ghiHoSo[\s\S]*?\n  }\n/, "")
        .replace(/localStorage\.getItem\("vocab_theme"\)/, "").match(/localStorage\.(get|set|remove)Item/g);
      if (ngoaiCua) return "localStorage dùng ngoài hai cửa: " + ngoaiCua.length + " chỗ";
      return ls.length === 2 && /function docHoSo[\s\S]*?try[\s\S]*?function ghiHoSo[\s\S]*?try/.test(GT) ? true : "hai cửa thiếu try/catch hoặc sai số chỗ: " + ls.join(",");
    });
    check("game nháp: trang thử chạy trong DOM giả — hiện cấp, huy hiệu, mô phỏng; bấm hết nút KHÔNG ghi gì vào kho", async () => {
      const truoc = JSON.stringify(DB), rpc0 = RPC_GOI.length;
      const G = loadPage("game-thu.html");
      await wait(300);
      const d = G.win.document;
      d.getElementById("gm-tai-lop").click();
      await wait(300);
      const o = d.querySelector('#gm-luat input[data-p="cap.xpLenCap2"]');
      o.value = "1"; o.dispatchEvent(new G.win.Event("input", { bubbles: true }));
      d.getElementById("gm-ca-cu").click();
      const sai = [];
      if (G.errs.length) sai.push("lỗi: " + G.errs.slice(0, 2).join(" | "));
      if (!/^Cấp \d+$/.test(d.getElementById("gm-cap").textContent)) sai.push("không hiện cấp: " + d.getElementById("gm-cap").textContent);
      if (d.querySelectorAll("#gm-huy li").length !== L.huyHieu.length) sai.push("thiếu ô huy hiệu");
      if (d.getElementById("gm-mo-phong").classList.contains("hidden")) sai.push("thầy/cô không thấy khu mô phỏng");
      if (!d.querySelector("#gm-kq .gm-tom")) sai.push("mô phỏng không ra kết quả");
      if (!G.win.localStorage.getItem("game_thu_ho_so:s1")) sai.push("không ghi hồ sơ máy qua ghiHoSo");
      if (JSON.stringify(DB) !== truoc || RPC_GOI.length !== rpc0) sai.push("KHO GIẢ BỊ GHI");
      return sai.length ? sai.join("; ") : true;
    });
    check("game nháp: khu mô phỏng chỉ mở khi isAdmin() (học sinh thường không thấy)", () => {
      if (!/id="gm-mo-phong" class="hidden"/.test(GT)) return "khu mô phỏng không ẩn sẵn";
      const mo = GT.match(/classList\.remove\("hidden"\)/g) || [];
      return /thay = isAdmin\(\)/.test(GT) && /if \(thay\) \{ document\.getElementById\("gm-mo-phong"\)\.classList\.remove/.test(GT)
        ? true : "khu mô phỏng không gắn với isAdmin() (" + mo.length + " chỗ mở)";
    });
  }

  // ============================================================
  // ĐOÁN TỪ TRÊN TRÁN — 26/11
  // ============================================================
  // Trò chơi cả lớp (spec 2026-11-26-doan-tu-tren-tran-design.md): CHỈ ĐỌC kho.
  {
    const DT_JS = fs.readFileSync(path.join(APP, "js/doan-tu.js"), "utf8");
    const DT_HTML = fs.readFileSync(path.join(APP, "doan-tu.html"), "utf8");
    // Giả lập một lúc giữ máy ở một tư thế: bắn deviceorientation mỗi 40ms như máy thật.
    const giuMay = async (G, beta, gamma, ms) => {
      for (let t = 0; t < ms; t += 40) {
        const e = new G.win.Event("deviceorientation"); e.beta = beta; e.gamma = gamma;
        G.win.dispatchEvent(e); await wait(40);
      }
    };
    const DT = loadPage("doan-tu.html");   // trang riêng để gọi thẳng các hàm thuần của trò chơi
    await wait(300);
    const THANG = [0, 90], UP = [180, 30], NGUA = [0, 30];   // [beta, gamma]: đứng · úp xuống · ngửa lên

    check("đoán từ: file trò chơi KHÔNG có lệnh ghi kho, không localStorage riêng", () => {
      const ma = DT_JS + DT_HTML;
      const ghi = ma.match(/\.(insert|update|upsert|delete|rpc)\s*\(/g);
      if (ghi) return "có lệnh ghi: " + ghi.join(", ");
      const ls = DT_HTML.replace(/localStorage\.getItem\("vocab_theme"\)/, "").match(/localStorage/g) || [];
      return ls.length || /localStorage/.test(DT_JS) ? "trò chơi tự lưu vào máy" : true;
    });
    check("đoán từ: lối vào có ở menu tài khoản trang em + trang thầy (?thay)", () => {
      const hs = fs.readFileSync(path.join(APP, "hoc-sinh.html"), "utf8"), ad = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
      const menu = h => (h.match(/<details id="tai-khoan"[\s\S]*?<\/details>/) || [""])[0];
      if (!/href="doan-tu\.html"[^>]*>[\s\S]{0,60}Chơi đoán từ/.test(menu(hs))) return "trang em thiếu mục Chơi đoán từ trong menu tài khoản";
      if (!/href="doan-tu\.html\?thay"[^>]*>[\s\S]{0,60}Chơi đoán từ/.test(menu(ad))) return "trang thầy thiếu nút Chơi đoán từ";
      return true;
    });
    check("đoán từ: nhận gập/ngửa — đúng MỘT lần mỗi động tác, giữ nguyên không nhận lặp, phải về thẳng", () => {
      const r = DT.win.eval(`(function(){
        const n = taoBoNhanDien(), ra = []; let t = 0;
        const giu = (b, g, ms) => { for (let k = 0; k < ms; k += 20) { const x = n(b, g, t); if (x) ra.push(t + ":" + x); t += 20; } };
        giu(180, 30, 600);           // máy úp sẵn lúc bắt đầu: chưa thẳng lần nào → không nhận
        giu(0, 90, 200); giu(180, 30, 2000);   // thẳng rồi úp, GIỮ 2 giây: chỉ một "dung"
        giu(0, 90, 100); giu(0, 30, 400);      // thẳng lại, nhưng còn trong 1 giây khoá → không nhận
        giu(0, 90, 600); giu(0, 30, 400);      // hết khoá: ngửa → "bo"
        giu(0, 90, 300); giu(180, 30, 120);    // úp thoáng 120ms (cười gật đầu): chưa đủ giữ → không nhận
        giu(-180, -89, 200); giu(0, 88, 300);  // gamma nhảy dấu quanh ±90 (iPhone): vẫn là thẳng
        return ra.map(x => x.split(":")[1]).join(",");
      })()`);
      return r === "dung,bo" ? true : "nhận ra: " + r;
    });
    check("đoán từ: chế độ Anh / Việt / Trộn; không lặp từ trong lượt", () => {
      const r = DT.win.eval(`(function(){
        const tu = Array.from({ length: 40 }, (_, i) => ({ term: "w" + i, word_senses: [{ definition: "n" + i, sort_order: 1 }, { definition: "dau" + i, sort_order: 0 }] }))
          .concat([{ term: "W0 ", word_senses: [] }, { term: "trong", word_senses: [] }]);
        const en = taoLuotDoan(tu, "en"), vi = taoLuotDoan(tu, "vi"), tr = taoLuotDoan(tu, "tron");
        return { n: en.length, trung: new Set(en.map(x => x.term.toLowerCase())).size,
          en: en.every(x => x.hien === x.term), vi: vi.every(x => x.hien === (x.nghia || x.term)),
          nghiaDau: vi.find(x => x.term === "w3").nghia,
          tronAnh: tr.filter(x => x.hien === x.term).length, tronViet: tr.filter(x => x.hien === x.nghia).length };
      })()`);
      if (r.n !== 41 || r.trung !== 41) return "lặp/sót từ: " + JSON.stringify(r);
      if (!r.en || !r.vi) return "chế độ Anh/Việt hiện sai";
      if (r.nghiaDau !== "dau3") return "không lấy nghĩa ĐẦU (sort_order): " + r.nghiaDau;
      return r.tronAnh > 3 && r.tronViet > 3 ? true : "trộn không trộn: " + JSON.stringify(r);
    });
    await check("đoán từ: chơi thật trong DOM giả — iPhone xin quyền TRONG cú bấm, nghiêng/nút, hết giờ ra đúng số, kho không bị ghi", async () => {
      const truoc = JSON.stringify(DB), rpc0 = RPC_GOI.length;
      const G = loadPage("doan-tu.html");
      await wait(300);
      const d = G.win.document, sai = [];
      if (d.querySelectorAll("#dt-bo option").length < 2) sai.push("không liệt kê bộ của em");
      if (d.getElementById("dt-bat-dau").disabled) sai.push("nút Bắt đầu chưa bật sau khi đọc từ");
      let xin = 0;
      G.win.DeviceOrientationEvent = { requestPermission: () => { xin++; return Promise.resolve("granted"); } };
      d.getElementById("dt-bat-dau").click();
      if (xin !== 1) sai.push("requestPermission không gọi NGAY trong cú bấm (gọi " + xin + " lần)");
      await wait(3400);   // đếm ngược 3-2-1
      const chu = () => d.getElementById("dt-chu").textContent, l = () => G.win.eval("luot");
      if (d.getElementById("dt-choi").classList.contains("hidden")) sai.push("không vào màn chơi");
      if (chu() !== l().the[0].hien) sai.push("không hiện từ đầu tiên: " + chu());
      await giuMay(G, ...THANG, 200); await giuMay(G, ...UP, 1400);
      if (l().dung.length !== 1) sai.push("úp giữ 1,4 giây: nhận " + l().dung.length + " lần đúng (phải 1)");
      await giuMay(G, ...THANG, 300); await giuMay(G, ...NGUA, 600);
      if (l().bo.length !== 1) sai.push("ngửa: " + l().bo.length + " lần bỏ qua (phải 1)");
      await wait(800);
      d.getElementById("dt-nut-dung").click(); d.getElementById("dt-nut-dung").click();   // bấm đúp: chỉ tính một
      await wait(800);
      if (l().dung.length !== 2) sai.push("nút Đúng (bấm đúp) tính " + l().dung.length);
      const daQua = [...l().dung, ...l().bo].map(x => x.term);
      if (new Set(daQua).size !== daQua.length) sai.push("lặp từ trong lượt: " + daQua.join(","));
      G.win.eval("luot.het = Date.now() - 1");
      await wait(400);
      if (d.getElementById("dt-ket").classList.contains("hidden")) sai.push("hết giờ không ra màn kết quả");
      if (d.getElementById("dt-ket-so").textContent !== "Đúng 2 từ") sai.push("kết quả: " + d.getElementById("dt-ket-so").textContent);
      if (d.querySelectorAll("#dt-ds-dung li").length !== 2 || d.querySelectorAll("#dt-ds-bo li").length !== 1) sai.push("danh sách đúng/bỏ qua sai số");
      if (G.errs.length) sai.push("lỗi: " + G.errs.slice(0, 2).join(" | "));
      if (JSON.stringify(DB) !== truoc || RPC_GOI.length !== rpc0) sai.push("KHO GIẢ BỊ GHI");
      return sai.length ? sai.join("; ") : true;
    });
    await check("đoán từ: máy KHÔNG có cảm biến (im lặng / không có hẳn) → nhắc bấm nút, nút tay vẫn chạy", async () => {
      const chay = async (boHan) => {
        const G = loadPage("doan-tu.html");
        await wait(300);
        // boHan: trình duyệt không có DeviceOrientationEvent. Không thì: có nhưng không bắn số nào.
        if (boHan) G.win.DeviceOrientationEvent = undefined;
        const d = G.win.document;
        d.getElementById("dt-bat-dau").click();
        await wait(3400 + 1600);
        const goiY = d.getElementById("dt-goi-y").textContent;
        d.getElementById("dt-nut-bo").click();
        await wait(50);
        const bo = G.win.eval("luot.bo.length"), ten = boHan ? "không có hẳn" : "im lặng";
        if (!/bấm nút Đúng \/ Bỏ qua/.test(goiY)) return ten + ": không nhắc bấm nút '" + goiY + "'";
        return bo === 1 ? (G.errs.length ? "lỗi: " + G.errs[0] : null) : ten + ": nút Bỏ qua không tính";
      };
      const [a, b] = await Promise.all([chay(false), chay(true)]);
      return a || b || true;
    });
  }

  // ============================================================
  // RÀ SOÁT LUẬT HỌC 25/11 — docs/ra-soat/2026-11-25-ra-soat-luat-hoc.md
  // ============================================================
  check("rà soát luật 25/11 N3: đúng mà CHƯA tới hạn → giữ ngày hẹn; tới hạn → lên bậc như cũ", () => {
    const r = JSON.parse(A.win.eval(`JSON.stringify((function(){
      const xa = addDaysStr(7);
      const som = applyFirstOfDay(V3_DEFAULTS, { stage: 4, lapses: 0, correct_days: 4, next_review_date: xa }, true);
      const dung = applyFirstOfDay(V3_DEFAULTS, { stage: 4, lapses: 0, correct_days: 4, next_review_date: todayStr() }, true);
      const moi = applyFirstOfDay(V3_DEFAULTS, { stage: 0, lapses: 0, correct_days: 0, next_review_date: xa }, true);
      const tut = applyFirstOfDay(V3_DEFAULTS, { stage: 3, recover_stage: 5, lapses: 1, correct_days: 4, next_review_date: xa }, true);
      return { xa, som, dung, moi, tut, h1: addDaysStr(1), h14: addDaysStr(14), h7: addDaysStr(7) };
    })())`));
    if (r.som.stage !== 4 || r.som.next_review_date !== r.xa) return "luyện sớm vẫn dời hạn: " + JSON.stringify(r.som);
    if (r.dung.stage !== 5) return "tới hạn mà không lên bậc";
    if (r.moi.stage !== 1 || r.moi.next_review_date !== r.h1) return "từ mới không vào lịch ôn đúng: " + JSON.stringify(r.moi);
    if (r.tut.stage !== 4 || r.tut.next_review_date === r.xa) return "từ đang tụt tạm phải đặt lại hạn: " + JSON.stringify(r.tut);
    return true;
  });
  check("rà soát luật 25/11 V4 + V9: từ máy đẩy không 'đang học'; từ CHỜ DUYỆT không bị rút sau 28 ngày", () => {
    if (A.win.eval(`laTuDangHoc({ stage: 1, auto_qua_han: true })`)) return "từ máy đẩy (chưa trả lời) vẫn tính là đang học";
    if (!A.win.eval(`laTuDangHoc({ stage: 2 })`)) return "từ bậc 2 bình thường mất 'đang học'";
    if (A.win.eval(`daQuaCu({ _ov: 30, _srs: { stage: 1, auto_qua_han: true, self_retired: true, is_retired: true } })`))
      return "từ chờ duyệt bị rút khỏi bài ôn — quản trị lại không cho nghỉ, từ lơ lửng";
    if (!A.win.eval(`daQuaCu({ _ov: 30, _srs: { stage: 1, auto_qua_han: true } })`)) return "luật 28 ngày không còn chạy";
    return true;
  });
  check("rà soát luật 25/11 V10: Tồn đọng bên quản trị đếm từ máy đẩy 1-2 ngày trước như trang em", () => {
    const n = A.win.eval(`chiaTuTheoTran([
      { word_id: "A0", stage: 1, auto_qua_han: true, next_review_date: todayStr() },
      { word_id: "A1", stage: 1, auto_qua_han: true, next_review_date: addDaysStr(-1) },
      { word_id: "A2", stage: 1, auto_qua_han: true, next_review_date: addDaysStr(-2) }],
      todayStr(), { A0: 2, A1: 2, A2: 2 }).tong`);
    return n === 3 ? true : "chỉ tính " + n + "/3 từ của bộ quá hạn";
  });
  check("rà soát luật 25/11 L5: kiểm tra cuối bậc 5 chỉ ra dạng TỰ GÕ khi dựng được", () => {
    const r = A.win.eval(`(function(){
      const se = (id, d, sy) => [{ id, part_of_speech: "verb", definition: d, example_sentence: "", word_synonyms: [{ synonym_text: sy }] }];
      const wk = { id: "wk", term: "adapt", set_id: "s", word_senses: se("d", "thích nghi", "adjust"), questions: [],
        _srs: { stage: 5, next_review_date: todayStr(), lapses: 0 }, _fodResults: [true, true, true] };
      const all = [wk, ...["a","b","c","d"].map(x => ({ id: x, term: "t" + x, set_id: "s", word_senses: se("d" + x, "nghĩa " + x, "s" + x) }))];
      const kinds = new Set();
      for (let i = 0; i < 40; i++) buildReviewItems(wk, all, {}, V3_DEFAULTS).forEach(it => kinds.add(it.kind));
      return [...kinds].join(",");
    })()`);
    return r && r.split(",").every(k => /_type$/.test(k)) ? true : "kiểm tra cuối còn ra: " + r;
  });
  check("rà soát luật 25/11 V1: 'ngày rảnh' không còn điều kiện '0 câu' ở Tổng quan / báo cáo tuần / lớp", () => {
    const src = fs.readFileSync(path.join(APP, "admin.html"), "utf8") + fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const hong = src.split("\n").filter(d => /laNgayCoHoc\(/.test(d) || /ranhEm\?\.has/.test(d))
      .filter(d => /&& !cau\)|&& !c\)\)|!\(ng\[d\] > 0\)/.test(d));
    return hong.length ? "còn: " + hong.map(d => d.trim()).join(" | ") : true;
  });

  // ============================================================
  // SỬA F1 (09/12/2026) — lỗi thật của trang em, chạy theo LUỒNG THẬT
  // ============================================================
  // ⚠️ Mỗi phép thử dựng MỘT EM RIÊNG (sF1) trên một trang riêng, rồi cắt kho giả về
  // đúng độ dài cũ. Không dựng tay curBundle / item: phép thử §4.5g cũ làm thế nên
  // xanh suốt ba tháng trong khi em sai câu nào cũng không thấy nghĩa (R3#1).
  const khoF1 = async (tu, fn) => {
    const moc = Object.fromEntries(Object.keys(DB).filter(k => Array.isArray(DB[k])).map(k => [k, DB[k].length]));
    const cu = { RPC_BAT, RPC_VER, V21_BAT, V22_BAT, V23_BAT };
    RPC_BAT = true; RPC_VER = 23; V21_BAT = V22_BAT = V23_BAT = true;    // kho thật đang ở V23
    let P = null;
    try {
      DB.classes.push({ id: "cF1", name: "Lớp F1", sort_order: 97, level: "5.5" });
      DB.students.push({ id: "sF1", display_name: "Em F1", username: "sF1", class_id: "cF1", is_active: true, sort_order: 97 });
      DB.vocab_sets.push({ id: "setF1", title: "Bộ F1", group_id: "g1", is_published: false, sort_order: 97, description: "" });
      DB.vocab_set_assignments.push({ id: "asgF1", set_id: "setF1", class_id: "cF1", student_id: null, deadline: null, deadline_done: false });
      tu.forEach(([id, term, pos, def, cau, dapAn, bac, hen = 0]) => {
        DB.vocab_words.push({ id, term, phonetic: null, set_id: "setF1", created_at: iso(-60) });
        DB.word_senses.push({ id: "d" + id, word_id: id, part_of_speech: pos, definition: def, example_sentence: "", sort_order: 0 });
        DB.word_synonyms.push({ id: "y" + id, sense_id: "d" + id, synonym_text: "dn" + id, sort_order: 0 });
        if (cau) DB.questions.push({ id: "q" + id, word_id: id, sense_id: "d" + id, kind: "cloze_mc", is_active: true,
                                     content: { sentence: cau, answer: dapAn } });
        if (bac) DB.srs_states.push({ id: "r" + id, student_id: "sF1", word_id: id, stage: bac, correct_days: bac,
          lapses: 0, is_retired: false, self_retired: false, auto_qua_han: false, recover_stage: null,
          next_review_date: ds(hen), last_result_date: ds(-3) });
      });
      P = loadPage("hoc-sinh.html", { id: "sF1", display_name: "Em F1", class_id: "cF1" });
      await wait(400);
      return await fn(P);
    } finally {
      if (P) P.win.close();
      Object.entries(moc).forEach(([k, n]) => { DB[k].length = n; });
      ({ RPC_BAT, RPC_VER, V21_BAT, V22_BAT, V23_BAT } = cu);
    }
  };
  // Trả lời SAI mọi câu của một phiên bằng answer()/answerTyped() thật, đếm nghĩa hiện ra.
  const SAI_HET_F1 = `async function saiHet(ss) {
      const out = []; const goc = renderQuestion;
      curSession = ss; switchView("session");
      for (let i = 0; i < ss.question_order.length; i++) {
        const it = ss.question_order[i];
        if (it.group) continue;
        ss.current_index = i; renderQuestion();
        if (it.options) {
          await answer(it, (it.correct + 1) % it.options.length);
          const nut = [...document.querySelectorAll(".choice")];
          out.push({ kind: it.kind, co: nut.filter(b => (b.querySelector(".ch-nghia")?.textContent || "").trim()).length,
                     tong: nut.length, pa: nut.map(b => b.textContent.trim()).join(" | ") });
        } else {
          await answerTyped(it, "zzzz");
          out.push({ kind: it.kind, dong: document.querySelectorAll("#answer-zone .sense-line").length });
        }
        renderQuestion = () => {}; if (window._reviewProceed) window._reviewProceed(); renderQuestion = goc;
        answering = false;
      }
      return out;
    }`;
  const TU_F1 = [["f1a", "attack", "verb", "tấn công", "The army attacked the city.", "attacked", 1],
    ["f1b", "defend", "verb", "phòng thủ", "They defend the city.", "defend", 1],
    ["f1c", "retreat", "verb", "rút lui", "Troops retreat now.", "retreat", 1],
    ["f1d", "hide", "verb", "trốn", "They hide well.", "hide", 1],
    ["f1e", "corner", "noun", "góc", "A corner of the room.", "corner", 1],
    // bậc 5 tới hạn = kiểm tra cuối → web ưu tiên dạng TỰ GÕ: chắc chắn có một câu gõ
    ["f1f", "arid", "adjective", "khô cằn", "An arid land.", "arid", 5],
    // đang học nhưng CHƯA tới hạn: buổi ôn chỉ có chúng ở danh mục gọn (chưa nạp nghĩa)
    // → làm phương án nhiễu thì phải được nạp nghĩa
    ["f1g", "adapt", "verb", "thích nghi", "Animals adapt fast.", "adapt", 3, 10],
    ["f1h", "reduce", "verb", "giảm", "They reduce costs.", "reduce", 3, 10],
    // loadDueBuckets chỉ nạp nghĩa cho nhúm 24 từ (TOI_THIEU_NHIEU) → cần danh mục lớn hơn
    // thế thì mới có phương án nhiễu "gọn" thật như ở kho của thầy
    ...Array.from({ length: 60 }, (_, i) => ["f1n" + i, "noise" + i + "x", "noun", "nghĩa nhiễu " + i, null, null, 3, 10])];
  const xetSaiHet = (ds_, nhan) => {
    const loi = [];
    ds_.forEach(x => {
      if (x.tong != null && x.co !== x.tong) loi.push(`${nhan} ${x.kind}: ${x.co}/${x.tong} phương án có nghĩa (${x.pa})`);
      if (x.dong != null && !x.dong) loi.push(`${nhan} ${x.kind}: gõ sai mà 0 dòng nghĩa`);
    });
    return loi;
  };

  await check("F1 · R3#1 §4.5g: sai câu ÔN TẬP (luồng thật) → nghĩa đủ 4 phương án, dạng gõ có dòng nghĩa", () => khoF1(TU_F1, async P => {
    const r = JSON.parse(await P.win.eval(`(async function(){ ${SAI_HET_F1}
      curBuckets = null; const bk = await layBuckets();
      const muc = ["od2", "od1", "today"].find(k => (bk[k] || []).length);
      if (!muc) return JSON.stringify({ loi: "không có mục ôn nào" });
      const r = await startReviewBucket(student, muc, bk, true);
      if (!r || !r.session) return JSON.stringify({ loi: "không mở được buổi ôn: " + JSON.stringify(r) });
      return JSON.stringify({ ds: await saiHet(r.session) });
    })()`));
    if (r.loi) return r.loi;
    if (!r.ds.some(x => x.tong != null)) return "buổi ôn không có câu trắc nghiệm nào để thử";
    if (!r.ds.some(x => x.dong != null)) return "buổi ôn không có câu gõ nào để thử";
    const loi = xetSaiHet(r.ds, "ôn");
    return loi.length ? loi.join(" ;; ") : true;
  }));

  await check("F1 · R3#1 §4.5g: sai BÀI TẬP trong bộ (điền từ dạng chia · gõ nghĩa) → vẫn đủ nghĩa", () => khoF1(TU_F1, async P => {
    const r = JSON.parse(await P.win.eval(`(async function(){ ${SAI_HET_F1}
      const out = [];
      for (const dang of ["cloze_mc", "meaning_mc", "meaning_type"]) {
        curBundle = await loadSetBundle(student.id, "setF1");
        const x = await startExerciseSession(student.id, "setF1", dang);
        if (!x || !x.session) return JSON.stringify({ loi: dang + ": không mở được bài tập " + JSON.stringify(x) });
        out.push(...await saiHet(x.session));
      }
      return JSON.stringify({ ds: out });
    })()`));
    if (r.loi) return r.loi;
    // phương án "attacked" (dạng chia, đúng chữ trong câu) cũng phải có nghĩa
    const coChia = r.ds.some(x => /attacked/i.test(x.pa || ""));
    if (!coChia) return "không có câu điền từ nào mang phương án dạng chia — phép thử không đo được";
    const loi = xetSaiHet(r.ds, "bài tập");
    return loi.length ? loi.join(" ;; ") : true;
  }));

  await check("F1 · R3#2: bài tập trong bộ — câu điền từ đúng quá mốc 7 ngày được DÙNG LẠI, chưa quá thì chưa", () => khoF1(TU_F1.slice(0, 5), async P => {
    // Luồng thật: em làm ĐÚNG hết lượt điền từ, rồi thời gian trôi (dời lượt trả lời và
    // ngày phiên về quá khứ), em mở lại đúng dạng ấy.
    const lamDungHet = () => P.win.eval(`(async function(){
      const x = await startExerciseSession(student.id, "setF1", "cloze_mc");
      const ss = x.session;
      while (ss.status !== "completed" && ss.current_index < ss.question_order.length)
        await submitAnswer(student.id, ss, ss.question_order[ss.current_index], "correct");
      return ss.question_order.length;
    })()`);
    const loi = [];
    const n = await lamDungHet();
    if (n !== 5) return "lượt đầu không đủ 5 câu: " + n;
    const cfg = await P.win.eval(`loadConfig()`);
    const nReuse = cfg.reuse_correct_after_days;
    let lui = 0;
    for (const [tuoi, mongDoi] of [[nReuse - 4, "empty"], [nReuse + 3, 5]]) {
      const d = tuoi - lui; lui = tuoi;
      DB.question_attempts.filter(a => a.student_id === "sF1").forEach(a => {
        a.answered_at = new Date(Date.parse(a.answered_at) - d * 864e5).toISOString(); });
      DB.study_sessions.filter(x => x.student_id === "sF1").forEach(x => { x.session_date = ds(-tuoi); });
      const r = JSON.parse(await P.win.eval(`(async function(){
        bustQueryCache(); xoaCacheBoThay();
        const x = await startExerciseSession(student.id, "setF1", "cloze_mc");
        return JSON.stringify(x.empty ? "empty" : x.locked ? "locked" : x.session.question_order.length);
      })()`));
      if (r !== mongDoi) loi.push(`đúng cách đây ${tuoi} ngày (mốc ${nReuse}): ra ${r}, đúng ra ${mongDoi}`);
    }
    return loi.length ? loi.join(" ;; ") : true;
  }));

  await check("F1 · R1#8/R2#1: kho giả khớp V16 — Bỏ qua từ nợ / từ bậc 0 rồi làm hết thì buổi ĐÓNG", () => khoF1([
    ["f1a", "attack", "verb", "tấn công", null, null, 2],
    ["f1b", "defend", "verb", "phòng thủ", null, null, 2]], async P => {
    // Kho THẬT (V16+) đã đóng được buổi này — phép thử SQL "F1 · R2#1" chứng minh trên
    // Postgres. Kho giả chép bản V15 nên kẹt "đang làm" → mọi mô phỏng chuỗi mất ngày oan.
    // Thứ tự gây hỏng: câu CUỐI là từ thường (kho phân xử), từ Bỏ qua đứng trước.
    // Ghi bằng submitAnswer thật; phiên dựng sẵn chỉ để cố định thứ tự câu.
    DB.vocab_words.push({ id: "f1no", term: "owed", phonetic: null, set_id: "setF1", created_at: iso(-60) });
    DB.vocab_words.push({ id: "f1x0", term: "unseen", phonetic: null, set_id: "setF1", created_at: iso(-60) });
    DB.srs_states.push({ id: "rf1no", student_id: "sF1", word_id: "f1no", stage: 1, correct_days: 0, lapses: 0,
      is_retired: false, self_retired: false, auto_qua_han: true, next_review_date: ds(-2), last_result_date: null });
    const loi = [];
    for (const [ten, kind, set, mode, tuBoQua] of [["buổi ôn · từ nợ bộ trễ hạn", "daily_review", null, "od2", "f1no"],
                                                   ["bài tập · từ bậc 0", "exercise", "setF1", "meaning_mc", "f1x0"]]) {
      const sid = "ssF1_" + kind;
      DB.study_sessions.push({ id: sid, student_id: "sF1", kind, set_id: set, mode, round_no: 1, session_date: ds(0),
        question_order: [{ word_id: tuBoQua, kind: "meaning_mc", question_id: null },
                         { word_id: "f1a", kind: "meaning_mc", question_id: null }],
        current_index: 0, status: "in_progress", state: {}, created_at: iso(0) });
      const r = JSON.parse(await P.win.eval(`(async function(){
        const ss = { ...DB_PHIEN("${sid}") };
        await submitAnswer(student.id, ss, ss.question_order[0], "skipped");
        const kq = await submitAnswer(student.id, ss, ss.question_order[1], "correct");
        return JSON.stringify({ done: kq.done, conThieu: kq.conThieu });
      })()`));
      const st = DB.study_sessions.find(x => x.id === sid).status;
      const dongBoQua = DB.question_attempts.find(a => a.session_id === sid && a.word_id === tuBoQua);
      if (!dongBoQua || dongBoQua.item_index != null) loi.push(`${ten}: dòng Bỏ qua không còn là dòng không số ô — cảnh thử đã đổi`);
      if (!r.done || st !== "completed") loi.push(`${ten}: làm hết mà buổi ${st} (done=${r.done}, thiếu ${JSON.stringify(r.conThieu)})`);
    }
    return loi.length ? loi.join(" ;; ") : true;
  }));

  // ============================================================
  // SỬA F2 — SỐ LIỆU HAI TRANG (09/12/2026)
  // docs/ra-soat/2026-12-09-ra-soat-chuoi-so-lieu.md (R2) · -lich-on.md (R1) · -cham-phien.md (R3)
  // Khối riêng để dễ gộp với đợt F1 chạy song song.
  // ============================================================
  // Chờ mọi phép thử async phía trên xong hẳn: chúng sửa chung kho giả rồi cắt lại
  // (`DB.x.length = truoc`) — chạy chồng là dòng của khối này bị cắt mất giữa chừng.
  await Promise.all(pending);
  // Trang SẠCH riêng cho khối này: S/A phía trên đã bị nhiều phép thử ghi đè hàm
  // (vd loadDueBuckets, getStudentActivity giả) và không trả lại.
  const F = loadPage("hoc-sinh.html"), FA = loadPage("admin.html");
  await wait(400);
  const boDem = () => F.win.eval(`bustQueryCache(); xoaCacheBoThay(); xoaDemTuGon();`);
  const chayF = id => F.win.eval(`(async function(){
    const bk = await loadDueBuckets({ id: ${JSON.stringify(id)}, class_id: null });
    const gom = k => (bk[k] || []).map(w => w.id);
    return JSON.stringify({ od2: gom("od2"), od1: gom("od1"), today: gom("today"), hoanLai: gom("hoanLai") });
  })()`).then(JSON.parse);
  // Dựng một em + một bộ N từ giao riêng, hạn `han` (số ngày so với hôm nay). Trả hàm dọn.
  function dungEmF(id, soTu, han, dsSrs = []) {
    const truoc = {}; ["srs_states", "vocab_words", "vocab_sets", "vocab_set_assignments", "study_sessions", "question_attempts"]
      .forEach(k => truoc[k] = DB[k].length);
    DB.vocab_sets.push({ id: "set" + id, title: "Bộ " + id, group_id: "g1", is_published: true, sort_order: 90, description: "" });
    for (let i = 1; i <= soTu; i++)
      DB.vocab_words.push({ id: id + "w" + i, term: id + "t" + i, set_id: "set" + id, created_at: dsRV(-30) });
    DB.vocab_set_assignments.push({ id: "asg" + id, set_id: "set" + id, class_id: null,
      student_id: id, deadline: han == null ? null : dsRV(han), deadline_done: false });
    dsSrs.forEach((r, i) => DB.srs_states.push({ id: id + "srs" + i, student_id: id, ...r }));
    boDem();
    return () => { Object.entries(truoc).forEach(([k, n]) => DB[k].length = n); boDem(); };
  }

  await check("F2 · R1#3: thầy bấm 'Đã xong'/dời hạn — từ nợ chưa trả lời vẫn ở Ôn hôm nay, không rơi Quá hạn 1/2", async () => {
    // Em mở web lúc bộ quá hạn → máy ép bậc 1 + cờ nợ. Thầy bấm "Đã xong — thôi nhắc":
    // bộ thôi quá hạn. Luật 6a-3b: từ nợ vẫn ở "hôm nay" mỗi ngày tới khi em trả lời.
    const don = dungEmF("sF3", 7, -5);
    try {
      await chayF("sF3");
      const cua = () => DB.srs_states.filter(x => x.student_id === "sF3");
      if (cua().length !== 7) return `máy chỉ ép ${cua().length}/7 từ — dựng sai cảnh`;
      DB.vocab_set_assignments.find(a => a.id === "asgsF3").deadline_done = true;
      const loi = [];
      for (const lui of [1, 2]) {
        // hẹn của dòng ép = ngày máy ép; lùi 1/2 ngày = em mở lại web hôm sau / hôm sau nữa
        cua().forEach(x => { x.next_review_date = dsRV(-lui); });
        boDem();
        const o = await chayF("sF3");
        if (o.od1.length || o.od2.length) loi.push(`+${lui} ngày: ${o.od1.length} từ ở QH1, ${o.od2.length} từ ở QH2`);
        if (o.today.length + o.hoanLai.length !== 7) loi.push(`+${lui} ngày: hôm nay chỉ có ${o.today.length}/7`);
        const tong = FA.win.eval(`chiaTuTheoTran(${JSON.stringify(cua())}, todayStr()).tong`);
        if (tong !== 7) loi.push(`+${lui} ngày: trang thầy đếm hôm nay ${tong}/7`);
      }
      // nút "bỏ qua 1 tuần" của thầy (hẹn ở tương lai) vẫn phải có tác dụng
      cua().forEach(x => { x.next_review_date = dsRV(7); });
      boDem();
      const o = await chayF("sF3");
      if (o.today.length + o.od1.length + o.od2.length + o.hoanLai.length) loi.push("hẹn tuần sau mà từ vẫn bị kéo vào bài ôn");
      return loi.length ? loi.join(" · ") : true;
    } finally { don(); }
  });

  await check("F2 · R1#5: em vắng chưa mở web — bảng Tồn đọng của thầy đếm ĐÚNG như em sẽ thấy", async () => {
    // Bộ 60 từ quá hạn 3 ngày, em chưa mở web từ lúc quá hạn → chưa có dòng srs nào
    // (máy chỉ ép bậc 1 khi em mở web). Em mở ra: 50 hôm nay + 10 chờ tới lượt.
    const don = dungEmF("sF6", 60, -3);
    try {
      DB.students.push({ id: "sF6", display_name: "Em vắng F6", class_id: null, is_active: true });
      const thay = FA.win.eval(`JSON.stringify(tinhTonDong(${JSON.stringify(DB.srs_states)},
        ${JSON.stringify(DB.students.filter(x => x.id === "sF6"))}, ${JSON.stringify(DB.vocab_words)},
        ${JSON.stringify(DB.vocab_sets)}, ${JSON.stringify(DB.vocab_set_assignments)}))`);
      const t = JSON.parse(thay).ems.find(e => e.sid === "sF6");
      if (DB.srs_states.some(x => x.student_id === "sF6")) return "bảng của thầy GHI kho — chỉ được đếm";
      const em = await chayF("sF6");
      if (em.hoanLai.length !== 10) return `dựng sai cảnh: em thấy ${em.hoanLai.length} chờ tới lượt`;
      if (!t) return `thầy thấy tồn đọng 0, em mở ra ${em.today.length} hôm nay + ${em.hoanLai.length} chờ`;
      if (t.n !== em.hoanLai.length) return `thầy đếm ${t.n} từ chờ, em thấy ${em.hoanLai.length}`;
      return true;
    } finally { DB.students.splice(DB.students.findIndex(x => x.id === "sF6"), 1); don(); }
  });

  // Dấu ngày (flow/visit) cho một em, `kieu(i)` cho ngày lùi i. Trả hàm dọn.
  function dauNgayF(id, soNgay, kieu) {
    const n0 = DB.study_sessions.length;
    for (let i = 0; i < soNgay; i++) {
      const k = kieu(i); if (!k) continue;
      DB.study_sessions.push({ id: id + "d" + i, student_id: id, kind: k, status: "in_progress", session_date: dsRV(-i) });
    }
    const bo = () => { F.win.eval("bustQueryCache()"); FA.win.eval("bustQueryCache()"); };
    bo();
    return () => { DB.study_sessions.length = n0; bo(); };
  }
  await check("F2 · R2#9: chuỗi 120 ngày (có ngày rảnh xen) KHÔNG bị cắt còn ~94", async () => {
    // Ngày rảnh từng chỉ đọc 91 ngày gần nhất, còn dấu flow đọc từ đầu → ngày rảnh cũ
    // hơn 91 ngày biến mất, chuỗi đứt ở đó.
    const don = dauNgayF("sF9", 120, i => i % 7 === 3 ? "visit" : "flow");
    try {
      const st = await F.win.eval(`getStudentActivity("sF9").then(a => a.streak)`);
      return st === 120 ? true : `chuỗi thật 120 ngày, trang chủ ra ${st}`;
    } finally { don(); }
  });
  await check("F2 · R2#2: ô 'Đạt chuỗi' của biểu đồ (7/14 ngày) và bản in = chuỗi trang chủ", async () => {
    // Em giữ chuỗi 21 ngày. Biểu đồ 14 ngày từng ghi 14, khung 7 ngày + bản in gửi
    // phụ huynh ghi 7 — vì đếm trong khung đang xem thay vì hỏi getStudentActivity.
    const don = dauNgayF("sF2", 21, () => "flow");
    const nS = DB.students.length;
    DB.students.push({ id: "sF2", display_name: "Em chuỗi F2", username: "sF2", class_id: "c1", is_active: true });
    try {
      FA.win.eval(`bustQueryCache(); document.body.insertAdjacentHTML("beforeend", '<div id="f2-chart"></div>')`);
      const that = await FA.win.eval(`getStudentActivity("sF2").then(a => a.streak)`);
      if (that !== 21) return `dựng sai cảnh: getStudentActivity ra ${that}`;
      const loi = [];
      for (const k of ["7", "14"]) {
        await FA.win.eval(`mountActivity("f2-chart", "sF2", { tuDangHoc: 30, key: "${k}" })`);
        const v = layChiSo(FA.win.document.getElementById("f2-chart").innerHTML, "Đạt chuỗi");
        if (v !== "21") loi.push(`biểu đồ ${k} ngày ghi ${v}`);
      }
      // trang em: ô "Chuỗi ngày học" và biểu đồ ngay dưới cùng một số
      F.win.eval(`document.body.insertAdjacentHTML("beforeend", '<div id="f2-chart"></div>')`);
      await F.win.eval(`mountActivity("f2-chart", "sF2", { tuDangHoc: 30, key: "14" })`);
      const vEm = layChiSo(F.win.document.getElementById("f2-chart").innerHTML, "Đạt chuỗi");
      if (vEm !== "21") loi.push(`trang em: biểu đồ ghi ${vEm}`);
      await FA.win.eval(`loadProgressData(true)`);
      const o = await FA.win.eval(`dungBaoCao([pgStudents.find(x => x.id === "sF2")], 7)`);
      const vIn = o.querySelector('[data-k="chuoi"] b')?.textContent.trim();
      if (vIn !== "21") loi.push(`bản in 7 ngày ghi ${vIn}`);
      return loi.length ? loi.join(" · ") : true;
    } finally { DB.students.length = nS; don(); }
  });

  await check("F2 · R2#10: em nghỉ đúng những ngày rảnh — Tổng quan / Tiến độ KHÔNG gọi là im ắng (như báo cáo tuần)", async () => {
    // Em làm bài 4 ngày trước, ba ngày sau đó đều là ngày rảnh (kho không giao gì).
    // Báo cáo tuần trừ ngày rảnh → không im ắng; Tổng quan + Tiến độ từng không trừ
    // → "Em im ắng" cùng một em, hai màn nói hai điều.
    const nS = DB.students.length, nA = DB.question_attempts.length;
    DB.students.push({ id: "sF4", display_name: "Em rảnh F4", username: "sF4", class_id: "c1", is_active: true });
    const luc = new Date(Date.parse(dsRV(-4) + "T12:00:00Z")).toISOString();
    for (let k = 0; k < 12; k++)
      DB.question_attempts.push({ id: "f4a" + k, student_id: "sF4", session_id: "x", word_id: "w1", question_id: null,
        exercise_kind: "meaning_mc", result: "correct", is_first_of_day: k === 0, answered_at: luc });
    const don = dauNgayF("sF4", 4, i => i >= 1 && i <= 3 ? "visit" : null);
    const imAng = async () => {
      FA.win.eval("bustQueryCache()");
      await FA.win.eval("_loadOverviewThat()");
      await FA.win.eval("loadProgressData()");
      const tq = FA.win.eval("ovCache.tom.quiet");
      const td = +[...FA.win.document.querySelectorAll("#pg-alltiles .tile")]
        .find(t => /Im ắng/.test(t.textContent)).querySelector(".t-val").textContent;
      const dsIm = await FA.win.eval(`moDsHocSinh("im-ang").then(() => document.body.innerHTML.includes("Em rảnh F4"))`);
      return { tq, td, dsIm };
    };
    try {
      const co = await imAng();
      // bỏ ngày rảnh đi → em im ắng thật: mọi ô phải tăng đúng 1
      DB.study_sessions = DB.study_sessions.filter(x => x.student_id !== "sF4");
      const khong = await imAng();
      const loi = [];
      if (khong.tq !== co.tq + 1) loi.push(`Tổng quan 'Em im ắng': có ngày rảnh ${co.tq}, không có ${khong.tq}`);
      if (khong.td !== co.td + 1) loi.push(`Tiến độ 'Im ắng ≥ 3 ngày': có ngày rảnh ${co.td}, không có ${khong.td}`);
      if (co.dsIm) loi.push("danh sách 'Im ắng từ 3 ngày' vẫn gọi tên em nghỉ đúng ngày rảnh");
      if (!khong.dsIm) loi.push("dựng sai cảnh: bỏ ngày rảnh mà em không vào danh sách im ắng");
      return loi.length ? loi.join(" · ") : true;
    } finally {
      DB.students.length = nS; DB.question_attempts.length = nA; don();
      FA.win.eval("bustQueryCache()");
    }
  });
  check("F2 · R3#11: KHO-THAT.md §0/§4 không cắm cứng số bản kho (trái §8)", () => {
    const kho = fs.readFileSync(path.join(APP, "..", "KHO-THAT.md"), "utf8");
    const cu = kho.split("\n").filter(d => /phien_ban_ghi_luot/.test(d) && /\b1\d\b|V19 CHƯA/.test(d));
    return cu.length ? "còn: " + cu.map(d => d.trim()).join(" | ") : true;
  });

  await check("F2 · R2#3: phần 'chờ tới lượt' (vượt trần 50) KHÔNG bị gọi là 'cần ôn hôm nay' / 'bỏ quên'", async () => {
    // 62 từ đến hạn, trần 50. Hôm nay em làm hết 50 từ (có dấu flow) — 12 từ còn lại
    // em không làm được hôm nay. Trang Tiến độ của em từng ghi "Cần ôn hôm nay 12 — vào
    // mục Ôn tập nhé", trang thầy "hôm nay em cần ôn"; sáng hôm sau gọi chúng là "bỏ quên".
    const id = "sF23", luc = new Date().toISOString(), nS = DB.students.length;
    const tu = i => id + "w" + i;
    const mucDau = (homNay) => {
      // homNay=true: tối nay vừa xong ôn · false: sáng hôm sau (đã xong ôn HÔM QUA)
      const lam = homNay ? dsRV(0) : dsRV(-1);
      const srs = [];
      for (let i = 1; i <= 62; i++) srs.push(i <= 50
        ? { word_id: tu(i), stage: 3, correct_days: 3, lapses: 0, is_retired: false, self_retired: false,
            next_review_date: dsRV(homNay ? 3 : 2), last_result_date: lam }
        // 12 từ chờ là từ MẠNH nhất (máy xếp yếu trước rồi mới cắt trần)
        : { word_id: tu(i), stage: 4, correct_days: 5, lapses: 0, is_retired: false, self_retired: false,
            next_review_date: lam, last_result_date: dsRV(-9) });
      const don = dungEmF(id, 62, null, srs);
      DB.study_sessions.push({ id: id + "flow", student_id: id, kind: "flow", status: "in_progress", session_date: lam });
      if (homNay) {
        DB.study_sessions.push({ id: id + "on", student_id: id, kind: "daily_review", mode: "today", status: "completed",
          session_date: lam, current_index: 50, created_at: luc, state: {},
          question_order: Array.from({ length: 50 }, (_, k) => ({ word_id: tu(k + 1) })) });
        for (let i = 1; i <= 50; i++)
          DB.question_attempts.push({ id: id + "a" + i, student_id: id, session_id: id + "on", word_id: tu(i), question_id: null,
            exercise_kind: "meaning_mc", result: "correct", is_first_of_day: true, answered_at: luc });
      }
      F.win.eval("bustQueryCache(); curBuckets = null;"); FA.win.eval("bustQueryCache()");
      return don;
    };
    const xem = async () => {
      await F.win.eval("_showMyProgressThat()");
      const oEm = [...F.win.document.querySelectorAll("#pg-tiles .tile")].find(t => /Cần ôn/.test(t.textContent));
      await FA.win.eval("loadProgressData()");
      await FA.win.eval(`openStudentProgress("${id}")`);
      const tThay = [...FA.win.document.querySelectorAll("#dt-tiles .tile")];
      const o = re => tThay.find(t => re.test(t.textContent));
      return { em: oEm?.textContent.replace(/\s+/g, " ").trim(), denHan: o(/đến hạn/)?.textContent.replace(/\s+/g, " ").trim(),
               quaHan: o(/quá hạn/), };
    };
    // không lớp: lớp c1 của bộ dữ liệu mẫu có bộ quá hạn, sẽ kéo thêm từ nợ vào cảnh
    const svCu = JSON.parse(F.win.eval("JSON.stringify([student.id, student.class_id ?? null])"));
    DB.students.push({ id, display_name: "Em trần F23", username: id, class_id: null, is_active: true });
    F.win.eval(`student.id = "${id}"; student.class_id = null;`);
    const loi = [];
    try {
      let don = mucDau(true);
      try {
        const v = await xem();
        if (/Ôn tập nhé/.test(v.em) || !/chờ tới lượt/.test(v.em)) loi.push(`tối nay, trang em: "${v.em}"`);
        if (/hôm nay em cần ôn/.test(v.denHan) || !/chờ tới lượt/.test(v.denHan)) loi.push(`tối nay, trang thầy: "${v.denHan}"`);
      } finally { don(); }
      don = mucDau(false);
      try {
        const v = await xem();
        if (!/\d+ từ quá hạn trong bài hôm nay/.test(v.em)) loi.push(`sáng mai, trang em: "${v.em}"`);
        const qh = v.quaHan?.textContent.replace(/\s+/g, " ").trim();
        if (/\bred\b/.test(v.quaHan?.className || "") || !/chờ tới lượt/.test(qh)) loi.push(`sáng mai, trang thầy ô quá hạn đỏ/thiếu 'chờ tới lượt': "${qh}"`);
      } finally { don(); }
      return loi.length ? loi.join(" · ") : true;
    } finally {
      F.win.eval(`student.id = ${JSON.stringify(svCu[0])}; student.class_id = ${JSON.stringify(svCu[1])}; curBuckets = null; bustQueryCache();`);
      DB.students.length = nS;
    }
  });

  // ============================================================
  // NÂNG CẤP G1 — PHÍA HỌC SINH (10/12/2026). PG: "Nâng cấp hết đi".
  // R2#5/R3#3 lượt Bỏ qua ≥ 80% không giữ chuỗi · R3#4 mốc 10 câu chỉ đếm câu trả lời thật
  // R1#1 luyện sớm không đổi lịch ôn · R2#7 câu "còn thiếu gì để giữ chuỗi" · R1#4 rải ngày hẹn ±1
  // Chạy trên trang F (nạp riêng): trang S đã bị các phép trước thay reviewBucketStatus /
  // getStudentActivity bằng bản giả mà không trả lại.
  // ============================================================
  await check("G1 R2#5/R3#3: lượt ôn ≥ 80% Bỏ qua không giữ chuỗi; có lượt làm thật thì giữ", async () => {
    const ngay = ds(0), t = new Date().toISOString();
    const nS = DB.study_sessions.length, nA = DB.question_attempts.length;
    const them = (sid, kq) => kq.forEach((r, i) => DB.question_attempts.push({ id: "g1a" + sid + i,
      student_id: "sG1", session_id: sid, word_id: "wG" + i, result: r, answered_at: t, exercise_kind: "review" }));
    const phien = id => DB.study_sessions.push({ id, student_id: "sG1", kind: "daily_review", mode: "od1",
      round_no: 1, status: "completed", session_date: ngay, created_at: t, question_order: [], current_index: 0, state: { bucket: "od1" } });
    try {
      phien("g1s1"); them("g1s1", ["skipped", "skipped", "skipped", "skipped", "wrong"]);   // 80% Bỏ qua
      const hoi = () => F.win.eval(`(async function(){ bustQueryCache();
        const st = await reviewBucketStatus("sG1");
        const bk = { od2: [], od1: [0,1,2,3,4].map(i => ({ id: "wG" + i })), today: [] };
        return JSON.stringify({ chuoi: xongFlowBatBuoc(bk, st), xong: xongBatBuoc("od1", bk, st),
                                loi: typeof loiGiuChuoi === "function" ? loiGiuChuoi(bk, st, false) : "" }); })()`).then(JSON.parse);
      const a = await hoi();
      if (a.chuoi !== false) return "lượt 80% Bỏ qua vẫn được tính cho chuỗi";
      if (a.xong !== false) return "lượt Bỏ qua mà mục đã 'xong' — em không mở được lượt làm thật";
      if (!/từ em bỏ qua/.test(a.loi)) return "câu giữ chuỗi không nói vì sao: " + a.loi;
      phien("g1s2"); them("g1s2", ["wrong", "correct", "skipped", "correct", "wrong"]);  // làm thật
      const b = await hoi();
      return b.chuoi === true ? true : "có lượt làm thật mà vẫn không giữ chuỗi";
    } finally {
      DB.study_sessions.length = nS; DB.question_attempts.length = nA;
      await F.win.eval(`bustQueryCache()`);
    }
  });
  await check("G1 R3#4: mốc 10 câu chỉ đếm câu trả lời thật — 12 câu Bỏ qua không phải 'có học' (em + thầy)", async () => {
    const nA = DB.question_attempts.length, t = new Date().toISOString();
    for (let i = 0; i < 12; i++) DB.question_attempts.push({ id: "g1b" + i, student_id: "sG1b", word_id: "w1",
      result: i < 3 ? "correct" : "skipped", answered_at: t, exercise_kind: "review" });
    try {
      const o = JSON.parse(await F.win.eval(`(async function(){ bustQueryCache();
        const act = await getStudentActivity("sG1b");
        const ser = await activitySeries("sG1b", 7);
        return JSON.stringify({ em: act.byDay[todayStr()] || 0, hoc: ser.hoc[ser.hoc.length - 1],
          gom: cauTinhNgayHoc({ tong: 12, bo_qua: 9 }), cu: cauTinhNgayHoc({ tong: 12 }) }); })()`));
      if (o.em !== 3) return "trang em đếm cả câu Bỏ qua: " + o.em;
      if (o.hoc !== 3) return "biểu đồ (trang thầy dùng chung) đếm cả câu Bỏ qua: " + o.hoc;
      if (o.gom !== 3 || o.cu !== 12) return "cauTinhNgayHoc sai: " + o.gom + "/" + o.cu;
      return true;
    } finally { DB.question_attempts.length = nA; await F.win.eval(`bustQueryCache()`); }
  });
  check("G1 R1#1: sai khi luyện sớm (chưa tới hạn) không đổi lịch ôn; tới hạn / tụt tạm vẫn luật cũ", () => {
    const o = JSON.parse(F.win.eval(`(function(){
      const cfg = { srs_intervals: [1,3,7,14,30], lapse_threshold: 2, lapse_interval_factor: 0.7 };
      const som = { word_id: "wX", stage: 3, lapses: 0, correct_days: 3, next_review_date: addDaysStr(5) };
      const han = { ...som, next_review_date: todayStr() };
      const tut = { ...som, stage: 2, recover_stage: 3, next_review_date: addDaysStr(1) };
      return JSON.stringify({ som: applyFirstOfDay(cfg, som, false), han: applyFirstOfDay(cfg, han, false),
        tut: applyFirstOfDay(cfg, tut, false), somDung: applyFirstOfDay(cfg, som, true), hen: addDaysStr(5) });
    })()`));
    if (o.som.stage !== 3 || o.som.lapses !== 0 || o.som.next_review_date !== o.hen)
      return `luyện sớm sai mà lịch đổi: bậc ${o.som.stage}, quên ${o.som.lapses}, hẹn ${o.som.next_review_date}`;
    if (o.somDung.stage !== 3 || o.somDung.next_review_date !== o.hen) return "luyện sớm đúng mà lịch đổi";
    if (o.han.stage !== 2 || o.han.lapses !== 1) return "từ đã tới hạn sai mà không tụt như cũ";
    if (o.tut.stage !== 1) return "từ đang tụt tạm sai mà không tụt như cũ";
    return true;
  });
  check("G1 R1#4: rải ngày hẹn ±1 theo mã từ — bậc ≥ 3 rải ≥ 3 ngày, cố định; bậc 1–2 và từ nợ không rải", () => {
    const o = JSON.parse(F.win.eval(`(function(){
      const cfg = { srs_intervals: [1,3,7,14,30], lapse_threshold: 2, lapse_interval_factor: 0.7 };
      const hen = st => daysBetweenStr(todayStr(), applyFirstOfDay(cfg, st, true).next_review_date);
      const b3 = [], b2 = [], no = [];
      for (let i = 0; i < 30; i++) {
        b3.push(hen({ word_id: "wr" + i, stage: 2, lapses: 0, next_review_date: todayStr() }));
        b2.push(hen({ word_id: "wr" + i, stage: 1, lapses: 0, next_review_date: todayStr() }));
        no.push(hen({ word_id: "wr" + i, stage: 3, lapses: 0, next_review_date: todayStr(), auto_qua_han: true }));
      }
      const lai = hen({ word_id: "wr7", stage: 2, lapses: 0, next_review_date: todayStr() });
      return JSON.stringify({ b3, b2, no, lai });
    })()`));
    const khac = new Set(o.b3);
    if (khac.size < 3) return "bậc 3 chưa rải đủ 3 ngày: " + [...khac];
    if (o.b3.some(d => Math.abs(d - 7) > 1)) return "có từ lệch quá 1 ngày: " + o.b3;
    if (o.lai !== o.b3[7]) return "cùng một từ mà hai lần ra hai ngày — không cố định";
    if (o.b2.some(d => d !== 3)) return "bậc 2 bị rải: " + o.b2;
    if (o.no.some(d => d !== 14)) return "từ nợ bị rải: " + o.no;
    return true;
  });
  check("G1 R2#7: câu giữ chuỗi nói rõ còn thiếu gì, và hiện trong khối Hôm nay", () => {
    const o = JSON.parse(F.win.eval(`(function(){
      const st = { inProg: {}, done: {}, wrong: {}, daTraLoi: {}, luotBoQua: {} };
      const bk = { od2: [], od1: [], today: [1,2,3,4,5,6].map(i => ({ id: "t" + i })) };
      const r = { con: loiGiuChuoi(bk, st, false), co: loiGiuChuoi(bk, st, true),
                  ranh: loiGiuChuoi({ od2: [], od1: [], today: [] }, st, false) };
      veMucTieu({ need: 6, doneW: 0, soMuc: 1, chuoi: r.con });
      r.dong = document.querySelector("#goal-card .goal-chuoi")?.textContent || "";
      return JSON.stringify(r); })()`));
    // B3 20/12 (PG duyệt): câu rút còn "Ôn xong là giữ chuỗi 🔥" — số từ đã ở nút ngay dưới
    if (!/^Ôn xong là giữ chuỗi/.test(o.con)) return "còn việc mà câu chuỗi: " + o.con;
    if (!/đã giữ/.test(o.co)) return "đã giữ mà không nói: " + o.co;
    if (!/không có bài ôn/.test(o.ranh)) return "ngày rảnh: " + o.ranh;
    return o.dong.includes("Ôn xong là giữ chuỗi") ? true : "khối Hôm nay không hiện câu: " + o.dong;
  });

  // ============================================================
  // NÂNG CẤP G2 — TRANG THẦY + SQL (10/12/2026, PG: "Nâng cấp hết đi")
  // ============================================================
  await Promise.all(pending);
  check("G2 · L3: 'hay quên' chỉ tính lần quên trong 30 ngày (cột lan_quen_cuoi, V24)", () => {
    const r = F.win.eval(`(() => {
      const cfg = V3_DEFAULTS, hn = todayStr(), cu = addDaysStr(-60), moi = addDaysStr(-5);
      const st = (q, them) => ({ stage: 3, correct_days: 4, lapses: 2, next_review_date: hn, ...(q === undefined ? {} : { lan_quen_cuoi: q }), ...them });
      return JSON.stringify({
        dungCu:  applyFirstOfDay(cfg, st(cu), true).next_review_date,
        dungMoi: applyFirstOfDay(cfg, st(moi), true).next_review_date,
        dungV23: applyFirstOfDay(cfg, st(undefined), true).next_review_date,
        dungNull: applyFirstOfDay(cfg, st(null), true).next_review_date,
        saiCu:   applyFirstOfDay(cfg, st(cu), false),
        saiMoi:  applyFirstOfDay(cfg, st(moi), false).lapses,
        saiV23:  applyFirstOfDay(cfg, st(undefined), false),
        kyCu:  needsExtraDrill({ _srs: st(cu) }, cfg), kyMoi: needsExtraDrill({ _srs: st(moi) }, cfg),
        guiCo: dungSrsMoi(applyFirstOfDay(cfg, st(cu), false)).lan_quen_cuoi,
        guiKhong: "lan_quen_cuoi" in dungSrsMoi(applyFirstOfDay(cfg, st(undefined), false)),
        d14: addDaysStr(14), d10: addDaysStr(10), hn });
    })()`);
    const o = JSON.parse(r), loi = [];
    if (o.dungCu !== o.d14) loi.push(`quên 60 ngày trước, đúng ở bậc 3→4: hẹn ${o.dungCu}, phải ${o.d14} (không ×0.7)`);
    if (o.dungNull !== o.d14) loi.push(`có cột nhưng chưa có ngày quên: hẹn ${o.dungNull}, phải ${o.d14}`);
    if (o.dungMoi !== o.d10) loi.push(`quên 5 ngày trước: hẹn ${o.dungMoi}, phải ${o.d10} (vẫn ×0.7)`);
    if (o.dungV23 !== o.d10) loi.push(`kho chưa V24 phải giữ luật cũ: hẹn ${o.dungV23}, phải ${o.d10}`);
    if (o.saiCu.lapses !== 1 || o.saiCu.lan_quen_cuoi !== o.hn) loi.push(`sai sau 60 ngày: lapses ${o.saiCu.lapses} (phải đếm lại 1), ngày quên ${o.saiCu.lan_quen_cuoi}`);
    if (o.saiMoi !== 3) loi.push(`sai trong 30 ngày: lapses ${o.saiMoi}, phải 3`);
    if (o.saiV23.lapses !== 3 || "lan_quen_cuoi" in o.saiV23) loi.push("kho chưa V24: phải cộng dồn như cũ, không tự thêm cột");
    if (o.kyCu || !o.kyMoi) loi.push(`luyện kỹ 2 câu: quên cũ ${o.kyCu} (phải false), quên mới ${o.kyMoi} (phải true)`);
    if (o.guiCo !== o.hn || o.guiKhong) loi.push("lệnh ghi phải gửi lan_quen_cuoi khi kho có cột, và KHÔNG gửi khi chưa có");
    return loi.length ? loi.join(" · ") : true;
  });
  check("G2 · L3: chuông kho thiếu RIÊNG V24 nói 'không mất kết quả học' (giữ luật cũ)", () => {
    const kt = JSON.parse(F.win.eval("JSON.stringify(khoThieuFile(23))"));
    // V25 (chỉ tốc độ) cũng thiếu: vẫn phải nói "không mất kết quả học"
    if (!kt || kt.thieu.join() !== "V24-MIGRATION-HAY-QUEN-30-NGAY.sql,V25-MIGRATION-TONG-QUAN.sql,V26-MIGRATION-TU-MOI-TRONG-TUAN.sql,V27-MIGRATION-GOM-SO.sql") return "khoThieuFile(23) = " + JSON.stringify(kt);
    if (!kt.chiLuat) return "V24 bị xếp như file làm mất kết quả học";
    const kt18 = JSON.parse(F.win.eval("JSON.stringify(khoThieuFile(17))"));
    return kt18.chiLuat ? "thiếu cả V18 mà vẫn nói 'không mất gì'" : true;
  });

  // Dựng n lượt trả lời cách nhau `giay` giây, kết thúc 1 giờ trước. kq(i) → result.
  const luotG2 = (id, n, giay, kq) => Array.from({ length: n }, (_, i) => ({
    id: id + "lv" + i, student_id: id, session_id: id + "ss", word_id: "w1", question_id: null,
    exercise_kind: "meaning_mc", result: kq(i), is_first_of_day: false,
    answered_at: new Date(Date.now() - 3600e3 - (n - i) * giay * 1000).toISOString() }));
  check("G2 · R2#8/R3#5: cờ 'làm vội' — nhanh+sai hoặc bỏ qua nhiều thì cờ; nhanh mà đúng, hay ít câu thì không", () => {
    const thu = ds => JSON.parse(FA.win.eval(`JSON.stringify(dauLamVoi(${JSON.stringify(ds)}))`));
    const loi = [];
    const voi = thu(luotG2("x", 30, 1.5, i => i % 3 ? "wrong" : "correct"));
    if (!voi?.voi) loi.push("30 câu, 1,5 giây/câu, đúng 33% mà không cờ");
    const gioi = thu(luotG2("x", 30, 1.5, () => "correct"));
    if (!gioi || gioi.voi) loi.push("em giỏi làm nhanh mà đúng hết lại bị cờ");
    const bq = thu(luotG2("x", 30, 8, i => i % 3 ? "correct" : "skipped"));
    if (!bq?.voi) loi.push("bỏ qua 33% mà không cờ");
    const cham = thu(luotG2("x", 30, 8, i => i % 2 ? "correct" : "wrong"));
    if (!cham || cham.voi) loi.push("làm chậm 8 giây, đúng 50% lại bị cờ");
    if (thu(luotG2("x", 12, 1, () => "wrong")) !== null) loi.push("12 câu đã kết luận — phải chờ đủ 20");
    return loi.length ? loi.join(" · ") : true;
  });
  await check("G2 · R2#8: trang một em hiện ô 'Nhịp làm bài' dịu (không đỏ), có chữ 'làm vội' khi em bấm bừa", async () => {
    const id = "sG2v", nS = DB.students.length, nA = DB.question_attempts.length;
    DB.students.push({ id, display_name: "Em vội G2", username: id, class_id: null, is_active: true });
    DB.question_attempts.push(...luotG2(id, 30, 1.2, i => i % 4 ? "wrong" : "correct"));
    const don = dungEmF(id, 3, null);
    try {
      FA.win.eval("bustQueryCache()");
      await FA.win.eval("loadProgressData(true)");
      await FA.win.eval(`openStudentProgress("${id}")`);
      const o = [...FA.win.document.querySelectorAll("#dt-tiles .tile")].find(t => /Nhịp làm bài/.test(t.textContent));
      if (!o) return "không có ô 'Nhịp làm bài'";
      if (/\bred\b/.test(o.className)) return "ô tô đỏ — phải dịu";
      return /làm vội/.test(o.textContent) ? true : "ô không nói 'làm vội': " + o.textContent.replace(/\s+/g, " ").trim();
    } finally { don(); DB.students.length = nS; DB.question_attempts.length = nA; FA.win.eval("bustQueryCache()"); }
  });

  const dongLop = id => FA.win.document.querySelector(`#cls-cards tr[data-stu="${id}"]`)?.textContent.replace(/\s+/g, " ").trim() || "";
  await check("G2 · R2#12: Lớp & HS báo 'trùng tên' khi hai tài khoản cùng họ tên (bỏ dấu, thường hoá)", async () => {
    const nS = DB.students.length;
    DB.students.push(
      { id: "sG2t1", display_name: "Trần Hữu Đạt", username: "trandat", class_id: "c1", is_active: true },
      { id: "sG2t2", display_name: "tran huu  dat ", username: "trandat1234", class_id: "c1", is_active: true },
      { id: "sG2t3", display_name: "Trần Hữu Đức", username: "tranduc", class_id: "c1", is_active: true });
    try {
      FA.win.eval("bustQueryCache()");
      await FA.win.eval("loadClasses()");
      const a = dongLop("sG2t1"), b = dongLop("sG2t2"), c = dongLop("sG2t3"), loi = [];
      if (!/trùng tên với trandat1234/.test(a)) loi.push(`dòng 'Trần Hữu Đạt' không báo trùng: "${a.slice(0, 80)}"`);
      if (!/trùng tên với trandat\b/.test(b)) loi.push("tài khoản thứ hai không báo trùng");
      if (/trùng tên/.test(c)) loi.push("'Trần Hữu Đức' bị báo trùng oan");
      return loi.length ? loi.join(" · ") : true;
    } finally { DB.students.length = nS; FA.win.eval("bustQueryCache()"); }
  });
  await check("G2 · F2 còn lại: Lớp & HS 'im ắng' (nhãn, chip ≥3) TRỪ ngày rảnh như Tổng quan", async () => {
    // Em làm bài 8 ngày trước; 6 ngày sau đó là ngày rảnh → chỉ im ắng 2 ngày.
    const id = "sG2q", nS = DB.students.length, nA = DB.question_attempts.length;
    DB.students.push({ id, display_name: "Em rảnh G2", username: id, class_id: "c1", is_active: true });
    const luc = new Date(Date.parse(dsRV(-8) + "T05:00:00Z")).toISOString();
    for (let k = 0; k < 12; k++)
      DB.question_attempts.push({ id: "g2q" + k, student_id: id, session_id: "x", word_id: "w1", question_id: null,
        exercise_kind: "meaning_mc", result: "correct", is_first_of_day: k === 0, answered_at: luc });
    const xem = async () => {
      FA.win.eval("bustQueryCache()");
      await FA.win.eval("loadClasses()");
      return { dong: dongLop(id), chip: FA.win.document.querySelector("#cls-chips")?.innerHTML || "" };
    };
    const don = dauNgayF(id, 8, i => i >= 1 && i <= 6 ? "visit" : null);
    try {
      const co = await xem();
      DB.study_sessions = DB.study_sessions.filter(x => x.student_id !== id);
      const khong = await xem();
      const loi = [];
      if (!/im ắng 8 ngày/.test(khong.dong)) loi.push(`dựng sai cảnh: không ngày rảnh mà dòng ghi "${khong.dong.slice(-60)}"`);
      if (!/học 8 ngày trước/.test(co.dong) || /im ắng/.test(co.dong) || !/trừ 6 ngày rảnh/.test(co.dong)) loi.push(`có 6 ngày rảnh mà dòng ghi "${co.dong.slice(-70)}"`);
      const im7 = h => (h.match(/(\d+) em im ắng ≥ 3 ngày/) || [0, 0])[1] | 0;
      if (im7(khong.chip) !== im7(co.chip) + 1) loi.push(`chip lớp 'im ắng ≥ 3': có ngày rảnh ${im7(co.chip)}, không có ${im7(khong.chip)}`);
      return loi.length ? loi.join(" · ") : true;
    } finally { don(); DB.students.length = nS; DB.question_attempts.length = nA; FA.win.eval("bustQueryCache()"); }
  });

  await check("G2 · F2 còn lại: phần 'chờ tới lượt' KHÔNG vào 'quá hạn/em' (Tổng quan, Lớp & HS, Tiến độ), báo cáo tuần, nhãn 'bỏ quên' thẻ bộ hai trang", async () => {
    // Sáng nay: hôm qua em làm hết 50 từ (có dấu flow), 12 từ mạnh nhất vượt trần → quá hạn 1 ngày.
    // Đó là phần chờ tới lượt, không phải em bỏ quên. Đối chứng: bỏ dấu flow → 12 từ thành bỏ quên thật.
    const id = "sG2c", nS = DB.students.length, tu = i => id + "w" + i;
    const srs = [];
    for (let i = 1; i <= 62; i++) srs.push(i <= 50
      ? { word_id: tu(i), stage: 3, correct_days: 3, lapses: 0, is_retired: false, self_retired: false,
          next_review_date: dsRV(2), last_result_date: dsRV(-1) }
      : { word_id: tu(i), stage: 4, correct_days: 5, lapses: 0, is_retired: false, self_retired: false,
          next_review_date: dsRV(-1), last_result_date: dsRV(-9) });
    DB.students.push({ id, display_name: "Em chờ G2", username: id, class_id: null, is_active: true });
    const don = dungEmF(id, 62, null, srs);
    const svCu = JSON.parse(F.win.eval("JSON.stringify([student.id, student.class_id ?? null])"));
    F.win.eval(`student.id = "${id}"; student.class_id = null;`);
    const xem = async () => {
      F.win.eval("bustQueryCache(); curBuckets = null;"); FA.win.eval("bustQueryCache()");
      await FA.win.eval("_loadOverviewThat()");
      const tq = FA.win.eval("ovCache.tom.od");
      await FA.win.eval("loadClasses()");
      const lop = FA.win.document.querySelector('#cls-cards [data-class-wrap="__none"] .lop-dau')?.textContent.replace(/\s+/g, " ") || "";
      await FA.win.eval("loadProgressData()");
      const td = FA.win.document.querySelector("#pg-alltiles")?.textContent.replace(/\s+/g, " ") || "";
      await FA.win.eval("weeklyReport()");
      const bc = FA.win.document.getElementById("wr-text")?.value || "";
      FA.win.eval("closeModal && closeModal()");
      await FA.win.eval(`openStudentProgress("${id}")`);
      const the = FA.win.document.getElementById("dt-body")?.textContent || "";
      await F.win.eval("_showMyProgressThat()");
      const em = F.win.document.getElementById("pg-body")?.textContent || "";
      return { tq, lop, td, bc, the, em };
    };
    try {
      const cuoiLop = h => (h.match(/Chưa xếp lớp[^\n]*\n[\s\S]*?(?=━━|$)/) || [""])[0];
      DB.study_sessions.push({ id: id + "flow", student_id: id, kind: "flow", status: "in_progress", session_date: dsRV(-1) });
      const co = await xem();
      DB.study_sessions = DB.study_sessions.filter(x => x.id !== id + "flow");
      const khong = await xem();
      const loi = [];
      if (khong.tq - co.tq !== 12) loi.push(`Tổng quan 'Từ quá hạn': có flow ${co.tq}, không flow ${khong.tq} (phải chênh 12)`);
      if (!/quá hạn\/em/.test(khong.lop)) loi.push("dựng sai cảnh: Lớp & HS không flow mà không có 'quá hạn/em'");
      else if (/quá hạn\/em/.test(co.lop)) loi.push(`Lớp & HS vẫn ghi quá hạn/em khi em chỉ chờ tới lượt: "${co.lop.slice(0, 120)}"`);
      if (co.td === khong.td) loi.push("Tiến độ ô 'Từ đã quá hạn' không đổi khi bỏ dấu flow — vẫn đếm phần chờ");
      const soBq = h => +((cuoiLop(h).match(/Từ quá hạn ôn: (\d+)/) || [0, 0])[1]);
      if (soBq(khong.bc) - soBq(co.bc) !== 12) loi.push(`báo cáo tuần 'Từ quá hạn ôn': có flow ${soBq(co.bc)}, không flow ${soBq(khong.bc)} (phải chênh 12)`);
      if (/12 từ quá hạn/.test(co.the)) loi.push("thẻ bộ trang thầy vẫn '12 từ quá hạn'");
      if (!/12 từ quá hạn/.test(khong.the)) loi.push("dựng sai cảnh: thẻ bộ trang thầy không flow thiếu '12 từ quá hạn'");
      if (/12 từ quá hạn/.test(co.em)) loi.push("thẻ bộ trang em vẫn '12 từ quá hạn'");
      if (!/12 từ quá hạn/.test(khong.em)) loi.push("dựng sai cảnh: thẻ bộ trang em không flow thiếu '12 từ quá hạn'");
      return loi.length ? loi.join(" · ") : true;
    } finally {
      F.win.eval(`student.id = ${JSON.stringify(svCu[0])}; student.class_id = ${JSON.stringify(svCu[1])}; curBuckets = null; bustQueryCache();`);
      DB.students.length = nS; don(); FA.win.eval("bustQueryCache()");
    }
  });

  // ============================================================
  // GIAO DIỆN U2 (10/12/2026) — rà giao diện trang thầy. Mỗi lỗi đã sửa một phép canh.
  // ============================================================
  await check("GIAO DIỆN U2: tải lại số liệu khi đang mở một lớp / một em → ô 'Từ đã thuộc' và dòng từng em vẽ lại theo số mới", async () => {
    const W = FA.win, d = W.document, loi = [], bay = '<span id="canh-u2"></span>', con = o => !!d.querySelector(`#${o} #canh-u2`);
    W.eval("bustQueryCache()"); await W.eval("loadProgressData()");
    await W.eval('openStudentProgress("s1")'); d.getElementById("dt-tiles").innerHTML = bay;
    await W.eval("loadProgressData()"); if (con("dt-tiles")) loi.push("trang một em: ô không vẽ lại");
    await W.eval('openClassProgress("c1")'); ["pgc-tiles", "pgc-students"].forEach(o => d.getElementById(o).innerHTML = bay);
    await W.eval("loadProgressData()"); ["pgc-tiles", "pgc-students"].forEach(o => { if (con(o)) loi.push(o + " không vẽ lại"); });
    if (/…|đang tính/.test(d.getElementById("pgc-tiles").textContent)) loi.push("ô lớp còn '…'");
    return loi.length ? loi.join(" · ") : true;
  });
  check("GIAO DIỆN U2: việc cần làm không ghi 'giao cho lớp Lớp 8A1', nói rõ 'còn N từ'", () => {
    const W = FA.win, loi = [];
    if (W.eval("goiLop('Lớp 8A1')") !== "Lớp 8A1") loi.push("tên lớp có sẵn chữ 'Lớp' vẫn bị thêm 'lớp '");
    if (W.eval("goiLop('8A1')") !== "lớp 8A1") loi.push("tên lớp không có chữ 'Lớp' thiếu 'lớp '");
    const h = W.eval(`acSetRow({ lv: 2, bo: { setId: "a", title: "Bộ A", kind: "deadline", asgId: "z", target: goiLop("Lớp 8A1"), late: 3,
      debtors: [{ s: { display_name: "Trần Bảo Ngọc" }, n: 8 }] } }, 0)`);
    if (/lớp Lớp/i.test(h)) loi.push("vẫn 'lớp Lớp'");
    if (!/Trần Bảo Ngọc còn 8 từ/.test(h)) loi.push("không nói 'còn 8 từ' (trước: 'Trần Bảo Ngọc (8)')");
    return loi.length ? loi.join(" · ") : true;
  });
  check("GIAO DIỆN U2: badge hạn của bộ nói bằng chữ (hôm nay / quá hạn 1 ngày / quá hạn ≥2 ngày), không chấm màu 🟠🔴", () => {
    const m = A.src.match(/function badgeHanBo[\s\S]*?\n    \}/);
    if (!m) return "không thấy badgeHanBo";
    if (/🟠|🔴/.test(m[0])) return "còn chấm màu emoji — nghĩa chỉ nằm trong tooltip";
    return /quá hạn 1 ngày/.test(m[0]) && /quá hạn ≥2 ngày/.test(m[0]) && /quá hạn · \$\{tre2\} từ ≥2 ngày/.test(m[0]) && /hôm nay/.test(m[0]) ? true : "thiếu chữ cho một mức";
  });
  await check("GIAO DIỆN U2: Lớp & HS — học hôm qua không gắn nhãn 'im ắng 1 ngày'; mật khẩu không lưu ghi 'không lưu', không phải '(ẩn)'", async () => {
    const id = "sU2h", nS = DB.students.length, nA = DB.question_attempts.length;
    DB.students.push({ id, display_name: "Em hôm qua U2", username: id, class_id: "c1", is_active: true, password_plain: null });
    const luc = new Date(Date.parse(dsRV(-1) + "T05:00:00Z")).toISOString();
    for (let k = 0; k < 3; k++)
      DB.question_attempts.push({ id: "u2h" + k, student_id: id, session_id: "x", word_id: "w1", question_id: null,
        exercise_kind: "meaning_mc", result: "correct", is_first_of_day: k === 0, answered_at: luc });
    try {
      FA.win.eval("bustQueryCache()");
      await FA.win.eval("loadClasses()");
      const dong = dongLop(id), loi = [];
      if (!dong) return "không thấy dòng em";
      if (/im ắng 1 ngày/.test(dong)) loi.push("học hôm qua mà gắn 'im ắng 1 ngày'");
      if (!/học hôm qua/.test(dong)) loi.push(`thiếu 'học hôm qua': "${dong.slice(-80)}"`);
      // B13 (đề xuất gộp 20/12): mật khẩu rời bảng, vào menu ••• của từng em
      const menu = em => { FA.win.eval(`menuHocSinh({ stopPropagation() {}, currentTarget: document.body }, '${em}')`);
        const m = FA.win.document.getElementById("hs-menu"); const r = { chu: (m?.textContent || ""), pw: !!m?.querySelector(".pw-cell") };
        FA.win.eval("closeMenuHS()"); return r; };
      const mU2 = menu(id);
      if (/\(ẩn\)/.test(mU2.chu) || !/không lưu/.test(mU2.chu)) loi.push("ô mật khẩu vẫn '(ẩn)'");
      if (!menu("s1").pw) loi.push("em có mật khẩu mất nút hiện/ẩn");
      return loi.length ? loi.join(" · ") : true;
    } finally { DB.students.length = nS; DB.question_attempts.length = nA; FA.win.eval("bustQueryCache()"); }
  });

  // ============================================================
  // TỐC ĐỘ T1 (10/12/2026) — ĐỪNG NỐI ĐUÔI LẠI NHỮNG LƯỢT ĐỌC ĐÃ GỠ
  // ============================================================
  // Em chờ = số ĐỢT mạng nối đuôi × ~250ms (Slow 4G), không phải tổng số lượt.
  // Đợt T1 gỡ năm chỗ đang chờ nhau dù không cần kết quả của nhau (đo trên Chromium
  // bằng kiem-thu/do-toc-do-trinh-duyet.js, số ở docs/ra-soat/2026-12-10-toc-do.md).
  // ⚠️ SOI MÃ NGUỒN, KHÔNG BẤM GIỜ: đã thử đếm đợt bằng độ trễ giả — cùng một mã lúc
  // ra 3 lúc ra 4 (CPU của jsdom chen vào giữa hai lượt), phép thử như thế vô dụng.
  // Mục "mốc 2 giây" phía trên vẫn canh tổng thời gian; mục này canh đúng năm chỗ.
  check("TỐC ĐỘ T1: năm chỗ đọc đã gỡ nối đuôi vẫn chạy CÙNG MỘT ĐỢT", () => {
    const e = fs.readFileSync(path.join(APP, "js/engine3.js"), "utf8");
    const than = ten => (e.match(new RegExp("async function " + ten + "\\([\\s\\S]*?\\n}\\n")) || [""])[0];
    const loi = [];
    const due = than("loadDueBuckets");
    if (/await dongPhienOnCu\(/.test(due) || !/Promise\.all\(\[\s*dongPhienOnCu\(/.test(due))
      loi.push("loadDueBuckets: đóng phiên ôn cũ lại chờ riêng một vòng trước khi đọc");
    const ss = than("getSetStats");
    if (/await docDanhMucTrangChu\(/.test(ss) || !/Promise\.all\(\[\s*dmP,/.test(ss))
      loi.push("getSetStats: danh mục lại đọc xong rồi mới đọc srs/lịch sử");
    const tp = than("_taoPhienOn");
    if (!/Promise\.all\(\[ganGiaiNghia\([\s\S]{0,120}?reviewBucketStatus\(student\.id\)\]\)/.test(tp))
      loi.push("_taoPhienOn: hỏi lại phiên lại nối đuôi sau ganGiaiNghia");
    const rb = than("loadReviewBundle");
    const iMarks = rb.indexOf("const marksP = "), iDm = rb.indexOf("const [dm, srs] = await Promise.all(");
    if (iMarks < 0 || iDm < 0 || iMarks > iDm || !/await marksP/.test(rb))
      loi.push("loadReviewBundle: dấu thẻ lại đọc ở cuối thay vì cùng đợt với danh mục + srs");
    const a = fs.readFileSync(path.join(APP, "admin.html"), "utf8");
    const em = (a.match(/async function _openStudentProgressThat\([\s\S]*?const setIds/) || [""])[0];
    if (!/Promise\.all\(\[\s*loadConfig\(\),\s*getVisibleSets\(/.test(em) || /await getVisibleSets\(/.test(em))
      loi.push("trang một em (thầy): cấu hình → bộ → srs lại nối đuôi ba vòng");
    // Không phải lượt mạng mà là CPU: hàm nóng nhất của Tổng quan (hồ sơ CPU, T1)
    if (!/function daysBetweenStr\([^)]*\) \{[^}]*_mocNgay\(/.test(e))
      loi.push("daysBetweenStr lại phân tích chuỗi ngày mỗi lần gọi (hàm tốn CPU nhất của Tổng quan)");
    return loi.length ? loi.join(" · ") : true;
  });

  // ============================================================
  // TỐC ĐỘ T2 (10/12/2026) — KẾT QUẢ SOI TRUY VẤN CHẬM TRÊN KHO THẬT
  // ============================================================
  // Câu "vocab_words.* + nghĩa + đồng nghĩa + câu hỏi" của gói bộ (loadSetBundle) tốn
  // ~260 ms máy chủ MỖI lần (docs/ra-soat/2026-12-10-truy-van-cham-kho-that.md, #6).
  // Trước T2: mỗi câu em trả lời xoá cả gói → lượt sau đọc lại nội dung từ dù nội dung
  // không đổi. Nay nội dung từ có đệm riêng 5 phút, chỉ xoá khi kho từ bị sửa.
  await check("TỐC ĐỘ T2: em trả lời xong mở lại bộ KHÔNG đọc lại nội dung từ (2 → 1 lượt)", async () => {
    const tu = () => globalThis.QLOG.filter(t => t === "vocab_words").length;
    const chup = `JSON.stringify(window.__t2.words.map(w => [w.id, w.term, (w.word_senses || []).length,
      (w.questions || []).length, w._availQ("cloze").length]))`;
    globalThis.QLOG = [];
    try {
      await S.win.eval(`(async () => { _qCache.clear(); window.__t2 = await loadSetBundle(student.id, "set1"); })()`);
      const truoc = await S.win.eval(chup);
      // y hệt đường ghi một câu trả lời: RPC xoá đệm khai báo + ghi phiên + xoá gói của em
      await S.win.eval(`(async () => {
        bustQueryCacheKhaiBao("question_attempts"); bustQueryCacheKhaiBao("srs_states");
        bustQueryCache("study_sessions"); xoaGoiCuaEm(student.id, "set1");
        window.__t2 = await loadSetBundle(student.id, "set1"); })()`);
      const sauTraLoi = tu();
      if (await S.win.eval(chup) !== truoc) return "gói đọc lại khác gói đầu";
      if (!JSON.parse(truoc).length) return "bộ set1 không có từ — phép thử vô nghĩa";
      // thầy/cô sửa câu hỏi ngay trên máy này → phải đọc lại, không giữ bản cũ
      await S.win.eval(`(async () => { bustQueryCache("questions"); xoaGoiCuaEm(student.id, "set1");
        await loadSetBundle(student.id, "set1"); })()`);
      const sauSua = tu();
      if (sauTraLoi !== 1) return `trả lời xong mở lại bộ đọc vocab_words ${sauTraLoi} lượt (đúng: 1)`;
      return sauSua === 2 ? true : `kho từ bị sửa mà không đọc lại (${sauSua} lượt, đúng: 2)`;
    } finally { globalThis.QLOG = null; }
  });

  // ============================================================
  // ĐỀ XUẤT B (10/12/2026) — phía em: bộ 0 từ, câu lỗi tiếng Việt, khung chờ, tên bộ, chi tiết bộ gọn
  // ============================================================
  await check("ĐỀ XUẤT B1: bộ 0 từ — không mời Flashcard/Bài tập, chỉ một dòng 'thầy/cô sẽ thêm sau'", async () => {
    const goc = DB.vocab_words.slice();
    try {
      DB.vocab_words = goc.filter(w => w.set_id !== "set1");
      await S.win.eval(`_qCache.clear(); xoaGoiCuaEm(student.id, "set1"); openSet("set1")`);
      const d = S.win.document, loi = [];
      const nut = d.querySelector("#view-set .hai-nut-lon");
      if (nut && !nut.hidden && !nut.classList.contains("hidden"))
        loi.push("vẫn hiện hàng nút Flashcard/Bài tập");
      if (!/Bộ này chưa có từ — thầy\/cô sẽ thêm sau\./.test(d.getElementById("set-words").textContent))
        loi.push("thiếu dòng 'Bộ này chưa có từ — thầy/cô sẽ thêm sau.'");
      return loi.length ? loi.join(" · ") : true;
    } finally {
      DB.vocab_words = goc;
      await S.win.eval(`_qCache.clear(); xoaGoiCuaEm(student.id, "set1"); openSet("set1")`);
      const nut = S.win.document.querySelector("#view-set .hai-nut-lon");
      if (nut && (nut.hidden || nut.classList.contains("hidden"))) throw new Error("bộ có từ trở lại mà nút vẫn ẩn");
    }
  });

  await check("ĐỀ XUẤT B2: mất mạng — mọi khối báo bằng câu tiếng Việt kèm nút Thử lại, không còn chữ kỹ thuật", async () => {
    // mất mạng thật: MỌI lượt đọc/ghi (bảng lẫn RPC) trả về lỗi mạng
    await S.win.eval(`window.__sbGoc = { f: sb.from, r: sb.rpc };
      const q = new Proxy({}, { get: (_, k) => k === "then"
        ? r => Promise.resolve({ data: null, error: { message: "TypeError: Failed to fetch" } }).then(r) : () => q });
      sb.from = () => q; sb.rpc = () => q;`);
    try {
      const loi = [];
      const d = S.win.document;
      const xet = async (ten, goi, id) => {
        await S.win.eval(`_qCache.clear(); bustQueryCache(); xoaGoiCuaEm(student.id, "set1"); ${goi}`);
        await new Promise(r => setTimeout(r, 80));
        const kb = d.body.cloneNode(true); kb.querySelectorAll("script,style").forEach(e => e.remove());
        const chu = kb.textContent;
        if (/TypeError|Failed to fetch|Lỗi: /.test(chu)) loi.push(ten + ": còn chữ kỹ thuật");
        const khoi = d.getElementById(id);
        if (!khoi || !/Thử lại/.test(khoi.textContent)) loi.push(ten + ": khối #" + id + " thiếu nút Thử lại");
        if (khoi && !/[ềệắăđ]|em|Mất|Có lỗi/.test(khoi.textContent)) loi.push(ten + ": khối không có câu tiếng Việt");
      };
      await xet("chi tiết bộ", `openSet("set1")`, "set-words");
      await xet("Tiến độ", `showMyProgress()`, "pg-body");
      // bài ôn hôm nay đọc qua đường riêng của nó → ép đúng chỗ đó rớt mạng
      await S.win.eval(`window.__layGoc = layBuckets; layBuckets = () => Promise.reject(new TypeError("Failed to fetch"))`);
      try { await xet("Ôn tập", `showReviewHub()`, "rh-khoi"); }
      finally { await S.win.eval(`layBuckets = window.__layGoc; delete window.__layGoc`); }
      const ld = S.win.eval(`[loiDeHieu(new TypeError("Failed to fetch")), loiDeHieu({ message: "NetworkError when attempting" }), loiDeHieu(new Error("boom")), loiDeHieu({ code: "42501", message: "permission denied" })]`);
      if (!/^Mất kết nối mạng — em bấm Thử lại nhé\.$/.test(ld[0]) || ld[0] !== ld[1]) loi.push("loiDeHieu lỗi mạng: " + ld[0]);
      if (ld[2] !== "Có lỗi khi tải — em bấm Thử lại nhé." || ld[3] !== ld[2]) loi.push("loiDeHieu lỗi khác: " + ld[2]);
      return loi.length ? loi.join(" · ") : true;
    } finally {
      await S.win.eval(`sb.from = window.__sbGoc.f; sb.rpc = window.__sbGoc.r; delete window.__sbGoc`);
      await S.win.eval(`_qCache.clear(); bustQueryCache(); xoaGoiCuaEm(student.id, "set1")`);
      S.win.document.getElementById("bang-canh-bao")?.remove();
    }
  });

  check("ĐỀ XUẤT B3: thẻ bộ mang đủ tên trong title (tên dài bị kẹp vẫn xem được đủ)", () => {
    const ten = "CP.FT130 - AUG W1 — Từ vựng chủ đề môi trường và biến đổi khí hậu \"quan trọng\" & hơn nữa";
    const h = S.win.theBoHtml({ id: "x", title: ten, _via: "class" },
      { total: 3, mastered: 0, learned: 1, due: 0, overdue: 0, maxOverdue: 0, pending: 0, unfinished: 2 }, S.win.todayStr());
    const d = S.win.document.createElement("div"); d.innerHTML = h;
    const t = d.querySelector(".sc-title");
    return t && t.getAttribute("title") === ten ? true : "h3.sc-title thiếu title đủ tên: " + (t && t.getAttribute("title"));
  });

  check("ĐỀ XUẤT B4: menu ⋯ của dòng từ — aria đúng, mở/đóng bằng ⋯, Esc đóng, chọn mục gọi đúng hàm cũ", () => {
    const w = S.win, d = w.document, loi = [];
    const hop = d.createElement("div");
    hop.innerHTML = w.eval(`hangNutTu("wB4", "habitat", { stage: 2, next_review_date: "2099-01-01" }, false, false)`);
    d.body.appendChild(hop);
    const goc = { u: w.uuTienTu, n: w.selfRetireWord }, goi = [];
    w.uuTienTu = (id, ten) => goi.push("uutien:" + id + ":" + ten);
    w.selfRetireWord = (id, ten) => goi.push("nghi:" + id + ":" + ten);
    try {
      const nut = hop.querySelector(".nut-them"), menu = hop.querySelector(".w-menu");
      const bam = el => el.dispatchEvent(new w.Event("click", { bubbles: true, cancelable: true }));
      if (!nut || !menu) return "thiếu nút ⋯ hoặc menu";
      if (nut.getAttribute("aria-haspopup") !== "menu" || nut.getAttribute("aria-expanded") !== "false" || !menu.hidden)
        loi.push("trạng thái đầu: aria/ẩn sai");
      if (hop.querySelectorAll(".w-nut > button").length !== 1) loi.push("ngoài ⋯ còn nút khác nằm ngoài menu");
      bam(nut);
      if (menu.hidden || nut.getAttribute("aria-expanded") !== "true") loi.push("bấm ⋯ không mở menu");
      d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      if (!menu.hidden || nut.getAttribute("aria-expanded") !== "false") loi.push("Esc không đóng menu");
      bam(nut); bam(hop.querySelector("[data-uutien]"));
      bam(nut); bam(hop.querySelector("[data-nghi]"));
      if (goi.join("|") !== "uutien:wB4:habitat|nghi:wB4:habitat") loi.push("mục menu gọi sai hàm: " + goi.join("|"));
      if (!menu.hidden) loi.push("chọn một mục mà menu còn mở");
      return loi.length ? loi.join(" · ") : true;
    } finally { w.uuTienTu = goc.u; w.selfRetireWord = goc.n; hop.remove(); }
  });

  await check("ĐỀ XUẤT B5: đang tải — khung chờ xám đúng chỗ (không chữ 'Đang tải...'), tải xong thì biến mất, không nhấp nháy", async () => {
    const w = S.win, d = w.document, loi = [];
    const treo = ["getVisibleSets", "loadSetBundle", "loadMyProgress", "layBuckets"];
    const goc = {}; treo.forEach(t => { goc[t] = w[t]; });
    const hang = () => new Promise(() => {});
    const cho = () => new Promise(r => setTimeout(r, 60));
    // trang chủ: lần mở đầu thấy khung có sẵn trong HTML (vào lại thì giữ danh sách cũ, không nháy)
    if (!/id="sets-list"><div class="khung-cho"[^>]*><div class="sk /.test(S.src) || /id="sets-list"><p/.test(S.src)) loi.push("trang chủ: #sets-list lúc đầu không phải khung chờ xám");
    const khung = [["chi tiết bộ", `openSet("set1")`, "set-words", "loadSetBundle"],
                   ["Tiến độ", "showMyProgress()", "pg-body", "loadMyProgress"], ["Ôn tập", "curBuckets = null; showReviewHub()", "rh-khoi", "layBuckets"]];
    try {
      for (const [ten, goi, id, ham] of khung) {
        w[ham] = hang; w.eval(goi); await cho();
        const el = d.getElementById(id);
        if (!el || !el.querySelector(".sk")) loi.push(ten + ": không có khung chờ xám trong #" + id);
        const view = el && el.closest("[id^=view-]");
        if (view && /Đang tải/.test(view.textContent)) loi.push(ten + ": còn chữ 'Đang tải...'");
        w[ham] = goc[ham];
      }
      if (!/\.trang-hs \.sk\s*\{[^}]*animation:\s*none/.test(S.css)) loi.push("khung chờ của em vẫn có hiệu ứng chuyển động");
    } finally { treo.forEach(t => { w[t] = goc[t]; }); }
    await w.eval(`_qCache.clear(); bustQueryCache(); showHome()`); await cho(); await cho();
    await w.eval(`openSet("set1")`);
    const con = [...d.querySelectorAll("#sets-list .sk, #set-words .sk")];
    if (con.length) loi.push("tải xong mà khung chờ còn lại: " + con.length);
    return loi.length ? loi.join(" · ") : true;
  });

  // ĐỀ XUẤT A (10/12/2026) — trang thầy: số liệu + Tổng quan + Lớp & HS
  // ============================================================
  // Một lớp riêng cA1, em X: 4 từ quá hạn 5 ngày (bỏ quên thật) + 3 từ quá hạn 1 ngày
  // mà hôm qua em giữ chuỗi (dấu flow) → 3 từ đó là phần chờ tới lượt.
  function dungLopA(id, lop) {
    const nC = DB.classes.length, nS = DB.students.length;
    DB.classes.push({ id: lop, name: "Lớp " + lop, sort_order: 50, level: null });
    DB.students.push({ id, display_name: "Em " + id, username: id, class_id: lop, is_active: true });
    const srs = [];
    for (let i = 1; i <= 7; i++) srs.push({ word_id: id + "w" + i, stage: 3, correct_days: 3, lapses: 0,
      is_retired: false, self_retired: false, next_review_date: dsRV(i <= 4 ? -5 : -1), last_result_date: dsRV(-9) });
    const don = dungEmF(id, 7, null, srs);
    DB.study_sessions.push({ id: id + "flow", student_id: id, kind: "flow", status: "in_progress", session_date: dsRV(-1) });
    FA.win.eval("bustQueryCache()");
    return () => { don(); DB.classes.length = nC; DB.students.length = nS; FA.win.eval("bustQueryCache()"); };
  }
  await check("ĐỀ XUẤT A1: một con số 'quá hạn' (bỏ quên thật) ở Tiến độ: ô toàn trường, thẻ lớp, chip, trang lớp, trang một em", async () => {
    const W = FA.win, d = W.document, id = "sA1", don = dungLopA(id, "cA1"), loi = [];
    const txt = el => (el?.textContent || "").replace(/\s+/g, " ").trim();
    try {
      // hàm chung: 4 bỏ quên + 3 chờ; từ nợ (auto_qua_han) quá hạn 1 ngày vẫn là bỏ quên
      const dem = W.eval(`typeof demQuaHanThat !== "function" ? "thiếu" : JSON.stringify(demQuaHanThat(
        [5, 5, 5, 5, 1, 1, 1].map(n => ({ stage: 3, next_review_date: addDaysStr(-n) }))
          .concat([{ stage: 1, next_review_date: addDaysStr(-1), auto_qua_han: true }]), { homNay: false, n: 1 }))`);
      if (dem !== '{"boQuen":5,"cho":3}') loi.push(`demQuaHanThat sai: ${dem} (đúng: boQuen 5, cho 3)`);
      await W.eval("loadProgressData()");
      const all = [...d.querySelectorAll("#pg-alltiles .tile")].find(t => /Từ đã quá hạn/.test(t.textContent));
      if (!/chờ tới lượt/.test(txt(all))) loi.push(`ô 'Từ đã quá hạn' toàn trường thiếu phần 'chờ tới lượt': "${txt(all)}"`);
      const the = [...d.querySelectorAll("#pg-class-list .rowlink")].find(b => /cA1/.test(b.getAttribute("onclick")));
      if (!/\b4 từ quá hạn\/em/.test(txt(the))) loi.push(`thẻ lớp phải '4 từ quá hạn/em': "${txt(the).slice(0, 120)}"`);
      W.eval("_quickKey = 'overdue'; renderQuickChips()");
      const dong = [...d.querySelectorAll("#pg-quick-result .rowlink")].find(b => /sA1/.test(b.getAttribute("onclick")));
      if (!/\b4 quá hạn/.test(txt(dong))) loi.push(`chip 'Em có từ quá hạn' phải ghi 4 quá hạn: "${txt(dong)}"`);
      W.eval("_quickKey = null; renderQuickChips()");
      await W.eval("openClassProgress('cA1')");
      for (let k = 0; k < 100 && !d.querySelector("#pgc-chart .kpi"); k++) await new Promise(r => setTimeout(r, 20));
      const kpi = [...d.querySelectorAll("#pgc-chart .kpi")].find(k => /quá hạn/.test(k.textContent));
      if (!/^4\b/.test(txt(kpi?.querySelector(".k-val")))) loi.push(`trang lớp ô 'Từ quá hạn/em' phải 4: "${txt(kpi)}"`);
      if (!/3 chờ tới lượt/.test(txt(kpi))) loi.push(`trang lớp ô quá hạn thiếu '· 3 chờ tới lượt': "${txt(kpi)}"`);
      await W.eval(`openStudentProgress("${id}")`);
      const o = [...d.querySelectorAll("#dt-tiles .tile")].find(t => /Từ đã quá hạn/.test(t.textContent));
      if (txt(o?.querySelector(".t-val")) !== "4") loi.push(`trang một em số chính phải 4: "${txt(o)}"`);
      if (!/· 3 chờ tới lượt/.test(txt(o))) loi.push(`trang một em thiếu '· 3 chờ tới lượt': "${txt(o)}"`);
      if (/không từ nào quá hạn/.test(txt(o))) loi.push(`ô đang hiện số > 0 mà ghi 'không từ nào quá hạn': "${txt(o)}"`);
      return loi.length ? loi.join(" · ") : true;
    } finally { don(); }
  });
  await check("ĐỀ XUẤT A2: dòng em ở Tiến độ › lớp tính 'im ắng' TRỪ ngày rảnh, khớp Lớp & HS, không gắn 'cần nhắc' oan", async () => {
    // Em làm bài 8 ngày trước; 6 ngày sau đó là ngày rảnh → chỉ im ắng 2 ngày.
    const W = FA.win, id = "sA2", nC = DB.classes.length, nS = DB.students.length, nA = DB.question_attempts.length;
    DB.classes.push({ id: "cA2", name: "Lớp cA2", sort_order: 51, level: null });
    DB.students.push({ id, display_name: "Em rảnh A2", username: id, class_id: "cA2", is_active: true });
    const luc = new Date(Date.parse(dsRV(-8) + "T05:00:00Z")).toISOString();
    for (let k = 0; k < 12; k++)
      DB.question_attempts.push({ id: "a2q" + k, student_id: id, session_id: "x", word_id: "w1", question_id: null,
        exercise_kind: "meaning_mc", result: "correct", is_first_of_day: k === 0, answered_at: luc });
    const don = dauNgayF(id, 8, i => i >= 1 && i <= 6 ? "visit" : null);
    try {
      await W.eval("loadProgressData()");
      await W.eval("openClassProgress('cA2')");
      const dong = [...W.document.querySelectorAll("#pgc-students .stu-row")].find(b => /sA2/.test(b.getAttribute("onclick")));
      const t = (dong?.textContent || "").replace(/\s+/g, " ");
      await W.eval("loadClasses()");
      const lopHS = dongLop(id), loi = [];
      if (!/học 8 ngày trước · trừ 6 ngày rảnh/.test(t)) loi.push(`Tiến độ › lớp: "${t.slice(0, 120)}"`);
      if (/cần nhắc/.test(t)) loi.push("Tiến độ › lớp vẫn gắn 'cần nhắc'");
      if (!/học 8 ngày trước/.test(lopHS)) loi.push(`Lớp & HS không khớp: "${lopHS.slice(-80)}"`);
      return loi.length ? loi.join(" · ") : true;
    } finally { don(); DB.classes.length = nC; DB.students.length = nS; DB.question_attempts.length = nA; W.eval("bustQueryCache()"); }
  });
  // E1.2: "đến hạn" một nghĩa (hôm nay hoặc đã trễ) → 3 + 11 + 2 = 16 đến hạn.
  await check("ĐỀ XUẤT A3: badge dòng em (Tiến độ › lớp) ghi chữ '16 đến hạn' · '11 quá hạn' (quá hạn = bỏ quên thật)", async () => {
    // 3 từ đến hạn hôm nay, 11 từ quá hạn 5 ngày, 2 từ quá hạn 1 ngày nhưng hôm qua em giữ chuỗi (chờ tới lượt).
    const W = FA.win, id = "sA3", nC = DB.classes.length, nS = DB.students.length;
    DB.classes.push({ id: "cA3", name: "Lớp cA3", sort_order: 52, level: null });
    DB.students.push({ id, display_name: "Em A3", username: id, class_id: "cA3", is_active: true });
    const han = i => i <= 3 ? 0 : i <= 14 ? -5 : -1, srs = [];
    for (let i = 1; i <= 16; i++) srs.push({ word_id: id + "w" + i, stage: 3, correct_days: 3, lapses: 0,
      is_retired: false, self_retired: false, next_review_date: dsRV(han(i)), last_result_date: dsRV(-9) });
    const don = dungEmF(id, 16, null, srs);
    DB.study_sessions.push({ id: id + "flow", student_id: id, kind: "flow", status: "in_progress", session_date: dsRV(-1) });
    FA.win.eval("bustQueryCache()");
    try {
      await W.eval("loadProgressData()");
      await W.eval("openClassProgress('cA3')");
      const dong = [...W.document.querySelectorAll("#pgc-students .stu-row")].find(b => /sA3/.test(b.getAttribute("onclick")));
      const t = (dong?.querySelector(".stu-han")?.textContent || "").replace(/\s+/g, " "), loi = [];
      if (!/\b16 đến hạn/.test(t)) loi.push(`thiếu '16 đến hạn': "${t}"`);
      if (!/\b11 quá hạn/.test(t)) loi.push(`thiếu '11 quá hạn': "${t}"`);
      return loi.length ? loi.join(" · ") : true;
    } finally { don(); DB.classes.length = nC; DB.students.length = nS; W.eval("bustQueryCache()"); }
  });
  check("ĐỀ XUẤT A4: danhSachCanNhac — tối đa 8 em, im ắng (đã trừ ngày rảnh) giảm dần rồi số từ bỏ quên, bỏ em đang nghỉ", () => {
    // [im ắng đã trừ ngày rảnh, bỏ quên]; e9 nghỉ ngày rảnh (0 ngày, không nợ) → không nhắc
    const ca = { e01: [null, 0], e02: [9, 0], e03: [5, 4], e04: [5, 0], e05: [3, 0], e06: [1, 20],
                 e07: [0, 2], e08: [2, 1], e09: [0, 0], e11: [0, 1] };
    const r = JSON.parse(FA.win.eval(`(() => { if (typeof danhSachCanNhac !== "function") return "null";
      const ca = ${JSON.stringify(ca)};
      const hs = Object.keys(ca).reverse().map(id => ({ id, display_name: "Em " + id.slice(1), class_id: "c1" }));
      return JSON.stringify(danhSachCanNhac(hs, { imAng: id => ca[id][0], boQuen: id => ca[id][1], tenLop: () => "8A1" })); })()`));
    if (!r) return "chưa có hàm danhSachCanNhac";
    const loi = [], ids = r.map(x => x.id).join(",");
    if (ids !== "e01,e02,e03,e04,e05,e06,e07,e08") loi.push(`thứ tự/số em sai: ${ids}`);
    const ly = id => r.find(x => x.id === id)?.lyDo;
    if (ly("e01") !== "chưa học lần nào") loi.push(`e01: "${ly("e01")}"`);
    if (ly("e02") !== "im ắng 9 ngày") loi.push(`e02: "${ly("e02")}"`);
    if (ly("e03") !== "im ắng 5 ngày · 4 từ quá hạn") loi.push(`e03: "${ly("e03")}"`);
    if (ly("e06") !== "20 từ quá hạn") loi.push(`e06: "${ly("e06")}"`);
    if (r[0] && (r[0].ten !== "Em 01" || r[0].lop !== "8A1")) loi.push(`thiếu tên/lớp: ${JSON.stringify(r[0])}`);
    return loi.length ? loi.join(" · ") : true;
  });
  await check("ĐỀ XUẤT A4: Tổng quan hiện 'Em cần nhắc hôm nay' (tên là liên kết, em nghỉ ngày rảnh không có) + 'Chép danh sách' đúng mẫu", async () => {
    // sA4r: làm bài 8 ngày trước, 6 ngày sau là ngày rảnh → im ắng 2 → KHÔNG nhắc.
    // sA4i: làm bài 8 ngày trước, không ngày rảnh → im ắng 8 → nhắc.
    const W = FA.win, d = W.document, nS = DB.students.length, nA = DB.question_attempts.length, loi = [];
    const luc = new Date(Date.parse(dsRV(-8) + "T05:00:00Z")).toISOString();
    ["sA4r", "sA4i"].forEach(id => {
      DB.students.push({ id, display_name: id === "sA4r" ? "Em Nghỉ A4" : "Em Im A4", username: id, class_id: "c1", is_active: true });
      for (let k = 0; k < 12; k++) DB.question_attempts.push({ id: id + "q" + k, student_id: id, session_id: "x", word_id: "w1",
        question_id: null, exercise_kind: "meaning_mc", result: "correct", is_first_of_day: k === 0, answered_at: luc });
    });
    const don = dauNgayF("sA4r", 8, i => i >= 1 && i <= 6 ? "visit" : null);
    const cbCu = Object.getOwnPropertyDescriptor(W.navigator, "clipboard");
    try {
      await W.eval("_loadOverviewThat()");
      const box = d.getElementById("ov-nhac");
      if (!box) return "chưa có khối #ov-nhac ở Tổng quan";
      const t = box.textContent.replace(/\s+/g, " ");
      if (!/Em cần nhắc hôm nay/.test(t)) loi.push(`thiếu tiêu đề: "${t.slice(0, 80)}"`);
      if (/Em Nghỉ A4/.test(t)) loi.push("em nghỉ ngày rảnh vẫn bị nhắc");
      const a = [...box.querySelectorAll("a")].find(x => /Em Im A4/.test(x.textContent));
      if (!a) loi.push(`em im ắng 8 ngày không có trong danh sách (hoặc tên không phải liên kết): "${t.slice(0, 160)}"`);
      else if (!/openStudentProgress\('sA4i'\)/.test(a.getAttribute("onclick") || "")) loi.push("tên không mở trang một em");
      if (box.querySelectorAll("a").length > 8) loi.push(`hiện ${box.querySelectorAll("a").length} tên (tối đa 8)`);
      const nut = [...box.querySelectorAll("button")].find(b => /Chép danh sách/.test(b.textContent));
      if (!nut) loi.push("thiếu nút 'Chép danh sách'");
      else {
        let chep = null;
        Object.defineProperty(W.navigator, "clipboard", { configurable: true, value: { writeText: s => { chep = s; return Promise.resolve(); } } });
        nut.click(); await new Promise(r => setTimeout(r, 10));
        const ng = W.eval("todayStr()").split("-");
        const dau = `Nhắc học hôm nay (${ng[2]}/${ng[1]}):\n- `;
        if (!chep || !chep.startsWith(dau)) loi.push(`clipboard sai mẫu đầu: ${JSON.stringify((chep || "").slice(0, 60))}`);
        else if (!/\n- Em Im A4 \(Lớp 8A1\): im ắng 8 ngày(\n|$)/.test(chep)) loi.push(`thiếu dòng '- Em Im A4 (Lớp 8A1): im ắng 8 ngày': ${JSON.stringify(chep)}`);
        Object.defineProperty(W.navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("chặn")) } });
        nut.click(); await new Promise(r => setTimeout(r, 10));
        const ta = box.querySelector("textarea");
        if (!ta || !/Nhắc học hôm nay/.test(ta.value)) loi.push("clipboard lỗi mà không hiện ô chữ để thầy tự chép");
      }
      W.eval("ovCache.nhac = []; veBangTin()");
      if (!/Hôm nay không có em nào cần nhắc/.test(d.getElementById("ov-nhac")?.textContent || "")) loi.push("danh sách rỗng thiếu câu 'Hôm nay không có em nào cần nhắc'");
      return loi.length ? loi.join(" · ") : true;
    } finally {
      if (cbCu) Object.defineProperty(W.navigator, "clipboard", cbCu); else delete W.navigator.clipboard;
      don(); DB.students.length = nS; DB.question_attempts.length = nA; W.eval("bustQueryCache()");
    }
  });

  // ---- Rà soát cuối nhóm A ----
  await check("ĐỀ XUẤT A · rà soát #1: 'Em cần chú ý' (Việc cần làm) KHÔNG kêu 'quá hạn ≥3 ngày' với từ chờ tới lượt", async () => {
    // 12 từ quá hạn 4 ngày; em giữ chuỗi (flow) 5 ngày liền tới hôm qua → cả 12 là phần chờ tới lượt.
    const W = FA.win, id = "sA6", nS = DB.students.length, srs = [];
    DB.students.push({ id, display_name: "Em chờ A6", username: id, class_id: "c1", is_active: true });
    for (let i = 1; i <= 12; i++) srs.push({ word_id: id + "w" + i, stage: 3, correct_days: 3, lapses: 0,
      is_retired: false, self_retired: false, next_review_date: dsRV(-4), last_result_date: dsRV(-9) });
    const don = dungEmF(id, 12, null, srs);
    const xem = async () => { W.eval("bustQueryCache()"); await W.eval("loadNotifications()");
      return JSON.parse(W.eval(`JSON.stringify((_ac.students.find(x => x.s.id === "${id}")?.issues || []).map(i => i.txt))`)); };
    try {
      const khong = await xem();
      const dau = dauNgayF(id, 6, i => i >= 1 && i <= 5 ? "flow" : null);
      let co; try { co = await xem(); } finally { dau(); }
      const loi = [];
      if (!khong.some(t => /quá hạn ≥ 3 ngày/.test(t))) loi.push(`dựng sai cảnh: không flow mà không kêu quá hạn: ${JSON.stringify(khong)}`);
      if (co.some(t => /quá hạn/.test(t))) loi.push(`chờ tới lượt mà vẫn kêu: ${JSON.stringify(co)}`);
      return loi.length ? loi.join(" · ") : true;
    } finally { don(); DB.students.length = nS; W.eval("bustQueryCache()"); }
  });
  await check("ĐỀ XUẤT A · rà soát #2: em làm bài 20 ngày trước là 'im ắng 20 ngày', không phải 'chưa học buổi nào' (Tổng quan, Tiến độ)", async () => {
    const W = FA.win, id = "sA7", nC = DB.classes.length, nS = DB.students.length, nA = DB.question_attempts.length;
    DB.classes.push({ id: "cA7", name: "Lớp cA7", sort_order: 53, level: null });
    DB.students.push({ id, display_name: "Em xa A7", username: id, class_id: "cA7", is_active: true });
    const luc = new Date(Date.parse(dsRV(-20) + "T05:00:00Z")).toISOString();
    for (let k = 0; k < 12; k++) DB.question_attempts.push({ id: "a7q" + k, student_id: id, session_id: "x", word_id: "w1",
      question_id: null, exercise_kind: "meaning_mc", result: "correct", is_first_of_day: k === 0, answered_at: luc });
    W.eval("bustQueryCache()");
    try {
      await W.eval("_loadOverviewThat()");
      const ly = W.eval(`(ovCache.nhac.find(x => x.id === "${id}") || {}).lyDo || "(không có trong danh sách)"`);
      await W.eval("loadProgressData()"); await W.eval("openClassProgress('cA7')");
      const dong = [...W.document.querySelectorAll("#pgc-students .stu-row")].find(b => /sA7/.test(b.getAttribute("onclick")));
      const t = (dong?.querySelector(".stu-last")?.textContent || "").trim(), loi = [];
      if (ly !== "im ắng 20 ngày") loi.push(`Tổng quan 'cần nhắc': "${ly}"`);
      if (t !== "im ắng 20 ngày") loi.push(`Tiến độ › lớp: "${t}"`);
      return loi.length ? loi.join(" · ") : true;
    } finally { DB.classes.length = nC; DB.students.length = nS; DB.question_attempts.length = nA; W.eval("bustQueryCache()"); }
  });
  check("ĐỀ XUẤT A · rà soát #4: hơn 8 em cần nhắc → ghi '+N em nữa', bản chép có ĐỦ mọi em", () => {
    const W = FA.win, cu = W.eval("JSON.stringify(ovCache && ovCache.nhac || null)");
    try {
      W.eval(`ovCache.nhac = Array.from({ length: 11 }, (_, i) => ({ id: "x" + i, ten: "Em " + i, lop: "L", lyDo: "im ắng 5 ngày" })); veNhac();`);
      const box = W.document.getElementById("ov-nhac"), loi = [];
      if (box.querySelectorAll("a").length !== 8) loi.push(`hiện ${box.querySelectorAll("a").length} tên (đúng: 8)`);
      if (!/\+3 em nữa/.test(box.textContent)) loi.push("thiếu dòng '+3 em nữa'");
      const so = (W.eval("vanBanNhac()").match(/\n- /g) || []).length;
      if (so !== 11) loi.push(`bản chép có ${so} em (đúng: 11)`);
      const all = W.eval(`JSON.stringify(danhSachCanNhac(Array.from({ length: 12 }, (_, i) => ({ id: "y" + i, display_name: "E" + i })),
        { imAng: () => 5, boQuen: () => 0, tenLop: () => "" }, Infinity).length)`);
      if (all !== "12") loi.push(`danhSachCanNhac(…, Infinity) trả ${all} em (đúng: 12)`);
      return loi.length ? loi.join(" · ") : true;
    } finally { W.eval(`ovCache.nhac = ${cu}; veNhac();`); }
  });

  // ============================================================
  // ĐỀ XUẤT C — LUẬT HỌC (10/12/2026). docs/superpowers/plans/2026-12-10-de-xuat-dot-10-12.md
  // Đề xuất 13 (C1), 14 (C2), 17 (C3), 15 (C4). Chạy theo LUỒNG THẬT trên em riêng (khoF1).
  // ============================================================
  await Promise.all(pending);
  await check("ĐỀ XUẤT C1: câu ĐÚNG sang câu kế sau 0,4 giây (trắc nghiệm + gõ); câu SAI vẫn chờ Tiếp", () => khoF1(TU_F1, async P => {
    const r = JSON.parse(await P.win.eval(`(async function(){
      curBuckets = null; const bk = await layBuckets();
      const muc = ["od2", "od1", "today"].find(k => (bk[k] || []).length);
      const x = await startReviewBucket(student, muc, bk, true);
      if (!x || !x.session) return JSON.stringify({ loi: "không mở được buổi ôn" });
      const ss = x.session, goc = renderQuestion, out = {};
      curSession = ss; switchView("session");
      const cho = async (i, fn) => {
        ss.current_index = i; renderQuestion();
        let t1 = null; renderQuestion = () => { t1 = performance.now(); };
        await fn(ss.question_order[i]); const t0 = performance.now();
        while (t1 == null && performance.now() - t0 < 1200) await new Promise(r => setTimeout(r, 5));
        renderQuestion = goc; answering = false;
        return t1 == null ? null : Math.round(t1 - t0);
      };
      const q = ss.question_order, iMc = q.findIndex(it => it.options && !it.group),
            iGo = q.findIndex(it => !it.options && !it.group),
            iSai = q.findIndex((it, k) => k !== iMc && it.options && !it.group);
      if (iMc < 0 || iGo < 0 || iSai < 0) return JSON.stringify({ loi: "buổi ôn thiếu câu trắc nghiệm / câu gõ" });
      out.mc = await cho(iMc, it => answer(it, it.correct));
      out.go = await cho(iGo, it => answerTyped(it, it.answer || it.term));
      out.goOk = !!document.querySelector("#session-area .ph-tieu-de") && /Đúng/.test(document.body.textContent);
      out.sai = await cho(iSai, it => answer(it, (it.correct + 1) % it.options.length));
      if (window._reviewProceed) { renderQuestion = () => {}; window._reviewProceed(); renderQuestion = goc; }
      return JSON.stringify(out);
    })()`));
    if (r.loi) return r.loi;
    const gan = ms => ms != null && Math.abs(ms - 400) <= 50;
    if (!gan(r.mc)) return "trắc nghiệm đúng: câu kế hiện sau " + r.mc + " ms (cần 400 ± 50)";
    if (!gan(r.go)) return "gõ đúng: câu kế hiện sau " + r.go + " ms (cần 400 ± 50)";
    return r.sai == null ? true : "câu SAI tự sang câu kế sau " + r.sai + " ms — phải chờ 5 giây hoặc nút Tiếp";
  }));
  await check("ĐỀ XUẤT C4: nối từ nhầm MỘT lần → chỉ từ em chọn trước bị tính sai", () => khoF1(TU_F1.slice(0, 4), async P => {
    const r = JSON.parse(await P.win.eval(`(async function(){
      curBundle = await loadSetBundle(student.id, "setF1");
      const x = await startExerciseSession(student.id, "setF1", "matching_meaning");
      if (!x || !x.session) return JSON.stringify({ loi: "không mở được bài nối từ " + JSON.stringify(x) });
      const ss = x.session, i = ss.question_order.findIndex(it => it.group && it.group.length >= 2);
      if (i < 0) return JSON.stringify({ loi: "bài nối từ không có nhóm ≥ 2 từ" });
      const goc = renderQuestion; curSession = ss; switchView("session");
      ss.current_index = i; renderQuestion(); renderQuestion = () => {};
      const g = ss.question_order[i].group, k = (p, j) => p.sense_id || p.word_id + "#" + j;
      const o = (cot, id) => document.querySelector("#m-" + cot + " .match-item[data-id='" + id + "']");
      o("left", k(g[0], 0)).click(); o("right", k(g[1], 1)).click();       // nhầm đúng một lần
      await new Promise(r => setTimeout(r, 560));
      g.forEach((p, j) => { o("left", k(p, j)).click(); o("right", k(p, j)).click(); });
      await new Promise(r => setTimeout(r, 300));
      renderQuestion = goc;
      return JSON.stringify({ sid: ss.id, chon: g[0].word_id, nham: g[1].word_id });
    })()`));
    if (r.loi) return r.loi;
    const kq = {}; DB.question_attempts.filter(a => a.session_id === r.sid).forEach(a => { kq[a.word_id] = a.result; });
    if (kq[r.chon] !== "wrong") return "từ em chọn trước không bị tính sai: " + JSON.stringify(kq);
    if (kq[r.nham] !== "correct") return "từ bị bấm nhầm cũng bị tính sai: " + JSON.stringify(kq);
    return Object.values(kq).filter(v => v === "wrong").length === 1 ? true : "sai hơn một từ: " + JSON.stringify(kq);
  }));

  // C2 — ĐỒNG HỒ GIẢ cho cả Node (kho giả) lẫn trang (jsdom), như ra-soat-r3.js.
  async function voiDongHo(fn) {
    const RD = Date; let lech = 0;
    const lop = R => class extends R {
      constructor(...a) { if (a.length) super(...a); else super(R.now() + lech); }
      static now() { return R.now() + lech; } };
    const datGio = (d, h, m) => { const [y, mo, dd] = d.split("-").map(Number); lech = RD.UTC(y, mo - 1, dd, h - 7, m) - RD.now(); };
    globalThis.Date = lop(RD); globalThis.__DONG_HO_GIA = win => { win.Date = lop(win.Date); };
    try { return await fn(datGio); }
    finally { globalThis.Date = RD; globalThis.__DONG_HO_GIA = null; }
  }
  const TU_C2 = Array.from({ length: 20 }, (_, i) => ["c2w" + i, "cword" + i + "x", "noun", "nghĩa c2 số " + i, null, null, 2]);
  const EM_F1 = { id: "sF1", display_name: "Em F1", class_id: "cF1" };
  // 23:50 mở buổi ôn mục hôm nay, làm 10 câu đúng (luồng thật). Trả { id, tong }.
  const lamNuaBuoi = (P, n = 10) => P.win.eval(`(async function(){
    curBuckets = null; bustQueryCache(); const bk = await layBuckets();
    const x = await startReviewBucket(student, "today", bk, true);
    const ss = x.session;
    while (ss.current_index < ${n}) await submitAnswer(student.id, ss, ss.question_order[ss.current_index], "correct");
    return JSON.stringify({ id: ss.id, ngay: ss.session_date, tong: ss.question_order.length });
  })()`).then(JSON.parse);
  await check("ĐỀ XUẤT C2: ôn 23:50, tải lại 00:05 → làm tiếp đúng buổi ở câu 11, hôm qua có chuỗi, không rơi sang 'Quá hạn 1 ngày'", () => {
    const D = ds(0), mai = ds(1);
    return voiDongHo(datGio => { datGio(D, 23, 50); return khoF1(TU_C2, async P => {
      const a = await lamNuaBuoi(P);
      if (a.ngay !== D || a.tong < 20) return "cảnh dựng sai: " + JSON.stringify(a);
      P.win.close();
      datGio(mai, 0, 5);
      const P2 = loadPage("hoc-sinh.html", EM_F1);
      try {
        await wait(400);
        const b = JSON.parse(await P2.win.eval(`(async function(){
          curBuckets = null; bustQueryCache();
          await moMucOn("today");
          const ss = curSession;
          if (!ss) return JSON.stringify({ loi: "bấm Ôn tập hôm nay mà không mở được buổi nào" });
          const out = { id: ss.id, cau: ss.current_index };
          for (let k = 0; k < 60 && ss.status !== "completed" && ss.current_index < ss.question_order.length; k++) {
            const it = ss.question_order[ss.current_index];
            if (it.options) await answer(it, it.correct); else await answerTyped(it, it.answer || it.term);
            await new Promise(r => setTimeout(r, 460));
          }
          return JSON.stringify(out);
        })()`));
        if (b.loi) return b.loi;
        if (b.id !== a.id) return "00:05 bấm Ôn tập mở buổi KHÁC, không phải buổi hôm qua (" + b.id + ")";
        if (b.cau !== 10) return "làm tiếp ở câu " + (b.cau + 1) + ", đúng ra câu 11";
        for (let k = 0; k < 60 && !DB.study_sessions.some(x => x.kind === "flow" && x.student_id === "sF1" && String(x.session_date) === D); k++) await wait(100);
        const cu = DB.study_sessions.find(x => x.id === a.id);
        if (cu.status !== "completed") return "làm hết mà buổi hôm qua " + cu.status;
        if (!DB.study_sessions.some(x => x.kind === "flow" && x.student_id === "sF1" && String(x.session_date) === D))
          return "làm xong buổi hôm qua lúc 0h mà hôm qua KHÔNG có dấu chuỗi";
        const od1 = JSON.parse(await P2.win.eval(`(async function(){ curBuckets = null; bustQueryCache();
          const bk = await layBuckets(); return JSON.stringify((bk.od1 || []).map(w => w.id)); })()`));
        return od1.length ? "còn từ rơi sang 'Quá hạn 1 ngày': " + od1.join(",") : true;
      } finally { P2.win.close(); }
    }); });
  });
  // Rà soát cuối (Important #1): hôm qua 55 từ đến hạn → 5 từ vượt trần 50. Tải lại 0:05 thì 5 từ đó nằm ở
  // "Quá hạn 1 ngày" của HÔM NAY — không được bắt hôm qua phải có mục od1 rồi mất chuỗi oan.
  await check("ĐỀ XUẤT C2: hôm qua có từ vượt trần 50 — tải lại 0:05 làm nốt vẫn giữ chuỗi hôm qua", () => {
    const D = ds(0), mai = ds(1);
    const tu55 = Array.from({ length: 55 }, (_, i) => ["c2v" + i, "cvord" + i + "x", "noun", "nghĩa v số " + i, null, null, 2]);
    return voiDongHo(datGio => { datGio(D, 23, 30); return khoF1(tu55, async P => {
      const a = await lamNuaBuoi(P, 40);
      if (a.tong !== 50) return "cảnh dựng sai: buổi " + a.tong + " câu, cần 50 (trần)";
      P.win.close();
      datGio(mai, 0, 5);
      const P2 = loadPage("hoc-sinh.html", EM_F1);
      try {
        await wait(400);
        const b = JSON.parse(await P2.win.eval(`(async function(){
          curBuckets = null; bustQueryCache(); await moMucOn("today");
          const ss = curSession; if (!ss) return JSON.stringify({ loi: "không mở được buổi" });
          const out = { id: ss.id, od1: (_bkLucMoBuoi?.od1 || []).length };
          for (let k = 0; k < 30 && ss.status !== "completed" && ss.current_index < ss.question_order.length; k++) {
            const it = ss.question_order[ss.current_index];
            if (it.options) await answer(it, it.correct); else await answerTyped(it, it.answer || it.term);
            await new Promise(r => setTimeout(r, 460));
          }
          return JSON.stringify(out);
        })()`));
        if (b.loi) return b.loi;
        if (b.id !== a.id) return "không làm tiếp buổi hôm qua";
        if (!b.od1) return "cảnh dựng sai: 5 từ vượt trần không nằm ở 'Quá hạn 1 ngày' hôm nay";
        const coDau = () => DB.study_sessions.some(x => x.kind === "flow" && x.student_id === "sF1" && String(x.session_date) === D);
        for (let k = 0; k < 60 && !coDau(); k++) await wait(100);
        return coDau() ? true : "làm hết 50 từ của buổi hôm qua mà hôm qua mất chuỗi (phần vượt trần chặn dấu)";
      } finally { P2.win.close(); }
    }); });
  });
  await check("ĐỀ XUẤT C2 (đối chứng): tải lại lúc 03:30 → luật cũ, buổi hôm qua đóng, không làm tiếp", () => {
    const D = ds(0), mai = ds(1);
    return voiDongHo(datGio => { datGio(D, 23, 50); return khoF1(TU_C2, async P => {
      const a = await lamNuaBuoi(P);
      P.win.close();
      datGio(mai, 3, 30);
      const P2 = loadPage("hoc-sinh.html", EM_F1);
      try {
        await wait(400);
        const b = JSON.parse(await P2.win.eval(`(async function(){
          curBuckets = null; bustQueryCache(); const bk = await layBuckets();
          const x = await startReviewBucket(student, "today", bk, true);
          return JSON.stringify({ id: x.session && x.session.id, od1: (bk.od1 || []).length }); })()`));
        if (b.id === a.id) return "03:30 vẫn làm tiếp buổi hôm qua — luật cũ phải đóng nó";
        const cu = DB.study_sessions.find(x => x.id === a.id);
        if (cu.status !== "abandoned") return "03:30 buổi hôm qua không bị đóng: " + cu.status;
        return b.od1 === 10 ? true : "10 từ chưa làm phải sang 'Quá hạn 1 ngày', đang " + b.od1;
      } finally { P2.win.close(); }
    }); });
  });

  // C3 — NGÀY ĐÓNG BĂNG CHUỖI (đề xuất 17). demChuoi là hàm DUY NHẤT đếm chuỗi.
  check("ĐỀ XUẤT C3: demChuoi — đóng băng 1 ngày thiếu, thiếu 2 ngày liền thì đứt, mỗi 7 ngày 1 lần", () => {
    const o = JSON.parse(F.win.eval(`(function(){
      const t = (co, hom, ranh) => demChuoi(new Set(co.map(d => "2026-03-" + d)), "2026-03-" + hom,
                                           new Set((ranh || []).map(d => "2026-03-" + d)));
      return JSON.stringify({
        mot: t(["06","07","09","10"], "10"),
        haiLien: t(["07","10"], "10"),
        cach3: t(["01","02","04","05","07","08","09","10"], "10"),
        cach8: t(["01","03","04","05","06","07","08","09","11","12"], "12"),
        chuaHomNay: t(["07","08","09"], "10"),
        homQuaThieu: t(["07","08"], "10"),
        ranh: t(["08","10"], "10", ["09"]) });
    })()`));
    const sai = [];
    const ky = (ten, chuoi, bang) => { const r = o[ten];
      if (r.chuoi !== chuoi) sai.push(`${ten}: chuỗi ${r.chuoi}, đúng ${chuoi}`);
      if (bang && JSON.stringify(r.ngayDongBang) !== JSON.stringify(bang)) sai.push(`${ten}: đóng băng ${JSON.stringify(r.ngayDongBang)}`); };
    ky("mot", 4, ["2026-03-08"]);             // có, có, THIẾU, có, có
    ky("haiLien", 1, []);                     // có, THIẾU, THIẾU, có
    ky("cach3", 4);                           // lần thiếu sau (cách 3 ngày) làm đứt
    ky("cach8", 10, ["2026-03-02", "2026-03-10"]);   // cách 8 ngày: cả hai được giữ
    ky("chuaHomNay", 3); ky("homQuaThieu", 0); ky("ranh", 3);
    return sai.length ? sai.join(" · ") : true;
  });
  await check("ĐỀ XUẤT C3: trang chủ · biểu đồ · bản in · game cho CÙNG một số khi có ngày đóng băng; câu 🧊 hiện ra", async () => {
    const nS = DB.study_sessions.length, ngay = [-6, -5, -3, -2, -1, 0].map(ds);
    ngay.forEach((d, i) => DB.study_sessions.push({ id: "c3f" + i, student_id: "sC3", kind: "flow",
      status: "in_progress", session_date: d, created_at: new Date().toISOString() }));
    try {
      const hoi = P => P.win.eval(`(async function(){ bustQueryCache();
        const act = await getStudentActivity("sC3"); const ser = await activitySeries("sC3", 14);
        return JSON.stringify({ chuoi: act.streak, bang: act.ngayDongBang, ngayChuoi: act.ngayChuoi,
          bd: chartKpis(ser, { tuDangHoc: 30 }),
          loi: loiGiuChuoi({ od2: [], od1: [], today: [] }, { done: {}, inProg: {} }, true, act.ngayDongBang) }); })()`).then(JSON.parse);
      const em = await hoi(F), thay = await hoi(FA);
      const GR = require(path.join(APP, "js", "game-rules.js"));
      const luat = JSON.parse(JSON.stringify(GR.LUAT));
      luat.chuoi.toiDaNgay = 99; luat.chuoi.xpMoiNgay = 1; luat.thuongXongOnHomNay = 0;
      const xp = GR.lichSuXP({ luot: [], ngayXongOn: ngay, ngayChuoi: em.ngayChuoi }, luat);
      const game = xp.length ? xp[xp.length - 1].xpChuoi : null;
      const so = { "trang chủ": em.chuoi, "biểu đồ": +layChiSo(em.bd, "Đạt chuỗi"), "bản in (trang thầy)": thay.chuoi, game };
      if (Object.values(so).some(v => v !== 6)) return "khác nhau hoặc khác 6: " + JSON.stringify(so);
      const dd = ds(-4).slice(8, 10) + "/" + ds(-4).slice(5, 7);
      if (!/<svg/.test(em.loi) || !em.loi.includes("</svg> Hôm " + dd + " được giữ chuỗi (mỗi 7 ngày được giữ 1 lần)")) return "thiếu câu 🧊: " + em.loi;
      return true;
    } finally { DB.study_sessions.length = nS; await F.win.eval(`bustQueryCache()`); await FA.win.eval(`bustQueryCache()`); }
  });

  // ĐỀ XUẤT C — 3 điểm nhỏ điều phối giao thêm (11/12/2026)
  check("ĐỀ XUẤT C · nhỏ 1: câu 🧊 chỉ xét 7 ngày gần nhất (hôm nay + 6 ngày trước)", () => {
    const o = JSON.parse(F.win.eval(`JSON.stringify({
      bay: loiGiuChuoi({ od2: [], od1: [], today: [] }, { done: {}, inProg: {} }, true, [addDaysStr(-7)]),
      sau: loiGiuChuoi({ od2: [], od1: [], today: [] }, { done: {}, inProg: {} }, true, [addDaysStr(-6)]) })`));
    if (/<svg|được giữ/.test(o.bay)) return "ngày đóng băng cách 7 ngày vẫn hiện 🧊: " + o.bay;
    return /<svg.*được giữ chuỗi/.test(o.sau) ? true : "ngày đóng băng cách 6 ngày không hiện 🧊: " + o.sau;
  });
  await check("ĐỀ XUẤT C · nhỏ 2: sáng sau ngày hụt (còn đóng băng) → chip + khối Hôm nay 'Làm xong hôm nay để giữ chuỗi N ngày 🧊', không hiện 0", async () => {
    const t = JSON.parse(F.win.eval(`JSON.stringify({
      con: demChuoi(["2026-03-06","2026-03-07","2026-03-08"], "2026-03-10").choGiu,
      het: demChuoi(["2026-03-03","2026-03-05","2026-03-06","2026-03-07","2026-03-08"], "2026-03-10").choGiu,
      lien: demChuoi(["2026-03-07","2026-03-08"], "2026-03-11").choGiu })`));
    if (t.con !== 3) return "demChuoi.choGiu = " + t.con + ", đúng 3";
    if (t.het !== 0) return "đã đóng băng trong 7 ngày mà vẫn hứa giữ chuỗi: " + t.het;
    if (t.lien !== 0) return "hụt 2 ngày liền mà vẫn hứa giữ chuỗi: " + t.lien;
    const nS = DB.study_sessions.length;
    [-5, -4, -3, -2].forEach((n, i) => DB.study_sessions.push({ id: "c3n" + i, student_id: "sC3n", kind: "flow",
      status: "in_progress", session_date: ds(n), created_at: new Date().toISOString() }));
    try {
      const o = JSON.parse(await F.win.eval(`(async function(){ bustQueryCache();
        const cu = _homeAct; const act = await getStudentActivity("sC3n");
        _homeAct = act; veDauTrangChu(); const chip = document.getElementById("chip-chuoi");
        const kq = { streak: act.streak, chip: chip.textContent.trim(), title: chip.title,
          loi: loiGiuChuoi({ od2: [], od1: [], today: [{ id: "x" }] }, { done: {}, inProg: {}, wrong: {} }, false, act.ngayDongBang, act.choGiuChuoi) };
        _homeAct = cu; veDauTrangChu(); return JSON.stringify(kq); })()`));
      const cau = "Làm xong hôm nay để giữ chuỗi 4 ngày " + F.win.eval(`icon("snow")`) + " (hôm qua hụt — mỗi 7 ngày được giữ 1 lần).";
      if (o.streak !== 0) return "chuỗi chính thức phải vẫn 0 (luật), đang " + o.streak;
      if (!/4/.test(o.chip) || !/chờ giữ chuỗi/.test(o.chip) || !cau.startsWith(o.title) || !o.title) return "chip: «" + o.chip + "» title «" + o.title + "»";
      return o.loi === cau ? true : "khối Hôm nay: " + o.loi;
    } finally { DB.study_sessions.length = nS; await F.win.eval(`bustQueryCache()`); }
  });
  await check("ĐỀ XUẤT C · nhỏ 3: tải lại trong 0h–3h → khối Hôm nay nhắc buổi hôm qua, nút chính mở đúng buổi đó", () => {
    const D = ds(0), mai = ds(1);
    const tu = TU_C2.concat(Array.from({ length: 5 }, (_, i) => ["c2x" + i, "cxord" + i + "x", "noun", "nghĩa x " + i, null, null, 2, -1]));
    return voiDongHo(datGio => { datGio(D, 23, 50); return khoF1(tu, async P => {
      const a = await lamNuaBuoi(P);
      P.win.close();
      datGio(mai, 0, 5);
      const P2 = loadPage("hoc-sinh.html", EM_F1);
      try {
        await wait(400);
        const b = JSON.parse(await P2.win.eval(`(async function(){
          curBuckets = null; bustQueryCache(); await renderReviewBuckets();
          const goal = document.getElementById("goal-card").textContent.replace(/\\s+/g, " ");
          const nut = document.getElementById("cta-main").textContent.replace(/\\s+/g, " ").trim();
          await ctaGo();
          return JSON.stringify({ goal, nut, id: curSession && curSession.id, cau: curSession && curSession.current_index }); })()`));
        if (!b.goal.includes("Em còn dở buổi ôn hôm qua — làm tiếp trước 3 giờ sáng để giữ chuỗi."))
          return "khối Hôm nay không nhắc buổi hôm qua: " + b.goal.slice(0, 160);
        if (b.id !== a.id || b.cau !== 10) return "nút chính («" + b.nut + "») không mở đúng buổi hôm qua ở câu 11";
        return true;
      } finally { P2.win.close(); }
    }); });
  });

  // ============================================================
  // ĐỀ XUẤT D (10/12/2026) — tốc độ lần mở đầu
  // ============================================================
  // D1: thư viện Supabase tự chứa (js/supabase.js) — nhà mạng chặn jsDelivr là web trắng; trang
  // đăng nhập nạp CSS riêng nhỏ thay cho style.css 246 KB chặn vẽ.
  {
    const GOC = path.join(__dirname, "..");
    const doc = f => fs.readFileSync(path.join(GOC, "vocab-app", f), "utf8");
    const TRANG_SB = ["hoc-sinh.html", "admin.html", "dang-nhap.html", "admin-login.html", "doan-tu.html", "game-thu.html"];
    const TRANG_DN = ["dang-nhap.html", "admin-login.html"];
    // Chạy thật bước cài của service worker, lấy danh sách vỏ nó đem cache.
    const voSW = async () => {
      const vm = require("vm"), tay = {}, ra = [];
      const ctx = { console: { warn() {}, log() {}, error() {} }, URL,
        caches: { open: async () => ({ addAll: async l => ra.push(...l.map(r => r.url)), put: async () => {} }) },
        fetch: async () => ({ ok: false, status: 0 }), Request: function (u) { this.url = String(u); },
        self: { location: { origin: "https://pisa.test" }, skipWaiting: async () => {}, addEventListener: (t, f) => { tay[t] = f; } } };
      vm.createContext(ctx); vm.runInContext(doc("service-worker.js"), ctx);
      let cho; tay.install({ waitUntil: p => { cho = p; } }); await cho;
      return ra;
    };

    check("ĐỀ XUẤT D1: không trang nào còn nạp gì từ cdn.jsdelivr.net", () => {
      const f = fs.readdirSync(path.join(GOC, "vocab-app")).filter(f => /\.(html|js)$/.test(f))
        .filter(f => doc(f).includes("cdn.jsdelivr.net"));
      return f.length ? "còn ở: " + f.join(", ") : true;
    });
    check("ĐỀ XUẤT D1: 6 trang nạp js/supabase.js tự chứa (bản 2.119.0) trước các js/*.js khác", () => {
      const p = path.join(GOC, "vocab-app/js/supabase.js");
      if (!fs.existsSync(p)) return "thiếu vocab-app/js/supabase.js";
      const lib = fs.readFileSync(p, "utf8");
      if (!/^var supabase=/.test(lib) || !lib.includes("2.119.0")) return "js/supabase.js không phải bản UMD 2.119.0";
      const loi = TRANG_SB.filter(f => { const h = doc(f), i = h.indexOf('<script src="js/supabase.js"></script>');
        return i < 0 || i > h.search(/<script src="js\/(?!supabase)/); });
      return loi.length ? "chưa nạp đúng: " + loi.join(", ") : true;
    });
    check("ĐỀ XUẤT D1: 2 trang đăng nhập nạp css/dang-nhap.css (≤ 30 KB), không nạp style.css", () => {
      const p = path.join(GOC, "vocab-app/css/dang-nhap.css");
      if (!fs.existsSync(p)) return "thiếu css/dang-nhap.css";
      if (fs.statSync(p).size > 30 * 1024) return "dang-nhap.css " + fs.statSync(p).size + " byte > 30 KB";
      const loi = TRANG_DN.filter(f => doc(f).includes("css/style.css") || !doc(f).includes('href="css/dang-nhap.css"'));
      return loi.length ? "còn nạp style.css / thiếu dang-nhap.css: " + loi.join(", ") : true;
    });
    check("ĐỀ XUẤT D1: dang-nhap.css khớp style.css hiện tại (sửa style.css mà quên sinh lại là đỏ)", () => {
      const p = path.join(GOC, "vocab-app/css/dang-nhap.css");
      if (!fs.existsSync(p)) return "thiếu css/dang-nhap.css";
      const { sinhCssDangNhap } = require("./tach-css-dang-nhap.js");
      return fs.readFileSync(p, "utf8") === sinhCssDangNhap() ? true : "lệch — chạy: node kiem-thu/tach-css-dang-nhap.js";
    });
    await check("ĐỀ XUẤT D1: service worker cache js/supabase.js và css/dang-nhap.css cùng vỏ", async () => {
      const vo = await voSW(), thieu = ["js/supabase.js", "css/dang-nhap.css"].filter(f => !vo.includes(f));
      return thieu.length ? "vỏ thiếu: " + thieu.join(", ") : true;
    });
  }

  // D2 (đề xuất 12): kho có V25 → Tổng quan nhận số tính sẵn, KHÔNG kéo srs_states/srs_tat_ca về máy.
  // Kho chưa có V25 → đường cũ. Hai đường phải ra CÙNG con số (cảnh G2: 12 từ chờ tới lượt + từ nợ + từ nghỉ).
  await check("ĐỀ XUẤT D2: kho có V25 thì Tổng quan không đọc srs_states/srs_tat_ca; có hay không V25 số y hệt", async () => {
    const id = "sD2", nS = DB.students.length, tu = i => id + "w" + i, srs = [];
    for (let i = 1; i <= 66; i++) srs.push(i <= 50
      ? { word_id: tu(i), stage: 3, correct_days: 3, lapses: 0, is_retired: false, self_retired: false, next_review_date: dsRV(2) }
      : i <= 62 ? { word_id: tu(i), stage: 4, correct_days: 5, lapses: 0, is_retired: false, self_retired: false, next_review_date: dsRV(-1) }
      : { word_id: tu(i), stage: 1, correct_days: 0, lapses: 0, is_retired: i === 63, self_retired: false,
          auto_qua_han: i >= 64, next_review_date: dsRV(i === 66 ? 0 : -4) });
    DB.students.push({ id, display_name: "Em D2", username: id, class_id: null, is_active: true });
    const don = dungEmF(id, 66, null, srs);
    globalThis.TQ_JS = FA.win.tomTatTongQuanJs;
    const xem = async v25 => {
      V25_BAT = v25; FA.win.eval("for (const k in _coHamTomTat) delete _coHamTomTat[k]; bustQueryCache()"); RPC_GOI.length = 0; globalThis.QLOG = [];
      await FA.win.eval("_loadOverviewThat()");
      const docSrs = globalThis.QLOG.filter(t => t === "srs_states").length + RPC_GOI.filter(r => r.ten === "srs_tat_ca").length;
      globalThis.QLOG = null;
      return { docSrs, so: FA.win.eval(`JSON.stringify({ tom: ovCache.tom, lop: ovCache.lop,
        em: [ovCache.per["${id}"].learned, ovCache.per["${id}"].due] })`) };
    };
    try {
      DB.study_sessions.push({ id: id + "flow", student_id: id, kind: "flow", status: "in_progress", session_date: dsRV(-1) });
      const cu = await xem(false), moi = await xem(true);
      DB.study_sessions = DB.study_sessions.filter(x => x.id !== id + "flow");
      const cuK = await xem(false), moiK = await xem(true);
      const loi = [];
      if (moi.docSrs || moiK.docSrs) loi.push(`kho có V25 mà Tổng quan vẫn đọc srs ${moi.docSrs} lượt`);
      if (!cu.docSrs) loi.push("dựng sai cảnh: kho chưa V25 mà không đọc srs");
      if (moi.so !== cu.so) loi.push("có flow: số V25 ≠ đường cũ " + moi.so.slice(0, 200) + " | " + cu.so.slice(0, 200));
      if (moiK.so !== cuK.so) loi.push("không flow: số V25 ≠ đường cũ");
      const od = o => JSON.parse(o.so).tom.od;
      if (od(cuK) - od(cu) !== 12) loi.push(`dựng sai cảnh: bỏ flow mà 'Từ quá hạn' chênh ${od(cuK) - od(cu)} (phải 12)`);
      return loi.length ? loi.join(" · ") : true;
    } finally { V25_BAT = false; globalThis.QLOG = null; DB.students.length = nS; don(); FA.win.eval("bustQueryCache()"); }
  });

  // ============================================================
  // ĐỀ XUẤT E1 (11/12/2026) — trang thầy: 7 điểm hoãn của nhóm A (kế hoạch 2026-12-11-don-viec-con-lai.md)
  // ============================================================
  // Em riêng ở lớp riêng: làm bài `last` ngày trước, ngày rảnh theo kieuNgay(i), các dòng srs cho sẵn.
  function dungEmE1(id, lop, last, kieuNgay, srs) {
    const nC = DB.classes.length, nS = DB.students.length;
    DB.classes.push({ id: lop, name: "Lớp " + lop, sort_order: 60, level: null });
    DB.students.push({ id, display_name: "Em " + id, username: id, class_id: lop, is_active: true });
    const don = dungEmF(id, srs.length, null, srs.map((r, i) => ({ word_id: id + "w" + (i + 1), stage: 3, correct_days: 3,
      lapses: 0, is_retired: false, self_retired: false, last_result_date: dsRV(-9), ...r })));
    if (last != null) {
      const luc = new Date(Date.parse(dsRV(-last) + "T05:00:00Z")).toISOString();
      for (let k = 0; k < 12; k++) DB.question_attempts.push({ id: id + "q" + k, student_id: id, session_id: "x", word_id: "w1",
        question_id: null, exercise_kind: "meaning_mc", result: "correct", is_first_of_day: k === 0, answered_at: luc });
    }
    const dau = dauNgayF(id, 30, kieuNgay || (() => null));
    return () => { dau(); don(); DB.classes.length = nC; DB.students.length = nS; FA.win.eval("bustQueryCache()"); };
  }
  const chuE1 = el => (el?.textContent || "").replace(/\s+/g, " ").trim();
  await check("ĐỀ XUẤT E1.1: chip lọc nhanh Tiến độ ghi 'im ắng' TRỪ ngày rảnh (imAngCua), không daysSince thô", async () => {
    // làm bài 8 ngày trước, 6 ngày rảnh sau đó → im ắng 2 ngày; 2 từ quá hạn 9 ngày → có trong chip 'bỏ quên'
    const W = FA.win, d = W.document;
    const don = dungEmE1("sE1a", "cE1a", 8, i => i >= 1 && i <= 6 ? "visit" : null,
      [{ next_review_date: dsRV(-9) }, { next_review_date: dsRV(-9) }]);
    try {
      await W.eval("loadProgressData()");
      W.eval("_quickKey = 'overdue'; renderQuickChips()");
      const dong = [...d.querySelectorAll("#pg-quick-result .rowlink")].find(b => /sE1a/.test(b.getAttribute("onclick")));
      const t = chuE1(dong), loi = [];
      if (!dong) return "em không có trong chip 'Em có từ quá hạn'";
      if (/im ắng 8 ngày/.test(t)) loi.push(`còn đếm thô 8 ngày: "${t}"`);
      if (!/học 8 ngày trước · trừ 6 ngày rảnh/.test(t)) loi.push(`thiếu 'học 8 ngày trước': "${t}"`);
      return loi.length ? loi.join(" · ") : true;
    } finally { W.eval("_quickKey = null; renderQuickChips()"); don(); }
  });

  await check("ĐỀ XUẤT E1.2: 'đến hạn' MỘT nghĩa (denHanRoi: hôm nay hoặc đã trễ, gồm từ chờ duyệt) — Tổng quan = Tiến độ = Lớp & HS", async () => {
    // 1 từ hạn hôm nay · 1 từ trễ 5 ngày (bỏ quên) · 1 từ chờ duyệt hạn hôm nay → đến hạn 3 ở mọi màn
    const W = FA.win, d = W.document, id = "sE1b", loi = [];
    const don = dungEmE1(id, "cE1b", 0, null, [{ next_review_date: dsRV(0) }, { next_review_date: dsRV(-5) },
      { next_review_date: dsRV(0), self_retired: true, is_retired: true }]);
    try {
      await W.eval("_loadOverviewThat()");
      const tq = W.eval(`ovCache.per["${id}"]?.due`);
      if (tq !== 3) loi.push(`dựng sai cảnh: Tổng quan đến hạn ${tq} (phải 3)`);
      await W.eval("loadProgressData()");
      await W.eval("openClassProgress('cE1b')");
      const han = chuE1(d.querySelector(`#pgc-students .stu-row[onclick*="${id}"] .stu-han`));
      if (!/\b3 đến hạn/.test(han)) loi.push(`Tiến độ › lớp, dòng em: "${han}" (phải '3 đến hạn')`);
      await W.eval(`openStudentProgress("${id}")`);
      const o = [...d.querySelectorAll("#dt-tiles .tile")].find(t => /Từ đến hạn ôn/.test(t.textContent));
      if (chuE1(o?.querySelector(".t-val")) !== "3") loi.push(`Tiến độ › một em, ô 'Từ đến hạn ôn': "${chuE1(o)}"`);
      await W.eval("loadClasses()");
      const dau = chuE1(d.querySelector(`#cls-cards [data-class-wrap="cE1b"] .lop-dau`));
      if (!/\b3 từ đến hạn\/em/.test(dau)) loi.push(`Lớp & HS, đầu lớp: "${dau.slice(0, 160)}" (phải '3 từ đến hạn/em')`);
      return loi.length ? loi.join(" · ") : true;
    } finally { don(); }
  });

  await check("ĐỀ XUẤT E1.3: 'lâu nhất N ngày' chỉ tính từ bỏ quên thật, không gồm từ chờ tới lượt", async () => {
    // từ nợ trễ 3 ngày (luôn bỏ quên) + từ thường trễ 8 ngày mà em giữ chuỗi 8 ngày liền (chờ tới lượt) → lâu nhất 3
    const W = FA.win, d = W.document, id = "sE1c", loi = [];
    const don = dungEmE1(id, "cE1c", 1, i => i >= 1 && i <= 8 ? "flow" : null, [
      { stage: 1, correct_days: 0, next_review_date: dsRV(-3), auto_qua_han: true }, { next_review_date: dsRV(-8) }]);
    try {
      await W.eval("loadProgressData()");
      await W.eval("openClassProgress('cE1c')");
      const tip = d.querySelector(`#pgc-students .stu-row[onclick*="${id}"] .stu-han .badge.red`)?.getAttribute("data-tip") || "";
      if (tip !== "lâu nhất 3 ngày") loi.push(`dòng em: "${tip}" (phải 'lâu nhất 3 ngày')`);
      await W.eval(`openStudentProgress("${id}")`);
      const o = chuE1([...d.querySelectorAll("#dt-tiles .tile")].find(t => /Từ đã quá hạn/.test(t.textContent)));
      if (!/lâu nhất 3 ngày/.test(o)) loi.push(`ô 'Từ đã quá hạn': "${o}"`);
      return loi.length ? loi.join(" · ") : true;
    } finally { don(); }
  });

  await check("ĐỀ XUẤT E1.4: chuông 'từ quá hạn ôn từ 7 ngày' (longOv) chỉ đếm bỏ quên thật, không kêu từ chờ tới lượt", async () => {
    // 3 từ trễ 8 ngày; có dấu flow 8 ngày liền tới hôm qua → cả 3 là phần chờ tới lượt → không kêu
    const W = FA.win, id = "sE1d";
    const don = dungEmE1(id, "cE1d", 1, null, [1, 2, 3].map(() => ({ next_review_date: dsRV(-8) })));
    const xem = async () => { W.eval("bustQueryCache()"); await W.eval("loadNotifications()");
      return W.eval(`_notisAll.some(n => n.key === "longov|${id}")`); };
    try {
      const khong = await xem();
      const dau = dauNgayF(id, 9, i => i >= 1 && i <= 8 ? "flow" : null);
      let co; try { co = await xem(); } finally { dau(); }
      const loi = [];
      if (!khong) loi.push("dựng sai cảnh: không flow mà chuông không kêu");
      if (co) loi.push("chờ tới lượt mà chuông vẫn kêu 'quá hạn ôn từ 7 ngày'");
      return loi.length ? loi.join(" · ") : true;
    } finally { don(); }
  });

  check("ĐỀ XUẤT E1.5: khung 'Em cần nhắc hôm nay' có tiêu đề + khung chờ xám trước khi tải, không rỗng", () => {
    // HTML tĩnh (chưa chạy script) = đúng cái thầy thấy trong lúc chờ mạng
    const d = new JSDOM(A.src).window.document, box = d.getElementById("ov-nhac"), loi = [];
    if (!box) return "không có #ov-nhac";
    if (!/Em cần nhắc hôm nay/.test(box.textContent)) loi.push("trước khi tải chưa có tiêu đề");
    if (!box.querySelector(".sk")) loi.push("trước khi tải không có khung chờ xám (.sk)");
    if (!d.getElementById("ov-nhac-tieu")) loi.push("aria-labelledby trỏ vào phần tử chưa có");
    return loi.length ? loi.join(" · ") : true;
  });

  await check("ĐỀ XUẤT E1.6: em chỉ vắng vào ngày rảnh → 'nghỉ 3 ngày rảnh' một cụm, không 'nghỉ ngày rảnh · trừ 3 ngày rảnh'", async () => {
    // làm bài 3 ngày trước; 3 ngày từ đó tới nay đều là ngày rảnh → im ắng 0
    const W = FA.win, d = W.document, id = "sE1f", loi = [];
    const don = dungEmE1(id, "cE1f", 3, i => i <= 2 ? "visit" : null, [{ next_review_date: dsRV(5) }]);
    try {
      await W.eval("loadProgressData()");
      await W.eval("openClassProgress('cE1f')");
      const t = chuE1(d.querySelector(`#pgc-students .stu-row[onclick*="${id}"] .stu-last`));
      if (t !== "nghỉ 3 ngày rảnh") loi.push(`Tiến độ › lớp: "${t}"`);
      await W.eval("loadClasses()");
      const l = dongLop(id);
      if (!/nghỉ 3 ngày rảnh/.test(l) || /trừ \d+ ngày rảnh/.test(l)) loi.push(`Lớp & HS: "${l.slice(0, 200)}"`);
      return loi.length ? loi.join(" · ") : true;
    } finally { don(); }
  });

  await check("ĐỀ XUẤT E1.7: máy chặn clipboard → ô chữ dự phòng của 'Chép danh sách' còn nguyên sau khi bảng tin vẽ lại", async () => {
    const W = FA.win, d = W.document, cbCu = Object.getOwnPropertyDescriptor(W.navigator, "clipboard"), cu = W.eval("JSON.stringify(ovCache && ovCache.nhac || null)");
    try {
      W.eval(`ovCache.nhac = [{ id: "x1", ten: "Em E1g", lop: "L", lyDo: "im ắng 5 ngày" }]; veNhac();`);
      Object.defineProperty(W.navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("chặn")) } });
      [...d.querySelectorAll("#ov-nhac button")].find(b => /Chép danh sách/.test(b.textContent)).click();
      await new Promise(r => setTimeout(r, 10));
      if (!d.querySelector("#ov-nhac textarea")) return "dựng sai cảnh: clipboard lỗi mà không hiện ô chữ";
      W.eval("veBangTin()");   // _ac / Tổng quan về sau → vẽ lại
      const ta = d.querySelector("#ov-nhac textarea");
      if (!ta) return "vẽ lại bảng tin làm mất ô chữ dự phòng";
      return /- Em E1g \(L\): im ắng 5 ngày/.test(ta.value) ? true : `ô chữ sai nội dung: ${JSON.stringify(ta.value)}`;
    } finally {
      if (cbCu) Object.defineProperty(W.navigator, "clipboard", cbCu); else delete W.navigator.clipboard;
      W.eval(`ovCache.nhac = ${cu}; document.querySelector("#ov-nhac textarea")?.remove(); veNhac();`);
    }
  });

  // ============================================================
  // ĐỀ XUẤT E2 (11/12/2026) — V2: "từ mới trong tuần" lúc mở trang = lúc đang học (V26)
  // ============================================================
  // Cảnh rà soát V2: thầy/cô ➕ Giao thêm từ (dòng bậc 1 có sẵn), em học trong BÀI TẬP. Đang học
  // recordAttempt đếm 0 (đúng); mở lại trang demTuMoiTuanNay đếm thành từ mới. V26 lưu cờ tu_moi.
  await check("ĐỀ XUẤT E2 V2: kho V26 — từ giao thêm học trong bài tập không thành từ mới lúc mở trang; tổng khớp lúc đang học", async () => {
    const sid = "sE2v2", ss = "ssE2v2", cuBat = RPC_BAT, cuVer = RPC_VER, loi = [];
    const nS = DB.study_sessions.length;
    const don = () => {
      DB.srs_states = DB.srs_states.filter(x => x.student_id !== sid);
      DB.question_attempts = DB.question_attempts.filter(x => x.student_id !== sid);
      DB.study_sessions.length = nS;
    };
    const dung = () => {
      don();
      DB.study_sessions.push({ id: ss, student_id: sid, set_id: "set1", kind: "exercise", mode: "meaning_mc",
        round_no: 1, status: "in_progress", session_date: ngayThu(Date.now()), current_index: 0, state: {},
        question_order: [{ word_id: "wE2a" }, { word_id: "wE2b" }] });
      // wE2a: thầy/cô giao thêm (bậc 1, chưa trả lời) · wE2b: chưa có dòng (bậc 0) — từ mới thật
      DB.srs_states.push({ id: "srsE2a", student_id: sid, word_id: "wE2a", stage: 1, correct_days: 0, lapses: 0,
        is_retired: false, self_retired: false, auto_qua_han: false, next_review_date: ngayThu(Date.now()), last_result_date: null });
    };
    const lam = () => S.win.eval(`(async function(){
      _coCotTuMoi = null; _choGuiLai = [0,0,0];
      try {
        const a = await recordAttempt("${sid}", "${ss}", "wE2a", null, "meaning_mc", "correct", { nextIndex: 1, done: false }, "${ss}:0:wE2a", 0, null);
        const b = await recordAttempt("${sid}", "${ss}", "wE2b", null, "meaning_mc", "wrong", { nextIndex: 2, done: true }, "${ss}:1:wE2b", 1, null);
        const dem = await demTuMoiTuanNay("${sid}");
        return JSON.stringify({ dangHoc: (a.tuMoi ? 1 : 0) + (b.tuMoi ? 1 : 0), dem, coCot: _coCotTuMoi });
      } finally { _choGuiLai = [400,1200,3000]; }
    })()`).then(JSON.parse);
    try {
      RPC_BAT = true; RPC_VER = 26; dung();
      const v26 = await lam();
      const co = w => (DB.question_attempts.find(a => a.student_id === sid && a.word_id === w) || {}).tu_moi;
      if (co("wE2a") !== false || co("wE2b") !== true) loi.push(`kho V26 không lưu cờ đúng: wE2a=${co("wE2a")} (phải false), wE2b=${co("wE2b")} (phải true)`);
      if (v26.dangHoc !== 1) loi.push("lúc đang học đếm " + v26.dangHoc + " (phải 1)");
      if (v26.dem !== v26.dangHoc) loi.push(`kho V26: mở trang đếm ${v26.dem}, lúc đang học ${v26.dangHoc} — vẫn lệch (V2)`);
      // kho CHƯA chạy V26: web đọc thiếu cột → lùi về đếm cũ, KHÔNG lỗi (cảnh V2 cũ: 2)
      RPC_VER = 25; dung();
      const v25 = await lam();
      if (v25.coCot !== false) loi.push("kho V25 mà không nhận ra thiếu cột tu_moi");
      if (v25.dem !== 2) loi.push("kho V25 đếm " + v25.dem + " — phải giữ nguyên luật cũ (2)");
      return loi.length ? loi.join(" · ") : true;
    } catch (e) { return "nổ lỗi: " + (e?.message || e); }
    finally { RPC_BAT = cuBat; RPC_VER = cuVer; don(); S.win.eval("_coCotTuMoi = null"); }
  });
  await check("ĐỀ XUẤT E2 V2: cờ tu_moi cùng một biểu thức với tuMoi trả về, chỉ gửi trong p_srs của hàm V15", () => {
    const t = S.src.replace(/^\s*\/\/.*$/gm, "");
    if (!/ghiLuotNguyenKhoi\(row, srsMoi, tienDoPhien, idem, oCau, senseId,\s*laTraLoiThat && chuaVaoBac1 && \(upd\.stage \|\| 0\) >= 1\)/.test(t))
      return "recordAttempt không gửi cờ từ mới (cùng luật chuaVaoBac1) xuống hàm ghi";
    if (!/p_srs: srsMoi && \{ \.\.\.srsMoi, tu_moi: !!tuMoi \}/.test(t)) return "cờ không đi trong p_srs của hàm ghi";
    // tu_moi là cờ của LƯỢT trả lời, không phải cột của srs_states
    const d = t.match(/function dungSrsMoi\([\s\S]*?\n\}/);
    return d && /tu_moi/.test(d[0]) ? "dungSrsMoi có tu_moi — đó là cờ của lượt, không phải cột srs_states" : true;
  });

  // ============================================================
  // ĐỀ XUẤT E2 (11/12/2026) — MẤT MẠNG GIỮA LÚC ĐANG LÀM BÀI
  // ============================================================
  // Câu đã làm không mất · câu lỗi tiếng Việt qua loiDeHieu · có Thử lại · mạng về làm tiếp ĐÚNG câu.
  {
    const rotMang = { message: "Failed to fetch" };
    const BANG = ["question_attempts", "srs_states", "study_sessions", "flashcard_marks"];
    const tatMang = () => { const cu = {}; BANG.forEach(t => { cu["d" + t] = LOI_DOC[t]; cu["g" + t] = LOI_GHI[t];
      LOI_DOC[t] = rotMang; LOI_GHI[t] = rotMang; }); return () => BANG.forEach(t => { LOI_DOC[t] = cu["d" + t]; LOI_GHI[t] = cu["g" + t]; }); };
    const cho = ms => new Promise(r => setTimeout(r, ms));
    const CAU_MANG = await S.win.eval(`loiDeHieu({ message: "Failed to fetch" })`);
    const dungPhien = (id, kind, go) => S.win.eval(`(function(){
      switchView("session");
      const mk = (id, term, def) => ({ id, term, phonetic:"/" + term + "/", word_senses:[
        { id:"s"+id, part_of_speech:"n", definition:def, word_synonyms:[] }] });
      const T = [["mm1","habitat","môi trường sống"],["mm2","drought","hạn hán"],["mm3","emission","khí thải"],["mm4","pollution","sự ô nhiễm"]];
      curBundle = { all: T.map(t => mk(...t)) };
      const cau = T.slice(0, 3).map(([w, term], i) => ${go}
        ? { kind:"cloze_type", word_id:w, term, question_id:"q"+w, prompt:"Câu ______ số " + i, answer:term, hint:term.length, first:term[0] }
        : { kind:"meaning_mc", word_id:w, term, question_id:"q"+w, prompt:term + " (n.)",
            options:T.map(t => t[2]), correct:i });
      curSession = phienThu({ id:${JSON.stringify(id)}, question_order:cau, current_index:0,
                     mode:${go} ? "cloze_type" : "meaning_mc", kind:${JSON.stringify(kind)}, round_no:1 });
      _choGuiLai = [0,0,0];
      renderQuestion();
    })()`);
    const traLoiCau = go => S.win.eval(go
      ? `answerTyped(curSession.question_order[curSession.current_index], curSession.question_order[curSession.current_index].answer)`
      : `answer(curSession.question_order[curSession.current_index], curSession.question_order[curSession.current_index].correct)`);
    for (const [ten, kind, go] of [["trắc nghiệm · bài tập", "exercise", false], ["trắc nghiệm · ôn tập", "daily_review", false],
                                    ["gõ / nghe-viết", "exercise", true]]) {
      await check(`ĐỀ XUẤT E2 mất mạng (${ten}): câu trước còn, báo tiếng Việt + Thử lại, mạng về làm tiếp đúng câu`, async () => {
        const sid = "sess-mm-" + kind + (go ? "-go" : ""), truoc = DB.question_attempts.length, loi = [];
        const dem = () => DB.question_attempts.slice(truoc).filter(a => a.session_id === sid);
        let batMang = null;
        try {
          await dungPhien(sid, kind, go);
          await traLoiCau(go); await cho(480);                       // câu 1 lưu khi còn mạng
          batMang = tatMang();
          await traLoiCau(go);                                       // câu 2: mất mạng
          const d = S.win.document, nut = d.getElementById("btn-luu-lai"), vs = d.getElementById("view-session").textContent;
          if (dem().length !== 1) loi.push(`mất mạng ở câu 2 thì kho còn ${dem().length} dòng (phải 1 — câu 1)`);
          if (!nut) loi.push("không có nút Thử lại");
          else if (!/Thử lại/.test(nut.textContent)) loi.push("nút lưu hụt ghi «" + nut.textContent.trim() + "», không phải Thử lại");
          if (!vs.includes(CAU_MANG)) loi.push("không báo câu loiDeHieu «" + CAU_MANG + "»");
          if (/Failed to fetch|TypeError|network/i.test(vs)) loi.push("lộ chữ kỹ thuật tiếng Anh");
          if (S.win.eval("curSession.current_index") !== 1) loi.push("mất mạng mà vị trí đã nhảy sang " + S.win.eval("curSession.current_index"));
          batMang(); batMang = null;                                 // mạng về
          if (nut) { nut.click(); await cho(520); }
          const r = dem().map(a => a.word_id).join();
          if (r !== "mm1,mm2") loi.push("sau Thử lại kho có " + (r || "(trống)") + " — phải mm1,mm2, mỗi câu một dòng");
          if (S.win.eval("curSession.current_index") !== 2) loi.push("mạng về mà không sang câu 3 (vị trí " + S.win.eval("curSession.current_index") + ")");
          const so = d.getElementById("bai-dem");
          if (!so || so.textContent.trim() !== "Câu 3/3") loi.push("màn hình không ở câu 3: " + (so && so.textContent));
        } finally {
          if (batMang) batMang();
          S.win.eval(`if (window._reviewProceed) window._reviewProceed(); answering = false; _choGuiLai = [400,1200,3000]; switchView("home")`);
          DB.question_attempts.splice(truoc);
        }
        return loi.length ? loi.join(" · ") : true;
      });
    }
    await check("ĐỀ XUẤT E2 mất mạng (flashcard): lật / kết thúc lượt lưu hụt → báo tiếng Việt + Thử lại, mạng về lưu đủ rồi mới đi", async () => {
      const loi = [], gocM = DB.flashcard_marks.slice();
      let batMang = null;
      try {
        await S.win.eval(`openSet("set1").then(() => openFlashcard("meaning"))`);
        await wait(200);
        // lượt thẻ có thể là lượt dở của phép thử trước: thẻ đang xem phải CHƯA có dấu đã xem
        const tu = S.win.eval("fc.flipped = false; delete fc.marks[fc.order[fc.index]]; String(fc.order[fc.index])");
        DB.flashcard_marks = DB.flashcard_marks.filter(m => !(m.student_id === "s1" && String(m.word_id) === tu));
        batMang = tatMang();
        await S.win.eval(`(async () => { fcFlip(); await _hangGhiThe; await new Promise(r => setTimeout(r, 30)); await fcFinish(); })()`);
        const d = S.win.document, o = id => d.querySelector(`#bang-canh-bao [data-cb="${id}"]`);
        if (!o("fc-daxem")?.querySelector(".cb-btn")) loi.push("lật thẻ lưu hụt mà không có băng + Thử lại");
        const xong = o("fc-xong");
        if (!xong || !xong.querySelector(".cb-btn")) loi.push("kết thúc lượt lưu hụt mà không có băng + Thử lại");
        else if (!xong.textContent.includes(CAU_MANG)) loi.push("băng kết thúc không dùng câu loiDeHieu: " + xong.textContent.trim());
        if (S.win.eval("curView") !== "flashcard") loi.push("lưu hụt mà vẫn rời màn thẻ");
        batMang(); batMang = null;
        o("fc-daxem")?.querySelector(".cb-btn").click(); await cho(80);
        if (!DB.flashcard_marks.some(m => String(m.word_id) === tu)) loi.push("mạng về bấm Thử lại mà dấu đã xem không được lưu");
        o("fc-xong")?.querySelector(".cb-btn").click(); await cho(120);
        if (S.win.eval("curView") === "flashcard") loi.push("mạng về bấm Thử lại mà lượt thẻ không kết thúc");
        if (o("fc-xong")) loi.push("băng lỗi kết thúc không tự tắt khi đã lưu được");
      } finally {
        if (batMang) batMang();
        DB.flashcard_marks = gocM;
        S.win.eval(`["fc-daxem","fc-xong","fc-vitri"].forEach(xoaCanhBao); switchView("home")`);
      }
      return loi.length ? loi.join(" · ") : true;
    });
  }

  // ============================================================
  // ĐỀ XUẤT E3 (11/12/2026) — trần CHUNG 80 từ/ngày cho cả ba mục (PG: "oke tăng giới hạn chung lên")
  // ============================================================
  // Em nợ 50 + 50 + 50: hôm nay đúng 80 từ — od2 đủ 50 trước, od1 30, today 0 (vào hàng chờ, không mất).
  // Xong 80 từ đó là giữ chuỗi. Trang thầy (chiaTuTheoTran) đếm cùng hàng chờ 70.
  {
    const id = "eE3", ng = n => ngayThu(Date.now() + n * 864e5);
    const moc = { s: DB.students.length, w: DB.vocab_words.length, d: DB.word_senses.length,
                  r: DB.srs_states.length, set: DB.vocab_sets.length, asg: DB.vocab_set_assignments.length };
    const dung = () => {
      DB.students.push({ id, display_name: "Em E3", username: id, class_id: null, is_active: true, sort_order: 90, level: "5.5" });
      DB.vocab_sets.push({ id: "set" + id, title: "Bộ E3", group_id: "g1", is_published: false, sort_order: 90, description: "" });
      DB.vocab_set_assignments.push({ id: "asg" + id, set_id: "set" + id, class_id: null, student_id: id, deadline: null, deadline_done: false });
      for (let i = 0; i < 150; i++) {
        const wid = id + "w" + i;
        DB.vocab_words.push({ id: wid, term: id + "t" + i, set_id: "set" + id, created_at: ng(-40) });
        DB.word_senses.push({ id: id + "d" + i, word_id: wid, part_of_speech: "noun", definition: "nghia " + i, sort_order: 0 });
        DB.srs_states.push({ id: id + "r" + i, student_id: id, word_id: wid, stage: 2, correct_days: 1, lapses: 0,
          is_retired: false, self_retired: false, auto_qua_han: false, last_result_date: ng(-5),
          next_review_date: ng(i < 50 ? -2 : i < 100 ? -1 : 0) });
      }
    };
    const don = () => {
      DB.students.length = moc.s; DB.vocab_words.length = moc.w; DB.word_senses.length = moc.d;
      DB.srs_states.length = moc.r; DB.vocab_sets.length = moc.set; DB.vocab_set_assignments.length = moc.asg;
    };
    await check("ĐỀ XUẤT E3: nợ 50+50+50 → hôm nay đúng 80 từ (od2 50 · od1 30 · today 0), 70 chờ, xong 80 là giữ chuỗi", async () => {
      dung();
      // Trang riêng: S đã bị phép thử cũ thay loadDueBuckets bằng hàm giả.
      const E = loadPage("hoc-sinh.html", { id, display_name: "Em E3", class_id: null });
      try {
        await wait(400);
        const r = JSON.parse(await E.win.eval(`(async function(){ bustQueryCache(); xoaCacheBoThay();
          const b = await loadDueBuckets({ id: "${id}", class_id: null });
          const xong = {}; ["od2", "od1", "today"].forEach(k => xong[k] = 1);
          const st = { done: xong, inProg: {}, wrong: {}, daTraLoi: {}, luotBoQua: {} };
          ["od2", "od1", "today"].forEach(k => st.daTraLoi[k] = new Set((b[k] || []).map(w => w.id)));
          return JSON.stringify({ od2: b.od2.length, od1: b.od1.length, today: b.today.length,
            cho: (b.hoanLai || []).length, lam: b.coTheLam, tran: b.tranChung,
            od2Dung: b.od2.every(w => +w.id.slice(4) < 50), od1Dung: b.od1.every(w => +w.id.slice(4) >= 50 && +w.id.slice(4) < 100),
            chuoi: xongFlowBatBuoc(b, st),
            xong: ["od2", "od1", "today"].every(k => xongBatBuoc(k, b, st)) }); })()`));
        const loi = [];
        if (r.od2 !== 50 || r.od1 !== 30 || r.today !== 0) loi.push(`chia od2 ${r.od2} · od1 ${r.od1} · today ${r.today} (phải 50 · 30 · 0)`);
        if (!r.od2Dung || !r.od1Dung) loi.push("từ lọt sai mục");
        if (r.cho !== 70) loi.push(`hàng chờ ${r.cho} (phải 70)`);
        if (r.lam !== 80) loi.push(`coTheLam ${r.lam} (phải 80)`);
        if (r.tran !== 80) loi.push(`gói không mang tranChung (${r.tran})`);
        if (r.chuoi !== true) loi.push("xong 80 từ mà không giữ chuỗi");
        if (!r.xong) loi.push("xong 80 từ mà xongBatBuoc chưa nhận");
        return loi.length ? loi.join(" · ") : true;
      } finally { E.win.close(); don(); }
    });
    check("ĐỀ XUẤT E3: trang thầy (chiaTuTheoTran) cùng trần chung — 50+50+50 → 70 chờ", () => {
      const today = S.win.eval("todayStr()");
      const rows = [];
      for (let i = 0; i < 150; i++) rows.push({ id: "r" + i, word_id: "w" + i, stage: 2, lapses: 0, is_retired: false,
        next_review_date: ng(i < 50 ? -2 : i < 100 ? -1 : 0) });
      const k = S.win.chiaTuTheoTran(rows, today);
      return k.hoanLai.length === 70 && k.vao.length === 0 ? true : `mục hôm nay ${k.vao.length} · chờ ${k.hoanLai.length} (phải 0 · 70)`;
    });
    check("ĐỀ XUẤT E3: tải lại trang qua đêm — mục bị trần chung làm rỗng hôm qua KHÔNG chặn dấu chuỗi", () => {
      // Hôm qua: od2 50 + od1 30 đã làm (phiên), today 50 vào hàng chờ. 0h tải lại → today hôm qua thành od1.
      const r = S.win.eval(`(function(){
        const w = i => ({ id: "q" + i, _raw: 1, _fixed: false, _srs: {} });
        const bk = { od2: [], od1: Array.from({ length: 50 }, (_, i) => w(i)), today: [], hoanLai: [] };
        const st = { done: { od2: 1, od1: 1 }, inProg: {}, daTraLoi: {
          od2: new Set(Array.from({ length: 50 }, (_, i) => "a" + i)), od1: new Set(Array.from({ length: 30 }, (_, i) => "b" + i)) } };
        return mucCuaNgayCu(bk, 1, st).today.length; })()`);
      return r === 0 ? true : `mục hôm nay của ngày cũ dựng lại ${r} từ — chặn dấu dù em đã làm đủ 80`;
    });
  }

  // ---- L7: Cài đặt — cảnh báo dịu cạnh nút Lưu, chỉ hiện khi đã đổi ô liên quan mà chưa lưu ----
  await check("rà soát L7: cạnh nút Lưu có cảnh báo đổi khoảng ôn / trọng số — chỉ khi đã đổi, hết khi lưu", async () => {
    const goc = JSON.stringify(DB.app_config);
    const doc = A.win.document, cb = doc.getElementById("cfg-canh-bao");
    const go = (id, v) => { const o = doc.getElementById(id); o.value = v; o.dispatchEvent(new A.win.Event("input", { bubbles: true })); };
    const hien = () => cb && !cb.classList.contains("hidden") ? cb.textContent : "";
    try {
      if (!cb) return "thiếu #cfg-canh-bao";
      if (cb.previousElementSibling?.tagName !== "BUTTON") return "dòng cảnh báo không nằm cạnh nút Lưu";
      DB.app_config.length = 0;   // kho giả chỉ chèn được, nên bắt đầu từ rỗng để lần lưu cuối là chèn
      await cfgDat(CFG_OK); await A.win.eval(`chupCfgGoc()`);
      if (hien()) return "chưa đổi gì mà đã hiện: " + hien();
      go("cfg-rounds", "4");
      if (hien()) return "đổi ô không liên quan (số lượt) mà vẫn hiện";
      go("cfg-intervals", "2,4,8,16,32");
      if (!/khoảng ôn/i.test(hien()) || /trọng số/i.test(hien())) return "đổi khoảng ôn: " + hien();
      go("cfg-intervals", "1, 3,7,14,30");
      if (hien() && /khoảng ôn/i.test(hien())) return "gõ lại đúng số cũ (thêm dấu cách) mà vẫn cảnh báo";
      go("cfg-stagew", "50"); go("cfg-accw", "50");
      if (!/trọng số/i.test(hien()) || !/Nhớ tốt/.test(hien()) || !/tự gõ/.test(hien())) return "đổi trọng số: " + hien();
      go("cfg-intervals", "2,4,8,16,32");
      if (!/khoảng ôn/i.test(hien()) || !/trọng số/i.test(hien())) return "đổi cả hai mà không hiện cả hai: " + hien();
      await A.win.eval(`saveSrsConfig()`);
      if (cfgGiaTri("memory_formula")?.stage_weight !== 50) return "không lưu được để thử";
      if (hien()) return "đã lưu mà vẫn còn cảnh báo: " + hien();
      return true;
    } finally { DB.app_config.length = 0; JSON.parse(goc).forEach(r => DB.app_config.push(r)); A.win.eval("V3_CONFIG = null"); await A.win.eval(`loadSrsConfig()`); }
  });

  // ============================================================
  // RÀ SOÁT 20/12 ui-phia-em (U1) — chữ cho em lớp nhỏ: không nói sai, không nói kiểu máy
  // ============================================================
  check("RÀ SOÁT 20/12 ui-phia-em: sai câu, từ chỉ 1 nghĩa → 'Nghĩa của từ này' (không 'Tất cả 1 nghĩa')", () => {
    const r = S.win.eval(`(function(){
      const se = d => ({ part_of_speech: "noun", definition: d, word_synonyms: [] });
      const mot = xemDayDu({ kind: "cloze_type", answer: "habitat", tuDayDu: { term: "habitat", word_senses: [se("môi trường sống")] } });
      const hai = xemDayDu({ kind: "cloze_type", answer: "bank", tuDayDu: { term: "bank", word_senses: [se("ngân hàng"), se("bờ sông")] } });
      if (/Tất cả 1 nghĩa/.test(mot)) return "1 nghĩa mà ghi 'Tất cả 1 nghĩa'";
      if (!/Nghĩa của từ này/.test(mot)) return "1 nghĩa: không có dòng 'Nghĩa của từ này'";
      return /Tất cả 2 nghĩa/.test(hai) ? "OK" : "2 nghĩa: mất 'Tất cả 2 nghĩa'";
    })()`);
    return r === "OK" ? true : r;
  });
  await check("RÀ SOÁT 20/12 ui-phia-em: 'Nên làm trước' không hứa 'tự viết ra từ' khi thẻ nổi là dạng chọn đáp án", async () => {
    S.win.eval(`curSetId = "set1";`);
    await S.win.eval(`openModePicker()`);
    await wait(300);
    const sec = sd.querySelector("#mode-buttons .mode-sec");
    if (!sec) return "không vẽ màn chọn dạng";
    const goiY = sec.querySelector(".mode-sec-title .muted").textContent;
    const ten = sec.querySelector(".mode-card.noi .m-name").textContent.trim();
    const k = S.win.eval(`Object.keys(MODES_V3).find(k => MODES_V3[k].label === ${JSON.stringify(ten)})`);
    const loai = S.win.eval(`MODES_V3[${JSON.stringify(k)}].type`);
    if (loai === "choice" && /tự viết/.test(goiY)) return `thẻ nổi "${ten}" là chọn đáp án mà tiêu đề ghi "${goiY}"`;
    return /sát đề thi/.test(goiY) ? true : "mất ý 'sát đề thi': " + goiY;
  });
  await check("RÀ SOÁT 20/12 ui-phia-em: Chọn Flashcard — bộ chưa có đồng nghĩa ghi rõ lý do, không 'chưa có dữ liệu'", async () => {
    const r = await S.win.eval(`(async function(){
      const g = getFlashcardStatuses, kh = "bundle:" + student.id + ":" + curSetId;
      try {
        getFlashcardStatuses = async () => ({ meaning: { inProgress: null, completedTotal: 0 }, synonym: { inProgress: null, completedTotal: 0 } });
        const w = id => ({ id, term: id, _srs: null, word_senses: [{ id: "se" + id, definition: "nghĩa", word_synonyms: [] }] });
        _qCache.set(kh, { t: Date.now(), p: Promise.resolve({ words: [w("u1a"), w("u1b")] }) });
        await openFlashcardPicker();
        const dn = [...document.querySelectorAll("#fc-mode-buttons .mode-card")].find(b => /đồng nghĩa/i.test(b.querySelector(".m-name").textContent));
        const nhan = dn && dn.querySelector(".m-status, .badge") ? dn.querySelector(".badge").textContent : "";
        if (/dữ liệu/.test(nhan)) return "vẫn ghi: " + nhan;
        return /chưa có từ đồng nghĩa/.test(nhan) ? "OK" : "nhãn: " + nhan;
      } finally { getFlashcardStatuses = g; _qCache.delete(kh); switchView("home"); }
    })()`);
    return r === "OK" ? true : r;
  });

  await check("RÀ SOÁT 20/12 ui-phia-em: Tiến độ / bộ từ tải hụt — câu ngắn cho em, nút Thử lại không tô màu trạng thái", async () => {
    const cu = LOI_DOC.srs_states;
    LOI_DOC.srs_states = { message: "TypeError: Failed to fetch" };
    try {
      await S.win.eval(`bustQueryCache(); showMyProgress()`);     // đệm còn ấm thì Tiến độ vẫn vẽ được, không ra màn tải hụt
      const body = S.win.document.getElementById("pg-body"), noi = body ? body.textContent.replace(/\s+/g, " ") : "";
      if (!/Chưa tải được tiến độ/.test(noi)) return "không còn khối báo: " + noi.slice(0, 80);
      if (/thà chưa hiện|chưa dám hiện|dữ liệu học tập/.test(noi)) return "vẫn câu giải thích dài kiểu người lớn: " + noi.slice(0, 120);
      if (!/không mất gì/.test(noi)) return "mất câu trấn an 'không mất gì cả'";
      const nut = S.win.document.getElementById("btn-thu-lai-td");
      if (!nut || nut.classList.contains("btn-green")) return "nút Thử lại tô xanh (màu 'đúng') — không phải nút ghost";
      const khoiBo = S.src.match(/Chưa tải được bộ từ này[\s\S]*?<\/div>/);
      if (!khoiBo || /chưa dám hiện|btn-green/.test(khoiBo[0])) return "khối lỗi bộ từ vẫn câu dài / nút xanh";
      return true;
    } finally { LOI_DOC.srs_states = cu; }
  });

  // ============================================================
  // RÀ SOÁT 20/12 U2 — GIAO DIỆN TRANG THẦY + TRANG PHỤ
  // ============================================================
  // Đăng nhập rớt mạng: không in chữ kỹ thuật tiếng Anh ("Lỗi kết nối: Failed to fetch").
  await check("rà soát 20/12 U2: đăng nhập em/thầy rớt mạng → câu tiếng Việt, không 'Failed to fetch'", async () => {
    const loi = [], AL = loadPage("admin-login.html");
    await wait(100);
    AL.win.sha256 = async x => "HASH_" + x;
    const cu = { st: LOI_DOC.students, ad: LOI_DOC.admin_settings };
    LOI_DOC.students = { message: "TypeError: Failed to fetch" }; LOI_DOC.admin_settings = { message: "TypeError: Failed to fetch" };
    try {
      const d = DN.win.document;
      d.getElementById("username").value = "trang01"; d.getElementById("password").value = "abc";
      await DN.win.eval(`doLogin()`);
      const t1 = d.getElementById("dn-loi").textContent;
      if (/Failed|TypeError|fetch/i.test(t1) || !/mạng/i.test(t1)) loi.push("em thấy: «" + t1 + "»");
      AL.win.document.getElementById("password").value = "abc";
      await AL.win.eval(`doLogin()`);
      const t2 = AL.win.document.getElementById("dn-loi").textContent;
      if (/Failed|TypeError|fetch/i.test(t2) || !/mạng/i.test(t2)) loi.push("thầy thấy: «" + t2 + "»");
    } finally { LOI_DOC.students = cu.st; LOI_DOC.admin_settings = cu.ad; AL.win.close(); }
    // Hộp đăng ký: dòng dưới logo không còn nói "Đăng nhập"
    DN.win.eval(`showBox('reg')`);
    const phu = DN.win.document.querySelector(".login-hero p").textContent;
    if (/Đăng nhập/.test(phu)) loi.push("hộp đăng ký vẫn ghi «" + phu + "»");
    DN.win.eval(`showBox('login')`);
    if (!/Đăng nhập/.test(DN.win.document.querySelector(".login-hero p").textContent)) loi.push("quay lại đăng nhập mất chữ «Đăng nhập»");
    return loi.length ? loi.join(" · ") : true;
  });
  // Nhãn trang thầy: không tiếng Anh, ô chọn có nhãn đọc màn hình, ô ngày gắn nhãn
  await check("rà soát 20/12 U2: nhãn trang thầy — không 'Deadline'/'Spaced Repetition'/'Đã sắp xếp', ô chọn có nhãn", async () => {
    const loi = [], html = docApp("admin.html"), d = A.win.document;
    for (const [re, ten] of [[/>Deadline/, "Deadline"], [/Tham số Spaced Repetition/, "Tham số Spaced Repetition"], [/>Đã sắp xếp</, "Đã sắp xếp"]])
      if (re.test(html)) loi.push("còn chữ «" + ten + "»");
    const sx = d.getElementById("pg-cls-sort");
    if (!sx?.getAttribute("aria-label")) loi.push("ô sắp xếp lớp (Tiến độ) không có nhãn");
    for (const id of ["sd-asg-class", "sd-asg-student", "sd-asg-deadline"])
      if (!d.querySelector(`label[for="${id}"]`)) loi.push(`#${id} không có <label for>`);
    await A.win.eval(`moBangLenh('')`);
    if (!d.getElementById("bl-o")?.getAttribute("aria-label")) loi.push("ô tìm Ctrl K không có aria-label");
    await A.win.eval(`dongBangLenh()`);
    await A.win.eval(`showTab('classes')`); await wait(300);
    const hs = d.getElementById("hs-sort");
    if (hs && !d.querySelector('label[for="hs-sort"]')) loi.push("ô Sắp xếp học sinh: nhãn chưa gắn for");
    if (hs && /kéo-thả/.test(hs.options[0].textContent)) loi.push("lựa chọn đầu vẫn ghi «kéo-thả» (điện thoại không kéo được)");
    if (!d.body.classList.contains("trang-thay")) loi.push("body trang thầy thiếu class trang-thay");
    // báo cáo tuần: font đơn cách làm lệch dấu tiếng Việt ("Sô ́em") — dùng font chung
    if (/id="wr-text"[^>]*monospace/.test(html)) loi.push("ô Báo cáo tuần còn font đơn cách");
    // ô chọn cạnh "In báo cáo" tự nói nó là của bản in (khác nút 7/14 ngày của biểu đồ)
    for (const id of ["in-ky-hs", "in-ky-lop"]) { const o = d.getElementById(id);
      if (!o || ![...o.options].every(x => /in/i.test(x.textContent))) loi.push(`#${id}: lựa chọn không nói là của bản in`); }
    return loi.length ? loi.join(" · ") : true;
  });

  // ============================================================
  // RÀ SOÁT 20/12 logic-thay — số trang thầy một nghĩa ở mọi màn (docs/ra-soat/2026-12-20-logic-thay.md)
  // ============================================================
  await check("RÀ SOÁT 20/12 logic-thay #1: bấm ô 'Em đã học hôm nay' → danh sách ghi 'im ắng' TRỪ ngày rảnh", async () => {
    // làm bài 8 ngày trước, 6 ngày rảnh sau đó → im ắng 2 ngày (không phải 8)
    const W = FA.win, d = W.document;
    const don = dungEmE1("sR2a", "cR2a", 8, i => i >= 1 && i <= 6 ? "visit" : null, [{ next_review_date: dsRV(5) }]);
    try {
      W.eval("pgStat = {}");
      await W.eval("moDsHocSinh('chua-hoc-hom-nay')");
      const dong = [...d.querySelectorAll("#panel-than .rowlink")].find(b => /sR2a/.test(b.getAttribute("onclick")));
      const t = chuE1(dong);
      if (!dong) return "em không có trong danh sách";
      if (/im ắng 8 ngày/.test(t)) return `còn đếm thô 8 ngày: "${t}"`;
      return /học 8 ngày trước · trừ 6 ngày rảnh/.test(t) ? true : `thiếu 'học 8 ngày trước': "${t}"`;
    } finally { W.eval("dongPanel()"); don(); }
  });

  await check("RÀ SOÁT 20/12 logic-thay #2: chuông 'từ 5 ngày chưa vào học' TRỪ ngày rảnh như Em cần chú ý", async () => {
    // làm bài 7 ngày trước, 5 ngày rảnh sau đó → im ắng 2 ngày: chuông không được gọi tên em
    const W = FA.win, id = "sR2b";
    const don = dungEmE1(id, "cR2b", 7, i => i >= 1 && i <= 5 ? "visit" : null, [{ next_review_date: dsRV(5) }]);
    try {
      W.eval("bustQueryCache()"); await W.eval("loadNotifications()");
      const n = W.eval(`JSON.stringify(_notis.filter(n => n.em).map(n => n.html))`);
      return /Em sR2b/.test(n) ? `chuông vẫn gọi em im ắng 7 ngày thô: ${n.slice(0, 200)}` : true;
    } finally { don(); }
  });

  await check("RÀ SOÁT 20/12 logic-thay #3: em ĐÃ KHOÁ không lọt vào số của lớp (Tiến độ dòng lớp · trang lớp · Lớp & HS), như Tổng quan", async () => {
    // lớp 2 em: em đang học 0 từ quá hạn, em đã khoá 10 từ bỏ quên + im ắng → lớp: 0 quá hạn, 0 im ắng
    const W = FA.win, d = W.document, loi = [];
    const don = dungEmE1("sR2c", "cR2c", 0, null, [{ next_review_date: dsRV(5) }]);
    const nS = DB.students.length, nR = DB.srs_states.length;
    DB.students.push({ id: "sR2k", display_name: "Em khoá", username: "sR2k", class_id: "cR2c", is_active: false });
    for (let i = 0; i < 10; i++) DB.srs_states.push({ id: "sR2kr" + i, student_id: "sR2k", word_id: "sR2kw" + i, stage: 3,
      correct_days: 3, lapses: 0, is_retired: false, self_retired: false, next_review_date: dsRV(-9), last_result_date: dsRV(-12) });
    W.eval("bustQueryCache()");
    try {
      await W.eval("_loadOverviewThat()");
      const tq = W.eval(`JSON.stringify(ovCache.lop.find(c => c.id === "cR2c"))`);
      if (!/"od":0/.test(tq)) loi.push(`dựng sai cảnh: Tổng quan lớp ${tq}`);
      await W.eval("loadProgressData()");
      const dong = chuE1([...d.querySelectorAll("#pg-class-list .rowlink")].find(b => /cR2c/.test(b.getAttribute("onclick"))));
      if (/NaN/.test(dong)) loi.push(`Tiến độ › dòng lớp hiện NaN lúc chưa tính xong số đã thuộc: "${dong.slice(0, 120)}"`);
      if (/quá hạn\/em|im ắng/.test(dong)) loi.push(`Tiến độ › dòng lớp: "${dong.slice(0, 160)}"`);
      await W.eval("openClassProgress('cR2c')");
      const oTre = JSON.parse(W.eval(`JSON.stringify({ ids: _actState["pgc-chart"].ids, o: _actState["pgc-chart"].opts.oThem.map(o => o.val) })`));
      if (oTre.ids.includes("sR2k") || oTre.o.some(v => v)) loi.push(`Tiến độ › trang lớp, biểu đồ: ${JSON.stringify(oTre)}`);
      const hs = chuE1(d.querySelector("#pgc-tiles .tile .t-val"));
      if (hs !== "1") loi.push(`ô Học sinh: "${hs}" (phải 1 em đang học)`);
      await W.eval("loadClasses()");
      const dau = chuE1(d.querySelector(`#cls-cards [data-class-wrap="cR2c"] .lop-dau`));
      if (/quá hạn\/em|im ắng/.test(dau)) loi.push(`Lớp & HS, đầu lớp: "${dau.slice(0, 160)}"`);
      return loi.length ? loi.join(" · ") : true;
    } finally { DB.students.length = nS; DB.srs_states.length = nR; don(); }
  });

  await check("RÀ SOÁT 20/12 logic-thay #4: Tiến độ theo bộ — từ máy tự đẩy (em chưa trả lời) KHÔNG tính 'đã có người học'", async () => {
    const W = FA.win, id = "sR2d";
    const don = dungEmE1(id, "cR2d", 0, null, [
      { stage: 1, correct_days: 0, next_review_date: dsRV(-3), auto_qua_han: true },
      { stage: 1, correct_days: 0, next_review_date: dsRV(-3), auto_qua_han: true },
      { next_review_date: dsRV(4) }]);
    try {
      await W.eval("loadProgressData()");
      await W.eval("_loadSetProgressThat('cR2d')");
      const r = JSON.parse(W.eval(`JSON.stringify(psData.perSet.filter(x => x.set.id === "set${id}").map(x => ({ t: x.touched, l: x.learners })))`));
      if (!r.length) return "dựng sai cảnh: không thấy bộ";
      return r[0].t === 1 && r[0].l === 1 ? true : `bộ ghi ${r[0].t} từ đã có người học · ${r[0].l} lượt học (phải 1 · 1)`;
    } finally { don(); }
  });

  check("RÀ SOÁT 20/12 logic-thay #5: báo cáo tuần giải thích 'có học' đúng luật ba đường, không chỉ '10 câu'", () => {
    const m = A.src.match(/Số em có học:[^\n]*\n[^\n]*/);
    if (!m) return "không thấy dòng 'Số em có học'";
    return /làm đủ \$\{MOC_CAU_CO_HOC\} câu\)/.test(m[0]) ? `chữ cũ: ${m[0].trim()}` : true;
  });

  await check("RÀ SOÁT 20/12 logic-thay #6: giao bộ / dời hạn sang ngày ĐÃ QUA bị chặn (bộ sẽ quá hạn ngay, từ em bị ép nợ)", async () => {
    const W = FA.win, d = W.document, loi = [], nA = DB.vocab_set_assignments.length;
    const asgCu = JSON.stringify(DB.vocab_set_assignments.find(a => a.id === "a2"));
    try {
      await W.eval("openSetDetail('set1')");
      await new Promise(r => setTimeout(r, 50));
      d.getElementById("sd-asg-student").value = "";
      d.getElementById("sd-asg-class").value = "c1";
      d.getElementById("sd-asg-deadline").value = dsRV(-2);
      await W.eval("addAssignment()");
      if (DB.vocab_set_assignments.length !== nA) loi.push("giao bộ với hạn 2 ngày trước vẫn ghi xuống kho");
      const p = W.eval("acExtend('a2')");
      await new Promise(r => setTimeout(r, 20));
      const o = d.getElementById("dlg-input");
      if (!o) loi.push("không mở hộp dời hạn");
      else {
        if (o.getAttribute("min") !== W.eval("todayStr()")) loi.push("ô ngày không chặn ngày đã qua (min)");
        o.value = dsRV(-1);
        o.closest(".modal-back, div").parentElement.querySelector("button[data-yes]")?.click() || d.querySelector("button[data-yes]")?.click();
        await new Promise(r => setTimeout(r, 20));
        d.querySelector("#dlg-root button[data-no]")?.click();   // ngày sai thì hộp còn mở để sửa (D1 U7) → Hủy cho xong
      }
      await p;
      if (DB.vocab_set_assignments.find(a => a.id === "a2").deadline !== JSON.parse(asgCu).deadline) loi.push("dời hạn sang hôm qua vẫn ghi xuống kho");
      if (!d.querySelector("#sd-asg-list a[onclick*='acExtend']")) loi.push("dòng giao bộ chưa có nút đổi hạn");
      return loi.length ? loi.join(" · ") : true;
    } finally {
      DB.vocab_set_assignments.length = nA;
      Object.assign(DB.vocab_set_assignments.find(a => a.id === "a2"), JSON.parse(asgCu));
      W.eval("bustQueryCache()");
    }
  });

  await check("RÀ SOÁT 20/12 logic-thay #7: hộp xoá lớp nói trước bộ giao cho lớp bị bỏ gán (kho xoá theo lớp)", async () => {
    const W = FA.win, d = W.document;
    const p = W.eval("delClass('c1')");
    await new Promise(r => setTimeout(r, 20));
    const t = chuE1(d.querySelector("button[data-yes]")?.closest(".modal-back") || d.body);
    d.querySelector(".modal-back [data-no]")?.click();
    await p;
    if (!DB.classes.some(c => c.id === "c1")) return "dựng sai cảnh: lớp bị xoá thật";
    return /thôi giao/.test(t) ? true : `hộp xoá lớp chưa nói bộ đã giao cũng thôi giao: "${t.slice(0, 200)}"`;
  });

  await check("RÀ SOÁT 20/12 logic-thay #8: tick 'đã xong' ở Chi tiết bộ cũng ÉP BẬC 1 từ em chưa học (như nút ở Việc cần làm)", async () => {
    const W = FA.win, d = W.document, nR = DB.srs_states.length;
    const a1 = DB.vocab_set_assignments.find(a => a.id === "a1"), cu = JSON.stringify(a1);
    try {
      const el = d.createElement("input"); el.type = "checkbox"; el.checked = true;
      await W.eval("danhDauXongHan")("a1", el);
      const moi = DB.srs_states.slice(nR).filter(r => r.student_id === "s2");
      if (!a1.deadline_done) return "dựng sai cảnh: không đánh dấu xong";
      return moi.length ? true : "đánh dấu xong mà từ s2 chưa học không được đưa vào lịch ôn — rơi khỏi bài";
    } finally { DB.srs_states.length = nR; Object.assign(a1, JSON.parse(cu)); W.eval("bustQueryCache()"); }
  });

  // ============================================================
  // ĐỀ XUẤT GỘP 20/12 — S2 trang thầy (docs/superpowers/plans/2026-12-20-lam-de-xuat-gop.md)
  // ============================================================
  // --- ĐỀ XUẤT GỘP S2 A6 ---
  await check("ĐỀ XUẤT GỘP S2 A6 (D3): lượt đọc chen lúc đang ghi KHÔNG giữ số cũ — ghi xong xoá đệm thêm lần nữa", async () => {
    const W = FA.win;
    W.eval("bustQueryCache()");
    const p = W.eval(`sb.from("classes").update({ level: "5.5" }).eq("id", "c1")`);
    await W.eval(`cachedFetchAll("a6:lop", () => sb.from("classes").select("id").order("id"))`);
    await p;
    const conTu = W.eval(`_qCache.has("a6:lop")`);
    // đường RPC (ghi lượt) cũng vậy
    const p2 = W.eval(`sb.rpc("lay_hoac_tao_phien_v16", {})`);
    await W.eval(`cachedFetchAll("a6:phien", () => sb.from("study_sessions").select("id").order("id"))`);
    await Promise.resolve(p2).catch(() => {});
    const conRpc = W.eval(`_qCache.has("a6:phien")`);
    W.eval("bustQueryCache()");
    return conTu ? "ghi bảng classes xong mà đệm vẫn giữ lượt đọc chen giữa (số cũ tới 25 giây)"
      : conRpc ? "ghi qua RPC xong mà đệm vẫn giữ lượt đọc chen giữa" : true;
  });

  // --- ĐỀ XUẤT GỘP S2 A8 ---
  await check("ĐỀ XUẤT GỘP S2 A8 (T3): hộp xoá học sinh có nút 'Khóa tài khoản thay vì xóa' — bấm là khoá, em còn nguyên", async () => {
    const W = FA.win, d = W.document;
    await W.eval("loadClasses()");
    const cu = DB.students.find(s => s.id === "s2").is_active;
    const p = W.eval("delStudent('s2')");
    await wait(20);
    const nut = [...d.querySelectorAll("[data-choice]")].find(b => /Khóa tài khoản thay vì xóa/.test(b.textContent));
    if (!nut) { d.querySelector("[data-dlg] [data-no]")?.click(); await p; return "hộp xoá chưa có nút 'Khóa tài khoản thay vì xóa'"; }
    nut.click(); await p; await wait(50);
    try {
      const s2 = DB.students.find(s => s.id === "s2");
      if (!s2) return "bấm Khoá mà em bị xoá";
      return s2.is_active === false ? true : "bấm Khoá mà tài khoản chưa khoá";
    } finally { const s2 = DB.students.find(s => s.id === "s2"); if (s2) s2.is_active = cu; W.eval("bustQueryCache()"); }
  });

  // --- ĐỀ XUẤT GỘP S2 A9 ---
  await check("ĐỀ XUẤT GỘP S2 A9 (T5): bấm ô 'Em đã học hôm nay' → có nhóm 'mới làm vài câu' (1–9 câu)", async () => {
    const W = FA.win, d = W.document, nA = DB.question_attempts.length;
    const don = dungEmE1("sA9", "cA9", null, null, [{ next_review_date: dsRV(5) }]);
    for (let k = 0; k < 4; k++) DB.question_attempts.push({ id: "sA9q" + k, student_id: "sA9", session_id: "x", word_id: "w1",
      question_id: null, exercise_kind: "meaning_mc", result: "correct", is_first_of_day: k === 0, answered_at: new Date().toISOString() });
    W.eval("bustQueryCache()");
    try {
      await W.eval("_loadOverviewThat()");
      W.eval("pgStat = {}");
      await W.eval("moDsHocSinh('chua-hoc-hom-nay')");
      const t = chuE1(d.getElementById("panel-than"));
      const i = t.indexOf("Mới làm vài câu");
      if (i < 0) return "danh sách chưa có nhóm 'Mới làm vài câu'";
      const sau = t.slice(i);
      return /Em sA9/.test(sau) && /4 câu/.test(sau) ? true : `em làm 4 câu không nằm trong nhóm: "${sau.slice(0, 160)}"`;
    } finally { W.eval("dongPanel()"); DB.question_attempts.length = nA; don(); }
  });

  // --- ĐỀ XUẤT GỘP S2 A10 ---
  await check("ĐỀ XUẤT GỘP S2 A10 (T6): Sửa thông tin — đổi lớp thì hiện một dòng nhắc bộ cũ/bộ mới", async () => {
    const W = FA.win, d = W.document;
    await W.eval("loadClasses()");
    W.eval("editStudent('s1')");
    try {
      const sel = d.getElementById("es-class"), nhac = d.getElementById("es-lop-nhac");
      if (!nhac) return "không có dòng nhắc dưới ô Lớp";
      if (!nhac.hidden) return "chưa đổi lớp mà đã hiện dòng nhắc";
      sel.value = ""; sel.dispatchEvent(new W.Event("change"));
      if (nhac.hidden || !/bộ/.test(nhac.textContent)) return "đổi lớp mà không nhắc chuyện bộ";
      sel.value = "c1"; sel.dispatchEvent(new W.Event("change"));
      return nhac.hidden ? true : "chọn lại lớp cũ mà dòng nhắc vẫn hiện";
    } finally { W.eval("closeModal()"); }
  });

  // --- ĐỀ XUẤT GỘP S2 A11 ---
  check("ĐỀ XUẤT GỘP S2 A11 (T7): Tiến độ theo bộ không ghi 'N lượt đến hạn / lượt đã thuộc' (dễ hiểu là lượt làm bài)", () => {
    const html = docApp("admin.html");
    return /lượt đến hạn|lượt đã thuộc/.test(html) ? "còn chữ 'lượt đến hạn' / 'lượt đã thuộc'" : true;
  });

  // --- ĐỀ XUẤT GỘP S2 B4 ---
  await check("ĐỀ XUẤT GỘP S2 B4 (T1): ô 'Từ quá hạn' thêm dòng phụ 'N từ của bộ trễ hạn em chưa mở'", async () => {
    const W = FA.win, d = W.document, nS = DB.students.length;
    const doc = async () => {
      W.eval("bustQueryCache()");
      await W.eval("_loadOverviewThat()"); await W.eval("loadNotifications()"); W.eval("veBangTin()");
      const o = [...d.querySelectorAll("#ov-pulse .tile")].find(t => /Từ quá hạn/.test(chuE1(t.querySelector(".t-lab"))));
      const m = chuE1(o?.querySelector(".t-sub")).match(/(\d+) từ của bộ trễ hạn em chưa mở/);
      return { n: m ? +m[1] : 0, chu: chuE1(o?.querySelector(".t-sub")) };
    };
    const truoc = await doc();
    DB.students.push({ id: "sB4", display_name: "Em sB4", username: "sB4", class_id: "cB4", is_active: true });
    const don = dungEmF("sB4", 8, -3);
    try {
      const sau = await doc();
      return sau.n - truoc.n === 8 ? true : `bộ trễ hạn 8 từ em chưa mở: ô ghi "${sau.chu}" (trước "${truoc.chu}")`;
    } finally { don(); DB.students.length = nS; W.eval("bustQueryCache()"); }
  });

  // --- ĐỀ XUẤT GỘP S2 B5 ---
  await check("ĐỀ XUẤT GỘP S2 B5 (T2): ghi ngưỡng ngay trên tiêu đề 'Em cần chú ý' (≥ 3 ngày) và 'Em cần nhắc hôm nay' (≥ 1 ngày)", async () => {
    const W = FA.win, d = W.document;
    await W.eval("_loadOverviewThat()"); W.eval("veBangTin()");
    const nhac = chuE1(d.getElementById("ov-nhac-tieu"));
    const chuY = [...d.querySelectorAll("#ov-pulse .tile .t-lab")].map(chuE1).find(t => /cần chú ý/.test(t)) || "";
    const loi = [];
    if (!/≥ ?1 ngày/.test(nhac)) loi.push(`tiêu đề Em cần nhắc chưa ghi ngưỡng: "${nhac}"`);
    if (!/≥ ?3 ngày/.test(chuY)) loi.push(`tiêu đề Em cần chú ý chưa ghi ngưỡng: "${chuY}"`);
    if (!/id="ov-nhac-tieu"[^<]*<span/.test(docApp("admin.html"))) loi.push("tiêu đề tĩnh (trước khi vẽ) chưa có ngưỡng");
    return loi.length ? loi.join(" · ") : true;
  });

  // --- ĐỀ XUẤT GỘP S2 A16 ---
  await check("ĐỀ XUẤT GỘP S2 A16 (UT4): menu ••• của em có 'Lên trên / Xuống dưới' — bấm là đổi thứ tự trong lớp, lưu xuống kho", async () => {
    const W = FA.win, d = W.document;
    const em = id => DB.students.find(s => s.id === id);
    const cu = { s1: em("s1").sort_order, s2: em("s2").sort_order, kieu: W.eval("_kieuSapHS") };
    try {
      W.eval("bustQueryCache()"); await W.eval("loadClasses()");
      W.eval(`menuHocSinh({ stopPropagation() {}, currentTarget: document.body }, 's2')`);
      const nut = [...d.querySelectorAll("#hs-menu button")];
      const len = nut.find(b => /Lên trên/.test(b.textContent));
      if (!len || !nut.some(b => /Xuống dưới/.test(b.textContent))) { W.eval("closeMenuHS()"); return "menu ••• chưa có Lên trên / Xuống dưới"; }
      len.click(); await wait(500);
      return em("s2").sort_order < em("s1").sort_order ? true : `bấm Lên trên mà thứ tự trong kho: s1=${em("s1").sort_order} s2=${em("s2").sort_order}`;
    } finally {
      em("s1").sort_order = cu.s1; em("s2").sort_order = cu.s2;
      W.eval(`_kieuSapHS = ${JSON.stringify(cu.kieu)}`); W.eval("bustQueryCache()"); await W.eval("loadClasses()");
    }
  });

  // --- ĐỀ XUẤT GỘP S2 A17 ---
  await check("ĐỀ XUẤT GỘP S2 A17 (UT5): chọn ngày hạn → dưới ô ghi lại bằng chữ '→ Thứ ba 22/12/2026' (máy tiếng Anh hiện mm/dd)", async () => {
    const W = FA.win, d = W.document;
    await W.eval("openSetDetail('set1')"); await wait(50);
    const o = d.getElementById("sd-asg-deadline");
    o.value = "2026-12-22"; o.dispatchEvent(new W.Event("input", { bubbles: true }));
    const t = chuE1(o.nextElementSibling);
    o.value = ""; o.dispatchEvent(new W.Event("input", { bubbles: true }));
    const rong = chuE1(o.nextElementSibling);
    if (!/→ Thứ ba 22\/12\/2026/.test(t)) return `dưới ô ngày ghi: "${t}"`;
    return rong && /\d/.test(rong) ? `xoá ngày mà chữ vẫn còn: "${rong}"` : true;
  });

  // --- ĐỀ XUẤT GỘP S2 B13 ---
  await check("ĐỀ XUẤT GỘP S2 B13 (UT2): Lớp & HS bỏ cột Mật khẩu (vào menu •••, cả máy tính), hoạt động 7 ngày gói một dòng", async () => {
    const W = FA.win, d = W.document, loi = [];
    W.eval("bustQueryCache()"); await W.eval("loadClasses()");
    const th = [...d.querySelectorAll("#cls-cards thead th")].slice(0, 6).map(chuE1);
    if (th.some(t => /Mật khẩu/.test(t))) loi.push("bảng còn cột Mật khẩu");
    const tr = d.querySelector('#cls-cards tr[data-stu="s1"]');
    if (!tr) return "không thấy dòng em s1";
    if (tr.querySelector(".pw-cell") || /không lưu/.test(chuE1(tr))) loi.push("dòng em còn ô mật khẩu");
    const soCot = tr.closest("table").querySelectorAll("thead th").length;
    if (tr.children.length !== soCot) loi.push(`dòng có ${tr.children.length} ô, đầu bảng ${soCot} cột`);
    const hd = [...tr.children].find(td => /câu/.test(td.textContent) && /học|im ắng|nghỉ/.test(td.textContent));
    if (!hd) loi.push("không thấy ô hoạt động"); else if (hd.querySelector("div")) loi.push("ô hoạt động còn xuống dòng (có <div>)");
    W.eval(`menuHocSinh({ stopPropagation() {}, currentTarget: document.body }, 's1')`);
    const pw = d.querySelector("#hs-menu .pw-cell");
    if (!pw) loi.push("menu ••• không có mật khẩu");
    else if (pw.closest(".ctx-dt")) loi.push("mật khẩu trong menu chỉ hiện ở điện thoại (.ctx-dt)");
    W.eval("closeMenuHS()");
    return loi.length ? loi.join(" · ") : true;
  });

  // --- hết ĐỀ XUẤT GỘP S2 ---

  // ============================================================
  // VÒNG 2b S (24/12/2026) — V27 gom số: có V27 hay chưa, thầy và em thấy Y HỆT
  // ============================================================
  // Trường thử 16 em (kho-v27.js) — đúng dữ liệu kiem-thu-sql.js đã đổ vào Postgres để so hàm SQL thật.
  const truongV27 = async (v27, viec) => {
    const cu = { V21_BAT, V22_BAT, V23_BAT, V25_BAT, V27_BAT, RPC_BAT, RPC_VER, log: globalThis.QLOG }, chup = {};
    const moi = JSON.parse(JSON.stringify(TRUONG_V27));
    Object.keys(DB).filter(k => Array.isArray(DB[k])).forEach(k => { chup[k] = DB[k].slice(); if (moi[k]) DB[k].splice(0, DB[k].length, ...moi[k]); });
    V21_BAT = V22_BAT = V23_BAT = V25_BAT = RPC_BAT = true; globalThis.TQ_JS = F.win.tomTatTongQuanJs; V27_BAT = v27; RPC_VER = v27 ? 27 : 26; RPC_GOI.length = 0; globalThis.QLOG = [];
    try { return await viec(); }
    finally {
      ({ V21_BAT, V22_BAT, V23_BAT, V25_BAT, V27_BAT, RPC_BAT, RPC_VER } = cu); globalThis.QLOG = cu.log;
      Object.entries(chup).forEach(([k, ds0]) => DB[k].splice(0, DB[k].length, ...ds0));
    }
  };
  const TRUONG_V27 = require("./kho-v27.js").truongThu();
  const nangCu = () => RPC_GOI.map(r => r.ten).filter(t => /^(srs_tat_ca|fod_gan_day|cau_dung_gan_day)$/.test(t))
    .concat(globalThis.QLOG.filter(t => t === "srs_states").slice(1));   // một lượt = lệnh GHI "tự cho nghỉ" của chuông
  const thayV27 = v27 => truongV27(v27, async () => {
    const P = loadPage("admin.html"), W = P.win, d = W.document, html = id => d.getElementById(id)?.innerHTML, ra = {}; await wait(400);
    W.eval("bustQueryCache()"); RPC_GOI.length = globalThis.QLOG.length = 0; await W.eval("loadNotifications(true)");
    // Việc cùng mức nặng nhẹ thì thứ tự theo dòng nào kho trả trước (xưa nay vẫn thế) → so sau khi xếp lại.
    ra.chuông = Object.fromEntries(W.eval("JSON.parse(JSON.stringify(_notisAll))").filter(n => n.key !== "khothieu").map(n => [n.key, n]).sort((a, b) => a[0] < b[0] ? -1 : 1));
    // "sắp hết câu": kể tên bốn từ nào (và nút mở bộ của từ đầu) là tùy thứ tự, SỐ TỪ thì phải bằng
    Object.values(ra.chuông).forEach(n => { if (n.key.startsWith("lowq|")) { n.html = n.html.replace(/\([^)]*\)/, ""); n.go.setId = ""; } });
    const ac = W.eval("JSON.parse(JSON.stringify(_ac))");
    ra["Việc cần làm · em"] = ac.students; ra["Việc cần làm"] = [...d.querySelectorAll("#action-center > :not(.viec-xem-het, .viec-them)")].map(x => x.textContent.replace(/\s+/g, " ")).sort(); ra["từ trễ chưa mở"] = ac.tuTreChuaMo;
    ra["Tồn đọng"] = W.eval("JSON.parse(JSON.stringify(_tonDong))");
    await W.eval("loadClasses()"); ra["Lớp & HS"] = html("cls-chips") + html("cls-cards");
    await W.eval("loadProgressData()"); ra["Tiến độ"] = html("pg-alltiles") + html("pg-class-list");
    ra.nặngSauBaMàn = nangCu();
    for (const c of TRUONG_V27.classes) { await W.eval(`openClassProgress("${c.id}")`); await wait(30); ra["Tiến độ " + c.name] = html("pgc-tiles") + html("pgc-chart") + html("pgc-students"); }
    for (const i of [0, 3, 7, 14, 15]) { await W.eval(`openStudentProgress("${TRUONG_V27.students[i].id}")`); await wait(30); moHetBo(W, "dt-body"); ra["trang em " + (i + 1)] = html("dt-tiles") + html("dt-body"); }
    ra["báo cáo in"] = JSON.parse(JSON.stringify(await W.eval("duLieuBaoCao(pgStudents.slice(0, 4), 7)")));
    ra.lỗi = P.errs.slice(); W.close(); return ra;
  });
  const emV27 = (v27, i) => truongV27(v27, async () => {
    const e = TRUONG_V27.students[i], P = loadPage("hoc-sinh.html", { id: e.id, display_name: e.display_name, class_id: e.class_id }), W = P.win, d = W.document; await wait(400);
    globalThis.QLOG = []; RPC_GOI.length = 0; await W.eval("showMyProgress()"); await wait(30); moHetBo(W, "pg-body");
    const ra = { màn: ["pg-tiles", "pg-nhip", "pg-chart", "pg-body"].map(x => d.getElementById(x).innerHTML).join("\n"), lượt: globalThis.QLOG.slice(), rpc: RPC_GOI.map(r => r.ten), lỗi: P.errs.slice() };
    W.close(); return ra;
  });
  const khacDau = (a, b) => { const x = JSON.stringify(a), y = JSON.stringify(b); let i = 0; while (i < x.length && x[i] === y[i]) i++; return x === y ? "" : `…${x.slice(Math.max(0, i - 60), i + 60)}… ≠ …${y.slice(Math.max(0, i - 60), i + 60)}…`; };
  const [thayCu, thayMoi] = [await thayV27(false), await thayV27(true)];
  await check("VÒNG 2b S H-2: chuông, Việc cần làm, Tồn đọng, Lớp & HS, Tiến độ, trang lớp, trang em, báo cáo in — kho có V27 hay chưa đều ra Y HỆT", () => {
    const lech = Object.keys(thayCu).filter(k => k !== "nặngSauBaMàn").map(k => { const c = khacDau(thayCu[k], thayMoi[k]); return c && k + ": " + c; }).filter(Boolean);
    if (lech.length) return lech.slice(0, 4).join(" · ");
    // cảnh phải có thật, không thì "y hệt" là y hệt trên màn trống
    const kh = Object.keys(thayCu.chuông), co = ["dl|", "tondong", "chonghi|", "self|", "noq|", "lowq|", "longov|", "stale|"].filter(x => !kh.some(k => k.startsWith(x)));
    if (co.length) return "trường thử chưa có mục chuông: " + co.join(", ") + " — có: " + [...new Set(kh.map(k => k.split("|")[0]))];
    return thayCu["từ trễ chưa mở"] > 0 && thayCu["Tồn đọng"].ems.length > 1 && !thayCu.lỗi.length ? true : `trễ chưa mở ${thayCu["từ trễ chưa mở"]} · tồn ${thayCu["Tồn đọng"].ems.length} em · lỗi ${thayCu.lỗi[0]}`;
  });
  await check("VÒNG 2b S H-2: kho có V27 → chuông + Lớp & HS + Tiến độ không kéo bảng trạng thái cả trường, không kéo lượt đầu ngày cả trường", () =>
    !thayCu.nặngSauBaMàn.includes("srs_tat_ca") ? "dựng sai cảnh: kho cũ mà không đọc srs_tat_ca"
      : thayMoi.nặngSauBaMàn.length ? "vẫn đọc: " + thayMoi.nặngSauBaMàn.join(", ") : true);
  for (const i of [0, 3]) {
    const c = await emV27(false, i), m = await emV27(true, i);
    await check(`VÒNG 2b S H-3: Tiến độ của em ${i + 1} — kho có V27 hay chưa đều ra Y HỆT, có V27 thì không đọc từng lượt trả lời từ ngày đầu`, () => {
      const l = khacDau(c.màn, m.màn); if (l) return l;
      if (c.lỗi.length || m.lỗi.length) return c.lỗi.concat(m.lỗi)[0];
      if (!/nhớ|thuộc/i.test(c.màn) || c.màn.length < 3000) return "dựng sai cảnh: màn trống";
      return m.rpc.includes("luot_theo_tu") && m.lượt.filter(t => t === "vocab_words").length < c.lượt.filter(t => t === "vocab_words").length
        && m.lượt.filter(t => t === "question_attempts").length < c.lượt.filter(t => t === "question_attempts").length ? true : `lượt: ${m.lượt.join()} · rpc: ${m.rpc.join()}`;
    });
  }
  await check("VÒNG 2b S: chuông — hỏi phiên bản kho, buổi ôn bỏ dở, lượt theo ngày đi CÙNG đợt với gói lớn, không nối đuôi", () => truongV27(true, async () => {
    const P = loadPage("admin.html"), W = P.win; await wait(400); W.eval("bustQueryCache()");
    // kho trả gói lớn chậm 300 ms: lượt nào chỉ xuất phát SAU đó là đang nối đuôi
    const rpc = W.eval("sb").rpc, tu = W.eval("sb").from, tre = []; let xong = false;
    W.eval("sb").rpc = async (t, a) => { if (xong) tre.push(t); const r = await rpc(t, a); if (t === "srs_gon") { await wait(300); xong = true; } return r; };
    W.eval("sb").from = t => { if (xong) tre.push(t); return tu(t); };
    // không có từ nợ quá 4 tuần: "tự cho nghỉ" ghi kho rồi xóa đệm, đọc lại là đúng
    DB.srs_states.forEach(s => { s.auto_qua_han = false; });
    await W.eval("loadNotifications(true)"); const con = tre.filter(t => !["flashcard_marks", "tu_sap_het_cau"].includes(t));   // "hết câu" là nhịp sau, cố ý đi sau khi danh sách đã vẽ (D2 A33)
    W.close();
    return con.length ? "xuất phát sau gói lớn: " + con.join(", ") : true;
  }));
  await check("VÒNG 2b S: chuông kho thiếu riêng V27 gọi đúng tên file, nói chỉ chậm hơn, không dọa mất kết quả học", () => {
    const kt = JSON.parse(F.win.eval("JSON.stringify(khoThieuFile(26))"));
    return kt && kt.thieu.join() === "V27-MIGRATION-GOM-SO.sql" && kt.chiTocDo ? true : JSON.stringify(kt);
  });
  // chờ mọi phép thử bất đồng bộ xong hẳn rồi mới tổng kết
  await Promise.all(pending);
  tongKet("phần 2/3", { "admin": A, "học sinh": S });
})();
