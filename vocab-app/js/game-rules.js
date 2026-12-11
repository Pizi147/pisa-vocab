// ============================================================
// LUẬT GAME — BẢN NHÁP 22/11/2026 (BAT-DAU-TAI-DAY §9a, lớp 2)
// ============================================================
// ⚠️ THUẦN LOGIC: không DOM, không mạng, không window. Vì sao: cùng một file này chạy
// ở trang thử (game-thu.html), trong máy mô phỏng Node (kiem-thu/mo-phong-game.js) và
// trong bộ kiểm thử — đổi luật ở đây là cả ba thấy cùng một con số.
//
// ⚠️ File này KHÔNG tự định nghĩa "ngày có học", "chuỗi", "đã thuộc". Người gọi đưa
// vào những thứ đó, đã tính bằng ĐÚNG hàm của engine3.js:
//   • ngayChuoi   = getStudentActivity(...).ngayChuoi   (tập ngày dùng đếm chuỗi, §4b-3)
//   • ngayXongOn  = layNgayXongFlow(...)                 (dấu flow = xong ôn hôm nay)
//   • ngayCoHoc   = những ngày laNgayCoHoc(byDay[d], cóFlow, rảnh+đủ từ) đúng (§4b-4)
//   • soTuDaThuoc = demNhomTu(srs).da_thuoc              (bậc 5, §4b-5)
//   • luot[i].ngay = localDateStr(answered_at)           (ngày Việt Nam)
// Tự đếm lại ở đây là có hai luật cho một khái niệm — đúng cái bẫy §6a đã ghi.

// ============================================================
// BẢNG LUẬT — BẢN NHÁP, PG CHỈNH. MỌI con số của game nằm ở đây, không chỗ nào khác.
// ============================================================
// Tinh thần: thưởng ĐỀU ĐẶN và ĐÚNG hơn là làm NHIỀU.
//   • Câu đúng ở lượt đầu trong ngày (is_first_of_day — câu đổi lịch ôn) đáng gấp mấy
//     lần câu đúng ở lượt sau: lượt sau em đã thấy đáp án, đúng là chuyện dễ.
//   • Có trần XP câu mỗi ngày: ngồi cày 300 câu một hôm không bằng làm đều 7 hôm.
//   • Phần thưởng lớn nằm ở "xong ôn hôm nay" và chuỗi ngày — tức là quay lại mỗi ngày.
//   • Câu BỎ QUA không bao giờ có XP — xem tinhXP, cố ý không để thành con số chỉnh được.
const LUAT = {
  ghiChu: "BẢN NHÁP — PG chỉnh",
  xpMoiCau: {
    dungLuotDau: 10,   // đúng ở lần đầu gặp từ trong ngày
    dungLuotSau: 2,    // đúng ở lượt làm lại cùng ngày
    saiLuotDau: 1,     // sai lần đầu: vẫn có công ngồi làm
    saiLuotSau: 0      // sai lượt sau: 0, để bấm bừa cho nhanh không ra điểm
  },
  // ⚠️ Rà soát 25/11 (V11): bản đầu 250 / 30 → XP câu là 79% XP tối đa một ngày, em bỏ
  // phần ôn bắt buộc làm 25 câu dễ ở bộ đã thuộc vẫn ăn 250/315. Nay câu tối đa 100,
  // xong ôn 100 → cày câu không ôn chỉ còn 100/235.
  tranXPCauMoiNgay: 100,     // XP từ câu trả lời, tối đa mỗi ngày
  thuongXongOnHomNay: 100,   // ngày có dấu flow (xong phần ôn bắt buộc)
  chuoi: {
    xpMoiNgay: 5,            // cộng thêm vào ngày xong ôn: 5 × số ngày liên tiếp…
    toiDaNgay: 7             // …tính tối đa 7 ngày (tức tối đa +35/ngày)
  },
  cap: {
    xpLenCap2: 200,          // từ cấp 1 lên cấp 2
    themMoiCap: 100,         // mỗi cấp sau cần thêm chừng này so với cấp trước
    capToiDa: 50
  },
  // loai: soNgayCoHoc · soNgayXongOn · chuoi · ngayChinhXac · tuDaThuoc · cap
  huyHieu: [
    { ma: "buoc-dau",   ten: "Bước đầu",       loai: "soNgayCoHoc", nguong: 1,  moTa: "Có 1 ngày học" },
    { ma: "xong-bai",   ten: "Xong bài",       loai: "soNgayXongOn", nguong: 1, moTa: "Xong phần ôn bắt buộc 1 ngày" },
    { ma: "nep-hoc",    ten: "Nếp học",        loai: "soNgayXongOn", nguong: 10, moTa: "Xong phần ôn bắt buộc 10 ngày" },
    { ma: "chuoi-7",    ten: "Một tuần liền",  loai: "chuoi", nguong: 7,  moTa: "Chuỗi 7 ngày học" },
    { ma: "chuoi-30",   ten: "Một tháng liền", loai: "chuoi", nguong: 30, moTa: "Chuỗi 30 ngày học" },
    { ma: "chinh-xac",  ten: "Tay chắc",       loai: "ngayChinhXac", nguong: 0.9, toiThieu: 20,
      moTa: "Một ngày xong ôn và đúng ≥ 90% câu lượt đầu (ít nhất 20 câu)" },
    { ma: "thuoc-50",   ten: "50 từ thuộc hẳn", loai: "tuDaThuoc", nguong: 50, moTa: "50 từ lên bậc 5" },
    { ma: "cap-5",      ten: "Cấp 5",          loai: "cap", nguong: 5, moTa: "Đạt cấp 5" }
  ]
};

