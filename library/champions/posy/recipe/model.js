/*
 * POSY, THE GOOSEBACK - geometry and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Uncommon: one small light (a storm lantern on a stick), one accent metal (brass). The goose is called Colonel. The goose is in charge.
 * `hips` and the legs belong to the goose; `spine` and everything above belong to the girl. The goose's neck hangs on the hips.
 */
(function () {
  const F = Forge, B = F.bone;
  F.begin('posy', { atlas: 416, density: 2, pad: 1, aoRays: 32, aoDist: 7, aoStrength: .54, aoSees: { goose: ['goose'], body: ['body', 'goose'], head: ['head'], none: [] } });

  // ---------------------------------------------------------------- palette (dark -> light, hue shifted)
  F.ramp('feather', ['#3b4259', '#666e88', '#98a0b4', '#c3c9d3', '#e0e3e6', '#f3f3ef', '#fffdf6']);
  F.ramp('slate', ['#1d2130', '#33394c', '#50586c', '#737c8e', '#9aa2b0', '#c3c8d0']);
  F.ramp('beak', ['#5a1f08', '#93380d', '#cc5c14', '#ee8425', '#ffad4c', '#ffd58e']);
  F.ramp('blue', ['#0f1c2e', '#1a3048', '#2a4a68', '#41698a', '#6590ad', '#97b8c9', '#cfe0e2']);
  F.ramp('mustard', ['#271a0c', '#4d3517', '#7d5a24', '#ab8032', '#d0a44a', '#ebc87c', '#f8e6b8']);
  F.ramp('rust', ['#210c0b', '#401713', '#66271d', '#8f3d2b', '#b45a3f', '#d2825f', '#ecb393']);
  F.ramp('cream', ['#3e2f27', '#6b5545', '#997f67', '#c4ab8b', '#e2cfae', '#f5e9cf', '#fffaf0']);
  F.ramp('iron', ['#0f1014', '#1b1c22', '#2b2d35', '#434750', '#646973', '#8d939c', '#c2c7cc']);
  F.ramp('brass', ['#241306', '#4a2b0c', '#7d5118', '#b07f2c', '#d8ab4c', '#f3d587', '#fff4cc']);
  F.ramp('skin', ['#44201a', '#743c2b', '#a66246', '#cf8c66', '#e9b48c', '#f8d6b4']);
  F.ramp('hair', ['#160d0c', '#2b1814', '#47281e', '#683e2b', '#8c5a3d', '#b58058']);
  F.ramp('leather', ['#170e0a', '#2c1b12', '#482d1d', '#68452d', '#8b6242', '#af855e']);
  F.ramp('wood', ['#1a100c', '#312016', '#4d3322', '#6e4b31', '#906944', '#b28b60', '#d2b286']);
  F.ramp('flame', ['#8a2c05', '#dc6a10', '#ffa42c', '#ffd468', '#fff3c4']);
  F.ramp('black', ['#050405', '#0d0b0c', '#171415', '#231f20']);

  F.mat('feather', { ramp: 'feather', painter: 'fur', rough: .92, base: .66, noise: .05, tuft: 5 });
  F.mat('down', { ramp: 'feather', painter: 'carved', rough: .95, base: .72, noise: .05 });
  F.mat('slate', { ramp: 'slate', painter: 'fur', rough: .9, base: .5, noise: .08, tuft: 6 });
  F.mat('beak', { ramp: 'beak', painter: 'carved', rough: .5, base: .58, noise: .06 });
  F.mat('coat', { ramp: 'blue', painter: 'quilt', rough: .95, base: .5, noise: .04, cell: 4.4, patches: ['blue', 'blue', 'blue', 'blue', 'mustard', 'blue', 'rust'], shared: 'coat' });
  F.mat('coatP', { ramp: 'blue', painter: 'cloth', rough: .94, base: .46, noise: .08 });
  F.mat('scarf', { ramp: 'mustard', painter: 'cloth', rough: .95, base: .58, noise: .08 });
  F.mat('mitt', { ramp: 'rust', painter: 'cloth', rough: .95, base: .54, noise: .08 });
  F.mat('rug', { ramp: 'cream', painter: 'quilt', rough: .95, base: .52, cell: 4, patches: ['rust', 'cream', 'mustard', 'blue'], shared: 'rug' });
  F.mat('linen', { ramp: 'cream', painter: 'cloth', rough: .94, base: .66, noise: .06 });
  F.mat('iron', { ramp: 'iron', painter: 'plate', metal: .75, rough: .5, base: .46, noise: .1, scratch: 1.4 });
  F.mat('brass', { ramp: 'brass', painter: 'gilt', metal: .9, rough: .34, base: .56, noise: .06 }); F.mat('gold', { ramp: 'brass', painter: 'gilt', metal: .9, rough: .34, base: .58, noise: .06 });
  F.mat('skin', { ramp: 'skin', painter: 'carved', rough: .68, base: .68, noise: .04 });
  F.mat('hair', { ramp: 'hair', painter: 'fur', rough: .88, base: .54, noise: .1, tuft: 6 });
  F.mat('leather', { ramp: 'leather', painter: 'leather', rough: .8, base: .5 });
  F.mat('wood', { ramp: 'wood', painter: 'wood', rough: .86, base: .58, along: 'v', knots: 1 });
  F.mat('black', { ramp: 'black', painter: 'flat', rough: .3, base: .2 });
  F.mat('white', { ramp: 'cream', painter: 'flat', rough: .5, base: .98 });
  F.mat('flame', { ramp: 'flame', painter: 'glow', base: .66, noise: .08, glow: 1 });

  const K = { k: { mat: 'black', t: .3, h: -.4 }, w: { mat: 'white', t: .98, h: .1 }, b: { mat: 'hair', t: .3, h: .2 }, m: { mat: 'skin', t: .2, h: -.4 }, p: { mat: 'skin', t: .5, h: .2 }, t: { mat: 'white', t: .95, h: 0 }, f: { mat: 'skin', t: .5, h: -.2 }, x: { mat: 'linen', t: .7, h: .1 } };
  F.glyph('face', ['.bbb...bbb..', '............', '.kk.....kk..', '.wk.....wk..', '.kk.....kk..', 'fpf.....pfp.', '............', '...mttttm...', '....mmmm....'], K);
  F.glyph('gap', ['x'], K);

  const barb = (k = 1) => p => { if (p.k !== 'up' && p.k !== 'down') { p.c.t -= (1 - p.y / p.h) * -.04 * k; if ((p.x + (p.y >> 1) * 2) % 5 === 0 && p.y % 3 === 0) p.c.t -= .1 * k; } else if (p.k === 'down') p.c.t -= .1; };
  const quill = p => { const end = p.k === 'south' || p.k === 'north', v = p.k === 'east' || p.k === 'west' ? p.x : p.y; void v; const z = p.pos[2]; if (z > 13.4) p.useMat(p.c, 'slate', .36, 0); else if (z > 12) p.c.t -= .16; if (!end && (p.k === 'east' || p.k === 'west') && p.y === p.h - 1) p.c.t -= .14; };

  // ---------------------------------------------------------------- skeleton
  B('root', null, [0, 0, 0]); B('hips', 'root', [0, 16, 1], [0, 0, 0], { ao: 'goose' });
  F.raise(2.6); B('spine', 'hips', [0, 23.6, 2.4], [0, 0, 0], { ao: 'body' }); B('chest', 'spine', [0, 27.6, 2.4], [0, 0, 0], { ao: 'body' }); B('neck', 'chest', [0, 33.4, 2]); B('head', 'neck', [0, 34.4, 1.6], [0, 0, 0], { ao: 'head' }); F.raise(0);

  // ================================================================ THE COLONEL: body
  const G = (n, a, b, m = 'feather', o = {}) => F.box('hips', n, a, b, m, Object.assign({ paint: barb() }, o));
  G('g_body', [-6.8, 12.8, -7], [6.8, 22.6, 7.6]); G('g_breast', [-5.8, 12.2, -10.4], [5.8, 21.4, -5]); G('g_breast_b', [-4.4, 13.4, -11.4], [4.4, 20, -9.6], 'down', { tone: .02 }); G('g_belly', [-5.4, 11.2, -6.4], [5.4, 13.6, 6.8], 'down', { tone: -.06 }); G('g_rump', [-5.8, 14.4, 6.6], [5.8, 22.4, 11.6]); G('g_ridge', [-4.6, 22, -6.6], [4.6, 23.2, 9]);
  B('tail', 'hips', [0, 19.4, 10.4], [0, 0, 0], { ao: 'goose' }); [[-3.6, -16], [0, 0], [3.6, 16]].forEach(([x, r], i) => { F.box('tail', 'tail' + i, [x - 2, 19.4 - Math.abs(r) / 20, 10], [x + 2, 21.4 - Math.abs(r) / 20, 17.4 - Math.abs(r) / 10], 'feather', { rot: [-26, r, 0], origin: [x, 19.6, 10.4], tone: i === 1 ? .06 : 0, paint: p => { if (p.pos[2] > 15.4) p.useMat(p.c, 'slate', .5, 0); } }); F.box('tail', 'tail_b' + i, [x - 1.7, 17.4, 9.6], [x + 1.7, 19.4, 14.6], 'down', { rot: [-18, r, 0], origin: [x, 18, 10], tone: -.06 }); });
  // decorated officer
  G('ribbon', [-1.5, 16.6, -12.1], [1.5, 20.4, -11.2], 'mitt', { paint: p => { if (p.x === 2 || p.x === 3) p.useMat(p.c, 'linen', .7, .1); } }); G('medal', [-1.9, 13.6, -12.5], [1.9, 17.2, -11.3], 'brass', { paint: p => { if (p.k === 'north') { const x = Math.abs(p.x - p.w / 2 + .5), y = Math.abs(p.y - p.h / 2 + .5); if (x + y < 1.6) p.c.t += .3; else if (x > 2.6 || y > 2.6) p.c.t -= .22; } } });
  // saddle blanket, girth, saddle, bedroll
  G('rug', [-7.1, 17.6, -4.2], [7.1, 23.7, 3.2], 'rug', { paint: p => { if (p.k !== 'up' && p.pos[1] < 18.2) p.useMat(p.c, 'scarf', (p.x % 2) ? .7 : .4, .2); } }); G('girth', [-7.3, 11, -3], [7.3, 23.2, -.8], 'leather', { paint: undefined }); G('girth_b', [-7.7, 15, -3.4], [-6.9, 17.4, -.4], 'brass', { paint: undefined }); G('saddle_b', [-4.6, 23, -2.6], [4.6, 25.4, 6.8], 'rug', { paint: undefined }); G('saddle', [-4, 25.2, -2.2], [4, 27, 6.4], 'leather', { paint: undefined }); G('cantle', [-4, 25.6, 5.8], [4, 29.4, 7.4], 'leather', { tone: .1, paint: undefined }); G('horn', [-1.2, 25.6, -3.6], [1.2, 28.6, -1.8], 'leather', { tone: .12, paint: undefined });
  G('roll', [-6, 22.6, 7.4], [6, 26, 10.8], 'coatP', { paint: p => { if (p.k === 'east' || p.k === 'west') { const d = Math.max(Math.abs(p.x - 3), Math.abs(p.y - 3)); p.c.t += d % 2 < 1 ? .2 : -.16; } } }); [-3.4, 3.4].forEach((x, i) => G('roll_s' + i, [x - .6, 22.4, 7.2], [x + .6, 26.3, 11.1], 'leather', { tone: .1, paint: undefined }));
  // neck: three segments and a head full of opinions
  B('gneck1', 'hips', [0, 19, -7], [0, 0, 0], { ao: 'goose' }); B('gneck2', 'gneck1', [0, 23.6, -7], [0, 0, 0], { ao: 'none' }); B('gneck3', 'gneck2', [0, 27.6, -7], [0, 0, 0], { ao: 'none' }); B('ghead', 'gneck3', [0, 31.6, -7], [0, 0, 0], { ao: 'none' }); B('gjaw', 'ghead', [0, 32.4, -10.6], [0, 0, 0], { ao: 'none' });
  F.box('gneck1', 'gn1', [-3, 17, -10], [3, 24.8, -4.2], 'feather', { noOcclude: true, paint: barb() }); F.box('gneck2', 'gn2', [-2.6, 22.6, -9.5], [2.6, 28.8, -4.5], 'feather', { tone: .02, paint: barb() }); F.box('gneck3', 'gn3', [-2.3, 26.8, -9.2], [2.3, 32.6, -4.8], 'feather', { tone: .03, paint: barb() });
  B('bow', 'gneck2', [0, 25, -7], [0, 0, 0], { ao: 'none' }); F.box('bow', 'strap', [-2.9, 24.4, -9.8], [2.9, 25.8, -4.2], 'leather', { tone: .06 }); F.cbox('bow', 'bell', [0, 23.7, -10.1], [1.8, 1.9, 1.8], 'brass');
  const N = (n, a, b, m = 'down', o = {}) => F.box('ghead', n, a, b, m, o);
  N('gh', [-2.9, 31, -11.2], [2.9, 36, -4.4], 'down', { tone: .02 }); N('gh_b', [-2.3, 35.6, -10.4], [2.3, 36.8, -5.4], 'down', { tone: .06 }); N('gh_tuft', [-.6, 36.4, -7], [.6, 38.2, -5.4], 'feather', { rot: [24, 0, 10] });
  N('bk_a', [-2.3, 32.4, -13.6], [2.3, 35, -10.8], 'beak', { tone: .04 }); N('bk_b', [-1.9, 32.4, -17], [1.9, 34.2, -13.2], 'beak', { paint: p => { if (p.k === 'down') { p.useMat(p.c, 'mitt', .3, 0); if ((p.x === 0 || p.x === p.w - 1) && p.y % 2) p.useMat(p.c, 'white', .9, 0); } if ((p.k === 'east' || p.k === 'west') && p.y === p.h - 1 && p.x % 2) p.c.t -= .3; } }); N('bk_n', [-1, 32.2, -17.7], [1, 33.6, -16.6], 'slate', { tone: -.1 }); N('bk_knob', [-1.2, 34.6, -12.4], [1.2, 36, -10.8], 'beak', { tone: -.1 });
  F.both(({ box }) => { box('ghead', 'nostril', [1.8, 33.5, -14.6], [2.1, 34, -13.6], 'black'); box('ghead', 'g_eye', [2.1, 33.6, -11.6], [3.2, 35.2, -9.8], 'black', { paint: p => { if (p.y === 0 && p.x === 1) p.useMat(p.c, 'white', 1, 0); } }); box('ghead', 'g_ring', [2, 33.1, -11.3], [3.05, 35.6, -9.3], 'beak', { tone: .1 }); box('ghead', 'g_brow', [1.3, 35, -12], [3.5, 36, -9], 'down', { rot: [0, 0, 24], origin: [2.4, 35.4, -10.4], tone: -.24 }); });
  F.box('gjaw', 'jaw_a', [-1.8, 31, -16.4], [1.8, 32.5, -10.4], 'beak', { tone: -.12, paint: p => { if (p.k === 'up') { p.useMat(p.c, 'mitt', .5, 0); if ((p.x === 0 || p.x === p.w - 1) && p.y % 2) p.useMat(p.c, 'white', .9, 0); } } }); F.box('gjaw', 'gtongue', [-.8, 32.3, -15.6], [.8, 33, -11.4], 'mitt', { tone: .2 });
  // wings: shoulder, blade (twists about its own length), tip
  F.both(({ bone, box, s }) => {
    bone('wing', 'hips', [6.8, 21, 3], [0, 0, 0], { ao: 'none' }); bone('wingp', 'wing_$', [7.2, 21, 3], [0, 0, 0], { ao: 'none' }); bone('wtip', 'wingp_$', [7.4, 20.6, 10.4], [0, 0, 0], { ao: 'none' });
    box('wingp_$', 'w_arm', [6.6, 18.4, 2], [8.3, 22.6, 11.4], 'feather', { tone: .04, paint: barb(.8) }); box('wingp_$', 'w_cov', [6.8, 16, 2.8], [8, 19, 11], 'feather', { paint: barb(.8) });
    [3, 5.8, 8.6].forEach((z, i) => box('wingp_$', 'w_sec' + i, [6.95 + i * .04, 13.2 - i * .3, z], [7.75, 17, z + 3], 'feather', { tone: -.05 + (i % 2) * .05, paint: p => { if (p.k !== 'up' && p.pos[1] < 14.2) p.c.t -= .16; } }));
    [[0, 21.8, 18], [1, 19.8, 17.6], [2, 17.8, 16.6], [3, 15.8, 15.2]].forEach(([i, y, z]) => box('wtip_$', 'w_pri' + i, [7 + i * .05, y - 2.6, 9.8], [7.9 - i * .05, y + .2, z], 'feather', { rot: [-3 - i * 3, 0, 0], origin: [7.4, y - 1, 10], tone: .02 - (i % 2) * .05, paint: quill }));
  });

  // ================================================================ POSY
  F.raise(2.6); F.box('spine', 'seat', [-4.4, 23.4, -.8], [4.4, 26.4, 5.8], 'coatP'); F.box('spine', 'waist', [-4.3, 25.6, -1], [4.3, 29, 5.8], 'coat'); F.box('spine', 'belt', [-4.7, 25.6, -1.4], [4.7, 27, 6.2], 'leather'); F.cbox('spine', 'buckle', [0, 26.3, -1.6], [2.2, 2, .7], 'brass');
  F.box('chest', 'torso', [-4.7, 28.2, -1.3], [4.7, 34, 6], 'coat'); F.box('chest', 'placket', [-.9, 27, -1.8], [.9, 33, -1.1], 'coatP', { tone: .12, paint: p => { if (p.k === 'north' && p.y % 4 === 2 && p.x > 0 && p.x < p.w - 1) p.useMat(p.c, 'wood', .8, .2); } });
  F.both(({ bone, box, s }) => { // coat tails over the goose, legs astride
    bone('coat_s', 'spine', [4.6, 25.8, 2.6], [0, 0, 24], { ao: 'none' }); box('coat_s_$', 'coat_s', [4.2, 19.8, -.8], [5.2, 26.2, 5.6], 'coat', { paint: p => { if (p.k !== 'up' && p.pos[1] < 20.8) p.useMat(p.c, 'linen', .66, .2); } });
    bone('rleg', 'spine', [4, 24.6, .6], [0, 0, 0], { ao: 'none' }); box('rleg_$', 'r_thigh', [2.6, 22.8, -2.6], [8.4, 25.8, 1.6], 'coatP', { tone: -.04, rot: [0, 12, 0], origin: [4, 24, 0] }); bone('rshin', 'rleg_$', [8, 24, -1.4], [0, 0, 0], { ao: 'none' }); box('rshin_$', 'r_sock', [7.2, 17.4, -2.8], [9.8, 24.6, .2], 'linen', { paint: p => { if (p.k !== 'up' && Math.floor(p.y / 2) % 2) p.useMat(p.c, 'mitt', .56, .1); } }); box('rshin_$', 'r_boot', [6.9, 14.4, -3.2], [10.1, 19, .6], 'leather'); box('rshin_$', 'r_cuff', [6.7, 18, -3.4], [10.3, 19.4, .8], 'leather', { tone: .16 }); box('rshin_$', 'r_toe', [6.9, 14.2, -5.8], [10.1, 16.8, -2.8], 'leather', { tone: .06 }); box('rshin_$', 'r_sole', [6.7, 13.6, -6], [10.3, 14.6, .8], 'leather', { tone: -.2 });
  });
  // scarf, longer than she is
  F.box('chest', 'scarf_a', [-5, 32.6, -2], [5, 35.4, 6.4], 'scarf'); F.box('chest', 'scarf_b', [-4.2, 31.6, -2.6], [4.4, 33.8, -1], 'scarf', { tone: .06, rot: [0, 0, -6] });
  B('scarf1', 'chest', [-3.4, 33.6, 6], [0, 0, 0], { ao: 'none' }); B('scarf2', 'scarf1', [-3.4, 28.6, 7], [0, 0, 0], { ao: 'none' }); B('scarf3', 'scarf2', [-3.4, 23.6, 7.4], [0, 0, 0], { ao: 'none' }); const stripe = p => { if (p.k !== 'up' && p.k !== 'down') { const y = Math.floor(p.pos[1]); if (y % 5 === 0) p.useMat(p.c, 'mitt', .56, .1); } }; F.box('scarf1', 'sc1', [-5.2, 28, 6.4], [-1.6, 34.4, 7.5], 'scarf', { paint: stripe }); F.box('scarf2', 'sc2', [-5.2, 23, 6.9], [-1.6, 29.2, 7.9], 'scarf', { paint: stripe }); F.box('scarf3', 'sc3', [-5.2, 18.6, 6.7], [-1.6, 24.2, 7.7], 'scarf', { paint: stripe }); [-4.8, -3.7, -2.6].forEach((x, i) => F.box('scarf3', 'fr' + i, [x, 17, 6.9], [x + .7, 18.9, 7.5], 'scarf', { tone: .1 }));

  const H = (n, a, b, m, o) => F.box('head', n, a, b, m, o);
  H('skull', [-3.7, 34, -2.6], [3.7, 40.4, 4.4], 'skin', { glyph: { name: 'face', faces: ['north'], dy: 2 } }); H('nose', [-.8, 36, -3.3], [.7, 37.2, -2.5], 'skin', { tone: .1 }); H('hair_b', [-4, 34.6, 1.6], [4, 40.6, 5.2], 'hair'); H('bangs', [-3.9, 38.8, -3.2], [3.9, 40.6, -1.6], 'hair', { tone: .08 }); H('bang_b', [-.4, 37.8, -3.3], [2.4, 39.8, -2.4], 'hair', { rot: [0, 0, 18], tone: .14 }); H('bang_c', [-3, 38, -3.2], [-1, 39.6, -2.4], 'hair', { rot: [0, 0, -12], tone: .02 });
  F.both(({ bone, box, s }) => { box('head', 'ear', [3.5, 36, -.4], [4.3, 38, 1], 'skin'); bone('braid', 'head', [4, 36, 2.4], [0, 0, 0], { ao: 'none' }); box('braid_$', 'br_a', [3.6, 31.4, 1.4], [5.6, 36.8, 3.4], 'hair', { rot: [0, 0, 22], origin: [4.2, 36.4, 2.4], tone: .06 }); box('braid_$', 'br_t', [3.5, 30.4, 1.2], [5.7, 31.8, 3.6], 'mitt', { rot: [0, 0, 22], origin: [4.2, 36.4, 2.4], tone: .1 }); box('braid_$', 'br_b', [3.8, 28.8, 1.6], [5.4, 30.8, 3.2], 'hair', { rot: [0, 0, 22], origin: [4.2, 36.4, 2.4], tone: .14 }); });
  // the good saucepan
  B('pan', 'head', [0, 40, .8], [4, 0, 4], { ao: 'none' }); const P = (n, a, b, m = 'iron', o) => F.box('pan', n, a, b, m, o); P('pn_rim', [-5.2, 40, -4], [5.2, 41.4, 6], 'iron', { tone: .14 }); P('pn_a', [-4.7, 41, -3.5], [4.7, 45.2, 5.5]); P('pn_b', [-4.1, 45, -2.9], [4.1, 46, 4.9], 'iron', { tone: .06 }); P('pn_h', [-.8, 41.6, 5.2], [.8, 43, 13.4], 'iron', { rot: [10, 0, 0], origin: [0, 42, 5.4], tone: .06 }); P('pn_he', [-1.1, 41.4, 11.4], [1.1, 43.3, 14.6], 'wood', { rot: [10, 0, 0], origin: [0, 42, 5.4] }); [[-2.6, 43], [2.6, 43]].forEach(([x, y], i) => P('pn_r' + i, [x - .5, y, -3.9], [x + .5, y + 1, -3.3], 'brass')); P('pn_strap', [-4.2, 33.6, -.4], [-3.6, 40, .8], 'leather'); P('pn_strap2', [3.6, 33.6, -.4], [4.2, 40, .8], 'leather');

  F.both(({ bone, box, s }) => {
    bone('upperarm', 'chest', [5.2, 32, 2.2], [0, 0, 36], { ao: 'none' }); bone('forearm', 'upperarm_$', [5.5, 26.6, 2.2]); bone('hand', 'forearm_$', [5.5, 21.4, 2.2]);
    box('upperarm_$', 'sl_a', [3.7, 26, .2], [7.3, 33, 4.2], 'coatP', { tone: .08 }); box('forearm_$', 'sl_b', [3.6, 21.8, 0], [7.4, 27.4, 4.4], 'coatP', { tone: .12 }); box('forearm_$', 'sl_c', [3.4, 21, -.2], [7.6, 23.2, 4.6], 'linen'); F.fist(box, 'hand_$', [5.5, 21.4, 2.2], 'mitt', .78);
  });

  // ================================================================ THE CARROT: a fishing rod with a storm lantern. Rod along +Y, lantern hangs along -Z
  const gk = .78 * 3.2, wp = [5.5, 21.4 - gk, 2.2]; B('weapon', 'hand_r', wp, [-90, 0, 0], { ao: 'none' }); const W = F.local('weapon', wp);
  W('rod_a', [-.7, -7, -.7], [.7, 4, .7], 'wood'); W('rod_w', [-.9, -2.6, -.9], [.9, 2.6, .9], 'leather', { paint: p => { if ((p.x + p.y) % 4 === 0) p.c.t -= .2; } }); W('rod_b', [-.55, 3.6, -.55], [.55, 14, .55], 'wood', { tone: .06 }); W('rod_c', [-.4, 13.4, -.4], [.4, 23, .4], 'wood', { tone: .12, rot: [5, 0, 0], origin: [0, 13.6, 0] }); W('rod_e', [-.8, 6.6, -.8], [.8, 7.8, .8], 'brass'); W('rod_f', [-.7, 21.6, -1.6], [.7, 22.8, -.2], 'brass');
  B('lantern', 'weapon', [wp[0], wp[1] + 22.2, wp[2] - 1.2], [0, 0, 0], { ao: 'none' }); const L = F.local('lantern', [wp[0], wp[1] + 22.2, wp[2] - 1.2]);
  L('ln_cord', [-.25, -.25, -3.4], [.25, .25, 0], 'leather', { tone: .2 }); L('ln_bail_t', [-2, -.4, -3.8], [2, .4, -3], 'brass'); [-1, 1].forEach(s => L('ln_bail' + s, [s * 2.2 - .35, -.35, -8], [s * 2.2 + .35, .35, -3.2], 'brass')); L('ln_cap', [-1.3, -1.3, -5.2], [1.3, 1.3, -4.2], 'brass', { tone: .12 }); L('ln_top', [-2.2, -2.2, -6.4], [2.2, 2.2, -5], 'brass'); L('ln_glass', [-1.7, -1.7, -10.4], [1.7, 1.7, -6.2], 'flame', { noOcclude: true, paint: p => { if (p.k === 'up' || p.k === 'down') return; const d = Math.hypot((p.x + .5) / p.w - .5, (p.y + .5) / p.h - .5); p.c.t = Math.max(.3, .98 - d * .9); p.c.e = Math.max(.35, 1 - d); } }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, y], i) => L('ln_p' + i, [x * 1.75 - .3, y * 1.75 - .3, -10.6], [x * 1.75 + .3, y * 1.75 + .3, -6], 'brass', { tone: -.1 })); L('ln_base', [-2.4, -2.4, -11.8], [2.4, 2.4, -10.2], 'brass', { tone: -.04 }); L('ln_foot', [-1.8, -1.8, -12.6], [1.8, 1.8, -11.6], 'iron');

  B('glow', 'lantern', [wp[0], wp[1] + 22.2, wp[2] - 9.5], [0, 0, 0], { ao: 'none' });
  F.raise(0);

  // ================================================================ GOOSE LEGS
  F.both(({ bone, box, s }) => {
    bone('thigh', 'hips', [3.6, 13.6, 1.4], [0, 0, 0], { ao: 'none' }); bone('shin', 'thigh_$', [3.6, 8.4, 1.4], [0, 0, 0], { ao: 'none' }); bone('foot', 'shin_$', [3.6, 2, 1.4], [0, 0, 0], { ao: 'none' });
    box('thigh_$', 'g_th', [1.4, 8.6, -1.2], [5.8, 14.6, 4], 'feather', { paint: barb(.8) }); box('thigh_$', 'g_th2', [2.2, 7.4, -.2], [5, 9.4, 3], 'down', { tone: -.08 }); box('shin_$', 'g_sh', [2.8, 1.6, .6], [4.4, 8.8, 2.2], 'beak', { paint: p => { if (p.y % 3 === 0) p.c.t -= .12; } }); box('shin_$', 'g_kn', [2.5, 7.6, .3], [4.7, 9, 2.5], 'beak', { tone: .06 });
    box('foot_$', 'g_web', [1.2, 0, -4.4], [6, .7, 1.6], 'beak', { tone: -.12 }); [[-20, 1.9], [0, 3.6], [20, 5.3]].forEach(([r, x], i) => box('foot_$', 'g_toe' + i, [x - .65, 0, -5.4], [x + .65, 1.3, 1.4], 'beak', { rot: [0, -r, 0], origin: [3.6, 0, 1.4], tone: .06 })); box('foot_$', 'g_heel', [2.7, 0, 1], [4.5, 2.4, 3], 'beak', { tone: .02 });
  });
  window.MODEL_BUILD = F.build();
})();
