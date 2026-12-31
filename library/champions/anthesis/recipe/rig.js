/* Motion rig for Anthesis: a dancer. Petals and ferns are posed by the clips (see anims.js), hair and leaves hang on springs. The right fist holds the eighth petal. */
(function () {
  const F = Forge, G = window.ANTHESIS, chains = [];
  G.lf.forEach(({ i, n, end, dir }) => chains.push({ bones: ['a', 'b', 'c'].slice(0, n).map(q => 'lf' + i + q), end, stiff: [260, 150, 90].slice(0, n), grav: 150, drag: .12, radius: 1, hits: ['leg'], push: dir, windK: .7, max: [26, 24, 30].slice(0, n), vmax: 340, floor: .8 }));
  G.ws.forEach(({ i, end, x, z }) => chains.push({ bones: ['a', 'b', 'c'].map(q => 'ws' + i + q), end, stiff: [46, 26, 14], grav: 170, drag: .1, radius: 1.3, hits: ['body'], push: [x, 0, Math.max(.4, z)], windK: 1, max: [60, 60, 60], vmax: 380 }));
  F.rig({ edged: true, wrist: 88, grip: 4, fists: {}, pauldronFollow: .42, chains, colliders: F.legCaps(4.8, 44, 25.6, 6, 3.4, 3).concat([{ bone: 'chest', a: [-5.4, 71, .6], b2: [5.4, 71, .6], r: 5, tag: 'body' }, { bone: 'chest', a: [-2, 62, .6], b2: [2, 62, .6], r: 5, tag: 'body' }]), lag: [{ bone: 'crw', freq: 3, damp: .22, max: .8, rot: 9 }] });
})();