// XP của MỘT dòng question_attempts.
function tinhXP(luot, luat = LUAT) {
  if (!luot) return 0;
  // "game" = lượt của bản game cũ đã xoá; engine cũng loại nó khỏi mọi thống kê.
  // flashcard không phải là câu trả lời (MOC_CAU_CO_HOC cũng không đếm nó).
  if (luot.exercise_kind === "game" || luot.exercise_kind === "flashcard") return 0;
  const x = luat.xpMoiCau, dau = luot.is_first_of_day === true;
  if (luot.result === "correct") return +(dau ? x.dungLuotDau : x.dungLuotSau) || 0;
  if (luot.result === "wrong") return +(dau ? x.saiLuotDau : x.saiLuotSau) || 0;
  return 0;   // skipped (và mọi thứ lạ): KHÔNG BAO GIỜ thưởng bỏ qua
}

// Cấp từ tổng XP. xpCap = XP lúc vào cấp hiện tại, xpCapSau = XP để lên cấp sau,
// con = còn thiếu bao nhiêu. Cấp tối đa: xpCapSau = null, con = 0.
function capDo(tongXP, luat = LUAT) {
  const c = luat.cap, xp = Math.max(0, +tongXP || 0);
  const toiDa = Math.max(1, Math.floor(+c.capToiDa || 1));
  let cap = 1, xpCap = 0;
  for (;;) {
    if (cap >= toiDa) return { cap, xpCap, xpCapSau: null, con: 0 };
    // Ô nhập tạm của PG có thể gõ 0 hay số âm: ép tối thiểu 1 XP/cấp để khỏi lặp vô tận.
    const buoc = Math.max(1, (+c.xpLenCap2 || 0) + (cap - 1) * (+c.themMoiCap || 0));
    if (xp < xpCap + buoc) return { cap, xpCap, xpCapSau: xpCap + buoc, con: xpCap + buoc - xp };
    xpCap += buoc; cap++;
  }
}

// ---------- ngày dạng "YYYY-MM-DD" (đã là ngày VN, do người gọi quy đổi) ----------
const _ms = d => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
function cachNgay(a, b) { return Math.round((_ms(b) - _ms(a)) / 864e5); }
const _tap = x => new Set(x || []);

