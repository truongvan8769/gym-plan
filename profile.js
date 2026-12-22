/* Hồ sơ: avatar, cơ thể, giai đoạn, thành tích. Nạp sau train.js, trước ui.js. */

/* ---------- giai đoạn ăn uống: ratePct > 0 giảm mỡ, = 0 giữ cân, < 0 tăng cơ (% cân nặng mỗi tuần) ---------- */
const PHASE_OPTS = [
  ['cut', 0.4, 'Giảm chậm', 'Dễ duy trì, giữ cơ tốt nhất'], ['cut', 0.6, 'Giảm vừa', 'Cân bằng, hợp phần lớn người tập'], ['cut', 0.9, 'Giảm nhanh', 'Thiếu calo nhiều, dễ mệt và tụt sức mạnh'],
  ['keep', 0, 'Giữ cân', 'Nghỉ diet, hồi phục, giữ thành quả'], ['bulk', -0.15, 'Tăng cơ chậm', 'Ít lên mỡ, hợp người đã tập lâu'], ['bulk', -0.25, 'Tăng cơ vừa', 'Lên tạ dễ hơn, có thể lên thêm chút mỡ'],
];
const rateTxtOf = r => r ? `${r > 0 ? '−' : '+'}${fmt(Math.abs(r), Math.abs(r * 10) % 1 ? 2 : 1)}%/tuần` : 'cân đứng yên';
const kcalFloor = () => S.profile.sex === 'f' ? 1200 : 1500;
/* calo đổi theo tốc độ mới: 1 kg mỡ mỗi tuần ≈ 1.100 kcal mỗi ngày */
const phaseKcal = rate => Math.max(kcalFloor(), round(S.profile.kcal + (S.profile.ratePct - rate) / 100 * bodyWeight() * 1100, 25));
function setPhase(rate, kcal) {
  const P = S.profile, was = phaseKind(), now = phaseKind(rate), k = today(), bw = bodyWeight();
  if (was !== now) {
    if (!S.phases.length) S.phases.push({ d: P.startDate, w: P.startWeight, kind: was });
    if (S.phases[S.phases.length - 1].d === k) S.phases.pop(); // đổi nhiều lần trong ngày chỉ giữ lần cuối
    if (!S.phases.length || S.phases[S.phases.length - 1].kind !== now) S.phases.push({ d: k, w: bw, kind: now });
    if (P.goalW && (now === 'keep' || (now === 'cut') !== P.goalW < bw)) delete P.goalW;
  }
  P.ratePct = rate;
  if (kcal) { if (kcal !== P.kcal) keepOldGoals(); const m = macrosFor(kcal, bw); P.kcal = m.kcal; P.protein = m.p; P.fat = m.f; P.carb = m.c; }
  U.sg = null; save();
}

