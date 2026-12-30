/* Motion rig for Hyssop: a closed skirt of eight strips, jar, ladle and the tuft on the hive swing. The bees are flown in anims.js. */
(function () {
  const F = Forge, D = Math.PI / 180, chains = [];
  for (let i = 0; i < 8; i++) { const a = i * 45 + 22.5, x = Math.sin(a * D), z = Math.cos(a * D); chains.push({ bones: ['sk' + i + 'a', 'sk' + i + 'b'], end: [x * 9.6, 2.8, z * 9.6], sheet: 'skirt', closed: true, stretch: 1.14, stiff: [170, 90], grav: 210, drag: .11, push: [x, 0, z], radius: .6, hits: ['leg'], windK: .4, max: [36, 40], floor: .5 }); }
  chains.push({ bones: ['jar'], end: [12.6, 12, -5], stiff: 30, grav: 320, drag: .06, radius: 1, hits: [], windK: .1, max: 30 }, { bones: ['ldl'], end: [-11.9, 9, -5], stiff: 30, grav: 320, drag: .05, radius: 1, hits: [], windK: .1, max: 34 }, { bones: ['tft'], end: [0, 69, 0], stiff: 620, grav: 10, drag: .06, radius: .3, hits: [], windK: .5, max: 20 });
  F.rig({ edged: false, wrist: 110, grip: 3.52, grip2: [0, -9, 0], chains, colliders: F.legCaps(5.6, 15, 9.2, 3.4, 3.8, 3.8), lag: [] });
})();
