/**
 * Large effects around the turning sky (firmament.ts): stars and stones that circle a pole and draw trails, star pictures that move and bite, tears
 * in the air with the sky behind them, a dome of night, a breath made of stars, and lances that fall out of the sky.
 * Same rules as hero.ts: one pixel grid, pooled, driven by the effect's own age, and nothing here knows about a single champion.
 */
import * as THREE from 'three/webgpu';
import type { VfxEvent } from '../../data/library';
import { Fn, abs, asin, atan, attribute, cameraPosition, clamp, cos, cross, dFdx, dFdy, dot, exp, float, floor, fract, hash, instancedBufferAttribute, length, max, min, mix, mx_noise_float, normalWorld, normalize, positionGeometry, positionLocal, positionWorld, select, sin, smoothstep, step, uniform, varying, vec2, vec3, vec4 } from '../tsl';
import { heaven, heavenColors, type HeavenDef } from '../firmament';
import { CELL, Shape, ShapePool, TAU, additive, col, makers, mat } from './shapes';
import { boxes, inst, many, seeded, setC, whole, type B9 } from './kit';
import { inCubic, keyed, outCubic, outExpo, place, sat, smooth, type Ctx, type Keys, type V3 } from './util';

const D = Math.PI / 180, UPV = new THREE.Vector3(0, 1, 0), Va = new THREE.Vector3(), Vb = new THREE.Vector3(), Qa = new THREE.Quaternion(), Eu = new THREE.Euler();
/** A voxel star: three crossed bars around a core */
const STAR = (): B9[] => [[0, 0, 0, 1, .24, .24, 0], [0, 0, 0, .24, 1, .24, 0], [0, 0, 0, .24, .24, 1, 0], [0, 0, 0, .5, .5, .5, 1]];
const dyn = (n: number, k: number) => new THREE.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
const skyU = () => heavenColors() as Record<string, any>, setSky = (h: Record<string, any>, d: HeavenDef = {}) => { const n = heavenColors({ deep: '#0a0e30', arm: '#4a38b0', core: '#e08ad0', ...d }) as any; for (const k in h) if (h[k].value?.copy) h[k].value.copy(n[k].value); else h[k].value = n[k].value; };
const through = (h: any, tint: any = vec3(1)) => heaven(normalize(positionWorld.sub(cameraPosition)), positionWorld.mul(.02), h.deep, h.arm, h.core, h.star, tint).mul(h.gain);
const free = (...m: THREE.Mesh[]) => m.forEach(x => { x.frustumCulled = false; });

