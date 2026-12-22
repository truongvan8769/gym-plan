/* Trạng thái, tiện ích, tính toán và "bộ não" tự điều chỉnh. Không đụng tới DOM. */

const KEY = 'fitapp.v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d = 0) => (n == null || isNaN(n)) ? '–' : Number(n).toLocaleString('vi-VN', { maximumFractionDigits: d, minimumFractionDigits: d });
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const round = (x, step) => Math.round(x / step) * step;
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };

function dkey(d = new Date()) { const z = new Date(d.getTime() - d.getTimezoneOffset() * 6e4); return z.toISOString().slice(0, 10); }
const today = () => dkey();
function addDays(k, n) { const d = new Date(k + 'T00:00:00'); d.setDate(d.getDate() + n); return dkey(d); }
function diffDays(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5); }
const dowOf = k => new Date(k + 'T00:00:00').getDay();
function weekStart(k) { const w = dowOf(k); return addDays(k, -((w + 6) % 7)); } // Thứ 2
const dmy = k => { const [y, m, d] = k.split('-'); return `${d}/${m}`; };

/* ---------- lưu trữ ---------- */
function fresh() { return { v: 1, profile: null, weights: [], logs: {}, custom: [], lessons: {}, checkins: [], active: null, program: null, body: [], phases: [], photo: null }; }
function load() {
  const raw = localStorage.getItem(KEY);
  try { const s = JSON.parse(raw); return s && s.v ? Object.assign(fresh(), s) : fresh(); }
  catch (e) { if (raw) try { localStorage.setItem(KEY + '.hong', raw); } catch (x) { } return fresh(); } // đọc không được thì giữ bản gốc, không ghi đè mất
}
let S = load(), saveFail = false;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); saveFail = false; if (typeof remSoon === 'function') remSoon(); } catch (e) { console.warn('save', e); if (!saveFail && typeof toast === 'function') toast('Máy không lưu được dữ liệu. Hãy sao lưu ra file ngay.'); saveFail = true; } }
function L(k) { return S.logs[k] || (S.logs[k] = { food: [], cardio: [], sleep: null, workout: null }); }

/* ---------- món ăn & dinh dưỡng ---------- */
const allFoods = () => S.custom.filter(f => !f.hidden).concat(FOODS);
const FOOD_BY_ID = new Map(FOODS.map(f => [f.id, f]));
const food = id => FOOD_BY_ID.get(id) || S.custom.find(f => f.id === id); // món đã xóa vẫn tìm được để ngày cũ còn đủ calo
/* tìm không cần gõ dấu; có gõ dấu thì ưu tiên đúng dấu */
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
function searchFoods(q, group) {
  q = (q || '').toLowerCase().normalize('NFC').trim();
  const pool = allFoods().filter(f => !group || (group === 'mine' ? f.id[0] === 'c' && S.custom.includes(f) : f.group === group));
  if (!q) return pool;
  const p = plain(q), ws = p.split(/\s+/), out = [];
  for (const f of pool) {
    const n = f.name.toLowerCase().normalize('NFC'), m = plain(n);
    if (!ws.every(w => m.includes(w))) continue;
    const pad = ' ' + n.replace(/[^\p{L}\p{N}%]+/gu, ' ') + ' ', pm = plain(pad);
    const exact = q !== p && n.includes(q);
    out.push({ f, exact, s: (pad.startsWith(' ' + q + ' ') ? 0 : pad.includes(' ' + q + ' ') ? 1 : pm.startsWith(' ' + p) ? 2 : pm.includes(' ' + p + ' ') ? 3 : pm.includes(' ' + p) ? 4 : 5) });
  }
  const only = out.some(x => x.exact) ? out.filter(x => x.exact) : out;
  return only.sort((a, b) => a.s - b.s).map(x => x.f);
}

