/* Motion rig for Mawkin: no legs and no arms, everything that hangs from the crossbar lags, the leaves are springs. */
(function () {
  const F = Forge, RL = [['r', 1], ['l', -1]], X = [7.4, 11, 14.4, 17.8], LEN = [11, 14.6, 10, 12.6], T = { f: [3.9, -3.9, 12.4], s: [5.4, 0, 9.6], b: [2.7, 3.9, 5.4] };
  F.rig({
    edged: false, legs: {}, arms: {},
    chains: [
      ...RL.flatMap(([n, k]) => X.map((x, i) => ({ bones: [`sv${n}${i}a`, `sv${n}${i}b`], end: [k * x, 38 - LEN[i], 0], stiff: 40, grav: 190, drag: .09, radius: .5, hits: [], windK: 1, max: [60, 50], floor: .5 }))),
      ...['f', 's', 'b'].flatMap(q => RL.map(([n, k]) => ({ bones: [`t${q}${n}0`, `t${q}${n}1`], end: [k * T[q][0], T[q][2], T[q][1]], stiff: 80, grav: 200, drag: .1, push: q === 'f' ? [0, 0, -1] : q === 's' ? [k, 0, 0] : [0, 0, 1], radius: 1, hits: ['pole'], windK: .7, max: [44, 40], floor: .5 }))),
      { bones: ['st0', 'st1'], end: [-22.6, 19, 0], stiff: 4, grav: 320, drag: .035, radius: 1.4, hits: [], windK: .2, max: [90, 70], floor: 1.6 }, { bones: ['scft'], end: [3, 32.6, -5.4], stiff: 60, grav: 180, drag: .08, push: [0, 0, -1], radius: .5, hits: ['body'], windK: .9, max: 70, floor: .5 },
      ...[0, 1, 2, 3, 4].map(i => ({ bones: ['lf' + i], end: [[0, 69.6, 0], [9, 66.6, 1], [-9, 67, 1], [3.4, 66, 7], [-3.4, 65, -6]][i], stiff: 560, grav: 20, drag: .05, radius: .4, hits: [], windK: .25, max: 34 })),
    ],
    colliders: [{ bone: 'pole', a: [0, 4, 0], b2: [0, 22, 0], r: 1.6, tag: 'pole' }, { bone: 'chest', a: [0, 28, 0], b2: [0, 40, 0], r: 4.4, tag: 'body' }], lag: [],
  });
})();
