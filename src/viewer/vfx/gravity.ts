/**
 * Large effects about weight: an anchor that falls out of the sky, chains, ground that comes up and goes back, everything loose rolled into one ball,
 * and a fleet of wrecks that rises and rains down. Same rules as hero.ts: pooled, driven by the effect's own age, nothing here knows about a single champion.
 */
import * as THREE from 'three/webgpu';
import type { VfxEvent } from '../../data/library';
import { Fn, abs, attribute, clamp, cos, cross, exp, float, floor, hash, instanceIndex, instancedBufferAttribute, max, mix, mx_noise_float, normalWorld, normalize, positionGeometry, positionWorld, select, sin, smoothstep, step, uniform, varying, vec3 } from '../tsl';
import { Shape, ShapePool, col, makers } from './shapes';
import { boxes, inst, many, seeded, setC, tilted, whole, type B9 } from './kit';
import { keyed, place, sat, smooth, type Ctx, type Keys, type V3 } from './util';

const inst4 = (a: THREE.InstancedBufferAttribute) => instancedBufferAttribute(a);
const D = Math.PI / 180, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
const spun = (p: any, a: any, b: any) => { const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b), q = vec3(p.x, p.y.mul(ca).sub(p.z.mul(sa)), p.y.mul(sa).add(p.z.mul(ca))); return vec3(q.x.mul(cb).add(q.z.mul(sb)), q.y, q.z.mul(cb).sub(q.x.mul(sb))); };
const ease = (x: any) => { const k = clamp(x, 0, 1); return k.mul(k).mul(float(3).sub(k.mul(2))); };
/** boxes() plus the middle of each box, so a shader can take a thing apart */
const solid = (list: B9[]) => { const g = boxes(list), p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i += 24) { const m = [0, 0, 0]; for (let j = 0; j < 24; j++) { m[0] += p.getX(i + j) / 24; m[1] += p.getY(i + j) / 24; m[2] += p.getZ(i + j) / 24; } for (let j = 0; j < 24; j++) c.set(m, (i + j) * 3); } g.setAttribute('cen', new THREE.BufferAttribute(c, 3)); return g; };
/** Noise that stays in blocks, fixed to the thing itself */
const grain = (L: any, res: number, seed: number) => { const q = floor(L.mul(res).add(.001)); return hash(q.x.mul(17).add(q.y.mul(59)).add(q.z.mul(113)).add(seed + 9000)); };

