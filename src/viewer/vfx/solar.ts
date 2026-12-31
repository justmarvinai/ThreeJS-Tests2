/**
 * Large effects around light and heat: a boiling sun that can be eclipsed, solid blades that fly in formation, loops of plasma, and molten cuts in the
 * ground that cool down. Same rules as hero.ts: one pixel grid, pooled, driven by the effect's own age, and nothing here knows about a single champion.
 */
import * as THREE from 'three/webgpu';
import type { VfxEvent } from '../../data/library';
import { Fn, abs, atan, attribute, clamp, cos, cross, exp, float, floor, fract, hash, instancedBufferAttribute, length, max, min, mix, mx_noise_float, normalize, positionGeometry, positionLocal, positionWorld, select, sin, smoothstep, sqrt, step, uniform, varying, vec2, vec3, vec4 } from '../tsl';
import T from '../tsl';
import { CELL, Shape, ShapePool, TAU, col, makers, mat, premult } from './shapes';
import { boxes, inst, many, seeded, setC, sq, whole, type B9 } from './kit';
import { inCubic, outCubic, outExpo, place, sat, smooth, type Ctx, type V3 } from './util';

const D = Math.PI / 180;
/** A number that changes over time: 3, or [[seconds, value], ...] with soft steps in between */
type Keys = number | [number, number][];
const keyed = (k: Keys | undefined, t: number, def: number) => { if (k === undefined) return def; if (typeof k === 'number') return k; if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * smooth((t - k[i - 1][0]) / Math.max(1e-4, k[i][0] - k[i - 1][0])); return k[k.length - 1][1]; };