function dayTotals(k) {
  const t = { kcal: 0, p: 0, c: 0, f: 0, fiber: 0, micro: {}, withMicro: 0, noMicro: 0, partial: 0 };
  const l = S.logs[k]; if (!l) return t;
  for (const e of l.food) {
    const f = food(e.foodId); if (!f) continue;
    const m = e.g / 100, p = f.per100;
    t.kcal += p.kcal * m; t.p += p.p * m; t.c += p.c * m; t.f += p.f * m; t.fiber += (p.fiber || 0) * m;
    if (f.micro) { t.withMicro++; if (Object.keys(f.micro).length < MICROS.length) t.partial++; for (const key in f.micro) t.micro[key] = (t.micro[key] || 0) + f.micro[key] * m; } else if (!f.skipMicro) t.noMicro++;
  }
  return t;
}
const mealTotals = (k, meal) => {
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  for (const e of (S.logs[k] ? S.logs[k].food : [])) if (e.meal === meal) { const f = food(e.foodId); if (!f) continue; const m = e.g / 100; t.kcal += f.per100.kcal * m; t.p += f.per100.p * m; t.c += f.per100.c * m; t.f += f.per100.f * m; }
  return t;
};
/* Ghi đủ ngày = đạt 90% calo mục tiêu, hoặc người dùng xác nhận đã ghi hết (ngày ăn ít thật) */
const fullDay = k => { const l = S.logs[k]; if (!l || !l.food.length) return false; return !!l.closed || dayTotals(k).kcal >= 0.9 * dayGoal(k); };
/* mục tiêu calo của ngày đó; ngày cũ giữ mục tiêu cũ khi kế hoạch đổi, để chuỗi ngày không bị tính lại */
const dayGoal = k => (S.logs[k] && S.logs[k].goal) || (S.profile ? S.profile.kcal : 2000);
function keepOldGoals() { const t = today(); for (const k in S.logs) if (k < t && S.logs[k].food.length && !S.logs[k].goal) S.logs[k].goal = S.profile.kcal; }

/* ---------- cân nặng ---------- */
const weightsSorted = () => S.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1);
function bodyWeight(k = today()) {
  const ws = weightsSorted().filter(w => w.d <= k);
  return ws.length ? ws[ws.length - 1].kg : (S.profile ? S.profile.startWeight : 70);
}
const weightOn = k => { const w = S.weights.find(w => w.d === k); return w ? w.kg : null; };
function setWeight(k, kg) { const w = S.weights.find(w => w.d === k); if (w) w.kg = kg; else S.weights.push({ d: k, kg }); }
function avgWeight(from, to) {
  const a = S.weights.filter(w => w.d >= from && w.d <= to);
  return { avg: a.length ? a.reduce((s, w) => s + w.kg, 0) / a.length : null, n: a.length };
}
/* Tốc độ thay đổi cân nặng (% mỗi tuần) từ trung bình 7 ngày; null nếu chưa đủ dữ liệu */
function weightTrend(k = today()) {
  const cur = avgWeight(addDays(k, -6), k), prev = avgWeight(addDays(k, -13), addDays(k, -7));
  if (cur.n >= 3 && prev.n >= 2) return { cur: cur.avg, prev: prev.avg, ratePct: (cur.avg - prev.avg) / prev.avg * 100, kind: 'week' };
  const ws = weightsSorted();
  if (cur.n >= 3 && ws.length) {
    const first = ws[0], el = diffDays(first.d, k);
    if (el >= 5 && first.d < addDays(k, -6)) return { cur: cur.avg, prev: first.kg, ratePct: (cur.avg - first.kg) / first.kg * 100 / (el / 7), kind: 'since' };
  }
  return { cur: cur.avg, prev: null, ratePct: null, kind: null };
}

