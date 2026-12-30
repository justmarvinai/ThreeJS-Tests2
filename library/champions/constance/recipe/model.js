/*
 * CONSTANCE, THE FIGUREHEAD - geometry and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Uncommon: one small light (the ship's lantern), one accent metal (copper). The ship went down. Nobody told her.
 * No legs: `hips` turns around the keel, so everything she does is pitching, rolling and heaving.
 */
(function () {
  const F = Forge, B = F.bone, D = 180 / Math.PI;
  F.begin('constance', { atlas: 448, density: 2, pad: 1, aoRays: 32, aoDist: 7, aoStrength: .56, aoSees: { body: ['body'], head: ['head'], wave: ['wave'], none: [] } });

  // ---------------------------------------------------------------- palette (dark -> light, hue shifted)
  F.ramp('oak', ['#17130f', '#2e251c', '#4b3d2e', '#6d5a43', '#8f795c', '#b39c7b', '#d3c1a1']);
  F.ramp('bone', ['#54453f', '#856d5e', '#b3987f', '#d8c0a2', '#eedcc0', '#faeed8', '#fffaf0']);
  F.ramp('crimson', ['#1e0a10', '#3f131b', '#6b2027', '#973634', '#b85a4b', '#d58a72', '#efbea2']);
  F.ramp('navy', ['#0b101c', '#141f36', '#1f3452', '#305072', '#4c7294', '#7a9db5', '#b4cbd2']);
  F.ramp('ochre', ['#33200c', '#5f3f15', '#936722', '#c49238', '#e0b85c', '#f3dc97', '#fff4cc']);
  F.ramp('copper', ['#2a120a', '#5a2a14', '#94501f', '#c97a38', '#eba35c', '#ffcf94', '#fff0d2']);
  F.ramp('verdi', ['#12302c', '#1f4f48', '#34786a', '#57a08c', '#8cc4ae', '#c4e4d2']);
  F.ramp('water', ['#062029', '#0c3a48', '#175c6c', '#2f8792', '#6cbcbb', '#c5ece2', '#f6fffb']);
  F.ramp('rust', ['#1d0e0a', '#3a1b12', '#62301b', '#8c4b28', '#b36c3e', '#d29868']);
  F.ramp('barn', ['#2a2b2f', '#4d4f51', '#7a7b77', '#a8a699', '#d0cbb8', '#efead7']);
  F.ramp('coral', ['#3a0f12', '#74211f', '#b03c2e', '#d9634a', '#f0967a']);
  F.ramp('sea', ['#04493f', '#0f9a7c', '#41e8b8', '#a4ffe0', '#effff8']);
  F.ramp('black', ['#060708', '#0e1013', '#181c20', '#262b30']);

  const paintd = (coat, base, wear, o = {}) => Object.assign({ ramp: 'oak', painter: 'wood', rough: .72, base: .56, coat, coatBase: base, wear, along: 'v', knots: 0 }, o);
  F.mat('oak', { ramp: 'oak', painter: 'wood', rough: .88, base: .5, along: 'v', knots: 1 }); F.mat('oakD', { ramp: 'oak', painter: 'wood', rough: .92, base: .26, along: 'v', knots: 0 });
  F.mat('hull', paintd('navy', .6, .1)); F.mat('trim', paintd('bone', .74, .1)); F.mat('dress', paintd('crimson', .54, .08)); F.mat('drape', paintd('navy', .46, .06)); F.mat('sign', paintd('navy', .34, .06)); F.mat('gild', paintd('ochre', .6, .14)); F.mat('hair', paintd('ochre', .52, .1));
  F.mat('skin', paintd('bone', .66, .03, { rough: .5 }));
  F.mat('copper', { ramp: 'copper', painter: 'gilt', metal: .88, rough: .36, base: .6, noise: .06 }); F.mat('gold', { ramp: 'copper', painter: 'gilt', metal: .88, rough: .38, base: .54, noise: .06 });
  F.mat('sheath', { ramp: 'copper', painter: 'patina', metal: .6, rough: .6, base: .42, crust: 'verdi', growth: .5 });
  F.mat('water', { ramp: 'water', painter: 'flat', rough: .14, base: .46, noise: .05 }); F.mat('foam', { ramp: 'water', painter: 'carved', rough: .6, base: .84, noise: .12 });
  F.mat('rust', { ramp: 'rust', painter: 'plate', metal: .35, rough: .82, base: .44, noise: .2, scratch: 1.2 }); F.mat('barn', { ramp: 'barn', painter: 'carved', rough: .95, base: .6, noise: .16 }); F.mat('coral', { ramp: 'coral', painter: 'carved', rough: .85, base: .62, noise: .1 });
  F.mat('black', { ramp: 'black', painter: 'flat', rough: .7, base: .2 }); F.mat('white', { ramp: 'bone', painter: 'flat', rough: .4, base: .98 });
  F.mat('sea', { ramp: 'sea', painter: 'glow', base: .6, noise: .08, glow: 1 });

  const K = { k: { mat: 'black', t: .3, h: -.4 }, w: { mat: 'white', t: 1, h: .1 }, b: { mat: 'hair', t: .22, h: 0 }, c: { mat: 'dress', t: .84, h: .2 }, m: { mat: 'dress', t: .56, h: 0 }, n: { mat: 'navy', t: .5, h: 0 }, x: { mat: 'oak', t: .3, h: -.3 } };
  F.mat('navy', { ramp: 'navy', painter: 'flat', rough: .5, base: .5 });
  F.glyph('face', ['.bbb....bbb.', '............', '.kkk....kkk.', '.wnn....nnw.', '.wnn....nnw.', '............', 'ccc......ccc', '.cc......cc.', '....mmmm....', '....pmmp....'], Object.assign(K, { p: { mat: 'dress', t: .7, h: 0 } }));
  const crack = p => { if (p.k === 'north') { const y = p.y, x = p.w - 4 + [0, 0, 1, 0, -1, -1, 0, 0, 1, 1, 0, 0, -1, 0][y % 14]; if (p.x === x && y < 11) p.useMat(p.c, 'oak', .22, -.4); } };
  const folds = (n = 5, k = .16) => p => { if (p.k === 'up' || p.k === 'down') return; const a = Math.sin((p.x + p.noise(.12) * 3) / n * Math.PI * 2); p.c.t += a * k; };
  const weed = lvl => p => { if (p.k === 'up' || p.k === 'down') return; const d = lvl - p.pos[1] + (p.noise(.3, 6) - .5) * 5; if (d > 1.6) { p.c.t -= Math.min(.2, d * .05); if (p.noise(.7, 3) > .66) p.useMat(p.c, 'verdi', .34 + p.noise(.9) * .2, 0); } };
  F.mat('verdi', { ramp: 'verdi', painter: 'flat', rough: .9, base: .4 });
  // a box from point to point
  const beam = (bone, name, p, q, w, h, mat, o = {}) => { const d = q.map((v, i) => v - p[i]), L = Math.hypot(...d); return F.cbox(bone, name, p.map((v, i) => (v + q[i]) / 2), [w, h, L + (o.over ?? .6)], mat, Object.assign({ rot: [-Math.asin(d[1] / L) * D, Math.atan2(d[0], d[2]) * D, 0] }, o)); };
  const both = fn => [1, -1].forEach(s => fn(s, s > 0 ? 'r' : 'l'));

  // ---------------------------------------------------------------- skeleton
  B('root', null, [0, 0, 0]); B('hips', 'root', [0, 3, 0]); B('spine', 'hips', [0, 17, -.6]); B('chest', 'spine', [0, 21, -.6]); B('neck', 'chest', [0, 29, -1]); B('head', 'neck', [0, 30.4, -1.2], [0, 0, 0], { ao: 'head' });

  // ================================================================ THE BOW: stem, keel, six strakes a side, broken off behind her
  [[1.4, 5.4, -8.4], [5, 9.2, -9.8], [8.8, 13.2, -11.4], [12.8, 18, -13]].forEach(([y0, y1, z], i) => F.box('hips', 'stem' + i, [-1.4, y0, z], [1.4, y1, z + 4.4], i < 2 ? 'sheath' : 'oak', { paint: i > 1 ? weed(9) : undefined }));
  F.box('hips', 'keel', [-1.2, .2, -6.6], [1.2, 2.8, 10.4], 'sheath'); F.box('hips', 'fill_a', [-3, 2.4, .6], [3, 9, 6], 'oakD'); F.box('hips', 'fill_b', [-5, 8.4, .4], [5, 14.6, 6], 'oakD');
  both((s, n) => { for (let i = 0; i < 6; i++) { const y = 2.2 + i * 2.6, zs = -6.6 - i * 1.08, L = 10.4 + i * .95, a = (25 + i * 3.6) / D, a2 = (3 + i * 1.6) / D, p1 = [s * (Math.sin(a) * L + .5), zs + Math.cos(a) * L], L2 = [5.4, 7.8, 5, 8.6, 6, 9][i] + (s > 0 ? 0 : [2, -2, 2.4, -2.6, 1.6, -2][i]), m = i < 2 ? 'sheath' : i === 3 ? 'trim' : 'hull', o = { over: .3, paint: i < 2 ? undefined : weed(8) };
    beam('hips', `st_${n}${i}`, [s * .5, y + 1.4, zs], [p1[0], y + 1.4, p1[1]], 1.2, 2.9, m, o); beam('hips', `st2_${n}${i}`, [p1[0], y + 1.4, p1[1]], [p1[0] + s * Math.sin(a2) * L2, y + 1.4, p1[1] + Math.cos(a2) * L2], 1.15, 2.9, m, o);
    if (i % 2) F.cbox('hips', `nail_${n}${i}`, [p1[0] + s * .5, y + 1.4, p1[1] + 1.6], [.7, 1.1, 1.1], 'copper'); }
    // a painted eye, so that the ship could see where it was going
    const ea = 34 / D, ex = s * (Math.sin(ea) * 8.6 + 1.1), ez = -10.4 + Math.cos(ea) * 8.6; F.cbox('hips', 'oculus_' + n, [ex + s * .5, 11.4, ez], [.9, 3.6, 5], 'trim', { rot: [0, s * 34, 0], paint: p => { if (p.k === (s > 0 ? 'east' : 'west')) { const u = Math.abs(p.x - p.w / 2 + .5), v = Math.abs(p.y - p.h / 2 + .5); if (u + v * 1.5 > 5) p.useMat(p.c, 'hull', .4, -.2); else if (u < 1.6 && v < 1.6) p.useMat(p.c, 'black', .2, 0); else if (u < 2.6 && v < 2.6) p.useMat(p.c, 'dress', .6, 0); } } });
    // rail on top, and the head rails sweeping up behind her
    beam('hips', 'wale_' + n, [s * 1, 18.3, -12.4], [s * 10.4, 18.3, .2], 2, 1.3, 'gild'); beam('hips', 'wale2_' + n, [s * 10.4, 18.3, .2], [s * 11.4, 18.5, 6.6], 2, 1.3, 'gild');
    const R = [[11.2, 18.6, 4.6], [11.8, 21, 8.6], [10.6, 25.4, 10.8], [8.4, 29.6, 10.6]], Q = [[10.4, 19, 2], [10.6, 22.6, 5.4], [9.4, 26.2, 7.4]]; for (let i = 0; i < 3; i++) beam('hips', `rail_${n}${i}`, [s * R[i][0], R[i][1], R[i][2]], [s * R[i + 1][0], R[i + 1][1], R[i + 1][2]], 1.5, 1.7, i === 1 ? 'trim' : 'dress', { over: 1 }); for (let i = 0; i < 2; i++) beam('hips', `rail2_${n}${i}`, [s * Q[i][0], Q[i][1], Q[i][2]], [s * Q[i + 1][0], Q[i + 1][1], Q[i + 1][2]], 1.1, 1.3, 'trim', { over: .8 });
    beam('hips', 'bal_a_' + n, [s * 10.8, 22, 5], [s * 11.4, 22.8, 9.4], .9, .9, 'gild'); beam('hips', 'bal_b_' + n, [s * 9.6, 25.8, 7], [s * 10.4, 26, 10.6], .9, .9, 'gild'); F.cbox('hips', 'scroll_' + n, [s * 7.6, 30.6, 10], [2.8, 2.8, 2.4], 'gild', { rot: [0, 0, 20 * s] }); F.cbox('hips', 'scroll_b_' + n, [s * 6.6, 29.6, 10], [1.4, 1.4, 2.8], 'gild', { tone: .14 });
    // carved scrolls where the dress turns into the ship
    beam('hips', 'fall_a_' + n, [s * 1.6, 18.6, -13.2], [s * 6.4, 13.4, -7.2], 3.4, 4.6, 'dress', { paint: folds(3.4, .2) }); beam('hips', 'fall_b_' + n, [s * 4.8, 18, -9.8], [s * 10.4, 13.6, -1.6], 2.6, 3.4, 'dress', { tone: -.06, paint: folds(3, .2) }); beam('hips', 'fall_c_' + n, [s * 1.4, 16.2, -14], [s * 5.4, 11, -8.8], 2.2, 2.2, 'gild', { tone: .04 }); beam('hips', 'fall_d_' + n, [s * 8.6, 13.6, -4.6], [s * 12.6, 12.4, 3.4], 1.8, 2.6, 'dress', { tone: .06, paint: folds(3, .2) });
  });
  // what grows below the waterline
  [[5.4, 4.4, -.6, 2], [6.4, 6, 1.4, 1.5], [-5, 4.2, -1.2, 1.8], [-7, 6.4, 2.6, 1.6]].forEach(([x, y, z, k], i) => { F.cbox('hips', 'barn' + i, [x, y, z], [k, k, k], 'barn', { rot: [0, 30 * Math.sign(x), i * 17] }); F.cbox('hips', 'barn_t' + i, [x + Math.sign(x) * .5, y + .2, z - .5], [k * .5, k * .5, k * .7], 'black', { rot: [0, 30 * Math.sign(x), i * 17] }); });
  [0, 72, 144, 216, 288].forEach((d, i) => { const a = d / D; F.cbox('hips', 'star' + i, [-7.4 + Math.sin(a) * 1.3 * .82, 7.2 + Math.cos(a) * 1.3, -4.6 - Math.sin(a) * 1.3 * -.55], [1.1, 2.6, .9], 'coral', { rot: [0, -34, -d], origin: undefined }); });
  // cathead and anchor on her left
  beam('hips', 'cathead', [9.6, 19.4, 1.6], [14.4, 20.6, .6], 1.6, 1.6, 'oak'); B('anchor', 'hips', [13.6, 19.6, .8], [0, 0, 0], { ao: 'none' }); const sh = v => [v[0] + 27, v[1], v[2] + 3.6], A = (n, a, b, o = {}) => F.box('anchor', n, sh(a), sh(b), 'rust', o.origin ? Object.assign({}, o, { origin: sh(o.origin) }) : o); A('an_l0', [-13.8, 17.6, -3.1], [-13, 19.8, -2.5]); A('an_l1', [-13.7, 16, -3.4], [-13.1, 18, -2.2], { tone: .1 }); A('an_ring', [-14.4, 14.6, -3.2], [-12.4, 16.4, -2.4], { tone: .06 }); A('an_shank', [-13.9, 7.6, -3.3], [-12.9, 15, -2.3]); A('an_stock', [-13.8, 13, -5.6], [-13, 14, 0], { tone: .1 }); [-1, 1].forEach(k => { A('an_arm' + k, [-13.4 + k * 1.7 - 1.7, 7, -3.3], [-13.4 + k * 1.7 + 1.7, 8.4, -2.3], { rot: [0, 0, k * 28], origin: [-13.4, 7.6, -2.8] }); A('an_fl' + k, [-13.4 + k * 3.4 - .9, 8.6, -3.6], [-13.4 + k * 3.4 + .9, 10.4, -2], { rot: [0, 0, k * 28], origin: [-13.4 + k * 3.4, 9, -2.8], tone: .12 }); });

  // ================================================================ THE LADY
  F.box('hips', 'skirt_a', [-6.6, 14.4, -9.4], [6.6, 18, 4.6], 'dress', { paint: folds(5, .2) }); F.box('hips', 'skirt_b', [-5.2, 17, -7.4], [5.2, 20, 3.8], 'dress', { paint: folds(4, .2) }); F.box('hips', 'skirt_c', [-3, 15.4, -14.2], [3, 20, -7], 'dress', { rot: [-14, 0, 0], origin: [0, 19, -8], paint: folds(4, .22) }); F.cbox('hips', 'keystone', [0, 14.4, -14], [3, 4, 2], 'gild', { tone: .1 }); F.cbox('hips', 'keystone_b', [0, 14.6, -15], [1.6, 1.8, .9], 'copper', { rot: [0, 0, 45] });
  F.box('spine', 'waist', [-4.3, 18.4, -4.6], [4.3, 23, 2.8], 'dress', { paint: folds(4, .14) }); F.box('spine', 'sash', [-4.7, 19, -5], [4.7, 20.6, 3.2], 'gild'); F.cbox('spine', 'clasp', [0, 19.8, -5.2], [2.4, 2.4, .9], 'copper', { rot: [0, 0, 45] });
  F.box('chest', 'ribs', [-5, 22.4, -4.6], [5, 28.6, 2.8], 'dress'); F.box('chest', 'bust', [-4.5, 23.4, -5.8], [4.5, 26.8, -4], 'dress', { tone: .06, paint: folds(4.4, .14) }); F.box('chest', 'yoke', [-5.6, 26.4, -4.2], [5.6, 29.2, 2.6], 'skin', { tone: -.04 }); F.box('chest', 'throat', [-1.9, 28.4, -3.4], [1.9, 31.4, 1], 'skin', { tone: -.12 }); F.box('chest', 'neckline', [-4.9, 26.3, -5], [4.9, 27.2, -3.6], 'gild');
  F.box('chest', 'drape_a', [-1.8, 19.4, -6.5], [1.9, 30.4, -5.5], 'drape', { rot: [0, 0, 30], origin: [0, 25, -6], paint: folds(3, .16) }); F.box('chest', 'drape_b', [-6.6, 27.6, -5.4], [-2.6, 30, 3.4], 'drape', { rot: [0, 0, 10], paint: folds(3, .16) }); F.box('chest', 'drape_e', [1.9, 20.2, -6.7], [2.7, 30.2, -5.3], 'gild', { rot: [0, 0, 30], origin: [0, 25, -6] }); F.box('chest', 'drape_c', [-6.2, 17.4, 2.6], [-2.4, 29, 3.7], 'drape', { rot: [0, 0, -6], paint: folds(3, .16) }); F.cbox('chest', 'brooch', [-4.2, 28.8, -5.5], [2, 2, .9], 'copper', { rot: [0, 0, 45] });
  const H = (n, a, b, m = 'hair', o = {}) => F.box('head', n, a, b, m, Object.assign({ paint: folds(3, .16) }, o));
  H('skull', [-3.6, 30.6, -5], [3.6, 37.4, 2], 'skin', { glyph: { name: 'face', faces: ['north'], dy: 1 }, paint: crack }); H('jaw', [-2.8, 30, -4.8], [2.8, 31.2, .6], 'skin', { tone: -.06, paint: undefined }); H('nose', [-.5, 32.9, -5.7], [.5, 34.2, -4.8], 'skin', { tone: -.08, paint: undefined });
  H('hr_top', [-4, 36.6, -5.4], [4, 39.2, 2.6]); H('hr_part_r', [.2, 36.4, -5.8], [4.2, 38.2, -4.2], 'hair', { rot: [0, 0, -18], origin: [.4, 37.6, -5], tone: .06 }); H('hr_part_l', [-4.2, 36.4, -5.8], [-.2, 38.2, -4.2], 'hair', { rot: [0, 0, 18], origin: [-.4, 37.6, -5], tone: .02 }); H('hr_back', [-4.4, 31, .6], [4.4, 38.4, 4]);
  both((s, n) => { const X = (nm, a, b, o) => F.box('head', nm + '_' + n, [Math.min(s * a[0], s * b[0]), a[1], a[2]], [Math.max(s * a[0], s * b[0]), b[1], b[2]], 'hair', Object.assign({ paint: folds(3, .16) }, o)); X('hr_s1', [3.3, 31.6, -4], [4.8, 37.4, 1]); X('hr_s2', [3.7, 28.4, -3], [5.5, 33, .6], { tone: .05 }); X('hr_s3', [3.2, 25.8, -4], [5, 29.4, -.8], { tone: .1 }); X('hr_s4', [2.8, 24.6, -5.6], [4.4, 26.8, -3.4], { tone: .14 }); X('hr_w1', [1, 29.6, 3], [5, 35, 6.4], { tone: -.03 }); X('hr_w2', [1.8, 26.8, 5], [5.4, 31, 8.4], { tone: .05 }); X('hr_w3', [3, 25.4, 7.4], [6, 28.4, 10.6], { tone: .1 }); });
  H('crown', [-4.4, 38, -5.8], [4.4, 39.6, 3], 'copper', { paint: undefined }); [[-3.4, 1.4], [-1.7, 2], [0, 3], [1.7, 2], [3.4, 1.4]].forEach(([x, h], i) => H('crown_p' + i, [x - .6, 39.2, -5.7], [x + .6, 39.4 + h, -4.6], 'copper', { tone: i === 2 ? .14 : .04, paint: undefined }));

  F.both(({ bone, box, s }) => {
    bone('upperarm', 'chest', [6, 27.6, -.8], [0, 0, 36], { ao: 'none' }); bone('forearm', 'upperarm_$', [6.4, 21, -.8]); bone('hand', 'forearm_$', [6.4, 14.6, -.8]);
    box('upperarm_$', 'arm_a', [4.6, 20.8, -2.6], [8.2, 28.6, 1], 'skin'); box('upperarm_$', 'arm_s', [4.2, 25, -3], [8.6, 29, 1.4], 'dress', { paint: folds(3, .14) }); box('upperarm_$', 'arm_j', [4.4, 20.4, -2.8], [8.4, 21.8, 1.2], 'copper'); box('forearm_$', 'arm_b', [4.8, 14.4, -2.4], [8, 21, .8], 'skin', { tone: .03 }); box('forearm_$', 'arm_c', [4.5, 14.8, -2.7], [8.3, 16.6, 1.1], 'copper', { tone: .06 }); F.fist(box, 'hand_$', [6.4, 14.6, -.8], 'skin', .86);
  });

  // ================================================================ THE NAMEBOARD: strapped along her left forearm, letters read upwards in this pose
  B('board', 'hand_l', [-6.4, 14.6, -.8], [0, 0, 0], { ao: 'none' }); const FONT = { C: ['.##', '#..', '#..', '#..', '#..', '#..', '.##'], O: ['.#.', '#.#', '#.#', '#.#', '#.#', '#.#', '.#.'], N: ['#..#', '##.#', '##.#', '#.##', '#.##', '#..#', '#..#'], S: ['.##', '#..', '#..', '.#.', '..#', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '.#.'], A: ['.#.', '#.#', '#.#', '###', '#.#', '#.#', '#.#'], E: ['###', '#..', '#..', '##.', '#..', '#..', '###'] };
  const text = Array.from({ length: 7 }, (_, r) => [...'CONSTANCE'].map(c => FONT[c][r]).join('.')), bw = text[0].length, y0 = 14 - bw / 4, z0 = -.8 - 1.75;
  const name = p => { if (p.k !== 'west') return; const c = Math.floor((p.pos[1] - y0) * 2), r = Math.floor((p.pos[2] - z0) * 2), z = Math.abs(p.pos[2] + .8); if (z > 2.9) { p.useMat(p.c, 'gild', .62, .2); return; } if (r >= 0 && r < 7 && text[r][c] === '#') { p.useMat(p.c, 'gild', .9, .4); p.c.r = .4; } else if (r >= 1 && r < 8 && text[r - 1] && text[r - 1][c] === '#') p.c.t -= .2; };
  F.box('board', 'bd_a', [-10, 2.8, -4.2], [-8.6, 25.2, 2.6], 'sign', { paint: name }); F.box('board', 'bd_u', [-10.2, 4, -4.9], [-8.8, 24, -4], 'gild'); F.box('board', 'bd_d', [-10.2, 4, 2.4], [-8.8, 24, 3.3], 'gild'); F.box('board', 'bd_e', [-10.3, .8, -3.6], [-8.7, 3.6, 2], 'gild', { tone: .08 }); F.box('board', 'bd_e2', [-10.4, -.4, -1.9], [-8.9, 1.2, .3], 'gild', { tone: .16 }); F.box('board', 'bd_f', [-10.3, 24.4, -3.6], [-8.7, 26.6, 1.4], 'oak'); F.box('board', 'bd_g', [-10.1, 26, -3.2], [-8.8, 28.2, -.9], 'oak', { tone: .08 }); F.box('board', 'bd_strap', [-8.8, 16.4, -3.2], [-4.4, 18, 1.6], 'rust');

  // ================================================================ THE LANTERN. Handle along +Y, body hangs along -Z
  const gk = .86 * 3.2, wp = [6.4, 14.6 - gk, -.8]; B('weapon', 'hand_r', wp, [-90, 0, 0], { ao: 'none' }); const W = F.local('weapon', wp); W('hd', [-.7, -3.2, -.7], [.7, 3.2, .7], 'oak'); [-1, 1].forEach(k => W('hd_e' + k, [-.9, k * 3.2 - .6, -.9], [.9, k * 3.2 + .6, .9], 'copper'));
  B('lantern', 'weapon', [wp[0], wp[1], wp[2] - .6], [0, 0, 0], { ao: 'none' }); const L = F.local('lantern', [wp[0], wp[1], wp[2] - .6]); [-1, 1].forEach(k => L('ln_b' + k, [-.35, k * 2.9 - .4, -5], [.35, k * 2.9 + .4, 0], 'copper')); L('ln_br', [-.4, -3.2, -5.4], [.4, 3.2, -4.6], 'copper', { tone: .1 });
  L('ln_kn', [-.9, -.9, -5.8], [.9, .9, -4], 'copper', { tone: .1 }); L('ln_t1', [-2, -2, -7], [2, 2, -5.6], 'copper', { tone: .06 }); L('ln_t2', [-3.2, -3.2, -8.2], [3.2, 3.2, -6.8], 'copper'); L('ln_gl', [-2.3, -2.3, -14.4], [2.3, 2.3, -8], 'sea', { noOcclude: true, paint: p => { if (p.k === 'up' || p.k === 'down') return; const d = Math.hypot((p.x + .5) / p.w - .5, (p.y + .5) / p.h - .5); p.c.t = Math.max(.3, .9 - d * .95); p.c.e = Math.max(.3, .95 - d * 1.1); } });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, y], i) => L('ln_p' + i, [x * 2.4 - .45, y * 2.4 - .45, -14.6], [x * 2.4 + .45, y * 2.4 + .45, -8], 'copper', { tone: -.06 })); L('ln_bd', [-2.75, -2.75, -11.6], [2.75, 2.75, -10.9], 'copper', { tone: .04 }); L('ln_f1', [-3.2, -3.2, -15.8], [3.2, 3.2, -14.2], 'copper', { tone: -.04 }); L('ln_f2', [-2, -2, -16.8], [2, 2, -15.6], 'copper', { tone: -.08 }); B('glow', 'lantern', [wp[0], wp[1], wp[2] - 11.8], [0, 0, 0], { ao: 'none' });

  // ================================================================ THE SEA she brought with her: surf along the hull, a bow wave, a wall for her ability, a pool to sink into
  both((s, n) => { B('surf_' + n, 'root', [s * 5, 0, 0], [0, 0, 0], { ao: 'none' }); [[2.6, -8, 2.2, 22], [4.6, -3.4, 3, 24], [7, 1, 2.6, 26], [8.4, 5.6, 1.8, 14]].forEach(([x, z, h, r], i) => { F.cbox('surf_' + n, `sf_${n}${i}`, [s * x, h / 2, z], [3.4, h, 5.2], 'water', { rot: [0, s * r, 0], tone: i % 2 * .06 }); F.cbox('surf_' + n, `sfc_${n}${i}`, [s * (x + .3), h + .1, z + .4], [2, .9, 3.6], 'foam', { rot: [0, s * r, s * 6], tone: -.06 + i % 2 * .06 }); }); });
  B('curl', 'root', [0, 0, -8], [0, 0, 0], { ao: 'none' }); both((s, n) => { [[2, -10.4, 3.6, 40], [4.8, -8.4, 2.8, 52]].forEach(([x, z, h, r], i) => { F.cbox('curl', `cu_${n}${i}`, [s * x, h / 2, z], [4.4, h, 2.4], 'water', { rot: [i ? -10 : -16, s * -r + s * 14, 0] }); F.cbox('curl', `cuf_${n}${i}`, [s * x, h, z - .7], [3.6, 1.1, 2], 'foam', { rot: [-24, s * -r + s * 14, 0] }); }); });
  [100, 140, 180, 220, 260].forEach((d, i) => { const a = d / D, Rr = 26, x = -Math.sin(a) * Rr, z = -Math.cos(a) * Rr, h = [27, 37, 46, 37, 27][i], b = 'wave_' + i; B(b, 'root', [x, 0, z], [0, -d + 180, 0], { ao: 'none' }); // local -Z looks at her
    [[8.6, 0, .36, 6.4, 0, -.12], [8, .32, .66, 5, -1, 0], [7, .62, .88, 3.8, -2.6, .1]].forEach(([w, a0, a1, t, off, tn], j) => F.box(b, b + '_' + j, [x - w, h * a0, z + off - t / 2], [x + w, h * a1, z + off + t / 2], 'water', { tone: tn, paint: p => { if (p.k !== 'up' && p.k !== 'down') { const v = p.pos[1] / h, s = Math.sin(p.x * .9 + Math.sin(p.pos[1] * .35 + p.x * .2) * 1.3); p.c.t += (v - .45) * .34 + (s > .6 ? .12 : s < -.7 ? -.08 : 0); if (p.noise(.5, 4) > .86) p.c.t += .2; } else if (p.k === 'up') p.c.t -= .3; } })); F.box(b, b + '_f', [x - 7.4, h * .84, z - 5.6], [x + 7.4, h, z - 1.4], 'foam'); F.box(b, b + '_g', [x - 5.4, h * .76, z - 7], [x + 5.8, h * .92, z - 3.8], 'foam', { tone: -.06 }); [-5, 0, 4.6].forEach((o, k) => F.cbox(b, b + '_d' + k, [x + o, h * (.7 - k % 2 * .06), z - 5.4], [2, h * .16, 2], 'foam', { tone: -.1 })); F.box(b, b + '_b', [x - 9.2, 0, z - 4.8], [x + 9.2, 2.6, z - 2], 'foam', { tone: -.12 }); });
  B('pool', 'root', [0, 0, 0], [0, 0, 0], { ao: 'none' }); [[18, 8.6], [14.4, 14.4], [8.6, 18]].forEach(([x, z], i) => F.box('pool', 'pool' + i, [-x, 0, -z], [x, .8 + i * .05, z], 'water', { tone: -.05, paint: p => { if (p.k === 'up') { const d = Math.hypot(p.pos[0], p.pos[2]); if (d > 15.4 || Math.abs(d - 9 - p.noise(.2) * 2) < .5) p.useMat(p.c, 'foam', .8, 0); } } }));

  window.MODEL_BUILD = F.build();
})();
