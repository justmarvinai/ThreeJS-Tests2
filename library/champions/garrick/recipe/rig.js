/* Motion rig for Garrick: a rattling cauldron, the key on his belt and four quilt panels. */
(function () {
  const leg = s => { const k = s === 'r' ? 1 : -1, mk = (bone, a, b2, r, z = [0, 0]) => ({ bone: bone + '_' + s, a: [k * 3.5, a, z[0]], b2: [k * 3.5, b2, z[1]], r, tag: 'leg' }); return [mk('thigh', 16, 9.4, 3), mk('shin', 9.4, 3, 3.1)]; };
  Forge.rig({
    edged: true, wrist: 88, grip2: [0, -3.4, 0], fists: { l: {} },
    chains: [
      { bones: ['flap_f', 'flap_f2'], end: [0, 7.6, -4.6], stiff: [260, 120], grav: 150, drag: .16, lateral: .2, push: [0, 0, -1], radius: .9, hits: ['leg'], windK: .4, max: [80, 45] },
      { bones: ['flap_b', 'flap_b2'], end: [0, 6.6, 4.6], stiff: [260, 120], grav: 150, drag: .16, lateral: .2, push: [0, 0, 1], radius: .9, hits: ['leg'], windK: .4, max: [80, 45] },
      { bones: ['skirt_r'], end: [6, 10, 0], stiff: 420, grav: 120, drag: .2, push: [1, 0, 0], radius: .7, hits: ['leg'], windK: .2, max: 60 },
      { bones: ['skirt_l'], end: [-6, 10, 0], stiff: 420, grav: 120, drag: .2, push: [-1, 0, 0], radius: .7, hits: ['leg'], windK: .2, max: 60 },
      { bones: ['key'], end: [7.2, 9.4, -3.2], stiff: 60, grav: 260, drag: .05, push: [1, 0, -.4], radius: 1, hits: ['leg'], windK: .3, max: 70 },
      { bones: ['bail'], end: [0, 31, .4], stiff: 500, grav: 120, drag: .12, windK: .1, max: 14 },
    ],
    colliders: [...leg('r'), ...leg('l')],
    lag: [{ bone: 'pot', freq: 5, damp: .35, max: .7, rot: 22 }],
  });
})();
