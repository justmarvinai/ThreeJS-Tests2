/**
 * Shader-drawn effects. Everything is evaluated on a pixel grid fixed in metres (CELL), so energy reads as built from
 * the same units as the models. Instances are pooled: firing an effect only sets uniforms and never compiles a shader.
 */
import * as THREE from 'three/webgpu';
import type { VfxEvent } from '../../data/library';
import { Fn, If, Discard, abs, atan, attribute, clamp, cos, exp, float, floor, fract, hash, length, max, min, mix, mod, mx_fractal_noise_float, mx_noise_float, positionLocal, positionWorld, sin, smoothstep, step, time, uniform, uv, vec2, vec3, vec4, normalWorld } from '../tsl';
import T from '../tsl';
import { envelope, hex, outCubic, outExpo, place, sat, smooth, type Ctx, type Effect, type V3 } from './util';

export const CELL = 1 / 14, TAU = 6.28318;
export type U = Record<string, any>;
export type Item = { obj: THREE.Object3D; u: U; busy: boolean; extra?: any };
// forceSinglePass: these are light, not surfaces. Without it three.js draws (and compiles) every double-sided transparent mesh twice
export const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true, fog: false } as const;
/** rgb is added, alpha darkens what is behind: glowing lines over scorched ground, or a black sun with a corona */
export const premult = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, forceSinglePass: true, fog: false } as const;
export const mat = (p: any) => new THREE.MeshBasicNodeMaterial(p), col = () => uniform(new THREE.Color());
const plane = new THREE.PlaneGeometry(2, 2), box = new THREE.BoxGeometry(1, 1, 1), wall = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true), W = new THREE.Vector3(), W2 = new THREE.Vector3();
/** Plane coordinates in metres, snapped to the grid */
const grid = (R: any, cell = CELL) => floor(positionLocal.xy.mul(R).div(cell)).add(.5).mul(cell);

