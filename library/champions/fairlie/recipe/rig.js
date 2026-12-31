/* Motion rig for Fairlie: an ordinary body in stiff petticoats. The carousel is turned by the clips; only the pennant, coat, tickets and one loose curl are cloth. */
(function () {
  const F = Forge, chains = [], D = Math.PI / 180;
  for (let i = 0; i < 8; i++) { const a = (i * 45 + 22.5) * D, x = -Math.sin(a), z = -Math.cos(a); chains.push({ bones: ['sk' + i], end: [x * 10, 26.6, z * 9], stiff: 170, grav: 90, drag: .1, radius: 1, hits: ['leg'], push: [x, 0, z], windK: .3, max: 60, vmax: 420 }); }
  [['r', 1, 9], ['l', -1, 12]].forEach(([n, k, y]) => chains.push({ bones: ['ct0' + n, 'ct1' + n], end: [k * 4.4, y, 6.4], stiff: 40, grav: 240, drag: .07, radius: .9, hits: ['leg'], push: [k * .3, 0, 1], windK: .8, max: 62, vmax: 420 }));
  chains.push({ bones: ['tk0', 'tk1', 'tk2'], end: [-7.6, 7, -5.4], stiff: 14, grav: 230, drag: .08, radius: .7, hits: ['leg'], push: [-.5, 0, -1], windK: 1.1, max: 74, vmax: 440 }, { bones: ['hr0', 'hr1'], end: [-5.9, 46, 2], stiff: 40, grav: 240, drag: .06, radius: 1.6, hits: ['body'], push: [-1, 0, .2], windK: .4, max: 50, vmax: 420 }, { bones: ['flg'], end: [0, 114.6, 18], stiff: 26, grav: 40, drag: .06, radius: .3, hits: [], windK: 1.6, max: 76, vmax: 460 });
  F.rig({ edged: true, wrist: 80, grip: 2.56, fists: {}, chains, pauldrons: {}, colliders: F.legCaps(3.2, 34, 19, 5, 2.9, 3).concat([{ bone: 'chest', a: [0, 38, 0], b2: [0, 52, 0], r: 6, tag: 'body' }]), lag: [] });
})();
