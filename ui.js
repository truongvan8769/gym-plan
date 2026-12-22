/* Giao diện: các tab, sheet, phiên tập, bài học. Phụ thuộc data.js và core.js. */

const U = { tab: 'dash', date: today(), sheet: null, lesson: null, session: false, rest: null, rpe: 8 };

const IC = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  dumb: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  food: '<path d="M5 3v8a3 3 0 0 0 3 3v7M8 3v6M11 3v8a3 3 0 0 1-3 3M17 3c-2 2-3 5-3 8h3v10"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
  chart: '<path d="M3 3v18h18M7 15l4-4 3 3 5-6"/>',
  flame: '<path d="M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  check: '<path d="M5 12l5 5 9-10"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  r: '<path d="M9 6l6 6-6 6"/>', l: '<path d="M15 6l-6 6 6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', play: '<path d="M7 4l13 8-13 8z"/>',
  scale: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 9a4 4 0 0 1 8 0z"/>',
  moon: '<path d="M20 14a8 8 0 1 1-9-11 6 6 0 0 0 9 11z"/>',
  walk: '<circle cx="13" cy="4" r="2"/><path d="M9 21l3-6-2-3 3-3 3 3h3M10 9l-3 3"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>', bed: '<path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>', up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
};
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24">${IC[n]}</svg>`;
const bar = (pct, cls = '') => `<div class="bar ${cls}"><i style="width:${clamp(pct, 0, 100)}%"></i></div>`;
const fmtT = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const walkMin = k => (S.logs[k] ? S.logs[k].cardio : []).filter(c => c.name.startsWith('Đi bộ')).reduce((s, c) => s + c.min, 0);
const sheetIs = t => U.sheet && U.sheet.type === t;

function toast(msg) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; $('#app').appendChild(el); setTimeout(() => el.remove(), 2600);
}

/* =============== TAB: TỔNG QUAN =============== */
function topbar(title, sub) {
  return `<div class="top"><div class="t"><small>${esc(sub || '')}</small><b>${esc(title)}</b></div><button class="avatar" data-a="sheet" data-v="settings" aria-label="Cài đặt">${ic('gear')}</button></div>`;
}
function vDash() {
  const P = S.profile, k = today(), t = dayTotals(k), st = streak(), ws = weekStart(k), due = checkinDue(k);
  const lc = lastCheckin(), nextCI = dmy(addDays(lc ? lc.d : P.startDate, 7));
  let strip = '';
  for (let i = 0; i < 7; i++) {
    const d = addDays(ws, i), full = fullDay(d), wk = workoutDone(d);
    strip += `<div><div class="d">${DOW[(i + 1) % 7]}</div><div class="c ${full ? 'full' : ''} ${d === k ? 'now' : ''} ${wk ? 'wk' : ''}">${+d.slice(8)}</div></div>`;
  }
  const pd = programDay(k), wkd = workoutDone(k), w = weightOn(k), sl = L(k).sleep, wm = walkMin(k);
  const todo = (done, icon, title, sub, act, v) => `<div class="todo ${done ? 'done' : ''}" data-a="${act}" data-v="${v || ''}"><div class="ck">${done ? ic('check') : ''}</div><div class="grow"><b>${title}</b><div class="small mut">${sub}</div></div>${ic(icon, 'mut')}</div>`;
  const sp = sprintInfo(k);
  const next = LESSONS.find(l => !S.lessons[l.id]);
  return topbar(P.name ? `Chào ${P.name}` : 'Tổng quan', `${DOW_FULL[dowOf(k)]}, ${dmy(k)} · ${PROGRAM.name}`) + `
  <div class="card hl tap" data-a="${due ? 'sheet' : 'lesson'}" data-v="${due ? 'checkin' : 'how'}">
    <div class="row"><div class="ico">${ic('trend')}</div><div class="grow"><div class="lab">${due ? 'Đến hạn' : 'Mới'}</div>
    <b>${due ? 'Check-in tuần: xem kế hoạch điều chỉnh' : 'Kế hoạch tự điều chỉnh theo tiến độ'}</b>
    <div class="small mut">${due ? 'Dựa trên cân nặng và lượng ăn 7 ngày qua' : `Check-in tiếp theo: ${nextCI}`}</div></div>${ic('r', 'mut')}</div></div>
  <div class="card"><div class="row sp"><h3>Tuần này</h3><span class="row" style="gap:4px;color:${st ? 'var(--warn)' : 'var(--mut)'}">${ic('flame')}<b>${st}</b></span></div>
    <div class="week">${strip}</div><div class="tiny mut">Vòng xanh dương: ghi đủ ăn · chấm xanh lá: đã tập</div></div>
  <div class="card"><h3 style="margin-bottom:4px">Hôm nay</h3>
    ${todo(w != null, 'scale', w != null ? `Cân nặng · ${fmt(w, 1)} kg` : 'Cân nặng sáng nay', w != null ? 'Đã ghi' : 'Cân sau khi dậy, trước khi ăn', 'sheet', 'weight')}
    ${pd ? todo(wkd, 'dumb', `Tập: ${pd.name}`, wkd ? 'Đã hoàn thành' : `${pd.ex.length} bài · khoảng ${estMinutes(pd)} phút`, 'tab', 'work') : todo(true, 'dumb', 'Ngày nghỉ', 'Hồi phục là một phần của kế hoạch', 'tab', 'work')}
    ${todo(fullDay(k), 'food', 'Ghi đủ ngày ăn', `${fmt(t.kcal)} / ${fmt(P.kcal)} kcal`, 'tab', 'nutri')}
    ${todo(wm >= P.walk, 'walk', 'Đi bộ', `${wm} / ${P.walk} phút`, 'sheet', 'cardio')}
    ${todo(sl != null && sl >= 7, 'bed', 'Giấc ngủ', sl != null ? `${fmt(sl, 1)} giờ (mục tiêu ≥ 7 giờ)` : 'Ghi giờ ngủ đêm qua', 'sheet', 'sleep')}
  </div>
  ${sprintCard(sp)}
  ${next ? `<div class="card tap" data-a="lesson" data-v="${next.id}"><div class="row"><div class="ico v">${ic('book')}</div><div class="grow"><div class="lab" style="color:var(--vio)">Bài học tiếp theo · ${next.min} phút</div><b>${esc(next.title)}</b></div>${ic('r', 'mut')}</div></div>` : ''}`;
}
function sprintCard(sp) {
  const k = today();
  const dots = sp.days.map((d, i) => `<i class="${fullDay(d) ? 'f' : ''} ${workoutDone(d) ? 'w' : ''} ${d === k ? 't' : ''} ${d > k ? 'fut' : ''}" title="${dmy(d)}"></i>`).join('');
  if (sp.over) return `<div class="card hl"><div class="lab">Sprint 20 ngày · kết thúc</div><b style="font-size:18px">Tổng kết: ${sp.done}/${sp.plannedPast} buổi tập, ghi đủ ăn ${sp.logged}/20 ngày</b><div class="dots">${dots}</div><button class="btn full" style="margin-top:14px" data-a="sprintNew">Bắt đầu sprint mới</button></div>`;
  return `<div class="card"><div class="row sp"><div class="lab">Sprint 20 ngày</div><span class="small mut">Ngày ${sp.n}/20 · ${dmy(sp.start)} → ${dmy(sp.days[19])}</span></div>
    <div class="row" style="margin:10px 0 4px;gap:18px"><div class="grow"><div class="small mut">Buổi tập</div><b style="font-size:20px">${sp.done}</b><span class="mut"> / ${sp.plannedPast} đến nay (${sp.planned} cả sprint)</span></div>
    <div class="grow"><div class="small mut">Ghi đủ ăn</div><b style="font-size:20px">${sp.logged}</b><span class="mut"> / ${sp.pastN} ngày</span></div></div>
    <div class="small mut">Mục tiêu cuối sprint: khoảng ${fmt(sp.goalW, 1)} kg (từ ${fmt(sp.startW, 1)} kg)</div><div class="dots">${dots}</div></div>`;
}

