/* Phần Tập: sửa lịch, ghi giờ nghỉ, ghi chú, xem lại buổi đã tập. Nạp trước ui.js. */

const EX_TYPES = [['w', 'Tạ'], ['bw', 'Người + tạ thêm'], ['bwonly', 'Chỉ đếm reps'], ['time', 'Giữ (giây)']];
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const repsTxt = d => `${d.min === d.max ? d.min : d.min + '–' + d.max}${d.type === 'time' ? 's' : ''}`;
const restTxt = s => s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s}s`;
const hasKg = type => type === 'w' || type === 'bw';
const setTxt = (type, s) => type === 'time' ? `${s.sec}s` : type === 'bwonly' ? `${s.reps} reps` : `${type === 'bw' && s.kg ? '+' : ''}${s.kg || 0} kg × ${s.reps}`;

function lastNote(exId, before) {
  for (const k of Object.keys(S.logs).sort().reverse()) {
    if (k >= before) continue;
    const w = S.logs[k].workout, x = w && w.ex[exId];
    if (x && x.note) return { k, note: x.note };
  }
  return null;
}
const activeWorkout = () => { const w = S.active && workoutOn(S.active); return w && !w.end ? w : null; };

/* Ghi thời gian nghỉ thực tế vào set vừa tập (bỏ qua nếu quá 15 phút: chắc là quên bấm) */
function closeRest() {
  const r = U.rest; U.rest = null;
  if (!r) return;
  const w = activeWorkout(), x = w && w.ex[r.ex], s = x && x.sets[r.s];
  const sec = Math.round((Date.now() - r.from) / 1000);
  if (s && s.done && sec <= 900) { s.rest = sec; save(); }
}

/* Buổi đang ghi phải khớp với lịch vừa sửa */
function syncActive(dayId, newKgFor) {
  const w = activeWorkout(); if (!w || w.dayId !== dayId) return;
  const day = dayById(dayId), k = S.active;
  day.ex.forEach((def, i) => {
    let x = w.ex[def.id];
    const sg = suggest(day, def, i, k);
    const blank = () => ({ kg: sg.kg, reps: def.type === 'time' ? null : sg.reps, sec: def.type === 'time' ? sg.sec : null, done: false });
    if (!x) x = w.ex[def.id] = { sets: Array.from({ length: sg.sets }, blank), sug: { reason: sg.reason, tone: sg.tone } };
    x.name = def.name; x.type = def.type;
    if (def.id === newKgFor) { x.sets.forEach(s => { if (!s.done) s.kg = def.kg == null ? null : def.kg; }); x.sug = { reason: sg.reason, tone: sg.tone }; }
    while (x.sets.length < sg.sets) x.sets.push(x.sets.length ? Object.assign({}, x.sets[x.sets.length - 1], { done: false, rest: undefined }) : blank());
    while (x.sets.length > sg.sets && !x.sets[x.sets.length - 1].done) x.sets.pop();
  });
  for (const id in w.ex) if (!day.ex.find(d => d.id === id) && !w.ex[id].sets.some(s => s.done)) delete w.ex[id];
  save();
}

/* =============== XEM TRƯỚC MỘT BUỔI =============== */
function previewSheet(id) {
  const day = dayById(id); if (!day) return '';
  const k = today(), act = activeWorkout(), resume = act && act.dayId === id;
  const items = day.ex.map((def, i) => {
    const sg = suggest(day, def, i, k), last = history(def.id, k)[0], note = lastNote(def.id, '9999-12-31');
    return `<div class="it" data-a="exHist" data-v="${def.id}"><div class="grow"><b>${esc(def.name)}</b>
      <div class="small mut">${sg.sets}×${repsTxt(def)} · nghỉ ${restTxt(def.rest)}${sg.kg != null && hasKg(def.type) ? ` · ${def.type === 'bw' ? '+' : ''}${sg.kg} kg` : ''}</div>
      ${last ? `<div class="tiny" style="color:var(--acc)">Lần trước ${dmy(last.k)}: ${last.sets.map(s => setTxt(def.type, s)).join(', ')}</div>` : ''}
      ${def.tip ? `<div class="tiny" style="color:var(--warn)">${esc(def.tip)}</div>` : ''}
      ${note ? `<div class="tiny mut">Ghi chú ${dmy(note.k)}: ${esc(note.note)}</div>` : ''}</div>${ic('r', 'mut')}</div>`;
  }).join('');
  return `<h2>${esc(day.name)}</h2><div class="small mut">${esc(day.tag)} · ${day.ex.length} bài · ${estMinutes(day)} phút</div>
    <div class="row" style="margin:14px 0 6px"><button class="btn grow" data-a="${resume ? 'openSession' : 'startW'}" data-v="${day.id}">${ic('play')} ${resume ? 'Tiếp tục ghi' : 'Tập và ghi lại'}</button><button class="btn ghost" data-a="editDay" data-v="${day.id}">${ic('edit')} Sửa</button></div>
    <div class="list">${items || '<div class="empty">Buổi này chưa có bài. Bấm Sửa để thêm.</div>'}</div>`;
}

/* =============== SỬA BUỔI =============== */
function editDaySheet(id) {
  const day = dayById(id); if (!day) return '';
  const rows = day.ex.map((def, i) => `<div class="it" data-a="editEx" data-day="${day.id}" data-v="${def.id}">
      <div class="grow"><b>${esc(def.name)}</b><div class="small mut">${def.sets}×${repsTxt(def)} · nghỉ ${restTxt(def.rest)}</div></div>
      <button class="mv" data-a="exMove" data-day="${day.id}" data-v="${def.id}" data-d="-1" aria-label="Đưa lên" ${i ? '' : 'disabled'}>${ic('up')}</button>
      <button class="mv" data-a="exMove" data-day="${day.id}" data-v="${def.id}" data-d="1" aria-label="Đưa xuống" ${i < day.ex.length - 1 ? '' : 'disabled'}>${ic('down')}</button></div>`).join('');
  return `<h2>Sửa buổi tập</h2>
    <div class="field"><label>Tên buổi</label><input class="inp" value="${esc(day.name)}" data-i="dayName" data-id="${day.id}"></div>
    <div class="field"><label>Tập vào (chọn thứ đã có buổi khác thì hai buổi đổi chỗ)</label><div class="chips">${DAY_ORDER.map(d => `<button class="chip ${day.dow === d ? 'on' : ''}" data-a="dayDow" data-day="${day.id}" data-v="${d}">${DOW[d]}</button>`).join('')}</div></div>
    <div class="small mut">Bấm vào bài để sửa set, rep, tạ, giờ nghỉ.</div>
    <div class="list" style="margin-bottom:12px">${rows || '<div class="empty">Chưa có bài nào.</div>'}</div>
    <button class="btn ghost full" data-a="editEx" data-day="${day.id}" data-v="">${ic('plus')} Thêm bài</button>
    <button class="btn full" style="margin-top:10px" data-a="preview" data-v="${day.id}">Xong</button>
    <div class="row sp" style="margin-top:18px"><button class="lnk small" style="color:var(--bad)" data-a="delDay" data-v="${day.id}">Xóa buổi này</button>${S.program ? '<button class="lnk small" style="color:var(--mut)" data-a="resetPlan">Khôi phục lịch gốc</button>' : ''}</div>`;
}

/* =============== SỬA MỘT BÀI =============== */
function openExEditor(dayId, exId, back) {
  const day = dayById(dayId), i = day.ex.findIndex(d => d.id === exId), def = day.ex[i];
  const kg = def && hasKg(def.type) ? suggest(day, def, i, today()).kg : null;
  const d = def
    ? { name: def.name, type: def.type, sets: def.sets, min: def.min, max: def.max, rest: def.rest, kg: kg == null ? '' : kg, tip: def.tip || '' }
    : { name: '', type: 'w', sets: 3, min: 8, max: 12, rest: 90, kg: '', tip: '' };
  U.sheet = { type: 'editEx', dayId, exId: def ? exId : null, back, d, kg0: d.kg };
  render();
}
function editExSheet(s) {
  const d = s.d, f = (name, label, mode) => `<div class="field"><label>${label}</label><input class="inp" inputmode="${mode}" value="${esc(d[name])}" data-i="exf" data-f="${name}"></div>`;
  const time = d.type === 'time';
  return `<div class="row" style="margin-bottom:12px"><button class="back" data-a="exBack">${ic('l')}</button><h2 style="margin:0">${s.exId ? 'Sửa bài' : 'Thêm bài'}</h2></div>
    <div class="field"><label>Tên bài</label><input class="inp" value="${esc(d.name)}" data-i="exf" data-f="name" placeholder="Ví dụ: Goblet Squat"></div>
    ${s.exId ? '<div class="tiny mut" style="margin:-8px 0 14px">Đổi tên vẫn giữ lịch sử. Đổi sang bài khác hẳn thì nên xóa rồi thêm bài mới.</div>' : ''}
    <div class="field"><label>Cách tính</label><div class="chips">${EX_TYPES.map(([v, t]) => `<button class="chip ${d.type === v ? 'on' : ''}" data-a="exType" data-v="${v}">${t}</button>`).join('')}</div></div>
    <div class="grid3">${f('sets', 'Số set', 'numeric')}${f('min', time ? 'Giây từ' : 'Reps từ', 'numeric')}${f('max', time ? 'đến' : 'đến', 'numeric')}</div>
    ${hasKg(d.type) ? f('kg', d.type === 'bw' ? 'Tạ đeo thêm (kg)' : 'Mức tạ (kg)', 'decimal') : ''}
    <div class="field"><label>Nghỉ giữa set (giây)</label><input class="inp" inputmode="numeric" value="${esc(d.rest)}" data-i="exf" data-f="rest">
      <div class="chips" style="margin-top:8px">${[60, 90, 120, 150, 180].map(v => `<button class="chip ${+d.rest === v ? 'on' : ''}" data-a="exRest" data-v="${v}">${restTxt(v)}</button>`).join('')}</div></div>
    <div class="field"><label>Ghi chú cố định cho bài</label><textarea class="inp" rows="2" data-i="exf" data-f="tip" placeholder="Nấc ghế, kiểu tay cầm, lưu ý kỹ thuật…">${esc(d.tip)}</textarea></div>
    <button class="btn full" data-a="exSave">Lưu</button>
    ${s.exId ? `<button class="btn bad full" style="margin-top:10px" data-a="exDel">${ic('trash')} Xóa bài khỏi buổi</button>` : ''}`;
}
function saveExercise() {
  const s = U.sheet, d = s.d, name = String(d.name).trim();
  const sets = Math.round(num(d.sets)), min = Math.round(num(d.min)), max = Math.round(num(d.max) || min), rest = Math.round(num(d.rest));
  const kg = d.kg === '' ? null : num(d.kg);
  if (!name) return toast('Nhập tên bài');
  if (!(sets >= 1 && sets <= 12)) return toast('Số set từ 1 đến 12');
  if (!(min >= 1 && max >= min)) return toast('Reps chưa hợp lệ');
  if (!(rest >= 0 && rest <= 900)) return toast('Giờ nghỉ từ 0 đến 900 giây');
  ensureProgram();
  const day = dayById(s.dayId);
  let def = s.exId && day.ex.find(x => x.id === s.exId);
  if (!def) { def = { id: 'x' + Date.now() }; day.ex.push(def); }
  if (def.type !== d.type || def.inc == null) def.inc = d.type === 'w' ? 2.5 : d.type === 'bw' ? 1.25 : 0;
  Object.assign(def, { name, type: d.type, sets, min, max, rest, tip: String(d.tip).trim() });
  const kgChanged = hasKg(d.type) && String(d.kg) !== String(s.kg0);
  if (kgChanged) { if (kg == null) { delete def.kg; delete def.kgAt; } else { def.kg = kg; def.kgAt = today(); } }
  save(); syncActive(day.id, kgChanged ? def.id : null);
  leaveEditor();
  toast('Đã lưu');
}
function leaveEditor() { U.sheet = U.sheet.back === 'session' ? null : { type: 'editDay', id: U.sheet.dayId }; render(); }

/* =============== XEM LẠI =============== */
function logBlock(type, sets) {
  return sets.map((s, i) => `<div class="row sp small" style="padding:3px 0"><span class="mut">Set ${i + 1}</span><b>${setTxt(type, s)}</b><span class="mut">${s.rest != null ? 'nghỉ ' + restTxt(s.rest) : ''}</span></div>`).join('');
}
function logSheet(date) {
  const w = workoutOn(date); if (!w) return '';
  const day = dayById(w.dayId), defs = allDefs();
  const blocks = Object.entries(w.ex).map(([id, x]) => {
    const def = defs.find(d => d.id === id), type = x.type || (def && def.type) || 'w', sets = x.sets.filter(s => s.done);
    if (!sets.length && !x.note) return '';
    return `<div class="card" style="margin-bottom:8px;padding:12px 14px"><b>${esc(x.name || (def && def.name) || id)}</b>${logBlock(type, sets)}${x.note ? `<div class="sug" style="margin-bottom:0">${esc(x.note)}</div>` : ''}</div>`;
  }).join('');
  const feel = w.rpe >= 9 ? 'rất nặng' : w.rpe <= 6 ? 'nhẹ nhàng' : 'vừa sức';
  return `<h2>${esc(w.name || (day && day.name) || 'Buổi tập')}</h2><div class="small mut" style="margin-bottom:12px">${dmy(date)} · ${Math.round((w.end - w.start) / 60000)} phút · ${feel}</div>
    ${blocks || '<div class="empty">Buổi này chưa ghi set nào.</div>'}
    ${day ? `<button class="btn full" data-a="reopen" data-v="${date}">${ic('edit')} Sửa lại buổi này</button>
    <button class="btn ghost full" style="margin-top:10px" data-a="preview" data-v="${day.id}">Xem lịch buổi này</button>` : ''}`;
}
function exHistSheet(s) {
  const def = allDefs().find(d => d.id === s.exId); if (!def) return '';
  const list = history(def.id, '9999-12-31').slice(0, 12).map(h => {
    const note = workoutOn(h.k).ex[def.id].note;
    return `<div class="card" style="margin-bottom:8px;padding:12px 14px"><b>${dmy(h.k)}</b>${logBlock(def.type, h.sets)}${note ? `<div class="sug" style="margin-bottom:0">${esc(note)}</div>` : ''}</div>`;
  }).join('');
  return `<div class="row" style="margin-bottom:12px"><button class="back" data-a="preview" data-v="${s.dayId}">${ic('l')}</button><h2 style="margin:0">${esc(def.name)}</h2></div>
    ${list || '<div class="empty">Chưa ghi buổi nào cho bài này.</div>'}
    <button class="btn ghost full" data-a="editEx" data-day="${s.dayId}" data-v="${def.id}">${ic('edit')} Sửa bài này</button>`;
}

/* =============== ĐỒNG HỒ NGHỈ =============== */
let audio = null, wake = null;
function unlockAudio() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) { } }
function beep() {
  if (S.mute || !audio) return;
  for (const t of [0, .25, .5]) {
    const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + t;
    o.frequency.value = 880; g.gain.setValueAtTime(.001, at); g.gain.exponentialRampToValueAtTime(.4, at + .02); g.gain.exponentialRampToValueAtTime(.001, at + .18);
    o.connect(g); g.connect(audio.destination); o.start(at); o.stop(at + .2);
  }
}
/* giữ màn hình sáng khi đang ở màn tập */
async function keepAwake(on) {
  try {
    if (on && !wake && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
    else if (!on && wake) { const w = wake; wake = null; await w.release(); }
  } catch (e) { }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { keepAwake(U.session && !!S.active); tickRest(); } });

const restClock = left => left > 0 ? fmtT(left) : '+' + fmtT(-left);
const restPct = r => clamp((r.end - Date.now()) / Math.max(1, r.end - r.from) * 100, 0, 100);
function nextSet(fromEx) {
  const w = activeWorkout(), day = w && dayById(w.dayId); if (!day) return null;
  const at = Math.max(0, day.ex.findIndex(d => d.id === fromEx));
  for (const def of day.ex.slice(at).concat(day.ex.slice(0, at))) {
    const x = w.ex[def.id], i = x ? x.sets.findIndex(s => !s.done) : -1;
    if (i >= 0) return { def, x, i };
  }
  return null;
}
/* cuộn để set tiếp theo không bị thẻ đồng hồ che */
function showNextSet(fromEx) {
  const n = nextSet(fromEx), bd = $('.overlay .bd'); if (!n || !bd) return;
  const btn = $(`[data-a=setDone][data-ex="${n.def.id}"][data-s="${n.i}"]`, bd); if (!btn) return;
  const row = btn.closest('tr').getBoundingClientRect(), box = $('#rest'), area = bd.getBoundingClientRect();
  const bottom = (box ? box.getBoundingClientRect().top : area.bottom) - 14, top = area.top + 14;
  if (row.bottom > bottom) bd.scrollTop += row.bottom - bottom; else if (row.top < top) bd.scrollTop -= top - row.top;
}
function nextSetText() {
  const n = U.rest && nextSet(U.rest.ex);
  if (n) {
    const { def, x, i } = n, s = x.sets[i];
    const target = def.type === 'time' ? (s.sec ? `${s.sec} giây` : '') : def.type === 'bwonly' ? (s.reps ? `${s.reps} reps` : '') : [s.kg != null ? `${def.type === 'bw' ? '+' : ''}${s.kg} kg` : '', s.reps ? `${s.reps} reps` : ''].filter(Boolean).join(' × ');
    return `Tiếp theo: <b>${esc(def.name.replace(/ \(.*\)/, ''))}</b> · set ${i + 1}/${x.sets.length}${target ? ' · ' + target : ''}`;
  }
  return 'Đã xong mọi set. Bấm <b>Kết thúc</b> để lưu.';
}
function restHTML() {
  if (!U.rest || !U.session || U.sheet) return '';
  const left = U.rest.end - Date.now(), over = left <= 0;
  return `<div id="rest" class="${over ? 'over' : ''}">
    <div class="row sp"><span class="lab" id="restL">${over ? 'Hết giờ nghỉ, vào set thôi' : 'Đang nghỉ'}</span><button class="lnk small" data-a="restMute">${S.mute ? 'Chuông: tắt' : 'Chuông: bật'}</button></div>
    <div class="row" style="justify-content:center;gap:18px"><button class="adj" data-a="restAdd" data-v="-15">−15s</button><div class="tm" id="restT">${restClock(left)}</div><button class="adj" data-a="restAdd" data-v="15">+15s</button></div>
    <div class="bar"><i id="restB" style="width:${restPct(U.rest)}%"></i></div>
    <div class="small next">${nextSetText()}</div>
    <button class="btn full" data-a="restSkip">Bắt đầu set tiếp</button></div>`;
}
function tickRest() {
  if (!U.rest) return;
  const left = U.rest.end - Date.now();
  if (left < -900000) { U.rest = S.rest = null; save(); const r = $('#rest'); if (r) r.remove(); return; }
  if (left > 0) U.rest.buzzed = false;
  else if (!U.rest.buzzed) { U.rest.buzzed = true; save(); beep(); try { navigator.vibrate && navigator.vibrate([250, 120, 250]); } catch (e) { } }
  const box = $('#rest'), mini = $('#miniR');
  if (mini) mini.textContent = left > 0 ? `nghỉ ${fmtT(left)}` : 'hết giờ nghỉ';
  if (!box) return;
  box.classList.toggle('over', left <= 0);
  $('#restL').textContent = left <= 0 ? 'Hết giờ nghỉ, vào set thôi' : 'Đang nghỉ';
  $('#restT').textContent = restClock(left);
  $('#restB').style.width = restPct(U.rest) + '%';
}

/* =============== HÀNH ĐỘNG =============== */
const TRAIN_ACT = {
  restMute: () => { S.mute = !S.mute; if (!S.mute) { unlockAudio(); beep(); } save(); render(); },
  editDay: t => { U.sheet = { type: 'editDay', id: t.dataset.v }; render(); },
  dayDow: t => {
    ensureProgram();
    const day = dayById(t.dataset.day), dow = +t.dataset.v, other = S.program.find(d => d.dow === dow && d !== day);
    if (other) other.dow = day.dow;
    day.dow = dow; save(); render();
  },
  addDay: t => {
    ensureProgram();
    const id = 'D' + Date.now();
    S.program.push({ id, dow: +t.dataset.v, name: 'Buổi mới', tag: 'Tự tạo', ex: [] });
    save(); U.sheet = { type: 'editDay', id }; render();
  },
  delDay: t => {
    const id = t.dataset.v, w = activeWorkout();
    if (w && w.dayId === id) return toast('Đang ghi buổi này. Kết thúc trước đã.');
    if (!confirm('Xóa buổi này khỏi lịch? Lịch sử đã ghi vẫn còn.')) return;
    ensureProgram(); S.program = S.program.filter(d => d.id !== id); save(); U.sheet = null; render();
  },
  resetPlan: () => {
    if (activeWorkout()) return toast('Đang có buổi ghi dở. Kết thúc trước đã.');
    if (!confirm('Bỏ mọi chỉnh sửa và quay về lịch gốc? Lịch sử đã ghi vẫn còn.')) return;
    S.program = null; save(); U.sheet = null; render(); toast('Đã khôi phục lịch gốc');
  },
  exMove: t => {
    ensureProgram();
    const ex = dayById(t.dataset.day).ex, i = ex.findIndex(d => d.id === t.dataset.v), j = i + +t.dataset.d;
    if (j < 0 || j >= ex.length) return;
    [ex[i], ex[j]] = [ex[j], ex[i]]; save(); render();
  },
  editEx: t => {
    const inSession = !t.dataset.day;
    const dayId = inSession ? activeWorkout().dayId : t.dataset.day;
    openExEditor(dayId, t.dataset.v, inSession ? 'session' : 'day');
  },
  exType: t => {
    const d = U.sheet.d, was = d.type; d.type = t.dataset.v;
    if ((was === 'time') !== (d.type === 'time')) { d.min = d.type === 'time' ? 20 : 8; d.max = d.type === 'time' ? 30 : 12; }
    render();
  },
  exRest: t => { U.sheet.d.rest = +t.dataset.v; render(); },
  exSave: () => saveExercise(),
  exBack: () => leaveEditor(),
  exDel: () => {
    if (!confirm('Xóa bài này khỏi buổi? Lịch sử đã ghi vẫn còn.')) return;
    ensureProgram();
    const s = U.sheet, day = dayById(s.dayId);
    day.ex = day.ex.filter(d => d.id !== s.exId); save(); syncActive(day.id); leaveEditor();
  },
  exHist: t => { U.sheet = { type: 'exHist', exId: t.dataset.v, dayId: U.sheet.id }; render(); },
  log: t => { U.sheet = { type: 'log', date: t.dataset.v }; render(); },
  reopen: t => {
    const date = t.dataset.v, w = workoutOn(date);
    if (activeWorkout()) return toast('Đang có buổi ghi dở. Kết thúc trước đã.');
    w.start = Date.now() - (w.end - w.start); w.end = null; w.reopened = true;
    U.rpe = w.rpe || 8; S.active = date; syncActive(w.dayId); save();
    U.sheet = null; U.session = true; U.rest = null; render();
  },
};
