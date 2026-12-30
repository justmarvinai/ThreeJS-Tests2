/* Motion rig for Carronade: six planted legs, two claws that follow the shell of the crab (`on`). Colours, lantern and weed swing, feelers are springs. */
(function () {
  const F = Forge, limbs = {}, T = [[30, 0, -21], [35, 0, 3], [31, 0, 27]]; for (const [n, k] of [['r', 1], ['l', -1]]) T.forEach(([x, y, z], i) => { limbs[n + i] = { bones: ['ul_' + n + i, 'll_' + n + i, [k * x, y, z]] }; });
  limbs.cr = { bones: ['ca_r', 'cf_r', 'cw_r'], on: 'chest', pole: [.8, .5, -.1] }; limbs.cl = { bones: ['ca_l', 'cf_l', 'cw_l'], on: 'chest', pole: [-.8, .5, -.1] };
  const chains = [{ bones: ['fl0', 'fl1', 'fl2'], end: [9.4, 54, 48.4], stiff: 26, grav: 40, drag: .06, radius: .4, hits: [], windK: 2.4, max: 46, vmax: 300 }, { bones: ['lt'], end: [-8, 34, 25], stiff: 6, grav: 320, drag: .04, radius: .6, hits: [], windK: .3, max: 60, vmax: 260 }];
  [[13.2, 17, -5, 9], [13.4, 17, 18, 11], [-13.4, 17, 5, 10], [-13.2, 17, 19, 8], [-7, 13, 20.4, 8], [6, 13, 20.4, 10]].forEach(([x, y, z, l], i) => chains.push({ bones: ['wd' + i], end: [x, y - l, z], stiff: 8, grav: 260, drag: .07, radius: .5, hits: ['hull'], push: i < 4 ? [Math.sign(x), 0, 0] : [0, 0, 1], windK: .6, max: 50, vmax: 240 }));
  for (const [n, k] of [['r', 1], ['l', -1]]) chains.push({ bones: ['fe_' + n + '0', 'fe_' + n + '1'], end: [k * 16, 42, -33], stiff: 420, grav: 8, drag: .05, radius: .3, hits: [], windK: .7, max: 40 });
  F.rig({ edged: false, arms: {}, legs: {}, limbs, chains, colliders: [{ bone: 'hull', a: [0, 18, -4], b2: [0, 18, 16], r: 11.6, tag: 'hull' }], lag: [] });
})();
