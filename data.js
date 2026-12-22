/* Dữ liệu tĩnh: chương trình tập, món ăn, vi chất, bài học. Số liệu tập & macro lấy từ file Excel Phase 1 của người dùng. */

const DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const DOW_FULL = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
const MEALS = ['Sáng', 'Trưa', 'Phụ', 'Tối'];

/* type: w = kg×reps | bw = tạ thêm + trọng lượng cơ thể | bwonly = chỉ reps | time = giây
   inc = bước tăng tạ; main = bài chính theo dõi e1RM */
function E(id, name, sets, min, max, type, inc, o) {
  return Object.assign({ id, name, sets, min, max, type, inc: inc || 0, rest: type === 'time' ? 60 : 90 }, o || {});
}

const PROGRAM = {
  name: 'Upper/Lower 6 buổi',
  sub: 'Phase 1 · sức mạnh + phì đại',
  days: [
    { id: 'T2', dow: 1, name: 'Chân nặng', tag: 'Lower Strength', ex: [
      E('broad', 'Broad Jump', 3, 4, 4, 'bwonly', 0, { rest: 90 }),
      E('squat', 'Back Squat (tạ đòn)', 4, 4, 4, 'w', 5, { main: true, rest: 150 }),
      E('rdl_b', 'RDL (tạ đòn)', 3, 5, 5, 'w', 5, { main: true, rest: 120 }),
      E('hipthrust', 'Hip Thrust (tạ đòn)', 3, 8, 8, 'w', 5, { rest: 120 }),
      E('isosquat', 'Isometric Squat Hold', 3, 25, 30, 'time', 0),
      E('abd', 'Hip Abductor + Adductor', 3, 12, 15, 'w', 2.5),
    ] },
    { id: 'T3', dow: 2, name: 'Đẩy nặng', tag: 'Push Strength', ex: [
      E('plyo', 'Plyo Push-up', 3, 5, 5, 'bwonly', 0, { rest: 90 }),
      E('bench', 'Bench Press (tạ đòn)', 4, 4, 4, 'w', 2.5, { main: true, rest: 150 }),
      E('incline_b', 'Incline Bench (tạ đòn)', 3, 5, 5, 'w', 2.5, { rest: 120 }),
      E('wdip', 'Weighted Dip', 3, 6, 8, 'bw', 1.25, { main: true, rest: 120 }),
      E('facepull', 'Face Pull', 3, 15, 20, 'w', 2.5),
      E('hang', 'Dead Hang', 3, 25, 30, 'time', 0),
    ] },
    { id: 'T4', dow: 3, name: 'Kéo nặng', tag: 'Pull Strength', ex: [
      E('expull', 'Explosive Pull-up', 3, 4, 4, 'bwonly', 0, { rest: 90 }),
      E('wpull', 'Weighted Pull-up', 4, 5, 5, 'bw', 2.5, { main: true, rest: 150 }),
      E('row_b', 'Barbell Row', 4, 6, 6, 'w', 2.5, { main: true, rest: 120 }),
      E('reardelt', 'Cable Rear Delt (bắn cung)', 3, 15, 15, 'w', 2.5),
      E('grip', 'Grip Hold (5 ngón)', 3, 20, 40, 'time', 0),
      E('neck', 'Neck curl / extension', 2, 12, 15, 'w', 1.25),
    ] },
    { id: 'T5', dow: 4, name: 'Đẩy phì đại', tag: 'Push Hypertrophy', ex: [
      E('incline_d', 'Incline Bench (tạ đơn)', 4, 8, 12, 'w', 2, { rest: 120 }),
      E('fly', 'Cable Fly', 3, 12, 15, 'w', 2.5),
      E('lateral', 'Lateral Raise', 3, 15, 15, 'w', 1),
      E('pushdown', 'Tricep Pushdown', 3, 12, 15, 'w', 2.5),
      E('skull', 'Skull Crusher', 3, 10, 12, 'w', 2.5),
      E('cablecrunch', 'Cable Crunch', 3, 12, 15, 'w', 2.5),
      E('hang2', 'Dead Hang (ngắn)', 2, 15, 20, 'time', 0),
    ] },
    { id: 'T6', dow: 5, name: 'Chân phì đại', tag: 'Lower Hypertrophy', ex: [
      E('hack', 'Hack Squat / Leg Press', 3, 10, 12, 'w', 5, { rest: 120 }),
      E('hamcurl', 'Hamstring Curl (máy)', 3, 12, 15, 'w', 2.5),
      E('rdl_d', 'RDL (tạ đơn)', 3, 10, 12, 'w', 2),
      E('nordic', 'Nordic Curl', 3, 6, 8, 'bwonly', 0, { rest: 90 }),
      E('abd2', 'Hip Abductor + Adductor', 3, 15, 15, 'w', 2.5),
      E('sidecable', 'Side Cable Leg Raise', 3, 15, 15, 'w', 1.25),
      E('calf', 'Calf Raise (chậm, giữ đỉnh)', 2, 12, 12, 'w', 2.5),
    ] },
    { id: 'T7', dow: 6, name: 'Kéo phì đại', tag: 'Pull Hypertrophy', ex: [
      E('pullup', 'Pull-up (volume)', 4, 8, 12, 'bw', 1.25, { rest: 120 }),
      E('mrow', 'Machine Row', 3, 10, 12, 'w', 2.5),
      E('dbrow', 'Dumbbell Row', 3, 10, 12, 'w', 2),
      E('reardelt2', 'Cable Rear Delt (bắn cung)', 3, 15, 20, 'w', 2.5),
      E('hlr', 'Weighted Hanging Leg Raise', 3, 10, 12, 'w', 1),
      E('lsit', 'L-sit hold', 3, 5, 10, 'time', 0),
      E('forearm', 'Cẳng tay (vật tay trong/ngoài)', 3, 12, 15, 'w', 1.25),
    ] },
  ],
};

