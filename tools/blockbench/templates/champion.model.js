/*
 * __NAME__ - geometry, rig and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js and hero.js.
 * Starter: a human hero with a face, plain clothes, a belt and a staff, so rig, IK, walk and run work before any design exists.
 * Put armour, cloth, headpiece and weapon on top; `skip` the body parts that a plate replaces. Keep the bone names: the motion toolkit and vfx.json refer to them.
 * Faces -Z. +X is the champion's right. 16 units = 1 m, the body is 80 units (76 with female: true). 4 pixels per unit.
 * Read "The hero look" in docs/STYLE_GUIDE.md before designing. Examples: halcyon (armour), sibylla (robes).
 */
(function () {
  const F = Forge, B = F.bone, both = F.both, box = F.box, G = window.HERO = {};
  F.begin('__ID__', { atlas: 1024, density: 4, pad: 1, aoRays: 30, aoDist: 7, aoStrength: .55 });

  // palette: dark -> light, shift the hue along the ramp. Two deep colours, one bright one, one metal
  F.palette({
    main: '0a0a14 16182c 262c4c 3c4874 6076a0 94aecc ccdcec', accent: '24060a 4c0e14 821c1e b43a2a d86a44 f0a878', gold: '261206 54290c 8c5516 c48a30 ecc060 fff0b4', dark: '08080c 121218 201f28 322f3c 4a4656 6c6678',
    skin: '1a0a07 3c1a12 643222 8e5038 b47654 d6a07a f0caa6 fbe6cc', hairk: '080505 140d0b 251812 3c281c 5a3e2c 866248', lips: '20080a 48161a 74302e 9c4e46 bc746a dc9c94', iris: '0a1420 16384c 2a6a86 5aa8c0 b0e4f0',
  });
  F.faceMaterials();
  F.materials({
    main: { ramp: 'main', painter: 'cloth', rough: .8, base: .5 }, plate: { ramp: 'main', painter: 'enamel', metal: .5, rough: .3, base: .5 }, accent: { ramp: 'accent', painter: 'cloth', rough: .85, base: .5 }, gold: { ramp: 'gold', painter: 'gilt', metal: .95, rough: .28, base: .58 },
    dark: { ramp: 'dark', painter: 'leather', rough: .8, base: .45 }, skin: { ramp: 'skin', painter: 'skin', rough: .52, base: .56, noise: .05, dither: .12 }, hair: { ramp: 'hairk', painter: 'hair', rough: .5, base: .4 }, lips: { ramp: 'lips', rough: .4, base: .5, noise: 0 }, iris: { ramp: 'iris', rough: .2, base: .5, noise: 0 },
  });

  // ---------------------------------------------------------------- body, face, hair
  const H = G.H = F.body({ female: false, mats: { torso: 'main', belly: 'main', arms: 'main', hands: 'dark', pelvis: 'dark', legs: 'dark', feet: 'dark', neck: 'skin' } });
  F.face({ at: H.head, skin: 'skin', hair: 'hair', lips: 'lips', iris: 'iris' });
  { const [x, y, z] = H.head; box('head', 'hair', [x - 4.2, y + 7.6, z - 4.3], [x + 4.2, y + 11.2, z + 5.2], 'hair', { top: [.72, .7, 0, .4] }); box('head', 'hair_back', [x - 4.1, y + 1.6, z + 1.4], [x + 4.1, y + 8, z + 5.3], 'hair', { bot: [.8, .7, 0, -.3] }); }

  // ---------------------------------------------------------------- clothes: one belt, one buckle, one shoulder on each side
  box('hips', 'belt', [-7.2, 44.6, -5], [7.2, 47.4, 4.8], 'dark'); box('hips', 'buckle', [-2, 44, -5.8], [2, 48, -4.6], 'gold', { bot: [.7, 1] });
  both(({ box }) => box('pauldron_$', 'pauldron', [H.sh[0] - 3.6, H.sh[1] - 3.4, -4.2], [H.sh[0] + 4, H.sh[1] + 3.6, 5], 'plate', { top: [.66, .7, -.6, 0] }));

  // ---------------------------------------------------------------- weapon, held at its origin: +Y is its length, its foot is 43 below the hand
  { const O = G.O = [H.wrist[0], H.wrist[1] - H.grip, H.wrist[2]]; B('weapon', 'hand_r', O); const W = F.local('weapon', O); W('pole', [-.8, -43, -.8], [.8, 44, .8], 'dark'); W('head', [-1.6, 42, -1.6], [1.6, 50, 1.6], 'gold', { top: [.2, .2] }); }

  window.MODEL_BUILD = F.build();
})();