// ---------------------------------------------------------------- an anchor, one unit from crown to stock ring. part 0 iron, 1 oak, 2 brass, 3 light, 4 barnacles
const ANCHOR = (): B9[] => {
  const l: B9[] = [[0, .44, 0, .078, .84, .07, 0], [0, .44, 0, .06, .84, .084, 0], [0, .92, 0, .1, .1, .06, 0], [0, .46, 0, .11, .035, .11, 2], [0, .34, 0, .11, .035, .11, 2], [0, .4, .046, .026, .09, .012, 3], [0, .02, 0, .2, .13, .1, 0], [0, .03, 0, .12, .12, .09, 0, 0, 45]];
  const P = (q: number): [number, number] => [Math.sin(q * D) * .42, .42 - Math.cos(q * D) * .42];
  [-1, 1].forEach(k => {
    [[4, 24, .105], [22, 42, .096], [40, 59, .086], [57, 76, .076]].forEach(([a, b, w]) => { const p = P(a * k), q = P(b * k), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, L = Math.hypot(q[0] - p[0], q[1] - p[1]) + .02, r = Math.atan2(q[1] - p[1], q[0] - p[0]) / D; l.push(tilted([x, y, 0, L, w, w * .86, 0, 0, r]) as B9); });
    [[58, .22, .074, .055, .054], [65, .19, .074, .046, .062], [72, .155, .072, .034, .07], [79, .12, .07, .024, .062], [86, .085, .068, .014, .055], [92, .05, .06, .004, .05]].forEach(([a, w, h, o, d]) => { const p = P(a * k), v = [-Math.sin(a * k * D), Math.cos(a * k * D)]; l.push(tilted([p[0] + v[0] * o, p[1] + v[1] * o, 0, h, w, d, 0, 0, a * k]) as B9); });
    l.push([k * .18, .8, 0, .36, .076, .076, 1], [k * .44, .8, 0, .17, .062, .062, 1]); [.06, .19, .36, .5].forEach((x, i) => l.push([k * x, .8, 0, .026, .1 - i * .008, .1 - i * .008, 0]));
  });
  for (let i = 0; i < 10; i++) { const a = i * 36; l.push(tilted([Math.sin(a * D) * .135, 1.08 + Math.cos(a * D) * .135, 0, .094, .042, .042, 0, 0, -a]) as B9); }
  [[-.1, .03, .05], [-.06, .09, .05], [.07, .05, .055], [.14, .07, .04], [-.17, .09, .04], [.03, .15, .05], [-.03, .22, .045], [.22, .14, -.04], [-.24, .15, -.04], [.04, .11, -.05]].forEach(([x, y, z], i) => l.push([x, y, z, .034 - (i % 3) * .006, .034 - (i % 3) * .006, .03, 4]));
  return l;
};
// a link is one unit long and stands upright
const LINK: B9[] = [[-.27, 0, 0, .17, .78, .17, 0], [.27, 0, 0, .17, .78, .17, 0], [0, .42, 0, .5, .17, .17, 0], [0, -.42, 0, .5, .17, .17, 0]], PITCH = .68;
const irony = (L: any, P: any, u: any, res = 46) => { const n = grain(L, res, 1), q = mx_noise_float(floor(L.mul(res)).div(res).mul(7)).mul(.5).add(.5).add(n.sub(.5).mul(.22)), low = smoothstep(.34, .02, L.y).mul(.9); return { n, c: select(P.equal(1), u.wood.mul(n.mul(.4).add(.8)), select(P.equal(2), u.brass.mul(n.mul(.4).add(.8)), select(P.equal(4), u.salt, mix(mix(u.iron, u.rust, smoothstep(.42, .58, q)), u.salt, step(.86, n.mul(.5).add(low.mul(.62)))).mul(n.mul(.44).add(.76))))) }; };
makers.anchor = () => {
  const u = { S: uniform(1), t: uniform(0), slack: uniform(0), gone: uniform(0), ground: uniform(0), iron: col(), rust: col(), wood: col(), brass: col(), salt: col(), lamp: col(), edge: col(), heat: uniform(0) }, part = attribute('part', 'float');
  const m = new THREE.MeshStandardNodeMaterial({ roughness: .66, metalness: .25, flatShading: true }), P = whole(varying(part)), L = varying(positionGeometry), { n, c } = irony(L, P, u), hot = smoothstep(.42, 0, L.y).mul(u.heat);
  m.colorNode = c; m.maskNode = n.greaterThan(u.gone).and(positionWorld.y.greaterThan(u.ground.sub(.04))); m.emissiveNode = select(P.equal(3), u.lamp, u.lamp.mul(hot.mul(n.mul(.5).add(.3)))).add(u.edge.mul(step(n, u.gone.add(.08)).mul(step(.001, u.gone)))); m.metalnessNode = select(P.equal(1), float(0), float(.3));
  const body = new THREE.Mesh(solid(ANCHOR()), m); body.castShadow = true; body.frustumCulled = false;
  const k = new THREE.MeshStandardNodeMaterial({ roughness: .66, metalness: .3, flatShading: true }), i = float(instanceIndex), p = positionGeometry.mul(.15), q = select(i.mod(2).greaterThan(.5), vec3(p.z, p.y, p.x), p), h = i.mul(.15 * PITCH), a = i.mul(.34).add(u.t.mul(2.2)), sw = smoothstep(0, 12, i).mul(u.slack);
  k.positionNode = q.add(vec3(sin(a).mul(sw).mul(.3), h.add(1.26).sub(u.slack.mul(sin(a.mul(.5)).mul(.04))), cos(a.mul(.8)).mul(sw).mul(.24))); const Lk = varying(positionGeometry), ci = irony(Lk.mul(.3).add(vec3(0, varying(i).mul(.37), 0)), float(0), u, 40); k.colorNode = mix(u.iron, u.rust, ci.n.mul(.7)).mul(ci.n.mul(.4).add(.75)); k.maskNode = ci.n.greaterThan(u.gone);
  const chain = new THREE.Mesh(many(boxes(LINK), 44), k); chain.frustumCulled = false; const g = new THREE.Group(); g.add(body, chain); return { obj: g, u, busy: false, extra: { chain, order: 0 } };
};
/** pos (where the crown hits), size (metres from crown to stock), from (metres it falls), fall (seconds), sink (share of its size that goes into the ground), yaw, tilt [x, z] (degrees, once it stands), links, slack [[second, 0..1]], pull { at, dur, h } (out again by the chain), heat [[second, 0..1]] (the lower end glows), colors [iron, rust, oak, brass, salt], lamp, out */
export class Anchor extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'anchor', 4); const u = this.it.u, c = ev.colors ?? ['#3c3a3e', '#8a4420', '#6a543c', '#c8943c', '#d8d8cc']; setC(u.iron, c[0]); setC(u.rust, c[1]); setC(u.wood, c[2]); setC(u.brass, c[3]); setC(u.salt, c[4]); setC(u.lamp, ev.lamp ?? '#1ad684', ev.glow ?? 2); setC(u.edge, ev.edge ?? '#80ffc4', 1.6); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age, S = ev.size ?? 9, fall = ev.fall ?? .5, k = sat(a / fall), after = Math.max(0, a - fall), pl = ev.pull as { at: number; dur: number; h: number } | undefined, r = pl ? Math.max(0, (a - pl.at) / pl.dur) : 0, T = (ev.tilt ?? [0, 0]) as [number, number], jolt = Math.exp(-after * 7) * Math.sin(after * 38) * (k >= 1 ? 1 : 0);
    c.point(ev.bone, ev.pos as V3, this.o, true); const lift = r < .16 ? 0 : (ev.pull?.h ?? 30) * ((r - .16) / .84) ** 2, straight = 1 - smooth(r / .2); it.obj.visible = r < 1.02;
    it.obj.position.set(this.o.x, c.ground + (ev.from ?? 30) * (1 - k * k) - (ev.sink ?? .16) * S * smooth((k - .9) * 10) + lift, this.o.z); it.obj.scale.setScalar(S); it.obj.rotation.set((T[0] * k * straight + jolt * 2.4) * D, (ev.yaw ?? 0) * D, (T[1] * k * straight + jolt * 1.6) * D, 'YXZ');
    it.extra.chain.geometry.instanceCount = ev.links ?? 40; u.S.value = S; u.t.value = a; u.ground.value = c.ground; u.slack.value = keyed(ev.slack as Keys, a, 1) * straight; u.heat.value = keyed(ev.heat as Keys, a, 0); u.gone.value = 1.02 - this.env(0, .3) * 1.02;
  }
}

