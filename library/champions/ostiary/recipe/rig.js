/* Motion rig for Ostiary: a very heavy old man. The last door (`dor`) is a child of root and stands by itself; the left hand goes to its bar. The knocker's head is at -Y, so it stands on the ground under his fist. */
(function () {
  const F = Forge, G = window.OSTIARY, D = Math.PI / 180, S = Math.sin, C = Math.cos, chains = [];
  G.list.forEach(([k, a], i) => chains.push({ bones: ['a', 'b', 'c'].map(q => 'sk' + i + q), end: [S(a * D) * k * G.r[3], G.y[3], -C(a * D) * G.r[3] * .84], stiff: [560, 420, 320], grav: 230, drag: .12, radius: 1.2, hits: ['leg'], push: [S(a * D) * k, 0, -C(a * D)], windK: .28, max: [34, 26, 24], vmax: 300, sheet: 'skirt', stretch: 1.16, floor: 1 }));
  for (let c = 0; c < 3; c++) chains.push({ bones: [0, 1, 2, 3, 4].map(j => 'cp' + c + j), end: [(c - 1) * 5.7, G.cp[5][0], G.cp[5][1]], stiff: [110, 80, 60, 60, 80], grav: 190, drag: .13, radius: 1.2, hits: ['leg', 'body'], push: [0, 0, 1], windK: .55, max: [50, 50, 50, 50, 50], vmax: 320, sheet: 'carpet', stretch: 1.06, floor: 2.4 });
  G.ky.forEach(([a, b, end], i) => chains.push({ bones: [a, b], end, stiff: [20, 8], grav: 240, drag: .06, radius: .7, hits: ['body'], push: [0, 0, -1], windK: .5, max: [70, 90], vmax: 420 }));
  chains.push({ bones: ['tb0', 'tb1', 'tb2'], end: [0, 15.6, -10.7], stiff: [70, 60, 50], grav: 200, drag: .12, radius: .8, hits: ['leg'], push: [0, 0, -1], windK: .5, max: 70, vmax: 320, floor: 1 });
  [['lan_r', 26], ['lan_l', -26]].forEach(([b, x]) => chains.push({ bones: [b], end: [x, 76, -12], stiff: 14, grav: 260, drag: .05, radius: .5, hits: [], windK: .6, max: 60, vmax: 300 }));
  chains.push({ bones: ['rng'], end: [21, 35.2 - 51.4, -12.9], stiff: 4, grav: 300, drag: .04, radius: .5, hits: [], windK: .2, max: 100, vmax: 520 });
  F.rig({ edged: true, wrist: 86, grip: 4.8, fists: {}, pauldronFollow: .1, chains, colliders: F.legCaps(8.4, 43, 24.4, 7, 5.4, 5.6).concat([{ bone: 'chest', a: [-8, 66, 1], b2: [8, 66, 1], r: 10.6, tag: 'body' }]), lag: [] });
})();
