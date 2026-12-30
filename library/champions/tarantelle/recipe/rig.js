/* Motion rig for Tarantelle: eight limbs that carry the skirt, curtains of web at the knees, three cocoons on strings below the hoop, a feather. */
(function () {
  const F = Forge, D = Math.PI / 180, limbs = {}, chains = [];
  for (const [n, k] of [['r', 1], ['l', -1]]) [27, 68, 112, 152].forEach((a0, i) => { const sx = Math.sin(k * a0 * D), cz = -Math.cos(a0 * D); limbs[n + i] = { bones: ['ul_' + n + i, 'll_' + n + i, [sx * 26, 0, cz * 26 + 1]], pole: [sx * .55, .85, cz * .55] }; chains.push({ bones: ['fr_' + n + i], end: [sx * 23.4, 21, cz * 23.4 + 1], stiff: 44, grav: 200, drag: .08, radius: .6, hits: [], push: [sx, 0, cz], windK: .8, max: 58, vmax: 300, floor: .5 }); });
  [[-6, -9, 11], [8, -4, 8], [-1, 10, 10]].forEach(([x, z, l], i) => chains.push({ bones: ['ck' + i], end: [x, 23.6 - l, z], stiff: 6, grav: 300, drag: .04, radius: .6, hits: [], windK: .3, max: 50, vmax: 260 }));
  chains.push({ bones: ['pl0', 'pl1'], end: [-8.4, 87.4, 9], stiff: 240, grav: 12, drag: .05, radius: .3, hits: [], windK: 1, max: 38 });
  F.rig({ edged: true, wrist: 78, grip: 2.75, fists: {}, legs: {}, limbs, chains, pauldrons: {}, colliders: [], lag: [] });
})();