// ---------------------------------------------------------------- a chain between two points
makers.chain = () => {
  const u = { A: uniform(new THREE.Vector3()), B: uniform(new THREE.Vector3()), n: uniform(20), S: uniform(.5), sag: uniform(0), reach: uniform(1), t: uniform(0), shake: uniform(0), gone: uniform(0), iron: col(), rust: col(), lit: col() }, m = new THREE.MeshStandardNodeMaterial({ roughness: .62, metalness: .3, flatShading: true }), i = float(instanceIndex);
  const at = (x: any) => mix(u.A, u.B, x).add(vec3(sin(x.mul(19).add(u.t.mul(31))).mul(u.shake).mul(sin(x.mul(3.14159))), x.mul(float(1).sub(x)).mul(u.sag).mul(-4), cos(x.mul(23).sub(u.t.mul(37))).mul(u.shake).mul(sin(x.mul(3.14159))))), x0 = i.add(.5).div(u.n), here = at(x0), d = normalize(at(x0.add(.01)).sub(at(x0.sub(.01))).add(vec3(.0001, .0002, 0))), s = normalize(cross(d, vec3(.31, .17, .94))), f = cross(s, d), p = positionGeometry.mul(u.S), flip = i.mod(2).greaterThan(.5), X = select(flip, p.z, p.x), Z = select(flip, p.x, p.z);
  m.positionNode = here.add(s.mul(X)).add(d.mul(p.y)).add(f.mul(Z)).add(vec3(0, step(u.reach, x0).mul(-999), 0)); const L = varying(positionGeometry), id = varying(i), n = grain(L.add(vec3(0, id.mul(3.7), 0)), 9, 40); m.colorNode = mix(u.iron, u.rust, smoothstep(.3, .9, n)).mul(n.mul(.4).add(.76)); m.emissiveNode = u.lit.mul(n.mul(.5).add(.5)); m.maskNode = n.greaterThan(u.gone);
  const mesh = new THREE.Mesh(many(boxes(LINK), 90), m); mesh.frustumCulled = false; mesh.castShadow = true; return { obj: mesh, u, busy: false, extra: { order: 0 } };
};
/** From bone / pos to to / toPos. size (length of a link), sag (metres, also over time), reach [[second, 0..1]] (how much of it is there, from the first point on), shake (metres, over time), colors [iron, rust], lit with litGlow */
export class Chain extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'chain', 2); const u = this.it.u, c = ev.colors ?? ['#3c3a3e', '#8a4420']; setC(u.iron, c[0]); setC(u.rust, c[1]); setC(u.lit, ev.lit ?? '#1ad684', ev.lit ? ev.litGlow ?? .3 : 0); }
  protected step(_: number, c: Ctx) { const { ev, it } = this, u = it.u, a = this.age, S = ev.size ?? .6; if (this.first || ev.follow !== false) { c.point(ev.bone, ev.pos as V3, A, ev.flat); c.point(ev.to, ev.toPos as V3, B, ev.flat); u.A.value.copy(A); u.B.value.copy(B); const n = Math.max(2, Math.min(90, Math.round(A.distanceTo(B) / (S * PITCH)))); u.n.value = n; (it.obj as any).geometry.instanceCount = n; } u.S.value = S; u.t.value = a; u.sag.value = keyed(ev.sag as Keys, a, 0); u.reach.value = keyed(ev.reach as Keys, a, 1); u.shake.value = keyed(ev.shake as Keys, a, 0); u.gone.value = 1.02 - this.env(0, .25) * 1.02; }
}

