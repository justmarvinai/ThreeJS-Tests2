/*
 * AMBRY - animation set. -Z is forward, +X is the right hand. Lean forward = negative X rotation.
 * Two performances at once: the bearers shuffle, stumble and hurry (limbs r0..r3, l0..l3); the saint above does almost nothing, and does it with great dignity.
 */
(function () {
  const F = Forge, S = Math.sin, PI = Math.PI, { mix, smooth: sm } = F, G0 = .001, N = ['r0', 'l0', 'r1', 'l1', 'r2', 'l2', 'r3', 'l3'], Z = [-10.4, -3.6, 3.4, 10.2];
  const all = (x, y, z) => Object.fromEntries(N.map(n => [n, [x, y, z]])), noTurn = Object.fromEntries(N.map(n => [n, [0, 0, 0]]));
  const flames = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2', 'd1', 'd2'], fl = v => Object.fromEntries(flames.map((n, i) => ['fl' + n, typeof v === 'function' ? v(i) : [v, v, v]]));
  const S0 = {
    hips: { p: [0, 0, 0], r: [0, 0, 0] }, spine: [0, 0, 0], chest: [-3, 0, 0], neck: [0, 0, 0], head: [3, 0, 0], r: { jaw: [0, 0, 0], ribs_r: [0, 0, 0], ribs_l: [0, 0, 0] },
    rh: { p: [8.8, 31.4, -4.4], d: [.14, .985, -.1], e: [0, .1, 1] }, er: [.8, -.5, .4], rw: 0, lh: { p: [-8.6, 34, -4.6], f: [-.14, .97, -.2], n: [.1, .1, -.99] }, el: [-.8, -.6, .2], lw: 0, lg: 0, x: all(0, 0, 0), xr: noTurn, s: { ...fl(1), sunrel: [1, 1, 1] },
  };
  const hero = o => mix(S0, Object.assign({}, o, ...['r', 's', 'x', 'xr'].filter(k => o[k]).map(k => ({ [k]: Object.assign({}, S0[k], o[k]) }))));
  const flick = L => (t, st) => flames.forEach((n, i) => { const w = k => S(t / L * PI * 2 * k + i * 1.9); st.mul ? 0 : 0; st.add('s:fl' + n, [w(3) * .06 + w(7) * .05, w(5) * .14 + w(11) * .1, w(4) * .06]); });
  const walkers = [0, .5, .22, .72, .44, .94, .66, .16], legs = Object.fromEntries(N.map((n, i) => [n, walkers[i]]));
  // bones settle after a stop: skull and jaw rattle
  const rattle = (t0, k) => (t, st) => { const u = t - t0; if (u > 0 && u < .8) { const w = Math.exp(-u * 6) * k; st.add('r:head', [S(u * 44) * 3 * w, S(u * 31) * 2 * w, S(u * 37) * 2 * w]); st.add('r:jaw', [-Math.abs(S(u * 40)) * 9 * w, 0, 0]); st.add('r:chest', [S(u * 38) * 1.2 * w, 0, 0]); } };

  F.clip('idle', { length: 7, loop: true, wind: { amp: .7 } }, c => {
    c.pose(0, S0).pose(.9, S0)
      // third bearer on the left has an itch, on the other bearer's leg
      .pose(1.15, { x: { l2: [0, 2.4, -2.6] }, xr: { l2: [-20, 10, 0] }, hips: { p: [.2, -.2, 0], r: [0, 0, -.8] } }, 'io2').pose(2.2, { x: { l2: [0, 2.4, -2.6] }, xr: { l2: [-20, 10, 0] }, hips: { p: [.2, -.2, 0], r: [0, 0, -.8] } }, 'linear').pose(2.5, { x: { l2: [0, 0, 0] }, xr: { l2: [0, 0, 0] }, hips: { p: [0, 0, 0], r: [0, 0, 0] } }, 'io2')
      .pose(1.5, { head: [6, 0, 0], neck: [0, 0, 0] }).pose(2.1, { head: [10, -14, 0], neck: [-2, -8, 0] }, 'io2').pose(2.9, { head: [10, -14, 0], neck: [-2, -8, 0], lh: S0.lh })
      // a slow blessing nobody asked for
      .pose(3.5, { head: [2, 6, 0], neck: [0, 3, 0], lh: { p: [-10.6, 37.4, -6.4], f: [-.24, .95, -.2], n: [0, .16, -.99] }, chest: [-2, 3, 0] }, 'io2').pose(4.1, { lh: { p: [-6.6, 36.4, -8], f: [.3, .94, -.14], n: [0, .16, -.99] } }, 'io2').pose(4.7, { lh: { p: [-10.6, 37, -6.6], f: [-.24, .95, -.2], n: [0, .16, -.99] }, head: [2, 6, 0], neck: [0, 3, 0], chest: [-2, 3, 0] }, 'io2').pose(5.5, { lh: S0.lh, head: [3, 0, 0], neck: [0, 0, 0], chest: [-3, 0, 0] }, 'io2')
      .pose(5.3, { x: { r1: [0, 0, 0] } }).pose(5.5, { x: { r1: [0, 1.6, 0] }, xr: { r1: [14, 0, 0] } }, 'out').pose(5.7, { x: { r1: [0, 0, 0] }, xr: { r1: [0, 0, 0] } }, 'in').pose(5.85, { x: { r1: [0, 1.2, 0] }, xr: { r1: [12, 0, 0] } }, 'out').pose(6, { x: { r1: [0, 0, 0] }, xr: { r1: [0, 0, 0] } }, 'in').pose(7, S0);
    c.layer(flick(7)); c.layer(F.breathe(7, .3)); c.layer((t, st) => { const u = t > 1.2 && t < 2.15 ? 1 : 0; st.add('x:l2', [0, S((t - 1.2) * 26) * .9 * u, 0]); });
  });
  const march = (len, k) => c => { c.layer(F.scuttle(len, { legs, stride: 4.4 * k, lift: 2.2 * k, duty: .58, roll: 16 * k })); c.layer(flick(len)); c.layer((t, st) => { const a = t / len * PI * 2; st.add('hips.p', [S(a) * .34 * k, Math.abs(S(a * 2)) * .7 * k - .4, 0]); st.add('hips.r', [S(a * 2 + 1) * .9 * k, S(a) * 1 * k, S(a) * 1.6 * k]); st.add('r:head', [S(a * 2 + 2.4) * 2.4 * k, 0, S(a + 2.6) * 2.6 * k]); st.add('r:chest', [0, 0, S(a + 2) * 1.2 * k]); st.add('rh.p', [0, S(a * 2 + 2) * .4 * k, 0]); }); };
  F.clip('walk', { length: 1.3, loop: true, wind: { amp: .7, dir: [0, 0, 30] } }, c => { c.pose(0, hero({ head: [0, 0, 0] })); march(1.3, 1)(c); });
  F.clip('run', { length: .62, loop: true, wind: { amp: 1, dir: [0, 6, 70] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -.6, 0], r: [-4, 0, 0] }, spine: [4, 0, 0], chest: [6, 0, 0], neck: [-4, 0, 0], head: [-2, 0, 0], rh: { p: [6, 35, -11], d: [-.05, .34, -.94], e: [0, .94, .34] }, lh: { p: [-8.6, 28.6, -2.6], f: [0, -.3, -.95], n: [0, -.95, .3] }, r: { jaw: [-8, 0, 0] } })); march(.62, 1.5)(c); c.layer((t, st) => st.add('r:jaw', [-Math.abs(S(t / .62 * PI * 2)) * 8, 0, 0]));
  });

  // ------------------------------------------------------------------ BASIC - Right of Way. points .3, rams .84
  F.clip('attack', { length: 2, wind: { amp: .7 } }, c => {
    const back = 5, hit = -30;
    c.pose(0, S0)
      .pose(.3, { hips: { p: [0, -.6, back], r: [3, 0, 0] }, spine: [2, 0, 0], chest: [2, 0, 0], head: [4, 0, 0], rh: { p: [7.4, 41, -1], d: [.3, .9, .3], e: [0, -.3, .95] }, x: all(0, 0, back) }, 'io2')
      .pose(.44, { rh: { p: [3.4, 36.6, -13], d: [-.02, .05, -1], e: [0, 1, .05] }, chest: [-8, 6, 0], head: [6, -6, 0], r: { jaw: [-16, 0, 0] }, hips: { p: [0, -1, back + .6], r: [3, 0, 0] }, x: all(0, 0, back) }, 'expo')
      .pose(.52, { hips: { p: [0, -1, back + .6], r: [2, 0, 0] }, x: all(0, 0, back) }, 'linear')
      .pose(.84, { hips: { p: [0, -1.4, hit], r: [-5, 0, 0] }, spine: [5, 0, 0], chest: [8, 0, 0], neck: [4, 0, 0], head: [2, 0, 0], x: all(0, 0, hit) }, 'in2')
      .pose(.92, { hips: { p: [0, .8, hit + 1.4], r: [-9, 0, 0] }, spine: [-8, 0, 0], chest: [-20, 0, 0], neck: [-10, 0, 0], head: [-12, 0, 0], r: { jaw: [-22, 0, 0] }, rh: { p: [6, 32, -11], d: [0, -.2, -.98], e: [0, .98, -.2] }, lh: { p: [-8, 33, -10], f: [0, .1, -1], n: [0, -1, -.1] } }, 'out')
      .pose(1.16, { hips: { p: [0, -.6, hit + 2.6], r: [1, 0, 0] }, spine: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [6, 0, 0], r: { jaw: [-4, 0, 0] }, x: all(0, 0, hit) }, 'io2').pose(1.24, { x: all(0, 0, hit), hips: { p: [0, -.4, hit + 2.4], r: [1, 0, 0] } }, 'linear')
      .pose(1.86, { hips: { p: [0, 0, .4], r: [2, 0, 0] }, x: all(0, 0, 0), rh: S0.rh, lh: S0.lh, chest: [-3, 0, 0], head: [3, 0, 0], r: { jaw: [0, 0, 0] } }, 'io2').pose(2, S0, 'out');
    c.layer(flick(2)); c.layer(rattle(.86, 1.3)); c.layer(rattle(1.84, .4));
    const run = F.scuttle(.2, { legs, stride: 4.6, lift: 2.6, duty: .4, roll: 20 }), shuf = F.scuttle(.3, { legs, stride: 3.4, lift: 1.8, duty: .5, roll: 12 }); const gate = (f, a, b) => (t, st) => { const k = sm((t - a) / .06) * (1 - sm((t - b) / .08)); if (k > 0) f(t, { add: (n, v) => st.add(n, v.map(q => q * k)) }); }; c.layer(gate(run, .5, .8)); c.layer(gate(shuf, 1.24, 1.8)); c.layer(gate(shuf, .04, .28));
  });

  // ------------------------------------------------------------------ ABILITY 1 - Visiting Hours. the bearers kneel .7, the ribs open 1.3, close 3
  F.clip('ability1', { length: 3.9, wind: { amp: .7 } }, c => {
    const low = { p: [0, -4.4, -.6], r: [-3, 0, 0] }, open = { r: { ribs_r: [0, -74, 0], ribs_l: [0, 74, 0], jaw: [-4, 0, 0] } };
    c.pose(0, S0).pose(.36, { hips: { p: [0, .8, 0], r: [1, 0, 0] }, head: [8, 0, 0] }, 'io2').pose(.7, { hips: low, head: [-4, 0, 0], chest: [-5, 0, 0] }, 'in2').pose(.78, { hips: { p: [0, -4, -.6], r: [-3, 0, 0] } }, 'out')
      // both hands take hold of his own ribs
      .pose(1.06, { hips: low, rh: { p: [8.4, 28, -4], d: [.2, .97, .1], e: [0, -.1, .99] }, lh: { p: [-3.4, 33.4, -7.4], f: [.9, .3, .3], n: [.2, 0, .98] }, el: [-.9, -.5, .1], chest: [-3, 0, 0], head: [-14, 0, 0], neck: [-4, 0, 0], r: { ribs_r: [0, 0, 0], ribs_l: [0, 0, 0], jaw: [0, 0, 0] } }, 'io2').pose(1.2, { r: { ribs_r: [0, 0, 0], ribs_l: [0, 0, 0], jaw: [0, 0, 0] } }, 'linear')
      .pose(1.5, { ...open, lh: { p: [-13.4, 34, -5.4], f: [-.6, .76, -.2], n: [-.1, .2, -.97] }, el: [-.7, -.7, .2], rh: { p: [13, 32, -4], d: [.4, .9, -.14], e: [0, .14, .99] }, chest: [8, 0, 0], spine: [3, 0, 0], head: [10, 0, 0], neck: [4, 0, 0], s: { sunrel: [1.9, 1.9, 1.9] } }, 'backS')
      .pose(2.86, { ...open, hips: { p: [0, -4.2, -.6], r: [-2.6, 0, 0] }, lh: { p: [-13.8, 35, -5.4], f: [-.64, .74, -.2], n: [-.1, .2, -.97] }, rh: { p: [13.4, 32.6, -4], d: [.44, .88, -.14], e: [0, .14, .99] }, chest: [9, 0, 0], spine: [3, 0, 0], head: [12, 0, 0], neck: [4, 0, 0], s: { sunrel: [2, 2, 2] } }, 'sine')
      .pose(3.1, { r: { ribs_r: [0, 0, 0], ribs_l: [0, 0, 0], jaw: [0, 0, 0] }, s: { sunrel: [1, 1, 1] }, lh: { p: [-3.4, 33.4, -7.6], f: [.8, .5, .3], n: [.2, 0, .98] }, chest: [-4, 0, 0], spine: [0, 0, 0], head: [-6, 0, 0], neck: [0, 0, 0] }, 'in2').pose(3.24, { hips: { p: [0, -4.2, -.6], r: [-3, 0, 0] } }, 'linear').pose(3.6, { hips: { p: [0, .7, 0], r: [1, 0, 0] }, lh: S0.lh, rh: S0.rh, el: S0.el }, 'io2').pose(3.9, S0, 'io2');
    c.layer(flick(3.9)); c.layer(rattle(.72, .8)); c.layer(rattle(3.12, .9)); c.layer((t, st) => { const k = sm((t - 1.4) / .2) * (1 - sm((t - 2.8) / .2)); st.add('s:sunrel', [S(t * 9) * .12 * k, S(t * 9) * .12 * k, S(t * 9) * .12 * k]); st.add('r:sunrel', [0, t * 60, 0]); });
  });

  // ------------------------------------------------------------------ ABILITY 2 - No One Walks Alone. they jump twice .5 / .86 and the third time 1.3 they mean it: lands 1.62
  F.clip('ability2', { length: 3.6, wind: { amp: .8 } }, c => {
    const hop = (t, h, d) => c.pose(t, { hips: { p: [0, -1.8, 0], r: [0, 0, 0] }, x: all(0, 0, 0) }, 'in2').pose(t + d / 2, { hips: { p: [0, h, 0], r: [0, 0, 0] }, x: all(0, h - 1.6, 0) }, 'out').pose(t + d, { hips: { p: [0, -1.8, 0], r: [0, 0, 0] }, x: all(0, 0, 0) }, 'in');
    c.pose(0, S0); hop(.24, 3, .3); c.pose(.5, { head: [-4, 0, 0], chest: [-4, 0, 0], rh: { p: [9, 33, -5], d: [.14, .98, -.1], e: [0, .1, 1] } }, 'io2'); hop(.62, 4.4, .34);
    c.pose(.94, { chest: [-8, 0, 0], head: [-8, 0, 0], rh: { p: [7, 30, -7], d: [0, .9, -.4], e: [0, .4, .9] }, lh: { p: [-7, 31, -8], f: [.3, .9, -.2], n: [.4, 0, -.9] } }, 'io2').pose(1.1, { hips: { p: [0, -4, 0], r: [0, 0, 0] }, x: all(0, 0, 0) }, 'io2')
      .pose(1.36, { hips: { p: [0, 17, 0], r: [4, 0, 0] }, x: all(0, 13.4, 1.4), xr: Object.fromEntries(N.map(n => [n, [-34, 0, 0]])), chest: [12, 0, 0], spine: [6, 0, 0], neck: [6, 0, 0], head: [14, 0, 0], r: { jaw: [-20, 0, 0] }, rh: { p: [10, 47, -3], d: [.24, .97, .02], e: [0, 0, 1] }, lh: { p: [-13, 45, -3], f: [-.5, .86, 0], n: [0, 0, -1] }, el: [-.9, -.3, .3], s: fl(1.7) }, 'out').pose(1.46, { hips: { p: [0, 17.4, 0], r: [3, 0, 0] }, x: all(0, 13.6, 1.4) }, 'sine')
      .pose(1.62, { hips: { p: [0, -5, 0], r: [-2, 0, 0] }, x: all(0, 0, 0), xr: noTurn, chest: [-6, 0, 0], spine: [-3, 0, 0], neck: [0, 0, 0], head: [-6, 0, 0], rh: { p: [6, 39, -10], d: [0, .97, -.24], e: [0, .24, .97] }, lh: { p: [-11, 41, -7], f: [-.3, .94, -.2], n: [0, .2, -.98] } }, 'in')
      .pose(1.86, { hips: { p: [0, .6, 0], r: [0, 0, 0] }, chest: [6, 0, 0], spine: [2, 0, 0], head: [10, 0, 0], r: { jaw: [-6, 0, 0] }, rh: { p: [10, 46, -5], d: [.12, .99, -.06], e: [0, .06, 1] }, lh: { p: [-13, 44, -5], f: [-.5, .86, -.1], n: [0, .1, -.99] } }, 'out').pose(2.9, { hips: { p: [0, .8, 0], r: [0, 0, 0] }, chest: [7, 0, 0], spine: [2, 0, 0], head: [12, 0, 0], r: { jaw: [-3, 0, 0] }, rh: { p: [10, 46.6, -5], d: [.12, .99, -.06], e: [0, .06, 1] }, lh: { p: [-13, 44.6, -5], f: [-.5, .86, -.1], n: [0, .1, -.99] }, s: fl(1.6), x: all(0, 0, 0) }, 'sine').pose(3.6, S0, 'io2');
    c.layer(flick(3.6)); [.54, .96].forEach(a => c.layer(rattle(a, .7))); c.layer(rattle(1.62, 1.6));
  });

  F.clip('hit', { length: .7, wind: { amp: .5 } }, c => {
    c.pose(0, S0).pose(.09, { hips: { p: [.4, -.8, 2.6], r: [5, -3, 3] }, spine: [4, 0, 2], chest: [9, -4, 3], neck: [4, 0, 2], head: [12, -14, 10], r: { jaw: [-20, 0, 0] }, rh: { p: [10, 32, -2.4], d: [.34, .93, .1], e: [0, -.1, .99] }, lh: { p: [-10, 35, -6], f: [-.4, .9, 0], n: [.1, 0, -.99] } }, 'out').pose(.3, { hips: { p: [-.2, -.4, .8], r: [-1, 0, -1.4] }, chest: [-4, 2, -1], head: [-3, 5, -4], r: { jaw: [-2, 0, 0] } }, 'out').pose(.7, S0, 'io2');
    c.layer((t, st) => { N.forEach((n, i) => { const u = t - .02 - i * .03; if (u > 0 && u < .22) st.add('x:' + n, [0, S(u / .22 * PI) * 1.6, S(u / .22 * PI) * 1]); }); }); c.layer(rattle(.08, 1.6)); c.layer(flick(.7));
  });

  // ------------------------------------------------------------------ DEATH. the bearers give out one after another, the candles go with them, his head comes to rest in his lap. holds
  F.clip('death', { length: 4, hold: true, wind: { amp: .25 } }, c => {
    c.pose(0, S0).pose(.12, { hips: { p: [.4, -.8, 2.6], r: [5, -3, 4] }, chest: [9, -4, 3], head: [12, -12, 9], r: { jaw: [-18, 0, 0] } }, 'out').pose(.5, { hips: { p: [-.4, -1.6, 0], r: [-2, 0, -3] }, chest: [-4, 3, -2], head: [-3, 5, -6], r: { jaw: [-4, 0, 0] }, x: { r0: [0, 0, 0] } }, 'io2')
      // front right goes first
      .pose(.86, { hips: { p: [1.4, -4, -1], r: [-8, 0, -9] }, x: { r0: [5, 0, -3] }, xr: { r0: [0, -60, 80] }, chest: [6, -4, 6], head: [4, -10, 10], rh: { p: [12, 32, -3], d: [.5, .86, 0], e: [0, 0, 1] } }, 'in2').pose(1.2, { hips: { p: [.6, -3.6, -.6], r: [-5, 0, -6] }, x: { r0: [5.4, 0, -3], l1: [0, 0, 0] }, xr: { r0: [0, -60, 84] }, chest: [2, 2, 3], head: [0, 6, 4] }, 'io2')
      .pose(1.5, { hips: { p: [-1, -6, 0], r: [-3, 0, 7] }, x: { l1: [-5, 0, 2], l3: [-5, 0, 3] }, xr: { l1: [0, 70, -84], l3: [0, 40, -84] }, chest: [2, 4, -8], head: [0, 8, -12] }, 'in2').pose(1.74, { hips: { p: [-.6, -5.6, 0], r: [-3, 0, 5] } }, 'out')
      .pose(1.98, { hips: { p: [0, -13.2, 0], r: [-1.5, 0, 1.6] }, x: { r0: [6.6, 0, -4], r1: [6, 0, 0], r2: [6.4, 0, 1], r3: [6, 0, 5], l0: [-6.4, 0, -5], l1: [-6.4, 0, 2], l2: [-6, 0, 1], l3: [-6.4, 0, 4] }, xr: { r0: [0, -60, 84], r1: [0, -90, 0], r2: [0, -100, 84], r3: [0, -130, 84], l0: [0, 50, -84], l1: [0, 70, -84], l2: [0, 96, 0], l3: [0, 120, -84] }, spine: [-4, 0, 0], chest: [-14, 0, 2], neck: [-6, 0, 0], head: [-10, 4, 6], r: { jaw: [-20, 0, 0] } }, 'in').pose(2.08, { hips: { p: [0, -12.6, 0], r: [-1.5, 0, 1] }, chest: [-6, 0, 2] }, 'out').pose(2.2, { hips: { p: [0, -13.2, 0], r: [-1.5, 0, 1.4] } }, 'in')
      .pose(2.5, { chest: [-10, 0, 2], head: [6, 0, 4], neck: [2, 0, 0], r: { jaw: [-2, 0, 0] }, lh: { p: [-6, 31, -6.4], f: [.5, -.5, -.7], n: [.1, -.8, .5] }, rh: { p: [9.6, 27, -5], d: [.3, .8, -.5], e: [0, .5, .85] } }, 'io2')
      .pose(3.2, { spine: [-10, 0, 0], chest: [-24, -4, 3], neck: [-20, -4, 0], head: [-26, -6, 8], r: { jaw: [-14, 0, 0] }, lh: { p: [-4.4, 28.4, -8.4], f: [.6, -.3, -.7], n: [.1, -.95, .3] }, rh: { p: [8.4, 24.6, -8], d: [.36, .2, -.9], e: [0, .97, .2] }, s: { sunrel: [.5, .5, .5] } }, 'in2').pose(3.36, { head: [-22, -6, 6], r: { jaw: [-6, 0, 0] } }, 'out').pose(3.6, { head: [-26, -7, 8], r: { jaw: [-12, 0, 0] } }, 'in2').pose(4, { head: [-26, -7, 8] }, 'linear');
    c.layer((t, st) => { const out = [1.0, 1.08, 1.56, 1.66, 1.98, 2.02, 2.06, 3.5]; flames.forEach((n, i) => { const u = t - out[i], k = u < 0 ? 1 : Math.max(G0, 1 - u / .18); if (k < 1) st.set('s:fl' + n, [k, k, k]); else st.add('s:fl' + n, [0, S(t * 19 + i * 2) * .16, 0]); }); }); c.layer(rattle(1.98, 1.4));
  });

  F.clip('victory', { length: 3.6, hold: true, wind: { amp: .8 } }, c => {
    const hop = (t, h, d, ya, yb) => { const rot = (n, y) => { const s = n[0] === 'r' ? 1 : -1, z = Z[+n[1]], a = y * PI / 180, x = s * 7.4; return [x * Math.cos(a) + z * S(a) - x, 0, -x * S(a) + z * Math.cos(a) - z]; }; const X = (y, up) => Object.fromEntries(N.map(n => { const q = rot(n, y); return [n, [q[0], up, q[2]]]; })), R = y => Object.fromEntries(N.map(n => [n, [0, y, 0]])); c.pose(t, { hips: { p: [0, -2, 0], r: [0, ya, 0] }, x: X(ya, 0), xr: R(ya) }, 'in2').pose(t + d / 2, { hips: { p: [0, h, 0], r: [0, (ya + yb) / 2, 0] }, x: X((ya + yb) / 2, h - 1.8), xr: R((ya + yb) / 2) }, 'out').pose(t + d, { hips: { p: [0, -2, 0], r: [0, yb, 0] }, x: X(yb, 0), xr: R(yb) }, 'in'); };
    c.pose(0, S0).pose(.16, { rh: { p: [9, 31, -5], d: [.14, .98, -.1], e: [0, .1, 1] } }); hop(.2, 5, .36, 0, -20); c.pose(.4, { rh: { p: [9, 47, -4], d: [.2, .98, 0], e: [0, 0, 1] }, lh: { p: [-12, 45, -4], f: [-.4, .9, 0], n: [0, 0, -1] }, chest: [6, 0, 0], head: [10, 0, 0], r: { jaw: [-16, 0, 0] } }, 'out'); hop(.64, 5, .36, -20, 20); hop(1.08, 7, .42, 20, 0);
    c.pose(1.72, { hips: { p: [0, 0, 0], r: [0, 0, 0] }, x: all(0, 0, 0), xr: noTurn, rh: { p: [9, 47, -4], d: [.2, .98, 0], e: [0, 0, 1] }, lh: { p: [-12, 45, -4], f: [-.4, .9, 0], n: [0, 0, -1] }, chest: [6, 0, 0], head: [10, 0, 0], r: { jaw: [-10, 0, 0] } }, 'io2')
      // and remembers his dignity
      .pose(2.1, { rh: S0.rh, lh: { p: [-8.6, 36, -6], f: [-.14, .97, -.2], n: [.1, .1, -.99] }, chest: [-2, 0, 0], head: [2, 0, 0], r: { jaw: [0, 0, 0] } }, 'expo').pose(3.6, { hips: { p: [0, 0, 0], r: [0, 0, 0] }, head: [-4, 0, 0], chest: [-3, 0, 0], lh: { p: [-8.6, 36.4, -6.4], f: [-.1, .98, -.2], n: [.1, .1, -.99] } }, 'io2');
    c.layer(flick(3.6)); [.56, 1, 1.5].forEach((a, i) => c.layer(rattle(a, .7 + i * .2)));
  });
})();
