// Service Worker — cache vỏ ứng dụng để cài đặt (PWA) và mở nhanh/offline phần giao diện.
// Lưu ý: dữ liệu (học sinh, từ vựng) vẫn cần mạng vì lưu trên Supabase.
// Tăng số này mỗi lần deploy để trình duyệt bỏ bản cache cũ và lấy giao diện mới.
const CACHE = "vocab-shell-v196";
const SHELL = [
  "dang-nhap.html", "hoc-sinh.html", "admin-login.html", "admin.html", "admin-progress.html", "index.html", "doan-tu.html",
  "css/style.css", "css/dang-nhap.css", "js/supabase.js", "js/config.js", "js/common.js", "js/chuoi.js", "js/engine3.js", "js/doan-tu.js",
  "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"
];

// Thư viện Supabase (js/supabase.js, bản 2.119.0 lấy từ npm) nằm cùng vỏ từ 10/12/2026 (đề xuất 11):
// trước đây nạp từ CDN jsDelivr — thêm một kết nối ở lần mở đầu, và nhà mạng chặn jsDelivr là web trắng.

self.addEventListener("install", e => {
  // ⚠️ KHÔNG được nuốt lỗi của bước cache VỎ ỨNG DỤNG.
  //
  // Bản cũ bọc cả khối trong .catch(() => {}), nghĩa là tải hụt một file vỏ
  // (hoặc mạng rớt giữa chừng) vẫn được coi là CÀI ĐẶT THÀNH CÔNG. Bản service
  // worker đó liền được kích hoạt và bước activate XOÁ SẠCH cache cũ — em còn
  // lại một cache thiếu file, mở web offline là trắng màn hình, và không có cách
  // nào tự sửa ngoài xoá dữ liệu trình duyệt.
  //
  // Nay: lỗi được ném ra → trình duyệt coi lần cài này là THẤT BẠI, giữ nguyên
  // bản đang chạy (cache cũ còn nguyên) và sẽ thử lại lần sau.
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // cache:"no-cache" bắt trình duyệt HỎI LẠI máy chủ từng tệp (ETag). Không có nó, trình duyệt có
    // thể đưa bản cũ trong bộ nhớ đệm HTTP của chính nó vào cache mới — deploy xong vẫn thấy giao diện
    // cũ dù đã tăng số phiên bản. Không dùng "reload": nó tải lại TRỌN tệp dù trang vừa tải xong đúng
    // tệp ấy — lần mở đầu trên 3G tốn gấp đôi (~1 MB) và giành đường truyền với dữ liệu (vòng 2 H, 23/12).
    await c.addAll(SHELL.map(u => new Request(u, { cache: "no-cache" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  // Chỉ tới được đây khi bước install đã thành công (xem chú thích ở trên), nên
  // xoá cache cũ ở đây là an toàn: cache mới chắc chắn đã đủ file.
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Không cùng thư mục (Supabase...) thì để mạng lo, không đụng vào.
  if (url.origin !== self.location.origin) return;

  // ------------------------------------------------------------------
  // Trả từ cache TRƯỚC, cập nhật ngầm phía sau (stale-while-revalidate).
  // Trước đây làm ngược lại: luôn đợi mạng rồi mới trả. Nghĩa là cache chỉ
  // cứu lúc mất mạng, còn ngày thường học sinh vẫn phải chờ tải lại toàn bộ
  // — riêng admin.html đã 332KB. Giờ mở gần như tức thì.
  //
  // Đánh đổi: nếu deploy mà QUÊN tăng số CACHE ở trên thì lần mở đầu tiên vẫn
  // ra bản cũ, lần sau mới đúng. Vì thế việc tăng số là bắt buộc, không phải tuỳ.
  // ------------------------------------------------------------------
  e.respondWith((async () => {
    const cached = await caches.match(req);
    const fromNet = fetch(req).then(res => {
      // chỉ cache bản lành lặn; lỡ máy chủ trả 404/500 thì đừng ghi đè bản tốt
      if (res && res.ok) caches.open(CACHE).then(c => c.put(req, res.clone())).catch(() => {});
      return res;
    }).catch(() => null);

    if (cached) { e.waitUntil(fromNet); return cached; }

    const net = await fromNet;
    if (net) return net;
    // Mất mạng và chưa có trong cache: chỉ trang HTML mới được thế bằng trang
    // đăng nhập. Trả HTML cho một file .js/.css hỏng sẽ gây lỗi cú pháp khó hiểu
    // hơn nhiều so với việc để nó lỗi mạng bình thường.
    if (req.mode === "navigate") return (await caches.match("dang-nhap.html")) || Response.error();
    return Response.error();
  })());
});
