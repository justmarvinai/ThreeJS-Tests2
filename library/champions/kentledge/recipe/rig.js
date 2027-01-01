/* Motion rig for Kentledge: everything loose is pulled UP (negative grav). Only the anchor and the plumb bob hang, and both are placed by the clips. */
(function () {
  const F = Forge, G = window.KENTLEDGE, D = Math.PI / 180, S = Math.sin, C = Math.cos, chains = [];
  G.lk.forEach((l, i) => chains.push({ bones: l.ids, end: l.end, stiff: [420, 260, 170], grav: -26, drag: .1, radius: 1, hits: ['ring'], windK: .5, max: [26, 42, 60], vmax: 300 }));
  chains.push({ bones: [0, 1, 2, 3, 4, 5].map(j => 'ch' + j), end: G.ch, stiff: [60, 30, 20, 14, 10, 8], grav: -230, drag: .07, radius: 1.5, hits: [], windK: .8, max: [60, 60, 60, 60, 60, 60], vmax: 420, off: ['death'] });
  ['r', 'l'].forEach(n => chains.push({ bones: ['lp_' + n], end: G['lp_' + n], stiff: 30, grav: -260, drag: .05, radius: 2, hits: [], windK: .3, max: 80, vmax: 320 }));
  const tail = s => G.tails.forEach(([k, a], i) => { if (k === s) chains.push({ bones: ['a', 'b', 'c'].map(q => 'ct' + i + q), end: G.tend(k, a), stiff: [300, 160, 90], grav: -60, drag: .1, radius: 1.2, hits: ['leg', 'iron'], push: [S(a * D) * k, 0, -C(a * D)], windK: .9, max: [46, 46, 46], vmax: 300, sheet: 'tail' + s, stretch: 1.3, floor: 2 }); });
  tail(1); tail(-1);
  for (let i = 0; i < 10; i++) { const a = [22, 54, 86, 118, 150][i >> 1] * D, k = i % 2 ? -1 : 1; chains.push({ bones: ['bl' + i], end: [S(a) * 14.2 * k, 44, -C(a) * 10.8], stiff: 120, grav: 420, drag: .16, radius: 2.4, hits: ['leg'], push: [S(a) * k, 0, -C(a)], windK: 0, max: 40, vmax: 260 }); }
  F.rig({ edged: true, wrist: 92, weapon: 'none', pauldronFollow: .36, chains, colliders: F.legCaps(7.4, 52, 29.4, 8, 6.4, 6).concat([{ bone: 'anchor', a: [0, 84, 11], b2: [0, 8, 11], r: 5, tag: 'iron' }]), lag: [0, 1, 2, 3, 4].map(i => ({ bone: 'fl' + i, freq: 1.1 + i * .13, damp: .42, max: 7, rot: 5 })) });
})();