// ---------------------------------------------------------------- stars and stones that go round
makers['orbit-star'] = () => {
  const N = 48, SEG = 56, A = new Float32Array(N * SEG * 4), B = new Float32Array(N * SEG * 2), q = seeded(N, 4, 53), Hd = new Float32Array(N * 4), He = new Float32Array(N);
  for (let i = 0; i < N; i++) { Hd.set([i, q[i * 4], q[i * 4 + 1], q[i * 4 + 2]], i * 4); He[i] = q[i * 4 + 3]; for (let j = 0; j < SEG; j++) { A.set([(j + .5) / SEG, i, q[i * 4], q[i * 4 + 1]], (i * SEG + j) * 4); B.set([q[i * 4 + 2], q[i * 4 + 3]], (i * SEG + j) * 2); } }
  const u = { a: uniform(1), c: col(), mid: col(), hot: col(), r: uniform(new THREE.Vector2(2, 6)), h: uniform(new THREE.Vector2(0, 4)), turn: uniform(0), trail: uniform(.1), size: uniform(.2), width: uniform(.06), n: uniform(20), grow: uniform(1), t: uniform(0) };
  const I = inst(A, 4), J = inst(B, 2), G = inst(Hd, 4), g4 = inst(He, 1), rad = (id: any, a: any) => mix(u.r.x, u.r.y, clamp(id.add(a.mul(.9)).div(max(u.n, 1)), 0, 1)).mul(u.grow), high = (b: any) => mix(u.h.x, u.h.y, b), at = (an: any, r: any, y: any) => vec3(cos(an).mul(r), y, sin(an).mul(r));
  const m = mat(additive), len = u.trail.mul(J.y.mul(.6).add(.7)).min(1), s = I.x, an = J.x.mul(TAU).add(u.turn.mul(TAU)).sub(s.mul(len).mul(TAU)), r = rad(I.y, I.z), p = positionGeometry, w = u.width.mul(J.y.mul(.6).add(.7)).mul(float(1).sub(s.mul(.6))).mul(step(I.y, u.n.sub(.5)));
  m.positionNode = at(an, r, high(I.w)).add(vec3(cos(an), 0, sin(an)).mul(p.x.mul(w))).add(vec3(0, p.y.mul(w), 0)).add(vec3(sin(an).negate(), 0, cos(an)).mul(p.z.mul(r.mul(TAU).mul(len).div(SEG)).mul(1.04)).mul(step(.0001, w)));
  const vs = varying(s), vi = varying(J.y); m.colorNode = mix(mix(u.hot, u.mid, smoothstep(0, .22, vs)), u.c, smoothstep(.2, .8, vs)).mul(float(1).sub(vs)).mul(float(1).sub(vs).mul(.5).add(.5)).mul(vi.mul(.6).add(.6)).mul(u.a);
  const mh = new THREE.MeshBasicNodeMaterial({ fog: false }), ah = G.w.mul(TAU).add(u.turn.mul(TAU)), rh = rad(G.x, G.y), tw = sin(u.t.mul(g4.mul(5).add(2)).add(G.x.mul(3))).mul(.16).add(.9);
  mh.positionNode = positionGeometry.mul(u.size).mul(g4.mul(.7).add(.6)).mul(tw).mul(u.a).mul(step(G.x, u.n.sub(.5))).add(at(ah, rh, high(G.z))); mh.colorNode = mix(u.mid, u.hot, varying(attribute('part', 'float')).mul(.6).add(.4));
  const g = new THREE.Group(), t = new THREE.Mesh(many(new THREE.BoxGeometry(1, 1, 1), N * SEG), m), h = new THREE.Mesh(many(boxes(STAR()), N), mh); free(t, h); t.renderOrder = 4; g.add(t, h); return { obj: g, u, busy: false };
};
makers['orbit-stone'] = () => {
  const N = 40, u = { r: uniform(new THREE.Vector2(6, 10)), h: uniform(new THREE.Vector2(1, 5)), turn: uniform(0), size: uniform(.6), n: uniform(14), rise: uniform(1), c: col(), c2: col(), lit: col(), t: uniform(0), drop: uniform(0) }, I = inst(seeded(N, 4, 91), 4), ids = new Float32Array(N); for (let i = 0; i < N; i++) ids[i] = i; const id = inst(ids, 1);
  const m = new THREE.MeshStandardNodeMaterial({ roughness: .88, metalness: 0, flatShading: true }), k = id.add(I.x.mul(.8)).div(max(u.n, 1)), an = I.z.mul(.5).add(id.mul(.618)).mul(TAU).add(u.turn.mul(TAU).mul(I.y.mul(.6).add(.7))), rad = mix(u.r.x, u.r.y, fract(k.mul(3.7))), up = smoothstep(0, 1, clamp(u.rise.mul(1.7).sub(I.w.mul(.7)), 0, 1)), sz = u.size.mul(I.w.mul(I.w).mul(1.5).add(.35)).mul(step(id, u.n.sub(.5))).mul(smoothstep(0, .12, up));
  const a = u.t.mul(I.x.sub(.5).mul(.7)).add(I.y.mul(40)), b = I.z.sub(.5).mul(2.4).add(u.t.mul(I.w.sub(.5).mul(.4))), turnY = (v: any) => vec3(v.x.mul(cos(a)).add(v.z.mul(sin(a))), v.y, v.z.mul(cos(a)).sub(v.x.mul(sin(a)))), turnX = (v: any) => vec3(v.x, v.y.mul(cos(b)).sub(v.z.mul(sin(b))), v.y.mul(sin(b)).add(v.z.mul(cos(b))));
  m.positionNode = turnY(turnX(positionGeometry.mul(vec3(1, I.x.mul(.7).add(.6), I.z.mul(.5).add(.7))))).mul(sz).add(vec3(cos(an).mul(rad), mix(sz.mul(-1), mix(u.h.x, u.h.y, I.y).add(sin(u.t.mul(.7).add(id)).mul(.12)), up).sub(u.drop.mul(u.drop).mul(9).mul(I.x.mul(.5).add(.7))), sin(an).mul(rad)));
  const g = floor(varying(positionGeometry).mul(varying(sz)).mul(13)), n = hash(g.x.mul(17).add(g.y.mul(59)).add(g.z.mul(113)).add(varying(id).mul(31)).add(9000)), vp = whole(varying(attribute('part', 'float'))); m.colorNode = mix(u.c, u.c2, n.mul(.8)).mul(select(vp.equal(1), float(1.2), float(1))); m.emissiveNode = u.lit.mul(step(.988, n));
  const mesh = new THREE.Mesh(many(boxes([[0, 0, 0, 1, .7, .8, 0], [.2, .2, .1, .62, .56, .7, 1, 24], [-.3, -.12, -.1, .6, .5, .56, 0, -18]]), N), m); free(mesh); mesh.receiveShadow = true; return { obj: mesh, u, busy: false, extra: { order: 0 } };
};
/** kind 'star' (with trails) or 'stone'. count, r [inner, outer], height [low, high], up (axis), spin (turns a second) or turn [[s, turns]], trail (share of a circle, also over time), size, width, grow [[s, 0..1]] scales the circles, rise [[s, 0..1]] stones out of the ground, drop [[s, 0..1]], colors */
export class Orbit extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, ev.kind === 'stone' ? 'orbit-stone' : 'orbit-star', 3); const u = this.it.u, g = ev.glow ?? 1.5; if (ev.kind === 'stone') { const c = ev.colors ?? ['#8f93b4', '#5a5a80', '#cfe0ff']; setC(u.c, c[0]); setC(u.c2, c[1]); setC(u.lit, c[2], ev.glow ?? 1); } else { const c = ev.colors ?? ['#3a3ad0', '#9aa8ff', '#ffffff']; setC(u.c, c[0], g); setC(u.mid, c[1], g); setC(u.hot, c[2], g * 1.3); } }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age, e = this.env(.4, .5), r = ev.r ?? [2, 6], h = ev.height ?? [0, 4]; place(ev, a, c, this.o); it.obj.position.copy(this.o); it.obj.quaternion.setFromUnitVectors(UPV, Va.set(...((ev.up ?? [0, 1, 0]) as V3)).normalize());
    u.r.value.set(r[0], r[1]); u.h.value.set(h[0], h[1]); u.n.value = ev.count ?? 16; u.t.value = a; u.turn.value = ev.turn ? keyed(ev.turn as Keys, a, 0) : a * (ev.spin ?? .04);
    if (ev.kind === 'stone') { u.size.value = (ev.size ?? .7) * (ev.while ? 1 : e); u.rise.value = keyed(ev.rise as Keys, a, ev.while ? 1 : sat(a / 1.2)); u.drop.value = keyed(ev.drop as Keys, a, 0); return; }
    u.size.value = ev.size ?? .26; u.width.value = ev.width ?? .07; u.trail.value = Math.max(.002, keyed(ev.trail as Keys, a, .12)); u.grow.value = keyed(ev.grow as Keys, a, 1); u.a.value = e;
  }
}

