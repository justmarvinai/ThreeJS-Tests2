/*
 * CONSTANCE - animation set. -Z is forward, +X is her right hand. Lean forward = negative X rotation.
 * She has no legs. The hips turn around the keel, so all of her moves like a ship: pitch (X), roll (Z), heave (Y).
 * sea(surf, curl, wall, pool) sizes the water she brings with her.
 */
(function () {
  const F = Forge, S = Math.sin, C = Math.cos, PI = Math.PI, O = .001, { mix, smooth: sm } = F, W = [0, 1, 2, 3, 4];
  const sea = (surf = 1, curl = O, pool = O) => ({ surf_r: [1, surf, 1], surf_l: [1, surf, 1], curl: [Math.max(O, Math.min(1, curl * 1.4)), curl, Math.max(O, Math.min(1, curl * 1.4))], pool: [pool, 1, pool] });
  const wall = k => Object.fromEntries(W.map(i => ['wave_' + i, [Math.max(O, Math.min(1, k * 1.6)), Math.max(O, k), Math.max(O, Math.min(1, k * 1.6))]]));
  const lamp = (x = 12.4, y = 28.4, z = -7, yaw = -.24) => ({ p: [x, y, z], d: [.97, 0, yaw], e: [0, 1, 0] });
  // the board: hand position, direction of the letters, which way they face
  const guard = { p: [-9.4, 18.8, -8.4], f: [.3, -.95, -.08], n: [.62, .1, .78] }, across = (x, y, z, r = 0) => ({ p: [x, y, z], f: [C(r), S(r), 0], n: [0, 0, 1] });
  const S0 = {
    hips: { p: [0, 0, 0], r: [1, 12, 0] }, spine: [0, -2, 0], chest: [1, -4, 0], neck: [0, -2, 0], head: [-1, -5, 0],
    rh: lamp(), er: [.8, -.6, .2], rw: 0, lh: guard, el: [-.8, -.5, .4], lw: 0, lg: 0, s: Object.assign(sea(.8), wall(O)), p: { pool: [0, 0, 0] },
  };
  const hero = o => mix(S0, o);
  // a swell: she pitches, then rolls, never at the same moment. the figure on top leans against it
  const swell = (L, n, k, up = 1) => (t, st) => { const w = t / L * 2 * PI * n; st.add('hips.p', [0, S(w) * .5 * k * up, 0]); st.add('hips.r', [S(w + 1.1) * 1.7 * k, 0, S(w / (n > 1 ? 2 : 1) + .4) * 2.4 * k]); st.add('chest', [-S(w + .8) * .9 * k, 0, -S(w / (n > 1 ? 2 : 1) + .1) * 1.2 * k]); st.add('head', [-S(w + .6) * .8 * k, 0, -S(w / (n > 1 ? 2 : 1) - .1) * 1.1 * k]); };
  const wash = (L, n, k, base) => (t, st) => ['r', 'l'].forEach((s, i) => { const w = t / L * 2 * PI * n + i * PI; st.set('s:surf_' + s, [1 + S(w) * .05 * k, base + S(w + 1) * .22 * k, 1 + S(w + 2) * .04 * k]); });

  F.clip('idle', { length: 6, loop: true, wind: { amp: .4 } }, c => {
    c.pose(0, S0).pose(1.2, S0)
      // she still keeps the watch: port, starboard, nothing
      .pose(1.9, { neck: [0, 10, 0], head: [-1, 22, 0], chest: [1, 3, 0], rh: lamp(12.2, 30.6, -7.4) }, 'io2').pose(2.7, { neck: [0, 11, 0], head: [0, 24, -2], rh: lamp(12.2, 31, -7.4) }, 'sine')
      .pose(3.5, { neck: [0, -14, 0], head: [-1, -26, 0], chest: [1, -10, 0], rh: lamp(13.2, 30.6, -5.6, -.1) }, 'io2').pose(4.4, { neck: [0, -15, 0], head: [0, -28, 2] }, 'sine')
      .pose(5.2, { neck: [-3, -2, 0], head: [-6, -5, 0], chest: [-1, -4, 0], rh: lamp(12.4, 27.8, -7) }, 'io2').pose(6, S0, 'sine');
    c.layer(swell(6, 1, 1)); c.layer(wash(6, 2, .6, .8));
  });
  F.clip('walk', { length: 1.6, loop: true, wind: { amp: .7, dir: [0, 0, 40] } }, c => {
    c.pose(0, hero({ hips: { p: [0, .6, 0], r: [3, 0, 0] }, spine: [-1, 0, 0], chest: [-2, 0, 0], neck: [0, 0, 0], head: [-1, 0, 0], rh: lamp(12, 28.6, -8), s: sea(1.2, .34) }));
    c.layer((t, st) => { const w = t / 1.6 * 2 * PI; st.add('hips.p', [0, S(w * 2) * .9, S(w * 2 + 1) * .5]); st.add('hips.r', [S(w * 2 + 1.3) * 4, S(w + .8) * 4, S(w) * 7]); st.add('spine', [0, 0, -S(w - .3) * 2.4]); st.add('chest', [-S(w * 2 + 1) * 2, -S(w + .8) * 3, -S(w - .3) * 2.6]); st.add('head', [-S(w * 2 + .8) * 1.4, 0, -S(w - .5) * 2]); st.add('s:curl', [0, Math.max(-.1, S(w * 2 - 1.4)) * .3, 0]); }); c.layer(wash(1.6, 2, 1, 1.15));
  });
  F.clip('run', { length: .9, loop: true, wind: { amp: 1, dir: [0, 4, 150] } }, c => {
    c.pose(0, hero({ hips: { p: [0, 1.8, .6], r: [12, 0, 0] }, spine: [-10, 0, 0], chest: [-13, 0, 0], neck: [0, 0, 0], head: [6, 0, 0], rh: lamp(10.4, 31.4, -11), lh: { p: [-8.6, 19.6, -9.6], f: [.5, -.86, -.1], n: [.5, .1, .86] }, s: sea(1.7, .95) }));
    c.layer((t, st) => { const w = t / .9 * 2 * PI; st.add('hips.p', [0, Math.abs(S(w)) * 2.2 - .8, C(w * 2) * .6]); st.add('hips.r', [S(w * 2 + .9) * 5, S(w + .5) * 3, S(w) * 5]); st.add('chest', [-S(w * 2 + .6) * 3, -S(w + .5) * 2, -S(w - .3) * 3]); st.add('head', [-S(w * 2 + .3) * 2, 0, -S(w - .4) * 2]); st.add('s:curl', [0, S(w * 2 - 1.2) * .35, 0]); }); c.layer(wash(.9, 2, 1.8, 1.6));
  });

  // ------------------------------------------------------------------ BASIC - Bow Wave. impact .56
  F.clip('attack', { length: 1.6, wind: { amp: .6 } }, c => {
    c.pose(0, S0)
      .pose(.34, { hips: { p: [0, 1.6, 5.4], r: [19, 5, 0] }, spine: [-3, 0, 0], chest: [-6, 6, 0], neck: [0, 0, 0], head: [-10, -4, 0], rh: lamp(13.6, 25.6, -3), lh: across(-1.6, 21.6, -10.4), el: [-.8, -.2, .5], s: sea(1.5, .3) }, 'out')
      .pose(.44, { hips: { p: [0, 2, 6], r: [22, 5, 0] }, s: sea(1.6, .4) }, 'sine')
      .pose(.56, { hips: { p: [0, -.6, -8.6], r: [-13, 2, 0] }, spine: [-2, 0, 0], chest: [-3, 2, 0], head: [8, -2, 0], lh: across(-1.6, 22.4, -12.4), rh: lamp(13.4, 29.4, 1, .2), s: sea(2.2, 1.7) }, 'in')
      .pose(.68, { hips: { p: [0, -1.4, -9.4], r: [-16, 2, 0] }, s: sea(1.8, 1.9) }, 'out').pose(.86, { hips: { p: [0, .4, -7.6], r: [2, 4, 2] }, chest: [0, 2, -1], head: [0, -4, 0], s: sea(1.5, .9) }, 'io2')
      .pose(1.1, { hips: { p: [0, .3, -3.6], r: [5, 9, -2] }, lh: across(-3.4, 21, -10.8, -.3), rh: lamp(12.8, 27.6, -5), s: sea(1.1, .2) }, 'io2')
      .pose(1.34, { hips: { p: [0, -.2, -.8], r: [-1, 12, 1] }, lh: guard, el: [-.8, -.5, .4], s: sea(.9, O) }, 'io2').pose(1.6, S0, 'io2');
  });

  // ------------------------------------------------------------------ ABILITY - Hold Fast. lantern up .62, wall rises .7-1.15, holds, board down 1.5, wall falls 2.7
  F.clip('ability1', { length: 3.8, wind: { amp: .8 } }, c => {
    c.pose(0, S0)
      .pose(.36, { hips: { p: [0, -1.6, 0], r: [-5, 4, 0] }, spine: [-3, 0, 0], chest: [-6, 0, 0], neck: [-2, 0, 0], head: [-8, 0, 0], rh: lamp(9, 20.6, -10.4), lh: { p: [-8, 17.6, -9.4], f: [.5, -.86, -.1], n: [.5, .1, .86] }, s: sea(.5) }, 'io2')
      .pose(.7, { hips: { p: [0, 2.6, 0], r: [6, 0, 0] }, spine: [2, 0, 0], chest: [5, -4, 0], neck: [2, 0, 0], head: [6, -4, 0], rh: lamp(10.4, 41.4, -4, 0), er: [.9, -.2, -.1], s: sea(1.6) }, 'out')
      .pose(1.34, { rh: lamp(10.2, 42.4, -3.6, 0), hips: { p: [0, 3, 0], r: [7, 0, 0] }, lh: { p: [-7, 19.4, -10], f: [.7, -.7, -.1], n: [.3, .1, .95] } }, 'sine')
      // her name, across everyone
      .pose(1.52, { hips: { p: [0, .4, -1.4], r: [-6, 0, 0] }, spine: [-2, 0, 0], chest: [-3, 0, 0], neck: [0, 0, 0], head: [2, 0, 0], lh: across(-1, 20.4, -13), el: [-.8, -.2, .5], rh: lamp(10.6, 41.4, -5, 0), s: sea(2, 1) }, 'in')
      .pose(1.7, { hips: { p: [0, 1.4, -1], r: [-2, 0, 0] }, s: sea(1.5, .4) }, 'io2').pose(2.6, { hips: { p: [0, 1.6, -.8], r: [-1, 0, 0] }, lh: across(-1, 21, -12.8), rh: lamp(10.4, 42, -4.6, 0), s: sea(1.3, .2) }, 'sine')
      .pose(3.1, { hips: { p: [0, -.6, 0], r: [2, 8, 0] }, chest: [0, -2, 0], head: [-3, -3, 0], rh: lamp(12.2, 31, -7), er: [.8, -.6, .2], lh: { p: [-7, 19, -10], f: [.7, -.7, -.1], n: [.4, .1, .9] }, s: sea(1.1, O) }, 'io2').pose(3.8, S0, 'io2');
    c.layer((t, st) => W.forEach(i => { const d = Math.abs(i - 2) * .07, up = sm((t - .66 - d) / .36), over = 1 + S(Math.min(1, Math.max(0, (t - .66 - d) / .7)) * PI) * .16, dn = 1 - sm((t - 2.66 - (.14 - d)) / .42), k = up * over * dn, b = S(t * 4.2 + i * 1.1) * .035 * up; st.set('s:wave_' + i, [Math.max(O, Math.min(1, k * 1.8)), Math.max(O, k * (1 + b)), Math.max(O, Math.min(1, k * 1.8))]); }));
    c.layer(swell(3.8, 3, .7)); c.layer((t, st) => { const k = S(Math.min(1, Math.max(0, t / 3.8)) * PI); ['r', 'l'].forEach((s, i) => st.add('s:surf_' + s, [0, S(t * 7 + i * 2.4) * .25 * k, 0])); });
  });

  F.clip('hit', { length: .74, wind: { amp: .4 } }, c => {
    c.pose(0, S0)
      .pose(.09, { hips: { p: [.6, .8, 3], r: [11, 6, 9] }, spine: [2, 0, 1], chest: [2, 3, 2], neck: [0, 2, 0], head: [2, 6, 2], rh: lamp(13.6, 28, -4), lh: { p: [-9, 19.4, -7.4], f: [.4, -.9, 0], n: [.6, .1, .78] }, s: sea(1.5) }, 'out')
      .pose(.3, { hips: { p: [-.2, -.6, .4], r: [-5, 13, -6] }, spine: [0, 0, 0], chest: [-2, -5, 1], head: [-4, -6, 1], s: sea(1) }, 'io2').pose(.5, { hips: { p: [.1, .1, 0], r: [3, 12, 3] }, chest: [1, -4, -1] }, 'io2').pose(.74, S0, 'io2');
  });

  // ------------------------------------------------------------------ DEATH. Stern first, bow in the air, light held up until the last. holds
  F.clip('death', { length: 4.2, hold: true, wind: { amp: .2 } }, c => {
    c.pose(0, S0)
      .pose(.12, { hips: { p: [.6, .8, 3], r: [12, 6, 10] }, spine: [2, 0, 1], chest: [2, 3, 2], head: [2, 6, 3], rh: lamp(14, 27.6, -3), s: sea(1.6) }, 'out')
      .pose(.6, { hips: { p: [-.4, -1, .6], r: [-6, 12, -9] }, chest: [-3, -4, 3], head: [-6, -5, 3], rh: lamp(12.6, 26, -6), s: sea(1.2) }, 'io2').pose(.6, { s: { pool: [.3, 1, .3] } }, 'io2')
      // she lists. she knows this part
      .pose(1.2, { hips: { p: [0, -3, 1], r: [9, 10, 8] }, spine: [-2, 0, 0], chest: [-4, 0, -3], neck: [0, 0, 0], head: [-10, 0, -3], rh: lamp(12.4, 30, -6), s: Object.assign(sea(1.3), { pool: [1, 1, 1] }) }, 'io2')
      .pose(2, { hips: { p: [0, -9, -1], r: [25, 8, 5] }, spine: [-4, 0, 0], chest: [-8, 0, -2], head: [-6, 6, -4], rh: lamp(10.4, 38, -7), er: [.9, -.2, -.1], lh: { p: [-10.4, 17, -6], f: [.1, -.98, .1], n: [.8, 0, .6] }, s: sea(1.5, O, 1) }, 'sine')
      .pose(3, { hips: { p: [0, -18.6, -3.4], r: [36, 6, 3] }, spine: [-7, 0, 0], chest: [-11, 0, -1], neck: [-2, 0, 0], head: [0, 8, -6], rh: lamp(9.4, 42.4, -5.6), s: sea(.6, O, 1) }, 'sine')
      .pose(4, { hips: { p: [0, -25.4, -5], r: [40, 5, 2] }, head: [6, 8, -10], neck: [2, 0, -2], rh: lamp(9.4, 42.6, -5.4), s: sea(O, O, .96) }, 'sine').pose(4.2, { hips: { p: [0, -25.8, -5], r: [40, 5, 2] } }, 'out');
  });

  // ------------------------------------------------------------------ VICTORY. holds
  F.clip('victory', { length: 3.4, hold: true, wind: { amp: .8 } }, c => {
    c.pose(0, S0)
      .pose(.3, { hips: { p: [0, -1.6, 1.6], r: [-7, 8, 0] }, spine: [-2, 0, 0], chest: [-4, 0, 0], head: [-6, 0, 0], rh: lamp(11, 23, -9), s: sea(.6) }, 'io2')
      .pose(.6, { hips: { p: [0, 4.4, -2], r: [21, 4, 0] }, spine: [2, 0, 0], chest: [4, -4, 0], neck: [2, 0, 0], head: [4, -4, 0], rh: lamp(11, 42, -4, 0), er: [.9, -.2, -.1], s: sea(2.2, 1.3) }, 'out')
      .pose(.96, { hips: { p: [0, -.8, -1], r: [-7, 6, 0] }, chest: [0, -4, 0], head: [-2, -4, 0], s: sea(1.8, 1.4) }, 'in').pose(1.24, { hips: { p: [0, .6, -.4], r: [4, 8, 1] }, s: sea(1.2, .2) }, 'io2')
      .pose(1.8, { hips: { p: [0, .4, 0], r: [3, 10, 0] }, lh: across(-1.6, 21.6, -12.2, -.08), el: [-.8, -.2, .5], rh: lamp(11, 41, -4.6, 0), head: [2, -8, 3], s: sea(.9, O) }, 'io2')
      .pose(3.4, { hips: { p: [0, .2, 0], r: [3, 10, 0] }, rh: lamp(11, 40.6, -4.6, 0), head: [2, -9, 4] }, 'sine');
    c.layer((t, st) => { const k = sm((t - 1.2) / .6) * (1 - sm((t - 2.9) / .5)); st.add('hips.r', [S(t * 3.4) * 2 * k, 0, S(t * 2.6) * 3 * k]); });
  });
})();
