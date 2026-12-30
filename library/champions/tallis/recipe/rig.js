/* Motion rig for Tallis: a cassock of eight panels in one ring, a short surplice over it, hanging sleeves, and a flame that lags behind her like something alive. */
(function () {
  const F = Forge;
  const gown = (n, end, push, max = [70, 40]) => ({ sheet: 'cassock', closed: true, stretch: 1.22, bones: [n + '1', n + '2'].map(x => x.replace(/_(.)(.)$/, '$2_$1')), end, stiff: [300, 130], grav: 150, drag: .14, lateral: .5, push, radius: .4, hits: ['leg'], windK: .35, max, floor: .5 });
  const flap = (bone, end, push) => ({ bones: [bone], end, stiff: 260, grav: 130, drag: .16, lateral: .3, push, radius: 1.5, hits: ['leg'], windK: .4, max: 70 });
  F.rig({
    edged: true, wrist: 88, grip2: [0, -6.4, 0], grip: 2.56, fists: { l: {} },
    chains: [
      gown('gf', [0, 2, -3], [0, 0, -1]), gown('gc_r', [2.9, 2, -2.8], [.5, 0, -.86]), gown('gs_r', [3.8, 2, 0], [1, 0, 0]), gown('gd_r', [2.9, 2, 2.8], [.5, 0, .86]), gown('gb', [0, 2, 3], [0, 0, 1]), gown('gd_l', [-2.9, 2, 2.8], [-.5, 0, .86]), gown('gs_l', [-3.8, 2, 0], [-1, 0, 0]), gown('gc_l', [-2.9, 2, -2.8], [-.5, 0, -.86]),
      flap('sur_f', [0, 7.6, -4], [0, 0, -1]), flap('sur_b', [0, 7, 4], [0, 0, 1]), flap('sur_s_r', [4.9, 7.4, 0], [1, 0, 0]), flap('sur_s_l', [-4.9, 7.4, 0], [-1, 0, 0]),
      { bones: ['cordend'], end: [3.6, 7, -4.4], stiff: 120, grav: 150, drag: .1, push: [0, 0, -1], radius: 2.4, hits: ['leg'], windK: .6, max: 70 },
      { bones: ['slv_r'], end: [5.4, 9.6, 2.2], stiff: 120, grav: 170, drag: .12, windK: .5, max: 100 }, { bones: ['slv_l'], end: [-5.4, 9.6, 2.2], stiff: 120, grav: 170, drag: .12, windK: .5, max: 100 },
    ],
    colliders: F.legCaps(1.9, 12, 7.6, 3, 1.5, 1.4),
    lag: [{ bone: 'flame2', freq: 4, damp: .3, max: 1, rot: 9 }, { bone: 'pan', freq: 7, damp: .35, max: .25, rot: 24 }],
  });
})();