/* ---------- lịch tập ---------- */
/* Lịch đang dùng: bản người dùng đã sửa, nếu chưa sửa thì lịch gốc */
const days = () => S.program || PROGRAM.days;
const ensureProgram = () => S.program || (S.program = JSON.parse(JSON.stringify(PROGRAM.days)));
const programDay = k => days().find(d => d.dow === dowOf(k)) || null;
const dayById = id => days().find(d => d.id === id);
const workoutOn = k => (S.logs[k] && S.logs[k].workout) || null;
const workoutDone = k => { const w = workoutOn(k); return !!(w && w.end); };
const estMinutes = day => Math.round(day.ex.reduce((s, e) => s + e.sets * ((e.type === 'time' ? 35 : 45) + e.rest), 0) / 60);

/* ---------- streak & hoàn thành ngày ---------- */
function streak() {
  let k = today(), n = 0;
  if (!fullDay(k)) k = addDays(k, -1);
  while (fullDay(k)) { n++; k = addDays(k, -1); }
  return n;
}

/* ---------- e1RM, lịch sử bài tập ---------- */
const totalLoad = (ex, kg, bw) => ex.type === 'bw' ? (bw + (kg || 0)) : (kg || 0);
const e1rm = (load, reps) => load * (1 + reps / 30);

function exHistory(exId, before) {
  const out = [];
  for (const k of Object.keys(S.logs).sort().reverse()) {
    if (k >= before) continue;
    const w = S.logs[k].workout; if (!w || !w.end || !w.ex[exId]) continue;
    const sets = w.ex[exId].sets.filter(s => s.done);
    if (sets.length) out.push({ k, sets, bw: w.bw || bodyWeight(k), rpe: w.rpe, dayId: w.dayId });
  }
  return out;
}
function e1rmSeries(def) {
  const out = [];
  for (const h of exHistory(def.id, '9999-12-31').reverse()) {
    let best = 0;
    for (const s of h.sets) if (s.reps) best = Math.max(best, e1rm(totalLoad(def, s.kg, h.bw), s.reps));
    if (best) out.push({ k: h.k, v: best, rel: best / h.bw });
  }
  return out;
}
const allDefs = () => days().flatMap(d => d.ex);
const mainDefs = () => { const seen = new Set(); return allDefs().filter(e => e.main && !seen.has(e.id) && seen.add(e.id)); };

/* Bài để vẽ sức mạnh: bài chính trong lịch, cộng bài đã bỏ khỏi lịch mà còn lịch sử */
function strengthDefs() {
  const out = mainDefs(), now = new Set(allDefs().map(d => d.id)), old = new Map(), base = new Set(PROGRAM.days.flatMap(d => d.ex).filter(e => e.main).map(e => e.id));
  for (const k of Object.keys(S.logs).sort()) {
    const w = S.logs[k].workout; if (!w || !w.end) continue;
    for (const [id, x] of Object.entries(w.ex)) {
      if (now.has(id) || !(x.type === 'w' || x.type === 'bw') || !x.sets.some(s => s.done && s.reps)) continue;
      const o = old.get(id) || { n: 0 }; old.set(id, { id, name: x.name || id, type: x.type, n: o.n + 1, main: o.main || x.main || base.has(id) });
    }
  }
  return out.concat([...old.values()].filter(d => d.main || d.n >= 2).map(d => Object.assign(d, { gone: true })));
}

/* Mệt tích lũy: 2 buổi gần nhất của cùng loại buổi đều "rất nặng" và tổng reps giảm >10% */
function fatigued(dayId, k) {
  const ses = [];
  for (const kk of Object.keys(S.logs).sort().reverse()) {
    if (kk >= k) continue; const w = S.logs[kk].workout;
    if (w && w.end && w.dayId === dayId) ses.push(w);
    if (ses.length === 2) break;
  }
  if (ses.length < 2) return false;
  const reps = w => Object.values(w.ex).reduce((s, x) => s + x.sets.filter(t => t.done).reduce((a, t) => a + (t.reps || 0), 0), 0);
  return ses.every(w => (w.rpe || 0) >= 9) && reps(ses[0]) < 0.9 * reps(ses[1]);
}

