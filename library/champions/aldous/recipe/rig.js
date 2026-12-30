/* Motion rig for Aldous: skirts, stole and keys, a ring that knocks by itself, a lamp on its chain. The doors are driven by hand in anims.js. */
(function () {
  const F = Forge, sk = (n, end, push) => ({ bones: [n], end, stiff: 260, grav: 130, drag: .16, lateral: .3, push, radius: .5, hits: ['leg'], windK: .25, max: 60, floor: .4 });
  F.rig({
    edged: true, wrist: 88, grip: 2.624, fists: { l: {} },
    chains: [
      sk('sk_f', [0, 3.6, -5.8], [0, 0, -1]), sk('sk_b', [0, 3.4, 4.2], [0, 0, 1]), sk('sk_r', [6.5, 3.4, 0], [1, 0, 0]), sk('sk_l', [-6.5, 3.4, 0], [-1, 0, 0]),
      { bones: ['stole_r'], end: [2.9, 5, -7.6], stiff: 90, grav: 170, drag: .12, push: [0, 0, -1], radius: 1.4, hits: ['leg'], windK: .5, max: 70 }, { bones: ['stole_l'], end: [-2.9, 5, -7.6], stiff: 90, grav: 170, drag: .12, push: [0, 0, -1], radius: 1.4, hits: ['leg'], windK: .5, max: 70 },
      { bones: ['keys'], end: [-6.6, 8.4, -6.1], stiff: 12, grav: 320, drag: .05, push: [-.3, 0, -1], radius: .4, windK: .2, max: 60 },
      { bones: ['ring'], end: [7.6, 17, 5.2], stiff: 4, grav: 340, drag: .05, radius: .4, windK: .05, max: 100 },
      { bones: ['lamp'], end: [0, 40.6, -1.6], stiff: 5, grav: 320, drag: .045, radius: .5, windK: .2, max: 42 },
    ],
    colliders: F.legCaps(3.4, 11.4, 7, 2.2, 2.2, 2), lag: [],
  });
})();
