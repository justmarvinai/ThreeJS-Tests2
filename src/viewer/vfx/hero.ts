/**
 * Large effects, made for the legendaries: a voxel sea, gardens, swarms that form pictures, doors with rooms behind them, a moon, after-images,
 * light shafts, domes, constellations, ribbons and drawn seals. Same rules as shapes.ts: everything sits on a pixel grid, instances are pooled, motion
 * is computed on the graphics card from the effect's own age, so scrubbing shows the true frame. Nothing here knows about a single champion.
 */
import * as THREE from 'three/webgpu';
import type { VfxEvent } from '../../data/library';
import { Fn, If, abs, asin, atan, attribute, cameraPosition, clamp, cos, cross, dot, exp, float, floor, fract, hash, instancedBufferAttribute, length, max, min, mix, mod, mx_noise_float, normalWorld, normalize, positionGeometry, positionLocal, positionWorld, select, sin, smoothstep, sqrt, step, texture, time, uniform, uv, varying, vec2, vec3, vec4 } from '../tsl';
import T from '../tsl';
import { CELL, Shape, ShapePool, TAU, additive, col, makers, mat, merge, premult, type Item } from './shapes';
import { backOut, bell, boxes, inst, many, ringOf, seeded, setC, sq, whole, yawed, type B9 } from './kit';
import { Breath, Constellation, Night, Orbit, Rift, Starfall } from './polar';
import { Blades, Loops, Scar, Sun } from './solar';
import { Anchor, Chain, Clump, Dent, Fleet, Uplift } from './gravity';
import { Cards, Coins, Dice, Roulette } from './luck';
import { Blot, Letters, Page, Popup, Stroke } from './paper';
import { Lane, Road, Signs, Tollgate, Traffic } from './roads';
import { Banner, Legion, Volley, prepareFlags } from './war';
import { Mirror, Pane, Ray, Splinters } from './glass';
import { Beast, Mobile, Pillow, Quilt, Wail } from './sleep';
import { Bulwark, Crown, Serpent, Slash, Spirit } from './myth';
import { Bolt, Rain, Rainbow, Thunderhead, Twister } from './weather';
import { envelope, hex, outCubic, outExpo, place, sat, smooth, type Ctx, type V3 } from './util';


// ---------------------------------------------------------------- plants. part 0 stem, 1 outer petals, 2 heart, 3 leaf, 4 inner petals. One unit tall, opened by the shader
const PLANTS: Record<string, { g: () => B9[]; head: number }> = {
  anemone: { head: 1, g: () => [[0, .5, 0, .05, 1, .05, 0], [.1, .3, 0, .22, .04, .09, 3, 20, 24], [-.1, .46, 0, .2, .04, .08, 3, 60, -24], ...ringOf(6, (_, a) => [[.2, .05, 0, .26, .05, .19, 1, a, 14]]), ...ringOf(6, (_, a) => [[.12, .09, 0, .17, .05, .13, 4, a + 30, 26]]), [0, 1.08, 0, .15, .11, .15, 2]].map(b => (b[6] === 1 || b[6] === 4 ? [b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8]] : b) as B9) },
  spire: { head: .55, g: () => [[0, .5, 0, .05, 1, .05, 0], [.12, .2, 0, .28, .04, .1, 3, 10, 30], [-.12, .26, 0, .26, .04, .1, 3, 130, 30], ...Array.from({ length: 9 }, (_, i) => [.1 - i * .006, .5 + i * .055, 0, .13 - i * .008, .08, .12 - i * .008, i % 3 ? 1 : 4, i * 137, 0] as B9), [0, 1.02, 0, .06, .08, .06, 2]] },
  lily: { head: .1, g: () => [[0, .03, 0, .9, .05, .62, 3], [0, .032, 0, .62, .05, .9, 3], [0, .031, 0, .8, .05, .8, 3, 45], ...ringOf(8, (_, a) => [[.24, .08, 0, .36, .05, .17, 1, a, 26]]), ...ringOf(6, (_, a) => [[.14, .12, 0, .26, .05, .14, 4, a + 20, 52]]), [0, .2, 0, .14, .14, .14, 2]] },
  grass: { head: 2, g: () => [[0, .3, 0, .06, .6, .03, 3, 0, 8], [.08, .24, .04, .05, .5, .03, 3, 50, -14], [-.07, .27, -.04, .05, .54, .03, 3, 100, 16], [.02, .2, -.09, .05, .42, .03, 3, 160, -10]] },
  // four broad petals in a bowl, a black heart, a thin stem that nods
  poppy: { head: .9, g: () => [[0, .45, 0, .035, .9, .035, 0], [.08, .2, 0, .2, .035, .05, 3, 20, 34], [-.08, .3, 0, .18, .035, .05, 3, 80, -34], ...ringOf(4, (_, a) => [[.13, .1, 0, .2, .05, .24, 1, a, 38], [.24, .22, 0, .05, .16, .26, 1, a, 8]]), ...ringOf(4, (_, a) => [[.1, .07, 0, .13, .05, .16, 4, a + 45, 30]]), [0, .97, 0, .09, .1, .09, 2]] },
  shard: { head: 2, g: () => [[0, .34, 0, .22, .7, .22, 1, 12, 5], [0, .72, 0, .13, .34, .13, 4, 12, 5], [.16, .2, .05, .15, .44, .15, 1, 40, -24], [-.15, .16, -.05, .13, .36, .13, 4, 70, 28], [0, .92, 0, .06, .2, .06, 4, 12, 5]] },
};
for (const kind in PLANTS) makers['garden-' + kind] = () => {
  const N = 460, P = PLANTS[kind], g = boxes(P.g()), S = seeded(N, 4, 11);
  { const p = g.attributes.position as THREE.BufferAttribute, q = g.attributes.part as THREE.BufferAttribute; if (P.head < 2) for (let i = 0; i < p.count; i++) if ((q.getX(i) === 1 || q.getX(i) === 4) && kind !== 'spire' && kind !== 'lily') p.setY(i, p.getY(i) + P.head); } // petals are written around their own centre
  const u = { R: uniform(3), r0: uniform(0), front: uniform(0), back: uniform(-9), size: uniform(.6), stem: col(), leaf: col(), c1: col(), c2: col(), c3: col(), inner: col(), heart: col(), dry: col(), lit: uniform(.3), hl: uniform(2), sway: uniform(1) };
  const I = inst(S, 4), part = attribute('part', 'float'), m = new THREE.MeshStandardNodeMaterial({ roughness: .7, metalness: 0, flatShading: true });
  const an = I.x.mul(TAU), rad = sqrt(mix(u.r0.div(u.R).pow(2), float(1), I.y)).mul(u.R), O = vec2(cos(an), sin(an)).mul(rad), wilt = clamp(u.back.sub(rad).sub(I.z.mul(.7)).div(1.1), 0, 1), grow = clamp(u.front.sub(rad).sub(I.z.mul(.7)).div(1.2), 0, 1);
  m.positionNode = Fn(() => {
    const p = positionGeometry, head = part.equal(1).or(part.equal(2)).or(part.equal(4)), g1 = backOut(grow.mul(1.5)), g2 = backOut(grow.mul(1.7).sub(.6)), H = vec3(0, P.head, 0), q = select(head, H.mul(g1).add(p.sub(H).mul(g2.mul(float(1).sub(wilt.mul(.7))))), vec3(p.x.mul(g1), p.y.mul(g1), p.z.mul(g1))).toVar();
    const s = u.size.mul(I.w.mul(.7).add(.65)).mul(step(.001, grow)).mul(float(1).sub(smoothstep(.55, 1, wilt))); q.assign(yawed(q, I.z.mul(40)).mul(s)); q.y.mulAssign(float(1).sub(wilt.mul(.5))); const bend = q.y.mul(q.y).mul(u.sway);
    return vec3(O.x.add(q.x).add(sin(time.mul(1.5).add(O.x.mul(.8)).add(I.z.mul(3))).mul(.12).mul(bend)).add(wilt.mul(q.y).mul(I.z.sub(.5)).mul(1.2)), q.y, O.y.add(q.z).add(cos(time.mul(1.2).add(O.y)).mul(.1).mul(bend)));
  })();
  const vp = whole(varying(part)), hue = varying(I.z.mul(17.31).fract()), vw = varying(wilt), shade = varying(positionGeometry.y);
  const petal = select(hue.lessThan(.45), u.c1, select(hue.lessThan(.78), u.c2, u.c3)), tone = hash(floor(positionWorld.mul(26)).dot(vec3(17, 59, 113)).add(3000)).mul(.3).add(.82);
  const base = select(vp.lessThan(.5), u.stem, select(vp.lessThan(1.5), petal, select(vp.lessThan(2.5), u.heart, select(vp.lessThan(3.5), u.leaf, mix(petal, u.inner, .7))))).mul(tone).mul(clamp(shade.mul(.5).add(.62), 0, 1.1));
  m.colorNode = mix(base, u.dry.mul(tone), smoothstep(0, .5, vw)); m.emissiveNode = base.mul(select(vp.greaterThan(1.5).and(vp.lessThan(2.5)), u.hl, select(vp.greaterThan(.5).and(vp.notEqual(3)), u.lit, u.lit.mul(.18)))).mul(float(1).sub(vw));
  const mesh = new THREE.Mesh(many(g, N), m); mesh.frustumCulled = false; mesh.receiveShadow = true; return { obj: mesh, u, busy: false };
};
/** Plants that spread from a point and wither again from the middle. kind, radius, inner, count, size, speed (metres a second), wither (seconds after which it starts), colors [3 petals], inner, heart, stem, leaf, dry, lit, heartGlow */
export class Garden extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'garden-' + (ev.kind ?? 'anemone'), 4); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, R = ev.radius ?? 3, v = ev.speed ?? R / .7, C = (ev.colors ?? ['#ff9ac8']) as string[];
    if (this.first) { c.point(ev.bone, ev.pos as V3, this.o, true); this.o.y = ev.air ? this.o.y : c.ground; it.obj.position.copy(this.o); it.obj.rotation.y = ev.turn ?? c.rnd() * 6; ((it.obj as THREE.Mesh).geometry as THREE.InstancedBufferGeometry).instanceCount = Math.min(460, ev.count ?? 160); u.R.value = R; u.r0.value = ev.inner ?? 0; u.size.value = ev.size ?? .6; u.lit.value = ev.lit ?? .3; u.hl.value = ev.heartGlow ?? 2; u.sway.value = ev.sway ?? 1; setC(u.c1, C[0]); setC(u.c2, C[1] ?? C[0]); setC(u.c3, C[2] ?? C[0]); setC(u.inner, ev.innerColor ?? C[1] ?? C[0]); setC(u.heart, ev.heart ?? '#ffd860'); setC(u.stem, ev.stem ?? '#2e5a26'); setC(u.leaf, ev.leaf ?? '#4a8a34'); setC(u.dry, ev.dry ?? '#3a2a1c'); }
    u.front.value = (ev.inner ?? 0) + this.age * v; const w = this.dur - (ev.fall ?? 1.1); u.back.value = isFinite(this.dur) && this.age > w ? (this.age - w) / (ev.fall ?? 1.1) * (R + 2.2) : -9;
  }
}