// ---------------------------------------------------------------- a sun
makers.sun = () => {
  const u = { a: uniform(1), cool: col(), mid: col(), hot: col(), halo: col(), black: col(), t: uniform(0), turn: uniform(0), cells: uniform(24), reach: uniform(2.4), cover: uniform(new THREE.Vector2(9, 9)), dark: uniform(0), loops: uniform(.5), corona: uniform(1), burst: uniform(0), low: uniform(1) }, m = mat(premult);
  m.colorNode = Fn(() => {
    const p = floor(positionLocal.xy.mul(u.reach).mul(u.cells)).add(.5).div(u.cells).toVar(), r = length(p).toVar(), disc = step(r, 1).toVar(), z = sqrt(max(float(1).sub(sq(r)), 0)), c = cos(u.turn), s = sin(u.turn), q = vec3(p.x.mul(c).add(z.mul(s)), p.y, z.mul(c).sub(p.x.mul(s))).toVar(), di = hash(p.x.mul(913).add(p.y.mul(371)).add(900)).sub(.5);
    // the surface: cells that boil up bright and sink dark along their edges, with spots where it is cooler
    const w = T.mx_worley_noise_vec2(q.mul(3.3).add(vec3(0, u.t.mul(.1), u.t.mul(.22)))), n = mx_noise_float(q.mul(1.8).add(vec3(u.t.mul(.1), 3, u.t.mul(.16)))), n2 = mx_noise_float(q.mul(6).add(vec3(5, u.t.mul(-.5), 1)));
    const heat = smoothstep(0, .36, w.y.sub(w.x)).mul(.44).add(.14).add(n2.mul(.24)).sub(smoothstep(.3, .52, n).mul(.7)).add(z.mul(.26)).add(di.mul(.1)), lv = floor(clamp(heat, 0, .999).mul(6)).div(5), face = mix(mix(u.cool, u.mid, smoothstep(0, .5, lv)), u.hot, smoothstep(.45, 1, lv)), body = mix(u.cool, face, smoothstep(.08, .5, z));
    // what stands around it: short rays, a soft halo, and loops of light held by nothing
    const ang = atan(p.x, p.y), ca = cos(ang), sa = sin(ang), out = max(r.sub(1), 0), ray = clamp(mx_noise_float(vec3(ca.mul(2.2), sa.mul(2.2), u.t.mul(.22))).mul(.9).add(mx_noise_float(vec3(ca.mul(7), sa.mul(7), u.t.mul(.4).add(8))).mul(.7)).add(.62), .1, 2), lim = smoothstep(u.reach.sub(1), u.reach.sub(1).mul(.4), out);
    const cor = exp(out.mul(-10)).mul(1.1).add(exp(out.mul(-2.6).div(ray)).mul(.5).mul(u.corona)).mul(lim).mul(mix(float(1), smoothstep(0, 1.6, positionWorld.y), u.low)), hl = floor(cor.mul(10).add(di.mul(.9)).add(.2)).div(10).max(0);
    let lp: any = float(0); for (let i = 0; i < 6; i++) { const a = i * 1.047 + .35 + (i % 2) * .3, h = u.loops.mul(sin(u.t.mul(.7).add(i * 2.1)).mul(.09).add(.3 - (i % 3) * .06)), W = .16 - (i % 3) * .03, d = p.sub(vec2(Math.sin(a) * .97, Math.cos(a) * .97)), x = d.x.mul(Math.cos(a)).sub(d.y.mul(Math.sin(a))), y = d.x.mul(Math.sin(a)).add(d.y.mul(Math.cos(a))), e = length(vec2(x.div(W), y.div(max(h, .001)))); const torn = step(.2, hash(floor(atan(x.div(W), y.div(max(h, .001))).mul(5)).add(floor(u.t.mul(9))).add(i * 31 + 700))); lp = max(lp, step(abs(e.sub(1)), .24).mul(step(0, y)).mul(step(.02, h)).mul(torn)); }
    const cov = step(length(p.sub(u.cover)), .995).mul(u.dark).mul(step(r, 1.02)), rim = step(length(p.sub(u.cover)), 1.05).mul(u.dark).mul(disc).sub(cov).max(0);
    const light = body.mul(disc).add(u.halo.mul(hl).mul(float(1).sub(disc))).add(u.hot.mul(lp).mul(.8)).add(u.hot.mul(u.burst).mul(max(disc, hl)));
    return vec4(mix(light, u.black, cov).add(u.hot.mul(rim).mul(.4)).mul(u.a), max(disc, cov).mul(u.a));
  })();
  return { obj: new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), u, busy: false, extra: { order: 5 } };
};
/** size: radius, or [[seconds, radius], ...]. cover: [[seconds, 0 clear .. 1 total], ...] slides a black disc over it from `side` degrees. loops, corona: 0..2 (also over time). burst: [[s, 0..1]] turns white. cool, mid, hot, halo, black: colours. glow, haloGlow, turn, boil (speed), reach, path, body (shrinks away with its bone) */
export class Sun extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'sun', 3); const u = this.it.u, g = ev.glow ?? 1.5; setC(u.cool, ev.cool ?? '#b03004', g * .8); setC(u.mid, ev.mid ?? '#ff8a14', g); setC(u.hot, ev.hot ?? '#ffe7a0', g * 1.1); setC(u.halo, ev.halo ?? '#ff9a30', ev.haloGlow ?? g * .7); setC(u.black, ev.black ?? '#05030a'); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age, R = Math.max(.01, keyed(ev.size as Keys, a, 1) * (ev.body ? c.size(ev.bone) : 1)), k = keyed(ev.cover as Keys, a, 0), s = (ev.side ?? 62) * D, off = (1 - k) * 2.12;
    place(ev, a, c, this.o); it.obj.position.copy(this.o); u.reach.value = ev.reach ?? 2.4; it.obj.scale.setScalar(R * u.reach.value); u.cells.value = Math.max(4, Math.min(34, R / (ev.cell ?? .1))); u.t.value = a * (ev.boil ?? 1) + (ev.seed ?? 0); u.turn.value = a * (ev.turn ?? 5) * D;
    u.dark.value = ev.cover && k > .001 ? 1 : 0; u.cover.value.set(Math.sin(s) * off, Math.cos(s) * off); u.loops.value = keyed(ev.loops as Keys, a, .7); u.corona.value = keyed(ev.corona as Keys, a, 1) * (1 + 1.3 * smooth((k - .8) / .2)); u.burst.value = keyed(ev.burst as Keys, a, 0); u.low.value = ev.air ? 0 : 1; u.a.value = this.env(.12, .2);
  }
  face(cam: THREE.Camera) { this.it.obj.quaternion.copy(cam.quaternion); }
}

