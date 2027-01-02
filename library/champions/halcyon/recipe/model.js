/*
 * HALCYON - a knight named after the kingfisher: blue enamel plate with gold edges, a crest of feathers, a beak for a visor and a glaive with a blade of water.
 * 80 units (5 m) without the crest. The body is F.body from hero.js, armour lies on top of it or stands in for a part (skip). 4 pixels per unit.
 * cp<0-4><0-4> = cape (five strips, five rows). tb<a-d> = the cloth in front, ss<a-c> = the sash on his left hip, tf_r/l and ts_r/l = the plates in front of and beside the thighs,
 * cr0-2 = three fans of the crest, pauldron_r/l, weapon = the glaive (held at its origin, blade along +Y), edge = the blade of water.
 */
(function () {
  const F = Forge, B = F.bone, both = F.both, box = F.box, G = window.HALCYON = {};
  F.begin('halcyon', { atlas: 1024, density: 4, pad: 1, aoRays: 30, aoDist: 7, aoStrength: .55, aoSees: { body: ['body'], head: ['head'], cape: ['cape', 'body'], cloth: ['body', 'cloth'], weapon: ['weapon'], none: [] } });
  F.palette({
    blue: '020810 051424 08263e 0c405f 126286 248eb0 5cbcd2 b8e8ee', steel: '0a0e16 182130 2e3a4c 4b5b72 7486a0 a6b6c8 dce6ee', gun: '05070c 0c1119 161e2b 243042 38475d 566880 8497ab c4d0da', gold: '261206 54290c 8c5516 c48a30 ecc060 fff0b4', orange: '260806 541608 90300c c8520f ea8028 fab460 ffe2a8',
    navy: '030a14 08182a 0e2a42 16405e 246284 4c94b0', down: '4a5060 7c8290 a9acb2 d0cfcb ece7da fbf7ea', leather: '120a08 281710 442818 66402a 8e603e ba8c60', skin: '2e130e 522418 7d3f2a a86446 c98a66 e0aa86 f0c8a8 fbe3cc', blush: '3a120e 64241b 92402e ba6248 d6866a e8a98c',
    beard: '140a06 2c170c 4c2a14 744420 a06a36 c89858', lips: '2c0c10 561a20 80362e a05a4c be7e6a d8a48e', iris: '0a2030 124a66 1f86a8 5cc4d8 c4f2f4', wood: '0c0a10 1a1622 2c2634 443a4a 665a68', water: '044070 0870a8 12a0d2 3cccea 96ecfa e0fbff',
  });
  F.faceMaterials();
  F.materials({
    blue: { ramp: 'blue', painter: 'enamel', metal: .5, rough: .3, base: .52, noise: .03, sheen: .34, dither: .2 }, blued: { ramp: 'gun', painter: 'enamel', metal: .85, rough: .34, base: .5, noise: .05, sheen: .34, dither: .2 }, steel: { ramp: 'steel', painter: 'enamel', metal: .92, rough: .32, base: .56, noise: .07, sheen: .3 }, mail: { ramp: 'steel', painter: 'mail', metal: .8, rough: .5, base: .4 },
    gold: { ramp: 'gold', painter: 'gilt', metal: .95, rough: .28, base: .58, noise: .05 }, orange: { ramp: 'orange', painter: 'cloth', rough: .82, base: .52, noise: .05, shared: 'ha' }, navy: { ramp: 'navy', painter: 'cloth', rough: .85, base: .46, noise: .06, shared: 'hn' }, hose: { ramp: 'navy', painter: 'cloth', rough: .9, base: .34, noise: .05 }, leather: { ramp: 'leather', painter: 'leather', rough: .7, base: .46 },
    down: { ramp: 'down', painter: 'feather', rough: .85, base: .56 }, plume: { ramp: 'blue', painter: 'feather', metal: .1, rough: .55, base: .48, tipDark: -.16, dither: .2 }, flame: { ramp: 'orange', painter: 'feather', rough: .6, base: .48, tipDark: -.14, dither: .2 }, skin: { ramp: 'skin', painter: 'skin', rough: .6, base: .68, noise: .05, dither: .15 }, beard: { ramp: 'beard', painter: 'hair', rough: .6, base: .5 }, lips: { ramp: 'lips', rough: .5, base: .5, noise: 0 }, iris: { ramp: 'iris', rough: .2, base: .5, noise: 0 },
    wood: { ramp: 'wood', painter: 'wrap', rough: .6, base: .46 }, water: { ramp: 'water', painter: 'glow', rough: .2, base: .5, noise: .16, glow: .8 },
  });
  const GT = (t, o = {}) => ({ t, b: t, l: t, r: t, cap: t, mat: 'gold', ...o }), N = ['north'], NS = ['north', 'south'];

  // ================================================================ BODY
  const H = G.H = F.body({ mats: { torso: 'mail', belly: 'mail', arms: 'mail', pelvis: 'mail', legs: 'hose', hands: 'steel', neck: 'mail' }, skip: ['calf', 'shin', 'heel', 'toes', 'forearm', 'wrist', 'chest', 'ribs', 'traps'] }), [ax, , az] = H.sh;
  Object.assign(F.bones.head, { ao: 'head' });
  const m0 = F.mark(); F.face({ at: [0, 70.8, .3], hair: 'beard', lips: 'lips', blush: 'blush', age: .8, skip: ['ears'], look: { browW: .5, browTilt: .02, browY: 5.95, jaw: .6 }, marks: [{ pts: [[1.1, 7], [1.9, 5.9], [2.5, 3.2]], w: .24, w2: .12, dt: .2, h: .3 }] });
  // beard: a full one, cut to a point like a beak
  box('head', 'beard0', [-3.3, 69.7, -4.5], [3.3, 73, -.6], 'beard', { bot: [.5, .6, 0, -.5], paint: ({ c, pos, k, f }) => { if (k === 'north' && Math.hypot(pos[0] / 1.5, (pos[1] - 72.95) / .7) < 1) { c.ramp = 'lips'; c.t = .3; c.h = 0; } } });
  box('head', 'beard1', [-1.7, 67.4, -5.1], [1.7, 70.4, -2], 'beard', { bot: [.3, .4, 0, .3], along: 'v' }); both(({ box }) => { box('head', 'beard2', [.15, 72.8, -5], [2.5, 73.8, -4.2], 'beard', { rot: [0, 0, -16], top: [.8, .6], bot: [1, .8] }); box('head', 'beard3', [2.7, 71.4, -4], [3.5, 75.4, .6], 'beard', { bot: [1, .8, -.3, 0] }); });

  const headUp = m => F.resize(m, 1.1, [0, 70.6, .6], [0, .7, 0]); /* the head a tenth larger than life: the face is what one looks at */ headUp(m0);

  // ================================================================ TORSO: a breastplate with a keel, kingfisher wings drawn in gold
  box('spine', 'plackart', [-6.9, 47.4, -5], [6.9, 54.6, 4.4], 'blued', { bot: [.94, .92], top: [1.08, 1.06], trim: GT(2, { cap: 0 }), draw: [{ faces: N, dt: -.22, w: .3, line: true, pts: [[-8, .6], [0, -1.2], [8, .6]] }] });
  both(({ box }) => {
    box('chest', 'breast', [-.1, 53, -6.6], [9.2, 66.4, -1.4], 'blue', { rot: [0, -13, 0], origin: [0, 60, -6.6], bot: [.78, .8, -.9, .2], top: [.7, .62, -1, .9], trim: GT(2, { l: 0, r: 2, cap: 0 }), draw: [
      { faces: N, mat: 'gold', w: .8, w2: .26, pts: [[3.9, -4.6], [1, -3.4], [-1.9, -1.2], [-3, 1.4], [-1.8, 3.5], [.3, 3.3], [.9, 1.7], [-.2, .9], [-.9, 1.8]] }, { faces: N, mat: 'gold', w: .6, w2: .22, pts: [[-.2, -2.6], [1.6, -1.8], [3, .1], [3.2, 2], [2.3, 2.7], [1.7, 2]] }, { faces: N, mat: 'gold', w: .5, w2: .1, pts: [[-2.4, .2], [-3.3, -1], [-3.4, -2.6]] }] });
    box('chest', 'flank', [4, 52.8, -4], [9.4, 65.8, 5], 'blued', { bot: [.76, .84, -1.4, 0], top: [.8, .8, -.6, .4], trim: GT(2, { l: 0, r: 0, cap: 0 }) });
  });
  box('chest', 'back', [-7, 53, 2.6], [7, 66, 5.8], 'blued', { bot: [.7, .9], top: [.9, .6, 0, -.6], trim: GT(2, { cap: 0 }) });
  box('chest', 'keel', [-.9, 53.2, -7.2], [.9, 63.4, -5.8], 'blue', { bot: [.5, .6], top: [.5, .6, 0, .9], trim: GT(1, { t: 0, b: 0, cap: 0 }) });
  box('chest', 'yoke', [-8, 64.6, -4.6], [8, 68, 5], 'steel', { top: [.56, .74, 0, .2], trim: { t: 0, b: 2, l: 0, r: 0, cap: 0, mat: 'gold' } });
  box('chest', 'gorget', [-4.3, 66.4, -4], [4.3, 70, 5], 'steel', { top: [.96, .96, 0, .2], bot: [1.06, 1.06], trim: { t: 2, b: 0, l: 0, r: 0, cap: 2, mat: 'gold' } });
  // white down at the throat, where the bird has it too, over the edge of the cape
  for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const u = i - 3, a = u * (r ? 26 : 24) * Math.PI / 180, R0 = r ? 5 : 4.4, R1 = r ? 11.4 : 8.8, y0 = r ? 68.4 : 70.8, y1 = r ? 60.6 + Math.abs(u) * 1.1 : 65 + Math.abs(u) * .6, S = Math.sin(a), C = Math.cos(a), z = 2.2; F.beam('chest', 'ruff' + r + i, [S * R0, y0, z + C * R0 * .9], [S * R1 * 1.06, y1, z + C * (r ? 8.6 : 7)], 3.6, 1.2, 'down', { spin: -a / Math.PI * 180, bot: [.8, .8], top: [.34, .4], tone: (i % 2 ? -.07 : .02) - r * .02, noOcclude: true }); }
  both(({ box }) => { box('chest', 'clasp', [5.4, 63.4, -6], [8.8, 66.8, -4.6], 'gold', { rot: [0, -16, 45] }); box('chest', 'clasp2', [6.2, 64.2, -6.5], [8, 66, -5.6], 'orange', { rot: [0, -16, 45] }); });

  // ================================================================ BELT, hanging plates and cloth
  box('hips', 'belt', [-6.9, 45.2, -4.9], [6.9, 48.4, 4.8], 'leather', { trim: { t: 1, b: 1, l: 0, r: 0, cap: 0, mat: 'gold' }, rivets: { faces: ['north', 'south', 'east', 'west'], step: 7, inset: 3, y: 6 } });
  box('hips', 'buckle', [-2.4, 44.2, -6.1], [2.4, 49.2, -4.7], 'gold', { bot: [.6, .9], top: [.84, .9], draw: [{ faces: N, dt: -.34, w: .34, mirror: true, pts: [[0, -1.7], [1.2, -.6], [1.3, .9], [.4, 1.5], [.3, .5]] }] });
  both(({ bone, box }) => {
    bone('tf', 'hips', [4.9, 46, -4.6], [0, 0, 0], { ao: 'cloth' });
    box('tf_$', 'tf0', [1.9, 38.6, -6], [8.3, 46.6, -4.5], 'blue', { bot: [1.14, 1, .4, 0], trim: GT(2, { line: 3 }) }); box('tf_$', 'tf1', [2, 31.6, -5.9], [9, 39.2, -4.7], 'blue', { top: [1, 1], bot: [.3, .9, -.6, 0], trim: GT(2, { t: 0, line: 3 }), tone: -.04 });
    bone('ts', 'hips', [6.8, 46, 0], [0, 0, 0], { ao: 'cloth' });
    box('ts_$', 'ts0', [6.6, 38.2, -3.6], [8.3, 46.8, 4], 'blued', { bot: [1, 1.16, .9, 0], trim: GT(2, { line: 3 }) }); box('ts_$', 'ts1', [7.5, 29.6, -4], [9.1, 38.8, 4.4], 'blued', { bot: [.9, .26, .5, .6], trim: GT(2, { t: 0, line: 3 }), tone: -.04 });
  });
  // the cloth in front: orange with a gold hem, a bird coming down on it
  { let par = 'hips'; const y = [46, 38.6, 31.2, 23.8, 14], w = [4.8, 5.4, 5.9, 6.3]; G.tb = ['tba', 'tbb', 'tbc', 'tbd']; G.tb.forEach((b, i) => { B(b, par, [0, y[i], -5.2], [0, 0, 0], { ao: 'cloth' }); par = b; const k = w[i + 1] / w[i] || .16;
    box(b, 'tb' + i, [-w[i] / 2 - .1, y[i + 1] - .3, -5.55], [w[i] / 2 + .1, y[i] + .2, -4.9], 'orange', { bot: [k, 1], trim: { t: 0, b: i === 3 ? 1 : 0, l: 2, r: 2, cap: 0, mat: 'gold', line: i < 3 ? 0 : 0 }, draw: [[], [{ faces: N, mat: 'down', w: .6, w2: .2, mirror: true, pts: [[.2, -.8], [1.4, .6], [2.1, 3]] }, { faces: N, mat: 'down', w: .5, w2: .2, mirror: true, pts: [[.2, .2], [1, 1.4], [1.3, 3.1]] }, { faces: N, mat: 'blue', w: .9, w2: .16, pts: [[0, 1.6], [0, -1.2], [0, -3.3]] }], [], []][i] }); }); }
  // a sash on his left: a knot and two tails
  { box('hips', 'knot', [-8.4, 44.2, -5.6], [-5.6, 48.2, -3.4], 'orange', { rot: [0, 0, 20] }); let par = 'hips'; const y = [45, 36, 27.4, 17]; G.ss = ['ssa', 'ssb', 'ssc']; G.ss.forEach((b, i) => { B(b, par, [-7.6, y[i], -4.4], [0, 0, 0], { ao: 'none' }); par = b; box(b, 'ss' + i, [-9.1 - i * .2, y[i + 1] - .2, -4.9], [-6.1, y[i] + .2, -4.3], 'orange', { bot: i === 2 ? [.4, 1, .5, 0] : [1.08, 1], trim: { t: 0, b: i === 2 ? 2 : 0, l: 1, r: 1, cap: 0, mat: 'gold' }, tone: -.06 }); }); }

  // ================================================================ LEGS
  both(({ box }) => {
    const h = H.hip[0];
    box('thigh_$', 'cuisse', [h - 3.1, 24.4, -5.2], [h + 3.7, 38, -.4], 'blue', { bot: [.76, .78, -.1, -.2], trim: GT(2, { l: 2, r: 2, cap: 0 }), draw: [{ faces: N, dt: -.2, w: .3, line: true, pts: [[-4, 1], [0, -.8], [4, 1]] }] });
    box('shin_$', 'knee', [h - 2.9, 18.8, -5.4], [h + 2.9, 25.6, .6], 'gold', { top: [.72, .7, 0, .4], bot: [.66, .8, 0, .3], draw: [{ faces: N, dt: -.3, w: .36, mirror: true, pts: [[0, -2.2], [1.1, -.4], [.9, 1.4], [0, 2.4]] }] });
    box('shin_$', 'kneewing', [h + 2.2, 19.6, -3.4], [h + 3.6, 27.6, 2], 'blue', { rot: [0, 0, -14], top: [.5, .2, 0, 1.6], trim: GT(1) });
    box('shin_$', 'greave', [h - 3, 11.4, -3.8], [h + 3, 20.4, 4.2], 'blue', { top: [.88, .82, 0, -.2], bot: [.9, .88, 0, -.1], trim: GT(2, { b: 0, l: 1, r: 1, cap: 0 }), draw: [{ faces: N, mat: 'gold', w: .5, line: true, pts: [[0, -5], [0, 5]] }] });
    box('shin_$', 'greave2', [h - 2.7, 3.4, -3.4], [h + 2.7, 11.8, 3.5], 'blue', { bot: [.7, .76, 0, .2], trim: GT(2, { t: 0, l: 1, r: 1, cap: 0 }), draw: [{ faces: N, mat: 'gold', w: .5, line: true, pts: [[0, -4.4], [0, 4.4]] }] });
    box('foot_$', 'heel', [h - 2.3, 0, -2], [h + 2.3, 5.2, 3.8], 'steel', { top: [.9, .8, 0, -.3], trim: { t: 0, b: 2, l: 0, r: 0, cap: 0, mat: 'gold' } });
    box('foot_$', 'toes', [h - 2.5, 0, -8.6], [h + 2.5, 4, -1.2], 'steel', { top: [.72, .6, 0, 2.2], bot: [1, 1], draw: [-2, 0, 2].map(q => ({ faces: ['up', 'north', 'east', 'west'], dt: -.26, w: .3, line: true, pts: [[-4, q], [4, q]] })) });
    box('foot_$', 'tip', [h - 1.5, 0, -11.2], [h + 1.5, 2.2, -8], 'gold', { top: [.3, .4, 0, 1.1], bot: [.5, 1] });
  });

  // ================================================================ ARMS
  both(({ box, s }) => {
    box('upperarm_$', 'rere', [ax - 2.6, 51.6, az - 3.1], [ax + 3.1, 58.4, az + 3.1], 'blued', { bot: [.9, .9], trim: GT(2, { l: 0, r: 0, cap: 0 }) });
    box('forearm_$', 'couter', [ax - 2.4, 46.6, az - 3.4], [ax + 3.2, 52.4, az + 3.4], 'gold', { top: [.74, .74], bot: [.78, .78] }); box('forearm_$', 'elbowfin', [ax + 1.8, 47.6, az - 1.2], [ax + 3.6, 55.6, az + 4], 'blue', { rot: [0, 0, -20], top: [.3, .2, 0, 1.4], trim: GT(1) });
    box('forearm_$', 'vam', [ax - 2.5, 41, az - 3], [ax + 3, 48.4, az + 3], 'blue', { top: [.92, .92], bot: [.84, .84], trim: GT(2, { l: 1, r: 1, t: 0, cap: 0 }), draw: [{ faces: ['east'], mat: 'gold', w: .5, w2: .2, mirror: true, pts: [[0, -3], [1.6, -.4], [1.2, 2]] }] });
    box('forearm_$', 'cuff', [ax - 2.9, 35.8, az - 3.2], [ax + 3, 41.6, az + 3.1], 'steel', { bot: [.72, .74], top: [1.02, 1.04], trim: { t: 2, b: 0, l: 0, r: 0, cap: 2, mat: 'gold' } });
    // pauldrons: three plates that end in points. His left one, the side he turns to the enemy, is half as big again and stands up like a wing
    const k = s > 0 ? 1 : 1.3, P = (n, a, c, m, o) => box('pauldron_$', n, a, c, m, o), x = ax - 2.2, y = H.sh[1];
    P('pa0', [x - 1.6, y - 2.6, az - 4.6 * k], [x + 7.4 * k, y + 4.6 * k, az + 4.8 * k], 'blue', { rot: [0, 0, -12], top: [.5, .6, -1.2, 0], bot: [1, 1, .2, 0], trim: GT(2, { line: 3, cap: 2 }), draw: [{ faces: N, mat: 'gold', w: .5, w2: .2, pts: [[-2, -1.6], [.4, -1], [2, .8]] }] });
    P('pa1', [x + 1.4, y - 5 * k, az - 5 * k], [x + 9 * k, y - .2, az + 5.2 * k], 'blue', { rot: [0, 0, -2], top: [.78, .86, -.8, 0], trim: GT(2, { t: 1 }), tone: -.03 });
    P('pa2', [x + 2.6, y - 8.6 * k, az - 4.5 * k], [x + 8.9 * k, y - 4.2 * k, az + 4.7 * k], 'blued', { rot: [0, 0, 7], top: [.84, .9, -.5, 0], trim: GT(2, { t: 1 }) }); P('pa3', [x + 4.4, y - 12.4 * k, az - 2.6 * k], [x + 8 * k, y - 8 * k, az + 2.8 * k], 'blue', { rot: [0, 0, 9], bot: [.3, .1], trim: GT(1, { t: 0 }) });
    // breaking waves: blades that rise from the plate and curl over towards the neck
    const mv = p => [p[0] * s, p[1], p[2]], wave = (n, pts, w, d, m) => F.curve('pauldron_' + (s > 0 ? 'r' : 'l'), n + s, pts.map(mv), w, d, m, { trim: GT(1, { t: 0, b: 0 }), flow: 1.4 });
    if (s > 0) wave('wv', [[ax + 3.6, y + .6, az + .4], [ax + 7, y + 3.4, az + .8], [ax + 8, y + 7.4, az + 1.6], [ax + 6.8, y + 10, az + 2.4]], [3, .5], [5, .8], 'blue');
    else { wave('wv', [[ax + 5.2, y + .8, az], [ax + 10.4, y + 4.4, az + .6], [ax + 12.4, y + 11, az + 1.4], [ax + 10.6, y + 17, az + 2.6], [ax + 6.6, y + 19.6, az + 3.6]], [4.4, .5], [7.4, .8], 'blue'); wave('wx', [[ax + 1.6, y + 3, az + 1], [ax + 5.4, y + 7, az + 1.4], [ax + 6, y + 11.6, az + 2.2], [ax + 4, y + 14.4, az + 3]], [3, .5], [5.4, .8], 'gold'); }
  });

  // ================================================================ HELMET: a sallet with a beak, cheek plates, three fans of feathers
  { const m1 = F.mark(), q = (n, a, c, m, o) => box('head', n, a, c, m, o);
    q('dome', [-4.5, 77, -4.9], [4.5, 83, 6], 'blue', { top: [.66, .62, 0, .9], trim: { t: 0, b: 3, l: 0, r: 0, cap: 0, mat: 'gold' }, draw: [{ faces: N, mat: 'gold', w: .5, w2: .2, mirror: true, pts: [[.4, -1], [1.8, .4], [3, 2.8]] }, { faces: ['east', 'west'], mat: 'gold', w: .5, w2: .2, pts: [[-3.6, -1.2], [-.6, .6], [3.4, .8]] }] });
    F.beam('head', 'beak', [0, 78.2, -4], [0, 76.6, -9.8], 7.6, 1.5, 'gold', { top: [.1, .4], bot: [1, 1] }); F.beam('head', 'beak2', [0, 79, -3.8], [0, 77.4, -8.8], 5.6, 1.4, 'blue', { top: [.1, .4], trim: GT(0) });
    q('ridge', [-.6, 79, -5.4], [.6, 83.8, 5.4], 'gold', { top: [.8, .6, 0, .8] });
    both(({ box }) => { box('head', 'cheek', [3.5, 70.8, -4.3], [4.7, 77.6, 2.6], 'blue', { bot: [.9, .46, -.6, -1.3], trim: GT(1), rot: [0, -4, 0] }); box('head', 'temple', [4.4, 75.6, -2], [5.4, 79.6, 2], 'gold', { rot: [45, 0, 0] }); });
    q('nape', [-4.4, 70.6, 2.2], [4.4, 77.4, 6], 'blued', { bot: [1.08, .8, 0, 1.2], trim: GT(2, { t: 0, cap: 0 }) });
    G.cr = ['cr0', 'cr1', 'cr2']; G.cr.forEach((b, i) => { const s = i === 0 ? 0 : i === 1 ? 1 : -1; B(b, 'head', [s * 1.6, 81.6, 1], [0, 0, 0], { ao: 'none' });
      const fl = s ? [[.5, 8, 2.6], [6.6, 12, 3.1], [11, 8.4, 3]] : [[-2, 10, 3], [4, 16, 3.6], [10.4, 14.6, 3.5], [14.6, 9, 3]]; // [how far back, how high, how wide]
      fl.forEach(([z, h, w], j) => { const a = [s * 1.6, 81.4, -1.4 + j * 1.7], m = [s * (2.6 + h * .18), 81.4 + h * .55, a[2] + z * .42 + 1], e = [s * (2.2 + h * .42), 81.4 + h, a[2] + z + 1.6], mat = (s && j === 2) || (!s && j === 3) ? 'flame' : 'plume', spin = s * 42 + (s ? 0 : j % 2 ? 24 : -24); F.beam(b, 'f' + i + j + 'a', a, m, 1, w, mat, { bot: [1, .5], top: [1, 1.2], spin, noOcclude: true }); F.beam(b, 'f' + i + j + 'b', m, e, .9, w * 1.2, mat, { top: [.6, .08], lap: .4, tone: .05, spin, noOcclude: true }); }); }); headUp(m1); }

  // ================================================================ CAPE: dark blue outside, orange inside, five tails
  { const top = 65, R = 5, yy = [65, 53, 41, 29, 17, 4], wd = [3.9, 4.7, 5.4, 6, 6.5, 6.8], zz = [6.2, 7.6, 8.8, 9.9, 11, 12]; G.cape = { yy, wd, zz };
    // on his back: the bird, coming down
    const bird = F.strokes([{ pts: [[0, 41], [0, 36.6]], w: 3.2, w2: 2.6, line: true, mat: 'orange' }, { pts: [[0, 35.4], [0, 31.6]], w: 3, w2: 1.8, line: true, mat: 'blue' }, { pts: [[0, 31], [0, 24.6]], w: 1.3, w2: .25, line: true, mat: 'gold' }, { pts: [[0, 42], [0, 47]], w: 2.4, w2: 1, line: true, mat: 'blue' }, ...[[8.4, 56.4, 38.6], [6.6, 54.6, 40.4], [4.8, 52.6, 42]].map(([x, y, y0], i) => ({ pts: [[1.7, y0], [x * .82, y0 + (y - y0) * .5], [x, y]], w: 1.9, w2: .3, line: true, mirror: true, mat: i % 2 ? 'gold' : 'blue' })), { pts: [[.7, 47], [1.7, 53]], w: 1, w2: .3, line: true, mirror: true, mat: 'gold' }]);
    for (let c = 0; c < 5; c++) { let par = 'chest'; const u = c - 2; for (let r = 0; r < R; r++) { const b = 'cp' + c + r, x0 = u * wd[r], x1 = u * wd[r + 1], end = r === R - 1; B(b, par, [x0, yy[r], zz[r]], [0, 0, 0], { ao: 'cape' }); par = b;
      const y1 = yy[r + 1] - (end ? (c % 2 ? 2.4 : -.6) : .3), h = yy[r] + .3 - y1;
      box(b, 'c' + c + r, [x0 - wd[r] / 2 - .25, y1, zz[r] - .35], [x0 + wd[r] / 2 + .25, yy[r] + .3, zz[r] + .4], 'navy', { noOcclude: true, top: [1, 1], bot: [end ? .34 : (wd[r + 1] + .5) / (wd[r] + .5), 1, x1 - x0, zz[r + 1] - zz[r]],
        paint: ({ c: q, k, pos, useMat, x, y, w, h: hh, f }) => { if (k === 'north') { const t = q.t; useMat(q, 'orange', t - .1, q.h); } const [l, rw] = f.row ? f.row(y) : [0, w], e = Math.min(x - l, l + rw - 1 - x); if (end && (e < 2 || y > hh - 3)) useMat(q, 'gold', e === 0 ? .7 : .5, 1); else if ((c === 0 && (k === 'south' ? x - l : l + rw - 1 - x) < 2) || (c === 4 && (k === 'south' ? l + rw - 1 - x : x - l) < 2)) useMat(q, 'gold', .6, 1); else if (k === 'south' && r >= 3) { const v = Math.abs(((pos[1] - 20 + Math.abs(((pos[0] / 3.25) % 2 + 2) % 2 - 1) * 5) % 9 + 9) % 9); if (v < .7 && pos[1] < 26 && pos[1] > 12) useMat(q, 'gold', .5, 1); } if (k === 'south') { const m = bird(pos[0], pos[1]); if (m) useMat(q, m.mat, .5 + (q.t - .46) * .6 + (m.mat === 'blue' ? .16 : 0), 1); } } }); } }
    for (const u of [-1, 1]) box('chest', 'capetop' + u, [u > 0 ? 0 : -9.6, 62.8, 4.8], [u > 0 ? 9.6 : 0, 67.4, 7.2], 'navy', { top: [.86, .5, -u * .6, -.9], noOcclude: true }); }

  // ================================================================ GLAIVE: taller than he is. Held at its origin, the blade is along +Y
  { const O = G.O = [H.wrist[0], H.wrist[1] - H.grip, H.wrist[2]]; B('weapon', 'hand_r', O, [0, 0, 0], { ao: 'weapon' }); const W = F.local('weapon', O), C = (n, pts, w, d, m, o) => F.curve('weapon', n, pts.map(p => p.map((v, i) => v + O[i])), w, d, m, o);
    W('shaft', [-.75, -36, -.75], [.75, 31, .75], 'wood', { rot: [0, 45, 0] }); W('grip', [-.95, -7, -.95], [.95, 7, .95], 'leather', { rot: [0, 45, 0] }); [-36, -20, -7.6, 7.6, 20].forEach((y, i) => W('ring' + i, [-1.15, y - .6, -1.15], [1.15, y + .6, 1.15], 'gold'));
    W('butt', [-1.2, -43, -1.2], [1.2, -35.6, 1.2], 'gold', { rot: [0, 45, 0], bot: [.05, .05] });
    W('socket', [-1.5, 26, -1.5], [1.5, 33, 1.5], 'gold', { bot: [.7, .7] }); W('guard', [-2.9, 31.6, -1.1], [2.9, 35, 1.1], 'gold', { bot: [.4, 1], draw: [{ faces: NS, dt: -.3, w: .36, mirror: true, pts: [[0, -1], [1.4, .2], [2, 1.4]] }] });
    for (const s of [1, -1]) C('wave' + s, [[s * 1.6, 31.4, 0], [s * 5.4, 31, 0], [s * 7.8, 34, 0], [s * 7, 37.6, 0]], [2.2, .5], [1.5, .7], 'gold');
    B('edge', 'weapon', [O[0], O[1] + 34, O[2]], [0, 0, 0], { ao: 'none' });
    const E = F.local('edge', O), glow = ({ c, x, w, y, h, f }) => { const [l, rw] = f.row ? f.row(y) : [0, w], d = Math.min(x - l, l + rw - 1 - x) / Math.max(1, rw); c.t = d < .12 ? .9 : d < .24 ? .55 : .26 + .3 * Math.abs(Math.sin(y * .22 + Math.sin(x * .6) * 1.2)) * (d > .4 ? 1.3 : .7); c.e = d < .12 ? .9 : .55; };
    E('bl0', [-3.3, 34.4, -.5], [3.3, 42, .5], 'water', { bot: [.5, 1.2], paint: glow }); E('bl1', [-3.3, 42, -.5], [3.3, 52, .5], 'water', { top: [.84, 1], paint: glow }); E('bl2', [-2.77, 52, -.5], [2.77, 64, .5], 'water', { top: [.04, .5], paint: glow }); W('spine', [-.55, 33, -.9], [.55, 50, .9], 'gold', { top: [.2, .5] }); }

  window.MODEL_BUILD = F.build();
})();