// ---------------------------------------------------------------- a sea made of columns
makers.sea = () => {
  const N = 58, g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, -.5, 0); const a = new Float32Array(N * N * 2); let n = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i + .5) / N * 2 - 1, z = (j + .5) / N * 2 - 1; if (x * x + z * z < 1) { a[n * 2] = x; a[n * 2 + 1] = z; n++; } }
  const u = { R: uniform(12), t: uniform(0), level: uniform(0), swell: uniform(.2), wh: uniform(0), wp: uniform(0), ww: uniform(2), wd: uniform(new THREE.Vector2(0, 1)), whirl: uniform(0), rip: uniform(0), rp: uniform(0), deep: col(), mid: col(), foam: col(), glow: uniform(.6), edge: uniform(.86), rough: uniform(.4) };
  const I = inst(a.slice(0, n * 2), 2), P = I.mul(u.R), m = new THREE.MeshStandardNodeMaterial({ roughness: .4, metalness: 0, flatShading: true }), size = u.R.mul(2 / N);
  m.roughnessNode = u.rough; /* the two noises are worked out once for each block, not again for its neighbours (they only tell how steep it is, for the foam): six of them took the driver half a second */ const n1 = mx_noise_float(vec3(P.mul(.42), u.t.mul(.6))).toVar(), n2 = mx_noise_float(vec3(P.mul(.9), u.t.mul(1.8))).toVar(); const H = Fn(([p]: any[]) => {
    const r = length(p).toVar(), h = u.level.add(sin(p.x.mul(.55).add(u.t.mul(1.7))).add(sin(p.y.mul(.8).sub(u.t.mul(1.35)).add(p.x.mul(.3))).mul(.8)).add(n1.mul(1.5)).mul(u.swell)).toVar();
    const s = dot(p, u.wd).sub(u.wp), q = p.x.mul(u.wd.y).sub(p.y.mul(u.wd.x)).div(u.R.mul(.74)), crest = bell(s.div(select(s.greaterThan(0), u.ww.mul(.34), u.ww))); h.addAssign(crest.mul(u.wh).mul(bell(sq(q))).mul(n2.mul(.16).add(1)));
    h.addAssign(bell(r.sub(u.rp).div(.8)).mul(u.rip)); h.subAssign(bell(r.div(2.6)).mul(u.whirl)); h.addAssign(sin(atan(p.x, p.y).mul(3).add(r.mul(1.9)).sub(u.t.mul(6.5))).mul(exp(r.mul(-.24))).mul(u.whirl).mul(.17));
    return h.sub(smoothstep(u.edge, 1, r.div(u.R)).mul(max(h, 0).add(.8)));
  });
  // the crest leans over its own foot, like a wave that is about to break
  const lean = Fn(([p]: any[]) => { const s = dot(p, u.wd).sub(u.wp), q = p.x.mul(u.wd.y).sub(p.y.mul(u.wd.x)).div(u.R.mul(.74)), k = bell(s.div(select(s.greaterThan(0), u.ww.mul(.34), u.ww))).mul(bell(sq(q))); return k.mul(k).mul(u.wh); })(P), vl = varying(lean.div(max(u.wh, .8)));
  const h = H(P), h1 = H(P.add(vec2(size, 0))), h2 = H(P.add(vec2(0, size)));
  m.positionNode = vec3(P.x.add(u.wd.x.mul(lean).mul(.36)).add(positionGeometry.x.mul(size).mul(lean.mul(.12).add(1))), h.add(positionGeometry.y.mul(lean.mul(.14).add(3))), P.y.add(u.wd.y.mul(lean).mul(.36)).add(positionGeometry.z.mul(size).mul(lean.mul(.12).add(1))));
  const vh = varying(h), slope = varying(abs(h1.sub(h)).add(abs(h2.sub(h)))), top = step(.6, normalWorld.y), drop = varying(positionGeometry.y);
  const cell = floor(positionWorld.xz.div(CELL)), tex = mx_noise_float(vec3(cell.mul(.13), u.t.mul(1.1))).toVar(), rip = step(.26, tex).mul(top), glint = step(.985, hash(cell.x.mul(17.1).add(cell.y.mul(311.7)).add(floor(u.t.mul(5)).mul(7)).add(9000))).mul(top);
  const rel = positionWorld.y.sub(u.level).div(max(u.wh, .8)).toVar(), streak = mx_noise_float(vec3(cell.mul(.45), positionWorld.y.mul(.5).add(u.t.mul(2.2)))).mul(.5).add(.5);
  const crest = clamp(smoothstep(.45, 2.6, slope.div(size)).mul(.55).mul(top).add(smoothstep(.5, 1.05, rel).mul(1.1)).add(step(.62, streak).mul(smoothstep(.12, .8, rel)).mul(.5)).sub(tex.abs().mul(.5)).add(smoothstep(.12, .5, tex).mul(smoothstep(.3, 1, slope.div(size))).mul(.4)), 0, 1).toVar(), foam = floor(crest.mul(4).add(hash(cell.x.mul(71).add(cell.y.mul(133)).add(700)).mul(.8))).div(4);
  const body = mix(u.deep, u.mid, floor(clamp(rel.mul(.75).add(.3).add(rip.mul(.22)).add(drop.mul(.25)).add(streak.sub(.5).mul(.5)), 0, 1).mul(6)).div(6)); m.colorNode = mix(body, u.foam, foam.mul(.85)); m.emissiveNode = mix(body.mul(.55), u.foam, foam.mul(.55)).add(u.mid.mul(smoothstep(.12, .6, vl)).mul(float(1).sub(foam)).mul(.9)).mul(u.glow).add(u.foam.mul(glint).mul(u.glow).mul(1.6));
  const mesh = new THREE.Mesh(many(g, n), m); mesh.frustumCulled = false; mesh.receiveShadow = true; return { obj: mesh, u, busy: false };
};
/** Water (or anything that flows) rising out of the ground. radius, level, swell, wave { h, w, dir [x, z], t0, t1, from, to }, whirl [depth, t0, t1], ripple { h, t0, t1, to }, colors [deep, middle, foam], rough (.4: shines under a low sun, .8: does not) */
export class Sea extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'sea', 4); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age, e = this.env(.8, .9), C = (ev.colors ?? ['#04202e', '#1a7a94', '#c8fff4']) as string[], L = ev.level ?? .5;
    if (this.first) { c.point(ev.bone, ev.pos as V3, this.o, true); it.obj.position.set(this.o.x, c.ground, this.o.z); u.R.value = ev.radius ?? 12; setC(u.deep, C[0]); setC(u.mid, C[1]); setC(u.foam, C[2]); u.glow.value = ev.glow ?? .6; u.edge.value = ev.edge ?? .82; u.rough.value = ev.rough ?? .4; }
    u.t.value = a * (ev.flow ?? 1); u.level.value = -.75 + (L + .75) * e; u.swell.value = (ev.swell ?? .16) * e;
    const w = ev.wave; if (w) { const k = sat((a - w.t0) / (w.t1 - w.t0)), v = w.dir ?? [0, 1]; u.wd.value.set(v[0], v[1]).normalize(); u.wp.value = w.from + (w.to - w.from) * (w.ease === 'in' ? k ** 1.7 : k); u.ww.value = w.w ?? 2; u.wh.value = w.h * smooth((a - w.t0) / (w.rise ?? .5)) * (1 - smooth((k - .9) / .1)); } else u.wh.value = 0;
    const h = ev.whirl; u.whirl.value = h ? h[0] * smooth((a - h[1]) / .7) * (1 - smooth((a - h[2]) / .4)) * e : 0; const r = ev.ripple; if (r) { const k = sat((a - r.t0) / (r.t1 - r.t0)); u.rp.value = (r.to ?? 10) * outCubic(k); u.rip.value = a < r.t0 ? 0 : r.h * (1 - k); } else u.rip.value = 0;
  }
}

