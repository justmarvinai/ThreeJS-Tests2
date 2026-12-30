/*
 * HERNSHAW - animation set. -Z is forward, +X is his right hand. Lean forward = negative X rotation.
 * He moves like the bird he hunts with: long nothing, then everything at once. The spear is posed by its tines and his hand, in world space (rw 1).
 */
(function () {
  const F = Forge, S = Math.sin, C = Math.cos, PI = Math.PI, { mix, smooth: sm } = F, TIP = 31, BUTT = 36.6;
  const line = (a, b) => { const d = a.map((x, i) => x - b[i]), n = Math.hypot(...d); return d.map(x => x / n); };
  // spear(tip, hand, flat): tines at `tip`, shaft through `hand`
  const spear = (tip, hand, face = [0, .4, -1]) => { const u = line(tip, hand); return { p: tip.map((x, i) => x - u[i] * TIP), d: u, e: face }; };
  // butt on the ground at x, z, leaning by lx, lz
  const plant = (x = 14, z = -5, lx = .02, lz = 0, y = 0) => { const n = Math.hypot(lx, 1, lz), u = [lx / n, 1 / n, lz / n]; return { p: [x + u[0] * BUTT, y + u[1] * BUTT, z + u[2] * BUTT], d: u, e: [0, -lz, -1] }; };
  // left stilt tucked up: k = 0 on the ground, 1 = full heron
  const perch = (k = 1) => ({ fl: { p: [2.6 * k, 12.5 * k, 3.4 * k], r: [-6 * k, 6, 0] } });
  const S0 = Object.assign({
    hips: { p: [2.7, -.5, .3], r: [-1, 8, 2.5] }, spine: [-2, 0, -2], chest: [-3, -2, -2], neck: [2, -2, 0], head: [2, -4, 1],
    fr: { p: [.2, 0, .3], r: [0, -10, 0] }, kr: 0, kl: 0,
    rh: plant(), er: [.8, -.3, .5], rw: 1, lh: { p: [-8.6, 41.6, -3.6], f: [.5, -.6, -.6], n: [.7, .6, .2] }, el: [-.95, -.1, .35], lw: 0, lg: 0,
    r: { decoy1: [0, 0, 0], decoy2: [0, 0, 0], decoy3: [0, 0, 0] },
  }, perch());
  const hero = o => mix(S0, o), both = { fl: { p: [-.4, 0, .4], r: [0, 10, 0] }, fr: { p: [.4, 0, -.4], r: [0, -10, 0] } };
  // the wooden bird looks somewhere: neck forward / back, head turn, head tilt
  const bird = (nod = 0, yaw = 0, tilt = 0) => ({ decoy1: [-nod * .5, yaw * .3, tilt * .3], decoy2: [-nod * .4, yaw * .3, tilt * .3], decoy3: [nod * .5, yaw * .6, tilt * .6] });
  const teeter = (L, k = 1) => (t, st) => { const w = t / L * 2 * PI; st.add('hips.r', [S(w * 2) * .5 * k, 0, S(w) * 1 * k]); st.add('chest', [0, 0, -S(w - .5) * 1.1 * k]); st.add('head', [0, 0, -S(w - .8) * .6 * k]); };

  F.clip('idle', { length: 6, loop: true, wind: { amp: .8 } }, c => {
    c.pose(0, S0)
      .pose(1.5, { head: [4, 12, 2], neck: [2, 6, 0], r: bird(0, 0, 0) }, 'io2')
      .pose(1.85, { r: bird(6, -34, 8) }, 'io2').pose(2.9, { head: [4, 14, 2], r: bird(6, -36, 8) }, 'hold')
      // he and the bird look at each other's side, a beat apart
      .pose(3.3, { head: [3, -20, -2], neck: [2, -8, 0], chest: [-3, -6, -2] }, 'io2').pose(3.7, { r: bird(2, 18, -6) }, 'io2')
      .pose(4.5, { head: [3, -20, -2], neck: [2, -8, 0], chest: [-3, -6, -2], r: bird(2, 18, -6) }, 'sine').pose(4.62, { r: bird(24, 6, 0) }, 'in').pose(4.86, { r: bird(-4, 0, 0) }, 'out').pose(6, S0, 'io2');
    c.layer(F.breathe(6, .5)); c.layer(teeter(6));
    c.layer((t, st) => { const w = t / 6 * 2 * PI; st.add('fl.p', [S(w) * .5, S(w * 2) * .6, C(w) * .5]); const u = t - 2.2; if (u > 0 && u < .7) st.add('r:eel1', [0, 0, S(u * 34) * 16 * Math.sin(PI * u / .7)]); });
  });
  // wading: the knee comes up first, the foot is set down as if the ground could hear it. The bird's head stays put while the body moves, then catches up
  F.clip('walk', { length: 1.56, loop: true, wind: { amp: .8, dir: [0, 0, 34] } }, c => {
    c.pose(0, hero(Object.assign({}, both, { hips: { p: [0, -1.6, 0], r: [-5, 0, 0] }, spine: [-3, 0, 0], chest: [-3, 0, 0], neck: [3, 0, 0], head: [4, 0, 0], rh: { p: [9.4, 38.4, -4], d: [-.05, .5, -.86], e: [0, .86, .5] }, rw: 0, er: [.7, -.6, .5], lh: { p: [-10, 40, -1], f: [-.1, -.9, -.4], n: [1, 0, 0] } })));
    c.layer(F.gait(1.56, { duty: .6, stride: 9.5, lift: 8.5, roll: .5, width: -.9, shift: .8, sway: 1.4, lat: .4, bobY: 1.3, bobPh: .5, hipYaw: 8, hipRoll: 3.4, nod: 1.4, arm: 6, swordArm: .3 }));
    c.layer((t, st) => { const u = (t / .78) % 1, z = u < .7 ? -1 + 2 * u / .7 : 1 - 2 * sm((u - .7) / .3), a = -z * 13; st.add('r:decoy1', [a, 0, 0]); st.add('r:decoy2', [a * .5, 0, 0]); st.add('r:decoy3', [-a * 1.5, 0, 0]); });
  });
  F.clip('run', { length: .74, loop: true, wind: { amp: 1, dir: [0, 8, 140] } }, c => {
    c.pose(0, hero(Object.assign({}, both, { hips: { p: [0, -2.4, 0], r: [-13, 0, 0] }, spine: [-5, 0, 0], chest: [-4, 0, 0], neck: [6, 0, 0], head: [12, 0, 0], rh: { p: [9.6, 40, -2], d: [-.14, .16, -.98], e: [0, .98, .16] }, rw: 0, er: [.7, -.5, .6], lh: { p: [-9.6, 43, -5], f: [.2, -.3, -.95], n: [.9, .2, .2] }, r: bird(-10) })));
    c.layer(F.gait(.74, { duty: .38, stride: 14, lift: 10, roll: .7, width: -1.1, shift: .8, sway: .6, lat: .4, bobY: 2.6, bobPh: 1.5, hipYaw: 11, hipRoll: 4, nod: 2.4, arm: 15, swordArm: .35 }));
    c.layer((t, st) => { const w = t / .37 * 2 * PI; st.add('r:decoy1', [S(w) * 7, 0, 0]); st.add('r:decoy3', [-S(w + .4) * 9, 0, 0]); });
  });

  // ------------------------------------------------------------------ BASIC - Eel Fork. One long step and straight down. impact .5
  F.clip('attack', { length: 1.4, wind: { amp: .6 } }, c => {
    c.pose(0, S0)
      .pose(.3, { hips: { p: [2, .4, 4], r: [6, -20, 0] }, spine: [3, -4, 0], chest: [6, -8, 0], neck: [-2, 8, 0], head: [-8, 20, 0], rh: spear([0, 40, -28], [13, 60, 4], [0, 1, -.4]), er: [.9, .2, .5], lg: 1, el: [-.9, -.1, .2], fl: { p: [0, 14, -5], r: [-8, 6, 0] }, fr: { p: [.6, 0, 1.6], r: [0, -20, 0] }, r: bird(-16) }, 'out')
      .pose(.4, { hips: { p: [2, .8, 4.8], r: [8, -23, 0] }, rh: spear([0, 42, -26], [13, 62, 6], [0, 1, -.4]), fl: { p: [-.4, 14.5, -9], r: [-6, 6, 0] }, r: bird(-22) }, 'sine')
      .pose(.5, { hips: { p: [-.4, -5, -9.5], r: [-24, 8, 0] }, spine: [-10, 4, 0], chest: [-12, 6, 0], neck: [6, -4, 0], head: [16, -8, 0], rh: spear([-1, 3.4, -46], [4.4, 32, -21], [0, .7, -.7]), er: [.9, -.2, .3], fl: { p: [-1.2, 0, -19], r: [0, 4, 0] }, fr: { p: [1, 0, 1.6], r: [0, -20, 0] }, r: bird(26) }, 'in')
      .pose(.6, { hips: { p: [-.6, -7.2, -10.6], r: [-27, 9, 0] }, spine: [-12, 4, 0], chest: [-14, 6, 0], rh: spear([-1, .6, -47.5], [4.4, 29, -22], [0, .7, -.7]), r: bird(8) }, 'out')
      .pose(.86, { hips: { p: [-.6, -6.8, -10.2], r: [-26, 9, 0] }, spine: [-12, 4, 0], chest: [-13, 6, 0], neck: [6, -4, 0], head: [16, -8, 0], rh: spear([-1, .8, -47.2], [4.4, 29.4, -21.6], [0, .7, -.7]), fl: { p: [-1.2, 0, -19], r: [0, 4, 0] }, fr: { p: [1, .4, 1.6], r: [-8, -20, 0] }, r: bird(0) }, 'sine')
      .pose(1.1, { hips: { p: [1.4, -1.6, -2], r: [-6, 8, 1] }, spine: [-3, 0, 0], chest: [-3, 0, 0], neck: [3, -2, 0], head: [5, -4, 0], rh: { p: [12, 44, -10], d: [-.1, .75, -.65], e: [0, .65, .75] }, lg: .3, fl: { p: [.2, 9, -9], r: [-6, 6, 0] }, fr: { p: [.4, 0, .8], r: [0, -14, 0] }, r: bird(-8) }, 'io2')
      .pose(1.4, S0, 'io2');
  });

  // ------------------------------------------------------------------ ABILITY - Still Water. Nothing moves from .6 to 1.4 except the bird's head. strike 1.52, pulled free 2.1
  const still = { hips: { p: [2.7, 1, 2.4], r: [7, -6, 2] }, spine: [2, -2, -1], chest: [5, -4, -2], neck: [-3, 3, 0], head: [-10, 8, 2], fl: { p: [3, 19, -3], r: [-14, 4, 0] }, fr: { p: [.2, 0, .3], r: [0, -10, 0] }, rh: spear([1, 34, -28], [13, 59.6, 3], [0, 1, -.6]), er: [.95, .15, .4], lg: 0, lh: { p: [-13.4, 51, -9], f: [-.4, .1, -.9], n: [.1, -1, 0] }, el: [-.8, -.5, .4] };
  F.clip('ability1', { length: 3, wind: { amp: .5 } }, c => {
    c.pose(0, S0)
      .pose(.6, Object.assign({}, still, { r: bird(-14) }), 'io2').pose(.95, { r: bird(-14) }, 'hold')
      .pose(1.02, { r: bird(-6, 24, 22) }, 'io2').pose(1.26, { r: bird(-6, 24, 22) }, 'hold').pose(1.33, { r: bird(-20, 0, 0) }, 'io2')
      .pose(1.42, Object.assign({}, still, { hips: { p: [2.7, 1.3, 3], r: [9, -7, 2] }, r: bird(-24) }), 'sine')
      .pose(1.52, { hips: { p: [-.2, -10, -15], r: [-36, 6, 0] }, spine: [-13, 4, 0], chest: [-15, 6, 0], neck: [8, -4, 0], head: [22, -8, 0], rh: spear([0, 2, -56], [3.6, 25, -30], [0, .7, -.7]), er: [.9, -.1, .3], lg: 0, lh: { p: [-12, 45, 7], f: [-.5, .1, .8], n: [.3, -.9, 0] }, el: [-.7, .4, .4], fl: { p: [-1, 0, -25], r: [0, 2, 0] }, fr: { p: [1, 1.2, 6], r: [-24, -14, 0] }, r: bird(34) }, 'in')
      .pose(1.62, { hips: { p: [-.2, -12.6, -16.4], r: [-39, 6, 0] }, spine: [-14, 4, 0], chest: [-17, 6, 0], rh: spear([0, .2, -57], [3.6, 22, -31], [0, .7, -.7]), r: bird(12) }, 'out')
      .pose(2.06, { hips: { p: [-.2, -12, -16], r: [-38, 6, 0] }, spine: [-14, 4, 0], chest: [-16, 6, 0], neck: [8, -4, 0], head: [22, -8, 0], rh: spear([0, .4, -56.8], [3.6, 22.4, -30.8], [0, .7, -.7]), fl: { p: [-1, 0, -25], r: [0, 2, 0] }, fr: { p: [1, 1.4, 6], r: [-26, -14, 0] }, r: bird(0) }, 'sine')
      .pose(2.36, { hips: { p: [1, -1.4, -5], r: [6, -8, 0] }, spine: [3, 0, 0], chest: [8, -4, 0], neck: [-2, 4, 0], head: [-6, 6, 0], rh: { p: [12.6, 52, -11], d: [0, .93, -.36], e: [0, .36, .93] }, er: [.9, -.1, .4], lh: { p: [-11, 42, -4], f: [.1, -.7, -.7], n: [.9, .3, .2] }, el: [-.95, -.2, .3], fl: { p: [0, 6, -13], r: [-10, 4, 0] }, fr: { p: [.4, 0, 2], r: [0, -12, 0] }, r: bird(-18) }, 'out')
      .pose(3, S0, 'io2');
  });

  F.clip('hit', { length: .8, wind: { amp: .4 } }, c => {
    c.pose(0, S0)
      .pose(.09, { hips: { p: [2.6, -1, 5.6], r: [10, -8, 6] }, spine: [6, 0, 3], chest: [11, 6, 5], neck: [3, 4, 2], head: [8, 12, 8], fl: { p: [1, 9, -7], r: [-16, 6, 0] }, lh: { p: [-15, 52, -7], f: [-.7, .4, -.5], n: [.2, -.9, 0] }, el: [-.6, -.7, .3], rh: plant(15, -3, .04, .08), r: bird(26, 0, 14) }, 'out')
      .pose(.3, { hips: { p: [1.4, -1.6, -2.6], r: [-10, 4, -4] }, spine: [-5, 0, -2], chest: [-8, 0, -4], neck: [0, 0, 0], head: [-2, 0, -4], fl: { p: [0, 4, -4], r: [-6, 6, 0] }, lh: { p: [-15, 46, -10], f: [-.7, 0, -.7], n: [.2, -.9, 0] }, r: bird(-14, 0, -6) }, 'io2')
      .pose(.8, S0, 'io2');
  });

  // ------------------------------------------------------------------ DEATH. Stilts want to fall over. He argues with them for a second and then goes down like a tree. holds
  const flail = (t0, t1, k) => (t, st) => { const u = (t - t0) / (t1 - t0); if (u > 0 && u < 1) { const w = u * PI * 6, e = S(PI * u) * k; st.add('lh.p', [0, S(w) * 7 * e, C(w) * 6 * e]); st.add('rh.p', [0, S(w + 1.6) * 4 * e, C(w + 1.6) * 4 * e]); } };
  F.clip('death', { length: 3, hold: true, wind: { amp: .25 } }, c => {
    const open = { rw: 0, rh: { p: [15, 50, -5], d: [.35, .75, -.56], e: [0, .5, .8] }, er: [.6, -.7, .3], lh: { p: [-15.4, 52, -5], f: [-.8, .3, -.5], n: [.1, -.9, 0] }, el: [-.6, -.7, .3] };
    c.pose(0, S0).pose(.01, { rw: 1 })
      .pose(.12, { hips: { p: [2.4, -1, 5], r: [12, -6, 5] }, spine: [6, 0, 2], chest: [12, 4, 4], neck: [4, 4, 2], head: [10, 8, 6], fl: { p: [0, 8, -8], r: [-18, 6, 0] }, r: bird(26) }, 'out')
      .pose(.34, Object.assign({}, open, { hips: { p: [1, -2.6, -4], r: [-16, 2, -4] }, spine: [-6, 0, 0], chest: [-10, 0, -2], neck: [0, 0, 0], head: [-6, 0, 0], fl: { p: [-1, 0, -9], r: [0, 8, 0] }, fr: { p: [.6, 0, 1], r: [0, -12, 0] }, r: bird(-20) }), 'io2')
      .pose(.7, Object.assign({}, open, { hips: { p: [.4, -1, 1.6], r: [9, 0, 3] }, spine: [5, 0, 0], chest: [9, 0, 2], neck: [2, 0, 0], head: [8, 0, 2], fl: { p: [-.6, 0, -2.4], r: [0, 8, 0] }, fr: { p: [.6, 0, .6], r: [0, -12, 0] }, r: bird(14) }), 'io2')
      .pose(1.02, Object.assign({}, open, { hips: { p: [0, -.6, .6], r: [-5, 0, -1] }, spine: [-3, 0, 0], chest: [-4, 0, 0], neck: [0, 0, 0], head: [-3, 0, 0], fl: { p: [-.4, 0, -.6], r: [0, 8, 0] }, fr: { p: [.4, 0, .4], r: [0, -10, 0] }, r: bird(-6) }), 'io2')
      // stands perfectly straight for a moment. Nearly had it
      .pose(1.26, { hips: { p: [0, 0, 0], r: [0, 0, 0] }, spine: [0, 0, 0], chest: [1, 0, 0], neck: [0, 0, 0], head: [2, 0, 0], rh: { p: [15, 46, -4], d: [.3, .86, -.4], e: [0, .4, .86] }, lh: { p: [-15.6, 47, -4], f: [-.8, -.1, -.5], n: [.1, -.9, 0] }, r: bird(0) }, 'io2')
      .pose(1.86, { hips: { p: [0, 0, 0], r: [2, 0, 0] }, chest: [3, 0, 0], head: [-10, 0, 0], rh: { p: [15.6, 56, -4], d: [.4, .9, -.1], e: [0, .1, 1] }, lh: { p: [-16.2, 57, -4], f: [-.8, .6, -.2], n: [.1, -.6, .8] }, r: bird(-16) }, 'in2')
      .pose(1.96, { hips: { p: [0, 0, .5], r: [-3, 0, 0] }, chest: [-4, 0, 0], neck: [-3, 0, 0], head: [-12, 0, 0], rh: { p: [17, 55, 1], d: [.5, .86, .02], e: [0, 0, 1] }, lh: { p: [-17, 55, 1.4], f: [-.9, .3, .1], n: [0, -.2, 1] }, r: bird(20) }, 'out')
      .pose(2.4, { hips: { p: [0, 0, .5], r: [0, 0, 0] }, chest: [0, 0, 0], neck: [0, 0, 0], head: [1, -8, 6], rh: { p: [17, 52, 2.2], d: [.6, .8, .02], e: [0, 0, 1] }, lh: { p: [-17, 52, 2.4], f: [-.9, 0, .2], n: [0, -.1, 1] }, fl: { p: [-1.6, 0, .5], r: [0, 14, 0] }, fr: { p: [1.4, 0, .4], r: [0, -16, 0] }, r: bird(-4, 0, 0) }, 'io2')
      .pose(2.62, { r: bird(0, 0, 0) }, 'hold').pose(3, { r: { decoy1: [6, 0, 10], decoy2: [4, 0, 14], decoy3: [2, 0, 24] }, head: [1, -12, 9] }, 'io2');
    c.layer(flail(.18, 1.16, 1));
    const fall = t => t < 1.26 ? 0 : t < 1.86 ? 88.5 * Math.pow((t - 1.26) / .6, 2.5) : 88.5 - Math.abs(S((t - 1.86) * 15)) * 6 * Math.exp(-(t - 1.86) * 8);
    c.layer(F.topple(fall, [1, 0, 0], [0, 0, 4.4]));
  });

  // ------------------------------------------------------------------ VICTORY. Shakes out his wings, twice, and is a heron again. holds
  F.clip('victory', { length: 3.4, hold: true, wind: { amp: .8 } }, c => {
    const wing = (y, z) => ({ rh: { p: [18.4, y, z], d: [.12, .9, -.4], e: [0, .4, .9] }, rw: 0, er: [.3, -.9, .3], lh: { p: [-18.4, y, z], f: [-.95, (y - 52) * .04, -.1], n: [0, -1, .1] }, el: [-.3, -.9, .3] });
    c.pose(0, S0).pose(.02, { rw: 1 })
      .pose(.4, Object.assign(wing(46, -3), { hips: { p: [2.4, -2.4, 0], r: [-9, 0, 2] }, spine: [-4, 0, -1], chest: [-6, 0, -1], neck: [0, 0, 0], head: [-3, 0, 0], r: bird(18) }, perch(.6)), 'io2')
      .pose(.66, Object.assign(wing(61, -2), { hips: { p: [2.7, 1.2, 1], r: [4, 0, 2] }, spine: [3, 0, -1], chest: [8, 0, -1], head: [6, 0, 0], r: bird(-20) }, perch(1.35)), 'out')
      .pose(.9, Object.assign(wing(44, -3), { hips: { p: [2.6, -.6, .4], r: [-3, 0, 2] }, chest: [0, 0, -1], head: [2, 0, 0], r: bird(10) }, perch(1.2)), 'io2')
      .pose(1.14, Object.assign(wing(61, -2), { hips: { p: [2.7, 1.2, 1], r: [4, 0, 2] }, chest: [8, 0, -1], head: [7, 0, 0], r: bird(-20) }, perch(1.4)), 'io2')
      .pose(1.42, Object.assign(wing(50, -5), { hips: { p: [2.7, 0, .6], r: [0, 4, 2] }, chest: [2, 0, -1], head: [3, 0, 0], r: bird(6) }, perch(1.1)), 'io2')
      .pose(1.7, { rw: 0, rh: { p: [14.4, 46, -6], d: [0, 1, -.05], e: [0, .05, 1] }, lh: { p: [-9.6, 43, -5], f: [.4, -.6, -.6], n: [.7, .6, .2] }, el: [-.95, -.1, .35] }, 'io2')
      .pose(1.92, { rw: 0, rh: { p: [13, 38.4, -5], d: [0, 1, 0], e: [0, 0, 1] }, hips: { p: [2.7, -1.2, .4], r: [-2, 8, 2.5] }, spine: [-2, 0, -2], chest: [-3, -2, -2], neck: [1, -2, 0], head: [0, -4, 1], lh: { p: [-8.6, 41.6, -3.6], f: [.5, -.6, -.6], n: [.7, .6, .2] }, r: bird(12) }, 'in2')
      .pose(2.2, Object.assign({ hips: { p: [2.7, 0, .3], r: [1, 8, 2.5] }, spine: [0, 0, -2], chest: [2, -2, -2], neck: [2, 0, 0], head: [7, 4, 2], r: bird(-6) }, perch(1.1)), 'backS')
      .pose(2.6, { r: bird(4, -30, 10) }, 'io2').pose(3.4, { hips: { p: [2.7, 0, .3], r: [1, 8, 2.5] }, head: [6, 6, 3], r: bird(4, -30, 10) }, 'sine');
    c.layer(teeter(3.4, .8));
  });
})();
