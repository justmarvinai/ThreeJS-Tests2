/*
 * KILDER, THE CASKAWAY - geometry, rig and texture recipe. Runs inside Blockbench on top of tools/blockbench/forge.js.
 * Common: one clear shape (a barrel with a grin). Swollen oak, rusty hoops, sailcloth, barnacles. The only warm accent is a crab. No glow.
 */
(function () {
  const F = Forge, B = F.bone, R2 = Math.PI / 180;
  F.begin('kilder', { atlas: 320, density: 2, pad: 1, aoRays: 32, aoDist: 7, aoStrength: .56, aoSees: { body: ['body'], head: ['head', 'body'], arm: ['arm'], leg: ['leg', 'body'], weapon: ['weapon'], bit: ['bit', 'body'] } });

  // ---------------------------------------------------------------- palette (dark -> light, hue shifted)
  F.ramp('oak', ['#17130f', '#2e251c', '#4b3d2e', '#6d5a43', '#8f795c', '#b39c7b', '#d3c1a1']);
  F.ramp('rust', ['#1d0e0a', '#3a1b12', '#62301b', '#8c4b28', '#b36c3e', '#d29868']);
  F.ramp('navy', ['#0b101c', '#141d30', '#20304a', '#314766', '#4b6685', '#7690a6']);
  F.ramp('sail', ['#3b3834', '#625d54', '#8e877a', '#b8b09e', '#d8d1bf', '#eee9da']);
  F.ramp('skin', ['#24323a', '#3f575c', '#62807f', '#89a69e', '#b2c9bc', '#d6e4d5']);
  F.ramp('beard', ['#1f2a28', '#36443e', '#566459', '#7c8a78', '#a5b19c', '#cdd5c0']);
  F.ramp('kelp', ['#0b1814', '#152e20', '#24482d', '#3a663b', '#5b8a4e', '#8cb173']);
  F.ramp('water', ['#08252b', '#0f4049', '#1b6470', '#3a919a', '#7fc3c4', '#cdeee8']);
  F.ramp('barn', ['#2a2b2f', '#4d4f51', '#7a7b77', '#a8a699', '#d0cbb8', '#efead7']);
  F.ramp('coral', ['#3a0f12', '#74211f', '#b03c2e', '#d9634a', '#f0967a']);
  F.ramp('leather', ['#140f0c', '#271c15', '#3f2e21', '#5b4431', '#7c6047', '#a1856a']);
  F.ramp('black', ['#060708', '#0e1013', '#181c20', '#262b30']);

  const wood = { ramp: 'oak', painter: 'wood', rough: .88 };
  F.mat('oak', Object.assign({ base: .52, along: 'v', knots: 1 }, wood)); F.mat('oakD', Object.assign({ base: .34, along: 'v', knots: 0 }, wood)); F.mat('oar', Object.assign({ base: .62, along: 'v', knots: 0 }, wood));
  F.mat('oarPaint', { ramp: 'oak', painter: 'wood', rough: .8, base: .6, coat: 'navy', coatBase: .5, wear: .3, along: 'v', knots: 0 });
  F.mat('rust', { ramp: 'rust', painter: 'plate', metal: .35, rough: .82, base: .46, noise: .2, scratch: 1.4 });
  F.mat('navy', { ramp: 'navy', painter: 'weave', rough: .95, base: .5 });
  F.mat('shirt', { ramp: 'sail', painter: 'cloth', rough: .95, base: .66, noise: .1 });
  F.mat('sail', { ramp: 'sail', painter: 'cloth', rough: .95, base: .52, noise: .12 });
  F.mat('skin', { ramp: 'skin', painter: 'carved', rough: .7, base: .62, noise: .06 });
  F.mat('beard', { ramp: 'beard', painter: 'fur', rough: .92, base: .5, noise: .16, tuft: 5 });
  F.mat('kelp', { ramp: 'kelp', painter: 'fur', rough: .5, base: .5, noise: .12, tuft: 9 });
  F.mat('water', { ramp: 'water', painter: 'flat', rough: .12, base: .56, noise: .14 });
  F.mat('barn', { ramp: 'barn', painter: 'carved', rough: .88, base: .6, noise: .14 });
  F.mat('coral', { ramp: 'coral', painter: 'carved', rough: .55, base: .62, noise: .1 });
  F.mat('leather', { ramp: 'leather', painter: 'leather', rough: .8, base: .42 });
  F.mat('rope', { ramp: 'sail', painter: 'wrap', rough: .95, base: .46 });
  F.mat('black', { ramp: 'black', painter: 'flat', rough: .9, base: .4 });
  F.mat('white', { ramp: 'sail', painter: 'flat', rough: .5, base: .96 });

  const K = { k: { mat: 'black', t: .25, h: -.4 }, w: { mat: 'white', t: .97, h: .2 }, g: { mat: 'white', t: .72, h: .1 }, m: { mat: 'black', t: .4, h: -.5 }, b: { mat: 'beard', t: .3, h: .3 }, s: { mat: 'skin', t: .36, h: -.2 }, n: { mat: 'black', t: .7, h: -.3 }, a: { mat: 'navy', t: .5, h: 0 } };
  // one eye open wide, one a little less. He has seen the bottom and was not impressed
  F.glyph('eyes', ['.bbbb.....bbbb.', 'b..............', '..www......www.', '.swkw......wkws', '.swkw......wkw.', '..sss.......ss.'], K);
  F.glyph('grin', ['m..........m', 'mwwmwwgmmwwm', '.mwmwwgmmwm.', '..mmmmmmmm..'], K);
  F.glyph('bell', ['....n....', '...nnn...', '..nnnnn..', '..nnnnn..', '..nnnnn..', '.nnnnnnn.', 'nnnnnnnnn', '....n....'], K);
  F.glyph('anchor', ['..a..', '.a.a.', '..a..', 'aaaaa', '..a..', 'a.a.a', 'aaaaa', '.aaa.'], K);

  // ---------------------------------------------------------------- skeleton: everything from hip to brim is one barrel, so hips, spine and chest rock as one
  B('root', null, [0, 0, 0]); B('hips', 'root', [0, 13, 0]); B('spine', 'hips', [0, 14, 0]); B('chest', 'spine', [0, 15, 0]); B('neck', 'chest', [0, 30.6, 0]); F.raise(3.6); B('head', 'neck', [0, 32, 0]); F.raise(0);

  // ================================================================ THE BARREL. Ten staves, each bent once at the belly, four hoops. Axis at x = z = 0, centre y 21.5
  const CY = 21.5, HH = 11.6, RB = 9.2, RE = 7.5, N = 10, tilt = Math.atan((RB - RE) / HH) / R2, rad = y => RB - (RB - RE) * Math.min(1, Math.abs(y - CY) / HH);
  const ring = (r, y, a) => [-r * Math.sin(a * R2), y, -r * Math.cos(a * R2)];
  const wet = p => { if (p.k === 'up' || p.k === 'down') return; const y = p.pos[1], d = 17.4 + p.noise(.3, 5) * 4 - y; if (d > 0) { p.c.t -= Math.min(.24, .1 + d * .03); if (p.hash(7) < .045) p.useMat(p.c, 'barn', .42, .5); else if (p.hash(9) < .16) p.useMat(p.c, 'kelp', .34, .1); } };
  for (let i = 0; i < N; i++) {
    const a = i * 360 / N, t = [.04, -.05, .02, .07, -.03, -.08, .05, 0, -.04, .03][i], cut = i === 1 ? 2.6 : 0; // stave 1 is snapped off at the brim: that is where the crab lives
    F.cbox('chest', 'stave_u' + i, ring((RB + RE) / 2, CY + HH / 2 - cut / 2, a), [6.05, HH + .3 - cut, 1.3], 'oak', { rot: [tilt, a, 0], tone: t, paint: p => { if (p.k === 'north' && p.y < 2 && p.hash(3) < .35) p.c.t -= .2; }, glyph: i ? undefined : { name: 'bell', faces: ['north'], dy: 7 } });
    F.cbox('chest', 'stave_l' + i, ring((RB + RE) / 2, CY - HH / 2, a), [6.05, HH + .3, 1.3], 'oak', { rot: [-tilt, a, 0], tone: t - .02, paint: wet });
    [[32, 1.5, -1], [26.6, 1.5, -1], [16.4, 1.5, 1], [11, 1.7, 1]].forEach(([y, h, s], j) => { if (j === 0 && i === 1) return; const r = rad(y) + .55; F.cbox('chest', 'hoop' + j + '_' + i, ring(r, y, a), [2 * r * Math.tan(18 * R2) + .3, h, .8], 'rust', { rot: [-s * tilt, a, 0], tone: (i * 7 % 5 - 2) * .025 - (y < 18 ? .08 : 0), paint: p => { if (p.k === 'north' && (p.x === 1 || p.x === 2) && p.y > 0 && p.y < p.h - 1 && i % 2 === 0) p.c.t += .26; } }); });
  }
  // it is still full. The sea came along
  F.box('chest', 'water', [-5, 29.4, -7], [5, 30.6, 7], 'water', { paint: p => { if (p.k === 'up' && p.noise(.35, 2) > .62) p.c.t += .22; } }); F.box('chest', 'water_b', [-7, 29.4, -5], [7, 30.55, 5], 'water', { paint: p => { if (p.k === 'up' && p.noise(.35, 4) > .62) p.c.t += .22; } });
  F.box('chest', 'bottom', [-5, 11.4, -7], [5, 12.2, 7], 'oakD'); F.box('chest', 'bottom_b', [-7, 11.4, -5], [7, 12.25, 5], 'oakD', { tone: .04 });
  // arm holes with a leather collar, a sailcloth patch, a tap that drips, barnacles
  F.both(({ box, s }) => { box('chest', 'port', [7.4, 24.6, -3], [9.6, 30.8, 3], 'leather', { tone: .08, rot: [0, 0, 8] }); });
  F.cbox('chest', 'patch', ring(rad(22) + .75, 22.4, 36), [4.6, 4.8, .5], 'sail', { rot: [0, 36, 7], tone: -.04, paint: p => { if (p.k === 'north' && (p.x === 0 || p.y === 0 || p.x === p.w - 1 || p.y === p.h - 1) && ((p.x + p.y) & 1)) p.useMat(p.c, 'black', .5, .2); } });
  F.cbox('chest', 'tap', ring(rad(15) + 1.8, 14.2, 144), [1.6, 1.6, 4], 'oakD', { rot: [0, 144, 0], tone: .16 }); F.cbox('chest', 'tap_key', ring(rad(15) + 2.4, 15.6, 144), [2.8, 1.6, .7], 'rust', { rot: [0, 144, 0] });
  [[326, 18.9, 1.3], [334, 17.6, .8], [318, 17.2, .9], [327, 16.8, .7], [205, 24, 1.3], [214, 22, 1], [98, 15.4, 1.4], [30, 13.6, 1.2]].forEach(([a, y, s], i) => { F.cbox('chest', 'barnacle' + i, ring(rad(y) + .9, y, a), [s * 1.5, s * 1.5, s], 'barn', { rot: [0, a, i * 31 % 90], tone: -.2, paint: p => { if (p.k !== 'north') return; const d = Math.max(Math.abs(p.x - (p.w - 1) / 2), Math.abs(p.y - (p.h - 1) / 2)); p.c.t += d > 1 ? -.06 : -.2; if (d < .6) p.useMat(p.c, 'black', .8, -.5); } }); });
  // kelp caught under the upper hoop
  const kp = ring(9.6, 26.2, 312), ks = ring(8.9, 26.2, 196);
  B('kelp1', 'chest', kp, [0, 0, 0], { ao: 'bit' }); B('kelp2', 'kelp1', [kp[0] * 1.03, 20.6, kp[2] * 1.03], [0, 0, 0], { ao: 'bit' }); B('kelp3', 'chest', ks, [0, 0, 0], { ao: 'bit' });
  F.box('kelp1', 'kelp_a', [kp[0] - .9, 20.2, kp[2] - .4], [kp[0] + .9, 26.8, kp[2] + .3], 'kelp', { tone: -.14, rot: [0, 312, 0], origin: kp }); F.box('kelp2', 'kelp_b', [kp[0] - .6, 13.6, kp[2] - .7], [kp[0] + .8, 21, kp[2] + .1], 'kelp', { rot: [0, 312, 0], origin: [kp[0], 20.6, kp[2]], tone: -.04 }); F.box('kelp1', 'kelp_a2', [kp[0] - 2.1, 21.4, kp[2] - .1], [kp[0] - .8, 26.4, kp[2] + .5], 'kelp', { rot: [0, 312, 0], origin: kp, tone: -.2 }); F.box('kelp3', 'kelp_c', [ks[0] - .9, 18, ks[2] - .3], [ks[0] + 1, 26.6, ks[2] + .4], 'kelp', { tone: -.12 });

  // ================================================================ THE CRAB: rent-free on the broken stave
  const cb = [-4.6, 31.6, -6.4]; B('crab', 'chest', cb, [0, 30, 0], { ao: 'bit' }); const Cb = F.local('crab', cb);
  Cb('crab_body', [-2, .5, -1.6], [2, 2.5, 1.4], 'coral'); Cb('crab_top', [-1.5, 2.2, -1.2], [1.5, 3, 1.1], 'coral', { tone: .1 }); [-1, 1].forEach(k => { Cb('crab_eye' + k, [k * .8 - .3, 2.4, -1.9], [k * .8 + .3, 3.9, -1.3], 'coral', { tone: .16, paint: p => { if (p.y < 2) p.useMat(p.c, 'black', .3, .2); } }); Cb('crab_legs' + k, [k * 1.8, 0, -1.2], [k * 3.2, .7, 1.2], 'coral', { tone: -.12, rot: [0, 0, k * 18], origin: [k * 1.8, .6, 0], paint: p => { if ((p.k === 'up' || p.k === 'down') && p.y % 2) p.c.t -= .3; } }); });
  B('claw_l', 'crab', [cb[0] - 2, cb[1] + 1.6, cb[2] - 1.2], [0, 0, 0], { ao: 'bit' }); B('claw_r', 'crab', [cb[0] + 2, cb[1] + 1.6, cb[2] - 1.2], [0, 0, 0], { ao: 'bit' });
  [['claw_l', -1, 1.25], ['claw_r', 1, .9]].forEach(([b, k, s]) => { Cb(b + '_a', [k * 1.6, 1.1, -2.6], [k * 2.8, 2.1, -1], 'coral', { tone: -.05 }); F.box(b, b + '_b', [cb[0] + k * 2.6 - s, cb[1] + 1.4, cb[2] - 3.6], [cb[0] + k * 2.6 + s, cb[1] + 1.4 + 2.2 * s, cb[2] - 2], 'coral', { tone: .08 }); });
  // the two arm stubs above belong to the claws, not the shell
  F.boxes.filter(b => /^claw_._a$/.test(b.name)).forEach(b => { b.bone = b.name.slice(0, 6); });

  // ================================================================ HEAD: half of it is grin
  F.raise(3.6); const H = (n, a, b, m, o) => F.box('head', n, a, b, m, o);
  F.box('neck', 'neck', [-2.6, 25.4, -2.4], [2.6, 33, 2.6], 'skin', { tone: -.14 });
  H('skull', [-4.4, 31.4, -4.2], [4.4, 39.6, 4], 'skin', { glyph: { name: 'eyes', faces: ['north'], dy: -1.5 }, paint: p => { if (p.k === 'north' && p.y > 9 && p.y < 11 && (p.x < 4 || p.x > p.w - 5)) p.c.t += .1; } });
  H('jaw', [-4.7, 30.6, -4.8], [4.7, 34.4, 3.4], 'beard'); H('mouth', [-3.3, 32.2, -5.15], [3.3, 34.7, -4.3], 'skin', { tone: -.04, glyph: { name: 'grin', faces: ['north'], dy: 0 } }); H('beard_a', [-3.8, 29, -5.3], [3.8, 32.4, -3.2], 'beard', { tone: .06 }); H('beard_b', [-2.2, 27.4, -5.6], [1.8, 30.4, -3.8], 'beard', { tone: .12 }); H('beard_c', [1, 28.2, -5.45], [3.2, 30.6, -3.9], 'beard', { tone: -.02 });
  H('moustache_r', [.2, 34.1, -5.7], [3.9, 35.3, -4.2], 'beard', { tone: .16, rot: [0, 0, -9] }); H('moustache_l', [-3.9, 34.1, -5.7], [-.2, 35.3, -4.2], 'beard', { tone: .14, rot: [0, 0, 9] });
  H('nose', [-1.25, 34.6, -6.4], [1.25, 36.9, -4], 'skin', { tone: .1, paint: p => { if (p.k === 'north') p.c.h = (p.c.h || 0) + .4; } });
  F.both(({ box }) => { box('head', 'ear', [4.2, 34, -1], [5.4, 36.6, 1.2], 'skin', { tone: -.05 }); box('head', 'side', [3.9, 32, .6], [4.9, 38, 4.3], 'beard', { tone: -.06 }); }); F.box('head', 'ring', [5, 33, -.4], [5.8, 34.4, .8], 'rust', { tone: .2 }); H('hair_back', [-4.6, 30.8, 3], [4.6, 38.4, 4.9], 'beard', { tone: -.08 });
  // knit cap with a tip that flops
  H('cap_rim', [-5, 38.4, -4.9], [5, 40.4, 4.7], 'shirt', { tone: -.04, paint: p => { if (p.k !== 'up' && p.k !== 'down' && p.x % 2) p.c.t -= .14; } }); H('cap', [-4.5, 40, -4.4], [4.5, 42.8, 4.2], 'navy', { tone: .06 }); H('cap_top', [-3.4, 42.4, -3.2], [3.4, 44.4, 3.4], 'navy');
  B('tip', 'head', [0, 43.6, .8], [0, 0, 0], { ao: 'head' }); F.box('tip', 'cap_tip', [-2, 43, -1.2], [2.6, 46, 2.8], 'navy', { tone: .1, rot: [0, 0, -18] }); F.box('tip', 'cap_tip_b', [1.2, 44.4, -.6], [5, 46.8, 2.2], 'navy', { tone: .02, rot: [0, 0, -34] }); F.cbox('tip', 'pompom', [5.4, 44, .8], [3, 3, 3], 'shirt', { rot: [20, 30, 10] });

  F.raise(0);

  // ================================================================ ARMS: striped sleeves, bare forearms, hands like bollards
  const stripe = p => { if (p.k !== 'up' && p.k !== 'down' && Math.floor(p.pos[1] / 1.5) & 1) p.useMat(p.c, 'navy', .46 + (p.hash(1) - .5) * .1, .2); };
  F.both(({ bone, box, s }) => {
    bone('upperarm', 'chest', [8.4, 27.8, 0], [0, 0, 37], { ao: 'arm' }); bone('forearm', 'upperarm_$', [8.8, 20.4, 0], [0, 0, 0], { ao: 'arm' }); bone('hand', 'forearm_$', [8.8, 13.4, 0], [0, 0, 0], { ao: 'arm' });
    box('upperarm_$', 'sleeve_u', [6.6, 20.6, -2.1], [10.8, 29.4, 2.1], 'shirt', { paint: stripe }); box('forearm_$', 'sleeve_f', [6.7, 18, -2], [10.7, 21.6, 2], 'shirt', { paint: stripe }); box('forearm_$', 'sleeve_roll', [6.4, 16.8, -2.4], [11, 18.8, 2.4], 'shirt', { tone: .08 });
    box('forearm_$', 'forearm', [6.9, 12.8, -1.9], [10.6, 17.6, 1.9], 'skin', { glyph: { name: 'anchor', faces: [s > 0 ? 'east' : 'west'] } }); box('hand_$', 'cuff', [6.6, 12.6, -2.2], [10.9, 14, 2.2], 'rope'); F.fist(box, 'hand_$', [8.8, 13.4, 0], 'skin', 1.08);
  });

  // ================================================================ LEGS: one sea boot, one belaying pin
  F.both(({ bone, box, s }) => {
    bone('thigh', 'hips', [3.6, 13, 0], [0, 0, 2], { ao: 'leg' }); bone('shin', 'thigh_$', [3.7, 7.6, 0], [0, 0, -1], { ao: 'leg' }); bone('foot', 'shin_$', [3.7, 2.6, 0], [0, 0, -1], { ao: 'leg' });
    box('thigh_$', 'breeches', [1.3, 6.8, -2.6], [6.1, 14, 2.6], 'sail', { tone: -.02 });
    if (s > 0) { box('shin_$', 'boot_top', [1, 5.6, -3.1], [6.4, 7.8, 3.1], 'leather', { tone: .14 }); box('shin_$', 'boot_leg', [1.4, 1.8, -2.6], [6, 6.4, 2.6], 'leather'); box('foot_$', 'boot', [1.3, 0, -5.4], [6.1, 3.2, 2.7], 'leather', { tone: .05 }); box('foot_$', 'boot_toe', [1.6, 0, -6.4], [5.8, 2.2, -4.6], 'leather', { tone: .12 }); }
    else { box('shin_$', 'breeches_rag', [1.6, 5.2, -2.3], [5.8, 7.6, 2.3], 'sail', { tone: -.1, paint: p => { if (p.y > p.h - 3 && (p.x % 3)) p.c.t -= .2; } }); box('shin_$', 'pin_cup', [1.9, 4.4, -2], [5.5, 5.8, 2], 'leather', { tone: .1 }); box('shin_$', 'pin', [2.7, 1.6, -1.1], [4.7, 5, 1.1], 'oar', { tone: -.08 }); box('foot_$', 'pin_foot', [2.3, 0, -1.5], [5.1, 1.9, 1.5], 'rust', { tone: -.04 }); }
  });

  // ================================================================ BROKEN OAR. Authored along +Y, blade at the far end, flat side +Z
  const G = [8.8, 13.4 - 3.2 * 1.08, 0]; B('weapon', 'hand_r', G, [-90, 0, 0], { ao: 'weapon' }); const W = F.local('weapon', G);
  W('shaft', [-.95, -11, -.95], [.95, 14.4, .95], 'oar'); W('knob', [-1.3, -12.6, -1.3], [1.3, -10.6, 1.3], 'oar', { tone: -.12 }); W('grip', [-1.2, -4.4, -1.2], [1.2, 3, 1.2], 'rope'); W('collar', [-1.5, 7.4, -1.5], [1.5, 10.4, 1.5], 'leather', { tone: .12 });
  W('neck', [-1.8, 13.4, -.9], [1.8, 16.6, .9], 'oar', { tone: .04 }); W('blade', [-3.6, 15.8, -.7], [3.6, 22.6, .7], 'oarPaint'); W('blade_a', [-3.6, 22.2, -.7], [-1.2, 28, .7], 'oarPaint', { tone: .04 }); W('blade_b', [-1.4, 22.2, -.65], [1.4, 25.4, .65], 'oarPaint', { tone: -.04 }); W('blade_c', [1.2, 22.2, -.7], [3.6, 23.8, .7], 'oarPaint', { tone: .02 });
  W('splint_a', [-3.4, 27.4, -.5], [-2, 29.8, .5], 'oar', { tone: .14 }); W('splint_b', [-.8, 25, -.45], [.5, 27, .45], 'oar', { tone: .12 }); W('rib', [-.6, 14, -1.15], [.6, 22, 1.15], 'oar', { tone: .06 }); W('binding', [-3.8, 18, -.95], [3.8, 19.6, .95], 'rope', { tone: .06 }); W('oar_barn', [1.6, 20.4, .5], [3, 21.8, 1.3], 'barn', { rot: [0, 0, 20] });

  window.MODEL_BUILD = F.build();
})();
