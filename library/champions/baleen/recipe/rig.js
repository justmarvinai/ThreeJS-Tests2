/* Motion rig for Baleen: an ordinary pair of arms and legs, very large. The room hangs in her chest on four ropes, the lamp on one, and the cape is an old sail in four strips. */
(function () {
  const F = Forge, chains = [];
  [[-15.6, 58], [-5.4, 47], [5.4, 45], [15.6, 55]].forEach(([x, L], i) => chains.push({ bones: [0, 1, 2].map(j => 'cp' + i + j), end: [x * 1.1, 73 - L, 17], stiff: 40, grav: 240, drag: .09, radius: 1, hits: ['leg', 'body'], push: [0, 0, 1], windK: .8, max: 62, vmax: 380, sheet: 'cape', floor: .8 }));
  chains.push({ bones: ['rm'], end: [0, 46.4, 3.6], stiff: 60, grav: 230, drag: .06, radius: 1, hits: [], windK: 0, max: 13, vmax: 200 }, { bones: ['lmp'], end: [-7.7, 58.4, -4.4], stiff: 24, grav: 260, drag: .04, radius: 1, hits: [], windK: .1, max: 26, vmax: 260 }, { bones: ['ap0', 'ap1'], end: [0, 19.6, -4.5], stiff: 40, grav: 240, drag: .08, radius: 1, hits: ['leg'], push: [0, 0, -1], windK: .6, max: 64, vmax: 420 });
  [['asr', 11.6, 28], ['asl', -11.6, 25]].forEach(([b, x, y]) => chains.push({ bones: [b], end: [x, y, 4], stiff: 50, grav: 230, drag: .08, radius: 1, hits: ['leg'], push: [Math.sign(x), 0, 0], windK: .5, max: 54, vmax: 400 }));
  F.rig({ edged: true, wrist: 84, grip: 5.44, fists: {}, pauldrons: { r: 'rof' }, pauldronFollow: .3, chains, colliders: F.legCaps(9.4, 38, 23, 6, 5.6, 7).concat([{ bone: 'chest', a: [0, 48, 3], b2: [0, 72, 3], r: 13, tag: 'body' }]), lag: [{ bone: 'hat', freq: 3, damp: .2, max: 1.4, rot: 6 }, { bone: 'mhd', freq: 4, damp: .3, max: 0, rot: 10 }] });
})();
