/* Motion rig for Maren: heavy cloth, a cut hose, kelp, an anchor and a clapper that really hangs in its bell. */
(function () {
  const legs = ['r', 'l'].flatMap(s => { const k = s === 'r' ? 1 : -1, mk = (bone, a, b2, r) => ['leg', 'leg' + s].map(tag => ({ bone: bone + '_' + s, a: [k * 4.2, a, 0], b2: [k * 4.2, b2, 0], r, tag })); return [...mk('thigh', 20, 12, 4), ...mk('shin', 12, 4, 4.4)]; });
  const tail = (n, x) => ({ bones: [n + '1', n + '2', n + '3'], end: [x, 2.6, 5.8], stiff: [420, 200, 130], grav: 190, drag: .16, lateral: .35, push: [0, 0, 1], radius: 1, hits: ['leg', 'torso'], max: [66, 46, 42], floor: .7, windK: .5 });
  const kelp = (i, x, y) => ({ bones: [0, 1, 2].map(k => `kelp${i}_${k}`), end: [x, y, 6.6], stiff: [150, 70, 45], grav: 130, drag: .12, lateral: .1, push: [0, 0, 1], radius: .5, hits: ['torso'], max: [70, 50, 50], floor: .5, windK: 1 });
  Forge.rig({
    edged: true, wrist: 88, grip2: [0, -9.6, 0], fists: { l: {} },
    chains: [
      { bones: ['tab1', 'tab2'], end: [0, 8.4, -5.6], stiff: [300, 150], grav: 170, drag: .14, lateral: .3, push: [0, 0, -1], radius: .9, hits: ['leg'], windK: .5, max: [90, 50], floor: .7 },
      tail('tr', 3.5), tail('tl', -3.5),
      { bones: ['tasset_r'], end: [7.4, 13.4, 0], stiff: 700, grav: 80, drag: .2, push: [1, 0, 0], radius: .5, hits: ['legr'], windK: .1, max: 60 }, { bones: ['tasset_l'], end: [-7.4, 13.4, 0], stiff: 700, grav: 80, drag: .2, push: [-1, 0, 0], radius: .5, hits: ['legl'], windK: .1, max: 60 },
      { bones: ['anchor'], end: [-7.6, 11, -1.7], stiff: 30, grav: 300, drag: .05, push: [-1, 0, -.3], radius: 1.4, hits: ['legl'], windK: .1, max: 80, floor: .8 },
      { bones: ['hose1', 'hose2', 'hose3', 'hose4'], end: [-5.8, 21.4, 8], stiff: [600, 170, 100, 70], grav: 210, drag: .1, lateral: .1, push: [-.2, 0, 1], radius: 1.2, hits: ['torso'], windK: .3, max: [30, 46, 46, 46], floor: 1.2 },
      kelp(0, 1.4, 23), kelp(1, 4.2, 27), kelp(2, -1.8, 28),
      { bones: ['clapper'], end: [10.3, 37.2, 11.4], stiff: 5, grav: 320, drag: .05, radius: .5, windK: 0, max: 36 },
    ],
    colliders: [...legs, { bone: 'chest', a: [-4, 36, 1.4], b2: [4, 36, 1.4], r: 6, tag: 'torso' }, { bone: 'chest', a: [-4, 31, 1.4], b2: [4, 31, 1.4], r: 6, tag: 'torso' }, { bone: 'hips', a: [-3, 22, 0], b2: [3, 22, 0], r: 5, tag: 'torso' }],
    lag: [],
  });
})();