/* =============== TAB: TẬP =============== */
function vWork() {
  const k = today(), ws = weekStart(k), pdToday = programDay(k);
  let rows = '';
  for (let i = 0; i < 7; i++) {
    const d = addDays(ws, i), dw = DOW[(i + 1) % 7], pd = programDay(d), isT = d === k, done = workoutDone(d), act = S.active === d;
    const wo = workoutOn(d), woName = wo && (wo.name || (dayById(wo.dayId) || {}).name);
    let card;
    if (done) card = `<div class="card tap ${isT ? 'hl' : ''}" data-a="log" data-v="${d}"><div class="dayhead"><div class="ico g">${ic('check')}</div><div class="grow"><b>${esc(woName || 'Buổi tập')}</b><div class="small mut">${dmy(d)} · đã ghi, bấm để xem hoặc sửa</div></div>${ic('r', 'mut')}</div></div>`;
    else if (!pd) card = `<div class="card"><div class="dayhead"><div class="ico g">${ic('moon')}</div><b class="grow">Ngày nghỉ</b><button class="lnk small" data-a="addDay" data-v="${dowOf(d)}">+ Buổi tập</button></div>${isT ? addAct() : ''}</div>`;
    else if (isT) card = `<div class="card hl"><div class="small mut">${dmy(d)}</div><h2 style="margin:2px 0">${esc(pd.name)}</h2><div class="small mut">${esc(pd.tag)} · ${pd.ex.length} bài · ${estMinutes(pd)} phút · <button class="lnk" data-a="preview" data-v="${pd.id}">Xem trước</button></div>
      <button class="btn full" style="margin-top:14px" data-a="${act ? 'openSession' : 'startW'}" data-v="${pd.id}">${ic('play')} ${act ? 'Tiếp tục buổi tập' : 'Bắt đầu buổi tập'}</button>${addAct()}</div>`;
    else card = `<div class="card tap" data-a="preview" data-v="${pd.id}"><div class="dayhead"><div class="ico">${ic('dumb')}</div><div class="grow"><b>${esc(pd.name)}</b><div class="small mut">${esc(pd.tag)} · ${dmy(d)}</div></div>${ic('r', 'mut')}</div></div>`;
    rows += `<div class="dayrow"><div class="dw ${isT ? 'now' : ''}">${dw}</div>${card}</div>`;
  }
  return topbar('Tập luyện', `${PROGRAM.name} · ${PROGRAM.sub}`) + `<h2 style="margin-top:6px">Lịch tuần này</h2>${rows}`;
}
const addAct = () => `<div style="border-top:1px solid var(--line);margin-top:14px;padding-top:12px"><button class="lnk row" data-a="sheet" data-v="cardio">${ic('plus')} Thêm hoạt động</button>${cardioToday()}</div>`;
function cardioToday() {
  const c = L(today()).cardio; if (!c.length) return '';
  return `<div class="small mut" style="margin-top:8px">${c.map(x => `${esc(x.name)} ${x.min}′`).join(' · ')}</div>`;
}

/* =============== TAB: ĂN UỐNG =============== */
function vNutri() {
  const P = S.profile, k = U.date, t = dayTotals(k), isT = k === today();
  const pct = Math.round(t.kcal / P.kcal * 100), left = Math.round(P.kcal - t.kcal);
  const mac = (n, v, g, cls) => `<div class="m"><b>${n}</b><div class="v">${fmt(v)}/${fmt(g)} g</div>${bar(v / g * 100, cls)}</div>`;
  const sg = !isT ? { meal: null, list: [] } : U.sg && U.sg.date === k ? U.sg : suggestMeals(k);
  const sgHTML = sg.meal && sg.list.length ? suggestCard(sg) : '';
  let meals = '';
  for (const m of MEALS) {
    const items = L(k).food.map((e, idx) => ({ e, idx })).filter(x => x.e.meal === m), mt = mealTotals(k, m);
    meals += `<div class="card"><div class="row sp"><h3>${m} <span class="mut small">${mt.kcal ? fmt(mt.kcal) + ' kcal' : ''}</span></h3><button class="lnk" data-a="sheet" data-v="addFood" data-m="${m}">${ic('plus')}</button></div>
      ${items.length ? items.map(({ e, idx }) => { const f = food(e.foodId); if (!f) return ''; return `<div class="todo" style="padding:10px 0" data-a="sheet" data-v="editFood" data-i="${idx}"><div class="grow"><b class="ellip" style="display:block">${esc(f.name)}</b><div class="small mut">${f.state ? esc(f.state) + ' · ' : ''}${fmt(f.per100.kcal * e.g / 100)} kcal</div></div><b>${e.g} g</b></div>`; }).join('') : `<div class="small mut" style="margin-top:4px">Chưa ăn</div>`}</div>`;
  }
  const ms = microSummary(k);
  const micro = t.withMicro + t.noMicro ?`<div class="card"><div class="row sp"><div class="lab">Vi chất</div><button class="lnk small" data-a="sheet" data-v="micro">Đủ 22 vi chất ›</button></div>
    ${t.withMicro ? `<div class="big" style="font-size:26px;margin:6px 0 10px">${ms.ok}<span class="mut" style="font-size:16px"> / 22 đạt</span></div>${ms.rows.slice(0, 6).map(microRow).join('')}` : ''}
    ${t.noMicro || t.partial ? `<div class="small" style="color:var(--warn)">● Thiếu dữ liệu vi chất${t.noMicro ? `: ${t.noMicro} món chưa có số liệu` : ''}${t.partial ? `${t.noMicro ? ',' : ':'} ${t.partial} món chỉ có một phần` : ''}</div>` : ''}</div>` : '';
  return `<div class="top"><button class="back" data-a="dayShift" data-v="-1">${ic('l')}</button><div class="t" style="text-align:center"><b>${isT ? 'Hôm nay' : DOW_FULL[dowOf(k)]}, ${dmy(k)}</b></div><button class="back" data-a="dayShift" data-v="1" ${isT ? 'disabled style="opacity:.3"' : ''}>${ic('r')}</button></div>
  <div class="card hl"><div class="small mut">${L(k).food.length} món trong ngày</div><div class="row" style="align-items:baseline"><span class="big">${fmt(t.kcal)}</span><span class="mut">/ ${fmt(P.kcal)} kcal</span><b style="margin-left:auto;color:var(--acc)">${pct}%</b></div>${bar(pct, pct > 105 ? 'warn' : '')}
    <div class="macros">${mac('Đạm', t.p, P.protein)}${mac('Tinh bột', t.c, P.carb)}${mac('Chất béo', t.f, P.fat)}</div>
    <div class="small mut" style="margin-top:12px">${left >= 0 ? `Còn ${fmt(left)} kcal` : `Vượt ${fmt(-left)} kcal`}${t.fiber ? ` · chất xơ ${fmt(t.fiber)} g` : ''}</div></div>
  <button class="inp row" style="color:var(--mut);margin-bottom:6px;text-align:left" data-a="sheet" data-v="addFood" data-m="${sg.meal || MEALS[0]}">${ic('plus')} Tìm hoặc thêm món…</button>
  ${sgHTML}<h2>Các bữa</h2>${meals}${micro}`;
}
const shortName = f => f.name.replace(/ \(.*\)/, '');
function suggestCard(sg) {
  const i = (U.sgi || 0) % sg.list.length, m = sg.list[i], added = sg.added || {};
  const left = m.items.filter(it => !added[it.foodId]).length;
  return `<div class="row sp" style="margin:18px 0 8px"><h2 style="margin:0">Gợi ý bữa ${sg.meal.toLowerCase()}</h2>${sg.list.length > 1 ? `<button class="lnk small" data-a="sgNext">Đổi món khác ${i + 1}/${sg.list.length}</button>` : ''}</div>
    <div class="small mut" style="margin-bottom:8px">Bạn còn khoảng ${fmt(sg.budget)} kcal cho bữa này. Bấm + để thêm riêng từng món.</div>
    <div class="card">${m.items.map(it => { const f = food(it.foodId), on = added[it.foodId];
      return `<div class="frow"><div class="grow"><b>${esc(shortName(f))}</b><div class="small mut">${it.g} g · ${fmt(f.per100.kcal * it.g / 100)} kcal</div></div><button class="add ${on ? 'on' : ''}" data-a="sgOne" data-v="${it.foodId}" data-g="${it.g}" ${on ? 'disabled' : ''} aria-label="Thêm ${esc(shortName(f))}">${ic(on ? 'check' : 'plus')}</button></div>`; }).join('')}
      <div class="row sp small" style="margin:10px 0"><span class="mut">Cả bữa: ${fmt(m.kcal)} kcal · ${fmt(m.p)}g đạm</span><span class="pill ${m.fit >= 85 ? 'ok' : ''}">${m.fit}% hợp</span></div>
      ${left ? `<button class="btn ghost full sm" data-a="sgAll">Thêm cả ${left} món</button>` : ''}</div>`;
}
/* giữ nguyên thẻ gợi ý trong lúc thêm từng món */
function addFromSuggest(items) {
  const k = U.date;
  if (!U.sg || U.sg.date !== k) U.sg = Object.assign(suggestMeals(k), { date: k, added: {} });
  for (const it of items) if (!U.sg.added[it.foodId]) { L(k).food.push({ meal: U.sg.meal, foodId: it.foodId, g: it.g }); U.sg.added[it.foodId] = true; }
  save(); render();
  toast(items.length > 1 ? `Đã thêm vào bữa ${U.sg.meal.toLowerCase()}` : `Đã thêm ${shortName(food(items[0].foodId))} vào bữa ${U.sg.meal.toLowerCase()}`);
}
/* ô khối lượng có nút −/+ và mức chọn nhanh */
function gramField(f, g, label) {
  const quick = f.id.startsWith('trung') ? [[50, '1 quả'], [100, '2 quả'], [150, '3 quả']] : [50, 100, 150, 200, 250].map(v => [v, v + ' g']);
  return `<div class="field"><label>${label}</label>
    <div class="stepper"><button data-a="gramStep" data-v="-10" aria-label="Bớt 10 g">−</button><input class="inp" id="f_g" inputmode="decimal" value="${g}" data-i="foodPrev" data-id="${f.id}"><button data-a="gramStep" data-v="10" aria-label="Thêm 10 g">+</button></div>
    <div class="chips" style="margin-top:8px">${quick.map(([v, t]) => `<button class="chip" data-a="gramSet" data-v="${v}">${t}</button>`).join('')}</div></div>`;
}
function setGrams(g) {
  const el = $('#f_g'); if (!el) return;
  el.value = g; $('#prev').textContent = foodPrev(food(el.dataset.id), g); U.sheet.g = g;
}
function microNotes(k) {
  const seen = new Set(), notes = [];
  for (const e of L(k).food) { const f = food(e.foodId); if (!f || seen.has(f.id)) continue; seen.add(f.id); if (f.note) notes.push(`<b>${esc(f.name)}</b>: ${esc(f.note)}`); else if (!f.micro && !f.skipMicro) notes.push(`<b>${esc(f.name)}</b>: chưa có dữ liệu vi chất.`); }
  return notes.length ? `<h3 style="margin:18px 0 8px">Ghi chú nguồn dữ liệu</h3>${notes.map(n => `<div class="small mut" style="margin-bottom:6px">${n}</div>`).join('')}<div class="tiny mut" style="margin-top:8px">Số liệu vi chất lấy từ USDA, Bảng thành phần thực phẩm Việt Nam và ASEAN qua H1T MICRO.</div>` : '';
}
function microRow(x) {
  const m = x.m, cls = m.max ? (x.pct > 100 ? 'bad' : 'ok') : x.pct >= 100 ? 'ok' : x.pct >= 60 ? '' : 'warn';
  return `<div class="mrow"><span class="nm">${m.n}</span><span class="vv">${fmt(x.v, x.v < 10 ? 1 : 0)} ${m.u} · ${x.pct}%${m.max ? ' (giới hạn)' : ''}</span>${bar(Math.min(x.pct, 100), cls)}</div>`;
}