const CARDIO = ['Đi bộ', 'Đi bộ dốc (máy chạy)', 'Chạy bộ', 'Đạp xe', 'Nhảy dây', 'Elliptical', 'Bơi', 'Leo cầu thang', 'Cầu lông / bóng'];

/* 22 vi chất theo mức khuyến nghị cho nam trưởng thành (DRI). max = giới hạn trên (natri). */
const MICROS = [
  { k: 'na', n: 'Natri', u: 'mg', t: 2300, max: true, g: 'Khoáng chất' },
  { k: 'k', n: 'Kali', u: 'mg', t: 3400, g: 'Khoáng chất' },
  { k: 'ca', n: 'Canxi', u: 'mg', t: 1000, g: 'Khoáng chất' },
  { k: 'mg', n: 'Magie', u: 'mg', t: 420, g: 'Khoáng chất' },
  { k: 'fe', n: 'Sắt', u: 'mg', t: 8, g: 'Khoáng chất' },
  { k: 'zn', n: 'Kẽm', u: 'mg', t: 11, g: 'Khoáng chất' },
  { k: 'p', n: 'Phốt pho', u: 'mg', t: 700, g: 'Khoáng chất' },
  { k: 'cu', n: 'Đồng', u: 'mg', t: 0.9, g: 'Khoáng chất' },
  { k: 'mn', n: 'Mangan', u: 'mg', t: 2.3, g: 'Khoáng chất' },
  { k: 'se', n: 'Selen', u: 'µg', t: 55, g: 'Khoáng chất' },
  { k: 'va', n: 'Vitamin A', u: 'µg', t: 900, g: 'Vitamin' },
  { k: 'vc', n: 'Vitamin C', u: 'mg', t: 90, g: 'Vitamin' },
  { k: 'vd', n: 'Vitamin D', u: 'µg', t: 15, g: 'Vitamin' },
  { k: 've', n: 'Vitamin E', u: 'mg', t: 15, g: 'Vitamin' },
  { k: 'vk', n: 'Vitamin K', u: 'µg', t: 120, g: 'Vitamin' },
  { k: 'b1', n: 'Vitamin B1', u: 'mg', t: 1.2, g: 'Vitamin' },
  { k: 'b2', n: 'Vitamin B2', u: 'mg', t: 1.3, g: 'Vitamin' },
  { k: 'b3', n: 'Vitamin B3', u: 'mg', t: 16, g: 'Vitamin' },
  { k: 'b5', n: 'Vitamin B5', u: 'mg', t: 5, g: 'Vitamin' },
  { k: 'b6', n: 'Vitamin B6', u: 'mg', t: 1.3, g: 'Vitamin' },
  { k: 'b9', n: 'Folate (B9)', u: 'µg', t: 400, g: 'Vitamin' },
  { k: 'b12', n: 'Vitamin B12', u: 'µg', t: 2.4, g: 'Vitamin' },
];
/* mức của nữ 19–50 tuổi, chỉ ghi những chất khác nam (DRI) */
const MICRO_F = { k: 2600, mg: 310, fe: 18, zn: 8, mn: 1.8, va: 700, vc: 75, vk: 90, b1: 1.1, b2: 1.1, b3: 14 };
const MICRO_KEYS = MICROS.map(m => m.k);