// ---------------------------------------------------------------- swarms. part 0 body, +1 / -1 right and left wing (hinged on the body axis), 2 second colour
const FLOCK: Record<string, { g: () => B9[]; tumble: number; flap: number }> = {
  moth: { tumble: 0, flap: 1, g: () => [[0, 0, .05, .13, .13, .62, 0], [0, .02, .42, .17, .15, .17, 2], [.34, 0, .16, .56, .035, .44, 1], [.52, 0, .3, .34, .036, .26, 1], [.25, 0, -.2, .4, .035, .36, 1], [-.34, 0, .16, .56, .035, .44, -1], [-.52, 0, .3, .34, .036, .26, -1], [-.25, 0, -.2, .4, .035, .36, -1]] },
  petal: { tumble: 1, flap: 0, g: () => [[0, 0, 0, .5, .05, .42, 0], [.24, .06, 0, .26, .05, .3, 2, 0, 22], [-.26, .05, 0, .24, .05, .26, 0, 0, -20]] },
  fish: { tumble: 0, flap: .4, g: () => [[0, 0, .1, .15, .3, .6, 0], [0, .02, .44, .12, .2, .2, 2], [0, 0, -.32, .07, .16, .26, 0], [0, 0, -.52, .05, .4, .18, 2], [.12, -.02, .1, .18, .03, .16, 1], [-.12, -.02, .1, .18, .03, .16, -1], [0, .2, .06, .04, .14, .24, 2]] },
  flake: { tumble: 1, flap: 0, g: () => [[0, 0, 0, .3, .3, .3, 0]] },
  streak: { tumble: 0, flap: 0, g: () => [[0, 0, 0, .05, .05, 1.9, 0]] },
  feather: { tumble: 1, flap: 0, g: () => [[0, 0, .02, .05, .05, 1.1, 2], [0, 0, .2, .34, .03, .5, 0], [0, 0, -.12, .26, .03, .3, 0], [0, .01, .5, .2, .03, .16, 0], [.1, .02, -.34, .14, .03, .2, 0]] },
  star: { tumble: 1, flap: 0, g: () => [[0, 0, 0, .28, .28, .28, 0], [0, 0, 0, .9, .18, .18, 0], [0, 0, 0, .18, .9, .18, 0], [0, 0, 0, .18, .18, .9, 0]] },
  zed: { tumble: 0, flap: 0, g: () => [[0, 0, .4, .8, .18, .2, 0], [0, 0, -.4, .8, .18, .2, 0], [.2, 0, .2, .24, .18, .22, 0], [0, 0, 0, .24, .18, .22, 0], [-.2, 0, -.2, .24, .18, .22, 0]] },
  key: { tumble: 1, flap: 0, g: () => [[0, 0, 0, .09, .09, .8, 0], [0, .1, -.24, .08, .2, .08, 0], [0, .1, -.38, .08, .24, .08, 0], [0, 0, .5, .08, .36, .08, 2], [0, .17, .62, .08, .08, .3, 2], [0, -.17, .62, .08, .08, .3, 2], [0, 0, .76, .08, .36, .08, 2]] },
};
for (const kind in FLOCK) makers['swarm-' + kind] = () => {
  const N = 640, D = FLOCK[kind], S = seeded(N, 4, 29), tgt = new Float32Array(N * 3), ta = new THREE.InstancedBufferAttribute(tgt, 3).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute, v3 = () => uniform(new THREE.Vector3());
  const u = { t: uniform(0), O: v3(), r0: uniform(1), r1: uniform(3), y0: uniform(0), y1: uniform(3), spin: uniform(.6), fall: uniform(0), drift: v3(), wob: uniform(.3), size: uniform(.2), a: uniform(1), path: uniform(0), A: v3(), M: v3(), Z: v3(), pd: uniform(1), lag: uniform(.5), pr: uniform(.6), form: uniform(0), F: v3(), beat: uniform(16), c1: col(), c2: col(), c3: col(), accent: col(), stag: uniform(.3), born: uniform(9) };
  const I = inst(S, 4), G = instancedBufferAttribute(ta), part = attribute('part', 'float'), m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, fog: false }); m.forceSinglePass = true; (m as any).flatShading = true; /* for the contact shadows: they need to know how each one is turned */
  const at = Fn(([t]: any[]) => {
    const sgn = select(I.w.greaterThan(.86), float(-.6), float(1)), an = I.x.mul(TAU).add(t.mul(u.spin).mul(I.z.mul(.7).add(.65)).mul(sgn)), rad = mix(u.r0, u.r1, sqrt(I.y)), hh = u.y1.sub(u.y0), y = select(u.fall.equal(0), I.w.mul(17.7).fract().mul(hh), mod(I.w.mul(17.7).fract().mul(hh).sub(t.mul(u.fall).mul(I.z.mul(.5).add(.75))), max(hh, .01)));
    const w = vec3(sin(t.mul(2.1).add(I.x.mul(50))), sin(t.mul(2.7).add(I.y.mul(60))), cos(t.mul(1.9).add(I.z.mul(40)))).mul(u.wob), p = vec3(cos(an).mul(rad), y.add(u.y0), sin(an).mul(rad)).add(u.O).add(w).add(u.drift.mul(t)).toVar();
    const k = clamp(t.sub(I.x.mul(u.lag)).div(u.pd), 0, 1), k2 = k.mul(k).mul(float(3).sub(k.mul(2))), b = mix(mix(u.A, u.M, k2), mix(u.M, u.Z, k2), k2), oa = I.y.mul(TAU).add(t.mul(7)), or = sin(k.mul(3.14159)).mul(.85).add(.15).mul(u.pr).mul(I.w.mul(.8).add(.3)); p.assign(mix(p, b.add(vec3(cos(oa), sin(oa), sin(oa.mul(.7)).mul(.6)).mul(or)).add(w.mul(.4)), u.path));
    const f = smoothstep(0, 1, clamp(u.form.mul(1.7).sub(I.x.mul(.7)), 0, 1)); return mix(p, u.F.add(G).add(w.mul(.09)), f);
  });
  m.positionNode = Fn(() => {
    const p0 = at(u.t).toVar(), p1 = at(u.t.add(.04)), d = p1.sub(p0).toVar(), f = clamp(u.form.mul(1.7).sub(I.x.mul(.7)), 0, 1), dir = normalize(mix(d.add(vec3(0, .0002, .0005)), vec3(sin(I.x.mul(30)).mul(.4), 1, .12), f.mul(D.tumble ? 0 : 1))).toVar(), right = normalize(cross(mix(vec3(0, 1, .02), vec3(0, .1, -1), f.mul(D.tumble ? 0 : 1)), dir)).toVar(), up = cross(dir, right).toVar(), v = positionGeometry.toVar();
    if (D.flap) { const an = sin(u.t.mul(u.beat).mul(I.z.mul(.4).add(.8)).add(I.x.mul(40))).mul(mix(.95, .45, f)).mul(D.flap).add(.24 * D.flap), ax = abs(v.x); v.assign(select(part.notEqual(0).and(part.notEqual(2)), vec3(ax.mul(cos(an)).mul(part), ax.mul(sin(an)).add(v.y), v.z), v)); if (D.flap < 1) v.x.addAssign(sin(u.t.mul(9).add(I.x.mul(30)).add(v.z.mul(4))).mul(.1).mul(v.z.sub(.4))); }
    if (D.tumble) { const a = u.t.mul(I.z.mul(2.6).add(.8)).add(I.x.mul(40)), b = u.t.mul(I.w.mul(2).add(.6)).add(I.y.mul(50)), c1 = cos(a), s1 = sin(a), c2 = cos(b), s2 = sin(b), y1 = v.y.mul(c1).sub(v.z.mul(s1)), z1 = v.y.mul(s1).add(v.z.mul(c1)); v.assign(vec3(v.x.mul(c2).sub(y1.mul(s2)), v.x.mul(s2).add(y1.mul(c2)), z1)); right.assign(vec3(1, 0, 0)); up.assign(vec3(0, 1, 0)); dir.assign(vec3(0, 0, 1)); }
    const live = clamp(u.t.sub(I.y.mul(u.stag)).mul(5), 0, 1).mul(step(I.y.mul(u.stag), u.born)), edge = select(u.fall.equal(0), float(1), smoothstep(0, .5, p0.y.sub(u.O.y).sub(u.y0))), pk = clamp(u.t.sub(I.x.mul(u.lag)).div(u.pd), 0, 1), pv = mix(float(1), smoothstep(0, .08, pk).mul(smoothstep(1, .93, pk)), u.path.mul(float(1).sub(step(.001, u.form)))), s = u.size.mul(I.w.mul(.8).add(.6)).mul(live).mul(edge).mul(pv).mul(u.a);
    return p0.add(right.mul(v.x).add(up.mul(v.y)).add(dir.mul(v.z)).mul(s));
  })();
  const vp = whole(varying(part)), hue = varying(I.z.mul(13.7).fract()), loc = varying(positionGeometry), n = T.normalLocal;
  const c = select(hue.lessThan(.5), u.c1, select(hue.lessThan(.8), u.c2, u.c3)), spot = kind === 'moth' ? step(length(vec2(abs(loc.x).sub(.42), loc.z.sub(.2))), .11) : float(0);
  m.colorNode = select(vp.equal(2), u.accent, c).mul(n.y.mul(.16).add(n.x.mul(.1)).add(.86)).mul(kind === 'moth' ? float(1.1).sub(smoothstep(.1, .8, abs(loc.x)).mul(.5)) : float(1)).add(u.accent.mul(spot));
  const mesh = new THREE.Mesh(many(boxes(D.g()), N), m); mesh.frustumCulled = false; return { obj: mesh, u, busy: false, extra: { ta, tgt, N } };
};
/**
 * Many small things in flight. kind, count, size, colors [3], accent, radius [inner, outer], height [low, high], spin, wobble, drift [x, y, z], fall (metres a second, wraps around), beat (wing speed).
 * path: [from, over, to] with pathTime, lag and width sends them along an arc. form: picture rows ('.##.') they gather into from `formAt` for `formDur`, at formPos, with formCell; formOut lets go again.
 */