/* Gợi ý cho một bài: số set, tạ, reps/giây và lý do (hiển thị cho người dùng) */
function suggest(day, def, idx, k) {
  const out = { sets: def.sets, kg: null, reps: def.min, sec: def.min, reason: '', tone: 'info' };
  const fat = fatigued(day.id, k);
  if (fat && idx >= 2 && def.sets > 2) { out.sets = def.sets - 1; out.fatigue = true; }
  const hist = exHistory(def.id, k), last = hist[0];
  /* mức tạ người dùng tự đặt được ưu tiên cho tới khi có buổi tập mới sau ngày đặt */
  const manual = (def.type === 'w' || def.type === 'bw') && def.kg != null && (!last || last.k <= def.kgAt);
  if (!last && manual) { out.kg = def.kg; out.reason = 'Mức tạ bạn đặt trong lịch'; return out; }
  if (!last) { out.reason = def.type === 'bwonly' || def.type === 'time' ? 'Buổi đầu: làm đúng kỹ thuật, ghi lại để app so sánh.' : 'Buổi đầu: chọn mức tạ còn dư 2–3 reps.'; return out; }
  const done = last.sets, bwNow = bodyWeight(k);
  const allTop = done.length >= def.sets && done.every(s => (def.type === 'time' ? s.sec : s.reps) >= def.max);
  if (def.type === 'w') {
    const w = Math.max(...done.map(s => s.kg || 0));
    if (allTop) { out.kg = w + def.inc; out.reps = def.min; out.reason = `Đủ ${def.max} reps ở mọi set → thêm ${def.inc} kg`; out.tone = 'up'; }
    else { out.kg = w; out.reps = Math.min(def.max, Math.min(...done.map(s => s.reps || def.min)) + 1); out.reason = 'Giữ mức tạ, cố thêm 1 rep mỗi set'; }
  } else if (def.type === 'bw') {
    const w = Math.max(...done.map(s => s.kg || 0)), prevTotal = last.bw + w;
    let add = w;
    const lost = last.bw - bwNow;
    if (lost >= 0.3) { add = Math.max(w, round(prevTotal - bwNow, 0.5)); out.reason = `Bạn nhẹ hơn ${fmt(lost, 1)} kg → thêm ${fmt(add - w, 1)} kg để giữ tổng tải ${fmt(prevTotal, 1)} kg`; out.tone = 'adj'; }
    if (allTop) { add += def.inc; out.reason = (out.reason ? out.reason + '; ' : '') + `đủ ${def.max} reps → +${fmt(def.inc, 2)} kg`; out.tone = 'up'; }
    out.kg = add; out.reps = allTop ? def.min : Math.min(def.max, Math.min(...done.map(s => s.reps || def.min)) + 1);
    if (!out.reason) out.reason = 'Giữ tạ thêm, cố thêm 1 rep';
  } else if (def.type === 'time') {
    const avg = Math.round(done.reduce((s, x) => s + (x.sec || 0), 0) / done.length);
    out.sec = allTop ? avg + 5 : Math.max(def.min, avg); out.reason = allTop ? 'Đạt mục tiêu → thêm 5 giây' : 'Giữ thời gian, giữ đúng kỹ thuật'; if (allTop) out.tone = 'up';
  } else {
    out.reps = Math.max(def.min, Math.round(done.reduce((s, x) => s + (x.reps || 0), 0) / done.length)); out.reason = 'Giữ chất lượng từng rep';
  }
  if (manual) { out.kg = def.kg; out.reps = def.min; out.reason = 'Mức tạ bạn đặt trong lịch'; out.tone = 'info'; }
  if (fat && idx >= 2 && def.sets > 2) { out.reason += (out.reason ? ' · ' : '') + 'bớt 1 set (2 buổi gần nhất rất nặng, reps giảm)'; out.tone = 'down'; }
  return out;
}

