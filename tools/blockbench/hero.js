/*
 * HERO - a human body and a human face for champions, on top of forge.js (loaded by build.js and look.js).
 *
 *   const H = F.body({ female: true, mats: { torso: 'linen', arms: 'skin', legs: 'hose', feet: 'boot', hands: 'glove' }, skip: ['foot'] });
 *   F.face({ at: H.head, skin: 'skin', hair: 'hair', iris: 'iris', lips: 'lips', ... });
 *
 * Eight heads tall: 80 units (5 m) for him, 76 for her. Bones have the standard names, arms hang 38 degrees out. Everything is built from
 * tapered blocks (F.box with top / bot), so a limb is one or two blocks. Armour goes on top, or instead of a part (skip).
 * Read H for the landmarks: H.sh, H.elbow, H.wrist, H.hip, H.knee, H.ankle, H.head (all [x, y, z] of the right side), H.chestY, H.waistY.
 */
(function () {
  const F = window.Forge, { clamp, lerp, smooth } = F.util;

  F.body = (o = {}) => {
    const f = !!o.female, B = F.bone, M = Object.assign({ torso: 'skin', belly: null, arms: 'skin', forearms: null, hands: 'skin', legs: 'skin', shins: null, feet: 'skin', neck: 'skin' }, o.mats), no = new Set(o.skip || []);
    // landmarks
    const y = f ? { hip: 40.5, hips: 41, spine: 45, chest: 50, neck: 63.6, head: 66.8, sh: 61.6, elbow: 47.4, wrist: 35.4, knee: 21.6, ankle: 4.9 } : { hip: 42.4, hips: 43, spine: 47, chest: 52.5, neck: 67, head: 71.2, sh: 64.4, elbow: 49.4, wrist: 36.4, knee: 22.4, ankle: 4.8 };
    const X = Object.assign(f ? { sh: 7.7, hip: 4, chest: 7, waist: 4.5, pelvis: 6.3, arm: .8, leg: .88 } : { sh: 10.5, hip: 4.7, chest: 9.4, waist: 6.1, pelvis: 6.9, arm: 1, leg: 1 }, o.x), a = X.arm, l = X.leg;
    const H = { f, sh: [X.sh, y.sh, .4], elbow: [X.sh, y.elbow, .4], wrist: [X.sh, y.wrist, .2], hip: [X.hip, y.hip, .2], knee: [X.hip, y.knee, 0], ankle: [X.hip, y.ankle, .6], head: [0, y.head, f ? .3 : .2], waistY: y.spine + 1.5, chestY: y.chest, neckY: y.neck, x: X };
    const S = (bone, n, p, q, mat, e) => { if (!no.has(n)) F.box(bone, n, p, q, mat, Object.assign({}, e, o.on && o.on[n])); };
    B('root', null, [0, 0, 0]); B('hips', 'root', [0, y.hips, 0]); B('spine', 'hips', [0, y.spine, 0]); B('chest', 'spine', [0, y.chest, .2]); B('neck', 'chest', [0, y.neck, .8]); B('head', 'neck', [0, y.head + .6, .6]);
    S('hips', 'pelvis', [-X.pelvis, y.hip - 4.6, -4], [X.pelvis, y.spine + .6, 4.4], M.pelvis || M.legs, { bot: [.72, .72, 0, .2], top: [f ? .8 : .9, .84, 0, -.1] });
    S('spine', 'belly', [-X.waist, y.spine - .6, -3.4], [X.waist, y.chest + 1.4, 3.3], M.belly || M.torso, { top: [f ? 1.08 : 1.12, 1.08] });
    S('chest', 'ribs', [-X.chest * .95, y.chest - .6, -4.3], [X.chest * .95, y.chest + 7.6, 4.3], M.torso, { bot: [f ? .72 : .76, .8] });
    S('chest', 'chest', [-X.chest, y.chest + 6.8, -4.7], [X.chest, y.neck - .6, 4.5], M.torso, { top: [.9, .7, 0, .5], bot: [.97, .96] });
    S('chest', 'traps', [-X.chest * .7, y.neck - 2.6, -2.5], [X.chest * .7, y.neck + 1.8, 3.4], M.neck, { top: [.42, .7, 0, .2] });
    S('neck', 'neck', [-(f ? 1.95 : 2.6), y.neck - 1.4, -(f ? 1.5 : 2)], [f ? 1.95 : 2.6, y.head + 2.4, f ? 2.5 : 3.1], M.neck, { top: [.92, .9, 0, -.3], draw: o.neckDraw });
    F.both(({ bone, box, s }) => {
      const P = (b, n, p, q, mat, e) => { if (!no.has(n)) box(b, n, p, q, mat, Object.assign({}, e, o.on && o.on[n])); };
      bone('pauldron', 'chest', [X.sh - 1.6, y.sh + 1.6, .4]);
      bone('upperarm', 'chest', H.sh, [0, 0, 38]); bone('forearm', 'upperarm_$', H.elbow); bone('hand', 'forearm_$', H.wrist);
      const x = X.sh, d = .4;
      P('upperarm_$', 'deltoid', [x - 2.9 * a, y.sh - 7, d - 3.4 * a], [x + 2.9 * a, y.sh + 2.6, d + 3.4 * a], M.arms, { top: [.72, .66, -.3 * a, 0], bot: [.84, .84] });
      P('upperarm_$', 'bicep', [x - 2.3 * a, y.elbow - .6, d - 2.7 * a], [x + 2.3 * a, y.sh - 5, d + 2.6 * a], M.arms, { bot: [.84, .84] });
      P('forearm_$', 'forearm', [x - 2.35 * a, y.elbow - 7, d - 2.6 * a], [x + 2.35 * a, y.elbow + 1, d + 2.5 * a], M.forearms || M.arms, { top: [.82, .84], bot: [.9, .9] });
      P('forearm_$', 'wrist', [x - 2.05 * a, y.wrist - .4, d - 2.3 * a], [x + 2.05 * a, y.elbow - 6.4, d + 2.2 * a], M.forearms || M.arms, { bot: [.66, .7, 0, -.1] });
      bone('thigh', 'hips', H.hip, [0, 0, 6]); bone('shin', 'thigh_$', H.knee, [0, 0, -3]); bone('foot', 'shin_$', H.ankle, [0, 0, -3]);
      const h = X.hip, hi = f ? 3.5 : 3.55 * l; // a thigh is wide at the top and narrows to the knee
      P('thigh_$', 'thigh', [h - hi, y.knee - 1, -4 * l], [h + (f ? 3.6 : 3.7 * l), y.hip + 1.6, 4.1 * l], M.legs, { bot: [.66, .68, 0, -.3], top: [.94, .92] });
      P('shin_$', 'calf', [h - 2.55 * l, y.knee - 9.6, -2.6 * l], [h + 2.55 * l, y.knee + .6, 3.4 * l], M.shins || M.legs, { top: [.86, .78, 0, -.3], bot: [.92, .9] });
      P('shin_$', 'shin', [h - 2.35 * l, y.ankle - 1, -2.4 * l], [h + 2.35 * l, y.knee - 9, 3.1 * l], M.shins || M.legs, { bot: [.62, .64, 0, .3] });
      P('foot_$', 'heel', [h - 2 * l, 0, -1.6], [h + 2 * l, y.ankle + .4, 3.4], M.feet, { top: [.86, .8, 0, -.2] });
      P('foot_$', 'toes', [h - 2.3 * l, 0, -7.6], [h + 2.3 * l, 3.5, -.8], M.feet, { top: [.7, .62, 0, 2], bot: [1, 1] });
      // the free hand can open and close: four fingers on one pair of bones and a thumb. The weapon hand is a fist around Z
      const k = (f ? .92 : 1.12) * (o.hand || 1), w = [x, y.wrist, .2]; H.k = k; H.grip = 3.2 * k;
      if (s > 0 && o.fist !== false) { if (!no.has('hand')) F.fist(box, 'hand_$', w, M.hands, k); return; }
      if (!no.has('hand')) P('hand_$', 'palm', [w[0] - 1.25 * k, w[1] - 4.2 * k, w[2] - 2 * k], [w[0] + 1.15 * k, w[1] + .5, w[2] + 2 * k], M.hands, { top: [.9, .8], bot: [.92, 1] });
      bone('fingers', 'hand_$', [w[0], w[1] - 4 * k, w[2]]); bone('fingertips', 'fingers_$', [w[0], w[1] - 6.2 * k, w[2]]); bone('thumb', 'hand_$', [w[0] - .5 * k, w[1] - 1.3 * k, w[2] - 1.9 * k], [-24, 0, 0]);
      if (!no.has('hand')) {
        for (let i = 0; i < 4; i++) { const z = w[2] + (-2 + i * 1.02) * k, len = [1.9, 2.25, 2.1, 1.6][i] * k; P('fingers_$', 'finger' + i, [w[0] - .55 * k, w[1] - 4 * k - len - .2, z], [w[0] + .6 * k, w[1] - 3.7 * k, z + .96 * k], M.hands, { bot: [.9, .9] }); P('fingertips_$', 'tip' + i, [w[0] - .5 * k, w[1] - 6.2 * k - len, z + .04], [w[0] + .5 * k, w[1] - 5.9 * k, z + .9 * k], M.hands, { bot: [.62, .7] }); }
        P('thumb_$', 'thumb', [w[0] - 1.05 * k, w[1] - 4.5 * k, w[2] - 2.5 * k], [w[0] + .1 * k, w[1] - .9 * k, w[2] - 1.3 * k], M.hands, { bot: [.7, .7] });
      }
    });
    return H;
  };

  // ------------------------------------------------------------------ face
  // at: chin [x, y, z]. All numbers below are units above the chin and away from the middle. Options: skin, hair (ramps of brow), lips, iris, white (materials), k (size), age 0..1, beard 0..1 (shadow or stubble),
  // look: { eyeY, eyeX, eyeW, eyeH, tilt, browY, browTilt, browW, mouthW, lipH, noseW, noseL, jaw, chin, cheek }, makeup: { mat, k }, marks: [stroke, ...] painted on the skin ({ pts, w, mat or dt })
  F.face = (o) => {
    const f = !!o.female, L = Object.assign(f ? { eyeY: 5, eyeX: 1.6, eyeW: 1.06, eyeH: .54, tilt: .2, browY: 6.5, browTilt: .34, browW: .3, mouthW: 1.05, lipH: .5, noseW: .56, noseL: 3.45, jaw: .36, chin: .62, cheek: 1 } : { eyeY: 5.15, eyeX: 1.72, eyeW: .98, eyeH: .36, tilt: .04, browY: 6.15, browTilt: .1, browW: .44, mouthW: 1.25, lipH: .3, noseW: .92, noseL: 3.3, jaw: .56, chin: .8, cheek: .8 }, o.look), k = o.k || 1, [cx, cy, cz] = o.at, mat = o.skin || 'skin';
    const G = (x, y, a, b, w, h) => Math.exp(-Math.pow((x - a) / w, 2) - Math.pow((y - b) / h, 2));
    const seg = (px, py, pts) => { let best = 1e9, at = 0; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], vx = b[0] - a[0], vy = b[1] - a[1], t = clamp(((px - a[0]) * vx + (py - a[1]) * vy) / (vx * vx + vy * vy)), d = Math.hypot(px - a[0] - vx * t, py - a[1] - vy * t); if (d < best) { best = d; at = (i + t) / (pts.length - 1); } } return [best, at]; };
    const paint = ({ c, k: face, pos, useMat }) => {
      const sx = (pos[0] - cx) / k, X = Math.abs(sx), Y = (pos[1] - cy) / k, Z = (pos[2] - cz) / k, front = face === 'north', side = face === 'east' || face === 'west';
      // soft forms: brow, sockets, cheekbones, hollows, temples, chin
      let t = 0; if (front) {
        t += .05 * G(X, Y, 0, 8, 2.4, 1.3) - .15 * G(X, Y, L.eyeX - .25, L.eyeY + .5, 1.15, .62) - .1 * G(X, Y, .8, L.eyeY + .15, .45, .8);
        t += .09 * L.cheek * G(X, Y, 2.15, 4.1, .9, .6) - .12 * L.cheek * G(X, Y, 2.55, 2.75, .7, .9) - .07 * G(X, Y, 1.05, 3.9, .4, .9) + .08 * G(X, Y, 0, L.chin + .2, .8, .5) - .1 * G(X, Y, 0, 1.55, .9, .22) - .05 * G(X, Y, 3.3, 5.6, .5, 1.6);
        if (o.age) t -= o.age * (.12 * Math.exp(-Math.pow((seg(X, Y, [[.95, 3.7], [1.45, 2.9], [1.6, 2.1]])[0]) / .16, 2)) + .1 * G(X, Y, L.eyeX, L.eyeY - .72, .9, .16) + .07 * (Math.exp(-Math.pow((Y - 7.7) / .1, 2)) + Math.exp(-Math.pow((Y - 8.3) / .1, 2))) * smooth(2.6, 1.6, X) + .12 * G(X, Y, .3, 6.5, .12, .5));
      } else if (side) t += .06 * G(Z, Y, -1.6, 4.2, 1.2, .7) - .12 * G(Z, Y, -1.2, 2.6, 1.4, .8) - .05;
      c.t += t;
      const red = front ? G(X, Y, 2.2, 3.7, 1, .7) * (f ? .8 : .5) + G(X, Y, 0, 3.7, .5, .6) * .5 : 0; if (red > .42 && o.blush) c.ramp = o.blush;
      // stubble or the shadow of a beard
      if (o.beard && (front || side)) { const line = side ? 3.1 + (Z + 3) * .35 : 2.9 - .5 * G(X, 0, 0, 0, .9, 1) + (X > 2.2 ? (X - 2.2) * .9 : 0), d = smooth(line + .3, line - .5, Y) * (front && Math.hypot(X / 1.5, (Y - 2.2) / .55) < 1 ? 0 : 1); if (d > .05 && ((Math.sin(sx * 41 + Y * 73) * 43758.5) % 1 + 1) % 1 < .35 + .6 * o.beard) { if (o.beard > .6) useMat(c, o.hair, .42 + (Math.sin(sx * 97 + Y * 31) * .5) * .2, .2); else c.t -= .16 * d; } }
      for (const m of o.marks || []) { if (!(m.faces || ['north']).includes(face)) continue; const [d, a] = seg(side ? Z : sx, Y, m.pts), w = lerp(m.w, m.w2 ?? m.w, a) / 2; if (d < w) { if (m.mat) useMat(c, m.mat, m.t ?? .5, m.h ?? .1); else c.t += m.dt; } else if (m.sides && seg(-(side ? Z : sx), Y, m.pts)[0] < w) { if (m.mat) useMat(c, m.mat, m.t ?? .5, m.h ?? .1); else c.t += m.dt; } }
      if (!front) return;
      // eyes: almond, upper lid is a dark line, iris with pupil and one light
      const ex = X - L.eyeX, lid = L.eyeH * (1 - Math.pow(Math.abs(ex + .06) / L.eyeW, 2.2)), mid = L.eyeY + ex * L.tilt, up = mid + lid, lo = mid - lid * .78;
      if (o.makeup && Y > lo - .25 && Y < up + .75 && Math.abs(ex) < L.eyeW + .45) { const q = smooth(.8, 0, Y - up) * smooth(L.eyeW + .5, L.eyeW - .2, Math.abs(ex)); if (q > .4) useMat(c, o.makeup.mat, .2 + .4 * (1 - q), 0); }
      if (Math.abs(ex) < L.eyeW && lid > .04) {
        if (Y <= up && Y >= lo) { const ir = Math.hypot(ex + .04, (Y - mid) * 1.02), R = .46; if (ir < .17) useMat(c, 'pupil', .2); else if (ir < R) { useMat(c, o.iris || 'iris', .42 + .35 * (mid - Y) / R + (ir > R - .12 ? -.25 : 0)); if (o.irisGlow != null) c.e = o.irisGlow; } else useMat(c, o.white || 'eyewhite', .66 - .5 * smooth(mid, up, Y) * .6 - .12 * smooth(.5, L.eyeW, Math.abs(ex))); if (sx * 1 + .0 > 0 ? (ex > .02 && ex < .26 && Y > mid + .08 && Y < mid + .32) : (ex > -.36 && ex < -.12 && Y > mid + .08 && Y < mid + .32)) useMat(c, 'eyewhite', 1); }
        else if (Y > up && Y < up + (f ? .3 : .24)) useMat(c, 'lash', .2); else if (Y < lo && Y > lo - .2) c.t -= .12; else if (Y > up + .42 && Y < up + .62) c.t -= .1;
      } else if (f && X > L.eyeX && ex < L.eyeW + .42 && Math.abs(Y - (mid + .1 + (ex - L.eyeW) * .5)) < .14) useMat(c, 'lash', .2);
      // brows
      { const [d, a] = seg(X, Y, [[.62, L.browY - .12], [1.7, L.browY + L.browTilt], [3.05, L.browY + L.browTilt * .4 - .1]]), w = L.browW * (1 - a * .6); if (d < w * .62) useMat(c, o.hair, .34 + (1 - a) * .1 + (Math.sin(sx * 60) * .06), .3); }
      // mouth: upper lip in shade, lower lip in light
      const my = 2.16, mx = X / L.mouthW; if (mx < 1) { const curve = .1 * mx * mx, line = my + (o.smile || 0) * mx * mx * .4 - curve * .3, uh = L.lipH * (.95 - .75 * mx * mx) * (X < .22 ? .78 : 1), lh = L.lipH * 1.25 * Math.sqrt(1 - mx * mx); if (Math.abs(Y - line) < .11) { c.t -= .3; if (o.lips) useMat(c, o.lips, .14); } else if (Y > line && Y < line + uh) { if (o.lips) useMat(c, o.lips, .36); else c.t -= .12; } else if (Y < line && Y > line - lh) { if (o.lips) useMat(c, o.lips, .55 + .16 * G(X, Y, 0, line - lh * .5, .5, .16)); else c.t += .02; } } else if (mx < 1.18 && Math.abs(Y - my) < .16) c.t -= .12;
    };
    const nosePaint = ({ c, k: face, pos }) => { const X = Math.abs(pos[0] - cx) / k, Y = (pos[1] - cy) / k; if (face === 'down') { c.t -= .2; if (X > .22 && X < .62) c.t -= .3; } else if (face === 'north') c.t += .08 * smooth(.45, .1, X) - (X > .4 * lerp(1.6, 1, (Y - L.noseL) / 3) ? .06 : 0) + .05 * G(X, Y, 0, L.noseL + .45, .4, .35); else if (face !== 'up') c.t -= .07 + .08 * G(0, Y, 0, L.noseL + .3, 1, .25); if (o.blush && face === 'north' && Y < L.noseL + .9) c.ramp = o.blush; };
    const at = (x, y, z) => [cx + x * k, cy + y * k, cz + z * k], b = (n, p, q, e) => F.box('head', n, at(...p), at(...q), mat, e), no = new Set(o.skip || []);
    const W = f ? 3.3 : 3.55;
    if (!no.has('cranium')) b('cranium', [-W - .1, 4.6, -3.55], [W + .1, 10.2, 4.6], { top: [.78, .74, 0, .35], bot: [.96, .9], paint });
    b('faceplate', [-W, 2.9, -4.15], [W, 7.5, 1.6], { bot: [f ? .86 : .9, .98], top: [.96, .98, 0, .1], paint });
    b('jaw', [-W * (f ? .86 : .9), 0, -4.12], [W * (f ? .86 : .9), 3, 1.7], { bot: [L.jaw, .66, 0, -.55], paint });
    if (!f) b('browbone', [-2.75, L.browY - .35, -4.5], [2.75, L.browY + .75, -3.9], { top: [.9, .5, 0, .15], bot: [.96, .7, 0, .1], paint });
    b('nose', [-L.noseW, L.noseL, f ? -5.05 : -5.35], [L.noseW, L.eyeY + (f ? .9 : .75), -3.95], { top: [.5, .28, 0, .5], bot: [1, 1], paint: nosePaint });
    if (!no.has('ears')) for (const s of [1, -1]) b('ear' + s, [s * (W - .1), 3.9, -.9], [s * (W + .55), 6.5, .7], { rot: [0, s * 14, 0], top: [1, .9], bot: [.7, .5, 0, -.2], paint: ({ c, pos }) => { if (Math.hypot((pos[2] - cz) / k + .1, ((pos[1] - cy) / k - 5.3) * .7) < .42) c.t -= .2; } });
    return L;
  };
  // the small materials every face needs
  F.faceMaterials = (o = {}) => { F.palette(Object.assign({ eyewhite: '4a3f48 84787c b9aeaa ded6cc f6f1e6 ffffff', pupil: '08070a 120e12 1c171c', lash: '0c080a 1a1214 2a1e1e' }, o)); F.materials({ eyewhite: { ramp: 'eyewhite', rough: .3, base: .7, noise: 0 }, pupil: { ramp: 'pupil', rough: .2, base: .3, noise: 0 }, lash: { ramp: 'lash', rough: .8, base: .3, noise: 0 } }); };
})();