/* đang ở chặng nào của giai đoạn */
function stageInfo(k = today()) {
  const P = S.profile, ph = curPhase(), kind = phaseKind(), days = Math.max(0, diffDays(ph.d, k)), week = Math.floor(days / 7) + 1;
  const tr = weightTrend(k), cur = tr.cur || bodyWeight(k), r = tr.ratePct, out = { kind, ph, days, week, cur, rate: r };
  const total = P.goalW ? P.goalW - ph.w : 0, gone = cur - ph.w;
  if (P.goalW && Math.abs(total) > 0.05) {
    out.goal = P.goalW; out.pct = clamp(Math.round(gone / total * 100), 0, 100); out.left = Math.abs(P.goalW - cur);
    const reached = total < 0 ? cur <= P.goalW : cur >= P.goalW, real = r != null && Math.abs(r) >= 0.1 && (r < 0) === (total < 0), speed = real ? Math.abs(r) : Math.abs(P.ratePct);
    if (reached) out.reached = true; else if (speed) { out.weeks = Math.ceil(out.left / (cur * speed / 100)); out.byReal = real; }
  }
  const s = (name, desc) => { out.name = name; out.desc = desc; return out; };
  if (out.reached) return s('Tới đích rồi!', kind === 'cut' ? 'Nên chuyển sang giữ cân vài tuần để cơ thể quen với mức cân mới.' : 'Có thể giữ cân, hoặc giảm nhẹ nếu muốn nét hơn.');
  if (kind === 'keep') return week <= 2 ? s('Làm quen', 'Cân có thể nhích lên 0,5–1,5 kg vì nước và tinh bột, không phải mỡ.') : r == null ? s('Giữ nhịp', 'Cân thêm vài lần mỗi tuần để biết cân có đứng yên không.') : Math.abs(r) <= 0.25 ? s('Ổn định', 'Cân đang đứng yên đúng ý. Tập trung lên tạ.') : s('Đang lệch', `Cân đang ${r > 0 ? 'nhích lên' : 'tụt xuống'} ${fmt(Math.abs(r), 2)}%/tuần. Check-in tuần sẽ chỉnh calo.`);
  if (kind === 'bulk') return week <= 2 ? s('Khởi động', 'Tuần đầu cân lên nhanh chủ yếu là nước và tinh bột dự trữ.') : r != null && r > -2 * P.ratePct ? s('Lên hơi nhanh', 'Lên nhanh hơn mức này phần lớn là mỡ. Check-in tuần sẽ bớt calo.') : r != null && r < 0.05 ? s('Chưa lên cân', 'Đang ăn chưa đủ để tăng. Ghi đủ ăn để check-in tính thêm calo.') : s('Xây cơ', 'Cân lên từ từ. Thước đo chính lúc này là mức tạ.');
  if (week <= 2) return s('Khởi động', 'Hai tuần đầu cân tụt nhanh, phần lớn là nước. Chưa cần vội mừng hay vội lo.');
  if (out.pct >= 80) return s('Nước rút', `Còn ${fmt(out.left, 1)} kg nữa. Đừng cắt thêm calo, giữ đều là tới.`);
  if (r != null && r > -0.1) return s('Chững cân', 'Cân gần như đứng yên. Chuyện thường, check-in tuần sẽ xem có cần chỉnh không.');
  if (week >= 13) return s('Diet đường dài', `Đã ${week} tuần liên tục. Cân nhắc giữ cân 1–2 tuần để hồi sức.`);
  return s('Vào guồng', 'Cân đang giảm. Ăn đủ đạm và giữ mức tạ để giữ cơ.');
}

/* ---------- cơ thể ---------- */
const ageOf = P => P.born ? +today().slice(0, 4) - P.born : null;
const bodySorted = () => S.body.slice().sort((a, b) => a.d < b.d ? -1 : 1);
const bmiOf = (kg, h) => kg / (h / 100) ** 2;
/* số đo mới nhất của từng vòng (có thể đo khác ngày) */
const lastMeasure = ms => { const get = k => ms.filter(x => x[k]).pop() || {}, w = get('waist'); return ms.length ? { d: w.d, waist: w.waist, neck: get('neck').neck, hip: get('hip').hip } : null; };
/* mốc BMI của WHO cho người châu Á */
const bmiTxt = b => b < 18.5 ? 'dưới mức khỏe mạnh' : b < 23 ? 'trong mức khỏe mạnh' : b < 25 ? 'hơi cao' : 'cao';
/* % mỡ theo công thức vòng đo của Hải quân Mỹ */
function navyFat(m, P) {
  if (!m || !P.height || !m.waist || !m.neck) return null;
  const lg = Math.log10, f = P.sex === 'f';
  if (f && !m.hip) return null;
  const girth = f ? m.waist + m.hip - m.neck : m.waist - m.neck; if (girth <= 0) return null;
  const v = f ? 495 / (1.29579 - 0.35004 * lg(girth) + 0.221 * lg(P.height)) - 450 : 495 / (1.0324 - 0.19077 * lg(girth) + 0.15456 * lg(P.height)) - 450;
  return v > 2 && v < 60 ? v : null;
}
/* calo giữ cân: ưu tiên tính ngược từ lượng ăn và cân nặng thật, chưa đủ dữ liệu thì theo công thức Mifflin */
function upkeep(k = today()) {
  const P = S.profile, tr = weightTrend(k), ds = []; for (let i = 1; i <= 14; i++) ds.push(addDays(k, -i));
  const full = ds.filter(fullDay);
  if (full.length >= 8 && tr.ratePct != null) return { real: true, kcal: round(full.reduce((s, d) => s + dayTotals(d).kcal, 0) / full.length - tr.ratePct / 100 * tr.cur * 1100, 10), n: full.length };
  const a = ageOf(P); if (!P.height || !a || a < 18) return null;
  return { real: false, kcal: round((10 * bodyWeight(k) + 6.25 * P.height - 5 * a + (P.sex === 'f' ? -161 : 5)) * (days().length >= 4 ? 1.55 : 1.375), 10) };
}

