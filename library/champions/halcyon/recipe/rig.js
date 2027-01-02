/* Motion rig for Halcyon: plate that swings a little, a heavy wet cape, cloth in front, a crest that nods. The glaive's broad side is its X axis. */
(function () {
  const F = Forge, G = window.HALCYON, chains = [], { yy, wd, zz } = G.cape;
  for (let c = 0; c < 5; c++) chains.push({ bones: [0, 1, 2, 3, 4].map(r => 'cp' + c + r), end: [(c - 2) * wd[5], yy[5], zz[5]], stiff: [150, 90, 64, 52, 46], grav: 200, drag: .11, radius: 1, hits: ['leg', 'body'], push: [0, 0, 1], windK: .6, max: [50, 56, 56, 56, 56], vmax: 360, sheet: 'cape', stretch: 1.06, floor: 1.2 });
  chains.push({ bones: G.tb, end: [0, 14, -5.4], stiff: [110, 80, 60, 50], grav: 200, drag: .12, radius: .9, hits: ['leg'], push: [0, 0, -1], windK: .5, max: 66, vmax: 340, floor: 1 });
  chains.push({ bones: G.ss, end: [-7.4, 17, -4.6], stiff: [90, 60, 46], grav: 220, drag: .14, radius: 1.8, hits: ['leg'], push: [-.6, 0, -.8], windK: .6, max: 64, vmax: 340, floor: 1 });
  for (const [n, k] of [['r', 1], ['l', -1]]) {
    chains.push({ bones: ['tf_' + n], end: [k * 5.4, 31.6, -5.6], stiff: 420, grav: 160, drag: .16, radius: 1.3, hits: ['leg'], push: [k * .15, 0, -1], windK: .08, max: 70, vmax: 300 });
    chains.push({ bones: ['ts_' + n], end: [k * 8.4, 29.6, .4], stiff: 420, grav: 160, drag: .16, radius: 1.6, hits: ['leg'], push: [k, 0, 0], windK: .08, max: 46, vmax: 300 });
  }
  F.rig({ wrist: 88, grip: G.H.grip, grip2: [0, -15, 0], pauldronFollow: .4, chains, colliders: F.legCaps(4.7, 42, 22.4, 5, 4.6, 3.8).concat([{ bone: 'chest', a: [-5, 62, 1], b2: [5, 62, 1], r: 6, tag: 'body' }, { bone: 'hips', a: [-3, 44, 0], b2: [3, 44, 0], r: 5.4, tag: 'body' }]), lag: [0, 1, 2].map(i => ({ bone: 'cr' + i, freq: 3.2 - i * .2, damp: .3, max: .5, rot: 9 })) });
})();