/* =============== TAB: TIẾN ĐỘ =============== */
function weightChart() {
  const ws = weightsSorted().slice(-35); if (ws.length < 2) return '';
  const W = 320, H = 150, pl = 34, pr = 8, pt = 10, pb = 22, P = S.profile;
  const span = Math.max(1, diffDays(ws[0].d, ws[ws.length - 1].d));
  const ma = ws.map(w => { const a = ws.filter(x => x.d >= addDays(w.d, -6) && x.d <= w.d); return { d: w.d, v: a.reduce((s, x) => s + x.kg, 0) / a.length }; });
  const tgt = d => ws[0].kg * (1 - P.ratePct / 100 * (diffDays(ws[0].d, d) / 7));
  const vals = ws.map(w => w.kg).concat(ma.map(m => m.v), [tgt(ws[ws.length - 1].d)]);
  const lo = Math.min(...vals) - 0.4, hi = Math.max(...vals) + 0.4;
  const X = d => pl + diffDays(ws[0].d, d) / span * (W - pl - pr), Y = v => pt + (1 - (v - lo) / (hi - lo)) * (H - pt - pb);
  let g = ''; for (let i = 0; i < 3; i++) { const v = lo + (hi - lo) * i / 2, y = Y(v); g += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" stroke="#26325a"/><text x="${pl - 4}" y="${y + 4}" fill="#8f9bb8" font-size="10" text-anchor="end">${fmt(v, 1)}</text>`; }
  const pts = ws.map(w => `<circle cx="${X(w.d)}" cy="${Y(w.kg)}" r="2.6" fill="#5b6c9c"/>`).join('');
  const line = pts2 => pts2.map((p, i) => (i ? 'L' : 'M') + X(p.d).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}">${g}<path d="${line([{ d: ws[0].d, v: tgt(ws[0].d) }, { d: ws[ws.length - 1].d, v: tgt(ws[ws.length - 1].d) }])}" stroke="#ffb84d" stroke-dasharray="4 4" fill="none"/>${pts}<path d="${line(ma)}" stroke="#5b9bff" stroke-width="2.5" fill="none" stroke-linecap="round"/><text x="${pl}" y="${H - 4}" fill="#8f9bb8" font-size="10">${dmy(ws[0].d)}</text><text x="${W - pr}" y="${H - 4}" fill="#8f9bb8" font-size="10" text-anchor="end">${dmy(ws[ws.length - 1].d)}</text></svg>
  <div class="row small mut" style="gap:14px;margin-top:6px"><span><b style="color:var(--acc)">━</b> Trung bình 7 ngày</span><span><b style="color:var(--warn)">╌</b> Mục tiêu</span></div>`;
}
const lockedBox = (msg, btn) => `<div class="locked"><div class="ghost">${[40, 60, 45, 75, 55, 85, 65].map(h => `<i style="height:${h}%"></i>`).join('')}</div><div class="msg">${msg}</div>${btn || ''}</div>`;
function vProg() {
  const P = S.profile, k = today(), tr = weightTrend(k), cur = bodyWeight(k), t = dayTotals(k);
  const nW = S.weights.length, logged7 = Array.from({ length: 7 }, (_, i) => addDays(k, -i)).filter(fullDay);
  const avgIn = logged7.length ? logged7.reduce((s, d) => s + dayTotals(d).kcal, 0) / logged7.length : null;
  const plannedPast = []; for (let d = P.startDate; d <= k; d = addDays(d, 1)) if (programDay(d)) plannedPast.push(d);
  const donePast = plannedPast.filter(workoutDone).length, cons = plannedPast.length ? Math.round(donePast / plannedPast.length * 100) : 0;
  const rateTxt = tr.ratePct == null ? '–' : `${tr.ratePct > 0 ? '+' : ''}${fmt(tr.ratePct, 2)}%/tuần`;
  const str = mainDefs().map(def => { const s = e1rmSeries(def); if (!s.length) return ''; const last = s[s.length - 1], first = s[0], ch = (last.v / first.v - 1) * 100;
    return `<div class="mrow"><span class="nm">${esc(def.name.replace(/ \(.*\)/, ''))}</span><span class="vv">e1RM ${fmt(last.v, 1)} kg · ${fmt(last.rel, 2)}× cân nặng${s.length > 1 ? ` · ${ch >= 0 ? '+' : ''}${fmt(ch, 1)}%` : ''}</span></div>`; }).join('');
  const ci = S.checkins.slice(-3).reverse().map(c => `<div class="todo" style="padding:10px 0"><div class="grow"><b>${dmy(c.d)}</b><div class="small mut">${c.notes[0] || ''}</div></div><span class="pill">${c.kcalBefore === c.kcalAfter ? 'giữ' : (c.kcalAfter > c.kcalBefore ? '+' : '') + (c.kcalAfter - c.kcalBefore) + ' kcal'}</span></div>`).join('');
  return topbar('Tiến độ', '') + `
  <div class="card hl"><div class="row sp"><div class="lab">Mục tiêu hiện tại</div><button class="lnk small" data-a="sheet" data-v="pace">Đổi ›</button></div><h2 style="margin:4px 0">Giảm mỡ</h2>
    <div>Tốc độ −${fmt(P.ratePct, 1)}%/tuần · khoảng ${fmt(cur * P.ratePct / 100, 2)} kg/tuần</div><div class="small mut" style="margin-top:8px">Bắt đầu ${dmy(P.startDate)} · ${fmt(P.startWeight, 1)} kg</div></div>
  <div class="card"><div class="row sp"><div class="row"><div class="ico">${ic('scale')}</div><div><div class="lab">Cân nặng</div><div class="big" style="font-size:28px">${fmt(cur, 1)} <span style="font-size:16px" class="mut">kg</span></div></div></div><div class="small mut" style="text-align:right">Xu hướng<br><b style="color:var(--text)">${rateTxt}</b></div></div>
    <div style="margin-top:14px">${nW >= 3 ? weightChart() : lockedBox(`Cân thêm ${3 - nW} lần nữa để mở xu hướng cân nặng`, weightOn(k) == null ? `<button class="btn sm" data-a="sheet" data-v="weight">Cân hôm nay</button>` : '')}</div></div>
  <div class="card"><div class="row"><div class="ico g">${ic('food')}</div><div class="grow"><div class="lab" style="color:var(--ok)">Dinh dưỡng</div><b>${avgIn ? `Trung bình ${fmt(avgIn)} kcal/ngày` : 'Chưa đủ dữ liệu'}</b></div><span class="pill">còn ${fmt(Math.max(0, P.kcal - t.kcal))} kcal</span></div>
    <div style="margin-top:12px">${logged7.length >= 3 ? `<div class="small mut">Ghi đủ ${logged7.length}/7 ngày gần nhất. Mục tiêu ${fmt(P.kcal)} kcal · đạm ${P.protein} g.</div>` : lockedBox(`Ghi đủ ăn thêm ${3 - logged7.length} ngày để mở phân tích`, `<button class="btn sm" data-a="tab" data-v="nutri">Ghi bữa ăn hôm nay</button>`)}</div></div>
  <div class="card"><div class="row"><div class="ico">${ic('dumb')}</div><div class="grow"><div class="lab">Tập luyện</div><b style="font-size:24px">${cons}% đều đặn</b><div class="small mut">${donePast}/${plannedPast.length} buổi từ khi bắt đầu</div></div></div>${bar(cons, 'ok')}</div>
  <div class="card"><div class="lab" style="margin-bottom:10px">Sức mạnh (ước tính 1RM)</div>${str || `<div class="small mut">Hoàn thành vài buổi tập chính để thấy tiến bộ, kể cả khi cân nặng giảm.</div>`}</div>
  <div class="card"><div class="row sp"><div class="lab">Check-in tuần</div><button class="lnk small" data-a="sheet" data-v="checkin">Xem ›</button></div>${ci || `<div class="small mut" style="margin-top:6px">Chưa có check-in nào. Cần ít nhất 3 lần cân và 4 ngày ghi ăn trong 7 ngày.</div>`}</div>`;
}

/* =============== TAB: BÀI HỌC =============== */
function vLessons() {
  const cats = [...new Set(LESSONS.map(l => l.cat))], doneN = LESSONS.filter(l => S.lessons[l.id]).length;
  const next = LESSONS.find(l => !S.lessons[l.id]);
  const help = [['cravings', 'Thèm ăn'], ['eatout', 'Ăn ngoài'], ['weigh', 'Cân nặng thất thường'], ['strength', 'Sức mạnh tụt']];
  return topbar('Bài học', `${doneN}/${LESSONS.length} bài đã học`) + (next ? `<div class="card hl"><div class="lab">${doneN ? 'Tiếp tục' : 'Bắt đầu tại đây'} · ${next.min} phút</div><h2 style="margin:6px 0 4px">${esc(next.title)}</h2><div class="small mut">${next.slides.length} màn hình ngắn</div><button class="btn full" style="margin-top:14px" data-a="lesson" data-v="${next.id}">${ic('play')} Bắt đầu bài học</button></div>` : '')
    + `<h2>Cần hỗ trợ về…</h2><div class="grid2">${help.map(([id, t]) => `<button class="card tap" style="margin:0;text-align:left" data-a="lesson" data-v="${id}"><b>${t}</b></button>`).join('')}</div>`
    + cats.map(c => `<h2>${c}</h2><div class="card list">${LESSONS.filter(l => l.cat === c).map(l => `<div class="it" data-a="lesson" data-v="${l.id}"><div class="ico v">${ic(S.lessons[l.id] ? 'check' : 'book')}</div><div class="grow"><b>${esc(l.title)}</b><div class="small mut">${l.min} phút</div></div>${ic('r', 'mut')}</div>`).join('')}</div>`).join('');
}

const VIEWS = { dash: vDash, work: vWork, nutri: vNutri, prog: vProg, learn: vLessons };
const TABS = [['learn', 'book', 'Bài học'], ['nutri', 'food', 'Ăn uống'], ['dash', 'home', 'Tổng quan'], ['work', 'dumb', 'Tập'], ['prog', 'chart', 'Tiến độ']];

/* =============== PHIÊN TẬP =============== */
function startWorkout(dayId) {
  const k = today(), day = dayById(dayId), L0 = L(k), cur = activeWorkout();
  if (!day.ex.length) return toast('Buổi này chưa có bài. Bấm Sửa để thêm.');
  if (cur) {
    if (S.active === k && cur.dayId === dayId) { U.sheet = null; U.session = true; render(); return; }
    if (!confirm('Đang ghi dở một buổi khác. Bỏ buổi đó và bắt đầu buổi này?')) return;
    if (cur.reopened) { cur.end = Date.now(); } else L(S.active).workout = null;
    S.active = null;
  }
  if (L0.workout && L0.workout.end) { if (!confirm('Hôm nay bạn đã tập xong. Bắt đầu một buổi mới sẽ ghi đè buổi đã lưu. Tiếp tục?')) return; }
  const ex = {};
  day.ex.forEach((def, i) => { const sg = suggest(day, def, i, k); ex[def.id] = { sets: Array.from({ length: sg.sets }, () => ({ kg: sg.kg, reps: def.type === 'time' ? null : sg.reps, sec: def.type === 'time' ? sg.sec : null, done: false })), sug: { reason: sg.reason, tone: sg.tone }, name: def.name, type: def.type }; });
  L0.workout = { dayId, name: day.name, start: Date.now(), end: null, bw: bodyWeight(k), ex };
  S.active = k; save(); U.sheet = null; U.session = true; U.rest = null; render();
}
function prevText(def, h, i) {
  const s = h && h.sets[i]; if (!s) return '–';
  if (def.type === 'time') return `${s.sec}s`;
  if (def.type === 'bwonly') return `${s.reps}`;
  return `${def.type === 'bw' && s.kg ? '+' : ''}${s.kg == null ? 0 : s.kg}×${s.reps}`;
}
function sessionHTML() {
  const k = S.active, w = workoutOn(k); if (!w) return '';
  const day = dayById(w.dayId);
  const cards = day.ex.map((def, idx) => {
    const x = w.ex[def.id]; if (!x) return '';
    const h = history(def.id, k)[0];
    const lbl = def.type === 'w' ? 'KG' : def.type === 'bw' ? 'THÊM KG' : '';
    const rows = x.sets.map((s, i) => {
      const kgCell = (def.type === 'w' || def.type === 'bw') ? `<input inputmode="decimal" data-i="set" data-ex="${def.id}" data-s="${i}" data-f="kg" value="${s.kg == null ? '' : s.kg}" placeholder="0">` : '<span class="mut">–</span>';
      const rCell = def.type === 'time' ? `<input inputmode="numeric" data-i="set" data-ex="${def.id}" data-s="${i}" data-f="sec" value="${s.sec == null ? '' : s.sec}" placeholder="giây">` : `<input inputmode="numeric" data-i="set" data-ex="${def.id}" data-s="${i}" data-f="reps" value="${s.reps == null ? '' : s.reps}" placeholder="reps">`;
      const restCell = `<input inputmode="numeric" data-i="set" data-ex="${def.id}" data-s="${i}" data-f="rest" value="${s.rest == null ? '' : s.rest}" placeholder="–">`;
      return `<tr class="${s.done ? 'done' : ''}"><td class="n">${i + 1}</td><td class="pv">${prevText(def, h, i)}</td><td>${kgCell}</td><td>${rCell}</td><td>${restCell}</td><td><button class="setck" data-a="setDone" data-ex="${def.id}" data-s="${i}">${ic('check')}</button></td></tr>`;
    }).join('');
    const prevNote = lastNote(def.id, k);
    return `<div class="ex"><div class="row sp"><h3>${esc(def.name)}</h3><button class="lnk small row" style="gap:4px;flex:none" data-a="editEx" data-v="${def.id}">${ic('edit')} Sửa</button></div>
      <div class="small mut" style="margin-top:4px">${def.sets}×${repsTxt(def)} · nghỉ ${restTxt(def.rest)}</div>
      ${def.tip ? `<div class="tiny" style="color:var(--warn);margin-top:2px">${esc(def.tip)}</div>` : ''}
      ${x.sug.reason ? `<div class="sug ${x.sug.tone}">${esc(x.sug.reason)}</div>` : '<div style="height:8px"></div>'}
      <table class="sets"><tr><th>SET</th><th>LẦN TRƯỚC</th><th>${lbl}</th><th>${def.type === 'time' ? 'GIÂY' : 'REPS'}</th><th>NGHỈ (s)</th><th></th></tr>${rows}</table>
      <div class="row sp" style="margin-top:8px"><button class="lnk small" data-a="addSet" data-ex="${def.id}">+ Thêm set</button>${x.sets.length > 1 ? `<button class="lnk small" style="color:var(--mut)" data-a="delSet" data-ex="${def.id}">Bớt set</button>` : ''}</div>
      ${prevNote ? `<div class="tiny mut" style="margin-top:10px">Ghi chú ${dmy(prevNote.k)}: ${esc(prevNote.note)}</div>` : ''}
      <textarea class="note" rows="1" data-i="note" data-ex="${def.id}" placeholder="Ghi chú buổi này…">${esc(x.note || '')}</textarea></div>`;
  }).join('');
  const doneN = Object.values(w.ex).reduce((s, x) => s + x.sets.filter(t => t.done).length, 0), totN = Object.values(w.ex).reduce((s, x) => s + x.sets.length, 0);
  return `<div class="overlay ${U.rest ? 'resting' : ''}"><div class="hd"><button class="back" data-a="minimize">${ic('l')}</button><div class="grow"><b>${esc(day.name)}</b><div class="small mut"><span id="sessT">${fmtT(Date.now() - w.start)}</span> · ${doneN}/${totN} set · cân nặng ${fmt(w.bw, 1)} kg</div></div><button class="btn sm" data-a="sheet" data-v="finish">Kết thúc</button></div>
    <div class="bd">${cards}<button class="btn ghost full" data-a="editEx" data-v="">${ic('plus')} Thêm bài</button></div></div>`;
}
function finishSheet() {
  const k = S.active, w = workoutOn(k), day = dayById(w.dayId);
  let sets = 0, vol = 0, tot = 0;
  for (const def of day.ex) { const x = w.ex[def.id]; if (!x) continue; tot += x.sets.length; for (const s of x.sets) if (s.done) { sets++; if (def.type === 'w' || def.type === 'bw') vol += totalLoad(def, s.kg, w.bw) * (s.reps || 0); } }
  return `<h2>Kết thúc buổi tập?</h2><div class="grid2" style="margin:10px 0 16px"><div class="card" style="margin:0"><div class="small mut">Set đã xong</div><b style="font-size:24px">${sets}/${tot}</b></div><div class="card" style="margin:0"><div class="small mut">Thời gian</div><b style="font-size:24px">${fmtT(Date.now() - w.start)}</b></div></div>
    <div class="field"><label>Buổi này cảm thấy thế nào? (để app biết khi nào cần bớt volume)</label><div class="chips">${[[6, 'Nhẹ nhàng'], [8, 'Vừa sức'], [9.5, 'Rất nặng']].map(([v, t]) => `<button class="chip ${U.rpe === v ? 'on' : ''}" data-a="rpe" data-v="${v}">${t}</button>`).join('')}</div></div>
    ${sets < tot ? `<div class="small mut" style="margin-bottom:12px">Còn ${tot - sets} set chưa tích. Chúng sẽ không được tính.</div>` : ''}
    <button class="btn full" data-a="finishOk">Lưu buổi tập</button><button class="btn ghost full" style="margin-top:10px" data-a="close">Quay lại tập tiếp</button>`;
}
function finishWorkout() {
  const k = S.active, w = workoutOn(k), day = dayById(w.dayId), prs = [];
  for (const def of day.ex) {
    const x = w.ex[def.id]; if (!x) continue;
    let best = 0; for (const s of x.sets) if (s.done && s.reps && (def.type === 'w' || def.type === 'bw')) best = Math.max(best, e1rm(totalLoad(def, s.kg, w.bw), s.reps));
    const prev = e1rmSeries(def).filter(p => p.k < k).reduce((m, p) => Math.max(m, p.v), 0);
    if (best && prev && best > prev * 1.001) prs.push(def.name.replace(/ \(.*\)/, ''));
    x.sets = x.sets.filter(s => s.done || false);
    if (!x.sets.length && !x.note) delete w.ex[def.id];
  }
  w.end = Date.now(); w.rpe = U.rpe; w.prs = prs; delete w.reopened; S.active = null; save();
  U.session = false; U.sheet = null; U.rest = null; render();
  toast(prs.length ? `Xong buổi tập. Kỷ lục mới: ${prs.join(', ')}` : 'Đã lưu buổi tập');
}

/* =============== SHEET =============== */
function sheetHTML() {
  const s = U.sheet; if (!s) return '';
  let inner = '';
  const P = S.profile, k = U.date;
  switch (s.type) {
    case 'weight': inner = `<h2>Cân nặng</h2><div class="field"><label>Cân nặng hôm nay (kg)</label><input class="inp" id="f_w" inputmode="decimal" value="${weightOn(today()) || bodyWeight()}" autofocus></div><button class="btn full" data-a="weightOk">Lưu</button>`; break;
    case 'sleep': inner = `<h2>Giấc ngủ</h2><div class="field"><label>Giờ ngủ đêm qua</label><input class="inp" id="f_s" inputmode="decimal" value="${L(today()).sleep == null ? '' : L(today()).sleep}" placeholder="7.5"></div><button class="btn full" data-a="sleepOk">Lưu</button>`; break;
    case 'cardio': inner = `<h2>Thêm hoạt động</h2><div class="chips" style="margin-bottom:14px">${CARDIO.map((c, i) => `<button class="chip ${s.pick === c ? 'on' : ''}" data-a="cardioPick" data-v="${esc(c)}">${c}</button>`).join('')}</div>
      <div class="field"><label>Thời gian (phút)</label><input class="inp" id="f_m" inputmode="numeric" placeholder="30"></div><button class="btn full" data-a="cardioOk" ${s.pick ? '' : 'disabled'}>Thêm</button>
      ${L(today()).cardio.length ? `<h2>Hôm nay</h2><div class="list">${L(today()).cardio.map((c, i) => `<div class="it"><b class="grow">${esc(c.name)}</b><span>${c.min} phút</span><button class="lnk" data-a="cardioDel" data-v="${i}" style="color:var(--bad)">${ic('trash')}</button></div>`).join('')}</div>` : ''}`; break;
    case 'finish': inner = finishSheet(); break;
    case 'preview': inner = previewSheet(s.id); break;
    case 'editDay': inner = editDaySheet(s.id); break;
    case 'editEx': inner = editExSheet(s); break;
    case 'log': inner = logSheet(s.date); break;
    case 'exHist': inner = exHistSheet(s); break;
    case 'addFood': inner = addFoodSheet(s); break;
    case 'editFood': { const e = L(k).food[s.i], f = e && food(e.foodId); if (!f) { U.sheet = null; return ''; }
      inner = `<h2>${esc(f.name)}</h2>${gramField(f, U.sheet.g || e.g, `Khối lượng (g)${f.state ? ` · tính theo cân ${esc(f.state)}` : ''}`)}<div id="prev" class="small mut" style="margin-bottom:12px">${foodPrev(f, U.sheet.g || e.g)}</div>
      <div class="field"><label>Bữa</label><div class="chips">${MEALS.map(m => `<button class="chip ${(s.meal || e.meal) === m ? 'on' : ''}" data-a="editMeal" data-v="${m}">${m}</button>`).join('')}</div></div>
      <div class="row"><button class="btn bad" data-a="foodDel">Xóa</button><button class="btn grow" data-a="foodEditOk">Lưu</button></div>`; break; }
    case 'newFood': inner = `<h2>Món mới</h2><div class="field"><label>Tên món</label><input class="inp" id="n_name" placeholder="Ví dụ: Bún bò"></div><div class="field"><label>Trạng thái khi cân</label><div class="chips">${['sống', 'chín', ''].map(v => `<button class="chip ${s.state === v ? 'on' : ''}" data-a="newState" data-v="${v}">${v || 'không áp dụng'}</button>`).join('')}</div></div>
      <div class="small mut" style="margin-bottom:8px">Giá trị trên 100 g</div><div class="grid2"><div class="field"><label>Calo (kcal)</label><input class="inp" id="n_k" inputmode="decimal"></div><div class="field"><label>Đạm (g)</label><input class="inp" id="n_p" inputmode="decimal"></div><div class="field"><label>Tinh bột (g)</label><input class="inp" id="n_c" inputmode="decimal"></div><div class="field"><label>Béo (g)</label><input class="inp" id="n_f" inputmode="decimal"></div></div><button class="btn full" data-a="newFoodOk">Lưu món</button>`; break;
    case 'micro': { const ms = microSummary(k); const groups = ['Khoáng chất', 'Vitamin']; inner = `<h2>Vi chất trong ngày</h2><div class="small mut" style="margin-bottom:12px">Mức tham chiếu cho nam trưởng thành. Chỉ tính các món đã có dữ liệu vi chất (${ms.t.withMicro}/${ms.t.withMicro + ms.t.noMicro} món).</div>${groups.map(g => `<h3 style="margin:14px 0 8px">${g}</h3>${ms.rows.filter(x => x.m.g === g).map(microRow).join('')}`).join('')}${microNotes(k)}`; break; }
    case 'checkin': inner = checkinSheet(); break;
    case 'pace': inner = `<h2>Tốc độ giảm cân</h2><div class="small mut" style="margin-bottom:12px">Tính theo % cân nặng mỗi tuần. Chậm hơn thì giữ cơ tốt hơn và dễ theo hơn.</div><div class="col">${[[0.4, 'Chậm', 'Dễ duy trì, giữ cơ tốt nhất'], [0.6, 'Vừa', 'Cân bằng, phù hợp phần lớn người tập'], [0.9, 'Nhanh', 'Thiếu calo nhiều, dễ mệt và tụt sức mạnh']].map(([v, n, d]) => `<button class="card tap" style="margin:0;text-align:left;${P.ratePct === v ? 'border-color:var(--acc)' : ''}" data-a="paceSet" data-v="${v}"><b>${n} · ${v}%/tuần</b> <span class="small mut">≈ ${fmt(bodyWeight() * v / 100, 2)} kg</span><div class="small mut">${d}</div></button>`).join('')}</div>`; break;
    case 'settings': inner = settingsSheet(); break;
    case 'onboard': inner = onboardSheet(); break;
  }
  const noClose = s.type === 'onboard';
  return `<div class="sheetbg" data-a="${noClose ? '' : 'bg'}"><div class="sheet ${s.full ? 'full' : ''}" data-stop="1"><div class="grab"></div>${inner}</div></div>`;
}
const foodPrev = (f, g) => { const m = (num(g) || 0) / 100, p = f.per100; return `${fmt(p.kcal * m)} kcal · đạm ${fmt(p.p * m, 1)} g · tinh bột ${fmt(p.c * m, 1)} g · béo ${fmt(p.f * m, 1)} g`; };
function recentFoods() {
  const seen = [], ks = Object.keys(S.logs).sort().reverse();
  for (const k of ks) for (const e of S.logs[k].food.slice().reverse()) { if (!seen.find(x => x.foodId === e.foodId) && food(e.foodId)) seen.push(e); if (seen.length >= 8) return seen; }
  return seen;
}
function addFoodSheet(s) {
  const meal = s.meal || MEALS[0];
  if (s.pick) {
    const f = food(s.pick), g = s.g || 100;
    return `<div class="row" style="margin-bottom:8px"><button class="back" data-a="foodBack">${ic('l')}</button><h2 style="margin:0">${esc(f.name)}</h2></div>
    ${gramField(f, g, `Khối lượng (g)${f.state ? ` · cân ${esc(f.state)}` : ''}`)}<div id="prev" class="small mut" style="margin-bottom:12px">${foodPrev(f, g)}</div>
    <div class="field"><label>Bữa</label><div class="chips">${MEALS.map(m => `<button class="chip ${meal === m ? 'on' : ''}" data-a="foodMeal" data-v="${m}">${m}</button>`).join('')}</div></div><button class="btn full" data-a="foodAddOk">Thêm vào ${meal.toLowerCase()}</button>`;
  }
  const q = (s.q || '').toLowerCase().trim(), list = allFoods().filter(f => !q || f.name.toLowerCase().includes(q)), rec = recentFoods();
  const inMeal = L(U.date).food.map((e, idx) => ({ e, idx })).filter(x => x.e.meal === meal && food(x.e.foodId));
  const have = inMeal.length ? `<div class="have"><div class="row sp small"><b>Đã có trong bữa ${meal.toLowerCase()} · ${fmt(mealTotals(U.date, meal).kcal)} kcal</b><button class="lnk small" data-a="close">Xong</button></div>${inMeal.map(({ e, idx }) => `<div class="frow"><span class="grow ellip">${esc(shortName(food(e.foodId)))}</span><span class="mut small">${e.g} g</span><button class="del" data-a="itemDel" data-v="${idx}" aria-label="Bỏ món">${ic('x')}</button></div>`).join('')}</div>` : '';
  return `<h2>Thêm món · ${meal}</h2>${have}<input class="inp" id="f_q" placeholder="Tìm món: cơm, trứng, ức gà…" value="${esc(s.q || '')}" data-i="foodSearch" autocomplete="off">
    <div class="chips" style="margin:12px 0">${MEALS.map(m => `<button class="chip ${meal === m ? 'on' : ''}" data-a="foodMeal" data-v="${m}">${m}</button>`).join('')}</div>
    ${!q && rec.length ? `<div class="small mut" style="margin-bottom:6px">Gần đây</div><div class="chips" style="margin-bottom:10px">${rec.map(e => `<button class="chip" data-a="foodPick" data-v="${e.foodId}" data-g="${e.g}">${esc(food(e.foodId).name.replace(/ \(.*\)/, ''))} · ${e.g}g</button>`).join('')}</div>` : ''}
    <div class="list" id="foodlist">${foodListHTML(list)}</div>
    <button class="btn ghost full" style="margin-top:14px" data-a="sheet" data-v="newFood">${ic('plus')} Tạo món mới</button>`;
}
const foodListHTML = list => list.length ? list.map(f => `<div class="it" data-a="foodPick" data-v="${f.id}"><div class="foodimg">${({ 'Tinh bột': '🍚', 'Đạm': '🍗', 'Rau củ': '🥬', 'Trái cây': '🍍', 'Sữa & chế phẩm': '🥛', 'Chất béo & hạt': '🧈' })[f.group] || '🍽️'}</div><div class="grow"><b class="ellip" style="display:block">${esc(f.name)}</b><div class="small mut">${fmt(f.per100.kcal)} kcal · ${fmt(f.per100.p, 1)}g đạm /100g${f.micro || f.skipMicro ? '' : ' · chưa có vi chất'}</div></div><button class="add" data-a="quickAdd" data-v="${f.id}" aria-label="Thêm nhanh">${ic('plus')}</button></div>`).join('') : '<div class="empty">Không thấy món này. Tạo món mới bên dưới.</div>';
function checkinSheet() {
  const c = computeCheckin(), P = S.profile;
  if (!c.ok) return `<h2>Check-in tuần</h2><div class="small mut" style="margin-bottom:12px">Chưa đủ dữ liệu để điều chỉnh kế hoạch. Cần:</div>${c.need.map(n => `<div class="todo"><div class="ck"></div><div class="grow">${n}</div></div>`).join('')}<div class="small mut" style="margin-top:14px">Trong lúc chờ, kế hoạch giữ nguyên: ${fmt(P.kcal)} kcal, đạm ${P.protein} g.</div>`;
  const d = c.kcalAfter - c.kcalBefore;
  return `<h2>Check-in tuần</h2>
    <div class="grid2" style="margin-bottom:12px"><div class="card" style="margin:0"><div class="small mut">Tốc độ thực tế</div><b style="font-size:20px">${c.act > 0 ? '+' : ''}${fmt(c.act, 2)}%</b><div class="tiny mut">mục tiêu ${fmt(c.target, 2)}%/tuần</div></div><div class="card" style="margin:0"><div class="small mut">Calo ăn trung bình</div><b style="font-size:20px">${fmt(c.intake)}</b><div class="tiny mut">${c.logged} ngày ghi đủ</div></div></div>
    ${c.notes.map(n => `<div class="sug">${esc(n)}</div>`).join('')}
    <div class="card" style="margin:12px 0"><div class="lab">Kế hoạch mới</div>
      <div class="row sp" style="margin-top:8px"><span>Calo</span><b>${fmt(c.kcalBefore)} → ${fmt(c.kcalAfter)} ${d ? `<span class="pill ${d > 0 ? 'ok' : 'warn'}">${d > 0 ? '+' : ''}${d}</span>` : ''}</b></div>
      <div class="row sp"><span>Đạm / Tinh bột / Béo</span><b>${c.macros.p} / ${c.macros.c} / ${c.macros.f} g</b></div>
      <div class="row sp"><span>Đi bộ</span><b>${c.walkBefore} → ${c.walkAfter} phút/ngày</b></div></div>
    <div class="small mut" style="margin-bottom:12px">Đạm tính theo cân nặng trung bình mới ${fmt(c.bw, 1)} kg. Gợi ý tạ và số set từng bài sẽ tự cập nhật ở mỗi buổi tập.</div>
    <button class="btn full" data-a="checkinApply">Áp dụng kế hoạch mới</button><button class="btn ghost full" style="margin-top:10px" data-a="checkinKeep">Giữ nguyên tuần này</button>`;
}
function settingsSheet() {
  const P = S.profile;
  return `<h2>Cài đặt</h2><div class="grid2"><div class="field"><label>Calo mục tiêu</label><input class="inp" id="s_k" inputmode="numeric" value="${P.kcal}"></div><div class="field"><label>Đạm (g)</label><input class="inp" id="s_p" inputmode="numeric" value="${P.protein}"></div><div class="field"><label>Tinh bột (g)</label><input class="inp" id="s_c" inputmode="numeric" value="${P.carb}"></div><div class="field"><label>Béo (g)</label><input class="inp" id="s_f" inputmode="numeric" value="${P.fat}"></div></div>
    <div class="field"><label>Tên hiển thị</label><input class="inp" id="s_n" value="${esc(P.name || '')}"></div>
    <div class="field"><label>Mục tiêu đi bộ (phút/ngày)</label><input class="inp" id="s_w" inputmode="numeric" value="${P.walk}"></div>
    <button class="btn full" data-a="settingsSave">Lưu</button>
    <h2>Dữ liệu</h2><div class="small mut" style="margin-bottom:10px">Dữ liệu lưu trên máy này. Hãy sao lưu thường xuyên.</div>
    <div class="col"><button class="btn ghost" data-a="backup">Sao lưu ra file</button><label class="btn ghost" style="cursor:pointer">Khôi phục từ file<input type="file" accept="application/json" id="f_restore" hidden></label><button class="btn bad" data-a="wipe">Xóa toàn bộ dữ liệu</button></div>`;
}
function onboardSheet() {
  return `<h2>Chào mừng</h2><div class="small mut" style="margin-bottom:14px">Vài thông tin để app tính kế hoạch ban đầu. Bạn sửa lại được sau.</div>
  <div class="field"><label>Tên (không bắt buộc)</label><input class="inp" id="o_n"></div>
  <div class="grid2"><div class="field"><label>Cân nặng hôm nay (kg)</label><input class="inp" id="o_w" inputmode="decimal" placeholder="ví dụ 80"></div><div class="field"><label>Calo mục tiêu / ngày</label><input class="inp" id="o_k" inputmode="numeric" placeholder="ví dụ 2000"></div></div>
  <div class="field"><label>Tốc độ giảm cân</label><div class="chips">${[[0.4, 'Chậm 0,4%'], [0.6, 'Vừa 0,6%'], [0.9, 'Nhanh 0,9%']].map(([v, t]) => `<button class="chip ${(U.ob || 0.6) === v ? 'on' : ''}" data-a="obRate" data-v="${v}">${t}</button>`).join('')}</div></div>
  <div class="field"><label>Giới tính (để đặt mức calo tối thiểu an toàn)</label><div class="chips">${[['m', 'Nam'], ['f', 'Nữ']].map(([v, t]) => `<button class="chip ${(U.obs || 'm') === v ? 'on' : ''}" data-a="obSex" data-v="${v}">${t}</button>`).join('')}</div></div>
  <button class="btn full" data-a="onboardOk">Bắt đầu</button>`;
}

/* =============== BÀI HỌC (full screen) =============== */
function lessonHTML() {
  const l = U.lesson; if (!l) return '';
  const def = LESSONS.find(x => x.id === l.id), sl = def.slides[l.i], last = l.i === def.slides.length - 1;
  let body;
  if (sl.t === 'quiz') body = `<h1 style="font-size:26px">${esc(sl.q)}</h1>${sl.o.map((o, i) => `<button class="opt ${l.sel == null ? '' : i === sl.a ? 'right' : i === l.sel ? 'wrong' : ''}" data-a="quizPick" data-v="${i}">${esc(o)}</button>`).join('')}${l.sel != null ? `<p style="font-size:16px">${esc(sl.why)}</p>` : ''}`;
  else body = `<h1>${esc(sl.h)}</h1><p>${esc(sl.b)}</p>`;
  const can = sl.t !== 'quiz' || l.sel != null;
  return `<div class="lesson"><div class="row"><button class="back" data-a="lessonClose">${ic('x')}</button><div class="pg"><i style="width:${(l.i + 1) / def.slides.length * 100}%"></i></div></div><div class="body">${body}</div><button class="btn full" data-a="lessonNext" ${can ? '' : 'disabled'}>${last ? 'Hoàn thành' : 'Tiếp tục'}</button></div>`;
}

/* =============== RENDER =============== */
function renderMini() {
  const m = $('#mini');
  if (S.active && !U.session && S.profile) { const w = workoutOn(S.active), day = w && dayById(w.dayId); if (!w) { S.active = null; m.hidden = true; return; }
    m.hidden = false; m.innerHTML = `<div class="tt"><b>${w.reopened ? 'Đang sửa' : 'Đang tập'} · <span id="miniT">${fmtT(Date.now() - w.start)}</span></b><span class="small mut">${esc(w.name || (day && day.name) || '')}${U.rest ? ' · <span id="miniR"></span>' : ''}</span></div>${w.reopened ? '' : `<button class="del" data-a="discardWk" aria-label="Hủy buổi tập">${ic('trash')}</button>`}<button class="btn ghost sm" data-a="openSession">Quay lại</button>`;
  } else m.hidden = true;
}
function render() {
  const v = $('#view'), st = v.scrollTop, ly = $('#layer');
  const bd = $('.overlay .bd', ly), bs = bd ? bd.scrollTop : 0, sh = $('.sheet', ly), shKey = U.sheet ? U.sheet.type : '';
  const shs = sh && shKey === U._lastSheet ? sh.scrollTop : 0; U._lastSheet = shKey;
  if (!S.profile) { v.innerHTML = ''; $('#nav').innerHTML = ''; $('#mini').hidden = true; U.sheet = { type: 'onboard' }; ly.innerHTML = sheetHTML(); return; }
  v.innerHTML = VIEWS[U.tab]();
  if (U.tab !== U._lastTab) { v.scrollTop = 0; U._lastTab = U.tab; } else v.scrollTop = st;
  $('#nav').innerHTML = TABS.map(([id, i, n]) => `<button class="${U.tab === id ? 'on' : ''}" data-a="tab" data-v="${id}">${ic(i)}<span>${n}</span></button>`).join('');
  renderMini();
  S.rest = U.rest; save(); keepAwake(U.session && !!S.active);
  ly.innerHTML = (U.session && S.active ? sessionHTML() : '') + lessonHTML() + sheetHTML() + restHTML();
  const nbd = $('.overlay .bd', ly); if (nbd) nbd.scrollTop = bs;
  const nsh = $('.sheet', ly); if (nsh) nsh.scrollTop = shs;
}

/* =============== SỰ KIỆN =============== */
const ACT = {
  '': () => { },
  tab: t => { U.tab = t.dataset.v; U.date = today(); U.sg = null; U.sgi = 0; render(); },
  sheet: t => { const v = t.dataset.v; U.sheet = { type: v }; if (v === 'addFood') U.sheet.meal = t.dataset.m || MEALS[0]; if (v === 'editFood') U.sheet.i = +t.dataset.i; if (v === 'newFood') U.sheet.state = 'chín'; render(); },
  close: () => { U.sheet = null; render(); },
  bg: (t, e) => { if (e.target === t) { U.sheet = null; render(); } },
  dayShift: t => { const n = addDays(U.date, +t.dataset.v); if (n <= today()) U.date = n; render(); },
  lesson: t => { U.lesson = { id: t.dataset.v, i: 0, sel: null }; render(); },
  lessonClose: () => { U.lesson = null; render(); },
  quizPick: t => { if (U.lesson.sel == null) { U.lesson.sel = +t.dataset.v; render(); } },
  lessonNext: () => { const def = LESSONS.find(x => x.id === U.lesson.id); if (U.lesson.i >= def.slides.length - 1) { S.lessons[def.id] = true; save(); U.lesson = null; toast('Hoàn thành bài học'); } else { U.lesson.i++; U.lesson.sel = null; } render(); },
  sprintNew: () => { S.profile.sprintStart = today(); S.profile.startW20 = bodyWeight(); save(); render(); },
  /* tập */
  startW: t => startWorkout(t.dataset.v),
  preview: t => { U.sheet = { type: 'preview', id: t.dataset.v }; render(); },
  openSession: () => { U.sheet = null; U.session = true; render(); },
  minimize: () => { U.session = false; render(); },
  discardWk: () => { if (confirm('Hủy buổi tập đang làm? Dữ liệu buổi này sẽ mất.')) { const w = workoutOn(S.active); if (w && !w.end) L(S.active).workout = null; S.active = null; U.session = false; U.rest = null; save(); render(); } },
  setDone: t => {
    unlockAudio();
    const w = workoutOn(S.active), def = allDefs().find(d => d.id === t.dataset.ex), s = w.ex[def.id].sets[+t.dataset.s];
    if (!s.done) {
      const need = def.type === 'time' ? s.sec : s.reps;
      if (!need) { toast(def.type === 'time' ? 'Nhập số giây trước khi tích' : 'Nhập số reps trước khi tích'); return; }
      if ((def.type === 'w') && (s.kg == null || s.kg === '')) { toast('Nhập mức tạ trước khi tích'); return; }
      closeRest();
      s.done = true; U.rest = { from: Date.now(), end: Date.now() + def.rest * 1000, ex: def.id, s: +t.dataset.s };
    } else { s.done = false; delete s.rest; if (U.rest && U.rest.ex === def.id && U.rest.s === +t.dataset.s) U.rest = null; }
    save(); render(); if (s.done) showNextSet(def.id);
  },
  addSet: t => { const w = workoutOn(S.active), x = w.ex[t.dataset.ex], l = x.sets[x.sets.length - 1] || { kg: null, reps: null, sec: null }; x.sets.push({ kg: l.kg, reps: l.reps, sec: l.sec, done: false }); save(); render(); },
  delSet: t => { const x = workoutOn(S.active).ex[t.dataset.ex]; if (x.sets.length > 1) x.sets.pop(); save(); render(); },
  rpe: t => { U.rpe = +t.dataset.v; render(); },
  finishOk: () => { U.rest = null; finishWorkout(); },
  restAdd: t => { if (U.rest) { U.rest.end += +t.dataset.v * 1000; render(); } },
  restSkip: () => { const ex = U.rest && U.rest.ex; closeRest(); render(); if (ex) showNextSet(ex); },
  /* ghi nhận */
  weightOk: () => { const v = num($('#f_w').value); if (!v || v < 30 || v > 250) return toast('Cân nặng chưa hợp lệ'); setWeight(today(), v); save(); U.sheet = null; render(); toast(`Đã ghi ${fmt(v, 1)} kg`); },
  sleepOk: () => { const v = num($('#f_s').value); if (v == null || v < 0 || v > 24) return toast('Giờ ngủ chưa hợp lệ'); L(today()).sleep = v; save(); U.sheet = null; render(); },
  cardioPick: t => { U.sheet.pick = t.dataset.v; render(); },
  cardioOk: () => { const m = num($('#f_m').value); if (!m || m <= 0) return toast('Nhập số phút'); L(today()).cardio.push({ name: U.sheet.pick, min: Math.round(m) }); save(); U.sheet = { type: 'cardio' }; render(); toast('Đã thêm hoạt động'); },
  cardioDel: t => { L(today()).cardio.splice(+t.dataset.v, 1); save(); render(); },
  /* ăn uống */
  foodMeal: t => { U.sheet.meal = t.dataset.v; keepGrams(); render(); },
  foodPick: t => { U.sheet.pick = t.dataset.v; U.sheet.g = t.dataset.g ? +t.dataset.g : lastGrams(t.dataset.v); render(); },
  foodBack: () => { U.sheet.pick = null; render(); },
  foodAddOk: () => { const g = num($('#f_g').value); if (!g || g <= 0) return toast('Nhập khối lượng'); L(U.date).food.push({ meal: U.sheet.meal, foodId: U.sheet.pick, g }); U.sg = null; save(); U.sheet = { type: 'addFood', meal: U.sheet.meal }; render(); toast('Đã thêm món'); },
  editMeal: t => { U.sheet.meal = t.dataset.v; const g = $('#f_g'); if (g) U.sheet.g = g.value; render(); },
  foodEditOk: () => { const e = L(U.date).food[U.sheet.i], g = num($('#f_g').value); if (!g || g <= 0) return toast('Nhập khối lượng'); e.g = g; if (U.sheet.meal) e.meal = U.sheet.meal; save(); U.sheet = null; render(); },
  foodDel: () => { L(U.date).food.splice(U.sheet.i, 1); U.sg = null; save(); U.sheet = null; render(); },
  newState: t => { U.sheet.state = t.dataset.v; const keep = ['n_name', 'n_k', 'n_p', 'n_c', 'n_f'].map(id => $('#' + id).value); U.sheet.keep = keep; render(); ['n_name', 'n_k', 'n_p', 'n_c', 'n_f'].forEach((id, i) => $('#' + id).value = keep[i]); },
  newFoodOk: () => { const name = $('#n_name').value.trim(), kc = num($('#n_k').value), p = num($('#n_p').value) || 0, c = num($('#n_c').value) || 0, f = num($('#n_f').value) || 0; if (!name || kc == null) return toast('Cần tên món và calo trên 100 g'); const id = 'c' + Date.now(); S.custom.push({ id, name, state: U.sheet.state, group: 'Khác', per100: { kcal: kc, p, c, f, fiber: 0 }, micro: null }); save(); U.sheet = { type: 'addFood', meal: MEALS[0], pick: id, g: 100 }; render(); },
  sgNext: () => { U.sgi = (U.sgi || 0) + 1; render(); },
  sgOne: t => addFromSuggest([{ foodId: t.dataset.v, g: +t.dataset.g }]),
  sgAll: () => { const sg = U.sg && U.sg.date === U.date ? U.sg : suggestMeals(U.date); addFromSuggest(sg.list[(U.sgi || 0) % sg.list.length].items); },
  quickAdd: t => { const id = t.dataset.v, g = lastGrams(id); L(U.date).food.push({ meal: U.sheet.meal || MEALS[0], foodId: id, g }); U.sg = null; save(); render(); toast(`Đã thêm ${g} g ${shortName(food(id))}`); },
  itemDel: t => { L(U.date).food.splice(+t.dataset.v, 1); U.sg = null; save(); render(); },
  gramStep: t => setGrams(Math.max(0, (num($('#f_g').value) || 0) + +t.dataset.v)),
  gramSet: t => setGrams(+t.dataset.v),
  /* kế hoạch */
  checkinApply: () => { const c = computeCheckin(); if (c.ok) { applyCheckin(c); U.sheet = null; render(); toast('Đã cập nhật kế hoạch'); } },
  checkinKeep: () => { const c = computeCheckin(); if (c.ok) { S.checkins.push({ d: c.d, err: c.err, act: c.act, kcalBefore: c.kcalBefore, kcalAfter: c.kcalBefore, walk: S.profile.walk, notes: ['Giữ nguyên kế hoạch tuần này.'] }); save(); } U.sheet = null; render(); },
  paceSet: t => { S.profile.ratePct = +t.dataset.v; save(); U.sheet = null; render(); toast('Đã đổi tốc độ'); },
  settingsSave: () => { const P = S.profile, v = id => num($(id).value); P.kcal = v('#s_k') || P.kcal; P.protein = v('#s_p') || P.protein; P.carb = v('#s_c') || P.carb; P.fat = v('#s_f') || P.fat; P.walk = v('#s_w') || P.walk; P.name = $('#s_n').value.trim(); save(); U.sheet = null; render(); toast('Đã lưu'); },
  backup: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `gymplan-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); },
  wipe: () => { if (confirm('Xóa toàn bộ dữ liệu trên máy này? Không thể hoàn tác.') && confirm('Chắc chắn xóa hết?')) { localStorage.removeItem(KEY); S = fresh(); U.sheet = null; render(); } },
  obRate: t => { U.ob = +t.dataset.v; keepOb(); render(); restoreOb(); }, obSex: t => { U.obs = t.dataset.v; keepOb(); render(); restoreOb(); },
  onboardOk: () => {
    const w = num($('#o_w').value), kc = num($('#o_k').value); if (!w || w < 30 || w > 250 || !kc || kc < 1000) return toast('Kiểm tra lại cân nặng và calo');
    const m = macrosFor(kc, w), k = today();
    S.profile = { name: $('#o_n').value.trim(), sex: U.obs || 'm', startWeight: w, startDate: k, sprintStart: k, startW20: w, ratePct: U.ob || 0.6, kcal: kc, protein: m.p, carb: m.c, fat: m.f, walk: 30 };
    setWeight(k, w); save(); U.sheet = null; render();
  },
};
Object.assign(ACT, TRAIN_ACT);
function lastGrams(id) { for (const k of Object.keys(S.logs).sort().reverse()) for (const e of S.logs[k].food.slice().reverse()) if (e.foodId === id) return e.g; return 100; }
function keepGrams() { const g = $('#f_g'); if (g) U.sheet.g = num(g.value) || U.sheet.g; }
function keepOb() { U.obv = ['o_n', 'o_w', 'o_k'].map(id => $('#' + id).value); }
function restoreOb() { ['o_n', 'o_w', 'o_k'].forEach((id, i) => { const el = $('#' + id); if (el && U.obv) el.value = U.obv[i]; }); }

