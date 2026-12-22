/* Cảm giác khi dùng app: âm thanh, rung, hiệu ứng động, bánh xe lướt tay. Nạp sau core.js, trước train.js. */

/* ---------- công tắc trong Cài đặt ---------- */
const FX = [['sound', 'Âm thanh khi xong việc', 'Tiếng nhỏ khi xong set, thêm món, ghi cân nặng'], ['bell', 'Chuông hết giờ nghỉ', 'Kêu khi hết giờ nghỉ giữa set'], ['vib', 'Rung', 'iPhone không cho trang web rung'], ['anim', 'Hiệu ứng động', 'Dấu tích nảy, pháo giấy khi xong bài và xong buổi']];
if (S.mute) { S.fx = Object.assign({ bell: false }, S.fx); delete S.mute; }
/* chưa chọn thì hiệu ứng theo cài đặt của máy; đã bật/tắt trong app thì theo app */
const fxOn = k => S.fx && S.fx[k] != null ? S.fx[k] : k !== 'anim' || !matchMedia('(prefers-reduced-motion: reduce)').matches;
const calm = () => !fxOn('anim');
const fxToggles = () => FX.map(([k, t, d]) => `<button class="tgl ${fxOn(k) ? 'on' : ''}" role="switch" aria-checked="${fxOn(k)}" data-a="fxToggle" data-v="${k}"><span class="grow"><b>${t}</b><span class="small mut">${d}</span></span><i></i></button>`).join('');
function fxToggle(t) {
  const k = t.dataset.v, on = !fxOn(k);
  S.fx = Object.assign({}, S.fx, { [k]: on }); save();
  t.classList.toggle('on', on); t.setAttribute('aria-checked', on);
  $('#app').classList.toggle('noanim', calm());
  if (!on) return;
  if (k === 'sound') play('set'); else if (k === 'bell') bell(); else if (k === 'vib') buzz([40, 60, 40]); else confetti(16);
}

/* ---------- âm thanh & rung ---------- */
let audio = null, wake = null;
function unlockAudio() {
  if (!fxOn('sound') && !fxOn('bell')) return;
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) { }
}
document.addEventListener('click', unlockAudio, true);
function tones(list, vol) {
  if (!audio) return;
  for (const [hz, t, len] of list) {
    const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + t;
    o.frequency.value = hz; g.gain.setValueAtTime(.001, at); g.gain.exponentialRampToValueAtTime(vol, at + .02); g.gain.exponentialRampToValueAtTime(.001, at + len);
    o.connect(g); g.connect(audio.destination); o.start(at); o.stop(at + len + .02);
  }
}
const SOUNDS = {
  add: [[740, 0, .12]],
  set: [[660, 0, .12], [880, .09, .18]],
  ex: [[660, 0, .13], [830, .1, .13], [990, .2, .28]],
  win: [[523, 0, .16], [659, .13, .16], [784, .26, .16], [1047, .39, .5]],
};
const play = kind => { if (fxOn('sound')) tones(SOUNDS[kind], .22); };
const bell = () => { if (fxOn('bell')) tones([[880, 0, .18], [880, .25, .18], [880, .5, .18]], .4); };
const buzz = p => { try { if (fxOn('vib') && navigator.vibrate) navigator.vibrate(p); } catch (e) { } };

/* ---------- thông báo ---------- */
function toast(msg, good) {
  $$('.toast').forEach(t => t.remove());
  const el = document.createElement('div'); el.className = 'toast' + (good ? ' good' : ''); el.setAttribute('role', 'status');
  el.innerHTML = `${good === 'av' ? `<span class="tav">${avatarHTML()}</span>` : good ? '<svg class="i" viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>' : ''}<span>${esc(msg)}</span>`;
  $('#app').appendChild(el); setTimeout(() => el.remove(), 2600);
}
function confetti(n) {
  if (calm()) return;
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  const col = ['#5b9bff', '#3ccf91', '#ffb84d', '#8b7bff', '#ff6173'];
  box.innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${col[i % 5]};animation-delay:${(Math.random() * .3).toFixed(2)}s;--dx:${Math.round(Math.random() * 120 - 60)}px;--r:${Math.round(Math.random() * 900)}deg"></i>`).join('');
  $('#app').appendChild(box); setTimeout(() => box.remove(), 2200);
}
/* xong một việc: add = nhỏ, set = xong set, ex = xong bài hoặc mốc trong ngày, win = xong buổi */
function cheer(kind, msg) {
  play(kind); buzz(kind === 'win' ? [60, 60, 60, 60, 160] : kind === 'ex' ? [40, 50, 80] : 25);
  if (kind === 'ex') confetti(18); else if (kind === 'win') confetti(60);
  if (msg) toast(msg, kind === 'ex' || kind === 'win' ? 'av' : true);
}

