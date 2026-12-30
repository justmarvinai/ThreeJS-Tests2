/* __NAME__ - geometry and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js. Faces -Z, 16 units = 1 m. */
(function () {
  const F = Forge, B = F.bone;
  F.begin('__ID__', { atlas: 256, density: 2, pad: 1, aoRays: 24, aoDist: 7, aoStrength: .6 });
  F.ramp('stone', ['#17151c', '#2a2730', '#444049', '#686168', '#928a8b', '#bdb5af', '#e6dfd3']);
  F.ramp('trim', ['#3a180c', '#6b3511', '#96551a', '#bd7c27', '#dba03c', '#efc25d', '#fbe08d']);
  F.mat('stone', { ramp: 'stone', painter: 'carved', rough: .85, base: .5, noise: .14 });
  F.mat('trim', { ramp: 'trim', painter: 'gilt', metal: .9, rough: .35, base: .55 });

  B('root', null, [0, 0, 0]);
  F.box('root', 'foot', [-10, 0, -10], [10, 4, 10], 'stone'); F.box('root', 'block', [-8, 4, -8], [8, 18, 8], 'stone'); F.box('root', 'rim', [-9, 18, -9], [9, 20, 9], 'trim');

  window.MODEL_BUILD = F.build();
})();
