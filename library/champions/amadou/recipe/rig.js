/* Motion rig for Amadou: a suit of armour somebody else is moving. Veil net in five strips, surcoat in four, a plume; cap, helmet and brackets come after the body. */
(function () {
  const F = Forge, D = Math.PI / 180, chains = [];
  for (let i = 0; i < 5; i++) { const a = (180 + (i - 2) * 27) * D, x = -Math.sin(a), z = -Math.cos(a); chains.push({ bones: [0, 1, 2].map(j => 'nt' + i + j), end: [x * 16, 14 + (i % 2) * 3, z * 16], stiff: 70, grav: 230, drag: .13, radius: 1, hits: ['body', 'leg'], push: [x, 0, z], windK: .6, max: 48, vmax: 260, sheet: 'net' }); }
  [['sf', 0, -7.4, 20, [0, 0, -1]], ['sb', 0, 7.4, 23, [0, 0, 1]], ['sr', 9, 0, 17, [1, 0, 0]], ['sl', -9, 0, 18, [-1, 0, 0]]].forEach(([id, x, z, L, push]) => chains.push({ bones: [id + '0', id + '1'], end: [x, 34 - L, z], stiff: 44, grav: 240, drag: .08, radius: .9, hits: ['leg'], push, windK: .6, max: 64, vmax: 420 }));
  chains.push({ bones: ['plm0', 'plm1'], end: [3, 95, 17], stiff: 60, grav: 90, drag: .07, radius: .5, hits: [], windK: .8, max: 50, vmax: 420 });
  F.rig({ edged: true, wrist: 80, grip: 3.52, fists: { l: true }, chains, pauldrons: {}, colliders: F.legCaps(5.2, 30, 17.6, 5, 4, 3.8).concat([{ bone: 'chest', a: [0, 38, 0], b2: [0, 52, 0], r: 9.4, tag: 'body' }]), lag: [{ bone: 'cpl', freq: 2.3, damp: .2, max: 1.2, rot: 8 }, { bone: 'hlm', freq: 3.4, damp: .16, max: .8, rot: 7 }, { bone: 'brk', freq: 5, damp: .2, max: .5, rot: 4 }] });
})();