// ---------------------------------------------------------------- the floor comes up, hangs there, and goes back
makers.uplift = () => {
  const N = 360, pa = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute, ka = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute, P = inst4(pa), K = inst4(ka), R = inst(seeded(N, 4, 61), 4); // P = x, z, delay, height; K = size x, y, z, fall delay
  const u = { t: uniform(0), lift: uniform(0), stagger: uniform(.5), drop: uniform(1e3), span: uniform(.3), ft: uniform(.4), spin: uniform(.2), tip: uniform(1), bob: uniform(.2), gone: uniform(0), ground: uniform(0), c0: col(), c1: col(), c2: col(), lit: col() }, m = new THREE.MeshStandardNodeMaterial({ roughness: .84, metalness: .02, flatShading: true });
  const l = ease(u.lift.mul(u.stagger.add(1)).sub(P.z.mul(u.stagger))), k = clamp(u.t.sub(u.drop).sub(K.w.mul(u.span)).div(u.ft), 0, 1), air = l.mul(float(1).sub(k.mul(k))), a = air.mul(R.x.sub(.5).mul(2.6).mul(u.tip)).add(u.t.mul(u.spin).mul(R.y.sub(.5)).mul(l.mul(float(1).sub(k)))).add(k.mul(R.z.sub(.5)).mul(.34)), b = R.w.mul(6.28).add(u.t.mul(u.spin).mul(R.x.sub(.4)).mul(l)), q = spun(positionGeometry.mul(vec3(K.x, K.y, K.z)), a, b);
  m.positionNode = q.add(vec3(P.x, u.ground.sub(K.y.mul(.5)).add(l.mul(K.y.mul(.55))).add(air.mul(P.w)).add(sin(u.t.mul(R.y.mul(.8).add(.9)).add(R.z.mul(9))).mul(u.bob).mul(air)), P.y));
  const L = varying(positionGeometry.mul(vec3(K.x, K.y, K.z))), id = varying(R.w), n = grain(L.add(id.mul(31)), 7, 80), under = clamp(normalWorld.y.negate(), 0, 1), base = mix(mix(u.c0, u.c1, smoothstep(.2, .8, n.mul(.5).add(id.mul(.5)))), u.c2, step(.95, id)); m.colorNode = base.mul(n.mul(.2).add(.84)); m.emissiveNode = u.lit.mul(under.mul(under).mul(.22).add(step(.985, n).mul(.9))).mul(varying(air).mul(.9).add(.1)); m.maskNode = n.greaterThan(u.gone).and(varying(l).greaterThan(.002));
  const mesh = new THREE.Mesh(many(new THREE.BoxGeometry(1, 1, 1), N), m); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true; return { obj: mesh, u, busy: false, extra: { N, pa, ka, order: 0 } };
};
/** pos, radius [inner, outer], arc with turn (degrees; 0 looks along +Z), count, size [small, large], flat (0 cubes .. 1 slabs), height [low, high], lift [[second, 0..1]], stagger, drop (second) with span and fall (seconds), wave: true (from the middle outward), tip, spin, bob, colors [dark, light, rare], lit, out */
export class Uplift extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'uplift', 4); const u = this.it.u, c = ev.colors ?? ['#3e4c4c', '#6c807a', '#55625e']; setC(u.c0, c[0]); setC(u.c1, c[1]); setC(u.c2, c[2] ?? c[1]); setC(u.lit, ev.lit ?? '#1ad684', ev.glow ?? .8); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age; if (this.first) {
      const x = it.extra, n = Math.min(x.N, ev.count ?? 120), P = x.pa.array as Float32Array, K = x.ka.array as Float32Array, [r0, r1] = (ev.radius ?? [1.5, 7]) as [number, number], [s0, s1] = (ev.size ?? [.25, 1]) as [number, number], [h0, h1] = (ev.height ?? [1, 5]) as [number, number], arc = (ev.arc ?? 360) * D, turn = (ev.turn ?? 0) * D, slab = ev.flat ?? .6; c.point(ev.bone, ev.pos as V3, this.o, true);
      for (let i = 0; i < n; i++) { const f = turn + (c.rnd() - .5) * arc, q = Math.sqrt(c.rnd()), r = r0 + (r1 - r0) * q, s = s0 + (s1 - s0) * c.rnd() ** 2.2, w = s * (1 + c.rnd() * .5), h = s * (1 - slab * .74) * (.8 + c.rnd() * .4); P.set([this.o.x + Math.sin(f) * r, this.o.z + Math.cos(f) * r, ev.wave ? q * .8 + c.rnd() * .2 : c.rnd(), h0 + (h1 - h0) * c.rnd() * (1.2 - s / s1 * .5)], i * 4); K.set([w, h, s * (.8 + c.rnd() * .5), ev.wave ? q * .8 + c.rnd() * .2 : c.rnd()], i * 4); }
      x.pa.needsUpdate = x.ka.needsUpdate = true; (it.obj as any).geometry.instanceCount = n; u.stagger.value = ev.stagger ?? .5; u.drop.value = ev.drop ?? 1e3; u.span.value = ev.span ?? .3; u.ft.value = ev.fall ?? .4; u.spin.value = ev.spin ?? .3; u.tip.value = ev.tip ?? 1; u.bob.value = ev.bob ?? .2; u.ground.value = c.ground;
    } u.t.value = a; u.lift.value = keyed(ev.lift as Keys, a, smooth(a / .5)); u.gone.value = 1.02 - this.env(0, .5) * 1.02;
  }
}

