/* Motion rig for Pipette: arms as usual, long legs as limbs with the knee up and out. The coat hangs over the back of the stool, feelers are springs. */
(function () {
  const F = Forge, limbs = { r: { bones: ['la_r', 'lb_r', 'lc_r'], pole: [.55, .8, -.35] }, l: { bones: ['la_l', 'lb_l', 'lc_l'], pole: [-.55, .8, -.35] } }, chains = [];
  for (const [n, k] of [['r', 1], ['l', -1]]) { chains.push({ bones: ['cb0_' + n, 'cb1_' + n], end: [k * 6.6, 13, 10], stiff: 34, grav: 260, drag: .07, radius: .8, hits: ['seat'], push: [0, 0, 1], windK: .7, max: 60, vmax: 300, floor: .6 }); chains.push({ bones: ['cs0_' + n, 'cs1_' + n], end: [k * 13.5, 15, 3], stiff: 40, grav: 260, drag: .08, radius: .8, hits: ['seat'], push: [k, 0, 0], windK: .5, max: 54, vmax: 300, floor: .6 }); chains.push({ bones: ['an_' + n, 'ao_' + n], end: [k * 17, 82, -29], stiff: 420, grav: 10, drag: .05, radius: .3, hits: [], windK: .7, max: 34 }); }
  F.rig({ edged: false, wrist: 74, grip: 3.36, fists: {}, legs: {}, limbs, chains, pauldrons: {}, colliders: [{ bone: 'seat', a: [-2, 17.6, -.5], b2: [2, 17.6, -.5], r: 8.6, tag: 'seat' }], lag: [] });
})();
