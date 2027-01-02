/* Motion rig for __NAME__: cloth chains, colliders and things that lag behind. Examples: halcyon (cape, crest), sibylla (skirt all round, braids). */
(function () {
  const F = Forge, H = window.HERO.H;
  F.rig({ wrist: 88, grip: H.grip, grip2: [0, -15, 0], pauldronFollow: .4, chains: [], lag: [], colliders: F.legCaps(H.hip[0], H.hip[1], H.knee[1], H.ankle[1], 4.6, 3.8).concat([{ bone: 'chest', a: [-5, 62, 1], b2: [5, 62, 1], r: 6, tag: 'body' }, { bone: 'hips', a: [-3, 44, 0], b2: [3, 44, 0], r: 5.4, tag: 'body' }]) });
})();
