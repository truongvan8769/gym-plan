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
function syncActive(dayId, newKgFor, resize) { // resize: id bài vừa đổi số set/reps, hoặc 'all'
  const w = activeWorkout(); if (!w || w.dayId !== dayId) return;
  const day = dayById(dayId), k = S.active;
  day.ex.forEach((def, i) => {
    let x = w.ex[def.id];
    const sg = suggest(day, def, i, k);
    const blank = () => ({ kg: sg.kg, reps: def.type === 'time' ? null : sg.reps, sec: def.type === 'time' ? sg.sec : null, done: false });
    if (!x) x = w.ex[def.id] = { sets: Array.from({ length: sg.sets }, blank), sug: { reason: sg.reason, tone: sg.tone } };
    x.name = def.name; x.type = def.type;
    if (def.id === newKgFor) { x.sets.forEach(s => { if (!s.done) s.kg = def.kg == null ? null : def.kg; }); x.sug = { reason: sg.reason, tone: sg.tone }; }
    if (resize !== 'all' && resize !== def.id) return;
    if (resize === def.id) x.sets.forEach(s => { if (!s.done) s[def.type === 'time' ? 'sec' : 'reps'] = def.min; });
    while (x.sets.length < sg.sets) x.sets.push(x.sets.length ? Object.assign({}, x.sets[x.sets.length - 1], { done: false, rest: undefined }) : blank());
    while (x.sets.length > sg.sets && !x.sets[x.sets.length - 1].done) x.sets.pop();
  });
  for (const id in w.ex) if (!day.ex.find(d => d.id === id) && !w.ex[id].sets.some(s => s.done)) delete w.ex[id];
  save();
}

