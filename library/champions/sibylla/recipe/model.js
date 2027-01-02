/*
 * SIBYLLA - an oracle of the marsh: emerald scales, old gold, a long pale skirt, black braids, and a live python over her shoulders. Her crown is the open hood of a cobra.
 * 76 units (4.75 m) without the crown. The body is F.body from hero.js ({ female: true }). 4 pixels per unit.
 * sk<0-7><a-d> = the skirt (eight strips, open in front), tb<a-d> = the cloth in front, sb<0-4> = the python on her shoulders, sn<0-5> = its neck and head (left of her face), jaw,
 * br_r/l + br2_r/l = braids, hood = the crown, weapon = the staff (held at its origin), orb = the drop of venom in it.
 */
(function () {
  const F = Forge, B = F.bone, both = F.both, box = F.box, G = window.SIBYLLA = {}, PI = Math.PI, S = Math.sin, C = Math.cos;
  F.begin('sibylla', { atlas: 1024, density: 4, pad: 1, aoRays: 30, aoDist: 7, aoStrength: .55, aoSees: { body: ['body'], head: ['head'], skirt: ['skirt', 'body'], snake: ['snake', 'body'], weapon: ['weapon'], none: [] } });
  F.palette({
    jade: '020a08 051a15 092f26 0e4b3b 18705a 3c9a80 88cab2 d2f0e4', gold: '261206 54290c 8c5516 c48a30 ecc060 fff0b4', ivory: '2e261e 5e5040 94826a c4b496 e2d6ba f6eed8', skin: '1a0a07 361710 582a1a 7c432a a06240 c48760 dfae88 f4d6b8', blush: '220b08 481a12 74301e 9c4a32 bd6a4c d89678', hairk: '050405 0c0a0d 17131a 282230 463e50 7c7488',
    lips: '20080a 48121a 742430 9c4048 bc6a68 dc9c94', iris: '20300a 4c6a10 86a81c c8e040 f2ffa0', python: '090a06 191a0d 333418 595226 8c7a38 c0a458 e6d498', dark: '060908 0e1412 1a2420 2a3a34 42584e', venom: '3c6a06 74a80c b2e01c e0fb58 faffc0', wood: '0e0a08 1e1611 33271d 4f3e2e 705a44', leather: '100a08 261710 42291a 644128 8c6040', kohl: '04080a 0a1c18 124034 1d6a52 2f9474',
  });
  F.faceMaterials();
  F.materials({
    jade: { ramp: 'jade', painter: 'enamel', metal: .5, rough: .3, base: .52, noise: .03, sheen: .34, dither: .2 }, scale: { ramp: 'jade', painter: 'scale', metal: .55, rough: .36, base: .42, dither: .2 }, gold: { ramp: 'gold', painter: 'gilt', metal: .95, rough: .28, base: .58, noise: .05 }, ivory: { ramp: 'ivory', painter: 'cloth', rough: .85, base: .6, noise: .05, shared: 'si' }, moss: { ramp: 'jade', painter: 'cloth', rough: .85, base: .42, noise: .05, shared: 'sm' },
    skin: { ramp: 'skin', painter: 'skin', rough: .52, base: .52, noise: .05, dither: .12 }, hair: { ramp: 'hairk', painter: 'hair', rough: .5, base: .3, shine: .26 }, lips: { ramp: 'lips', rough: .4, base: .5, noise: 0 }, iris: { ramp: 'iris', rough: .2, base: .5, noise: 0 }, kohl: { ramp: 'kohl', rough: .5, base: .5, noise: 0 }, hose: { ramp: 'dark', painter: 'cloth', rough: .9, base: .4, noise: .05 },
    python: { ramp: 'python', painter: 'skin', rough: .38, base: .44, noise: .08, dither: .2 }, belly: { ramp: 'ivory', painter: 'scale', rough: .6, base: .5 }, venom: { ramp: 'venom', painter: 'glow', rough: .2, base: .5, noise: .14, glow: .9 }, wood: { ramp: 'wood', painter: 'wood', rough: .75, base: .48, along: 'v' }, leather: { ramp: 'leather', painter: 'leather', rough: .7, base: .46 }, mouth: { ramp: 'lips', rough: .6, base: .36, noise: .1 },
  });
  const GT = (t, o = {}) => ({ t, b: t, l: t, r: t, cap: t, mat: 'gold', ...o }), N = ['north'], NS = ['north', 'south'], ALL = ['north', 'south', 'east', 'west'];

  // ================================================================ BODY: bare arms, everything else under scales and cloth
  const H = G.H = F.body({ female: true, mats: { torso: 'scale', belly: 'scale', arms: 'skin', hands: 'skin', pelvis: 'hose', legs: 'hose', neck: 'skin' }, skip: ['calf', 'shin', 'heel', 'toes', 'wrist', 'chest', 'ribs'] }), [ax, , az] = H.sh, hd = H.head;
  Object.assign(F.bones.head, { ao: 'head' });
  box('chest', 'ribs', [-6.5, 49.4, -4.2], [6.5, 57.4, 4.2], 'scale', { bot: [.7, .8] }); box('chest', 'bodice', [-7.1, 56, -4.9], [7.1, 63, 4.4], 'scale', { top: [.92, .66, 0, .5], bot: [.94, .9] });
  box('chest', 'bust', [-6.3, 55.4, -6.2], [6.3, 61.6, -3.4], 'scale', { top: [.86, .4, 0, .9], bot: [.8, .5, 0, .8], draw: [{ faces: N, mat: 'gold', w: .5, line: true, pts: [[0, -3.4], [0, 3.4]] }, { faces: N, mat: 'gold', w: .5, w2: .3, mirror: true, pts: [[0, -2.6], [3, -2.2], [5.6, .4]] }] });
  // laced front and a corset edge that runs to a point
  box('spine', 'corset', [-5, 44.6, -4.1], [5, 51.6, 3.9], 'jade', { bot: [1, .96], top: [1.02, 1.04], trim: GT(2, { cap: 0 }), draw: [{ faces: N, mat: 'gold', w: .5, w2: .2, mirror: true, pts: [[.4, -2.6], [2.4, -1], [2.6, 1], [1.2, 1.4], [1, .2]] }] });
  box('spine', 'corsetpoint', [-3.2, 38.6, -4.9], [3.2, 46, -3.7], 'jade', { bot: [.06, .8], top: [1, 1, 0, .2], trim: GT(1, { t: 0 }) });
  // collar: three rings of gold and enamel lying on her shoulders, closed at the throat
  box('chest', 'collar0', [-8.3, 60.2, -5.4], [8.3, 63.8, 5], 'jade', { top: [.62, .66, 0, .2], trim: GT(2, { cap: 0, l: 1, r: 1 }), draw: [{ faces: ALL, mat: 'gold', w: .4, line: true, pts: [[-9, 0], [9, 0]] }] });
  box('chest', 'collar1', [-4.4, 62.8, -3.6], [4.4, 65.2, 4], 'gold', { top: [.66, .72, 0, .1] }); box('neck', 'choker', [-2.3, 64.2, -1.9], [2.3, 66, 2.8], 'jade', { trim: GT(1, { l: 0, r: 0, cap: 0 }) });
  box('chest', 'drop', [-1.2, 56.8, -6.7], [1.2, 60.8, -5.6], 'gold', { bot: [.2, .8], draw: [{ faces: N, mat: 'jade', w: 1, w2: .3, pts: [[0, 1], [0, -.8]] }] });

  // ================================================================ HEAD
  const face0 = F.mark();
  F.face({ female: true, at: hd, hair: 'hair', lips: 'lips', blush: 'blush', iris: 'iris', irisGlow: .5, smile: .5, makeup: { mat: 'kohl' }, skip: ['ears'], look: { eyeH: .42, eyeW: 1.1, tilt: .24, browY: 6.35, browTilt: .22, browW: .42 }, marks: [[1.5, 3.85], [2.15, 4], [2.75, 4.3]].map(p => ({ pts: [p, [p[0] + .05, p[1]]], w: .36, mat: 'gold', t: .66, sides: true })).concat([{ pts: [[0, 1.2], [0, .3]], w: .36, w2: .26, mat: 'gold', t: .62 }]) });
  { const [, y0, z0] = hd, q = (n, a, c, m, o) => box('head', n, [a[0], y0 + a[1], z0 + a[2]], [c[0], y0 + c[1], z0 + c[2]], m, o);
    // hair: parted in the middle, drawn back under a band, a heavy fall down the back
    q('hair0', [-3.9, 7, -4.3], [3.9, 10.9, 5.2], 'hair', { top: [.56, .56, 0, .5], bot: [1, .98], along: 'v' }); q('hairback', [-4.1, 1.4, .4], [4.1, 8.4, 5.6], 'hair', { bot: [1.08, .8, 0, .6] });
    for (const s of [1, -1]) { q('fringe' + s, [s > 0 ? .1 : -3.9, 6.8, -4.75], [s > 0 ? 3.9 : -.1, 9, -3.6], 'hair', { rot: [0, 0, s * -15], top: [.94, .8], along: 'u' }); q('side' + s, [s > 0 ? 3.3 : -4.3, 2.6, -3.6], [s > 0 ? 4.3 : -3.3, 8.4, 1.6], 'hair', { bot: [1, .6, 0, .6] }); }
    // band and the small gold snake on her forehead
    q('band', [-4.2, 8.2, -4.9], [4.2, 9.6, 5.4], 'gold', { top: [.96, .95], draw: [{ faces: ALL, dt: -.3, w: .24, line: true, pts: [[-6, 0], [6, 0]] }] });
    F.curve('head', 'asp', [[0, y0 + 8.4, z0 - 5], [0, y0 + 10, z0 - 6.2], [0, y0 + 11.8, z0 - 5.6], [0, y0 + 13, z0 - 6.4]], [1.2, 1.5], [1, .8], 'gold'); q('asphead', [-.8, 12.6, -8.4], [.8, 13.7, -5.8], 'gold', { top: [.8, .8] });
    for (const s of [1, -1]) q('earring' + s, [s * 4.1 - .4, .2, -.6], [s * 4.1 + .4, 3.2, .6], 'gold', { top: [.3, .5], bot: [1, 1] });
    // the crown: the open hood of a cobra. Ribs of gold, skin of enamel; widest beside her cheeks, closed again at the shoulders, with the two eyes a cobra has on its back
    B('hood', 'head', [0, y0 + 6, z0 + 4], [0, 0, 0], { ao: 'none' });
    for (let i = 0; i < 13; i++) { const u = i - 6, n = Math.abs(u), a = [0, 19, 39, 60, 82, 106, 134][n] * Math.sign(u) * PI / 180, L = [12.6, 12.8, 13.2, 13, 11.6, 9, 6.6][n], r0 = 3.2, p = [S(a) * r0, y0 + 6 + C(a) * r0, z0 + 5], e = [S(a) * (r0 + L), y0 + 6 + C(a) * (r0 + L), z0 + 6.2 - n * .5 - (n < 3 ? 2.6 : 1.2)], mid = p.map((v, k) => v + (e[k] - v) * .6 + (k === 2 ? 1 : 0)), w = [5, 5.2, 5.4, 5.4, 5.2, 4.8, 4.2][n], o = { noOcclude: true, tone: (i % 2 ? -.06 : .04), spin: -Math.sign(u) * n * 3 };
      F.beam('hood', 'rib' + i, p, mid, w, .9, 'jade', { ...o, bot: [.3, 1], top: [1, 1], trim: { t: 0, b: 0, l: 2, r: 2, cap: 0, mat: 'gold' } });
      F.beam('hood', 'ribtip' + i, mid, e, w, .9, 'jade', { ...o, top: [n === 0 ? .5 : .62, .6], lap: .2, trim: { t: 2, b: 0, l: 2, r: 2, cap: 0, mat: 'gold' }, draw: n === 2 || n === 3 ? [{ faces: NS, mat: 'gold', w: 2.6, line: true, pts: [[0, 0], [.1, 0]] }, { faces: NS, mat: 'ivory', w: 1.7, line: true, pts: [[0, 0], [.1, 0]] }, { faces: NS, mat: 'hose', w: .9, line: true, pts: [[0, 0], [.1, 0]] }] : [] }); } }
  F.resize(face0, 1.1, [0, hd[1] - .2, hd[2]], [0, .3, 0]);
  // two long braids in front of her shoulders, tied with gold
  both(({ bone, box, s }) => { const x = 4.6; bone('br', 'head', [x, 69.4, .6], [0, 0, 0], { ao: 'none' }); bone('br2', 'br_$', [x + .7, 60, -4.6], [0, 0, 0], { ao: 'none' });
    const P = [[x, 70, .4], [x + .5, 65, -2.8], [x + .7, 60, -4.9], [x + .5, 54, -6.2], [x + .1, 48.6, -6]].map(p => [p[0] * s, p[1], p[2]]), nm = s > 0 ? 'r' : 'l';
    F.curve(i => i < 2 ? 'br_' + nm : 'br2_' + nm, 'braid' + nm, P, [1.9, 1.5], [1.9, 1.5], 'hair', { paint: ({ c, y }) => { const q = y % 7; if (q === 0) c.t -= .26; else if (q === 1) c.t += .16; } });
    [[1, .1], [2, .3], [3.9, .2]].forEach(([k], i) => { const j = Math.min(3, Math.floor(k)), t = k - j, p = P[j].map((v, n) => v + (P[j + 1][n] - v) * t); F.cbox(j < 2 ? 'br_' + nm : 'br2_' + nm, 'ring' + nm + i, p, [2.5, 1.3, 2.5], 'gold', { rot: [-16, 0, 0] }); }); });

  // ================================================================ ARMS
  both(({ box, s }) => {
    const A = (b, n, a, c, m, o) => box(b, n, [ax + a[0], a[1], az + a[2]], [ax + c[0], c[1], az + c[2]], m, o);
    A('pauldron_$', 'pa0', [-3.4, 58.8, -3.8], [4.2, 65, 3.9], 'jade', { rot: [0, 0, -14], top: [.5, .56, -1, 0], trim: GT(2), draw: [{ faces: [...NS, 'east'], mat: 'gold', w: .5, w2: .2, mirror: true, pts: [[0, 1.8], [1.5, .2], [.4, -1.2]] }] });
    A('pauldron_$', 'pa1', [-1.4, 55.4, -3.4], [4.6, 60, 3.5], 'jade', { rot: [0, 0, -6], top: [.86, .92, -.5, 0], trim: GT(2), tone: -.05 });
    // fangs along the rim
    for (let i = 0; i < 3; i++) A('pauldron_$', 'fang' + i, [3.2, 51.6 + Math.abs(i - 1) * 1.1, -3 + i * 2.1], [4.6, 56.6, -1.3 + i * 2.1], 'gold', { rot: [0, 0, 6], bot: [.1, .1, -.6, 0] });
    // a gold snake wound round the bare arm
    for (let i = 0; i < 3; i++) A('upperarm_$', 'armlet' + i, [-2.2, 50.6 + i * 1.5, -2.5], [2.2, 51.3 + i * 1.5, 2.4], 'gold', { rot: [9, 0, 9] });
    A('forearm_$', 'bracer', [-2.5, 36.2, -2.8], [2.5, 46.4, 2.7], 'scale', { top: [1, 1], bot: [.68, .7], trim: GT(2, { l: 0, r: 0, cap: 2 }), draw: [{ faces: ALL, mat: 'gold', w: .44, pts: [[-3, 2.4], [0, 1], [3, 2.4]] }, { faces: ALL, mat: 'gold', w: .44, pts: [[-3, -1], [0, -2.4], [3, -1]] }] });
    A('forearm_$', 'spur', [1.8, 41.4, -1.4], [3.2, 50, 1.8], 'gold', { rot: [0, 0, -12], top: [.3, .2, 0, 1], bot: [.8, .9] });
  });
  // gold claws on the free hand
  for (let i = 0; i < 4; i++) { const k = H.k, w = H.wrist; F.box('fingertips_l', 'claw' + i, [-w[0] - .62 * k, w[1] - 6.2 * k - [3.4, 3.8, 3.6, 3][i] * k, w[2] + (-2.02 + i * 1.02) * k], [-w[0] + .62 * k, w[1] - 7 * k, w[2] + (-.98 + i * 1.02) * k], 'gold', { bot: [.16, .2] }); }

  // ================================================================ BELT, skirt and cloth
  box('hips', 'belt', [-6, 41, -4.4], [6, 44.4, 4.5], 'gold', { bot: [1.06, 1.06], draw: [{ faces: ALL, dt: -.3, w: .34, pts: [[-7, .2], [-4.6, -.6], [-2.2, .5], [0, -.5], [2.2, .5], [4.6, -.6], [7, .2]] }] });
  { const ring = [[22, 1], [62, 1], [104, 1], [150, 1]], r0 = [6, 7.2, 8.8, 10.4, 11.6], y = [43, 34.6, 25.6, 16.4], low = [7.4, 5.6, 4.2, 3.4]; G.sk = [];
    for (const s of [1, -1]) ring.forEach(([a], i) => { const id = 'sk' + (s > 0 ? i : i + 4), q = a * PI / 180, ys = [...y, low[i]], P = r0.map((r, j) => [s * S(q) * r * (i === 0 ? 1.12 : 1), ys[j], -C(q) * r * (i === 3 ? 1.1 : .84) + (i >= 2 ? (j * j) * .22 : 0)]); let par = 'hips'; const ws = i === 0 ? [4.6, 5.4, 6.2, 6.8, 7] : [5.8, 7, 8.2, 9.2, 10], out = new THREE.Vector3(s * S(q), 0, -C(q));
      for (let j = 0; j < 4; j++) { const b = id + 'abcd'[j]; B(b, par, P[j], [0, 0, 0], { ao: 'skirt' }); par = b; const end = j === 3;
        F.beam(b, 's' + id + j, P[j], P[j + 1], ws[j] + .5 + (i === 1 || i === 2 ? 1.6 : 0), .62, j === 0 ? 'scale' : 'ivory', { lap: .25, spin: s * (180 - a), noOcclude: true, top: [end ? .5 : (ws[j + 1] + .5) / (ws[j] + .5), 1], bot: [1, 1], tone: (i % 2 ? -.05 : .02), paint: ({ c, k, x, y: py, w, h, f, pos, useMat }) => { const [l, rw] = f.row ? f.row(py) : [0, w], e = Math.min(x - l, l + rw - 1 - x), v = h - 1 - py; /* the beam runs down, so the hem is the top of the face */
          if (k !== 'north' && k !== 'south') return; const face = f.out ?? (f.out = new THREE.Vector3(...f.n).applyMatrix3(f.b.R).dot(out) > 0); if (!face && j > 0) { useMat(c, 'moss', c.t - .2, c.h); } if (j === 0) { if (py < 3) useMat(c, 'gold', .6, 1); return; }
          if (end && (py < 3 || e < 2)) useMat(c, 'gold', .58, 1); else if (e < 1) c.t -= .14; else if (j === 3 && face) { const u = (x - l) / rw * 2 - 1, d = Math.abs(Math.abs(u) * 7 - ((py * .25) % 7)); if (d < .55 && py > 5 && py < h - 4) useMat(c, 'jade', .5, .6); } } }); }
      G.sk.push({ bones: [0, 1, 2, 3].map(j => id + 'abcd'[j]), end: P[4], push: [s * S(q), 0, -C(q)] }); });
    // order around her: left front .. back .. right front
    G.sk = [G.sk[4], G.sk[5], G.sk[6], G.sk[7], G.sk[3], G.sk[2], G.sk[1], G.sk[0]]; }
  { let par = 'hips'; const y = [41.6, 33, 24.4, 15.8, 7.4], w = [3.6, 4, 4.3, 4.5]; G.tb = ['tba', 'tbb', 'tbc', 'tbd']; G.tb.forEach((b, i) => { B(b, par, [0, y[i], -5.4], [0, 0, 0], { ao: 'skirt' }); par = b; box(b, 'tb' + i, [-w[i] / 2, y[i + 1] - .3, -5.8], [w[i] / 2, y[i] + .2, -5.1], 'moss', { noOcclude: true, bot: [i === 3 ? .12 : w[i + 1] / w[i], 1], trim: { t: 0, b: 0, l: 2, r: 2, cap: 0, mat: 'gold' }, draw: [{ faces: N, mat: 'gold', w: .5, w2: .5, pts: [[0, 5], [.9, 2.6], [-.9, -.4], [.9, -3], [0, -5]] }] }); }); }

  // ================================================================ LEGS: high greaves like the scales of a snake
  both(({ box }) => { const h = H.hip[0];
    box('thigh_$', 'cuisse', [h - 2.7, 24, -4.4], [h + 3, 33.6, .6], 'scale', { bot: [.78, .8], trim: GT(2, { l: 0, r: 0, cap: 0 }) });
    box('shin_$', 'knee', [h - 2.2, 18.8, -2.9], [h + 2.2, 25.2, 1], 'gold', { top: [.5, .6, 0, .4], bot: [.7, .8, 0, .3], draw: [{ faces: N, mat: 'jade', w: 1.5, w2: .4, pts: [[0, 1], [0, -1.6]] }] });
    box('shin_$', 'greave', [h - 2.5, 11.6, -3.2], [h + 2.5, 20.2, 3.6], 'jade', { top: [.86, .8, 0, -.2], bot: [.88, .86], trim: GT(1, { b: 0, t: 2, cap: 0 }), draw: [{ faces: N, mat: 'gold', w: .5, w2: .3, pts: [[0, 4], [.9, 1], [-.9, -2], [0, -5]] }] });
    box('shin_$', 'greave2', [h - 2.2, 4, -2.8], [h + 2.2, 12, 3], 'jade', { bot: [.64, .7, 0, .2], trim: GT(1, { t: 0, b: 2, cap: 0 }), tone: -.04 });
    box('foot_$', 'heel', [h - 1.7, 0, .4], [h + 1.7, 5.4, 3.2], 'leather', { top: [.96, 1.1, 0, -.3], bot: [.7, .6, 0, .4] }); box('foot_$', 'arch', [h - 1.8, .4, -5.4], [h + 1.8, 5, 1.6], 'leather', { top: [.84, .5, 0, 1.6], bot: [.9, 1] });
    box('foot_$', 'toes', [h - 2, 0, -8.8], [h + 2, 2.6, -3.6], 'gold', { top: [.7, .7, 0, 1], bot: [.9, 1] }); box('foot_$', 'tip', [h - .9, .2, -11], [h + .9, 2, -8], 'gold', { top: [.3, .3, 0, 1], bot: [.4, 1] });
  });

  // ================================================================ PYTHON: lies over her shoulders, its head stands beside hers
  { const P = [[7.4, 46, -6.2], [8.4, 51, -7], [8.8, 57, -6.6], [8.2, 63.2, -4], [6.4, 66.6, 1.4], [2.4, 67.2, 5.4], [-2.8, 67, 5.6], [-7.4, 66.4, 2], [-10.2, 63.8, -2.8], [-12.4, 60.4, -7.4], [-14.6, 61.6, -11.2], [-15.2, 66, -12.6], [-14.4, 70.6, -11.4], [-13.2, 74.4, -10.6]], thick = [.7, 1.5, 2.3, 2.9, 3.2, 3.4, 3.5, 3.5, 3.4, 3.2, 2.9, 2.6, 2.3, 2.1];
    const skin = ({ c, k, x, y, w, h, f, pos, useMat, noise }) => { const [l, rw] = f.row ? f.row(y) : [0, w], u = (x - l + .5) / rw * 2 - 1, v = pos[0] * .5 + pos[1] + pos[2] * .6, n = Math.abs(((v / 4.6) % 1 + 1) % 1 - .5) * 2 + (noise(.3) - .5) * .3, top = k !== 'south'; c.t = n > .56 ? .72 : n > .44 ? .1 : .34 + (1 - Math.abs(u)) * .1; if (((x + y) & 3) === 0) c.t += .05; if (k === 'south' && f.b.opts.under) useMat(c, 'belly', .6 - (y % 3 === 0 ? .2 : 0), 0); };
    G.sn = P; const own = ['sb0', 'sb0', 'sb1', 'sb1', 'sb2', 'sb2', 'sb3', 'sb3', 'sn0', 'sn1', 'sn2', 'sn3', 'sn4'];
    [['sb1', P[4], 'chest'], ['sb0', P[2], 'sb1'], ['sb2', P[5], 'chest'], ['sb3', P[7], 'chest']].forEach(([b, p, q]) => B(b, q, p, [0, 0, 0], { ao: 'snake' })); let par = 'sb3'; for (let i = 0; i < 5; i++) { B('sn' + i, par, P[8 + i], [0, 0, 0], { ao: 'snake' }); par = 'sn' + i; }
    for (let i = 0; i < 13; i++) F.beam(own[i], 'py' + i, P[i], P[i + 1], thick[i], thick[i], 'python', { lap: thick[i] * .2, top: [thick[i + 1] / thick[i], thick[i + 1] / thick[i]], paint: skin, noOcclude: true });
    B('sn5', 'sn4', P[13], [0, 0, 0], { ao: 'snake' }); const [hx, hy, hz] = P[13];
    const scalp = ({ c, k, pos }) => { const u = Math.abs(pos[0] - hx), y = pos[1] - hy, z = pos[2] - hz; if (y > 1.35) c.t = u < .34 + (z + 7.4) * .09 ? .1 : u < .8 + (z + 7.4) * .1 ? .76 : .3; else if (y < -.1) c.t = .66; else if (y < .2) c.t = .2; else c.t = y > .5 && y < 1.3 && u > .95 ? .1 : u < .95 && z < -6.6 ? (y < .9 && u > .3 && u < .7 ? .08 : .5) : .42; }; const head0 = F.mark();
    F.beam('sn5', 'phead', [hx, hy + .5, hz + 1.6], [hx, hy + .7, hz - 3], 3, 2.4, 'python', { bot: [.72, .9], top: [1.36, 1.05], noOcclude: true, paint: scalp }); F.beam('sn5', 'phead2', [hx, hy + .7, hz - 2.8], [hx, hy + .1, hz - 7.4], 4, 2.5, 'python', { top: [.5, .56], noOcclude: true, paint: scalp }); box('sn5', 'browl', [hx - 1.5, hy + 1.5, hz - 4.6], [hx + 1.5, hy + 2.1, hz - 1], 'python', { top: [.6, .8], noOcclude: true, paint: ({ c, k, pos }) => { const u = Math.abs(pos[0] - hx); c.t = k === 'up' ? (u < .5 ? .14 : u < 1 ? .72 : .3) : k === 'down' ? .8 : .36; } });
    for (const s of [1, -1]) box('sn5', 'peye' + s, [hx + s * 1.62 - .3, hy + .6, hz - 4.6], [hx + s * 1.62 + .3, hy + 1.4, hz - 3.5], 'venom', { noOcclude: true });
    B('jaw', 'sn5', [hx, hy - .3, hz - .6], [0, 0, 0], { ao: 'none' }); F.beam('jaw', 'pjaw', [hx, hy - .9, hz + .4], [hx, hy - 1, hz - 6.8], 3.4, .9, 'python', { top: [.5, .8], noOcclude: true, paint: ({ c, k, useMat }) => { if (k === 'up') useMat(c, 'mouth', .5, 0); else c.t = .78; } });
    for (const s of [1, -1]) box('sn5', 'pfang' + s, [hx + s * .9 - .22, hy - 1.7, hz - 6.2], [hx + s * .9 + .22, hy - .3, hz - 5.7], 'ivory', { bot: [.1, .1], tone: .3 }); F.resize(head0, 1.22, [hx, hy, hz], [0, 0, 0]); }

  // ================================================================ STAFF: root wood, a gold serpent wound round it that holds one drop of venom between its jaws
  { const O = G.O = [H.wrist[0], H.wrist[1] - H.grip, H.wrist[2]]; B('weapon', 'hand_r', O, [0, 0, 0], { ao: 'weapon' }); const W = F.local('weapon', O), at = p => p.map((v, i) => v + O[i]), K = (n, pts, w, d, m, o) => F.curve('weapon', n, pts.map(at), w, d, m, o);
    K('rod', [[0, -42, 0], [.5, -22, .3], [-.3, -2, 0], [.3, 16, -.2], [0, 32, 0]], [1.5, 1.9], [1.5, 1.9], 'wood'); W('grip', [-1.1, -5, -1.1], [1.1, 5, 1.1], 'leather'); [-5.4, 5.4].forEach((y, i) => W('gr' + i, [-1.4, y - .6, -1.4], [1.4, y + .6, 1.4], 'gold')); W('foot', [-1.3, -46, -1.3], [1.3, -41, 1.3], 'gold', { bot: [.2, .2] });
    const coil = []; for (let i = 0; i <= 10; i++) { const a = i * 1.15, r = 1.9 + i * .02; coil.push([S(a) * r, 11 + i * 2, C(a) * r]); } K('coil', coil, [.9, 1.9], [.9, 1.9], 'gold');
    // the neck leaves the rod, swings out and comes back over it: a hook like a shepherd's, with a head at the end
    K('neck', [[1.6, 31, 0], [5.4, 35, 0], [6.6, 41, 0], [4, 46.6, 0], [-1, 48, 0], [-4.8, 45, 0]], [2.4, 1.9], [2.4, 1.9], 'gold', { draw: [{ faces: ALL, mat: 'jade', w: .7, line: true, pts: [[0, -5], [0, 5]] }] });
    W('shead', [-9.4, 41.2, -1.5], [-4, 44.4, 1.5], 'gold', { rot: [0, 0, 34], origin: [-4.6, 44.6, 0], top: [.8, .7, .6, 0], bot: [.9, .9] }); W('sjaw', [-8.4, 39.4, -1.2], [-4, 40.8, 1.2], 'gold', { rot: [0, 0, 54], origin: [-4.4, 43, 0], bot: [.7, .7] }); for (const s of [1, -1]) { W('seye' + s, [-6.2, 43.2, s * 1.35 - .3], [-5.2, 44.2, s * 1.35 + .3], 'venom', { rot: [0, 0, 34], origin: [-4.6, 44.6, 0] }); }
    K('tail', [[-1.2, 31.6, 0], [-4, 33, 0], [-5.6, 30.6, 0]], [1.5, .3], [1.5, .3], 'gold');
    B('orb', 'weapon', at([-.6, 39.4, 0]), [0, 0, 0], { ao: 'none' }); const E = F.local('orb', O); E('orb0', [-3.2, 37, -2.4], [2, 42, 2.4], 'venom', { top: [.5, .5], rot: [0, 45, 0], origin: [-.6, 39.4, 0] }); E('orb1', [-3.2, 34.2, -2.4], [2, 37.2, 2.4], 'venom', { bot: [.3, .3], rot: [0, 45, 0], origin: [-.6, 39.4, 0] }); E('orb2', [-1, 41.6, -.4], [-.2, 45, .4], 'venom', { top: [.3, .3] }); }

  window.MODEL_BUILD = F.build();
})();