// ---------------------------------------------------------------- solid blades in formation
const BLADE = (): B9[] => [[0, .02, 0, .32, .06, .12, 0], [0, .02, 0, .1, .1, .2, 2, 0, 0], [0, -.07, 0, .06, .14, .06, 1], [0, -.15, 0, .1, .05, .1, 0], [.17, .07, 0, .05, .13, .06, 0, 0, -28], [-.17, .07, 0, .05, .13, .06, 0, 0, 28], [0, .27, 0, .2, .46, .055, 3], [0, .28, 0, .1, .44, .085, 1], [0, .28, 0, .026, .4, .1, 2], [0, .6, 0, .155, .24, .05, 3], [0, .6, 0, .07, .2, .078, 1], [0, .59, 0, .022, .16, .092, 2], [0, .79, 0, .11, .18, .045, 3], [0, .92, 0, .066, .12, .04, 3], [0, 1, 0, .03, .07, .034, 2]];
makers.blades = () => {
  const N = 24, g = boxes(BLADE()), dyn = (k: number) => new THREE.InstancedBufferAttribute(new Float32Array(N * k), k).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute, pa = dyn(4), qa = dyn(4), ka = dyn(4), P = instancedBufferAttribute(pa), Q = instancedBufferAttribute(qa), K = instancedBufferAttribute(ka), part = attribute('part', 'float'); // P = place and size. Q = quaternion. K = heat, how much is there (0..1), number, light
  const u = { gold: col(), dark: col(), light: col(), hot: col() }, m = new THREE.MeshStandardNodeMaterial({ roughness: .34, metalness: .85, flatShading: true });
  const turn = (v: any) => v.add(cross(Q.xyz, cross(Q.xyz, v).add(v.mul(Q.w))).mul(2)); m.positionNode = turn(positionGeometry.mul(P.w)).add(P.xyz);
  const vp = whole(varying(part)), L = varying(positionGeometry), S = varying(P.w), H = varying(K.x), A = varying(K.y), I = varying(K.z), G = varying(K.w), px = floor(L.mul(S.mul(11))), n = hash(px.x.mul(17).add(px.y.mul(59)).add(px.z.mul(113)).add(I.mul(31)).add(9000)).toVar(), row = step(.5, fract(px.y.mul(.25))).mul(.12).add(.94), edge = step(.36, abs(L.x).div(select(L.y.greaterThan(.7), float(.12), select(L.y.greaterThan(.49), float(.16), float(.205)))));
  m.colorNode = select(vp.equal(1), u.dark, select(vp.equal(3), u.gold.mul(edge.mul(.55).add(.78)), u.gold.mul(.8))).mul(n.mul(.26).add(.84)).mul(row); m.metalnessNode = select(vp.equal(2), float(0), float(.85));
  const live = n.lessThan(A), rim = step(A.sub(n), .13).mul(step(A, .995)); m.maskNode = live; m.emissiveNode = u.light.mul(select(vp.equal(2), G, float(0))).add(mix(u.light, u.hot, H).mul(H.mul(1.6))).add(u.hot.mul(rim).mul(1.4));
  const mesh = new THREE.Mesh(many(g, N), m); mesh.frustumCulled = false; mesh.receiveShadow = true; return { obj: mesh, u, busy: false, extra: { N, pa, qa, ka, order: 0 } };
};
const Qa = new THREE.Quaternion(), Qb = new THREE.Quaternion(), Qc = new THREE.Quaternion(), Eu = new THREE.Euler(), Pa = new THREE.Vector3(), Pb = new THREE.Vector3(), Mx = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
/**
 * form: where blade number f (0..1) belongs. 'dial': like the hours on a clock face standing at `pos` (r, turn, tilt [x, y] in degrees), tips outwards. 'down': a ring at `pos`, tips to the ground (lean: tips inwards).
 * 'row': side by side along x (gap). `turn` in degrees, `arc` for less than a full circle
 */
