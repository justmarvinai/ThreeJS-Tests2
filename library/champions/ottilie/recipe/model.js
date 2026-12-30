/*
 * OTTILIE, THE ASH-SWEEPER - geometry, rig and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Common: one clear shape (white wings of starched linen over a black bell of wool, and a broom). No gold, nothing glows, nothing floats.
 */
(function () {
  const F = Forge, B = F.bone, { smooth } = F.util;
  F.begin('ottilie', { atlas: 368, density: 2, pad: 1, aoRays: 32, aoDist: 7, aoStrength: .56, aoSees: { body: ['body'], cloth: ['cloth', 'body'], weapon: ['weapon'], pail: ['pail'] } });

  // ---------------------------------------------------------------- palette (dark -> light, hue shifted)
  F.ramp('wool', ['#0f0c12', '#1c1820', '#2c2630', '#403843', '#574d59', '#736772', '#958890']);
  F.ramp('linen', ['#4b4353', '#776d79', '#a2979b', '#c6bcb6', '#e2d9ca', '#f4eddd', '#fffaf0']);
  F.ramp('apron', ['#2b2628', '#474042', '#675e5c', '#887d77', '#a89c92', '#c6bbad', '#e0d7c8']);
  F.ramp('ember', ['#2a0f0c', '#4a1c14', '#70301f', '#94472e', '#b36444', '#cd8763']);
  F.ramp('ochre', ['#3a2813', '#5e431f', '#85622f', '#a88244', '#c4a165', '#dcc191']);
  F.ramp('iron', ['#101115', '#1d1f25', '#2f323a', '#474b55', '#676c77', '#9096a0', '#c4c9cf']);
  F.ramp('wood', ['#1d120d', '#35231a', '#523727', '#735038', '#946d4d', '#b48f69', '#d3b48e']);
  F.ramp('bristle', ['#120e0d', '#251d19', '#3d3028', '#5a483a', '#7a6450', '#9b846b', '#bba68b']);
  F.ramp('skin', ['#4a2421', '#7b4339', '#a96c5b', '#cf987f', '#e8bfa3', '#f7dcc5']);
  F.ramp('ash', ['#29272b', '#444146', '#625e62', '#838080', '#a6a29f', '#c9c5bf']);
  F.ramp('leather', ['#170e0a', '#2c1b12', '#482d1d', '#68452d', '#8b6242', '#af855e']);
  F.ramp('black', ['#050405', '#0d0b0c', '#171415', '#231f20']);

  // soot settles on everything near the floor
  const soot = (from, k = 1) => p => { const d = from - p.pos[1]; if (d <= 0) return; const n = p.noise(.35, 5) * .7 + p.hash(6) * .5, w = Math.min(1, d / 7) * k; if (n < w * .8) { p.useMat(p.c, 'ash', .3 + p.hash(2) * .3, .1); } };
  F.mat('wool', { ramp: 'wool', painter: 'cloth', rough: .95, base: .4, noise: .1 });
  F.mat('linen', { ramp: 'linen', painter: 'carved', rough: .86, base: .8, noise: .05 });
  F.mat('veil', { ramp: 'linen', painter: 'cloth', rough: .92, base: .68, noise: .06 });
  F.mat('apron', { ramp: 'apron', painter: 'cloth', rough: .95, base: .6, noise: .1 });
  F.mat('ember', { ramp: 'ember', painter: 'cloth', rough: .92, base: .5, noise: .08 });
  F.mat('ochre', { ramp: 'ochre', painter: 'flat', rough: .9, base: .6 });
  F.mat('iron', { ramp: 'iron', painter: 'plate', metal: .75, rough: .58, base: .4, noise: .16, scratch: 1.6 });
  F.mat('tin', { ramp: 'iron', painter: 'plate', metal: .7, rough: .5, base: .56, noise: .14, scratch: 1.8 });
  F.mat('wood', { ramp: 'wood', painter: 'wood', rough: .84, base: .56 });
  F.mat('bristle', { ramp: 'bristle', painter: 'fur', rough: .95, base: .5, noise: .16, tuft: 9 });
  F.mat('skin', { ramp: 'skin', painter: 'carved', rough: .7, base: .68, noise: .05 });
  F.mat('ash', { ramp: 'ash', painter: 'flat', rough: 1, base: .5 });
  F.mat('rope', { ramp: 'apron', painter: 'wrap', rough: .95, base: .56 });
  F.mat('leather', { ramp: 'leather', painter: 'leather', rough: .82, base: .42 });
  F.mat('black', { ramp: 'black', painter: 'flat', rough: .95, base: .3 });
  F.mat('white', { ramp: 'linen', painter: 'flat', rough: .5, base: .95 });

  const K = { m: { mat: 'skin', t: .3, h: -.4 }, p: { mat: 'skin', t: .56, h: .2 }, g: { mat: 'ash', t: .55, h: .4 }, k: { mat: 'black', t: .3, h: -.6 }, w: { mat: 'white', t: .9, h: .2 }, s: { dt: -.17 }, b: { mat: 'ash', t: .2, h: .2 }, o: { mat: 'ochre', t: .62, h: .5 }, d: { mat: 'ochre', t: .5, h: .4 } };
  F.glyph('eyes', ['.ggg...ggg.', 'gsss...sssg', '.wkk...kkw.', '.wkk...kkw.', '..ss...ss..'], K);
  F.glyph('mouth', ['.mmm.', 'm...m', '.ppp.'], K);
  // the order's sun: stitched once, washed a thousand times, only the upper half is left
  F.glyph('sun', ['......o......', '..o...o...o..', '...o.....d...', '.....ooo.....', 'o...ooooo...o', '...oo.o.oo...', '...ododo.o...', '.o..d...d..o.', '.....d.......'], K);

  // ---------------------------------------------------------------- skeleton: about six and a half heads, a long bell of a habit
  B('root', null, [0, 0, 0]); B('hips', 'root', [0, 24, 0]); B('spine', 'hips', [0, 26.6, 0]); B('chest', 'spine', [0, 30.6, 0]); B('neck', 'chest', [0, 38, .3]); B('head', 'neck', [0, 39.6, .2]);

  // ================================================================ HABIT: eight loose panels around the legs, black outside, ember inside
  F.box('hips', 'pelvis', [-4.5, 19.6, -3.4], [4.5, 27, 3.6], 'wool');
  F.box('hips', 'cord', [-4.9, 25.4, -3.9], [4.9, 26.8, 4.1], 'rope');
  F.cbox('hips', 'cord_knot', [2.2, 25.8, -4.4], [2, 2, 1.2], 'rope', { rot: [0, 0, 24] });
  const lining = p => { if (p.k === 'south' && p.f.b.bone.startsWith('gf')) p.useMat(p.c, 'ember', .4, 0); };
  const hem = (y, side) => p => { const d = p.pos[1] - y; if (p.k === side || p.k === 'down') { p.useMat(p.c, 'ember', .46 + (((p.x + p.y) & 1) ? .03 : -.03) + (p.noise(.3, 2) - .5) * .2, 0); return; } if (d < 1) p.useMat(p.c, 'ember', .36, .3); else soot(y + 6, .8)(p); };
  const panel = (n, piv, rot, w, zs, top, mid, low, inner, x0 = 0) => {
    B(n + '1', 'hips', piv, rot, { ao: 'cloth' }); B(n + '2', n + '1', [piv[0], mid, piv[2]], [0, 0, 0], { ao: 'cloth' });
    F.box(n + '1', n + '_a', [x0 - w[0], mid - .5, zs[0]], [x0 + w[0], top, zs[1]], 'wool', { paint: p => { if (p.k === inner) p.useMat(p.c, 'ember', .3, 0); } });
    F.box(n + '2', n + '_b', [x0 - w[1], low, zs[0] - .12], [x0 + w[1], mid + .6, zs[1] + .12], 'wool', { paint: hem(low, inner) });
  };
  panel('gf', [0, 25.4, -3.6], [5, 0, 0], [3.3, 3.9], [-4.3, -3.4], 25.8, 14.4, 2.4, 'south');
  panel('gb', [0, 25.4, 3.8], [-8, 0, 0], [3.5, 4.4], [3.5, 4.5], 25.8, 14.2, 1.8, 'north');
  F.both(({ bone, box, s, sx }) => {
    for (const [n, z, rx, zz] of [['gc', -3.1, 5, [-4.4, -1]], ['gd', 3.2, -7, [1.2, 4.4]]]) {
      const inn = n === 'gc' ? 'south' : 'north'; bone(n + '1', 'hips', [4.1, 25.4, z], [rx, 0, 7], { ao: 'cloth' }); bone(n + '2', n + '1_$', [4.1, 14.2, z], [0, 0, 0], { ao: 'cloth' });
      box(n + '1_$', n + '_a', [2.4, 13.7, zz[0]], [5.3, 25.6, zz[1]], 'wool'); box(n + '2_$', n + '_b', [2.2, 2.2, zz[0] - .1], [5.7, 14.8, zz[1] + .1], 'wool', { paint: hem(2.2, inn) });
    }
    bone('gs1', 'hips', [4.9, 25.4, .2], [0, 0, 9], { ao: 'cloth' }); bone('gs2', 'gs1_$', [4.9, 14.2, .2], [0, 0, 0], { ao: 'cloth' });
    box('gs1_$', 'gs_a', [4.5, 13.7, -2.8], [5.5, 25.7, 3.2], 'wool'); box('gs2_$', 'gs_b', [4.4, 2, -3.3], [5.7, 14.8, 3.7], 'wool', { paint: hem(2, s > 0 ? 'west' : 'east') });
  });
  // apron: hangs on the front panel, so it moves with it
  F.box('gf1', 'apron_a', [-3.1, 13.9, -5], [3.1, 25.9, -4.2], 'apron', { glyph: { name: 'sun', faces: ['north'], dy: 0 }, paint: soot(17, .5) });
  F.box('gf2', 'apron_b', [-3.3, 6.4, -5.1], [3.3, 15, -4.3], 'apron', { paint: p => { if (p.pos[1] < 7 && p.k === 'north') p.c.t -= .16; soot(15, 1)(p); } });
  F.box('gf2', 'apron_patch', [.4, 8.2, -5.4], [2.8, 11, -4.8], 'veil', { tone: -.14, paint: p => { if (p.k === 'north' && (p.x === 0 || p.y === 0 || p.x === p.w - 1 || p.y === p.h - 1) && ((p.x + p.y) & 1)) p.useMat(p.c, 'wool', .4, .2); } });

  // ash pail at her left hip, still warm on cold mornings
  B('pail', 'hips', [-5.6, 24.4, -2.6], [0, 0, 0], { ao: 'pail' }); const A = F.local('pail', [-7.6, 15.2, -3.4]);
  A('pail_side', [-2.5, 0, -2.1], [2.5, 5.2, 2.1], 'tin'); A('pail_front', [-1.7, .1, -2.7], [1.7, 5.1, 2.7], 'tin', { tone: .04 }); A('pail_rim', [-2.8, 4.7, -2.4], [2.8, 5.7, 2.4], 'iron', { tone: .14 }); A('pail_rim_z', [-2, 4.7, -3], [2, 5.65, 3], 'iron', { tone: .12 }); A('pail_band', [-2.7, 1.3, -2.3], [2.7, 2.1, 2.3], 'iron');
  A('pail_ash', [-2, 5.2, -1.8], [2, 6.4, 1.8], 'ash', { paint: p => { p.c.t += (p.hash(1) - .5) * .4; } }); A('pail_ash_b', [-1.1, 6, -1.2], [.9, 7.1, .8], 'ash', { tone: .12, paint: p => { p.c.t += (p.hash(1) - .5) * .4; } });
  [-1, 1].forEach(k => A('pail_bail' + k, [k * 2.6 - .25, 5, -.3], [k * 2.6 + .25, 9.4, .3], 'iron', { rot: [0, 0, k * 26], origin: [k * 2.6, 5, 0] })); A('pail_grip', [-.9, 8.4, -.45], [.9, 9.2, .45], 'wood');

  // ================================================================ TORSO
  F.box('spine', 'waist', [-4.2, 25.6, -3.2], [4.2, 31.4, 3.4], 'wool');
  F.box('chest', 'bust', [-5, 29.8, -3.9], [5, 37, 3.8], 'wool');
  F.box('chest', 'shoulders', [-6.3, 34, -3.3], [6.3, 37.4, 3.5], 'wool');
  F.box('spine', 'bib_low', [-2.8, 25.8, -4], [2.8, 31, -3], 'apron'); F.box('chest', 'bib', [-3, 30.2, -4.5], [3, 35, -3.6], 'apron');
  // guimpe: the round white collar that carries the face
  F.box('chest', 'guimpe', [-4.8, 34.4, -4.8], [4.8, 38, 4.4], 'linen', { tone: -.03 }); F.box('chest', 'guimpe_x', [-6.4, 35.2, -3.4], [6.4, 38.1, 3.4], 'linen', { tone: -.05 }); F.box('chest', 'guimpe_tip', [-2.9, 32.8, -5], [2.9, 35.2, -4], 'linen', { tone: -.08 });
  // a dustpan on her back, slung by a strap
  const pan = { rot: [0, 0, -11], origin: [0, 31, 5] }; const D = (n, a, b, m, o) => F.box('chest', n, a, b, m, Object.assign({}, pan, o));
  F.box('chest', 'pan_strap', [-1, 24.6, -4.95], [.6, 39.4, -4.35], 'leather', { rot: [0, 0, 40], origin: [0, 32, -4.6] }); F.box('chest', 'pan_strap_b', [-7.1, 35.6, -4], [-5.6, 38.7, 4.6], 'leather', { rot: [0, 0, 8] });
  D('pan_back', [-5, 23.8, 4.7], [5, 35, 5.6], 'tin'); D('pan_side_a', [-5.6, 23.4, 4.8], [-4.7, 35.4, 7.8], 'tin', { tone: .06 }); D('pan_side_b', [4.7, 23.4, 4.8], [5.6, 35.4, 7.8], 'tin', { tone: .06 }); D('pan_top', [-5.6, 34.6, 4.7], [5.6, 35.6, 8], 'tin', { tone: .1 }); D('pan_lip', [-5.3, 22.6, 4.9], [5.3, 24.2, 5.5], 'iron', { tone: .22 });
  D('pan_socket', [-1.4, 35.2, 5], [1.4, 37.6, 7.4], 'iron'); D('pan_handle', [-.9, 37, 5.4], [.9, 43.4, 7], 'wood'); D('pan_ring', [-1.2, 43, 5.2], [1.2, 44.4, 7.2], 'iron');

  // ================================================================ HEAD: a face that has seen the same floor for fifty years
  F.box('neck', 'neck', [-2.6, 37, -2.2], [2.6, 40.6, 2.8], 'veil');
  const H = (n, a, b, m, o) => F.box('head', n, a, b, m, o);
  H('face', [-3.5, 39.2, -3.6], [3.5, 46, 2.6], 'skin', { glyph: [{ name: 'eyes', faces: ['north'], dy: -1 }, { name: 'mouth', faces: ['north'], dy: 3 }], paint: p => { if (p.k === 'north') { if (p.y > 6 && p.y < 9 && (p.x < 3 || p.x > p.w - 4)) p.c.t -= .06; if (p.x > 9 && p.y > 6 && p.y < 9 && p.hash(8) < .5) p.useMat(p.c, 'ash', .34, 0); } } });
  H('nose', [-.55, 42, -4.7], [.55, 44.2, -3.3], 'skin', { tone: .06 }); H('nose_tip', [-.8, 41.6, -5.2], [.8, 42.7, -3.8], 'skin', { tone: .02 }); H('cheek_r', [1.5, 41.2, -4], [3.1, 42.6, -3.2], 'skin', { tone: .05 }); H('cheek_l', [-3.1, 41.2, -4], [-1.5, 42.6, -3.2], 'skin', { tone: .05 }); H('chin', [-1.4, 38.9, -4.3], [1.4, 40.2, -3], 'skin', { tone: .06 });
  H('wimple_back', [-4, 38.6, -1.6], [4, 47, 4.2], 'veil'); F.both(({ box }) => { box('head', 'wimple_side', [3.3, 38.4, -4], [4.4, 46.6, 1], 'veil', { tone: .06 }); }); H('wimple_chin', [-3.7, 37.6, -3.9], [3.7, 39.3, 1], 'veil', { tone: -.04 }); H('wimple_brow', [-4.1, 45.2, -4.2], [4.1, 47.4, 1], 'linen');
  H('veil_back', [-4.4, 36.4, 3.4], [4.4, 46, 4.8], 'wool', { tone: .04 });
  // cornette: starched linen, folded like a swan about to leave. Each wing is its own bone
  H('cap', [-4.4, 46.8, -4.4], [4.4, 51, 4.8], 'linen', { tone: -.04 }); H('ridge', [-1.7, 50.2, -5.4], [1.7, 52.4, 6], 'linen', { tone: .04, rot: [-14, 0, 0], origin: [0, 50.6, 0] }); H('ridge_nose', [-1.5, 47.4, -5.9], [1.5, 51, -4], 'linen', { tone: -.02 });
  const edgeSoot = p => { if (p.hash(3) < .07 && p.pos[0] * Math.sign(p.pos[0]) > 6) p.c.t -= .3; };
  F.both(({ bone, box }) => {
    bone('wing', 'head', [2.2, 50.4, 0], [-19, 0, 0]);
    const o1 = { rot: [0, 0, 14], origin: [2, 50.4, 0], paint: edgeSoot }, o2 = { rot: [0, 0, 36], origin: [8.1, 52, 0], paint: edgeSoot }, o3 = { rot: [0, 0, 60], origin: [12.6, 55.2, 0], paint: edgeSoot };
    box('wing_$', 'wing_a', [1.2, 49.9, -6.4], [8.8, 51, 5.6], 'linen', o1); box('wing_$', 'wing_b', [7.8, 51.4, -7.4], [13.8, 52.5, 4.8], 'linen', o2); box('wing_$', 'wing_c', [12.2, 54.7, -8.2], [16, 55.7, 3.6], 'linen', o3);
    // turned-down front brim gives the fold its thickness
    box('wing_$', 'brim_a', [1.2, 48.9, -7.1], [8.6, 51.1, -6.1], 'linen', Object.assign({}, o1, { tone: -.05 })); box('wing_$', 'brim_b', [7.8, 50, -8], [13.6, 52.6, -7], 'linen', Object.assign({}, o2, { tone: -.05 }));
    box('wing_$', 'fold', [2.4, 48.1, .4], [7.6, 50.4, 4.4], 'veil', Object.assign({}, o1, { tone: -.2 }));
  });

  // ================================================================ ARMS: bell sleeves lined in ember, linen cuffs tied back for work
  F.both(({ bone, box, s }) => {
    bone('upperarm', 'chest', [6.4, 35.8, .2], [0, 0, 36]); bone('forearm', 'upperarm_$', [6.9, 28.4, .2]); bone('hand', 'forearm_$', [6.9, 21.2, .2]);
    box('upperarm_$', 'sleeve', [4.9, 27.6, -2.2], [8.9, 36.8, 2.6], 'wool'); box('upperarm_$', 'sleeve_cap', [4.6, 32.8, -2.6], [9.3, 37.4, 3], 'wool', { tone: .05 });
    box('forearm_$', 'bell', [4.5, 23.4, -2.7], [9.3, 29, 3.1], 'wool', { paint: p => { if (p.k === 'down') p.useMat(p.c, 'ember', .4, 0); else if (p.pos[1] < 24.2) p.useMat(p.c, 'ember', .42, .3); } });
    box('forearm_$', 'cuff', [5.3, 20.8, -1.7], [8.5, 24.4, 2.1], 'veil', { tone: .05 }); if (s < 0) box('forearm_$', 'cuff_tie', [5.1, 21.6, -1.9], [8.7, 22.4, 2.3], 'rope');
    F.fist(box, 'hand_$', [6.9, 21.2, .2], 'skin', .86);
  });

  // ================================================================ LEGS: stockings and wooden clogs
  F.both(({ bone, box }) => {
    bone('thigh', 'hips', [2.6, 22.6, 0], [0, 0, 3]); bone('shin', 'thigh_$', [2.6, 12.6, 0], [0, 0, -1]); bone('foot', 'shin_$', [2.6, 2.8, .2], [0, 0, -2]);
    box('thigh_$', 'thigh', [.6, 11.8, -2], [4.6, 22.6, 2.2], 'wool'); box('shin_$', 'shin', [1, 2.4, -1.7], [4.2, 13, 1.9], 'wool', { tone: .08 });
    box('foot_$', 'clog', [.7, .8, -4.2], [4.5, 3.4, 2.6], 'wood', { tone: .02 }); box('foot_$', 'clog_toe', [1.1, 1.2, -5.8], [4.1, 3.6, -3.6], 'wood', { tone: .1 }); box('foot_$', 'clog_sole', [.8, 0, -4.8], [4.4, 1, 2.4], 'wood', { tone: -.14 });
  });

  // ================================================================ THE BROOM. Authored along +Y, bristles at the far end, striking side +Z. As tall as she is
  B('weapon', 'hand_r', [6.9, 18.4, .2], [-90, 0, 0], { ao: 'weapon' }); const W = F.local('weapon', [6.9, 18.4, .2]);
  W('shaft', [-.75, -9, -.75], [.75, 28, .75], 'wood', { tone: .04 }); W('shaft_end', [-.95, -10.4, -.95], [.95, -8.4, .95], 'iron'); W('grip_a', [-.95, -3, -.95], [.95, 3, .95], 'rope', { tone: -.1 }); W('grip_b', [-.95, 5.6, -.95], [.95, 11.4, .95], 'rope', { tone: -.1 });
  [-1, 1].forEach(k => W('stay' + k, [-.35, 20.4, -.4], [.35, 29.6, .4], 'iron', { rot: [0, 0, k * -34], origin: [k * .4, 20.8, 0] }));
  W('socket', [-1.6, 25.4, -1.5], [1.6, 28.6, 1.5], 'iron', { tone: .06 });
  W('block', [-8.6, 27.8, -1.7], [8.6, 30.4, 1.7], 'wood', { rivets: { faces: ['south', 'north'], step: 6, y: 2, mat: 'iron' } }); W('block_cap_r', [7.6, 27.5, -2], [9.2, 30.7, 2], 'iron'); W('block_cap_l', [-9.2, 27.5, -2], [-7.6, 30.7, 2], 'iron'); W('block_band', [-3, 27.5, -1.95], [3, 30.6, 1.95], 'iron', { tone: .04 });
  const ashy = p => { const d = p.pos[1] - (18.4 + 33.6); if (d > 0 && d > 1.2 && p.noise(.5, 4) < .3 + d * .11) p.useMat(p.c, 'ash', .34 + p.hash(5) * .16, 0); };
  for (let i = 0; i < 6; i++) { const x = -8.4 + i * 2.8, lean = (i - 2.5) * -2.6; W('bristle' + i, [x, 29.8, -1.3 - (i % 2) * .2], [x + 2.75, 36 - Math.abs(i - 2.5) * .22 - (i % 2) * .4, 1.3 + (i % 2) * .2], 'bristle', { rot: [0, 0, lean], origin: [x + 1.4, 30, 0], tone: [0, .06, -.04, .04, -.02, .05][i], paint: ashy }); }

  window.MODEL_BUILD = F.build();
  void smooth; void lining;
})();
