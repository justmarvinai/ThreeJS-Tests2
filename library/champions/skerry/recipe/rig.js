/* Motion rig for Skerry: heavy legs, one arm that ends in a ship, one that keeps a lighthouse level. Kelp and the anchor are all that swings; the tower follows late and never far. */
(function () {
  const F = Forge, chains = [], k2 = (id, end, push, hits = ['leg'], o = {}) => chains.push({ bones: [id + 'a', id + 'b'], end, stiff: 26, grav: 240, drag: .08, radius: 1, hits, push, windK: .5, max: 66, vmax: 400, floor: .6, ...o });
  [[-5.6, 13, -21.6], [-2, 19, -23], [1.6, 22, -23], [5, 15, -21.8]].forEach(([x, L, z], i) => k2('kb' + i, [x, 60.4 - L, z], [0, 0, -1], ['body']));
  [[-13, -6, 17], [-7, -10, 14], [4.4, -11, 19], [12.6, -7, 13], [15, 4, 18], [-15, 5, 16], [-6, 13.4, 20], [7, 13.4, 17]].forEach(([x, z, L], i) => k2('ks' + i, [x, 37 - L, z], [x / 15, 0, (z - 2) / 10]));
  chains.push({ bones: ['anc'], end: [42, 15, 8], stiff: 4, grav: 320, drag: .05, radius: 1.4, hits: [], windK: 0, max: 150, vmax: 460, floor: 1 });
  F.rig({ edged: true, wrist: 84, grip: 4.48, fists: {}, pauldrons: {}, chains, colliders: F.legCaps(11.4, 35, 20, 6.4, 7.4, 8).concat([{ bone: 'chest', a: [0, 56, 2], b2: [0, 70, 2], r: 14, tag: 'body' }, { bone: 'spine', a: [0, 40, 3], b2: [0, 52, 3], r: 12, tag: 'body' }]), lag: [{ bone: 'twr', freq: 1.5, damp: .3, max: 0, rot: 3.4 }, { bone: 'seal', freq: 3, damp: .2, max: .8, rot: 5 }] });
})();
