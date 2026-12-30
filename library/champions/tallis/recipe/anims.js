/*
 * TALLIS - animation set. -Z is forward, +X is her right hand. Lean forward = negative X rotation.
 * `burn(k)` keeps the flame on top of the candle while the upper part is burnt down to k (1 = full length).
 */
(function () {
  const F = Forge, S = Math.sin, C = Math.cos, PI = Math.PI, D = PI / 180, O = .001, N = 6, { mix, smooth: sm, track } = F;
  const none = {}; for (let i = 0; i < N; i++) { none['votive_' + i] = [O, O, O]; none['vflame_' + i] = [O, O, O]; } none.pool = [O, O, O]; none.taper = [O, O, O];
  const staff = (x = 12, z = -3.4, y = 0) => ({ p: [x, 18.8 + y, z], d: [.05, .99, -.02], e: [.85, 0, -.52] });
  const S0 = {
    hips: { p: [0, -.3, 0], r: [1, 10, 0] }, spine: [0, -2, 0], chest: [-1, -3, 0], neck: [0, -2, 0], head: [0, -4, 0],
    fr: { p: [.2, 0, .6], r: [0, -16, 0] }, fl: { p: [-.2, 0, -.6], r: [0, 14, 0] }, kr: 0, kl: 0,
    rh: staff(), er: [.85, -.5, .3], rw: 1, lh: { p: [-5.4, 19.4, -6.6], f: [.8, .35, -.4], n: [0, .4, .9] }, el: [-.9, -.4, .3], lw: 0, lg: 0,
    r: { flame: [0, 0, 0] }, p: { flame: [0, 0, 0] }, s: Object.assign({ stub: [1, 1, 1], flame: [1, 1, 1] }, none),
  };
  const hero = o => mix(S0, o);
  const burn = f => (t, st) => { const k = f(t); st.set('s:stub', [1 + (1 - k) * .06, k, 1 + (1 - k) * .06]); st.set('p:flame', [0, -(1 - k) * 5.4, 0]); };
  // never quite the same twice; k = how much, lean = how far the wind pushes it back
  const flick = (L, k = 1) => (t, st) => { const w = t / L * 2 * PI, n = Math.max(1, Math.round(L * 1.4)), s = st.get('s:flame', [1, 1, 1]), a = S(w * n * 3) * .06 + S(w * n * 5 + 1) * .05; st.set('s:flame', [s[0] * (1 - a * .6 * k), s[1] * (1 + a * 1.8 * k), s[2] * (1 - a * .6 * k)]); st.add('r:flame', [S(w * n * 2) * 3 * k, 0, S(w * n * 3 + 2) * 4 * k]); st.add('r:flame2', [S(w * n * 3 + 1) * 5 * k, 0, S(w * n * 2 + 4) * 7 * k]); };
  const tip = [0, 1, 2]; void tip;

  F.clip('idle', { length: 4.8, loop: true, wind: { amp: .8 } }, c => {
    c.pose(0, S0).pose(1.5, S0)
      // a draught. she has a routine for this
      .pose(1.74, { r: { flame: [8, 0, 40] }, s: { flame: [.86, .74, .86] }, head: [-2, -10, 4], hips: { p: [.3, -.5, 0], r: [1, 8, 1] } }, 'out').pose(1.98, { lh: { p: [-8, 35.4, -5.6], f: [.3, .92, .1], n: [.9, -.2, .1] }, el: [-.95, -.1, .1], r: { flame: [4, 0, 26] }, head: [3, -14, -3] }, 'io2')
      .pose(2.3, { r: { flame: [0, 0, 4] }, s: { flame: [1.05, 1.1, 1.05] }, lh: { p: [-7, 37, -5], f: [.35, .93, .1], n: [.9, -.2, .1] }, head: [4, -12, -5] }, 'io2').pose(3.2, { head: [4, -11, -5], s: { flame: [1, 1, 1] }, r: { flame: [0, 0, 0] } }, 'sine')
      .pose(3.7, { lh: { p: [-7, 22, -8], f: [.6, .6, -.5], n: [.3, .2, .9] }, head: [-3, 0, 3], el: [-.9, -.4, .3] }, 'io2').pose(4.8, S0, 'io2');
    c.layer(F.breathe(4.8, .6)); c.layer((t, st) => { const w = t / 4.8 * 2 * PI; st.add('spine', [0, 0, S(w) * 1.4]); st.add('chest', [0, 0, S(w - .5) * 1.6]); st.add('head', [0, 0, S(w - 1) * 2]); }); c.layer(flick(4.8));
  });
  F.clip('walk', { length: .96, loop: true, wind: { amp: .8, dir: [0, 0, 34] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -.3, 0], r: [-3, 0, 0] }, spine: [-1, 0, 0], chest: [-1, 0, 0], neck: [1, 0, 0], head: [2, 0, 0], rh: { p: [11, 20.4, -5], d: [.08, .98, -.16], e: [.82, -.14, -.55] }, rw: 0, lh: { p: [-8.4, 23.6, -7.4], f: [.3, .5, -.8], n: [.7, .5, .5] }, r: { flame: [16, 0, 0] } }));
    c.layer(F.gait(.96, { duty: .6, stride: 3, lift: 1.4, roll: .6, width: -.4, shift: 0, sway: 0, lat: .5, bobY: .4, bobPh: .5, hipYaw: 6, hipRoll: 3, nod: 1, arm: 1.4, swordArm: .3 })); c.layer((t, st) => { const w = t / .96 * 2 * PI; st.add('r:flame', [0, 0, S(w + .4) * 8]); st.add('head', [0, 0, S(w + .3) * 2.6]); }); c.layer(flick(.96, .7));
  });
  F.clip('run', { length: .5, loop: true, wind: { amp: 1, dir: [0, 6, 120] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -.6, .4], r: [-15, 0, 0] }, spine: [-5, 0, 0], chest: [-4, 0, 0], neck: [7, 0, 0], head: [14, 0, 0], rh: { p: [9.6, 19.6, -5.6], d: [.16, .42, -.89], e: [-.1, .9, .4] }, rw: 0, lh: { p: [-8.4, 26, -8], f: [.35, .7, -.6], n: [.7, .3, .6] }, r: { flame: [46, 0, 0] }, s: { flame: [.92, 1.12, .92] } }));
    c.layer(F.gait(.5, { duty: .42, stride: 4.4, lift: 2.6, roll: .9, width: -.5, shift: 0, sway: 0, lat: .4, bobY: .8, bobPh: 1.5, hipYaw: 9, hipRoll: 3, nod: 1.8, arm: 1.6, swordArm: .6 })); c.layer((t, st) => { const w = t / .5 * 2 * PI; st.add('r:flame', [S(w * 2) * 8, 0, S(w) * 10]); st.add('r:flame2', [16 + S(w * 2 + 1) * 10, 0, S(w + 1) * 12]); }); c.layer(flick(.5, .6));
  });

  // ------------------------------------------------------------------ BASIC - Snuffed. The bell comes down from above, and stays there a moment. impact .52
  F.clip('attack', { length: 1.4, wind: { amp: .6 } }, c => {
    c.pose(0, S0)
      .pose(.28, { rw: 0, lg: 1, hips: { p: [.2, .2, 2], r: [4, -14, 0] }, spine: [2, -3, 0], chest: [4, -5, 0], neck: [0, 6, 0], head: [2, 12, 0], rh: { p: [7.2, 26.4, -7.6], d: [.22, .95, -.18], e: [-.05, -.18, -.98] }, er: [.9, -.3, .3], el: [-.7, -.7, .1], fl: { p: [-.3, 1.4, -2.4], r: [8, 8, 0] } }, 'out')
      .pose(.4, { hips: { p: [.2, .6, 2.4], r: [6, -16, 0] }, rh: { p: [7.4, 28, -7], d: [.24, .96, -.06], e: [-.05, -.06, -.99] }, chest: [6, -6, 0] }, 'sine')
      .pose(.52, { hips: { p: [-.2, -1.2, -3.6], r: [-13, 6, 0] }, spine: [-6, 2, 0], chest: [-7, 3, 0], neck: [5, -2, 0], head: [14, -6, 0], rh: { p: [2.6, 24.6, -11.6], d: [-.05, .52, -.85], e: [0, -.85, -.52] }, fl: { p: [-.4, 0, -5.4], r: [0, 6, 0] }, fr: { p: [.3, .6, 1], r: [-14, -16, 0] }, r: { flame: [-24, 0, 0] } }, 'in')
      .pose(.6, { rh: { p: [2.6, 22.8, -11.6], d: [-.05, .44, -.9], e: [0, -.9, -.44] }, hips: { p: [-.2, -1.8, -3.9], r: [-15, 6, 0] }, r: { flame: [12, 0, 0] } }, 'out')
      // twist, to be sure
      .pose(.76, { rh: { p: [2.7, 23, -11.4], d: [.02, .45, -.89], e: [.2, -.88, -.44] }, head: [14, -8, 5] }, 'io2').pose(.92, { rh: { p: [2.6, 23, -11.4], d: [-.08, .45, -.89], e: [-.2, -.88, -.44] }, head: [13, -8, 6], r: { flame: [0, 0, 0] } }, 'io2')
      .pose(1.14, { lg: 0, hips: { p: [0, -.6, -1.6], r: [-4, 8, 0] }, spine: [-2, 0, 0], chest: [-2, 0, 0], neck: [1, 0, 0], head: [4, -4, 2], rh: { p: [10.6, 20.6, -7], d: [.05, .95, -.3], e: [.6, -.28, -.74] }, el: [-.9, -.4, .3], fl: { p: [-.3, 1, -2.8], r: [6, 10, 0] }, fr: { p: [.2, 0, .6], r: [0, -16, 0] } }, 'io2')
      .pose(1.4, S0, 'io2');
    c.layer(flick(1.4, .7));
  });

  // ------------------------------------------------------------------ ABILITY - Burn Brighter. lights the taper .62, one turn past six candles 1.0-2.0, flare 2.42, new length pops up 3.3
  const turn = track([[.92, 0], [2.02, 360]]), when = i => { const a = (i + .5) / N * 360; for (let t = .92; t < 2.02; t += .005) if (turn(t) >= a) return t; return 2; };
  F.tallisLight = Array.from({ length: N }, (_, i) => +when(i).toFixed(3));
  const flare = track([[0, 0], [2.28, 0], [2.42, 1], [2.9, .86], [3.16, 0], [3.8, 0]]);
  F.clip('ability1', { length: 3.8, wind: { amp: .9 } }, c => {
    c.pose(0, S0)
      .pose(.34, { rw: 0, hips: { p: [0, -.4, 0], r: [1, 0, 0] }, spine: [0, 0, 0], chest: [2, 0, 0], neck: [0, 0, 0], head: [2, -6, -4], rh: { p: [13.6, 24.6, -5.4], d: [-.1, .98, .16], e: [-.6, -.18, -.78] }, er: [.9, -.4, .2], lh: { p: [-9.4, 22, -6], f: [.1, .4, -.9], n: [.8, .3, .4] } }, 'io2')
      // fetches a light from herself. wick (-Z side of the pole) into the flame
      .pose(.6, { rh: { p: [12.6, 24, -4.6], d: [-.5, .86, .1], e: [.86, .5, 0] }, head: [2, -8, -3] }, 'io2').pose(.62, { s: { taper: [O, O, O] } }, 'hold').pose(.7, { s: { taper: [1, 1, 1] }, rh: { p: [12.6, 24.2, -4.6], d: [-.5, .86, .1], e: [.86, .5, 0] } }, 'out')
      .pose(.94, { lg: 0, hips: { p: [0, -1.8, 0], r: [-6, 14, 0] }, spine: [-3, 3, 0], chest: [-4, 5, 0], neck: [2, 0, 0], head: [8, -6, 0], rh: { p: [6.4, 18.4, -11.4], d: [-.04, -.1, -.99], e: [0, .99, -.1] }, lh: { p: [-12, 23, 1], f: [-.8, .3, .3], n: [0, .9, -.3] }, el: [-.7, -.5, .5], fr: { p: [.6, 0, 0], r: [0, -14, 0] }, fl: { p: [-.6, 0, 0], r: [0, 14, 0] } }, 'io2')
      .pose(1.96, { rh: { p: [6.4, 18.8, -11.4], d: [-.04, -.08, -.99], e: [0, .99, -.08] }, hips: { p: [0, -1.6, 0], r: [-5, 14, 0] } }, 'sine')
      .pose(2.2, { hips: { p: [0, -2.6, .4], r: [-8, 0, 0] }, spine: [-5, 0, 0], chest: [-7, 0, 0], neck: [-3, 0, 0], head: [-6, 0, 0], rh: { p: [10.4, 17.4, -6.6], d: [.24, .96, -.14], e: [.6, -.16, -.78] }, er: [.85, -.5, .3], lh: { p: [-7.4, 17, -8], f: [.6, .1, -.8], n: [.2, .9, .3] }, s: { taper: [.8, .8, .8], flame: [.8, .7, .8] } }, 'io2')
      .pose(2.42, { hips: { p: [0, .9, -.4], r: [5, 0, 0] }, spine: [3, 0, 0], chest: [7, 0, 0], neck: [4, 0, 0], head: [8, 0, 0], rh: { p: [13.4, 25.6, -5], d: [.34, .94, .02], e: [.6, 0, -.8] }, er: [.8, -.6, .1], lh: { p: [-12.6, 27.4, -5.4], f: [-.6, .78, -.1], n: [.3, .2, -.9] }, el: [-.8, -.6, .1], s: { flame: [1.9, 2.5, 1.9], taper: [1, 1, 1] } }, 'in')
      .pose(2.9, { hips: { p: [0, 1.1, -.4], r: [6, 0, 0] }, chest: [8, 0, 0], head: [10, 0, 0], s: { flame: [1.75, 2.2, 1.75], taper: [.7, .7, .7] } }, 'sine')
      // how much was that? all of it
      .pose(3.16, { rw: 0, hips: { p: [0, -1.4, 0], r: [-3, 6, 0] }, spine: [-2, 0, 0], chest: [-3, 0, 0], neck: [-1, 0, 0], head: [-6, 0, 6], rh: { p: [11.4, 20, -5], d: [.08, .98, -.1], e: [.7, -.1, -.7] }, lh: { p: [-7.4, 25, -7], f: [.4, .7, -.5], n: [.7, 0, .7] }, s: { flame: [.8, .8, .8], taper: [O, O, O] } }, 'io2')
      .pose(3.32, { hips: { p: [0, .8, 0], r: [2, 8, 0] }, chest: [2, 0, 0], head: [6, 0, 2], s: { flame: [1.2, 1.3, 1.2] } }, 'out').pose(3.8, S0, 'io2');
    c.layer(F.spin([[.92, 0], [2.02, 360]]));
    c.layer(burn(track([[0, 1], [2.3, 1], [2.46, .5], [2.9, .22], [3.2, .22], [3.34, 1.14], [3.5, 1]])));
    c.layer((t, st) => { for (let i = 0; i < N; i++) { const up = sm((t - .72 - i * .035) / .2), dn = 1 - sm((t - 3.02 - i * .03) / .22), pop = 1 + S(Math.min(1, Math.max(0, (t - .72 - i * .035) / .34)) * PI) * .16, k = Math.max(O, up * dn * pop); st.set('s:votive_' + i, [k, k, k]); const on = sm((t - F.tallisLight[i]) / .1), a = S(t * 21 + i * 2) * .08, f = Math.max(O, on * (1 + flare(t) * 1.1)); st.set('s:vflame_' + i, [f * (1 - a), f * (1 + a * 2) * (1 + flare(t) * .5), f * (1 - a)]); } });
    c.layer(flick(3.8, .8)); c.layer((t, st) => { const u = (t - .92) / 1.1; if (u > 0 && u < 1) { const f = u * PI * 6, e = Math.min(1, u * 5, (1 - u) * 5); st.add('fr.p', [0, Math.max(0, S(f)) * 1.2 * e, 0]); st.add('fl.p', [0, Math.max(0, -S(f)) * 1.2 * e, 0]); st.add('r:flame', [0, 0, -22 * e]); } });
  });

  F.clip('hit', { length: .62, wind: { amp: .5 } }, c => {
    c.pose(0, S0)
      .pose(.08, { hips: { p: [.2, -.4, 2.6], r: [9, 2, 4] }, spine: [5, 0, 3], chest: [6, 2, 4], neck: [3, 0, 2], head: [9, 4, 7], lh: { p: [-9, 26, -8], f: [.2, .8, -.5], n: [.7, 0, .7] }, r: { flame: [40, 0, 24] }, s: { flame: [.5, .34, .5] } }, 'out')
      .pose(.26, { hips: { p: [.1, -1, .6], r: [-5, 8, -1] }, spine: [-3, 0, 0], chest: [-4, 0, 0], neck: [-2, 0, 0], head: [-6, 0, -2], lh: { p: [-7.6, 30, -7], f: [.35, .9, -.1], n: [.8, 0, .5] }, r: { flame: [-10, 0, -6] }, s: { flame: [.6, .44, .6] } }, 'io2')
      .pose(.42, { s: { flame: [1.12, 1.25, 1.12] }, r: { flame: [0, 0, 0] } }, 'out').pose(.62, S0, 'io2');
    c.layer(flick(.62, .5));
  });

  // ------------------------------------------------------------------ DEATH. The wind goes out of her, then the light. holds
  F.clip('death', { length: 3.7, hold: true, wind: { amp: .2 } }, c => {
    c.pose(0, S0)
      .pose(.12, { rw: 0, hips: { p: [.2, -.4, 2.6], r: [10, 2, 4] }, spine: [5, 0, 3], chest: [7, 2, 4], neck: [3, 0, 2], head: [9, 4, 7], rh: { p: [11.4, 20.4, -4], d: [.12, .98, -.1], e: [.8, -.1, -.6] }, lh: { p: [-9, 25, -8], f: [.2, .8, -.5], n: [.7, 0, .7] }, r: { flame: [36, 0, 24] }, s: { flame: [.6, .45, .6] } }, 'out')
      .pose(.55, { hips: { p: [0, -1.4, .4], r: [-4, 6, -3] }, spine: [-3, 0, -2], chest: [-4, 0, -3], neck: [-2, 0, -1], head: [-6, 0, -5], r: { flame: [0, 0, -10] }, s: { flame: [.75, .7, .75] } }, 'io2')
      // leans on the pole and slides down it
      .pose(1.3, { hips: { p: [.6, -6.4, .6], r: [-5, 2, 3] }, spine: [-3, 0, 2], chest: [-5, 0, 3], neck: [-3, 0, 2], head: [-7, -4, 4], fr: { p: [1, 1.6, 4], r: [-50, -14, 0] }, fl: { p: [-1, 1.6, 3.4], r: [-50, 14, 0] }, rh: { p: [10.6, 20.4, -6], d: [.04, .99, -.08], e: [.8, -.06, -.6] }, lh: { p: [-6.4, 18, -8], f: [.7, 0, -.6], n: [.2, .9, .3] }, r: { flame: [0, 0, 4] }, s: { flame: [.6, .6, .6], pool: [O, O, O] } }, 'in2')
      .pose(1.42, { hips: { p: [.6, -6.8, .6], r: [-8, 2, 3] }, chest: [-9, 0, 3], head: [-12, -4, 4] }, 'out')
      // looks up at it
      .pose(1.95, { hips: { p: [.6, -7, .8], r: [-1, 0, 2] }, spine: [0, 0, 1], chest: [1, 0, 1], neck: [6, 0, 0], head: [14, 0, 3], s: { flame: [.62, .8, .62], pool: [.5, 1, .5] } }, 'io2')
      .pose(2.3, { s: { flame: [.36, .4, .36] } }, 'io2').pose(2.42, { s: { flame: [.5, .7, .5] } }, 'io2').pose(2.62, { s: { flame: [.22, .24, .22] } }, 'io2').pose(2.74, { s: { flame: [O, O, O] }, head: [13, 0, 3] }, 'in2')
      .pose(3.7, { hips: { p: [.6, -8.6, 1], r: [-7, 0, 3] }, spine: [-7, 0, 3], chest: [-9, 0, 4], neck: [-8, 0, 3], head: [-16, -2, 7], rh: { p: [10, 15.6, -7.6], d: [.3, .93, -.2], e: [.8, -.2, -.56] }, lh: { p: [-8.4, 13.6, -6.6], f: [.2, -.8, -.5], n: [.9, .3, .1] }, s: { pool: [1.06, 1, 1.06] } }, 'io2');
    c.layer(burn(track([[0, 1], [.6, .94], [1.9, .56], [2.8, .3], [3.7, .24]]))); c.layer(flick(3.7, .7));
  });

  // ------------------------------------------------------------------ VICTORY. A curtsey, and nothing catches fire. holds
  F.clip('victory', { length: 3.4, hold: true, wind: { amp: .9 } }, c => {
    c.pose(0, S0).pose(.01, { rw: 1 })
      .pose(.3, { rw: 0, hips: { p: [0, -2, 0], r: [-4, 0, 0] }, spine: [-2, 0, 0], chest: [-3, 0, 0], head: [-2, 0, 0], rh: { p: [11.6, 20, -4], d: [.12, .98, -.1], e: [.8, -.1, -.6] }, lh: { p: [-9, 16, -5], f: [.1, -.8, -.5], n: [.9, 0, .2] } }, 'io2')
      .pose(.52, { hips: { p: [0, 3.4, 0], r: [4, 0, 0] }, spine: [2, 0, 0], chest: [5, 0, 0], neck: [2, 0, 0], head: [8, 0, 4], fr: { p: [.2, 2.8, .4], r: [-28, -14, 0] }, fl: { p: [-.2, 3.2, -.4], r: [-24, 14, 0] }, rh: { p: [13, 25, -4.6], d: [.24, .97, 0], e: [.8, 0, -.6] }, lh: { p: [-13, 25.4, -5], f: [-.7, .7, -.1], n: [.3, .2, -.9] }, s: { flame: [1.35, 1.7, 1.35] } }, 'out')
      .pose(.74, { hips: { p: [0, -1.6, 0], r: [-5, 0, 0] }, chest: [-3, 0, 0], head: [0, 0, 0], fr: { p: [.2, 0, .4], r: [0, -14, 0] }, fl: { p: [-.2, 0, -.4], r: [0, 14, 0] }, s: { flame: [.85, .8, .85] } }, 'in')
      .pose(1.7, { hips: { p: [0, -.2, 0], r: [0, 4, 0] }, chest: [0, 0, 0], head: [2, 0, 0], lh: { p: [-11.4, 13.4, -2.4], f: [-.5, -.8, -.2], n: [.6, -.5, .4] }, rh: { p: [12.4, 20, -3.6], d: [.1, .99, 0], e: [.8, 0, -.6] }, s: { flame: [1, 1, 1] } }, 'io2')
      // curtsey, head straight, always
      .pose(2.16, { rw: 0, hips: { p: [0, -3.6, .4], r: [-12, 6, 0] }, spine: [-7, 0, 0], chest: [-6, 0, 0], neck: [7, 0, 0], head: [16, 0, 0], fr: { p: [.4, .8, 3.6], r: [-34, -16, 0] }, fl: { p: [-.4, 0, -1.6], r: [0, 12, 0] }, lh: { p: [-12, 12.4, -2.6], f: [-.6, -.7, -.2], n: [.6, -.5, .4] }, s: { flame: [.95, .9, .95] } }, 'io2').pose(2.46, { head: [17, 0, 0] }, 'sine')
      .pose(2.86, { hips: { p: [0, -.2, 0], r: [1, 10, 0] }, spine: [0, -2, 0], chest: [1, -3, 0], neck: [0, -2, 0], head: [2, -5, -6], fr: { p: [.2, 0, .6], r: [0, -16, 0] }, fl: { p: [-.2, 0, -.6], r: [0, 14, 0] }, rh: { p: [12, 19.4, -3.6], d: [.05, .99, -.02], e: [.85, 0, -.52] }, lh: { p: [-8.4, 20.4, -7], f: [.5, .6, -.6], n: [.4, .2, .9] }, s: { flame: [1.1, 1.25, 1.1] } }, 'io2')
      .pose(3.4, { head: [2, -6, -8], s: { flame: [1.05, 1.12, 1.05] } }, 'sine');
    c.layer(F.spin([[.74, 0], [1.6, 360]])); c.layer(flick(3.4, .8)); c.layer((t, st) => { const u = (t - .74) / .86; if (u > 0 && u < 1) { const f = u * PI * 4, e = Math.min(1, u * 5, (1 - u) * 5); st.add('fr.p', [0, Math.max(0, S(f)) * 1.2 * e, 0]); st.add('fl.p', [0, Math.max(0, -S(f)) * 1.2 * e, 0]); } });
  });
  void D;
})();
