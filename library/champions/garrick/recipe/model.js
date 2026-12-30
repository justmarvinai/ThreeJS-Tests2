/*
 * GARRICK, THE DOORWARD - geometry, rig and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Common: one clear shape (a man and his front door), household materials only, nothing glows, nothing floats.
 */
(function () {
  const F = Forge, B = F.bone, { smooth } = F.util;
  F.begin('garrick', { atlas: 320, density: 2, pad: 1, aoRays: 32, aoDist: 7, aoStrength: .62, aoSees: { body: ['body'], door: ['door'], weapon: ['weapon'], cloth: ['cloth', 'body'] } });

  // ---------------------------------------------------------------- palette (dark -> light, hue shifted)
  F.ramp('wood', ['#1a100c', '#312016', '#4d3322', '#6e4b31', '#906944', '#b28b60', '#d2b286']);
  F.ramp('blue', ['#141f28', '#22343f', '#35505b', '#4f707a', '#74949a', '#9db6b6', '#cad7d1']);
  F.ramp('iron', ['#101115', '#1d1f25', '#2f323a', '#474b55', '#676c77', '#9096a0', '#c4c9cf']);
  F.ramp('linen', ['#2a2019', '#4b3a2c', '#705a44', '#967c5e', '#bb9f7b', '#d9c29c', '#efe0c0']);
  F.ramp('rust', ['#1f0f0d', '#3a1b16', '#5a2d24', '#7b4335', '#9b5f4b', '#b98169', '#d6aa92']);
  F.ramp('mustard', ['#271a0c', '#463218', '#6a4f27', '#8e6e39', '#ae8e52', '#cbb079', '#e4d2a8']);
  F.ramp('moss', ['#14180f', '#272d1c', '#3c452b', '#56603e', '#737d57', '#959d78', '#bcc2a2']);
  F.ramp('skin', ['#3a1a14', '#66321f', '#96543a', '#bf7c56', '#dca27b', '#f1c8a3']);
  F.ramp('hair', ['#1b0f0b', '#372015', '#573321', '#7a4c31', '#9c6b48', '#bb8f6a', '#d8b796']);
  F.ramp('leather', ['#170e0a', '#2c1b12', '#482d1d', '#68452d', '#8b6242', '#af855e']);
  F.ramp('trouser', ['#17120f', '#2a221c', '#40352b', '#5a4b3d', '#776553', '#97836d']);
  F.ramp('black', ['#050405', '#0d0b0c', '#171415', '#231f20']);

  F.mat('wood', { ramp: 'wood', painter: 'wood', rough: .86, base: .5 });
  F.mat('door', { ramp: 'wood', painter: 'wood', rough: .85, base: .52, coat: 'blue', coatBase: .56, wear: .3, along: 'v', knots: .5 });
  F.mat('doorBack', { ramp: 'wood', painter: 'wood', rough: .9, base: .4, along: 'v' });
  F.mat('iron', { ramp: 'iron', painter: 'plate', metal: .78, rough: .56, base: .4, noise: .16, scratch: 1.6 });
  F.mat('pot', { ramp: 'iron', painter: 'plate', metal: .7, rough: .5, base: .34, noise: .12, scratch: 1.4 });
  F.mat('pan', { ramp: 'iron', painter: 'plate', metal: .72, rough: .5, base: .3, noise: .1, scratch: .6 });
  F.mat('edge', { ramp: 'iron', painter: 'plate', metal: .85, rough: .36, base: .72, noise: .08 });
  F.mat('linen', { ramp: 'linen', painter: 'cloth', rough: .94, base: .56, noise: .1 });
  F.mat('wool', { ramp: 'rust', painter: 'cloth', rough: .95, base: .4, noise: .1 });
  F.mat('trouser', { ramp: 'trouser', painter: 'cloth', rough: .95, base: .46, noise: .1 });
  F.mat('quilt', { ramp: 'rust', painter: 'quilt', rough: .95, base: .5, cell: 4.1, patches: ['linen', 'rust', 'linen', 'moss', 'mustard', 'linen', 'blue', 'rust'] });
  F.mat('skin', { ramp: 'skin', painter: 'carved', rough: .72, base: .62, noise: .05 });
  F.mat('hair', { ramp: 'hair', painter: 'fur', rough: .9, base: .5, noise: .14, tuft: 5 });
  F.mat('leather', { ramp: 'leather', painter: 'leather', rough: .82, base: .46 });
  F.mat('rope', { ramp: 'linen', painter: 'wrap', rough: .95, base: .46 });
  F.mat('black', { ramp: 'black', painter: 'flat', rough: .95, base: .3 });
  F.mat('enamel', { ramp: 'linen', painter: 'carved', rough: .35, base: .86, noise: .08 });
  F.mat('white', { ramp: 'linen', painter: 'flat', rough: .5, base: .95 });

  const K = { i: { mat: 'iron', t: .62, h: .6 }, I: { mat: 'iron', t: .86, h: .8 }, k: { mat: 'black', t: .3, h: -.6 }, w: { mat: 'white', t: .95, h: .2 }, s: { dt: -.16 } };
  F.glyph('eyes', ['sss.......sss', 'wkw.......wkw', 'wkw.......wkw', '.ss.......ss.'], K);
  F.glyph('seven', ['kkkkk', '...kk', '...k.', '..kk.', '..k..', '..k..'], K);
  const nails = (...ys) => p => { if (p.k === 'north' || p.k === 'south') ys.forEach(y => { if (Math.abs(p.pos[1] - y) < .26 && (p.x === 2 || p.x === p.w - 3)) p.useMat(p.c, 'iron', .8, .9); }); };

  // ---------------------------------------------------------------- skeleton: stocky, about five heads
  B('root', null, [0, 0, 0]); B('hips', 'root', [0, 17, 0]); B('spine', 'hips', [0, 19, 0]); B('chest', 'spine', [0, 23, 0]); B('neck', 'chest', [0, 31, .3]); B('head', 'neck', [0, 32.4, .3]);
  B('pot', 'head', [0, 39.4, .4]); B('bail', 'pot', [0, 39.6, .4]);

  // ================================================================ HIPS
  F.box('hips', 'pelvis', [-5.2, 14, -3.6], [5.2, 18.6, 3.8], 'trouser');
  F.box('hips', 'rope_belt', [-6.9, 17.4, -5], [6.9, 19, 5.2], 'rope');
  F.cbox('hips', 'rope_knot', [2.6, 18, -5.4], [2.4, 2.2, 1.4], 'rope', { rot: [0, 0, 20] });
  F.box('hips', 'rope_end_a', [1.6, 13.8, -5.7], [2.4, 17.6, -5], 'rope', { rot: [0, 0, 6] }); F.box('hips', 'rope_end_b', [3, 14.8, -5.7], [3.8, 17.6, -5], 'rope', { rot: [0, 0, -8] });
  // the key to the door, on a ring at his right hip
  B('key', 'hips', [6.6, 17.2, -3]);
  F.cbox('key', 'key_bow', [7.2, 15.4, -3], [.8, 2.6, 2.6], 'iron', { rot: [45, 0, 0] }); F.cbox('key', 'key_hole', [7.2, 15.4, -3], [1, 1.1, 1.1], 'black', { rot: [45, 0, 0] });
  F.box('key', 'key_stem', [6.85, 9.4, -3.4], [7.55, 14, -2.6], 'iron'); F.box('key', 'key_bit_a', [6.9, 9.6, -5], [7.5, 10.5, -3.2], 'iron'); F.box('key', 'key_bit_b', [6.9, 11.1, -4.6], [7.5, 11.9, -3.2], 'iron');
  // bedroll and ladle behind him
  F.box('hips', 'bedroll', [-6.4, 18.6, 4.8], [6.4, 22.4, 8.4], 'wool', { paint: p => { if (p.k === 'east' || p.k === 'west') { const d = Math.max(Math.abs(p.x - p.w / 2 + .5), Math.abs(p.y - p.h / 2 + .5)); p.c.t += (Math.round(d) & 1) ? .22 : -.16; } } });
  [-3.8, 3.8].forEach((x, i) => F.box('hips', 'bedroll_strap' + i, [x - .7, 18.3, 4.6], [x + .7, 22.7, 8.7], 'leather'));

  // quilted surcoat below the belt: four loose panels
  B('flap_f', 'hips', [0, 17.6, -4.4], [0, 0, 0], { ao: 'cloth' }); B('flap_f2', 'flap_f', [0, 12.4, -4.6], [0, 0, 0], { ao: 'cloth' });
  B('flap_b', 'hips', [0, 17.6, 4.4], [0, 0, 0], { ao: 'cloth' }); B('flap_b2', 'flap_b', [0, 12.4, 4.6], [0, 0, 0], { ao: 'cloth' });
  const hem = lvl => p => { if (p.k === 'up' || p.k === 'down') return; const d = p.pos[1] - lvl; if (d < .5) p.useMat(p.c, 'leather', .42 + (p.hash(1) - .5) * .2, .4); else if (d < 1.8 + p.noise(.5, 3) * 2) p.c.t -= .14; };
  F.box('flap_f', 'flap_f_a', [-3.6, 12, -5], [3.6, 17.8, -4.1], 'quilt'); F.box('flap_f2', 'flap_f_b', [-3.8, 7.6, -5.1], [.3, 12.4, -4.2], 'quilt', { paint: hem(7.6) }); F.box('flap_f2', 'flap_f_c', [.2, 8.4, -5], [3.8, 12.4, -4.1], 'quilt', { paint: hem(8.4) });
  F.box('flap_b', 'flap_b_a', [-4.4, 12, 4.1], [4.4, 17.8, 5], 'quilt'); F.box('flap_b2', 'flap_b_b', [-4.6, 6.6, 4.2], [4.6, 12.4, 5.1], 'quilt', { paint: hem(6.6) });
  F.both(({ bone, box }) => {
    bone('skirt', 'hips', [5.6, 17.6, 0], [0, 0, 9], { ao: 'cloth' });
    box('skirt_$', 'skirt', [5.4, 10, -4.3], [6.5, 17.8, 4.3], 'quilt', { paint: hem(10) });
  });

  // ================================================================ TORSO: quilt over a barrel chest, a frying pan for a breastplate
  F.box('spine', 'belly', [-6.1, 18.4, -4.6], [6.1, 24, 4.6], 'quilt');
  F.box('chest', 'ribs', [-6.7, 22.8, -4.6], [6.7, 30.4, 4.6], 'quilt');
  F.box('chest', 'shoulders', [-7.6, 27.4, -3.8], [7.6, 31, 4], 'quilt');
  F.box('chest', 'collar', [-4, 30.2, -4], [4, 32.6, 4.2], 'wool');
  // the pan: round, soot-black, hung from two crossed straps
  const P0 = [-.6, 24.4, -5.2];
  [[9.2, 3.8], [8.2, 5.8], [7, 7], [5.8, 8.2], [3.8, 9.2]].forEach(([w, h], i) => F.cbox('chest', 'pan_' + i, [P0[0], P0[1], P0[2] + i * .02], [w, h, 1.3], 'pan'));
  [[6.6, 3], [5.4, 5.4], [3, 6.6]].forEach(([w, h], i) => F.cbox('chest', 'pan_base' + i, [P0[0], P0[1], P0[2] - .55 + i * .02], [w, h, .7], 'iron', { tone: .04, paint: p => { if (p.k === 'north' && i === 1 && Math.hypot(p.x - 7.2, p.y - 3.4) < 1.7) { p.c.t -= .26; p.c.h = -1; } } }));
  F.box('chest', 'pan_handle', [-1.5, 18.6, -5.9], [.3, 20.8, -4.9], 'iron');
  F.box('chest', 'strap_a', [-1, 22.6, -5.1], [.6, 32.4, -4.5], 'leather', { rot: [0, 0, -36], origin: [-.6, 25, -4.8] }); F.box('chest', 'strap_b', [-1, 21.4, -5.05], [.6, 33, -4.45], 'leather', { rot: [0, 0, 36], origin: [-.6, 25, -4.8] });
  F.box('chest', 'strap_back_a', [-.8, 19.6, 4.3], [.8, 32, 4.95], 'leather', { rot: [0, 0, 34] }); F.box('chest', 'strap_back_b', [-.8, 19.6, 4.35], [.8, 32, 5], 'leather', { rot: [0, 0, -34] });
  F.cbox('chest', 'strap_ring', [0, 25.8, 5.1], [2.6, 2.6, .8], 'iron', { rot: [0, 0, 45] });

  // ================================================================ HEAD: weathered face under an upturned cauldron
  F.box('neck', 'neck', [-2.4, 30.6, -1.8], [2.4, 33.4, 2.6], 'skin', { tone: -.12 });
  const H = (n, a, b, m, o) => F.box('head', n, a, b, m, o);
  H('skull', [-3.7, 32.8, -3.2], [3.7, 39.4, 3.8], 'skin', { glyph: { name: 'eyes', faces: ['north'], dy: 0 }, paint: p => { if (p.k === 'north' && p.y > 3 && p.y < 8 && Math.abs(p.x - 6.5) > 3) { p.c.t += p.y > 6 ? .06 : 0; } } });
  H('nose', [-.9, 34.7, -4.7], [.9, 37, -3], 'skin', { tone: .05 }); H('nose_b', [-1.2, 34.4, -4.9], [1.2, 35.5, -3.2], 'skin', { tone: -.02 });
  F.both(({ box }) => { box('head', 'ear', [3.5, 34.6, -.6], [4.5, 37, 1.2], 'skin', { tone: -.06 }); box('head', 'brow', [.7, 37.4, -4], [3.7, 38.3, -3], 'hair', { rot: [0, 0, 9], tone: -.08 }); box('head', 'stache', [.1, 33.4, -4.6], [3.4, 34.8, -3.1], 'hair', { rot: [0, 0, -14], origin: [.4, 34.4, -4], tone: .08 }); box('head', 'sideburn', [3.1, 32.4, -2.6], [4.2, 36.6, 1], 'hair'); });
  H('beard', [-3.7, 30.6, -4.6], [3.7, 34, -1.2], 'hair'); H('beard_b', [-3, 28.4, -5.8], [3, 32, -3], 'hair', { tone: -.03 }); H('beard_c', [-1.7, 25.6, -6.2], [1.7, 29.2, -4.2], 'hair', { tone: -.06 }); H('beard_d', [-.9, 24, -6.4], [.9, 26.2, -4.8], 'hair', { tone: .04 });
  H('beard_band', [-1.95, 27, -6.5], [1.95, 28, -4], 'iron', { tone: .1 }); H('hair_back', [-3.9, 31.8, 1.6], [3.9, 38, 4.4], 'hair'); H('queue', [-1.2, 27.6, 4], [1.2, 33, 5.8], 'hair', { rot: [6, 0, 0], tone: .06 }); H('queue_band', [-1.4, 30.6, 3.9], [1.4, 31.8, 6.1], 'leather', { rot: [6, 0, 0] });
  // cauldron: rim, belly, three stub feet pointing at the sky, handle under the chin
  const Pt = (n, a, b, m, o) => F.box('pot', n, a, b, m, o), dent = p => { if (p.k !== 'up' && p.k !== 'down') { const y = p.pos[1]; if (y < 40) p.c.t += .06; if (p.hash(4) < .02) p.c.t -= .2; } };
  Pt('rim', [-5.2, 38.8, -4.8], [5.2, 40, 5.6], 'iron', { tone: .12 }); Pt('rim_x', [-6, 38.9, -3], [6, 39.9, 3.8], 'iron', { tone: .1 }); Pt('rim_z', [-3.4, 38.9, -5.6], [3.4, 39.9, 6.4], 'iron', { tone: .1 });
  Pt('belly_a', [-5.2, 39.8, -4.8], [5.2, 44.6, 5.6], 'pot', { paint: dent }); Pt('belly_x', [-6.4, 40.4, -3.2], [6.4, 43.8, 4], 'pot', { paint: dent }); Pt('belly_z', [-3.6, 40.4, -6], [3.6, 43.8, 6.8], 'pot', { paint: dent }); Pt('belly_band', [-5.6, 41.4, -5.2], [5.6, 42.2, 6], 'iron', { tone: .06 });
  Pt('crown', [-4.2, 44.4, -3.8], [4.2, 46, 4.6], 'pot'); Pt('crown_b', [-2.8, 45.8, -2.4], [2.8, 46.7, 3.2], 'pot', { tone: .06 });
  Pt('foot_f', [-1, 45.2, -4.2], [1, 49, -2.2], 'iron', { rot: [-16, 0, 0], origin: [0, 45.4, -3.2], tone: .08 }); F.both(({ box }) => { box('pot', 'foot', [2, 45.2, 1.6], [4, 49, 3.6], 'iron', { rot: [10, 0, -16], origin: [3, 45.4, 2.6], tone: .08 }); box('pot', 'lug', [5.8, 38.9, -.6], [7.3, 41, 1.4], 'iron'); });
  F.both(({ box }) => { box('bail', 'bail_side', [6.4, 31.4, -.1], [7.1, 40, .9], 'iron', { rot: [0, 0, -8], origin: [6.7, 39.8, .4] }); });
  F.box('bail', 'bail_low', [-5.3, 30.9, -.1], [5.3, 31.7, .9], 'iron'); F.box('bail', 'bail_grip', [-1.8, 30.6, -.4], [1.8, 32, 1.2], 'wood');

  // ================================================================ ARMS
  F.both(({ bone, box, s }) => {
    bone('pauldron', 'chest', [7.6, 29.6, .2]);
    if (s > 0) { // pot lid on the weapon shoulder
      const o = { rot: [0, 0, -34], origin: [9.6, 30, .2] };
      box('pauldron_$', 'lid_a', [5.6, 29.6, -3.4], [13.6, 30.9, 3.8], 'pot', o); box('pauldron_$', 'lid_b', [6.8, 29.6, -4.6], [12.4, 30.9, 5], 'pot', o); box('pauldron_$', 'lid_c', [7, 30.6, -2.4], [12.2, 31.8, 2.8], 'iron', o); box('pauldron_$', 'lid_neck', [9, 31.6, -.4], [10.2, 32.6, .8], 'iron', o); box('pauldron_$', 'lid_knob', [8.4, 32.4, -1], [10.8, 34, 1.4], 'wood', o);
    }
    bone('upperarm', 'chest', [7.8, 29, .2], [0, 0, 38]); bone('forearm', 'upperarm_$', [8.6, 21.6, .2]); bone('hand', 'forearm_$', [8.6, 14.4, .2]);
    box('upperarm_$', 'sleeve', [6.2, 21.4, -2.5], [11, 30, 2.9], 'linen'); box('upperarm_$', 'sleeve_roll', [5.9, 21, -2.8], [11.3, 23, 3.2], 'linen', { tone: .1 });
    if (s < 0) { box('upperarm_$', 'cap', [5.7, 25.6, -3], [11.6, 30.7, 3.4], 'quilt'); box('upperarm_$', 'cap_hem', [5.5, 24.9, -3.2], [11.8, 26, 3.6], 'leather'); } // quilt cap on the door arm: rides on the arm, so nothing cuts through the sleeve
    box('forearm_$', 'forearm', [6.8, 14.2, -1.7], [10.4, 22, 2.1], 'skin'); box('forearm_$', 'bracer', [6.4, 14.8, -2.1], [10.8, 19.4, 2.5], 'leather', { trim: { t: 1, b: 1, mat: 'rope' } });
    box('hand_$', 'palm', [6.7, 11.4, -1.9], [10.4, 14.8, 2.3], 'skin');
    for (let i = 0; i < 4; i++) { const z = -1.9 + i * 1.05; box('hand_$', 'finger' + i, [8.8, 9.9, z], [10.8, 12, z + .95], 'skin', { tone: .04 }); box('hand_$', 'tip' + i, [6.6, 9.7, z + .05], [9.2, 11, z + .9], 'skin', { tone: -.04 }); }
    box('hand_$', 'thumb', [6.2, 10.8, -2.7], [7.8, 13.6, -1.4], 'skin');
  });

  // ================================================================ LEGS
  F.both(({ bone, box, s }) => {
    bone('thigh', 'hips', [3.5, 16, 0], [0, 0, 5]); bone('shin', 'thigh_$', [3.5, 9.4, 0], [0, 0, -2]); bone('foot', 'shin_$', [3.5, 2.6, .2], [0, 0, -3]);
    box('thigh_$', 'thigh', [.9, 8.4, -2.9], [6.1, 16.6, 3.1], 'trouser'); if (s > 0) box('thigh_$', 'patch', [2, 9.6, -3.2], [4.6, 12, -2.6], 'quilt');
    box('shin_$', 'shin', [1.2, 5.2, -2.5], [5.8, 9.8, 2.7], 'trouser'); box('shin_$', 'boot', [.8, 2, -2.9], [6.2, 7, 3.1], 'leather'); box('shin_$', 'boot_cuff', [.4, 6, -3.3], [6.6, 8, 3.5], 'leather', { tone: .16 }); box('shin_$', 'boot_rope', [.6, 3.6, -3.1], [6.4, 4.6, 3.3], 'rope');
    box('foot_$', 'boot_foot', [.8, 0, -5.4], [6.2, 3.2, 3.2], 'leather', { tone: -.04 }); box('foot_$', 'boot_toe', [1.2, 0, -6.8], [5.8, 2.4, -4.6], 'leather', { tone: .08 }); box('foot_$', 'sole', [.5, 0, -7], [6.5, .8, 3.5], 'black');
  });

  // ================================================================ THE DOOR. Authored upright facing -Z, then laid into the left fist: outside = back of the hand, up = thumb side
  const dx = -8.6, dy = 11.2, dz = .2; B('door', 'hand_l', [dx, dy, dz], [-90, 0, -90], { ao: 'door' });
  const D = (n, a, b, m, o = {}) => F.box('door', n, [dx + a[0], dy + a[1], dz + a[2]], [dx + b[0], dy + b[1], dz + b[2]], m, o.origin ? Object.assign({}, o, { origin: [dx + o.origin[0], dy + o.origin[1], dz + o.origin[2]] }) : o);
  const Z0 = -4.4, Z1 = -2.6; // front and back of the planks; the fist sits behind them
  const tops = [13.2, 14, 14, 12.4, 8.6], lows = [-15.2, -15, -15.4, -15.1, -14.6]; // axe-hacked upper corner on his right
  for (let i = 0; i < 5; i++) { const x = -8.4 + i * 3.4; D('plank' + i, [x, lows[i], Z0 + (i % 2) * .12], [x + 3.3, tops[i], Z1], 'door', { tone: [0, .05, -.03, .03, -.04][i], paint: nails(dy + 9.4, dy - 9.6) }); }
  D('splinter_a', [5.3, 8.2, Z0 + .3], [6.4, 10.8, Z1 - .2], 'wood', { rot: [0, 0, -7], tone: .14 }); D('splinter_b', [6.9, 8, Z0 + .4], [7.7, 9.8, Z1 - .3], 'wood', { rot: [0, 0, 9], tone: .1 }); D('splinter_c', [2.2, 12, Z0 + .3], [3.2, 13.7, Z1 - .2], 'wood', { rot: [0, 0, 6], tone: .14 });
  // frame boards, strap hinges, knocker, letter slot, house number
  D('rail_low', [-8.8, -13.6, Z0 - .5], [8.8, -10.6, Z0 + .4], 'door', { tone: -.06 });
  [[8.4, 0], [-8.2, 1]].forEach(([y, i]) => { D('hinge' + i, [-9, y - .9, Z0 - .5], [3.4, y + .9, Z0 + .3], 'iron', { rivets: { faces: ['north'], step: 5, y: 1, mat: 'edge' } }); D('hinge_tip' + i, [2.8, y - .75, Z0 - .45], [4.3, y + .75, Z0 + .3], 'iron', { rot: [0, 0, 45] }); D('hinge_pin' + i, [-10, y - 1.7, Z0 - .6], [-8.6, y + 1.7, Z0 + 1], 'iron', { tone: .1 }); });
  D('plate7', [-2.4, 1.8, Z0 - .55], [2.4, 6, Z0 + .2], 'enamel', { trim: { t: 1, b: 1, l: 1, r: 1, mat: 'iron' }, glyph: { name: 'seven', faces: ['north'] } });
  D('slot', [-3, -4.6, Z0 - .5], [3, -2.6, Z0 + .2], 'iron', { paint: p => { if (p.k === 'north' && p.y > 0 && p.y < p.h - 1 && p.x > 1 && p.x < p.w - 2) p.useMat(p.c, 'black', .2, -1); } });
  D('knob_plate', [5.6, -1.6, Z0 - .4], [7.8, 1.8, Z0 + .2], 'iron'); D('knob', [5.9, -.7, Z0 - 1.9], [7.5, .9, Z0 - .3], 'edge');
  // a stray arrow and a horseshoe
  D('shoe_t', [-6.6, 11.4, Z0 - .5], [-3.4, 12.4, Z0 + .2], 'iron'); D('shoe_a', [-6.9, 8.9 + .8, Z0 - .5], [-5.9, 12.2, Z0 + .2], 'iron'); D('shoe_b', [-4.1, 8.9 + .8, Z0 - .5], [-3.1, 12.2, Z0 + .2], 'iron');
  const ar = { rot: [14, 24, 0], origin: [4.2, -7, Z0] }; D('arrow', [4, -7.2, Z0 - 7], [4.5, -6.7, Z0 + .6], 'wood', ar); D('fletch_a', [3.4, -7.1, Z0 - 7.6], [5.1, -6.8, Z0 - 5], 'linen', ar); D('fletch_b', [4.1, -7.8, Z0 - 7.6], [4.4, -6.1, Z0 - 5], 'wool', ar);
  // inside: Z-brace and arm straps
  D('brace_t', [-7.8, 7.4, Z1 - .2], [7.8, 9.8, Z1 + .8], 'doorBack'); D('brace_b', [-7.8, -10.4, Z1 - .2], [7.8, -8, Z1 + .8], 'doorBack'); D('brace_x', [-1.2, -10, Z1 - .2], [1.2, 9.4, Z1 + .7], 'doorBack', { rot: [0, 0, 34], origin: [0, -.4, Z1] });
  D('strap', [-2.4, -1.1, Z1 + .2], [2.6, 1.1, 2.2], 'leather', { skip: [] }); D('strap_arm', [-7.4, -2.6, Z1], [-5, 2.6, Z1 + 1.4], 'leather');

  // ================================================================ HATCHET. Authored along +Y, cutting edge towards +Z
  const wx = 8.6, wy = 11.2, wz = .2; B('weapon', 'hand_r', [wx, wy, wz], [-90, 0, 0], { ao: 'weapon' });
  const W = (n, a, b, m, o = {}) => F.box('weapon', n, [wx + a[0], wy + a[1], wz + a[2]], [wx + b[0], wy + b[1], wz + b[2]], m, o.origin ? Object.assign({}, o, { origin: [wx + o.origin[0], wy + o.origin[1], wz + o.origin[2]] }) : o);
  W('haft', [-.7, -5.4, -.8], [.7, 15.6, .8], 'wood', { tone: .06 }); W('haft_foot', [-.85, -6.8, -1.1], [.85, -4.8, 1.2], 'wood', { tone: .1 }); W('haft_wrap', [-.9, -2.6, -1], [.9, 3.6, 1], 'rope');
  W('head_poll', [-1.5, 11, -2.8], [1.5, 14.8, 1.4], 'iron'); W('head_cheek', [-1.1, 10.8, 1.2], [1.1, 15, 4], 'iron', { tone: .05 }); W('head_bit', [-.75, 9.8, 3.6], [.75, 15.6, 6], 'iron', { tone: .1 }); W('bit_beard', [-.6, 8.2, 4], [.6, 10.4, 6.4], 'iron', { tone: .1 });
  W('bit_edge', [-.35, 8, 5.8], [.35, 15.9, 7], 'edge'); W('wedge', [-.5, 15.4, -.6], [.5, 16.1, .6], 'edge');

  window.MODEL_BUILD = F.build();
  void smooth;
})();