export class Swarm extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'swarm-' + (ev.kind ?? 'moth'), 3); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age, C = (ev.colors ?? ['#ffffff']) as string[], g = ev.glow ?? 1.2, v = (k: string, d: V3) => u[k].value.set(...((ev[k] ?? d) as V3)), rg = (x: any, d: [number, number]) => (x === undefined ? d : typeof x === 'number' ? [0, x] : x) as [number, number];
    if (this.first) {
      const { ta, tgt, N } = it.extra, n = Math.min(N, ev.count ?? 200), mesh = it.obj as THREE.Mesh; (mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = n; setC(u.c1, C[0], g); setC(u.c2, C[1] ?? C[0], g); setC(u.c3, C[2] ?? C[0], g); setC(u.accent, ev.accent ?? C[0], ev.accentGlow ?? g * 1.6);
      const r = rg(ev.radius, [1, 3]), h = rg(ev.height, [0, 3]); u.r0.value = r[0]; u.r1.value = r[1]; u.y0.value = h[0]; u.y1.value = h[1]; u.spin.value = ev.spin ?? .6; u.fall.value = ev.fall ?? 0; v('drift', [0, 0, 0]); u.wob.value = ev.wobble ?? .3; u.size.value = ev.size ?? .2; u.beat.value = ev.beat ?? 16; u.stag.value = ev.stagger ?? .3; u.path.value = ev.path ? 1 : 0; u.pd.value = ev.pathTime ?? 1; u.lag.value = ev.lag ?? .5; u.pr.value = ev.width ?? .6;
      const F = ev.form as string[] | undefined; if (F) { const px: [number, number, number][] = [], q = ev.formCell ?? .2, w = Math.max(...F.map(r => r.length)); F.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') px.push([(x - (w - 1) / 2) * q, ((F.length - 1) / 2 - y) * q, ch === '#' ? 0 : -.2]); })); for (let i = 0; i < n; i++) { const p = px[Math.floor(i * px.length / n + i * 7) % px.length] ?? [0, 0, 0], j = () => (c.rnd() - .5) * q * .7; tgt.set([p[0] + j(), p[1] + j(), p[2] + j()], i * 3); } } else tgt.fill(0); ta.needsUpdate = true;
    }
    const P = ev.path as V3[] | undefined; if (P) { const pt = (i: number, b: string | undefined, o: THREE.Vector3) => b ? c.point(b, P[i], o, true) : o.set(...P[i]); pt(0, ev.bone, u.A.value); u.M.value.set(...P[1]); pt(2, ev.to, u.Z.value); } else if (this.first || ev.follow) c.point(ev.bone, ev.pos as V3, u.O.value, ev.flat ?? true);
    if (ev.form || ev.gather !== undefined) { const f0 = ev.formAt ?? ev.gather ?? 0, k = smooth((a - f0) / (ev.formDur ?? .8)), out = ev.formOut !== undefined ? smooth((a - ev.formOut) / (ev.formOutDur ?? .5)) : 0; u.form.value = k * (1 - out); c.point(ev.formBone, (ev.formPos ?? ev.pos) as V3, u.F.value, true); } else u.form.value = 0;
    if (ev.radius1 !== undefined) { const k = outCubic(a / (ev.grow ?? this.dur)), r = rg(ev.radius, [1, 3]), q = rg(ev.radius1, r); u.r0.value = r[0] + (q[0] - r[0]) * k; u.r1.value = r[1] + (q[1] - r[1]) * k; }
    u.t.value = a; u.a.value = this.env(.15, .5);
  }
}

// ---------------------------------------------------------------- doors with rooms behind them (interior mapping: one flat pane, a whole room)
makers.doors = () => {
  const N = 14, w = .5, h = 2.1, list: B9[] = [[-.62, h / 2 + .03, 0, .22, h + .06, .3, 0], [.62, h / 2 + .03, 0, .22, h + .06, .3, 0], [0, h + .12, 0, 1.62, .26, .36, 0], [0, h + .29, .02, 1.36, .12, .44, 0], [0, .03, .1, 1.5, .1, .62, 4], [0, h + .47, 0, .5, .26, .2, 0], [0, h / 2, -.1, 1.1, h, .04, 5], [0, h / 2, 0, 1.02, h, .1, 1], [.36, h * .46, .1, .1, .1, .12, 3], [.36, h * .46, -.1, .1, .1, .12, 3], [0, h * .62, .09, .22, .24, .1, 3]];
  const g = boxes(list), pane = new THREE.PlaneGeometry(1.02, h); pane.translate(0, h / 2, -.06); const pos = new Float32Array(N * 4), pa = new THREE.InstancedBufferAttribute(pos, 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute, st = new Float32Array(N * 4), sa = new THREE.InstancedBufferAttribute(st, 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
  const I = instancedBufferAttribute(pa), K = instancedBufferAttribute(sa), part = attribute('part', 'float'), u = { size: uniform(1), wood: col(), wood2: col(), wood3: col(), metal: col(), light: col(), wall1: col(), wall2: col(), wall3: col(), lamp: uniform(2.4), a: uniform(1), flip: uniform(1) }; // I = x, z, yaw, seed. K = rise, open, light, lean
  const put = (p: any) => { const q = yawed(p.mul(u.size), I.z); return vec3(I.x.add(q.x), q.y.sub(float(1).sub(K.x).mul(u.size).mul(h + .9)), I.y.add(q.z)); };
  const hinge = (p: any) => { const a = K.y.mul(1.95), x = p.x.mul(u.flip).add(w), z = p.z.sub(.02); return vec3(x.mul(cos(a)).sub(z.mul(sin(a))).sub(w).mul(u.flip), p.y, x.mul(sin(a)).add(z.mul(cos(a))).add(.02)); }, leaf = part.equal(1).or(part.equal(3));
  const m = new THREE.MeshStandardNodeMaterial({ roughness: .72, metalness: .05, flatShading: true }); m.positionNode = put(select(leaf, hinge(positionGeometry.sub(vec3(select(part.equal(3).and(positionGeometry.y.lessThan(h * .55)), u.flip.sub(1).mul(-.36), float(0)), 0, 0))), positionGeometry));
  const vp = whole(varying(part)), L = varying(positionGeometry), sd = varying(I.w), px = floor(L.sub(varying(T.normalLocal).mul(.006)).mul(22)), grain = mx_noise_float(vec3(px.x.mul(.6), px.y.mul(.07), sd.mul(40).add(px.z.mul(.3)))).mul(.2).add(hash(px.x.mul(17).add(px.y.mul(59)).add(px.z.mul(7)).add(4000)).mul(.09)).add(.93);
  const paint = select(sd.lessThan(.34), u.wood, select(sd.lessThan(.67), u.wood2, u.wood3)), ax = abs(L.x), ay = abs(fract(L.y.div(h).mul(3)).sub(.5)), panel = step(ax, .4).mul(step(ay, .4)).mul(step(.06, ax)), bevel = step(.33, max(ax.sub(.0), ay.mul(.9))).mul(panel);
  m.colorNode = select(vp.equal(3), u.metal, select(vp.equal(4), vec3(.34, .33, .36), select(vp.equal(1), paint.mul(panel.mul(-.22).add(1)).mul(bevel.mul(.5).add(1)), select(vp.equal(5), u.wood.mul(.25), paint.mul(.62))))).mul(grain); m.metalnessNode = select(vp.equal(3), float(.8), float(.02)); m.emissiveNode = u.light.mul(select(vp.equal(4), float(.5), float(.05))).mul(K.z).mul(step(-.2, L.z));
  // the room
  const r = new THREE.MeshBasicNodeMaterial({ side: THREE.FrontSide }); r.positionNode = put(positionGeometry); const rp = varying(positionGeometry), ry = varying(I.z), rs = varying(I.w), rl = varying(K.z), S2 = varying(I);
  r.colorNode = Fn(() => {
    const v = positionWorld.sub(cameraPosition), c = cos(ry), s = sin(ry), d = normalize(vec3(v.x.mul(c).sub(v.z.mul(s)), v.y, v.x.mul(s).add(v.z.mul(c)))).toVar(), p = vec3(rp.x, rp.y, 0), RX = 1.3, RY = 2.5, RZ = -2.3; d.z.assign(min(d.z, -.02));
    const tx = select(d.x.greaterThan(0), float(RX), float(-RX)).sub(p.x).div(select(abs(d.x).lessThan(.0001), float(.0001), d.x)), ty = select(d.y.greaterThan(0), float(RY), float(0)).sub(p.y).div(select(abs(d.y).lessThan(.0001), float(.0001), d.y)), tz = float(RZ).div(d.z), t = min(tx, min(ty, tz)), q = p.add(d.mul(t)), g2 = floor(q.mul(15)).add(.5).div(15).toVar();
    const wall = select(rs.lessThan(.34), u.wall1, select(rs.lessThan(.67), u.wall2, u.wall3)), back = tz.lessThanEqual(min(tx, ty)), side = tx.lessThan(min(ty, tz)), W = select(back, g2.x, g2.z), stripe = step(.5, fract(W.mul(2.6))).mul(.16).add(.86), dado = step(g2.y, .74), cc = wall.mul(stripe).toVar();
    cc.assign(mix(cc, vec3(.5, .34, .2).mul(step(.12, fract(W.mul(1.9))).mul(.3).add(.7)), dado.mul(select(back.or(side), float(1), float(0))))); const floorC = vec3(.44, .26, .14).mul(step(.1, fract(g2.x.mul(3))).mul(.35).add(.65)).mul(hash(floor(g2.x.mul(3)).add(rs.mul(90)).add(50)).mul(.3).add(.8)), rug = step(abs(g2.x), .62).mul(step(abs(g2.z.add(1.1)), .6)); cc.assign(select(back.or(side), cc, select(d.y.lessThan(0), mix(floorC, u.wall2.mul(.9), rug), vec3(.5, .42, .34))));
    // on the back wall: a fireplace, a picture, and somebody's clock
    const hx = g2.x.sub(rs.sub(.5).mul(.9)), hearth = step(abs(hx), .42).mul(step(g2.y, .82)), hole = step(abs(hx), .27).mul(step(g2.y, .58)).mul(step(.06, g2.y)), fl = hole.mul(step(g2.y, mx_noise_float(vec3(g2.x.mul(7), time.mul(3.4), rs.mul(30))).mul(.22).add(.34))), pic = step(abs(hx.sub(rs.mul(.2))), .24).mul(step(abs(g2.y.sub(1.42)), .2)), pin = step(abs(hx.sub(rs.mul(.2))), .17).mul(step(abs(g2.y.sub(1.42)), .13));
    const B = select(back, float(1), float(0)); cc.assign(mix(cc, vec3(.52, .4, .34), hearth.mul(B))); cc.assign(mix(cc, vec3(.05, .02, .02), hole.mul(B))); cc.assign(mix(cc, vec3(.6, .42, .16), pic.mul(B))); cc.assign(mix(cc, mix(u.wall3, vec3(.8, .8, .7), step(1.42, g2.y)), pin.mul(B)));
    const lp = vec3(rs.sub(.5).mul(.9), .5, -2), dist = length(g2.sub(lp)), lit = float(1).div(dist.mul(dist).mul(.75).add(.42)).mul(sin(time.mul(9).add(rs.mul(40))).mul(.07).add(.95)); void S2;
    return cc.mul(u.light).mul(lit.mul(u.lamp).add(.12)).add(mix(u.light, vec3(1, .9, .6), .3).mul(fl.mul(B)).mul(4)).mul(rl);
  })();
  // what falls out of the door
  const sg = new THREE.PlaneGeometry(1, 1, 1, 1); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, .5); const sm = mat(additive), len = 2.7; sm.positionNode = (() => { const p = positionGeometry, q = yawed(vec3(p.x.mul(mix(float(1), float(2.5), p.z)), .035, p.z.mul(len)).mul(vec3(u.size, 1, u.size)), I.z); return vec3(I.x.add(q.x), q.y, I.y.add(q.z)); })(); const sl = varying(positionGeometry), sk = varying(K.z.mul(K.y));
  sm.colorNode = Fn(() => { const z = floor(sl.z.mul(34)).div(34), x = floor(sl.x.mul(mix(float(1), float(2.5), z)).mul(16)).div(16).div(mix(float(1), float(2.5), z)), e = smoothstep(.5, .36, abs(x)).mul(float(1).sub(z).pow(1.6)); return u.light.mul(e).mul(sk).mul(.55); })();
  const G = new THREE.Group(), im = (g: THREE.BufferGeometry, m: THREE.Material) => { const x = new THREE.Mesh(many(g, N), m); x.frustumCulled = false; G.add(x); return x; }, a1 = im(g, m), a2 = im(pane, r), a3 = im(sg, sm); a1.receiveShadow = true; a1.castShadow = false; a3.renderOrder = 3; return { obj: G, u, busy: false, extra: { pa, sa, pos, st, N, all: [a1, a2, a3] } };
};
/** Doors that come out of the ground and open. count, radius, arc (0 = one row, spaced by `gap`), face ('in' or 'out'), size, rise, stagger, openAt, openDur, shutAt, mirror (hinges on the other side), colors [3 paints], walls [3 wallpapers], light, lamp */
export class Doors extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'doors', 4); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, { pa, sa, pos, st, N, all } = it.extra, n = Math.min(N, ev.count ?? 7), a = this.age, W = (ev.colors ?? ['#7a3a26', '#2c5a5c', '#8a6a2c']) as string[], Q = (ev.walls ?? ['#c8703c', '#6a8a5c', '#a84a50']) as string[];
    if (this.first) { c.point(ev.bone, ev.pos as V3, this.o, true); it.obj.position.set(this.o.x, c.ground, this.o.z); u.size.value = ev.size ?? 1.6; setC(u.wood, W[0]); setC(u.wood2, W[1] ?? W[0]); setC(u.wood3, W[2] ?? W[0]); setC(u.wall1, Q[0]); setC(u.wall2, Q[1] ?? Q[0]); setC(u.wall3, Q[2] ?? Q[0]); setC(u.metal, ev.metal ?? '#c89a4a'); setC(u.light, ev.light ?? '#ffb860'); u.lamp.value = ev.lamp ?? 2.4; u.flip.value = ev.mirror ? -1 : 1; for (const m of all) (m.geometry as THREE.InstancedBufferGeometry).instanceCount = n;
      const arc = (ev.arc ?? 360) * Math.PI / 180, full = (ev.arc ?? 360) >= 360, R = ev.radius ?? 5, t0 = (ev.turn ?? 0) * Math.PI / 180; for (let i = 0; i < n; i++) { const f = n > 1 ? full ? i / n : i / (n - 1) - .5 : 0, an = t0 + f * arc, row = ev.arc === 0; const along = (i - (n - 1) / 2) * (ev.gap ?? 2.6); pos.set([row ? Math.cos(t0) * along : Math.sin(an) * R, row ? -Math.sin(t0) * along : Math.cos(an) * R, row ? t0 : an + (ev.face === 'out' ? 0 : Math.PI), (i * .382 + (ev.seed ?? .1)) % 1], i * 4); } pa.needsUpdate = true; }
    const e = this.env(0, .6); for (let i = 0; i < n; i++) { const d = i * (ev.stagger ?? .06), k = outExpo((a - d) / (ev.rise ?? .4)), o = a - (ev.openAt ?? .7) - i * (ev.openStagger ?? .03), op = smooth(o / (ev.openDur ?? .35)) * (1 + .12 * Math.sin(Math.min(1, Math.max(0, o - .3) * 2.4) * Math.PI)), sh = ev.shutAt !== undefined ? smooth((a - ev.shutAt - i * .02) / .16) : 0; st.set([Math.max(0, k) * e, op * (1 - sh), sat(o / .2) * (1 - sh * .9) * e, 0], i * 4); } sa.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- a moon
