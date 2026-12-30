/*
 * KILDER - animation set. -Z is forward, +X is his right hand. Lean forward = negative X rotation.
 * A barrel on two short legs: he rocks, he waddles, and when it matters he pulls everything in and rolls. The oar goes inside too and becomes the axle.
 */
(function () {
  const F = Forge, T = THREE, S = Math.sin, C = Math.cos, PI = Math.PI, D = PI / 180, { mix, smooth: sm } = F;
  const S0 = {
    hips: { p: [.3, -.4, 0], r: [2, 14, 1] }, spine: [0, 0, 0], chest: [1, 0, 0], neck: [0, -4, 0], head: [2, -8, -2],
    fr: { p: [.8, 0, 1.6], r: [0, -20, 0] }, fl: { p: [-1, 0, -1.4], r: [0, 10, 0] }, kr: 0, kl: 0,
    // oar over the shoulder, thumb through a hoop
    rh: { p: [14.6, 25.4, -7.6], d: [.24, .72, .65], e: [0, -.65, .72] }, er: [.7, -.7, .2], rw: 0, lh: { p: [-14.4, 15.6, -4.4], f: [.55, -.75, -.4], n: [.7, .6, .1] }, el: [-.9, -.2, .5], lw: 0, lg: 0,
    r: { crab: [0, 0, 0], claw_l: [0, 0, 0], claw_r: [0, 0, 0], tip: [0, 0, 0] }, p: { crab: [0, 0, 0], head: [0, 0, 0], upperarm_r: [0, 0, 0], upperarm_l: [0, 0, 0], thigh_r: [0, 0, 0], thigh_l: [0, 0, 0] },
  };
  const hero = o => mix(S0, o);
  // the crab: n snips starting at t0, a sidestep of dx along the rim
  const snip = (t0, n = 3, k = 1) => (t, st) => { const u = t - t0; if (u > 0 && u < n * .16) { const a = Math.max(0, S(u / .16 * 2 * PI)) * 34 * k; st.add('r:claw_l', [a, 0, 0]); st.add('r:claw_r', [a * .8, 0, 0]); } };
  const slosh = (L, k, n = 1) => (t, st) => { const w = t / L * 2 * PI * n; st.add('r:tip', [S(w) * k, 0, C(w) * k * .6]); };

  F.clip('idle', { length: 5.2, loop: true, wind: { amp: .7 } }, c => {
    c.pose(0, S0)
      .pose(1.2, { hips: { p: [-.4, -.7, 0], r: [-1, 10, -2.4] }, head: [4, 2, 2], neck: [0, 2, 0] }, 'sine')
      // looks at the crab. The crab looks at him
      .pose(1.7, { head: [-9, 24, 6], neck: [-3, 9, 0], r: { crab: [0, -40, 0] } }, 'io2').pose(2.7, { head: [-10, 26, 8], neck: [-3, 9, 0], r: { crab: [0, -40, 0] } }, 'sine')
      .pose(3.05, { head: [6, 4, -4], neck: [2, 0, 0], hips: { p: [.2, -.3, 0], r: [4, 12, 1.4] }, r: { crab: [0, 10, 0] } }, 'io2').pose(4, { head: [5, -6, -5], neck: [1, -4, 0], hips: { p: [.4, -.4, 0], r: [2, 14, 2] } }, 'sine').pose(5.2, S0, 'io2');
    c.layer(F.breathe(5.2, .5)); c.layer(snip(1.98, 3)); c.layer(snip(4.3, 2, .7)); c.layer(slosh(5.2, 3, 2));
    c.layer((t, st) => { const w = t / 5.2 * 2 * PI; st.add('p:head', [0, S(w * 2) * .25 - .1, 0]); });
  });
  // waddle: tock, tock, tock
  F.clip('walk', { length: .96, loop: true, wind: { amp: .8, dir: [0, 0, 40] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -.3, 0], r: [0, 0, 0] }, spine: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [3, 0, 0], fr: { p: [0, 0, 0], r: [0, -8, 0] }, fl: { p: [0, 0, 0], r: [0, 8, 0] }, lh: { p: [-15.6, 15, -1], f: [-.3, -.9, -.2], n: [1, 0, 0] } }));
    c.layer(F.gait(.96, { duty: .58, stride: 4.4, lift: 2.2, roll: .7, width: -.4, shift: 1.2, sway: 1, lat: .8, bobY: .7, bobPh: .5, hipYaw: 11, hipRoll: 8, nod: 1.4, arm: 7, swordArm: .1 }));
    c.layer((t, st) => { const w = t / .96 * 2 * PI; st.add('head', [0, 0, S(w + .6) * 5]); st.add('r:crab', [0, 0, -S(w + .4) * 6]); st.add('r:tip', [S(w * 2) * 5, 0, S(w) * 9]); });
  });
  F.clip('run', { length: .52, loop: true, wind: { amp: 1, dir: [0, 6, 140] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -.4, -.6], r: [-13, 0, 0] }, spine: [0, 0, 0], chest: [-3, 0, 0], neck: [4, 0, 0], head: [12, 0, 0], fr: { p: [0, 0, 0], r: [0, -6, 0] }, fl: { p: [0, 0, 0], r: [0, 6, 0] }, rh: { p: [16.4, 27, -5], d: [.3, .86, .4], e: [0, -.4, .9] }, lh: { p: [-17.4, 23, -5], f: [-.75, .1, -.6], n: [.2, -.9, 0] }, el: [-.6, -.8, .3], r: { crab: [0, 20, 0] } }));
    c.layer(F.gait(.52, { duty: .4, stride: 6.4, lift: 3.6, roll: .9, width: -.4, shift: 1.2, sway: .6, lat: .8, bobY: 1.3, bobPh: 1.5, hipYaw: 15, hipRoll: 9, nod: 2, arm: 5, swordArm: .3 }));
    c.layer((t, st) => { const w = t / .52 * 2 * PI; st.add('head', [0, 0, S(w + .6) * 5]); st.add('p:head', [0, Math.abs(S(w)) * .9 - .4, 0]); st.add('r:tip', [S(w * 2) * 10, 0, S(w) * 12]); });
  });

  // ------------------------------------------------------------------ BASIC - Oar Else. Winds up with the whole barrel, swings flat. impact .52
  F.clip('attack', { length: 1.4, wind: { amp: .6 } }, c => {
    c.pose(0, S0)
      .pose(.3, { hips: { p: [1.6, -1.2, 1.8], r: [3, -46, 4] }, chest: [2, -8, 0], neck: [0, 16, 0], head: [2, 36, 0], rh: { p: [15, 24, 5], d: [.8, .1, .6], e: [.6, 0, -.8] }, er: [.6, -.5, .6], lh: { p: [-16.4, 22, -8], f: [-.5, .1, -.85], n: [.4, -.9, 0] }, el: [-.7, -.7, .2], fr: { p: [1.4, 0, 2.4], r: [0, -34, 0] }, fl: { p: [-.8, 1.8, -2.4], r: [8, 4, 0] }, r: { crab: [0, 30, 0] } }, 'out')
      .pose(.42, { hips: { p: [2, -1.5, 2.2], r: [4, -54, 5] }, rh: { p: [14, 24.4, 7], d: [.7, .12, .72], e: [.72, 0, -.7] }, fl: { p: [-.8, 2.2, -3.6], r: [10, 4, 0] } }, 'sine')
      .pose(.52, { hips: { p: [-.8, -1.6, -4.4], r: [-8, 6, -3] }, chest: [-4, 6, 0], neck: [2, -4, 0], head: [8, -8, 0], rh: { p: [6, 21, -15], d: [.1, .02, -1], e: [-1, 0, -.1] }, er: [.8, -.5, .2], lh: { p: [-17.4, 20, 2], f: [-.7, -.4, .5], n: [.7, -.6, .2] }, fl: { p: [-1.2, 0, -6], r: [0, 4, 0] }, fr: { p: [1.2, .5, 2.6], r: [-10, -30, 0] } }, 'in')
      .pose(.64, { hips: { p: [-1.8, -1.5, -5], r: [-7, 48, -4] }, chest: [-3, 10, 0], neck: [1, -14, 0], head: [6, -36, 0], rh: { p: [8.4, 21.6, -16], d: [-.72, .1, -.7], e: [-.7, 0, .72] }, er: [.9, -.5, 0], lh: { p: [-16, 21, 7], f: [-.6, -.2, .75], n: [.6, -.8, .2] }, el: [-.8, -.6, .1], fr: { p: [1, 1.2, 1.4], r: [-22, -10, 0] }, r: { crab: [0, -20, 0] } }, 'out')
      .pose(.88, { hips: { p: [-1.8, -1.3, -4.8], r: [-6, 54, -5] }, chest: [-3, 10, 0], neck: [1, -14, 0], head: [6, -40, 2], rh: { p: [8.6, 22.4, -15.6], d: [-.8, .18, -.58], e: [-.58, 0, .8] }, fl: { p: [-1.2, 0, -6], r: [0, 4, 0] }, fr: { p: [1, 1, 1.4], r: [-18, -10, 0] } }, 'sine')
      .pose(1.14, { hips: { p: [-.4, -.6, -1.8], r: [0, 26, 2] }, chest: [0, 4, 0], neck: [0, -8, 0], head: [3, -16, -2], rh: { p: [11, 24, -12], d: [.1, .96, .1], e: [0, -.1, 1] }, er: [.7, -.7, .2], lg: 0, fr: { p: [.9, 1, 1.6], r: [-6, -20, 0] }, fl: { p: [-1.1, 0, -4], r: [0, 8, 0] }, r: { crab: [0, 0, 0] } }, 'io2')
      .pose(1.4, S0, 'io2');
    c.layer(snip(.86, 2));
  });

  // ------------------------------------------------------------------ ABILITY - Roll Out. in .3, slam onto the side .62, forward hit 1.24, back 2.05, out 2.5
  const IN = { neck: [0, 0, 0], rh: { p: [1.4, 15, 1.4], d: [0, 1, 0], e: [0, 0, 1] }, er: [.6, -.2, .8], lh: { p: [-3.4, 16.4, 2], f: [0, -1, 0], n: [1, 0, 0] }, el: [-.6, -.2, .8], lg: 0, p: { head: [0, -12.6, .4], crab: [2.6, -5, 3.4], upperarm_r: [-5.6, 1.4, 1.4], upperarm_l: [5, 1.4, 1.4], thigh_r: [-.4, 10, 0], thigh_l: [.4, 10, 0] }, fr: { p: [-.4, 11, 1], r: [0, 0, 0] }, fl: { p: [.4, 11, 1], r: [0, 0, 0] } };
  F.clip('ability1', { length: 3.1, wind: { amp: .4 } }, c => {
    const flat = { hips: { p: [0, 0, 0], r: [0, 0, 0] }, spine: [0, 0, 0], chest: [0, 0, 0] };
    c.pose(0, S0)
      .pose(.24, { hips: { p: [0, -2.2, 0], r: [-4, 0, 0] }, chest: [-2, 0, 0], neck: [0, 0, 0], head: [10, 0, 0], rh: { p: [15, 27, -6], d: [.1, .98, .1], e: [0, -.1, 1] }, lh: { p: [-15.6, 25, -6], f: [-.4, .7, -.6], n: [.3, -.6, .5] }, el: [-.6, -.8, .1], fr: { p: [.4, 0, 0], r: [0, -14, 0] }, fl: { p: [-.4, 0, 0], r: [0, 14, 0] }, r: { crab: [0, 0, 0] }, p: { head: [0, 1, 0] } }, 'out')
      .pose(.34, Object.assign({}, flat, { head: [0, 0, 0], p: { head: [0, 1.4, 0], crab: [0, .6, 0] }, rh: { p: [12, 26, -2], d: [0, 1, .02], e: [0, 0, 1] }, fr: { p: [.2, 3, 0], r: [-20, 0, 0] }, fl: { p: [-.2, 3, 0], r: [-20, 0, 0] } }), 'in')
      .pose(.46, Object.assign({}, flat, { head: [0, 0, 0], r: { crab: [0, 0, 0], tip: [0, 0, 0] } }, IN), 'io2').pose(2.24, Object.assign({}, flat, { head: [0, 0, 0] }, IN), 'hold')
      // out again: legs, arms, and last of all the grin
      .pose(2.36, { p: { thigh_r: [0, 0, 0], thigh_l: [0, 0, 0], upperarm_r: [-5.6, 1.4, 1.4], upperarm_l: [5, 1.4, 1.4], head: [0, -12.6, .4], crab: [2.6, -5, 3.4] }, fr: { p: [1, 0, 0], r: [0, -20, 0] }, fl: { p: [-1, 0, 0], r: [0, 16, 0] }, rh: IN.rh, lh: IN.lh, hips: { p: [0, -1.6, 0], r: [0, 0, 0] } }, 'out')
      .pose(2.5, { p: { upperarm_r: [0, 0, 0], upperarm_l: [0, 0, 0], head: [0, -12.6, .4], crab: [2.6, -5, 3.4] }, rh: { p: [17, 24, -5], d: [.3, .9, .2], e: [0, -.2, 1] }, er: [.7, -.7, .2], lh: { p: [-17, 24, -5], f: [-.8, .3, -.4], n: [.2, -.9, 0] }, el: [-.6, -.8, .3], hips: { p: [0, -.6, 0], r: [2, 0, 0] } }, 'out')
      .pose(2.62, { p: { head: [0, 2, 0], crab: [0, 1.2, 0] }, head: [8, 0, 0], hips: { p: [0, .2, 0], r: [3, 2, 0] } }, 'out').pose(2.72, { p: { head: [0, 0, 0], crab: [0, 0, 0] } }, 'io2')
      .pose(3.1, S0, 'io2');
    // tip over sideways in the air, then roll about the barrel's own axis. x = centre height, forward travel follows the angle so it never slides
    const CY = 21.5, R = 10, tipA = t => t < .34 ? 0 : t < .6 ? 90 * sm((t - .34) / .26) : t < 2.08 ? 90 : t < 2.3 ? 90 * (1 - sm((t - 2.08) / .22)) : 0;
    const roll = F.track([[.6, 0], [.82, -62], [1.24, 226], [1.3, 230], [2.08, 0]]);
    const hop = (a, b, h) => t => t > a && t < b ? 4 * h * (t - a) * (b - t) / ((b - a) * (b - a)) : 0, hops = [hop(.32, .6, 9), hop(.6, .7, 1), hop(1.24, 1.62, 6), hop(1.62, 1.76, 1), hop(2.06, 2.32, 7)];
    c.layer(F.carry(t => {
      if (t < .33 || t > 2.33) return null; const a = tipA(t) * D, th = roll(t) * D, half = Math.max(11.6 * C(a) + 7.6 * S(a), R * S(a)), y = (t < .6 || t > 2.08 ? Math.max(half, CY * C(a) * C(a) + half * S(a) * S(a)) : R) + hops.reduce((s, f) => s + f(t), 0);
      const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -th).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -a));
      return { q, pivot: [0, CY, 0], move: [0, y - CY, -th * R] };
    }));
    c.layer(snip(2.74, 2));
  });

  F.clip('hit', { length: .62, wind: { amp: .4 } }, c => {
    c.pose(0, S0)
      .pose(.08, { hips: { p: [.2, -.8, 3.2], r: [13, 4, 5] }, chest: [2, 0, 0], neck: [2, 0, 0], head: [10, 0, 6], p: { head: [0, -3.4, 0] }, rh: { p: [16, 26, -4], d: [.4, .8, .5], e: [0, -.5, .8] }, lh: { p: [-17, 21, -6], f: [-.7, -.1, -.6], n: [.4, -.8, 0] }, r: { crab: [-20, 0, 0] } }, 'out')
      .pose(.24, { hips: { p: [0, -.8, -.6], r: [-7, 12, -4] }, chest: [0, 0, 0], neck: [0, -2, 0], head: [-2, -4, -3], p: { head: [0, .8, 0] }, r: { crab: [8, 0, 0] } }, 'io2')
      .pose(.62, S0, 'io2');
    c.layer(snip(.12, 2));
  });

  // ------------------------------------------------------------------ DEATH. Goes round like a coin, tips over, and stays afloat out of habit. holds
  F.clip('death', { length: 3.2, hold: true, wind: { amp: .25 } }, c => {
    c.pose(0, S0)
      .pose(.12, { hips: { p: [.2, -.8, 3.4], r: [12, 2, 5] }, head: [12, 0, 8], neck: [3, 0, 0], p: { head: [0, -2, 0] }, lh: { p: [-17, 22, -6], f: [-.7, 0, -.6], n: [.4, -.8, 0] }, r: { crab: [-18, 0, 0] } }, 'out')
      .pose(.4, { hips: { p: [0, -.6, 0], r: [0, 0, 0] }, neck: [0, 0, 0], head: [0, 0, -6], p: { head: [0, 0, 0] }, rh: { p: [17, 24, -4], d: [.5, .85, .1], e: [0, -.1, 1] }, lh: { p: [-18, 23, -3], f: [-.95, .1, -.2], n: [.1, -.9, 0] }, el: [-.5, -.8, .2], fr: { p: [.4, 0, .4], r: [0, -14, 0] }, fl: { p: [-.4, 0, -.2], r: [0, 14, 0] }, r: { crab: [0, 0, 0] } }, 'io2')
      .pose(1.5, { head: [4, 0, 8], rh: { p: [17.4, 27, -3], d: [.5, .85, .1], e: [0, -.1, 1] }, lh: { p: [-18.4, 27, -3], f: [-.95, .3, -.2], n: [.1, -.9, 0] } }, 'sine')
      // over onto his side: the face stays in view, the crab ends up on top
      .pose(1.98, { hips: { p: [0, 0, 0], r: [0, 0, 0] }, head: [0, 0, 12], fr: { p: [.6, .6, 1], r: [0, -20, 0] }, fl: { p: [-2.4, 2.4, -3], r: [16, 20, 0] }, rh: { p: [7.6, 40, -9], d: [-.1, .84, -.5], e: [1, .1, 0] }, er: [.5, .3, -.8], lh: { p: [-15, 34, -7], f: [-.5, .8, -.3], n: [.2, .3, .9] } }, 'in2')
      .pose(2.12, { head: [4, 0, -22], fr: { p: [2.6, .4, .6], r: [0, -24, 0] }, fl: { p: [.6, .6, -1], r: [4, 20, 0] }, rh: { p: [7.2, 39, -10], d: [.04, .82, -.57], e: [1, 0, 0] }, lh: { p: [-6, 26, -15.6], f: [.9, -.1, -.3], n: [.3, 0, .95] }, el: [-.8, 0, -.5] }, 'out')
      .pose(2.6, { head: [2, 0, -12], neck: [0, 0, -4], fr: { p: [3, .2, 1], r: [0, -34, 0] }, fl: { p: [1.4, .2, -.6], r: [0, 26, 0] }, rh: { p: [7.4, 38.6, -9.6], d: [.04, .82, -.57], e: [1, 0, 0] }, lh: { p: [-3, 25, -14.6], f: [.96, -.1, -.1], n: [.1, 0, 1] } }, 'io2')
      .pose(3.2, { head: [3, -4, -17], neck: [0, 0, -5], fr: { p: [3.2, .2, 1], r: [0, -38, 0] }, fl: { p: [2, .2, -.4], r: [0, 30, 0] }, lh: { p: [-2.4, 24.6, -14], f: [.97, -.1, 0], n: [0, 0, 1] } }, 'sine');
    // the coin wobble: the lean goes round and round, and grows, then the back wins
    const T0 = 1.5, T1 = 1.98, L = 88, W1 = PI * 5.5;
    c.layer(F.carry(t => {
      if (t < .2) return null; const Z = new T.Vector3(0, 0, 1);
      if (t < T0) { const u = sm((t - .2) / .3), w = Math.pow((t - .2) / (T0 - .2), 1.4) * W1, k = (4 + 9 * (t - .2)) * u, q = new T.Quaternion().setFromEuler(new T.Euler(C(w) * k * D, 0, S(w) * k * D)); return { q, pivot: [-S(w) * 5 * u, 0, C(w) * 5 * u] }; }
      const k1 = 4 + 9 * (T0 - .2), u = clampU((t - T0) / (T1 - T0)), v = Math.max(0, t - T1), fall = k1 + (L - k1) * Math.pow(u, 2.2) - Math.abs(S(v * 13)) * 8 * Math.exp(-v * 5.5), side = 16 * (1 - Math.exp(-v * 4)) + S(v * 7) * 12 * Math.exp(-v * 2);
      const q = new T.Quaternion().setFromAxisAngle(Z, -fall * D).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), side * D)); return { q, pivot: [5, 0, 0], move: [-15 * u, 4.6 * u * u, side * D * 9.4] };
    }));
    c.layer(snip(2.2, 1)); c.layer(snip(2.72, 3));
  });

  // ------------------------------------------------------------------ VICTORY. Oar up, drums on his own belly, bows to the crab. holds
  F.clip('victory', { length: 3.2, hold: true, wind: { amp: .7 } }, c => {
    const drum = (x, y) => ({ lh: { p: [x, y, -13], f: [.7, .1, -.7], n: [.5, -.2, .8] }, el: [-.9, -.4, 0] });
    c.pose(0, S0)
      .pose(.26, { hips: { p: [0, -2.2, 0], r: [-6, 6, 0] }, head: [-2, -4, 0], rh: { p: [15, 21, -8], d: [.2, .9, -.3], e: [0, .3, .9] } }, 'out')
      .pose(.5, { hips: { p: [0, 3.4, 0], r: [6, 0, 0] }, head: [10, 0, 0], p: { head: [0, 1.6, 0], crab: [0, 2, 0] }, rh: { p: [15.6, 40, -3], d: [.1, 1, .05], e: [0, -.05, 1] }, er: [.8, -.4, .2], lh: { p: [-16.6, 38, -4], f: [-.2, .95, -.1], n: [.5, 0, -.8] }, el: [-.8, -.4, .2], fr: { p: [.6, 4, 0], r: [-24, -14, 0] }, fl: { p: [-.6, 4, 0], r: [-24, 14, 0] } }, 'out')
      .pose(.74, { hips: { p: [0, -1.8, 0], r: [-3, 4, 0] }, head: [4, 0, 0], p: { head: [0, -1.8, 0], crab: [0, 0, 0] }, fr: { p: [1.2, 0, .8], r: [0, -20, 0] }, fl: { p: [-1.2, 0, -.6], r: [0, 14, 0] } }, 'in')
      .pose(.92, Object.assign({ hips: { p: [0, -.2, 0], r: [3, 8, 0] }, head: [8, -4, 0], p: { head: [0, .6, 0] }, rh: { p: [14.6, 25.4, -7.6], d: [.24, .72, .65], e: [0, -.65, .72] }, er: [.7, -.7, .2] }, drum(-10, 21)), 'io2')
      .pose(1.06, drum(-6.4, 19.6), 'in').pose(1.2, drum(-10, 21.4), 'out').pose(1.34, drum(-6.4, 19.6), 'in').pose(1.48, drum(-10, 21.4), 'out').pose(1.62, drum(-6.4, 19.6), 'in')
      .pose(1.9, { lh: { p: [-14.4, 15.6, -4.4], f: [.55, -.75, -.4], n: [.7, .6, .1] }, el: [-.9, -.2, .5], hips: { p: [.2, 0, 0], r: [4, 12, 2] } }, 'io2')
      .pose(2.2, { head: [-10, 24, 8], neck: [-3, 9, 0], r: { crab: [0, -40, 0] } }, 'io2')
      .pose(3.2, { hips: { p: [.3, -.2, 0], r: [4, 13, 2] }, head: [6, -4, -5], neck: [1, -3, 0], r: { crab: [0, 0, 0] }, p: { head: [0, .4, 0] } }, 'io2');
    c.layer(snip(.44, 3)); c.layer(snip(2.36, 3)); c.layer(F.breathe(3.2, .4)); c.layer((t, st) => { [1.06, 1.34, 1.62].forEach(h => { const u = t - h; if (u > 0 && u < .3) { st.add('p:head', [0, S(u / .3 * PI) * .9, 0]); st.add('hips.r', [-S(u / .3 * PI) * 2, 0, 0]); } }); });
  });
  function clampU(x) { return Math.max(0, Math.min(1, x)); }
})();