type Move = { at: number; form?: 'dial' | 'down' | 'row'; pos: V3; r?: number; turn?: number; tilt?: [number, number]; lean?: number; arc?: number; gap?: number; dur?: number; stagger?: number; ease?: string; rise?: number; order?: 'mix' | 'even' };
const stand = (mv: Move, i: number, n: number, p: THREE.Vector3, q: THREE.Quaternion) => {
  const arc = mv.arc ?? 360, f = arc >= 360 ? i / n : n > 1 ? i / (n - 1) - .5 : 0, an = (f * arc + (mv.turn ?? 0)) * D, r = mv.r ?? 3, [x, y, z] = mv.pos;
  if (mv.form === 'dial') { p.set(-Math.sin(an) * r, Math.cos(an) * r, 0); Qc.setFromEuler(Eu.set((mv.tilt?.[0] ?? 0) * D, (mv.tilt?.[1] ?? 0) * D, 0, 'YXZ')); p.applyQuaternion(Qc); p.x += x; p.y += y; p.z += z; q.setFromAxisAngle(Z.set(0, 0, 1), an).premultiply(Qc); return; }
  if (mv.form === 'row') { p.set(x + (i - (n - 1) / 2) * (mv.gap ?? 1.4), y, z); q.setFromAxisAngle(Z.set(0, 0, 1), Math.PI + (mv.lean ?? 0) * D * ((i - (n - 1) / 2) / n)); return; }
  p.set(x - Math.sin(an) * r, y, z + Math.cos(an) * r); const l = (mv.lean ?? 0) * D; Y.set(Math.sin(an) * Math.sin(l), -Math.cos(l), -Math.cos(an) * Math.sin(l)).normalize(); X.set(Math.cos(an), 0, Math.sin(an)); Z.crossVectors(X, Y).normalize(); X.crossVectors(Y, Z); q.setFromRotationMatrix(Mx.makeBasis(X, Y, Z));
};
const mixUp = (i: number, n: number) => (i * 7) % (n % 7 ? n : n + 1); // an order that never goes round in a circle
/** count, size (length in metres), moves: [{ at, form, pos, r, ..., dur, stagger, ease }] one formation after the other, start: { stagger, dur } how they appear, tick: seconds per step of the clock, bob, colors: gold, dark, light, hot. lamp, out: seconds to burn away, heat: [[s, 0..1]] */
export class Blades extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'blades', 3); const u = this.it.u; setC(u.gold, ev.gold ?? '#d8a040'); setC(u.dark, ev.dark ?? '#1a1430'); setC(u.light, ev.color ?? '#ff8a1e', ev.lamp ?? 3); setC(u.hot, ev.hot ?? '#fff0b8', ev.lamp ?? 3); (this.it.obj as any).geometry.instanceCount = Math.min(this.it.extra.N, ev.count ?? 12); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, { N, pa, qa, ka } = it.extra, n = Math.min(N, ev.count ?? 12), M = ev.moves as Move[], a = this.age, S = ev.size ?? 3, st = ev.start ?? {}, out = ev.out ?? .6, H = keyed(ev.heat as Keys, a, 0), tick = ev.tick ? (Math.floor(a / ev.tick) + outExpo((a % ev.tick) / ev.tick * 3)) * 360 / n : 0;
    for (let i = 0; i < n; i++) {
      const num = mixUp(i, n), born = sat((a - (st.order === 'mix' ? num : i) * (st.stagger ?? .04)) / (st.dur ?? .3)); let heat = Math.max(H, 1 - born), first = true;
      for (const mv of M) {
        const late = (mv.order === 'mix' ? num : i) * (mv.stagger ?? 0), t = a - mv.at - late; if (first) { stand({ ...mv, turn: (mv.turn ?? 0) + (mv.form === 'dial' ? tick : 0) }, i, n, Pa, Qa); first = false; continue; } if (t <= 0) break;
        const k = sat(t / (mv.dur ?? .5)), e = mv.ease === 'in' ? inCubic(k) : mv.ease === 'out' ? outCubic(k) : smooth(k); stand({ ...mv, turn: (mv.turn ?? 0) + (mv.form === 'dial' ? tick : 0) }, i, n, Pb, Qb); Pa.lerp(Pb, e); Pa.y += Math.sin(k * Math.PI) * (mv.rise ?? 0); Qa.slerp(Qb, smooth(sat(t / (mv.dur ?? .5) * 1.25)));
        if (mv.ease === 'in' && k >= 1) heat = Math.max(heat, Math.exp(-(t - (mv.dur ?? .5)) * 5) * .8); // fresh out of the sky and into the stone
      }
      const bob = (ev.bob ?? 0) * Math.sin(a * 2.2 + i * 1.9), end = isFinite(this.dur) ? sat((this.dur - a - num * .012) / out) : 1; pa.setXYZW(i, Pa.x, Math.max(c.ground - S, Pa.y + bob), Pa.z, S * outCubic(born)); qa.setXYZW(i, Qa.x, Qa.y, Qa.z, Qa.w); ka.setXYZW(i, heat, end >= 1 ? 1.01 : end, i, 1);
    }
    pa.needsUpdate = qa.needsUpdate = ka.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- loops of plasma that leave the ground and come back to it
