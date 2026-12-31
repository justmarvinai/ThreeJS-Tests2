/* Motion rig for Tymbal: a sleeping person. Nightcap, seventeen years of hair and six clocks swing by themselves; the bell skirt, the alarm clock and the pillow lag behind. */
(function () {
  const F = Forge, S = Math.sin, C = Math.cos, chains = [];
  chains.push({ bones: ['cp1', 'cp2', 'cp3'], end: [21, 90, 0], stiff: 46, grav: 150, drag: .09, radius: 1.6, hits: ['head'], push: [1, 0, 0], windK: .7, max: 52, vmax: 420, floor: 2 });
  chains.push({ bones: ['br0', 'br1', 'br2', 'br3'], end: [0, 16, 10.4], stiff: 26, grav: 280, drag: .08, radius: 2.4, hits: ['body', 'leg'], push: [0, 0, 1], windK: .5, max: 56, vmax: 380, floor: 2 });
  [[24, 5, 5.6], [49, 9, 8.6], [76, 9, 9], [103, 11, 5.6], [130, 6, 8], [157, 9, 6.6]].forEach(([deg, L, d], i) => { const a = deg * Math.PI / 180, x = -S(a) * 17, z = -C(a) * 17; chains.push({ bones: ['ck' + i], end: [x, 36 - L - d, z], stiff: 12, grav: 330, drag: .035, radius: .3, hits: ['leg'], push: [x / 17, 0, z / 17], windK: .3, max: 84, vmax: 460, floor: 1.6 }); });
  ['r', 'l'].forEach((n, i) => chains.push({ bones: ['an_' + n], end: [(i ? -1 : 1) * 11, 111, -17], stiff: 170, grav: 10, drag: .05, radius: .4, hits: [], windK: .6, max: 30, vmax: 460 }));
  F.rig({ edged: false, wrist: 100, grip: 3.6, fists: {}, pauldrons: {}, chains,
    colliders: F.legCaps(5.2, 50, 27, 5.4, 3.4, 3.4).concat([{ bone: 'chest', a: [0, 66, 2], b2: [0, 74, 2], r: 7, tag: 'body' }, { bone: 'bell', a: [0, 50, 0], b2: [0, 42, 0], r: 11.6, tag: 'body' }, { bone: 'head', a: [-4, 91, 0], b2: [4, 91, 0], r: 7.4, tag: 'head' }]),
    lag: [{ bone: 'bell', freq: 2.6, damp: .16, max: .8, rot: 12 }, { bone: 'alm', freq: 4, damp: .2, max: .8, rot: 9 }, { bone: 'pil', freq: 2.8, damp: .26, max: 0, rot: 34 }, { bone: 'fw2_r', freq: 3, damp: .24, max: 0, rot: 10 }, { bone: 'fw2_l', freq: 3, damp: .24, max: 0, rot: 10 }] });
})();
