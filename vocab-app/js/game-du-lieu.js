// ============================================================
// GAME NHÁP — LỚP ĐỌC DỮ LIỆU (CHỈ ĐỌC, KHÔNG GHI MỘT DÒNG NÀO)
// ============================================================
// Vì sao tách riêng: trang thử (game-thu.html) và máy mô phỏng Node
// (kiem-thu/mo-phong-game.js, nạp file này vào jsdom với kho giả đọc từ bản sao lưu)
// phải dựng dữ liệu một em theo ĐÚNG MỘT cách. Hai bản là hai con số.
//
// Mọi khái niệm đều hỏi engine3.js, không tự tính (BAT-DAU-TAI-DAY §4b):
//   chuỗi → getStudentActivity().ngayChuoi · xong ôn → layNgayXongFlow
//   ngày có học → laNgayCoHoc · đã thuộc → demNhomTu().da_thuoc (bậc 5)

// shortcut: đọc 10 năm lịch sử thay vì "từ đầu" — getStudentActivity cần một số ngày;
// đủ cho tới khi web chạy quá 10 năm.
const GAME_SO_NGAY_DOC = 3650;

async function docDuLieuGameEm(em) {
  const id = em.id;
  const [hd, flow, kqA, kqS] = await Promise.all([
    getStudentActivity(id, GAME_SO_NGAY_DOC),
    layNgayXongFlow(id, "2000-01-01"),
    fetchAllCo(() => sb.from("question_attempts")
      .select("id,result,is_first_of_day,answered_at,exercise_kind")
      .eq("student_id", id).order("answered_at").order("id")),
    fetchAllCo(() => sb.from("srs_states").select("*").eq("student_id", id).order("id"))
  ]);
  // Đọc hụt mà vẫn ra XP là nói sai với em — thà báo lỗi (§6a-2: "hỏng" ≠ "không có gì").
  if (!kqA.complete || !kqS.complete || !hd.duDuLieu || flow.duDuLieu === false)
    throw new Error("Chưa đọc đủ dữ liệu của " + (em.display_name || id) + ": " +
      (kqA.error || kqS.error || flow.loiDoc || "mạng chập chờn") + ". Tải lại trang để thử lại.");
  const byDay = hd.byDay || {};
  // Ngày xong ôn mà không có câu nào (buổi ôn rỗng) vẫn có thể là ngày có học — hỏi đúng hàm.
  // ĐỦ BA ĐƯỜNG như trang em (chartKpis): đường ngày rảnh cần ≥ MOC_TU_DANG_HOC từ đang
  // học — số của HÔM NAY, cùng cách xấp xỉ với chartKpis (rà soát 25/11, V12).
  const ranh = hd.ngayRanh || new Set();
  const duTu = demTuDangHoc(kqS.rows) >= MOC_TU_DANG_HOC;
  const ngayCoHoc = [...new Set([...Object.keys(byDay), ...flow, ...ranh])]
    .filter(d => laNgayCoHoc(byDay[d] || 0, flow.has(d), duTu && ranh.has(d))).sort();
  return {
    id, ten: em.display_name || em.username || id,
    luot: kqA.rows.map(a => ({ ...a, ngay: localDateStr(new Date(a.answered_at)) })),
    ngayXongOn: [...flow].sort(),
    ngayChuoi: [...(hd.ngayChuoi || [])].sort(),
    ngayCoHoc,
    soTuDaThuoc: demNhomTu(kqS.rows).da_thuoc
  };
}

// Cả lớp: chỉ em đang hoạt động; chạy có trần để không bắn hàng trăm truy vấn một lúc.
async function docDuLieuGameLop() {
  const kq = await fetchAllCo(() => sb.from("students")
    .select("id,display_name,username,is_active,sort_order").eq("is_active", true).order("sort_order").order("id"));
  if (!kq.complete) throw new Error("Chưa đọc được danh sách học sinh: " + (kq.error || "mạng chập chờn"));
  return runPooled(kq.rows, docDuLieuGameEm, 4);
}
