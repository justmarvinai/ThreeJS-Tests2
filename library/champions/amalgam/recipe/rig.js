/* Motion rig for Amalgam. Cloth: the crepe skirt (one sheet, open in front where the apron hangs), the apron of mended glass, eight glass tassets, the keys, and the crepe on the altar. The altar, its wings, the splinters, the cloth and the small mirror are placed by the clips. */
(function () {
  const F = Forge, G = window.AMALGAM, D = Math.PI / 180, S = Math.sin, C = Math.cos, chains = [];
  G.skirt.forEach(([k, a], i) => chains.push({ bones: ['a', 'b', 'c'].map(q => 'sk' + i + q), end: G.tend(k, a), stiff: [460, 280, 180], grav: 170, drag: .12, radius: 1.2, hits: ['leg'], push: [S(a * D) * k, 0, -C(a * D)], windK: .5, max: [44, 32, 32], vmax: 320, sheet: 'skirt', closed: true, stretch: 1.12, floor: .9 }));
  chains.push({ bones: ['ap_a', 'ap_b', 'ap_c'], end: G.apron, stiff: [420, 260, 170], grav: 190, drag: .12, radius: 2.4, hits: ['leg'], push: [0, 0, -1], windK: .3, max: [52, 40, 36], vmax: 320, floor: 1.4 });
  G.blades.forEach(([k, a, P, L], i) => chains.push({ bones: ['bl' + i], end: [P[0] + S(a * D) * k * L * .26, P[1] - L * .97, P[2] - C(a * D) * L * .26], stiff: 560, grav: 260, drag: .08, radius: 4.6, hits: ['leg'], push: [S(a * D) * k, 0, -C(a * D)], windK: .18, max: 54, vmax: 420, floor: 2 }));
  chains.push({ bones: ['kc'], end: G.keys, stiff: 60, grav: 320, drag: .05, radius: 3, hits: ['leg'], push: [.5, 0, -.86], windK: .2, max: 80, vmax: 420, floor: 1 });
  G.drape.forEach((d, i) => chains.push({ bones: ['a', 'b', 'c'].slice(0, d.n).map(q => 'cr' + i + q), end: d.end, stiff: [90, 60, 40], grav: 210, drag: .1, radius: .5, hits: [], windK: .8, max: [70, 46, 46], vmax: 300, floor: 1 }));
  F.rig({ edged: true, wrist: 88, grip: 4.35, grip2: [0, -18, 0], fists: { l: { fg_l: [0, 0, 88] } }, pauldronFollow: .34, chains, colliders: F.legCaps(4.9, 58, 33, 9.4, 5.2, 4.4) });
})();
