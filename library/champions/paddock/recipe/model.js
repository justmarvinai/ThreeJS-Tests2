/*
 * PADDOCK, THE LAMP-SWALLOWER - geometry and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Uncommon: one small light (a wisp, shining through his throat), one accent metal (copper). A gentleman frog under a lily pad.
 * He is modelled standing on straight legs, 8 units too tall; every clip starts by sitting him down.
 */
(function () {
  const F = Forge, B = F.bone, UP = 8;
  F.begin('paddock', { atlas: 416, density: 2, pad: 1, aoRays: 32, aoDist: 7, aoStrength: .56, aoSees: { body: ['body'], head: ['head'], jaw: [], pad: ['pad'], none: [] } });

  // ---------------------------------------------------------------- palette (dark -> light, hue shifted)
  F.ramp('frog', ['#0d2019', '#173a26', '#28592f', '#467c37', '#739f46', '#a7bf64', '#dbe19c']);
  F.ramp('cream', ['#4a3a22', '#7b6739', '#ac9957', '#d0c383', '#e8e0b0', '#f7f2d6', '#fffdee']);
  F.ramp('plum', ['#190c13', '#301620', '#4e232e', '#73353c', '#984f4d', '#bb7766', '#dba98f']);
  F.ramp('copper', ['#270e0b', '#4f1e14', '#833820', '#b45a31', '#d9834b', '#f2b27c', '#ffe0bc']);
  F.ramp('pad', ['#0b1f1c', '#143a30', '#215a43', '#3a7f55', '#66a469', '#9dc687', '#d6e7b4']);
  F.ramp('under', ['#2a0f1c', '#4a1b2c', '#73303f', '#9c4d53', '#c17b6f', '#e0b197']);
  F.ramp('bloom', ['#7a2f4f', '#b0567a', '#dc8aa4', '#f4bcc6', '#ffe3df', '#fff8f0']);
  F.ramp('reed', ['#1d2010', '#38401c', '#5a652c', '#828d42', '#aab563', '#d0d592']);
  F.ramp('linen', ['#4a4538', '#7a7460', '#aca58c', '#d3cdb4', '#ece8d4', '#fbf9ec']);
  F.ramp('iris', ['#5a2a08', '#94500f', '#cf8420', '#f1b63f', '#ffdf86']);
  F.ramp('maw', ['#2a0812', '#54101f', '#862236', '#b5455a', '#dc7f8a', '#f3b4b4']);
  F.ramp('wisp', ['#2f5a0e', '#74a51a', '#bfe838', '#e6ff7a', '#fbffd6']);
  F.ramp('black', ['#050405', '#0d0b0c', '#171415', '#231f20']);

  F.mat('frog', { ramp: 'frog', painter: 'carved', rough: .42, base: .5, noise: .04 });
  F.mat('belly', { ramp: 'cream', painter: 'carved', rough: .46, base: .62, noise: .06 });
  F.mat('vest', { ramp: 'plum', painter: 'cloth', rough: .92, base: .46, noise: .08 });
  F.mat('lining', { ramp: 'reed', painter: 'cloth', rough: .9, base: .5, noise: .06 });
  F.mat('copper', { ramp: 'copper', painter: 'gilt', metal: .9, rough: .34, base: .54, noise: .06 }); F.mat('gold', { ramp: 'copper', painter: 'gilt', metal: .9, rough: .34, base: .56, noise: .06 });
  F.mat('pad', { ramp: 'pad', painter: 'carved', rough: .4, base: .54, noise: .08 });
  F.mat('under', { ramp: 'under', painter: 'carved', rough: .7, base: .5, noise: .08 });
  F.mat('bloom', { ramp: 'bloom', painter: 'flat', rough: .8, base: .72, noise: .05 });
  F.mat('stem', { ramp: 'reed', painter: 'wood', rough: .7, base: .5, along: 'v', knots: 0 });
  F.mat('linen', { ramp: 'linen', painter: 'cloth', rough: .92, base: .72, noise: .05 });
  F.mat('reed', { ramp: 'reed', painter: 'carved', rough: .46, base: .7, noise: .05 });
  F.mat('iris', { ramp: 'iris', painter: 'flat', rough: .2, base: .64 });
  F.mat('maw', { ramp: 'maw', painter: 'carved', rough: .4, base: .42, noise: .08 });
  F.mat('tongue', { ramp: 'maw', painter: 'carved', rough: .34, base: .68, noise: .06 });
  F.mat('black', { ramp: 'black', painter: 'flat', rough: .2, base: .2 });
  F.mat('white', { ramp: 'linen', painter: 'flat', rough: .2, base: 1 });
  F.mat('wisp', { ramp: 'wisp', painter: 'glow', base: .7, noise: .06, glow: 1 });

  const K = { k: { mat: 'black', t: .1, h: -.3 }, w: { mat: 'white', t: 1, h: .2 }, l: { dt: .2 }, d: { dt: -.22 }, n: { mat: 'frog', t: .06, h: -.4 } };
  F.glyph('eye', ['ddddddddd', 'd.......d', '.........', '..wwkkk..', '.kwkkkkk.', '..kkkkk..', 'l.......l', 'dllllllld'], K);
  F.glyph('nose', ['n......n', 'n......n'], K);
  // warty back: dark blots with a pale rim, two pale stripes down the spine
  const wart = (k = 1) => p => { const n = p.noise(.17, 5) + p.noise(.4, 9) * .18; if (n > .74) { p.c.t -= .22 * k; p.c.h = -.5; } else if (n > .69) p.c.t += .1 * k; if ((p.k === 'up' || p.k === 'south') && Math.abs(Math.abs(p.pos[0]) - 3.2) < .55) { p.c.t += .2; p.c.h = .5; } };
  const mott = p => { if (p.noise(.3, 3) > .72) { p.c.t -= .12; p.c.h = -.3; } };
  const pin = p => { if (p.k !== 'up' && p.k !== 'down' && p.x % 4 === 1) { p.c.t += .13; p.c.h = .3; } };
  // the swallowed wisp: brightest in the middle of the throat, fading into thin veined skin
  const sac = p => { const X = p.pos[0], Y = p.pos[1] - 16.4, Zz = p.pos[2] + 11, d = Math.min(1, Math.hypot(X, Y * 1.25, Zz * 1.1) / 7 + (p.noise(.5, 2) - .5) * .1); const vein = Math.abs(p.noise(.34, 8) - .5) < .035;
    if (d < .22) { p.useMat(p.c, 'wisp', .93, 0); p.c.e = .95; } else if (d < .36) { p.useMat(p.c, 'wisp', .72, 0); p.c.e = .7; } else if (d < .56) { p.useMat(p.c, 'wisp', .6 - (d - .36) * .7, 0); p.c.e = .5 - (d - .36) * 1.2; } else if (d < .8) { p.useMat(p.c, 'reed', .74 + (d - .56) * .4, .3); p.c.e = .2 - (d - .56) * .7; } else { p.useMat(p.c, 'belly', .6, .1); p.c.e = 0; } if (vein && d > .26) { p.c.t -= .14; p.c.e *= .6; } };

  // ---------------------------------------------------------------- skeleton
  B('root', null, [0, 0, 0]); F.raise(UP);
  B('hips', 'root', [0, 9.5, 2]); B('spine', 'hips', [0, 11.6, 1.6]); B('chest', 'spine', [0, 16, 1]); B('neck', 'chest', [0, 20, .4]); B('head', 'neck', [0, 21, 0], [0, 0, 0], { ao: 'head' });

  // ================================================================ BODY
  F.box('hips', 'rump', [-7.6, 6, -4.6], [7.6, 12.4, 7.4], 'frog', { paint: wart() }); F.box('hips', 'seat', [-6, 5, -3.6], [6, 7, 5.6], 'belly', { tone: -.12, paint: mott });
  B('gut', 'spine', [0, 12, -2]); F.box('gut', 'belly', [-7.4, 7.4, -7.8], [7.4, 17.6, -2], 'belly', { paint: mott }); F.box('gut', 'belly_b', [-5.8, 8.6, -8.7], [5.8, 16, -6.8], 'belly', { tone: .06, paint: mott });
  F.box('spine', 'barrel', [-8.4, 9.4, -5.4], [8.4, 18.4, 6.6], 'frog', { paint: wart() }); F.box('chest', 'chest', [-8, 16.4, -5.6], [8, 21.4, 5.8], 'frog', { paint: wart() }); F.box('chest', 'breast', [-5, 15.6, -7.2], [5, 20.6, -5], 'belly', { tone: .02, paint: mott });

  // waistcoat: cannot be closed, has not been closed for years
  F.box('chest', 'vest_back', [-8.7, 7.6, 6.2], [8.7, 21, 7.6], 'lining', { paint: p => { if (p.k === 'south' && (p.y === 9 || p.y === 10) && p.x > 8 && p.x < p.w - 9) p.useMat(p.c, 'vest', .5, 0); } });
  F.both(({ box, s }) => {
    box('chest', 'vest_side', [8, 9.2, -5.6], [9.2, 21, 6.6], 'vest', { paint: pin }); box('chest', 'vest_front', [4.2, 9, -8.5], [9, 18.6, -5.4], 'vest', { paint: pin, rot: [0, 0, -4], origin: [8.8, 18, -7] }); box('chest', 'vest_top', [5, 17.6, -7.4], [9, 21.2, -4.6], 'vest', { paint: pin }); box('chest', 'vest_tip', [5.2, 7.4, -8.3], [7.8, 9.8, -6], 'vest', { rot: [0, 0, 40] });
    box('chest', 'lapel', [4, 13.6, -9.1], [6.2, 20.4, -7.6], 'lining', { tone: .1, rot: [0, 0, 11], origin: [5, 14, -8] }); box('chest', 'vest_shoulder', [6.2, 20.6, -5.2], [9.4, 22, 5.6], 'vest', { rot: [0, 0, -8], tone: .06 });
    box('chest', 'collar', [3.4, 19.8, -6.6], [7.6, 22.4, -5.6], 'linen', { rot: [0, 0, 20], origin: [5.4, 20, -6] });
    [16, 13.4, 10.8].forEach((y, i) => { if (s > 0 && i === 1) return; box('chest', 'button' + i, [4.6, y - .7, -9.1], [6, y + .7, -8.3], 'copper'); });
  });
  F.box('chest', 'thread', [5, 12, -8.9], [5.5, 13.6, -8.4], 'linen', { rot: [0, 0, 12] });
  F.box('chest', 'pocket', [-8.4, 10.8, -9], [-5.6, 12.4, -8.3], 'lining', { rot: [0, 0, 4] });
  // the one button that still holds, with the cloth pulling towards it
  F.box('chest', 'strain_r', [.6, 17.2, -8.4], [6, 18.6, -7.2], 'vest', { rot: [0, 0, 10], origin: [0, 17.6, -8] }); F.box('chest', 'strain_l', [-6, 17.2, -8.4], [-.6, 18.6, -7.2], 'vest', { rot: [0, 0, -10], origin: [0, 17.6, -8] }); F.cbox('chest', 'strain_b', [0, 17.5, -8.5], [1.8, 1.8, .9], 'copper', { tone: .1 });
  // watch chain across the belly
  B('chain', 'chest', [0, 13, -8.8], [0, 0, 0], { ao: 'none' }); [[-5.2, 12.2, -28], [-3.2, 11.1, -20], [-1.1, 10.6, -6], [1.1, 10.6, 6], [3.2, 11.1, 20], [5.2, 12.2, 28]].forEach(([x, y, r], i) => F.cbox('chain', 'link' + i, [x, y, -9.3], [1.9, .7, .6], 'copper', { rot: [0, 0, r], tone: i % 2 ? .1 : -.04 }));

  // ================================================================ HEAD
  const H = (n, a, b, m = 'frog', o = {}) => F.box('head', n, a, b, m, Object.assign({ paint: wart() }, o)), inner = k => p => { if (p.k === k) { p.useMat(p.c, 'maw', .56 - Math.abs((p.x + .5) / p.w - .5) * .3, 0); } else wart()(p); };
  H('snout', [-8.8, 21.2, -9.4], [8.8, 24.8, -2], 'frog', { paint: inner('down'), glyph: { name: 'nose', faces: ['north'], dy: -1 } }); H('skull', [-9.4, 20.8, -6.6], [9.4, 26.4, 5.4], 'frog', { paint: inner('down') }); H('brow', [-7.6, 24.4, -8.2], [7.6, 26.2, 3.6], 'frog', { tone: .05 }); H('nape', [-7.4, 20, 4.6], [7.4, 25, 7], 'frog');
  H('lip', [-9, 20.7, -9.6], [9, 21.7, -7.6], 'frog', { tone: .22, paint: undefined }); F.both(({ box }) => { box('head', 'lip_s', [8.6, 20.6, -8.8], [9.7, 21.6, 1.4], 'frog', { tone: .2 }); box('head', 'smile', [8.8, 21.4, .4], [9.8, 23, 1.8], 'maw', { tone: -.2 }); box('head', 'ear', [9.1, 21.8, 1.8], [9.9, 24.6, 4.6], 'frog', { tone: -.18 }); box('head', 'ear_b', [9.4, 22.5, 2.5], [10.1, 23.9, 3.9], 'copper', { tone: -.1 }); });
  F.both(({ bone, box, s }) => {
    box('head', 'socket', [3, 25, -6.2], [8.6, 30.4, -.8], 'frog', { tone: .03, paint: wart(.6) }); box('head', 'socket_b', [3.6, 25, -1.6], [8, 29, 1.6], 'frog', { paint: wart(.6) }); bone('eye', 'head', [5.8, 27.6, -4.6], [0, 0, 0], { ao: 'head' });
    box('eye_$', 'eyeball', [3.5, 25.6, -7.6], [8.1, 29.7, -4], 'iris', { glyph: { name: 'eye', faces: ['north'] }, paint: p => { if (p.k === 'east' || p.k === 'west') { const y = p.y - 3; if (y >= 0 && y < 3 && (p.k === 'east' ? p.x > 4 : p.x < p.w - 5)) p.useMat(p.c, 'black', .1, -.3); } } });
    box('head', 'eye_bag', [3.2, 24.6, -7.8], [8.4, 26, -5], 'frog', { tone: .12, paint: undefined });
  });
  // eyelids: scaled down from the top, half shut most of the time
  B('lids', 'head', [0, 30.2, -4], [0, 0, 0], { ao: 'none' }); F.both(({ box }) => box('lids', 'lid', [3.1, 25.7, -8.05], [8.5, 30.3, -3.4], 'frog', { tone: .1, paint: p => { if (p.k !== 'up' && p.k !== 'down' && p.y > p.h - 3) p.c.t -= .3; } })); F.both(({ box }) => box('head', 'lid_top', [2.9, 29.9, -8.1], [8.7, 30.9, -.4], 'frog', { tone: .14, paint: wart(.5) }));
  // lower jaw, tongue
  B('jaw', 'head', [0, 20.6, 1.6], [0, 0, 0], { ao: 'none' }); F.box('jaw', 'jaw', [-8.6, 18.4, -9], [8.6, 20.9, 2.8], 'belly', { noOcclude: true, paint: p => { if (p.k === 'up') p.useMat(p.c, 'maw', .5 + (p.y / p.h) * .2, 0); else if (p.y < 1 && p.k !== 'down') { p.c.t -= .3; p.c.h = -.4; } else mott(p); } }); F.box('jaw', 'jaw_b', [-6.4, 17.6, -7.6], [6.4, 19, 1.6], 'belly', { noOcclude: true, tone: -.04, paint: mott });
  B('tongue', 'head', [0, 20.8, -4], [0, 0, 0], { ao: 'none' }); F.box('tongue', 'tongue', [-1.5, 20.2, -24], [1.5, 21.4, -4], 'tongue', { noOcclude: true, paint: p => { if (p.k === 'up' && Math.abs(p.x - p.w / 2 + .5) < 1) p.c.t -= .14; } }); B('tip', 'head', [0, 20.8, -4], [0, 0, 0], { ao: 'none' }); F.box('tip', 'tip', [-2.6, 19.6, -7.4], [2.6, 22, -3.4], 'tongue', { noOcclude: true, tone: .1 }); F.box('tip', 'tip_b', [-1.8, 20, -8.2], [1.8, 21.6, -6.8], 'tongue', { noOcclude: true, tone: .16 });
  // THE THROAT, with somebody else's light in it
  B('throat', 'jaw', [0, 18.6, -5], [0, 0, 0], { ao: 'none' }); [[3.8, 13.9, 19, -9.6], [4.9, 14.9, 18.8, -8.9], [2.6, 13.1, 19, -8.8], [3, 14.7, 18.2, -10.4], [5.5, 15.7, 18.4, -7.8]].forEach(([w, y0, y1, z], i) => F.box('throat', 'sac' + i, [-w, y0, z], [w, y1, -4.8 - i * .06], 'belly', { noOcclude: true, paint: sac }));

  // ================================================================ ARMS: thin, with rolled cuffs. Right hand holds, left hand talks
  F.both(({ bone, box, s }) => {
    bone('upperarm', 'chest', [8.8, 19, -1.4], [0, 0, 36], { ao: 'none' }); bone('forearm', 'upperarm_$', [9, 12.8, -1.4]); bone('hand', 'forearm_$', [9, 6.6, -1.4]);
    box('upperarm_$', 'arm_a', [7.2, 12.4, -3.1], [10.8, 20, .4], 'frog', { paint: wart(.7) }); box('upperarm_$', 'arm_hole', [6.9, 17, -3.5], [11.1, 18.4, .8], 'vest', { tone: .1 }); box('forearm_$', 'arm_b', [7.5, 6.6, -2.9], [10.5, 13.2, .1], 'frog', { tone: .04, paint: wart(.7) }); box('forearm_$', 'cuff', [7.1, 7.4, -3.3], [10.9, 9.8, .5], 'linen'); box('forearm_$', 'cuff_b', [10.6, 8, -1.9], [11.3, 9.2, -.7], 'copper');
    if (s > 0) F.fist(box, 'hand_$', [9, 6.6, -1.4], 'frog', 1); else { box('hand_$', 'palm', [8.2, 3.8, -3.2], [9.8, 7, .6], 'frog', { tone: .06 }); [[-4.4, 24], [-1.7, 0], [1.1, -24]].forEach(([z, r], i) => { box('hand_$', 'fing' + i, [8.4, .6, z - .1], [9.6, 4.6, z + 1.2], 'frog', { rot: [r, 0, 0], origin: [9, 4.4, z + .5], tone: .06 }); box('hand_$', 'dot' + i, [8, -.8, z - .5], [10, 1.4, z + 1.7], 'frog', { rot: [r, 0, 0], origin: [9, 4.4, z + .5], tone: .2 }); }); box('hand_$', 'thumb', [6.8, 3.8, -2.4], [8.6, 5.2, -1], 'frog', { tone: .14 }); }
  });

  // ================================================================ THE EMPTY LAMP he swallowed the light of
  B('lamp', 'chest', [-9.6, 11, 1.6], [0, 0, 0], { ao: 'none' }); const L = (n, a, b, m = 'copper', o) => F.box('lamp', n, a, b, m, o);
  L('lamp_loop', [-10.4, 9, 1], [-9.8, 11.4, 2.2]); L('lamp_top', [-12, 7.6, -.4], [-8.2 - .4, 8.8, 3.6]); L('lamp_cap', [-11.4, 8.6, .2], [-9.2, 9.6, 3], 'copper', { tone: .1 }); L('lamp_base', [-12.2, 2.2, -.6], [-8.4, 3.4, 3.8]); [[-12, -.4], [-9.2, -.4], [-12, 3], [-9.2, 3]].forEach(([x, z], i) => L('lamp_p' + i, [x, 3, z], [x + .7, 8, z + .7], 'copper', { tone: -.08 })); L('lamp_wick', [-10.6, 3.2, 1.2], [-9.9, 4.6, 1.9], 'black'); L('lamp_door', [-14.4, 3.2, -.7], [-12, 7.8, -.2], 'copper', { rot: [0, -34, 0], origin: [-12, 5, -.4], tone: -.04 });

  // ================================================================ THE LILY PAD, along +Y. The notch points to +Z
  const wp = [9, 6.6 - 3.2, -1.4]; B('weapon', 'hand_r', wp, [-90, 0, 0], { ao: 'none' }); const W = F.local('weapon', wp);
  W('st_hook', [-.7, -9, -.7], [.7, -7.6, 3.4], 'stem', { tone: -.06 }); W('st_hook_b', [-.7, -7.8, 2.4], [.7, -5.6, 3.6], 'stem', { tone: -.02 }); W('st_a', [-.75, -8.4, -.75], [.75, 6, .75], 'stem'); W('st_band', [-1.05, 3.6, -1.05], [1.05, 4.8, 1.05], 'copper'); W('st_b', [-.6, 5.6, -.6], [.6, 21.6, .6], 'stem', { tone: .06 }); W('st_bud', [.4, 9.6, -1.6], [1.6, 12.6, -.4], 'bloom', { rot: [14, 0, -16], tone: -.12 }); W('st_leaf', [.2, 8.4, -1.4], [1.4, 10, -.4], 'stem', { rot: [14, 0, -16], tone: .1 });
  B('pad', 'weapon', [wp[0], wp[1] + 20.6, wp[2]], [0, 0, 0], { ao: 'pad' }); const P = F.local('pad', wp), R = 12.4, vein = p => { const x = p.pos[0] - wp[0], z = p.pos[2] - wp[2], r = Math.hypot(x, z), a = Math.atan2(x, z) / (Math.PI / 7), f = Math.abs(a - Math.round(a)) * r * Math.PI / 7, main = f < .42, fork = r > 6 && Math.abs(Math.abs(a - Math.round(a)) - .24) * r * Math.PI / 7 < .3;
    if (p.k === 'down') { p.useMat(p.c, 'under', .46 + (r / R) * .16 + (p.noise(.3) - .5) * .16, 0); if (main) p.useMat(p.c, 'under', .92, .2); else if (fork) p.c.t += .22; if (r > R - 1.4) p.useMat(p.c, 'pad', .6, .2); }
    else if (p.k === 'up') { p.c.t += (p.noise(.24, 3) - .5) * .2 - (r / R) * .06; if (main) { p.c.t += .2; p.c.h = .5; } else if (fork) p.c.t += .1; if (r > R - 1.2) p.useMat(p.c, 'under', .66, .1); if (p.hash(7) > .985) { p.useMat(p.c, 'white', .96, 0); p.c.r = .05; } } else { p.useMat(p.c, 'under', .6, .1); } };
  for (let i = -4; i < 4; i++) { const z0 = i * 3.1, zm = z0 + 1.55, hw = Math.round(Math.sqrt(Math.max(4, R * R - zm * zm)) * 2) / 2, y = 20.6, g = z0 >= 0 ? .5 + z0 * .24 : 0; if (g) { P('pad_r' + i, [g, y, z0], [hw, y + 1, z0 + 3.1], 'pad', { paint: vein }); P('pad_l' + i, [-hw, y, z0], [-g, y + 1, z0 + 3.1], 'pad', { paint: vein }); } else P('pad' + i, [-hw, y, z0], [hw, y + 1, z0 + 3.1], 'pad', { paint: vein }); }
  for (let i = 1; i < 12; i++) { const a = i * Math.PI / 6; F.cbox('pad', 'curl' + i, [wp[0] + Math.sin(a) * (R - .1), wp[1] + 21.7 + (i % 3 ? 0 : .3), wp[2] + Math.cos(a) * (R - .1)], [5.8, 1.7, .8], 'pad', { rot: [0, i * 30, 0], tone: .12, paint: p => { if (p.k !== 'down' && p.y === 0) p.useMat(p.c, 'under', .74, .1); } }); }
  P('pad_hub', [-1.4, 21.4, -1.4], [1.4, 22.2, 1.4], 'pad', { tone: .24 });
  // a water lily that came along
  const fl = [-6.4, 22.4, 5.4]; [0, 60, 120, 180, 240, 300].forEach((d, i) => { const a = d * Math.PI / 180; F.cbox('pad', 'petal' + i, [wp[0] + fl[0] + Math.sin(a) * 1.9, wp[1] + fl[1] + .5, wp[2] + fl[2] + Math.cos(a) * 1.9], [1.9, .8, 3], 'bloom', { rot: [-30, d, 0], tone: i % 2 ? .1 : -.04 }); }); [30, 150, 270].forEach((d, i) => { const a = d * Math.PI / 180; F.cbox('pad', 'petal_i' + i, [wp[0] + fl[0] + Math.sin(a), wp[1] + fl[1] + 1.4, wp[2] + fl[2] + Math.cos(a)], [1.6, .7, 2.4], 'bloom', { rot: [-56, d, 0], tone: .14 }); }); F.cbox('pad', 'pistil', [wp[0] + fl[0], wp[1] + fl[1] + 1.2, wp[2] + fl[2]], [1.5, 1.4, 1.5], 'iris', { tone: .2 });
  F.raise(0);

  // ================================================================ LEGS: enormous, folded outwards in every pose
  F.both(({ bone, box, s }) => {
    bone('thigh', 'hips', [6.4, 17, 2.4], [0, 0, 0], { ao: 'none' }); bone('shin', 'thigh_$', [6.4, 9.2, 2.4]); bone('foot', 'shin_$', [6.4, 1.8, 2.4]);
    box('thigh_$', 'thigh', [3.4, 8.6, -1.2], [9.4, 18.6, 6.2], 'frog', { paint: wart() }); box('thigh_$', 'thigh_b', [4.2, 7.6, -.4], [8.6, 9.6, 5.2], 'frog', { tone: -.05, paint: wart() }); box('shin_$', 'shin', [4.7, 1.6, .8], [8.1, 9.8, 4.4], 'frog', { tone: .04, paint: p => { wart()(p); if (p.k !== 'up' && p.k !== 'down' && Math.floor(p.y / 3) % 2) p.c.t -= .1; } });
    box('foot_$', 'heel', [4.6, .3, .6], [8.2, 2.6, 4.2], 'frog', { tone: .02 }); box('foot_$', 'web', [3.8, 0, -7], [9, .8, 2], 'under', { tone: .12, paint: p => { if (p.x % 3 === 0) p.c.t -= .12; } });
    [[-16, 4.4], [0, 6.4], [16, 8.4]].forEach(([r, x], i) => { box('foot_$', 'toe' + i, [x - .8, 0, -7.6], [x + .8, 1.5, 1.6], 'frog', { rot: [0, -r, 0], origin: [6.4, 0, 1.6], tone: .08 }); box('foot_$', 'pad' + i, [x - 1.3, 0, -9.4], [x + 1.3, 1.8, -7.2], 'frog', { rot: [0, -r, 0], origin: [6.4, 0, 1.6], tone: .24 }); });
  });
  window.MODEL_BUILD = F.build();
})();
