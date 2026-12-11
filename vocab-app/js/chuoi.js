// ============================================================
// CHUỖI NGÀY HỌC — HÀM ĐẾM DUY NHẤT (đề xuất 17, PG duyệt 10/12/2026)
// ============================================================
// ⚠️ THUẦN: không DOM, không mạng. Chạy ở trang em, trang thầy, game (game-rules.js) và Node.
// Mọi chỗ đếm chuỗi (getStudentActivity, chartKpis, bản in qua getStudentActivity, game)
// gọi hàm này. Tự đếm ở chỗ khác là hai luật cho một con số — §6a.
//
// Luật:
//  • Đếm tới hôm nay; hôm nay chưa có chuỗi thì chuỗi tính tới hôm qua (luật cũ).
//  • Ngày rảnh tính như ngày có chuỗi (luật cũ).
//  • NGÀY ĐÓNG BĂNG: thiếu ĐÚNG 1 ngày, hai ngày hai bên đều có chuỗi, và 6 ngày trước đó
//    chưa đóng băng → chuỗi không đứt, không +1. Thiếu 2 ngày liền → đứt.
//  • Xét theo thời gian thật: lần thiếu ĐẦU dùng đóng băng, lần thiếu sau trong 7 ngày làm đứt.
// ngayCoChuoi, ngayRanh: Set hoặc mảng "YYYY-MM-DD" (ngày Việt Nam). homNay: "YYYY-MM-DD".
// Trả { chuoi, ngayDongBang (của chuỗi hiện tại), theoNgay: { ngày có chuỗi → độ dài chuỗi kết thúc ngày đó },
//        choGiu: hôm qua hụt mà còn đóng băng được → số ngày chuỗi giữ được NẾU hôm nay làm xong (0 = không) }.
const NGAY_GIUA_HAI_LAN_DONG_BANG = 7;
function demChuoi(ngayCoChuoi, homNay, ngayRanh = []) {
  const co = new Set([...ngayCoChuoi, ...ngayRanh].map(d => String(d).slice(0, 10)));
  const ms = d => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
  const ngay = t => new Date(t).toISOString().slice(0, 10);
  const ds = [...co].filter(d => d <= homNay).sort(), theoNgay = {};
  let dai = 0, bang = [], lanCuoi = -Infinity;
  if (!ds.length) return { chuoi: 0, ngayDongBang: [], theoNgay, choGiu: 0 };
  // hôm nay chưa có chuỗi thì chưa xét hôm nay (em còn cả ngày để làm)
  const cuoi = co.has(homNay) ? ms(homNay) : ms(homNay) - 864e5;
  for (let t = ms(ds[0]); t <= cuoi; t += 864e5) {
    const d = ngay(t);
    if (co.has(d)) { theoNgay[d] = ++dai; continue; }
    // dai > 0 ⇒ hôm trước có chuỗi (ngày đóng băng luôn có ngày sau có chuỗi, nên không nối hai ngày thiếu)
    if (dai > 0 && co.has(ngay(t + 864e5)) && t - lanCuoi >= NGAY_GIUA_HAI_LAN_DONG_BANG * 864e5) {
      lanCuoi = t; bang.push(d);
    } else { dai = 0; bang = []; }
  }
  // Sáng sau ngày hụt: chuỗi chính thức là 0 (chưa biết hôm nay em có làm không). Thử coi như hôm nay
  // có chuỗi — hôm qua được đóng băng thì đó là số chuỗi em đang giữ dở (khối Hôm nay nói ra, không hiện 0).
  let choGiu = 0;
  if (!co.has(homNay)) {
    const thu = demChuoi([...co, homNay], homNay);
    if (thu.ngayDongBang.includes(ngay(ms(homNay) - 864e5))) choGiu = thu.chuoi - 1;
  }
  return { chuoi: dai, ngayDongBang: bang, theoNgay, choGiu };
}
if (typeof module !== "undefined" && module.exports) module.exports = { demChuoi };