// ---------------------------------------------------------------- star pictures
const NS = 64, NE = 110, NF = 110;
makers.constellation = () => {
  const P = dyn(NS, 4), A = dyn(NE, 4), B = dyn(NE, 4), u = { a: uniform(1), c: col(), mid: col(), hot: col(), t: uniform(0), fill: uniform(0), sky: skyU() };
  const ms = new THREE.MeshBasicNodeMaterial({ fog: false }), Pn = instancedBufferAttribute(P); ms.positionNode = positionGeometry.mul(Pn.w).add(Pn.xyz); ms.colorNode = mix(u.mid, u.hot, varying(attribute('part', 'float')).mul(.7).add(.3)).mul(u.a);
  const ml = mat(additive), a = instancedBufferAttribute(A), b = instancedBufferAttribute(B), d = b.xyz.sub(a.xyz), L = length(d), dir = d.div(max(L, .0001)), side = normalize(cross(dir, vec3(.013, 1, .021))), p = positionGeometry; ml.positionNode = a.xyz.add(d.mul(p.z)).add(side.mul(p.x).add(cross(side, dir).mul(p.y)).mul(a.w));
  const al = varying(p.z.mul(L)), li = varying(b.w), cell = floor(al.div(.16)), run = step(.86, fract(al.mul(.3).sub(u.t.mul(1.4)))), n = hash(cell.add(floor(li.mul(97)).mul(13)).add(500)); ml.colorNode = mix(u.c, u.hot, run.mul(.8).add(n.mul(.2))).mul(n.mul(.5).add(.7)).mul(li.min(1)).mul(u.a);
  const gf = new THREE.BufferGeometry(), F = new THREE.BufferAttribute(new Float32Array(NF * 9), 3).setUsage(THREE.DynamicDrawUsage) as THREE.BufferAttribute; gf.setAttribute('position', F); const mf = new THREE.MeshBasicNodeMaterial({ fog: false, side: THREE.DoubleSide }), hx = floor(positionWorld.mul(7)); // the body between the lines is a piece of the sky
  const nn = hash(hx.x.mul(17).add(hx.y.mul(59)).add(hx.z.mul(113)).add(9000)); mf.maskNode = nn.lessThan(u.fill); const face = normalize(cross(dFdx(positionWorld), dFdy(positionWorld))), lit = abs(dot(face, normalize(vec3(-.45, .8, .35)))); /* flat light, so the shape can be read */ mf.colorNode = through(u.sky).mul(lit.mul(.9).add(.35)).add(u.sky.arm.mul(floor(lit.mul(5)).div(5)).mul(.55)).add(u.mid.mul(step(u.fill.sub(nn), .1)).mul(step(u.fill, .97)).mul(.7));
  const g = new THREE.Group(), bx = new THREE.BoxGeometry(1, 1, 1); bx.translate(0, 0, .5); const s = new THREE.Mesh(many(boxes(STAR()), NS), ms), l = new THREE.Mesh(many(bx, NE), ml), f = new THREE.Mesh(gf, mf); free(s, l, f); l.renderOrder = 5; g.add(f, l, s); return { obj: g, u, busy: false, extra: { P, A, B, F, order: 3, s, l, f } };
};
type Pose = { at: number; pos: V3; yaw?: number; pitch?: number; roll?: number; scale?: number; dur?: number; ease?: string };
/**
 * nodes: [x, y, z, part, size] in the picture's own metres (+Z forward). part: 0 head, 1 lower jaw, 3 follows behind and sways. edges and faces: node numbers; faces are filled with the sky (`fill` [[s, 0..1]]).
 * moves: [{ at, pos, yaw, pitch, scale, dur, ease }] one place after the other. jaw: [[s, degrees]] opens around `hinge` [y, z]. draw: seconds to draw it.
 * pins: [[x, y, z, second], ...] stars set one by one before the picture exists, pinEdges between them; at `gather` (seconds) they and all others move into the picture within gatherDur
 */
