/**
 * Large effects for armies: soldiers that come out of the ground, march and lower their pikes, arrows that fall like rain and stay in the field, and
 * flags as big as the picture. Same rules as hero.ts: pooled, driven by the effect's own age, and nothing here knows about a single champion.
 */
import * as THREE from 'three/webgpu';
import type { VfxEvent } from '../../data/library';
import { Fn, abs, attribute, clamp, cos, cross, exp, float, floor, fract, hash, instancedBufferAttribute, max, min, mix, mx_noise_float, normalize, positionGeometry, positionWorld, select, sin, smoothstep, step, texture, uniform, uv, varying, vec2, vec3 } from '../tsl';
import { Shape, ShapePool, col, makers, type Item } from './shapes';
import { boxes, inst, many, seeded, setC, tilted, whole, yawed, type B9 } from './kit';
import { keyed, place, sat, type Ctx, type Keys, type V3 } from './util';

const D = Math.PI / 180;

// ---------------------------------------------------------------- an army. One soldier is one unit tall and looks along +Z.
// part 0 coat, 1 / 2 left and right leg, 9 / 10 their boots, 3 pike, 4 head, 5 red, 6 eyes, 7 metal, 8 flag (only some carry one)
const SOLDIER: B9[] = [
  [-.06, .2, 0, .075, .22, .085, 1], [-.06, .1, 0, .09, .13, .1, 9], [-.06, .03, .025, .1, .06, .16, 9], [.06, .2, 0, .075, .22, .085, 2], [.06, .1, 0, .09, .13, .1, 10], [.06, .03, .025, .1, .06, .16, 10],
  [0, .36, 0, .2, .07, .15, 0], [0, .33, .07, .09, .13, .03, 0], [-.085, .3, -.02, .07, .16, .15, 0, 0, -9], [.085, .3, -.02, .07, .16, .15, 0, 0, 9], [0, .41, 0, .21, .03, .155, 7], [0, .5, 0, .23, .16, .15, 0], [0, .6, 0, .2, .06, .14, 0], [0, .53, .077, .035, .27, .012, 5, 0, -36], [0, .665, 0, .11, .04, .11, 5],
  [-.155, .6, 0, .1, .05, .15, 7], [.155, .6, 0, .1, .05, .15, 7], [-.155, .57, 0, .08, .03, .13, 5], [.155, .57, 0, .08, .03, .13, 5], [-.16, .5, .02, .06, .15, .08, 0], [.17, .5, .05, .06, .14, .08, 0], [-.09, .435, .09, .17, .055, .06, 0], [.16, .45, .1, .06, .06, .12, 0], [.02, .44, .135, .06, .05, .05, 7], [.2, .47, .14, .05, .06, .06, 7],
  [0, .46, -.1, .2, .34, .02, 5, 0, 0], [0, .3, -.115, .22, .1, .02, 5], [0, .735, 0, .115, .12, .12, 4], [0, .805, 0, .15, .07, .155, 7], [0, .765, .02, .19, .018, .2, 7], [0, .845, -.01, .04, .03, .15, 7], [0, .885, -.03, .03, .09, .17, 5], [0, .85, -.13, .03, .13, .05, 5], [-.028, .742, .062, .026, .02, .012, 6], [.028, .742, .062, .026, .02, .012, 6],
  [.2, .78, .14, .02, 1.56, .02, 3], [.2, 1.62, .14, .045, .12, .016, 7], [.2, 1.7, .14, .022, .07, .012, 7], [.2, 1.53, .14, .085, .022, .024, 7], ...Array.from({ length: 5 }, (_, i) => [.2, 1.31, .06 - i * .1, .012, .34, .1, 8] as B9),
];
makers.legion = () => {
  const N = 220, g = boxes(SOLDIER.map(b => b[8] ? tilted(b) : b)), pa = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute, P = instancedBufferAttribute(pa), I = inst(seeded(N, 4, 23), 4), part = attribute('part', 'float'); // P = x, z, direction, order of appearance 0..1
  const u = { size: uniform(3.4), t: uniform(0), rise: uniform(.7), stagger: uniform(.8), dist: uniform(0), phase: uniform(0), amp: uniform(0), level: uniform(0), kneel: uniform(0), gone: uniform(0), flags: uniform(.12), ground: uniform(0), lean: uniform(0), coat: col(), trim: col(), red: col(), pale: col(), wood: col(), eye: col(), edge: col() };
  const m = new THREE.MeshStandardNodeMaterial({ roughness: .62, metalness: .2, flatShading: true }), up = clamp(u.t.sub(P.w.mul(u.stagger)).sub(I.x.mul(.12)).div(u.rise), 0, 1), lift = float(1).sub(up).mul(float(1).sub(up)), ph = u.phase.add(I.y.mul(.5)), S = u.size.mul(I.z.mul(.1).add(.95));
  m.positionNode = Fn(() => {
    const p = positionGeometry.toVar(), is = (n: number) => part.equal(n), left = is(1).or(is(9)), right = is(2).or(is(10)), pole = is(3).or(is(8)).or(is(7).and(p.y.greaterThan(1.2))), swing = sin(ph).mul(u.amp).mul(select(left, float(1), select(right, float(-1), float(0)))), kn = u.kneel.mul(select(left, float(1.35), select(right, float(-.5), float(0)))), a = swing.mul(.62).add(kn), y0 = float(.3);
    const leg = vec3(p.x, y0.add(p.y.sub(y0).mul(cos(a))).add(p.z.mul(sin(a))), p.z.mul(cos(a)).sub(p.y.sub(y0).mul(sin(a)))); p.assign(select(left.or(right), leg, p));
    // the flag runs out behind the pike, then pike and flag tip forward together around the hands
    const z = float(.04).sub(p.z), wave = sin(z.mul(13).sub(u.t.mul(7)).add(I.w.mul(6))).mul(z).mul(.34); p.x.assign(select(is(8), p.x.add(wave), p.x)); p.y.assign(select(is(8), p.y.sub(z.mul(z).mul(.3)), p.y)); p.assign(select(is(8).and(I.w.greaterThan(u.flags)), vec3(0, .5, 0), p));
    const b = clamp(u.level.mul(1.3).sub(I.x.mul(.3)), -.2, 1).mul(1.46).sub(sin(ph).mul(u.amp).mul(.05)), q = p.sub(vec3(.2, .47, .14)), tip = vec3(q.x, q.y.mul(cos(b)).sub(q.z.mul(sin(b))), q.z.mul(cos(b)).add(q.y.mul(sin(b)))).add(vec3(.2, .47, .14)); p.assign(select(pole, tip, p));
    const nod = u.kneel.mul(.5); p.assign(select(p.y.greaterThan(.67).and(abs(p.x).lessThan(.13)).and(pole.not()), vec3(p.x, p.y.sub(p.z.mul(nod)).sub(nod.mul(.02)), p.z.add(p.y.sub(.66).mul(nod))), p));
    p.y.subAssign(u.kneel.mul(.17).mul(select(left.or(right), float(.4), float(1)))); p.y.addAssign(abs(cos(ph)).mul(u.amp).mul(.035)); p.z.addAssign(p.y.mul(u.lean)); // everybody in step
    const w = yawed(p.mul(S), P.z); return vec3(w.x.add(P.x).add(sin(P.z).mul(u.dist)), w.y.sub(lift.mul(S).mul(1.8)), w.z.add(P.y).add(cos(P.z).mul(u.dist)));
  })();
  const vp = whole(varying(part)), L = varying(positionGeometry.mul(u.size)), id = varying(I.w), px = floor(L.mul(15)), n = hash(px.x.mul(17).add(px.y.mul(59)).add(px.z.mul(113)).add(floor(id.mul(997))).add(4000)), cut = u.gone.mul(1.5).sub(varying(positionGeometry.y).mul(.28)).add(id.mul(.2)).sub(.2), fade = smoothstep(0, .25, varying(up));
  const cloth = select(vp.equal(5).or(vp.equal(8)), u.red, select(vp.equal(7), u.trim, select(vp.equal(4), u.pale, select(vp.equal(3), u.wood, select(vp.equal(9).or(vp.equal(10)), u.coat.mul(.55), u.coat))))); m.colorNode = cloth.mul(n.mul(.34).add(.8)).mul(clamp(L.y.mul(.16).add(.62), .5, 1.1)); m.metalnessNode = select(vp.equal(7), float(.35), float(0)); m.roughnessNode = select(vp.equal(7), float(.6), float(.85));
  const live = n.greaterThan(cut).and(positionWorld.y.greaterThan(u.ground.sub(.03))), rim = step(n, cut.add(.1)).mul(step(.001, u.gone)), soil = smoothstep(.5, 0, positionWorld.y.sub(u.ground)).mul(float(1).sub(fade));
  m.maskNode = live; m.emissiveNode = select(vp.equal(6), u.eye, select(vp.equal(5).or(vp.equal(8)), u.red.mul(.35), vec3(0))).add(u.edge.mul(rim.mul(1.5).add(soil)));
  const mesh = new THREE.Mesh(many(g, N), m); mesh.frustumCulled = false; mesh.receiveShadow = true; return { obj: mesh, u, busy: false, extra: { N, pa, order: 0 } };
};
/** form: 'block' (rows, cols, gap [x, z]; `split` leaves a lane in the middle) or 'ring' (count, radius, face 'in' | 'out'). pos: the middle. turn (degrees, 0 looks along +Z). size (height of a man), rise, stagger (from the front rank back). march: [[second, metres], ...], level: pikes [[second, 0 upright .. 1 down]], kneel, gone: [[second, 0..1]], flags (share of men who carry one), beat (steps a second on the spot) with swing and lean, colors [coat, metal, red, face, wood], eye, edge */
export class Legion extends Shape {
  private last = 0;
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'legion', 5); const u = this.it.u, c = ev.colors ?? ['#2a2834', '#7c7e90', '#d01c2c', '#2e2a34', '#4a3424']; setC(u.coat, c[0]); setC(u.trim, c[1]); setC(u.red, c[2]); setC(u.pale, c[3] ?? '#2e2a34'); setC(u.wood, c[4] ?? '#4a3424'); setC(u.eye, ev.eye ?? '#ff3040', ev.glow ?? 2.4); setC(u.edge, ev.edge ?? '#ff2a38', ev.edgeGlow ?? 1.2); }
  protected step(dt: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age, x = it.extra, S = ev.size ?? 3.4;
    if (this.first) {
      place({ ...ev, flat: ev.flat ?? true }, 0, c, this.o); const A = x.pa.array as Float32Array, yaw = (ev.turn ?? 0) * D; let n = 0;
      if (ev.form === 'ring') { const N = Math.min(x.N, ev.count ?? 24), R = ev.radius ?? 6; for (let i = 0; i < N; i++) { const f = ev.arc ? (i / Math.max(1, N - 1) - .5) * ev.arc * D + yaw : i / N * 2 * Math.PI + yaw; A.set([this.o.x + Math.sin(f) * R, this.o.z + Math.cos(f) * R, ev.face === 'in' ? f + Math.PI : f, ev.arc ? Math.abs(i / Math.max(1, N - 1) - .5) * 2 : i / N], n++ * 4); } }
      else { const R = ev.rows ?? 4, C = ev.cols ?? 8, g = ev.gap ?? [1.3, 1.6]; for (let r = 0; r < R; r++) for (let k = 0; k < C && n < x.N; k++) { const q = k - (C - 1) / 2, lx = q * g[0] + Math.sign(q) * (ev.split ?? 0) + (c.rnd() - .5) * .12, lz = -r * g[1] + (c.rnd() - .5) * .16; A.set([this.o.x + lx * Math.cos(yaw) + lz * Math.sin(yaw), this.o.z + lz * Math.cos(yaw) - lx * Math.sin(yaw), yaw, r / Math.max(1, R - 1) * .8 + Math.abs(q) / C * .4], n++ * 4); } }
      (it.obj as any).geometry.instanceCount = n; x.pa.needsUpdate = true; u.size.value = S; u.rise.value = ev.rise ?? .7; u.stagger.value = ev.stagger ?? .8; u.flags.value = ev.flags ?? .12; u.ground.value = c.ground; it.obj.position.y = c.ground; this.last = keyed(ev.march as Keys, 0, 0); u.phase.value = 0;
    }
    const d = keyed(ev.march as Keys, a, 0), v = dt > 0 ? Math.abs(d - this.last) / dt : 0; this.last = d; u.t.value = a; u.dist.value = d; u.phase.value += v * dt / (S * .36) * Math.PI * .5 + dt * (ev.beat ?? 0) * Math.PI; const amp = Math.max(sat(v / (S * .5)), ev.beat ? ev.swing ?? .5 : 0); u.amp.value += (amp - u.amp.value) * Math.min(1, dt * 9); u.lean.value = Math.max(ev.lean ?? 0, sat((v - S) / (S * 2)) * .34);
    u.level.value = keyed(ev.level as Keys, a, 0); u.kneel.value = keyed(ev.kneel as Keys, a, 0); u.gone.value = Math.max(keyed(ev.gone as Keys, a, 0), 1 - this.env(0, .5));
  }
}

