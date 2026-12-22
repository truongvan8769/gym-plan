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
  ${backupCard()}${sprintCard(sp)}
  ${next ? `<div class="card tap" data-a="lesson" data-v="${next.id}"><div class="row"><div class="ico v">${ic('book')}</div><div class="grow"><div class="lab" style="color:var(--vio)">Bài học tiếp theo · ${next.min} phút</div><b>${esc(next.title)}</b></div>${ic('r', 'mut')}</div></div>` : ''}`;
}
/* nhắc sao lưu mỗi 14 ngày; bấm "Để sau" thì 3 ngày nữa nhắc lại */
function backupCard() {
  const k = today(), n = diffDays(S.lastBackup || S.profile.startDate, k);
  if (n < 14 || (S.backupSnooze && S.backupSnooze > k)) return '';
  return `<div class="card" style="border-color:var(--warn)"><b>${S.lastBackup ? `Đã ${n} ngày chưa sao lưu` : 'Bạn chưa sao lưu lần nào'}</b><div class="small mut" style="margin:4px 0 12px">Dữ liệu chỉ nằm trên máy này. Mất máy hoặc xóa dữ liệu trình duyệt là mất hết.</div><div class="row"><button class="btn grow" data-a="backup">Sao lưu ngay</button><button class="btn ghost" data-a="backupLater">Để sau</button></div></div>`;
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
  const k = today(), wk = U.wk || 0, ws = addDays(weekStart(k), wk * 7);
  let rows = '';
  for (let i = 0; i < 7; i++) {
    const d = addDays(ws, i), dw = DOW[(i + 1) % 7], pd = programDay(d), isT = d === k, done = workoutDone(d), act = S.active === d;
    const wo = workoutOn(d), woName = wo && (wo.name || (dayById(wo.dayId) || {}).name);
    let card;
    if (done) card = `<div class="card tap ${isT ? 'hl' : ''}" data-a="log" data-v="${d}"><div class="dayhead"><div class="ico g">${ic('check')}</div><div class="grow"><b>${esc(woName || 'Buổi tập')}</b><div class="small mut">${dmy(d)} · đã ghi, bấm để xem hoặc sửa</div></div>${ic('r', 'mut')}</div></div>`;
    else if (d < k) card = `<div class="card"><div class="dayhead"><div class="ico">${ic(pd ? 'dumb' : 'moon')}</div><div class="grow"><b>${esc(pd ? pd.name : 'Ngày nghỉ')}</b><div class="small mut">${dmy(d)} · ${act ? 'đang ghi bù' : pd ? 'chưa ghi' : 'không có buổi'}</div></div><button class="btn ghost sm" data-a="${act ? 'openSession' : 'back'}" data-v="${d}">${act ? 'Ghi tiếp' : 'Ghi bù'}</button></div></div>`;
    else if (!pd) card = `<div class="card"><div class="dayhead"><div class="ico g">${ic('moon')}</div><b class="grow">Ngày nghỉ</b><button class="lnk small" data-a="addDay" data-v="${dowOf(d)}">+ Buổi tập</button></div>${isT ? addAct() : ''}</div>`;
    else if (isT) card = `<div class="card hl"><div class="small mut">${dmy(d)}</div><h2 style="margin:2px 0">${esc(pd.name)}</h2><div class="small mut">${esc(pd.tag)} · ${pd.ex.length} bài · ${estMinutes(pd)} phút · <button class="lnk" data-a="preview" data-v="${pd.id}">Xem trước</button></div>
      <button class="btn full" style="margin-top:14px" data-a="${act ? 'openSession' : 'startW'}" data-v="${pd.id}">${ic('play')} ${act ? 'Tiếp tục buổi tập' : 'Bắt đầu buổi tập'}</button>${addAct()}</div>`;
    else card = `<div class="card tap" data-a="preview" data-v="${pd.id}"><div class="dayhead"><div class="ico">${ic('dumb')}</div><div class="grow"><b>${esc(pd.name)}</b><div class="small mut">${esc(pd.tag)} · ${dmy(d)}</div></div>${ic('r', 'mut')}</div></div>`;
    rows += `<div class="dayrow"><div class="dw ${isT ? 'now' : ''}">${dw}</div>${card}</div>`;
  }
  return topbar('Tập luyện', `${PROGRAM.name} · ${PROGRAM.sub}`) + `<div class="row sp wknav"><button class="back" data-a="weekShift" data-v="-1" aria-label="Tuần trước">${ic('l')}</button><h2 style="margin:0">${wk ? `Tuần ${dmy(ws)} – ${dmy(addDays(ws, 6))}` : 'Lịch tuần này'}</h2><button class="back" data-a="weekShift" data-v="1" aria-label="Tuần sau" ${wk ? '' : 'disabled style="opacity:.3"'}>${ic('r')}</button></div>${rows}`;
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
      ${items.length ? items.map(({ e, idx }) => { const f = food(e.foodId); if (!f) return ''; return `<div class="todo" style="padding:10px 0" data-a="sheet" data-v="editFood" data-i="${idx}"><div class="grow"><b class="ellip" style="display:block">${esc(f.name)}</b><div class="small mut">${f.state ? esc(f.state) + ' · ' : ''}${fmt(f.per100.kcal * e.g / 100)} kcal</div></div><b>${amt(f, e.g)}</b></div>`; }).join('') : `<div class="small mut" style="margin-top:4px">Chưa ăn</div>`}</div>`;
  }
  const ms = microSummary(k);
  const micro = t.withMicro + t.noMicro ?`<div class="card"><div class="row sp"><div class="lab">Vi chất</div><button class="lnk small" data-a="sheet" data-v="micro">Đủ 22 vi chất ›</button></div>
    ${t.withMicro ? `<div class="big" style="font-size:26px;margin:6px 0 10px">${ms.ok}<span class="mut" style="font-size:16px"> / 22 đạt</span></div>${ms.rows.slice(0, 6).map(microRow).join('')}` : ''}
    ${t.noMicro || t.partial ? `<div class="small" style="color:var(--warn)">● Thiếu dữ liệu vi chất${t.noMicro ? `: ${t.noMicro} món chưa có số liệu` : ''}${t.partial ? `${t.noMicro ? ',' : ':'} ${t.partial} món chỉ có một phần` : ''}</div>` : ''}</div>` : '';
  return `<div class="top"><button class="back" data-a="dayShift" data-v="-1">${ic('l')}</button><div class="t" style="text-align:center"><b>${isT ? 'Hôm nay' : DOW_FULL[dowOf(k)]}, ${dmy(k)}</b></div><button class="back" data-a="dayShift" data-v="1" ${isT ? 'disabled style="opacity:.3"' : ''}>${ic('r')}</button></div>
  <div class="card hl"><div class="small mut">${L(k).food.length} món trong ngày</div><div class="row" style="align-items:baseline"><span class="big">${fmt(t.kcal)}</span><span class="mut">/ ${fmt(P.kcal)} kcal</span><b style="margin-left:auto;color:var(--acc)">${pct}%</b></div>${bar(pct, pct > 105 ? 'warn' : '')}
    <div class="macros">${mac('Đạm', t.p, P.protein)}${mac('Tinh bột', t.c, P.carb)}${mac('Chất béo', t.f, P.fat)}</div>
    <div class="small mut" style="margin-top:12px">${left >= 0 ? `Còn ${fmt(left)} kcal` : `Vượt ${fmt(-left)} kcal`}${t.fiber ? ` · chất xơ ${fmt(t.fiber)} g` : ''}</div>${closeDayHTML(k, t)}</div>
  <button class="inp row" style="color:var(--mut);margin-bottom:6px;text-align:left" data-a="sheet" data-v="addFood" data-m="${sg.meal || MEALS[0]}">${ic('plus')} Tìm hoặc thêm món…</button>
  ${sgHTML}<h2>Các bữa</h2>${meals}${micro}`;
}
/* ngày ăn ít thật thì tự xác nhận là đã ghi hết, để chuỗi ngày và calo trung bình không bị sai */
function closeDayHTML(k, t) {
  const l = L(k); if (!l.food.length) return '';
  if (l.closed) return `<div class="row sp small" style="margin-top:10px"><span style="color:var(--ok)">✓ Bạn đã xác nhận ghi hết ngày này</span><button class="lnk small" data-a="dayClose">Bỏ</button></div>`;
  if (fullDay(k)) return `<div class="small" style="margin-top:10px;color:var(--ok)">✓ Tính là ghi đủ ngày</div>`;
  return `<button class="btn ghost sm full" style="margin-top:12px" data-a="dayClose">${k === today() ? 'Hôm nay ăn xong rồi, đã ghi hết' : 'Ngày này đã ghi hết'}</button>`;
}
/* "1 tô" thay cho "705 g" khi khớp khẩu phần */
const amt = (f, g) => { const u = (f.units || []).find(x => x[0] === g); return u ? u[1] : `${numVi(g)} g`; };
/* báo mốc một lần khi vừa ghi đủ ngày ăn */
function foodCheer(msg) {
  const l = L(U.date);
  if (!l.fullCheer && fullDay(U.date)) { l.fullCheer = true; save(); cheer('ex', 'Đã ghi đủ ngày ăn!'); } else cheer('add', msg);
}
const shortName = f => f.name.replace(/ \(.*\)/, '');
function suggestCard(sg) {
  const i = (U.sgi || 0) % sg.list.length, m = sg.list[i], added = sg.added || {};
  const left = m.items.filter(it => !added[it.foodId]).length;
  return `<div class="row sp" style="margin:18px 0 8px"><h2 style="margin:0">Gợi ý bữa ${sg.meal.toLowerCase()}</h2>${sg.list.length > 1 ? `<button class="lnk small" data-a="sgNext">Đổi món khác ${i + 1}/${sg.list.length}</button>` : ''}</div>
    <div class="small mut" style="margin-bottom:8px">Bạn còn khoảng ${fmt(sg.budget)} kcal cho bữa này. Bấm + để thêm riêng từng món.</div>
    <div class="card">${m.items.map(it => { const f = food(it.foodId), on = added[it.foodId];
      return `<div class="frow"><div class="grow"><b>${esc(shortName(f))}</b><div class="small mut">${amt(f, it.g)} · ${fmt(f.per100.kcal * it.g / 100)} kcal${f.group === 'Món Việt' ? ' (ước tính)' : ''}</div></div><button class="add ${on ? 'on' : ''}" data-a="sgOne" data-v="${it.foodId}" data-g="${it.g}" ${on ? 'disabled' : ''} aria-label="Thêm ${esc(shortName(f))}">${ic(on ? 'check' : 'plus')}</button></div>`; }).join('')}
      <div class="row sp small" style="margin:10px 0"><span class="mut">Cả bữa: ${fmt(m.kcal)} kcal · ${fmt(m.p)}g đạm</span><span class="pill ${m.fit >= 85 ? 'ok' : ''}">${m.fit}% hợp</span></div>
      ${left && m.items.length > 1 ? `<button class="btn ghost full sm" data-a="sgAll">Thêm cả ${left} món</button>` : ''}</div>`;
}
/* giữ nguyên thẻ gợi ý trong lúc thêm từng món */
function addFromSuggest(items) {
  const k = U.date;
  if (!U.sg || U.sg.date !== k) U.sg = Object.assign(suggestMeals(k), { date: k, added: {} });
  for (const it of items) if (!U.sg.added[it.foodId]) { L(k).food.push({ meal: U.sg.meal, foodId: it.foodId, g: it.g }); U.sg.added[it.foodId] = true; }
  save(); render();
  foodCheer(items.length > 1 ? `Đã thêm vào bữa ${U.sg.meal.toLowerCase()}` : `Đã thêm ${shortName(food(items[0].foodId))} vào bữa ${U.sg.meal.toLowerCase()}`);
}
/* ô khối lượng có nút −/+ và mức chọn nhanh */
function gramField(f, g, label) {
  const un = f.units, one = un && un.length === 1 && un[0];
  const quick = f.group === 'Món Việt' && one ? [[Math.round(one[0] / 2), 'Nửa phần'], one, [Math.round(one[0] * 1.5), '1,5 phần'], [one[0] * 2, '2 phần']]
    : un ? un.concat(one ? [[one[0] * 2, 'x2'], [100, '100 g']] : []).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i)
      : f.id === 'trung' || f.id === 'trung_song' ? [[50, '1 quả'], [100, '2 quả'], [150, '3 quả']] : [50, 100, 150, 200, 250].map(v => [v, v + ' g']);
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
  return notes.length ? `<h3 style="margin:18px 0 8px">Ghi chú nguồn dữ liệu</h3>${notes.map(n => `<div class="small mut" style="margin-bottom:6px">${n}</div>`).join('')}<div class="tiny mut" style="margin-top:8px">Số liệu vi chất lấy từ USDA FoodData Central, Bảng thành phần thực phẩm Việt Nam và ASEAN (qua H1T MICRO).</div>` : '';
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
  const str = strengthDefs().map(def => { const s = e1rmSeries(def); if (!s.length) return ''; const last = s[s.length - 1], first = s[0], ch = (last.v / first.v - 1) * 100;
    return `<div class="mrow"><span class="nm">${esc(def.name.replace(/ \(.*\)/, ''))}${def.gone ? '<span class="tiny mut" style="display:block">đã bỏ khỏi lịch</span>' : ''}</span><span class="vv">e1RM ${fmt(last.v, 1)} kg · ${fmt(last.rel, 2)}× cân nặng${s.length > 1 ? ` · ${ch >= 0 ? '+' : ''}${fmt(ch, 1)}%` : ''}</span></div>`; }).join('');
  const ci = S.checkins.slice(-3).reverse().map(c => `<div class="todo" style="padding:10px 0"><div class="grow"><b>${dmy(c.d)}</b><div class="small mut">${c.notes[0] || ''}</div></div><span class="pill">${c.kcalBefore === c.kcalAfter ? 'giữ' : (c.kcalAfter > c.kcalBefore ? '+' : '') + (c.kcalAfter - c.kcalBefore) + ' kcal'}</span></div>`).join('');
  return topbar('Tiến độ', '') + `
  <div class="card hl"><div class="row sp"><div class="lab">Mục tiêu hiện tại</div><button class="lnk small" data-a="sheet" data-v="pace">Đổi ›</button></div><h2 style="margin:4px 0">Giảm mỡ</h2>
    <div>Tốc độ −${fmt(P.ratePct, 1)}%/tuần · khoảng ${fmt(cur * P.ratePct / 100, 2)} kg/tuần</div><div class="small mut" style="margin-top:8px">Bắt đầu ${dmy(P.startDate)} · ${fmt(P.startWeight, 1)} kg</div></div>
  <div class="card"><div class="row sp"><div class="row"><div class="ico">${ic('scale')}</div><div><div class="lab">Cân nặng <button class="lnk small" data-a="sheet" data-v="weight">Ghi, sửa ›</button></div><div class="big" style="font-size:28px">${fmt(cur, 1)} <span style="font-size:16px" class="mut">kg</span></div></div></div><div class="small mut" style="text-align:right">Xu hướng<br><b style="color:var(--text)">${rateTxt}</b></div></div>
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
function startWorkout(dayId, k = today()) {
  const back = k !== today(), day = dayById(dayId), L0 = L(k), cur = activeWorkout();
  if (!day.ex.length) return toast('Buổi này chưa có bài. Bấm Sửa để thêm.');
  if (cur) {
    if (S.active === k && cur.dayId === dayId) { U.sheet = null; U.session = true; render(); return; }
    if (!confirm('Đang ghi dở một buổi khác. Bỏ buổi đó và bắt đầu buổi này?')) return;
    if (cur.reopened) { cur.end = Date.now(); } else L(S.active).workout = null;
    S.active = null;
  }
  if (L0.workout && L0.workout.end) { if (!confirm((back ? `Ngày ${dmy(k)}` : 'Hôm nay') + ' bạn đã tập xong. Bắt đầu một buổi mới sẽ ghi đè buổi đã lưu. Tiếp tục?')) return; }
  const ex = {};
  day.ex.forEach((def, i) => { const sg = suggest(day, def, i, k); ex[def.id] = { sets: Array.from({ length: sg.sets }, () => ({ kg: sg.kg, reps: def.type === 'time' ? null : sg.reps, sec: def.type === 'time' ? sg.sec : null, done: false })), sug: { reason: sg.reason, tone: sg.tone }, name: def.name, type: def.type, main: !!def.main }; });
  L0.workout = { dayId, name: day.name, start: Date.now(), end: null, bw: bodyWeight(k), ex };
  if (back) L0.workout.back = true;
  S.active = k; save(); U.sheet = null; U.session = true; U.rest = null; U.cur = null; render();
}
function finishSheet() {
  const k = S.active, w = workoutOn(k), day = dayById(w.dayId);
  let sets = 0, vol = 0, tot = 0;
  for (const def of day.ex) { const x = w.ex[def.id]; if (!x) continue; tot += x.sets.length; for (const s of x.sets) if (s.done) { sets++; if (def.type === 'w' || def.type === 'bw') vol += totalLoad(def, s.kg, w.bw) * (s.reps || 0); } }
  return `<h2>Kết thúc buổi tập?</h2><div class="grid2" style="margin:10px 0 16px"><div class="card" style="margin:0"><div class="small mut">Set đã xong</div><b style="font-size:24px">${sets}/${tot}</b></div><div class="card" style="margin:0"><div class="small mut">${w.back ? 'Ghi bù' : 'Thời gian'}</div><b style="font-size:24px">${w.back ? dmy(k) : fmtT(Date.now() - w.start)}</b></div></div>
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
  w.end = Date.now(); w.rpe = U.rpe; w.prs = prs; delete w.reopened; delete w.cur; S.active = null; save();
  U.session = false; U.sheet = null; U.rest = null; render();
  cheer('win', prs.length ? `Xong buổi tập. Kỷ lục mới: ${prs.join(', ')}` : 'Xong buổi tập, làm tốt lắm!');
}

