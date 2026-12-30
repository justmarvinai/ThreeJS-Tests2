/*
 * VELISANDE, THE CANDLE-EATER - geometry, rig and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Epic: pale and blackened silver, moon silk, fur, and four wings whose patterns are painted in wing space so they run unbroken across every box.
 */
(function () {
  const F = Forge, B = F.bone;
  F.begin('velisande', { atlas: 448, density: 2, pad: 1, aoRays: 32, aoDist: 6, aoStrength: .55, aoSees: { body: ['body'], cloth: ['cloth'], weapon: ['weapon'], wing: ['wing'], none: [] } });

  // ---------------------------------------------------------------- palette (dark -> light, hue shifted)
  F.ramp('moon', ['#191627', '#343049', '#5c5877', '#8b89a8', '#b7b8cf', '#dde0eb', '#fcfdff']);
  F.ramp('night', ['#07060c', '#110f1a', '#1e1a2b', '#312b43', '#4b4461', '#706986', '#a9a3ba']);
  F.ramp('silk', ['#17132a', '#2d2748', '#4c4468', '#736b8e', '#9d95b2', '#c7c0d1', '#ebe6ec']);
  F.ramp('wing', ['#251a2e', '#46344e', '#725c76', '#a08a9c', '#c8b5bd', '#e6d8d6', '#fbf4ec']);
  F.ramp('plum', ['#0d0612', '#1f0e27', '#391a43', '#592c5f', '#80467f', '#ab6ca2', '#d6a5c9']);
  F.ramp('fur', ['#44343f', '#776064', '#a89084', '#d0bca5', '#ebdfc8', '#fbf5e6', '#ffffff']);
  F.ramp('porc', ['#51475a', '#8b808f', '#c0b7bd', '#e4dcdb', '#f7f2ee', '#ffffff']);
  F.ramp('wax', ['#5b4643', '#947b6b', '#c7af92', '#e8d8ba', '#faf2df']);
  F.ramp('glow', ['#3c0636', '#97146f', '#ff3fa8', '#ffa6dc', '#fff0fa']);
  F.ramp('black', ['#020104', '#07050c', '#0f0b17', '#1a1424']);

  F.mat('moon', { ramp: 'moon', painter: 'plate', metal: .85, rough: .3, base: .6, noise: .06 });
  F.mat('gold', { ramp: 'moon', painter: 'gilt', metal: .9, rough: .26, base: .66, noise: .05 });
  F.mat('night', { ramp: 'night', painter: 'plate', metal: .75, rough: .36, base: .46, noise: .07 });
  F.mat('silk', { ramp: 'silk', painter: 'cloth', rough: .46, base: .62, noise: .06 });
  F.mat('silkD', { ramp: 'night', painter: 'cloth', rough: .6, base: .42, noise: .07 });
  F.mat('plum', { ramp: 'plum', painter: 'cloth', rough: .62, base: .4, noise: .08 });
  F.mat('wing', { ramp: 'wing', painter: 'cloth', rough: .82, base: .6, noise: .1 });
  F.mat('fur', { ramp: 'fur', painter: 'fur', rough: .95, base: .64, noise: .12, tuft: 6 });
  F.mat('hair', { ramp: 'moon', painter: 'fur', rough: .8, base: .66, noise: .1, tuft: 7 });
  F.mat('porc', { ramp: 'porc', painter: 'flat', rough: .22, base: .72, noise: .03 });
  F.mat('wax', { ramp: 'wax', painter: 'flat', rough: .5, base: .66, noise: .08 });
  F.mat('wrap', { ramp: 'plum', painter: 'wrap', rough: .8, base: .42 });
  F.mat('black', { ramp: 'black', painter: 'flat', rough: .35, base: .4 });
  F.mat('glow', { ramp: 'glow', painter: 'glow', base: .56, noise: .08, glow: 1 });
  F.mat('glowHot', { ramp: 'glow', painter: 'glow', base: .86, noise: .05, glow: 1 });
  F.mat('ember', { ramp: 'glow', painter: 'glow', base: .4, noise: .06, glow: .5 });

  const K = { o: { mat: 'gold', t: .72, h: .8 }, O: { mat: 'gold', t: .92, h: 1 }, k: { mat: 'black', t: .3, h: -.6 }, d: { mat: 'porc', t: .3, h: -.4 }, g: { mat: 'glow', t: .6, h: 0, e: 1 }, G: { mat: 'glowHot', t: .9, h: .2, e: 1 }, p: { mat: 'plum', t: .5, h: 0 } };
  F.glyph('curl', ['..k..', '..k..', '.dkd.', 'd.d.d', '.dd.d', '...d.'], K);
  F.glyph('mend', ['o..........', '.oo........', '...o.......', '..o.o......', '.....oo....', '....o..o...', '........oo.', '..........o'], K);
  F.glyph('mothS', ['O.........O', 'OO.......OO', 'OoO..O..OoO', '.OoO.O.OoO.', '..OoOOOoO..', '...OOOOO...', '..OoOOOoO..', '..OO.O.OO..', '...O.O.O...', '.....O.....'], K);
  F.glyph('drop', ['..g..', '..g..', '.gGg.', '.gGg.', '..g..'], K);

  // ---------------------------------------------------------------- skeleton: slender, seven and a half heads
  B('root', null, [0, 0, 0]); B('hips', 'root', [0, 29, 0]); B('spine', 'hips', [0, 31.6, 0]); B('chest', 'spine', [0, 36.6, 0]); B('neck', 'chest', [0, 45.4, .4]); B('head', 'neck', [0, 48, .4]);

  // ================================================================ HIPS and BODICE
  F.box('hips', 'pelvis', [-4.5, 26.6, -3.2], [4.5, 31.6, 3.6], 'silkD'); F.box('hips', 'belt', [-4.9, 30.2, -3.9], [4.9, 31.8, 4.2], 'night', { trim: { t: 1, b: 1, mat: 'gold' } });
  F.cbox('hips', 'clasp_a', [0, 30.8, -4.3], [4.4, 1.6, 1], 'gold', { rot: [0, 0, 24] }); F.cbox('hips', 'clasp_b', [0, 30.8, -4.28], [4.4, 1.6, 1], 'gold', { rot: [0, 0, -24] }); F.cbox('hips', 'clasp_g', [0, 30.8, -4.8], [1.5, 1.5, .8], 'glow', { rot: [0, 0, 45] });
  F.box('spine', 'waist', [-3.4, 31, -2.7], [3.4, 37.2, 3], 'silkD');
  [32.4, 34.2, 36].forEach((y, i) => F.box('spine', 'seg' + i, [-3.6 - i * .25, y - .5, -3 - i * .2], [3.6 + i * .25, y + .7, 3.3 + i * .15], 'night', { tone: .12, trim: { b: 1, mat: 'gold' } }));
  F.box('chest', 'ribs', [-5, 36.6, -3.3], [5, 44.8, 3.8], 'night'); F.box('chest', 'cuirass', [-4.2, 38, -4.5], [4.2, 44.8, -3], 'night', { trim: { l: 1, r: 1, b: 1, mat: 'gold' }, glyph: { name: 'mothS', faces: ['north'], dy: -1 } }); F.box('chest', 'cuirass_low', [-2.6, 36.2, -4.1], [2.6, 38.4, -2.9], 'night', { trim: { b: 1, l: 1, r: 1, mat: 'gold' } });
  F.box('chest', 'keel', [-.55, 36.4, -5], [.55, 40.4, -4.2], 'gold'); F.box('chest', 'back_plate', [-3.4, 36.8, 3.4], [3.4, 44, 4.5], 'night', { trim: { l: 1, r: 1, b: 1, mat: 'gold' } });

  // ================================================================ RUFF: two tiers of fur, open at the front so the mask stays clear
  let nr = 0; const tuft = (a, rx, rz, y, w, h, d, tilt, tone, bone = 'chest') => { const r = a * Math.PI / 180, x = Math.sin(r) * rx, z = .6 + Math.cos(r) * rz; F.cbox(bone, 'ruff' + nr++, [x, y, z], [w, h, d], 'fur', { rot: [tilt, a, 0], tone }); };
  for (let i = 0; i < 14; i++) { const a = i * 360 / 14 + 12.86, f = Math.abs(180 - a) < 40, j = [0, 1.3, .4, 1.7, .7][i % 5]; tuft(a, 6.5, 5.1, 43.4 - j * .45, 4, 4.8 + j * .8, 2.8, (f ? -34 : -44) - j * 4, -.12 + (i % 3) * .06); }
  for (let i = 0; i < 13; i++) { const a = i * 360 / 13, f = Math.abs(180 - a) < 62, j = [0, 1.5, .5, 2, .9][i % 5]; tuft(a, 5.6, 4.8, f ? 45.2 : 46.4 + j * .3, 3.5, f ? 3.4 + j * .3 : 5 + j, 2.8, f ? 40 : 34 + j * 4, .02 + (i % 3) * .05); }
  F.box('chest', 'ruff_fill', [-5, 43, -3.6], [5, 46.8, 4.8], 'fur', { tone: -.2 }); F.cbox('chest', 'brooch', [0, 42.6, -7.6], [2.7, 2.7, 1.4], 'gold', { rot: [0, 0, 45] }); F.cbox('chest', 'brooch_g', [0, 42.6, -8.3], [1.4, 1.4, .8], 'glow', { rot: [0, 0, 45] });

  // ================================================================ HEAD: a porcelain mask with moth eyes, broken once and mended in silver
  F.box('neck', 'neck', [-1.7, 44.4, -1.4], [1.7, 49, 2], 'silkD'); F.box('head', 'skull', [-3.5, 48.4, -3.2], [3.5, 56, 3.6], 'silkD');
  F.box('head', 'mask', [-3.7, 50, -4.2], [3.7, 55.6, -2.8], 'porc', { glyph: { name: 'mend', faces: ['north'], dx: 3, dy: -3 } }); F.box('head', 'mask_side_r', [3.3, 50.2, -3.6], [3.9, 55.4, -.6], 'porc'); F.box('head', 'mask_side_l', [-3.9, 50.2, -3.6], [-3.3, 55.4, -.6], 'porc');
  F.box('head', 'mask_jaw', [-2.8, 48.8, -4.15], [2.8, 50.2, -2.6], 'porc'); F.box('head', 'mask_chin', [-1.6, 47.5, -4.1], [1.6, 49, -2.6], 'porc'); F.box('head', 'mask_nose', [-.45, 50.6, -4.7], [.45, 53.4, -4], 'porc', { tone: .1 });
  F.box('head', 'mask_mouth', [-1.5, 48.2, -4.3], [1.5, 50.4, -4.05], 'porc', { glyph: { name: 'curl', faces: ['north'] } });
  const eye = p => { if (p.k !== 'north') { p.useMat(p.c, 'black', .5, 0); return; } const u = ((p.x + .5) / p.w * 2 - 1) * Math.sign(p.pos[0] || 1), v = (p.y + .5) / p.h * 2 - 1, d = Math.hypot(u, v * .96); if (d > .98) p.useMat(p.c, 'black', .3, 0); else if (Math.hypot(u + .3, v + .34) < .4) p.useMat(p.c, 'glowHot', .95, .3); else p.useMat(p.c, d > .74 ? 'ember' : 'glow', d > .74 ? .42 : .5 + v * .16, 0); };
  F.both(({ box }) => { box('head', 'eye', [.75, 50.6, -5], [4.25, 54.1, -3.6], 'black', { paint: eye, rot: [0, -10, 16], origin: [2.4, 52.4, -4] }); box('head', 'eye_side', [3.8, 51.8, -4], [4.5, 54.6, -2.2], 'black', { rot: [0, 0, 8], origin: [4, 53, -3], paint: p => { if (p.k === 'east' || p.k === 'west') p.useMat(p.c, p.y === p.h - 1 ? 'black' : 'ember', .5, 0); } }); box('head', 'brow', [.4, 54.2, -5.2], [4.6, 54.9, -3.8], 'gold', { rot: [0, 0, 16], origin: [.5, 54, -4] }); });
  F.box('head', 'hair_back', [-4, 48, -.8], [4, 56.6, 4.8], 'hair'); F.box('head', 'hair_top', [-3.7, 55.4, -3.6], [3.7, 57.2, 4.4], 'hair', { tone: .08 });
  F.both(({ box }) => { box('head', 'lock_a', [3.3, 47.2, -2.6], [4.7, 54.6, .8], 'hair', { rot: [0, 0, 5], origin: [4, 54, 0] }); box('head', 'lock_b', [3.5, 46.4, .4], [5, 54, 4], 'hair', { rot: [0, 0, 9], origin: [4, 54, 2], tone: -.05 }); box('head', 'lock_c', [1.4, 53.6, 3.8], [4.4, 57, 7.6], 'hair', { rot: [16, 14, -10], origin: [3, 55, 4], tone: .05 }); });

  // crown of candles. Every flame has its own bone, so it can go out or flare
  F.box('head', 'circlet', [-4.4, 55, -4.6], [4.4, 56.3, 1], 'night', { trim: { t: 1, b: 1, mat: 'gold' } });
  [[0, 5.2, -3.4, 1.9], [1.9, 3.8, -3, 1.6], [-1.9, 3.2, -3, 1.6], [3.5, 2.6, -1.4, 1.5], [-3.5, 3.4, -1.4, 1.5]].forEach(([x, h, z, w], i) => {
    const y = 56, o = { rot: [0, i * 23, 0], origin: [x, y, z] }; F.cbox('head', 'cup' + i, [x, y + .5, z], [w + .8, 1, w + .8], 'gold', o);
    F.cbox('head', 'wax' + i, [x, y + .8 + h / 2, z], [w, h, w], 'wax', Object.assign({ paint: p => { if (p.k === 'up' || p.k === 'down') return; if (p.y < 2) p.c.t += .2; if (p.hash(p.x * 7) < 0) p.c.t -= .1; } }, o)); F.cbox('head', 'drip' + i, [x + w * .45, y + .8 + h * .62, z - w * .3], [.7, h * .7, .7], 'wax', Object.assign({ tone: .1 }, o));
    B('flame' + i, 'head', [x, y + 1 + h, z], [0, 0, 0], { ao: 'none' }); F.cbox('flame' + i, 'fl_a' + i, [x, y + 1.9 + h, z], [1.1, 1.7, 1.1], 'glow', o); F.cbox('flame' + i, 'fl_b' + i, [x, y + 3 + h, z], [.6, 1.5, .6], 'glowHot', { rot: [0, 45, 0] });
  });

  // feathered antennae: a stalk with barbs that shorten to the tip
  F.both(({ bone, box }) => {
    bone('ant1', 'head', [2.6, 55, -4.4], [8, 0, -40], { ao: 'none' }); bone('ant2', 'ant1_$', [2.6, 61, -4.4], [16, 0, 10], { ao: 'none' }); bone('ant3', 'ant2_$', [2.6, 66.6, -4.4], [20, 0, 16], { ao: 'none' });
    const S = [[55, 61.2, .8], [60.8, 66.8, .65], [66.4, 71.6, .5]]; S.forEach(([a, b, w], i) => box(`ant${i + 1}_$`, 'stalk' + i, [2.6 - w / 2, a, -4.4 - w / 2], [2.6 + w / 2, b, -4.4 + w / 2], 'gold'));
    for (let i = 0; i < 11; i++) { const y = 57 + i * 1.3, L = 3 * Math.sin((i + 2.2) / 12.6 * Math.PI) + .5, n = y < 60.9 ? 1 : y < 66.5 ? 2 : 3; box(`ant${n}_$`, 'barb' + i, [2.6 - L, y, -4.65], [2.6 + L, y + .62, -4.15], 'fur', { tone: .08, paint: p => { if (p.x < 2 || p.x > p.w - 3) p.c.t -= .22; } }); }
  });

  // ================================================================ WINGS. u runs outward from the root, v along the chord
  const lerpA = (a, x) => { const n = a.length - 1, q = Math.max(0, Math.min(n - .001, x)), i = q | 0; return a[i] + (a[i + 1] - a[i]) * (q - i); };
  const FW = { px: 2.4, py: 42.4, pz: 5, col: 3, top: [2, 4, 6.2, 8.2, 9.8, 11.2, 12.4, 13.2, 13.2, 12], bot: [-4, -7.5, -10, -11.6, -12.4, -12.4, -11.2, -8.6, -4, 3.6], end: 29, spots: [[15.6, -.6, 1], [24.2, 7.6, .42]], bands: [6.6, 21.6], veins: [-44, -28, -13, 2, 14, 24] };
  const HW = { px: 2, py: 37.6, pz: 4.1, col: 3, top: [1.6, 2, 1.8, .8, -1, -4, -8], bot: [-6, -11.6, -15.6, -17.8, -17.4, -14.4, -11.4], end: 20.4, spots: [[10.6, -8.4, 1.06]], bands: [5.4], veins: [-74, -58, -43, -29, -15, -3] };
  const wingPaint = (W, torn) => p => {
    if (p.k !== 'north' && p.k !== 'south') { p.useMat(p.c, 'fur', .62, 0); return; }
    const u = Math.abs(p.pos[0]) - W.px, v = p.pos[1] - W.py, top = lerpA(W.top, u / W.col - .5), bot = lerpA(W.bot, u / W.col - .5), n = p.noise(.28, 3), h = p.hash(11);
    const d = Math.min((top - v) * .92, (v - bot) * .92, (W.end - u) * .95), r = Math.hypot(u, v), c = p.c;
    c.t = .56 + n * .16 + (h - .5) * .07 + Math.min(.12, r * .006); c.h = 0;
    W.bands.forEach((b, i) => { const q = u + v * (i ? .35 : -.25) - b + Math.sin(v * 1.1 + i) * .55; if (q > -.7 && q < .6) p.useMat(c, 'plum', .5 + (h - .5) * .1, -.2); else if (q >= .6 && q < 1.3) c.t += .2; else if (q >= -3 && q <= -.7) c.t -= .1 + .1 * (q + 3) / 2.3; });
    const an = Math.atan2(v, u + 1.6) * 57.3; W.veins.forEach(a => { if (Math.abs(an - a) * r / 57.3 < .3 && r > 2) { c.t -= .16; c.h = .6; } });
    if (r < 5.4 + n * 2.4) { p.useMat(c, 'fur', .6 + (h - .5) * .24, h); }
    const wav = Math.sin((u * .9 + v * 1.1) * 1.5) * .42;
    if (d < 1) p.useMat(c, 'fur', (Math.floor((u + v + 40) * 1.1) & 1) ? .74 : .5, .2); else if (d < 3 + wav) p.useMat(c, 'plum', .36 + d * .05 + (h - .5) * .1, 0); else if (d < 3.6 + wav) p.useMat(c, 'plum', .86, .2); else if (d < 5 + wav) c.t -= .13;
    if (d >= 1.3 && d < 2.4 && Math.abs(((u - v * .6) % 3.4 + 3.4) % 3.4 - 1.7) < .5) p.useMat(c, 'fur', .8, .3);
    W.spots.forEach(([su, sv, k], i) => { const q = Math.hypot(u - su, (v - sv) * 1.06) / k; if (q > 6.3) return;
      if (q > 5.6) p.useMat(c, 'plum', .28, 0); else if (q > 4.5) p.useMat(c, 'fur', .82, .3); else if (q > 3.9) p.useMat(c, 'black', .5, 0); else if (q > 2.7) p.useMat(c, 'glow', .52 + .12 * Math.cos(Math.atan2(v - sv, u - su) * 6), .4); else if (q > 2) p.useMat(c, 'ember', .4, .1); else p.useMat(c, 'black', .25, .2);
      if (Math.hypot(u - su + .7 * k, v - sv - .8 * k) < .85 * k) p.useMat(c, 'glowHot', .94, .5); void i; });
    if (torn) { const e = u * .62 + v * .8 - 1.2 + Math.sin(u * 1.7) * .3, L = u > 5.5 && u < 14.6 && v < -2; if (L && Math.abs(e + 1.4) < .34) p.useMat(c, 'gold', .8, 1); else if (L && Math.abs(e + 1.4) < 1.3 && (Math.floor(u * 1.4 + 40) % 2 === 0)) p.useMat(c, 'gold', .62, .8); }
  };
  const wing = (W, bones, n, s, box, notch) => { for (let i = 0; i * W.col < W.end - .1; i++) { const x0 = W.px + i * W.col, x1 = Math.min(W.px + W.end, x0 + W.col), t = W.top[i], b = W.bot[i] + ((s < 0 && notch[i]) || 0), bn = bones[i < 4 ? 0 : 1] || bones[0], z = W.pz + (s < 0 ? .5 : 0); box(bn, n + i, [x0, W.py + b, z - .32], [x1, W.py + t, z + .32], 'wing', { paint: wingPaint(W, s < 0) }); if (n === 'fw') box(bn, n + '_sp' + i, [x0 - .3, W.py + t - .3, z - .6], [x1 + .2, W.py + t + .8, z + .6], i % 3 === 2 ? 'night' : 'moon'); } };
  F.both(({ bone, box, s }) => {
    const z = s < 0 ? .5 : 0; bone('wf1', 'chest', [FW.px, FW.py, FW.pz + z], [0, 0, 0], { ao: 'wing' }); bone('wf2', 'wf1_$', [FW.px + 12, FW.py, FW.pz + z], [0, 0, 0], { ao: 'wing' }); bone('wh1', 'chest', [HW.px, HW.py, HW.pz + z], [0, 0, 0], { ao: 'wing' }); bone('wh2', 'wh1_$', [HW.px + 9, HW.py - 6, HW.pz + z], [0, 0, 0], { ao: 'wing' });
    wing(FW, ['wf1_$', 'wf2_$'], 'fw', s, box, { 4: 2.6, 5: 6.2, 6: 4.4 }); wing(HW, ['wh1_$'], 'hw', s, box, { 2: 2.2, 3: 0 });
    // long tails, like a luna moth. The left one is cut short
    const tx = HW.px + 10.4, ty = HW.py - 17.2, L = s < 0 ? 4 : 6.6; bone('wt1', 'wh1_$', [tx, ty, HW.pz + z], [0, 0, 0], { ao: 'none' }); bone('wt2', 'wt1_$', [tx, ty - L, HW.pz + z], [0, 0, 0], { ao: 'none' });
    const tp = p => { const e = Math.min(p.x, p.w - 1 - p.x); if (e === 0) p.useMat(p.c, 'fur', .7, 0); else if (e === 1) p.useMat(p.c, 'plum', .5, 0); }; box('wt1_$', 'tl_a', [tx - 1.7, ty - L, HW.pz + z - .26], [tx + 1.7, ty + .6, HW.pz + z + .26], 'wing', { paint: tp }); box('wt2_$', 'tl_b', [tx - 1.3, ty - L * 2, HW.pz + z - .24], [tx + 1.3, ty - L + .3, HW.pz + z + .24], 'wing', { paint: tp, tone: .05 }); if (s > 0) box('wt2_$', 'tl_c', [tx - 2, ty - L * 2 - 2.6, HW.pz + z - .3], [tx + 2, ty - L * 2 + .8, HW.pz + z + .3], 'plum', { glyph: { name: 'drop', faces: ['north', 'south'] } });
    box('chest', 'root_a', [1.2, 40.4, 3.8], [4.4, 44.6, 6.2], 'fur', { tone: -.06 }); box('chest', 'root_b', [1, 36, 3.4], [3.8, 39.6, 5.6], 'fur', { tone: -.12 });
  });

  // ================================================================ GOWN: seven loose panels of moon silk with a wing-patterned hem
  const hem = y1 => p => { if (p.k === 'up' || p.k === 'down') return; const inner = p.k === 'south' && p.pos[2] < 0 || p.k === 'north' && p.pos[2] > 0; const d = p.pos[1] - y1; if (inner) { p.useMat(p.c, 'plum', p.c.t - .22, p.c.h); return; }
    const x = p.pos[0] + p.pos[2], w = Math.sin(x * 1.6) * .5; const g = Math.max(0, 1 - d / 17); p.c.t -= .1 * g; if (g > .45 && p.hash(9) < (g - .4) * 1.5) p.useMat(p.c, 'plum', .74 - g * .3 + (p.c.t - .55) * .5, p.c.h); if (d < .6) p.useMat(p.c, 'gold', .72, .6); else if (d < 3 + w) p.useMat(p.c, 'plum', .3 + (p.hash(4) - .5) * .1, 0); else if (d < 3.6 + w) p.useMat(p.c, 'fur', .74, .3); else if (d > 5 + w && d < 5.6 + w) p.useMat(p.c, 'plum', .24, 0); if (d > 1.1 && d < 2.1 && ((x % 2.6 + 2.6) % 2.6) < 1) p.useMat(p.c, 'fur', .8, .3); };
  const panel = (n, x, z, w, ys, along, flare, rot) => { const g = 'xz'.indexOf(along); ys.slice(0, -1).forEach((y, k) => { B(n + (k + 1), k ? n + k : 'hips', [x, y, z], k ? [0, 0, 0] : rot, { ao: 'cloth' }); const hw = w / 2 + k * flare, th = .42, a = g ? [x - th, ys[k + 1] - .2, z - hw] : [x - hw, ys[k + 1] - .2, z - th], b = g ? [x + th, y + .3, z + hw] : [x + hw, y + .3, z + th]; F.box(n + (k + 1), n + '_b' + k, a, b, 'silk', { paint: hem(ys[ys.length - 1]), tone: k * -.02 }); }); };
  panel('gf', 0, -4.1, 4.4, [30.6, 22.6, 14.8, 7.4], 'x', .6, [5, 0, 0]);
  F.both(({ s }) => { const e = s > 0 ? 'r' : 'l'; panel('gq' + e, s * 4.9, -1.7, 4.4, [30.4, 21.6, 13], 'z', .7, [2, 0, s * 9]); panel('gs' + e, s * 5, 2.3, 4.2, [30.4, 21, 12, 5.4], 'z', .7, [-5, 0, s * 9]); panel('gb' + e, s * 2.6, 4.4, 5, [30.6, 21.4, 12, 3.2], 'x', .75, [-10, 0, s * 3]); });

  // ================================================================ ARMS: silk sleeves, blackened vambraces, needle-fingered gloves
  F.both(({ bone, box }) => {
    bone('pauldron', 'chest', [6.4, 44, .2]); const o = (z, y) => ({ rot: [0, 0, z], origin: [6.4, y, .2], trim: { b: 1, mat: 'gold' } }); box('pauldron_$', 'leaf_a', [5.6, 42, -2.8], [11.4, 43.6, 3.2], 'moon', o(-34, 43)); box('pauldron_$', 'leaf_b', [6.4, 40.2, -2.3], [11.6, 41.7, 2.7], 'night', o(-46, 42)); box('pauldron_$', 'leaf_tip', [11, 42.2, -.8], [14, 43.2, 1.2], 'gold', { rot: [0, 0, -34], origin: [6.4, 43, .2] });
    bone('upperarm', 'chest', [6.4, 43.2, .2], [0, 0, 38], { ao: 'none' }); bone('forearm', 'upperarm_$', [6.9, 34.6, .2]); bone('hand', 'forearm_$', [6.9, 25.8, .2]);
    box('upperarm_$', 'sleeve', [5, 36.6, -2], [8.8, 43.8, 2.4], 'silk'); box('upperarm_$', 'sleeve_band', [4.8, 36, -2.2], [9, 37.2, 2.6], 'gold'); box('upperarm_$', 'puff', [4.5, 33.4, -2.5], [9.3, 36.4, 2.9], 'silk', { tone: .06 });
    box('forearm_$', 'fore', [5.4, 25.6, -1.3], [8.4, 35, 1.7], 'silkD'); box('forearm_$', 'vamb', [5.1, 26, -1.7], [8.7, 32, 2.1], 'night', { trim: { t: 1, b: 1, mat: 'gold' } }); box('forearm_$', 'vamb_fin', [8.2, 27.4, -.5], [9.6, 34.4, .9], 'moon', { rot: [0, 0, -7], origin: [8.6, 27.4, .2] }); box('forearm_$', 'cuff', [4.8, 25, -2], [9, 26.6, 2.4], 'fur');
    box('hand_$', 'palm', [5.6, 22.4, -1.6], [8.2, 25.6, 2], 'silkD'); box('hand_$', 'palm_plate', [7.8, 22.6, -1.3], [8.7, 25.2, 1.7], 'gold');
    for (let i = 0; i < 4; i++) { const z = -1.62 + i * .92, l = [.4, 0, .1, .6][i]; box('hand_$', 'fg' + i, [6.9, 20.4 + l * .4, z], [8.3, 22.8, z + .82], 'night'); box('hand_$', 'ft' + i, [5.6, 19.6 + l, z + .1], [7.2, 21 + l * .5, z + .72], 'gold'); }
    box('hand_$', 'thumb', [5.4, 21.2, -2.4], [6.6, 24, -1.5], 'night');
  });

  // ================================================================ LEGS
  F.both(({ bone, box }) => {
    bone('thigh', 'hips', [2.9, 28, 0], [0, 0, 4]); bone('shin', 'thigh_$', [2.9, 16, 0], [0, 0, -2]); bone('foot', 'shin_$', [2.9, 3.8, .3], [0, 0, -2]);
    box('thigh_$', 'thigh', [.8, 15.6, -2.2], [4.9, 28, 2.4], 'silkD'); box('thigh_$', 'garter', [.6, 19, -2.5], [5.1, 20.4, 2.7], 'moon'); box('shin_$', 'shin', [1.3, 3.6, -1.7], [4.5, 16.2, 1.9], 'silkD');
    box('shin_$', 'greave', [1, 4.6, -2.3], [4.8, 14, 1.2], 'night', { trim: { t: 1, b: 1, l: 1, r: 1, mat: 'gold' } }); box('shin_$', 'knee', [1.5, 13.6, -3], [4.3, 18.4, -1.6], 'moon', { rot: [-6, 0, 0], origin: [2.9, 14, -2.2] }); box('shin_$', 'ankle', [.9, 4, -2.2], [4.9, 5.8, 2.4], 'fur');
    box('foot_$', 'shoe', [1.3, 1.2, -4.4], [4.5, 4, 2.2], 'night', { trim: { b: 1, mat: 'gold' } }); box('foot_$', 'shoe_mid', [1.7, .5, -6.8], [4.1, 3, -4], 'night', { trim: { b: 1, mat: 'gold' } }); box('foot_$', 'shoe_tip', [2.2, .5, -9.2], [3.6, 2, -6.4], 'gold'); box('foot_$', 'sole', [1.6, 0, -5.4], [4.2, 1.3, -1.8], 'night'); box('foot_$', 'heel', [2.2, 0, .9], [3.6, 2.4, 2.3], 'gold');
  });

  // ================================================================ THE NEEDLE. Authored along +Y; its eye and thread are at the butt end
  const wx = 6.9, wy = 21.8, wz = .2; B('weapon', 'hand_r', [wx, wy, wz], [-90, 0, 0], { ao: 'weapon' });
  const W = (n, a, b, m, o = {}, bone = 'weapon') => F.box(bone, n, [wx + a[0], wy + a[1], wz + a[2]], [wx + b[0], wy + b[1], wz + b[2]], m, o.origin ? Object.assign({}, o, { origin: [wx + o.origin[0], wy + o.origin[1], wz + o.origin[2]] }) : o);
  const sq = (n, y0, y1, r, m, o) => W(n, [-r, y0, -r], [r, y1, r], m, o);
  sq('n_grip', -6, 6, .78, 'wrap'); sq('n_ring_a', 5.6, 7.2, 1.3, 'gold'); sq('n_ring_b', -7.2, -5.6, 1.15, 'gold'); sq('n_neck', 7, 12, .8, 'night');
  // guard: a small moth in two silvers
  F.both(() => { }); [[1, 1], [-1, 1]].forEach(([k], i) => { W('gd_up' + i, [k > 0 ? .4 : -8, 9.6, -.5], [k > 0 ? 8 : -.4, 12.8, .5], 'moon', { rot: [0, 0, k * 34], origin: [0, 10.6, 0], trim: { t: 1, mat: 'gold' } }); W('gd_low' + i, [k > 0 ? .4 : -5.4, 8.2, -.42], [k > 0 ? 5.4 : -.4, 10.6, .42], 'night', { rot: [0, 0, k * -20], origin: [0, 9.6, 0], trim: { b: 1, mat: 'gold' } }); W('gd_tip' + i, [k > 0 ? 7 : -10.4, 11.4, -.36], [k > 0 ? 10.4 : -7, 12.8, .36], 'gold', { rot: [0, 0, k * 34], origin: [0, 10.6, 0] }); });
  W('gd_body', [-1.5, 8, -1.5], [1.5, 14, 1.5], 'gold', { rot: [0, 45, 0], origin: [0, 10, 0] }); W('gd_eye', [-1.05, 9.6, -1.9], [1.05, 11.7, 1.9], 'glow');
  const groove = p => { if (p.k !== 'up' && p.k !== 'down' && p.w >= 3 && p.x === (p.w >> 1)) p.useMat(p.c, 'ember', .62, -.8); };
  sq('n_bl_a', 13.6, 24, 1, 'moon', { paint: groove }); sq('n_bl_col', 23.4, 25, 1.35, 'gold', { rot: [0, 45, 0], origin: [0, 24, 0] }); sq('n_bl_b', 24.8, 33, .76, 'moon', { paint: groove, tone: .05 }); sq('n_bl_c', 32.8, 38.6, .52, 'moon', { tone: .1 }); sq('n_bl_d', 38.4, 42, .32, 'glow');
  sq('n_tail', -13, -7, .72, 'moon'); W('n_eye_r', [.95, -21, -.6], [1.95, -13.4, .6], 'moon'); W('n_eye_l', [-1.95, -21, -.6], [-.95, -13.4, .6], 'moon'); W('n_eye_t', [-1.6, -14.2, -.7], [1.6, -12.6, .7], 'gold'); W('n_eye_b', [-1.6, -22.4, -.7], [1.6, -20.6, .7], 'gold'); sq('n_butt', -25, -22, .45, 'moon');
  W('th_knot', [-2.2, -18.4, -.9], [2.2, -17.2, .9], 'glow'); W('th_loop', [-.4, -20.8, -.4], [.4, -14.2, .4], 'glow');
  let pb = 'weapon'; for (let i = 0; i < 6; i++) { const y = -18 - i * 5.6, b = 'thread' + (i + 1), r = .36 - i * .035; B(b, pb, [wx + 1.6, wy + y, wz], [0, 0, 0], { ao: 'none' }); W('th' + i, [1.6 - r, y - 5.8, -r], [1.6 + r, y + .1, r], 'glow', {}, b); pb = b; }

  window.MODEL_BUILD = F.build();
})();
