/**
 * Weather: lightning made of solid pieces, rain that can stand still in the air and be blown away, a tornado with a village in it, a ceiling of storm
 * cloud, and a rainbow. Same rules as hero.ts: pooled, driven by the effect's own age, and nothing here knows about a single champion.
 */
import * as THREE from 'three/webgpu';
import type { VfxEvent } from '../../data/library';
import { Fn, abs, attribute, cameraPosition, clamp, cos, cross, exp, float, floor, fract, hash, instancedBufferAttribute, length, max, min, mix, mx_noise_float, normalize, positionGeometry, positionLocal, positionWorld, select, sin, smoothstep, sqrt, step, uniform, varying, vec2, vec3, vec4, atan } from '../tsl';
import { Shape, ShapePool, TAU, additive, col, makers, mat, premult } from './shapes';
import { bell, boxes, inst, many, seeded, setC, sq, tilted, whole, yawed, type B9 } from './kit';
import { hex, keyed, place, sat, smooth, type Ctx, type Keys, type V3 } from './util';

const D = Math.PI / 180;

// ---------------------------------------------------------------- lightning
makers.bolt = () => {
  const N = 150, dyn = () => new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute, pa = dyn(), da = dyn(), P = instancedBufferAttribute(pa), A = instancedBufferAttribute(da); // P = middle and length, A = direction and thickness
  const u = { c: col(), hot: col(), w: uniform(1), a: uniform(1) }, core = new THREE.MeshBasicNodeMaterial({ fog: false }), glow = mat(additive), y = A.xyz, x = normalize(cross(y, vec3(.31, .17, .93))), z = cross(x, y), at = (k: any, e: any) => P.xyz.add(x.mul(positionGeometry.x.mul(A.w).mul(k))).add(z.mul(positionGeometry.z.mul(A.w).mul(k))).add(y.mul(positionGeometry.y.mul(P.w.add(A.w.mul(e)))));
  core.positionNode = at(u.w, .7); core.colorNode = mix(u.c, u.hot, varying(smoothstep(.02, .12, A.w))).mul(u.a); glow.positionNode = at(u.w.mul(2.9), 1.7); const L = varying(positionGeometry), ed = float(1).sub(max(abs(L.x), abs(L.z)).mul(2)); glow.colorNode = u.c.mul(ed.mul(.16).add(.05)).mul(u.a);
  const box = new THREE.BoxGeometry(1, 1, 1), a = new THREE.Mesh(many(box, N), core), b = new THREE.Mesh(many(box, N), glow), o = new THREE.Group(); a.frustumCulled = b.frustumCulled = false; b.renderOrder = 5; o.add(a, b); return { obj: o, u, busy: false, extra: { N, pa, da, a, b } };
};
const Va = new THREE.Vector3(), Vb = new THREE.Vector3(), Vc = new THREE.Vector3(), Vd = new THREE.Vector3();
/** from bone/pos to `to`/toPos. width (metres), jag (how far it strays), parts, forks, strikes (how often it comes down again within dur), rate (new shapes a second while it holds), draw (seconds on the way down), color, hot, glow */
export class Bolt extends Shape {
  private shape = -1; private end0 = new THREE.Vector3();
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'bolt', .5); const u = this.it.u, g = ev.glow ?? 3; setC(u.c, ev.color ?? '#38b6ff', g * .8); setC(u.hot, ev.hot ?? '#f0faff', g * 1.3); }
  private build(c: Ctx, k: number) {
    const { ev, it } = this, x = it.extra, W = ev.width ?? .22, P = x.pa.array as Float32Array, A = x.da.array as Float32Array; let n = 0;
    const put = (a: THREE.Vector3, b: THREE.Vector3, w: number) => { if (n >= x.N) return; Vd.subVectors(b, a); const l = Vd.length() || 1e-4; Vd.divideScalar(l); P.set([(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, l], n * 4); A.set([Vd.x, Vd.y, Vd.z, w], n++ * 4); };
    const walk = (a: THREE.Vector3, b: THREE.Vector3, parts: number, jag: number, w0: number, w1: number, forks: number, upTo: number) => {
      const q = a.clone(), prev = a.clone(), dir = b.clone().sub(a), sx = new THREE.Vector3(c.rnd() - .5, 0, c.rnd() - .5).multiplyScalar(jag), nodes: THREE.Vector3[] = [];
      for (let i = 1; i <= parts; i++) { const f = i / parts; if (f > upTo + .001) break; const free = Math.sin(Math.PI * Math.min(1, f * 1.02)) ** .6; q.copy(a).addScaledVector(dir, f).addScaledVector(sx, free).add(Vc.set((c.rnd() - .5) * jag * 1.05 * free, (c.rnd() - .5) * jag * .4 * free, (c.rnd() - .5) * jag * 1.05 * free)); put(prev, q, w0 + (w1 - w0) * f); nodes.push(q.clone()); prev.copy(q); }
      for (let i = 0; i < forks && nodes.length > 2; i++) { const s = nodes[Math.floor(nodes.length * (.1 + .7 * c.rnd()))], l = dir.length() * (.16 + .26 * c.rnd()); walk(s, s.clone().add(Vb.copy(dir).normalize().multiplyScalar(l * .7)).add(new THREE.Vector3((c.rnd() - .5) * l * 1.5, (c.rnd() - .6) * l * .4, (c.rnd() - .5) * l * 1.5)), Math.max(3, Math.round(parts * .4)), jag * .6, w0 * .46, w0 * .12, forks > 2 && i === 0 ? 1 : 0, 1); }
    };
    walk(this.o, this.end0, ev.parts ?? 14, ev.jag ?? 1, W, W * (ev.taper ?? .8), k >= 1 ? ev.forks ?? 3 : 1, k); for (const m of [x.a, x.b]) m.geometry.instanceCount = Math.max(1, n); x.pa.needsUpdate = x.da.needsUpdate = true;
  }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, a = this.age, S = ev.strikes ?? 1, T = this.dur === Infinity ? ev.every ?? 1.4 : this.dur / S, i = Math.floor(a / T), f = a - i * T, live = Math.min(T * .8, ev.hold ?? .3), draw = ev.draw ?? .05, r = Math.floor(f * (ev.rate ?? 16)), id = i * 100 + (f < draw ? 90 + Math.floor(f / draw * 4) : r);
    if (this.first || ev.follow) { place(ev, a, c, this.o); if (ev.to) c.point(ev.to, ev.toPos as V3, this.end0, ev.toFlat); else this.end0.set(...((ev.toPos ?? [0, 0, 8]) as V3)); }
    if (this.first || id !== this.shape) { if (ev.scatter && id % 100 >= 90 && Math.floor(this.shape / 100) !== i) { const R = ev.scatter as number; Va.set(...((ev.toPos ?? [0, 0, 8]) as V3)); this.end0.copy(Va).add(Vb.set((c.rnd() - .5) * R * 2, 0, (c.rnd() - .5) * R)); } this.shape = id; this.build(c, sat(f / draw)); }
    const on = f < live, beat = f < draw ? 1 : .55 + .45 * Math.abs(Math.sin(r * 2.4 + i)); it.u.a.value = beat * (1 - smooth((f - live * .6) / (live * .4)) * .75); it.u.w.value = on ? (f < draw + .05 ? 1.25 : 1) * (1 - sat((f - live * .5) / (live * .5)) * .8) : 0; it.obj.visible = on;
  }
}