export class Constellation extends Shape {
  private q = new Float32Array(NS * 4);
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'constellation', 4); const u = this.it.u, g = ev.glow ?? 1.6, c = ev.colors ?? ['#6a7cff', '#c4ccff', '#ffffff']; setC(u.c, c[0], g); setC(u.mid, c[1], g); setC(u.hot, c[2], g * 1.4); setSky(u.sky, ev.sky); }
  protected step(_: number, c: Ctx) {
    const { ev, it, q } = this, u = it.u, { P, A, B, F, s, l, f } = it.extra, a = this.age, N = ev.nodes as [number, number, number, number?, number?][], E = ev.edges as [number, number][], T = (ev.faces ?? []) as V3[], pins = (ev.pins ?? []) as [number, number, number, number][], G = ev.gather ?? 0, gd = ev.gatherDur ?? .5, M = ev.moves as Pose[] | undefined;
    const pos = Va.set(0, 0, 0); let yaw = 0, pitch = 0, roll = 0, sc = 1; if (M) M.forEach((m, i) => { const t = a - m.at; if (i && t <= 0) return; let k = i ? sat(t / (m.dur ?? .5)) : 1; k = m.ease === 'in' ? inCubic(k) : m.ease === 'out' ? outCubic(k) : m.ease === 'expo' ? outExpo(k) : smooth(k); pos.lerp(Vb.set(...m.pos), k); yaw += ((m.yaw ?? 0) - yaw) * k; pitch += ((m.pitch ?? 0) - pitch) * k; roll += ((m.roll ?? 0) - roll) * k; sc += ((m.scale ?? 1) - sc) * k; }); else place(ev, a, c, pos);
    if (ev.shift) { const h = ev.bone ? c.point(ev.bone, undefined, Vb) : Vb.set(0, 0, 0); pos.add(h); } Qa.setFromEuler(Eu.set(pitch * D, yaw * D, roll * D, 'YXZ')); const jaw = keyed(ev.jaw as Keys, a, 0) * D, hy = ev.hinge?.[0] ?? 0, hz = ev.hinge?.[1] ?? 0, sway = ev.sway ?? .35, e = this.env(.15, .4), size = ev.size ?? .4, drawn = ev.draw ? a / ev.draw : 9;
    for (let i = 0; i < NS; i++) {
      if (i >= N.length) { P.setXYZW(i, 0, -99, 0, 0); continue; } const n = N[i], part = n[3] ?? 0; let [x, y, z] = n;
      if (part === 1 || part === 0) { const w = part ? jaw * .72 : -jaw * .28, cy = Math.cos(w), sy = Math.sin(w), dy = y - hy, dz = z - hz; y = hy + dy * cy - dz * sy; z = hz + dz * cy + dy * sy; } if (part === 3) { x += Math.sin(a * 3.2 + z * .5) * sway * Math.min(3, -z * .25); y += Math.cos(a * 2.6 + z * .42) * sway * .7 * Math.min(3, -z * .25); }
      Vb.set(x * sc, y * sc, z * sc).applyQuaternion(Qa).add(pos); let vis = pins.length ? 0 : sat(drawn * 1.3 - i / N.length * .3);
      if (pins.length) { const h = pins[i % pins.length], own = i < pins.length, k = smooth((a - G - (i % 7) * .02) / gd); if (k < 1) Vb.lerp(P0.set(h[0], h[1], h[2]), 1 - k); vis = own ? outExpo((a - h[3]) / .25) * (a >= h[3] ? 1 : 0) * (1 + (1 - k) * .9) : k > 0 ? Math.max(.25, k) : 0; }
      q[i * 4] = Vb.x; q[i * 4 + 1] = Vb.y; q[i * 4 + 2] = Vb.z; q[i * 4 + 3] = vis; P.setXYZW(i, Vb.x, Vb.y, Vb.z, size * (n[4] ?? 1) * vis * e * (1 + .16 * Math.sin(a * 7 + i * 2.1)));
    }
    const pe = (ev.pinEdges ?? []) as [number, number][], early = pins.length > 0 && a < G + gd * .5, list = early ? pe : E, w = ev.width ?? .1;
    for (let i = 0; i < NE; i++) { const k = list[i]; if (!k) { A.setXYZW(i, 0, -99, 0, 0); B.setXYZW(i, 0, -99, 0, 0); continue; } const [m, n] = k, v = early ? sat((a - Math.max(pins[m][3], pins[n][3])) / .22) : pins.length ? sat((a - G - gd * .5) / .2) : sat(drawn * 1.4 - i / E.length * .4), t = outCubic(v); A.setXYZW(i, q[m * 4], q[m * 4 + 1], q[m * 4 + 2], w * (v > 0 ? 1 : 0)); B.setXYZW(i, q[m * 4] + (q[n * 4] - q[m * 4]) * t, q[m * 4 + 1] + (q[n * 4 + 1] - q[m * 4 + 1]) * t, q[m * 4 + 2] + (q[n * 4 + 2] - q[m * 4 + 2]) * t, v * (.8 + (i % 5) * .05)); }
    u.fill.value = keyed(ev.fill as Keys, a, 0) * e; f.visible = u.fill.value > .001 && T.length > 0; if (f.visible) { T.slice(0, NF).forEach((t, i) => { for (let j = 0; j < 3; j++) F.setXYZ(i * 3 + j, q[t[j] * 4], q[t[j] * 4 + 1], q[t[j] * 4 + 2]); }); f.geometry.setDrawRange(0, Math.min(NF, T.length) * 3); F.needsUpdate = true; } s.visible = l.visible = true;
    P.needsUpdate = A.needsUpdate = B.needsUpdate = true; u.t.value = a; u.a.value = e; it.obj.position.set(0, 0, 0);
  }
}
const P0 = new THREE.Vector3();