/* ---------- cấp bậc và huy hiệu ---------- */
const RANKS = [[0, 'Mầm non phòng gym'], [5, 'Biết cất tạ đúng chỗ'], [15, 'Khách quen phòng gym'], [30, 'Quái vật tập sự'], [60, 'Quái vật chính hiệu'], [100, 'Huyền thoại phòng gym']];
function deeds() {
  const ks = Object.keys(S.logs).sort(), done = ks.filter(workoutDone), P = S.profile;
  let best = 0, run = 0, prev = null;
  for (const k of ks.filter(fullDay)) { run = prev && diffDays(prev, k) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = k; }
  const n = done.length, sets = done.reduce((s, k) => s + Object.values(workoutOn(k).ex).reduce((a, x) => a + x.sets.filter(t => t.done).length, 0), 0);
  const i = RANKS.filter(r => r[0] <= n).length - 1, next = RANKS[i + 1], prs = done.filter(k => (workoutOn(k).prs || []).length).length;
  const sleep = ks.filter(k => S.logs[k].sleep >= 7).length, walk = ks.reduce((s, k) => s + walkMin(k), 0);
  const low = S.weights.length ? P.startWeight - Math.min(...S.weights.map(w => w.kg)) : 0;
  const badges = [
    ['🐣', 'Buổi đầu tiên', 'Xong 1 buổi tập', n, 1], ['🔥', 'Chuỗi 7 ngày', 'Ghi đủ ăn 7 ngày liền', best, 7], ['⚖️', 'Bạn của cái cân', 'Cân 10 lần', S.weights.length, 10], ['🏆', 'Phá kỷ lục', 'Lập kỷ lục ở 1 buổi tập', prs, 1],
    ['🍗', 'Kỷ luật bàn ăn', 'Ghi đủ ăn 21 ngày liền', best, 21], ['😴', 'Ngủ như mèo', 'Ngủ đủ 7 giờ, 7 đêm', sleep, 7], ['🚶', 'Đôi chân không mỏi', 'Đi bộ tổng 600 phút', walk, 600], ['🦾', 'Cỗ máy 500 set', 'Xong 500 set', sets, 500],
  ].concat(phaseKind() === 'cut' ? [['🎈', 'Nhẹ đi 3 kg', 'Giảm 3 kg so với lúc đầu', Math.max(0, Math.round(low * 10) / 10), 3]] : [])
    .map(([icon, name, how, v, need]) => ({ icon, name, how, v, need, ok: v >= need }));
  return { n, sets, best, rank: RANKS[i][1], lv: i + 1, next, from: RANKS[i][0], badges };
}
/* câu nói của con vật: theo tình hình hôm nay, bấm vào thì đổi câu */
function petLines() {
  const k = today(), pd = programDay(k), h = new Date().getHours(), st = streak(), t = dayTotals(k), P = S.profile, out = [];
  if (workoutDone(k)) out.push('Tập xong rồi! Giờ đi kiếm đạm thôi.');
  else if (S.active === k) out.push('Ủa đang tập dở mà vào đây ngắm tôi hả?');
  else if (pd && h >= 18) out.push(`Buổi ${pd.name} chưa tập kìa. Tôi chỉ nhắc nhẹ thôi.`);
  else if (pd) out.push(`Hôm nay có buổi ${pd.name}. Chuẩn bị tinh thần nha.`);
  else out.push('Hôm nay nghỉ. Nằm dài là nhiệm vụ.');
  if (P.sex) out.push((P.avatar === 'photo' ? 'Đẹp vậy ai chịu nổi.' : avById(P.avatar).say));
  if (st >= 3) out.push(`${st} ngày liền ghi đủ ăn. Đỉnh!`);
  if (h >= 14 && t.p < P.protein * 0.4) out.push('Đạm hôm nay hơi ít đó, ăn thêm miếng gà đi.');
  if (h >= 23 || h < 4) out.push('Giờ này còn thức? Đi ngủ, cơ mọc lúc ngủ đó.');
  return out;
}

