/* Motion rig for Hazard. Cloth: the nine coat tails (one sheet, open in front), and the chips that hang from the rake. Hat, wheel, ball, cards, dice and loose chips are placed by the clips. */
(function () {
  const F = Forge, G = window.HAZARD, D = Math.PI / 180, S = Math.sin, C = Math.cos, chains = [];
  G.tails.forEach(([k, a], i) => chains.push({ bones: ['a', 'b', 'c'].map(q => 'tl' + i + q), end: G.tend(k, a), stiff: [420, 260, 170], grav: 170, drag: .12, radius: 1.1, hits: ['leg'], push: [S(a * D) * k, 0, -C(a * D)], windK: .55, max: [44, 34, 34], vmax: 320, sheet: 'coat', stretch: 1.12, floor: .9 }));
  chains.push({ bones: ['rk'], end: [13.6 - 17, 46.76 + 42, 0], stiff: 10, grav: 300, drag: .05, radius: 1, hits: [], windK: .2, max: 175, vmax: 420, floor: 2 });
  F.rig({ edged: true, wrist: 86, grip: 5.2, grip2: [0, -20, 0], fists: { l: { fg_l: [0, 0, 88] } }, pauldronFollow: .34, chains, colliders: F.legCaps(5.4, 58, 33, 9.4, 5.6, 4.8) });
})();