document.addEventListener('click', e => {
  if (e.target.closest('[data-stop]') && !e.target.closest('[data-a]')) return;
  const t = e.target.closest('[data-a]'); if (!t) return;
  if (t.dataset.a === 'bg' && e.target !== t) return;
  const fn = ACT[t.dataset.a]; if (fn) fn(t, e);
});
document.addEventListener('input', e => {
  const t = e.target, i = t.dataset && t.dataset.i; if (!i) return;
  if (i === 'set') { const w = workoutOn(S.active); if (!w) return; const s = w.ex[t.dataset.ex].sets[+t.dataset.s]; s[t.dataset.f] = t.value === '' ? null : num(t.value); save(); }
  else if (i === 'note') { const w = workoutOn(S.active); if (!w) return; w.ex[t.dataset.ex].note = t.value; save(); }
  else if (i === 'exf') { U.sheet.d[t.dataset.f] = t.value; }
  else if (i === 'dayName') { if (!t.value.trim()) return; ensureProgram(); dayById(t.dataset.id).name = t.value.trim(); save(); }
  else if (i === 'foodSearch') { U.sheet.q = t.value; const q = t.value.toLowerCase().trim(); $('#foodlist').innerHTML = foodListHTML(allFoods().filter(f => !q || f.name.toLowerCase().includes(q))); }
  else if (i === 'foodPrev') { const f = food(t.dataset.id); $('#prev').textContent = foodPrev(f, t.value); }
});
document.addEventListener('change', e => {
  if (e.target.id !== 'f_restore') return;
  const f = e.target.files[0]; if (!f) return; const r = new FileReader();
  r.onload = () => { try { const d = JSON.parse(r.result); if (!d.v) throw 0; if (!confirm('Ghi đè dữ liệu hiện tại bằng file này?')) return; S = Object.assign(fresh(), d); save(); U.sheet = null; render(); toast('Đã khôi phục'); } catch (x) { toast('File không hợp lệ'); } };
  r.readAsText(f);
});

/* đồng hồ: phiên tập, nghỉ giữa set */
setInterval(() => {
  const w = S.active && workoutOn(S.active);
  if (w) { const a = $('#sessT'), b = $('#miniT'); if (a) a.textContent = fmtT(Date.now() - w.start); if (b) b.textContent = fmtT(Date.now() - w.start); }
  tickRest();
}, 500);

if (S.rest && activeWorkout()) U.rest = S.rest;
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { });
render();
