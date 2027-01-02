/* Motion rig for Sibylla: a skirt of eight strips (one sheet, open in front), the cloth in front, two braids and the tail of the python. The python's neck and head belong to the clips (snake() in anims.js). */
(function () {
  const F = Forge, G = window.SIBYLLA, H = G.H, chains = [];
  for (const q of G.sk) chains.push({ bones: q.bones, end: q.end, stiff: [600, 200, 120, 90], grav: 200, drag: .12, radius: .7, hits: ['leg'], push: q.push, windK: .45, max: [60, 50, 54, 54], vmax: 320, sheet: 'skirt', round: true, stretch: 1.1, floor: 1.2 });
  chains.push({ bones: G.tb, end: [0, 7.4, -5.4], stiff: [130, 90, 64, 52], grav: 200, drag: .12, radius: .9, hits: ['leg'], push: [0, 0, -1], windK: .5, max: 64, vmax: 340, floor: 1 });
  for (const [n, k] of [['r', 1], ['l', -1]]) chains.push({ bones: ['br_' + n, 'br2_' + n], end: [k * 4.7, 48.6, -6], stiff: [300, 190], grav: 130, drag: .2, radius: 1, hits: ['chest'], push: [0, 0, -1], pushSpace: 'chest', windK: .3, max: 40, vmax: 260 });
  chains.push({ bones: ['sb0'], end: [7.4, 46, -6.2], stiff: 260, grav: 160, drag: .18, radius: 1, hits: ['chest'], push: [0, 0, -1], pushSpace: 'chest', windK: .1, max: 46, vmax: 260 });
  F.rig({ wrist: 88, edged: true, grip: H.grip, grip2: [0, -13, 0], pauldronFollow: .42, chains, colliders: F.legCaps(H.hip[0] - .6, H.hip[1] - 8, H.knee[1], H.ankle[1], 3.4, 3).concat([{ bone: 'chest', a: [-4.4, 58, -1.6], b2: [4.4, 58, -1.6], r: 4, tag: 'chest' }, { bone: 'spine', a: [-3, 48, -.6], b2: [3, 48, -.6], r: 3.8, tag: 'chest' }]), lag: [{ bone: 'orb', freq: 3, damp: .35, max: .6, rot: 9 }] });
})();
