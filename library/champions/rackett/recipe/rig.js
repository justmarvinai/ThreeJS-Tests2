/* Motion rig for Rackett: moustache, plume and coat tails lag; the squeezebox is driven by a layer in anims.js. */
(function () {
  const F = Forge;
  F.rig({
    edged: false, wrist: 179, grip: 2.69, fists: { l: {} },
    chains: [
      ...[['r', 1], ['l', -1]].map(([n, k]) => ({ bones: ['mou_' + n], end: [k * 6, 42, -5.6], stiff: 420, grav: 60, drag: .07, radius: .3, hits: [], windK: .12, max: 26 })), ...[['r', 1], ['l', -1]].map(([n, k]) => ({ bones: ['tail_' + n], end: [k * 4, 8.6, 5.7], stiff: 90, grav: 220, drag: .1, push: [0, 0, 1], radius: .9, hits: ['leg'], windK: .4, max: 70, floor: .6 })),
      { bones: ['plume'], end: [0, 61, -5], stiff: 520, grav: 40, drag: .07, radius: .4, hits: [], windK: .3, max: 30 },
    ],
    colliders: F.legCaps(4.2, 16.4, 9.6, 3, 3.4, 3), lag: [],
  });
})();
