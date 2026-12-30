/*
 * MAREN, THE DROWNED BELL - geometry, rig and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Rare: two metals (sea iron, bronze gone green), light behind glass and inside the bell, one warm accent (coral) against all that blue.
 */
(function () {
  const F = Forge, B = F.bone;
  F.begin('maren', { atlas: 448, density: 2, pad: 1, aoRays: 32, aoDist: 7, aoStrength: .6, aoSees: { body: ['body'], cloth: ['cloth', 'body'], weapon: ['weapon'], none: [] } });

  // ---------------------------------------------------------------- palette (dark -> light, hue shifted)
  F.ramp('bronze', ['#1c110e', '#3d2415', '#69411f', '#98672e', '#c59348', '#e7c27a', '#fbeabc']);
  F.ramp('verd', ['#0e2124', '#17373b', '#265457', '#3d7672', '#639a8e', '#97bfae', '#cfe3d5']);
  F.ramp('iron', ['#0a0d15', '#131a26', '#202c3c', '#334557', '#506578', '#7a8f9d', '#b2c1c9']);
  F.ramp('coat', ['#060b16', '#0d182b', '#162944', '#223e5e', '#34597b', '#537f9d', '#8cafc3']);
  F.ramp('coral', ['#2c0d14', '#591a22', '#913332', '#c55a49', '#e88b6d', '#f9bf9e']);
  F.ramp('barn', ['#2a2b2f', '#4d4f51', '#7a7b77', '#a8a699', '#d0cbb8', '#efead7']);
  F.ramp('kelp', ['#0b1814', '#152e20', '#24482d', '#3a663b', '#5b8a4e', '#8cb173']);
  F.ramp('rope', ['#221a15', '#423427', '#69553f', '#93795a', '#bba07c', '#dcc7a4']);
  F.ramp('lead', ['#131419', '#24262d', '#3a3d45', '#565a62', '#7a7f86', '#a6aab0']);
  F.ramp('glow', ['#04303f', '#077a98', '#1fc8e6', '#9cf3ff', '#eeffff']);
  F.ramp('black', ['#030406', '#080b10', '#10151c', '#1a212b']);

  F.mat('iron', { ramp: 'iron', painter: 'plate', metal: .75, rough: .44, base: .5, noise: .1 });
  F.mat('ironD', { ramp: 'iron', painter: 'plate', metal: .7, rough: .55, base: .36, noise: .09 });
  F.mat('bronze', { ramp: 'bronze', painter: 'patina', crust: 'verd', growth: .42, metal: .9, rough: .36, base: .54, noise: .06 });
  F.mat('bronzeG', { ramp: 'bronze', painter: 'patina', crust: 'verd', growth: .56, metal: .9, rough: .4, base: .5, noise: .06 });
  F.mat('gold', { ramp: 'bronze', painter: 'gilt', metal: .92, rough: .32, base: .58, noise: .06 });
  F.mat('coat', { ramp: 'coat', painter: 'cloth', rough: .8, base: .46, noise: .1, fade: -.16, fadeFrom: 22, fadeTo: 3 });
  F.mat('lining', { ramp: 'coral', painter: 'cloth', rough: .92, base: .32, noise: .1 });
  F.mat('canvas', { ramp: 'rope', painter: 'cloth', rough: .94, base: .42, noise: .1 });
  F.mat('rope', { ramp: 'rope', painter: 'wrap', rough: .95, base: .52 });
  F.mat('hose', { ramp: 'iron', painter: 'wrap', rough: .6, base: .4 });
  F.mat('lead', { ramp: 'lead', painter: 'plate', metal: .4, rough: .62, base: .44, noise: .14 });
  F.mat('barn', { ramp: 'barn', painter: 'carved', rough: .88, base: .6, noise: .14 });
  F.mat('coral', { ramp: 'coral', painter: 'carved', rough: .7, base: .62, noise: .12 });
  F.mat('kelp', { ramp: 'kelp', painter: 'fur', rough: .5, base: .48, noise: .12, tuft: 9 });
  F.mat('drift', { ramp: 'rope', painter: 'wood', rough: .85, base: .34, knots: 1 });
  F.mat('black', { ramp: 'black', painter: 'flat', rough: .9, base: .3 });
  F.mat('glass', { ramp: 'glow', painter: 'glow', base: .3, noise: .1, glow: .62 });
  F.mat('glow', { ramp: 'glow', painter: 'glow', base: .56, noise: .08, glow: 1 });
  F.mat('glowHot', { ramp: 'glow', painter: 'glow', base: .86, noise: .05, glow: 1 });

  const K = { o: { mat: 'gold', t: .7, h: .8 }, O: { mat: 'gold', t: .9, h: 1 }, k: { mat: 'black', t: .3, h: -.6 }, g: { mat: 'glow', t: .6, h: 0, e: 1 }, G: { mat: 'glowHot', t: .9, h: .2, e: 1 } };
  F.glyph('bell', ['....OO....', '...OOOO...', '..OOOOOO..', '..OOOOOO..', '..OOOOOO..', '.OOOOOOOO.', 'OOOOOOOOOO', '....oo....', '....oo....'], K);
  F.glyph('eyes', ['GG...GG', 'GG...GG', 'GG...GG', '.G...G.'], K);
  F.glyph('wave', ['..o......o......o......o....', '.ooo....ooo....ooo....ooo...', 'oo.oo..oo.oo..oo.oo..oo.oo..', '....oooo...oooo...oooo...ooo'], K);
  F.glyph('crack', ['g......', 'gg.....', '.gg....', '..g....', '..ggg..', '....g..', '....gg.', '.....g.'], K);
  const wet = lvl => p => { if (p.k === 'up' || p.k === 'down') return; const d = p.pos[1] - lvl - p.noise(.4, 5) * 2.4; if (d < 0) p.c.t -= .16; if (d < 0 && p.hash(7) < .1) p.useMat(p.c, 'barn', .6, .6); };
  // a barnacle: a little ringed cone with a dark mouth
  let nb = 0; const barn = (bone, list) => list.forEach(([x, y, z, s, rx = 0, rz = 0]) => { const o = { rot: [rx, nb * 37 % 90, rz], origin: [x, y, z] }, i = nb++; F.box(bone, 'barn' + i, [x - s, y - .4, z - s], [x + s, y + s * .8, z + s], 'barn', o); F.box(bone, 'barn_t' + i, [x - s * .62, y + s * .6, z - s * .62], [x + s * .62, y + s * 1.35, z + s * .62], 'barn', Object.assign({ tone: .12, paint: p => { if (p.k === 'up' && Math.min(p.x, p.y, p.w - 1 - p.x, p.h - 1 - p.y) >= (p.w > 3 ? 1 : 0) && p.w > 1) p.useMat(p.c, 'black', .3, -1); } }, o)); });
  // coral: branching sticks
  let nc = 0; const twig = (bone, x, y, z, l, w, rx, rz, t = 0) => F.box(bone, 'coral' + nc++, [x - w / 2, y, z - w / 2], [x + w / 2, y + l, z + w / 2], 'coral', { rot: [rx, 0, rz], origin: [x, y, z], tone: t });

  // ---------------------------------------------------------------- skeleton: heavy, about five and a half heads
  B('root', null, [0, 0, 0]); B('hips', 'root', [0, 22, 0]); B('spine', 'hips', [0, 24.4, 0]); B('chest', 'spine', [0, 29, 0]); B('neck', 'chest', [0, 38.6, .3]); B('head', 'neck', [0, 40.4, .3]);

  // ================================================================ HIPS: canvas suit, rope belt hung with lead
  F.box('hips', 'pelvis', [-6, 18.4, -4.2], [6, 24, 4.4], 'canvas'); F.box('hips', 'belt', [-7.3, 22.6, -5.5], [7.3, 24.8, 5.7], 'rope');
  [[-5, -5.6], [5, -5.6], [-3.4, 5.8], [3.4, 5.8]].forEach(([x, z], i) => { F.cbox('hips', 'lead' + i, [x, 22.4, z], [3, 4.4, 2], 'lead', { rot: [0, 0, [-4, 3, 2, -3][i]] }); F.cbox('hips', 'lead_loop' + i, [x, 24.8, z], [1.6, 1, 2.3], 'rope'); });
  F.cbox('hips', 'buckle', [0, 23.7, -6], [4, 3.6, 1.2], 'bronze', { trim: { t: 1, b: 1, l: 1, r: 1, mat: 'gold' } }); F.cbox('hips', 'buckle_g', [0, 23.7, -6.5], [1.5, 1.5, .8], 'glass', { rot: [0, 0, 45] });
  // little anchor on a line at her left hip
  B('anchor', 'hips', [-7.4, 22.8, -1.6]); F.box('anchor', 'an_line', [-7.9, 18.6, -2], [-7.3, 23, -1.4], 'rope'); F.box('anchor', 'an_ring', [-8.3, 17.4, -2.4], [-6.9, 18.8, -1], 'iron'); F.box('anchor', 'an_shank', [-8, 11.6, -2.1], [-7.2, 17.8, -1.3], 'iron'); F.box('anchor', 'an_stock', [-8.2, 15.8, -3.8], [-7, 16.7, .4], 'iron'); F.box('anchor', 'an_crown', [-8.1, 10.8, -4], [-7.1, 12.2, .6], 'iron'); F.box('anchor', 'an_fluke_a', [-8.2, 11, -4.8], [-7, 13.6, -3.6], 'iron'); F.box('anchor', 'an_fluke_b', [-8.2, 11, .2], [-7, 13.6, 1.4], 'iron');

  // tabard and coat tails
  B('tab1', 'hips', [0, 22.8, -5.4], [0, 0, 0], { ao: 'cloth' }); B('tab2', 'tab1', [0, 16.4, -5.6], [0, 0, 0], { ao: 'cloth' });
  F.box('tab1', 'tab_a', [-3.4, 16, -6], [3.4, 23, -5.1], 'coat', { trim: { l: 1, r: 1, mat: 'gold' }, glyph: { name: 'bell', faces: ['north'], dy: 1 } }); F.box('tab2', 'tab_b', [-3.5, 9.6, -6.05], [.4, 16.4, -5.15], 'coat', { trim: { l: 1, mat: 'gold' }, paint: wet(9.6) }); F.box('tab2', 'tab_c', [.3, 7.8, -6], [3.5, 16.4, -5.1], 'coat', { trim: { r: 1, mat: 'gold' }, paint: wet(7.8) });
  const tail = (n, x0, x1, len, k) => { B(n + '1', 'hips', [(x0 + x1) / 2, 23, 5], [0, 0, 0], { ao: 'cloth' }); B(n + '2', n + '1', [(x0 + x1) / 2, 15.6, 5.3], [0, 0, 0], { ao: 'cloth' }); B(n + '3', n + '2', [(x0 + x1) / 2, 9.4, 5.6], [0, 0, 0], { ao: 'cloth' });
    const sk = { paint: p => { if (p.k === 'north') p.useMat(p.c, 'lining', p.c.t - .1, p.c.h); } }, e = k > 0 ? 'l' : 'r'; void e;
    F.box(n + '1', n + '_a', [x0, 15.2, 4.6], [x1, 23.4, 5.6], 'coat', sk); F.box(n + '2', n + '_b', [x0 - .2, 9, 4.9], [x1 + .2, 15.6, 5.9], 'coat', sk);
    const m = x0 + (x1 - x0) * .55; F.box(n + '3', n + '_c', [x0 - .3, 9.4 - len, 5.2], [m, 9.4, 6.2], 'coat', { paint: p => { sk.paint(p); wet(9.4 - len)(p); } }); F.box(n + '3', n + '_d', [m, 9.4 - len + 2.4, 5.2], [x1 + .3, 9.4, 6.2], 'coat', { paint: p => { sk.paint(p); wet(11.8 - len)(p); } }); };
  tail('tr', .3, 6.8, 7.4, 1); tail('tl', -6.8, -.3, 6.2, -1);
  F.both(({ bone, box, s }) => {
    bone('tasset', 'hips', [6.6, 22.8, 0], [0, 0, 11]); box('tasset_$', 'tasset_a', [6.2, 17.4, -4], [7.8, 23.4, 4.2], 'iron', { trim: { b: 1, mat: 'gold' } }); box('tasset_$', 'tasset_b', [6.6, 13.4, -3.4], [8, 18.2, 3.6], s > 0 ? 'bronze' : 'iron', { trim: { b: 1, mat: 'gold' } });
  });

  // ================================================================ TORSO
  F.box('spine', 'belly', [-6, 23.8, -4.2], [6, 29.8, 4.4], 'canvas'); F.box('spine', 'belly_rope_a', [-6.3, 25.4, -4.5], [6.3, 26.3, 4.7], 'rope'); F.box('spine', 'belly_rope_b', [-6.3, 27.4, -4.5], [6.3, 28.3, 4.7], 'rope');
  F.box('chest', 'ribs', [-7.8, 28.6, -5], [7.8, 38, 5.2], 'iron'); F.box('chest', 'breast', [-6.8, 30, -6.4], [6.8, 37.8, -4.6], 'bronze', { trim: { b: 1, l: 1, r: 1, mat: 'gold' } }); F.box('chest', 'breast_low', [-5, 28, -6], [5, 30.4, -4.4], 'iron', { trim: { b: 1, mat: 'gold' } });
  F.box('chest', 'back_plate', [-6.2, 29.4, 4.8], [6.2, 37.4, 6.4], 'iron', { trim: { b: 1, l: 1, r: 1, mat: 'gold' } }); F.cbox('chest', 'back_weight', [0, 33, 7], [6, 5.4, 2.2], 'lead', { glyph: { name: 'bell', faces: ['south'] } });
  // the corselet: a wide bolted collar the helmet screws into
  F.box('chest', 'cors_a', [-9, 36.6, -6.6], [9, 38.8, 6.8], 'bronze', { rivets: { faces: ['north', 'south', 'east', 'west'], step: 6, y: 1, mat: 'gold' } }); F.box('chest', 'cors_b', [-7.2, 38.4, -7.2], [7.2, 39.6, 7.4], 'bronzeG'); F.box('chest', 'cors_c', [-6.2, 39.2, -5.8], [6.2, 41.2, 6.2], 'gold');

  // ================================================================ HELM: a copper sphere with somebody else's light in it
  const C = [0, 46.4, .2], sph = (n, s, m, o) => F.cbox('head', n, C, s, m, o);
  sph('h_x', [13, 6.4, 6.4], 'bronze'); sph('h_y', [6.4, 13, 6.4], 'bronze'); sph('h_z', [6.4, 6.4, 13], 'bronze'); sph('h_xy', [11, 10.2, 6.8], 'bronzeG'); sph('h_yz', [6.8, 10.2, 11], 'bronzeG'); sph('h_xz', [11, 6.8, 11], 'bronze'); sph('h_c', [9.6, 9.6, 9.6], 'bronzeG'); sph('h_seam', [11.4, 1.2, 11.4], 'gold', { rot: [0, 45, 0] });
  const pz = C[2] - 6.3; [[8, 4.8], [4.8, 8], [6.8, 6.8]].forEach(([w, h], i) => F.cbox('head', 'port_f' + i, [0, C[1] - .4, pz - .5 + i * .02], [w, h, 1.8], 'gold')); [[5.8, 3.2], [3.2, 5.8], [4.8, 4.8]].forEach(([w, h], i) => F.cbox('head', 'port_g' + i, [0, C[1] - .4, pz - 1.15 - i * .02], [w, h, .8], 'glass', i === 2 ? { glyph: { name: 'eyes', faces: ['north'] } } : {}));
  [[-3.4, 2.9], [3.4, 2.9], [-3.4, -3.6], [3.4, -3.6]].forEach(([x, y], i) => F.cbox('head', 'port_bolt' + i, [x, C[1] + y, pz - 1.1], [1.3, 1.3, 1.2], 'gold', { rot: [0, 0, 45] })); F.cbox('head', 'port_bar', [0, C[1] - .4, pz - 1.75], [.7, 6.2, .5], 'gold');
  F.both(({ box }) => { box('head', 'side_f', [5.9, 44.2, -2.2], [7.5, 48.6, 2.4], 'gold'); box('head', 'side_g', [7.1, 45, -1.4], [7.7, 47.8, 1.6], 'glass'); });
  F.box('head', 'valve_a', [-1.6, 52, -1.2], [1.6, 54, 1.8], 'gold'); F.box('head', 'valve_b', [-3, 53.6, -.4], [3, 54.7, 1], 'iron'); F.box('head', 'valve_c', [-.7, 53.6, -2.7], [.7, 54.7, 3.3], 'iron');
  // the cut air hose, and kelp where hair would be
  B('hose1', 'head', [-5.2, 47.4, 4]); B('hose2', 'hose1', [-5.6, 40.6, 7.4]); B('hose3', 'hose2', [-5.8, 34.4, 8]); B('hose4', 'hose3', [-5.8, 28.4, 8]);
  F.cbox('head', 'hose_port', [-4.8, 47, 4.4], [3.2, 3.2, 3], 'gold', { rot: [0, 45, 0] }); F.box('hose1', 'hose_a', [-6.5, 40.4, 5.6], [-4.5, 47.8, 7.6], 'hose', { rot: [-14, 0, 0], origin: [-5.4, 47.4, 5] }); F.box('hose2', 'hose_b', [-6.7, 34.2, 6.8], [-4.7, 41, 8.8], 'hose'); F.box('hose3', 'hose_c', [-6.8, 28.2, 7], [-4.8, 34.6, 9], 'hose'); F.box('hose4', 'hose_d', [-6.8, 22.4, 7], [-4.8, 28.6, 9], 'hose'); F.box('hose4', 'hose_cut', [-7, 21.4, 6.8], [-4.6, 23.2, 9.2], 'gold', { paint: p => { if (p.k === 'down') p.useMat(p.c, 'black', .2, -1); } });
  [[1.4, 1.7, 26, 0], [4.2, 1.5, 21, .4], [-1.8, 1.4, 19, .5]].forEach(([x, w, l, dz], i) => { const z = 6.4 + dz, n = 'kelp' + i + '_', y0 = 49 - i * .8, h = l / 3; for (let k = 0; k < 3; k++) { B(n + k, k ? n + (k - 1) : 'head', [x, y0 - h * k, z], [0, 0, 0], { ao: 'cloth' }); F.box(n + k, n + 'b' + k, [x - w + k * .2, y0 - h * (k + 1) - .3, z - .35], [x + w - k * .2, y0 - h * k + .3, z + .35], 'kelp', { rot: [0, [6, -8, 5][(k + i) % 3], [2, -3, 3][k]], tone: k * .06 }); if (k) F.box(n + k, n + 'l' + k, [x + (k % 2 ? w - .4 : -w - 1.4), y0 - h * k - h * .7, z - .2], [x + (k % 2 ? w + 1.4 : -w + .4), y0 - h * k - h * .2, z + .3], 'kelp', { rot: [0, 0, k % 2 ? -24 : 24], tone: .12 }); } });
  barn('head', [[-4, 50.4, -2.6, 1.3, -20, 28], [-5.4, 48.6, -3.4, .9, -30, 60], [-2.2, 51.8, -2.2, .8, -16, 10], [4.6, 50, 3, 1.1, 24, -36], [3.2, 41.6, -5.2, .8, -100, 0]]);

  // ================================================================ PAULDRONS: a bronze shell on the right, a reef on the left
  F.both(({ bone, box, s }) => {
    bone('pauldron', 'chest', [8.6, 37.8, .2]);
    if (s > 0) { const o = { rot: [0, 0, -24], origin: [10, 38, .2] }; box('pauldron_$', 'sh_a', [8, 37.4, -5], [16.4, 40.2, 5.4], 'bronze', Object.assign({ trim: { b: 1, mat: 'gold' }, rivets: { faces: ['north', 'south'], step: 5, y: 2, mat: 'gold' } }, o)); box('pauldron_$', 'sh_b', [8.8, 40, -3.8], [15, 41.8, 4.2], 'bronzeG', o); box('pauldron_$', 'sh_c', [13.4, 33.8, -4.4], [17, 38, 4.8], 'bronze', Object.assign({ trim: { b: 1, mat: 'gold' } }, o)); box('pauldron_$', 'sh_d', [14.4, 30.6, -3.6], [17, 34.4, 4], 'iron', Object.assign({ trim: { b: 1, mat: 'gold' } }, o)); box('pauldron_$', 'sh_ridge', [8.6, 40.6, -.9], [16.8, 43, 1.3], 'gold', o); }
    else { const o = { rot: [0, 0, -18], origin: [10, 38, .2] }; box('pauldron_$', 'reef_a', [7.8, 36.8, -5.8], [17.2, 40.4, 6.2], 'iron', o); box('pauldron_$', 'reef_b', [8.6, 39.8, -4.6], [16, 43, 5], 'barn', Object.assign({ tone: -.18, paint: p => { const q = p.noise(.5, 9); if (q > .6) p.useMat(p.c, 'kelp', .4 + q * .3, .5); else if (q < .3) p.useMat(p.c, 'coral', .45, .4); } }, o)); box('pauldron_$', 'reef_c', [14.2, 32.8, -5], [17.8, 37.6, 5.4], 'iron', Object.assign({ trim: { b: 1, mat: 'gold' } }, o)); }
  });
  twig('pauldron_l', -12, 42.6, -1, 7, 1.7, -8, 14); twig('pauldron_l', -13, 46.4, -1.4, 4.6, 1.2, -14, 44, .1); twig('pauldron_l', -12.8, 47.6, -1.8, 4.4, 1.1, -10, -8, .16); twig('pauldron_l', -15, 41.4, 1.4, 5.6, 1.5, 10, 38); twig('pauldron_l', -17, 44.4, 2, 3.6, 1.1, 16, 12, .14); twig('pauldron_l', -10.4, 42.8, 2.6, 5, 1.4, 22, -4, .04); twig('pauldron_l', -10.6, 46, 4, 3, 1, 36, 26, .16); twig('pauldron_l', -14.4, 41.6, -3.6, 4.2, 1.3, -30, 28, .06);
  barn('pauldron_l', [[-10.8, 43, -3.4, 1.4, -12, 6], [-13.6, 42.2, -3.2, 1, -20, 20], [-16, 40, -2, 1.2, -10, 50], [-13.2, 42.8, 3.6, 1.3, 20, 14], [-17.6, 36.6, 1, 1.1, 0, 84], [-17.4, 35, -2.4, .8, 0, 84]]);

  // ================================================================ ARMS: canvas suit sleeves, iron gauntlets, the left one oversized (it rings the bell)
  F.both(({ bone, box, s }) => {
    bone('upperarm', 'chest', [9.4, 36.6, .2], [0, 0, 38], { ao: 'none' }); bone('forearm', 'upperarm_$', [10.3, 27.6, .2]); bone('hand', 'forearm_$', [10.3, 18.6, .2]);
    box('upperarm_$', 'arm', [7.6, 27, -2.7], [13, 37.4, 3.1], 'canvas'); box('upperarm_$', 'arm_ring_a', [7.3, 30.4, -3], [13.3, 31.6, 3.4], 'rope'); box('upperarm_$', 'arm_ring_b', [7.3, 28, -3], [13.3, 29.2, 3.4], 'rope');
    box('forearm_$', 'fore', [8.2, 18.4, -2.3], [12.6, 28.4, 2.7], 'canvas'); const g = s < 0 ? .5 : 0;
    box('forearm_$', 'gaunt', [7.5 - g, 18.2, -3.1 - g], [13.3 + g, 25, 3.5 + g], s > 0 ? 'iron' : 'bronzeG', { trim: { b: 1, mat: 'gold' } }); box('forearm_$', 'gaunt_cuff', [7 - g, 24.2, -3.6 - g], [13.8 + g, 26.2, 4 + g], 'bronze', { rivets: { faces: ['north', 'south', 'east', 'west'], step: 5, y: 1, mat: 'gold' } });
    box('hand_$', 'palm', [7.9 - g, 14.8, -2.4 - g], [12.6 + g, 19, 2.8 + g], 'iron'); box('hand_$', 'knuckle', [10.8, 14.6, -2.7 - g], [13.2 + g * 2, 16.6, 3.1 + g], s > 0 ? 'iron' : 'bronze', { tone: .1 });
    for (let i = 0; i < 4; i++) { const z = -2.5 - g + i * (1.36 + g * .25), w = 1.22 + g * .2; box('hand_$', 'fg' + i, [10.4, 12.8, z], [12.9 + g, 15.2, z + w], 'ironD', { tone: .1 }); box('hand_$', 'ft' + i, [7.9 - g, 12.5, z + .05], [10.8, 14.1, z + w], 'ironD'); }
    box('hand_$', 'thumb', [7.4 - g, 13.8, -3.5 - g], [9.4, 17.2, -2 - g], 'ironD', { tone: .1 });
  });
  barn('forearm_l', [[-13.9, 22.6, 1.4, 1, 0, 90], [-13.9, 20.4, -.8, .7, 0, 90]]);

  // ================================================================ LEGS: lead-soled boots
  F.both(({ bone, box, s }) => {
    bone('thigh', 'hips', [4.2, 20.4, 0], [0, 0, 7]); bone('shin', 'thigh_$', [4.2, 12, 0], [0, 0, -3]); bone('foot', 'shin_$', [4.2, 3.6, .3], [0, 0, -4]);
    box('thigh_$', 'thigh', [1.2, 11, -3.5], [7.2, 21, 3.7], 'canvas'); box('thigh_$', 'thigh_rope', [.9, 14.6, -3.8], [7.5, 15.8, 4], 'rope'); box('thigh_$', 'cuisse', [2, 15.4, -4.5], [7.9, 19.6, 1.4], 'iron', { trim: { b: 1, mat: 'gold' } });
    box('shin_$', 'knee', [1.6, 10.4, -5], [6.8, 14.2, -2.6], 'bronze', { trim: { t: 1, b: 1, mat: 'gold' } }); box('shin_$', 'greave', [.9, 3.4, -3.9], [7.5, 11.6, 4], 'iron', { trim: { t: 1, mat: 'gold' } }); box('shin_$', 'greave_f', [2, 4, -5], [6.4, 10.6, -3.6], s > 0 ? 'iron' : 'bronze', { tone: .06 }); box('shin_$', 'boot_strap', [.6, 5.6, -4.2], [7.8, 6.8, 4.4], 'rope');
    box('foot_$', 'boot', [.9, 1.4, -5.2], [7.5, 4.8, 4.6], 'canvas', { tone: -.06 }); box('foot_$', 'boot_cap', [.7, 1.2, -8], [7.7, 4.2, -4.4], 'bronze', { trim: { t: 1, mat: 'gold' } }); box('foot_$', 'boot_sole', [.3, 0, -8.4], [8.1, 1.7, 5.2], 'lead');
  });
  barn('shin_l', [[-7.7, 9, 1.6, 1, 0, 90], [-6.8, 11.8, -2, .8, -20, 40]]); barn('foot_r', [[6.4, 4, -6.4, .8, 0, -8]]);

  // ================================================================ THE BELL. Authored along +Y; its mouth is the striking side (+Z)
  const wx = 10.3, wy = 14.6, wz = .2; B('weapon', 'hand_r', [wx, wy, wz], [-90, 0, 0], { ao: 'weapon' });
  const off = o => o.origin ? Object.assign({}, o, { origin: [wx + o.origin[0], wy + o.origin[1], wz + o.origin[2]] }) : o, W = (n, a, b, m, o = {}, bone = 'weapon') => F.box(bone, n, [wx + a[0], wy + a[1], wz + a[2]], [wx + b[0], wy + b[1], wz + b[2]], m, off(o));
  W('sh_low', [-.95, -14.6, -.95], [.95, -4, .95], 'drift'); W('sh_mid', [-.9, -4.4, -.9], [.9, 16, .9], 'drift', { tone: .06 }); W('sh_wrap_a', [-1.15, -12.6, -1.15], [1.15, -7, 1.15], 'rope'); W('sh_wrap_b', [-1.15, -3, -1.15], [1.15, 3.2, 1.15], 'rope'); W('sh_foot', [-1.5, -16.6, -1.5], [1.5, -13.8, 1.5], 'gold'); W('sh_foot_b', [-1, -17.8, -1], [1, -16.2, 1], 'iron');
  W('sh_ring_a', [-1.3, 5.4, -1.3], [1.3, 6.8, 1.3], 'gold'); W('sh_ring_b', [-1.6, 13.8, -1.6], [1.6, 16, 1.6], 'gold');
  // yoke that grips the bell's shoulders
  const cy = 22.6; W('yoke_a', [-7.4, 15.4, -2.6], [7.4, 17, -.2], 'iron', { trim: { t: 1, b: 1, mat: 'gold' } }); W('yoke_r', [6, 15.6, -2.6], [7.6, cy + 1.4, -.2], 'iron'); W('yoke_l', [-7.6, 15.6, -2.6], [-6, cy + 1.4, -.2], 'iron'); F.both(() => { }); W('yoke_pin_r', [5.4, cy - 1.2, -2.8], [8.2, cy + 1.2, 0], 'gold'); W('yoke_pin_l', [-8.2, cy - 1.2, -2.8], [-5.4, cy + 1.2, 0], 'gold');
  // bell body: rings of growing size along +Z, each an octagon of three boxes. The mouth is open
  const ring = (n, z0, z1, r, m, o = {}) => [[1, .46], [.46, 1], [.76, .76]].forEach(([a, b], i) => W(`${n}_${i}`, [-r * a, cy - r * b, z0 - i * .015], [r * a, cy + r * b, z1 + i * .015], m, o));
  ring('bl_knob', -8.4, -6.4, 1.9, 'gold'); ring('bl_crown', -6.8, -4.6, 4.2, 'bronze'); ring('bl_a', -5, -1.4, 5.3, 'bronze'); ring('bl_band', -1.7, -.3, 5.8, 'gold'); ring('bl_b', -.6, 3, 5.7, 'bronzeG');
  // flared lip: eight walls around a glowing throat
  const wall = (n, z0, z1, r, th, m, o = {}) => { const h = r * .46; W(n + '_t', [-h, cy + r - th, z0], [h, cy + r, z1], m, o); W(n + '_b', [-h, cy - r, z0], [h, cy - r + th, z1], m, o); W(n + '_r', [r - th, cy - h, z0], [r, cy + h, z1], m, o); W(n + '_l', [-r, cy - h, z0], [-r + th, cy + h, z1], m, o); const d = (r + h) / 2, L = (r - h) * Math.SQRT2 + .9; [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b], i) => W(`${n}_d${i}`, [a * d - L / 2, cy + b * d - th / 2 - b * th * .32, z0 + .02], [a * d + L / 2, cy + b * d + th / 2 - b * th * .32, z1 - .02], m, Object.assign({}, o, { rot: [0, 0, a * b * -45], origin: [a * d, cy + b * d, 0], glyph: null }))); };
  wall('lp_a', 2.8, 6.2, 6.6, 1.5, 'bronze'); wall('lp_b', 5.8, 8.2, 7.8, 1.7, 'gold');
  ring('throat', 2.6, 3.5, 5.3, 'glow'); ring('throat_b', 3.3, 3.75, 2.9, 'glowHot');
  W('bl_crack', [1.6, cy + 4.6, -1], [3.4, cy + 6.3, 5], 'glow', { rot: [0, 0, -30], origin: [2.4, cy + 5.4, 0] });
  barn('weapon', [[wx - 5.6, wy + cy + 2.4, wz - 1, 1.1, 0, 66], [wx - 6.6, wy + cy - 1.2, wz + 4, 1, 0, 88], [wx + 3, wy + cy - 5.6, wz + .6, 1.2, 0, 200]]);
  // the clapper hangs free
  B('clapper', 'weapon', [wx, wy + cy, wz + 3.4], [0, 0, 0], { ao: 'none' }); W('cl_rod', [-.5, cy - .5, 3], [.5, cy + .5, 8.4], 'iron', {}, 'clapper'); W('cl_ball', [-1.7, cy - 1.7, 7.6], [1.7, cy + 1.7, 10.6], 'gold', {}, 'clapper'); W('cl_ball_b', [-1.2, cy - 1.2, 10.2], [1.2, cy + 1.2, 11.4], 'gold', {}, 'clapper');

  window.MODEL_BUILD = F.build();
})();
