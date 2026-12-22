/* Nhắc nhở qua thông báo đẩy, và chia sẻ app. Nạp sau ui.js.
   Máy chủ chỉ nhận: địa chỉ nhận thông báo, múi giờ, giờ nhắc, việc nào hôm nay khỏi nhắc. Câu chữ do máy này tự soạn (sw.js). */

/* địa chỉ máy chủ nhắc; để trống thì ẩn phần nhắc nhở */
const PUSH_URL = (location.hostname === 'localhost' && localStorage.getItem('fitapp.pushurl')) || '';
const REM = {
  weigh: ['⚖️', 'Cân nặng buổi sáng', '07:00', 'Mỗi ngày'],
  gym: ['🏋️', 'Buổi tập', '17:00', 'Chỉ những ngày có lịch tập'],
  food: ['🍚', 'Ghi đủ ăn', '21:00', 'Mỗi ngày'],
  checkin: ['📈', 'Check-in tuần', '08:00', 'Khi tới hạn'],
};
const remOf = t => Object.assign({ on: true, at: REM[t][2] }, S.rem && S.rem[t]);

/* tình trạng của riêng máy này, không nằm trong file sao lưu */
const PKEY = 'fitapp.push';
const pushSt = () => { try { return JSON.parse(localStorage.getItem(PKEY)) || {}; } catch (e) { return {}; } };
const setPushSt = o => { try { localStorage.setItem(PKEY, JSON.stringify(o)); } catch (e) { } };
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const pushOn = () => canPush() && !!pushSt().on && Notification.permission === 'granted';

function pushCall(path, body) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
  return fetch(PUSH_URL + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true, signal: ctl.signal } : { signal: ctl.signal }).finally(() => clearTimeout(t));
}
const keyBytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function getSub(make) {
  const reg = await navigator.serviceWorker.ready, old = await reg.pushManager.getSubscription();
  if (old || !make) return old;
  const r = await pushCall('/key'); if (!r.ok) throw new Error('key');
  return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes((await r.json()).key) });
}

/* ngày tới hạn check-in lần này; đã qua hạn thì giữ ngày cũ để không nhắc đi nhắc lại */
function checkinDay() { let d = today(); if (checkinDue(d)) { for (let i = 0; i < 60 && checkinDue(addDays(d, -1)); i++) d = addDays(d, -1); } else for (let i = 0; i < 8 && !checkinDue(d); i++) d = addDays(d, 1); return d; }
function remDone() {
  const k = today(), out = {};
  if (weightOn(k)) out.weigh = k;
  if (workoutDone(k) || S.active === k) out.gym = k;
  if (fullDay(k)) out.food = k;
  return out;
}
function remPlan() {
  const every = [0, 1, 2, 3, 4, 5, 6], gym = [...new Set(days().filter(d => d.ex.length).map(d => d.dow))].sort(), items = [];
  for (const t in REM) { const r = remOf(t); if (r.on) items.push(t === 'checkin' ? { t, at: r.at, on: checkinDay() } : { t, at: r.at, days: t === 'gym' ? gym : every }); }
  return { tz: Intl.DateTimeFormat().resolvedOptions().timeZone, items, skip: remDone() };
}

/* câu chữ và hình để sw.js dùng khi app đang đóng */
let icMemo = {};
async function avatarIcon() {
  const P = S.profile, id = P.avatar === 'photo' && S.photo ? S.photo : avById(P.avatar).id;
  if (icMemo.id === id) return icMemo.url;
  if (id === S.photo) return S.photo;
  const im = new Image(), svg = avById(P.avatar).svg.replace('<svg', '<svg width="192" height="192"' + (/^<svg[^>]*xmlns=/.test(avById(P.avatar).svg) ? '' : ' xmlns="http://www.w3.org/2000/svg"'));
  await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = 'data:image/svg+xml,' + encodeURIComponent(svg); });
  const c = document.createElement('canvas'); c.width = c.height = 192; c.getContext('2d').drawImage(im, 0, 0, 192, 192);
  icMemo = { id, url: c.toDataURL('image/png') }; return icMemo.url;
}
async function saveWords() {
  const P = S.profile, names = {}; for (const d of days()) if (d.ex.length) names[d.dow] = d.name;
  const info = { who: P.avatar === 'photo' ? 'Gym Plan' : avById(P.avatar).name, days: names, done: remDone(), icon: await avatarIcon().catch(() => null) };
  await (await caches.open('gymplan-rem')).put('rem.json', new Response(JSON.stringify(info)));
}

