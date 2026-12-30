/* Motion rig for Oona: skirt panels, tea towel, braid, kettle and a cat's tail. The lid and the chimney hat rattle. */
(function () {
  const F = Forge, flap = (bone, end, push, stiff = 330) => ({ bones: [bone], end, stiff, grav: 120, drag: .18, lateral: .2, push, radius: .7, hits: ['leg'], windK: .3, max: 70 });
  F.rig({
    edged: true, wrist: 88, grip2: [0, -8, 0], grip: 3.584, fists: { l: {} },
    chains: [
      flap('skirt_fr', [3, 6, -4.7], [0, 0, -1]), flap('skirt_fl', [-3, 6.8, -4.7], [0, 0, -1]), flap('skirt_br', [3, 5.4, 4.7], [0, 0, 1]), flap('skirt_bl', [-3, 5.4, 4.7], [0, 0, 1]), flap('skirt_s_r', [6.6, 6.4, 0], [1, 0, 0], 420), flap('skirt_s_l', [-6.6, 6.4, 0], [-1, 0, 0], 420),
      { bones: ['towel'], end: [-5.2, 8.6, -5.4], stiff: 160, grav: 130, drag: .12, push: [0, 0, -1], radius: 1.3, hits: ['leg'], windK: .6, max: 70 },
      { bones: ['tassel'], end: [-.6, 19, -6.5], stiff: 160, grav: 130, drag: .12, push: [0, 0, -1], radius: .5, hits: ['torso'], windK: .5, max: 60 },
      { bones: ['braid', 'braid2'], end: [-5, 19.8, -6], stiff: [240, 120], grav: 160, drag: .12, push: [-.2, 0, -1], radius: .8, hits: ['torso'], windK: .4, max: [46, 50] },
      { bones: ['kettle'], end: [-10.4, 22.6, 9], stiff: 40, grav: 260, drag: .06, push: [-1, 0, 0], radius: .8, windK: .15, max: 55 },
      { bones: ['cattail'], end: [-8, 44.4, 7.6], stiff: 90, grav: 120, drag: .1, windK: .5, max: 50 },
    ],
    colliders: [...F.legCaps(3.3, 13.6, 8.6, 3.6, 3, 3), { bone: 'chest', a: [-3.4, 27, -1.6], b2: [3.4, 27, -1.6], r: 4.4, tag: 'torso' }, { bone: 'chest', a: [-3.4, 21.6, -1.4], b2: [3.4, 21.6, -1.4], r: 4.6, tag: 'torso' }],
    lag: [{ bone: 'cap', freq: 5, damp: .2, max: .4, rot: 16 }, { bone: 'knot', freq: 5, damp: .3, max: .3, rot: 18 }, { bone: 'pot', freq: 6, damp: .3, max: .3, rot: 26 }],
  });
})();