/* Món ăn: per100 = calo, đạm, carb, béo trên 100 g (đúng trạng thái đã ghi: sống/chín).
   micro = 22 vi chất trên 100 g, đọc từ H1T MICRO (nguồn gốc USDA / Bảng TPDD Việt Nam / ASEAN).
   Giá trị null = nguồn không có số liệu. */
function F(id, name, state, group, kcal, p, c, f, fiber, o) {
  return Object.assign({ id, name, state, group, per100: { kcal, p, c, f, fiber: fiber || 0 }, micro: null }, o || {});
}
/* Thứ tự: na k ca mg fe zn p cu mn se | va vc vd ve vk | b1 b2 b3 b5 b6 b9 b12 */
function M(...a) { const o = {}; MICRO_KEYS_ORDER.forEach((k, i) => { if (a[i] != null) o[k] = a[i]; }); return o; }
const MICRO_KEYS_ORDER = ['na', 'k', 'ca', 'mg', 'fe', 'zn', 'p', 'cu', 'mn', 'se', 'va', 'vc', 'vd', 've', 'vk', 'b1', 'b2', 'b3', 'b5', 'b6', 'b9', 'b12'];
function withM(f, m, note) { f.micro = m; if (note) f.note = note; return f; }
const sc = (m, k) => { const o = {}; for (const x in m) o[x] = Math.round(m[x] * k * 100) / 100; return o; };

