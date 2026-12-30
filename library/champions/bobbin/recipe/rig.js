/* Motion rig for Bobbin: a tail in three soft segments, a tape measure, and light things on springs (antennae, hat, paper wings). */
(function () {
  Forge.rig({
    edged: true, wrist: 88, grip2: [-1.5, -9, 0], grip2Bone: 'blade_b', grip: 2.69, fists: { l: {} },
    chains: [
      { bones: ['tail1', 'tail2', 'tail3'], end: [0, 3.2, 19], stiff: [420, 260, 200], grav: 70, drag: .16, lateral: .4, radius: .4, windK: .05, max: [40, 34, 34], floor: 2.6 },
      { bones: ['tape1', 'tape2'], end: [-3.7, 7.8, -6.6], stiff: [150, 80], grav: 170, drag: .12, push: [0, 0, -1], radius: .4, hits: ['belly'], windK: .7, max: [80, 60], floor: .4 },
    ],
    colliders: [{ bone: 'hips', a: [-2, 9, .4], b2: [2, 9, .4], r: 6, tag: 'belly' }, { bone: 'spine', a: [-2, 15.4, .3], b2: [2, 15.4, .3], r: 5.6, tag: 'belly' }],
    lag: [{ bone: 'ant_r', freq: 4, damp: .2, max: .4, rot: 24 }, { bone: 'ant_l', freq: 4.3, damp: .2, max: .4, rot: 24 }, { bone: 'hat', freq: 4, damp: .4, max: .3, rot: 8 }, { bone: 'wingb_r', freq: 5, damp: .25, max: .2, rot: 14 }, { bone: 'wingb_l', freq: 5, damp: .25, max: .2, rot: 14 }],
  });
})();
