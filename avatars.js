/* Avatar con vật vui, tự vẽ bằng SVG (không dùng ảnh meme có bản quyền). Mỗi con: [id, tên, nhóm, màu nền, hàm vẽ, câu cửa miệng]. */
const AV = (() => {
  const K = '#2a1f1b', p = (d, o = '') => `<path d="${d}" ${o}/>`, c = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`, e = (x, y, rx, ry, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;
  const ln = (d, w = 2.6, col = K) => p(d, `fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
  /* mắt */
  const EYE = {
    dot: () => c(37, 54, 4.6, K) + c(63, 54, 4.6, K) + c(38.6, 52.4, 1.5, '#fff') + c(64.6, 52.4, 1.5, '#fff'),
    big: () => c(37, 54, 8, K) + c(63, 54, 8, K) + c(40, 51, 3, '#fff') + c(66, 51, 3, '#fff') + c(34.6, 57, 1.5, '#fff') + c(60.6, 57, 1.5, '#fff'),
    side: () => e(37, 54, 8, 5.6, '#fff') + e(63, 54, 8, 5.6, '#fff') + c(41.6, 54.6, 3.8, K) + c(67.6, 54.6, 3.8, K) + ln('M28 49 L46 50.5 M54 50.5 L72 49', 3),
    shock: () => c(36, 53, 9.5, '#fff', `stroke="${K}" stroke-width="1.6"`) + c(64, 53, 9.5, '#fff', `stroke="${K}" stroke-width="1.6"`) + c(36, 53, 2.4, K) + c(64, 53, 2.4, K),
    cross: (col = K) => c(36, 53, 8.5, '#fff', `stroke="${K}" stroke-width="1.4"`) + c(64, 53, 8.5, '#fff', `stroke="${K}" stroke-width="1.4"`) + c(40.5, 55, 3.8, col) + c(60, 50, 3.8, col) + c(40.5, 55, 1.8, K) + c(60, 50, 1.8, K),
    sleep: () => ln('M30 54 Q37 60 44 54 M56 54 Q63 60 70 54', 3),
    happy: () => ln('M30 57 Q37 48 44 57 M56 57 Q63 48 70 57', 3.2),
    tear: () => EYE.big() + e(36, 68, 3.6, 5.6, '#7cc7ff') + e(65, 68, 3.6, 5.6, '#7cc7ff') + ln('M28 44 Q34 40 42 44 M58 44 Q66 40 72 44', 2.4),
    heart: () => [36, 64].map(x => p(`M${x} 62 C${x - 14} 53 ${x - 8} 43 ${x} 49 C${x + 8} 43 ${x + 14} 53 ${x} 62Z`, 'fill="#ff4d6d"')).join(''),
    cool: () => p('M22 46 H78 L75 58 Q72 64 63 64 Q54 64 52 53 H48 Q46 64 37 64 Q28 64 25 58Z', 'fill="#11131c"') + ln('M30 50 L36 58 M58 50 L64 58', 2.4, '#6f7fa8'),
    angry: () => EYE.dot() + ln('M28 45 L44 50 M72 45 L56 50', 3.6),
    half: () => e(37, 54, 7, 5.5, '#fff') + e(63, 54, 7, 5.5, '#fff') + c(37, 55.6, 3.6, K) + c(63, 55.6, 3.6, K) + p('M29 47 H45 V54 H29Z M55 47 H71 V54 H55Z', 'fill="var(--lid)"') + ln('M29.5 54 H44.5 M55.5 54 H70.5', 2.4),
  };
  /* miệng (y là vị trí mũi) */
  const M = {
    w: y => ln(`M50 ${y + 3} V${y + 6} M50 ${y + 6} Q45 ${y + 12} 40 ${y + 7} M50 ${y + 6} Q55 ${y + 12} 60 ${y + 7}`),
    flat: y => ln(`M43 ${y + 9} H57`),
    sad: y => ln(`M42 ${y + 12} Q50 ${y + 5} 58 ${y + 12}`),
    smirk: y => ln(`M42 ${y + 8} Q52 ${y + 13} 60 ${y + 5}`),
    open: y => e(50, y + 13, 9, 11, '#7a1f2e', `stroke="${K}" stroke-width="2"`) + e(50, y + 19, 6, 4.6, '#ff8fa3') + p(`M44 ${y + 5} L46.4 ${y + 9} L48.4 ${y + 4.4}Z M56 ${y + 5} L53.6 ${y + 9} L51.6 ${y + 4.4}Z`, 'fill="#fff"'),
    tongue: y => p(`M38 ${y + 4} Q50 ${y + 9} 62 ${y + 4} Q60 ${y + 17} 50 ${y + 17} Q40 ${y + 17} 38 ${y + 4}Z`, `fill="#7a1f2e" stroke="${K}" stroke-width="2" stroke-linejoin="round"`) + p(`M45 ${y + 12} Q50 ${y + 8} 55 ${y + 12} V${y + 20} Q50 ${y + 26} 45 ${y + 20}Z`, 'fill="#ff8fa3"'),
    blep: y => M.w(y) + p(`M46.5 ${y + 9} H53.5 V${y + 13} Q50 ${y + 18} 46.5 ${y + 13}Z`, 'fill="#ff8fa3"'),
    grit: y => p(`M39 ${y + 5} H61 V${y + 13} H39Z`, `fill="#fff" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"`) + ln(`M46 ${y + 5} V${y + 13} M54 ${y + 5} V${y + 13} M39 ${y + 9} H61`, 1.6),
  };
  const nose = (y, col = '#e8788a') => p(`M46 ${y - 1.5} H54 L50 ${y + 3}Z`, `fill="${col}" stroke="${col}" stroke-width="1.6" stroke-linejoin="round"`);
  const whisk = (col = K) => ln('M14 58 L27 60 M13 66 L27 65 M86 58 L73 60 M87 66 L73 65', 1.5, col);
  const lid = col => `<g style="--lid:${col}">`;
  const cat = (fur, inn, eye, mouth, o = {}) => (o.back || '') + p('M18 50 L20 13 L45 29Z M82 50 L80 13 L55 29Z', `fill="${fur}" stroke="${fur}" stroke-width="5" stroke-linejoin="round"`) + p('M24 38 L25 21 L37 30Z M76 38 L75 21 L63 30Z', `fill="${inn}"`)
    + e(50, 57, 35, 30, fur) + (o.mark || '') + (o.muz === 0 ? '' : e(50, 69, 15, 10, o.muz || '#fff', 'opacity=".75"')) + lid(fur) + EYE[eye]() + '</g>' + nose(63, o.nose) + M[mouth](63) + whisk(o.wh) + (o.top || '');
  const dog = (fur, face, eye, mouth, o = {}) => (o.back || '') + (o.flop ? '' : p('M19 48 L21 15 L43 29Z M81 48 L79 15 L57 29Z', `fill="${o.ear || fur}" stroke="${o.ear || fur}" stroke-width="6" stroke-linejoin="round"`))
    + e(50, 56, 34, 31, fur) + (o.mark || '') + (face ? p('M20 60 Q24 48 37 60 Q50 44 63 60 Q76 48 80 60 Q78 88 50 88 Q22 88 20 60Z', `fill="${face}"`) : '') + (o.flop ? p('M21 32 Q5 36 9 66 Q12 76 21 68 Q27 52 30 34Z M79 32 Q95 36 91 66 Q88 76 79 68 Q73 52 70 34Z', `fill="${o.flop}"`) : '')
    + lid(fur) + EYE[eye](o.iris) + '</g>' + e(50, 64, 6.4, 4.6, K) + c(48, 62.6, 1.3, '#fff') + M[mouth](66) + (o.top || '');
  const blush = c(26, 66, 5, '#ff9fb0', 'opacity=".7"') + c(74, 66, 5, '#ff9fb0', 'opacity=".7"');
  const band = col => p('M19 41 Q50 27 81 41 L80 49 Q50 35 20 49Z', `fill="${col}"`) + p('M80 44 L94 38 L90 47 L95 54 L80 49Z', `fill="${col}"`);
  const bell = '<g transform="rotate(-14 50 90)">' + p('M28 87 H72 V92 H28Z', 'fill="#c9d3ea"') + p('M20 78 H29 V101 H20Z M71 78 H80 V101 H71Z', 'fill="#3b4664"') + p('M14 82 H20 V97 H14Z M80 82 H86 V97 H80Z', 'fill="#56648c"') + '</g>';
  const tabby = ln('M50 30 V40 M42 31 L43.5 39 M58 31 L56.5 39 M17 52 L25 54 M83 52 L75 54', 3.4, '#b8621f');

  return [
    ['meongau', 'Mèo ngầu', 'Mèo', '#ffcf5a', () => cat('#f39a3d', '#ffc9b0', 'cool', 'smirk', { mark: tabby, top: ln('M30 84 Q50 98 70 84', 4, '#ffe27a') + c(50, 92, 4.5, '#ffe27a') }), 'Tạ nặng hay nhẹ, quan trọng là thần thái.'],
    ['meokhoc', 'Mèo mếu', 'Mèo', '#8ec5ff', () => cat('#f4efe6', '#ffc4cc', 'tear', 'sad', { mark: p('M20 40 Q30 24 44 30 Q40 46 22 52Z', 'fill="#d9a066"') }), 'Hôm nay… tập chân… thật à…'],
    ['meohet', 'Mèo gào', 'Mèo', '#ff8fa3', () => cat('#ffffff', '#ffc4cc', 'shock', 'open', { muz: '#f1f1f6', top: ln('M8 26 L14 32 M5 42 L12 43 M92 26 L86 32 M95 42 L88 43', 3, '#fff') }), 'MỘT REP NỮAAAA!'],
    ['meoluom', 'Mèo lườm', 'Mèo', '#b7a6ff', () => cat('#8d93a6', '#d9b3bd', 'side', 'flat', { muz: '#c9cdd9' }), 'Tưởng tôi không thấy bạn bỏ set cuối à.'],
    ['meobanhmi', 'Mèo bánh mì', 'Mèo', '#9be0c0', () => cat('#f7b267', '#ffc9b0', 'half', 'w', { back: p('M8 30 Q2 6 28 6 H72 Q98 6 92 30 Q92 36 88 38 V90 Q88 96 82 96 H18 Q12 96 12 90 V38 Q8 36 8 30Z', 'fill="#c67a35"') + p('M14 29 Q9 12 29 12 H71 Q91 12 86 29 Q86 34 82 35 V90 H18 V35 Q14 34 14 29Z', 'fill="#ffe3ad"') }), 'Tinh bột không có lỗi, lỗi là ở số lượng.'],
    ['meogym', 'Mèo cử tạ', 'Mèo', '#ff9a76', () => cat('#5d6478', '#c98f9d', 'angry', 'grit', { muz: '#8a91a6', top: band('#ff4d5e') + bell }), 'Không pain không pate.'],
    ['meongu', 'Mèo ngủ', 'Mèo', '#7f8fd8', () => cat('#e9d8c3', '#ffc4cc', 'sleep', 'blep', { mark: p('M34 30 Q50 22 66 30 Q60 42 50 42 Q40 42 34 30Z', 'fill="#8a5a3c"'), top: `<g fill="#fff" font-family="system-ui,sans-serif" font-weight="800"><text x="76" y="24" font-size="16">Z</text><text x="88" y="13" font-size="11">z</text></g>` }), 'Ngủ đủ 7 tiếng cũng là tập.'],
    ['meotim', 'Mèo mê gym', 'Mèo', '#ffb3cf', () => cat('#ffe9d6', '#ffb3c1', 'heart', 'w', { top: blush }), 'Yêu nhất câu: hôm nay tập ngực.'],
    ['meovua', 'Mèo hoàng thượng', 'Mèo', '#6fd3c7', () => cat('#2f3142', '#7a5566', 'half', 'smirk', { muz: '#4a4d63', wh: '#c9cdd9', top: p('M30 28 L27 6 L39 16 L50 2 L61 16 L73 6 L70 28Z', 'fill="#ffd34d" stroke="#e0a800" stroke-width="2" stroke-linejoin="round"') + c(50, 20, 3, '#ff4d6d') }), 'Con sen, mang ức gà tới đây.'],
    ['meongo', 'Mèo đơ', 'Mèo', '#c9e265', () => cat('#f3b06b', '#ffc9b0', 'cross', 'blep', { mark: tabby }), 'Đang đếm rep thì quên mất số mấy.'],
    ['shiba', 'Shiba cười đểu', 'Chó', '#ffd98a', () => dog('#e39a4c', '#fff4e3', 'side', 'smirk', { mark: c(37, 42, 4, '#fff4e3') + c(63, 42, 4, '#fff4e3') }), 'Wow. Cơ bắp. Rất tập. Nhiều đạm.'],
    ['husky', 'Husky ngáo', 'Chó', '#a9d6ff', () => dog('#596273', '#ffffff', 'cross', 'tongue', { iris: '#58b7ff', mark: p('M46 26 L50 46 L54 26Z', 'fill="#fff"') }), 'Ai bảo nghỉ 90 giây? Chạy quanh phòng đi!'],
    ['corgi', 'Corgi hí hửng', 'Chó', '#ffc2a1', () => dog('#ea9a4a', '#ffffff', 'happy', 'tongue', { mark: p('M44 26 Q50 40 56 26 L58 60 H42Z', 'fill="#fff"') + blush }), 'Chân ngắn nên squat xuống nhanh lắm.'],
    ['pug', 'Pug chán đời', 'Chó', '#c8bfe8', () => dog('#e2c49b', '', 'big', 'sad', { flop: '#4a3a33', mark: e(50, 70, 19, 15, '#4a3a33') + ln('M40 36 Q50 42 60 36 M42 30 Q50 35 58 30', 2.4, '#b89468') }), 'Đi bộ 30 phút… rồi còn đi về nữa.'],
    ['golden', 'Golden cổ vũ', 'Chó', '#8fe3a8', () => dog('#f0c274', '#fbe3b4', 'happy', 'tongue', { flop: '#d79c48', top: band('#3a78e6') }), 'Bạn làm được mà! Bạn giỏi nhất! Gâu!'],
    ['poodle', 'Poodle sang chảnh', 'Chó', '#ff9fc6', () => dog('#c98d62', '', 'cool', 'flat', { flop: '#a86f47', back: '', mark: [[34, 24, 11], [50, 18, 13], [66, 24, 11]].map(a => c(a[0], a[1], a[2], '#b57a50')).join('') + e(50, 70, 17, 12, '#dba981') }), 'Tôi tập để mặc áo ba lỗ thôi.'],
    ['capy', 'Capybara chill', 'Con khác', '#9ad8d0', () => c(27, 30, 7, '#7d5636') + c(73, 30, 7, '#7d5636') + p('M20 48 Q20 24 50 24 Q80 24 80 48 V72 Q80 92 50 92 Q20 92 20 72Z', 'fill="#a9764b"') + p('M29 62 Q29 54 50 54 Q71 54 71 62 V76 Q71 88 50 88 Q29 88 29 76Z', 'fill="#8d5f3a"') + ln('M27 46 H39 M61 46 H73', 3.4) + e(43, 63, 2.6, 3.6, K) + e(57, 63, 2.6, 3.6, K) + ln('M50 70 V76 M40 76 Q45 82 50 76 Q55 82 60 76') + c(50, 14, 11, '#ff9d2e') + p('M50 5 Q58 -1 62 5 Q56 9 50 5Z', 'fill="#4fae5a"'), 'Bình tĩnh. Mỡ rồi cũng đi.'],
    ['ham', 'Hamster phồng má', 'Con khác', '#ffe08a', () => c(27, 28, 10, '#e0a566') + c(73, 28, 10, '#e0a566') + c(27, 28, 5.4, '#ffc4cc') + c(73, 28, 5.4, '#ffc4cc') + e(50, 58, 38, 33, '#eab676') + e(28, 68, 18, 16, '#fff3df') + e(72, 68, 18, 16, '#fff3df') + e(50, 66, 14, 14, '#fff3df') + EYE.dot() + nose(62) + M.w(62) + e(22, 66, 5, 4, '#ff9fb0', 'opacity=".7"') + e(78, 66, 5, 4, '#ff9fb0', 'opacity=".7"'), 'Bữa phụ thôi mà, có 500 kcal à.'],
    ['ech', 'Ếch vô tri', 'Con khác', '#d6f27a', () => c(30, 30, 15, '#58b45c') + c(70, 30, 15, '#58b45c') + e(50, 60, 40, 30, '#58b45c') + e(50, 74, 28, 14, '#c9ecb0') + c(30, 29, 10, '#fff') + c(70, 29, 10, '#fff') + c(33, 31, 4.6, K) + c(67, 27, 4.6, K) + ln('M20 58 Q50 72 80 58', 3) + c(45, 50, 1.4, K) + c(55, 50, 1.4, K) + blush, 'Ộp. Hôm nay cũng tính là đã khởi động.'],
    ['vit', 'Vịt cầm đầu', 'Con khác', '#8fc7ff', () => e(50, 54, 33, 36, '#ffdf4d') + p('M46 20 Q44 8 52 6 Q50 12 58 8 Q58 16 52 20Z', 'fill="#ffdf4d"') + EYE.angry().replace(/54/g, '48') + p('M28 62 Q50 50 72 62 Q76 68 70 72 Q50 82 30 72 Q24 68 28 62Z', 'fill="#ff9330"') + ln('M29 67 Q50 72 71 67', 2.4, '#c9661a'), 'Cạp cạp. Nghĩa là: tăng tạ đi.'],
    ['gautruc', 'Gấu trúc hết pin', 'Con khác', '#ffb199', () => c(23, 27, 13, '#26262e') + c(77, 27, 13, '#26262e') + e(50, 56, 37, 34, '#fff') + e(34, 55, 11, 13, '#26262e', 'transform="rotate(24 34 55)"') + e(66, 55, 11, 13, '#26262e', 'transform="rotate(-24 66 55)"') + ln('M29 55 Q35 60 41 55 M59 55 Q65 60 71 55', 2.8, '#fff') + e(50, 68, 5, 3.6, '#26262e') + M.flat(66) + e(74, 78, 3.4, 5.4, '#7cc7ff'), 'Pin còn 2%. Nhưng vẫn đi tập.'],
    ['canhcut', 'Cánh cụt đi làm', 'Con khác', '#c3e4ff', () => e(50, 56, 36, 38, '#2c3550') + p('M50 38 Q34 22 24 44 Q18 80 50 90 Q82 80 76 44 Q66 22 50 38Z', 'fill="#fff"') + EYE.shock() + p('M42 64 H58 L50 74Z', 'fill="#ffa630" stroke="#ffa630" stroke-width="3" stroke-linejoin="round"') + p('M46 82 H54 L57 100 H43Z', 'fill="#ff4d5e"'), 'Tan làm là tới phòng gym liền, sếp ơi.'],
  ].map(([id, name, group, bg, draw, say]) => ({ id, name, group, say, svg: `<svg viewBox="0 0 100 100" role="img" aria-label="${name}"><rect width="100" height="100" fill="${bg}"/><g transform="translate(6.5 8) scale(.87)">${draw()}</g></svg>` }));
})();
const avById = id => AV.find(a => a.id === id) || AV[0];
/* ảnh tự chọn (S.photo) được ưu tiên khi avatar = 'photo' */
const avatarHTML = () => S.profile && S.profile.avatar === 'photo' && S.photo ? `<img src="${esc(S.photo)}" alt="Ảnh của bạn">` : avById(S.profile && S.profile.avatar).svg;