const FOODS = [
  withM(F('com', 'Cơm trắng', 'chín', 'Tinh bột', 130, 2.7, 28, 0.3, 0.4), M(1, 35, 10, 12, 0.2, 0.49, 43, 0.07, 0.47, 7.5, 0, 0, 0, 0.04, 0, 0.02, 0.01, 0.4, 0.39, 0.09, 3, 0)),
  withM(F('gao', 'Gạo tẻ (hạt khô)', 'sống', 'Tinh bột', 346, 7.9, 76.3, 1, 1.3), M(5, 241, 30, 14, 1.3, 1.5, 104, 0.23, 0.9, 31.8, null, null, null, null, null, 0.1, 0.03, 1.6, 1.3, 0.15, 9, null), 'Gạo ST25 (Bảng TPDD Việt Nam), thiếu vitamin A/C/D/E/K, B12.'),
  withM(F('uc', 'Ức gà fillet (áp chảo)', 'chín', 'Đạm', 165, 31, 0, 3.6), M(74, 256, 15, 29, 1, 1, 228, 0.05, 0.02, 27.6, 6, 0, 0.1, 0.27, 0.3, 0.07, 0.11, 13.7, 0.96, 0.6, 4, 0.34)),
  withM(F('uc_song', 'Ức gà (sống)', 'sống', 'Đạm', 120, 22.5, 0, 2.6), M(45, 334, 5, 28, 0.37, 0.68, 213, 0.04, 0.01, 22.8, 9, 0, 0, 0.56, 0, 0.09, 0.18, 9.6, 1.5, 0.81, 9, 0.21)),
  Object.assign(withM(F('trung', 'Trứng gà (ốp la)', 'chín', 'Đạm', 155, 13, 1.1, 11), sc(M(88, 64.6, 26.4, 5.5, 0.8, 0.59, 91.4, 0.03, 0.01, 14.1, 93.1, 0, 0.94, 0.56, 2.4, 0.02, 0.21, 0.03, 0.71, 0.08, 21.7, 0.41), 2.353), 'Vi chất tính từ trứng ốp la (USDA), 1 quả ≈ 42 g ăn được.'), { maxG: 180 }),
  Object.assign(withM(F('trung_song', 'Trứng gà (sống)', 'sống', 'Đạm', 143, 12.6, 0.7, 9.5), sc(M(65.6, 63.8, 25.9, 5.5, 0.81, 0.6, 91.5, 0.03, 0.01, 14.2, 73.9, 0, 0.92, 0.49, 0.14, 0.02, 0.21, 0.03, 0.71, 0.08, 21.7, 0.41), 2.174), '1 quả ≈ 46 g ăn được.'), { maxG: 180 }),
  withM(F('canuc', 'Cá nục (áp chảo)', 'chín', 'Đạm', 143, 20, 0, 6.5), M(130, 479, 106, 51.3, 4.1, 2.2, 200, 0.26, 0.09, 45.6, 18.8, null, null, 0.71, 0.13, 0.06, 0.29, 15.8, 0.77, 0.16, 11.3, 0.78), 'Vi chất theo cá nục nướng (Bảng TPDD Việt Nam), thiếu vitamin C và D.'),
  withM(F('sua', 'Sữa tươi không đường', '', 'Sữa & chế phẩm', 42, 3.4, 5, 1), M(38, 150, 123, 11.9, 0, 0.41, 101, null, 0, 1.9, 32, null, 1, 0.05, null, 0.06, 0.14, 0.1, 0.36, 0.06, 0, 0.54), 'Vi chất theo sữa tươi nguyên kem (USDA); calo/đạm của bạn là loại ít béo nên chỉ gần đúng.'),
  F('bo', 'Bơ Tường An', '', 'Chất béo & hạt', 717, 0.5, 0.7, 81, 0, { skipMicro: true }),
  withM(F('dau', 'Dầu ăn (dầu nành)', '', 'Chất béo & hạt', 884, 0, 0, 100), M(0, 0, 0, 0, 0.05, 0.01, 0, 0, 0, 0, 0, 0, 0, 8.2, 184, 0, 0, 0, 0, 0, 0, 0)),
  withM(F('duachuot', 'Dưa chuột', 'sống', 'Rau củ', 15, 0.7, 3.6, 0.1, 0.5), M(2, 147, 16, 13, 0.28, 0.2, 24, 0.04, 0.08, 0.3, 5, 2.8, 0, 0.03, 16.4, 0.03, 0.03, 0.1, 0.26, 0.04, 7, 0)),
  withM(F('cachua', 'Cà chua', 'sống', 'Rau củ', 18, 0.9, 3.9, 0.2, 1.2), M(5, 237, 10, 11, 0.27, 0.17, 24, 0.06, 0.11, 0, 42, 13.7, 0, 0.54, 7.9, 0.04, 0.02, 0.59, 0.09, 0.08, 15, 0)),
  withM(F('raude', 'Rau dền', 'sống', 'Rau củ', 23, 2.5, 4, 0.3, 2.2), M(20, 611, 215, 55, 2.3, 0.9, 50, 0.16, 0.89, 0.9, 146, 43.3, 0, null, 1140, 0.03, 0.16, 0.66, 0.06, 0.19, 85, 0), 'Thiếu vitamin E.'),
  withM(F('mongtoi', 'Mồng tơi', 'sống', 'Rau củ', 23, 3, 2.7, 0.8), M(55, 256, 124, 48, 1.5, 0.3, 36, 0.11, 0.26, 0.9, 58, 5.9, 0, null, null, 0.11, 0.13, 0.79, 0.14, 0.09, 114, 0), 'Thiếu vitamin E và K.'),
  withM(F('bido', 'Bí đỏ (nấu chín)', 'chín', 'Rau củ', 26, 1, 6.5, 0.1, 0.5), M(1, 340, 21, 12, 0.8, 0.32, 44, 0.13, 0.13, 0.3, 426, 9, 0, 1.1, 1.1, 0.05, 0.11, 0.6, 0.3, 0.06, 16, 0), 'Calo theo bí đỏ sống (26 kcal), vi chất cũng theo bí đỏ sống.'),
  withM(F('cuden', 'Củ dền (luộc)', 'chín', 'Rau củ', 44, 1.7, 10, 0.2, 2), M(77, 305, 16, 23, 0.79, 0.35, 38, 0.07, 0.33, 0.7, 2, 3.6, 0, 0.04, 0.2, 0.03, 0.04, 0.33, 0.14, 0.07, 80, 0)),
  withM(F('thanhlong', 'Thanh long', 'sống', 'Trái cây', 60, 1.2, 13, 0.4, 3), M(18, 268, 10, null, 0.4, 0.3, 32, null, null, null, 0, 17, null, null, null, 0.03, 0.02, 0.3, null, null, null, null), 'Nguồn (thanh long ruột đỏ, ASEAN) chỉ có một phần vi chất.'),
  withM(F('dua', 'Dứa tươi', 'sống', 'Trái cây', 50, 0.5, 13, 0.1, 1.4), M(1, 109, 13, 12, 0.29, 0.12, 8, 0.11, 0.93, 0.1, 3, 47.8, 0, 0.02, 0.7, 0.08, 0.03, 0.5, 0.21, 0.11, 18, 0)),
];

