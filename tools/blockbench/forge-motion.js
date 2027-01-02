/*
 * FORGE MOTION - animation toolkit that runs inside Blockbench (load after forge.js).
 *
 * You describe key poses with easings; it solves IK (planted feet, weapon-driven arms, two-handed grips),
 * simulates cloth and floating parts, and writes reduced, ordinary Blockbench keyframes.
 *
 * Works from the open project's groups, so it can also animate a .bbmodel that was edited by hand.
 */
(function () {
  const F = window.Forge, T = THREE, D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const V = (a) => new T.Vector3(a[0], a[1], a[2]), Q = () => new T.Quaternion();
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const EASE = {
    linear: t => t, in: t => t * t * t, out: t => 1 - Math.pow(1 - t, 3), io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    in2: t => t * t, out2: t => 1 - (1 - t) * (1 - t), io2: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, sine: t => .5 - .5 * Math.cos(Math.PI * t),
    in5: t => Math.pow(t, 5), out5: t => 1 - Math.pow(1 - t, 5), expo: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
    back: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }, backS: t => { const c = .9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    anti: t => { const c = 1.4; return (c + 1) * t * t * t - c * t * t; }, elastic: t => t === 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -9 * t) * Math.sin((t * 8 - .75) * 2.0944) + 1, hold: t => t >= 1 ? 1 : 0,
  };
  const basis = (x, y, z) => Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  // orientation from a primary (+Y) and a secondary (+Z) direction
  const fromYZ = (y, z) => { const Y = V(y).normalize(), X = Y.clone().cross(V(z)).normalize(), Z = X.clone().cross(Y); return basis(X, Y, Z); };
  F.fromYZ = fromYZ;

  // ------------------------------------------------------------------ rig config (per humanoid; override through F.rig({...}))
  const DEF = {
    hips: 'hips', chest: 'chest', arms: { r: ['upperarm_r', 'forearm_r', 'hand_r'], l: ['upperarm_l', 'forearm_l', 'hand_l'] }, legs: { r: ['thigh_r', 'shin_r', 'foot_r'], l: ['thigh_l', 'shin_l', 'foot_l'] },
    weapon: 'weapon', grip2: [0, -6, 0] /* where the left hand holds the weapon */, grip2Bone: null /* the moving part it holds, e.g. the second half of a pair of shears */, grip: 4 /* left wrist to grip centre: 3.2 * k for F.fist */, limbs: {} /* any number of extra legs: { name: { bones: [upper, lower, footBone or [x, y, z] tip], pole: [x, y, z] } }. Author them bent; that bend is the default pole. on: 'chest' makes a claw or tentacle follow that bone instead of standing in the world */, pauldrons: { r: 'pauldron_r', l: 'pauldron_l' }, pauldronFollow: .42, wrist: 58, edged: false /* true for axes and hammers: the weapon's +Z is its striking side and must never flip */, chains: [], lag: [], colliders: [],
    fists: { l: { fingers_l: [0, 0, 82], fingertips_l: [0, 0, 78], thumb_l: [-20, 0, 40] } },
  };
  F.rig = function (cfg = {}) {
    const C = Object.assign({}, DEF, cfg); const B = {};
    const scan = (g, parent) => { if (!(g instanceof Group)) return; const o = new T.Object3D(); o.rotation.order = 'ZYX'; const pp = parent ? B[parent].pivot : [0, 0, 0]; const rest = g.rotation.slice(); const pos = g.origin.map((v, i) => v - pp[i]); o.position.set(...pos); o.rotation.set(rest[0] * D2R, rest[1] * D2R, rest[2] * D2R, 'ZYX'); if (parent) B[parent].o.add(o); B[g.name] = { name: g.name, group: g, parent, pivot: g.origin.slice(), rest, pos, o, restQ: o.quaternion.clone() }; g.children.forEach(c => scan(c, g.name)); };
    Outliner.root.forEach(g => scan(g, null));
    const roots = Object.values(B).filter(b => !b.parent);
    const upd = () => roots.forEach(b => b.o.updateMatrixWorld(true));
    upd(); Object.values(B).forEach(b => { b.restW = b.o.matrixWorld.clone(); b.restWQ = b.o.getWorldQuaternion(Q()); b.restWP = b.o.getWorldPosition(new T.Vector3()); });
    for (const n in C.limbs) { const L = C.limbs[n], [a, b] = L.bones.map(x => B[x]), tip = Array.isArray(L.bones[2]), eA = V(tip ? L.bones[2] : B[L.bones[2]].pivot), end = tip ? eA.clone().sub(V(b.pivot)).applyMatrix4(b.restW) : B[L.bones[2]].restWP.clone(), S = a.restWP, d = end.clone().sub(S).normalize(), k = b.restWP.clone().sub(S), dA = eA.clone().sub(V(a.pivot)).normalize(), kA = V(b.pivot).sub(V(a.pivot)); kA.addScaledVector(dA, -kA.dot(dA)); k.addScaledVector(d, -k.dot(d)); if (k.lengthSq() < .04) k.copy(V(L.pole || [0, 0, -1])).addScaledVector(d, -V(L.pole || [0, 0, -1]).dot(d)); k.normalize(); L.end = end; L.rest = L.pole ? V(L.pole) : k; L.hinge = (kA.lengthSq() < .04 ? d.clone().cross(k) : dA.clone().cross(kA)).normalize().multiplyScalar(-1); /* in the frame the bones were authored in */ }
    F.R = { C, B, upd, roots }; return F.R;
  };

  const wq = o => o.getWorldQuaternion(Q()), wp = o => o.getWorldPosition(new T.Vector3());
  const setWQ = (b, q) => { b.o.quaternion.copy(wq(b.o.parent).invert().multiply(q)); b.o.updateMatrixWorld(true); };

  // analytic two-bone IK with explicit hinge so armour never twists unexpectedly
  const limb = (names, target, pole, bendSign) => {
    const { B } = F.R, a = B[names[0]], b = B[names[1]], c = Array.isArray(names[2]) ? { pivot: names[2] } : B[names[2]];
    const u1 = V(b.pivot).sub(V(a.pivot)), u2 = V(c.pivot).sub(V(b.pivot)), L1 = u1.length(), L2 = u2.length();
    const S = wp(a.o); let d = target.clone().sub(S), D = clamp(d.length(), Math.abs(L1 - L2) + .5, (L1 + L2) * .9985); d.normalize();
    const W = S.clone().addScaledVector(d, D);
    const cosA = clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
    let p = pole.clone().addScaledVector(d, -pole.dot(d)); if (p.lengthSq() < 1e-6) p.set(0, 0, 1); p.normalize();
    const E = S.clone().addScaledVector(d, L1 * cosA).addScaledVector(p, L1 * sinA);
    const f1 = E.clone().sub(S).normalize(), f2 = W.clone().sub(E).normalize();
    // hinge: perpendicular to limb plane. rest hinge is +X for arms (flex forward), -X for legs (flex back)
    const h = d.clone().cross(p).normalize().multiplyScalar(-1); // f1 x bendDir where bendDir = -p
    const fr = (pr, hh) => { const y = pr.clone().normalize(), x = hh.clone().addScaledVector(y, -hh.dot(y)).normalize(), z = x.clone().cross(y); return basis(x, y, z); };
    const h0 = bendSign.isVector3 ? bendSign : new T.Vector3(bendSign, 0, 0);
    const q1 = fr(f1, h).multiply(fr(u1, h0).invert()), q2 = fr(f2, h).multiply(fr(u2, h0).invert());
    setWQ(a, q1); setWQ(b, q2);
    return { E, W, q1, q2, u2 };
  };
  const limitAngle = (from, to, maxDeg) => { const ang = from.angleTo(to) * R2D; return ang <= maxDeg ? to.clone() : from.clone().slerp(to, maxDeg / ang); };
  const twistAbout = (q, axis) => { const v = new T.Vector3(q.x, q.y, q.z), p = axis.clone().multiplyScalar(v.dot(axis)); const t = new T.Quaternion(p.x, p.y, p.z, q.w); if (t.lengthSq() < 1e-8) return Q(); return t.normalize(); };

  // ------------------------------------------------------------------ clip definition
  class Clip {
    constructor(name, o) { this.name = name; Object.assign(this, { length: 1, loop: false, fps: 24 }, o); this.ch = {}; this.layers = []; this.wind = o.wind || {}; }
    key(c, t, v, e = 'io2') { (this.ch[c] = this.ch[c] || []).push({ t, v, e }); return this; }
    // x:{limb:[offset of its foot]}, xr:{limb:[foot turn]}, xw:{limb: 1 planted .. 0 free, then r: turns its bones}, xg:{limb with `on`: 0 follows that bone .. 1 stays put in the world}
    // pose(t, {...}, ease): hips:{p,r}, spine/chest/neck/head:[x,y,z], rh:{p,d,e}, lh:{p,f,n}, lg, rw, lw, fr/fl:{p,r}, er/el:[pole], kr/kl:deg, r:{bone:[..]}, p:{bone:[..]}, s:{bone:[..]|n}
    pose(t, o, e) {
      const k = (c, v, q) => { this.key(c, t, v, (o.e && o.e[c.split(':')[0]]) || e || 'io2'); };
      for (const n in o) {
        const v = o[n];
        if (n === 'e') continue;
        if (n === 'rh') { if (v.p) k('rh.p', v.p); if (v.f) k('rh.f', F.handQ(v.f, v.n, 1)); /* an open right hand, for champions without a weapon */ if (v.d) { const prev = (this.ch['rh.q'] || []).filter(x => x.t <= t).sort((a, b) => b.t - a.t)[0]; let q; if (prev && !v.e) { const od = new T.Vector3(0, 1, 0).applyQuaternion(prev.v); q = Q().setFromUnitVectors(od, V(v.d).normalize()).multiply(prev.v); } else { q = fromYZ(v.d, v.e || [0, 0, 1]); if (prev && !F.R.C.edged) { const q2 = fromYZ(v.d, v.e.map(x => -x)); if (Math.abs(q2.dot(prev.v)) > Math.abs(q.dot(prev.v))) q = q2; } } k('rh.q', q); } }
        else if (n === 'lh') { if (v.p) k('lh.p', v.p); if (v.f) k('lh.q', F.handQ(v.f, v.n, -1)); }
        else if (n === 'fr' || n === 'fl') { if (v.p) k(n + '.p', v.p); if (v.r) k(n + '.r', v.r); }
        else if (n === 'hips') { if (v.p) k('hips.p', v.p); if (v.r) k('hips.r', v.r); }
        else if (n === 'x' || n === 'xr' || n === 'xw' || n === 'xg') for (const b in v) k(n + ':' + b, v[b]);
        else if (n === 'r' || n === 'p' || n === 's') for (const b in v) k(n + ':' + b, typeof v[b] === 'number' ? [v[b], v[b], v[b]] : v[b]);
        else k(['lg', 'rw', 'lw', 'kr', 'kl', 'er', 'el', 'cloth'].includes(n) ? n : 'r:' + n, v);
      }
      return this;
    }
    layer(fn) { this.layers.push(fn); return this; }
    val(c, t, def) {
      const a = this.ch[c]; if (!a) return def; if (!a.sorted) { a.sort((x, y) => x.t - y.t); a.sorted = true; }
      if (t <= a[0].t) return a[0].v; const z = a[a.length - 1]; if (t >= z.t) return z.v;
      let i = 1; while (a[i].t < t) i++; const p = a[i - 1], n = a[i]; const k = EASE[n.e](clamp((t - p.t) / (n.t - p.t)));
      if (n.v instanceof T.Quaternion) return slerpU(p.v, n.v, k);
      if (Array.isArray(n.v)) return n.v.map((x, j) => p.v[j] + (x - p.v[j]) * k); return p.v + (n.v - p.v) * k;
    }
  }
  const slerpU = (a, b, k) => { let bb = b; if (a.dot(b) < 0) bb = new T.Quaternion(-b.x, -b.y, -b.z, -b.w); if (k >= 0 && k <= 1) return a.clone().slerp(bb, k); // overshoot
    const d = a.clone().invert().multiply(bb); const ang = 2 * Math.acos(clamp(d.w, -1, 1)); const ax = new T.Vector3(d.x, d.y, d.z); if (ax.lengthSq() < 1e-9) return bb.clone(); return a.clone().multiply(Q().setFromAxisAngle(ax.normalize(), ang * k)); };
  // left/right open hand orientation: fingers along f, palm facing n. Rest hand: fingers -Y, palm toward the body
  F.handQ = (f, n, side) => { const Y = V(f).normalize().multiplyScalar(-1); let X = V(n).multiplyScalar(-side); X.addScaledVector(Y, -X.dot(Y)).normalize(); const Z = X.clone().cross(Y); return basis(X, Y, Z); };

  // turn that carries the frame (direction a, facing an) over to (direction b, facing bn). For anything that folds: wings, fans, blades
  const face = (d, n) => { const y = V(d).normalize(), z = V(n).addScaledVector(y, -V(n).dot(y)).normalize(); return basis(y.clone().cross(z), y, z); };
  F.aim = (a, an, b, bn) => face(b, bn).multiply(face(a, an).invert());
  F.eulerOf = q => { const e = new T.Euler().setFromQuaternion(q, 'ZYX'); return [e.x * R2D, e.y * R2D, e.z * R2D]; };

  // ------------------------------------------------------------------ evaluate body for time t (no cloth)
  const evalBody = (clip, t) => {
    const { B, C, upd } = F.R; F.R.sink = 0; const P = {}; const g = (c, d) => (c in P ? P[c] : clip.val(c, t, d)); const st = { get: g, set: (c, v) => { P[c] = v; }, add: (c, v) => { const cur = g(c, v.map ? v.map(() => 0) : 0); P[c] = v.map ? cur.map((x, i) => x + v[i]) : cur + v; } };
    clip.layers.forEach(f => f(t, st));
    Object.values(B).forEach(b => { b.o.position.set(...b.pos); b.o.quaternion.copy(b.restQ); b.o.scale.set(1, 1, 1); });
    const rot = (b, r) => b.o.rotation.set((b.rest[0] + r[0]) * D2R, (b.rest[1] + r[1]) * D2R, (b.rest[2] + r[2]) * D2R, 'ZYX');
    const names = new Set([...Object.keys(clip.ch), ...Object.keys(P)]);
    names.forEach(c => { const m = c.match(/^([rps]):(.+)$/); if (!m || !B[m[2]]) return; const b = B[m[2]], v = g(c); if (m[1] === 'r') rot(b, v); else if (m[1] === 'p') b.o.position.set(b.pos[0] + v[0], b.pos[1] + v[1], b.pos[2] + v[2]); else b.o.scale.set(...v); });
    const hips = B[C.hips], hp = g('hips.p', [0, 0, 0]); hips.o.position.set(hips.pos[0] + hp[0], hips.pos[1] + hp[1], hips.pos[2] + hp[2]); rot(hips, g('hips.r', [0, 0, 0]));
    upd();
    // legs
    ['r', 'l'].forEach(s => {
      const L = C.legs[s]; if (!L) return; const foot = B[L[2]], sg = s === 'r' ? 1 : -1; const off = g('f' + s + '.p', [0, 0, 0]), fr = g('f' + s + '.r', [0, 0, 0]), kp = g('k' + s, 0) * D2R;
      const tgt = foot.restWP.clone().add(V(off)); const whole = g('whole', null), hipQ = wq(B[C.hips].o); if (whole) hipQ.premultiply(whole.clone().invert()); const fwd = new T.Vector3(sg * (.12 + Math.sin(kp)), 0, -Math.cos(kp)); const yaw = new T.Euler().setFromQuaternion(hipQ, 'YXZ').y; fwd.applyAxisAngle(new T.Vector3(0, 1, 0), yaw * .7); if (whole) fwd.applyQuaternion(whole);
      limb(L, tgt, fwd, -1);
      setWQ(foot, Q().setFromEuler(new T.Euler(fr[0] * D2R, fr[1] * D2R, fr[2] * D2R, 'YXZ')).multiply(foot.restWQ));
    });
    // extra limbs
    for (const n in C.limbs) { const L = C.limbs[n], w = g('xw:' + n, 1); if (w <= 0) continue; const a = B[L.bones[0]], b = B[L.bones[1]], ft = Array.isArray(L.bones[2]) ? null : B[L.bones[2]], pb = B[a.parent], turn = wq(pb.o).multiply(pb.restWQ.clone().invert()), fa = a.o.quaternion.clone(), fb = b.o.quaternion.clone(), ff = ft && ft.o.quaternion.clone(), fr = g('xr:' + n, [0, 0, 0]), whole = g('whole', null), on = L.on && B[L.on], gw = on ? g('xg:' + n, 0) : 1, tv = L.end.clone().add(V(g('x:' + n, [0, 0, 0]))), oq = Q(); if (on && gw < 1) { tv.lerpVectors(tv.clone().applyMatrix4(on.o.matrixWorld.clone().multiply(on.restW.clone().invert())), tv, gw); oq.copy(slerpU(wq(on.o).multiply(on.restWQ.clone().invert()), Q(), gw)); }
      limb(L.bones, tv, L.rest.clone().applyQuaternion(turn), L.hinge); if (ft) { const q = Q().setFromEuler(new T.Euler(fr[0] * D2R, fr[1] * D2R, fr[2] * D2R, 'YXZ')); if (on) q.premultiply(oq); else if (whole) q.premultiply(whole); setWQ(ft, q.multiply(ft.restWQ)); }
      if (w < 1) { a.o.quaternion.copy(fa.slerp(a.o.quaternion, w)); b.o.quaternion.copy(fb.slerp(b.o.quaternion, w)); if (ft) ft.o.quaternion.copy(ff.slerp(ft.o.quaternion, w)); a.o.updateMatrixWorld(true); } }
    // arms
    const chest = B[C.chest]; const Dm = chest.o.matrixWorld.clone().multiply(chest.restW.clone().invert()), Dq = wq(chest.o).multiply(chest.restWQ.clone().invert());
    const toWorld = (p, w) => { const v = V(p); const a = v.clone().applyMatrix4(Dm); return a.lerp(v, w); }, toWorldQ = (q, w) => slerpU(Dq.clone().multiply(q), q, w);
    const doPauldron = (s, q1) => { const p = B[C.pauldrons[s]], ua = B[C.arms[s][0]]; if (!p) return; const cq = wq(chest.o); const rel = cq.clone().invert().multiply(q1).multiply(ua.restQ.clone().invert()); const k = Q().slerp(rel, C.pauldronFollow); p.o.quaternion.copy(k.multiply(p.restQ)); p.o.updateMatrixWorld(true); };
    const handIK = (s, wristOf, Hq, pole) => { // wristOf(q): wrist position for a given hand orientation
      const A = C.arms[s]; const fn = typeof Hq === 'function'; const S = wp(B[A[0]].o); let hq = fn ? Hq(S) : Hq.clone(), r; for (let i = 0; i < 5; i++) { r = limb(A, wristOf(hq), pole, 1); hq = limitAngle(r.q2, fn ? Hq(r.E) : Hq, C.wrist); }
      r = limb(A, wristOf(hq), pole, 1); // share twist with the forearm
      const loc = r.q2.clone().invert().multiply(hq), tw = twistAbout(loc, r.u2.clone().normalize()); const q2 = r.q2.clone().multiply(Q().slerp(tw, .55)); setWQ(B[A[1]], q2); setWQ(B[A[2]], hq); doPauldron(s, r.q1); return hq;
    };
    const gripQ = (bd, G, E) => { const up = E.clone().sub(G); up.addScaledVector(bd, -up.dot(bd)); if (up.lengthSq() < 1e-4) up.set(0, 1, 0); up.normalize(); const z = bd.clone().multiplyScalar(-1), x = up.clone().cross(z).normalize(); return basis(x, up, z); };
    const wpn = B[C.weapon];
    if (clip.val('rh.f', 0)) { const w = g('rw', 0), G = toWorld(g('rh.p'), w); handIK('r', () => G.clone(), toWorldQ(g('rh.f'), w), V(g('er', [.75, -.45, .6])).applyQuaternion(Dq)); }
    else if (wpn && clip.val('rh.p', 0)) {
      const w = g('rw', 0), G = toWorld(g('rh.p'), w), Wq = toWorldQ(g('rh.q'), w); const hand = B[C.arms.r[2]]; const o = V(wpn.pivot).sub(V(hand.pivot));
      const bd = new T.Vector3(0, 1, 0).applyQuaternion(Wq); const Hq = E => gripQ(bd, G, E); const pole = V(g('er', [.75, -.45, .6])).applyQuaternion(Dq);
      handIK('r', q => G.clone().sub(o.clone().applyQuaternion(q)), Hq, pole); setWQ(wpn, Wq);
    }
    const lg = g('lg', 0);
    if (clip.val('lh.p', 0) || lg > 0) {
      const hand = B[C.arms.l[2]], w = g('lw', 0), pole = V(g('el', [-.75, -.45, .6])).applyQuaternion(Dq);
      const fp = clip.val('lh.p', 0) ? toWorld(g('lh.p'), w) : null, fq = clip.val('lh.q', 0) ? toWorldQ(g('lh.q'), w) : hand.restWQ;
      let gp = null, gq = null, bd2 = null;
      if (lg > 0 && wpn) { const gb = B[C.grip2Bone] || wpn; gb.o.updateWorldMatrix(true, false); gp = V(C.grip2).applyMatrix4(gb.o.matrixWorld); bd2 = new T.Vector3(0, 1, 0).applyQuaternion(wq(gb.o)); gq = E => gripQ(bd2, gp, E); }
      const fist = new T.Vector3(0, -(C.grip ?? 4), 0); const k = clamp(lg);
      const hq = gq ? (fp && k < 1 ? E => slerpU(fq, gq(E), k) : gq) : fq; const wrist = q => { const a = fp, b = gp ? gp.clone().sub(fist.clone().applyQuaternion(q)) : null; return b ? (a ? a.clone().lerp(b, k) : b) : a.clone(); };
      handIK('l', wrist, hq, pole);
      if (k > 0) for (const n in C.fists.l) { const b = B[n]; if (!b) continue; const base = g('r:' + n, [0, 0, 0]), f = C.fists.l[n]; rot(b, base.map((v, i) => v + (f[i] - v) * k)); }
    }
    // st.set('w:<bone>', { p: [x, y, z], y: [bone's +Y], z: [bone's +Z] or q, k: 0..1 }) puts a bone somewhere in the world, whatever carries it: a planted weapon, a thing handed over
    // it may also be a function (at) => ({...}) that runs when arms and legs are done: at('hand_l', [x, y, z]) is where that point of the model is now (a rope between two things). s: [x, y, z] stretches the bone
    const seen = (n, q) => V(q).applyMatrix4(B[n].restW.clone().invert()).applyMatrix4(B[n].o.matrixWorld).toArray();
    upd(); Object.values(B).forEach(b => { let v = P['w:' + b.name]; if (typeof v === 'function') v = v(seen); if (!v || !(v.k > 0)) return; b.o.parent.updateWorldMatrix(true, false); const p = b.o.parent.worldToLocal(V(v.p)), q = wq(b.o.parent).invert().multiply(v.q ? v.q.clone() : fromYZ(v.y, v.z)); b.o.position.lerp(p, v.k); b.o.quaternion.copy(slerpU(b.o.quaternion.clone(), q, v.k)); if (v.s) b.o.scale.set(...v.s); b.o.updateMatrixWorld(true); });
    upd(); return st;
  };

  // ------------------------------------------------------------------ cloth chains (verlet spring bones) + lagging floaters
  const makeSim = (clip) => {
    const { C, B } = F.R; const chains = C.chains.filter(ch => !(ch.off || []).includes(clip.name) /* off: ['death'] leaves the bones of this chain to the clip */).map(ch => ({ ...ch, seg: ch.bones.map((n, i) => { const b = B[n]; const tail = i < ch.bones.length - 1 ? V(B[ch.bones[i + 1]].pivot) : V(ch.end); const loc = tail.sub(V(b.pivot)); return { b, loc, len: loc.length(), dir: loc.clone().normalize(), p: null, pp: null }; }) }));
    chains.filter(c => c.sheet).forEach(c => { const g = chains.filter(x => x.sheet === c.sheet), j = g.indexOf(c); c.seg.forEach((s, i) => { const tw = x => x.seg[i].loc.clone().applyMatrix4(x.seg[i].b.restW); const me = tw(c), n = g.length, nx = c.closed ? (j + 1) % n : Math.min(n - 1, j + 1), pv = c.closed ? (j + n - 1) % n : Math.max(0, j - 1); s.gap = nx !== j ? tw(g[nx]).distanceTo(me) : 0; const lat = tw(g[nx]).sub(tw(g[pv])); const y = me.clone().sub(s.b.restWP).normalize().multiplyScalar(-1), x = lat.addScaledVector(y, -lat.dot(y)).normalize(), z = x.clone().cross(y); s.sheetRest = basis(x, y, z).invert().multiply(s.b.restWQ); }); });
    const lags = C.lag.map(l => ({ ...l, b: B[l.bone], x: null, v: new T.Vector3(), q: null }));
    const cols = C.colliders.map(c => ({ ...c, b: B[c.bone] }));
    // Pushes a cloth joint out of body capsules. Sheets are also tested halfway along the segment, so knees and heels cannot poke through between joints
    const collide = (ch, caps, n, head) => {
      const pd = ch.push && V(ch.push).applyQuaternion(wq(B[ch.pushSpace || C.hips].o));
      for (const f of ch.sheet ? [.5, 1] : [1]) caps.forEach(c => {
        if (ch.hits && !ch.hits.includes(c.tag)) return; const m = head.clone().lerp(n, f), ab = c.b.clone().sub(c.a), k = clamp(m.clone().sub(c.a).dot(ab) / ab.lengthSq()), d = m.sub(c.a.clone().addScaledVector(ab, k)), r = c.r + (ch.radius ?? 0), L = d.length();
        if (pd) { const along = d.dot(pd), side = d.clone().addScaledVector(pd, -along).length(); if (side < (c.wide ?? r)) { const need = c.wide ? r : Math.sqrt(r * r - side * side); if (along < need) n.addScaledVector(pd, (need - along) / f); } } else if (L < r && L > 1e-4) n.addScaledVector(d, (r - L) / L / f);
      });
    };
    const step = (dt, t, amt) => {
      const caps = cols.map(c => { const inv = c.b.o.matrixWorld; const L = p => V(p).sub(V(c.b.pivot)).applyMatrix4(inv); return { a: L(c.a), b: L(c.b2), r: c.r, tag: c.tag, wide: c.wide /* a broad panel on one chain: this leg holds it off over so many units to each side */ }; });
      const solve = (ch, ci, s, i) => {
        const par = s.b.o.parent; const pq = wq(par), rest = s.b.restQ; const head = wp(s.b.o); const rd = s.dir.clone().applyQuaternion(rest).applyQuaternion(pq);
        if (!s.p) { s.p = head.clone().addScaledVector(rd, s.len); s.pp = s.p.clone(); }
        const st = (Array.isArray(ch.stiff) ? ch.stiff[i] : ch.stiff), w = 2 * Math.PI / clip.length;
        const wind = clip.wind.at ? Object.assign({}, clip.wind, clip.wind.at(t)) /* wind: { at: t => ({ amp, dir }) } changes during the clip */ : clip.wind, wa = (wind.amp ?? 1.6) * (.4 + i * .3) * (ch.windK ?? 1), h1 = Math.max(1, Math.round(clip.length / 2.4)), h2 = Math.max(2, Math.round(clip.length / 1.1));
        const ph = ci * .7 - i * .55; const wz = Math.sin(t * w * h1 + ph) * wa + Math.sin(t * w * h2 + ph * 1.7) * wa * .45, wxx = Math.sin(t * w * h1 + ph + 1.3) * wa * .35;
        const acc = new T.Vector3(0, -(ch.grav ?? 60), 0).addScaledVector(rd, st).add(new T.Vector3((wind.dir ? wind.dir[0] : 0) + wxx * 14, wind.dir ? wind.dir[1] : 0, (wind.dir ? wind.dir[2] : 0) + wz * 14));
        const vel = s.p.clone().sub(s.pp).multiplyScalar(Math.pow(1 - (ch.drag ?? .1), dt * 60)); const vm = (ch.vmax ?? 150) * dt; if (vel.length() > vm) vel.setLength(vm); s.pp.copy(s.p); const n = s.p.clone().add(vel).addScaledVector(acc, dt * dt);
        const renorm = () => { const d = n.clone().sub(head); d.normalize(); n.copy(head).addScaledVector(d, s.len); }; renorm();
        // lateral damping keeps neighbouring strips together
        if (ch.lateral != null) { const lx = new T.Vector3(1, 0, 0).applyQuaternion(pq); const e = n.clone().sub(head).sub(rd.clone().multiplyScalar(s.len)).dot(lx); n.addScaledVector(lx, -e * (1 - ch.lateral)); renorm(); }
        // hinge limits in parent space (degrees around local X; negative = away from body for back cloth)
        collide(ch, caps, n, head); renorm();
        const fl = (ch.floor ?? .4) + (F.R.sink || 0); /* F.carry took the figure under the ground: its cloth goes along */ if (n.y < fl) n.y = fl;
        const mxA = Array.isArray(ch.max) ? ch.max[i] : ch.max; if (mxA != null) { const a = rd.angleTo(n.clone().sub(head)) * R2D; if (a > mxA) { const d = rd.clone().lerp(n.clone().sub(head).normalize(), mxA / a).normalize(); n.copy(head).addScaledVector(d, s.len); } }
        return { n, head, rd, pq, rest };
      };
      const commit = (s, o, lat) => {
        const { n, head, rd, pq, rest } = o; s.p.copy(n);
        if (lat && lat.lengthSq() > 1e-6) { const y = n.clone().sub(head).normalize().multiplyScalar(-1), x = lat.clone().addScaledVector(y, -lat.dot(y)).normalize(), z = x.clone().cross(y); const now = basis(x, y, z); s.b.o.quaternion.copy(pq.clone().invert().multiply(now.multiply(s.sheetRest))); s.b.o.updateMatrixWorld(true); return; }
        const cd = n.clone().sub(head).normalize(); const q = Q().setFromUnitVectors(rd, cd).multiply(pq.clone().multiply(rest)); s.b.o.quaternion.copy(pq.clone().invert().multiply(q)); s.b.o.updateMatrixWorld(true);
      };
      const done = new Set();
      chains.forEach((ch, ci) => {
        if (!ch.sheet) { ch.seg.forEach((s, i) => commit(s, solve(ch, ci, s, i))); return; }
        if (done.has(ch.sheet)) return; done.add(ch.sheet);
        const g = chains.filter(c => c.sheet === ch.sheet), rows = g[0].seg.length, ring = !!g[0].closed; // closed: a skirt, the last strip is joined to the first
        // loose strips worn under this sheet (rig: `under: '<sheet>'`) push it outwards, so their tips never show through
        const own = caps.length; chains.filter(c => c.under === ch.sheet).forEach(c => c.seg.forEach(q => caps.push({ a: wp(q.b.o), b: q.p.clone(), r: .9, wide: 3.4, tag: g[0].hits ? g[0].hits[0] : undefined })));
        for (let i = 0; i < rows; i++) {
          const o = g.map((c, j) => solve(c, j, c.seg[i], i));
          for (let it = 0; it < 6; it++) {
            for (let j = 0; j < g.length - (ring ? 0 : 1); j++) { const a = o[j].n, b = o[(j + 1) % g.length].n, d = b.clone().sub(a), L = d.length() || 1e-4, R = g[j].seg[i].gap; const mn = R * .82, mx = R * (g[j].stretch ?? 1.04); const e = L > mx ? L - mx : L < mn ? L - mn : 0; if (e) { d.multiplyScalar(e / L * .5); a.add(d); b.sub(d); } }
            if (!ring && !g[0].round /* a skirt that is open in front: ironing it flat would pull it inwards */) for (let j = 1; j < g.length - 1; j++) { const m = o[j - 1].n.clone().add(o[j + 1].n).multiplyScalar(.5); o[j].n.lerp(m, .12); } // resist creasing
            if (it > 2) o.forEach((q, j) => collide(g[j], caps, q.n, q.head));
            o.forEach((q, j) => { const d = q.n.clone().sub(q.head).normalize(); q.n.copy(q.head).addScaledVector(d, g[j].seg[i].len); });
          }
          o.forEach((q, j) => { const N = g.length, a = o[ring ? (j + N - 1) % N : Math.max(0, j - 1)].n, b = o[ring ? (j + 1) % N : Math.min(N - 1, j + 1)].n; commit(g[j].seg[i], q, b.clone().sub(a)); });
        }
        caps.length = own;
      });
      lags.forEach(l => { const o = l.b.o; const bp = o.position.clone(), bq = o.quaternion.clone(); const twp = bp.clone().applyMatrix4(o.parent.matrixWorld), twq = wq(o.parent).multiply(bq); if (!l.x) { l.x = twp.clone(); l.q = twq.clone(); } const w = 2 * Math.PI * (l.freq ?? 2.4), z = l.damp ?? .55; const a = twp.clone().sub(l.x).multiplyScalar(w * w).addScaledVector(l.v, -2 * z * w); l.v.addScaledVector(a, dt); l.x.addScaledVector(l.v, dt); const off = l.x.clone().sub(twp); if (off.length() > (l.max ?? 3)) l.x.copy(twp).add(off.setLength(l.max ?? 3)); l.q.slerp(twq, 1 - Math.exp(-dt * (l.rot ?? 10))); l.out = { p: l.x.clone().applyMatrix4(o.parent.matrixWorld.clone().invert()), q: wq(o.parent).invert().multiply(l.q) }; });
    };
    const apply = () => { chains.forEach(ch => ch.seg.forEach(s => { s.keep = s.b.o.quaternion.clone(); })); };
    const restore = () => chains.forEach(ch => ch.seg.forEach(s => { if (s.keep) s.b.o.quaternion.copy(s.keep); }));
    const applyLag = () => lags.forEach(l => { if (l.out) { l.b.o.position.copy(l.out.p); l.b.o.quaternion.copy(l.out.q); l.b.o.updateMatrixWorld(true); } });
    return { step, apply, restore, applyLag, chains };
  };

  // ------------------------------------------------------------------ ready-made layers (c.layer(F.gait(...)), c.layer(F.breathe(...)))
  // planted-foot walk/run cycle. duty = share of the cycle a foot is down, stride/lift in units, bob/hipYaw/hipRoll/arm = how much the body answers
  F.gait = (L, o) => (t, st) => {
    const ph = t / L; const foot = (s, off) => { let u = (ph + off) % 1; if (u < 0) u += 1; let z, y, r; const D = o.duty; if (u < D) { const k = u / D; z = -o.stride + 2 * o.stride * k; y = 0; r = k < .16 ? 16 * (1 - k / .16) * o.roll : k > .62 ? -42 * Math.pow((k - .62) / .38, 1.6) * o.roll : 0; y = k > .62 ? 3.2 * Math.pow((k - .62) / .38, 1.6) * o.roll : 0; } else { const k = (u - D) / (1 - D), e = k * k * (3 - 2 * k); z = o.stride - 2 * o.stride * e; y = o.lift * Math.sin(Math.PI * Math.min(1, k * 1.04)) * (1 - .25 * k) + 3.2 * o.roll * (1 - k) * (1 - k); r = -42 * o.roll * (1 - k) * (1 - k) * (1 - k * .4) + 18 * o.roll * k * k * k * k; } st.set('f' + s + '.p', [o.width * (s === 'r' ? 1 : -1), Math.max(0, y), z + o.shift]); st.set('f' + s + '.r', [r, s === 'r' ? -9 : 9, 0]); };
    foot('r', 0); foot('l', .5); const w = Math.PI * 2 * ph;
    // hips: low at contact, high at passing; counter-rotate shoulders
    st.add('hips.p', [Math.sin(w + o.sway) * o.lat, o.bobY * -Math.cos(2 * w + o.bobPh), 0]); st.add('hips.r', [0, Math.cos(w) * o.hipYaw, Math.sin(w + .3) * o.hipRoll]);
    st.add('r:spine', [0, -Math.cos(w) * o.hipYaw * .7, -Math.sin(w + .3) * o.hipRoll * .6]); st.add('r:chest', [Math.sin(2 * w + 1) * o.nod, -Math.cos(w - .25) * o.hipYaw * 1.1, 0]); st.add('r:head', [-Math.sin(2 * w + .6) * o.nod, Math.cos(w - .3) * o.hipYaw * .75, 0]);
    st.add('lh.p', [Math.cos(w) * o.arm * -.12, Math.abs(Math.cos(w)) * o.arm * .12, Math.cos(w - .2) * o.arm]); st.add('rh.p', [0, Math.sin(2 * w) * o.arm * .09, -Math.cos(w - .3) * o.arm * o.swordArm]);
  };
  // walks on any number of limbs. o.legs = { name: phase 0..1 }, dir = [x, z] travel direction (default forward), duty, stride and lift as in F.gait
  F.scuttle = (L, o) => (t, st) => {
    const [dx, dz] = o.dir || [0, -1]; for (const n in o.legs) { let u = (t / L * (o.times || 1) + o.legs[n]) % 1; if (u < 0) u += 1; let k, y = 0; if (u < o.duty) k = 1 - 2 * u / o.duty; else { const e = (u - o.duty) / (1 - o.duty), s = e * e * (3 - 2 * e); k = -1 + 2 * s; y = o.lift * Math.sin(Math.PI * e); } st.add('x:' + n, [dx * o.stride * k, y, dz * o.stride * k]); if (o.roll) st.add('xr:' + n, [u < o.duty ? 0 : -o.roll * Math.sin(Math.PI * Math.min(1, (u - o.duty) / (1 - o.duty) * 1.5)), 0, 0]); }
  };
  // slow idle breathing through hips, spine, head and hands. L = clip length, k = amount
  F.breathe = (L, k = 1) => (t, st) => {
    const n = Math.max(1, Math.round(L / 4)), w = Math.PI * 2 * n / L, b = Math.sin(t * w - .4), b2 = Math.sin(t * w - 1.1);
    st.add('hips.p', [Math.sin(t * w * .5 * 2 + .8) * .25 * k, b * .38 * k, 0]); st.add('r:spine', [b * .8 * k, 0, 0]); st.add('r:chest', [b * 1.5 * k, Math.sin(t * w + .5) * 1.1 * k, 0]); st.add('r:head', [-b2 * 1.4 * k, Math.sin(t * w * 1 + 1.9) * 2.2 * k, 0]);
    st.add('rh.p', [b2 * .25 * k, b2 * .6 * k, 0]); st.add('lh.p', [0, Math.sin(t * w - 1.7) * .9 * k, Math.sin(t * w) * .4 * k]);
    st.add('r:fingers_l', [0, 0, Math.sin(t * w * 2 + 1) * 5 * k]); st.add('r:fingertips_l', [0, 0, Math.sin(t * w * 2 + .4) * 6 * k]);
  };

  // pose helpers for recipes: F.mix(base, change) merges one level deep, F.legCaps makes the leg colliders cloth hangs on
  F.mix = (a, b) => { const o = Object.assign({}, a), obj = x => x && typeof x === 'object' && !Array.isArray(x); for (const k in b) o[k] = obj(b[k]) && obj(a[k]) ? Object.assign({}, a[k], b[k]) : b[k]; return o; };
  F.legCaps = (x, hip, knee, ankle, r1, r2 = r1) => ['r', 'l'].flatMap(s => { const k = s === 'r' ? 1 : -1, mk = (bone, a, b, r) => ({ bone: bone + '_' + s, a: [k * x, a, 0], b2: [k * x, b, 0], r, tag: 'leg' }); return [mk('thigh', hip, knee, r1), mk('shin', knee, ankle, r2)]; });
  F.smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  // value along [[t, v], ...] with smooth steps in between
  F.track = keys => t => { let v = keys[0][1]; for (let j = 1; j < keys.length; j++) if (t >= keys[j - 1][0]) v = keys[j - 1][1] + (keys[j][1] - keys[j - 1][1]) * F.smooth((t - keys[j - 1][0]) / Math.max(1e-4, keys[j][0] - keys[j - 1][0])); return v; };
  // moves the whole figure as one rigid body, planted feet included. fn(t) returns { q: Quaternion, pivot: [x, y, z], move: [x, y, z] } or nothing.
  // Hands must be in chest space (rw / lw 0) or fully in world space (1) meanwhile
  F.carry = fn => (t, st) => {
    const g = fn(t); if (!g) return; F.R.sink = Math.min(0, (g.move || [0, 0, 0])[1]); const { B, C } = F.R, q = g.q || Q(), pv = V(g.pivot || [0, 0, 0]), mv = V(g.move || [0, 0, 0]), at = v => v.clone().sub(pv).applyQuaternion(q).add(pv).add(mv);
    const rel = (rest, off) => at(rest.clone().add(V(off))).sub(rest).toArray(), turn = (r, order) => { const e = new T.Euler().setFromQuaternion(q.clone().multiply(Q().setFromEuler(new T.Euler(r[0] * D2R, r[1] * D2R, r[2] * D2R, order))), order); return [e.x * R2D, e.y * R2D, e.z * R2D]; };
    st.set('hips.p', rel(B[C.hips].restWP, st.get('hips.p', [0, 0, 0]))); st.set('hips.r', turn(st.get('hips.r', [0, 0, 0]), 'ZYX')); st.set('whole', q);
    for (const s of ['r', 'l']) { const L = C.legs[s]; if (!L) continue; st.set('f' + s + '.p', rel(B[L[2]].restWP, st.get('f' + s + '.p', [0, 0, 0]))); st.set('f' + s + '.r', turn(st.get('f' + s + '.r', [0, 0, 0]), 'YXZ')); }
    for (const n in C.limbs) if (!C.limbs[n].on) st.set('x:' + n, rel(C.limbs[n].end, st.get('x:' + n, [0, 0, 0])));
    for (const [h, w] of [['rh', 'rw'], ['lh', 'lw']]) if (st.get(w, 0) > .999 && st.get(h + '.p')) { st.set(h + '.p', at(V(st.get(h + '.p'))).toArray()); const k = st.get(h + '.q'); if (k) st.set(h + '.q', q.clone().multiply(k)); }
  };
  const axisTurn = (keys, axis, pivot) => { const f = Array.isArray(keys) ? F.track(keys) : keys, ax = V(axis).normalize(); return F.carry(t => { const d = f(t); return Math.abs(d) < 1e-3 ? null : { q: Q().setFromAxisAngle(ax, d * D2R), pivot }; }); };
  // c.layer(F.spin([[.6, 0], [1.4, 360]])) turns on the spot. c.layer(F.topple(t => deg, [1, 0, 0], [0, 0, 4])) falls over like a tree (+ about X = onto the back)
  F.spin = keys => axisTurn(keys, [0, 1, 0]);
  F.topple = (keys, axis = [1, 0, 0], pivot = [0, 0, 0]) => axisTurn(keys, axis, pivot);

  // ------------------------------------------------------------------ bake
  F.clips = {};
  F.clip = function (name, opt, define) { const c = new Clip(name, opt); define(c); F.clips[name] = c; return c; };
  F.samplePose = function (clip, t, settle = 1.2) { // static pose with settled cloth, applied straight to the viewport bones
    const sim = makeSim(clip); evalBody(clip, t); for (let i = 0; i < settle * 60; i++) { sim.restore(); F.R.upd(); sim.step(1 / 60, t, 1); sim.apply(); } sim.applyLag(); F.applyToScene();
  };
  F.applyToScene = function () { Object.values(F.R.B).forEach(b => { const m = b.group.mesh; m.position.copy(b.o.position); m.quaternion.copy(b.o.quaternion); m.scale.copy(b.o.scale); }); Canvas.scene.updateMatrixWorld(true); };
  F.resetScene = function () { Animator.showDefaultPose(); };

  const eul = (q, prev) => { const e = new T.Euler().setFromQuaternion(q, 'ZYX'); const c = [[e.x, e.y, e.z], [e.x + Math.PI, Math.PI - e.y, e.z + Math.PI]].map(v => v.map((x, i) => { let d = x * R2D; if (prev) { while (d - prev[i] > 180) d -= 360; while (d - prev[i] < -180) d += 360; } return d; })); if (!prev) return c[0]; const D = v => v.reduce((s, x, i) => s + Math.abs(x - prev[i]), 0); return D(c[0]) <= D(c[1]) ? c[0] : c[1]; };
  const reduce = (ts, vs, tol) => { const keep = new Uint8Array(ts.length); keep[0] = keep[ts.length - 1] = 1; const st = [[0, ts.length - 1]]; while (st.length) { const [a, b] = st.pop(); let m = 0, mi = -1; for (let i = a + 1; i < b; i++) { const k = (ts[i] - ts[a]) / (ts[b] - ts[a]); let e = 0; for (let j = 0; j < 3; j++) e = Math.max(e, Math.abs(vs[a][j] + (vs[b][j] - vs[a][j]) * k - vs[i][j])); if (e > m) { m = e; mi = i; } } if (m > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); } } return ts.map((_, i) => i).filter(i => keep[i]); };

  F.bake = function (clip) {
    const { B, upd } = F.R; const N = Math.round(clip.length * clip.fps), dt = clip.length / N, sub = 5; const sim = makeSim(clip); const rec = {}; Object.keys(B).forEach(n => rec[n] = { r: [], p: [], s: [] }); const ts = [];
    const frame = (t, dts, n) => { evalBody(clip, t); sim.restore(); upd(); for (let i = 0; i < n; i++) sim.step(dts / n, t - dts + dts * (i + 1) / n, 1); sim.apply(); };
    if (clip.loop) { for (let l = 0; l < 2; l++) for (let i = 1; i <= N; i++) frame(i === N ? 0 : i * dt, dt, sub); } else for (let i = 0; i < 36; i++) frame(0, dt, sub);
    for (let i = 0; i <= N; i++) { const t = i * dt; if (i > 0 || clip.loop) frame(Math.min(t, clip.length), i === 0 ? 1e-4 : dt, i === 0 ? 1 : sub); ts.push(t); sim.applyLag(); Object.values(B).forEach(b => { const r = rec[b.name]; const prev = r.r.length ? r.r[r.r.length - 1].map((x, j) => x + b.rest[j]) : b.rest; r.r.push(eul(b.o.quaternion, prev).map((x, j) => x - b.rest[j])); r.p.push([b.o.position.x - b.pos[0], b.o.position.y - b.pos[1], b.o.position.z - b.pos[2]]); r.s.push([b.o.scale.x, b.o.scale.y, b.o.scale.z]); }); }
    if (clip.loop) Object.values(rec).forEach(r => ['r', 'p', 's'].forEach(k => { const a = r[k], K = Math.min(5, N >> 1), d = a[0].map((x, j) => { let q = x - a[N][j]; if (k === 'r') q = ((q + 540) % 360 + 360) % 360 - 180; return q; }); for (let i = 0; i <= K; i++) { const w = i / K; const z = a[N - K + i]; a[N - K + i] = z.map((x, j) => x + d[j] * w * w * (3 - 2 * w)); } })); // seamless loop
    let old = Animation.all.find(a => a.name === clip.name); if (old) old.remove(false);
    const an = new Animation({ name: clip.name, length: clip.length, loop: clip.loop ? 'loop' : (clip.hold ? 'hold' : 'once'), snapping: clip.fps }).add(false);
    let keys = 0; Object.values(B).forEach(b => { const r = rec[b.name]; const put = (c, a, tol, zero) => { if (a.every(v => v.every(x => Math.abs(x - zero) < tol * .5))) return; const ba = an.getBoneAnimator(b.group); reduce(ts, a, tol).forEach(i => { const kf = ba.addKeyframe({ channel: c, time: ts[i], interpolation: 'linear', uniform: false, data_points: [{ x: +a[i][0].toFixed(3), y: +a[i][1].toFixed(3), z: +a[i][2].toFixed(3) }] }); kf.interpolation = 'linear'; keys++; }); }; put('rotation', r.r, .25, 0); put('position', r.p, .025, 0); put('scale', r.s, .006, 1); });
    return { name: clip.name, frames: N, keys };
  };

  // contact sheet of an evaluated clip (uses the baked Blockbench animation, i.e. exactly what gets exported)
  F.animSheet = function (name, times, o = {}) {
    const an = Animation.all.find(a => a.name === name); Modes.options.animate.select(); an.select(); const views = o.views || ['q1'];
    const list = []; views.forEach(v => times.forEach(t => list.push({ view: v, label: name + ' ' + t.toFixed(2), pre: () => { Timeline.time = t; Animator.preview(false); }, target: o.target, dist: o.dist })));
    const f = F.sheet(Object.assign({ views: list, cols: times.length, size: [300, 330], target: [4, 32, 0], dist: 240 }, o, { views: list })); return f;
  };
})();
