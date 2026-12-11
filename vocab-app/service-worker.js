// Service Worker — cache vỏ ứng dụng để cài đặt (PWA) và mở nhanh/offline phần giao diện.
// Lưu ý: dữ liệu (học sinh, từ vựng) vẫn cần mạng vì lưu trên Supabase.
// Tăng số này mỗi lần deploy để trình duyệt bỏ bản cache cũ và lấy giao diện mới.
const CACHE = "vocab-shell-v188";
const SHELL = [
  "dang-nhap.html", "hoc-sinh.html", "admin-login.html", "admin.html", "admin-progress.html", "index.html", "doan-tu.html",
  "css/style.css", "js/config.js", "js/common.js", "js/chuoi.js", "js/engine3.js", "js/doan-tu.js",
  "manifest.webmanifest", "icon-192.png", "icon-512.png"
];

// Thư viện Supabase nằm trên CDN của người khác nhưng lại là thứ CHẶN cả trang:
// ba file js/*.js phía sau chỉ chạy sau khi nó tải xong. Để ngoài cache thì mỗi
// lần mở web đều phải đi ra Internet lấy lại, và mất mạng là web không khởi động
// nổi dù vỏ đã nằm sẵn trong máy. Vì vậy cache luôn.
// ⚠️ GHIM PHIÊN BẢN CHÍNH XÁC, cùng số với thẻ <script> ở dang-nhap / admin-login / hoc-sinh /
// admin (.html). Trước đây "@2" là phiên bản trôi: cache giữ bản cũ còn trang đã tải bản mới
// (hoặc ngược lại), và mỗi lần thư viện ra bản mới là một lần đổi hành vi không ai kiểm.
// Muốn nâng cấp: đổi số ở CẢ 5 CHỖ này + tăng CACHE (có phép thử canh khớp số).
const CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0";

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
  // Riêng CDN vẫn bọc try: nó là máy chủ của người khác, hỏng thì web vẫn chạy
  // được bằng cách ra mạng lấy trực tiếp.
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // cache:"reload" ép lấy bản MỚI từ máy chủ. Không có nó, trình duyệt có thể
    // đưa bản cũ trong bộ nhớ đệm HTTP của chính nó vào cache mới — deploy xong
    // vẫn thấy giao diện cũ dù đã tăng số phiên bản.
    await c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })));
    // ============================================================
    // ⚠️ CHỈ CACHE KHI MÁY CHỦ TRẢ LỜI LÀNH LẶN (res.ok)
    // ============================================================
    // fetch() KHÔNG NÉM LỖI khi máy chủ trả 404, 429 hay 500 — với nó thì "đã hỏi
    // được và đã có câu trả lời" là thành công, chỉ khác ở res.ok = false. Nên
    // khối try...catch bên ngoài KHÔNG bắt được gì cả.
    //
    // Bản cũ đem thẳng câu trả lời đó đi cache. Một lần CDN trục trặc (jsDelivr
    // chặn tạm vì quá nhiều request, hay mạng nhà mạng chèn trang thông báo) là
    // TRANG LỖI ẤY được lưu lại DƯỚI ĐÚNG TÊN của thư viện Supabase. Mà phần fetch
    // bên dưới ƯU TIÊN CACHE, nên từ giây đó trở đi máy của em nạp trang lỗi thay
    // cho thư viện: web trắng màn hình, và TỰ NÓ KHÔNG BAO GIỜ SỬA ĐƯỢC — trừ khi
    // đổi số CACHE hoặc em xoá dữ liệu trình duyệt.
    //
    // Không cache được thì thôi: phần fetch bên dưới sẽ ra mạng lấy trực tiếp.
    try {
      const raCdn = await fetch(CDN, { cache: "reload", mode: "cors" });
      if (raCdn && raCdn.ok) await c.put(CDN, raCdn);
      else console.warn("service worker: CDN trả về " + (raCdn && raCdn.status) +
                        " — KHÔNG cache, để lần mở sau ra mạng lấy trực tiếp");
    } catch (e) { console.warn("service worker: chưa cache được thư viện CDN —", e); }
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

  // Thư viện CDN: lấy thẳng từ cache, khỏi ra mạng. Bản đã cache do bước install
  // tải về nên luôn khớp với phiên bản vỏ hiện tại.
  // Chưa có trong cache (install không tải được) thì ra mạng lấy rồi GHI cache — chỉ khi res.ok,
  // để một lần CDN trả 404/429 không bị lưu thành "thư viện". Thẻ <script> gọi kiểu no-cors cho
  // ra phản hồi opaque (ok=false, không cache được) nên tự gọi lại bằng cors.
  if (req.url.startsWith(CDN)) {
    e.respondWith(caches.match(req).then(r => r || fetch(req.url, { mode: "cors" }).then(res => {
      if (res && res.ok) { const ban = res.clone(); caches.open(CACHE).then(c => c.put(req.url, ban)).catch(() => {}); }
      return res;
    })));
    return;
  }
  // Mọi thứ khác không cùng thư mục (Supabase...) để mạng lo, không đụng vào.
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
