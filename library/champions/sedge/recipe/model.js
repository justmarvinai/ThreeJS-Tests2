/*
 * SEDGE, THE WISPKEEPER - geometry, rig and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Uncommon: one small light, one accent metal (copper), one living detail (the toad). Everything else is reed, wool and driftwood.
 */
(function () {
  const F = Forge, B = F.bone;
  F.begin('sedge', { atlas: 384, density: 2, pad: 1, aoRays: 32, aoDist: 7, aoStrength: .62, aoSees: { body: ['body'], hat: ['hat', 'body'], cloth: ['cloth', 'body'], weapon: ['weapon'], reeds: ['reeds'], none: [] } });

  // ---------------------------------------------------------------- palette (dark -> light, hue shifted)
  F.ramp('straw', ['#211809', '#40301a', '#66502d', '#8f7440', '#b59858', '#d6bd7c', '#eedda8']);
  F.ramp('reed', ['#141c10', '#26341c', '#3e502a', '#5c703a', '#819354', '#a8b679', '#d0d8a8']);
  F.ramp('peat', ['#130d10', '#241a1d', '#3a2b2c', '#544141', '#725b56', '#937b70']);
  F.ramp('moss', ['#0e1c1b', '#183030', '#254a45', '#38665b', '#558772', '#80aa92', '#b4d0b8']);
  F.ramp('copper', ['#270e0b', '#4f1e14', '#833820', '#b45a31', '#d9834b', '#f2b27c', '#ffe0bc']);
  F.ramp('skin', ['#2a2119', '#4c3c2a', '#766142', '#a0865c', '#c4aa7e', '#dfcaa4']);
  F.ramp('hair', ['#292a2e', '#46484c', '#6b6e70', '#949792', '#bcbeb2', '#e2e2d4']);
  F.ramp('drift', ['#1a1614', '#312a26', '#4f463e', '#71665a', '#958877', '#b9ad9a', '#d9d0c0']);
  F.ramp('toad', ['#171f12', '#2c381e', '#48582e', '#6b7b42', '#929f60', '#bcc48c']);
  F.ramp('wisp', ['#31560f', '#6d9d1c', '#a5e03a', '#cfff68', '#f1ffc4']);
  F.ramp('black', ['#050405', '#0d0b0c', '#171415', '#231f20']);
  F.ramp('eye', ['#4b4a3a', '#a9a583', '#ecead0', '#fdfcf0']);

  F.mat('hat', { ramp: 'straw', painter: 'weave', rough: .92, base: .54, strand: 3 });
  F.mat('straw', { ramp: 'straw', painter: 'fur', rough: .94, base: .5, noise: .13, tuft: 7 });
  F.mat('reed', { ramp: 'reed', painter: 'fur', rough: .93, base: .44, noise: .14, tuft: 7 });
  F.mat('wicker', { ramp: 'peat', painter: 'weave', rough: .9, base: .58, strand: 4 });
  F.mat('wickerS', { ramp: 'straw', painter: 'weave', rough: .9, base: .4, strand: 4 });
  F.mat('rope', { ramp: 'straw', painter: 'wrap', rough: .95, base: .5 });
  F.mat('wool', { ramp: 'peat', painter: 'cloth', rough: .95, base: .42, noise: .1 });
  F.mat('scarf', { ramp: 'moss', painter: 'cloth', rough: .94, base: .52, noise: .1 });
  F.mat('copper', { ramp: 'copper', painter: 'gilt', metal: .9, rough: .36, base: .54, noise: .06 });
  F.mat('gold', { ramp: 'copper', painter: 'gilt', metal: .9, rough: .36, base: .56, noise: .06 });
  F.mat('skin', { ramp: 'skin', painter: 'carved', rough: .76, base: .6, noise: .07 });
  F.mat('hair', { ramp: 'hair', painter: 'fur', rough: .9, base: .6, noise: .12, tuft: 6 });
  F.mat('wrap', { ramp: 'drift', painter: 'wrap', rough: .95, base: .62 });
  F.mat('drift', { ramp: 'drift', painter: 'wood', rough: .88, base: .5, knots: 2 });
  F.mat('leather', { ramp: 'peat', painter: 'leather', rough: .84, base: .46 });
  F.mat('toad', { ramp: 'toad', painter: 'carved', rough: .5, base: .5, noise: .2 });
  F.mat('cat', { ramp: 'peat', painter: 'fur', rough: .97, base: .5, noise: .1, tuft: 3 });
  F.mat('black', { ramp: 'black', painter: 'flat', rough: .6, base: .3 });
  F.mat('eye', { ramp: 'eye', painter: 'flat', rough: .35, base: .8 });
  F.mat('wisp', { ramp: 'wisp', painter: 'glow', base: .74, noise: .08, glow: 1 });
  F.mat('wispDim', { ramp: 'wisp', painter: 'glow', base: .5, noise: .1, glow: .5 });

  const K = { e: { mat: 'eye', t: .85, h: .2 }, k: { mat: 'black', t: .2, h: 0 }, s: { dt: -.2 }, w: { mat: 'eye', t: .98 }, d: { mat: 'black', t: 0, e: 0 } };
  F.glyph('eyes', ['sss.....sss', 'ekk.....kke', 'ekk.....kke', 'eee.....eee', '.ss.....ss.'], K);
  F.glyph('face', ['d.d'], K);
  const ragged = (lvl, k = 2.4) => p => { if (p.k === 'up' || p.k === 'down') return; const d = p.pos[1] - lvl - p.hash(3) * k; if (d < 0) p.c.t -= .22; else if (d < 1) p.c.t += .1; };

  // ---------------------------------------------------------------- skeleton: about four and a half heads, stooped, on fen pattens
  B('root', null, [0, 0, 0]); B('hips', 'root', [0, 14.6, 0]); B('spine', 'hips', [0, 16.4, 0]); B('chest', 'spine', [0, 20, 0]); B('neck', 'chest', [0, 26.2, -.4]); B('head', 'neck', [0, 27.4, -.6]);
  B('hat', 'head', [0, 33.4, .4], [11, 0, 5], { ao: 'hat' }); B('toad', 'hat', [6.2, 35, -4.6], [0, 0, 0], { ao: 'hat' });
  B('mantle', 'chest', [0, 26, 0]); B('basket', 'chest', [0, 24.6, 3.6]); B('pan', 'basket', [6, 20, 8]);

  // ================================================================ HIPS
  F.box('hips', 'pelvis', [-4.3, 11.6, -3.2], [4.3, 15.6, 3.4], 'wool');
  F.box('hips', 'belt', [-5.1, 14.4, -4], [5.1, 16, 4.2], 'leather'); F.cbox('hips', 'buckle', [0, 15.2, -4.3], [2.8, 2.6, .8], 'copper', { trim: { t: 1, b: 1, l: 1, r: 1, mat: 'copper' } });
  F.box('hips', 'pouch', [-6.2, 11.4, -3.2], [-3.4, 15, -.6], 'leather', { rot: [0, 0, 6] }); F.box('hips', 'pouch_lid', [-6.5, 13.8, -3.6], [-3.2, 15.4, -.3], 'leather', { rot: [0, 0, 6], tone: .14 });
  // three little stoppered bottles and a bundle of herbs
  [[3.1, .3], [4.6, 0], [5.6, .2]].forEach(([x, d], i) => { F.box('hips', 'bottle' + i, [x - .6, 11.6 + d, [-4.5, -4.1, -2.4][i]], [x + .6, 13.6 + d, [-3.3, -2.9, -1.2][i]], ['scarf', 'copper', 'scarf'][i], { tone: .2 }); F.box('hips', 'cork' + i, [x - .35, 13.5 + d, [-4.2, -3.8, -2.1][i]], [x + .35, 14.4 + d, [-3.6, -3.2, -1.5][i]], 'drift'); });

  // reed skirt: overlapping panels, each its own bone
  const panel = (name, x0, x1, z, out, len, top = 15) => { // out: -1 front, 1 back
    B(name, 'hips', [(x0 + x1) / 2, top, z], [0, 0, 0], { ao: 'cloth' }); const n = Math.max(2, Math.round((x1 - x0) / 2.2)), w = (x1 - x0) / n;
    F.box(name, name + '_hem', [x0 + .3, top - 6.4, Math.min(z, z + out * .7)], [x1 - .3, top + .4, Math.max(z, z + out * .7)], 'reed', { tone: -.06 });
    for (let i = 0; i < n; i++) { const l = len - [0, 1.5, .5, 2][i % 4], y = top - l; F.box(name, `${name}_${i}`, [x0 + i * w + .06, y, z + out * (.5 + (i % 2) * .3) - .4], [x0 + (i + 1) * w - .06, top + .2, z + out * (.5 + (i % 2) * .3) + .4], i % 3 === 1 ? 'straw' : 'reed', { rot: [0, 0, [2, -2, 3, -3][i % 4]], tone: [0, .06, -.05, .04][i % 4], paint: ragged(y) }); }
  };
  panel('skirt_fr', .4, 5.2, -4, -1, 10); panel('skirt_fl', -5.2, -.4, -4, -1, 9.2); panel('skirt_br', .1, 5.4, 4.2, 1, 11.4); panel('skirt_bl', -5.4, -.1, 4.2, 1, 11);
  F.both(({ bone, box, s }) => {
    bone('skirt_s', 'hips', [5, 15, 0], [0, 0, 8], { ao: 'cloth' }); box('skirt_s_$', 'skirt_s_hem', [4.6, 8.6, -3.6], [5.4, 15.4, 3.8], 'reed', { tone: -.06 });
    for (let i = 0; i < 3; i++) { const y = 15 - 9.6 + [0, 1.4, .4][i]; box('skirt_s_$', 'skirt_s' + i, [5 + (i % 2) * .3, y, -4 + i * 2.7], [5.8 + (i % 2) * .3, 15.3, -4 + i * 2.7 + 2.6], i === 1 ? 'straw' : 'reed', { rot: [[2, -2, 3][i], 0, 0], paint: ragged(y) }); }
  });

  // ================================================================ TORSO and reed mantle
  F.box('spine', 'belly', [-4.7, 15, -3.6], [4.7, 20.8, 3.7], 'wool'); F.box('chest', 'ribs', [-4.6, 19.6, -3.3], [4.6, 26.2, 3.4], 'wool');
  F.box('chest', 'strap_r', [2.2, 17, -3.9], [3.7, 26.6, -3.1], 'leather'); F.box('chest', 'strap_l', [-3.7, 17, -3.9], [-2.2, 26.6, -3.1], 'leather'); F.box('chest', 'strap_x', [-4, 20.4, -4.05], [4, 21.7, -3.2], 'leather', { tone: .06 }); F.cbox('chest', 'strap_pin', [0, 21, -4.2], [1.8, 1.8, .6], 'copper', { rot: [0, 0, 45] });
  // mantle: two tiers of cut reed that sit on the shoulders like thatch
  const thatch = (n, a, b, ax, i) => F.box('mantle', n, a, b, i % 2 ? 'straw' : 'reed', { tone: [0, .06, -.04][i % 3], rot: ax, paint: ragged(a[1], 1.8) });
  for (let i = 0; i < 5; i++) { const x = -5.6 + i * 2.24; thatch('m_front' + i, [x, 21.8 + [.9, 0, 1.4, .3, 1.1][i], -5.2], [x + 2.2, 26.6, -4.2], [-12, 0, 0], i); thatch('m_back' + i, [x, 19.6 + [.6, 0, 1.2, .2, .9][i], 3.6], [x + 2.2, 26.8, 4.7], [12, 0, 0], i + 1); }
  F.both(({ box, s }) => { for (let i = 0; i < 4; i++) { const z = -4.4 + i * 2.2; box('mantle', 'm_side' + i, [5.6, 21.4 + [.8, 0, 1.1, .3][i], z], [6.7, 26.8, z + 2.15], (i + (s > 0 ? 0 : 1)) % 2 ? 'straw' : 'reed', { rot: [0, 0, 24], tone: [0, .06, -.04, .02][i], paint: ragged(21.4, 1.8) }); } });
  F.box('mantle', 'm_top', [-5.8, 25.6, -4.6], [5.8, 27.2, 4.4], 'reed', { tone: .06 }); F.box('mantle', 'm_rope', [-4.4, 26.4, -4.9], [4.4, 27.7, 4.2], 'rope');

  // ================================================================ HEAD
  const H = (n, a, b, m, o) => F.box('head', n, a, b, m, o);
  H('skull', [-3.2, 27, -3.8], [3.2, 33.4, 2.8], 'skin', { glyph: { name: 'eyes', faces: ['north'], dy: -1 } });
  H('nose', [-.8, 28.9, -6.2], [.8, 30.6, -3.6], 'skin', { rot: [-10, 0, 0], origin: [0, 30.4, -3.8], tone: .06 }); H('nose_tip', [-.95, 28.2, -6.7], [.95, 29.6, -5.2], 'skin', { tone: -.04 });
  B('muffler', 'head', [0, 27, 0], [0, 0, 0], { ao: 'none' }); const Mf = (n, a, b, m, o) => F.box('muffler', n, a, b, m, o); // no baked shadow: her chin lifts clear of the mantle it was modelled in
  Mf('scarf_a', [-3.9, 25.4, -4.7], [3.9, 28.3, 3.4], 'scarf'); Mf('scarf_b', [-3.5, 27.6, -4.4], [3.5, 28.9, 3], 'scarf', { rot: [0, 0, -4], tone: .08 }); Mf('scarf_knot', [-4.8, 25.4, -4.6], [-2.6, 27.8, -2.6], 'scarf', { rot: [0, 0, 18], tone: .1 });
  B('tail', 'head', [-3.8, 26, -4.2], [0, 0, 0], { ao: 'cloth' }); F.box('tail', 'tail_a', [-4.9, 20.4, -5], [-2.9, 26.2, -4.3], 'scarf', { tone: .04 }); F.box('tail', 'tail_b', [-5.3, 21.6, -4.6], [-3.8, 26.2, -4], 'scarf', { tone: -.08 });
  F.both(({ bone, box }) => {
    box('head', 'brow', [.5, 31.3, -4.8], [3.9, 32.3, -3.7], 'hair', { rot: [0, 0, -11], tone: .1 }); box('head', 'ear', [3.1, 28.8, -1.2], [4.4, 31.4, .4], 'skin', { rot: [0, 0, -12] });
    bone('braid', 'head', [4.3, 30, -3.6], [0, 0, 0], { ao: 'cloth' }); bone('braid2', 'braid_$', [4.9, 23.4, -5.8], [0, 0, 0], { ao: 'cloth' });
    box('head', 'temple', [3, 28.4, -3.9], [4.3, 32.8, -1.4], 'hair', { tone: .06 });
    box('braid_$', 'braid_a', [4, 23, -6.4], [5.8, 30.6, -4.7], 'hair', { rot: [-9, 0, 5], origin: [4.6, 30, -4], tone: .06 }); box('braid2_$', 'braid_b', [4.2, 18.2, -6.9], [5.7, 23.6, -5.4], 'hair', { tone: -.05 }); box('braid2_$', 'braid_ring', [3.9, 19.6, -7.2], [6, 21.2, -5.1], 'copper'); box('braid2_$', 'braid_tip', [4.4, 16.8, -6.7], [5.5, 18.6, -5.6], 'hair', { tone: .1 });
  });
  H('hair_back', [-3.4, 26.4, 1.4], [3.4, 33, 3.6], 'hair', { tone: -.1 });

  // ---------------------------------------------------------------- the hat: a stepped cone of woven reed, wider than its owner
  const lay = (y, h, r, m, t = 0) => { [[1, .52], [.52, 1], [.8, .8]].forEach(([a, b], i) => F.box('hat', `hat_${y}_${i}`, [-r * a, y + i * .02, -r * b], [r * a, y + h + i * .02, r * b], m, { tone: t })); };
  lay(32.6, 1.1, 11.4, 'hat', -.04); lay(33.6, 1.5, 8.9, 'hat', .02); lay(35, 1.6, 6.6, 'hat', .05); lay(36.5, 1.7, 4.5, 'hat', .08);
  F.box('hat', 'hat_band', [-4.9, 36.2, -4.9], [4.9, 37.4, 4.9], 'scarf'); F.cbox('hat', 'hat_pin', [-2.4, 36.9, -5.1], [2, 2, .8], 'copper', { rot: [0, 0, 45] });
  F.box('hat', 'hat_peak', [-2.4, 38, -2.4], [2.4, 40, 2.4], 'hat', { tone: .1 }); F.box('hat', 'hat_knot', [-1.3, 39.4, -1.3], [1.3, 42, 1.3], 'rope', { rot: [8, 0, -12], origin: [0, 39.6, 0] }); F.box('hat', 'hat_tuft', [-.7, 41.4, -.7], [.7, 44.6, .7], 'straw', { rot: [16, 0, -24], origin: [0, 41, 0], tone: .1 });
  // frayed edge: straw ends poke out past the brim
  [[-9.6, -7.6, 40], [-3.6, -11.4, 8], [2.6, -11.6, -6], [8.6, -8.4, -42], [11.6, -2.4, -78], [11.4, 4.2, -100], [6.4, 10.2, -150], [-1.4, 11.6, 176], [-7.8, 9.4, 140], [-11.6, 2.6, 96], [-11.4, -4, 74]].forEach(([x, z, a], i) => F.box('hat', 'fray' + i, [x - .5, 31.4 - (i % 3) * .5, z - .4], [x + .6, 33, z + .4], 'straw', { rot: [0, a, 0], tone: (i % 3) * .06 }));
  // the toad has lived there for years
  const T = (n, a, b, m, o) => F.box('toad', n, [6.2 + a[0], 35 + a[1], -4.6 + a[2]], [6.2 + b[0], 35 + b[1], -4.6 + b[2]], m, o);
  T('toad_body', [-1.9, 0, -1.8], [1.9, 2, 2.2], 'toad'); T('toad_head', [-1.6, .9, -3], [1.6, 2.8, -.4], 'toad', { tone: .08 }); T('toad_chin', [-1.3, .3, -2.8], [1.3, 1.1, -.6], 'toad', { tone: .3 });
  [-1, 1].forEach(k => { T('toad_eye' + k, [k * 1.2 - .5, 2.4, -2.3], [k * 1.2 + .5, 3.5, -1.2], 'eye', { paint: p => { if (p.k !== 'up' && p.y === 1) p.useMat(p.c, 'black', .2, 0); } }); T('toad_thigh' + k, [k * 2 - .7, 0, -.2], [k * 2 + .7, 1.5, 2.4], 'toad', { tone: -.06 }); T('toad_foot' + k, [k * 1.9 - .5, -.1, -2.6], [k * 1.9 + .5, .5, -1], 'toad', { tone: .04 }); });

  // ================================================================ BASKET on her back
  const G = (n, a, b, m, o) => F.box('basket', n, a, b, m, o);
  G('bk_low', [-3.7, 13.6, 4.8], [3.7, 16.4, 10.6], 'wicker'); G('bk_mid', [-4.5, 16.2, 4.6], [4.5, 20.6, 11.6], 'wickerS'); G('bk_top', [-5.2, 20.4, 4.4], [5.2, 25, 12.6], 'wicker', { tone: .04 }); G('bk_rim', [-5.8, 24.4, 4], [5.8, 26, 13.2], 'rope'); G('bk_hoop', [-4.9, 19.8, 4.5], [4.9, 20.9, 12], 'rope', { tone: -.06 });
  G('bk_hay', [-4.8, 25.2, 4.8], [4.8, 26.6, 12.2], 'reed');
  // cattails, tall enough to show over the hat
  [[-3.6, 9.8, 15.4, -5, 8], [-1.4, 11, 19, 2, 11], [1.4, 9.4, 13, 7, 7]].forEach(([x, z, h, rz, rx], i) => { const o = { rot: [rx, 0, rz], origin: [x, 25, z] }; G('cat_stem' + i, [x - .3, 25, z - .3], [x + .3, 25 + h, z + .3], 'reed', o); G('cat_head' + i, [x - .9, 25 + h * .62, z - .9], [x + .9, 25 + h * .9, z + .9], 'cat', o); });
  [[-4.4, 7, 7, -16, 0], [3.8, 11, 8.4, 14, 14], [.2, 12, 9, 4, 18], [4.2, 7, 6, 22, -4]].forEach(([x, z, h, rz, rx], i) => G('leaf' + i, [x - .9, 25, z - .25], [x + .9, 25 + h, z + .25], 'reed', { rot: [rx, i * 24, rz], origin: [x, 25, z], tone: .12 }));
  G('mat_roll', [-6, 14.4, 11], [6, 17.4, 14], 'straw', { tone: .04 }); G('mat_tie_a', [-4, 14.1, 10.7], [-2.8, 17.7, 14.3], 'leather'); G('mat_tie_b', [2.8, 14.1, 10.7], [4, 17.7, 14.3], 'leather');
  // copper pan on the basket's side
  F.box('pan', 'pan_loop', [5.6, 19.2, 7.6], [6.4, 20.4, 8.6], 'leather'); F.box('pan', 'pan_handle', [5.8, 15.8, 7.7], [6.4, 19.8, 8.5], 'copper'); F.box('pan', 'pan_bowl', [5.5, 11.4, 6], [6.9, 15.8, 10.2], 'copper'); F.box('pan', 'pan_bowl_b', [5.6, 12.2, 5.4], [6.8, 15, 10.8], 'copper');

  // ================================================================ ARMS: thin, wrapped, in wide sleeves
  F.both(({ bone, box, s }) => {
    bone('upperarm', 'chest', [5.6, 25, 0], [0, 0, 36], { ao: 'none' }); bone('forearm', 'upperarm_$', [6.2, 18.6, 0]); bone('hand', 'forearm_$', [6.2, 12.4, 0]);
    box('upperarm_$', 'sleeve_up', [4.5, 18, -1.9], [8.1, 25.8, 2.1], 'wool');
    box('forearm_$', 'forearm', [5.2, 12.2, -1.1], [7.3, 19, 1.3], 'wrap'); box('forearm_$', 'sleeve', [4.4, 15.2, -2.2], [8.2, 19.4, 2.4], 'wool', { tone: .05 }); box('forearm_$', 'cuff', [4.1, 14.4, -2.5], [8.5, 16, 2.7], 'scarf');
    box('hand_$', 'palm', [5, 9.8, -1.4], [7.4, 12.6, 1.6], 'skin');
    for (let i = 0; i < 3; i++) { const z = -1.4 + i * 1.02; box('hand_$', 'finger' + i, [6.4, 8.5, z], [7.8, 10.4, z + .9], 'skin', { tone: .05 }); box('hand_$', 'tip' + i, [4.9, 8.3, z + .05], [6.7, 9.3, z + .85], 'skin', { tone: -.04 }); }
    box('hand_$', 'thumb', [4.6, 9.4, -2.1], [5.9, 11.6, -1.1], 'skin');
  });

  // ================================================================ LEGS on wooden pattens
  F.both(({ bone, box }) => {
    bone('thigh', 'hips', [2.5, 13.6, 0], [0, 0, 5]); bone('shin', 'thigh_$', [2.5, 8.8, 0], [0, 0, -2]); bone('foot', 'shin_$', [2.5, 4.2, .2], [0, 0, -3]);
    box('thigh_$', 'thigh', [.9, 8, -2], [4.3, 14, 2.2], 'wool', { tone: -.04 }); box('shin_$', 'shin', [1.1, 3.8, -1.7], [4, 9.2, 2], 'wrap');
    box('foot_$', 'foot', [.9, 2.2, -3.6], [4.2, 4.8, 2.4], 'leather'); box('foot_$', 'patten', [.6, 1.4, -4.4], [4.5, 2.5, 2.9], 'drift'); box('foot_$', 'patten_a', [.9, 0, -3.4], [4.2, 1.6, -1.8], 'drift', { tone: -.08 }); box('foot_$', 'patten_b', [.9, 0, .6], [4.2, 1.6, 2.2], 'drift', { tone: -.08 }); box('foot_$', 'patten_strap', [.5, 2.3, -2], [4.6, 5, -.7], 'copper');
  });

  // ================================================================ CROOK. Authored along +Y, hook towards +Z, lantern swinging from its tip
  const wx = 6.2, wy = 9.4, wz = .1; B('weapon', 'hand_r', [wx, wy, wz], [-90, 0, 0], { ao: 'weapon' });
  const off = o => o.origin ? Object.assign({}, o, { origin: [wx + o.origin[0], wy + o.origin[1], wz + o.origin[2]] }) : o;
  const W = (n, a, b, m, o = {}, bone = 'weapon') => F.box(bone, n, [wx + a[0], wy + a[1], wz + a[2]], [wx + b[0], wy + b[1], wz + b[2]], m, off(o));
  W('st_foot', [-.6, -16, -.6], [.6, -9, .6], 'drift', { tone: -.06 }); W('st_ferrule', [-.8, -16.6, -.8], [.8, -14.4, .8], 'copper'); W('st_low', [-.75, -9.6, -.6], [.75, -1.6, .9], 'drift'); W('st_mid', [-.7, -2, -.75], [.7, 8, .75], 'drift', { tone: .06 }); W('st_wrap', [-.95, -2.4, -.95], [.95, 3.2, .95], 'rope');
  W('st_knot', [-1.1, 7.2, -1], [1.1, 9.6, 1.2], 'drift', { rot: [0, 30, 0] }); W('st_up', [-.75, 9, -.5], [.75, 19, 1], 'drift', { rot: [-3, 0, 0], origin: [0, 9, 0] }); W('st_neck', [-.85, 18, -1.2], [.85, 23.4, .5], 'drift', { rot: [8, 0, 0], origin: [0, 18, -.3] });
  W('cr_a', [-.95, 22.4, -.4], [.95, 24.6, 3.2], 'drift', { rot: [-38, 0, 0], origin: [0, 23, 0], tone: .05 }); W('cr_b', [-.9, 24.4, 2], [.9, 26.2, 6.6], 'drift', { rot: [-6, 0, 0], origin: [0, 25, 2], tone: .08 }); W('cr_c', [-.85, 23.4, 5.8], [.85, 26.2, 7.6], 'drift', { rot: [24, 0, 0], origin: [0, 25.6, 6.6], tone: .04 }); W('cr_ring', [-1.1, 22.8, 6.7], [1.1, 24.2, 8.5], 'copper');
  W('st_ribbon', [-1, 19.4, -1.4], [1, 21, .6], 'scarf'); W('st_sprig', [-1.9, 16, .2], [-1.4, 21, 1.6], 'reed', { rot: [0, 0, 12], tone: .1 });
  const lx = 0, ly = 23, lz = 7.6; B('lantern', 'weapon', [wx + lx, wy + ly, wz + lz], [0, 0, 0], { ao: 'none' });
  const L = (n, a, b, m, o = {}) => W(n, [lx + a[0], ly + a[1], lz + a[2]], [lx + b[0], ly + b[1], lz + b[2]], m, o.origin ? Object.assign({}, o, { origin: [lx + o.origin[0], ly + o.origin[1], lz + o.origin[2]] }) : o, 'lantern');
  L('ln_hook', [-.3, -2, -.3], [.3, .4, .3], 'copper'); L('ln_knob', [-.9, -2.8, -.9], [.9, -1.6, .9], 'copper'); L('ln_roof', [-2.1, -3.8, -2.1], [2.1, -2.6, 2.1], 'copper'); L('ln_eave', [-3, -4.7, -3], [3, -3.6, 3], 'copper', { tone: -.08 });
  L('ln_base', [-2.7, -11, -2.7], [2.7, -9.8, 2.7], 'copper', { tone: -.06 }); L('ln_foot', [-1.6, -11.9, -1.6], [1.6, -10.8, 1.6], 'copper');
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b], i) => L('ln_bar' + i, [a * 2.15 - .35, -10, b * 2.15 - .35], [a * 2.15 + .35, -4.4, b * 2.15 + .35], 'copper'));
  B('wisp', 'lantern', [wx, wy + ly - 7.2, wz + lz], [0, 0, 0], { ao: 'none' });
  const X = (bone, c, k) => { const q = (n, p, s, m, o = {}) => F.cbox(bone, bone + '_' + n, [c[0] + p[0] * k, c[1] + p[1] * k, c[2] + p[2] * k], s.map(v => v * k), m, Object.assign({ noOcclude: true }, o)); q('body', [0, -.3, 0], [2.4, 2.2, 2.4], 'wisp', { glyph: { name: 'face', faces: ['north', 'south', 'east', 'west'] } }); q('mid', [0, 1.1, 0], [1.5, 1, 1.5], 'wisp'); q('tip', [.2, 2, .1], [.7, 1, .7], 'wispDim'); };
  X('wisp', [wx, wy + ly - 7.2, wz + lz], 1);
  // the same wisp on the loose: hidden (scaled to nothing) unless a clip sends it out
  B('spirit', 'root', [0, 20, 0], [0, 0, 0], { ao: 'none' }); X('spirit', [0, 20, 0], 1.35);

  // ================================================================ REEDS that Fen Remedy grows. Scaled to nothing in every other clip
  const N = 7; for (let i = 0; i < N; i++) {
    const a = (i + .5) / N * Math.PI * 2, R = 25 + (i % 2) * 5, x = Math.sin(a) * R, z = -Math.cos(a) * R, b = 'reeds_' + i; B(b, 'root', [x, 0, z], [0, 0, 0], { ao: 'reeds' });
    const st = (n, dx, dz, h, w, m, rz, rx) => F.box(b, `${b}_${n}`, [x + dx - w / 2, -.4, z + dz - .3], [x + dx + w / 2, h, z + dz + .3], m, { rot: [rx, i * 40, rz], origin: [x + dx, 0, z + dz], tone: (n % 3) * .06 });
    st(0, 0, 0, 13 + (i % 3) * 2, 1.7, 'reed', 4, 5); st(1, 1.5, .8, 10, 1.6, 'reed', -13, -6); st(2, -1.4, .5, 11 + (i % 2) * 2, 1.5, 'reed', 15, 4); st(3, .4, -1.2, 7.5, 1.7, 'reed', -4, -20);
    if (i % 2 === 0) { const o = { rot: [-4, 0, -5], origin: [x, 0, z] }; F.box(b, b + '_stem', [x - .3, 0, z - .3], [x + .3, 17, z + .3], 'reed', o); F.box(b, b + '_cat', [x - .9, 12, z - .9], [x + .9, 16, z + .9], 'cat', o); }
  }

  window.MODEL_BUILD = F.build();
})();
