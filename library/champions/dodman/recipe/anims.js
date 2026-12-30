/*
 * DODMAN - animation set. -Z is forward, +X is his right hand. Lean forward = negative X rotation.
 * He does not walk, the ground is carried along under him: `wave` runs through seg0-seg4. What a face would do is done by the eyes: `r:st_*0` stalk, `r:eye_*` look, `r:lid_*` helmet lid (0 open .. -78 shut).
 * At home (ability1, death): `spine` shrinks and goes into the shell, `oper` closes the opening, `lance2` stays outside, planted.
 */
(function () {
  const F = Forge, S = Math.sin, C = Math.cos, PI = Math.PI, { mix, smooth: sm } = F, G0 = [.001, .001, .001], ONE = [1, 1, 1], Z = [0, 0, 0];
  const HIDE = { oper: G0, lance2: G0 };
  const S0 = {
    hips: { p: [0, 0, 0], r: Z }, spine: Z, chest: Z, neck: Z, head: Z, rh: { p: [13.4, 20, -20.4], d: [.05, .98, -.16] }, er: [.8, -.5, .5], rw: 0, lh: { p: [-12.6, 17.4, -22.4], f: [.2, -.98, .05], n: [.4, .1, .92] }, el: [-.8, -.5, .5], lw: 0, lg: 0,
    r: { st_r0: Z, st_l0: Z, eye_r: Z, eye_l: Z, lid_r: Z, lid_l: Z, shell: Z, oper: Z, lance2: Z }, p: { st_r0: Z, st_l0: Z, spine: Z, shell: Z, oper: Z, lance2: Z, seg0: Z, seg1: Z, seg3: Z, seg4: Z }, s: { spine: ONE, upperarm_r: ONE, upperarm_l: ONE, weapon: ONE, seg0: ONE, seg1: ONE, seg4: ONE, ...HIDE },
  };
  const hero = o => mix(S0, Object.assign({}, o, ...['r', 'p', 's'].filter(k => o[k]).map(k => ({ [k]: Object.assign({}, S0[k], o[k]) }))));
  // n waves per loop, a: height, k(t): how much of it
  const wave = (L, n, a, k = () => 1) => (t, st) => { for (let i = 0; i < 5; i++) { const w = (t / L * n + i * .2) * PI * 2, e = k(t); st.add('p:seg' + i, [0, Math.max(0, S(w)) * a * e, C(w) * a * .5 * e]); st.add('r:seg' + i, [C(w) * a * 3 * e, 0, 0]); } const w = t / L * n * PI * 2, e = k(t); st.add('p:shell', [0, S(w + 1.6) * a * .3 * e, 0]); st.add('r:shell', [S(w + 1) * a * 1.1 * e, 0, 0]); };
  const blink = (list) => (t, st) => list.forEach(([b, e]) => { const u = (t - b) / .2; if (u > 0 && u < 1) { const v = -78 * S(u * PI); if (e !== 'l') st.add('r:lid_r', [v, 0, 0]); if (e !== 'r') st.add('r:lid_l', [v, 0, 0]); } });
  const look = (c, e, keys) => keys.forEach(([t, st, ey, ea]) => c.pose(t, { r: { ['st_' + e + '0']: st, ['eye_' + e]: ey } }, ea || 'io2'));

  F.clip('idle', { length: 6.4, loop: true, wind: { amp: .9, dir: [30, 0, 12] } }, c => {
    const L = 6.4; c.pose(0, S0); c.pose(L, S0);
    // two eyes, two interests
    look(c, 'r', [[0, Z, Z], [.6, Z, Z], [1.2, [4, 0, -16], [0, -38, 6]], [2.6, [4, 0, -16], [0, -38, 6]], [3.1, [-4, 0, 6], [0, 14, 0]], [3.4, [-4, 0, 6], [0, 14, 0]], [3.8, [-10, 0, 8], [6, 26, 0]], [4.7, [-10, 0, 8], [6, 26, 0]], [5.4, Z, Z], [L, Z, Z]]); look(c, 'l', [[0, Z, Z], [1.5, Z, Z], [2.1, [-6, 0, 14], [-6, 30, 0]], [3.2, [-6, 0, 14], [-6, 30, 0]], [3.8, [-8, 0, -8], [6, -26, 0]], [4.7, [-8, 0, -8], [6, -26, 0]], [5.5, Z, Z], [L, Z, Z]]);
    c.layer(F.breathe(3.2, .7)); c.layer(wave(L, 2, .5)); c.layer(blink([[.9], [2.8, 'r'], [3.42, 'l'], [4.2], [4.5], [5.9]])); c.layer((t, st) => { const w = t / L * PI * 2; st.add('spine', [S(w * 2) * 1.4, S(w) * 3, S(w) * 1.2]); st.add('rh.p', [0, S(w * 2) * .4, 0]); });
  });
  F.clip('walk', { length: 2.0, loop: true, wind: { amp: .8, dir: [0, 0, 26] } }, c => {
    c.pose(0, hero({ spine: [-5, 0, 0], chest: [-2, 0, 0], head: [5, 0, 0], r: { st_r0: [-8, 0, 0], st_l0: [-8, 0, 0] } })); c.layer(wave(2, 2, 1.5)); c.layer(blink([[1.2]]));
    c.layer((t, st) => { const w = t * PI * 2; st.add('hips.p', [0, S(w) * .3, C(w) * .9]); st.add('spine', [S(w) * 2.4, S(w / 2) * 3, 0]); st.add('head', [-S(w + .5) * 2, -S(w / 2) * 3, 0]); st.add('r:st_r0', [S(w + .8) * 5, 0, S(w / 2) * 4]); st.add('r:st_l0', [S(w + 1.2) * 5, 0, S(w / 2 + .4) * 4]); });
  });
  // as fast as it goes. lance down, everything streaming
  F.clip('run', { length: 1.0, loop: true, wind: { amp: 1, dir: [0, 4, 150] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -.4, 0], r: Z }, spine: [-15, 0, 0], chest: [-8, 0, 0], head: [16, 0, 0], rh: { p: [12.6, 20, -15], d: [-.08, .26, -.96] }, er: [.8, .1, .7], lh: { p: [-9.4, 20.6, -24.4], f: [.1, -.98, .1], n: [.2, .1, .97] }, r: { st_r0: [26, 0, 4], st_l0: [26, 0, -4], eye_r: [-20, 0, 0], eye_l: [-20, 0, 0], lid_r: [-26, 0, 0], lid_l: [-26, 0, 0], shell: [3, 0, 0] } })); c.layer(wave(1, 3, 1.7));
    c.layer((t, st) => { const w = t * PI * 2; st.add('hips.p', [S(w) * .7, S(w * 3) * .3, C(w * 3) * .7]); st.add('hips.r', [0, S(w) * 2.4, 0]); st.add('spine', [S(w * 3) * 1.6, 0, 0]); st.add('rh.p', [0, S(w * 3 + .5) * .5, 0]); });
  });

  // ------------------------------------------------------------------ BASIC - Eventually. lowers the lance, takes his time, goes. tip .98
  F.clip('attack', { length: 2.2, wind: { amp: .7, dir: [0, 0, 30] } }, c => {
    const COUCH = { rh: { p: [11.4, 21.6, -9.4], d: [-.12, -.02, -.99] }, er: [.9, .1, .6], lh: { p: [-8.6, 21, -23.6], f: [.1, -.98, .1], n: [.25, .1, .96] } };
    c.pose(0, S0).pose(.45, { hips: { p: [0, 0, 6], r: Z }, spine: [5, 0, 0], chest: [4, -6, 0], head: [0, 6, 0], ...COUCH, r: { st_r0: [-10, 0, 5], st_l0: [-10, 0, -5], lid_r: [-30, 0, 0], lid_l: [-30, 0, 0] } }, 'io2').pose(.8, { hips: { p: [0, -.6, 13], r: Z }, spine: [9, 0, 0], chest: [6, -10, 0], head: [-4, 10, 0], ...COUCH, r: { st_r0: [-16, 0, 6], st_l0: [-16, 0, -6], lid_r: [-44, 0, 0], lid_l: [-44, 0, 0] }, p: { seg0: [0, 0, 4], seg1: [0, 0, 2], seg4: [0, 0, -4] } }, 'io2')
      .pose(.98, { hips: { p: [0, 0, -7], r: Z }, spine: [-17, 0, 0], chest: [-10, 8, 0], head: [20, -8, 0], rh: { p: [10.6, 21.8, -17], d: [-.12, .3, -.95] }, er: [.9, .1, .6], lh: COUCH.lh, r: { st_r0: [30, 0, 0], st_l0: [30, 0, 0], lid_r: [-50, 0, 0], lid_l: [-50, 0, 0], shell: [-5, 0, 0] }, p: { seg0: [0, 0, -3], seg1: [0, 0, -1], seg4: [0, 0, 5] } }, 'in2').pose(1.3, { hips: { p: [0, 0, -8], r: Z }, spine: [-16, 0, 0], chest: [-9, 8, 0], head: [18, -8, 0], rh: { p: [10.6, 21.8, -17], d: [-.12, .28, -.95] }, r: { st_r0: [-6, 0, 0], st_l0: [-6, 0, 0], lid_r: [0, 0, 0], lid_l: [0, 0, 0], shell: [2, 0, 0] }, p: { seg0: Z, seg1: Z, seg4: Z } }, 'io2').pose(2.2, S0, 'io2');
    c.layer(wave(1, 3, 1.2, t => sm((t - .1) / .2) * (1 - sm((t - .7) / .1)) + sm((t - 1.4) / .2) * (1 - sm((t - 2) / .2))));
  });

  // the way home and back. t0: ducks, t1: comes out again
  const home = (c, t0) => c.pose(t0, { p: { spine: Z, seg0: Z, seg1: Z, seg4: Z }, s: { spine: ONE, upperarm_r: ONE, upperarm_l: ONE, seg0: ONE, seg1: ONE, seg4: ONE } }).pose(t0 + .2, { p: { spine: [0, -1, 26], seg0: [0, 0, 17], seg1: [0, 0, 6], seg4: [0, 0, -7] }, s: { spine: [.42, .42, .42], upperarm_r: [.4, .4, .4], upperarm_l: [.4, .4, .4], seg0: [.7, .8, .5], seg1: [.9, 1, .8], seg4: [.8, .9, .6] } }, 'in');
  const out = (c, t1) => c.pose(t1, { p: { spine: [0, -1, 26], seg0: [0, 0, 17], seg1: [0, 0, 6], seg4: [0, 0, -7] }, s: { spine: [.42, .42, .42], upperarm_r: [.4, .4, .4], upperarm_l: [.4, .4, .4], seg0: [.7, .8, .5], seg1: [.9, 1, .8], seg4: [.8, .9, .6] } }).pose(t1 + .28, { p: { spine: Z, seg0: Z, seg1: Z, seg4: Z }, s: { spine: ONE, upperarm_r: ONE, upperarm_l: ONE, seg0: ONE, seg1: ONE, seg4: ONE } }, 'backS');
  const swap = (c, t, planted) => c.pose(t, { s: { weapon: planted ? ONE : G0, lance2: planted ? G0 : ONE } }).pose(t + .01, { s: { weapon: planted ? G0 : ONE, lance2: planted ? ONE : G0 } }, 'linear');
  const PLANT = { rw: 1, rh: { p: [19, 14.4, -10], d: [0, 1, 0] }, er: [.8, -.2, .6] };

  // ------------------------------------------------------------------ ABILITY 1 - Nobody Home. plants .4, gone .7, door .84, knocks 1.35 / 1.7 / 2.05, looks 2.6, back 3.0
  F.clip('ability1', { length: 4.2, wind: { amp: .6 } }, c => {
    c.pose(0, S0).pose(.24, { rw: 1, rh: { p: [18, 19, -13], d: [.02, 1, -.03] }, er: [.8, -.2, .6], chest: [0, -4, -4], r: { st_r0: [0, 0, -20], st_l0: [0, 0, -14], eye_r: [0, -30, 0], eye_l: [0, -30, 0] } }, 'io2').pose(.42, { ...PLANT, chest: [-3, -10, -9], head: [0, 6, 6], r: { st_r0: [0, 0, 10], st_l0: [0, 0, -10], eye_r: Z, eye_l: Z } }, 'in').pose(.58, { hips: { p: [0, 1, -1.4], r: Z }, chest: [3, 0, 0], head: [-4, 0, 0], r: { st_r0: [-8, 0, 10], st_l0: [-8, 0, -10] }, p: { st_r0: [0, 1.4, 0], st_l0: [0, 1.4, 0] } }, 'out').pose(.62, { rw: 1, rh: PLANT.rh }).pose(.8, { rw: 0, rh: { p: [10, 14, -16], d: [0, 1, 0] }, p: { st_r0: [0, -8, 0], st_l0: [0, -8, 0] } }, 'in');
    swap(c, .43, true); home(c, .6); c.pose(.78, { s: { oper: G0 }, p: { oper: [0, 4, 5] } }).pose(.79, { s: { oper: ONE } }, 'linear').pose(.86, { p: { oper: Z }, hips: { p: [0, -2.6, 0], r: Z } }, 'in').pose(1.0, { hips: { p: [0, -1.8, 0], r: Z } }, 'out').pose(1.14, { hips: { p: [0, -2.6, 0], r: Z } }, 'in');
    c.layer((t, st) => { [[1.35, 1, .8], [1.7, -1, 1], [2.05, 1, 1.4]].forEach(([b, k, m]) => { const u = t - b; if (u > 0 && u < .34) { const e = Math.exp(-u * 9) * m; st.add('hips.r', [S(u * 44) * 3 * e, k * 5 * e, S(u * 40) * 7 * e * k]); st.add('hips.p', [0, Math.max(0, S(u / .3 * PI)) * 1.6 * m, 2.4 * e]); } }); });
    c.pose(2.5, { r: { oper: Z }, p: { oper: Z } }).pose(2.66, { r: { oper: [0, 0, 16] }, p: { oper: [-3.6, 1.4, -.6] } }, 'io2').pose(2.92, { r: { oper: [0, 0, 16] }, p: { oper: [-3.6, 1.4, -.6] }, s: { oper: ONE }, hips: { p: [0, -2.6, 0], r: Z } }, 'linear').pose(3.02, { p: { oper: [-14, 4, -4] }, r: { oper: [0, -30, 60] }, s: { oper: [.5, .5, .5] } }, 'out').pose(3.03, { s: { oper: G0 } }, 'linear');
    out(c, 2.92); c.pose(3.0, { p: { st_r0: [0, -8, 0], st_l0: [0, -8, 0] } }).pose(3.2, { p: { st_r0: [0, .8, 0] }, hips: { p: [0, .8, 0], r: Z }, chest: [4, 0, 0], head: [-3, 0, 0] }, 'back').pose(3.36, { p: { st_l0: [0, .8, 0] } }, 'back').pose(3.4, { hips: { p: [0, 0, 0], r: Z }, chest: [-2, -8, -8], ...PLANT }, 'io2').pose(3.1, { rw: 0 }); swap(c, 3.46, false); c.pose(3.6, { rw: 1, rh: PLANT.rh, r: { st_r0: [0, 0, -8], st_l0: [0, 0, -8] } }).pose(4.2, S0, 'io2'); c.layer(blink([[3.5], [3.75]]));
  });

  // ------------------------------------------------------------------ ABILITY 2 - My Pace or Not at All. goes round once with the lance on the ground .6 - 2.5, lifts it 2.8, and everyone else slows down
  F.clip('ability2', { length: 4.4, wind: { amp: .9 } }, c => {
    const LOW = { rh: { p: [11.6, 17.4, -20], d: [.03, -.34, -.94] }, er: [.9, -.1, .5] };
    c.pose(0, S0).pose(.5, { ...LOW, spine: [-7, 0, 0], chest: [-6, 0, 0], head: [6, 0, 0], r: { st_r0: [-14, 0, 0], st_l0: [-14, 0, 0], eye_r: [-14, 0, 0], eye_l: [-14, 0, 0] } }, 'io2').pose(2.4, { ...LOW, spine: [-7, 0, 0], chest: [-6, 0, 0], head: [6, 0, 0], hips: { p: Z, r: Z }, r: { st_r0: [-14, 0, 0], st_l0: [-14, 0, 0], eye_r: [-14, 0, 0], eye_l: [-14, 0, 0], lid_r: Z, lid_l: Z } }, 'linear')
      .pose(2.62, { rh: { p: [12.6, 24, -21], d: [.05, .7, -.7] }, hips: { p: [0, -1, 1.4], r: Z }, spine: [-3, 0, 0], chest: [-3, 0, 0], head: [2, 0, 0] }, 'io2').pose(2.84, { rh: { p: [13.4, 34.6, -18.4], d: [.12, .99, .02] }, er: [.9, -.3, .2], hips: { p: [0, .6, 0], r: Z }, spine: [5, 0, 0], chest: [7, 0, 0], head: [-6, 0, 0], r: { st_r0: [4, 0, -16], st_l0: [4, 0, 16], eye_r: Z, eye_l: Z, shell: [-4, 0, 0] } }, 'out').pose(3.7, { rh: { p: [13.4, 34, -18.6], d: [.12, .99, .02] }, hips: { p: [0, .4, 0], r: Z }, spine: [5, 0, 0], chest: [7, 0, 0], head: [-6, 0, 0], r: { st_r0: [4, 0, -14], st_l0: [4, 0, 14], lid_r: [-46, 0, 0], lid_l: [-46, 0, 0], shell: Z } }, 'sine').pose(4.4, S0, 'io2');
    c.layer(F.spin([[.5, 0], [2.5, 360]])); c.layer(wave(1, 2, 1.4, t => sm((t - .35) / .2) * (1 - sm((t - 2.4) / .2)))); c.layer((t, st) => { const e = sm((t - .6) / .3) * (1 - sm((t - 2.2) / .3)); st.add('r:shell', [0, 0, -5 * e]); st.add('spine', [0, 6 * e, 4 * e]); });
  });

  F.clip('hit', { length: .9, wind: { amp: .5 } }, c => {
    // the eyes go in first
    c.pose(0, S0).pose(.07, { hips: { p: [0, -.4, 3], r: [3, -3, 2] }, spine: [8, 0, 2], chest: [6, -6, 2], head: [8, -6, 4], p: { st_r0: [0, -8.6, 0], st_l0: [0, -8.6, 0] }, r: { lid_r: [-78, 0, 0], lid_l: [-78, 0, 0], shell: [4, 0, 0] }, lh: { p: [-9, 22, -24], f: [.2, -.98, .05], n: [.3, .1, .95] } }, 'out').pose(.34, { hips: { p: [0, 0, .4], r: Z }, spine: [-2, 0, 0], chest: [-2, 2, 0], head: [-2, 2, 0], p: { st_r0: [0, -8.6, 0], st_l0: [0, -8.6, 0] }, r: { shell: [-1.5, 0, 0] } }, 'io2').pose(.5, { p: { st_r0: [0, 1, 0] }, r: { lid_r: Z } }, 'back').pose(.66, { p: { st_l0: [0, 1, 0] }, r: { lid_l: Z } }, 'back').pose(.9, S0, 'io2');
  });

  // ------------------------------------------------------------------ DEATH. first the lance, then one eye, then the other. Goes home and leaves the door open. holds
  F.clip('death', { length: 5.0, hold: true, wind: { amp: .2 } }, c => {
    c.pose(0, S0).pose(.08, { hips: { p: [0, -.4, 3], r: [3, -3, 2] }, spine: [8, 0, 2], chest: [6, -6, 2], head: [8, -6, 4], p: { st_r0: [0, -6, 0], st_l0: [0, -6, 0] } }, 'out').pose(.5, { hips: { p: [0, 0, 0], r: Z }, spine: [-4, 0, -3], chest: [-4, 0, -4], head: [2, 0, -6], p: { st_r0: Z, st_l0: Z }, ...PLANT, r: { st_r0: [-6, 0, 6], st_l0: [-20, 0, 26] } }, 'io2').pose(.75, { ...PLANT }).pose(1.3, { rw: 0, rh: { p: [14, 12, -17], d: [.3, .9, -.2] }, spine: [-9, 0, 4], chest: [-10, 0, 4], head: [-6, 0, 6], lh: { p: [-13, 11, -19], f: [.1, -1, .05], n: [.7, .1, .7] }, r: { lid_l: Z, st_l0: [-34, 0, 34], st_r0: [-10, 0, 0] } }, 'io2')
      .pose(1.6, { r: { lid_l: [-78, 0, 0] } }, 'io2').pose(2.1, { spine: [-13, 0, 6], chest: [-14, 0, 5], head: [-10, 0, 8], r: { lid_r: Z, st_r0: [-40, 0, -20], st_l0: [-52, 0, 40] } }, 'sine').pose(2.4, { r: { lid_r: [-78, 0, 0] }, p: { st_r0: Z, st_l0: Z } }, 'io2').pose(2.9, { p: { st_r0: [0, -9, 0], st_l0: [0, -9, 0] } }, 'io2');
    swap(c, .74, true); c.pose(.76, { r: { lance2: Z }, p: { lance2: Z } }).pose(1.55, { r: { lance2: [87, 56, 0] }, p: { lance2: [-2, 4.2, -18] } }, 'in').pose(1.68, { r: { lance2: [84, 56, 0] } }, 'out').pose(1.8, { r: { lance2: [87.5, 56, 0] }, p: { lance2: [-2, 4.2, -18] } }, 'in');
    // home, slowly
    c.pose(2.6, { p: { spine: Z, seg0: Z, seg1: Z, seg4: Z }, s: { spine: ONE, upperarm_r: ONE, upperarm_l: ONE, seg0: ONE, seg1: ONE, seg4: ONE }, hips: { p: Z, r: Z } }).pose(3.3, { p: { spine: [0, -1, 26], seg0: [0, 0, 17], seg1: [0, 0, 7], seg4: [0, 0, -9] }, s: { spine: [.42, .42, .42], upperarm_r: [.4, .4, .4], upperarm_l: [.4, .4, .4], seg0: [.6, .7, .4], seg1: [.86, .8, .7], seg4: [.7, .7, .4] }, hips: { p: [0, -1.4, 0], r: Z } }, 'io2')
      .pose(3.7, { hips: { p: [1, -1, 0], r: [0, 8, -7] } }, 'io2').pose(4.16, { hips: { p: [-4, 4.4, -2], r: [0, 26, 76] } }, 'in').pose(4.3, { hips: { p: [-4, 5, -2], r: [0, 26, 69] } }, 'out').pose(4.44, { hips: { p: [-4, 4.2, -2], r: [0, 26, 78] } }, 'in').pose(5, { hips: { p: [-4, 4.2, -2], r: [0, 26, 78] } });
  });

  F.clip('victory', { length: 4.2, hold: true, wind: { amp: 1.1, dir: [40, 0, 10] } }, c => {
    c.pose(0, S0).pose(.4, { hips: { p: [0, -1, 1], r: Z }, spine: [-5, 0, 0], chest: [-4, 0, 0], head: [4, 0, 0], p: { st_r0: [0, -5, 0], st_l0: [0, -5, 0] } }, 'io2').pose(.8, { rh: { p: [14.4, 34, -17.6], d: [.16, .98, .04] }, er: [.9, -.3, .2], hips: { p: [0, .8, 0], r: Z }, spine: [6, 0, 0], chest: [6, 0, 0], head: [-5, 0, 0], p: { st_r0: [0, 1.6, 0], st_l0: [0, 1.6, 0] }, r: { st_r0: [2, 0, -18], st_l0: [2, 0, 18] } }, 'back').pose(1.4, { r: { st_r0: [2, 0, -18], st_l0: [2, 0, 18] } })
      // the eyes congratulate each other
      .pose(1.58, { r: { st_r0: [2, 0, 21], st_l0: [2, 0, -21] } }, 'in').pose(1.78, { r: { st_r0: [2, 0, -6], st_l0: [2, 0, 6] } }, 'out').pose(1.94, { r: { st_r0: [2, 0, 21], st_l0: [2, 0, -21] } }, 'in').pose(2.3, { r: { st_r0: [2, 0, -8], st_l0: [2, 0, 8] } }, 'out').pose(2.6, { rh: { p: [14.4, 34, -17.6], d: [.16, .98, .04] }, spine: [6, 0, 0], chest: [6, 0, 0], head: [-5, 0, 0], lh: S0.lh })
      .pose(3.3, { rh: { p: [13.6, 21, -20.4], d: [.08, .98, -.16] }, er: S0.er, spine: [-4, 0, 0], chest: [-6, 0, 0], head: [-6, 0, 3], hips: { p: [0, 0, 0], r: Z }, lh: { p: [-14.6, 16, -18], f: [.2, -.98, .05], n: [.7, .1, .7] }, p: { st_r0: Z, st_l0: Z }, r: { st_r0: [-26, 0, -4], st_l0: [-26, 0, 4], lid_r: [-46, 0, 0], lid_l: [-46, 0, 0] } }, 'io2').pose(4.2, { spine: [-4, 0, 0], chest: [-5, 0, 0], head: [-3, 0, 3], r: { st_r0: [-14, 0, -6], st_l0: [-14, 0, 6], lid_r: [-30, 0, 0], lid_l: [-30, 0, 0] } }, 'io2');
    c.layer(wave(1.4, 1, .6, t => 1 - sm((t - 3.4) / .6))); c.layer(blink([[1.2], [2.5]]));
  });
})();
