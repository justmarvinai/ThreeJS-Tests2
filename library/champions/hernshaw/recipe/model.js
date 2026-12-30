/*
 * HERNSHAW, THE STILTWALKER - geometry, rig and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Common: one clear shape (a heron made of a man, two stilts and a painted decoy). Reed, waxed cloth, wood and plain iron. No glow, nothing floats.
 */
(function () {
  const F = Forge, B = F.bone;
  F.begin('hernshaw', { atlas: 320, density: 2, pad: 1, aoRays: 32, aoDist: 7, aoStrength: .56, aoSees: { body: ['body'], cape: ['cape', 'body'], leg: ['leg'], decoy: ['decoy'], weapon: ['weapon'] } });

  // ---------------------------------------------------------------- palette (dark -> light, hue shifted). Heron colours: slate, white, black, ochre
  F.ramp('reed', ['#251b10', '#43331b', '#67502a', '#8c703d', '#b09355', '#cfb479', '#e6d3a4']);
  F.ramp('plume', ['#171b1e', '#2c3437', '#485355', '#6a7674', '#8f9a94', '#b6bdb2', '#dadccf']);
  F.ramp('slate', ['#12181e', '#212b34', '#35444f', '#4f626e', '#70858f', '#98aab0', '#c5d0d0']);
  F.ramp('wax', ['#160f0a', '#2a1c12', '#432e1d', '#60452e', '#816145', '#a48363']);
  F.ramp('wood', ['#1c120d', '#33231a', '#4f3827', '#6f5239', '#907050', '#b0906d', '#d0b390']);
  F.ramp('ochre', ['#2e1a08', '#55300d', '#824d14', '#ad7220', '#cd9737', '#e4bb64', '#f2d999']);
  F.ramp('bone', ['#3e3a3c', '#66615f', '#938c84', '#bcb4a6', '#dcd5c5', '#f1ecdf']);
  F.ramp('skin', ['#3b1d18', '#6b3a2c', '#99614a', '#c18c6d', '#ddb291', '#f0d3b6']);
  F.ramp('iron', ['#101115', '#1d1f25', '#2f323a', '#474b55', '#676c77', '#9096a0', '#c4c9cf']);
  F.ramp('moss', ['#14180f', '#272d1a', '#3e4826', '#5a6635', '#7c8749', '#a2ab6b']);
  F.ramp('eel', ['#0f1210', '#1c231e', '#2e3a30', '#465644', '#66785b', '#93a07c']);
  F.ramp('black', ['#060608', '#0e0f13', '#191b21', '#282b33']);

  // old reed: years of rain have turned his cape heron grey
  F.mat('reed', { ramp: 'plume', painter: 'fur', rough: .95, base: .56, noise: .15, tuft: 11 });
  F.mat('reedDark', { ramp: 'plume', painter: 'fur', rough: .95, base: .3, noise: .12, tuft: 9 });
  F.mat('mustard', { ramp: 'ochre', painter: 'cloth', rough: .95, base: .52, noise: .1 });
  F.mat('weave', { ramp: 'reed', painter: 'weave', rough: .92, base: .54 });
  F.mat('creel', { ramp: 'reed', painter: 'weave', rough: .92, base: .42 });
  F.mat('slate', { ramp: 'slate', painter: 'cloth', rough: .95, base: .5, noise: .1 });
  F.mat('hose', { ramp: 'slate', painter: 'cloth', rough: .95, base: .4, noise: .08 });
  F.mat('wax', { ramp: 'wax', painter: 'leather', rough: .62, base: .5 });
  F.mat('leather', { ramp: 'wax', painter: 'leather', rough: .82, base: .34 });
  F.mat('wood', { ramp: 'wood', painter: 'wood', rough: .86, base: .54 });
  F.mat('decoy', { ramp: 'wood', painter: 'wood', rough: .8, base: .5, coat: 'slate', coatBase: .66, wear: .22, along: 'v', knots: 0 });
  F.mat('decoyWhite', { ramp: 'wood', painter: 'wood', rough: .8, base: .56, coat: 'bone', coatBase: .86, wear: .1, along: 'v', knots: 0 });
  F.mat('beak', { ramp: 'wood', painter: 'wood', rough: .7, base: .5, coat: 'ochre', coatBase: .62, wear: .16, knots: 0 });
  F.mat('rope', { ramp: 'bone', painter: 'wrap', rough: .95, base: .5 });
  F.mat('skin', { ramp: 'skin', painter: 'carved', rough: .72, base: .64, noise: .05 });
  F.mat('hair', { ramp: 'bone', painter: 'fur', rough: .9, base: .5, noise: .14, tuft: 5 });
  F.mat('iron', { ramp: 'iron', painter: 'plate', metal: .75, rough: .56, base: .42, noise: .16, scratch: 1.6 });
  F.mat('edge', { ramp: 'iron', painter: 'plate', metal: .85, rough: .36, base: .74, noise: .08 });
  F.mat('moss', { ramp: 'moss', painter: 'fur', rough: 1, base: .5, noise: .2, tuft: 3 });
  F.mat('eel', { ramp: 'eel', painter: 'carved', rough: .3, base: .46, noise: .1 });
  F.mat('black', { ramp: 'black', painter: 'flat', rough: .9, base: .4 });
  F.mat('white', { ramp: 'bone', painter: 'flat', rough: .5, base: .95 });

  const K = { k: { mat: 'black', t: .2, h: -.4 }, s: { mat: 'skin', t: .2, h: -.3 }, w: { mat: 'white', t: .95, h: .2 }, m: { mat: 'skin', t: .24, h: -.4 }, b: { mat: 'hair', t: .42, h: .3 } };
  // a stripe of soot from the eyes to the ears, the way herons wear it
  F.glyph('eyes', ['.bbbb..bbbb.', 'sskwk..kwkss', '..kwk..kwk..'], K);
  F.glyph('mouth', ['.mmmmm', 'm.....'], K);
  const wet = (lvl, k = .2) => p => { const d = lvl + p.noise(.4, 3) * 4 - p.pos[1]; if (d > 0) p.c.t -= k; };

  // ---------------------------------------------------------------- skeleton: seven heads and thin, standing on another metre of wood
  // F.raise: he is authored standing on the ground, the stilts lift all of him
  const U = 7; B('root', null, [0, 0, 0]); F.raise(U); B('hips', 'root', [0, 36, 0]); B('spine', 'hips', [0, 38.4, 0]); B('chest', 'spine', [0, 42.4, 0]); B('neck', 'chest', [0, 50, .2]); B('head', 'neck', [0, 51.4, 0]);

  // ================================================================ HIPS
  F.box('hips', 'pelvis', [-3.4, 33.2, -2.4], [3.4, 38.2, 2.6], 'slate');
  F.box('hips', 'belt', [-3.9, 37, -3], [3.9, 38.4, 3.2], 'leather'); F.cbox('hips', 'buckle', [.4, 37.7, -3.2], [2, 1.9, .8], 'iron');
  // waxed coat tails in front and at the sides
  F.both(({ bone, box }) => { bone('tail', 'hips', [2, 37.4, -2.6], [4, 0, 4], { ao: 'cape' }); box('tail_$', 'coat_tail', [.3, 31, -3.4], [4.2, 38, -2.5], 'wax', { paint: wet(32.4) }); bone('flank', 'hips', [3.8, 37.4, .2], [0, 0, 7], { ao: 'cape' }); box('flank_$', 'coat_flank', [3.5, 31.6, -2.7], [4.4, 38, 3], 'wax', { tone: -.05, paint: wet(33) }); });
  // creel at his left hip. The eel in it has not given up
  F.box('hips', 'creel', [-8, 31.4, -2.6], [-3.9, 37, 2.8], 'creel'); F.box('hips', 'creel_lid', [-8.4, 36.4, -3], [-3.7, 37.7, 3.2], 'weave', { rot: [0, 0, 7], origin: [-3.9, 37, 0] }); F.box('hips', 'creel_band', [-8.3, 33.2, -2.9], [-3.7, 34.2, 3.1], 'leather');
  B('eel1', 'hips', [-7.6, 37, -.6], [0, 0, 0], { ao: 'cape' }); B('eel2', 'eel1', [-9.6, 33.6, -.6], [0, 0, 0], { ao: 'cape' }); B('eel3', 'eel2', [-9.8, 29.4, -.6], [0, 0, 0], { ao: 'cape' });
  F.box('eel1', 'eel_a', [-10.4, 36.3, -1.5], [-6.6, 38, .3], 'eel', { rot: [0, 0, 10] }); F.box('eel1', 'eel_b', [-10.5, 33, -1.45], [-8.8, 37.6, .25], 'eel'); F.box('eel2', 'eel_c', [-10.5, 29, -1.3], [-9, 34, .1], 'eel', { tone: .04 }); F.box('eel3', 'eel_d', [-10.2, 24.8, -1.1], [-9.3, 29.8, -.1], 'eel', { tone: .08 }); F.box('eel3', 'eel_fin', [-10.9, 24.4, -.8], [-8.6, 28, -.4], 'eel', { tone: -.08 });

  // ================================================================ TORSO
  F.box('spine', 'waist', [-3.2, 37.4, -2.4], [3.2, 43.4, 2.6], 'wax'); F.box('chest', 'ribs', [-4.2, 42, -3], [4.2, 49.4, 3], 'wax'); F.box('chest', 'lapel_r', [.2, 38.6, -3.4], [3, 49, -2.6], 'wax', { tone: .1, rot: [0, 0, -4] }); F.box('chest', 'lapel_l', [-3, 38.6, -3.3], [.4, 49, -2.5], 'wax', { tone: .05, rot: [0, 0, 4] });
  for (let i = 0; i < 3; i++) F.cbox('chest', 'toggle' + i, [.5, 46.4 - i * 2.6, -3.8], [1.8, .8, .8], 'wood', { tone: .2 });
  F.box('chest', 'creel_strap', [-1, 35, -3.9], [.4, 51.4, -3.3], 'leather', { rot: [0, 0, 33], origin: [0, 44, -3.5] });
  // scarf, wound twice
  F.box('chest', 'scarf_a', [-3.9, 48.6, -3.7], [3.9, 51.2, 3.6], 'mustard', { tone: -.04 }); F.box('chest', 'scarf_b', [-3.4, 50.4, -3.3], [3.4, 52.4, 3.2], 'mustard', { tone: .06 }); F.cbox('chest', 'scarf_knot', [-2.4, 49.8, -3.8], [2.4, 2.6, 1.6], 'mustard', { tone: .02, rot: [0, 0, 16] });
  B('scarf1', 'chest', [-2.6, 49, -4], [0, 0, 0], { ao: 'cape' }); B('scarf2', 'scarf1', [-2.7, 43.8, -4.2], [0, 0, 0], { ao: 'cape' });
  F.box('scarf1', 'scarf_c', [-3.9, 43.4, -4.7], [-1.4, 49.6, -3.8], 'mustard', { tone: 0 }); F.box('scarf2', 'scarf_d', [-4.1, 38.6, -4.75], [-1.5, 44, -3.85], 'mustard', { tone: -.04, paint: p => { const y = p.pos[1]; if ((y > 40 && y < 41) || (y > 41.8 && y < 42.4)) p.useMat(p.c, 'white', .66, .1); if (y < 39.4 && (p.x & 1)) p.c.t -= .3; } });

  // reed mantle over the shoulders, and a cape of three strips that ends like a folded wing
  F.box('chest', 'mantle', [-6.2, 45.4, -3.9], [6.2, 50.2, 4.4], 'reed', { tone: .04 }); F.box('chest', 'mantle_top', [-4.8, 48.8, -3.4], [4.8, 51.2, 4.2], 'reedDark', { tone: .12 }); F.box('chest', 'mantle_cord', [-5, 48.2, -4.15], [5, 49, 4.6], 'rope');
  [[-5.4, 44.2, -4.1, 2.4], [-2.6, 43.6, -4.2, 2.6], [2.9, 43.9, -4.15, 2.6]].forEach(([x, y, z, w], i) => F.box('chest', 'mantle_f' + i, [x, y, z], [x + w, 46.6, z + 1], 'reed', { tone: [.08, 0, -.04][i] }));
  [0, 1, 2].forEach(i => {
    const x = (i - 1) * 4.7, k = i === 1 ? 1 : 0, n = 'cp' + i, Y = [50, 42, 34, 27 - k * 4.5], w = [2.9, 2.75, 2.2 + k * .5];
    [0, 1, 2].forEach(j => {
      B(n + (j + 1), j ? n + j : 'chest', [x, Y[j], 4.2], [0, 0, 0], { ao: 'cape' });
      F.box(n + (j + 1), n + '_a' + j, [x - w[j], Y[j + 1] + .4, 3.7 + k * .3], [x + w[j], Y[j] + .7, 5 + k * .3], 'reed', { tone: [.02, -.05, .03][(i + j) % 3] - j * .07 });
      F.box(n + (j + 1), n + '_b' + j, [x - w[j] * .62, Y[j + 1] - 1.1, 3.9 + k * .3], [x + w[j] * .55, Y[j + 1] + 2, 4.75 + k * .3], 'reed', { tone: [-.06, .05, 0][(i + j) % 3] - (j > 1 ? .22 : j * .04) });
    });
  });

  // ================================================================ HEAD: all nose and patience
  F.box('neck', 'neck', [-1.7, 49.6, -1.5], [1.7, 52.6, 1.9], 'skin', { tone: -.14 });
  const H = (n, a, b, m, o) => F.box('head', n, a, b, m, o);
  H('skull', [-2.9, 51.8, -3], [2.9, 58, 3], 'skin', { glyph: [{ name: 'eyes', faces: ['north'], dy: -1 }, { name: 'mouth', faces: ['north'], dy: 4 }], tone: .06, paint: p => { if ((p.k === 'east' || p.k === 'west') && p.pos[1] > 54.9 && p.pos[1] < 56.2) p.useMat(p.c, 'skin', .22, -.2); if (p.k === 'north' && p.y > 6 && p.y < 10 && (p.x < 2 || p.x > p.w - 3)) p.c.t -= .14; } });
  H('nose', [-.65, 54, -6.4], [.65, 55.4, -2.6], 'skin', { tone: .05, rot: [-9, 0, 0], origin: [0, 54.8, -3] }); H('nose_bridge', [-.55, 54.8, -4.4], [.55, 56.4, -2.8], 'skin', { tone: .08 }); H('chin', [-1.3, 51, -3.7], [1.3, 52.8, -2], 'skin', { tone: .02 }); H('goatee', [-.8, 48.9, -4], [.8, 51.6, -2.8], 'hair', { tone: .1 });
  F.both(({ box }) => { box('head', 'ear', [2.7, 53.6, -.5], [3.5, 55.4, .9], 'skin', { tone: -.05 }); box('head', 'hair_side', [2.4, 52.6, .4], [3.4, 57, 3.3], 'hair'); }); H('hair_back', [-3.1, 51.4, 2.2], [3.1, 57.4, 3.7], 'hair', { tone: -.06 });
  // hat, and on it the decoy he carved: herons land next to it, and so do the eels that fear them
  H('brim', [-4.9, 57, -5.2], [4.9, 58, 5], 'weave'); H('brim_x', [-5.7, 57.05, -3.4], [5.7, 57.95, 3.4], 'weave', { tone: -.04 }); H('crown', [-3.2, 57.8, -3.1], [3.2, 60, 3.3], 'weave', { tone: .06 }); H('hatband', [-3.4, 57.9, -3.3], [3.4, 58.8, 3.5], 'slate', { tone: .1 }); H('hat_moss', [1.2, 57.7, 2.4], [4.6, 58.7, 4.8], 'moss');
  B('decoy1', 'head', [0, 59.6, 1], [0, 0, 0], { ao: 'decoy' }); B('decoy2', 'decoy1', [0, 65, 4.2], [0, 0, 0], { ao: 'decoy' }); B('decoy3', 'decoy2', [0, 70.4, 1], [0, 0, 0], { ao: 'decoy' });
  F.box('decoy1', 'decoy_foot', [-1.9, 59.2, -1.2], [1.9, 60.9, 3], 'rope'); F.box('decoy1', 'decoy_neck_a', [-1.3, 59.4, -.4], [1.3, 66.6, 2.2], 'decoy', { rot: [30, 0, 0], origin: [0, 59.6, 1] });
  F.box('decoy2', 'decoy_neck_b', [-1.15, 64.2, 3], [1.15, 71.4, 5.2], 'decoyWhite', { rot: [-31, 0, 0], origin: [0, 65, 4.2] }); F.box('decoy2', 'decoy_throat', [-.55, 64.8, 2.5], [.55, 70.6, 3.4], 'black', { rot: [-31, 0, 0], origin: [0, 65, 4.2], tone: .2 });
  const eye = p => { if (p.k !== 'east' && p.k !== 'west') return; const z = p.pos[2] + 1, y = p.pos[1] - 71.2; if (y > .9) p.useMat(p.c, 'black', .5, .1); if (Math.abs(z) < .8 && Math.abs(y) < .8) p.useMat(p.c, 'beak', .84, .4); if (Math.abs(z) < .3 && Math.abs(y) < .3) p.useMat(p.c, 'black', .1, 0); };
  F.box('decoy3', 'decoy_head', [-1.7, 69.4, -2.8], [1.7, 72.6, 2.6], 'decoyWhite', { paint: eye }); F.box('decoy3', 'decoy_cap', [-1.4, 72.2, -2], [1.4, 73.2, 3.2], 'black', { tone: .1 });
  F.box('decoy3', 'decoy_beak', [-.85, 70.5, -11], [.85, 71.9, -2.4], 'beak'); F.box('decoy3', 'decoy_jaw', [-.7, 69.6, -9], [.7, 70.6, -2.4], 'beak', { tone: -.14 }); F.box('decoy3', 'decoy_tip', [-.5, 70.4, -12.8], [.5, 71.3, -10.6], 'black', { tone: .2 });
  [-1, 1].forEach(k => F.box('decoy3', 'crest' + k, [k * .7 - .4, 72, 2], [k * .7 + .4, 72.9, 11], 'black', { rot: [k > 0 ? 8 : 17, k * 14, 0], origin: [0, 72.4, 2], tone: .16 }));

  // ================================================================ ARMS: long, waxed sleeves rolled over linen wraps
  F.both(({ bone, box, s }) => {
    bone('upperarm', 'chest', [5, 48.2, .2], [0, 0, 32]); bone('forearm', 'upperarm_$', [5.4, 39.2, .2]); bone('hand', 'forearm_$', [5.4, 30.4, .2]);
    box('upperarm_$', 'reed_cap', [3.4, 43.4, -2.5], [7.6, 49.6, 2.9], 'reed', { tone: s > 0 ? .08 : .02 }); box('upperarm_$', 'reed_cap_b', [4, 41.4, -2.1], [7.2, 44.4, 2.5], 'reedDark', { tone: .1 });
    box('upperarm_$', 'sleeve', [3.9, 38.6, -1.5], [6.9, 48.6, 1.9], 'wax'); box('forearm_$', 'sleeve_b', [4, 34.4, -1.4], [6.8, 40, 1.8], 'wax', { tone: .04 }); box('forearm_$', 'sleeve_roll', [3.7, 33.6, -1.7], [7.1, 35.4, 2.1], 'wax', { tone: .14 }); box('forearm_$', 'wrap', [4.2, 30, -1.2], [6.6, 34.2, 1.6], 'rope');
    F.fist(box, 'hand_$', [5.4, 30.4, .2], 'skin', .86);
  });

  // ================================================================ LEGS AND STILTS. The shin carries his shoe and the pole; the foot bone is the wooden bird foot on the ground
  F.both(({ bone, box, s }) => {
    F.raise(U); bone('thigh', 'hips', [2.2, 35, 0], [0, 0, 3], { ao: 'leg' }); bone('shin', 'thigh_$', [2.3, 23.6, 0], [0, 0, -1], { ao: 'leg' }); F.raise(0); bone('foot', 'shin_$', [4.2, 1.6, 0], [0, 0, -2], { ao: 'leg' }); F.raise(U);
    box('thigh_$', 'breeches', [.6, 26, -2.3], [4.2, 35.4, 2.5], 'slate', { tone: -.04 }); box('thigh_$', 'knee', [.9, 22.8, -1.9], [3.8, 26.8, 2.1], 'slate', { tone: -.1 }); if (s < 0) box('thigh_$', 'knee_patch', [1.2, 23.6, -2.3], [3.5, 26, -1.7], 'wax', { tone: .1 });
    box('shin_$', 'hose', [1.1, 14, -1.4], [3.4, 24, 1.6], 'hose', { paint: p => { if (p.k !== 'up' && p.k !== 'down' && (Math.floor(p.pos[1] / 1.5) & 1)) p.useMat(p.c, 'white', .62 + (p.hash(1) - .5) * .1, .1); } }); box('shin_$', 'garter', [.9, 21.4, -1.6], [3.6, 22.4, 1.8], 'mustard', { tone: -.05 });
    box('shin_$', 'shoe', [.8, 12.4, -4.2], [3.7, 15, 2.2], 'leather', { tone: .06 }); box('shin_$', 'step', [.4, 11.2, -3.2], [5.2, 12.6, 2.4], 'wood', { tone: .06 });
    box('shin_$', 'pole_a', [3.5, 10, -.8], [5.1, 21.2, .8], 'wood', { tone: .05 }); box('shin_$', 'pole_b', [3.65, .9 - U, -.65], [4.95, 11, .65], 'wood', { paint: wet(4 - U, .24) });
    box('shin_$', 'strap_a', [.7, 18, -1.8], [5.4, 19.2, 2], 'leather'); box('shin_$', 'strap_b', [2.9, 13.2, -1.4], [5.4, 14.4, 1.3], 'rope'); box('shin_$', 'brace', [1.6, 5.6, -.5], [2.5, 12, .5], 'wood', { rot: [0, 0, 22], origin: [2, 11.6, 0], tone: -.06 });
    box('shin_$', 'pole_band', [3.4, 4.6, -.9], [5.2, 5.6, .9], 'iron'); box('shin_$', 'pole_moss', [3.3, (s > 0 ? 3.2 : 5) - U, -1], [4.6, (s > 0 ? 5.6 : 6.6) - U, .9], 'moss', { tone: -.05 });
    F.raise(0); box('foot_$', 'peg', [3.4, 0, -.9], [5.2, 2.4, .9], 'wood', { tone: -.12 }); [[-30, 0], [0, 1], [30, 2]].forEach(([a, i]) => box('foot_$', 'toe' + i, [3.8, 0, -6], [4.8, 1, -.2], 'wood', { rot: [0, a, 0], origin: [4.3, 0, 0], tone: [.02, .08, -.02][i] })); box('foot_$', 'toe_back', [3.85, 0, .4], [4.75, .9, 3.6], 'wood', { tone: -.04 });
  });
  F.raise(U);

  // ================================================================ EEL SPEAR. Authored along +Y, tines at the far end, flat side +Z
  B('weapon', 'hand_r', [5.4, 27.6, .2], [-90, 0, 0], { ao: 'weapon' }); const W = F.local('weapon', [5.4, 27.6, .2]);
  W('shaft', [-.65, -35, -.65], [.65, 18, .65], 'wood', { tone: .08 }); W('shaft_foot', [-.85, -36.6, -.85], [.85, -33.4, .85], 'iron'); W('grip_a', [-.85, -3, -.85], [.85, 3, .85], 'rope', { tone: -.06 }); W('grip_b', [-.85, 9, -.85], [.85, 14, .85], 'leather', { tone: .1 });
  W('socket', [-1.05, 15.6, -1.05], [1.05, 19.6, 1.05], 'iron', { tone: .04 }); W('comb', [-5, 18.8, -.6], [5, 20.6, .6], 'iron', { tone: .08 }); W('comb_b', [-2.6, 17.6, -.5], [2.6, 19.2, .5], 'iron');
  [-4.3, -2.2, 0, 2.2, 4.3].forEach((x, i) => { const L = [27.4, 28.8, 31, 28.8, 27.4][i], o = { rot: [0, 0, x * -1.1], origin: [x, 20, 0] }; W('tine' + i, [x - .5, 20, -.35], [x + .5, L - 1.2, .35], 'iron', Object.assign({ tone: .12 }, o)); W('tip' + i, [x - .3, L - 2, -.25], [x + .3, L, .25], 'edge', o); });
  [-1, 1].forEach(k => W('barb' + k, [k * .4 - .25, 26.4, -.25], [k * .4 + .25, 28.4, .25], 'edge', { rot: [0, 0, k * 32], origin: [0, 28.6, 0] }));
  W('float_a', [-1.3, 10.4 + 4, -1.3], [1.3, 12 + 4, 1.3], 'beak', { tone: -.06 });

  F.raise(0);
  window.MODEL_BUILD = F.build();
})();
