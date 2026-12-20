// ============================================================
// KHÔI PHỤC MỘT BẢNG TỪ BẢN SAO LƯU (đề xuất gộp 20/12, D6)
// ============================================================
// Bản sao lưu (sao-luu.js) là mỗi bảng một file JSON. Lệnh này nạp lại MỘT bảng:
//   SUPABASE_URL=... SUPABASE_KEY=... node kiem-thu/khoi-phuc.js <thư mục sao lưu> <bảng>          ← chạy thử
//   SUPABASE_URL=... SUPABASE_KEY=... node kiem-thu/khoi-phuc.js <thư mục sao lưu> <bảng> --ghi    ← ghi thật
//
// ⚠️ GHI ĐÈ dòng cùng khoá chính bằng bản trong sao lưu (upsert) — tiến độ mới hơn bản sao lưu của
// những dòng đó sẽ lùi về cũ. Dòng không có trong sao lưu thì giữ nguyên (không xoá gì).
// Vì vậy mặc định chỉ CHẠY THỬ; phải thêm --ghi mới ghi.
// Nạp cả kho: theo thứ tự trong HUONG-DAN-SAO-LUU.md (bảng trỏ tới bảng khác nạp sau).
// Khoá anon thường bị RLS chặn ghi một số bảng — khi đó dùng khoá service_role, chỉ trên máy riêng.
const fs = require("fs");
const path = require("path");
const { BANG } = require("./sao-luu.js");
const LUOT = 500;   // số dòng mỗi lượt gửi — đủ nhỏ để không chạm giới hạn kích thước yêu cầu

async function chay(env, args) {
  const ghi = args.includes("--ghi");
  const [thuMuc, bang] = args.filter(a => a !== "--ghi");
  if (!thuMuc || !bang) { console.error("Cách dùng: node kiem-thu/khoi-phuc.js <thư mục sao lưu> <bảng> [--ghi]"); return 2; }
  if (!BANG[bang]) { console.error(`Bảng lạ: "${bang}". Các bảng có sao lưu: ${Object.keys(BANG).join(", ")}`); return 2; }
  const tep = path.join(thuMuc, bang + ".json");
  if (!fs.existsSync(tep)) { console.error(`Không thấy tệp ${tep}`); return 2; }
  const hang = JSON.parse(fs.readFileSync(tep, "utf8"));
  if (!Array.isArray(hang)) { console.error(`${tep} không phải danh sách dòng`); return 2; }

  if (!ghi) {
    console.log(`CHẠY THỬ: sẽ nạp ${hang.length} dòng vào bảng ${bang} (ghi đè dòng cùng khoá ${BANG[bang]}).`);
    console.log("Chưa ghi gì. Thêm --ghi ở cuối lệnh để ghi thật.");
    return 0;
  }
  const url = (env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = env.SUPABASE_KEY || "";
  if (!url || !key) { console.error("THIẾU SECRET: cần cả SUPABASE_URL và SUPABASE_KEY."); return 2; }

  let da = 0;
  for (let i = 0; i < hang.length; i += LUOT) {
    const phan = hang.slice(i, i + LUOT);
    const r = await fetch(`${url}/rest/v1/${bang}?on_conflict=${BANG[bang]}`, {
      method: "POST", body: JSON.stringify(phan),
      headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json",
                 Prefer: "resolution=merge-duplicates,return=minimal" } });
    if (!r.ok) {
      console.error(`✗ LỖI bảng ${bang} ở dòng ${i + 1}–${i + phan.length}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
      console.error(`Đã nạp ${da}/${hang.length} dòng trước khi lỗi. Sửa lỗi rồi chạy lại — nạp lại dòng đã có không sao (ghi đè).`);
      return 1;
    }
    da += phan.length;
    console.log(`  ${da}/${hang.length}`);
  }
  console.log(`✓ Đã nạp ${da} dòng vào bảng ${bang}.`);
  return 0;
}

module.exports = { chay };
if (require.main === module)
  chay(process.env, process.argv.slice(2)).then(c => process.exit(c), e => { console.error("✗ LỖI: " + (e.message || e)); process.exit(1); });