/* ---------- giai đoạn ăn uống ---------- */
const PHASES = { cut: ['Giảm mỡ', '📉'], keep: ['Giữ cân', '⚖️'], bulk: ['Tăng cơ', '💪'] };
const phaseKind = (rate = S.profile.ratePct) => rate > 0 ? 'cut' : rate < 0 ? 'bulk' : 'keep';
const curPhase = () => S.phases[S.phases.length - 1] || { d: S.profile.startDate, w: S.profile.startWeight, kind: phaseKind() };

/* ---------- check-in tuần ---------- */
function strengthDrop() {
  let dropped = 0;
  for (const def of mainDefs()) {
    const s = e1rmSeries(def); if (s.length < 3) continue;
    const recent = s.slice(-2).reduce((a, x) => a + x.v, 0) / Math.min(2, s.length), best = Math.max(...s.slice(0, -2).map(x => x.v));
    if (recent < best * 0.95) dropped++;
  }
  return dropped >= 2;
}
function lastCheckin() { return S.checkins.length ? S.checkins[S.checkins.length - 1] : null; }
function checkinDue(k = today()) {
  const lc = lastCheckin(), ph = curPhase().d; let base = lc ? lc.d : S.profile.startDate; if (ph > base) base = ph;
  return diffDays(base, k) >= 7;
}
function macrosFor(kcal, bw) {
  const p = clamp(Math.round(2.0 * bw), 100, 260), f = Math.round(0.9 * bw);
  return { kcal, p, f, c: Math.max(0, Math.round((kcal - 4 * p - 9 * f) / 4)) };
}
function computeCheckin(k = today()) {
  const P = S.profile, tr = weightTrend(k);
  const days = []; for (let i = 0; i < 7; i++) days.push(addDays(k, -i));
  const logged = days.filter(fullDay), wN = avgWeight(addDays(k, -6), k).n;
  const res = { ok: false, d: k, need: [] }, kind = phaseKind(), since = diffDays(curPhase().d, k);
  if (S.phases.length > 1 && since < 7) res.need.push(`Vừa đổi giai đoạn, chờ thêm ${7 - since} ngày để cân nặng ổn định`);
  if (wN < 3) res.need.push(`Cân thêm ${3 - wN} lần trong 7 ngày qua`);
  if (logged.length < 4) res.need.push(`Ghi đủ ăn thêm ${4 - logged.length} ngày`);
  if (tr.ratePct == null && wN >= 3) res.need.push('Cần thêm vài ngày dữ liệu để biết xu hướng');
  if (res.need.length) return res;
  res.ok = true;
  const bw = tr.cur, target = -P.ratePct, act = tr.ratePct;
  const err = act - target; // dương = đang giảm chậm hơn mục tiêu
  const errKg = err / 100 * bw;
  const intake = logged.reduce((s, d) => s + dayTotals(d).kcal, 0) / logged.length;
  const lc = lastCheckin();
  const notes = []; let dk = 0, dwalk = 0;
  if (Math.abs(err) <= 0.15) notes.push(kind === 'keep' ? 'Cân đang đứng yên đúng ý. Giữ nguyên kế hoạch.' : 'Đúng tốc độ mục tiêu. Giữ nguyên kế hoạch.');
  else if (kind !== 'cut') {
    dk = Math.sign(-err) * clamp(round(Math.abs(errKg) * 1100 * 0.5, 25), 50, 150);
    notes.push(err > 0 ? (kind === 'bulk' ? 'Lên cân nhanh hơn mục tiêu, dễ lên mỡ → bớt calo.' : 'Cân đang nhích lên → bớt chút calo.') : kind === 'bulk' ? 'Lên cân chậm hơn mục tiêu → thêm calo.' : 'Cân đang tụt → thêm chút calo.');
  }
  else if (err > 0.15) {
    if (lc && lc.err > 0.15 && lc.d >= curPhase().d) { dk = -clamp(round(errKg * 1100 * 0.5, 25), 50, 150); notes.push('Hai tuần liên tiếp giảm chậm hơn mục tiêu → giảm calo.'); }
    else { dwalk = 10; notes.push('Giảm chậm hơn mục tiêu. Thử tăng đi bộ trước khi cắt calo.'); }
  } else {
    if (err < -0.3 || act < -1.0) { dk = clamp(round(Math.abs(errKg) * 1100 * 0.5, 25), 50, 150); notes.push('Đang giảm nhanh hơn cần thiết, dễ mất cơ → tăng calo.'); }
    else notes.push('Giảm nhanh hơn mục tiêu một chút, chưa cần chỉnh.');
  }
  if (strengthDrop()) { if (dk < 0) dk = 0; if (dk === 0 && dwalk === 0) dk = 100; notes.push('Sức mạnh các bài chính đang tụt → không cắt thêm' + (dk > 0 ? ', tăng calo để hồi phục.' : '.')); dwalk = 0; }
  const floor = P.sex === 'f' ? 1200 : 1500;
  let kcal = P.kcal + dk;
  if (kcal < floor) { kcal = floor; notes.push(`Chạm sàn an toàn ${floor} kcal. Cân nhắc nghỉ diet 1–2 tuần: vào Hồ sơ, đổi giai đoạn sang Giữ cân.`); }
  res.err = err; res.act = act; res.target = target; res.bw = bw; res.intake = intake; res.logged = logged.length;
  res.kcalBefore = P.kcal; res.kcalAfter = kcal; res.dWalk = dwalk; res.walkBefore = P.walk; res.walkAfter = P.walk + dwalk;
  res.macros = macrosFor(kcal, bw); res.notes = notes;
  return res;
}
function applyCheckin(c) {
  const P = S.profile; if (c.macros.kcal !== P.kcal) keepOldGoals();
  P.kcal = c.macros.kcal; P.protein = c.macros.p; P.fat = c.macros.f; P.carb = c.macros.c; P.walk = c.walkAfter;
  S.checkins.push({ d: c.d, err: c.err, act: c.act, kcalBefore: c.kcalBefore, kcalAfter: c.kcalAfter, walk: c.walkAfter, notes: c.notes });
  save();
}