/* giữ màn hình sáng khi đang ở màn tập */
async function keepAwake(on) {
  try {
    if (on && !wake && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
    else if (!on && wake) { const w = wake; wake = null; await w.release(); }
  } catch (e) { }
}

/* ---------- bánh xe lướt tay ----------
   Lướt dọc để chọn, bấm số ở giữa để gõ. opt: int = số nguyên, max, settle = chỉ áp dụng khi bánh xe đã dừng */
const WH = 44, WHEELS = {};
const range = (a, b, step) => { const out = []; for (let i = 0; a + i * step <= b + 1e-9; i++) out.push(Math.round((a + i * step) * 100) / 100); return out; };
const numVi = v => v == null ? '–' : String(v).replace('.', ',');
const withVal = (vals, v) => vals.includes(v) ? vals : vals.concat([v]).sort((a, b) => (a == null ? -1 : a) - (b == null ? -1 : b));
const wheelItems = w => w.values.map((v, i) => `<div class="wi ${i === w.idx ? 'on' : ''}">${w.show(v)}</div>`).join('');
function wheel(id, label, values, value, pick, opt = {}) {
  if (value === undefined || value === '') value = null;
  values = withVal(values, value);
  const w = WHEELS[id] = { values, pick, idx: values.indexOf(value), show: opt.show || numVi, settle: opt.settle, int: opt.int, max: opt.max || 500, min: opt.min || 0 };
  return `<div class="wh"><div class="wl">${label}</div><div class="wb"><div class="wheel" data-w="${id}" tabindex="0" aria-label="${label}">${wheelItems(w)}</div></div></div>`;
}
function placeWheels() { $$('.wheel').forEach(el => { const w = WHEELS[el.dataset.w]; if (w) el.scrollTop = w.idx * WH; }); }
function applyWheel(w) { clearTimeout(w.t); if (!w.pending) return; w.pending = false; w.pick(w.values[w.idx]); }
let typing = null;
const flushWheels = () => Object.values(WHEELS).forEach(applyWheel);
document.addEventListener('scroll', e => {
  const el = e.target; if (!el.classList || !el.classList.contains('wheel')) return;
  const w = WHEELS[el.dataset.w]; if (!w) return;
  const i = clamp(Math.round(el.scrollTop / WH), 0, w.values.length - 1); if (i === w.idx) return;
  if (el.children[w.idx]) el.children[w.idx].classList.remove('on');
  w.idx = i; el.children[i].classList.add('on'); buzz(4);
  w.pending = true; clearTimeout(w.t);
  if (w.settle) w.t = setTimeout(() => applyWheel(w), 350); else applyWheel(w);
}, true);
document.addEventListener('click', e => {
  if (e.target.closest('.wtype')) return;
  if (typing) typing(); // iPhone không phải lúc nào cũng tự rời ô nhập
  const it = e.target.closest('.wi');
  if (!it) { flushWheels(); return; }
  const el = it.parentElement, w = WHEELS[el.dataset.w], i = [...el.children].indexOf(it);
  if (i !== w.idx) { el.scrollTo({ top: i * WH, behavior: calm() ? 'auto' : 'smooth' }); return; }
  /* bấm số ở giữa: gõ tay */
  const inp = document.createElement('input'); inp.className = 'wtype'; inp.inputMode = w.int ? 'numeric' : 'decimal'; inp.value = w.values[i] == null ? '' : numVi(w.values[i]);
  el.parentElement.appendChild(inp); inp.focus(); inp.select();
  const done = () => {
    typing = null;
    if (!inp.isConnected || inp.done) return; inp.done = true;
    let v = num(inp.value); inp.remove(); if (v == null) return;
    v = clamp(w.int ? Math.round(v) : Math.round(v * 100) / 100, w.min, w.max);
    w.values = withVal(w.values, v); w.idx = w.values.indexOf(v); el.innerHTML = wheelItems(w); el.scrollTop = w.idx * WH;
    w.pending = true; applyWheel(w);
  };
  typing = done; inp.addEventListener('blur', done); inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') done(); });
}, true);
