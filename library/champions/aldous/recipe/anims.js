/*
 * ALDOUS - animation set. -Z is forward, +X is his right hand. Lean forward = negative X rotation.
 * doors(a, b): a = how far the side walls stand out (0 = straight ahead), b = how far the painted doors are open (0 = shut, 180 = folded right back).
 * A second pair of numbers moves his left side on its own.
 */
(function () {
  const F = Forge, S = Math.sin, C = Math.cos, PI = Math.PI, { mix, smooth: sm, track } = F;
  const doors = (a, b, a2 = a, b2 = b) => ({ wa_r: [0, -a, 0], wb_r: [0, -b, 0], wa_l: [0, a2, 0], wb_l: [0, b2, 0] });
  const mace = (p, d, e) => ({ p, d, e: e || [0, d[2], -d[1]] }), up = (y = 0) => mace([6.6, 34 + y, -3], [.03, 1, .02]), IN = [0, -.2, -1] /* elbow stays inside the box */;
  const S0 = {
    hips: { p: [0, -.5, 0], r: [2, 6, 0] }, spine: [1, -2, 0], chest: [1, -2, 0], neck: [-1, -1, 0], head: [-2, -2, 0],
    fr: { p: [1, 0, -.6], r: [0, -22, 0] }, fl: { p: [-1, 0, .6], r: [0, 22, 0] }, kr: 24, kl: 24,
    rh: mace([11, 16.8, -7.4], [.1, .98, -.16]), er: [.8, -.6, .5], rw: 0, lh: { p: [-6, 18.6, -8.4], f: [.86, -.1, -.4], n: [.4, .1, .9] }, el: [-.9, -.5, .3], lw: 0, lg: 0, r: doors(24, 142),
  };
  const hero = o => mix(S0, o);
  const creak = (L, k, n = 1) => (t, st) => { const w = t / L * 2 * PI * n; ['r', 'l'].forEach((s, i) => { const g = i ? 1 : -1; st.add('r:wa_' + s, [0, g * S(w + i * .4) * 2 * k, 0]); st.add('r:wb_' + s, [0, g * S(w - .7 + i * .4) * 5 * k, 0]); }); };
  // after a shove the doors swing on by themselves for a moment
  const rattle = (t0, amp, len = .7, f = 24) => (t, st) => { const u = (t - t0) / len; if (u <= 0 || u >= 1) return; const v = S((t - t0) * f) * amp * (1 - u) * (1 - u); ['r', 'l'].forEach((s, i) => st.add('r:wb_' + s, [0, (i ? 1 : -1) * v, 0])); };

  F.clip('idle', { length: 6, loop: true, wind: { amp: .5 } }, c => {
    c.pose(0, S0).pose(1.1, S0)
      // the left door has been doing this for years
      .pose(2.4, { r: doors(24, 142, 20, 34) }, 'in2').pose(2.5, { r: doors(24, 142, 20, 38), head: [-2, -2, 0] }, 'out').pose(2.9, { head: [-4, 22, 5], neck: [-1, 8, 0], chest: [1, 3, 0] }, 'io2').pose(3.3, { head: [-6, 24, 6], lh: { p: [-6, 18.6, -8.4], f: [.86, -.1, -.4], n: [.4, .1, .9] }, el: [-.9, -.5, .3], r: doors(24, 142, 20, 38) }, 'sine')
      .pose(3.62, { lh: { p: [-10, 22, -10.6], f: [-.3, .3, -.9], n: [-.9, .1, .3] }, el: [-.7, -.7, .4], r: doors(24, 142, 20, 40) }, 'io2').pose(3.82, { lh: { p: [-13, 22.6, -9.8], f: [-.6, .3, -.74], n: [-.74, 0, .6] }, chest: [0, 7, 0], r: doors(24, 142, 28, 120) }, 'in2').pose(4.05, { r: doors(24, 142, 30, 158) }, 'out')
      .pose(4.5, { lh: { p: [-6, 18.6, -8.4], f: [.86, -.1, -.4], n: [.4, .1, .9] }, el: [-.9, -.5, .3], head: [-1, 8, 0], chest: [1, -2, 0], r: doors(24, 142, 24, 134) }, 'io2').pose(5, { head: [3, -4, -2], neck: [0, -1, 0], r: doors(24, 142, 24, 146) }, 'io2').pose(6, S0, 'sine');
    c.layer(F.breathe(6, .9)); c.layer(creak(6, .7, 2));
  });
  // he shuffles, the furniture follows
  F.clip('walk', { length: 1.12, loop: true, wind: { amp: .7, dir: [0, 0, 34] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -.4, 0], r: [-4, 0, 0] }, spine: [-2, 0, 0], chest: [-1, 0, 0], neck: [1, 0, 0], head: [3, 0, 0], fr: { p: [.4, 0, 0], r: [0, -12, 0] }, fl: { p: [-.4, 0, 0], r: [0, 12, 0] }, r: doors(20, 128) }));
    c.layer(F.gait(1.12, { duty: .64, stride: 2.8, lift: 1.3, roll: .5, width: -.4, shift: .8, sway: 0, lat: 1.1, bobY: .4, bobPh: .5, hipYaw: 7, hipRoll: 5.5, nod: 1.2, arm: .8, swordArm: .5 }));
    c.layer((t, st) => { const w = t / 1.12 * 2 * PI; ['r', 'l'].forEach((s, i) => { const g = i ? 1 : -1; st.add('r:wa_' + s, [0, S(w - .5) * 4 + g * S(w * 2) * 2, 0]); st.add('r:wb_' + s, [0, S(w - 1.2) * 11 + g * S(w * 2 - .6) * 4, 0]); }); st.add('head', [0, 0, -S(w + .3) * 3]); });
  });
  // in a hurry he shuts the doors, leaves a crack to see through, and becomes a cupboard with feet
  F.clip('run', { length: .44, loop: true, wind: { amp: .6, dir: [0, 0, 90] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -.8, 0], r: [-9, 0, 0] }, spine: [-3, 0, 0], chest: [0, 0, 0], neck: [2, 0, 0], head: [8, 0, 0], fr: { p: [.3, 0, 0], r: [0, -6, 0] }, fl: { p: [-.3, 0, 0], r: [0, 6, 0] }, rh: up(-1), er: IN, lh: { p: [-4, 21, -6.6], f: [.8, .2, -.5], n: [.5, 0, .86] }, r: doors(1, 15) }));
    c.layer(F.gait(.44, { duty: .4, stride: 4, lift: 2.6, roll: .9, width: -.4, shift: 0, sway: 0, lat: .7, bobY: .9, bobPh: 1.5, hipYaw: 7, hipRoll: 6, nod: 1.6, arm: .2, swordArm: .3 }));
    c.layer((t, st) => { const w = t / .44 * 2 * PI; ['r', 'l'].forEach((s, i) => { const g = i ? 1 : -1; st.add('r:wb_' + s, [0, g * (S(w * 2 - .4 + i) * 7 + 4), 0]); st.add('r:wa_' + s, [0, g * (1 + S(w * 2) * 1.4), 0]); }); });
  });

  // ------------------------------------------------------------------ BASIC - Knock, Knock. knuckles .42, door .92
  F.clip('attack', { length: 1.7, wind: { amp: .5 } }, c => {
    c.pose(0, S0)
      .pose(.26, { hips: { p: [0, -.2, 1.6], r: [5, -6, 0] }, spine: [2, -3, 0], chest: [3, -6, 0], head: [-2, 8, 0], rh: mace([10, 27, -5.4], [.12, .98, .16]), er: [.9, -.3, .3], r: doors(30, 150) }, 'out')
      .pose(.42, { hips: { p: [0, -.8, -1.6], r: [-5, 2, 0] }, spine: [-2, 1, 0], chest: [-3, 3, 0], head: [4, -4, 0], rh: mace([7.4, 25.4, -11.6], [-.08, .5, -.86], [0, -.86, -.5]), r: doors(22, 124) }, 'in')
      .pose(.52, { rh: mace([7.8, 26.6, -10.6], [-.04, .74, -.67], [0, -.67, -.74]), head: [4, -6, -5] }, 'out')
      // listens. nobody
      .pose(.62, { head: [2, -10, -8], hips: { p: [0, -.6, -.6], r: [-1, 0, 0] } }, 'io2')
      .pose(.8, { hips: { p: [0, .8, 2.8], r: [11, -8, 0] }, spine: [4, -4, 0], chest: [7, -8, 0], neck: [0, 6, 0], head: [2, 12, 0], rh: mace([9.6, 34.4, 1.4], [.1, .7, .7], [0, .7, -.7]), er: [.95, 0, -.1], fl: { p: [-1, 1.8, -3], r: [14, 18, 0] }, r: doors(40, 160) }, 'out')
      .pose(.92, { hips: { p: [0, -1.4, -5], r: [-9, 6, 0] }, spine: [-3, 3, 0], chest: [-10, 5, 0], neck: [2, -2, 0], head: [12, -6, 0], rh: mace([5.4, 24, -13.6], [-.08, .22, -.97], [0, -.97, -.22]), er: [.9, -.4, .2], fl: { p: [-1.2, 0, -6], r: [0, 14, 0] }, fr: { p: [1, .4, 1.4], r: [-16, -22, 0] }, r: doors(14, 92) }, 'in')
      .pose(1.04, { hips: { p: [0, -1.7, -5.2], r: [-10, 6, 0] }, rh: mace([5.4, 23.2, -13.8], [-.08, .16, -.98], [0, -.98, -.16]), r: doors(20, 128) }, 'out')
      .pose(1.36, { hips: { p: [0, -.2, -1.6], r: [1, 6, 0] }, spine: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [-3, -2, 0], rh: mace([9.6, 20, -9], [.06, .9, -.42]), fl: { p: [-1, .8, -1.4], r: [4, 20, 0] }, fr: { p: [1, 0, -.6], r: [0, -22, 0] }, r: doors(27, 150) }, 'io2').pose(1.7, S0, 'io2');
    c.layer(rattle(.42, 9, .4)); c.layer(rattle(.94, 20, .7));
  });

  // ------------------------------------------------------------------ ABILITY - Sanctuary. doors shut 1.0, doors fly open 2.36
  F.clip('ability1', { length: 4.2, wind: { amp: .5 } }, c => {
    c.pose(0, S0)
      .pose(.5, { hips: { p: [0, .2, .8], r: [6, 0, 0] }, spine: [2, 0, 0], chest: [4, 0, 0], neck: [2, 0, 0], head: [8, 0, 0], rh: up(1), er: [.8, -.6, .1], lh: { p: [-11.6, 27, -7], f: [-.4, .86, -.3], n: [.3, .1, -.95] }, el: [-.8, -.7, .1], r: doors(44, 154) }, 'io2').pose(.78, { r: doors(47, 160), head: [9, 0, 0] }, 'sine')
      .pose(1, { hips: { p: [0, -4.4, 0], r: [-2, 0, 0] }, spine: [-3, 0, 0], chest: [-2, 0, 0], neck: [-4, 0, 0], head: [-12, 0, 0], rh: up(-1), er: IN, lh: { p: [-3.4, 21, -6.4], f: [.7, .5, -.4], n: [.6, 0, .8] }, el: [-.8, -.7, .3], fr: { p: [0, .2, 2.4], r: [-34, -8, 0] }, fl: { p: [-.4, 0, -1.6], r: [0, 10, 0] }, r: doors(0, 0) }, 'in')
      .pose(1.08, { r: doors(1, 7) }, 'out').pose(1.18, { r: doors(0, 0) }, 'in2').pose(2.02, { r: doors(0, 0), hips: { p: [0, -4.5, 0], r: [-2, 0, 0] } }, 'sine').pose(2.24, { r: doors(2, 10), hips: { p: [0, -5.4, 0], r: [-4, 0, 0] }, rh: up(-1.4), er: IN, lh: { p: [-3.4, 21, -6.4], f: [.7, .5, -.4], n: [.6, 0, .8] }, head: [-12, 0, 0], fr: { p: [0, .2, 2.4], r: [-34, -8, 0] } }, 'io2')
      // sanctuary!
      .pose(2.38, { hips: { p: [0, 1.4, -.6], r: [7, 0, 0] }, spine: [3, 0, 0], chest: [6, 0, 0], neck: [2, 0, 0], head: [8, 0, 0], rh: up(3), er: [.8, -.6, .1], lh: { p: [-13, 29, -5.4], f: [-.6, .78, -.2], n: [.2, .1, -.97] }, el: [-.8, -.7, .1], fr: { p: [1.4, 0, -.6], r: [0, -22, 0] }, fl: { p: [-1.4, 0, .6], r: [0, 22, 0] }, r: doors(56, 150) }, 'in')
      .pose(2.54, { r: doors(48, 128), hips: { p: [0, .4, -.4], r: [6, 0, 0] } }, 'out').pose(3.2, { r: doors(46, 132), hips: { p: [0, .3, -.3], r: [6, 0, 0] }, rh: up(2.4), lh: { p: [-12.8, 28.4, -5.6], f: [-.6, .78, -.2], n: [.2, .1, -.97] } }, 'sine')
      .pose(3.7, { hips: { p: [0, -.8, 0], r: [0, 4, 0] }, spine: [0, 0, 0], chest: [-1, 0, 0], neck: [-1, 0, 0], head: [-5, 0, 0], rh: mace([10, 21, -7], [.08, .98, -.14]), lh: { p: [-7, 20, -8.6], f: [.8, .1, -.5], n: [.5, .1, .86] }, el: [-.9, -.5, .3], r: doors(26, 150) }, 'io2').pose(4.2, S0, 'io2');
    c.layer(rattle(2.42, 16, .8, 20));
    c.layer((t, st) => { const k = sm((t - 1.3) / .7) * (1 - sm((t - 2.3) / .08)); st.add('hips.r', [0, 0, S(t * 62) * 1.1 * k]); st.add('r:wb_r', [0, -Math.abs(S(t * 41)) * 5 * k, 0]); st.add('r:wb_l', [0, Math.abs(S(t * 41 + .6)) * 5 * k, 0]); });
  });

  F.clip('hit', { length: .66, wind: { amp: .4 } }, c => {
    c.pose(0, S0)
      .pose(.09, { hips: { p: [.3, -.8, 2.2], r: [8, 4, 5] }, spine: [3, 0, 2], chest: [4, 2, 2], neck: [2, 0, 2], head: [6, 6, 8], rh: mace([11, 20, -5.4], [.3, .95, .06]), lh: { p: [-7, 20.6, -8], f: [.7, .2, -.6], n: [.6, .1, .8] }, r: doors(10, 74) }, 'out')
      .pose(.28, { hips: { p: [0, -1.2, .4], r: [-3, 7, -2] }, spine: [-2, 0, -1], chest: [-3, -2, -1], head: [-5, -4, -4], r: doors(30, 156) }, 'io2').pose(.66, S0, 'io2');
    c.layer(rattle(.1, 14, .5, 26));
  });

  // ------------------------------------------------------------------ DEATH. He shuts himself in. It does not help. holds
  F.clip('death', { length: 4, hold: true, wind: { amp: .15 } }, c => {
    c.pose(0, S0)
      .pose(.12, { hips: { p: [.3, -.8, 2.4], r: [9, 4, 6] }, spine: [4, 0, 2], chest: [5, 2, 2], neck: [2, 0, 2], head: [8, 6, 9], rh: mace([11, 21, -5], [.34, .93, .1]), r: doors(8, 70) }, 'out')
      .pose(.5, { hips: { p: [-.3, -1, .4], r: [-3, 6, -5] }, spine: [-2, 0, -2], chest: [-3, 0, -2], head: [-6, -10, -6], r: doors(34, 158), fl: { p: [-1.6, 0, -1.4], r: [0, 24, 0] } }, 'io2')
      // looks one way, looks the other, and pulls the doors to
      .pose(.8, { head: [-4, 26, 0], rh: up(-1), er: IN, r: doors(30, 140) }, 'io2').pose(1.12, { hips: { p: [0, -1.4, 0], r: [-1, 0, 0] }, spine: [-1, 0, 0], chest: [-1, 0, 0], neck: [-3, 0, 0], head: [-10, 0, 0], lh: { p: [-3.4, 21, -6.4], f: [.7, .5, -.4], n: [.6, 0, .8] }, fr: { p: [.4, 0, 0], r: [0, -10, 0] }, fl: { p: [-.4, 0, 0], r: [0, 10, 0] }, r: doors(0, 0) }, 'in')
      .pose(1.2, { r: doors(1, 6) }, 'out').pose(1.3, { r: doors(0, 0) }, 'in2').pose(2.34, { r: doors(0, 0), rh: up(-1), er: IN, fr: { p: [.4, 0, 0], r: [0, -10, 0] }, fl: { p: [-.4, 0, 0], r: [0, 10, 0] } }, 'linear')
      .pose(2.8, { r: doors(3, 34, 2, 22), rh: mace([7.4, 33, -1.6], [.14, .96, .26], [0, .26, -.96]) }, 'out').pose(3.02, { r: doors(0, 0), fr: { p: [.8, 3.4, -5.4], r: [16, -16, 0] }, fl: { p: [-.8, .4, 0], r: [-20, 14, 0] } }, 'in2').pose(3.12, { r: doors(0, 9, 0, 3) }, 'out').pose(3.24, { r: doors(0, 3, 0, 0) }, 'in2')
      // one foot, last word
      .pose(3.5, { fr: { p: [.8, 2.6, -4.4], r: [6, -16, 0] } }, 'io2').pose(3.66, { fr: { p: [1, 1, -1.6], r: [-26, -20, 0] } }, 'in2').pose(4, { r: doors(0, 3, 0, 0) }, 'linear');
    const lean = track([[0, 0], [1.3, 0], [1.55, 4], [1.85, -5], [2.12, 6], [2.34, 2], [2.5, 0], [4, 0]]), back = track([[0, 0], [2.06, 0], [2.3, -3], [2.44, 6], [2.78, 90], [2.88, 86.4], [2.98, 90], [4, 90]]);
    c.layer(F.topple(t => back(t), [1, 0, 0], [0, 0, 7.2])); c.layer(F.spin([[1.3, 0], [1.55, -10], [1.85, -34], [2.2, -52], [4, -52]])); /* turns as he totters, so that you can look in through the window afterwards */ c.layer((t, st) => st.add('hips.r', [0, 0, lean(t)]));
  });

  // ------------------------------------------------------------------ VICTORY. the doors applaud. holds
  F.clip('victory', { length: 3.4, hold: true, wind: { amp: .6 } }, c => {
    const wide = doors(40, 140), clap = doors(30, 50);
    c.pose(0, S0)
      .pose(.3, { hips: { p: [0, -1.8, .4], r: [-4, 4, 0] }, spine: [-2, 0, 0], chest: [-3, 0, 0], head: [-4, 0, 0], rh: mace([10, 17, -7], [.08, .97, -.22]), r: doors(16, 110) }, 'io2')
      .pose(.52, { hips: { p: [0, 1.6, -.4], r: [6, 4, 0] }, spine: [2, 0, 0], chest: [5, 0, 0], neck: [2, 0, 0], head: [7, -4, 3], rh: up(4), er: [.8, -.6, .1], lh: { p: [-12.4, 29, -5.6], f: [-.6, .78, -.2], n: [.2, .1, -.97] }, el: [-.8, -.7, .1], r: wide }, 'out')
      .pose(.86, { r: clap, hips: { p: [0, -.8, 0], r: [2, 4, 0] } }, 'in2').pose(1.06, { r: wide }, 'out').pose(1.3, { r: clap }, 'in2').pose(1.5, { r: wide, hips: { p: [0, .4, 0], r: [4, 4, 0] } }, 'out').pose(1.74, { r: clap, hips: { p: [0, -.8, 0], r: [2, 4, 0] } }, 'in2').pose(1.98, { r: doors(44, 146), hips: { p: [0, .2, 0], r: [4, 6, 0] } }, 'out')
      // laughs until everything jingles
      .pose(2.3, { lh: { p: [-5, 18.8, -9], f: [.86, -.1, -.4], n: [.4, .1, .9] }, el: [-.9, -.5, .3], rh: mace([10.8, 29, -5], [.16, .98, -.04]), chest: [7, 0, 0], head: [10, -4, 5], r: doors(38, 138) }, 'io2').pose(3.4, { r: doors(38, 140), chest: [6, 0, 0], head: [8, -4, 5] }, 'sine');
    c.layer((t, st) => { const k = sm((t - 2.1) / .2) * (1 - sm((t - 2.9) / .4)); st.add('hips.p', [0, Math.abs(S(t * 15)) * .7 * k, 0]); st.add('chest', [S(t * 30) * 1.6 * k, 0, 0]); st.add('head', [S(t * 30 + 1) * 3 * k, 0, 0]); });
  });
})();
