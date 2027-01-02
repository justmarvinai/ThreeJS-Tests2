/* Motion rig for Counterpane. Cloth: the quilted gown (one sheet, open in front), the bed curtains, the nightcap with its bobble, the cord, the rabbit, the washing and the night light. Child, cat, mobile, monster and bed are placed by the clips. */
(function () {
  const F = Forge, G = window.COUNTERPANE, D = Math.PI / 180, S = Math.sin, C = Math.cos, chains = [];
  G.gown.forEach(([k, a], i) => chains.push({ bones: ['a', 'b', 'c'].map(q => 'gn' + i + q), end: G.gend(k, a), stiff: [420, 260, 170], grav: 190, drag: .13, radius: 1.6, hits: ['leg'], push: [S(a * D) * k, 0, -C(a * D)], windK: .35, max: [40, 30, 30], vmax: 300, sheet: 'gown', closed: true, stretch: 1.12, floor: 1.2 }));
  ['r', 'l'].forEach((n, i) => chains.push({ bones: ['a', 'b', 'c'].map(q => 'cu_' + n + q), end: G.curt[i], stiff: [420, 240, 170], grav: 200, drag: .12, radius: .5, hits: [], windK: .4, max: [16, 14, 22], vmax: 260, floor: 1 }));
  chains.push({ bones: ['cap_a', 'cap_b', 'cap_c'], end: G.cap[2], stiff: [170, 90, 40], grav: 170, drag: .1, radius: .5, hits: [], windK: .4, max: [44, 60, 70], vmax: 340, floor: 2 });
  chains.push({ bones: ['cord'], end: G.cord, stiff: 60, grav: 240, drag: .07, radius: 3, hits: ['leg'], push: [0, 0, -1], windK: .3, max: 70, vmax: 380, floor: 1 });
  chains.push({ bones: ['toy'], end: G.toy, stiff: 20, grav: 260, drag: .05, radius: 1, hits: [], windK: .3, max: 110, vmax: 420, floor: 1 });
  chains.push({ bones: ['lamp'], end: G.lamp, stiff: 20, grav: 300, drag: .04, radius: 1, hits: [], windK: .2, max: 90, vmax: 420, floor: 1 });
  F.rig({ edged: true, wrist: 88, grip: 6.24, grip2: [0, -18, 0], fists: { l: { fg_l: [0, 0, 88] } }, pauldronFollow: .3, chains, colliders: F.legCaps(7.4, 46, 26, 8.6, 7.4, 6.4) });
})();
