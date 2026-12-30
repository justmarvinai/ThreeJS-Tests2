/*
 * OTTILIE - animation set. -Z is forward, +X is her right hand. Lean forward = negative X rotation.
 * The broom is posed by two points: where the bristles are and where her right hand should be. Everything about it lives in world space (rw 1), so it stays on the floor while she leans.
 */
(function () {
  const F = Forge, S = Math.sin, C = Math.cos, PI = Math.PI, { mix, smooth: sm } = F, L = 35.4;
  // broom(tip, hand, face): bristles at `tip`, handle towards `hand`, striking side towards `face`
  const broom = (tip, hand, face = [0, .3, -1]) => { const d = tip.map((x, i) => x - hand[i]), n = Math.hypot(...d), u = d.map(x => x / n); return { p: tip.map((x, i) => x - u[i] * L), d: u, e: face }; };
  const S0 = {
    hips: { p: [-.4, -.7, 1.6], r: [-9, 10, 0] }, spine: [-6, 0, 0], chest: [-8, 2, 0], neck: [6, -4, 0], head: [10, -6, 0],
    fr: { p: [.6, 0, 3.4], r: [0, -18, 0] }, fl: { p: [-.6, 0, -2.2], r: [0, 12, 0] }, kr: 0, kl: 0,
    rh: broom([-6, .4, -21], [6, 34, -5]), er: [.9, -.35, .5], rw: 1, lh: { p: [-7, 24, -8], f: [.3, -.5, -.8], n: [.8, .4, .2] }, el: [-.9, -.5, .3], lw: 0, lg: 1,
    r: { wing_r: [0, 0, 0], wing_l: [0, 0, 0] },
  };
  // bristles down at her right side, like a guard with a halberd. y lifts it off the floor
  const post = (y = 0, x = 13.6, z = -6.5) => ({ p: [x, L + .3 + y, z], d: [.03, -1, -.04], e: [-.25, .04, -.97] });
  const hero = o => mix(S0, o), wings = a => ({ wing_r: [0, 0, a], wing_l: [0, 0, -a] });
  // the cornette flaps once and settles, like a startled bird
  const flap = (t0, k) => (t, st) => { const u = t - t0; if (u > 0 && u < .8) { const a = S(u * 26) * 26 * Math.exp(-u * 6) * k; st.add('r:wing_r', [0, 0, a]); st.add('r:wing_l', [0, 0, -a]); } };
  const stir = (L0, k, n = 1) => (t, st) => { const a = S(t / L0 * 2 * PI * n) * k; st.add('r:wing_r', [0, 0, a]); st.add('r:wing_l', [0, 0, -a]); };

  F.clip('idle', { length: 5, loop: true, wind: { amp: .7 } }, c => {
    const at = (z, y = .4, x = -6) => ({ rh: broom([x, y, z], [6, 34, -5 + (z + 21) * .35]) });
    c.pose(0, S0).pose(.5, Object.assign(at(-27), { hips: { p: [-.6, -1.4, .2], r: [-13, 12, 0] }, chest: [-11, 4, 0] }), 'io2').pose(.95, Object.assign(at(-19.5, 2.4), { hips: { p: [-.4, -.6, 1.9], r: [-8, 9, 0] }, chest: [-7, 1, 0] }), 'io2').pose(1.1, at(-18.6), 'in2')
      .pose(1.6, Object.assign(at(-27, .4, -4), { hips: { p: [-.6, -1.4, .2], r: [-13, 8, 0] }, chest: [-11, 2, 0] }), 'io2').pose(2.05, Object.assign(at(-20.5, 1.6), { hips: { p: [-.4, -.4, 1.9], r: [-7, 8, 0] }, chest: [-6, 1, 0] }), 'io2').pose(2.2, at(-20.5), 'in2')
      // stops, looks up: yes? what is it?
      .pose(2.75, { hips: { p: [-.2, .2, 2], r: [-3, 6, 0] }, spine: [-2, 0, 0], chest: [-1, 2, 0], neck: [2, -4, 0], head: [2, -8, 5] }, 'io2').pose(4, { hips: { p: [-.2, .1, 2], r: [-3, 6, 0] }, spine: [-2, 0, 0], chest: [-1, 2, 0], neck: [2, -4, 0], head: [3, -5, 6] }, 'sine').pose(5, S0, 'io2');
    c.layer(F.breathe(5, .5)); c.layer(stir(5, 2.2, 3)); c.layer(flap(2.62, .35));
  });
  // off to the next room: broom on the shoulder like a rifle
  F.clip('walk', { length: 1.14, loop: true, wind: { amp: .8, dir: [0, 0, 40] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -.5, 0], r: [-5, 0, 0] }, spine: [-2, 0, 0], chest: [0, 0, 0], neck: [2, 0, 0], head: [3, 0, 0], rh: { p: [8.4, 30.6, -8], d: [.1, .6, .79], e: [0, -.79, .6] }, er: [.8, -.8, .2], rw: 0, lg: 0, lh: { p: [-9.4, 22.6, -1], f: [-.1, -.95, -.3], n: [1, 0, 0] } }));
    c.layer(F.gait(1.14, { duty: .6, stride: 4.8, lift: 2.4, roll: .7, width: -.5, shift: 0, sway: 0, lat: .7, bobY: .6, bobPh: .5, hipYaw: 7, hipRoll: 3, nod: 1.2, arm: 5, swordArm: .15 })); c.layer(stir(1.14, 5, 2));
  });
  // she never runs past a dirty floor: the broom goes in front
  F.clip('run', { length: .62, loop: true, wind: { amp: 1, dir: [0, 6, 150] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -1.8, 1], r: [-24, 0, 0] }, spine: [-7, 0, 0], chest: [-5, 0, 0], neck: [10, 0, 0], head: [22, 0, 0], rh: broom([-1, .4, -34], [4.6, 27, -10]), rw: 1, lg: 1, er: [.9, -.3, .4] }));
    c.layer(F.gait(.62, { duty: .42, stride: 7.4, lift: 5, roll: 1, width: -.8, shift: .6, sway: 0, lat: .5, bobY: 1, bobPh: 1.5, hipYaw: 8, hipRoll: 3, nod: 1.6, arm: 0, swordArm: 0 })); c.layer(stir(.62, 9, 2));
    c.layer((t, st) => { const w = t / .62 * 2 * PI; st.add('rh.p', [S(w) * .5, 0, C(w * 2) * .6]); });
  });

  // ------------------------------------------------------------------ BASIC - Clean Sweep. The whole width of the broom, flat, at waist height. impact .5
  F.clip('attack', { length: 1.36, wind: { amp: .6 } }, c => {
    c.pose(0, S0)
      .pose(.28, { hips: { p: [1.4, -2.2, 2.6], r: [-2, -46, 0] }, spine: [-2, -8, 0], chest: [-1, -12, 0], neck: [0, 14, 0], head: [2, 40, 0], rh: broom([33, 22, 12], [7, 25, -1], [.4, 0, -1]), er: [.9, -.3, .5], fl: { p: [-.6, 1.6, -3.6], r: [8, 10, 0] }, r: wings(-10) }, 'out')
      .pose(.4, { hips: { p: [1.8, -2.6, 3], r: [-1, -52, 0] }, rh: broom([31, 23, 17], [7, 25, 1], [.5, 0, -1]), fl: { p: [-.6, 2, -5], r: [10, 10, 0] } }, 'sine')
      .pose(.5, { hips: { p: [-.6, -3.4, -3.4], r: [-12, 6, 0] }, spine: [-5, 6, 0], chest: [-7, 8, 0], neck: [3, -4, 0], head: [12, -6, 0], rh: broom([4, 13, -42], [3, 24, -13], [-1, 0, -.1]), er: [.8, -.4, .3], fl: { p: [-.9, 0, -8], r: [0, 6, 0] }, fr: { p: [.8, .8, 3.6], r: [-16, -24, 0] }, r: wings(10) }, 'in')
      .pose(.62, { hips: { p: [-1.6, -3.6, -3.8], r: [-11, 44, 0] }, spine: [-4, 9, 0], chest: [-5, 12, 0], neck: [2, -12, 0], head: [8, -34, 0], rh: broom([-37, 19, -14], [-4, 25, -9], [0, 0, 1]), er: [.6, -.5, .2] }, 'out')
      .pose(.86, { hips: { p: [-1.5, -3.3, -3.6], r: [-10, 46, 0] }, spine: [-4, 9, 0], chest: [-4, 12, 0], neck: [2, -12, 0], head: [8, -36, 0], rh: broom([-36, 22, -11], [-4, 25.6, -8.6], [0, .1, 1]), fl: { p: [-.9, 0, -8], r: [0, 6, 0] }, fr: { p: [.8, .7, 3.6], r: [-14, -24, 0] } }, 'sine')
      .pose(1.12, { hips: { p: [-.6, -1.4, -.6], r: [-8, 22, 0] }, rh: broom([-20, 7, -22], [3, 32, -6], [-.4, .2, -.6]), fl: { p: [-.6, 1.4, -5], r: [6, 10, 0] }, fr: { p: [.6, 0, 3.4], r: [0, -18, 0] }, r: wings(0) }, 'io2')
      .pose(1.36, S0, 'io2');
    c.layer(flap(.52, .8)); c.layer(flap(1.2, .25));
  });

  // ------------------------------------------------------------------ ABILITY - Dust to Dust. slam .64, whirl .84-1.9, butt of the broom on the floor 2.2
  const ring = broom([2, .8, -29], [4.4, 25, -8]);
  F.clip('ability1', { length: 3, wind: { amp: .7 } }, c => {
    c.pose(0, S0)
      .pose(.36, { hips: { p: [0, .6, 1.4], r: [5, 0, 0] }, spine: [5, 0, 0], chest: [8, 0, 0], neck: [2, 0, 0], head: [8, 0, 0], rh: broom([4, 66, 9], [4, 40, -5], [0, .4, -1]), er: [.95, .1, .1], el: [-.95, .1, .1], fr: { p: [.6, 1.4, 2.6], r: [-24, -14, 0] }, fl: { p: [-.6, 1.2, -1.6], r: [-20, 10, 0] }, r: wings(16) }, 'out')
      .pose(.48, { hips: { p: [0, .9, 1.8], r: [7, 0, 0] }, rh: broom([4, 65, 13], [4, 40.6, -4], [0, .5, -1]) }, 'sine')
      .pose(.64, { hips: { p: [0, -5.4, -.6], r: [-22, 0, 0] }, spine: [-9, 0, 0], chest: [-10, 0, 0], neck: [6, 0, 0], head: [20, 0, 0], rh: ring, er: [.9, -.3, .4], el: [-.9, -.4, .3], fr: { p: [1.4, 0, 3], r: [0, -22, 0] }, fl: { p: [-1.4, 0, -3.4], r: [0, 16, 0] }, r: wings(-16) }, 'in')
      .pose(.74, { hips: { p: [0, -6.2, -.6], r: [-24, 0, 0] } }, 'out')
      .pose(.9, { hips: { p: [0, -4.4, .4], r: [-15, 4, 0] }, spine: [-6, 0, 0], chest: [-7, 0, 0], neck: [4, 0, 0], head: [14, 0, 0], rh: ring, fr: { p: [1, 0, 2], r: [0, -14, 0] }, fl: { p: [-1, 0, -2], r: [0, 12, 0] }, r: wings(-6) }, 'io2')
      .pose(1.4, { hips: { p: [0, -2.6, 1], r: [-6, 0, 6] }, spine: [-3, 0, 0], chest: [-3, 0, 0], neck: [2, 0, 0], head: [8, 8, 0], rh: broom([4, 1.4, -31], [4.6, 25, -9]), r: wings(20) }, 'io2')
      .pose(1.86, { hips: { p: [0, -3.6, .8], r: [-10, 0, 0] }, head: [10, 0, 0], rh: broom([4, 1, -30], [4.6, 25, -9]), r: wings(4) }, 'io2')
      .pose(2.06, { hips: { p: [0, -.4, .8], r: [2, -8, 0] }, spine: [1, 0, 0], chest: [4, -2, 0], neck: [1, 2, 0], head: [2, 8, 0], rh: post(7), lg: 0, lh: { p: [-7, 27, -8], f: [.4, -.2, -.9], n: [.7, .6, .2] }, r: wings(8), fr: { p: [.8, 0, 2.6], r: [0, -20, 0] }, fl: { p: [-.8, 0, -1.6], r: [0, 12, 0] } }, 'io2')
      .pose(2.2, { hips: { p: [.2, -1.8, .8], r: [-3, -8, 0] }, spine: [-1, 0, 0], chest: [0, -2, 0], head: [6, 8, 0], rh: post(), lg: 0, lh: { p: [-8.6, 22.8, -3.6], f: [.5, -.5, -.7], n: [.8, .5, .2] }, r: wings(-14) }, 'in')
      .pose(2.6, { hips: { p: [.2, -1.2, .8], r: [-1, -8, 0] }, chest: [2, -2, 0], head: [3, 10, 3], rh: post(), lg: 0, r: wings(0) }, 'out')
      .pose(3, S0, 'io2');
    c.layer(F.spin([[.86, 0], [1.9, 720]])); c.layer((t, st) => { const u = (t - .86) / 1.04; if (u > 0 && u < 1) { const w = u * PI * 6, e = S(PI * u); st.add('fr.p', [0, Math.max(0, S(w)) * 1.6 * e, 0]); st.add('fl.p', [0, Math.max(0, -S(w)) * 1.6 * e, 0]); } });
    c.layer(flap(.66, 1)); c.layer(flap(2.2, .9));
  });

  F.clip('hit', { length: .6, wind: { amp: .4 } }, c => {
    c.pose(0, S0)
      .pose(.08, { hips: { p: [.2, -1, 4.4], r: [7, -6, 4] }, spine: [5, 0, 2], chest: [10, 6, 4], neck: [4, 4, 2], head: [10, 12, 9], rh: broom([-2, 3, -21], [8, 34, -2]), r: wings(-22) }, 'out')
      .pose(.2, { hips: { p: [0, -2.2, 3.6], r: [-10, 4, 1] }, spine: [-5, 0, 0], chest: [-8, 4, 1], neck: [0, 0, 0], head: [-2, 2, 2], rh: broom([-5, .4, -20], [7, 34, -4]), r: wings(12) }, 'io2')
      .pose(.6, S0, 'io2');
    c.layer(flap(.04, 1.2));
  });

  // ------------------------------------------------------------------ DEATH. She leans on the broom until the broom is all that stands. holds
  F.clip('death', { length: 3.2, hold: true, wind: { amp: .25 } }, c => {
    c.pose(0, S0)
      .pose(.14, { hips: { p: [.4, -.6, 5], r: [12, -8, 4] }, spine: [8, 0, 2], chest: [14, 6, 4], neck: [6, 4, 2], head: [14, 10, 8], rh: broom([4, 10, -24], [9, 34, -1]), r: wings(-24) }, 'out')
      .pose(.62, { hips: { p: [.2, -3, 3], r: [-10, 0, -2] }, spine: [-6, 0, 0], chest: [-9, 2, 0], neck: [-2, 0, 0], head: [-6, 0, -4], rh: broom([1, .4, -21], [15, 33, -9]), lg: 0, lh: { p: [-3, 27, -10], f: [.8, .1, -.6], n: [.3, .2, .9] }, r: wings(-4) }, 'io2')
      .pose(1.12, { hips: { p: [0, -13.4, 3], r: [-8, 0, 2] }, spine: [-6, 0, 0], chest: [-10, 0, 2], neck: [-4, 0, 0], head: [-10, 0, -4], rh: broom([1, .4, -21], [15, 33, -9]), fr: { p: [.4, 1, 11.6], r: [-78, -8, 0] }, fl: { p: [-.4, 1, 11], r: [-78, 8, 0] } }, 'in2')
      .pose(1.24, { hips: { p: [0, -14.2, 3], r: [-12, 0, 3] }, chest: [-13, 0, 3], r: wings(-16) }, 'out')
      .pose(1.9, { hips: { p: [0, -13.9, 2.8], r: [-9, 0, 2] }, spine: [-5, 0, 0], chest: [-7, 0, 2], neck: [2, 0, 0], head: [10, 0, 4], rh: broom([1, .4, -21], [15, 33, -9]), lh: { p: [-6, 15, -9], f: [.5, -.6, -.6], n: [.3, .6, .6] }, r: wings(-10) }, 'sine')
      .pose(2.1, { rh: broom([12, .6, -18], [8, 34, -9]) }, 'in2')
      .pose(2.4, { hips: { p: [0, -14.6, 3.2], r: [-15, 0, 4] }, spine: [-11, 0, 2], chest: [-14, 0, 4], neck: [-10, 0, 0], head: [-14, -4, -9], rh: broom([21, 1.6, -38], [8, 6.6, -13], [.1, 1, -.1]), lh: { p: [-6, 13, -11], f: [.4, -.7, -.6], n: [.3, .6, .6] }, r: wings(-34) }, 'in2')
      .pose(3.2, { hips: { p: [0, -14.7, 3.2], r: [-16, 0, 4] }, spine: [-11, 0, 2], chest: [-14, 0, 4], neck: [-10, 0, 0], head: [-15, -4, -10], rh: broom([21, 1.3, -38], [8, 5.4, -13], [.1, 1, -.1]), lh: { p: [-6, 12.4, -11], f: [.4, -.7, -.6], n: [.3, .6, .6] }, r: wings(-38) }, 'out2');
    c.layer(flap(.06, 1)); c.layer(flap(1.14, .8));
  });

  // ------------------------------------------------------------------ VICTORY. One last stroke, broom to attention, and a look that says wipe your feet. holds
  F.clip('victory', { length: 3.3, hold: true, wind: { amp: .7 } }, c => {
    c.pose(0, S0)
      .pose(.3, { rh: broom([4, 2.4, -17], [8, 34, -4]), hips: { p: [.4, -.8, 2.4], r: [-8, -6, 0] }, chest: [-8, -6, 0] }, 'out')
      .pose(.62, { rh: broom([-14, .4, -25], [4, 33, -7], [-.7, .3, -.7]), hips: { p: [-.8, -1.8, .4], r: [-13, 20, 0] }, chest: [-11, 8, 0], head: [8, -14, 0] }, 'io2')
      .pose(.98, { rh: post(8), lg: 0, lh: { p: [-8.4, 27, -6], f: [.4, -.3, -.8], n: [.7, .6, .2] }, hips: { p: [.2, .4, .8], r: [3, -4, 0] }, spine: [2, 0, 0], chest: [6, 0, 0], neck: [2, 0, 0], head: [6, 4, 0], r: wings(12) }, 'io2')
      .pose(1.14, { rh: post(), lg: 0, lh: { p: [-9.6, 24.4, -3.6], f: [.6, -.4, -.6], n: [.7, .6, .2] }, hips: { p: [.3, -1.6, .8], r: [-3, -6, 0] }, spine: [-2, 0, 0], chest: [-1, -2, 0], head: [4, 6, 0], r: wings(-12) }, 'in')
      .pose(1.5, { rh: post(), hips: { p: [.4, .1, .6], r: [1, -8, 0] }, spine: [2, 2, 0], chest: [6, 0, 0], neck: [2, 2, 0], head: [6, 8, 0], lh: { p: [-9.4, 25.2, -2.6], f: [.75, -.45, -.4], n: [.55, .8, .1] }, el: [-.95, -.1, .35], r: wings(4), fr: { p: [.8, 0, 2.6], r: [0, -20, 0] }, fl: { p: [-.8, 0, -1.8], r: [0, 14, 0] } }, 'backS')
      .pose(2.1, { head: [2, 14, 2] }, 'io2').pose(2.5, { head: [10, 2, 0], r: wings(2) }, 'io2')
      .pose(3.3, { rh: post(), hips: { p: [.4, 0, .6], r: [1, -8, 0] }, spine: [2, 2, 0], chest: [6, 0, 0], neck: [2, 2, 0], head: [7, 5, 0], r: wings(3) }, 'io2');
    c.layer(F.breathe(3.3, .4)); c.layer(flap(1.14, 1)); c.layer(flap(2.4, .4));
  });
})();