// ---------------------------------------------------------------- everything loose, in one ball. the first number of `part` says which thing a box belongs to: 1 stone, 2 plank, 3 barrel, 4 crate, 5 pew, 6 bell, 7 cannon, 8 column drum
const THINGS: B9[] = [
  [0, 0, 0, 1, .7, .84, 10], [.2, .2, .1, .6, .6, .6, 10], [0, 0, 0, .28, .1, 1.7, 21], [.02, .06, .1, .3, .04, 1.3, 21], [0, 0, 0, .74, .9, .46, 31], [0, 0, 0, .46, .9, .74, 31], [0, 0, 0, .64, .96, .64, 31], [0, .28, 0, .78, .09, .78, 33], [0, -.28, 0, .78, .09, .78, 33],
  [0, 0, 0, .84, .84, .84, 41], [0, .4, 0, .92, .12, .92, 42], [0, -.4, 0, .92, .12, .92, 42], [.42, 0, .42, .1, .8, .1, 42], [-.42, 0, .42, .1, .8, .1, 42], [.42, 0, -.42, .1, .8, .1, 42], [-.42, 0, -.42, .1, .8, .1, 42],
  [0, -.1, 0, 1.5, .09, .44, 51], [0, .24, -.22, 1.5, .7, .08, 51], [-.74, .06, 0, .1, .9, .56, 52], [.74, .06, 0, .1, .9, .56, 52], [0, .62, -.22, 1.56, .09, .14, 52],
  [0, -.3, 0, .9, .14, .9, 64], [0, -.08, 0, .7, .34, .7, 64], [0, .2, 0, .5, .28, .5, 64], [0, .4, 0, .16, .18, .16, 63], [0, 0, -.1, .34, .34, 1.3, 73], [0, 0, .5, .42, .42, .16, 73], [0, 0, -.5, .44, .44, .2, 73], [0, 0, .66, .2, .2, .04, 75], [0, 0, 0, 1, .5, .7, 80], [0, 0, 0, .7, .5, 1, 80], [0, .22, 0, 1.06, .12, 1.06, 86], [0, -.22, 0, 1.06, .12, 1.06, 86],
];
makers.clump = () => {
  const N = 300, ha = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute, sa = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute, H = inst4(ha), Z = inst4(sa), R = inst(seeded(N, 4, 87), 4), part = attribute('part', 'float'); // H = where it lay and when it goes; Z = its place in the ball (in radii) and its size
  const u = { t: uniform(0), C: uniform(new THREE.Vector3()), Rb: uniform(2), gather: uniform(1.6), fly: uniform(.5), turnA: uniform(0), turnB: uniform(0), burst: uniform(1e3), at: uniform(new THREE.Vector3()), dir: uniform(new THREE.Vector3(0, 0, 1)), force: uniform(9), ground: uniform(0), gone: uniform(0), stone: col(), stone2: col(), wood: col(), wood2: col(), iron: col(), brass: col(), lit: col(), squeeze: uniform(1) };
  const kind = whole(R.x.mul(7.999).add(.5)), mine = floor(part.div(10)).equal(kind), p = select(mine, positionGeometry.mul(Z.w), vec3(0)), t0 = H.w.mul(u.gather), k = clamp(u.t.sub(t0).div(u.fly), 0, 1), kk = k.mul(k), seat = spun(vec3(Z.x, Z.y, Z.z), u.turnA, u.turnB), home = vec3(H.x, H.y.add(u.ground), H.z), ball = u.C.add(seat.mul(u.Rb).mul(u.squeeze)), tau = max(u.t.sub(u.burst), 0), broken = step(.0001, tau);
  const way = normalize(seat.add(vec3(0, .25, 0))).mul(R.y.mul(.8).add(.5)).mul(u.force).add(u.dir.mul(u.force.mul(.5))), slow = float(1).sub(exp(tau.mul(-2.2))).div(2.2), flown = u.at.add(seat.mul(u.Rb)).add(way.mul(slow)).sub(vec3(0, tau.mul(tau).mul(9), 0)), fl = vec3(flown.x, max(flown.y, u.ground.add(Z.w.mul(.3))), flown.z), tumble = float(1).sub(kk).mul(R.z.mul(5).sub(2.5)).add(R.y.mul(6)), q0 = spun(p, tumble.add(slow.mul(R.z.mul(16).sub(8))), R.w.mul(6.28).add(tumble.mul(.5))), q = spun(q0, u.turnA.mul(kk), u.turnB.mul(kk));
  const m = new THREE.MeshStandardNodeMaterial({ roughness: .8, metalness: .06, flatShading: true }); m.positionNode = mix(mix(home, ball, kk), fl, broken).add(q);
  const pt = whole(varying(part)), c = pt.sub(floor(pt.div(10)).mul(10)), id = varying(R.w), L = varying(positionGeometry.mul(Z.w)), n = grain(L.add(id.mul(19)), 12, 120), is = (x: number) => c.equal(x), far = varying(Z.x.mul(Z.x).add(Z.y.mul(Z.y)).add(Z.z.mul(Z.z)));
  m.colorNode = select(is(0), mix(u.stone, u.stone2, id), select(is(6), u.stone2, select(is(1), mix(u.wood, u.wood2, id), select(is(2), u.wood.mul(.7), select(is(3), u.iron, select(is(4), u.brass, vec3(.01))))))).mul(n.mul(.4).add(.78)); m.emissiveNode = u.lit.mul(varying(kk).mul(float(1).sub(broken)).mul(smoothstep(.8, .1, far)).mul(.3).add(step(.985, n).mul(.6))); m.metalnessNode = select(is(4), float(.5), float(.04));
  m.maskNode = n.greaterThan(u.gone).and(varying(u.t.sub(t0).add(R.z.mul(.2).add(.1))).greaterThan(0)).and(positionWorld.y.greaterThan(u.ground.sub(.05)));
  const mesh = new THREE.Mesh(many(boxes(THINGS), N), m); mesh.frustumCulled = false; mesh.castShadow = true; return { obj: mesh, u, busy: false, extra: { N, ha, sa, order: 0 } };
};
/** path with pathIn and pathDur (the middle of the ball), or bone / pos; radius (of the finished ball), from [inner, outer] (where things lie before), count, size [small, large], gather (seconds from first to last), fly (seconds each of them falls), turn (turns a second), burst (second) with force and throw [x, y, z], squeeze [[second, factor]], colors [stone, light stone, oak, light oak, iron, brass], lit, out */
export class Clump extends Shape {
  private ang = 0;
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'clump', 5); const u = this.it.u, c = ev.colors ?? ['#52605e', '#94a8a0', '#503a28', '#8a6a48', '#34343c', '#c8943c']; setC(u.stone, c[0]); setC(u.stone2, c[1]); setC(u.wood, c[2]); setC(u.wood2, c[3]); setC(u.iron, c[4]); setC(u.brass, c[5]); setC(u.lit, ev.lit ?? '#1ad684', ev.glow ?? 1.2); this.ang = 0; }
  protected step(dt: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age; if (this.first) {
      const x = it.extra, n = Math.min(x.N, ev.count ?? 200), H = x.ha.array as Float32Array, S = x.sa.array as Float32Array, [r0, r1] = (ev.from ?? [4, 15]) as [number, number], [s0, s1] = (ev.size ?? [.3, .9]) as [number, number]; c.point(undefined, ev.around as V3, this.o, true);
      for (let i = 0; i < n; i++) { const f = c.rnd() * 6.2832, r = r0 + (r1 - r0) * Math.sqrt(c.rnd()), g = (i + .5) / n, y = 1 - 2 * ((i * .7548777) % 1), th = 6.2831853 * ((i * .5698403) % 1), q = Math.sqrt(1 - y * y), rr = Math.cbrt(g) * .96, s = s0 + (s1 - s0) * c.rnd(); H.set([this.o.x + Math.sin(f) * r, .1 + c.rnd() * .3, this.o.z + Math.cos(f) * r, sat(g + (c.rnd() - .5) * .08)], i * 4); S.set([Math.cos(th) * q * rr, y * rr, Math.sin(th) * q * rr, s], i * 4); }
      x.ha.needsUpdate = x.sa.needsUpdate = true; (it.obj as any).geometry.instanceCount = n; u.Rb.value = ev.radius ?? 2.4; u.gather.value = ev.gather ?? 1.6; u.fly.value = ev.fly ?? .5; u.burst.value = ev.burst ?? 1e3; u.force.value = ev.force ?? 9; u.ground.value = c.ground; u.dir.value.set(...((ev.throw ?? [0, 0, 1]) as V3));
    }
    if (a < (ev.burst ?? 1e3)) { place({ ...ev, dur: undefined, flat: ev.flat ?? true }, a, c, this.o); u.C.value.copy(this.o); u.at.value.copy(this.o); this.ang += dt * keyed(ev.turn as Keys, a, .12) * 6.2832; } u.t.value = a; u.turnA.value = this.ang; u.turnB.value = this.ang * .37; u.squeeze.value = keyed(ev.squeeze as Keys, a, 1); u.gone.value = 1.02 - this.env(0, .6) * 1.02;
  }
}