// ---------------------------------------------------------------- rain. part 0 the drop, 1 what it throws up when it lands
makers.rain = () => {
  const N = 1100, g = boxes([[0, 0, 0, 1, 1, 1, 0], ...Array.from({ length: 4 }, (_, i) => [Math.cos(i * 1.57 + .4) * .5, 0, Math.sin(i * 1.57 + .4) * .5, .34, .5, .34, 1] as B9)]), I = inst(seeded(N, 4, 53), 4), part = attribute('part', 'float'), m = new THREE.MeshBasicNodeMaterial({ fog: true });
  const u = { at: uniform(new THREE.Vector3()), R: uniform(6), H: uniform(9), ph: uniform(0), still: uniform(0), blast: uniform(0), c0: uniform(new THREE.Vector3(0, 2, 0)), wind: uniform(new THREE.Vector2(0, 0)), len: uniform(.7), w: uniform(.035), c: col(), hot: col(), on: uniform(1), seed: uniform(0), t: uniform(0) };
  const an = I.x.mul(TAU), rad = sqrt(I.y).mul(u.R), f = fract(I.z.add(u.ph.mul(I.w.mul(.35).add(.8)))), y = u.H.mul(float(1).sub(f.mul(1.06))), drop = part.lessThan(.5), base = vec3(cos(an).mul(rad).add(u.wind.x.mul(y)), max(y, 0), sin(an).mul(rad).add(u.wind.y.mul(y))), live = step(I.w, u.on);
  // blown away from the middle without being squeezed: everybody keeps the room they had
  const rel = base.sub(u.c0), l = max(length(rel), .05), b3 = u.blast.mul(u.blast).mul(u.blast), out = l.mul(l).mul(l).add(b3).pow(1 / 3), P = base.add(rel.div(l).mul(out.sub(l)).mul(step(.001, u.blast))), fast = smoothstep(0, 3, u.blast).mul(smoothstep(0, 1.5, out.sub(l)));
  const bead = mix(vec3(u.w, u.len.mul(I.w.mul(.6).add(.7)), u.w), vec3(u.w.mul(2), u.w.mul(2.9), u.w.mul(2)), u.still), hitF = clamp(f.sub(.9434).div(.0566), 0, 1), splash = vec3(positionGeometry.x.mul(hitF.mul(.5).add(.08)), positionGeometry.y.mul(.09).add(sin(hitF.mul(3.14)).mul(.2)), positionGeometry.z.mul(hitF.mul(.5).add(.08))).mul(step(.001, hitF)).mul(float(1).sub(hitF.mul(.5)));
  // nothing hangs right in front of the lens
  const clear = smoothstep(3.6, 8, length(P.add(u.at).sub(cameraPosition))), q = positionGeometry.mul(bead).mul(clear), dir = rel.div(l), flown = dir.mul(positionGeometry.y.mul(u.len).mul(1.4)).add(vec3(positionGeometry.x.mul(u.w.mul(1.6)), 0, positionGeometry.z.mul(u.w.mul(1.6))));
  m.positionNode = select(drop, P.add(mix(q.add(vec3(q.y.mul(u.wind.x), 0, q.y.mul(u.wind.y))), flown, fast)).mul(vec3(1)), P.mul(vec3(1, step(.01, u.blast), 1)).add(splash)).mul(live.mul(select(drop, step(f, .9434), float(1)))).add(vec3(0, live.mul(select(drop, step(f, .9434), float(1))).sub(1).mul(99), 0));
  const tw = hash(floor(u.t.mul(7)).add(varying(I.x).mul(991).floor()).add(300)), up = varying(positionGeometry.y); m.colorNode = mix(u.c.mul(up.mul(.5).add(.75)), u.hot, max(step(.965, tw).mul(u.still), varying(fast).mul(.6)).add(varying(step(.5, part)).mul(.35)));
  const mesh = new THREE.Mesh(many(g, N), m); mesh.frustumCulled = false; return { obj: mesh, u, busy: false, extra: { N, order: 1 } };
};
/** radius, height (where it starts), count, speed (metres a second), wind [x, z] (metres sideways for each metre of fall), still [[second, 0..1]] (1 = it stands in the air), blast [[second, metres]] (pushed out of a ball around `centre`), on [[second, share of drops]], length, width, color, hot, glow. bone / pos / path: what it falls out of, follow */
export class Rain extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'rain', 4); const u = this.it.u, g = ev.glow ?? .8; setC(u.c, ev.color ?? '#7fb2dc', g); setC(u.hot, ev.hot ?? '#f4fbff', g * 1.9); }
  protected step(dt: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age, H = ev.height ?? 9; if (this.first) { (it.obj as any).geometry.instanceCount = Math.min(1100, ev.count ?? 700); u.ph.value = 0; u.R.value = ev.radius ?? 6; u.H.value = H; u.wind.value.set(ev.wind?.[0] ?? 0, ev.wind?.[1] ?? 0); u.len.value = ev.length ?? .7; u.w.value = ev.width ?? .035; u.c0.value.set(...((ev.centre ?? [0, 2, 0]) as V3)); }
    if (this.first || ev.follow || ev.path) place({ ...ev, flat: ev.flat ?? true }, a, c, this.o); it.obj.position.set(this.o.x, c.ground, this.o.z); u.at.value.copy(it.obj.position); if (ev.fromBone) { u.H.value = Math.max(.5, this.o.y - c.ground); }
    const k = keyed(ev.still as Keys, a, 0); u.still.value = k; u.ph.value += dt * (1 - k) * (ev.speed ?? 12) / H; u.blast.value = keyed(ev.blast as Keys, a, 0); u.t.value = a; u.on.value = keyed(ev.on as Keys, a, 1) * this.env(.4, .5);
  }
}

