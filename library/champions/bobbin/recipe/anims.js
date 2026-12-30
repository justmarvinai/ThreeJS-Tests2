/*
 * BOBBIN - animation set. -Z is forward, +X is his right hand. Lean forward = negative X rotation.
 * Two big arms for the shears, four little ones that never stop sewing. Shears: the right hand holds half A, the left hand holds half B, `open` is the angle between them.
 */
(function () {
  const F = Forge, S = Math.sin, C = Math.cos, PI = Math.PI, D = PI / 180, { mix, smooth: sm } = F;
  // loops on the floor, blades up
  // half B on the outside, so the loose handle never touches him
  const post = (x = 12.2, z = -3.6, y = 0) => ({ p: [x, 13.5 + y, z], d: [.07, 1, .04], e: [0, .04, -1] });
  // blades level in front, both hands on, opened by `o` degrees and tilted up by `t`
  const cut = (p, o, t = 0, yaw = 0) => ({ rh: { p, d: [-S((o / 2 + yaw) * D), t, -C((o / 2 + yaw) * D)], e: [0, 1, t] }, lg: 1, er: [.9, -.2, .3], el: [-.9, -.2, .3], r: { blade_b: [0, 0, -o] } });
  const S0 = {
    hips: { p: [-.2, -.2, 0], r: [1, 8, 0] }, spine: [-1, 0, 1], chest: [-2, 0, 1], neck: [0, -2, 0], head: [-3, -4, -2],
    fr: { p: [.4, 0, .6], r: [0, -18, 0] }, fl: { p: [-.4, 0, -.6], r: [0, 14, 0] }, kr: 0, kl: 0,
    rh: post(), er: [.8, -.4, .4], rw: 1, lh: { p: [-8.8, 12.4, -5.6], f: [.45, -.75, -.5], n: [.8, .5, 0] }, el: [-.9, -.2, .4], lw: 0, lg: 0,
    r: { blade_b: [0, 0, -17], arm2_r: [0, 0, 0], arm2_l: [0, 0, 0], arm3_r: [0, 0, 0], arm3_l: [0, 0, 0], wing_r: [0, 0, 0], wing_l: [0, 0, 0], wing2_r: [0, 0, 0], wing2_l: [0, 0, 0] },
    p: { hips: [0, 0, 0] },
  };
  delete S0.p;
  const hero = o => mix(S0, o), fold = (a, b = a * .6) => ({ wing_r: [0, a, 0], wing_l: [0, -a, 0], wing2_r: [0, b, 0], wing2_l: [0, -b, 0] });
  // needle down, needle up, pull the thread. n stitches in L seconds, strength k
  const sew = (L, n, k = 1, on = () => 1) => (t, st) => { const w = t / L * n, u = w % 1, a = (u < .35 ? sm(u / .35) : u < .7 ? 1 - sm((u - .35) / .35) : 0) * k * on(t), q = S(w * 2 * PI) * k * on(t); st.add('r:arm2_r', [a * 58, a * 18, 0]); st.add('r:arm2_l', [-q * 6, q * 8, 0]); st.add('r:arm3_r', [q * 5, 0, 0]); st.add('r:arm3_l', [-q * 5, 0, 0]); };
  const flutter = (t0, t1, k, f = 9) => (t, st) => { const u = (t - t0) / (t1 - t0); if (u > 0 && u < 1) { const a = S((t - t0) * f * 2 * PI) * k * Math.min(1, u * 6, (1 - u) * 4), b = S((t - t0) * f * 2 * PI - 1) * k * .7 * Math.min(1, u * 6, (1 - u) * 4); st.add('r:wing_r', [0, a, 0]); st.add('r:wing_l', [0, -a, 0]); st.add('r:wing2_r', [0, b, 0]); st.add('r:wing2_l', [0, -b, 0]); } };
  // the wave that runs through a caterpillar: hips first, head last
  const crawl = (L, k, n = 1) => (t, st) => { const w = t / L * 2 * PI * n; st.add('hips.p', [0, S(w) * .35 * k, 0]); st.add('spine', [S(w - .9) * 3.4 * k, 0, 0]); st.add('chest', [S(w - 1.8) * 3.4 * k, 0, 0]); st.add('neck', [S(w - 2.7) * -2.6 * k, 0, 0]); };

  F.clip('idle', { length: 5, loop: true, wind: { amp: .7 } }, c => {
    c.pose(0, S0)
      .pose(1.9, { hips: { p: [-.4, -.4, 0], r: [0, 6, -1] }, spine: [-2, 0, 0], chest: [-3, 0, 0], head: [-9, 2, 3] }, 'sine')
      // looks up at whoever is standing there without a hem
      .pose(2.35, { head: [6, -9, -7], neck: [2, -4, 0], chest: [0, 0, 1], hips: { p: [0, 0, 0], r: [2, 9, 1] }, r: fold(-10) }, 'io2').pose(3.5, { head: [5, -8, -9], neck: [2, -4, 0], chest: [0, 0, 1], r: fold(-8) }, 'sine')
      .pose(3.9, { head: [-6, 0, 0], neck: [0, -2, 0], chest: [-3, 0, 1], r: fold(2) }, 'io2').pose(5, S0, 'io2');
    c.layer(F.breathe(5, .6)); c.layer(sew(5, 5, 1, t => t > 2.2 && t < 3.6 ? .12 : 1)); c.layer(crawl(5, .4, 2)); c.layer(flutter(2.4, 2.9, 7, 8));
  });
  F.clip('walk', { length: .92, loop: true, wind: { amp: .7, dir: [0, 0, 34] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -.2, 0], r: [-2, 0, 0] }, spine: [-1, 0, 0], chest: [-1, 0, 0], neck: [0, 0, 0], head: [2, 0, 0], fr: { p: [0, 0, 0], r: [0, -6, 0] }, fl: { p: [0, 0, 0], r: [0, 6, 0] }, rh: { p: [10.4, 15.6, -6], d: [.24, .94, -.2], e: [0, -.2, -1] }, rw: 0, lh: { p: [-10, 12.6, -1.5], f: [-.1, -.95, -.3], n: [1, 0, 0] } }));
    c.layer(F.gait(.92, { duty: .58, stride: 3.2, lift: 1.7, roll: .7, width: -.3, shift: .8, sway: .8, lat: .7, bobY: .5, bobPh: .5, hipYaw: 9, hipRoll: 5, nod: 1.4, arm: 6, swordArm: .15 })); c.layer(crawl(.92, 1, 2)); c.layer(sew(.92, 1, .5)); c.layer((t, st) => { const w = t / .92 * 2 * PI; st.add('head', [0, 0, S(w + .5) * 3]); const a = S(w * 2) * 5; st.add('r:wing_r', [0, a, 0]); st.add('r:wing_l', [0, -a, 0]); });
  });
  // shears first, snipping all the way
  F.clip('run', { length: .46, loop: true, wind: { amp: 1, dir: [0, 6, 130] } }, c => {
    c.pose(0, hero(Object.assign({ hips: { p: [0, -.3, .4], r: [-16, 0, 0] }, spine: [-5, 0, 0], chest: [-3, 0, 0], neck: [8, 0, 0], head: [12, 0, 0], fr: { p: [0, 0, 0], r: [0, -4, 0] }, fl: { p: [0, 0, 0], r: [0, 4, 0] }, rw: 0 }, cut([4.4, 14.6, -12.4], 0, .34))));
    c.layer(F.gait(.46, { duty: .4, stride: 4.4, lift: 2.6, roll: .9, width: -.3, shift: .8, sway: .4, lat: .7, bobY: .9, bobPh: 1.5, hipYaw: 12, hipRoll: 6, nod: 1.8, arm: 0, swordArm: 0 })); c.layer(crawl(.46, 1.2, 2));
    c.layer((t, st) => { const w = t / .46 * 2 * PI, o = 22 * (1 - C(w * 2)) / 2; st.set('r:blade_b', [0, 0, -o]); st.add('r:arm2_r', [20 + S(w * 2) * 30, 0, 0]); st.add('r:arm2_l', [20 - S(w * 2) * 30, 0, 0]); st.add('r:arm3_r', [10 - S(w * 2) * 26, 0, 0]); st.add('r:arm3_l', [10 + S(w * 2) * 26, 0, 0]); const a = -16 + S(w * 2) * 14; st.add('r:wing_r', [0, a, 0]); st.add('r:wing_l', [0, -a, 0]); st.add('r:wing2_r', [0, a, 0]); st.add('r:wing2_l', [0, -a, 0]); });
  });

  // ------------------------------------------------------------------ BASIC - Snip. impact .5
  F.clip('attack', { length: 1.3, wind: { amp: .6 } }, c => {
    c.pose(0, S0).pose(.01, { rw: 1 })
      .pose(.24, Object.assign({ rw: 0, hips: { p: [.2, -.8, 2.4], r: [5, -6, 0] }, spine: [3, 0, 0], chest: [4, 0, 0], neck: [0, 2, 0], head: [0, 4, -3], fl: { p: [-.3, .8, -1.4], r: [8, 8, 0] } }, mix(cut([7.4, 15.4, -7], 40, .16), { r: fold(-16) })), 'io2')
      .pose(.4, Object.assign({ hips: { p: [.2, -.4, 3], r: [7, -7, 0] }, spine: [4, 0, 0], chest: [6, 0, 0], head: [2, 4, -4], fl: { p: [-.3, 1.6, -2.4], r: [12, 8, 0] } }, mix(cut([8.4, 15.4, -6.6], 62, .1), { r: fold(-22) })), 'out')
      .pose(.5, Object.assign({ hips: { p: [-.2, -1.4, -5.4], r: [-15, 4, 0] }, spine: [-7, 0, 0], chest: [-7, 0, 0], neck: [4, 0, 0], head: [12, -2, 0], fl: { p: [-.6, 0, -6.4], r: [0, 6, 0] }, fr: { p: [.6, .5, 1.6], r: [-14, -20, 0] } }, mix(cut([3.4, 16.4, -13], 0, .16), { r: fold(20) })), 'in')
      .pose(.62, { hips: { p: [-.2, -1.7, -6], r: [-17, 4, 0] }, r: fold(8) }, 'out')
      .pose(.8, Object.assign({ hips: { p: [-.2, -1.5, -5.8], r: [-14, 4, 0] }, spine: [-6, 0, 0], chest: [-6, 0, 0], neck: [4, 0, 0], head: [10, -2, 3], fl: { p: [-.6, 0, -6.4], r: [0, 6, 0] }, fr: { p: [.6, .4, 1.6], r: [-12, -20, 0] } }, cut([3.4, 16.4, -13], 8, .18)), 'sine')
      .pose(1.02, { rw: 0, lg: 0, hips: { p: [0, -.5, -2], r: [-3, 8, 0] }, spine: [-2, 0, 0], chest: [-2, 0, 0], neck: [0, 0, 0], head: [2, -2, 0], rh: { p: [11, 16.6, -8], d: [.1, .95, -.3], e: [0, -.3, -.95] }, er: [.8, -.4, .4], fl: { p: [-.4, .8, -3.4], r: [6, 10, 0] }, fr: { p: [.4, 0, .8], r: [0, -18, 0] }, r: Object.assign({ blade_b: [0, 0, 0] }, fold(0)) }, 'io2')
      .pose(1.3, S0, 'io2');
    c.layer((t, st) => { const u = t - .5; if (u > 0 && u < .3) st.add('chest', [S(u * 40) * 2 * Math.exp(-u * 12), 0, 0]); }); c.layer(sew(1.3, 5, .35));
  });

  // ------------------------------------------------------------------ ABILITY - A Stitch in Time. all hands up .35, sews in a circle .5-1.75, shears open 2.05, SNIP 2.32
  F.clip('ability1', { length: 3.3, wind: { amp: .8 } }, c => {
    const spool = k => ({ arm2_r: [70 * k, 10, 20 * k], arm2_l: [70 * k, -10, -20 * k], arm3_r: [70 * k, -10, 30 * k], arm3_l: [70 * k, 10, -30 * k] });
    c.pose(0, S0).pose(.01, { rw: 1 })
      .pose(.36, { rw: 0, hips: { p: [0, .4, 0], r: [5, 0, 0] }, spine: [4, 0, 0], chest: [6, 0, 0], neck: [2, 0, 0], head: [10, 0, 0], rh: { p: [14, 23, -5], d: [.3, .95, 0], e: [0, 0, -1] }, er: [.7, -.7, .1], lh: { p: [-14.6, 25, -6], f: [-.5, .8, -.3], n: [.4, 0, -.9] }, el: [-.7, -.7, .1], fr: { p: [.4, 0, .2], r: [0, -14, 0] }, fl: { p: [-.4, 0, -.2], r: [0, 14, 0] }, r: Object.assign({}, spool(1), fold(-20)) }, 'out')
      .pose(.52, { hips: { p: [0, -1.6, 0], r: [-3, 0, 0] }, spine: [-2, 0, 0], chest: [-3, 0, 0], head: [2, 0, 0], r: Object.assign({}, spool(.4), fold(-6)) }, 'io2')
      .pose(1.1, { hips: { p: [0, .6, 0], r: [2, 0, 4] }, chest: [2, 0, 3], head: [6, 10, 6], lh: { p: [-13.6, 19, -9], f: [-.4, .2, -.9], n: [.6, -.8, 0] }, r: Object.assign({}, spool(.7), fold(-14)) }, 'io2')
      .pose(1.72, { hips: { p: [0, -.6, 0], r: [-2, 0, 0] }, spine: [-1, 0, 0], chest: [-1, 0, 0], head: [2, 0, 0], r: Object.assign({}, spool(.5), fold(0)) }, 'io2')
      .pose(2.08, Object.assign({ hips: { p: [0, .3, 1.6], r: [7, 0, 0] }, spine: [4, 0, 0], chest: [6, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] }, mix(cut([8.6, 16.6, -8.6], 64, .2), { r: Object.assign({}, spool(.9), fold(-24)) })), 'io2')
      .pose(2.22, Object.assign({ hips: { p: [0, .5, 2], r: [9, 0, 0] } }, mix(cut([9, 16.8, -8], 68, .22), { r: Object.assign({}, spool(1), fold(-28)) })), 'sine')
      .pose(2.32, Object.assign({ hips: { p: [0, -1.4, -1.6], r: [-9, 0, 0] }, spine: [-5, 0, 0], chest: [-5, 0, 0], neck: [3, 0, 0], head: [8, 0, 0] }, mix(cut([3.2, 18, -13], 0, .34), { r: Object.assign({}, spool(.2), fold(26)) })), 'in')
      .pose(2.46, Object.assign({ hips: { p: [0, -1.6, -1.8], r: [-10, 0, 0] } }, mix(cut([3.2, 17.8, -13], 4, .34), { r: Object.assign({}, spool(.2), fold(0)) })), 'out')
      .pose(2.76, { rw: 0, lg: 0, hips: { p: [0, .3, 0], r: [4, 6, 0] }, spine: [2, 0, 0], chest: [4, 0, 0], neck: [1, 0, 0], head: [8, -4, -7], rh: { p: [11.4, 16.6, -6], d: [.06, 1, -.06], e: [0, -.06, -1] }, er: [.8, -.4, .4], r: Object.assign({ blade_b: [0, 0, 0], arm2_r: [30, 0, 0], arm2_l: [30, 0, 0], arm3_r: [20, 0, 0], arm3_l: [20, 0, 0] }, fold(-16)) }, 'io2')
      .pose(3.3, S0, 'io2');
    c.layer(F.spin([[.5, 0], [1.74, 720]])); c.layer((t, st) => { const u = (t - .5) / 1.24; if (u > 0 && u < 1) { const e = Math.min(1, u * 5, (1 - u) * 5), w = t * 2 * PI * 4.5; ['arm2_r', 'arm3_l', 'arm2_l', 'arm3_r'].forEach((b, i) => st.add('r:' + b, [S(w + i * 1.6) * 30 * e, C(w + i * 1.6) * 12 * e, 0])); const f = u * PI * 6; st.add('fr.p', [0, Math.max(0, S(f)) * 1.4 * e, 0]); st.add('fl.p', [0, Math.max(0, -S(f)) * 1.4 * e, 0]); } });
    c.layer(flutter(2.5, 3.1, 14, 9));
  });

  F.clip('hit', { length: .56, wind: { amp: .4 } }, c => {
    c.pose(0, S0)
      .pose(.08, { hips: { p: [0, -.8, 3], r: [11, -4, 4] }, spine: [6, 0, 2], chest: [8, 4, 4], neck: [4, 0, 2], head: [12, 6, 8], lh: { p: [-12.6, 21, -7], f: [-.4, .8, -.4], n: [.2, -.4, -.9] }, r: Object.assign({ arm2_r: [50, 0, 30], arm2_l: [50, 0, -30], arm3_r: [40, 0, 30], arm3_l: [40, 0, -30] }, fold(34)) }, 'out')
      .pose(.22, { hips: { p: [0, -1.2, .6], r: [-7, 4, -1] }, spine: [-4, 0, 0], chest: [-6, 0, 0], neck: [-2, 0, 0], head: [-8, 0, -2], r: fold(-10) }, 'io2')
      .pose(.56, S0, 'io2');
  });

  // ------------------------------------------------------------------ DEATH. Sits down, pulls his paper wings around himself, and waits to be a moth. holds
  F.clip('death', { length: 3.2, hold: true, wind: { amp: .2 } }, c => {
    const lap = { rh: { p: [6.4, 1.3, -13], d: [-.66, .02, -.75], e: [0, -1, -.03] }, er: [.8, -.3, .3] };
    c.pose(0, S0)
      .pose(.12, { hips: { p: [.2, -.6, 3], r: [12, -4, 4] }, spine: [6, 0, 2], chest: [9, 4, 3], neck: [4, 0, 0], head: [12, 6, 8], lh: { p: [-12.6, 20, -7], f: [-.4, .8, -.4], n: [.2, -.4, -.9] }, r: Object.assign({ arm2_r: [50, 0, 20], arm2_l: [50, 0, -20], arm3_r: [40, 0, 20], arm3_l: [40, 0, -20] }, fold(30)) }, 'out')
      .pose(.5, { hips: { p: [0, -.8, 1], r: [-5, 4, -3] }, spine: [-4, 0, -2], chest: [-5, 0, -3], neck: [-3, 0, 0], head: [-6, 0, -8], lh: { p: [-7, 16, -9.6], f: [.8, .3, -.4], n: [.2, 0, .95] }, r: Object.assign({ arm2_r: [0, 0, 0], arm2_l: [0, 0, 0], arm3_r: [0, 0, 0], arm3_l: [0, 0, 0] }, fold(-6)) }, 'io2')
      .pose(.86, { hips: { p: [0, -1.2, 1], r: [-3, 4, 4] }, chest: [-3, 0, 4], head: [-4, 0, 7] }, 'sine')
      // down he goes
      .pose(1.14, { hips: { p: [0, -4.6, 2.4], r: [4, 2, 0] }, spine: [-2, 0, 0], chest: [-4, 0, 0], neck: [-2, 0, 0], head: [-8, 0, 0], fr: { p: [1, .2, -3.4], r: [22, -20, 0] }, fl: { p: [-1, .2, -3], r: [22, 20, 0] }, rh: { p: [12.4, 12, -6], d: [.02, .96, -.24], e: [0, -.24, -.96] }, r: fold(16) }, 'in')
      .pose(1.24, { hips: { p: [0, -5, 2.4], r: [1, 2, 0] }, chest: [-8, 0, 0], head: [-14, 0, 0] }, 'out')
      .pose(1.5, Object.assign({ hips: { p: [0, -4.8, 2.4], r: [2, 2, 0] }, chest: [-4, 0, 0], neck: [0, 0, 0], head: [4, 0, -4] }, { rh: { p: [9.6, 9, -10], d: [-.2, .66, -.7], e: [0, -.7, -.66] } }), 'io2')
      .pose(1.72, lap, 'in2').pose(1.8, { rh: { p: [6.4, 3, -13], d: [-.66, .1, -.74], e: [0, -1, -.1] } }, 'out').pose(1.9, lap, 'in2')
      // looks back, takes hold of the wings and pulls
      .pose(1.96, { head: [2, 26, 4], neck: [0, 10, 0] }, 'io2')
      .pose(2.5, { hips: { p: [0, -4.9, 2.4], r: [-3, 1, 0] }, spine: [-8, 0, 0], chest: [-10, 0, 0], neck: [-6, 0, 0], head: [-8, 2, 2], lh: { p: [-5, 12, -9], f: [.9, 0, -.3], n: [.2, 0, .95] }, r: { wing_r: [0, 34, -6], wing_l: [0, -34, 6], wingb_r: [0, 96, 0], wingb_l: [0, -96, 0], wing2_r: [0, 44, -4], wing2_l: [0, -44, 4], arm2_r: [-20, 20, -6], arm2_l: [-20, -20, 6] } }, 'io2')
      .pose(3.2, { hips: { p: [0, -5, 2.4], r: [-5, 1, 0] }, spine: [-10, 0, 0], chest: [-13, 0, 0], neck: [-10, 0, 0], head: [-15, 2, 5], r: { wing_r: [0, 38, -8], wing_l: [0, -38, 8], wingb_r: [0, 106, 0], wingb_l: [0, -106, 0], wing2_r: [0, 48, -5], wing2_l: [0, -48, 5], ant_r: [30, 0, 0], ant_l: [30, 0, 0] } }, 'sine');
    c.layer((t, st) => { if (t > 2.6) st.add('chest', [S((t - 2.6) / .6 * PI) * 1.4, 0, 0]); });
  });

  // ------------------------------------------------------------------ VICTORY. Tries the wings. They very nearly work. holds
  F.clip('victory', { length: 3.5, hold: true, wind: { amp: .8 } }, c => {
    const up = { rh: { p: [14.4, 19, -4], d: [.34, .94, 0], e: [0, 0, -1] }, er: [.6, -.8, .1], lh: { p: [-15.4, 21, -4], f: [-.8, .5, -.2], n: [.3, -.5, -.8] }, el: [-.6, -.8, .1] };
    c.pose(0, S0).pose(.01, { rw: 1 })
      .pose(.34, Object.assign({ rw: 0, hips: { p: [0, -2.4, 0], r: [-8, 0, 0] }, spine: [-5, 0, 0], chest: [-6, 0, 0], neck: [-2, 0, 0], head: [2, 0, 0], fr: { p: [.4, 0, .3], r: [0, -14, 0] }, fl: { p: [-.4, 0, -.3], r: [0, 14, 0] }, r: fold(20) }, up), 'io2')
      .pose(.56, { hips: { p: [0, 4.6, 0], r: [6, 0, 0] }, spine: [3, 0, 0], chest: [5, 0, 0], neck: [2, 0, 0], head: [8, 0, 0], fr: { p: [.4, 4.4, .6], r: [-30, -14, 0] }, fl: { p: [-.4, 4.4, .2], r: [-30, 14, 0] }, r: Object.assign({ arm2_r: [60, 0, 30], arm2_l: [60, 0, -30], arm3_r: [50, 0, 30], arm3_l: [50, 0, -30] }, fold(-10)) }, 'out')
      .pose(1.05, { hips: { p: [0, 7.4, 0], r: [4, -4, 3] }, head: [-8, -4, 4], fr: { p: [.4, 6.4, 1.4], r: [-30, -14, 0] }, fl: { p: [-.4, 7.6, -.8], r: [-26, 14, 0] } }, 'io2')
      .pose(1.45, { hips: { p: [0, 6.6, 0], r: [2, 4, -3] }, head: [8, 0, -4], fr: { p: [.4, 6.6, -.8], r: [-26, -14, 0] }, fl: { p: [-.4, 5.6, 1.4], r: [-30, 14, 0] } }, 'sine')
      .pose(1.66, Object.assign({ hips: { p: [0, -2.8, 0], r: [-6, 0, 0] }, spine: [-4, 0, 0], chest: [-6, 0, 0], neck: [0, 0, 0], head: [2, 0, 0], fr: { p: [1, 0, .4], r: [0, -22, 0] }, fl: { p: [-1, 0, -.4], r: [0, 22, 0] }, r: Object.assign({ arm2_r: [10, 0, 0], arm2_l: [10, 0, 0], arm3_r: [10, 0, 0], arm3_l: [10, 0, 0] }, fold(14)) }), 'in')
      .pose(1.86, { hips: { p: [0, .2, 0], r: [2, 0, 0] }, spine: [0, 0, 0], chest: [2, 0, 0], head: [4, 0, 0], r: fold(-8) }, 'out')
      .pose(2.1, { head: [0, 34, 0], neck: [0, 12, 0] }, 'io2').pose(2.4, { head: [0, 34, 2], neck: [0, 12, 0] }, 'hold')
      .pose(2.72, { rw: 0, rh: { p: [12.2, 13.8, -4.4], d: [.07, 1, .04], e: [0, .04, -1] }, er: [.8, -.4, .4], lh: { p: [-8.8, 12.4, -5.6], f: [.45, -.75, -.5], n: [.8, .5, 0] }, el: [-.9, -.2, .4], hips: { p: [-.2, .1, 0], r: [3, 8, 1] }, spine: [1, 0, 1], chest: [4, 0, 1], neck: [1, -2, 0], head: [6, -6, -8], r: Object.assign({ arm2_r: [0, 0, 0], arm2_l: [0, 0, 0], arm3_r: [0, 0, 0], arm3_l: [0, 0, 0] }, fold(-14)) }, 'io2')
      .pose(3.5, { head: [7, -7, -10], r: fold(-10) }, 'sine');
    c.layer(flutter(.4, 1.56, 34, 7)); c.layer(flutter(2.2, 2.6, 12, 9)); c.layer(F.breathe(3.5, .4));
  });
})();
