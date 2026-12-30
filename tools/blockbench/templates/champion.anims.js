/*
 * __NAME__ - animation set. -Z is forward, +X is the champion's right hand. Lean forward = negative X rotation.
 * Still to pose: attack, ability1, ability2, ultimate, hit, death (hold), victory (hold). The library build warns until they exist.
 * library/champions/vorhelion/recipe/anims.js shows how each is built (anticipation, hit, follow-through, recovery).
 */
(function () {
  const F = Forge;
  const S0 = {
    hips: { p: [0, -1.4, 0], r: [-2, -10, 0] }, spine: [0, 3, 0], chest: [2, 5, 0], neck: [0, 1, 0], head: [-1, 2, 0],
    fr: { p: [1.4, 0, 2.6], r: [0, -20, 0] }, fl: { p: [-1, 0, -2.6], r: [0, 8, 0] },
    lh: { p: [-14, 21, -4], f: [.1, -.9, -.4], n: [.95, 0, .2] }, el: [-.7, -.2, .8], rh: { p: [14, 21, -4], d: [.1, -.3, -.95], e: [.95, .2, 0] }, er: [.7, -.2, .8], lg: 0, rw: 0, lw: 0,
  };
  F.clip('idle', { length: 4, loop: true, wind: { amp: 1.2 } }, c => { c.pose(0, S0); c.layer(F.breathe(4)); });
  const move = Object.assign({}, S0, { hips: { p: [0, -1.6, 0], r: [-4, 0, 0] }, spine: [-2, 0, 0], chest: [2, 0, 0], neck: [0, 0, 0], head: [2, 0, 0] });
  F.clip('walk', { length: 1.1, loop: true, wind: { amp: 1, dir: [0, 0, 60] } }, c => { c.pose(0, move); c.layer(F.gait(1.1, { duty: .6, stride: 8, lift: 3.4, roll: .8, width: -.8, shift: 0, sway: 0, lat: .6, bobY: .6, bobPh: .5, hipYaw: 7, hipRoll: 2, nod: 1, arm: 6, swordArm: .9 })); });
  F.clip('run', { length: .7, loop: true, wind: { amp: 1.4, dir: [0, 14, 190] } }, c => { c.pose(0, Object.assign({}, move, { hips: { p: [0, -2.4, 0], r: [-14, 0, 0] }, head: [12, 0, 0] })); c.layer(F.gait(.7, { duty: .4, stride: 12, lift: 8, roll: 1, width: -1.4, shift: -1, sway: 0, lat: .5, bobY: 1.3, bobPh: 1.5, hipYaw: 11, hipRoll: 2.5, nod: 1.5, arm: 9, swordArm: .9 })); });
})();