// Bỏ mọi thứ trước tinhTu (nút "Chơi lại từ đầu"). MỘT chỗ lọc cho mọi phép tính.
function _locTu(em) {
  const t = em.tinhTu, giu = d => !t || d >= t;
  return {
    luot: (em.luot || []).filter(a => a.ngay && giu(a.ngay)),
    ngayXongOn: [...(em.ngayXongOn || [])].filter(giu),
    ngayChuoi: [...(em.ngayChuoi || [])].filter(giu),
    ngayCoHoc: [...(em.ngayCoHoc || [])].filter(giu)
  };
}

// Độ dài chuỗi KẾT THÚC đúng ngày d, cho mọi ngày trong tập — đếm bằng demChuoi (js/chuoi.js,
// có ngày đóng băng), hàm đếm DUY NHẤT. Trình duyệt: chuoi.js nạp trước; Node: require.
const _demChuoi = typeof demChuoi === "function" ? demChuoi : require("./chuoi.js").demChuoi;
function _doDaiChuoi(ngayChuoi) {
  const ds = [...new Set(ngayChuoi)].sort();
  return ds.length ? _demChuoi(ds, ds[ds.length - 1]).theoNgay : {};
}

// Lịch sử XP theo từng ngày: [{ngay, xpCau, xpOn, xpChuoi, xp, luy, cap}] — tăng dần.
function lichSuXP(em, luat = LUAT) {
  const e = _locTu(em || {});
  const xong = _tap(e.ngayXongOn), dai = _doDaiChuoi(e.ngayChuoi);
  const cau = {};
  e.luot.forEach(a => { cau[a.ngay] = (cau[a.ngay] || 0) + tinhXP(a, luat); });
  const ngay = [...new Set([...Object.keys(cau), ...xong])].sort();
  let luy = 0;
  return ngay.map(d => {
    const xpCau = Math.min(cau[d] || 0, Math.max(0, +luat.tranXPCauMoiNgay || 0));
    const coXong = xong.has(d);
    const xpOn = coXong ? (+luat.thuongXongOnHomNay || 0) : 0;
    // Thưởng chuỗi chỉ vào ngày XONG ÔN: ngày rảnh giữ chuỗi nhưng em không làm gì để thưởng.
    const xpChuoi = coXong ? Math.min(dai[d] || 1, +luat.chuoi.toiDaNgay || 0) * (+luat.chuoi.xpMoiNgay || 0) : 0;
    const xp = xpCau + xpOn + xpChuoi;
    luy += xp;
    return { ngay: d, xpCau, xpOn, xpChuoi, xp, luy, cap: capDo(luy, luat).cap };
  });
}

// Huy hiệu đã đạt: [{ma, ngay}] — ngay = ngày đạt, null với huy hiệu theo trạng thái hiện
// tại (từ đã thuộc: kho không lưu ngày một từ lên bậc 5).
// hoSo = { soTuDaThuoc }, lichSu = dữ liệu em như lichSuXP nhận.
function huyHieuDatDuoc(hoSo, lichSu, luat = LUAT) {
  const e = _locTu(lichSu || {}), xp = lichSuXP(lichSu || {}, luat);
  const ngayThu = (ds, n) => { const s = [...new Set(ds)].sort(); return n >= 1 && s.length >= n ? s[Math.ceil(n) - 1] : null; };
  const out = [];
  for (const h of luat.huyHieu) {
    let ngay;
    if (h.loai === "soNgayCoHoc") ngay = ngayThu(e.ngayCoHoc, h.nguong);
    else if (h.loai === "soNgayXongOn") ngay = ngayThu(e.ngayXongOn, h.nguong);
    else if (h.loai === "chuoi") {
      const dai = _doDaiChuoi(e.ngayChuoi);
      ngay = Object.keys(dai).sort().find(d => dai[d] >= h.nguong) || null;
    } else if (h.loai === "ngayChinhXac") {
      const theoNgay = {};
      e.luot.forEach(a => {
        if (a.is_first_of_day !== true || a.exercise_kind === "game" || a.exercise_kind === "flashcard") return;
        const t = theoNgay[a.ngay] || (theoNgay[a.ngay] = { n: 0, dung: 0 });
        t.n++; if (a.result === "correct") t.dung++;
      });
      // Chỉ ngày XONG ÔN mới tính — không thì 20 câu trắc nghiệm ở bộ đã thuộc là đạt (rà soát 25/11, L10).
      const xongOn = _tap(e.ngayXongOn);
      ngay = Object.keys(theoNgay).sort().find(d => xongOn.has(d) &&
        theoNgay[d].n >= (h.toiThieu || 1) && theoNgay[d].dung / theoNgay[d].n >= h.nguong) || null;
    } else if (h.loai === "cap") ngay = (xp.find(r => r.cap >= h.nguong) || {}).ngay || null;
    else if (h.loai === "tuDaThuoc") { if ((hoSo?.soTuDaThuoc || 0) >= h.nguong) out.push({ ma: h.ma, ngay: null }); continue; }
    if (ngay) out.push({ ma: h.ma, ngay });
  }
  return out;
}