makers.moon = () => {
  const u = { a: uniform(1), c: col(), dark: col(), halo: col(), sun: uniform(new THREE.Vector3(0, 0, 1)), turn: uniform(0), cells: uniform(26), crack: uniform(0), hot: col(), reach: uniform(2.2), burst: uniform(0) }, m = mat(premult);
  m.colorNode = Fn(() => {
    const p = floor(positionLocal.xy.mul(u.reach).mul(u.cells)).add(.5).div(u.cells).toVar(), r = length(p).toVar(), disc = step(r, 1).toVar(), z = sqrt(max(float(1).sub(r.mul(r)), 0)), n = vec3(p.x, p.y, z), c = cos(u.turn), s = sin(u.turn), q = vec3(n.x.mul(c).add(n.z.mul(s)), n.y, n.z.mul(c).sub(n.x.mul(s))).toVar();
    const w = T.mx_worley_noise_vec2(q.mul(2.3)), w2 = T.mx_worley_noise_vec2(q.mul(5.2).add(7)), sea = smoothstep(.02, .3, mx_noise_float(q.mul(1.5).add(3)).add(mx_noise_float(q.mul(4)).mul(.3))), rim = smoothstep(.14, .2, w.x).mul(smoothstep(.34, .22, w.x)), pit = smoothstep(.2, .12, w.x), rim2 = smoothstep(.12, .17, w2.x).mul(smoothstep(.28, .19, w2.x)), pit2 = smoothstep(.16, .1, w2.x);
    const alb = float(.8).sub(sea.mul(.3)).add(rim.mul(.26)).sub(pit.mul(.24)).add(rim2.mul(.13)).sub(pit2.mul(.13)), nl = dot(n, u.sun), di = hash(p.x.mul(913).add(p.y.mul(371)).add(900)).sub(.5).mul(.12), lit = floor(smoothstep(-.06, .7, nl.add(di)).mul(7).add(.4)).div(7), body = mix(u.dark, u.c, lit).mul(alb);
    const cr = T.mx_worley_noise_vec2(q.mul(2).add(vec3(3, 1, 5))), cw = u.crack.mul(.16).add(u.burst.mul(.2)), line = step(cr.y.sub(cr.x), cw.mul(mx_noise_float(q.mul(6)).mul(.5).add(1))).mul(step(.001, u.crack)), out = max(r.sub(1), 0), side = clamp(dot(normalize(vec3(p.x, p.y, .001)), u.sun).mul(.6).add(u.sun.z.mul(.7)).add(.25), .12, 1), cor = exp(out.mul(-9)).mul(.9).add(exp(out.mul(-2.2)).mul(.4)).mul(smoothstep(u.reach.sub(1), u.reach.sub(1).mul(.4), out)).mul(side).mul(float(1).sub(disc)).mul(smoothstep(0, 3, positionWorld.y)), lv = floor(cor.mul(10).add(di.mul(4)).add(.3)).div(10).max(0);
    return vec4(mix(body, u.hot, line).mul(disc).add(u.halo.mul(lv)).add(u.hot.mul(u.burst).mul(disc)).mul(u.a), disc.mul(u.a));
  })();
  return { obj: new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), u, busy: false, extra: { order: 5 } };
};
/** r0, r1, grow, phase [from, to] in degrees (0 full, 180 new) over phaseDur, turn (degrees a second), color, dark, halo, crackAt, crackDur, hot, path */
export class Moon extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'moon', 3); const u = this.it.u, g = ev.glow ?? 1.2; setC(u.c, ev.color ?? '#e8ecff', g); setC(u.dark, ev.shade ?? '#0c1024', 1); setC(u.halo, ev.halo ?? '#8aa0ff', ev.haloGlow ?? g); setC(u.hot, ev.hot ?? '#ffffff', ev.hotGlow ?? 3); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, a = this.age, k = smooth(a / (ev.grow ?? .8)), R = ((ev.r0 ?? .1) + ((ev.r1 ?? 1.5) - (ev.r0 ?? .1)) * k), ph = ev.phase ?? [0, 0], f = (ph[0] + (ph[1] - ph[0]) * smooth((a - (ev.phaseAt ?? 0)) / (ev.phaseDur ?? 1))) * Math.PI / 180;
    place(ev, a, c, this.o); it.obj.position.copy(this.o); u.reach.value = ev.reach ?? 2.2; it.obj.scale.setScalar(R * u.reach.value); u.cells.value = Math.max(5, Math.min(30, R / (ev.cell ?? .085))); u.sun.value.set(Math.sin(f) * .96, Math.sin(f) * .28, Math.cos(f)).normalize(); u.turn.value = (ev.turn0 ?? 0) + a * (ev.turn ?? 6) * Math.PI / 180; u.crack.value = ev.crackAt !== undefined ? sat((a - ev.crackAt) / (ev.crackDur ?? .6)) : 0; u.burst.value = ev.crackAt !== undefined ? sat((a - ev.crackAt - (ev.crackDur ?? .6) * .7) / ((ev.crackDur ?? .6) * .3)) ** 2 : 0; u.a.value = this.env(.25, .2);
  }
  face(cam: THREE.Camera) { this.it.obj.quaternion.copy(cam.quaternion); }
}

