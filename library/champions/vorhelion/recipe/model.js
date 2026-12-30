/*
 * VORHELION, THE SWALLOWED SUN - geometry, rig and texture recipe.
 * Runs inside Blockbench on top of tools/blockbench/forge.js. The .bbmodel is the source of truth
 * once saved; this file documents how it was built and gives later champions a starting point.
 */
(function () {
  const F = Forge; const { D2R } = F.util;
  F.begin('vorhelion', {
    atlas: 512, density: 2, pad: 1, aoRays: 36, aoDist: 7, aoStrength: .6,
    aoSees: { body: ['body'], cape: ['cape', 'body'], halo: ['halo'], weapon: ['weapon'], cloth: ['cloth', 'body'], core: ['core'] },
  });

  // ---------------------------------------------------------------- palette (dark -> light, hue shifted)
  F.ramp('void', ['#08070f', '#100e1e', '#1a172e', '#272244', '#382f61', '#524687', '#7d70b8', '#b9b0e6']);
  F.ramp('steel', ['#14142a', '#23244a', '#3a3d70', '#5b629c', '#8790c6', '#b9c2e8', '#eef2ff']);
  F.ramp('gold', ['#3a180c', '#6b3511', '#96551a', '#bd7c27', '#dba03c', '#efc25d', '#fbe08d', '#fff4c8']);
  F.ramp('cloth', ['#120616', '#220a29', '#381042', '#541a5e', '#74287b', '#984197', '#c06eb6']);
  F.ramp('lining', ['#1a0408', '#36080e', '#5e1014', '#8f1f1a', '#c03f20', '#e56e2e', '#fba657']);
  F.ramp('ivory', ['#2c1c22', '#58413f', '#8a725f', '#b59d80', '#d6c29f', '#ece0c2', '#fbf6e6']);
  F.ramp('mail', ['#0b0b14', '#151624', '#222438', '#343852', '#50567a', '#767ea6', '#a9b1d3']);
  F.ramp('leather', ['#140b0c', '#26151a', '#3f2427', '#5e3834', '#835345', '#ab775b']);
  F.ramp('glow', ['#5e0f02', '#a82802', '#e65206', '#ff7d12', '#ffa92e', '#ffd160', '#fff0b4']);
  F.ramp('black', ['#010103', '#04040a', '#090912', '#11101d', '#1d1a2e']);

  F.mat('plate', { ramp: 'void', painter: 'plate', metal: .72, rough: .38, base: .4, noise: .09 });
  F.mat('plateD', { ramp: 'void', painter: 'plate', metal: .7, rough: .5, base: .27, noise: .08 });
  F.mat('blade', { ramp: 'steel', painter: 'plate', metal: .85, rough: .3, base: .27, noise: .07, scratch: .5 });
  F.mat('edge', { ramp: 'steel', painter: 'gilt', metal: .95, rough: .2, base: .62, noise: .04 });
  F.mat('gold', { ramp: 'gold', painter: 'gilt', metal: .95, rough: .3, base: .54, noise: .05 });
  F.mat('goldD', { ramp: 'gold', painter: 'gilt', metal: .92, rough: .42, base: .42, noise: .06 });
  F.mat('cloth', { ramp: 'cloth', painter: 'cloth', rough: .92, base: .46, noise: .1, fade: -.2, fadeFrom: 30, fadeTo: 4 });
  F.mat('lining', { ramp: 'lining', painter: 'cloth', rough: .95, base: .36, noise: .1, fade: .34, fadeFrom: 22, fadeTo: 3 });
  F.mat('ivory', { ramp: 'ivory', painter: 'carved', rough: .46, base: .66, noise: .05 });
  F.mat('bone', { ramp: 'ivory', painter: 'carved', rough: .55, base: .5, noise: .12 });
  F.mat('mail', { ramp: 'mail', painter: 'scale', metal: .55, rough: .5, base: .42 });
  F.mat('leather', { ramp: 'leather', painter: 'leather', rough: .8, base: .42 });
  F.mat('grip', { ramp: 'cloth', painter: 'wrap', rough: .8, base: .5 });
  F.mat('glow', { ramp: 'glow', painter: 'glow', base: .5, noise: .08, glow: 1 });
  F.mat('glowHot', { ramp: 'glow', painter: 'glow', base: .68, noise: .06, glow: 1 });
  // Glow has a hierarchy: heart, ember eye and blade light burn (glow/glowHot); halo and spike tips smoulder (ember); gems and inlays are amber glass that barely glows.
  F.mat('ember', { ramp: 'glow', painter: 'glow', base: .52, noise: .08, glow: .42 });
  F.mat('gem', { ramp: 'glow', painter: 'glow', base: .3, noise: .1, glow: .2 });
  F.mat('glowDim', { ramp: 'glow', painter: 'glow', base: .22, noise: .16, glow: .8 });
  F.mat('black', { ramp: 'black', painter: 'flat', rough: .95, base: .3 });

  // ---------------------------------------------------------------- pixel emblems
  const K = {
    g: { mat: 'gold', t: .6 }, G: { mat: 'gold', t: .85, h: .8 }, d: { mat: 'gold', t: .32, h: .2 },
    o: { mat: 'glow', t: .55, e: 1 }, O: { mat: 'glow', t: .9, e: 1 }, r: { mat: 'glow', t: .2, e: .8 }, k: { mat: 'black', t: .2, h: -.6 },
  };
  F.glyph('eclipse', [
    '.........G.........',
    '.........g.........',
    '...G.....g.....G...',
    '....g...ggg...g....',
    '.....g.GGGGG.g.....',
    '......GoOOOoG......',
    '.....GoOkkkOoG.....',
    '...gGoOkkkkkOoGg...',
    '...gGOkkkkkkkOGg...',
    'GgggGOkkkkkkkOGgggG',
    '...gGOkkkkkkkOGg...',
    '...gGoOkkkkkOoGg...',
    '.....GoOkkkOoG.....',
    '......GoOOOoG......',
    '.....g.GGGGG.g.....',
    '....g...ggg...g....',
    '...G.....g.....G...',
    '.........g.........',
    '.........g.........',
    '........ggg........',
    '.........g.........',
    '.........G.........',
  ], K);
  F.glyph('sunS', [
    '....G....',
    '.g..g..g.',
    '..gGGGg..',
    '..GoOoG..',
    'GgGOkOGgG',
    '..GoOoG..',
    '..gGGGg..',
    '.g..g..g.',
    '....G....',
  ], K);
  F.glyph('drip', [
    'g...g...g',
    'gg.ggg.gg',
    '.g..G..g.',
    '....g....',
    '..G.g.G..',
    '..g.g.g..',
    '..ggGgg..',
    '....g....',
    '....G....',
    '....g....',
    '....d....',
  ], K);
  F.glyph('rune1', ['O.O', 'oOo', '.o.', 'oOo', '.o.', '.O.'], K);
  F.glyph('rune2', ['.O.', 'o.o', 'OoO', '..o', '.O.'], K);
  F.glyph('rune3', ['OO.', '.oO', '.o.', 'Oo.', '.OO'], K);
  F.glyph('filigree', ['G...g...G', '.g.g.g.g.', '..G.G.G..', '.g.g.g.g.', 'G...g...G'], K);

  // ---------------------------------------------------------------- skeleton
  const B = F.bone;
  B('root', null, [0, 0, 0]);
  B('hips', 'root', [0, 24, 0]);
  B('spine', 'hips', [0, 26.5, 0]);
  B('chest', 'spine', [0, 31, 0]);
  B('neck', 'chest', [0, 42, .5]);
  B('head', 'neck', [0, 44, .5]);
  B('crown', 'head', [0, 52, .5]);
  B('mask_shards', 'head', [-3, 51, -5.5]);
  B('core', 'chest', [0, 35.6, -2.4], [0, 0, 0], { ao: 'core' });
  B('corona', 'core', [0, 35.6, -2.4], [0, 0, 0], { ao: 'core' });
  B('halo', 'chest', [0, 48, 10], [0, 0, 0], { ao: 'halo' });
  B('halo_rays', 'halo', [0, 48, 10.6], [0, 0, 0], { ao: 'halo' });
  B('halo_shards', 'halo', [0, 48, 10.6], [0, 0, 0], { ao: 'halo' });

  // ================================================================ HIPS / WAIST
  F.box('hips', 'pelvis', [-5.6, 21, -3.4], [5.6, 25, 3.6], 'mail');
  F.box('hips', 'groin', [-2.6, 19.5, -3], [2.6, 22, 3], 'mail');
  F.box('hips', 'belt', [-6.6, 23.6, -4.3], [6.6, 26.2, 4.5], 'leather', { trim: { t: 1, b: 1, mat: 'gold' } });
  F.box('hips', 'belt_plate', [-4, 22.9, -5.2], [4, 26.8, -4], 'plate', { trim: 1 });
  F.cbox('hips', 'buckle_disc', [0, 24.9, -5.6], [4.4, 4.4, 1], 'gold');
  F.cbox('hips', 'buckle_diamond', [0, 24.9, -5.75], [4.2, 4.2, .8], 'goldD', { rot: [0, 0, 45] });
  F.cbox('hips', 'buckle_eye', [0, 24.9, -6.25], [2, 2, .6], 'gem');
  F.cbox('hips', 'buckle_pupil', [0, 24.9, -6.5], [1, 1, .5], 'black');
  F.both(({ box, s }) => {
    box('hips', 'belt_stud', [4.6, 24, -4.9], [6, 25.8, -4.2], 'gold');
    box('hips', 'pouch', [4.4, 21.6, 3.2], [6.9, 24, 5], 'leather', { trim: { t: 1, faces: ['south', 'east', 'west', 'up'] } });
  });
  F.box('hips', 'back_plate_low', [-3.6, 20.4, 3.4], [3.6, 24, 4.8], 'plate', { trim: { b: 1 } });

  // tassets (hip armour)
  F.both(({ bone, box }) => {
    bone('tasset', 'hips', [6.4, 25, 0], [0, 0, 16]);
    box('tasset_$', 'tasset_a', [5.6, 20.8, -4], [7.4, 25.6, 4.2], 'plate', { trim: { b: 1 } });
    box('tasset_$', 'tasset_b', [6.2, 17.2, -4.7], [8.2, 21.8, 4.9], 'plate', { trim: { b: 1 } });
    box('tasset_$', 'tasset_c', [7, 14.6, -3.6], [8.8, 18, 3.8], 'plate', { trim: { b: 1 } });
    box('tasset_$', 'tasset_boss', [7.2, 21.9, -1.4], [8.4, 24.7, 1.6], 'gold');
    box('tasset_$', 'tasset_gem', [8.2, 22.6, -.7], [8.8, 24, .9], 'gem');
    box('tasset_$', 'tasset_front', [3.3, 19.6, -5.3], [6.8, 24.6, -3.9], 'plate', { trim: { b: 1 }, rot: [-7, 0, -4], origin: [5, 24, -4] });
    box('tasset_$', 'tasset_front_b', [3.8, 16.6, -5.9], [7.2, 20.2, -4.6], 'plate', { trim: { b: 1 }, rot: [-10, 0, -4], origin: [5, 20, -4.6] });
    box('tasset_$', 'tasset_rear', [3.2, 17.6, 3.7], [6.9, 24.4, 5.4], 'plate', { trim: { b: 1 }, rot: [7, 0, -4], origin: [5, 24, 4] });
  });

  // waist: layered abdominal plates over mail
  F.box('spine', 'waist', [-5, 25.6, -3.1], [5, 31, 3.3], 'mail');
  F.box('spine', 'ab_low', [-4.6, 26.4, -4.1], [4.6, 28.2, -2.8], 'plate', { trim: { b: 1 } });
  F.box('spine', 'ab_mid', [-5, 28, -4.4], [5, 29.8, -3], 'plate', { trim: { b: 1 } });
  F.box('spine', 'ab_ridge', [-.8, 26.6, -4.9], [.8, 30.4, -4], 'gold');
  F.both(({ box }) => { box('spine', 'waist_side', [4.6, 26.6, -2.6], [5.9, 30.4, 2.8], 'plateD', { trim: { t: 1 } }); });
  F.box('spine', 'spine_ridge', [-1.4, 25.8, 3.1], [1.4, 31, 4.4], 'plateD', { trim: { l: 1, r: 1, faces: ['south'] } });

  // ================================================================ CHEST - an open reliquary around the black sun
  F.box('chest', 'back', [-8, 30.4, .8], [8, 42, 5], 'plate');
  F.both(({ box }) => {
    box('chest', 'flank', [4.7, 30.8, -4], [8, 41.6, 1], 'plate');
    box('chest', 'flank_mail', [7.6, 31.4, -2.8], [8.7, 38, 3.4], 'mail');
  });
  F.box('chest', 'sternum_top', [-5, 39.6, -4.2], [5, 42, 1], 'plate');
  F.box('chest', 'sternum_low', [-5, 30.2, -4.2], [5, 32, 1], 'plate');
  // furnace walls: burning behind the disc, falling to deep red at the rim
  const furnace = p => { const dx = p.pos[0], dy = p.pos[1] - 35.7; const d = Math.hypot(dx, dy); const q = 1 - F.util.clamp((d - 2.4) / 3.2); const ray = .1 * Math.cos(Math.atan2(dy, dx) * 10); if (p.k === 'north') { p.useMat(p.c, 'glow', .04 + (q + ray) * .72 + (p.hash(3) - .5) * .07); p.c.e = .35 + q * .65; } };
  F.box('chest', 'furnace_back', [-4.7, 32, .3], [4.7, 39.6, .9], 'glowDim', { paint: furnace });
  F.both(({ box }) => { box('chest', 'furnace_side', [4.45, 32, -4], [4.75, 39.6, .4], 'glowDim', { tone: -.2 }); });
  F.box('chest', 'furnace_top', [-4.7, 39.4, -4], [4.7, 39.65, .4], 'glowDim', { tone: -.18 });
  F.box('chest', 'furnace_floor', [-4.7, 31.95, -4], [4.7, 32.2, .4], 'glowDim', { tone: -.05 });

  F.both(({ bone, box }) => {
    // pectorals, two overlapping leaves
    box('chest', 'pec', [2.2, 38.6, -6], [8.6, 42.6, -3.6], 'plate', { trim: { b: 1, t: 1 }, rot: [-7, -6, 4], origin: [5, 41, -4.5] });
    box('chest', 'pec_low', [5, 34.4, -5.9], [9, 39.2, -3.2], 'plate', { trim: { b: 1 }, rot: [-3, -9, 0], origin: [7, 37, -4] });
    box('chest', 'pec_rib', [5.2, 31, -5.4], [8.7, 34.8, -3], 'plate', { trim: { b: 1 }, rot: [2, -9, 0], origin: [7, 33, -4] });
    box('chest', 'pec_stud', [6.6, 39.9, -7], [7.8, 41.1, -6], 'gold', { rot: [0, 0, 45] });
    box('chest', 'pec_rune', [6.4, 35.4, -6.35], [7.6, 38.2, -5.8], 'gem', { rot: [-3, -9, 0], origin: [7, 37, -4] });
    // reliquary frame
    box('chest', 'frame', [4.1, 31.6, -5.1], [5.2, 40, -4], 'gold');
    // cage doors: hinged ivory ribs
    bone('cage', 'chest', [4.7, 35.6, -4.9]);
    // two ribs a side, bowed around the sun so the disc stays visible between them
    [[38.3, 1], [33, -1]].forEach(([y, d], i) => {
      box('cage_$', 'rib_a' + i, [2.9, y - .55, -6.3], [5.3, y + .55, -5], 'bone', { rot: [0, 0, -9 * d], origin: [5, y, -5.5] });
      box('cage_$', 'rib_b' + i, [1.1, y - .5 + .35 * d, -6.9], [3.3, y + .5 + .35 * d, -5.7], 'bone', { rot: [0, 0, -4 * d], origin: [3, y, -6] });
      box('cage_$', 'rib_tip' + i, [.35, y - .4 + .45 * d, -7.1], [1.5, y + .4 + .45 * d, -6.1], 'gold');
      box('cage_$', 'rib_hinge' + i, [4.4, y - .85, -6], [5.7, y + .85, -4.7], 'gold');
    });
    box('cage_$', 'rib_mid', [3.7, 35.1, -6], [5.3, 36.1, -4.9], 'bone');
    box('cage_$', 'rib_mid_tip', [3, 35.25, -6.1], [3.9, 35.95, -5.3], 'gold');
    // gorget wings
    box('chest', 'collar_side', [4.2, 41.4, -3], [6, 45.4, 4.2], 'plate', { trim: { t: 1 }, rot: [0, 0, -13], origin: [5, 42, 0] });
    box('chest', 'collar_front', [1, 41.2, -5.1], [5.4, 43.8, -3.6], 'plate', { trim: { t: 1 }, rot: [-10, 12, 9], origin: [3, 42, -4] });
    // back
    box('chest', 'scapula', [1.6, 33.6, 4.6], [7.4, 41, 6], 'plate', { trim: { b: 1, l: 1, r: 1 }, rot: [5, 0, 0], origin: [4, 41, 5] });
    box('chest', 'mantle', [0, 40.6, 4.8], [9.2, 43.4, 7.4], 'gold', { rot: [0, 0, -5], origin: [0, 42, 6], paint: p => { if (p.k === 'south' && (p.x % 5 === 2) && p.y > 1 && p.y < p.h - 1) p.c.t -= .28; } });
    box('chest', 'mantle_clasp', [6.4, 40.4, 6.9], [9.4, 43.4, 8.1], 'gold', { rot: [0, 0, 45] });
    box('chest', 'mantle_gem', [7.2, 41.2, 7.7], [8.6, 42.6, 8.5], 'gem', { rot: [0, 0, 45] });
  });
  F.box('chest', 'collar_back', [-5.4, 41.6, 3.6], [5.4, 48.2, 5], 'plate', { trim: { t: 1, l: 1, r: 1 }, rot: [12, 0, 0], origin: [0, 42, 4.4] });
  F.box('chest', 'throat', [-2.4, 40.6, -5.7], [2.4, 42.6, -3.8], 'gold');
  F.cbox('chest', 'throat_gem', [0, 41.5, -5.9], [1.7, 1.7, 1], 'ember', { rot: [0, 0, 45] });
  F.box('chest', 'keystone', [-1.3, 30, -5.4], [1.3, 32.4, -4], 'gold');

  // the swallowed sun
  const C0 = [0, 35.7, -2.9];
  F.cbox('core', 'core_x', C0, [5.6, 3.2, 3], 'black');
  F.cbox('core', 'core_y', C0, [3.2, 5.6, 3], 'black');
  F.cbox('core', 'core_z', C0, [4.5, 4.5, 3.6], 'black');
  F.cbox('core', 'core_f', C0, [2.8, 2.8, 4.4], 'black');
  for (let i = 0; i < 10; i++) {
    const a = i * 36, r = 3.5; const l = i % 2 ? 1.7 : .9;
    F.cbox('corona', 'corona_' + i, [Math.sin(a * D2R) * r, 35.7 + Math.cos(a * D2R) * r, -2], [.8, l, .7], i % 2 ? 'glowHot' : 'glow', { rot: [0, 0, -a] });
  }

  // ================================================================ HEAD - cracked ivory sun-mask in a dark helm
  F.box('neck', 'neck', [-2.4, 41, -2], [2.4, 45, 3], 'mail');
  const H = (n, a, b, m, o) => F.box('head', n, a, b, m, o);
  H('helm', [-4.6, 43.9, -3.2], [4.6, 52.6, 5.2], 'plate');
  H('helm_top', [-3.7, 52, -3], [3.7, 53.8, 4.4], 'plate', { trim: { cap: 0, b: 0 } });
  H('helm_crest', [-.8, 52.4, -3.4], [.8, 55, 5.4], 'gold');
  H('helm_crest_b', [-.8, 45.5, 5], [.8, 54, 6.2], 'gold');
  H('helm_nape', [-4.9, 42.6, 2.4], [4.9, 45.6, 6], 'plate', { trim: { b: 1 }, rot: [10, 0, 0], origin: [0, 45, 4] });
  F.both(({ box }) => {
    box('head', 'cheekguard', [4.1, 42.9, -4.6], [5.3, 50.4, 1.6], 'plate', { trim: { b: 1, r: 1, l: 1 } });
    box('head', 'ear_disc', [5, 46.2, -1.4], [5.9, 49.6, 2], 'gold');
    box('head', 'ear_gem', [5.6, 47.1, -.5], [6.2, 48.7, 1.1], 'gem');
    box('head', 'hanger', [4.6, 40.6, -3.4], [5.3, 43.4, -2.4], 'gold');
  });
  H('void_face', [-4, 43.8, -4.2], [4, 52, -3.1], 'black');
  const tear = p => { if (p.k !== 'north') return; const u = p.pos[0]; if (Math.abs(u - 2.3) < .3) p.useMat(p.c, 'gold', .62 + (p.hash(2) - .5) * .1, -.4); };
  const cracked = p => { const v = Math.abs(p.noise(.34, 3) - .5); if ((p.k === 'north' || p.k === 'west') && v < .03) { p.useMat(p.c, 'glow', .42 + p.hash(1) * .2); p.c.h = -1; p.c.e = .9; } };
  // right half (+X): whole and serene
  H('mask_brow_r', [-.2, 49.7, -5.4], [4.3, 52.2, -3.6], 'ivory', { tone: -.05 });
  H('mask_ridge_r', [.7, 48.7, -6.1], [4.5, 49.8, -4.2], 'ivory', { rot: [0, 0, 9], origin: [.7, 49.2, -5], tone: .08 });
  H('mask_temple_r', [3.7, 46, -5.1], [4.4, 49.6, -3.4], 'ivory');
  H('mask_cheek_r', [.6, 43.7, -5.3], [4.3, 46.8, -3.6], 'ivory', { tone: -.12, paint: tear });
  H('mask_cheekbone_r', [1.1, 46, -5.8], [4.4, 46.9, -4.6], 'ivory', { rot: [0, 0, 7], origin: [2.5, 46.5, -5], paint: tear });
  H('eye_r', [1.5, 47.35, -4.6], [3.4, 48.15, -4.1], 'glowHot', { rot: [0, 0, 8] });
  // nose, mouth, chin
  H('mask_nose', [-.6, 45.8, -6.3], [.6, 49.7, -4.2], 'ivory', { tone: .06 });
  H('mask_nose_tip', [-.9, 45.4, -6.5], [.9, 46.2, -5.2], 'ivory', { tone: -.04 });
  H('mask_lip', [-1.6, 44.4, -5.65], [1.6, 45, -4.6], 'ivory', { tone: -.12 });
  H('mask_mouth', [-1.7, 43.9, -5.35], [1.7, 44.5, -4.6], 'black');
  H('mask_chin', [-2.3, 42.3, -5.75], [2.3, 43.9, -3.4], 'ivory');
  H('mask_chin_spike', [-.8, 40.8, -6], [.8, 42.7, -4.4], 'gold');
  // left half (-X): broken open, the fire showing through
  H('mask_cheek_l', [-4.3, 43.7, -5.3], [-.6, 45.8, -3.6], 'ivory', { tone: -.12, paint: cracked });
  H('mask_cheek_l2', [-2.4, 45.6, -5.3], [-.6, 46.7, -3.6], 'ivory', { paint: cracked });
  H('mask_brow_l', [-1.9, 50, -5.4], [-.1, 52.2, -3.6], 'ivory', { paint: cracked });
  H('mask_ridge_l', [-1.7, 48.9, -6], [-.5, 50.2, -4.2], 'ivory', { rot: [0, 0, -9], origin: [-.7, 49.2, -5] });
  const socket = p => { if (p.k !== 'north') return; const d = Math.hypot((p.pos[0] + 2.7) * 1.1, p.pos[1] - 48); const q = 1 - F.util.clamp((d - .6) / 3.2); if (q > .12) { p.useMat(p.c, 'glow', q * .55 + (p.hash(1) - .5) * .12 - .05); p.c.e = q; } };
  H('ember_socket', [-4.1, 45.9, -4.45], [-.8, 51.9, -3.9], 'black', { paint: socket });
  H('ember_eye', [-3.6, 47.2, -4.9], [-1.7, 48.7, -4.2], 'glowHot', { rot: [0, 0, -8] });
  H('ember_flare', [-4.1, 48.5, -4.7], [-3.1, 50.2, -4.1], 'glow');
  // fragments that never fell
  const S = (n, c, s, r) => F.cbox('mask_shards', n, c, s, 'ivory', { rot: r });
  S('shard_a', [-3.2, 51.7, -5.7], [1.9, 1.5, .9], [8, 12, 22]);
  S('shard_b', [-4.9, 49.9, -5.5], [1.2, 2, .9], [-8, 18, -16]);
  S('shard_c', [-5.6, 52.8, -5.2], [1.1, 1.1, .8], [20, 0, 40]);
  S('shard_d', [-4.3, 54.6, -5], [.8, .8, .7], [0, 30, 15]);

  // crown: gold circlet + crescent horns
  F.box('crown', 'circlet', [-5, 51.6, -5.6], [5, 53.1, 5.6], 'gold', { paint: p => { if (p.k !== 'up' && p.k !== 'down' && p.x % 4 === 1 && p.y === 1) p.c.t -= .3; } });
  F.box('crown', 'circlet_peak', [-1.5, 52, -6.4], [1.5, 55.2, -5], 'gold');
  F.box('crown', 'circlet_peak2', [-.7, 54.6, -6.2], [.7, 57.4, -5.2], 'gold');
  F.cbox('crown', 'crown_gem', [0, 53.6, -6.6], [1.7, 1.7, .8], 'ember', { rot: [0, 0, 45] });
  F.both(({ box }) => {
    // crescent: segments along an arc, tapering to a gold tip
    const C = [0, 59.4], Rr = 9.2, N = 9;
    for (let i = 0; i < N; i++) {
      const a = 34 + i * 11.6, th = 3.3 - i * .29, dep = 3 - i * .23, seg = 2.5;
      const x = Math.sin(a * D2R) * Rr, y = C[1] - Math.cos(a * D2R) * Rr;
      const m = i >= 7 ? 'gold' : (i === 0 || i === 3) ? 'gold' : 'plate';
      box('crown', 'horn_' + i, [x - seg / 2, y - th / 2, .2 - dep / 2], [x + seg / 2, y + th / 2, .2 + dep / 2], m, { rot: [0, 0, a], tone: m === 'plate' ? .06 : 0 });
      if (m === 'plate' && i < 7) box('crown', 'horn_vein_' + i, [x - seg / 2 + .3, y - .28, .2 - dep / 2 - .2], [x + seg / 2 - .3, y + .28, .2 + dep / 2 + .2], 'gem', { rot: [0, 0, a] });
    }
  });

  // ================================================================ PAULDRONS
  F.side(1, ({ bone, box }) => {
    bone('pauldron', 'chest', [8, 41, .4]);
    const L = (n, a, b, r, o = {}) => box('pauldron_$', n, a, b, o.mat || 'plate', Object.assign({ rot: [0, 0, r], origin: [8, 41, 0] }, o));
    L('p1', [7.2, 40.6, -5], [14.8, 45, 5.8], -10, { trim: { b: 1, cap: 1 } });
    L('p1_top', [7.8, 44.6, -3.8], [13.4, 46.4, 4.6], -10, { trim: { b: 1 }, glyph: { name: 'filigree', faces: ['up'] } });
    L('p2', [10.8, 38.4, -5.9], [18.2, 42.6, 6.7], -20, { trim: { b: 1, r: 1, l: 1 } });
    L('p3', [12.8, 35.8, -5.3], [19.6, 40, 6.1], -30, { trim: { b: 1, r: 1, l: 1 } });
    L('p4', [14.6, 33.6, -4.2], [20.2, 37.4, 5], -39, { trim: { b: 1, r: 1, l: 1 } });
    // sun boss on the front face
    L('boss', [9.4, 40.4, -6.4], [13.2, 44.2, -4.8], -10, { mat: 'gold' });
    box('pauldron_$', 'boss_b', [9.6, 39.3, -6.2], [13, 42.7, -5], 'goldD', { rot: [0, 0, 35], origin: [11.3, 41, -5.6] });
    L('boss_eye', [10.4, 41.4, -6.9], [12.2, 43.2, -6.2], -10, { mat: 'gem' });
    // five solar spikes fanning along the crest
    [[9.4, -3.2, 14, 5.4, 6], [10.6, .4, 6, 8.2, 12], [9.4, 4, -8, 5.4, 6]].forEach(([x, z, rx, len, w], i) => {
      const o = { rot: [-rx, 0, -24], origin: [x, 45.5, z] };
      box('pauldron_$', 'spike_a' + i, [x - 1.3, 45, z - 1.2], [x + 1.3, 45 + len * .45, z + 1.2], 'gold', o);
      box('pauldron_$', 'spike_b' + i, [x - .9, 45 + len * .4, z - .85], [x + .9, 45 + len * .8, z + .85], 'gold', o);
      box('pauldron_$', 'spike_c' + i, [x - .5, 45 + len * .75, z - .5], [x + .5, 45 + len * 1.12, z + .5], 'ember', o);
    });
    const o2 = { rot: [0, 0, -52], origin: [16, 42.4, .4] };
    box('pauldron_$', 'spike_side_a', [14.9, 42, -.7], [17.1, 45, 1.5], 'gold', o2);
    box('pauldron_$', 'spike_side_b', [15.3, 44.8, -.3], [16.7, 47.6, 1.1], 'gold', o2);
    box('pauldron_$', 'spike_side_c', [15.6, 47.4, 0], [16.4, 49, .8], 'gem', o2);
  });
  F.side(-1, ({ bone, box }) => {
    bone('pauldron', 'chest', [8, 41, .4]);
    const L = (n, a, b, r, o = {}) => box('pauldron_$', n, a, b, o.mat || 'plate', Object.assign({ rot: [0, 0, r], origin: [8, 41, 0] }, o));
    L('p1', [7.2, 40.4, -4.4], [13.8, 44, 5.2], -12, { trim: { b: 1, cap: 1 } });
    L('p2', [10.4, 37.8, -5.1], [16, 41.6, 5.9], -24, { trim: { b: 1, r: 1, l: 1 } });
    L('p3', [12, 35, -4.4], [16.8, 38.8, 5.2], -36, { trim: { b: 1, r: 1, l: 1 } });
    // crescent blade guarding the neck
    for (let i = 0; i < 6; i++) {
      const a = -38 + i * 19, R = 6, x = 9.8 + Math.sin(a * D2R) * R, y = 42.6 + Math.cos(a * D2R) * R * .82;
      const th = [1.1, 1.7, 2.2, 2.2, 1.7, 1.1][i];
      box('pauldron_$', 'crescent_' + i, [x - 1.35, y - th / 2, -.5], [x + 1.35, y + th / 2, 1.3], i === 0 || i === 5 ? 'gold' : 'plate', { rot: [0, 0, -a], trim: i > 0 && i < 5 ? { t: 1 } : undefined });
    }
    box('pauldron_$', 'crescent_core', [9, 44, -.1], [10.6, 45.6, .9], 'gem', { rot: [0, 0, 45] });
    L('boss', [9, 40.4, -5.6], [11.8, 43.2, -4.2], -12, { mat: 'gold' });
    L('boss_eye', [9.7, 41.1, -6], [11.1, 42.5, -5.4], -12, { mat: 'gem' });
  });

  // ================================================================ ARMS (hang straight in local space, bone rest = A-pose)
  F.both(({ bone, box, s }) => {
    bone('upperarm', 'chest', [9.6, 39.6, .3], [0, 0, 38]);
    bone('forearm', 'upperarm_$', [10.6, 29.6, .3]);
    bone('hand', 'forearm_$', [10.6, 19.6, .3]);
    box('upperarm_$', 'arm', [8.5, 28.8, -2], [12.7, 40.6, 2.6], 'mail');
    box('upperarm_$', 'arm_band', [8.1, 31.6, -2.5], [13.2, 35.2, 3.1], 'plate', { trim: { t: 1, b: 1 } });
    box('upperarm_$', 'arm_band_plate', [12.7, 30.6, -1.8], [13.9, 36.4, 2.4], 'plate', { trim: { b: 1, faces: ['east', 'west'] } });
    // elbow
    box('forearm_$', 'elbow', [8.2, 27.8, -2.5], [13, 31, 3.1], 'plate', { trim: { t: 1 } });
    box('forearm_$', 'elbow_spike', [9.4, 28.3, 2.8], [11.8, 30.7, 4.6], 'gold');
    box('forearm_$', 'elbow_spike2', [10, 28.9, 4.4], [11.2, 30.1, 6.4], 'gold');
    box('forearm_$', 'forearm', [8.7, 20.4, -1.8], [12.5, 28.4, 2.4], 'mail');
    // vambrace: flares toward the elbow
    box('forearm_$', 'vam_up', [8, 24.4, -2.7], [13.4, 28, 3.3], 'plate', { trim: { t: 1 } });
    box('forearm_$', 'vam_low', [8.3, 20.6, -2.3], [13, 24.8, 2.9], 'plate', { trim: { b: 1 } });
    box('forearm_$', 'vam_slit', [9.9, 21.6, -2.95], [11.1, 27, -2.2], 'gem');
    box('forearm_$', 'fin_a', [13, 21.4, -1.6], [14.4, 28.6, 2.2], 'plate', { trim: { b: 1, faces: ['east', 'west'] } });
    box('forearm_$', 'fin_b', [14, 24, -1], [15.3, 30.8, 1.6], 'gold');
    box('forearm_$', 'fin_c', [14.5, 28.6, -.6], [15.5, 33.2, 1.2], 'gold', { rot: [0, 0, -7], origin: [14.8, 29, 0] });
    box('forearm_$', 'fin_gem', [14.1, 22.2, -.4], [14.8, 24.2, 1], 'gem');
    box('forearm_$', 'cuff', [8.1, 19.8, -2.5], [13.1, 21.2, 3.1], 'gold');
    // hand
    box('hand_$', 'palm', [8.7, 16.4, -2.1], [12.6, 20, 2.5], 'leather');
    box('hand_$', 'hand_plate', [12, 16.2, -2.3], [13.2, 20.2, 2.7], 'plate', { trim: { b: 1 } });
    if (s > 0) {
      // closed fist around a hilt running front-to-back
      for (let i = 0; i < 4; i++) {
        const z = -2.2 + i * 1.22;
        box('hand_$', 'knuckle' + i, [10.9, 14.3, z], [13, 16.8, z + 1.08], 'plate');
        box('hand_$', 'finger' + i, [8.9, 13.7, z + .05], [11.4, 15.2, z + 1.03], 'plate', { tone: .05 });
        box('hand_$', 'fingertip' + i, [8.2, 14.2, z + .1], [9.4, 16.4, z + .98], 'gold');
      }
      box('hand_$', 'thumb', [8, 15.2, -3], [9.6, 18.4, -1.6], 'plate');
    } else {
      bone('fingers', 'hand_$', [10.9, 16.6, .3]);
      bone('fingertips', 'fingers_$', [11, 14.4, .3]);
      bone('thumb', 'hand_$', [9.4, 18.2, -1.8]);
      for (let i = 0; i < 4; i++) {
        const z = -2.2 + i * 1.22, l = [.2, 0, .1, .6][i];
        box('fingers_$', 'knuckle' + i, [10.2, 14, z], [12.4, 16.9, z + 1.06], 'plate');
        box('fingertips_$', 'finger' + i, [10.3, 12 + l, z + .05], [12, 14.4, z + 1.01], 'plate', { tone: .06 });
        box('fingertips_$', 'claw' + i, [10.5, 10.4 + l, z + .2], [11.5, 12.3 + l, z + .86], 'gold');
      }
      box('thumb_$', 'thumb_a', [8.4, 15.6, -3], [10.2, 18.4, -1.5], 'plate');
      box('thumb_$', 'thumb_claw', [8.6, 13.8, -2.8], [9.8, 15.9, -1.7], 'gold');
    }
  });

  // ================================================================ LEGS - planted wide, armour mass concentrated below the knee
  F.both(({ bone, box }) => {
    bone('thigh', 'hips', [4.3, 22.4, 0], [0, 0, 7]);
    bone('shin', 'thigh_$', [4.3, 13, 0], [0, 0, -3]);
    bone('foot', 'shin_$', [4.3, 3.2, .3], [0, 0, -4]);
    box('thigh_$', 'thigh', [1.6, 12, -2.8], [7, 23, 3], 'mail');
    box('thigh_$', 'cuisse', [1.2, 14.4, -3.8], [7.4, 20.4, -1.8], 'plate', { trim: { b: 1 } });
    box('thigh_$', 'cuisse_side', [6.6, 14.2, -2.6], [7.9, 20, 2.8], 'plate', { trim: { b: 1 } });
    box('thigh_$', 'cuisse_ridge', [3.7, 14.8, -4.4], [4.9, 20.6, -3.5], 'gold');
    box('shin_$', 'knee_joint', [1.7, 10.8, -2.6], [6.9, 14.2, 2.8], 'mail');
    box('shin_$', 'knee', [1, 11, -4.8], [7.6, 15, -1.8], 'plate', { trim: { b: 1 } });
    box('shin_$', 'knee_sun', [2.8, 11.6, -5.8], [5.8, 14.6, -4.6], 'gold', { rot: [0, 0, 45] });
    box('shin_$', 'knee_gem', [3.6, 12.4, -6.2], [5, 13.8, -5.5], 'gem', { rot: [0, 0, 45] });
    [[-2.1, 18], [0, 0], [2.1, -18]].forEach(([dx, r], i) => {
      const l = i === 1 ? 4.6 : 3.2;
      box('shin_$', 'knee_ray' + i, [4.3 + dx - .6, 14.4, -4.9], [4.3 + dx + .6, 14.4 + l, -3.7], 'gold', { rot: [-4, 0, r], origin: [4.3 + dx, 14.4, -4.3] });
    });
    box('shin_$', 'shin', [1.7, 2.6, -2.4], [6.9, 12, 3], 'mail');
    box('shin_$', 'greave', [.9, 6.6, -4], [7.7, 11.2, 0], 'plate', { trim: { t: 1 } });
    box('shin_$', 'greave_low', [1.2, 2.8, -3.7], [7.4, 7, 0], 'plate', { trim: { b: 1 } });
    box('shin_$', 'greave_ridge', [3.5, 3, -4.8], [5.1, 10.8, -3.6], 'gold');
    box('shin_$', 'greave_slit_a', [1.9, 4.4, -4.25], [2.6, 9.8, -3.6], 'gem');
    box('shin_$', 'greave_slit_b', [6, 4.4, -4.25], [6.7, 9.8, -3.6], 'gem');
    box('shin_$', 'calf', [1.1, 4.2, .4], [7.5, 11.8, 4.4], 'plate', { trim: { b: 1, t: 1 } });
    box('shin_$', 'greave_wing', [7.3, 6.4, -2], [8.7, 13, 2.6], 'plate', { trim: { t: 1, faces: ['east', 'west'] }, rot: [0, 0, -5], origin: [7.5, 6.4, 0] });
    box('shin_$', 'greave_wing_b', [8, 11.6, -1.2], [9, 15.4, 1.6], 'gold', { rot: [0, 0, -9], origin: [8.4, 11.6, 0] });
    box('shin_$', 'calf_fin', [3.7, 6, 4], [4.9, 13.4, 5.8], 'gold', { rot: [-6, 0, 0], origin: [4.3, 6, 4] });
    box('foot_$', 'ankle', [.9, 1.6, -3.2], [7.7, 4.8, 4], 'plate', { trim: { t: 1 } });
    box('foot_$', 'sole', [.6, 0, -7], [8, 1.4, 4.4], 'plateD', { trim: { b: 1, faces: ['north', 'south', 'east', 'west'] } });
    box('foot_$', 'foot_mid', [1.1, 1.2, -5.8], [7.5, 3.8, -2.4], 'plate', { trim: { b: 1 } });
    box('foot_$', 'foot_toe', [1.6, 1.1, -8.2], [7, 2.8, -5], 'plate', { trim: { b: 1 } });
    box('foot_$', 'toe_spike', [3, .6, -10], [5.6, 2.3, -7.6], 'gold');
    box('foot_$', 'toe_spike2', [3.7, 1.1, -11.6], [4.9, 2.5, -9.6], 'gold');
    box('foot_$', 'spur', [3.5, 2.2, 3.8], [5.1, 3.8, 6.2], 'gold');
  });

  // ================================================================ CLOTH - tabard, side cloths, five-strip cape
  const hem = (lvl) => p => { // burning hem on lower pixels
    if (p.k === 'up' || p.k === 'down') return;
    const d = p.pos[1] - lvl; const j = p.noise(.55, 8) * 3.2 + p.hash(1) * .8;
    if (d < .5 + j * .22) p.useMat(p.c, 'glow', .3 + p.hash(3) * .28); else if (d < 1.2 + j * .4) { p.useMat(p.c, 'glow', .06 + p.hash(4) * .12); p.c.e = .55; } else if (d < 3.4 + j * .6) p.c.t -= .3; else if (d < 8 && p.hash(5) < .035) { p.useMat(p.c, 'glow', .2); p.c.e = .7; }
  };
  const border = p => { if ((p.k === 'north' || p.k === 'south') && (p.x === 0 || p.x === p.w - 1)) p.useMat(p.c, 'gold', .5 + ((p.y % 4) === 0 ? .25 : 0) + (p.hash(4) - .5) * .1, .5); if ((p.k === 'north' || p.k === 'south') && (p.x === 1 || p.x === p.w - 2)) p.c.t -= .14; };
  const all = (...f) => p => f.forEach(q => q(p));

  B('tabard_1', 'hips', [0, 23.4, -4.7], [0, 0, 0], { ao: 'cloth' });
  B('tabard_2', 'tabard_1', [0, 17.4, -4.9], [0, 0, 0], { ao: 'cloth' });
  B('tabard_3', 'tabard_2', [0, 11.4, -4.9], [0, 0, 0], { ao: 'cloth' });
  const tcl = { shared: 'tabard' }; F.mat('tcloth', Object.assign({}, F.mats.cloth, tcl));
  F.box('tabard_1', 'tab_1', [-2.8, 17, -5.3], [2.8, 23.6, -4.5], 'tcloth', { paint: border, glyph: { name: 'drip', faces: ['north'], dy: 1 } });
  F.box('tabard_2', 'tab_2', [-2.9, 11, -5.35], [2.9, 17.5, -4.55], 'tcloth', { paint: border, glyph: { name: 'sunS', faces: ['north'] } });
  F.box('tabard_3', 'tab_3a', [-3.1, 6.6, -5.3], [-1, 11.5, -4.5], 'tcloth', { paint: hem(6.6) });
  F.box('tabard_3', 'tab_3b', [-1.05, 4, -5.4], [1.05, 11.5, -4.6], 'tcloth', { paint: hem(4), glyph: { name: 'rune1', faces: ['north'], dy: -3 } });
  F.box('tabard_3', 'tab_3c', [1, 5.6, -5.3], [3.1, 11.5, -4.5], 'tcloth', { paint: hem(5.6) });
  F.box('tabard_1', 'tab_bar', [-3.4, 22.6, -5.7], [3.4, 23.8, -4.4], 'gold');

  F.both(({ bone, box }) => {
    bone('sash1', 'hips', [5.4, 23, 2.8], [0, 0, 6], { ao: 'cloth' });
    bone('sash2', 'sash1_$', [5.6, 14.6, 2.8], [0, 0, 0], { ao: 'cloth' });
    box('sash1_$', 'sash_a', [4, 14.2, 2.4], [7.4, 23, 3.2], 'cloth', { paint: border });
    box('sash2_$', 'sash_b', [4.1, 8.6, 2.5], [5.8, 14.8, 3.2], 'cloth', { paint: hem(8.6) });
    box('sash2_$', 'sash_c', [5.7, 6.6, 2.45], [7.3, 14.8, 3.15], 'cloth', { paint: hem(6.6) });
  });

  // cape: 5 columns x 5 rows. Outside plum with gold border + eclipse crest, inside ember lining
  const colsX = [-10, -5.1, 0, 5.1, 10], colW = [5.2, 5.2, 5.4, 5.2, 5.2];
  const rowsY = [41.4, 33.6, 25.8, 18, 10.4];
  const ends = [[6.6, 4.4], [4, 5.8], [2.2, 3.6], [5.2, 3.4], [4.8, 7.2]];
  F.mat('capeC', Object.assign({}, F.mats.cloth, { shared: 'cape', fade: -.18, fadeFrom: 40, fadeTo: 5 }));
  const lined = p => { if (p.k === 'north') { p.useMat(p.c, 'lining', 0); const m = F.mats.lining, x = p.pos[0], y = p.pos[1]; p.c.t = .3 + Math.sin(x * 1.4 + Math.sin(y * .15)) * .1 + .3 * F.util.smooth(24, 4, y) + ((p.x + p.y) & 1 ? .03 : -.03) + (p.noise(.3, 2) - .5) * .16; } };
  colsX.forEach((cx, c) => {
    const topK = .74; // gathered at the shoulders, fanning toward the hem
    let parent = 'chest';
    for (let r = 0; r < 5; r++) {
      const kx = topK + (1 - topK) * Math.min(1, r / 2.2 + .15), x = cx * (topK + .06), w = colW[c] * [.84, .98, 1.1, 1.22, 1.34][r];
      const fan = [-9.5, -4.6, 0, 4.6, 9.5][c]; // splay on first segment only
      const y0 = rowsY[r], y1 = r < 4 ? rowsY[r + 1] - .5 : 0, z = 6 + (c % 2 ? .45 : 0) + (c === 2 ? -.1 : 0);
      const name = 'cape_' + c + '_' + r;
      B(name, parent, [x, y0, z], r === 0 ? [-6, 0, fan] : [0, 0, 0], { ao: 'cape' }); parent = name;
      if (r < 4) {
        const sideCol = c === 0 ? 'l' : c === 4 ? 'r' : null;
        const bd = p => { if (p.k !== 'south' && p.k !== 'north') return; const outer = p.k === 'south' ? (sideCol === 'r' ? p.w - 1 - p.x : p.x) : (sideCol === 'r' ? p.x : p.w - 1 - p.x); if (!sideCol) return; if (outer <= 1) p.useMat(p.c, 'gold', .56 - outer * .16 + (p.y % 5 === 0 ? .22 : 0), .5); else if (outer === 2) p.c.t -= .16; };
        F.box(name, 'cape_' + c + r, [x - w / 2, y1, z - .4], [x + w / 2, y0 + (r ? .3 : 0), z + .4], 'capeC', { paint: all(lined, bd), glyph: c === 2 && r === 1 ? undefined : undefined });
      } else {
        const [ea, eb] = ends[c], m = x + (c % 2 ? .4 : -.5);
        F.box(name, 'cape_' + c + r + 'a', [x - w / 2, ea, z - .4], [m, y0 + .3, z + .4], 'capeC', { paint: all(lined, hem(ea)) });
        F.box(name, 'cape_' + c + r + 'b', [m, eb, z - .36], [x + w / 2, y0 + .3, z + .44], 'capeC', { paint: all(lined, hem(eb)) });
      }
    }
  });
  // embroidered crest: painted across columns 1-3 in model space so it reads as one emblem
  const crest = F.glyphs.eclipse;
  F.boxes.filter(b => /^cape_[123][123]$/.test(b.name)).forEach(b => {
    const old = b.opts.paint, cx = 0, cy = 25.6;
    b.opts.paint = p => {
      old(p); if (p.k !== 'south') return;
      const col = +b.name[5], wx = p.pos[0] - 0; // spread columns apart matches their world offset closely enough
      const gx = Math.round((wx - cx) * 1.42 + crest.w / 2 - .5), gy = Math.round((cy - p.pos[1]) * 1.42 + crest.h / 2 - .5);
      const ch = (crest.rows[gy] || '')[gx]; if (!ch || ch === '.') return; const k = crest.key[ch];
      p.useMat(p.c, k.mat, k.t + (p.hash(6) - .5) * .08, k.h ?? .5); if (k.e != null) p.c.e = k.e * .85;
    };
  });

  // ================================================================ HALO - a broken corona behind the head
  const hc = [0, 48], hz = 10;
  const arcBox = (bn, n, a, r, len, th, dep, z, m, o = {}) => F.cbox(bn, n, [Math.sin(a * D2R) * r, hc[1] + Math.cos(a * D2R) * r, z], [len, th, dep], m, Object.assign({ rot: [0, 0, -a] }, o));
  const NSEG = 23;
  for (let i = 0; i < NSEG; i++) {
    const a = -132 + i * (264 / (NSEG - 1)); const edgeT = Math.min(i, NSEG - 1 - i), th = edgeT === 0 ? 1.1 : edgeT === 1 ? 1.8 : 2.5;
    arcBox('halo', 'halo_gold_' + i, a, 12.6, 2.95, th, 1.5, hz, 'gold', { tone: i % 2 ? 0 : -.05, paint: p => { if ((p.k === 'north' || p.k === 'south') && p.w > 4 && p.h > 3 && p.y === 2 && p.x > 0 && p.x < p.w - 1) { p.c.t -= .16; p.c.h = -.6; } } });
    arcBox('halo', 'halo_light_' + i, a, 11, 2.6, .8, .8, hz, 'ember');
    if (edgeT > 1 && i % 4 === 3) arcBox('halo', 'halo_plate_' + i, a, 12.7, 1.5, 3.5, 2, hz, 'plate', { glyph: { name: ['rune1', 'rune2', 'rune3'][(i / 2) % 3 | 0], faces: ['north', 'south'] } });
  }
  for (let i = 0; i < 13; i++) {
    const a = -120 + i * 20, long = i % 2 === 0, L = long ? (i === 6 ? 10 : 7.4) : 4, r0 = 14.2;
    arcBox('halo_rays', 'ray_a' + i, a, r0 + L * .22, long ? 2.3 : 1.6, L * .5, 1.3, hz + .4, 'gold');
    arcBox('halo_rays', 'ray_b' + i, a, r0 + L * .62, long ? 1.5 : 1, L * .44, 1, hz + .4, 'gold');
    arcBox('halo_rays', 'ray_c' + i, a, r0 + L * .98, long ? .8 : .6, L * .36, .7, hz + .4, long ? 'ember' : 'gold');
  }
  for (let i = 0; i < 9; i++) {
    const a = -112 + i * 28, r = i % 3 === 0 ? 25 : 22.6; const q = 1.1 + (i % 3) * .35;
    arcBox('halo_shards', 'hshard_' + i, a, r, q * .8, q * 1.7, q * .8, hz + .6, i % 3 === 0 ? 'ember' : 'plate', { rot: [0, 45, -a] });
  }

  // ================================================================ WEAPON - NOCTURNE'S EDGE: a broken greatsword held together by light
  B('weapon', 'hand_r', [10.6, 15.6, .3], [-90, 0, 0], { ao: 'weapon' });
  const wx = 10.6, wz = .3, wy = 15.6; // authored along +Y, blade width along Z
  const W = (bn, n, a, b, m, o = {}) => F.box(bn, n, [wx + a[0], wy + a[1], wz + a[2]], [wx + b[0], wy + b[1], wz + b[2]], m, o.origin ? Object.assign({}, o, { origin: [wx + o.origin[0], wy + o.origin[1], wz + o.origin[2]] }) : o);
  W('weapon', 'grip', [-.8, -10, -.9], [.8, 3.4, .9], 'grip');
  [-9.6, -5.6, -2.2, 2.2].forEach((y, i) => W('weapon', 'grip_ring' + i, [-1.05, y - .35, -1.15], [1.05, y + .35, 1.15], 'gold'));
  W('weapon', 'pommel', [-1.1, -12.4, -1.7], [1.1, -9.8, 1.7], 'gold');
  W('weapon', 'pommel_d', [-.8, -13.2, -1.5], [.8, -10.2, 1.5], 'goldD', { rot: [45, 0, 0] });
  W('weapon', 'pommel_eye', [-1.35, -12, -.7], [1.35, -10.6, .7], 'gem');
  W('weapon', 'guard', [-1.7, 3, -3.2], [1.7, 6.4, 3.2], 'plate', { trim: { b: 1, t: 1 } });
  W('weapon', 'guard_boss', [-2.1, 3.1, -1.7], [2.1, 6.5, 1.7], 'gold', { rot: [45, 0, 0] });
  W('weapon', 'guard_eye', [-2.45, 3.9, -.9], [2.45, 5.7, .9], 'ember');
  W('weapon', 'guard_pupil', [-2.65, 4.3, -.5], [2.65, 5.3, .5], 'black');
  [-1, 1].forEach(q => {
    const z = (a, b) => q > 0 ? [a, b] : [-b, -a]; const g = (n, y0, y1, z0, z1, x, m, r = 0) => { const [a, b] = z(z0, z1); W('weapon', n + (q > 0 ? 'a' : 'b'), [-x, y0, a], [x, y1, b], m, r ? { rot: [r * q, 0, 0] } : {}); };
    g('wing1_', 3.4, 6, 3, 5.6, 1.3, 'gold'); g('wing2_', 4.2, 7.4, 5.2, 7.4, 1.1, 'plate'); g('wing3_', 5.8, 10, 6.8, 8.6, .9, 'gold'); g('wing4_', 9.4, 12.6, 7.4, 8.6, .65, 'gold'); g('wing5_', 12.2, 14, 7.7, 8.3, .45, 'glowHot');
  });
  // five floating blade fragments of black glass with a bright ground edge, broken along slanted faults
  const segs = [[7, 14.4, 3.5, 0], [15.1, 22, 3.9, 1], [22.7, 29.4, 3.7, 0], [30.1, 36.6, 4, 1], [37.3, 48, 3.5, 2]];
  B('blade_light', 'weapon', [wx, wy + 7, wz], [0, 0, 0], { ao: 'none1' });
  W('blade_light', 'light_core', [-.4, 6, -1], [.4, 43, 1], 'glowHot');
  const fault = p => { if (p.k === 'up' || p.k === 'down') { p.useMat(p.c, 'glow', .3 + p.hash(1) * .3); return; } if (p.k !== 'east' && p.k !== 'west') return; const e = Math.min(p.y, p.h - 1 - p.y), j = p.noise(.7, 6) * 2.4; if (e < j - .7) { p.useMat(p.c, 'glow', .22 + p.hash(1) * .25); } else if (e < j + .6) p.c.t -= .16; };
  segs.forEach(([y0, y1, hw, nt], i) => {
    const bn = 'blade_' + (i + 1); B(bn, 'weapon', [wx, wy + (y0 + y1) / 2, wz], [0, 0, 0], { ao: 'weapon' });
    if (i < 4) {
      const cut = .9; // stagger halves so the break line steps diagonally across the blade
      W(bn, 'body_a' + i, [-.95, y0 + (i ? cut : 0), 0], [.95, y1 + cut, hw - .9], 'plate', { paint: fault, tone: -.04 });
      W(bn, 'body_b' + i, [-.95, y0, -hw + .9], [.95, y1, 0], 'plate', { paint: fault, tone: -.04 });
      W(bn, 'fuller' + i, [-1.12, y0 + 1.1, -.8], [1.12, y1 - .1, .8], 'plateD');
      W(bn, 'fuller_l' + i, [-1.24, y0 + 1.7, -.3], [1.24, y1 - .8, .3], 'glow');
      W(bn, 'edge_a' + i, [-.6, y0 + (i ? cut : 0) + .1, hw - 1.1], [.6, y1 + cut - .1, hw - .1], 'edge', { tone: -.18 });
      W(bn, 'edge_b' + i, [-.6, y0 + .1, -hw + .1], [.6, y1 - .1, -hw + 1.1], 'edge', { tone: -.18 });
      W(bn, 'keen_a' + i, [-.3, y0 + (i ? cut : 0) + .5, hw - .2], [.3, y1 + cut - .3, hw + .45], 'edge', { tone: .12 });
      W(bn, 'keen_b' + i, [-.3, y0 + .3, -hw - .45], [.3, y1 - .5, -hw + .2], 'edge', { tone: .12 });
      if (nt) { W(bn, 'barb_a' + i, [-.5, y0 + 1.4, hw + .1], [.5, y0 + 3.4, hw + 1.5], 'gold', { rot: [-24, 0, 0] }); W(bn, 'barb_b' + i, [-.5, y0 + .5, -hw - 1.5], [.5, y0 + 2.5, -hw - .1], 'gold', { rot: [24, 0, 0] }); }
    } else {
      [[y0, y0 + 3.6, hw], [y0 + 3.4, y0 + 6.2, hw - .8], [y0 + 6, y0 + 8.4, hw - 1.7], [y0 + 8.2, y0 + 10, hw - 2.5]].forEach(([a, b, w], j) => {
        W(bn, 'tip' + j, [-.92 + j * .12, a, -w + .8], [.92 - j * .12, b, w - .8], 'plate', { paint: j === 0 ? fault : undefined, tone: -.04 });
        W(bn, 'tip_e' + j, [-.5 + j * .05, a + .05, -w], [.5 - j * .05, b - .05, w], 'edge', { tone: -.14 });
        W(bn, 'tip_k' + j, [-.26, a + .2, -w - .4], [.26, b - .2, w + .4], 'edge', { tone: .12 });
      });
      W(bn, 'tip_point', [-.35, y0 + 9.8, -.5], [.35, y0 + 11.6, .5], 'edge', { tone: .15 });
      W(bn, 'fuller_t', [-1.05, y0 + 1, -.3], [1.05, y0 + 6.6, .3], 'glow');
    }
  });

  window.MODEL_BUILD = F.build();
})();