/* Bài học ngắn (nội dung tự viết). Slide: {t:'text', h, b} hoặc {t:'quiz', q, o:[...], a:index, why} */
const LESSONS = [
  { id: 'how', cat: 'Bắt đầu', title: 'Kế hoạch tự điều chỉnh thế nào', min: 2, slides: [
    { h: 'Kế hoạch không cố định', b: 'Mỗi tuần app so sánh tốc độ giảm cân thực tế với tốc độ bạn chọn, rồi chỉnh calo và bài tập cho khớp.' },
    { h: 'Dựa trên trung bình', b: 'App không phản ứng với một lần cân. Nó dùng trung bình 7 ngày để biết cân nặng thật sự đang đi đâu.' },
    { h: 'Cần ít nhất 3 lần cân và 4 ngày ghi ăn', b: 'Đủ dữ liệu thì mới có check-in tuần. Thiếu dữ liệu thì app giữ nguyên kế hoạch, không đoán bừa.' },
    { h: 'Bài tập cũng đi theo', b: 'Bài có trọng lượng cơ thể (kéo xà, dip) sẽ gợi ý lại mức tạ thêm khi bạn nhẹ đi, để tổng tải không tụt. Khi bạn mệt tích lũy, app đề xuất bớt 1 set.' },
  ] },
  { id: 'weigh', cat: 'Cân nặng', title: 'Cân mỗi ngày: chỉ là dữ liệu', min: 3, slides: [
    { h: 'Một con số không nói lên gì', b: 'Cân nặng hôm nay lên xuống vài trăm gram là chuyện bình thường. Nước, muối, lượng thức ăn trong ruột đều đổi trong ngày.' },
    { t: 'quiz', q: 'Điều nào ảnh hưởng đến số cân của bạn sáng mai?', o: ['Bữa tối ăn muộn hay sớm', 'Lượng nước và muối', 'Giấc ngủ', 'Tất cả những điều trên'], a: 3, why: 'Tất cả đều làm cân nặng dao động trong ngày mà không liên quan đến mỡ.' },
    { h: 'Cân cùng điều kiện', b: 'Cân buổi sáng, sau khi đi vệ sinh, trước khi ăn uống, cùng loại quần áo. Cân đều mỗi ngày rồi để app lấy trung bình.' },
  ] },
  { id: 'fullness', cat: 'Ăn uống', title: 'Thiếu calo mà vẫn no', min: 3, slides: [
    { h: 'No không đến từ calo', b: 'Cảm giác no phụ thuộc nhiều vào lượng thức ăn, chất xơ và đạm. Rau, canh, trái cây nguyên quả no lâu mà ít calo.' },
    { h: 'Đạm ở mọi bữa', b: 'Đạm no lâu hơn tinh bột và béo, lại giúp giữ cơ khi ăn thiếu calo. Chia đạm đều các bữa.' },
    { h: 'Ăn chậm, ăn có tập trung', b: 'Não cần khoảng 15 – 20 phút để nhận tín hiệu no. Bỏ điện thoại khi ăn giúp bạn ăn ít hơn mà không phải cố.' },
  ] },
  { id: 'cravings', cat: 'Ăn uống', title: 'Thèm ăn và lỡ ăn quá đà', min: 4, slides: [
    { h: 'Thèm là bình thường', b: 'Khi ăn thiếu calo, cơ thể đòi ăn nhiều hơn. Đó là phản ứng sinh học, không phải thiếu ý chí.' },
    { h: 'Đừng cấm hẳn món nào', b: 'Cấm tuyệt đối thường làm bạn thèm hơn và dễ ăn bù. Xếp món bạn thích vào kế hoạch với lượng vừa phải.' },
    { h: 'Lỡ ăn quá thì sao', b: 'Vẫn ghi lại đầy đủ. Một bữa vượt không làm hỏng cả tuần, nhưng bỏ ghi thì app mất dữ liệu để điều chỉnh cho bạn.' },
  ] },
  { id: 'eatout', cat: 'Ăn uống', title: 'Ăn ngoài quán', min: 3, slides: [
    { h: 'Ước lượng, đừng bỏ trống', b: 'Ăn ngoài khó cân chính xác. Ghi gần đúng vẫn tốt hơn không ghi, vì cái bạn cần là xu hướng cả tuần.' },
    { h: 'Hỏi bản thân hai điều', b: 'Phần đạm có đủ chưa? Phần cơm hoặc bún có to hơn phần bạn hay ăn ở nhà không? Quán thường cho nhiều tinh bột và dầu hơn bạn nghĩ.' },
    { h: 'Bù ở các bữa còn lại', b: 'Nếu bữa ngoài nặng hơn dự kiến, giảm nhẹ phần tinh bột ở bữa sau thay vì nhịn cả ngày.' },
  ] },
  { id: 'protein', cat: 'Dinh dưỡng', title: 'Đạm: bao nhiêu là đủ', min: 3, slides: [
    { h: 'Khoảng 1,6 – 2,2 g mỗi kg', b: 'Với người tập tạ đang giảm mỡ, mức này giúp giữ cơ tốt. App đặt mặc định khoảng 2 g/kg cân nặng hiện tại.' },
    { h: 'Cân nặng giảm thì mục tiêu đạm cũng chỉnh', b: 'Mỗi lần check-in tuần, app tính lại đạm theo cân nặng mới của bạn.' },
  ] },
  { id: 'strength', cat: 'Tập luyện', title: 'Giữ sức mạnh khi đang giảm mỡ', min: 3, slides: [
    { h: 'Mục tiêu là giữ, không phải phá kỷ lục', b: 'Khi thiếu calo, giữ được mức tạ cũ đã là thành công. Tăng thêm là phần thưởng.' },
    { h: 'Dấu hiệu cần bớt', b: 'Nếu hai buổi liên tiếp bạn thấy rất nặng và số reps tụt, app gợi ý bớt 1 set ở các bài phụ để hồi phục.' },
    { h: 'Bài có trọng lượng cơ thể', b: 'Bạn nhẹ đi thì kéo xà dễ hơn. App tính tổng tải = cân nặng + tạ thêm, và gợi ý thêm tạ để bạn vẫn được kích thích đủ.' },
  ] },
];