/* ---------- gợi ý bữa ăn ---------- */
const SG_PROT = ['uc', 'trung', 'canuc', 'duiga', 'toiga', 'thannheo', 'nacvai', 'bothan', 'bobap', 'boxay', 'cahoi', 'cathu', 'cangu', 'canguhop', 'caro', 'catre', 'tom'];
const SG_VEG = ['duachuot', 'bongcai', 'caithia', 'bapcai', 'cachua', 'dauque', 'bidao', 'caixanh', 'susu', 'xalach', 'carot', 'suplo'];
const SG_CARB = ['com', 'bun', 'gaolut', 'com', 'khoailang', 'mitrung'];
const MEAL_W = { 'Sáng': 1, 'Trưa': 1.2, 'Phụ': 0.5, 'Tối': 1.2 };
function nextMeal(k = today()) {
  const h = new Date().getHours(); let start = h < 10 ? 0 : h < 14 ? 1 : h < 17 ? 2 : 3;
  for (let i = start; i < 4; i++) if (!mealTotals(k, MEALS[i]).kcal) return MEALS[i];
  return null;
}
function suggestMeals(k = today()) {
  const P = S.profile, t = dayTotals(k), meal = nextMeal(k); if (!meal) return { meal: null, list: [] };
  const left = MEALS.slice(MEALS.indexOf(meal)).filter(m => !mealTotals(k, m).kcal && MEAL_W[m]);
  const sumW = left.reduce((s, m) => s + MEAL_W[m], 0) || 1;
  const remK = Math.max(0, P.kcal - t.kcal), remP = Math.max(0, P.protein - t.p);
  const budget = remK * MEAL_W[meal] / sumW, pT = remP * MEAL_W[meal] / sumW;
  const turn = diffDays('2026-01-01', k) + MEALS.indexOf(meal), used = new Set(Object.keys(S.logs).filter(d => d > addDays(k, -21)).flatMap(d => S.logs[d].food.map(e => e.foodId)));
  const pick = ids => ids.map(food).filter(Boolean), mine = f => used.has(f.id);
  const own = S.custom.filter(f => !f.hidden && f.per100.p >= 12 && f.state !== 'sống');
  const prots = pick(SG_PROT).concat(own), veg = pick(SG_VEG), carbs = pick(SG_CARB);
  const fitOf = (kc, pp) => clamp(Math.round(100 - (Math.abs(kc - budget) / Math.max(budget, 1) + (pT > 5 ? Math.abs(pp - pT) / pT * 0.6 : 0)) * 100), 0, 100);
  const list = [], n = prots.length;
  prots.forEach((pr, i) => {
    const gp = clamp(round(pT / pr.per100.p * 100, 10), 80, pr.maxG || 250), v = veg[(turn + i) % veg.length], c = carbs[(turn + i) % carbs.length];
    const items = [{ foodId: pr.id, g: gp }, { foodId: v.id, g: 100 }]; let kc = pr.per100.kcal * gp / 100 + v.per100.kcal, pp = pr.per100.p * gp / 100 + v.per100.p;
    if (budget - kc > 60) { const gc = clamp(round((budget - kc) / c.per100.kcal * 100, 10), 50, 400); items.push({ foodId: c.id, g: gc }); kc += c.per100.kcal * gc / 100; pp += c.per100.p * gc / 100; }
    /* món hay ăn được ưu tiên, còn lại xoay vòng theo ngày */
    list.push({ items, kcal: kc, p: pp, fit: fitOf(kc, pp), rank: fitOf(kc, pp) + (mine(pr) ? 6 : 0) - ((i + turn * 5) % n) / n * 12 });
  });
  const top = l => l.sort((a, b) => b.rank - a.rank), dishes = [];
  allFoods().filter(f => f.group === 'Món Việt' && f.units && f.per100.p * f.units[0][0] >= 1800).forEach((f, i) => { const g = f.units[0][0], kc = f.per100.kcal * g / 100, pp = f.per100.p * g / 100, fit = fitOf(kc, pp); if (fit >= 55) dishes.push({ items: [{ foodId: f.id, g }], kcal: kc, p: pp, fit, rank: fit + (mine(f) ? 6 : 0) - ((i + turn * 5) % 11) }); });
  return { meal, budget, list: top(list).slice(0, 5).concat(top(dishes).slice(0, 3)) };
}

