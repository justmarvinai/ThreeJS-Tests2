/* Motion rig for Withy: four limbs with a cannon each, no arms. What hangs in the antlers swings, the cloth and the broken chain follow. */
(function () {
  const F = Forge, limbs = {}, chains = []; for (const n of ['r', 'l']) { limbs['f' + n] = { bones: ['uf' + n, 'lf' + n, 'cf' + n] }; limbs['h' + n] = { bones: ['uh' + n, 'lh' + n, 'ch' + n] }; }
  const hang = (bones, end, o = {}) => chains.push({ bones, end, stiff: 5, grav: 320, drag: .045, radius: .3, hits: [], windK: .5, max: 80, vmax: 260, ...o });
  hang(['hn0', 'hn1'], [15.4, 55, -15.8]); hang(['bt0', 'bt1'], [-15.4, 53, -15.8]); hang(['rb0', 'rb1'], [-20.4, 54.6, -20.6], { grav: 160, drag: .08, windK: 1.6 }); hang(['cn0', 'cn1', 'cn2', 'cn3'], [0, 22, -23.6], { radius: .5, hits: ['neck'], push: [0, 0, -1] });
  for (const [n, k] of [['r', 1], ['l', -1]]) hang(['cl_' + n], [k * 9.2, 24.4, 15.2], { stiff: 50, grav: 240, drag: .1, push: [k, 0, 0], hits: [], windK: .3, max: 26 });
  hang(['sap'], [3.4, 46, 19], { stiff: 520, grav: 10, drag: .06, windK: .5, max: 24 });
  F.rig({ edged: false, arms: {}, legs: {}, limbs, chains, colliders: [{ bone: 'chest', a: [0, 22, -16], b2: [0, 34, -16], r: 5, tag: 'neck' }], lag: [] });
})();
