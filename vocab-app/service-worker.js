// Service Worker — cache vỏ ứng dụng để cài đặt (PWA) và mở nhanh/offline phần giao diện.
// Lưu ý: dữ liệu (học sinh, từ vựng) vẫn cần mạng vì lưu trên Supabase.
// Tăng số này mỗi lần deploy để trình duyệt bỏ bản cache cũ và lấy giao diện mới.
const CACHE = "vocab-shell-v48";
const SHELL = [
  "dang-nhap.html", "hoc-sinh.html", "admin-login.html", "admin.html", "admin-progress.html", "index.html",
  "css/style.css", "js/config.js", "js/common.js", "js/engine3.js",
  "manifest.webmanifest", "icon-192.png", "icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()).catch(() => {}));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  // chỉ xử lý tài nguyên cùng thư mục (vỏ ứng dụng); còn lại (Supabase, CDN) để mạng lo
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match("dang-nhap.html")))
  );
});
