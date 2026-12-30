/* Motion rig for Kilder. The barrel is stiff, so everything soft is small: kelp, the cap, and a crab that has its own opinion. */
(function () {
  const F = Forge, wall = (n, a, y, r) => ({ bone: 'chest', a: [-r * Math.sin(a * Math.PI / 180), y + 6, -r * Math.cos(a * Math.PI / 180)], b2: [-r * Math.sin(a * Math.PI / 180), y - 8, -r * Math.cos(a * Math.PI / 180)], r: 8.2, tag: 'barrel' });
  F.rig({
    edged: true, wrist: 88, grip2: [0, -8, 0], grip: 3.45, fists: { l: {} },
    chains: [
      { bones: ['kelp1', 'kelp2'], end: [7.3, 13.6, -6.6], stiff: [90, 50], grav: 170, drag: .12, push: [.7, 0, -.7], radius: .4, hits: ['barrel'], windK: .4, max: [70, 60], floor: .4 },
      { bones: ['kelp3'], end: [2.6, 18, 8.8], stiff: 90, grav: 170, drag: .12, push: [.3, 0, 1], radius: .4, hits: ['barrel'], windK: .4, max: 70, floor: .4 },
    ],
    colliders: [wall('b', 0, 21.5, 0)],
    lag: [{ bone: 'tip', freq: 3, damp: .3, max: .5, rot: 24 }, { bone: 'crab', freq: 5, damp: .3, max: .35, rot: 7 }, { bone: 'claw_l', freq: 6, damp: .25, max: .1, rot: 12 }, { bone: 'claw_r', freq: 6, damp: .25, max: .1, rot: 12 }],
  });
})();
