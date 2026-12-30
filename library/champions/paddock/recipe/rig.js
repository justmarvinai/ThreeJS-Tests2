/* Motion rig for Paddock: hardly any cloth. What moves is weight: belly, lily pad, watch chain and the lamp he emptied. */
(function () {
  Forge.rig({
    edged: true, wrist: 88, grip: 3.2, fists: { l: {} },
    chains: [
      { bones: ['lamp'], end: [-10.3, 10.4, 1.6], stiff: 40, grav: 260, drag: .06, push: [-1, 0, 0], radius: .8, windK: .1, max: 55 },
      { bones: ['chain'], end: [0, 18.4, -9.3], stiff: 90, grav: 220, drag: .1, push: [0, 0, -1], radius: .4, windK: .1, max: 40 },
    ],
    lag: [{ bone: 'gut', freq: 4.6, damp: .24, max: .9, rot: 5 }, { bone: 'pad', freq: 4, damp: .28, max: .9, rot: 12 }],
  });
})();