// ---------------------------------------------------------------- a tornado, and what it has picked up
const house = (roof: number): B9[] => [[0, .36, 0, .9, .72, .8, 0], [0, .74, 0, 1, .05, .86, 2], [.27, .93, 0, .07, .72, 1, roof, 0, 48], [-.27, .93, 0, .07, .72, 1, roof, 0, -48], [.26, 1.16, .2, .15, .5, .15, 3], [-.22, .42, .405, .2, .22, .02, 5], [.22, .42, .405, .2, .22, .02, 5], [0, .2, .41, .2, .4, .02, 2], [.455, .42, .1, .02, .22, .2, 5], [-.455, .42, -.1, .02, .22, .2, 5]];
const THINGS: Record<string, B9[]> = {
  house: house(3), cottage: house(4), barrel: [[0, 0, 0, .46, .6, .46, 1], [0, .18, 0, .5, .06, .5, 2], [0, -.18, 0, .5, .06, .5, 2], [0, 0, 0, .52, .2, .52, 1]],
  door: [[0, 0, 0, .56, 1.1, .07, 3], [0, .24, .03, .36, .32, .04, 2], [0, -.24, .03, .36, .32, .04, 2], [.2, 0, .06, .06, .06, .06, 5]], wheel: [...Array.from({ length: 8 }, (_, i) => [Math.cos(i * TAU / 8) * .44, Math.sin(i * TAU / 8) * .44, 0, .38, .1, .1, 1, 0, i * 45 + 90] as B9), [0, 0, 0, .8, .06, .06, 1], [0, 0, 0, .06, .8, .06, 1], [0, 0, 0, .16, .16, .2, 2]],
  sheep: [[0, 0, 0, .5, .42, .74, 0], [0, .1, .48, .26, .28, .24, 2], [.13, -.34, .22, .08, .3, .08, 2], [-.13, -.34, .22, .08, .3, .08, 2], [.13, -.34, -.22, .08, .3, .08, 2], [-.13, -.34, -.22, .08, .3, .08, 2], [0, .24, .42, .3, .1, .14, 0]], tree: [[0, 0, 0, .16, 1, .16, 1], [0, .7, 0, .8, .5, .8, 4], [0, 1.1, 0, .5, .4, .5, 4], [.1, -.56, 0, .5, .12, .1, 1], [0, -.56, .1, .1, .12, .5, 1]],
};
makers.twister = () => {
  const N = 980, u = { H: uniform(13), r0: uniform(.7), r1: uniform(5), t: uniform(0), reach: uniform(0), a: uniform(1), lean: uniform(1), dust: uniform(1), grow: uniform(1), c0: col(), c1: col(), c2: col(), soil: col(), cream: col(), wood: col(), dark: col(), red: col(), green: col(), win: col() }, I = inst(seeded(N, 4, 71), 4), part = attribute('part', 'float');
  const axis = (h: any) => vec2(sin(h.mul(3.1).sub(u.t.mul(1.5))), cos(h.mul(2.3).sub(u.t.mul(1.1)))).mul(h.mul(float(1.15).sub(h)).mul(3.2)).mul(u.lean), radius = (h: any) => mix(u.r0, u.r1, h.pow(1.75)).mul(sin(h.mul(19).sub(u.t.mul(5))).mul(.07).add(1)), spin = (r: any) => float(6.4).div(r.mul(.34).add(.72));
  const m = new THREE.MeshStandardNodeMaterial({ roughness: .95, metalness: 0, flatShading: true }), isDust = step(.76, I.w), h = mix(I.x.pow(.8), I.x.mul(.07), isDust), r = mix(radius(h).mul(I.z.mul(.26).add(.86)), mix(u.r0.mul(1.1), u.r0.mul(5), I.z), isDust), th = I.y.mul(TAU).add(u.t.mul(spin(r))), C = axis(h), low = float(1).sub(u.reach), on = step(low.mul(1.04), h.add(isDust.mul(step(.97, u.reach)))).mul(mix(float(1), u.dust, isDust));
  const puff = mix(vec3(r.mul(.5).add(.3), u.H.mul(.032).mul(I.w.add(.7)), r.mul(.1).add(.16)), vec3(I.y.mul(.5).add(.2), I.x.mul(.4).add(.2), I.y.mul(.4).add(.22)), isDust), pb = positionGeometry.mul(puff).mul(u.grow), ca = cos(th), sa = sin(th), turn = vec3(pb.z.mul(ca).sub(pb.x.mul(sa)), pb.y.add(pb.x.mul(.12)), pb.z.mul(sa).add(pb.x.mul(ca)));
  m.positionNode = vec3(C.x.add(ca.mul(r)), h.mul(u.H).add(isDust.mul(I.x.mul(1.1).add(abs(sin(th.mul(3))).mul(.3)))), C.y.add(sa.mul(r))).add(turn).mul(on).add(vec3(0, on.sub(1).mul(99), 0));
  const px = floor(varying(positionGeometry.mul(puff)).mul(7)), n = hash(px.x.mul(17).add(px.y.mul(59)).add(px.z.mul(113)).add(floor(varying(I.y).mul(991)))), vh = varying(h), vi = varying(I.z), vd = varying(isDust), lv = floor(clamp(vi.mul(.55).add(vh.mul(.35)).add(n.mul(.2)).add(varying(positionGeometry.y).mul(.24)), 0, .999).mul(6)).div(5), tone = mix(mix(u.c0, u.c1, smoothstep(0, .6, lv)), u.c2, smoothstep(.55, 1, lv)); m.colorNode = mix(tone, u.soil.mul(n.mul(.4).add(.8)), max(vd, smoothstep(.16, 0, vh).mul(.7))); m.emissiveNode = tone.mul(.2).mul(float(1).sub(vd)); m.maskNode = n.lessThan(u.a.mul(1.02));
  const o = new THREE.Group(), fun = new THREE.Mesh(many(new THREE.BoxGeometry(1, 1, 1), N), m); fun.frustumCulled = false; o.add(fun); const sets: Record<string, THREE.Mesh> = {};
  let s = 0; for (const k in THINGS) { const K = k === 'house' || k === 'cottage' ? 4 : 5, J = inst(seeded(K, 4, 90 + s * 13), 4), ids = new Float32Array(K); for (let i = 0; i < K; i++) ids[i] = (i + s / 7) / K; const id = inst(ids, 1), big = k === 'house' || k === 'cottage' ? 1.7 : k === 'tree' ? 1.5 : 1.15, q = new THREE.MeshStandardNodeMaterial({ roughness: .8, metalness: 0, flatShading: true });
    const hh = fract(id.add(u.t.mul(J.w.mul(.05).add(.07)))), rr = radius(hh).add(J.x.mul(1.6).add(.9)), ta = id.mul(TAU).add(J.y.mul(2)).add(u.t.mul(spin(rr).mul(.62))), cc = axis(hh), g1 = smoothstep(0, .1, hh).mul(smoothstep(1, .86, hh)).mul(smoothstep(.75, 1, u.reach)).mul(u.grow), A = u.t.mul(J.z.mul(1.6).add(.8)).add(J.w.mul(9)), v = positionGeometry.mul(big).mul(J.x.mul(.3).add(.85)).mul(g1), v1 = yawed(v, ta.negate()), v2 = vec3(v1.x, v1.y.mul(cos(A.mul(.5))).sub(v1.z.mul(sin(A.mul(.5)))), v1.z.mul(cos(A.mul(.5))).add(v1.y.mul(sin(A.mul(.5)))));
    q.positionNode = v2.add(vec3(cc.x.add(cos(ta).mul(rr)), hh.mul(u.H).mul(.94).add(.3), cc.y.add(sin(ta).mul(rr)))); const vp = whole(varying(part)), L = floor(varying(positionGeometry).mul(big * 12)), nn = hash(L.x.mul(17).add(L.y.mul(59)).add(L.z.mul(113)).add(7000)); const cl = select(vp.equal(0), u.cream, select(vp.equal(1), u.wood, select(vp.equal(2), u.dark, select(vp.equal(3), u.red, select(vp.equal(4), u.green, u.win))))); q.colorNode = cl.mul(nn.mul(.26).add(.84)); q.emissiveNode = select(vp.equal(5), u.win.mul(1.5), cl.mul(.14)); q.maskNode = nn.lessThan(u.a.mul(1.02));
    const mesh = new THREE.Mesh(many(boxes(THINGS[k].map(b => b[8] ? tilted(b) : b)), K), q); mesh.frustumCulled = false; o.add(mesh); sets[k] = mesh; s++; }
  return { obj: o, u, busy: false, extra: { sets, order: 0 } };
};
/** height, r0 (at the ground), r1 (at the top), reach [[second, 0..1]] (how far it has come down), path, spin (speed), lean, things (house, cottage, barrel, door, wheel, sheep, tree; [] for none), dust, colors [dark, middle, light], soil, out */
export class Twister extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'twister', 5); const u = this.it.u, c = ev.colors ?? ['#0c1126', '#232d54', '#5c6a98']; setC(u.c0, c[0]); setC(u.c1, c[1]); setC(u.c2, c[2]); setC(u.soil, ev.soil ?? '#5c4a3a'); setC(u.cream, '#d8c8ac'); setC(u.wood, '#7c5430'); setC(u.dark, '#33221a'); setC(u.red, '#b83428'); setC(u.green, '#3c6c48'); setC(u.win, ev.window ?? '#ffc860'); for (const k in this.it.extra.sets) this.it.extra.sets[k].visible = (ev.things as string[] | undefined)?.includes(k) ?? true; }
  protected step(dt: number, c: Ctx) { const { ev, it } = this, u = it.u, a = this.age; if (this.first) u.t.value = ev.seed ?? 0; place({ ...ev, flat: ev.flat ?? true }, a, c, this.o); it.obj.position.set(this.o.x, c.ground, this.o.z); u.H.value = ev.height ?? 13; u.r0.value = ev.r0 ?? .7; u.r1.value = ev.r1 ?? 5; u.t.value += dt * keyed(ev.spin as Keys, a, 1); u.reach.value = keyed(ev.reach as Keys, a, sat(a / .8)); u.lean.value = ev.lean ?? 1; u.dust.value = ev.dust ?? 1; u.a.value = this.env(0, .6); u.grow.value = keyed(ev.grow as Keys, a, 1); }
}