// ---------------------------------------------------------------- arrows: they climb, turn over, fall and stay where they fell
makers.volley = () => {
  const N = 620, g = boxes([[0, 0, 0, .036, .036, 1.5, 0], [0, 0, .8, .1, .03, .18, 2], [0, 0, -.6, .12, .014, .24, 1], [0, 0, -.6, .014, .12, .24, 1], [0, 0, -.735, .05, .05, .05, 0]]), I = inst(seeded(N, 4, 41), 4), part = attribute('part', 'float'), m = new THREE.MeshStandardNodeMaterial({ roughness: .7, metalness: .1, flatShading: true });
  const u = { A: uniform(new THREE.Vector3(0, 2, -6)), B: uniform(new THREE.Vector3(0, 0, 9)), r0: uniform(4), R: uniform(5), sq: uniform(1), t: uniform(0), span: uniform(1), fly: uniform(1), h: uniform(8), size: uniform(1.2), gone: uniform(0), lit: uniform(.3), wood: col(), red: col(), pale: col(), tip: col() };
  const an = I.x.mul(6.28318), rad = I.y.sqrt(), off = vec3(cos(an).mul(rad), 0, sin(an).mul(rad).mul(u.sq)), t0 = I.z.mul(u.span), age = u.t.sub(t0), k = clamp(age.div(u.fly), 0, 1), A = u.A.add(off.mul(u.r0)).add(vec3(hash(I.w.mul(9999)).sub(.5).mul(u.r0), I.w.mul(1.4), hash(I.w.mul(7777).add(50)).sub(.5).mul(u.r0))), B = u.B.add(off.mul(u.R)), h = u.h.mul(I.w.mul(.3).add(.85)), hit = max(age.sub(u.fly), 0);
  const C = mix(A, B, k).add(vec3(0, h.mul(4).mul(k).mul(float(1).sub(k)), 0)), sway = sin(hit.mul(46).add(I.x.mul(9))).mul(exp(hit.mul(-7))).mul(step(.0001, hit)).mul(.16), dir = normalize(B.sub(A).add(vec3(0, h.mul(4).mul(float(1).sub(k.mul(2))), 0)).add(vec3(0, .001, .001))).add(vec3(sway, 0, 0)), z = normalize(dir), x = normalize(cross(vec3(0, 1, 0), z).add(vec3(.0001, 0, 0))), y = cross(z, x), p = positionGeometry.mul(u.size.mul(I.w.mul(.3).add(.85)));
  m.positionNode = C.sub(z.mul(u.size.mul(I.w.mul(.34).add(.28)))).add(x.mul(p.x)).add(y.mul(p.y)).add(z.mul(p.z)).mul(step(0, age)).add(vec3(0, step(0, age).sub(1).mul(99), 0));
  const vp = whole(varying(part)), id = varying(I.w), n = hash(floor(positionWorld.mul(18)).dot(vec3(17, 59, 113)).add(5000)); m.colorNode = select(vp.equal(0), u.wood, select(vp.equal(1), select(id.lessThan(.8), u.red, u.pale).mul(varying(I.z).mul(.55).add(.5)), u.tip)).mul(n.mul(.3).add(.84)); m.emissiveNode = select(vp.equal(1), u.red.mul(u.lit), u.wood.mul(u.lit.mul(.15))); m.maskNode = n.greaterThan(u.gone);
  const mesh = new THREE.Mesh(many(g, N), m); mesh.frustumCulled = false; mesh.castShadow = true; return { obj: mesh, u, busy: false, extra: { order: 0 } };
};
/** from [x, y, z] with r0, pos (where they land) with radius (squash: depth against width), count, span (first to last), fly (seconds in the air), arc (height), size, colors [wood, feather, other feather, point], out (seconds to crumble) */
export class Volley extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'volley', 5); const u = this.it.u, c = ev.colors ?? ['#2a1c14', '#c81e2c', '#d8d2c8', '#8a8c98']; setC(u.wood, c[0]); setC(u.red, c[1]); setC(u.pale, c[2]); setC(u.tip, c[3]); }
  protected step(_: number, c: Ctx) { const { ev, it } = this, u = it.u; if (this.first) { (it.obj as any).geometry.instanceCount = Math.min(620, ev.count ?? 300); u.A.value.set(...((ev.from ?? [0, 2, -6]) as V3)); u.B.value.set(...((ev.pos ?? [0, 0, 9]) as V3)); u.B.value.y += c.ground; u.r0.value = ev.r0 ?? 4; u.R.value = ev.radius ?? 5; u.sq.value = ev.squash ?? 1; u.span.value = ev.span ?? 1; u.fly.value = ev.fly ?? 1; u.h.value = ev.arc ?? 8; u.size.value = ev.size ?? 1.2; u.lit.value = ev.lit ?? .3; } u.t.value = this.age; u.gone.value = 1.02 - this.env(0, .7) * 1.02; }
}