/* ---------- vi chất ---------- */
function microSummary(k) {
  const t = dayTotals(k), fem = S.profile && S.profile.sex === 'f', out = MICROS.map(m => fem && MICRO_F[m.k] ? Object.assign({}, m, { t: MICRO_F[m.k] }) : m).map(m => ({ m, v: t.micro[m.k] || 0, pct: Math.round((t.micro[m.k] || 0) / m.t * 100) }));
  const ok = out.filter(x => x.m.max ? x.v > 0 && x.pct <= 100 : x.pct >= 100).length;
  return { rows: out, ok, t };
}

/* ---------- sprint 20 ngày ---------- */
function sprintInfo(k = today()) {
  const P = S.profile, start = P.sprintStart, n = diffDays(start, k) + 1, over = n > 20;
  const days = []; for (let i = 0; i < 20; i++) days.push(addDays(start, i));
  const past = days.filter(d => d <= k), planned = days.filter(d => programDay(d)), plannedPast = planned.filter(d => d <= k);
  const ph = curPhase(), mid = ph.d > start && ph.d <= addDays(start, 19), w0 = mid ? ph.w : P.startW20; // đổi giai đoạn giữa sprint thì tính đích từ ngày đổi
  return { start, n: clamp(n, 1, 20), over, days, planned: planned.length, plannedPast: plannedPast.length, done: plannedPast.filter(workoutDone).length, logged: past.filter(fullDay).length, pastN: past.length,
    goalW: w0 - w0 * P.ratePct / 100 * ((mid ? 20 - diffDays(start, ph.d) : 20) / 7), startW: P.startW20 };
}
