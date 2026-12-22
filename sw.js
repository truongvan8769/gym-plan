const C = 'gymplan-v7';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'foods.js', 'core.js', 'avatars.js', 'fx.js', 'train.js', 'profile.js', 'ui.js', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* mạng trước, lỗi mạng thì dùng bản đã lưu: sửa code là thấy ngay, mất mạng vẫn chạy */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