makers.loops = () => {
  const LOOPS = 26, SEG = 76, N = LOOPS * SEG, A = new Float32Array(N * 4), r4 = seeded(LOOPS, 4, 77); for (let i = 0; i < LOOPS; i++) for (let j = 0; j < SEG; j++) A.set([j / (SEG - 1), i, r4[i * 4], r4[i * 4 + 1]], (i * SEG + j) * 4);
  const I = inst(A, 4), J = inst(seeded(N, 4, 31), 4), u = { a: uniform(1), c: col(), mid: col(), hot: col(), r: uniform(2), h: uniform(2), span: uniform(1), lean: uniform(.5), k: uniform(1), t: uniform(0), size: uniform(.12), n: uniform(12), out: uniform(0), seed: uniform(0), arc: uniform(1), dirs: uniform(1) }, m = new THREE.MeshBasicNodeMaterial({ fog: false });
  const s = I.x, id = I.y, bend = sin(s.mul(3.14159)), late = clamp(u.k.mul(1.5).sub(I.w.mul(.5)), 0, 1), head = late.mul(1.02), flow = fract(s.mul(3).sub(u.t.mul(I.z.mul(.8).add(.9))).add(I.w.mul(7))), on = step(s, head).mul(step(id, u.n.sub(.5))).mul(step(u.out.mul(1.05), J.w.mul(.7).add(bend.mul(.3))));
  m.positionNode = Fn(() => {
    const a0 = id.div(max(u.n, 1)).add(I.z.mul(.06)).mul(u.arc).add(u.seed).mul(TAU), a1 = a0.add(u.span.mul(I.w.mul(.7).add(.6)).mul(u.dirs)), A0 = vec3(sin(a0), 0, cos(a0)).mul(u.r), A1 = vec3(sin(a1), 0, cos(a1)).mul(u.r.mul(I.z.mul(.5).add(.8))), mid = normalize(vec3(sin(mix(a0, a1, .5)), 0, cos(mix(a0, a1, .5)))), H = u.h.mul(I.w.mul(.7).add(.5)).mul(late.mul(.5).add(.5)), wob = vec3(mx_noise_float(vec3(s.mul(5), id, u.t.mul(1.3))), mx_noise_float(vec3(s.mul(5), id.add(40), u.t.mul(1.3))), mx_noise_float(vec3(s.mul(5), id.add(80), u.t.mul(1.3)))).mul(.3).mul(bend);
    const c = mix(A0, A1, s).add(mid.mul(bend.mul(H).mul(u.lean))).add(vec3(0, bend.pow(.75).mul(H), 0)).add(wob).add(vec3(0, u.out.mul(u.h).mul(.35), 0)).add(J.xyz.sub(.5).mul(u.size).mul(.8)), sz = u.size.mul(J.w.mul(.6).add(.7)).mul(bend.mul(.5).add(.75)).mul(flow.mul(.5).add(.7)).mul(float(1).sub(u.out.mul(.6))).mul(on);
    return positionGeometry.mul(sz).add(c);
  })();
  const f = varying(flow), b = varying(J.w); m.colorNode = mix(mix(u.c, u.mid, smoothstep(.1, .55, f)), u.hot, smoothstep(.62, .95, f)).mul(b.mul(.3).add(.8)).mul(u.a);
  const mesh = new THREE.Mesh(many(new THREE.BoxGeometry(1, 1, 1), N), m); mesh.frustumCulled = false; return { obj: mesh, u, busy: false, extra: { LOOPS, order: 0 } };
};
/** count (up to 26), r (radius they stand on, also [[s, r]]), height, arc ([from, to] in degrees like in `scar`), span (degrees from foot to foot), lean (0 upright .. 1 outwards), draw (seconds to rise), size (cube), color, mid, hot, glow, out: seconds to tear apart */
export class Loops extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'loops', 1.6); const u = this.it.u, g = ev.glow ?? 1.6; setC(u.c, ev.color ?? '#c83a06', g); setC(u.mid, ev.mid ?? '#ff8a14', g); setC(u.hot, ev.hot ?? '#fff0b8', g * 1.2); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age; if (this.first) { const A = ev.arc as [number, number] | undefined; u.seed.value = A ? -A[0] / 360 : c.rnd(); u.arc.value = A ? (A[0] - A[1]) / 360 : 1; u.dirs.value = A ? Math.sign(A[0] - A[1]) : 1; } if (this.first || ev.follow || ev.path) { place({ ...ev, flat: ev.flat ?? true }, a, c, this.o); if (!ev.air) this.o.y = c.ground; } it.obj.position.copy(this.o);
    u.r.value = keyed(ev.r as Keys, a, 2); u.h.value = ev.height ?? 2; u.span.value = (ev.span ?? 50) * D; u.lean.value = ev.lean ?? .5; u.k.value = sat(a / (ev.draw ?? .4)); u.t.value = a * (ev.speed ?? 1); u.size.value = ev.size ?? .12; u.n.value = Math.min(it.extra.LOOPS, ev.count ?? 12); u.out.value = isFinite(this.dur) ? 1 - sat((this.dur - a) / (ev.out ?? .6)) : 0; u.a.value = 1;
  }
}

