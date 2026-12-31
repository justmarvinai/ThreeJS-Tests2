/* Motion rig for Armilla: the usual body, a cape of night in four strips, three tails of day, sash and braid. The sphere is moved by the clips. */
(function () {
  const F = Forge, chains = [];
  [[1.4, 5, 11], [-3.6, 5.4, 7], [-8.6, 4.6, 6], [-12.4, 1.4, 9]].forEach(([x, z, y], i) => chains.push({ bones: [0, 1, 2].map(j => 'cp' + i + j), end: [x, y, z], stiff: 26, grav: 230, drag: .07, radius: .9, hits: ['leg', 'body'], push: [i > 2 ? -1 : 0, 0, i > 2 ? .4 : 1], windK: 1, max: 64, vmax: 420, sheet: 'cape' }));
  [[7.4, 1.8, 19], [6.6, 4.8, 23], [2.8, 5.6, 26]].forEach(([x, z, L], i) => chains.push({ bones: ['tl' + i + '0', 'tl' + i + '1'], end: [x, 37 - L, z], stiff: 40, grav: 240, drag: .07, radius: .8, hits: ['leg'], push: [[1, 0, 0], [.6, 0, .8], [0, 0, 1]][i], windK: .9, max: 62, vmax: 420 }));
  chains.push({ bones: ['sa0', 'sa1'], end: [0, 13.4, -4.9], stiff: 34, grav: 260, drag: .07, radius: .7, hits: ['leg'], push: [0, 0, -1], windK: .7, max: 60, vmax: 400 }, { bones: ['hb0', 'hb1', 'hb2'], end: [-6.8, 26, 2.8], stiff: 30, grav: 260, drag: .06, radius: 1.4, hits: ['body'], push: [-.4, 0, 1], windK: .5, max: 60, vmax: 420 });
  F.rig({ edged: true, wrist: 82, grip: 2.5, fists: {}, chains, pauldrons: { r: 'pauldron_r' }, colliders: F.legCaps(3.2, 34, 19.4, 6, 3.4, 3.2).concat([{ bone: 'chest', a: [0, 36, 0], b2: [0, 52, 0], r: 5.4, tag: 'body' }]), lag: [] });
})();
