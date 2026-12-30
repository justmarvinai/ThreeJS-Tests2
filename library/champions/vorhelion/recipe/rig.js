/* Motion rig for Vorhelion: cloth chains, colliders and floating parts. Loaded after forge-motion.js. */
(function () {
  const F = Forge; const xs = [-10, -5.1, 0, 5.1, 10].map(x => x * .8), ends = [4.4, 4, 2.2, 3.4, 4.8];
  const capeCol = c => ({ bones: [0, 1, 2, 3, 4].map(r => `cape_${c}_${r}`), end: [xs[c], ends[c], 6 + (c % 2 ? .45 : 0)], sheet: 'cape', stiff: [520, 230, 140, 100, 80], grav: 215, drag: .15, lateral: .45, vmax: 170, push: [0, 0, 1], radius: 1.1, hits: ['leg', 'torso'], max: [66, 46, 42, 38, 36] });
  const tasset = (s, k) => ({ bones: ['tasset_' + s], end: [k * 8, 14.6, 0], stiff: 900, grav: 60, drag: .22, push: [k, 0, -.15], radius: .4, hits: ['leg' + s], windK: .1, max: 60 });
  F.rig({
    grip2: [0, -6.4, 0],
    chains: [
      { bones: ['tabard_1', 'tabard_2', 'tabard_3'], end: [0, 4, -5], stiff: [300, 170, 120], grav: 150, drag: .13, lateral: .3, push: [0, 0, -1], radius: .9, hits: ['leg'], windK: .6, max: [100, 60, 50] },
      { bones: ['sash1_r', 'sash2_r'], end: [5.6, 6.6, 2.8], stiff: [300, 140], grav: 140, drag: .13, push: [.5, 0, 1], radius: .4, hits: ['legr'], windK: .6, under: 'cape' },
      { bones: ['sash1_l', 'sash2_l'], end: [-5.6, 6.6, 2.8], stiff: [300, 140], grav: 140, drag: .13, push: [-.5, 0, 1], radius: .4, hits: ['legl'], windK: .6, under: 'cape' },
      tasset('r', 1), tasset('l', -1),
      ...[0, 1, 2, 3, 4].map(capeCol), // last: it drapes over the sashes
    ],
    colliders: ['r', 'l'].flatMap(s => { const k = s === 'r' ? 1 : -1; const mk = (bone, a, b2, r, z = [0, 0]) => ['leg', 'leg' + s].map(tag => ({ bone: bone + '_' + s, a: [k * 4.3, a, z[0]], b2: [k * 4.3, b2, z[1]], r, tag })); return [...mk('thigh', 22, 13, 3.9), ...mk('shin', 13, 4, 4.7), ...mk('foot', 2.4, 2.4, 2.9, [-4, 2.4])]; })
      .concat([{ bone: 'chest', a: [-4, 40, 1], b2: [4, 40, 1], r: 4.4, tag: 'torso' }, { bone: 'chest', a: [-4, 33, 0], b2: [4, 33, 0], r: 4.6, tag: 'torso' }, { bone: 'hips', a: [-3, 24, 0], b2: [3, 24, 0], r: 4.6, tag: 'torso' }]),
    lag: [{ bone: 'halo', freq: 2, damp: .5, max: 3.2, rot: 9 }],
  });
})();
