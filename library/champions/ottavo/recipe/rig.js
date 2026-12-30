/* Motion rig for Ottavo: six standing arms (limbs, turned round the body), two working arms on the usual arm rig. Coat tails, queue and side curls of the wig follow. */
(function () {
  const F = Forge, limbs = {}; for (let i = 0; i < 6; i++) limbs['a' + i] = { bones: [`a${i}0`, `a${i}1`, `a${i}2`] };
  const chains = []; for (const [n, k] of [['r', 1], ['l', -1]]) { chains.push({ bones: ['ct_' + n + '0', 'ct_' + n + '1'], end: [k * 3.9, 2.6, 14.4], stiff: 40, grav: 200, drag: .07, radius: .6, hits: ['body'], push: [0, 0, 1], windK: .8, max: 60, vmax: 300 }); chains.push({ bones: ['wc_' + n + '0', 'wc_' + n + '1', 'wc_' + n + '2'], end: [k * 11.4, 33.6, .8], stiff: 260, grav: 60, drag: .08, radius: .4, hits: [], windK: .2, max: 24 }); chains.push({ bones: ['tip_' + n], end: [k * 5.2, -5.2, -6.2], stiff: 260, grav: 20, drag: .06, radius: .3, hits: [], windK: .3, max: 40 }); }
  chains.push({ bones: ['q0', 'q1'], end: [0, 22.6, 13], stiff: 30, grav: 260, drag: .05, radius: .6, hits: [], push: [0, 0, 1], windK: .4, max: 70, vmax: 320 });
  F.rig({ edged: false, grip: 3.2, grip2: [0, -9, 0], fists: {}, legs: {}, limbs, chains, colliders: [{ bone: 'hips', a: [0, 14, 0], b2: [0, 20, 0], r: 9.6, tag: 'body' }], lag: [] });
})();
