/* Motion rig for Thuban, Awakened Form. No weapon: both hands are open hands. Wings, tail, jaw and fins are posed by hand in anims.js, only the plates on her hips swing. */
(function () {
  const F = Forge, chains = [];
  chains.push({ bones: ['pf'], end: [0, 25, -7], stiff: 220, grav: 140, drag: .14, radius: 1.6, hits: ['leg'], push: [0, 0, -1], windK: .3, max: 70, vmax: 300, floor: 1 });
  [['ps_r', 12.6, 1], ['ps_l', -12.6, -1]].forEach(([b, x, k]) => chains.push({ bones: [b], end: [x, 27.4, -1], stiff: 300, grav: 130, drag: .16, radius: 1.8, hits: ['leg'], push: [k, 0, 0], windK: .2, max: 60, vmax: 280, floor: 1 }));
  F.rig({ weapon: null, wrist: 74, pauldronFollow: .46, chains, colliders: F.legCaps(7, 55, 31, 7.4, 5, 4.4) });
})();
