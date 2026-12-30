/* Motion rig for Posy and the Colonel: a lantern on a string, a scarf in three links, braids, coat tails. The goose does the walking. */
(function () {
  const cape = (s, k) => ({ bones: ['coat_s_' + s], end: [k * 4.8, 22.4, 2.4], stiff: 300, grav: 60, drag: .18, push: [k, 0, 0], radius: .4, hits: ['goose'], windK: .4, max: 60 });
  const braid = (s, k) => ({ bones: ['braid_' + s], end: [k * 6.6, 31.6, 2.4], stiff: 150, grav: 120, drag: .12, push: [k, 0, .2], radius: .8, windK: .5, max: 60 });
  Forge.rig({
    edged: true, wrist: 88, grip: 2.5, fists: { l: {} },
    chains: [
      { bones: ['lantern'], end: [5.5, 43.7, -9], stiff: 5, grav: 320, drag: .05, radius: .5, windK: .25, max: 170 },
      { bones: ['scarf1', 'scarf2', 'scarf3'], end: [-3.4, 20, 7.2], stiff: [130, 80, 50], grav: 120, drag: .13, push: [0, 0, 1], radius: .8, hits: ['goose'], windK: .9, max: [80, 60, 60] },
      braid('r', 1), braid('l', -1), cape('r', 1), cape('l', -1),
    ],
    colliders: [{ bone: 'hips', a: [-1, 19, 0], b2: [-1, 19, 10], r: 5.6, tag: 'goose' }],
    lag: [{ bone: 'tail', freq: 6, damp: .2, max: .4, rot: 16 }, { bone: 'pan', freq: 5, damp: .3, max: .3, rot: 12 }, { bone: 'bow', freq: 7, damp: .2, max: .3, rot: 14 }],
  });
})();