export const makers: Record<string, () => Item> = {
  ring: () => {
    const u = { R: uniform(1), r: uniform(0), w: uniform(.5), a: uniform(1), c: col(), hot: col(), arc: uniform(10), seed: uniform(0) }, m = mat(additive);
    m.colorNode = Fn(() => {
      const p = grid(u.R), r = length(p), ang = atan(p.x, p.y), n = mx_noise_float(vec3(cos(ang).mul(3), sin(ang).mul(3), u.seed)).mul(.5).add(.5), arcFade = smoothstep(u.arc, u.arc.mul(.55), abs(ang)), w = u.w.mul(n.mul(.7).add(.55)).mul(arcFade.mul(.85).add(.15));
      const x = clamp(r.sub(u.r.sub(w)).div(w), 0, 1), band = x.mul(x).mul(step(r, u.r)), lv = floor(band.mul(5).add(hash(p.x.mul(91.7).add(p.y.mul(37.1)).add(500)).mul(.9))).div(5);
      return mix(u.c, u.hot, lv.pow(3)).mul(lv).mul(arcFade).mul(u.a);
    })();
    const g = new THREE.Group(), f = new THREE.Mesh(plane, m), wm = mat(additive), h = uniform(1);
    wm.colorNode = Fn(() => { const cy = floor(positionLocal.y.add(.5).mul(h).div(CELL)).mul(CELL).div(h), ca = floor(uv().x.mul(110)), n = hash(ca.add(u.seed.mul(7))), k = clamp(float(1).sub(cy.div(n.mul(.75).add(.25))), 0, 1); return mix(u.c, u.hot, k.pow(4)).mul(k.mul(k)).mul(u.a); })();
    const wl = new THREE.Mesh(wall, wm); g.add(f, wl); return { obj: g, u: { ...u, h }, busy: false, extra: { f, wl } };
  },
  sigil: () => {
    const u = { R: uniform(2), a: uniform(1), k: uniform(0), c: col(), hot: col(), rot: uniform(0), ecl: uniform(0) }, m = mat(additive);
    m.colorNode = Fn(() => {
      const p = grid(u.R, CELL * .62).div(u.R), r = length(p).toVar(), ang = atan(p.x, p.y), px = float(CELL * .62).div(u.R), line = (at: any, w: any) => step(abs(r.sub(at)), px.mul(w));
      const a1 = ang.add(u.rot), a2 = ang.sub(u.rot.mul(.6)), seg = (a: any, n: number) => abs(fract(a.mul(n / TAU).add(.5)).sub(.5)).mul(2);
      const rings = line(.97, .8).add(line(.9, .55)).add(line(.62, .7)).add(line(.3, .8)), ticks = step(seg(a1, 60), .34).mul(step(.905, r)).mul(step(r, .955));
      const rays = step(seg(a2, 12), max(float(.62).sub(r.sub(.62).div(.27).mul(.62)), 0)).mul(step(.635, r)).mul(step(r, .885)), inner = step(seg(a1.add(.26), 12), .13).mul(step(.32, r)).mul(step(r, .6));
      const diamonds = step(abs(r.sub(.46)).mul(9).add(seg(a2, 6).mul(2.4)), .62), core = mix(step(r, .22), step(r, .26).sub(step(length(p.sub(vec2(.07, .05))), .2)), u.ecl), lines = clamp(rings.add(ticks).add(rays.mul(.75)).add(inner).add(diamonds).add(core.mul(.8)), 0, 1);
      const sweep = u.k.mul(1.15), on = step(r, sweep), edge = smoothstep(.16, 0, sweep.sub(r)).mul(on).mul(step(sweep, 1.14)), wash = float(1).sub(r).max(0).mul(.12).mul(step(r, 1)), fl = sin(time.mul(9).add(ang.mul(3))).mul(.08).add(.92);
      return mix(u.c, u.hot, edge.mul(.8)).mul(lines.mul(edge.mul(2.5).add(1)).add(wash)).mul(on).mul(u.a).mul(fl);
    })();
    return { obj: new THREE.Mesh(plane, m), u, busy: false };
  },
  cracks: () => {
    const u = { R: uniform(2), a: uniform(1), heat: uniform(1), k: uniform(0), c: col(), hot: col(), seed: uniform(1) }, m = mat(premult);
    m.colorNode = Fn(() => {
      const p = grid(u.R, CELL * .7).toVar(), r = length(p).toVar(), rn = r.div(u.R).toVar(), ang = atan(p.x, p.y).toVar();
      // main fissures: jagged spokes; the rest: cell edges that shatter near the centre
      const N = 9, wob = mx_noise_float(vec3(r.mul(2.3), floor(ang.mul(N / TAU)), u.seed)).mul(.55).add(mx_noise_float(vec3(p.mul(4), u.seed)).mul(.16)), a = ang.mul(N / TAU).add(wob).add(u.seed), id = floor(a.add(.5)), dl = abs(fract(a.add(.5)).sub(.5)).mul(r.mul(TAU / N)), len = hash(mod(id, N).add(u.seed.mul(13)).add(50)).mul(.5).add(.5);
      const wM = max(float(.15).mul(float(1).sub(rn.div(len))), 0), main = step(dl, wM).mul(step(rn, len));
      const wo = T.mx_worley_noise_vec2(vec3(p.mul(2.1), u.seed)), eg = wo.y.sub(wo.x), wS = max(float(.17).mul(float(1).sub(rn.mul(1.75))), 0), sub = step(eg, wS);
      const crack = clamp(main.add(sub), 0, 1).mul(step(rn, u.k)).toVar(), hot = clamp(u.heat.mul(1.5).sub(rn.mul(.9)).add(mx_noise_float(vec3(p.mul(3), time.mul(.8))).mul(.25)), 0, 1);
      const scorch = smoothstep(1, .15, rn.add(hash(p.x.mul(71).add(p.y.mul(133)).add(700)).mul(.18))).mul(.62).mul(smoothstep(0, .2, u.k)), e = mix(u.c, u.hot, hot.mul(hot)).mul(crack).mul(hot), al = clamp(max(scorch, crack.mul(.92)), 0, 1).mul(u.a);
      return vec4(e.mul(u.a), al);
    })();
    m.opacityNode = null as any; return { obj: new THREE.Mesh(plane, m), u, busy: false };
  },
  pillar: () => {
    const u = { a: uniform(1), c: col(), hot: col(), h: uniform(4), w: uniform(.5), seed: uniform(0), soft: uniform(1) }, m = mat(additive);
    m.colorNode = Fn(() => {
      const y = floor(positionLocal.y.add(.5).mul(u.h).div(CELL * 1.6)).mul(CELL * 1.6).div(u.h), side = floor(positionWorld.x.add(positionWorld.z).div(CELL)), n = hash(side.add(u.seed.mul(31)).add(400)), flow = mx_noise_float(vec3(side.mul(.35), y.mul(u.h).mul(.9).sub(time.mul(5)), u.seed)).mul(.5).add(.5);
      const v = clamp(float(1).sub(y.pow(u.soft)), 0, 1).mul(flow.mul(.75).add(.45)).mul(n.mul(.35).add(.75)); return mix(u.c, u.hot, v.pow(3)).mul(v).mul(u.a).mul(step(abs(normalWorld.y), .5));
    })();
    const g = new THREE.Group(); for (const [s, r] of [[1, 0], [.62, .785], [.3, .3]]) { const b = new THREE.Mesh(box, m); b.scale.set(s, 1, s); b.rotation.y = r; g.add(b); } return { obj: g, u, busy: false };
  },
  orb: () => {
    const u = { a: uniform(1), c: col(), hot: col(), dark: uniform(1), seed: uniform(0), rays: uniform(1), cells: uniform(12), reach: uniform(3), open: uniform(1) }, m = mat(premult);
    m.colorNode = Fn(() => {
      const p = floor(positionLocal.xy.mul(u.reach).mul(u.cells)).add(.5).div(u.cells).toVar(), r = length(p).toVar(), ang = atan(p.x, p.y), out = max(r.sub(1), 0), disc = step(r, 1);
      const n = mx_fractal_noise_float(vec3(cos(ang).mul(2), sin(ang).mul(2), time.mul(.7).add(u.seed)), 3).add(mx_noise_float(vec3(cos(ang).mul(6), sin(ang).mul(6), time.mul(1.4))).mul(.5)), ray = clamp(n.mul(.8).mul(u.rays).add(.55), .06, 2);
      const lim = smoothstep(u.reach, u.reach.mul(.6), r), cor = exp(out.mul(-2.4).div(ray)).mul(1).add(exp(out.mul(-9)).mul(2.2)).mul(lim).mul(float(1).sub(disc)), lv = floor(cor.mul(9).add(.35)).div(9);
      const inside = mix(vec3(0), mix(u.c, u.hot, exp(r.mul(-1.4))).mul(2.2), float(1).sub(u.dark)), rim = smoothstep(.72, 1, r).mul(disc).mul(u.dark).mul(.35);
      return vec4(mix(u.c, u.hot, exp(out.mul(-4))).mul(lv.add(rim)).add(inside.mul(disc)).mul(u.a), disc.mul(max(u.dark, .4)).mul(clamp(u.a.mul(4), 0, 1)));
    })();
    return { obj: new THREE.Mesh(plane, m), u, busy: false };
  },
  trail: () => {
    const N = 72, g = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array(N * 6), 3).setUsage(THREE.DynamicDrawUsage), age = new THREE.BufferAttribute(new Float32Array(N * 4), 2).setUsage(THREE.DynamicDrawUsage), idx: number[] = [];
    for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', pos); g.setAttribute('tuv', age); g.setIndex(idx);
    const u = { a: uniform(1), c: col(), hot: col(), dark: uniform(0), len: uniform(3) }, m = mat(additive), tuv = T.varying(attribute('tuv', 'vec2'));
    m.colorNode = Fn(() => {
      const v = floor(tuv.y.mul(15)).add(.5).div(15), x = floor(tuv.x.mul(26)).add(.5).div(26), n = hash(floor(tuv.x.mul(26)).mul(19.7).add(floor(tuv.y.mul(15)).mul(131.3)).add(300)), keep = step(x.mul(1.12).add(float(1).sub(v).mul(.34)).sub(.1), n.mul(.55).add(.42));
      const edge = smoothstep(.55, 1, v), body = float(1).sub(x).pow(1.35).mul(v.mul(.75).add(.2)); return mix(u.c, u.hot, clamp(edge.mul(float(1).sub(x)).add(float(.12).sub(x).max(0).mul(3)), 0, 1)).mul(body.add(edge.mul(float(1).sub(x)).mul(1.2))).mul(keep).mul(u.a);
    })();
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; return { obj: mesh, u, busy: false, extra: { N, pos, age, g } };
  },
  spikes: () => {
    // stepped obsidian shard, lit, with hot seams
    const parts: THREE.BufferGeometry[] = [[1, 0, .5], [.72, .5, .26], [.44, .76, .16], [.2, .92, .08]].map(([w, y, h], i) => { const b = new THREE.BoxGeometry(w, h, w); b.translate(i ? .06 : 0, y + h / 2, i ? -.04 : 0); return b; }), g = merge(parts);
    const u = { c: col(), base: col(), heat: uniform(1) }, m = new THREE.MeshStandardNodeMaterial({ roughness: .22, metalness: .35 }), p = floor(positionWorld.mul(16)), n = mx_noise_float(p.mul(.16)), seam = step(abs(n), .035).add(smoothstep(.35, .0, T.positionGeometry.y).mul(.35));
    m.colorNode = u.base.mul(hash(p.x.add(p.y.mul(57)).add(p.z.mul(131)).add(9000)).mul(.5).add(.75)); m.emissiveNode = u.c.mul(seam).mul(u.heat);
    const im = new THREE.InstancedMesh(g, m, 48); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return { obj: im, u, busy: false };
  },
};
export function merge(list: THREE.BufferGeometry[]) {
  const P: number[] = [], N: number[] = [], U: number[] = [], I: number[] = []; let o = 0;
  for (const g of list) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); I.push(...[...g.index!.array].map(i => i + o)); o += g.attributes.position.count; g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}