// ---------------------------------------------------------------- tears with the sky behind them
makers.rift = () => {
  const u = { a: uniform(1), S: uniform(new THREE.Vector2(3, .5)), open: uniform(1), len: uniform(1), curve: uniform(.4), n: uniform(1), gap: uniform(.8), hole: uniform(0), c: col(), hot: col(), seed: uniform(0), t: uniform(0), box: uniform(new THREE.Vector2(3, 3)), cell: uniform(CELL), sky: skyU() }, m = mat({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  m.colorNode = Fn(() => {
    const p = floor(positionLocal.xy.mul(u.box).div(u.cell)).add(.5).mul(u.cell).toVar(), lane = clamp(floor(p.x.div(u.gap).add(u.n.mul(.5))), 0, u.n.sub(1)), mid = lane.add(.5).sub(u.n.mul(.5)), own = hash(lane.add(u.seed.mul(17)).add(60)), x = p.x.sub(mid.mul(u.gap)), y = p.y.div(u.S.x.mul(own.mul(.3).add(.85)).mul(float(1).sub(abs(mid).mul(.1))));
    // claw: a long lens, torn along both edges, opened from the top down. hole: a round one with teeth
    const j = hash(floor(p.y.div(u.cell).mul(.5)).add(lane.mul(71)).add(u.seed.mul(300)).add(700)).sub(.5), bend = y.mul(y).mul(u.curve), w = u.S.y.mul(max(float(1).sub(y.mul(y)), 0)).mul(j.mul(.5).add(1)).mul(u.open).mul(step(float(1).sub(u.len.mul(2)), y)), dc = w.sub(abs(x.sub(bend)));
    const r = length(p), an = atan(p.x, p.y), tooth = hash(floor(an.mul(5.2)).add(u.seed.mul(90)).add(200)).sub(.5).mul(.16).add(mx_noise_float(vec3(cos(an).mul(3), sin(an).mul(3), u.seed.add(u.t.mul(.15)))).mul(.12)), dh = u.S.x.mul(u.open).mul(tooth.add(.94)).sub(r), d = mix(dc, dh, u.hole).toVar();
    const on = step(0, d).mul(step(.02, u.open)), rim = on.mul(step(d, u.cell.mul(1.15))), out = exp(d.min(0).mul(mix(float(7), float(2.4), u.hole))).mul(float(1).sub(on)).mul(step(.02, u.open)).mul(mix(step(abs(y), 1), float(1), u.hole)), g = floor(out.mul(6).add(hash(p.x.mul(91).add(p.y.mul(37)).add(500)).mul(.8))).div(6);
    const deep = through(u.sky).mul(1.25), edge = mix(u.c, u.hot, .7); return vec4(deep.mul(on).mul(float(1).sub(rim)).add(edge.mul(rim)).add(u.c.mul(g).mul(.55)).mul(u.a), on.mul(u.a));
  })();
  const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); free(o); return { obj: o, u, busy: false, extra: { order: 3 } };
};
/** form 'claw' (default) or 'hole'. size [half length, half width] or radius, count and gap (parallel marks), roll, yaw, pitch (degrees, pitch -90 lies on the ground), curve, open [[s, 0..1]], tear (seconds to rip it open along its length), color, hot, sky { deep, arm, core, star } */
export class Rift extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'rift', 2); const u = this.it.u; setC(u.c, ev.color ?? '#7a6cff', ev.glow ?? 1.5); setC(u.hot, ev.hot ?? '#ffffff', (ev.glow ?? 1.5) * 1.5); setSky(u.sky, ev.sky); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age, hole = ev.form === 'hole', S = ev.size ?? [2.6, .34], R = ev.radius ?? 3; place(ev, a, c, this.o); it.obj.position.copy(this.o); it.obj.rotation.set((ev.pitch ?? 0) * D, (ev.yaw ?? 0) * D, (ev.roll ?? 0) * D, 'YXZ'); u.hole.value = hole ? 1 : 0; const n = ev.count ?? 1, gap = ev.gap ?? .8;
    u.S.value.set(hole ? R : S[0], S[1]); u.n.value = hole ? 1 : n; u.gap.value = hole ? 1e4 : gap; u.curve.value = ev.curve ?? .4; u.seed.value = ev.seed ?? 1; u.t.value = a; u.cell.value = ev.cell ?? (hole ? CELL * 1.6 : CELL); const bx = hole ? R * 1.35 : n * gap * .5 + Math.abs(ev.curve ?? .4) + S[1] + .7, by = hole ? R * 1.35 : S[0] * 1.2 + .3; u.box.value.set(bx, by); it.obj.scale.set(bx, by, 1);
    u.open.value = ev.open ? keyed(ev.open as Keys, a, 1) : outExpo(a / (hole ? .5 : .24)) * (isFinite(this.dur) ? smooth((this.dur - a) / (ev.out ?? .5)) : 1); u.len.value = ev.tear ? sat(a / ev.tear) * 1.02 : 1.02; u.a.value = this.env(.01, .12);
  }
}

