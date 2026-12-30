/* STAGE KIT - modular scenery for the viewer stages. Every root group is one piece; its origin is the piece's ground centre. */
(function () {
  const F = Forge, { D2R, smooth, clamp, hash2 } = F.util;
  F.begin('stage-kit', { atlas: 1024, density: 2, pad: 1, aoDist: 10, aoStrength: .55, aoRays: 24, dirBias: .1 });
  F.ramp('stone', ['#15151c', '#22222c', '#33333f', '#474753', '#5f5f6a', '#7b7a83', '#9b999e', '#c0bdbc']);
  F.ramp('gold', ['#3a180c', '#6b3511', '#96551a', '#bd7c27', '#dba03c', '#efc25d', '#fbe08d', '#fff4c8']);
  F.ramp('glow', ['#5e0f02', '#a82802', '#e65206', '#ff7d12', '#ffa92e', '#ffd160', '#fff0b4']);
  F.ramp('cloth', ['#120616', '#220a29', '#381042', '#541a5e', '#74287b', '#984197', '#c06eb6']);
  F.ramp('iron', ['#0c0c12', '#181822', '#272733', '#3a3a49', '#545466', '#777789', '#a5a5b5']);
  F.mat('stone', { ramp: 'stone', painter: 'plate', metal: 0, rough: .82, base: .5, noise: .16, scratch: .5 });
  // paving: tone comes from world position, so neighbouring rows read as one surface
  F.painters.paving = (f, m) => (x, y) => { const p = f.pos(x, y); const v = F.util.vnoise(p[0] * .22, p[2] * .22, 11), w = F.util.vnoise(p[0] * .7, p[2] * .7, 5); return { t: m.base + (v - .5) * .26 + (w - .5) * .12 + (f.n[1] < .5 && y === 0 ? .16 : 0), h: (w - .5) * .5, r: m.rough + (v - .5) * .2 }; };
  F.mat('paving', { ramp: 'stone', painter: 'paving', metal: 0, rough: .62, base: .4 });
  F.mat('stoneD', { ramp: 'stone', painter: 'plate', metal: 0, rough: .88, base: .36, noise: .16, scratch: .5 });
  F.mat('gold', { ramp: 'gold', painter: 'gilt', metal: .95, rough: .38, base: .46, noise: .07 });
  F.mat('glow', { ramp: 'glow', painter: 'glow', base: .55, noise: .14, glow: 1 });
  F.mat('cloth', { ramp: 'cloth', painter: 'cloth', rough: .95, base: .42, noise: .1 });
  F.mat('iron', { ramp: 'iron', painter: 'plate', metal: .8, rough: .5, base: .4, noise: .1 });
  const erode = p => { const n = p.noise(.22, 5); if (n > .72 && p.c.h > -1) { p.c.t -= .14; p.c.h = -.7; } if (Math.abs(p.noise(.12, 9) - .5) < .014) { p.c.t -= .3; p.c.h = -1; } };
  const jag = (seed, n) => Array.from({ length: n }, (_, i) => hash2(i, seed, 7));
  let X = 0; const piece = (n, w) => { const x = X + w / 2; X += w + 14; F.bone(n, null, [x, 0, 0], [0, 0, 0], { ao: n }); return { x, box: (nm, a, b, m = 'stone', o = {}) => F.box(n, nm, [x + a[0], a[1], a[2]], [x + b[0], b[1], b[2]], m, Object.assign({ paint: erode }, o, o.origin ? { origin: [x + o.origin[0], o.origin[1], o.origin[2]] } : {})) }; };

  // ---- dais: three stepped tiers built from rows, top inlaid with an eclipse sigil in polar coordinates
  { const P = piece('dais', 100);
    const top = p => { if (p.k !== 'up') return; const x = p.pos[0] - P.x, z = p.pos[2], r = Math.hypot(x, z), a = Math.atan2(x, z), seg = a / (Math.PI / 12), fr = Math.abs(seg - Math.round(seg)) * (Math.PI / 12) * r;
      const crack = Math.abs(F.util.vnoise(p.pos[0] * .11, p.pos[2] * .11, 77) - .5); if (crack < .012) { p.c.t -= .24; p.c.h = -1; }
      if (Math.abs(r - 12) < .3 || Math.abs(r - 21) < .3) { p.c.t -= .28; p.c.h = -1; }
      if (r > 12 && r < 26 && fr < .3 && (r < 21 || Math.round(seg) % 2 === 0)) { p.c.t -= .24; p.c.h = -1; }
      if (r > 26.2 && r < 28.2) p.useMat(p.c, 'gold', .5 + .1 * Math.cos(a * 24) + (p.hash(2) - .5) * .1, .4);
      if (r < 6.2) { p.c.t -= .3; } if (r > 6.2 && r < 7.6) p.useMat(p.c, 'gold', .58 + (p.hash(2) - .5) * .1, .4);
      const s12 = a / (Math.PI / 6), f12 = Math.abs(s12 - Math.round(s12)) * (Math.PI / 6) * r, long = Math.round(s12) % 2 === 0, len = long ? 19.4 : 15; if (r > 8.4 && r < len && f12 < (len - r) * .13 + .15) p.useMat(p.c, 'gold', .54 + (p.hash(2) - .5) * .12, .4);
    };
    const tier = (nm, R, y0, y1, step, hole) => { for (let z = -R; z < R; z += step) { const zz = z + step / 2, hw = Math.round(Math.sqrt(Math.max(0, R * R - zz * zz)) / 2) * 2; if (hw < 2) continue; const inner = hole ? Math.round(Math.sqrt(Math.max(0, hole * hole - zz * zz)) / 2) * 2 - 3 : 0; const pr = z === -R || z + step >= R; if (inner > 3) { P.box(nm + z + 'l', [-hw, y0, z], [-inner, y1, z + step], 'paving', { paint: top }); P.box(nm + z + 'r', [inner, y0, z], [hw, y1, z + step], 'paving', { paint: top }); } else P.box(nm + z, [-hw, y0, z], [hw, y1, z + step], 'paving', { paint: top }); } };
    tier('t3_', 32, 5, 8, 4, 0); tier('t2_', 40, 2.4, 5, 4, 32); tier('t1_', 48, 0, 2.4, 6, 40);
  }
  // ---- standing column
  const column = (nm, h, broken) => { const P = piece(nm, 26);
    P.box('base1', [-12, 0, -12], [12, 5, 12]); P.box('base2', [-10, 5, -10], [10, 9, 10], 'stoneD'); P.box('base_band', [-8.6, 9, -8.6], [8.6, 10.8, 8.6], 'gold', { paint: null });
    P.box('shaft', [-6, 10, -6], [6, h, 6], 'stoneD'); [-1, 1].forEach(sx => [-1, 1].forEach(sz => P.box('flute' + sx + sz, [sx * 7.4, 10.8, sz * 7.4], [sx * 3.6, h - (broken ? 4 + 9 * hash2(sx, sz, 3) : 0), sz * 3.6]))); [0, 90].forEach(r => P.box('rib' + r, [-1.4, 10.8, -7.1], [1.4, h - (broken ? 7 : 0), 7.1], 'stone', { rot: [0, r, 0], origin: [0, 10, 0] }));
    if (!broken) { P.box('ring', [-8.2, h * .62, -8.2], [8.2, h * .62 + 3, 8.2], 'gold', { paint: null }); P.box('cap1', [-8.6, h, -8.6], [8.6, h + 4, 8.6]); P.box('cap2', [-10.6, h + 4, -10.6], [10.6, h + 9, 10.6]); P.box('cap3', [-12.4, h + 9, -12.4], [12.4, h + 12, 12.4], 'stoneD'); }
    else { jag(4, 6).forEach((q, i) => { const a = i * 60 * D2R; P.box('break' + i, [Math.cos(a) * 3.4 - 2, h - 2, Math.sin(a) * 3.4 - 2], [Math.cos(a) * 3.4 + 2, h + 1 + q * 7, Math.sin(a) * 3.4 + 2], 'stoneD', { rot: [0, q * 40, 0] }); }); }
  };
  column('column', 104, false); column('column_broken', 44, true);
  // ---- monumental broken sun-ring
  { const P = piece('sunring', 130); const C = 66, R = 46;
    for (let i = 0; i < 26; i++) { const a = -168 + i * (336 / 25); if (i === 19 || i === 20) continue; const w = 12.4, th = 9 + (i % 2) * 1.6, x = Math.sin(a * D2R) * R, y = C + Math.cos(a * D2R) * R; P.box('arc' + i, [x - w / 2, y - th / 2, -5 - (i % 2)], [x + w / 2, y + th / 2, 5 + (i % 2)], i % 2 ? 'stone' : 'stoneD', { rot: [0, 0, -a], paint: p => { erode(p); if (p.k === 'north' && p.y > 6 && p.y < 9) p.useMat(p.c, 'gold', .5 + (p.hash(2) - .5) * .12, .4); } }); }
    for (let i = 0; i < 11; i++) { const a = -125 + i * 25; if (i === 8) continue; const L = i % 2 ? 13 : 22, r = R + 5 + L / 2, x = Math.sin(a * D2R) * r, y = C + Math.cos(a * D2R) * r; P.box('ray' + i, [x - 3, y - L / 2, -3], [x + 3, y + L / 2, 3], 'stone', { rot: [0, 0, -a] }); const r2 = R + 5 + L * 1.15, x2 = Math.sin(a * D2R) * r2, y2 = C + Math.cos(a * D2R) * r2; P.box('rayt' + i, [x2 - 1.6, y2 - L * .2, -1.8], [x2 + 1.6, y2 + L * .2, 1.8], 'gold', { rot: [0, 0, -a], paint: null }); }
    P.box('foot1', [-24, 0, -11], [24, 10, 11]); P.box('foot2', [-18, 10, -8.5], [18, 18, 8.5], 'stoneD'); P.box('foot_band', [-19, 8.6, -9.4], [19, 10.6, 9.4], 'gold', { paint: null });
  }
  // ---- rubble
  { const P = piece('rubble', 40); [[-9, 0, 2, 13, 9, 11, 8, 20, 5], [6, 0, -4, 10, 6, 14, -6, 50, 8], [2, 0, 8, 7, 5, 6, 12, 12, -14], [-14, 0, -8, 5, 4, 5, 4, 30, 16], [13, 0, 7, 5, 3.4, 6, 0, 65, 0], [-3, 6, -1, 8, 5, 7, 18, 40, -12]].forEach(([x, y, z, w, h, d, rx, ry, rz], i) => P.box('rb' + i, [x - w / 2, y - .8, z - d / 2], [x + w / 2, y + h - .8, z + d / 2], i % 2 ? 'stoneD' : 'stone', { rot: [rx, ry, rz] })); }
  // ---- brazier
  { const P = piece('brazier', 22); P.box('bfoot', [-6, 0, -6], [6, 2, 6], 'iron', { paint: null }); P.box('bfoot2', [-4, 2, -4], [4, 4, 4], 'gold', { paint: null }); P.box('bstem', [-1.6, 4, -1.6], [1.6, 22, 1.6], 'iron', { paint: null }); P.box('bknot', [-2.6, 12, -2.6], [2.6, 14.4, 2.6], 'gold', { paint: null }); P.box('bbowl1', [-5, 21, -5], [5, 24, 5], 'iron', { paint: null }); P.box('bbowl2', [-7.4, 24, -7.4], [7.4, 27.6, 7.4], 'iron', { trim: { t: 1 }, paint: null }); P.box('bcoal', [-6.4, 27, -6.4], [6.4, 28.4, 6.4], 'glow', { paint: null }); [[-3, -2, 5], [2.4, 1.6, 7.6], [-1, 3.4, 4.4], [3.4, -3.4, 4]].forEach(([x, z, h], i) => P.box('flame' + i, [x - 1.6, 28, z - 1.6], [x + 1.6, 28 + h, z + 1.6], 'glow', { rot: [0, i * 25, 0], paint: null, tone: .1 })); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b], i) => P.box('bhorn' + i, [a * 6.6 - 1, 26, b * 6.6 - 1], [a * 6.6 + 1, 32.6, b * 6.6 + 1], 'gold', { paint: null, rot: [b * 10, 0, -a * 10] })); }
  // ---- banner
  { const P = piece('banner', 26); P.box('pole', [-1, 0, -1], [1, 74, 1], 'iron', { paint: null }); P.box('pfoot', [-5, 0, -5], [5, 3, 5]); P.box('bar', [-10, 66, -1.4], [10, 68.4, 1.4], 'gold', { paint: null }); P.box('finial', [-1.8, 73, -1.8], [1.8, 80, 1.8], 'gold', { paint: null }); const edge = p => { if (p.k !== 'north' && p.k !== 'south') return; if (p.x < 2 || p.x > p.w - 3) p.useMat(p.c, 'gold', .5 + (p.y % 5 === 0 ? .2 : 0), .4); const cx = p.pos[0] - P.x, cy = p.pos[1] - 46, r = Math.hypot(cx, cy); if (r > 4 && r < 5.4) p.useMat(p.c, 'gold', .6, .4); else if (r <= 4) p.c.t -= .3; const a = Math.atan2(cx, cy) / (Math.PI / 4), f = Math.abs(a - Math.round(a)) * r; if (r > 6 && r < 9.4 && f < .7) p.useMat(p.c, 'gold', .55, .4); }; P.box('cl1', [-9, 26, -.9], [9, 67, -.1], 'cloth', { paint: edge }); P.box('cl2', [-9, 17, -.9], [-3, 26, -.1], 'cloth', { paint: edge }); P.box('cl3', [-3, 12, -.9], [3, 26, -.1], 'cloth', { paint: edge }); P.box('cl4', [3, 20, -.9], [9, 26, -.1], 'cloth', { paint: edge }); }
  // ---- floor slabs (two variants, top faces only matter)
  ['slab_a', 'slab_b'].forEach((n, v) => { const P = piece(n, 48); const cut = v ? [[-24, -24, 0, 24], [0, -24, 24, -4], [0, -4, 24, 24]] : [[-24, -24, 24, 0], [-24, 0, -2, 24], [-2, 0, 24, 24]]; cut.forEach(([x0, z0, x1, z1], i) => P.box('sl' + i, [x0 + .2, -5, z0 + .2], [x1 - .2, -hash2(i, v, 3) * .9, z1 - .2], 'paving', { skip: ['down'], tone: i % 2 ? -.1 : -.03, paint: p => { if (p.k === 'up') { const e = Math.min(p.x, p.y, p.w - 1 - p.x, p.h - 1 - p.y); if (e === 0) { p.c.t += p.hash(3) < .3 ? -.12 : .1; p.c.h = -1; } const c = Math.abs(p.noise(.06, 9) - .5); if (c < .012) { p.c.t -= .22; p.c.h = -1; } } } })); });
  window.MODEL_BUILD = F.build();
})();
