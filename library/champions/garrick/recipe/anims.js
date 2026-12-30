/*
 * GARRICK - animation set. -Z is forward, +X is his right hand. Lean forward = negative X rotation.
 * The door is a child of the left fist: outside = back of the hand (-n), up = n x f. A level forearm across the body (f = right, n = back at him) holds it upright.
 */
(function () {
  const F = Forge, S = Math.sin;
  const mix = (a, b) => { const o = Object.assign({}, a); for (const k in b) o[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) ? Object.assign({}, a[k], b[k]) : b[k]; return o; };
  // door(yaw, tilt, roll): fist orientation for a door turned `yaw` degrees to his left, top tilted `tilt` degrees towards him, leaning `roll` degrees
  const door = (yaw, tilt = 0, roll = 0) => { const T = THREE, D = Math.PI / 180, q = new T.Quaternion().setFromEuler(new T.Euler(tilt * D, yaw * D, roll * D, 'YXZ')), v = a => new T.Vector3(...a).applyQuaternion(q).toArray(); return { f: v([1, 0, 0]), n: v([0, 0, 1]) }; };
  const S0 = {
    hips: { p: [0, -1.7, .4], r: [-3, -18, 0] }, spine: [-2, 3, 0], chest: [-1, 4, 0], neck: [0, 3, 0], head: [2, 7, 0],
    fr: { p: [1.6, 0, 3.4], r: [0, -26, 0] }, fl: { p: [-1.6, 0, -3.2], r: [0, 10, 0] }, kr: 0, kl: 0,
    lh: Object.assign({ p: [-10.6, 21.5, -9.6] }, door(33, -3, 0)), el: [-.9, -.35, .3], lw: 0, lg: 0,
    rh: { p: [13.4, 21, -6.5], d: [.3, .74, -.6], e: [-.1, -.61, -.78] }, er: [.9, -.5, .3], rw: 0,
    r: { pot: [0, 0, 0] }, p: { pot: [0, 0, 0] },
  };
  const hero = o => mix(S0, o), at = (p, ...d) => Object.assign({ p }, door(...d));
  // the cauldron is a size too big: it nods a moment after his head does
  const rattle = (t0, k) => (t, st) => { const u = t - t0; if (u > 0 && u < .5) { const w = Math.exp(-u * 9) * k; st.add('r:pot', [S(u * 48) * 7 * w, 0, S(u * 41 + 1) * 6 * w]); st.add('p:pot', [0, Math.abs(S(u * 34)) * .9 * w, 0]); } };
  // the door shudders when something strikes it
  const thud = (t0, k) => (t, st) => { const u = t - t0; if (u > 0 && u < .4) { const w = Math.exp(-u * 12) * k; st.add('lh.p', [S(u * 80) * .25 * w, 0, S(u * 66) * .6 * w]); } };

  F.clip('idle', { length: 4, loop: true, wind: { amp: .8 } }, c => {
    c.pose(0, S0); c.layer(F.breathe(4, .8));
    // hefts the hatchet once per loop, and glances over the top of the door
    c.layer((t, st) => { const q = Math.max(0, S((t - 1.6) * Math.PI / 1.4)) * (t > 1.6 && t < 3 ? 1 : 0), e = q * q * (3 - 2 * q); st.add('r:head', [-3 * e, 9 * e, 0]); st.add('rh.p', [.5 * e, 1.6 * e, -.4 * e]); st.add('hips.p', [0, .35 * e, 0]); });
  });
  F.clip('walk', { length: 1.12, loop: true, wind: { amp: .8, dir: [0, 0, 50] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -1.5, 0], r: [-5, -4, 0] }, spine: [-2, 1, 0], chest: [1, 2, 0], neck: [0, 0, 0], head: [3, 1, 0], lh: at([-10.5, 20.5, -8], 38, -2), rh: { p: [13.2, 17.6, -3.4], d: [.24, .22, -.95], e: [-.06, -.97, -.24] } }));
    c.layer(F.gait(1.12, { duty: .6, stride: 5.4, lift: 2.6, roll: .7, width: -.2, shift: 0, sway: 0, lat: .7, bobY: .6, bobPh: .5, hipYaw: 7, hipRoll: 3, nod: 1.4, arm: 1.4, swordArm: 2.6 }));
    c.layer((t, st) => { const w = t / 1.12 * Math.PI * 4; st.add('r:pot', [S(w + .6) * 2.2, 0, S(w / 2 + .4) * 2]); });
  });
  F.clip('run', { length: .68, loop: true, wind: { amp: 1, dir: [0, 10, 150] } }, c => {
    c.pose(0, hero({ hips: { p: [0, -2, 0], r: [-15, -6, 0] }, spine: [-6, 2, 0], chest: [-3, 3, 0], neck: [6, 0, 0], head: [12, 1, 0], lh: at([-9.5, 22, -9.5], 30, 6), rh: { p: [13.6, 22.5, -1], d: [.3, .8, .52], e: [-.05, .54, -.84] } }));
    c.layer(F.gait(.68, { duty: .4, stride: 8, lift: 5.6, roll: 1, width: -.7, shift: -.6, sway: 0, lat: .5, bobY: 1.1, bobPh: 1.5, hipYaw: 10, hipRoll: 3.4, nod: 2, arm: 1.6, swordArm: 3 }));
    c.layer((t, st) => { const w = t / .68 * Math.PI * 4; st.add('r:pot', [S(w + .6) * 4, 0, S(w / 2 + .4) * 3]); st.add('p:pot', [0, Math.max(0, S(w + 2)) * .5, 0]); });
  });

  // ------------------------------------------------------------------ BASIC - Kindling. An overhead chop past the edge of the door. impact .54
  F.clip('attack', { length: 1.35, wind: { amp: .6 } }, c => {
    c.pose(0, S0)
      .pose(.3, { hips: { p: [1, -3, 2.6], r: [3, -32, 0] }, spine: [2, -7, 0], chest: [6, -10, 3], neck: [0, 12, 0], head: [0, 28, 0], rh: { p: [12.5, 34, 3.5], d: [.24, .66, .7], e: [-.05, .72, -.69] }, er: [.95, .1, .3], lh: at([-10.5, 21.5, -10], 62, -4), fl: { p: [-1.6, 2.6, -4.6], r: [12, 12, 0] } }, 'out')
      .pose(.42, { hips: { p: [1.2, -3.4, 3], r: [4, -36, 0] }, chest: [8, -12, 4], rh: { p: [12, 35, 5], d: [.2, .5, .84], e: [-.02, .86, -.5] }, fl: { p: [-1.6, 3.2, -6], r: [14, 12, 0] } }, 'sine')
      .pose(.54, { hips: { p: [-.6, -4.4, -5], r: [-12, 16, 0] }, spine: [-8, 9, 0], chest: [-10, 12, -4], neck: [3, -6, 0], head: [12, -18, 0], rh: { p: [2.5, 23, -16], d: [-.12, -.12, -.98], e: [-.04, -.99, .12] }, er: [.8, .1, .4], lh: at([-13, 21, -5], 66, -4, 4), fl: { p: [-1.6, 0, -9.6], r: [0, 8, 0] }, fr: { p: [1.6, 1, 3], r: [-18, -24, 0] } }, 'in')
      .pose(.64, { hips: { p: [-.8, -5, -5.6], r: [-14, 22, 0] }, chest: [-12, 15, -5], head: [15, -22, 0], rh: { p: [-1, 17.6, -14], d: [-.34, -.66, -.66], e: [-.1, -.68, .73] } }, 'out')
      .pose(.88, { hips: { p: [-.7, -4.6, -5.2], r: [-12, 20, 0] }, spine: [-7, 9, 0], chest: [-10, 13, -4], neck: [3, -6, 0], head: [12, -20, 0], rh: { p: [-.6, 18, -14], d: [-.32, -.64, -.7], e: [-.1, -.72, .69] }, lh: at([-13, 20.5, -5.4], 62, -4, 3), fl: { p: [-1.6, 0, -9.6], r: [0, 8, 0] }, fr: { p: [1.6, .8, 3], r: [-16, -24, 0] } }, 'sine')
      .pose(1.08, { hips: { p: [0, -2.6, -2.2], r: [-6, -4, 0] }, rh: { p: [9, 19, -12], d: [.1, .5, -.86], e: [-.05, -.86, -.5] }, fl: { p: [-1.6, 2, -6], r: [8, 10, 0] }, fr: { p: [1.6, 0, 3.4], r: [0, -26, 0] } }, 'io2')
      .pose(1.35, S0, 'io2');
    c.layer(rattle(.54, 1.1)); c.layer(rattle(1.2, .3));
  });

  // ------------------------------------------------------------------ ABILITY - Nobody Home. door slam .62, knock 1.12 + 1.42, shove 1.98
  const wall = { lh: at([-3.2, 15.9, -13.4], 0, 0), lw: 1 };
  F.clip('ability1', { length: 2.9, wind: { amp: .7 } }, c => {
    c.pose(0, S0)
      .pose(.34, { hips: { p: [0, -.4, 1.6], r: [6, -6, 0] }, spine: [4, 1, 0], chest: [8, 2, 0], neck: [2, 0, 0], head: [4, 2, 0], lh: at([-4, 29.5, -10.4], 6, 6), el: [-.9, .1, .2], rh: { p: [14, 18, -1], d: [.4, .4, -.82], e: [-.1, -.9, -.42] }, fl: { p: [-2.2, 1.6, -4], r: [8, 8, 0] } }, 'out')
      .pose(.46, { hips: { p: [0, 0, 1.8], r: [8, -6, 0] }, lh: at([-3.6, 31, -10], 6, 8), lw: 0, fl: { p: [-2.4, 2, -4.6], r: [10, 8, 0] } }, 'sine')
      .pose(.62, mix({ hips: { p: [0, -5.8, -1.4], r: [-18, -4, 0] }, spine: [-9, 1, 0], chest: [-10, 2, 0], neck: [4, 0, 0], head: [12, 2, 0], el: [-.9, -.3, .4], rh: { p: [13.5, 18, -5], d: [.3, .5, -.8], e: [-.1, -.8, -.55] }, fl: { p: [-2.6, 0, -4], r: [0, 10, 0] }, fr: { p: [2.4, 0, 4], r: [0, -26, 0] } }, wall), 'in')
      .pose(.72, { hips: { p: [0, -7, -1], r: [-22, -4, 0] }, chest: [-13, 2, 0], head: [8, 2, 0] }, 'out')
      .pose(.96, mix({ hips: { p: [.4, -6.4, -.6], r: [-19, -8, 0] }, spine: [-9, 0, 0], chest: [-11, 0, 0], head: [12, 8, 0], rh: { p: [15.5, 23, -9], d: [-.2, .62, -.76], e: [.1, -.76, -.63] }, er: [.9, -.1, .4] }, wall), 'io2')
      .pose(1.12, { rh: { p: [10.4, 21.5, -11.8], d: [-.62, .36, -.7], e: [.2, -.8, -.56] }, hips: { p: [.2, -6.5, -.9], r: [-20, -4, 0] } }, 'in')
      .pose(1.27, { rh: { p: [15, 23, -9], d: [-.2, .62, -.76], e: [.1, -.76, -.63] }, hips: { p: [.4, -6.4, -.6], r: [-19, -8, 0] } }, 'out')
      .pose(1.42, { rh: { p: [10.4, 21.5, -11.8], d: [-.62, .36, -.7], e: [.2, -.8, -.56] }, hips: { p: [.2, -6.6, -.9], r: [-20, -4, 0] }, head: [12, 6, 0] }, 'in')
      .pose(1.6, mix({ rh: { p: [14.4, 19, -4], d: [.3, .5, -.8], e: [-.1, -.8, -.55] }, hips: { p: [.6, -7, 1.4], r: [-16, -22, 0] }, spine: [-6, -4, 0], chest: [-8, -6, 0], head: [10, 24, 0] }, wall), 'io2')
      .pose(1.8, { hips: { p: [.8, -7.4, 2.4], r: [-14, -28, 0] }, lh: at([-3.2, 16.6, -11.6], 0, 4), chest: [-7, -8, 0], head: [10, 30, 0], fl: { p: [-2.6, 1.4, -4.6], r: [8, 10, 0] } }, 'sine')
      .pose(1.98, { hips: { p: [-.4, -4.6, -8.4], r: [-22, 8, 0] }, spine: [-9, 4, 0], chest: [-10, 6, 0], neck: [5, -3, 0], head: [18, -8, 0], lh: at([-3, 19.4, -21.5], -4, -10), lw: 1, rh: { p: [13.8, 21, 1], d: [.5, .5, -.7], e: [-.1, -.8, -.6] }, fl: { p: [-2.4, 0, -11.6], r: [0, 8, 0] }, fr: { p: [2.2, 1.8, 2.4], r: [-34, -22, 0] } }, 'in')
      .pose(2.08, { hips: { p: [-.4, -4.9, -9], r: [-24, 10, 0] }, lh: at([-3, 19.6, -22.4], -4, -13) }, 'out')
      .pose(2.36, { hips: { p: [-.4, -4.6, -8.4], r: [-20, 7, 0] }, spine: [-8, 4, 0], chest: [-8, 5, 0], neck: [4, -3, 0], head: [16, -6, 0], lh: at([-3, 19.2, -21.6], -2, -8), lw: 1, rh: { p: [13.8, 20.5, 0], d: [.46, .5, -.73], e: [-.1, -.8, -.6] }, fl: { p: [-2.4, 0, -11.6], r: [0, 8, 0] }, fr: { p: [2.2, 1.6, 2.4], r: [-32, -22, 0] } }, 'sine')
      .pose(2.64, { hips: { p: [-.2, -2.8, -3.4], r: [-8, -8, 0] }, lw: 0, lh: at([-7, 21, -11.5], 18, -3), fl: { p: [-1.8, 2, -6.4], r: [8, 8, 0] }, fr: { p: [1.8, 0, 3], r: [0, -26, 0] } }, 'io2')
      .pose(2.9, S0, 'io2');
    c.layer(rattle(.62, 1.5)); c.layer(rattle(1.12, .4)); c.layer(rattle(1.42, .5)); c.layer(rattle(1.98, 1.3)); c.layer(thud(.62, 1)); c.layer(thud(1.12, 1)); c.layer(thud(1.42, 1.3));
  });

  F.clip('hit', { length: .62, wind: { amp: .4 } }, c => {
    c.pose(0, S0)
      .pose(.08, { hips: { p: [.2, -3, 3.4], r: [5, -24, 3] }, spine: [4, 2, 2], chest: [8, 8, 4], neck: [3, 6, 3], head: [8, 14, 8], lh: at([-5.4, 23.4, -7.4], 14, 12, 8), rh: { p: [15.4, 21, -2], d: [.62, .7, -.3], e: [-.1, -.32, -.94] } }, 'out')
      .pose(.2, { hips: { p: [.2, -3.8, 3], r: [-6, -22, 1] }, spine: [-3, 3, 0], chest: [-6, 5, 1], neck: [-2, 3, 0], head: [-6, 8, 2], lh: at([-6, 22.4, -9.6], 18, 2, 3), rh: { p: [14, 20, -5], d: [.4, .7, -.58], e: [-.1, -.6, -.78] } }, 'io2')
      .pose(.62, S0, 'io2');
    c.layer(rattle(.03, 1.6)); c.layer(thud(.03, 1.6));
  });

  // ------------------------------------------------------------------ DEATH. The door stays standing a moment longer than he does. holds
  F.clip('death', { length: 3, hold: true, wind: { amp: .3 } }, c => {
    c.pose(0, S0)
      .pose(.14, { hips: { p: [.3, -2.4, 3.8], r: [12, -20, 3] }, spine: [8, 2, 2], chest: [14, 6, 4], neck: [6, 4, 2], head: [16, 8, 8], lh: at([-6, 24, -7.6], 16, 14, 8), rh: { p: [16.5, 24, 0], d: [.74, .64, .2], e: [-.1, .2, -.97] } }, 'out')
      .pose(.5, { hips: { p: [.6, -3.6, 3], r: [-6, -10, -3] }, spine: [-4, 2, -1], chest: [-6, 3, -2], neck: [-3, 0, 0], head: [-8, 2, -6], lh: at([-4.6, 19, -12], 4, 2, 2), rh: { p: [14, 17, -5], d: [.3, -.1, -.95], e: [-.1, -.99, .06] }, fr: { p: [1.8, 0, 5], r: [0, -26, 0] } }, 'io2')
      .pose(.72, { lh: at([-3.2, 15.8, -13], 0, 3), lw: 1, hips: { p: [.2, -5, 1.6], r: [-14, -4, 0] } }, 'in')
      .pose(1.1, { hips: { p: [0, -8.4, .6], r: [-16, -2, 2] }, spine: [-9, 0, 0], chest: [-10, 0, 2], neck: [-4, 0, 0], head: [-6, 0, -3], lh: at([-3.2, 15.6, -13], 0, 4), rh: { p: [12.5, 12, -6], d: [.2, -.3, -.93], e: [-.05, -.95, .3] }, rw: 0, fr: { p: [.8, .8, 8.8], r: [-76, -10, 0] }, fl: { p: [-.8, .8, 8.2], r: [-76, 8, 0] } }, 'in2')
      .pose(1.22, { hips: { p: [0, -9.2, .6], r: [-19, -2, 2] }, chest: [-13, 0, 3] }, 'out')
      .pose(1.7, { hips: { p: [0, -8.8, .4], r: [-16, -2, 1] }, spine: [-8, 0, 0], chest: [-9, 0, 2], neck: [2, 0, 0], head: [10, 0, -2], lh: at([-3.2, 15.6, -13], 0, 4) }, 'sine')
      .pose(2.2, { hips: { p: [-.2, -9.4, 2.6], r: [-13, 2, 2] }, spine: [-8, 2, 1], chest: [-10, 2, 2], neck: [-6, 0, 0], head: [-9, 4, -5], lh: at([-3.2, 15.6, -13.4], 0, 6), rh: { p: [13, 12, -5], d: [.5, -.5, -.7], e: [-.4, -.86, .3] }, fr: { p: [.8, .8, 8.8], r: [-76, -10, 0] }, fl: { p: [-.8, .8, 8.2], r: [-76, 8, 0] }, r: { pot: [0, 0, 0] }, p: { pot: [0, 0, 0] } }, 'in2')
      .pose(2.4, { r: { pot: [-13, 0, 5] }, p: { pot: [0, -1.4, -1.2] }, head: [-7, 4, -6] }, 'in2')
      .pose(3, { hips: { p: [-.2, -9.5, 2.6], r: [-13, 2, 2] }, spine: [-8, 2, 1], chest: [-10, 2, 2], neck: [-6, 0, 0], head: [-8, 4, -6], lh: at([-3.2, 15.6, -13.4], 0, 6), lw: 1, rh: { p: [13, 11.6, -5], d: [.5, -.5, -.7], e: [-.4, -.86, .3] }, fr: { p: [.8, .8, 8.8], r: [-76, -10, 0] }, fl: { p: [-.8, .8, 8.2], r: [-76, 8, 0] }, r: { pot: [-12, 0, 5] }, p: { pot: [0, -1.4, -1.2] } }, 'out2');
    c.layer(rattle(.1, 1.2)); c.layer(rattle(1.12, 1.2)); c.layer(thud(.72, 1));
  });

  // ------------------------------------------------------------------ VICTORY. Sets the door down, bangs on it twice, and dares the next one. holds
  F.clip('victory', { length: 3.4, hold: true, wind: { amp: .8 } }, c => {
    const post = { lh: at([-9.6, 16.1, -9.4], 14, 0), lw: 1 };
    c.pose(0, S0)
      .pose(.32, { hips: { p: [0, -.8, .4], r: [2, -8, 0] }, lh: at([-9.6, 22.5, -9], 14, 2), lw: 1, head: [2, 6, 0] }, 'out')
      .pose(.48, mix({ hips: { p: [0, -2.8, -.2], r: [-6, -6, 0] }, spine: [-3, 1, 0], chest: [-2, 2, 0], head: [2, 4, 0], rh: { p: [13.6, 24, -8], d: [-.1, .72, -.68], e: [.05, -.68, -.73] } }, post), 'in')
      .pose(.78, { rh: { p: [10, 27, -9], d: [-.2, .7, -.68], e: [.1, -.68, -.73] }, hips: { p: [0, -1.4, .2], r: [0, -2, 0] }, chest: [2, 4, 0] }, 'io2')
      .pose(.94, { rh: { p: [5.4, 23, -12.4], d: [-.72, .2, -.66], e: [.2, -.85, -.48] }, hips: { p: [-.3, -2.4, -.4], r: [-5, 6, 0] }, chest: [-3, 8, 0], head: [2, -4, 0] }, 'in')
      .pose(1.12, { rh: { p: [10, 27, -9], d: [-.2, .7, -.68], e: [.1, -.68, -.73] }, hips: { p: [0, -1.4, .2], r: [0, -2, 0] }, chest: [2, 4, 0] }, 'out')
      .pose(1.28, { rh: { p: [5.4, 23, -12.4], d: [-.72, .2, -.66], e: [.2, -.85, -.48] }, hips: { p: [-.3, -2.6, -.4], r: [-6, 6, 0] }, chest: [-4, 8, 0], head: [2, -4, 0] }, 'in')
      .pose(1.5, mix({ hips: { p: [0, -3.4, .4], r: [-8, -8, 0] }, spine: [-4, -2, 0], chest: [-6, -4, 0], head: [-4, 8, 0], rh: { p: [13, 20, -7], d: [.3, .4, -.86], e: [-.1, -.88, -.42] } }, post), 'io2')
      .pose(1.78, mix({ hips: { p: [0, .3, 0], r: [4, -10, 0] }, spine: [5, 0, 0], chest: [11, 0, 0], neck: [4, 2, 0], head: [13, 6, 0], rh: { p: [12.5, 42, -4], d: [.2, .97, -.1], e: [0, -.1, -.99] }, er: [.95, .1, .2] }, post), 'back')
      .pose(2.5, mix({ hips: { p: [0, .1, 0], r: [4, -10, 0] }, chest: [12, 0, 0], head: [14, 6, 0], rh: { p: [12.5, 42.4, -4], d: [.22, .97, -.08], e: [0, -.08, -.99] } }, post), 'sine')
      .pose(3.4, mix({ hips: { p: [.4, -.9, .2], r: [0, -16, 0] }, spine: [0, 3, 0], chest: [3, 4, 0], neck: [1, 2, 0], head: [3, 9, 0], rh: { p: [13.4, 26, -6], d: [.42, .86, .28], e: [-.1, .35, -.93] }, er: [.9, -.6, .3], fr: { p: [1.6, 0, 3.4], r: [0, -26, 0] }, fl: { p: [-1.6, 0, -3.2], r: [0, 10, 0] } }, post), 'io2');
    c.layer(F.breathe(3.4, .5)); c.layer(rattle(.48, .8)); c.layer(rattle(.94, .6)); c.layer(rattle(1.28, .8)); c.layer(rattle(1.8, .8)); c.layer(thud(.94, 1)); c.layer(thud(1.28, 1.2));
  });
})();
