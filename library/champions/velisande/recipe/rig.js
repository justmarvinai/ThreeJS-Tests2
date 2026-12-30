/* Motion rig for Velisande: a seven-panel gown, wing tails, feathered antennae and a thread that follows the needle everywhere. */
(function () {
  const legs = ['r', 'l'].flatMap(s => { const k = s === 'r' ? 1 : -1, mk = (bone, a, b2, r) => ['leg', 'leg' + s].map(tag => ({ bone: bone + '_' + s, a: [k * 2.9, a, 0], b2: [k * 2.9, b2, 0], r, tag })); return [...mk('thigh', 27, 16, 2.7), ...mk('shin', 16, 5, 2.7)]; });
  const gown = (n, count, end, push, hits) => ({ bones: Array.from({ length: count }, (_, i) => n + (i + 1)), end, stiff: [420, 190, 120].slice(0, count), grav: 150, drag: .15, lateral: .35, push, radius: 1, hits, windK: .55, max: [74, 50, 46].slice(0, count), floor: .7 });
  const both = f => [f('r', 1), f('l', -1)];
  Forge.rig({
    edged: true, wrist: 88, grip2: [0, -5, 0], fists: { l: {} },
    chains: [
      gown('gf', 3, [0, 7.4, -4.1], [0, 0, -1], ['leg']),
      ...both((s, k) => gown('gq' + s, 2, [k * 4.9, 13, -1.7], [k, 0, -.4], ['leg' + s])), ...both((s, k) => gown('gs' + s, 3, [k * 5, 5.4, 2.3], [k, 0, .4], ['leg' + s])), ...both((s, k) => gown('gb' + s, 3, [k * 2.6, 3.2, 4.4], [k * .15, 0, 1], ['leg'])),
      ...both((s, k) => ({ bones: ['wt1_' + s, 'wt2_' + s], end: [k * 12.4, k > 0 ? 4.6 : 12.4, 4.1], stiff: [120, 60], grav: 110, drag: .12, lateral: .1, radius: .4, windK: .9, max: [56, 50], floor: .6 })),
      ...both((s, k) => ({ bones: ['ant1_' + s, 'ant2_' + s, 'ant3_' + s], end: [k * 2.6, 72, -4.4], stiff: [2600, 900, 420], grav: 0, drag: .16, radius: .2, windK: .3, max: [10, 14, 20] })),
      { bones: [1, 2, 3, 4, 5, 6].map(i => 'thread' + i), end: [8.5, -29.8, .2], stiff: [6, 4, 3, 3, 3, 3], grav: 170, drag: .07, radius: .3, windK: .8, max: [170, 90, 90, 90, 90, 90], floor: .5, hits: ['torso'] },
    ],
    colliders: [...legs, { bone: 'chest', a: [-2, 41, .5], b2: [2, 41, .5], r: 5.6, tag: 'torso' }, { bone: 'hips', a: [-2, 28, .5], b2: [2, 28, .5], r: 5, tag: 'torso' }],
    lag: [],
  });
})();
