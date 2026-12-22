const C = 'gymplan-v8';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'foods.js', 'core.js', 'avatars.js', 'fx.js', 'train.js', 'profile.js', 'ui.js', 'remind.js', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== 'gymplan-rem').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* mạng trước, lỗi mạng thì dùng bản đã lưu: sửa code là thấy ngay, mất mạng vẫn chạy */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});

/* ---------- nhắc nhở: máy chủ chỉ gửi loại việc và ngày, câu chữ soạn ở đây từ dữ liệu app để lại ---------- */
const WORDS = {
  weigh: () => ['Lên cân cái nào', 'Cân trước khi ăn sáng, mất 10 giây thôi.'],
  gym: i => [i.day ? `Hôm nay có buổi ${i.day}` : 'Tới giờ tập rồi', 'Đứng dậy đi, ghế không giúp lên cơ đâu.'],
  food: () => ['Hôm nay ghi đủ ăn chưa?', 'Nhớ lại xem còn món nào chưa ghi.'],
  checkin: () => ['Tới hạn check-in tuần', 'Vào xem calo tuần này cần đổi gì không.'],
  test: () => ['Thông báo chạy rồi nè', 'Từ giờ tới giờ hẹn là tôi réo.'],
};
const PRAISE = { weigh: 'Cân xong rồi, giỏi.', gym: 'Tập xong rồi thì nghỉ thôi, đỉnh.', food: 'Ghi đủ ăn rồi, giỏi quá.' };
self.addEventListener('push', e => e.waitUntil((async () => {
  let m = {}, i = {};
  try { m = e.data.json(); } catch (x) { }
  try { const r = await caches.match('rem.json', { cacheName: 'gymplan-rem' }); if (r) i = await r.json(); } catch (x) { }
  const t = WORDS[m.t] ? m.t : 'test'; i.day = m.d && i.days ? i.days[new Date(m.d + 'T00:00:00').getDay()] : '';
  let [title, body] = WORDS[t](i); if (m.d && i.done && i.done[t] === m.d && PRAISE[t]) { title = PRAISE[t]; body = 'Hôm nay khỏi nhắc nữa.'; }
  await self.registration.showNotification(title, { body: i.who && i.who !== 'Gym Plan' ? `${i.who}: ${body}` : body, icon: i.icon || 'icon-192.png', tag: 'gym-' + t, data: { go: t } });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); const go = (e.notification.data || {}).go; e.waitUntil((async () => {
  const w = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find(c => c.url.startsWith(self.registration.scope));
  if (w) { w.postMessage({ go }); return w.focus(); }
  return self.clients.openWindow(self.registration.scope + (go && go !== 'test' ? '?go=' + go : ''));
})()); });
