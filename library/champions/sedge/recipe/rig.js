/* Motion rig for Sedge: a swinging lantern, reed panels, braids, and a hat with its own opinion. */
(function () {
  const leg = s => { const k = s === 'r' ? 1 : -1, mk = (bone, a, b2, r) => ({ bone: bone + '_' + s, a: [k * 2.5, a, 0], b2: [k * 2.5, b2, 0], r, tag: 'leg' }); return [mk('thigh', 13, 8.8, 2.4), mk('shin', 8.8, 4, 2.3)]; };
  const flap = (bone, end, push, stiff = 330) => ({ bones: [bone], end, stiff, grav: 120, drag: .18, lateral: .2, push, radius: .7, hits: ['leg'], windK: .35, max: 70 });
  Forge.rig({
    edged: true, wrist: 88, grip2: [0, -5, 0], fists: { l: {} },
    chains: [
      flap('skirt_fr', [2.8, 5, -4.6], [0, 0, -1]), flap('skirt_fl', [-2.8, 5.8, -4.6], [0, 0, -1]), flap('skirt_br', [2.8, 3.8, 4.8], [0, 0, 1]), flap('skirt_bl', [-2.8, 4, 4.8], [0, 0, 1]),
      flap('skirt_s_r', [5.4, 5.6, 0], [1, 0, 0], 420), flap('skirt_s_l', [-5.4, 5.6, 0], [-1, 0, 0], 420),
      { bones: ['braid_r', 'braid2_r'], end: [4.9, 17, -6.2], stiff: [260, 120], grav: 150, drag: .12, push: [.3, 0, -1], radius: .5, hits: ['torso'], windK: .4, max: [50, 50] },
      { bones: ['braid_l', 'braid2_l'], end: [-4.9, 17, -6.2], stiff: [260, 120], grav: 150, drag: .12, push: [-.3, 0, -1], radius: .5, hits: ['torso'], windK: .4, max: [50, 50] },
      { bones: ['tail'], end: [-4, 20.4, -4.6], stiff: 120, grav: 130, drag: .1, push: [0, 0, -1], radius: .4, windK: .9, max: 60 },
      { bones: ['pan'], end: [6.2, 11.6, 8], stiff: 60, grav: 240, drag: .06, push: [1, 0, .2], radius: .8, windK: .2, max: 60 },
      { bones: ['lantern'], end: [6.2, 21, 7.7], stiff: 6, grav: 330, drag: .045, radius: .5, windK: .25, max: 170 },
    ],
    colliders: [...leg('r'), ...leg('l'), { bone: 'chest', a: [-3, 24, -1.4], b2: [3, 24, -1.4], r: 4.2, tag: 'torso' }, { bone: 'chest', a: [-3, 19, -1], b2: [3, 19, -1], r: 4, tag: 'torso' }],
    lag: [{ bone: 'hat', freq: 4, damp: .4, max: .5, rot: 12 }, { bone: 'toad', freq: 3.4, damp: .45, max: .7, rot: 10 }],
  });
})();