// ---------------------------------------------------------------- a dome of night
const sq4 = (x: any) => x.mul(x).mul(x).mul(x);
makers.night = () => {
  const u = { a: uniform(1), k: uniform(1), c: col(), hot: col(), R: uniform(6), t: uniform(0), sky: skyU() }, geo = new THREE.SphereGeometry(1, 40, 20, 0, TAU, 0, Math.PI / 2), m = mat({ transparent: true, depthWrite: false, side: THREE.BackSide, fog: false }), f = mat({ ...additive, side: THREE.FrontSide });
  const q = Fn(() => floor(normalize(positionLocal).mul(u.R).div(CELL * 2)).add(.5).mul(CELL * 2).div(u.R)), front = (g: any) => { const h = hash(g.x.mul(171).add(g.y.mul(593)).add(g.z.mul(1133)).add(5000)); return u.k.mul(1.35).sub(h.mul(.22)).sub(asin(clamp(g.y.div(length(g)), 0, 1)).div(1.5708)); };
  m.colorNode = Fn(() => { const g = q().toVar(), e = front(g); return vec4(through(u.sky).mul(1.2).add(u.hot.mul(step(e, .07)).mul(step(u.k, .985))), step(0, e).mul(u.a).mul(.97)); })();
  f.colorNode = Fn(() => { const g = q().toVar(), e = front(g), v = normalize(cameraPosition.sub(positionWorld)), fr = float(1).sub(clamp(abs(dot(v, normalWorld)), 0, 1)), az = atan(g.x, g.z), el = asin(clamp(g.y.div(length(g)), -1, 1)), line = step(abs(fract(az.mul(16 / TAU)).sub(.5)), .035).add(step(abs(fract(el.mul(18 / TAU)).sub(.5)), .035)); return mix(u.c, u.hot, fr.mul(fr).mul(.7)).mul(sq4(fr).mul(.8).add(line.mul(fr.mul(.34).add(.05)))).mul(step(0, e)).mul(u.a); })();
  const g = new THREE.Group(), i = new THREE.Mesh(geo, m), o = new THREE.Mesh(geo, f); free(i, o); i.renderOrder = 1; o.renderOrder = 7; g.add(i, o); return { obj: g, u, busy: false, extra: { order: 1 } };
};
/** radius (or r0, r1 within grow), build (seconds to close from the ground up), out, color, hot, sky { deep, arm, core, star } */
export class Night extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'night', 3); const u = this.it.u; setC(u.c, ev.color ?? '#5a5cff', ev.glow ?? 1); setC(u.hot, ev.hot ?? '#e4e8ff', (ev.glow ?? 1) * 1.4); setSky(u.sky, ev.sky); }
  protected step(_: number, c: Ctx) { const { ev, it } = this, u = it.u, a = this.age, out = ev.out ?? .5; place(ev, a, c, this.o); it.obj.position.set(this.o.x, Math.max(c.ground, this.o.y) + .02, this.o.z); const R = ev.r1 ? ev.r0 + (ev.r1 - ev.r0) * outExpo(a / (ev.grow ?? .8)) : ev.radius ?? 6; it.obj.scale.setScalar(R); u.R.value = R; u.t.value = a; u.k.value = outCubic(a / (ev.build ?? .6)) * smooth((this.dur - a) / out); u.a.value = this.env(.02, .08); }
}