/* ---------- trang hồ sơ ---------- */
function vMe() {
  const P = S.profile, k = today(), st = stageInfo(k), D = deeds(), a = ageOf(P), kg = bodyWeight(k), ms = bodySorted(), m = lastMeasure(ms), fat = navyFat(m, P), up = upkeep(k), lines = petLines();
  const cell = (n, v, sub) => `<div class="mcell"><div class="small mut">${n}</div><b>${v}</b>${sub ? `<div class="tiny mut">${sub}</div>` : ''}</div>`;
  const cells = [cell('Cân nặng', `${fmt(kg, 1)} kg`, `${kg - P.startWeight > 0 ? '+' : kg < P.startWeight ? '−' : ''}${fmt(Math.abs(kg - P.startWeight), 1)} kg từ ${dmy(P.startDate)}`)];
  if (P.height) { cells.push(cell('Chiều cao', `${numVi(P.height)} cm`, a ? `${a} tuổi` : '')); const b = bmiOf(kg, P.height); cells.push(cell('BMI', fmt(b, 1), a && a < 18 ? 'mốc người lớn chưa áp dụng' : bmiTxt(b))); }
  if (up) cells.push(cell('Calo giữ cân', `≈ ${fmt(up.kcal)}`, up.real ? `tính từ ${up.n} ngày bạn đã ghi` : 'theo công thức, có thể lệch vài trăm'));
  if (m && m.waist) { const f = ms.find(x => x.waist), dw = m.waist - f.waist; cells.push(cell('Vòng eo', `${numVi(m.waist)} cm`, f.d !== m.d ? `${dw > 0 ? '+' : dw < 0 ? '−' : ''}${fmt(Math.abs(dw), 1)} cm từ ${dmy(f.d)}` : `đo ${dmy(m.d)}`)); }
  if (fat) { cells.push(cell('Mỡ cơ thể', `≈ ${fmt(fat)}%`, 'sai số khoảng 3–4%')); cells.push(cell('Khối nạc', `≈ ${fmt(kg * (1 - fat / 100), 1)} kg`, 'cơ, xương, nước')); }
  const pName = PHASES[st.kind], past = S.phases.slice(0, -1).map((p, i) => ({ p, n: S.phases[i + 1] })).reverse();
  return `<div class="top"><button class="back" data-a="tab" data-v="dash" aria-label="Về tổng quan">${ic('l')}</button><div class="t"><b>Hồ sơ</b></div><button class="avatar" data-a="sheet" data-v="settings" aria-label="Cài đặt">${ic('gear')}</button></div>
  <div class="card hl mehead"><button class="mepic" data-a="petPoke" aria-label="Chọc ${P.avatar === 'photo' ? 'ảnh của bạn' : esc(avById(P.avatar).name)}">${avatarHTML()}</button>
    <div class="bubble" id="petSay">${esc(lines[(U.say || 0) % lines.length])}</div>
    <h2>${esc(P.name || 'Chưa đặt tên')}</h2><div class="small" style="color:var(--acc)">Cấp ${D.lv} · ${D.rank}</div>
    <div style="margin:10px 0 6px">${bar(D.next ? (D.n - D.from) / (D.next[0] - D.from) * 100 : 100, 'ok')}</div><div class="tiny mut">${D.next ? `Còn ${D.next[0] - D.n} buổi tập nữa lên “${D.next[1]}”` : 'Cấp cao nhất rồi, giờ là đi dạy người khác'}</div>
    <div class="row" style="margin-top:14px"><button class="btn sm grow" data-a="sheet" data-v="avatar">Đổi avatar</button><button class="btn ghost sm grow" data-a="meEdit">Sửa thông tin</button></div></div>
  <div class="card"><div class="row sp"><div class="lab">Đang ở giai đoạn</div><button class="lnk small" data-a="sheet" data-v="phase">Đổi ›</button></div>
    <h2 style="margin:4px 0 2px">${pName[1]} ${pName[0]} · ${st.name}</h2><div class="small mut">Tuần ${st.week} · bắt đầu ${dmy(st.ph.d)} ở ${fmt(st.ph.w, 1)} kg · mục tiêu ${rateTxtOf(P.ratePct)}</div>
    <div class="sug">${st.desc}</div>
    ${st.goal ? `<div class="row sp small" style="margin:12px 0 6px"><span>${fmt(st.ph.w, 1)} kg</span><b>${st.pct}%</b><span>${fmt(st.goal, 1)} kg</span></div>${bar(st.pct, 'ok')}<div class="small mut" style="margin-top:8px">${st.reached ? 'Đã chạm cân nặng đích.' : `Còn ${fmt(st.left, 1)} kg${st.weeks ? ` · khoảng ${st.weeks} tuần nữa ${st.byReal ? 'theo tốc độ hiện tại' : 'nếu đúng tốc độ mục tiêu'}` : ''}`}</div>`
    : st.kind === 'keep' ? '' : `<button class="btn ghost sm full" data-a="meEdit">Đặt cân nặng đích để thấy tiến độ</button>`}
    <div class="row sp small" style="border-top:1px solid var(--line);margin-top:14px;padding-top:12px"><span class="mut">Chương trình tập</span><b style="text-align:right">${esc(PROGRAM.name)}</b></div><div class="small mut" style="text-align:right">${esc(PROGRAM.sub)}</div>
    ${past.length ? `<h3 style="margin:14px 0 4px">Các giai đoạn trước</h3>${past.map(({ p, n }) => `<div class="row sp small" style="padding:4px 0"><span>${PHASES[p.kind][1]} ${PHASES[p.kind][0]}</span><span class="mut">${dmy(p.d)} → ${dmy(n.d)} · ${fmt(p.w, 1)} → ${fmt(n.w, 1)} kg</span></div>`).join('')}` : ''}</div>
  <div class="card"><div class="row sp"><div class="lab">Cơ thể</div><button class="lnk small" data-a="sheet" data-v="measure">Ghi số đo ›</button></div><div class="mgrid">${cells.join('')}</div>
    ${!P.height || !P.born ? '<button class="btn ghost sm full" style="margin-top:12px" data-a="meEdit">Thêm chiều cao, năm sinh</button>' : !fat ? `<div class="small mut" style="margin-top:12px">Đo vòng eo, cổ${P.sex === 'f' ? ', hông' : ''} để app ước tính mỡ cơ thể.</div>` : ''}
    ${P.height ? '<div class="tiny mut" style="margin-top:10px">BMI không phân biệt cơ với mỡ. Người tập tạ nên nhìn vòng eo và mức tạ nhiều hơn.</div>' : ''}</div>
  <div class="card"><div class="row sp"><div class="lab">Huy hiệu</div><span class="small mut">${D.badges.filter(b => b.ok).length}/${D.badges.length}</span></div><div class="bgrid">${D.badges.map(b => `<div class="bdg ${b.ok ? 'ok' : ''}"><i>${b.icon}</i><b>${b.name}</b><div class="tiny mut">${b.ok ? b.how : `${b.how} (${numVi(b.v)}/${b.need})`}</div></div>`).join('')}</div></div>${extrasCard()}`;
}