export class ShapePool {
  private pools = new Map<string, Item[]>(); constructor(private parent: THREE.Object3D) { }
  take(kind: string): Item { const l = this.pools.get(kind) ?? []; this.pools.set(kind, l); let it = l.find(i => !i.busy); if (!it) { it = makers[kind](); it.obj.visible = false; it.obj.renderOrder = it.extra?.order ?? (kind === 'orb' ? 6 : kind === 'cracks' ? 2 : 4); this.parent.add(it.obj); l.push(it); } it.busy = true; it.obj.visible = true; return it; }
  free(it: Item) { it.busy = false; it.obj.visible = false; }
  /** Makes sure that many of each kind exist; returns the new ones, still hidden */
  grow(need: Map<string, number>) { const out: THREE.Object3D[] = []; for (const [k, n] of need) if (makers[k]) { const had = this.pools.get(k)?.length ?? 0, its: Item[] = []; for (let i = 0; i < n; i++) its.push(this.take(k)); its.forEach(i => this.free(i)); for (const it of this.pools.get(k)!.slice(had)) out.push(it.obj); } return out; }
  each(kind: string, f: (it: Item) => void) { this.pools.get(kind)?.forEach(f); }
  /** Build and show one of each so the renderer can compile them before the first frame */
  warm(kinds: Iterable<string>) { const items = [...kinds].filter(k => makers[k]).map(kind => ({ kind, it: this.take(kind) })); return { items, undo: () => items.forEach(i => this.free(i.it)) }; }
}

