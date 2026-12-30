/* Motion rig for Dodman: no legs. The lower half of an eyestalk is posed, the upper half swings after it; caparison and pennants hang. */
(function () {
  const F = Forge, RL = [['r', 1], ['l', -1]];
  F.rig({
    edged: false, legs: {}, wrist: 179, grip: 2.88,
    chains: [
      ...RL.map(([n, k]) => ({ bones: ['st_' + n + '1'], end: [k * 5.8, 54.6, -15.4], stiff: 520, grav: 14, drag: .05, radius: .3, hits: [], windK: .1, max: 38, vmax: 320 })), ...RL.map(([n, k]) => ({ bones: ['feel_' + n], end: [k * 3.8, 29.4, -26.4], stiff: 340, grav: 20, drag: .06, radius: .3, hits: [], windK: .2, max: 40 })),
      ...RL.flatMap(([n, k]) => [0, 1, 2, 3].map(i => ({ bones: ['cp' + n + i], end: [k * (8.4 - (i === 3 ? 1 : 0)), 2.4, [-5.6, 1.8, 9.2, 16.6][i]], stiff: 90, grav: 210, drag: .1, push: [k, 0, 0], sheet: 'cap' + n, stretch: 1.12, radius: .5, hits: ['sole'], windK: .4, max: 30, floor: .3 }))),
      ...[['pen0', 'pen1', 9.8, 6.12, -13], ['pen2', 'pen3', 19, 14.4, -10]].map(([a, b, x, y, z]) => ({ bones: [a, b], end: [x + 16, y + 39, z], stiff: [150, 110], grav: 90, drag: .07, radius: .3, hits: [], windK: 1.4, max: [70, 60], floor: .5, vmax: 260 })),
    ],
    colliders: [{ bone: 'hips', a: [0, 5, -4], b2: [0, 5, 18], r: 7, tag: 'sole' }], lag: [],
  });
})();