/* =============== SHEET =============== */
/* chọn ngày để ghi bù: hôm nay trở về trước */
const dateBar = d => `<div class="row sp datebar"><button class="back" data-a="shDate" data-v="${addDays(d, -1)}" aria-label="Ngày trước">${ic('l')}</button><b>${d === today() ? 'Hôm nay' : DOW_FULL[dowOf(d)]}, ${dmy(d)}</b><button class="back" data-a="shDate" data-v="${addDays(d, 1)}" aria-label="Ngày sau" ${d >= today() ? 'disabled style="opacity:.3"' : ''}>${ic('r')}</button></div>`;
function sheetHTML() {
  const s = U.sheet; if (!s) return '';
  let inner = '';
  const P = S.profile, k = U.date;
  switch (s.type) {
    case 'weight': { const d = s.date || today(), has = weightOn(d), recent = weightsSorted().reverse().slice(0, 10);
      inner = `<h2>Cân nặng</h2>${dateBar(d)}<div class="field"><label>${has != null ? 'Đã ghi, sửa số nếu nhầm (kg)' : 'Cân nặng (kg)'}</label><input class="inp" id="f_w" inputmode="decimal" value="${has != null ? has : bodyWeight(d)}"></div><button class="btn full" data-a="weightOk">Lưu cho ngày ${dmy(d)}</button>
      ${recent.length ? `<h2>Các lần cân gần đây</h2><div class="list">${recent.map(w => `<div class="it" data-a="shDate" data-v="${w.d}"><span class="grow ${w.d === d ? '' : 'mut'}">${DOW[dowOf(w.d)]}, ${dmy(w.d)}</span><b>${fmt(w.kg, 1)} kg</b><button class="del" data-a="weightDel" data-v="${w.d}" aria-label="Xóa lần cân ${dmy(w.d)}">${ic('trash')}</button></div>`).join('')}</div>` : ''}`; break; }
    case 'sleep': { const d = s.date || today(), sl = L(d).sleep; inner = `<h2>Giấc ngủ</h2>${dateBar(d)}<div class="field"><label>Giờ ngủ đêm trước ngày này</label><input class="inp" id="f_s" inputmode="decimal" value="${sl == null ? '' : sl}" placeholder="7.5"></div><button class="btn full" data-a="sleepOk">Lưu</button>`; break; }
    case 'cardio': { const d = s.date || today(), cs = L(d).cardio; inner = `<h2>Thêm hoạt động</h2>${dateBar(d)}<div class="chips" style="margin-bottom:14px">${CARDIO.map(c => `<button class="chip ${s.pick === c ? 'on' : ''}" data-a="cardioPick" data-v="${esc(c)}">${c}</button>`).join('')}</div>
      <div class="field"><label>Thời gian (phút)</label><input class="inp" id="f_m" inputmode="numeric" placeholder="30"></div><button class="btn full" data-a="cardioOk" ${s.pick ? '' : 'disabled'}>Thêm</button>
      ${cs.length ? `<h2>Đã ghi ngày ${dmy(d)}</h2><div class="list">${cs.map((c, i) => `<div class="it"><b class="grow">${esc(c.name)}</b><span>${c.min} phút</span><button class="del" data-a="cardioDel" data-v="${i}" aria-label="Xóa">${ic('trash')}</button></div>`).join('')}</div>` : ''}`; break; }
    case 'back': inner = backSheet(s.date); break;
    case 'finish': inner = finishSheet(); break;
    case 'preview': inner = previewSheet(s.id); break;
    case 'editDay': inner = editDaySheet(s.id); break;
    case 'editEx': inner = editExSheet(s); break;
    case 'log': inner = logSheet(s.date); break;
    case 'exHist': inner = exHistSheet(s); break;
    case 'addFood': inner = addFoodSheet(s); break;
    case 'editFood': { const e = L(k).food[s.i], f = e && food(e.foodId); if (!f) { U.sheet = null; return ''; }
      inner = `<h2>${esc(f.name)}</h2>${gramField(f, U.sheet.g || e.g, `Khối lượng (g)${f.state ? ` · tính theo cân ${esc(f.state)}` : ''}`)}<div id="prev" class="small mut" style="margin-bottom:12px">${foodPrev(f, U.sheet.g || e.g)}</div>${foodNote(f)}
      <div class="field"><label>Bữa</label><div class="chips">${MEALS.map(m => `<button class="chip ${(s.meal || e.meal) === m ? 'on' : ''}" data-a="editMeal" data-v="${m}">${m}</button>`).join('')}</div></div>
      <div class="row"><button class="btn bad" data-a="foodDel">Xóa</button><button class="btn grow" data-a="foodEditOk">Lưu</button></div>`; break; }
    case 'newFood': { const v = s.v; inner = `<h2>${s.id ? 'Sửa món' : 'Món mới'}</h2><div class="field"><label>Tên món</label><input class="inp" id="n_name" placeholder="Ví dụ: Cơm nhà nấu" value="${esc(v[0])}"></div><div class="field"><label>Trạng thái khi cân</label><div class="chips">${['sống', 'chín', ''].map(x => `<button class="chip ${s.state === x ? 'on' : ''}" data-a="newState" data-v="${x}">${x || 'không áp dụng'}</button>`).join('')}</div></div>
      <div class="small mut" style="margin-bottom:8px">Giá trị trên 100 g</div><div class="grid2">${[['n_k', 'Calo (kcal)'], ['n_p', 'Đạm (g)'], ['n_c', 'Tinh bột (g)'], ['n_f', 'Béo (g)']].map(([id, t], i) => `<div class="field"><label>${t}</label><input class="inp" id="${id}" inputmode="decimal" value="${esc(v[i + 1])}"></div>`).join('')}</div>
      ${s.id ? '<div class="small mut" style="margin-bottom:12px">Các ngày đã ghi món này cũng được tính lại theo số mới.</div>' : ''}<button class="btn full" data-a="newFoodOk">Lưu món</button>${s.id ? '<button class="btn bad full" style="margin-top:10px" data-a="newFoodDel">Xóa món</button>' : ''}`; break; }
    case 'micro': { const ms = microSummary(k); const groups = ['Khoáng chất', 'Vitamin']; inner = `<h2>Vi chất trong ngày</h2><div class="small mut" style="margin-bottom:12px">Mức tham chiếu cho ${P.sex === 'f' ? 'nữ 19–50 tuổi' : 'nam trưởng thành'}. Chỉ tính các món đã có dữ liệu vi chất (${ms.t.withMicro}/${ms.t.withMicro + ms.t.noMicro} món).</div>${groups.map(g => `<h3 style="margin:14px 0 8px">${g}</h3>${ms.rows.filter(x => x.m.g === g).map(microRow).join('')}`).join('')}${microNotes(k)}`; break; }
    case 'checkin': inner = checkinSheet(); break;
    case 'pace': inner = `<h2>Tốc độ giảm cân</h2><div class="small mut" style="margin-bottom:12px">Tính theo % cân nặng mỗi tuần. Chậm hơn thì giữ cơ tốt hơn và dễ theo hơn.</div><div class="col">${[[0.4, 'Chậm', 'Dễ duy trì, giữ cơ tốt nhất'], [0.6, 'Vừa', 'Cân bằng, phù hợp phần lớn người tập'], [0.9, 'Nhanh', 'Thiếu calo nhiều, dễ mệt và tụt sức mạnh']].map(([v, n, d]) => `<button class="card tap" style="margin:0;text-align:left;${P.ratePct === v ? 'border-color:var(--acc)' : ''}" data-a="paceSet" data-v="${v}"><b>${n} · ${v}%/tuần</b> <span class="small mut">≈ ${fmt(bodyWeight() * v / 100, 2)} kg</span><div class="small mut">${d}</div></button>`).join('')}</div>`; break;
    case 'settings': inner = settingsSheet(); break;
    case 'onboard': inner = onboardSheet(); break;
  }
  const noClose = s.type === 'onboard';
  return `<div class="sheetbg" data-a="${noClose ? '' : 'bg'}"><div class="sheet ${s.full ? 'full' : ''}" data-stop="1"><div class="grab"></div>${inner}</div></div>`;
}
const foodPrev = (f, g) => { const m = (num(g) || 0) / 100, p = f.per100; return `${fmt(p.kcal * m)} kcal · đạm ${fmt(p.p * m, 1)} g · tinh bột ${fmt(p.c * m, 1)} g · béo ${fmt(p.f * m, 1)} g`; };
const foodNote = f => `${f.est || f.group === 'Món Việt' ? `<div class="sug">${esc(f.note[0].toUpperCase() + f.note.slice(1))}</div>` : ''}${S.custom.includes(f) && !f.hidden ? `<button class="lnk small" style="margin-bottom:14px" data-a="foodFix" data-v="${f.id}">Sửa hoặc xóa món này ›</button>` : ''}`;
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
    ${gramField(f, g, `Khối lượng (g)${f.state ? ` · cân ${esc(f.state)}` : ''}`)}<div id="prev" class="small mut" style="margin-bottom:12px">${foodPrev(f, g)}</div>${foodNote(f)}
    <div class="field"><label>Bữa</label><div class="chips">${MEALS.map(m => `<button class="chip ${meal === m ? 'on' : ''}" data-a="foodMeal" data-v="${m}">${m}</button>`).join('')}</div></div><button class="btn full" data-a="foodAddOk">Thêm vào ${meal.toLowerCase()}</button>`;
  }
  const q = (s.q || '').trim(), rec = recentFoods();
  const inMeal = L(U.date).food.map((e, idx) => ({ e, idx })).filter(x => x.e.meal === meal && food(x.e.foodId));
  const have = inMeal.length ? `<div class="have"><div class="row sp small"><b>Đã có trong bữa ${meal.toLowerCase()} · ${fmt(mealTotals(U.date, meal).kcal)} kcal</b><button class="lnk small" data-a="close">Xong</button></div>${inMeal.map(({ e, idx }) => `<div class="frow"><span class="grow ellip">${esc(shortName(food(e.foodId)))}</span><span class="mut small">${amt(food(e.foodId), e.g)}</span><button class="del" data-a="itemDel" data-v="${idx}" aria-label="Bỏ món">${ic('x')}</button></div>`).join('')}</div>` : '';
  return `<h2>Thêm món · ${meal}</h2>${have}<input class="inp" id="f_q" placeholder="Tìm món: cơm, trứng, ức gà…" value="${esc(s.q || '')}" data-i="foodSearch" autocomplete="off">
    <div class="chips" style="margin:12px 0">${MEALS.map(m => `<button class="chip ${meal === m ? 'on' : ''}" data-a="foodMeal" data-v="${m}">${m}</button>`).join('')}</div>
    ${!q && rec.length ? `<div class="small mut" style="margin-bottom:6px">Gần đây</div><div class="chips" style="margin-bottom:10px">${rec.map(e => `<button class="chip" data-a="foodPick" data-v="${e.foodId}" data-g="${e.g}">${esc(shortName(food(e.foodId)))} · ${amt(food(e.foodId), e.g)}</button>`).join('')}</div>` : ''}
    <div class="gchips" id="fgroups">${[['', 'Tất cả'], ...(S.custom.some(f => !f.hidden) ? [['mine', '⭐ Món của tôi']] : []), ...FOOD_GROUPS.map(([g, e]) => [g, e + ' ' + g])].map(([g, t]) => `<button class="chip ${(s.group || '') === g ? 'on' : ''}" data-a="foodGroup" data-v="${esc(g)}">${t}</button>`).join('')}</div>
    <div class="list" id="foodlist">${foodListHTML(searchFoods(q, s.group), s.all)}</div>
    <button class="btn ghost full" style="margin-top:14px" data-a="sheet" data-v="newFood" data-m="${meal}">${ic('plus')} Tạo món mới</button>`;
}
const FOOD_GROUPS = [['Món Việt', '🍜'], ['Đạm', '🍗'], ['Tinh bột', '🍚'], ['Rau củ', '🥬'], ['Trái cây', '🍍'], ['Đậu', '🫘'], ['Sữa & chế phẩm', '🥛'], ['Chất béo & hạt', '🥜'], ['Gia vị & đồ uống', '🥤']];
const groupIcon = g => (FOOD_GROUPS.find(x => x[0] === g) || [0, '🍽️'])[1];
function foodSub(f) {
  if (f.group === 'Món Việt') { const [g, u] = f.units[0]; return `${u}: ${fmt(f.per100.kcal * g / 100)} kcal · ${fmt(f.per100.p * g / 100)}g đạm · ước tính`; }
  return `${fmt(f.per100.kcal)} kcal · ${fmt(f.per100.p, 1)}g đạm /100g${f.est ? ' · số tham khảo' : f.micro || f.skipMicro ? '' : ' · chưa có vi chất'}`;
}
const foodListHTML = (list, all) => list.length ? (all ? list : list.slice(0, 40)).map(f => `<div class="it" data-a="foodPick" data-v="${f.id}"><div class="foodimg">${groupIcon(f.group)}</div><div class="grow"><b class="ellip" style="display:block">${esc(f.name)}${f.state === 'sống' && f.group !== 'Trái cây' ? ' <span class="small mut">sống</span>' : ''}</b><div class="small mut">${foodSub(f)}</div></div><button class="add" data-a="quickAdd" data-v="${f.id}" aria-label="Thêm nhanh ${esc(f.name)}">${ic('plus')}</button></div>`).join('') + (!all && list.length > 40 ? `<button class="btn ghost full" style="margin-top:12px" data-a="foodAll">Xem thêm ${list.length - 40} món</button>` : '') : '<div class="empty">Không thấy món này. Tạo món mới bên dưới.</div>';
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
    <h2>Âm thanh và hiệu ứng</h2><div class="tgls">${fxToggles()}</div>
    <h2>Dữ liệu</h2><div class="small mut" style="margin-bottom:10px">Dữ liệu chỉ nằm trên máy này. ${S.lastBackup ? `Sao lưu gần nhất: ${dmy(S.lastBackup)}.` : 'Bạn chưa sao lưu lần nào.'} ${U.kept == null ? '' : U.kept ? 'Trình duyệt đã nhận giữ dữ liệu lâu dài.' : 'Trình duyệt chưa hứa giữ dữ liệu lâu dài, nên hãy sao lưu đều.'}</div>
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
    m.hidden = false; m.innerHTML = `<div class="tt"><b>${w.back ? `Ghi bù ${dmy(S.active)}` : `${w.reopened ? 'Đang sửa' : 'Đang tập'} · <span id="miniT">${fmtT(Date.now() - w.start)}</span>`}</b><span class="small mut">${esc(w.name || (day && day.name) || '')}${U.rest ? ' · <span id="miniR"></span>' : ''}</span></div>${w.reopened ? '' : `<button class="del" data-a="discardWk" aria-label="Hủy buổi tập">${ic('trash')}</button>`}<button class="btn ghost sm" data-a="openSession">Quay lại</button>`;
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
  $('#app').classList.toggle('noanim', calm()); placeSession();
}

/* =============== SỰ KIỆN =============== */
const ACT = {
  '': () => { },
  tab: t => { U.tab = t.dataset.v; U.wk = 0; U.date = today(); U.sg = null; U.sgi = 0; render(); },
  sheet: t => { const v = t.dataset.v; U.sheet = { type: v }; if (v === 'addFood') U.sheet.meal = t.dataset.m || MEALS[0]; if (v === 'editFood') U.sheet.i = +t.dataset.i; if (v === 'newFood') Object.assign(U.sheet, { state: 'chín', v: ['', '', '', '', ''], meal: t.dataset.m }); render(); },
  close: () => { U.sheet = null; render(); },
  bg: (t, e) => { if (e.target === t) { U.sheet = null; render(); } },
  dayShift: t => { const n = addDays(U.date, +t.dataset.v); if (n <= today()) U.date = n; render(); },
  lesson: t => { U.lesson = { id: t.dataset.v, i: 0, sel: null }; render(); },
  lessonClose: () => { U.lesson = null; render(); },
  quizPick: t => { if (U.lesson.sel == null) { U.lesson.sel = +t.dataset.v; render(); } },
  lessonNext: () => { const def = LESSONS.find(x => x.id === U.lesson.id); if (U.lesson.i >= def.slides.length - 1) { S.lessons[def.id] = true; save(); U.lesson = null; setTimeout(() => cheer('ex', 'Hoàn thành bài học')); } else { U.lesson.i++; U.lesson.sel = null; } render(); },
  sprintNew: () => { S.profile.sprintStart = today(); S.profile.startW20 = bodyWeight(); save(); render(); },
  /* tập */
  startW: t => startWorkout(t.dataset.v, t.dataset.k),
  preview: t => { U.sheet = { type: 'preview', id: t.dataset.v }; render(); },
  openSession: () => { U.sheet = null; U.session = true; render(); },
  minimize: () => { U.session = false; render(); },
  discardWk: () => { if (confirm('Hủy buổi tập đang làm? Dữ liệu buổi này sẽ mất.')) { const w = workoutOn(S.active); if (w && !w.end) L(S.active).workout = null; S.active = null; U.session = false; U.rest = null; save(); render(); } },
  setDone: t => {
    const w = workoutOn(S.active), id = t.dataset.ex, i = +t.dataset.s, def = dayById(w.dayId).ex.find(d => d.id === id), x = w.ex[id], s = x.sets[i];
    if (s.done) { s.done = false; delete s.rest; if (U.rest && U.rest.ex === id && U.rest.s === i) U.rest = null; U.cur = { ex: id, s: i }; save(); render(); return; }
    if (Date.now() - (U.skipAt || 0) < 700) return; // chạm đúp
    if (!(def.type === 'time' ? s.sec : s.reps)) return toast(def.type === 'time' ? 'Lướt chọn số giây trước' : 'Lướt chọn số reps trước');
    if (def.type === 'w' && s.kg == null) return toast('Lướt chọn mức tạ trước');
    closeRest();
    s.done = true;
    for (const n of x.sets.slice(i + 1)) if (!n.done) n.kg = s.kg; // set sau dùng luôn mức tạ vừa tập
    U.pop = { ex: id, s: i };
    const next = nextSet(id), exDone = x.sets.every(n => n.done);
    U.rest = next && !w.back ? { from: Date.now(), end: Date.now() + def.rest * 1000, ex: id, s: i } : null;
    U.cur = next ? { ex: next.def.id, s: next.i } : { ex: id, s: i };
    save(); render();
    if (exDone) cheer('ex', next ? `Xong ${shortEx(def)}. Tới ${shortEx(next.def)}` : 'Xong hết các bài!'); else cheer('set');
  },
  rpe: t => { U.rpe = +t.dataset.v; render(); },
  finishOk: () => { U.rest = null; finishWorkout(); },
  restAdd: t => { if (U.rest) { U.rest.end += +t.dataset.v * 1000; render(); } },
  restSkip: () => { if (U.rest && Date.now() - U.rest.from < 700) return; /* chạm đúp */ U.skipAt = Date.now(); const ex = U.rest && U.rest.ex; closeRest(); const c = curSel(), n = nextSet(ex); if (n && (!c || c.s.done)) U.cur = { ex: n.def.id, s: n.i }; render(); },
  /* ghi nhận */
  weightOk: () => { const v = num($('#f_w').value); if (!v || v < 30 || v > 250) return toast('Cân nặng chưa hợp lệ'); const d = U.sheet.date || today(); setWeight(d, v); save(); if (d === today()) U.sheet = null; render(); cheer('add', `Đã ghi ${fmt(v, 1)} kg${d === today() ? '' : ` cho ngày ${dmy(d)}`}`); },
  weightDel: t => { const d = t.dataset.v; if (!confirm(`Xóa lần cân ngày ${dmy(d)}?`)) return; S.weights = S.weights.filter(w => w.d !== d); save(); render(); },
  shDate: t => { if (t.dataset.v > today()) return; U.sheet.date = t.dataset.v; render(); $('.sheet').scrollTop = 0; },
  sleepOk: () => { const v = num($('#f_s').value); if (v == null || v < 0 || v > 24) return toast('Giờ ngủ chưa hợp lệ'); L(U.sheet.date || today()).sleep = v; save(); U.sheet = null; render(); cheer('add', `Đã ghi ${fmt(v, 1)} giờ ngủ`); },
  cardioPick: t => { U.sheet.pick = t.dataset.v; render(); },
  cardioOk: () => { const m = num($('#f_m').value); if (!m || m <= 0) return toast('Nhập số phút'); L(U.sheet.date || today()).cardio.push({ name: U.sheet.pick, min: Math.round(m) }); save(); U.sheet = { type: 'cardio', date: U.sheet.date }; render(); cheer('add', 'Đã thêm hoạt động'); },
  cardioDel: t => { L(U.sheet.date || today()).cardio.splice(+t.dataset.v, 1); save(); render(); },
  /* ăn uống */
  foodMeal: t => { U.sheet.meal = t.dataset.v; keepGrams(); render(); },
  foodPick: t => { U.sheet.pick = t.dataset.v; U.sheet.g = t.dataset.g ? +t.dataset.g : lastGrams(t.dataset.v); render(); },
  foodBack: () => { U.sheet.pick = null; render(); },
  foodAddOk: () => { const g = num($('#f_g').value); if (!g || g <= 0) return toast('Nhập khối lượng'); L(U.date).food.push({ meal: U.sheet.meal, foodId: U.sheet.pick, g }); U.sg = null; save(); U.sheet = { type: 'addFood', meal: U.sheet.meal }; render(); foodCheer('Đã thêm món'); },
  editMeal: t => { U.sheet.meal = t.dataset.v; const g = $('#f_g'); if (g) U.sheet.g = g.value; render(); },
  foodEditOk: () => { const e = L(U.date).food[U.sheet.i], g = num($('#f_g').value); if (!g || g <= 0) return toast('Nhập khối lượng'); e.g = g; if (U.sheet.meal) e.meal = U.sheet.meal; save(); U.sheet = null; render(); },
  foodDel: () => { L(U.date).food.splice(U.sheet.i, 1); U.sg = null; save(); U.sheet = null; render(); },
  newState: t => { U.sheet.v = newFoodVals(); U.sheet.state = t.dataset.v; render(); },
  newFoodOk: () => {
    const v = newFoodVals(), s = U.sheet, name = v[0].trim(), kc = num(v[1]), [p, c, f] = v.slice(2).map(x => num(x) || 0);
    if (!name || kc == null || kc < 0) return toast('Cần tên món và calo trên 100 g');
    if (kc > 950 || p < 0 || c < 0 || f < 0 || p + c + f > 101) return toast('Số trên 100 g chưa hợp lý, kiểm tra lại');
    let x = s.id && S.custom.find(y => y.id === s.id);
    if (!x) { x = { id: 'c' + Date.now(), group: 'Khác', micro: null }; S.custom.push(x); }
    Object.assign(x, { name, state: s.state, per100: { kcal: kc, p, c, f, fiber: (x.per100 && x.per100.fiber) || 0 } }); U.sg = null; save();
    U.sheet = { type: 'addFood', meal: s.meal || MEALS[0], pick: x.id, g: s.g || lastGrams(x.id) }; render(); if (s.id) toast('Đã sửa món', true);
  },
  foodFix: t => { const f = food(t.dataset.v), p = f.per100; keepGrams(); U.sheet = { type: 'newFood', id: f.id, state: f.state, meal: U.sheet.meal, g: U.sheet.g, v: [f.name, p.kcal, p.p, p.c, p.f] }; render(); },
  newFoodDel: () => {
    const id = U.sheet.id, n = Object.values(S.logs).reduce((s, l) => s + l.food.filter(e => e.foodId === id).length, 0);
    if (!confirm(n ? `Bỏ món này khỏi danh sách? ${n} lần đã ghi trước đây vẫn giữ nguyên calo.` : 'Xóa món này?')) return;
    if (n) food(id).hidden = true; else S.custom = S.custom.filter(f => f.id !== id);
    U.sg = null; save(); U.sheet = { type: 'addFood', meal: U.sheet.meal || MEALS[0] }; render(); toast('Đã xóa món');
  },
  foodGroup: t => { const s = U.sheet, bar = $('#fgroups').scrollLeft; s.group = t.dataset.v; s.all = false; render(); $('#fgroups').scrollLeft = bar; },
  foodAll: () => { U.sheet.all = true; $('#foodlist').innerHTML = foodListHTML(searchFoods(U.sheet.q, U.sheet.group), true); },
  dayClose: () => {
    const l = L(U.date), t = dayTotals(U.date).kcal;
    if (!l.closed && t < 0.5 * S.profile.kcal && !confirm(`Mới ghi ${fmt(t)} kcal. Bạn chắc là đã ghi hết mọi món?`)) return;
    if (l.closed) delete l.closed; else l.closed = true;
    save(); render(); if (l.closed) cheer('ex', 'Đã ghi đủ ngày ăn!');
  },
  sgNext: () => { U.sgi = (U.sgi || 0) + 1; render(); },
  sgOne: t => addFromSuggest([{ foodId: t.dataset.v, g: +t.dataset.g }]),
  sgAll: () => { const sg = U.sg && U.sg.date === U.date ? U.sg : suggestMeals(U.date); addFromSuggest(sg.list[(U.sgi || 0) % sg.list.length].items); },
  quickAdd: t => { const id = t.dataset.v, g = lastGrams(id); L(U.date).food.push({ meal: U.sheet.meal || MEALS[0], foodId: id, g }); U.sg = null; save(); render(); foodCheer(`Đã thêm ${amt(food(id), g)} ${shortName(food(id))}`); },
  itemDel: t => { L(U.date).food.splice(+t.dataset.v, 1); U.sg = null; save(); render(); },
  gramStep: t => setGrams(Math.max(0, (num($('#f_g').value) || 0) + +t.dataset.v)),
  gramSet: t => setGrams(+t.dataset.v),
  /* kế hoạch */
  checkinApply: () => { const c = computeCheckin(); if (c.ok) { applyCheckin(c); U.sheet = null; render(); cheer('ex', 'Đã cập nhật kế hoạch'); } },
  checkinKeep: () => { const c = computeCheckin(); if (c.ok) { S.checkins.push({ d: c.d, err: c.err, act: c.act, kcalBefore: c.kcalBefore, kcalAfter: c.kcalBefore, walk: S.profile.walk, notes: ['Giữ nguyên kế hoạch tuần này.'] }); save(); } U.sheet = null; render(); },
  paceSet: t => { S.profile.ratePct = +t.dataset.v; save(); U.sheet = null; render(); cheer('add', 'Đã đổi tốc độ'); },
  settingsSave: () => { const P = S.profile, v = id => num($(id).value); P.kcal = v('#s_k') || P.kcal; P.protein = v('#s_p') || P.protein; P.carb = v('#s_c') || P.carb; P.fat = v('#s_f') || P.fat; P.walk = v('#s_w') || P.walk; P.name = $('#s_n').value.trim(); save(); U.sheet = null; render(); toast('Đã lưu'); },
  backup: () => doBackup(),
  backupLater: () => { S.backupSnooze = addDays(today(), 3); save(); render(); },
  wipe: () => { if (confirm('Xóa toàn bộ dữ liệu trên máy này? Không thể hoàn tác.') && confirm('Chắc chắn xóa hết?')) { localStorage.removeItem(KEY); S = fresh(); U.sheet = null; render(); } },
  obRate: t => { U.ob = +t.dataset.v; keepOb(); render(); restoreOb(); }, obSex: t => { U.obs = t.dataset.v; keepOb(); render(); restoreOb(); },
  onboardOk: () => {
    const w = num($('#o_w').value), kc = num($('#o_k').value); if (!w || w < 30 || w > 250 || !kc || kc < 1000) return toast('Kiểm tra lại cân nặng và calo');
    const m = macrosFor(kc, w), k = today();
    S.profile = { name: $('#o_n').value.trim(), sex: U.obs || 'm', startWeight: w, startDate: k, sprintStart: k, startW20: w, ratePct: U.ob || 0.6, kcal: kc, protein: m.p, carb: m.c, fat: m.f, walk: 30 };
    setWeight(k, w); save(); U.sheet = null; render(); keepData();
  },
};
Object.assign(ACT, TRAIN_ACT);
const newFoodVals = () => ['n_name', 'n_k', 'n_p', 'n_c', 'n_f'].map(id => $('#' + id).value);
/* điện thoại: mở bảng chia sẻ để cất vào Tệp / Drive; máy không hỗ trợ thì tải file */
async function doBackup() {
  const name = `gymplan-${today()}.json`, data = JSON.stringify(S), done = () => { S.lastBackup = today(); delete S.backupSnooze; save(); render(); toast('Đã sao lưu', true); };
  const file = new File([data], name, { type: 'application/json' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return done(); } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); done();
}
/* xin trình duyệt đừng tự dọn dữ liệu của app */
async function keepData() {
  try { U.kept = await navigator.storage.persisted() || await navigator.storage.persist(); } catch (e) { U.kept = null; }
}
function lastGrams(id) { const f = food(id); for (const k of Object.keys(S.logs).sort().reverse()) for (const e of S.logs[k].food.slice().reverse()) if (e.foodId === id) return e.g; return f && f.units ? f.units[0][0] : 100; }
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
  if (i === 'note') { const w = workoutOn(S.active); if (!w) return; w.ex[t.dataset.ex].note = t.value; save(); }
  else if (i === 'exf') { U.sheet.d[t.dataset.f] = t.value; const g = $('#exsug'); if (g && t.dataset.f === 'name') g.innerHTML = exSuggestHTML(t.value); }
  else if (i === 'dayName') { if (!t.value.trim()) return; ensureProgram(); dayById(t.dataset.id).name = t.value.trim(); save(); }
  else if (i === 'foodSearch') { U.sheet.q = t.value; U.sheet.all = false; $('#foodlist').innerHTML = foodListHTML(searchFoods(t.value, U.sheet.group)); }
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
if (S.profile) keepData();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { });
render();
