/*
 * TALLIS, THE LONG VIGIL - geometry and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Uncommon: one small light (her own flame), one accent metal (brass). An acolyte made of candle wax, wearing the pan that catches her.
 */
(function () {
  const F = Forge, B = F.bone;
  F.begin('tallis', { atlas: 352, density: 2, pad: 1, aoRays: 32, aoDist: 7, aoStrength: .54, aoSees: { body: ['body'], cloth: ['cloth', 'body'], head: ['head'], weapon: ['weapon'], votive: ['votive'], none: [] } });

  // ---------------------------------------------------------------- palette (dark -> light, hue shifted)
  F.ramp('wax', ['#5a3320', '#8a5631', '#b98149', '#d9a968', '#ebcb92', '#f6e4bd', '#fff6de']);
  F.ramp('wine', ['#16080f', '#2d101b', '#4a1a2a', '#6d283a', '#92404f', '#b96a70']);
  F.ramp('linen', ['#34313f', '#56525f', '#827d87', '#aaa5ab', '#cbc7c8', '#e3e0dc', '#faf7f0']);
  F.ramp('brass', ['#241306', '#4a2b0c', '#7d5118', '#b07f2c', '#d8ab4c', '#f3d587', '#fff4cc']);
  F.ramp('wood', ['#1d120d', '#35231a', '#523727', '#735038', '#946d4d', '#b48f69', '#d3b48e']);
  F.ramp('soot', ['#0f0c12', '#1c1820', '#2c2630', '#403843', '#574d59', '#736772']);
  F.ramp('flame', ['#a82c05', '#ec6a0e', '#ff9d22', '#ffd05c', '#fff0b0']);
  F.ramp('black', ['#050405', '#0d0b0c', '#171415', '#231f20']);

  F.mat('wax', { ramp: 'wax', painter: 'carved', rough: .42, base: .56, noise: .06 });
  F.mat('waxD', { ramp: 'wax', painter: 'carved', rough: .36, base: .68, noise: .06 });
  F.mat('wine', { ramp: 'wine', painter: 'cloth', rough: .94, base: .44, noise: .1 });
  F.mat('linen', { ramp: 'linen', painter: 'cloth', rough: .92, base: .6, noise: .06 });
  F.mat('brass', { ramp: 'brass', painter: 'gilt', metal: .9, rough: .32, base: .54, noise: .08 }); F.mat('gold', { ramp: 'brass', painter: 'gilt', metal: .9, rough: .32, base: .58, noise: .06 });
  F.mat('wood', { ramp: 'wood', painter: 'wood', rough: .8, base: .42, along: 'v', knots: 0 });
  F.mat('shoe', { ramp: 'soot', painter: 'leather', rough: .6, base: .36 });
  F.mat('sash', { ramp: 'soot', painter: 'cloth', rough: .9, base: .4, noise: .08 });
  F.mat('black', { ramp: 'black', painter: 'flat', rough: .7, base: .3 });
  F.mat('white', { ramp: 'linen', painter: 'flat', rough: .5, base: .97 });
  F.mat('flame', { ramp: 'flame', painter: 'glow', base: .74, noise: .06, glow: 1 }); F.mat('flameD', { ramp: 'flame', painter: 'glow', base: .5, noise: .1, glow: .8 });

  const K = { k: { mat: 'black', t: .3, h: -.4 }, w: { mat: 'white', t: .98, h: .1 }, m: { mat: 'wax', t: .1, h: -.4 }, p: { mat: 'wine', t: .92, h: 0 }, b: { mat: 'wax', t: .22, h: .3 }, s: { dt: -.12 } };
  F.glyph('face', ['...b....b...', '.bb......bb.', '............', '..kk....kk..', '..wk....wk..', '..kk....kk..', '.pp......pp.', '.....mm.....', '.....mm.....'], K);
  // the wax is lit from above: warm and slightly glowing at the top, cooler lower down
  const lit = (y0, y1, k = .16) => p => { const v = Math.max(0, Math.min(1, (p.pos[1] - y0) / (y1 - y0))); p.c.t += v * .2 - .08;  if (v > .55) { p.c.e = k * (v - .55) / .45; } };
  const lace = y => p => { if (p.k === 'up' || p.k === 'down') return; const d = Math.floor((p.pos[1] - y) * 2), x = p.x % 4; if (d === 0 && (x === 0 || x === 3)) p.useMat(p.c, 'wine', .3, -.8); else if (d === 1 && x === 1) p.useMat(p.c, 'wine', .34, -.6); else if (d === 3) p.useMat(p.c, 'brass', x % 2 ? .52 : .66, .3); };
  const hem = (y, inner) => p => { const d = p.pos[1] - y; if (p.k === inner || p.k === 'down') { p.useMat(p.c, 'sash', .3, 0); return; } if (d < .6) p.useMat(p.c, 'brass', .5, .2); else if (d < 1.2) p.c.t -= .14; if (p.noise(.5, 3) > .8 && d < 5) p.useMat(p.c, 'wax', .7, .5); };

  // ---------------------------------------------------------------- skeleton: a small body under a very tall head
  B('root', null, [0, 0, 0]); B('hips', 'root', [0, 13.4, 0]); B('spine', 'hips', [0, 15.4, 0]); B('chest', 'spine', [0, 19, 0]); B('neck', 'chest', [0, 25.4, 0]); B('head', 'neck', [0, 26.6, 0], [0, 0, 0], { ao: 'head' });

  // ================================================================ BODY: white surplice over a wine red cassock
  F.box('hips', 'pelvis', [-3.6, 11, -2.8], [3.6, 15.4, 2.8], 'wine'); F.box('spine', 'waist', [-4, 13.6, -3.1], [4, 20, 3.1], 'linen', { tone: -.03 }); F.box('chest', 'ribs', [-4.5, 18.6, -3.4], [4.5, 25, 3.4], 'linen'); F.box('chest', 'yoke', [-5.4, 22.4, -3], [5.4, 25.4, 3], 'linen', { tone: .05 });
  F.box('chest', 'stole_r', [1.6, 13, -4], [3.4, 25.6, -3.3], 'wine', { tone: .06, paint: p => { const y = p.pos[1]; if (y < 13.6 || (y > 15 && y < 15.6)) p.useMat(p.c, 'brass', .6, .3); } }); F.box('chest', 'stole_l', [-3.4, 14.6, -4], [-1.6, 25.6, -3.3], 'wine', { tone: .02, paint: p => { const y = p.pos[1]; if (y < 15.2 || (y > 16.6 && y < 17.2)) p.useMat(p.c, 'brass', .6, .3); } });
  F.box('spine', 'cord', [-4.3, 14.8, -3.5], [4.3, 16, 3.5], 'brass', { paint: p => { p.useMat(p.c, 'wax', (p.x + p.y) % 3 ? .5 : .22, (p.x + p.y) % 3 ? .4 : -.4); } }); B('cordend', 'spine', [3.6, 15.4, -3.8], [0, 0, 0], { ao: 'none' }); F.box('cordend', 'cord_a', [3.2, 9, -4.7], [4, 15.6, -3.9], 'wax', { tone: -.12, paint: p => { if ((p.x + p.y) % 3 === 0) p.c.t -= .24; } }); F.box('cordend', 'cord_t', [2.9, 7, -5], [4.3, 9.4, -3.6], 'wine', { tone: .1 });
  // surplice skirts, front and back, with a lace edge
  B('sur_f', 'hips', [0, 14.4, -3.4], [0, 0, 0], { ao: 'cloth' }); F.box('sur_f', 'sur_f', [-4.7, 7.6, -4.3], [4.7, 14.8, -3.5], 'linen', { noOcclude: true, paint: lace(7.6) }); B('sur_b', 'hips', [0, 14.4, 3.4], [0, 0, 0], { ao: 'cloth' }); F.box('sur_b', 'sur_b', [-4.7, 7, 3.5], [4.7, 14.8, 4.3], 'linen', { noOcclude: true, paint: lace(7) });
  F.both(({ bone, box }) => { bone('sur_s', 'hips', [4, 14.4, 0], [0, 0, 6], { ao: 'cloth' }); box('sur_s_$', 'sur_s', [4, 7.4, -3.7], [4.8, 14.8, 3.7], 'linen', { noOcclude: true, tone: -.03, paint: lace(7.4) }); });
  // cassock: eight panels of two parts, simulated as one closed ring
  const pan = (n, px, x0, x1, z0, z1, inner) => { B(n + '1', 'hips', [px[0], 13.6, px[1]], [0, 0, 0], { ao: 'body' }); B(n + '2', n + '1', [px[0], 8, px[1]], [0, 0, 0], { ao: 'body' }); F.box(n + '1', n + '_a', [x0, 7.4, z0], [x1, 14.2, z1], 'wine'); F.box(n + '2', n + '_b', [x0 - .15, 1.8, z0 - .12], [x1 + .15, 8.4, z1 + .12], 'wine', { tone: -.02, paint: hem(1.8, inner) }); };
  pan('gf', [0, -2.8], -2.1, 2.1, -3.4, -2.6, 'south'); pan('gb', [0, 2.8], -2.1, 2.1, 2.6, 3.4, 'north');
  F.both(({ bone, box, s }) => {
    const q = (n, px, x0, x1, z0, z1, inner) => { bone(n + '1', 'hips', [px[0], 13.6, px[1]], [0, 0, 0], { ao: 'body' }); bone(n + '2', n + '1_$', [px[0], 8, px[1]], [0, 0, 0], { ao: 'body' }); box(n + '1_$', n + '_a', [x0, 7.4, z0], [x1, 14.2, z1], 'wine', { tone: .02 }); box(n + '2_$', n + '_b', [x0 - .15, 1.8, z0 - .12], [x1 + .15, 8.4, z1 + .12], 'wine', { paint: hem(1.8, inner) }); };
    q('gc', [2.6, -2.4], 1.4, 4.2, -3.2, -2.4, 'south'); q('gs', [3.6, 0], 3.2, 4, -2.8, 2.8, s > 0 ? 'west' : 'east'); q('gd', [2.6, 2.4], 1.4, 4.2, 2.4, 3.2, 'north');
  });

  // ================================================================ THE PAN: a brass candle dish for a collar, with its finger ring at the back
  B('pan', 'chest', [0, 25.2, 0]); const disc = (bone, n, y, h, r, m, o = {}) => [[1, .5], [.5, 1], [.78, .78]].forEach(([a, b], i) => F.box(bone, n + i, [-r * a, y + i * .03, -r * b], [r * a, y + h + i * .03, r * b], m, o));
  disc('pan', 'dish', 24.8, .9, 7.8, 'brass', { tone: -.06 });
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = 8, w = i % 2 ? 3.3 : 4.2; F.cbox('pan', 'rim' + i, [Math.sin(a) * r, 26, -Math.cos(a) * r], [w * 2, 1.7, .9], 'brass', { rot: [0, -i * 45, 0], tone: .06 }); }
  disc('pan', 'melt', 25.6, .7, 6, 'waxD', { paint: lit(22, 26, .1) });
  // what ran over the edge
  [[-3.4, -8.5, 3.2, 1.7], [-.6, -8.6, 5, 1.5], [1.8, -8.5, 2.2, 1.9], [6.6, -6, 3.6, 1.6], [-7.2, -5, 2.6, 1.7], [8.5, 1, 4.4, 1.6], [-8.5, 2.4, 3.4, 1.8]].forEach(([x, z, l, w], i) => { F.cbox('pan', 'run' + i, [x, 26.6 - l / 2, z], [w, l + 1.2, w * .8], 'waxD', { rot: [0, Math.abs(x) > 6 ? 45 : 0, 0] }); });
  F.box('pan', 'ring_a', [-4.6, 25, 8.4], [-3.4, 26.2, 13.4], 'brass'); F.box('pan', 'ring_b', [-1, 25, 8.4], [.2, 26.2, 13.4], 'brass'); F.box('pan', 'ring_c', [-4.6, 25, 12.6], [.2, 26.2, 13.8], 'brass', { tone: .08 }); F.box('pan', 'thumb', [-4, 26, 8.2], [-.4, 26.9, 11.4], 'brass', { tone: .12 });

  // ================================================================ HEAD: a church candle with drips for hair
  const H = (n, a, b, m = 'wax', o = {}) => F.box('head', n, a, b, m, Object.assign({ paint: lit(28, 43) }, o));
  H('can_a', [-3, 25.8, -3.8], [3, 37.6, 3.8], 'wax', { glyph: { name: 'face', faces: ['north'], dy: 1 } }); H('can_b', [-3.8, 25.8, -3], [3.8, 37.6, 3], 'wax'); 
  [[-3.2, 34.6, 1.6], [-1.6, 35.6, 1.7], [.2, 34.9, 1.4], [1.7, 33.6, 1.6]].forEach(([x, y, w], i) => H('fringe' + i, [x, y, -4.5], [x + w, 38, -3.5], 'waxD', { tone: [.04, 0, .06, .02][i] }));
  F.both(({ box }) => { box('head', 'lock_a', [3.4, 29.2, -3.6], [4.7, 38, -1.8], 'waxD', { paint: lit(28, 43) }); box('head', 'lock_b', [3.6, 27, -1.9], [5, 37.8, 0], 'waxD', { tone: .04, paint: lit(28, 43) }); box('head', 'lock_c', [3.5, 28.6, -.1], [4.8, 37.6, 1.8], 'waxD', { tone: -.03, paint: lit(28, 43) }); });
  [[-3.6, 27.4], [-1.8, 26.2], [0, 28], [1.8, 26.6]].forEach(([x, y], i) => H('lock_k' + i, [x, y, 3.4], [x + 1.9, 38, 4.7], 'waxD', { tone: [.02, .05, -.02, .04][i] })); H('tear', [-2.9, 27.6, -4.3], [-2.1, 31, -3.6], 'waxD', { tone: .1 });
  // the part that burns away: scaled down by `Burn Brighter`
  B('stub', 'head', [0, 37.4, 0], [0, 0, 0], { ao: 'head' }); const T = (n, a, b, m = 'wax', o = {}) => F.box('stub', n, a, b, m, Object.assign({ paint: lit(32, 43, .5) }, o));
  T('st_a', [-2.9, 37.2, -3.7], [2.9, 42.6, 3.7]); T('st_b', [-3.7, 37.2, -2.9], [3.7, 42.2, 2.9]); T('st_lip', [-3.9, 41.4, -2], [-1.2, 43.4, 2.6], 'waxD'); T('st_lip2', [1, 41.6, -3.9], [3.2, 43, -.6], 'waxD', { tone: .04 }); T('st_drip', [2.4, 36.4, -4.2], [3.8, 42.4, -2.8], 'waxD'); T('st_drip2', [-3.3, 38, -4.3], [-1.9, 42.6, -3], 'waxD', { tone: .05 }); T('st_drip3', [-4.4, 36, .4], [-3.2, 42, 2], 'waxD'); T('st_well', [-2, 42.3, -2], [2, 42.8, 2], 'flameD', { paint: undefined, noOcclude: true });
  B('flame', 'head', [0, 42.6, 0], [0, 0, 0], { ao: 'none' }); B('flame2', 'flame', [0, 47, 0], [0, 0, 0], { ao: 'none' }); const Fl = (bone, n, c, s, m, o = {}) => F.cbox(bone, n, c, s, m, Object.assign({ noOcclude: true }, o));
  F.box('flame', 'wick', [-.35, 42.4, -.35], [.35, 45, .35], 'black', { noOcclude: true, rot: [0, 0, 8] }); Fl('flame', 'fl_a', [0, 45.6, 0], [2.8, 3.2, 2.8], 'flame'); Fl('flame', 'fl_b', [0, 45.4, 0], [3.2, 2.2, 3.2], 'flame', { rot: [0, 45, 0], tone: -.12 }); Fl('flame2', 'fl_c', [0, 48, 0], [2, 2.6, 2], 'flame', { tone: -.16 }); Fl('flame2', 'fl_d', [.1, 49.8, 0], [1.2, 2.2, 1.2], 'flameD', { tone: .06 }); Fl('flame2', 'fl_e', [.2, 51.3, 0], [.6, 1.4, .6], 'flameD', { tone: -.1 });

  // ================================================================ ARMS in wide white sleeves
  F.both(({ bone, box }) => {
    bone('upperarm', 'chest', [5, 23.8, 0], [0, 0, 36], { ao: 'none' }); bone('forearm', 'upperarm_$', [5.4, 17.8, 0]); bone('hand', 'forearm_$', [5.4, 11.8, 0]); bone('slv', 'forearm_$', [5.4, 14.6, 1.6], [0, 0, 0], { ao: 'none' });
    box('upperarm_$', 'sl_up', [3.6, 17.4, -2], [7.4, 24.8, 2], 'linen', { tone: .02 }); box('forearm_$', 'arm', [4.4, 11.6, -1.1], [6.5, 17.6, 1.1], 'wine', { paint: p => { if (p.y > p.h - 3) p.useMat(p.c, 'brass', .6, .2); } }); box('forearm_$', 'sl_low', [3.2, 13.8, -2.4], [7.8, 18.4, 2.6], 'linen', { paint: lace(13.8) });
    box('slv_$', 'sl_hang', [3.4, 9.6, 1.4], [7.6, 15.4, 2.8], 'linen', { tone: -.05, paint: lace(9.6) }); F.fist(box, 'hand_$', [5.4, 11.8, 0], 'wax', .8);
  });
  // ================================================================ LEGS: only the shoes ever show
  F.both(({ bone, box }) => { bone('thigh', 'hips', [2, 12.6, 0]); bone('shin', 'thigh_$', [2.1, 7.6, 0]); bone('foot', 'shin_$', [2.1, 2.8, .2]); box('thigh_$', 'thigh', [.8, 7, -1.3], [3.3, 13, 1.4], 'sash'); box('shin_$', 'shin', [1, 2.4, -1.1], [3.2, 8, 1.2], 'wax'); box('foot_$', 'shoe', [.7, .6, -3.4], [3.6, 3, 1.8], 'shoe'); box('foot_$', 'toe', [.9, .6, -4.2], [3.4, 2, -3], 'shoe', { tone: .1 }); box('foot_$', 'sole', [.5, 0, -4], [3.8, .9, 2], 'shoe', { tone: -.12 }); });

  // ================================================================ LIGHTER AND SNUFFER: bell on the +Z side, lighting wick on the other
  const wp = [5.4, 11.8 - 2.56, 0]; B('weapon', 'hand_r', wp, [-90, 0, 0], { ao: 'weapon' }); const W = F.local('weapon', wp);
  W('pole', [-.6, -17.4, -.6], [.6, 20.6, .6], 'wood'); W('pole_f', [-.9, -18.4, -.9], [.9, -16.4, .9], 'brass'); W('pole_g', [-.85, -3, -.85], [.85, 3.4, .85], 'wine', { paint: p => { if ((p.x + p.y * 2) % 6 < 1) p.c.t -= .24; } }); W('pole_r', [-1, 9, -1], [1, 10.4, 1], 'brass'); W('pole_h', [-1.1, 19.4, -1.1], [1.1, 22, 1.1], 'brass'); W('pole_k', [-.7, 22, -.7], [.7, 23.6, .7], 'brass', { tone: .1 });
  W('hook_a', [-.45, 20.6, .8], [.45, 21.6, 5], 'brass'); W('hook_b', [-.4, 18.8, 4.2], [.4, 21, 5], 'brass', { tone: -.04 }); W('bell_t', [-.8, 18, 3.8], [.8, 19.2, 5.4], 'brass', { tone: .1 }); W('bell_a', [-1.5, 16, 3.1], [1.5, 18.2, 6.1], 'brass'); W('bell_b', [-2.2, 13.4, 2.4], [2.2, 16.2, 6.8], 'brass', { tone: .03, paint: p => { if (p.k === 'down') p.useMat(p.c, 'black', .2, -.8); } }); W('bell_c', [-2.6, 13, 2], [2.6, 14.1, 7.2], 'brass', { tone: .1, paint: p => { if (p.k === 'down') p.useMat(p.c, 'black', .2, -.8); } });
  W('wk_a', [-.45, 20.6, -3.4], [.45, 21.6, -.8], 'brass'); W('wk_b', [-.45, 20.8, -4], [.45, 25.4, -3.1], 'brass', { rot: [-10, 0, 0], origin: [0, 21, -3.5] }); W('wk_c', [-.25, 25, -4.7], [.25, 26.6, -4.2], 'wax');
  B('taper', 'weapon', [wp[0], wp[1] + 26.4, wp[2] - 4.5], [0, 0, 0], { ao: 'none' }); F.cbox('taper', 'taper_a', [wp[0], wp[1] + 27.4, wp[2] - 4.5], [1.2, 1.8, 1.2], 'flame', { noOcclude: true }); F.cbox('taper', 'taper_b', [wp[0], wp[1] + 28.8, wp[2] - 4.5], [.6, 1.4, .6], 'flameD', { noOcclude: true });

  // ================================================================ VOTIVES for her ability, and the puddle she ends in. Scaled to nothing in every other clip
  const N = 6; for (let i = 0; i < N; i++) { const a = (i + .5) / N * Math.PI * 2, R = 25, x = -Math.sin(a) * R, z = -Math.cos(a) * R, h = [6, 9, 7.4, 5.4, 8.4, 7][i], b = 'votive_' + i, f = 'vflame_' + i; B(b, 'root', [x, 0, z], [0, 0, 0], { ao: 'votive' }); B(f, b, [x, h, z], [0, 0, 0], { ao: 'none' });
    F.box(b, b + '_d', [x - 2.6, 0, z - 2.6], [x + 2.6, .8, z + 2.6], 'brass', { rot: [0, 45, 0] }); F.box(b, b + '_p', [x - 2, .6, z - 2], [x + 2, 1.3, z + 2], 'waxD'); F.box(b, b + '_c', [x - 1.4, .8, z - 1.4], [x + 1.4, h, z + 1.4], 'wax', { paint: lit(0, h, .4) }); F.box(b, b + '_r', [x + .4, h - 3.4, z - 1.9], [x + 1.5, h + .3, z - .8], 'waxD'); F.box(b, b + '_r2', [x - 1.8, h - 2.4, z + .2], [x - .8, h + .4, z + 1.3], 'waxD');
    F.cbox(f, f + '_a', [x, h + 1, z], [1.5, 2.4, 1.5], 'flame', { noOcclude: true }); F.cbox(f, f + '_b', [x, h + 2.8, z], [.8, 1.8, .8], 'flameD', { noOcclude: true }); }
  B('pool', 'root', [0, 0, 0], [0, 0, 0], { ao: 'none' }); [[-9, -5, 9, 7], [-6, -8.4, 7, 9.6], [-11, -1.6, -5, 4.4], [6, -4.4, 11.6, 2]].forEach(([a, b, c, d], i) => F.box('pool', 'pool' + i, [a, 0, b], [c, .7 + i * .06, d], 'waxD', { tone: -.06 + i * .03 }));

  window.MODEL_BUILD = F.build();
})();