// ---------------------------------------------------------------- a breath of stars
makers.breath = () => {
  const N = 210, K = 120, u = { a: uniform(1), c: col(), mid: col(), hot: col(), ra: uniform(.2), rb: uniform(1), L: uniform(8), t: uniform(0), k: uniform(1), size: uniform(.2), ends: uniform(7), hit: uniform(1), sky: skyU() }, cyl = new THREE.CylinderGeometry(1, 1, 1, 28, 1, true); cyl.translate(0, .5, 0);
  const wide = (s: any) => mix(u.ra, u.rb, s.mul(float(1.6).sub(s.mul(.6)))), p = positionGeometry, shell = (k: number) => { const m = mat(additive); m.positionNode = vec3(p.x.mul(wide(p.y)).mul(k), p.y.mul(u.L).mul(u.k), p.z.mul(wide(p.y)).mul(k)); return m; }, vy = varying(p.y), va = varying(atan(p.x, p.z));
  // outer coat: seven arms that wind around it. core: white, torn
  const m1 = shell(1), m2 = shell(.62); m1.colorNode = Fn(() => { const y = floor(vy.mul(u.L).div(CELL * 1.5)).mul(CELL * 1.5), a = floor(va.mul(16 / TAU * 2)).div(16 / TAU * 2), arm = fract(a.mul(u.ends.div(TAU)).add(y.mul(.17)).sub(u.t.mul(2.6))), n = mx_noise_float(vec3(cos(a).mul(2), sin(a).mul(2), y.mul(.8).sub(u.t.mul(9)))).mul(.5).add(.5), v = normalize(cameraPosition.sub(positionWorld)), f = clamp(abs(dot(v, normalWorld)), 0, 1), k = smoothstep(.5, .9, arm).mul(1.1).add(n.mul(n).mul(.3)).mul(f.mul(.6).add(.4)).mul(smoothstep(1, .82, vy).mul(.7).add(.3)), lv = floor(k.mul(6)).div(6); return mix(u.c, u.mid, lv.mul(lv)).mul(lv).mul(u.a).mul(1.25); })();
  m2.colorNode = Fn(() => { const y = floor(vy.mul(u.L).div(CELL * 1.5)).mul(CELL * 1.5), n = mx_noise_float(vec3(va.mul(2), y.mul(.5).sub(u.t.mul(11)), 3)).mul(.5).add(.5); const f = clamp(abs(dot(normalize(cameraPosition.sub(positionWorld)), normalWorld)), 0, 1), k = f.mul(f).mul(n.mul(1.1).add(.25)), lv = floor(k.mul(6)).div(6); return mix(u.c, u.hot, lv).mul(lv).mul(u.a); })();
  // stars carried along
  const I = inst(seeded(N, 4, 41), 4), ms = new THREE.MeshBasicNodeMaterial({ fog: false }), s = fract(I.x.add(u.t.mul(I.w.mul(.7).add(1.5)))), lane = floor(I.y.mul(7)), ang = lane.div(7).mul(TAU).add(s.mul(u.L).mul(1.07)).sub(u.t.mul(16.3)).add(I.z.mul(.5)), rr = wide(s).mul(I.z.mul(.5).add(.75)), star = positionGeometry.mul(u.size).mul(I.w.mul(.8).add(.5)).mul(smoothstep(0, .1, s)).mul(step(s, u.k)).mul(u.a); ms.positionNode = star.add(vec3(sin(ang).mul(rr), s.mul(u.L), cos(ang).mul(rr))); ms.colorNode = mix(u.mid, u.hot, varying(I.z.mul(I.z)));
  // and what flies up where it lands
  const J = inst(seeded(K, 4, 19), 4), mk = new THREE.MeshBasicNodeMaterial({ fog: false }), life = fract(J.x.add(u.t.mul(J.w.mul(.8).add(1.3)))), dir = J.y.mul(TAU), v0 = J.z.mul(4.5).add(1.5), o = uniform(new THREE.Vector3()); mk.positionNode = positionGeometry.mul(J.w.mul(.16).add(.06)).mul(float(1).sub(life)).mul(u.hit).add(o).add(vec3(cos(dir).mul(v0).mul(life).mul(.7), life.mul(J.w.mul(6).add(3)).sub(life.mul(life).mul(6)), sin(dir).mul(v0).mul(life).mul(.7))); mk.colorNode = mix(u.hot, u.c, varying(life));
  const g = new THREE.Group(), b = new THREE.Group(), a1 = new THREE.Mesh(cyl, m1), a2 = new THREE.Mesh(cyl, m2), a3 = new THREE.Mesh(many(boxes(STAR()), N), ms), a4 = new THREE.Mesh(many(new THREE.BoxGeometry(1, 1, 1), K), mk); free(a1, a2, a3, a4); a1.renderOrder = 5; a2.renderOrder = 5; b.add(a1, a2, a3); g.add(b, a4); return { obj: g, u: { ...u, o }, busy: false, extra: { b } };
};
/** From `bone` along the way it looks, down to the ground `reach` metres away. r0, r1 (width at the mouth and at the ground), shoot (seconds until it lands), size (of its stars), colors [outer, middle, core] */
export class Breath extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'breath', 2); const u = this.it.u, g = ev.glow ?? 1.4, c = ev.colors ?? ['#4a48e0', '#a8b4ff', '#ffffff']; setC(u.c, c[0], g); setC(u.mid, c[1], g); setC(u.hot, c[2], g * 1.2); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age, e = this.env(.06, .25); c.point(ev.bone, ev.pos as V3, this.o); c.point(ev.bone, [0, 0, 1], Va).sub(c.point(ev.bone, [0, 0, 0], Vb)); Va.y = 0; Va.normalize().multiplyScalar(ev.reach ?? 10).add(this.o); Va.y = c.ground + .1; u.o.value.copy(Va); const L = Va.sub(this.o).length();
    it.extra.b.position.copy(this.o); it.extra.b.quaternion.setFromUnitVectors(UPV, Va.normalize()); u.L.value = L; u.k.value = sat(a / (ev.shoot ?? .16)); u.ra.value = (ev.r0 ?? .22) * (.6 + .4 * e); u.rb.value = (ev.r1 ?? 1.2) * (.4 + .6 * e); u.t.value = a; u.size.value = ev.size ?? .26; u.a.value = e; u.hit.value = u.k.value >= 1 ? e : 0; it.obj.position.set(0, 0, 0);
  }
}