// ---------------------------------------------------------------- wrecks. one unit from stern to bow, looking along +Z. part 0 hull, 1 deck, 2 mast, 3 sail, 4 window, 5 growth, 6 stone (it was a cathedral), 7 gold
const WRECK = (): B9[] => {
  const l: B9[] = [], w = [.19, .25, .28, .28, .25, .19, .1], y = [.07, .03, 0, 0, .015, .045, .09]; w.forEach((v, i) => { const z = -.42 + i * .13; l.push([0, y[i] + .05, z, v * .62, .12, .128, 5], [0, .165, z, v, .12, .128, 0], [0, .232, z, v + .02, .026, .13, 1]); if (i > 1 && i % 2) l.push([v / 2 + .004, .17, z, .014, .2, .03, 1], [-v / 2 - .004, .17, z, .014, .2, .03, 1]); });
  l.push([0, .3, -.4, .2, .13, .17, 0], [0, .375, -.4, .23, .024, .2, 1], [0, .3, -.49, .15, .07, .014, 4], [.102, .3, -.4, .012, .06, .1, 4], [-.102, .3, -.4, .012, .06, .1, 4], [0, .44, -.38, .11, .12, .1, 6], [0, .53, -.38, .08, .08, .07, 6], [0, .6, -.38, .045, .08, .04, 6], [0, .66, -.38, .012, .07, .012, 7], [0, .675, -.38, .04, .012, .012, 7], [0, .45, -.325, .05, .06, .01, 4]);
  l.push([0, .47, -.08, .034, .5, .034, 2], [0, .56, -.06, .42, .022, .022, 2, 0, 0], [0, .7, -.08, .022, .12, .022, 2], [-.1, .45, -.05, .17, .2, .01, 3], [.12, .49, -.05, .14, .13, .01, 3], [0, .36, .2, .03, .3, .03, 2], [.04, .47, .215, .3, .02, .02, 2], [.1, .4, .225, .13, .15, .01, 3], [0, .29, .52, .024, .024, .24, 2], [0, .2, .47, .04, .1, .06, 7]);
  return l;
};
makers.fleet = () => {
  const N = 36, ha = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute, ta = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute, sa = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute, H = inst4(ha), T = inst4(ta), Z = inst4(sa), R = inst(seeded(N, 4, 133), 4), part = attribute('part', 'float'), cen = attribute('cen', 'vec3'); // H = x, height, z, direction; T = where it lands x, z, when, when it starts to rise; Z = size, nose down, -, -
  const u = { t: uniform(0), rise: uniform(1.6), g: uniform(70), ground: uniform(0), gone: uniform(0), hull: col(), deck: col(), sail: col(), moss: col(), stone: col(), gold: col(), win: col(), edge: col(), haze: col(), fogK: uniform(.3), sway: uniform(1), fade: uniform(.8) };
  const k = ease(u.t.sub(T.w).div(u.rise)), drop = H.y.sub(Z.x.mul(.1)), tc = drop.mul(2).div(u.g).sqrt(), tau = max(u.t.sub(T.z.sub(tc)), 0), ff = clamp(tau.div(tc), 0, 1), hit = max(u.t.sub(T.z), 0), h = H.y.mul(k).sub(Z.x.mul(.8).mul(float(1).sub(k))).sub(drop.mul(ff).mul(ff)), slow = float(1).sub(exp(hit.mul(-3.4))).div(3.4);
  const box = hash(floor(cen.x.mul(40).add(50)).mul(71).add(floor(cen.y.mul(40)).mul(13)).add(floor(cen.z.mul(40).add(50)).mul(37)).add(floor(R.x.mul(91)))), v = vec3(cen.x.mul(9).add(box.sub(.5).mul(3)), cen.y.mul(6).add(box.mul(6)).add(2), cen.z.mul(6).add(box.mul(7).fract().sub(.5).mul(3))), rel = positionGeometry.sub(cen), tum = hit.mul(box.mul(9).sub(4.5)).mul(exp(hit.mul(-1.2)));
  const body = cen.add(spun(rel, tum, tum.mul(.7))).mul(Z.x), sw = k.mul(float(1).sub(ff)).mul(u.sway), pitch = Z.y.mul(ff).add(sin(u.t.mul(.5).add(R.x.mul(9))).mul(.13).mul(sw)).add(float(1).sub(k).mul(-.5)), roll = R.y.sub(.5).mul(.9).mul(k).add(sin(u.t.mul(.4).add(R.z.mul(7))).mul(.16).mul(sw)), yaw = H.w.add(u.t.mul(R.z.sub(.5)).mul(.12).mul(sw));
  const c1 = vec3(body.x.mul(cos(roll)).sub(body.y.mul(sin(roll))), body.x.mul(sin(roll)).add(body.y.mul(cos(roll))), body.z), c2 = spun(c1, pitch, yaw), blast = spun(v, float(0), yaw).mul(Z.x.mul(.34)).mul(slow).mul(step(.0001, hit)), y = h.add(c2.y).add(blast.y).sub(hit.mul(hit).mul(13)), low = u.ground.add(box.mul(.25));
  const m = new THREE.MeshStandardNodeMaterial({ roughness: .84, metalness: .03, flatShading: true }); m.positionNode = vec3(mix(H.x, T.x, ff).add(c2.x).add(blast.x), select(hit.greaterThan(0), max(y.add(u.ground), low), y.add(u.ground)), mix(H.z, T.y, ff).add(c2.z).add(blast.z));
  const P = whole(varying(part)), id = varying(R.w), L = varying(positionGeometry.mul(Z.x)), n = grain(L.add(id.mul(23)), 3.4, 160), is = (x: number) => P.equal(x), rag = mx_noise_float(floor(L.mul(4)).mul(.34).add(id.mul(50))).add(n.sub(.5).mul(.3)), cut = max(u.gone, smoothstep(.1, u.fade, varying(hit)).mul(1.02)), far = smoothstep(14, 46, varying(Fn(() => abs(H.z).add(abs(H.x).mul(.5)))())), plank = step(.82, L.y.mul(3.2).fract()).mul(.3);
  const base = select(is(0), u.hull.mul(float(1).sub(plank)), select(is(1).or(is(2)), u.deck, select(is(3), u.sail, select(is(5), mix(u.hull, u.moss, step(.1, rag)), select(is(6), u.stone, select(is(7), u.gold, vec3(0))))))).mul(n.mul(.42).add(.76)).mul(id.mul(.3).add(.85)); m.colorNode = mix(base, u.haze, far.mul(u.fogK)); m.emissiveNode = select(is(4), u.win, u.haze.mul(far.mul(u.fogK).mul(.5))).add(u.edge.mul(step(n, cut.add(.1)).mul(step(.02, cut)))); m.maskNode = n.greaterThan(cut).and(positionWorld.y.greaterThan(u.ground.sub(.05))).and(is(3).not().or(rag.greaterThan(-.12)));
  const mesh = new THREE.Mesh(many(solid(WRECK()), N), m); mesh.frustumCulled = false; mesh.castShadow = true; return { obj: mesh, u, busy: false, extra: { N, ha, ta, sa, order: 0 } };
};
/** ships: list of [x, height, z, size, direction in degrees, second it lands, landing x, landing z]; or count with radius [inner, outer], height [low, high], size [small, large] and rain [first, last second] for the ones in the background. rise (seconds), delay (seconds from first to last rising), g (how hard they fall), sway, colors [hull, deck, sail, growth, stone, gold], window, haze with hazeAmount, edge, out */
export class Fleet extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'fleet', 8); const u = this.it.u, c = ev.colors ?? ['#3a2c22', '#7a6248', '#c8bfa4', '#3c6a5c', '#8ea29a', '#d8a848']; setC(u.hull, c[0]); setC(u.deck, c[1]); setC(u.sail, c[2]); setC(u.moss, c[3]); setC(u.stone, c[4]); setC(u.gold, c[5]); setC(u.win, ev.window ?? '#ffc060', ev.glow ?? 1.8); setC(u.edge, ev.edge ?? '#80ffc4', 1.2); setC(u.haze, ev.haze ?? '#3c8f98'); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age; if (this.first) {
      const x = it.extra, H = x.ha.array as Float32Array, T = x.ta.array as Float32Array, S = x.sa.array as Float32Array, [q0, q1] = (ev.rain ?? [3, 5]) as [number, number], dl = ev.delay ?? 1, list = (ev.ships ?? []) as number[][]; let n = 0;
      for (const s of list) { H.set([s[0], s[1], s[2], s[4] * D], n * 4); T.set([s[6] ?? s[0], s[7] ?? s[2], s[5], n / Math.max(1, list.length) * dl * .7], n * 4); S.set([s[3], (.5 + c.rnd() * .5) * (c.rnd() > .5 ? 1 : .6), 0, 0], n++ * 4); }
      const [r0, r1] = (ev.radius ?? [16, 40]) as [number, number], [h0, h1] = (ev.height ?? [6, 24]) as [number, number], [s0, s1] = (ev.size ?? [6, 11]) as [number, number], arc = (ev.arc ?? 360) * D, turn = (ev.turn ?? 0) * D; for (let i = 0; i < (ev.count ?? 0) && n < x.N; i++) { const f = turn + ((i + c.rnd() * .7) / ev.count - .5) * arc, r = r0 + (r1 - r0) * ((i * .618) % 1), px = Math.sin(f) * r, pz = Math.cos(f) * r; H.set([px, h0 + (h1 - h0) * c.rnd(), pz, c.rnd() * 6.28], n * 4); T.set([px, pz, q0 + (q1 - q0) * c.rnd(), c.rnd() * dl], n * 4); S.set([s0 + (s1 - s0) * c.rnd(), .3 + c.rnd() * .8, 0, 0], n++ * 4); }
      x.ha.needsUpdate = x.ta.needsUpdate = x.sa.needsUpdate = true; (it.obj as any).geometry.instanceCount = n; u.rise.value = ev.rise ?? 1.8; u.g.value = ev.g ?? 70; u.ground.value = c.ground; u.sway.value = ev.sway ?? 1; u.fogK.value = ev.hazeAmount ?? .5; u.fade.value = ev.fade ?? .8;
    } u.t.value = a; u.gone.value = 1.02 - this.env(0, .5) * 1.02;
  }
}

