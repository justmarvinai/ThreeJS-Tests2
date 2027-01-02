/**
 * Plays an asset's vfx.json. Events fire when the clip's own time crosses `t`, so effects stay locked to the animation at any
 * speed, and scrubbing re-simulates from the start of the clip with the same random seed: a paused frame shows the true effect.
 */
import * as THREE from 'three/webgpu';
import type { VfxData, VfxEvent } from '../../data/library';
import { CubePool, Emitter } from './cubes';
import { Beam, Cracks, Orb, Pillar, Ring, ShapePool, Sigil, Spikes, Trail } from './shapes';
import type { Daylight } from '../sky';
import { HERO, WEARS, dress, poolOf, prepare, undress } from './hero';
import { envelope, keyed, place, sat, smooth, type Ctx, type Effect, type Keys, type V3 } from './util';

export type Shot = { w: number; az: number; el: number; dist: number; fov: number; target: THREE.Vector3; roll: number };
export type WorldState = { dim: number; glow: number; shake: number; flash: number; flashColor: THREE.Color; timeScale: number; shots: Shot[]; /** colour of the whole picture, 0 = untouched */ tint: number; tintColor: THREE.Color; /** hard two-tone cut, for a frame or two */ ink: number; inkA: THREE.Color; inkB: THREE.Color; /** lens waves running through the picture */ warps: { p: THREE.Vector3; r: number; w: number; amp: number }[]; /** another time of day over this stage, 0 = its own */ day: number; dayTo: Daylight | null; /** the turning sky behind everything, how long its trails are, and how fast it turns (turns per second) */ heaven: number; expo: number; spin: number; /** the whole stage turned around the champion, in degrees */ turn: number; axis: 'x' | 'y' | 'z'; pivot: number; /** colour leaves the picture, all but one: how much, how far from `drainP` it has got (metres, 0 = everywhere), and the one that stays */ drain: number; drainR: number; drainP: THREE.Vector3; keep: THREE.Color; /** the picture becomes an ink drawing on parchment: how much, how far from `sketchP` it has got (metres, 0 = everywhere) and how far from there the colours are back already */ sketch: number; sketchR: number; sketchHole: number; sketchP: THREE.Vector3; /** the picture seen through a kaleidoscope: how much of it (from the edges inwards), sectors, turn in degrees */ kaleido: number; sectors: number; kaleidoTurn: number; /** the point in the picture that all sectors start from (half heights from its middle), and the direction they look from there (degrees, 90 is down) */ kaleidoAt: number[] };
const LIGHTS = 4, KIND: Record<string, string> = { ring: 'ring', sigil: 'sigil', cracks: 'cracks', pillars: 'pillar', beam: 'pillar', orb: 'orb', trail: 'trail', spikes: 'spikes' };

/** Envelope-only events: lights, world dim, camera, shake, time, body glow */
class Track implements Effect {
  age = 0; dur: number; rel = Infinity; light: THREE.PointLight | null = null; p = new THREE.Vector3(); first = true;
  constructor(public ev: VfxEvent) { this.dur = ev.while ? Infinity : ev.dur ?? .3; }
  get w() { return envelope(this.age, Math.min(this.dur, this.rel), this.ev.in ?? .04, this.ev.out ?? this.dur * .8); }
  update(dt: number, c: Ctx) { this.age += dt; if (this.age >= Math.min(this.dur, this.rel)) return false; if (this.first || this.ev.follow !== false) place(this.ev, this.age, c, this.p); this.first = false; return true; }
  end() { if (this.light) { this.light.intensity = 0; this.light.userData.busy = false; } this.light = null; } release() { this.rel = this.age + (this.ev.out ?? .35); }
}

export class VfxSystem implements Ctx {
  readonly scene = new THREE.Group(); ground = 0; bodyGlow = 1; enabled = true; body: THREE.SkinnedMesh | null = null; /** an effect needs the picture of this moment (viewer.ts takes it) */ wants = false; freeze = () => { this.wants = true; };
  readonly state: WorldState = { dim: 1, glow: 1, shake: 0, flash: 0, flashColor: new THREE.Color('#fff'), timeScale: 1, shots: [], tint: 0, tintColor: new THREE.Color('#fff'), ink: 0, inkA: new THREE.Color('#000'), inkB: new THREE.Color('#fff'), warps: [], day: 0, dayTo: null, heaven: 0, expo: 0, spin: 0, turn: 0, axis: 'y', pivot: 0, drain: 0, drainR: 0, drainP: new THREE.Vector3(), sketch: 0, sketchR: 0, sketchHole: 0, sketchP: new THREE.Vector3(), keep: new THREE.Color('#ff2030'), kaleido: 0, sectors: 6, kaleidoTurn: 0, kaleidoAt: [0, 0, 90] };
  private glowCubes = new CubePool(1400, false); private debris = new CubePool(220, true); private shapes = new ShapePool(this.scene); private lights: THREE.PointLight[] = [];
  private live: Effect[] = []; private data: VfxData | null = null; private bones = new Map<string, THREE.Object3D>(); private clip = ''; private seed = 1; private always: Effect[] = [];