/* gửi lịch nhắc lên máy chủ khi có gì đổi, và ít nhất mỗi ngày một lần */
let remT = null, remJob = null, remAgain = false;
async function syncOnce(force) {
  if (!PUSH_URL || !S.profile || !pushOn()) return false;
  await saveWords();
  const sub = await getSub(true), plan = remPlan(), sig = sub.endpoint + JSON.stringify(plan), st = pushSt();
  if (!force && st.sig === sig && st.day === today()) return true;
  const r = await pushCall('/sub', Object.assign({ sub: sub.toJSON() }, plan)); if (!r.ok) throw new Error('sub ' + r.status);
  if (pushSt().on) setPushSt({ on: true, sig, day: today() });
  return true;
}
function syncPush(force) {
  clearTimeout(remT); remT = null;
  if (remJob) { remAgain = true; return remJob; }
  remJob = syncOnce(force).finally(() => { remJob = null; if (remAgain) { remAgain = false; remSoon(); } });
  return remJob;
}
const quietSync = () => syncPush().catch(e => console.warn('sync', e.message));
function remSoon() { if (!PUSH_URL || !pushSt().on) return; clearTimeout(remT); remT = setTimeout(quietSync, 2500); }
document.addEventListener('visibilitychange', () => { if (document.hidden ? remT : pushSt().on) quietSync(); });
addEventListener('online', remSoon);

async function pushStart() {
  if (await Notification.requestPermission() !== 'granted') { render(); return toast('Bạn chưa cho phép thông báo'); }
  U.remBusy = true; render(); setPushSt({ on: true });
  try { await syncPush(true); U.remBusy = false; render(); cheer('ex', 'Đã bật nhắc nhở'); }
  catch (e) { console.warn('push', e); setPushSt({}); U.remBusy = false; render(); toast(navigator.onLine === false ? 'Cần có mạng để bật nhắc nhở' : 'Chưa bật được. Thử lại sau ít phút nhé'); }
}
async function pushStop() {
  setPushSt({}); clearTimeout(remT); remT = null;
  try { const s = await getSub(false); if (s) { pushCall('/del', { endpoint: s.endpoint }).catch(() => { }); await s.unsubscribe(); } await caches.delete('gymplan-rem'); } catch (e) { console.warn('off', e); }
}

/* ---------- giao diện ---------- */
function remindSheet() {
  const head = '<h2>Nhắc nhở</h2>';
  if (isIOS && !installed()) return `${head}<div class="small mut" style="margin-bottom:12px">iPhone chỉ cho gửi thông báo khi app nằm trên màn hình chính. Làm một lần như sau:</div>
    ${['Mở trang này bằng Safari', 'Bấm nút Chia sẻ, chọn “Thêm vào MH chính”', 'Mở Gym Plan từ màn hình chính, vào lại đây và bấm Bật'].map((x, i) => `<div class="todo"><div class="ck">${i + 1}</div><div class="grow">${x}</div></div>`).join('')}
    <div class="sug adj" style="margin-top:14px">Bản trên màn hình chính không thấy dữ liệu bạn ghi trong Safari. Hãy vào Cài đặt, bấm “Sao lưu ra file” trước, rồi khôi phục ở bản mới.</div>`;
  if (!canPush()) return `${head}<div class="small mut">Trình duyệt này không nhận được thông báo. Trên Android hãy mở bằng Chrome. Trên iPhone cần iOS 16.4 trở lên.</div>`;
  if (Notification.permission === 'denied') return `${head}<div class="small mut">Bạn đang chặn thông báo của Gym Plan. Vào Cài đặt của điện thoại, mục Thông báo, cho phép ${isIOS ? 'Gym Plan' : 'Gym Plan hoặc Chrome'}, rồi quay lại đây.</div>`;
  const on = pushOn();
  const rows = Object.entries(REM).map(([t, [e, n, , d]]) => { const r = remOf(t); return `<div class="tgl rem ${r.on ? 'on' : ''}"><span class="grow"><b>${e} ${n}</b><span class="small mut">${d}</span></span><input class="inp rt" type="time" data-rt="${t}" value="${r.at}" aria-label="Giờ nhắc: ${n}" ${r.on ? '' : 'disabled'}><button role="switch" aria-checked="${r.on}" aria-label="${n}" data-a="remTgl" data-v="${t}"><i></i></button></div>`; }).join('');
  return `${head}<div class="small mut" style="margin-bottom:12px">${on ? 'Đang bật trên máy này. Việc nào làm rồi thì hôm đó không nhắc nữa.' : 'Thông báo tới cả khi app đang đóng. Việc nào làm rồi thì hôm đó không nhắc nữa.'}</div>
    <div class="tgls">${rows}</div>
    <div class="col" style="margin-top:14px">${on ? '<button class="btn" data-a="remTest">Gửi thử một thông báo</button><button class="btn ghost" data-a="remOff">Tắt nhắc nhở trên máy này</button>' : `<button class="btn" data-a="remOn" ${U.remBusy ? 'disabled' : ''}>${U.remBusy ? 'Đang bật…' : 'Bật nhắc nhở'}</button>`}</div>
    <div class="tiny mut" style="margin-top:12px">Máy chủ nhắc chỉ giữ địa chỉ nhận thông báo, múi giờ, giờ nhắc và việc nào hôm nay đã xong. Cân nặng, món ăn, buổi tập vẫn nằm trên máy bạn. Thông báo có thể trễ vài phút.</div>`;
}
/* hai hàng trong trang hồ sơ */
const extrasCard = () => `<div class="card list" style="padding-top:4px;padding-bottom:4px">${PUSH_URL ? `<div class="it" data-a="sheet" data-v="remind"><div class="foodimg">🔔</div><div class="grow"><b>Nhắc nhở</b><div class="small mut">${pushOn() ? 'Đang bật' : 'Đang tắt'}</div></div>${ic('r')}</div>` : ''}<div class="it" data-a="shareApp"><div class="foodimg">🎁</div><div class="grow"><b>Chia sẻ app</b><div class="small mut">Gửi link cho bạn bè. Dữ liệu của bạn không đi kèm.</div></div>${ic('r')}</div></div>`;

