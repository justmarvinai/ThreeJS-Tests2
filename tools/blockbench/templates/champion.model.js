/*
 * __NAME__ - geometry, rig and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Starter: the standard humanoid skeleton with one plain block per bone, so rig, IK and walk cycle work before any design exists.
 * Replace the blocks, keep the bone names: the motion toolkit and vfx.json refer to them.
 * Faces -Z. +X is the champion's right. 16 units = 1 m. Read docs/STYLE_GUIDE.md before designing.
 */
(function () {
  const F = Forge, B = F.bone;
  F.begin('__ID__', { atlas: 256, density: 2, pad: 1, aoRays: 24, aoDist: 7, aoStrength: .6 });

  // palette: dark -> light, shift the hue along the ramp
  F.ramp('main', ['#14121c', '#26222f', '#3d3848', '#5d5667', '#857c8c', '#b3a9b4', '#e2d9dc']);
  F.ramp('trim', ['#2c1a12', '#553320', '#875634', '#b67f4f', '#dba877', '#f6d6a8']);
  F.mat('main', { ramp: 'main', painter: 'plate', metal: .3, rough: .55, base: .5 });
  F.mat('trim', { ramp: 'trim', painter: 'gilt', metal: .8, rough: .4, base: .55 });
  F.mat('skin', { ramp: 'trim', painter: 'carved', rough: .7, base: .7 });

  // ---------------------------------------------------------------- skeleton (A-pose)
  B('root', null, [0, 0, 0]); B('hips', 'root', [0, 24, 0]); B('spine', 'hips', [0, 26.5, 0]); B('chest', 'spine', [0, 31, 0]); B('neck', 'chest', [0, 42, .5]); B('head', 'neck', [0, 44, .5]);
  F.box('hips', 'pelvis', [-4.5, 21.5, -2.8], [4.5, 26, 2.8], 'main'); F.box('hips', 'belt', [-4.8, 25, -3.1], [4.8, 26.6, 3.1], 'trim');
  F.box('spine', 'waist', [-4, 26, -2.5], [4, 31.5, 2.5], 'main'); F.box('chest', 'ribs', [-7, 31, -3.6], [7, 41, 3.6], 'main'); F.box('chest', 'collar', [-4, 40.4, -3.8], [4, 42, 3.8], 'trim');
  F.box('neck', 'neck', [-1.8, 41.5, -1.4], [1.8, 44.5, 2.2], 'skin'); F.box('head', 'skull', [-4, 44, -3.6], [4, 52, 4.4], 'skin');
  F.both(({ bone, box }) => {
    bone('pauldron', 'chest', [8, 41, .4]); box('pauldron_$', 'pauldron', [6.8, 37.5, -3.2], [12.4, 42, 3.8], 'trim');
    bone('upperarm', 'chest', [9.6, 39.6, .3], [0, 0, 38]); bone('forearm', 'upperarm_$', [10.6, 29.6, .3]); bone('hand', 'forearm_$', [10.6, 19.6, .3]);
    box('upperarm_$', 'upperarm', [8.6, 29.4, -1.7], [12.6, 39.8, 2.3], 'main'); box('forearm_$', 'forearm', [8.7, 19.6, -1.6], [12.5, 29.8, 2.2], 'trim'); box('hand_$', 'palm', [9, 16.4, -1.4], [12.2, 19.8, 2], 'skin');
    bone('fingers', 'hand_$', [10.9, 16.6, .3]); box('fingers_$', 'fingers', [9.2, 14.2, -1.3], [12, 16.6, 1.9], 'skin');
    bone('thigh', 'hips', [4.3, 22.4, 0], [0, 0, 7]); bone('shin', 'thigh_$', [4.3, 13, 0], [0, 0, -3]); bone('foot', 'shin_$', [4.3, 3.2, .3], [0, 0, -4]);
    box('thigh_$', 'thigh', [2, 12.8, -2.4], [6.6, 22.8, 2.4], 'main'); box('shin_$', 'shin', [2.2, 3, -2.2], [6.4, 13.2, 2.2], 'trim'); box('foot_$', 'boot', [2, 0, -5.4], [6.6, 3.4, 2.6], 'main');
  });

  window.MODEL_BUILD = F.build();
})();