/* ---------- các bảng trượt lên ---------- */
function avatarSheet() {
  const cur = S.profile.avatar || AV[0].id;
  return `<h2>Chọn avatar</h2>${[...new Set(AV.map(a => a.group))].map(g => `<h3 style="margin:14px 0 8px">${g}</h3><div class="avgrid">${AV.filter(a => a.group === g).map(a => `<button class="${cur === a.id ? 'on' : ''}" data-a="avPick" data-v="${a.id}"><span>${a.svg}</span><small>${a.name}</small></button>`).join('')}</div>`).join('')}
    <h3 style="margin:18px 0 8px">Ảnh của bạn</h3><div class="small mut" style="margin-bottom:10px">Có tấm meme ruột thì dùng luôn. Ảnh chỉ nằm trên máy này, không gửi đi đâu.</div>
    ${S.photo ? `<div class="avgrid" style="margin-bottom:10px"><button class="${cur === 'photo' ? 'on' : ''}" data-a="avPick" data-v="photo"><span><img src="${esc(S.photo)}" alt=""></span><small>Ảnh của bạn</small></button></div>` : ''}
    <label class="btn ghost full" style="cursor:pointer">${S.photo ? 'Chọn ảnh khác' : 'Chọn ảnh từ máy'}<input type="file" accept="image/*" id="f_photo" hidden></label>`;
}
const ME_F = ['m_n', 'm_b', 'm_h', 'm_g'], meVals = () => ME_F.map(id => ($('#' + id) || {}).value || '');
function meSheet(s) {
  const f = (id, i, label, ph, mode) => `<div class="field"><label>${label}</label><input class="inp" id="${id}" ${mode ? `inputmode="${mode}"` : ''} placeholder="${ph}" value="${esc(s.v[i])}"></div>`, kind = phaseKind();
  return `<h2>Thông tin của bạn</h2>${f('m_n', 0, 'Tên hiển thị', 'Muốn app gọi là gì cũng được')}
    <div class="field"><label>Giới tính (để tính calo, vi chất, mỡ cơ thể)</label><div class="chips">${[['m', 'Nam'], ['f', 'Nữ']].map(([v, t]) => `<button class="chip ${s.sex === v ? 'on' : ''}" data-a="meSex" data-v="${v}">${t}</button>`).join('')}</div></div>
    <div class="grid2">${f('m_b', 1, 'Năm sinh', 'ví dụ 2000', 'numeric')}${f('m_h', 2, 'Chiều cao (cm)', 'ví dụ 170', 'decimal')}</div>
    ${kind === 'keep' ? '' : f('m_g', 3, `Cân nặng đích khi ${kind === 'cut' ? 'giảm' : 'tăng'} (kg, có thể bỏ trống)`, 'bỏ trống nếu chưa biết', 'decimal')}
    <button class="btn full" data-a="meSave">Lưu</button>`;
}
function measureSheet(s) {
  const d = s.date || today(), m = S.body.find(x => x.d === d) || {}, f = S.profile.sex === 'f', all = bodySorted().reverse().slice(0, 10);
  const inp = (id, label, v) => `<div class="field"><label>${label}</label><input class="inp" id="${id}" inputmode="decimal" value="${v || ''}"></div>`;
  return `<h2>Số đo cơ thể</h2>${dateBar(d)}<div class="grid2">${inp('b_w', 'Vòng eo (cm)', m.waist)}${inp('b_n', 'Vòng cổ (cm)', m.neck)}${f ? inp('b_h', 'Vòng hông (cm)', m.hip) : ''}</div>
    <div class="small mut" style="margin-bottom:14px">Đo buổi sáng, đứng thẳng, thả lỏng bụng. Eo: ngang rốn. Cổ: ngay dưới yết hầu.${f ? ' Hông: chỗ rộng nhất.' : ''} Mỗi 2 tuần đo một lần là đủ.</div><button class="btn full" data-a="measOk">Lưu cho ngày ${dmy(d)}</button>
    ${all.length ? `<h2>Đã đo</h2><div class="list">${all.map(x => { const p = navyFat(x, S.profile); return `<div class="it" data-a="shDate" data-v="${x.d}"><span class="grow">${dmy(x.d)}</span><span class="small">${[x.waist && `eo ${numVi(x.waist)}`, x.neck && `cổ ${numVi(x.neck)}`, f && x.hip && `hông ${numVi(x.hip)}`, p && `mỡ ≈ ${fmt(p)}%`].filter(Boolean).join(' · ')}</span><button class="del" data-a="measDel" data-v="${x.d}" aria-label="Xóa số đo ${dmy(x.d)}">${ic('trash')}</button></div>`; }).join('')}</div>` : ''}`;
}
function phaseSheet(s) {
  const P = S.profile, r = s.rate == null ? P.ratePct : s.rate, to = phaseKcal(r), kg = bodyWeight(), diff = r !== P.ratePct;
  return `<h2>Giai đoạn</h2><div class="small mut" style="margin-bottom:12px">Tốc độ tính theo % cân nặng mỗi tuần. App dựa vào đây để chỉnh calo mỗi tuần.</div>
    <div class="col">${PHASE_OPTS.map(([kd, v, n, d]) => `<button class="card tap" style="margin:0;text-align:left;${r === v ? 'border-color:var(--acc)' : ''}" data-a="phasePick" data-v="${v}"><b>${PHASES[kd][1]} ${n}</b> <span class="small mut">${rateTxtOf(v)}${v ? ` ≈ ${fmt(kg * Math.abs(v) / 100, 2)} kg` : ''}</span><div class="small mut">${d}</div></button>`).join('')}</div>
    ${diff ? `<div class="sug" style="margin:14px 0">Để đạt tốc độ này, calo nên đổi từ <b>${fmt(P.kcal)}</b> thành khoảng <b>${fmt(to)}</b> mỗi ngày.${to === kcalFloor() ? ' Đây là mức thấp nhất app cho phép.' : ''}</div>
    <button class="btn full" data-a="phaseOk" data-v="${to}">Đổi và dùng ${fmt(to)} kcal</button><button class="btn ghost full" style="margin-top:10px" data-a="phaseOk" data-v="">Đổi, giữ ${fmt(P.kcal)} kcal</button>` : ''}`;
}
/* thu ảnh về ô vuông 200 px để không tốn chỗ lưu */
function loadPhoto(file) {
  const url = URL.createObjectURL(file), im = new Image();
  im.onload = () => {
    const n = 200, s = Math.min(im.width, im.height), cv = document.createElement('canvas'); cv.width = cv.height = n;
    const x = cv.getContext('2d'); x.fillStyle = '#1d2845'; x.fillRect(0, 0, n, n); x.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, n, n);
    S.photo = cv.toDataURL('image/jpeg', .85); S.profile.avatar = 'photo'; URL.revokeObjectURL(url); save(); U.sheet = null; render(); cheer('ex', 'Avatar mới, quá xịn!');
  };
  im.onerror = () => { URL.revokeObjectURL(url); toast('Không đọc được ảnh này, thử ảnh JPG hoặc PNG'); };
  im.src = url;
}

