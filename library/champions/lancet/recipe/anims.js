/*
 * LANCET - animation set. -Z is forward, +X is his right hand. Lean forward = negative X rotation.
 * He moves like glass: nothing, then all at once, then nothing. Fast eases, hard stops, a short ringing afterwards. Weapon +Z (`e`) is a cutting edge, its flat face looks along d x e.
 * `BRK` scales the whole knight to nothing while his pieces are effects.
 */
(function () {
  const F = Forge, S = Math.sin, PI = Math.PI, { mix, smooth: sm } = F, G0 = .001;
  const sw = (p, d, e) => ({ p, d, e: e || [1, 0, 0] });
  const S0 = {
    hips: { p: [0, -.6, .2], r: [1, -12, 0] }, spine: [0, 2, 0], chest: [1, 5, 0], neck: [0, 2, 0], head: [-1, 5, 0], fr: { p: [1.4, 0, 1.8], r: [0, -24, 0] }, fl: { p: [-.8, 0, -1.8], r: [0, 8, 0] }, kr: 0, kl: 0,
    rh: sw([15, 24.6, -4.4], [.17, .985, -.02]), er: [.9, -.4, .4], rw: 0, lh: { p: [-9.4, 26, -4.4], f: [.5, -.72, -.5], n: [.86, .2, .4] }, el: [-.9, -.5, .4], lw: 0, lg: 0, s: { grave: G0, hips: 1 },
  };
  const hero = o => mix(S0, Object.assign({}, o, o.s ? { s: Object.assign({}, S0.s, o.s) } : {}));
  // the ringing of glass after a stop
  const ring = (t0, k, f = 74) => (t, st) => { const u = t - t0; if (u > 0 && u < .6) { const w = Math.exp(-u * 8) * k; st.add('rh.p', [S(u * f) * .34 * w, 0, S(u * f * .8) * .3 * w]); st.add('r:head', [0, S(u * f * .9) * 1.6 * w, 0]); st.add('r:chest', [S(u * f) * .8 * w, 0, 0]); } };
  const gone = (c, a, b) => { c.pose(a - .001, { s: { hips: 1 } }, 'linear').pose(a, { s: { hips: G0 } }, 'linear').pose(b - .001, { s: { hips: G0 } }, 'linear').pose(b, { s: { hips: 1 } }, 'linear'); };

  F.clip('idle', { length: 6, loop: true, wind: { amp: .7 } }, c => {
    c.pose(0, S0).pose(1.5, S0).pose(1.66, { head: [0, -14, 0], neck: [0, -5, 0] }, 'expo').pose(2.3, { head: [0, -14, 0], neck: [0, -5, 0], lh: S0.lh, el: S0.el, chest: [1, 5, 0] })
      // looks through his own arm to see whether it is still empty
      .pose(2.62, { lh: { p: [-6.6, 41, -10.6], f: [.2, .96, -.1], n: [.2, 0, 1] }, el: [-.95, -.4, .1], head: [-5, 14, 3], neck: [-2, 6, 0], chest: [0, 9, 0] }, 'out').pose(3.5, { lh: { p: [-6.6, 41, -10.6], f: [.2, .96, -.1], n: [.2, 0, 1] }, head: [-5, 14, 3], neck: [-2, 6, 0] }, 'linear').pose(3.66, { lh: { p: [-6.6, 41, -10.6], f: [.1, .96, -.1], n: [-.6, 0, .8] }, head: [-6, 16, -3] }, 'expo').pose(4.3, { lh: { p: [-6.6, 41, -10.6], f: [.1, .96, -.1], n: [-.6, 0, .8] }, head: [-6, 16, -3], neck: [-2, 6, 0], chest: [0, 9, 0], el: [-.95, -.4, .1] }, 'linear')
      .pose(4.7, { lh: S0.lh, el: S0.el, head: [2, 4, 0], neck: [0, 2, 0], chest: [1, 5, 0] }, 'io').pose(5.1, { head: [-1, 5, 0] }, 'expo').pose(6, S0);
    c.layer(F.breathe(6, .45)); c.layer(ring(1.62, .5)); c.layer(ring(3.64, .5));
  });
  F.clip('walk', { length: 1.12, loop: true, wind: { amp: .8, dir: [0, 0, 46] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -.6, 0], r: [-3, 0, 0] }, spine: [-1, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [2, 0, 0], fr: { p: [0, 0, 0], r: [0, -6, 0] }, fl: { p: [0, 0, 0], r: [0, 6, 0] }, rh: sw([12.8, 28, -6], [.06, .99, .1]), lh: { p: [-10.6, 25, -2], f: [.1, -.95, -.3], n: [.95, 0, .1] } }));
    c.layer(F.gait(1.12, { duty: .62, stride: 6.6, lift: 3, roll: 1, width: -.7, shift: 0, sway: 0, lat: .7, bobY: .6, bobPh: .5, hipYaw: 8, hipRoll: 2, nod: .8, arm: 5, swordArm: .14 }));
    c.layer((t, st) => { [.03, .59].forEach(a => { const u = ((t - a) % 1.12 + 1.12) % 1.12; const w = Math.exp(-u * 14); st.add('rh.p', [S(u * 90) * .16 * w, -w * .3, 0]); st.add('r:chest', [S(u * 90) * .5 * w, 0, 0]); }); });
  });
  F.clip('run', { length: .66, loop: true, wind: { amp: 1, dir: [0, 10, 170] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -2, 0], r: [-16, 0, 0] }, spine: [-5, 0, 0], chest: [-4, -4, 0], neck: [4, 0, 0], head: [16, 4, 0], fr: { p: [0, 0, 0], r: [0, 0, 0] }, fl: { p: [0, 0, 0], r: [0, 0, 0] }, rh: sw([13, 27, 4], [.34, .2, .92], [.1, -.98, .18]), er: [.8, -.2, .7], lh: { p: [-10, 31, -6], f: [.3, .5, -.8], n: [.9, 0, .3] } }));
    c.layer(F.gait(.66, { duty: .38, stride: 11, lift: 7.4, roll: 1.1, width: -1.2, shift: -.6, sway: 0, lat: .5, bobY: 1.6, bobPh: 1.5, hipYaw: 11, hipRoll: 3, nod: 1.8, arm: 9, swordArm: .16 }));
  });

  // ------------------------------------------------------------------ BASIC - Tracery. flat cut .42, down cut .88
  F.clip('attack', { length: 1.7, wind: { amp: .7 } }, c => {
    c.pose(0, S0)
      .pose(.3, { hips: { p: [1, -1.6, 2.4], r: [2, -44, 0] }, spine: [0, -8, 0], chest: [2, -16, 0], neck: [0, 14, 0], head: [0, 36, 0], rh: sw([14.6, 34, 4], [.62, .5, .6], [.5, -.2, -.84]), er: [.8, -.3, .4], fl: { p: [-1, 1, -3.4], r: [6, 0, 0] } }, 'out')
      .pose(.36, { hips: { p: [1, -1.7, 2.6], r: [2, -47, 0] } }, 'sine')
      .pose(.44, { hips: { p: [-.6, -3.6, -4.6], r: [-6, 14, 0] }, spine: [-3, 7, 0], chest: [-4, 14, 0], neck: [0, -6, 0], head: [4, -20, 0], rh: sw([4, 33, -15], [-.2, .02, -.98], [-.98, 0, .2]), fl: { p: [-1.4, 0, -9.6], r: [0, 6, 0] }, fr: { p: [1.4, .8, 3.4], r: [-20, -28, 0] } }, 'in')
      .pose(.52, { hips: { p: [-1, -3.8, -5], r: [-6, 28, 0] }, chest: [-4, 20, 0], head: [4, -34, 0], rh: sw([-5, 33.4, -12], [-.93, .06, -.36], [-.36, 0, .93]) }, 'out').pose(.62, { rh: sw([-5, 33.6, -12], [-.93, .06, -.36], [-.36, 0, .93]), lg: 0, hips: { p: [-1, -3.8, -5], r: [-6, 28, 0] } }, 'linear')
      .pose(.76, { hips: { p: [0, .4, -2], r: [8, 2, 0] }, spine: [3, 0, 0], chest: [8, 2, 0], neck: [2, 0, 0], head: [4, 2, 0], rh: sw([2, 52, -3], [-.06, .55, .83], [0, .83, -.55]), er: [.95, 0, -.2], lg: 1, fl: { p: [-1.4, 2.4, -7], r: [10, 6, 0] }, fr: { p: [1.4, 0, 1.6], r: [0, -28, 0] } }, 'out').pose(.8, { rh: sw([2, 52.4, -2.4], [-.06, .5, .86], [0, .86, -.5]), rw: 0 }, 'sine')
      .pose(.89, { hips: { p: [0, -6, -8], r: [-20, 0, 0] }, spine: [-9, 0, 0], chest: [-12, 0, 0], neck: [6, 0, 0], head: [22, 0, 0], rh: sw([.8, 17.4, -25], [0, -.2, -.98], [0, -.98, .2]), rw: 1, er: [.8, -.6, .1], fl: { p: [-1.6, 0, -13.6], r: [0, 8, 0] }, fr: { p: [1.6, 1.8, 3.4], r: [-34, -26, 0] } }, 'in')
      .pose(1.2, { hips: { p: [0, -5.8, -7.8], r: [-19, 0, 0] }, rh: sw([.8, 17.4, -25], [0, -.2, -.98], [0, -.98, .2]), rw: 1, lg: 1, fl: { p: [-1.6, 0, -13.6], r: [0, 8, 0] }, fr: { p: [1.6, 1.6, 3.4], r: [-32, -26, 0] }, chest: [-11, 0, 0], spine: [-9, 0, 0], head: [21, 0, 0], neck: [6, 0, 0] }, 'linear')
      .pose(1.44, { hips: { p: [0, -1.4, -2], r: [0, -10, 0] }, spine: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [2, 4, 0], rh: sw([10, 30, -12], [.06, .98, -.18]), rw: 0, er: [.9, -.4, .4], lg: 0, lh: { p: [-9.6, 28, -5], f: [.5, -.72, -.5], n: [.86, .2, .4] }, fl: { p: [-1, 1.4, -4.4], r: [6, 8, 0] }, fr: { p: [1.4, 0, 1.8], r: [0, -24, 0] } }, 'io2').pose(1.7, S0, 'out');
    c.layer(ring(.45, .8)); c.layer(ring(.9, 1.6));
  });

  // ------------------------------------------------------------------ ABILITY 1 - Refraction. light .9, three colours 1.24 / 1.36 / 1.48
  F.clip('ability1', { length: 2.9, wind: { amp: .7 } }, c => {
    const up = sw([.4, 41, -12.4], [0, .998, .04]), out = sw([.2, 33.6, -17.4], [0, .8, -.6]);
    c.pose(0, S0)
      .pose(.4, { hips: { p: [0, .3, 1.4], r: [5, 0, 0] }, spine: [2, 0, 0], chest: [6, 0, 0], neck: [3, 0, 0], head: [12, 0, 0], rh: up, er: [.9, -.5, .1], el: [-.9, -.5, .1], lg: 1, fr: { p: [1.6, 0, 1.8], r: [0, -24, 0] }, fl: { p: [-1.6, 0, .6], r: [0, 22, 0] } }, 'out')
      .pose(1.02, { hips: { p: [0, .5, 1.6], r: [6, 0, 0] }, rh: sw([.4, 41.6, -12.2], [0, .998, .05]), chest: [7, 0, 0], spine: [2, 0, 0], head: [13, 0, 0], neck: [3, 0, 0], fl: { p: [-1.6, 0, .6], r: [0, 22, 0] }, fr: { p: [1.6, 0, 1.8], r: [0, -24, 0] }, lg: 1 }, 'sine')
      .pose(1.18, { hips: { p: [0, -3.4, -4], r: [-9, 0, 0] }, spine: [-4, 0, 0], chest: [-7, 0, 0], neck: [2, 0, 0], head: [12, 0, 0], rh: out, fl: { p: [-1.6, 0, -8.4], r: [0, 8, 0] }, fr: { p: [1.8, .8, 3], r: [-20, -28, 0] } }, 'in5')
      .pose(1.7, { hips: { p: [0, -3.5, -4.2], r: [-9, 0, 0] }, rh: sw([.2, 33.4, -17.6], [0, .79, -.61]), fl: { p: [-1.6, 0, -8.4], r: [0, 8, 0] }, fr: { p: [1.8, .8, 3], r: [-20, -28, 0] }, chest: [-7, 0, 0], spine: [-4, 0, 0], neck: [2, 0, 0], head: [12, 0, 0], lg: 1 }, 'linear')
      .pose(2.2, { hips: { p: [0, -1, -.6], r: [0, -8, 0] }, spine: [0, 0, 0], chest: [0, 2, 0], neck: [0, 0, 0], head: [2, 2, 0], rh: sw([10.6, 31, -11], [.05, .99, -.1]), er: [.9, -.4, .4], lg: 0, lh: { p: [-9.6, 27, -5], f: [.5, -.72, -.5], n: [.86, .2, .4] }, el: [-.9, -.5, .4], fl: { p: [-1, 1.2, -3.4], r: [4, 8, 0] }, fr: { p: [1.4, 0, 1.8], r: [0, -24, 0] } }, 'io2').pose(2.9, S0, 'io2');
    c.layer((t, st) => { [1.24, 1.36, 1.48].forEach(a => { const u = t - a; if (u > 0 && u < .3) st.add('rh.p', [S(u * 80) * .3 * Math.exp(-u * 12), 0, Math.exp(-u * 14) * 1.6]); }); }); c.layer(ring(.42, .6));
  });

  // ------------------------------------------------------------------ ABILITY 2 - Every Piece of Me. breaks .74, back together above the enemy 1.2, lands 1.42, breaks 2.04, whole again 2.44
  F.clip('ability2', { length: 3.3, wind: { amp: .7 } }, c => {
    const far = -30;
    c.pose(0, S0)
      .pose(.34, { hips: { p: [0, -1.4, .6], r: [4, 0, 0] }, spine: [3, 0, 0], chest: [9, 0, 0], neck: [4, 0, 0], head: [16, 0, 0], rh: sw([17, 36, -3], [.5, .86, .1]), lh: { p: [-17, 36, -3], f: [-.8, .5, -.2], n: [.2, .2, -.96] }, el: [-.7, -.7, .2], fr: { p: [2, 0, 1], r: [0, -26, 0] }, fl: { p: [-2, 0, 0], r: [0, 26, 0] } }, 'out')
      .pose(.7, { hips: { p: [0, -2.2, .8], r: [6, 0, 0] }, chest: [12, 0, 0], head: [20, 0, 0], rh: sw([17.6, 37, -2], [.56, .82, .14]) }, 'sine').pose(.74, { hips: { p: [0, -2.2, .8], r: [6, 0, 0] } }, 'linear')
      .pose(1.16, { hips: { p: [0, 20, far + 4], r: [10, 0, 0] }, spine: [4, 0, 0], chest: [12, 0, 0], neck: [0, 0, 0], head: [-10, 0, 0], rh: sw([2, 54, -2], [0, .3, .95], [0, .95, -.3]), er: [.95, 0, -.2], lg: 1, fr: { p: [2, 22, far + 9], r: [-40, -10, 0] }, fl: { p: [-2, 26, far - 2], r: [-20, 10, 0] } }, 'hold').pose(1.24, { hips: { p: [0, 21, far + 2], r: [12, 0, 0] }, rh: sw([2, 55, -1], [0, .2, .98], [0, .98, -.2]), rw: 0, fr: { p: [2, 23, far + 9], r: [-40, -10, 0] }, fl: { p: [-2, 27, far - 2], r: [-20, 10, 0] } }, 'sine')
      .pose(1.42, { hips: { p: [0, -8.6, far], r: [-24, 0, 0] }, spine: [-10, 0, 0], chest: [-14, 0, 0], neck: [6, 0, 0], head: [26, 0, 0], rh: sw([.8, 14.6, far - 18], [0, -.15, -.99], [0, -.99, .15]), rw: 1, er: [.8, -.6, .1], fl: { p: [-2, 0, far - 7], r: [0, 8, 0] }, fr: { p: [2, 1.6, far + 9], r: [-46, -20, 0] } }, 'in')
      .pose(2.0, { hips: { p: [0, -8.4, far], r: [-23, 0, 0] }, rh: sw([.8, 14.6, far - 18], [0, -.15, -.99], [0, -.99, .15]), rw: 1, lg: 1, spine: [-10, 0, 0], chest: [-14, 0, 0], neck: [6, 0, 0], head: [24, 0, 0], fl: { p: [-2, 0, far - 7], r: [0, 8, 0] }, fr: { p: [2, 1.6, far + 9], r: [-46, -20, 0] } }, 'linear').pose(2.04, { hips: { p: [0, -8.4, far], r: [-23, 0, 0] } }, 'linear')
      // the pieces come home and he is on one knee
      .pose(2.4, { hips: { p: [0, -11.4, .6], r: [-8, 0, 0] }, spine: [-4, 0, 0], chest: [-6, 0, 0], neck: [-3, 0, 0], head: [-12, 0, 0], rh: sw([14, 27, -6], [.1, .99, -.06]), rw: 0, er: [.9, -.4, .4], lg: 0, lh: { p: [-5.4, 27, -10], f: [.7, -.5, -.5], n: [.4, .1, .9] }, el: [-.9, -.5, .4], fr: { p: [1.4, .4, 7.4], r: [-54, -10, 0] }, fl: { p: [-1.2, 0, -6], r: [0, 10, 0] } }, 'hold').pose(2.62, { hips: { p: [0, -11.6, .6], r: [-8, 0, 0] }, head: [-12, 0, 0], fr: { p: [1.4, .4, 7.4], r: [-54, -10, 0] }, fl: { p: [-1.2, 0, -6], r: [0, 10, 0] }, lh: { p: [-5.4, 27, -10], f: [.7, -.5, -.5], n: [.4, .1, .9] }, rh: sw([13, 27, -6], [.04, .99, -.06]), spine: [-4, 0, 0], chest: [-6, 0, 0], neck: [-3, 0, 0] }, 'linear').pose(3.0, hero({ hips: { p: [0, -.9, 0], r: [0, -10, 0] }, head: [3, 5, 0], fr: { p: [1.4, .4, 2.4], r: [-6, -24, 0] } }), 'io2').pose(3.3, S0, 'out');
    gone(c, .74, 1.16); gone(c, 2.04, 2.4); c.layer(ring(1.43, 1.8)); c.layer(ring(2.42, 1)); c.layer((t, st) => { const k = sm((t - .3) / .4) * (t < .74 ? 1 : 0); st.add('r:chest', [S(t * 90) * 1.2 * k, S(t * 71) * 1.4 * k, 0]); st.add('r:head', [0, S(t * 97) * 2 * k, 0]); });
  });

  F.clip('hit', { length: .6, wind: { amp: .5 } }, c => {
    c.pose(0, S0).pose(.07, { hips: { p: [.4, -1.4, 2.4], r: [9, -4, 4] }, spine: [4, 0, 2], chest: [9, -5, 3], neck: [3, 0, 2], head: [10, -12, 8], rh: sw([14.6, 27, -2.4], [.3, .95, .1]), lh: { p: [-11, 30, -8], f: [.3, .6, -.7], n: [.9, 0, .3] } }, 'out').pose(.24, { hips: { p: [0, -1.2, .8], r: [0, -10, -1] }, spine: [0, 2, 0], chest: [0, 4, -1], head: [-4, 6, -3] }, 'out').pose(.6, S0, 'io2');
    c.layer(ring(.08, 2.4, 88));
  });

  // ------------------------------------------------------------------ DEATH. kneels behind the sword, holds still, and then there is nobody holding it. breaks 2.5. holds
  F.clip('death', { length: 4.2, hold: true, wind: { amp: .2 } }, c => {
    const pl = { p: [0, 10.4, -11], d: [0, 1, 0], e: [1, 0, 0] };
    const kneel = { hips: { p: [0, -15.4, 0], r: [-12, 0, 0] }, spine: [-8, 0, 0], chest: [-12, 0, 0], neck: [-4, 0, 0], head: [-8, 0, 0], rh: pl, rw: 1, er: [.95, -.3, .3], lg: 1, el: [-.95, -.3, .3], fr: { p: [1.4, .6, 9], r: [-62, -8, 0] }, fl: { p: [-1.4, .6, 8.4], r: [-62, 8, 0] } };
    c.pose(0, S0).pose(.1, { hips: { p: [.4, -1.4, 2.8], r: [10, -4, 5] }, spine: [5, 0, 2], chest: [10, -5, 3], head: [12, -12, 9], rh: sw([15, 27, -2], [.34, .93, .14]) }, 'out').pose(.5, { hips: { p: [-.4, -2.6, -.4], r: [-6, -8, -4] }, spine: [-3, 0, 0], chest: [-5, 2, 0], head: [-6, 8, -5], rh: sw([9, 24, -10], [-.06, .99, .06]), fl: { p: [-1, 0, -4.4], r: [0, 8, 0] }, rw: 0, lg: 0 }, 'io2').pose(.8, { rh: { p: [2, 12, -12], d: [0, 1, 0], e: [1, 0, 0] }, rw: 1, hips: { p: [0, -8, 0], r: [-12, 0, 0] }, fr: { p: [1.4, 1, 6], r: [-40, -8, 0] } }, 'in2')
      .pose(1.12, kneel, 'in2').pose(1.7, Object.assign({}, kneel, { head: [-22, 0, 0], neck: [-8, 0, 0] }), 'io2').pose(2.5, Object.assign({}, kneel, { head: [-24, 0, 0], neck: [-8, 0, 0] }), 'linear')
      .pose(2.498, { s: { hips: 1, grave: G0 } }, 'linear').pose(2.5, { s: { hips: G0, grave: 1 } }, 'linear').pose(4.2, { s: { hips: G0, grave: 1 } }, 'linear');
    c.layer(ring(1.13, 1)); c.layer((t, st) => { const k = sm((t - 1.7) / .7) * (t < 2.5 ? 1 : 0); st.add('r:chest', [S(t * 96) * .8 * k, S(t * 77) * .9 * k, 0]); });
  });

  F.clip('victory', { length: 3.6, hold: true, wind: { amp: .8 } }, c => {
    const hi = sw([10.6, 53, -8], [.02, .999, -.02]);
    c.pose(0, S0).pose(.3, { hips: { p: [0, -1.8, .4], r: [-3, -6, 0] }, chest: [-3, 0, 0], head: [-6, 4, 0], rh: sw([12, 24, -9], [.06, .99, -.1]) }, 'io2')
      .pose(.62, { hips: { p: [0, .6, 0], r: [4, -4, 0] }, spine: [2, 0, 0], chest: [6, 4, 0], neck: [4, -4, 0], head: [16, -10, 0], rh: hi, er: [.9, -.4, .1], lh: { p: [-13, 24, -3], f: [-.4, -.8, -.4], n: [.4, .3, -.87] } }, 'out5').pose(2.3, { hips: { p: [0, .6, 0], r: [4, -4, 0] }, rh: hi, head: [16, -10, 0], neck: [4, -4, 0], chest: [6, 4, 0], spine: [2, 0, 0], lh: { p: [-13, 24, -3], f: [-.4, -.8, -.4], n: [.4, .3, -.87] }, er: [.9, -.4, .1] }, 'linear')
      // salute
      .pose(2.62, { rh: sw([5, 34, -11], [0, 1, -.02]), er: [.9, -.5, .2], hips: { p: [0, -.4, 0], r: [0, 0, 0] }, spine: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [-6, 0, 0], lh: { p: [-9.6, 25, -2], f: [.1, -.98, -.1], n: [.95, 0, .1] }, fr: { p: [.6, 0, .4], r: [0, -14, 0] }, fl: { p: [-.6, 0, 0], r: [0, 14, 0] } }, 'expo').pose(3.6, { rh: sw([5, 34, -11], [0, 1, -.02]), head: [-7, 0, 0] }, 'linear');
    c.layer(ring(.6, .8)); c.layer(ring(2.6, 1));
  });
})();
