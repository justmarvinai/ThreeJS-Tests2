/*
 * POSY AND THE COLONEL - animation set. -Z is forward, +X is her right hand. Lean forward = negative X rotation.
 * neck(a, b, c, h) bends the goose's neck; wings(spread, lift, twist, tip) opens both wings (spread 0..1, lift in degrees).
 */
(function () {
  const F = Forge, S = Math.sin, C = Math.cos, PI = Math.PI, { mix, smooth: sm, track } = F;
  const wings = (k, lift = 0, tw = 0, tip = 0) => ({ wing_r: [0, 94 * k, lift], wing_l: [0, -94 * k, -lift], wingp_r: [0, 0, -tw], wingp_l: [0, 0, tw], wtip_r: [0, -tip, 0], wtip_l: [0, tip, 0] });
  const neck = (a, b, c, h, y = 0, j = 0) => ({ gneck1: [a, y * .3, 0], gneck2: [b, y * .3, 0], gneck3: [c, y * .4, 0], ghead: [h, 0, 0], gjaw: [-j, 0, 0] });
  const rod = (p, d) => ({ p: [p[0], p[1] + 2.6, p[2]], d, e: [0, -d[2], d[1]] });
  const S0 = {
    hips: { p: [0, -1.5, 0], r: [2, 10, 0] }, spine: [-1, -2, 0], chest: [-2, -2, 0], neck: [0, -2, 0], head: [2, -4, 0],
    fr: { p: [.6, 0, -.8], r: [0, -14, 0] }, fl: { p: [-.6, 0, 1], r: [0, 14, 0] }, kr: 180, kl: 180,
    rh: rod([9, 29, -4.4], [.16, .3, -.94]), er: [.9, -.5, .2], rw: 0, lh: { p: [-3.4, 30.2, -5.4], f: [.5, -.3, -.8], n: [.6, -.7, .2] }, el: [-.9, -.4, .2], lw: 0, lg: 0,
    r: Object.assign({}, neck(-46, 14, 22, 10), wings(0), { rleg_r: [0, 0, 0], rleg_l: [0, 0, 0], rshin_r: [0, 0, 0], rshin_l: [0, 0, 0] }), p: { spine: [0, 0, 0] },
  };
  const hero = o => mix(S0, o);
  const flap = (w, amp, k = t => 1) => (t, st) => { const a = S(w(t)) * amp * k(t), b = C(w(t)) * amp * .5 * k(t); ['r', 'l'].forEach((s, i) => { const g = i ? -1 : 1; st.add('r:wing_' + s, [0, 0, g * a]); st.add('r:wtip_' + s, [0, g * b * .3, 0]); st.add('r:wingp_' + s, [0, 0, g * b * .7]); }); };
  // geese walk with their necks. every step pushes the head forward, then the body catches up
  const pump = (L, k, n = 2) => (t, st) => { const w = t / L * 2 * PI * n; st.add('r:gneck1', [S(w) * -7 * k, 0, 0]); st.add('r:gneck2', [S(w - .5) * 4 * k, 0, 0]); st.add('r:gneck3', [S(w - .8) * 5 * k, 0, 0]); st.add('r:ghead', [S(w) * -2 * k, 0, 0]); };
  const jog = (L, k) => (t, st) => { const w = t / L * 4 * PI; st.add('p:spine', [0, Math.max(0, S(w + .4)) * k, 0]); st.add('r:chest', [S(w) * 2 * k, 0, 0]); ['r', 'l'].forEach((s, i) => st.add('r:rshin_' + s, [S(w + i) * 8 * k, 0, 0])); };

  // open wings reach further than folded ones have any right to
  const grow = (t, st) => ['r', 'l'].forEach(s => { const k = Math.min(1, Math.abs(st.get('r:wing_' + s, [0, 0, 0])[1]) / 94); st.set('s:wing_' + s, [1, 1 + .22 * k, 1 + .5 * k]); });

  F.clip('idle', { length: 5.6, loop: true, wind: { amp: .7 } }, c => {
    c.pose(0, S0).pose(1.1, S0)
      // the goose tries for the lantern. it is always just out of reach
      .pose(1.5, { r: neck(-52, 6, 30, 12, -16) }, 'io2').pose(1.62, { r: neck(-74, -6, 40, 26, -20, 26), hips: { p: [0, -1.9, -1], r: [-2, 9, 0] } }, 'in2').pose(1.72, { r: neck(-72, -4, 40, 24, -20, 0), rh: rod([9.4, 30.6, -4], [.2, .42, -.88]) }, 'out').pose(1.95, { r: neck(-56, 6, 32, 14, -14) }, 'io2')
      .pose(2.4, { r: neck(-34, 14, 16, 2, 0), hips: { p: [0, -1.4, 0], r: [2, 10, 0] }, rh: rod([9, 29, -4.4], [.16, .3, -.94]) }, 'io2')
      // looks round at her: was that you
      .pose(2.9, { r: neck(-14, 10, 10, -4, 96), head: [-8, 6, -4], chest: [-4, 0, 0] }, 'io2').pose(3.7, { r: neck(-13, 10, 9, -6, 100), head: [-8, 8, -8] }, 'sine')
      .pose(4.2, { r: neck(-46, 14, 22, 10, 0), head: [2, -4, 0], chest: [-2, -2, 0] }, 'io2').pose(4.5, { r: Object.assign(neck(-34, 15, 17, 4, 0), wings(.16, 6)) }, 'io2').pose(4.72, { r: wings(.05, -4) }, 'io2').pose(4.9, { r: wings(.12, 4) }, 'io2').pose(5.2, { r: wings(0) }, 'io2').pose(5.6, S0, 'sine');
    c.layer(F.breathe(5.6, .6)); c.layer((t, st) => { const u = (t - 4.4) / .8; if (u > 0 && u < 1) { const k = S(u * PI); st.add('hips.r', [0, 0, S(u * 26) * 3 * k]); st.add('r:tail', [0, S(u * 34) * 16 * k, 0]); } });
  });
  F.clip('walk', { length: .84, loop: true, wind: { amp: .8, dir: [0, 0, 46] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -1.4, 0], r: [0, 0, 0] }, spine: [0, 0, 0], chest: [-2, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] }));
    c.layer(F.gait(.84, { duty: .6, stride: 3.4, lift: 2, roll: .8, width: -.9, shift: 0, sway: 0, lat: 1.5, bobY: .5, bobPh: .4, hipYaw: 8, hipRoll: 8, nod: 1.4, arm: .4, swordArm: .4 })); c.layer(pump(.84, 1)); c.layer(jog(.84, .35)); c.layer((t, st) => { const w = t / .84 * 2 * PI; st.add('r:tail', [0, S(w) * 14, 0]); st.add('r:head', [0, 0, -S(w + .3) * 3]); });
  });
  F.clip('run', { length: .46, loop: true, wind: { amp: 1, dir: [0, 6, 170] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -1.2, 0], r: [-8, 0, 0] }, spine: [-6, 0, 0], chest: [-8, 0, 0], neck: [4, 0, 0], head: [14, 0, 0], rh: rod([8.6, 29.6, -5], [.12, .42, -.9]), r: Object.assign(neck(-66, 2, 24, 26, 0, 10), wings(.62, 12, 34, 10)) }));
    c.layer(F.gait(.46, { duty: .4, stride: 5.4, lift: 3.6, roll: 1, width: -1, shift: 0, sway: 0, lat: .9, bobY: 1.2, bobPh: 1.5, hipYaw: 9, hipRoll: 6, nod: 2, arm: .5, swordArm: .6 })); c.layer(pump(.46, .5)); c.layer(jog(.46, 1)); c.layer(flap(t => t / .46 * 2 * PI, 26));
    c.layer(grow);
  });

  // ------------------------------------------------------------------ BASIC - Honk. impact .5
  F.clip('attack', { length: 1.4, wind: { amp: .6 } }, c => {
    c.pose(0, S0)
      .pose(.28, { hips: { p: [0, -2, 3.4], r: [15, 4, 0] }, spine: [-6, 0, 0], chest: [-6, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], r: Object.assign(neck(4, 34, -26, -34, 0, 0), wings(.8, 26, 0, 0)), fl: { p: [-.8, 0, 2.4], r: [0, 14, 0] } }, 'out')
      .pose(.4, { hips: { p: [0, -2.4, 4], r: [18, 4, 0] }, r: Object.assign(neck(8, 40, -34, -36, 0, 0), wings(.9, 34, 0, 0)) }, 'sine')
      .pose(.5, { hips: { p: [0, -2, -5.4], r: [-10, 2, 0] }, spine: [2, 0, 0], chest: [-4, 0, 0], neck: [3, 0, 0], head: [8, 0, 0], r: Object.assign(neck(-70, -14, 6, 80, 0, 40), wings(1, -16, 0, 10)), fr: { p: [.6, 0, -6.4], r: [0, -10, 0] }, rh: rod([10, 30.4, -3.4], [.3, .56, -.77]), lh: { p: [-3.8, 30.6, -4.6], f: [.5, -.3, -.8], n: [.6, -.7, .2] } }, 'in')
      .pose(.62, { hips: { p: [0, -2.2, -5.8], r: [-12, 2, 0] }, r: Object.assign(neck(-72, -14, 4, 78, 0, 36), wings(1, 14, 0, 0)) }, 'out').pose(.76, { r: Object.assign(neck(-66, -10, 6, 66, 0, 20), wings(.9, -8, 0, 4)), hips: { p: [0, -2, -5], r: [-8, 3, 0] } }, 'io2')
      .pose(1.04, { hips: { p: [0, -1.2, -1.4], r: [3, 8, 0] }, spine: [-2, -2, 0], chest: [-2, -2, 0], head: [4, -4, 3], r: Object.assign(neck(-24, 14, 12, -4, 0, 0), wings(.3, 8, 0, 0)), fr: { p: [.6, 1.4, -2.6], r: [-10, -12, 0] }, fl: { p: [-.6, 0, 1], r: [0, 14, 0] }, rh: rod([9, 29.4, -4.4], [.16, .34, -.93]) }, 'io2')
      .pose(1.4, S0, 'io2');
    c.layer(grow);
  });

  // ------------------------------------------------------------------ ABILITY - Wild Goose Chase. paws .5/.72, one lap of the field .86-2.5, skids, reports for duty 3.0
  F.clip('ability1', { length: 3.9, wind: { amp: 1, dir: [0, 4, 60] } }, c => {
    const lapT = [[.86, 0], [2.52, 360]], run = t => sm((t - .8) / .2) * (1 - sm((t - 2.34) / .2)), ph = t => (t - .8) / .34 * 2 * PI;
    c.pose(0, S0)
      .pose(.3, { rh: rod([9.6, 32, -4], [.1, .66, -.74]), hips: { p: [0, -1.2, .6], r: [6, 0, 0] }, spine: [2, 0, 0], chest: [2, 0, 0], head: [4, 0, 0], r: Object.assign(neck(-12, 20, 4, -10, 0, 0), wings(.2, 6)) }, 'io2')
      .pose(.42, { fr: { p: [.6, 2.6, -4], r: [14, -14, 0] }, r: Object.assign(neck(-48, 4, 20, 14, 0, 12), wings(.5, 20)), hips: { p: [0, -2.2, 1], r: [-4, 0, 0] } }, 'io2').pose(.52, { fr: { p: [.6, 0, 3], r: [-24, -14, 0] } }, 'in2').pose(.62, { fr: { p: [.6, 2.6, -4], r: [14, -14, 0] } }, 'io2').pose(.74, { fr: { p: [.6, 0, 3], r: [-24, -14, 0] }, spine: [-6, 0, 0], chest: [-8, 0, 0], head: [12, 0, 0] }, 'in2')
      .pose(.9, { fr: { p: [0, 0, 0], r: [0, 0, 0] }, fl: { p: [0, 0, 0], r: [0, 0, 0] }, hips: { p: [0, -1, 0], r: [-12, 0, 0] }, r: Object.assign(neck(-70, 0, 20, 34, 0, 26), wings(.95, 4, 30, 8)), rh: rod([8.6, 30.6, -5], [.1, .5, -.86]) }, 'in2')
      .pose(1.3, { hips: { p: [0, -1, 0], r: [-12, 0, 9] } }, 'io2').pose(2.2, { hips: { p: [0, -1, 0], r: [-12, 0, 9] }, r: Object.assign(neck(-70, 0, 20, 34, 0, 20), wings(.95, 4, 30, 8)) }, 'linear')
      // brakes
      .pose(2.46, { hips: { p: [0, -2.6, 2.4], r: [20, 0, 0] }, spine: [-14, 0, 0], chest: [-10, 0, 0], head: [10, 0, 0], fr: { p: [1, 0, -6], r: [26, -10, 0] }, fl: { p: [-1, 0, -5], r: [26, 10, 0] }, r: Object.assign(neck(-10, 24, 4, -14, 0, 0), wings(1, 20, 0, 0)) }, 'out').pose(2.7, { hips: { p: [0, -2.4, 2], r: [16, 0, 0] } }, 'sine')
      .pose(2.86, { hips: { p: [0, -2.4, 0], r: [-4, 4, 0] }, spine: [-3, 0, 0], chest: [-4, 0, 0], head: [4, 0, 0], fr: { p: [.6, 0, -.8], r: [0, -14, 0] }, fl: { p: [-.6, 0, 1], r: [0, 14, 0] }, r: Object.assign(neck(-44, 10, 10, 10, 0, 0), wings(.6, -10)) }, 'io2')
      .pose(3, { hips: { p: [0, -.6, -.6], r: [12, 6, 0] }, spine: [0, 0, 0], chest: [3, 0, 0], head: [8, 0, 0], r: Object.assign(neck(-8, 0, -4, 26, 0, 42), wings(1, 34, 0, 0)), rh: rod([10, 38, -2], [.3, .94, -.16]), lh: { p: [-9.6, 42.6, -.6], f: [-.3, .95, 0], n: [.4, 0, -.9] } }, 'out').pose(3.3, { r: Object.assign(neck(-10, 0, -4, 24, 0, 36), wings(1, 26, 0, 6)), rh: rod([10, 37.4, -2], [.32, .93, -.16]) }, 'sine')
      .pose(3.9, S0, 'io2');
    c.layer(F.topple(lapT, [0, 1, 0], [-14, 0, 0]));
    c.layer((t, st) => { const k = run(t); if (k <= 0) return; ['fr', 'fl'].forEach((f, i) => { const w = ph(t) + i * PI, y = Math.max(0, S(w)); st.add(f + '.p', [(i ? 1 : -1) * .9 * k, y * 4.4 * k, C(w) * 6 * k]); st.add(f + '.r', [(S(w) > 0 ? -44 * S(w) : 0) * k, 0, 0]); }); st.add('hips.p', [0, (Math.abs(S(ph(t))) * 2 - .6) * k, 0]); st.add('hips.r', [S(ph(t) * 2) * 2 * k, C(ph(t)) * 6 * k, S(ph(t)) * 4 * k]); st.add('p:spine', [0, Math.max(0, S(ph(t) * 2 + 1)) * 1.3 * k, 0]); st.add('r:head', [S(ph(t) * 2) * 3 * k, 0, S(ph(t)) * 4 * k]); const hop = S(Math.min(1, Math.max(0, (t - 1.5) / .42)) * PI); st.add('hips.p', [0, hop * 9, 0]); st.add('fr.p', [0, hop * 8, 0]); st.add('fl.p', [0, hop * 8, 0]); });
    c.layer(flap(t => (t - .8) * 27, 34, t => run(t))); c.layer(flap(t => (t - 2.9) * 30, 12, t => sm((t - 2.94) / .08) * (1 - sm((t - 3.3) / .3))));
    c.layer(grow);
  });

  F.clip('hit', { length: .62, wind: { amp: .4 } }, c => {
    c.pose(0, S0)
      .pose(.08, { hips: { p: [.3, -1.8, 2.8], r: [10, 4, 5] }, spine: [5, 0, 5], chest: [6, 2, 5], neck: [3, 0, 2], head: [8, 6, 8], r: Object.assign(neck(-6, 26, -4, -18, 22, 30), wings(.7, 20, 0, 0)), rh: rod([10.4, 31, -2.4], [.3, .7, -.65]) }, 'out')
      .pose(.24, { hips: { p: [.1, -2.2, .8], r: [-4, 8, -2] }, spine: [-4, 0, -2], chest: [-6, 0, -2], neck: [-2, 0, 0], head: [-4, 0, -4], r: Object.assign(neck(-48, 12, 20, 14, 0, 6), wings(.4, -10, 0, 0)) }, 'io2')
      .pose(.62, S0, 'io2');
    c.layer(grow);
  });

  // ------------------------------------------------------------------ DEATH. The Colonel sits down, properly, and does not get up. She holds on. holds
  F.clip('death', { length: 3.6, hold: true, wind: { amp: .2 } }, c => {
    c.pose(0, S0)
      .pose(.12, { hips: { p: [.3, -1.8, 2.8], r: [11, 4, 6] }, spine: [6, 0, 5], chest: [7, 2, 5], neck: [3, 0, 2], head: [8, 6, 8], r: Object.assign(neck(-2, 28, -6, -20, 26, 36), wings(.9, 24, 0, 0)), rh: rod([11, 31, -1.4], [.4, .7, -.6]) }, 'out')
      .pose(.55, { hips: { p: [0, -3, -1], r: [-4, 8, -7] }, spine: [-3, 0, 5], chest: [-4, 0, 4], neck: [0, 0, 0], head: [-2, 0, 4], r: Object.assign(neck(-52, 8, 22, 12, -20, 10), wings(.6, -14, 0, 0)), rh: rod([9.6, 29, -4], [.3, .4, -.87]), fl: { p: [-1.4, 0, -2.4], r: [0, 16, 0] } }, 'io2')
      .pose(.95, { hips: { p: [0, -4.4, 1], r: [4, 6, 6] }, spine: [-4, 0, -4], chest: [-5, 0, -4], head: [-4, 0, -5], r: Object.assign(neck(-26, 14, 14, 0, 14, 0), wings(.7, 10, 0, 0)) }, 'sine')
      // down
      .pose(1.3, { hips: { p: [0, -10.8, 1], r: [2, 6, 1] }, spine: [-6, 0, 0], chest: [-8, 0, 0], neck: [-4, 0, 0], head: [-8, 0, 0], fr: { p: [3, .4, -3], r: [6, -30, 0] }, fl: { p: [-3, .4, -2.6], r: [6, 30, 0] }, r: Object.assign(neck(-44, 12, 20, 6, 8, 0), wings(.5, -22, 0, 0), { rleg_r: [30, 0, 0], rleg_l: [30, 0, 0], rshin_r: [-24, 0, 24], rshin_l: [-24, 0, -24] }) }, 'in').pose(1.44, { hips: { p: [0, -10.4, 1], r: [1, 6, 1] }, r: wings(.42, -16, 0, 0) }, 'out')
      .pose(2, { r: Object.assign(neck(-60, -6, 18, 20, -16, 0), wings(.34, -20, 0, 0)), rh: rod([10, 26, -3], [.4, -.1, -.9]), chest: [-12, 0, 2], head: [-10, 0, 3], hips: { p: [0, -10.8, 1], r: [1, 6, 1] } }, 'io2')
      .pose(2.7, { r: Object.assign(neck(-96, -20, 8, 58, -30, 0), wings(.3, -22, 0, 0)), spine: [-20, 0, -3], chest: [-26, 4, -3], neck: [-10, 0, -4], head: [-14, 20, -8], rh: rod([10.4, 22.6, -2], [.5, -.34, -.8]), lh: { p: [-7.4, 24.6, -5], f: [.1, -.95, -.2], n: [.95, 0, .2] } }, 'io2')
      .pose(3.6, { r: Object.assign(neck(-99, -22, 6, 62, -34, 0), wings(.26, -23, 0, 0)), spine: [-22, 0, -3], chest: [-28, 4, -3], head: [-15, 22, -9] }, 'sine');
    c.layer(grow);
  });

  // ------------------------------------------------------------------ VICTORY. holds
  F.clip('victory', { length: 3.5, hold: true, wind: { amp: .9 } }, c => {
    c.pose(0, S0)
      .pose(.24, { hips: { p: [0, -3, .6], r: [-6, 6, 0] }, spine: [-3, 0, 0], chest: [-5, 0, 0], head: [0, 0, 0], r: Object.assign(neck(-50, 10, 14, 14, 0, 0), wings(.3, -14)) }, 'io2')
      .pose(.42, { hips: { p: [0, 1.4, -.4], r: [14, 4, 0] }, spine: [2, 0, 0], chest: [4, 0, 0], head: [8, 0, 0], r: Object.assign(neck(-4, -2, -4, 26, 0, 44), wings(1, 38)), rh: rod([10, 38.4, -2], [.28, .95, -.12]), lh: { p: [-9.6, 42.6, -.6], f: [-.3, .95, 0], n: [.4, 0, -.9] }, p: { spine: [0, 2.4, 0] } }, 'out')
      .pose(1.3, { hips: { p: [0, -.8, 0], r: [10, 4, 0] }, r: Object.assign(neck(-6, -2, -4, 24, 0, 38), wings(1, 26)), p: { spine: [0, 0, 0] } }, 'sine')
      // she hugs him. he allows it
      .pose(1.8, { hips: { p: [0, -1.5, 0], r: [2, 10, 0] }, spine: [-8, 0, 0], chest: [-12, -4, 0], neck: [-2, 0, 0], head: [2, -4, 0], r: Object.assign(neck(-26, 24, 12, -8, 0, 0), wings(.1, 0)), rh: rod([9.4, 31, -4.4], [.24, .6, -.76]), lh: { p: [-3.2, 34.6, -8.4], f: [.7, .4, -.6], n: [.5, -.3, .8] } }, 'io2')
      .pose(2.2, { chest: [-18, -6, 4], head: [4, -10, 14], lh: { p: [-1.6, 36.6, -9.4], f: [.9, .1, -.3], n: [.1, -.8, .5] }, r: Object.assign(neck(-22, 28, 10, -14, 0, 0), wings(0)) }, 'io2').pose(2.5, { lh: { p: [-1.8, 37.6, -8.4], f: [.9, .2, -.2], n: [.1, -.8, .5] } }, 'io2').pose(2.75, { lh: { p: [-1.6, 36.6, -9.4], f: [.9, .1, -.3], n: [.1, -.8, .5] } }, 'io2')
      .pose(3.5, { r: neck(-22, 28, 10, -13, -8, 0), head: [4, -10, 16] }, 'sine');
    c.layer(flap(t => (t - .4) * 26, 16, t => sm((t - .36) / .1) * (1 - sm((t - 1.2) / .4))));
    c.layer(grow);
  });
})();
