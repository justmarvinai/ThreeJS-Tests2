/*
 * WITHY, THE HOLLOW HART - geometry and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Rare: a stag woven of willow for the hunt to chase. Accent metal gold (collar, broken chain), accent glow teal (the wisp in his ribs), emblem a drop of light on his brow.
 * Four limbs: upper, lower, cannon with hoof (fr/fl front, hr/hl hind). `wisp` lives in the nest between the ribs, `tp_*` are the lights on the tines.
 * `cage` (eight withies cg/ch/ck) and `wisp2` stand 3.2 m in front of him and only exist in ability2, hidden otherwise.
 */
(function () {
  const F = Forge, B = F.bone, H = F.util.hash2, both = fn => [1, -1].forEach(k => fn(k, k > 0 ? 'r' : 'l'));
  F.begin('withy', { atlas: 512, density: 2, pad: 1, aoRays: 32, aoDist: 7, aoStrength: .56, aoSees: { body: ['body'], head: ['head', 'body'], none: [] } });
  F.palette({
    withy: '241008 5a2e18 935628 c88742 e8b46c fbdca4', bark: '140e0c 2c2018 483828 6c563c 947a56 baa27c', white: '3c342a 7e7058 bcac88 e2d6b4 f8f2da ffffff', green: '0a1c0e 16381a 2a5e24 4a8a2c 7cb43c b8dc68', moss: '12200e 243c18 42621f 6a8a30 9cb852 d0de8c', gold: '301a08 6e4010 b47422 e4aa3e fbdd86 fff8d2', red: '26080e 581420 942a30 c84a44 ec8274 ffc4ac', wisp: '12807e 34c8c0 7cf0e4 d4fff8', dark: '040606 0a0f0f 121a19 1c2826 2a3a37', straw: '3a2a12 6e5424 a48438 d0b05c ecd48c fff0c0', cap: '4a2622 8a4a3c c87c5c eeb890 ffe6c8',
  });
  F.materials({
    wick: { ramp: 'withy', painter: 'weave', strand: 3, rough: .85, base: .56 }, withy: { ramp: 'withy', painter: 'wood', along: 'v', rough: .8, base: .58, noise: .08 }, wrap: { ramp: 'withy', painter: 'wrap', rough: .85, base: .66 }, bark: { ramp: 'bark', painter: 'wood', along: 'v', rough: .85, base: .56, noise: .1 }, white: { ramp: 'white', painter: 'flat', rough: .7, base: .58, noise: .06 }, green: { ramp: 'green', painter: 'wrap', rough: .75, base: .5, noise: .1 }, leaf: { ramp: 'green', painter: 'fur', tuft: 3, rough: .7, base: .56, noise: .14 }, moss: { ramp: 'moss', painter: 'fur', tuft: 5, rough: .95, base: .52, noise: .12 }, gold: { ramp: 'gold', painter: 'plate', metal: .7, rough: .34, base: .6 }, goldf: { ramp: 'gold', painter: 'flat', metal: .7, rough: .3, base: .7 }, red: { ramp: 'red', painter: 'cloth', rough: .92, base: .5, noise: .05 }, wisp: { ramp: 'wisp', painter: 'glow', base: .6, noise: .1, glow: 1.5 }, dark: { ramp: 'dark', painter: 'flat', rough: .5, base: .4 }, straw: { ramp: 'straw', painter: 'fur', tuft: 4, rough: .95, base: .54, noise: .14 }, cap: { ramp: 'cap', painter: 'flat', rough: .6, base: .6 },
  });
  const raw = F.box; F.box = (b, n, p, q, m, o = {}) => raw(b, n, p, q, m, m === 'wick' ? { ...o, paint: p2 => { p2.c.t = .56 + (p2.c.t - .56) * .55; if (o.paint) o.paint(p2); } } : o);
  F.glyph('drop', ['...#...', '..###..', '..###..', '.##.##.', '.#...#.', '.#...#.', '.##.##.', '..###..'], { '#': { mat: 'wisp', t: .08, h: .3 } });
  B('root', null, [0, 0, 0]); B('hips', 'root', [0, 31, 14], [0, 0, 0], { ao: 'body' }); B('spine', 'hips', [0, 33, 7], [0, 0, 0], { ao: 'body' }); B('chest', 'spine', [0, 33, -6], [0, 0, 0], { ao: 'body' });

  // ================================================================ BODY: woven at both ends, open in the middle
  F.box('hips', 'rump', [-6.6, 21.8, 9.4], [6.6, 35.8, 19.6], 'wick'); F.box('hips', 'rump2', [-5.2, 24, 19.4], [5.2, 34.4, 22.2], 'wick', { tone: -.06 }); F.box('hips', 'groin', [-4.8, 19.8, 10], [4.8, 22, 17], 'wick', { tone: -.1 });
  F.box('chest', 'brs', [-6.8, 20.4, -17], [6.8, 36, -6.6], 'wick'); F.box('chest', 'brs2', [-5.2, 22, -20], [5.2, 34, -16.8], 'wick', { tone: .05 }); F.box('chest', 'keel', [-4, 18.4, -16], [4, 20.6, -8], 'wick', { tone: -.1 });
  F.box('spine', 'ridge', [-2.4, 34.4, -7.4], [2.4, 36.8, 10.4], 'bark', { tone: .08 });
  const hoop = [[1.8, 36], [6, 34.4], [8, 29.4], [7.2, 23.6], [3.6, 20.4], [0, 19.8]];
  [-5.2, -2.4, 4.6, 7.4].forEach((z, i) => both((k, n) => { for (let j = 0; j < 5; j++) { const a = hoop[j], b = hoop[j + 1]; F.beam('spine', `hp${i}${j}${n}`, [k * a[0], a[1], z], [k * b[0], b[1], z], 1.5, 1.7, 'withy', { lap: .5, tone: (i % 2 ? .06 : -.02) }); } }));
  both((k, n) => [[7.7, 32.2, 0], [8, 24, 1]].forEach(([x, y, c], i) => F.box('spine', `rod${i}${n}`, [k * x - .7, y - .7, -7.4], [k * x + .7, y + .7, 10], c ? 'green' : 'withy', { tone: c ? .04 : .12, paint: p => { if (Math.floor(p.pos[2] / 1.8 + 40) % 2) p.c.t -= .16; } })));
  // the nest and who lives in it
  F.box('spine', 'nst', [-5, 20.6, -4.6], [5, 22.8, 7], 'straw'); F.box('spine', 'nst2', [-6, 22, -3.4], [-3.4, 24, 5.8], 'straw', { tone: .08 }); F.box('spine', 'nst3', [3.4, 22, -3.4], [6, 24, 5.8], 'straw', { tone: .08 });
  const flame = (b, n, c, k) => { const eyes = p => { if (p.k === 'up' || p.k === 'down') return; const u = Math.abs(p.x - p.w / 2 + .5), v = p.y; if (u > 1.4 && u < 3.4 && v > p.h * .34 && v < p.h * .34 + 4) p.useMat(p.c, 'dark', .2, -.4); }; F.cbox(b, n + 'a', c, [6.4 * k, 6.4 * k, 6.4 * k], 'wisp', { noOcclude: true, tone: .04, paint: eyes }); F.cbox(b, n + 'b', [c[0], c[1] - 3.4 * k, c[2]], [4.6 * k, 1.6 * k, 4.6 * k], 'wisp', { noOcclude: true, tone: -.2 }); };
  B('wisp', 'spine', [0, 23, 1], [0, 0, 0], { ao: 'none' }); flame('wisp', 'wf', [0, 27, 1], 1.06); B('wisp_t', 'wisp', [0, 30, 1], [0, 0, 0], { ao: 'none' }); F.cbox('wisp_t', 'wt0', [0, 31.4, 1.3], [4.4, 3, 4.4], 'wisp', { noOcclude: true, tone: -.08 }); F.cbox('wisp_t', 'wt1', [0, 33.2, 2], [2.2, 1.8, 2.2], 'wisp', { noOcclude: true, tone: -.2 });
  B('wisp2', 'root', [0, 8, -52], [0, 0, 0], { ao: 'none' }); flame('wisp2', 'wg', [0, 12, -52], 1.1); F.cbox('wisp2', 'wg0', [0, 17, -51.6], [4.8, 3.6, 4.8], 'wisp', { noOcclude: true, tone: -.08 }); F.cbox('wisp2', 'wg1', [0, 19.6, -51], [2.4, 2.6, 2.4], 'wisp', { noOcclude: true, tone: -.2 });

  // ================================================================ what grew on him: moss over the withers, mushrooms, a sapling
  F.box('chest', 'ms0', [-7.8, 33.6, -16.6], [7.8, 37.8, -5.4], 'moss'); F.box('chest', 'ms1', [-5.2, 37, -15], [5.2, 39.8, -7], 'moss', { tone: .1 }); F.box('spine', 'ms2', [-4.6, 35.8, -5.6], [3.4, 38, 3], 'moss', { tone: .04 });
  F.box('chest', 'ms3', [6.6, 28.4, -14.4], [8.3, 34.4, -9.4], 'moss', { tone: -.06 }); F.box('chest', 'ms4', [-8.3, 30, -11.6], [-6.6, 34.4, -6.4], 'moss', { tone: -.06 });
  [[-4.4, 40.4, -9.4, 1], [-1.6, 39.4, -5.8, .72], [-5.6, 38.4, -5.2, .6]].forEach(([x, y, z, s], i) => { F.cbox('chest', 'mu' + i, [x, y, z], [1.6 * s, 3.4 * s, 1.6 * s], 'white'); F.cbox('chest', 'mc' + i, [x, y + 2.2 * s, z], [5 * s, 2 * s, 5 * s], 'cap', { paint: p => { if (H(p.x >> 1, p.y >> 1, i + 7) > .78) p.useMat(p.c, 'white', .8, 0); } }); });
  B('sap', 'hips', [2.4, 36.8, 17], [0, 0, 0], { ao: 'none' }); F.beam('sap', 'sa0', [2.4, 36, 17], [3.4, 45, 19], 1.2, 1.2, 'bark'); F.beam('sap', 'sa1', [3, 41, 18], [6.6, 45.4, 17], .9, .9, 'bark'); [[3.6, 46.2, 19.4, 4], [6.8, 46, 16.8, 3.2], [1.6, 43.6, 20, 2.8]].forEach(([x, y, z, s], i) => F.cbox('sap', 'sl' + i, [x, y, z], [s, s * .9, s], 'leaf', { rot: [i * 14, 30 + i * 20, 10], tone: i * .06 }));
  B('tail', 'hips', [0, 34.4, 21.6], [0, 0, 0], { ao: 'none' }); F.beam('tail', 'tl0', [0, 35, 21], [0, 31.4, 26.4], 4.4, 3.4, 'straw'); F.beam('tail', 'tl1', [0, 32, 25.4], [0, 27.6, 27], 3.2, 2.6, 'white', { tone: .04 });

  // ================================================================ the hunt's cloth over his rump, torn; arrows nobody pulled out
  F.box('hips', 'cr', [-8.9, 35.4, 10.2], [8.9, 37, 20.4], 'red', { trim: { mat: 'goldf', cap: 1 } });
  const hem = p => { if (p.k === 'up' || p.k === 'down') return; const d = p.h - 1 - p.y, tooth = [4, 1, 6, 2, 0, 5, 3, 7, 1, 3][(p.x >> 1) % 10]; if (d < tooth) p.c.t -= .3; else if (d === tooth + 1 && p.c.ramp === 'red') p.useMat(p.c, 'goldf', .52, 0); if (p.w > 12) { const u = Math.abs(p.x - p.w / 2 + .5), v = Math.abs(p.y - 9.5), o = u + v; if (o < 6 && o > 3.6) p.useMat(p.c, 'goldf', .66, 0); else if (o < 1.6) p.useMat(p.c, 'goldf', .8, 0); } };
  both((k, n) => { const x = k * 9.2; B('cl_' + n, 'hips', [x, 36, 15.2], [0, 0, 0], { ao: 'none' }); F.box('cl_' + n, 'cla' + n, [x - .4, 24.4, 10.4], [x + .4, 36.2, 20], 'red', { noOcclude: true, trim: { mat: 'goldf', l: 1, r: 1 }, paint: hem }); });
  B('cl_b', 'hips', [0, 36, 22.4], [0, 0, 0], { ao: 'none' }); F.box('hips', 'crb', [-6, 35.2, 20], [6, 36.6, 22.8], 'red', { trim: { mat: 'goldf', cap: 1 } });
  const arrow = (b, n, p, q, c) => { const m = t => p.map((v, i) => v + (q[i] - v) * t); F.beam(b, n + 's', p, q, .8, .8, 'withy', { tone: .16 }); F.beam(b, n + 'f', m(.68), m(.97), .6, 2.8, c, { noOcclude: true }); F.beam(b, n + 'g', m(.7), m(.96), 2.8, .6, c, { noOcclude: true, tone: .1 }); };
  arrow('chest', 'ar0', [-5, 30, -13], [-15.6, 36.4, -6], 'red'); arrow('hips', 'ar1', [5, 31, 13], [14.6, 41, 21.4], 'white'); arrow('chest', 'ar2', [5, 26, -14], [15.4, 28.6, -8.4], 'white');

  // ================================================================ NECK, collar and broken chain
  B('neck', 'chest', [0, 33.4, -13.6], [0, 0, 0], { ao: 'body' }); B('neck2', 'neck', [0, 41.6, -18.2], [0, 0, 0], { ao: 'body' });
  F.beam('neck', 'nk0', [0, 30.6, -13.4], [0, 42, -18.6], 9, 10.4, 'wick', { tone: .02 }); F.beam('neck2', 'nk1', [0, 40.6, -18], [0, 51, -22], 7, 8, 'wick', { tone: .08 }); both((k, n) => { F.beam('neck', 'ns' + n, [k * 4.8, 31, -14], [k * 3.8, 42.4, -19], 1.4, 2.6, 'green'); F.beam('neck2', 'nt' + n, [k * 3.6, 41, -19], [k * 3.4, 50, -22.4], 1.2, 2, 'green', { tone: .06 }); });
  F.beam('neck', 'mn0', [0, 41, -13.6], [0, 33, -9.4], 5.4, 3.4, 'moss', { tone: .06 }); F.beam('neck2', 'mn1', [0, 52, -17.6], [0, 42, -14], 4.6, 3.2, 'moss', { tone: .12 });
  F.beam('neck2', 'bd0', [0, 47.6, -24.6], [0, 40.6, -24], 5, 3, 'moss', { tone: .02 }); F.beam('neck', 'bd1', [0, 41.6, -24.4], [0, 33.6, -21.4], 3.6, 2.4, 'moss', { tone: -.06 });
  B('col', 'neck', [0, 38.6, -16.6], [-24, 0, 0], { ao: 'none' }); F.cbox('col', 'cl0', [0, 38.6, -16.6], [12, 3, 13.4], 'gold', { noOcclude: true, trim: { mat: 'goldf', t: 1, b: 1 }, paint: p => { if (p.k !== 'up' && p.k !== 'down' && p.y > 1 && p.y < 4 && p.x % 6 > 3) p.useMat(p.c, 'wisp', .3, .2); } });
  [[-6, -23.3], [0, -23.3], [6, -23.3], [6, -16.6], [-6, -16.6], [6, -9.9], [-6, -9.9], [0, -9.9]].forEach(([x, z], i) => F.cbox('col', 'cp' + i, [x, 40.6, z], [2, 3, 2], 'goldf', { rot: [0, 45, 0], noOcclude: true }));
  [[37, 0], [33.8, 1], [30.6, 0], [27.4, 1]].forEach(([y, t], i) => { const b = 'cn' + i; B(b, i ? 'cn' + (i - 1) : 'neck', [0, y - .6, -23.6], [0, 0, 0], { ao: 'none' }); const br = i === 3; F.box(b, b + 'a', t ? [-.6, y - 4, -24.8] : [-1.6, y - 4, -24.1], t ? [.6, y - (br ? 1.4 : -.4), -22.4] : [1.6, y + .4, -23.1], 'goldf', { noOcclude: true, tone: i * -.05 }); });

  // ================================================================ HEAD: a mask of peeled willow
  B('head', 'neck2', [0, 50, -21.6], [0, 0, 0], { ao: 'head' }); const carve = p => { if (p.c.ramp !== 'white') return; const n = p.noise(.2, 5); p.c.t += (n - .5) * .16; };
  F.box('head', 'crn', [-4.2, 48.6, -28], [4.2, 56, -19.6], 'wick', { tone: .04 }); F.box('head', 'brw', [-4.6, 54.2, -30], [4.6, 57.2, -22], 'white', { tone: .06, paint: carve }); F.box('head', 'fhd', [-3, 49.6, -31], [3, 56.6, -27.6], 'white', { tone: .08, glyph: { name: 'drop', faces: ['north'], dy: -1 }, paint: carve });
  F.box('head', 'mz0', [-2.5, 47, -36.6], [2.5, 51.4, -28], 'white', { paint: p => { carve(p); if (p.k === 'up' && p.c.ramp === 'white' && Math.abs(p.x - p.w / 2 + .5) < 1 && p.y % 4 < 2) p.c.t -= .3; if ((p.k === 'east' || p.k === 'west') && p.y === p.h - 3) p.c.t -= .26; } }); F.box('head', 'mz1', [-1.9, 46.8, -40.6], [1.9, 50.2, -36.4], 'white', { tone: .06, paint: carve }); F.box('head', 'nos', [-1.6, 48.8, -41.4], [1.6, 50.5, -39.4], 'dark', { tone: .1 }); F.box('head', 'rdg', [-1.1, 50.8, -37.6], [1.1, 52, -30.6], 'white', { tone: .1 });
  B('jaw', 'head', [0, 47.4, -28], [0, 0, 0], { ao: 'head' }); F.box('jaw', 'jw', [-1.6, 45, -38.4], [1.6, 47, -26], 'withy'); F.box('jaw', 'jwb', [-1.2, 41.8, -36.8], [1.2, 45.2, -34.4], 'moss', { tone: .1 });
  both((k, n) => {
    F.box('head', 'chk' + n, [k > 0 ? 2.4 : -4.4, 47.6, -31.4], [k > 0 ? 4.4 : -2.4, 51.4, -23], 'white', { tone: -.06, paint: carve }); F.cbox('head', 'sok' + n, [k * 3.7, 52.2, -29], [3.4, 4.2, 4.8], 'dark', { rot: [0, k * -24, k * -8], noOcclude: true }); F.cbox('head', 'eye' + n, [k * 4.3, 52.1, -29.9], [1.7, 1.9, 3.4], 'wisp', { rot: [0, k * -24, k * -8], noOcclude: true, tone: -.06, paint: p => { if (p.y === 0) p.c.t -= .3; } }); F.cbox('head', 'bro' + n, [k * 3.9, 54.7, -29.4], [3.4, 1.4, 5.2], 'white', { rot: [0, k * -24, k * -14], tone: .1, noOcclude: true });
    B('ear_' + n, 'head', [k * 4, 54.4, -20.6], [0, 0, 0], { ao: 'none' }); F.beam('ear_' + n, 'ea' + n, [k * 3.6, 54, -20.8], [k * 9.6, 56.6, -19.4], 3, 1.6, 'withy', { tone: .1 }); F.beam('ear_' + n, 'eb' + n, [k * 8.8, 56.2, -19.6], [k * 12, 56.6, -18.8], 1.8, 1.2, 'leaf');
  });

  // ================================================================ ANTLERS: they still grow
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  both((k, n) => {
    const b = 'ant_' + n, X = p => [k * p[0], p[1], p[2]], A = [[2.6, 55.4, -23], [7, 61, -18.8], [13, 66, -15.8], [17.6, 72.4, -15.6], [18.4, 80, -19]]; B(b, 'head', X(A[0]), [0, 0, 0], { ao: 'none' });
    const seg = (id, p, q, w, tone = 0, m = 'bark') => F.beam(b, id + n, X(p), X(q), w, w, m, { lap: w * .4, tone });
    F.cbox(b, 'bur' + n, X([2.8, 56.8, -22.6]), [4.6, 2.4, 4.6], 'bark', { tone: -.06 }); [3.4, 3, 2.6, 2.2].forEach((w, i) => seg('am' + i, A[i], A[i + 1], w, i * .07));
    const T = [[mix(A[0], A[1], .5), [5.4, 61, -27.4], [4.8, 65.8, -31]], [A[1], [7.8, 67.6, -24], [6.6, 73.6, -26]], [A[2], [11.2, 74, -13.2], [8.4, 80, -14.6]], [A[3], [24, 76, -13.4], [26, 82, -14.6]], [A[2], [19.6, 67.4, -20], [23.6, 71.6, -24]]];
    T.forEach(([p, q, r], i) => { const cut = k < 0 && i === 3; seg('ta' + i, p, q, 2.1, .1); if (!cut) seg('tb' + i, q, r, 1.6, .22, 'withy'); const e = cut ? q : r; if (!cut) B(`tp_${n}${i}`, b, X(e), [0, 0, 0], { ao: 'none' }); if (cut) { F.cbox(b, 'cut' + n, X(e), [2.4, 1.6, 2.4], 'white'); return; } F.cbox(`tp_${n}${i}`, `tp${n}${i}`, X([e[0], e[1] + .6, e[2]]), [2.4, 2.8, 2.4], 'wisp', { noOcclude: true, rot: [0, 45, 0], tone: -.22 }); });
    B(`tp_${n}5`, b, X(A[4]), [0, 0, 0], { ao: 'none' }); F.cbox(`tp_${n}5`, `tp${n}5`, X([18.5, 80.8, -19.2]), [2.6, 3, 2.6], 'wisp', { noOcclude: true, rot: [0, 45, 0], tone: -.22 });
    [[9.8, 64.6, -16.4, 3.6], [15.6, 70.6, -13.8, 3.2], [22, 76.6, -12.4, 3], [6.4, 66.4, -22.4, 2.6], [17.4, 77, -16.6, 2.8], [10.8, 76, -12.6, 2.6]].forEach(([x, y, z, s], i) => { if (k < 0 && i === 2) return; F.cbox(b, `lf${i}${n}`, [k * x, y, z], [s, 1.2, s * 1.3], 'leaf', { rot: [20 - i * 9, k * (20 + i * 33), k * (18 - i * 7)], noOcclude: true, tone: (i % 3) * .07 }); });
  });
  // what the hunters left behind: a horn, a boot, a cap, a ribbon
  B('hn0', 'ant_r', [15.4, 68.4, -15.8], [0, 0, 0], { ao: 'none' }); F.box('hn0', 'hnc', [15.1, 62.6, -16.1], [15.7, 68.6, -15.5], 'red', { noOcclude: true }); B('hn1', 'hn0', [15.4, 62.8, -15.8], [0, 0, 0], { ao: 'none' });
  F.beam('hn1', 'hra', [15.4, 62.4, -20.2], [15.4, 58.6, -17.6], 2, 2, 'goldf'); F.beam('hn1', 'hrb', [15.4, 59, -18], [15.4, 57.6, -13.6], 2.8, 2.8, 'white', { tone: -.1 }); F.beam('hn1', 'hrc', [15.4, 57.6, -14], [15.4, 60.8, -10.2], 3.8, 3.8, 'white', { tone: -.02 }); F.beam('hn1', 'hrd', [15.4, 60.4, -10.8], [15.4, 62.2, -8.8], 5, 5, 'gold', { trim: { mat: 'goldf', cap: 1 } }); F.beam('hn1', 'hre', [15.4, 63, -18.6], [15.4, 62.6, -10.4], .7, .7, 'red', { noOcclude: true });
  B('bt0', 'ant_l', [-15.4, 68.4, -15.8], [0, 0, 0], { ao: 'none' }); F.box('bt0', 'btc', [-15.7, 63.6, -16.1], [-15.1, 68.6, -15.5], 'white', { noOcclude: true }); B('bt1', 'bt0', [-15.4, 63.8, -15.8], [0, 0, 0], { ao: 'none' }); F.box('bt1', 'bta', [-17.4, 57, -17.8], [-13.4, 63.8, -13.8], 'bark', { tone: -.12, trim: { mat: 'red', t: 2 } }); F.box('bt1', 'btb', [-17.4, 54.4, -21], [-13.4, 57.6, -13.8], 'bark', { tone: -.1 }); F.box('bt1', 'bts', [-17.7, 53.6, -21.4], [-13.1, 54.6, -13.4], 'dark'); F.box('bt1', 'btk', [-17.8, 58.2, -18.2], [-13, 59.4, -13.4], 'goldf', { tone: -.1 });
  F.cbox('ant_l', 'cap0', [-24.4, 77.6, -13.4], [7, 3.2, 7.4], 'red', { rot: [6, 20, -14], trim: { mat: 'goldf', b: 1 } }); F.cbox('ant_l', 'cap1', [-24, 79.8, -13], [5.4, 2, 5.6], 'red', { rot: [6, 20, -14], tone: .1 }); F.cbox('ant_l', 'cap2', [-25.4, 76.4, -18], [5.4, 1, 4], 'red', { rot: [12, 20, -14], tone: -.1 }); F.beam('ant_l', 'cap3', [-27.6, 78.4, -11.4], [-30, 84.6, -6.6], .7, 2.4, 'white', { noOcclude: true });
  B('rb0', 'ant_l', [-20.4, 68, -20.6], [0, 0, 0], { ao: 'none' }); F.box('rb0', 'rba', [-20.7, 61.4, -21.6], [-20.1, 68.4, -19.6], 'red', { noOcclude: true, tone: .08 }); B('rb1', 'rb0', [-20.4, 61.6, -20.6], [0, 0, 0], { ao: 'none' }); F.box('rb1', 'rbb', [-20.7, 55, -21.6], [-20.1, 61.8, -19.6], 'red', { noOcclude: true, paint: p => { if (p.k !== 'up' && p.k !== 'down' && p.h - p.y < 3) p.useMat(p.c, 'goldf', .6, 0); } });

  // ================================================================ LEGS: bundles of rods, bound at the joints
  both((k, n) => {
    const P = p => [k * p[0], p[1], p[2]];
    const leg = (id, par, a, b, c, d, w, dp) => {
      B('u' + id + n, par, P(a), [0, 0, 0], { ao: 'none' }); B('l' + id + n, 'u' + id + n, P(b), [0, 0, 0], { ao: 'none' }); B('c' + id + n, 'l' + id + n, P(c), [0, 0, 0], { ao: 'none' });
      F.beam('u' + id + n, 'ua' + id + n, P([a[0], a[1] + 1.6, a[2]]), P(b), w, dp, 'wick', { lap: 1, tone: .02 }); F.beam('u' + id + n, 'ub' + id + n, P([a[0] + w / 2 - .4, a[1], a[2] - dp * .2]), P([b[0] + w / 2 - .6, b[1], b[2] - .6]), 1.4, 2, 'green', { tone: .02 });
      F.cbox('l' + id + n, 'kn' + id + n, P(b), [4.6, 4, 4.8], 'wrap'); F.beam('l' + id + n, 'la' + id + n, P(b), P(c), 3.6, 4.2, 'withy', { lap: .6 }); F.beam('l' + id + n, 'lb' + id + n, P([b[0] + 1.5, b[1], b[2] - 1]), P([c[0] + 1.3, c[1], c[2] - .8]), 1.4, 1.6, 'green', { tone: .08 });
      F.cbox('c' + id + n, 'hk' + id + n, P(c), [4, 3.8, 4.4], 'wrap', { tone: .04 }); F.beam('c' + id + n, 'ca' + id + n, P(c), P([d[0], d[1] + 2.4, d[2]]), 2.7, 3, 'white', { tone: -.04 }); F.cbox('c' + id + n, 'fe' + id + n, P([d[0], d[1] + 4.2, d[2] + .6]), [4, 3, 4.4], 'moss', { tone: .1 }); F.cbox('c' + id + n, 'hf' + id + n, P([d[0], d[1] + 1.4, d[2] - .5]), [3.9, 2.8, 5.2], 'dark', { tone: .06, trim: { mat: 'goldf', t: 1 } });
    };
    leg('f', 'chest', [5.6, 27.4, -11], [5.9, 19.8, -6], [5.6, 11, -11.4], [5.6, 0, -11.8], 5.2, 7.2); leg('h', 'hips', [5.4, 29, 14.4], [6.1, 20.4, 9.4], [5.8, 11.8, 18.6], [5.8, 0, 16.6], 5.6, 9.6);
  });

  // ================================================================ THE CAGE of ability2, out in front
  B('cage', 'root', [0, 0, -52], [0, 0, 0], { ao: 'none' });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .39, d = a * 180 / Math.PI, C = [Math.sin(a) * 13, 0, -52 + Math.cos(a) * 13], q = (r, y) => [C[0], y, C[2] + r - 13]; const v = i % 2 ? .06 : -.02; B('cg' + i, 'cage', C, [0, d, 0], { ao: 'none' }); B('ch' + i, 'cg' + i, q(14.6, 13), [0, 0, 0], { ao: 'none' }); B('ck' + i, 'ch' + i, q(10.4, 23), [0, 0, 0], { ao: 'none' });
    F.beam('cg' + i, 'cga' + i, q(13, -1), q(14.6, 13), 2.4, 2.4, 'withy', { lap: .6, tone: v }); F.beam('ch' + i, 'cha' + i, q(14.6, 13), q(10.4, 23), 2, 2, 'withy', { lap: .6, tone: v + .08 }); F.beam('ck' + i, 'cka' + i, q(10.4, 23), q(1, 29), 1.6, 1.6, 'green', { lap: .5, tone: .1 }); F.cbox('ck' + i, 'ckl' + i, q(7, 26.4), [3, 1.1, 3.8], 'leaf', { rot: [30, i * 40, 0], noOcclude: true }); }
  B('cgw', 'cage', [0, 0, -52], [0, 0, 0], { ao: 'none' }); [[5, 13.9, .1], [10.6, 14.6, 0]].forEach(([y, r, t], j) => { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .39, b = a + Math.PI / 4, k = (i + j) % 2 ? .9 : -.9; F.beam('cgw', `cw${j}${i}`, [Math.sin(a) * (r + k), y, -52 + Math.cos(a) * (r + k)], [Math.sin(b) * (r - k), y, -52 + Math.cos(b) * (r - k)], 1.5, 1.7, j ? 'green' : 'withy', { lap: 1, tone: t }); } });
  F.box = raw; window.MODEL_BUILD = F.build();
})();
