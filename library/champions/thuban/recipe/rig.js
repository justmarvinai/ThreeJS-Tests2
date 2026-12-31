/* Motion rig for Thuban, Base Form: porcelain does not swing, so only the petals of the skirt give way a little. What does swing is the red cord, on her hip and on the pin. The wings are posed by hand (anims.js: wings). */
(function () {
  const F = Forge, chains = [];
  [[-6, -3.4, 0, 40], [-7, -2.4, 1, 33]].forEach(([x, z, i, len]) => chains.push({ bones: [0, 1, 2, 3].map(j => 'cd' + i + j), end: [x - 1.6, 50.4 - len, z], stiff: [70, 50, 40, 34], grav: 200, drag: .12, radius: .8, hits: ['leg'], push: [-.7, 0, -.7], windK: .8, max: 70, vmax: 340, floor: 1 }));
  [[0, 34, 1.3], [1, 26, -1.3]].forEach(([i, len, z]) => chains.push({ bones: [0, 1, 2, 3].map(j => 'rb' + i + j), end: [12.4, 39.8 + 58.4 - i * .8 - len, z], stiff: [30, 24, 20, 18], grav: 230, drag: .1, radius: .4, windK: 1, max: [170, 80, 70, 60], vmax: 420, floor: 1 }));
  chains.push({ bones: ['pf'], end: [0, 22, -4.4], stiff: 260, grav: 120, drag: .14, radius: 1.4, hits: ['leg'], push: [0, 0, -1], windK: .2, max: 62, vmax: 260, floor: 1 });
  [['ps_r', 4.4, -5.4, 1, -.6, 24], ['ps_l', -4.4, -5.4, -1, -.6, 24], ['pt_r', 7.4, 3.8, 1, .5, 30], ['pt_l', -7.4, 3.8, -1, .5, 30]].forEach(([b, x, z, k, q, l]) => chains.push({ bones: [b], end: [x + k, 51 - l, z], stiff: 280, grav: 120, drag: .14, radius: 1.4, hits: ['leg'], push: [k, 0, q], windK: .2, max: 56, vmax: 260, floor: 1 }));
  F.rig({ weapon: 'weapon', wrist: 66, grip: 3.2, grip2: [0, -15, 0], pauldronFollow: .5, chains, colliders: F.legCaps(4.6, 48.6, 27.6, 6.4, 3.5, 3) });
})();