// ---------------------------------------------------------------- a ceiling of storm
makers.thunderhead = () => {
  const N = 760, I = inst(seeded(N, 4, 37), 4), m = new THREE.MeshStandardNodeMaterial({ roughness: 1, metalness: 0, flatShading: true, fog: false }), u = { R: uniform(26), y: uniform(13), t: uniform(0), front: uniform(0), drop: uniform(3), c0: col(), c1: col(), c2: col(), bolt: col(), lit: uniform(0), lp: uniform(new THREE.Vector2(0, 0)), lr: uniform(6), a: uniform(1), eye: uniform(0) };
  const f = I.x.pow(.62), r = f.mul(u.R), th = I.y.mul(TAU).add(f.mul(5)).add(u.t.mul(float(1.5).div(f.mul(3).add(.6)))), grow = smoothstep(0, 1, u.front.sub(r.mul(.7)).sub(I.w.mul(u.R).mul(.3)).div(6)), ring = sin(f.mul(26).sub(I.y.mul(TAU)).add(0)).mul(.5).add(.5), up = bell(r.div(u.R.mul(.2))).mul(u.drop).mul(smoothstep(.3, 1, u.front.div(u.R))), size = mix(float(1.4), float(4.6), f).mul(I.w.mul(.7).add(.65)).mul(grow), P = vec3(cos(th).mul(r), u.y.sub(up).add(ring.mul(1.7)).add(I.z.mul(1.6)).add(f.mul(f).mul(3.4)), sin(th).mul(r));
  const b = positionGeometry.mul(vec3(size.mul(1.5), size.mul(.62), size)), q = vec3(b.z.mul(cos(th)).sub(b.x.mul(sin(th))), b.y, b.z.mul(sin(th)).add(b.x.mul(cos(th)))); m.positionNode = P.add(q);
  const px = floor(varying(positionGeometry.mul(size)).mul(3.4)), n = hash(px.x.mul(17).add(px.y.mul(59)).add(px.z.mul(113)).add(floor(varying(I.y).mul(991)))), vr = varying(ring), d = length(positionWorld.xz.sub(u.lp)), glow = bell(d.div(u.lr)).mul(u.lit), lv = floor(clamp(vr.mul(.5).add(n.mul(.16)).add(varying(positionGeometry.y).mul(-.16)).add(.12), 0, .999).mul(6)).div(5), tone = mix(mix(u.c0, u.c1, smoothstep(0, .6, lv)), u.c2, smoothstep(.55, 1, lv));
  m.colorNode = tone; m.emissiveNode = tone.mul(.34).add(u.bolt.mul(floor(glow.mul(5).add(n.mul(.8))).div(5)).mul(vr.mul(.7).add(.5))); m.maskNode = n.lessThan(u.a.mul(1.02));
  const mesh = new THREE.Mesh(many(new THREE.BoxGeometry(1, 1, 1), N), m); mesh.frustumCulled = false; return { obj: mesh, u, busy: false, extra: { order: 0 } };
};
/** radius, height, drop (how far the middle hangs down), gather (seconds until it covers the sky), spin [[second, speed]], flashes (a second), colors [dark, middle, light], color (of the lightning inside) */
export class Thunderhead extends Shape {
  private next = .3; private at = -9; private k = 1;
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'thunderhead', 5); const u = this.it.u, c = ev.colors ?? ['#0c1024', '#2a3560', '#6c7aa8']; setC(u.c0, c[0]); setC(u.c1, c[1]); setC(u.c2, c[2]); setC(u.bolt, ev.color ?? '#7ac8ff', ev.glow ?? 1.6); }
  protected step(dt: number, c: Ctx) { const { ev, it } = this, u = it.u, a = this.age, R = ev.radius ?? 26; if (this.first) { place({ ...ev, flat: ev.flat ?? true }, 0, c, this.o); it.obj.position.set(this.o.x, c.ground, this.o.z); u.R.value = R; u.y.value = ev.height ?? 13; u.drop.value = ev.drop ?? 3; u.t.value = 0; } u.t.value += dt * keyed(ev.spin as Keys, a, 1); u.front.value = a / (ev.gather ?? 1.2) * (R + 6); u.a.value = this.env(0, .9); if (a > this.next) { this.at = a; this.k = .5 + c.rnd() * .5; this.next = a + (.5 + c.rnd()) / (ev.flashes ?? 1.6); const f = c.rnd() * 6.28, r = Math.sqrt(c.rnd()) * R * .55; u.lp.value.set(this.o.x + Math.cos(f) * r, this.o.z + Math.sin(f) * r); u.lr.value = 3 + c.rnd() * 5; } const e = a - this.at; u.lit.value = e > .5 ? 0 : this.k * Math.exp(-e * 7) * (.5 + .5 * Math.sign(Math.sin(e * 70))) + this.k * .4 * Math.exp(-e * 9); }
}

