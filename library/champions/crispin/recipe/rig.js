/* Motion rig for Crispin: springy legs that fold backwards, two antennae of four links, wing cases that hang like coat tails. */
(function () {
  const ant = (s, k) => ({ bones: [1, 2, 3, 4].map(i => `ant${i}_${s}`), end: [k * 15.4, 55.8, 11], stiff: [520, 380, 280, 200], grav: 10, drag: .12, radius: .3, windK: .5, max: [16, 18, 22, 26] });
  const tail = (s, k) => ({ bones: ['case_' + s, 'caseb_' + s], end: [k * 1.4, 3.6, 4.1], stiff: [340, 170], grav: 90, drag: .13, push: [k * .3, 0, 1], radius: .8, hits: ['body'], windK: .3, max: [50, 40] });
  Forge.rig({
    edged: true, wrist: 179 /* a violinist's left wrist */, grip: 2.112, fists: { l: {} },
    chains: [ant('r', 1), ant('l', -1), tail('r', 1), tail('l', -1)],
    colliders: [{ bone: 'hips', a: [0, 18, .4], b2: [0, 13, .6], r: 2.6, tag: 'body' }],
    lag: [{ bone: 'fly', freq: 3.2, damp: .3, max: .7, rot: 10 }],
  });
})();