// ---------------------------------------------------------------- a flag, as large as it has to be
const flags = new Map<string, THREE.DataTexture>(), blank = () => { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; };
/** rows of characters, '.' is bare cloth. `mirror` adds the other half */
const drawing = (ev: VfxEvent) => {
  const rows = (ev.art ?? ['.']) as string[], ink = (ev.ink ?? {}) as Record<string, string>, key = JSON.stringify([rows, ink, ev.mirror]); const had = flags.get(key); if (had) return had;
  const full = rows.map(r => ev.mirror ? [...r].reverse().join('') + r : r), W = Math.max(...full.map(r => r.length)), H = full.length, d = new Uint8Array(W * H * 4), c = new THREE.Color(); full.forEach((r, y) => [...r].forEach((ch, x) => { const o = ((H - 1 - y) * W + x) * 4; if (!ink[ch]) return; c.set(ink[ch]).convertLinearToSRGB(); d[o] = c.r * 255; d[o + 1] = c.g * 255; d[o + 2] = c.b * 255; d[o + 3] = 255; }));
  const t = new THREE.DataTexture(d, W, H); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; flags.set(key, t); return t;
};
export const prepareFlags = (list: VfxEvent[]) => list.forEach(e => { if (e.type === 'banner') drawing(e); });
makers.banner = () => {
  const g = new THREE.PlaneGeometry(1, 1, 84, 44); g.translate(.5, 0, 0); const tex = texture(blank()), m = new THREE.MeshStandardNodeMaterial({ roughness: .62, metalness: 0, flatShading: true, side: THREE.DoubleSide, fog: false });
  const u = { w: uniform(12), h: uniform(7), t: uniform(0), wave: uniform(.5), freq: uniform(1), open: uniform(1), tear: uniform(.12), a: uniform(1), lit: uniform(.35), c0: col(), c1: col(), c2: col(), edge: col(), fire: col(), box: uniform(new THREE.Vector4(.5, .5, .8, .8)) };
  const X = positionGeometry.x, Y = positionGeometry.y, s = X.mul(u.w).mul(u.freq), roll = s.mul(.62).sub(u.t.mul(5.4)), dz = sin(roll.add(Y.mul(1.6))).add(sin(s.mul(1.35).sub(u.t.mul(7.7)).sub(Y.mul(2.4))).mul(.42)).mul(u.wave).mul(smoothstep(0, .34, X)), sag = X.mul(X).mul(u.h).mul(-.06);
  m.positionNode = vec3(X.mul(u.w).mul(u.open).add(cos(roll).mul(u.wave).mul(.3).mul(X)), Y.mul(u.h).add(sag).add(sin(s.mul(.5).sub(u.t.mul(4))).mul(u.wave).mul(.34).mul(X)), dz.add(float(1).sub(u.open).mul(sin(X.mul(40))).mul(.3)));
  const q = vec2(floor(uv().x.mul(u.w).mul(11)).add(.5).div(u.w.mul(11)), floor(uv().y.mul(u.h).mul(11)).add(.5).div(u.h.mul(11))), M = vec2(q.x.mul(u.w), q.y.mul(u.h)), n = hash(M.x.mul(713).add(M.y.mul(1931)).add(6000)), fold = varying(cos(roll.add(Y.mul(1.6)))), lv = floor(clamp(fold.mul(.34).add(.5).add(n.sub(.5).mul(.16)).add(mx_noise_float(vec3(M.mul(.5), 2)).mul(.2)), 0, .999).mul(5)).div(4);
  const e = min(min(M.y, u.h.sub(M.y)), M.x), cloth = mix(mix(u.c0, u.c1, smoothstep(0, .55, lv)), u.c2, smoothstep(.5, 1, lv)), band = step(e, u.h.mul(.022)).add(step(abs(e.sub(u.h.mul(.05))), u.h.mul(.007))), r = vec2(q.x.sub(u.box.x).div(u.box.z).add(.5), q.y.sub(u.box.y).div(u.box.w).add(.5)), ins = step(0, r.x).mul(step(r.x, 1)).mul(step(0, r.y)).mul(step(r.y, 1)), pic = tex.sample(clamp(r, .001, .999)), shade = lv.mul(.5).add(.62);
  const base = mix(mix(cloth, u.edge.mul(shade), clamp(band, 0, 1)), pic.rgb.mul(shade), pic.a.mul(ins)), rip = mx_noise_float(vec3(M.y.mul(.9), 3, 1)).mul(.5).add(mx_noise_float(vec3(M.y.mul(3.1), 7, 1)).mul(.24)).add(.5), end = float(1).sub(q.x).sub(rip.mul(u.tear)), dis = n.mul(.9).add(.05);
  m.colorNode = base.mul(smoothstep(-.02, .14, end).mul(.6).add(.4)); m.emissiveNode = base.mul(u.lit).add(u.fire.mul(step(end, .016))).add(u.fire.mul(step(abs(dis.sub(u.a)), .05)).mul(step(u.a, .99))); m.maskNode = end.greaterThan(0).and(dis.lessThan(u.a.add(.001)).or(u.a.greaterThan(.995)));
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; return { obj: mesh, u, busy: false, extra: { tex, order: 1 } };
};
const E = new THREE.Euler(), Qa = new THREE.Quaternion(), Qb = new THREE.Quaternion(), P0 = new THREE.Vector3();
/** size [length, height], path or pos (the upper pole side is the left edge, its middle), yaw, pitch, roll (degrees, also over time), wave (metres), open [[second, 0..1]], tear (share of the length that is in rags), colors [dark, cloth, light], border, fire, art (rows) with ink { char: colour }, mirror, box [x, y, w, h] (where the picture sits, 0..1), lit. lens: true = pos and angles are measured from the camera, so it can wipe across the whole picture */
export class Banner extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'banner', 3); const u = this.it.u, c = ev.colors ?? ['#5c0a18', '#c81e2c', '#ff5a4a']; setC(u.c0, c[0]); setC(u.c1, c[1]); setC(u.c2, c[2]); setC(u.edge, ev.border ?? '#d8a838'); setC(u.fire, ev.fire ?? '#ff7a2a', ev.glow ?? 2); this.it.extra.tex.value = drawing(ev); u.box.value.set(...((ev.box ?? [.46, .5, .7, .8]) as [number, number, number, number])); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age, S = ev.size ?? [12, 7]; place({ ...ev, flat: ev.flat ?? true }, a, c, this.o); u.w.value = S[0]; u.h.value = S[1]; u.t.value = a * (ev.speed ?? 1); u.wave.value = ev.wave ?? .5; u.freq.value = ev.freq ?? 1; u.open.value = Math.max(.02, keyed(ev.open as Keys, a, 1)); u.tear.value = ev.tear ?? .12; u.lit.value = ev.lit ?? .35; u.a.value = this.env(0, .4);
    E.set(keyed(ev.pitch as Keys, a, 0) * D, keyed(ev.yaw as Keys, a, 0) * D, keyed(ev.roll as Keys, a, 0) * D, 'YXZ'); if (!ev.lens) { it.obj.position.copy(this.o); it.obj.quaternion.setFromEuler(E); }
  }
  face(cam: THREE.Camera) { if (!this.ev.lens) return; const a = this.age, ev = this.ev; E.set(keyed(ev.pitch as Keys, a, 0) * D, keyed(ev.yaw as Keys, a, 0) * D, keyed(ev.roll as Keys, a, 0) * D, 'YXZ'); this.it.obj.quaternion.copy(Qa.copy(cam.quaternion).multiply(Qb.setFromEuler(E))); this.it.obj.position.copy(P0.copy(this.o).applyQuaternion(cam.quaternion).add(cam.position)); }
}
void fract; export type { Item };
