/* Motion rig for Ottilie: a bell of eight wool panels joined into one ring, a swinging ash pail and two wings of starched linen that answer every jolt. */
(function () {
  const F = Forge;
  // panels in order around the body; `closed` joins the last to the first, so the habit flares as one bell when she turns
  const gown = (n, end, push, max = [74, 40]) => ({ sheet: 'habit', closed: true, stretch: 1.24, bones: [n + '1', n + '2'].map(x => x.replace(/_(.)(.)$/, '$2_$1')), end, stiff: [300, 130], grav: 150, drag: .14, lateral: .5, push, radius: .5, hits: ['leg'], windK: .35, max, floor: .5 });
  F.rig({
    edged: true, wrist: 88, grip2: [0, 8.5, 0], grip: 2.75, fists: { l: {} },
    chains: [
      gown('gf', [0, 2.4, -3.6], [0, 0, -1]), gown('gc_r', [4.1, 2.2, -3.1], [.5, 0, -.86]), gown('gs_r', [4.9, 2, .2], [1, 0, 0]), gown('gd_r', [4.1, 2.2, 3.2], [.5, 0, .86]),
      gown('gb', [0, 1.8, 3.8], [0, 0, 1]), gown('gd_l', [-4.1, 2.2, 3.2], [-.5, 0, .86]), gown('gs_l', [-4.9, 2, .2], [-1, 0, 0]), gown('gc_l', [-4.1, 2.2, -3.1], [-.5, 0, -.86]),
      { bones: ['pail'], end: [-7.6, 15.2, -3.4], stiff: 50, grav: 260, drag: .06, push: [-1, 0, -.5], radius: 2.8, hits: ['leg'], windK: .15, max: 80 },
    ],
    colliders: F.legCaps(2.6, 22.6, 12.6, 3, 2.7, 2.4),
    lag: [{ bone: 'wing_r', freq: 7, damp: .3, max: .45, rot: 17 }, { bone: 'wing_l', freq: 7, damp: .3, max: .45, rot: 17 }],
  });
})();