// ============================================================
// MÔ PHỎNG CẢ LỚP (§9a lớp 4) — cùng một hàm cho Node và cho khu "Mô phỏng" trên trang
// ============================================================
// dsEm: [{ ten, luot, ngayXongOn, ngayChuoi, ngayCoHoc, soTuDaThuoc }]
function moPhongLop(dsEm, luat = LUAT) {
  const em = (dsEm || []).map(x => {
    const ls = lichSuXP(x, luat), cuoi = ls[ls.length - 1];
    return { ten: x.ten, lichSu: ls, tongXP: cuoi ? cuoi.luy : 0, cap: cuoi ? cuoi.cap : 1,
      huyHieu: huyHieuDatDuoc(x, x, luat).map(h => h.ma) };
  });
  const coHoc = em.filter(x => x.lichSu.length);
  const caps = coHoc.map(x => x.cap).sort((a, b) => a - b);
  const trungVi = !caps.length ? null : caps.length % 2 ? caps[(caps.length - 1) / 2]
    : (caps[caps.length / 2 - 1] + caps[caps.length / 2]) / 2;
  // "Tuần đầu" = 7 ngày lịch tính từ ngày đầu tiên em có XP.
  const lenCapTuanDau = coHoc.filter(x => {
    const d0 = x.lichSu[0].ngay;
    return x.lichSu.some(r => cachNgay(d0, r.ngay) < 7 && r.cap >= 2);
  }).length;
  // Mỗi nấc: trung bình bao nhiêu ngày lịch (kể từ ngày đầu) để chạm cấp đó.
  const nac = {};
  coHoc.forEach(x => {
    const d0 = x.lichSu[0].ngay; let truoc = 1;
    x.lichSu.forEach(r => {
      for (let k = truoc + 1; k <= r.cap; k++) (nac[k] || (nac[k] = [])).push(cachNgay(d0, r.ngay) + 1);
      truoc = Math.max(truoc, r.cap);
    });
  });
  const ngayTBMoiNac = Object.keys(nac).map(Number).sort((a, b) => a - b).map(k => ({
    cap: k, soEm: nac[k].length, ngayTB: Math.round(nac[k].reduce((s, v) => s + v, 0) / nac[k].length * 10) / 10 }));
  const huyHieu = luat.huyHieu.map(h => ({ ma: h.ma, ten: h.ten, soEm: em.filter(x => x.huyHieu.includes(h.ma)).length }));
  return {
    soEm: em.length, soEmCoHoc: coHoc.length,
    capCaoNhat: caps.length ? caps[caps.length - 1] : null,
    capThapNhat: caps.length ? caps[0] : null,
    capTrungVi: trungVi,
    lenCapTuanDau, khongLenCap: coHoc.filter(x => x.cap === 1).length,
    huyHieu, ngayTBMoiNac, em
  };
}

const GAME_RULES = { LUAT, tinhXP, capDo, lichSuXP, huyHieuDatDuoc, moPhongLop, cachNgay };
if (typeof module !== "undefined" && module.exports) module.exports = GAME_RULES;
