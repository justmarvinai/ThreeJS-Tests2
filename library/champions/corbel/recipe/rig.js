/* Motion rig for Corbel: an ordinary pair of arms and legs, all of it stone or lead. Only the cloth and the bell are allowed to swing. */
(function () {
  const F = Forge;
  F.rig({
    edged: true, wrist: 86, fists: {}, pauldrons: { r: 'pin', l: 'rf' }, pauldronFollow: .32, colliders: F.legCaps(9.8, 39, 22, 6, 6, 7),
    chains: [
      { bones: ['lo0', 'lo1'], end: [0, 10, -5.6], stiff: 40, grav: 260, drag: .07, radius: 1, hits: ['leg'], push: [0, 0, -1], windK: .8, max: 62, vmax: 420, floor: .6 },
      { bones: ['lb0', 'lb1'], end: [0, 8, 9.8], stiff: 40, grav: 260, drag: .07, radius: 1, hits: ['leg'], push: [0, 0, 1], windK: .8, max: 62, vmax: 420, floor: .6 },
      { bones: ['bel'], end: [21, 1, 1], stiff: 14, grav: 320, drag: .035, radius: 5, hits: ['leg'], push: [1, 0, 0], windK: .05, max: 100, vmax: 520, floor: 1.4 },
    ], lag: [{ bone: 'clp', freq: 3.4, damp: .08, max: 0, rot: 16 }],
  });
})();
