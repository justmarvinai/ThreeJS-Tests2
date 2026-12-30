/* Motion rig for Lancet: glass tassets on hooks, a mourning cape in three strips. */
(function () {
  const F = Forge, tas = (n, end, push, tag) => ({ bones: [n], end, stiff: 90, grav: 260, drag: .07, push, radius: .6, hits: ['leg'], windK: .15, max: 78, floor: .6 });
  F.rig({
    edged: true, wrist: 88, grip: 2.56, grip2: [0, -4.4, 0], fists: { l: {} },
    chains: [
      tas('tf', [0, 13.4, -4], [0, 0, -1]), tas('tq_r', [4.2, 15.8, -3.4], [.4, 0, -1]), tas('tq_l', [-4.2, 15.8, -3.4], [-.4, 0, -1]), tas('ts_r', [5.2, 14.4, 0], [1, 0, 0]), tas('ts_l', [-5.2, 14.4, 0], [-1, 0, 0]),
      ...[[-5.1, 9.6], [-.5, 11.2], [4.1, 12.8]].map(([x, y], c) => ({ bones: [0, 1, 2, 3].map(i => `cp${c}_${i}`), end: [x, y, 4.7], sheet: 'cape', stiff: [200, 70, 40, 26], grav: 130, drag: .12, push: [0, 0, 1], radius: 1.2, hits: ['leg', 'body'], windK: .8, max: [80, 50, 46, 46], floor: .8 })),
    ],
    colliders: [...F.legCaps(3.4, 25.6, 14.4, 3, 2.8, 2.6), { bone: 'chest', a: [-3, 42, .4], b2: [3, 42, .4], r: 3.8, tag: 'body' }, { bone: 'hips', a: [-2, 27, .4], b2: [2, 27, .4], r: 3.4, tag: 'body' }], lag: [],
  });
})();
