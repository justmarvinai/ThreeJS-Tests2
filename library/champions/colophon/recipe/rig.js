/* Motion rig for Colophon. Cloth only: the gown in one closed sheet, the hanging sleeves, the ribbon and the chain of the book. Covers, leaves, quill, hat, cat and letters are placed by the clips. */
(function () {
  const F = Forge, G = window.COLOPHON, D = Math.PI / 180, S = Math.sin, C = Math.cos, chains = [];
  G.sk.forEach(([k, a], i) => chains.push({ bones: ['a', 'b', 'c'].map(q => 'sk' + i + q), end: G.send(k, a), stiff: [700, 420, 300], grav: 90, drag: .13, radius: 1, hits: ['leg'], push: [S(a * D) * k, 0, -C(a * D)], windK: .5, max: [34, 26, 26], vmax: 260, sheet: 'gown', closed: true, stretch: 1.06, floor: .7 }));
  ['r', 'l'].forEach(n => chains.push({ bones: ['sl_' + n + 'a', 'sl_' + n + 'b'], end: G['sle' + n], stiff: [50, 30], grav: 300, drag: .09, radius: 1.6, hits: ['leg'], windK: .6, max: [110, 50], vmax: 360 }));
  chains.push({ bones: ['a', 'b', 'c', 'd', 'e'].map(q => 'rb' + q), end: G.rbe, stiff: [60, 34, 20, 12, 8], grav: 150, drag: .07, radius: 1, hits: [], windK: 1.3, max: [90, 50, 50, 50, 50], vmax: 420, floor: .7 });
  chains.push({ bones: ['a', 'b', 'c', 'd'].map(q => 'cn' + q), end: G.cne, stiff: [20, 12, 8, 6], grav: 320, drag: .06, radius: 1.5, hits: [], windK: .3, max: [110, 60, 60, 60], vmax: 420, floor: 2.4 });
  F.rig({ edged: true, wrist: 88, weapon: 'none', pauldronFollow: .4, chains, colliders: F.legCaps(5.4, 53, 29.4, 7, 5, 4.6), lag: [{ bone: 'quilt', freq: 24, damp: .9, max: .05, rot: 7 }] });
})();