// ---------------------------------------------------------------- after-images, and doubles as tall as a house
makers.ghost = () => {
  const u = { a: uniform(1), c: col(), hot: col(), cut: uniform(0), cell: uniform(12), core: uniform(.14) }, m = new THREE.MeshBasicNodeMaterial({ ...additive, side: THREE.FrontSide });
  m.colorNode = Fn(() => { const v = normalize(cameraPosition.sub(positionWorld)), f = float(1).sub(clamp(abs(dot(v, normalWorld)), 0, 1)), q = floor(positionWorld.mul(u.cell)), n = hash(q.x.mul(17).add(q.y.mul(59)).add(q.z.mul(113)).add(5000)), row = step(.5, fract(q.y.mul(.25))).mul(.22).add(.86); const up = max(normalWorld.y, 0).mul(.3).add(abs(normalWorld.x).mul(.12)); return mix(u.c, u.hot, f.mul(f).mul(.7).add(up)).mul(f.pow(2).mul(.7).add(u.core).add(up)).mul(step(u.cut, n)).mul(row).mul(u.a); })();
  const pre = new THREE.MeshBasicNodeMaterial({ colorWrite: false, depthWrite: true, transparent: true }); m.depthFunc = THREE.LessEqualDepth;
  return { obj: new THREE.Group(), u, busy: false, extra: { m, pre, order: 5, mesh: null as THREE.SkinnedMesh | null, of: null as THREE.SkinnedMesh | null } };
};
/** Effects that show the champion's own body */
export const WEARS = ['ghost', 'mirror'];
/** Gives a pooled ghost the champion's mesh with a skeleton of its own that only moves when told to */
export const dress = (it: Item, src: THREE.SkinnedMesh) => {
  const x = it.extra; if (x.wear) return x.wear(src); if (x.of === src) return; undress(it); const sk = src.skeleton.clone(); sk.update = () => { }; const g = new THREE.SkinnedMesh(src.geometry, x.m); g.bind(sk, src.bindMatrix.clone()); g.bindMode = THREE.DetachedBindMode; g.bindMatrixInverse.copy(src.bindMatrix).invert(); g.frustumCulled = false; g.matrixAutoUpdate = false; g.matrix.copy(src.bindMatrix); const d = new THREE.SkinnedMesh(src.geometry, x.pre); d.bind(sk, src.bindMatrix.clone()); d.bindMode = THREE.DetachedBindMode; d.bindMatrixInverse.copy(g.bindMatrixInverse); d.frustumCulled = false; d.matrixAutoUpdate = false; d.matrix.copy(src.bindMatrix); d.renderOrder = 4.5; g.renderOrder = 5; it.obj.add(d, g); x.mesh = g; x.of = src;
};
export const undress = (it: Item) => { const x = it.extra; if (x.wear) return x.wear(null); if (x.mesh) { it.obj.clear(); x.mesh.skeleton.dispose(); } x.mesh = x.of = null; };
/** count and gap (several, one after the other), live (follows the champion), scale, pos (moves it), turn, color, hot, core (how solid) */
export class Ghost extends Shape {
  constructor(ev: VfxEvent, p: ShapePool, private i = 0) { super(ev, p, 'ghost', .6); this.dur += i * (ev.gap ?? .06); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, x = it.extra, u = it.u, a = this.age - this.i * (ev.gap ?? .06), src = c.body; it.obj.visible = false; if (!src || a < 0) return;
    dress(it, src);
    if (this.fresh || ev.live) { const g = x.mesh as THREE.SkinnedMesh; THREE.Skeleton.prototype.update.call(g.skeleton); this.fresh = false; }
    const k = (ev.scale ?? 1) * (ev.scale1 !== undefined ? 1 + (ev.scale1 / (ev.scale ?? 1) - 1) * outCubic(a / this.life()) : 1), P = (ev.pos ?? [0, 0, 0]) as V3, D = (ev.move ?? [0, 0, 0]) as V3, e = outCubic(a / this.life()); it.obj.position.set(P[0] + D[0] * e, P[1] + D[1] * e, P[2] + D[2] * e); it.obj.scale.setScalar(k); it.obj.rotation.y = (ev.turn ?? 0) * Math.PI / 180;
    u.cell.value = (ev.cell ?? 12) / k; u.core.value = ev.core ?? .14; const w = envelope(a, this.life(), ev.in ?? .02, ev.out ?? this.life() * .85); u.a.value = w; u.cut.value = (1 - w) * .75; it.obj.visible = true;
  }
  private fresh = true; private life() { return isFinite(this.dur) ? this.dur - this.i * (this.ev.gap ?? .06) : 1e3; }
}

// ---------------------------------------------------------------- shafts of light
makers.shaft = () => {
  const g = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true); g.translate(0, .5, 0); const u = { a: uniform(1), c: col(), hot: col(), ra: uniform(.3), rb: uniform(1.4), L: uniform(5), seed: uniform(0), rays: uniform(1), t: uniform(0), fade: uniform(1.2) }, m = mat(additive);
  const p = positionGeometry; m.positionNode = vec3(p.x.mul(mix(u.ra, u.rb, p.y)), p.y.mul(u.L), p.z.mul(mix(u.ra, u.rb, p.y))); const s = varying(p.y), an = varying(uv().x);
  m.colorNode = Fn(() => { const y = floor(s.mul(u.L).div(CELL * 1.4)).mul(CELL * 1.4).div(u.L), a = an.mul(TAU), n = mx_noise_float(vec3(floor(cos(a).mul(16)).div(4), floor(sin(a).mul(16)).div(4), u.seed.add(u.t.mul(.35)))).mul(.5).add(.5), v = normalize(cameraPosition.sub(positionWorld)), soft = clamp(abs(dot(v, normalWorld)), 0, 1).pow(1.7), k = mix(float(.75), n.mul(1.5), u.rays).mul(soft).mul(float(1).sub(y).pow(u.fade)).mul(smoothstep(0, .04, y)).mul(.5); return mix(u.c, u.hot, k.mul(k)).mul(k).mul(u.a); })();
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; return { obj: mesh, u, busy: false };
};
/** A cone of light from `bone`/`pos` towards `aim` (a direction) or `toPos`. length, r0, r1, rays (0 smooth .. 1 streaky), sweep [degrees from, to] turns it about Y */
export class Shaft extends Shape {
  constructor(ev: VfxEvent, p: ShapePool, private i = 0, private n = 1) { super(ev, p, 'shaft', 1.5); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, u = it.u, d = new THREE.Vector3(); if (this.first) u.seed.value = c.rnd() * 30; place(ev, this.age, c, this.o); if (ev.toPos) c.point(ev.to, ev.toPos as V3, d, !ev.to).sub(this.o); else d.set(...((ev.aim ?? [0, 1, 0]) as V3)); if (this.n > 1) { const a = this.i / this.n * TAU + (ev.spin ?? 0) * this.age; d.applyAxisAngle(new THREE.Vector3(0, 1, 0), a); if (ev.ring) this.o.add(new THREE.Vector3(Math.sin(a) * ev.ring, 0, Math.cos(a) * ev.ring)); }
    if (ev.sweep) d.applyAxisAngle(new THREE.Vector3(0, 1, 0), (ev.sweep[0] + (ev.sweep[1] - ev.sweep[0]) * smooth(this.age / this.dur)) * Math.PI / 180); const L = ev.length ?? (ev.toPos ? d.length() : 6), e = this.env(.2, .4); d.normalize(); it.obj.position.copy(this.o); it.obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); u.L.value = L * (ev.shoot ? outExpo(this.age / ev.shoot) : 1); u.ra.value = (ev.r0 ?? .2) * (.5 + .5 * e); u.rb.value = (ev.r1 ?? 1.4) * (.5 + .5 * e); u.rays.value = ev.rays ?? .8; u.fade.value = ev.fade ?? 1.2; u.t.value = this.age * (ev.flow ?? 1); u.a.value = e;
  }
}

// ---------------------------------------------------------------- domes and bubbles
makers.dome = () => {
  const u = { a: uniform(1), c: col(), hot: col(), R: uniform(2), kind: uniform(0), n: uniform(16), t: uniform(0), k: uniform(1), fill: uniform(.1) }, m = mat({ ...additive });
  m.colorNode = Fn(() => {
    const d = normalize(positionLocal), g = floor(d.mul(u.R).div(CELL * 1.5)).add(.5).mul(CELL * 1.5).div(u.R).toVar(), az = atan(g.x, g.z), el = asin(clamp(g.y.div(length(g)), -1, 1)), v = normalize(cameraPosition.sub(positionWorld)), f = float(1).sub(clamp(abs(dot(v, normalWorld)), 0, 1)).toVar(), h = hash(g.x.mul(171).add(g.y.mul(593)).add(g.z.mul(1133)).add(5000));
    const ribs = step(abs(fract(az.mul(u.n.div(TAU))).sub(.5)), .06).add(step(abs(fract(el.mul(u.n.div(TAU))).sub(.5)), .05)), cells = step(.8, mx_noise_float(g.mul(u.R).mul(1.3).add(vec3(0, u.t.mul(-.7), 0))).mul(.5).add(.5).add(h.mul(.24))), oil = sin(el.mul(9).add(az.mul(2)).add(mx_noise_float(g.mul(2.4).add(u.t.mul(.4))).mul(5))).mul(.5).add(.5).pow(3).mul(.4);
    const pat = select(u.kind.lessThan(.5), cells.mul(.8), select(u.kind.lessThan(1.5), ribs, oil)), front = step(h.mul(.25).add(el.div(3.1416).add(.5)), u.k.mul(1.3)), e = f.pow(3.4).mul(.7).add(u.fill.mul(.5)).add(pat.mul(f.mul(.34).add(.08))); return mix(u.c, u.hot, clamp(f.pow(7).mul(.8).add(pat.mul(.15)), 0, 1)).mul(e).mul(front).mul(u.a);
  })();
  return { obj: new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), m), u, busy: false, extra: { order: 5 } };
};
/** radius (or r0, r1), kind 'cells' | 'ribs' | 'bubble', squash (height against width), build (seconds to close from the ground up), fill, path */
export class Dome extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'dome', 2); }
  protected step(_: number, c: Ctx) { const { ev, it } = this, u = it.u, r0 = ev.r0 ?? ev.radius ?? 2, r1 = ev.r1 ?? ev.radius ?? r0, R = r0 + (r1 - r0) * outCubic(this.age / (ev.grow ?? .6)), w = 1 + Math.sin(this.age * 7) * (ev.wobble ?? 0); if (this.first || ev.follow || ev.path) place(ev.bone && !ev.path ? { ...ev, flat: ev.flat ?? true } : ev, this.age, c, this.o); it.obj.position.copy(this.o); it.obj.scale.set(R * w, R * (ev.squash ?? 1) / w, R * w); u.R.value = R; u.kind.value = ev.kind === 'ribs' ? 1 : ev.kind === 'bubble' ? 2 : 0; u.n.value = ev.count ?? 16; u.t.value = this.age; u.k.value = ev.build ? smooth(this.age / ev.build) : 1; u.fill.value = ev.fill ?? .06; u.a.value = this.env(.12, .35); }
}

