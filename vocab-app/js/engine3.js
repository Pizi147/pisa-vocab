// ============================================================
// ENGINE V3.1 — SRS + Phiên học + Chọn câu
// Cập nhật theo 7 yêu cầu điều chỉnh (19/07/2026):
//  - Chuẩn hóa viết hoa các phương án (không lộ đáp án).
//  - Phiên/lượt lưu RIÊNG THEO TỪNG DẠNG BÀI (Cơ chế 1).
//  - Giới hạn 3 lượt/ngày CHỈ cho dạng lấy câu từ kho (điền từ, đồng nghĩa theo câu).
//  - Dạng tự sinh: không giới hạn lượt; mỗi lượt đủ toàn bộ từ, mỗi từ 1 lần/lượt,
//    resume giữa chừng, lượt mới xáo trộn lại.
//  - Lượt làm dở KHÔNG tự hủy (kể cả sang ngày khác) — chỉ hủy khi học sinh
//    bấm "Hủy lượt" và xác nhận.
//  - Thêm dạng: nối từ-nghĩa, nối từ-đồng nghĩa, trắc nghiệm từ đồng nghĩa.
// ============================================================

const V3_DEFAULTS = {
  srs_intervals: [1, 3, 7, 14, 30],
  max_rounds_per_day: 3,
  mastery_min_correct_days: 4,
  lapse_interval_factor: 0.7,
  lapse_threshold: 2,
  reuse_correct_after_days: 7,
  memory_formula: { stage_weight: 70, accuracy_weight: 30, accuracy_window_reviews: 10, lapse_penalty: 5, lapse_window_days: 30 },
  low_question_warning: 2,
  flashcard_first_bonus: 5,  // % cộng 1 lần duy nhất khi HS lật thẻ lần đầu
  mastery_show_pct: 75       // mức nhớ >= bao nhiêu % thì KHEN "đã thuộc"
  // (v82 từng thêm overload_word_warning — đã bỏ ở v83. Ngưỡng cảnh báo nay
  //  chính là trần 50 từ mỗi buổi, xem CAP_ON_TAP: một tham số cho một luật,
  //  không phải hai con số rời nhau rồi lệch.)
};
let V3_CONFIG = null;

// ============================================================
// ⚠️ LẤY HẾT DỮ LIỆU — BẮT BUỘC DÙNG CHO MỌI BẢNG CÓ THỂ > 1000 DÒNG
// ============================================================
// Supabase (PostgREST) chặn CỨNG 1000 dòng cho mỗi lần gọi. Viết .limit(50000)
// KHÔNG vượt qua được giới hạn này — dữ liệu bị cắt ÂM THẦM, không báo lỗi.
// Hậu quả từng gặp: bảng Lớp & Học sinh báo "chưa học lần nào / 0 câu / chưa có bài"
// cho học sinh thực tế có làm bài, vì các dòng của em đó rơi ra ngoài 1000 dòng đầu.
//
// Cách dùng: truyền vào một HÀM tạo truy vấn mới (query builder chỉ chạy được 1 lần),
// và NHỚ .order() theo một cột duy nhất để phân trang ổn định:
//   const rows = await fetchAllStrict(() => sb.from("question_attempts")
//     .select("student_id,result").gte("answered_at", since).order("id"));
// ============================================================
// ĐỌC DỮ LIỆU — PHÂN BIỆT "RỖNG" VỚI "HỎNG"
// ============================================================
// ⚠️ ĐÂY LÀ LỖI NGUY HIỂM NHẤT TỪNG CÓ TRONG FILE NÀY.
//
// fetchAll cũ trả về [] khi mạng lỗi. Nghĩa là "hỏng" và "em không có từ nào cần
// ôn" trông GIỐNG HỆT nhau với mọi đoạn code phía sau. Hậu quả dây chuyền:
//   • web báo "hôm nay em không có gì phải ôn" trong khi thật ra chỉ là rớt mạng;
//   • ghi luôn dấu "ngày rảnh" → chuỗi của em thành ra sai sự thật;
//   • không thấy phiên đang dở → tạo phiên MỚI, bài cũ mất;
//   • trang báo cáo của PG hiện số 0 mà không nói là đang lỗi.
//
// Nay: fetchAll giữ nguyên hành vi cũ (nhiều chỗ phụ dùng nó, hỏng thì hiện thiếu
// một chút cũng không chết ai), nhưng thêm fetchAllStrict cho MỌI truy vấn quyết
// định việc học. Strict thì NÉM LỖI — bắt chỗ gọi phải xử lý, không cho lờ đi.
async function fetchAllStrict(build, pageSize = null, khoa = null) {
  const kq = await fetchAllCo(build, pageSize, khoa);
  if (!kq.complete) throw new Error("Không tải được đầy đủ dữ liệu: " + (kq.error || "không rõ nguyên nhân"));
  return kq.rows;
}
// Bản đầy đủ: trả về { rows, complete, error }. complete = false nghĩa là dữ liệu
// KHÔNG dùng được để ra quyết định, dù rows có thể đã có vài dòng.
// Trần an toàn cho một lượt đọc phân trang. Không phải giới hạn nghiệp vụ — chỉ
// là chốt chặn để một truy vấn viết nhầm không kéo cả kho về và treo trình duyệt.
const TRAN_DONG = 300000;
// ============================================================
// LẬT TRANG BẰNG MỐC, KHÔNG BẰNG "BỎ QUA N DÒNG"  (PG báo chậm 27/08/2026)
// ============================================================
// ⚠️ ĐÂY LÀ GỐC RỄ CỦA CHUYỆN "MỌI THỨ MẤT 30 GIÂY".
//
// .range(30000, 30999) không phải là "nhảy thẳng tới dòng 30000". PostgreSQL vẫn
// phải DUYỆT rồi VỨT ĐI 30000 dòng đầu mới lấy được trang đó. Lật 30 trang là
// duyệt lại bảng 30 lần — càng nhiều dữ liệu càng chậm theo cấp số nhân, mà bảng
// question_attempts thì mỗi tuần một dày thêm. Đúng lý do "trước đây không bị".
//
// Truyền `khoa` (ví dụ "id") thì đổi sang lối MỐC: mỗi trang hỏi "cho tôi những
// dòng có id LỚN HƠN dòng cuối trang trước". Đó là một cú nhảy trong chỉ mục khoá
// chính, không phải một lượt duyệt. Tổng công sức cho cả N trang còn lại bằng ĐÚNG
// MỘT lượt duyệt bảng, thay vì N lượt.
//
// ⚠️ Chỉ dùng được khi truy vấn sắp xếp theo ĐÚNG cột đó và cột đó là DUY NHẤT.
// Ở đây là `id` (uuid khoá chính) — sắp theo id thì thứ tự là ngẫu nhiên nhưng
// TOÀN PHẦN, tức là không bỏ sót và không lặp dòng nào. Với những truy vấn cần
// đúng thứ tự thời gian thì cứ để nguyên lối cũ.
const XIN_MOI_LUOT = 5000;
async function fetchAllCo(build, pageSize = null, khoa = null) {
  // pageSize = null nghĩa là "để engine tự chọn". Chỗ gọi nào truyền số cụ thể
  // (phép thử, hoặc một chỗ cố ý muốn trang nhỏ) thì con số đó được tôn trọng y
  // nguyên — engine KHÔNG tự nới rộng sau lưng người gọi.
  if (khoa) return _fetchAllTheoMoc(build, pageSize || XIN_MOI_LUOT, khoa);
  pageSize = pageSize || 1000;
  const first = await build().range(0, pageSize - 1);
  if (first.error) return { rows: [], complete: false, error: first.error.message };
  const out = first.data || [];
  if (out.length < pageSize) return { rows: out, complete: true, error: null };
  // ============================================================
  // LÔ TĂNG DẦN 1 → 2 → 4 → 8, KHÔNG NHẢY THẲNG VÀO 8
  // ============================================================
  // ⚠️ ĐO ĐƯỢC 27/08/2026: đây là MỘT TRONG HAI chỗ làm phình số lượt đi mạng.
  //
  // Bản cũ: trang đầu đầy thì lập tức bắn 8 truy vấn CÙNG LÚC cho 8 trang sau.
  // Nhưng phần lớn bảng chỉ còn ĐÚNG MỘT trang nữa. Nghĩa là 7 trong 8 lượt gọi
  // đó về tay không — và trình duyệt vẫn phải trả đủ tiền cho chúng: mỗi lượt là
  // một vòng hỏi trước (CORS preflight) rồi một vòng gọi thật.
  //
  // Đo thật trên trang chủ của em: hai câu đọc bảng từ tốn 9 lượt mỗi câu (1 + 8)
  // trong khi chỉ cần 2. Riêng chỗ này là 18 lượt, đúng 1/2 tổng số lượt cả trang.
  //
  // Tăng dần thì bảng nhỏ trả giá nhỏ, bảng lớn vẫn đạt đủ 8 luồng song song sau
  // vài nhịp. Không mất khả năng gì, chỉ bỏ phần bắn mò.
  let BATCH = 1;
  for (let page = 1; ; page += BATCH, BATCH = Math.min(8, BATCH * 2)) {
    const reqs = [];
    for (let k = 0; k < BATCH; k++) {
      const from = (page + k) * pageSize;
      reqs.push(build().range(from, from + pageSize - 1));
    }
    const res = await Promise.all(reqs);
    let stop = false;
    for (const r of res) {
      // ⚠️ Một trang lỗi là TOÀN BỘ kết quả không dùng được. Trả về phần đã lấy
      // như thể đã đủ thì còn tệ hơn trả rỗng: nhìn thì có dữ liệu, mà thiếu.
      if (r.error) return { rows: out, complete: false, error: r.error.message };
      const d = r.data || [];
      out.push(...d);
      if (d.length < pageSize) stop = true;
    }
    // ⚠️ CHẠM TRẦN KHÔNG PHẢI LÀ "ĐÃ ĐỌC HẾT".
    // Bản cũ cắt ở 300.000 dòng rồi vẫn trả complete: true — nghĩa là mọi quyết
    // định (từ nào đến hạn, đã xong chưa, có được thưởng không) tính trên một
    // phần dữ liệu mà không ai biết là thiếu.
    if (out.length >= TRAN_DONG) return { rows: out, complete: false,
      error: `Dữ liệu vượt ${TRAN_DONG} dòng — chưa đọc hết, không dùng để ra quyết định được` };
    if (stop) break;
  }
  return { rows: out, complete: true, error: null };
}
// ⚠️ XIN NHIỀU HƠN 1000 DÒNG MỘT LƯỢT — VÀ CÁCH LÀM CHO AN TOÀN.
//
// Lật trang bằng mốc thì mỗi trang PHẢI chờ trang trước xong mới biết hỏi tiếp từ
// đâu — không song song được. Vậy nên số dòng mỗi lượt chính là tốc độ: 12.000
// dòng chia 1.000 là 13 lượt xếp hàng nối đuôi nhau, mỗi lượt vài trăm mili-giây.
//
// Nhưng Supabase có một chốt chặn: Settings → API → "Max rows", mặc định 1000.
// Xin 5000 mà máy chủ chỉ trả 1000 thì vòng lặp cũ tưởng "ít hơn số xin = đã hết"
// và DỪNG SỚM — đọc thiếu mà tưởng đủ, đúng loại lỗi tệ nhất của cả dự án.
//
// Cách chống: lần ĐẦU TIÊN nhận về ít hơn số xin, KHÔNG kết luận là hết. Ghi lấy
// con số máy chủ thật sự cho, rồi hỏi thêm một lượt nữa để kiểm chứng:
//   • lượt kiểm chứng rỗng  → đúng là hết thật, chỉ tốn thêm 1 lượt.
//   • lượt kiểm chứng có dữ liệu → máy chủ đang cắt, ta đã biết con số thật và
//     đi tiếp bình thường, không bỏ sót dòng nào.
// Nghĩa là: PG nâng "Max rows" thì web nhanh gấp mấy lần ngay, không nâng cũng
// KHÔNG BAO GIỜ đọc thiếu.  (XIN_MOI_LUOT khai báo ngay trên fetchAllCo)
const TRAN_MAY_CHU_TOI_THIEU = 1000;
async function _fetchAllTheoMoc(build, pageSize, khoa) {
  const out = [];
  let moc = null;
  let xin = pageSize;
  let daDoTran = false;      // đã một lần nhận về ít hơn số xin
  for (;;) {
    let q = build();
    if (moc !== null) q = q.gt(khoa, moc);
    const { data, error } = await q.limit(xin);
    if (error) return { rows: out, complete: false, error: error.message };
    const d = data || [];
    out.push(...d);
    if (d.length < xin) {
      // rỗng thì chắc chắn hết — không cần kiểm chứng gì nữa
      if (!d.length) break;
      // Dưới 1000 dòng cũng chắc chắn hết: "Max rows" của Supabase không dưới 1000 (nhánh không-mốc
      // .range(0, 999) cũng dựa vào đó). Bớt một lượt kiểm chứng nối đuôi cho mọi bảng nhỏ (rà soát 20/12 R3).
      if (d.length < TRAN_MAY_CHU_TOI_THIEU) break;
      // đã kiểm chứng một lần rồi mà vẫn hụt → lần này là hết thật
      if (daDoTran) break;
      daDoTran = true;
      xin = d.length;         // học lấy trần thật của máy chủ
    }
    const cuoi = d[d.length - 1] && d[d.length - 1][khoa];
    // Không đọc được mốc thì DỪNG và báo chưa đủ, chứ không lặp vô hạn hoặc
    // im lặng coi như đã hết — đọc thiếu mà tưởng đủ là gốc của mọi lỗi cũ.
    if (cuoi === undefined || cuoi === null)
      return { rows: out, complete: false, error: `Thiếu cột "${khoa}" nên không lật tiếp được trang` };
    moc = cuoi;
    if (out.length >= TRAN_DONG) return { rows: out, complete: false,
      error: `Dữ liệu vượt ${TRAN_DONG} dòng — chưa đọc hết, không dùng để ra quyết định được` };
  }
  return { rows: out, complete: true, error: null };
}

// ============================================================
// CHIA MỘT DANH SÁCH ID THÀNH TỪNG LÔ NHỎ
// ============================================================
// `.in("word_id", [...])` được PostgREST dịch thành chuỗi query trên URL. Một
// UUID dài 36 ký tự, nên khoảng 200 id là chạm trần độ dài URL của máy chủ và
// truy vấn trả về lỗi 414 — với một em học nhiều từ thì đây không phải giả định
// xa vời. Chia lô 100 cho chắc.
function chiaLo(ids, coLo = 100) {
  const ra = [];
  for (let i = 0; i < ids.length; i += coLo) ra.push(ids.slice(i, i + coLo));
  return ra;
}

// ============================================================
// ĐỌC THEO LÔ, ĐỌC ĐỦ, HỎNG THÌ BÁO
// ============================================================
// Gộp ba việc luôn phải đi cùng nhau mà trước đây mỗi chỗ tự làm một kiểu:
//   1. chia danh sách mã ra từng lô 100 để URL không quá dài (lỗi 414),
//   2. phân trang tới hết chứ không dừng ở 1000 dòng đầu,
//   3. một lô hỏng là NÉM LỖI, không trả về phần đã lấy như thể đã đủ.
//
// Chuyện thật cần tránh: bộ 250 từ, em mở ra học. Truy vấn tiến độ nhồi cả 250
// mã vào URL → máy chủ từ chối → mảng rỗng → web tưởng em CHƯA HỌC TỪ NÀO, dạy
// lại từ đầu và ghi đè bậc 4 của em thành bậc 0.
// ⚠️ CÁC LÔ CHẠY SONG SONG, KHÔNG NỐI ĐUÔI NHAU.
//
// ĐÂY LÀ CHỖ LÀM WEB CHẬM NHẤT, và nó ẩn kỹ vì nhìn code thì rất hiền.
// Bản cũ viết `for (const lo of chiaLo(ids)) await ...` — lô thứ hai chỉ xuất
// phát sau khi lô thứ nhất đã về. Một em có 1.200 từ là 12 lô, mỗi lô một vòng
// đi-về (cộng thêm một vòng xin phép CORS nữa), nối đuôi nhau.
//
// Ảnh PG chụp 27/08/2026 đúng dấu hiệu ấy: 262 lượt gọi, kết thúc sau 6,7 PHÚT
// — tức khoảng MỘT lượt mỗi 1,5 giây, đều đặn. Không có truy vấn nào nặng cả;
// chúng chỉ đang XẾP HÀNG. Và hai lượt cuối hàng hiện 5,5 phút.
//
// Chạy song song có giới hạn 6: đủ nhanh mà không dội một lúc hàng chục truy vấn
// vào máy chủ (dội quá tay thì chính máy chủ thành chỗ nghẽn, xem runPooled).
//
// ⚠️ VẪN GIỮ NGUYÊN LUẬT "MỘT LÔ HỎNG LÀ HỎNG CẢ": Promise.all trong runPooled
// ném ngay khi một lô hỏng, nên không có chuyện trả về phần đã lấy như thể đã đủ.
// `khoa`: tên cột dùng làm MỐC lật trang (thường là "id"). Truyền vào thì mỗi lô
// lật trang bằng mốc thay vì bằng "bỏ qua N dòng" — xem §"LẬT TRANG BẰNG MỐC".
// ⚠️ CHỈ truyền khi truy vấn sắp CHÍNH cột đó và cột đó CÓ trong select. Truy vấn
// sắp theo answered_at rồi mới tới id thì KHÔNG dùng được, sẽ bỏ sót dòng.
async function docTheoLo(ids, build, mo = "Không tải được đầy đủ dữ liệu", khoa = null) {
  const phan = await runPooled(chiaLo(ids), async lo => {
    const kq = await fetchAllCo(() => build(lo), null, khoa);
    if (!kq.complete) throw new Error(mo + ": " + (kq.error || "chưa rõ nguyên nhân"));
    return kq.rows;
  }, 6);
  return phan.flat();
}

// ============================================================
// GHI THEO LÔ — CÙNG TRẦN URL ẤY, NHƯNG CHO LỆNH GHI
// ============================================================
// ⚠️ LỖI THẬT, PG BÁO 31/08/2026, CÓ ẢNH: bấm "Bỏ qua 1 tuần" cho 1.418 từ →
// **"Không lưu được: Bad Request"**.
//
// docTheoLo lo phần ĐỌC từ lâu rồi. Nhưng mọi lệnh GHI vẫn nhồi thẳng cả danh
// sách mã vào `.in("id", ids)` — mà PostgREST dịch nó thành chuỗi trên URL y hệt
// lượt đọc. 1.418 mã × 37 ký tự ≈ **52.000 ký tự**, gấp sáu lần trần ~8 KB của
// cổng Supabase. Máy chủ từ chối trước cả khi nhìn tới câu lệnh.
//
// Và nó không chỉ hỏng một cú bấm: ảnh chụp mạng của PG cho thấy lượt ghi ấy bị
// gửi lại nhiều lần, mỗi lần giữ một kết nối 30–46 GIÂY. Trình duyệt chỉ có
// khoảng 6 kết nối, nên MỌI thứ khác trên trang xếp hàng sau nó — cả trang thầy/cô
// "xong sau 3 phút" phần lớn là vì đúng một cú bấm này.
//
// ⚠️ CHẠY SONG SONG CÓ GIỚI HẠN 4, và KHÔNG ném lỗi giữa chừng: mỗi lô là một
// lệnh ghi độc lập, lô này hỏng không làm lô kia chưa chạy. Ta để tất cả chạy
// xong rồi báo lỗi ĐẦU TIÊN gặp được — đúng hình dạng { error } mà chỗ gọi vẫn
// đang chờ, nên chỗ gọi không phải đổi cách kiểm lỗi.
//
// ⚠️ VẪN LÀ GHI KHÔNG NGUYÊN KHỐI: một lô hỏng thì các lô kia đã ghi rồi. Đó là
// sự thật của cách cũ luôn (chỉ khác là cách cũ hỏng CẢ). Chỗ gọi phải báo lỗi
// cho PG và để PG bấm lại — bấm lại là an toàn vì mọi lệnh ở đây đều ghi đè cùng
// một giá trị, chạy hai lần cũng ra một kết quả.
async function ghiTheoLo(ids, build) {
  const ds = [...new Set((ids || []).map(String))];
  if (!ds.length) return { error: null };
  const ra = await runPooled(chiaLo(ds), lo => Promise.resolve(build(lo)), 4);
  const hong = ra.find(r => r && r.error);
  return { error: hong ? hong.error : null };
}

// ============================================================
// ⚠️ fetchAll ĐÃ BỊ BỎ — CỐ TÌNH ĐỂ LẠI ĐỂ NỔ NGAY
// ============================================================
// Bản cũ nuốt lỗi và trả về mảng rỗng. Chính nó là gốc của gần như mọi lỗi
// "web báo em chưa học gì / bộ trống / 0 câu" mà thực ra chỉ là rớt mạng một
// nhịp. Nay mọi chỗ đọc đều dùng một trong ba bản:
//
//   fetchAllStrict(build)          — hỏng thì NÉM LỖI (đọc để ra quyết định)
//   fetchAllCo(build)              — trả { rows, complete, error } (cần tự xử)
//   docTheoLo(ids, lo => ..., mô)  — như strict, kèm chia lô danh sách mã
//
// Để hàm này còn tồn tại mà "chỉ dùng cho chỗ phụ" là sớm muộn có người dùng
// lại cho một chỗ quan trọng. Nên nó nổ luôn.
function fetchAll() {
  throw new Error("fetchAll đã bị bỏ vì nó nuốt lỗi. Dùng fetchAllStrict, "
    + "fetchAllCo hoặc docTheoLo — xem chú thích trong engine3.js.");
}

// ============================================================
// BỘ NHỚ ĐỆM TRUY VẤN — tránh tải lại cùng một thứ khi chuyển tab
// ============================================================
// Nhiều màn hình cùng cần srs_states / question_attempts. Trước đây mỗi lần
// chuyển tab lại tải lại từ đầu nên giao diện chờ lâu. Đệm trong ~25 giây và
// TỰ XOÁ NGAY khi có bất kỳ thao tác ghi nào (xem hàm bọc sb.from ở common.js).
const _qCache = new Map();
const QCACHE_TTL = 25000;
// ⚠️ TUYỆT ĐỐI KHÔNG GHI NHỚ MỘT KẾT QUẢ ĐỌC HỤT.
//
// Bản cũ dùng fetchAll, mà fetchAll nuốt lỗi trả mảng rỗng — nên một nhịp mạng
// hỏng là bộ đệm giữ nguyên "rỗng" suốt 25 giây. Chuyện thật: PG mở trang Lớp &
// Học sinh đúng lúc rớt mạng, thấy "chưa có học sinh nào"; bấm F5 ngay cũng vẫn
// thấy thế, vì lần đọc thứ hai chỉ lấy lại cái rỗng đã nhớ. PG tưởng mất dữ liệu.
//
// ⚠️ VÀ PHẢI NGHIÊM ĐỒNG LOẠT, không được nửa nọ nửa kia: nhiều chỗ dùng CHUNG
// một khoá (vd "att:30"). Nếu một chỗ đọc nghiêm còn chỗ khác đọc dễ dãi thì
// chỗ nào chạy trước sẽ quyết định, và cùng một khoá lúc thì ném lỗi lúc thì
// trả rỗng — không đoán được.
// khoa: tên cột dùng làm MỐC lật trang (xem fetchAllCo). Truy vấn nào sắp theo
// "id" và có thể trả về hàng chục nghìn dòng thì nên truyền "id".
// Cất một lời hứa vào đệm. Hạn ttl tính từ lúc dữ liệu VỀ, không phải lúc gửi đi (vòng 2 H, 23/12):
// 3G tải gói 640 KB mất ~13 giây, tính từ lúc gửi thì vừa về đã gần hết hạn → bấm tab kế lại tải y nguyên.
// Đang tải thì dùng chung tới 60 giây; quá nữa coi như treo, cho phép hỏi lại.
const HAN_DANG_TAI = 60000;
function _catVaoDem(key, p, ttl, bang) {
  const o = { t: Date.now() + HAN_DANG_TAI - ttl, p, bang };
  p.then(() => { o.t = Date.now(); }, () => {});
  _qCache.set(key, o);
  return p;
}
function cachedFetchAll(key, build, ttl = QCACHE_TTL, khoa = null) {
  const hit = _qCache.get(key);
  if (hit && Date.now() - hit.t < ttl) return hit.p;
  // pageSize để null = giao cho fetchAllCo tự chọn. Trước đây ghim cứng 1000 nên
  // dù đã đổi sang lối lật trang bằng mốc, mỗi lượt vẫn chỉ lấy được 1000 dòng —
  // 12.000 dòng srs_states là 13 lượt xếp hàng nối đuôi. Đây là các câu đọc NẶNG
  // NHẤT cả trang thầy/cô, nên chính chỗ ghim cứng này là chỗ đau nhất.
  const { p: p0, bang } = soiBangTrongKhiDoc(() => fetchAllStrict(build, null, khoa));
  return _catVaoDem(key, p0.catch(e => { _qCache.delete(key); throw e; }), ttl, bang);
}
// ============================================================
// XOÁ ĐÚNG THỨ VỪA CŨ ĐI, KHÔNG XOÁ SẠCH
// ============================================================
// ⚠️ Đo được 27/08/2026: trang chủ của em GHI hai lần vào study_sessions ngay
// trong lúc đang mở. Bản cũ mỗi lệnh ghi xoá SẠCH bộ đệm, nên mọi thứ đọc sau đó
// phải hỏi lại kho — cùng một bảng bị hỏi tới BA lần trong một lần mở trang.
//
// Nay mỗi mục trong đệm nhớ luôn NÓ ĐỌC BẢNG NÀO (xem soiBangTrongKhiDoc), và lệnh
// ghi chỉ xoá những mục có đụng tới bảng vừa ghi.
//
// ⚠️ AN TOÀN LÀ MẶC ĐỊNH: gọi bustQueryCache() KHÔNG kèm tên bảng thì vẫn xoá
// sạch như cũ, và mục nào KHÔNG biết mình đọc bảng gì (nhoTam nhận một hàm bất
// kỳ, không soi được) cũng luôn bị xoá. Thà đọc lại thừa còn hơn hiện số cũ sau
// khi vừa sửa dữ liệu — đó là lỗi mà cả dự án này sợ nhất.
function bustQueryCache(bang) {
  if (!bang) { _qCache.clear(); return; }
  for (const [k, v] of _qCache) {
    if (!v.bang || v.bang.includes(bang)) _qCache.delete(k);
  }
}
// ============================================================
// XOÁ HẸP: CHỈ NHỮNG MỤC ĐÃ KHAI BÁO ĐÚNG BẢNG ẤY
// ============================================================
// ⚠️ KHÁC bustQueryCache ở đúng một điểm, và điểm ấy quan trọng: hàm trên còn xoá
// cả những mục KHÔNG khai báo bảng ("thà đọc lại thừa còn hơn hiện số cũ"). Cách
// đó đúng cho lệnh ghi qua sb.from — nhưng SAI cho lệnh ghi qua RPC của buổi học:
// mục không khai báo bảng nặng nhất chính là `bundle:<em>:<bộ>`, và xoá nó là mỗi
// câu trả lời của em kéo lại cả gói bài của mọi em, mọi bộ. Đúng thứ xoaGoiCuaEm
// sinh ra để tránh, và đã có phép thử canh ("lưu xong CHỈ xoá gói của đúng em ấy").
//
// Nên đường RPC dùng hàm này, rồi TỰ gọi xoaGoiCuaEm cho đúng gói của mình.
function bustQueryCacheKhaiBao(bang) {
  if (!bang) return;
  for (const [k, v] of _qCache) {
    if (v.bang && v.bang.includes(bang)) _qCache.delete(k);
  }
}
// Ghi nhận "câu này đọc bảng nào" NGAY TRONG LÚC ĐỌC THẬT — không chạy thử thêm
// một lần nào. fetchAllCo gọi build() ngay lập tức (trước cái await đầu tiên), nên
// mở sổ ghi trước rồi đóng ngay sau là bắt được đúng bảng của chính lượt đọc này.
// ⚠️ Không dùng cách "chạy thử build()": nó dựng thừa một câu truy vấn nữa, và
// những chỗ gọi cần tham số (build(lo)) sẽ nổ.
function soiBangTrongKhiDoc(chay) {
  const ra = new Set();
  _dangSoiBang = ra;
  try { return { p: chay(), bang: ra.size ? [...ra] : null }; }
  finally { _dangSoiBang = null; }
}
// Nhớ tạm kết quả của MỘT việc đọc bất kỳ (không chỉ một câu truy vấn đơn).
//
// ⚠️ Nhớ cả LỜI HỨA đang chạy dở, không chỉ nhớ kết quả: hai màn hình cùng hỏi một
// thứ trong cùng một khoảnh khắc thì phải dùng CHUNG một lượt đi mạng, chứ không
// phải cùng thấy "chưa có" rồi cùng bắn đi hai lượt.
//
// ⚠️ An toàn vì dùng chung _qCache: mọi lệnh GHI đều gọi bustQueryCache() (xem
// wrapWrites trong common.js), nên vừa sửa dữ liệu là đệm sạch ngay.
// ============================================================
// XOÁ ĐÚNG GÓI CỦA MỘT EM Ở MỘT BỘ — KHÔNG XOÁ GÌ THÊM
// ============================================================
// ⚠️ LỖI THẬT, PG báo 28/08/2026: "lượt 2 mở ngay không nhận đúng câu sai của lượt 1".
//
// Gốc: đường ghi câu trả lời ghi bằng sb.rpc(...), mà hàm bọc chống
// quên xoá đệm ở common.js chỉ bọc sb.from(...). Nên đường ấy KHÔNG xoá đệm lần
// nào cả. Em làm xong lượt 1, bấm lượt 2 ngay trong 25 giây là gói dữ liệu cũ
// được dùng lại — máy tưởng em chưa trả lời sai câu nào.
//
// ⚠️ VÀ CHỈ XOÁ ĐÚNG GÓI ẤY. Xoá sạch cả bộ đệm thì mọi thứ khác trên màn hình
// phải đọc lại từ kho, đúng thứ vừa làm web chậm (xem §6a-3sexdetricies).
function xoaGoiCuaEm(studentId, setId) {
  if (!studentId) return;
  const dau = `bundle:${studentId}:`;
  if (setId) { _qCache.delete(dau + setId); return; }
  // Buổi ÔN TẬP trải trên nhiều bộ (session.set_id rỗng), nên không biết từ vừa
  // làm nằm ở bộ nào — xoá mọi gói CỦA CHÍNH EM ẤY. Vẫn không đụng tới gói của
  // em khác, cũng không đụng tới bất kỳ khoá đệm nào khác.
  for (const k of [..._qCache.keys()]) if (k.startsWith(dau)) _qCache.delete(k);
}
// bang: DANH SÁCH BẢNG mà kết quả này phụ thuộc vào.
// ⚠️ KHÔNG KHAI BÁO LÀ MẤT ĐỆM OAN, và đây là lỗi tốn giây nhiều nhất đã gặp.
// bustQueryCache(tên bảng) xoá MỌI mục không khai báo bảng — nên chỉ cần trang
// ghi một dòng study_sessions là bản tóm tắt srs_states cũng bị xoá theo, và lượt
// đọc sau chạy lại từ đầu. Ảnh chụp của PG 03/09/2026: srs_tat_ca chạy HAI LẦN,
// 8,38s + 2,78s — mười một giây máy chủ cho một thứ không hề đổi.
function nhoTam(key, fn, ttl = QCACHE_TTL, bang = null) {
  const hit = _qCache.get(key);
  if (hit && Date.now() - hit.t < ttl) return hit.p;
  return _catVaoDem(key, fn().catch(e => { _qCache.delete(key); throw e; }), ttl, bang);
}

// ============================================================
// DÙNG LẠI THỨ ĐÃ CÓ SẴN — VÀ TUYỆT ĐỐI KHÔNG TỰ ĐI TẢI
// ============================================================
// Trả về lời hứa đang nằm trong đệm nếu còn hạn, KHÔNG thì trả null. Khác nhoTam
// ở đúng một điểm, mà điểm ấy là tất cả: nhoTam THIẾU thì đi hỏi kho, hàm này
// THIẾU thì chịu.
//
// Dùng khi một màn hình có sẵn đường đọc rẻ của riêng nó, và chỉ muốn ĐI NHỜ khi
// màn hình khác đã tải sẵn thứ nặng hơn nhưng dùng được. Đi nhờ được thì không
// tốn lượt nào; không được thì đi đường của mình, cũng không tốn thêm lượt nào.
// Cái sai là ở giữa: tự đi hỏi "kho có hàm ấy không" rồi hỏi hụt — mất đúng một
// lượt đi mạng ngay trên đường vẽ màn hình. Xem docSoCauTheoTu.
function nhoTamCoSan(key, ttl = QCACHE_TTL) {
  const hit = _qCache.get(key);
  return hit && Date.now() - hit.t < ttl ? hit.p : null;
}

// Chạy nhiều việc mạng SONG SONG nhưng có trần, để không bắn hàng trăm request cùng lúc.
// Dùng cho các thao tác hàng loạt mà không gộp được thành một lệnh (vd: lưu thứ tự kéo-thả).
async function runPooled(items, worker, limit = 10) {
  const out = [];
  for (let i = 0; i < items.length; i += limit)
    out.push(...await Promise.all(items.slice(i, i + limit).map(worker)));
  return out;
}

// Nhớ cả LỜI HỨA đang chạy dở, không chỉ nhớ kết quả. Nhiều chỗ gọi loadConfig()
// song song trong cùng một Promise.all; nếu chỉ nhớ kết quả thì cả hai cùng thấy
// V3_CONFIG còn rỗng và cùng bắn truy vấn — tốn hai vòng mạng cho một câu trả lời.
let _configDangTai = null;
async function loadConfig() {
  if (V3_CONFIG) return V3_CONFIG;
  if (_configDangTai) return _configDangTai;
  _configDangTai = (async () => {
    const { data, error } = await sb.from("app_config").select("*");
    // ⚠️ ĐỌC HỎNG THÌ NÉM LỖI, TUYỆT ĐỐI KHÔNG GHI NHỚ BẢN MẶC ĐỊNH.
    //
    // Bản cũ nuốt lỗi rồi cache V3_DEFAULTS y như dữ liệu thật. Từ giây đó tới khi
    // em tải lại trang, MỌI phép tính lịch ôn chạy bằng khoảng ngày mặc định thay
    // vì số PG đã chỉnh — và không ai biết. Cấu hình sai thì thà dừng và cho thử
    // lại còn hơn ghi sai lịch ôn cho cả buổi.
    if (error) throw new Error("Không tải được cấu hình: " + error.message);
    const cfg = { ...V3_DEFAULTS };
    (data || []).forEach(r => { cfg[r.key] = r.value; });
    V3_CONFIG = cfg;                  // chỉ ghi nhớ khi đã đọc được thật
    return V3_CONFIG;
  })().finally(() => { _configDangTai = null; });
  return _configDangTai;
}

const STAGE_VI = ["Mới", "Đang học", "Đang ôn", "Đang ôn", "Đang ôn", "Đã thuộc"];

// Dạng bài "Đồng nghĩa theo câu" (synonym_mc) đã bị bỏ. Câu cũ trong kho được
// dùng luôn cho dạng Điền từ, nên web chạy đúng NGAY cả khi chưa chạy
// V4-MIGRATION-1.sql (file SQL chỉ để dọn dữ liệu cho gọn).
function qKind(q) { return q && q.kind === "synonym_mc" ? "cloze_mc" : q && q.kind; }

// DẠNG BÀI → LOẠI CÂU TRONG KHO.
// "Điền từ trắc nghiệm" và "Điền từ tự gõ" DÙNG CHUNG một kho câu (kind = cloze_mc):
// cùng một câu, chỉ khác cách hỏi — một bên cho 4 phương án, một bên bắt tự viết.
// Nhờ vậy thầy/cô soạn câu MỘT LẦN là dùng được cho cả hai dạng.
const _EMPTY_SET = new Set();
function bankKindFor(mode) { return mode === "cloze_type" ? "cloze_mc" : mode; }

// Câu đã trả lời ĐÚNG được tính RIÊNG theo từng dạng: làm đúng ở trắc nghiệm
// không có nghĩa là viết ra được, nên câu đó vẫn dùng lại được ở dạng tự gõ.
function normAttemptKind(k) { return k === "synonym_mc" ? "cloze_mc" : k; }

// icon = TÊN biểu tượng SVG trong ICON (common.js), vẽ bằng icon() — không phải emoji (Pop sticker 11/2026)
// limited = áp dụng giới hạn 3 lượt/ngày (dạng dùng kho câu)
// type: choice (trắc nghiệm) | matching (nối)
// group: "cloze" = điền từ vào câu (xếp lên đầu) · "other" = các dạng còn lại
const MODES_V3 = {
  cloze_mc:         { label: "Điền từ vào câu", icon: "list", group: "cloze",
                      desc: "Chọn 1 trong 4 phương án cho chỗ trống",
                      bank: true,  limited: true,  type: "choice"   },
  cloze_type:       { label: "Điền từ — tự gõ", icon: "keyboard", group: "cloze",
                      desc: "Không có gợi ý, em tự viết ra từ",
                      bank: true,  limited: true,  type: "typing"   },
  // ĐÃ BỎ (29/07/2026): synonym_mc "Đồng nghĩa theo câu" — xem V4-MIGRATION-1.sql.
  // perSense: từ đa nghĩa được bung thành nhiều câu, mỗi nghĩa 1 câu, kèm loại từ.
  // "uu-tien" = nhóm trên cùng: những dạng bắt em TỰ NHỚ RA MẶT CHỮ, sát đề thi
  // nhất. "other" = luyện thêm cho nhớ lâu. Xem openModePicker để biết cách xếp.
  meaning_type:     { label: "Gõ từ theo nghĩa", icon: "pencil", group: "cloze",
                      desc: "Nhìn nghĩa tiếng Việt, em tự viết ra từ",
                      bank: false, limited: false, type: "typing", perSense: true },
  listen_type:      { label: "Nghe rồi viết", icon: "headphones", group: "cloze",
                      desc: "Máy đọc từ, em viết lại — luyện nghe",
                      bank: false, limited: false, type: "listen"   },
  synonym_type:     { label: "Gõ từ theo đồng nghĩa", icon: "repeat", group: "other",
                      desc: "Nhìn từ cùng nghĩa, em tự viết ra từ",
                      bank: false, limited: false, type: "typing", perSense: true },
  meaning_mc:       { label: "Chọn nghĩa đúng", icon: "bulb", group: "other",
                      desc: "Nhìn từ, chọn nghĩa tiếng Việt",
                      bank: false, limited: false, type: "choice", perSense: true },
  synonym_pick_mc:  { label: "Chọn từ đồng nghĩa", icon: "shuffle", group: "other",
                      desc: "Nhìn từ, chọn từ cùng nghĩa",
                      bank: false, limited: false, type: "choice", perSense: true },
  matching_meaning: { label: "Nối từ — nghĩa", icon: "link", group: "other",
                      desc: "Chạm ghép cặp từ với nghĩa",
                      bank: false, limited: false, type: "matching" },
  matching_synonym: { label: "Nối từ — đồng nghĩa", icon: "magnet", group: "other",
                      desc: "Chạm ghép cặp từ với từ đồng nghĩa",
                      bank: false, limited: false, type: "matching" }
};


// ============================================================
// "CÓ HỌC" — MỘT LUẬT DUY NHẤT CHO CẢ TRANG EM LẪN TRANG THẦY/CÔ
// (PG chốt 26/08/2026)
// ============================================================
// ⚠️ ĐỂ Ở ĐÂY, KHÔNG ĐỂ Ở common.js. Cả trang em lẫn trang thầy/cô đều nạp
// engine3.js, nên đây đã là chỗ dùng chung. Để ở common.js thì engine3 phụ thuộc
// ngược lên một file nạp trước nó — chạy thì được, nhưng mọi phép thử nạp riêng
// engine3.js sẽ nổ vì không thấy hàm.
// ⚠️ "Có học" KHÁC HẲN "đạt chuỗi ngày học". Đừng gộp hai thứ này.
//
//   • CÓ HỌC   = hôm nay em thật sự có ngồi làm bài. Đủ 10 câu đã LƯU THÀNH CÔNG.
//   • ĐẠT CHUỖI = hôm nay em làm XONG phần ôn bắt buộc (dấu `flow` dưới kho).
//
// Vì sao cần mốc 10 câu: trước đây chỉ cần MỘT câu là ngày đó tính "có học". Em mở
// web, bấm một câu rồi tắt, thống kê vẫn khoe "đã học". Con số ấy không nói lên
// điều gì, mà thầy/cô lại nhìn nó để biết em nào cần nhắc.
//
// Cái gì được tính vào 10 câu: câu trong phần ôn bắt buộc, bài tập trong bộ, và câu
// hỏi thêm. Đúng hay sai đều tính. Một từ gặp lại ở lượt sau vẫn tính tiếp.
// Cái gì KHÔNG tính: thẻ ghi nhớ (flashcard — luật cũ, giữ nguyên), mở trang mà
// không trả lời, phiên bỏ dở, và câu chưa lưu được xuống kho.
const MOC_CAU_CO_HOC = 10;

// ⚠️ NGÀY RẢNH KHÔNG PHẢI LÀ NGÀY CÓ HỌC (PG chốt 26/08/2026).
// Ngày rảnh = hôm đó kho không có từ nào cần ôn. Em không làm gì cả, và đúng là
// KHÔNG PHẢI LỖI CỦA EM — nhưng "ngày có học" là câu trả lời cho "hôm đó em có
// ngồi làm bài không", và câu trả lời thật là không.
//
// Đếm ngày rảnh vào đây làm hỏng đúng thứ thầy/cô nhìn ô này để tìm: em im ắng.
// Một em nghỉ hẳn một tuần mà tuần đó kho không giao gì sẽ hiện "7/7 ngày có học".
//
// Chỗ BẢO VỆ em vì ngày rảnh nằm ở CHUỖI NGÀY HỌC, không phải ở đây — xem
// datChuoi() trong chartKpis: chuỗi vẫn cộng cho ngày rảnh, không bị đứt.
// Hai con số, hai câu hỏi khác nhau.
// ============================================================
// "NGÀY HỌC" — BA ĐƯỜNG VÀO, MỘT HÀM  (PG chốt 02/09/2026, bản 4)
// ============================================================
// Một ngày được tính là NGÀY HỌC khi có BẤT KỲ điều nào sau đây:
//
//   1. Em làm đủ MOC_CAU_CO_HOC câu đã lưu.
//   2. Em ĐẠT CHUỖI hôm đó — xong hết phần ôn bắt buộc. Có buổi ôn chỉ 2 từ nên
//      chưa tới 10 câu; xong hết việc mà vẫn bị ghi "không học" là vô lý.
//   3. Hôm đó kho KHÔNG có từ nào cần ôn, em vẫn vào web, và em đang có đủ
//      MOC_TU_DANG_HOC từ đang học.
//
// Mục đích của ô này (thầy/cô nhìn nó để tìm em cần nhắc): phân biệt em CÓ HOẠT
// ĐỘNG với em thật sự im ắng. Ba đường trên đều là "có hoạt động thật".
//
// ⚠️ Ngưỡng 20 từ ở đường 3 chặn đúng hai nhóm mà bản đầu tiên khoe nhầm: em mới
// và em bỏ học. Không có ngưỡng thì chỉ cần mở web mỗi ngày là 7/7 ngày có học.
//
// ⚠️ Chỗ nào KHÔNG BIẾT một trong hai điều kiện phụ thì đừng đoán: bỏ trống tham
// số, luật quay về mốc 10 câu. Đếm hụt vài ngày là sai về phía AN TOÀN (không khoe
// em có học khi em không học); đoán bừa mới nguy hiểm. Trang lớp/trường rơi đúng
// vào diện này — xem chú thích ở activitySeries.
// ============================================================
// "IM ẮNG N NGÀY" — MỘT CÁCH ĐẾM CHO MỌI MÀN CỦA THẦY/CÔ  (R2#10, 09/12/2026)
// ============================================================
// Số ngày từ lần làm bài gần nhất (`last` = "YYYY-MM-DD"), TRỪ những ngày rảnh (kho
// không giao gì — `nghi` là Set ngày 'visit' của em). Đếm hôm đó vào "im ắng" là trách
// oan em. Trước đây chỉ báo cáo tuần trừ; Tổng quan / Tiến độ không trừ → cùng một em,
// hai màn nói hai điều. null = chưa làm bài lần nào (trong cửa sổ đã đọc).
// Đọc lùi tối đa NGAY_NGHI_TRA ngày: quá 30 ngày thì trừ vài ngày rảnh vẫn là "cần nhắc".
const NGAY_NGHI_TRA = 30;
function soNgayImAng(last, nghi) {
  if (!last) return null;
  const d = daysBetweenStr(String(last).slice(0, 10), todayStr());
  if (d <= 0 || !nghi) return d;
  let bot = 0;
  for (let i = 0; i < Math.min(d, NGAY_NGHI_TRA); i++) if (nghi.has(addDaysStr(-i))) bot++;
  return Math.max(0, d - bot);
}
// Ngưỡng "im ắng" của thầy/cô: chưa làm bài lần nào, hoặc ≥ 3 ngày phải học mà không làm.
const laImAng = d => d === null || d >= 3;

// Câu tính cho mốc 10 câu = câu TRẢ LỜI THẬT (đúng/sai), không tính Bỏ qua (G1, 10/12/2026 · R3#4).
// Nhận dòng gom theo ngày { tong, bo_qua }. Kho chưa trả cột bo_qua thì coi là 0 (luật cũ).
const cauTinhNgayHoc = r => Math.max(0, (r?.tong || 0) - (r?.bo_qua || 0));
function laNgayCoHoc(soCau, datChuoi, ngayRanhDuTu) {
  return datChuoi === true || ngayRanhDuTu === true || (soCau || 0) >= MOC_CAU_CO_HOC;
}

// ============================================================
// ĐIỀU KIỆN NHẬN CHUỖI — NGƯỠNG TỪ ĐANG HỌC  (PG chốt 02/09/2026, bản 4)
// ============================================================
// Xong hết phần ôn bắt buộc mới là ĐIỀU KIỆN CẦN. Ngoài ra em phải có đủ số từ
// đang học, để một em chỉ có 3 từ không gây được chuỗi 100 ngày bằng 3 câu mỗi ngày.
//
//   • Ngày 1                    : luôn đủ điều kiện. Trước đó em chưa có từ nào để
//                                 ôn, nên hoạt động học hợp lệ đầu tiên được coi là
//                                 đã hoàn thành phần ôn của ngày đầu.
//   • Ngày 2–7 (làm quen)       : cần ≥ MOC_TU_ONBOARDING từ đang học.
//   • Từ ngày 8 trở đi          : cần ≥ MOC_TU_DANG_HOC từ đang học.
//
// ⚠️ BẢY NGÀY NÀY KHÔNG PHẢI LÀ MIỄN ÔN TẬP. Em vẫn phải xong phần ôn bắt buộc như
// mọi ngày khác — đây chỉ là nới NGƯỠNG SỐ TỪ cho em mới, vì tuần đầu em chưa kịp
// có 20 từ. Không đủ số từ thì em KHÔNG BỊ PHẠT gì cả, chỉ là chưa nhận được chuỗi.
//
// ⚠️ MỐC NGÀY 1 LÀ NGÀY EM TRẢ LỜI CÂU ĐẦU TIÊN, không phải ngày tạo tài khoản.
// Kho không lưu "ngày từ đầu tiên lên bậc 1" (bảng srs_states chỉ có updated_at, mà
// cột đó đổi mỗi lần em trả lời). PG chốt 02/09/2026 dùng ngày trả lời đầu tiên —
// gần đúng tuyệt đối trong thực tế vì từ lên bậc 1 CHÍNH LÀ nhờ em trả lời nó.
//
// ⚠️ HAI THỨ KHÁC HẲN NHAU, ĐỪNG GỘP (PG chốt 02/09/2026, bản 5):
//   • null  = ĐỌC HỤT, web chưa biết → coi như ngày 1 và CHO QUA. Chặn oan một em
//             vì mạng chập chờn là lấy mất chuỗi thật của em.
//   • false = em CHƯA TỪNG trả lời câu nào → KHÔNG cho qua. Không có ngày 1 thì
//             không có gì để mở chuỗi; ngày rảnh chỉ được GIỮ chuỗi đã có.
// Bản 4 gộp cả hai vào null nên mở web mỗi ngày mà không làm câu nào vẫn lên chuỗi.
const MOC_TU_DANG_HOC = 20;       // từ ngày 8 trở đi
const MOC_TU_ONBOARDING = 15;     // ngày 2-7
const NGAY_ONBOARDING = 7;
function duDieuKienChuoi(soTuDangHoc, ngayDauTien, homNay) {
  if (ngayDauTien === false) return false;             // chưa từng trả lời câu nào
  return (soTuDangHoc || 0) >= mocTuChuoi(ngayDauTien, homNay);
}
// Hôm đó cần bao nhiêu từ đang học mới nhận chuỗi: 0 (ngày 1, hoặc chưa biết / chưa có ngày đầu) · 15 · 20.
function mocTuChuoi(ngayDauTien, homNay) {
  if (!ngayDauTien) return 0;
  const thu = daysBetweenStr(ngayDauTien, homNay || todayStr()) + 1;
  if (!(thu > 1)) return 0;                            // ngày 1 (hoặc ngày lệch âm)
  return thu <= NGAY_ONBOARDING ? MOC_TU_ONBOARDING : MOC_TU_DANG_HOC;
}
// ============================================================
// "TỪ ĐANG HỌC" — MỘT ĐỊNH NGHĨA DUY NHẤT  (PG chốt 02/09/2026, bản 5)
// ============================================================
// Bậc 1 trở lên, TRỪ hai loại:
//   • từ PG ĐÃ DUYỆT cho nghỉ (laDaRetire) — em không phải học nữa,
//   • từ đã VƯỢT kiểm tra cuối bậc 5 (daHoanTatBac5) — học xong hẳn rồi.
// Từ đang CHỜ PG DUYỆT thì VẪN TÍNH: em vẫn đang học nó, chỉ là có một lời xin
// đang chờ. laDaRetire() đã lo đúng chỗ này (nó đòi is_retired mà KHÔNG self_retired).
//
// ⚠️ NHẬN CẢ HAI HÌNH DẠNG. Có chỗ cầm danh sách TỪ (mỗi từ có ._srs), có chỗ chỉ
// cầm danh sách DÒNG srs_states. Trước đây hàm chỉ đọc được hình dạng thứ nhất, mà
// chỗ gọi ở trang học sinh lại đưa vào bk.all — danh sách từ KHÔNG mang _srs. Không
// nổ lỗi gì cả, chỉ lặng lẽ trả về 0, nên mọi em đều bị coi là "0 từ đang học" và
// không ai nhận được chuỗi. Nhận cả hai hình dạng thì không tái diễn được nữa.
// ⚠️ VÀ TRỪ từ MÁY ĐẨY (auto_qua_han) — em chưa trả lời câu nào, đó là lịch sử học giả
// (rà soát 25/11, V4: trước đây 25 từ máy đẩy cũng mở được ngưỡng chuỗi 20 từ).
function laTuDangHoc(st) {
  return (st?.stage || 0) >= 1 && !st?.auto_qua_han && !laDaRetire(st) && !daHoanTatBac5(st);
}
function demTuDangHoc(ds) {
  return (ds || []).filter(x => laTuDangHoc(x?._srs || (x?.word_id ? x : null))).length;
}
// Ngày em trả lời câu ĐẦU TIÊN. Một lượt đọc rất nhỏ (đúng 1 dòng), nhớ lại trong
// phiên nên mỗi lần mở web nhiều lắm hỏi một lần.
// ⚠️ BA GIÁ TRỊ TRẢ VỀ, KHÔNG PHẢI HAI:
//   "2026-08-01" — ngày trả lời đầu tiên.
//   null         — ĐỌC HỤT, chưa biết. duDieuKienChuoi cho qua (không phạt vì mạng).
//   false        — kho trả lời rõ ràng: em CHƯA CÓ lượt nào. duDieuKienChuoi chặn.
// Không được ném lỗi lên: mất chuỗi vì một lượt đọc phụ là đúng thứ phải tránh.
async function ngayHocDauTien(studentId) {
  if (!studentId) return null;
  return nhoTam("ngaydau:" + studentId, async () => {
    const { data, error } = await sb.from("question_attempts").select("answered_at")
      .eq("student_id", studentId).order("answered_at", { ascending: true }).limit(1);
    if (error) return null;                     // đọc hụt — chưa biết
    if (!data || !data.length) return false;    // kho nói rõ: chưa có lượt nào
    return localDateStr(new Date(data[0].answered_at));
  }, 60 * 60 * 1000);
}

// ============================================================
// SRS: cập nhật bậc từ "kết quả đầu ngày"
// ============================================================
// ============================================================
// RẢI NGÀY HẸN ±1 NGÀY  (G1, 10/12/2026 · R1#4)
// ============================================================
// Khoảng 1-3-7-14 làm mọi bộ học thứ Hai dồn ôn vào thứ Sáu. Từ bậc 3 trở lên lệch
// -1/0/+1 ngày theo MÃ TỪ: cố định, tải lại vẫn y hệt, không ngẫu nhiên.
// KHÔNG rải: bậc 1–2 (khoảng ngắn, lệch 1 ngày là lệch nhiều), từ nợ (máy đẩy) và từ
// đang tụt tạm (recover_stage) — những từ đó phải gặp đúng hẹn.
function lechNgayHen(st) {
  if (!st?.word_id || (st.stage || 0) < 3 || st.auto_qua_han || st.recover_stage) return 0;
  let h = 0;
  for (const c of String(st.word_id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 3 - 1;
}
// ============================================================
// "HAY QUÊN" CHỈ TÍNH 30 NGÀY GẦN NHẤT  (L3 · PG "Nâng cấp hết đi" 10/12/2026)
// ============================================================
// Trước đây `lapses` chỉ tăng: sai 2 lần năm ngoái là mãi ôn dày hơn (×0.7, 2 câu/từ)
// → em yếu tuần 9–10 có 59% số từ "hay quên", khối lượng gấp 3–4 (rà soát R1#2).
// Nay: cột `lan_quen_cuoi` (V24) = ngày quên gần nhất; quá `lapse_window_days` (30)
// thì coi như 0 lần, lần quên kế tiếp đếm lại từ 1.
// ⚠️ Kho CHƯA chạy V24: dòng srs (đọc `*`) không có khoá này → giữ luật cũ, không lỗi.
const COT_QUEN = "lan_quen_cuoi";
function soLanQuen(st, cfg = V3_DEFAULTS) {
  const n = (st && st.lapses) || 0;
  if (!n || !(COT_QUEN in st)) return n;
  const han = cfg.memory_formula?.lapse_window_days ?? 30;
  return st[COT_QUEN] && String(st[COT_QUEN]).slice(0, 10) >= addDaysStr(-han) ? n : 0;
}
function nextIntervalDays(cfg, stage, lapses) {
  const iv = cfg.srs_intervals[Math.max(0, Math.min(stage, 5) - 1)] || 1;
  return lapses >= cfg.lapse_threshold ? Math.max(1, Math.round(iv * cfg.lapse_interval_factor)) : iv;
}
// ============================================================
// SAI MỘT LẦN THÌ TỤT TẠM, KHÔNG ĐỔ SẬP  (PG chốt 08/2026)
// ============================================================
// Trước đây trả lời sai là `stage = 1` — từ bậc 5 rơi thẳng về bậc 1. Một lần lỡ
// tay, một hôm mệt, hay một câu khó bất thường là xoá sạch hàng tháng ôn tập, và
// em phải leo lại từ đầu đúng cái từ mình vốn đã nhớ.
//
// Luật mới: tụt ĐÚNG MỘT BẬC và hẹn lại NGAY HÔM SAU. Hôm sau trả lời đúng thì
// trả về đúng bậc cũ — coi như chưa từng tụt. Vẫn sai thì tụt tiếp một bậc nữa,
// lại hẹn hôm sau, cứ thế cho tới khi đúng hoặc chạm bậc 1.
//
// `recover_stage` giữ bậc cần hồi về, và chỉ được ghi ở LẦN TỤT ĐẦU TIÊN của một
// đợt. Ghi đè mỗi lần tụt thì mốc hồi phục tụt theo, và "tụt tạm" biến thành tụt
// thật — đúng thứ luật này sinh ra để tránh.
//
// ⚠️ Cần cột mới `recover_stage` trên Supabase: chạy V8-MIGRATION-BAC-HOI-PHUC.sql.
//    Chưa chạy thì cột trả về undefined, và luật tự thoái về đúng hành vi cũ
//    (tụt một bậc, không hồi) chứ không nổ lỗi.
function applyFirstOfDay(cfg, st, isCorrect) {
  const today = todayStr();
  const s = { ...st };
  const tungTut = !!s.recover_stage;
  if (isCorrect) {
    // Đang trong đợt tụt tạm và trả lời đúng → LEO LẠI ĐÚNG MỘT BẬC (PG chốt 08/2026).
    //
    // Không nhảy thẳng về bậc gốc: tụt 2 bậc rồi đúng một câu mà lấy lại cả 2 bậc
    // thì hai lần sai với một lần sai được thưởng như nhau — em sai càng nhiều
    // càng lợi. Leo từng bậc thì mỗi bậc phải trả bằng đúng một ngày trả lời đúng.
    //
    // Mốc recover_stage chỉ xoá khi đã leo về tới nơi; chưa tới thì giữ nguyên để
    // biết còn nợ mấy bậc, và để lần sai tiếp theo không dời mốc xuống thấp hơn.
    if (s.recover_stage) {
      s.stage = Math.min(s.stage + 1, s.recover_stage);
      if (s.stage >= s.recover_stage) s.recover_stage = null;
    }
    else if (s.stage === 0) s.stage = 1;
    else if (today >= s.next_review_date && s.stage < 5) s.stage += 1;
    // ĐANG Ở BẬC 5, ĐÃ TỚI HẠN, VÀ TRẢ LỜI ĐÚNG → đây chính là lần kiểm tra cuối.
    // Ghi dấu hoàn tất. Từ nay từ này không tự vào bài ôn nữa (xem daHoanTatBac5).
    //
    // ⚠️ Phải đòi ĐÃ TỚI HẠN. Không thì em gặp lại từ ở lượt 2-3 trong cùng buổi
    // (lúc đó ngày hẹn đã bị đẩy sang tương lai) cũng được tính là qua kiểm tra
    // cuối — từ mới lên bậc 5 hôm nay đã biến mất luôn, không có 30 ngày nào cả.
    else if (s.stage === 5 && today >= s.next_review_date && !s[COT_HOAN_TAT])
      s[COT_HOAN_TAT] = today;
    s.correct_days = (s.correct_days || 0) + 1;
    // ⚠️ ĐÚNG MÀ CHƯA TỚI HẠN (luyện sớm trong bài tập) → GIỮ NGUYÊN ngày hẹn (rà soát
    // 25/11, N3). Bản cũ đặt lại hạn = hôm nay + khoảng của bậc HIỆN TẠI mà không lên
    // bậc: em luyện bộ cũ mỗi tuần thì từ bậc 4 kẹt bậc 4 mãi, bậc 5 không bao giờ tới
    // kiểm tra cuối. Từ đang tụt tạm (recover) hay chưa có ngày hẹn thì vẫn đặt như cũ.
    const chuaToiHan = !tungTut && (st.stage || 0) >= 1 && st.next_review_date && today < st.next_review_date;
    if (!chuaToiHan) s.next_review_date = addDaysStr(nextIntervalDays(cfg, s.stage, soLanQuen(s, cfg)) + lechNgayHen(s));
  } else if (!tungTut && (st.stage || 0) >= 1 && st.next_review_date && today < st.next_review_date) {
    // ⚠️ SAI MÀ CHƯA TỚI HẠN (luyện sớm trong bài tập) → KHÔNG ĐỔI LỊCH ÔN (G1, 10/12/2026 · R1#1).
    // Đối xứng với nhánh đúng ở trên: không tụt bậc, không cộng lapses ("hay quên"), giữ ngày hẹn.
    // Câu trả lời vẫn lưu, % đúng vẫn tính. Tới hạn thì lịch ôn tự hỏi lại.
    // Từ đã tới hạn / quá hạn / đang tụt tạm thì vẫn luật cũ (nhánh dưới).
  } else {
    if (s.stage >= 2) {
      s.lapses = soLanQuen(st, cfg) + 1;          // lần quên cũ quá 30 ngày: đếm lại từ 1
      if (COT_QUEN in st) s[COT_QUEN] = today;
      // chỉ đặt mốc ở lần tụt ĐẦU của đợt — xem chú thích ở trên
      if (!s.recover_stage) s.recover_stage = s.stage;
      s.stage = Math.max(1, s.stage - 1);
    } else {
      s.stage = 1;      // bậc 1 sai thì ở nguyên bậc 1, không có gì để tụt
    }
    s.next_review_date = addDaysStr(1);   // sai thì gặp lại ngay hôm sau
  }
  s.last_result_date = today;
  s.updated_at = new Date().toISOString();
  return s;
}
function isMastered(cfg, st) { return st.stage === 5 && (st.correct_days || 0) >= cfg.mastery_min_correct_days; }

// ============================================================
// BẬC 5 CÓ MỘT LẦN KIỂM TRA CUỐI, QUA ĐƯỢC LÀ THÔI  (PG chốt 26/08/2026)
// ============================================================
// Trước đây từ lên tới bậc 5 vẫn quay lại đều đặn 30 ngày một lần, MÃI MÃI. Em học
// từ "cat" từ tháng 3, đúng hết mọi lần, sang tháng 12 nó vẫn nhảy ra bắt ôn lại.
// Danh sách ôn của em cứ dày lên bằng những từ em đã thuộc từ lâu.
//
// Luật mới, đúng ba bước:
//   1. Lên bậc 5  → hẹn kiểm tra cuối sau 30 ngày (đây là lịch sẵn có, không đổi).
//   2. Đúng ngày đó, từ hiện ra ĐÚNG MỘT LẦN.
//   3. Trả lời ĐÚNG  → ghi dấu hoàn tất, từ đó KHÔNG BAO GIỜ tự vào bài ôn nữa.
//      Trả lời SAI   → không ghi dấu gì, chạy tiếp công thức cũ như mọi từ khác.
//
// ⚠️ Dấu hoàn tất là VĨNH VIỄN, kể cả sau này em có làm sai từ đó trong một bài tập
// nào đó. "Không bao giờ tự quay lại" nghĩa đúng như thế. Muốn cho một từ quay lại
// thì phải là thầy/cô chủ động, không phải máy tự quyết.
const COT_HOAN_TAT = "hoan_tat_bac_5";
// Từ này đã VƯỢT QUA lần kiểm tra cuối chưa?
function daHoanTatBac5(st) { return !!(st && st[COT_HOAN_TAT]); }

// ============================================================
// MỘT DANH SÁCH CỘT DUY NHẤT CHO MỌI CÂU ĐỌC srs_states
// ============================================================
// ⚠️ Vì sao phải gom về một chỗ: thiếu một cột ở MỘT câu select là đúng màn hình
// đó âm thầm hiểu sai, các màn hình khác vẫn đúng — nên không ai thấy gì lạ.
// Đã xảy ra hai lần:
//   • thiếu `auto_qua_han` → thẻ bộ từ ghi "xong hết" trong khi bài ôn vẫn ép học;
//   • thiếu `hoan_tat_bac_5` → từ em đã thi xong vẫn bị đếm là "quá hạn".
// Thêm cột mới thì thêm ĐÚNG MỘT DÒNG ở đây, mọi màn hình cùng nhận.
const SRS_COT_CO_BAN = ["word_id", "stage", "correct_days", "lapses", "is_retired",
                        "self_retired", "next_review_date", "auto_qua_han", COT_HOAN_TAT];
// Gọi cotSrs() để lấy danh sách chuẩn; cotSrs("id","student_id") để xin thêm cột.
function cotSrs(...them) {
  return [...new Set([...SRS_COT_CO_BAN, ...them])].join(",");
}

// ============================================================
// "ĐÃ THUỘC" THEO CẢM NHẬN CỦA HỌC SINH  (ngưỡng khích lệ)
// ============================================================
// Bậc 5 + đủ số ngày đúng (isMastered) là tiêu chuẩn CHẶT, phải mất hàng tháng
// mới đạt — treo mãi ở "0 từ đã thuộc" thì em nản.
// Vì vậy giao diện dùng ngưỡng MỀM: mức nhớ >= 75% là được khen "Đã thuộc 🏆".
//
// ⚠️ Ngưỡng này CHỈ để hiển thị và động viên. Nó KHÔNG:
//    • rút từ ra khỏi lịch ôn tập,
//    • đổi bậc hay khoảng cách ôn,
//    • ảnh hưởng tới việc em xin cho nghỉ một từ (xem laChoDuyet bên dưới).
// Nghĩa là em vẫn ôn đều như cũ, chỉ là thấy con số đẹp hơn.
const MASTERY_SHOW_PCT = 75;
function looksMastered(pct) { return (pct || 0) >= MASTERY_SHOW_PCT; }

// ============================================================
// PHÂN LOẠI TỪ CHO TRANG THẦY/CÔ — BỐN NHÓM, KHÔNG CHỒNG LẤN
// ============================================================
// ⚠️ ĐỪNG NHẦM VỚI looksMastered() Ở TRÊN.
//
//   looksMastered (mức nhớ ≥ 75%)  → chỉ để ĐỘNG VIÊN HỌC SINH. Gọi là "Nhớ tốt".
//   nhomTuChoGiaoVien (bậc 5)      → con số THẬT để PG ra quyết định dạy học.
//
// Vì sao phải tách: một từ bậc 3 mức nhớ 80% trông rất khá, nhưng em mới chỉ nhớ
// nó qua ba mốc 1-3-7 ngày. Bậc 5 nghĩa là em còn nhớ sau mốc 30 ngày — khác hẳn.
// PG nhìn bảng để quyết định giao thêm hay ôn lại, nên phải thấy con số chặt.
// Trước đây trang thầy/cô dùng ngưỡng mềm 75%, nên PG thấy "đã thuộc" nhiều hơn
// sự thật rất nhiều.
//
// Bốn nhóm LOẠI TRỪ LẪN NHAU và cộng lại đúng bằng tổng số từ — thứ tự xét dưới
// đây chính là thứ bảo đảm điều đó, đừng đảo.
const NHOM_TU = { DA_BO: "da_bo", CHUA_HOC: "chua_hoc", DA_THUOC: "da_thuoc", DANG_HOC: "dang_hoc" };
function nhomTuChoGiaoVien(srs) {
  const st = srs || {};
  if (laDaRetire(st)) return NHOM_TU.DA_BO;                    // PG đã duyệt cho nghỉ
  // ⚠️ auto_qua_han = máy TỰ ĐẨY lên bậc 1 vì quá hạn bộ được giao, em CHƯA hề
  // trả lời nó lần nào. Không được tính là "đang học" — đó là lịch sử học giả.
  if (!(st.stage > 0) || st.auto_qua_han) return NHOM_TU.CHUA_HOC;
  if (st.stage === 5) return NHOM_TU.DA_THUOC;                 // chuẩn CHẶT của PG
  return NHOM_TU.DANG_HOC;                                     // bậc 1-4
}
// Đếm cả bốn nhóm một lượt. Dùng chung để mọi bảng của PG không bao giờ lệch nhau.
function demNhomTu(dsSrs) {
  const d = { da_thuoc: 0, dang_hoc: 0, chua_hoc: 0, da_bo: 0, tong: 0 };
  (dsSrs || []).forEach(st => { d[nhomTuChoGiaoVien(st)]++; d.tong++; });
  return d;
}

// ============================================================
// HỌC SINH TỰ NHẬN "ĐÃ THUỘC" — XIN, CHỜ THẦY/CÔ DUYỆT (19/08/2026)
// ============================================================
// ⚠️ ĐỔI HẲN CÁCH LÀM. Bản cũ (V7) tin em ngay: đẩy từ lên bậc 3 và hẹn ôn lại
// sau 3 ngày, coi như "âm thầm kiểm chứng". Vấn đề: đó là học sinh TỰ SỬA LỊCH
// ÔN CỦA MÌNH. Em bấm nhầm, hoặc bấm cho nhanh, là từ đó nhảy từ bậc 0 lên bậc 3
// và biến khỏi bài tập hàng ngày — PG không hề biết, cũng không có cách nào lấy
// lại đúng bậc cũ.
//
// Nay: bấm nút chỉ là GỬI YÊU CẦU. Trong lúc chờ PG duyệt, từ vẫn học bình
// thường y như chưa bấm gì — không đổi bậc, không đổi ngày ôn, vẫn vào bài tập,
// vẫn vào Ôn hôm nay khi đến hạn; hạn nộp của bộ xét theo em đã học từ ấy chưa (laTuDaHoc).
//
// ============================================================
// BA TRẠNG THÁI — CHỈ ĐỌC BẰNG HAI HÀM DƯỚI ĐÂY
// ============================================================
//   đang học bình thường : self_retired = false, is_retired = false
//   ĐANG CHỜ DUYỆT       : self_retired = true                       → VẪN HỌC
//   PG ĐÃ DUYỆT cho nghỉ : is_retired = true, self_retired = false   → thôi học
//
// ⚠️ KHÔNG được viết `st.is_retired` để hỏi "từ này thôi học chưa". Dữ liệu cũ
// ghi lúc chờ duyệt là `is_retired = true + self_retired = true` — hỏi kiểu đó
// sẽ tưởng em đã được duyệt và LOẠI từ khỏi việc học, dù PG chưa hề đồng ý.
// Luôn dùng laDaRetire().
function laChoDuyet(st) {
  return !!(st && st.self_retired);
}
function laDaRetire(st) {
  return !!(st && st.is_retired) && !laChoDuyet(st);
}

// ============================================================
// HOÀN THÀNH BỘ TỪ ĐƯỢC GIAO CÓ HẠN
// ============================================================
// Một từ tính là XONG cho mục đích deadline khi học sinh đã ĐƯA ĐƯỢC NÓ VÀO
// LỊCH ÔN — tức đã TRẢ LỜI ít nhất 1 lần ở lượt đầu ngày, đúng hay sai đều được
// (stage >= 1). Bấm "Bỏ qua" thì không tính — xem boQuaTinhLaSai().
// CỐ Ý KHÔNG đòi "đã thuộc" (bậc 5 + đủ số ngày đúng): đạt bậc 5 cần hàng
// tháng theo lịch spaced repetition, không deadline nào trong lớp đạt nổi.
// Từ em xin nghỉ mà thầy/cô CHƯA duyệt: xét như mọi từ khác — đã học rồi thì xong, chưa học thì
// chưa xong (D2b, thầy duyệt 25/12/2026). Xin nghỉ không né được hạn, cũng không làm em thành trễ hạn.
// Cùng một luật với "đã học" ở trang em (laTuDaHoc) → trang em và trang thầy không lệch nhau.
function isWordDoneForDeadline(st) { return laTuDaHoc(st); }
function laTuDaHoc(st) {
  // ⚠️ laDaRetire, KHÔNG hỏi thẳng is_retired: dữ liệu cũ ghi lúc chờ duyệt là is_retired = true +
  // self_retired = true, hỏi thẳng là tưởng đã được miễn trong khi PG chưa đồng ý gì cả.
  if (laDaRetire(st)) return true;              // PG đã duyệt = được miễn
  // ⚠️ Dòng do MÁY TỰ ĐẨY lên bậc 1 (bộ giao quá hạn) KHÔNG phải là đã học xong.
  //
  // Đọc thẳng cột auto_qua_han, KHÔNG đoán. Bản v89 từng đoán bằng ba dấu hiệu
  // (bậc 1 + chưa có ngày đúng + chưa có ngày trả lời) và đoán sai: chức năng
  // "➕ Giao thêm từ" của giáo viên cũng tạo dòng y hệt như thế, nên từ giáo viên
  // tự tay giao bị hiểu nhầm là máy đẩy và bộ có hạn sẽ MÃI MÃI hiện quá hạn.
  //
  // Bỏ ngoại lệ này thì luật tự đẩy TỰ PHÁ CHÍNH NÓ: vừa ghi bậc 1 xong là từ
  // được tính "đã học xong" → bộ coi như hoàn thành → badge quá hạn biến mất →
  // lần sau không kéo vào bài ôn nữa.
  //
  // Ngoại lệ hẹp nhất có thể: chỉ dòng mang cờ. Mọi dòng khác giữ nguyên luật cũ.
  return (st?.stage || 0) >= 1 && !st.auto_qua_han;
}

// ============================================================
// ĐẾM TỪ CHO TRANG EM — MỘT LUẬT, MỘT HÀM (A19 + B1, thầy duyệt 25/12/2026)
// ============================================================
// Trang chủ (getSetStats), chi tiết bộ (soLieuBo) và Tiến độ từng đếm ba kiểu: cùng một bộ mà 20/20, 19/20, 24/25.
//   đã học   = em đã trả lời ở bài tập / bài ôn (bậc ≥ 1, không phải từ máy đẩy) HOẶC thầy đã cho nghỉ.
//              Đã học rồi mới xin nghỉ thì VẪN là đã học. Chỉ xem thẻ thì chưa.
//   đang học = laTuDangHoc TRỪ từ chờ duyệt (V1): thẻ bộ 4 từ từng ghi "4 đang học · 2 chờ duyệt". Ngưỡng 15/20 từ của
//              chuỗi KHÔNG đổi: demTuDangHoc vẫn tính từ chờ duyệt (em vẫn đang học nó).
//   chờ duyệt = ghi riêng.
function soTuRong() {
  return { total: 0, unfinished: 0, learned: 0, mastered: 0, weak: 0, pending: 0, choMoi: 0, nghi: 0,
           due: 0, overdue: 0, maxOverdue: 0, soMax: 0, doneOn: null };
}
// Cộng n từ cùng trạng thái st vào g. pctNho: mức nhớ KHÔNG cộng 5% thẻ ("nhớ tốt") · pct: mức nhớ đang hiện ("còn yếu").
// moc (mocChoToiLuot): từ quá hạn đang chờ tới lượt thì không tính là quá hạn — chỉ Tiến độ dùng (G2); nhãn thẻ bộ phải
// bằng số từ trong mục "Quá hạn N ngày", mà mục ấy có cả từ chờ. total do nơi gọi điền.
// "Còn yếu" ở trang em: ô, thẻ bộ, chip lọc, chấm màu, danh sách mục đều hỏi hàm này. Từ chờ duyệt / chưa học thì không (V1, W1).
function laDangHocEm(st) { return laTuDangHoc(st) && !laChoDuyet(st); }
function laConYeu(st, pct) { return laDangHocEm(st) && pct < 50; }
function congTuEm(g, st, pctNho, { pct = pctNho, n = 1, moc = null } = {}) {
  if (!laTuDaHoc(st)) g.unfinished += n;
  if (laChoDuyet(st)) { g.pending += n; if (!laTuDaHoc(st)) g.choMoi += n; }   // choMoi: chờ duyệt mà CHƯA học — đã đếm ở unfinished
  if (laDaRetire(st)) { g.nghi += n; return; }
  if (laDangHocEm(st)) g.learned += n;
  if (looksMastered(pctNho)) g.mastered += n;
  if (laConYeu(st, pct)) g.weak += n;
  const d = overdueDays(st);
  if (d === null || laChoToiLuot(st, moc)) return;
  g.due += n;
  // Từ máy đẩy (em chưa học) nằm ở mục Ôn hôm nay: là việc hôm nay, không phải "quá hạn ôn"
  if (d === 0 || st.auto_qua_han) return;
  g.overdue += n;
  if (d > g.maxOverdue) { g.maxOverdue = d; g.soMax = 0; }
  if (d === g.maxOverdue) g.soMax += n;
}

// ============================================================
// BẤM "BỎ QUA" CÓ BỊ TÍNH LÀ TRẢ LỜI SAI KHÔNG?  (PG chốt 20/08/2026)
// ============================================================
// LUẬT MỘT CÂU: bỏ qua = trả lời sai, NHƯNG bỏ qua không bao giờ được biến một
// từ CHƯA HỌC thành ĐÃ HỌC.
//
// Vì sao phải có ngoại lệ đó: điều kiện tính XONG cho hạn nộp là "bậc >= 1 và
// không phải từ máy đẩy". Nếu bỏ qua cũng chạy luật sai như mọi lượt khác thì từ
// bậc 0 sẽ nhảy lên bậc 1 — nghĩa là em bấm bỏ qua hết cả bộ 50 từ trong hai
// phút là bộ đó hiện "đã hoàn thành đúng hạn". Đúng chuyện đã xảy ra với từ
// "sensible" của em Phong Test ngày 17/08/2026.
//
// Hai loại từ CHƯA được tính là đã học, nên bỏ qua phải không đụng tới:
//    • bậc 0                : em chưa từng trả lời từ này lần nào
//    • auto_qua_han = true  : máy tự đẩy lên bậc 1 vì bộ giao quá hạn, em vẫn
//                             chưa trả lời lần nào (xem isWordDoneForDeadline)
// Với hai loại đó, bỏ qua = KHÔNG LÀM GÌ, và lượt bỏ qua cũng không được chiếm
// suất "lượt đầu ngày" — để lát sau em quay lại trả lời thật thì lượt ấy vẫn là
// lượt đầu ngày và vẫn đưa được từ vào lịch ôn.
//
// Còn từ em ĐÃ thật sự học (bậc >= 1) thì bỏ qua tính là sai đủ đường: tụt bậc,
// hẹn gặp lại ngay hôm sau, mức nhớ giảm. Ở đó bỏ qua không tạo ra kẽ hở nào —
// từ vốn đã "xong" rồi — nên không cần ngoại lệ.
function boQuaTinhLaSai(st) {
  return (st?.stage || 0) >= 1 && !st?.auto_qua_han;
}

// hasFcMark: em đã LẬT thẻ ghi nhớ của từ này sang mặt sau (dù chỉ 1 lần)
// → cộng 1 lần duy nhất một khoản nhỏ (mặc định 5%). Đây là một CÔNG TẮC bật/tắt,
// không phải điểm cộng dồn: lật lại, mở lại bộ hay học lại đều không cộng thêm.
//
// ⚠️ Từ 27/08/2026 flashcard KHÔNG còn ba nút "Khó nhớ / Bình thường / Dễ nhớ".
// Kho vẫn lưu chữ trong cột `self_rating` (bảng chỉ nhận hard/normal/easy) nhưng đó
// chỉ là chỗ chứa — mọi giá trị, cũ lẫn mới, nay chỉ có nghĩa "em đã xem thẻ này".
function memoryPercentV3(cfg, st, firstOfDayResults, hasFcMark) {
  const bonus = hasFcMark ? (cfg.flashcard_first_bonus ?? 5) : 0;
  if (!st?.stage) return bonus;   // mới chỉ xem flashcard → coi như đã bắt đầu học
  const f = cfg.memory_formula;
  const recent = (firstOfDayResults || []).slice(0, f.accuracy_window_reviews);
  const acc = recent.length ? recent.filter(Boolean).length / recent.length : 0;
  let pct = f.stage_weight * (st.stage / 5) + f.accuracy_weight * acc + bonus;
  pct = Math.max(0, Math.min(100, Math.round(pct)));
  if (pct >= 100 && !isMastered(cfg, st)) pct = 99;
  return pct;
}
// ============================================================
// QUÁ HẠN — dùng chung cho MỌI danh sách (quản trị lẫn học sinh)
// ============================================================
// Số ngày quá hạn của 1 từ. null = chưa học / đã tắt / chưa tới hạn.
function overdueDays(st) {
  if (!st || !st.stage || st.stage < 1 || laDaRetire(st)) return null;
  // ⚠️ CHỐT DUY NHẤT cho câu "từ này còn nợ ôn không". Từ đã vượt qua lần kiểm tra
  // cuối của bậc 5 thì KHÔNG BAO GIỜ còn hạn nữa — dù ngày hẹn cũ trong kho có trôi
  // qua bao lâu. Đặt ở đây vì mọi nơi đếm nợ (thẻ bộ từ, nhãn quá hạn, ô lọc và cột
  // sắp xếp bên quản trị, bảng gộp theo lớp) đều đi qua đúng hàm này.
  if (daHoanTatBac5(st)) return null;
  const d = daysBetweenStr(st.next_review_date, todayStr());
  return d >= 0 ? d : null;   // 0 = đúng hạn hôm nay, >0 = quá hạn
}
// ============================================================
// "TỪ NÀY CÒN NỢ ÔN KHÔNG?" — MỘT CÂU HỎI, MỘT CHỖ TRẢ LỜI
// ============================================================
// ⚠️ ĐỪNG TỰ SO NGÀY (stage > 0 && next_review_date <= today). Công thức viết tay
// đó từng nằm rải ở năm màn hình khác nhau, và khi thêm một trường hợp "hết nợ"
// mới thì chỉ sửa được vài chỗ. Đúng thế đã xảy ra với từ đã qua kiểm tra cuối
// bậc 5: bài ôn thôi không gọi nó nữa, nhưng bảng lớp vẫn đếm nó vào ô "đến hạn"
// của em — em nhìn thấy một món nợ không có cách nào trả.
// overdueDays() là chỗ DUY NHẤT biết đủ mọi trường hợp hết nợ.
function denHanRoi(st) { return overdueDays(st) !== null; }    // hạn hôm nay HOẶC đã trễ
function quaHanRoi(st) { return (overdueDays(st) || 0) > 0; }  // đã trễ hẳn

// Nhãn ngắn hiển thị mức quá hạn — màu tăng dần theo độ trễ.
function overdueBadge(st, opts = {}) {
  const d = overdueDays(st);
  if (d === null) {
    if (!st || !st.stage) return opts.plain ? "" : `<span class="badge">chưa học</span>`;
    if (laDaRetire(st)) return `<span class="badge">đã cho nghỉ</span>`;
    // Đã qua lần kiểm tra cuối của bậc 5 → nói thẳng là xong hẳn. Không được rơi
    // xuống nhánh "[lịch] N ngày nữa ôn" bên dưới: ngày hẹn cũ vẫn còn trong kho nên
    // nhãn sẽ hứa một buổi ôn KHÔNG BAO GIỜ tới.
    if (daHoanTatBac5(st)) return `<span class="badge green">${icon("check")} đã thuộc hẳn</span>`;
    // ⚠️ TỪ ĐANG NỢ (auto_qua_han) KHÔNG ĐƯỢC HỨA MỘT NGÀY Ở TƯƠNG LAI.
    //
    // PG bắt được ngày 19/08/2026: các từ "nợ từ bộ trễ hạn" hiện "[lịch] 6 ngày nữa
    // ôn" trong khi CHÍNH LÚC ĐÓ chúng đang nằm trong mục Ôn hôm nay. Nhãn nói
    // ngược hẳn sự thật.
    //
    // Lý do: từ mang cờ này bị loadDueBuckets kéo vào mục "hôm nay" BẤT KỂ
    // next_review_date, ngày nào cũng vậy, cho tới khi em trả lời hoặc PG cho
    // nghỉ (xem _quaHanBoGiao). Ngày hẹn lưu trong kho vì thế vô nghĩa với chúng
    // — em chưa từng trả lời câu nào nên chưa có gì để mà hẹn.
    if (st.auto_qua_han) return `<span class="badge orange">${icon("flame")} cần học sớm</span>`;
    const left = daysBetweenStr(todayStr(), st.next_review_date);
    return `<span class="badge">${icon("calendar")} ${left} ngày nữa ôn</span>`;
  }
  if (d === 0) return `<span class="badge orange">${icon("flame")} đến hạn hôm nay</span>`;
  if (d >= 7) return `<span class="badge red">${icon("alert")} quá hạn ${d} ngày</span>`;
  if (d >= 3) return `<span class="badge red">${icon("alert")} quá hạn ${d} ngày</span>`;
  return `<span class="badge orange">${icon("alert")} quá hạn ${d} ngày</span>`;
}
// Bản RẤT GỌN cho cột phải — không lặp lại nhãn đã có ở cột Trạng thái,
// chỉ cho biết MỐC NGÀY (lẽ ra ôn / sẽ ôn), vì mức độ trễ đã có badge lo.
function overdueMeta(st) {
  const d = overdueDays(st);
  if (!st || !st.stage) return `<span class="muted">—</span>`;
  if (laDaRetire(st)) return `<span class="muted">không đưa vào bài</span>`;
  // Cùng lý do như overdueBadge: xong hẳn thì không còn mốc ngày nào để nói.
  if (daHoanTatBac5(st)) return `<span class="muted">không cần ôn nữa</span>`;
  if (d === 0) return `<span class="muted">hạn: hôm nay</span>`;
  if (d > 0) return `<span class="muted">lẽ ra ôn ${fmtDate(st.next_review_date)}</span>`;
  // Cùng lý do như overdueBadge: từ đang nợ thì ngày hẹn không có ý nghĩa gì.
  if (st.auto_qua_han) return `<span class="muted">chưa trả lời lần nào</span>`;
  return `<span class="muted">ôn tiếp ${fmtDate(st.next_review_date)}</span>`;
}

// Gom mức quá hạn của nhiều từ → dùng cho tiêu đề bộ / lớp / học sinh
// moc (tuỳ chọn, xem mocChoToiLuot): từ quá hạn thuộc phần "chờ tới lượt" đếm vào `cho`,
// KHÔNG vào `od` — nhãn "bỏ quên" chỉ nói từ em thật sự bỏ (G2 · R2#3).
function overdueSummary(states, moc) {
  let due = 0, od = 0, max = 0, cho = 0;
  states.forEach(st => {
    const d = overdueDays(st);
    if (d === null) return;
    if (d === 0) due++;
    else if (laChoToiLuot(st, moc)) cho++;
    else { od++; if (d > max) max = d; }
  });
  return { due, od, max, cho };
}
// "QUÁ HẠN" CỦA TRANG THẦY — MỘT ĐỊNH NGHĨA (đề xuất A1, 10/12/2026).
// boQuen = từ quá hạn (overdueDays > 0) mà KHÔNG chờ tới lượt; cho = quá hạn nhưng chờ tới lượt.
// Từ nợ (auto_qua_han) luôn vào boQuen. Số to mọi ô "quá hạn"/"bỏ quên" ở admin = boQuen;
// cho chỉ ghi phụ "· N chờ tới lượt". RPC V25 (qua_han_that) phải ra đúng boQuen.
function demQuaHanThat(states, moc) {
  const s = overdueSummary(states || [], moc);
  return { boQuen: s.od, cho: s.cho };
}
// ============================================================
// "CHỜ TỚI LƯỢT" ≠ "BỎ QUÊN" — MỘT MỐC CHUNG CHO MỌI Ô/NHÃN  (R2#3 · F2 · G2 10/12/2026)
// ============================================================
// Em giữ chuỗi (dấu flow / ngày rảnh) mọi ngày kể từ hạn của một từ mà từ vẫn còn đến
// hạn → em đã làm HẾT phần được giao, từ đó là phần vượt trần 50 (bk.hoanLai bên trang
// em). Không tính lại luật trần — chỉ đọc dấu ngày, nguồn chung với chuỗi.
//   giu(ngay)  → em giữ chuỗi ngày đó chưa (trang thầy: flow/visit · trang em: ngayChuoi)
//   homNay     → hôm nay đã giữ → mọi từ còn đến hạn đều đang chờ tới lượt
//   n          → số ngày giữ liền tới hôm qua; từ quá hạn d ≤ n ngày là phần chờ
// Từ nợ (auto_qua_han, bộ trễ hạn) KHÔNG BAO GIỜ là "chờ tới lượt".
function mocChoToiLuot(giu) {
  const homNay = !!giu(todayStr());
  let n = 0;
  while (n < NGAY_NGHI_TRA && giu(addDaysStr(-(n + 1)))) n++;
  return { homNay, n };
}
const laOdCho = (d, moc) => !!moc && d > 0 && (moc.homNay || d <= moc.n);
function laChoToiLuot(st, moc) { return !!st && !st.auto_qua_han && laOdCho(overdueDays(st), moc); }
// Dấu ngày bên trang thầy (docDauNgayAdmin) → hàm giu cho mocChoToiLuot.
const giuTheoDau = (flow, nghi) => d => !!(flow?.has(d) || nghi?.has(d));
// ============================================================
// TÓM TẮT 1 BỘ TỪ — gom mọi cảnh báo thành ĐÚNG MỘT nhãn
// (cái nghiêm trọng nhất) + một dòng số liệu nhỏ. Chi tiết đầy đủ
// nằm bên trong khi mở bộ ra, không bày hết ra tiêu đề.
//   i = { total, mastered, learning, due, od, odMax, pending, alert,
//         deadline, dlOver, dlLate, unfinished }
// ============================================================
// opt.gonHan: nơi gọi ĐÃ có badge nhỏ "🔥 N" riêng (badgeHanBo bên trang quản trị)
// thì bỏ nhãn dài "N từ đến hạn hôm nay" đi — hai cái cùng nói một con số nằm cạnh
// nhau chỉ làm dòng dài ra mà không thêm thông tin nào.
function setSummaryBadge(i, opt = {}) {
  // ⚠️ "ĐÃ HỌC XONG BỘ" KHÔNG MÂU THUẪN VỚI "CÓ TỪ ĐẾN HẠN ÔN".
  //
  // Chuỗi if/else dưới đây trả về nhãn ĐẦU TIÊN khớp, mà "đến hạn ôn" đứng trước
  // "đã học xong bộ". Hậu quả PG gặp thật: em Tùng học đủ từ của CẢ HAI bộ, nhưng
  // bộ AUG W2 (không còn từ tới lịch ôn) ghi "[tick] Đã học xong bộ", còn bộ AUG W3
  // (9 từ tới lịch ôn hôm nay) chỉ ghi "[lửa] 9 từ đến hạn hôm nay" — nhìn vào tưởng
  // bộ W3 em chưa học xong.
  //
  // Học xong bộ là chuyện ĐÃ RỒI (em đã đụng hết từ), còn đến hạn ôn là việc của
  // hôm nay. Hai thứ khác nhau nên phải hiện cả hai, không được cái này che cái kia.
  //
  // Dấu tick kèm SỐ (PG chốt 08/2026), và tách hẳn hai trường hợp bằng MÀU:
  //   [tick] xanh — xong bộ và CHẮC CHẮN không trễ hạn
  //   [tick] cam  — xong bộ nhưng hạn đã trôi qua, không dám khẳng định là đúng hạn
  //   (Pop sticker 11/2026: cùng biểu tượng check, phân biệt bằng MÀU + title như trước)
  //
  // Chỉ tô xanh khi thật sự chắc: bộ không có hạn, hoặc hạn còn chưa tới, hoặc
  // biết ngày em học nốt từ cuối (doneOn) và ngày đó không quá hạn. Trang quản trị
  // không tải ngày làm bài của từng từ (33 em × vài nghìn từ, quá nặng) nên rơi
  // vào ô "không biết" — và ở ô đó tô xanh là KHEN NHẦM một em nộp muộn.
  //
  // Không cần cờ riêng cho "30/30 giả": từ bị MÁY đẩy lên bậc 1 vì quá hạn mang
  // auto_qua_han, mà isWordDoneForDeadline đã tính chúng là CHƯA xong. Nên bộ kiểu
  // đó luôn còn unfinished > 0 và không bao giờ chạm tới dấu tick này.
  const chacDungHan = !i.deadline || !i.dlOver || (i.doneOn && i.doneOn <= i.deadline);
  // opt.boSo (thẻ bộ trang em, A27): số "20/20" đã có cạnh thanh → bỏ nhãn; hạn đã qua thì nói bằng CHỮ, điện thoại không rê chuột được.
  const xong = i.total && !i.unfinished
    ? opt.boSo ? (chacDungHan ? "" : `<span class="badge orange">${icon("calendar")} hạn đã qua</span> `) : (chacDungHan
        ? `<span class="badge green" title="Đã học hết ${i.total} từ trong bộ, không trễ hạn">${icon("check")} ${i.total}/${i.total}</span> `
        : `<span class="badge orange" title="Đã học hết ${i.total} từ, nhưng hạn học xong đã qua">${icon("check")} ${i.total}/${i.total}</span> `)
    : "";
  if (i.dlOver && i.unfinished)
    // ⚠️ HAI LOẠI "QUÁ HẠN" KHÁC NHAU, PHẢI NHÌN RA NGAY.
    //
    //   [lịch] calendar TRỄ HẠN (của BỘ) — hạn thầy/cô đặt đã qua mà em chưa học hết bộ.
    //   [ngủ]  sleep    QUÁ HẠN (của TỪ) — từ đã tới ngày ôn theo lịch mà em không vào làm.
    //
    // Trước đây cả hai cùng icon cảnh báo và cùng màu đỏ, chỉ khác chữ nằm GIỮA câu —
    // PG phải đọc hết mới phân biệt được. Nay khác hẳn ICON và chữ khác nhau ngay
    // TỪ ĐẦU ("Trễ hạn…" / "N từ quá hạn…"), nên liếc qua là biết.
    return `<span class="badge red" title="Hạn ${fmtDate(i.deadline)} đã qua mà còn ${i.unfinished} từ chưa học">${icon("calendar")} Trễ hạn ${i.dlLate} ngày · ${i.unfinished} chưa học</span>`;
  if (i.od)
    // soMax (trang em): số từ trễ ĐÚNG odMax ngày — "8 từ quá hạn · 2 ngày" trong khi mục "Quá hạn 2 ngày" chỉ có 4 từ (D1a)
    return xong + `<span class="badge red" title="Có ${i.od} từ đã qua ngày ôn mà chưa ôn — lâu nhất ${i.odMax} ngày">${icon("sleep")} ${i.soMax || i.od} từ quá hạn · ${i.odMax} ngày${i.soMax < i.od ? ` · ${i.od - i.soMax} từ ít ngày hơn` : ""}</span>`;
  if (i.deadline && !i.dlOver && i.unfinished && daysBetweenStr(todayStr(), i.deadline) <= 3) {
    const d = daysBetweenStr(todayStr(), i.deadline);
    return `<span class="badge orange" title="Hạn ${fmtDate(i.deadline)}">${icon("clock")} ${d === 0 ? "Hạn hôm nay" : d === 1 ? "Hạn ngày mai" : `Còn ${d} ngày`} · ${i.unfinished} từ chưa học</span>`;
  }
  if (i.due && !opt.gonHan)
    return xong + `<span class="badge orange">${icon("flame")} ${i.due} từ đến hạn hôm nay</span>`;
  if (i.total && i.mastered >= i.total)
    return `<span class="badge green">${icon("check")} ${opt.chuDu || "Đã thuộc cả bộ"}</span>`;
  // Đã học hết từ trong bộ = HOÀN THÀNH bài giao, dù chưa "thuộc" hết.
  // Dùng lại đúng cái chip ở trên, không dựng nhãn thứ hai: hai chỗ tự viết chữ
  // riêng là hai chỗ sẽ lệch nhau khi ai đó sửa một bên.
  if (xong || (opt.boSo && i.total && !i.unfinished)) return xong.trim();
  if (i.deadline)
    return `<span class="badge">${icon("clock")} ${fmtDate(i.deadline)}</span>`;
  return "";
}
// Các việc giáo viên phải tự tay xử lý — gói thành 1 nhãn ngắn, chi tiết ở tooltip
function setBlockerBadge(i) {
  const parts = [];
  if (i.pending) parts.push(`${i.pending} từ chờ duyệt`);
  if (i.alert) parts.push(`${i.alert} từ thiếu câu`);
  if (!parts.length) return "";
  const n = (i.pending || 0) + (i.alert || 0);
  return `<span class="badge orange" title="${esc(parts.join(" · "))}">${icon("alert")} ${n} việc cần xử lý</span>`;
}
// Dòng số liệu nhỏ, không dùng badge — mắt lướt qua chứ không phải đọc
function setSummaryStats(i) {
  const bits = [`<b>${i.mastered}</b>/${i.total} thuộc`];
  if (i.learning) bits.push(`${i.learning} đang học`);
  // Lấy ĐÚNG số "chưa học" đã đếm được (bậc 0), không lấy tổng trừ hai số kia:
  // "đã thuộc" và "đang học" từng chồng lấn nhau nên phép trừ cho ra số sai —
  // từ bậc 5 mà mức nhớ thấp bị đẩy nhầm sang "chưa học".
  if (i.chuaHoc > 0) bits.push(`${i.chuaHoc} chưa học`);
  return `<span class="stat-line" style="margin:0">${bits.join(" · ")}</span>`;
}

// Trạng thái hiển thị: có đánh dấu flashcard nhưng chưa làm bài tập → "Đã xem flashcard"
// pct (tuỳ chọn): mức nhớ. Truyền vào thì từ đạt ngưỡng khích lệ 75% sẽ được
// gọi thẳng là "Đã thuộc" cho khớp với badge xanh 🏆 bên cạnh — tránh cảnh
// badge khen "đã thuộc" mà chữ lại ghi "đang ôn", học sinh không hiểu.
function stageLabel(st, hasFcMark, pct) {
  const stage = st?.stage || 0;
  // Từ do MÁY tự đẩy lên bậc 1 vì bộ quá hạn: em chưa trả lời câu nào, nên không
  // được ghi "Đang học" — nhãn đó khiến thầy/cô tưởng em đã bắt đầu.
  // Thay đúng CHỮ trong badge sẵn có, không thêm badge thứ hai: dòng từ đã chật.
  // ⚠️ Nói rõ VÌ SAO từ này nằm trong lịch ôn. "⏳ chưa học" đứng cạnh badge
  // "🔥 đến hạn hôm nay" thì PG không biết hai cái nói về chuyện gì — một cái là
  // NGUỒN GỐC (máy tự đưa vào vì bộ trễ hạn), cái kia là LỊCH (hôm nay tới hạn ôn).
  if (st?.auto_qua_han) return "⏳ nợ từ bộ trễ hạn";
  if (stage === 0) return hasFcMark ? "Đã xem flashcard" : "Mới";
  // "Nhớ tốt", KHÔNG phải "Đã thuộc": "đã thuộc" thật là bậc 5 (§4b-5, rà soát 25/11 V5).
  if (pct !== undefined && looksMastered(pct)) return "Nhớ tốt";
  return STAGE_VI[stage];
}

// ============================================================
// Chuẩn hóa viết hoa phương án (yêu cầu 1)
// mode='lower': tất cả thường; mode='cap': tất cả viết hoa chữ đầu
// ============================================================
function normalizeOptions(options, capMode) {
  return options.map(o => {
    const s = String(o).trim();
    if (!s) return s;
    return capMode === "cap" ? s[0].toUpperCase() + s.slice(1) : s[0].toLowerCase() + s.slice(1);
  });
}

// ============================================================
// TẢI DỮ LIỆU 1 BỘ TỪ
// ============================================================
// ⚠️ MỘT BỘ TỪ, MỘT LƯỢT ĐỌC — DÙNG LẠI CHO CẢ MẤY MÀN LIỀN NHAU.
//
// Em mở bộ → xem flashcard → vào bài tập là ba màn nối nhau trong vài giây, mà mỗi
// màn lại đọc lại đúng bốn bảng ấy từ đầu. Trên mạng di động ở Việt Nam mỗi lượt
// mất vài trăm mili giây, nên em ngồi nhìn màn hình trắng đếm tới năm giây.
//
// Đệm này an toàn vì nằm chung _qCache: MỌI lệnh ghi đều gọi bustQueryCache()
// (xem wrapWrites trong common.js), nên em vừa trả lời một câu là đệm sạch ngay và
// lượt sau đọc lại số mới. Nó chỉ gộp những lượt đọc TRÙNG NHAU trong vài giây.
// ============================================================
// NỘI DUNG TỪ CỦA MỘT BỘ — ĐỆM RIÊNG 5 PHÚT (TỐC ĐỘ T2, 10/12/2026)
// ============================================================
// Kho thật (SOI-TRUY-VAN-CHAM, PG chạy 10/12): câu này ~260 ms máy chủ MỖI lần —
// nặng nhất trong các câu web hiện tại còn gọi. Trước T2 nó nằm trong gói bộ, mà
// gói bộ bị xoá sau MỖI câu em trả lời (xoaGoiCuaEm) → lượt sau đọc lại nguyên nội
// dung từ dù em trả lời thì nội dung không đổi một chữ.
// Nay tách ra: khai báo đúng bốn bảng nội dung, nên chỉ thầy/cô sửa kho từ mới xoá;
// em ghi srs/lượt/phiên thì giữ. Hạn 5 phút = cùng hạn với danh mục từ gọn (TU_GON_TTL).
// ⚠️ Vẫn STRICT: đọc hụt thì ném, và nhoTam không nhớ lần hỏng.
function docNdBoChoEm(setId) {
  return nhoTam(`ndbo:${setId}`, async () => {
    const kqW = await fetchAllCo(() => sb.from("vocab_words")
      .select("*, word_senses(*, word_synonyms(*)), questions(*)")
      .eq("set_id", setId).order("created_at").order("id"));
    if (!kqW.complete) throw new Error("Không tải được danh sách từ của bộ này: " + (kqW.error || "chưa rõ nguyên nhân"));
    return kqW.rows;
  }, 5 * 60 * 1000, ["vocab_words", "word_senses", "word_synonyms", "questions"]);
}
function loadSetBundle(studentId, setId) {
  return nhoTam(`bundle:${studentId}:${setId}`, () => _loadSetBundleThat(studentId, setId));
}
async function _loadSetBundleThat(studentId, setId) {
  // ⚠️ TOÀN BỘ HÀM NÀY LÀ ĐỌC ĐỂ RA QUYẾT ĐỊNH, KHÔNG PHẢI ĐỌC ĐỂ HIỂN THỊ.
  // Nó quyết định em học từ nào, ở bậc nào, câu nào đã đúng rồi. Đọc hụt một
  // dòng srs là web tưởng từ đó chưa học bao giờ, dạy lại và ghi đè bậc cũ.
  // Vì vậy mọi truy vấn ở đây đều STRICT (hỏng thì ném lỗi) và chia lô.
  const words = await docNdBoChoEm(setId);
  const wordIds = (words || []).map(w => w.id);
  let srsMap = {}, correctQ = {}, todayByWord = {}, fcMarks = {}, fodByWord = {};
  if (wordIds.length) {
    const t0 = dauNgayVN(todayStr());
    const [srs, atts, marks] = await Promise.all([
      // ⚠️ KHÔNG truyền khoá lật trang ở đây — CỐ Ý. Đây là dữ liệu của MỘT bộ, vài
      // trăm dòng là cùng, tức gọn trong một trang. Lối mốc phải hỏi thêm MỘT lượt
      // nữa để chắc chắn đã hết (xem daDoTran), nên với bảng nhỏ nó ĐẮT HƠN: 2 lượt
      // thay vì 1. Chỉ dùng lối mốc cho những câu quét cả bảng.
      docTheoLo(wordIds, lo => sb.from("srs_states").select("*")
        .eq("student_id", studentId).in("word_id", lo).order("id"),
        "Không tải được tiến độ các từ trong bộ"),
      // Lượt chơi game KHÔNG được tính là "đã làm câu này rồi", nếu không em chơi
      // game xong là hết câu để học nghiêm túc.
      // ⚠️ KHÔNG dùng .neq("exercise_kind","game"). Trong PostgreSQL, dòng có
      // exercise_kind = NULL (toàn bộ lịch sử CŨ, trước khi có cột này) sẽ bị
      // điều kiện NULL <> 'game' LOẠI MẤT — em mở bộ cũ ra thấy như chưa từng
      // học câu nào. Phải nói rõ "khác game HOẶC rỗng".
      docTheoLo(wordIds, lo => sb.from("question_attempts")
        .select("word_id,question_id,exercise_kind,result,is_first_of_day,answered_at")
        .eq("student_id", studentId).in("word_id", lo).or("exercise_kind.neq.game,exercise_kind.is.null")
        .order("answered_at", { ascending: false }).order("id"),
        "Không tải được lịch sử làm bài của bộ"),
      docTheoLo(wordIds, lo => sb.from("flashcard_marks").select("word_id,self_rating")
        .eq("student_id", studentId).in("word_id", lo).order("id"),
        "Không tải được dấu thẻ ghi nhớ")
    ]);
    (srs || []).forEach(s => srsMap[s.word_id] = s);
    (marks || []).forEach(m => fcMarks[m.word_id] = m.self_rating);
    // ⚠️ CÂU ĐÚNG CHỈ TẠM NGHỈ, QUÁ MỐC LÀ DÙNG LẠI (luật 03/09, mocTaiDungCau) — cùng mốc
    // với buổi ôn, chuông và bảng chi tiết của thầy/cô. Bản cũ chặn MỌI lượt đúng từ trước
    // tới nay: câu điền từ làm đúng một lần là dạng ấy của bộ hết bài VĨNH VIỄN, em thấy
    // "đã báo giáo viên" mà chuông thầy đếm 0 (rà soát R3#2, 09/12/2026).
    // `>` chứ không `>=`: đúng BẰNG mốc là dùng lại được, như buildReviewItems.
    const mocDungLai = mocTaiDungCau(await loadConfig());
    (atts || []).forEach(a => {
      if (a.result === "correct" && a.question_id && a.answered_at > mocDungLai) {
        const k = normAttemptKind(a.exercise_kind);
        (correctQ[k] = correctQ[k] || new Set()).add(a.question_id);
      }
      if (a.answered_at >= t0) (todayByWord[a.word_id] = todayByWord[a.word_id] || []).push(a);
      if (a.is_first_of_day) (fodByWord[a.word_id] = fodByWord[a.word_id] || []).push(a.result === "correct");
    });
  }
  return {
    words: (words || []).map(w => ({
      ...w,
      word_senses: (w.word_senses || []).sort((a, b) => a.sort_order - b.sort_order),
      // Truy vấn ở đầu hàm đã lấy đủ nghĩa + ví dụ + đồng nghĩa, nên đánh dấu để
      // napNoiDungChoTu khỏi đọc lại khi em bấm ⚡ Ưu tiên ngay trong trang bộ từ.
      _ndDayDu: true,
      _srs: srsMap[w.id] || null,
      _mark: fcMarks[w.id] || null,
      _todayAttempts: todayByWord[w.id] || [],
      _fodResults: fodByWord[w.id] || [],
      // lọc theo LOẠI CÂU TRONG KHO, và loại bỏ câu đã đúng Ở CHÍNH DẠNG ĐANG LÀM
      _availQ: mode => (w.questions || []).filter(q => q.is_active
        && qKind(q) === bankKindFor(mode) && !(correctQ[mode] || _EMPTY_SET).has(q.id))
    })),
    correctQ
  };
}
const v3SynsOf = w => (w.word_senses || []).flatMap(se => (se.word_synonyms || []).map(sy => sy.synonym_text));

// ============================================================
// TỪ ĐA NGHĨA / ĐA LOẠI TỪ
// Một từ như "attack" vừa là danh từ vừa là động từ, mỗi nghĩa lại có bộ đồng nghĩa
// riêng. Nếu gộp phẳng thì sẽ hỏi "attack" mà đáp án đồng nghĩa lại thuộc nghĩa khác
// → học sinh chọn đúng vẫn bị chấm sai. Vì vậy đơn vị ra đề KHÔNG phải là "từ" mà là
// "NGHĨA của từ" (sense): mỗi nghĩa thành một câu hỏi riêng, mang theo đúng loại từ và
// đúng bộ đồng nghĩa của chính nghĩa đó.
// ============================================================

// Viết tắt loại từ cho gọn, hiện ngay cạnh từ đang hỏi: attack (v.)
const POS_SHORT = {
  noun: "n.", verb: "v.", adjective: "adj.", adj: "adj.", adverb: "adv.", adv: "adv.",
  pronoun: "pron.", preposition: "prep.", conjunction: "conj.", interjection: "interj.",
  phrase: "cụm từ", idiom: "thành ngữ", "phrasal verb": "cụm động từ"
};
function posShort(pos) {
  const p = String(pos || "").trim().toLowerCase();
  if (!p) return "";
  return POS_SHORT[p] || p.replace(/[()]/g, "");
}
// Nhãn hiển thị: "attack (v.)" — không có loại từ thì chỉ còn "attack"
function termWithPos(term, pos) {
  const p = posShort(pos);
  return p ? `${term} (${p})` : String(term);
}

// Bung 1 từ thành danh sách nghĩa dùng được cho dạng bài đang hỏi.
// need = "def" (cần có định nghĩa) | "syn" (cần có ít nhất 1 từ đồng nghĩa)
function sensesOf(w, need) {
  return (w.word_senses || []).map(se => ({
    word_id: w.id,
    term: w.term,
    phonetic: w.phonetic || "",
    sense_id: se.id,
    pos: se.part_of_speech || "",
    def: (se.definition || "").trim(),
    syns: (se.word_synonyms || []).map(s => (s.synonym_text || "").trim()).filter(Boolean)
  })).filter(s => need === "syn" ? s.syns.length : s.def);
}
// Cả bộ từ có bao nhiêu nghĩa dùng được — dùng để trộn phương án nhiễu
function allSensesOf(words, need) { return (words || []).flatMap(w => sensesOf(w, need)); }

// ============================================================
// XOAY VÒNG NGHĨA TRONG BÀI ÔN (§4.5c)
// ============================================================
// Bài ôn chỉ hỏi 1 nghĩa/từ mỗi lần. Từ đa nghĩa (attack: cuộc tấn công / công
// kích) mà cứ hỏi mãi một nghĩa thì nghĩa kia hàng tuần không gặp lại.
//
// ⚠️ VÌ SAO XÁC ĐỊNH, KHÔNG BỐC NGẪU NHIÊN: ngẫu nhiên có thể trúng đi trúng lại
// một nghĩa và bỏ quên nghĩa còn lại. Ở đây chọn theo LỊCH SỬ: nghĩa lâu chưa
// được hỏi nhất (đọc từ question_attempts.sense_id, gom sẵn vào w._senseSeen) ra
// trước; nghĩa chưa gặp lần nào được ưu tiên tuyệt đối. Nghĩa vừa hỏi bị đẩy
// xuống cuối, nên lâu dài em gặp đủ mọi nghĩa.
//
// ⚠️ (n.)/(v.) CÙNG MỘT NGHĨA LÕI TÍNH LÀ MỘT (xem §4.5c): "collapse (n.) sự sụp
// đổ" và "collapse (v.) sụp đổ" là một nghĩa ở hai từ loại — gộp thành một nhóm
// xoay vòng để không bắt em học đi học lại cùng một nghĩa. "attack" lõi khác nhau
// (cuộc tấn công ≠ công kích) nên vẫn là hai nhóm, vẫn xoay đủ.
//
// w._senseSeen rỗng (từ chưa hỏi lần nào) → mọi nghĩa "chưa gặp" → chọn theo thứ tự sort_order. Vẫn xác định, chỉ là chưa xoay theo lịch sử.
function chonNghiaXoayVong(w, need) {
  const senses = sensesOf(w, need);
  if (senses.length <= 1) return senses[0] || null;
  const seen = w._senseSeen || {};                     // sense_id -> ISO mốc gặp gần nhất
  const lan = s => seen[s.sense_id] || "";             // chưa gặp -> "" (đứng trước mọi mốc thật)
  const thuTu = new Map(senses.map((s, i) => [s.sense_id, i]));   // sort_order, để hoà thì ổn định
  // gộp các nghĩa CÙNG LÕI thành một nhóm xoay vòng
  const nhom = new Map();
  for (const s of senses) {
    const k = loiNghia(s.def) || ("#" + s.sense_id);   // lõi rỗng thì tự đứng riêng
    if (!nhom.has(k)) nhom.set(k, []);
    nhom.get(k).push(s);
  }
  // trong một nhóm: nghĩa lâu chưa gặp nhất ra trước; hoà thì theo sort_order
  const chonTrongNhom = g => g.slice().sort((a, b) =>
    (lan(a) < lan(b) ? -1 : lan(a) > lan(b) ? 1 : 0)
    || (thuTu.get(a.sense_id) - thuTu.get(b.sense_id)))[0];
  // giữa các nhóm: nhóm có mốc gặp GẦN NHẤT nhỏ nhất (lâu chưa gặp nhất) ra trước
  const nhomList = [...nhom.values()].map(g => ({
    g,
    moc: g.reduce((mx, s) => (lan(s) > mx ? lan(s) : mx), ""),
    thuTuNho: g.reduce((mn, s) => Math.min(mn, thuTu.get(s.sense_id)), Infinity)
  }));
  nhomList.sort((a, b) =>
    (a.moc < b.moc ? -1 : a.moc > b.moc ? 1 : 0) || (a.thuTuNho - b.thuTuNho));
  return chonTrongNhom(nhomList[0].g);
}

// ============================================================
// TRẠNG THÁI TỪNG DẠNG BÀI của 1 bộ (cho màn chọn dạng)
// Bộ này có câu cho dạng `mode` không — để "Nên làm trước" không trỏ vào dạng mở ra là "Chưa có bài" (thầy duyệt 25/12, ý 8).
// Chỉ bốn dạng của nhóm ấy: hai dạng điền từ cần câu trong kho, gõ theo nghĩa cần nghĩa, nghe cần mỗi từ.
function coCauChoDang(words, mode) {
  return words.some(w => MODES_V3[mode].bank ? w._availQ(mode).length : mode === "listen_type" || sensesOf(w, "def").length);
}
// Trả về map: mode -> { inProgress: session|null, completedToday, completedTotal }
// ============================================================
// Đếm số dòng khớp điều kiện mà KHÔNG tải dòng nào về (HEAD + count).
// Dùng cho những con số kiểu "em đã làm tổng cộng bao nhiêu lượt": chính xác
// tuyệt đối, không phụ thuộc phân trang, và gần như không tốn băng thông.
async function getModeStatuses(studentId, setId) {
  // ⚠️ BỎ .limit(300). Một em học một bộ suốt năm học có thể vượt xa 300 lượt, và
  // lúc đó con số "đã làm bao nhiêu lượt" âm thầm bị cắt cụt mà không ai biết.
  //
  // Nay tách làm ba câu hỏi RIÊNG, mỗi câu hỏi đúng thứ mình cần:
  //   • lượt đang dở      → lọc thẳng status = in_progress (rất ít dòng)
  //   • lượt xong hôm nay → lọc thẳng theo ngày (rất ít dòng)
  //   • tổng số lượt xong → ĐẾM, không tải dòng nào về
  // Vừa đúng tuyệt đối, vừa nhẹ hơn hẳn cách cũ.
  const today = todayStr();
  // ⚠️ .select() PHẢI ĐỨNG TRƯỚC .eq(). Thư viện Supabase chỉ cho lọc SAU khi đã
  // chọn cột — viết ngược lại là lỗi ngay ở dòng đầu.
  const cua = (cols, opt) => sb.from("study_sessions").select(cols, opt)
    .eq("student_id", studentId).eq("set_id", setId).eq("kind", "exercise");
  const modes = Object.keys(MODES_V3);
  let dangDo, xongHomNay, tongXong;
  try {
    [dangDo, xongHomNay, tongXong] = await Promise.all([
      fetchAllStrict(() => cua("*").eq("status", "in_progress")
        .order("created_at", { ascending: false }).order("id")),
      fetchAllStrict(() => cua("mode").eq("status", "completed")
        .eq("session_date", today).order("id")),
      // ⚠️ MỘT CÂU HỎI CHO CẢ BẢY DẠNG, KHÔNG PHẢI BẢY CÂU.
      // Bản cũ bắn một câu ĐẾM riêng cho từng dạng bài — bảy lượt đi mạng chỉ để
      // lấy bảy con số. Em bấm "Chọn dạng bài" là ngồi chờ cả bảy lượt đó xong.
      // Nay đọc đúng MỘT cột `mode` của những lượt đã xong rồi tự đếm dưới máy:
      // vẫn chính xác tuyệt đối (fetchAllStrict lật hết trang, không cắt cụt như
      // .limit cũ), mà chỉ tốn một lượt.
      fetchAllStrict(() => cua("mode").eq("status", "completed").order("id"))
    ]);
  } catch (e) {
    throw new Error("Không tải được tiến độ bài tập của bộ này: " + (e?.message || e));
  }
  const demXong = {};
  (tongXong || []).forEach(r => demXong[r.mode] = (demXong[r.mode] || 0) + 1);
  const st = {};
  modes.forEach(m => st[m] = { inProgress: null, completedToday: 0, completedTotal: demXong[m] || 0 });
  // lượt dở KHÔNG tự hủy, kể cả ngày cũ — giữ nguyên chủ ý cũ
  (dangDo || []).forEach(s => { const m = st[s.mode]; if (m && !m.inProgress) m.inProgress = s; });
  (xongHomNay || []).forEach(s => { const m = st[s.mode]; if (m) m.completedToday++; });
  return st;
}

// Bỏ dở một phiên. Trả về true nếu kho đã xác nhận.
// ⚠️ CHỈ ĐƯỢC BỎ PHIÊN ĐANG LÀM DỞ. Không có `.eq("status","in_progress")` thì một
// lượt "huỷ" đến muộn (em bấm Thoát rồi mạng mới nhả) có thể ghi đè lên phiên VỪA
// HOÀN THÀNH → lượt đó không còn tính là xong, chuỗi ngày học đứt oan.
// ⚠️ Và phải hứng lỗi: bản cũ không đọc { error } nên "đã thoát" luôn hiện ra kể
// cả khi kho không nhận, để lại phiên ma chặn lượt sau.
async function cancelSession(sessionId) {
  const { error } = await sb.from("study_sessions")
    .update({ status: "abandoned", updated_at: new Date().toISOString() })
    .eq("id", sessionId).eq("status", "in_progress");
  if (error) { console.warn("cancelSession:", error.message); return false; }
  return true;
}

// ============================================================
// DỰNG CÂU HỎI
// ============================================================
// ============================================================
// CHE CHỖ TRỐNG TRONG CÂU ĐIỀN TỪ
// ============================================================
// ⚠️ Bản cũ làm thẳng: sentence.replace(answer, "______"). Nếu chuỗi `answer`
// KHÔNG có mặt nguyên văn trong câu (khác hoa/thường, hoặc câu dùng dạng chia
// khác) thì replace không đổi gì và đề bài hiện ra NGUYÊN CÂU KÈM ĐÁP ÁN. Em
// nhìn thấy đáp án ngay trên đề, chọn đúng 100%, và lịch ôn ghi nhận là em nhớ.
//
// Trả về đề đã che, hoặc null nếu không tìm được chỗ nào để che — lúc đó câu này
// KHÔNG dùng được, phải bỏ chứ không được hỏi.
function cheChoTrong(sentence, answer) {
  const cau = String(sentence || "");
  const ans = String(answer || "").trim();
  if (!cau || !ans) return null;
  // \b không hoạt động với dấu nháy hay dấu gạch nối trong từ, nên tự dựng ranh
  // giới: hai bên phải là ký tự KHÔNG PHẢI chữ cái.
  const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp("(^|[^A-Za-zÀ-ỹ])(" + esc(ans) + ")(?![A-Za-zÀ-ỹ])", "i");
  if (!re.test(cau)) return null;
  const de = cau.replace(re, "$1______");
  // Chốt cuối: sau khi che, đáp án KHÔNG được còn sót lại ở chỗ khác trong đề.
  const conSot = new RegExp("(^|[^A-Za-zÀ-ỹ])" + esc(ans) + "(?![A-Za-zÀ-ỹ])", "i");
  return conSot.test(de) ? null : de;
}

// Bộ phương án có dùng được không: đủ số lượng, không rỗng, không trùng nhau, và
// có ĐÚNG MỘT đáp án đúng. Bốn phương án mà hai cái giống hệt nhau thì em chọn
// cái nào cũng "đúng một nửa" — câu hỏi vô nghĩa.
function boPhuongAnHopLe(options, correct) {
  if (!Array.isArray(options) || options.length !== SO_PHUONG_AN) return false;
  const sach = options.map(o => String(o ?? "").trim());
  if (sach.some(o => !o)) return false;
  if (new Set(sach.map(o => o.toLowerCase())).size !== sach.length) return false;
  return Number.isInteger(correct) && correct >= 0 && correct < options.length;
}

// Dựng bộ phương án ĐÃ LỌC TRÙNG. Trả về null nếu không gom nổi 2 phương án khác
// nhau — lúc đó câu này không dùng được.
//
// ⚠️ Vì sao phải lọc trùng ở đây chứ không tin vào nguồn nhiễu: PG có thể có cùng
// một từ ở hai bộ khác nhau (chính trang quản trị có mục cảnh báo trùng từ). Khi
// đó nhiễu lấy được đúng chữ của đáp án, và đề hiện ra hai phương án giống hệt
// nhau — em chọn cái nào cũng có lý, còn máy thì chấm sai một nửa số lần.
// ⚠️ ĐÚNG BỐN LỰA CHỌN, KHÔNG ÍT HƠN (PG chốt 21/08/2026).
//
// Trước đây gom được 2 phương án là đã cho hỏi. Câu trắc nghiệm 2 lựa chọn thì
// em đoán bừa cũng đúng một nửa, và lịch ôn ghi nhận như em nhớ thật.
//
// Không gom nổi 4 thì TRẢ VỀ NULL — chỗ gọi phải đi tìm nguồn nhiễu rộng hơn
// (xem SO_PHUONG_AN và cách nới nguồn ở startExerciseSession), chứ không hạ
// chuẩn câu hỏi xuống.
const SO_PHUONG_AN = 4;
function dungBoPhuongAn(dapAn, nhieu, capMode) {
  const chuan = t => String(t ?? "").trim();
  const dung = normalizeOptions([chuan(dapAn)], capMode)[0];
  if (!dung) return null;
  const daCo = new Set([dung.toLowerCase()]);
  const ra = [dung];
  for (const n of (nhieu || [])) {
    const v = normalizeOptions([chuan(n)], capMode)[0];
    if (!v || daCo.has(v.toLowerCase())) continue;
    daCo.add(v.toLowerCase());
    ra.push(v);
    if (ra.length >= SO_PHUONG_AN) break;
  }
  if (ra.length < SO_PHUONG_AN) return null;
  const options = shuffle(ra);
  const correct = options.indexOf(dung);
  return boPhuongAnHopLe(options, correct) ? { options, correct } : null;
}

function buildChoiceItem(w, mode, allWords) {
  const otherTerms = () => shuffle(allWords.filter(x => x.id !== w.id).map(x => x.term)).slice(0, 12);

  // CHỌN NGHĨA ĐÚNG — hỏi theo TỪNG NGHĨA. w._sense do nơi gọi gắn vào;
  // nếu không có thì lấy nghĩa đầu (giữ tương thích với chỗ gọi cũ).
  if (mode === "meaning_mc") {
    const se = w._sense || sensesOf(w, "def")[0];
    if (!se) return null;
    const correct = se.def;
    // Phương án nhiễu lấy từ NGHĨA của các từ khác — loại luôn các nghĩa khác của
    // chính từ này, vì chúng cũng "đúng" theo cách hiểu của học sinh.
    // lấy dư (12) để còn chỗ lọc trùng — xem chú thích ở nhieuCungDang
    const distractors = shuffle([...new Set(
      allSensesOf(allWords, "def").filter(x => x.word_id !== w.id && x.def !== correct).map(x => x.def)
    )]).slice(0, 12);
    if (!distractors.length) return null;
    const bo = dungBoPhuongAn(correct, distractors, "cap");
    if (!bo) return null;
    return { word_id: w.id, term: w.term, kind: mode, question_id: null,
             sense_id: se.sense_id, pos: se.pos,
             prompt: termWithPos(w.term, se.pos), options: bo.options,
             correct: bo.correct };
  }

  // CHỌN TỪ ĐỒNG NGHĨA — đáp án phải là đồng nghĩa CỦA ĐÚNG NGHĨA đang hỏi.
  if (mode === "synonym_pick_mc") {
    const se = w._sense || sensesOf(w, "syn")[0];
    if (!se || !se.syns.length) return null;
    const correct = se.syns[Math.floor(Math.random() * se.syns.length)];
    // Nhiễu không được trùng đồng nghĩa của BẤT KỲ nghĩa nào của từ này,
    // nếu không sẽ có 2 phương án cùng đúng.
    const banned = new Set(v3SynsOf(w).map(s => s.toLowerCase()));
    const others = shuffle([...new Set(
      allSensesOf(allWords, "syn").filter(x => x.word_id !== w.id)
        .flatMap(x => x.syns).filter(s => !banned.has(s.toLowerCase()))
    )]).slice(0, 12);
    // Không đủ đồng nghĩa thì mượn thêm chính các TỪ khác làm nhiễu — thà thế còn
    // hơn bỏ câu, và em vẫn phải phân biệt được đâu là đồng nghĩa thật.
    const pool = others.length >= 3 ? others : [...others, ...otherTerms()];
    // Nhiễu lấy từ otherTerms() có thể trùng chính đáp án hoặc trùng nhau —
    // lúc đó câu có hai phương án cùng đúng, phải lọc chứ không được hỏi.
    const bo = dungBoPhuongAn(correct, pool, "lower");
    if (!bo) return null;
    return { word_id: w.id, term: w.term, kind: mode, question_id: null,
             sense_id: se.sense_id, pos: se.pos,
             prompt: termWithPos(w.term, se.pos), options: bo.options,
             hintDef: se.def || "",
             correct: bo.correct };
  }

  // GÕ TỪ THEO NGHĨA / THEO ĐỒNG NGHĨA: cho gợi ý rồi bắt em tự viết ra mặt chữ.
  // Khó hơn hẳn dạng trắc nghiệm cùng nội dung (chọn nghĩa / chọn đồng nghĩa) vì
  // không có 4 phương án để loại trừ — đây mới là thứ đi thi cần.
  // KHÔNG cần kho câu: gợi ý lấy thẳng từ nghĩa và từ đồng nghĩa đã nhập sẵn.
  if (mode === "meaning_type" || mode === "synonym_type") {
    const need = mode === "synonym_type" ? "syn" : "def";
    const se = w._sense || sensesOf(w, need)[0];
    if (!se) return null;
    // Từ chưa có đồng nghĩa thì bỏ qua chứ không hỏi khống — thà ít câu còn hơn
    // đưa em một đề trống không trả lời được.
    const goiY = mode === "synonym_type"
      ? (se.syns && se.syns.length ? se.syns[Math.floor(Math.random() * se.syns.length)] : null)
      : (se.def || null);
    if (!goiY) return null;
    // Đề đưa MỘT từ trong nhóm đồng nghĩa, nhưng cả nhóm đều đúng như nhau.
    // alt = những từ còn lại (trừ chính từ đang hiện trên đề, viết lại nó thì
    // chỉ là chép đề chứ không chứng minh được là em nhớ).
    const alt = mode === "synonym_type"
      ? (se.syns || []).filter(s => normTyped(s) !== normTyped(goiY)) : [];
    return { word_id: w.id, term: w.term, kind: mode, question_id: null,
             sense_id: se.sense_id || null, pos: se.pos || "",
             answer: w.term, prompt: goiY, meaning: se.def || "", alt,
             // Cả nhóm đồng nghĩa đều đúng — nhưng từ nào cũng phải viết đúng chính tả.
             dapAn: [w.term, ...alt],
             hint: w.term.length, first: w.term[0] };
  }

  // NGHE → VIẾT LẠI: máy đọc từ, học sinh gõ lại. KHÔNG cần kho câu.
  // Gợi ý là nghĩa tiếng Việt (để em định hướng nếu nghe không rõ), không lộ mặt chữ.
  if (mode === "listen_type") {
    const se = w._sense || sensesOf(w, "def")[0];
    return { word_id: w.id, term: w.term, kind: mode, question_id: null,
             sense_id: se?.sense_id || null, pos: se?.pos || "",
             answer: w.term, say: w.term, meaning: se?.def || "", phonetic: w.phonetic || "",
             dapAn: [w.term],
             hint: w.term.length, first: w.term[0] };
  }

  const qs = w._availQ(mode);
  if (!qs.length) return null;
  const q = qs[Math.floor(Math.random() * qs.length)];
  const c = q.content || {};

  if (mode === "cloze_mc") {
    const sentence = c.sentence || "";
    const prompt = cheChoTrong(sentence, c.answer);
    if (!prompt) return null;             // không che được → đề sẽ lộ đáp án
    // đáp án ở đầu câu → mọi phương án viết hoa; ở giữa câu → mọi phương án viết thường
    const capMode = prompt.trim().indexOf("______") === 0 ? "cap" : "lower";
    // Phương án nhiễu phải CÙNG DẠNG với đáp án, nếu không đáp án tự lộ ra là
    // cái duy nhất chia đúng thì (xem dangCuaDapAn).
    const nhieu = nhieuCungDang(w, allWords, dangCuaDapAn(w.term, c.answer));
    const bo = dungBoPhuongAn(c.answer, nhieu, capMode);
    if (!bo) return null;
    return { word_id: w.id, term: w.term, kind: mode, question_id: q.id, sense_id: q.sense_id || null,
             prompt, options: bo.options, correct: bo.correct };
  }

  // Điền từ TỰ GÕ — dùng CHUNG kho câu với cloze_mc, chỉ khác là không cho phương án.
  // Kèm gợi ý số chữ cái + chữ cái đầu để em không bí hoàn toàn.
  if (mode === "cloze_type") {
    const sentence = c.sentence || "";
    const ans = String(c.answer || "");
    if (!ans) return null;
    // ⚠️ GỢI Ý ĐẾM THEO ĐÚNG DẠNG CHIA TRONG CÂU.
    //
    // Từ 26/08/2026 em gõ dạng gốc cũng được tính đúng (xem checkTyped). Nhưng gợi
    // ý vẫn đếm theo dạng chia mà CÂU ĐANG CẦN, vì đó là đáp án khớp chỗ trống —
    // gợi ý phải chỉ về câu trả lời đẹp nhất, không phải về đáp án dễ nhất.
    const de = cheChoTrong(sentence, ans);
    if (!de) return null;                 // không che được → đề sẽ lộ đáp án
    return { word_id: w.id, term: w.term, kind: mode, question_id: q.id, sense_id: q.sense_id || null,
             prompt: de,
             // dapAn chỉ ghi dạng chia mà câu cần; việc "gõ dạng gốc cũng đúng"
             // nằm ở MỘT CHỖ DUY NHẤT là checkTyped, không rải ra từng dạng bài.
             answer: ans, dapAn: [ans], hint: ans.length, first: ans[0] };
  }

  return null;   // dạng khác đã bị bỏ
}

// ============================================================
// SAI CÂU THÌ GIẢI NGHĨA CẢ BỐN PHƯƠNG ÁN (§4.5g) — GẮN SẴN VÀO CÂU LÚC DỰNG BUỔI
// ============================================================
// ⚠️ Bản cũ tra nghĩa LÚC EM TRẢ LỜI SAI, trong curBundle.all / curBuckets.all — và cả
// hai đều rỗng đúng lúc ấy: gói bài tập không có .all, curBuckets bị danhDauBucketsCu()
// xoá ngay sau khi lưu, còn danh mục buổi ôn là bản gọn (word_senses: []). Hậu quả: mọi
// câu sai, ôn lẫn bài tập, không hiện một dòng nghĩa nào (rà soát R3#1, 09/12/2026).
// Nay: lúc dựng buổi đã có đủ từ nguồn → ghi CHUỖI nghĩa vào chính câu (nghiaPA cho các
// phương án, tuDayDu cho dạng gõ). Câu được cất trong phiên nên mở lại trang vẫn còn.
// Lỗi mạng khi nạp nghĩa của từ nhiễu KHÔNG được chặn buổi học: thiếu thì để trống.
async function ganGiaiNghia(items, kho) {
  const chuan = x => String(x || "").trim().toLowerCase().replace(/[.,;:!?]+$/, "");
  const theoMa = new Map(), theoMat = new Map();
  for (const w of kho || []) {
    if (!w || !w.id) continue;
    const cu = theoMa.get(w.id);
    if (!cu || (!(cu.word_senses || []).length && (w.word_senses || []).length)) theoMa.set(w.id, w);
    const t = chuan(w.term);
    // phương án điền từ hay ở dạng chia ("attacked") chứ không phải từ gốc
    for (const m of [t, ...["s", "ed", "ing"].map(d => chiaTheoDang(t, d))])
      if (m && !theoMat.has(m)) theoMat.set(m, w);
  }
  // Từ nhiễu của buổi ôn đến từ danh mục gọn (chưa có nghĩa) → nạp đúng những từ ấy, một lượt.
  const canNap = new Set();
  for (const it of items) for (const o of it.options || []) {
    const w = theoMat.get(chuan(o));
    if (w && !w._ndDayDu && !(w.word_senses || []).length) canNap.add(w);
  }
  if (canNap.size) {
    try { await napNoiDungChoTu([...canNap]); }
    catch (e) { console.warn("Chưa nạp được nghĩa phương án nhiễu —", e?.message || e); }
  }
  const theoNghia = new Map(), theoDN = new Map();
  for (const w of kho || []) for (const se of (w && w.word_senses) || []) {
    const d = chuan(se.definition);
    if (d && !theoNghia.has(d)) theoNghia.set(d, w);
    for (const sy of se.word_synonyms || []) {
      const t = chuan(sy.synonym_text);
      if (t && !theoDN.has(t)) theoDN.set(t, { w, se });
    }
  }
  const nhan = se => `${se.part_of_speech ? `(${se.part_of_speech}) ` : ""}${se.definition || ""}`.trim();
  const moTa = w => (w.word_senses || []).map(nhan).filter(Boolean).join(" · ");
  for (const it of items) {
    if (it.options) {
      // Ba kiểu phương án: TỪ (điền từ) → mọi nghĩa · NGHĨA → từ mang nghĩa ấy ·
      // ĐỒNG NGHĨA → đồng nghĩa với từ nào.
      it.nghiaPA = it.options.map((o, k) => {
        const t = chuan(o);
        // đáp án điền từ có thể chia bất quy tắc ("went") → lấy thẳng từ đang hỏi
        const w = it.kind === "cloze_mc" && k === it.correct ? theoMa.get(it.word_id) : theoMat.get(t);
        if (w) return moTa(w);
        const n = theoNghia.get(t);
        if (n) return n.term;
        const d = theoDN.get(t);
        return d ? `≈ ${d.w.term}${d.se.definition ? ` · ${d.se.definition}` : ""}` : "";
      });
    } else if (!it.group) {
      const w = theoMa.get(it.word_id);
      if (w) it.tuDayDu = { term: w.term, phonetic: w.phonetic || "",
        word_senses: (w.word_senses || []).map(se => ({ part_of_speech: se.part_of_speech || "",
          definition: se.definition || "",
          word_synonyms: (se.word_synonyms || []).map(sy => ({ synonym_text: sy.synonym_text })) })) };
    }
  }
  return items;
}

// So khớp câu trả lời tự gõ: bỏ qua hoa/thường, khoảng trắng thừa và dấu câu.
// Chấp nhận cả dạng gốc của từ (vd câu cần "adapted", em gõ "adapt" → vẫn tính đúng)
// vì mục tiêu là nhớ TỪ, không phải bắt bẻ ngữ pháp.
function normTyped(s) {
  return String(s || "").toLowerCase().trim()
    .replace(/[.,!?;:"'’“”()\[\]]/g, "").replace(/\s+/g, " ");
}
// ⚠️ ĐÃ BỎ HẲN HỘP "Ý EM LÀ ...?"  (PG chốt 21/08/2026)
//
// Trước đây gõ lệch một chữ thì web hỏi lại "ý em là adapt?" rồi cho em chọn —
// tức là cho em BIẾT đáp án rồi mới chấm. PG chốt: bài gõ từ phải đúng chính tả,
// không có đường vòng nào.
//
// Ba thứ của tính năng đó đã XOÁ HẲN, đừng dựng lại: hàm đo khoảng cách chữ
// (khoangCachChu), hàm dò gần đúng (gapGanDung) và màn hỏi lại (hoiGanDung bên
// trang học sinh). Có phép thử quét cả ba tên này trong mã.

// ============================================================
// CHẤM BÀI GÕ TỪ — PHẢI ĐÚNG CHÍNH TẢ, ĐỦ CHỮ  (PG chốt 21/08/2026)
// ============================================================
// ⚠️ ĐỔI LUẬT, KHÔNG PHẢI SỬA LỖI. Trước đây chấm rất dễ dãi: nhận cả dạng chia
// khác, cả từ cùng gốc, và bỏ qua dấu nháy. Hậu quả thật (đã đo trên chính code
// cũ): em gõ "corn" cho đáp án "corner" → TÍNH ĐÚNG. "cove" cho "cover" → ĐÚNG.
// "cant" cho "can't" → ĐÚNG. Đó là ba từ vựng khác hẳn nghĩa.
//
// PG chốt: bài gõ từ thì phải viết ĐÚNG CHÍNH TẢ, ĐỦ CHỮ mới tính đúng.
//
// CÒN ĐƯỢC BỎ QUA: hoa/thường và khoảng trắng thừa hai đầu — đó không phải lỗi
// chính tả, và bàn phím điện thoại tự viết hoa chữ đầu.
// KHÔNG CÒN ĐƯỢC BỎ QUA: dấu nháy ('), dấu gạch nối (-), dấu chấm câu, và mọi
// dạng chia khác của từ.
//
// ⚠️ Vẫn nhận NHIỀU ĐÁP ÁN cho một câu (item.alt): dạng đồng nghĩa cho đề một từ
// trong nhóm, cả nhóm đều đúng như nhau. Đó là chuyện "câu này có mấy đáp án
// đúng", KHÔNG phải chuyện chấm chính tả dễ dãi.
// Chuẩn hoá TRƯỚC KHI SO CHÍNH TẢ. Chỉ bỏ những thứ KHÔNG phải chính tả:
//   • hoa/thường — bàn phím điện thoại tự viết hoa chữ đầu
//   • khoảng trắng thừa
//   • dấu câu ở HAI ĐẦU (dấu chấm, phẩy, ngoặc kép...) — em quen gõ hết câu
//   • dấu nháy cong ’ và gạch dài – mà bàn phím tự đổi
// ⚠️ TUYỆT ĐỐI KHÔNG bỏ dấu nháy ' và gạch nối - NẰM TRONG TỪ: chúng là một phần
// của chính tả. "can't" khác "cant", "well-known" khác "well known".
function chuanChinhTa(s) {
  return String(s || "")
    .replace(/[\u2018\u2019]/g, "'")          // ’ ‘ → '
    .replace(/[\u2013\u2014]/g, "-")          // – — → -
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/^[\s"\u201c\u201d([]+/, "")     // dấu mở ở đầu
    .replace(/[\s"\u201c\u201d)\].,!?;:]+$/, "")  // dấu đóng và dấu kết câu ở cuối
    .trim();
}
function checkTyped(input, item) {
  const a = chuanChinhTa(input);
  if (!a) return false;
  // item.dapAn là danh sách đáp án TƯỜNG MINH do lúc dựng câu ghi sẵn. Câu cũ đang
  // nằm dở trong phiên của em thì chưa có trường này → dùng lại cách suy cũ để
  // không làm hỏng bài em đang làm.
  const nhan = (item.dapAn && item.dapAn.length ? item.dapAn
                : [item.answer, item.term, ...(item.alt || [])])
    .filter(Boolean).map(chuanChinhTa);
  if (nhan.includes(a)) return true;

  // ============================================================
  // CHẤM BÀI CHỈ CÓ HAI LUẬT  (PG chốt 27/08/2026)
  // ============================================================
  // ⚠️ ĐẢO LẠI luật chốt 21/08. Lần trước đòi gõ ĐÚNG dạng chia mà câu đang cần:
  // chỗ trống cần "attacked" mà em gõ "attack" là chấm SAI. PG nay chốt lại:
  //
  //   "phải gõ đúng chính tả 100%, chỉ là không cần đúng dạng _ed hay _ing —
  //    gõ đúng từ gốc là được"
  //
  // Đây là bài học TỪ VỰNG, không phải bài chia động từ. Em nhớ mặt chữ của từ là
  // đạt mục đích; bắt đúng cả thì quá khứ là chấm sang một môn khác.
  //
  // ⚠️ VẪN PHẢI ĐÚNG CHÍNH TẢ. Dùng lại ĐÚNG wordsMatch của engine — cùng cái đang
  // canh việc gắn câu vào từ và chặn câu đánh dấu nhầm từ. Nó chỉ nhận dạng chia và
  // dạng gốc, KHÔNG so khớp gần đúng:
  //
  //   nhận:    attack ↔ attacked · corner ↔ corners · cover ↔ covered
  //   từ chối: corner ✗ corn · cover ✗ cove · adapt ✗ adopt · adapt ✗ adapter
  //            can't ✗ cant · teacher ✗ teach
  //
  // ⚠️ VÀ CHỈ THÊM ĐÚNG MỘT THỨ: TỪ GỐC.
  //
  // Máy KHÔNG tự chia đuôi để đoán xem em gõ thế có đúng không nữa. Mọi cách đoán
  // đều đã đẻ ra từ khác hẳn nghĩa: "hop" ra "hoped", "belief" ra "believes",
  // "take" ra "taked". Đoán khéo tới đâu cũng vẫn là đoán.
  //
  // PG soạn câu thì đã bọc sẵn dạng chính xác trong `**...**`, và dạng đó nằm ở
  // item.dapAn rồi — nên nó đã được nhận ở dòng `nhan.includes(a)` bên trên. Việc
  // duy nhất còn thiếu là cho em gõ TỪ GỐC: câu cần "attacked" mà em gõ "attack"
  // thì vẫn tính đúng, vì đây là bài học TỪ VỰNG chứ không phải bài chia động từ.
  //
  // ⚠️ Chỉ thêm ĐÚNG item.term. Nhóm đồng nghĩa (item.alt) đã nằm sẵn trong item.dapAn
  // rồi — chúng là chữ THẦY/CÔ GÕ RA, tức là luật 2. Máy không biết "từ gốc" của một
  // từ đồng nghĩa là gì và cũng không được phép đoán.
  return chuanChinhTa(item.term) === a;
}

// muon (lượt làm lại từ sai, D4 R1 · R2): mảng từ được MƯỢN cho đủ cặp nối. Có muon thì pool chỉ còn vài từ, xếp kiểu khác — xem
// xepLamLai. Dòng mượn mang word_id: null + muon: mã từ → không ai ghi lượt trả lời cho nó: finishMatching và submitMatchingGroup
// bỏ qua dòng không có word_id, kho cũng không đòi (phien_con_thieu, V15/V16). Luật học của từ mượn không đổi.
function buildMatchingItems(pool, mode, muon = null) {
  // Mỗi "câu" là 1 nhóm 4-5 cặp.
  //
  // ⚠️ XÁC ĐỊNH — KHÔNG SHUFFLE. Cùng một pool luôn ra cùng cách chia nhóm, nên:
  //   • question_order của phiên tái dựng được (khớp item_index của V15),
  //   • phép thử đo được (không phụ thuộc may rủi),
  //   • từ nào không xếp được thì lần nào cũng thế, dễ thấy để sửa nội dung.
  // Bàn nối HIỂN THỊ vẫn được trộn lúc vẽ (renderMatchingGroup), nên em không thấy
  // hai cột xếp thẳng hàng.
  const need = mode === "matching_synonym" ? "syn" : "def";
  let senses = allSensesOf(pool, need);

  const items = [];

  // Chọn vế phải XÁC ĐỊNH: đi lần lượt (theo thứ tự đồng nghĩa đã nhập), lấy cái
  // đầu tiên chưa bị dùng trong nhóm. Dạng nghĩa chỉ có một lựa chọn.
  const chonVePhai = (s, daDung) => {
    const ds = mode === "matching_synonym" ? (s.syns || []) : [s.def];
    for (const r of ds) {
      if (!r) continue;
      if (!daDung.has(normTyped(r))) return r;
    }
    return null;
  };

  // Một dòng KHÔNG được vào nhóm nếu trùng một trong ba thứ với dòng đã có:
  //   • vế phải  → có nhiều cách nối cùng đúng, câu hỏi vô nghĩa
  //   • word_id  → hai nghĩa của CÙNG một từ: submitMatchingGroup gộp kết quả hai
  //                nghĩa làm một (ghi theo word_id), nên nghĩa thứ hai coi như
  //                không được chấm. Đẩy sang nhóm khác để mỗi nghĩa được chấm riêng.
  //   • nhãn     → hai dòng hiện chữ y hệt (vd "bank (n.)" hai lần) thì em không
  //                phân biệt được đang nối cái nào.
  const dungDuoc = (group, s, daRight) => {
    if (chonVePhai(s, daRight) == null) return false;
    const label = normTyped(termWithPos(s.term, s.pos));
    return !group.some(g => g.word_id === s.word_id || normTyped(g.label) === label);
  };

  // Mỗi NGHĨA của từ sai đều phải có chỗ (hai nghĩa một từ không đứng chung nhóm). Chia đều từ sai vào các nhóm trước, rồi mới
  // mượn: chỉ có một nhóm thì mượn cho đủ 4 cặp, nhiều nhóm thì chỉ nhóm dưới 3 cặp mới phải mượn.
  const xepLamLai = () => {
    const veCua = g => new Set(g.map(x => normTyped(x.right)));
    const them = (g, s, laMuon) => g.push({ word_id: s.word_id, sense_id: s.sense_id, pos: s.pos, term: s.term,
      label: termWithPos(s.term, s.pos), right: normalizeOptions([chonVePhai(s, veCua(g))], "lower")[0], ...(laMuon ? { muon: s.word_id } : {}) });
    const nhom = Array.from({ length: Math.ceil(senses.length / 5) }, () => []);
    for (const s of senses) {
      let g = nhom.filter(x => x.length < 5 && dungDuoc(x, s, veCua(x))).sort((a, b) => a.length - b.length)[0];
      if (!g) nhom.push(g = []);
      them(g, s);
    }
    const nguon = allSensesOf(muon, need);
    for (const g of nhom) if (nhom.length === 1 || g.length < 3)
      for (const s of nguon) { if (g.length >= 4) break; if (dungDuoc(g, s, veCua(g))) them(g, s, true); }
    const ra = nhom.filter(g => g.length >= 2).map(group => ({ kind: mode, group: group.map(x => x.muon ? { ...x, word_id: null } : x) }));
    ra.khongXep = [];      // các từ này em vừa làm xong: không phải thiếu câu, đừng bảo em nhắn thầy/cô
    return ra;
  };
  if (muon) return xepLamLai();

  // ⚠️ leftover TRƯỚC ĐÂY ĐƯỢC GOM RỒI VỨT ĐI.
  //
  // Hai từ đồng nghĩa với nhau (hoặc hai nghĩa dịch giống nhau) thì dòng thứ hai
  // rơi vào leftover — và biến mất khỏi bài, vĩnh viễn không được hỏi. Em không
  // bao giờ gặp từ đó ở dạng nối từ, PG cũng không biết.
  //
  // Nay xếp thành nhiều VÒNG: mỗi vòng gom những nghĩa còn lại thành nhóm mới
  // (lúc này chúng ở nhóm khác nên không còn trùng nhau), thử đồng nghĩa khác
  // nếu có. Dừng khi một vòng không xếp thêm được gì nữa.
  const xepMotVong = (ds) => {
    const conLai = [];
    let group = [], daRight = new Set();
    const chot = () => {
      if (group.length >= 2) items.push({ kind: mode, group });
      else conLai.push(...group.map(g => g._s));     // nhóm 1 dòng thì để dành vòng sau
      group = []; daRight = new Set();
    };
    for (const s of ds) {
      if (!dungDuoc(group, s, daRight)) { conLai.push(s); continue; }
      const right = chonVePhai(s, daRight);
      daRight.add(normTyped(right));
      group.push({ word_id: s.word_id, sense_id: s.sense_id, pos: s.pos,
                   term: s.term, label: termWithPos(s.term, s.pos),
                   right: normalizeOptions([right], "lower")[0], _s: s });
      if (group.length === 5) chot();
    }
    chot();
    return conLai;
  };

  let con = senses;
  // Trần 6 vòng: đủ cho mọi trường hợp thật, mà vẫn không thể thành vòng lặp vô tận.
  for (let vong = 0; vong < 6 && con.length; vong++) {
    const truoc = con.length;
    con = xepMotVong(con);
    if (con.length >= truoc) break;        // không tiến thêm được nữa
  }
  // Nhét nốt những dòng còn lại vào nhóm nào còn chỗ và không đụng ba luật trên.
  const conCuoi = [];
  for (const s of con) {
    const nhom = items.find(it => it.group.length < 5
      && dungDuoc(it.group, s, new Set(it.group.map(g => normTyped(g.right)))));
    if (nhom) {
      const right = chonVePhai(s, new Set(nhom.group.map(g => normTyped(g.right))));
      nhom.group.push({ word_id: s.word_id, sense_id: s.sense_id, pos: s.pos,
                        term: s.term, label: termWithPos(s.term, s.pos),
                        right: normalizeOptions([right], "lower")[0] });
    } else conCuoi.push(s);
  }
  // ⚠️ Còn sót thì phải NÓI RA, không được im lặng.
  //
  // Ba từ cùng dịch là "to lớn" thì THẬT SỰ không thể nối trong cùng một nhóm —
  // hỏi kiểu đó là có nhiều cách nối cùng đúng. Nhưng đó là chuyện phải báo cho
  // em (và cho PG) biết, chứ không phải lặng lẽ xoá từ khỏi bài như trước.
  items.khongXep = conCuoi.map(s => termWithPos(s.term, s.pos));
  // Dọn trường phụ _s trước khi trả về — nó chỉ dùng trong lúc xếp nhóm và sẽ bị
  // ghi thẳng vào cột question_order của phiên nếu để lại.
  items.forEach(it => it.group.forEach(g => { delete g._s; }));
  return items;
}

// ============================================================
// TẠO / TIẾP TỤC PHIÊN — theo TỪNG DẠNG BÀI
// Trả về {session, resumed} | {locked, used} | {empty, outOfQ}
// ============================================================
// ============================================================
// NGUỒN PHƯƠNG ÁN NHIỄU DỰ PHÒNG
// ============================================================
// Chỉ dùng khi bộ hiện tại quá ít từ để gom đủ 4 lựa chọn. Lấy một nhúm từ bất kỳ
// trong kho làm nhiễu — nhiễu không cần phải là từ em đang học, chỉ cần là từ
// tiếng Anh có nghĩa để em phải phân biệt.
//
// Nạp MỘT LẦN cho mỗi lần mở trang. Đọc hụt thì KHÔNG ném lỗi (không được vì một
// đường dự phòng mà làm chết cả buổi học) — nhưng cũng KHÔNG được im lặng.
//
// ⚠️ LỖI THẬT PG BÁO. Bản cũ trả về mảng rỗng và nuốt luôn nguyên nhân. Những từ
// cần mượn nhiễu vì thế rơi vào danh sách "hết câu / thiếu nội dung", và màn hình
// nói với em là "thầy/cô chưa soạn nội dung, đã báo giáo viên bổ sung". Sai người:
// thầy/cô soạn đủ rồi, chỉ là mạng của em vừa rớt một nhịp. PG đi tìm nội dung
// thiếu không có thật, còn em thì mất buổi học mà tưởng là lỗi của trường.
//
// Nay trả về CẢ LÝ DO, và KHÔNG ghi nhớ một lượt đọc hụt (lần sau còn đọc lại được).
let _nguonNhieu = null;
async function napNguonNhieu() {
  if (_nguonNhieu) return { ds: _nguonNhieu, loi: null };
  // ⚠️ .limit(200) ở ĐÂY là hợp lệ, khác hẳn mọi chỗ khác trong web.
  // Đây không phải lượt đọc để RA QUYẾT ĐỊNH (từ nào đến hạn, đã xong chưa...) mà
  // chỉ là "cho tôi xin một nhúm từ bất kỳ làm phương án nhiễu". Lấy 200 hay lấy
  // hết đều cho kết quả học tập như nhau, nên không cần đọc cả kho.
  const { data, error } = await sb.from("vocab_words")
    .select("id,term, word_senses(*, word_synonyms(*))").order("id").limit(200);
  if (error) {
    console.warn("nguồn nhiễu dự phòng:", error.message);
    return { ds: [], loi: error.message };
  }
  _nguonNhieu = data || [];
  return { ds: _nguonNhieu, loi: null };
}

// chiTu (NB3, thầy duyệt 26/12): mảng mã từ — chỉ hỏi lại các từ này. Cho dạng KHÔNG giới hạn lượt; dạng giới hạn tự lọc từ
// sai theo kho như cũ. Không truyền thì đủ bộ. Đang có lượt dở của dạng này thì vẫn làm tiếp lượt dở.
async function startExerciseSession(studentId, setId, mode, anhMucOn, chiTu = null) {
  const cfg = await loadConfig();
  const def = MODES_V3[mode];
  const statuses = await getModeStatuses(studentId, setId);
  const ms = statuses[mode];

  // 1) đang có lượt dở của ĐÚNG dạng này → tiếp tục
  if (ms.inProgress) {
    // ⚠️ KÉO PHIÊN VỀ NGÀY HÔM NAY — LUÔN LUÔN, KHÔNG CHỈ KHI CÓ ẢNH CHỤP MỤC ÔN.
    //
    // Chuyện thật: em làm bài tập tối qua, còn dở, đi ngủ. Sáng nay mở lại làm
    // nốt. Lượt bài tập đang dở KHÔNG tự huỷ qua đêm (chủ ý của PG) — nhưng nếu
    // phiên vẫn mang ngày HÔM QUA thì:
    //   • getModeStatuses đếm "đã làm mấy lượt HÔM NAY" theo session_date, nên
    //     lượt em vừa làm xong sáng nay KHÔNG được tính vào hôm nay. Em còn
    //     nguyên 3 lượt của hôm nay → thành 4 lượt thật;
    //   • loadDueBuckets chỉ đọc ảnh chụp mục ôn của phiên có ngày HÔM NAY, nên
    //     tải lại trang là danh sách ôn đổi khác hẳn.
    // Em làm lượt này hôm nay thì nó là lượt của hôm nay.
    //
    // ⚠️ Bản cũ kéo ngày NẰM BÊN TRONG nhánh ghi ảnh chụp, nên phiên qua đêm mà
    // không kèm ảnh chụp thì giữ nguyên ngày cũ — đúng cảnh hay gặp nhất.
    const ngay = todayStr();
    const doi = {};
    if (ms.inProgress.session_date !== ngay) doi.session_date = ngay;
    // Phiên cũ chưa mang ảnh chụp mục ôn thì bổ sung, GIỮ NGUYÊN các trường khác
    // trong state (outOfQ, marks...). Ghi đè cả state là mất chúng.
    let stateMoi = null;
    if (anhMucOn && Object.keys(anhMucOn).length
        && !ms.inProgress.state?.review_bucket_snapshot) {
      stateMoi = { ...(ms.inProgress.state || {}), review_bucket_snapshot: anhMucOn };
      doi.state = stateMoi;
    }
    if (Object.keys(doi).length) {
      const { error } = await sb.from("study_sessions")
        .update(doi).eq("id", ms.inProgress.id);
      if (error) {
        console.warn("Không kéo được phiên bài tập về ngày hôm nay —", error.message);
        // Vẫn CHO EM HỌC TIẾP (chặn mềm), nhưng phải nói ra: tải lại trang thì
        // danh sách ôn có thể đổi vì ảnh chụp chưa được cất.
        _canhBaoAnhMucOn = "Chưa lưu được mốc bài ôn hôm nay — em cứ học tiếp bình thường, "
          + "nhưng nếu tải lại trang thì danh sách ôn tập có thể đổi.";
      } else {
        if (stateMoi) ms.inProgress.state = stateMoi;
        Object.assign(ms.inProgress, doi);
      }
    }
    return { session: ms.inProgress, resumed: true };
  }

  // 2) dạng giới hạn: kiểm tra 3 lượt/ngày
  if (def.limited && ms.completedToday >= cfg.max_rounds_per_day)
    return { locked: true, used: ms.completedToday };

  const bundle = await loadSetBundle(studentId, setId);
  // ⚠️ laDaRetire, KHÔNG phải is_retired: từ đang CHỜ DUYỆT vẫn phải vào bài.
  const active = bundle.words.filter(w => !laDaRetire(w._srs));
  const roundNo = def.limited ? ms.completedToday + 1 : ms.completedTotal + 1;

  let pool;
  if (def.limited && roundNo > 1) {
    // lượt 2-3: chỉ từ có kết quả gần nhất HÔM NAY (của đúng dạng này) là sai/bỏ qua
    pool = active.filter(w => {
      const last = w._todayAttempts.find(a => a.exercise_kind === mode);
      return last && last.result !== "correct";
    });
  } else if (chiTu) {
    pool = active.filter(w => chiTu.includes(w.id));
  } else {
    pool = active; // lượt đầu / dạng không giới hạn: đủ toàn bộ từ, mỗi từ 1 lần
  }
  // ⚠️ KHÔNG CÒN XẾP TỪ "KHÓ" LÊN TRƯỚC (PG chốt 27/08/2026).
  // Nút ⭐ đã bỏ từ 08/2026, và nay ba nút "Khó nhớ / Bình thường / Dễ nhớ" trên
  // flashcard cũng bỏ hẳn — em bấm bừa cho xong nên con số đó không nói lên gì.
  // Dấu flashcard cũ (hard/normal/easy) từ nay CHỈ có nghĩa "em đã xem thẻ này",
  // dùng để cộng 5% mức nhớ đúng một lần, KHÔNG dùng để xếp thứ tự nữa.
  pool = shuffle(pool);

  // ⚠️ DỰNG CÂU BẰNG MỘT HÀM, ĐỂ CÒN DỰNG LẠI ĐƯỢC VỚI NGUỒN NHIỄU RỘNG HƠN.
  //
  // Từ v116 mỗi câu trắc nghiệm bắt buộc đúng 4 lựa chọn. Một bộ chỉ có 3-4 từ thì
  // không gom nổi 3 phương án nhiễu KHÁC NHAU, và mọi từ trong bộ sẽ thành "thiếu
  // nội dung" — em không bao giờ học được bộ đó. Nên nếu lượt dựng đầu tiên bỏ sót
  // từ nào, ta đi mượn thêm từ ở các bộ khác làm nhiễu rồi dựng lại cho đúng những
  // từ đó (PG chốt 21/08/2026).
  // loiNhieu: mượn từ làm phương án nhiễu KHÔNG THÀNH vì lỗi mạng.
  // thieuViLoi: những từ chưa dựng nổi câu CHỈ vì lượt mượn ấy hỏng — chúng KHÔNG
  // được lẫn vào outOfQ, xem chú thích ở napNguonNhieu.
  let items = [], outOfQ = [], loiNhieu = null, thieuViLoi = [];
  const dungCau = (dsTu, nguonNhieu) => {
    const raItems = [], raThieu = [];
    if (def.perSense) {
      const need = mode === "synonym_pick_mc" ? "syn" : "def";
      for (const w of dsTu) {
        const senses = sensesOf(w, need);
        if (!senses.length) { raThieu.push(w); continue; }
        let made = 0;
        for (const se of senses) {
          const item = buildChoiceItem({ ...w, _sense: se }, mode, nguonNhieu);
          if (item) { raItems.push(item); made++; }
        }
        if (!made) raThieu.push(w);
      }
    } else {
      for (const w of dsTu) {
        const item = buildChoiceItem(w, mode, nguonNhieu);
        if (item) raItems.push(item);
        else raThieu.push(w);
      }
    }
    return { raItems, raThieu };
  };

  if (def.type === "matching") {
    // Làm lại từ sai: một từ thì không ghép được, hai ba từ thì đoán ra ngay → mượn từ khác trong bộ, từ em đã học đứng trước
    // để khỏi lộ từ mới.
    const daHoc = w => (w._srs?.stage || 0) > 0;
    const muon = chiTu && !def.limited ? shuffle(active.filter(w => !pool.includes(w))).sort((a, b) => daHoc(b) - daHoc(a)) : null;
    items = buildMatchingItems(pool, mode, muon);
    // Từ không xếp được vào nhóm nối nào (trùng vế phải với từ khác) — liệt kê
    // cho em thấy, y như từ thiếu câu hỏi.
    outOfQ.push(...(items.khongXep || []));
  } else {
    // Dạng hỏi theo NGHĨA thì từ đa nghĩa được bung thành nhiều câu, mỗi nghĩa 1
    // câu, để em học đủ cả "attack (n.)" lẫn "attack (v.)" — xem dungCau ở trên.
    const lan1 = dungCau(pool, active);
    items = lan1.raItems;
    let thieu = lan1.raThieu;
    if (thieu.length) {
      // Đi mượn từ ở các bộ khác làm phương án nhiễu, rồi dựng lại đúng những từ
      // còn thiếu. Chỉ tốn thêm một vòng mạng, và chỉ khi thật sự cần.
      const { ds: themNhieu, loi } = await napNguonNhieu();
      if (loi) loiNhieu = loi;
      if (themNhieu.length) {
        const rong = active.concat(themNhieu.filter(x => !active.some(y => y.id === x.id)));
        const lan2 = dungCau(thieu, rong);
        items = items.concat(lan2.raItems);
        thieu = lan2.raThieu;
      }
    }
    if (loiNhieu) {
      // ⚠️ CHƯA BIẾT những từ này có thiếu nội dung hay không — ta còn chưa mượn nổi
      // từ làm nhiễu để thử dựng câu. Đổ vào outOfQ là vu cho thầy/cô, và tệ hơn: nó
      // được ghi xuống kho thành cờ "thiếu nội dung" cho chuông bên trang thầy/cô.
      thieuViLoi = thieu.map(w => w.term);
    } else {
      // Vẫn không dựng nổi → thiếu nội dung thật (thiếu nghĩa, thiếu câu trong kho).
      outOfQ.push(...thieu.map(w => w.term));
    }
  }
  if (!items.length) {
    // VÌ SAO không có bài — màn "Không còn bài" chỉ chép lại. Trước đây bộ mới chưa có câu cũng nói "em đã làm hết câu mới" (D1 A5).
    const canDongNghia = /synonym/.test(mode);
    const lyDo = !active.length ? "nghi" : !pool.length ? "dung-het"
      : canDongNghia && !allSensesOf(active, "syn").length ? "dong-nghia"
      : !def.bank ? "chua-nghia"
      : pool.some(w => (w.questions || []).some(q => q.is_active && qKind(q) === bankKindFor(mode))) ? "het-cau" : "chua-cau";
    return { empty: true, outOfQ, roundNo, loiNhieu, thieuViLoi, lyDo };
  }
  await ganGiaiNghia(items, active.concat(_nguonNhieu || []));

  const trangThai = (anhMucOn && Object.keys(anhMucOn).length)
    ? { outOfQ, review_bucket_snapshot: anhMucOn } : { outOfQ };
  // ⚠️ KHÔNG truyền ngày. Lượt bài tập đang dở không tự huỷ kể cả sang ngày mới
  // (chủ ý của PG, xem chú thích ở đầu hàm), nên phải tìm phiên đang chạy BẤT KỂ
  // NGÀY — bó theo ngày là mỗi sáng lại đẻ phiên mới, bỏ rơi bài em đang làm.
  const session = await layHoacTaoPhien({
    student: studentId, kind: "exercise", set: setId, mode,
    round: roundNo, cau: items, state: trangThai });
  return { session, outOfQ, loiNhieu, thieuViLoi };
}

// ============================================================
// GHI KẾT QUẢ
// ============================================================
// Ghi 1 lượt trả lời.
//
// ⚠️ CHỖ NÀY TỪNG CÓ LỖI ĐUA (race): trước đây code ĐẾM số lượt trong ngày rồi
// mới GHI. Hai tab mở song song đều đếm ra 0 → cùng ghi is_first_of_day = true
// → từ đó bị nâng/hạ bậc HAI LẦN trong một ngày, lịch ôn sai mà không ai biết.
//
// Cách vá: để CSDL phân xử. Chỉ mục uniq_attempt_first_of_day (phần A của V6)
// chỉ cho phép ĐÚNG MỘT dòng is_first_of_day = true mỗi (học sinh, từ, ngày).
// Ta cứ thử ghi là "đầu ngày"; nếu CSDL báo trùng thì nghĩa là hôm nay đã có
// lượt đầu rồi → ghi lại thành lượt thường và KHÔNG đụng vào bậc SRS.
// ⚠️ recover_stage BẮT BUỘC nằm trong danh sách này.
//
// Lỗi thật đã sống từ V8: applyFirstOfDay() có tính recover_stage ("bậc cần leo
// lại sau khi tụt tạm") nhưng bảng chép sang lệnh ghi lại BỎ QUÊN cột đó. Nghĩa
// là cả luật "tụt tạm rồi hồi phục" chưa bao giờ chạy thật: em sai một câu ở bậc
// 4 thì tụt xuống 3, hôm sau trả lời đúng chỉ lên lại 4 theo luật thường —
// nhưng mốc hồi phục thì mất, nên nếu tụt hai bậc là mất luôn đường về.
//
// Ghi null chứ không bỏ trống: leo về tới nơi thì phải XOÁ mốc dưới kho, mà bỏ
// cột ra khỏi lệnh upsert thì giá trị cũ nằm nguyên đó mãi.
function dungSrsMoi(upd) {
  const ra = {
    stage: upd.stage, next_review_date: upd.next_review_date, correct_days: upd.correct_days,
    lapses: upd.lapses, last_result_date: upd.last_result_date, updated_at: upd.updated_at,
    recover_stage: upd.recover_stage ?? null
  };
  // ⚠️ KHÔNG gửi `null` khi chưa có dấu: null sẽ XOÁ dấu đã ghi của lần trước.
  if (upd[COT_HOAN_TAT]) ra[COT_HOAN_TAT] = upd[COT_HOAN_TAT];
  // Chỉ có khoá khi kho đã có cột (V24) — xem soLanQuen.
  if (COT_QUEN in upd) ra[COT_QUEN] = upd[COT_QUEN] ?? null;
  return ra;
}

// ============================================================
// MÃ LƯỢT — ĐỂ GỬI LẠI KHÔNG THÀNH HAI LƯỢT
// ============================================================
// Chuyện thật: em bấm đáp án, vòng quay chờ mãi, em bấm lại. Lượt đầu THẬT RA đã
// tới máy chủ, chỉ là câu trả lời về không tới máy em. Không có mã lượt thì kho
// có hai dòng cho cùng một lần bấm: độ chính xác của buổi bị tính sai, và số câu
// đã làm nhiều hơn số câu thật.
//
// Mã phải ỔN ĐỊNH giữa các lần thử lại, và phải KHÁC nhau giữa hai lượt thật.
// (buổi, vị trí câu trong buổi, từ) thoả cả hai: vị trí chỉ nhích lên SAU khi ghi
// thành công, nên mọi lần bấm lại cùng một câu đều ra đúng một mã; sang câu sau
// hay sang lượt ôn sau thì mã tự khác.
function maLuot(sessionId, viTri, wordId) {
  if (!sessionId) return null;               // ngoài buổi học thì không cần mã
  return `${sessionId}:${viTri}:${wordId}`;
}

// ============================================================
// RỚT SÓNG VÀI GIÂY THÌ TỰ GỬI LẠI, ĐỪNG BẮT EM LÀM LẠI CÂU
// ============================================================
// Cảnh thật: em làm bài trên điện thoại, đi qua thang máy hoặc hầm gửi xe, sóng
// mất đúng 2-3 giây ngay lúc bấm đáp án. Trước đây em nhận ngay một dòng đỏ và
// phải tự bấm lại.
//
// ⚠️ CHỈ GỬI LẠI ĐƯỢC NHỜ CÓ SỐ BIÊN NHẬN (V14 `idem_key` + V15 `uq_attempt_o_cau`).
// Kho từ chối biên nhận trùng, nên gửi mấy lần cũng chỉ vào kho ĐÚNG MỘT LẦN.
// Không có biên nhận thì TUYỆT ĐỐI không tự gửi lại — sẽ đẻ ra hai dòng trả lời
// cho cùng một câu, làm méo cả độ chính xác lẫn số câu của buổi.
//
// ⚠️ CHỈ gửi lại với lỗi DẠNG MẠNG. Kho từ chối vì lý do thật (sai kiểu dữ liệu,
// hết quyền, đụng ràng buộc) thì gửi lại bao nhiêu lần cũng hỏng y hệt, mà lại
// giấu mất lỗi thật sau mấy giây chờ. Nhận ra lỗi kho bằng: nó CÓ mã lỗi.
//
// Tổng chờ tối đa ~4.6 giây. Lâu hơn nữa thì thà báo cho em biết còn hơn để em
// nhìn màn hình đứng im không hiểu chuyện gì.
let _choGuiLai = [400, 1200, 3000];       // phép thử hạ về [0,0,0] để khỏi ngủ đếm giờ
function laLoiMang(e) {
  if (!e) return false;
  // Có mã lỗi = kho đã nhận được và đang từ chối → KHÔNG phải rớt mạng.
  if (e.code) return false;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
  // Kho tự ngắt truy vấn (57014) — chỗ gọi đã gói lại nên mất mã, chữ "timeout" từng bị hiểu nhầm là rớt mạng.
  if (/statement timeout/i.test(String(e.message || e))) return false;
  return /failed to fetch|networkerror|network error|load failed|err_network|err_internet|timeout|timed out/i
    .test(String(e.message || e));
}
// Câu cho EM đọc khi tải hụt (đề xuất B2): không bao giờ in chữ kỹ thuật tiếng Anh ra màn hình.
function loiDeHieu(e) {
  if (e?.khoCu) return `Em báo thầy/cô giúp nhé: Supabase chưa chạy file ${e.khoCu}.`;
  return (laLoiMang(e) || (e && /TypeError/.test(String(e.message || e))))
    ? "Mất kết nối mạng — em bấm Thử lại nhé."
    : "Có lỗi khi tải — em bấm Thử lại nhé.";
}
// goi() phải là một lệnh AN TOÀN KHI GỬI LẠI. Chỗ gọi tự chịu trách nhiệm điều đó.
//
// ⚠️ SỐ LẦN BỊ CHẶN CỨNG BẰNG CHÍNH VÒNG LẶP (lan <= soLan), không phải bằng một
// câu lệnh thoát bên trong. Viết kiểu `for(;;)` rồi trông vào điều kiện bên trong
// để thoát thì chỉ cần điều kiện đó sai một chút là em kẹt trong vòng lặp vô tận,
// màn hình đứng im và không có gì báo cho ai biết.
// Sóng yếu có thể TREO một lượt gọi mà không báo lỗi. Quá HAN_GUI_MS thì coi như rớt mạng để gửi lại
// (chỉ bọc lượt đọc và lượt ghi có biên nhận — lượt cũ tới kho muộn cũng không thành dòng thứ hai).
const HAN_GUI_MS = 8000;
function coHan(viec) {
  let hen;
  return Promise.race([viec, new Promise((_, hong) => { hen = setTimeout(() => hong(new Error("timeout")), HAN_GUI_MS); })])
    .finally(() => clearTimeout(hen));
}
async function guiLaiNeuRotMang(goi) {
  const soLan = _choGuiLai.length;
  let kq = null, loi = null;
  for (let lan = 0; lan <= soLan; lan++) {
    kq = null; loi = null;
    // Thư viện có thể NÉM (fetch hỏng) hoặc TRẢ VỀ { error } — bắt cả hai đường.
    try { kq = await coHan(goi()); loi = kq && kq.error; }
    catch (e) { loi = e; }
    if (!loi) return kq;
    if (!laLoiMang(loi)) break;        // lỗi thật của kho → thôi, đưa nguyên về chỗ gọi
    // Không toast "đang gửi lại": màn làm bài đã ghi "Đang lưu…" dưới câu, toast nổi đè đúng nút Thử lại (24/12/2026)
    if (lan < soLan) await new Promise(r => setTimeout(r, _choGuiLai[lan]));
  }
  if (kq) return kq;                   // lỗi dạng trả-về → chỗ gọi tự xử
  throw loi;                           // lỗi dạng ném → ném tiếp
}

// ⚠️ MỘT ĐƯỜNG DUY NHẤT để chèn một dòng câu trả lời.
// Trước đây có ba chỗ tự gọi insert, nên thêm cột mới là phải sửa ba nơi và chắc
// chắn có nơi bị bỏ sót.
const laLoiKhoaNgoai = e => /23503|foreign key/i.test(String(e?.code || "") + " " + String(e?.message || e));
async function chenLuotTraLoi(row, idem) {
  // Có biên nhận thì gửi lại được; không có thì gọi thẳng, hỏng là báo ngay.
  const { error } = idem
    ? await guiLaiNeuRotMang(() => sb.from("question_attempts").insert({ ...row, idem_key: idem }))
    : await sb.from("question_attempts").insert(row);
  return error;
}

// 23505 khi có biên nhận: is_first_of_day=false nên chỉ có thể là uq_attempt_idem / uq_attempt_o_cau
// = câu này đã có dòng trong kho. Gửi lại mãi cũng 23505 → em kẹt ở câu đó (rà soát 20/12 R3).
function daGhiTheoBienNhan(e, idem) {
  return !!(e && idem && (e.code === "23505" || /duplicate key/i.test(e.message || "")));
}

// ĐỌC SẴN TRẠNG THÁI TỪ LÚC HIỆN CÂU (đề xuất gộp 20/12 A1 · D1): em đang nghĩ thì lượt đọc đã về, bấm đáp án
// chỉ còn MỘT vòng ghi. Mỗi lần hiện câu đọc mới; recordAttempt dùng một lần rồi bỏ. Hai tab: bản đọc sẵn có thể cũ
// vài giây — vô hại, kho chỉ nhận lịch ôn của lượt ĐẦU NGÀY (một suất mỗi từ mỗi ngày), lượt sau không ghi bậc.
const _stDocSan = new Map();
function docTrangThaiTu(studentId, wordId) {
  return sb.from("srs_states").select("*").eq("student_id", studentId).eq("word_id", wordId).maybeSingle()
    .then(r => r, e => ({ data: null, error: e }));
}
function docSanTrangThai(studentId, wordIds) {
  if (!studentId) return;
  new Set(wordIds).forEach(w => { if (w) _stDocSan.set(studentId + "|" + w, docTrangThaiTu(studentId, w)); });
}

async function recordAttempt(studentId, sessionId, wordId, questionId, kind, result, tienDoPhien, idem, oCau, senseId) {
  // ⚠️ HÀNG RÀO CHO GAME (PG chốt 08/2026).
  //
  // Đây là ĐƯỜNG DUY NHẤT ghi vào question_attempts và srs_states. Game sau này
  // tuyệt đối không được đi qua đây: một lượt bắn nhanh trong game không phản ánh
  // em có nhớ từ hay không, tính vào là làm hỏng cả lịch ôn lẫn mức nhớ.
  //
  // NÉM LỖI chứ không lặng lẽ bỏ qua: gọi nhầm là lỗi lập trình, phải nổ ra ngay
  // lúc viết game chứ không phải phát hiện sau ba tháng khi số liệu đã lệch.
  if (kind === "game")
    throw new Error("recordAttempt: lượt chơi game KHÔNG được ghi vào lịch ôn (SRS)");
  const cfg = await loadConfig();
  const row = {
    student_id: studentId, word_id: wordId, question_id: questionId,
    session_id: sessionId, exercise_kind: kind, result
  };

  // ============================================================
  // ĐỌC TRẠNG THÁI HIỆN TẠI RỒI TÍNH BẬC MỚI (một nguồn duy nhất)
  // ============================================================
  // ⚠️ applyFirstOfDay() VẪN LÀ NƠI DUY NHẤT tính lịch ôn. Hàm trên máy chủ
  // chỉ nhận kết quả đã tính và chịu trách nhiệm GHI cho nguyên vẹn. Nhân đôi
  // công thức thành hai bản (một JS một SQL) là mở đường cho hai bản lệch nhau.
  const khoaSan = studentId + "|" + wordId, san = _stDocSan.get(khoaSan);
  _stDocSan.delete(khoaSan);
  let doc = san ? await coHan(san).catch(() => null) : null;
  if (!doc || doc.error) doc = await coHan(docTrangThaiTu(studentId, wordId));   // chưa đọc sẵn / đọc sẵn hỏng → đọc lại
  const { data: stCu, error: eDoc } = doc;
  if (eDoc) throw new Error("Không đọc được trạng thái của từ: " + (eDoc.message || eDoc));
  const st = stCu || { student_id: studentId, word_id: wordId, stage: 0, correct_days: 0, lapses: 0 };

  // ============================================================
  // BỎ QUA VỚI TỪ CHƯA HỌC = KHÔNG LÀM GÌ  (PG chốt 20/08/2026)
  // ============================================================
  // Bỏ qua nói chung TÍNH LÀ TRẢ LỜI SAI (chạy thẳng xuống dưới như mọi lượt).
  // Riêng từ em chưa thật sự học thì không — xem boQuaTinhLaSai() để biết vì sao.
  //
  // ⚠️ VÀ PHẢI GHI is_first_of_day = false.
  //
  // Đây là chỗ tinh tế nhất. Suất "lượt đầu ngày" của mỗi từ mỗi ngày CHỈ CÓ MỘT
  // (ràng buộc chống trùng dưới kho). Nếu lượt bỏ qua chiếm mất suất đó rồi lại
  // không đổi gì, thì lát sau em bấm "Làm lại … từ bỏ qua" và trả
  // lời ĐÚNG cũng vô ích: lượt đó bị tính là lượt 2, không đổi lịch ôn, và từ
  // VĨNH VIỄN không vào được lịch dù em đã trả lời đúng.
  // Bỏ qua không chiếm suất thì lần trả lời thật sau đó mới là lượt đầu ngày.
  if (result === "skipped" && !boQuaTinhLaSai(stCu)) {
    const eBq = await chenLuotTraLoi({ ...row, is_first_of_day: false }, idem);
    // Vẫn NÉM LỖI nếu ghi hụt: dòng này là thứ tính "từ nào còn phải làm lại".
    // Trùng biên nhận = lượt này ĐÃ vào kho (lần gửi trước mất phản hồi, hoặc tab kia) — không phải lỗi.
    if (eBq && !daGhiTheoBienNhan(eBq, idem)) throw new Error("Không lưu được câu trả lời: " + eBq.message);
    return { tuMoi: false, daGhiChac: true, phienDaTien: false };
  }
  // ============================================================
  // "TỪ MỚI" = TỪ ĐI TỪ BẬC 0 LÊN BẬC 1  (PG chốt 24/08/2026)
  // ============================================================
  // ⚠️ ĐỌC BẬC TRƯỚC KHI GHI ĐÈ. Đây là con số quyết định mốc 45/60 từ mới mỗi
  // tuần — mốc đó bật hộp nhắc và đưa em về trang chủ giữa buổi học.
  //
  // Bản cũ hỏi "từ này đã trả lời lần nào chưa" (`!st.last_result_date`). SAI, và
  // đây là chuyện thật đã xảy ra: bộ được giao quá hạn thì máy TỰ ĐẨY mọi từ chưa
  // học lên bậc 1 (xem loadReviewBundle), dòng đó có bậc 1 nhưng chưa có
  // last_result_date. Những từ ấy hiện ra trong mục ÔN TẬP · QUÁ HẠN — em nhìn
  // thấy là bài ôn. Em ôn đúng 45 từ như thế là hộp "Tuần này học đủ rồi, đừng
  // học thêm" nhảy ra chặn em lại — chặn đúng phần bài BẮT BUỘC thầy/cô giao.
  // Cùng lỗi ấy với dòng bậc 1 do thầy/cô tự tay "➕ Giao thêm từ" tạo ra.
  //
  // Đúng: từ đang ở bậc 1 rồi thì trả lời nó là ÔN, không phải học từ mới. Chỉ
  // tính khi lượt này đưa từ TỪ BẬC 0 (hoặc chưa có dòng nào) LÊN bậc 1.
  const chuaVaoBac1 = (st.stage || 0) === 0;
  // ⚠️ Giữ lại chốt "phải là trả lời thật". Hiện tại lượt bỏ qua không bao giờ
  // xuống tới đây với từ bậc 0 (xem nhánh boQuaTinhLaSai ở trên), nên chốt này
  // thừa về mặt logic — nhưng nó rẻ, và nếu luật bỏ qua đổi thì nó chặn ngay
  // việc em lướt bỏ qua cả bộ rồi bị báo là đã học 50 từ mới.
  const laTraLoiThat = result !== "skipped";
  const upd = applyFirstOfDay(cfg, st, result === "correct");
  const srsMoi = dungSrsMoi(upd);

  // ============================================================
  // GHI — CẢ BA VIỆC MỘT KHỐI: câu trả lời · bậc từ · tiến độ phiên
  // ============================================================
  // V2: cờ "từ mới" đi kèm lượt ghi (V26 lưu vào question_attempts.tu_moi) để lúc mở trang
  // demTuMoiTuanNay đếm ĐÚNG con số này, khỏi đoán lại từ lịch sử.
  const kq = await ghiLuotNguyenKhoi(row, srsMoi, tienDoPhien, idem, oCau, senseId,
                                     laTraLoiThat && chuaVaoBac1 && (upd.stage || 0) >= 1);
  // ⚠️ TRẢ LẠI SỰ THẬT DƯỚI KHO, KHÔNG TRẢ LẠI Ý ĐỊNH CỦA MÁY EM.
  // Bản cũ trả `phienDaTien: !!tienDoPhien` — nghĩa là "có gửi kèm tiến độ
  // không", chứ không phải "máy chủ có nhận không". Nên màn hình cứ thế nhảy
  // sang câu sau và đặt buổi thành XONG kể cả khi kho từ chối.
  return { tuMoi: laTraLoiThat && kq.first_of_day && chuaVaoBac1 && (upd.stage || 0) >= 1,
           daGhiChac: true,
           phienDaTien: !!tienDoPhien,
           oXong: kq.o_xong !== false,
           phienXong: !!kq.phien_xong,
           viTri: kq.current_index ?? null,
           trangThai: kq.status || null,
           conThieu: kq.con_thieu || [] };
}

// ============================================================
// BA HÀM TÓM TẮT CỦA V21 — HỎI MỘT LƯỢT THAY VÌ BA MƯƠI LƯỢT
// ============================================================
// ⚠️ ĐÂY LÀ CHỖ SỬA GỐC RỄ CỦA "WEB SIÊU CHẬM" (PG báo 27/08/2026).
//
// Đo được bằng máy: trang Tổng quan đi hỏi kho 47 lượt, Lớp & Học sinh 46 lượt.
// Mỗi lượt từ Việt Nam sang máy chủ Supabase mất hai vòng (xin phép CORS rồi lấy
// dữ liệu), vài trăm mili-giây một vòng. Nhân lên đúng bằng 30 giây PG ngồi chờ.
//
// Vì sao nhiều lượt: PostgREST cắt cứng mỗi lượt tối đa 1000 dòng, mà bảng
// srs_states của PG có hơn 12.000 dòng. Ba hàm của V21 gói cả mảng vào MỘT dòng
// JSON nên thoát được chốt ấy — 12 lượt còn 1.
//
// ⚠️ KHO CHƯA CHẠY V21 THÌ WEB VẪN PHẢI CHẠY ĐÚNG, chỉ chậm. Mỗi hàm dưới đây đều
// có đường lui về lối đọc cũ. Chỉ coi là "chưa có hàm" với ĐÚNG mã lỗi PGRST202 —
// nuốt mọi lỗi rồi lặng lẽ đi đường lui là che mất lỗi thật (hết quyền, sai kiểu).
// ⚠️ NHỚ THEO TỪNG HÀM, KHÔNG PHẢI MỘT CỜ CHUNG.
//
// LỖI THẬT, ĐO ĐƯỢC 31/08/2026 ngay khi thêm V22: một cờ chung nghĩa là hàm nào
// vắng mặt cũng tắt luôn TẤT CẢ. Kho của PG đang ở V21 — có đủ ba hàm của V21 —
// nhưng chưa có hàm của V22. Cờ chung latch false ở lần hỏi hàm V22 đầu tiên, và
// từ đó ba hàm V21 cũng bị bỏ qua: trang Tổng quan nhảy từ 6 lượt lên 96.
//
// Nghĩa là thêm một file migration mới sẽ LÀM CHẬM HẲN kho của người chưa kịp dán
// nó — đúng kiểu hồi quy im lặng, không có lỗi nào nổ ra.
//
// Nay mỗi tên hàm nhớ riêng: null = chưa hỏi · false = kho chưa có hàm ẤY.
const _coHamTomTat = {};

function _laChuaCoHam(e) {
  return !!e && (e.code === "PGRST202"
    || /PGRST202|Could not find the function|does not exist/i.test(e.message || ""));
}
// Gọi một hàm tóm tắt. Trả về mảng đã đọc, hoặc null nếu KHO CHƯA CÓ HÀM.
// Lỗi khác (mạng, quyền) thì NÉM — mấy màn hình này đều dùng dữ liệu để ra quyết
// định, trả rỗng như thể "không có gì" là kiểu sai tệ nhất của dự án này.
async function _goiTomTat(ten, args) {
  if (_coHamTomTat[ten] === false) return null;
  const { data, error } = await sb.rpc(ten, args || {});
  if (error) {
    if (_laChuaCoHam(error)) { _coHamTomTat[ten] = false; return null; }
    throw new Error(error.message || String(error));
  }
  _coHamTomTat[ten] = true;
  // Hàm trả json_agg nên data đã là mảng. null xảy ra khi bảng rỗng ở kho cũ.
  return Array.isArray(data) ? data : (data == null ? [] : data);
}

// Tóm tắt lượt trả lời theo từng ngày, cho MỌI em, từ mốc tuNgay trở đi.
// Trả về [{ student_id, ngay, tong, dung }] hoặc null nếu kho chưa chạy V21.
// ⚠️ `ngay` đã là ngày GIỜ VIỆT NAM do kho quy đổi — đừng quy đổi lại lần nữa.
function docTomTatLuot(tuNgay) {
  return nhoTam(`tomtat:luot:${tuNgay}`,
    () => _goiTomTat("tom_tat_luot_theo_ngay", { p_tu: tuNgay }),
    QCACHE_TTL, ["question_attempts"]);
}
// Toàn bộ srs_states trong MỘT lượt. Trả về đúng những cột web vẫn tự đọc.
function docSrsTatCa() {
  return nhoTam("tomtat:srs", () => _goiTomTat("srs_tat_ca"), QCACHE_TTL, ["srs_states"]);
}
// ============================================================
// V27 — TRẠNG THÁI TỪ CẢ TRƯỜNG, BẢN GỌN (24/12/2026, vòng 2b S)
// ============================================================
// Cho chuông · Lớp & HS · Tiến độ của thầy, thay việc tải cả bảng srs_states (~640 KB, 13 giây trên 3G).
// Trả { rows, thieu }. rows gồm HAI loại dòng, cùng tên cột nên MỌI luật (overdueDays, laTuDangHoc…) chạy y nguyên:
//   • dòng đủ cột — từ CÒN VIỆC: tới hạn / quá hạn, chờ duyệt, từ nợ, bậc 0;
//   • dòng GOM có n (số từ), set_id (null = bộ không có hạn nào đang tính), không word_id, không next_review_date — từ chưa tới hạn, đã nghỉ, đã xong bậc 5.
// → ai đếm thì cộng (r.n || 1). Không có luật nào nằm dưới SQL ngoài "dòng nào còn việc".
// thieu = [{ student_id, word_id }]: từ em CHƯA CÓ dòng, trong bộ trễ hạn mà em đã có dòng gom (dòng gom không nói được là từ nào).
// Kho chưa chạy V27 → rows = cả bảng như cũ, thieu rỗng.
async function docSrsGon() {
  const homNay = todayStr();
  const g = await nhoTam("tomtat:srsgon:" + homNay, () => _goiTomTat("srs_gon", { p_hom_nay: homNay }),
    QCACHE_TTL, ["srs_states", "vocab_words", "vocab_set_assignments"]);
  return g ? { rows: g.dong.concat(g.gom), thieu: g.thieu } : { rows: await docSrs(), thieu: [] };
}
// SỐ TỔNG QUAN CỦA TỪNG EM (đề xuất 12, V25): [{ student_id, den_han, qua_han_that, cho_toi_luot, dang_hoc }]
// hoặc null nếu kho chưa chạy V25 — khi đó Tổng quan tự tính bằng tomTatTongQuanJs trên docSrs().
function docTomTatTongQuan() {
  return nhoTam("tomtat:tongquan", () => _goiTomTat("tom_tat_tong_quan"), QCACHE_TTL, ["srs_states", "study_sessions"]);
}
// Cùng con số hàm tom_tat_tong_quan (V25) tính trên máy chủ — kiem-thu-sql.js so TỪNG Ô hai bên.
//   den_han = denHanRoi · qua_han_that / cho_toi_luot = demQuaHanThat (bỏ quên / chờ tới lượt) · dang_hoc = laTuDangHoc
// dau = docDauNgayAdmin(): { flow: {em: Set ngày}, visit: {em: Set ngày} }.
function tomTatTongQuanJs(srs, dau) {
  const theoEm = {};
  (srs || []).forEach(s => (theoEm[s.student_id] = theoEm[s.student_id] || []).push(s));
  return Object.entries(theoEm).map(([id, ds]) => {
    const o = overdueSummary(ds, mocChoToiLuot(giuTheoDau(dau?.flow?.[id], dau?.visit?.[id])));
    return { student_id: id, den_han: o.due + o.od + o.cho, qua_han_that: o.od, cho_toi_luot: o.cho,
             dang_hoc: ds.filter(laTuDangHoc).length };
  });
}
// Lượt ĐẦU NGÀY gần nhất của từng (em, từ): [{ student_id, word_id, t, d }].
// t = tổng lượt trong cửa sổ, d = số lượt đúng.
function docFodGanDay(tuNgay, soLuot) {
  return nhoTam(`tomtat:fod:${tuNgay}:${soLuot}`,
    () => _goiTomTat("fod_gan_day", { p_tu: tuNgay, p_so: soLuot }),
    QCACHE_TTL, ["question_attempts"]);
}
// ============================================================
// "EM CÒN CÂU NÀO CHƯA LÀM ĐÚNG GẦN ĐÂY?" — CÂU ĐỌC NẶNG NHẤT CỦA CẢ WEB
// ============================================================
// ⚠️ ĐO ĐƯỢC 04/09/2026 trên đúng cỡ dữ liệu của PG (32 em · 3.000 từ · 200.000
// lượt trả lời), và đây là con số lớn nhất còn lại của cả dự án:
//
//   question_attempts (id, student_id, question_id, exercise_kind)
//       →  3,78 MB · 14 lượt, MỖI LẦN PG mở chuông
//
// Ảnh DevTools của PG: 2,3 MB mất 54 giây. (Con số "~0,3 Mbps" từng ghi ở đây ĐÃ SAI — xem CAY-CODE.md §3.)
// Ở tốc độ ấy riêng câu này là gần MỘT PHÚT RƯỠI. Số LƯỢT đã cắt xong từ đợt
// trước (149 → 14); thứ còn lại là DUNG LƯỢNG, mà dung lượng thì chỉ có một cách
// chữa: bảo kho đếm hộ.
//
// Chuông chỉ cần MỘT CON SỐ cho mỗi (em, từ, dạng bài): bao nhiêu câu đang bật
// của từ đó em đã làm đúng sau mốc. Kho đã chạy V23 thì trả đúng con số ấy.
//
// ⚠️ CÁCH GỘP DẠNG BÀI DỰNG TỪ CHÍNH normAttemptKind, rồi mới gửi xuống kho.
// Luật ở lại JavaScript, kho chỉ áp cái bảng nó được đưa — không có bản thứ hai
// nằm dưới kho để lệch nhau. Thêm một dạng bài dùng kho câu thì sửa ĐÚNG ở đây.
const DANG_DUNG_KHO = ["cloze_mc", "cloze_type", "synonym_mc"];
function gopDangKho() {
  const g = {};
  DANG_DUNG_KHO.forEach(k => { const n = normAttemptKind(k); (g[n] = g[n] || []).push(k); });
  return g;
}
// ⚠️ KHAI BÁO CẢ HAI BẢNG NÓ ĐỌC. Hàm SQL join questions để chỉ đếm câu ĐANG BẬT,
// nên thầy/cô bật/tắt hay sửa một câu là con số này cũ ngay. Khai báo thiếu
// `questions` thì đệm giữ kết quả cũ tới hết TTL, và PG tắt một câu xong nhìn
// chuông vẫn thấy số như chưa tắt (PG bắt 04/09/2026).
function docCauDungGanDay(moc) {
  return nhoTam(`tomtat:caudung:${moc}`,
    () => _goiTomTat("cau_dung_gan_day", { p_tu: moc, p_gop: gopDangKho() }),
    QCACHE_TTL, ["question_attempts", "questions"]);
}
// Trả về một đối tượng có ĐÚNG MỘT phép hỏi:
//   daDung(mã em, mã từ, dạng bài) → số câu ĐANG BẬT của từ ấy em đã làm đúng
// rồi trong cửa sổ mốc. Chỗ gọi trừ nó khỏi SỐ CÂU của từ (so_cau, V22 trả sẵn).
// Hai đường cho ra CÙNG một con số; chỉ khác giá phải trả.
async function docSoCauDaDung(cfg) {
  const moc = mocTaiDungCau(cfg);
  const gon = await docCauDungGanDay(moc);
  if (gon) {
    const m = new Map();
    (gon || []).forEach(r => m.set(r.s + "|" + r.w + "|" + r.k, r.n));
    // Kho đã lọc theo is_active và word_id nên con số này không bao giờ vượt quá
    // số câu đang bật của từ — nhưng vẫn kẹp lại, thà thiếu còn hơn ra số âm.
    return { gon: true,
             daDung: (sid, wid, k) => m.get(sid + "|" + wid + "|" + k) || 0 };
  }
  // ĐƯỜNG LUI — kho chưa chạy V23. Đọc thô rồi tự đếm, y hệt hành vi cũ.
  // ⚠️ HAI PHÉP CẮT PHẢI GIỮ NGUYÊN:
  //   • .gt("answered_at", mocTaiDungCau) — cùng một luật với bài tập của em;
  //     bỏ nó là đọc cả đời lịch sử (đã đo: 149 lượt · 16,7 giây).
  //   • .in("exercise_kind", DANG_DUNG_KHO) — mọi dạng khác tải về rồi không bao
  //     giờ khớp khoá nào. Cắt ở máy chủ cho ra kết quả Y HỆT.
  // ⚠️ ĐƯỜNG LUI CÒN PHẢI TỰ ĐỌC MÃ TỪNG CÂU. Đường nhanh chỉ cần SỐ câu (đã có
  // sẵn trong so_cau của V22), nên chỗ gọi không đưa mã câu xuống nữa — nhờ vậy
  // kho chạy đủ V22+V23 thì bảng questions KHÔNG bị đọc lần nào (đo được: bớt
  // 0,54 MB · 4 lượt). Đường lui thì bắt buộc phải có mã để trừ ra.
  // ⚠️ Bộ cột phải KHỚP với đường lui trong docNoiDungTu — bộ đệm khoá theo TÊN
  // "questions" chứ không theo danh sách cột, nên hai nơi lệch cột là nơi nào
  // chạy trước thì bản thiếu cột của nơi đó được dùng lại cho cả hai.
  const [rows, qs] = await Promise.all([
    cachedFetchAll("att:correct", () => sb.from("question_attempts")
      .select("id,student_id,question_id,exercise_kind").eq("result", "correct")
      .not("question_id", "is", null).gt("answered_at", moc)
      .in("exercise_kind", DANG_DUNG_KHO).order("id"), QCACHE_TTL, "id"),
    cachedFetchAll("questions", () => sb.from("questions")
      .select("id,word_id,sense_id,is_active").order("id"), QCACHE_TTL, "id")
  ]);
  const theoTu = {};
  (qs || []).forEach(q => { if (q.is_active) (theoTu[q.word_id] = theoTu[q.word_id] || []).push(q.id); });
  const bo = new Set((rows || []).map(a =>
    `${a.student_id}|${normAttemptKind(a.exercise_kind)}|${a.question_id}`));
  return { gon: false,
           daDung: (sid, wid, k) =>
             (theoTu[wid] || []).filter(qid => bo.has(`${sid}|${k}|${qid}`)).length };
}

// Chuông "hết câu": những từ CÓ THỂ sắp hết câu (V27), thay ba gói nặng (trạng thái từ · câu đã dùng · lượt đầu ngày của cả trường).
//   srs     — dòng cần xét; null = kho chưa có V27, chỗ gọi xét mọi từ đang học của nó
//   daDung  — như docSoCauDaDung · fods — như docFodChoMucNho
//   itCau   — [{ s: em, n, w: [tối đa 4 từ] }]: từ có ≤ ngưỡng câu mà dạng nào cũng còn câu → chắc chắn "sắp hết", chỉ cần đếm
async function docSapHetCau(cfg) {
  const a = { p_moc: mocTaiDungCau(cfg), p_gop: gopDangKho(), p_tu_fod: dauNgayVN(addDaysStr(-FOD_NGAY)), p_so: soLuotMucNho(cfg), p_nguong: Math.floor(Number(cfg.low_question_warning)) || 0 };   // hàm SQL nhận số nguyên; số câu còn lại cũng nguyên nên cắt phần lẻ không đổi kết quả
  const g = await nhoTam("tomtat:saphet", () => _goiTomTat("tu_sap_het_cau", a), QCACHE_TTL, ["srs_states", "question_attempts", "questions", "app_config"]);
  if (!g) {
    const [kho, fods] = await Promise.all([docSoCauDaDung(cfg), docFodChoMucNho(cfg)]);
    return { srs: null, daDung: kho.daDung, fods, itCau: [] };
  }
  const k = {}, fods = {};
  g.tu.forEach(r => { k[r.s + "|" + r.w] = r.k; fods[r.s + "|" + r.w] = fodThanhMang(r); });
  return { srs: g.tu.map(r => ({ student_id: r.s, word_id: r.w, stage: r.b, correct_days: r.c })),
           daDung: (s, w, d) => k[s + "|" + w]?.[d] || 0, fods, itCau: g.it };
}
// ============================================================
// LƯỢT TRẢ LỜI CỦA MỘT EM, GOM THEO TỪ — Tiến độ của em + trang một em (V27)
// ============================================================
// Trả { theoTu: { mã từ: { correct, wrong, skipped, total, fod, luotDau } }, nhip, gan }.
//   fod = lượt đầu ngày GẦN NHẤT đứng trước, đủ cho memoryPercentV3 (có V27 chỉ gồm accuracy_window_reviews lượt → đếm thì dùng luotDau).
//   gan = các lượt từ mốc `tu` trở đi, mới nhất trước (không truyền → rỗng).
// Kho chưa chạy V27 → đọc mọi lượt từ ngày đầu rồi tự gom, ra cùng con số.
async function docLuotTheoTu(studentId, { caGame = false, tu = null } = {}) {
  const cfg = await loadConfig(), theoTu = {};
  const g = await _goiTomTat("luot_theo_tu", { p_student: studentId, p_so: soLuotMucNho(cfg), p_ca_game: caGame,
    p_moc7: new Date(Date.now() - 7 * 864e5).toISOString(), p_tu: tu });
  if (g) {
    g.tu.forEach(r => { theoTu[r.w] = { correct: r.d, wrong: r.s, skipped: r.b, total: r.d + r.s + r.b, fod: r.f, luotDau: r.n }; });
    return { theoTu, gan: g.gan, nhip: { tuanNay: g.tu.filter(r => r.t7).length, tuanTruoc: g.tu.filter(r => r.t14).length } };
  }
  const atts = await fetchAllStrict(() => {
    const q = sb.from("question_attempts").select("word_id,result,is_first_of_day,answered_at" + (tu ? ",question_id,exercise_kind" : "")).eq("student_id", studentId);
    return (caGame ? q : q.or("exercise_kind.neq.game,exercise_kind.is.null")).order("answered_at", { ascending: false }).order("id");
  });
  atts.forEach(a => {
    const o = theoTu[a.word_id] = theoTu[a.word_id] || { correct: 0, wrong: 0, skipped: 0, total: 0, fod: [], luotDau: 0 };
    o[a.result]++; o.total++;
    if (a.is_first_of_day) { o.luotDau++; o.fod.push(a.result === "correct"); }
  });
  return { theoTu, nhip: nhipHocTheoTuan(atts), gan: tu ? atts.filter(a => a.answered_at >= tu) : [] };
}
// Mọi từ của các bộ, kèm nghĩa, xếp A–Z (trang Tiến độ của em). V27 gói thành MỘT lượt; đọc thẳng bảng thì
// PostgREST cắt 1000 dòng → 2.000 từ là ba vòng nối đuôi, phần chờ dài nhất của cả trang trên 3G.
async function docTuCuaBo(setIds) {
  return await _goiTomTat("tu_cua_bo", { p_bo: setIds })
    || docTheoLo(setIds, lo => sb.from("vocab_words").select("id,term,phonetic,set_id,word_senses(definition,sort_order)")
      .in("set_id", lo).order("term").order("id"), "Không tải được danh sách từ");
}

// Danh mục từ cho TRANG CHỦ CỦA MỘT EM (V23). Trả về
//   { dem: [{set_id, so_tu}], cua_em: [{id, set_id, term}] }
// hoặc null nếu kho chưa chạy V23.
// ⚠️ Khai báo CẢ HAI bảng nó đọc: thầy/cô thêm từ (vocab_words) hoặc em trả lời
// một câu làm sinh dòng srs mới (srs_states) thì đệm phải bỏ ngay.
// ⚠️ p_tu_fod PHẢI LÀ ĐÚNG cửa sổ mà getSetStats dùng để đọc lượt đầu ngày.
// Lệch một ngày là có từ rơi vào nhóm "gọn" trong khi lịch sử của nó vẫn còn ảnh
// hưởng tới mức nhớ — và số "đã thuộc" của bộ ấy tụt xuống không ai hiểu vì sao.
// Một chỗ tính, hai nơi dùng: mocFodTrangEm().
function mocFodTrangEm() { return dauNgayVN(addDaysStr(-FOD_NGAY)); }
function docTomTatTuCuaEm(studentId) {
  const moc = mocFodTrangEm();
  return nhoTam(`tomtat:tucuaem:${studentId}:${moc}`,
    () => _goiTomTat("tom_tat_tu_cua_em", { p_student: studentId, p_tu_fod: moc }),
    QCACHE_TTL, ["vocab_words", "srs_states", "question_attempts"]);
}

// ============================================================
// TÓM TẮT NỘI DUNG TỪNG TỪ — MỘT LƯỢT THAY CHO MƯỜI HAI
// ============================================================
// Dù kho đã chạy V22 hay chưa, hàm này LUÔN trả về cùng một thứ:
//
//   [{ id, set_id, term, so_cau, nghia: [{ id, word_id, definition,
//                                          part_of_speech, co_cau }] }]
//
// ⚠️ ĐO ĐƯỢC 31/08/2026: mở trang thầy/cô tốn 22 lượt đi mạng, và **20 trong 22
// lượt ấy là của cái chuông**. Chuông quét ba bảng (questions · vocab_words ·
// word_senses), mỗi bảng 3.000 dòng = 4 lượt vì PostgREST cắt cứng 1000 dòng.
// Cả ba chỉ để trả lời mấy câu ĐẾM. Hàm V22 trả về MỘT dòng chứa cả mảng, nên
// thoát hẳn chốt 1000 dòng: 12 lượt còn 1.
//
// ⚠️ HÀM SQL CHỈ ĐẾM VÀ GOM, KHÔNG BIẾT LUẬT NGHIỆP VỤ NÀO. Ngưỡng "ít câu quá
// thì cảnh báo", luật "từ chỉ khác từ loại thì bỏ qua" (kieuDaNghia) — tất cả vẫn
// nằm nguyên ở JavaScript. Chép luật xuống SQL là mở đường cho hai bản lệch nhau.
//
// ⚠️ Đường lui (kho chưa chạy V22) đọc ba bảng rồi tự gom — chậm y như cũ, nhưng
// ra ĐÚNG hình dạng ấy, nên chuông không đổi một chữ nào khi PG chạy migration.
// Cố ý gộp ở đây chứ không để chuông tự rẽ nhánh: rẽ nhánh là hai đường đi cho ra
// hai kết quả khác nhau, mà loại lệch ấy không màn hình nào kêu lên được.
function docTomTatNoiDungTu() {
  return nhoTam("tomtat:noidung", () => _goiTomTat("tom_tat_noi_dung_tu"),
    QCACHE_TTL, ["vocab_words", "word_senses", "questions"]);
}
// ============================================================
// SỐ CÂU ĐANG BẬT CỦA TỪNG TỪ — CHO DANH SÁCH BỘ TỪ
// ============================================================
// Trả về MỘT hình dạng duy nhất: [{ set_id, so_cau }], mỗi từ một phần tử.
// Màn "Nội dung" chỉ cần chừng ấy để đếm ba con số của mỗi bộ: bao nhiêu từ ·
// bao nhiêu câu đang bật · bao nhiêu từ chưa có câu nào.
//
// ⚠️ VÌ SAO KHÔNG GỌI THẲNG docNoiDungTu(). Kho ĐÃ chạy V22 thì hai hàm như nhau
// (và chuông đã tải sẵn, nên đây là chạm bộ đệm). Nhưng kho CHƯA chạy V22 thì
// đường lui của docNoiDungTu là BA lượt đọc (questions · vocab_words ·
// word_senses) — ở đúng màn này thì đắt hơn câu đọc cũ vốn chỉ một lượt. Phép thử
// "số lượt đi mạng: các trang chính KHÔNG được vượt trần" bắt đúng chỗ đó khi tôi
// lỡ gọi thẳng. Một lượt vẫn hơn ba.
//
// ⚠️ GỘP HAI ĐƯỜNG Ở ĐÂY, không để màn hình tự rẽ nhánh — giống hệt lý do đã ghi
// ở docNoiDungTu: rẽ nhánh là hai đường cho ra hai con số, mà loại lệch ấy không
// màn hình nào kêu lên được.
//
// ⚠️ questions.is_active là NOT NULL DEFAULT TRUE (DATABASE-setup.sql), nên phép
// lọc `is_active !== false` của đường lui khớp từng câu với `where q.is_active`
// mà V22 dùng — hai đường đếm ra cùng một số.
async function docSoCauTheoTu() {
  // ⚠️ ĐI NHỜ, KHÔNG TỰ ĐI TẢI. Chỉ dùng bản tóm tắt V22 khi chuông ĐÃ tải nó về
  // rồi — lúc ấy đây là chạm bộ đệm, không tốn lượt mạng nào.
  //
  // ⚠️ KHÔNG được gọi thẳng docTomTatNoiDungTu()/docNoiDungTu() ở đây. Kho chưa
  // chạy V22 (hoặc chưa ai dò) thì lời gọi ấy tốn thêm ĐÚNG MỘT lượt đi mạng chỉ
  // để nhận về "không có hàm này", ngay trên đường vẽ màn hình. Phép thử "tốc độ:
  // ba tab hay mở nhất của thầy/cô đều dưới ngưỡng" (trần 6 lượt cho Bộ từ vựng)
  // đã bắt tôi đúng hai lần ở chỗ này — một lần vì gọi thẳng docNoiDungTu (11
  // lượt), một lần vì tin vào cờ _coHamTomTat vốn có thể cũ (7 lượt).
  const coSan = nhoTamCoSan("tomtat:noidung");
  if (coSan) {
    const tt = await coSan;
    if (tt) return tt.map(w => ({ set_id: w.set_id, so_cau: w.so_cau || 0 }));
  }
  // ĐƯỜNG CỦA CHÍNH MÀN NÀY — chuông chưa tải gì thì đọc lấy. Đúng một lượt,
  // y hệt bản cũ, nên không màn hình nào chậm đi so với trước.
  // ⚠️ Khoá đệm RIÊNG ("words:cau"), không dùng lại "words:min": hai nơi hai bộ
  // cột mà chung một khoá là bẫy đã làm hỏng bảng tick ở v83.
  // ⚠️ KHÔNG truyền khoá lật trang ("id") — CỐ Ý, và bản cũ cũng không truyền.
  // Lối lật bằng MỐC phải hỏi thêm MỘT lượt nữa để chắc chắn đã hết (xem
  // fetchAllCo), tức là ĐẮT GẤP ĐÔI ở đúng màn này. Tôi đã lỡ truyền "id" và
  // phép thử trần-6-lượt đỏ ngay — đó là lần thứ ba nó bắt được trong một buổi.
  const wo = await cachedFetchAll("words:cau", () => sb.from("vocab_words")
    .select("id,set_id,questions(id,is_active)").order("id"), QCACHE_TTL);
  return (wo || []).map(w => ({ set_id: w.set_id,
    so_cau: (w.questions || []).filter(q => q.is_active !== false).length }));
}
async function docNoiDungTu() {
  const tomTat = await docTomTatNoiDungTu();
  if (tomTat) {
    // Hàm SQL không lặp lại word_id trong từng nghĩa (thừa 36 ký tự × mỗi nghĩa).
    // Chuông thì cần — gắn lại ở đây, một chỗ duy nhất.
    //
    // ⚠️ DỰNG TỪNG TRƯỜNG MỘT, ĐÚNG THỨ TỰ như đường lui bên dưới. Không dùng
    // `{ ...se, word_id }`: nó đặt word_id xuống CUỐI, nên hai đường ra hai hình
    // dạng khác nhau dù cùng dữ liệu — và phép thử "hai đường phải cho cùng một
    // kết quả" bắt được đúng chuyện đó. Giữ một hình dạng duy nhất thì không ai
    // phải đoán đường nào đang chạy.
    return (tomTat || []).map(w => ({
      id: w.id, set_id: w.set_id, term: w.term, so_cau: w.so_cau || 0,
      nghia: (w.nghia || []).map(se => ({
        id: se.id, word_id: w.id, definition: se.definition,
        part_of_speech: se.part_of_speech, co_cau: !!se.co_cau }))
    }));
  }
  const [qs, words, dsNghia] = await Promise.all([
    // ⚠️ PHẢI CÓ sense_id, và bộ cột phải KHỚP với chỗ đọc "questions" ở nhịp hai
    // bên admin.html.
    //
    // Bỏ sense_id đi thì đường lui không tính được cờ "nghĩa này đã có câu riêng",
    // nên chuông báo NHẦM là mọi nghĩa đều chưa gắn câu — mà chỉ khi kho CHƯA chạy
    // V22, tức là đúng lúc không ai ngờ tới. Phép thử "hai đường phải cho cùng một
    // kết quả" bắt được đúng chuyện này khi tôi lỡ bỏ cột đi.
    //
    // Và bộ đệm chỉ khoá theo TÊN, không theo danh sách cột — hai nơi chọn cột khác
    // nhau thì nơi nào chạy trước sẽ quyết định, nơi kia nhận bản thiếu cột. Đúng
    // lỗi đã xảy ra ở v83 với khoá "srs:all".
    cachedFetchAll("questions", () => sb.from("questions")
      .select("id,word_id,sense_id,is_active").order("id"), QCACHE_TTL, "id"),
    cachedFetchAll("words:min", () => sb.from("vocab_words")
      .select("id,term,set_id").order("id"), QCACHE_TTL, "id"),
    cachedFetchAll("senses:min", () => sb.from("word_senses")
      .select("id,word_id,definition,part_of_speech").order("id"), QCACHE_TTL, "id")
  ]);
  const soCau = {}, nghiaCoCau = new Set();
  (qs || []).forEach(q => {
    if (!q.is_active) return;
    soCau[q.word_id] = (soCau[q.word_id] || 0) + 1;
    if (q.sense_id) nghiaCoCau.add(q.sense_id);
  });
  // ⚠️ KHÔNG đọc thêm cột sort_order chỉ để xếp: bộ đệm "senses:min" dùng chung
  // với chỗ khác, thêm một cột là hai nơi lấy hai bộ cột khác nhau. Thứ tự nghĩa
  // ở đây chỉ dùng để đếm và soi "nghĩa nào chưa gắn câu" — xếp theo id là đủ
  // xác định, và không chỗ nào hiện danh sách này ra cho PG đọc theo thứ tự.
  const nghiaTheo = {};
  (dsNghia || []).slice().sort((a, z) => String(a.id).localeCompare(String(z.id)))
    .forEach(d => (nghiaTheo[d.word_id] = nghiaTheo[d.word_id] || []).push({
      id: d.id, word_id: d.word_id, definition: d.definition,
      part_of_speech: d.part_of_speech, co_cau: nghiaCoCau.has(d.id) }));
  return (words || []).map(w => ({ id: w.id, set_id: w.set_id, term: w.term,
    so_cau: soCau[w.id] || 0, nghia: nghiaTheo[w.id] || [] }));
}

// ============================================================
// MỘT HÌNH DẠNG DUY NHẤT CHO "LƯỢT TRẢ LỜI THEO NGÀY"
// ============================================================
// Dù kho đã chạy V21 hay chưa, hàm này LUÔN trả về cùng một thứ:
//     [{ student_id, ngay: "YYYY-MM-DD" (giờ VN), tong, dung }]
//
// ⚠️ Cố ý gộp ở đây chứ không để mỗi màn hình tự rẽ nhánh "có hàm thì thế này,
// không thì thế kia". Rẽ nhánh ở ba màn hình là ba cơ hội để hai đường đi cho ra
// hai con số khác nhau, và loại lệch ấy không màn hình nào kêu lên được.
//
// Đường lui (kho chưa chạy V21) đọc dòng thô rồi tự gom — chậm y như cũ, nhưng ra
// đúng con số ấy, nên PG không thấy số liệu nhảy khi chạy migration.
async function docLuotTheoNgay(khoaDem, tuNgay) {
  const tomTat = await docTomTatLuot(tuNgay);
  if (tomTat) return tomTat;
  const tho = await cachedFetchAll(khoaDem, () => sb.from("question_attempts")
    .select("id,student_id,result,answered_at").gte("answered_at", tuNgay).order("id"),
    QCACHE_TTL, "id");
  const m = new Map();
  (tho || []).forEach(a => {
    const ngay = localDateStr(new Date(a.answered_at));
    const k = a.student_id + "|" + ngay;
    let o = m.get(k);
    if (!o) m.set(k, o = { student_id: a.student_id, ngay, tong: 0, dung: 0, bo_qua: 0 });
    o.tong++;
    if (a.result === "correct") o.dung++;
    if (a.result === "skipped") o.bo_qua++;
  });
  return [...m.values()];
}
// Toàn bộ srs_states, một hình dạng duy nhất dù kho đã chạy V21 hay chưa.
//
// ⚠️ Khoá đệm "srs:all" giữ NGUYÊN TÊN CŨ: nhiều màn hình dùng chung nó, đổi tên
// là hai màn hình đọc hai bản khác nhau trong cùng 25 giây.
//
// ⚠️ BỘ CỘT PHẢI ĐỦ, VÀ ĐÂY LÀ CHỖ DUY NHẤT ĐỊNH NGHĨA NÓ (trước đây trang quản
// trị tự giữ một bản riêng tên SRS_ALL_COLS). Chuyện thật đã xảy ra (v83): bốn nơi
// cùng dùng khoá "srs:all" nhưng chọn cột khác nhau; bộ đệm chỉ khoá theo TÊN chứ
// không theo danh sách cột, nên nơi nào chạy trước thì bản THIẾU CỘT của nơi đó
// được dùng lại cho tất cả. Bốn nơi đều quên `id` → bảng "từ bị đẩy lùi" nhận mọi
// dòng có id = undefined → tick một từ là cả trăm từ của mọi em cùng hiện dấu tick.
//   • `id`            — mọi ô tick, mọi thao tác hàng loạt đều theo id
//   • `lapses`        — xepHangOnTap dùng để chọn 50 từ; thiếu là trang thầy/cô và
//                       trang của em xếp hai danh sách khác nhau cho cùng một em
//   • `hoan_tat_bac_5`— có sẵn trong cotSrs(); thiếu là từ em đã thi xong vẫn bị
//                       đếm vào phần "quá hạn"
// ⚠️ Danh sách gốc nằm ở cotSrs() trong file này. Thêm cột mới thì thêm ở ĐÓ, và
// thêm cả vào hàm srs_tat_ca của V21 — hai bên lệch nhau là màn hình nhận undefined
// mà không có lỗi nào.
async function docSrs() {
  const nhanh = await docSrsTatCa();
  if (nhanh) return nhanh;
  return cachedFetchAll("srs:all",
    () => sb.from("srs_states").select(cotSrs("id", "student_id", "recover_stage")).order("id"),
    QCACHE_TTL, "id");
}
// Cửa sổ ngày cho lượt-đầu-ngày. 150 ngày: khoảng ôn dài nhất là ~30 ngày nên
// 150 ngày vẫn đủ chứa 5 lượt của cả những từ ở bậc cao nhất.
const FOD_NGAY = 150;
// Mức nhớ nhìn mấy lượt đầu ngày gần nhất (memoryPercentV3).
const soLuotMucNho = cfg => Math.max(1, Number(cfg && cfg.memory_formula && cfg.memory_formula.accuracy_window_reviews) || 5);
// ============================================================
// LƯỢT ĐẦU NGÀY ĐỂ TÍNH "MỨC NHỚ" — VÀ MỘT LỖI TÍNH SAI ĐƯỢC SỬA Ở ĐÂY
// ============================================================
// Trả về { "mã em|mã từ": [true, false, ...] } với lượt GẦN NHẤT ĐỨNG TRƯỚC,
// đúng thứ tự mà memoryPercentV3 cần (nó lấy .slice(0, accuracy_window_reviews)).
//
// ⚠️ ĐÂY LÀ CHỖ SỬA MỘT LỖI TÍNH SAI CÓ THẬT, do chính tôi gây ra ngày 27/08/2026.
// Hôm đó tôi đổi truy vấn này từ .order("answered_at", desc) sang .order("id") để
// lật trang bằng mốc. Nhưng id là uuid — sắp theo id là sắp NGẪU NHIÊN. Từ lúc ấy
// "5 lượt gần nhất" thật ra là "5 lượt bất kỳ trong 150 ngày", nên ô "đã thuộc"
// của PG hiện con số sai mà không có một dấu hiệu nào. Nay:
//   • kho đã chạy V21 → hàm fod_gan_day sắp theo answered_at desc ngay dưới SQL,
//   • kho chưa chạy   → đường lui sắp lại theo thời gian, chấp nhận đọc chậm hơn.
// Đúng trước, nhanh sau — không đánh đổi ngược lại.
async function docFodChoMucNho(cfg) {
  const tuNgay = dauNgayVN(addDaysStr(-FOD_NGAY));
  const cuaSo = soLuotMucNho(cfg);
  const gon = await docFodGanDay(tuNgay, cuaSo);
  const ra = {};
  if (gon) {
    gon.forEach(o => { ra[o.student_id + "|" + o.word_id] = fodThanhMang(o); });
    return ra;
  }
  // ĐƯỜNG LUI: sắp theo THỜI GIAN giảm dần — không lật trang bằng mốc được nữa,
  // và đó là cái giá đúng phải trả để con số không sai.
  const tho = await cachedFetchAll("fod:all", () => sb.from("question_attempts")
    .select("student_id,word_id,result,answered_at")
    .eq("is_first_of_day", true).gte("answered_at", tuNgay)
    .order("answered_at", { ascending: false }).order("id"));
  (tho || []).forEach(a => {
    const k = a.student_id + "|" + a.word_id;
    const arr = ra[k] = ra[k] || [];
    if (arr.length < cuaSo) arr.push(a.result === "correct");
  });
  return ra;
}
// ============================================================
// MỘT CỬA SỔ NGÀY DUY NHẤT CHO CẢ TRANG THẦY/CÔ
// ============================================================
// ⚠️ Trước đây mỗi màn hình tự chọn cửa sổ riêng: Tổng quan 14 ngày, Lớp & Học
// sinh 30 ngày, biểu đồ 7/14/30 ngày. Mỗi cửa sổ là một khoá đệm khác nhau, nên
// cùng một lần mở trang PG phải trả tiền cho ba, bốn lượt đọc gần như y hệt nhau.
//
// Nay cả trang đọc ĐÚNG MỘT lần, lấy cửa sổ RỘNG NHẤT (30 ngày — bằng mốc dài
// nhất của biểu đồ, xem ACT_RANGES), rồi màn hình nào cần hẹp hơn thì tự lọc dưới
// máy. Lọc dưới máy không tốn lượt mạng nào.
//
// ⚠️ Thêm một mốc biểu đồ dài hơn 30 ngày thì PHẢI nâng con số này lên theo, không
// thì biểu đồ vẽ thiếu phần đầu mà không báo gì. Có phép thử canh chuyện đó.
const ADMIN_NGAY_LUOT = 30;
function docLuotAdmin() {
  // Khoá đệm giữ tên "att:30" như cũ để đường lui dùng lại đúng bản đã có.
  return docLuotTheoNgay("att:30", dauNgayVN(addDaysStr(-(ADMIN_NGAY_LUOT - 1))));
}
// ============================================================
// DẤU NGÀY CỦA CẢ TRƯỜNG — ĐÚNG MỘT LƯỢT ĐỌC CHUNG  (PG chốt 02/09/2026)
// ============================================================
// Vì sao phải có: "Có học" là MỘT luật ba đường vào (xem laNgayCoHoc) — đủ 10 câu,
// hoặc xong hết phần ôn bắt buộc, hoặc ngày rảnh hợp lệ. Trang của em biết cả ba;
// trang thầy/cô trước đây chỉ biết đường thứ nhất, vì hai đường kia nằm ở bảng
// study_sessions mà trang thầy/cô không đọc. Thành ra cùng một em, cùng một ngày,
// trang em ghi "có học" còn Tổng quan ghi "im ắng" — PG bắt đúng chỗ này.
//
// ⚠️ MỘT LƯỢT CHO CẢ TRƯỜNG, KHÔNG PHẢI MỖI EM MỘT LƯỢT. Hỏi riêng từng em là 32
// em × 2 loại dấu = 64 lượt đi mạng cho một lần mở trang — đúng thứ vừa mất cả
// tuần để dẹp. Bảng này mỗi em mỗi ngày nhiều lắm 2 dòng, cả trường 30 ngày cũng
// chỉ cỡ hai nghìn dòng, nhẹ hơn hẳn bảng câu trả lời.
//
// ⚠️ GỘP LUÔN CẢ 'visit' LẪN 'flow' VÀO MỘT CÂU. Báo cáo tuần vốn đã đọc riêng
// 'visit' rồi; nay nó dùng chung hàm này nên KHÔNG phát sinh lượt đọc mới — chỉ là
// cùng một câu hỏi rộng ra một chút.
//
// Trả về: { visit: {mã em: Set ngày}, flow: {mã em: Set ngày} }
const DAU_NGAY_KEY = "dauNgay:30";
function docDauNgayAdmin() {
  return cachedFetchAll(DAU_NGAY_KEY, () => sb.from("study_sessions")
    // ⚠️ PHẢI LẤY CẢ "id": lối lật trang bằng mốc dùng chính cột ấy làm mốc, thiếu
    // nó là fetchAllStrict dừng giữa chừng và ném "Thiếu cột id". Mà bảng này CÓ
    // vượt 1000 dòng thật: 32 em × 31 ngày × 2 loại dấu ≈ 2.000 dòng.
    .select("id,student_id,session_date,kind")
    .in("kind", ["visit", "flow"])
    .gte("session_date", addDaysStr(-ADMIN_NGAY_LUOT)).order("id"), QCACHE_TTL, "id")
    .then(rows => {
      const ra = { visit: {}, flow: {} };
      (rows || []).forEach(r => {
        const kho = ra[r.kind];
        if (!kho || !r.student_id) return;
        (kho[r.student_id] = kho[r.student_id] || new Set())
          .add(String(r.session_date).slice(0, 10));
      });
      return ra;
    });
}
// Dựng lại mảng kết quả đúng/sai mà memoryPercentV3 chờ nhận, từ hai con số d/t.
// ⚠️ Công thức chỉ dùng TỈ LỆ đúng trên tổng (xem memoryPercentV3), nên mảng
// "d cái đúng rồi (t-d) cái sai" cho ra đúng con số như mảng thật.
function fodThanhMang(o) {
  const t = Math.max(0, Number(o && o.t) || 0), d = Math.max(0, Math.min(t, Number(o && o.d) || 0));
  return Array.from({ length: t }, (_, i) => i < d);
}

// ============================================================
// KHO ĐÃ CHẠY ĐỦ FILE CHƯA — MÀN HÌNH PHẢI TỰ NÓI RA
// ============================================================
// Vì sao có phần này: 26/08/2026 file V18 nằm trong repo cả ngày mà kho chưa chạy.
// Web vẫn chạy, ba bộ phép thử vẫn xanh, không có một dòng lỗi nào. Nhưng dấu "em
// đã thi xong bậc 5" bị kho lặng lẽ bỏ qua — nghĩa là từ em đã thuộc từ lâu vẫn cứ
// 30 ngày lại nhảy ra bắt ôn. Không màn hình nào nói ra chuyện đó. Xem §6a-3octodecies.
//
// Nay web tự hỏi kho "đang ở bản mấy" rồi so với bản mà CHÍNH BẢN WEB NÀY cần.
// Thiếu thì chuông kêu, và gọi đúng tên file phải dán — PG không phải đi tra ở đâu cả.
//
// ⚠️ Thêm một file V… mới thì phải sửa ĐÚNG HAI CHỖ dưới đây: tăng KHO_CAN_BAN và
// thêm một dòng vào KHO_FILE_BAN (kèm KHO_BAN_CHI_TOC_DO / KHO_BAN_DOI_LUAT nếu hợp). Cả hai đều có phép thử canh (tìm "kho thiếu file"
// trong kiem-thu.js), nên quên là báo đỏ ngay — chứ không im lặng như V18.
const KHO_CAN_BAN = 27;
const KHO_FILE_BAN = {
  13: "V13-MIGRATION-TOAN-VEN-HOC-TAP.sql",
  14: "V14-MIGRATION-GHI-CHAC-CHAN.sql",
  15: "V15-MIGRATION-PHIEN-HOC-CHINH-XAC.sql",
  16: "V16-MIGRATION-TOAN-VEN-PHIEN-VA-NOI-DUNG.sql",
  17: "V17-MIGRATION-HOAN-TAT-BAC-5-VA-LUU-NGUYEN-KHOI.sql",
  18: "V18-MIGRATION-HOAN-TAT-BAC-5.sql",
  19: "V19-MIGRATION-CHI-MUC-CHO-NHANH.sql",
  20: "V20-MIGRATION-BO-CHI-MUC-TRUNG.sql",
  21: "V21-MIGRATION-TOM-TAT-CHO-NHANH.sql",
  22: "V22-MIGRATION-TOM-TAT-NOI-DUNG.sql",
  23: "V23-MIGRATION-DANH-MUC-TU-CUA-EM.sql",
  24: "V24-MIGRATION-HAY-QUEN-30-NGAY.sql",
  25: "V25-MIGRATION-TONG-QUAN.sql",
  26: "V26-MIGRATION-TU-MOI-TRONG-TUAN.sql",
  27: "V27-MIGRATION-GOM-SO.sql",
};
// ============================================================
// FILE NÀO LÀM ĐỔI KẾT QUẢ HỌC, FILE NÀO CHỈ LÀM WEB NHANH LÊN
// ============================================================
// ⚠️ ĐỪNG DOẠ PG BẰNG MỘT CÂU KHÔNG ĐÚNG. Lời nhắc "chưa dán thì kết quả học của
// các em bị kho lặng lẽ bỏ qua" là SỰ THẬT với V13–V18 (thiếu V15/V16 thì các em không làm bài được; chúng đổi cách ghi lượt
// trả lời, cách đóng buổi, dấu hoàn tất bậc 5). Nhưng V19–V23, V25, V27 chỉ là chỉ mục và
// mấy hàm đếm sẵn — chưa dán thì web CHẬM HƠN, không mất một kết quả học nào.
//
// Doạ sai một lần là lần sau PG đọc lời nhắc thật cũng bỏ qua. Nên hai loại file
// phải nói hai câu khác nhau.
const KHO_BAN_CHI_TOC_DO = new Set([19, 20, 21, 22, 23, 25, 27]);
// Loại thứ ba: chưa dán thì web giữ LUẬT CŨ, không mất gì (V24: "hay quên" vĩnh viễn ·
// V26: "từ mới trong tuần" lúc mở trang đếm như cũ, lệch với lúc đang học — rà soát V2).
const KHO_BAN_DOI_LUAT = new Set([24, 26]);
// Chưa dán thì luật cũ nào còn chạy — chuông kể đúng file đang thiếu (rà soát 20/12 R3).
const KHO_LUAT_CU = {
  24: '"hay quên" tính mãi mãi thay vì 30 ngày gần nhất',
  26: '"từ mới trong tuần" lúc mở trang đếm theo cách cũ, có thể lệch với lúc đang học',
};

// banKho = số kho vừa trả về; null nghĩa là ĐÃ HỎI ĐƯỢC và kho CHƯA CÓ hàm báo bản
// (tức là cũ hơn V13 — biết chắc, không phải đoán).
//
// Trả null = kho đủ rồi, đừng làm phiền.
// Trả { chuaBiet: true } = KHÔNG BIẾT kho đang ở bản nào.
// Ngược lại: { dangO, can, thieu: [tên file], chiTocDo }.
//
// ⚠️ KHÔNG ĐOÁN BỪA. Bản cũ viết `Number(banKho) || 0`, nên một giá trị không đọc
// được (undefined, chuỗi rỗng, NaN) cũng biến thành 0 — và chuông tuyên bố chắc nịch
// "kho đang ở bản cũ hơn 13, còn 9 file phải dán". PG dán lại cả chồng file cho một
// cái kho vốn đã đủ. Không biết thì phải nói là không biết.
//
// ⚠️ Kho MỚI HƠN web (PG đã dán V21 nhưng chưa kéo bản web mới lên Netlify) trả
// null: lúc đó PG không có việc gì phải làm với kho cả, kêu lên chỉ tổ gây hoang mang.
function khoThieuFile(banKho) {
  if (banKho !== null && !Number.isFinite(Number(banKho))) return { chuaBiet: true };
  const dangO = Math.max(0, Math.trunc(Number(banKho) || 0));
  if (dangO >= KHO_CAN_BAN) return null;
  const thieu = [], soBan = [];
  for (let v = dangO + 1; v <= KHO_CAN_BAN; v++)
    if (KHO_FILE_BAN[v]) { thieu.push(KHO_FILE_BAN[v]); soBan.push(v); }
  return { dangO, can: KHO_CAN_BAN, thieu,
           // Mọi file còn thiếu đều thuộc loại "chỉ làm web nhanh lên"?
           chiTocDo: soBan.length > 0 && soBan.every(v => KHO_BAN_CHI_TOC_DO.has(v)),
           luatCu: soBan.filter(v => KHO_LUAT_CU[v]).map(v => KHO_LUAT_CU[v]),
           chiLuat: soBan.some(v => KHO_BAN_DOI_LUAT.has(v))
             && soBan.every(v => KHO_BAN_CHI_TOC_DO.has(v) || KHO_BAN_DOI_LUAT.has(v)) };
}

// Kho thiếu hàm GHI (V15–V17) thì DỪNG và nói tên file phải chạy — không còn đường ghi cũ để lui (T4, 23/12/2026).
// khoCu: loiDeHieu đưa tên file lên màn hình em, để em báo đúng thứ thầy/cô cần làm.
function loiKho(ban, e, dau) {
  if (e.code !== "PGRST202" && !/Could not find the function/i.test(e.message || "")) return new Error(`${dau}: ${e.message}`);
  const loi = new Error(`${dau}: Supabase chưa chạy file ${KHO_FILE_BAN[ban]} (trong thư mục sql)`);
  loi.khoCu = KHO_FILE_BAN[ban];
  return loi;
}

// ============================================================
// MỘT ĐƯỜNG DUY NHẤT ĐỂ MỞ MỘT PHIÊN HỌC
// ============================================================
// Trước đây bài tập trong bộ và flashcard thì ĐỌC XEM CÓ PHIÊN DỞ KHÔNG rồi mới CHÈN. Hai
// tab cùng đọc thấy "chưa có" rồi cùng chèn → hai phiên. Em làm bài ở tab này,
// tab kia đếm sang phiên khác, kết quả chia đôi và không phiên nào đủ để tính
// là xong.
//
// Nay cả ba loại đi qua đây. Hàm V16 khoá bằng khoá tư vấn nên hai tab xếp hàng.
//
// `ngay`: truyền vào thì chỉ tìm phiên đang chạy TRONG NGÀY ĐÓ (buổi ôn — danh
// sách ôn đổi mỗi ngày). Để trống thì tìm bất kể ngày (bài tập trong bộ đang dở
// KHÔNG tự huỷ kể cả sang ngày mới — chủ ý của PG).
//
// Luôn trả về phiên; không mở được thì ném lỗi.
async function layHoacTaoPhien({ student, kind, set = null, mode = null,
                                 round = 1, cau = [], state = {}, ngay = null }) {
  const { data, error } = await sb.rpc("lay_hoac_tao_phien_v16", {
    p_student: student, p_kind: kind, p_set: set, p_mode: mode,
    p_round: round, p_cau: cau, p_state: state, p_ngay: ngay });
  if (error) throw loiKho(16, error, "Không mở được buổi học");
  const ss = Array.isArray(data) ? data[0] : data;
  if (!ss?.id) throw new Error("Không mở được buổi học: kho không trả về phiên nào");
  return ss;
}

// ============================================================
// GHI TIẾN ĐỘ PHIÊN — CHỈ ĐI MỘT CHIỀU
// ============================================================
// Trả về dòng THẬT dưới kho sau khi ghi.
// ⚠️ Đọc kỹ dòng trả về: nếu kho báo phiên đã `completed` thì chỗ gọi PHẢI theo
// kho, đừng tự đặt trạng thái trong máy. Đó là cách duy nhất để một tab cũ không
// lật ngược một buổi đã xong.
async function ghiTienDoPhien(sessionId, { index = null, status = null, state = null } = {}) {
  const { data, error } = await sb.rpc("cap_nhat_tien_do_phien_v16", {
    p_session: sessionId, p_index: index, p_status: status, p_state: state });
  if (error) throw loiKho(16, error, "Không lưu được tiến độ bài làm");
  return Array.isArray(data) ? data[0] : data;
}

// ============================================================
// GHI MỘT LƯỢT TRẢ LỜI NGUYÊN KHỐI (hàm V15, ruột bản V26)
// ============================================================
// Hàm đếm buổi xong theo Ô CÂU (question_order), đúng thứ màn hình đang hỏi em — không theo số từ khác nhau.
// p_session / p_item_index để trống được (lượt không thuộc buổi nào).
async function ghiLuotNguyenKhoi(row, srsMoi, tienDoPhien, idem, oCau, senseId, tuMoi = false) {
  const goi = {
    p_student: row.student_id, p_session: row.session_id, p_word: row.word_id,
    p_question: row.question_id, p_kind: row.exercise_kind, p_result: row.result,
    // tu_moi nằm TRONG p_srs (không thêm tham số): hàm ≤ V25 chỉ đọc khoá nó biết nên bỏ qua khoá này —
    // web vẫn ghi được trên kho chưa chạy V26. Hàm lấy cờ AND lượt đầu ngày.
    p_srs: srsMoi && { ...srsMoi, tu_moi: !!tuMoi },
    p_next_index: tienDoPhien ? tienDoPhien.nextIndex : null,
    p_done: tienDoPhien ? !!tienDoPhien.done : null,
    p_idem: idem || null, p_item_index: oCau ?? null, p_sense_id: senseId || null
  };
  // Có biên nhận (p_idem) thì rớt sóng giữa chừng gửi lại được — hàm nhận ra
  // biên nhận trùng và trả về kết quả cũ chứ không ghi thêm dòng nào.
  const gui = () => idem ? guiLaiNeuRotMang(() => sb.rpc("ghi_luot_tra_loi_v15", goi)) : sb.rpc("ghi_luot_tra_loi_v15", goi);
  let { data, error } = await gui();
  // Lượt gửi lại chạy song song với lượt đầu còn treo ở kho: từ đã trả lời trước đó trong ngày thì hàm kho ném 23505
  // thay vì trả kết quả cũ (dựng thật trong kiem-thu-sql.js, "CR"). Lượt đầu lúc này đã vào kho → hỏi lại MỘT lần là có kết quả.
  if (daGhiTheoBienNhan(error, idem)) ({ data, error } = await gui());
  if (error) throw loiKho(15, error, "Không lưu được câu trả lời");
  return data;
}

// Ghi thêm một từ vào danh sách "thiếu nội dung" của phiên. Nhờ đó mục đó KHÔNG
// được tính là xong (xem xongBatBuoc) cho tới khi PG bổ sung nội dung.
// Đọc-sửa-ghi cả cột state để không xoá mất các trường khác trong đó.
// ⚠️ GHI HỎNG THÌ PHẢI NÉM LỖI, KHÔNG ĐƯỢC TRẢ VỀ false RỒI THÔI.
//
// Danh sách "từ đang thiếu nội dung" là thứ giữ cho mục ôn ở trạng thái CHƯA XONG
// cho tới khi thầy/cô bổ sung. Ghi hụt mà vẫn cho em đi tiếp thì từ hỏng biến khỏi
// buổi học, mục vẫn tính là xong, và không ai biết là còn thiếu nội dung.
//
// Bản cũ chỉ console.warn rồi return false — mà chỗ gọi lại không hề xem giá trị
// trả về. Nghĩa là lỗi bị nuốt hai lần liền.
// viTri = ô câu bị bỏ qua. ⚠️ Ô đó KHÔNG BAO GIỜ có lượt trả lời, mà từ V15/V16 kho chỉ đóng buổi khi mọi ô
// có lượt (phien_con_thieu đọc word_id của từng ô) — buổi kẹt "đang làm, còn 0 câu" cả ngày, mục không bao
// giờ xong, mất chuỗi (RÀ SOÁT 20/12 R1#2). Nên ô ấy chuyển word_id sang `tu_hong`: kho thôi đòi ô đó, còn
// mục vẫn chưa xong nhờ cờ thieu_noi_dung + từ "chưa hỏi" (Làm nốt), y như ý cũ. loadDueBuckets ghim theo tu_hong.
async function ghiTuHongVaoPhien(session, wordId, term, viTri = null) {
  if (!session?.id || !wordId) return false;
  const cu = session.state || {};
  const ds = Array.isArray(cu.thieu_noi_dung) ? cu.thieu_noi_dung.slice() : [];
  const qo = Array.isArray(session.question_order) ? session.question_order : [];
  const o = viTri != null && qo[viTri]?.word_id === wordId ? viTri : -1;
  const daGhi = ds.some(t => t?.id === wordId);
  if (daGhi && o < 0) return true;        // đã ghi rồi, không ghi lại
  if (!daGhi) ds.push({ id: wordId, term: term || wordId });
  const stateMoi = { ...cu, thieu_noi_dung: ds };
  const sua = { state: stateMoi };
  if (o >= 0) sua.question_order = qo.map((it, k) => k === o ? { ...it, word_id: null, tu_hong: wordId } : it);
  const { error } = await sb.from("study_sessions").update(sua).eq("id", session.id);
  if (error) throw new Error("Không lưu được danh sách từ thiếu nội dung: " + error.message);
  session.state = stateMoi;
  if (sua.question_order) session.question_order = sua.question_order;
  return true;
}

// Câu nghe mà em đã bấm "xem từ bằng chữ" (máy không phát được tiếng): KHÔNG ghi lượt nào, chỉ sang câu (D2b, thầy duyệt
// 25/12/2026). Ô chuyển word_id sang `xem_chu` cùng lý do với `tu_hong` ở trên (kho chỉ đóng buổi khi mọi ô có word_id đều có
// lượt), nhưng không vào danh sách "thiếu nội dung". Đánh dấu và sang câu đi CHUNG một lệnh: không có lúc nào chỉ xong một nửa.
async function sangCauXemChu(session) {
  const qo = session.question_order.map((it, k) => k === session.current_index ? { ...it, word_id: null, xem_chu: it.word_id } : it);
  const kq = await advanceSession(session, { question_order: qo });
  session.question_order = qo;
  return kq;
}

async function advanceSession(session, them = {}) {
  const nextIndex = session.current_index + 1;
  const done = nextIndex >= session.question_order.length;
  // ⚠️ CHỈ TIẾN, KHÔNG LÙI — VÀ KHÔNG MỞ LẠI PHIÊN ĐÃ ĐÓNG.
  //
  // Em mở hai tab (hoặc bấm hai lần lúc mạng chậm) thì hai lượt ghi cùng bay đi.
  // Không có hai điều kiện dưới đây thì lượt đến muộn kéo em quay lại câu đã làm,
  // và tệ hơn: một lượt cũ mang done = false có thể lật phiên ĐÃ XONG thành "đang
  // làm dở" → lượt đó không được tính, chuỗi ngày học đứt dù em đã học đủ.
  //   .lt("current_index", nextIndex)  → chỉ nhận lượt tiến lên
  //   .eq("status", "in_progress")     → completed/abandoned là trạng thái CUỐI
  // (cột status là NOT NULL DEFAULT 'in_progress' nên .eq an toàn với luật NULL.)
  // coHan: mạng treo thì báo hụt để em bấm Thử lại. Gửi lại vô hại — điều kiện .lt ở trên chặn nhảy hai câu.
  const { data: daSua, error } = await coHan(sb.from("study_sessions").update({
    ...them, current_index: nextIndex, status: done ? "completed" : "in_progress",
    updated_at: new Date().toISOString()
  }).eq("id", session.id).lt("current_index", nextIndex).eq("status", "in_progress").select("id"));
  // ⚠️ GHI HỎNG THÌ KHÔNG ĐƯỢC ĐỔI TRẠNG THÁI TẠI CHỖ. Bản cũ vẫn gán
  // session.current_index rồi đi tiếp, nên trong máy em thì "đã sang câu sau"
  // còn trong kho vẫn là câu cũ. Nặng nhất là ở câu CUỐI: kho vẫn thấy "đang làm
  // dở" nên lượt đó không được tính là xong → đứt chuỗi dù đã học đủ.
  // Ném lỗi để màn hình làm bài giữ nguyên và em bấm lại được.
  if (error) throw new Error("Không lưu được tiến độ bài làm: " + error.message);
  // Không khớp dòng nào = tab khác đã đi xa hơn hoặc đã đóng phiên. Không phải lỗi.
  // Nhưng nếu đây là câu CUỐI thì vẫn phải chắc chắn phiên được đóng: tab kia có
  // thể đã đẩy chỉ số lên mà chưa kịp ghi "xong".
  if (done && !(daSua || []).length) {
    const { error: e2 } = await coHan(sb.from("study_sessions")
      .update({ status: "completed", updated_at: new Date().toISOString() })
      .eq("id", session.id).eq("status", "in_progress"));
    if (e2) throw new Error("Không lưu được tiến độ bài làm: " + e2.message);
  }
  session.current_index = nextIndex;
  if (done) session.status = "completed";
  return { done };
}

// Câu trắc nghiệm: 1 từ / câu
async function submitAnswer(studentId, session, item, result) {
  // Tiến độ phiên đi CÙNG lệnh ghi câu trả lời để cả hai cùng thành công hoặc cùng không.
  const nextIndex = session.current_index + 1;
  const done = nextIndex >= session.question_order.length;
  // ⚠️ Mã lượt lấy theo VỊ TRÍ HIỆN TẠI (current_index), không phải nextIndex.
  // Vị trí chỉ nhích lên sau khi ghi xong, nên em bấm lại câu này bao nhiêu lần
  // cũng ra đúng một mã — máy chủ nhận ra là cùng một lượt và không ghi thêm dòng.
  const ghi = (boMa = false) => recordAttempt(studentId, session.id, item.word_id,
                                 boMa ? null : item.question_id || null, item.kind, result,
                                 { nextIndex, done },
                                 maLuot(session.id, session.current_index, item.word_id),
                                 session.current_index, item._sense && !boMa ? item._sense.id : (!boMa && item.sense_id) || null);
  // ⚠️ THẦY/CÔ XOÁ CÂU / NGHĨA / TỪ TRONG LÚC EM ĐANG LÀM (RÀ SOÁT 20/12 R1#2): lượt ghi vỡ khoá ngoại (23503)
  // MỌI lần, nút "Thử lại" không bao giờ qua, em kẹt ở câu đó cả ngày. question_id và sense_id vốn
  // "on delete set null" → ghi lại không kèm hai mã ấy (kết quả của em giữ nguyên). Vẫn vỡ = chính TỪ
  // đã bị xoá → lỗi mang cờ tuDaXoa, màn làm bài bỏ qua câu đó (boQuaCauHong).
  let kq;
  try { kq = await ghi(); }
  catch (e) {
    if (!laLoiKhoaNgoai(e)) throw e;
    try { kq = await ghi(true); }
    catch (e2) { if (laLoiKhoaNgoai(e2)) e2.tuDaXoa = true; throw e2; }
  }
  // Ghi xong thì gói của em ở bộ này đã cũ — xem chú thích ở xoaGoiCuaEm.
  xoaGoiCuaEm(studentId, session.set_id);
  if (kq && kq.phienDaTien) {
    // ⚠️ LẤY VỊ TRÍ VÀ TRẠNG THÁI TỪ MÁY CHỦ, KHÔNG TỰ ĐẶT.
    // Kho có thể từ chối đóng buổi (còn ô chưa ghi được). Tự đặt
    // status = "completed" ở đây là màn hình chúc mừng em cho một buổi kho vẫn
    // đang tính là dở — và mục ôn vẫn đỏ sau khi tải lại trang.
    session.current_index = kq.viTri != null ? kq.viTri : nextIndex;
    if (kq.trangThai) session.status = kq.trangThai;
    else if (done) session.status = "completed";
  } else {
    // ném lỗi nếu ghi hụt — chỗ gọi giữ nguyên màn hình cho em bấm lại
    await advanceSession(session);
  }
  // soTuMoi đi kèm để trang học sinh cộng vào mốc 45/60 từ mới mỗi tuần mà không
  // phải hỏi lại CSDL sau từng câu.
  // ⚠️ `done` nay là SỰ THẬT của kho khi có V15: em làm tới câu cuối mà một ô
  // giữa buổi ghi hụt thì buổi vẫn chưa xong, và màn hình không được chúc mừng.
  const thatSuXong = kq && kq.phienXong != null ? kq.phienXong : done;
  return { done: thatSuXong, soTuMoi: kq?.tuMoi ? 1 : 0, conThieu: kq?.conThieu || null };
}

// Nhóm nối từ: nhiều từ / câu — perWordResults: {word_id: 'correct'|'wrong'}
// Nối từ ghi kết quả cho NHIỀU từ cùng lúc. Nếu ghi tới từ thứ 3 mà mất mạng
// thì 2 từ đầu đã lưu rồi — bắt học sinh nối lại cả nhóm sẽ ghi đè lượt cũ.
// Vì vậy: gom lỗi lại, ghi được từ nào hay từ đó, chỉ báo lỗi nếu KHÔNG ghi
// được từ nào (lúc đó làm lại mới thực sự an toàn).
//
// Lưu ý: một từ đa nghĩa có thể xuất hiện 2 dòng trong nhóm ("attack (n.)" và
// "attack (v.)"), nhưng perWordResults đã gộp về mỗi word_id một kết quả rồi,
// nên dùng Set để không ghi lặp cùng một từ.
// ⚠️ CHỈ SANG CÂU SAU KHI ĐÃ GHI ĐƯỢC HẾT.
//
// Bản cũ chỉ cần ghi được MỘT từ là cho đi tiếp. Nhóm nối từ có 4-5 từ; rớt mạng
// giữa chừng nghĩa là 3 từ kia mất trắng — em đã nối đúng mà lịch ôn không ghi
// nhận, hôm sau vẫn phải học lại như chưa làm gì.
//
// Ghi lại từ nào ĐÃ THÀNH CÔNG ngay trên item để lần thử lại không ghi đè: ghi
// lại một từ đã ghi rồi sẽ đẻ thêm một dòng câu trả lời cho cùng một lượt, làm
// méo cả độ chính xác lẫn số câu.
async function submitMatchingGroup(studentId, session, item, perWordResults) {
  item._daGhi = item._daGhi || new Set();
  item._soTuMoi = item._soTuMoi || 0;
  const daThu = new Set();
  const conThieu = [];
  const daXoa = new Set();
  let loiCuoi = null, oXongCuoi = null;
  for (const p of item.group) {
    if (!p.word_id) continue;                  // từ mượn cho đủ cặp: không ghi gì (D4 R2)
    if (daThu.has(p.word_id)) continue;        // từ đa nghĩa có 2 dòng, chỉ ghi 1 lần
    daThu.add(p.word_id);
    if (item._daGhi.has(p.word_id)) continue;  // lần thử trước đã ghi xong từ này
    const ghi = boMa => recordAttempt(studentId, session.id, p.word_id, null, item.kind,
                                      perWordResults[p.word_id] || "wrong", null,
                                      maLuot(session.id, session.current_index, p.word_id),
                                      session.current_index, p.sense_id && !boMa ? p.sense_id : null);
    try {
      // Thầy/cô xoá NGHĨA khi em đang nối (A3, như R1#2 của submitAnswer): ghi lại không kèm mã nghĩa.
      let kq;
      try { kq = await ghi(false); }
      catch (e) { if (!laLoiKhoaNgoai(e) || !p.sense_id) throw e; kq = await ghi(true); }
      if (kq?.tuMoi) item._soTuMoi++;     // một câu nối từ có thể làm nhiều từ cùng lên bậc
      item._daGhi.add(p.word_id);
      xoaGoiCuaEm(studentId, session.set_id);   // xem chú thích ở xoaGoiCuaEm
      oXongCuoi = kq?.oXong;
    } catch (e) {
      // Vẫn vỡ khoá ngoại = chính TỪ đã bị xoá → bỏ từ đó khỏi ô, ghi phần còn lại (A3).
      if (laLoiKhoaNgoai(e)) { daXoa.add(p.word_id); item._daGhi.add(p.word_id); continue; }
      loiCuoi = e; conThieu.push(p.term || p.word_id);
    }
  }
  // Kho (V15/V16) đòi ĐỦ mọi từ của nhóm mới cho ô xong → bỏ từ đã xoá khỏi nhóm của ô dưới kho,
  // không thì buổi kẹt "đang làm" mãi. Làm TRƯỚC khi báo conThieu: lần Thử lại không gặp lại từ đã xoá.
  if (daXoa.size) {
    const o = session.current_index;
    const qo = session.question_order.map((it, k) => k === o && Array.isArray(it.group)
      ? { ...it, group: it.group.filter(g => !daXoa.has(g.word_id)) } : it);
    const { error } = await sb.from("study_sessions").update({ question_order: qo }).eq("id", session.id);
    if (error) {
      daXoa.forEach(w => item._daGhi.delete(w));
      throw new Error("Không lưu được bài nối từ (từ vừa bị xóa khỏi bộ): " + error.message);
    }
    session.question_order = qo;
    oXongCuoi = null;          // lượt ghi cuối được kho chấm theo nhóm CŨ (còn từ đã xoá)
  }
  if (conThieu.length) {
    const e = new Error("Chưa lưu được " + conThieu.length + " từ ("
      + conThieu.slice(0, 3).join(", ") + ") — em bấm lại nhé, phần đã lưu không bị ghi hai lần.");
    e.conThieu = conThieu; e.goc = loiCuoi;
    throw e;
  }
  // ⚠️ HỎI KHO XEM Ô NÀY ĐÃ ĐỦ TỪ CHƯA, ĐỪNG TIN DANH SÁCH TRONG MÁY.
  // `item._daGhi` chỉ nói "máy này đã gửi xong", không nói kho đã nhận đủ. Một
  // lượt ghi rơi vào nhánh trùng-lặp của tab khác vẫn làm _daGhi đầy đủ. Sang câu
  // sau lúc kho còn thiếu từ là bốn từ kia mất trắng — đúng lỗi V14 để lại.
  if (oXongCuoi === false) {
    const e = new Error("Web chưa lưu đủ các từ của câu này — em bấm lại nhé, "
      + "phần đã lưu không bị ghi hai lần.");
    e.conThieu = [];
    throw e;
  }
  // Xoá _soTuMoi chỉ SAU khi sang câu được: advanceSession hết hạn 8 giây mà kho đã nhận thì Thử lại vẫn báo đủ từ mới.
  const tien = await advanceSession(session);
  const soTuMoi = item._soTuMoi;
  item._soTuMoi = 0;
  return { ...tien, soTuMoi, tuDaXoa: daXoa.size };
}

// ⚠️ ĐỌC NGHIÊM. Bản cũ dùng fetchAll: lỗi mạng trả mảng rỗng, và màn hình kết
// quả cuối buổi hiện "✔ Đúng: 0 · ✘ Sai: 0" y như em không làm gì cả — trong khi
// em vừa làm xong 30 câu. Ném lỗi để chỗ gọi hiện "chưa tải được, thử lại".
async function sessionResults(studentId, sessionId) {
  const data = await fetchAllStrict(() => sb.from("question_attempts").select("word_id,result").eq("session_id", sessionId).order("id"));
  // tu: { mã từ: "wrong" | "skipped" } — từ có ÍT NHẤT một câu chưa đúng (từ nhiều nghĩa sai một nghĩa vẫn là chưa đúng); vừa sai vừa bỏ qua thì là sai
  const r = { correct: 0, wrong: 0, skipped: 0, tu: {} };
  (data || []).forEach(a => { r[a.result]++; if (a.word_id && a.result !== "correct" && r.tu[a.word_id] !== "wrong") r.tu[a.word_id] = a.result; });
  return r;
}

// ============================================================
// ÔN TẬP HÔM NAY (daily_review) — bài tập gộp mọi từ đến hạn
// Chọn câu cho mỗi từ theo thứ tự ưu tiên:
//   1) câu trong kho CHƯA TỪNG đúng (điền từ → đồng nghĩa)
//   2) tái dùng câu ĐÃ đúng nhưng cách đây >= reuse_correct_after_days ngày
//   3) fallback: câu tự sinh (trắc nghiệm nghĩa / trắc nghiệm đồng nghĩa)
// ============================================================
function daysBetweenStr(a, b) { // số ngày từ a đến b (a,b dạng YYYY-MM-DD)
  return Math.round((_mocNgay(b) - _mocNgay(a)) / 864e5);
}
// TỐC ĐỘ T1 (10/12/2026): Tổng quan gọi daysBetweenStr hàng chục nghìn lần (mỗi dòng
// srs của cả trường) mà chỉ có vài trăm NGÀY khác nhau — phân tích chuỗi ngày bằng
// new Date(...) mỗi lần là hàm tốn CPU nhất của trang (đo bằng hồ sơ CPU). Nhớ mốc
// theo chuỗi: CÙNG phép tính cũ (kể cả NaN khi chuỗi hỏng), chỉ bớt phân tích lại.
const _mocNgayDaTinh = new Map();
function _mocNgay(s) {
  let v = _mocNgayDaTinh.get(s);
  if (v === undefined) {
    v = new Date(s + "T00:00").getTime();
    if (_mocNgayDaTinh.size > 5000) _mocNgayDaTinh.clear();   // chặn phình nếu lỡ nhận chuỗi lạ
    _mocNgayDaTinh.set(s, v);
  }
  return v;
}

// Cảnh báo BỀN VỮNG khi lượt ghi "ép bậc 1" hỏng: trang học sinh đọc biến này
// để hiện băng thông báo, thay vì chỉ ghi console rồi im lặng như trước.
let _canhBaoEpLich = null;
function canhBaoEpLich() { return _canhBaoEpLich; }
// Cảnh báo khi KHÔNG cất được "ảnh chụp mục ôn" vào phiên bài tập đang dở.
let _canhBaoAnhMucOn = null;
function canhBaoAnhMucOn() { return _canhBaoAnhMucOn; }

// Đọc lịch sử làm bài để dựng buổi ôn (sense_id: xoay vòng nghĩa).
async function docLichSuOn(studentId, ids) {
  // ⚠️ CÓ MỐC NGÀY. Bốn thứ hàm này cung cấp đều CHỈ nhìn phần GẦN ĐÂY:
  //   _fodResults  → mức nhớ, chỉ lấy 5 lượt gần nhất
  //   _senseSeen   → xoay vòng nghĩa, chỉ nhìn nghĩa vừa hỏi
  //   correctQDate → tránh hỏi lại câu vừa đúng
  //   _todayAttempts → đúng hôm nay
  // Không có mốc thì câu này kéo về cả đời lịch sử của từng từ và nặng dần mãi —
  // đúng loại lỗi làm web chậm dần mà PG bắt được 03/09/2026.
  // ⚠️ Cửa sổ phải phủ CẢ HAI nhu cầu: mức nhớ cần FOD_NGAY, còn correctQDate cần
  // đủ reuse_correct_after_days (PG chỉnh được con số này ở trang Cài đặt — đặt
  // 200 ngày thì cửa sổ 150 sẽ cắt mất, và em bị hỏi lại đúng câu vừa làm đúng).
  // Đọc hụt cài đặt (A11): dùng FOD_NGAY — chỉ hẹp hơn khi PG đặt "dùng lại câu đúng" quá 150 ngày (mặc định 7).
  const cfgLS = await loadConfig().catch(() => null);
  const soNgay = Math.max(FOD_NGAY, Number(cfgLS?.reuse_correct_after_days) || 0);
  const mocNgay = dauNgayVN(addDaysStr(-soNgay));
  return docTheoLo(ids, lo => sb.from("question_attempts")
      .select("word_id,question_id,exercise_kind,result,answered_at,is_first_of_day,sense_id")
      .eq("student_id", studentId).in("word_id", lo)
      .gte("answered_at", mocNgay)
      .order("answered_at", { ascending: false }).order("id"),
      "Không tải được lịch sử làm bài để dựng buổi ôn");
}

// ============================================================
// DANH MỤC TỪ GỌN — VÀ CÂU ĐỌC NẶNG NHẤT CỦA CẢ WEB, ĐÃ SỬA
// ============================================================
// ⚠️ ĐỌC HẾT TRƯỚC KHI ĐỊNH GỘP LẠI THÀNH MỘT CÂU "CHO TIỆN".
//
// GỐC RỄ CỦA CẢ MỘT THÁNG ĐI TÌM (PG chụp DevTools 03/09/2026):
// Trang chủ của em từng đọc `vocab_words, word_senses(*), word_synonyms(*)` cho
// MỌI BỘ EM NHÌN THẤY. Mà "bộ em nhìn thấy" = bộ được giao CỘNG **mọi bộ công
// khai của cả trường** (xem getVisibleSets). Nghĩa là:
//
//   PG soạn thêm một bộ từ và bật công khai  →  TRANG CỦA MỌI EM CHẬM ĐI.
//
// Không lần sửa code nào gây ra chuyện đó, nên lần nào đo cũng "không thấy gì",
// và cứ mỗi tháng web lại chậm thêm một ít. Đo được: 1,90 MB cho một lần mở
// trang, mất 15,5 giây trên đường truyền của PG — chỉ để có mấy phương án nhiễu.
//
// ⚠️ VÌ SAO KHÔNG CHỮA BẰNG CÁCH LỌC BỘ. Em có quyền tự học bộ công khai, nên
// không thể bỏ bộ công khai ra khỏi danh sách. Cái sai không phải là ĐỌC BỘ NÀO,
// mà là đọc bao nhiêu THỨ cho mỗi từ.
//
// CÁCH CHỮA — hai câu thay cho một:
//   • docTuGon   : id + term + set_id cho MỌI từ em nhìn thấy. ~85 byte một từ.
//                  Đủ để đếm, để biết từ thuộc bộ nào, và để làm nhiễu dạng "chọn từ".
//   • docNoiDungTheoTu : nghĩa + ví dụ + đồng nghĩa, CHỈ cho những TỪ thật sự vào
//                  buổi ôn hôm nay — và chỉ nạp SAU khi đã cắt trần 50 từ mỗi mục
//                  (xem napNoiDungChoTu). Vài chục, không phải vài nghìn.
//
// Cộng lại nhẹ hơn 6-7 lần, và quan trọng hơn: **không phình theo kho từ của trường nữa.**
// Có phép thử canh đúng điều đó ("thêm bộ công khai KHÔNG được làm trang em nặng thêm").
const TU_GON_COT = "id,term,set_id";
// ⚠️ ĐỆM RIÊNG, KHÔNG DÙNG _qCache. Danh mục từ chỉ đổi khi THẦY/CÔ sửa kho từ —
// em trả lời một câu thì nó không đổi. Mà bustQueryCache() xoá sạch mọi mục
// không khai báo bảng, nên để trong _qCache là mỗi lượt ghi của em lại bắt trang
// chủ đọc lại cả danh mục: đo được 8 lượt đi mạng cho thứ lẽ ra chỉ cần 3.
let _tuGonCache = null;
const TU_GON_TTL = 5 * 60 * 1000;
// Đọc thẳng, KHÔNG đệm — dùng cho những nhúm bộ nhỏ và đổi theo từng lần gọi.
function docTuGonTheoBo(setIds) {
  if (!setIds || !setIds.length) return Promise.resolve([]);
  return docTheoLo(setIds, lo => sb.from("vocab_words")
    .select(TU_GON_COT).in("set_id", lo).order("id"),
    "Không tải được danh sách từ", "id");
}
function docTuGon(setIds) {
  const khoa = (setIds || []).slice().sort().join(",");
  if (_tuGonCache && _tuGonCache.khoa === khoa && Date.now() - _tuGonCache.t < TU_GON_TTL)
    return _tuGonCache.p;
  const p = docTuGonTheoBo(setIds).catch(e => { _tuGonCache = null; throw e; });
  _tuGonCache = { khoa, t: Date.now(), p };
  return p;
}
// ⚠️ Thầy/cô SỬA KHO TỪ thì đệm này phải bỏ ngay, không thì em còn thấy danh
// sách cũ tới 5 phút. Gọi từ đúng chỗ đã lo việc ấy cho danh sách bộ.
function xoaDemTuGon() { _tuGonCache = null; xoaDemDanhMucEm(); }
// ⚠️ Đệm RIÊNG cho danh mục từ CỦA MỘT EM. Nó phụ thuộc srs_states nên phải xoá
// được độc lập — xem BANG_ANH_HUONG_DANH_MUC_EM trong common.js.
function xoaDemDanhMucEm() { _dmTrangChu = null; }

// ============================================================
// DANH MỤC TỪ CỦA TRANG CHỦ — MỘT LƯỢT ĐỌC, HAI MÀN HÌNH DÙNG CHUNG
// ============================================================
// ⚠️ ĐỌC HẾT TRƯỚC KHI SỬA. Danh mục này phục vụ HAI việc khác hẳn nhau, và đó là
// lý do không thể chỉ "cắt bớt cho nhẹ":
//
//   1. DỰNG BÀI ÔN (loadReviewBundle) — chỉ cần từ em thật sự đang học và từ của
//      bài đang tới hạn.
//   2. THẺ BỘ TỪ (getSetStats) — cần TỔNG SỐ TỪ của MỌI bộ, kể cả bộ đã học xong
//      từ năm ngoái và bộ công khai em chưa đụng tới. Thiếu con số ấy thì thẻ hiện
//      "0 từ · 0%" — đúng lỗi đã ghi trong chú thích ở getSetStats.
//
// Kho ĐÃ CHẠY V23 thì hỏi một hàm tóm tắt: nó trả CON SỐ cho việc 2 và chỉ những
// TỪ CỦA EM cho việc 1, gói trong một dòng. Cộng thêm một lượt đọc nhỏ cho các bộ
// ĐANG CÓ HẠN (bài tuần này / bài quá hạn) — vì trong đó có những từ em chưa đụng
// tới bao giờ nên không có dòng srs nào, mà bài ôn vẫn phải kéo chúng vào.
//
// Kho CHƯA CHẠY V23 thì đi đúng đường cũ (đọc cả danh mục). Không nhanh hơn, nhưng
// cũng không hỏng gì — và không có màn hình nào đổi hành vi.
//
// Đo được 04/09/2026 (32 em · 3.000 từ · 25 bộ, em nặng nhất):
//   chưa V23: 3.000 dòng · 0,23 MB · 2 lượt
//   đã  V23: ~940 dòng · 0,08 MB · 1 lượt  — và KHÔNG phình theo kho của trường.
let _dmTrangChu = null;
function docDanhMucTrangChu(student, sets) {
  const setIds = (sets || []).map(s => s.id);
  const boHan  = (sets || []).filter(s => s._deadline).map(s => s.id);
  const khoa = student.id + "|" + setIds.slice().sort().join(",") + "|" + boHan.slice().sort().join(",");
  if (_dmTrangChu && _dmTrangChu.khoa === khoa && Date.now() - _dmTrangChu.t < TU_GON_TTL)
    return _dmTrangChu.p;
  const p = _docDanhMucThat(student, setIds, boHan).catch(e => { _dmTrangChu = null; throw e; });
  _dmTrangChu = { khoa, t: Date.now(), p };
  return p;
}
async function _docDanhMucThat(student, setIds, boHan) {
  if (!setIds.length) return { tu: [], dem: {}, dayDu: true };
  const [tt, tuBo] = await Promise.all([
    docTomTatTuCuaEm(student.id),
    boHan.length ? docTuGonTheoBo(boHan) : Promise.resolve([])
  ]);
  // ĐƯỜNG LUI — kho chưa chạy V23. Y hệt hành vi cũ, không thiếu một từ nào.
  if (!tt || !tt.dem) {
    const tu = await docTuGon(setIds);
    const dem = {}; (tu || []).forEach(w => { dem[w.set_id] = (dem[w.set_id] || 0) + 1; });
    return { tu: tu || [], dem, cu: [], dayDu: true };
  }
  const theoId = {};
  (tt.cua_em || []).forEach(w => { theoId[w.id] = w; });
  (tuBo || []).forEach(w => { theoId[w.id] = w; });
  const dem = {}; (tt.dem || []).forEach(d => { dem[d.set_id] = d.so_tu; });
  // `cu` — những từ đã nằm im (hoàn tất bậc 5 / đã duyệt cho nghỉ, và không còn
  // lượt đầu ngày nào trong cửa sổ). Chỉ có SỐ ĐẾM theo bộ; getSetStats dựng lại
  // đúng từng con số từ chúng, xem chú thích ở đó.
  // ⚠️ Bộ có hạn thì `tuBo` đã nạp ĐỦ từ của nó → bỏ nhóm đếm của bộ ấy, không thì một từ đã nghỉ bị đếm HAI lần
  // và che mất một từ chưa học (D2 A19).
  const coDu = new Set(boHan);
  return { tu: Object.values(theoId), dem, cu: (tt.cu || []).filter(g => !coDu.has(g.set_id)), dayDu: false };
}
// Nội dung đầy đủ của một nhúm từ. Chia lô 100 mã một lần cho khỏi vượt độ dài URL.
// ⚠️ KHÔNG lấy `*`: `created_at` của cả ba bảng và mấy cột không ai đọc cộng lại
// chiếm gần một phần ba dung lượng. Cột nào màn hình thật sự dùng thì kể tên ra —
// xem sensesOf() và chỗ vẽ danh sách ôn tập.
const TU_DAYDU_COT = "id,term,phonetic,set_id,"
  + "word_senses(id,word_id,definition,example_sentence,part_of_speech,sort_order,"
  + "word_synonyms(sense_id,synonym_text,sort_order))";
// ============================================================
// LỌC THEO **MÃ TỪ** — VÀ VÌ SAO LÔ Ở ĐÂY LÀ 150 CHỨ KHÔNG PHẢI 100
// ============================================================
// Đã đi qua hai lối, cả hai đều có lý do bị bỏ:
//   • lọc theo BỘ: 1 lượt, nhưng kéo về nghĩa/ví dụ/đồng nghĩa của CẢ BỘ chỉ vì
//     trong đó có một từ đến hạn — gồm cả từ bị hoãn và từ đã quá cũ.
//   • lọc theo MÃ TỪ với danh sách CHƯA CẮT: một em đến hạn 800 từ là 800 mã
//     UUID → 8 lô → **hàng chục lượt đi mạng**. Đó là lối đã đo và đã bỏ.
// Lối đang chạy là lọc theo mã từ NHƯNG chỉ với danh sách ĐÃ CẮT TRẦN: nhiều
// nhất 3 mục × 50 từ, cộng nhúm từ đã phục vụ trong ngày và nhúm làm nhiễu.
//
// ⚠️ LÔ 150, KHÔNG PHẢI 100 (mặc định của chiaLo). Trần thật của cổng Supabase là
// ĐỘ DÀI URL (~8 KB), không phải số phần tử: 150 mã UUID ≈ 5,5 KB, cộng danh sách
// cột ở trên là ~6 KB — còn dư an toàn. Để 100 thì một buổi đủ ba mục (150 từ)
// bị cắt làm hai lượt, tức là bản sửa này tự làm tăng số lượt tải, đúng thứ PG
// cấm. Đừng nâng lên 200: 200 mã là ~7,8 KB, sát trần, và lỗi 414 chỉ lộ ra ở
// đúng em có nhiều từ nhất.
const LO_MA_TU = 150;
function docNoiDungTheoTu(wordIds, mo) {
  if (!wordIds || !wordIds.length) return Promise.resolve([]);
  return runPooled(chiaLo(wordIds, LO_MA_TU), async lo => {
    // ⚠️ STRICT: thiếu nghĩa là từ dựng không nổi câu nào và em bị báo "thầy/cô
    // chưa soạn nội dung" cho từ vốn có nội dung đầy đủ.
    // ⚠️ KHÔNG truyền khoá lật trang ("id") ở đây — CỐ Ý. Mỗi lô nhiều nhất
    // LO_MA_TU mã nên trả về nhiều nhất chừng ấy dòng, thừa sức gọn trong một
    // trang 1000. Lối lật bằng MỐC phải hỏi thêm MỘT lượt nữa để chắc chắn đã hết
    // (xem fetchAllCo), tức là ĐẮT GẤP ĐÔI ở đúng chỗ không cần tới nó.
    const kq = await fetchAllCo(() => sb.from("vocab_words")
      .select(TU_DAYDU_COT).in("id", lo).order("id"));
    if (!kq.complete) throw new Error((mo || "Không tải được nội dung từ") + ": " + (kq.error || "chưa rõ nguyên nhân"));
    return kq.rows;
  }, 6).then(p => p.flat());
}

// ============================================================
// NẠP NGHĨA / VÍ DỤ / ĐỒNG NGHĨA ĐÚNG LÚC — anh em song sinh của napCauHoiChoTu
// ============================================================
// Gọi với CHÍNH các đối tượng từ đang dùng (không phải mã), và nó gắn nội dung
// thẳng vào chúng. Truyền được nhiều danh sách một lúc: cùng một từ thường tồn
// tại ở hai bản sao — một trong bk.all (nguồn phương án nhiễu) và một trong mục
// ôn — cả hai đều phải có nội dung, và cả hai đi chung MỘT lượt đọc.
//
// ⚠️ CỜ _ndDayDu là thứ giữ cho hàm này KHÔNG tốn lượt nào ở luồng chuẩn: từ đã
// có nội dung rồi thì bỏ qua. Nhờ nó, gọi thêm một lần ở startReviewBucket (để
// cứu những từ em vừa bấm ⚡ Ưu tiên từ trang Tiến độ, vốn chỉ có nghĩa rút gọn)
// KHÔNG làm phát sinh lượt đọc nào cho buổi ôn bình thường.
async function napNoiDungChoTu(...dsNhom) {
  const theoId = {};
  dsNhom.flat().forEach(w => {
    if (w && w.id && !w._ndDayDu) (theoId[w.id] = theoId[w.id] || []).push(w);
  });
  const ids = Object.keys(theoId);
  if (!ids.length) return;
  const nd = await docNoiDungTheoTu(ids, "Không tải được nội dung từ để dựng buổi ôn");
  (nd || []).forEach(row => (theoId[row.id] || []).forEach(w => {
    w.phonetic = row.phonetic ?? w.phonetic ?? null;
    w.word_senses = (row.word_senses || []).slice()
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  }));
  // ⚠️ ĐÁNH DẤU CẢ NHỮNG TỪ KHO KHÔNG TRẢ VỀ DÒNG NÀO. Từ thầy/cô chưa soạn nghĩa
  // là có thật, và nếu không đánh dấu thì mỗi lần đi qua đây lại hỏi kho một lần
  // nữa cho đúng từ ấy. Đọc đã xong (không ném lỗi) nghĩa là đã biết sự thật.
  ids.forEach(id => (theoId[id] || []).forEach(w => { w._ndDayDu = true; }));
}
// ============================================================
// TRẠNG THÁI HỌC CỦA MỘT EM — ĐÚNG MỘT LƯỢT ĐỌC CHO CẢ TRANG
// ============================================================
// ⚠️ Ba màn hình cùng cần bảng này (trang chủ dựng buổi ôn · thẻ bộ từ · Tiến độ)
// và trước đây mỗi màn tự đọc một lần với một danh sách cột hơi khác nhau. Đo được
// 03/09/2026: trang chủ tải srs_states của cùng một em HAI LẦN.
//
// ⚠️ `*` chứ không kể tên cột: bảng này mỗi em chỉ vài trăm dòng, mà kể tên cột là
// đẻ ra đúng cái bẫy "hai nơi hai danh sách cột" vừa phải dọn. cachedFetchAll có
// khai báo bảng nên em trả lời một câu là đệm tự bỏ — không có chuyện số liệu cũ.
function docSrsCuaEm(studentId) {
  return cachedFetchAll("srs:em:" + studentId,
    () => sb.from("srs_states").select("*").eq("student_id", studentId).order("id"),
    QCACHE_TTL, "id");
}

// Dòng srs "máy ép" cho một từ CHƯA HỌC XONG của bộ quá hạn: bậc 1, hẹn hôm nay, cờ nợ.
// MỘT chỗ dựng cho trang em (loadReviewBundle) và bảng Tồn đọng của thầy (tinhTonDong —
// ở đó chỉ để ĐẾM, không ghi kho): em vắng chưa mở web thì kho chưa có dòng, thầy vẫn
// phải thấy đúng con số em sẽ thấy (R1#5).
// ⚠️ Dòng có sẵn thì DÙNG LẠI CHÍNH NÓ, không dựng dòng mới đè lên: dựng mới là xoá mất
// cờ chờ duyệt, xoá mất số ngày đúng, xoá mất số lần sai đã có.
function dongEpNo(cu, studentId, wordId, today) {
  if (!cu)
    return { word_id: wordId, student_id: studentId, stage: 1, correct_days: 0,
             lapses: 0, is_retired: false, self_retired: false,
             next_review_date: today, last_result_date: null,
             auto_qua_han: true, _tam: true };
  return (cu.stage || 0) === 0 ? { ...cu, stage: 1, next_review_date: today, auto_qua_han: true } : cu;
}
async function loadReviewBundle(student) {
  _canhBaoEpLich = null;      // mỗi lần tải lại là một lần đánh giá mới
  const sets = await getVisibleSets(student);
  const setIds = sets.map(s => s.id);
  if (!setIds.length) return { due: [], all: [], correctQDate: {}, soTuDangHoc: 0, daTungTraLoi: false };
  const today = todayStr();
  // TỐC ĐỘ T1 (10/12/2026): dấu thẻ của em chỉ cần mã em → đọc CÙNG ĐỢT với danh mục
  // và srs, không đợi tới cuối hàm. Lỗi được giữ lại và chỉ NÉM khi thật sự cần dấu
  // (có từ đến hạn) — y như trước, em không có gì phải ôn thì lỗi này vô hại.
  const marksP = fetchAllStrict(() => sb.from("flashcard_marks").select("id,word_id")
    .eq("student_id", student.id).order("id"), null, "id").then(r => ({ r }), loi => ({ loi }));
  const [dm, srs] = await Promise.all([
    // ⚠️ CHỈ ĐỌC DANH MỤC GỌN Ở ĐÂY (id + term + set_id). Nội dung đầy đủ —
    // nghĩa, ví dụ, đồng nghĩa — đọc riêng ở dưới và CHỈ cho những từ cần tới.
    // Đây là chỗ đã làm cả web chậm dần suốt một tháng: xem chú thích dài ở
    // docTuGon ngay phía trên hàm này. Đừng gộp hai câu lại "cho tiện".
    //
    // ⚠️ STRICT + CHIA LÔ. Hai truy vấn này quyết định "hôm nay em phải ôn từ nào".
    // Lỗi mạng mà trả rỗng là web báo "không có gì phải ôn", ghi luôn ngày rảnh, và
    // em mất buổi học mà tưởng là mình rảnh thật.
    // ⚠️ Trước đây nhồi CẢ setIds vào một URL. Em được giao vài trăm bộ (lớp học
    // lâu năm, hoặc bộ công khai toàn trường) là URL vượt trần, máy chủ trả 414.
    // docTheoLo chia lô 100, và lật trang bằng MỐC ("id") chứ không bằng .range().
    // ⚠️ VÀ CHỈ NHỮNG TỪ CẦN TỚI. Kho đã chạy V23 thì đây là "từ em đã đụng tới +
    // từ của bài đang có hạn", chứ không phải mọi từ của mọi bộ em nhìn thấy —
    // xem chú thích dài ở docDanhMucTrangChu. Chưa chạy V23 thì y như cũ.
    docDanhMucTrangChu(student, sets),
    // ⚠️ TẢI TOÀN BỘ TRẠNG THÁI CỦA EM, KHÔNG LỌC GÌ DƯỚI SQL.
    //
    // Trước đây truy vấn này có `.gt("stage", 0)` và lọc theo ngày hẹn. Nghe thì
    // hợp lý (chỉ cần từ đến hạn) nhưng nó làm engine MÙ với hai loại dòng:
    //
    //   • Từ PG ĐÃ DUYỆT CHO NGHỈ khi em còn ở bậc 0. Engine không thấy dòng đó
    //     → tưởng em chưa từng đụng tới từ → bộ quá hạn lại kéo từ vào bài ôn.
    //     PG duyệt bao nhiêu lần cũng vô ích, hôm sau từ lại hiện ra.
    //   • Từ đang CHỜ DUYỆT ở bậc 0 — cũng biến mất khỏi mọi phép hỏi trạng thái.
    //
    // Chỉ có MỘT bảng sự thật thì mới không lệch. Việc "từ nào đến hạn" chuyển
    // xuống lọc trong JS ngay dưới đây, đúng y hệt điều kiện SQL cũ.
    // (Số dòng = số từ em đã từng đụng tới, vài trăm — một trang là hết.)
    docSrsCuaEm(student.id)
  ]);
  // srsFull — MỌI dòng, kể cả bậc 0 và đã cho nghỉ. Dùng để HỎI trạng thái.
  const srsFull = {}; (srs || []).forEach(s => srsFull[s.word_id] = s);
  // srsMap — chỉ những từ vào bài ôn hôm nay. Điều kiện đúng như SQL cũ:
  //   bậc > 0  VÀ  (đến hạn hôm nay HOẶC đã có kết quả hôm nay)
  // Vế sau giữ lại từ sai ở lượt 1 (đã bị dời sang mai) để em còn làm lượt 2-3.
  // ⚠️ `null <= today` trong SQL là SAI (không phải true) — phải chặn null y hệt,
  // nếu không từ chưa có ngày hẹn sẽ tự nhảy vào bài ôn.
  const denHanHomNay = s => (s.stage || 0) > 0
    && ((s.next_review_date != null && s.next_review_date <= today) || s.last_result_date === today);
  const srsMap = {};
  // ⚠️ Từ đã VƯỢT QUA kiểm tra cuối của bậc 5 thì KHÔNG vào bài ôn nữa, dù ngày hẹn
  // có tới. Đây là chốt duy nhất giữ lời hứa "không bao giờ tự quay lại".
  (srs || []).forEach(s => {
    if (!laDaRetire(s) && !daHoanTatBac5(s) && denHanHomNay(s)) srsMap[s.word_id] = s;
  });
  // ⚠️ BẢN SAO, không dùng thẳng mảng của bộ đệm: ngay dưới đây web gắn nội dung
  // đầy đủ vào từng đối tượng, mà mảng gốc còn được getSetStats dùng chung.
  // word_senses để rỗng cho tới lúc nạp nội dung (xem khối "NẠP NỘI DUNG" bên dưới).
  // ============================================================
  // BÀI ÔN CHỈ DÙNG TỪ CÒN ĐANG HỌC — THẺ BỘ TỪ MỚI DÙNG ĐỦ CẢ
  // ============================================================
  // ⚠️ HAI MÀN HÌNH, HAI NHU CẦU KHÁC NHAU, ĐỌC CHUNG MỘT LƯỢT (docDanhMucTrangChu).
  // Thẻ bộ từ cần CẢ từ đã thuộc hẳn — không có chúng thì bộ em học xong năm ngoái
  // hiện "0 đã thuộc". Bài ôn thì ngược lại: từ đã qua kiểm tra cuối bậc 5 và từ
  // PG đã duyệt cho nghỉ KHÔNG BAO GIỜ quay lại, nên giữ chúng trong danh sách này
  // chỉ tổ làm mọi vòng lặp dựng bài dài ra.
  // ⚠️ GIỮ từ đang CHỜ DUYỆT (self_retired): em vẫn đang học chúng.
  // ⚠️ GIỮ từ của bộ ĐANG CÓ HẠN dù chưa có dòng srs nào — đó là bài em đang nợ,
  // khối "BỘ ĐƯỢC GIAO ĐÃ QUÁ HẠN" bên dưới phải nhìn thấy chúng.
  //
  // ⚠️ CHỈ LỌC TRÊN ĐƯỜNG V23. Đường lui (dayDu) trả về CẢ danh mục, và những từ
  // "thừa" ấy chính là NGUỒN PHƯƠNG ÁN NHIỄU của mọi câu trắc nghiệm. Lọc luôn ở
  // đó là bóp nguồn nhiễu xuống còn vài từ và bài không dựng nổi câu nào — đã thử
  // và hai phép thử đỏ ngay ("em được giao RẤT NHIỀU bộ", "câu đúng TRƯỚC/SAU mốc").
  // Đường lui phải giữ Y NGUYÊN hành vi cũ, không đổi một ly.
  const boConHan = new Set(sets.filter(s => s._deadline).map(s => s.id));
  const conDungCho = new Set((srs || [])
    .filter(st => !laDaRetire(st) && !daHoanTatBac5(st))
    .map(st => st.word_id));
  const all = (dm.tu || [])
    .filter(w => dm.dayDu || conDungCho.has(w.id) || boConHan.has(w.set_id))
    .map(w => ({ ...w, word_senses: [] }));
  let dueList = all.filter(w => srsMap[w.id]);

  // ---- BỘ ĐƯỢC GIAO ĐÃ QUÁ HẠN ≥ 1 NGÀY ----
  // Từ nào trong bộ đó mà em CHƯA HỌC XONG thì kéo thẳng vào danh sách ôn hôm
  // nay, kể cả từ chưa đụng tới bao giờ (chưa có dòng srs_states). Bộ đã quá
  // hạn nghĩa là lẽ ra phải học xong rồi — không thể để nó nằm im chờ em tự vào.
  // GIỮ NGUYÊN bậc nhớ đã có, chỉ đưa vào danh sách chứ không phạt.
  // Số ngày QUÁ HẠN của từng bộ giao. Dùng cho hai việc: kéo từ chưa học vào bài
  // ôn, và xác định đâu là "bài tuần này" (xem NGAY_UU_TIEN_BO_GIAO).
  const hanBo = {};
  sets.forEach(s => {
    if (!s._deadline) return;
    const d = daysBetweenStr(s._deadline, today);
    if (d >= 1) hanBo[s.id] = d;
  });
  const setQuaHan = new Set(Object.keys(hanBo));
  if (setQuaHan.size) {
    const daCo = new Set(dueList.map(w => w.id));
    const themVao = all.filter(w => {
      if (daCo.has(w.id) || !setQuaHan.has(w.set_id)) return false;
      // ⚠️ HỎI srsFull, KHÔNG hỏi srsMap. srsMap chỉ chứa từ ĐẾN HẠN hôm nay, nên
      // từ PG đã duyệt cho nghỉ (không đến hạn) tra ra `undefined` → laDaRetire()
      // trả false → từ bị kéo lại vào bài ôn dù PG đã đồng ý cho nghỉ.
      const st = srsFull[w.id];
      if (laDaRetire(st)) return false;                  // PG đã duyệt cho nghỉ thì thôi
      return !isWordDoneForDeadline(st);                  // chỉ lấy từ CHƯA học xong
    });
    // Từ chưa từng học thì GHI THẬT một dòng srs_states ở BẬC 1 (PG chốt 08/2026).
    //
    // Vì sao phải ghi xuống CSDL chứ không dựng tạm như trước: dòng tạm chỉ sống
    // trong bộ nhớ và phụ thuộc hoàn toàn vào việc bộ vẫn còn hạn quá. PG bấm
    // "✅ Đã xong — thôi nhắc" ở chuông là deadline_done = true → bộ rời khỏi danh
    // sách quá hạn → MỌI từ chưa học trong đó lặng lẽ biến khỏi bài ôn, không để
    // lại dấu vết nào. Ghi thật thì từ đó nằm trong lịch ôn vĩnh viễn cho tới khi
    // em học hoặc thầy/cô cho nghỉ.
    //
    // Bậc 1 chứ không phải 0 vì bậc 0 nghĩa là "chưa học" và không được tính vào
    // "đang học" — mà mục đích của PG là ép em phải học, dù muộn.
    // HAI loại từ cần ép, ghi bằng HAI lệnh khác nhau:
    //   • chưa có dòng nào  → THÊM dòng mới ở bậc 1
    //   • đã có dòng bậc 0  → SỬA chính dòng đó lên bậc 1
    //
    // ⚠️ Trước đây cả hai đi chung một lệnh upsert có `ignoreDuplicates: true`,
    // nghĩa là "đã có dòng rồi thì thôi, đừng ghi". Từ nào em đã lật flashcard
    // (tạo sẵn dòng bậc 0) thì lệnh đó KHÔNG làm gì cả — màn hình hiện bậc 1 nhờ
    // dòng tạm trong bộ nhớ, nhưng tải lại trang là về bậc 0 như cũ, mãi mãi.
    const canThem = themVao.filter(w => !srsFull[w.id]);
    // Chỉ sửa dòng đang ở BẬC 0. Từ đang chờ duyệt mà đã học tới bậc 3 thì tuyệt
    // đối không được kéo về bậc 1 hay gắn cờ nợ — nó có tiến độ thật rồi.
    const canSua = themVao.filter(w => srsFull[w.id] && (srsFull[w.id].stage || 0) === 0);
    let loiEpLich = null;
    if (canThem.length) {
      const { error } = await sb.from("srs_states").upsert(
        canThem.map(w => ({ student_id: student.id, word_id: w.id, stage: 1,
                           correct_days: 0, lapses: 0, is_retired: false,
                           self_retired: false, next_review_date: today,
                           auto_qua_han: true })),
        // ignoreDuplicates ở ĐÂY là đúng: nghĩa là "thêm nếu chưa có". Tab khác
        // vừa tạo dòng thì để nguyên dòng của nó, đừng đè.
        { onConflict: "student_id,word_id", ignoreDuplicates: true });
      if (error) loiEpLich = error.message;
    }
    if (canSua.length) {
      // ⚠️ Chỉ đụng ĐÚNG BA CỘT. Không đụng is_retired / self_retired (giữ nguyên
      // trạng thái chờ duyệt), không đụng correct_days / lapses / last_result_date
      // (không bịa lịch sử học).
      // `.eq("stage", 0)` là chốt an toàn: em vừa trả lời thật ở tab khác thì bậc
      // đã > 0, lệnh này không đụng tới nữa. Chạy lại nhiều lần cũng vô hại.
      for (const lo of chiaLo(canSua.map(w => w.id))) {
        const { error } = await sb.from("srs_states")
          .update({ stage: 1, next_review_date: today, auto_qua_han: true })
          .eq("student_id", student.id).in("word_id", lo).eq("stage", 0);
        if (error) { loiEpLich = error.message; break; }
      }
    }
    // Ghi hụt thì VẪN chạy tiếp bằng dòng tạm — em không bị mất buổi học chỉ vì
    // một lượt ghi hỏng. Nhưng phải NÓI RA, không được im lặng: nếu không, em học
    // xong, tải lại trang và thấy mọi thứ quay về như cũ mà không hiểu vì sao.
    if (loiEpLich) {
      console.warn("ép bậc 1:", loiEpLich);
      _canhBaoEpLich = "Chưa lưu được danh sách từ cần học bù — em vẫn học bình thường, "
        + "nhưng nếu tải lại trang thì danh sách có thể đổi. Thử lại khi mạng ổn hơn nhé.";
    }
    themVao.forEach(w => {
      srsMap[w.id] = dongEpNo(srsFull[w.id], student.id, w.id, today);
      srsMap[w.id]._quaHanBoGiao = true;
      srsMap[w.id]._ngayQuaHanBo = hanBo[w.set_id];
    });
    dueList = dueList.concat(themVao);
  }
  // Đánh dấu MỌI từ chưa học xong thuộc bộ quá hạn — kể cả từ đã có dòng srs từ
  // trước (từ bị ép bậc 1 hôm qua giờ đã nằm sẵn trong dueList, không đi qua nhánh
  // themVao nữa nên phải gắn cờ ở đây, nếu không nó mất suất ưu tiên sau đúng một ngày).
  dueList.forEach(w => {
    const d = hanBo[w.set_id];
    if (d == null) return;
    const st = srsMap[w.id];
    if (!st || laDaRetire(st) || isWordDoneForDeadline(st)) return;
    st._quaHanBoGiao = true;
    st._ngayQuaHanBo = d;
  });
  // ============================================================
  // NỘI DUNG ĐẦY ĐỦ KHÔNG NẠP Ở ĐÂY NỮA (PG chốt 03/09/2026)
  // ============================================================
  // ⚠️ ĐỪNG NẠP LẠI NGHĨA/VÍ DỤ/ĐỒNG NGHĨA TRONG HÀM NÀY. Tới chỗ này web mới chỉ
  // biết "những từ nào ĐẾN HẠN" — có thể vài trăm, thậm chí gần nghìn với một em
  // bỏ bê lâu ngày. Nhưng mỗi ngày em chỉ làm được nhiều nhất 3 mục × 50 từ
  // (CAP_ON_TAP), phần còn lại bị HOÃN sang hôm sau hoặc đã QUÁ CŨ và rút hẳn ra.
  // Nạp nội dung ở đây là tải về đủ thứ cho những từ hôm nay chắc chắn không đụng tới.
  //
  // Việc nạp chuyển xuống loadDueBuckets, NGAY SAU khi đã chia OD2/OD1/Hôm nay và
  // cắt trần 50 từ mỗi mục — đúng chỗ đã biết danh sách thật của buổi hôm nay,
  // và đi chung một nhịp với lượt đọc lịch sử trả lời (napLichSuChoTuOn) vốn cũng
  // đã dời xuống đó vì đúng lý do này. Xem napNoiDungChoTu.
  //
  // Lịch sử của cùng một chỗ này, đừng nới lại lần nào nữa:
  //   bản 1  mọi bộ em NHÌN THẤY (gồm cả kho công khai của trường) → PG soạn thêm
  //          một bộ là trang của mọi em chậm đi.
  //   bản 2  bộ có từ đến hạn CỘNG mọi bộ TỪNG ĐƯỢC GIAO → lớp học lâu năm có hàng
  //          trăm bộ đã xong từ mấy tháng trước, vẫn kéo về đủ cả.
  //   bản 3  CHỈ bộ có từ đến hạn — vẫn thừa: kéo cả bộ về vì trong đó có 1 từ,
  //          và kéo cả những từ bị hoãn/quá cũ.
  //   bản 4  (đang chạy) đúng những TỪ vào buổi hôm nay, nạp sau khi cắt trần.

  // ============================================================
  // LƯỚI AN TOÀN: PHẢI CÒN ĐỦ TỪ ĐỂ LÀM PHƯƠNG ÁN NHIỄU
  // ============================================================
  // ⚠️ Câu trắc nghiệm cần ĐÚNG 4 phương án, ba phương án sai lấy từ các TỪ KHÁC
  // (nhieuCungDang · allSensesOf). Danh mục hẹp có thể mỏng tới mức không dựng nổi
  // câu nào: em mới học, chỉ mới đụng 3 từ, và cả ba đều đến hạn hôm nay.
  // Lúc ấy đọc thêm ĐÚNG những bộ đang có bài — vài chục từ, một lượt, và chỉ
  // trong đúng cảnh hiếm ấy. Không bao giờ chạy ở đường lui (dayDu = cả danh mục).
  if (!dm.dayDu && dueList.length && all.length < TOI_THIEU_NHIEU) {
    const boThieu = [...new Set(dueList.map(w => w.set_id).filter(Boolean))];
    const daCoId = new Set(all.map(w => w.id));
    (await docTuGonTheoBo(boThieu)).forEach(w => {
      if (daCoId.has(w.id)) return;
      daCoId.add(w.id);
      all.push({ ...w, word_senses: [] });
    });
  }

  let markSet = new Set();
  if (dueList.length) {
    const daDoc = await marksP;
    if (daDoc.loi) throw daDoc.loi;
    const marks = daDoc.r;
    // ⚠️ KHÔNG chia lô theo word_id ở đây — CỐ Ý, và đây là chỗ đắt thật.
    //
    // ĐO ĐƯỢC 31/08/2026 trên đúng cỡ dữ liệu của PG: `ids` là mọi từ đến hạn
    // của em, khoảng 800 mã → chiaLo cắt thành **8 lượt đi mạng** chỉ để lấy về
    // một danh sách `word_id`. Mà `.eq("student_id", …)` đã hẹp sẵn: mỗi em mỗi
    // từ đúng MỘT dòng, và mỗi dòng chỉ có một cột.
    //
    // Đọc thẳng cả bảng dấu của em rồi lọc bằng JS: **1 lượt thay cho 8**, dữ
    // liệu về nhiều hơn vài chục ki-lô-bai nhưng bớt bảy vòng đi-về (mỗi vòng
    // còn kéo theo một lượt xin phép CORS nữa).
    //
    // ⚠️ Cùng lối nghĩ với chú thích "TUYỆT ĐỐI KHÔNG lọc thêm .in(word_id)" ở
    // getSetStats. Lọc hẹp là tốt khi nó cắt được nhiều dòng; ở đây nó không cắt
    // được gì mà chỉ băm một lượt đọc thành tám.
    // `id` phải nằm trong select: lối lật trang bằng MỐC dùng chính cột ấy làm mốc.
    // (lượt đọc nay khởi động ở đầu hàm — xem marksP)
    markSet = new Set((marks || []).map(m => m.word_id));
  }
  // ⚠️ KHÔNG có _todayAttempts / _fodResults / _senseSeen ở đây nữa — xem
  // napLichSuChoTuOn ngay dưới. Chúng được gắn SAU khi đã cắt theo trần 50 từ.
  const due = dueList.map(w => ({ ...w, _srs: srsMap[w.id], _mark: markSet.has(w.id) || null }));
  // ============================================================
  // SỐ TỪ ĐANG HỌC — TÍNH Ở ĐÂY, KHÔNG ĐỂ CHỖ KHÁC TỰ ĐẾM
  // ============================================================
  // ⚠️ KHÔNG TỐN THÊM LƯỢT MẠNG NÀO: `srs` là toàn bộ dòng srs_states của em, vừa
  // đọc xong ở ngay trên. Trước đây trang học sinh tự đếm bằng demTuDangHoc(bk.all)
  // — mà `all` là danh sách TỪ, không mang _srs — nên luôn ra 0 và không em nào
  // nhận được chuỗi. Tính một lần ở đúng chỗ có dữ liệu thật thì hết đường sai.
  //
  // daTungTraLoi — em đã từng trả lời câu nào chưa. Cũng đọc ra từ đúng mảng ấy:
  // last_result_date chỉ được ghi khi em trả lời. Dùng để chặn "ngày rảnh mở chuỗi
  // cho em chưa học bao giờ" (PG chốt 02/09/2026).
  return { due, all,
           soTuDangHoc: demTuDangHoc(srs || []),
           daTungTraLoi: (srs || []).some(x => !!x.last_result_date) };
}

// ============================================================
// LỊCH SỬ TRẢ LỜI — CHỈ ĐỌC CHO NHỮNG TỪ THẬT SỰ VÀO BUỔI HÔM NAY
// ============================================================
// ⚠️ ĐO ĐƯỢC 31/08/2026 trên đúng cỡ dữ liệu của PG: bản cũ đọc lịch sử cho MỌI
// từ đến hạn — em nặng nhất là ~390 từ, cộng từ của các bộ giao quá hạn thành gần
// 800 mã → chiaLo cắt thành **8 lượt đi mạng**. Mà mỗi ngày em chỉ làm tối đa
// 3 mục × 50 từ (CAP_ON_TAP). Bảy phần tám lượng dữ liệu ấy tải về rồi bỏ đi.
//
// Nay đọc SAU khi đã cắt, cho đúng những từ dùng tới: **2 lượt thay cho 8**.
//
// ⚠️ ĐỌC KỸ DANH SÁCH `dsTu` GỒM NHỮNG GÌ — đây là chỗ dễ làm hỏng nhất.
// Không chỉ là ba mục đã cắt. Phải CỘNG THÊM những từ đã được phục vụ trong các
// buổi ôn HÔM NAY (`fixed`), vì lượt làm lại (vòng 2-3) lấy từ `buckets.allDue`
// chứ không lấy từ mục đã cắt — một từ đã trả lời sai ở vòng 1 rồi rời khỏi mục
// vẫn phải quay lại ở vòng 2, và nó cần đủ lịch sử.
//
// Thiếu một từ trong danh sách này thì hậu quả là gì:
//   • correctQDate thiếu câu của nó  → em bị hỏi lại đúng câu vừa trả lời đúng;
//   • _senseSeen rỗng                → xoay vòng nghĩa mất trí nhớ, hỏi lại một nghĩa;
//   • _fodResults rỗng               → mức nhớ hiện thấp hơn sự thật.
// Cả ba đều KHÔNG nổ lỗi, chỉ âm thầm sai. Vì thế có phép thử riêng canh đúng
// chuyện "đọc ít đi mà không mất mục nào" (tìm "đọc lịch sử SAU khi cắt" trong
// kiem-thu.js), và nó so từng khoá với bản đọc đầy đủ.
//
// GẮN THẲNG vào chính các đối tượng từ (không dựng bản sao): c2.vao / c1.vao /
// c0.vao / allDue đều trỏ về cùng những đối tượng ấy, nên gắn một lần là mọi nơi
// cùng thấy. Dựng bản sao ở đây là allDue giữ bản cũ, thiếu trường, và lỗi chỉ lộ
// ra ở vòng làm lại.
async function napLichSuChoTuOn(student, dsTu) {
  const ra = { correctQDate: {}, giayMoiCau: null };
  const ids = [...new Set((dsTu || []).map(w => w && w.id).filter(Boolean))];
  if (!ids.length) return ra;
  const t0 = dauNgayVN(todayStr());
  const atts = await docLichSuOn(student.id, ids);
  const todayByWord = {}, fodByWord = {}, senseSeenByWord = {};
  // atts đã sắp answered_at GIẢM DẦN, nên dòng đầu tiên gặp của mỗi nghĩa là
  // mốc MỚI NHẤT — dùng cho xoay vòng nghĩa (chonNghiaXoayVong).
  (atts || []).forEach(a => {
    // Lượt chơi game không được tính là "đã làm câu này rồi" (cùng lý do đã ghi
    // ở loadSetBundle). Lọc trong JS chứ không dùng .neq() dưới SQL: dòng cũ có
    // exercise_kind = NULL sẽ bị điều kiện NULL <> 'game' loại mất oan.
    if (a.exercise_kind === "game") return;
    if (a.result === "correct" && a.question_id) {
      const k = normAttemptKind(a.exercise_kind);
      const m = ra.correctQDate[k] = ra.correctQDate[k] || {};
      if (!m[a.question_id]) m[a.question_id] = a.answered_at;
    }
    if (a.sense_id) {
      const m = senseSeenByWord[a.word_id] = senseSeenByWord[a.word_id] || {};
      if (!m[a.sense_id]) m[a.sense_id] = a.answered_at;
    }
    if (a.answered_at >= t0) (todayByWord[a.word_id] = todayByWord[a.word_id] || []).push(a);
    if (a.is_first_of_day) (fodByWord[a.word_id] = fodByWord[a.word_id] || []).push(a.result === "correct");
  });
  (dsTu || []).forEach(w => {
    if (!w) return;
    w._todayAttempts = todayByWord[w.id] || [];
    w._fodResults = fodByWord[w.id] || [];
    w._senseSeen = senseSeenByWord[w.id] || {};
  });
  ra.giayMoiCau = uocLuongGiayMoiCau(atts);
  return ra;
}

// ============================================================
// EM NÀY THƯỜNG MẤT BAO NHIÊU GIÂY CHO MỘT CÂU
// ============================================================
// Dùng để nói trước với em "bài hôm nay ≈ 6 phút". Nhìn thấy "18 từ" không trả
// lời được câu em thực sự thắc mắc là "làm bây giờ có kịp không", nên dễ để đó.
//
// Tính từ chính mảng question_attempts đã tải sẵn ở trên → KHÔNG tốn thêm vòng
// mạng nào. Lấy TRUNG VỊ chứ không phải trung bình: chỉ cần một lần em mở bài
// rồi đi ăn cơm là trung bình bị kéo lệch hàng chục phút.
function uocLuongGiayMoiCau(atts) {
  const moc = (atts || []).map(a => Date.parse(a.answered_at))
    .filter(Number.isFinite).sort((a, z) => z - a);      // mới nhất trước
  const khoang = [];
  for (let i = 1; i < moc.length; i++) {
    const giay = (moc[i - 1] - moc[i]) / 1000;
    // Dưới 2s là bấm liên tiếp/bỏ qua, trên 180s là em đã rời đi rồi quay lại —
    // cả hai đều không phản ánh tốc độ làm bài thật.
    if (giay >= 2 && giay <= 180) khoang.push(giay);
  }
  if (khoang.length < 8) return null;    // quá ít dữ liệu thì thà đừng đoán
  khoang.sort((a, z) => a - z);
  return khoang[Math.floor(khoang.length / 2)];
}

// Trung bình mỗi TỪ sinh ra hơn 1 câu một chút: từ cần luyện kỹ được 2 câu
// (xem needsExtraDrill), số còn lại 1 câu.
const CAU_MOI_TU = 1.2;

// Trả về "" khi chưa đủ dữ liệu — thà không nói gì còn hơn nói một con số sai.
function uocLuongPhut(soCau, giayMoiCau) {
  if (!soCau || !giayMoiCau) return "";
  const phut = Math.round(soCau * giayMoiCau / 60);
  return phut < 1 ? "≈ dưới 1 phút" : `≈ ${phut} phút`;
}

// ============================================================
// NẠP KHO CÂU HỎI ĐÚNG LÚC — chỉ cho những từ sắp đưa vào bài
// ============================================================
// loadReviewBundle cố tình KHÔNG kéo questions(*) để trang chủ nhẹ. Đổi lại,
// ngay trước khi tạo một lượt làm bài phải gọi hàm này, nếu không buildReviewItems
// nhìn vào w.questions rỗng và mọi câu trong kho đều bị bỏ qua (bài vẫn chạy nhưng
// chỉ còn câu tự sinh — sai hẳn ý đồ "ưu tiên câu thầy/cô soạn").
//
// GHI ĐÈ THẲNG vào object từ (không tạo bản sao) để mọi nơi đang giữ tham chiếu
// tới từ đó — buckets.today, buckets.all... — đều thấy kho câu ngay.
async function napCauHoiChoTu(words) {
  const ids = [...new Set((words || []).map(w => w.id))];
  if (!ids.length) return words;
  // ⚠️ PHÂN BIỆT "KHO KHÔNG CÓ CÂU NÀO" VỚI "ĐỌC HỎNG".
  //
  // Hai chuyện này trước đây ra cùng một kết quả: mảng rỗng. Hậu quả: mạng chập
  // chờn một nhịp là CẢ BUỔI ÔN lặng lẽ chuyển sang câu tự sinh, dù PG đã soạn
  // sẵn hàng trăm câu. Em học một buổi khác hẳn ý PG mà không ai biết.
  // Các lô chạy SONG SONG — xem chú thích dài ở docTheoLo. Nối đuôi nhau ở đây là
  // em ngồi chờ đúng lúc bấm "Làm bài", tức là chỗ khó chịu nhất.
  const qs = (await runPooled(chiaLo(ids), async lo => {
    const kq = await fetchAllCo(() => sb.from("questions")
      .select("*").in("word_id", lo).eq("is_active", true).order("id"));
    if (!kq.complete) throw new Error("Không tải được kho câu hỏi: " + (kq.error || "chưa rõ"));
    return kq.rows;
  }, 6)).flat();
  const theoTu = {};
  (qs || []).forEach(q => (theoTu[q.word_id] = theoTu[q.word_id] || []).push(q));
  words.forEach(w => { w.questions = theoTu[w.id] || []; });
  return words;
}

// ============================================================
// MỘT MỐC DUY NHẤT CHO "CÂU NÀY CÒN DÙNG ĐƯỢC KHÔNG"  (PG chốt 03/09/2026)
// ============================================================
// Luật của web: một câu em vừa trả lời ĐÚNG thì tạm thời không hỏi lại; quá
// reuse_correct_after_days ngày (mặc định 7) là được dùng lại. Nói cách khác:
//
//     câu KHÔNG dùng được  ⇔  có lượt đúng SAU mốc này
//
// ⚠️ VÌ SAO PHẢI LÀ MỘT HÀM CHUNG. Chuông thầy/cô ("em hết câu mới cho N từ")
// và bài tập của học sinh trả lời CÙNG một câu hỏi, nhưng trước đây mỗi bên tự
// tính một kiểu: bài tập theo đúng mốc này, còn chuông thì coi MỌI lượt đúng từ
// trước tới nay là "đã dùng". Nên chuông báo em hết câu trong khi em mở bài ra
// vẫn có câu để làm — hai màn hình nói hai điều về cùng một từ.
// (Bản 03/09/2026 tôi từng cắt chuông theo 150 ngày cho nhẹ; con số ấy không
//  dựa trên luật nào cả. Mốc đúng là mốc này, và nó còn hẹp hơn nhiều.)
function mocTaiDungCau(cfg) {
  const ngay = Number(cfg && cfg.reuse_correct_after_days);
  return new Date(Date.now() - (Number.isFinite(ngay) ? ngay : 7) * 864e5).toISOString();
}

// Mặc định MỖI TỪ 1 CÂU (từ cần luyện kỹ thì 2), dạng đa dạng, KHÔNG dùng nối từ.
// Nguồn câu: kho chưa-đúng → tự sinh → tái dùng câu đúng cũ (>= reuse_correct_after_days).
// Từ này có cần LUYỆN KỸ hơn không?
//  - tỷ lệ đúng ở các lượt đầu ngày gần đây kém (< 60%), HOẶC
//  - đang bị xếp là "hay quên" (số lần quên đạt ngưỡng)
// Chỉ những từ này mới được 2 câu; còn lại mỗi từ đúng 1 câu cho nhẹ.
//
// Nút ⭐ đã bỏ hẳn (PG chốt 08/2026): số câu giờ chỉ do KẾT QUẢ LÀM BÀI quyết định,
// không do em tự chọn nữa. Em bấm sao vào 30 từ là mỗi buổi phình lên gấp đôi.
function needsExtraDrill(w, cfg) {
  if (soLanQuen(w._srs, cfg) >= (cfg.lapse_threshold ?? 2)) return true;
  const fod = w._fodResults || [];
  if (fod.length >= 3) {
    const recent = fod.slice(0, 6);
    return recent.filter(Boolean).length / recent.length < 0.6;
  }
  return false;
}

// ============================================================
// NGƯỠNG MỞ DẠNG BÀI — KHAI BÁO MỘT CHỖ, HAI TRANG CÙNG HỎI
// ============================================================
// ⚠️ ĐỪNG CHÉP CON SỐ 75 SANG NƠI KHÁC. Trang thầy/cô cũng phải biết em đã được
// mở dạng "điền từ tự gõ" cho một từ hay chưa — nếu không, chuông đếm cả những
// câu em CHƯA ĐƯỢC PHÉP làm và im lặng đúng lúc phải lên tiếng (PG hỏi 03/09/2026).
// Hai nơi tự tính hai kiểu là đúng loại lệch vừa mất cả buổi để sửa ở việc 1.
const NGUONG_DONG_NGHIA = 60, NGUONG_TU_GO = 75;
const BAC_GO_NGHIA = 2, BAC_DONG_NGHIA = 3;

// "Từ này em đã được mở dạng ĐIỀN TỪ TỰ GÕ chưa?"
// MỘT hàm cho cả ba màn hình: bài tập của em, chuông thầy/cô, bảng từ từng em.
function moDangTuGo(cfg, srsRow, fodResults, hasFcMark) {
  return memoryPercentV3(cfg, srsRow, fodResults || [], !!hasFcMark) >= NGUONG_TU_GO;
}

// ============================================================
// DẤU THẺ GHI NHỚ CÓ ĐỔI ĐƯỢC CÂU TRẢ LỜI KHÔNG?
// ============================================================
// ⚠️ ĐỌC TRƯỚC KHI ĐỊNH "CHO NHANH" BẰNG CÁCH TRUYỀN THẲNG true/false.
//
// Dấu thẻ ghi nhớ cộng đúng flashcard_first_bonus (mặc định 5%) vào mức nhớ. Nó
// chỉ ĐỔI ĐƯỢC kết quả của moDangTuGo trong một dải rất hẹp — ngay dưới ngưỡng
// 75%, đủ gần để 5% ấy đẩy qua. Ngoài dải đó, có dấu hay không cũng ra một đáp án.
//
// Nhờ vậy trang thầy/cô KHÔNG phải đọc bảng dấu của cả trường: chỉ cần đọc dấu
// cho đúng những (em, từ) rơi vào dải này — thường là không có cái nào.
//
// ⚠️ TÍNH BẰNG CHÍNH memoryPercentV3, KHÔNG tự cộng trừ 5. Công thức có cắt trần
// 100 và có luật "chưa thuộc thì tối đa 99"; viết tay lại là hai bản lệch nhau.
// Bản trước tôi đoán bừa hasFcMark = true cho mọi em — PG bắt đúng chỗ đó.
function dauTheCoTheDoiY(cfg, srsRow, fodResults) {
  const fod = fodResults || [];
  return !moDangTuGo(cfg, srsRow, fod, false) && moDangTuGo(cfg, srsRow, fod, true);
}

// Dấu thẻ ghi nhớ của MỘT NHÚM TỪ, cho MỌI em — trả về Set("em|từ").
// ⚠️ Lọc theo TỪ chứ không theo từng em: một truy vấn chia lô cho cả nhúm, không
// phải mỗi em một lượt. Nhúm này do dauTheCoTheDoiY lọc ra nên rất nhỏ.
async function docDauTheTheoTu(wordIds) {
  const ids = [...new Set((wordIds || []).filter(Boolean))];
  if (!ids.length) return new Set();
  const rows = await docTheoLo(ids, lo => sb.from("flashcard_marks")
    .select("id,student_id,word_id").in("word_id", lo).order("id"),
    "Không tải được dấu thẻ ghi nhớ", "id");
  return new Set((rows || []).map(m => m.student_id + "|" + m.word_id));
}

// Sinh câu ôn cho 1 từ. Mặc định 1 câu/từ; từ cần luyện kỹ thì 2 câu.
function buildReviewItems(w, all, correctQDate, cfg, maxItems) {
  const cap = maxItems ?? (needsExtraDrill(w, cfg) ? 2 : 1);
  const usedQ = new Set(), items = [];
  const cutoff = mocTaiDungCau(cfg);
  const bankGen = (k, reuse) => () => {
    const done = (correctQDate && correctQDate[k]) || {};
    let qs = (w.questions || []).filter(q => q.is_active && qKind(q) === bankKindFor(k) && !usedQ.has(q.id) &&
      (reuse ? (done[q.id] && done[q.id] <= cutoff) : !done[q.id]));
    if (!qs.length) return null;
    if (reuse) qs = [qs.sort((a, b) => done[a.id].localeCompare(done[b.id]))[0]];
    const it = buildChoiceItem({ ...w, _availQ: kk => kk === k ? qs : [] }, k, all);
    if (it) usedQ.add(it.question_id);
    return it;
  };
  // Ôn tập chỉ 1-2 câu/từ nên không bung hết mọi nghĩa như lúc học bộ; thay vào đó
  // XOAY VÒNG 1 nghĩa mỗi lần (kèm loại từ) để lâu dài em gặp đủ các nghĩa.
  // ⚠️ XÁC ĐỊNH, không bốc ngẫu nhiên: chonNghiaXoayVong đọc lịch sử trong
  // w._senseSeen và ưu tiên nghĩa lâu chưa hỏi nhất, nên không bỏ quên nghĩa nào
  // (xem §4.5c và chú thích ở hàm đó). Trước đây Math.random có thể trúng đi trúng
  // lại một nghĩa.
  const autoGen = k => () => {
    const need = /synonym/.test(k) ? "syn" : "def";
    const se = chonNghiaXoayVong(w, need);
    if (!se) return null;
    return buildChoiceItem({ ...w, _sense: se }, k, all);
  };
  // ============================================================
  // DẠNG BÀI MỞ DẦN THEO MỨC THUỘC (PG chốt 08/2026)
  // ============================================================
  // Trước đây mọi từ đều có thể ra mọi dạng, kể cả từ em vừa gặp lần đầu — em
  // gặp ngay "tự gõ" khi còn chưa nhớ mặt chữ thì chỉ thấy nản chứ không học được.
  // Nay mở dần:
  //   • Mới học           → chỉ TRẮC NGHIỆM (điền từ vào câu · chọn nghĩa)
  //   • Bậc 2+            → thêm "gõ từ theo nghĩa" (có nghĩa tiếng Việt dẫn
  //                          đường nên dễ hơn hẳn hai dạng gõ còn lại)
  //   • Bậc 3+ hoặc >=60% → thêm dạng ĐỒNG NGHĨA
  //   • >=75%             → mới thêm "điền từ tự gõ" và "đồng nghĩa tự gõ"
  //                          (khó nhất: không có gợi ý nào dẫn đường)
  // Riêng "Nghe rồi viết" KHÔNG bao giờ vào bài ôn: nó cần tai nghe và chỗ yên
  // tĩnh, mà bài ôn hằng ngày em hay làm tranh thủ. Muốn luyện nghe thì vào bộ
  // từ chọn riêng dạng đó.
  //
  // ⚠️ Luật này CHỈ áp cho bài ÔN TẬP / QUÁ HẠN. Bài tập em tự chọn trong một bộ
  // đi đường khác (loadSetBundle) và vẫn cho làm mọi dạng — em muốn luyện dạng
  // nào thì cứ luyện. Hàm này chỉ được gọi từ startReviewBucket;
  // đừng dùng nó cho luồng bài tập tự chọn.
  const mucThuoc = memoryPercentV3(cfg, w._srs, w._fodResults || [], !!w._mark);
  const bac = (w._srs && w._srs.stage) || 0;
  const choGoNghia   = bac >= BAC_GO_NGHIA;
  const choDongNghia = bac >= BAC_DONG_NGHIA || mucThuoc >= NGUONG_DONG_NGHIA;
  const choTuGo      = moDangTuGo(cfg, w._srs, w._fodResults, w._mark);

  const tracNghiem = [
    bankGen("cloze_mc", false),
    autoGen("meaning_mc"),
    ...(choDongNghia ? [autoGen("synonym_pick_mc")] : [])
  ];
  const tuGo = [
    ...(choGoNghia ? [autoGen("meaning_type")] : []),
    ...(choTuGo ? [bankGen("cloze_type", false)] : []),
    ...(choTuGo && choDongNghia ? [autoGen("synonym_type")] : [])
  ];
  // ⚠️ LẦN KIỂM TRA CUỐI BẬC 5 ƯU TIÊN DẠNG TỰ GÕ (rà soát 25/11, L5). Qua lần này là
  // từ nghỉ vĩnh viễn, nên đừng để nó là câu 4 lựa chọn (đoán trúng 25%). Không dựng
  // nổi câu gõ nào thì mới rơi xuống trắc nghiệm.
  const kiemTraCuoi = bac === 5 && !daHoanTatBac5(w._srs) && denHanRoi(w._srs);
  const gens = [
    ...(kiemTraCuoi ? [...shuffle(tuGo), ...shuffle(tracNghiem)] : shuffle([...tracNghiem, ...tuGo])),
    // ============================================================
    // TÁI DÙNG CÂU CŨ — PHẢI ĐỦ CẢ HAI DẠNG DÙNG KHO (PG chốt 03/09/2026)
    // ============================================================
    // Luật "câu đúng quá reuse_correct_after_days ngày là dùng lại được" áp cho
    // CÂU, không phải cho riêng một dạng bài. Trước đây chỉ có nhánh dùng lại cho
    // "cloze_mc"; "cloze_type" chỉ có nhánh câu-chưa-đúng-bao-giờ. Hậu quả đúng
    // cảnh PG mô tả:
    //
    //   em làm đúng câu q ở dạng TRẮC NGHIỆM hôm qua  → nhánh mới của cloze_mc bị chặn
    //                                                  → nhánh dùng lại cũng bị chặn (chưa qua mốc)
    //   em làm đúng chính câu q ở dạng TỰ GÕ 10 ngày trước → nhánh mới của cloze_type bị chặn
    //                                                  → mà KHÔNG có nhánh dùng lại để cứu
    //   ⇒ em không còn câu kho nào, trong khi CHUÔNG thầy/cô (Math.max hai dạng,
    //     cùng mốc mocTaiDungCau) vẫn đếm là "còn câu". Hai màn hình lệch nhau.
    //
    // ⚠️ Hai dạng vẫn giữ LỊCH SỬ RIÊNG: done tra theo correctQDate[k], nên đúng ở
    // trắc nghiệm không xoá suất của dạng tự gõ và ngược lại. Chỉ có MỐC là chung.
    // ⚠️ Và vẫn giữ nguyên ĐIỀU KIỆN MỞ dạng tự gõ (choTuGo — mức nhớ >= 75%):
    // dùng lại câu cũ không phải là lý do để mở sớm một dạng khó cho em chưa sẵn sàng.
    bankGen("cloze_mc", true),
    ...(choTuGo ? [bankGen("cloze_type", true)] : [])
  ];
  for (const distinct of [true, false]) {
    for (const g of gens) {
      if (items.length >= cap) return items;
      const it = g();
      if (!it) continue;
      if (items.some(x => x.kind === it.kind && (distinct || !it.question_id))) continue;
      items.push(it);
    }
    if (items.length >= cap) break;
  }
  return items;
}

// Các từ trong mục này mà học sinh trả lời SAI / BỎ QUA ở các lượt hôm nay.
// Dùng để lượt 2-3 chỉ làm lại đúng những từ đó.

// ============================================================
// ÔN TẬP THEO MỤC (buckets) — hôm nay / quá hạn 1 ngày / quá hạn 2 ngày
//  - >=3 ngày quá hạn: gộp vào "Hôm nay". Trần 50 từ MỖI mục (CAP_ON_TAP).
//  - Xếp yếu nhất trước, có tính tuổi chờ (xepHangOnTap).
// ============================================================
// ============================================================
// PHIÊN ÔN DỞ CỦA NGÀY CŨ — ĐÓNG LẠI, ĐỪNG ĐỂ THÀNH PHIÊN MA
// ============================================================
// Danh sách ôn đổi MỖI NGÀY, nên một phiên ôn dở của hôm qua không còn dùng được:
// làm tiếp nó là ôn đúng danh sách của hôm qua. Nhưng bỏ mặc thì nó nằm lại mãi ở
// trạng thái "đang làm dở" — không bao giờ được tính là xong, không bao giờ biến
// mất, và mỗi lần ai đó đếm phiên là nó lại hiện ra.
//
// ⚠️ KHÔNG mất bài: mọi câu em đã trả lời đã nằm trong question_attempts từ lúc
// bấm; đóng phiên chỉ là ghi lại đúng sự thật "lượt này không làm nốt".
// ⚠️ Chỉ đụng phiên ÔN của NGÀY TRƯỚC. Phiên bài tập trong bộ thì KHÔNG — lượt
// bài tập dở được phép làm tiếp sang hôm sau (xem getModeStatuses).
//
// ⚠️ NGOẠI LỆ QUA ĐÊM (đề xuất 14, PG duyệt 10/12/2026): trước GIO_CHO_LAM_TIEP giờ sáng
// thì CHỪA buổi ôn của HÔM QUA — em học 23:50, điện thoại tự tải lại trang lúc 00:05
// vẫn làm tiếp được đúng buổi đó (phienOnDoHomQua). Từ 3 giờ trở đi: luật cũ.
async function dongPhienOnCu(studentId, today) {
  const { error } = await sb.from("study_sessions")
    .update({ status: "abandoned", updated_at: new Date().toISOString() })
    .eq("student_id", studentId).eq("kind", "daily_review")
    .eq("status", "in_progress").lt("session_date", choLamTiepHomQua() ? addDaysStr(-1) : today);
  if (error) console.warn("đóng phiên ôn cũ:", error.message);
}
const GIO_CHO_LAM_TIEP = 3;
function choLamTiepHomQua() { return gioVN() < GIO_CHO_LAM_TIEP; }
// Buổi ôn HÔM QUA còn dở, khi giờ < GIO_CHO_LAM_TIEP. Ngoài giờ đó: [] và KHÔNG tốn lượt mạng.
// Dấu chuỗi khi làm xong đi theo luật V8 sẵn có (renderReviewDone ghi cho ngày của buổi).
async function phienOnDoHomQua(studentId) {
  if (!choLamTiepHomQua()) return [];
  return (await fetchAllStrict(() => sb.from("study_sessions").select("*")
    .eq("student_id", studentId).eq("kind", "daily_review").eq("status", "in_progress")
    .eq("session_date", addDaysStr(-1)).order("created_at").order("id"))) || [];
}

async function loadDueBuckets(student) {
  const today = todayStr();          // tính tại máy, không cần mạng

  // Ba việc dưới đây KHÔNG phụ thuộc kết quả của nhau, nên chạy song song.
  // Trước đây chờ nối đuôi từng cái một, khiến màn hình đầu tiên của học sinh
  // phải đợi ba vòng mạng cộng dồn; giờ chỉ còn đợi đúng vòng chậm nhất.
  //
  // sessions — từ nào ĐÃ được xếp vào một mục trong các lượt HÔM NAY thì GIỮ NGUYÊN
  // mục đó. Nếu không, một từ ở "Quá hạn 1 ngày" vừa trả lời xong sẽ được dời lịch
  // sang mai rồi lập tức rơi vào mục "Ôn tập hôm nay" — bắt em làm lại ngay trong
  // cùng buổi. Giữ cố định cũng để các lượt làm lại (2-3) vẫn tìm thấy từ đúng mục.
  //
  // ⚠️ TỐC ĐỘ T1 (10/12/2026): dongPhienOnCu từng chạy TRƯỚC, riêng một vòng mạng.
  // Nó chỉ sửa phiên ôn của NGÀY TRƯỚC, còn mọi lượt đọc dưới đây chỉ đọc phiên
  // HÔM NAY — không dính nhau, nên chờ chung. Vẫn phải đứng ĐẦU mảng: lệnh .update()
  // của nó xoá đệm study_sessions ngay lúc gọi, trước khi các lượt đọc bắt đầu.
  const [, cfg, b, sessions, phienBaiTap, phienHomQua] = await Promise.all([
    dongPhienOnCu(student.id, today),
    // A11 (23/12/2026): hụt lượt đọc cài đặt KHÔNG được làm hỏng cả Trang chủ / Ôn tập — ở đây cài đặt chỉ để soi lại
    // cờ "thiếu nội dung" (không có thì giữ cờ cũ). Lúc em vào bài, _taoPhienOn vẫn đòi đọc được cài đặt thật.
    loadConfig().catch(() => null),
    loadReviewBundle(student),       // {due, all} — lịch sử trả lời đọc SAU khi cắt
    // ⚠️ ĐỌC NGHIÊM + THỨ TỰ XÁC ĐỊNH.
    // Đọc hụt = "hôm nay chưa xếp từ nào vào mục nào" → từ nhảy mục giữa buổi.
    // Và phải sắp theo created_at rồi mới tới id: id là UUID NGẪU NHIÊN, nên thứ
    // tự cũ đổi mỗi lần đọc và phiên nào "cắm cờ" trước là chuyện hên xui.
    fetchAllStrict(() => sb.from("study_sessions")
      .select("mode,question_order,state,created_at").eq("student_id", student.id)
      .eq("kind", "daily_review").eq("session_date", today)
      .order("created_at").order("id")),
    // Ảnh chụp mục ôn do các phiên BÀI TẬP hôm nay cất lại (xem chupAnhMucOn).
    // Không phải phiên ôn, không tính là đã ôn — chỉ để từ không rời mục.
    fetchAllStrict(() => sb.from("study_sessions")
      .select("state,created_at").eq("student_id", student.id)
      .eq("kind", "exercise").eq("session_date", today)
      .order("created_at").order("id")),
    phienOnDoHomQua(student.id)
  ]);
  const fixed = {};
  (sessions || []).forEach(s => {
    // "Ôn nhanh 5 phút" đã bỏ ở v83, nhưng nhánh này PHẢI giữ: trong CSDL vẫn còn
    // các phiên mode="quick5" của những ngày trước. Bỏ nhánh đi thì các từ trong
    // phiên cũ bị đọc như phiên thường và nhảy sang mục khác giữa buổi của em.
    // Chỉ đọc, không có đường nào tạo mới phiên loại này nữa.
    if (s.mode === "quick5") {
      const from = s.state?.from || {};
      Object.entries(from).forEach(([wid, bk]) => { if (!fixed[wid]) fixed[wid] = bk; });
      return;
    }
    (s.question_order || []).forEach(it => { const id = it.word_id || it.tu_hong;   // tu_hong: ô câu hỏng đã bỏ qua
      if (id && !fixed[id]) fixed[id] = s.mode; });
  });
  // Buổi ôn hôm qua còn dở (trước 3 giờ sáng): từ của nó ở lại ĐÚNG mục của buổi, không rơi
  // sang "Quá hạn 1 ngày" — nút mục ấy mới mở lại được đúng buổi (đề xuất 14).
  phienHomQua.forEach(s => (s.question_order || []).forEach(it => {
    if (it.word_id && !fixed[it.word_id]) fixed[it.word_id] = s.mode; }));
  // Ảnh chụp của phiên bài tập điền vào những chỗ phiên ôn chưa nói tới.
  // ⚠️ Từ PG ĐÃ DUYỆT cho nghỉ không bao giờ quay lại được: b.due đã loại chúng
  // từ trước (loadReviewBundle lọc bằng laDaRetire), mà bucketOf chỉ chạy trên
  // b.due — ảnh chụp có nhắc tới cũng không kéo được từ nào trở lại.
  gopAnhMucOn(fixed, phienBaiTap);

  const raw = w => daysBetweenStr(w._srs.next_review_date, today);   // âm = lịch đã đẩy tới tương lai
  const withOv = b.due.map(w => ({ ...w, _ov: Math.max(0, raw(w)), _raw: raw(w), _fixed: !!fixed[w.id] }));
  const bucketOf = w => {
    if (fixed[w.id]) return fixed[w.id];             // đã nằm trong mục nào thì ở yên mục đó
    // Từ thuộc bộ giao ĐÃ QUÁ HẠN: luôn vào "Ôn hôm nay", kể cả từ chưa học bao
    // giờ (chưa tới hạn theo lịch SRS). Đây là việc em đang nợ, phải làm ngay.
    if (w._srs?._quaHanBoGiao) return "today";
    // Từ NỢ (máy ép, em chưa trả lời) cũng ở "hôm nay" kể cả khi bộ đã thôi quá hạn
    // (thầy bấm "Đã xong — thôi nhắc" / dời hạn). Không có dòng này nó xếp theo ngày
    // máy ép: hôm sau rơi "Quá hạn 1", hôm sau nữa "Quá hạn 2" — trái 6a-3b (R1#3).
    // `_raw >= 0` giữ tác dụng nút "bỏ qua 1 tuần" (hẹn ở tương lai) của thầy.
    if (laTuNoHomNay(w)) return "today";
    if (w._raw < 0) return null;                     // chưa tới hạn → chưa vào mục nào
    return w._ov === 2 ? "od2" : w._ov === 1 ? "od1" : "today";
  };
  // TRẦN 50 TỪ ÁP CHO **TỪNG MỤC**, không riêng mục "hôm nay" (PG chốt 08/2026).
  //
  // Trước đây chỉ cắt mục "hôm nay", nên một em quá hạn 1 ngày với 110 từ vẫn nhận
  // nguyên 110 từ trong một buổi — đúng thứ trần này sinh ra để tránh. Ba mục là ba
  // buổi riêng, mỗi buổi phải vừa sức.
  //
  // Phần vượt trần KHÔNG biến mất và cũng KHÔNG bị dời ngày: lịch ôn giữ nguyên nên
  // hôm sau chúng quá hạn thêm một ngày. xepHangOnTap xếp yếu nhất trước NHƯNG tính cả
  // tuổi chờ (7 ngày = một nấc), nên chúng KHÔNG bị đẩy lùi mãi.
  // Từ đã quá cũ thì rút khỏi MỌI mục — không đòi em học nữa, cũng không để nó
  // chiếm chỗ. Trang quản trị sẽ cho nghỉ hẳn (is_retired) và báo cho PG.
  const quaCu = withOv.filter(daQuaCu);
  const conLai = withOv.filter(w => !daQuaCu(w));
  // Trần CHUNG 80 từ/ngày cho cả ba mục (E3) — catBaMuc, cùng hàm với chiaTuTheoTran.
  const theoMuc = k => conLai.filter(w => bucketOf(w) === k).sort(xepHangOnTap);
  const { c2, c1, c0 } = catBaMuc(theoMuc("od2"), theoMuc("od1"), theoMuc("today"));
  const hasMerged = c0.vao.some(w => w._ov >= 3) || c0.thua.some(w => w._ov >= 3);
  // hoanLai = phần vượt trần của CẢ BA mục — đây là danh sách báo cho thầy/cô.
  const hoanLai = [...c2.thua, ...c1.thua, ...c0.thua];
  // ============================================================
  // BỐN CON SỐ KHÁC NHAU — ĐỪNG DÙNG NHẦM
  // ============================================================
  // totalDue     : TỔNG THÔ mọi dòng đọc được từ kho. KHÔNG phải việc phải làm.
  // coTheLam     : số từ em THẬT SỰ làm được hôm nay (đã vào ba mục). ← dùng cái này
  // deferred     : bị hoãn vì vượt trần 50 — mai tự nổi lên, không mất.
  // quaCu.length : quá hạn quá lâu, đã rút khỏi mọi mục, đang CHỜ PG cho nghỉ.
  //
  // ⚠️ LỖI ĐÃ SỬA 19/08/2026: điều kiện "ngày rảnh" trước đây dùng totalDue. Mà
  // quaCu bị loại khỏi cả ba mục nhưng VẪN nằm trong totalDue. Nên một em mà toàn
  // bộ từ đến hạn đều là quaCu sẽ thấy màn hình "không có gì phải ôn" — đúng, web
  // không giao gì cả — nhưng KHÔNG được ghi ngày rảnh, và đứt chuỗi dù không có
  // lỗi gì. Ngày rảnh phải hỏi coTheLam, không hỏi totalDue.
  const coTheLam = c2.vao.length + c1.vao.length + c0.vao.length;
  // ============================================================
  // ĐỌC LỊCH SỬ TRẢ LỜI — ĐÚNG LÚC NÀY, KHÔNG SỚM HƠN
  // ============================================================
  // Tới đây mới biết hôm nay em thật sự làm những từ nào, nên tới đây mới đọc.
  // Xem chú thích dài ở napLichSuChoTuOn để biết vì sao danh sách phải CỘNG THÊM
  // những từ đã được phục vụ trong buổi hôm nay (`fixed`), không chỉ ba mục đã cắt.
  const canLichSu = [...c2.vao, ...c1.vao, ...c0.vao];
  const daCo = new Set(canLichSu.map(w => w.id));
  withOv.forEach(w => { if (fixed[w.id] && !daCo.has(w.id)) { canLichSu.push(w); daCo.add(w.id); } });
  // ============================================================
  // NẠP NGHĨA / VÍ DỤ / ĐỒNG NGHĨA — CŨNG ĐÚNG LÚC NÀY (PG chốt 03/09/2026)
  // ============================================================
  // Cùng một lý do với lịch sử trả lời ngay trên: tới đây mới biết buổi hôm nay
  // thật sự gồm những từ nào. Danh sách dùng chung luôn `canLichSu` — ba mục đã
  // cắt trần, cộng những từ đã được phục vụ trong ngày. Từ bị HOÃN (vượt trần) và
  // từ QUÁ CŨ (đã rút khỏi mọi mục) KHÔNG có mặt, nên nội dung của chúng không bị
  // kéo về. Chúng có ngày của chúng: hôm nào vào mục thì hôm ấy mới nạp.
  //
  // ⚠️ PHẢI NẠP CHO CẢ BẢN SAO TRONG `b.all`. Mỗi từ tồn tại hai bản: một trong
  // mục ôn (dùng để dựng đề) và một trong b.all (nguồn PHƯƠNG ÁN NHIỄU, và là chỗ
  // trang em tra ngược nghĩa của từng phương án — xem traNghiaPhuongAn). Nạp thiếu
  // một bên thì hoặc đề không dựng nổi, hoặc phần giải thích sau mỗi câu trống trơn.
  // Cả hai đi CHUNG một lượt đọc, không phải hai.
  const theoIdAll = {}; (b.all || []).forEach(w => theoIdAll[w.id] = w);
  const canND = canLichSu.slice();
  // ---- NHÚM LÀM PHƯƠNG ÁN NHIỄU ----
  // ⚠️ Câu trắc nghiệm cần ĐÚNG 4 phương án, mà 3 phương án sai lấy từ NGHĨA của
  // các từ KHÁC (xem buildChoiceItem). Một em hôm nay chỉ có 2-3 từ đến hạn thì
  // nạp đúng 2-3 từ là không dựng nổi câu nào — và màn hình sẽ báo oan "thầy/cô
  // chưa soạn nội dung".
  // ⚠️ NHÚM NÀY KHÔNG LẤY TỪ BỊ HOÃN HAY QUÁ CŨ. Lấy từ CHƯA đến hạn, ưu tiên
  // CÙNG BỘ với bài đang ôn (nhiễu cùng chủ đề thì bài khó đúng cách, chứ không
  // phải khó vì lạc đề). Trần TOI_THIEU_NHIEU nhỏ nên vẫn gọn trong đúng một lô.
  // ⚠️ Hôm nay KHÔNG có từ nào phải ôn thì nhúm này cũng rỗng — không nạp sẵn bộ
  // nào cả. Không có bài thì không cần nhiễu.
  if (canND.length) {
    // ⚠️ SỔ RIÊNG, không dùng lại `daCo`. `daCo` là "những từ của BUỔI ÔN hôm nay"
    // và còn có thể dùng cho việc khác phía dưới; nhúm nhiễu KHÔNG phải bài của em.
    const daCoND = new Set(daCo);
    const denHan = new Set(withOv.map(w => w.id));
    const boDangOn = new Set(canND.map(w => w.set_id).filter(Boolean));
    const themNhieu = ds => {
      for (const w of ds) {
        if (daCoND.size >= TOI_THIEU_NHIEU) return;
        if (daCoND.has(w.id) || denHan.has(w.id)) continue;
        daCoND.add(w.id); canND.push(w);
      }
    };
    themNhieu((b.all || []).filter(w => boDangOn.has(w.set_id)));
    themNhieu(b.all || []);
  }
  const [ls] = await Promise.all([
    napLichSuChoTuOn(student, canLichSu),
    napNoiDungChoTu(canND, canND.map(w => theoIdAll[w.id]).filter(Boolean))
  ]);
  const bk = { all: b.all, correctQDate: ls.correctQDate, allDue: withOv,
           soTuDangHoc: b.soTuDangHoc || 0, daTungTraLoi: !!b.daTungTraLoi,
           od1: c1.vao, od2: c2.vao, today: c0.vao,
           coTheLam, taiDayDu: true,
           deferred: hoanLai.length, hoanLai, quaCu,
           cap: CAP_ON_TAP, tranChung: TRAN_CHUNG_NGAY, hasMerged,
           phienHomQua,   // buổi ôn hôm qua còn dở (chỉ 0h–3h) — mucBatBuocTiepTheo trỏ vào nó, trang chủ nhắc
           giayMoiCau: ls.giayMoiCau,         // để trang chủ nói "≈ N phút"
           totalDue: withOv.length };
  // ⚠️ CỜ "THIẾU NỘI DUNG" KHÔNG ĐƯỢC ĐÓNG BĂNG CẢ NGÀY.
  //
  // Danh sách từ của buổi ôn thì đóng băng (đúng thiết kế), nhưng "từ này chưa có
  // nội dung" là chuyện thầy/cô sửa được trong vài phút. Đóng băng luôn cả cờ đó
  // thì PG bổ sung nghĩa xong, em bấm Thử lại vẫn bị chặn tới hết ngày.
  await kiemTraLaiThieuNoiDung(student, bk, sessions, cfg);
  return bk;
}

// ============================================================
// SOI LẠI NHỮNG TỪ TỪNG BÁO "THIẾU NỘI DUNG"
// ============================================================
// Gắn vào gói buckets hai thứ:
//   bk.thieuNoiDung = { od2|od1|today: Map(word_id -> chữ của từ) }  còn thiếu THẬT
//   bk.thieuChuaRo  = true  nếu KHÔNG soi lại được (lỗi mạng)
//
// ⚠️ Lỗi mạng thì GIỮ NGUYÊN cờ cũ, KHÔNG chặn thêm gì (PG chốt 21/08/2026): em
// không được mất chuỗi ngày học chỉ vì mạng nhà em yếu.
async function kiemTraLaiThieuNoiDung(student, bk, sessions, cfg) {
  bk.thieuNoiDung = {};
  bk.thieuChuaRo = false;
  const cu = {};                       // bucket -> Map(id -> term), theo cờ đã ghi
  (sessions || []).forEach(s => {
    (s.state?.thieu_noi_dung || []).forEach(t => {
      if (!t?.id) return;
      (cu[s.mode] = cu[s.mode] || new Map()).set(t.id, t.term || t.id);
    });
  });
  const moiId = [...new Set(Object.values(cu).flatMap(m => [...m.keys()]))];
  // Từ KHÔNG CÓ NGHĨA NÀO mà chưa có cờ (đề xuất gộp B2): mục toàn từ như thế thì em không mở được lượt nào
  // để ghi cờ → trang chủ tưởng mục có việc, em mất chuỗi oan. Soi luôn ở đây; ngày thường không có từ nào → 0 lượt mạng.
  const khongNghia = {};
  ["od2", "od1", "today"].forEach(k => (bk[k] || []).forEach(w => {
    if (w?.id && !(w.word_senses || []).length && !cu[k]?.has(w.id)) (khongNghia[k] = khongNghia[k] || []).push(w);
  }));
  const tuKhongNghia = Object.values(khongNghia).flat();
  if (!moiId.length && !tuKhongNghia.length) return;

  // Tìm lại chính những từ đó trong danh sách đến hạn (chúng là từ bắt buộc nên
  // luôn nằm trong allDue), rồi thử dựng câu lần nữa với kho câu MỚI NHẤT.
  const tuTheoId = {}; (bk.allDue || []).forEach(w => tuTheoId[w.id] = w);
  const canThu = moiId.map(id => tuTheoId[id]).filter(Boolean);
  let daSua = new Set();
  const khongDung = new Set();          // từ không nghĩa dựng không nổi câu nào (kể cả câu trong kho)
  try {
    if (canThu.length || tuKhongNghia.length) {
      await napCauHoiChoTu(canThu.concat(tuKhongNghia));
      canThu.forEach(w => {
        if (buildReviewItems(w, bk.all, bk.correctQDate, cfg, 1).length) daSua.add(w.id);
      });
      tuKhongNghia.forEach(w => {
        if (!buildReviewItems(w, bk.all, bk.correctQDate, cfg, 1).length) khongDung.add(w.id);
      });
    }
    // Từ không còn trong danh sách đến hạn nữa (em đã học xong, hoặc PG cho nghỉ)
    // thì cũng thôi chặn — nó không còn là việc bắt buộc của hôm nay.
    moiId.forEach(id => { if (!tuTheoId[id]) daSua.add(id); });
  } catch (e) {
    // Không soi lại được → giữ nguyên hiểu biết cũ, và nói cho em biết.
    console.warn("soi lại từ thiếu nội dung:", e?.message || e);
    bk.thieuChuaRo = true;
    Object.entries(cu).forEach(([k, m]) => bk.thieuNoiDung[k] = m);
    return;
  }

  Object.entries(cu).forEach(([k, m]) => {
    const con = new Map([...m].filter(([id]) => !daSua.has(id)));
    if (con.size) bk.thieuNoiDung[k] = con;
  });
  Object.entries(khongNghia).forEach(([k, ws]) => ws.forEach(w => {
    if (khongDung.has(w.id)) (bk.thieuNoiDung[k] = bk.thieuNoiDung[k] || new Map()).set(w.id, w.term || w.id);
  }));

  // Xoá cờ dưới kho cho những từ đã có nội dung. Ghi hụt cũng không sao: lần mở
  // sau lại soi lại từ đầu, kết quả vẫn đúng — nên chỉ ghi cảnh báo.
  if (daSua.size) {
    const { error } = await sb.from("study_sessions").select("id,state")
      .eq("student_id", student.id).eq("kind", "daily_review")
      .eq("session_date", todayStr())
      .then(async ({ data, error }) => {
        if (error) return { error };
        for (const s of (data || [])) {
          const ds = (s.state?.thieu_noi_dung || []).filter(t => !daSua.has(t?.id));
          if (ds.length === (s.state?.thieu_noi_dung || []).length) continue;
          const st = { ...(s.state || {}) };
          if (ds.length) st.thieu_noi_dung = ds; else delete st.thieu_noi_dung;
          const r = await sb.from("study_sessions").update({ state: st }).eq("id", s.id);
          if (r.error) return { error: r.error };
        }
        return { error: null };
      });
    if (error) console.warn("xóa cờ thiếu nội dung:", error.message);
  }
}

// ============================================================
// TRẦN 50 TỪ MỖI BUỔI VÀ THỨ TỰ ƯU TIÊN — dùng chung cho CẢ HAI TRANG
// ============================================================
// TRẦN CỨNG 50 TỪ mỗi mục, kể cả khi đã dồn từ quá hạn lâu (PG chốt 08/2026).
// Trước đây nới lên 100 cho trường hợp dồn — nhưng 100 từ trong một buổi thì em
// không làm nổi, và nhìn thấy con số đó là bỏ luôn chứ không làm cái nào. Thà
// 50 từ làm xong hôm nay, phần còn lại sang mai (vẫn còn nguyên, không mất đi).
const CAP_ON_TAP = 50;
// TRẦN CHUNG cho CẢ BA mục một ngày (E3, PG 11/12/2026: "oke tăng giới hạn chung lên").
// Lấy theo thứ tự quá hạn lâu nhất trước: od2 → od1 → today; phần vượt vào hàng chờ (hoanLai).
// Mọi con số (xong bắt buộc, chuỗi, nút chính, "≈ N phút", tab Ôn tập, trang thầy) đọc ba mục
// đã cắt bởi catBaMuc — không nơi nào tự cắt lại. Đổi số ở ĐÂY là đủ.
const TRAN_CHUNG_NGAY = 80;
// Cắt ba danh sách ĐÃ XẾP theo trần mỗi mục (CAP_ON_TAP) và trần chung (TRAN_CHUNG_NGAY).
function catBaMuc(od2, od1, today) {
  let con = TRAN_CHUNG_NGAY;
  const cat = ds => { const n = Math.max(0, Math.min(CAP_ON_TAP, con)); con -= Math.min(n, ds.length);
                      return { vao: ds.slice(0, n), thua: ds.slice(n) }; };
  const c2 = cat(od2), c1 = cat(od1);
  const c0 = catHaiNhom(today, Math.max(0, Math.min(CAP_ON_TAP, con)));
  return { c2, c1, c0 };
}

// ============================================================
// NHÚM TỪ TỐI THIỂU PHẢI CÓ NỘI DUNG — ĐỂ CÒN DỰNG NỔI 4 PHƯƠNG ÁN
// ============================================================
// Câu trắc nghiệm phải có ĐÚNG 4 phương án (SO_PHUONG_AN), trong đó 3 phương án
// sai lấy từ NGHĨA của các từ khác. Buổi ôn chỉ có 2-3 từ thì không đủ nguồn —
// nên khi danh sách buổi hôm nay ngắn hơn con số này, loadDueBuckets nạp thêm
// nội dung cho vài từ CHƯA đến hạn cùng bộ, chỉ để làm nhiễu.
// 24 là con số cân giữa hai phía: đủ để 3 phương án sai không lặp đi lặp lại
// trong cùng một buổi, mà vẫn gọn trong đúng một lô đọc (xem LO_MA_TU).
const TOI_THIEU_NHIEU = 24;

// Chia 50 suất của buổi "hôm nay" thành HAI NHÓM (PG chốt 08/2026):
//   A — từ của bộ giao vừa quá hạn trong NGAY_UU_TIEN_BO_GIAO ngày: bài tuần này
//   B — toàn bộ phần còn lại, xếp theo yếu nhất trước
//
// Vì sao vẫn cần tách nhóm A dù mọi từ trong hàng đợi đều là "đang học": sau khi
// ép bậc 1, từ nợ cũ chưa đụng và từ bài tuần này chưa đụng GIỐNG HỆT NHAU — cùng
// bậc 1, cùng 12% mức nhớ. "Yếu nhất" không phân biệt được chúng, và tiêu chí phân
// xử hoà (quá hạn lâu hơn) luôn chọn nợ cũ. Thứ duy nhất khác nhau là NGÀY GIAO,
// nên phải dùng chính nó.
//
// Nhóm A lấy đúng số nó cần (≈30 từ/tuần), không có trần riêng: một tuần chỉ có
// một bộ nên nó không bao giờ nuốt hết 50 suất. Phần trống còn lại về nhóm B.
// ⚠️ TUỔI CHỜ CŨNG TÍNH (rà soát 25/11, N2): cứ quá hạn thêm 7 ngày là "yếu" thêm một
// nấc. Không có vế này thì em nợ nhiều có từ bậc 4 chờ mãi không tới lượt — mỗi ngày
// lại có ≥ 50 từ bậc 1-2 chen trước. Nay từ bậc 4 chờ lâu nhất khoảng 3-4 tuần.
const doKhoOnTap = w => (w._srs?.stage ?? 0) - Math.min(3, soLanQuen(w._srs))
                      - Math.floor((w._ov ?? 0) / 7);

// Thứ tự: đã cố định trong phiên hôm nay → YẾU NHẤT (có tính tuổi chờ) → quá hạn lâu hơn.
//
// ⚠️ Trước đây có một nấc "⭐ đánh dấu ưu tiên" chen giữa. Đã bỏ cùng lúc với nút
// ⭐ (PG chốt 08/2026): nó xếp TRƯỚC cả tiêu chí yếu-nhất, tức là chen ngang hàng
// đợi, trong khi PG chốt suất vào buổi ôn phải do luật yếu-nhất-trước quyết định.
//
// ⚠️ Trước v89 "số ngày quá hạn" đứng TRƯỚC độ khó, và điều đó sai kể từ khi có
// luật ép bậc 1: với từ bị ép, số ngày quá hạn chỉ nói bài được giao lâu chưa,
// không nói em sắp quên tới đâu. Lấy nó làm tiêu chí đầu là xếp theo một thứ đã
// mất hết ý nghĩa — và nó đẩy bài tuần này xuống dưới nợ cũ, vì nợ cũ bao giờ
// cũng quá hạn lâu hơn.
function xepHangOnTap(a, z) {
  return (z._fixed - a._fixed)
    || (doKhoOnTap(a) - doKhoOnTap(z))
    || (z._ov - a._ov);
}

// SỐ NGÀY ƯU TIÊN CHO BÀI VỪA GIAO (PG chốt 08/2026).
//
// Bộ giao hết hạn Chủ nhật thì trong 7 ngày kế tiếp, từ của bộ đó được ưu tiên
// tuyệt đối; sau đó xếp chung với mọi từ khác.
//
// ⚠️ Neo vào NGÀY HẾT HẠN, không neo vào "bộ giao gần nhất": PG nghỉ một tuần
// không giao gì thì "bộ gần nhất" sẽ giữ ưu tiên vô thời hạn. Cũng không neo vào
// ngày giao, vì trước hạn thì từ chưa quá hạn nên chưa vào hàng đợi.
const NGAY_UU_TIEN_BO_GIAO = 7;
const laBaiVuaGiao = w => {
  const d = w._srs?._ngayQuaHanBo;
  return d != null && d <= NGAY_UU_TIEN_BO_GIAO;
};

// SỐ NGÀY BỊ ĐẨY LÙI THÌ CHO NGHỈ (PG chốt 08/2026).
// Từ em CHƯA TỪNG trả lời mà đã quá hạn hơn ngần này ngày thì thôi, không đòi nữa.
// Một từ chưa đụng tới sau bốn tuần thì đưa vào buổi ôn hôm nay cũng không có giá
// trị gì hơn tuần sau — nó chỉ chiếm chỗ của từ em đang thực sự học.
const NGAY_CHO_NGHI = 28;
// ⚠️ TRỪ từ đang CHỜ DUYỆT: quản trị không tự cho nghỉ chúng (chỉ thầy/cô duyệt), nên
// rút ở đây là từ lơ lửng — không học, không nghỉ (rà soát 25/11, V9).
// Từ nợ (auto_qua_han) đã tới hẹn: luôn thuộc "Ôn hôm nay" — MỘT luật cho bucketOf
// (trang em) và chiaTuTheoTran (trang thầy), để hai trang không lệch nhau (R1#3).
const laTuNoHomNay = w => !!w._srs?.auto_qua_han && w._raw >= 0;
const daQuaCu = w => (w._ov ?? 0) > NGAY_CHO_NGHI && !!w._srs?.auto_qua_han && !laChoDuyet(w._srs);

// ⚠️ PHẢI nhận `cap` chứ không dùng cứng CAP_ON_TAP. Bản cũ dùng cứng, nên
// chiaTuTheoTran phải rẽ nhánh: cap = 50 thì gọi hàm này, cap khác thì tự slice()
// — mà slice() BỎ QUA luật hai nhóm (bài vừa giao được ưu tiên vào trước). Hai
// nhánh, hai kết quả khác nhau cho cùng một câu hỏi, đúng lớp lỗi đã phải đi gộp
// bỏ ở chỗ khác. Nay chỉ còn MỘT đường.
function catHaiNhom(ds, cap = CAP_ON_TAP) {
  const A = ds.filter(laBaiVuaGiao);
  const B = ds.filter(w => !laBaiVuaGiao(w));
  const nA = Math.min(A.length, cap);
  const nB = Math.max(0, cap - nA);
  // ⚠️ Cắt bằng CHỈ SỐ, không lọc lại bằng Set các w.id. Lọc theo id thì hai dòng
  // cùng trỏ về một từ sẽ bị coi là một, và cả hai cùng biến khỏi danh sách hoãn
  // lại — đúng kiểu lỗi "Set toàn undefined" đã gặp ở v83, chỉ đổi vỏ.
  return { vao: [...A.slice(0, nA), ...B.slice(0, nB)],
           thua: [...A.slice(nA), ...B.slice(nB)] };
}

// Từ nào VÀO được buổi ôn hôm nay, từ nào bị đẩy sang hôm sau — tính THUẦN từ
// các dòng srs_states, không đụng mạng, không cần kho câu.
//
// Vì sao phải có bản thuần này: trang quản trị cần biết em nào đang bị đẩy lùi
// bao nhiêu từ, cho CẢ 33 em cùng lúc. Chạy layBuckets() 33 lần là 33 lượt tải
// kho câu — không thể. Mà tính lại bằng công thức riêng ở trang quản trị thì hai
// nơi chắc chắn lệch nhau khi ai đó đổi trần 50 hay đổi cách xếp hạng.
//
// ⚠️ Bản này KHÔNG biết phiên đang dở (_fixed) vì trang quản trị không đọc
// study_sessions của từng em. Nghĩa là nó trả lời câu "NẾU em mở bài ôn ngay bây
// giờ thì sao", đủ đúng cho việc cảnh báo, nhưng đừng dùng để dựng bài thật.
// hanBoTheoTu: { word_id -> số ngày bộ chứa từ đó đã quá hạn }. Không truyền thì
// luật ưu tiên "bài vừa giao" KHÔNG chạy được và trang quản trị sẽ xếp khác trang
// học sinh — đúng thứ hàm này sinh ra để tránh.
function chiaTuTheoTran(srsRows, today, hanBoTheoTu = {}, cap = CAP_ON_TAP) {
  // Từ đã qua kiểm tra cuối bậc 5 không còn là "việc phải làm" — bỏ khỏi mọi ước
  // lượng, không thì trang quản trị vẫn đếm chúng vào phần ôn của em.
  const hopLe = (srsRows || []).filter(s =>
    s && s.next_review_date && !laDaRetire(s) && !daHoanTatBac5(s));
  const co = hopLe.map(s => {
    const raw = daysBetweenStr(s.next_review_date, today);
    // ⚠️ CHÚ THÍCH NÀY TỪNG SAI, sửa 19/08/2026: catHaiNhom() nay cắt bằng CHỈ SỐ,
    // không còn nhận diện bằng Set các w.id nữa (xem chú thích trong chính hàm đó).
    // Vẫn phải có `id` vì xepHangOnTap và các chỗ khác dùng tới.
    // gắn _ngayQuaHanBo lên BẢN SAO của dòng srs, không sửa dòng gốc trong bộ đệm
    const srs = hanBoTheoTu[s.word_id] != null
      ? { ...s, _ngayQuaHanBo: hanBoTheoTu[s.word_id] } : s;
    return { id: s.word_id, word_id: s.word_id, _srs: srs,
             _ov: Math.max(0, raw), _raw: raw, _fixed: false };
  });
  // Đúng luật bucketOf ở trên: quá hạn 1 ngày và 2 ngày có mục riêng, nên buổi
  // "hôm nay" gồm từ đến hạn hôm nay (_ov 0) VÀ từ quá hạn từ 3 ngày trở lên.
  // ⚠️ PHẢI đi qua ĐÚNG hai bước mà loadDueBuckets dùng, không được tự cắt bằng
  // slice(0, cap). Bỏ qua bước nào là trang quản trị hiện một danh sách khác hẳn
  // thứ em thật sự nhận — PG thấy "63 từ" còn em thấy con số khác, không ai biết
  // bên nào đúng. Đây là lý do hàm này tồn tại.
  //   1. loại từ đã quá cũ (cho nghỉ)   2. chia hai nhóm rồi mới cắt trần
  const conLai = co.filter(w => !daQuaCu(w));
  // Từ của bộ giao QUÁ HẠN mà em chưa học xong luôn vào "hôm nay" — đúng như
  // `_quaHanBoGiao` trong bucketOf (rà soát 25/11, V10: trước đây bỏ sót từ máy đẩy 1-2 ngày trước).
  const noBo = w => (w._srs._ngayQuaHanBo != null && !isWordDoneForDeadline(w._srs)) || laTuNoHomNay(w);
  const homNay = conLai.filter(w => noBo(w) || (w._raw >= 0 && (w._ov === 0 || w._ov >= 3))).sort(xepHangOnTap);
  // od2/od1 đi trước, ăn vào trần chung (E3) — đúng thứ tự loadDueBuckets.
  const quaHan = n => conLai.filter(w => !noBo(w) && w._raw >= 0 && w._ov === n).sort(xepHangOnTap);
  if (cap !== CAP_ON_TAP) {   // trần riêng (phép thử): luật cũ, chỉ mục hôm nay
    const kq = catHaiNhom(homNay, cap);
    return { vao: kq.vao, hoanLai: kq.thua, tong: homNay.length, cap };
  }
  const { c2, c1, c0 } = catBaMuc(quaHan(2), quaHan(1), homNay);
  // `vao` vẫn là mục HÔM NAY (nghĩa cũ); hoanLai = phần vượt của CẢ BA mục, như loadDueBuckets.
  return { vao: c0.vao, hoanLai: [...c2.thua, ...c1.thua, ...c0.thua],
           tong: homNay.length, cap };
}
// `ngay` mặc định hôm nay. Truyền ngày khác chỉ để ghi dấu cho buổi ôn VẮT QUA NỬA ĐÊM
// (rà soát 25/11, V8) — xem _renderReviewDoneThat bên trang em.
async function reviewBucketStatus(studentId, ngay = todayStr()) {
  // ⚠️ PHẢI bắt lỗi. Hàm này quyết định: em đã làm mấy lượt, có phiên nào đang dở,
  // và (qua xongBatBuoc) hôm nay đã xong chưa. Lỗi mạng mà lặng lẽ coi như "chưa
  // làm lượt nào" thì web TẠO PHIÊN MỚI đè lên bài em đang làm dở, và báo "chưa
  // xong" cho một buổi đã xong. Ném lỗi để chỗ gọi phải hiện "thử lại".
  // ⚠️ BỎ .limit(60). Đã lọc theo ĐÚNG MỘT NGÀY nên số dòng vốn rất ít, nhưng
  // "rất ít" không phải là bảo đảm: phiên bỏ dở, phiên trùng do bấm hai lần đều
  // cộng vào. Cắt cụt ở đây là đọc thiếu lượt của chính em, mà không có dấu hiệu gì.
  const data = await fetchAllStrict(() => sb.from("study_sessions").select("*")
    .eq("student_id", studentId).eq("kind", "daily_review").eq("session_date", ngay)
    .order("created_at", { ascending: false }).order("id"));
  const inProg = {}, done = {}, byMode = {}, doneIds = {}, thieu = {}, daTraLoi = {}, luotBoQua = {};
  (data || []).forEach(s => {
    // Từ không dựng nổi câu nào trong các lượt hôm nay — mục còn những từ này thì
    // chưa được tính là xong (xem xongBatBuoc).
    (s.state?.thieu_noi_dung || []).forEach(t => {
      if (!t?.id) return;
      (thieu[s.mode] = thieu[s.mode] || new Map()).set(t.id, t.term || t.id);
    });
    if (s.status === "in_progress" && !inProg[s.mode]) inProg[s.mode] = s;
    // doneIds tách riêng khỏi byMode: byMode gom MỌI phiên (kể cả phiên em bỏ dở
    // giữa chừng), còn độ chính xác thì chỉ được tính trên phiên đã LÀM XONG —
    // phiên bỏ dở chỉ có vài câu đầu, gộp vào là con số méo hẳn.
    if (s.status === "completed") {
      done[s.mode] = (done[s.mode] || 0) + 1;
      (doneIds[s.mode] = doneIds[s.mode] || []).push(s.id);
    }
    (byMode[s.mode] = byMode[s.mode] || []).push(s.id);
  });
  // Với mỗi mục đã làm xong ít nhất 1 lượt: đếm các từ hiện đang SAI để mời làm lại (boQua: phần Bỏ qua trong đó)
  const wrong = {}, boQua = {};
  // ⚠️ HAI TẬP MỤC KHÁC NHAU, ĐỪNG GỘP.
  //
  // `daTraLoi` (từ nào ĐÃ THẬT SỰ được hỏi) phải tính cho MỌI mục có lượt hoàn
  // tất, kể cả mục đang có lượt dở. Lỗi nếu lọc bỏ mục đang dở: em làm xong lượt
  // bắt buộc rồi TỰ NGUYỆN mở thêm một lượt phụ để luyện — vừa mở ra là danh sách
  // "đã trả lời" của mục đó rỗng, mục bị coi như chưa hỏi từ nào, và phần bắt buộc
  // bị thu hồi. Em bị phạt vì chăm hơn mức cần (đúng lỗi đã sửa cho `wrong` trước đây).
  //
  // `wrong` (từ còn sai, để mời làm lại) thì giữ nguyên bộ lọc cũ: mục đang có lượt
  // dở thì chưa chốt được là còn sai từ nào — em đang làm dở chính lượt đó.
  const modeCoLuotXong = Object.keys(done);
  const modeChotDuoc = modeCoLuotXong.filter(m => !inProg[m]);
  if (modeCoLuotXong.length) {
    // ⚠️ CHỈ LẤY LƯỢT ĐÃ HOÀN TẤT (doneIds), KHÔNG lấy byMode.
    // byMode gom cả phiên em bỏ dở giữa chừng. Một từ trả lời sai trong lượt bỏ dở
    // rồi sau đó làm đúng ở lượt hoàn tất vẫn có thể bị đếm là "còn sai", và web
    // bắt em làm thêm một lượt nữa cho một từ em đã nhớ.
    const ids = modeCoLuotXong.flatMap(m => doneIds[m] || []);
    // strict: danh sách "từ còn sai" quyết định em có phải làm lượt tiếp hay không
    // Song song, không nối đuôi — xem chú thích ở docTheoLo.
    const atts = (await runPooled(chiaLo(ids), lo =>
      fetchAllStrict(() => sb.from("question_attempts")
        .select("session_id,word_id,result,answered_at").in("session_id", lo)
        .order("answered_at", { ascending: true }).order("id")), 6)).flat();
    const modeOf = {}; modeCoLuotXong.forEach(m => (doneIds[m] || []).forEach(id => modeOf[id] = m));
    const chotDuoc = new Set(modeChotDuoc);
    const last = {};   // "<mode>|<word_id>" -> kết quả mới nhất
    const demLuot = {};  // session_id -> [số câu, số Bỏ qua]
    (atts || []).forEach(a => {
      const m = modeOf[a.session_id]; if (!m) return;
      const dl = demLuot[a.session_id] = demLuot[a.session_id] || [0, 0];
      dl[0]++; if (a.result === "skipped") dl[1]++;
      // Từ nào em ĐÃ THẬT SỰ trả lời trong một lượt hoàn tất. Dùng để biết từ nào
      // CHƯA HỀ được hỏi (thường là từ lúc đó chưa có nội dung, hoặc bị rơi khỏi
      // danh sách câu vì không dựng nổi item).
      (daTraLoi[m] = daTraLoi[m] || new Set()).add(a.word_id);
      if (chotDuoc.has(m)) last[m + "|" + a.word_id] = a.result;
    });
    // Lượt hoàn tất mà ≥ TI_LE_BO_QUA_LUOT câu là Bỏ qua → không tính cho chuỗi (trangThaiMucOn).
    Object.entries(demLuot).forEach(([sid, [n, bq]]) => {
      if (bq >= n * TI_LE_BO_QUA_LUOT) luotBoQua[modeOf[sid]] = (luotBoQua[modeOf[sid]] || 0) + 1;
    });
    Object.entries(last).forEach(([k, r]) => {
      if (r === "correct") return;
      const [m, wid] = k.split("|");
      (wrong[m] = wrong[m] || new Set()).add(wid);
      if (r === "skipped") (boQua[m] = boQua[m] || new Set()).add(wid);
    });
  }
  // byMode: mọi phiên theo từng mục · doneIds: chỉ phiên đã làm xong
  // daQuaNgay: đang hỏi về một NGÀY ĐÃ QUA (buổi ôn vắt qua nửa đêm — V8). Lượt 2-3
  // của ngày đó không còn mở được nữa, nên trangThaiMucOn nới "đủ lượt" — xem ở đó.
  return { inProg, done, wrong, boQua, byMode, doneIds, thieu, daTraLoi, luotBoQua, ngay, daQuaNgay: ngay < todayStr() };
}
const REVIEW_MAX_ROUNDS = 3;   // lượt 1 = tất cả từ · lượt 2-3 = chỉ làm lại câu sai
// Một lượt có từ 80% câu Bỏ qua trở lên = "bấm Bỏ qua cả lượt" — không tính cho chuỗi (G1 · R2#5, R3#3).
const TI_LE_BO_QUA_LUOT = 0.8;

// Nhãn 3 mục ôn tập. Để ở đây (không để trong hoc-sinh.html) vì trang quản trị
// cũng dựng lại đúng màn hình học sinh — hai bản chữ riêng thì sớm muộn cũng lệch.
const BUCKET_META = {
  od2:   { title: "Quá hạn 2 ngày",  ico: "🔴", cls: "od2",   note: "Ưu tiên làm trước — để lâu sẽ quên hẳn." },
  // note mục quá hạn nói rõ NGUỒN: có cả từ vượt trần 50 của hôm qua — em làm hết mà
  // vẫn gặp mục này là chuyện bình thường, không phải bị phạt (PG báo 09/12/2026).
  od1:   { title: "Quá hạn 1 ngày",  ico: "🟠", cls: "od1",   note: "Từ hôm qua chưa ôn kịp, hoặc hôm qua đã đủ số từ nên dời sang. Làm nốt cho khỏi dồn." },
  today: { title: "Ôn tập hôm nay",  ico: "🔥", cls: "today", note: "Phần chính của hôm nay." }
};

// ⚠️ KHOÁ CHỐNG BẤM HAI LẦN.
// Em bấm "Bắt đầu" hai nhát lúc mạng chậm là hai lượt cùng chạy: cả hai đều đọc
// "đã xong 1 lượt" rồi cùng tạo lượt 2 → hai phiên trùng, và lượt 3 của em biến
// mất. Lượt bấm sau dùng chung KẾT QUẢ của lượt bấm trước.
const _dangTaoPhienOn = new Map();
// boQuaThuTu = em đã đọc lời khuyên và CHỦ ĐỘNG chọn làm mục này trước.
// ⚠️ Mặc định false: không chỗ nào được bỏ qua thứ tự một cách lặng lẽ.
// dangDo = trang em đã biết mục này đang có bài dở → đừng đọc sẵn kho câu, bài dở mang sẵn câu rồi.
async function startReviewBucket(student, bucketKey, buckets, boQuaThuTu = false, dangDo = false) {
  const khoa = student.id + "|" + bucketKey;
  if (_dangTaoPhienOn.has(khoa)) return _dangTaoPhienOn.get(khoa);
  const p = _taoPhienOn(student, bucketKey, buckets, boQuaThuTu, dangDo)
    .finally(() => _dangTaoPhienOn.delete(khoa));
  _dangTaoPhienOn.set(khoa, p);
  return p;
}
async function _taoPhienOn(student, bucketKey, buckets, boQuaThuTu = false, dangDo = false) {
  // A8 (23/12/2026): đọc kho câu CÙNG LÚC với trạng thái mục — bớt một vòng mạng khi em bấm vào bài (~0,5 giây trên 3G).
  // Chỉ là đọc sẵn: mở buổi nào, lượt mấy vẫn do trạng thái mục + hàm V16 quyết. Hỏng thì đọc lại ở dưới.
  const daDocSan = dangDo ? Promise.resolve(false)
    : napCauHoiChoTu(buckets[bucketKey]).then(() => true, () => false);
  const [status, homQua] = await Promise.all([reviewBucketStatus(student.id), phienOnDoHomQua(student.id)]);
  // Đang làm dở thì cho làm tiếp, kể cả khi thứ tự đã đổi — bài dở phải được làm
  // nốt chứ không bỏ giữa chừng.
  if (status.inProg[bucketKey]) return { session: status.inProg[bucketKey], resumed: true };
  // Buổi của HÔM QUA còn dở, mới qua 0h chưa tới 3 giờ → làm tiếp đúng buổi đó (đề xuất 14).
  const cuaHomQua = homQua.find(s => s.mode === bucketKey);
  if (cuaHomQua) return { session: cuaHomQua, resumed: true };

  // ⚠️ TỰ KIỂM TRA THỨ TỰ ở đây, không tin vào nút bên ngoài. Nút chỉ là gợi ý;
  // gọi thẳng hàm này từ cửa sổ Console hoặc mở bằng đường dẫn khác là vượt mặt
  // được hết. Chặn ở tầng engine thì mọi lối vào đều đi qua cùng một luật.
  // ============================================================
  // THỨ TỰ LÀ LỜI KHUYÊN, KHÔNG PHẢI CỬA KHOÁ (PG chốt 27/08/2026)
  // ============================================================
  // ⚠️ Trước đây đây là NGÕ CỤT: em bấm "Ôn tập hôm nay" mà còn mục quá hạn là bị
  // chặn cứng, chỉ còn hai đường "làm mục kia" hoặc "quay ra". PG báo đúng: nên
  // KHUYÊN và CHỈ ĐƯỜNG sang mục quá hạn, nhưng em vẫn phải được quyền chọn làm
  // mục hôm nay nếu em muốn.
  //
  // Nên chỗ này vẫn tính ra "đang bị vướng mục nào", nhưng chỉ dừng lại khi em
  // CHƯA nói gì. Em bấm nút "Vẫn làm mục này" thì boQuaThuTu = true và đi tiếp.
  //
  // ⚠️ VÀ NÓ KHÔNG NỚI LỎNG LUẬT CHUỖI NGÀY HỌC: xongFlowBatBuoc vẫn soi CẢ BA mục,
  // nên làm mục hôm nay trước KHÔNG làm em "xong phần bắt buộc" khi mục quá hạn còn
  // nợ. Em chỉ được chọn THỨ TỰ, không được bớt việc.
  const cho = coTheBatDauBucket(bucketKey, buckets, status);
  if (!cho.duoc && !boQuaThuTu)
    return { blocked: true, chan: cho.chan, lyDo: cho.lyDo };

  // ⚠️ "TỪ CHƯA HỀ ĐƯỢC HỎI" — durable, không suy từ cờ thiếu nội dung.
  //
  // Cờ thiếu nội dung bị XOÁ ngay khi thầy/cô bổ sung xong (đúng như thiết kế),
  // nên không thể dùng nó để biết từ nào cần hỏi lại. Thứ bền vững là: từ này nằm
  // trong mục, mà trong mọi lượt ĐÃ HOÀN TẤT hôm nay em chưa trả lời nó lần nào.
  const trongMuc = new Set((buckets[bucketKey] || []).map(w => w.id));
  const daTL = (status.daTraLoi && status.daTraLoi[bucketKey]) || new Set();
  const chuaHoi = [...trongMuc].filter(id => !daTL.has(id));

  const doneRounds = status.done[bucketKey] || 0;
  // ⚠️ NGOẠI LỆ HẸP cho trần số lượt: nếu trong mục còn từ em CHƯA HỀ được hỏi,
  // phải cho thêm một lượt. Không thì em dùng hết 3 lượt trong lúc từ đó đang hỏng
  // nội dung, rồi vĩnh viễn không có cơ hội học nó hôm nay — mà lỗi là ở nội dung,
  // không phải ở em. Ngoại lệ này không "cho thêm lượt miễn phí": muốn kích hoạt
  // thì phải có từ chưa từng được hỏi, và hỏi xong là hết.
  if (doneRounds >= REVIEW_MAX_ROUNDS && !chuaHoi.length)
    return { maxed: true, rounds: doneRounds };

  let words = buckets[bucketKey === "today" ? "today" : bucketKey];
  if (!words || !words.length) return { empty: true };

  // Lượt 2-3: CHỈ những từ đã trả lời sai / bỏ qua ở lượt trước
  //
  // ⚠️ CHẶN TRẦN SỐ LƯỢT. Ngoại lệ "còn từ chưa hề được hỏi" ở trên cho em học tiếp
  // sau lượt 3 — đúng, vì lỗi nằm ở nội dung chứ không ở em. Nhưng nó KHÔNG được
  // sinh ra lượt thứ 4: luật đã chốt là mục hôm nay tối đa 3 lượt, và màn hình
  // hiện "lượt 4/3" thì em không hiểu chuyện gì đang xảy ra.
  // Lượt bù ấy mang số 3 — vẫn là lượt cuối, chỉ là làm nốt phần chưa được hỏi.
  const roundNo = Math.min(doneRounds + 1, REVIEW_MAX_ROUNDS);
  let chiChuaHoi = false;   // lượt chỉ gồm từ CHƯA HỀ hỏi (⚡ ưu tiên, vừa có nội dung) — trang em nói đúng chuyện (R1#7)
  if (roundNo > 1) {
    // ⚠️ DÙNG ĐÚNG KẾT QUẢ CANONICAL của reviewBucketStatus, không đọc lại lần nữa
    // bằng một đường khác. Hai đường đọc là hai cơ hội cho hai câu trả lời khác
    // nhau cho cùng một câu hỏi "từ nào còn sai".
    const wrong = status.wrong[bucketKey] || new Set();
    // tìm trong cả danh sách đến hạn phòng khi từ đã rời khỏi mục
    const pool = (buckets.allDue && buckets.allDue.length) ? buckets.allDue : words;
    // ⚠️ Lượt làm lại phải gồm CẢ những từ vừa được bổ sung nội dung. Em chưa từng
    // trả lời chúng, nên chúng không nằm trong danh sách "từ còn sai" — bỏ sót là
    // em không bao giờ học được chúng trong ngày hôm nay.
    const chuaHoiSet = new Set(chuaHoi);
    words = pool.filter(w => wrong.has(w.id) || chuaHoiSet.has(w.id));
    chiChuaHoi = words.length > 0 && words.every(w => !wrong.has(w.id));
    if (!words.length) {
      // ⚠️ Còn từ CHƯA CÓ NỘI DUNG thì tuyệt đối không được báo "đúng hết rồi".
      const con = buckets.thieuNoiDung && buckets.thieuNoiDung[bucketKey];
      if (con && con.size)
        return { thieuNoiDung: [...con.values()], rounds: doneRounds };
      return { allCorrect: true, rounds: doneRounds };
    }
  }

  // Kho câu chỉ nạp ở ĐÂY, cho đúng những từ vào bài — không phải mọi từ em
  // nhìn thấy như trước. Chạy song song với loadConfig cho khỏi xếp hàng.
  //
  // ⚠️ napNoiDungChoTu là LƯỚI AN TOÀN, không phải lượt đọc của luồng chuẩn: mọi
  // từ do loadDueBuckets xếp vào mục đều đã mang sẵn nội dung và cờ _ndDayDu, nên
  // ở buổi ôn bình thường hàm này tốn ĐÚNG 0 lượt. Nó chỉ thật sự đọc khi có từ
  // lọt vào bài bằng đường khác — em bấm ⚡ Ưu tiên từ trang Tiến độ, nơi từ chỉ
  // mang nghĩa rút gọn (không ví dụ, không đồng nghĩa). Không có lưới này thì
  // đúng từ em vừa ưu tiên lại là từ duy nhất không dựng nổi câu.
  const thieuCau = await daDocSan ? words.filter(w => !trongMuc.has(w.id)) : words;
  const [cfg] = await Promise.all([loadConfig(), napCauHoiChoTu(thieuCau),
                                   napNoiDungChoTu(words)]);
  // Lượt làm lại: mỗi từ đúng 1 câu, không nhân đôi cho từ khó nữa
  let items = shuffle(words.flatMap(w =>
    buildReviewItems(w, buckets.all, buckets.correctQDate, cfg, roundNo > 1 ? 1 : undefined)));
  for (let i = 1; i < items.length; i++) {
    if (items[i].word_id === items[i - 1].word_id) {
      const j = items.findIndex((x, k) => k > i && x.word_id !== items[i - 1].word_id);
      if (j > 0) [items[i], items[j]] = [items[j], items[i]];
    }
  }
  // ⚠️ TỪ KHÔNG DỰNG NỔI CÂU NÀO KHÔNG ĐƯỢC LẶNG LẼ BIẾN MẤT.
  //
  // Một từ mất hết nghĩa (ví dụ vì một lượt sửa từ hỏng giữa chừng) thì
  // buildReviewItems trả về mảng rỗng, flatMap nuốt nó, và mục vẫn được tính là
  // XONG dù từ đó chưa hề được ôn. Em không biết, PG cũng không biết.
  //
  // Nay: vẫn cho em làm phần lành lặn, nhưng ghi lại danh sách từ hỏng vào phiên
  // và mục KHÔNG được tính là xong cho tới khi nội dung được bổ sung.
  const coCau = new Set(items.map(it => it.word_id));
  const thieuNoiDung = words.filter(w => !coCau.has(w.id)).map(w => ({ id: w.id, term: w.term }));
  // Không dựng nổi câu nào MÀ nguyên nhân là thiếu nội dung → nói đúng nguyên nhân,
  // đừng báo "mục này không còn từ để ôn" (em sẽ tưởng mình đã xong).
  if (!items.length)
    return thieuNoiDung.length
      ? { thieuNoiDung: thieuNoiDung.map(t => t.term), rounds: doneRounds }
      : { empty: true, thieuNoiDung };
  // Hỏi lại lần cuối ngay trước khi ghi: tab kia có thể vừa tạo phiên trong lúc ta
  // dựng câu hỏi (dựng câu mất vài trăm ms). Dùng lại phiên của nó thay vì đẻ thêm.
  // TỐC ĐỘ T1: hỏi lại CÙNG LÚC với ganGiaiNghia (chỉ đọc, không bao giờ ném lỗi)
  // thay vì nối đuôi — bớt một vòng mạng khi em bấm vào bài ôn. Phiên vẫn mở bằng
  // hàm V16 nguyên tử ngay dưới, nên hai tab vẫn chỉ ra một buổi.
  const [, lai] = await Promise.all([ganGiaiNghia(items, words.concat(buckets.all || [])),
                                     reviewBucketStatus(student.id)]);
  if (lai.inProg[bucketKey]) return { session: lai.inProg[bucketKey], resumed: true };
  if ((lai.done[bucketKey] || 0) >= roundNo) return { allCorrect: true, rounds: lai.done[bucketKey] };
  const trangThai = { bucket: bucketKey, retry: roundNo > 1,
                      ...(thieuNoiDung.length ? { thieu_noi_dung: thieuNoiDung } : {}) };
  // ============================================================
  // LẤY-HOẶC-TẠO NGUYÊN TỬ — HAI TAB CHỈ RA MỘT BUỔI
  // ============================================================
  // ⚠️ Chèn thẳng như bản cũ thì hai tab (hoặc một cú bấm đúp lúc mạng chậm) đẻ
  // ra HAI buổi ôn cho cùng một mục trong cùng một ngày. Kết quả bị chia đôi,
  // không buổi nào đủ câu để tính "xong hôm nay", và chuỗi ngày học đứt.
  //
  // ⚠️ Buổi ôn PHẢI bó theo ngày: danh sách ôn đổi mỗi ngày, nên buổi dở của hôm
  // qua không được làm tiếp. Vì thế truyền `ngay`.
  const session = await layHoacTaoPhien({
    student: student.id, kind: "daily_review", set: null, mode: bucketKey,
    round: roundNo, cau: items, state: trangThai, ngay: todayStr() });
  return { session, roundNo, retry: roundNo > 1, chiChuaHoi };
}
// Các từ trả lời SAI / BỎ QUA trong một phiên — để xem lại ngay cuối buổi
// ids: danh sách đã biết sẵn (bài tập: sessionResults().tu, cho khớp số ở nút "Làm lại N từ") → khỏi đọc lại lượt trả lời.
// Bài ôn không truyền: theo kết quả CUỐI của từ, cùng luật với "từ còn sai" của mục ôn (reviewBucketStatus).
async function sessionWrongWords(studentId, sessionId, ids = null) {
  if (!ids) {
    const atts = await fetchAllStrict(() => sb.from("question_attempts")
      .select("word_id,result,answered_at").eq("session_id", sessionId).order("id"));
    const last = {};
    (atts || []).forEach(a => last[a.word_id] = a.result);
    ids = Object.entries(last).filter(([, r]) => r !== "correct").map(([w]) => w);
  }
  if (!ids.length) return [];
  // ⚠️ CHIA LÔ. Buổi ôn dồn tới 80 từ (TRAN_CHUNG_NGAY), sai gần hết là gần 80 mã trong
  // một URL — chạm trần độ dài. Lúc đó màn "xem lại từ sai" trắng trơn đúng lúc em
  // cần nó nhất.
  const words = await docTheoLo(ids, lo => sb.from("vocab_words")
    .select("id,term,phonetic, word_senses(*, word_synonyms(*))").in("id", lo).order("term").order("id"),
    "Không tải được danh sách từ trả lời sai");
  return (words || []).map(w => ({ ...w, word_senses: (w.word_senses || []).sort((a, b) => a.sort_order - b.sort_order) }));
}


// ============================================================
// FLASHCARD v3 — phiên có lưu vị trí + đánh dấu, đổi được lựa chọn
// mode: meaning (nghĩa) | synonym (đồng nghĩa) | example (ví dụ)
// ============================================================
const FC_MODES = {
  meaning: { label: "Nghĩa của từ", icon: "book", desc: "Mặt sau là nghĩa tiếng Việt kèm câu ví dụ" },
  synonym: { label: "Từ đồng nghĩa", icon: "shuffle", desc: "Mặt sau là các từ cùng nghĩa" }
};

// ⚠️ ĐỌC NGHIÊM: hàm này cho biết em có lượt flashcard đang dở không. Đọc hụt mà
// coi như "không có" thì bấm học là tạo lượt mới, lượt dở bị bỏ lại vĩnh viễn.
async function getFlashcardStatuses(studentId, setId) {
  // Cùng cách với getModeStatuses: bỏ .limit(100), tách "lượt đang dở" (ít dòng)
  // khỏi "tổng số lượt xong" (chỉ ĐẾM, không tải dòng nào).
  const cua = (cols, opt) => sb.from("study_sessions").select(cols, opt)
    .eq("student_id", studentId).eq("set_id", setId).eq("kind", "flashcard");
  const modes = Object.keys(FC_MODES);
  let dangDo, tongXong;
  try {
    [dangDo, tongXong] = await Promise.all([
      fetchAllStrict(() => cua("*").eq("status", "in_progress")
        .order("created_at", { ascending: false }).order("id")),
      // Cùng lý do như getModeStatuses: một câu đọc cột `mode` rồi tự đếm, thay cho
      // một câu ĐẾM riêng cho mỗi chế độ.
      fetchAllStrict(() => cua("mode").eq("status", "completed").order("id"))
    ]);
  } catch (e) {
    throw new Error("Không tải được tiến độ flashcard: " + (e?.message || e));
  }
  const demXong = {};
  (tongXong || []).forEach(r => demXong[r.mode] = (demXong[r.mode] || 0) + 1);
  const st = {};
  modes.forEach(m => st[m] = { inProgress: null, completedTotal: demXong[m] || 0 });
  (dangDo || []).forEach(s => { const m = st[s.mode]; if (m && !m.inProgress) m.inProgress = s; });
  return st;
}

// Những thẻ một chế độ flashcard có thể xem. MỘT luật cho cả lúc mở lượt lẫn màn
// chọn chế độ (rà soát 21/11, L3) — hai nơi tự tính là sớm muộn nói khác nhau.
// ⚠️ laDaRetire: từ đang chờ duyệt VẪN được đưa vào bài tập trong bộ.
function theCuaCheDo(words, mode) {
  const pool = words.filter(w => !laDaRetire(w._srs));
  return mode === "synonym" ? pool.filter(w => v3SynsOf(w).length) : pool;
}
async function startFlashcardSession(studentId, setId, mode) {
  const statuses = await getFlashcardStatuses(studentId, setId);
  if (statuses[mode].inProgress) return { session: statuses[mode].inProgress, resumed: true };
  const bundle = await loadSetBundle(studentId, setId);
  const pool = theCuaCheDo(bundle.words, mode);
  if (!pool.length) return { empty: true };
  const order = shuffle(pool).map(w => ({ word_id: w.id }));
  // ⚠️ Đoạn trên ĐỌC xem có phiên dở không, rồi mới CHÈN. Hai tab cùng đọc thấy
  // "chưa có" là cùng chèn → hai phiên flashcard cùng chạy. Hàm V16 khoá theo
  // khoá logic của hoạt động nên hai tab xếp hàng và cùng nhận một phiên.
  // Không truyền ngày: lượt flashcard dở cũng không tự huỷ theo ngày.
  const session = await layHoacTaoPhien({
    student: studentId, kind: "flashcard", set: setId, mode,
    round: statuses[mode].completedTotal + 1, cau: order, state: { marks: {} } });
  return { session, words: pool, resumed: session.current_index > 0 };
}

// lưu vị trí + đánh dấu của phiên flashcard (đổi lựa chọn được)
// ⚠️ GHI XUỐNG KHO TRƯỚC, ĐỔI BẢN TRONG MÁY SAU — và phải hứng lỗi.
//
// Bản cũ đổi session.current_index/state/status NGAY rồi mới gửi lệnh ghi, và
// không đọc { error }. Rớt mạng thì trong máy em là "đã lưu, đã xong" còn dưới
// kho vẫn là lượt cũ dở dang: em thoát ra, vào lại, thấy quay về đúng chỗ cũ mà
// không hiểu vì sao. Ném lỗi để chỗ gọi báo được cho em.
async function saveFlashcardState(session, index, marks, completed) {
  // ⚠️ ĐI QUA HÀM V16. Bản cũ ghi bằng `.eq("id", …)` trần, nên:
  //   • một tab mở từ lâu gửi lệnh muộn là KÉO EM VỀ đúng thẻ cũ;
  //   • `status` lấy từ bản trong máy, nên một phiên ĐÃ XONG có thể bị lật ngược
  //     về "đang làm dở" — lượt đó không được tính, chuỗi ngày học đứt.
  // Hàm V16 chặn cả hai: chỉ số chỉ tiến, phiên đã đóng không nhận lệnh nào nữa,
  // và `state` được TRỘN chứ không ghi đè (giữ ảnh chụp mục ôn tab kia vừa ghi).
  const ra = await ghiTienDoPhien(session.id, {
    index, status: completed ? "completed" : null, state: { marks } });
  // Theo ĐÚNG dòng kho trả về, không tự đặt. Kho báo phiên đã đóng thì trong
  // máy cũng phải là đã đóng — đó là cách duy nhất để tab cũ không nói dối.
  session.current_index = ra.current_index;
  session.state = ra.state;
  session.status = ra.status;
  return true;
}

// ============================================================
// HOẠT ĐỘNG & STREAK (tính từ question_attempts — nguồn duy nhất)
// ============================================================
function localDateStr(d) {
  // Giữ tên cũ (nhiều chỗ đang gọi) nhưng nay LUÔN quy về ngày Việt Nam, để cùng
  // một câu trả lời không bao giờ rơi vào hai ngày khác nhau ở hai chỗ tính.
  return ngayVN(d);
}
// ============================================================
// ĐẾM TỪ MỚI HỌC TRONG TUẦN — cho hai mốc khuyến nghị (PG chốt 08/2026)
// ============================================================
// Tuần bắt đầu THỨ HAI, để dễ đối chiếu với nhịp giao bài (giao thứ 4-5, hạn CN).
//
// Mốc 45: nhắc lần một — "không nên học thêm nữa".
// Mốc 60: nhắc lần hai, mạnh hơn — học thêm vừa không hiệu quả vừa làm phần ôn
// tập dày lên. KHÔNG CẤM em học, chỉ bắt chờ 3 giây trước khi bấm được.
const MOC_TU_MOI_1 = 45;
const MOC_TU_MOI_2 = 60;

function ngayThuHaiTuanNay(d = new Date()) {
  // ⚠️ PHẢI tính THỨ theo giờ Việt Nam, không theo giờ máy. Bản cũ lấy thứ theo
  // giờ máy rồi mới đổi ngày sang giờ VN — nửa nọ nửa kia, nên đêm Chủ nhật rạng
  // thứ Hai ra sai tuần. Đúng lúc PG chốt hạn nộp là Chủ nhật, nên cả cụm 45/60
  // từ mỗi tuần đếm lệch.
  //
  // Cộng 7 tiếng rồi làm việc hoàn toàn bằng các hàm UTC: lúc đó "giờ UTC" của
  // đối tượng chính là giờ Việt Nam thật.
  const vn = new Date(d.getTime() + LECH_GIO_VN);
  vn.setUTCDate(vn.getUTCDate() - ((vn.getUTCDay() + 6) % 7));   // CN=0 → thứ 2 = 0
  return vn.getUTCFullYear() + "-" + String(vn.getUTCMonth() + 1).padStart(2, "0")
       + "-" + String(vn.getUTCDate()).padStart(2, "0");
}

// "Từ mới học trong tuần" = từ mà tuần này em ĐƯA ĐƯỢC NÓ TỪ BẬC 0 LÊN BẬC 1.
// Phải khớp từng chữ với luật trong recordAttempt, nếu không con số lúc mở trang
// và con số cộng dồn giữa buổi sẽ nói hai điều khác nhau về cùng một tuần.
//
// Ba điều kiện, thiếu một là đếm sai:
//   1. tuần này có lượt ĐẦU NGÀY cho từ đó  (bậc chỉ đổi ở lượt đầu ngày)
//   2. trước tuần này em CHƯA trả lời nó lần nào
//   3. lượt đầu tiên ấy KHÔNG nằm trong một buổi ÔN TẬP
//
// ⚠️ Điều kiện 3 là chỗ bản cũ thiếu, và là lỗi PG gặp thật 24/08/2026.
// Buổi ôn chỉ nhận từ đã ở bậc ≥ 1. Nên một từ chưa trả lời lần nào mà lại xuất
// hiện trong buổi ôn thì chỉ có một cách: MÁY hoặc THẦY/CÔ đã đẩy sẵn nó lên bậc 1
// (bộ giao quá hạn · "➕ Giao thêm từ"). Em trả lời nó là ÔN BÀI ĐƯỢC GIAO, không
// phải tự đi học thêm từ mới — mà bản cũ đếm hết vào mốc 45, rồi chặn em lại giữa
// đúng phần bài bắt buộc.
//
// ⚠️ KHÔNG lọc `result = correct` nữa. Trả lời sai lần đầu cũng đưa từ vào bậc 1
// và làm dày phần ôn tập y như trả lời đúng, nên nó vẫn là một từ mới.
//
// ⚠️ V26 (rà soát V2): ba điều kiện trên vẫn ĐOÁN SAI với từ thầy/cô "➕ Giao thêm từ"
// (dòng bậc 1 có sẵn) mà em học trong BÀI TẬP: lúc học đếm 0, mở lại trang đếm thành
// từ mới. Kho không lưu "bậc trước khi trả lời" nên lúc mở trang không suy lại được.
// Nay recordAttempt gửi kèm cờ tu_moi, V26 lưu vào question_attempts.tu_moi:
//   • lượt đầu tiên trong tuần CÓ cờ (true/false) → theo cờ, đúng con số lúc đang học;
//   • cờ null (dòng trước V26, máy em còn bản web cũ, đường ghi lui) → ba điều kiện cũ.
// Kho chưa chạy V26 (thiếu cột → 42703) thì nhớ lại và đọc như cũ, không lỗi.
let _coCotTuMoi = null;      // null = chưa biết · true = có cột (V26) · false = chưa có
async function demTuMoiTuanNay(studentId) {
  const thuHai = ngayThuHaiTuanNay();
  const moc = dauNgayVN(thuHai);
  const doc = cot => fetchAllStrict(() => sb.from("question_attempts")
    .select(cot)
    .eq("student_id", studentId).eq("is_first_of_day", true)
    .gte("answered_at", moc).order("id"));
  let trongTuan = null;
  if (_coCotTuMoi !== false) {
    try { trongTuan = await doc("word_id,session_id,answered_at,tu_moi"); _coCotTuMoi = true; }
    catch (e) {
      if (!/tu_moi/.test(String(e?.message || e)) || !/42703|does not exist|PGRST204/i.test(String(e?.message || e)))
        throw e;
      _coCotTuMoi = false;
    }
  }
  if (!trongTuan) trongTuan = await doc("word_id,session_id,answered_at");
  // Lượt đầu ngày SỚM NHẤT của mỗi từ trong tuần này — đó là lượt đã đưa từ vào bậc 1.
  const dauTien = new Map();
  (trongTuan || []).forEach(a => {
    if (!a.word_id) return;
    const cu = dauTien.get(a.word_id);
    if (!cu || String(a.answered_at) < String(cu.answered_at)) dauTien.set(a.word_id, a);
  });
  let theoCo = 0;
  const ids = [];
  dauTien.forEach((a, id) => {
    if (a.tu_moi === true) theoCo++;
    else if (a.tu_moi == null) ids.push(id);         // false = đã biết chắc: không phải từ mới
  });
  if (!ids.length) return theoCo;
  // ⚠️ CẮT LÔ. PostgREST nhét cả danh sách mã vào URL; một em chăm có thể chạm
  // vài trăm từ một tuần, quá dài là máy chủ từ chối và fetchAll trả MẢNG RỖNG —
  // lúc đó mọi từ đều bị coi là mới và em bị nhắc oan. Đã gặp đúng lỗi này ở
  // getSetStats (08/2026).
  // ⚠️ Và phải STRICT nữa: chia lô mà lô nào lỗi vẫn nuốt thì kết quả vẫn sai
  // y như cũ, chỉ khác là sai ít hơn.
  const cu = new Set();
  (await docTheoLo(ids, lo => sb.from("question_attempts").select("word_id")
    .eq("student_id", studentId).lt("answered_at", moc)
    .in("word_id", lo).order("id"),
    "Không đếm được số từ mới trong tuần")).forEach(a => cu.add(a.word_id));
  const moiTinh = ids.filter(id => !cu.has(id));
  if (!moiTinh.length) return theoCo;

  // Buổi nào trong số các buổi chứa lượt đầu tiên ấy là buổi ÔN TẬP?
  // Hỏi thẳng theo đúng danh sách mã buổi cần biết — nhỏ và chính xác hơn là quét
  // theo ngày, vì một buổi ôn dở của hôm trước vẫn có thể nhận lượt trong tuần này.
  const maBuoi = [...new Set(moiTinh.map(id => dauTien.get(id).session_id).filter(Boolean))];
  const phienOn = new Set();
  if (maBuoi.length)
    (await docTheoLo(maBuoi, lo => sb.from("study_sessions").select("id")
      .eq("kind", "daily_review").in("id", lo).order("id"),
      "Không đọc được danh sách buổi ôn")).forEach(x => phienOn.add(String(x.id)));

  return theoCo + moiTinh.filter(id => !phienOn.has(String(dauTien.get(id).session_id))).length;
}

// ============================================================
// NÚT "ƯU TIÊN" — EM TỰ KÉO MỘT TỪ VÀO BUỔI ÔN HÔM NAY  (PG chốt 02/09/2026)
// ============================================================
// Em đang đọc danh sách từ, gặp một từ thấy mình chưa chắc, mà lịch hẹn còn 7 ngày
// nữa. Trước đây không có cách nào học nó sớm hơn ngoài việc chờ.
//
// LUẬT, đúng như PG mô tả:
//   • Đặt hạn ôn về HÔM NAY → từ rơi vào mục "Ôn hôm nay" theo đúng đường cũ.
//   • Mục "Ôn hôm nay" đã đủ 50 từ (CAP_ON_TAP) thì nó nằm ở danh sách CHỜ và tự
//     vào buổi gần nhất còn chỗ. Chuyện đó KHÔNG cần code gì thêm — phần vượt trần
//     vốn đã rơi vào `hoanLai` và tự nổi lên buổi sau (xem loadDueBuckets).
//   • Từ CHƯA HỌC thì TỪ CHỐI (rà soát 25/11, N1). Bản 02/09 cho lên bậc 1 "coi như đã
//     học" — em bấm ⚡ lên cả bộ có hạn là bộ hiện "đã học xong đúng hạn" mà không trả
//     lời câu nào. Từ mới thì em học bằng bài tập/flashcard, xong là tự vào lịch ôn.
//
// ⚠️ KHÔNG viết luật xếp mục ở đây. Chỗ này chỉ đổi NGÀY HẸN rồi để nguyên cho
// bucketOf/catHaiNhom quyết định — thêm một đường riêng đưa từ vào mục là dựng ra
// luật thứ hai cho cùng một câu hỏi, đúng lớp lỗi dự án này đã đi gộp bỏ nhiều lần.
//
// ⚠️ CÁI GIÁ, PG ĐÃ BIẾT VÀ CHẤP NHẬN: bấm ưu tiên rồi KHÔNG làm thì hôm sau từ ấy
// thành "quá hạn" và cộng vào số "từ quá hạn/em" mà thầy/cô nhìn. Đó là hệ quả tự
// nhiên của việc đặt hạn về hôm nay, giống hệt mọi từ đến hạn khác.
//
// ⚠️ BA TRƯỜNG HỢP PHẢI TỪ CHỐI, và phải nói rõ vì sao — nút bấm không ăn mà không
// giải thích là em bấm mãi rồi nghĩ web hỏng:
//   • từ đã được cho nghỉ hẳn (is_retired) — em đã xin thôi học từ này;
//   • từ đã qua kiểm tra cuối bậc 5 — nó không còn nằm trong lịch ôn nào nữa;
//   • từ vốn đã đến hạn rồi — ưu tiên thêm không đổi gì cả.
async function uuTienOnTu(studentId, wordId, st) {
  if (!studentId || !wordId) return { error: "Thiếu thông tin từ cần ưu tiên." };
  if (laDaRetire(st)) return { error: 'Từ này đã được cho nghỉ. Bấm "Học lại" trước đã nhé.' };
  if (daHoanTatBac5(st)) return { error: "Từ này em đã thuộc hẳn rồi — không cần ôn nữa." };
  if (denHanRoi(st)) return { error: "Từ này đã nằm trong phần ôn của em rồi." };
  if (!st || !(st.stage >= 1))
    return { error: "Từ này em chưa học — vào làm bài tập của bộ trước, xong là từ tự vào lịch ôn nhé." };

  // ⚠️ CHỈ đổi ngày hẹn, KHÔNG đụng bậc: đặt cứng stage = 1 là tụt bậc một từ em đã
  // lên tới bậc 4 — mất công học của em vì một cú bấm nút.
  const sua = { next_review_date: todayStr() };

  // Dùng lại đúng đường ghi srs_states như mọi nơi khác: có dòng thì sửa, chưa có
  // thì thêm. sb.from(...) nên hàm bọc ở common.js tự xoá đệm sau khi ghi.
  const { data: co, error: eDoc } = await sb.from("srs_states").select("id")
    .eq("student_id", studentId).eq("word_id", wordId).maybeSingle();
  if (eDoc) return { error: eDoc.message };
  const { error } = co
    ? await sb.from("srs_states").update(sua).eq("id", co.id)
    : await sb.from("srs_states").insert({ student_id: studentId, word_id: wordId, ...sua });
  if (error) return { error: error.message };
  // Gói từ của em đang nằm trong đệm — không xoá thì danh sách vẫn hiện lịch cũ.
  xoaGoiCuaEm(studentId);
  return { ok: true };
}

// ============================================================
// NGÀY RẢNH — vào web mà hôm đó không có từ nào cần ôn (PG chốt 08/2026)
// ============================================================
// Em chăm và ít từ thì có ngày lịch ôn trống trơn. Chỉ đếm theo bảng trả lời thì
// ngày đó thành ngày NGHỈ: chuỗi ngày học đứt, biểu đồ để trống — em vào đều mà
// bị phạt. Ghi lại một dòng 'visit' để những ngày như thế vẫn được tính.
//
// ⚠️ Chỉ ghi khi THẬT SỰ không có việc. Ghi cả ngày em có từ cần ôn mà bỏ không
// làm thì thành ra khen em vì đã mở web rồi tắt đi.
async function ghiNgayRanh(studentId) {
  const { error } = await sb.from("study_sessions")
    .insert({ student_id: studentId, kind: "visit", session_date: todayStr() });
  // 23505 = đã có dòng của hôm nay (chỉ mục uq_visit_moi_ngay) → đúng như mong đợi.
  // 23514/42703 = chưa chạy V10 → im lặng bỏ qua, không được làm hỏng trang chủ
  // chỉ vì một con số động viên.
  if (error && !/duplicate|unique|23505/i.test(error.code + error.message)) return false;
  return true;
}
// ⚠️ TRẢ VỀ CẢ CỜ "ĐỌC ĐỦ CHƯA".
// PG chốt 21/08/2026: rớt mạng KHÔNG được cắt chuỗi ngày học của em. Mà bản cũ
// đọc hụt là trả về tập RỖNG, nghĩa là mọi "ngày rảnh" biến mất và chuỗi 20 ngày
// của em tụt về 1 — đúng cái phải tránh. Nay đọc hụt thì nói thẳng là chưa đủ,
// để phía trên hiện dấu "—" thay vì một con số nhỏ hơn sự thật.
async function layNgayRanh(studentId, tuNgay) {
  const kq = await fetchAllCo(() => sb.from("study_sessions").select("session_date")
    .eq("student_id", studentId).eq("kind", "visit").gte("session_date", tuNgay).order("session_date"));
  const tap = new Set((kq.rows || []).map(r => String(r.session_date).slice(0, 10)));
  tap.duDuLieu = kq.complete;
  // ⚠️ Mang theo CẢ LỖI, không chỉ cờ đủ/thiếu. Chỗ vẽ cần nói được HỎNG VÌ GÌ,
  // không thì màn hình chỉ ghi "chưa tải đủ" và không ai biết phải làm gì tiếp.
  tap.loiDoc = kq.complete ? null : (kq.error || null);
  return tap;
}

// ============================================================
// LUẬT "XONG PHẦN ÔN BẮT BUỘC" — MỘT NGUỒN DUY NHẤT
// ============================================================
// ⚠️ ĐỌC KỸ TRƯỚC KHI SỬA. Trước đây có HAI luật khác nhau cho cùng một câu hỏi
// "em xong chưa?": nút lớn/lời chúc mừng dùng xongBatBuoc (mục hôm nay phải làm
// hết số lượt cần thiết), còn chuỗi ngày học dùng một luật riêng dễ hơn (mỗi mục
// 1 lượt là đủ). Kết quả: em làm 1 lượt còn 3 từ sai rồi tắt máy thì màn hình nói
// "chưa xong" mà chuỗi vẫn cộng — hai chỗ nói hai điều trái nhau về cùng một buổi.
//
// PG chốt 08/2026: CHỈ CÒN MỘT LUẬT, là hàm này. Mọi nơi — giao diện, chuỗi ngày,
// độ chính xác, và trạng thái cho game sau này — đều phải hỏi đúng nó.
//
//   • Mục KHÔNG có từ            → coi như xong (không có việc thì không đòi).
//   • Đang làm dở                → chưa xong.
//   • Quá hạn 1 ngày / 2 ngày    → xong 1 lượt là đủ, không đòi độ chính xác.
//   • Ôn hôm nay                 → làm hết số lượt hệ thống yêu cầu:
//        xong lượt nào mà KHÔNG còn từ sai/bỏ qua → xong ngay lượt đó;
//        còn từ phải ôn lại      → phải làm lượt tiếp;
//        tối đa REVIEW_MAX_ROUNDS lượt.
//
// ⚠️ Hàm này KHÔNG đụng vào thuật toán lịch ôn. Em làm 1 lượt hay 3 lượt thì bậc
// từ vẫn chỉ đổi theo lượt ĐẦU trong ngày như cũ — PG dặn rõ không được biến
// "chưa đủ lượt" thành "coi như chưa học".
// ============================================================
// MỘT KẾT QUẢ CANONICAL CHO MỖI MỤC ÔN
// ============================================================
// Mọi câu hỏi về một mục ôn — xong chưa, còn thiếu từ nào, có được chuyển sang mục
// sau không, có cộng chuỗi ngày không — đều phải hỏi ĐÚNG hàm này. Trước đây mỗi
// chỗ tự suy một kiểu và chúng lệch nhau.
//
// ⚠️ HAI KHÁI NIỆM KHÁC NHAU, ĐỪNG GỘP (PG chốt 25/08/2026):
//
//   duLuot — ĐỦ ĐỂ CỘNG CHUỖI NGÀY HỌC.
//     Mục quá hạn: làm xong 1 lượt là đủ. Đây là lý do luật ấy tồn tại — giữ chuỗi
//     cho em, không phải để tuyên bố đã học hết.
//
//   xong   — ĐÃ XONG HẲN. Chặt hơn: MỌI TỪ bắt buộc của mục phải THẬT SỰ được hỏi
//     ít nhất một lần. Dùng cho: hiện dấu hoàn thành, chuyển sang mục sau, và mọi
//     phần thưởng/độ chính xác.
//     Vì sao cần: một lượt "hoàn tất" chỉ bảo đảm em đã trả lời hết các Ô CÂU của
//     lượt đó. Từ nào rơi khỏi danh sách câu ngay từ đầu (không dựng nổi item) thì
//     không có ô nào cả — em chưa hề gặp nó, mà mục vẫn được tính là xong. Từ đó
//     biến mất khỏi việc học mà không ai biết.
//
// Trả về:
//   tuBatBuoc      — mọi từ mục này yêu cầu
//   daHoi          — từ đã thật sự được hỏi trong một lượt hoàn tất
//   chuaHoi        — tuBatBuoc trừ daHoi, trừ những từ đang thiếu nội dung
//   conSai         — từ còn sai, phải làm lại
//   thieuNoiDung   — từ không dựng nổi câu nào
//   soLuotXong     — số lượt đã hoàn tất
//   duLuot · xong  — hai câu trả lời ở trên
function trangThaiMucOn(k, bk, status) {
  const w = (bk && bk[k]) || [];
  // ⚠️ Lấy mã từ cho CẢ dạng object lẫn dạng trần. Bản đầu chỉ đọc x.id/x.word_id
  // nên với danh sách dạng trần thì ra rỗng, và mục bị coi là "không có việc" →
  // mọi mục đều xong. Đã đo thật: một mục CHƯA làm lượt nào cũng ra "xong".
  const maCua = x => (x && (x.id || x.word_id)) || (x != null && typeof x !== "object" ? String(x) : null);
  const tuBatBuoc = w.map(maCua).filter(v => v != null);
  // ⚠️ ĐỌC bk.thieuNoiDung (đã SOI LẠI lúc dựng danh sách), KHÔNG đọc status.thieu
  // (cờ đã ghi lúc tạo phiên). Thầy/cô bổ sung nghĩa xong là em học tiếp được
  // NGAY TRONG NGÀY; đọc cờ cũ thì em bị chặn tới nửa đêm.
  const thieuMap = (bk && bk.thieuNoiDung && bk.thieuNoiDung[k])
                || (status && status.thieu && status.thieu[k]) || null;
  const thieu = new Set(thieuMap ? [...thieuMap.keys ? thieuMap.keys() : thieuMap] : []);
  const daHoi = new Set([...((status && status.daTraLoi && status.daTraLoi[k]) || [])]);
  const conSai = new Set([...((status && status.wrong && status.wrong[k]) || [])]);
  const soLuotXong = (status && status.done && status.done[k]) || 0;
  const dangDo = !!(status && status.inProg && status.inProg[k]);
  const chuaHoi = tuBatBuoc.filter(id => !daHoi.has(id) && !thieu.has(id));

  const ra = { tuBatBuoc, daHoi, chuaHoi, conSai, thieuNoiDung: thieu,
               soLuotXong, dangDo, duLuot: false, xong: false };

  // ⚠️ Dựa vào SỐ TỪ TRONG MỤC, không dựa vào số mã lấy ra được. Lấy hụt mã mà
  // vẫn coi là "không có việc" thì mục nào cũng xong — chính là lỗi ở trên.
  if (!w.length) { ra.duLuot = true; ra.xong = true; return ra; }         // không có việc
  // MỌI từ đều thiếu nội dung → em không làm được gì: với CHUỖI coi như không có việc (PG duyệt 20/12, B2).
  // Vẫn chưa "xong hẳn" (xong = false), chuông "từ chưa có nghĩa" của thầy/cô vẫn báo.
  if (tuBatBuoc.length && tuBatBuoc.every(id => thieu.has(id))) { ra.duLuot = true; return ra; }
  // ⚠️ Còn từ THIẾU NỘI DUNG → chưa XONG HẲN, nhưng VẪN ĐỦ CHO CHUỖI khi em đã làm hết phần làm được
  // (PG chốt 25/08/2026, xem xongFlowBatBuoc: "không phạt em vì lỗi soạn nội dung"). Bản cũ trả về sớm ở đây
  // nên chặn luôn chuỗi — luồng thật (_taoPhienOn ghi cờ cho từ không dựng nổi câu) là em mất chuỗi (R1#8).

  // ---- ĐỦ LƯỢT (để cộng chuỗi) ----
  // ⚠️ MỤC QUÁ HẠN: xét số lượt TRƯỚC, KHÔNG xét "đang làm dở".
  // Lỗi cũ: hỏi inProg trước. Em xong lượt 1 rồi tự nguyện mở thêm lượt PHỤ để
  // luyện — vừa mở ra là phần bắt buộc bị THU HỒI. Em bị phạt vì chăm hơn mức cần.
  // ⚠️ NGÀY ĐÃ QUA thì mục "hôm nay" cũng chỉ cần MỘT lượt (PG báo 09/12/2026).
  // Em học 23:40 → 00:20: lượt 1 xong sau 0h, còn từ sai. Lượt 2 phải mở cho NGÀY
  // CỦA BUỔI, mà engine chỉ mở lượt cho hôm nay — không ai làm được nữa. Đòi lượt 2
  // là luật V8 ("ghi dấu cho ngày của buổi") không bao giờ thành, em thức khuya
  // học đủ mà chuỗi đứng ở 1 (mô phỏng 21 ngày: mo-phong-hs-keu.js QUA_DEM=1).
  // Từ sai KHÔNG mất: đã hẹn ôn lại ngày mai theo lịch. Hôm nay thì vẫn giữ luật cũ.
  const duLuotCu = (k !== "today" || (status && status.daQuaNgay))
    ? soLuotXong >= 1
    : (!dangDo && (soLuotXong >= REVIEW_MAX_ROUNDS || (soLuotXong >= 1 && !conSai.size)));
  // ⚠️ BẤM BỎ QUA CẢ LƯỢT KHÔNG GIỮ CHUỖI (G1, 10/12/2026 · R2#5, R3#3): phải có ít nhất một
  // lượt hoàn tất mà dưới 80% câu là Bỏ qua. Em vẫn được bỏ qua từng câu khó.
  // Mục chưa đủ thì em mở được lượt tiếp (từ Bỏ qua = từ sai). Hết 3 lượt thì vẫn cho "xong"
  // để em không kẹt ở mục đó — chỉ là hôm nay không có chuỗi.
  ra.soLuotThat = soLuotXong - ((status && status.luotBoQua && status.luotBoQua[k]) || 0);
  ra.duLuot = duLuotCu && ra.soLuotThat >= 1;
  const qua = ra.duLuot || (duLuotCu && soLuotXong >= REVIEW_MAX_ROUNDS);

  // ---- XONG HẲN ----
  // Đủ lượt CHƯA ĐỦ: mọi từ bắt buộc phải thật sự được hỏi.
  //
  // ⚠️ CHỈ ÁP LUẬT NÀY KHI THẬT SỰ BIẾT em đã trả lời những từ nào. Chỗ gọi không
  // đưa `daTraLoi` nghĩa là ta KHÔNG BIẾT, chứ không phải "em chưa trả lời gì".
  // Suy bừa thành "chưa trả lời" là mọi mục vĩnh viễn không bao giờ xong — em bị
  // chặn cứng, không học tiếp được. Thà lùi về luật cũ còn hơn nhốt em.
  // reviewBucketStatus LUÔN trả về daTraLoi (có phép thử canh riêng).
  const bietDaHoiGi = !!(status && status.daTraLoi);
  ra.xong = !thieu.size && qua && (!bietDaHoiGi || !ra.chuaHoi.length);
  return ra;
}

// Mục này đã XONG HẲN chưa? (dùng cho giao diện, chuyển mục, thưởng)
function xongBatBuoc(k, bk, status) { return trangThaiMucOn(k, bk, status).xong; }
// Mục này đã đủ để CỘNG CHUỖI NGÀY HỌC chưa? (mục quá hạn: 1 lượt là đủ)
function duChoChuoi(k, bk, status)  { return trangThaiMucOn(k, bk, status).duLuot; }


// ============================================================
// CHUỖI NGÀY HỌC (PG chốt 08/2026)
// ============================================================
// Trước đây: làm BẤT KỲ câu nào trong ngày là giữ được chuỗi. Kể cả em chỉ lướt
// bộ mới mà không hề vào Ôn tập. Chuỗi vì thế không nói lên điều gì, mà phần game
// sau này lại định thưởng theo nó.
//
// Nay một ngày được tính khi CẢ BA mục đều ĐỦ LƯỢT — hàm duChoChuoi(), gọi qua
// xongFlowBatBuoc(). Đây là luật RỘNG HƠN "xong hẳn" (xongBatBuoc): mục quá hạn chỉ
// cần một lượt là đủ giữ chuỗi, không đòi phải đúng hết.
//
// ⚠️ Chú thích cũ ở đây ghi "cả ba mục đều xongBatBuoc()" — SAI, và sai suốt từ lúc
// tách hai hàm. Code ngay bên dưới vẫn luôn dùng duChoChuoi. Hai con số trả lời hai
// câu hỏi khác nhau, đừng gộp: xongBatBuoc = "được khen, được chuyển mục";
// duChoChuoi = "đủ để không đứt chuỗi".
//
// ⚠️ KHÔNG tính: flashcard, học bộ mới, câu lẻ, lượt chơi game.
const NGAY_DOI_LUAT_CHUOI = "2026-08-18";

// ============================================================
// THỨ TỰ VIỆC BẮT BUỘC — CŨNG CHỈ MỘT NGUỒN
// ============================================================
// ⚠️ Trước đây trang chủ hỏi xongBatBuoc còn Trung tâm ôn tập tự tìm "mục nào còn
// việc" (conLaiCua). Hai cách, hai kết quả: em xong lượt 1 của mục quá hạn 2 ngày
// mà còn từ sai thì mục đó VẪN "còn việc", nên Trung tâm ôn tập đẩy em quay lại
// làm lượt PHỤ của nó, trong khi mục quá hạn 1 ngày còn chưa đụng tới. Trang chủ
// thì chỉ đúng sang mục quá hạn 1 ngày. Hai màn hình bảo em làm hai việc khác nhau.
//
// Nay mọi màn hình phải hỏi đúng ba hàm dưới đây.

// Mục BẮT BUỘC kế tiếp em phải làm, theo đúng thứ tự quá hạn 2 → quá hạn 1 → hôm
// nay. Trả về null khi đã xong hết phần bắt buộc.
function mucBatBuocTiepTheo(bk, status) {
  if (!bk || !status) return null;
  // Buổi ôn hôm qua còn dở (0h–3h, đề xuất 14) đứng TRƯỚC mọi mục: làm tiếp nó mới giữ được chuỗi hôm qua.
  if (bk.phienHomQua?.length) return bk.phienHomQua[0].mode;
  return ["od2", "od1", "today"]
    .find(k => (bk[k] || []).length && !xongBatBuoc(k, bk, status)) || null;
}

// Đã xong TOÀN BỘ phần ôn bắt buộc chưa? Ngày không có việc gì cũng tính là xong
// (đó là "ngày rảnh", không phải nợ).
function xongToanBoReviewFlow(bk, status) {
  return mucBatBuocTiepTheo(bk, status) === null;
}

// Em được phép bắt đầu mục này chưa?
//
// ⚠️ Phải hỏi ở TẦNG ENGINE, không chỉ ẩn nút ngoài giao diện. Nút chỉ là gợi ý;
// gọi thẳng hàm từ cửa sổ Console hoặc mở bằng đường dẫn khác là vượt mặt được hết.
//
// ⚠️ HÀM NÀY CHỈ TRẢ LỜI "THỨ TỰ ĐÃ ĐỦ CHƯA", KHÔNG QUYẾT ĐỊNH CHẶN HAY KHÔNG.
// PG chốt 27/08/2026: em vẫn được phép chọn làm mục hôm nay trước, miễn là web nói
// rõ nên làm mục quá hạn trước. Việc "có cho đi tiếp không" là của _taoPhienOn (nó
// nhận thêm tuỳ chọn boQuaThuTu). Giữ hàm này thuần một câu hỏi thì cả hai chỗ —
// gợi ý ngoài giao diện và chốt chặn trong engine — dùng chung đúng một luật.
function coTheBatDauBucket(k, bk, status) {
  const phaiXongTruoc = { od2: [], od1: ["od2"], today: ["od2", "od1"] }[k] || [];
  const chan = phaiXongTruoc.find(t => (bk[t] || []).length && !xongBatBuoc(t, bk, status));
  if (!chan) return { duoc: true, chan: null, lyDo: null };
  const ten = (typeof BUCKET_META !== "undefined" && BUCKET_META[chan]?.title) || chan;
  return { duoc: false, chan, lyDo: `Phải làm xong mục "${ten}" trước đã` };
}

// ============================================================
// ẢNH CHỤP MỤC ÔN — GIỮ TỪ Ở ĐÚNG MỤC KHI EM ĐI HỌC BÀI TẬP TRƯỚC
// ============================================================
// ⚠️ VÌ SAO CẦN. Em chưa xong phần ôn bắt buộc, bấm "Vẫn học bài tập", rồi làm
// trúng một từ đang đến hạn. Bài tập trong bộ VẪN được tính là lượt đầu ngày và
// vẫn đẩy lịch ôn của từ đó ra tương lai — đúng thiết kế, không phải lỗi.
//
// Nhưng khi em tải lại trang, loadDueBuckets tính lại từ đầu: từ đó nay có ngày
// ôn ở tương lai nên KHÔNG còn thuộc "Quá hạn 1 ngày" nữa, mà cũng không có phiên
// daily_review nào để cố định nó. Từ RỜI KHỎI phần ôn bắt buộc — em bỗng dưng
// "xong" một mục mà chưa hề vào ôn.
//
// Cách chữa nhẹ nhất: chụp lại "trước khi đi học bài tập, từ nào đang thuộc mục
// nào", cất ngay trong state của phiên bài tập. Không bảng mới, không phiên
// daily_review giả, không tính là đã ôn, không ghi dấu ngày học.
function chupAnhMucOn(bk) {
  const anh = {};
  ["od2", "od1", "today"].forEach(k =>
    (bk?.[k] || []).forEach(w => { if (w?.id) anh[w.id] = k; }));
  return anh;
}
// Gộp ảnh chụp của các phiên BÀI TẬP hôm nay vào bảng "từ nào ở mục nào".
// Phiên daily_review mạnh hơn (đó là buổi ôn thật), nên chỉ điền vào chỗ trống.
function gopAnhMucOn(fixed, phienBaiTap) {
  (phienBaiTap || []).forEach(s => {
    const anh = s?.state?.review_bucket_snapshot;
    if (!anh || typeof anh !== "object") return;
    Object.entries(anh).forEach(([wid, muc]) => {
      if (!fixed[wid] && ["od2", "od1", "today"].includes(muc)) fixed[wid] = muc;
    });
  });
  return fixed;
}

// Trạng thái mục cho tab Ôn tập: buổi HÔM QUA còn dở (0h–3h) cũng là "đang làm dở" của mục đó — Trang chủ ghi "Làm tiếp bài đang dở"
// mà Ôn tập từng ghi mục ấy như chưa làm (B14, 25/12/2026). Chỉ để HIỆN: luật xong mục / chuỗi vẫn đọc trạng thái gốc của hôm nay.
function gopBuoiHomQua(bk, status) {
  return !bk?.phienHomQua?.length ? status
    : { ...status, inProg: { ...Object.fromEntries(bk.phienHomQua.map(s => [s.mode, s])), ...status.inProg } };
}

// Còn lại bao nhiêu của một mục — trả về CẢ HAI con số, vì hai màn hình cần hai
// thứ khác nhau và trước đây cứ dùng nhầm của nhau.
//
// ⚠️ tu  = số TỪ  → dùng cho mọi nhãn ghi chữ "từ"
// ⚠️ cau = số CÂU → dùng để ước lượng số phút (mỗi từ sinh nhiều câu)
//
// Lỗi cũ: cả hai màn hình cộng một biến trả về số CÂU khi đang làm dở và số TỪ ở
// các trường hợp khác, rồi dán nhãn "từ" — ra "128 từ cần làm · trên tổng 110 từ".
// Tệ hơn: lấy chính biến đó NHÂN thêm số câu mỗi từ để tính phút, nên phần đang
// làm dở bị nhân hai lần và ước lượng vọt lên gấp mấy lần sự thật.
function demConLai(k, bk, status) {
  const tu = tuConLai(k, bk, status).size, ip = status.inProg[k];
  if (ip && (bk?.[k] || []).length) return { tu, cau: (ip.question_order || []).length - ip.current_index };
  // Lượt 2-3 (doneN > 0): mỗi từ ĐÚNG 1 câu (_taoPhienOn: roundNo > 1 ? 1) — nhân CAU_MOI_TU là ước thừa 20% (R1#6).
  return { tu, cau: (status.done[k] || 0) > 0 ? tu : tu * CAU_MOI_TU };
}
// NHỮNG TỪ NÀO còn phải làm ở mục k (Set mã từ). demConLai đếm nó, nhãn "ôn hôm nay" của từng từ cũng hỏi nó (V3) →
// số ở nút và các nhãn không bao giờ lệch nhau.
function tuConLai(k, bk, status) {
  const w = (bk && bk[k]) || [];
  if (!w.length) return new Set();
  const ip = status.inProg[k];
  if (ip) return new Set((ip.question_order || []).slice(ip.current_index).map(it => it.word_id).filter(Boolean));
  // ⚠️ TỪ CHƯA HỀ ĐƯỢC HỎI CŨNG LÀ VIỆC CÒN PHẢI LÀM.
  //
  // Chuyện của em: mục có 10 từ, một từ không dựng nổi câu nào vì thầy/cô chưa soạn
  // kịp nghĩa. Em làm hết 3 lượt. Chiều thầy/cô bổ sung xong. Máy engine ĐỒNG Ý cho
  // em làm nốt từ đó (ngoại lệ hẹp trong _taoPhienOn) — nhưng chỗ đếm này lại trả về
  // 0, nên màn hình ghi "0 từ cần làm" và nút bị khoá. Việc thì còn mà lối vào thì
  // đóng: từ ấy biến mất khỏi ngày học của em.
  // ⚠️ CHỈ ÁP KHI THẬT SỰ BIẾT em đã trả lời những từ nào. Chỗ gọi không đưa
  // `daTraLoi` nghĩa là KHÔNG BIẾT — suy bừa thành "chưa hỏi từ nào" là mục nào
  // cũng hiện "còn nguyên việc" dù em vừa làm xong, và nút "hết lượt" không bao giờ
  // xuất hiện. Thà lùi về luật cũ còn hơn nói sai. (Cùng một chốt với trangThaiMucOn.)
  const chuaHoi = status.daTraLoi ? trangThaiMucOn(k, bk, status).chuaHoi : [];
  const doneN = status.done[k] || 0;
  // Hết lượt CHỈ khi không còn từ nào chưa được hỏi.
  if (doneN >= REVIEW_MAX_ROUNDS && !chuaHoi.length) return new Set();
  // Mã từ cho cả dạng object lẫn dạng trần, như trangThaiMucOn; không có mã thì vẫn đếm là một từ
  return doneN > 0 ? new Set([...(status.wrong[k] || []), ...chuaHoi]) : new Set(w.map(x => x?.id || x?.word_id || x));
}
// "ĐÃ LÀM X/Y từ" của phần ôn hôm nay: từ đã trả lời xong trong BÀI ÔN (lượt đã đóng, hoặc phần đã qua của lượt đang dở). Trước đây đếm
// cả từ em làm ở bài tập bộ → "đã làm 1/2" ngay trên nút "Ôn tập hôm nay — 2 từ" (D2b). Lượt 1: đã làm + còn = tổng.
function demDaOn(bk, status) {
  const xong = new Set();
  ["od2", "od1", "today"].forEach(k => {
    const da = new Set(status?.daTraLoi?.[k] || []), ip = status?.inProg?.[k];
    if (ip) {
      const ma = o => o.flatMap(it => it.word_id || (it.group || []).map(g => g.word_id)).filter(Boolean);
      const con = new Set(ma(ip.question_order.slice(ip.current_index)));
      ma(ip.question_order.slice(0, ip.current_index)).forEach(id => { if (!con.has(id)) da.add(id); });
    }
    (bk?.[k] || []).forEach(w => { if (da.has(w.id)) xong.add(w.id); });
  });
  return xong.size;
}
function demConLaiTong(bk, status) {
  return ["od2", "od1", "today"].reduce((a, k) => {
    const d = demConLai(k, bk, status);
    return { tu: a.tu + d.tu, cau: a.cau + d.cau };
  }, { tu: 0, cau: 0 });
}
// Chỉ phần BẮT BUỘC còn lại: mục chưa xongBatBuoc. Lượt phụ của mục quá hạn đã xong 1 lượt KHÔNG tính
// (RÀ SOÁT 20/12 R1): nút chính, khối Hôm nay, ô "Cần ôn hôm nay" cùng nói một số — trước đây nút đòi
// "23 từ" trong khi phần bắt buộc chỉ còn 20, ô Tiến độ ghi "3 từ cần ôn" khi em đã xong hết.
// muc = số mục còn việc bắt buộc.
function demConLaiBatBuoc(bk, status) {
  return ["od2", "od1", "today"].reduce((a, k) => {
    if (!(bk?.[k] || []).length || xongBatBuoc(k, bk, status)) return a;
    const d = demConLai(k, bk, status);
    return { tu: a.tu + d.tu, cau: a.cau + d.cau, muc: a.muc + 1 };
  }, { tu: 0, cau: 0, muc: 0 });
}

// Ngày hôm nay em đã xong phần ôn bắt buộc chưa?
// Trả về null nếu hôm nay KHÔNG có mục nào có việc — ngày đó thuộc diện "ngày
// rảnh" (ghiNgayRanh lo), không phải diện này.
// ⚠️ DÙNG duChoChuoi, KHÔNG dùng xongBatBuoc (PG chốt 25/08/2026).
// Luật "mục quá hạn xong sau 1 lượt" tồn tại là để GIỮ CHUỖI cho em. Nếu bắt chuỗi
// phải đợi "mọi từ đã được hỏi" thì một từ thiếu nội dung do thầy/cô chưa soạn kịp
// là em mất chuỗi — phạt em vì lỗi không phải của em.
// Còn "xong hẳn" (hiện dấu hoàn thành, chuyển mục, thưởng) thì vẫn đòi đủ mọi từ.
function xongFlowBatBuoc(bk, status) {
  if (!bk || !status) return null;
  const coViec = ["od2", "od1", "today"].filter(k => (bk[k] || []).length);
  if (!coViec.length) return null;
  return coViec.every(k => duChoChuoi(k, bk, status));
}

// ============================================================
// "HÔM NAY CÒN THIẾU GÌ ĐỂ GIỮ CHUỖI"  (G1, 10/12/2026 · R2#7)
// ============================================================
// Một câu ngắn cho khối Hôm nay. daCo = hôm nay đã nằm trong chuỗi (getStudentActivity
// .ngayChuoi có hôm nay). Luật lấy từ xongFlowBatBuoc / trangThaiMucOn, không tự suy.
// Danh sách mục nạp ở ngày SAU ngày của buổi (tải lại trang lúc 0h — đề xuất 14) → dựng lại mục
// "có việc" của ngày buổi bằng cách lùi _raw đi `lui` ngày. Từ đã ghim vào buổi (_fixed) và mục đã có
// phiên ngày đó thì bỏ: trạng thái của ngày đó tự lo (ghiDauXongFlow). Phần vượt trần 50 của ngày buổi
// rơi vào mục đã có phiên nên không chặn dấu — y như khi em không tải lại trang.
// Trần chung (E3): mục đã có phiên chiếm chỗ bằng số từ đã hỏi + số từ còn đến hạn của nó (tối đa
// CAP_ON_TAP); mục chưa có phiên chỉ "có việc" nếu trần chung hôm đó còn chỗ, theo thứ tự od2 → od1 → today.
// shortcut: ước lượng chỗ đã chiếm từ daTraLoi, lệch được vài từ khi phiên còn dở — chỉ dùng cho dấu chuỗi.
function mucCuaNgayCu(bk, lui, status) {
  const ra = { ...bk, od2: [], od1: [], today: [] };
  const du = { od2: [], od1: [], today: [] };
  [...(bk.od2 || []), ...(bk.od1 || []), ...(bk.today || []), ...(bk.hoanLai || [])].forEach(w => {
    const r = (w._raw ?? -1) - lui;
    if (w._fixed || r < 0) return;
    du[r === 2 ? "od2" : r === 1 ? "od1" : "today"].push(w);
  });
  let con = TRAN_CHUNG_NGAY;
  ["od2", "od1", "today"].forEach(k => {
    if ((status?.done?.[k] || 0) > 0 || status?.inProg?.[k]) {
      con -= Math.min(CAP_ON_TAP, (status?.daTraLoi?.[k]?.size || 0) + du[k].length);
      return;
    }
    ra[k] = du[k].slice(0, Math.max(0, Math.min(CAP_ON_TAP, con)));
    con -= ra[k].length;
  });
  return ra;
}
// dongBang = getStudentActivity().ngayDongBang: có ngày đóng băng trong 7 ngày gần nhất thì nói thêm (đề xuất 17).
// choGiu = getStudentActivity().choGiuChuoi: sáng sau ngày hụt, còn đóng băng → "Làm xong hôm nay để giữ chuỗi N ngày" + bông tuyết.
// ngayDau = getStudentActivity().ngayDau: để KHÔNG hứa chuỗi khi em chưa đủ 15/20 từ đang học (vòng 2 · K1).
// chuoi, soNgayNghi = getStudentActivity().streak / .soNgayNghi: chuỗi đang 0 thì không có gì để "giữ" (B4, PG duyệt 23/12/2026).
// soNgayHut = số ngày không có chuỗi tính tới hôm qua (nghỉ hay làm dở đều kể) — để nói vì sao đứt (B6, 25/12/2026).
function loiGiuChuoi(bk, status, daCo, dongBang = [], choGiu = 0, ngayDau = null, chuoi = null, soNgayNghi = 0, soNgayHut = 0) {
  const bang = (dongBang || []).filter(d => d >= addDaysStr(-6)).pop();   // 7 ngày: hôm nay + 6 ngày trước
  const cau = _loiGiuChuoi(bk, status, daCo, choGiu, ngayDau, chuoi, soNgayNghi, soNgayHut);
  return bang ? `${cau} ${icon("snow")} Hôm ${bang.slice(8, 10)}/${bang.slice(5, 7)} được giữ chuỗi (mỗi 7 ngày được giữ 1 lần).` : cau;
}
// Việc bắt buộc còn lại có phần LÀM LẠI → { sai, boQua, moi } (số từ; moi = từ chưa ôn của các mục khác); không có thì null.
// "đã làm 3/3 từ" cạnh nút "Ôn tập hôm nay — 2 từ" từng không nói 2 từ ấy là gì (B7 · A22, 25/12/2026).
function tuCanLamLai(bk, status) {
  let sai = 0, boQua = 0, moi = 0;
  for (const k of ["od2", "od1", "today"]) {
    if (!(bk?.[k] || []).length || xongBatBuoc(k, bk, status)) continue;
    const con = tuConLai(k, bk, status), t = trangThaiMucOn(k, bk, status), bo = status.boQua?.[k] || _EMPTY_SET;
    con.forEach(id => !t.soLuotXong || t.dangDo || !t.conSai.has(id) ? moi++ : bo.has(id) ? boQua++ : sai++);
  }
  return sai + boQua ? { sai, boQua, moi } : null;
}
function chuLamLai(l, viec = "") {
  const duoi = (l.moi ? ` và ôn nốt ${l.moi} từ nữa` : "") + (viec && ` để ${viec}`);
  return !l.sai ? `Còn ${l.boQua} từ em bỏ qua — làm lại${duoi}.`
    : `Còn ${l.sai} từ sai${l.boQua ? ` và ${l.boQua} từ em bỏ qua` : ""} cần làm lại${duoi}.`;
}
// Vì sao chuỗi về 0. Hụt đúng 1 ngày mà vẫn đứt thì chỉ có thể là 7 ngày qua đã được giữ một lần (demChuoi).
function lyDoDutChuoi(soNgayNghi, soNgayHut) {
  if (soNgayHut === 1) return ` Hôm qua em ${soNgayNghi ? "nghỉ" : "chưa xong phần ôn"}, mà 7 ngày qua đã được giữ chuỗi 1 lần rồi nên chuỗi tính lại từ đầu.`;
  const bang = soNgayHut > 1 ? " Chuỗi chỉ được giữ khi hụt đúng 1 ngày." : "";     // vì sao lần này không được giữ (V6)
  if (soNgayNghi > 0) return ` Em nghỉ ${soNgayNghi} ngày nên chuỗi tính lại từ đầu.${bang}`;
  return soNgayHut > 1 && soNgayHut <= 7 ? ` ${soNgayHut} ngày qua em chưa xong phần ôn nên chuỗi tính lại từ đầu.${bang}` : "";
}
function _loiGiuChuoi(bk, status, daCo, choGiu, ngayDau, chuoi, soNgayNghi, soNgayHut) {
  const lamLai = status?.done && tuCanLamLai(bk, status);
  if (daCo) return "✓ Hôm nay em đã giữ được chuỗi." + (lamLai ? " " + chuLamLai(lamLai) : "");
  const moc = mocTuChuoi(ngayDau);
  // Nói VIỆC CẦN LÀM, không nói luật (người dùng thử 24/12, B5: "cần ít nhất 20 từ đang học" em không biết phải làm gì)
  if (bk?.soTuDangHoc < moc) return (lamLai ? chuLamLai(lamLai) + " " : "") + `Học thêm ${moc - bk.soTuDangHoc} từ mới cho đủ ${moc} từ — từ đó, ngày nào ôn xong là được cộng chuỗi.`;
  // Mục đã làm mà từ đã rời danh sách đến hạn vẫn tính là CÓ VIỆC — như ghiDauXongFlow.
  const gd = {};
  ["od2", "od1", "today"].forEach(k => {
    const w = (bk && bk[k]) || [];
    gd[k] = w.length ? w : ((status?.done?.[k] || 0) > 0 || status?.inProg?.[k] ? [1] : []);
  });
  bk = { ...bk, ...gd };
  const xong = xongFlowBatBuoc(bk, status);
  if (xong === null) return "Hôm nay không có bài ôn — chuỗi vẫn giữ nguyên.";
  if (xong) return "Em đã xong phần ôn hôm nay.";
  if (lamLai) return chuLamLai(lamLai, choGiu > 0 ? `giữ chuỗi ${choGiu} ngày ${icon("snow")}` : chuoi === 0 ? "bắt đầu chuỗi mới" : "giữ chuỗi");
  if (choGiu > 0) return `Làm xong hôm nay để giữ chuỗi ${choGiu} ngày ${icon("snow")} (hôm qua hụt — mỗi 7 ngày được giữ 1 lần).`;
  const coViec = ["od2", "od1", "today"].filter(k => (bk[k] || []).length);
  // Chỉ mục CHƯA đủ cho chuỗi — lượt phụ của mục quá hạn đã đủ 1 lượt không phải điều kiện giữ chuỗi.
  const tu = coViec.filter(k => !duChoChuoi(k, bk, status))
    .reduce((n, k) => n + (gd[k][0] === 1 ? 0 : demConLai(k, bk, status).tu), 0);
  const boQua = coViec.some(k => (status.luotBoQua?.[k] || 0) > 0 && !duChoChuoi(k, bk, status));
  const them = boQua ? " Nhớ trả lời, đừng Bỏ qua hết — lượt toàn Bỏ qua không được tính." : "";
  const viec = chuoi === 0 ? "bắt đầu chuỗi mới" : "giữ chuỗi";
  if (tu > 0) return `Ôn xong là ${viec} 🔥` + them   // B3 20/12: số từ đã nằm trên nút ngay dưới
    + (chuoi === 0 ? lyDoDutChuoi(soNgayNghi, soNgayHut) : "");
  return boQua ? "Hôm nay chưa giữ được chuỗi: lượt ôn này em bấm Bỏ qua gần hết nên chưa được tính. Em làm lại nhé."
               : `Làm xong phần ôn hôm nay để ${viec}.` + them;
}

// ĐỘ CHÍNH XÁC BUỔI ÔN HÔM NAY — chỉ để dành cho game, KHÔNG hiện ra ở đâu.
//
// ⚠️ Khác hẳn con số "% đúng" đang hiện: chỗ này đếm MỌI câu được chấm trong các
// lượt BẮT BUỘC của mục "hôm nay", không chỉ lượt đầu ngày. Nó KHÔNG được dùng cho
// lịch ôn hay mức nhớ — hai thứ đó vẫn chỉ nghe theo lượt đầu ngày như cũ (PG chốt).
//
// ⚠️ doneIds chứ KHÔNG phải byMode: phiên em mở ra rồi bỏ dở giữa chừng không được
// tính. Nó thường chỉ có 2-3 câu đầu, mà em bỏ dở hay vì đang làm sai — gộp vào thì
// độ chính xác tụt oan.
async function doChinhXacHomNay(studentId, status) {
  const ids = (status?.doneIds?.today) || [];
  if (!ids.length) return null;
  // ⚠️ ĐỌC NGHIÊM. Con số này quyết định phần thưởng/chuỗi ngày. Đọc hụt mà trả
  // null thì web coi như "chưa biết độ chính xác" — chấp nhận được; nhưng trả về
  // một con số TÍNH TỪ DỮ LIỆU THIẾU thì em bị chấm oan. Ném lỗi để chỗ gọi biết.
  const atts = await fetchAllStrict(() => sb.from("question_attempts")
    .select("result,exercise_kind").in("session_id", ids).order("id"));
  // lượt chơi game không bao giờ được lọt vào đây
  const ds = (atts || []).filter(a => a.exercise_kind !== "game");
  if (!ds.length) return null;
  const dung = ds.filter(a => a.result === "correct").length;
  return { acc: Math.round(dung / ds.length * 1000) / 1000, cau: ds.length };
}

// Ghi dấu "hôm nay em đã xong phần ôn bắt buộc". Mỗi em mỗi ngày ĐÚNG MỘT dòng.
//
// Gọi lại nhiều lần trong ngày là chuyện BÌNH THƯỜNG, không phải lỗi: em xong buổi
// ôn rồi vẫn có thể làm thêm lượt phụ, và mỗi lần xong lại chạy qua đây. Nên hàm
// này phải chịu được gọi lặp:
//   • chưa có dòng nào  → thêm mới
//   • đã có dòng rồi    → CẬP NHẬT lại độ chính xác, không thêm dòng thứ hai
//
// Không thêm dòng thứ hai nghĩa là chuỗi không bao giờ cộng hai lần cho một ngày:
// chuỗi đếm theo NGÀY riêng biệt (Set ngày), một ngày có 1 hay 5 dòng đều như nhau.
// Chỉ mục uq_flow_moi_ngay (V11) là chốt chặn cuối ở phía kho dữ liệu.
async function ghiNgayXongFlow(studentId, soLieu, ngay = todayStr()) {
  const { error } = await sb.from("study_sessions").insert({
    student_id: studentId, kind: "flow", session_date: ngay,
    state: soLieu || {}
  });
  if (!error) return true;
  // 23505 = đã có dòng của hôm nay (chỉ mục uq_flow_moi_ngay) → đúng như mong đợi.
  if (!/duplicate|unique|23505/i.test(error.code + error.message)) return false;
  // ⚠️ ĐỪNG XOÁ SỐ LIỆU ĐÃ BIẾT BẰNG DỮ LIỆU RỖNG.
  //
  // Lần gọi đầu xảy ra ngay sau lượt cuối, lần sau đã tính thêm được lượt phụ — nên
  // vẫn phải ghi đè khi có số liệu mới. NHƯNG khi lần gọi này KHÔNG biết độ chính
  // xác (đọc hụt, hoặc gọi từ đường không tính accuracy) thì `soLieu` là null/rỗng,
  // và ghi đè bằng `{}` là XOÁ MẤT con số đã ghi đúng lúc nãy. Một lần đọc lỗi cũng
  // đủ để độ chính xác của cả ngày biến mất.
  //
  // Không biết thì KHÔNG GHI — dòng dấu ngày đã có sẵn rồi, đó mới là thứ quan trọng.
  // Bỏ những trường CHƯA XÁC ĐỊNH rồi mới xét. Trường không biết mà vẫn gửi đi là
  // gửi `null` đè lên con số đúng.
  const moi = {};
  Object.entries(soLieu || {}).forEach(([k, v]) => { if (v !== null && v !== undefined) moi[k] = v; });
  // KHÔNG BIẾT GÌ THÌ KHÔNG GHI. Dòng dấu ngày đã có sẵn — đó mới là thứ quyết định
  // chuỗi ngày học. Ghi đè nó bằng `{}` chỉ để lại một dòng trống.
  //
  // ⚠️ Chỗ gọi (hoc-sinh.html) truyền thẳng `soLieu || {}`: đọc hụt độ chính xác là
  // nó gửi `{}` xuống đây. Trước đây câu lệnh ghi đè nhận `{}` đó và XOÁ SẠCH con số
  // vừa ghi đúng lúc nãy — một lần đọc lỗi là mất độ chính xác của cả ngày.
  if (!Object.keys(moi).length) return true;
  const { error: e2 } = await sb.from("study_sessions").update({ state: moi })
    .eq("student_id", studentId).eq("kind", "flow").eq("session_date", ngay);
  // Hụt ở đây chỉ mất con số phụ cho game — dòng dấu ngày đã có, chuỗi không đứt. Trả false là em bị doạ oan (D1 A10).
  if (e2) console.warn("Chuỗi ngày học: chưa cập nhật được độ chính xác —", e2.message);
  return true;
}
async function layNgayXongFlow(studentId, tuNgay) {
  const kq = await fetchAllCo(() => sb.from("study_sessions").select("session_date")
    .eq("student_id", studentId).eq("kind", "flow").gte("session_date", tuNgay).order("session_date"));
  const tap = new Set((kq.rows || []).map(r => String(r.session_date).slice(0, 10)));
  tap.duDuLieu = kq.complete;
  tap.loiDoc = kq.complete ? null : (kq.error || null);
  return tap;
}

async function getStudentActivity(studentId, nDays = 91) {
  // ⚠️ NHỚ LẠI TRONG PHIÊN. Ba màn hình cùng hỏi hàm này (trang chủ · Ôn tập ·
  // Tiến độ) và mỗi lần là một lượt đọc 91 ngày lịch sử trả lời — đo được 0,53 MB
  // cho hai lần trên cùng một lần mở trang. Đệm có khai báo bảng nên em vừa trả
  // lời xong là nó tự bỏ; không có chuyện chuỗi ngày học hiện số cũ.
  return nhoTam(`hoatdong:${studentId}:${nDays}`, () => _getStudentActivityThat(studentId, nDays));
}
async function _getStudentActivityThat(studentId, nDays) {
  const since = new Date(Date.now() - nDays * 864e5).toISOString();
  // ⚠️ Dấu "xong flow" KHÔNG bị giới hạn nDays: chuỗi 100-500 ngày phải đếm được
  // đủ. Đọc được vì bảng này mỗi em mỗi ngày đúng một dòng — cả năm cũng chỉ vài
  // trăm dòng, khác hẳn bảng câu trả lời (vài chục nghìn dòng mỗi em).
  const [kqA, ngayRanh, ngayFlow] = await Promise.all([
    fetchAllCo(() => sb.from("question_attempts").select("word_id,result,answered_at,exercise_kind")
      .eq("student_id", studentId).gte("answered_at", since)
      .order("answered_at", { ascending: false }).order("id")),
    // Ngày rảnh cũng đọc TỪ ĐẦU như dấu flow (mỗi ngày ≤ 1 dòng, cả năm vài trăm dòng):
    // đọc 91 ngày thì chuỗi dài hơn đứt ở ngày rảnh cũ nhất — thật 120 hiện 94 (R2#9).
    layNgayRanh(studentId, "2000-01-01"),
    layNgayXongFlow(studentId, "2000-01-01")
  ]);
  // Đọc hụt bất kỳ nguồn nào là KHÔNG được phép nói ra một con số chuỗi.
  const duDuLieu = kqA.complete && ngayRanh.duDuLieu !== false && ngayFlow.duDuLieu !== false;
  const data = kqA.rows;
  const days = new Set(), byDay = {}, todayWords = new Set();
  const today = todayStr();
  const week = new Date(Date.now() - 7 * 864e5).toISOString();
  let todayCount = 0, t7 = 0, c7 = 0;
  (data || []).forEach(a => {
    // ⚠️ Lọc lượt game TRONG JS chứ không bằng .neq() dưới SQL: dòng cũ có
    // exercise_kind = NULL sẽ bị điều kiện NULL <> 'game' loại mất oan.
    if (a.exercise_kind === "game") return;
    const d = localDateStr(new Date(a.answered_at));
    days.add(d);
    // byDay chỉ dùng cho mốc 10 câu (laNgayCoHoc) → không đếm Bỏ qua (R3#4)
    if (a.result !== "skipped") byDay[d] = (byDay[d] || 0) + 1;
    if (d === today) { todayCount++; if (a.word_id) todayWords.add(a.word_id); }
    if (a.answered_at >= week) { t7++; if (a.result === "correct") c7++; }
  });
  // Ngày rảnh đứng ngang hàng với ngày có làm bài khi tính CHUỖI — đó là cả điểm
  // của nó. Nhưng KHÔNG cộng vào byDay: biểu đồ vẫn phải cho thấy hôm đó em không
  // làm câu nào, chỉ là không bị coi là nghỉ.
  //
  // ⚠️ NGÀY RẢNH CHỈ GIỮ CHUỖI, KHÔNG MỞ CHUỖI  (PG chốt 02/09/2026).
  // Em chưa từng làm bài mà ngày nào cũng mở web thì ngày nào cũng là ngày rảnh —
  // bản cũ cho em ấy chuỗi 30 ngày mà chưa học một chữ nào. Phải có ÍT NHẤT MỘT
  // ngày học thật (có làm bài, hoặc có dấu xong-flow) thì ngày rảnh mới được cộng.
  // ⚠️ Dấu xong-flow đọc từ 2000-01-01 nên nó biết cả quá khứ xa, không chỉ 91 ngày.
  // Ngày trả lời đầu tiên (cho mocTuChuoi): sớm nhất trong cửa sổ 91 ngày. Không có câu nào mà có dấu cũ = đã học
  // từ lâu; ngày sớm nhất chạm mép cửa sổ cũng thế — cả hai đều quá 7 ngày nên ra đúng mốc 20 từ.
  const ngayDau = [...days].sort()[0] || (ngayFlow.size ? "2000-01-01" : false);
  const lanHocTruoc = [...days].filter(d => d < today).sort().pop();   // ngày có làm bài gần nhất trước hôm nay
  const tungHocThat = days.size > 0 || ngayFlow.size > 0;
  if (tungHocThat) ngayRanh.forEach(d => days.add(d));
  ngayFlow.forEach(d => days.add(d));

  // ⚠️ LUẬT CHUỖI ĐỔI TỪ NGÀY NGAY_DOI_LUAT_CHUOI, KHÔNG TÍNH LẠI QUÁ KHỨ.
  //
  // PG chốt "tính mốc mới từ hôm nay trở đi": một em đang có 14 ngày liền không
  // được sáng mai mở ra thấy còn 2 ngày mà chẳng hiểu vì sao.
  //
  // Nên: ngày TRƯỚC mốc vẫn theo luật cũ (làm câu nào cũng tính), ngày TỪ mốc trở
  // đi chỉ tính khi có dấu "xong flow" hoặc "ngày rảnh".
  const ngayHocThucSu = new Set([...days].filter(d =>
    d < NGAY_DOI_LUAT_CHUOI || ngayFlow.has(d) || ngayRanh.has(d)));
  days.clear();
  ngayHocThucSu.forEach(d => days.add(d));

  // demChuoi (js/chuoi.js) — hàm đếm DUY NHẤT, có ngày đóng băng (đề xuất 17). Ngày rảnh đã nằm trong `days`.
  const dem = demChuoi(days, today);
  const streak = dem.chuoi;
  // Chuỗi vừa đứt VÌ NGHỈ: số ngày từ hôm có chuỗi gần nhất tới hôm qua. Quãng đó có hôm em làm bài (dở) thì là 0 —
  // không nói "em nghỉ" với em vẫn học. Hôm nay đã làm câu nào rồi thì cũng thôi nhắc.
  const chuoiCuoi = [...days].filter(d => d < today).sort().pop();
  const soNgayHut = !duDuLieu || streak || dem.choGiu || todayCount || !chuoiCuoi ? 0 : daysBetweenStr(chuoiCuoi, today) - 1;
  const soNgayNghi = !duDuLieu || streak || todayCount || !chuoiCuoi || lanHocTruoc > chuoiCuoi ? 0 : daysBetweenStr(chuoiCuoi, today) - 1;
  const best = Math.max(0, ...Object.values(dem.theoNgay));   // chuỗi dài nhất từng đạt
  // ⚠️ null CHỨ KHÔNG PHẢI 0. 0 nghĩa là "em đứt chuỗi rồi"; null nghĩa là
  // "web chưa biết" — hai chuyện hoàn toàn khác nhau với một em đang giữ chuỗi.
  return { streak: duDuLieu ? streak : null,
           bestStreak: duDuLieu ? best : null,
           duDuLieu, todayCount,
           todayWords: todayWords.size, todayWordIds: [...todayWords],
           byDay, ngayRanh, week: { total: t7, correct: c7 },
           // Đúng tập ngày vừa dùng đếm chuỗi (đã qua lọc ngayHocThucSu). Dải 7 ngày
           // từng tô theo nó đã bỏ ở Giấy & Mực bước 2; giữ lại vì phép thử dùng nó
           // canh luật "ngày chỉ làm câu, chưa xong flow, không vào chuỗi".
           ngayChuoi: [...days],
           // ngày đóng băng của chuỗi hiện tại — câu "được giữ chuỗi" ở khối Hôm nay (loiGiuChuoi)
           ngayDongBang: duDuLieu ? dem.ngayDongBang : [],
           // hôm qua hụt, còn đóng băng → làm xong hôm nay thì giữ được chuỗi bấy nhiêu ngày (chip + khối Hôm nay)
           choGiuChuoi: duDuLieu ? dem.choGiu : 0,
           soNgayNghi, soNgayHut, ngayDau: duDuLieu ? ngayDau : null };
}

// Thống kê theo bộ (cho trang chủ + tiến độ)
// {setId: soTuRong()} — luật đếm: congTuEm. unfinished = số từ CHƯA HỌC.
async function getSetStats(studentId, setIds, sets) {
  const stats = {};
  setIds.forEach(id => stats[id] = soTuRong());
  if (!setIds.length) return stats;
  // ⚠️ DÙNG CHUNG danh mục gọn với loadReviewBundle — xem docTuGon.
  // Trước đây hai hàm này cùng đọc vocab_words trên cùng một trang, mỗi hàm một
  // bộ cột, nên trang chủ trả tiền HAI LẦN cho cùng một danh sách từ.
  // ⚠️ DÙNG CHUNG danh mục với loadReviewBundle (docDanhMucTrangChu) — một lượt
  // đọc cho cả hai màn hình. `sets` là mảng bộ ĐẦY ĐỦ (có _deadline); chỗ gọi cũ
  // chỉ đưa danh sách mã thì vẫn chạy, chỉ là không dùng chung được đệm.
  // TỐC ĐỘ T1 (10/12/2026): ba lượt đọc dưới KHÔNG cần danh mục (chỉ lọc theo em),
  // nên chạy CÙNG LÚC với nó trong một Promise.all — thẻ bộ ở trang chủ bớt một vòng chờ.
  const dmP = docDanhMucTrangChu({ id: studentId },
                                 sets || setIds.map(id => ({ id })));
  // ⚠️ TUYỆT ĐỐI KHÔNG lọc thêm .in("word_id", ids) ở hai truy vấn dưới.
  //
  // LỖI THẬT ĐÃ GẶP (08/2026): ids ở đây là MỌI từ trong MỌI bộ em nhìn thấy —
  // với 37 bộ là hàng nghìn mã UUID. PostgREST nhét cả danh sách đó vào URL, vượt
  // giới hạn độ dài, máy chủ từ chối; fetchAll bắt lỗi rồi trả về MẢNG RỖNG.
  // Hậu quả: thẻ bộ từ ghi "0/30 từ đã học · 0 đã thuộc · 0%" và "còn 30 từ chưa
  // học → quá hạn", trong khi trang Tiến độ của chính em vẫn hiện đủ 81%, 68%,
  // "Đã thuộc" — vì trang đó chỉ lọc theo student_id. Không có lỗi nào hiện ra.
  //
  // Lọc theo student_id là ĐỦ HẸP rồi (dữ liệu của riêng em), phần còn lại lọc
  // bằng wordSet ngay trong JS — vừa đúng, vừa không phụ thuộc độ dài URL.
  const [dm, cfg, srsAll, fodAll] = await Promise.all([
    dmP,
    loadConfig(),
    // ⚠️ auto_qua_han BẮT BUỘC có trong select. Thiếu nó thì isWordDoneForDeadline()
    // nhận undefined → từ máy tự đẩy lên bậc 1 (em CHƯA trả lời lần nào) bị tính là
    // ĐÃ HỌC XONG. Thẻ bộ từ báo "xong hết" trong khi bài ôn vẫn ép em học chúng
    // mỗi ngày — hai màn hình nói ngược nhau về cùng một từ.
    // ⚠️ DÙNG CHUNG với loadReviewBundle (docSrsCuaEm). Trước đây trang chủ đọc
    // srs_states của cùng một em HAI LẦN, chỉ khác danh sách cột — hai lượt đi
    // mạng và hai lần tải cùng một thứ. `*` đã bao trọn cotSrs().
    docSrsCuaEm(studentId),
    // ⚠️ PHẢI CÓ GIỚI HẠN NGÀY. Bản cũ đọc MỌI lượt đầu ngày em từng làm, từ ngày
    // đầu tiên tới giờ — càng học lâu càng nặng, mỗi tháng thêm một ít mà không
    // lần sửa nào gây ra. Đúng loại bệnh "web chậm dần" PG bắt được 03/09/2026.
    //
    // 150 ngày (FOD_NGAY) là mốc đã có sẵn và đã có lý do: công thức mức nhớ chỉ
    // nhìn 5 lượt GẦN NHẤT của mỗi từ, mà khoảng ôn dài nhất chỉ ~30 ngày — xem
    // chú thích ở docFodChoMucNho, đường của trang thầy/cô vốn đã dùng đúng mốc này.
    // Chỗ này bị bỏ quên, nên hai trang đọc cùng một thứ bằng hai luật khác nhau.
    //
    // ⚠️ ĐÁNH ĐỔI, nói thẳng: ô "học xong bộ ngày nào" (doneOn) của một bộ em đã
    // học xong CÁCH ĐÂY HƠN 150 NGÀY sẽ để trống thay vì hiện ngày. Sai về phía
    // AN TOÀN (không biết thì không nói), và hạn nộp thì bao giờ cũng gần đây.
    fetchAllStrict(() => sb.from("question_attempts").select("word_id,result,answered_at")
      .eq("student_id", studentId).eq("is_first_of_day", true)
      .gte("answered_at", mocFodTrangEm())
      .order("answered_at", { ascending: false }).order("id"))
  ]);
  const words = dm.tu || [];
  // ⚠️ TỔNG SỐ TỪ lấy từ `dem` chứ KHÔNG đếm danh sách. Khi kho đã chạy V23,
  // danh sách chỉ còn từ CỦA EM — đếm nó thì bộ em chưa đụng tới hiện "0 từ",
  // đúng lỗi mà chú thích dài phía trên hàm này cảnh báo.
  const wordSet = {}; words.forEach(w => { wordSet[w.id] = w.set_id; });
  setIds.forEach(id => { if (stats[id]) stats[id].total = dm.dem[id] || 0; });
  const srs = (srsAll || []).filter(s => wordSet[s.word_id]);
  const fods = (fodAll || []).filter(a => wordSet[a.word_id]);
  const fodTheoTu = {};
  // NGÀY EM HỌC TỪ NÀY LẦN ĐẦU. fods xếp mới nhất trước, nên phần tử CUỐI của mỗi
  // từ là lượt đầu ngày sớm nhất = hôm em bắt đầu học từ đó.
  // Cần để trả lời "em nộp đúng hạn hay muộn", vì trước đây web chỉ nhìn "hạn đã
  // qua chưa tính tới HÔM NAY" nên em học xong từ hai ngày trước hạn vẫn bị ghi
  // "nộp muộn" chỉ vì hôm nay hạn đã trôi qua.
  const ngayHocDau = {};
  (fods || []).forEach(a => {
    (fodTheoTu[a.word_id] = fodTheoTu[a.word_id] || []).push(a.result === "correct");
    // ⚠️ NGÀY VIỆT NAM, không cắt chuỗi UTC. Lượt trả lời lúc 02:51 sáng giờ Việt
    // Nam có dấu thời gian UTC là 19:51 hôm TRƯỚC, nên slice(0,10) lùi mất một
    // ngày — đủ để biến "nộp đúng hạn" thành "nộp muộn".
    ngayHocDau[a.word_id] = ngayVN(new Date(a.answered_at));   // fods giảm dần → ghi đè tới cái sớm nhất
  });
  const seen = new Set();
  (srs || []).forEach(s => {
    const sid = wordSet[s.word_id]; const g = stats[sid];
    if (!g) return;
    seen.add(s.word_id);
    // Ngưỡng MỀM 75% — và CHỈ ở đây, vì hàm này chỉ chạy cho TRANG CỦA EM.
    // ⚠️ Chú thích cũ ghi "giống bảng bên quản trị": KHÔNG CÒN ĐÚNG. Trang thầy/cô
    // đã chuyển hẳn sang chuẩn chặt bậc 5 (nhomTuChoGiaoVien) — xem chú thích ở
    // looksMastered. Hai bên cố ý đo bằng hai thước: em cần được động viên, PG cần
    // con số thật để quyết định dạy lại hay giao thêm.
    // Chuẩn chặt (bậc 5 + đủ ngày đúng) mất hơn 55 ngày mới đạt nên thẻ bộ từ của
    // em sẽ treo mãi ở 0. Chỉ đổi cách HIỂN THỊ — lịch ôn vẫn chạy theo isMastered.
    congTuEm(g, s, memoryPercentV3(cfg, s, fodTheoTu[s.word_id] || [], false));
    // Em học xong CẢ BỘ vào ngày em học nốt từ cuối cùng → lấy ngày MUỘN NHẤT
    // trong các "ngày học đầu" của từng từ.
    const nd = ngayHocDau[s.word_id];
    if (laTuDaHoc(s) && !laDaRetire(s) && nd && (!g.doneOn || nd > g.doneOn)) g.doneOn = nd;
  });
  const daDung = {};
  seen.forEach(id => { const sid = wordSet[id]; if (sid && stats[sid]) daDung[sid] = (daDung[sid] || 0) + 1; });
  // ============================================================
  // NHÓM "GỌN": TỪ ĐÃ NẰM IM — DỰNG LẠI ĐÚNG TỪNG CON SỐ TỪ SỐ ĐẾM
  // ============================================================
  // ⚠️ ĐÂY LÀ CHỖ DỄ LÀM MẤT SỐ LIỆU NHẤT CỦA CẢ BẢN SỬA. Đọc hết trước khi đụng.
  //
  // Kho đã chạy V23 thì những từ đã hoàn tất bậc 5 / đã được duyệt cho nghỉ VÀ
  // không còn lượt đầu ngày nào trong cửa sổ KHÔNG về dưới dạng danh sách nữa —
  // chỉ về dưới dạng SỐ ĐẾM, nhóm theo (bộ, bậc, mấy cái cờ).
  //
  // Vì sao dựng lại được ĐÚNG: mọi nhánh trong vòng lặp phía trên, với những từ
  // này, chỉ phụ thuộc vào đúng mấy trường ấy —
  //   • laTuDaHoc · laTuDangHoc → đã nghỉ / auto_qua_han / bậc / hoàn tất bậc 5
  //   • laChoDuyet · laDaRetire → self_retired · is_retired
  //   • mastered               → mức nhớ, mà LỊCH SỬ RỖNG (đó là định nghĩa của
  //                              nhóm này) nên mức nhớ chỉ còn phụ thuộc BẬC
  //   • doneOn                 → đọc từ lượt đầu ngày; rỗng → vốn đã để trống
  //   • due / overdue          → overdueDays trả null cho CẢ HAI loại từ này
  // Nên truyền một dòng srs GIẢ mang đúng mấy trường ấy là ra y hệt.
  (dm.cu || []).forEach(g => {
    const st = stats[g.set_id];
    if (!st || !g.n) return;
    const gia = { stage: g.stage, is_retired: !!g.rt, self_retired: !!g.sr,
                  auto_qua_han: !!g.auto, next_review_date: null,
                  [COT_HOAN_TAT]: g.xong ? "cu" : null };
    daDung[g.set_id] = (daDung[g.set_id] || 0) + g.n;
    // Lịch sử rỗng — truyền thẳng mảng rỗng cho thấy rõ điều đó.
    congTuEm(st, gia, memoryPercentV3(cfg, gia, [], false), { n: g.n });
  });

  // Từ chưa có dòng srs_states nào = chưa đụng tới → cũng là chưa học xong.
  // ⚠️ TÍNH BẰNG PHÉP TRỪ, không duyệt danh sách từ: khi kho đã chạy V23 thì danh
  // sách chỉ còn từ của em, nên duyệt nó sẽ đếm ra 0 và mọi bộ chưa học đều báo
  // "đã xong". Tổng số từ trừ đi số từ em đã đụng tới mới là con số đúng, và nó
  // đúng ở CẢ HAI đường (có V23 hay chưa).

  setIds.forEach(id => {
    const g = stats[id];
    if (g) g.unfinished += Math.max(0, (g.total || 0) - (daDung[id] || 0));
  });
  return stats;
}

// Dữ liệu trang "Tiến độ của tôi"
// ============================================================
// NHỊP HỌC: TUẦN NÀY SO VỚI TUẦN TRƯỚC
// ============================================================
// Trang Tiến độ cho em biết đang Ở ĐÂU, nhưng không cho biết đang đi NHANH hay
// CHẬM LẠI — mà đó mới là thứ em tự điều chỉnh được ngay trong tuần.
//
// Đếm theo SỐ TỪ chứ không phải số câu: làm 40 câu của 5 từ không phải là học
// nhiều. Và chỉ tính lượt ĐẦU TIÊN trong ngày (is_first_of_day) — đúng thước đo
// mà thuật toán ôn tập dùng, nên con số này khớp với tiến độ thật.
function nhipHocTheoTuan(atts) {
  const moc = n => new Date(Date.now() - n * 864e5).toISOString();
  const moc7 = moc(7), moc14 = moc(14);
  const nay = new Set(), truoc = new Set();
  (atts || []).forEach(a => {
    if (!a.is_first_of_day || !a.answered_at) return;
    if (a.answered_at >= moc7) nay.add(a.word_id);
    else if (a.answered_at >= moc14) truoc.add(a.word_id);
  });
  return { tuanNay: nay.size, tuanTruoc: truoc.size };
}

async function loadMyProgress(student) {
  const sets = await getVisibleSets(student);
  const setIds = sets.map(s => s.id);
  if (!setIds.length) return { sets, rows: [], nhip: { tuanNay: 0, tuanTruoc: 0 } };
  const [words, srs, luot, marks] = await Promise.all([
    // Lấy kèm nghĩa ĐẦU TIÊN để trang Tiến độ hiện được nghĩa ngắn cạnh mỗi từ
    // (không lấy đồng nghĩa/ví dụ cho nhẹ — trang này chỉ cần nhắc nghĩa là đủ).
    // ⚠️ STRICT. Trang Tiến độ là chỗ em tự đánh giá mình. Đọc hụt là ô "Từ đã
    // thuộc" tụt xuống mà không có lời giải thích nào — em tưởng mình quên hết.
    docTuCuaBo(setIds),
    // ⚠️ DÙNG CHUNG một lượt đọc với trang chủ (docSrsCuaEm) — em bấm sang Tiến độ
    // ngay sau khi mở trang thì không phải tải lại bảng ấy lần nữa.
    docSrsCuaEm(student.id),
    // Loại lượt chơi game: trả lời vội khi chạy đua không phản ánh đúng mức nhớ,
    // tính vào đây sẽ làm tụt oan tỷ lệ đúng và mức thuộc của từ.
    docLuotTheoTu(student.id),
    fetchAllStrict(() => sb.from("flashcard_marks").select("word_id").eq("student_id", student.id).order("id"))
  ]);
  const srsMap = {}; (srs || []).forEach(s => srsMap[s.word_id] = s);
  // BỘ CỦA LỚP CŨ (A1, 23/12/2026): em đổi lớp thì bộ cũ không còn thấy, nhưng từ đang học dở vẫn vào bài ôn → phải
  // hiện ở Tiến độ, không thì em ôn 20 từ mà trang này ghi "0 từ đang học". Không có từ nào như thế thì không tốn lượt mạng.
  const thay = new Set((words || []).map(w => w.id));
  const maCu = (srs || []).filter(s => (s.stage || 0) > 0 && !laDaRetire(s) && !daHoanTatBac5(s) && !thay.has(s.word_id)).map(s => s.word_id);
  const tuCu = await docTheoLo(maCu, lo => sb.from("vocab_words")
    .select("id,term,phonetic,set_id,word_senses(definition,sort_order),vocab_sets(title)").in("id", lo).order("term").order("id"),
    "Không tải được từ của lớp cũ");
  const boCu = [...new Map(tuCu.map(w => [w.set_id, { id: w.set_id, title: w.vocab_sets?.title || "Bộ cũ", _via: "cu",
    vocab_set_groups: { name: "Bộ của lớp cũ", sort_order: 1e9 } }])).values()];
  const markSet = new Set((marks || []).map(m => m.word_id));
  const agg = luot.theoTu;
  const cfg = await loadConfig();
  // PHẠM VI CỦA EM: bộ được GIAO (cá nhân/lớp) + bộ công khai em đã CHỦ ĐỘNG học.
  // Bộ công khai chưa đụng tới KHÔNG được tính vào thống kê — nếu không, ô
  // "Từ đã thuộc" sẽ lấy mẫu số là toàn bộ từ của cả hệ thống (vd 12/3000),
  // nhìn như em chưa học gì dù thực tế đã thuộc gần hết bài được giao.
  // "Đã học" theo laTuDaHoc: chỉ xem thẻ thì chưa kéo bộ chung vào (A19).
  const daHoc = new Set((words || []).filter(w => laTuDaHoc(srsMap[w.id])).map(w => w.set_id));
  const trongPhamVi = new Set(
    sets.filter(s => s._via !== "public" || daHoc.has(s.id)).concat(boCu).map(s => s.id));

  const rows = (words || []).concat(tuCu).map(w => {
    const st = srsMap[w.id] || null;
    const g = agg[w.id] || { correct: 0, wrong: 0, skipped: 0, fod: [] };
    const fc = markSet.has(w.id);
    return { ...w,
             word_senses: (w.word_senses || []).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)),
             _srs: st, _agg: g, _fc: fc, _pct: memoryPercentV3(cfg, st, g.fod, fc),
             // "Nhớ tốt" KHÔNG cộng 5% thẻ — đúng như thẻ bộ và chi tiết bộ (getSetStats,
             // soLieuBo). Thanh % vẫn dùng _pct có thẻ. Rà soát 25/11, V6.
             _pctNho: memoryPercentV3(cfg, st, g.fod, false),
             _mine: trongPhamVi.has(w.set_id) };
  });
  return { sets: sets.concat(boCu), rows, mySetIds: trongPhamVi, nhip: luot.nhip };
}

// ============================================================
// ĐOÁN CÂU HỎI ĐANG NÓI VỀ NGHĨA NÀO (cho từ đa nghĩa)
// ============================================================
// Bảng questions có cột sense_id nhưng hàng trăm câu cũ đều để trống, nên câu
// "The army will attack at dawn" vẫn có thể bị dùng để hỏi nghĩa danh từ
// "cuộc tấn công". Gán tay từng câu thì quá lâu.
//
// Có HAI tín hiệu đủ chắc để máy tự đoán:
//   1. Câu TRÙNG với câu ví dụ của một nghĩa → chắc chắn là nghĩa đó. Riêng các
//      câu do nút "Dựng câu từ ví dụ sẵn có" sinh ra đều rơi vào nhóm này.
//   2. TỪ LOẠI suy từ ngữ cảnh: "the ___" là danh từ, "will ___" là động từ,
//      "very ___" là tính từ. Chỉ nhận khi từ loại đoán được khớp với ĐÚNG MỘT
//      nghĩa — hai nghĩa cùng từ loại thì máy không có cơ sở nào để chọn.
//
// Không đoán bừa: không đủ căn cứ thì trả null để thầy/cô tự quyết.
const _POS_N = /^(n|noun|danh)/i, _POS_V = /^(v|verb|đph|động)/i;
const _POS_ADJ = /^(adj|a|tính)/i, _POS_ADV = /^(adv|trạng)/i;
function chuanPos(p) {
  const t = String(p || "").trim();
  if (_POS_N.test(t)) return "n";
  if (_POS_V.test(t)) return "v";
  if (_POS_ADJ.test(t)) return "adj";
  if (_POS_ADV.test(t)) return "adv";
  return "";
}
// Các từ đứng TRƯỚC đủ sức chỉ ra từ loại của từ ngay sau nó.
const _TRUOC_N = new Set("a an the this that these those his her its their our my your some any each every another".split(" "));
const _TRUOC_V = new Set("to will would can could may might must should shall do does did have has had let".split(" "));
const _TRUOC_ADJ = new Set("very more most quite rather so too less least extremely fairly".split(" "));

function doanTuLoaiTrongCau(cau, dapAn) {
  const chu = String(cau || "").match(/[A-Za-z][A-Za-z'-]*/g) || [];
  const i = chu.findIndex(t => t.toLowerCase() === String(dapAn || "").toLowerCase());
  if (i < 0) return "";
  const truoc = (chu[i - 1] || "").toLowerCase();
  const sau = (chu[i + 1] || "").toLowerCase();
  if (_TRUOC_ADJ.has(truoc)) return "adj";
  if (_TRUOC_V.has(truoc)) return "v";
  // "the ___ of", "an ___" → danh từ. Nhưng "the ___ population" thì từ đứng
  // giữa mạo từ và danh từ lại là TÍNH TỪ, nên phải xét cả từ đứng sau.
  if (_TRUOC_N.has(truoc)) return sau && !["of", "is", "was", "are", "were", "has", "have"].includes(sau) ? "adj" : "n";
  if (/ly$/.test(String(dapAn))) return "adv";
  return "";
}

// ============================================================
// "ĐA NGHĨA" THẬT hay CHỈ KHÁC TỪ LOẠI?
// ============================================================
// collapse có 2 nghĩa: "(n.) sự sụp đổ" và "(v.) sụp đổ" — nhưng đó là MỘT nghĩa
// ở hai từ loại, không phải hai nghĩa khác nhau. Bắt thầy/cô soạn câu riêng cho
// từng cái là bắt làm việc thừa, và báo đỏ "chưa có câu riêng" là báo động nhầm.
//
// Khác hẳn với attack: "(n.) cuộc tấn công" và "(v.) tấn công, công kích" —
// nghĩa động từ có thêm sắc thái "công kích" nên đây là đa nghĩa thật.
//
// Cách phân biệt: bỏ các tiền tố danh-từ-hoá tiếng Việt (sự, việc, cuộc…) rồi so
// phần lõi. Lõi giống nhau = cùng nghĩa, chỉ khác từ loại.
const _TIEN_TO_DANH_TU = /^(sự việc|sự|việc|cuộc|cái|người|tính|độ|sức|niềm|nỗi)\s+/;
function loiNghia(def) {
  let t = String(def || "").toLowerCase().trim()
    .replace(/[.,;()]/g, " ").replace(/\s+/g, " ").trim();
  // chỉ lấy phần trước dấu phẩy đầu tiên đã bị thay bằng khoảng trắng ở trên,
  // nên so cả chuỗi; bỏ tiền tố danh từ hoá (có thể lặp: "sự việc học")
  for (let i = 0; i < 2; i++) t = t.replace(_TIEN_TO_DANH_TU, "");
  return t.trim();
}
// "mot-nghia" | "khac-tu-loai" (cùng nghĩa, khác từ loại) | "khac-nghia"
function kieuDaNghia(senses) {
  const ds = (senses || []).filter(x => x && x.id);
  if (ds.length < 2) return "mot-nghia";
  const pos = ds.map(d => chuanPos(d.part_of_speech));
  // phải mỗi nghĩa một từ loại RÕ RÀNG và không trùng nhau
  if (pos.some(p => !p) || new Set(pos).size !== pos.length) return "khac-nghia";
  const loi = ds.map(d => loiNghia(d.definition));
  return new Set(loi).size === 1 ? "khac-tu-loai" : "khac-nghia";
}

// Trả về { sense_id, mucDo: "chac" | "kha", viDo } hoặc null khi không đủ căn cứ.
function doanNghiaChoCau(cau, dapAn, senses) {
  const ds = (senses || []).filter(x => x && x.id);
  if (ds.length < 2) return null;            // từ một nghĩa thì không có gì để đoán

  // (1) trùng câu ví dụ — chắc chắn
  const gon = t => String(t || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const c = gon(cau);
  const trung = ds.find(d => d.example_sentence && gon(d.example_sentence) === c);
  if (trung) return { sense_id: trung.id, mucDo: "chac", viDo: "trùng câu ví dụ của nghĩa này" };

  // (2) từ loại suy từ ngữ cảnh — chỉ nhận khi khớp đúng MỘT nghĩa
  const pos = doanTuLoaiTrongCau(cau, dapAn);
  if (!pos) return null;
  const hop = ds.filter(d => chuanPos(d.part_of_speech) === pos);
  if (hop.length !== 1) return null;
  const ten = pos === "n" ? "danh từ" : pos === "v" ? "động từ" : pos === "adj" ? "tính từ" : "trạng từ";
  // Từ chỉ khác TỪ LOẠI (cùng một nghĩa) thì đoán theo ngữ cảnh là chắc chắn:
  // không có rủi ro chọn nhầm sang một nghĩa mang sắc thái khác.
  const chac = kieuDaNghia(ds) === "khac-tu-loai";
  return { sense_id: hop[0].id, mucDo: chac ? "chac" : "kha",
           viDo: chac ? `cùng nghĩa, chỉ khác từ loại — ngữ cảnh cho thấy đây là ${ten}`
                      : `ngữ cảnh cho thấy đây là ${ten}` };
}

// ============================================================
// NHẬN DIỆN DẠNG TỪ (morphology) — cho Kho câu hỏi
// wordsMatch(a, b): true nếu a là 1 dạng chia của b (hoặc ngược lại):
//  - danh từ số nhiều (+s/es/ies/ves, số nhiều bất quy tắc)
//  - động từ ngôi 3 (+s/es), quá khứ/quá khứ phân từ (+ed có/không quy tắc + bất quy tắc),
//    V-ing (thì tiếp diễn), so sánh hơn/nhất của tính từ.
// ============================================================
const IRREG_V = {
  arise:["arose","arisen"], awake:["awoke","awoken"], be:["was","were","been","is","are","am"],
  bear:["bore","borne"], beat:["beat","beaten"], become:["became","become"], begin:["began","begun"],
  bend:["bent"], bet:["bet"], bind:["bound"], bite:["bit","bitten"], bleed:["bled"], blow:["blew","blown"],
  break:["broke","broken"], bring:["brought"], build:["built"], burn:["burnt","burned"], buy:["bought"],
  catch:["caught"], choose:["chose","chosen"], come:["came"], cost:["cost"], cut:["cut"], deal:["dealt"],
  dig:["dug"], do:["did","done","does"], draw:["drew","drawn"], dream:["dreamt","dreamed"],
  drink:["drank","drunk"], drive:["drove","driven"], eat:["ate","eaten"], fall:["fell","fallen"],
  feed:["fed"], feel:["felt"], fight:["fought"], find:["found"], fly:["flew","flown"],
  forget:["forgot","forgotten"], forgive:["forgave","forgiven"], freeze:["froze","frozen"],
  get:["got","gotten"], give:["gave","given"], go:["went","gone","goes"], grow:["grew","grown"],
  hang:["hung"], have:["had","has"], hear:["heard"], hide:["hid","hidden"], hit:["hit"], hold:["held"],
  hurt:["hurt"], keep:["kept"], know:["knew","known"], lay:["laid"], lead:["led"],
  learn:["learnt","learned"], leave:["left"], lend:["lent"], let:["let"], lie:["lay","lain"],
  light:["lit","lighted"], lose:["lost"], make:["made"], mean:["meant"], meet:["met"], pay:["paid"],
  put:["put"], read:["read"], ride:["rode","ridden"], ring:["rang","rung"], rise:["rose","risen"],
  run:["ran","run"], say:["said"], see:["saw","seen"], sell:["sold"], send:["sent"], set:["set"],
  shake:["shook","shaken"], shine:["shone"], shoot:["shot"], show:["showed","shown"], shut:["shut"],
  sing:["sang","sung"], sink:["sank","sunk"], sit:["sat"], sleep:["slept"], speak:["spoke","spoken"],
  spend:["spent"], spread:["spread"], stand:["stood"], steal:["stole","stolen"], stick:["stuck"],
  strike:["struck"], swim:["swam","swum"], swing:["swung"], take:["took","taken"], teach:["taught"],
  tear:["tore","torn"], tell:["told"], think:["thought"], throw:["threw","thrown"],
  understand:["understood"], wake:["woke","woken"], wear:["wore","worn"], win:["won"],
  write:["wrote","written"]
};
const IRREG_N = {
  man:"men", woman:"women", child:"children", foot:"feet", tooth:"teeth", goose:"geese", mouse:"mice",
  person:"people", life:"lives", leaf:"leaves", knife:"knives", wife:"wives", half:"halves",
  wolf:"wolves", shelf:"shelves", loaf:"loaves", thief:"thieves", potato:"potatoes", tomato:"tomatoes",
  hero:"heroes", echo:"echoes", datum:"data", criterion:"criteria", phenomenon:"phenomena",
  analysis:"analyses", basis:"bases", crisis:"crises", thesis:"theses", fungus:"fungi", cactus:"cacti",
  nucleus:"nuclei", syllabus:"syllabi", medium:"media", curriculum:"curricula", ox:"oxen"
};
const _VOWELS = "aeiou";
function _isCVC(w) {
  if (w.length < 3) return false;
  const a = w[w.length - 3], b = w[w.length - 2], c = w[w.length - 1];
  if ("wxy".includes(c)) return false;
  return !_VOWELS.includes(a) && _VOWELS.includes(b) && !_VOWELS.includes(c);
}
// Đếm CỤM nguyên âm ≈ đếm âm tiết. Đủ chính xác cho việc duy nhất nó phục vụ:
// biết một từ có đúng MỘT âm tiết hay không.
function _soAmTiet(w) {
  const m = String(w).toLowerCase().match(/[aeiouy]+/g);
  return m ? m.length : 0;
}
// ============================================================
// CHIA DẠNG TỪ — dùng cho phương án nhiễu của câu điền từ
// ============================================================
// PG báo bằng ảnh: câu "She ______ the missing information" có đáp án "supplied",
// ba phương án nhiễu là speech / background / wet. Chỉ mỗi đáp án ở dạng quá khứ,
// nên em khoanh trúng mà không cần biết nghĩa — câu hỏi không đo được gì cả.
const _themS = w =>
  /(s|x|z|ch|sh)$/.test(w) ? w + "es"
  : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies"
  : /o$/.test(w) ? w + "es" : w + "s";
// Động từ kết thúc bằng phụ âm + "ic" chèn thêm "k" trước đuôi: panic → panicked,
// picnic → picnicked, mimic → mimicked. Không có chữ "k" thì "paniced" đọc thành
// /pəˈnaɪst/ — tiếng Anh thêm "k" đúng để giữ âm /k/. Luật này KHÔNG có ngoại lệ
// đáng kể, nên viết thẳng thành luật thay vì nhét vào bảng bất quy tắc.
const _laDuoiIC = w => /[^aeiou]ic$/.test(w);
const _themEd = w =>
  _laDuoiIC(w) ? w + "ked"
  : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ied"
  : w.endsWith("e") ? w + "d"
  : _isCVC(w) ? w + w.slice(-1) + "ed" : w + "ed";
const _themIng = w =>
  _laDuoiIC(w) ? w + "king"
  : w.endsWith("ie") ? w.slice(0, -2) + "ying"
  : (w.endsWith("e") && !/(ee|oe|ye)$/.test(w)) ? w.slice(0, -1) + "ing"
  : _isCVC(w) ? w + w.slice(-1) + "ing" : w + "ing";

// Đáp án đang ở dạng nào so với từ gốc?
function dangCuaDapAn(goc, dapAn) {
  const g = String(goc || "").toLowerCase().trim();
  const a = String(dapAn || "").toLowerCase().trim();
  if (!g || !a || g === a) return "goc";
  if (a === _themS(g)) return "s";
  if (a === _themEd(g)) return "ed";
  if (a === _themIng(g)) return "ing";
  // Bất quy tắc (go → went): không suy ra được luật để áp cho từ khác, nhưng đây
  // vẫn là dạng quá khứ, nên chia -ed cho các phương án nhiễu là hợp lý nhất.
  if ((IRREG_V[g] || []).includes(a)) return "ed";
  return "khac";        // không nhận ra → giữ nguyên dạng gốc cho mọi phương án
}
function chiaTheoDang(w, dang) {
  const x = String(w || "").toLowerCase().trim();
  return dang === "s" ? _themS(x) : dang === "ed" ? _themEd(x) : dang === "ing" ? _themIng(x) : x;
}
// Phương án nhiễu CÙNG DẠNG với đáp án.
// ⚠️ Chỉ chia dạng cho từ CÓ NGHĨA ĐỘNG TỪ. Chia "speech" thành "speeched" là tạo
// ra một từ không tồn tại — nhìn phát biết sai ngay, còn tệ hơn cả lỗi ban đầu.
// Không đủ động từ trong bộ thì phần còn lại để nguyên dạng gốc, đúng như PG chốt
// ("nếu không tốt nhất là cho bản từ gốc hết").
// ⚠️ TRẢ VỀ NHIỀU HƠN SỐ CẦN. Bên gọi còn phải LỌC TRÙNG (cùng một từ có thể nằm
// ở hai bộ), nên cắt đúng 3 ở đây là nhiều khi chỉ còn 2 phương án khác nhau và
// cả câu bị bỏ. Lấy dư 12 cái cho bên gọi chọn.
function nhieuCungDang(w, allWords, dang) {
  const khac = shuffle((allWords || []).filter(x => x.id !== w.id));
  const LAY = 12;
  if (dang === "goc" || dang === "khac") return khac.map(x => x.term).slice(0, LAY);
  const laDongTu = x => (x.word_senses || [])
    .some(se => /^v/i.test(String(se.part_of_speech || "").trim()));
  return [...khac.filter(laDongTu).map(x => chiaTheoDang(x.term, dang)),
          ...khac.filter(x => !laDongTu(x)).map(x => x.term)].slice(0, LAY);
}

// ============================================================
// CHỈ HAI LUẬT, VÀ PHẢI BIẾT TỪ LOẠI  (PG chốt 27/08/2026)
// ============================================================
// Trước đây máy sinh MỌI đuôi có thể nghĩ ra cho mọi từ, bất kể từ đó là danh từ
// hay động từ. Hậu quả thật, em gõ vào đều được chấm ĐÚNG:
//   taked (take) · studyed · studys (study) · paniced (panic) · gos (go)
//   believes (cho từ "belief" — đó là dạng của "believe", một từ khác hẳn)
// Và ngược lại "panicked" — dạng đúng duy nhất của "panic" — bị chấm SAI.
//
// Nay đúng hai luật, không hơn:
//   1. Từ gốc thì luôn đúng.
//   2. ĐỘNG TỪ  → thêm các dạng chia hợp lệ (s/es · ed · ing · bất quy tắc).
//      DANH TỪ  → thêm dạng số nhiều hợp lệ.
//      Tính từ / trạng từ → KHÔNG sinh đuôi nào (so sánh hơn/nhất đã bỏ từ trước,
//      xem §6a-3vicies: "corn" đẻ ra "corner" là một từ khác hẳn).
//      Không biết từ loại → CHỈ từ gốc.
//
// ⚠️ Vì sao phải biết từ loại: "belief" là danh từ nên số nhiều là "beliefs";
// luật "f → ves" chỉ đúng với knife/wife/leaf… và những từ đó đã nằm sẵn trong
// bảng IRREG_N. Sinh bừa "believes" là nhận một từ khác hẳn nghĩa.
//
// ⚠️ CHỖ NÀY CHỈ PHỤC VỤ PHÍA THẦY/CÔ (PG chốt 27/08/2026).
// Nó trả lời câu "chữ **adapted** thầy vừa dán là của từ nào trong kho?" — một GỢI Ý,
// và thầy/cô nhìn thấy kết quả rồi sửa được ngay tại chỗ. Đoán hụt thì hiện "chưa gắn
// được — chọn từ ở ô bên", chỉ tốn một cú bấm.
//
// ⚠️ CHẤM BÀI CỦA EM KHÔNG ĐI QUA ĐÂY NỮA. Ở đó đoán sai là em bị chấm sai mà không
// ai biết, nên chỗ đó chỉ còn hai luật cứng: từ gốc, và đúng chữ trong `**...**` mà
// thầy/cô đã soạn. Xem checkTyped.

// Gom mọi từ loại của một từ. Từ đa nghĩa như "attack" vừa là danh từ vừa là động
// từ, nên nhận CẢ "attacks" (số nhiều) lẫn "attacked" (quá khứ) đều đúng.
function posCuaTu(w) {
  return ((w && w.word_senses) || []).map(se => se && se.part_of_speech).filter(Boolean).join(" ");
}
// Một ô "từ loại" có thể ghi "verb", "v", "v.", thậm chí "noun/verb". Tách ra rồi
// quy về mã ngắn bằng chuanPos — đừng đòi thầy/cô gõ đúng một chữ duy nhất.
function _cacPos(pos) {
  const ra = new Set();
  for (const m of String(pos || "").split(/[^A-Za-z]+/)) {
    const p = chuanPos(m);
    if (p) ra.add(p);
  }
  return ra;
}
// Các dạng "-ed" hợp lệ của một động từ có quy tắc.
// ⚠️ Từ NHIỀU âm tiết nhận CẢ HAI (visit → visited · prefer → preferred): gấp đôi
// phụ âm hay không là do TRỌNG ÂM, mà trọng âm thì đoán không nổi. Nhận dư một
// dạng chỉ làm phép chấm dễ hơn một chút; nhận thiếu là chấm SAI một em gõ đúng —
// hai cái hại đó không cùng cỡ. Từ MỘT âm tiết thì chắc chắn gấp đôi (hop→hopped),
// nên chỉ nhận dạng gấp đôi, đúng luật đã chốt ở §6a-3vicies.
function _dangEd(w) {
  if (_laDuoiIC(w)) return [w + "ked"];
  if (/[^aeiou]y$/.test(w)) return [w.slice(0, -1) + "ied"];
  if (w.endsWith("e")) return [w + "d"];
  if (_isCVC(w)) return _soAmTiet(w) === 1
    ? [w + w.slice(-1) + "ed"] : [w + "ed", w + w.slice(-1) + "ed"];
  return [w + "ed"];
}
function _dangIng(w) {
  if (_laDuoiIC(w)) return [w + "king"];
  if (w.endsWith("ie")) return [w.slice(0, -2) + "ying"];
  if (w.endsWith("e") && !/(ee|oe|ye)$/.test(w)) return [w.slice(0, -1) + "ing"];
  if (_isCVC(w)) return _soAmTiet(w) === 1
    ? [w + w.slice(-1) + "ing"] : [w + "ing", w + w.slice(-1) + "ing"];
  return [w + "ing"];
}
// Danh sách dạng được chấp nhận cho `word` khi nó mang từ loại `pos`.
// Không truyền pos = không biết từ loại = chỉ từ gốc.
function inflectForms(word, pos) {
  const w = String(word || "").toLowerCase().trim();
  const set = new Set();
  if (!w) return set;
  set.add(w);
  const loai = _cacPos(pos);
  if (loai.has("v")) {
    set.add(_themS(w));
    _dangIng(w).forEach(x => set.add(x));
    // ⚠️ Động từ bất quy tắc thì KHÔNG nhận dạng "-ed" có quy tắc nữa: đó chính là
    // chỗ "taked" lọt qua. Bảng IRREG_V đã ghi đủ took/taken.
    if (IRREG_V[w]) IRREG_V[w].forEach(x => set.add(x));
    else _dangEd(w).forEach(x => set.add(x));
  }
  if (loai.has("n")) {
    // Số nhiều bất quy tắc thì CHỈ dạng bất quy tắc — "childs" không phải tiếng Anh.
    if (IRREG_N[w]) set.add(IRREG_N[w]);
    else set.add(_themS(w));
  }
  return set;
}
// `marked` có phải là một dạng hợp lệ của `term` (từ loại `pos`) không?
// ⚠️ MỘT CHIỀU: term là từ gốc trong kho, marked là chữ em gõ hoặc chữ trong câu.
// Bản cũ so cả hai chiều rồi còn "rút gọn về gốc" nữa, và chính hai lối đó đã cho
// "hoped" khớp với "hop". Bỏ hẳn, chỉ còn đúng một lối đi.
function wordsMatch(marked, term, pos) {
  const a = String(marked || "").toLowerCase().trim();
  const b = String(term || "").toLowerCase().trim();
  if (!a || !b) return false;
  if (a === b) return true;
  return inflectForms(b, pos).has(a);
}
// ============================================================
// BIỂU ĐỒ SVG đơn giản (không cần thư viện ngoài)
// ============================================================
// Chuỗi hoạt động N ngày gần nhất: trả về {days:[YYYY-MM-DD], count:[], acc:[0..1|null]}
// tuDangHocTheoEm — { mã em: số từ đang học }. Chỉ cần khi xem CẢ LỚP, để đường
// vào thứ ba của laNgayCoHoc (ngày rảnh hợp lệ) xét được ngưỡng 20 từ cho TỪNG em.
// Trang thầy/cô đã có sẵn con số ấy (pgStat[...].learned), không phải đọc thêm gì.
async function activitySeries(studentIds, nDays, tuDangHocTheoEm = null) {
  const days = [];
  for (let i = nDays - 1; i >= 0; i--) days.push(addDaysStr(-i));
  const since = dauNgayVN(days[0]);
  // ⚠️ Biểu đồ đọc hụt thì cột THẤP ĐI chứ không biến mất — nhìn như em lười
  // hẳn đi mấy hôm. Trả kèm cờ để chỗ vẽ nói rõ "chưa tải đủ" thay vì vẽ bừa.
  // ⚠️ CHIA LÔ khi xem CẢ LỚP. Lớp đông là mấy chục mã nhồi vào một URL; chạm trần
  // thì cả biểu đồ của lớp trống trơn. Gộp cờ "đọc đủ chưa" của mọi lô: một lô hụt
  // là cả biểu đồ phải coi như chưa đủ, không được vẽ như thật.
  // ============================================================
  // CẢ LỚP thì hỏi bản ĐÃ GOM SẴN; MỘT EM thì vẫn hỏi thẳng
  // ============================================================
  // ⚠️ Đây từng là câu đọc tốn lượt mạng nhất tab "Lớp & Học sinh": đo được 22
  // lượt cho một lần vẽ biểu đồ, vì nó tải từng dòng trả lời của cả lớp về rồi
  // chỉ để đếm theo ngày. Nay dùng chung đúng một lượt đọc với các ô số ở trên.
  //
  // ⚠️ NHƯNG CHỈ CHO TRANG THẦY/CÔ. Bản gom sẵn chứa số liệu của MỌI em; trang của
  // học sinh (mountActivity("pg-chart", student.id)) truyền vào MỘT mã em, và ở đó
  // ta vẫn hỏi đúng phần của em ấy — không kéo số liệu cả trường về máy em.
  let kqD, theoNgay = null, dauLop = null, ranhSet = new Set(), flowSet = null;
  if (Array.isArray(studentIds)) {
    const cua = new Set(studentIds.map(String));
    // Cùng MỘT lượt đọc với các ô số của trang (docLuotAdmin). Biểu đồ chỉ vẽ
    // nDays ngày cuối nên phần thừa được bỏ ngay ở vòng đếm bên dưới.
    // ⚠️ Dấu ngày (visit + flow) của CẢ TRƯỜNG cũng đúng MỘT lượt đọc chung
    // (docDauNgayAdmin) — xem chú thích dài ở hàm đó. Trước đây trang thầy/cô
    // không đọc dấu này, nên "Có học" ở đây chỉ biết một trong ba đường vào.
    const [gom, dau] = await Promise.all([docLuotAdmin(), docDauNgayAdmin()]);
    theoNgay = (gom || []).filter(r => cua.has(String(r.student_id)));
    dauLop = dau;
    // ⚠️ complete: true ở đây KHÔNG phải là nới lỏng lưới "đọc hụt phải nói ra".
    // docLuotAdmin NÉM LỖI khi đọc không đủ (cachedFetchAll → fetchAllStrict, và
    // đường hàm tóm tắt cũng ném), nên tới được dòng này nghĩa là đã đọc đủ. Lỗi
    // thì cả activitySeries ném, drawActivity bắt và hiện "Chưa tải được biểu đồ" —
    // chứ không vẽ một biểu đồ thấp hơn sự thật.
    kqD = { rows: [], complete: true, error: null };
  } else {
    // Ba lượt đọc không cần nhau → CÙNG MỘT ĐỢT, không nối đuôi ba vòng mạng (vòng 2 H, 23/12).
    [kqD, ranhSet, flowSet] = await Promise.all([
      fetchAllCo(() => sb.from("question_attempts")
        .select("student_id,result,answered_at").gte("answered_at", since)
        .eq("student_id", studentIds).order("id")),
      layNgayRanh(studentIds, days[0]), layNgayXongFlow(studentIds, days[0])]);
  }
  const data = kqD.rows;
  // Một em thì lấy được ngày rảnh; xem cả lớp thì không (mỗi em rảnh một ngày
  // khác nhau, gộp lại không còn nghĩa gì) — lúc đó để rỗng.
  // ⚠️ "KHÔNG ĐỌC" KHÁC HẲN "ĐỌC HỤT".
  // Xem cả lớp thì web CỐ Ý không đọc ngày rảnh và dấu flow (mỗi em một kiểu, gộp
  // lại không còn nghĩa). Đó không phải lỗi, nên không được làm biểu đồ lớp câm
  // vĩnh viễn. Chỉ khi ĐÃ HỎI mà kho trả về thiếu mới là chưa đủ dữ liệu.
  // Dấu "hôm nay xong phần ôn bắt buộc" — nguồn DUY NHẤT của chuỗi ngày học.
  // Cả lớp thì không lấy (mỗi em một kiểu), lúc đó để null để chỗ vẽ biết là
  // KHÔNG BIẾT chứ không phải "không em nào đạt".
  const cnt = {}, cor = {}, hoc = {};   // hoc = câu trả lời thật, cho mốc 10 câu (R3#4)
  days.forEach(d => { cnt[d] = 0; cor[d] = 0; hoc[d] = 0; });
  // ⚠️ ĐẾM THEO TỪNG EM, KHÔNG CỘNG DỒN (PG bắt được lỗi này 02/09/2026).
  // Bản cũ chỉ giữ TỔNG số câu mỗi ngày, rồi đem tổng ấy so mốc 10 câu để nói
  // "ngày có học" — lớp 10 em mỗi em 1 câu cũng thành "có học". Trang Tổng quan
  // vì thế luôn hiện 14/14, ngày nào cũng vậy.
  //
  // ⚠️ KHÔNG TỐN THÊM LƯỢT MẠNG NÀO: bản gom sẵn vốn đã kèm student_id của từng
  // ngày, chỉ là trước đây bị ném đi ngay lúc cộng.
  const theoEm = theoNgay ? {} : null;   // { mã em: { ngày: số câu } }
  if (theoNgay) {
    theoNgay.forEach(r => {
      if (!(r.ngay in cnt)) return;
      cnt[r.ngay] += r.tong; cor[r.ngay] += r.dung; hoc[r.ngay] += cauTinhNgayHoc(r);
      const e = theoEm[r.student_id] || (theoEm[r.student_id] = {});
      e[r.ngay] = (e[r.ngay] || 0) + cauTinhNgayHoc(r);
    });
  } else {
    (data || []).forEach(a => {
      const d = localDateStr(new Date(a.answered_at));
      if (d in cnt) { cnt[d]++; if (a.result === "correct") cor[d]++; if (a.result !== "skipped") hoc[d]++; }
    });
  }
  // ⚠️ CẢ BA NGUỒN phải đọc đủ thì con số mới nói được. Bản cũ chỉ soi hai nguồn
  // đầu: dấu flow đọc hụt là chuỗi ngày học của em tụt xuống hoặc mất hẳn, mà biểu
  // đồ vẫn vẽ như thật — em nhìn tưởng mình đứt chuỗi.
  const loiNguon = [kqD.complete ? null : kqD.error,
                    ranhSet.loiDoc, flowSet && flowSet.loiDoc].find(Boolean) || null;
  const duBaNguon = kqD.complete
    && ranhSet.duDuLieu !== false
    && (!flowSet || flowSet.duDuLieu !== false);
  // ============================================================
  // "EM CÓ HỌC" — ĐÚNG BA ĐƯỜNG VÀO, GIỐNG HỆT TRANG CỦA EM
  // ============================================================
  // ⚠️ Bản cũ ở đây chỉ biết đường thứ nhất (đủ 10 câu) và tự nhận là "đếm hụt cho
  // an toàn". PG bắt đúng chỗ đó: cùng một em, cùng một ngày, trang em ghi "có
  // học" mà Tổng quan ghi "im ắng" — hai màn hình nói hai điều trái nhau.
  // Nay cả ba đường đều xét được, vì dấu visit/flow của cả trường đã nằm sẵn trong
  // MỘT lượt đọc chung (docDauNgayAdmin). Cùng một hàm laNgayCoHoc với trang em.
  const emCoHocKy = theoEm
    ? studentIds.filter(id => {
        const ng = theoEm[id] || {};
        const flowEm = dauLop?.flow?.[id], ranhEm = dauLop?.visit?.[id];
        const duTu = (tuDangHocTheoEm?.[id] || 0) >= MOC_TU_DANG_HOC;
        return days.some(d => laNgayCoHoc(ng[d] || 0,
                                          !!flowEm?.has(d),
                                          duTu && !!ranhEm?.has(d)));
      }).length
    : null;
  return { days, count: days.map(d => cnt[d]), correct: days.map(d => cor[d]),
           hoc: days.map(d => hoc[d]),
           soEm: Array.isArray(studentIds) ? studentIds.length : 0, emCoHocKy,
           acc: days.map(d => cnt[d] ? cor[d] / cnt[d] : null),
           duDuLieu: duBaNguon,
           loiDoc: duBaNguon ? null : loiNguon,
           // ranh[i] = hôm đó em có vào web nhưng KHÔNG có từ nào cần ôn (dấu 'visit').
           // ⚠️ KHÔNG kèm "&& 0 câu" (PG báo 09/12/2026). Bản cũ đòi 0 câu: hôm rảnh
           // mà em vào học BỘ MỚI thì ô "Đạt chuỗi" ở biểu đồ cắt chuỗi, còn trang chủ
           // (getStudentActivity) vẫn cộng — hai con số chuỗi cho cùng một em, em chăm
           // hơn lại bị phạt. Luật §4b-3 + rà soát 25/11 V1: ngày rảnh giữ chuỗi, và
           // là ngày học khi đủ 20 từ, DÙ hôm đó làm thêm câu nào. Riêng gạch "ngày
           // rảnh" trên biểu đồ chỉ vẽ cho ngày 0 câu — xem dauRanh trong chartSvg.
           ranh: days.map(d => ranhSet.has(d)),
           // flow[i] = hôm đó em LÀM XONG phần ôn bắt buộc. null = đang xem cả lớp,
           // không đọc được, chỗ vẽ phải nói "—" chứ không được vẽ số 0.
           flow: flowSet ? days.map(d => flowSet.has(d)) : null };
}
// ============================================================
// KHỐI BIỂU ĐỒ V4 — dễ đọc: KPI có nhãn rõ nghĩa + biểu đồ có trục,
// lưới, đường % đúng, tô nền cuối tuần, tooltip khi rê chuột.
// ============================================================
const VI_DOW = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
function _sum(a) { return a.reduce((x, y) => x + y, 0); }
function _dow(dateStr) { return new Date(dateStr + "T00:00").getDay(); }

function chartBlock(series, opts = {}) {
  return chartKpis(series, opts) + chartSvg(series, opts);
}

// ============================================================
// KHỐI HOẠT ĐỘNG DÙNG CHUNG — có nút chọn khoảng 7 / 14 / 30 / 90 ngày
// ============================================================
// Dùng cho MỌI chỗ hiển thị hoạt động: tổng quan admin, tiến độ lớp,
// tiến độ học sinh (admin) và trang "Tiến độ của tôi" của học sinh.
//   mountActivity("dt-chart", studentId)        — một học sinh
//   mountActivity("pgc-chart", [id1, id2, ...]) — cả lớp
// Khoảng đang chọn được nhớ trong localStorage nên đổi một lần là áp cho mọi màn.
const ACT_RANGES = [
  { key: "7",  days: 7,   label: "7 ngày" },
  { key: "14", days: 14,  label: "14 ngày" },
  { key: "30", days: 30,  label: "1 tháng" }
];
const ACT_RANGE_STORE = "vocab_act_range";
const _actState = {};

function actRangeOf(key) { return ACT_RANGES.find(r => r.key === key) || ACT_RANGES[1]; }
function actSavedKey() {
  try { const k = localStorage.getItem(ACT_RANGE_STORE); if (ACT_RANGES.some(r => r.key === k)) return k; } catch {}
  return "14";
}
function actPills(elId, key) {
  return `<div class="act-pills">${ACT_RANGES.map(r =>
    `<button class="${r.key === key ? "active" : ""}" aria-pressed="${r.key === key}" onclick="drawActivity('${elId}','${r.key}')">${r.label}</button>`
  ).join("")}</div>`;
}
async function mountActivity(elId, ids, opts = {}) {
  _actState[elId] = { ids, opts };
  await drawActivity(elId, opts.key || actSavedKey());
}
async function drawActivity(elId, key) {
  const st = _actState[elId];
  const el = document.getElementById(elId);
  if (!st || !el) return;
  try { localStorage.setItem(ACT_RANGE_STORE, key); } catch {}
  const r = actRangeOf(key);
  st.ve = null;
  el.innerHTML = actPills(elId, key) + `<div class="muted" style="padding:16px 0">Đang tải…</div>`;

  const ids = Array.isArray(st.ids) ? st.ids : [st.ids];
  if (!ids.length) {
    el.innerHTML = actPills(elId, key) + actEmpty(icon("users"), st.opts.emptyNoOne || "Chưa có học sinh nào.");
    return;
  }
  let ser;
  // ⚠️ Đưa CẢ bảng "số từ đang học của từng em" xuống. Không có nó thì đường vào
  // thứ ba của laNgayCoHoc (ngày rảnh hợp lệ) không xét được ngưỡng 20 từ, và ô
  // "Em có học" của lớp lại lệch với trang của em — đúng lỗi vừa sửa.
  // ⚠️ XEM MỘT EM: ô "Đạt chuỗi" lấy từ getStudentActivity — CÙNG nguồn với chip trang
  // chủ / ô "Chuỗi ngày học". Đếm trong khung 7/14 ngày thì em chuỗi 21 hiện 7 hoặc 14,
  // ngay dưới ô ghi 21 (R2#2). Có đệm nên trang em không tốn thêm lượt mạng.
  const motEm = !Array.isArray(st.ids);
  let chuoi;
  try {
    let act;
    [ser, act] = await Promise.all([
      activitySeries(st.ids, r.days, st.opts.tuDangHocTheoEm || null),
      motEm ? getStudentActivity(st.ids).catch(() => null) : null]);
    // null = chưa đọc đủ → ô ghi "—", KHÔNG lùi về đếm trong khung (số nhỏ hơn sự thật)
    // opts.chuoiGiu (chỉ trang em): sáng sau ngày hụt còn đóng băng → "9" + bông tuyết như chip Trang chủ, không ghi 0
    if (motEm) chuoi = act && act.streak != null ? act.streak || (st.opts.chuoiGiu ? `${st.opts.chuoiGiu} ${icon("snow")}` : 0) : null;
  }
  catch (e) {
    if (_actState[elId] !== st) return;
    el.innerHTML = actPills(elId, key) + actEmpty(icon("alert"), "Chưa tải được biểu đồ — " + esc(loiNgan(e)));
    return;
  }
  if (_actState[elId] !== st) return;                 // đã đổi sang chỗ khác trong lúc chờ
  // ⚠️ ĐỌC HỤT KHÔNG PHẢI LÀ "KHÔNG HỌC GÌ".
  // Bản cũ đọc thiếu là cột thấp đi hoặc mất hẳn, và dòng chữ ghi thẳng "Không có
  // hoạt động nào" — PG nhìn vào tưởng em bỏ học cả tuần, trong khi em vẫn học
  // đều. Một biểu đồ SAI tệ hơn hẳn một biểu đồ chưa vẽ được.
  if (ser.duDuLieu === false) {
    // Có NÚT THỬ LẠI. Trước đây chỉ có một dòng chữ, nên gặp lúc mạng chập chờn là
    // phải tải lại cả trang mới xem được biểu đồ.
    el.innerHTML = actPills(elId, key) + actEmpty(icon("alert"),
      "<b>Chưa xác định</b> — chưa tải đủ dữ liệu nên chưa vẽ được. Vẽ thiếu sẽ nhìn "
      + "như em học ít đi. " + esc(loiNgan(ser.loiDoc))
      + ` <button class="btn-sm" onclick="drawActivity('${elId}','${key}')">Thử lại</button>`);
    return;
  }
  // ⚠️ KỲ KHÔNG CÓ CÂU NÀO THÌ VẪN PHẢI VẼ HÀNG Ô CHỈ SỐ (PG bắt được 02/09/2026).
  // Bản cũ thoát ra ở đây và thay CẢ KHỐI bằng một dòng "không có hoạt động nào" —
  // nên "Em im ắng" và "Từ quá hạn/em" biến mất luôn, đúng lúc thầy/cô cần chúng
  // nhất: cả lớp im ắng cả tuần thì đó chính là kỳ không có câu nào.
  if (!ser.count.some(c => c > 0)) {
    el.innerHTML = actPills(elId, key) + chartKpis(ser, { ...st.opts, rangeLabel: r.label, chuoi })
      + actEmpty(icon("chart"), st.opts.emptyMsg || `Không có hoạt động nào trong ${r.label} qua.`);
    return;
  }
  // ⚠️ PHẢI CHUYỂN TIẾP CẢ st.opts. Bản cũ chỉ đưa rangeLabel, nên mọi tuỳ chọn
  // truyền vào mountActivity (số từ đang học, ô chỉ số thêm của thầy/cô) rơi mất
  // trên đường và các ô chỉ số vẽ ra thiếu — im lặng, không báo lỗi gì.
  st.ve = () => { el.innerHTML = actPills(elId, key)
    + chartBlock(ser, { ...st.opts, rangeLabel: r.label, chuoi, rong: el.clientWidth || window.innerWidth - 60 }); };   // khung đang ẩn: 0
  st.ve();
}
// Xoay điện thoại / đổi cỡ cửa sổ: vẽ lại theo bề rộng mới (chỉ khi bề NGANG đổi — thanh địa chỉ ẩn hiện cũng bắn resize).
let _rongLucVe = typeof window === "undefined" ? 0 : window.innerWidth;
if (typeof window !== "undefined") window.addEventListener("resize", () => {
  if (window.innerWidth === _rongLucVe) return;
  _rongLucVe = window.innerWidth;
  Object.values(_actState).forEach(st => st.ve && st.ve());
});
function actEmpty(ico, msg) {
  return `<div class="empty"><span class="e-ico">${ico}</span>${msg}</div>`;
}
// Lỗi đọc kho có thể là chuỗi, có thể là đối tượng {message}. Đưa thẳng đối tượng
// ra màn hình thì em/PG chỉ thấy "[object Object]" — vô nghĩa và làm mất tin tưởng.
function loiNgan(e) {
  if (!e) return "";
  const t = typeof e === "string" ? e : (e.message || e.details || e.hint || "");
  return chuLoi(t).slice(0, 120);
}
function chartKpis(series, opts = {}) {
  const n = series.days.length;
  const total = _sum(series.count), corr = _sum(series.correct);
  // ============================================================
  // "CÓ HỌC" VÀ "ĐẠT CHUỖI" LÀ HAI CON SỐ KHÁC NHAU  (PG chốt 26/08/2026)
  // ============================================================
  // Trước đây chỗ này tính CẢ HAI từ cùng một câu hỏi: "hôm đó có ≥1 câu không?".
  // Sai cả hai đầu:
  //   • Em mở web bấm đúng một câu rồi tắt → thống kê khoe "đã học". Thầy/cô nhìn
  //     con số đó để biết em nào cần nhắc, mà nó lại nói dối.
  //   • Và nó gọi đó là "chuỗi ngày học" — trong khi chuỗi thật chỉ được cộng khi
  //     em LÀM XONG phần ôn bắt buộc. Hai luật khác hẳn nhau, một con số.
  //
  // Nay tách hẳn: CÓ HỌC đo bằng mốc 10 câu (laNgayCoHoc, dùng chung với trang em),
  // ĐẠT CHUỖI đọc thẳng dấu `flow` dưới kho — đúng nguồn mà trang của em vẫn dùng.
  //
  // ⚠️ Ngày rảnh vẫn tính cho CẢ HAI: web không giao việc thì không phải lỗi của em.
  // ⚠️ KHÔNG truyền ngày rảnh vào đây: ngày rảnh được lo ở datChuoi bên dưới.
  // ============================================================
  // MỘT EM vs CẢ LỚP — HAI HÀNG Ô KHÁC HẲN NHAU  (PG chốt 02/09/2026, bản 4)
  // ============================================================
  // ⚠️ LỖI THẬT PG BẮT ĐƯỢC: "Ngày học" của lớp/trường trước đây cộng TỔNG số câu
  // của cả lớp rồi đem so mốc 10 câu. Lớp 10 em, mỗi em làm 1 câu → ô ghi "có học".
  // Trang Tổng quan vì thế luôn hiện 14/14, ngày nào cũng vậy, vô nghĩa hoàn toàn.
  //
  // Nay xem cả lớp thì KHÔNG vẽ ô "Ngày học" nữa. Thay bằng "Em có học" — đếm theo
  // TỪNG EM (mỗi em phải tự đủ 10 câu trong một ngày nào đó của kỳ), và "Câu/em/ngày"
  // chia cho đầu người nên so được giữa các kỳ và giữa các lớp.
  //
  // ⚠️ Số liệu từng em có SẴN, không tốn thêm lượt mạng nào: bản gom sẵn
  // (docLuotAdmin) vốn đã kèm mã học sinh của từng ngày.
  const laLop = Array.isArray(series.soEm) ? false : (series.soEm > 0);
  const bietChuoi = Array.isArray(series.flow);

  // ---- MỘT EM ----
  // NGOẠI LỆ NGÀY RẢNH — chỉ áp khi biết CHẮC hai điều (xem laNgayCoHoc):
  //   • hôm đó là ngày rảnh thật (series.ranh[i], đọc từ dấu 'visit' dưới kho), và
  //   • em đang có đủ MOC_TU_DANG_HOC từ đang học.
  //
  // ⚠️ SỐ TỪ ĐANG HỌC LÀ SỐ CỦA HÔM NAY, không phải của từng ngày trong quá khứ —
  // kho chỉ giữ bậc HIỆN TẠI của mỗi từ, không giữ lịch sử bậc theo ngày. Nói
  // thẳng ra đây để không ai tưởng con số này chính xác theo từng ngày. Sai lệch
  // chỉ theo một chiều và chiều đó vô hại: số từ đang học chỉ tăng dần, nên cùng
  // lắm là vài ngày rảnh CŨ được tính rộng tay.
  const duTuDangHoc = (opts.tuDangHoc || 0) >= MOC_TU_DANG_HOC;
  const coHoc = i => laNgayCoHoc((series.hoc || series.count)[i], !!series.flow?.[i],
                                 duTuDangHoc && !!series.ranh?.[i]);
  const activeDays = series.days.filter((_, i) => coHoc(i)).length;
  const acc = total ? Math.round(corr / total * 100) : 0;
  // chia cho ngày CÓ LÀM BÀI (ngày có cột), không phải ngày đủ 10 câu: total gồm câu của mọi ngày (D2 U8)
  const ngayLam = series.count.filter(c => c > 0).length, avg = ngayLam ? Math.round(total / ngayLam) : 0;
  const datChuoi = i => !!(series.flow?.[i] || series.ranh?.[i]);
  // chuỗi ngày học liên tiếp (hôm nay chưa học vẫn tính chuỗi tới hôm qua)
  // demChuoi — cùng luật với trang em (ngày đóng băng), trên đúng khung ngày đang vẽ.
  const streak = bietChuoi && n ? demChuoi(series.days.filter((_, i) => datChuoi(i)), series.days[n - 1]).chuoi : 0;
  // opts.chuoi (từ getStudentActivity) thắng số đếm trong khung — xem drawActivity.
  const chuoiHien = opts.chuoi !== undefined ? opts.chuoi : streak;
  const accCls = acc >= 80 ? " good" : acc >= 60 ? " ok" : total ? " bad" : "";

  // ⚠️ BỎ DÒNG CHỮ NHỎ dưới mỗi ô (PG chốt): sáu ô × ba dòng chữ là một bức tường
  // chữ đặt ngay trên biểu đồ. Ô nào có luật cần giải thích thì để icon "?".
  const kpi = (val, lab, cls = "", tip = "") =>
    `<div class="kpi${cls}"><div class="k-val">${val}</div><div class="k-lab">${lab}`
    + (tip ? ` <span class="k-hoi" tabindex="0" role="note" aria-label="Giải thích: ${esc(tip)}" data-tip="${esc(tip)}">?</span>` : "")
    + `</div></div>`;

  // ⚠️ CHỮ GIẢI THÍCH DO PG TỰ VIẾT (02/09/2026). Đừng "làm cho đầy đủ hơn": bản
  // dài trước đó tràn ra ngoài màn hình và PG bảo cắt gọn. Ngắn mà đúng ý là đủ.
  const tipNgayHoc = "Ngày em làm đủ ít nhất 10 câu, hoặc đã hoàn thành hết ôn tập";
  const tipChuoi = "Hoàn thiện hết phần ôn tập mỗi ngày để đạt chuỗi, "
    + "nếu ngày không có từ cần ôn tập vẫn được chuỗi. Hụt 1 ngày thì chuỗi được giữ, mỗi 7 ngày được giữ 1 lần";

  const oChung = laLop
    // ---- CẢ LỚP / CẢ TRƯỜNG ----
    // emCoHocKy đếm theo TỪNG EM. Câu/em/ngày chia cho đầu người và cho số ngày.
    ? kpi(`${series.emCoHocKy ?? "—"}/${series.soEm}`, "Em có học", "",
          `Số em có ít nhất một ngày làm đủ ${MOC_CAU_CO_HOC} câu hoặc xong hết phần ôn trong khoảng đang xem. `
          + "Tính riêng từng em, không cộng dồn cả lớp.")
      + kpi(series.soEm ? Math.round(total / series.soEm / n) : 0, "Câu/em/ngày", "",
            `Trung bình mỗi em làm bao nhiêu câu một ngày. Cả kỳ ${total} câu của ${series.soEm} em trong ${n} ngày.`)
    // ---- MỘT EM ----
    : (bietChuoi ? kpi(chuoiHien ?? "—", "Đạt chuỗi", chuoiHien >= 3 ? " good" : "", tipChuoi) : "")
      + kpi(activeDays + "/" + n, "Ngày học", "", tipNgayHoc)
      + kpi(avg, "Câu / ngày có làm bài");

  const kpis = `<div class="kpi-row">
    ${oChung}
    ${kpi(total ? acc + "%" : "—", "Tỷ lệ trả lời đúng", accCls)}
    ${(opts.oThem || []).map(o => kpi(o.val, o.lab, o.cls ? " " + o.cls : "", o.tip || "")).join("")}
  </div>`;
  return kpis;
}

// bước chia trục đẹp mắt (1, 2, 5, 10, 20, 50...)
function _niceStep(max) {
  const raw = Math.max(1, max) / 4;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const k of [1, 2, 2.5, 5, 10]) if (p * k >= raw) return p * k;
  return p * 10;
}

// ============================================================
// BIỂU ĐỒ LỊCH SỬ HỌC — HAI Ô CHỒNG NHAU, MỘT TRỤC NGÀY  (PG chốt 02/09/2026)
// ============================================================
// ⚠️ VÌ SAO BỎ KIỂU CŨ — đọc trước khi định gộp lại làm một.
//
// Bản cũ vẽ CỘT "số câu" theo trục TRÁI và ĐƯỜNG "% đúng" theo trục PHẢI trên
// cùng một khung. Hai thước đo khác đơn vị nằm chung một khung là lỗi kinh điển
// của biểu đồ: chỗ đường cắt cột KHÔNG có nghĩa gì cả, nhưng mắt người luôn đọc
// ra một mối liên hệ. Đổi thang một bên là "câu chuyện" đổi hẳn, mà số liệu y
// nguyên. Một biểu đồ mà người xem tự tin đọc ra điều sai còn tệ hơn không vẽ.
//
// Nay tách thành HAI Ô CHỒNG NHAU dùng CHUNG một trục ngày:
//   • Ô trên (cao hơn): số câu làm mỗi ngày — vùng tô mượt, nhìn ra nhịp học.
//   • Ô dưới (thấp hơn): tỷ lệ trả lời đúng — đường mượt, thang cố định 0–100%.
// Cùng một cột ngày nằm thẳng hàng ở cả hai ô, nên vẫn so sánh được theo chiều
// dọc — chỉ là không còn ép hai thang vào một khung nữa.
//
// ⚠️ MÀU CHỈ LÀ KÊNH PHỤ cho chấm "% đúng". Ở giao diện SÁNG, màu cam (#b45309)
// và đỏ (#dc2626) của web chỉ cách nhau ΔE 9.9 (mắt thường) và 2.8 (mù màu đỏ-lục)
// — đo bằng máy, không phải đoán. Nên thứ phân biệt CHÍNH phải là ĐỘ CAO của chấm
// trên thang 0–100%, có vạch mốc 80% để mắt bám vào. Ai không phân biệt được màu
// vẫn đọc đúng biểu đồ.
//
// ⚠️ KHÔNG ghi số lên MỌI điểm. Ghi hết thì biểu đồ thành cái bảng, mà bảng thì
// đọc bằng bảng nhanh hơn. Chỉ ghi ngày cao nhất và hôm nay (dưới 10 ngày thì ghi
// đủ — lúc đó ít số nên vẫn thoáng), còn lại rê chuột là hiện.

// Số thứ tự TUẦN của một ngày (tuần bắt đầu từ thứ Hai). Chỉ dùng để tô nền xen
// kẽ, nên không cần đúng chuẩn ISO — chỉ cần hai tuần liền nhau ra hai số khác nhau.
function _tuanThu(ngay) {
  const t = new Date(ngay + "T00:00:00Z");
  return Math.floor((t / 864e5 - 4) / 7);   // 01/01/1970 là thứ Năm → lùi 4 ngày
}

// ============================================================
// ĐƯỜNG MƯỢT CÓ TÔ BÓNG + DẢI TRẠNG THÁI 4 MỨC  (PG chốt 02/09/2026, bản 4)
// ============================================================
// ⚠️ HÌNH DẠNG NÀY ĐÃ ĐỔI BỐN LẦN. Đọc hết đoạn này trước khi định đổi lần thứ năm.
//
//   bản 1  hai trục (cột "số câu" trái + đường "% đúng" phải) → SAI VỀ NGUYÊN TẮC:
//          chỗ đường cắt cột không có nghĩa gì, mà mắt luôn đọc ra một mối liên hệ.
//   bản 2  hai ô chồng nhau, đường cong mượt        → PG: "xấu điên, khó theo dõi".
//   bản 3  cột + dải màu 3 mức                      → đọc được, nhưng PG muốn thấy
//          NHỊP lên xuống của cả kỳ chứ không phải so từng cặp ngày.
//   bản 4  (đang chạy) ĐƯỜNG MƯỢT CÓ TÔ BÓNG + dải trạng thái 4 mức có in % bên trong.
//
// ⚠️ VÌ SAO BẢN 4 KHÔNG LẶP LẠI LỖI CỦA BẢN 2. Bản 2 chỉ có mỗi đường cong trần:
// không có mốc nào để bám, nên "hôm kia em làm bao nhiêu câu" phải đoán bằng mắt.
// Bản này giữ nguyên ba thứ giúp đọc từng ngày — CHẤM tròn ở mỗi ngày, nhãn số ở
// ngày cao nhất và hôm nay, và lưới ngang — nên vừa thấy nhịp cả kỳ vừa đọc được
// từng ngày. Bỏ chấm đi là quay lại đúng bản PG đã bác.
//
// ⚠️ VẪN LÀ MỘT TRỤC DUY NHẤT (số câu). Dải trạng thái nằm NGOÀI khung vẽ, không
// có thang riêng, nên không có chuyện "đường cắt cột" vô nghĩa của bản 1.
//
// ⚠️ MÀU CHỈ LÀ KÊNH PHỤ, CON SỐ MỚI LÀ CHÍNH. Đã đo bằng scripts/validate_palette.js:
// bốn mức xanh–vàng–cam–đỏ nằm trên cùng một dải nóng nên người mù màu đỏ-lục
// KHÔNG tách được cam với đỏ bằng màu (ΔE 11,6 — dưới mốc an toàn 15 của mắt
// thường). Đó chính là lý do PG bắt IN % NGAY TRONG DẢI: con số là kênh đọc chính,
// màu chỉ để liếc nhanh. Bỏ con số đi là biểu đồ mất nghĩa với một phần người xem.
function chartSvg(series, opts = {}) {
  const H = 224, padL = 40, padR = 14, padT = 16, padB = 34;
  const n = series.days.length;
  // Bề rộng vẽ = bề rộng khung thật (opts.rong), nên chữ 12px là 12px thật trên điện thoại (trước vẽ 880 rồi co: còn 8px,
  // "7 ngày" chỉ thấy 4 — người dùng thử 24/12, A1). Khung hẹp hơn chỗ mỗi ngày cần thì cuộn ngang + có lời vuốt.
  const canRong = padL + padR + n * (n > 24 ? 26 : n > 10 ? 40 : 34);
  const W = opts.rong ? Math.max(canRong, Math.min(880, opts.rong)) : 880;
  const iw = W - padL - padR;
  const CAO_DAI = 17, KHE_DAI = 7;         // dải "% đúng" — to hẳn lên để in số vào trong
  const ih = H - padT - padB - CAO_DAI - KHE_DAI;
  const bw = iw / n;
  const maxC = Math.max(1, ...series.count);
  const step = _niceStep(maxC);
  const yMax = Math.max(step, Math.ceil(maxC / step) * step);
  const cx = i => padL + i * bw + bw / 2;
  const x = i => padL + i * bw;
  const yC = v => padT + (1 - v / yMax) * ih;
  const day = padT + ih;                    // đáy khung
  const yDai = day + KHE_DAI;               // mép trên dải % đúng
  const today = todayStr();

  // ---- VẠCH NGĂN TUẦN ----
  // ⚠️ THAY CHO NỀN XEN KẼ (PG chốt 02/09/2026). Nền hai tông sáng/tối làm mắt đọc
  // ra "hai loại tuần" — một thông tin không có thật. Một vạch dọc mảnh ở đúng chỗ
  // sang tuần nói đúng điều cần nói và không tô màu vào dữ liệu.
  let vachTuan = "";
  for (let i = 1; i < n; i++) {
    if (_tuanThu(series.days[i]) === _tuanThu(series.days[i - 1])) continue;
    vachTuan += `<line class="ch-tuan" x1="${x(i)}" y1="${padT}" x2="${x(i)}" y2="${yDai + CAO_DAI}"></line>`;
  }
  const nenHomNay = series.days.map((d, i) => d !== today ? "" :
    `<rect class="ch-today" x="${x(i)}" y="${padT}" width="${bw}" height="${day - padT}"></rect>`).join("");

  // ---- LƯỚI + NHÃN TRỤC (một trục duy nhất: số câu) ----
  let luoi = "";
  for (let v = 0; v <= yMax + 0.001; v += step) {
    const y = yC(v);
    luoi += `<line class="ch-grid" x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}"></line>`
      + `<text class="ch-axis" x="${padL - 7}" y="${y + 3.5}" text-anchor="end">${Math.round(v)}</text>`;
  }

  // ---- ĐƯỜNG (đoạn thẳng nối các ngày) + TÔ BÓNG ----
  const pts = series.count.map((c, i) => [cx(i), yC(c)]);
  const duong = _duongGap(pts, padT, day);
  const nen = n > 1
    ? `<path class="ch-nen" d="${duong} L ${pts[n - 1][0].toFixed(1)} ${day} L ${pts[0][0].toFixed(1)} ${day} Z"></path>`
    : "";
  const net = n > 1 ? `<path class="ch-net" d="${duong}"></path>` : "";
  // Chấm ở TỪNG ngày — đây là thứ giữ cho đường cong vẫn đọc được theo ngày.
  // Ngày không làm câu nào vẫn có chấm (nằm ở mức 0): im lặng bỏ chấm đi thì
  // đường tụt xuống đáy mà không ai biết đó là một ngày thật hay chỗ đứt dữ liệu.
  const cham = pts.map((pt, i) =>
    `<circle class="ch-cham${series.days[i] === today ? " nay" : ""}${series.count[i] ? "" : " khong"}"
       cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="${series.days[i] === today ? 4.2 : 3.2}"></circle>`).join("");

  // ---- DẢI TRẠNG THÁI "% ĐÚNG" — BỐN MỨC, IN SỐ BÊN TRONG ----
  // xanh ≥75 · vàng 50-74 · cam 25-49 · đỏ <25   (PG chốt 02/09/2026)
  // ⚠️ NGÀY KHÔNG CÓ CÂU TRẢ LỜI THÌ ĐỂ TRỐNG HẲN, không tô, không ghi "0%".
  // "Đúng 0%" nghĩa là em làm bài và sai hết — khác hẳn "em chưa làm câu nào".
  const mucDai = a => a >= 0.75 ? "good" : a >= 0.5 ? "ok" : a >= 0.25 ? "warn" : "bad";
  const inSo = bw >= 19;          // hẹp quá thì thà không in còn hơn in đè lên nhau
  const dai = series.acc.map((a, i) => {
    if (a === null) return "";
    const pc = Math.round(a * 100);
    // Khe hở giữa hai mảng do VIỀN cùng màu nền lo (xem .ch-dai trong style.css),
    // nên ở đây các mảng ăn gần hết bề ngang của ngày — dải đọc thành MỘT dải liền
    // chứ không thành một hàng nhãn dán rời rạc.
    const w = bw * 0.98, xr = x(i) + (bw - w) / 2;
    return `<rect class="ch-dai ${mucDai(a)}" x="${xr}" y="${yDai}" width="${w}" height="${CAO_DAI}" rx="3"></rect>`
      + (inSo ? `<text class="ch-daiso ${mucDai(a)}${bw >= 34 ? " to" : ""}" x="${cx(i)}" y="${yDai + CAO_DAI / 2 + 3.6}"
           text-anchor="middle">${pc}${bw >= 34 ? "%" : ""}</text>` : "");
  }).join("");
  // Ngày rảnh: một gạch mảnh ở dải, khác hẳn bốn màu trạng thái.
  // ⚠️ Chỉ ngày 0 câu: ngày rảnh mà em có làm câu thì dải đã có ô màu % đúng rồi.
  const ranhKhongCau = (series.ranh || []).map((r, i) => !!r && !series.count[i]);
  const dauRanh = ranhKhongCau.map((r, i) => !r ? "" :
    `<rect class="ch-ranh" x="${x(i) + bw * 0.34}" y="${yDai + 5}" width="${bw * 0.32}" height="${CAO_DAI - 10}" rx="1">
       <title>Hôm đó em không có từ nào cần ôn. Chuỗi ngày học của em không bị đứt.</title></rect>`).join("");

  // ---- NHÃN SỐ: chỉ ngày cao nhất và hôm nay (ít ngày thì ghi đủ) ----
  const iMax = series.count.indexOf(Math.max(...series.count));
  const soCau = series.count.map((c, i) => {
    if (!c) return "";
    if (!(n <= 10 || i === iMax || series.days[i] === today)) return "";
    return `<text class="ch-num" x="${cx(i)}" y="${yC(c) - 8}" text-anchor="middle">${c}</text>`;
  }).join("");

  // ---- NHÃN NGÀY ----
  // ⚠️ CHỈ MỘT DÒNG SỐ NGÀY. Bản trước có thêm dòng thứ (T2/T3/CN) và chữ
  // "hôm nay" bên dưới, nhưng chỗ có chỗ không (chỉ vẽ ở vài ngày cho khỏi chồng
  // chữ) nên hàng nhãn nhìn lỗ chỗ, lủng củng — PG bắt đúng chỗ đó 03/09/2026.
  // Ngày hôm nay đã được đánh dấu bằng nền xanh và chữ đậm rồi, không cần chú nữa.
  const labels = series.days.map((d, i) => {
    const isToday = d === today;
    const goc = n > 24 && !isToday && +d.slice(8) !== 1 && i !== n - 1;
    const soNgay = goc ? `${+d.slice(8)}` : `${+d.slice(8)}/${+d.slice(5, 7)}`;
    return `<text class="ch-day${isToday ? " today" : ""}" x="${cx(i)}" y="${H - 14}" text-anchor="middle">${soNgay}</text>`;
  }).join("");

  // Vùng rê chuột phủ cả đường lẫn dải màu của một ngày.
  // ⚠️ "CHƯA CÓ CÂU TRẢ LỜI", KHÔNG PHẢI "ĐÚNG 0%" (PG chốt 02/09/2026).
  const hits = series.days.map((d, i) => {
    const c = series.count[i], a = series.acc[i];
    const tip = `${VI_DOW[_dow(d)]} ${fmtDate(d)}\n`
      + (c ? `${c} câu · ${series.correct[i]} đúng (${Math.round(a * 100)}%)`
           : (series.ranh || [])[i] ? "Chưa có câu trả lời — hôm đó em không có từ nào cần ôn"
           : "Chưa có câu trả lời");
    return `<g class="ch-col"><rect x="${x(i)}" y="${padT}" width="${bw}" height="${yDai + CAO_DAI - padT}" fill="transparent"><title>${esc(tip)}</title></rect></g>`;
  }).join("");

  // Trình đọc màn hình không "nhìn" được đường: đọc một câu tóm tắt thay cho cả hình.
  const tongCau = _sum(series.count);
  const loiDoc = `Biểu đồ ${n} ngày: ${tongCau} câu` + (tongCau ? `, đúng ${Math.round(_sum(series.correct) / tongCau * 100)}%` : "");

  // preserveAspectRatio mặc định (meet) — KHÔNG dùng "none", nếu không chữ sẽ bị kéo bẹt.
  return `<div class="ch-wrap"><svg class="ch-svg" style="min-width:${canRong}px" viewBox="0 0 ${W} ${H}" role="img" aria-label="${loiDoc}">
      ${vachTuan}${nenHomNay}${luoi}${nen}${net}${cham}${soCau}${dai}${dauRanh}${labels}${hits}
    </svg></div>${opts.rong && canRong > opts.rong ? `<p class="ch-vuot">Vuốt ngang để xem các ngày trước</p>` : ""}
    <div class="ch-legend">
      <span><i class="lg-net"></i> Đường: số câu làm mỗi ngày</span>
      <span><i class="lg-dai good"></i><i class="lg-dai ok"></i><i class="lg-dai warn"></i><i class="lg-dai bad"></i>
        Dải dưới: tỷ lệ đúng — xanh ≥75% · vàng 50-74% · cam 25-49% · đỏ dưới 25%</span>
      <span><i class="lg-tuan"></i> Vạch dọc = sang tuần mới</span>
    </div>`;
}

// ============================================================
// ĐƯỜNG NỐI CÁC NGÀY — ĐOẠN THẲNG, KHÔNG LƯỢN  (Pop sticker đợt 2, 18/11/2026)
// ============================================================
// Trước đây là đường cong Hermite đơn điệu (đã chặn được vọt đỉnh). Critique 18/11:
// số câu mỗi ngày là số RỜI — đường cong mượt giữa ngày 0 câu và ngày 4 câu vẽ ra một
// "ngọn đồi" như thể em học dần lên rồi dần xuống trong ngày, thứ không có thật. Đoạn
// thẳng nối chấm nói đúng: ngày này N câu, ngày sau M câu. Đoạn thẳng nằm trọn giữa hai
// chấm nên không bao giờ vọt khỏi khung (phép thử "không vọt ra ngoài khung" vẫn canh).
function _duongGap(pts, yMin, yMax) {
  const kep = v => Math.max(yMin, Math.min(yMax, v));
  return pts.map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${kep(p[1]).toFixed(1)}`).join(" ");
}

// đánh dấu mức độ nhớ (không tính vào điểm nhớ — chỉ để xếp thứ tự bài tập)
// ⚠️ Hứng lỗi cả ba lượt. Dấu "đã xem" này cộng thêm vào mức nhớ của từ, nên
// ghi hụt mà vẫn im lặng là em bấm "Khó" mà máy không ghi nhận gì.
async function upsertFlashcardMark(studentId, wordId, rating) {
  const { data, error: eDoc } = await sb.from("flashcard_marks").select("id")
    .eq("student_id", studentId).eq("word_id", wordId).maybeSingle();
  if (eDoc) throw new Error("Không đọc được đánh giá cũ: " + eDoc.message);
  const { error } = data
    ? await sb.from("flashcard_marks").update({ self_rating: rating, marked_at: new Date().toISOString() }).eq("id", data.id)
    : await sb.from("flashcard_marks").insert({ student_id: studentId, word_id: wordId, self_rating: rating });
  if (error) throw new Error("Không lưu được đánh giá: " + error.message);
  return true;
}