/* =============== XEM TRƯỚC MỘT BUỔI =============== */
function previewSheet(id) {
  const day = dayById(id); if (!day) return '';
  const k = today(), act = activeWorkout(), resume = act && act.dayId === id && S.active === k;
  const items = day.ex.map((def, i) => {
    const sg = suggest(day, def, i, k), last = exHistory(def.id, k)[0], note = lastNote(def.id, '9999-12-31');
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

/* chọn buổi để ghi bù cho một ngày cũ */
function backSheet(k) {
  const pd = programDay(k), list = days().slice().sort((a, b) => (b === pd) - (a === pd) || DAY_ORDER.indexOf(a.dow) - DAY_ORDER.indexOf(b.dow));
  return `<h2>Ghi bù ${DOW_FULL[dowOf(k)]}, ${dmy(k)}</h2><div class="small mut" style="margin-bottom:8px">Hôm đó bạn tập buổi nào?</div>
    <div class="list">${list.map(d => `<div class="it" data-a="startW" data-v="${d.id}" data-k="${k}"><div class="ico">${ic('dumb')}</div><div class="grow"><b>${esc(d.name)}</b><div class="small mut">${esc(d.tag)} · ${d.ex.length} bài${d === pd ? ' · đúng lịch hôm đó' : ''}</div></div>${ic('r', 'mut')}</div>`).join('')}</div>`;
}

/* =============== SỬA BUỔI =============== */
function editDaySheet(id) {
  const day = dayById(id); if (!day) return '';
  const rows = day.ex.map((def, i) => `<div class="it" data-a="editEx" data-day="${day.id}" data-v="${def.id}">
      <div class="grow"><b>${esc(def.name)}</b><div class="small mut">${def.sets}×${repsTxt(def)} · nghỉ ${restTxt(def.rest)}</div></div>
      <button class="mv" data-a="exMove" data-day="${day.id}" data-v="${def.id}" data-d="-1" aria-label="Đưa lên" ${i ? '' : 'disabled'}>${ic('up')}</button>
      <button class="mv" data-a="exMove" data-day="${day.id}" data-v="${def.id}" data-d="1" aria-label="Đưa xuống" ${i < day.ex.length - 1 ? '' : 'disabled'}>${ic('down')}</button></div>`).join('');
  const more = U.sheet.more;
  return `<h2>${esc(day.name)}</h2><div class="small mut">Bấm vào bài để sửa, bấm mũi tên để đổi thứ tự.</div>
    <div class="list" style="margin:6px 0 12px">${rows || '<div class="empty">Chưa có bài nào.</div>'}</div>
    <button class="btn ghost full" data-a="editEx" data-day="${day.id}" data-v="">${ic('plus')} Thêm bài</button>
    <button class="btn full" style="margin:10px 0 16px" data-a="preview" data-v="${day.id}">Xong</button>
    <button class="lnk small" data-a="exMore">${more ? 'Ẩn bớt' : 'Đổi tên, đổi ngày, xóa buổi ›'}</button>
    ${more ? `<div class="field" style="margin-top:14px"><label>Tên buổi</label><input class="inp" value="${esc(day.name)}" data-i="dayName" data-id="${day.id}"></div>
    <div class="field"><label>Tập vào (chọn thứ đã có buổi khác thì hai buổi đổi chỗ)</label><div class="chips">${DAY_ORDER.map(d => `<button class="chip ${day.dow === d ? 'on' : ''}" data-a="dayDow" data-day="${day.id}" data-v="${d}">${DOW[d]}</button>`).join('')}</div></div>
    <div class="row sp" style="margin-top:18px"><button class="lnk small" style="color:var(--bad)" data-a="delDay" data-v="${day.id}">Xóa buổi này</button>${S.program ? '<button class="lnk small" style="color:var(--mut)" data-a="resetPlan">Khôi phục lịch gốc</button>' : ''}</div>` : ''}`;
}

/* =============== SỬA MỘT BÀI =============== */
function openExEditor(dayId, exId, back) {
  const day = dayById(dayId), i = day.ex.findIndex(d => d.id === exId), def = day.ex[i];
  const now = back === 'session' && def && activeWorkout().ex[exId]; // đang tập thì lấy mức tạ đang dùng
  const kg = !def || !hasKg(def.type) ? null : now && now.sets.length ? now.sets[now.sets.length - 1].kg : suggest(day, def, i, today()).kg;
  const d = def
    ? { name: def.name, type: def.type, sets: def.sets, min: def.min, max: def.max, rest: def.rest, kg: kg == null ? '' : kg, tip: def.tip || '' }
    : { name: '', type: 'w', sets: 3, min: 8, max: 12, rest: 90, kg: '', tip: '' };
  U.sheet = { type: 'editEx', dayId, exId: def ? exId : null, back, d, kg0: d.kg };
  render();
}
/* bài có sẵn để chọn nhanh khi thêm */
function exLibrary() { const seen = {}; return PROGRAM.days.flatMap(d => d.ex).concat(allDefs()).filter(d => !seen[d.name] && (seen[d.name] = 1)); }
function exSuggestHTML(q) {
  q = q.toLowerCase().trim();
  const list = exLibrary().map((d, i) => ({ d, i })).filter(x => x.d.name.toLowerCase().includes(q) && x.d.name !== U.sheet.d.name).slice(0, 6);
  return list.map(x => `<button class="chip" data-a="exPick" data-v="${x.i}">${esc(x.d.name)}</button>`).join('');
}
const kgStep = def => !def.inc || def.inc >= 2.5 ? 2.5 : def.inc === 1.25 ? 1.25 : 1;
const kgRange = def => { const st = kgStep(def); return range(0, st === 2.5 ? 300 : 100, st); };
function editExSheet(s) {
  const d = s.d, time = d.type === 'time', def = s.exId && dayById(s.dayId).ex.find(x => x.id === s.exId);
  const set = k => v => { d[k] = v == null ? '' : v; };
  const lim = time ? range(5, 180, 5) : range(1, 40, 1);
  /* kéo "đến" theo khi "từ" vượt qua, và ngược lại */
  const pair = (k, other, bad) => v => { d[k] = v; if (bad(v, +d[other])) { d[other] = v; render(); } };
  return `<div class="row" style="margin-bottom:12px"><button class="back" data-a="exBack">${ic('l')}</button><h2 style="margin:0">${s.exId ? 'Sửa bài' : 'Thêm bài'}</h2></div>
    <div class="field"><input class="inp" aria-label="Tên bài" value="${esc(d.name)}" data-i="exf" data-f="name" placeholder="Tên bài, ví dụ: Goblet Squat">${s.exId ? '' : `<div class="chips" id="exsug" style="margin-top:8px">${exSuggestHTML(d.name)}</div>`}</div>
    <div class="wheels">${wheel('e_sets', 'SỐ SET', range(1, 10, 1), +d.sets, set('sets'), { int: 1, min: 1, max: 12 })}${wheel('e_min', time ? 'GIÂY TỪ' : 'REPS TỪ', lim, +d.min, pair('min', 'max', (v, o) => v > o), { int: 1, min: 1, max: 600, settle: 1 })}${wheel('e_max', 'ĐẾN', lim, +d.max, pair('max', 'min', (v, o) => v < o), { int: 1, min: 1, max: 600, settle: 1 })}</div>
    <div class="wheels">${hasKg(d.type) ? wheel('e_kg', d.type === 'bw' ? 'ĐEO THÊM KG' : 'MỨC TẠ KG', kgRange(def || {}), d.kg === '' ? null : num(d.kg), set('kg')) : ''}${wheel('e_rest', 'NGHỈ', range(0, 300, 15), +d.rest, set('rest'), { int: 1, max: 900, show: restTxt })}</div>
    <div class="tiny mut" style="text-align:center;margin:-4px 0 12px">Lướt lên xuống để chọn, bấm số ở giữa để gõ</div>
    <button class="lnk small" style="margin-bottom:14px" data-a="exMore">${s.more ? 'Ẩn bớt' : 'Cách tính và ghi chú cố định ›'}</button>
    ${s.more ? `<div class="field"><label>Cách tính</label><div class="chips">${EX_TYPES.map(([v, t]) => `<button class="chip ${d.type === v ? 'on' : ''}" data-a="exType" data-v="${v}">${t}</button>`).join('')}</div></div>
    <div class="field"><label>Ghi chú cố định cho bài</label><textarea class="inp" rows="2" data-i="exf" data-f="tip" placeholder="Nấc ghế, kiểu tay cầm, lưu ý kỹ thuật…">${esc(d.tip)}</textarea></div>
    ${s.exId ? '<div class="tiny mut" style="margin-bottom:14px">Đổi tên vẫn giữ lịch sử. Đổi sang bài khác hẳn thì nên xóa rồi thêm bài mới.</div>' : ''}` : ''}
    <button class="btn full" data-a="exSave">Lưu</button>
    ${s.exId ? `<button class="lnk small" style="display:block;margin:16px auto 0;color:var(--bad)" data-a="exDel">Xóa bài khỏi buổi</button>` : ''}`;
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
  const resized = def.sets !== sets || def.min !== min || def.type !== d.type;
  if (def.type !== d.type || def.inc == null) def.inc = d.type === 'w' ? 2.5 : d.type === 'bw' ? 1.25 : 0;
  Object.assign(def, { name, type: d.type, sets, min, max, rest, tip: String(d.tip).trim() });
  const kgChanged = hasKg(d.type) && String(d.kg) !== String(s.kg0);
  if (kgChanged) { if (kg == null) { delete def.kg; delete def.kgAt; } else { def.kg = kg; def.kgAt = today(); } }
  save(); syncActive(day.id, kgChanged ? def.id : null, resized ? def.id : null);
  leaveEditor();
  cheer('add', 'Đã lưu bài tập');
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
  return `<h2>${esc(w.name || (day && day.name) || 'Buổi tập')}</h2><div class="small mut" style="margin-bottom:12px">${dmy(date)} · ${w.back ? 'ghi bù' : Math.round((w.end - w.start) / 60000) + ' phút'} · ${feel}</div>
    ${blocks || '<div class="empty">Buổi này chưa ghi set nào.</div>'}
    ${day ? `<button class="btn full" data-a="reopen" data-v="${date}">${ic('edit')} Sửa lại buổi này</button>
    <button class="btn ghost full" style="margin-top:10px" data-a="preview" data-v="${day.id}">Xem lịch buổi này</button>` : ''}`;
}
function exHistSheet(s) {
  const def = allDefs().find(d => d.id === s.exId); if (!def) return '';
  const list = exHistory(def.id, '9999-12-31').slice(0, 12).map(h => {
    const note = workoutOn(h.k).ex[def.id].note;
    return `<div class="card" style="margin-bottom:8px;padding:12px 14px"><b>${dmy(h.k)}</b>${logBlock(def.type, h.sets)}${note ? `<div class="sug" style="margin-bottom:0">${esc(note)}</div>` : ''}</div>`;
  }).join('');
  return `<div class="row" style="margin-bottom:12px"><button class="back" data-a="preview" data-v="${s.dayId}">${ic('l')}</button><h2 style="margin:0">${esc(def.name)}</h2></div>
    ${list || '<div class="empty">Chưa ghi buổi nào cho bài này.</div>'}
    <button class="btn ghost full" data-a="editEx" data-day="${s.dayId}" data-v="${def.id}">${ic('edit')} Sửa bài này</button>`;
}

/* =============== ĐỒNG HỒ NGHỈ =============== */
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
    <div class="row sp"><span class="lab" id="restL">${over ? 'Hết giờ nghỉ, vào set thôi' : 'Đang nghỉ'}</span><button class="lnk small" data-a="restMute">${fxOn('bell') ? 'Chuông: bật' : 'Chuông: tắt'}</button></div>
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
  else if (!U.rest.buzzed) { U.rest.buzzed = true; save(); bell(); buzz([250, 120, 250]); }
  const box = $('#rest'), mini = $('#miniR');
  if (mini) mini.textContent = left > 0 ? `nghỉ ${fmtT(left)}` : 'hết giờ nghỉ';
  if (!box) return;
  box.classList.toggle('over', left <= 0);
  $('#restL').textContent = left <= 0 ? 'Hết giờ nghỉ, vào set thôi' : 'Đang nghỉ';
  $('#restT').textContent = restClock(left);
  $('#restB').style.width = restPct(U.rest) + '%';
}

/* =============== MÀN TẬP: MỖI LẦN MỘT BÀI =============== */
const shortEx = def => def.name.replace(/ \(.*\)/, '');
const setShort = (type, s) => type === 'time' ? `${s.sec}s` : type === 'bwonly' ? `${s.reps}` : `${type === 'bw' && s.kg ? '+' : ''}${numVi(s.kg || 0)}×${s.reps}`;
/* set đang chọn; mặc định là set đầu tiên chưa xong */
function curSel() {
  const w = workoutOn(S.active), day = dayById(w.dayId), c = U.cur || {};
  const near = c.ex || (U.rest && U.rest.ex) || w.cur; // bài đang tập dở, nhớ cả khi mở lại app
  let def = day.ex.find(d => d.id === c.ex && w.ex[d.id]), i = c.s;
  if (!def) { const n = nextSet(near); def = n ? n.def : day.ex.filter(d => w.ex[d.id]).pop(); i = n ? n.i : null; }
  if (!def) return null;
  const x = w.ex[def.id];
  if (!x.sets[i]) { i = x.sets.findIndex(s => !s.done); if (i < 0) i = x.sets.length - 1; }
  U.cur = { ex: def.id, s: i }; w.cur = def.id;
  return { w, day, def, x, i, s: x.sets[i] };
}
function setCount(x, n) {
  while (x.sets.length < n) { const l = x.sets[x.sets.length - 1]; x.sets.push({ kg: l.kg, reps: l.reps, sec: l.sec, done: false }); }
  while (x.sets.length > n && !x.sets[x.sets.length - 1].done) x.sets.pop();
  save(); render();
}
function pillsHTML(c) {
  const pop = U.pop; U.pop = null;
  return c.x.sets.map((s, i) => `<button class="sp ${s.done ? 'done' : ''} ${i === c.i ? 'cur' : ''} ${pop && pop.ex === c.def.id && pop.s === i ? 'pop' : ''}" data-a="selSet" data-v="${i}">${s.done ? setShort(c.def.type, s) : 'Set ' + (i + 1)}</button>`).join('');
}
function sessionHTML() {
  const w = workoutOn(S.active); if (!w) return '';
  const c = curSel(), all = Object.values(w.ex).flatMap(x => x.sets), doneN = all.filter(s => s.done).length;
  const head = `<div class="hd"><button class="back" data-a="minimize" aria-label="Thu nhỏ">${ic('l')}</button><div class="grow"><b>${esc(w.name || '')}</b><div class="small mut">${w.back ? `Ghi bù ${dmy(S.active)}` : `<span id="sessT">${fmtT(Date.now() - w.start)}</span>`} · ${doneN}/${all.length} set</div></div><button class="btn ghost sm" data-a="sheet" data-v="finish">Kết thúc</button></div>${bar(all.length ? doneN / all.length * 100 : 0, 'ok')}`;
  if (!c) return `<div class="overlay">${head}<div class="bd"><div class="empty">Buổi này chưa có bài.</div><button class="btn ghost full" data-a="editEx" data-v="">${ic('plus')} Thêm bài</button></div></div>`;
  const { def, x, i, s, day } = c, strip = day.ex.filter(d => w.ex[d.id]).map(d => {
    const y = w.ex[d.id], ok = y.sets.every(t => t.done);
    return `<button class="xs ${ok ? 'done' : ''} ${d.id === def.id ? 'cur' : ''}" data-a="selEx" data-v="${d.id}">${ok ? ic('check') : ''}<span>${esc(shortEx(d))}</span></button>`;
  }).join('');
  const last = exHistory(def.id, S.active)[0], pn = lastNote(def.id, S.active);
  const edit = k => v => { s[k] = v; save(); const p = $('.pills'); if (p) p.innerHTML = pillsHTML(c); };
  const locked = x.sets.reduce((m, t, j) => t.done ? j + 1 : m, 1);
  const W = [];
  if (!s.done) W.push(wheel('s_n', 'SỐ SET', range(locked, 10, 1), x.sets.length, v => setCount(x, v), { int: 1, min: locked, max: 12, settle: 1 }));
  if (hasKg(def.type)) W.push(wheel('s_kg', def.type === 'bw' ? 'ĐEO THÊM KG' : 'KG', kgRange(def), s.kg, edit('kg')));
  if (def.type === 'time') W.push(wheel('s_sec', 'GIÂY', range(5, 180, 5), s.sec, edit('sec'), { int: 1, min: 1, max: 3600 }));
  else W.push(wheel('s_reps', 'REPS', range(1, 40, 1), s.reps, edit('reps'), { int: 1, min: 1, max: 200 }));
  if (s.done && !w.back) W.push(wheel('s_rest', 'ĐÃ NGHỈ', range(0, 600, 5), s.rest, edit('rest'), { int: 1, max: 900, show: v => v == null ? '–' : restTxt(v) }));
  const finished = doneN === all.length;
  const main = finished ? `<button class="btn full" data-a="sheet" data-v="finish">${ic('check')} Kết thúc buổi tập</button>`
    : s.done ? '<button class="btn full" data-a="selNext">Tới set tiếp theo</button>'
      : `<button class="btn full" data-a="setDone" data-ex="${def.id}" data-s="${i}">${ic('check')} Xong set ${i + 1}/${x.sets.length}</button>`;
  return `<div class="overlay ${U.rest ? 'resting' : ''}">${head}
    <div class="xstrip">${strip}<button class="xs" data-a="editEx" data-v="">${ic('plus')}<span>Thêm bài</span></button></div>
    <div class="bd"><div class="ex">
      <div class="row sp"><h2>${esc(def.name)}</h2><button class="lnk small" data-a="editEx" data-v="${def.id}">Sửa</button></div>
      <div class="small mut">Mục tiêu ${def.sets}×${repsTxt(def)} · nghỉ ${restTxt(def.rest)}</div>
      ${last ? `<div class="small mut">Lần trước: ${last.sets.map(t => setShort(def.type, t)).join(' · ')}</div>` : ''}
      ${def.tip ? `<div class="small" style="color:var(--warn)">${esc(def.tip)}</div>` : ''}
      ${x.sug && x.sug.reason && !x.sets.some(t => t.done) ? `<div class="sug ${x.sug.tone}">${esc(x.sug.reason)}</div>` : ''}
      <div class="pills">${pillsHTML(c)}</div>
      <div class="wheels">${W.join('')}</div>
      ${s.done ? `<button class="lnk small" style="color:var(--mut)" data-a="setDone" data-ex="${def.id}" data-s="${i}">Bỏ tích set ${i + 1}</button>` : ''}
      ${pn ? `<div class="tiny mut" style="margin-top:8px">Ghi chú ${dmy(pn.k)}: ${esc(pn.note)}</div>` : ''}
      ${x.note || U.noteEx === def.id ? `<textarea class="note" rows="2" data-i="note" data-ex="${def.id}" placeholder="Ghi chú buổi này…">${esc(x.note || '')}</textarea>` : '<button class="lnk small" style="display:block;margin-top:8px" data-a="noteOpen">+ Ghi chú</button>'}
    </div></div>${U.rest ? '' : `<div class="dock">${main}</div>`}</div>`;
}
/* sau khi vẽ lại: đặt bánh xe đúng số, đưa bài đang chọn vào giữa dải */
function placeSession() {
  placeWheels();
  for (const [box, cur] of [['.xstrip', '.xs.cur'], ['.pills', '.sp.cur']]) { const b = $(box), c = b && $(cur, b); if (c) b.scrollLeft = c.offsetLeft - (b.clientWidth - c.offsetWidth) / 2; }
}
/* vuốt ngang trên thẻ bài để sang bài trước / sau */
let swipe = null;
document.addEventListener('touchstart', e => { const t = e.touches[0]; swipe = e.touches.length === 1 && e.target.closest('.overlay .ex') && !e.target.closest('.pills, .note, .wtype') ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
document.addEventListener('touchend', e => {
  if (!swipe || U.sheet) return;
  const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y; swipe = null;
  if (Math.abs(dx) < 70 || Math.abs(dx) < 2 * Math.abs(dy)) return;
  const c = curSel(); if (!c) return;
  const ids = c.day.ex.filter(d => c.w.ex[d.id]).map(d => d.id), next = ids[ids.indexOf(c.def.id) + (dx < 0 ? 1 : -1)];
  if (next) { flushWheels(); U.cur = { ex: next }; render(); }
}, { passive: true });

/* =============== HÀNH ĐỘNG =============== */
const TRAIN_ACT = {
  restMute: () => { S.fx = Object.assign({}, S.fx, { bell: !fxOn('bell') }); save(); unlockAudio(); bell(); render(); },
  fxToggle: t => fxToggle(t),
  selEx: t => { U.cur = { ex: t.dataset.v }; render(); },
  selSet: t => { U.cur = { ex: U.cur.ex, s: +t.dataset.v }; render(); },
  selNext: () => { const n = nextSet(U.cur.ex); if (n) U.cur = { ex: n.def.id, s: n.i }; render(); },
  noteOpen: () => { U.noteEx = U.cur.ex; render(); const n = $('.overlay .note'); if (n) n.focus(); },
  exMore: () => { U.sheet.more = !U.sheet.more; render(); },
  exPick: t => { const p = exLibrary()[+t.dataset.v]; Object.assign(U.sheet.d, { name: p.name, type: p.type, sets: p.sets, min: p.min, max: p.max, rest: p.rest }); render(); },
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
  exSave: () => saveExercise(),
  exBack: () => leaveEditor(),
  exDel: () => {
    if (!confirm('Xóa bài này khỏi buổi? Lịch sử đã ghi vẫn còn.')) return;
    ensureProgram();
    const s = U.sheet, day = dayById(s.dayId);
    day.ex = day.ex.filter(d => d.id !== s.exId); save(); syncActive(day.id); leaveEditor();
  },
  exHist: t => { U.sheet = { type: 'exHist', exId: t.dataset.v, dayId: U.sheet.id }; render(); },
  back: t => { U.sheet = { type: 'back', date: t.dataset.v }; render(); },
  weekShift: t => { U.wk = Math.min(0, (U.wk || 0) + +t.dataset.v); render(); },
  log: t => { U.sheet = { type: 'log', date: t.dataset.v }; render(); },
  reopen: t => {
    const date = t.dataset.v, w = workoutOn(date);
    if (activeWorkout()) return toast('Đang có buổi ghi dở. Kết thúc trước đã.');
    w.start = Date.now() - (w.end - w.start); w.end = null; w.reopened = true;
    U.rpe = w.rpe || 8; U.cur = null; S.active = date; syncActive(w.dayId, null, 'all'); save();
    U.sheet = null; U.session = true; U.rest = null; render();
  },
};
