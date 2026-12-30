/*
 * RACKETT - animation set. -Z is forward, +X is his right hand. Lean forward = negative X rotation.
 * Everything happens on the beat: a step is a drum, a knee is a cymbal, a breath is the squeezebox. `bandR` holds the instruments, `sq` how far the squeezebox is open.
 */
(function () {
  const F = Forge, S = Math.sin, C = Math.cos, PI = Math.PI, D = PI / 180, { mix, smooth: sm } = F, G0 = .001, Q = [0, 27.4, -12.8], ghosts = v => Object.fromEntries([0, 1, 2, 3, 4].map(i => ['g' + i, [v, v, v]]));
  const S0 = {
    hips: { p: [0, -.5, 0], r: [2, 0, 0] }, spine: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [-1, 0, 0], fr: { p: [1.2, 0, 0], r: [0, -22, 0] }, fl: { p: [-1.2, 0, 0], r: [0, 22, 0] }, kr: 12, kl: 12,
    rh: { p: [7.4, 27.4, -12.8], d: [0, 1, 0], e: [0, 0, 1] }, er: [.9, -.5, .2], rw: 0, lh: { p: [-9.3, 27.4, -10.9], f: [.7, 0, -.7], n: [.7, 0, .7] }, el: [-.9, -.5, .2], lw: 0, lg: 0, r: { beat: [-24, 0, 0], horn: [0, 0, 0], bird: [0, 0, 0] }, p: { bird: [0, 0, 0] }, s: { ...ghosts(G0), beat: 1, horn: [1, 1, 1] },
  };
  const hero = o => mix(S0, Object.assign({}, o, ...['r', 'p', 's'].filter(k => o[k]).map(k => ({ [k]: Object.assign({}, S0[k], o[k]) }))));
  // e(t): how far open, 0 shut .. 5 wide. lift(t) raises it, hands(t): 1 both hands on it
  const sq = (e, o = {}) => (t, st) => { const v = e(t), dy = o.dy ? o.dy(t) : 0, tilt = o.tilt ? o.tilt(t) : 0, gr = o.gr ? o.gr(t) : 1, gl = o.gl ? o.gl(t) : 1; st.set('p:sq_r', [v, tilt * v * .3, 0]); st.set('p:sq_l', [-v, -tilt * v * .3, 0]); st.set('p:sqb', [0, dy, 0]); for (let i = 0; i < 5; i++) { st.set('p:pl' + i, [(i - 2) * v * .42, (i - 2) * tilt * v * .13, 0]); st.set('s:pl' + i, [1 + v * .4, 1 - v * .012, 1 - v * .012]); } const lerp = (n, to, g) => { const a = st.get(n) || to; st.set(n, a.map((x, i) => x + (to[i] - x) * g)); }; lerp('rh.p', [6.2 + v, 27.4 + dy + tilt * v * .3, -12.8], gr); lerp('lh.p', [-8.1 - v, 27.4 + dy - tilt * v * .3, -10.9], gl); };
  const thump = (list, k = 1) => (t, st) => { let a = 0; list.forEach(b => { const u = t - b; if (u > -.16 && u <= 0) a = Math.max(a, sm((u + .16) / .12) * -.4 + sm((u + .05) / .05) * 1.4); else if (u > 0 && u < .3) a = Math.max(a, 1 - sm(u / .22)); }); st.add('r:beat', [24 * a, 0, 0]); };
  const clash = (list, k = 1) => (t, st) => { let y = 0, r = 0; list.forEach(b => { const u = t - b; if (u > -.1 && u <= 0) y = Math.min(y, -1.9 * sm((u + .1) / .1)); else if (u > 0 && u < .7) { y = Math.min(y, -1.9 * (1 - sm(u / .1))); r += S(u * 40) * 6 * Math.exp(-u * 7) * k; } }); st.add('p:cy_t', [0, y, 0]); st.add('r:cy_t', [r, 0, r * .6]); };
  const blast = (t0, d, k = 1) => (t, st) => { const u = (t - t0) / d; if (u > -.2 && u < 1.2) { const e = sm((u + .1) / .15) * (1 - sm((u - .8) / .3)), w = S((t - t0) * 62) * .03 * e; st.set('s:horn', [1 + e * .1 * k + w, 1 - e * .03 * k + w, 1 + e * .1 * k + w]); st.add('r:horn', [-e * 9 * k, 0, 0]); } };
  const every = (from, step, n) => [...Array(n)].map((_, i) => from + i * step);
  const bob = (len, beats, k) => (t, st) => { const a = t / len * PI * 2 * beats; st.add('hips.p', [0, (C(a) - 1) * .5 * k, 0]); st.add('r:head', [C(a + .6) * 2.4 * k, 0, 0]); };

  F.clip('idle', { length: 4.48, loop: true, wind: { amp: .7 } }, c => {
    const L = 4.48; c.pose(0, S0);
    // the right foot keeps time
    every(0, .56, 8).forEach(t => c.pose(t, { fr: { p: [1.2, 0, 0], r: [0, -22, 0] } }, 'in').pose(t + .3, { fr: { p: [1.2, 1.5, .8], r: [17, -22, 0] } }, 'out')); c.pose(L, S0, 'in');
    c.layer((t, st) => { const a = t / L * PI * 2; st.add('hips.p', [S(a * 2) * 1.1, 0, 0]); st.add('hips.r', [0, 0, S(a * 2) * -2.4]); st.add('spine', [0, S(a) * 3, S(a * 2) * 1.2]); st.add('r:head', [0, S(a) * 7, S(a * 2 + .5) * 4]); });
    c.layer(bob(L, 8, 1)); c.layer(sq(t => 1.9 - 1.7 * C(t / 1.12 * PI * 2), { tilt: t => S(t / 2.24 * PI * 2) * .9 })); c.layer(thump(every(0, 1.12, 5))); c.layer(clash([.84, 3.08], .5));
    // the tenant looks out once per verse
    c.pose(2.7, { p: { bird: [0, 0, 0] }, r: { bird: [0, 0, 0] } }).pose(2.86, { p: { bird: [0, .5, -2.6] }, r: { bird: [0, 24, 0] } }, 'expo').pose(3.3, { p: { bird: [0, .5, -2.6] }, r: { bird: [0, 24, 0] } }, 'linear').pose(3.4, { p: { bird: [0, .5, -2.6] }, r: { bird: [0, -26, 0] } }, 'expo').pose(3.9, { p: { bird: [0, .5, -2.6] }, r: { bird: [0, -26, 0] } }, 'linear').pose(4.06, { p: { bird: [0, 0, 0] }, r: { bird: [0, 0, 0] } }, 'expo');
  });
  F.clip('walk', { length: 1.12, loop: true, wind: { amp: .8, dir: [0, 0, 34] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -.5, 0], r: [3, 0, 0] }, fr: { p: [0, 0, 0], r: [0, -10, 0] }, fl: { p: [0, 0, 0], r: [0, 10, 0] } }));
    c.layer(F.gait(1.12, { duty: .56, stride: 5.4, lift: 3.4, roll: 1.1, width: .2, shift: 0, sway: 0, lat: 1.6, bobY: 1.1, bobPh: .5, hipYaw: 8, hipRoll: 5, nod: 1.6, arm: 0, swordArm: 0 })); c.layer((t, st) => { st.add('hips.r', [0, 0, S(t / 1.12 * PI * 2) * 3.4]); st.add('r:head', [0, 0, -S(t / 1.12 * PI * 2) * 3]); });
    c.layer(sq(t => 1.9 - 1.8 * C(t / 1.12 * PI * 2), { tilt: t => S(t / 1.12 * PI * 2) })); c.layer(thump([0, 1.12])); c.layer(clash([.56], .6));
  });
  F.clip('run', { length: .64, loop: true, wind: { amp: 1, dir: [0, 8, 120] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -1.4, 0], r: [-7, 0, 0] }, spine: [-2, 0, 0], chest: [-2, 0, 0], head: [8, 0, 0], fr: { p: [0, 0, 0], r: [0, 0, 0] }, fl: { p: [0, 0, 0], r: [0, 0, 0] } }));
    c.layer(F.gait(.64, { duty: .4, stride: 7.6, lift: 6, roll: 1.2, width: -.2, shift: -.4, sway: 0, lat: 1.2, bobY: 2, bobPh: 1.5, hipYaw: 10, hipRoll: 5, nod: 2.4, arm: 0, swordArm: 0 })); c.layer(sq(t => 1.6 - 1.5 * C(t / .32 * PI * 2))); c.layer(thump([0, .32, .64])); c.layer(clash([.16, .48], .8)); c.layer((t, st) => st.add('r:horn', [S(t / .32 * PI * 2) * 4, 0, 0]));
  });

  // ------------------------------------------------------------------ BASIC - Oom-Pah. oom .46, pah .8
  F.clip('attack', { length: 1.7, wind: { amp: .8 } }, c => {
    c.pose(0, S0).pose(.28, { hips: { p: [0, .6, 2.2], r: [11, 0, 0] }, spine: [3, 0, 0], chest: [3, 0, 0], head: [0, 0, 0], neck: [-3, 0, 0], fr: { p: [1.2, 3.4, -2], r: [16, -16, 0] } }, 'out')
      .pose(.46, { hips: { p: [0, -2.2, -3], r: [-3, 0, 0] }, spine: [-1, 0, 0], chest: [-1, 0, 0], head: [6, 0, 0], fr: { p: [1.4, 0, -7.4], r: [0, -12, 0] } }, 'in2').pose(.64, { hips: { p: [0, .2, -1.6], r: [12, 0, 0] }, spine: [4, 0, 0], chest: [5, 0, 0], neck: [-4, 0, 0], head: [2, 0, 0], fr: { p: [1.4, 0, -7.4], r: [0, -12, 0] } }, 'io2')
      // belly first
      .pose(.8, { hips: { p: [0, -1.6, -7], r: [-9, 0, 0] }, spine: [-3, 0, 0], chest: [-5, 0, 0], neck: [4, 0, 0], head: [8, 0, 0], fr: { p: [1.4, 0, -7.4], r: [0, -12, 0] }, fl: { p: [-1.2, 1, 1], r: [-22, 22, 0] } }, 'in').pose(1.12, { hips: { p: [0, -1.8, -7], r: [-8, 0, 0] }, spine: [-3, 0, 0], chest: [-5, 0, 0], neck: [4, 0, 0], head: [7, 0, 0], fr: { p: [1.4, 0, -7.4], r: [0, -12, 0] }, fl: { p: [-1.2, 1, 1], r: [-22, 22, 0] } }, 'linear').pose(1.42, { hips: { p: [0, .4, -1.4], r: [4, 0, 0] }, spine: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], fr: { p: [1.2, 2, -2], r: [10, -18, 0] }, fl: { p: [-1.2, 0, 0], r: [0, 22, 0] } }, 'io2').pose(1.7, S0, 'in2');
    c.pose(.7, { p: { bird: [0, 0, 0] } }).pose(.84, { p: { bird: [0, .6, -4.4] } }, 'expo').pose(1.1, { p: { bird: [0, .6, -4.4] } }, 'linear').pose(1.3, { p: { bird: [0, 0, 0] } }, 'io2');
    c.layer(sq(F.track([[0, .2], [.28, 4.6], [.46, 3.4], [.64, 6.4], [.8, 0], [1.14, .1], [1.5, 1.6], [1.7, .2]]))); c.layer(thump([.46, .82])); c.layer(clash([.8], 1.6)); c.layer(blast(.8, .3, 1.6));
  });

  // ------------------------------------------------------------------ ABILITY 1 - Everybody Now. eight beats from .4, half a beat = .2
  F.clip('ability1', { length: 3.6, wind: { amp: .8 } }, c => {
    c.pose(0, S0); const b = .36, t0 = .4;
    // hop to the right, click the heels, hop to the left, click the heels
    for (let i = 0; i < 6; i++) { const s = i % 2 ? -1 : 1, t = t0 + i * b, x = s * 3.4; c.pose(t, { hips: { p: [-x * .6, -2.4, 0], r: [2, -s * 8, -s * 3] }, spine: [0, -s * 4, -s * 3], fr: { p: [1.2 - x * .6, 0, 0], r: [0, -22, 0] }, fl: { p: [-1.2 - x * .6, 0, 0], r: [0, 22, 0] }, head: [2, s * 10, s * 5] }, i ? 'in' : 'io2').pose(t + b * .55, { hips: { p: [x * .5, 4.4, 0], r: [4, s * 6, s * 7] }, spine: [2, s * 4, s * 4], fr: { p: s > 0 ? [2.6 + x * .8, 7.4, -1] : [-1.4, 3.6, 0], r: [4, -30, s > 0 ? 14 : 0] }, fl: { p: s > 0 ? [1.4, 3.6, 0] : [-2.6 + x * .8, 7.4, -1], r: [4, 30, s > 0 ? 0 : -14] }, head: [-6, -s * 8, -s * 7] }, 'out'); }
    c.pose(t0 + 6 * b, { hips: { p: [0, -3.4, 0], r: [-4, 0, 0] }, spine: [-2, 0, 0], chest: [-2, 0, 0], head: [4, 0, 0], fr: { p: [2.4, 0, 0], r: [0, -30, 0] }, fl: { p: [-2.4, 0, 0], r: [0, 30, 0] } }, 'in')
      .pose(2.8, { hips: { p: [0, .4, .8], r: [12, 0, 0] }, spine: [4, 0, 0], chest: [4, 0, 0], neck: [2, 0, 0], head: [10, 0, 0], fr: { p: [2.4, 0, 0], r: [0, -30, 0] }, fl: { p: [-2.4, 0, 0], r: [0, 30, 0] } }, 'out').pose(3.2, { hips: { p: [0, .5, .8], r: [12, 0, 0] }, spine: [4, 0, 0], chest: [4, 0, 0], neck: [2, 0, 0], head: [11, 0, 0] }, 'linear').pose(3.6, S0, 'io2');
    const beats = every(t0, b, 7); c.layer(sq(t => { const u = (t - t0) / b; return t < t0 ? .2 + 3.4 * sm(t / t0) : t < 2.56 ? 1.9 + 1.7 * C(u * PI) : F.track([[2.56, 3.6], [2.74, 0], [2.95, 6.8], [3.3, 6.8], [3.6, .2]])(t); }, { tilt: t => S((t - t0) / b * PI) * 1.4 * (t > t0 && t < 2.56 ? 1 : 0) })); c.layer(thump(beats)); c.layer(clash([...beats.map(x => x + b / 2).slice(0, 6), 2.8], 1)); c.layer(blast(2.8, .4, 1.5));
    c.pose(2.72, { p: { bird: [0, 0, 0] } }).pose(2.86, { p: { bird: [0, .6, -4.4] } }, 'expo').pose(3.2, { p: { bird: [0, .6, -4.4] } }, 'linear').pose(3.4, { p: { bird: [0, 0, 0] } }, 'io2');
  });

  // ------------------------------------------------------------------ ABILITY 2 - The Old Band. shows the drum .8 - 1.9, they rise 1.0 - 1.5, last chord 3.1, they go 3.7
  F.clip('ability2', { length: 4.6, wind: { amp: .7 } }, c => {
    c.pose(0, S0).pose(.3, { hips: { p: [0, -1.4, 0], r: [0, 8, 0] }, head: [2, 10, 0] }, 'io2').pose(.8, { hips: { p: [0, -.4, 0], r: [-3, 0, 0] }, spine: [-2, 0, 0], chest: [-2, 0, 0], head: [-10, 0, 0] }, 'io2').pose(1.8, { hips: { p: [0, -.4, 0], r: [-4, 0, 0] }, spine: [-2, 0, 0], chest: [-2, 0, 0], head: [-12, 0, 0] }, 'linear').pose(2.3, { hips: { p: [0, -.4, 0], r: [2, 0, 0] }, spine: [0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0] }, 'io2')
      .pose(2.9, { hips: { p: [0, -2, .6], r: [6, 0, 0] }, spine: [3, 0, 0], chest: [4, 0, 0], head: [2, 0, 0] }, 'io2').pose(3.1, { hips: { p: [0, .8, -.6], r: [9, 0, 0] }, spine: [4, 0, 0], chest: [6, 0, 0], neck: [3, 0, 0], head: [12, 0, 0] }, 'out').pose(3.6, { hips: { p: [0, .9, -.6], r: [9, 0, 0] }, spine: [4, 0, 0], chest: [6, 0, 0], neck: [3, 0, 0], head: [13, 0, 0] }, 'linear').pose(4.0, { hips: { p: [0, -1, 0], r: [-4, 0, 0] }, spine: [-3, 0, 0], chest: [-3, 0, 0], neck: [-4, 0, 0], head: [-14, 0, 0] }, 'io2').pose(4.6, S0, 'io2');
    c.layer(F.spin([[.24, 0], [.78, 180], [1.86, 180], [2.36, 360]])); c.layer((t, st) => { for (const a of [.24, 1.86]) { const u = (t - a) / .52; if (u > 0 && u < 1) { const f = u * PI * 3; st.add('fr.p', [0, Math.max(0, S(f)) * 1.8, 0]); st.add('fl.p', [0, Math.max(0, -S(f)) * 1.8, 0]); } } });
    const rise = [1, 1.12, 1.24, 1.36, 1.48], go = [3.66, 3.74, 3.82, 3.9, 3.98]; c.layer((t, st) => rise.forEach((a, i) => { const u = (t - a) / .3, v = (t - go[i]) / .22, k = u <= 0 ? G0 : u < 1 ? 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2 : 1, q = v <= 0 ? 1 : v < 1 ? 1 - v * v : G0; st.set('s:g' + i, [Math.max(G0, Math.min(1, k * (.4 + q * .6)) * (q <= G0 ? 0 : 1)), Math.max(G0, k * q), 1]); if (k <= G0 || q <= G0) st.set('s:g' + i, [G0, G0, G0]); const w = (t - 1.2) / .36 * PI + i * 1.3; st.add('r:g' + i, [0, 0, S(w) * 5]); st.add('p:g' + i, [0, Math.abs(S(w)) * 1.2, 0]); }));
    const beats = [.92, 1.28, 1.64, 2.0, 2.36, 2.72, 3.1]; c.layer(sq(t => t < 2.72 ? 1.9 - 1.7 * C((t - .2) / .72 * PI * 2) : F.track([[2.72, 1.8], [2.9, 6.6], [3.1, 0], [3.3, 6.4], [3.7, 6.4], [4.2, 1.2], [4.6, .2]])(t))); c.layer(thump(beats)); c.layer(clash([1.46, 2.18, 2.54, 3.1], 1.2)); c.layer(blast(3.1, .5, 1.5));
    c.pose(3, { p: { bird: [0, 0, 0] } }).pose(3.16, { p: { bird: [0, .6, -4.4] } }, 'expo').pose(4.1, { p: { bird: [0, .6, -4.4] }, r: { bird: [0, 0, 0] } }, 'linear').pose(4.24, { r: { bird: [0, 40, 0] } }, 'expo').pose(4.5, { p: { bird: [0, 0, 0] }, r: { bird: [0, 0, 0] } }, 'io2');
  });

  F.clip('hit', { length: .7, wind: { amp: .5 } }, c => {
    c.pose(0, S0).pose(.08, { hips: { p: [0, -1.4, 2.4], r: [9, -5, 4] }, spine: [4, 0, 2], chest: [5, -3, 2], neck: [3, 0, 2], head: [10, -10, 8], fl: { p: [-1.2, 1.2, 1], r: [10, 22, 0] }, r: { horn: [8, 0, 6] } }, 'out').pose(.3, { hips: { p: [0, -.8, .4], r: [-2, 2, -2] }, spine: [-1, 0, 0], chest: [-2, 2, -1], head: [-4, 4, -4], fl: { p: [-1.2, 0, 0], r: [0, 22, 0] }, r: { horn: [-4, 0, -3] } }, 'io2').pose(.7, S0, 'io2');
    c.layer(sq(F.track([[0, .2], [.08, 5], [.2, .4], [.4, 2], [.7, .2]]), { tilt: t => S(t * 20) * (1 - t / .7) * 2 })); c.layer(thump([.1])); c.layer(clash([.08], 2));
  });

  // ------------------------------------------------------------------ DEATH. goes over backwards onto his own drum, legs in the air, last note goes on a little. holds
  F.clip('death', { length: 4.2, hold: true, wind: { amp: .2 } }, c => {
    const T3 = window.THREE || F.R.T, ang = F.track([[.5, 0], [.62, 5], [1.14, 62], [1.3, 58], [1.56, 91], [1.68, 86], [1.8, 90], [4.2, 90]]);
    c.pose(0, S0).pose(.1, { hips: { p: [0, -1.4, 2.4], r: [9, -5, 4] }, chest: [5, -3, 2], head: [10, -10, 8] }, 'out').pose(.5, { hips: { p: [0, -1, .8], r: [4, 0, -3] }, chest: [2, 2, -1], head: [-6, 6, -6], fr: { p: [1.2, 0, 1], r: [0, -22, 0] }, fl: { p: [-1.2, 0, -1], r: [0, 22, 0] } }, 'io2')
      .pose(1.14, { hips: { p: [0, -.6, 0], r: [0, 0, 0] }, fr: { p: [2, 1, -5], r: [30, -22, 0] }, fl: { p: [-2, 2, -6], r: [30, 22, 0] }, head: [-14, 0, 0], neck: [-6, 0, 0], chest: [0, 0, 0] }, 'in2').pose(1.56, { fr: { p: [2.4, 6, -7], r: [20, -30, 0] }, fl: { p: [-2.4, 7, -8], r: [20, 30, 0] }, head: [10, 0, 0], neck: [6, 0, 0], s: { beat: 1 } }, 'io2').pose(1.561, { s: { beat: G0 } }, 'linear').pose(1.9, { fr: { p: [3, 7.4, 5], r: [0, -40, 0] }, fl: { p: [-3, 5, 1], r: [14, 40, 0] }, head: [4, 0, 0] }, 'in2')
      .pose(2.3, { fr: { p: [3, 8, 9], r: [-20, -40, 0] }, fl: { p: [-3, 8, 8.4], r: [-20, 40, 0] }, rh: { p: [15, 30, 6], d: [.2, .4, -.9], e: [0, .9, .4] }, er: [.7, 0, .7], head: [6, 14, 8], neck: [4, 4, 0] }, 'in2').pose(3.4, { lh: { p: [-15, 29, 5], f: [-.6, -.3, .74], n: [0, .92, .4] }, el: [-.7, 0, .7], head: [6, 20, 10] }, 'io2').pose(4.2, { rh: { p: [15.4, 30, 8], d: [.2, .4, -.9], e: [0, .9, .4] }, lh: { p: [-15.4, 29, 8], f: [-.6, -.3, .74], n: [0, .92, .4] }, fr: { p: [3, 8, 9], r: [-20, -40, 0] }, fl: { p: [-3, 8, 8.4], r: [-20, 40, 0] }, head: [6, 22, 10] }, 'io2');
    // the tenant comes out to see what happened
    c.pose(2.6, { p: { bird: [0, 0, 0] }, r: { bird: [0, 0, 0] } }).pose(2.9, { p: { bird: [0, 1, -5] } }, 'out').pose(3.1, { p: { bird: [0, 1, -5] }, r: { bird: [0, 0, 0] } }).pose(3.24, { r: { bird: [-14, 46, 0] } }, 'expo').pose(3.7, { r: { bird: [-14, 46, 0] } }, 'linear').pose(3.84, { r: { bird: [-24, 30, -16] } }, 'expo').pose(4.2, { p: { bird: [0, 1, -5] }, r: { bird: [-24, 30, -16] } }, 'linear');
    c.layer(sq(F.track([[0, .2], [.1, 5], [.4, 1], [1.14, 1.4], [1.5, 6], [1.62, 2], [2.4, 3], [4, 0]]), { gr: t => 1 - sm((t - 1.9) / .3), gl: t => 1 - sm((t - 2.7) / .4) })); c.layer(thump([.12])); c.layer(clash([.1, 1.14, 1.56, 1.7], 2));
    c.layer(F.carry(t => { const a = ang(t) * D, k = C(a), s = S(a), lift = Math.max(0, -Math.min(15.4 * k - 11.1 * s, 42.6 * k - 11.1 * s)); return a < 1e-4 ? null : { q: new T3.Quaternion().setFromAxisAngle(new T3.Vector3(0, 1, 0), sm((t - .7) / .9) * 62 * D).multiply(new T3.Quaternion().setFromAxisAngle(new T3.Vector3(1, 0, 0), a)), pivot: [0, 0, 8], move: [-12 * sm((t - .7) / .9), lift, -8 * sm((t - .6) / 1.1)] }; }));
  });

  F.clip('victory', { length: 3.8, hold: true, wind: { amp: .8 } }, c => {
    c.pose(0, S0).pose(.24, { hips: { p: [0, -3, 0], r: [-4, 0, 0] } }, 'io2').pose(.52, { hips: { p: [0, 6, 0], r: [6, 0, 0] }, spine: [3, 0, 0], head: [8, 0, 0], fr: { p: [4.4, 6.6, 0], r: [0, -40, 16] }, fl: { p: [-4.4, 6.6, 0], r: [0, 40, -16] } }, 'out').pose(.8, { hips: { p: [0, -3.4, 0], r: [-3, 0, 0] }, spine: [0, 0, 0], head: [2, 0, 0], fr: { p: [2.6, 0, 0], r: [0, -30, 0] }, fl: { p: [-2.6, 0, 0], r: [0, 30, 0] } }, 'in').pose(1.1, { hips: { p: [0, .4, .6], r: [10, 0, 0] }, spine: [4, 0, 0], chest: [4, 0, 0], neck: [2, 0, 0], head: [10, 0, 0], fr: { p: [2.6, 0, 0], r: [0, -30, 0] }, fl: { p: [-2.6, 0, 0], r: [0, 30, 0] } }, 'out').pose(1.9, { hips: { p: [0, .4, .6], r: [10, 0, 0] }, spine: [4, 0, 0], chest: [4, 0, 0], neck: [2, 0, 0], head: [11, 0, 0], lh: S0.lh, el: S0.el }, 'linear')
      // bows. one hand for the public, and the public applauds
      .pose(2.5, { hips: { p: [0, -1.6, 3.4], r: [-24, 0, 0] }, spine: [-6, 0, 0], chest: [-8, 0, 0], neck: [-6, 0, 0], head: [-14, 0, 0], lh: { p: [-20, 35, -6], f: [-.86, .3, -.4], n: [.2, .1, -.97] }, el: [-.7, -.7, 0] }, 'io2').pose(3.0, { hips: { p: [0, -1.6, 3.4], r: [-25, 0, 0] }, spine: [-6, 0, 0], chest: [-8, 0, 0], neck: [-6, 0, 0], head: [-15, 0, 0], lh: { p: [-20, 35, -6], f: [-.86, .3, -.4], n: [.2, .1, -.97] } }, 'linear').pose(3.5, { hips: { p: [0, -.4, 0], r: [4, 0, 0] }, spine: [0, 0, 0], chest: [2, 0, 0], neck: [0, 0, 0], head: [4, -8, 4] }, 'io2').pose(3.8, { head: [5, -8, 4], hips: { p: [0, -.4, 0], r: [4, 0, 0] } }, 'io2');
    c.pose(.9, { p: { bird: [0, 0, 0] } }).pose(1.16, { p: { bird: [0, .6, -4.4] } }, 'expo').pose(2.5, { p: { bird: [0, .6, -4.4] }, r: { bird: [0, 0, 0] } }).pose(2.7, { r: { bird: [-26, 0, 0] } }, 'io2').pose(3, { r: { bird: [-26, 0, 0] } }, 'linear').pose(3.3, { r: { bird: [0, 0, 0] } }, 'io2').pose(3.8, { p: { bird: [0, .6, -4.4] }, r: { bird: [0, 20, 0] } });
    c.layer(sq(F.track([[0, .2], [.24, 5], [.52, .4], [.8, 5.4], [1, 0], [1.2, 7], [1.9, 7], [2.4, .6], [3.8, .6]]), { gl: t => 1 - sm((t - 2) / .25) })); c.layer(thump([.24, .8, 1.1])); c.layer(clash([.52, 1.1], 1.4)); c.layer(blast(1.1, .7, 1.4));
  });
})();