// ---------------------------------------------------------------- a cut in the ground that cools from white to black
makers.scar = () => {
  const SEG = 72, g = new THREE.BufferGeometry(), p: number[] = [], id: number[] = []; for (let i = 0; i <= SEG; i++) p.push(i / SEG, 0, 0, i / SEG, 1, 0); for (let i = 0; i < SEG; i++) { const a = i * 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id);
  const u = { a: uniform(1), c: col(), mid: col(), hot: col(), crust: col(), A: uniform(new THREE.Vector3()), B: uniform(new THREE.Vector3()), arc: uniform(new THREE.Vector4()), line: uniform(0), w: uniform(.5), len: uniform(5), age: uniform(0), draw: uniform(.2), cool: uniform(1.4), flow: uniform(0), seed: uniform(0) }, m = mat(premult), s = positionGeometry.x, v = positionGeometry.y; // arc = radius, from, to, squeeze
  m.positionNode = Fn(() => { const an = mix(u.arc.y, u.arc.z, s), rad = u.arc.x.add(v.sub(.5).mul(u.w)), onArc = vec3(sin(an).mul(rad), 0, cos(an).mul(rad)).add(u.A), d = u.B.sub(u.A), side = normalize(vec3(d.z, 0, d.x.negate()).add(vec3(0, 0, .00001))), onLine = mix(u.A, u.B, s).add(side.mul(v.sub(.5).mul(u.w))); return mix(onArc, onLine, u.line); })();
  const vs = varying(s), vv = varying(v); m.colorNode = Fn(() => {
    const C = CELL * .8, x = floor(vs.mul(u.len).add(u.age.mul(u.flow)).div(C)), sq0 = x.mul(C).sub(u.age.mul(u.flow)).div(u.len), y = floor(vv.sub(.5).mul(u.w).div(C)).add(.5).mul(C).div(u.w).mul(2), n = mx_noise_float(vec3(x.mul(.21), u.seed, 1)).mul(.5).add(.5), n2 = hash(x.mul(3.1).add(y.mul(217)).add(5000)), wid = sin(clamp(sq0, .004, .996).mul(3.14159)).pow(.45).mul(n.mul(.55).add(.5)), wid2 = mix(wid, n.mul(.55).add(.5).mul(smoothstep(1, .55, sq0)), step(.001, abs(u.flow)));
    const e = abs(y).div(max(wid2, .01)), inside = step(e, 1), old = mix(u.age.sub(sq0.mul(u.draw)), sq0.mul(u.cool), step(.001, abs(u.flow))), temp = clamp(float(1).sub(old.div(u.cool)).add(n2.sub(.5).mul(.16)), 0, 1), on = step(sq0, mix(u.age.div(u.draw), float(1), step(.001, abs(u.flow)))), h = temp.mul(float(1.15).sub(e.mul(.75))).toVar(), lv = floor(clamp(h, 0, .999).mul(7)).div(6);
    const glow = mix(mix(u.c.mul(lv.mul(2)), u.mid, smoothstep(.3, .6, lv)), u.hot, smoothstep(.62, .95, lv)).mul(step(.08, h)), halo = smoothstep(1.7, 1, e).mul(float(1).sub(inside)).mul(temp).mul(.35);
    return vec4(glow.mul(inside).add(u.crust.mul(inside)).add(u.mid.mul(halo).mul(.5)).mul(on).mul(u.a), inside.mul(.92).mul(on).mul(u.a));
  })();
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; return { obj: mesh, u, busy: false, extra: { order: 2 } };
};
/** Either arc: [radius, from, to] in degrees around `pos` (0 = forward, positive = towards the champion's right), or a line from `pos`/`bone` to `toPos`/`to`. width, draw (seconds to cut it), cool (seconds until it is black), flow (metres a second: the ground runs past under a tip that is being dragged), color, mid, hot */
export class Scar extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'scar', 2.4); const u = this.it.u, g = ev.glow ?? 1.6; setC(u.c, ev.color ?? '#a81c02', g * .7); setC(u.mid, ev.mid ?? '#ff7a10', g); setC(u.hot, ev.hot ?? '#fff0b8', g * 1.2); setC(u.crust, ev.crust ?? '#0c0608'); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, y = c.ground + .03 + (ev.lift ?? 0); if (this.first) u.seed.value = c.rnd() * 60;
    if (this.first || ev.follow) { c.point(ev.bone, ev.pos as V3, u.A.value, ev.flat ?? true); u.A.value.y = y; if (ev.arc) { const [r, a0, a1] = ev.arc as V3; u.line.value = 0; u.arc.value.set(r, -a0 * D, -a1 * D, 1); u.len.value = Math.abs(a1 - a0) * D * r; } else { u.line.value = 1; if (ev.dir) u.B.value.set(...(ev.dir as V3)).add(u.A.value); else c.point(ev.to, ev.toPos as V3, u.B.value, true); u.B.value.y = y; u.len.value = u.A.value.distanceTo(u.B.value); } }
    u.w.value = ev.width ?? .5; u.age.value = this.age; u.draw.value = Math.max(.001, ev.draw ?? .15); u.cool.value = ev.cool ?? 1.4; u.flow.value = ev.flow ?? 0; u.a.value = this.env(.01, .5);
  }
}
void min; void Pb;