export const setCol = (u: U, ev: VfxEvent, def = '#ff8a22') => { const g = ev.glow ?? 3; (u.c.value as THREE.Color).copy(hex(ev.color ?? def)).multiplyScalar(g); (u.hot.value as THREE.Color).copy(hex(ev.hot ?? '#fff0c0')).multiplyScalar(g * 1.2); };
export abstract class Shape implements Effect {
  age = 0; dur: number; protected it: Item; protected o = new THREE.Vector3(); private rel = Infinity; protected first = true;
  constructor(public ev: VfxEvent, protected pool: ShapePool, kind: string, d = 1) { this.it = pool.take(kind); this.dur = ev.while ? Infinity : ev.dur ?? d; if (this.it.u.hot && this.it.u.c) setCol(this.it.u, ev); }
  update(dt: number, c: Ctx) { this.age += dt; if (this.age >= Math.min(this.dur, this.rel)) return false; this.step(dt, c); this.first = false; return true; }
  protected env(i: number, o: number) { return envelope(this.age, Math.min(this.dur, this.rel), this.ev.in ?? i, this.ev.out ?? o); }
  protected abstract step(dt: number, c: Ctx): void; end() { this.pool.free(this.it); } release() { this.rel = this.age + (this.ev.out ?? .35); if (!isFinite(this.dur)) this.dur = this.rel; }
}

