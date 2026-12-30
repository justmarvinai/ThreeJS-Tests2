/*
 * SEDGE - animation set. -Z is forward, +X is her right hand. Lean forward = negative X rotation.
 * The wisp is two objects: `wisp` sits in the lantern, `spirit` is the same creature on the loose (hidden by scale). Clips swap them.
 */
(function () {
  const F = Forge, S = Math.sin, C = Math.cos, PI = Math.PI, O = .001;
  const mix = (a, b) => { const o = Object.assign({}, a); for (const k in b) o[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) ? Object.assign({}, a[k], b[k]) : b[k]; return o; };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const hidden = {}; for (let i = 0; i < 7; i++) hidden['reeds_' + i] = [O, O, O];
  const S0 = {
    hips: { p: [0, -.5, .6], r: [-9, -12, 0] }, spine: [-7, 2, 0], chest: [-9, 4, 0], neck: [9, 2, 0], head: [22, 5, 0],
    fr: { p: [.7, 0, 1.6], r: [0, -20, 0] }, fl: { p: [-.7, 0, -2], r: [0, 12, 0] }, kr: 0, kl: 0,
    rh: { p: [12, 17.2, -6.6], d: [.1, .99, -.04], e: [.3, 0, -.95] }, er: [.9, -.6, .3], rw: 1,
    lh: { p: [-7.6, 17.4, -6.6], f: [.35, .1, -.93], n: [.3, .9, .2] }, el: [-.9, -.5, .3], lw: 0, lg: 0,
    r: { hat: [0, 0, 0], toad: [0, 0, 0] }, p: { hat: [0, 0, 0], toad: [0, 0, 0], spirit: [0, 0, 0] }, s: Object.assign({ wisp: [1, 1, 1], spirit: [O, O, O], toad: [1, 1, 1] }, hidden),
  };
  const hero = o => mix(S0, o);
  const toad = L => (t, st) => { const k = .5 - .5 * C(t / L * 2 * PI * Math.max(2, Math.round(L / .9))); st.set('s:toad', [1 + .05 * k, 1 + .02 * k, 1 + .05 * k]); };
  // the wisp bobs about in its lantern
  const bob = L => (t, st) => { const w = t / L * 2 * PI; st.add('p:wisp', [S(w * 2) * .3, S(w * 3 + 1) * .35, C(w * 2) * .3]); st.add('r:wisp', [0, S(w) * 40, 0]); };
  const hop = (t0, h, d = .4) => (t, st) => { const u = (t - t0) / d; if (u > 0 && u < 1) { st.add('p:toad', [0, 4 * u * (1 - u) * h, 0]); } };
  // carry the loose wisp along points [t, x, y, z] (world units), growing out of the lantern and back into it
  const fly = (pts, grow = .12, k = 1) => (t, st) => {
    const a = pts[0][0], b = pts[pts.length - 1][0]; if (t < a || t > b) return; let i = 0; while (i < pts.length - 2 && t > pts[i + 1][0]) i++;
    const P = j => pts[clamp(j, 0, pts.length - 1)], p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), h = p2[0] - p1[0], u = (t - p1[0]) / h, u2 = u * u, u3 = u2 * u;
    const pos = [1, 2, 3].map(c => { const m1 = (p2[c] - p0[c]) / Math.max(.001, p2[0] - p0[0]) * h, m2 = (p3[c] - p1[c]) / Math.max(.001, p3[0] - p1[0]) * h; return (2 * u3 - 3 * u2 + 1) * p1[c] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[c] + (u3 - u2) * m2; });
    st.set('p:spirit', [pos[0], pos[1] - 20, pos[2]]); const s = Math.max(O, k * Math.min(sm((t - a) / grow), pts.stay ? 1 : sm((b - t) / grow))); st.set('s:spirit', [s, s, s]); const w = Math.max(O, 1 - s / k); st.set('s:wisp', [w, w, w]);
  };
  F.sedgeFly = fly;

  F.clip('idle', { length: 4.4, loop: true, wind: { amp: 1 } }, c => {
    c.pose(0, S0); c.layer(F.breathe(4.4, .7)); c.layer(toad(4.4)); c.layer(bob(4.4));
    c.layer((t, st) => { const e = sm((t - 1.5) / .5) * (1 - sm((t - 2.9) / .6)); st.add('r:head', [2 * e, -13 * e, -3 * e]); st.add('rh.p', [0, S(t / 4.4 * 2 * PI) * .15, 0]); }); // checks on the wisp
    c.layer(hop(3.5, .9, .34));
  });
  F.clip('walk', { length: 1.2, loop: true, wind: { amp: 1, dir: [0, 0, 45] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -.4, 0], r: [-11, -3, 0] }, spine: [-8, 1, 0], chest: [-9, 1, 0], head: [24, 1, 0], rh: { p: [11.8, 18.4, -7], d: [.08, .99, -.08], e: [.2, -.08, -.97] }, rw: 1, lh: { p: [-7.8, 16, -4.6], f: [.2, -.2, -.96], n: [.5, .8, 0] } }));
    c.layer(F.gait(1.2, { duty: .62, stride: 4, lift: 2.1, roll: .6, width: -.2, shift: 0, sway: 0, lat: .6, bobY: .5, bobPh: .5, hipYaw: 7, hipRoll: 3.4, nod: 1.4, arm: 2.4, swordArm: 2 }));
    c.layer((t, st) => { const w = t / 1.2 * 2 * PI; st.add('rh.p', [0, Math.max(0, S(w)) * 1.4, 0]); }); c.layer(toad(1.2)); c.layer(bob(1.2));
  });
  F.clip('run', { length: .56, loop: true, wind: { amp: 1.2, dir: [0, 10, 140] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -.8, 0], r: [-20, -4, 0] }, spine: [-9, 1, 0], chest: [-8, 1, 0], neck: [8, 0, 0], head: [26, 1, 0], rh: { p: [11.6, 20.5, -8], d: [.18, .92, -.32], e: [.1, -.32, -.94] }, rw: 1, lh: { p: [-7.4, 19, -6], f: [.4, .2, -.9], n: [.7, .6, .3] }, r: { hat: [5, 0, 0], toad: [0, 0, 0] } }));
    c.layer(F.gait(.56, { duty: .42, stride: 5.6, lift: 3.8, roll: .9, width: -.4, shift: -.4, sway: 0, lat: .5, bobY: .9, bobPh: 1.5, hipYaw: 10, hipRoll: 4, nod: 2, arm: 3, swordArm: 2 }));
    c.layer((t, st) => { const w = t / .56 * 4 * PI; st.add('p:toad', [0, Math.max(0, S(w + 1.4)) * .8, 0]); }); c.layer(bob(.56));
  });

  // ------------------------------------------------------------------ BASIC - Go On, Then. She flicks the crook and the wisp does the rest. impact .72
  F.clip('attack', { length: 1.6, wind: { amp: .8 } }, c => {
    c.pose(0, S0)
      .pose(.34, { hips: { p: [.5, -1.2, 2], r: [-3, -28, 0] }, spine: [-3, -5, 0], chest: [-1, -8, 0], neck: [4, 10, 0], head: [10, 20, 0], rh: { p: [9.6, 25, -2], d: [.24, .86, .46], e: [-.2, .46, -.86] }, rw: 1, lh: { p: [-7, 19, -9], f: [.2, .3, -.93], n: [.2, .9, .3] }, fl: { p: [-.7, 1.4, -3], r: [8, 12, 0] } }, 'out')
      .pose(.46, { hips: { p: [.6, -1.5, 2.3], r: [-2, -31, 0] }, rh: { p: [9.8, 25.8, -1], d: [.26, .78, .57], e: [-.2, .57, -.8] }, fl: { p: [-.7, 1.8, -3.8], r: [10, 12, 0] } }, 'sine')
      .pose(.58, { hips: { p: [-.2, -2.2, -3], r: [-17, 8, 0] }, spine: [-10, 5, 0], chest: [-12, 8, 0], neck: [8, -4, 0], head: [24, -8, 0], rh: { p: [6.4, 20.5, -14.5], d: [-.03, .5, -.86], e: [-.1, -.86, -.5] }, lh: { p: [-10.6, 19.5, 0], f: [-.5, .2, .4], n: [.4, .8, 0] }, fl: { p: [-.7, 0, -6], r: [0, 8, 0] }, fr: { p: [.7, .6, 1.6], r: [-14, -20, 0] } }, 'in')
      .pose(.7, { hips: { p: [-.2, -2.5, -3.4], r: [-19, 10, 0] }, rh: { p: [6.2, 19.8, -15], d: [-.04, .42, -.9], e: [-.1, -.9, -.42] } }, 'out')
      .pose(1.02, { hips: { p: [-.1, -2, -2.8], r: [-16, 7, 0] }, spine: [-9, 4, 0], chest: [-11, 7, 0], head: [22, -7, 0], rh: { p: [6.6, 20, -14.4], d: [-.02, .5, -.86], e: [-.1, -.86, -.5] }, lh: { p: [-10, 19, -1.6], f: [-.4, .2, -.2], n: [.4, .8, 0] }, fl: { p: [-.7, 0, -6], r: [0, 8, 0] }, fr: { p: [.7, .5, 1.6], r: [-12, -20, 0] } }, 'sine')
      .pose(1.34, { hips: { p: [0, -1, -.8], r: [-11, -6, 0] }, rh: { p: [10, 18.6, -9.6], d: [.08, .95, -.3], e: [-.35, -.28, -.9] }, fl: { p: [-.7, 1.2, -3.6], r: [6, 10, 0] }, fr: { p: [.7, 0, 1.6], r: [0, -20, 0] } }, 'io2')
      .pose(1.6, S0, 'io2');
    c.layer(toad(1.6)); c.layer(hop(.58, 2.2, .36)); c.layer(bob(1.6));
    c.layer(fly([[.56, 5, 26, -26], [.64, 3, 24, -38], [.72, 0, 21, -48], [.86, -6, 26, -45], [1.04, -8, 33, -34], [1.22, 1, 31, -24], [1.36, 6, 27, -19]]));
  });

  // ------------------------------------------------------------------ ABILITY - Fen Remedy. crook planted .6, reeds up .75-1.4, bloom 2.3
  F.clip('ability1', { length: 3.3, wind: { amp: 1 } }, c => {
    const plant = { rh: { p: [6.2, 17, -12.6], d: [0, 1, .02], e: [-.12, 0, -1] }, rw: 1, lg: 1 };
    c.pose(0, S0)
      .pose(.36, { hips: { p: [0, .3, .8], r: [-1, -8, 0] }, spine: [2, 1, 0], chest: [5, 2, 0], neck: [2, 1, 0], head: [6, 4, 0], rh: { p: [6.6, 27, -10.4], d: [.02, 1, .06], e: [-.12, .06, -1] }, er: [.9, -.2, .3], lg: 1, rw: 1 }, 'out')
      .pose(.48, { hips: { p: [0, .5, 1], r: [1, -8, 0] }, rh: { p: [6.6, 28.2, -10], d: [.02, 1, .1], e: [-.12, .1, -1] } }, 'sine')
      .pose(.6, mix({ hips: { p: [0, -2.6, -1], r: [-18, -6, 0] }, spine: [-11, 1, 0], chest: [-13, 2, 0], neck: [6, 1, 0], head: [20, 3, 0], fl: { p: [-1.6, 0, -2.4], r: [0, 14, 0] }, fr: { p: [1.4, 0, 2], r: [0, -22, 0] } }, plant), 'in')
      .pose(.72, { hips: { p: [0, -3.2, -1], r: [-20, -6, 0] }, head: [15, 3, 0] }, 'out')
      .pose(1.2, mix({ hips: { p: [0, -1.4, -.4], r: [-10, -2, 0] }, spine: [-5, 0, 0], chest: [-4, 0, 0], neck: [6, 0, 0], head: [16, 2, 0] }, plant), 'io2')
      .pose(1.8, { hips: { p: [0, -.8, -.2], r: [-6, 3, 0] }, spine: [-2, 0, 0], chest: [0, 0, 0], neck: [6, 0, 0], head: [17, -4, 0] }, 'sine')
      .pose(2.14, { hips: { p: [0, -1.8, -.4], r: [-11, 0, 0] }, spine: [-6, 0, 0], chest: [-6, 0, 0], head: [16, 0, 0], rh: { p: [6.2, 17, -12.6], d: [0, 1, .02], e: [-.12, 0, -1] }, lg: 1, rw: 1 }, 'sine')
      .pose(2.3, { hips: { p: [0, .4, .4], r: [2, 0, 0] }, spine: [5, 0, 0], chest: [8, 0, 0], neck: [4, 0, 0], head: [16, 0, 0], rh: { p: [6.4, 20, -12], d: [.02, 1, .04], e: [-.12, .04, -1] }, rw: 1, lg: 0, lh: { p: [-12, 29, -7], f: [-.4, .6, -.6], n: [.2, .7, .6] }, el: [-.9, -.4, .2] }, 'in2')
      .pose(2.62, { hips: { p: [0, .5, .4], r: [3, 0, 0] }, chest: [9, 0, 0], head: [17, 0, 0], lh: { p: [-12.6, 29.6, -6.6], f: [-.4, .6, -.6], n: [.2, .7, .6] }, rh: { p: [6.6, 20, -12], d: [.03, 1, .04], e: [-.14, .04, -1] } }, 'sine')
      .pose(3.3, S0, 'io2');
    c.layer(toad(3.3)); c.layer(hop(.6, 2.4, .4)); c.layer(hop(2.3, 3, .44)); c.layer(bob(3.3));
    const ring = [[.74, 5.6, 26, -19]]; for (let i = 0; i <= 14; i++) { const u = i / 14, a = .4 + u * PI * 4.2, r = 13 + 12 * S(u * PI); ring.push([.9 + u * 1.3, S(a) * r, 26 - 18 * S(Math.min(1, u * 1.6) * PI / 2 + 0) * (1 - u) + u * u * 22, -C(a) * r]); } ring.push([2.3, 0, 50, -2], [2.5, 1, 52, -3], [2.76, 6, 44, -14], [2.96, 7, 29, -18]);
    c.layer(fly(ring, .12, 1.15));
    c.layer((t, st) => { for (let i = 0; i < 7; i++) { const t0 = .74 + ((i * 3) % 7) * .09, u = clamp((t - t0) / .5), e = u <= 0 ? O : 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2), q = 1 - sm((t - 2.72 - i * .03) / .34), k = Math.max(O, e * q); st.set('s:reeds_' + i, [Math.max(O, Math.min(1, k * 1.1)), k, Math.max(O, Math.min(1, k * 1.1))]); const w = S(t * 5 + i * 1.7) * 3 * q; st.set('r:reeds_' + i, [w, 0, w * .7]); } });
  });

  F.clip('hit', { length: .66, wind: { amp: .5 } }, c => {
    c.pose(0, S0)
      .pose(.08, { hips: { p: [.2, -1.4, 3], r: [7, -18, 3] }, spine: [4, 2, 2], chest: [8, 4, 4], neck: [4, 4, 3], head: [18, 12, 7], rh: { p: [12, 18.4, -4], d: [.3, .92, .24], e: [-.4, .3, -.86] }, rw: 1, lh: { p: [-10, 21, -5], f: [-.3, .5, -.8], n: [.2, .3, .9] }, r: { hat: [-15, 0, -5], toad: [0, 0, 0] }, p: { hat: [0, -1.2, -1.4], toad: [0, 2.4, 0], spirit: [0, 0, 0] } }, 'out')
      .pose(.24, { hips: { p: [.2, -2, 2.6], r: [-13, -15, 1] }, spine: [-8, 2, 0], chest: [-10, 3, 1], neck: [3, 2, 0], head: [6, 6, 2], rh: { p: [12, 17.4, -6.6], d: [.1, .99, -.04], e: [.3, 0, -.95] }, r: { hat: [-13, 0, -4], toad: [0, 0, 0] }, p: { hat: [0, -1, -1.2], toad: [0, 0, 0], spirit: [0, 0, 0] } }, 'io2')
      .pose(.66, S0, 'io2');
    c.layer(bob(.66));
  });

  // ------------------------------------------------------------------ DEATH. She sits down in the mud; the lantern goes dark because the wisp has somewhere else to be. holds
  F.clip('death', { length: 3.4, hold: true, wind: { amp: .5 } }, c => {
    const knees = { fr: { p: [.4, .4, 5.6], r: [-72, -8, 0] }, fl: { p: [-.4, .4, 5.2], r: [-72, 8, 0] } };
    c.pose(0, S0)
      .pose(.14, { hips: { p: [.3, -.8, 3], r: [10, -16, 3] }, spine: [6, 2, 2], chest: [12, 4, 3], neck: [6, 4, 2], head: [20, 10, 6], rh: { p: [12, 18.6, -4], d: [.26, .95, .18], e: [-.4, .2, -.9] }, rw: 1, lh: { p: [-10.4, 22, -5], f: [-.3, .5, -.8], n: [.2, .3, .9] }, r: { hat: [6, 0, -5], toad: [0, 0, 0] } }, 'out')
      .pose(.5, { hips: { p: [.2, -1.8, 1.6], r: [-10, -8, -2] }, spine: [-8, 1, -1], chest: [-10, 1, -2], neck: [2, 0, 0], head: [6, 2, -4], rh: { p: [8.6, 17.2, -10.6], d: [0, 1, .02], e: [-.25, 0, -.97] }, rw: 1, lg: 1, lh: { p: [-7.6, 17.4, -6.6], f: [.35, .1, -.93], n: [.3, .9, .2] }, r: { hat: [0, 0, 0], toad: [0, 0, 0] } }, 'io2')
      .pose(1, mix({ hips: { p: [0, -6.6, .4], r: [-12, -3, 1] }, spine: [-9, 0, 0], chest: [-10, 0, 1], neck: [0, 0, 0], head: [2, 0, -3], rh: { p: [8.2, 16.8, -10.8], d: [.02, 1, .02], e: [-.25, 0, -.97] } }, knees), 'in2')
      .pose(1.12, { hips: { p: [0, -7.4, .4], r: [-15, -3, 1] }, chest: [-13, 0, 2], head: [-3, 0, -3] }, 'out')
      .pose(1.6, { hips: { p: [0, -7, .4], r: [-11, -2, 1] }, spine: [-7, 0, 0], chest: [-7, 0, 1], neck: [8, 0, 0], head: [22, -8, 0] }, 'sine')
      .pose(2.2, { neck: [8, 0, 0], head: [26, -6, 0] }, 'sine')
      .pose(2.9, mix({ hips: { p: [.2, -7.6, .6], r: [-17, 0, -2] }, spine: [-13, 0, -2], chest: [-17, 0, -3], neck: [-8, 0, -2], head: [-12, 0, -5], rh: { p: [8.6, 14.6, -10.8], d: [.09, .99, .02], e: [-.25, 0, -.97] }, r: { hat: [-12, 0, -5], toad: [4, 0, 5] }, p: { hat: [0, -1, -1.2], toad: [0, 0, 0] } }, knees), 'io2')
      .pose(3.4, { hips: { p: [.2, -7.7, .6], r: [-17, 0, -2] }, head: [-13, 0, -5] }, 'out2');
    c.layer(toad(3.4)); c.layer(hop(1.02, 1.6, .34));
    const pts = [[1.34, 6.4, 25, -18], [1.6, 3, 26, -17], [2.1, -4, 30, -15], [2.6, -9, 42, -14], [3.3, -4, 70, -10]]; c.layer(fly(pts, .24)); c.layer((t, st) => { if (t > 1.5) st.set('s:wisp', [O, O, O]); });
  });

  // ------------------------------------------------------------------ VICTORY. Lets it out for a run, and it comes back to her hand. holds
  F.clip('victory', { length: 3.6, hold: true, wind: { amp: 1 } }, c => {
    const palm = { lh: { p: [-13, 22.4, -7.4], f: [-.5, .12, -.86], n: [.1, .98, .16] }, lw: 1, el: [-.8, -.7, .2] };
    c.pose(0, S0)
      .pose(.36, { hips: { p: [0, -1.6, .6], r: [-14, -10, 0] }, chest: [-12, 3, 0], head: [16, 5, 0], rh: { p: [9.6, 19, -8], d: [.08, .98, -.16], e: [-.4, -.14, -.9] }, rw: 1 }, 'out')
      .pose(.62, { hips: { p: [0, .6, .2], r: [2, -4, 0] }, spine: [4, 1, 0], chest: [8, 2, 0], neck: [5, 0, 0], head: [18, 3, 0], rh: { p: [10, 32, -7], d: [.1, .98, -.16], e: [-.35, -.14, -.92] }, er: [.95, 0, .2] }, 'back')
      .pose(1.5, { hips: { p: [0, .5, .2], r: [1, 6, 0] }, head: [19, -10, 0], rh: { p: [10, 31.6, -7], d: [.12, .98, -.14], e: [-.35, -.12, -.92] } }, 'sine')
      .pose(2.1, mix({ hips: { p: [0, -.5, .5], r: [-5, -2, 0] }, spine: [-3, 1, 0], chest: [-3, 2, 0], neck: [8, 2, 0], head: [17, 14, 2], rh: { p: [12, 17.4, -6.6], d: [.1, .99, -.04], e: [.3, 0, -.95] }, er: [.9, -.6, .3], rw: 1 }, palm), 'io2')
      .pose(3.6, mix({ hips: { p: [0, -.6, .5], r: [-6, 0, 0] }, spine: [-4, 2, 0], chest: [-4, 3, 0], neck: [8, 4, 0], head: [16, 19, 4], rh: { p: [12, 17.2, -6.6], d: [.1, .99, -.04], e: [.3, 0, -.95] }, rw: 1 }, palm), 'sine');
    c.layer(F.breathe(3.6, .5)); c.layer(toad(3.6)); c.layer(hop(.64, 3, .44)); c.layer(hop(1.1, 2, .36));
    const pts = [[.7, 9, 40, -15]]; for (let i = 0; i <= 8; i++) { const u = i / 8, a = .7 + u * PI * 2.6; pts.push([.86 + u * .9, S(a) * 16, 40 + 5 * S(u * PI * 2), -C(a) * 16]); } pts.push([2.05, -15, 34, -9], [2.4, -13.6, 28.6, -8.6], [2.8, -13.6, 29.6, -8.6], [3.2, -13.6, 28.8, -8.6], [3.6, -13.6, 29.2, -8.6]); pts.stay = true;
    c.layer(fly(pts)); c.layer((t, st) => { if (t > .9) st.set('s:wisp', [O, O, O]); });
  });
})();
