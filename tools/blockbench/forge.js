/*
 * FORGE - modelling, painting and inspection toolkit that runs INSIDE Blockbench.
 *
 * Load it through the Blockbench MCP (`risky_eval`):
 *   window.__fs = require('fs'); (0,eval)(__fs.readFileSync('<repo>/tools/blockbench/forge.js','utf8')); Forge.version
 *
 * It creates ordinary Blockbench groups, cubes, textures and PBR texture groups, so the
 * resulting .bbmodel is a normal, hand-editable Blockbench project.
 *
 * Conventions
 *   - Model faces north (-Z). Character's right side is +X.
 *   - 1 unit = 1 Blockbench unit (exported at 1/16 m). Texel density is `density` px per unit.
 *   - Bones may carry a rest rotation; boxes are authored in un-rotated model space.
 *   - A box may taper: { top: [width, depth, shift x, shift z], bot: [...] }, width and depth as a share of the box.
 *   - Draw ornament instead of building it: { draw: [{ faces, pts, w, dt or mat }] }, F.strokes for pictures across several boxes.
 *   - A human body and face to start from: hero.js (F.body, F.face).
 */
(function () {
  const fs = window.__fs; // set by the loader: window.__fs = require('fs')
  const T = THREE;
  const F = { version: '1.0', bones: {}, boxes: [], ramps: {}, mats: {}, glyphs: {}, painters: {} };
  window.Forge = F;

  // ------------------------------------------------------------------ maths / noise
  const D2R = Math.PI / 180;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const hash2 = (x, y, s) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vnoise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); return lerp(lerp(hash2(xi, yi, s), hash2(xi + 1, yi, s), fx), lerp(hash2(xi, yi + 1, s), hash2(xi + 1, yi + 1, s), fx), fy); };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  F.util = { clamp, lerp, smooth, hash2, vnoise, rng, hashStr, D2R };
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  // ------------------------------------------------------------------ project
  F.begin = function (name, opt = {}) {
    F.opt = Object.assign({ atlas: 1024, density: 2, pad: 1 }, opt);
    // Rebuilding replaces the open tab, but only one this toolkit made: never discard someone's unsaved manual work
    const p = ModelProject.all.find(p => p.name === name);
    if (p && !p.__forge && !p.saved) throw new Error('"' + name + '" is open in Blockbench with unsaved changes. Save or close that tab first.');
    if (p) { if (Project !== p) p.select(); /* closing a tab in the background brings the old front tab back later, over the new one */ p.close(true); }
    newProject(Formats.free);
    F.project = Project; Project.__forge = true;
    Project.name = name; Project.geometry_name = name;
    Project.texture_width = Project.texture_height = F.opt.atlas;
    F.bones = {}; F.boxes = []; F.locators = []; F.up = 0;
    F.name = name;
    return F;
  };

  // F.raise(8): everything after it is authored on the ground but stands 8 units higher (stilts, plinths, riders). F.raise(0) ends it. paint's p.pos stays un-raised
  F.raise = n => { F.up = n; };
  F.bone = function (name, parent, pivot, rot = [0, 0, 0], extra = {}) {
    if (F.up) pivot = [pivot[0], pivot[1] + F.up, pivot[2]];
    const g = new Group({ name, origin: pivot.slice(), rotation: rot.slice() });
    g.addTo(parent ? F.bones[parent].group : undefined).init();
    F.bones[name] = Object.assign({ name, parent, pivot, rot, group: g }, extra);
    return name;
  };

  // resize a finished part: const m = F.mark(); ...boxes and bones...; F.resize(m, .8, [x, y, z], [dx, dy, dz]) shrinks everything made since the mark around a point, then moves it
  F.mark = () => ({ boxes: F.boxes.length, bones: Object.keys(F.bones).length });
  F.resize = (m, k, O, by = [0, 0, 0]) => {
    const f = v => v.map((x, i) => O[i] + (x - O[i]) * k + by[i]); F.boxes.slice(m.boxes).forEach(b => { b.from = f(b.from); b.to = f(b.to); b.origin = f(b.origin); if (b.tp) b.tp = { top: [b.tp.top[0], b.tp.top[1], b.tp.top[2] * k, b.tp.top[3] * k], bot: [b.tp.bot[0], b.tp.bot[1], b.tp.bot[2] * k, b.tp.bot[3] * k] }; });
    Object.values(F.bones).slice(m.bones).forEach(b => { b.pivot = f(b.pivot); b.group.origin.splice(0, 3, ...b.pivot); }); Canvas.updateAllBones();
  };

  // Tapered blocks: top / bot = [kx, kz, dx, dz] scale the upper / lower end of a box and push it sideways (units). top: [.5, .6] is a limb that gets thinner, top: [.03, .03] a spike,
  // bot: [.6, .7, 0, -1] a jaw. Everything else (rot, trim, paint, draw) works as on a plain box. They become Blockbench meshes instead of cubes
  const ends = o => { if (!o.top && !o.bot) return null; const e = q => [Math.max(.03, q?.[0] ?? 1), Math.max(.03, q?.[1] ?? 1), q?.[2] || 0, q?.[3] || 0]; return { top: e(o.top), bot: e(o.bot) }; };
  const rect = (b, e) => { const cx = (b.from[0] + b.to[0]) / 2 + e[2], cz = (b.from[2] + b.to[2]) / 2 + e[3], hx = (b.to[0] - b.from[0]) / 2 * e[0], hz = (b.to[2] - b.from[2]) / 2 * e[1]; return { x0: cx - hx, x1: cx + hx, z0: cz - hz, z1: cz + hz }; };
  // box: from/to in un-rotated model space. opts: rot, origin, trim, glyph, glow, paint, ao, skip: ['down', ...] leaves faces out, coarse: ['up', ...] gives faces half the texel density (big glows, faces almost nobody sees)
  F.box = function (bone, name, a, b, mat, opts = {}) {
    const from = [0, 1, 2].map(i => Math.min(a[i], b[i])), to = [0, 1, 2].map(i => Math.max(a[i], b[i]));
    const origin = (opts.origin || [0, 1, 2].map(i => (from[i] + to[i]) / 2)).slice(), up = F.up || 0;
    from[1] += up; to[1] += up; origin[1] += up;
    F.boxes.push({ bone, name, from, to, mat, rot: opts.rot || [0, 0, 0], origin, tp: ends(opts), opts: up ? Object.assign({}, opts, { up }) : opts });
    return F.boxes[F.boxes.length - 1];
  };
  // centre/size helper
  F.cbox = (bone, name, c, s, mat, opts) => F.box(bone, name, c.map((v, i) => v - s[i] / 2), c.map((v, i) => v + s[i] / 2), mat, opts);

  // a box from point p to point q (ropes, twigs, legs, came). w = width, d = depth. In its own space it runs up +Y from p
  F.beam = (bone, name, p, q, w, d, mat, o = {}) => {
    const v = q.map((x, i) => x - p[i]), L = Math.hypot(...v), rx = Math.atan2(v[2], Math.hypot(v[0], v[1])), rz = Math.atan2(-v[0], v[1]);
    let rot = [rx / D2R, 0, rz / D2R]; if (o.spin) { /* degrees around its own length: turns the broad side of a feather or blade */ const e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz, 'ZYX')).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), o.spin * D2R)), 'ZYX'); rot = [e.x / D2R, e.y / D2R, e.z / D2R]; }
    return F.box(bone, name, [p[0] - w / 2, p[1] - (o.lap || 0), p[2] - d / 2], [p[0] + w / 2, p[1] + L + (o.lap || 0), p[2] + d / 2], mat, Object.assign({}, o, { rot, origin: p.slice() }));
  };
  // a bent chain of tapered blocks through points: horns, locks of hair, tails, tentacles. w, d = [first, last] or a function of 0..1
  F.curve = (bone, name, pts, w, d, mat, o = {}) => {
    const at = q => typeof q === 'function' ? q : Array.isArray(q) ? t => q[0] + (q[1] - q[0]) * t : () => q, W = at(w), D = at(d), n = pts.length - 1, out = [];
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, k = o.flow ?? 1; out.push(F.beam(typeof bone === 'function' ? bone(i) : bone, name + i, pts[i], pts[i + 1], W(a), D(a), mat, Object.assign({ lap: i ? Math.min(W(a), D(a)) * .22 * k : 0 }, o, { top: [Math.max(.05, W(b) / W(a)), Math.max(.05, D(b) / D(a))] }))); }
    return out;
  };
  // several ramps or materials in one call
  F.palette = o => { for (const n in o) F.ramp(n, o[n].split(' ').map(c => '#' + c)); };
  F.materials = o => { for (const n in o) F.mat(n, o[n]); };

  // Mirrored authoring: fn receives a builder where +X is "outward"; s=+1 right, -1 left
  F.side = function (s, fn) {
    const sx = s > 0 ? 'r' : 'l';
    const mv = v => [v[0] * s, v[1], v[2]], mr = r => [r[0], r[1] * s, r[2] * s];
    fn({
      s, sx,
      bone: (n, p, piv, rot = [0, 0, 0], ex) => F.bone(n + '_' + sx, p.replace('$', sx), mv(piv), mr(rot), ex),
      box: (bn, n, a, b, m, o = {}) => {
        const o2 = Object.assign({}, o);
        if (o.rot) o2.rot = mr(o.rot);
        if (o.origin) o2.origin = mv(o.origin); for (const e of ['top', 'bot']) if (o[e]?.[2]) o2[e] = [o[e][0], o[e][1], o[e][2] * s, o[e][3] || 0];
        if (s < 0 && o.draw) o2.draw = o.draw.map(d => d.mirror ? d : Object.assign({}, d, { pts: d.pts.map(p => [-p[0], p[1]]), faces: d.faces.map(k => k === 'east' ? 'west' : k === 'west' ? 'east' : k) }));
        return F.box(bn.replace('$', sx), n + '_' + sx, mv(a), mv(b), m, o2);
      }
    });
  };
  F.both = fn => { F.side(1, fn); F.side(-1, fn); };
  // author a weapon or prop around its own origin: const W = F.local('weapon', [x, y, z]); W('shaft', [-1, -8, -1], [1, 20, 1], 'wood')
  F.local = (bone, o) => { const at = v => v.map((x, i) => x + o[i]); return (n, a, b, m, q = {}) => F.box(bone, n, at(a), at(b), m, q.origin ? Object.assign({}, q, { origin: at(q.origin) }) : q); };
  // closed fist hanging from the wrist pivot [x, y, z]; whatever it holds runs along Z through [x, y - 3.2 k, z]. Use inside F.both / F.side: F.fist(box, 'hand_$', [8.6, 14.4, .2], 'skin')
  F.fist = (box, bone, [X, Y, Z], mat, k = 1) => {
    const b = (n, a, c, tone = 0) => box(bone, n, [X + a[0] * k, Y + a[1] * k, Z + a[2] * k], [X + c[0] * k, Y + c[1] * k, Z + c[2] * k], mat, { tone });
    b('palm', [-1.9, -3, -2.1], [1.8, .4, 2.1]); b('thumb', [-2.4, -3.6, -2.9], [-.8, -.8, -1.6]);
    for (let i = 0; i < 4; i++) { const z = -2.1 + i * 1.05; b('finger' + i, [.2, -4.5, z], [2.2, -2.4, z + .95], .04); b('tip' + i, [-2, -4.7, z + .05], [.6, -3.4, z + .9], -.04); }
  };

  // ------------------------------------------------------------------ materials
  F.ramp = (n, colors) => { F.ramps[n] = colors.map(hex); };
  F.mat = (n, def) => { F.mats[n] = Object.assign({ metal: 0, rough: .8, painter: 'flat', base: .45, noise: .1, bevel: 1 }, def); };
  F.glyph = (n, rows, key) => { F.glyphs[n] = { rows, key, w: Math.max(...rows.map(r => r.length)), h: rows.length }; };

  // ------------------------------------------------------------------ face frames
  // For every face: size axes and a function mapping (u,v in 0..1, v down) to model-space point + normal
  const FACES = {
    north: { n: [0, 0, -1], w: 0, h: 1, p: (b, u, v) => [lerp(b.to[0], b.from[0], u), lerp(b.to[1], b.from[1], v), b.from[2]] },
    south: { n: [0, 0, 1], w: 0, h: 1, p: (b, u, v) => [lerp(b.from[0], b.to[0], u), lerp(b.to[1], b.from[1], v), b.to[2]] },
    east: { n: [1, 0, 0], w: 2, h: 1, p: (b, u, v) => [b.to[0], lerp(b.to[1], b.from[1], v), lerp(b.to[2], b.from[2], u)] },
    west: { n: [-1, 0, 0], w: 2, h: 1, p: (b, u, v) => [b.from[0], lerp(b.to[1], b.from[1], v), lerp(b.from[2], b.to[2], u)] },
    up: { n: [0, 1, 0], w: 0, h: 2, p: (b, u, v) => [lerp(b.from[0], b.to[0], u), b.to[1], lerp(b.from[2], b.to[2], v)] },
    down: { n: [0, -1, 0], w: 0, h: 2, p: (b, u, v) => [lerp(b.from[0], b.to[0], u), b.from[1], lerp(b.to[2], b.from[2], v)] },
  };
  F.FACES = FACES;
  const FKEYS = Object.keys(FACES);

  F.restMatrices = function () {
    const M = {};
    const get = n => {
      if (M[n]) return M[n];
      const b = F.bones[n], par = b.parent ? F.bones[b.parent] : null;
      const pp = par ? par.pivot : [0, 0, 0];
      const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(b.rot[0] * D2R, b.rot[1] * D2R, b.rot[2] * D2R, 'ZYX'));
      m.setPosition(b.pivot[0] - pp[0], b.pivot[1] - pp[1], b.pivot[2] - pp[2]);
      if (par) m.premultiply(get(b.parent));
      return M[n] = m;
    };
    Object.keys(F.bones).forEach(get);
    return M;
  };
  const boxMatrix = (b, M) => {
    const piv = F.bones[b.bone].pivot;
    const r = new T.Matrix4().makeRotationFromEuler(new T.Euler(b.rot[0] * D2R, b.rot[1] * D2R, b.rot[2] * D2R, 'ZYX'));
    const m = new T.Matrix4().makeTranslation(b.origin[0] - piv[0], b.origin[1] - piv[1], b.origin[2] - piv[2]).multiply(r)
      .multiply(new T.Matrix4().makeTranslation(-b.origin[0], -b.origin[1], -b.origin[2]));
    return m.premultiply(M[b.bone]);
  };

  // lines for paint functions, in any two coordinates: const ink = F.strokes([{ pts: [[x, y], ...], w, w2, mat }]); ink(x, y) is the line there, or nothing. Used for pictures that run across several boxes (capes, skirts)
  F.strokes = list => {
    const cat = (a, b, c, e, t) => a.map((_, i) => .5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - e[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + e[i]) * t * t * t));
    const L = list.map(d => { const P = d.pts, n = P.length, out = []; if (d.line || n < 3) out.push(...P); else { for (let i = 0; i < n - 1; i++) for (let k = 0; k < 8; k++) out.push(cat(P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(n - 1, i + 2)], k / 8)); out.push(P[n - 1]); } return { ...d, out }; });
    return (x, y) => { for (const d of L) for (const m of d.mirror ? [1, -1] : [1]) { const px = x * m; for (let i = 0; i < d.out.length - 1; i++) { const a = d.out[i], b = d.out[i + 1], vx = b[0] - a[0], vy = b[1] - a[1], k = clamp(((px - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy || 1)), q = Math.hypot(px - a[0] - vx * k, y - a[1] - vy * k); if (q < lerp(d.w, d.w2 ?? d.w, (i + k) / (d.out.length - 1)) / 2) return d; } } return null; };
  };

  // ------------------------------------------------------------------ base painters -> per texel {t, ramp?, h, m, r, e}
  const P = F.painters, fdW = f => f.b.to[FACES[f.k].w] - f.b.from[FACES[f.k].w];
  const edge = (f, x, y) => Math.min(x, y, f.w - 1 - x, f.h - 1 - y);
  P.flat = (f, m) => (x, y) => ({ t: m.base, h: 0 });
  // A window into the turning sky: the viewer draws the stars, this is only the tint. Use it on a material with `sky: 1`
  P.sky = (f, m) => (x, y) => { const p = f.pos(x, y); return { t: m.base + (vnoise(p[0] * .09 + 30, p[1] * .09 + p[2] * .07 + 30, 5) - .5) * m.noise * 2, h: 0, r: m.rough }; };

  // Hard metal plate: bevelled rim, top-lit gradient, cool scratches, chipped edges
  P.plate = (f, m) => {
    const big = f.w >= 9 && f.h >= 9, s = f.seed;
    const scr = []; const R = rng(s);
    const n = Math.floor(f.w * f.h / 90 * (m.scratch ?? 1));
    for (let i = 0; i < n; i++) scr.push([R() * f.w | 0, R() * f.h | 0, 1 + (R() * 3 | 0), R() < .5 ? 1 : -1, R() < .6 ? .16 : -.14]);
    return (x, y) => {
      const v = y / Math.max(1, f.h - 1), e = edge(f, x, y);
      let t = m.base + .12 * (.5 - v) + (vnoise(x * .28, y * .28, s) - .5) * m.noise * 2.2 + (hash2(x, y, s) - .5) * m.noise * .5, h = 0;
      if (e === 0 && f.w > 2 && f.h > 2) {
        h = -1;
        const chip = hash2(x, y, s + 9) < .14;
        if (y === 0) t += chip ? .32 : .22; else if (y === f.h - 1) t -= .16; else if (x === 0) t += .12; else t -= .02;
      } else if (big && e === 2) { t -= .1; h = -.55; }
      else if (big && e === 3 && y === 3) t += .07;
      for (const [sx, sy, l, d, k] of scr) { const q = x - sx; if (q >= 0 && q < l && y === sy + q * d && e > 0) t += k; }
      return { t, h, r: m.rough + (hash2(x, y, s + 3) - .5) * .12 - (e === 0 ? .1 : 0) };
    };
  };
  // Ornamental metal (gold): strong banded sheen, bright rim, tarnish in recesses
  P.gilt = (f, m) => {
    const s = f.seed;
    return (x, y) => {
      const v = y / Math.max(1, f.h - 1), u = x / Math.max(1, f.w - 1), e = edge(f, x, y);
      let t = m.base + .1 * (.5 - v) + .07 * Math.cos((u * .8 + v * .6) * 4.2 + (s % 7)) + (vnoise(x * .4, y * .4, s) - .5) * m.noise * 1.6, h = 0;
      if (f.w > 2 && f.h > 2 && e === 0) { h = -1; if (y === 0) t += .24; else if (y === f.h - 1) t -= .22; else if (x === 0) t += .1; else t -= .08; }
      else if (f.h <= 2 && y === 0) t += .14; else if (f.h === 2 && y === 1) t -= .12;
      if (hash2(x, y, s + 5) < .025) t -= .14;
      return { t, h, r: m.rough + (vnoise(x * .6, y * .6, s + 1) - .5) * .25 };
    };
  };
  // Woven cloth: long soft folds along v, weave, darker toward hem
  P.cloth = (f, m) => {
    const s = m.shared ? hashStr(m.shared) : f.seed; const ph = (s % 100) / 10;
    return (x, y) => {
      const p = f.pos(x, y); const k = (Math.abs(f.n[2]) > .5 ? p[0] : p[2]) * .95 + ph;
      const fold = Math.sin(k * 1.35 + Math.sin(p[1] * .16) * .9) * .5 + Math.sin(k * 2.9 + 1.7 + p[1] * .07) * .28;
      let t = m.base + fold * .17 + (((x + y) & 1) ? .025 : -.025) + (vnoise(x * .35, y * .18, s) - .5) * m.noise * 1.6;
      if (m.fade) t += m.fade * smooth(m.fadeFrom ?? 24, m.fadeTo ?? 4, p[1]);
      return { t, h: fold * .7 + (((x + y) & 1) ? .12 : 0), r: m.rough };
    };
  };
  // Overlapping scale / lamellar mail
  P.scale = (f, m) => {
    const s = f.seed;
    return (x, y) => {
      const row = Math.floor(y / 3), ox = (row & 1) ? 2 : 0, cx = ((x + ox) % 4 + 4) % 4, cy = y % 3;
      let t = m.base, h = 0;
      if (cy === 0) { t += (cx === 0 ? -.25 : .16); h = cx === 0 ? -1 : .2; }
      else if (cy === 1) { t += (cx === 0 ? -.2 : cx === 1 ? .1 : 0); h = cx === 0 ? -.8 : .3; }
      else { t += (cx === 2 || cx === 1 ? -.02 : -.22); h = (cx === 2 || cx === 1) ? .1 : -1; }
      t += (hash2(x - cx, row, s) - .5) * .16 + .08 * (.5 - y / f.h);
      return { t, h, r: m.rough };
    };
  };
  // Smooth carved material (ivory, bone, porcelain) with faint veins
  P.carved = (f, m) => {
    const s = f.seed;
    return (x, y) => {
      const v = y / Math.max(1, f.h - 1), e = edge(f, x, y);
      let t = m.base + .1 * (.5 - v) + (vnoise(x * .3, y * .3, s) - .5) * m.noise * 1.6, h = 0;
      if (e === 0 && f.w > 3 && f.h > 3) { h = -.6; t += y === 0 ? .1 : y === f.h - 1 ? -.13 : -.02; }
      const vein = Math.abs(vnoise(x * .33, y * .23, s + 21) - .5);
      if (vein < .03 && e > 0) { t -= .1; h -= .3; }
      return { t, h, r: m.rough };
    };
  };
  // Emissive energy: hot centre, cooler rim, flicker cells
  P.glow = (f, m) => {
    const s = f.seed;
    return (x, y) => {
      const u = (x + .5) / f.w * 2 - 1, v = (y + .5) / f.h * 2 - 1;
      const d = Math.max(Math.abs(u) * (f.w > 2 ? 1 : 0), Math.abs(v) * (f.h > 2 ? 1 : 0));
      const t = m.base + .3 * (1 - d) - .12 + (vnoise(x * .6, y * .6, s) - .5) * m.noise * 2;
      return { t, h: 0, r: .6, e: (m.glow ?? 1) * clamp(.55 + t * .5) };
    };
  };
  P.leather = (f, m) => {
    const s = f.seed;
    return (x, y) => {
      const e = edge(f, x, y);
      let t = m.base + (vnoise(x * .4, y * .4, s) - .5) * .3 + (hash2(x, y, s) - .5) * .12, h = (hash2(x, y, s) - .5) * .5;
      if (e === 0) { t += y === 0 ? .1 : -.12; h = -.8; }
      return { t, h, r: m.rough };
    };
  };
  // Skin and other soft things: almost no grain, no bevel. Everything else comes from a paint function
  P.skin = (f, m) => { const s = f.seed; return (x, y) => { const p = f.pos(x, y); return { t: m.base + (vnoise(p[0] * .8 + 40, p[1] * .8 + p[2] * .6, 7) - .5) * m.noise + (hash2(x, y, s) - .5) * .02, h: 0, r: m.rough }; }; };
  // Coloured enamel or lacquered plate: calm surface, a soft sheen from above, a bright and a dark edge, a few scratches. For armour that carries drawn ornament
  P.enamel = (f, m) => {
    const s = f.seed, R = rng(s), scr = Array.from({ length: Math.floor(f.w * f.h / 260 * (m.scratch ?? 1)) }, () => [R() * f.w | 0, R() * f.h | 0, 2 + (R() * 5 | 0), R() < .5 ? 1 : -1]);
    return (x, y) => {
      const v = y / Math.max(1, f.h - 1), e = edge(f, x, y); let t = m.base + (m.sheen ?? .2) * (.45 - v) + (vnoise(x * .1, y * .1, s) - .5) * m.noise * 2, h = 0, r = m.rough;
      if (f.w > 4 && f.h > 4) { if (e === 0) { h = -1; t += y === 0 ? .2 : y === f.h - 1 ? -.16 : .05; } else if (e === 1) t += y === 1 ? .1 : y === f.h - 2 ? -.06 : 0; }
      for (const [sx, sy, l, d] of scr) { const q = x - sx; if (q >= 0 && q < l && y === sy + ((q * d) >> 1) && e > 1) { t += .09; r += .12; } }
      return { t, h, r: r + (vnoise(x * .2, y * .2, s + 3) - .5) * .12 };
    };
  };
  // Hair: long strands along the longer side (or `along`), a band of light across them. Works on F.curve locks
  P.hair = (f, m) => { const s = f.seed, v = m.along ? m.along === 'v' : f.h >= f.w * .7; return (x, y) => { const a = v ? x : y, b = v ? y : x, L = v ? f.h : f.w, k = vnoise(a * .9, b * .045, s) - .5, q = b / Math.max(1, L - 1), band = Math.exp(-Math.pow((q - .32 - k * .25) / .16, 2)); return { t: m.base + k * .62 + (hash2(a, b >> 4, s + 2) - .5) * .1 + band * (m.shine ?? .2) - q * .06, h: k * 1.6, r: m.rough }; }; };
  // Fine ring mail
  P.mail = (f, m) => (x, y) => { const c = (x + (y >> 1 & 1) * 2) & 3, d = y & 1; return { t: m.base + (c === 0 ? -.24 : c === 2 ? .14 : 0) + (d ? -.07 : .05) + (hash2(x >> 2, y >> 1, f.seed) - .5) * .12 + .1 * (.5 - y / f.h), h: c === 0 ? -.8 : .3, r: m.rough }; };
  // One feather or leaf: a quill down the middle, barbs running down and out, lighter edge
  P.feather = (f, m) => { const s = f.seed; return (x, y) => { const u = (x + .5) / f.w * 2 - 1, v = y / f.h, a = Math.abs(u), q = a < 1.3 / f.w, b = ((y - a * f.w * .45 + 400) | 0) % 4; return { t: m.base + (q ? .26 : 0) + (b === 0 ? -.09 : b === 2 ? .03 : 0) + (a > .8 ? .1 : 0) - v * (m.tipDark ?? .1) + (hash2(x >> 1, (y - a * 4) >> 2, s) - .5) * .12, h: q ? 1 : b === 0 ? -.5 : 0, r: m.rough }; }; };
  // Wrapped grip
  P.wrap = (f, m) => (x, y) => { const k = (x + y * 2) % 6; return { t: m.base + (k < 1 ? -.28 : k < 3 ? .12 : 0) + (hash2(x, y, f.seed) - .5) * .08, h: k < 1 ? -1 : k < 3 ? .4 : 0, r: m.rough }; };

  // Sawn wood. Grain runs along the longer side (or `along: 'u' | 'v'`). `coat` = ramp of old paint that has flaked off at edges and in patches (`wear` 0..1)
  P.wood = (f, m) => {
    const s = f.seed, v = m.along ? m.along === 'v' : f.h >= f.w, R = rng(s), kn = Array.from({ length: Math.floor(f.w * f.h / 220 * (m.knots ?? 1) + R()) }, () => [R() * f.w, R() * f.h]);
    return (x, y) => {
      const a = v ? x : y, b = v ? y : x, e = edge(f, x, y); let t = m.base + (vnoise(a * .85, b * .07, s) - .5) * .42 + (hash2(a, b >> 2, s + 4) - .5) * .12 + .08 * (.5 - y / f.h), h = (vnoise(a * .9, b * .09, s + 1) - .5) * .9;
      for (const [kx, ky] of kn) { const d = Math.hypot((x - kx) * (v ? 1.3 : .7), (y - ky) * (v ? .7 : 1.3)); if (d < 1) { t -= .3; h -= .6; } else if (d < 2) t -= .12; }
      if (e === 0 && f.w > 2 && f.h > 2) { h = -1; t += y === 0 ? .16 : y === f.h - 1 ? -.18 : .04; } if (hash2(a, b >> 3, s + 7) < .04) { t -= .2; h -= .5; }
      if (m.coat) { const w = m.wear ?? .4, q = vnoise(x * .22, y * .16, s + 11) * .6 + vnoise(x * .7, y * .4, s + 12) * .4 + (e === 0 ? -.3 : e === 1 ? -.1 : 0); if (q > w) return { t: (m.coatBase ?? .5) + (vnoise(a * .8, b * .1, s) - .5) * .18 + (hash2(x, y, s) - .5) * .06 + .1 * (.5 - y / f.h), h: .5, ramp: m.coat, r: .72 }; if (q > w - .05) t -= .16; }
      return { t, h, r: m.rough };
    };
  };
  // Patchwork: square patches (`cell` units) in the ramps listed in `patches`, puffed up between stitched seams. Continues across neighbouring boxes
  P.quilt = (f, m) => {
    const s = hashStr(m.shared || 'quilt'), C = m.cell ?? 3.2;
    return (x, y) => {
      const p = f.pos(x, y), side = Math.abs(f.n[0]) > .5, u = (side ? p[2] + 40 : p[0]) / C + 50.5, v = p[1] / C + 50, cu = Math.floor(u), cv = Math.floor(v), du = Math.min(u - cu, 1 - u + cu), dv = Math.min(v - cv, 1 - v + cv), d = Math.min(du, dv) * C;
      const id = hash2(cu, cv + (side ? 90 : f.n[2] > .5 ? 40 : 0), s), ramp = m.patches[Math.floor(id * m.patches.length)], kind = hash2(cu, cv, s + 2); let t = m.base + (id * 7 % 1 - .5) * .12 + (((x + y) & 1) ? .02 : -.02), h = smooth(0, 1.2, d);
      if (d < .5) { t -= .2; h = -.7; if (((x + y) % 3) === 0) t += .34; } else t += .1 * (.5 - (v - cv)) * -1 + .06;
      if (kind > .72 && d > .5 && ((x + y) % 4 === 0)) t += .13; else if (kind < .2 && d > .5 && (y % 3 === 0)) t -= .12;
      return { t, h, ramp, r: m.rough };
    };
  };
  // Woven reed or basketwork
  P.weave = (f, m) => (x, y) => { const c = m.strand ?? 3, i = Math.floor(x / c), j = y >> 1, over = (i + j) & 1, q = x % c, k = over ? .16 - Math.abs(q - (c - 1) / 2) * .05 : -.08; return { t: m.base + k + (y & 1 ? -.1 : .05) + (hash2(i, j, f.seed) - .5) * .16 + (over ? 0 : (q === 0 || q === c - 1 ? -.16 : 0)), h: over ? .6 : -.5, r: m.rough }; };
  // Fur, feathers, moss, thatch: ragged strands hanging down
  P.fur = (f, m) => { const s = f.seed, L = m.tuft ?? 5; return (x, y) => { const o = Math.floor(hash2(x, 0, s) * L), k = ((y + o) % L) / L, n = hash2(x, Math.floor((y + o) / L), s + 3); return { t: m.base + (n - .5) * m.noise * 2.4 + (.5 - k) * .34 + (y === 0 ? .1 : 0), h: .5 - k + (n - .5), r: m.rough }; }; };
  // Bronze that has gone green: metal shows on edges and worn spots, `crust` ramp grows everywhere else (`growth` 0..1)
  P.patina = (f, m) => { const g = P.gilt(f, m), s = f.seed; return (x, y) => { const c = g(x, y), e = edge(f, x, y), L = m.patch ?? .2, q = vnoise(x * L, y * L * .8, s + 31) * .72 + vnoise(x * .7, y * .6, s + 32) * .28 + (y / f.h - .3) * .3 - (e === 0 ? .32 : 0); if (q > 1 - (m.growth ?? .5)) { const k = clamp((q - 1 + (m.growth ?? .5)) * 3); return { t: .34 + k * .3 + (hash2(x, y, s) - .5) * .16, h: c.h + .3 + hash2(x, y, s + 2) * .3, ramp: m.crust, m: .12, r: .86 }; } return c; }; };

  // ------------------------------------------------------------------ build cubes, atlas, textures
  F.build = function () {
    const den = F.opt.density, A = F.opt.atlas, pad = F.opt.pad;
    const M = F.restMatrices();
    F.boxes.forEach(b => { b.M = boxMatrix(b, M); b.inv = b.M.clone().invert(); b.R = new T.Matrix3().setFromMatrix4(b.M); });

    // --- faces
    const faces = [];
    F.boxes.forEach((b, bi) => {
      const mat = F.mats[b.mat]; if (!mat) throw new Error('Unknown material ' + b.mat + ' on ' + b.name);
      const size = [0, 1, 2].map(i => b.to[i] - b.from[i]);
      FKEYS.forEach(k => {
        const fd = FACES[k];
        if (b.opts.skip && b.opts.skip.includes(k)) return;
        if (b.tp) { // a side that is a trapezoid: painted as a rectangle around it, in true size, so pixels stay square
          const A = rect(b, b.tp.top), C = rect(b, b.tp.bot), y1 = b.to[1], y0 = b.from[1], q = { north: [A.x1, A.z0, A.x0, A.z0, C.x1, C.z0, C.x0, C.z0], south: [A.x0, A.z1, A.x1, A.z1, C.x0, C.z1, C.x1, C.z1], east: [A.x1, A.z1, A.x1, A.z0, C.x1, C.z1, C.x1, C.z0], west: [A.x0, A.z0, A.x0, A.z1, C.x0, C.z0, C.x0, C.z1] }[k];
          const c = q ? [[q[0], y1, q[1]], [q[2], y1, q[3]], [q[4], y0, q[5]], [q[6], y0, q[7]]] : k === 'up' ? [[A.x0, y1, A.z0], [A.x1, y1, A.z0], [A.x0, y1, A.z1], [A.x1, y1, A.z1]] : [[C.x0, y0, C.z1], [C.x1, y0, C.z1], [C.x0, y0, C.z0], [C.x1, y0, C.z0]]; // top left, top right, bottom left, bottom right
          const U = k === 'east' ? [0, 0, -1] : k === 'west' ? [0, 0, 1] : k === 'north' ? [-1, 0, 0] : [1, 0, 0], dot = (a, d) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2], S = c.map(p => dot(p, U)), s0 = Math.min(S[0], S[2]), s1 = Math.max(S[1], S[3]), W = s1 - s0, D = c[2].map((x, i) => x - c[0][i] - U[i] * (S[2] - S[0])), H = Math.hypot(...D); if (W < .05 || H < .05 || Math.max(S[1] - S[0], S[3] - S[2]) < .05) return;
          const o0 = c[0].map((x, i) => x - U[i] * (S[0] - s0)), n = [D[1] * U[2] - D[2] * U[1], D[2] * U[0] - D[0] * U[2], D[0] * U[1] - D[1] * U[0]].map(x => x / H), w = Math.max(1, Math.round(W * den)), h = Math.max(1, Math.round(H * den)), cu = S.map(s => (s - s0) / W);
          const f = { b, bi, k, w, h, n, mat, seed: hashStr(b.name + k) % 100000, c, cu, at: (u, v) => o0.map((x, i) => x + U[i] * W * u + D[i] * v), l: v => lerp(cu[0], cu[2], v), r: v => lerp(cu[1], cu[3], v), W };
          f.row = y => { const v = (y + .5) / h, a = Math.round(f.l(v) * w), z = Math.round(f.r(v) * w); return [Math.min(a, w - 1), Math.max(1, z - a)]; }; f.pos = (x, y) => f.at((x + (f.x0 || 0) + .5) / w, (y + .5) / h); faces.push(f); return;
        }
        const dn = b.opts.coarse && b.opts.coarse.includes(k) ? den / 2 : den, w = Math.max(1, Math.round(size[fd.w] * dn)), h = Math.max(1, Math.round(size[fd.h] * dn));
        const f = { b, bi, k, w, h, n: fd.n, mat, seed: hashStr(b.name + k) % 100000 };
        f.at = (u, v) => fd.p(b, u, v); f.pos = (x, y) => fd.p(b, (x + .5) / w, (y + .5) / h);
        faces.push(f);
      });
    });

    // --- hidden face culling: face fully inside other boxes of the same bone
    const byBone = {};
    F.boxes.forEach(b => (byBone[b.bone] = byBone[b.bone] || []).push(b));
    const v = new T.Vector3();
    const inside = (bx, p, eps) => { v.copy(p).applyMatrix4(bx.inv); if (bx.tp) { const k = (v.y - bx.from[1]) / (bx.to[1] - bx.from[1]); if (k < 0 || k > 1) return false; const A = rect(bx, bx.tp.top), C = rect(bx, bx.tp.bot); return v.x > lerp(C.x0, A.x0, k) - eps && v.x < lerp(C.x1, A.x1, k) + eps && v.z > lerp(C.z0, A.z0, k) - eps && v.z < lerp(C.z1, A.z1, k) + eps; } return v.x > bx.from[0] - eps && v.x < bx.to[0] + eps && v.y > bx.from[1] - eps && v.y < bx.to[1] + eps && v.z > bx.from[2] - eps && v.z < bx.to[2] + eps; };
    let culled = 0;
    const live = faces.filter(f => {
      const nW = new T.Vector3(...f.n).applyMatrix3(f.b.R).multiplyScalar(.03);
      const others = byBone[f.b.bone].filter(o => o !== f.b && !o.opts.open);
      const nx = Math.min(5, f.w), ny = Math.min(5, f.h);
      for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
        const jv = lerp(.02, .98, j / ny), iu = lerp(.02, .98, i / nx), lp = f.at(f.l ? lerp(f.l(jv), f.r(jv), iu) : iu, jv);
        const p = new T.Vector3(...lp).applyMatrix4(f.b.M).add(nW);
        if (!others.some(o => inside(o, p, -.001))) return true;
      }
      culled++; return false;
    });

    // --- skyline packing
    live.sort((a, b) => b.h - a.h || b.w - a.w);
    const sky = [{ x: 0, y: 0, w: A }];
    const place = (w, h) => {
      let best = null;
      for (let i = 0; i < sky.length; i++) {
        let x = sky[i].x; if (x + w > A) break;
        let y = 0, rem = w, j = i, waste = 0;
        while (rem > 0) { y = Math.max(y, sky[j].y); rem -= sky[j].w; j++; if (rem > 0 && j >= sky.length) { y = Infinity; break; } }
        if (y + h > A) continue;
        for (let q = i, r2 = w; r2 > 0; q++) { waste += (y - sky[q].y) * Math.min(r2, sky[q].w); r2 -= sky[q].w; }
        const score = y * 4 + waste * .05;
        if (!best || score < best.score) best = { score, x, y, i };
      }
      if (!best) return null;
      const { x, y } = best; const nn = { x, y: y + h, w }; const out = [];
      sky.forEach(s => {
        const a = s.x, b = s.x + s.w;
        if (b <= x || a >= x + w) out.push(s);
        else { if (a < x) out.push({ x: a, y: s.y, w: x - a }); if (b > x + w) out.push({ x: x + w, y: s.y, w: b - x - w }); }
      });
      out.push(nn); out.sort((p, q) => p.x - q.x); sky.length = 0; sky.push(...out);
      return { x, y };
    };
    let area = 0, maxY = 0;
    live.forEach(f => {
      const p = place(f.w + pad * 2, f.h + pad * 2);
      if (!p) throw new Error('Atlas overflow at ' + f.b.name + '. area so far ' + area + ' of ' + A * A);
      f.ax = p.x + pad; f.ay = p.y + pad; area += (f.w + 2 * pad) * (f.h + 2 * pad); maxY = Math.max(maxY, p.y + f.h + 2 * pad);
    });

    // --- ambient occlusion ray set
    const dirs = []; const N = F.opt.aoRays || 36; const ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) { const r = Math.sqrt((i + .5) / N), th = i * ga; dirs.push([r * Math.cos(th), r * Math.sin(th), Math.sqrt(1 - r * r)]); }
    const maxD = F.opt.aoDist || 7;
    F.boxes.forEach(b => {
      b.c = new T.Vector3(...[0, 1, 2].map(i => (b.from[i] + b.to[i]) / 2)).applyMatrix4(b.M);
      b.rad = Math.hypot(...[0, 1, 2].map(i => b.to[i] - b.from[i])) / 2;
      b.ao = F.bones[b.bone].ao || 'body';
      b.ie = b.inv.elements;
      if (b.tp) { const A = rect(b, b.tp.top), C = rect(b, b.tp.bot), y0 = b.from[1], y1 = b.to[1], H = y1 - y0, pl = (nx, nz, a, c) => { /* side through (a, y1) and (c, y0) along nx or nz */ const s = nx || nz, ny = (c - a) * s / H, L = Math.hypot(1, ny); return [nx / L, ny / L, nz / L, (s * a + ny * y1) / L]; }; b.pl = [[0, 1, 0, y1], [0, -1, 0, -y0], pl(1, 0, A.x1, C.x1), pl(-1, 0, A.x0, C.x0), pl(0, 1, A.z1, C.z1), pl(0, -1, A.z0, C.z0)]; }
    });
    const aoSees = F.opt.aoSees || {};
    const aoOf = f => {
      const n = new T.Vector3(...f.n).applyMatrix3(f.b.R).normalize();
      const tx = Math.abs(n.y) < .9 ? new T.Vector3(0, 1, 0).cross(n).normalize() : new T.Vector3(1, 0, 0).cross(n).normalize();
      const ty = n.clone().cross(tx);
      const wd = dirs.map(d => [tx.x * d[0] + ty.x * d[1] + n.x * d[2], tx.y * d[0] + ty.y * d[1] + n.y * d[2], tx.z * d[0] + ty.z * d[1] + n.z * d[2]]);
      const sees = aoSees[f.b.ao] || [f.b.ao];
      const fc = new T.Vector3(...f.at(.5, .5)).applyMatrix4(f.b.M), frad = Math.hypot(f.w, f.h) / den / 2;
      const occ = F.boxes.filter(o => o !== f.b && !o.opts.noOcclude && sees.includes(o.ao) && o.c.distanceTo(fc) < o.rad + frad + maxD);
      const pr = occ.map(o => { const e = o.ie; return { o, d: wd.map(w => [e[0] * w[0] + e[4] * w[1] + e[8] * w[2], e[1] * w[0] + e[5] * w[1] + e[9] * w[2], e[2] * w[0] + e[6] * w[1] + e[10] * w[2]]) }; });
      const p = new T.Vector3();
      return (x, y) => {
        p.set(...f.pos(x, y)).applyMatrix4(f.b.M); p.x += n.x * .05; p.y += n.y * .05; p.z += n.z * .05;
        const hit = new Float32Array(N).fill(maxD);
        for (const { o, d } of pr) {
          const e = o.ie, a = o.from, b = o.to;
          const lx = e[0] * p.x + e[4] * p.y + e[8] * p.z + e[12], ly = e[1] * p.x + e[5] * p.y + e[9] * p.z + e[13], lz = e[2] * p.x + e[6] * p.y + e[10] * p.z + e[14];
          if (o.pl) { for (let i = 0; i < N; i++) { const q = d[i]; let t0 = 0, t1 = hit[i]; for (const n of o.pl) { const den = n[0] * q[0] + n[1] * q[1] + n[2] * q[2], num = n[3] - n[0] * lx - n[1] * ly - n[2] * lz; if (den > 1e-9) { const k = num / den; if (k < t1) t1 = k; } else if (den < -1e-9) { const k = num / den; if (k > t0) t0 = k; } else if (num < 0) { t1 = -1; } if (t0 > t1) break; } if (t0 <= t1) hit[i] = t0; } continue; }
          for (let i = 0; i < N; i++) {
            const q = d[i]; let t0 = 0, t1 = hit[i];
            let i1 = 1 / q[0], u0 = (a[0] - lx) * i1, u1 = (b[0] - lx) * i1; if (u0 > u1) { const z = u0; u0 = u1; u1 = z; } if (u0 > t0) t0 = u0; if (u1 < t1) t1 = u1; if (t0 > t1) continue;
            i1 = 1 / q[1]; u0 = (a[1] - ly) * i1; u1 = (b[1] - ly) * i1; if (u0 > u1) { const z = u0; u0 = u1; u1 = z; } if (u0 > t0) t0 = u0; if (u1 < t1) t1 = u1; if (t0 > t1) continue;
            i1 = 1 / q[2]; u0 = (a[2] - lz) * i1; u1 = (b[2] - lz) * i1; if (u0 > u1) { const z = u0; u0 = u1; u1 = z; } if (u0 > t0) t0 = u0; if (u1 < t1) t1 = u1; if (t0 > t1) continue;
            hit[i] = t0;
          }
        }
        let s = 0; for (let i = 0; i < N; i++) s += 1 - hit[i] / maxD;
        return s / N;
      };
    };

    // --- paint
    const col = new ImageData(A, A), nor = new ImageData(A, A), mer = new ImageData(A, A);
    for (let i = 0; i < A * A; i++) { nor.data[i * 4] = nor.data[i * 4 + 1] = 128; nor.data[i * 4 + 2] = 255; nor.data[i * 4 + 3] = 255; mer.data[i * 4 + 2] = 200; mer.data[i * 4 + 3] = 255; }
    const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const aoK = F.opt.aoStrength ?? .62;

    live.forEach(f => {
      const { w, h, mat, b } = f, o = b.opts, rows = Array.from({ length: h }, (_, y) => f.row ? f.row(y) : [0, w]);
      const fn = P[mat.painter](f, mat), ao = aoOf(f);
      const cell = [];
      const ny = new T.Vector3(...f.n).applyMatrix3(b.R).y;
      const bias = (F.opt.dirBias ?? .12) * ny;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const [l, rw] = rows[y]; f.x0 = l; f.w = rw; const c = Object.assign({ ramp: mat.ramp, m: mat.metal, r: mat.rough, e: 0, h: 0, lit: 1, sky: mat.sky || 0 }, fn(clamp(x - l, 0, rw - 1), y)); f.x0 = 0; f.w = w;
        c.t += bias + (o.tone || 0);
        cell.push(c);
      }
      const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h) ? cell[y * w + x] : null;
      const vert = f.k !== 'up' && f.k !== 'down';
      const useMat = (c, name, t, hh) => { const m2 = F.mats[name]; c.ramp = m2.ramp; c.m = m2.metal; c.r = m2.rough; c.t = t; c.h = hh ?? 0; c.e = m2.painter === 'glow' ? (m2.glow ?? 1) : 0; c.sky = m2.sky || 0; };
      // trims
      if (o.trim) {
        const tr = typeof o.trim === 'number' ? { t: o.trim, b: o.trim, l: o.trim, r: o.trim, cap: o.trim } : o.trim, tm = tr.mat || 'gold';
        const only = tr.faces;
        if (!only || only.includes(f.k)) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const c = at(x, y); let d = -1, th = 0;
          const chk = (dist, thick) => { if (thick && dist <= thick && (d < 0 || dist < d)) { d = dist; th = thick; } };
          const [rl, rw] = rows[y], xl = Math.max(0, x - rl), xr = Math.max(0, rl + rw - 1 - x);
          if (vert) { chk(y, tr.t); chk(h - 1 - y, tr.b); chk(xl, tr.l); chk(xr, tr.r); }
          else if (tr.cap) chk(Math.min(xl, xr, y, h - 1 - y), tr.cap);
          if (d < 0 && tr.line) { const q = Math.min(tr.t ? y - tr.t : 99, tr.b ? h - 1 - y - tr.b : 99, tr.l ? xl - tr.l : 99, tr.r ? xr - tr.r : 99); if (q === tr.line) { useMat(c, tm, .56 + (hash2(x, y, f.seed + 7) - .5) * .1 + bias, .4); continue; } }
          if (d >= 0 && d < th) {
            const lit = (y === 0 || (d === 0 && xl === 0)) ? .22 : (d === th - 1 && th > 1 ? -.14 : .02);
            useMat(c, tm, .5 + lit + .05 * Math.cos((x + y) * .35 + f.seed) + (hash2(x, y, f.seed + 77) - .5) * .08 + bias, .6);
          } else if (d >= 0 && d === th) { c.t -= .2; c.h -= .8; }
        }
      }
      // rivets
      if (o.rivets && o.rivets.faces.includes(f.k)) {
        const ins = o.rivets.inset ?? 2, st = o.rivets.step ?? 4;
        for (let x = ins; x < w - ins + .01; x += st) { const c = at(x | 0, h - 1 - (o.rivets.y ?? 2)); if (c) { useMat(c, o.rivets.mat || 'gold', .74, 1); const u = at(x | 0, h - (o.rivets.y ?? 2)); if (u) u.t -= .2; } }
      }
      // glyph overlays (pixel bitmaps)
      (Array.isArray(o.glyph) ? o.glyph : o.glyph ? [o.glyph] : []).forEach(g => {
        if (!g.faces.includes(f.k)) return;
        const G = F.glyphs[g.name]; const gx = Math.round((w - G.w) / 2 + (g.dx || 0)), gy = Math.round((h - G.h) / 2 + (g.dy || 0));
        for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) {
          const ch = G.rows[y][g.flip ? G.w - 1 - x : x]; if (!ch || ch === '.' || ch === ' ') continue;
          const c = at(gx + x, gy + y); if (!c) continue; const k = G.key[ch];
          if (k.mat) useMat(c, k.mat, (k.t ?? .55) + (hash2(x, y, 5) - .5) * .06, k.h ?? .5); else c.t += k.dt || 0;
          if (k.e != null) c.e = k.e;
        }
      });
      // drawn lines: draw: [{ faces: ['north'], mat: 'gold' or dt: -.2, w: .5, pts: [[x, y], ...], mirror: true, line: false }] in units from the middle of the face, x to the right as one looks at it, y up. Bent smoothly through the points
      (o.draw || []).forEach(d => {
        if (!d.faces.includes(f.k)) return; const cat = (a, b, c, e, t) => a.map((_, i) => .5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - e[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + e[i]) * t * t * t)), P0 = d.pts, L = [], N0 = P0.length;
        if (d.line || N0 < 3) L.push(...P0); else for (let i = 0; i < N0 - 1; i++) for (let k = 0; k < 8; k++) L.push(cat(P0[Math.max(0, i - 1)], P0[i], P0[i + 1], P0[Math.min(N0 - 1, i + 2)], k / 8)); if (!d.line && N0 >= 3) L.push(P0[N0 - 1]); if (N0 === 1) L.push(P0[0]);
        const R0 = (d.w ?? .5) / 2, R1 = (d.w2 ?? d.w ?? .5) / 2, dn = w / (f.W || (fdW(f) || 1));
        for (const m of d.mirror ? [1, -1] : [1]) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const px = ((x + .5) - w / 2) / dn * m, py = (h / 2 - (y + .5)) / dn; let best = 1e9, sx = 0, sy = 0, R = R0;
          for (let i = 0; i < L.length - 1; i++) { const a = L[i], b2 = L[i + 1], vx = b2[0] - a[0], vy = b2[1] - a[1], k = clamp(((px - a[0]) * vx + (py - a[1]) * vy) / (vx * vx + vy * vy || 1)), ex = px - a[0] - vx * k, ey = py - a[1] - vy * k, q = Math.hypot(ex, ey), rr = lerp(R0, R1, (i + k) / (L.length - 1)); if (q - rr < best) { best = q - rr; sx = ex; sy = ey; R = rr; } }
          const c = at(x, y); if (best <= .5 / dn * .2) { if (d.mat) { const s = R > .01 ? clamp((sy - sx * m) / R / 1.4, -1, 1) : 0; useMat(c, d.mat, (d.t ?? .56) + s * .2 + (hash2(x, y, f.seed + 31) - .5) * .06, d.h ?? 1); } else { c.t += d.dt ?? -.2; c.h += d.h ?? -.6; } if (d.e != null) c.e = d.e; } else if (d.mat && best < 1.2 / dn && !d.soft) c.t -= .13;
        }
      });
      if (o.paint) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.paint({ f, x, y, w, h, c: at(x, y), at, k: f.k, pos: f.pos(x, y).map((v, i) => i === 1 ? v - (o.up || 0) : v), useMat, hash: (q = 0) => hash2(x, y, f.seed + q), noise: (s, q = 0) => vnoise(x * s, y * s, f.seed + q) });

      // resolve
      const HS = F.opt.normalStrength ?? .55;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const c = at(x, y), R = F.ramps[c.ramp];
        const a = ao(x, y); f.aoMax = Math.max(f.aoMax || 0, a);
        let t = c.t;
        if (c.e < .5 && !c.sky) t -= Math.pow(a, .85) * aoK;
        const q = t * (R.length - 1) + (bayer[(y & 3) * 4 + (x & 3)] / 16 - .5) * (mat.dither ?? .3);
        const i = clamp(Math.round(q), 0, R.length - 1), C = R[i];
        // tiny AO multiply on top so deep recesses really go dark
        const k = c.e >= .5 || c.sky ? 1 : 1 - .45 * smooth(.35, .95, a);
        const l = at(x - 1, y) || c, r = at(x + 1, y) || c, u = at(x, y - 1) || c, d = at(x, y + 1) || c;
        let nx = -(r.h - l.h) * HS, nyy = (d.h - u.h) * HS;
        if (F.opt.edgeNormals !== false && w > 2 && h > 2 && c.h <= -.99) { const [rl, rw] = rows[y]; if (x === rl) nx -= .5; if (x === rl + rw - 1) nx += .5; if (y === 0) nyy += .5; if (y === h - 1) nyy -= .5; }
        const L = Math.hypot(nx, nyy, 1);
        const px = [Math.round(C[0] * k), Math.round(C[1] * k), Math.round(C[2] * k)];
        const nn = [Math.round((nx / L * .5 + .5) * 255), Math.round((nyy / L * .5 + .5) * 255), Math.round((1 / L * .5 + .5) * 255)];
        const mm = [Math.round(clamp(c.m) * 255), Math.round(clamp(c.e) * 255), Math.round(clamp(c.r + a * .2, .05, 1) * 255)];
        const put = (X, Y) => { const j = (Y * A + X) * 4; if (X < 0 || Y < 0 || X >= A || Y >= A) return; for (let z = 0; z < 3; z++) { col.data[j + z] = px[z]; nor.data[j + z] = nn[z]; mer.data[j + z] = mm[z]; } nor.data[j + 3] = mer.data[j + 3] = 255; col.data[j + 3] = c.sky ? 250 : 255; };
        put(f.ax + x, f.ay + y);
        for (let p = 1; p <= pad; p++) {
          const X = f.ax + x, Y = f.ay + y;
          if (x === 0) put(X - p, Y); if (x === w - 1) put(X + p, Y); if (y === 0) put(X, Y - p); if (y === h - 1) put(X, Y + p);
          if (x === 0 && y === 0) put(X - p, Y - p); if (x === w - 1 && y === 0) put(X + p, Y - p); if (x === 0 && y === h - 1) put(X - p, Y + p); if (x === w - 1 && y === h - 1) put(X + p, Y + p);
        }
      }
    });

    // --- textures in Blockbench as one PBR material
    const usedH = maxY; F.usedH = usedH;
    const tg = new TextureGroup({ name: F.name }); tg.is_material = true; tg.add(false);
    const mk = (nm, img, ch) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = A; cv.getContext('2d').putImageData(img, 0, 0);
      const t = new Texture({ name: F.name + '_' + nm + '.png', group: tg.uuid, pbr_channel: ch, width: A, height: A, uv_width: A, uv_height: A });
      t.fromDataURL(cv.toDataURL('image/png')); t.add(false); t.group = tg.uuid; t.pbr_channel = ch; t.uv_width = t.uv_height = A;
      return { t, cv };
    };
    const tex = { color: mk('color', col, 'color'), normal: mk('normal', nor, 'normal'), mer: mk('mer', mer, 'mer') };
    F.tex = tex; F.canvases = { color: tex.color.cv, normal: tex.normal.cv, mer: tex.mer.cv };

    // --- cubes
    const uv = new Map(); live.forEach(f => uv.set(f.bi + f.k, [f.ax, f.ay, f.ax + f.w, f.ay + f.h]));
    F.boxes.forEach((b, bi) => {
      if (b.tp) {
        const m = new Mesh({ name: b.name, origin: b.origin, rotation: b.rot, vertices: {} }), key = new Map(), vk = p => { const s = p.map(x => x.toFixed(4)).join(); if (!key.has(s)) key.set(s, m.addVertices(p.map((x, i) => x - b.origin[i]))[0]); return key.get(s); };
        live.filter(f => f.bi === bi).forEach(f => { const seen = [], uvs = {}; [0, 2, 3, 1].forEach(i => { const k = vk(f.c[i]); if (seen.includes(k)) return; seen.push(k); uvs[k] = [f.ax + f.cu[i] * f.w, f.ay + (i > 1 ? f.h : 0)]; }); if (seen.length > 2) m.addFaces(new MeshFace(m, { vertices: seen, uv: uvs, texture: tex.color.t.uuid })); });
        m.addTo(F.bones[b.bone].group).init(); { /* meshes turn in another axis order than cubes */ const e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromEuler(new T.Euler(b.rot[0] * D2R, b.rot[1] * D2R, b.rot[2] * D2R, 'ZYX')), m.mesh.rotation.order); m.rotation.splice(0, 3, e.x / D2R, e.y / D2R, e.z / D2R); } b.cube = m; return;
      }
      const c = new Cube({ name: b.name, from: b.from, to: b.to, origin: b.origin, rotation: b.rot, box_uv: false, autouv: 0 });
      FKEYS.forEach(k => { const q = uv.get(bi + k); if (q) { c.faces[k].uv = q; c.faces[k].texture = tex.color.t.uuid; } else { c.faces[k].texture = null; c.faces[k].uv = [0, 0, 0, 0]; } });
      c.addTo(F.bones[b.bone].group).init(); b.cube = c;
    });
    Canvas.updateAll();
    return { boxes: F.boxes.length, bones: Object.keys(F.bones).length, faces: live.length, culled, atlasUse: +(area / (A * A)).toFixed(3), usedH };
  };

  // ------------------------------------------------------------------ inspection renders (own renderer, does not disturb the UI)
  const VIEWS = { front: [0, 6, -1], back: [180, 6], right: [90, 6], left: [-90, 6], q1: [35, 10], q2: [-35, 10], b1: [145, 12], b2: [-145, 12], top: [20, 55], low: [25, -12] };
  let R3 = null;
  const litSetup = () => {
    if (R3) return R3;
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = .82;
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const env = new T.Scene(); env.background = new T.Color('#15141f');
    const card = (c, i, p, s) => { const m = new T.Mesh(new T.PlaneGeometry(s[0], s[1]), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: 2 })); m.position.set(...p); m.lookAt(0, 0, 0); env.add(m); };
    card('#fff1dd', 5, [-6, 7, -8], [6, 6]); card('#9fb4ff', 2.2, [9, 4, 3], [4, 9]); card('#ffb070', 3, [-7, 2, 9], [5, 8]); card('#ffffff', 1.2, [0, 12, 0], [10, 10]);
    const pm = new T.PMREMGenerator(r); const envMap = pm.fromScene(env, .03).texture;
    return R3 = { r, envMap };
  };
  const mkMat = (mode, envMap) => {
    const t = (cv, srgb) => { const x = new T.CanvasTexture(cv); x.magFilter = T.NearestFilter; x.minFilter = T.NearestFilter; x.flipY = true; if (srgb) x.encoding = T.sRGBEncoding; return x; };
    if (mode === 'clay') return new T.MeshStandardMaterial({ color: '#b9b4ac', roughness: .8, envMap });
    if (mode === 'silhouette') return new T.MeshBasicMaterial({ color: '#000' });
    const src = F.canvases || (() => { const g = {}; Texture.all.forEach(x => g[x.pbr_channel] = x.canvas); return g; })();
    if (mode === 'flat') return new T.MeshBasicMaterial({ map: t(src.color, true) });
    const orm = document.createElement('canvas'), em = document.createElement('canvas'); const A = src.color.width; orm.width = orm.height = em.width = em.height = A;
    const a = src.mer.getContext('2d').getImageData(0, 0, A, A), c = src.color.getContext('2d').getImageData(0, 0, A, A), o = new ImageData(A, A), e = new ImageData(A, A);
    for (let i = 0; i < A * A * 4; i += 4) { o.data[i] = 255; o.data[i + 1] = a.data[i + 2]; o.data[i + 2] = a.data[i]; o.data[i + 3] = 255; const k = a.data[i + 1] / 255; e.data[i] = c.data[i] * k; e.data[i + 1] = c.data[i + 1] * k; e.data[i + 2] = c.data[i + 2] * k; e.data[i + 3] = 255; }
    orm.getContext('2d').putImageData(o, 0, 0); em.getContext('2d').putImageData(e, 0, 0);
    return new T.MeshStandardMaterial({ map: t(src.color, true), normalMap: t(src.normal), roughnessMap: t(orm), metalnessMap: t(orm), roughness: 1, metalness: 1, emissiveMap: t(em, true), emissive: '#fff', emissiveIntensity: .9, envMap, envMapIntensity: 1 });
  };
  // F.sheet({views, file, mode, size:[w,h], target:[x,y,z], dist, cols, pre:fn})
  F.sheet = function (o = {}) {
    const S = litSetup(), [w, h] = o.size || [420, 620], views = o.views || ['front', 'q1', 'right', 'back'], cols = o.cols || views.length, rows = Math.ceil(views.length / cols);
    const out = document.createElement('canvas'); out.width = w * cols; out.height = h * rows; const g = out.getContext('2d');
    const mode = o.mode || 'lit', mat = mkMat(mode, S.envMap); if (mode !== 'silhouette') mat.side = T.FrontSide;
    const scene = new T.Scene(); scene.background = new T.Color(mode === 'silhouette' ? '#d8d4cc' : (o.bg || '#262430'));
    const key = new T.DirectionalLight('#fff0dc', 1.7); key.position.set(-30, 70, -55); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -45, right: 45, top: 70, bottom: -45, near: 1, far: 220 }); key.shadow.bias = -.0008; key.shadow.normalBias = .15;
    const rim = new T.DirectionalLight('#ffab66', 1.5); rim.position.set(40, 45, 60); const fill = new T.DirectionalLight('#8aa0ff', .7); fill.position.set(55, 20, -30);
    scene.add(key, rim, fill, new T.HemisphereLight('#8f90b8', '#2a2028', .5));
    const gp = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshStandardMaterial({ color: '#15131b', roughness: .95 })); gp.rotation.x = -Math.PI / 2; gp.receiveShadow = true; if (mode !== 'silhouette' && o.ground !== false) scene.add(gp);
    const model = Project.model_3d, oldParent = model.parent; const saved = [];
    const cam = new T.PerspectiveCamera(o.fov || 24, w / h, 1, 2000); const tg = o.target || [0, 30, 0], dist = o.dist || 175;
    S.r.setPixelRatio(1); S.r.setSize(w, h, false);
    try {
      scene.add(model);
      [...Cube.all, ...Mesh.all].forEach(c => { const m = c.mesh; saved.push([m, m.material, m.castShadow, m.receiveShadow]); m.material = mat; m.castShadow = m.receiveShadow = true; m.children.forEach(ch => { saved.push([ch, null, ch.visible]); ch.visible = false; }); });
      const markers = []; model.traverse(x => { if (x.isLine || x.isLineSegments || x.isSprite) { markers.push([x, x.visible]); x.visible = false; } });
      views.forEach((vw, i) => {
        if (typeof vw === 'object' && !Array.isArray(vw) && vw.pre) vw.pre();
        if (o.pre) o.pre(i);
        const v = typeof vw === 'string' ? VIEWS[vw] : (vw.view ? (typeof vw.view === 'string' ? VIEWS[vw.view] : vw.view) : vw);
        const t = (vw.target || tg), d = vw.dist || dist;
        const az = v[0] * D2R, el = v[1] * D2R;
        cam.position.set(t[0] + Math.sin(az) * Math.cos(el) * d, t[1] + Math.sin(el) * d, t[2] - Math.cos(az) * Math.cos(el) * d); cam.lookAt(...t);
        scene.updateMatrixWorld(true);
        S.r.render(scene, cam); g.drawImage(S.r.domElement, (i % cols) * w, Math.floor(i / cols) * h);
        if (vw.label) { g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(vw.label, (i % cols) * w + 8, Math.floor(i / cols) * h + 18); }
      });
      markers.forEach(([x, vis]) => x.visible = vis);
    } finally {
      saved.forEach(s => { if (s[1] === null) s[0].visible = s[2]; else { s[0].material = s[1]; s[0].castShadow = s[2]; s[0].receiveShadow = s[3]; } });
      (oldParent || Canvas.scene).add(model);
    }
    fs.writeFileSync(o.file, Buffer.from(out.toDataURL('image/jpeg', .92).split(',')[1], 'base64'));
    return o.file;
  };

  // ------------------------------------------------------------------ save / export
  /** Saving is async and Blockbench may switch tabs meanwhile, so every save step first returns to the project that was built */
  F.pin = function () { if (!F.project || !ModelProject.all.includes(F.project)) throw new Error('The built project is no longer open'); if (Project !== F.project) F.project.select(); if (F.boxes.length && Cube.all.length + Mesh.all.length !== F.boxes.length) throw new Error('Wrong project: ' + (Cube.all.length + Mesh.all.length) + ' blocks, expected ' + F.boxes.length); };
  F.saveProject = function (dir, name) {
    if (name !== F.name) throw new Error('Refusing to save "' + F.name + '" as "' + name + '"');
    F.pin();
    Project.name = name; Project.save_path = dir + '/' + name + '.bbmodel'; Project.export_path = '';
    const json = Codecs.project.compile({ raw: false });
    fs.writeFileSync(dir + '/' + name + '.bbmodel', json); Project.saved = true;
    return json.length;
  };
  // a pause that also runs on time while the Blockbench window is minimised or covered: there the browser slows ordinary timers to one tick per minute, a worker keeps its own clock
  F.wait = ms => new Promise(r => { const url = URL.createObjectURL(new Blob(['onmessage = e => setTimeout(() => postMessage(0), e.data)'], { type: 'text/javascript' })), w = new Worker(url), end = () => { w.terminate(); URL.revokeObjectURL(url); r(); }; w.onmessage = end; w.onerror = end; w.postMessage(ms); });
  F.whenTexturesReady = async function () { for (let i = 0; i < 300; i++) { F.pin(); if (Texture.all.length && Texture.all.every(t => t.canvas.width === t.uv_width && t.img.complete && t.img.naturalWidth === t.uv_width)) return true; await F.wait(50); } throw new Error('Textures never finished loading: ' + Texture.all.map(t => t.name + ' ' + t.canvas.width)); };
  F.exportGLB = async function (file, opt = {}) {
    F.pin();
    settings.animation_sample_rate.value = opt.fps || 30;
    const r = await Codecs.gltf.compile({ encoding: 'binary', scale: 16, embed_textures: true, armature: false, animations: true });
    if (Project !== F.project) throw new Error('Tab changed during export, run it again'); fs.writeFileSync(file, Buffer.from(r)); return r.byteLength;
  };
  F.exportTextures = function (dir) { F.pin(); return Texture.all.filter(t => t.pbr_channel).map(t => { const f = dir + '/' + t.pbr_channel + '.png'; fs.writeFileSync(f, Buffer.from(t.canvas.toDataURL('image/png').split(',')[1], 'base64')); return f; }); };
})();