// ---------------------------------------------------------------- where somebody heavy stands
makers.dent = () => {
  const list: number[] = [], rings: [number, number][] = [[.34, 7], [.58, 12], [.82, 17]]; rings.forEach(([r, n], j) => { for (let i = 0; i < n; i++) list.push(r, (i + (j % 2) * .5) / n * 6.28318, 6.28318 / n * r, j); }); const N = list.length / 4, I = inst(new Float32Array(list), 4), R = inst(seeded(N, 4, 171), 4);
  const u = { R: uniform(2), h: uniform(.3), t: uniform(0), ground: uniform(0), C: uniform(new THREE.Vector3()), gone: uniform(0), c0: col(), c1: col(), lit: col() }, m = new THREE.MeshStandardNodeMaterial({ roughness: .86, metalness: .02, flatShading: true }), up = I.x.mul(I.x), tilt = select(I.w.equal(2), float(.24), float(-.34)).mul(u.h.mul(2.4)).add(R.x.sub(.5).mul(.16)), g = positionGeometry.mul(vec3(I.z.mul(.9), .12, .215)).mul(vec3(u.R, 1, u.R)), a = spun(g, tilt.negate(), float(0)), p = a.add(vec3(0, 0, I.x.mul(u.R))), c = cos(I.y), s = sin(I.y);
  m.positionNode = vec3(p.x.mul(c).add(p.z.mul(s)), p.y.add(up.mul(u.h)).add(R.y.sub(.5).mul(.05)).sub(.055), p.z.mul(c).sub(p.x.mul(s))).add(u.C); const L = varying(g), id = varying(R.w), n = grain(L.add(id.mul(13)), 13, 210); m.colorNode = mix(u.c0, u.c1, id).mul(n.mul(.34).add(.8)); m.emissiveNode = u.lit.mul(clamp(normalWorld.y.sub(.5).negate(), 0, 1)).mul(.35); m.maskNode = n.greaterThan(u.gone);
  const tiles = new THREE.Mesh(many(new THREE.BoxGeometry(1, 1, 1), N), m); tiles.frustumCulled = false; tiles.receiveShadow = true; tiles.castShadow = true;
  const d = new THREE.CircleGeometry(1, 40); d.rotateX(-Math.PI / 2); const f = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); f.positionNode = positionGeometry.mul(vec3(u.R.mul(.94), 1, u.R.mul(.94))).add(u.C).add(vec3(0, .012, 0)); const q = varying(positionGeometry), r = q.length(), w = mx_noise_float(vec3(q.x.mul(5), q.z.mul(5), u.t.mul(.5))).mul(.4).add(.8); f.colorNode = u.lit.mul(w).mul(smoothstep(1, .55, r)).mul(float(1).sub(u.gone)); f.opacityNode = float(1);
  const glow = new THREE.Mesh(d, f); glow.frustumCulled = false; const o = new THREE.Group(); o.add(tiles, glow); return { obj: o, u, busy: false, extra: { order: 2 } };
};
/** Floor slabs pressed down around bone / pos (height is the ground's). radius, depth [[second, metres the rim stands up]], pulse, colors [dark, light], lit with glow, follow */
export class Dent extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'dent', 4); const u = this.it.u, c = ev.colors ?? ['#4c5c5a', '#869c96']; setC(u.c0, c[0]); setC(u.c1, c[1]); }
  protected step(_: number, c: Ctx) { const { ev, it } = this, u = it.u, a = this.age; if (this.first || ev.follow) { c.point(ev.bone, ev.pos as V3, C, true); C.y = c.ground; u.C.value.copy(C); } u.t.value = a; u.R.value = ev.radius ?? 2; u.h.value = keyed(ev.depth as Keys, a, .3); setC(u.lit, ev.lit ?? '#1ad684', (ev.glow ?? .8) * (1 + Math.sin(a * 2.2) * (ev.pulse ?? .2))); u.gone.value = 1.02 - this.env(.1, .4) * 1.02; }
}