  constructor() { this.scene.add(this.glowCubes.mesh, this.debris.mesh); for (let i = 0; i < LIGHTS; i++) { const l = new THREE.PointLight('#fff', 0, 10, 1.7); this.lights.push(l); this.scene.add(l); } }

  rnd = () => { this.seed = (this.seed + 0x6d2b79f5) | 0; let t = Math.imul(this.seed ^ (this.seed >>> 15), 1 | this.seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  range = (r: number | [number, number]) => typeof r === 'number' ? r : r[0] + (r[1] - r[0]) * this.rnd();
  point(bone: string | undefined, off: V3 | undefined, out: THREE.Vector3, flat = false) {
    const b = bone ? this.bones.get(bone) : undefined; if (!b) return out.set(...(off ?? [0, 0, 0]));
    if (flat || !off) { out.setFromMatrixPosition(b.matrixWorld); if (off) out.add(new THREE.Vector3(...off)); return out; }
    return out.set(-off[0], off[1], -off[2]).applyMatrix4(b.matrixWorld); // Blockbench bones face -Z; vfx.json always uses +Z = forward
  }

  size(bone: string | undefined) { const e = bone ? this.bones.get(bone)?.matrixWorld.elements : undefined; return e ? sat(Math.hypot(e[0], e[1], e[2])) : 1; }

  setAsset(data: VfxData | null, bones: Map<string, THREE.Object3D>, body: THREE.SkinnedMesh | null = null) { this.reset(); for (const k of WEARS) this.shapes.each(k, undress); this.data = data; this.bones = bones; this.body = body; for (const l of [...Object.values(data?.clips ?? {}), data?.always ?? []]) prepare(l); }
  /** The same champion in another form: what is still flying lands, everything that lasts lets go, and the new form takes over the same lamps and pools */
  change(data: VfxData | null, bones: Map<string, THREE.Object3D>, body: THREE.SkinnedMesh | null) { for (const e of this.live) if (!isFinite(e.dur) || e.ev.while || (e instanceof Track && e.ev.type !== 'flash')) e.release(); this.always.length = 0; for (const k of WEARS) this.shapes.each(k, undress); this.data = data; this.bones = bones; this.body = body; }
  /** What another form needs beyond the shapes that already exist, built but hidden */
  extra(data: VfxData | null) { for (const l of [...Object.values(data?.clips ?? {}), data?.always ?? []]) prepare(l); return this.shapes.grow(this.need(data)); }
  /** Does this champion have an effect of that kind anywhere? */
  uses(type: string) { return [...Object.values(this.data?.clips ?? {}), this.data?.always ?? []].some(l => l.some(e => e.type === type)); }
  events(clip: string) { return this.data?.clips[clip] ?? []; }

  private spawn(ev: VfxEvent) {
    const add = (e: Effect) => { this.live.push(e); return e; }; const S = this.shapes;
    const H = HERO[ev.type]; if (H) { const n = ev.type === 'ghost' || ev.type === 'shaft' ? ev.count ?? 1 : 1; let e!: Effect; for (let i = 0; i < n; i++) e = add(new H(ev, S, i, n)); return e; }
    switch (ev.type) {
      case 'burst': case 'stream': case 'implode': return add(new Emitter(ev, ev.debris ? this.debris : this.glowCubes, !!ev.debris));
      case 'ring': return add(new Ring(ev, S)); case 'sigil': return add(new Sigil(ev, S)); case 'cracks': return add(new Cracks(ev, S)); case 'beam': return add(new Beam(ev, S)); case 'orb': return add(new Orb(ev, S)); case 'trail': return add(new Trail(ev, S)); case 'spikes': return add(new Spikes(ev, S));
      case 'pillars': { const n = ev.count ?? 1; let e!: Effect; for (let i = 0; i < n; i++) e = add(new Pillar(ev, S, i, n)); return e; }
      case 'flash': { const t = new Track(ev); if (ev.light !== 0) { const l = this.lights.find(l => !l.userData.busy); if (l) { l.userData.busy = true; t.light = l; l.color.set(ev.color ?? '#ffa040'); l.distance = ev.distance ?? 10; } } return add(t); }
      default: return add(new Track(ev));
    }
  }

  /** An effect that never stops takes a break in the clips named in `not`: it holds still and is not drawn */
  private rest(e: Effect, clip: string) { const off = !!(e.ev.not as string[] | undefined)?.includes(clip), x = e as any; x.paused = off; if (x.it) x.it.obj.visible = !off; if (x.light && off) x.light.intensity = 0; }
  startClip(clip: string) {
    for (const e of this.live) if (e.ev.while && !this.always.includes(e)) e.release();
    this.clip = clip; this.seed = 1234567; for (const e of this.always) this.rest(e, clip);
    if (this.enabled) for (const ev of this.events(clip)) if (ev.while && !ev.t) this.spawn(ev);
    if (this.enabled && !this.always.length) for (const ev of this.data?.always ?? []) { const e = this.spawn({ ...ev, while: true }); this.rest(e, clip); this.always.push(e); }
  }
  /** Fire everything in (from, to] of the current clip. The first frame includes t = 0. */
  fire(from: number, to: number) { if (!this.enabled) return; for (const ev of this.events(this.clip)) if ((ev.while ? ev.t > 0 : true) && ev.t > from && ev.t <= to) this.spawn(ev); }

  update(dt: number) {
    const s = this.state; this.bodyGlow = s.glow; s.dim = 1; s.glow = 1; s.shake = 0; s.flash = 0; s.timeScale = 1; s.shots.length = 0; s.tint = s.ink = s.day = s.heaven = s.expo = s.spin = s.turn = s.drain = s.sketch = s.kaleido = 0; s.warps.length = 0;
    let n = 0; for (const e of this.live) {
      if ((e as any).paused) { this.live[n++] = e; continue; } if (!e.update(dt, this)) { e.end(); continue; } this.live[n++] = e;
      if (e instanceof Track) {
        const ev = e.ev, w = e.w;
        if (ev.type === 'flash') { if (e.light) { e.light.position.copy(e.p); e.light.intensity = (ev.intensity ?? 40) * w * (ev.body ? Math.min(2, this.bodyGlow) : 1) * this.size(ev.bone); } if (ev.screen) { const k = ev.screen * envelope(e.age, ev.screenDur ?? .14, .01, .13); if (k > s.flash) { s.flash = k; s.flashColor.set(ev.color ?? '#fff'); } } }
        else if (ev.type === 'world') { s.dim = Math.min(s.dim, 1 - (1 - (ev.dim ?? 1)) * w); if (ev.tint && (ev.amount ?? .5) * w > s.tint) { s.tint = (ev.amount ?? .5) * w; s.tintColor.set(ev.tint); } if (ev.sky && w * (ev.skyAmount ?? 1) > s.day) { s.day = w * (ev.skyAmount ?? 1); s.dayTo = ev.sky as Daylight; } if (ev.drain) { const k = keyed(ev.drain as Keys, e.age, 1) * w; if (k > s.drain) { s.drain = k; s.drainR = keyed(ev.drainR as Keys, e.age, 0); s.drainP.copy(e.p); s.keep.set(ev.keep ?? '#ff2030'); } } if (ev.sketch) { const k = keyed(ev.sketch as Keys, e.age, 1) * w; if (k > s.sketch) { s.sketch = k; s.sketchR = keyed(ev.sketchR as Keys, e.age, 0); s.sketchHole = keyed(ev.sketchHole as Keys, e.age, 0); s.sketchP.copy(e.p); } } if (ev.kaleido) { s.kaleido = Math.max(s.kaleido, keyed(ev.kaleido as Keys, e.age, 0) * w); s.sectors = ev.sectors ?? 6; s.kaleidoTurn = keyed(ev.kaleidoTurn as Keys, e.age, 0); s.kaleidoAt = (ev.kaleidoAt as number[]) ?? [0, 0, 90]; } if (ev.heaven) s.heaven = Math.max(s.heaven, ev.heaven * w); if (ev.expo !== undefined) s.expo = Math.max(s.expo, keyed(ev.expo as Keys, e.age, 0) * w); if (ev.spin !== undefined) s.spin += keyed(ev.spin as Keys, e.age, 0) * w; if (ev.turn !== undefined) { s.turn = keyed(ev.turn as Keys, e.age, 0); s.axis = ev.axis ?? 'y'; s.pivot = ev.pivot ?? 0; } }
        else if (ev.type === 'ink') { if (w > s.ink) { s.ink = w; s.inkA.set(ev.dark ?? '#050510'); s.inkB.set(ev.color ?? '#ffffff'); } }
        else if (ev.type === 'warp') { const k = Math.min(1, e.age / e.dur), o = 1 - (1 - k) ** 2.2; if (s.warps.length < 2) s.warps.push({ p: e.p, r: (ev.r0 ?? .1) + ((ev.r1 ?? 6) - (ev.r0 ?? .1)) * o, w: ev.width ?? 1.2, amp: (ev.amp ?? .035) * (1 - k) * smooth(e.age / .04) }); } else if (ev.type === 'emissive') s.glow *= 1 + ((ev.to ?? 2) - 1) * w; else if (ev.type === 'shake') s.shake = Math.max(s.shake, (ev.amp ?? .1) * w * (.55 + .45 * Math.sin(e.age * 60)));
        else if (ev.type === 'time') s.timeScale = Math.min(s.timeScale, 1 - (1 - (ev.scale ?? .1)) * w);
        else if (ev.type === 'camera') s.shots.push({ w: smooth(envelope(e.age, Math.min(e.dur, e.rel), ev.in ?? .5, ev.out ?? .6)), az: ev.az ?? 0, el: ev.el ?? 8, dist: ev.dist ?? 6, fov: ev.fov ?? 32, target: ev.bone ? e.p.clone() : new THREE.Vector3(...((ev.at ?? [ev.x ?? 0, ev.y ?? 1.7, 0]) as V3)), roll: ev.roll ?? 0 });
      }
    }
    this.live.length = n; this.glowCubes.update(dt, this); this.debris.update(dt, this);
  }
  face(cam: THREE.Camera) { for (const e of this.live) e.face?.(cam); }
  reset() { for (const e of this.live) e.end(); this.live.length = 0; this.always.length = 0; this.glowCubes.clear(); this.debris.clear(); this.state.dim = this.state.glow = this.state.timeScale = 1; this.state.shake = this.state.flash = this.state.tint = this.state.ink = this.state.day = this.state.heaven = this.state.expo = this.state.spin = this.state.turn = this.state.drain = this.state.sketch = this.state.kaleido = 0; this.wants = false; this.state.shots.length = this.state.warps.length = 0; }
  get stats() { return { effects: this.live.length, cubes: this.glowCubes.count + this.debris.count }; }

  /** Creates the most instances any clip needs at once and shows them so their shaders can be compiled. Returns an undo. */
  private need(data: VfxData | null) {
    const need = new Map<string, number>(); const lists = [...Object.values(data?.clips ?? {}), data?.always ?? []];
    for (const l of lists) { const c = new Map<string, number>(); for (const e of l) { const k = HERO[e.type] ? poolOf(e) : KIND[e.type]; if (k) c.set(k, (c.get(k) ?? 0) + (['pillars', 'shaft', 'ghost'].includes(e.type) ? e.count ?? 1 : 1)); } for (const [k, v] of c) need.set(k, Math.max(need.get(k) ?? 0, v)); } return need;
  }
  warm() {
    const need = this.need(this.data);
    const { items, undo } = this.shapes.warm([...need].flatMap(([k, v]) => Array<string>(v).fill(k))), lit = (o: THREE.Object3D) => { let n = 0; o.traverse(x => { if (((x as THREE.Mesh).material as any)?.isMeshStandardNodeMaterial) n = 1; }); return n; }, /* lit ones take the driver longest: they go first */ objs = items.filter(i => i.kind !== 'ghost').map(i => i.it.obj).sort((a, b) => lit(b) - lit(a)), parts: THREE.Object3D[][] = [[this.glowCubes.mesh, this.debris.mesh]]; for (let i = 0; i < objs.length; i += 2) parts.push(objs.slice(i, i + 2)); const cubes = [this.glowCubes.mesh, this.debris.mesh].map(m => ({ m, v: m.visible, n: m.count })); cubes.forEach(({ m }) => { m.visible = true; m.count = Math.max(1, m.count); }); return { /** in pieces that can be built one after another */ parts, undo: () => { undo(); cubes.forEach(({ m, v, n }) => { m.visible = v; m.count = n; }); } };
  }
  /** The after-images in the shape of the body that stands on the stage now */
  dressed() { const out: THREE.Object3D[] = []; for (const k of WEARS) this.shapes.each(k, it => { if (this.body) dress(it, this.body); if (it.busy) out.push(it.obj); }); return out; }
}
