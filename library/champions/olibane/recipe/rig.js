/* Motion rig for Olibane: a taut chain that lags behind the fist, a skirt of six panels, a veil, two ear bells. The lid rattles. */
(function () {
  const F = Forge, sk = (n, x, z, push, side) => ({ bones: [n + '0', n + '1'], end: [x, 7.4, z], sheet: 'skirt', closed: true, stretch: 1.12, stiff: side ? [300, 160] : [120, 60], grav: 220, drag: .11, push, radius: side ? .2 : .7, hits: ['leg'], windK: .4, max: side ? [30, 30] : [60, 50], floor: .6 });
  F.rig({
    edged: false, wrist: 179, grip: 2.75, grip2: [0, 4.6, 0], fists: { l: {} },
    chains: [
      { bones: ['k1', 'k2', 'ball'], end: [8.4, 43, 0], stiff: [2600, 2200, 1900], grav: 60, drag: .14, vmax: 1400, windK: 0, max: [14, 14, 16], floor: .5 },
      sk('sf_r', 4.2, -3.6, [.1, 0, -1]), sk('ss_r', 5.7, 0, [1, 0, 0], 1), sk('sb_r', 3.2, 3.6, [0, 0, 1]), sk('sb_l', -3.2, 3.6, [0, 0, 1]), sk('ss_l', -5.7, 0, [-1, 0, 0], 1), sk('sf_l', -4.2, -3.6, [-.1, 0, -1]), { ...sk('sc', 0, -4.5, [0, 0, -1]), sheet: undefined, closed: undefined, end: [0, 5.4, -4.5], radius: 1.6 },
      { bones: ['veil0', 'veil1', 'veil2'], end: [0, 21.4, 4.6], stiff: [160, 80, 50], grav: 150, drag: .12, push: [0, 0, 1], radius: .9, hits: ['body'], windK: .8, max: [34, 40, 44] },
      ...['r', 'l'].map(n => ({ bones: ['ear_' + n], end: [n === 'r' ? 7.4 : -7.4, 48, .6], stiff: 6, grav: 320, drag: .05, radius: .5, hits: [], windK: .2, max: 60 })),
    ],
    colliders: [...F.legCaps(3, 24.6, 13.8, 3, 2.8, 2.5), { bone: 'chest', a: [-3, 39, .2], b2: [3, 39, .2], r: 4.1, tag: 'body' }, { bone: 'hips', a: [-2, 27, .2], b2: [2, 27, .2], r: 3.8, tag: 'body' }], lag: [],
  });
})();
