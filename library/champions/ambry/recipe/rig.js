/* Motion rig for Ambry: eight hidden bearers (limbs), a drape of fourteen swinging panels, a seated saint. */
(function () {
  const F = Forge, limbs = {}, chains = [];
  for (const [n] of [['r'], ['l']]) for (let i = 0; i < 4; i++) limbs[n + i] = { bones: [`bt${i}_${n}`, `bs${i}_${n}`, `bf${i}_${n}`] };
  const pan = (n, end, push) => chains.push({ bones: [n], end, stiff: 70, grav: 240, drag: .1, push, radius: .3, hits: [], windK: .14, max: 17, floor: .3 });
  for (const [k, n] of [[1, 'r'], [-1, 'l']]) [-10.9, -3.65, 3.65, 10.9].forEach((z, i) => pan(`d${n}${i}`, [k * 12.2, 4.6, z], [k, 0, 0])); [-8.1, 0, 8.1].forEach((x, i) => { pan(`df${i}`, [x, 4.6, -14.8], [0, 0, -1]); pan(`db${i}`, [x, 4.6, 14.8], [0, 0, 1]); });
  F.rig({ edged: false, wrist: 179, grip: 2.24, fists: { l: {} }, legs: {}, limbs, chains, colliders: [], lag: [] });
})();
