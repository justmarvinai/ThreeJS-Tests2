/*
 * CRISPIN - animation set. -Z is forward, +X is his right hand. Lean forward = negative X rotation. Knees bend backwards (kr/kl near 180).
 * open(k) spreads the wing cases and lets the soft wings out, buzz() makes them sing, as crickets do.
 */
(function () {
  const F = Forge, S = Math.sin, C = Math.cos, PI = Math.PI, O = .001, { mix, smooth: sm, track } = F;
  const open = (k, up = 0) => ({ case_r: [up, 0, 34 * k], case_l: [up, 0, -34 * k], under_r: [-up * .4, 0, 20 * k], under_l: [-up * .4, 0, -20 * k] });
  const bow = (p, d, e = [0, -d[2], d[1]]) => ({ p, d, e });
  // strings to the viewer, scroll up / tucked under the chin
  const carry = { p: [-9.6, 23.4, -5.6], f: [-.1, .1, -1], n: [.98, .16, -.08] }, play = (y = 0) => ({ p: [-9.8, 30 + y, -13.2], f: [.32, .94, .02], n: [-.84, .3, .46] }), PD = [-.76, .46, .46], PE = [-.36, -.88, -.3], string = (y = 0) => bow([1.6, 28.4 + y, -12.4], PD, PE);
  const S0 = {
    hips: { p: [0, .6, 0], r: [3, 16, 0] }, spine: [2, -4, 0], chest: [4, -6, 0], neck: [-1, -2, 0], head: [-5, -5, 3],
    fr: { p: [.4, 0, 2.4], r: [0, -26, 0] }, fl: { p: [-.2, 0, -2.6], r: [0, 6, 0] }, kr: 154, kl: 154,
    rh: bow([11.4, 19.6, -4.4], [.5, -.72, -.48]), er: [.9, -.4, .5], rw: 0, lh: carry, el: [-.8, -.6, .5], lw: 0, lg: 0,
    r: open(0), p: { fly: [0, 0, 0] }, s: { fly: [1, 1, 1] },
  };
  const hero = o => mix(S0, o);
  const buzz = k => (t, st) => { const a = k(t); if (a <= 0) return; ['r', 'l'].forEach((s, i) => { const g = i ? -1 : 1; st.add('r:case_' + s, [0, 0, g * S(t * 60 + i) * 4 * a]); st.add('r:under_' + s, [S(t * 74) * 5 * a, 0, g * S(t * 66 + 1) * 8 * a]); }); };
  const flutter = (L, n = 7) => (t, st) => { const w = t / L * 2 * PI * n; st.add('p:fly', [S(w) * .3, Math.abs(S(w * .5 * 2)) * .35, 0]); };

  F.clip('idle', { length: 5.2, loop: true, wind: { amp: .7 } }, c => {
    c.pose(0, S0).pose(1, S0)
      // hears a wrong note somewhere in the world
      .pose(1.22, { head: [2, -26, -9], neck: [0, -8, 0], chest: [2, -10, 0] }, 'io2').pose(1.9, { head: [2, -28, -10] }, 'sine')
      // shows how it should have gone: two flicks of the bow
      .pose(2.2, { head: [-6, 6, 6], neck: [0, 2, 0], chest: [4, -2, 0], rh: bow([10.6, 25, -7], [.2, .86, -.46]) }, 'io2').pose(2.4, { rh: bow([9.4, 23.6, -9.4], [-.24, .5, -.83]) }, 'in2').pose(2.56, { rh: bow([11, 25.6, -7.4], [.34, .84, -.42]) }, 'io2').pose(2.78, { rh: bow([10.4, 23, -9], [.3, .4, -.86]), head: [-8, 2, 5] }, 'in2')
      .pose(3.3, { rh: bow([11.6, 20.4, -4.8], [.52, -.6, -.6]), head: [-4, -6, 2] }, 'io2').pose(5.2, S0, 'sine');
    c.layer(F.breathe(5.2, .7)); c.layer(flutter(5.2, 9));
    // the foot keeps time, always
    c.layer((t, st) => { const u = t / 5.2 * 8 % 1, k = Math.max(0, S(u * PI)); st.add('fl.r', [k * 13, 0, 0]); st.add('hips.p', [0, -S(u * 2 * PI) * .12, 0]); });
  });
  // a promenade: the knee comes up, waits for the beat, and only then goes down
  F.clip('walk', { length: 1.04, loop: true, wind: { amp: .8, dir: [0, 0, 40] } }, c => {
    c.pose(0, hero({ hips: { p: [0, 1.4, 0], r: [4, 0, 0] }, spine: [2, 0, 0], chest: [5, 0, 0], neck: [-1, 0, 0], head: [-7, 0, 0], fr: { p: [0, 0, 0], r: [0, -6, 0] }, fl: { p: [0, 0, 0], r: [0, 6, 0] }, rh: bow([11, 20.8, -5], [.42, -.66, -.62]) }));
    c.layer(F.gait(1.04, { duty: .56, stride: 4.6, lift: 6.4, roll: .7, width: -.8, shift: 0, sway: 0, lat: .6, bobY: 1.3, bobPh: .9, hipYaw: 9, hipRoll: 3.4, nod: 2, arm: 1.6, swordArm: 1.4 })); c.layer((t, st) => { const w = t / 1.04 * 2 * PI; st.add('chest', [S(w * 2) * 1.6, 0, S(w) * 3]); st.add('head', [-S(w * 2 - .5) * 3, 0, -S(w) * 4]); }); c.layer(flutter(1.04, 2));
  });
  // he does not run. he leaps, both legs at once
  F.clip('run', { length: .84, loop: true, wind: { amp: 1, dir: [0, 4, 150] } }, c => {
    const a = { spine: [-6, 0, 0], chest: [-6, 0, 0], neck: [4, 0, 0], head: [10, 0, 0], rh: bow([8.4, 19, 1.6], [.24, .1, .96], [0, 1, -.1]), er: [.8, -.2, .8] };
    c.pose(0, hero(Object.assign({}, a, { hips: { p: [0, -4.6, 1], r: [-16, 0, 0] }, fr: { p: [0, 0, 0], r: [0, -6, 0] }, fl: { p: [0, 0, 0], r: [0, 6, 0] }, r: open(.05) })))
      .pose(.16, { hips: { p: [0, 8, -1.4], r: [-34, 0, 0] }, fr: { p: [0, 1.4, 5], r: [-48, -6, 0] }, fl: { p: [0, 1, 4], r: [-48, 6, 0] }, r: open(.5, 20), head: [24, 0, 0] }, 'out')
      .pose(.42, { hips: { p: [0, 14.6, -1], r: [-24, 0, 0] }, fr: { p: [0, 13.4, 9], r: [-60, -6, 0] }, fl: { p: [0, 13, 7.4], r: [-60, 6, 0] }, r: open(1, 26), head: [18, 0, 0] }, 'out2')
      .pose(.66, { hips: { p: [0, 7.4, .4], r: [-6, 0, 0] }, fr: { p: [0, 4.6, -6], r: [14, -6, 0] }, fl: { p: [0, 4, -5], r: [14, 6, 0] }, r: open(.8, 10), head: [6, 0, 0] }, 'in2').pose(.76, { hips: { p: [0, -1, 1], r: [-6, 0, 0] }, fr: { p: [0, 0, -1.6], r: [0, -6, 0] }, fl: { p: [0, 0, -1], r: [0, 6, 0] }, r: open(.3) }, 'linear')
      .pose(.84, hero(Object.assign({}, a, { hips: { p: [0, -4.6, 1], r: [-16, 0, 0] }, fr: { p: [0, 0, 0], r: [0, -6, 0] }, fl: { p: [0, 0, 0], r: [0, 6, 0] }, r: open(.05) })), 'out');
    c.layer(buzz(t => S(Math.min(1, Math.max(0, (t - .1) / .6)) * PI)));
  });

  // ------------------------------------------------------------------ BASIC - Sharp Note. salute .2, lunge, impact .52
  F.clip('attack', { length: 1.36, wind: { amp: .6 } }, c => {
    c.pose(0, S0)
      .pose(.2, { hips: { p: [0, 1.6, 1.6], r: [6, 0, 0] }, spine: [2, 0, 0], chest: [4, -8, 0], head: [-4, 6, 0], rh: bow([5, 28, -7.6], [0, .98, -.18]), er: [.9, -.3, 0], lh: { p: [-10.6, 24.6, 2], f: [-.6, .2, -.6], n: [.7, .2, -.6] } }, 'out')
      .pose(.38, { hips: { p: [.4, -3.4, 5], r: [2, -30, 0] }, spine: [0, -6, 0], chest: [2, -12, 0], neck: [0, 14, 0], head: [-2, 28, 0], rw: 1, rh: bow([9.6, 25, 5], [-.12, .06, -.99]), er: [.7, -.2, .8], lh: { p: [-9, 26, -7.6], f: [-.3, .6, -.7], n: [.9, .3, -.1] }, fr: { p: [.8, 0, 4.4], r: [0, -40, 0] } }, 'io2')
      .pose(.52, { hips: { p: [0, -5.8, -9.4], r: [-10, 24, 0] }, spine: [-4, 6, 0], chest: [-3, 14, 0], neck: [0, -10, 0], head: [4, -24, 0], rw: 1, rh: bow([2.8, 23.8, -27], [-.03, .02, -1]), er: [.8, -.6, 0], lh: { p: [-11.6, 31, 7], f: [-.4, .9, .1], n: [.6, .2, -.76] }, fl: { p: [-.4, 0, -13.4], r: [0, 4, 0] }, fr: { p: [1, .5, 6], r: [-24, -44, 0] }, r: open(.35) }, 'in')
      .pose(.64, { hips: { p: [0, -6.2, -10], r: [-11, 24, 0] }, rh: bow([2.8, 23.4, -27.8], [-.03, .04, -1]) }, 'out').pose(.76, { rw: 1, rh: bow([3, 24, -26.6], [.02, .1, -.99]) }, 'io2')
      .pose(1, { rw: 0, hips: { p: [0, 2.6, -2.4], r: [6, 14, 0] }, spine: [2, 0, 0], chest: [4, -4, 0], neck: [0, 0, 0], head: [-6, -4, 5], rh: bow([8.6, 27, -7.6], [.1, .96, -.26]), lh: carry, fl: { p: [-.2, 2, -4], r: [6, 6, 0] }, fr: { p: [.4, 0, 2.4], r: [0, -26, 0] }, r: open(0) }, 'io2')
      .pose(1.36, S0, 'io2');
    c.layer(buzz(t => sm((t - .46) / .06) * (1 - sm((t - .66) / .2)) * .8));
  });

  // ------------------------------------------------------------------ ABILITY - Lullaby. fiddle up .55, strokes at .8 1.45 2.1, long note 2.75-3.5, a whisper of a bow
  const T0 = .8, SL = .65, reach = track([[0, 0], [.66, 0], [.8, -1], [1.4, 1], [2.05, -1], [2.7, 1], [2.86, 1], [3.5, -1.15], [4.4, 0]]);
  F.clip('ability1', { length: 4.4, wind: { amp: .7 } }, c => {
    const B0 = string();
    c.pose(0, S0)
      .pose(.3, { hips: { p: [0, -1.4, .6], r: [-3, 8, 0] }, spine: [-1, 0, 0], chest: [-2, 0, 0], head: [-4, 0, 0], lh: { p: [-9, 24, -9], f: [-.1, .7, -.7], n: [.9, .1, -.3] }, rh: bow([12, 26, -5], [.3, .9, -.3]) }, 'io2')
      .pose(.62, { hips: { p: [0, 1.4, 0], r: [4, -6, 0] }, spine: [2, 0, 0], chest: [4, -4, 0], neck: [-3, 6, 3], head: [-7, 14, 9], lh: play(), el: [-.6, -.9, .2], rh: B0, er: [.8, -.5, -.2], fr: { p: [.6, 0, 1], r: [0, -20, 0] }, fl: { p: [-.6, 0, -1], r: [0, 14, 0] }, r: open(.6, 8) }, 'io2')
      .pose(1.1, { hips: { p: [.4, .4, 0], r: [3, -8, 3] }, head: [-9, 14, 11] }, 'sine').pose(1.76, { hips: { p: [-.4, 1, 0], r: [4, -2, -3] }, head: [-6, 12, 6] }, 'sine').pose(2.4, { hips: { p: [.4, .2, 0], r: [3, -8, 3] }, head: [-10, 14, 12], r: open(.8, 10) }, 'sine')
      // the long note: up on his toes, everything open
      .pose(2.9, { hips: { p: [0, 4.4, 0], r: [9, -4, 0] }, spine: [4, 0, 0], chest: [8, -4, 0], neck: [0, 4, 2], head: [2, 10, 6], lh: play(1), rh: string(1), er: [.8, -.5, -.2], r: open(1.25, 16) }, 'io2').pose(3.48, { hips: { p: [0, 4.6, 0], r: [10, -4, 0] }, lh: play(1), rh: string(1), er: [.8, -.5, -.2], el: [-.6, -.9, .2], r: open(1.3, 18) }, 'sine')
      .pose(3.7, { hips: { p: [0, -1.6, 0], r: [-8, 6, 0] }, spine: [-6, 0, 0], chest: [-10, 0, 0], neck: [-6, 0, 0], head: [-10, 0, 4], lh: { p: [-9.4, 24.4, -7], f: [-.1, .3, -.9], n: [.96, .16, -.08] }, el: [-.8, -.6, .5], rh: bow([12.6, 21, -2], [.7, -.5, -.3]), er: [.9, -.4, .5], r: open(.2) }, 'io2').pose(3.96, { head: [-12, 0, 5] }, 'sine')
      .pose(4.4, S0, 'io2');
    // the bow stays on the string: it only slides along itself
    c.layer((t, st) => { const k = sm((t - .6) / .16) * (1 - sm((t - 3.5) / .12)); if (k <= 0) return; const r = reach(t); st.add('rh.p', PD.map(v => v * -r * 4.6 * k)); st.add('chest', [0, r * 3 * k, 0]); });
    c.layer(buzz(t => sm((t - .7) / .2) * (1 - sm((t - 3.46) / .14)) * (t > 2.8 ? 1.2 : .6)));
    // the firefly conducts
    c.layer((t, st) => { const k = sm((t - .6) / .5) * (1 - sm((t - 3.6) / .6)), w = (t - T0) / SL * PI; if (k <= 0) return; st.add('p:fly', [S(w) * 7 * k, 0, (-5 - Math.abs(C(w)) * 5) * k]); });
  });

  F.clip('hit', { length: .6, wind: { amp: .4 } }, c => {
    c.pose(0, S0)
      .pose(.08, { hips: { p: [.4, 1.2, 3.6], r: [16, 4, 6] }, spine: [7, 0, 4], chest: [9, 0, 5], neck: [2, 0, 2], head: [10, 8, 12], rh: bow([12.6, 23, -1], [.7, .5, -.4]), lh: { p: [-11, 25.6, -4], f: [-.3, .2, -.94], n: [.94, .2, -.2] }, r: open(.6, 10) }, 'out')
      .pose(.24, { hips: { p: [0, -2.6, .8], r: [-6, 14, -2] }, spine: [-3, 0, -2], chest: [-4, -4, -2], head: [-8, -8, -6], r: open(.1) }, 'io2').pose(.6, S0, 'io2');
  });

  // ------------------------------------------------------------------ DEATH. One string goes. He folds up around the fiddle, and plays what is left. holds
  F.clip('death', { length: 4, hold: true, wind: { amp: .15 } }, c => {
    c.pose(0, S0)
      .pose(.12, { hips: { p: [.4, 1.4, 3.8], r: [17, 4, 6] }, spine: [8, 0, 4], chest: [10, 0, 5], neck: [2, 0, 2], head: [12, 8, 12], rh: bow([13, 24, 0], [.75, .5, -.3]), lh: { p: [-11, 26, -4], f: [-.3, .2, -.94], n: [.94, .2, -.2] }, r: open(.9, 14) }, 'out')
      .pose(.6, { hips: { p: [-.4, -2, .4], r: [-4, 10, -5] }, spine: [-4, 0, 3], chest: [-6, 0, 3], head: [-8, -6, 4], r: open(.2), rh: bow([12, 20.6, -4], [.5, -.6, -.6]), fl: { p: [-.8, 0, -4], r: [0, 8, 0] } }, 'io2')
      .pose(1, { hips: { p: [0, -4, 2], r: [4, 8, 4] }, head: [4, 0, -6], spine: [-2, 0, -3] }, 'sine')
      // legs fold away under him, knees end up beside his shoulders
      .pose(1.44, { hips: { p: [0, -12, 3], r: [2, 8, 0] }, spine: [-5, 0, 0], chest: [-8, 0, 0], neck: [-2, 0, 0], head: [-6, 0, 0], fr: { p: [2.6, 0, -3], r: [0, -24, 0] }, fl: { p: [-2.6, 0, -4], r: [0, 24, 0] }, kr: 150, kl: 150, r: open(.7, 34), rh: bow([12, 18, -5], [.5, -.2, -.84]) }, 'in').pose(1.56, { hips: { p: [0, -11.4, 3], r: [0, 8, 0] } }, 'out')
      .pose(2, { hips: { p: [0, -12, 3], r: [0, 8, 0] }, spine: [-7, 0, 0], chest: [-9, 0, 0], neck: [-6, 6, 3], head: [-10, 12, 12], lh: play(), el: [-.7, -.8, .2], rh: string(), er: [.8, -.5, -.2], r: open(.4, 30) }, 'io2')
      .pose(2.7, { lh: play(), rh: bow([5.4, 26, -14.6], PD, PE), head: [-12, 13, 14] }, 'io')
      .pose(3.1, { spine: [-13, 0, 0], chest: [-19, 0, -2], neck: [-12, 4, 4], head: [-20, 10, 16], lh: { p: [-5, 24, -9.6], f: [.2, .5, -.8], n: [.9, -.3, .1] }, rh: bow([10.4, 18, -7], [.6, -.44, -.66]), r: open(.3, 26) }, 'io2')
      .pose(4, { spine: [-14, 0, 0], chest: [-21, 0, -2], head: [-23, 10, 18], rh: bow([10.6, 17, -6.8], [.68, -.42, -.6]), r: open(.24, 24) }, 'sine');
    c.layer((t, st) => { const k = sm((t - 2.8) / 1.1); ['r', 'l'].forEach((s, i) => { st.add('r:ant1_' + s, [-24 * k, 0, (i ? 1 : -1) * 12 * k]); st.add('r:ant2_' + s, [-34 * k, 0, (i ? 1 : -1) * 10 * k]); st.add('r:ant3_' + s, [-30 * k, 0, 0]); }); });
  });

  // ------------------------------------------------------------------ VICTORY. somersault, landing, flourish, a very deep bow. holds
  F.clip('victory', { length: 3.4, hold: true, wind: { amp: .8 } }, c => {
    c.pose(0, S0)
      .pose(.26, { hips: { p: [0, -6, .6], r: [-14, 4, 0] }, spine: [-4, 0, 0], chest: [-5, 0, 0], head: [6, 0, 0], fr: { p: [0, 0, 0], r: [0, -10, 0] }, fl: { p: [0, 0, 0], r: [0, 10, 0] }, rh: bow([10, 18, 0], [.5, -.4, .6]) }, 'io2')
      .pose(.42, { hips: { p: [0, 12, 0], r: [6, 0, 0] }, fr: { p: [0, 7, 2], r: [-50, -6, 0] }, fl: { p: [0, 7, 2], r: [-50, 6, 0] }, r: open(1, 20), rh: bow([12, 28, 0], [.6, .7, 0]) }, 'out').pose(.72, { hips: { p: [0, 21, 0], r: [0, 0, 0] }, fr: { p: [1, 24, 1], r: [-20, -6, 0] }, fl: { p: [-1, 24, 1], r: [-20, 6, 0] }, r: open(1.2, 24) }, 'out2')
      .pose(1.02, { hips: { p: [0, 6, 0], r: [0, 0, 0] }, fr: { p: [1, 5, 0], r: [10, -10, 0] }, fl: { p: [-1, 5, 0], r: [10, 10, 0] } }, 'in2').pose(1.12, { hips: { p: [0, -6.4, 0], r: [-8, 0, 0] }, fr: { p: [1, 0, 0], r: [0, -16, 0] }, fl: { p: [-1, 0, 0], r: [0, 16, 0] }, r: open(.4) }, 'linear')
      .pose(1.5, { hips: { p: [0, 2, 0], r: [8, 8, 0] }, spine: [3, 0, 0], chest: [6, 0, 0], head: [2, 0, 4], rh: bow([11.6, 36, -4], [.4, .9, -.1]), r: open(.1) }, 'io2')
      .pose(1.9, { rh: bow([12, 34, -4], [.5, .86, -.1]) }, 'sine')
      .pose(2.4, { hips: { p: [0, -1.4, 2], r: [-22, 12, 0] }, spine: [-14, 0, 0], chest: [-20, 0, 0], neck: [-6, 0, 0], head: [-14, -4, 0], fl: { p: [-.4, 0, -7], r: [8, 10, 0] }, fr: { p: [.8, 0, 2.4], r: [0, -30, 0] }, rh: bow([14.6, 25, 0], [.88, .2, .42]), lh: { p: [-10.4, 25, -4], f: [-.4, .1, -.9], n: [.9, .2, -.3] }, r: open(.5, 20) }, 'io2')
      .pose(3.4, { chest: [-21, 0, 0], head: [-16, -4, 3], rh: bow([14.8, 25.4, .4], [.88, .24, .4]) }, 'sine');
    c.layer(F.topple([[.44, 0], [1.02, 360]], [1, 0, 0], [0, 40, 0])); c.layer(buzz(t => sm((t - .4) / .1) * (1 - sm((t - 1) / .1))));
  });
})();