async function shareApp() {
  const url = location.origin + location.pathname.replace(/[^/]*$/, ''), text = 'Gym Plan: ghi buổi tập, đồ ăn, cân nặng. Mở bằng Safari hoặc Chrome rồi thêm vào màn hình chính.';
  if (navigator.share) try { await navigator.share({ title: 'Gym Plan', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); toast('Đã chép link, dán gửi bạn bè nhé', true); } catch (e) { prompt('Chép link này:', url); }
}
const setRem = (t, o) => { S.rem = Object.assign({}, S.rem, { [t]: Object.assign(remOf(t), o) }); save(); };
Object.assign(ACT, {
  shareApp, remOn: () => pushStart(),
  remOff: async () => { await pushStop(); render(); toast('Đã tắt nhắc nhở'); },
  remTgl: t => { const v = t.dataset.v; setRem(v, { on: !remOf(v).on }); render(); },
  remTest: async t => {
    t.disabled = true;
    try {
      await syncPush(); const s = await getSub(false); let r = await pushCall('/test', { endpoint: s.endpoint });
      if (r.status === 404) { await syncPush(true); r = await pushCall('/test', { endpoint: s.endpoint }); }
      toast(r.ok ? 'Đã gửi, đợi vài giây nhé' : r.status === 429 ? 'Vừa gửi xong, đợi 10 giây nữa' : 'Chưa gửi được, thử lại sau');
    } catch (e) { console.warn('test', e); toast('Chưa gửi được, kiểm tra mạng'); }
    t.disabled = false;
  },
});
document.addEventListener('change', e => { const t = e.target.dataset && e.target.dataset.rt; if (!t) return; if (/^\d\d:\d\d$/.test(e.target.value)) setRem(t, { at: e.target.value }); else e.target.value = remOf(t).at; });

/* bấm vào thông báo thì mở đúng chỗ */
function goRemind(t) {
  if (!S.profile || !(t in REM)) return;
  U.tab = t === 'gym' ? 'work' : t === 'food' ? 'nutri' : 'dash'; U.date = today(); U.wk = 0;
  U.sheet = t === 'weigh' && !weightOn(today()) ? { type: 'weight' } : t === 'checkin' ? { type: 'checkin' } : null; render();
}
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.go) goRemind(e.data.go); });
{ const go = new URLSearchParams(location.search).get('go'); if (go) { history.replaceState(null, '', location.pathname); goRemind(go); } }
if (pushSt().on) quietSync();
