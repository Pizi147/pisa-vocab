// ============================================================
// BỘ PHÉP THỬ LOGIC — PHẦN 3/3 (tách từ kiem-thu.js 21/12/2026 để ba phần chạy song song)
// ============================================================
// Tệp này KHÔNG tự đứng: nó chạy NỐI TIẾP phần dùng chung đầu kiem-thu.js (kho giả,
// sbMock, loadPage, check…) trong cùng một phạm vi — xem kiem-thu/chay-logic.js.
// Chạy riêng phần này: node kiem-thu/kiem-thu-3.js · cả bộ: npm run test:logic
if (typeof DB === "undefined") return require("./chay-logic").chayPhan(__filename);

(async () => {
  // Trang + mốc ngày dùng chung mà khối dưới cần (bản gốc dựng ở phần 1).
  const A = loadPage("admin.html");
  await wait(400);
  const S = loadPage("hoc-sinh.html");
  await wait(600);
  const sd = S.win.document;
  const dsRV = n => ngayThu(Date.now() + n * 864e5);
  const popCauTN = popCauTNCua(S);
  const F = loadPage("hoc-sinh.html");     // trang sạch của khối F2 (phần 2) — khối R3 dưới cần
  await wait(400);

  // ============================================================
  // RÀ SOÁT 20/12 logic-em (R1) — lỗi logic phía em, chạy LUỒNG THẬT trên em riêng sR1.
  // Báo cáo: docs/ra-soat/2026-12-20-logic-em.md
  // ============================================================
  await Promise.all(pending);
  // (không bọc khối: khối "đề xuất gộp S1" cuối tệp dùng lại khoR1 / voiDongHoR1)
    // RÀ SOÁT 20/12 logic-em — em riêng (sR1) trên trang riêng, luồng thật, cắt kho giả về độ dài cũ.
    const khoR1 = async (tu, fn, them = null) => {
      const moc = Object.fromEntries(Object.keys(DB).filter(k => Array.isArray(DB[k])).map(k => [k, DB[k].length]));
      const cu = { RPC_BAT, RPC_VER, V21_BAT, V22_BAT, V23_BAT };
      RPC_BAT = true; RPC_VER = 23; V21_BAT = V22_BAT = V23_BAT = true;
      let P = null;
      try {
        DB.classes.push({ id: "cR1", name: "Lớp R1", sort_order: 98, level: "5.5" });
        DB.students.push({ id: "sR1", display_name: "Em R1", username: "sR1", class_id: "cR1", is_active: true, sort_order: 98 });
        DB.vocab_sets.push({ id: "setR1", title: "Bộ R1", group_id: "g1", is_published: false, sort_order: 98, description: "" });
        DB.vocab_set_assignments.push({ id: "asgR1", set_id: "setR1", class_id: "cR1", student_id: null, deadline: null, deadline_done: false });
        tu.forEach(([id, bac, hen = 0]) => {
          DB.vocab_words.push({ id, term: "r" + id + "x", phonetic: null, set_id: "setR1", created_at: iso(-60) });
          DB.word_senses.push({ id: "d" + id, word_id: id, part_of_speech: "noun", definition: "nghĩa " + id, example_sentence: "", sort_order: 0 });
          DB.word_synonyms.push({ id: "y" + id, sense_id: "d" + id, synonym_text: "dn" + id, sort_order: 0 });
          if (bac) DB.srs_states.push({ id: "r" + id, student_id: "sR1", word_id: id, stage: bac, correct_days: bac,
            lapses: 0, is_retired: false, self_retired: false, auto_qua_han: false, recover_stage: null,
            next_review_date: ds(hen), last_result_date: ds(-3) });
        });
        if (them) them();
        P = loadPage("hoc-sinh.html", { id: "sR1", display_name: "Em R1", class_id: "cR1" });
        await wait(400);
        return await fn(P);
      } finally {
        if (P) P.win.close();
        Object.entries(moc).forEach(([k, n]) => { DB[k].length = n; });
        ({ RPC_BAT, RPC_VER, V21_BAT, V22_BAT, V23_BAT } = cu);
      }
    };
    const TU_R1 = n => Array.from({ length: n }, (_, i) => ["r1w" + i, 2, 0]);
    // Làm hết lượt đang mở của mục k, sai đúng `soSai` từ đầu tiên.
    const LAM_LUOT_R1 = `async function lamLuot(k, soSai) {
      curBuckets = null; bustQueryCache(); const bk = await layBuckets();
      const x = await startReviewBucket(student, k, bk, true); const ss = x.session; const sai = new Set();
      while (ss.status !== "completed" && ss.current_index < ss.question_order.length) {
        const it = ss.question_order[ss.current_index];
        if (!sai.has(it.word_id) && sai.size < soSai) sai.add(it.word_id);
        await submitAnswer(student.id, ss, it, sai.has(it.word_id) ? "wrong" : "correct");
      }
      danhDauBucketsCu(); bustQueryCache(); return ss;
    }`;
    const VE_TRANG_CHU_R1 = `async function veTrangChu() {
      curBuckets = null; bustQueryCache(); _homeAct = { todayWordIds: null }; await _showHomeThat();
      const t = id => document.getElementById(id).textContent.replace(/\\s+/g, " ").trim();
      return { cta: t("cta-main"), goal: t("goal-card") };
    }`;

    await check("RÀ SOÁT 20/12 R1#1: lượt 1 còn 5 từ sai → khối Hôm nay KHÔNG chúc 'xong', cùng số 5 với nút chính", () => khoR1(TU_R1(20), async P => {
      const r = JSON.parse(await P.win.eval(`(async function(){ ${LAM_LUOT_R1}; ${VE_TRANG_CHU_R1};
        await lamLuot("today", 5); return JSON.stringify(await veTrangChu()); })()`));
      const loi = [];
      if (!/— 5 từ/.test(r.cta)) loi.push("nút chính: " + r.cta);
      if (/Xong mục tiêu|xong hết việc/.test(r.goal)) loi.push("khối Hôm nay chúc xong: " + r.goal);
      // D2 A22 (25/12): khối Hôm nay nói rõ 5 từ ấy là từ SAI phải làm lại (trước đây chỉ "Ôn xong là…" cạnh "đã làm 20/20")
      if (!/Còn 5 từ sai cần làm lại để bắt đầu chuỗi mới/.test(r.goal)) loi.push("khối Hôm nay không nhắc còn việc: " + r.goal);
      return loi.length ? loi.join(" · ") : true;
    }));
    await check("RÀ SOÁT 20/12 R1#1: mục quá hạn đã xong 1 lượt (còn 3 sai) — nút, khối Hôm nay, ô Cần ôn, câu chuỗi chỉ đếm 20 từ bắt buộc", () =>
      khoR1([...TU_R1(20), ...Array.from({ length: 10 }, (_, i) => ["r1o" + i, 2, -1])], async P => {
      const r = JSON.parse(await P.win.eval(`(async function(){ ${LAM_LUOT_R1}; ${VE_TRANG_CHU_R1};
        await lamLuot("od1", 3); const v = await veTrangChu();
        await _showMyProgressThat(); v.tile = document.getElementById("pg-tiles").textContent.replace(/\\s+/g, " ");
        curBuckets = null; await _showReviewHubThat(); v.hub = document.getElementById("rh-tong").textContent.replace(/\\s+/g, " ");
        return JSON.stringify(v); })()`));
      const loi = [];
      if (!/— 20 từ/.test(r.cta)) loi.push("nút chính: " + r.cta);
      // B3 20/12 (PG duyệt): khối Hôm nay bỏ câu "Còn N từ trong M mục", câu chuỗi không nhắc số — số 20 ở nút
      if (/Còn \d+ từ trong/.test(r.goal)) loi.push("khối Hôm nay còn câu 'Còn N từ trong…': " + r.goal);
      if (!/Ôn xong là bắt đầu chuỗi mới/.test(r.goal)) loi.push("câu chuỗi: " + r.goal);
      if (!/Cần ôn hôm nay\s*20(?!\d)/.test(r.tile)) loi.push("ô Cần ôn: " + r.tile);
      if (!/— 20 từ/.test(r.hub)) loi.push("tab Ôn tập: " + r.hub);
      return loi.length ? loi.join(" · ") : true;
    }));
    // Làm hết buổi đang mở bằng GIAO DIỆN thật (answer / answerTyped / câu hỏng tự bỏ qua).
    const LAM_UI_R1 = `async function lamUI(ss, sai = () => false) {
      curSession = ss; switchView("session"); renderQuestion();
      for (let k = 0; k < 200 && curView === "session" && curSession && curSession.current_index < curSession.question_order.length; k++) {
        const it = curSession.question_order[curSession.current_index], i0 = curSession.current_index;
        const s = sai(it);
        if (document.getElementById("btn-luu-lai")) return "kẹt: " + document.getElementById("session-area").textContent.replace(/\\s+/g, " ").slice(0, 160);
        if (it.options && boPhuongAnHopLe(it.options, it.correct)) await answer(it, s ? (it.correct + 1) % it.options.length : it.correct);
        else if (!it.options && !it.group) await answerTyped(it, s ? "zzz" : (it.answer || it.term));
        else if (it.group) return "nhóm nối từ";
        for (let t = 0; t < 40 && curSession && curSession.current_index === i0 && !document.getElementById("btn-luu-lai"); t++) await new Promise(r => setTimeout(r, 25));
        if (window._reviewProceed) window._reviewProceed();
        await new Promise(r => setTimeout(r, 30));
      }
      return "ok";
    }`;
    // Kho thật có khoá ngoại question_attempts → vocab_words / questions / word_senses; kho giả thì không.
    // Bọc sb.rpc của trang: ghi lượt cho từ / câu / nghĩa KHÔNG còn trong kho → lỗi 23503 như kho thật.
    const khoaNgoaiR1 = P => {
      const sb = P.win.eval("sb"), goc = sb.rpc;
      sb.rpc = async (ten, a) => {
        if (/^ghi_luot_tra_loi/.test(ten) && a && (!DB.vocab_words.some(w => w.id === a.p_word)
            || (a.p_question && !DB.questions.some(q => q.id === a.p_question))
            || (a.p_sense_id && !DB.word_senses.some(d => d.id === a.p_sense_id))))
          return { data: null, error: { code: "23503", message: 'insert or update on table "question_attempts" violates foreign key constraint' } };
        return goc(ten, a);
      };
    };
    await check("RÀ SOÁT 20/12 R1#2: câu hỏng bị bỏ qua giữa buổi (kho V16) — buổi vẫn ĐÓNG được, không kẹt 'còn 0 câu'", () => khoR1(TU_R1(12), async P => {
      const r = JSON.parse(await P.win.eval(`(async function(){ ${LAM_UI_R1};
        curBuckets = null; bustQueryCache(); const bk = await layBuckets();
        const x = await startReviewBucket(student, "today", bk, true); const ss = x.session;
        const i = ss.question_order.findIndex((it, k) => k > 1 && it.options);
        ss.question_order[i] = { ...ss.question_order[i], options: ["a", "a", "a", "a"] };
        const kq = await lamUI(ss); await new Promise(r => setTimeout(r, 600));
        const st = await reviewBucketStatus(student.id);
        return JSON.stringify({ kq, dangDo: !!st.inProg.today, xong: st.done.today || 0 }); })()`));
      if (r.kq !== "ok") return r.kq;
      return !r.dangDo && r.xong === 1 ? true : "buổi vẫn 'đang làm' sau câu cuối: " + JSON.stringify(r);
    }));
    await check("RÀ SOÁT 20/12 R1#2: thầy/cô XOÁ một từ khi em đang làm dở buổi ôn — em được bỏ qua câu đó, buổi đóng, không kẹt 'Thử lại'", () => khoR1(TU_R1(12), async P => {
      khoaNgoaiR1(P);
      const r = JSON.parse(await P.win.eval(`(async function(){ ${LAM_UI_R1};
        curBuckets = null; bustQueryCache(); const bk = await layBuckets();
        const x = await startReviewBucket(student, "today", bk, true); const ss = x.session;
        window.__xoa = ss.question_order[3].word_id;
        return JSON.stringify({ id: ss.id }); })()`));
      const xoa = P.win.__xoa;
      ["vocab_words", "word_senses", "srs_states", "questions"].forEach(b => {
        for (let k = DB[b].length - 1; k >= 0; k--) if (DB[b][k].id === xoa || DB[b][k].word_id === xoa) DB[b].splice(k, 1); });
      const r2 = JSON.parse(await P.win.eval(`(async function(){ ${LAM_UI_R1};
        const kq = await lamUI(curSession || (await reviewBucketStatus(student.id)).inProg.today); await new Promise(r => setTimeout(r, 600));
        const st = await reviewBucketStatus(student.id);
        return JSON.stringify({ kq, dangDo: !!st.inProg.today, xong: st.done.today || 0 }); })()`));
      if (r2.kq !== "ok") return r2.kq;
      return !r2.dangDo && r2.xong === 1 ? true : "buổi chưa đóng: " + JSON.stringify(r2);
    }));
    await check("RÀ SOÁT 20/12 R1#2: thầy/cô xoá CÂU trong kho câu khi em đang làm — câu trả lời vẫn LƯU (không kèm mã câu), không kẹt", () => khoR1(TU_R1(6), async P => {
      khoaNgoaiR1(P);
      const r = JSON.parse(await P.win.eval(`(async function(){ ${LAM_UI_R1};
        curBuckets = null; bustQueryCache(); const bk = await layBuckets();
        const x = await startReviewBucket(student, "today", bk, true); const ss = x.session;
        ss.question_order[0] = { ...ss.question_order[0], question_id: "cauDaXoa" };   // câu kho, rồi thầy/cô xoá
        const kq = await lamUI(ss); await new Promise(r => setTimeout(r, 600));
        return JSON.stringify({ kq, w: ss.question_order[0].word_id, sid: ss.id }); })()`));
      if (r.kq !== "ok") return r.kq;
      const a = DB.question_attempts.find(x => x.session_id === r.sid && x.word_id === r.w && x.item_index === 0);
      return a && a.question_id == null && a.result === "correct" ? true : "lượt của câu đã xoá: " + JSON.stringify(a);
    }));
    await check("RÀ SOÁT 20/12 R1#3: bộ 0 từ có hạn đã qua — thẻ bộ không ghi 'Trễ hạn' (không có việc thì không trễ)", () => {
      const h = S.win.theBoHtml({ id: "x", title: "Bộ rỗng", _deadline: ds(-5), _via: "class" },
        { total: 0, mastered: 0, learned: 0, due: 0, overdue: 0, maxOverdue: 0, pending: 0, unfinished: 0 }, ds(0));
      const h2 = S.win.theBoHtml({ id: "y", title: "Bộ có từ", _deadline: ds(-5), _via: "class" },
        { total: 4, mastered: 0, learned: 0, due: 0, overdue: 0, maxOverdue: 0, pending: 0, unfinished: 4 }, ds(0));
      if (/Trễ hạn/.test(h)) return "bộ rỗng vẫn ghi trễ hạn: " + h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
      return /Trễ hạn/.test(h2) ? true : "bộ có từ chưa học mất nhãn trễ hạn";
    });
    await check("RÀ SOÁT 20/12 R1#4: em mới tinh (chưa trả lời câu nào) — nút chính không chúc 'Xong ôn tập', mời bắt đầu học", () =>
      khoR1(Array.from({ length: 8 }, (_, i) => ["r1n" + i, 0]), async P => {
      const r = JSON.parse(await P.win.eval(`(async function(){ ${VE_TRANG_CHU_R1}; return JSON.stringify(await veTrangChu()); })()`));
      return /Xong ôn tập/.test(r.cta) || !/Bắt đầu học.*8 từ/.test(r.cta) ? "nút chính: " + r.cta : true;
    }));
    // Đồng hồ giả (chép voiDongHo của khối ĐỀ XUẤT C để khối này tự chạy được).
    async function voiDongHoR1(fn) {
      const RD = Date; let lech = 0;
      const lop = R => class extends R {
        constructor(...a) { if (a.length) super(...a); else super(R.now() + lech); }
        static now() { return R.now() + lech; } };
      const datGio = (d, h, m) => { const [y, mo, dd] = d.split("-").map(Number); lech = RD.UTC(y, mo - 1, dd, h - 7, m) - RD.now(); };
      globalThis.Date = lop(RD); globalThis.__DONG_HO_GIA = win => { win.Date = lop(win.Date); };
      try { return await fn(datGio); }
      finally { globalThis.Date = RD; globalThis.__DONG_HO_GIA = null; }
    }
    await check("RÀ SOÁT 20/12 R1#5: trang mở 23:58, sang 0:02 mới bấm Ôn tập — gói mục ôn nạp lại cho NGÀY MỚI, không dùng danh sách hôm qua", () => {
      const D = ds(0), mai = ds(1);
      return voiDongHoR1(datGio => { datGio(D, 23, 58);
        return khoR1([...Array.from({ length: 6 }, (_, i) => ["r1h" + i, 2, 0]), ...Array.from({ length: 4 }, (_, i) => ["r1m" + i, 2, 1])], async P => {
          const a = JSON.parse(await P.win.eval(`(async function(){ curBuckets = null; const b = await layBuckets();
            return JSON.stringify({ today: b.today.length, od1: b.od1.length }); })()`));
          if (a.today !== 6 || a.od1 !== 0) return "cảnh dựng sai lúc 23:58: " + JSON.stringify(a);
          datGio(mai, 0, 2);
          const b = JSON.parse(await P.win.eval(`(async function(){ const b = await layBuckets();
            return JSON.stringify({ today: b.today.length, od1: b.od1.length }); })()`));
          return b.today === 4 && b.od1 === 6 ? true : "0:02 vẫn dùng gói hôm qua: " + JSON.stringify(b) + " (đúng: today 4 · od1 6)";
        });
      });
    });
    await check("RÀ SOÁT 20/12 R1#6: '≈ N phút' của lượt làm lại tính 1 câu/từ (lượt 2-3 mỗi từ đúng 1 câu)", () => khoR1(TU_R1(20), async P => {
      const r = JSON.parse(await P.win.eval(`(async function(){ ${LAM_LUOT_R1};
        await lamLuot("today", 5); curBuckets = null; await layBuckets(); curBuckets.giayMoiCau = 60;
        const st = await reviewBucketStatus(student.id);
        await _showReviewHubThat();
        return JSON.stringify({ cau: demConLai("today", curBuckets, st).cau,
          nut: document.getElementById("rh-khoi").textContent.replace(/\\s+/g, " ") }); })()`));
      if (r.cau !== 5) return "demConLai lượt 2: " + r.cau + " câu cho 5 từ (đúng: 5)";
      return /Làm lại 5 từ sai · ≈ 5 phút/.test(r.nut) ? true : "nút tab Ôn tập: " + r.nut;
    }));
    await check("RÀ SOÁT 20/12 R1#7: ⚡ ưu tiên một từ sau khi đã xong lượt 1 (đúng hết) — lượt bù báo 'làm nốt từ chưa ôn', không báo 'làm lại từ sai'", () =>
      khoR1([...TU_R1(6), ["r1u0", 3, 6]], async P => {
      const r = JSON.parse(await P.win.eval(`(async function(){ ${LAM_LUOT_R1};
        await lamLuot("today", 0);
        const st = { stage: 3, next_review_date: "${ds(6)}", word_id: "r1u0" };
        const kq = await uuTienOnTu(student.id, "r1u0", st);
        if (!kq.ok) return JSON.stringify({ loi: kq.error });
        curBuckets = null; bustQueryCache(); const bk = await layBuckets();
        const x = await startReviewBucket(student, "today", bk, true);
        return JSON.stringify({ chi: !!x.chiChuaHoi, tu: (x.session?.question_order || []).map(it => it.word_id) }); })()`));
      if (r.loi) return r.loi;
      return r.chi && r.tu.every(w => w === "r1u0") && r.tu.length ? true : "lượt bù: " + JSON.stringify(r);
    }));
    await check("RÀ SOÁT 20/12 R1#8: một từ CHƯA CÓ NỘI DUNG trong mục hôm nay — em làm hết phần làm được thì VẪN giữ chuỗi, mục chưa 'xong hẳn'", () => khoR1(TU_R1(8), async P => {
      const r = JSON.parse(await P.win.eval(`(async function(){ ${LAM_LUOT_R1}; ${VE_TRANG_CHU_R1};
        await lamLuot("today", 0); curBuckets = null; bustQueryCache(); const bk = await layBuckets();
        const st = await reviewBucketStatus(student.id);
        return JSON.stringify({ thieu: [...(bk.thieuNoiDung?.today?.keys?.() || [])], chuoi: xongFlowBatBuoc(bk, st), xong: xongBatBuoc("today", bk, st) }); })()`));
      if (r.thieu.join() !== "r1w0") return "cảnh dựng sai: " + JSON.stringify(r);
      if (r.xong) return "từ thiếu nội dung mà mục đã 'xong hẳn'";
      return r.chuoi === true ? true : "mất chuỗi vì thầy/cô chưa soạn kịp nghĩa: " + JSON.stringify(r);
    }, () => { const k = DB.word_senses.findIndex(d => d.word_id === "r1w0"); DB.word_senses.splice(k, 1); }));
  // --- hết RÀ SOÁT 20/12 logic-em ---

  // ============================================================
  // RÀ SOÁT 20/12 du-lieu-do-ben (R3) — ghi lượt khi mạng chập chờn
  // ============================================================
  // Lượt ĐÃ vào kho nhưng câu trả lời về bị mất → web gửi lại cùng biên nhận → kho báo 23505
  // (uq_attempt_idem / uq_attempt_o_cau). Đó là "đã ghi rồi", không phải lỗi.
  const R3_TRUNG_IDEM = (idemRot) => `(async function(){
    const chos = _choGuiLai; _choGuiLai = [0, 0, 0];
    const goc = sb.from.bind(sb);
    let lanGui = 0, rot = ${idemRot};
    sb.from = (t) => {
      const q = goc(t);
      if (t === "question_attempts") {
        const insGoc = q.insert.bind(q);
        q.insert = (v) => {
          lanGui++;
          const r = Array.isArray(v) ? v[0] : v;
          if (r.idem_key && DB_TRUNG(r)) return Promise.resolve({ data: null,
            error: { code: "23505", message: "duplicate key value violates unique constraint uq_attempt_idem" } });
          if (rot-- > 0) return Promise.resolve(insGoc(v)).then(() => { throw new TypeError("Failed to fetch"); });
          return insGoc(v);
        };
      }
      return q;
    };
    const loi = [];
    for (let lan = 0; lan < 2; lan++) {      // lần 2 = em bấm "Thử lại"
      try {
        await recordAttempt("sR3", "sessR3", "wR3", null, "meaning_mc", "skipped",
                            null, maLuot("sessR3", 0, "wR3"), 0, null);
        loi.push(null);
      } catch (e) { loi.push(e.message || String(e)); }
    }
    sb.from = goc; _choGuiLai = chos;
    return JSON.stringify({ loi, lanGui });
  })()`;
  await check("RÀ SOÁT 20/12 R3: Bỏ qua từ chưa học, lượt đã vào kho mà mất phản hồi → gửi lại KHÔNG báo lỗi, KHÔNG kẹt câu", async () => {
    const truocA = DB.question_attempts.length;
    S.win.DB_TRUNG = (r) => DB.question_attempts.some(a => a.idem_key === r.idem_key && String(a.student_id) === String(r.student_id));
    try {
      const o = JSON.parse(await S.win.eval(R3_TRUNG_IDEM(1)));
      const ghi = DB.question_attempts.filter(a => String(a.student_id) === "sR3");
      if (ghi.length !== 1) return `kho có ${ghi.length} dòng, phải đúng 1`;
      if (o.loi[0]) return "lần đầu báo lỗi đỏ dù lượt đã vào kho: " + o.loi[0];
      if (o.loi[1]) return "bấm Thử lại vẫn lỗi (em kẹt mãi ở câu này): " + o.loi[1];
      return true;
    } finally { DB.question_attempts.length = truocA; delete S.win.DB_TRUNG; }
  });

  // Lật trang bằng mốc: nhận về < 1000 dòng là HẾT (Supabase không cắt dưới 1000 — nhánh không-mốc cũng
  // dựa vào đó). Trước: luôn tốn thêm một lượt "kiểm chứng" → Tổng quan (dấu ngày), trang em (danh sách từ…) chậm 1 nhịp.
  await check("RÀ SOÁT 20/12 R3: lật trang bằng mốc — bảng < 1000 dòng chỉ MỘT lượt; máy chủ cắt 1000 vẫn đọc đủ", async () => {
    const cu = DB.question_attempts.slice();
    const dung = n => { DB.question_attempts = Array.from({ length: n }, (_, i) => ({
      id: "r3m" + String(i).padStart(5, "0"), student_id: "sR3m", word_id: "w1", result: "correct" })); };
    const doc = () => S.win.eval(`(async function(){
      const rows = await fetchAllStrict(() => sb.from("question_attempts").select("id").eq("student_id", "sR3m").order("id"), null, "id");
      return rows.length; })()`);
    try {
      dung(700); QCOUNT = 0;
      const n1 = await doc(), q1 = QCOUNT;
      if (n1 !== 700) return `đọc về ${n1} dòng (phải 700)`;
      if (q1 !== 1) return `bảng 700 dòng tốn ${q1} lượt (phải 1)`;
      // máy chủ cắt cứng 1000/lượt (Max rows mặc định): vẫn phải đọc đủ 2350
      dung(2350);
      const goc = S.win.eval("sb.from.bind(sb)");
      S.win.eval("window").__r3goc = goc;
      S.win.eval(`sb.from = t => { const q = window.__r3goc(t); const s = q.select.bind(q);
        q.select = c => { const b = s(c); const l = b.limit.bind(b); b.limit = n => l(Math.min(n, 1000)); return b; }; return q; }`);
      let n2;
      try { n2 = await doc(); } finally { S.win.eval("sb.from = window.__r3goc"); }
      if (n2 !== 2350) return `máy chủ cắt 1000/lượt: đọc về ${n2} dòng (phải 2350)`;
      return true;
    } finally { DB.question_attempts = cu; }
  });

  // Chuông kho: thiếu riêng V26 mà câu hậu quả lại kể chuyện "hay quên" (V24) — nói sai cho PG.
  check("RÀ SOÁT 20/12 R3: chuông kho thiếu riêng V26 kể đúng hậu quả (từ mới trong tuần), không nói 'hay quên'", () => {
    const kt = JSON.parse(F.win.eval("JSON.stringify(khoThieuFile(25))"));
    if (!kt || !kt.chiLuat) return "khoThieuFile(25) = " + JSON.stringify(kt);
    const chu = (kt.luatCu || []).join(" ");
    if (!/từ mới/.test(chu) || /hay quên/.test(chu)) return "câu hậu quả: " + JSON.stringify(kt.luatCu);
    const k23 = JSON.parse(F.win.eval("JSON.stringify(khoThieuFile(23))"));
    if (!/hay quên/.test((k23.luatCu || []).join(" ")) || !/từ mới/.test((k23.luatCu || []).join(" "))) return "thiếu V24+V26: " + JSON.stringify(k23.luatCu);
    const src = fs.readFileSync(path.join(__dirname, "..", "vocab-app", "admin.html"), "utf8");
    return /kt\.luatCu/.test(src) ? true : "admin.html chưa dùng kt.luatCu";
  });

  // --- đề xuất gộp 20/12 S1 (logic em) ---
  await Promise.all(pending);
  const BAT_TAB_S1 = `Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
    document.dispatchEvent(new window.Event("visibilitychange"));`;
  await check("ĐỀ XUẤT GỘP S1 A5: lời chào theo GIỜ VN, không theo múi giờ của máy", () =>
    voiDongHoR1(datGio => { datGio(ds(0), 14, 0);
      return khoR1(TU_R1(3), async P => {
        const r = await P.win.eval(`(async function(){ Date.prototype.getHours = () => 3;   // máy để múi giờ khác: 3 giờ sáng
          await _showHomeThat(); return document.querySelector("#view-home .chao-loi").textContent; })()`);
        return r === "Chào buổi chiều" ? true : "14:00 giờ VN mà chào: " + r;
      });
    }));
  await check("ĐỀ XUẤT GỘP S1 A2: trang chủ mở qua đêm, em quay lại tab ngày mới → tự vẽ lại số của hôm nay", () => {
    const D = ds(0), mai = ds(1);
    return voiDongHoR1(datGio => { datGio(D, 23, 58);
      return khoR1(TU_R1(3), async P => {
        await P.win.eval("_showHomeThat()");
        const truoc = P.win.document.getElementById("home-date").textContent;
        datGio(mai, 8, 0);
        P.win.eval(BAT_TAB_S1);
        await wait(800);
        const sau = P.win.document.getElementById("home-date").textContent;
        const dung = "· " + mai.slice(8, 10) + "/" + mai.slice(5, 7);
        return sau === dung ? true : `quay lại tab sáng hôm sau vẫn "${sau}" (trước "${truoc}", đúng "${dung}")`;
      });
    });
  });
  await check("ĐỀ XUẤT GỘP S1 A4: ôn xong ở tab khác, quay lại tab cũ mở bài tập — KHÔNG hiện oan 'Em còn ôn tập chưa xong'", () =>
    khoR1(TU_R1(12), async P => {
      await P.win.eval("_showHomeThat()");
      const P2 = loadPage("hoc-sinh.html", { id: "sR1", display_name: "Em R1", class_id: "cR1" });
      try { await wait(400); await P2.win.eval(`(async function(){ ${LAM_LUOT_R1}; await lamLuot("today", 0); })()`); }
      finally { P2.win.close(); }
      P.win.eval(BAT_TAB_S1);
      const r = JSON.parse(await P.win.eval(`(async function(){
        const goc = { hop: window.hopKhuyenNghi, sw: window.switchView, ses: window.startExerciseSession, cf: window.confirmBox };
        let hop = 0;
        window.hopKhuyenNghi = async () => { hop++; return false; };
        window.confirmBox = async () => true; window.switchView = () => {};
        window.startExerciseSession = async () => ({ empty: true });
        try { await startMode("mcq"); } catch (e) {}
        finally { Object.assign(window, { hopKhuyenNghi: goc.hop, switchView: goc.sw, startExerciseSession: goc.ses, confirmBox: goc.cf }); }
        const st = await reviewBucketStatus(student.id);
        return JSON.stringify({ hop, xong: st.done.today || 0 }); })()`));
      if (r.xong !== 1) return "dựng sai cảnh: tab kia chưa ôn xong " + JSON.stringify(r);
      return r.hop === 0 ? true : "hộp 'Em còn ôn tập chưa xong' hiện oan dù đã ôn xong ở tab khác";
    }));

  await check("ĐỀ XUẤT GỘP S1 B2: mục mà MỌI từ đều thiếu nội dung (em không mở được lượt nào) — không mất chuỗi, mục vẫn chưa 'xong hẳn'", () =>
    khoR1([...TU_R1(4), ["r1k0", 2, -1], ["r1k1", 2, -1]], async P => {
      const r = JSON.parse(await P.win.eval(`(async function(){
        curBuckets = null; bustQueryCache(); const bk = await layBuckets();
        const st = await reviewBucketStatus(student.id);
        const vao = await startReviewBucket(student, "today", bk, true);   // em bấm vào mục: không dựng nổi câu nào
        const st2 = await reviewBucketStatus(student.id);
        return JSON.stringify({ today: bk.today.length, od1: bk.od1.length, vao: (vao.thieuNoiDung || []).length,
          thieu: [...(bk.thieuNoiDung?.today?.keys?.() || [])].length, od1Thieu: !!bk.thieuNoiDung?.od1,
          chuoi: xongFlowBatBuoc({ ...bk, od1: [] }, st2), chuoiCaHai: xongFlowBatBuoc(bk, st2), xong: xongBatBuoc("today", bk, st2) }); })()`));
      if (r.today !== 4 || r.od1 !== 2 || r.vao !== 4) return "dựng sai cảnh: " + JSON.stringify(r);
      if (r.thieu !== 4 || r.od1Thieu) return "trang chủ không biết mục Hôm nay toàn từ thiếu nội dung: " + JSON.stringify(r);
      if (r.xong) return "mục toàn từ thiếu nội dung mà 'xong hẳn'";
      if (r.chuoiCaHai !== false) return "mục Quá hạn chưa làm mà vẫn được chuỗi: " + JSON.stringify(r);
      return r.chuoi === true ? true : "mất chuỗi vì thầy/cô chưa soạn nghĩa cho cả mục: " + JSON.stringify(r);
    }, () => { for (let k = DB.word_senses.length - 1; k >= 0; k--) if (/^r1w/.test(DB.word_senses[k].word_id)) DB.word_senses.splice(k, 1); }));

  await check("ĐỀ XUẤT GỘP S1 B2: luồng thật — em mở trang chủ, mục duy nhất toàn từ thiếu nội dung → kho có dấu ngày học (giữ chuỗi)", () =>
    khoR1(TU_R1(4), async P => {
      const dauNay = () => DB.study_sessions.filter(x => x.student_id === "sR1" && x.kind === "flow" && String(x.session_date).slice(0, 10) === ds(0));
      for (let i = 0; i < 50 && !dauNay().length; i++) await wait(100);   // máy bận thì trang chủ vẽ lâu hơn 0,6 giây
      const dau = dauNay();
      return dau.length === 1 ? true : "mở trang chủ xong không có dấu ngày học: " + dau.length + " dòng flow";
    }, () => {
      for (let k = DB.word_senses.length - 1; k >= 0; k--) if (/^r1w/.test(DB.word_senses[k].word_id)) DB.word_senses.splice(k, 1);
      // em đã học từ hôm nay (ngày 1 → chưa áp ngưỡng 15/20 từ đang học)
      DB.question_attempts.push({ id: "aS1b2", student_id: "sR1", word_id: "r1zz", session_id: null, exercise_kind: "mcq",
        result: "correct", is_first_of_day: true, answered_at: iso(0) });
    }));

  await check("ĐỀ XUẤT GỘP S1 A3: nối từ — thầy/cô xoá 1 từ + 1 nghĩa khi em đang nối → ghi phần còn lại, sang câu sau, không kẹt 'Thử lại'", () =>
    khoR1(TU_R1(3), async P => {
      khoaNgoaiR1(P);
      const g = [0, 1, 2].map(i => ({ word_id: "r1w" + i, sense_id: "dr1w" + i, term: "rr1w" + i + "x" }));
      DB.study_sessions.push({ id: "ssS1a3", student_id: "sR1", set_id: "setR1", kind: "set_exercise", mode: "matching",
        round_no: 1, status: "in_progress", session_date: ds(0), current_index: 0, state: {},
        question_order: [{ kind: "matching_meaning", group: g }, { word_id: "r1w0", kind: "meaning_mc", options: ["a", "b", "c", "d"], correct: 0 }] });
      ["vocab_words", "word_senses", "srs_states"].forEach(b => {
        for (let k = DB[b].length - 1; k >= 0; k--) if (DB[b][k].id === "r1w1" || DB[b][k].word_id === "r1w1") DB[b].splice(k, 1); });
      DB.word_senses.splice(DB.word_senses.findIndex(d => d.id === "dr1w2"), 1);       // chỉ xoá NGHĨA của r1w2
      const r = await P.win.eval(`(async function(){
        const { data } = await sb.from("study_sessions").select("*").eq("id", "ssS1a3"); const ss = data[0];
        try { await submitMatchingGroup(student.id, ss, ss.question_order[0], { r1w0: "correct", r1w1: "correct", r1w2: "wrong" }); return "ok"; }
        catch (e) { return "lỗi: " + e.message; } })()`);
      if (r !== "ok") return r;
      const ss = DB.study_sessions.find(x => x.id === "ssS1a3");
      const att = DB.question_attempts.filter(a => a.session_id === "ssS1a3").map(a => a.word_id + ":" + a.result).sort().join(",");
      if (att !== "r1w0:correct,r1w2:wrong") return "lượt đã ghi: " + att;
      if (ss.question_order[0].group.some(x => x.word_id === "r1w1")) return "ô nối từ vẫn đòi từ đã xoá — kho không đóng được buổi";
      return ss.current_index === 1 ? true : "chưa sang câu sau: current_index " + ss.current_index;
    }));

  // A1: đếm lượt đọc srs_states TRONG LÚC ghi (sau khi câu đã hiện) — đọc sẵn rồi thì 0.
  const DEM_DOC_KHI_GHI_S1 = (ketQua) => `(async function(){
    curBuckets = null; bustQueryCache(); const bk = await layBuckets();
    const x = await startReviewBucket(student, "today", bk, true); const ss = x.session;
    curSession = ss; switchView("session"); renderQuestion();
    await new Promise(r => setTimeout(r, 150));                  // em đang nghĩ
    const it = ss.question_order[ss.current_index];
    const goc = sb.from.bind(sb); const bang = [];
    sb.from = t => { bang.push(t); return goc(t); };
    try { await submitAnswer(student.id, ss, it, "${ketQua}"); } finally { sb.from = goc; }
    return JSON.stringify({ bang, w: it.word_id }); })()`;
  await check("ĐỀ XUẤT GỘP S1 A1: câu đã hiện → bấm đáp án KHÔNG còn đọc trạng thái từ (chỉ một vòng ghi), lịch ôn vẫn đúng", () =>
    khoR1(TU_R1(3), async P => {
      const r = JSON.parse(await P.win.eval(DEM_DOC_KHI_GHI_S1("correct")));
      const st = DB.srs_states.find(x => x.student_id === "sR1" && x.word_id === r.w);
      const a = DB.question_attempts.filter(x => x.student_id === "sR1" && x.word_id === r.w);
      if (a.length !== 1 || !a[0].is_first_of_day) return "lượt ghi: " + JSON.stringify(a);
      if (st.stage !== 3 || st.last_result_date !== ds(0)) return "lịch ôn sai sau lượt đúng đầu ngày: " + JSON.stringify(st);
      return r.bang.includes("srs_states") ? "bấm đáp án vẫn đọc srs_states rồi mới ghi (2 vòng mạng): " + r.bang.join(",") : true;
    }));
  await check("ĐỀ XUẤT GỘP S1 A1: hai tab — tab kia làm đúng từ X SAU khi tab này đã đọc sẵn; tab này bấm sai → lịch ôn giữ kết quả lượt đầu ngày", () =>
    khoR1(TU_R1(1), async P => {
      // tab này hiện câu của r1w0 (đọc sẵn bậc 2) rồi em nghĩ lâu
      await P.win.eval(`(async function(){ curBuckets = null; bustQueryCache(); const bk = await layBuckets();
        const x = await startReviewBucket(student, "today", bk, true); curSession = x.session; switchView("session"); renderQuestion();
        await new Promise(r => setTimeout(r, 150)); })()`);
      const P2 = loadPage("hoc-sinh.html", { id: "sR1", display_name: "Em R1", class_id: "cR1" });
      try {
        await wait(400);
        await P2.win.eval(`recordAttempt("sR1", null, "r1w0", null, "meaning_mc", "correct", null, "tabKiaS1", null, null)`);
      } finally { P2.win.close(); }
      const sau2 = JSON.stringify(DB.srs_states.find(x => x.student_id === "sR1" && x.word_id === "r1w0"));
      const r = await P.win.eval(`(async function(){ try { await submitAnswer(student.id, curSession, curSession.question_order[curSession.current_index], "wrong"); return "ok"; }
        catch (e) { return "lỗi: " + e.message; } })()`);
      if (r !== "ok") return r;
      const st = DB.srs_states.find(x => x.student_id === "sR1" && x.word_id === "r1w0");
      const a = DB.question_attempts.filter(x => x.student_id === "sR1" && x.word_id === "r1w0");
      if (a.length !== 2 || a.filter(x => x.is_first_of_day).length !== 1) return "lượt ghi: " + JSON.stringify(a.map(x => [x.result, x.is_first_of_day]));
      return JSON.stringify(st) === sau2 ? true : "lượt sau (dữ liệu đọc sẵn cũ) ghi đè lịch ôn: " + sau2 + " → " + JSON.stringify(st);
    }));
  // ============================================================
  // --- đề xuất gộp S3 UE6 ---
  await check("ĐỀ XUẤT GỘP S3 UE6: flashcard — 'chạm để lật' chỉ ghi MỘT lần (bỏ dòng trên thẻ)", async () => {
    await S.win.eval(`openSet("set1").then(() => openFlashcard("meaning"))`);
    await wait(300);
    S.win.eval(`fc.flipped = false; renderFlashcard();`);
    const a = S.win.document.getElementById("fc-area");
    const r = a.querySelector(".fc-cham") || /chạm vào thẻ để lật/.test(a.textContent) ? "trên thẻ vẫn còn 'chạm vào thẻ để lật'" : true;
    S.win.eval(`switchView("home")`);
    return r;
  });

  // --- đề xuất gộp S3 D5 ---
  check("ĐỀ XUẤT GỘP S3 D5: bản web mới cài xong → băng nhỏ 'Có bản mới — bấm để tải lại'; lần cài đầu thì không; icon.svg nằm trong vỏ offline", () => {
    const w = S.win;
    if (typeof w.theoDoiBanMoi !== "function") return "chưa có theoDoiBanMoi";
    const loi = [];
    const sw = (ctl) => { const t = new w.EventTarget(); t.controller = ctl; t.getRegistration = () => Promise.resolve(null); return t; };
    const dau = sw(null); w.theoDoiBanMoi(dau, () => {});
    dau.dispatchEvent(new w.Event("controllerchange"));
    if (w.document.querySelector('[data-cb="ban-moi"]')) loi.push("lần cài đầu (chưa có bản cũ) vẫn hiện băng");
    let taiLai = 0;
    const moi = sw({}); w.theoDoiBanMoi(moi, () => taiLai++);
    moi.dispatchEvent(new w.Event("controllerchange"));
    const o = w.document.querySelector('[data-cb="ban-moi"]');
    if (!o) loi.push("bản mới nắm trang mà không hiện băng");
    else {
      if (!/Có bản mới — bấm để tải lại/.test(o.textContent)) loi.push("chữ băng: " + o.textContent.trim());
      if (o.getAttribute("role") === "alert") loi.push("băng tin vui mà role=alert (đọc như sự cố)");
      o.querySelector(".cb-btn")?.click();
      if (taiLai !== 1) loi.push("bấm nút không tải lại trang");
      w.xoaCanhBao("ban-moi");
    }
    const sv = fs.readFileSync(path.join(__dirname, "..", "vocab-app", "service-worker.js"), "utf8");
    const shell = (sv.match(/const SHELL = \[([\s\S]*?)\];/) || [])[1] || "";
    if (!/"icon\.svg"/.test(shell)) loi.push("icon.svg chưa nằm trong SHELL");
    return loi.length ? loi.join(" · ") : true;
  });

  // --- đề xuất gộp S3 E4 + UE2 ---
  check("ĐỀ XUẤT GỘP S3 E4·UE2: khối Ôn hôm nay — số to 'đã làm 20/20 từ', bỏ câu 'Còn N từ trong M mục', câu chuỗi 'Ôn xong là giữ chuỗi 🔥'", () => {
    const o = JSON.parse(S.win.eval(`(function(){
      const st = { inProg: {}, done: {}, wrong: {}, daTraLoi: {}, luotBoQua: {} };
      const bk = { od2: [], od1: [], today: [1,2,3,4,5,6].map(i => ({ id: "t" + i })) };
      const chuoi = loiGiuChuoi(bk, st, false);
      veMucTieu({ need: 20, doneW: 20, soMuc: 1, con: 5, xong: false, chuoi });
      const gc = document.getElementById("goal-card");
      return JSON.stringify({ chuoi, so: gc.querySelector(".goal-so")?.textContent.replace(/\\s+/g, " ").trim(), chu: gc.textContent.replace(/\\s+/g, " ") }); })()`));
    const loi = [];
    if (!/^đã làm 20\/20/.test(o.so || "")) loi.push("số to: " + o.so);
    if (/Còn \d+ từ trong \d+ mục/.test(o.chu)) loi.push("còn câu 'Còn N từ trong M mục'");
    if (o.chuoi !== "Ôn xong là giữ chuỗi 🔥") loi.push("câu chuỗi: " + o.chuoi);
    return loi.length ? loi.join(" · ") : true;
  });

  // --- đề xuất gộp S3 UE1 ---
  await check("ĐỀ XUẤT GỘP S3 UE1: trang chủ chỉ hiện tên gọi (2 chữ cuối) — 'Nguyễn Ngọc Khánh Linh' → 'Khánh Linh'", async () => {
    const cu = S.win.eval("student.display_name");
    try {
      S.win.eval(`student.display_name = "Nguyễn Ngọc Khánh Linh"`);
      await S.win.showHome();
      const t = S.win.document.getElementById("home-greet").textContent.trim();
      S.win.eval(`student.display_name = "Linh"`);
      const mot = S.win.eval(`tenGoi(student.display_name)`);
      if (mot !== "Linh") return "tên một chữ: " + mot;
      return t === "Khánh Linh" ? true : "đầu trang chủ: " + t;
    } finally { S.win.eval(`student.display_name = ${JSON.stringify(cu)}`); }
  });

  // --- đề xuất gộp S3 UE3 ---
  await check("ĐỀ XUẤT GỘP S3 UE3: Tiến độ — dưới số to 'Từ nhớ tốt X/N' ghi rõ 'đã học X/N từ của các bộ em có'", async () => {
    await S.win.eval(`showMyProgress()`);
    await wait(300);
    const t = S.win.document.querySelector("#pg-tiles .tile");
    const m = (t?.querySelector(".t-val")?.textContent || "").match(/\d+\/(\d+)/);
    S.win.eval(`switchView("home")`);
    if (!m) return "không thấy số to: " + (t && t.textContent);
    const sub = t.querySelector(".t-sub").textContent;
    return new RegExp(`đã học \\d+/${m[1]} từ của các bộ em có`).test(sub) ? true : "dòng dưới: " + sub;
  });

  // --- đề xuất gộp S3 UE4 ---
  await check("ĐỀ XUẤT GỘP S3 UE4: chọn dạng bài — không lặp nhãn 'không giới hạn lượt'; dạng tự do không có ô nhãn rỗng", async () => {
    S.win.eval(`curSetId = "set1";`);
    await S.win.eval(`openModePicker()`);
    await wait(300);
    const mb = sd.getElementById("mode-buttons");
    if (!mb.querySelector(".mode-dong, .mode-card")) return "không vẽ màn chọn dạng";
    if (/không giới hạn lượt/.test(mb.textContent)) return "vẫn ghi 'không giới hạn lượt'";
    const rong = [...mb.querySelectorAll(".m-status")].filter(e => !e.textContent.trim()).length;
    return rong ? rong + " ô nhãn rỗng" : true;
  });

  // --- đề xuất gộp S3 UE5 ---
  await check("ĐỀ XUẤT GỘP S3 UE5: màn xong bài — từ sai chỉ ghi MỘT lần (bỏ dòng 'Từ chưa đúng: …', giữ khối Đọc lại)", async () => {
    const r = await S.win.eval(`(async function(){
      const goc = { sr: sessionResults, sww: sessionWrongWords, gd: ghiDauXongFlow };
      try {
        sessionWrongWords = async () => [{ id: "w1", term: "habitat", phonetic: "", word_senses: [] }];
        ghiDauXongFlow = async () => true;
        sessionResults = async () => ({ correct: 7, wrong: 1, skipped: 0 });
        switchView("session"); curSetId = "set1";
        curSession = { id: "ss-s3", kind: "exercise", mode: "meaning_mc", round_no: 1, question_order: [1], current_index: 1 };
        await renderDone(); await new Promise(r2 => setTimeout(r2, 30));
        const area = document.getElementById("session-area");
        const recap = document.getElementById("recap")?.textContent || "";
        if (!/Đọc lại 1 từ/.test(recap)) return "mất khối Đọc lại: " + recap.slice(0, 80);
        return /Từ chưa đúng:/.test(area.textContent) ? "vẫn còn dòng 'Từ chưa đúng: …'" : "OK";
      } finally { sessionResults = goc.sr; sessionWrongWords = goc.sww; ghiDauXongFlow = goc.gd; switchView("home"); }
    })()`);
    return r === "OK" ? true : r;
  });

  // --- đề xuất gộp S3 UE10 ---
  check("ĐỀ XUẤT GỘP S3 UE10: góc màn làm bài ghi 'Câu 1/2' (em nhỏ không tưởng là điểm)", () => {
    popCauTN();
    const t = S.win.document.getElementById("bai-dem").textContent.trim();
    S.win.eval(`switchView("home")`);
    return t === "Câu 1/2" ? true : "#bai-dem: " + t;
  });

  // --- VÒNG 2 23/12 K2 tuan-thay ---
  // Một tuần làm việc của thầy trên trang quản trị. Báo cáo: docs/ra-soat/2026-12-23-tuan-thay.md
  await Promise.all(pending);
  const K2 = loadPage("admin.html");
  await wait(500);
  const k2d = K2.win.document, k2 = js => K2.win.eval(js);
  // Chạy trên bản chụp của kho giả rồi trả kho về nguyên trạng.
  const voiKhoK2 = async fn => {
    const chup = Object.fromEntries(Object.keys(DB).filter(k => Array.isArray(DB[k])).map(k => [k, DB[k].map(r => structuredClone(r))]));
    try { return await fn(); }
    finally {
      Object.entries(chup).forEach(([k, ds0]) => DB[k].splice(0, DB[k].length, ...ds0));
      k2("closeModal(); closeMenuHS(); bustQueryCache(); pgStat._loaded = false");
      const g = k2d.getElementById("dlg-root"); if (g) g.innerHTML = "";
    }
  };
  // Bấm nút trong hộp thoại đang mở (chờ hộp hiện ra tối đa ~0,5 giây).
  const bamHopK2 = async chon => {
    for (let i = 0; i < 25; i++) { const b = [...k2d.querySelectorAll("[data-dlg] " + chon)].pop(); if (b) { const t = b.closest("[data-dlg]").textContent; b.click(); return t; } await wait(20); }
    return null;
  };
  const datK2 = (id, v) => { const o = k2d.getElementById(id); o.value = v; o.dispatchEvent(new K2.win.Event("change", { bubbles: true })); };
  K2.win.sha256 = async x => "h" + x;   // jsdom không có crypto.subtle
  const toastK2 = () => k2d.getElementById("toast")?.textContent || k2d.querySelector(".toast")?.textContent || "";

  await check("VÒNG 2 K2#1: giao bộ cho MỘT EM trong lớp (chọn lớp rồi chọn em) — Chi tiết bộ ghi đúng em đó, không kẹt 'chỉ chọn 1 trong 2'", () => voiKhoK2(async () => {
    DB.vocab_set_assignments.length = 0;
    await k2("openSetDetail('set1')"); await wait(50);
    datK2("sd-asg-class", "c1"); datK2("sd-asg-student", "s2");
    if (k2d.getElementById("sd-asg-student").value !== "s2") return "dựng sai cảnh: ô em không có s2";
    { const p = k2("addAssignment()"); await bamHopK2("[data-yes]"); await p; }   // set1 thiếu câu → hộp "Giao bộ này?" (NDT B8)
    const a = DB.vocab_set_assignments;
    return a.length === 1 && a[0].student_id === "s2" && a[0].class_id === null ? true : "kho ghi: " + JSON.stringify(a) + " · báo: " + toastK2();
  }));
  await check("VÒNG 2 K2#1: Gán nhanh một em trong lớp — không ghi kèm mã lớp (kho thật từ chối dòng vừa lớp vừa em)", () => voiKhoK2(async () => {
    DB.vocab_set_assignments.length = 0;
    await k2("loadSets().then(() => quickAssign('set1'))");
    datK2("qa-class", "c1"); datK2("qa-student", "s2");
    { const p = k2("qaAdd('set1')"); await bamHopK2("[data-yes]"); await p; }
    const a = DB.vocab_set_assignments;
    return a.length === 1 && a[0].student_id === "s2" && a[0].class_id === null ? true : "kho ghi: " + JSON.stringify(a);
  }));
  await check("VÒNG 2 K2#2: hạn ĐÃ QUA bị chặn cả ở Gán nhanh và gán nhiều bộ (20/12 mới chặn ở Chi tiết bộ)", () => voiKhoK2(async () => {
    DB.vocab_set_assignments.length = 0; const loi = [];
    await k2("loadSets().then(() => quickAssign('set1'))");
    datK2("qa-class", "c1"); datK2("qa-deadline", dsRV(-2)); await k2("qaAdd('set1')");
    if (DB.vocab_set_assignments.length) loi.push("Gán nhanh vẫn ghi hạn đã qua");
    DB.vocab_set_assignments.length = 0;
    k2("closeModal(); selectedSets.clear(); selectedSets.add('set1'); bulkAssignSets()");
    k2d.querySelector("#ba-targets input[value='c:c1']").checked = true; datK2("ba-deadline", dsRV(-2)); await k2("doBulkAssign()");
    if (DB.vocab_set_assignments.length) loi.push("gán nhiều bộ vẫn ghi hạn đã qua");
    k2("selectedSets.clear(); updateSetSelCount()");
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("VÒNG 2 K2#3: gán nhiều bộ — em xếp theo lớp (hai em trùng tên ở hai lớp phân biệt được)", () => voiKhoK2(async () => {
    await k2("loadSets()"); k2("selectedSets.clear(); selectedSets.add('set1'); bulkAssignSets()");
    const g = k2d.querySelector("#ba-targets input[value='s:s1']")?.closest("[data-lop]");
    k2("selectedSets.clear(); updateSetSelCount()");
    return g && /Lớp 8A1/.test(g.textContent) ? true : "em s1 không nằm dưới tên lớp";
  }));
  await check("VÒNG 2 K2#4: tạo bộ xong mở luôn bộ đó (trước: đứng ở danh sách, bộ mới nằm trong nhóm đang gập)", () => voiKhoK2(async () => {
    await k2("loadSets()"); await k2("popTaoBo()"); datK2("set-title", "Bộ K2 mới"); datK2("set-group", "g1");
    await k2("addSet()"); await wait(80);
    const b = DB.vocab_sets.find(s => s.title === "Bộ K2 mới");
    if (!b) return "không tạo được bộ";
    return k2("curSetId") === b.id && !k2d.getElementById("tab-setdetail").classList.contains("hidden") ? true : "đang ở: " + k2("location.hash");
  }));
  await check("VÒNG 2 K2#5: nhập hàng loạt — dòng dán lặp hai lần không sinh hai nghĩa giống nhau; nghĩa khác / từ loại khác vẫn giữ", () => {
    const r = JSON.parse(k2(`JSON.stringify((r => ({ s: r.map.get("collapse").senses, trung: r.trung }))(parseBulkText("collapse\\tnoun\\tsự sụp đổ\\ncollapse\\tnoun\\tsự sụp đổ \\tfall\\ncollapse\\tverb\\tsụp đổ\\n> The roof **collapsed**.\\ncollapse\\tverb\\tsự sụp đổ")))`));
    if (r.s.length !== 3) return "số nghĩa: " + r.s.length + " (phải 3)";
    if (r.s[0].syn !== "fall") return "mất đồng nghĩa ở dòng lặp";
    return r.trung === 1 && r.s[1].cau.length === 1 ? true : JSON.stringify(r);
  });
  await check("VÒNG 2 K2#6: dán từ Word/Excel — cột STT, số thứ tự '12.', ô nhiều dòng, dấu cách lạ, đồng nghĩa ngăn bằng ';'", () => {
    const loi = [];
    const doc = t => JSON.parse(k2(`JSON.stringify((r => ({ t: [...r.map.values()].map(w => [w.term, w.senses[0].pos, w.senses[0].def]), bad: r.bad, dau: r.skippedHeader }))(parseBulkText(${JSON.stringify(t)})))`));
    let r = doc("STT\tTừ vựng\tTừ loại\tNghĩa\n1\thabitat\tnoun\tmôi trường sống\n2.\tdrought\tnoun\thạn hán");
    if (!r.dau || r.bad || JSON.stringify(r.t) !== '[["habitat","noun","môi trường sống"],["drought","noun","hạn hán"]]') loi.push("cột STT: " + JSON.stringify(r));
    r = doc("12. emission | noun | khí thải");
    if (r.t[0]?.[0] !== "emission") loi.push("số thứ tự: " + JSON.stringify(r.t));
    r = doc('climate\u00a0change\tnoun\t"biến đổi\nkhí hậu"\nconserve\tverb\tgiữ gìn "sạch"');
    if (r.bad || JSON.stringify(r.t) !== '[["climate change","noun","biến đổi khí hậu"],["conserve","verb","giữ gìn \\"sạch\\""]]') loi.push("ô nhiều dòng: " + JSON.stringify(r));
    const dn = k2(`tachDongNghia("a; b, c ;").join("|")`);
    if (dn !== "a|b|c") loi.push("đồng nghĩa: " + dn);
    return loi.length ? loi.join(" · ") : true;
  });
  await check("VÒNG 2 K2#7: dòng lỗi nói rõ DÒNG NÀO, THIẾU GÌ; nhập xong dòng lỗi (kèm câu của nó) còn lại trong ô dán để sửa", () => voiKhoK2(async () => {
    await k2("openSetDetail('set2')"); await wait(50);
    const o = k2d.getElementById("bulk-input"); const loi = [];
    o.value = "k2alpha\tnoun\tan pha\nk2beta\tnoun\n> Câu của **k2beta**.\nk2gamma\tnoun\t\tdn\nk2delta\tnoun\tđen ta\n> Câu không có từ ấy.";
    k2("previewBulkImport()");
    const xt = k2d.getElementById("bulk-preview").textContent.replace(/\s+/g, " ");
    if (!/dòng 2/i.test(xt) || !/k2beta/.test(xt) || !/dòng 4/i.test(xt)) loi.push("xem trước không chỉ ra dòng lỗi: " + xt.slice(0, 200));
    await k2("bulkImport()"); await wait(50);
    if (!DB.vocab_words.some(w => w.term === "k2delta")) loi.push("dòng đúng không vào kho");
    if (!/k2beta\tnoun\n> Câu của \*\*k2beta\*\*\.\nk2gamma\tnoun\t\tdn/.test(o.value)) loi.push("dòng lỗi mất khỏi ô dán: " + JSON.stringify(o.value));
    if (!/k2delta \| noun \| đen ta\n> Câu không có từ ấy\./.test(o.value)) loi.push("câu không dò ra chỗ trống mất khỏi ô dán");
    if (!/k2gamma/.test(k2d.getElementById("bulk-preview").textContent)) loi.push("bảng kết quả không nhắc dòng lỗi");
    o.value = ""; k2d.getElementById("bulk-preview").innerHTML = "";
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("VÒNG 2 K2#8: nhập một mẻ — từ trong bộ giữ ĐÚNG thứ tự thầy dán (kho xếp theo giờ tạo, cả lô cùng một giờ thì thành xáo trộn)", () => voiKhoK2(async () => {
    const t = Array.from({ length: 90 }, (_, i) => "k2tt" + String((i * 37) % 90).padStart(2, "0"));
    await k2(`nhapTuTheoLo("set2", ${JSON.stringify(t.map(x => ({ term: x, senses: [{ pos: "noun", def: "n " + x, syn: "", ex: "" }] })))})`);
    const ra = DB.vocab_words.filter(w => /^k2tt/.test(w.term)), gio = ra.map(w => w.created_at);
    if (ra.length !== 90) return "nhập được " + ra.length;
    if (new Set(gio).size !== 90 || gio.some(g => !g)) return "nhiều từ cùng một giờ tạo (" + new Set(gio).size + " mốc / 90 từ)";
    return ra.slice().sort((a, b) => a.created_at < b.created_at ? -1 : 1).map(w => w.term).join() === t.join() ? true : "thứ tự không khớp lúc dán";
  }));
  await check("VÒNG 2 K2#9: xoá lớp — các em hiện ngay ở 'Chưa xếp lớp', không biến mất khỏi màn hình", () => voiKhoK2(async () => {
    DB.classes.push({ id: "cK2", name: "Lớp K2", sort_order: 5, level: null });
    DB.students.push({ id: "sK2", display_name: "Em K2", username: "emk2", class_id: "cK2", is_active: true, level: null, sort_order: 1 });
    k2("bustQueryCache()"); await k2("loadClasses()");
    const goc = k2("sb").from, i = () => DB.students.findIndex(s => s.id === "sK2");
    // kho thật: on delete set null
    const p = k2("delClass('cK2')");
    DB.students[i()] = { ...DB.students[i()], class_id: null };
    await bamHopK2("[data-choice='1']"); await p; await wait(80);   // "Xóa lớp ngay" (hộp có thêm lối chuyển các em — vòng 2b A3)
    const the = k2d.querySelector('#cls-cards [data-class-wrap="__none"]');
    return the && /Em K2/.test(the.textContent) ? true : "không thấy em ở 'Chưa xếp lớp'";
  }));
  await check("VÒNG 2 K2#10: đổi lớp cho em — Tiến độ đếm em ở lớp MỚI ngay, không giữ số cũ tới khi tải lại trang", () => voiKhoK2(async () => {
    DB.classes.push({ id: "cK2", name: "Lớp K2", sort_order: 5, level: null });
    k2("bustQueryCache()"); await k2("loadClasses()"); await k2("loadProgress(true)"); await wait(150);
    k2("pgStudents = pgStudents.map(s => ({ ...s }))");   // kho thật trả bản sao mỗi lượt đọc; kho giả dùng chung đối tượng
    k2("editStudent('s2')"); datK2("es-class", "cK2"); await k2("saveEditStudent('s2')"); await wait(50);
    await k2("loadProgress()"); await wait(50);
    const dong = [...k2d.querySelectorAll("#pg-class-list .rowlink")].find(x => /Lớp K2/.test(x.textContent));
    return dong && /1 học sinh/.test(dong.textContent) ? true : "Tiến độ, dòng Lớp K2: " + (dong ? dong.textContent.replace(/\s+/g, " ").trim().slice(0, 80) : "không có");
  }));
  await check("VÒNG 2 K2#11: trang thầy mở cả buổi — quay lại Tiến độ sau 5 phút thì đọc lại số mới (trước: giữ số lúc mở trang tới tối)", () => voiKhoK2(async () => {
    await k2("loadProgress(true)");
    const cu = k2("pgStat._luc");
    if (!cu) return "không ghi lúc đọc số";
    const m1 = k2("pgStat"); await k2("loadProgress()");
    if (k2("pgStat._luc") < cu) return "đọc lại vô cớ";
    k2("pgStat._luc = Date.now() - 6 * 60e3; bustQueryCache()"); const gia = k2("pgStat._luc");
    await k2("loadProgress()");
    return k2("pgStat._luc") > gia ? true : "sau 6 phút vẫn dùng số cũ";
  }));
  await check("VÒNG 2 K2#12: khoá em rồi về Tổng quan — 'Em cần chú ý' tính lại, không còn đếm em đã khoá", () => voiKhoK2(async () => {
    DB.students.push({ id: "sK2q", display_name: "Em Im Ắng K2", username: "emk2q", class_id: "c1", is_active: true, level: null, sort_order: 9 });
    k2("bustQueryCache()"); await k2("loadOverview()"); await k2("loadNotifications()");
    if (!k2(`_ac.students.some(x => x.s.id === "sK2q")`)) return "dựng sai cảnh: em chưa học không nằm trong danh sách";
    await k2("loadClasses()"); await k2(`updStudent("sK2q", { is_active: false })`);
    k2(`showTab("overview")`); await wait(400);
    return k2(`_ac.students.some(x => x.s.id === "sK2q")`) ? "em đã khoá vẫn nằm trong 'Em cần chú ý'" : true;
  }));
  await check("VÒNG 2 K2#13: ô tìm (Ctrl K) thấy em vừa thêm, không phải tải lại trang", () => voiKhoK2(async () => {
    await k2("buildSearchIndex()"); await k2("popThemHocSinh()");
    datK2("st-username", "k2tim"); datK2("st-name", "Em Tìm K2"); datK2("st-pass", "abcd"); await k2("addStudent()");
    const co = await k2("buildSearchIndex().then(ix => ix.students.some(s => s.username === 'k2tim'))");
    return co ? true : "không tìm thấy em vừa thêm";
  }));
  await check("VÒNG 2 K2#14: 'Vừa xem' trỏ tới bộ / lớp / em đã xoá — nói rõ đã xoá, gỡ khỏi dải, không báo 'chưa tải được' kèm chữ tiếng Anh", () => voiKhoK2(async () => {
    const cu = K2.win.localStorage.getItem("pisa_vua_xem"); const loi = [];
    try {
      for (const [loai, id] of [["bo", "setMatK2"], ["lop", "cMatK2"], ["hs", "sMatK2"]]) {
        K2.win.localStorage.setItem("pisa_vua_xem", JSON.stringify([{ loai, id, ten: "Đã xoá K2" }]));
        k2(`veChipVuaXem(); moMucVuaXem("${loai}", "${id}")`); await wait(250);
        if (/Đã xoá K2/.test(k2d.getElementById("vua-xem").textContent)) loi.push(loai + ": chip vẫn còn");
        if (!/không còn/.test(toastK2())) loi.push(loai + ": báo '" + toastK2() + "'");
        if (k2d.querySelector('[data-cb="chi-tiet-bo"]')) loi.push(loai + ": hiện băng 'chưa tải được bộ'");
      }
    } finally { K2.win.localStorage.setItem("pisa_vua_xem", cu || "[]"); k2(`veChipVuaXem(); xoaCanhBao("chi-tiet-bo")`); }
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("VÒNG 2 K2#15: sửa chính tả của từ — hỏi đổi luôn trong câu luyện tập (không thì em vẫn thấy chữ sai trong phương án)", () => voiKhoK2(async () => {
    DB.vocab_words.push({ id: "wK2", term: "enviroment", phonetic: null, set_id: "set2", created_at: iso(-1) });
    DB.word_senses.push({ id: "dK2", word_id: "wK2", part_of_speech: "noun", definition: "môi trường", example_sentence: "", sort_order: 0 });
    DB.questions.push({ id: "qK2a", word_id: "wK2", sense_id: "dK2", kind: "cloze_mc", is_active: true, content: { sentence: "Enviroment matters, not enviromental.", answer: "Enviroment", raw: "**Enviroment** matters, not enviromental." } },
      { id: "qK2b", word_id: "wK2", sense_id: "dK2", kind: "cloze_mc", is_active: true, content: { sentence: "Two enviroments.", answer: "enviroments" } });
    k2("bustQueryCache()"); await k2("openSetDetail('set2')"); await wait(60);
    k2("editWord('wK2')"); datK2("ew-term", "environment");
    const p = k2("saveEditWord('wK2')"); const t = await bamHopK2("[data-yes]"); await p;
    const c = DB.questions.find(q => q.id === "qK2a").content;
    if (!t || !/1 câu/.test(t)) return "không hỏi: " + t;
    if (c.sentence !== "Environment matters, not enviromental." || c.answer !== "Environment" || !/^\*\*Environment\*\*/.test(c.raw)) return JSON.stringify(c);
    return DB.questions.find(q => q.id === "qK2b").content.answer === "enviroments" ? true : "đụng cả dạng chia khác";
  }));
  await check("VÒNG 2 K2#16: đổi tên lớp (lên lớp 8A1 → 9A1) — chip lớp đổi theo ngay", () => voiKhoK2(async () => {
    k2("bustQueryCache()"); await k2("loadClasses()"); const p = k2("renameClass('c1')");
    for (let i = 0; i < 25 && !k2d.getElementById("dlg-input"); i++) await wait(20);
    k2d.getElementById("dlg-input").value = "Lớp 9A1"; await bamHopK2("[data-yes]"); await p;
    const t = k2d.getElementById("cls-chips").textContent;
    return /9A1/.test(t) && !/8A1/.test(t) ? true : "chip: " + t.replace(/\s+/g, " ");
  }));
  await check("VÒNG 2 K2#17: Thêm học sinh khi đang xem một lớp — ô Lớp chọn sẵn lớp đó", () => voiKhoK2(async () => {
    k2("showTab('classes')"); await wait(80); await k2("chonLop('c1'); popThemHocSinh()");
    const v = k2d.getElementById("st-class").value;
    return v === "c1" ? true : "ô Lớp: '" + v + "'";
  }));
  await check("VÒNG 2 K2#18: '✕ bỏ gán' hỏi lại trước khi gỡ (nằm sát 'đổi hạn', bấm nhầm là cả lớp mất bộ + mất hạn)", () => voiKhoK2(async () => {
    const n = DB.vocab_set_assignments.length, id = DB.vocab_set_assignments.find(a => a.set_id === "set1").id; const loi = [];
    await k2("openSetDetail('set1')"); await wait(50);
    let p = k2(`delAssignment("${id}")`); let t = await bamHopK2("[data-no]"); await p;
    if (!t || DB.vocab_set_assignments.length !== n) loi.push("Chi tiết bộ gỡ ngay không hỏi");
    await k2("loadSets()"); p = k2(`qaRemove("${id}", "set1")`); t = await bamHopK2("[data-no]"); await p;
    if (!t || DB.vocab_set_assignments.length !== n) loi.push("Gán nhanh gỡ ngay không hỏi");
    return loi.length ? loi.join(" · ") : true;
  }));

  await check("VÒNG 2 K2#19: Tổng quan có thẻ 'Chưa xếp lớp' khi còn em chưa có lớp (sau khi xoá lớp cũ cả lớp không rơi khỏi màn hình)", () => voiKhoK2(async () => {
    k2("bustQueryCache()"); await k2("loadOverview()");
    if (/Chưa xếp lớp/.test(k2d.getElementById("ov-lop").textContent)) return "không có em nào chưa xếp lớp mà vẫn hiện thẻ";
    DB.students.push({ id: "sK2o", display_name: "Em Lạc K2", username: "emk2o", class_id: null, is_active: true, level: null, sort_order: 9 });
    k2("bustQueryCache()"); await k2("loadOverview()");
    const t = [...k2d.querySelectorAll("#ov-lop .ov-the")].find(x => /Chưa xếp lớp/.test(x.textContent));
    if (!t) return "không có thẻ 'Chưa xếp lớp'";
    if (!/0\/1/.test(t.textContent)) return "sĩ số: " + t.textContent.replace(/\s+/g, " ");
    t.click(); await wait(150);
    return k2("location.hash") === "#progress/class/none" ? true : "bấm thẻ ra " + k2("location.hash");
  }));

  await check("VÒNG 2 K2#20: hộp xoá lớp / bộ / từ và bỏ gán gọi ĐÚNG TÊN thứ sắp mất (điện thoại chạm lệch thì thầy kịp dừng)", () => voiKhoK2(async () => {
    k2("bustQueryCache()"); await k2("loadClasses()"); const loi = [];
    const xem = async (lenh, can) => { const p = k2(lenh), t = await bamHopK2("[data-no]"); await p; if (!t || !can.every(c => t.includes(c))) loi.push(lenh + ": " + String(t).replace(/\s+/g, " ").slice(0, 90)); };
    await xem("delClass('c1')", ["Lớp 8A1", "2 em"]);
    await k2("loadSets()"); await xem("delSet('set1')", [DB.vocab_sets.find(x => x.id === "set1").title]);
    const a = DB.vocab_set_assignments.find(x => x.set_id === "set1" && x.class_id === "c1");
    await xem(`qaRemove("${a.id}", "set1")`, ["Lớp 8A1"]);
    await k2("openSetDetail('set1')"); await wait(60);
    const w = k2("curWords[0]"); await xem(`delWord("${w.id}")`, [w.term]);
    await xem(`delAssignment("${a.id}")`, ["Lớp 8A1"]);
    return loi.length ? loi.join(" · ") : true;
  }));
  // --- VÒNG 2 23/12 K1 ngay-em ---
  // Kịch bản nhiều ngày: đồng hồ giả, trang em thật, mỗi ngày so số ở Trang chủ · Ôn tập · Tiến độ · biểu đồ · thẻ bộ
  // · bảng Tồn đọng của thầy. Khung: kich-ban-ngay.js · danh sách: kich-ban-ds.js · chạy tay in bảng: kich-ban-chay-tay.js
  await Promise.all(pending);
  const chayKB = require("./kich-ban-ngay").taoKhung({ DB, loadPage, batKhoMoi() {
    const cu = { RPC_BAT, RPC_VER, V21_BAT, V22_BAT, V23_BAT };
    RPC_BAT = V21_BAT = V22_BAT = V23_BAT = true; RPC_VER = 26;
    return () => { ({ RPC_BAT, RPC_VER, V21_BAT, V22_BAT, V23_BAT } = cu); };
  } });
  const kbNgay = (ten, kb, o = {}, dau = "VÒNG 2 K1 ") => check(dau + ten, async () => {
    const { bang, loi } = await chayKB({ ngayDau: "2027-01-04", soNgay: 21, ...require("./kich-ban-ds")[kb], ...o });
    if (!bang.length) return "kịch bản không chạy ngày nào";
    return loi.length ? loi.slice(0, 3).join(" · ") + (loi.length > 3 ? ` (+${loi.length - 3})` : "") : true;
  });
  await kbNgay("21 ngày, web không đóng, nghỉ 1 ngày: mọi màn cùng số; sáng sau ngày nghỉ Tiến độ + biểu đồ ghi chuỗi 🧊 như Trang chủ; lượt phụ ghi 'không bắt buộc'", "giuTrang");
  await kbNgay("thầy thêm / xoá / sửa từ giữa tuần: thẻ bộ đúng kho, không lặp nhãn 'Còn 3 ngày' hai lần", "thayDoiTu", { soNgay: 6 });
  await kbNgay("em mới có 10 từ (cần 15): khối Hôm nay KHÔNG hứa 'Ôn xong là giữ chuỗi', chip và Tiến độ không ghi 🧊", "itTu", { soNgay: 3, soThay: false });
  await kbNgay("em nợ 150 từ: lời hẹn 'từ chờ mai vào đâu' đúng với sáng hôm sau", "noNhieu", { soNgay: 2, soThay: false });
  await kbNgay("web để mở từ Chủ nhật sang thứ Hai: không nhắc oan 'Tuần này học đủ rồi'", "tuMoi", { soThay: false });
  await kbNgay("làm xong bài tập đầu tiên rồi đóng web ngay ở màn kết quả: vẫn có dấu ngày học", "dongTab", { soNgay: 1, soThay: false });
  await kbNgay("ngày rảnh em mở lại đúng màn Ôn tập / bộ từ, không qua Trang chủ: vẫn giữ chuỗi, màn vẽ lại số ngày mới", "moThangBo", { soThay: false });
  await kbNgay("đổi lớp: từ lớp cũ vẫn ôn → ô 'Ngày học' xét ngưỡng 20 từ bằng cùng con số với chuỗi", "doiLopNgay", { soThay: false });
  await kbNgay("ôn xong lúc mới có 8 từ, học thêm cho đủ 15 trong ngày: có chuỗi hôm nay", "duTuGiuaNgay", { soThay: false });
  await kbNgay("ôn xong bấm thẳng tab Ôn tập: không ghi 'em đã làm 0 từ'", "sangHub", { soThay: false });
  const d2Ngay = (ten, kb, o) => kbNgay(ten, kb, { soThay: false, ...o }, "D2 ");
  await d2Ngay("B1 · B3: xin nghỉ → rút → xin lại lúc 0:05 → thầy duyệt → bỏ ngày → học lại: Trang chủ, chi tiết bộ, Tiến độ cùng số mỗi ngày", "xinNghiRut");
  await d2Ngay("B14: 0:10 còn buổi dở của hôm qua → tab Ôn tập ghi 'Làm tiếp', cùng số câu với Trang chủ; 3:05 thì thôi", "hubQuaDem");
  await check("VÒNG 2 K1 Tiến độ: nhịp học là 7 NGÀY trượt nên ghi '7 ngày qua', không ghi 'Tuần này'; vắng 1 tuần không gọi là 'tuần đầu tiên'", () => {
    const chu = o => { S.win.eval(`veNhipHoc(${JSON.stringify(o)})`); return sd.getElementById("pg-nhip").textContent; };
    const t = [chu({ tuanNay: 40, tuanTruoc: 30 }), chu({ tuanNay: 12, tuanTruoc: 0 })];
    return t.every(x => /^7 ngày qua/.test(x) && !/[Tt]uần/.test(x)) ? true : t.join(" · ");
  });
  // --- hết VÒNG 2 K1 ---
  // --- VÒNG 2 23/12 H may-yeu ---
  await check("VÒNG 2 H1: service worker cài vỏ bằng HỎI LẠI (no-cache), không tải trọn lần hai (reload) tệp trang vừa tải", async () => {
    const vm = require("vm"), tay = {}, kieu = {};
    const ctx = { console, URL, fetch: async () => ({ ok: false }),
      caches: { open: async () => ({ addAll: async l => l.forEach(r => { kieu[r.url] = r.kieu; }), put: async () => {} }) },
      Request: function (u, o) { this.url = String(u); this.kieu = o && o.cache; },
      self: { location: { origin: "https://pisa.test" }, skipWaiting: async () => {}, addEventListener: (t, f) => { tay[t] = f; } } };
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "vocab-app", "service-worker.js"), "utf8"), ctx);
    let cho; tay.install({ waitUntil: p => { cho = p; } }); await cho;
    const sai = Object.entries(kieu).filter(([, k]) => k !== "no-cache").map(([u, k]) => u + "=" + k);
    if (Object.keys(kieu).length < 10) return "không thấy danh sách vỏ";
    return sai.length ? "không hỏi lại bằng ETag: " + sai.slice(0, 3).join(", ") : true;
  });
  await check("VÒNG 2 H2: đệm 25 giây tính từ lúc dữ liệu VỀ; đang tải thì dùng chung, treo quá 60 giây mới hỏi lại", async () => {
    const r = await S.win.eval(`(async function(){
      const goc = Date.now, t0 = goc(), loi = []; let gio = 0; Date.now = () => t0 + gio * 1000;
      const nghi = () => new Promise(r => setTimeout(r, 0));
      const xet = async (ten, hoi) => {
        let n = 0, ve; const goi = () => hoi(() => { n++; return new Promise(r => { ve = r; }); });
        gio = 0; goi(); gio = 40; goi();
        if (n !== 1) loi.push(ten + ": đang tải 40 giây mà tải thêm lượt nữa");
        ve({ data: [], error: null }); await nghi(); gio = 60; goi();
        if (n !== 1) loi.push(ten + ": về được 20 giây đã tải lại");
        gio = 66; goi(); if (n !== 2) loi.push(ten + ": quá 25 giây kể từ lúc về mà không tải lại");
        gio = 127; goi(); if (n !== 3) loi.push(ten + ": lượt treo 61 giây mà vẫn chờ mãi");
        ve({ data: [], error: null }); await nghi();
      };
      try {
        await xet("nhoTam", f => nhoTam("h2:a", f, undefined, ["x"]));
        await xet("cachedFetchAll", f => { const q = { range: () => f() }; cachedFetchAll("h2:b", () => q).catch(() => {}); });
      } finally { Date.now = goc; _qCache.delete("h2:a"); _qCache.delete("h2:b"); }
      return loi.join(" · ") || "OK"; })()`);
    return r === "OK" ? true : r;
  });
  await check("VÒNG 2 H3: biểu đồ một em — ba lượt đọc xuất phát CÙNG MỘT ĐỢT, không nối đuôi", async () => {
    const r = await S.win.eval(`(async function(){
      const goc = [fetchAllCo, layNgayRanh, layNgayXongFlow], bat = []; let mo;
      const cong = new Promise(r => { mo = r; }), rong = () => Object.assign(new Set(), { duDuLieu: true });
      try {
        fetchAllCo = async () => { bat.push("câu"); await cong; return { rows: [], complete: true, error: null }; };
        layNgayRanh = async () => { bat.push("rảnh"); await cong; return rong(); };
        layNgayXongFlow = async () => { bat.push("flow"); await cong; return rong(); };
        const p = activitySeries("sH", 7); await new Promise(r => setTimeout(r, 0));
        const dot1 = bat.length; mo(); const s = await p;
        return dot1 !== 3 ? "đợt đầu chỉ có: " + bat.slice(0, dot1).join(", ") : s.days.length !== 7 || bat.length !== 3 ? "sai số ngày / số lượt" : "OK";
      } finally { [fetchAllCo, layNgayRanh, layNgayXongFlow] = goc; } })()`);
    return r === "OK" ? true : r;
  });
  await check("VÒNG 2 H4: Tiến độ của em — gói ôn, trạng thái mục, chuỗi xuất phát cùng lúc với danh sách từ; mỗi thứ một lượt", async () => {
    const r = await S.win.eval(`(async function(){
      const goc = [loadMyProgress, getStudentActivity, layBuckets, reviewBucketStatus, mountActivity], bat = []; let mo;
      const cong = new Promise(r => { mo = r; });
      const boc = (ten, f) => (...a) => { bat.push(ten); return f(...a); };
      try {
        loadMyProgress = async s => { bat.push("từ"); await cong; return goc[0](s); };
        getStudentActivity = boc("chuỗi", goc[1]); layBuckets = boc("gói ôn", goc[2]); reviewBucketStatus = boc("mục", goc[3]);
        mountActivity = async () => {};
        const p = _showMyProgressThat(); await new Promise(r => setTimeout(r, 0));
        const dot1 = bat.slice().sort().join(", "); mo(); await p;
        const dem = k => bat.filter(x => x === k).length;
        if (["từ", "chuỗi", "gói ôn", "mục"].some(k => !dot1.includes(k))) return "đợt đầu chỉ có: " + dot1;
        return dem("gói ôn") !== 1 || dem("mục") !== 1 ? "đọc thừa: " + bat.join(", ") : "OK";
      } finally { [loadMyProgress, getStudentActivity, layBuckets, reviewBucketStatus, mountActivity] = goc; switchView("home"); } })()`);
    return r === "OK" ? true : r;
  });
  check("VÒNG 2 H5: tab ẩn thì đồng hồ tự chuyển câu ĐỨNG; quay lại mới đếm tiếp", () => {
    const r = S.win.eval(`(function(){
      const goc = [window.setInterval, renderQuestion], area = document.getElementById("session-area"), cu = area.innerHTML;
      let nhip, qua = 0, an = true;
      Object.defineProperty(document, "hidden", { configurable: true, get: () => an });
      try {
        window.setInterval = f => { nhip = f; return 0; }; renderQuestion = () => { qua++; };
        switchView("session");
        area.innerHTML = '<span class="ph-dem"><b id="cd">5</b></span><button id="btn-next">Tiếp</button>';
        henGioTiep();
        for (let i = 0; i < 8; i++) nhip();
        if (qua) return "tab ẩn mà vẫn nhảy câu";
        an = false; for (let i = 0; i < 5; i++) nhip();
        return qua === 1 ? "OK" : "quay lại 5 giây mà không tự chuyển (" + qua + ")";
      } finally { delete document.hidden; if (window._reviewProceed) window._reviewProceed();
        [window.setInterval, renderQuestion] = goc; area.innerHTML = cu; answering = false; switchView("home"); } })()`);
    return r === "OK" ? true : r;
  });

  // --- VÒNG 2 23/12 chu-thuat-ngu ---
  // Báo cáo + bảng thuật ngữ: docs/ra-soat/2026-12-23-chu-thuat-ngu.md
  {
    const docTep = t => require("fs").readFileSync(require("path").join(__dirname, "..", "vocab-app", t), "utf8");
    // Bỏ chú thích code: chỉ soi chữ em/thầy đọc thấy.
    const chuHien = t => docTep(t).replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[\s;{}(,])\/\/.*$/gm, "$1");
    const EM = ["hoc-sinh.html", "dang-nhap.html", "js/engine3.js", "js/common.js"], THAY = ["admin.html", "js/engine3.js", "js/common.js"];
    const MOI_TEP = ["hoc-sinh.html", "admin.html", "dang-nhap.html", "admin-login.html", "doan-tu.html", "js/engine3.js", "js/common.js", "js/doan-tu.js"];
    // [tên, các tệp, chữ KHÔNG được còn, (chữ phải có, ở tệp đầu)]
    const BANG = [
      ["một lối đặt dấu: xóa · hủy · khóa · tùy (không lẫn 'xoá/khoá')", MOI_TEP, /(?<!\p{L})(xoá|huỷ|khoá|tuỳ|hoá|thoả|uỷ)(?!\p{L})/iu],
      ["em gọi 'thầy/cô' một kiểu (không 'giáo viên', 'thầy cô')", ["hoc-sinh.html", "dang-nhap.html"], /(nhắn|báo|cho) giáo viên (?!<)|thầy cô/i, /Nhắn thầy\/cô để được cấp thêm lượt/],
      ["gợi ý đổi dạng phải gọi đúng tên dạng 'Chọn nghĩa đúng'", ["hoc-sinh.html"], /Trắc nghiệm nghĩa/],
      ["từ được nghỉ không gọi là 'bỏ học'", [...EM, "admin.html"], /bỏ học/],
      ["'Học lại' đúng tên nút, không ký hiệu ↩ đã bỏ", ["js/engine3.js"], /Bấm ↩ Học lại/, /Bấm "Học lại" trước đã nhé/],
      ["mục Quá hạn 1 ngày: không 'vượt trần', '50 từ/mục'", ["js/engine3.js"], /vượt trần của hôm qua/, /hôm qua đã đủ số từ nên dời sang/],
      ["máy không đọc được từ: nói em làm gì tiếp", ["hoc-sinh.html"], /không hỗ trợ phát âm"|chưa phát âm được từ này"/, /mở web bằng Chrome hoặc Safari/],
      ["biểu đồ không nói 'kho' với em", ["js/engine3.js"], /kho không có từ nào/, /em không có từ nào cần ôn/],
      ["không in lỗi máy cạnh lời 'Chưa tải được lựa chọn'", ["hoc-sinh.html"], /\(\$\{res\.loiNhieu\}\)|\$\{esc\(res\.loiNhieu\)\}/],
      ["không tìm thấy bộ chứa từ: bảo em tải lại trang", ["hoc-sinh.html"], /"Không tìm thấy bộ chứa từ này"/, /Không tìm thấy bộ chứa từ này — em tải lại trang/],
      ["trang thầy không gọi 'PG' / 'bạn'", ["admin.html"], /PG (thử lại|đóng ra|dễ|copy)|để bạn |bạn (đã|gán|đang|vẫn)/, /thầy\/cô dễ giao lại/],
      ["chỉ đúng tên bộ lọc 'Đã cho nghỉ'", ["admin.html"], /lọc "(đã bỏ|Đã tắt)"/, /lọc "Đã cho nghỉ"/],
      ["không nhắc 'Trung tâm xử lý' (nay là Việc cần làm)", ["admin.html"], /"[^"]*Trung tâm xử lý/, /Mở Việc cần làm/],
      ["không nhắc nút 'xuất bản' không có thật", ["admin.html"], /"xuất bản"/, /không bộ nào đang công khai toàn trường/],
      ["hẹn ngày ôn: đúng tên mục 'Ôn tập hôm nay'", ["admin.html"], /mục "Cần ôn hôm nay"/, /mục "Ôn tập hôm nay"/],
      ["hạn của bộ là 'hạn học xong', không 'hạn nộp'", THAY, /hạn nộp/i, /Dời hạn học xong/],
      ["không chữ máy: Reset · Engine · folder · deadline · tham số SRS · toàn hệ thống", ["admin.html"], /Reset tiến độ|Engine đã|\(folder\)|có deadline|tham số SRS|toàn hệ thống/, /Đưa tiến độ về 0/],
      ["nhắc đúng chữ trên nút Lưu (nút không có 💾)", ["admin.html"], /💾/],
      ["bộ chưa có câu: không dọa 'học sinh chưa học được bộ này'", ["admin.html"], /học sinh chưa học được bộ này/, /em vẫn làm được các dạng khác/],
      // Lời PG 23/12: đọc bằng mắt người dùng (em lớp nhỏ · thầy/cô bận)
      ["em: hết câu mới thì nói 'em đã làm hết câu mới', không 'kho câu hỏi mới của các từ'", ["hoc-sinh.html"], /Kho câu hỏi mới của các từ/, /Em đã làm hết câu mới của bộ này/],
      ["em: chỉ thứ tự làm bằng chữ, không bằng màu 'mục đỏ'", ["hoc-sinh.html"], /mục đỏ trước/, /Làm lần lượt từ <b>trên xuống<\/b>/],
      ["em: từ vừa sai nói 'vừa làm sai nên lùi bậc', không 'đang tụt tạm'", ["hoc-sinh.html"], /đang tụt tạm/, /vừa làm sai nên lùi bậc/],
      ["em: thẻ chưa lưu được — không 'chưa cộng 5%'", ["hoc-sinh.html"], /chưa cộng 5%/],
      ["em: câu nhắc Bỏ qua không đọc được hai nghĩa ('gần hết không được tính')", ["js/engine3.js"], /Lượt bấm Bỏ qua gần hết|lượt ôn toàn bấm/, /em bấm Bỏ qua gần hết nên chưa được tính/],
      ["em: màn xong lượt — nói rõ chỉ lần làm đầu trong ngày mới tính", ["hoc-sinh.html"], /mới ảnh hưởng tới lịch ôn — làm lại/, /Lịch ôn chỉ tính <b>lần làm đầu trong ngày<\/b>/],
      ["thầy: '3 từ chưa học được đưa vào' đọc thành 'chưa học được'", ["admin.html"], /từ chưa học được đưa vào/, /từ em chưa học đã vào lịch ôn/],
      ["thầy: không 'ép bậc 1', 'nâng bậc' trong lời báo", ["admin.html"], /Không (ép|nâng) được bậc/, /Chưa đưa được từ vào lịch ôn/],
      ["'Tỷ lệ' một cách viết", THAY, /Tỉ lệ/],
      // ===== Vòng 2b (PG duyệt B6–B14, 23/12) — một việc một tên =====
      ["B6: từ trễ chỉ gọi 'quá hạn', không 'bỏ quên' (nghe như trách em) / 'từ trễ'", MOI_TEP, /bỏ quên|(?<!làm )từ trễ|\} trễ (1|≥)/i, /từ quá hạn trong bài hôm nay/],   // trừ "làm từ trễ trước": thầy duyệt nguyên câu 24/12 (NDT B1)
      ["B7: bộ thì 'trễ hạn', 'quá hạn' chỉ dành cho từ", MOI_TEP, /(?<!\p{L})bộ (giao )?(đã )?quá hạn|esc\((target|x\.title)\)\}(<\/b>)? (<b>)?quá hạn/iu],
      ["B8: thanh % gọi 'mức nhớ'; 'thuộc' chỉ dành cho bậc 5", MOI_TEP, /mức thuộc|%\s*(<b>)?(thuộc|nhớ)(?!\p{L})|TB thuộc/iu],
      ["B9: 'Giao' ở mọi nơi, không 'gán' (bỏ gán → thôi giao)", ["admin.html", ...MOI_TEP], /(?<!\p{L})gán(?!\p{L})/iu, /✕ thôi giao/],
      ["B10: ngăn xếp bộ gọi 'thư mục', không 'nhóm'", ["admin.html"], /(tạo|tên|xóa|không|chưa phân|vào|chọn( cả)?|tất cả|thứ tự|được|lưu|trong) nhóm(?!\p{L}| (lớp|Zalo))|>Nhóm|"Nhóm/iu, /Tạo thư mục mới/],
      ["B11: từ thôi học gọi 'cho nghỉ' (không tắt từ · xin bỏ · duyệt bỏ · miễn học)", ["hoc-sinh.html", "admin.html", "js/engine3.js"],
        /tắt từ|từ đang tắt|>đã tắt<|>Đã tắt<|xin bỏ|duyệt bỏ|miễn học|Tắt các từ|xin cho nghỉ/i, /\} Xin nghỉ từ này<\/button>/],
      ["B11: nút của thầy 'Duyệt cho nghỉ', bộ lọc 'Đã cho nghỉ'", ["admin.html"], /\} Duyệt<\/button>/, /\} Duyệt cho nghỉ<\/button>[\s\S]*/],
      ["B12: câu trả lời gọi 'câu'; 'lượt' = một lần làm bài", ["admin.html", "hoc-sinh.html"],
        /lượt (đúng|sai|trả lời|nghe|đầu ngày|đến hạn)|>Lượt<|chưa có lượt|chưa trừ lượt|(tongSai|tSai|x\.t)\} lượt/i, /<\/b> câu đúng/],
      ["B14: nơi lưu dữ liệu gọi 'dữ liệu web (Supabase)'; 'kho' = kho câu hỏi", ["admin.html", "js/engine3.js"],
        /kho supabase|phiên bản kho|kho (đã )?chưa chạy|kho đã (chạy|có đủ,)|"(• )?kho (đã có|chưa có)|"Kho chưa|từ (đã|chưa) vào kho|đối chiếu với kho</i, /Kho dữ liệu cần cập nhật — nhắn người hỗ trợ/]   /* D3 B18, thầy duyệt 25/12 */,
    ];
    for (const [ten, tep, cam, co] of BANG) check("VÒNG 2 C: " + ten, () => {
      for (const t of tep) { const m = chuHien(t).match(cam); if (m) return `${t} còn "${m[0]}"`; }
      return !co || co.test(chuHien(tep[0])) ? true : `${tep[0]} thiếu ${co}`;
    });

    check("VÒNG 2 C B6: ô 'Từ đã quá hạn' = 0 mà còn từ chờ tới lượt thì không ghi 'không từ nào quá hạn' (dòng bộ ngay dưới ghi 'quá hạn 1 ngày')", () => {
      const s = docTep("admin.html");
      return s.includes('choHT ? `chưa tính ${choHT} từ chờ tới lượt` : "không từ nào quá hạn"')
        && s.includes('cho.odCho ? `chưa tính ${cho.odCho} từ chờ tới lượt` : "không từ nào quá hạn"') ? true : "ô ghi 0 mà không nói 'chưa tính … chờ tới lượt'";
    });

    check("VÒNG 2 C: nhãn bộ ghi '2 ngày', không viết tắt '2n'", () => {
      const r = JSON.parse(S.win.eval(`JSON.stringify([setSummaryBadge({ total: 8, od: 4, odMax: 2, unfinished: 0 }),
        setSummaryBadge({ total: 8, unfinished: 5, dlOver: true, dlLate: 3, deadline: "2026-12-01" })])`)).map(h => h.replace(/<[^>]+>/g, ""));
      return /2 ngày/.test(r[0]) && /3 ngày/.test(r[1]) && !/\dn(?!g)/.test(r.join()) ? true : r.join(" | ");
    });
    check("VÒNG 2 C: trang em theo mốc mềm 75% thì nói 'nhớ tốt', không 'thuộc' ('đã thuộc' = bậc 5, của thầy/cô)", () => {
      const src = docTep("hoc-sinh.html"), loi = [];
      if (/\$\{moiTu\.length\} thuộc</.test(src)) loi.push("đầu thư mục ở Tiến độ còn ghi 'X/Y thuộc'");
      const em = S.win.eval(`(${(src.match(/setSummaryBadge\(sum[^;]*\)/) || ["''"])[0].replace("sum", "{ total: 5, mastered: 5, learning: 0 }")})`);
      if (/huộc cả bộ/.test(em) || !/Nhớ tốt cả bộ/.test(em)) loi.push("thẻ bộ của em: " + em.replace(/<[^>]+>/g, ""));
      if (!/Đã thuộc cả bộ/.test(A.win.eval("setSummaryBadge({ total: 5, mastered: 5, learning: 0 })"))) loi.push("trang thầy mất chữ 'Đã thuộc cả bộ'");
      return loi.length ? loi.join(" · ") : true;
    });
    check("VÒNG 2 C: Tiến độ của em — hạn của BỘ ghi 'trễ hạn', không lẫn với từ 'quá hạn'", () =>
      /const nhanBo = \[nhanHanHtml\(meta, g, today\)/.test(docTep("hoc-sinh.html")) ? true : "hạn bộ không dùng nhãn chung nhanHanHtml (Trễ hạn…)");
    await check("VÒNG 2 C: Lịch sử một từ gọi dạng bài đúng tên em thấy (Chọn nghĩa đúng…), không 'TN nghĩa'", async () => {
      const src = docTep("admin.html");
      if (/"TN nghĩa"/.test(src)) return "còn 'TN nghĩa'";
      return A.win.eval(`tenDang("meaning_mc") === MODES_V3.meaning_mc.label && tenDang("matching_meaning") === MODES_V3.matching_meaning.label && tenDang("cloze_type") === MODES_V3.cloze_type.label`)
        ? true : "tên dạng khác MODES_V3";
    });

    // ---- LỜI BÁO LỖI ----
    check("VÒNG 2 C: báo lỗi rớt mạng bằng tiếng Việt + bảo làm gì, không 'TypeError: Failed to fetch'", () => {
      const r = JSON.parse(A.win.eval(`(() => { const t = m => { toast(m, true); return document.getElementById("toast").textContent; };
        return JSON.stringify([t("Không lưu được: TypeError: Failed to fetch"), t("Lỗi: NetworkError when attempting to fetch resource."), t("Tên này đã có"), loiNgan(new TypeError("Load failed"))]); })()`));
      const MANG = /mất kết nối mạng — kiểm tra wifi\/4G rồi thử lại/i;
      if (![r[0], r[1], r[3]].every(x => MANG.test(x) && !/fetch|TypeError|Load failed|NetworkError/i.test(x))) return r.join(" | ");
      return r[0].startsWith("Không lưu được: ") && r[2] === "Tên này đã có" ? true : "mất phần đầu / đụng lời thường: " + r.join(" | ");
    });
    check("VÒNG 2 C: hộp báo lỗi trang thầy không in thẳng e.message", () => {
      const m = chuHien("admin.html").match(/\$\{esc\((e\?\.message \|\| String\(e\)|error\.message|e\.message)\)\}/g);
      return m ? m.length + " chỗ in thẳng lỗi máy" : true;
    });
    check("VÒNG 2 C: thông báo dài ở lại lâu hơn câu ngắn (đọc kịp)", () => {
      const ra = JSON.parse(S.win.eval(`(() => { const goc = window.setTimeout, ds = []; window.setTimeout = (f, ms) => { ds.push(ms); return 0; };
        try { toast("Đã lưu"); toast("a".repeat(120), true); } finally { window.setTimeout = goc; } return JSON.stringify(ds); })()`));
      return ra[0] === 3200 && ra[1] >= 7000 ? true : "ms: " + ra.join(", ");
    });

    // ---- TRÌNH ĐỌC MÀN HÌNH ----
    const khongNhan = (doc, goc) => [...goc.querySelectorAll("input:not([type=hidden]), select, textarea")]
      .filter(e => !e.closest("[hidden]") && !(e.labels && e.labels.length) && !e.getAttribute("aria-label") && !e.getAttribute("aria-labelledby") && !e.title)
      .map(e => e.id || e.className || e.outerHTML.slice(0, 90));
    check("VÒNG 2 C: trang thầy — mọi ô nhập / ô chọn có nhãn cho trình đọc màn hình", () => {
      const ds = khongNhan(A.win.document, A.win.document.querySelector("main") || A.win.document.body);
      return ds.length ? "thiếu nhãn: " + ds.slice(0, 12).join(", ") : true;
    });
    await check("VÒNG 2 C: hộp thoại dựng bằng modal() — nhãn tự gắn vào ô ngay dưới", async () => {
      A.win.eval(`modal('<h3>Thử</h3><label>Tên lớp</label><input id="c-thu"><label>Mô tả</label><textarea></textarea>')`);
      await wait(20);
      const ds = khongNhan(A.win.document, A.win.document.getElementById("modal-root")), l = A.win.document.querySelector("#modal-root label");
      const dung = l.control && l.control.id === "c-thu";
      A.win.eval("closeModal()");
      return ds.length ? "thiếu nhãn: " + ds.join(", ") : dung ? true : "nhãn gắn nhầm ô";
    });
    check("VÒNG 2 C: ô gõ đáp án có nhãn thật (chữ mờ mất đi khi em bắt đầu gõ)", () => {
      S.win.document.body.insertAdjacentHTML("beforeend", `<div id="c-go">${S.win.eval(`vungGoHtml({ hint: 5 }, "Gõ câu trả lời", "")`)}</div>`);
      const n = S.win.document.querySelector("#c-go input").getAttribute("aria-label");
      S.win.document.getElementById("c-go").remove();
      return n === "Gõ câu trả lời" ? true : "aria-label: " + n;
    });
    check("VÒNG 2 C: chuông đọc là 'N việc cần xử lý', không phải chỉ con số", () => {
      A.win.eval("renderNotifications()");
      const b = A.win.document.getElementById("bell-btn");
      return /việc/.test(b.getAttribute("aria-label") || "") ? true : "aria-label: " + b.getAttribute("aria-label");
    });
    check("VÒNG 2 C: biểu đồ có lời tóm tắt cho trình đọc màn hình", () => {
      const h = S.win.eval(`chartBlock({ days: ["2026-12-21", "2026-12-22"], count: [12, 8], correct: [9, 6], acc: [.75, .75] }, {})`);
      const n = (h.match(/<svg[^>]*aria-label="([^"]*)"/) || [])[1] || "";
      return /2 ngày/.test(n) && /20 câu/.test(n) && /75%/.test(n) ? true : "aria-label: " + n;
    });
    check("VÒNG 2 C: ô '?' đọc thành lời giải thích, không đọc 'dấu hỏi'", () => {
      const h = S.win.eval(`chartBlock({ days: ["2026-12-22"], count: [8], correct: [6], acc: [.75], ngayHoc: [true] }, { chuoi: { dat: 1 } })`);
      const o = (h.match(/<span class="k-hoi"[^>]*>/g) || []);
      return o.length && o.every(x => /aria-label="Giải thích: [^"]+"/.test(x)) ? true : "ô '?': " + (o[0] || "không thấy");
    });
    check("VÒNG 2 C: mọi trang có vùng <main> để nhảy thẳng tới nội dung", () => {
      const thieu = ["admin.html", "dang-nhap.html", "admin-login.html", "hoc-sinh.html", "doan-tu.html"].filter(t => (docTep(t).match(/<main\b/g) || []).length !== 1);
      return thieu.length ? "thiếu <main>: " + thieu.join(", ") : true;
    });
    check("VÒNG 2 C: máy xin giảm chuyển động → cuộn thẳng, không trượt", () => {
      const con = ["admin.html", "hoc-sinh.html"].filter(t => /behavior: "smooth"/.test(docTep(t)));
      if (con.length) return "còn behavior: \"smooth\" cứng: " + con.join(", ");
      const goc = S.win.matchMedia;
      try { const k = [true, false].map(v => { S.win.matchMedia = () => ({ matches: v }); return S.win.eval("kieuCuon()"); });
        return k.join() === "auto,smooth" ? true : k.join(); } finally { S.win.matchMedia = goc; }
    });
  }

  // ============================================================
  // VÒNG 2B · H (23/12/2026) — tốc độ: docs/ra-soat/2026-12-23b-toc-do.md
  // ============================================================
  check("VÒNG 2B H: bản gói web-dua-len-netlify/ khớp mã gốc (sửa vocab-app/ mà quên `npm run dong-goi` là đỏ)", () => {
    const lech = require("./dong-goi.js").lechBanGoi();
    return lech.length ? "chạy lại: npm run dong-goi — lệch: " + lech.join(", ") : true;
  });
  check("VÒNG 2B H: khoá Supabase trong bản gói bị chặn khỏi GitHub", () => {
    const g = fs.readFileSync(path.join(__dirname, "..", ".gitignore"), "utf8");
    return /^web-dua-len-netlify\/js\/config\.js$/m.test(g) ? true : ".gitignore chưa chặn web-dua-len-netlify/js/config.js";
  });

  // --- A7: bộ đang gập thì mở ra mới dựng dòng từ ---
  const TU_A7 = [["a7x", 2, 0], ["a7y", 3, 2], ["a7z", 1, -1]];
  const THEM_A7 = () => {   // bộ thứ hai, để biết mở bộ này không dựng luôn bộ kia
    DB.vocab_sets.push({ id: "setA7", title: "Bộ A7", group_id: "g1", is_published: false, sort_order: 99, description: "" });
    DB.vocab_set_assignments.push({ id: "asgA7", set_id: "setA7", class_id: "cR1", student_id: null, deadline: null, deadline_done: false });
    DB.vocab_words.find(w => w.id === "a7z").set_id = "setA7";
  };
  const XET_A7 = (w, khung, dong, veLai) => w.eval(`(async function(){
    const g = document.getElementById("${khung}"), dem = () => g.querySelectorAll("${dong}").length;
    const bo = id => g.querySelector('details[data-key="s:' + id + '"]'), ra = {};
    ra.gap = dem(); ra.tieuDe = bo("setR1").querySelector("summary").textContent.replace(/\\s+/g, " ");
    bo("setR1").open = true; await new Promise(r => setTimeout(r, 30));
    ra.mo1 = dem(); ra.trongBo = bo("setR1").querySelectorAll("${dong}").length;
    ${veLai}; ra.veLai = dem(); ra.conMo = bo("setR1").open;        // vẽ lại: bộ đang mở phải có dòng NGAY, không chờ
    bo("setA7").open = true; await new Promise(r => setTimeout(r, 30));
    ra.mo2 = dem(); ra.cho = g.querySelectorAll("details[open] > [data-cho-mo]").length;
    return JSON.stringify(ra); })()`);
  const DUNG_A7 = r => r.gap !== 0 ? `bộ còn gập đã dựng sẵn ${r.gap} dòng từ`
    : r.mo1 !== 2 || r.trongBo !== 2 ? "mở bộ 2 từ mà có " + r.mo1 + " dòng"
    : r.veLai !== 2 || !r.conMo ? "vẽ lại xong bộ đang mở bị trống/gập: " + JSON.stringify(r)
    : r.mo2 !== 3 || r.cho ? "mở bộ thứ hai: " + JSON.stringify(r) : true;
  await check("VÒNG 2B A7: Tiến độ của em — bộ gập chưa dựng dòng từ, mở ra mới dựng; vẽ lại thì bộ đang mở vẫn đủ dòng", () =>
    khoR1(TU_A7, async P => {
      await P.win.eval("showMyProgress()"); await wait(80);
      const r = JSON.parse(await XET_A7(P.win, "pg-body", ".w-row", "renderMyProgress()"));
      return !/2\/2 từ đã học/.test(r.tieuDe) ? "tiêu đề bộ mất số: " + r.tieuDe : DUNG_A7(r);
    }, THEM_A7));
  await check("VÒNG 2B A7: trang một em (thầy) — bộ gập chưa dựng dòng từ, mở ra mới dựng; tick cả bộ rồi mở ra thì ô từ đã tick", () =>
    khoR1(TU_A7, async () => {
      const Q = loadPage("admin.html");
      try {
        await wait(400);
        await Q.win.eval(`openStudentProgress("sR1")`); await wait(100);
        const r = DUNG_A7(JSON.parse(await XET_A7(Q.win, "dt-body", ".word-row", "renderDetail()")));
        if (r !== true) return r;
        const tick = JSON.parse(await Q.win.eval(`(async function(){ const g = document.getElementById("dt-body");
          g.querySelectorAll('details[data-key^="s:"]').forEach(d => { d.open = false; }); renderDetail(); chonBo("setR1", true);
          const d = document.querySelector('#dt-body details[data-key="s:setR1"]'); d.open = true; await new Promise(r => setTimeout(r, 30));
          return JSON.stringify([...d.querySelectorAll('.word-row input[type=checkbox]')].map(o => o.checked)); })()`));
        return tick.length === 2 && tick.every(Boolean) ? true : "tick cả bộ khi đang gập, mở ra: " + JSON.stringify(tick);
      } finally { Q.win.close(); }
    }, THEM_A7));

  // --- A8: bấm vào bài ôn — kho câu đọc CÙNG LÚC với trạng thái mục ---
  const MO_ON_A8 = `curBuckets = null; bustQueryCache(); const bk = await layBuckets();`;
  await check("VÒNG 2B A8: bấm vào bài ôn — kho câu đọc cùng vòng với trạng thái mục (3 vòng mạng, trước 4), câu thầy soạn vẫn vào bài", () =>
    khoR1(TU_R1(3), async P => {
      await P.win.eval(`(async function(){ ${MO_ON_A8} window._bkA8 = bk; bustQueryCache(); })()`);
      const vong = await demVong(() => P.win.eval(`(async function(){ window._xA8 = await startReviewBucket(student, "today", _bkA8, true); })()`), 9);
      const co = P.win.eval(`!!_xA8.session && (_bkA8.today.find(w => w.id === "r1w0").questions || []).map(q => q.id).join()`);
      if (co !== "qA8") return "lúc dựng bài không có câu thầy soạn trong tay: " + co;   // (bài trộn dạng ngẫu nhiên nên không soi câu nào được bốc)
      return vong <= 3 ? true : "phải chờ " + vong + " vòng mạng nối đuôi";
    }, () => DB.questions.push({ id: "qA8", word_id: "r1w0", sense_id: "dr1w0", exercise_type: "meaning_mc", is_active: true,
      content: { options: ["nghĩa r1w0", "sai 1", "sai 2", "sai 3"], correct_index: 0 } })));
  await check("VÒNG 2B A8: hai tab cùng bấm vào một mục → một buổi, cùng thứ tự câu; tab kia mở trước thì tab này làm tiếp đúng buổi đó", () =>
    khoR1(TU_R1(4), async P => {
      const P2 = loadPage("hoc-sinh.html", { id: "sR1", display_name: "Em R1", class_id: "cR1" });
      try {
        await wait(400);
        const mo = w => w.eval(`(async function(){ ${MO_ON_A8} const x = await startReviewBucket(student, "today", bk, true);
          return JSON.stringify({ id: x.session?.id, tiep: !!x.resumed, cau: (x.session?.question_order || []).map(i => i.word_id) }); })()`);
        const [a, b] = (await Promise.all([mo(P.win), mo(P2.win)])).map(x => JSON.parse(x));
        const so = DB.study_sessions.filter(x => x.student_id === "sR1" && x.kind === "daily_review").length;
        if (!a.id || a.id !== b.id || so !== 1) return `hai tab ra ${so} buổi: ${a.id} / ${b.id}`;
        if (a.cau.join() !== b.cau.join()) return "hai tab thấy hai thứ tự câu khác nhau";
        const c = JSON.parse(await mo(P2.win));
        return c.id === a.id && c.tiep ? true : "mở lại không làm tiếp buổi dở: " + JSON.stringify(c);
      } finally { P2.win.close(); }
    }));
  await check("VÒNG 2B A8: tab kia vừa làm xong lượt 1 → tab này mở ra lượt 2 đúng các từ còn sai, không dựng lại lượt 1 từ gói cũ", () =>
    khoR1(TU_R1(4), async P => {
      const P2 = loadPage("hoc-sinh.html", { id: "sR1", display_name: "Em R1", class_id: "cR1" });
      try {
        await wait(400);
        await P.win.eval(`(async function(){ ${MO_ON_A8} window._bkA8 = bk; })()`);           // tab này đã có gói, chưa bấm
        await P2.win.eval(`(async function(){ ${LAM_LUOT_R1}; await lamLuot("today", 2); })()`);
        const r = JSON.parse(await P.win.eval(`(async function(){ bustQueryCache(); const x = await startReviewBucket(student, "today", _bkA8, true);
          return JSON.stringify({ vong: x.roundNo, tu: [...new Set((x.session?.question_order || []).map(i => i.word_id))].sort() }); })()`));
        const con = DB.question_attempts.filter(x => x.student_id === "sR1" && x.result !== "correct").map(x => x.word_id).sort();
        return r.vong === 2 && r.tu.join() === [...new Set(con)].join() ? true : `lượt ${r.vong}, từ ${r.tu} (còn sai: ${con})`;
      } finally { P2.win.close(); }
    }));
  await check("VÒNG 2B A8: đọc sẵn kho câu hỏng một nhịp → tự đọc lại, em vẫn vào bài; đang có bài dở thì không đọc kho câu", () =>
    khoR1(TU_R1(3), async P => {
      await P.win.eval(`(async function(){ ${MO_ON_A8} window._bkA8 = bk; })()`);
      let lan = 0;   // chỉ hỏng ĐÚNG lượt đọc kho câu đầu tiên
      Object.defineProperty(LOI_DOC, "questions", { configurable: true, get: () => lan++ ? undefined : { message: "mạng chập" } });
      let a;
      try { a = await P.win.eval(`startReviewBucket(student, "today", _bkA8, true).then(x => x.session?.id || JSON.stringify(x), e => "lỗi: " + e.message)`); }
      finally { delete LOI_DOC.questions; }
      if (/lỗi|{/.test(a)) return "vào bài hụt: " + a;
      globalThis.QLOG = [];
      try { await P.win.eval(`(async function(){ bustQueryCache(); await reviewBucketStatus(student.id).then(s => { _rvStatus = s; }); await startReviewUI("today", true); })()`); }
      finally { var q = globalThis.QLOG; globalThis.QLOG = null; }
      return q.includes("questions") ? "bài đang dở mà vẫn tải kho câu (thừa trên 3G)" : true;
    }));

  // --- A11: hụt đúng lượt đọc cài đặt thì màn không cần cài đặt vẫn phải hiện ---
  const HUT_CAI_DAT = async fn => { LOI_DOC.app_config = { message: "mạng chập" }; try { return await fn(); } finally { delete LOI_DOC.app_config; } };
  await check("VÒNG 2B A11: hụt lượt đọc cài đặt — Tổng quan và Lớp & HS của thầy vẫn hiện đủ, không báo lỗi oan", () => HUT_CAI_DAT(async () => {
    const Q = loadPage("admin.html");
    try {
      await wait(400);
      await Q.win.eval(`(async function(){ V3_CONFIG = null; bustQueryCache(); await loadOverview(); await loadClasses(); })()`);
      const loi = Q.win.document.querySelector('[data-cb="lop-hoc-sinh"], [data-cb="tong-quan"]');
      return loi ? "báo lỗi oan: " + loi.textContent.trim().slice(0, 120) : Q.win.document.querySelector("#cls-cards details") ? true : "không thấy lớp nào";
    } finally { Q.win.close(); }
  }));
  await check("VÒNG 2B A11: hụt lượt đọc cài đặt — nút lớn ở Trang chủ và màn Ôn tập của em vẫn hiện bài hôm nay", () =>
    khoR1(TU_R1(3), async P => HUT_CAI_DAT(async () => {
      const r = JSON.parse(await P.win.eval(`(async function(){
        V3_CONFIG = null; curBuckets = null; bustQueryCache(); await renderReviewBuckets();
        const nut = document.getElementById("cta-main").textContent.replace(/\\s+/g, " ");
        V3_CONFIG = null; curBuckets = null; bustQueryCache(); await showReviewHub(); await new Promise(r => setTimeout(r, 60));
        return JSON.stringify({ nut, on: document.getElementById("rh-khoi").textContent.replace(/\\s+/g, " ") }); })()`));
      if (/Không tải được/.test(r.nut)) return "nút lớn: " + r.nut;
      return /3 từ/.test(r.on) ? true : "màn Ôn tập: " + r.on.slice(0, 160);
    })));

  // --- VÒNG 2b 23/12 G trang-thay ---
  // Báo cáo: docs/ra-soat/2026-12-23b-trang-thay.md
  const themLopG = () => {
    DB.classes.push({ id: "cG1", name: "Lớp 8G1", sort_order: 5, level: null }, { id: "cG2", name: "Lớp 9G1", sort_order: 6, level: null });
    for (let i = 1; i <= 3; i++) DB.students.push({ id: "sG" + i, display_name: "Em G" + i, username: "emg" + i, class_id: "cG1", is_active: i !== 3, level: null, sort_order: i });
    k2("bustQueryCache()"); return k2("loadClasses()");
  };
  const lopCuaG = () => [1, 2, 3].map(i => DB.students.find(s => s.id === "sG" + i).class_id).join();
  const chonHopG = async (re) => {   // bấm một lựa chọn trong hộp nhiều đường
    for (let i = 0; i < 25; i++) { const b = [...k2d.querySelectorAll("[data-dlg] [data-choice]")].find(x => re.test(x.textContent)); if (b) { b.click(); return true; } await wait(20); }
    return false;
  };
  await check("VÒNG 2b G A3: menu ••• của lớp → chuyển các em sang lớp khác: bỏ tick một em thì em đó ở lại, em đã chuyển có lịch sử chuyển lớp", () => voiKhoK2(async () => {
    await themLopG(); const loi = [], n = DB.student_class_history.length;
    await k2("docLichSuLop()");                          // đệm có sẵn bản cũ: chuyển xong phải đọc lại
    const nut = k2(`(_menuDat["lop:cG1"]?.muc || []).find(m => /Chuyển các em sang lớp khác/.test(m[1]))`);
    if (!nut) return "menu ••• của lớp không có 'Chuyển các em sang lớp khác'";
    k2(nut[2]);
    const o = [...k2d.querySelectorAll("#cl-ds input")];
    if (o.length !== 3 || o.some(x => !x.checked)) loi.push("không tick sẵn cả lớp: " + o.length);
    if ([...k2d.querySelectorAll("#cl-toi option")].some(x => x.value === "cG1")) loi.push("cho chuyển về chính lớp đó");
    await k2(`luuChuyenLop("cG1")`);
    if (lopCuaG() !== "cG1,cG1,cG1") loi.push("chưa chọn lớp mà đã chuyển");
    o[1].click(); datK2("cl-toi", "cG2");
    if (!/Chuyển 2 em/.test(k2d.getElementById("cl-luu").textContent)) loi.push("nút: " + k2d.getElementById("cl-luu").textContent);
    k2d.getElementById("cl-luu").click(); await wait(150);
    if (lopCuaG() !== "cG2,cG1,cG2") loi.push("lớp sau khi chuyển: " + lopCuaG());
    const ls = DB.student_class_history.slice(n);
    if (ls.length !== 2 || ls.some(x => x.old_class_id !== "cG1" || x.new_class_id !== "cG2")) loi.push("lịch sử: " + JSON.stringify(ls));
    // luật hạn B1 (L): em vừa chuyển không nợ bộ lớp mới đã hết hạn từ trước; em ở lại vẫn theo lớp cũ
    ls.forEach(x => x.changed_at = new Date().toISOString());   // kho thật tự điền giờ
    const no = JSON.parse(await k2(`docLichSuLop().then(ls => { const h = taoLuatHan([], ls), e = students.find(s => s.id === "sG1");
      return JSON.stringify([ls.length, h({ class_id: "cG2", set_id: "x", deadline: "${dsRV(-3)}" }, e), h({ class_id: "cG2", set_id: "x", deadline: "${dsRV(3)}" }, e)]); })`));
    if (no.join() !== (n + 2) + ",false,true") loi.push("trang thầy đọc lịch sử / luật hạn: " + no.join());
    if (!/Em G1/.test(k2d.querySelector('#cls-cards [data-class-wrap="cG2"]:not(.hidden)')?.textContent || "")) loi.push("không mở lớp mới cho thầy thấy các em đã sang");
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("VÒNG 2b G A3: kho từ chối lúc chuyển lớp → báo lỗi, hộp còn nguyên, không ghi lịch sử khống", () => voiKhoK2(async () => {
    await themLopG(); const n = DB.student_class_history.length;
    k2(`chuyenLop("cG1")`); datK2("cl-toi", "cG2");
    k2(`window._fromG = sb.from; sb.from = t => { const q = window._fromG(t); if (t === "students") q.update = () => ({ in: async () => ({ error: { message: "kho bận" } }) }); return q; }`);
    try { await k2(`luuChuyenLop("cG1")`); } finally { k2("sb.from = window._fromG"); }
    if (!k2d.getElementById("cl-toi")) return "hộp đóng mất dù chưa chuyển được";
    if (k2d.getElementById("cl-luu").disabled) return "nút kẹt, không bấm lại được";
    return DB.student_class_history.length === n && /Chưa chuyển được/.test(toastK2()) ? true : "báo: " + toastK2();
  }));
  await check("VÒNG 2b G A3: hộp Xóa lớp có lối chuyển các em trước, chuyển xong hỏi xóa lớp trống — không em nào rơi vào 'chưa xếp lớp'", () => voiKhoK2(async () => {
    await themLopG();
    const p = k2(`delClass("cG1")`);
    if (!await chonHopG(/Chuyển 3 em sang lớp khác/)) { await bamHopK2("[data-no]"); await p; return "hộp xoá lớp không có lối chuyển các em"; }
    await p; if (!DB.classes.some(c => c.id === "cG1")) return "xoá lớp ngay khi mới chọn chuyển";
    datK2("cl-toi", "cG2"); k2d.getElementById("cl-luu").click();
    const t = await bamHopK2("[data-yes]"); await wait(100);
    if (!t || !/8G1/.test(t)) return "chuyển xong không hỏi xoá lớp cũ: " + t;
    if (DB.classes.some(c => c.id === "cG1")) return "lớp cũ còn nguyên";
    return lopCuaG() === "cG2,cG2,cG2" ? true : "lớp của các em: " + lopCuaG();
  }));
  await check("VÒNG 2b G A3: các em 'Chưa xếp lớp' cũng xếp vào lớp một lượt", () => voiKhoK2(async () => {
    await themLopG(); DB.students.filter(s => /^sG/.test(s.id)).forEach(s => s.class_id = null);
    k2("bustQueryCache()"); await k2("loadClasses()");
    const nut = k2d.querySelector('#cls-cards [data-class-wrap="__none"] .lop-nut button');
    if (!nut) return "khối 'Chưa xếp lớp' không có nút";
    nut.click(); datK2("cl-toi", "cG2"); k2d.getElementById("cl-luu").click(); await wait(150);
    return lopCuaG() === "cG2,cG2,cG2" ? true : lopCuaG();
  }));
  await check("VÒNG 2b G A4: hộp xóa từ nói rõ bao nhiêu em đang học từ này (từ máy tự đẩy, đã cho nghỉ thì không đếm); đếm hụt thì nói là chưa đếm được", () => voiKhoK2(async () => {
    await k2("openSetDetail('set1')"); await wait(60);
    const w = k2("curWords[0]"), loi = [];
    DB.srs_states.splice(0, DB.srs_states.length,
      { id: "rG1", student_id: "s1", word_id: w.id, stage: 2 }, { id: "rG2", student_id: "s2", word_id: w.id, stage: 5 },
      { id: "rG3", student_id: "sX1", word_id: w.id, stage: 1, auto_qua_han: true }, { id: "rG4", student_id: "sX2", word_id: w.id, stage: 3, is_retired: true });
    const xem = async () => { const p = k2(`delWord("${w.id}")`); await wait(80); const t = k2d.querySelector("[data-dlg]")?.textContent.replace(/\s+/g, " ") || ""; await bamHopK2("[data-no]"); await p; return t; };
    let t = await xem(); if (!/2 em đang học từ này/.test(t)) loi.push("hộp ghi: " + t);
    DB.srs_states.length = 0;
    t = await xem(); if (!/Chưa em nào học từ này/.test(t)) loi.push("0 em: " + t);
    k2(`window._docG = docTheoLo; docTheoLo = async () => { throw new Error("rớt mạng"); }`);
    try { t = await xem(); } finally { k2("docTheoLo = window._docG"); }
    if (!/Chưa đếm được/.test(t) || /Chưa em nào/.test(t)) loi.push("đếm hụt: " + t);
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("VÒNG 2b G A5: đổi tên lớp → hỏi đổi luôn tên thư mục trùng tên; 'Giữ tên cũ' thì không đụng; thư mục của lớp khác không bị kéo theo", () => voiKhoK2(async () => {
    await themLopG(); const loi = [];
    DB.vocab_set_groups.push({ id: "gG1", name: "Lớp 8G1", sort_order: 7 }, { id: "gG2", name: "8G1 - AUG", sort_order: 8 }, { id: "gG3", name: "Lớp 8G10", sort_order: 9 });
    const ten = () => ["gG1", "gG2", "gG3"].map(i => DB.vocab_set_groups.find(g => g.id === i).name).join(" | ");
    const doi = async (moi, nut) => { const p = k2(`renameClass("cG1")`);
      for (let i = 0; i < 25 && !k2d.getElementById("dlg-input"); i++) await wait(20);
      k2d.getElementById("dlg-input").value = moi; await bamHopK2("[data-yes]"); await wait(60);
      const t = await bamHopK2(nut); await p; return t; };
    let t = await doi("Lớp 9H1", "[data-no]");
    if (!t || !/Lớp 8G1/.test(t) || !/Lớp 9H1/.test(t)) loi.push("không hỏi đổi tên thư mục: " + t);
    if (ten() !== "Lớp 8G1 | 8G1 - AUG | Lớp 8G10") loi.push("chọn giữ mà vẫn đổi: " + ten());
    await doi("Lớp 8G1", "[data-no]");
    await doi("Lớp 9H1", "[data-yes]");
    if (ten() !== "Lớp 9H1 | 9H1 - AUG | Lớp 8G10") loi.push("sau khi đổi: " + ten());
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("VÒNG 2b G A6: Công cụ của danh sách từ → 'Xếp lại theo danh sách dán': đúng thứ tự dán, từ không có trong danh sách xuống cuối, không thêm bớt từ", () => voiKhoK2(async () => {
    const gio = iso(-20), t = ["k2g-d", "k2g-a", "k2g-c", "k2g-b", "k2g-e"];
    DB.vocab_words.push(...t.map((x, i) => ({ id: "wG" + i, term: x, phonetic: null, set_id: "setG", created_at: gio })));
    DB.vocab_sets.push({ id: "setG", title: "Bộ G", group_id: "g1", is_published: false, sort_order: 9 });
    k2("bustQueryCache()"); await k2("openSetDetail('setG')"); await wait(60); const loi = [];
    const nut = [...k2d.querySelectorAll(".menu-tinh-ds button")].find(b => /Xếp lại theo danh sách dán/.test(b.textContent));
    if (!nut) return "menu Công cụ không có 'Xếp lại theo danh sách dán'";
    const thuTu = () => DB.vocab_words.filter(w => w.set_id === "setG").sort((a, b) => a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0).map(w => w.term.slice(-1)).join("");
    nut.click(); datK2("xl-dan", "không có chữ nào khớp"); await k2("luuXepLai()");
    if (!k2d.getElementById("xl-dan")) loi.push("không từ nào khớp mà hộp vẫn đóng");
    datK2("xl-dan", "STT\tTừ\tTừ loại\tNghĩa\n1\tK2G-a\tnoun\tx\n2\tk2g-b\tnoun\ty\n> Câu của **k2g-b**.\n3\tk2g-c\n4\tk2g-la\n5\tk2g-d");
    let p = k2("luuXepLai()"); const h = await bamHopK2("[data-yes]"); await p; await wait(50);
    if (!h || !/k2g-e/.test(h) || !/k2g-la/.test(h)) loi.push("không nói từ nào chưa khớp: " + h);
    if (thuTu() !== "abcde") loi.push("thứ tự trong kho: " + thuTu());
    if (k2("curWords").map(w => w.term.slice(-1)).join("") !== "abcde") loi.push("màn hình chưa đổi thứ tự");
    if (DB.vocab_words.filter(w => w.set_id === "setG").length !== 5) loi.push("số từ đổi");
    if (DB.vocab_words.some(w => w.set_id === "setG" && Math.abs(new Date(w.created_at) - new Date(gio)) > 1000)) loi.push("giờ tạo bị dời xa ngày nhập");
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("VÒNG 2b G A9: trang thầy cũng hiện băng 'Có bản mới — bấm để tải lại'; hàm nằm ở common.js, hai trang cùng gọi", () => {
    const w = K2.win, loi = [], docT = t => fs.readFileSync(path.join(__dirname, "..", "vocab-app", t), "utf8");
    if (typeof w.theoDoiBanMoi !== "function") return "trang thầy chưa có theoDoiBanMoi";
    const t = new w.EventTarget(); t.controller = {}; t.getRegistration = () => Promise.resolve(null); let n = 0;
    w.theoDoiBanMoi(t, () => n++); t.dispatchEvent(new w.Event("controllerchange"));
    const o = w.document.querySelector('[data-cb="ban-moi"]');
    if (!o || !/Có bản mới — bấm để tải lại/.test(o.textContent)) return "không hiện băng";
    o.querySelector(".cb-btn").click(); if (n !== 1) loi.push("bấm không tải lại");
    if (!/function theoDoiBanMoi/.test(docT("js/common.js"))) loi.push("hàm không ở common.js");
    for (const x of ["admin.html", "hoc-sinh.html"]) if (!/^\s*theoDoiBanMoi\(navigator\.serviceWorker\);/m.test(docT(x)) || /function theoDoiBanMoi/.test(docT(x))) loi.push(x + ": chưa gọi / còn bản chép");
    return loi.length ? loi.join(" · ") : true;
  });
  await check("VÒNG 2b G A10: Cài đặt, 'Số lần quên' nói rõ chỉ đếm 30 ngày gần nhất", () => {
    const t = k2d.getElementById("cfg-lapseth").closest(".cfg-item").querySelector(".cfg-help").textContent;
    return /30 ngày gần nhất/.test(t) ? true : t.trim();
  });
  await check("VÒNG 2b G: hộp nhiều lựa chọn — lời giải thích trong nút theo màu chữ của nút, nằm dưới nhãn (chữ phụ trên nút đậm không đọc được)", async () => {
    const p = k2(`choiceBox({ title: "x", choices: [{ value: 1, label: "Nhãn", note: "Giải thích" }] })`);
    const b = k2d.querySelector("[data-choice]"), sp = b.querySelector("span"), ok = !sp.classList.contains("muted") && b.style.display === "block";
    await bamHopK2("[data-no]"); await p;
    return ok ? true : b.outerHTML.replace(/\s+/g, " ");
  });
  // --- hết VÒNG 2b G ---

  // --- VÒNG 2b L luat-han ---
  await Promise.all(pending);
  const kbL = (ten, kb, o = {}) => check("VÒNG 2b L " + ten, async () => {
    const { bang, loi } = await chayKB({ ngayDau: "2027-01-04", soNgay: 21, ...require("./kich-ban-ds")[kb], ...o });
    if (!bang.length) return "kịch bản không chạy ngày nào";
    return loi.length ? loi.slice(0, 3).join(" · ") + (loi.length > 3 ? ` (+${loi.length - 3})` : "") : true;
  });
  await kbL("B1: em mới vào lớp giữa năm — bộ lớp đã hết hạn từ trước không ép ôn, không ghi Trễ hạn, số của thầy = số của em; thầy giao riêng thì vẫn có hạn", "vaoLopMuon");
  await kbL("B1: em chuyển lớp — tính từ ngày chuyển lớp (lịch sử), không từ ngày tạo tài khoản; hạn đúng ngày vào lớp vẫn tính", "chuyenVaoLop");
  await kbL("B5: hạn giao riêng thắng hạn của lớp — trong hạn riêng thì không trễ, không bị ép ôn; qua hạn riêng thì tính từ hạn riêng", "hanRieng");
  await kbL("B2: xong lượt 1 lúc 23:50, 0:05 bấm 'Làm lại' → vẫn có chuỗi hôm qua", "lamLaiQuaDem", { soNgay: 2, soThay: false });
  await kbL("B2: 0:30 mở lại web → Trang chủ ghi ngay chuỗi có hôm qua, không 🧊", "moLaiQuaDem", { soThay: false });
  await kbL("B2: hôm qua còn mục chưa đụng, hoặc đã quá 3 giờ sáng → không ghi bù", "thieuMucQuaDem", { soThay: false });
  await kbL("B3: ngày thứ 8 mới có 15 từ, không có bài ôn → khối Hôm nay vẫn hiện 'cần 20 từ, em có 15'", "lopMuoiLam", { soNgay: 8, soThay: false });
  await kbL("B4: nghỉ 2 ngày, chuỗi về 0 → 'bắt đầu chuỗi mới' + 'Em nghỉ 2 ngày…', chỉ ngày đầu quay lại", "nghi2", { soNgay: 13, soThay: false });
  await kbL("B4: chuỗi đứt vì ôn dở thì không nói 'Em nghỉ'", "doBuoi", { soThay: false });
  await kbL("A1: đổi lớp → Tiến độ có mục 'Bộ của lớp cũ' cho từ còn đang ôn, ô 'từ đang học' đếm chúng, từ đã cho nghỉ không hiện", "lopCu", { soThay: false });
  await kbL("A2: ôn xong trên điện thoại, quay lại tab máy tính sau hơn 5 phút → Trang chủ vẽ lại; dưới 5 phút thì không tải lại", "haiMayNghi", { soThay: false });
  check("VÒNG 2b L B1: ngày vào lớp — kéo nhầm sang lớp khác rồi kéo về trong ngày thì KHÔNG xoá nợ cũ; giờ kho UTC đổi ra ngày Việt Nam", () => {
    const f = (em, ls) => S.win.ngayVaoLop(em, ls), em = { id: "e", class_id: "A", created_at: "2026-09-01T18:00:00Z" };
    const h = (o, n, t) => ({ student_id: "e", old_class_id: o, new_class_id: n, changed_at: t });
    const ra = [f(em, []), f(em, [h("A", "B", "2026-12-01T03:00:00Z"), h("B", "A", "2026-12-01T03:01:00Z")]),
      f(em, [h("A", "B", "2026-10-01T03:00:00Z"), h("B", "A", "2026-12-01T03:01:00Z")]), f({ id: "e", class_id: "A" }, [])].join();
    return ra === "2026-09-02,2026-09-02,2026-12-01," ? true : ra;
  });
  // Trang thầy: bộ giao lớp 8A1 đã quá hạn 5 ngày. s1 ở lớp từ lâu (nợ thật), s2 vào lớp hôm qua, s3 có hạn riêng.
  const canhHanL = () => {
    DB.vocab_set_assignments.length = 0; DB.srs_states.length = 0; DB.student_class_history.length = 0;
    DB.students.find(s => s.id === "s1").created_at = iso(-90); DB.students.find(s => s.id === "s2").created_at = iso(-1);
    DB.students.push({ id: "s3", display_name: "Em Ốm", username: "om03", class_id: "c1", is_active: true, sort_order: 2, created_at: iso(-90) });
    DB.vocab_set_assignments.push({ id: "aL", set_id: "set1", class_id: "c1", student_id: null, deadline: ds(-5), deadline_done: false },
      { id: "aR", set_id: "set1", class_id: null, student_id: "s3", deadline: ds(5), deadline_done: false });
  };
  await check("VÒNG 2b L B1+B5: chuông + Việc cần làm chỉ gọi tên em nợ THẬT; ô 'từ trễ chưa mở' cùng luật", () => voiKhoK2(async () => {
    canhHanL(); k2("bustQueryCache()"); await k2("loadNotifications()");
    const no = k2(`JSON.stringify(_notisAll.filter(n => n.bo?.asgId === "aL").map(n => n.bo.debtors.map(d => d.s.id)))`);
    const chu = k2(`(_notis.find(x => x.key === "dl|aL") || {}).html || ""`), tre = k2("_ac.tuTreChuaMo"), tu = DB.vocab_words.filter(w => w.set_id === "set1").length;
    return no === '[["s1"]]' && /1 em chưa học hết/.test(chu) && !/Ngọc|Ốm/.test(chu) && tre === tu ? true : `Việc cần làm: ${no} · chuông: ${chu.replace(/\s+/g, " ")} · ${tre}/${tu} từ`;
  }));
  await check("VÒNG 2b L B5: hạn riêng thầy đã đánh dấu xong thì hạn của lớp không quay lại đòi em", () => voiKhoK2(async () => {
    canhHanL(); DB.vocab_set_assignments[1].deadline_done = true; k2("bustQueryCache()"); await k2("loadNotifications()");
    const no = k2(`JSON.stringify(_notisAll.filter(n => n.bo?.kind === "deadline").map(n => n.bo.debtors.map(d => d.s.id)))`);
    const em = (await k2(`_layBoThay({ id: "s3", class_id: "c1" })`)).find(b => b.id === "set1");
    return no === '[["s1"]]' && em._deadline === null ? true : no + " · trang em: hạn " + em._deadline;
  }));
  await check("VÒNG 2b L B1+B5: cả lớp không em nào bị tính hạn đó → không nói 'mọi em đã học xong' (chưa ai học)", () => voiKhoK2(async () => {
    canhHanL(); DB.students.find(s => s.id === "s1").created_at = iso(-1); k2("bustQueryCache()"); await k2("loadNotifications()");
    const chu = [k2(`(_notis.find(x => x.key === "dlok|aL") || {}).html || "không có mục"`), k2(`acSetRow(_notisAll.find(n => n.bo?.asgId === "aL"), 0)`)].map(x => x.replace(/<[^>]+>/g, "").replace(/\s+/g, " "));
    return chu.every(x => /không còn tính cho em nào/.test(x) && !/học xong|học hết/.test(x)) ? true : chu.join(" · ");
  }));
  await check("VÒNG 2b L B1+B5: 'Đánh dấu đã xong' chỉ đưa từ vào lịch của em nợ thật, không ép em mới vào lớp / em có hạn riêng", () => voiKhoK2(async () => {
    canhHanL(); await k2(`acDeadlineDone("aL")`);
    const em = [...new Set(DB.srs_states.map(s => s.student_id))].join();
    return em === "s1" && DB.vocab_set_assignments[0].deadline_done ? true : "ép từ cho: " + em;
  }));
  // ---- T4 (A13, 23/12/2026): kho thiếu hàm GHI thì dừng và nói tên file, không ghi kiểu cũ ----
  await check("A13 T4: kho cũ (thiếu hàm ghi) — em thấy tên file để báo thầy/cô, thầy thấy tên file phải chạy, kho không bị ghi dở", async () => {
    const cu = RPC_BAT, loi = [], dem = () => [DB.question_attempts, DB.srs_states, DB.study_sessions, DB.word_senses].map(x => x.length).join();
    // từ có thật trong kho: khối R1 ở trên bọc sb.rpc báo khoá ngoại cho từ lạ
    popCauTN(); S.win.eval(`curSession.question_order.forEach(c => { c.word_id = "w1"; c.question_id = null; })`);
    const truoc = dem();
    RPC_BAT = false;
    try {
      await S.win.eval("answer(curSession.question_order[0], 0)");
      const chu = S.win.document.getElementById("answer-zone").textContent;
      if (!/báo thầy\/cô/.test(chu) || !chu.includes("V15-MIGRATION-PHIEN-HOC-CHINH-XAC.sql")) loi.push("em trả lời: " + chu.replace(/\s+/g, " ").slice(0, 160));
      const mo = await S.win.eval(`layHoacTaoPhien({ student: "s1", kind: "exercise" }).then(() => "mở được", e => loiDeHieu(e))`);
      if (!mo.includes("V16-MIGRATION-TOAN-VEN-PHIEN-VA-NOI-DUNG.sql")) loi.push("mở bài: " + mo);
      const luu = await A.win.eval(`luuTuNguyenKhoi("w4", "attack", null, [{ id: "d4", pos: "noun", def: "x", ex: "", syn: "" }], {}).then(() => "lưu được", e => e.message)`);
      if (!luu.includes("V17-MIGRATION-HOAN-TAT-BAC-5-VA-LUU-NGUYEN-KHOI.sql") || !/thư mục sql/.test(luu)) loi.push("thầy sửa từ: " + luu);
      if (dem() !== truoc) loi.push("kho bị ghi dở: " + truoc + " → " + dem());
    } finally { RPC_BAT = cu; S.win.eval(`switchView("home")`); }
    return loi.length ? loi.join(" · ") : true;
  });
  // ---- NDT E (người dùng thử 24/12/2026): nói việc cần làm để có chuỗi, đúng mốc của ngày đó ----
  check("NDT B5: thiếu từ cho chuỗi → 'Học thêm N từ mới…' đúng mốc 15 (ngày 2–7) / 20 (từ ngày 8), ngày 1 và khi đủ từ thì không nhắc", () => {
    const f = (thu, tu) => S.win.eval(`loiGiuChuoi({ soTuDangHoc: ${tu}, od2: [], od1: [], today: [] }, {}, false, [], 0, addDaysStr(${1 - thu}))`);
    const cau = (n, moc) => `Học thêm ${n} từ mới cho đủ ${moc} từ — từ đó, ngày nào ôn xong là được cộng chuỗi.`, loi = [];
    for (const [thu, tu, thieu] of [[1, 0, 0], [2, 4, 11], [7, 14, 1], [7, 15, 0], [8, 15, 5], [8, 4, 16], [30, 19, 1], [30, 20, 0]]) {
      const ra = f(thu, tu);
      if (thieu ? ra !== cau(thieu, tu + thieu) : /Học thêm/.test(ra)) loi.push(`ngày ${thu}, ${tu} từ: "${ra}"`);
    }
    return loi.length ? loi.join(" · ") : true;
  });
  // ============================================================
  // NGƯỜI DÙNG THỬ 24/12 — trang thầy (docs/superpowers/plans/2026-12-24-sua-theo-nguoi-dung-thu.md, session T)
  // ============================================================
  await check("NDT B4: 'đã học hôm nay' một nghĩa — Tiến độ lớp, trang một em, Lớp & HS, Việc cần làm khớp Tổng quan; chưa đủ thì 'mới làm N câu hôm nay'", async () => {
    const W = K2.win, d = k2d, loi = [], homNay = ngayThu(Date.now());
    const moc = ["classes", "students", "question_attempts", "study_sessions", "srs_states"].map(t => [t, DB[t].length]);
    // [mã, số câu thật, số câu bỏ qua, dấu ngày, chữ phải thấy]
    const em = [["b4a", 4, 0, null, "mới làm 4 câu hôm nay"], ["b4b", 9, 0, null, "mới làm 9 câu hôm nay"], ["b4c", 10, 0, null, "đã học hôm nay"],
      ["b4d", 3, 0, "flow", "đã học hôm nay"], ["b4e", 3, 9, null, "mới làm 3 câu hôm nay"], ["b4f", 0, 5, null, "mới vào làm hôm nay"],
      ["b4g", 2, 0, "visit", "đã học hôm nay"], ["b4h", 2, 0, "visit", "mới làm 2 câu hôm nay"], ["b4k", 12, 0, null, "đã học hôm nay"]];
    const chu = o => (o?.textContent || "").replace(/\s+/g, " ").trim();
    const taiLai = async () => {
      W.eval("bustQueryCache(); pgStat = {}");
      await W.eval("loadOverview()"); await W.eval("loadNotifications()"); await W.eval("loadClasses()"); await W.eval("openClassProgress('cB4')");
    };
    try {
      DB.classes.push({ id: "cB4", name: "Lớp B4", sort_order: 97, level: null });
      em.forEach(([id, n, bo, dau]) => {
        DB.students.push({ id, display_name: "Em " + id, username: id, class_id: "cB4", is_active: id !== "b4k", sort_order: 97 });
        for (let k = 0; k < n + bo; k++) DB.question_attempts.push({ id: id + "q" + k, student_id: id, session_id: "x", word_id: "w1", question_id: null,
          exercise_kind: "meaning_mc", result: k < n ? "correct" : "skipped", is_first_of_day: k === 0, answered_at: iso(0) });
        if (dau) DB.study_sessions.push({ id: id + "s", student_id: id, kind: dau, set_id: null, mode: null, round_no: 1, status: "completed",
          session_date: homNay, question_order: [], current_index: 0, state: {} });
        // một từ quá hạn 4 ngày → em có dòng ở Việc cần làm; b4g đủ 20 từ đang học (ngày rảnh mới tính), b4h thì không
        for (let k = 0; k < (id === "b4g" ? 22 : 1); k++) DB.srs_states.push({ id: id + "r" + k, student_id: id, word_id: "w1", stage: 2, correct_days: 1, lapses: 0,
          is_retired: false, self_retired: false, auto_qua_han: !k, next_review_date: ds(k ? 5 : -4), last_result_date: homNay });
      });
      await taiLai();
      const T = W.eval("ovCache.lop.find(c => c.id === 'cB4')");
      if (T.hoc !== 3 || T.si !== 8) loi.push(`Tổng quan: ${T.hoc}/${T.si} (đúng 3/8, em khoá không đếm)`);
      const noi = {
        "Tiến độ lớp": id => chu([...d.querySelectorAll("#pgc-students .stu-row")].find(b => b.getAttribute("onclick").includes(`'${id}'`))?.querySelector(".stu-last")),
        "Lớp & HS": id => chu(d.querySelector(`#cls-cards [data-stu="${id}"]`)),
        "Việc cần làm": id => id === "b4k" ? null : W.eval(`(x => x ? acStudentRow(x) : "")(_ac.students.find(x => x.s.id === "${id}"))`)
      };
      for (const [id, , , , dung] of em) {
        for (const [ten, doc] of Object.entries(noi)) { const t = doc(id); if (t !== null && !t.includes(dung)) loi.push(`${ten} ${id}: "${t.slice(0, 90)}" thiếu "${dung}"`); }
        await W.eval(`openStudentProgress('${id}')`);
        const o = [...d.querySelectorAll("#dt-tiles .tile")].find(x => /Lần làm bài gần nhất/.test(x.textContent));
        if (!chu(o).includes(dung)) loi.push(`trang một em ${id}: "${chu(o)}" thiếu "${dung}"`);
      }
      await W.eval("moDsHocSinh('chua-hoc-hom-nay')");
      const nhom = chu(d.getElementById("panel-than")).split("Mới làm vài câu")[1] || "";
      if (!/Em b4a[^›]*mới làm 4 câu hôm nay/.test(nhom)) loi.push("ô Tổng quan bấm ra: " + nhom.slice(0, 120));
      W.eval("dongPanel()");
      // hôm sau: không còn "hôm nay" ở đâu
      DB.question_attempts.slice(moc[2][1]).forEach(a => { a.answered_at = iso(-1); });
      DB.study_sessions.slice(moc[3][1]).forEach(s => { s.session_date = ngayThu(Date.now() - 864e5); });
      await taiLai();
      if (W.eval("ovCache.lop.find(c => c.id === 'cB4').hoc") !== 0) loi.push("hôm sau Tổng quan vẫn đếm");
      for (const id of ["b4a", "b4c"]) {
        if (!noi["Việc cần làm"](id).includes("lần cuối 1 ngày trước")) loi.push("hôm sau, Việc cần làm: " + noi["Việc cần làm"](id).slice(0, 120));
        if (/hôm nay/.test(noi["Tiến độ lớp"](id))) loi.push("hôm sau, Tiến độ lớp: " + noi["Tiến độ lớp"](id));
      }
    } finally {
      moc.forEach(([t, n]) => { DB[t].length = n; });
      W.eval("bustQueryCache(); pgStat = {}");
    }
    return loi.length ? loi.join(" · ") : true;
  });
  const chuNDT = o => (o?.textContent || "").replace(/\s+/g, " ").trim();
  // Bộ thử của T2: 3 từ — "adaptx" đủ nghĩa + câu; "depletex", "arx" chưa có nghĩa, chưa có câu. du = true: cả ba đều đủ.
  const boNDT = (du, congKhai = false) => {
    DB.vocab_sets.push({ id: "setN", title: "Bộ NDT", group_id: "g1", is_published: congKhai, sort_order: 97, description: "" });
    ["adaptx", "depletex", "arx"].forEach((term, i) => {
      DB.vocab_words.push({ id: "nw" + i, term, phonetic: null, set_id: "setN", created_at: iso(-3) });
      if (i && !du) return;
      DB.word_senses.push({ id: "nd" + i, word_id: "nw" + i, part_of_speech: "noun", definition: "nghĩa " + i, example_sentence: "", sort_order: 0 });
      DB.questions.push({ id: "nq" + i, word_id: "nw" + i, sense_id: "nd" + i, is_active: true, type: "cloze", content: { sentence: `Câu **${term}**.` } });
    });
    k2("bustQueryCache()");
  };
  const giaoCua = () => DB.vocab_set_assignments.filter(a => a.set_id === "setN");
  await check("NDT B6: mỗi dòng bộ có nút 'Giao' cạnh nút •••, bấm là mở hộp Giao nhanh đúng bộ", () => voiKhoK2(async () => {
    boNDT(true); await k2("loadSets()");
    const dong = [...k2d.querySelectorAll("#sets-groups [data-set]")], thieu = dong.filter(d => ![...d.querySelectorAll("button")].some(b => chuNDT(b) === "Giao"));
    if (!dong.length || thieu.length) return `${thieu.length}/${dong.length} dòng bộ thiếu nút Giao`;
    const nut = [...k2d.querySelectorAll('[data-set="setN"] button')].find(b => chuNDT(b) === "Giao");
    if (!nut.nextElementSibling?.classList.contains("nut-menu")) return "nút Giao không nằm cạnh nút •••";
    if (!nut.classList.contains("btn-sm") || !nut.classList.contains("btn-ghost")) return "sai kiểu nút: " + nut.className;
    nut.click(); await wait(20);
    return /Giao nhanh: Bộ NDT/.test(k2d.getElementById("modal-root")?.textContent || k2d.body.textContent) ? true : "bấm không mở hộp Giao nhanh của bộ";
  }));
  await check("NDT B7: một dòng 'Ai thấy: … · Đã giao: …' ở hộp Giao nhanh và chi tiết bộ, hết nhãn 'Công khai toàn trường' / 'Giới hạn' đứng riêng", () => voiKhoK2(async () => {
    const loi = [];
    const doc = async () => {
      await k2("loadSets()"); await k2("quickAssign('setN')"); const a = chuNDT(k2d.querySelector("#qa-ai-thay")); k2("closeModal()");
      await k2("openSetDetail('setN')"); await wait(60); return [a, chuNDT(k2d.querySelector("#sd-publish"))];
    };
    const canh = async (ten, dung) => { for (const t of await doc()) if (!t.includes(dung)) loi.push(`${ten}: "${t}" thiếu "${dung}"`); };
    boNDT(true, true);
    await canh("công khai, chưa giao", "Ai thấy: cả trường · chưa giao ai");
    DB.classes.push({ id: "cN", name: "9B", sort_order: 96, level: null });
    ["c1", "cN"].forEach(c => DB.vocab_set_assignments.push({ id: "an" + c, set_id: "setN", class_id: c, student_id: null, deadline: null, deadline_done: false }));
    DB.vocab_set_assignments.push({ id: "anE", set_id: "setN", class_id: null, student_id: "s2", deadline: null, deadline_done: false });
    const lop = DB.classes.find(c => c.id === "c1").name, ten = `${/^lớp /i.test(lop) ? lop : "Lớp " + lop}, Lớp 9B, ${DB.students.find(s => s.id === "s2").display_name}`;
    await canh("công khai, giao 2 lớp + 1 em", "Ai thấy: cả trường · Đã giao: " + ten);
    DB.vocab_sets.find(s => s.id === "setN").is_published = false;
    await canh("giới hạn, giao 2 lớp + 1 em", "Ai thấy: chỉ lớp / em được giao · Đã giao: " + ten);
    // thôi giao ở chi tiết bộ: dòng đổi theo ngay, nút đổi chế độ và "× thôi giao" vẫn còn
    if (!/Công khai toàn trường/.test(chuNDT(k2d.querySelector("#sd-publish button")))) loi.push("mất nút đổi sang công khai");
    if (k2d.querySelectorAll("#sd-asg-list [onclick^=delAssignment]").length !== 3) loi.push("mất nút thôi giao");
    DB.vocab_set_assignments.splice(0, DB.vocab_set_assignments.length, ...DB.vocab_set_assignments.filter(a => a.set_id !== "setN"));
    await k2("renderAssignments()");
    if (!/Ai thấy: chỉ lớp \/ em được giao · chưa giao ai/.test(chuNDT(k2d.querySelector("#sd-publish")))) loi.push("thôi giao hết mà dòng không đổi: " + chuNDT(k2d.querySelector("#sd-publish")));
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("NDT B8: giao bộ thiếu nghĩa / thiếu câu → hỏi 'Giao bộ này?'; 'Để sau' không ghi gì; 'Vẫn giao' thì ghi; bộ đủ không hỏi", () => voiKhoK2(async () => {
    const loi = [];
    boNDT(false); await k2("loadSets()");
    const mo = { "Giao nhanh": ["quickAssign('setN')", "qa", "qaAdd('setN')"], "chi tiết bộ": ["openSetDetail('setN')", "sd-asg", "addAssignment()"] };
    for (const [ten, [moRa, o, giao]] of Object.entries(mo)) for (const em of ["", "s2"]) {
      await k2(moRa); await wait(60);
      const chon = () => { datK2(o + "-class", "c1"); if (em) datK2(o + "-student", em); };
      chon(); let p = k2(giao); const h = await bamHopK2("[data-no]"); await p; const nhan = `${ten}, ${em || "cả lớp"}`;
      if (!h) { loi.push(nhan + ": không hỏi"); giaoCua().forEach(a => DB.vocab_set_assignments.splice(DB.vocab_set_assignments.indexOf(a), 1)); continue; }
      for (const c of ["Giao bộ này?", "Bộ còn 2 từ chưa có nghĩa: depletex, arx.", "Bộ còn 2 từ chưa có câu hỏi: depletex, arx.", "Vẫn giao?", "Để sau"]) if (!h.includes(c)) loi.push(`${nhan}: hộp thiếu "${c}": ${h.slice(0, 200)}`);
      if (giaoCua().length) loi.push(nhan + ": 'Để sau' mà vẫn ghi");
      chon(); p = k2(giao); await bamHopK2("[data-yes]"); await p;
      if (giaoCua().length !== 1 || giaoCua()[0].student_id !== (em || null)) loi.push(nhan + ": 'Vẫn giao' ghi " + JSON.stringify(giaoCua()));
      giaoCua().forEach(a => DB.vocab_set_assignments.splice(DB.vocab_set_assignments.indexOf(a), 1)); k2("bustQueryCache()");
      await k2("loadSets()");
    }
    // bộ đủ nghĩa + đủ câu: giao thẳng
    ["nw1", "nw2"].forEach((w, i) => { DB.word_senses.push({ id: "ne" + i, word_id: w, part_of_speech: "noun", definition: "x", example_sentence: "", sort_order: 0 });
      DB.questions.push({ id: "nr" + i, word_id: w, sense_id: "ne" + i, is_active: true, type: "cloze", content: { sentence: "x" } }); });
    k2("bustQueryCache()"); await k2("quickAssign('setN')"); datK2("qa-class", "c1"); await k2("qaAdd('setN')");
    if (k2d.querySelector("[data-dlg]")) loi.push("bộ đủ mà vẫn hỏi");
    if (giaoCua().length !== 1) loi.push("bộ đủ: chưa ghi dòng giao");
    // bộ không có câu nào: nói gọn một câu
    DB.questions.forEach(q => { if (/^nw/.test(q.word_id)) q.is_active = false; }); k2("bustQueryCache()");
    const vd = await k2("vanDeKhiGiao('setN')");
    if (vd.length !== 1 || vd[0] !== "Bộ chưa có câu hỏi nào.") loi.push("bộ không câu: " + JSON.stringify(vd));
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("NDT B8: không đọc được từ của bộ → báo lỗi, chưa giao gì", () => voiKhoK2(async () => {
    boNDT(true); await k2("loadSets()"); await k2("quickAssign('setN')"); datK2("qa-class", "c1");
    k2("window._ndtCu = docNoiDungTu; docNoiDungTu = async () => { throw new Error('mất mạng'); }");
    try { await k2("qaAdd('setN')"); } finally { k2("docNoiDungTu = window._ndtCu"); }
    return !giaoCua().length && /chưa giao gì/i.test(toastK2()) ? true : `ghi ${giaoCua().length} dòng · báo: ${toastK2()}`;
  }));
  await check("NDT A10: trang thầy hết 🏫 🌐 🔒; ô chọn lớp ghi 'Lớp …' không lặp chữ Lớp; hộp công khai / giới hạn dùng icon vẽ", () => voiKhoK2(async () => {
    const loi = ["🏫", "🌐", "🔒"].filter(e => A.src.replace(/^\s*(\/\/|\*|<!--).*$/gm, "").includes(e)).map(e => "còn " + e);
    DB.classes.push({ id: "cN", name: "9B", sort_order: 96, level: null }); boNDT(true);
    await k2("loadSets()"); k2("toggleSetSel('setN', true)"); k2("bulkAssignSets()");
    const o = [...k2d.querySelectorAll("#ba-targets input[value^='c:']")].map(x => x.nextElementSibling.querySelector("b").textContent);   // tên lớp ở đầu nhóm (D2 U9)
    if (!o.includes("Lớp 9B") || o.some(x => !/^Lớp /i.test(x) || /lớp lớp/i.test(x))) loi.push("ô chọn lớp: " + o.join(" | "));
    k2("closeModal()");
    for (const v of [true, false]) { const p = k2(`bulkPublish(${v})`); await wait(20); if (!k2d.querySelector("[data-dlg] h3 svg")) loi.push(`hộp bulkPublish(${v}) thiếu icon`); await bamHopK2("[data-no]"); await p; }
    k2("selectedSets.clear()");
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("NDT A8: danh sách học sinh (Tiến độ lớp) — dấu ✓ có chữ nói nghĩa ngay trên nhãn, không chỉ trong chú thích rê chuột", () => voiKhoK2(async () => {
    DB.srs_states.forEach(r => Object.assign(r, { stage: 2, is_retired: false, self_retired: false, auto_qua_han: false, next_review_date: ds(5) }));   // có từ đang học, không từ nào tới hạn
    k2("bustQueryCache(); pgStat = {}");
    await k2("openClassProgress('c1')");
    const o = [...k2d.querySelectorAll("#pgc-students .stu-han")].map(chuNDT);
    return o.length && o.every(t => /không tồn bài/.test(t)) ? true : "nhãn: " + o.join(" | ");
  }));
  // ============================================================
  // RÀ SOÁT 25/12 — click-path trang thầy, mục 1–4 (docs/ra-soat/2026-12-25-click-path-thay.md)
  // ============================================================
  // Mạng chậm về KHÔNG theo thứ tự: lượt đọc `bang` nào thoả khop(cột, các .eq) thì trả chậm `ms`, nội dung là lúc GỬI.
  const mangLech = async (bang, khop, ms, fn) => {
    const goc = sbMock.from;
    sbMock.from = t => {
      const q = goc.call(sbMock, t); if (t !== bang) return q;
      const loc = [], eq = q.eq, th = q.then;
      q.eq = function (c, v) { loc.push(c + "=" + v); return eq.call(this, c, v); };
      q.then = function (r, e) { const p = th.call(this, v => v); return (khop(this._cols, loc) ? wait(ms).then(() => p) : p).then(r, e); };
      return q;
    };
    try { return await fn(); } finally { sbMock.from = goc; }
  };
  await check("RS-T1: tab Bộ từ / chi tiết bộ tải xong SAU Lớp & HS — Sửa thông tin rồi Lưu không khoá em, không xoá level; Sắp xếp lớp giữ thứ tự", () => voiKhoK2(async () => {
    const loi = [];
    for (const [ten, mo] of [["tab Bộ từ", "loadSets()"], ["chi tiết bộ", "openSetDetail('set1')"]]) {
      DB.classes.splice(0, DB.classes.length, { id: "c1", name: "Lớp 8A1", sort_order: 1, level: "5.5" }, { id: "cT", name: "Lớp 9Z", sort_order: 0, level: null });
      Object.assign(DB.students.find(s => s.id === "s1"), { is_active: true, level: "6.5", sort_order: 7 });
      k2("bustQueryCache()");
      await mangLech("students", cot => cot !== "*", 60, async () => { const p = k2(mo); await k2("loadClasses()"); await p; });
      k2("editStudent('s1')");
      if (!k2d.getElementById("es-active").checked) loi.push(ten + ": ô 'đang hoạt động' bỏ tick");
      await k2("saveEditStudent('s1')");
      const s = DB.students.find(x => x.id === "s1");
      if (s.is_active !== true || s.level !== "6.5") loi.push(`${ten}: Lưu không sửa gì mà kho thành is_active ${s.is_active}, level ${s.level}`);
      await mangLech("students", cot => cot !== "*", 60, async () => { const p = k2(mo); await k2("loadClasses()"); await p; });
      if (k2("students.find(x => x.id === 's1').sort_order") !== 7) loi.push(ten + ": ▲▼ mất thứ tự em");
      k2("moSapXepLop()");
      const tt = [...k2d.querySelectorAll("#panel-than .sx-ten")].map(chuNDT).join(",");
      if (tt !== "Lớp 9Z,Lớp 8A1") loi.push(`${ten}: Sắp xếp lớp ra "${tt}"`);
      k2("dongPanel()");
    }
    // hộp Thêm học sinh mở từ Ctrl K khi đang ở tab Bộ từ, chưa mở Lớp & HS lần nào: vẫn chọn được lớp
    k2("classes = []; students = []"); await k2("loadSets()"); await k2("popThemHocSinh()");
    if (k2d.querySelectorAll("#st-class option").length !== 3) loi.push("Thêm học sinh từ tab Bộ từ: ô Lớp trống");
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("RS-T2: chuyển bộ nhanh, lượt cũ về sau — tiêu đề, danh sách từ, thêm từ, mô tả, công khai luôn cùng một bộ", () => voiKhoK2(async () => {
    const loi = [], doc = () => ({ ten: k2d.getElementById("sd-title").textContent, cur: k2("curSetId"), tu: k2("curWords").map(w => w.set_id), chu: k2d.getElementById("sd-words").textContent });
    boNDT(true); DB.vocab_sets.find(s => s.id === "set1").description = "mô tả bộ 1";
    await k2("openSetDetail('set1')"); await wait(30);
    await mangLech("vocab_sets", (c, loc) => loc.includes("id=setN"), 80, async () => {
      const cham = k2("openSetDetail('setN')"); await wait(20);
      // đang chờ bộ mới: màn còn là bộ cũ thì mọi nút phải ghi vào bộ cũ
      let r = doc();
      if (r.ten === "IELTS Environment" && r.cur !== "set1") loi.push("đang tải: tiêu đề bộ 1 mà nút ghi vào " + r.cur);
      const nhanh = k2("openSetDetail('set1')"); await nhanh; await cham; await wait(40);
      r = doc();
      if (r.ten !== "IELTS Environment" || r.cur !== "set1" || r.tu.some(x => x !== "set1")) loi.push(`sau cùng: tiêu đề "${r.ten}", nút ghi vào ${r.cur}, từ của ${[...new Set(r.tu)]}`);
      if (k2d.getElementById("sd-desc").value !== "mô tả bộ 1") loi.push("mô tả của bộ khác: " + k2d.getElementById("sd-desc").value);
    });
    // danh sách TỪ và danh sách GIAO của bộ cũ về sau cũng không được vẽ đè
    await mangLech("vocab_words", (c, loc) => loc.includes("set_id=set1"), 80, async () => {
      await k2("openSetDetail('set1')"); await k2("openSetDetail('setN')");
      if (!/Đang tải|adaptx/.test(k2d.getElementById("sd-words").textContent)) loi.push("vừa sang bộ mới mà còn bày từ của bộ cũ");
      await wait(130); const r = doc();
      if (r.ten !== "Bộ NDT" || r.tu.length !== 3 || r.tu.some(x => x !== "setN")) loi.push(`từ của bộ cũ về sau vẽ đè: "${r.ten}" có từ của ${[...new Set(r.tu)]}`);
    });
    DB.vocab_set_assignments.push({ id: "anT2", set_id: "setN", class_id: "c1", student_id: null, deadline: null, deadline_done: false });
    await mangLech("vocab_set_assignments", (c, loc) => loc.includes("set_id=setN"), 80, async () => {
      await k2("openSetDetail('setN')"); DB.vocab_sets.push({ id: "setO", title: "Bộ trống", group_id: "g1", is_published: false, sort_order: 98, description: "" });
      await k2("openSetDetail('setO')"); await wait(130);
      if (!/chưa giao ai/.test(chuNDT(k2d.getElementById("sd-publish")))) loi.push("dòng giao của bộ cũ vẽ đè: " + chuNDT(k2d.getElementById("sd-publish")));
    });
    // thêm từ: vào đúng bộ ở tiêu đề dù bộ khác tải xong trong lúc hộp hỏi còn mở
    await k2("openSetDetail('setN')"); await wait(30);
    k2d.getElementById("nw-term").value = "adaptx";
    k2("window._rs = readSenseRows; readSenseRows = () => [{ pos: 'noun', def: 'x', ex: '', syn: '' }]; window._ghiVao = null; window._iw = insertWordWithSenses; insertWordWithSenses = async s => { window._ghiVao = s; return { id: 'zz' }; }");
    const p = k2("addWord()"); await wait(20); await k2("openSetDetail('set1')"); await bamHopK2("[data-yes]"); await p;
    if (k2("window._ghiVao") !== "setN") loi.push("thêm từ vào " + k2("window._ghiVao"));
    k2("insertWordWithSenses = window._iw; readSenseRows = window._rs");
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("RS-T3: chuyển em nhanh, lượt cũ về sau — tên, bảng từ, thao tác hàng loạt, Giao thêm từ luôn cùng một em", () => voiKhoK2(async () => {
    const loi = [];
    DB.students.push({ id: "sT3", display_name: "Em T3", username: "t3", class_id: "c1", is_active: true, sort_order: 9 });
    await k2("openStudentProgress('s1')");
    await mangLech("srs_states", (c, loc) => loc.includes("student_id=sT3"), 80, async () => {
      const cham = k2("openStudentProgress('sT3')"); await wait(20);
      // đang tải em mới: tên đã đổi thì thao tác không được còn trỏ vào em cũ
      if (k2d.getElementById("dt-name").textContent === "Em T3" && k2("cur && cur.student.id") === "s1") loi.push("đang tải: tên Em T3 mà thao tác áp vào em cũ");
      await k2("moPanelGiaoTu()"); if (/Nguyễn Văn An/.test(k2d.querySelector(".panel-back")?.textContent || "")) loi.push("đang tải: Giao thêm từ mở cho em cũ");
      k2("dongPanel()");
      await k2("openStudentProgress('s1')"); await cham; await wait(20);
    });
    const ten = k2d.getElementById("dt-name").textContent, em = k2("cur && cur.student.display_name");
    if (ten !== em || em !== "Nguyễn Văn An") loi.push(`sau cùng: tên "${ten}", thao tác áp vào "${em}"`);
    // Giao thêm từ: đang mở cho An thì ghi cho An, dù em khác vừa tải xong ở nền
    await k2("moPanelGiaoTu()"); k2("cur = { student: { id: 'sT3' }, rows: [], sets: [] }; _giaoChon = new Set(['w4']); _giaoYeu = [];");
    const nT3 = DB.srs_states.filter(r => r.student_id === "sT3").length;
    await k2("luuGiaoTu()");
    if (DB.srs_states.filter(r => r.student_id === "sT3").length !== nT3) loi.push("Giao thêm từ mở cho An mà ghi vào Em T3");
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("RS-T4: bấm đúp nút Lưu — lớp, bộ, thư mục, câu hỏi, học sinh, bản sao, giao bộ chỉ ghi MỘT lần; xong rồi bấm lại vẫn chạy", () => voiKhoK2(async () => {
    const loi = [], dat = o => Object.entries(o).forEach(([id, v]) => { k2d.getElementById(id).value = v; });
    const dup = async (ten, mo, dien, ham, dem) => {
      await k2(mo); await wait(20); if (dien) dien(); const truoc = dem();
      const kq = await Promise.allSettled([k2(ham), k2(ham)]); await wait(20);
      if (dem() - truoc !== 1) loi.push(`${ten}: ghi ${dem() - truoc} lần`);
      const hong = kq.find(x => x.status === "rejected"); if (hong) loi.push(`${ten}: lỗi trang ${hong.reason?.message}`);
    };
    await k2("loadClasses()"); await k2("loadSets()");
    const lop = () => DB.classes.filter(c => /^Lớp 7/.test(c.name)).length;
    await dup("Thêm lớp", "popThemLop()", () => dat({ "cls-name": "Lớp 7A" }), "addClass()", lop);
    await dup("Thêm lớp lần sau", "popThemLop()", () => dat({ "cls-name": "Lớp 7B" }), "addClass()", lop);
    await dup("Tạo bộ", "popTaoBo()", () => dat({ "set-title": "IELTS Travel" }), "addSet()", () => DB.vocab_sets.filter(s => s.title === "IELTS Travel").length);
    await dup("Tạo thư mục", "popTaoNhom()", () => dat({ "grp-name": "Ôn thi HK2" }), "addGroup()", () => DB.vocab_set_groups.filter(s => s.name === "Ôn thi HK2").length);
    await dup("Thêm học sinh", "popThemHocSinh()", () => dat({ "st-username": "dup1", "st-name": "Em Đúp", "st-pass": "x" }), "addStudent()", () => DB.students.filter(s => s.username === "dup1").length);
    await dup("Nhân bản bộ", "cloneSet('set1')", null, "doCloneSet('set1')", () => DB.vocab_sets.filter(s => /bản sao/.test(s.title)).length);
    DB.vocab_set_assignments.length = 0; boNDT(true);
    await dup("Giao nhanh", "loadSets().then(() => quickAssign('setN'))", () => datK2("qa-class", "c1"), "qaAdd('setN')", () => giaoCua().length);
    DB.vocab_set_assignments.length = 0;
    await dup("Giao ở chi tiết bộ", "openSetDetail('setN')", () => datK2("sd-asg-class", "c1"), "addAssignment()", () => giaoCua().length);
    // kho câu hỏi
    await k2(`(async () => { const o = document.getElementById("bk-set"); o.add(new Option("Bộ NDT", "setN")); o.value = "setN"; await bankRender(); o.value = "setN";
      document.getElementById("bk-input").value = "Ta **adaptx** thôi."; bankPreview(); })()`);
    await dup("Kho câu hỏi", "0", null, "bankSave()", () => DB.questions.filter(q => q.content?.sentence?.includes("thôi")).length);
    // lần lưu HỎNG cũng phải mở khoá
    await k2("popThemLop()"); dat({ "cls-name": "Lớp 7C" }); LOI_GHI.classes = { message: "mất mạng" }; await k2("addClass()"); delete LOI_GHI.classes; const n = lop(); await k2("addClass()");
    if (lop() - n !== 1) loi.push("lưu hỏng rồi bấm lại không chạy");
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("CR: Thêm học sinh / Thêm lớp mở từ Ctrl K khi chưa vào Lớp & HS — chọn được lớp, em mới đứng CUỐI lớp, lớp mới đứng cuối; đọc hụt thì báo, không mở hộp", () => voiKhoK2(async () => {
    const loi = [], dat = o => Object.entries(o).forEach(([id, v]) => { k2d.getElementById(id).value = v; });
    DB.students.forEach((s, i) => { s.sort_order = 4 + i; }); DB.classes.forEach((c, i) => { c.sort_order = 3 + i; });
    const cuoiEm = Math.max(...DB.students.filter(s => s.class_id === "c1").map(s => s.sort_order)), cuoiLop = Math.max(...DB.classes.map(c => c.sort_order));
    // hai lối: từ Tổng quan (chưa nạp gì) và từ tab Bộ từ (chỉ có bản ít cột)
    for (const [i, ten, truoc] of [[1, "từ Tổng quan", "lopBo = []; emBo = [];"], [2, "từ Bộ từ", "loadSets()"]]) {
      k2("closeModal(); bustQueryCache(); classes = []; students = []"); await k2(truoc);
      await k2("popThemHocSinh()");
      if (![...k2d.querySelectorAll("#st-class option")].some(o => o.value === "c1")) { loi.push(ten + ": ô Lớp trống"); continue; }
      dat({ "st-username": "cr" + i, "st-name": "Em CR", "st-pass": "x", "st-class": "c1" }); await k2("addStudent()"); await wait(20);
      const em = DB.students.find(s => s.username === "cr" + i);
      if (em?.sort_order !== cuoiEm + i) loi.push(`${ten}: em mới thứ ${em?.sort_order}, đúng là ${cuoiEm + i}`);
      k2("bustQueryCache(); classes = []; students = []");
      await k2("popThemLop()"); dat({ "cls-name": "Lớp CR" + i }); await k2("addClass()"); await wait(20);
      const lop = DB.classes.find(c => c.name === "Lớp CR" + i);
      if (lop?.sort_order !== cuoiLop + i) loi.push(`${ten}: lớp mới thứ ${lop?.sort_order}, đúng là ${cuoiLop + i}`);
    }
    k2("closeModal(); bustQueryCache(); classes = []; students = []"); LOI_DOC.students = { message: "mất mạng" };
    try { await k2("popThemHocSinh()"); } finally { delete LOI_DOC.students; }
    if (k2d.getElementById("st-username")) loi.push("đọc hụt mà vẫn mở hộp");
    if (!/Chưa tải được danh sách lớp/.test(toastK2())) loi.push("đọc hụt không báo: " + toastK2());
    return loi.length ? loi.join(" · ") : true;
  }));
  await check("CR: Tạo bộ / Tạo thư mục mở từ Ctrl K khi chưa mở tab Bộ từ — chọn được thư mục, bộ mới đứng CUỐI thư mục, thư mục mới đứng cuối; đọc hụt thì báo, không mở hộp", () => voiKhoK2(async () => {
    const loi = [], dat = o => Object.entries(o).forEach(([id, v]) => { k2d.getElementById(id).value = v; });
    const quen = () => k2("closeModal(); bustQueryCache(); sets = []; groups = []");
    DB.vocab_sets.forEach((s, i) => { s.sort_order = 4 + i; }); DB.vocab_set_groups.forEach((g, i) => { g.sort_order = i; });
    const cuoiBo = Math.max(...DB.vocab_sets.filter(s => s.group_id === "g1").map(s => s.sort_order)), soNhom = DB.vocab_set_groups.length;
    quen(); await k2("popTaoBo()");
    if (![...k2d.querySelectorAll("#set-group option")].some(o => o.value === "g1")) loi.push("ô thư mục trống");
    else {
      dat({ "set-title": "Bộ CR", "set-group": "g1" }); await k2("addSet()"); await wait(20);
      const bo = DB.vocab_sets.find(s => s.title === "Bộ CR");
      if (bo?.sort_order !== cuoiBo + 1) loi.push(`bộ mới thứ ${bo?.sort_order}, đúng là ${cuoiBo + 1}`);
    }
    quen(); await k2("popTaoNhom()"); dat({ "grp-name": "Thư mục CR" }); await k2("addGroup()"); await wait(20);
    const nhom = DB.vocab_set_groups.find(g => g.name === "Thư mục CR");
    if (nhom?.sort_order !== soNhom) loi.push(`thư mục mới thứ ${nhom?.sort_order}, đúng là ${soNhom}`);
    for (const [ham, o] of [["popTaoBo()", "set-title"], ["popTaoNhom()", "grp-name"]]) {
      quen(); LOI_DOC.vocab_set_groups = { message: "mất mạng" };
      try { await k2(ham); } finally { delete LOI_DOC.vocab_set_groups; }
      if (k2d.getElementById(o)) loi.push(ham + ": đọc hụt mà vẫn mở hộp");
      if (!/Chưa tải được danh sách bộ/.test(toastK2())) loi.push(ham + ": đọc hụt không báo: " + toastK2());
    }
    await k2("loadSets()");
    return loi.length ? loi.join(" · ") : true;
  }));
  // Lượt treo bị cắt sau 8 giây rồi gửi lại, lượt đầu vừa kịp vào kho → kho trả 23505 cho lượt gửi lại (kiem-thu-sql.js dựng cảnh thật).
  await check("CR: gửi lại đụng đúng biên nhận đã vào kho (23505) → coi là đã lưu, sang câu sau, kho một dòng; trùng khoá khác vẫn báo lỗi", async () => {
    const loi = [], goc = S.win.eval("sb.rpc"), w = S.win, chos = w.eval("_choGuiLai");
    const thu = async luuTruoc => {
      popCauTN(); w.eval(`curSession.question_order.forEach(c => { c.word_id = "w1"; c.question_id = null; })`);
      const truoc = DB.question_attempts.length; let lan = 0;
      w._crRpc = async (ten, a) => {
        if (ten !== "ghi_luot_tra_loi_v15") return goc.call(w.eval("sb"), ten, a);
        if (++lan === 1 || !luuTruoc) { if (luuTruoc) await goc.call(w.eval("sb"), ten, a);
          return { data: null, error: { code: "23505", message: 'duplicate key value violates unique constraint "uq_attempt_idem"' } }; }
        return goc.call(w.eval("sb"), ten, a);
      };
      w.eval("sb.rpc = window._crRpc");
      try { await w.eval("answer(curSession.question_order[0], 0)");
        return { lan, the: !!w.document.getElementById("btn-luu-lai"), dung: !!w.document.querySelector(".phan-hoi.dung"), dong: DB.question_attempts.length - truoc, vt: w.eval("curSession.current_index") };
      } finally { w._crGoc = goc; w.eval("sb.rpc = window._crGoc"); DB.question_attempts.splice(truoc); await new Promise(r => setTimeout(r, 450)); }
    };
    try {
      const a = await thu(true); if (a.the || !a.dung || a.dong !== 1 || a.vt !== 1) loi.push("đã vào kho: " + JSON.stringify(a));
      const b = await thu(false); if (!b.the || b.dong !== 0 || b.lan !== 2) loi.push("trùng mãi: " + JSON.stringify(b));
    } finally { w.eval(`answering = false; switchView("home")`); }
    return loi.length ? loi.join(" · ") : true;
  });
  // ---- D1-T: ĐỢT 1 SAU RÀ SOÁT 25/12 — trang thầy (docs/superpowers/plans/2026-12-25-dot-1-sua-loi.md) ----
  const datO = o => Object.entries(o).forEach(([id, v]) => { k2d.getElementById(id).value = v; });
  const xoaToast = () => { const t = k2d.getElementById("toast"); if (t) t.textContent = ""; };
  // Chạy fn khi kho chối lệnh ghi (LOI_GHI) hoặc lượt đọc (LOI_DOC) của các bảng kể tên.
  const khiHong = async (kho, bangs, fn, them = {}) => {
    bangs.forEach(b => { kho[b] = { message: "TypeError: Failed to fetch", ...them }; });
    try { return await fn(); } finally { bangs.forEach(b => { delete kho[b]; }); }
  };
  const xetLoi = loi => loi.length ? loi.join(" · ") : true;

  // T1 · ghi không mất, không trùng, không nhận số sai
  await check("D1 A54: Kho câu hỏi › Lưu các câu hợp lệ — câu lỗi ở lại ô để sửa; sửa trong ô rồi Lưu thì vào kho", () => voiKhoK2(async () => {
    const loi = []; boNDT(true);
    const cau = () => DB.questions.filter(q => /^nw/.test(q.word_id)).map(q => q.content.sentence);
    await k2(`(async () => { showTab("bank", { noLoad: true }); await loadBank(); const o = document.getElementById("bk-set"); o.value = "setN"; await bankRender();
      document.getElementById("bk-input").value = "Ta **adaptx** nhanh.\\nNúi **volcano** phun.\\nCâu quên đánh dấu.\\nCâu **adaptx**."; bankPreview(); await bankSave(); })()`);
    if (!cau().includes("Ta adaptx nhanh.")) loi.push("câu đúng không vào kho");
    const o = k2d.getElementById("bk-input").value.split("\n").filter(Boolean).sort().join("|");
    if (o !== ["Câu quên đánh dấu.", "Núi **volcano** phun."].sort().join("|")) loi.push(`ô còn "${o}"`);
    if (!/2 câu/.test(toastK2())) loi.push("không nói còn câu chưa lưu: " + toastK2());
    k2d.getElementById("bk-input").value = "Núi **arx** phun.\nCâu quên đánh dấu.";
    await k2("bankSave()"); await k2("bankSave()");
    if (!cau().includes("Núi arx phun.")) loi.push("sửa trong ô rồi Lưu mà không vào kho: " + toastK2());
    k2(`document.getElementById("bk-input").value = ""; document.getElementById("bk-preview").innerHTML = ""`);
    return xetLoi(loi);
  }));
  await check("D1 A55: giao NHIỀU bộ, bấm đúp → mỗi bộ / lớp một dòng", () => voiKhoK2(async () => {
    DB.vocab_set_assignments.length = 0; boNDT(true); await k2("loadSets()");
    k2("selectedSets.clear(); ['setN','set1'].forEach(x => selectedSets.add(x)); bulkAssignSets()");
    [...k2d.querySelectorAll("#ba-targets input")].forEach(o => { o.checked = o.value === "c:c1"; });
    { const p = Promise.allSettled([k2("doBulkAssign()"), k2("doBulkAssign()")]); await bamHopK2("[data-yes]"); await p; } await wait(20);   // set1 thiếu câu → hỏi một lần (D2 Y1)
    k2("selectedSets.clear()");
    const n = DB.vocab_set_assignments.length; return n === 2 ? true : `kho có ${n} dòng, đúng là 2`;
  }));
  await check("D1 A42: Sửa thông tin có đổi lớp, bấm Lưu hai lần → lịch sử chuyển lớp MỘT dòng", () => voiKhoK2(async () => {
    DB.classes.push({ id: "cD", name: "Lớp D", sort_order: 95, level: null }); DB.student_class_history = DB.student_class_history || []; DB.student_class_history.length = 0;
    k2("bustQueryCache()"); await k2("loadClasses()"); k2("editStudent('s1')"); k2d.getElementById("es-class").value = "cD";
    await Promise.allSettled([k2("saveEditStudent('s1')"), k2("saveEditStudent('s1')")]); await wait(20);
    const n = DB.student_class_history.length; DB.student_class_history.length = 0;
    return n === 1 ? true : `lịch sử có ${n} dòng`;
  }));
  await check("D1 A43: thêm em trùng tên đăng nhập → không thêm, lời báo nói tên nào, em nào đang dùng; ô đã gõ còn nguyên", () => voiKhoK2(async () => {
    const em = DB.students.find(s => s.id === "s1"), truoc = DB.students.length;
    await k2("popThemHocSinh()"); datO({ "st-username": em.username.toUpperCase(), "st-name": "Em Trùng", "st-pass": "abc1" }); xoaToast(); await k2("addStudent()");
    if (DB.students.length !== truoc) return "kho có thêm em trùng tên đăng nhập";
    if (k2d.getElementById("st-name")?.value !== "Em Trùng") return "mất chữ đã gõ";
    return toastK2().includes(em.username) && toastK2().includes(em.display_name) ? true : "lời báo: " + toastK2();
  }));
  await check("D1 A44: level của lớp chỉ nhận 4.0–7.5; '5' / '5,5' hiểu là 5.0 / 5.5; để trống là xoá", () => voiKhoK2(async () => {
    const loi = [], lv = () => DB.classes.find(c => c.id === "c1").level;
    const go = async v => { k2(`document.getElementById("dlg-root") && (document.getElementById("dlg-root").innerHTML = "")`); xoaToast(); DB.classes.find(c => c.id === "c1").level = "6.0";
      k2("bustQueryCache()"); await k2("loadClasses()"); k2("setClassLevel('c1')"); await wait(50); k2d.getElementById("dlg-input").value = v; k2d.querySelector("[data-dlg] [data-yes]").click(); await wait(60); };
    for (const v of ["9", "abc", "3.5", "5.3"]) { await go(v);
      if (lv() !== "6.0") loi.push(`"${v}" được lưu thành ${lv()}`);
      if (!/4\.0.*7\.5/.test(toastK2())) loi.push(`"${v}": không báo (${toastK2()})`);
      if (k2d.getElementById("dlg-input")?.value !== v) loi.push(`"${v}": hộp đóng, thầy phải mở lại`); }
    for (const [v, dung] of [["5", "5.0"], ["5,5", "5.5"], ["7.5", "7.5"], ["", null]]) { await go(v); if (lv() !== dung) loi.push(`"${v}" thành ${lv()}`); }
    return xetLoi(loi);
  }));
  await check("D1 A56: 'Xếp vào thư mục' chưa chọn thư mục → không ghi gì, nhắc chọn; chọn 'Không thư mục' thì vẫn đưa ra được", () => voiKhoK2(async () => {
    boNDT(true); await k2("loadSets()"); k2("selectedSets.clear(); selectedSets.add('setN'); updateSetSelCount()"); xoaToast();
    const nhom = () => DB.vocab_sets.find(s => s.id === "setN").group_id, o = k2d.getElementById("set-bulk-group");
    o.selectedIndex = 0; await k2("bulkSetGroup()");
    if (nhom() !== "g1") return "bộ bị lôi ra khỏi thư mục";
    if (!/[Cc]họn thư mục/.test(toastK2())) return "không nhắc: " + toastK2();
    if (k2("selectedSets.size") !== 1) return "mất phần đang chọn";
    o.selectedIndex = [...o.options].findIndex(x => /Không thư mục/.test(x.textContent)); await k2("bulkSetGroup()"); await wait(30);
    k2("selectedSets.clear()");
    return nhom() === null ? true : "'Không thư mục' không ăn";
  }));
  await check("D1 A65: Hẹn ngày ôn không nhận ngày đã qua; hôm nay thì được", () => voiKhoK2(async () => {
    await k2("openStudentProgress('s1')"); const id = k2("cur.rows.find(r => r._srs && r._srs.stage > 0).id");
    const ngay = () => DB.srs_states.find(r => r.student_id === "s1" && r.word_id === id).next_review_date, cu = ngay();
    const hen = async d => { k2(`selected.clear(); selected.add(${JSON.stringify(id)}); bulkSchedule()`); datO({ "sch-date": d }); xoaToast(); await k2("doBulkSchedule()"); };
    await hen(ds(-24)); if (ngay() !== cu) return "kho nhận ngày " + ngay();
    if (!/hôm nay trở đi/.test(toastK2())) return "không báo: " + toastK2();
    await hen(ds(0)); k2("selected.clear()"); return ngay() === ds(0) ? true : "không nhận hôm nay";
  }));

  // T2 · báo đúng sau khi ghi / khi mạng hụt
  // Lượt GHI vào `bang` tới kho chậm `ms` (mạng 3G) — lượt đọc không đổi.
  const ghiCham = async (bang, ms, fn) => {
    const goc = sbMock.from;
    sbMock.from = t => { const q = goc.call(sbMock, t); if (t !== bang) return q; const th = q.then;
      q.then = function (r, e) { return this._pending ? wait(ms).then(() => th.call(this, v => v)).then(r, e) : th.call(this, r, e); }; return q; };
    try { return await fn(); } finally { sbMock.from = goc; }
  };
  // Mọi lời báo góc màn hình + lời "✓ …" của ô lưu ngầm hiện ra trong lúc chạy fn.
  const gomBao = async fn => {
    k2(`window._bao = []; window._toastCu = toast; toast = (m, e) => { _bao.push((e ? "LỖI " : "") + m); return _toastCu(m, e); }`);
    const o = k2d.getElementById("save-hint"), soi = new K2.win.MutationObserver(() => { if (/^✓/.test(o.textContent)) k2("_bao").push(o.textContent); });
    soi.observe(o, { childList: true, characterData: true, subtree: true });
    try { await fn(); await wait(80); return [...k2("_bao")]; } finally { soi.disconnect(); k2("toast = _toastCu"); }
  };
  const KEO_D1 = `{ preventDefault(){}, stopPropagation(){}, dataTransfer: { setData(){} } }`;
  const choKeo = async () => { await k2("typeof _hangLuu === 'undefined' ? 0 : _hangLuu"); await wait(60); };
  await check("D1 A41: kéo đổi thứ tự em / bộ / thư mục, ▲▼ em mà ghi hụt → MỘT lời báo 'Chưa lưu được', không '✓', màn về đúng thứ tự trong kho — kể cả khi mất hẳn mạng hay hỏng giữa chừng", () => voiKhoK2(async () => {
    const loi = [];
    DB.students.push({ id: "sK3", display_name: "Em K3", username: "k3", class_id: "c1", is_active: true, sort_order: 9 });
    DB.students.filter(s => s.class_id === "c1").forEach((s, i) => { s.sort_order = i; });
    DB.vocab_set_groups.push({ id: "gK", name: "Thư mục K", sort_order: 90 });
    boNDT(true); DB.vocab_sets.push({ id: "setK", title: "Bộ K", group_id: "g1", is_published: false, sort_order: 98, description: "" });
    const thuTu = (sel, o) => [...k2d.querySelectorAll(sel)].map(x => x.dataset[o]).join(",");
    const em = () => thuTu('#cls-cards .cls-tbody[data-class="c1"] [data-stu]', "stu"), bo = () => thuTu('#sets-groups [data-folder="g1"] [data-set]', "set"), nhom = () => thuTu("#sets-groups details[data-folder-wrap]", "folderWrap");
    const khoEm = () => DB.students.filter(s => s.class_id === "c1").sort((a, b) => a.sort_order - b.sort_order).map(s => s.id).join(",");
    const viec = [
      ["em", "students", "loadClasses()", em, () => k2(`(() => { const ds = document.querySelectorAll('#cls-cards .cls-tbody[data-class="c1"] [data-stu]'); dragStartStudent(${KEO_D1}, ds[ds.length - 1]); ds[0].before(_vach(true)); dropOnStudent(${KEO_D1}, ds[0]); })()`)],
      ["▲▼ em", "students", "loadClasses()", em, () => k2("doiChoHS('sK3', -1)")],
      ["bộ", "vocab_sets", "loadSets()", bo, () => k2(`(() => { const ds = document.querySelectorAll('#sets-groups [data-folder="g1"] [data-set]'); dragStartSet(${KEO_D1}, ds[ds.length - 1]); ds[0].before(_vach(false)); dropOnSet(${KEO_D1}, ds[0]); })()`)],
      ["bộ sang thư mục khác", "vocab_sets", "loadSets()", bo, () => k2(`(() => { const r = document.querySelector('#sets-groups [data-set="setK"]'); dragStartSet(${KEO_D1}, r); dropOnFolder(${KEO_D1}, document.querySelector('[data-folder-wrap="gK"]')); })()`)],
      ["thư mục", "vocab_set_groups", "loadSets()", nhom, () => k2(`(() => { const a = document.querySelector('[data-folder-wrap="gK"]'), b = document.querySelector('[data-folder-wrap="g1"]'); dragStartFolder(${KEO_D1}, a); (a.parentNode === b.parentNode ? b : a.previousElementSibling).before(_vach(false)); dropOnFolder(${KEO_D1}, b); })()`)]];
    for (const [ten, bang, mo, doc, keo] of viec) for (const [canh, bangDoc] of [["chỉ ghi hụt", []], ["mất hẳn mạng", ["students", "classes", "vocab_sets", "vocab_set_groups", "vocab_set_assignments", "question_attempts"]]]) {
      k2("bustQueryCache()"); await k2(mo); const truoc = doc(), daKeo = [];
      const bao = await gomBao(() => khiHong(LOI_GHI, [bang], () => khiHong(LOI_DOC, bangDoc, async () => { const p = keo(); daKeo.push(doc()); await p; await choKeo(); }), { chi: "update" }));
      if (ten !== "▲▼ em" && daKeo[0] === truoc) loi.push(`${ten}: dựng sai cảnh, kéo mà không đổi (${truoc})`);
      if (doc() !== truoc) loi.push(`${ten}, ${canh}: màn ${doc()}, kho ${truoc}`);
      if (bao.length !== 1 || !/Chưa lưu được/.test(bao[0])) loi.push(`${ten}, ${canh}: báo ${JSON.stringify(bao)}`);
      if (k2d.getElementById("bang-canh-bao")) { loi.push(`${ten}, ${canh}: thêm băng báo`); k2d.getElementById("bang-canh-bao").remove(); }
    }
    // hỏng giữa chừng: vài dòng đã vào kho → màn theo KHO, không theo ý thầy vừa kéo
    k2("bustQueryCache()"); await k2("loadClasses()"); LOI_GHI.students = { message: "mạng chập", chi: "update", bo: 1 };
    try { await viec[0][4](); await choKeo(); } finally { delete LOI_GHI.students; }
    const nho = k2("students").filter(s => s.class_id === "c1").map(s => s.id + s.sort_order).sort().join(), that = DB.students.filter(s => s.class_id === "c1").map(s => s.id + s.sort_order).sort().join();
    if (nho !== that) loi.push(`hỏng giữa chừng: web nhớ ${nho}, kho ${that}`);
    // hỏng xong kéo lại khi có mạng: lưu được
    DB.students.filter(s => s.class_id === "c1").forEach((s, i) => { s.sort_order = i; }); k2("bustQueryCache()"); await k2("loadClasses()"); const cu = em();
    const bao = await gomBao(async () => { await viec[0][4](); await choKeo(); });
    if (em() === cu || em() !== khoEm() || !bao.some(b => /^✓/.test(b))) loi.push(`kéo lại khi có mạng: màn ${em()}, kho ${khoEm()}, báo ${JSON.stringify(bao)}`);
    return xetLoi(loi);
  }));
  await check("D1 A46: Sắp xếp lớp › Lưu → dãy lớp đổi ngay khi báo đã lưu; ghi hụt → báo, dãy lớp theo kho, bảng còn mở để bấm lại; hết chữ 'chip'", () => voiKhoK2(async () => {
    const loi = []; DB.classes.splice(0, DB.classes.length, ...["A", "B", "C"].map((x, i) => ({ id: i ? "cS" + x : "c1", name: "Lớp " + x, sort_order: i, level: null })));
    const day = () => [...k2d.querySelectorAll("#cls-chips [data-class-name]")].map(chuNDT).join(",");
    k2("bustQueryCache()"); await k2("loadClasses()"); k2("moSapXepLop()");
    if (/chip/.test(k2d.getElementById("panel-than").textContent)) loi.push("còn chữ 'chip'");
    k2("doiChoLop(0, 1)"); const luc = [];
    k2("window._t0 = toast"); K2.win._t1 = (m, e) => { luc.push([m, day()]); return k2("_t0")(m, e); }; k2("toast = _t1");
    try { await k2("luuThuTuLop()"); await wait(60); } finally { k2("toast = _t0"); }
    if (luc.find(x => /Đã lưu/.test(x[0]))?.[1] !== "Lớp B,Lớp A,Lớp C") loi.push("lúc báo đã lưu, dãy lớp: " + JSON.stringify(luc));
    k2("moSapXepLop(); doiChoLop(1, 1)"); xoaToast();
    await khiHong(LOI_GHI, ["classes"], async () => { await k2("luuThuTuLop()"); await wait(60); });
    if (day() !== "Lớp B,Lớp A,Lớp C") loi.push("ghi hụt mà dãy lớp: " + day());
    if (!/Chưa lưu được/.test(toastK2())) loi.push("ghi hụt báo: " + toastK2());
    if ([...k2d.querySelectorAll("#panel-than .sx-ten")].map(chuNDT).join(",") !== "Lớp B,Lớp C,Lớp A") loi.push("ghi hụt mà mất thứ tự vừa xếp");
    k2("dongPanel()"); return xetLoi(loi);
  }));
  await check("D1 A45: Khoá / Mở khoá lúc mạng chậm → dòng em đổi khi ghi xong; Khoá, Xoá báo rõ việc và tên em; ghi hụt thì nói chưa khoá", () => voiKhoK2(async () => {
    const loi = [], ten = DB.students.find(s => s.id === "s2").display_name, dong = () => k2d.querySelector('#cls-cards [data-stu="s2"]')?.textContent || "";
    const bam = nhan => { k2("menuHocSinh({ stopPropagation(){}, currentTarget: document.body }, 's2')"); [...k2d.querySelectorAll("#hs-menu button")].find(b => chuNDT(b) === nhan).click(); };
    DB.students.find(s => s.id === "s2").is_active = true; k2("bustQueryCache()"); await k2("loadClasses()");
    let bao = await gomBao(() => ghiCham("students", 420, async () => { bam("Khóa tài khoản"); await wait(560); }));
    if (!/đã khóa/.test(dong())) loi.push("khoá xong mà dòng em không đổi");
    if (!bao.some(b => b.includes("Đã khóa tài khoản " + ten))) loi.push("khoá báo: " + JSON.stringify(bao));
    bao = await gomBao(async () => { bam("Mở khóa tài khoản"); await wait(350); });
    if (/đã khóa/.test(dong()) || !bao.some(b => b.includes("Đã mở khóa tài khoản " + ten))) loi.push("mở khoá báo: " + JSON.stringify(bao));
    bao = await gomBao(() => khiHong(LOI_GHI, ["students"], async () => { bam("Khóa tài khoản"); await wait(350); }));
    if (/đã khóa/.test(dong()) || bao.filter(b => /^LỖI/.test(b)).length !== 1 || bao.some(b => /Đã khóa|^✓/.test(b))) loi.push("ghi hụt báo: " + JSON.stringify(bao));
    bao = await gomBao(async () => { const p = k2("delStudent('s2')"); await bamHopK2(".btn-red"); await Promise.race([p, wait(300)]); });
    if (DB.students.some(s => s.id === "s2")) loi.push("phép thử chưa bấm được Xoá");
    if (!bao.some(b => b.includes("Đã xóa") && b.includes(ten))) loi.push("xoá báo: " + JSON.stringify(bao));
    return xetLoi(loi);
  }));
  await check("D1 A31: mở chuông lúc mạng chậm rồi Duyệt → việc đã duyệt không hiện lại, số chuông không nhảy", () => voiKhoK2(async () => {
    const loi = []; Object.assign(DB.srs_states.find(r => r.student_id === "s1"), { self_retired: true, is_retired: false }); k2("bustQueryCache()");
    let lan = 0;
    await mangLech("study_sessions", c => /current_index/.test(c) && lan++ === 0, 220, async () => {
      const cham = k2("loadNotifications(true)"); await wait(30);
      await k2("acApproveAll('s1')"); await wait(110);
      const xin = () => k2("_notis.some(n => /^self\\|s1/.test(n.key))") || /xin nghỉ/.test(k2d.getElementById("action-center").textContent), so = k2("_notis.length");
      if (xin()) loi.push("vừa duyệt xong vẫn còn");
      await cham; await wait(160);
      if (xin()) loi.push("lượt cũ về sau: việc đã duyệt hiện lại");
      if (k2("_notis.length") !== so || k2d.getElementById("bell-count").textContent !== String(so)) loi.push(`số chuông nhảy ${so} → ${k2("_notis.length")}`);
    });
    return lan ? xetLoi(loi) : "dựng sai cảnh: không có lượt chậm";
  }));
  await check("D1 A32: đọc hụt lượt học → chuông / Việc cần làm có băng báo + Thử lại; bảng 'Chưa vào làm bài hôm nay' không ghi 'Không có em nào — tốt'", () => voiKhoK2(async () => {
    const loi = [], bang = () => k2d.querySelector('[data-cb="chuong-bao"]');
    k2("bustQueryCache(); pgStat = {}");
    await khiHong(LOI_DOC, ["question_attempts"], async () => {
      await k2("loadNotifications()"); if (!bang()?.querySelector(".cb-btn")) loi.push("chuông thiếu em im ắng mà không báo");
      for (const loai of ["chua-hoc-hom-nay", "im-ang"]) {
        await k2(`moDsHocSinh('${loai}')`); const chu = chuNDT(k2d.querySelector(".panel-truot"));
        if (/Không có em nào|\b0 em/.test(chu)) loi.push(`${loai}: "${chu.slice(0, 90)}"`);
        if (!/Thử lại/.test(chu)) loi.push(loai + ": không có Thử lại");
      }
    });
    k2("bustQueryCache()"); k2d.getElementById("btn-thu-lai-panel")?.click(); await wait(200);
    if (/Chưa tải được/.test(k2d.querySelector(".panel-truot")?.textContent || "")) loi.push("có mạng lại, Thử lại không ăn");
    await k2("loadNotifications()"); if (bang()) loi.push("có mạng lại mà băng còn");
    k2("dongPanel()"); return xetLoi(loi);
  }));
  await check("D1 A37: web tự cho nghỉ từ quá hạn mà hỏng giữa chừng → chuông có dòng báo, có lối mở Tiến độ", () => voiKhoK2(async () => {
    DB.srs_states.length = 0;
    for (let i = 0; i < 150; i++) DB.srs_states.push({ id: "aq" + i, student_id: "s1", word_id: "aqw" + i, stage: 1, correct_days: 0, lapses: 0, is_retired: false, self_retired: false, auto_qua_han: true, next_review_date: ds(-40) });
    k2("bustQueryCache()"); LOI_GHI.srs_states = { message: "mạng chập", chi: "update", bo: 1 };
    try { await k2("loadNotifications()"); } finally { delete LOI_GHI.srs_states; }
    if (DB.srs_states.filter(r => r.is_retired).length !== 100) return "dựng sai cảnh: " + DB.srs_states.filter(r => r.is_retired).length;
    const i = k2("_notis.findIndex(n => /cho nghỉ/.test(n.html))"); if (i < 0) return "chuông không có dòng nào";
    if (/Đã cho nghỉ/.test(k2(`_notis[${i}].html`))) return "báo như đã xong: " + k2(`_notis[${i}].html`);
    k2(`notiGo(${i})`); await wait(150);
    return !k2d.getElementById("tab-progress").classList.contains("hidden") ? true : "bấm không mở Tiến độ";
  }));
  await check("D1 A64: Cài đặt lưu hai lần rồi tải lại → đủ 9 ô đúng số vừa lưu (kho giả cấp mã riêng cho từng dòng)", () => voiKhoK2(async () => {
    DB.app_config.length = 0; const o = () => ["intervals", "rounds", "lapsefactor", "lapseth", "reuse", "stagew", "accw", "lowq", "fcbonus"].map(x => k2d.getElementById("cfg-" + x).value).join("|");
    await k2("loadSrsConfig()"); await k2("saveSrsConfig()"); datO({ "cfg-rounds": "4", "cfg-reuse": "9" }); const dung = o(); await k2("saveSrsConfig()");
    try { await k2("loadSrsConfig()"); } catch (e) { return "tải lại nổ: " + e.message; }
    const r = o(); DB.app_config.length = 0; k2("V3_CONFIG = null"); return r === dung ? true : `${r}, đúng là ${dung}`;
  }));

  // T3 · danh sách làm mới sau khi sửa
  await check("D1 A34: bảng 'từ chưa xếp được vào buổi ôn' đổi ngay sau Bỏ qua 1 tuần / Cho nghỉ / Dời hạn bộ này — cả số ở tiêu đề", () => voiKhoK2(async () => {
    const loi = [], N = 80;
    DB.vocab_set_assignments.length = 0; DB.srs_states.length = 0;
    DB.vocab_sets.push({ id: "setT", title: "Bộ Tồn", group_id: "g1", is_published: false, sort_order: 97, description: "" }, { id: "setH", title: "Bộ Hạn", group_id: "g1", is_published: false, sort_order: 98, description: "" });
    for (let i = 0; i < N; i++) { DB.vocab_words.push({ id: "tw" + i, term: "ton" + i, phonetic: null, set_id: "setT", created_at: iso(-9) });
      DB.srs_states.push({ id: "tr" + i, student_id: "s1", word_id: "tw" + i, stage: 2, correct_days: 1, lapses: 0, is_retired: false, self_retired: false, auto_qua_han: false, recover_stage: null, next_review_date: ds(-2), last_result_date: ds(-5) }); }
    for (let i = 0; i < 5; i++) { DB.vocab_words.push({ id: "hw" + i, term: "han" + i, phonetic: null, set_id: "setH", created_at: iso(-9) });
      DB.srs_states.push({ id: "hr" + i, student_id: "s1", word_id: "hw" + i, stage: 1, correct_days: 0, lapses: 0, is_retired: false, self_retired: false, auto_qua_han: true, recover_stage: null, next_review_date: ds(-2), last_result_date: null }); }
    DB.vocab_set_assignments.push({ id: "anH", set_id: "setH", class_id: null, student_id: "s1", deadline: ds(-9), deadline_done: false }, { id: "anT", set_id: "setT", class_id: null, student_id: "s1", deadline: ds(-1), deadline_done: false });
    k2("bustQueryCache()"); await k2("loadNotifications()"); await k2("moBangTonDong()");
    const so = () => k2("_tonDong.tongTu"), dau = () => +(k2d.querySelector(".panel-dau b")?.textContent.match(/\d+/) || [])[0], dong = () => k2d.querySelectorAll("#ac-tondong .td-mot").length;
    const khop = nhan => { if (dau() !== so() || dong() !== so()) loi.push(`${nhan}: tiêu đề ${dau()}, bảng ${dong()} dòng, đúng là ${so()}`); };
    const n0 = so(); if (n0 < 10) return "dựng sai cảnh: tồn " + n0; khop("lúc mở");
    const chon = () => k2(`(() => { const ds = [...document.querySelectorAll('#ac-tondong input[data-srs^="tr"]')].slice(0, 3).map(o => o.dataset.srs); ds.forEach(x => tdTick(x, true)); return ds; })()`);
    let ids = chon(), p = k2("tdBoQua()"); await bamHopK2("[data-yes]"); await p;
    if (so() !== n0 - 3) loi.push(`Bỏ qua 1 tuần: còn ${so()}, đúng là ${n0 - 3}`); khop("Bỏ qua 1 tuần");
    if (ids.some(x => k2d.querySelector(`#ac-tondong [data-srs="${x}"]`))) loi.push("Bỏ qua 1 tuần: từ vừa dời vẫn nằm đó");
    ids = chon(); p = k2("tdDuyetBo()"); await bamHopK2("[data-yes]"); await p;
    if (so() !== n0 - 6) loi.push(`Cho nghỉ: còn ${so()}`); khop("Cho nghỉ");
    const nut = k2d.querySelector("#ac-tondong .td-han[onclick]"); if (!nut) return "dựng sai cảnh: không có nút Dời hạn bộ này";
    const truoc = k2d.getElementById("ac-tondong"); nut.click(); await wait(60); k2d.querySelector("[data-dlg] [data-yes]").click(); await wait(200);
    if (k2d.getElementById("ac-tondong") === truoc) loi.push("Dời hạn bộ này: bảng không vẽ lại"); if (k2d.getElementById("ac-tondong")) khop("Dời hạn bộ này");
    k2("dongPanel()"); return xetLoi(loi);
  }));
  await check("D1 A35: thêm / bật / xoá câu ở Kho câu hỏi rồi về Tổng quan → 'từ chưa có câu' tính lại ngay, không đợi 5 phút", () => voiKhoK2(async () => {
    const loi = []; boNDT(true); DB.vocab_set_assignments.push({ id: "aA35", set_id: "setN", class_id: "c1", student_id: null, deadline: null, deadline_done: false }); DB.questions.splice(0, DB.questions.length, ...DB.questions.filter(q => q.word_id !== "nw1")); k2("bustQueryCache()"); await k2("loadNotifications()");
    const nhac = () => k2("_notis.concat(_notisAll).some(n => n.key === 'emptyq|setN')");
    if (!nhac()) return "dựng sai cảnh: chưa nhắc";
    await k2(`sb.from("questions").insert({ word_id: "nw1", kind: "cloze_mc", is_active: true, content: { sentence: "Câu depletex.", answer: "depletex" } }).then(r => r)`);
    k2("showTab('overview')"); await wait(250); if (nhac()) loi.push("thêm câu xong về Tổng quan vẫn nhắc");
    await k2(`sb.from("questions").delete().eq("word_id", "nw1").then(r => r)`);
    k2("showTab('overview')"); await wait(250); if (!nhac()) loi.push("xoá câu xong về Tổng quan không nhắc");
    return xetLoi(loi);
  }));
  await check("D1 A59: đổi tên bộ / thư mục / mô tả → đường dẫn, ô chọn bộ, 'Vừa xem', Ctrl K đổi theo; Nhân bản lấy tên + mô tả mới", () => voiKhoK2(async () => {
    const loi = []; boNDT(true); DB.vocab_set_groups.push({ id: "gM", name: "Thư mục Mới", sort_order: 91 }); k2("bustQueryCache(); localStorage.removeItem('pisa_vua_xem')");
    await k2("loadSets()"); await k2("openSetDetail('setN')"); await wait(30);
    k2(`suaTaiCho(document.getElementById("sd-title"))`); const o = k2d.querySelector("#sd-title input"); o.value = "Bộ Tên Mới"; o.dispatchEvent(new K2.win.KeyboardEvent("keydown", { key: "Enter" })); await wait(60);
    const noi = async () => { k2("moBangLenh()"); await wait(20); const bl = k2d.getElementById("bl-ds").textContent; k2("dongBangLenh()");
      return { "đường dẫn": k2d.getElementById("sd-crumb").textContent, "ô chọn bộ": k2d.getElementById("sd-doi-bo").selectedOptions[0]?.textContent, "Vừa xem": k2d.getElementById("vua-xem").textContent, "Ctrl K": bl }; };
    for (const [n, chu] of Object.entries(await noi())) if (!chu?.includes("Bộ Tên Mới") || chu.includes("Bộ NDT")) loi.push(`${n}: "${(chu || "").trim().slice(0, 60)}"`);
    datO({ "sd-desc": "mô tả mới", "sd-group": "gM" }); await k2("saveSetDesc()"); await k2("saveSetGroup()");
    if (!k2d.getElementById("sd-crumb").textContent.includes("Thư mục Mới")) loi.push("đổi thư mục mà đường dẫn: " + k2d.getElementById("sd-crumb").textContent);
    await k2("cloneSet('setN')"); const ten = k2d.getElementById("cl-title").value, nhom = k2d.getElementById("cl-group").value;
    if (ten !== "Bộ Tên Mới (bản sao)" || nhom !== "gM") loi.push(`Nhân bản: "${ten}", thư mục ${nhom}`);
    await k2("doCloneSet('setN')"); await wait(40); if (DB.vocab_sets.find(s => s.title === ten)?.description !== "mô tả mới") loi.push("bản sao lấy mô tả cũ");
    // ghi hụt thì mọi chỗ giữ tên trong kho
    await k2("openSetDetail('set1')"); await wait(30); const cu = DB.vocab_sets.find(s => s.id === "set1").title;
    await khiHong(LOI_GHI, ["vocab_sets"], async () => { k2(`suaTaiCho(document.getElementById("sd-title"))`); const q = k2d.querySelector("#sd-title input"); q.value = "Không Lưu"; q.dispatchEvent(new K2.win.KeyboardEvent("keydown", { key: "Enter" })); await wait(60); });
    for (const [n, chu] of Object.entries(await noi())) if (chu.includes("Không Lưu") || !chu.includes(cu)) loi.push("ghi hụt, " + n + ": " + chu.trim().slice(0, 60));
    // đổi tên lớp / em: thanh "Vừa xem" cũng không giữ tên cũ
    k2("bustQueryCache(); localStorage.removeItem('pisa_vua_xem'); ghiVuaXem({ loai: 'lop', id: 'c1', ten: 'Lớp Cũ' }); ghiVuaXem({ loai: 'hs', id: 's1', ten: 'Em Cũ' })"); await k2("loadClasses()");
    let p = k2("renameClass('c1')"); await wait(60); k2d.getElementById("dlg-input").value = "Lớp Mới"; k2d.querySelector("[data-dlg] [data-yes]").click(); await Promise.race([p, wait(200)]);
    k2("editStudent('s1')"); datO({ "es-name": "Em Mới" }); await k2("saveEditStudent('s1')");
    const vx = k2d.getElementById("vua-xem").textContent; if (/Cũ/.test(vx) || !/Lớp Mới/.test(vx) || !/Em Mới/.test(vx)) loi.push("Vừa xem sau đổi tên lớp, em: " + vx.trim());
    k2("localStorage.removeItem('pisa_vua_xem'); veChipVuaXem()"); return xetLoi(loi);
  }));
  await check("D1 A59: kéo bộ vào thư mục → số 'N bộ' của cả hai thư mục đổi ngay; ghi hụt thì trả về", () => voiKhoK2(async () => {
    const loi = []; boNDT(true); DB.vocab_set_groups.push({ id: "gM", name: "Thư mục Mới", sort_order: 91 }); k2("bustQueryCache()"); await k2("loadSets()");
    const so = g => k2d.querySelector(`[data-folder-wrap="${g}"] summary .badge`).textContent, dem = g => DB.vocab_sets.filter(s => s.group_id === g).length + " bộ";
    const keo = () => { k2(`(() => { dragStartSet(${KEO_D1}, document.querySelector('#sets-groups [data-set="setN"]')); dropOnFolder(${KEO_D1}, document.querySelector('[data-folder-wrap="gM"]')); })()`); };
    await khiHong(LOI_GHI, ["vocab_sets"], async () => { keo(); await choKeo(); }, { chi: "update" });
    if (so("g1") !== dem("g1") || so("gM") !== "0 bộ") loi.push(`ghi hụt: ${so("g1")} / ${so("gM")}`);
    keo(); await choKeo();
    if (so("g1") !== dem("g1") || so("gM") !== "1 bộ") loi.push(`${so("g1")} / ${so("gM")}, đúng là ${dem("g1")} / 1 bộ`);
    return xetLoi(loi);
  }));
  await check("D1 B21: giao thêm từ → từ hiện ngay trong 'Từng từ của em', nhãn 'mới giao, chưa học'; em trả lời rồi thì hết nhãn", () => voiKhoK2(async () => {
    const loi = [];
    boNDT(true, true); await k2("openStudentProgress('s1')"); k2("dtDoLaiOBo()");
    if (k2("cur.rows.some(r => r.id === 'nw0')")) return "dựng sai cảnh: từ đã có sẵn";
    k2d.getElementById("dt-status").value = "due"; k2("luuMotLoc('dt-status', 'mastered')");   // ô lọc còn nhớ từ em trước
    await k2("moPanelGiaoTu()"); k2("_giaoChon = new Set(['nw0'])"); await k2("luuGiaoTu()"); await wait(120);
    const hang = () => { k2(`document.getElementById("dt-search").value = "adaptx"; renderDetail()`); const t = chuNDT(k2d.querySelector("#dt-body .word-row")); k2(`document.getElementById("dt-search").value = ""; renderDetail()`); return t; };
    if (!k2("cur._visible.includes('nw0')")) loi.push("không thấy từ vừa giao trong danh sách");
    if (!/mới giao, chưa học/.test(hang())) loi.push("nhãn: " + hang().slice(0, 120));
    DB.question_attempts.push({ id: "qaB21", student_id: "s1", word_id: "nw0", question_id: null, exercise_kind: "cloze_mc", result: "wrong", is_first_of_day: true, answered_at: iso(0) });
    k2("bustQueryCache()"); await k2("openStudentProgress('s1')"); k2("resetDetailFilter()"); if (/mới giao/.test(hang())) loi.push("đã trả lời mà còn nhãn");
    k2("luuMotLoc('dt-status', '')"); return xetLoi(loi);
  }));

  // T4 · chọn hàng loạt, bảng lệnh, kho câu
  const lenhD1 = async (go, nhan) => { k2(`moBangLenh(${JSON.stringify(go)})`); await wait(120); const i = k2("_bangLenhKetQua").findIndex(x => x.ten.includes(nhan)); return i; };
  await check("D1 A30: Ctrl K › Rà soát từ trùng lặp khi không mở bộ nào → hỏi chọn bộ, rà đúng bộ vừa chọn và ghi tên; đang mở bộ thì rà bộ đó", () => voiKhoK2(async () => {
    const loi = []; boNDT(true); DB.vocab_words.push({ id: "wTr", term: "adaptx", phonetic: null, set_id: "set1", created_at: iso(-3) }); k2("bustQueryCache()");
    await k2("openSetDetail('set1')"); await wait(40); k2("showTab('overview')"); await wait(40);
    k2(`chayBangLenh(${await lenhD1(">rà soát", "Rà soát")})`); await wait(350);
    const hop = () => chuNDT(k2d.getElementById("modal-root"));
    if (/Xóa khỏi bộ này/.test(hop())) { loi.push("rà ngầm bộ mở lần trước: " + hop().slice(0, 100)); return xetLoi(loi); }
    const o = k2d.querySelector("#modal-root select"); if (!o || ![...o.options].some(x => x.textContent.includes("Bộ NDT"))) return "không hỏi chọn bộ: " + hop().slice(0, 100);
    o.value = "setN"; k2d.querySelector("#modal-root [data-ra-soat]").click(); await wait(400);
    if (!hop().includes("Bộ NDT") || !/adaptx/.test(hop())) loi.push("rà sai bộ / không ghi tên: " + hop().slice(0, 140));
    if (k2("curSetId") !== "setN" || k2d.getElementById("tab-setdetail").classList.contains("hidden")) loi.push("'bộ đang mở' không phải bộ vừa chọn");
    k2("closeModal()"); k2(`chayBangLenh(${await lenhD1(">rà soát", "Rà soát")})`); await wait(350);
    if (k2d.querySelector("#modal-root select") || !hop().includes("Bộ NDT")) loi.push("đang mở bộ mà không rà luôn: " + hop().slice(0, 100));
    return xetLoi(loi);
  }));
  await check("D1 A38: Ctrl K chỉ mời 'Duyệt từ xin nghỉ của …' khi em có từ chờ; bấm là tới đúng từ chờ duyệt", () => voiKhoK2(async () => {
    const loi = [], em = DB.students.find(s => s.id === "s1"); DB.srs_states.forEach(r => { r.self_retired = false; }); k2("bustQueryCache()"); await k2("loadNotifications()");
    if (await lenhD1(em.display_name, "Duyệt từ xin nghỉ") >= 0) loi.push("không có từ chờ mà vẫn mời"); k2("dongBangLenh()");
    const r = DB.srs_states.find(x => x.student_id === "s1"); Object.assign(r, { self_retired: true, is_retired: false }); k2("bustQueryCache()"); await k2("loadNotifications()");
    const i = await lenhD1(em.display_name, "Duyệt từ xin nghỉ"); if (i < 0) return xetLoi([...loi, "có từ chờ mà không mời"]);
    k2(`chayBangLenh(${i})`); await wait(300);
    if (k2d.getElementById("dt-status").value !== "pending" || !k2d.querySelector('#dt-body [onclick^="approveSelfRetire"]')) loi.push("không tới chỗ duyệt");
    return xetLoi(loi);
  }));
  await check("D1 A57: 'Chọn cả thư mục' tick đủ bộ trong thư mục (cả Chưa phân loại), hiện 'Đã chọn'; bỏ tick một bộ thì ô thư mục thôi tick; ✕ bỏ chọn hết", () => voiKhoK2(async () => {
    const loi = []; boNDT(true); DB.vocab_sets.push({ id: "setO", title: "Bộ lẻ", group_id: null, is_published: false, sort_order: 98, description: "" }); k2("bustQueryCache(); selectedSets.clear()"); await k2("loadSets()");
    const o = g => k2d.querySelector(`[data-folder-wrap="${g || "__other"}"] summary input[type=checkbox]`), thanh = k2d.getElementById("set-bulk-bar");
    const bam = (el, v) => { el.checked = v; el.dispatchEvent(new K2.win.Event("change", { bubbles: true })); };
    const g1 = DB.vocab_sets.filter(s => s.group_id === "g1").length;
    bam(o("g1"), true); if (k2("selectedSets.size") !== g1 || thanh.classList.contains("hidden")) loi.push(`chọn ${k2("selectedSets.size")}/${g1} bộ`);
    if (k2d.querySelectorAll('[data-folder="g1"] .setchk:checked').length !== g1) loi.push("ô tick từng bộ không theo");
    bam(k2d.querySelector('.setchk[value="setN"]'), false); if (o("g1").checked || !o("g1").indeterminate) loi.push("bỏ một bộ mà ô thư mục vẫn tick đủ");
    bam(o(""), true); if (!k2("selectedSets.has('setO')")) loi.push("Chưa phân loại không chọn được");
    const x = thanh.querySelector('[aria-label="Bỏ chọn tất cả"]'); if (!x) loi.push("thanh thiếu nút Bỏ chọn"); else { x.click(); if (k2("selectedSets.size") || k2d.querySelector("#sets-groups input:checked") || !thanh.classList.contains("hidden")) loi.push("Bỏ chọn còn sót"); }
    k2("selectedSets.clear(); updateSetSelCount()"); return xetLoi(loi);
  }));
  await check("D1 A60: Kho câu — nhãn 'đang tắt N câu', nút Bật lại khác Làm thử, đổi thư mục giữ bộ đang xem, Bỏ chọn tất cả sạch mọi ô, bảng 'Ai đang sai' có tên từ + bộ", () => voiKhoK2(async () => {
    const loi = []; boNDT(true); DB.vocab_set_groups.push({ id: "gM", name: "Thư mục Mới", sort_order: 91 });
    DB.questions.find(q => q.id === "nq0").is_active = false; DB.questions.push({ id: "nq9", word_id: "nw1", sense_id: null, is_active: false, kind: "cloze_mc", content: { sentence: "Thêm depletex." } });
    k2("bustQueryCache(); localStorage.removeItem('pisa_bo_loc')");
    await k2(`(async () => { showTab("bank", { noLoad: true }); await loadBank(); document.getElementById("bk-group").value = "g1"; bankFilterSets(); document.getElementById("bk-set").value = "setN"; await bankRender(); })()`);
    const tu = i => chuNDT(k2d.querySelector(`#bk-words [data-key="bw:nw${i}"] summary`));
    if (!/đang tắt 1 câu/.test(tu(0)) || /chưa có câu/.test(tu(0))) loi.push("từ có 1 câu đang tắt: " + tu(0));
    if (!/1 câu/.test(tu(1)) || !/tắt 1/.test(tu(1))) loi.push("từ có 1 câu bật + 1 tắt: " + tu(1));
    const hang = k2d.querySelector('.bkqchk[value="nq0"]').closest(".assign-row"), bat = hang.querySelector("[data-bat-tat]"), thu = hang.querySelector('[onclick^="lamThuCau"]');
    if (bat.innerHTML === thu.innerHTML || !/Bật lại/.test(bat.textContent)) loi.push("nút Bật lại giống Làm thử");
    datK2("bk-group", "gM"); if (k2d.getElementById("bk-set").value !== "setN" || !k2d.querySelector("#bk-words details")) loi.push("đổi thư mục là mất bộ đang xem");
    const bam = (el, v) => { el.checked = v; el.dispatchEvent(new K2.win.Event("change", { bubbles: true })); };
    bam(k2d.querySelector('[data-key="bw:nw1"] summary input'), true); if (k2("bankSelQ.size") !== 2) loi.push("chọn cả từ: " + k2("bankSelQ.size"));
    k2d.querySelector('#bank-bulk-bar [aria-label="Bỏ chọn tất cả"]').click();
    if (k2d.querySelector("#bk-words input:checked") || k2("bankSelQ.size")) loi.push("Bỏ chọn tất cả còn sót ô");
    bam(k2d.getElementById("bkq-all"), true); if ([...k2d.querySelectorAll("#bk-words summary input")].some(o => !o.checked)) loi.push("chọn tất cả mà ô của từ không tick");
    k2("bankSelectAll(false)");
    const goc = sbMock.from, cot = []; sbMock.from = t => { const q = goc.call(sbMock, t); if (t === "questions") { const s = q.select; q.select = function (c, o) { cot.push(c); return s.call(this, c, o); }; } return q; };
    try { await k2("moPanelCauHoi('nq0', 'nw0')"); } finally { sbMock.from = goc; }
    const dau = chuNDT(k2d.querySelector(".panel-dau b")); if (!/adaptx/.test(dau) || !/Bộ NDT/.test(dau) || /·\s*$/.test(dau)) loi.push(`tiêu đề "${dau}"`);
    if (cot.some(c => /exercise_kind/.test(c))) loi.push("đọc cột questions.exercise_kind — kho thật không có cột này, bảng luôn báo lỗi");
    k2("dongPanel(); localStorage.removeItem('pisa_bo_loc')"); return xetLoi(loi);
  }));

  // T5 · chuông, kéo em sang lớp (chạm xuyên A73 và chuột thật A53: kiem-thu-mobile.js)
  await check("D1 B17: 'Đã xử lý hết' hỏi lại trước; Hủy thì còn nguyên; ẩn rồi 'Việc cần làm' khớp chuông; lấy lại được; việc xấu đi thì hiện lại", () => voiKhoK2(async () => {
    const loi = [], so = () => [k2("_notis.length"), k2d.querySelectorAll("#action-center > .ac-row, #action-center > details, #action-center > div").length];
    const cuBat = RPC_BAT, cuVer = RPC_VER; RPC_BAT = true; RPC_VER = 27;
    try {
    k2("localStorage.removeItem(NOTI_STORE)"); boNDT(false);
    DB.vocab_set_assignments.push({ id: "aB17", set_id: "setN", class_id: "c1", student_id: null, deadline: ds(-4), deadline_done: false });
    Object.assign(DB.srs_states.find(r => r.student_id === "s1"), { self_retired: true, is_retired: false }); k2("bustQueryCache()"); await k2("loadNotifications(true)");
    const dau = so(); if (dau[0] < 3 || dau[1] < 2) return "dựng sai cảnh: " + dau;
    let p = k2("markAllNotisDone()"); const hop = await bamHopK2("[data-no]"); await p;
    if (!hop) loi.push("không hỏi lại"); else if (!hop.includes(String(dau[0]))) loi.push("hộp không nói bao nhiêu việc: " + hop.slice(0, 120));
    if (so().join() !== dau.join()) loi.push(`Hủy mà còn ${so()}`);
    p = k2("markAllNotisDone()"); await bamHopK2("[data-yes]"); await p;
    if (so().join() !== "0,0") loi.push(`ẩn hết mà chuông ${so()[0]}, Việc cần làm ${so()[1]}`);
    if (!/ẩn/.test(k2d.getElementById("ac-sum").textContent)) loi.push("Việc cần làm nói như đã xong: " + k2d.getElementById("ac-sum").textContent);
    await k2("loadNotifications(true)"); if (so().join() !== "0,0") loi.push("tải lại là hiện lại: " + so());
    // ô "Em cần chú ý" vẫn tới được chỗ xem em
    k2("acFocus('hs')"); await wait(500); if (k2d.getElementById("tab-progress").classList.contains("hidden")) loi.push("ô Em cần chú ý bấm không tới đâu"); k2("showTab('overview')");
    // em xin nghỉ thêm một từ = xấu đi → cả hai chỗ hiện lại
    Object.assign(DB.srs_states.filter(r => r.student_id === "s1")[1], { self_retired: true, is_retired: false }); k2("bustQueryCache()"); await k2("loadNotifications(true)");
    if (so()[0] < 1 || so()[1] < 1) loi.push(`xấu đi mà chuông ${so()[0]}, Việc cần làm ${so()[1]}`);
    // lấy lại hết từ "Các mục đã ẩn"
    for (let i = 0; i < 40; i++) { k2("showDismissedNotis()"); const b = [...k2d.querySelectorAll("#modal-root button")].find(x => chuNDT(x) === "Hiện lại"); if (!b) break; b.click(); }
    if (so().join() !== dau.join()) loi.push(`hiện lại hết: ${so()}, lúc đầu ${dau}`);
    if (k2d.getElementById("bell-hidden-n").textContent !== "0") loi.push("còn ghi đã ẩn " + k2d.getElementById("bell-hidden-n").textContent);
    k2("closeModal(); closeBell(); localStorage.removeItem(NOTI_STORE)"); return xetLoi(loi);
    } finally { RPC_BAT = cuBat; RPC_VER = cuVer; }
  }));
  await check("D1 A53: thả em lên tên lớp khác → em sang lớp đó, đứng cuối, một dòng lịch sử, báo rõ; thả lên lớp đang ở thì không ghi; ghi hụt thì em ở nguyên", () => voiKhoK2(async () => {
    const loi = []; DB.classes.push({ id: "cD", name: "Lớp D", sort_order: 95, level: null }); DB.students.push({ id: "sD", display_name: "Em D", username: "emd", class_id: "cD", is_active: true, sort_order: 6 });
    DB.student_class_history = DB.student_class_history || []; DB.student_class_history.length = 0; k2("bustQueryCache()"); await k2("loadClasses()"); k2("chonLop('c1')");
    const ten = DB.students.find(s => s.id === "s1").display_name, em = () => DB.students.find(s => s.id === "s1");
    const tha = async cid => { k2(`dragStartStudent(${KEO_D1}, document.querySelector('#cls-cards [data-stu="s1"]'))`); const c = k2d.querySelector(`#cls-chips [data-class-name="${cid}"]`).closest("button");
      const e = new K2.win.Event("drop", { bubbles: true, cancelable: true }); c.dispatchEvent(e); k2d.dispatchEvent(new K2.win.Event("dragend")); await wait(120); await choKeo(); };
    let bao = await gomBao(() => khiHong(LOI_GHI, ["students"], () => tha("cD"))); if (em().class_id !== "c1" || !k2d.querySelector('.cls-tbody[data-class="c1"] [data-stu="s1"]') || !bao.some(b => /^LỖI/.test(b))) loi.push("ghi hụt: " + JSON.stringify(bao));
    await tha("c1"); if (DB.student_class_history.length) loi.push("thả lên lớp đang ở mà ghi lịch sử");
    bao = await gomBao(() => tha("cD"));
    if (em().class_id !== "cD") return xetLoi([...loi, "em không sang lớp"]);
    if (em().sort_order !== 7) loi.push("thứ tự " + em().sort_order); if (DB.student_class_history.length !== 1) loi.push("lịch sử " + DB.student_class_history.length);
    if (!bao.some(b => b.includes(ten) && b.includes("Lớp D"))) loi.push("báo: " + JSON.stringify(bao)); if (!k2d.querySelector('.cls-tbody[data-class="cD"] [data-stu="s1"]')) loi.push("màn không đổi");
    DB.student_class_history.length = 0; return xetLoi(loi);
  }));

  // Hai lỗi tìm thêm khi làm (điều phối giao 25/12)
  await check("D1 X1: mở thẳng bộ bằng đường dẫn (chưa vào tab Bộ từ) → 'Nhân bản bộ này' mở hộp đúng bộ, ghi được, bản sao đứng cuối thư mục; đọc hụt thì báo", () => voiKhoK2(async () => {
    const loi = []; boNDT(true); const thang = async () => { k2("closeModal(); bustQueryCache(); sets = []; groups = []"); await k2("openSetDetail('setN')"); await wait(30); };
    await thang(); await k2("cloneSet('setN')"); await wait(30);
    if (k2d.getElementById("cl-title")?.value !== "Bộ NDT (bản sao)") return "bấm không mở hộp: " + toastK2();
    if (k2d.getElementById("cl-group").value !== "g1") loi.push("thư mục " + k2d.getElementById("cl-group").value);
    const cuoi = Math.max(...DB.vocab_sets.filter(s => s.group_id === "g1").map(s => s.sort_order)); await k2("doCloneSet('setN')"); await wait(30);
    const sao = DB.vocab_sets.find(s => s.title === "Bộ NDT (bản sao)"); if (sao?.sort_order !== cuoi + 1) loi.push(`bản sao thứ ${sao?.sort_order}, đúng là ${cuoi + 1}`);
    await thang(); xoaToast(); await khiHong(LOI_DOC, ["vocab_sets"], () => k2("cloneSet('setN')"));
    if (k2d.getElementById("cl-title") || !/Chưa tải được danh sách bộ/.test(toastK2())) loi.push("đọc hụt: " + toastK2());
    return xetLoi(loi);
  }));
  await check("D1 X2: đang sắp em theo kiểu khác mà kéo trong lớp → không ghi, em đứng yên, báo phải làm gì; về 'Thứ tự đã xếp' thì kéo được; thả lên lớp khác vẫn chạy", () => voiKhoK2(async () => {
    const loi = []; DB.students.push({ id: "sX3", display_name: "Trần Ánh", username: "x3", class_id: "c1", is_active: true, sort_order: 9 }); DB.classes.push({ id: "cD", name: "Lớp D", sort_order: 95, level: null });
    DB.students.filter(s => s.class_id === "c1").forEach((s, i) => { s.sort_order = i; });
    const kho = () => DB.students.map(s => s.id + s.class_id + s.sort_order).join(), man = () => [...k2d.querySelectorAll('.cls-tbody[data-class="c1"] [data-stu]')].map(x => x.dataset.stu).join();
    const keo = async dich => { k2(`(() => { const b = document.querySelector('.cls-tbody[data-class="c1"]'), ds = b.querySelectorAll("[data-stu]"), e = { ...${KEO_D1}, clientY: 0 };
      dragStartStudent(e, ds[ds.length - 1]); ${dich === "dòng" ? "allowDrop({ ...e, currentTarget: ds[0] }); window._vachX = !!document.querySelector('.drop-line-row'); dropOnStudent(e, ds[0])" : "allowDropBody({ ...e, currentTarget: b }); window._vachX = !!document.querySelector('.drop-line-row'); dropOnStudentBody(e, b)"}; })()`); await choKeo(); };
    try {
      k2("bustQueryCache()"); await k2("doiSapXepHS('name')"); const k0 = kho(), m0 = man();
      if (m0 === "s1,s2,sX3") return "dựng sai cảnh: kiểu A → Z trùng thứ tự đã xếp";
      for (const dich of ["dòng", "khoảng trống"]) { xoaToast(); await keo(dich);
        if (kho() !== k0) { loi.push(`thả lên ${dich}: thứ tự tạm bị ghi vào kho`); break; }
        if (man() !== m0) loi.push(`thả lên ${dich}: màn đổi`); if (k2("_vachX")) loi.push(`thả lên ${dich}: vẫn hiện vạch như thả được`);
        if (!/Thứ tự đã xếp/.test(toastK2())) loi.push(`thả lên ${dich} báo: ${toastK2()}`); }
      await k2("chuyenMotEm('sX3', 'cD')"); if (DB.students.find(s => s.id === "sX3").class_id !== "cD") loi.push("sang lớp khác không chạy");
      DB.students.find(s => s.id === "sX3").class_id = "c1"; k2("bustQueryCache()"); await k2("doiSapXepHS('tu')"); const k1 = kho(); await keo("dòng"); if (kho() === k1) loi.push("về 'Thứ tự đã xếp' mà kéo không ăn");
    } finally { k2("bustQueryCache()"); await k2("doiSapXepHS('tu')"); if (DB.student_class_history) DB.student_class_history.length = 0; }
    return xetLoi(loi);
  }));

  await check("D1 R4: ẩn hết rồi em nặng thêm (im ắng 5 → 19 ngày, quá hạn 3 → 30 từ) → em hiện lại ở CẢ chuông lẫn Việc cần làm, chỉ em ấy; giữ nguyên hay thêm một ngày (§4.5e) thì vẫn ẩn", () => voiKhoK2(async () => {
    const loi = [], cuBat = RPC_BAT, cuVer = RPC_VER; RPC_BAT = true; RPC_VER = 27;
    try {
      k2("localStorage.removeItem(NOTI_STORE)"); DB.srs_states.length = DB.question_attempts.length = DB.study_sessions.length = DB.vocab_set_assignments.length = 0;
      const luot = (sid, n) => ({ id: "qr" + sid, student_id: sid, word_id: "w1", question_id: null, exercise_kind: "cloze_mc", result: "correct", is_first_of_day: true, answered_at: iso(-n) });
      DB.students.push({ id: "sIm", display_name: "Em Im", username: "rim", class_id: "c1", is_active: true, sort_order: 80 }, { id: "sNo", display_name: "Em Nợ", username: "rno", class_id: "c1", is_active: true, sort_order: 81 });
      DB.question_attempts.push(luot("sIm", 5), luot("sNo", 0));
      const no = n => { for (let i = DB.srs_states.length; i < n; i++) { DB.vocab_words.push({ id: "rw" + i, term: "rno" + i, phonetic: null, set_id: "set1", created_at: iso(-60) });
        DB.srs_states.push({ id: "rr" + i, student_id: "sNo", word_id: "rw" + i, stage: 2, correct_days: 1, lapses: 0, is_retired: false, self_retired: false, auto_qua_han: false, recover_stage: null, next_review_date: ds(-9), last_result_date: ds(-20) }); } };
      no(3);
      const tai = async () => { k2("bustQueryCache()"); await k2("loadNotifications()"); };
      const co = () => { const v = [...k2d.querySelectorAll("#action-center details.ac-class")].map(chuNDT).join(); return { im: [k2("_notis.some(n => /Em Im/.test(n.html))"), v.includes("Em Im")].join(), no: [k2("_notis.some(n => n.key === 'longov|sNo')"), v.includes("Em Nợ")].join() }; };
      const an = async () => { const p = k2("markAllNotisDone()"); await bamHopK2("[data-yes]"); await p; };
      const xem = (canh, im, no) => { const r = co(); if (r.im !== im + "," + im || r.no !== no + "," + no) loi.push(`${canh}: [chuông, Việc cần làm] em im ắng ${r.im}, em nợ ${r.no}`); };
      await tai(); xem("lúc đầu", true, true); if (loi.length) return "dựng sai cảnh: " + loi;
      await an(); await tai(); xem("giữ nguyên", false, false);
      DB.question_attempts.find(a => a.id === "qrsIm").answered_at = iso(-6); await tai(); xem("im ắng 5 → 6 ngày", false, false);
      DB.question_attempts.find(a => a.id === "qrsIm").answered_at = iso(-19); await tai(); xem("im ắng 5 → 19 ngày", true, false);
      await an(); await tai(); xem("ẩn lần hai", false, false);
      no(30); await tai(); xem("quá hạn 3 → 30 từ", false, true);
      k2("localStorage.removeItem(NOTI_STORE)"); return xetLoi(loi);
    } finally { RPC_BAT = cuBat; RPC_VER = cuVer; }
  }));

  // Sau lượt người dùng thử vai thầy (docs/ra-soat/2026-12-25-nguoi-dung-thu-d1-thay.md)
  await check("D1 U1: giao nhiều bộ có hạn chung — chỗ đã giao mà chưa có hạn thì được đặt hạn, đã có hạn khác thì giữ nguyên và lời báo nói rõ; không điền hạn thì không đụng hạn cũ", () => voiKhoK2(async () => {
    const loi = []; DB.vocab_set_assignments.length = 0; boNDT(true); const h = ds(3), rieng = ds(9);
    const giao = (set_id, deadline) => DB.vocab_set_assignments.push({ id: "u1" + set_id, set_id, class_id: "c1", student_id: null, deadline, deadline_done: false }), han = s => DB.vocab_set_assignments.filter(a => a.set_id === s).map(a => a.deadline).join();
    giao("set1", null); giao("set2", rieng);
    const lam = async d => { k2("bustQueryCache()"); await k2("loadSets()"); k2("selectedSets.clear(); ['set1','set2','setN'].forEach(x => selectedSets.add(x)); bulkAssignSets()"); [...k2d.querySelectorAll("#ba-targets input")].forEach(o => { o.checked = o.value === "c:c1"; }); datO({ "ba-deadline": d }); xoaToast(); { const p = k2("doBulkAssign()"); await bamHopK2("[data-yes]"); await p; } await wait(30); return toastK2(); };
    let bao = await lam(h);
    if (han("set1") !== h) loi.push("bộ giao trước, chưa hạn: " + han("set1")); if (han("set2") !== rieng) loi.push("bộ có hạn riêng thành " + han("set2")); if (han("setN") !== h) loi.push("bộ giao mới: " + han("setN"));
    if (!/1 bộ đã có hạn riêng, giữ nguyên/.test(bao) || !/đặt hạn .*1 bộ|1 bộ .*đặt hạn/.test(bao)) loi.push("báo: " + bao);
    bao = await lam(""); if (han("set1") !== h || han("set2") !== rieng) loi.push("không điền hạn mà hạn cũ đổi"); if (!/3 bộ .*từ trước/.test(bao) || /^Đã giao 3 bộ/.test(bao)) loi.push("không giao gì thêm mà báo: " + bao);
    DB.vocab_set_assignments.find(a => a.set_id === "set1").deadline = null; await khiHong(LOI_GHI, ["vocab_set_assignments"], async () => { bao = await lam(h); }, { chi: "update" }); if (!/[Cc]hưa đặt được hạn/.test(bao)) loi.push("đặt hạn hụt báo: " + bao);
    k2("closeModal(); selectedSets.clear()"); return xetLoi(loi);
  }));
  await check("D1 U2: mất mạng — không dải báo nào của trang thầy còn chữ máy (TypeError / Failed to fetch)", () => voiKhoK2(async () => {
    const loi = [], bang = ["students", "classes", "vocab_sets", "vocab_set_groups", "vocab_set_assignments", "vocab_words", "question_attempts", "study_sessions", "app_config"];
    await k2("openSetDetail('set1')"); await wait(30);
    await khiHong(LOI_DOC, bang, async () => { for (const h of ["loadClasses()", "loadSets()", "loadOverview()", "loadProgressData()", "loadBank()", "openSetDetail('set1')", "renderWords()", "loadSrsConfig()", "loadNotifications()"]) { k2("bustQueryCache(); pgStat = {}"); try { await k2(h); } catch (e) { loi.push(h + " nổ"); } } await wait(30); });
    const o = [...k2d.querySelectorAll("#bang-canh-bao .cb-txt")].map(chuNDT); if (o.length < 7) loi.push("dựng sai cảnh: " + o.length + " dải báo");
    o.filter(c => /TypeError|Failed to fetch/.test(c)).forEach(c => loi.push(c.slice(-70))); if (!o.some(c => /mất kết nối mạng/.test(c))) loi.push("không nói mất mạng");
    k2d.getElementById("bang-canh-bao")?.remove(); k2("V3_CONFIG = null; bustQueryCache()"); return xetLoi(loi);
  }));
  await check("D1 U5: xoá học sinh lúc mạng chậm → 'Đang xóa…' ngay, xong thì 'Đã xóa…' kèm tên", () => voiKhoK2(async () => {
    k2("bustQueryCache()"); await k2("loadClasses()"); const ten = DB.students.find(s => s.id === "s2").display_name;
    const bao = await gomBao(() => ghiCham("students", 200, async () => { const p = k2("delStudent('s2')"); await bamHopK2(".btn-red"); await wait(40); k2("_bao").push("—"); await p; }));
    const i = bao.indexOf("—"); return bao.slice(0, i).some(b => b.includes("Đang xóa") && b.includes(ten)) && bao.slice(i).some(b => b.includes("Đã xóa") && b.includes(ten)) ? true : JSON.stringify(bao);
  }));
  await check("D1 U6: kéo em trong một lớp → chỉ ghi lớp ấy; ghi hụt thì lời báo đếm đúng số em của lớp đó", () => voiKhoK2(async () => {
    const loi = []; DB.classes.push({ id: "cD", name: "Lớp D", sort_order: 95, level: null }); DB.students.push({ id: "u6a", display_name: "U6 A", username: "u6a", class_id: "cD", is_active: true, sort_order: 0 }, { id: "u6b", display_name: "U6 B", username: "u6b", class_id: "cD", is_active: true, sort_order: 1 });
    DB.students.filter(s => s.class_id === "c1").forEach((s, i) => { s.sort_order = i; }); k2("bustQueryCache()"); await k2("loadClasses()"); k2("chonLop('cD')");
    const khac = () => DB.students.filter(s => s.class_id !== "cD").map(s => s.id + s.sort_order).join(), k0 = khac();
    const keo = async () => { k2(`(() => { const ds = document.querySelectorAll('.cls-tbody[data-class="cD"] [data-stu]'); dragStartStudent(${KEO_D1}, ds[1]); ds[0].before(_vach(true)); dropOnStudent(${KEO_D1}, ds[0]); })()`); await choKeo(); };
    const bao = await gomBao(() => khiHong(LOI_GHI, ["students"], keo)); if (bao.length !== 1 || !/2 em/.test(bao[0]) || !/Lớp D/.test(bao[0]) || /\d\/\d/.test(bao[0])) loi.push("báo: " + JSON.stringify(bao));
    await keo(); if (DB.students.find(s => s.id === "u6b").sort_order >= DB.students.find(s => s.id === "u6a").sort_order) loi.push("kéo khi có mạng không lưu"); if (khac() !== k0) loi.push("ghi cả em lớp khác");
    return xetLoi(loi);
  }));
  await check("D1 U7: Dời hạn — ngày đã qua thì hộp còn mở, lỗi ngay dưới ô; mạng chậm thì 'Đang lưu…', nút khoá, xong thì dòng trễ hạn mất ngay; ghi hụt thì hộp còn mở", () => voiKhoK2(async () => {
    const loi = []; DB.vocab_set_assignments.length = 0; boNDT(true); DB.vocab_set_assignments.push({ id: "aU7", set_id: "setN", class_id: "c1", student_id: null, deadline: ds(-3), deadline_done: false }); k2("bustQueryCache(); localStorage.removeItem(NOTI_STORE)"); await k2("loadNotifications()");
    const hop = () => k2d.querySelector("[data-dlg]"), o = () => k2d.getElementById("dlg-input"), luu = () => hop().querySelector("[data-yes]"), dong = () => k2("_notis.some(n => n.key === 'dl|aU7')") || /Bộ NDT.*trễ hạn/.test(chuNDT(k2d.getElementById("action-center")));
    if (!dong()) return "dựng sai cảnh"; const p = k2("acExtend('aU7')"); await wait(40);
    o().value = ds(-5); luu().click(); await wait(40); if (!hop()) return "ngày đã qua: hộp đóng luôn";
    if (!/hôm nay trở đi/.test(o().nextElementSibling?.textContent || "") || o().getAttribute("aria-invalid") !== "true") loi.push("không có lỗi ngay dưới ô");
    o().value = ds(6); await khiHong(LOI_GHI, ["vocab_set_assignments"], async () => { luu().click(); await wait(40); }); if (!hop() || !/mất kết nối mạng/i.test(hop().textContent) || luu().disabled) loi.push("ghi hụt: " + (hop() ? chuNDT(hop()) : "hộp đóng"));
    if (hop()) await ghiCham("vocab_set_assignments", 150, () => mangLech("study_sessions", c => /current_index/.test(c), 400, async () => { luu().click(); luu().click(); await wait(50); if (!hop() || !/Đang lưu/.test(luu().textContent) || !luu().disabled) loi.push("đang lưu mà nút: " + (hop() ? chuNDT(luu()) : "hộp đóng")); await wait(170); if (hop()) loi.push("lưu xong hộp không đóng"); if (dong()) loi.push("lưu xong dòng trễ hạn vẫn còn"); await p; await wait(420); }));
    if (DB.vocab_set_assignments[0].deadline !== ds(6)) loi.push("kho: " + DB.vocab_set_assignments[0].deadline); return xetLoi(loi);
  }));
  await check("D1 U8: duyệt xong mà lượt đọc lại còn chậm → việc xin nghỉ mất NGAY ở chuông và Việc cần làm (duyệt cả em, duyệt từng từ, không cho nghỉ)", () => voiKhoK2(async () => {
    const loi = [], con = () => [k2("_notis.some(n => n.key === 'self|s1')"), [...k2d.querySelectorAll("#action-center .ac-row")].some(r => /xin nghỉ/.test(r.textContent) && r.querySelector('[onclick*="acApproveAll(\'s1\')"]'))].join();
    for (const [ten, ham] of [["duyệt cả em", "acApproveAll('s1')"], ["duyệt từng từ", "approveSelfRetire(cur.rows.find(r => laChoDuyet(r._srs)).id)"], ["không cho nghỉ", "rejectSelfRetire(cur.rows.find(r => laChoDuyet(r._srs)).id)"]]) {
      Object.assign(DB.srs_states.find(r => r.student_id === "s1"), { self_retired: true, is_retired: false }); k2("bustQueryCache(); localStorage.removeItem(NOTI_STORE)"); await k2("loadNotifications()"); await k2("openStudentProgress('s1')");
      if (con() !== "true,true") { loi.push(ten + ": dựng sai cảnh " + con()); continue; }
      await mangLech("study_sessions", c => /current_index/.test(c), 250, async () => { await k2(ham); await wait(20); if (con() !== "false,false") loi.push(`${ten}: còn ở [chuông, Việc cần làm] ${con()}`); await wait(280); });
      if (con() !== "false,false") loi.push(ten + ": đọc lại xong lại hiện");
    }
    return xetLoi(loi);
  }));
  await check("D1 U9: Nhập hàng loạt / Lưu câu đang chạy → không hiện khung 'còn dở'; hỏng thật thì hiện; bấm đúp chạy một lần; 'bộ đã có đủ' ghi một lần", () => voiKhoK2(async () => {
    const loi = [], so = id => k2d.getElementById(id).textContent; boNDT(true); await k2("openSetDetail('setN')"); await wait(30); k2("localStorage.removeItem('pisa_so_nhap_tu'); window._fp = fillPhonetics; fillPhonetics = async () => {}");
    const dan = "uchinx | noun | chín\numuoix | noun | mười";
    try {
      datO({ "bulk-input": dan }); let thay = false;
      await mangLech("vocab_words", () => true, 90, async () => { const p = Promise.all([k2("bulkImport()"), k2("bulkImport()")]); for (let i = 0; i < 30; i++) { await wait(10); if (/còn dở/.test(so("bulk-so"))) thay = true; } await p; });
      if (thay) loi.push("đang nhập mà hiện 'còn dở'"); if (DB.vocab_words.filter(w => w.set_id === "setN").length !== 5) loi.push("kho " + DB.vocab_words.filter(w => w.set_id === "setN").length + " từ"); if (/còn dở/.test(so("bulk-so"))) loi.push("nhập xong khung còn đó");
      datO({ "bulk-input": dan }); const p = k2("bulkImport()"); await bamHopK2("[data-yes]"); await p; const hang = k2d.querySelector("#bulk-preview tbody tr"); if ((chuNDT(hang).match(/bộ đã có đủ/g) || []).length !== 1) loi.push("dòng: " + chuNDT(hang));
      datO({ "bulk-input": "uhongx | noun | hỏng" }); await khiHong(LOI_GHI, ["vocab_words"], () => k2("bulkImport()")); if (!/còn dở/.test(so("bulk-so"))) loi.push("hỏng thật mà không hiện khung"); if (/TypeError/.test(k2d.getElementById("bulk-preview").textContent)) loi.push("chữ máy ở bảng kết quả");
      k2("soBo()");
    } finally { k2("fillPhonetics = window._fp; localStorage.removeItem('pisa_so_nhap_tu')"); datO({ "bulk-input": "" }); k2d.getElementById("bulk-preview").innerHTML = ""; }
    await k2(`(async () => { showTab("bank", { noLoad: true }); await loadBank(); document.getElementById("bk-set").value = "setN"; await bankRender(); document.getElementById("bk-input").value = Array.from({ length: 60 }, (_, i) => "Câu **adaptx** số " + i + ".").join("\\n"); bankPreview(); })()`);
    let thay = false; await mangLech("questions", () => true, 60, async () => { const p = k2("bankSave()"); for (let i = 0; i < 25; i++) { await wait(10); if (/còn dở/.test(so("bk-so"))) thay = true; } await p; }); if (thay) loi.push("đang lưu câu mà hiện 'còn dở'");
    return xetLoi(loi);
  }));
  await check("D1 U10: hộp Thêm lớp không ghi 'theo lớp'; dòng 'Kết quả phân tích' đếm lại sau khi lưu", () => voiKhoK2(async () => {
    const loi = []; await k2("popThemLop()"); if (/theo lớp/.test(k2d.getElementById("cls-level").textContent)) loi.push("Thêm lớp: " + k2d.getElementById("cls-level").options[0].textContent); k2("closeModal()");
    await k2("popThemHocSinh()"); if (!/theo lớp/.test(k2d.getElementById("st-level").options[0].textContent)) loi.push("Thêm học sinh mất 'theo lớp'"); k2("closeModal()"); boNDT(true);
    await k2(`(async () => { showTab("bank", { noLoad: true }); await loadBank(); document.getElementById("bk-set").value = "setN"; await bankRender(); document.getElementById("bk-input").value = "Ta **adaptx** một.\\nTa **adaptx** hai.\\nQuả **banana** chín."; bankPreview(); })()`);
    const tom = () => chuNDT(k2d.querySelector("#bk-preview p")); if (!/Hợp lệ: 2/.test(tom())) loi.push("lúc phân tích: " + tom()); await k2("bankSave()");
    if (/Hợp lệ/.test(tom()) || !/không thuộc bộ: 1/.test(tom())) loi.push("sau khi lưu: " + tom());
    k2(`document.getElementById("bk-input").value = ""; document.getElementById("bk-preview").innerHTML = ""`); return xetLoi(loi);
  }));
  // ---- hết D1-T ----

  // ---- D2-T: ĐỢT 2 SAU RÀ SOÁT 25/12 — trang thầy, số khớp nhau (docs/superpowers/plans/2026-12-25-dot-2-so-khop.md) ----
  // Kho đang ở bản nào: 26 = chưa chạy V27 (Cài đặt nhắc cập nhật kho, D3 B18), 27 = đủ file.
  const khoBan = async (ver, fn) => {
    const cu = { RPC_BAT, RPC_VER, V21_BAT, V22_BAT, V23_BAT, V27_BAT };
    RPC_BAT = V21_BAT = V22_BAT = V23_BAT = true; RPC_VER = ver; V27_BAT = ver >= 27;
    const quen = () => k2("for (const k in _coHamTomTat) delete _coHamTomTat[k]; bustQueryCache()"); quen();
    try { return await fn(); } finally { ({ RPC_BAT, RPC_VER, V21_BAT, V22_BAT, V23_BAT, V27_BAT } = cu); quen(); }
  };
  // Như vừa mở trang: chuông chưa tính lần nào. Chạy đúng lời gọi của đoạn khởi động.
  const moTrangThay = async () => { k2("closeBell(); closeModal(); _notiDu = false; _notis = _notisAll = []; bustQueryCache(); pgStat = {}; localStorage.removeItem(NOTI_STORE); showTab('overview')"); await wait(60); await k2("loadNotifications()"); };
  const soChuong = () => k2d.getElementById("bell-count").textContent.trim();
  const dongViec = () => [...k2d.querySelectorAll("#action-center > .ac-row, #action-center > details, #action-center > div")];
  const conTrongChuong = () => +(chuNDT(k2d.querySelector("#action-center .viec-them")).match(/Còn (\d+)/) || [0, 0])[1];
  const themEm = (id, ten, o = {}) => DB.students.push({ id, display_name: ten, username: id, class_id: "c1", is_active: true, sort_order: 80, ...o });
  const themLuot = (sid, n, o = {}) => DB.question_attempts.push({ id: "d2" + sid + n + DB.question_attempts.length, student_id: sid, session_id: "d2", word_id: "w1", question_id: null, exercise_kind: "cloze_mc", result: "correct", is_first_of_day: true, answered_at: iso(-n), ...o });
  const themTuEm = (sid, i, o = {}, set = "set1") => { const id = "d2w" + sid + i; DB.vocab_words.push({ id, term: "tu" + sid + i, phonetic: null, set_id: set, created_at: iso(-60) });
    DB.srs_states.push({ id: "d2r" + sid + i, student_id: sid, word_id: id, stage: 2, correct_days: 1, lapses: 0, is_retired: false, self_retired: false, auto_qua_han: false, recover_stage: null, next_review_date: ds(5), last_result_date: ds(-5), ...o }); return id; };

  // Nhiều ngày: `await sang(n)` = cả kho giả lẫn trang thầy bước sang ngày thứ n (web không đóng, qua 0 giờ), đọc lại từ đầu.
  const voiNgayGia = async fn => {
    const { lopNgay } = require("./kich-ban-ngay.js"), RD = Date, WD = K2.win.Date; let lech = 0;
    globalThis.Date = lopNgay(RD, () => lech); k2(`window.Date = (${lopNgay})(Date, () => window._lechNgay || 0)`);
    try { return await fn(async n => { lech = n * 864e5; k2(`window._lechNgay = ${lech}; bustQueryCache(); pgStat = {}`); }); }
    finally { globalThis.Date = RD; K2.win.Date = WD; k2("window._lechNgay = 0; localStorage.removeItem(NOTI_STORE)"); }
  };

  // T1 · chuông và Việc cần làm
  for (const ver of [26, 27])
    await check(`D2 A33: kho v${ver} — số chuông lúc mở trang = lúc bấm mở = số việc ở Tổng quan + "còn N trong chuông"; mở chuông không đổi việc; hộp 'Ẩn hết' nói đúng số`, () => voiKhoK2(() => khoBan(ver, async () => {
      const loi = []; boNDT(false); DB.vocab_set_assignments.push({ id: "aA33", set_id: "setN", class_id: "c1", student_id: null, deadline: ds(2), deadline_done: false });
      themEm("a33a", "Em Nợ"); themLuot("a33a", 0); for (let i = 0; i < 4; i++) themTuEm("a33a", i, { next_review_date: ds(-9) });
      Object.assign(DB.srs_states.find(r => r.id === "r2"), { self_retired: true });
      await moTrangThay();
      const so0 = soChuong(), viec0 = dongViec().map(chuNDT).join("|");
      if (!k2("_notisAll.some(n => /^(noq|lowq)\\|/.test(n.key))") && so0 === String(k2("_notis.length")) && so0 < 5) loi.push("dựng sai cảnh: chuông " + so0);
      const khop = canh => { const n = dongViec().length, con = conTrongChuong(), ch = +soChuong(), nhan = +(chuNDT(k2d.getElementById("ac-sum")).match(/\d+/) || [])[0];
        if (n + con !== ch) loi.push(`${canh}: Việc cần làm ${n} + còn ${con} ≠ chuông ${ch}`); if (nhan !== n) loi.push(`${canh}: tiêu đề ghi ${nhan}, có ${n} dòng`);
        if (k2d.querySelectorAll("#bell-body .noti").length !== ch) loi.push(`${canh}: chuông ghi ${ch}, có ${k2d.querySelectorAll("#bell-body .noti").length} dòng`); };
      khop("lúc mở trang");
      k2("toggleBell()"); await wait(250);
      if (soChuong() !== so0) loi.push(`mở chuông: ${so0} → ${soChuong()}`); if (dongViec().map(chuNDT).join("|") !== viec0) loi.push("mở chuông xong 'Việc cần làm' đổi việc");
      khop("sau khi mở chuông");
      if (!k2("_notis.some(n => /^(noq|lowq)\\|/.test(n.key))")) loi.push("chuông không có việc 'hết câu'");
      const p = k2("markAllNotisDone()"), hop = await bamHopK2("[data-no]"); await p;
      const an = +(hop.match(/Ẩn (\d+)/) || [])[1];
      if (an !== +soChuong()) loi.push(`hộp: ẩn ${an}; chuông ${soChuong()}`);
      k2("notiDismiss(_notis.findIndex(n => /^lop\\|/.test(n.key)))"); khop("ẩn dòng của lớp"); if (+soChuong() !== +so0 - 1 || k2("viecDaAn().length") !== 1) loi.push(`ẩn dòng của lớp: chuông ${soChuong()}, đã ẩn ${k2("viecDaAn().length")}`);
      return xetLoi(loi);
    })));
  await check("D2 A33: nhịp 'hết câu' chưa về thì chuông ghi '…', KHÔNG ghi số thiếu rồi tự nhảy; Việc cần làm đã hiện và không đổi; nhịp ấy hỏng thì có băng báo, chuông vẫn có số", () => voiKhoK2(() => khoBan(26, async () => {
    const loi = [], coBang = () => !!k2d.querySelector('[data-cb="chuong-bao"]');
    k2("window._docSap = docSapHetCau; docSapHetCau = async c => { await new Promise(r => setTimeout(r, 300)); if (window._hongSap) throw new Error('TypeError: Failed to fetch'); return window._docSap(c); }");
    try {
      k2("closeBell(); _notiDu = false; _notis = _notisAll = []; document.getElementById('bell-count').textContent = ''"); const p = k2("loadNotifications()"); await wait(180);
      const giua = soChuong(), viec = dongViec().map(chuNDT).join("|"); if (!viec) loi.push("Việc cần làm phải chờ nhịp 'hết câu'"); if (giua !== "…") loi.push(`chưa đếm xong mà chuông ghi "${giua}"`);
      await p; if (!/^\d+$/.test(soChuong())) loi.push("xong rồi mà chuông ghi " + soChuong()); if (dongViec().map(chuNDT).join("|") !== viec) loi.push("Việc cần làm tự đổi việc");
      const n = soChuong(), q = k2("loadNotifications()"); await wait(180); if (soChuong() !== n) loi.push(`tính lại: chuông ${n} → ${soChuong()} giữa chừng`); await q;
      k2("window._hongSap = true; _notiDu = false"); await k2("loadNotifications()"); if (!coBang()) loi.push("nhịp 'hết câu' hỏng mà không báo"); if (!/^\d+$/.test(soChuong())) loi.push("hỏng: chuông ghi " + soChuong());
      k2("window._hongSap = false"); await k2("loadNotifications()"); if (coBang()) loi.push("có mạng lại mà băng còn");
    } finally { k2("docSapHetCau = window._docSap"); }
    return xetLoi(loi);
  })));

  // T2 · em nào được đếm
  await check("D2 B16: 'im ắng' MỘT ngưỡng 3 ngày ở chuông, Tổng quan, Lớp & HS, trang lớp, trang em, Tiến độ, báo cáo tuần; em mới tạo 'chưa học lần nào' mà không tính im ắng; tạo 3 ngày chưa học thì tính", () => voiKhoK2(async () => {
    const loi = []; DB.classes.push({ id: "cB", name: "Lớp B", sort_order: 90, level: null }); DB.study_sessions.length = 0;
    const o = { class_id: "cB" }; themEm("b2", "Em Hai", o); themEm("b3", "Em Ba", o); themEm("bm", "Em Mới", { ...o, created_at: iso(0) }); themEm("bc", "Em Cũ", { ...o, created_at: iso(-3) }); themLuot("b2", 2); themLuot("b3", 3);
    await moTrangThay(); await k2("loadOverview()"); await k2("loadClasses()"); await k2("loadProgressData()");
    const dung = "Em Ba,Em Cũ", ten = a => a.slice().sort().join();
    const xem = (noi, co) => { const r = ten(["Em Hai", "Em Ba", "Em Mới", "Em Cũ"].filter(co)); if (r !== dung) loi.push(`${noi}: ${r || "(không em nào)"}`); };
    const so = (noi, chu) => { if (!/\b1 em im ắng/.test(chu) || !/\b1 em chưa học lần nào/.test(chu)) loi.push(`${noi}: "${String(chu).slice(0, 110)}"`); };
    const lop = k2("(_notis.find(n => n.key === 'lop|cB') || {}).html") || ""; xem("chuông", t => lop.includes(t));
    xem("Việc cần làm", t => chuNDT(k2d.querySelector('#action-center details[data-key="ac:hs:cB"]')).includes(t));
    xem("Em cần nhắc hôm nay", t => k2("ovCache.nhac").some(x => x.ten === t)); xem("thẻ lớp", t => k2("_ac.students").some(x => x.s.display_name === t));
    const the = chuNDT(k2d.querySelector('#ov-lop [data-lop="cB"]')); if (!/2 em cần chú ý/.test(the)) loi.push("thẻ lớp Tổng quan: " + the);
    so("Lớp & HS › đầu lớp", chuNDT(k2d.querySelector('[data-class-wrap="cB"] .lop-dau'))); so("Lớp & HS › nút lớp", k2d.querySelector('#cls-chips [data-class-name="cB"]').closest("button").dataset.tip);
    k2("renderProgressClasses()"); so("Tiến độ › dòng lớp", [...k2d.querySelectorAll("#pg-class-list .rowlink")].map(chuNDT).find(t => /Lớp B/.test(t)));
    await k2("moDsHocSinh('im-ang')"); xem("bảng Im ắng từ 3 ngày", t => chuNDT(k2d.querySelector(".panel-truot")).includes(t)); k2("dongPanel()");
    k2("_quickKey = null; toggleQuick('remind')"); xem("Em cần nhắc học", t => chuNDT(k2d.getElementById("pg-quick-result")).includes(t)); k2("toggleQuick('remind')");
    await k2("openClassProgress('cB')"); const hang = t => [...k2d.querySelectorAll("#pgc-students .stu-row")].find(r => r.textContent.includes(t));
    xem("trang lớp, nhãn cần nhắc", t => /cần nhắc/.test(hang(t).textContent)); if (k2("(o => o.val + o.lab)(_actState['pgc-chart'].opts.oThem[0])") !== "1Em im ắng · 1 em chưa học lần nào") loi.push("trang lớp, ô Em im ắng: " + k2("_actState['pgc-chart'].opts.oThem[0].val"));
    if (!/chưa học lần nào/.test(hang("Em Mới").textContent)) loi.push("em mới tạo ghi: " + chuNDT(hang("Em Mới"))); if (hang("Em Mới").querySelector(".stu-last.red")) loi.push("em mới tạo tô đỏ");
    await k2("weeklyReport()"); const bc = k2d.getElementById("wr-text").value.split("Lớp B")[1].split("━━")[1]; xem("báo cáo tuần", t => (bc.match(/Cần nhắc học: .*/) || [""])[0].includes(t));
    const nguon = fs.readFileSync(path.join(APP, "admin.html"), "utf8").replace(/^\s*\/\/.*$/gm, ""); if (/≥ [57] ngày|từ [57] ngày/.test(nguon.replace(/quá hạn ôn từ 7 ngày/g, ""))) loi.push("còn chữ ngưỡng 5 / 7 ngày: " + nguon.match(/.{30}(≥ [57] ngày|từ [57] ngày)/)?.[0]);
    return xetLoi(loi);
  }));
  await check("D2 B16: em mới tạo qua từng ngày (0 → 4), rồi học, rồi nghỉ — im ắng đúng từ ngày thứ 3; đã ẩn thì chỉ hiện lại ở mốc 5 · 7", () => voiKhoK2(async () => {
    const loi = []; DB.classes.push({ id: "cB", name: "Lớp B", sort_order: 90, level: null }); const t0 = Date.now();
    themEm("bn", "Em Ngày", { class_id: "cB", created_at: new Date(t0).toISOString() }); await moTrangThay();
    const xem = async (sang, n) => { await sang(n); await k2("loadNotifications()"); await k2("loadProgressData()"); return { chuong: k2("_notis.some(n => n.key === 'lop|cB')"), pg: k2("pgImAng(pgStudents.find(s => s.id === 'bn'))") }; };
    await voiNgayGia(async sang0 => { const sang = n => xem(sang0, n);
      for (const [n, dung] of [[0, false], [1, false], [2, false], [3, true], [4, true]]) { const r = await sang(n); if (r.chuong !== dung || r.pg !== dung) loi.push(`tạo ${n} ngày: chuông ${r.chuong}, Tiến độ ${r.pg}`); }
      DB.question_attempts.push({ id: "bn1", student_id: "bn", word_id: "w1", question_id: null, exercise_kind: "cloze_mc", result: "correct", is_first_of_day: true, answered_at: new Date(t0 + 5 * 864e5).toISOString() });
      for (const [n, dung] of [[5, false], [7, false], [8, true]]) { const r = await sang(n); if (r.chuong !== dung || r.pg !== dung) loi.push(`học ngày 5, hôm nay ngày ${n}: chuông ${r.chuong}, Tiến độ ${r.pg}`); }
      k2("notiDismiss(_notis.findIndex(n => n.key === 'lop|cB'))");
      for (const [n, dung] of [[9, false], [10, true]]) { const r = await sang(n); if (r.chuong !== dung) loi.push(`ẩn lúc nghỉ 3 ngày, nay nghỉ ${n - 5} ngày: chuông ${r.chuong}`); }
    });
    return xetLoi(loi);
  }));
  await check("D2 A36: 'Em cần chú ý' không tính em chỉ có từ chờ duyệt / hết câu, số = số tên bấm ra; không lặp 'chưa học lần nào'; dòng lớp nói rõ đếm gì; em xin nghỉ có dòng Duyệt riêng", () => voiKhoK2(async () => {
    const loi = []; DB.classes.push({ id: "cB", name: "Lớp B", sort_order: 90, level: null }); const o = { class_id: "cB" };
    themEm("cx", "Em Xin", o); themLuot("cx", 0); themTuEm("cx", 0, { self_retired: true }); themTuEm("cx", 1, { self_retired: true }); themEm("ci", "Em Im", { ...o, created_at: iso(-20) }); themEm("cq", "Em Quên", o); themLuot("cq", 0); for (let i = 0; i < 3; i++) themTuEm("cq", i, { next_review_date: ds(-4) }); themEm("ck", "Em Khoẻ", o); themLuot("ck", 0);
    await moTrangThay(); await k2("loadOverview()");
    const oSo = +k2d.querySelectorAll("#ov-pulse .t-val")[1].textContent, ten = [...k2d.querySelectorAll("#action-center .ac-class .ac-list .ac-row b")].map(chuNDT);
    if (ten.includes("Em Xin")) loi.push("em chỉ có từ chờ duyệt vẫn bị đếm"); if (oSo !== ten.length) loi.push(`ô ghi ${oSo}, bấm ra ${ten.length} tên`); if (!["Em Im", "Em Quên"].every(t => ten.includes(t))) loi.push("thiếu em: " + ten);
    const d = k2d.querySelector('#action-center details[data-key="ac:hs:cB"]'), dau = chuNDT(d.querySelector("summary .ac-main")), im = chuNDT([...d.querySelectorAll(".ac-list .ac-row")].find(r => /Em Im/.test(r.textContent)));
    if ((im.match(/chưa học lần nào/g) || []).length !== 1) loi.push("dòng em: " + im); if (/không làm bài trên/.test(dau) || !/2\/4 em cần chú ý/.test(dau) || !/1 em chưa học lần nào/.test(dau) || !/1 em có từ quá hạn/.test(dau)) loi.push("dòng lớp: " + dau);
    const xin = dongViec().find(r => /Em Xin/.test(r.textContent)); if (!xin || ![...xin.querySelectorAll("button")].some(b => /Duyệt 2 từ/.test(b.textContent))) loi.push("em xin nghỉ không có dòng Duyệt");
    if (oSo > k2("ovCache.nhac.length")) loi.push(`ô ${oSo} em nhiều hơn danh sách Em cần nhắc ${k2("ovCache.nhac.length")}`);
    const bam = [...(xin?.querySelectorAll("button") || [])].find(b => /Duyệt 2 từ/.test(b.textContent)); bam?.click(); await wait(200); if (DB.srs_states.filter(r => r.student_id === "cx" && r.is_retired).length !== 2) loi.push("bấm Duyệt không ghi"); if (dongViec().some(r => /Em Xin/.test(r.textContent))) loi.push("duyệt xong dòng còn đó");
    return xetLoi(loi);
  }));
  await check("D2 A47: em đã khoá không được đếm ở nút lớp, trang lớp, Tiến độ; trang lớp số em = số dòng, em khoá xuống khu riêng, không có nhãn 'cần nhắc'", () => voiKhoK2(async () => {
    const loi = []; DB.classes.push({ id: "cB", name: "Lớp B", sort_order: 90, level: null }); const o = { class_id: "cB", created_at: iso(-20) };
    themEm("k1", "Em Học", o); themLuot("k1", 0); for (const i of [2, 3, 4]) themEm("k" + i, "Em Khoá " + i, { ...o, is_active: false });
    k2("bustQueryCache(); pgStat = {}"); await k2("loadClasses()"); await k2("loadProgress(true)");
    const nut = k2d.querySelector('#cls-chips [data-class-name="cB"]').closest("button"); if (chuNDT(nut.querySelector(".cc-so")) !== "1") loi.push("nút lớp ghi " + chuNDT(nut.querySelector(".cc-so"))); if (!/3 em đã khóa/.test(nut.dataset.tip)) loi.push("nút lớp không nói có em khoá: " + nut.dataset.tip);
    const dong = [...k2d.querySelectorAll("#pg-class-list .rowlink")].map(chuNDT).find(t => /Lớp B/.test(t)); if (!/1 học sinh · 3 đã khóa/.test(dong)) loi.push("Tiến độ: " + dong);
    await k2("openClassProgress('cB')"); const than = k2d.getElementById("pgc-students"), hang = [...than.querySelectorAll(".stu-row")], khu = than.querySelector("details.stu-khoa");
    const so = +chuNDT(k2d.querySelector("#pgc-tiles .t-val")), ngoai = hang.filter(r => !r.closest(".stu-khoa")).length; if (so !== 1 || ngoai !== 1) loi.push(`trang lớp ô Học sinh ${so}, danh sách ${ngoai} dòng`);
    if (!khu || !/3 em đã khóa/.test(khu.querySelector("summary").textContent) || khu.querySelectorAll(".stu-row").length !== 3) loi.push("không có khu em đã khoá"); if (hang.some(r => /Em Khoá/.test(r.textContent) && /cần nhắc/.test(r.textContent))) loi.push("em đã khoá còn nhãn 'cần nhắc'");
    return xetLoi(loi);
  }));
  await check("D2 A68: chưa làm câu nào thì ghi '—' (báo cáo tuần, ô số trang em, thẻ lớp); sắp 'Tỷ lệ đúng thấp' đưa từ chưa làm xuống cuối", () => voiKhoK2(async () => {
    const loi = []; DB.classes.push({ id: "cB", name: "Lớp B", sort_order: 90, level: null }); themEm("n1", "Em Chưa", { class_id: "cB" }); await moTrangThay(); await k2("loadOverview()"); await k2("weeklyReport()");
    const bc = k2d.getElementById("wr-text").value.split("Lớp B")[1].split("━━")[1]; if (/0% đúng/.test(bc) || !/Tuần này: chưa làm câu nào/.test(bc)) loi.push("báo cáo tuần:" + bc.split("\n")[1]); k2("closeModal()");
    if (!/— ?đúng tuần này/.test(chuNDT(k2d.querySelector('#ov-lop [data-lop="cB"]')))) loi.push("thẻ lớp: " + chuNDT(k2d.querySelector('#ov-lop [data-lop="cB"]')));
    await k2("openStudentProgress('n1')"); if (/\b0%/.test(chuNDT(k2d.getElementById("dt-tiles")))) loi.push("trang em: " + chuNDT(k2d.getElementById("dt-tiles")));
    themLuot("s1", 1, { word_id: "w2", result: "wrong" }); k2("bustQueryCache()"); await k2("openStudentProgress('s1')"); k2("resetDetailFilter(); cur.rows.forEach(r => { r._srs && (r._srs.self_retired = false); })"); const o = k2d.getElementById("dt-sort");
    for (const kieu of ["acc_asc", "acc_desc"]) { o.value = kieu; k2("renderDetail()"); const t = k2("cur._visible.map(id => { const a = cur.rows.find(r => r.id === id)._agg; return a.correct + a.wrong + a.skipped ? 'x' : '-'; }).join('')"); if (!/^x+-+$/.test(t)) loi.push(`${kieu}: ${t}`); }
    o.value = "abc"; return xetLoi(loi);
  }));

  await check("D2 A68: biểu đồ — chưa làm câu nào thì 'Tỷ lệ trả lời đúng' ghi '—' (trang một em, trang lớp của thầy, và trang của em); làm rồi mà sai hết vẫn ghi 0%", () => voiKhoK2(async () => {
    const loi = [], o = (d, id) => { const k = [...d.querySelectorAll(`#${id} .kpi`)].find(x => /Tỷ lệ trả lời đúng/.test(x.textContent)); return chuNDT(k?.querySelector(".k-val")); };
    DB.classes.push({ id: "cB", name: "Lớp B", sort_order: 90, level: null }); themEm("n1", "Em Chưa", { class_id: "cB" });
    const xem = async (canh, dung) => { k2("bustQueryCache(); pgStat = {}"); await k2("openClassProgress('cB')"); await wait(60); if (o(k2d, "pgc-chart") !== dung) loi.push(`${canh}, trang lớp: ${o(k2d, "pgc-chart")}`); await k2("openStudentProgress('n1')"); await wait(60); if (o(k2d, "dt-chart") !== dung) loi.push(`${canh}, trang một em: ${o(k2d, "dt-chart")}`);
      const E = loadPage("hoc-sinh.html", { id: "n1", display_name: "Em Chưa", class_id: "cB" }); await wait(300); await E.win.eval("showMyProgress()"); await wait(60); if (o(E.win.document, "pg-chart") !== dung) loi.push(`${canh}, trang của em: ${o(E.win.document, "pg-chart")}`); E.win.close(); };
    await xem("chưa làm câu nào", "—"); themLuot("n1", 0, { result: "wrong" }); await xem("làm 1 câu sai", "0%");
    return xetLoi(loi);
  }));

  // T3 · trang một em, giao thêm từ
  const oSoEm = () => Object.fromEntries([...k2d.querySelectorAll("#dt-tiles .tile:not(.o-nhip)")].map(t => [chuNDT(t.querySelector(".t-lab")), chuNDT(t.querySelector(".t-val")) + " · " + chuNDT(t.querySelector(".t-sub"))]));
  const docLaiEm = async sid => { k2("bustQueryCache(); pgStat = {}"); await k2(`openStudentProgress('${sid}')`); await wait(30); };
  const lamHangLoat = async (kind, ids) => { k2(`selected.clear(); ${JSON.stringify(ids)}.forEach(x => selected.add(x))`); const p = k2(`bulkAction('${kind}')`); await bamHopK2("[data-yes]"); await p; };
  await check("D2 A66: mọi thao tác trên từ ở trang một em (duyệt, không cho nghỉ, ôn hôm nay, hẹn ngày, cho nghỉ, cho học lại, về 0) → ô số đầu trang đổi NGAY, y như tải lại", () => voiKhoK2(async () => {
    const loi = []; themEm("t6", "Em Sáu"); themLuot("t6", 1); const w = [0, 1, 2, 3, 4, 5].map(i => themTuEm("t6", i, i < 2 ? { self_retired: true } : i === 2 ? { next_review_date: ds(-4) } : i === 5 ? { stage: 5, correct_days: 6 } : {})), wm = "d2wMoi"; DB.vocab_words.push({ id: wm, term: "tumoi", phonetic: null, set_id: "set1", created_at: iso(-60) });
    await docLaiEm("t6"); const lam = async (ten, fn, khac = true) => { const truoc = JSON.stringify(oSoEm()); await fn(); const ngay = JSON.stringify(oSoEm()); await docLaiEm("t6"); const that = JSON.stringify(oSoEm());
      if (ngay !== that) loi.push(`${ten}: ngay sau bấm ${ngay} · tải lại ${that}`); if (khac && that === truoc) loi.push(`dựng sai cảnh: ${ten} không đổi ô nào`); };
    await lam("Duyệt", () => k2(`approveSelfRetire('${w[0]}')`)); await lam("Không cho nghỉ", () => k2(`rejectSelfRetire('${w[1]}')`));
    await lam("Ôn hôm nay", () => lamHangLoat("today", [w[3], wm])); await lam("Hẹn ngày ôn", async () => { k2(`selected.clear(); selected.add('${w[2]}'); bulkSchedule()`); datO({ "sch-date": ds(6) }); await k2("doBulkSchedule()"); });
    await lam("Cho nghỉ", () => lamHangLoat("retire", [w[4]])); await lam("Cho học lại", () => k2(`khoiPhucTuDaBo('${w[4]}')`)); await lam("Đưa tiến độ về 0", () => lamHangLoat("reset", [w[5]]));
    return xetLoi(loi);
  }));
  // dòng gập (nhãn) + đầu phần mở (số chi tiết), không gồm dòng từ — NB4 26/12
  const dongBo = () => { const d = k2d.querySelector('#dt-body details[data-key="s:set1"]'); if (!d) return ""; d.open = true; k2(`dungBoDangMo(document.getElementById("dt-body"), document.querySelector('#dt-body details[data-key="s:set1"]'))`); return [".s-alert", ".bo-chi-tiet", ".bo-chi-tiet + .stat-line"].map(o => chuNDT(d.querySelector(o))).join(" · "); };
  await check("D2 A67: trang một em — số từ quá hạn ở ô đầu trang = dòng bộ = bộ lọc 'Quá hạn' = nhãn từng từ; từ chờ tới lượt ghi là chờ, không ghi quá hạn", () => voiKhoK2(async () => {
    const loi = []; DB.vocab_set_assignments.length = DB.study_sessions.length = 0; DB.vocab_set_assignments.push({ id: "a67", set_id: "set1", class_id: null, student_id: "t7", deadline: null, deadline_done: false }); themEm("t7", "Em Bảy"); themLuot("t7", 1);
    const w = themTuEm("t7", 0, { next_review_date: ds(-2) }); const nhan = () => chuNDT([...k2d.querySelectorAll("#dt-body .word-row")].find(r => r.textContent.includes("tut70"))?.querySelector(".w-state"));
    const xem = async (canh, dung) => { await docLaiEm("t7"); k2("resetDetailFilter()"); const o = parseInt(oSoEm()["Từ đã quá hạn"]), bo = dongBo(), quaHan = /quá hạn/.test(bo); k2d.getElementById("dt-status").value = "overdue"; k2("renderDetail()"); const loc = k2("cur._visible.length || 0"), l = k2d.querySelectorAll("#dt-body .word-row").length; k2d.getElementById("dt-status").value = ""; k2d.getElementById("dt-search").value = "tut70"; k2("renderDetail()"); const n = nhan(); k2("resetDetailFilter()");
      if (o !== dung || quaHan !== dung > 0 || l !== dung || /quá hạn/.test(n) !== dung > 0) loi.push(`${canh}: ô ${o} · dòng bộ "${bo}" · lọc ${l} từ · nhãn từ "${n}"`); return { bo, n }; };
    const a = await xem("em bỏ quên 2 ngày", 1); if (!/1 từ quá hạn/.test(a.bo) || !/1 quá hạn \(1 từ đã 2 ngày trở lên/.test(a.bo)) loi.push("dòng bộ: " + a.bo);
    for (const d of [1, 2, 3]) DB.study_sessions.push({ id: "f67" + d, student_id: "t7", kind: "flow", status: "completed", session_date: ds(-d) });
    const b = await xem("em giữ chuỗi cả 2 ngày", 0); if (!/1 chờ tới lượt/.test(b.bo) || !/chờ tới lượt/.test(b.n)) loi.push(`chờ tới lượt: dòng bộ "${b.bo}", từ "${b.n}"`);
    return xetLoi(loi);
  }));
  await check("D2 B20: 'Từ yếu' MỘT mốc — đang học, mức nhớ dưới 50% — ở Giao thêm từ, trang bộ và bản in; không còn 'tốt' khi có từ yếu; chữ ghi rõ mốc", () => voiKhoK2(async () => {
    const loi = []; DB.question_attempts.length = 0; themEm("t8", "Em Tám"); const pct = {}; const dat = [["t80", 2, 0], ["t81", 3, 0], ["t82", 4, 0], ["t83", 1, 0]];
    dat.forEach(([, stage, dung], i) => { const w = themTuEm("t8", i, { stage, auto_qua_han: i === 3 }); for (let k = 0; k < dung; k++) themLuot("t8", k + 1, { word_id: w }); });
    await docLaiEm("t8"); await k2("moPanelGiaoTu()"); const tab = k2("_giaoYeu.map(w => w.term + ':' + w._pct)"), muc = k2("cur.rows.filter(r => r._srs && laTuDangHoc(r._srs)).map(r => r.term + ':' + r._pct)"), yeu = muc.filter(x => +x.split(":")[1] < 50).sort();
    if (!yeu.length || yeu.length === muc.length || !muc.some(x => { const p = +x.split(":")[1]; return p >= 50 && p < 60; })) loi.push("dựng sai cảnh, cần có từ 50–59%: " + muc); if (tab.slice().sort().join() !== yeu.join()) loi.push(`tab yếu ${tab} · đúng là ${yeu}`);
    if (!/dưới 50%/.test(k2d.getElementById("panel-than").textContent)) loi.push("panel không ghi mốc 50%"); k2("dongPanel()");
    const inra = (await k2("duLieuBaoCao([cur.student], 7)"))[0].yeu.map(y => y.term + ":" + y.pct).sort(); if (inra.join() !== yeu.join()) loi.push("bản in: " + inra);
    DB.students.filter(s => s.id !== "t8").forEach(s => { s.is_active = false; }); k2("bustQueryCache(); pgStat = {}"); await k2("loadSetProgress(null)"); k2("openSetProgressDetail('set1')"); const weak = [...k2d.querySelectorAll("#psd-tiles .tile")].map(chuNDT).find(t => /cả lớp yếu/.test(t)); if (!weak.includes(String(yeu.length))) loi.push("trang bộ: " + weak);
    return xetLoi(loi);
  }));
  await check("D2 B22: Đưa tiến độ về 0 → mức nhớ 0% ngay và cả sau khi tải lại, kể cả từ đã lật thẻ; ghi hụt thì báo, không về 0 giả", () => voiKhoK2(async () => {
    const loi = []; themEm("t9", "Em Chín"); const w = themTuEm("t9", 0, { stage: 3 }), v = themTuEm("t9", 1, { stage: 3 }); for (const d of [1, 2]) themLuot("t9", d, { word_id: w }); for (const x of [w, v]) DB.flashcard_marks.push({ id: "fm" + x, student_id: "t9", word_id: x, self_rating: "normal" });
    const pct = x => { k2d.getElementById("dt-search").value = "tut9"; k2("renderDetail()"); const r = [...k2d.querySelectorAll("#dt-body .word-row")].find(q => q.innerHTML.includes(x)); return chuNDT(r.querySelector(".w-bac-bar")).match(/\d+%/)?.[0]; };
    await docLaiEm("t9"); const truoc = pct(w); if (!truoc || truoc === "0%") return "dựng sai cảnh: " + truoc;
    await khiHong(LOI_GHI, ["srs_states"], () => lamHangLoat("reset", [w])); if (pct(w) !== truoc || !/Chưa cập nhật được/.test(toastK2())) loi.push(`ghi hụt: ${pct(w)}, báo ${toastK2()}`);
    await lamHangLoat("reset", [w]); if (pct(w) !== "0%") loi.push("ngay sau khi bấm: " + pct(w)); await docLaiEm("t9"); if (pct(w) !== "0%") loi.push("tải lại: " + pct(w)); if (pct(v) !== truoc.replace(/\d+/, m => pct(v).match(/\d+/)[0]) || pct(v) === "0%") loi.push("từ khác bị đổi: " + pct(v));
    k2("resetDetailFilter()"); return xetLoi(loi);
  }));
  await check("D2 T3 nhiều ngày: em xin nghỉ → qua 0 giờ → thầy duyệt → bỏ ngày → về 0 → hẹn lại: mỗi bước Tổng quan, Tiến độ lớp, trang em, dòng bộ và chuông cùng số", () => voiKhoK2(async () => {
    const loi = []; DB.classes.push({ id: "cB", name: "Lớp B", sort_order: 90, level: null }); DB.vocab_set_assignments.length = DB.study_sessions.length = 0; DB.vocab_set_assignments.push({ id: "aNN", set_id: "set1", class_id: "cB", student_id: null, deadline: null, deadline_done: false });
    themEm("nn", "Em Nhiều", { class_id: "cB", created_at: iso(-20) }); themLuot("nn", 0); const w = [0, 1, 2, 3].map(i => themTuEm("nn", i, { next_review_date: ds(i) })), dong = i => DB.srs_states.find(r => r.word_id === w[i]);
    const cung = async (buoc, dung) => { await k2("loadNotifications()"); await k2("loadOverview()"); await k2("openClassProgress('cB')"); const lop = chuNDT(k2d.querySelector("#pgc-students .stu-row")); await k2("openStudentProgress('nn')"); await wait(20); k2("resetDetailFilter()");
      const o = oSoEm(), bo = dongBo(), n = re => +(String(bo).match(re) || [0, 0])[1], per = k2("ovCache.per.nn");
      const r = { "Tổng quan": [per.due, per.od], "trang em": [parseInt(o["Từ đến hạn ôn"]), parseInt(o["Từ đã quá hạn"])], "trang lớp": [+(lop.match(/(\d+) đến hạn/) || [0, per.due])[1], +(lop.match(/(\d+) quá hạn/) || [0, 0])[1]], "dòng bộ": [n(/(\d+) hôm nay/) + n(/(\d+) quá hạn/), n(/(\d+) quá hạn/)] };
      for (const [noi, so] of Object.entries(r)) if (so.join() !== dung.slice(0, 2).join()) loi.push(`${buoc}: ${noi} đến hạn/quá hạn ${so}, đúng là ${dung.slice(0, 2)}`);
      const cho = [k2("(_notis.find(n => n.key === 'self|nn')?.sig || 0)"), parseInt(o["Chờ duyệt"]) || 0, k2("pgOf('nn').pending")]; if (cho.some(x => x !== dung[2])) loi.push(`${buoc}: chờ duyệt ở chuông / trang em / Tiến độ ${cho}, đúng là ${dung[2]}`); };
    await voiNgayGia(async sang => {
      await sang(0); await cung("ngày 0", [1, 0, 0]); dong(0).self_retired = true; dong(1).self_retired = true; k2("bustQueryCache(); pgStat = {}"); await cung("em xin nghỉ 2 từ", [1, 0, 2]);
      await sang(1); await cung("qua 0 giờ", [2, 1, 2]); await k2(`approveSelfRetire('${w[0]}')`); await wait(60); await cung("thầy duyệt 1 từ", [1, 0, 1]); await k2(`rejectSelfRetire('${w[1]}')`); await wait(60); await cung("không cho nghỉ 1 từ", [1, 0, 0]);
      await sang(4); await cung("em bỏ 3 ngày", [3, 3, 0]); await lamHangLoat("reset", [w[1]]); await wait(30); await cung("về 0 một từ", [2, 2, 0]); await lamHangLoat("today", [w[1]]); await cung("ôn hôm nay từ vừa về 0", [3, 2, 0]);
    });
    return xetLoi(loi);
  }));

  // T4 · chữ dưới ô số, giao và công khai, ý 1–4 (ý 5: kiem-thu-mobile.js)
  await check("D2 B19: các cặp số trông như cãi nhau — số giữ nguyên, dòng chữ dưới ô nói rõ đếm gì", () => voiKhoK2(async () => {
    const loi = []; DB.srs_states.length = DB.question_attempts.length = 0; DB.students.filter(s => s.class_id !== "c1").forEach(s => { s.is_active = false; });
    for (let i = 0; i < 24; i++) themTuEm("s1", i, { stage: i ? 2 : 5, correct_days: i ? 1 : 3 }, "set1"); themLuot("s1", 1); k2("bustQueryCache(); pgStat = {}"); await k2("loadProgress(true)");
    const o = (id, ten) => { const t = [...k2d.querySelectorAll(`#${id} .tile`)].find(x => x.querySelector(".t-lab").textContent.includes(ten)); return [chuNDT(t?.querySelector(".t-val")), chuNDT(t?.querySelector(".t-sub"))]; };
    const thuoc = o("pg-alltiles", "Từ đã thuộc"); if (thuoc[0] !== "4%" || !/^1 trong 24 từ các em đang học/.test(thuoc[1])) loi.push("Tiến độ › Từ đã thuộc: " + thuoc);
    await k2("openClassProgress('c1')"); const hs = o("pgc-tiles", "Học sinh"); if (!/1 em làm ít nhất 1 câu trong 7 ngày/.test(hs[1])) loi.push("trang lớp › Học sinh: " + hs);
    DB.question_attempts.length = 0; k2("bustQueryCache(); pgStat = {}"); await k2("loadSetProgress(null)"); k2("openSetProgressDetail('set1')");
    const hoc = o("psd-tiles", "có người học"), dung = o("psd-tiles", "Tỷ lệ trả lời đúng"); if (!/lịch ôn của ít nhất 1 em/.test(hoc[1]) || !/^24\//.test(hoc[0])) loi.push("trang bộ › Từ đã có người học: " + hoc); if (dung[0] !== "—" || !/chưa em nào trả lời câu nào/.test(dung[1])) loi.push("trang bộ › Tỷ lệ đúng: " + dung);
    const tu = chuNDT([...k2d.querySelectorAll("#psd-words .word-row")].find(r => /tus13/.test(r.textContent))); if (!/1 em đang học/.test(tu) || /chưa em nào làm|chưa làm câu nào/.test(tu) || !/chưa em nào trả lời câu nào/.test(tu)) loi.push("dòng từ: " + tu);
    return xetLoi(loi);
  }));
  await check("D2 B23: giao ở chi tiết bộ, giao nhanh, giao nhiều bộ — cả ba KHÔNG đổi chế độ công khai (bộ công khai vẫn công khai, bộ giới hạn vẫn giới hạn); hộp giao nhiều bộ không hứa ngược", () => voiKhoK2(async () => {
    const loi = []; boNDT(true, true); DB.vocab_sets.push({ id: "setG", title: "Bộ Giới Hạn", group_id: "g1", is_published: false, sort_order: 99, description: "" }); DB.vocab_words.push({ id: "gw", term: "gioihan", phonetic: null, set_id: "setG", created_at: iso(-3) }); DB.word_senses.push({ id: "gd", word_id: "gw", part_of_speech: "noun", definition: "x", sort_order: 0 }); DB.questions.push({ id: "gq", word_id: "gw", sense_id: "gd", is_active: true, content: { sentence: "Câu **gioihan**." } });
    const cach = { "chi tiết bộ": async id => { await k2(`openSetDetail('${id}')`); await wait(40); datK2("sd-asg-class", "c1"); await k2("addAssignment()"); },
      "giao nhanh": async id => { await k2(`loadSets().then(() => quickAssign('${id}'))`); datK2("qa-class", "c1"); await k2(`qaAdd('${id}')`); },
      "giao nhiều bộ": async id => { await k2("loadSets()"); k2(`selectedSets.clear(); selectedSets.add('${id}'); bulkAssignSets()`); if (/chuyển về chế độ giới hạn/.test(k2d.getElementById("modal-root").textContent)) loi.push("hộp giao nhiều bộ còn ghi sẽ chuyển về giới hạn"); [...k2d.querySelectorAll("#ba-targets input")].forEach(o => { o.checked = o.value === "c:c1"; }); await k2("doBulkAssign()"); } };
    for (const [ten, giao] of Object.entries(cach)) for (const [id, pub] of [["setN", true], ["setG", false]]) { DB.vocab_set_assignments.length = 0; k2("closeModal(); bustQueryCache()"); await giao(id); await wait(30);
      if (DB.vocab_set_assignments.length !== 1) loi.push(`${ten}: không giao được (${toastK2()})`); if (DB.vocab_sets.find(s => s.id === id).is_published !== pub) loi.push(`${ten}: bộ ${pub ? "công khai thành giới hạn" : "giới hạn thành công khai"}`); }
    k2("selectedSets.clear()"); return xetLoi(loi);
  }));
  await check("D2 Y1: giao nhiều bộ mà có bộ chưa có câu / chưa có nghĩa → hỏi MỘT lần, kê tên đúng các bộ đó; 'Để sau' thì không giao gì, hộp còn nguyên; đủ hết thì không hỏi", () => voiKhoK2(async () => {
    const loi = []; DB.vocab_set_assignments.length = 0; boNDT(true); DB.vocab_sets.push({ id: "setT", title: "Bộ <Trống>", group_id: "g1", is_published: false, sort_order: 98, description: "" }, { id: "setK", title: "Bộ Thiếu Câu", group_id: "g1", is_published: false, sort_order: 99, description: "" }); DB.vocab_words.push({ id: "kw", term: "thieucau", phonetic: null, set_id: "setK", created_at: iso(-3) }); DB.word_senses.push({ id: "kd", word_id: "kw", part_of_speech: "noun", definition: "x", sort_order: 0 });
    const mo = async ids => { k2("closeModal(); bustQueryCache()"); await k2("loadSets()"); k2(`selectedSets.clear(); ${JSON.stringify(ids)}.forEach(x => selectedSets.add(x)); bulkAssignSets()`); [...k2d.querySelectorAll("#ba-targets input")].forEach(o => { o.checked = o.value === "c:c1"; }); };
    await mo(["setN", "setT", "setK"]); let p = k2("doBulkAssign()"), hop = await bamHopK2("[data-no]"); await p; if (!hop) return "không hỏi gì, giao luôn " + DB.vocab_set_assignments.length + " bộ";
    if (!/Bộ <Trống>/.test(hop) || !/Bộ Thiếu Câu/.test(hop) || /Bộ NDT/.test(hop) || !/chưa có câu hỏi nào/.test(hop) || !/chưa có từ nào/.test(hop)) loi.push("hộp ghi: " + hop.replace(/\s+/g, " "));
    if (DB.vocab_set_assignments.length) loi.push("'Để sau' mà vẫn giao"); if (!k2d.querySelector("#ba-targets input:checked")) loi.push("'Để sau' mà mất hộp / mất lớp đã chọn");
    p = k2("doBulkAssign()"); await bamHopK2("[data-yes]"); await p; if (k2d.querySelector("[data-dlg]")) loi.push("hỏi hai lần"); if (DB.vocab_set_assignments.length !== 3) loi.push("'Vẫn giao' mà kho có " + DB.vocab_set_assignments.length);
    DB.vocab_set_assignments.length = 0; await mo(["setN"]); p = k2("doBulkAssign()"); hop = await Promise.race([bamHopK2("[data-yes]"), p.then(() => null)]); await p; if (hop) loi.push("bộ đủ câu mà vẫn hỏi"); if (DB.vocab_set_assignments.length !== 1) loi.push("bộ đủ câu không giao được");
    DB.vocab_set_assignments.length = 0; await mo(["setN"]); await khiHong(LOI_DOC, ["vocab_words"], async () => { k2("bustQueryCache()"); await k2("doBulkAssign()"); }); if (DB.vocab_set_assignments.length || !/chưa giao gì/.test(toastK2())) loi.push("đọc hụt: " + toastK2());
    k2("selectedSets.clear()"); return xetLoi(loi);
  }));
  await check("D2 Y2: 'Lưu các câu hợp lệ' một lần bấm là lưu, kể cả chưa bấm Phân tích hoặc vừa sửa ô; câu lỗi ở lại; bấm đúp không trùng", () => voiKhoK2(async () => {
    const loi = []; boNDT(true); const cau = () => DB.questions.filter(q => /^nw/.test(q.word_id) && !/^nq/.test(q.id)).map(q => q.content.sentence).sort().join("|"), o = v => { k2d.getElementById("bk-input").value = v; };
    await k2(`(async () => { showTab("bank", { noLoad: true }); await loadBank(); document.getElementById("bk-set").value = "setN"; await bankRender(); })()`);
    o("Ta **adaptx** một.\nQuả **banana** chín."); await k2("bankSave()"); if (cau() !== "Ta adaptx một.") loi.push(`bấm một lần: kho có "${cau()}", báo ${toastK2()}`); if (k2d.getElementById("bk-input").value !== "Quả **banana** chín.") loi.push("câu lỗi không ở lại ô: " + k2d.getElementById("bk-input").value);
    o("Núi **arx** hai."); await Promise.all([k2("bankSave()"), k2("bankSave()")]); if (cau() !== "Núi arx hai.|Ta adaptx một.") loi.push("sửa ô rồi bấm đúp: " + cau());
    o(""); xoaToast(); await k2("bankSave()"); if (!toastK2()) loi.push("ô trống mà im lặng");
    k2(`document.getElementById("bk-input").value = ""; document.getElementById("bk-preview").innerHTML = ""`); return xetLoi(loi);
  }));
  await check("D2 Y3: chỉ nhắc 'chưa có câu' cho bộ em thấy được — chưa giao, không công khai thì không nhắc; giao xong là nhắc; công khai cũng nhắc", () => voiKhoK2(async () => {
    const loi = []; DB.vocab_set_assignments.length = 0; boNDT(false); const nhac = async () => { k2("bustQueryCache(); localStorage.removeItem(NOTI_STORE)"); await k2("loadNotifications()"); return [k2("_notis.some(n => n.key === 'emptyq|setN')"), dongViec().some(r => /Bộ NDT.*chưa có câu/.test(chuNDT(r)))].join(); };
    if (await nhac() !== "false,false") loi.push("chưa giao ai mà vẫn nhắc"); DB.vocab_set_assignments.push({ id: "aY3", set_id: "setN", class_id: null, student_id: "s1", deadline: null, deadline_done: false }); if (await nhac() !== "true,true") loi.push("đã giao một em mà không nhắc");
    DB.vocab_set_assignments.length = 0; DB.vocab_sets.find(s => s.id === "setN").is_published = true; if (await nhac() !== "true,true") loi.push("công khai mà không nhắc"); return xetLoi(loi);
  }));
  await check("D2 Y4: tiêu đề Thư mục chung nói đúng luật ai thấy bộ (getVisibleSets): em thấy khi được giao hoặc bộ công khai", () => voiKhoK2(async () => {
    k2("bustQueryCache()"); await k2("loadSets()"); const t = [...k2d.querySelectorAll("#sets-groups .khu-dau")].map(chuNDT).find(x => /Thư mục chung/.test(x)) || "";
    return /em chỉ thấy bộ được giao hoặc bộ công khai/.test(t) && !/công khai toàn trường/.test(t) ? true : t;
  }));

  // Soát mã sau khi gộp (25/12)
  await check("D2 R1: có từ tồn đọng → làm mới chuông nhiều lần (mở chuông, duyệt, đánh dấu xong) không lỗi, không băng báo, danh sách theo kho; hết tồn thì dòng ấy mất; ẩn được", () => voiKhoK2(async () => {
    const loi = []; DB.vocab_set_assignments.length = 0; themEm("r1", "Em Tồn"); themLuot("r1", 0); for (let i = 0; i < 80; i++) themTuEm("r1", i, { next_review_date: ds(-2) }); themTuEm("r1", 99, { self_retired: true });
    const bang = () => !!k2d.querySelector('[data-cb="chuong-bao"]'), dong = () => k2d.querySelectorAll("#ov-tondong").length, co = k => k2(`_notis.some(n => n.key === '${k}')`);
    await moTrangThay(); if (!k2("_tonDong.tongTu") || dong() !== 1 || !co("self|r1")) return "dựng sai cảnh: tồn " + k2("_tonDong.tongTu");
    k2("openBell()"); await wait(200); if (bang()) loi.push("mở chuông: băng báo đọc hụt"); k2("closeBell()");
    await k2("acApproveAll('r1')"); await k2("loadNotifications()"); if (bang()) loi.push("sau khi duyệt: băng báo"); if (co("self|r1")) loi.push("duyệt xong việc còn đó");
    DB.vocab_set_assignments.push({ id: "aR1", set_id: "set3", class_id: null, student_id: "r1", deadline: ds(-3), deadline_done: false }); k2("bustQueryCache()"); await k2("loadNotifications()"); if (!co("dl|aR1")) loi.push("danh sách không cập nhật việc mới"); await k2("acDeadlineDone('aR1')"); await k2("loadNotifications()"); if (bang() || co("dl|aR1")) loi.push("đánh dấu xong mà danh sách cũ");
    k2("notiDismiss(_notis.findIndex(n => n.key === 'tondong'))"); await k2("loadNotifications()"); if (dong()) loi.push("ẩn dòng tồn đọng rồi làm mới lại hiện"); k2("localStorage.removeItem(NOTI_STORE)");
    DB.srs_states.filter(r => r.student_id === "r1").forEach(r => { r.next_review_date = ds(5); }); k2("bustQueryCache()"); await k2("loadNotifications()"); if (bang() || dong()) loi.push("hết tồn mà dòng còn");
    return xetLoi(loi);
  }));
  await check("D2 R2: em rút lời xin nghỉ rồi thầy mới bấm Duyệt trên trang cũ → từ KHÔNG nghỉ, báo em đã rút, màn tải lại; duyệt cả em thì nói rõ duyệt mấy, rút mấy; bấm đúp không báo nhầm là em rút", () => voiKhoK2(async () => {
    const loi = []; themEm("r2", "Em Rút"); themLuot("r2", 1); const w = [0, 1, 2].map(i => themTuEm("r2", i, { self_retired: true })), kho = i => DB.srs_states.find(r => r.word_id === w[i]), rut = i => Object.assign(kho(i), { self_retired: false, is_retired: false });
    await moTrangThay(); await docLaiEm("r2"); rut(0); let bao = await gomBao(async () => { await k2(`approveSelfRetire('${w[0]}')`); await wait(150); });
    if (kho(0).is_retired) loi.push("em đã rút mà từ vẫn bị cho nghỉ"); if (!bao.some(b => /đã rút lời xin nghỉ/.test(b)) || bao.some(b => /Đã duyệt/.test(b))) loi.push("báo: " + JSON.stringify(bao));
    if (!/^2/.test(oSoEm()["Chờ duyệt"] || "")) loi.push("màn không tải lại: Chờ duyệt " + oSoEm()["Chờ duyệt"]); if (k2("_notis.find(n => n.key === 'self|r2')?.sig") !== 2) loi.push("chuông: " + k2("_notis.find(n => n.key === 'self|r2')?.sig"));
    bao = await gomBao(async () => { await Promise.all([k2(`approveSelfRetire('${w[1]}')`), k2(`approveSelfRetire('${w[1]}')`)]); await wait(100); }); if (!kho(1).is_retired || bao.filter(b => /Đã duyệt/.test(b)).length !== 1 || bao.some(b => /rút/.test(b))) loi.push("bấm đúp: " + JSON.stringify(bao));
    // duyệt cả em: rút TRƯỚC khi bấm, và rút xen giữa lúc web đọc danh sách với lúc ghi
    const duyetHet = async truoc => { [0, 1, 2].forEach(i => Object.assign(kho(i), { self_retired: true, is_retired: false })); k2("bustQueryCache()"); await k2("loadNotifications()"); return gomBao(async () => { await truoc(); }); };
    bao = await duyetHet(async () => { rut(0); await k2("acApproveAll('r2')"); await wait(80); }); if (kho(0).is_retired || !kho(1).is_retired || !bao.some(b => /Đã duyệt 2 từ/.test(b) && /rút 1 từ/.test(b))) loi.push("rút trước khi bấm: " + JSON.stringify(bao));
    bao = await duyetHet(async () => { const goc = sbMock.from; let doc = 0;   // danh sách chờ duyệt về tới web chậm 120 ms, em rút trong lúc ấy
      sbMock.from = t => { const q = goc.call(sbMock, t); if (t !== "srs_states" || doc++) return q; const th = q.then; q.then = function (r, e) { return th.call(this, v => v).then(v => wait(120).then(() => v)).then(r, e); }; return q; };
      try { const p = k2("acApproveAll('r2')"); await wait(50); rut(0); rut(1); await p; } finally { sbMock.from = goc; } await wait(80); }); if (kho(0).is_retired || kho(1).is_retired || !kho(2).is_retired || !bao.some(b => /Đã duyệt 1 từ/.test(b) && /rút 2 từ/.test(b))) loi.push("rút xen giữa: " + JSON.stringify(bao) + [0, 1, 2].map(i => kho(i).is_retired));
    bao = await duyetHet(async () => { rut(0); rut(1); rut(2); await k2("acApproveAll('r2')"); await wait(80); }); if ([0, 1, 2].some(i => kho(i).is_retired) || !bao.some(b => /đã rút lời xin nghỉ/.test(b)) || k2("_notis.some(n => n.key === 'self|r2')")) loi.push("rút hết: " + JSON.stringify(bao));
    return xetLoi(loi);
  }));
  // Sau người dùng thử vai thầy (docs/ra-soat/2026-12-25-nguoi-dung-thu-d2-thay.md). U1, U2, U11 và nút em kế của U10: kiem-thu-mobile.js
  const lopU = () => { DB.classes.push({ id: "cU", name: "Lớp U", sort_order: 90, level: null }); DB.study_sessions.length = 0; return { class_id: "cU" }; };
  const dongLopU = async () => { await k2("loadClasses()"); await k2("loadProgressData()"); k2("renderProgressClasses()");
    return { hs: chuNDT(k2d.querySelector('[data-class-wrap="cU"] .lop-dau')), nut: k2d.querySelector('#cls-chips [data-class-name="cU"]').closest("button").dataset.tip, td: chuNDT([...k2d.querySelectorAll("#pg-class-list .rowlink")].find(r => /Lớp U/.test(r.textContent))) }; };
  await check("D2 U3: ẩn vài em rồi thì dòng của lớp ở Việc cần làm và chuông vẫn ghi đủ số em như ô lớp, Tiến độ; nói rõ mấy em đã ẩn", () => voiKhoK2(async () => {
    const loi = [], o = lopU(); for (const i of [1, 2, 3, 4]) { themEm("u" + i, "Em U" + i, o); themLuot("u" + i, 9); }
    await moTrangThay(); k2("localStorage.setItem(NOTI_STORE, JSON.stringify(Object.fromEntries(['u1', 'u2'].map(i => [`hs|${i}|quiet`, 99])))); dungNotis()"); await k2("loadOverview()");
    const dong = chuNDT(k2d.querySelector('#action-center details[data-key="ac:hs:cU"] summary .ac-main')), chuong = k2("_notis.find(n => n.key === 'lop|cU').html").replace(/<[^>]+>/g, ""), r = await dongLopU();
    for (const [noi, t] of [["Việc cần làm", dong], ["chuông", chuong]]) if (!/4\/4 em cần chú ý/.test(t) || !/4 em im ắng/.test(t) || !/2 em đã ẩn/.test(t)) loi.push(`${noi}: ${t}`);
    if (!/4 em cần chú ý/.test(chuNDT(k2d.querySelector('#ov-lop [data-lop="cU"]')))) loi.push("ô lớp: " + chuNDT(k2d.querySelector('#ov-lop [data-lop="cU"]'))); if (!/4 em im ắng/.test(r.td) || !/4 em im ắng/.test(r.hs)) loi.push(`Tiến độ: ${r.td} · Lớp & HS: ${r.hs}`);
    if (k2d.querySelectorAll('#action-center details[data-key="ac:hs:cU"] .ac-list .ac-row').length !== 2) loi.push("em đã ẩn hiện lại trong danh sách");
    k2("localStorage.removeItem(NOTI_STORE); dungNotis()"); if (/đã ẩn/.test(chuNDT(k2d.querySelector('#action-center details[data-key="ac:hs:cU"] summary')))) loi.push("không ẩn em nào mà ghi đã ẩn");
    return xetLoi(loi);
  }));
  await check("D2 U4: 'Em cần nhắc hôm nay' nói rõ khác ô 'Em cần chú ý' chỗ nào, và đúng như chữ: gồm mọi em cần chú ý + em có từ quá hạn từ 1 ngày", () => voiKhoK2(async () => {
    const loi = [], o = lopU(); themEm("u1", "Em Im", o); themLuot("u1", 9); themEm("u2", "Em Một", o); themLuot("u2", 0); themTuEm("u2", 0, { next_review_date: ds(-1) }); themEm("u3", "Em Đủ", o); themLuot("u3", 0);
    await moTrangThay(); await k2("loadOverview()"); const nhac = k2("ovCache.nhac").map(x => x.ten), chuY = k2("_ac.students").map(x => x.s.display_name), t = chuNDT(k2d.getElementById("ov-nhac-tieu"));
    if (!/mọi em cần chú ý/.test(t) || !/≥ 1 ngày/.test(t)) loi.push("tiêu đề: " + t); if (!(A.src.match(/id="ov-nhac-tieu">[^<]*<span[^>]*>[^<]*mọi em cần chú ý/g) || []).length) loi.push("tiêu đề tĩnh khác tiêu đề vẽ");
    if (chuY.some(x => !nhac.includes(x))) loi.push(`cần chú ý ${chuY} · cần nhắc ${nhac}`); if (!nhac.includes("Em Một") || chuY.includes("Em Một") || nhac.includes("Em Đủ")) loi.push("cần nhắc: " + nhac);
    return xetLoi(loi);
  }));
  await check("D2 U5: duyệt MỘT từ → lời báo có tên em và tên từ", () => voiKhoK2(async () => {
    themEm("u5", "Em Năm"); themLuot("u5", 0); const w = themTuEm("u5", 0, { self_retired: true }); await docLaiEm("u5"); await k2(`approveSelfRetire('${w}')`);
    return /Đã duyệt/.test(toastK2()) && /Em Năm/.test(toastK2()) && /tuu50/.test(toastK2()) ? true : toastK2();
  }));
  await check("D2 U6: dưới 3 ngày không gọi 'im ắng' (Lớp & HS, trang lớp); em chưa học lần nào đếm riêng, không gộp vào 'N em im ắng', ở mọi nơi", () => voiKhoK2(async () => {
    const loi = [], o = lopU(), cu = { ...o, created_at: iso(-20) }; themEm("u1", "Em Hai", o); themLuot("u1", 2); themEm("u2", "Em Năm", o); themLuot("u2", 5); themEm("u3", "Em Chưa A", cu); themEm("u4", "Em Chưa B", cu); themEm("u5", "Em Mới", { ...o, created_at: iso(0) });
    await moTrangThay(); await k2("loadOverview()"); const r = await dongLopU(), dong = chuNDT(k2d.querySelector('#action-center details[data-key="ac:hs:cU"] summary .ac-main'));
    for (const [noi, t] of [["Việc cần làm", dong], ["Lớp & HS", r.hs], ["nút lớp", r.nut], ["Tiến độ", r.td]]) if (!/\b1 em im ắng/.test(t) || !/\b2 em chưa học lần nào/.test(t)) loi.push(`${noi}: ${t}`);
    const hs = chuNDT(k2d.querySelector('#cls-cards tr[data-stu="u1"]')); await k2("openClassProgress('cU')"); const hang = t => chuNDT([...k2d.querySelectorAll("#pgc-students .stu-row")].find(x => x.textContent.includes(t)).querySelector(".stu-last"));
    for (const [noi, t] of [["Lớp & HS", hs], ["trang lớp", hang("Em Hai")]]) if (/im ắng/.test(t) || !/học 2 ngày trước/.test(t)) loi.push(`em nghỉ 2 ngày, ${noi}: ${t}`);
    if (!/im ắng 5 ngày/.test(hang("Em Năm"))) loi.push("em nghỉ 5 ngày: " + hang("Em Năm")); if (hang("Em Chưa A") !== "chưa học lần nào" || !/mới tạo/.test(hang("Em Mới"))) loi.push(`chưa học: ${hang("Em Chưa A")} · em mới: ${hang("Em Mới")}`);
    const kpi = k2("_actState['pgc-chart'].opts.oThem[0]"); if (kpi.val !== 1 || !/2 em chưa học lần nào/.test(kpi.lab)) loi.push(`biểu đồ lớp: ${kpi.val} ${kpi.lab}`);
    const o6 = [...k2d.querySelectorAll("#pg-alltiles .tile")].find(t => /Im ắng/.test(t.textContent)), im = k2("pgStudents.filter(s => s.is_active !== false && pgImAng(s) && imAngCua(s.id) !== null).length"); if (+chuNDT(o6.querySelector(".t-val")) !== im || !/chưa học lần nào/.test(chuNDT(o6))) loi.push("ô Tiến độ: " + chuNDT(o6));
    return xetLoi(loi);
  }));
  await check("D2 U7: một em trong bốn em có từ quá hạn → Tiến độ và Lớp & HS cùng ghi trung bình, và nói chỉ 1/4 em có; ô 'Từ quá hạn' nói rõ tổng hay trung bình", () => voiKhoK2(async () => {
    const loi = [], o = lopU(); for (const i of [1, 2, 3, 4]) { themEm("u" + i, "Em U" + i, o); themLuot("u" + i, 0); } for (let i = 0; i < 14; i++) themTuEm("u1", i, { next_review_date: ds(-6) });
    await moTrangThay(); await k2("loadOverview()"); const r = await dongLopU();
    for (const [noi, t] of [["Tiến độ", r.td], ["Lớp & HS", r.hs]]) if (!/trung bình 4 từ quá hạn\/em · 1\/4 em có/.test(t)) loi.push(`${noi}: ${t}`);
    const tq = [...k2d.querySelectorAll("#ov-pulse .tile")].find(t => /Từ quá hạn/.test(t.textContent)), td = [...k2d.querySelectorAll("#pg-alltiles .tile")].find(t => /Từ đã quá hạn/.test(t.textContent)), tong = +chuNDT(tq.querySelector(".t-val")), tb = chuNDT(td.querySelector(".t-val"));
    if (!/tổng cả trường/.test(chuNDT(tq)) || !chuNDT(tq).includes(`trung bình ${tb} từ/em`)) loi.push("Tổng quan: " + chuNDT(tq)); if (!/trung bình mỗi em/.test(chuNDT(td)) || !chuNDT(td).includes(`${tong} từ cả trường`)) loi.push("Tiến độ: " + chuNDT(td));
    return xetLoi(loi);
  }));
  await check("D2 U8: em có từ được giao mà chưa học từ nào → không ghi '0/0', không ghi 'không tồn bài' (trang em, trang lớp, Lớp & HS, Tiến độ)", () => voiKhoK2(async () => {
    const loi = [], o = lopU(); themEm("u8", "Em Tám", o); DB.vocab_set_assignments.push({ id: "aU8", set_id: "set1", class_id: "cU", student_id: null, deadline: null, deadline_done: false }); const n = DB.vocab_words.filter(w => w.set_id === "set1").length;
    await moTrangThay(); const r = await dongLopU(), dong = chuNDT(k2d.querySelector('#cls-cards tr[data-stu="u8"]')); await docLaiEm("u8"); const em = oSoEm(); await k2("openClassProgress('cU')"); const lop = chuNDT(k2d.getElementById("pgc-students")), oLop = chuNDT(k2d.getElementById("pgc-tiles"));
    if (!em["Từ đã thuộc"].startsWith(`0/${n} · `) || !/chưa có từ nào đang học/.test(em["Từ đã thuộc"])) loi.push("trang em: " + em["Từ đã thuộc"]);
    for (const [noi, t] of [["trang em", JSON.stringify(em)], ["trang lớp", lop], ["ô trang lớp", oLop], ["Lớp & HS", dong], ["Tiến độ", r.td]]) if (/\b0\/0\b/.test(t) || /không tồn bài/.test(t)) loi.push(`${noi}: ${t.slice(0, 160)}`);
    return xetLoi(loi);
  }));
  await check("D2 U9: em đã khoá không có trong ô chọn em ở Giao nhanh, Chi tiết bộ, Giao nhiều bộ, Kho câu (tên ở chỗ đã giao vẫn còn); hộp Giao nhiều bộ mỗi tên lớp hiện một lần", () => voiKhoK2(async () => {
    const loi = [], o = lopU(); themEm("u1", "Em Học", o); themEm("u2", "Em Khoá", { ...o, is_active: false }); DB.vocab_set_assignments.push({ id: "aU9", set_id: "set1", class_id: null, student_id: "u2", deadline: null, deadline_done: false });
    const xem = (noi, id) => { const v = [...k2d.querySelectorAll(`#${id} option, #${id} label`)].map(x => x.textContent).join("|"); if (!/Em Học/.test(v)) loi.push(`${noi} thiếu em đang học`); if (/Em Khoá/.test(v)) loi.push(`${noi} còn em đã khoá`); };
    await k2("loadSets()"); k2("selectedSets.clear(); selectedSets.add('set1'); bulkAssignSets()"); xem("Giao nhiều bộ", "ba-targets");
    const nhan = [...k2d.querySelectorAll("#ba-targets label, #ba-targets summary")].map(chuNDT); if (nhan.filter(x => /Lớp U/.test(x)).length !== 1) loi.push("tên lớp: " + nhan.join(" | ")); if (!k2d.querySelector("#ba-targets input[value='c:cU']")) loi.push("mất lựa chọn cả lớp"); k2("closeModal(); selectedSets.clear(); updateSetSelCount()");
    await k2("quickAssign('set1')"); k2d.getElementById("qa-class").value = "cU"; k2("qaFilter()"); xem("Giao nhanh", "qa-student"); if (!/Em Khoá/.test(chuNDT(k2d.getElementById("qa-list")))) loi.push("chỗ đã giao mất tên em"); k2("closeModal()");
    await k2("openSetDetail('set1')"); k2d.getElementById("sd-asg-class").value = "cU"; k2("filterAsgStudents()"); xem("Chi tiết bộ", "sd-asg-student"); await k2("loadBank()"); xem("Kho câu", "bk-student");
    return xetLoi(loi);
  }));
  await check("D2 U10: chữ nhỏ — không dấu cách / dấu chấm thừa sau tên từ và trong chuông; 'đã cho nghỉ' không nằm ở ô lần làm bài; số cạnh khu thư mục có chữ; bấm 'Em cần chú ý' mở mọi lớp", () => voiKhoK2(async () => {
    const loi = [], o = lopU(); for (const i of [1, 2, 3, 4]) themEm("u" + i, "Em U" + i, { ...o, created_at: iso(-20) }); themLuot("u1", 0); themTuEm("u1", 0); themTuEm("u1", 1, { is_retired: true }); themEm("u5", "Em Lớp Khác", { created_at: iso(-20) });
    DB.vocab_words.push({ id: "wU10", term: " thua ", phonetic: null, set_id: "set1", created_at: iso(-1) }); DB.vocab_set_assignments.push({ id: "aU10", set_id: "set1", class_id: "cU", student_id: null, deadline: ds(-3), deadline_done: false });
    await moTrangThay(); const chuong = [...k2d.querySelectorAll("#bell-body .n-txt")].map(e => { const b = e.cloneNode(true); b.querySelectorAll(".muted").forEach(m => m.remove()); return chuNDT(b); }); const sai = chuong.filter(t => / [.,](\s|$)|…\./.test(t)); if (sai.length) loi.push("chuông: " + sai.join(" / "));
    if (!chuong.some(t => /thua/.test(t)) || !chuong.some(t => /chưa học hết từ.*…/.test(t)) || !chuong.some(t => /chưa có câu nào trong kho/.test(t))) loi.push("dựng sai cảnh: " + chuong.join(" / "));
    const vd = (await k2("vanDeKhiGiao('set1')")).join(" "); if (!/thua/.test(vd) || /\s[.,]|\s{2}/.test(vd)) loi.push("hộp giao: " + vd);
    k2("acFocus('hs')"); await wait(480); const nhom = [...k2d.querySelectorAll('#action-center details[data-khoi="hs"]')]; if (nhom.length < 2 || nhom.some(d => !d.open)) loi.push(`mở ${nhom.filter(d => d.open).length}/${nhom.length} lớp`);
    await docLaiEm("u1"); const em = oSoEm(); if (/cho nghỉ/.test(em["Lần làm bài gần nhất"]) || !/1 đã cho nghỉ/.test(em["Từ đã thuộc"])) loi.push(JSON.stringify(em));
    await k2("loadSets()"); const so = [...k2d.querySelectorAll(".khu-dau .badge")].map(chuNDT); if (!so.length || so.some(t => !/^\d+ thư mục$/.test(t))) loi.push("khu thư mục: " + so);
    DB.vocab_set_assignments.length = 0; await k2("openSetDetail('set1')"); await wait(60); const giao = chuNDT(k2d.getElementById("sd-asg-list")); if (/hiện chỉ hiện/.test(giao) || !/Chưa giao cho ai/.test(giao)) loi.push("chi tiết bộ: " + giao);
    return xetLoi(loi);
  }));
  await check("D2 U8: 'Câu / ngày có làm bài' chia cho đúng số ngày có cột trên biểu đồ (trang một em của thầy và biểu đồ của em); 'Ngày học' vẫn đếm ngày đủ 10 câu", () => voiKhoK2(async () => {
    const loi = []; themEm("u8", "Em Tám"); DB.study_sessions.length = 0; for (const [n, so] of [[1, 10], [2, 12], [4, 2], [6, 4]]) for (let i = 0; i < so; i++) themLuot("u8", n);   // 28 câu / 4 ngày, 2 ngày đủ 10 câu
    const o = (d, id, re) => { const k = [...d.querySelectorAll(`#${id} .kpi`)].find(x => re.test(x.textContent)); return k ? chuNDT(k.querySelector(".k-val")) : "không có ô"; };
    const xem = (noi, d, id) => { const c = o(d, id, /Câu \/ ngày có làm bài/), h = o(d, id, /Ngày học/); if (c !== "7" || !/^2\/\d+$/.test(h)) loi.push(`${noi}: ${c} câu, ngày học ${h}`); };
    await docLaiEm("u8"); await wait(60); xem("trang thầy", k2d, "dt-chart");
    const E = loadPage("hoc-sinh.html", { id: "u8", display_name: "Em Tám", class_id: "c1" }); await wait(300); await E.win.eval("showMyProgress()"); await wait(60); xem("trang em", E.win.document, "pg-chart"); E.win.close();
    return xetLoi(loi);
  }));
  // ---- hết D2-T ----
  // chờ mọi phép thử bất đồng bộ xong hẳn rồi mới tổng kết
  await Promise.all(pending);
  tongKet("phần 3/3", { "admin": A, "học sinh": S, "admin K2": K2 });
})();
