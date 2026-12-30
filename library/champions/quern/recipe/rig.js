/* Motion rig for Quern: apron and beard lag, everything that turns is driven by layers in anims.js. */
(function () {
  const F = Forge;
  F.rig({
    edged: true, wrist: 100, grip: 3.584, grip2: [0, -9, 0],
    chains: [
      { bones: ['ap0', 'ap1'], end: [0, 7, -9.2], stiff: 90, grav: 230, drag: .1, push: [0, 0, -1], radius: .9, hits: ['leg'], windK: .5, max: [60, 50], floor: .6 }, { bones: ['beard'], end: [0, 42.6, -10], stiff: 260, grav: 120, drag: .08, push: [0, 0, -1], radius: .6, hits: [], windK: .5, max: 34 },
    ],
    colliders: F.legCaps(6, 18, 10.6, 3.4, 4, 3.8), lag: [],
  });
})();
