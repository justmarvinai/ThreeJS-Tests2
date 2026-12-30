/* Motion rig for Hernshaw: a reed cape in one sheet, a scarf, an eel that is not quite dead, and a wooden heron on a springy neck. */
(function () {
  const F = Forge, U = 7;
  const strip = (i, x) => ({ sheet: 'cape', bones: [1, 2, 3].map(j => 'cp' + i + j), end: [x, (i === 1 ? 21.4 : 26) + U, 4.4], stiff: [260, 150, 90], grav: 130, drag: .16, lateral: .4, push: [0, 0, 1], radius: .8, hits: ['leg', 'torso'], windK: .5, max: [60, 40, 36], floor: .5 });
  const tail = (bone, end, push) => ({ bones: [bone], end, stiff: 320, grav: 120, drag: .18, lateral: .2, push, radius: .6, hits: ['leg'], windK: .3, max: 70 });
  F.rig({
    edged: true, wrist: 88, grip2: [0, 11.5, 0], grip: 2.75, fists: { l: {} },
    chains: [
      strip(0, -4.7), strip(1, 0), strip(2, 4.7),
      tail('tail_r', [2.2, 31 + U, -3.2], [0, 0, -1]), tail('tail_l', [-2.2, 31 + U, -3.2], [0, 0, -1]), tail('flank_r', [4.6, 31.6 + U, .2], [1, 0, 0]), tail('flank_l', [-4.6, 31.6 + U, .2], [-1, 0, 0]),
      { bones: ['scarf1', 'scarf2'], end: [-2.8, 38.6 + U, -4.4], stiff: [110, 60], grav: 150, drag: .1, push: [0, 0, -1], radius: .5, hits: ['torso'], windK: .8, max: [80, 60] },
      { bones: ['eel1', 'eel2', 'eel3'], end: [-9.8, 24.6 + U, -.6], stiff: [90, 40, 26], grav: 190, drag: .07, push: [-1, 0, 0], radius: .7, hits: ['leg'], windK: .15, max: [60, 60, 60] },
    ],
    colliders: [...F.legCaps(2.3, 35 + U, 23.6 + U, 13 + U, 2.6, 2.3), { bone: 'chest', a: [-2.6, 47 + U, 0], b2: [2.6, 47 + U, 0], r: 3.6, tag: 'torso' }, { bone: 'chest', a: [-2, 41 + U, 0], b2: [2, 41 + U, 0], r: 3.2, tag: 'torso' }],
    lag: [{ bone: 'decoy1', freq: 3.4, damp: .22, max: .3, rot: 13 }, { bone: 'decoy2', freq: 3.8, damp: .2, max: .25, rot: 12 }, { bone: 'decoy3', freq: 4.4, damp: .22, max: .25, rot: 13 }],
  });
})();
