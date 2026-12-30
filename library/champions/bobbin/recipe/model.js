/*
 * BOBBIN, THE UNHEMMED - geometry, rig and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Common: one clear shape (a plump caterpillar with paper wings and shears as tall as he is). Half of his livery is velvet, the other half is still muslin, chalk and pins. No glow.
 */
(function () {
  const F = Forge, B = F.bone;
  F.begin('bobbin', { atlas: 320, density: 2, pad: 1, aoRays: 32, aoDist: 7, aoStrength: .54, aoSees: { body: ['body'], head: ['head', 'body'], arm: ['arm'], small: ['small', 'body'], leg: ['leg', 'body'], weapon: ['weapon'], wing: ['wing'], tail: ['tail', 'body'] } });

  // ---------------------------------------------------------------- palette (dark -> light, hue shifted)
  F.ramp('velvet', ['#150b1a', '#28152e', '#432448', '#623962', '#845680', '#ad84a6']);
  F.ramp('muslin', ['#4c463c', '#746b5a', '#a0957d', '#c6bb9f', '#e0d8c0', '#f3eedd']);
  F.ramp('paper', ['#3f2f1d', '#664e31', '#927349', '#b99a67', '#d6bd8c', '#ecdcb6']);
  F.ramp('skin', ['#2f3d22', '#526a37', '#7f9a55', '#a9bf7a', '#cbd99f', '#e8f0cc']);
  F.ramp('lilac', ['#46304a', '#745076', '#a27ca0', '#c8a6c2', '#e4cdde']);
  F.ramp('berry', ['#2a0a16', '#541427', '#882740', '#b4475c', '#d67e87']);
  F.ramp('leaf', ['#17220f', '#2d4420', '#4a6a33', '#71934f', '#a0bd78']);
  F.ramp('tape', ['#4a2f08', '#7d5410', '#b5831f', '#d8a93c', '#edcb72', '#f8e6ae']);
  F.ramp('iron', ['#101115', '#1d1f25', '#2f323a', '#474b55', '#676c77', '#9096a0', '#c4c9cf']);
  F.ramp('wood', ['#1c120d', '#33231a', '#4f3827', '#6f5239', '#907050', '#b0906d']);
  F.ramp('black', ['#08060a', '#120e16', '#1f1926', '#2e2636']);

  F.mat('velvet', { ramp: 'velvet', painter: 'quilt', patches: ['velvet'], cell: 3.1, shared: 'livery', rough: .95, base: .5, noise: .08 });
  F.mat('velvetP', { ramp: 'velvet', painter: 'cloth', rough: .95, base: .48, noise: .1 });
  F.mat('muslin', { ramp: 'muslin', painter: 'cloth', rough: .97, base: .62, noise: .05 });
  F.mat('linen', { ramp: 'muslin', painter: 'cloth', rough: .95, base: .8, noise: .06 });
  F.mat('paper', { ramp: 'paper', painter: 'cloth', rough: .9, base: .64, noise: .07 });
  F.mat('skin', { ramp: 'skin', painter: 'carved', rough: .6, base: .62, noise: .05 });
  F.mat('fluff', { ramp: 'skin', painter: 'fur', rough: 1, base: .84, noise: .14, tuft: 4 });
  F.mat('lilac', { ramp: 'lilac', painter: 'flat', rough: .7, base: .56, noise: .06 });
  F.mat('berry', { ramp: 'berry', painter: 'cloth', rough: .9, base: .56, noise: .1 });
  F.mat('leaf', { ramp: 'leaf', painter: 'cloth', rough: .9, base: .56, noise: .1 });
  F.mat('tape', { ramp: 'tape', painter: 'flat', rough: .75, base: .62, noise: .05 });
  F.mat('iron', { ramp: 'iron', painter: 'plate', metal: .75, rough: .52, base: .42, noise: .14, scratch: 1.4 });
  F.mat('edge', { ramp: 'iron', painter: 'plate', metal: .85, rough: .34, base: .74, noise: .07, scratch: 1 });
  F.mat('steel', { ramp: 'iron', painter: 'plate', metal: .55, rough: .42, base: .66, noise: .12, scratch: 1.4 });
  F.mat('enamel', { ramp: 'berry', painter: 'plate', metal: .1, rough: .5, base: .56, noise: .16, scratch: 1.5 });
  F.mat('leather', { ramp: 'wood', painter: 'leather', rough: .85, base: .36 });
  F.mat('wood', { ramp: 'wood', painter: 'wood', rough: .85, base: .6, knots: 0 });
  F.mat('thread', { ramp: 'lilac', painter: 'wrap', rough: .8, base: .62 });
  F.mat('black', { ramp: 'black', painter: 'flat', rough: .8, base: .3 });
  F.mat('white', { ramp: 'muslin', painter: 'flat', rough: .4, base: .97 });

  const K = { k: { mat: 'black', t: .22, h: 0 }, K: { mat: 'black', t: .8, h: 0 }, w: { mat: 'white', t: .98, h: .2 }, m: { mat: 'skin', t: .16, h: -.3 }, l: { mat: 'lilac', t: .6, h: .1 }, L: { mat: 'lilac', t: .42, h: 0 } };
  F.glyph('eyes', ['..kkk.........kkk..', '.kkkkk.......kkkkk.', '.kwwkk.......kwwkk.', '.kwwkk.......kwwkk.', '.kkkkk.......kkkkk.', '.kkkKk.......kKkkk.', '..kKk.........kKk..'], K);
  F.glyph('mouth', ['m....m', '.mmmm.'], K); F.glyph('cheek', ['.ll.', 'llll', '.ll.'], K); F.glyph('spot', ['.LL.', 'LllL', 'LllL', '.LL.'], K);
  // running stitch around the edge of a face, a chalked cutting line across it, pins
  const stitch = (mat = 'white', every = 3) => p => { if (p.k === 'up' || p.k === 'down') return; const e = p.x === 1 || p.x === p.w - 2 || p.y === 1 || p.y === p.h - 2; if (e && (p.x + p.y) % every) p.useMat(p.c, mat, .9, .1); };
  // big loose basting along the hem and down the outside
  const baste = mat => p => { if (p.k === 'up' || p.k === 'down') return; if ((p.y === p.h - 2 && p.x % 4 < 2) || ((p.k === 'east' || p.k === 'west') && p.x === p.w >> 1 && p.y % 4 < 2)) p.useMat(p.c, mat, .6, .3); };
  const chalk = p => { if (p.k === 'up' || p.k === 'down') return; if (p.x === Math.round(p.w * .55 + p.y * .18) && p.y % 4 < 3) p.useMat(p.c, 'velvetP', .72, 0); if (p.y === p.h - 2 && p.x % 4 < 2) p.useMat(p.c, 'berry', .62, .2); };
  let np = 0; const pin = (bone, x, y, z, rot, m = 'berry', l = 2) => { const o = { rot, origin: [x, y, z] }; F.box(bone, 'pin' + np, [x - .15, y, z - .15], [x + .15, y + l, z + .15], 'edge', o); F.box(bone, 'pinhead' + np++, [x - .4, y + l - .1, z - .4], [x + .4, y + l + .7, z + .4], m, Object.assign({ tone: .2 }, o)); };

  // ---------------------------------------------------------------- skeleton: three fat segments standing up, three more dragging behind
  B('root', null, [0, 0, 0]); B('hips', 'root', [0, 7.4, 0]); B('spine', 'hips', [0, 12.4, .4]); B('chest', 'spine', [0, 18.6, .4]); B('neck', 'chest', [0, 24.4, 0]); B('head', 'neck', [0, 26, 0]);

  // ================================================================ BODY. +X half muslin, -X half velvet
  const seg = (bone, n, y0, y1, w, d, z = 0) => {
    F.box(bone, n + '_m', [0, y0, z - d], [w, y1, z + d], 'muslin', { paint: chalk }); F.box(bone, n + '_v', [-w, y0, z - d], [0, y1, z + d], 'velvet');
    F.box(bone, n + '_mb', [0, y0 + .9, z - d - 1.1], [w - 1.9, y1 - .9, z + d + 1.1], 'muslin', { tone: .03, paint: p => { chalk(p); if ((p.k === 'north' && p.x === p.w - 1) || (p.k === 'south' && p.x === 0)) { if (p.y % 3) p.useMat(p.c, 'berry', .6, .2); } } }); F.box(bone, n + '_vb', [-w + 1.9, y0 + .9, z - d - 1.1], [0, y1 - .9, z + d + 1.1], 'velvet', { tone: .04 });
    F.both(({ box, s }) => box(bone, n + '_side', [w - 1.2, y0 + 1.1, z - d + 1.9], [w + .9, y1 - 1.1, z + d - 1.9], s > 0 ? 'muslin' : 'velvet', { tone: -.03 }));
  };
  seg('hips', 'seg1', 5, 11.9, 6.3, 5.4, .4); seg('spine', 'seg2', 12.8, 18.2, 5.8, 5, .3); seg('chest', 'seg3', 19, 24.4, 5, 4.3, .2);
  F.box('spine', 'crease1', [-5.6, 11.4, -5.4], [5.6, 13.3, 5.9], 'skin', { tone: -.12 }); F.box('chest', 'crease2', [-4.9, 17.7, -4.9], [4.9, 19.5, 5.3], 'skin', { tone: -.12 });
  // three buttons, none of which match
  [['chest', 21.2, 'tape', 1.7], ['spine', 15.6, 'wood', 2], ['hips', 9.2, 'berry', 1.8]].forEach(([b, y, m, s], i) => F.cbox(b, 'button' + i, [-1.5, y, [-5.3, -5.9, -6][i]], [s, s, .7], m, { tone: .1, rot: [0, 0, i * 20], paint: p => { if (p.k === 'north' && p.x > 0 && p.x < p.w - 1 && p.y > 0 && p.y < p.h - 1) p.c.t -= .3; } }));
  F.box('chest', 'collar_v', [-5.1, 22.2, -5.7], [-.6, 25, -3.4], 'velvetP', { tone: .16, rot: [0, 0, 12], origin: [-2.6, 24, -4.6] }); F.box('chest', 'collar_p', [.4, 21.6, -5.6], [4.6, 25, -3.6], 'paper', { rot: [0, 0, -14], origin: [2.4, 24, -4.6], paint: stitch('black') });
  F.box('chest', 'ruff', [-4.7, 23.6, -4.4], [4.7, 26.4, 4.4], 'fluff'); F.box('chest', 'ruff_b', [-3.6, 24, -5.2], [3.6, 25.9, 5.3], 'fluff', { tone: .05 });
  pin('chest', 3.4, 20.6, -5, [-70, 0, 40], 'tape', 1.5); pin('spine', 4.4, 16.4, -5.6, [-70, 0, 60], 'berry', 1.5); pin('hips', 3.6, 10.6, -6, [-75, 0, 30], 'tape', 1.5);

  // tape measure around the neck
  const ticks = p => { if (p.k !== 'north' && p.k !== 'south') return; if (p.y % 2 === 0 && p.x < (p.y % 8 === 0 ? 3 : 1.5)) p.useMat(p.c, 'black', .6, 0); if (p.k === 'north' && p.y % 8 === 4 && p.x === p.w - 2) p.useMat(p.c, 'berry', .5, 0); };
  F.box('chest', 'tape_neck', [-5, 24.5, -4.9], [5, 25.7, 4.8], 'tape', { tone: -.08, paint: p => { if (p.k !== 'up' && p.k !== 'down' && p.x % 2 === 0 && p.y > 0) p.useMat(p.c, 'black', .6, 0); } }); F.box('chest', 'tape_r', [2.6, 16.8, -6.3], [4.6, 25.2, -5.7], 'tape', { paint: ticks, rot: [0, 0, -3], origin: [3.6, 25, -6] });
  B('tape1', 'chest', [-3.4, 25, -6], [0, 0, 0], { ao: 'small' }); B('tape2', 'tape1', [-3.7, 17.4, -6.6], [0, 0, 0], { ao: 'small' }); F.box('tape1', 'tape_a', [-4.6, 17, -6.7], [-2.6, 25.4, -6.1], 'tape', { paint: ticks }); F.box('tape2', 'tape_b', [-4.7, 8.6, -6.9], [-2.7, 17.6, -6.3], 'tape', { paint: ticks }); F.box('tape2', 'tape_end', [-4.8, 7.8, -7], [-2.6, 9, -6.2], 'iron', { tone: .2 });

  // ================================================================ TAIL
  [[9.4, 1, 9.4, 5, 10.8], [7.6, .8, 7.6, 10, 15.2], [5.4, .5, 5.6, 14.6, 19.2]].forEach(([w, y0, y1, z0, z1], i) => {
    const n = 'tail' + (i + 1); B(n, i ? 'tail' + i : 'hips', [0, [5.6, 4.4, 3.2][i], z0 + .6], [0, 0, 0], { ao: 'tail' }); F.box(n, n + '_a', [-w / 2, y0, z0], [w / 2, y1, z1], 'skin', { tone: i * .03 - .04, glyph: { name: 'spot', faces: ['east', 'west', 'up'], dy: i ? 0 : -2 } }); F.box(n, n + '_b', [-w / 2 + 1.2, y0 + .5, z0 + .8], [w / 2 - 1.2, y1 + .9, z1 - .8], 'skin', { tone: i * .03 + .02, glyph: { name: 'spot', faces: ['up'] } }); F.both(({ box }) => box(n, n + '_foot', [w / 2 - 1.4, 0, z0 + 1.4], [w / 2 + .5, 1.6, z1 - 1.2], 'skin', { tone: -.12 }));
  });
  // his coat is not long enough for the rest of him
  F.box('tail1', 'coat_v', [-5.1, 4.2, 4.9], [0, 10.2, 8.6], 'velvet', { tone: -.04 }); F.box('tail1', 'coat_m', [0, 4.2, 4.9], [5.1, 10.2, 8.8], 'muslin', { paint: baste('berry') }); F.box('tail3', 'horn', [-.8, 5, 17], [.8, 8.4, 18.4], 'lilac', { rot: [28, 0, 0], origin: [0, 5, 17.6] });

  // ================================================================ HEAD
  const H = (n, a, b, m, o) => F.box('head', n, a, b, m, o);
  H('skull', [-5.6, 25.8, -4.8], [5.6, 35, 4.4], 'skin', { glyph: [{ name: 'eyes', faces: ['north'], dy: -.5 }, { name: 'mouth', faces: ['north'], dy: 6 }, { name: 'cheek', faces: ['north'], dx: -8.5, dy: 4.5 }, { name: 'cheek', faces: ['north'], dx: 8.5, dy: 4.5 }] }); H('skull_side', [-6.4, 27, -3.4], [6.4, 33.8, 3], 'skin', { tone: -.03, glyph: { name: 'spot', faces: ['east', 'west'], dx: 1, dy: 1 } }); H('skull_top', [-4.4, 34.4, -3.8], [4.4, 36, 3.6], 'skin', { tone: .05 }); H('skull_back', [-4.4, 26.8, 3.8], [4.4, 34, 5.4], 'skin', { tone: -.05, glyph: { name: 'spot', faces: ['south'] } });
  // pins between his lips
  [[-1.2, 16, 'tape'], [0, -6, 'berry'], [1, -20, 'linen']].forEach(([x, a, m]) => pin('head', x, 27.4, -4.7, [-82, a, 0], m, 2.2));
  F.both(({ bone, box }) => { bone('ant', 'head', [3.6, 35, -2.6], [0, 0, -16], { ao: 'small' }); box('ant_$', 'ant_a', [3.1, 34.6, -3.1], [4.1, 39.6, -2.1], 'velvetP', { tone: .1 }); box('ant_$', 'ant_b', [3, 39.2, -3.2], [6.4, 40.3, -2], 'lilac', { tone: .1, rot: [0, 0, -18], origin: [3.6, 39.6, -2.6] }); box('ant_$', 'ant_c', [2.9, 37.5, -3.1], [5.4, 38.3, -2.1], 'lilac', { tone: 0, rot: [0, 0, -12], origin: [3.6, 37.8, -2.6] }); });
  // pincushion for a hat
  B('hat', 'head', [-.6, 35.6, .8], [0, 0, 7], { ao: 'head' }); const ribs = p => { if (p.k !== 'up' && p.k !== 'down' && p.x % 4 === 3) p.c.t -= .26; };
  F.box('hat', 'hat_a', [-4, 35.4, -2.8], [2.8, 39.4, 4.2], 'berry', { paint: ribs }); F.box('hat', 'hat_b', [-4.8, 36, -2], [3.6, 38.8, 3.4], 'berry', { tone: -.03, paint: ribs }); F.box('hat', 'hat_leaf', [-3.2, 39.2, .2], [2, 39.9, 1.3], 'leaf'); F.box('hat', 'hat_leaf_b', [-1.2, 39.2, -1.8], [-.1, 39.95, 3.4], 'leaf', { tone: .08 }); F.box('hat', 'hat_stem', [-1.1, 39.6, .2], [-.2, 41.2, 1.2], 'leaf', { tone: -.1 });
  pin('hat', -3, 38.8, -1.6, [-24, 0, 26], 'tape', 2.6); pin('hat', 1.8, 38.8, 0, [-10, 0, -30], 'linen', 2.8); pin('hat', -2.4, 38.8, 3, [30, 0, 18], 'velvetP', 2.4); pin('hat', .9, 39, -2, [-34, 0, -10], 'berry', 2);

  // ================================================================ BIG ARMS: one sleeve finished, one basted
  F.both(({ bone, box, s }) => {
    const m = s > 0 ? 'muslin' : 'velvetP', P = s > 0 ? { paint: baste('berry') } : {};
    bone('upperarm', 'chest', [5.4, 22.8, 0], [0, 0, 38], { ao: 'arm' }); bone('forearm', 'upperarm_$', [5.8, 16.6, 0], [0, 0, 0], { ao: 'arm' }); bone('hand', 'forearm_$', [5.8, 10.8, 0], [0, 0, 0], { ao: 'arm' });
    box('upperarm_$', 'puff', [3.5, 18.6, -2.7], [8.3, 24.4, 2.7], m, Object.assign({ tone: .05 }, P)); box('upperarm_$', 'sleeve', [4.1, 15.8, -1.9], [7.6, 19.4, 1.9], m, { tone: -.05 }); box('forearm_$', 'sleeve_b', [4.2, 11.4, -1.8], [7.5, 17, 1.8], m, P);
    box('forearm_$', 'cuff', [3.8, 10.2, -2.2], [7.9, 12, 2.2], s > 0 ? 'paper' : 'linen', { tone: .04 }); F.fist(box, 'hand_$', [5.8, 10.8, 0], 'linen', .84);
    // four little arms. The upper pair works, the lower pair waits
    bone('arm2', 'spine', [5.6, 17, -2.6], [0, 24, 16], { ao: 'small' }); box('arm2_$', 'arm2_a', [4.7, 13.2, -3.6], [6.7, 17.6, -1.6], m, { tone: .02 }); box('arm2_$', 'arm2_b', [4.8, 13, -8.2], [6.6, 14.8, -2], 'skin', { tone: .02 }); box('arm2_$', 'arm2_h', [4.5, 12.7, -10], [6.9, 15.1, -7.4], 'linen');
    bone('arm3', 'hips', [5.8, 10.8, -2.8], [0, 40, 10], { ao: 'small' }); box('arm3_$', 'arm3_a', [5, 7.6, -3.7], [6.8, 11.4, -1.9], m, { tone: .02 }); box('arm3_$', 'arm3_b', [5.1, 7.4, -7.4], [6.7, 9, -2.4], 'skin', { tone: .02 }); box('arm3_$', 'arm3_h', [4.8, 7.1, -9], [7, 9.3, -6.8], 'linen');
  });
  // needle and spool, always in hand
  F.box('arm2_r', 'needle', [5.4, 11, -9], [5.9, 19.4, -8.5], 'edge', { rot: [-20, 0, 12], origin: [5.6, 14, -8.8] }); F.box('arm2_r', 'needle_eye', [5.2, 18.6, -9.2], [6.1, 20.2, -8.3], 'edge', { rot: [-20, 0, 12], origin: [5.6, 14, -8.8], tone: -.14 });
  F.box('arm2_l', 'spool', [-6.9, 14.6, -10], [-4.5, 18, -7.6], 'thread'); F.box('arm2_l', 'spool_a', [-7.4, 14.2, -10.5], [-4, 15, -7.1], 'wood', { tone: .1 }); F.box('arm2_l', 'spool_b', [-7.4, 17.7, -10.5], [-4, 18.5, -7.1], 'wood', { tone: .14 });

  // ================================================================ PAPER WINGS, cut from a pattern and tied on with string. Thin plates lying in the XY plane
  const pattern = (cx, cy, r) => p => {
    if (p.k !== 'north' && p.k !== 'south') return; const x = Math.abs(p.pos[0]), y = p.pos[1], e = p.x === 1 || p.y === 1 || p.x === p.w - 2 || p.y === p.h - 2; if (e && (p.x + p.y) % 4 < 2) p.useMat(p.c, 'black', .8, 0);
    const d = Math.hypot(x - cx, y - cy); if (Math.abs(d - r) < .35) p.useMat(p.c, 'velvetP', .56, 0); if (d < r * .42) p.useMat(p.c, 'velvetP', .72, 0); if (Math.abs((x - cx) * .5 + (y - cy)) < .28 && d > r + .8) p.useMat(p.c, 'velvetP', .84, 0);
  };
  F.both(({ bone, box, s }) => {
    bone('wing', 'chest', [1.8, 21.6, 5.6], [0, -14, 8], { ao: 'wing' }); bone('wingb', 'wing_$', [9.4, 22, 5.6], [0, -10, 0], { ao: 'wing' }); bone('wing2', 'chest', [1.8, 19.6, 5.9], [0, -22, -10], { ao: 'wing' });
    box('wing_$', 'wing_a', [1.4, 17.4, 5.4], [9.8, 28.6, 5.8], 'paper', { paint: pattern(6, 23.4, 2.4) }); box('wing_$', 'wing_rib', [1.6, 21.4, 5.1], [9.8, 22.2, 6.1], 'wood', { tone: -.1, rot: [0, 0, 16], origin: [1.8, 21.6, 5.6] });
    box('wingb_$', 'wing_b', [9.2, 19.4, 5.45], [16.8, 32.4, 5.85], 'paper', { tone: .06, paint: pattern(13, 26.6, 3) }); box('wingb_$', 'wing_c', [11, 30.6, 5.4], [15.4, 34.8, 5.8], 'paper', { tone: .1, rot: [0, 0, -14], origin: [13, 31, 5.6], paint: stitch('black', 4) }); box('wing2_$', 'wing_d', [1.4, 9.2, 5.7], [10.6, 19.8, 6.1], 'paper', { tone: -.06, paint: pattern(6.4, 13.6, 2.8) });
    if (s > 0) box('wingb_$', 'wing_patch', [11, 20.4, 5.2], [14.4, 23.6, 5.5], 'muslin', { rot: [0, 0, 11], paint: stitch('berry') });
  });
  F.cbox('chest', 'knot', [0, 21.4, 6.2], [2.4, 2.4, 1.4], 'thread', { rot: [0, 0, 45] }); F.box('chest', 'string', [-5.4, 20.9, -5.6], [5.4, 21.5, 5.9], 'thread', { tone: .1 });

  // ================================================================ LEGS: two, and they do their best
  F.both(({ bone, box, s }) => {
    bone('thigh', 'hips', [3.2, 7.2, -.6], [0, 0, 3], { ao: 'leg' }); bone('shin', 'thigh_$', [3.4, 4.4, -.6], [0, 0, -2], { ao: 'leg' }); bone('foot', 'shin_$', [3.4, 1.8, -.4], [0, 0, -1], { ao: 'leg' });
    box('thigh_$', 'thigh', [1.2, 3.8, -2.8], [5.6, 7.8, 1.8], 'skin', { tone: -.05 }); box('shin_$', 'shin', [1.7, 1.4, -2.2], [5.1, 4.8, 1.4], 'skin', { tone: -.1 });
    box('foot_$', 'shoe', [1.3, 0, -5], [5.5, 2.4, 2], s > 0 ? 'muslin' : 'velvetP', { tone: s > 0 ? 0 : .06, paint: s > 0 ? baste('berry') : undefined }); box('foot_$', 'toe', [2, 1.2, -6.4], [4.8, 3.2, -4.4], s > 0 ? 'muslin' : 'velvetP', { tone: .1 });
  });

  // ================================================================ SHEARS. Authored along +Y. The right hand holds half A (this bone), the left hand holds half B, which turns about the screw
  const G = [5.8, 10.8 - 3.2 * .84, 0], X0 = -1.5; B('weapon', 'hand_r', G, [-90, 0, 0], { ao: 'weapon' }); B('blade_b', 'weapon', [G[0] + X0, G[1] + 9, G[2]], [0, 0, 0], { ao: 'weapon' });
  const A = F.local('weapon', G), Bb = F.local('blade_b', G);
  const half = (W, k, z, n) => { // k = +1: handle at x 0, blade crosses to the other side
    const x = v => X0 + k * v, bx = (nm, x0, y0, z0, x1, y1, z1, m, o) => W(n + nm, [Math.min(x(x0), x(x1)), y0, z0], [Math.max(x(x0), x(x1)), y1, z1], m, o);
    bx('shank', .7, -5, -.8, 2.3, 9.4, .8, 'steel', { tone: -.1 }); bx('grip', .5, -2.6, -1.05, 2.5, 2.8, 1.05, 'leather', { tone: .1 });
    bx('ring_i', .5, -12.6, -.8, 1.7, -4.6, .8, 'enamel', { tone: .04 }); bx('ring_o', 5.3, -12.2, -.8, 6.5, -5.4, .8, 'enamel', { tone: .04 }); bx('ring_t', 1.2, -5.8, -.8, 5.8, -4.5, .8, 'enamel', { tone: .1 }); bx('ring_b', 1.2, -13.2, -.8, 5.8, -11.9, .8, 'enamel', { tone: -.04 });
    bx('root', -1.9, 7.6, z - .4, 2, 11.6, z + .4, 'steel', { tone: -.04 }); bx('blade', -2.1, 11, z - .35, 1.3, 23.6, z + .35, 'steel', { tone: .04, paint: p => { if ((p.k === 'north' || p.k === 'south') && (p.pos[0] - (G[0] + X0)) * k > .5) p.useMat(p.c, 'edge', .86, .2); } }); bx('tip_a', -1.7, 23.2, z - .32, .9, 28.4, z + .32, 'edge', { tone: -.08 }); bx('tip_b', -1.1, 28, z - .28, .5, 32, z + .28, 'edge');
  };
  half(A, 1, -.45, 'a_'); half(Bb, -1, .45, 'b_'); A('screw', [X0 - 1.3, 7.8, -1.3], [X0 + 1.3, 10.4, 1.3], 'tape', { tone: -.12, rot: [0, 0, 45], origin: [X0, 9.1, 0] }); A('ribbon', [1.4 + X0, -4.4, .9], [3 + X0, .6, 1.3], 'tape', { rot: [0, 0, -14], origin: [2 + X0, -4, 1] });

  window.MODEL_BUILD = F.build();
})();
