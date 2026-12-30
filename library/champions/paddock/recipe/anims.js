/*
 * PADDOCK - animation set. -Z is forward, +X is his right hand. Lean forward = negative X rotation.
 * The rest pose stands 8 units too tall; SIT brings him down. Chest-space hands are therefore given 8 units higher than they look.
 * lick(keys): tongue length in units over time. sac(keys): size of the throat over time.
 */
(function () {
  const F = Forge, S = Math.sin, C = Math.cos, PI = Math.PI, O = .001, SIT = -8, { mix, smooth: sm, track } = F;
  const S0 = {
    hips: { p: [0, SIT, 0], r: [5, 8, 0] }, spine: [2, -1, 0], chest: [-3, -2, 0], neck: [-2, -1, 0], head: [-1, -3, 0],
    fr: { p: [4, 0, .4], r: [0, -34, 0] }, fl: { p: [-4, 0, -1.2], r: [0, 34, 0] }, kr: 56, kl: 56,
    rh: { p: [15, 13.4, -6.4], d: [-.27, .93, .25], e: [.12, .22, -.97] }, er: [.9, -.45, .3], rw: 1,
    lh: { p: [-11.6, 21.6, -9.4], f: [.86, -.3, -.42], n: [.4, 0, .9] }, el: [-.95, -.3, .35], lw: 0, lg: 0,
    r: { jaw: [0, 0, 0], pad: [0, 0, 0], tongue: [0, 0, 0] }, p: { tip: [0, 0, 0], head: [0, 0, 0] }, s: { lids: [1, .3, 1], throat: [1, 1, 1], tongue: [O, O, O], tip: [O, O, O], eye_r: [1, 1, 1], eye_l: [1, 1, 1] },
  };
  const hero = o => mix(S0, o), OPEN = [1, O, 1], SHUT = [1, 1, 1];
  const lick = keys => (t, st) => { const k = keys(t) / 20; if (k < .02) return; st.set('s:tongue', [1, 1, k]); st.set('s:tip', [1, 1, 1]); st.set('p:tip', [0, 0, -20 * k]); };
  const sac = keys => (t, st) => { const k = keys(t); st.set('s:throat', [k, k > 1 ? 1 + (k - 1) * 1.22 : k, k]); };
  // the throat never quite stops: a quick little pulse, in groups
  const pulse = (L, k = 1) => (t, st) => { const n = Math.round(L * 3.4), w = t / L * 2 * PI, g = .5 + .5 * S(w * Math.max(1, Math.round(L / 2.6)) - 1), a = (.5 - .5 * C(w * n)) * (.35 + .65 * g) * .16 * k, s = st.get('s:throat', [1, 1, 1]); st.set('s:throat', [s[0] + a, s[1] + a, s[2] + a * 1.6]); };
  const blink = (...ts) => (t, st) => { for (const a of ts) { const u = (t - a) / .16; if (u > 0 && u < 1) { const k = S(u * PI), l = st.get('s:lids', [1, .3, 1]); st.set('s:lids', [1, l[1] + (1 - l[1]) * k, 1]); } } };
  // both feet at once. u 0..1: gather, push, fly, land. h = height, back = how far the legs trail
  const hop = (L, h, back, o = {}) => (t, st) => { const u = t / L, g = track([[0, 0], [.2, -2.6], [.33, 2.4], [.36, 2.4]]), pk = u > .3 && u < .74 ? S((u - .3) / .44 * PI) : 0, hy = u < .33 ? g(u) : track([[.33, 2.4], [.52, 1], [.72, -.6], [.8, -3], [1, 0]])(u);
    st.add('hips.p', [0, hy + pk * h, track([[0, 0], [.2, 1.6], [.36, -2.4], [.7, 0], [1, 0]])(u)]); const f = track([[.28, 0], [.42, 1], [.56, .35], [.66, -.55], [.74, 0]])(u), up = u > .32 && u < .74 ? Math.pow(S((u - .32) / .42 * PI), .8) : 0; ['fr', 'fl'].forEach((k, i) => { st.add(k + '.p', [(i ? 1 : -1) * Math.max(0, f) * 1.6, up * h * .74, f * back]); st.add(k + '.r', [-Math.max(0, f) * 62 + Math.max(0, -f) * 34, 0, 0]); });
    st.add('hips.r', [track([[0, 0], [.2, -7], [.36, 9], [.56, -2], [.74, -9], [.84, -8], [1, 0]])(u) * (o.pitch || 1), 0, 0]); st.add('r:head', [track([[0, 0], [.2, 6], [.36, -8], [.6, 4], [.76, 9], [1, 0]])(u), 0, 0]);
    // the lily pad would rather stay up there
    const cat = track([[.4, 0], [.6, 1], [.78, .2], [1, 0]])(u); st.add('rh.p', [0, (hy + pk * h) * .8 + cat * 2, 0]); st.set('s:pad', [1 - cat * .1, 1 + cat * .5, 1 - cat * .1]); };

  F.clip('idle', { length: 5.4, loop: true, wind: { amp: .7 } }, c => {
    c.pose(0, S0).pose(.9, S0)
      // something small flies past
      .pose(1.3, { head: [2, 20, 3], neck: [0, 6, 0], s: { lids: [1, .12, 1] } }, 'io2').pose(1.9, { head: [6, 4, -2], neck: [1, 1, 0] }, 'io2').pose(2.3, { head: [2, -20, 4], neck: [0, -6, 0] }, 'io2').pose(2.62, { head: [2, -20, 4], neck: [0, -6, 0], s: { lids: [1, .44, 1] } }, 'sine')
      .pose(2.7, { head: [-3, -21, 4], r: { jaw: [-24, 0, 0] } }, 'in2').pose(2.98, { head: [2, -19, 3], r: { jaw: [0, 0, 0] } }, 'out').pose(3.2, { s: { lids: [1, 1, 1] }, head: [5, -8, 0], neck: [1, -2, 0] }, 'io2').pose(3.42, { s: { lids: [1, 1, 1] }, head: [-4, -4, 0] }, 'io2') // swallows with his eyes. frogs do
      .pose(3.7, { s: { lids: [1, .3, 1] } }, 'io2').pose(4.3, { lh: { p: [-10.6, 19.6, -10.4], f: [.92, -.2, -.3], n: [.3, 0, .95] } }, 'io2').pose(4.6, { lh: { p: [-10.6, 20.4, -10.8], f: [.92, -.1, -.3], n: [.3, 0, .95] } }, 'io2').pose(4.85, { lh: { p: [-10.6, 19.4, -10.4], f: [.92, -.24, -.3], n: [.3, 0, .95] } }, 'io2').pose(5.4, S0, 'io2');
    c.layer(F.breathe(5.4, .8)); c.layer(lick(track([[2.66, 0], [2.74, 26], [2.78, 26], [2.9, 0]]))); c.layer(sac(track([[0, 1], [3.1, 1], [3.24, 1.5], [3.5, 1]]))); c.layer(pulse(5.4)); c.layer(blink(.5, 4.5)); c.layer((t, st) => { st.add('r:pad', [0, 70 * sm((t - .2) / 1.2) - 70 * sm((t - 3.7) / 1.2), 0]); });
  });
  F.clip('walk', { length: 1, loop: true, wind: { amp: .8, dir: [0, 0, 40] } }, c => {
    c.pose(0, hero({ hips: { p: [0, SIT, 0], r: [-4, 0, 0] }, spine: [-2, 0, 0], head: [3, 0, 0], lh: { p: [-13, 23, -7.4], f: [.3, -.6, -.75], n: [.9, 0, .3] }, s: { lids: [1, .2, 1] } }));
    c.layer(hop(1, 6, 5.4)); c.layer((t, st) => { const w = t * 2 * PI; st.add('lh.p', [-Math.max(0, S(w - 1.6)) * 2, Math.max(0, S(w - 1.6)) * 5, 0]); }); c.layer(pulse(1, .5));
  });
  F.clip('run', { length: .78, loop: true, wind: { amp: 1, dir: [0, 6, 140] } }, c => {
    c.pose(0, hero({ hips: { p: [0, SIT + 1, 0], r: [-24, 0, 0] }, spine: [-6, 0, 0], chest: [-4, 0, 0], neck: [5, 0, 0], head: [16, 0, 0], rw: 1, rh: { p: [13.4, 14.4, -5], d: [-.24, .84, .48], e: [.1, .48, -.86] }, lh: { p: [-14, 24, -5], f: [-.5, -.2, .8], n: [.6, .2, .6] }, s: { lids: [1, O, 1] } }));
    c.layer(hop(.78, 12, 11, { pitch: 1.4 })); c.layer((t, st) => { const w = t / .78 * 2 * PI; st.add('lh.p', [-Math.max(0, S(w - 1.5)) * 3, Math.max(0, S(w - 1.5)) * 6, 0]); }); c.layer(sac(track([[0, 1], [.26, .9], [.44, 1.24], [.78, 1]])));
  });

  // ------------------------------------------------------------------ BASIC - Tongue-Lashing. reaches 2.6 m. impact .5
  F.clip('attack', { length: 1.4, wind: { amp: .6 } }, c => {
    c.pose(0, S0)
      .pose(.26, { hips: { p: [0, SIT - .8, 2.6], r: [10, 4, 0] }, spine: [5, 0, 0], chest: [4, 0, 0], neck: [4, 0, 0], head: [8, 0, 0], lh: { p: [-14.4, 24, -5], f: [-.4, .7, -.5], n: [.5, 0, -.8] }, s: { lids: [1, .56, 1], throat: [1.35, 1.3, 1.35] } }, 'out').pose(.38, { hips: { p: [0, SIT - 1.4, 3.2], r: [12, 4, 0] }, head: [12, 0, 0], s: { lids: [1, .62, 1] } }, 'sine')
      .pose(.48, { hips: { p: [0, SIT + .8, -4.4], r: [-14, 2, 0] }, spine: [-6, 0, 0], chest: [-6, 0, 0], neck: [6, 0, 0], head: [13, 0, 0], r: { jaw: [-24, 0, 0] }, p: { head: [0, 1.6, 0] }, s: { lids: OPEN, throat: [.8, .7, .8], eye_r: [1.14, 1.14, 1.14], eye_l: [1.14, 1.14, 1.14] }, lh: { p: [-15.4, 26, -2], f: [-.7, .5, .3], n: [.4, .4, -.7] }, fl: { p: [-4.4, 0, -6], r: [0, 30, 0] } }, 'in')
      .pose(.6, { hips: { p: [0, SIT + .4, -4], r: [-12, 2, 0] }, head: [11, 0, 0] }, 'sine')
      .pose(.72, { hips: { p: [0, SIT, -1], r: [2, 4, 0] }, spine: [0, 0, 0], chest: [0, 0, 0], neck: [2, 0, 0], head: [8, 0, 0], r: { jaw: [-10, 0, 0] }, s: { eye_r: [1, 1, 1], eye_l: [1, 1, 1] } }, 'out').pose(.8, { r: { jaw: [0, 0, 0] }, p: { head: [0, 0, 0] }, s: { lids: SHUT, throat: [1.5, 1.4, 1.5] }, head: [2, 0, 0], lh: { p: [-12.6, 21, -8], f: [.7, .3, -.6], n: [.4, 0, .9] } }, 'in2').pose(1, { s: { lids: SHUT, throat: [1.1, 1.1, 1.1] }, head: [-6, 0, 3], fl: { p: [-4, 1, -3], r: [10, 34, 0] } }, 'io2')
      .pose(1.4, S0, 'io2');
    c.layer(lick(track([[.42, 0], [.5, 42], [.58, 41], [.74, 0]]))); c.layer((t, st) => { const u = (t - .5) / .24; if (u > 0 && u < 1) { const a = S(u * 26) * (1 - u) * 3; st.set('r:tongue', [a, 0, 0]); const p = st.get('p:tip', [0, 0, 0]); st.set('p:tip', [p[0], p[1] - p[2] * -S(a * PI / 180), p[2]]); } });
  });

  // ------------------------------------------------------------------ ABILITY - Big Gulp. breathes in until 1.7, holds, BURP 2.06, excuses himself
  F.clip('ability1', { length: 3.8, wind: { amp: .9 } }, c => {
    c.pose(0, S0)
      .pose(.4, { hips: { p: [0, SIT - 1.4, 1], r: [-4, 0, 0] }, spine: [-4, 0, 0], chest: [-4, 0, 0], head: [-4, 0, 0], s: { lids: [1, .7, 1] }, lh: { p: [-12.4, 20, -9], f: [.7, -.3, -.6], n: [.4, 0, .9] } }, 'io2')
      .pose(.72, { hips: { p: [0, SIT + 1, 1.4], r: [10, 0, 0] }, spine: [5, 0, 0], chest: [6, 0, 0], neck: [5, 0, 0], head: [10, 0, 0], r: { jaw: [-26, 0, 0] }, s: { lids: [1, .2, 1] }, rh: { p: [15.4, 17, -5], d: [-.14, .99, .04], e: [.12, -.02, -.99] }, lh: { p: [-15.6, 27, -5], f: [-.6, .7, -.4], n: [.3, .1, -.95] } }, 'io2')
      .pose(.96, { r: { jaw: [0, 0, 0] }, neck: [1, 0, 0], head: [2, 0, 0], s: { lids: OPEN } }, 'io2')
      .pose(1.7, { hips: { p: [0, SIT + 2.6, 2.4], r: [5, 0, 0] }, spine: [2, 0, 0], chest: [2, 0, 0], neck: [-2, 0, 0], head: [-3, 0, 0], fr: { p: [4.6, 0, .4], r: [-16, -40, 0] }, fl: { p: [-4.6, 0, 0], r: [-16, 40, 0] }, rh: { p: [16.4, 20, -4], d: [-.02, .99, .06], e: [.12, -.02, -.99] }, lh: { p: [-17, 28.4, -4], f: [-.9, .4, -.1], n: [.2, .3, -.95] }, s: { eye_r: [1.2, 1.24, 1.2], eye_l: [1.2, 1.24, 1.2] } }, 'sine')
      .pose(1.92, { hips: { p: [0, SIT + 2.8, 3.2], r: [8, 0, 0] }, head: [-2, 0, 0], r: { jaw: [0, 0, 0] }, p: { head: [0, .8, 0] }, s: { lids: OPEN, eye_r: [1.26, 1.32, 1.26], eye_l: [1.26, 1.32, 1.26] } }, 'sine')
      .pose(2.06, { hips: { p: [0, SIT - .6, -3.4], r: [-8, 0, 0] }, spine: [-5, 0, 0], chest: [-5, 0, 0], neck: [10, 0, 0], head: [26, 0, 0], r: { jaw: [-32, 0, 0] }, p: { head: [0, 3.4, -1] }, fr: { p: [4.4, 0, .4], r: [0, -36, 0] }, fl: { p: [-4.4, 0, 0], r: [0, 36, 0] }, s: { lids: [1, .86, 1], eye_r: [1, 1, 1], eye_l: [1, 1, 1] }, rh: { p: [16.4, 15, -6], d: [-.4, .84, .36], e: [.12, .36, -.92] }, lh: { p: [-16.4, 23, -1], f: [-.7, -.2, .7], n: [.5, .2, .5] } }, 'in')
      .pose(2.56, { hips: { p: [0, SIT - .2, 1.6], r: [-3, 0, 0] }, head: [22, 0, 0], r: { jaw: [-27, 0, 0] }, p: { head: [0, 2.6, 0] } }, 'out').pose(2.72, { r: { jaw: [0, 0, 0] }, p: { head: [0, 0, 0] }, s: { lids: OPEN }, hips: { p: [0, SIT, 1], r: [0, 2, 0] }, spine: [0, 0, 0], chest: [-2, 0, 0], neck: [0, 0, 0], head: [2, 0, 0] }, 'in2')
      // pardon me
      .pose(2.98, { lh: { p: [-6.6, 27, -13.4], f: [.86, .48, .1], n: [.1, 0, .99] }, el: [-.9, -.5, .1], head: [3, 14, -4], neck: [0, 4, 0], s: { lids: [1, .1, 1] }, rh: { p: [14.8, 13.6, -6.4], d: [-.3, .95, .1], e: [.12, -.06, -.99] } }, 'io2').pose(3.2, { head: [1, -12, -3], neck: [0, -4, 0] }, 'io2')
      .pose(3.46, { head: [-5, -4, 0], s: { lids: [1, .9, 1] } }, 'io2').pose(3.8, S0, 'io2');
    c.layer(sac(track([[0, 1], [.5, .8], [.74, .84], [1.02, 1.75], [1.12, 1.6], [1.34, 2.2], [1.44, 2.06], [1.68, 2.62], [1.78, 2.54], [1.95, 2.76], [2.02, 2.8], [2.16, .74], [2.7, .8], [2.86, 1.12], [3.1, 1]])));
    c.layer((t, st) => { if (t > 1 && t < 2.06) { const k = (t - 1) / 1.06, w = S(t * 34) * k * .9; st.add('hips.p', [w * .3, 0, 0]); st.add('r:head', [0, 0, w]); st.add('rh.p', [w * .4, 0, 0]); } });
  });

  F.clip('hit', { length: .62, wind: { amp: .4 } }, c => {
    c.pose(0, S0)
      .pose(.08, { hips: { p: [.2, SIT - .4, 3], r: [12, 2, 4] }, spine: [5, 0, 3], chest: [5, 0, 3], neck: [4, 0, 2], head: [10, 6, 6], r: { jaw: [-14, 0, 0] }, s: { lids: SHUT, throat: [1.6, 1.4, 1.6] }, lh: { p: [-15, 25, -5], f: [-.6, .6, -.4], n: [.3, 0, -.9] } }, 'out')
      .pose(.24, { hips: { p: [.1, SIT - 1.6, .8], r: [-4, 6, -1] }, spine: [-3, 0, 0], chest: [-5, 0, 0], neck: [-2, 0, 0], head: [-4, 0, -2], r: { jaw: [0, 0, 0] }, s: { lids: [1, .7, 1], throat: [.9, .9, .9] } }, 'io2')
      .pose(.62, S0, 'io2');
  });

  // ------------------------------------------------------------------ DEATH. Hiccups the light out, goes over backwards, is covered by his own parasol. holds
  const fall = [[1.3, 0], [1.78, 88], [1.9, 82], [2.04, 87]];
  F.clip('death', { length: 3.8, hold: true, wind: { amp: .2 } }, c => {
    c.pose(0, S0)
      .pose(.12, { rw: 0, hips: { p: [.2, SIT - .4, 3], r: [12, 2, 4] }, spine: [5, 0, 3], chest: [5, 0, 3], neck: [4, 0, 2], head: [10, 6, 6], s: { lids: SHUT }, rh: { p: [15, 22, -7], d: [-.2, .97, .1], e: [.12, -.06, -.99] }, lh: { p: [-15, 25, -5], f: [-.6, .6, -.4], n: [.3, 0, -.9] } }, 'out')
      .pose(.5, { hips: { p: [0, SIT - 1, .6], r: [-3, 0, 0] }, spine: [-3, 0, 0], chest: [-6, 0, 0], neck: [0, 0, 0], head: [0, 0, -3], s: { lids: OPEN }, lh: { p: [-7, 24, -13], f: [.8, .3, -.1], n: [.1, 0, .99] } }, 'io2')
      .pose(.72, { head: [3, 0, -3], r: { jaw: [0, 0, 0] } }, 'sine').pose(.82, { hips: { p: [0, SIT + 1.6, .4], r: [2, 0, 0] }, head: [14, 0, 0], r: { jaw: [-26, 0, 0] } }, 'in').pose(1.02, { hips: { p: [0, SIT - .6, .4], r: [2, 0, 0] }, head: [12, 0, 0], r: { jaw: [-8, 0, 0] } }, 'out')
      .pose(1.3, { hips: { p: [0, SIT - .6, 1.6], r: [6, 0, 3] }, spine: [2, 0, 2], chest: [2, 0, 2], neck: [4, 0, 0], head: [16, -4, 4], r: { jaw: [0, 0, 0] }, s: { lids: [1, .5, 1] }, lh: { p: [-14, 22, -8], f: [-.3, -.2, -.9], n: [.8, .5, 0] } }, 'io2')
      .pose(1.78, { hips: { p: [0, SIT, 0], r: [2, 0, 0] }, spine: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [-6, 0, 0], fr: { p: [6, 5, -6], r: [30, -40, 0] }, fl: { p: [-6, 6, -5], r: [30, 40, 0] }, lh: { p: [-19, 26, -3], f: [-.9, .3, 0], n: [0, .2, -1] }, s: { lids: SHUT }, rh: { p: [16, 24, -7], d: [.1, .7, -.7], e: [.3, -.7, -.64] } }, 'in2')
      // legs up, one last kick
      .pose(2.1, { fr: { p: [7, 7, -9], r: [20, -46, 0] }, fl: { p: [-7, 6, -8], r: [20, 46, 0] } }, 'io2').pose(2.4, { fr: { p: [7.4, 4, -11], r: [-10, -50, 0] } }, 'in2').pose(2.5, { fr: { p: [7.4, 7, -8.4], r: [24, -50, 0] } }, 'out').pose(2.62, { fr: { p: [7.4, 4.6, -10.4], r: [-6, -50, 0] } }, 'io2')
      .pose(3.1, { fr: { p: [8, 7, -7], r: [16, -56, 0] }, fl: { p: [-8, 7, -7], r: [16, 56, 0] }, rh: { p: [15.6, 19, -10], d: [-.5, .3, -.8], e: [-.6, .3, -.74] }, r: { pad: [0, 0, 0] } }, 'io2')
      .pose(3.46, { rh: { p: [15.4, 17.6, -9.4], d: [-.87, .47, -.16], e: [-.12, .1, -.98] }, r: { pad: [84, 0, 0] } }, 'in2').pose(3.56, { r: { pad: [76, 0, 0] } }, 'out').pose(3.72, { r: { pad: [87, 0, 0] } }, 'in2').pose(3.8, { r: { pad: [87, 0, 0] } });
    c.layer(F.topple(fall, [1, 0, 0], [0, 0, 8])); c.layer(sac(track([[0, 1], [.12, 1.5], [.4, 1], [.7, 1.5], [.82, .6], [1.3, .7], [3.8, .62]])));
  });

  // ------------------------------------------------------------------ VICTORY. Catches one, enjoys it, lifts his parasol to you. holds
  F.clip('victory', { length: 3.6, hold: true, wind: { amp: .9 } }, c => {
    c.pose(0, S0)
      .pose(.3, { head: [10, 14, 0], neck: [4, 4, 0], s: { lids: [1, .1, 1] } }, 'io2').pose(.5, { head: [18, 16, 0], neck: [6, 4, 0] }, 'sine')
      .pose(.6, { head: [26, 16, 0], neck: [10, 4, 0], chest: [6, 2, 0], r: { jaw: [-30, 0, 0] }, hips: { p: [0, SIT + 1.4, 0], r: [10, 8, 0] }, s: { lids: OPEN } }, 'in2').pose(.84, { head: [12, 8, 0], neck: [4, 2, 0], chest: [0, 0, 0], r: { jaw: [0, 0, 0] }, hips: { p: [0, SIT, 0], r: [5, 8, 0] } }, 'out')
      .pose(1.1, { head: [2, -4, 0], neck: [0, 0, 0], s: { lids: SHUT } }, 'io2').pose(1.34, { head: [-5, -4, 0], s: { lids: SHUT } }, 'io2').pose(1.6, { head: [2, -4, 5], s: { lids: [1, .6, 1] }, lh: { p: [-8, 20, -12], f: [.9, .1, -.1], n: [.1, 0, .99] } }, 'io2')
      // off with the hat
      .pose(2.1, { rw: 0, hips: { p: [0, SIT + 1, .4], r: [6, 4, 0] }, chest: [2, 0, 0], head: [5, -3, 0], rh: { p: [19, 30, -6], d: [.3, .95, 0], e: [.1, 0, -.99] }, lh: { p: [-6, 22, -12.6], f: [.95, .1, 0], n: [.1, 0, .99] } }, 'io2')
      .pose(2.56, { hips: { p: [0, SIT - 1.4, 1], r: [-13, 0, 0] }, spine: [-7, 0, 0], chest: [-5, 0, 0], neck: [6, 0, 0], head: [14, 0, 0], rh: { p: [20, 26, -8], d: [.72, .68, -.12], e: [.1, -.1, -.99] }, fl: { p: [-4, 0, 1], r: [0, 36, 0] }, s: { lids: [1, .66, 1] } }, 'io2').pose(2.86, { s: { lids: [1, .7, 1] } }, 'sine')
      .pose(3.2, { hips: { p: [0, SIT + .6, 0], r: [6, 8, 0] }, spine: [2, -1, 0], chest: [-1, -2, 0], neck: [0, 0, 0], head: [3, -4, 4], rh: { p: [14.4, 23.4, -7], d: [-.3, .95, .1], e: [.12, -.06, -.99] }, lh: { p: [-11.6, 21.6, -9.4], f: [.86, -.3, -.42], n: [.4, 0, .9] }, s: { lids: [1, .26, 1] } }, 'io2').pose(3.6, { hips: { p: [0, SIT + .2, 0], r: [5, 8, 0] } }, 'sine');
    c.layer(lick(track([[.56, 0], [.64, 32], [.68, 32], [.8, 0]]))); c.layer(sac(track([[0, 1], [.6, .9], [1.02, .9], [1.2, 1.7], [1.5, 1], [3.2, 1], [3.6, 1.12]]))); c.layer((t, st) => { st.add('r:pad', [0, 360 * sm((t - 1.7) / 1.5), 0]); });
  });
})();