export class Ring extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'ring', .7); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, k = this.age / this.dur, u = it.u, r1 = ev.r1 ?? 3, r = (ev.r0 ?? .2) + (r1 - (ev.r0 ?? .2)) * (ev.ease === 'linear' ? k : outExpo(k * .9));
    if (this.first || ev.follow) { c.point(ev.bone, ev.pos as V3, this.o, true); u.seed.value = c.rnd() * 90; if (ev.ground !== false && !ev.rot) this.o.y = c.ground + .03; }
    it.obj.position.copy(this.o); if (ev.move) it.obj.position.addScaledVector(W.set(...(ev.move as V3)), outCubic(k)); const rt = (ev.rot ?? [-90, 0, 0]) as V3; it.obj.rotation.set(rt[0] * Math.PI / 180, rt[1] * Math.PI / 180, rt[2] * Math.PI / 180, 'YXZ');
    const f = it.extra.f as THREE.Mesh, wl = it.extra.wl as THREE.Mesh; u.R.value = r1 + .1; f.scale.setScalar(r1 + .1); u.r.value = r; u.w.value = (ev.width ?? .6) * (1 - k * .45); u.arc.value = ev.arc ? ev.arc * Math.PI / 360 : 10; u.a.value = (1 - k) ** 1.5 * smooth(this.age / (ev.in ?? .03));
    wl.visible = !!ev.wall; if (ev.wall) { const h = ev.wall * (1 - k * .5); u.h.value = h; wl.rotation.x = Math.PI / 2; wl.scale.set(r, h, r); wl.position.z = h / 2; }
  }
}
export class Sigil extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'sigil', 2); }
  protected step(dt: number, c: Ctx) { const { ev, it } = this, u = it.u, R = ev.radius ?? 2; if (this.first) { c.point(ev.bone, ev.pos as V3, this.o, true); if (!ev.air) this.o.y = c.ground + .025; u.rot.value = 0; u.ecl.value = ev.eclipse ? 1 : 0; } it.obj.position.copy(this.o); if (ev.rot) it.obj.rotation.set(...(ev.rot as V3).map(x => x * Math.PI / 180) as V3, 'YXZ'); else it.obj.rotation.set(-Math.PI / 2, 0, 0); u.R.value = R; it.obj.scale.setScalar(R); u.k.value = outCubic(this.age / (ev.sweep ?? .6)); u.rot.value += dt * (ev.spin ?? .3); u.a.value = this.env(.12, .5); }
}
export class Cracks extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'cracks', 3); }
  protected step(_: number, c: Ctx) { const { ev, it } = this, u = it.u, R = ev.radius ?? 2; if (this.first) { c.point(ev.bone, ev.pos as V3, this.o, true); this.o.y = c.ground + .02; u.seed.value = Math.floor(c.rnd() * 9) + 1; it.obj.rotation.set(-Math.PI / 2, 0, c.rnd() * 6); } it.obj.position.copy(this.o); it.obj.scale.setScalar(R); u.R.value = R; u.k.value = outExpo(this.age / (ev.grow ?? .35)) * 1.02; u.heat.value = 1 - smooth(this.age / (ev.cool ?? this.dur * .85)); u.a.value = this.env(0, this.dur * .5); }
}
export class Pillar extends Shape {
  constructor(ev: VfxEvent, p: ShapePool, private i = 0, private n = 1) { super(ev, p, 'pillar', .8); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, delay = (ev.stagger ?? 0) * this.i, a = this.age - delay, h = ev.height ?? 5, w = ev.width ?? .4;
    if (this.first) { this.dur += delay; c.point(ev.bone, ev.pos as V3, this.o, true); if (!ev.air) this.o.y = c.ground; if (this.n > 1) { const an = (this.i / this.n + (ev.turn ?? 0)) * TAU; this.o.x += Math.sin(an) * (ev.ring ?? 2); this.o.z += Math.cos(an) * (ev.ring ?? 2); } u.seed.value = c.rnd() * 40; u.soft.value = ev.soft ?? .7; it.obj.rotation.y = c.rnd() * 3; }
    it.obj.visible = a > 0; if (a <= 0) return; const g = outExpo(a / (ev.rise ?? .16)), life = this.dur - delay, f = envelope(a, life, .02, ev.out ?? life * .7), ww = w * (.35 + .65 * f); u.h.value = h; it.obj.position.set(this.o.x, this.o.y + h * g / 2, this.o.z); it.obj.scale.set(ww, h * g, ww); u.w.value = ww; u.a.value = f;
  }
}
export class Beam extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'pillar', .5); }
  protected step(_: number, c: Ctx) { const { ev, it } = this, u = it.u; c.point(ev.bone, ev.pos as V3, W, false); c.point(ev.to, ev.toPos as V3, W2, !ev.to); const L = W.distanceTo(W2) || .01, w = (ev.width ?? .2) * this.env(.05, .25); it.obj.position.copy(W).add(W2).multiplyScalar(.5); it.obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), W2.clone().sub(W).divideScalar(L)); it.obj.scale.set(w, L, w); u.h.value = L; u.soft.value = ev.soft ?? 6; u.a.value = this.env(.05, .25); }
}
export class Orb extends Shape {
  private r = 0;
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'orb', 1); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u; if (this.first) u.seed.value = c.rnd() * 30; place(ev, this.age, c, this.o); const k = isFinite(this.dur) ? this.age / this.dur : 1, r0 = ev.r0 ?? ev.radius ?? .3, r1 = ev.r1 ?? ev.radius ?? .3;
    this.r = (r0 + (r1 - r0) * (ev.ease === 'in' ? k ** 3 : smooth(sat(k / (ev.grow ?? 1))))) * (1 + Math.sin(this.age * 9) * (ev.pulse ?? .03)) * (ev.pop ? outExpo(this.age / .2) : 1); u.reach.value = ev.reach ?? 3; u.cells.value = Math.max(3.5, Math.min(26, this.r / (ev.cell ?? .045))); u.dark.value = ev.dark ?? 1; u.rays.value = ev.rays ?? 1; const b = ev.body ? Math.min(1.7, c.bodyGlow) : 1; u.a.value = this.env(.2, .3) * b; if (ev.body) this.r *= sat(b * 1.6); const sz = c.size(ev.bone); this.r *= sz; u.a.value *= smooth(sz * 1.5); it.obj.visible = sz > .02;
    it.obj.position.copy(this.o); it.obj.scale.setScalar(Math.max(.001, this.r * (ev.reach ?? 3) * (isFinite(this.dur) || this.ev.while ? (.6 + .4 * u.a.value) : 1)));
  }
  face(cam: THREE.Camera) { this.it.obj.quaternion.copy(cam.quaternion); const f = this.ev.front ?? .5; if (f) { W.setFromMatrixPosition(cam.matrixWorld).sub(this.o).normalize(); this.it.obj.position.copy(this.o).addScaledVector(W, this.r * f); } }
}
export class Trail extends Shape {
  private s: { a: THREE.Vector3; b: THREE.Vector3; t: number }[] = [];
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'trail', .3); this.dur += ev.life ?? .28; }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, life = ev.life ?? .28, { N, pos, age, g } = it.extra, on = this.age < this.dur - life;
    if (on) this.s.unshift({ a: c.point(ev.from, ev.a as V3, new THREE.Vector3()), b: c.point(ev.bone, ev.b as V3, new THREE.Vector3()), t: this.age });
    while (this.s.length && this.age - this.s[this.s.length - 1].t > life) this.s.pop();
    // Catmull-Rom between samples so fast swings stay round at any frame rate
    const S = this.s, n = S.length, P = pos.array as Float32Array, A = age.array as Float32Array; let w = 0; const sub = n > 1 ? Math.max(1, Math.min(6, Math.floor((N - 1) / (n - 1)))) : 1;
    for (let i = 0; i < n && w < N; i++) for (let q = 0; q < (i < n - 1 ? sub : 1) && w < N; q++) {
      const f = q / sub, p0 = S[Math.max(0, i - 1)], p1 = S[i], p2 = S[Math.min(n - 1, i + 1)], p3 = S[Math.min(n - 1, i + 2)], f2 = f * f, f3 = f2 * f, k0 = -.5 * f3 + f2 - .5 * f, k1 = 1.5 * f3 - 2.5 * f2 + 1, k2 = -1.5 * f3 + 2 * f2 + .5 * f, k3 = .5 * f3 - .5 * f2, x = sat((this.age - (p1.t + (p2.t - p1.t) * f)) / life);
      W.set(0, 0, 0).addScaledVector(p0.a, k0).addScaledVector(p1.a, k1).addScaledVector(p2.a, k2).addScaledVector(p3.a, k3); W2.set(0, 0, 0).addScaledVector(p0.b, k0).addScaledVector(p1.b, k1).addScaledVector(p2.b, k2).addScaledVector(p3.b, k3); W.toArray(P, w * 6); W2.toArray(P, w * 6 + 3); A[w * 4] = x; A[w * 4 + 1] = 0; A[w * 4 + 2] = x; A[w * 4 + 3] = 1; w++;
    }
    pos.needsUpdate = age.needsUpdate = true; g.setDrawRange(0, Math.max(0, w - 1) * 6); it.obj.visible = w > 1; it.u.a.value = 1;
  }
}
export class Spikes extends Shape {
  private list: { x: number; z: number; h: number; w: number; d: number; tx: number; tz: number; r: number }[] = [];
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'spikes', 1.6); this.it.u.c.value.copy(hex(ev.color ?? '#ff7a1a')).multiplyScalar(ev.glow ?? 4); this.it.u.base.value.set(ev.base ?? '#17121f'); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, im = it.obj as THREE.InstancedMesh, n = Math.min(48, ev.count ?? 14), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3();
    if (this.first) { c.point(ev.bone, ev.pos as V3, this.o, true); const arc = (ev.arc ?? 360) * Math.PI / 180, R = ev.radius ?? 1; for (let i = 0; i < n; i++) { const a = -arc / 2 + arc * (i + .5) / n + (c.rnd() - .5) * .3, q = c.range(R), big = c.rnd(); this.list.push({ x: Math.sin(a) * q, z: Math.cos(a) * q, h: c.range(ev.height ?? [.5, 1.3]), w: .1 + big * .14, d: (ev.wave ?? .08) * q + c.rnd() * .05, tx: Math.cos(a) * (.25 + c.rnd() * .5), tz: -Math.sin(a) * (.25 + c.rnd() * .5), r: c.rnd() * 6 }); } }
    this.list.forEach((s, i) => { const a = this.age - s.d, up = a <= 0 ? 0 : a < .16 ? outCubic(a / .12) * 1.12 : 1.12 - .12 * smooth((a - .16) / .12), dn = smooth((this.dur - this.age - s.d * .4) / .35), k = Math.max(.0001, up * dn); E.set(s.tx * .75, 0, s.tz * .75); Q.setFromEuler(E); M.compose(W.set(this.o.x + s.x, c.ground - .06, this.o.z + s.z), Q, S.set(s.w * (.5 + .5 * k), s.h * k, s.w * (.5 + .5 * k))); im.setMatrixAt(i, M); }); im.count = n; im.instanceMatrix.needsUpdate = true; it.u.heat.value = 1 - smooth(this.age / (this.dur * .8)) * .85;
  }
}
void If; void Discard; void min; void inUse; function inUse() { }