// ---------------------------------------------------------------- lances out of the sky
makers.starfall = () => {
  const N = 56, u = { n: uniform(24), R: uniform(4), r0: uniform(0), from: uniform(18), lean: uniform(new THREE.Vector2(0, -3)), t: uniform(0), span: uniform(1), fall: uniform(.2), stick: uniform(1), size: uniform(2.4), a: uniform(1), c: col(), mid: col(), hot: col() }, ids = new Float32Array(N); for (let i = 0; i < N; i++) ids[i] = i; const id = inst(ids, 1), I = inst(seeded(N, 4, 67), 4), part = attribute('part', 'float');
  const g = boxes([[0, .42, 0, .055, .84, .055, 0], [0, .05, 0, .1, .22, .1, 1], [0, .74, 0, .34, .05, .05, 1], [0, .74, 0, .05, .05, .34, 1], [0, .74, 0, .12, .24, .12, 1], [0, 1.02, 0, .035, .3, .035, 1], [0, .5, 0, .05, 1, .05, 2], [0, 0, 0, 1, .02, 1, 3]]), m = mat(additive), sol = new THREE.MeshBasicNodeMaterial({ fog: false });
  const shuffled = fract(id.mul(.618)), t0 = shuffled.mul(u.span).add(I.y.mul(.03)), age = u.t.sub(t0), k = clamp(age.div(u.fall), 0, 1), gone = smoothstep(0, .35, age.sub(u.fall).sub(u.stick)), on = step(0, age).mul(step(id, u.n.sub(.5))), an = id.mul(2.39996), rad = mix(u.r0, u.R, fract(id.mul(.7548)).sqrt()), foot = vec3(cos(an).mul(rad), 0, sin(an).mul(rad)), dir = normalize(vec3(u.lean.x, u.from, u.lean.y)), far = u.from.mul(float(1).sub(k.mul(k))), hitA = max(age.sub(u.fall), 0), p = positionGeometry, S = u.size.mul(I.x.mul(.5).add(.75)), tilt = (y: any) => vec3(dir.x.mul(y), dir.y.mul(y), dir.z.mul(y));
  const shaft = vec3(p.x.mul(S), 0, p.z.mul(S)).mul(float(1).sub(gone)).add(tilt(p.y.mul(S).sub(S.mul(.12)).add(far).add(gone.mul(1.2)))), streak = vec3(p.x.mul(S).mul(1.4), 0, p.z.mul(S).mul(1.4)).add(tilt(p.y.mul(7).mul(float(1).sub(smoothstep(0, .16, hitA))).add(far).add(S.mul(.4)))), ring = vec3(p.x.mul(smoothstep(0, .3, hitA).mul(2.6)), p.y.add(.04), p.z.mul(smoothstep(0, .3, hitA).mul(2.6)));
  sol.positionNode = select(part.lessThan(1.5), foot.add(shaft), vec3(0, -99, 0)).mul(on).add(vec3(0, float(1).sub(on).mul(-99), 0)); const cold = varying(smoothstep(.02, .5, hitA)); sol.colorNode = mix(mix(u.mid, u.hot, varying(part)), mix(u.c.mul(.7), u.mid.mul(.9), varying(part)), cold).mul(varying(float(1).sub(gone.mul(.6)))); // white when it lands, then it cools
  m.positionNode = select(part.lessThan(1.5), vec3(0, -99, 0), select(part.lessThan(2.5), foot.add(streak), foot.add(ring))).mul(on).add(vec3(0, float(1).sub(on).mul(-99), 0)); const vp = whole(varying(part)), L = varying(p), hv = varying(hitA); m.colorNode = Fn(() => { const q = floor(vec2(L.x, L.z).mul(18)).add(.5).div(18), r = length(q).mul(2), rg = step(abs(r.sub(.84)), .13).mul(float(1).sub(smoothstep(0, .34, hv))); return mix(u.c, u.hot, .35).mul(select(vp.equal(2), float(1).sub(L.y).mul(.9).mul(float(1).sub(smoothstep(.02, .16, hv))), rg.mul(1.3))).mul(u.a); })();
  const o = new THREE.Group(), a = new THREE.Mesh(many(g, N), sol), b = new THREE.Mesh(many(g, N), m); free(a, b); b.renderOrder = 4; o.add(a, b); return { obj: o, u, busy: false };
};
/** count, radius (r0: hole in the middle), from (height), lean [x, z] (where they come from), span (seconds from the first to the last), fall, stick (seconds they stay in the ground), size (length), colors */
export class Starfall extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'starfall', (ev.span ?? 1) + (ev.stick ?? 1) + .8); const u = this.it.u, g = ev.glow ?? 1.6, c = ev.colors ?? ['#5a5cff', '#b8c0ff', '#ffffff']; setC(u.c, c[0], g); setC(u.mid, c[1], g); setC(u.hot, c[2], g * 1.3); }
  protected step(_: number, c: Ctx) { const { ev, it } = this, u = it.u; place(ev, 0, c, this.o); it.obj.position.set(this.o.x, Math.max(c.ground, this.o.y), this.o.z); u.n.value = ev.count ?? 24; u.R.value = ev.radius ?? 4; u.r0.value = ev.r0 ?? 0; u.from.value = ev.from ?? 18; u.lean.value.set(ev.lean?.[0] ?? 0, ev.lean?.[1] ?? -3); u.t.value = this.age; u.span.value = ev.span ?? 1; u.fall.value = ev.fall ?? .2; u.stick.value = ev.stick ?? 1; u.size.value = ev.size ?? 2.4; u.a.value = this.env(.01, .3); }
}