// ---------------------------------------------------------------- lines: constellations and lightning
makers.lines = () => {
  const N = 180, g = new THREE.BoxGeometry(1, 1, 1), heat = new THREE.InstancedBufferAttribute(new Float32Array(N), 1).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute, u = { a: uniform(1), c: col(), hot: col() }, m = mat(additive), H = varying(instancedBufferAttribute(heat));
  m.colorNode = mix(u.c, u.hot, H).mul(H.mul(.55).add(.25)).mul(hash(floor(positionWorld.mul(14)).dot(vec3(17, 59, 113)).add(floor(time.mul(14)).mul(31)).add(4000)).mul(.45).add(.75)).mul(u.a);
  const im = new THREE.InstancedMesh(g, m, N); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; return { obj: im, u, busy: false, extra: { heat, N } };
};
const Mt = new THREE.Matrix4(), Qt = new THREE.Quaternion(), St = new THREE.Vector3(), Yx = new THREE.Vector3(0, 1, 0), Va = new THREE.Vector3(), Vb = new THREE.Vector3(), Vc = new THREE.Vector3();
/** pts: points in metres, links: pairs of point numbers (left out: one after the other). draw: seconds to draw it. node: star size. Or bone/pos to to/toPos with jag (metres), parts, forks, rate (new shapes a second) for lightning. scale, at: moves the whole drawing */
export class Lines extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'lines', 1); }
  protected step(_: number, c: Ctx) {
    const { ev, it } = this, im = it.obj as THREE.InstancedMesh, { heat, N } = it.extra, w = ev.width ?? .05; let n = 0; it.u.a.value = this.env(.02, .3); const h = heat.array as Float32Array;
    const seg = (a: THREE.Vector3, b: THREE.Vector3, w: number, hot: number) => { if (n >= N) return; const L = a.distanceTo(b); if (L < .001) return; Mt.compose(Vc.copy(a).add(b).multiplyScalar(.5), Qt.setFromUnitVectors(Yx, St.copy(b).sub(a).divideScalar(L)), new THREE.Vector3(w, L, w)); im.setMatrixAt(n, Mt); h[n++] = hot; }, dot3 = (a: THREE.Vector3, s: number, hot: number, r: number) => { if (n >= N || s <= 0) return; Mt.compose(a, Qt.setFromAxisAngle(St.set(.5, .7, .5).normalize(), r), new THREE.Vector3(s, s, s)); im.setMatrixAt(n, Mt); h[n++] = hot; };
    if (ev.pts) {
      const O = c.point(ev.bone, (ev.at ?? [0, 0, 0]) as V3, this.o, true), s = ev.scale ?? 1, P = (ev.pts as V3[]).map(p => new THREE.Vector3(p[0] * s, p[1] * s, p[2] * s).add(O)), L = (ev.links ?? P.slice(1).map((_, i) => [i, i + 1])) as [number, number][], T0 = ev.draw ?? .6, x = this.age / T0 * L.length; L.forEach(([a, b], i) => { const k = sat(x - i); if (k > 0) seg(P[a], Va.copy(P[a]).lerp(P[b], k), w, .25 + .75 * (k < 1 ? 1 : 0)); }); const seen = new Map<number, number>(); L.forEach(([a, b], i) => { if (!seen.has(a)) seen.set(a, i); if (!seen.has(b)) seen.set(b, i + 1); });
      P.forEach((p, i) => { const k = x - (seen.get(i) ?? 0) + .2; if (k > 0) { const s = (ev.node ?? .16) * (1 + .7 * Math.max(0, 1 - k)) * (1 + .16 * Math.sin(this.age * 6 + i * 2)); dot3(p, s, 1, this.age + i); dot3(p, s * .6, 1, -this.age * 1.4 + i); } });
    } else {
      place(ev, this.age, c, Va); c.point(ev.to, ev.toPos as V3, Vb, !ev.to); const f = Math.floor(this.age * (ev.rate ?? 18)), rnd = (i: number) => { const x = Math.sin((i + 1) * 127.1 + f * 311.7 + (ev.seed ?? 0) * 74.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }, K = ev.parts ?? 12, j = ev.jag ?? .35, reach = ev.draw ? sat(this.age / ev.draw) : 1; let p = Va.clone(); for (let i = 1; i <= K; i++) { const k = i / K; if (k > reach + 1e-6) break; const s = Math.sin(k * Math.PI) ** .6, q = new THREE.Vector3().lerpVectors(Va, Vb, k).add(St.set(rnd(i * 3), rnd(i * 3 + 1), rnd(i * 3 + 2)).multiplyScalar(j * s)); seg(p, q, w * (1.2 - .5 * k), 1); if (i < K && rnd(i * 7 + 40) > 1 - (ev.forks ?? .5) * 2) { let b = q.clone(); for (let e = 0; e < 3; e++) { const z = b.clone().add(new THREE.Vector3(rnd(i * 11 + e), rnd(i * 13 + e) - .3, rnd(i * 17 + e)).multiplyScalar(j * 1.5)); seg(b, z, w * (.5 - e * .12), .5); b = z; } } p = q; }
    }
    im.count = n; im.visible = n > 0; if (n) { im.instanceMatrix.needsUpdate = true; heat.needsUpdate = true; }
  }
}

// ---------------------------------------------------------------- ribbons that wind around something
makers.ribbon = () => {
  const SEG = 90, NI = 14, g = new THREE.BufferGeometry(), p: number[] = [], id: number[] = []; for (let i = 0; i <= SEG; i++) p.push(i / SEG, 0, 0, i / SEG, 1, 0); for (let i = 0; i < SEG; i++) { const a = i * 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); const ig = many(g, NI);
  const S = new Float32Array(NI * 2); const sa = new THREE.InstancedBufferAttribute(S, 2).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute, I = instancedBufferAttribute(sa), u = { a: uniform(1), c: col(), hot: col(), r0: uniform(1), r1: uniform(1), y0: uniform(0), y1: uniform(4), turns: uniform(1.5), spin: uniform(2), t: uniform(0), w: uniform(.3), head: uniform(1), tail: uniform(2), len: uniform(8), pinch: uniform(0) }, m = mat(additive), s = positionGeometry.x, side = positionGeometry.y;
  m.positionNode = Fn(() => { const an = I.x.mul(TAU).add(s.mul(u.turns).mul(TAU)).add(u.t.mul(u.spin)), r = mix(u.r0, u.r1, s).sub(sin(s.mul(3.14159)).mul(u.pinch)), w = u.w.mul(sin(s.mul(3.14159)).pow(.5)), y = mix(u.y0, u.y1, s).add(I.y.sub(.5).mul(.5)); return vec3(sin(an).mul(r), y.add(side.sub(.5).mul(w)), cos(an).mul(r)); })();
  const vs = varying(s), vv = varying(side), vi = varying(I.x); m.colorNode = Fn(() => { const x = floor(vs.mul(u.len).div(CELL)), y = floor(vv.mul(max(u.w.div(CELL), 3))).add(.5).div(max(u.w.div(CELL), 3)), n = hash(x.mul(3.1).add(y.mul(217)).add(vi.mul(900)).add(300)), q = x.mul(CELL).div(u.len), body = smoothstep(0, .05, u.head.sub(q)).mul(smoothstep(u.tail, u.tail.mul(.2), u.head.sub(q))), e = float(1).sub(abs(y.sub(.5)).mul(2)), k = body.mul(e.mul(.75).add(.25)).mul(step(n.mul(.5), body.mul(e.add(.35)))), hot = smoothstep(.16, 0, u.head.sub(q)).mul(step(q, u.head)); return mix(u.c, u.hot, clamp(e.pow(4).mul(.4).add(hot), 0, 1)).mul(k).mul(.6).mul(u.a); })();
  const mesh = new THREE.Mesh(ig, m); mesh.frustumCulled = false; return { obj: mesh, u, busy: false, extra: { sa, S, ig } };
};
/** count, r0, r1 (radius below and above), height [low, high], turns, spin, width, draw (seconds until the head is through), tail (0..1 of the length, more than 1 stays), pinch */
export class Ribbon extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'ribbon', 1.6); }
  protected step(_: number, c: Ctx) { const { ev, it } = this, u = it.u, { sa, S, ig } = it.extra, n = Math.min(14, ev.count ?? 3), h = ev.height ?? [0, 4]; if (this.first) { for (let i = 0; i < n; i++) S.set([i / n + (ev.scatter ? c.rnd() * ev.scatter : 0), ev.scatter ? c.rnd() : .5], i * 2); sa.needsUpdate = true; ig.instanceCount = n; } if (this.first || ev.follow || ev.path) place(ev.bone && !ev.path ? { ...ev, flat: true } : ev, this.age, c, this.o); it.obj.position.copy(this.o); if (ev.rot) it.obj.rotation.set(...(ev.rot as V3).map(x => x * Math.PI / 180) as V3, 'YXZ'); else it.obj.rotation.set(0, 0, 0); const g = ev.grow ? outCubic(this.age / ev.grow) : 1; u.r0.value = (ev.r0 ?? 1) * g; u.r1.value = (ev.r1 ?? ev.r0 ?? 1) * g; u.y0.value = h[0]; u.y1.value = h[0] + (h[1] - h[0]) * g; u.turns.value = ev.turns ?? 1.5; u.spin.value = ev.spin ?? 2; u.w.value = ev.width ?? .3; u.t.value = this.age; u.tail.value = ev.tail ?? .6; u.head.value = this.age / (ev.draw ?? this.dur * .8) * (1 + (ev.tail && ev.tail > 1 ? 0 : ev.tail ?? .6)); u.pinch.value = ev.pinch ?? 0; u.len.value = Math.hypot((ev.turns ?? 1.5) * TAU * Math.max(ev.r0 ?? 1, ev.r1 ?? 1), h[1] - h[0]); u.a.value = this.env(.08, .3); }
}

