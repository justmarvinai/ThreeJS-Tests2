/* Motion rig for Lucan: legs and upper arms are the usual ones, the lower pair of arms are limbs that follow the chest. Tabard, tassets, keys, feelers and moustache follow by themselves. */
(function () {
  const F = Forge, limbs = { br: { bones: ['bu_r', 'bf_r', 'bh_r'], on: 'chest', pole: [.8, -.5, -.1] }, bl: { bones: ['bu_l', 'bf_l', 'bh_l'], on: 'chest', pole: [-.8, -.5, -.1] } };
  const chains = [{ bones: ['tb0', 'tb1'], end: [0, 4, -9.8], stiff: 30, grav: 260, drag: .07, radius: .7, hits: ['leg'], push: [0, 0, -1], windK: .7, max: 60, vmax: 300 }];
  for (const [n, k] of [['r', 1], ['l', -1]]) { chains.push({ bones: ['ts_' + n], end: [k * 10.6, 10.4, -1], stiff: 60, grav: 260, drag: .09, radius: .6, hits: ['leg'], push: [k, 0, 0], windK: .1, max: 34 }); chains.push({ bones: ['an_' + n, 'ao_' + n], end: [k * 21, 45, -28], stiff: 420, grav: 14, drag: .05, radius: .3, hits: [], windK: .5, max: 34 }); chains.push({ bones: ['mu_' + n], end: [k * 11, 42, -21.4], stiff: 520, grav: 10, drag: .06, radius: .3, hits: [], windK: .5, max: 26 }); }
  chains.push({ bones: ['kr'], end: [5, 14.6, -20.4], stiff: 6, grav: 320, drag: .05, radius: .4, hits: [], windK: .3, max: 70, vmax: 320 }); [[2.8, 7.6], [5, 9], [7.2, 6.8]].forEach(([x, l], i) => chains.push({ bones: ['ky' + i], end: [x, 13.6 - l, -20.4], stiff: 4, grav: 320, drag: .03 + i * .01, radius: .3, hits: [], windK: .5, max: 70, vmax: 340 }));
  F.rig({ edged: true, wrist: 74, grip: 4.2, fists: {}, limbs, chains, pauldrons: {}, colliders: F.legCaps(6.6, 20, 12, 3, 4.6, 4.4), lag: [] });
})();
