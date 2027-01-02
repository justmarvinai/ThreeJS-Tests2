/*
 * __NAME__ - animation set. -Z is forward, +X is the champion's right hand. Lean forward = negative X rotation.
 * Still to pose: attack, ability1, ability2, ultimate, hit, death (hold), victory (hold). The library build warns until they exist.
 * library/champions/halcyon/recipe/anims.js shows how each is built (anticipation, hit, follow-through, recovery).
 * pole(p, d, e): where the right hand holds the weapon, where it points, where its flat side looks.
 */
(function () {
  const F = Forge, Z = [0, 0, 0], pole = (p, d = [0, 1, 0], e = [.5, 0, .86]) => ({ p, d, e });
  const SOFT = { fingers_l: [0, 0, 30], fingertips_l: [0, 0, 34], thumb_l: [-6, 0, 12] };
  // calm: weight on one leg, weapon planted, chin up
  const S0 = {
    hips: { p: [1.4, -1, 0], r: [0, -14, 2] }, spine: [0, 3, -1], chest: [1, 6, -1.4], neck: Z, head: [-1, 8, 0], rh: pole([19.6, 43.2, -5]), rw: 1, lg: 0, lw: 0, lh: { p: [-20, 39, -1], f: [-.1, -.98, -.16], n: [.97, -.12, .2] },
    er: [.9, -.3, .5], el: [-.9, -.1, .5], fr: { p: [.6, 0, 2.6], r: [0, -26, 0] }, fl: { p: [-2.6, 0, -6.4], r: [0, 10, 0] }, kr: 8, kl: 8, r: SOFT,
  };
  F.clip('idle', { length: 4, loop: true, wind: { amp: 1.8 } }, c => { c.pose(0, S0); c.layer(F.breathe(4)); });
  const move = Object.assign({}, S0, { hips: { p: [0, -1.4, 0], r: [-3, 0, 0] }, spine: [-1, 0, 0], chest: [1, 0, 0], head: [2, 0, 0], rw: 0, rh: pole([18, 44, -3], [-.06, .12, -.99], [1, 0, 0]), lh: { p: [-20, 41, 0], f: [-.14, -.98, -.14], n: [.97, -.12, .2] }, fr: { p: Z, r: Z }, fl: { p: Z, r: Z }, kr: 3, kl: 3 });
  F.clip('walk', { length: 1.3, loop: true, wind: { amp: 1.8, dir: [-8, 6, 90] } }, c => { c.pose(0, move); c.layer(F.gait(1.3, { duty: .6, stride: 13, lift: 5.6, roll: .85, width: -1, shift: 0, lat: 1.1, sway: 0, bobY: 1, bobPh: .5, hipYaw: 7, hipRoll: 2.4, nod: 1, arm: 9, swordArm: .25 })); });
  F.clip('run', { length: .78, loop: true, wind: { amp: 2.2, dir: [-6, 16, 260] } }, c => { c.pose(0, Object.assign({}, move, { hips: { p: [0, -4, -1], r: [-17, 0, 0] }, spine: [-4, 0, 0], chest: [-2, 0, 0], head: [18, 0, 0], lh: { p: [-19, 50, -3], f: [-.1, -.6, -.8], n: [.97, -.1, .1] } })); c.layer(F.gait(.78, { duty: .4, stride: 20, lift: 15, roll: 1, width: -1.6, shift: 2, lat: .9, sway: 0, bobY: 2.2, bobPh: 1, hipYaw: 11, hipRoll: 3, nod: 1.6, arm: 14, swordArm: .35 })); });
})();