// ---------------------------------------------------------------- seals drawn from a list of layers, so every champion can have its own circle
type Layer = { ring?: number; ticks?: number; petals?: number; dots?: number; moons?: number; poly?: number; star?: number; staves?: number; keys?: number; waves?: number; r?: [number, number] | number; w?: number; step?: number; rot?: number; size?: number; v?: number; fill?: number };
const seals = new Map<string, THREE.DataTexture>();
const seal = (art: Layer[]) => {
  const key = JSON.stringify(art), old = seals.get(key); if (old) return old; const N = 232, d = new Uint8Array(N * N * 4), P = 1 / N * 2, D = Math.PI / 180;
  const cov = (l: Layer, x: number, y: number): boolean => {
    const r = Math.hypot(x, y), a0 = Math.atan2(x, y) - (l.rot ?? 0) * D, w = (l.w ?? 1) * P, R = Array.isArray(l.r) ? l.r : [l.r ?? 0, 1], one = Array.isArray(l.r) ? (l.r[0] + l.r[1]) / 2 : l.r ?? .8, sec = (n: number) => { const s = Math.PI * 2 / n, k = Math.round(a0 / s), a = a0 - k * s; return [Math.sin(a) * r, Math.cos(a) * r, k] as const; };
    if (l.ring !== undefined) return Math.abs(r - l.ring) < w; if (l.ticks) { const [u] = sec(l.ticks); return Math.abs(u) < w && r > R[0] && r < R[1]; }
    if (l.petals) { const [u, v] = sec(l.petals), k = (v - R[0]) / (R[1] - R[0]); if (k < 0 || k > 1) return false; const h = (l.size ?? .1) * Math.sin(Math.PI * k ** .75) ** .8; return l.fill ? Math.abs(u) < h : Math.abs(Math.abs(u) - h) < w * 1.1 || Math.abs(u) < w * .5 && k > .25 && k < .7; }
    if (l.dots) { const [u, v] = sec(l.dots); return Math.max(Math.abs(u), Math.abs(v - one)) < (l.size ?? .02); }
    if (l.moons) { const [u, v, k] = sec(l.moons), s = l.size ?? .06, q = Math.hypot(u, v - one); if (Math.abs(q - s) < w * .8) return true; const n = ((k % l.moons) + l.moons) % l.moons, f = n / l.moons * 2 - 1; return q < s * .8 && Math.hypot(u - f * s * 2.1, v - one) > s * .98 && n !== 0; }
    if (l.poly) { const [, v] = sec(l.poly); return Math.abs(v - one * Math.cos(Math.PI / l.poly)) < w; } // a polygon through its corners
    if (l.star) { const n = l.star, k = l.step ?? 2; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (l.rot ?? 0) * D, b = (i + k) / n * Math.PI * 2 + (l.rot ?? 0) * D, ax = Math.sin(a) * one, ay = Math.cos(a) * one, bx = Math.sin(b) * one, by = Math.cos(b) * one, t = sat(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)); if (Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t) < w) return true; } return false; }
    if (l.staves) { const g = (R[1] - R[0]) / 4; for (let i = 0; i < 5; i++) if (Math.abs(r - R[0] - g * i) < w * .55) return true; const [u, v, k] = sec(l.staves), n = Math.abs(Math.round(Math.sin(k * 12.9) * 43)) % 5, y0 = R[0] + g * n; return Math.hypot(u * .8, v - y0) < g * .62 || Math.abs(u - g * .58) < w * .7 && v > y0 && v < y0 + g * 2.6; } // notes on five lines
    if (l.keys) { const [u, v] = sec(l.keys), s = l.size ?? .07; return Math.hypot(u, v - one - s * .35) < s * .5 || Math.abs(u) < s * (.16 + (one - v) / s * .16) && v < one && v > one - s; } // keyholes
    if (l.waves) { const s = Math.sin(a0 * l.waves) * (l.size ?? .03); return Math.abs(r - one - s) < w; }
    return false;
  };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; const px = (x + .5) / N * 2 - 1, py = (y + .5) / N * 2 - 1; for (const l of art) if (cov(l, px, py)) v = Math.max(v, l.v ?? 1); const o = (y * N + x) * 4; d[o] = d[o + 1] = d[o + 2] = v * 255; d[o + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; seals.set(key, t); return t;
};
makers.seal = () => {
  const u = { R: uniform(2), a: uniform(1), k: uniform(0), c: col(), hot: col(), rot: uniform(0), pulse: uniform(0) }, tex = texture(seal([{ ring: .9 }])), m = mat(additive);
  m.colorNode = Fn(() => { const N = 232, g = floor(uv().mul(N)).add(.5).div(N), p = g.mul(2).sub(1), r = length(p), cr = cos(u.rot), sr = sin(u.rot), q = vec2(p.x.mul(cr).sub(p.y.mul(sr)), p.x.mul(sr).add(p.y.mul(cr))), v = tex.sample(q.mul(.5).add(.5)).r.mul(step(r, 1)), sw = u.k.mul(1.15), on = step(r, sw), edge = smoothstep(.18, 0, sw.sub(r)).mul(on).mul(step(sw, 1.14)), beat = smoothstep(.12, 0, abs(r.sub(u.pulse))).mul(1.6), wash = float(1).sub(r).max(0).mul(.1); return mix(u.c, u.hot, clamp(edge.mul(.8).add(beat.mul(.4)), 0, 1)).mul(v.mul(edge.mul(2.4).add(beat).add(1)).add(wash)).mul(on).mul(u.a); })();
  return { obj: new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), u, busy: false, extra: { tex } };
};
/** art: layers from the centre out (see `Layer`), radius, sweep, spin, rot (stands it up), beat (seconds between pulses), path */
export class Seal extends Shape {
  constructor(ev: VfxEvent, p: ShapePool) { super(ev, p, 'seal', 2); this.it.extra.tex.value = seal(ev.art as Layer[]); this.it.u.rot.value = (ev.turn ?? 0) * Math.PI / 180; }
  protected step(dt: number, c: Ctx) { const { ev, it } = this, u = it.u, R = (ev.radius ?? 2) * (ev.r1 ? 1 + (ev.r1 / (ev.radius ?? 2) - 1) * outCubic(this.age / this.dur) : 1); if (this.first || ev.follow || ev.path) { place({ ...ev, flat: ev.flat ?? true }, this.age, c, this.o); if (!ev.air && !ev.path && !ev.rot) this.o.y = c.ground + .028; } it.obj.position.copy(this.o); if (ev.move) it.obj.position.addScaledVector(new THREE.Vector3(...(ev.move as V3)), outCubic(this.age / this.dur)); if (ev.rot) it.obj.rotation.set(...(ev.rot as V3).map(x => x * Math.PI / 180) as V3, 'YXZ'); else it.obj.rotation.set(-Math.PI / 2, 0, 0); it.obj.scale.setScalar(R); u.R.value = R; u.k.value = outCubic(this.age / (ev.sweep ?? .6)); u.rot.value += dt * (ev.spin ?? .3); u.pulse.value = ev.beat ? (this.age % ev.beat) / ev.beat * 1.4 - .15 : -1; u.a.value = this.env(.12, .5); }
}
/** Drawings are made before the champion appears, not in the middle of an ability */
export const prepare = (list: VfxEvent[]) => { prepareFlags(list); list.forEach(e => { if (e.type === 'seal' && e.art) seal(e.art); }); };

export const HERO: Record<string, new (ev: VfxEvent, p: ShapePool, i?: number, n?: number) => Shape> = { garden: Garden, sea: Sea, swarm: Swarm, doors: Doors, moon: Moon, ghost: Ghost, shaft: Shaft, dome: Dome, lines: Lines, ribbon: Ribbon, seal: Seal, sun: Sun, blades: Blades, loops: Loops, scar: Scar, orbit: Orbit, constellation: Constellation, rift: Rift, night: Night, breath: Breath, starfall: Starfall, legion: Legion, volley: Volley, banner: Banner, bolt: Bolt, rain: Rain, twister: Twister, thunderhead: Thunderhead, rainbow: Rainbow, anchor: Anchor, chain: Chain, uplift: Uplift, clump: Clump, fleet: Fleet, dent: Dent, stroke: Stroke, blot: Blot, letters: Letters, page: Page, popup: Popup, dice: Dice, cards: Cards, coins: Coins, roulette: Roulette, road: Road, traffic: Traffic, lane: Lane, tollgate: Tollgate, signs: Signs, mirror: Mirror, ray: Ray, splinters: Splinters, pane: Pane, quilt: Quilt, pillow: Pillow, beast: Beast, mobile: Mobile, wail: Wail, slash: Slash, crown: Crown, bulwark: Bulwark, spirit: Spirit, serpent: Serpent };
/** The pool an event draws from, for warming up */
export const poolOf = (e: VfxEvent) => e.type === 'garden' ? 'garden-' + (e.kind ?? 'anemone') : e.type === 'traffic' ? 'traffic-' + (e.kind ?? 'coach') : e.type === 'swarm' ? 'swarm-' + (e.kind ?? 'moth') : e.type === 'orbit' ? 'orbit-' + (e.kind === 'stone' ? 'stone' : 'star') : e.type;
void If;
