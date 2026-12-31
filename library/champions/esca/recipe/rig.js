/* Motion rig for Esca: two arms, two ballet legs, a train in three strips, and a fishing line that is solved like an arm so the singer can be put anywhere on stage. */
(function () {
  const F = Forge, chains = [], K = .58, hy = y => 62.4 + (y - 14.6) * K, hz = z => 1 + (z - 8) * K, LY = 143.2, LZ = -8.28;
  [-6.4, 0, 6.4].forEach((x, i) => chains.push({ bones: [0, 1, 2].map(j => 'tr' + i + j), end: [x, i === 2 ? 3 : 2, i === 1 ? 7.2 : 6.6], stiff: 44, grav: 230, drag: .09, radius: 1, hits: ['leg'], push: [0, 0, 1], windK: .8, max: 66, vmax: 420, sheet: 'train', floor: .9 }));
  for (let i = 0; i < 4; i++) { const a = (45 + i * 90) * Math.PI / 180; chains.push({ bones: ['hm' + i], end: [Math.sin(a) * 3.4, LY - 23.3, LZ + Math.cos(a) * 3.4], stiff: 60, grav: 120, drag: .1, radius: .4, hits: [], windK: .6, max: 60, vmax: 300 }); }
  [[-10, 15], [-3, 19]].forEach(([x, L], i) => chains.push({ bones: ['pm' + i + 'a', 'pm' + i + 'b'], end: [x * K, hy(67 + L), hz(1 + i * 3)], stiff: 240, grav: 60, drag: .08, radius: .5, hits: [], windK: .5, max: 34, vmax: 300 }));
  F.rig({ edged: true, wrist: 80, grip: 3.84, fists: {}, arms: { r: ['upperarm_r', 'forearm_r', 'hand_r'], l: ['upperarm_l', 'forearm_l', 'hand_l'] }, pauldrons: {}, colliders: F.legCaps(5.6, 37, 21, 6, 3.8, 4.4), limbs: { lu: { bones: ['il0', 'il1', 'sng'], pole: [0, .75, -.65], on: 'head' } }, chains, lag: [{ bone: 'tut', freq: 3.4, damp: .2, max: 1.2, rot: 9 }, { bone: 'dor', freq: 3, damp: .24, max: 0, rot: 9 }, { bone: 'lge', freq: 4.4, damp: .2, max: .6, rot: 10 }, { bone: 'hus', freq: 3.6, damp: .18, max: .8, rot: 8 }, { bone: 'tia', freq: 4.4, damp: .2, max: .4, rot: 10 }] });
  window.ESCA_LURE = F.R.C.limbs.lu.end.toArray();
})();