const ME_ACT = {
  petPoke: () => {
    U.say = (U.say || 0) + 1; const l = petLines(), b = $('#petSay'), pic = $('.mepic'); b.textContent = l[U.say % l.length]; play('add');
    if (!calm()) { pic.classList.remove('boing'); void pic.offsetWidth; pic.classList.add('boing'); }
  },
  avPick: t => { S.profile.avatar = t.dataset.v; U.say = 1; save(); U.sheet = null; render(); cheer('add', t.dataset.v === 'photo' ? 'Đã đổi avatar' : `Chào ${avById(t.dataset.v).name}!`); },
  meEdit: () => { const P = S.profile; U.sheet = { type: 'me', sex: P.sex || 'm', v: [P.name || '', P.born || '', P.height ? numVi(P.height) : '', P.goalW ? numVi(P.goalW) : ''] }; render(); },
  meSex: t => { U.sheet.v = meVals(); U.sheet.sex = t.dataset.v; render(); },
  meSave: () => {
    const v = meVals(), P = S.profile, y = +today().slice(0, 4), born = v[1].trim() ? num(v[1]) : null, h = v[2].trim() ? num(v[2]) : null, g = v[3].trim() ? num(v[3]) : null, kg = bodyWeight(), kind = phaseKind();
    if (v[1].trim() && !(born >= y - 100 && born <= y - 12)) return toast('Năm sinh chưa hợp lý');
    if (v[2].trim() && !(h >= 120 && h <= 230)) return toast('Chiều cao tính bằng cm, ví dụ 170');
    if (v[3].trim() && !(g >= 30 && g <= 250)) return toast('Cân nặng đích chưa hợp lý');
    if (g && kind === 'cut' && g >= kg) return toast(`Đang giảm mỡ thì đích phải thấp hơn ${fmt(kg, 1)} kg`);
    if (g && kind === 'bulk' && g <= kg) return toast(`Đang tăng cơ thì đích phải cao hơn ${fmt(kg, 1)} kg`);
    if (g && h && kind === 'cut' && bmiOf(g, h) < 18.5) return toast(`Đích này quá thấp với chiều cao của bạn. Nên từ ${fmt(Math.ceil(18.5 * (h / 100) ** 2))} kg trở lên`);
    P.name = v[0].trim(); P.sex = U.sheet.sex;
    for (const [key, val] of [['born', born && Math.round(born)], ['height', h], ['goalW', g]]) if (val) P[key] = val; else delete P[key];
    save(); U.sheet = null; render(); cheer('add', 'Đã lưu hồ sơ');
  },
  measOk: () => {
    const d = U.sheet.date || today(), get = id => { const e = $(id); return e && e.value.trim() ? num(e.value) || -1 : null; }, m = { d, waist: get('#b_w'), neck: get('#b_n'), hip: get('#b_h') };
    if (!m.waist && !m.neck && !m.hip) return toast('Nhập ít nhất một số đo');
    if ((m.waist && !(m.waist >= 40 && m.waist <= 200)) || (m.neck && !(m.neck >= 20 && m.neck <= 70)) || (m.hip && !(m.hip >= 50 && m.hip <= 200))) return toast('Số đo tính bằng cm, kiểm tra lại giúp mình');
    const old = S.body.find(x => x.d === d); if (old && !$('#b_h')) m.hip = old.hip;
    S.body = S.body.filter(x => x.d !== d).concat(m); save(); U.sheet = null; render(); cheer('add', 'Đã ghi số đo');
  },
  measDel: t => { if (!confirm(`Xóa số đo ngày ${dmy(t.dataset.v)}?`)) return; S.body = S.body.filter(x => x.d !== t.dataset.v); save(); render(); },
  phasePick: t => { U.sheet.rate = +t.dataset.v; render(); const s = $('.sheet'); if (U.sheet.rate !== S.profile.ratePct) s.scrollTop = s.scrollHeight; },
  phaseOk: t => { setPhase(U.sheet.rate, +t.dataset.v || 0); U.sheet = null; render(); cheer('ex', `Giai đoạn: ${PHASES[phaseKind()][0].toLowerCase()}`); },
};
