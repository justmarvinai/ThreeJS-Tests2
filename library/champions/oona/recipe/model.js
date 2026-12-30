/*
 * OONA, THE LAST STOVE - geometry and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Uncommon: one small light (the fire door above her head), one accent metal (brass rails). She saved the stove. The cat was already on it.
 */
(function () {
  const F = Forge, B = F.bone;
  F.begin('oona', { atlas: 416, density: 2, pad: 1, aoRays: 32, aoDist: 7, aoStrength: .58, aoSees: { body: ['body'], cloth: ['cloth', 'body'], stove: ['stove'], weapon: ['weapon'], none: [] } });

  // ---------------------------------------------------------------- palette (dark -> light, hue shifted)
  F.ramp('glaze', ['#0a1c1c', '#113230', '#1b4d46', '#2c6e5f', '#4a937b', '#82bb9d', '#cde8cf']);
  F.ramp('cream', ['#3e2f27', '#6b5545', '#997f67', '#c4ab8b', '#e2cfae', '#f5e9cf', '#fffaf0']);
  F.ramp('iron', ['#0f1014', '#1b1c22', '#2b2d35', '#434750', '#646973', '#8d939c', '#c2c7cc']);
  F.ramp('brass', ['#241306', '#4a2b0c', '#7d5118', '#b07f2c', '#d8ab4c', '#f3d587', '#fff4cc']);
  F.ramp('rust', ['#210c0b', '#401713', '#66271d', '#8f3d2b', '#b45a3f', '#d2825f', '#ecb393']);
  F.ramp('mustard', ['#271a0c', '#463218', '#6f5226', '#977334', '#ba944b', '#d6b678', '#ecd8a9']);
  F.ramp('wool', ['#14141c', '#23242f', '#353747', '#4c4f62', '#686c80', '#8c91a2']);
  F.ramp('skin', ['#44201a', '#743c2b', '#a66246', '#cf8c66', '#e9b48c', '#f8d6b4']);
  F.ramp('hair', ['#2a0f08', '#4c1d0d', '#763115', '#a04c22', '#c57038', '#e39c60']);
  F.ramp('leather', ['#170e0a', '#2c1b12', '#482d1d', '#68452d', '#8b6242', '#af855e']);
  F.ramp('wood', ['#1a100c', '#312016', '#4d3322', '#6e4b31', '#906944', '#b28b60', '#d2b286']);
  F.ramp('cat', ['#1e1a1c', '#373134', '#574e50', '#7c7170', '#a4978f', '#cbbfb0', '#efe7da']);
  F.ramp('broth', ['#4d2207', '#8a450f', '#c67a1f', '#e9ab42', '#f8d583']);
  F.ramp('fire', ['#4a0d05', '#a82a08', '#ee6a16', '#ffb045', '#ffeaae']);
  F.ramp('black', ['#050405', '#0d0b0c', '#171415', '#231f20']);

  F.mat('tile', { ramp: 'glaze', painter: 'flat', rough: .2, base: .52, noise: .05 });
  F.mat('cream', { ramp: 'cream', painter: 'flat', rough: .3, base: .7 });
  F.mat('iron', { ramp: 'iron', painter: 'plate', metal: .75, rough: .52, base: .42, noise: .14, scratch: 1.4 });
  F.mat('ironD', { ramp: 'iron', painter: 'plate', metal: .7, rough: .6, base: .28, noise: .12, scratch: 1 });
  F.mat('brass', { ramp: 'brass', painter: 'gilt', metal: .9, rough: .34, base: .56, noise: .06 }); F.mat('gold', { ramp: 'brass', painter: 'gilt', metal: .9, rough: .34, base: .58, noise: .06 });
  F.mat('dress', { ramp: 'rust', painter: 'cloth', rough: .94, base: .4, noise: .1 });
  F.mat('scarf', { ramp: 'mustard', painter: 'cloth', rough: .94, base: .6, noise: .08 });
  F.mat('shawl', { ramp: 'mustard', painter: 'quilt', rough: .95, base: .54, cell: 3.4, patches: ['mustard', 'cream', 'mustard', 'rust'], shared: 'shawl' });
  F.mat('mitt', { ramp: 'mustard', painter: 'quilt', rough: .95, base: .54, cell: 2.4, patches: ['mustard'], shared: 'mitt' });
  F.mat('linen', { ramp: 'cream', painter: 'cloth', rough: .94, base: .64, noise: .08 });
  F.mat('wool', { ramp: 'wool', painter: 'cloth', rough: .95, base: .48, noise: .1 });
  F.mat('skin', { ramp: 'skin', painter: 'carved', rough: .68, base: .66, noise: .05 });
  F.mat('hair', { ramp: 'hair', painter: 'fur', rough: .88, base: .54, noise: .12, tuft: 7 });
  F.mat('leather', { ramp: 'leather', painter: 'leather', rough: .8, base: .48 });
  F.mat('wood', { ramp: 'wood', painter: 'wood', rough: .86, base: .56 });
  F.mat('cat', { ramp: 'cat', painter: 'fur', rough: .97, base: .44, noise: .1, tuft: 4 });
  F.mat('broth', { ramp: 'broth', painter: 'flat', rough: .2, base: .66 });
  F.mat('black', { ramp: 'black', painter: 'flat', rough: .85, base: .3 });
  F.mat('white', { ramp: 'cream', painter: 'flat', rough: .5, base: .97 });
  F.mat('fire', { ramp: 'fire', painter: 'glow', base: .66, noise: .16, glow: 1 });
  F.mat('coal', { ramp: 'fire', painter: 'glow', base: .4, noise: .2, glow: .5 });

  const K = { k: { mat: 'black', t: .3, h: -.4 }, w: { mat: 'white', t: .97, h: .1 }, b: { mat: 'hair', t: .3, h: .4 }, m: { mat: 'skin', t: .26, h: -.4 }, p: { mat: 'skin', t: .5, h: .1 }, f: { mat: 'skin', t: .46, h: 0 }, s: { dt: -.14 }, c: { mat: 'cream', t: .74, h: .3 }, y: { mat: 'brass', t: .6, h: .3 } };
  F.glyph('eyes', ['.bbb....bbb.', 'b..........b', '..wk....kw..', '..kk....kk..', 'pp.s....s.pp', 'fp........pf'], K);
  F.glyph('mouth', ['m....m', '.mmmm.', '..pp..'], K);
  F.glyph('catface', ['k..k', '....', '.pp.'], K); F.glyph('catsleep', ['.kk..kk.', '...pp...'], K);
  F.glyph('sprig', ['.c.c.', '.ccc.', '.ccc.', 'c.c.c', '.ccc.', '..c..'], K);

  // glazed tiles, 4 units square, running across every box of the stove. Some cracked, some smoked black
  const tiles = (soot = 40) => p => {
    if (p.k === 'up' || p.k === 'down') return; const side = p.k === 'east' || p.k === 'west', u = ((side ? p.pos[2] - 1 : p.pos[0] + 2) + 80) / 4, v = (p.pos[1] - 17) / 4 + 20, cu = Math.floor(u), cv = Math.floor(v), x = Math.floor((u - cu) * 8), y = 7 - Math.floor((v - cv) * 8), id = Math.abs(Math.sin(cu * 12.9 + cv * 78.2 + (side ? 5 : 0)) * 43758) % 1;
    if (x === 0 || y === 7) { p.useMat(p.c, 'black', .8, -.8); return; } p.c.t = .5 + (id - .5) * .16 + (y < 2 ? .14 : y > 5 ? -.1 : 0) + (x === 1 ? .08 : 0) + (p.hash(2) - .5) * .05; p.c.h = (x === 1 || y === 0 || x === 7 || y === 6) ? .2 : .6; p.c.r = .16 + p.hash(4) * .1;
    const m = ['..c.c..', '..ccc..', '..ccc..', '.c.c.c.', '..ccc..', '...c...'][y - 0]; if ((cu + cv) % 2 === 0 && m && m[x - 1] === 'c') p.useMat(p.c, 'cream', .68 + (id - .5) * .1, .5); if (id > .82 && Math.abs(x - y - Math.round(p.noise(.5) * 2)) < 1) { p.c.t -= .3; p.c.h = -.6; } const s = (p.pos[1] - soot) / 6 + p.noise(.3) - .3; if (s > 0) { p.c.t -= Math.min(.3, s * .3); p.c.r += .2; }
  };
  const ragged = (lvl, k = 1.4) => p => { if (p.k === 'up' || p.k === 'down') return; const d = p.pos[1] - lvl; if (d < .55) p.useMat(p.c, 'linen', .6, .3); else if (d < 1.1) p.c.t -= .16; };

  // ---------------------------------------------------------------- skeleton: about four and a half heads, wide, made for carrying
  B('root', null, [0, 0, 0]); B('hips', 'root', [0, 14.6, 0]); B('spine', 'hips', [0, 17, 0]); B('chest', 'spine', [0, 21.4, 0]); B('neck', 'chest', [0, 29.4, -1]); B('head', 'neck', [0, 30.8, -1.2]);

  // ================================================================ HIPS and skirt
  F.box('hips', 'pelvis', [-5.4, 11.4, -4], [5.4, 16.4, 4], 'dress'); F.box('hips', 'belt', [-6.2, 15, -4.8], [6.2, 17.2, 4.8], 'leather'); F.cbox('hips', 'buckle', [0, 16.1, -5.1], [3, 2.8, .8], 'brass', { paint: p => { if (p.k === 'north' && p.x > 0 && p.x < p.w - 1 && p.y > 0 && p.y < p.h - 1) p.useMat(p.c, 'leather', .3, -.8); } });
  const panel = (name, x0, x1, z, out, len, top = 15.4) => { B(name, 'hips', [(x0 + x1) / 2, top, z], [0, 0, 0], { ao: 'cloth' }); F.box(name, name + '_a', [x0, top - len, z - .45], [x1, top + .4, z + .45], 'dress', { paint: ragged(top - len) }); F.box(name, name + '_b', [x0 + .9, top - len + 2.4, z + out * .5 - .35], [x1 - .9, top + .2, z + out * .5 + .35], 'dress', { tone: .07, paint: ragged(top - len + 2.4) }); };
  panel('skirt_fr', .2, 5.8, -4.5, -1, 9.4); panel('skirt_fl', -5.8, -.2, -4.5, -1, 8.6); panel('skirt_br', .1, 6, 4.5, 1, 10); panel('skirt_bl', -6, -.1, 4.5, 1, 10);
  F.both(({ bone, box, s }) => { bone('skirt_s', 'hips', [5.8, 15.4, 0], [0, 0, 6], { ao: 'cloth' }); box('skirt_s_$', 'skirt_s', [5.4, 6.2, -4.3], [6.3, 15.8, 4.3], 'dress', { tone: -.03, paint: ragged(6.2) }); });
  // things on the belt: a tea towel, a whisk, a bunch of garlic
  B('towel', 'hips', [-5.4, 15.8, -4.6], [0, 0, 0], { ao: 'cloth' }); F.box('towel', 'towel', [-7, 8.4, -5.6], [-3.4, 16.2, -4.9], 'linen', { paint: p => { const y = p.pos[1]; if ((y > 9.4 && y < 10) || (y > 10.6 && y < 11.2)) p.useMat(p.c, 'dress', .56, .2); } }); F.box('towel', 'towel_f', [-6.6, 11, -6.1], [-3.8, 16.4, -5.4], 'linen', { tone: .06 });
  [[6.2, 12.6, -2.6], [7.1, 11.4, -1.4], [6.4, 10.6, -2.8], [7.2, 13.2, -2.4]].forEach((c, i) => F.cbox('hips', 'garlic' + i, c, [1.6, 1.7, 1.6], 'linen', { rot: [0, i * 30, i * 9], tone: .1 })); F.box('hips', 'garlic_s', [6.3, 12.8, -2.8], [7, 16, -2], 'wood', { tone: .2 });

  // ================================================================ TORSO: bodice, rolled sleeves, quilted shawl under the straps
  F.box('spine', 'belly', [-5.4, 16, -4.4], [5.4, 22.4, 4], 'dress', { tone: -.02 }); F.box('chest', 'ribs', [-6, 21, -4.2], [6, 29.4, 3.8], 'dress'); F.box('chest', 'bust', [-5, 21.8, -5.3], [5, 26, -3.8], 'dress', { tone: .05 });
  F.box('chest', 'bib', [-3, 17.6, -5.65], [3, 26.4, -5], 'linen', { paint: p => { if (p.k === 'north' && p.y > 1 && p.x === (p.w >> 1) - 1 + (p.y >> 1) % 2) p.useMat(p.c, 'leather', .4, -.4); if (p.noise(.28, 7) > .74) p.c.t -= .16; } });
  F.box('chest', 'collar', [-4.4, 28, -4.2], [4.4, 30.6, 3], 'linen', { tone: .06 }); F.box('chest', 'throat', [-2, 28.8, -4.6], [2, 31.4, -1], 'skin', { tone: -.12 });
  F.both(({ box }) => { box('chest', 'shawl_f', [1.8, 24.4, -5.9], [7, 30, -4.6], 'shawl', { rot: [0, 0, 13], origin: [4, 30, -5] }); box('chest', 'shawl_top', [2.6, 28.4, -4.9], [8.2, 30.6, 4.4], 'shawl', { rot: [0, 0, -9], tone: .05 }); box('chest', 'strap', [3.6, 20, -6.5], [6, 30.8, -5.6], 'leather'); box('chest', 'strap_top', [3.6, 30.2, -6.1], [6, 31.3, 5.4], 'leather', { tone: .08 }); box('chest', 'strap_b', [3.2, 23.6, -6.9], [6.4, 25.8, -5.8], 'brass'); box('chest', 'strap_s', [5.6, 19.4, -5.8], [6.9, 21.4, 5], 'leather', { tone: -.06 }); });
  F.box('chest', 'shawl_knot', [-2, 23.6, -6.7], [1.6, 26.4, -5.2], 'shawl', { rot: [0, 0, 24], tone: .06 });
  B('tassel', 'chest', [-.4, 24, -6.2], [0, 0, 0], { ao: 'none' }); F.box('tassel', 'tassel_a', [-1.9, 18.6, -6.6], [.1, 24.4, -5.9], 'shawl', { rot: [0, 0, -7] }); F.box('tassel', 'tassel_b', [.1, 19.8, -6.9], [1.8, 24.4, -6.2], 'shawl', { rot: [0, 0, 9], tone: .05 });

  // ================================================================ HEAD
  const H = (n, a, b, m, o) => F.box('head', n, a, b, m, o);
  H('skull', [-3.6, 30.4, -5.2], [3.6, 37.4, 1.8], 'skin', { glyph: [{ name: 'eyes', faces: ['north'], dy: -1 }, { name: 'mouth', faces: ['north'], dy: 5 }] }); H('jaw', [-3, 29.8, -5], [3, 31, .4], 'skin', { tone: -.05 }); H('nose', [-.8, 33, -6.1], [.8, 34.6, -5], 'skin', { tone: .08 });
  H('hair_f', [-3.9, 36, -5.7], [3.9, 37.6, -3.6], 'hair', { tone: .06 }); H('curl_a', [-2.9, 35.2, -5.9], [-.6, 37.2, -5], 'hair', { rot: [0, 0, 24], tone: .12 }); H('curl_b', [1.2, 35.6, -5.8], [3.4, 37.2, -5], 'hair', { rot: [0, 0, -14], tone: .04 });
  F.both(({ box }) => { box('head', 'ear', [3.4, 32.4, -2.4], [4.4, 34.8, -.8], 'skin'); box('head', 'ring', [3.9, 31.6, -2], [4.5, 32.6, -1.2], 'brass'); box('head', 'temple', [3.1, 33.6, -5.2], [4.1, 37, -2], 'hair'); });
  H('ker_a', [-4.2, 36.8, -4.9], [4.2, 39.2, 2.6], 'scarf', { paint: p => { if ((p.x + (p.y >> 1) * 3) % 6 === 2 && p.y % 3 === 1) p.useMat(p.c, 'white', .9, .2); } }); H('ker_b', [-4, 32, .6], [4, 37.8, 3.2], 'scarf', { tone: -.05 }); H('ker_c', [-3.4, 38.8, -3.6], [3.4, 40, 1.6], 'scarf', { tone: .06 });
  B('knot', 'head', [0, 39, -4.6], [0, 0, 0], { ao: 'none' }); F.box('knot', 'knot', [-1.3, 38, -5.8], [1.3, 40.2, -4], 'scarf', { tone: .1 }); F.both(({ box }) => box('knot', 'knot_e', [.6, 38.8, -5.4], [4.2, 40.6, -4.4], 'scarf', { rot: [0, 0, 24], origin: [.6, 39.4, -5], tone: .06 }));
  B('braid', 'head', [-3.6, 32.4, -1.2], [0, 0, 0], { ao: 'none' }); B('braid2', 'braid', [-5, 27.6, -4.6], [0, 0, 0], { ao: 'none' });
  F.box('braid', 'braid_a', [-5.4, 27, -4.4], [-3.2, 33, -2.2], 'hair', { rot: [16, 0, -10], origin: [-4, 32, -2.4] }); F.box('braid2', 'braid_b', [-6, 22.8, -6.9], [-3.9, 27.8, -4.9], 'hair', { tone: .05 }); F.box('braid2', 'braid_t', [-5.9, 22, -7], [-4, 23.4, -4.8], 'dress', { tone: .2 }); F.box('braid2', 'braid_c', [-5.7, 19.8, -6.6], [-4.2, 22.4, -5.2], 'hair', { tone: .12 });

  // ================================================================ THE STOVE. Hangs on her chest bone; its own light looks out over her head
  B('stove', 'chest', [0, 30, 6], [0, 0, 0], { ao: 'stove' }); const O = (n, a, b, m, o) => F.box('stove', n, a, b, m, o);
  O('st_base', [-8.6, 14, 5.2], [8.6, 16.4, 16.4], 'iron'); O('st_low', [-8.2, 16.2, 5.6], [8.2, 36.4, 16], 'tile', { paint: tiles() }); F.raise(2.8); O('st_corn', [-9.4, 33, 4.6], [9.4, 34.8, 17], 'iron', { tone: .06 }); O('st_rail', [-9, 34.6, 4.9], [9, 35.6, 16.6], 'brass'); F.raise(0);
  F.both(({ box }) => { box('stove', 'st_post_f', [7.4, 15.4, 4.8], [9, 36.8, 6.6], 'iron'); box('stove', 'st_post_b', [7.4, 15.4, 15], [9, 36.8, 16.8], 'iron'); box('stove', 'st_foot', [5.6, 11.4, 6], [8.2, 14.4, 8.6], 'iron', { rot: [0, 0, 8] }); box('stove', 'st_foot_b', [5.6, 11.4, 13], [8.2, 14.4, 15.6], 'iron', { rot: [0, 0, 8] }); });
  F.raise(2.8); O('st_up', [-6.8, 35.2, 5.8], [6.8, 46, 15.4], 'tile', { paint: tiles(38) }); O('st_top', [-7.8, 45.6, 4.8], [7.8, 47.2, 16.4], 'iron', { tone: .06 }); O('st_top_rail', [-7.4, 47, 5.2], [7.4, 47.9, 16], 'brass');
  O('st_frame_t', [-5.2, 44, 4.8], [5.2, 45.4, 6.2], 'iron'); O('st_frame_b', [-5.2, 36.4, 4.8], [5.2, 37.8, 6.2], 'iron'); F.both(({ box }) => box('stove', 'st_frame', [4, 36.4, 4.8], [5.2, 45.4, 6.2], 'iron'));
  const lick = p => { const v = 1 - p.y / p.h, w = p.noise(.5, 3) * .6 + p.noise(.9, 8) * .4; if (p.y > p.h - 4 && ((p.x >> 2) + (p.y > p.h - 3 ? 1 : 0)) % 2) { p.useMat(p.c, 'black', .6, .2); return; } p.c.t = Math.max(.2, 1 - v * .6 - w * .42); p.c.e = Math.max(.2, 1 - v * .7); };
  O('st_fire', [-4.2, 37.6, 5.2], [4.2, 44.2, 5.7], 'fire', { paint: lick, noOcclude: true });
  F.raise(0); O('st_vent', [-5.4, 18, 16.05], [5.4, 22, 16.6], 'iron', { paint: p => { if (p.k === 'south' && p.y > 1 && p.y < p.h - 2 && p.x % 4 > 1) p.useMat(p.c, 'coal', .5, -.4); } }); O('st_plate', [-4, 24.4, 16], [4, 31, 16.7], 'iron', { glyph: { name: 'sprig', faces: ['south'] }, trim: { t: 1, b: 1, l: 1, r: 1, mat: 'brass' } });
  F.raise(2.8); B('door', 'stove', [-4.4, 41, 4.9], [0, 0, 0], { ao: 'stove' }); const D = (n, a, b, m, o) => F.box('door', n, a, b, m, o);
  D('door', [-4.5, 37.4, 3.9], [4.5, 44.4, 4.9], 'ironD', { paint: p => { if (p.k === 'north' || p.k === 'south') { const x = p.x - 2, y = p.y - 2; if (x >= 0 && x < p.w - 4 && y >= 0 && y < p.h - 4 && x % 3 !== 2 && !(y === 4 || y === 5)) { const v = 1 - y / (p.h - 4); p.useMat(p.c, 'fire', .95 - v * .5 - p.noise(.6, 2) * .2, -.8); } } } }); D('door_rim', [-4.9, 40.2, 3.5], [4.9, 41.4, 4.4], 'brass'); D('door_latch', [3.6, 39.8, 2.9], [5.4, 41.8, 4.4], 'brass', { tone: .1 }); D('hinge_a', [-5.3, 42.4, 3.6], [-3.8, 43.8, 5.2], 'brass'); D('hinge_b', [-5.3, 38, 3.6], [-3.8, 39.4, 5.2], 'brass');
  // pipe with a tin hat
  const P = (n, a, b, m, o) => F.box('stove', n, a, b, m, o); P('pipe_a', [-1.9, 47, 11.4], [1.9, 56, 15.2], 'ironD'); P('pipe_r', [-2.4, 50.4, 10.9], [2.4, 51.8, 15.7], 'iron', { tone: .1 }); P('pipe_b', [-1.8, 55.6, 11.5], [1.8, 61, 15.1], 'ironD', { rot: [0, 0, -9], origin: [0, 55.8, 13.3], tone: .04 });
  B('cap', 'stove', [.9, 61, 13.3], [0, 0, 0], { ao: 'none' }); F.box('cap', 'cap_a', [-2, 62.4, 10.4], [3.8, 63.4, 16.2], 'iron', { rot: [0, 0, -9] }); F.box('cap', 'cap_b', [-.8, 63.2, 11.6], [2.6, 64.6, 15], 'iron', { rot: [0, 0, -9], tone: .1 }); [[-.9, 11.4], [2.4, 11.4], [-.9, 15], [2.4, 15]].forEach(([x, z], i) => F.box('cap', 'cap_l' + i, [x - .2, 60.4, z - .2], [x + .3, 62.8, z + .3], 'iron'));
  // the pot, its lid, and what is in it
  B('pot', 'stove', [4, 47.8, 8.4], [0, 0, 0], { ao: 'none' }); const Q = (n, a, b, m, o) => F.box('pot', n, a, b, m, o); Q('pot_a', [.8, 47.8, 5.2], [7.2, 52.6, 11.6], 'ironD', { tone: .08 }); Q('pot_b', [.4, 48.8, 4.8], [7.6, 51.6, 12], 'ironD', { tone: .02 }); Q('pot_rim', [.3, 52.2, 4.7], [7.7, 53.4, 12.1], 'iron', { tone: .1 }); Q('pot_soup', [1.1, 52.6, 5.5], [6.9, 53.5, 11.3], 'broth', { paint: p => { if (p.k === 'up') { p.c.t += p.noise(.5) * .3 - .1; if (p.hash(3) > .86) p.useMat(p.c, 'tile', .66, .4); else if (p.hash(5) > .9) p.useMat(p.c, 'dress', .7, .4); } } }); Q('pot_ear', [7.4, 50.6, 7.4], [8.6, 51.8, 9.4], 'iron');
  B('lid', 'stove', [4, 53.4, 11.6], [0, 0, 0], { ao: 'none' }); F.box('lid', 'lid_a', [.5, 53.4, 4.9], [7.5, 54.4, 11.9], 'iron', { tone: .1 }); F.box('lid', 'lid_b', [1.8, 54.2, 6.2], [6.2, 55.2, 10.6], 'iron', { tone: .04 }); F.box('lid', 'lid_k', [3.2, 55, 7.6], [4.8, 56.6, 9.2], 'brass');
  // kettle on the side, firewood underneath
  F.raise(0); B('kettle', 'stove', [-9.4, 33, 9], [0, 0, 0], { ao: 'none' }); const Kt = (n, a, b, m, o) => F.box('kettle', n, a, b, m, o); Kt('kt_hook', [-10, 29, 8.7], [-9.4, 33.6, 9.3], 'iron'); Kt('kt_bail', [-10.1, 28, 6.4], [-9.3, 29.2, 11.6], 'brass'); Kt('kt_a', [-12.2, 22.6, 6.4], [-7.6 - 1.4, 28, 11.6], 'cream', { paint: p => { if (p.k !== 'up' && p.k !== 'down') { p.c.t = .66 + (p.y < 2 ? .16 : 0) - p.y / p.h * .12; p.c.r = .25; if (p.y === 3 || p.y === p.h - 2) p.useMat(p.c, 'dress', .5, .2); if (p.hash(9) > .97) p.useMat(p.c, 'iron', .3, -.5); } } }); Kt('kt_lid', [-11.6, 27.8, 7], [-9.6, 28.8, 11], 'cream', { tone: .1 }); Kt('kt_spout', [-11.4, 24.4, 4.2], [-10, 26, 6.8], 'cream', { rot: [-24, 0, 0] });
  [[-5, 12.4, 0], [-1.6, 12.2, 1], [1.8, 12.5, 0], [5, 12.3, 1], [-3.4, 10.2, 1], [0, 10, 0], [3.4, 10.2, 1]].forEach(([x, y, k], i) => O('log' + i, [x - 1.5, y - 1.2, 6.4 + k * .5], [x + 1.4, y + 1.4, 15.6 + k * .6], 'wood', { tone: (i % 3) * .06 - .06, rot: [0, (i % 3 - 1) * 4, i * 11], paint: p => { if (p.k === 'north' || p.k === 'south') { const d = Math.max(Math.abs(p.x - p.w / 2 + .5), Math.abs(p.y - p.h / 2 + .5)); p.useMat(p.c, 'wood', d < 1 ? .5 : d < 2 ? .85 : .3, 0); } } })); O('log_rope', [-7, 9.2, 9.6], [7, 14.2, 10.8], 'leather', { paint: p => { p.c.t += (p.x + p.y) % 3 ? 0 : .16; } });
  // the cat
  F.raise(2.8); B('cat', 'stove', [-4.2, 48, 9], [0, 0, 0], { ao: 'none' }); B('cathead', 'cat', [-3.4, 50.6, 6.8], [0, 0, 0], { ao: 'none' }); B('cattail', 'cat', [-7, 48.8, 9.6], [0, 0, 0], { ao: 'none' });
  const tab = p => { if (p.k !== 'down' && (p.k === 'up' ? p.y : p.x) % 5 < 1.6) p.c.t -= .18; }, Ct = (n, a, b, m, o) => F.box('cat', n, a, b, m, Object.assign({ paint: tab }, o));
  Ct('cat_a', [-7.2, 47.9, 6.6], [-1.4, 51.4, 11.6], 'cat'); Ct('cat_b', [-6.4, 51, 7.4], [-2, 52.2, 11], 'cat', { tone: .05 }); Ct('cat_paw', [-4, 47.9, 5.4], [-2, 49, 7], 'cat', { tone: .4, paint: undefined }); Ct('cat_paw2', [-6.2, 47.9, 5.6], [-4.4, 49, 7], 'cat', { tone: .36, paint: undefined });
  F.box('cathead', 'ch_a', [-5.6, 48.9, 3.7], [-1.4, 52.5, 7.3], 'cat', { tone: .06, glyph: { name: 'catsleep', faces: ['north'], dy: 1 } }); F.box('cathead', 'ch_m', [-4.5, 48.8, 3.2], [-2.5, 50.2, 4], 'cat', { tone: .42 }); [-1, 1].forEach(k => F.box('cathead', 'ch_e' + k, [-3.5 + k * 1.5 - .7, 52.1, 5], [-3.5 + k * 1.5 + .7, 53.9, 6], 'cat', { tone: -.04, rot: [0, 0, k * -10] }));
  F.box('cattail', 'ct_a', [-8.7, 43.2, 7.4], [-7.3, 49.4, 8.8], 'cat', { tone: -.04, paint: p => { if (p.k !== 'up' && p.y % 4 < 1.5) p.c.t -= .16; } }); F.box('cattail', 'ct_b', [-8.7, 41.6, 6.6], [-7.3, 43.6, 8.6], 'cat', { tone: .36 }); F.raise(0);

  // ================================================================ ARMS: rolled sleeves, oven mitts
  F.both(({ bone, box, s }) => {
    bone('upperarm', 'chest', [7.2, 27.4, -.6], [0, 0, 36], { ao: 'none' }); bone('forearm', 'upperarm_$', [7.9, 20.4, -.6]); bone('hand', 'forearm_$', [7.9, 13.4, -.6]);
    box('upperarm_$', 'sleeve', [5.5, 21.6, -3], [10.2, 28.6, 1.9], 'dress', { tone: .03 }); box('upperarm_$', 'roll', [5.2, 20.4, -3.3], [10.5, 22.8, 2.2], 'linen'); box('upperarm_$', 'elbow', [6.1, 18.8, -2.4], [9.7, 21.4, 1.2], 'skin', { tone: -.04 });
    box('forearm_$', 'forearm', [6, 13.6, -2.5], [9.8, 20.8, 1.3], 'skin', { paint: p => { if (p.noise(.3, 4) > .72) p.c.t -= .14; } }); box('forearm_$', 'mitt_cuff', [5.3, 12.6, -3.2], [10.5, 16.4, 2], 'mitt', { tone: .02 }); box('forearm_$', 'mitt_rim', [5, 15.8, -3.5], [10.8, 17, 2.3], 'linen', { tone: .08 });
    F.fist(box, 'hand_$', [7.9, 13.4, -.6], 'mitt', 1.12); if (s > 0) box('hand_$', 'mitt_loop', [9.6, 12.2, 1.6], [10.4, 14.4, 2.8], 'linen');
  });

  // ================================================================ LEGS
  F.both(({ bone, box, s }) => {
    bone('thigh', 'hips', [3.2, 13.8, 0], [0, 0, 4]); bone('shin', 'thigh_$', [3.4, 8.6, 0], [0, 0, -2]); bone('foot', 'shin_$', [3.4, 3.4, .2], [0, 0, -2]);
    box('thigh_$', 'thigh', [1, 7.8, -2.6], [5.8, 14.4, 2.8], 'wool'); box('shin_$', 'shin', [1.4, 3.6, -2.1], [5.4, 9, 2.4], 'wool', { tone: .05, paint: p => { if (p.k !== 'up' && Math.floor(p.y / 2) % 2) p.useMat(p.c, 'linen', .52, .1); } });
    box('shin_$', 'boot_top', [.9, 3, -2.7], [5.9, 6.4, 3], 'leather'); box('shin_$', 'boot_cuff', [.7, 5.8, -2.9], [6.1, 7, 3.2], 'leather', { tone: .16 }); box('foot_$', 'boot', [.9, .8, -5], [5.9, 4, 3], 'leather', { tone: .03 }); box('foot_$', 'toe', [1.2, .8, -5.9], [5.6, 3.2, -4.6], 'leather', { tone: .1 }); box('foot_$', 'sole', [.7, 0, -5.7], [6.1, 1.1, 3.3], 'iron', { tone: -.06 });
  });

  // ================================================================ THE LADLE, along +Y, bowl open towards +Z
  const wp = [7.9, 13.4 - 3.584, -.6]; B('weapon', 'hand_r', wp, [-90, 0, 0], { ao: 'weapon' }); const W = F.local('weapon', wp);
  W('ld_end', [-1.1, -12.6, -.7], [1.1, -10.6, .7], 'brass'); W('ld_ring', [-.8, -14.4, -.3], [.8, -12.4, .3], 'iron'); W('ld_grip', [-.95, -11, -.95], [.95, 3, .95], 'wood', { tone: .08 }); W('ld_band', [-1.15, 2.6, -1.15], [1.15, 4.2, 1.15], 'brass'); W('ld_rod', [-.65, 4, -.65], [.65, 16, .65], 'iron', { tone: .08 }); W('ld_neck', [-1.2, 15, -1.5], [1.2, 18.4, .5], 'iron', { tone: .1, rot: [12, 0, 0], origin: [0, 16, 0] });
  W('bowl_back', [-3.6, 17.4, -3.6], [3.6, 24.6, -2.2], 'iron', { tone: .1 }); W('bowl_b', [-3.6, 17.2, -2.6], [3.6, 18.6, 2], 'iron', { tone: .02 }); W('bowl_t', [-3.6, 23.4, -2.6], [3.6, 24.8, 2], 'iron', { tone: .12 }); W('bowl_l', [-4.2, 17.6, -2.6], [-2.8, 24.4, 2], 'iron', { tone: .06 }); W('bowl_r', [2.8, 17.6, -2.6], [4.2, 24.4, 2], 'iron', { tone: .06 }); W('bowl_dent', [-2.6, 18.4, -4.4], [2.6, 23.6, -3.2], 'iron', { tone: .14 }); B('soup', 'weapon', [wp[0], wp[1] + 21, wp[2] - 2.4], [0, 0, 0], { ao: 'none' }); F.local('soup', wp)('bowl_soup', [-3, 18.4, -2.4], [3, 23.6, 1.1], 'broth', { paint: p => { p.c.t += p.noise(.5) * .3 - .12; if (p.hash(3) > .88) p.useMat(p.c, 'tile', .66, .4); } });

  window.MODEL_BUILD = F.build();
})();