// ---------------------------------------------------------------- a rainbow
makers.rainbow = () => {
  const u = { R: uniform(11), w: uniform(2), k: uniform(1), a: uniform(1), cells: uniform(6), n: uniform(7) }, m = mat(premult), C = ['#ff3a3a', '#ff9a2a', '#ffe84a', '#4ae07a', '#3ab4ff', '#5a6aff', '#b05aff'].map(c => uniform(hex(c).clone()));
  m.colorNode = Fn(() => { const p = floor(positionLocal.xy.mul(u.cells)).add(.5).div(u.cells).toVar(), r = length(p), an = atan(p.y, p.x).div(Math.PI), x = clamp(u.R.sub(r).div(u.w), -.5, 1.5), i = floor(x.mul(7)), n = hash(p.x.mul(91).add(p.y.mul(371)).add(900)); let c: any = vec3(0); C.forEach((q, j) => { c = c.add(q.mul(step(abs(i.sub(j)), .4))); }); const head = u.k.mul(1.1), on = smoothstep(head, head.sub(.1), float(1).sub(an)), sparkle = smoothstep(.06, 0, abs(float(1).sub(an).sub(head.sub(.05)))).mul(step(.6, n)); const k = on.add(sparkle.mul(2)).mul(smoothstep(0, .12, an)).mul(smoothstep(1, .88, an)).mul(step(0, x)).mul(step(x, .999)).mul(u.a); return vec4(c.mul(n.mul(.2).add(.86)).mul(k), k.mul(.8)); })();
  return { obj: new THREE.Mesh(new THREE.PlaneGeometry(2, 1), m), u, busy: false, extra: { order: 2 } };
};
/** radius, width, cells (pixels in a metre), draw (seconds from one end to the other), strength, pos (the middle of its foot), yaw */
export class Rainbow extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'rainbow', 4); const g = (this.it.obj as THREE.Mesh).geometry, R = (ev.radius ?? 11) + .2; if (this.it.extra.R !== R) { g.dispose(); const n = new THREE.PlaneGeometry(R * 2, R); n.translate(0, R / 2, 0); (this.it.obj as THREE.Mesh).geometry = n; this.it.extra.R = R; } }
  protected step(_: number, c: Ctx) { const { ev, it } = this, u = it.u; place({ ...ev, flat: ev.flat ?? true }, 0, c, this.o); it.obj.position.copy(this.o); it.obj.rotation.y = (ev.yaw ?? 0) * D; u.R.value = ev.radius ?? 11; u.w.value = ev.width ?? 2; u.cells.value = ev.cells ?? 6; u.k.value = smooth(this.age / (ev.draw ?? 1.4)); u.a.value = this.env(.1, .9) * (ev.strength ?? .5); }
}
void exp; void min; void mx_noise_float; void sq;
