/* Motion rig for Constance. She is carved from one log: nothing on her flutters. Only the lantern and the anchor hang, and they always know which way is down. */
(function () {
  Forge.rig({
    edged: true, wrist: 88, grip: 2.75, fists: { l: {} }, legs: {},
    chains: [
      { bones: ['lantern'], end: [6.4, 11.8, -13.2], stiff: 4, grav: 340, drag: .045, radius: .5, windK: .12, max: 175 },
      { bones: ['anchor'], end: [13.6, 7.6, .8], stiff: 6, grav: 360, drag: .06, radius: .5, windK: .04, max: 70 },
    ],
    lag: [],
  });
})();
