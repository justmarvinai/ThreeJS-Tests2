/** The stage a champion stands on: renderer, post, camera, playback. Framework-free; React talks to it through methods and `on`. */
import * as THREE from 'three/webgpu';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { ao } from 'three/addons/tsl/display/GTAONode.js';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { fxaa } from 'three/addons/tsl/display/FXAANode.js';
import type { AssetDetail, Shot, StageDef } from '../data/library';
import { AssetModel, HOLD, LOOP } from './model';
import { Scenery } from './scenery';
import { HEAVEN } from './firmament';
import { Sound } from './audio';
import { VfxSystem } from './vfx/system';
import { FROZEN } from './vfx/glass';
import { Fn, If, atan, cos, sin, builtinAOContext, clamp, dot, float, hash, length, max, min, mix, mrt, normalView, output, fract, mx_noise_float, normalize, abs, pass, renderOutput, screenCoordinate, screenSize, screenUV, select, smoothstep, time, uniform, vec2, vec3, vec4 } from './tsl';

export type Quality = 'high' | 'medium' | 'low';
export type ViewerState = { clip: string; playing: boolean; speed: number; loop: boolean; vfx: boolean; sound: boolean; spin: boolean; cinematic: boolean; quality: Quality; stage: string; ready: boolean; /** the champion's other form is loaded: they can change */ twin: boolean };
type Events = { state: ViewerState; time: { t: number; d: number }; error: Error; /** the champion has just changed into this asset */ form: string };
const Q: Record<Quality, { px: number; dpr: number; samples: number; ao: number; shadow: number }> = { high: { px: 4.2e6, dpr: 2, samples: 4, ao: .5, shadow: 2048 }, medium: { px: 2.1e6, dpr: 1.5, samples: 4, ao: .5, shadow: 2048 }, low: { px: 1.1e6, dpr: 1, samples: 0, ao: 0, shadow: 1024 } };
/** Frame rates. A 180 Hz screen would otherwise draw three times the frames for no visible gain, and heat the room */
const FULL = 60, CALM = 30, REST = 60e3;
const rad = Math.PI / 180, MUTE = 'viewer:mute';

/** Lets the page breathe between two pieces of work. Nobody is waiting: only when it has nothing else to do */
const line = new MessageChannel(), waiting: (() => void)[] = []; line.port1.onmessage = () => waiting.shift()?.();
const pause = (quiet: boolean) => new Promise<void>(r => { const w = window as any; if (quiet && w.requestIdleCallback) w.requestIdleCallback(() => r(), { timeout: 120 }); /* not scheduler.yield(): that would jump the queue, and the model that is being unpacked at the same time has to get its turn */ else { waiting.push(r); line.port2.postMessage(0); } });

export class Viewer {
  static readonly Q = Q;
  readonly state: ViewerState = { clip: '', playing: true, speed: 1, loop: false, vfx: true, sound: true, spin: false, cinematic: true, quality: 'high', stage: '', ready: false, twin: false };
  readonly scene = new THREE.Scene(); readonly camera = new THREE.PerspectiveCamera(30, 1, .1, 200); readonly renderer: THREE.WebGPURenderer; readonly vfx = new VfxSystem(); readonly sound = new Sound(); model: AssetModel | null = null;
  private orbit = new THREE.PerspectiveCamera(30, 1, .1, 200); private controls: OrbitControls; private scenery!: Scenery; private pipeline!: THREE.RenderPipeline; private loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  private subs = new Map<string, Set<(v: any) => void>>(); private last = 0; private detail: AssetDetail | null = null; private other: { detail: AssetDetail; model: AssetModel } | null = null; private turnV = 0; private turnAxis: 'x' | 'y' | 'z' = 'y'; private turnY = 0; private viewName: string | Shot = 'full'; private inset = { l: 0, r: 0, t: 0, b: 0 }; private size = { w: 1, h: 1 }; private ro: ResizeObserver; private disposed = false; private free = 0; private revealT = -1; private wait = 0; private turn = 0; private compiling: Promise<void> = Promise.resolve(); private building = false; private entry = 0; private shown = ''; /** the champion in memory, or on the way there */ private held: { id: string; here: Promise<unknown>; done: Promise<boolean> } | null = null; /** no page shows the viewer at the moment */ parked = true;
  private u = { exposure: uniform(1), bloom: uniform(.5), flash: uniform(0), flashCol: uniform(new THREE.Color('#fff')), vig: uniform(.4), sat: uniform(1.06), con: uniform(1.05), tint: uniform(0), tintCol: uniform(new THREE.Color('#fff')), ink: uniform(0), inkA: uniform(new THREE.Color('#000')), inkB: uniform(new THREE.Color('#fff')), aspect: uniform(1), w0: uniform(new THREE.Vector4()), w1: uniform(new THREE.Vector4()), drain: uniform(new THREE.Vector4()), keep: uniform(new THREE.Vector3(1, 0, 0)), sketch: uniform(new THREE.Vector4()), sketchIn: uniform(0), kal: uniform(new THREE.Vector4(0, 6, 0, 0)), kalAt: uniform(new THREE.Vector2()) }; private bloomNode: any; private aoNode: any; private scenePass: any; private nodes: { dispose(): void }[] = [];
  private view: Shot = {}; private fly: null | { from: THREE.Vector3; ft: THREE.Vector3; to: THREE.Vector3; tt: THREE.Vector3; k: number; f0: number; f1: number } = null; private slow = 0; private frames = 0; private autoQ = true; private time0 = 0;
  private raf = 0; private gaps: number[] = []; private hz = 60; private count = 0; private touched = 0; private seen = true; private io: IntersectionObserver; private poke = () => { this.touched = performance.now(); };

  private calm = false;
  constructor(readonly canvas: HTMLCanvasElement, opts: { forceWebGL?: boolean; quality?: Quality; fixed?: boolean; /** no camera moves unless they are asked for */ calm?: boolean } = {}) {
    this.renderer = new THREE.WebGPURenderer({ canvas, antialias: false, alpha: false, forceWebGL: opts.forceWebGL, powerPreference: 'high-performance' } as any); const r = this.renderer; r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    if (opts.quality) { this.state.quality = opts.quality; this.autoQ = false; } if (opts.fixed) this.autoQ = false; if (opts.fixed || localStorage.getItem(MUTE)) { this.state.sound = false; this.sound.set(false); }
    const c = this.controls = new OrbitControls(this.orbit, canvas); c.enableDamping = true; c.dampingFactor = .07; c.rotateSpeed = .75; c.zoomSpeed = .8; c.minDistance = 1.1; c.maxDistance = 16; c.maxPolarAngle = 96 * rad; c.minPolarAngle = 8 * rad; c.enablePan = true; c.panSpeed = .7; c.zoomToCursor = true; c.addEventListener('start', () => { this.free = 1; this.fly = null; if (this.state.spin) this.set({ spin: false }); });
    this.calm = !!opts.calm; if (opts.calm) this.state.cinematic = false; this.scene.add(this.vfx.scene); this.ro = new ResizeObserver(() => this.resize()); if (canvas.parentElement) this.mount(canvas.parentElement); this.io = new IntersectionObserver(e => { this.seen = e[e.length - 1].isIntersecting; }); this.io.observe(canvas);
    for (const e of ['pointermove', 'pointerdown', 'wheel', 'keydown', 'focus']) addEventListener(e, this.poke, { passive: true });
  }

  on<K extends keyof Events>(k: K, f: (v: Events[K]) => void) { const s = this.subs.get(k) ?? new Set(); this.subs.set(k, s); s.add(f as any); return () => { s.delete(f as any); }; }
  private emit<K extends keyof Events>(k: K, v: Events[K]) { this.subs.get(k)?.forEach(f => f(v)); }
  set(p: Partial<ViewerState>) { Object.assign(this.state, p); if ('vfx' in p) { this.vfx.enabled = !!p.vfx; this.restartVfx(); if (this.model) this.sound.start(this.state.clip, this.model.duration(), { again: true, slow: !!p.vfx }); } if ('sound' in p) { this.sound.set(!!p.sound); if (p.sound) localStorage.removeItem(MUTE); else localStorage.setItem(MUTE, '1'); } if ('speed' in p) this.sound.tempo(this.state.speed); if ('playing' in p) this.sound.pause(!p.playing); if ('quality' in p) { this.autoQ = false; this.buildPost(); this.resize(); } this.emit('state', { ...this.state }); }

  async init(kitUrl: string) {
    const mk = (n: string) => performance.mark('viewer:' + n); mk('start'); await this.renderer.init(); mk('gpu'); if (this.disposed) return; this.scenery = new Scenery(this.scene, this.renderer);
    const kit = await this.loader.loadAsync(kitUrl); if (this.disposed) return; mk('kit'); this.scenery.setKit(kit.scene); this.buildPost(); this.resize();
  }
  get backend() { return (this.renderer.backend as any)?.isWebGPUBackend ? 'WebGPU' : 'WebGL 2'; }
  /** Puts the picture into a page. The viewer itself lives as long as the site (shared.ts): starting the graphics card and building every shader again would cost each page more than a second */
  mount(el: HTMLElement) { if (this.canvas.parentElement !== el) el.prepend(this.canvas); this.ro.disconnect(); this.ro.observe(el); this.parked = false; this.resize(); }
  /** The page is closed: nothing is drawn or heard until the next one opens, and the switches go back to where they were. The champion stays in memory */
  park() { this.parked = true; this.entry++; this.shown = ''; this.renderer.setAnimationLoop(null); this.vfx.reset(); this.sound.use(''); this.sound.tempo(1); this.sound.pause(false); Object.assign(this.state, { ready: false, playing: true, speed: 1, loop: false, vfx: true, spin: false, cinematic: !this.calm }); this.ro.disconnect(); this.canvas.remove(); }

  // ---------------------------------------------------------------- post
  private buildPost() {
    if (!this.scenery) return; this.nodes.forEach(n => n.dispose?.()); this.nodes = []; this.pipeline?.dispose(); const q = Q[this.state.quality], u = this.u; this.scenery.key.shadow.mapSize.set(q.shadow, q.shadow); this.scenery.key.shadow.map?.dispose(); this.scenery.key.shadow.map = null as any;
    const sp = this.scenePass = pass(this.scene, this.camera, { samples: q.samples }); this.nodes.push(sp);
    let lines: any = null; if (q.ao) {
      const pre = pass(this.scene, this.camera, { samples: 0 }); pre.transparent = false; pre.setMRT(mrt({ output: normalView })); pre.setResolutionScale?.(1); const g = this.aoNode = ao(pre.getTextureNode('depth'), pre.getTextureNode('output'), this.camera) as any; g.resolutionScale = q.ao; g.radius.value = .55; g.thickness.value = 1.2; g.scale.value = 1.25; g.distanceExponent.value = 1.3; g.samples.value = 12; /* three.js sets it up again for every material that receives it, and with that builds the same shader anew each time */ let tex: unknown; const setup = g.setup.bind(g); g.setup = (x: unknown) => tex ??= setup(x); sp.contextNode = builtinAOContext(g.getTextureNode().sample(screenUV).r); lines = pre; this.nodes.push(pre, g);
    }
    const hdr = sp.getTextureNode('output'), b = this.bloomNode = bloom(min(hdr, 5) as any, 1, .62, 1) as any; b.smoothWidth && (b.smoothWidth.value = .35); this.nodes.push(b);
    const graded = Fn(() => {
      // a lens wave (w0, w1: centre, radius, strength) pushes the picture outwards along a ring and splits its colours
      const off = vec2(0).toVar(), wave = (w: any) => { const d = screenUV.sub(w.xy).mul(vec2(u.aspect, 1)), l = max(length(d), .0001), k = l.sub(w.z).div(w.z.mul(.3).add(.03)); return d.div(l).div(vec2(u.aspect, 1)).mul(k.mul(k).negate().exp().mul(k.mul(.5).add(1))).mul(w.w); };
      If(u.w0.w.greaterThan(0).or(u.w1.w.greaterThan(0)), () => { off.assign(wave(u.w0).add(wave(u.w1))); });
      /* a kaleidoscope: outside a circle that gets smaller every sector shows the same wedge, and the next one its mirror image */ const suv = screenUV.toVar(); If(u.kal.x.greaterThan(0), () => { const p = screenUV.sub(.5).mul(vec2(u.aspect, 1)), r = length(p), s = float(6.28318).div(u.kal.y), a = abs(fract(atan(p.y, p.x).add(u.kal.z).div(s)).sub(.5)).mul(s), rr = abs(fract(r.div(1.04).add(.5)).sub(.5)).mul(1.04), an = a.add(u.kal.w); suv.assign(select(r.greaterThan(u.kal.x.oneMinus().mul(1.15)), vec2(cos(an), sin(an)).mul(rr).add(u.kalAt).div(vec2(u.aspect, 1)).add(.5), suv)); });
      const px = hdr.sample(suv.sub(off)).rgb.toVar(); If(length(off).greaterThan(.0012), () => { px.r.assign(hdr.sample(suv.sub(off.mul(1.35))).r); px.b.assign(hdr.sample(suv.sub(off.mul(.65))).b); });
      const c = px.add(b.getTextureNode().sample(suv).rgb.mul(u.bloom)).mul(u.exposure).toVar(); const g = dot(c, vec3(.2126, .7152, .0722));
      // colour drains out of the picture from one point, and only one hue is allowed to stay
      If(u.drain.w.greaterThan(0), () => { const dd = length(screenUV.sub(u.drain.xy).mul(vec2(u.aspect, 1))), in0 = select(u.drain.z.lessThan(.001), float(1), smoothstep(u.drain.z, u.drain.z.sub(.07), dd)), like = smoothstep(.87, .95, dot(c, u.keep).div(max(length(c), .0001))), gg = g.mul(g.mul(.5).add(.72)); c.assign(mix(c, mix(vec3(gg), c.mul(1.25), like), u.drain.w.mul(in0))); });
      c.assign(mix(c, u.tintCol.mul(g.mul(1.5)), u.tint)); c.addAssign(u.flashCol.mul(u.flash)); const d = length(screenUV.sub(.5).mul(vec2(1.05, .95))); c.mulAssign(float(1).sub(smoothstep(.32, .86, d).mul(u.vig))); return vec4(c, 1);
    })();
    const look = Fn(() => {
      const c = renderOutput(graded).rgb.toVar(); const l = dot(c, vec3(.2126, .7152, .0722)); c.assign(mix(vec3(l), c, u.sat)); c.assign(clamp(c.sub(.5).mul(u.con).add(.5), 0, 1)); c.assign(mix(c, mix(u.inkA, u.inkB, smoothstep(.3, .36, dot(c, vec3(.3, .5, .2)))), u.ink)); this.sketch(c, l, hdr, lines); const n = hash(screenCoordinate.x.add(screenCoordinate.y.mul(1931)).add(time.mul(60).floor().mod(64).mul(7919))).sub(.5); return vec4(max(c.add(n.mul(.014)), 0), 1);
    })();
    const p = this.pipeline = new THREE.RenderPipeline(this.renderer as any); p.outputColorTransform = false; p.outputNode = (q.samples ? look : fxaa(look)) as any; if (this.scenery.def) this.applyGrade(this.scenery.def);
  }
  /** The picture as an ink drawing on parchment: edges of shapes and colours become lines, shadows become hatching, and only red is ever coloured in */
  private sketch(c: any, l: any, hdr: any, pre: any) {
    const u = this.u; If(u.sketch.w.greaterThan(0), () => {
      const asp = vec2(u.aspect, 1), boil = time.mul(7).floor().mod(5), wob = mx_noise_float(vec3(screenUV.mul(asp).mul(7), boil)), dd = length(screenUV.sub(u.sketch.xy).mul(asp)).add(wob.mul(.022)), on = select(u.sketch.z.lessThan(.001), float(1), smoothstep(u.sketch.z, u.sketch.z.sub(.03), dd)).mul(select(u.sketchIn.lessThan(.001), float(1), smoothstep(u.sketchIn, u.sketchIn.add(.03), dd))).mul(u.sketch.w);
      const px = vec2(1).div(screenSize).mul(screenSize.y.div(900).max(1)), at = screenUV.add(wob.mul(px).mul(1.2)), X = vec2(px.x, 0), Y = vec2(0, px.y), lum = (p: any) => dot(min(hdr.sample(p).rgb, 1), vec3(.3, .55, .15)), l0 = lum(at), ink = smoothstep(.16, .38, abs(l0.sub(lum(at.add(X)))).add(abs(l0.sub(lum(at.add(Y)))))).mul(.85).toVar();
      if (pre) { const N = pre.getTextureNode('output'), Z = pre.getTextureNode('depth'), n = (p: any) => N.sample(p).rgb, z = (p: any) => float(1).div(max(float(1).sub(Z.sample(p).r), .00001)), n0 = n(at), z0 = z(at); ink.assign(max(ink, smoothstep(.35, .8, length(n0.sub(n(at.add(X)))).add(length(n0.sub(n(at.add(Y)))))))); ink.assign(max(ink, smoothstep(.02, .06, abs(z0.sub(z(at.add(X)))).add(abs(z0.sub(z(at.add(Y))))).div(z0)))); }
      const g = screenCoordinate.xy.div(screenSize.y).mul(118).add(wob.mul(.5)), a = fract(g.x.add(g.y).mul(.5)), b = fract(g.x.sub(g.y).mul(.5).add(400)), h1 = smoothstep(0, .12, float(1).sub(smoothstep(.12, .56, l)).mul(.46).sub(abs(a.sub(.5)))), h2 = smoothstep(0, .12, float(1).sub(smoothstep(.03, .24, l)).mul(.4).sub(abs(b.sub(.5)))); ink.assign(max(ink, max(h1, h2).mul(.72)));
      const red = smoothstep(.9, .965, dot(normalize(max(c, .001)), vec3(.94, .27, .18))).mul(smoothstep(.1, .2, c.r)), paper = vec3(.93, .87, .74).mul(mx_noise_float(screenUV.mul(asp).mul(5)).mul(.05).add(1)).mul(smoothstep(.14, .7, l).mul(.1).add(.92)); c.assign(mix(c, mix(mix(paper, vec3(.8, .2, .11).mul(l.mul(.7).add(.75)), red), vec3(.08, .075, .12), ink), on));
    });
  }
  private applyGrade(s: StageDef) { const u = this.u, b = this.bloomNode; u.exposure.value = s.exposure; u.bloom.value = s.bloom?.strength ?? .55; b.threshold.value = s.bloom?.threshold ?? 1; b.radius.value = s.bloom?.radius ?? .62; u.vig.value = s.grade?.vignette ?? .55; u.sat.value = s.grade?.saturation ?? 1.06; u.con.value = s.grade?.contrast ?? 1.05; }
  setStage(s: StageDef) { this.scenery.apply(s); this.applyGrade(s); this.set({ stage: s.id }); }

  // ---------------------------------------------------------------- asset
  async setAsset(d: AssetDetail, onProgress?: (f: number) => void, intro = true, /** everything is ready: the entrance waits until this resolves */ gate?: () => Promise<void>) {
    // only the newest request may finish: with quick clicks an older, slower download would otherwise replace the newer champion
    const entry = ++this.entry, stale = () => this.disposed || entry !== this.entry; this.shown = ''; this.set({ ready: false, twin: this.held?.id === d.id && !!this.other }); const done = this.prime(d, onProgress);
    /* the sounds wait until the model is here: it needs the line more */ void this.held!.here.then(() => { if (!stale()) { this.sound.use(d.id); this.sound.load(d); } }, () => {}); if (!await done || stale()) return; if (gate) { await gate(); if (stale()) return; }
    const m = this.model!, enters = intro && m.clips.has('arrive') ? 'arrive' : ''; /* a champion with an arrival of their own does not need the burning edge */ if (enters) intro = false; const first = enters || (m.clips.has('idle') ? 'idle' : [...m.clips.keys()][0]);
    this.vfx.reset(); this.turnV = 0; this.revealT = intro ? 0 : -1; m.reveal.value = intro ? 0 : 1; this.frame('full', 0); if (first) { this.vfx.enabled = !intro && this.state.vfx; m.pose(first, 0); this.play(first, 0); } this.last = 0; this.poke(); this.shown = d.id; this.set({ ready: true }); if (!this.renderer.getAnimationLoop?.()) this.renderer.setAnimationLoop(t => this.tick(t));
  }
  /** Who stands on the stage of the open page. Empty while somebody is still on the way */
  get current() { return this.shown; }
  /** Downloads a champion and builds everything they need without showing them yet. Asking for the same one again costs nothing. False: somebody else was asked for in the meantime */
  prime(d: AssetDetail, onProgress?: (f: number) => void): Promise<boolean> {
    if (this.held?.id === d.id) { onProgress?.(1); return this.held.done; }
    let here!: (x?: unknown) => void; const h = this.held = { id: d.id, here: new Promise(r => { here = r; }), done: Promise.resolve(false) }, drop = () => { here(); if (this.held === h) this.held = null; }; h.done = this.bring(d, here, onProgress); h.done.then(ok => { if (!ok) drop(); }, drop); return h.done;
  }
  private async bring(d: AssetDetail, here: () => void, onProgress?: (f: number) => void) {
    const turn = ++this.turn, stale = () => this.disposed || turn !== this.turn; performance.mark('viewer:model-start');
    const load = AssetModel.load(d.model, this.loader, onProgress, d.render?.sky).then(m => { performance.mark('viewer:model'); here(); return m; }); load.catch(() => {}); let undo = () => {}, mine = false;
    /* an empty stage: its scenery and the effects do not have to wait for the download. Otherwise the last champion stays until the new one is here */ if (this.model) await load; await this.compiling; const gone = () => load.then(m => { if (!mine) m.dispose(); }, () => {}); if (stale()) { void gone(); return false; }
    const enter = (m: AssetModel) => {
      mine = true; if (this.model) { this.scene.remove(this.model.root); this.model.dispose(); } this.dropOther(); this.turnV = 0; this.scenery.sky.tint(d.render?.sky); this.model = m; this.detail = d; this.controls.maxDistance = Math.max(16, m.bounds.max.y * 2.55); this.scene.add(m.root); this.vfx.setAsset(d.vfx, m.bones, m.skin); this.revealT = -1; this.vfx.enabled = false; this.frame('full', 0);
      const first = m.clips.has('idle') ? 'idle' : [...m.clips.keys()][0]; if (first) m.pose(first, 0); else m.root.updateMatrixWorld(true); m.reveal.value = 1; this.update(0); return [m.root, ...this.vfx.dressed()];
    };
    const had = this.model ? enter(await load) : null; if (!had) this.vfx.setAsset(d.vfx, new Map()); this.update(0); /* after update(), which hides the cubes again */ const w = this.vfx.warm(); undo = w.undo;
    try { const b = this.build([...(had ? [had] : []), ...this.scenery.parts(), ...w.parts, ...(had ? [] : [load.then(m => stale() ? [] : enter(m))])], stale); this.compiling = b.catch(() => {}); await b; performance.mark('viewer:compiled'); } finally { undo(); if (!mine) void gone(); } if (stale()) return false; this.vfx.reset(); if (this.vfx.uses('pane')) { /* room for the picture that breaks, before it is needed */ const t = this.scenePass.renderTarget as THREE.RenderTarget; this.keepPicture(t.width, t.height); } else if (FROZEN.rt) { FROZEN.rt.dispose(); FROZEN.rt = null; FROZEN.tex.value = this.blank; } return true;
  }
  /** Everything that all champions share, in a quiet moment before anybody is asked for */
  async base() { if (this.model || this.building) return; this.update(0); const w = this.vfx.warm(); try { const b = this.build([...this.scenery.parts(), ...w.parts], () => this.disposed); this.compiling = b.catch(() => {}); await b; } finally { w.undo(); } }
  private dropOther() { const o = this.other; this.other = null; if (o) { this.scene.remove(o.model.root); o.model.dispose(); } }
  /** Loads the champion's other form behind the scenes, in small pieces between two frames, so that changing takes no time at all */
  async prepare(d: AssetDetail) {
    if (this.other?.detail.id === d.id) return; const turn = this.turn, m = await AssetModel.load(d.model, this.loader, undefined, d.render?.sky), gone = () => this.disposed || turn !== this.turn, drop = () => { this.scene.remove(m.root); m.dispose(); }; await this.compiling; if (gone()) return drop();
    m.root.visible = false; this.scene.add(m.root); m.pose(m.clips.has('arrive') ? 'arrive' : 'idle', 0); const parts = this.vfx.extra(d.vfx), steps: THREE.Object3D[][] = [[m.root]]; for (let i = 0; i < parts.length; i += 2) steps.push(parts.slice(i, i + 2));
    const jobs: Promise<unknown>[] = []; for (const s of steps) { /* before the entrance nothing else is moving, so there is no need to spread the work out */ await new Promise(r => setTimeout(r, this.state.ready ? 34 : 0)); if (gone()) return drop(); s.forEach(o => { o.visible = true; }); try { this.ask(jobs); } finally { s.forEach(o => { o.visible = false; }); } }
    await Promise.all(jobs); if (gone()) return drop(); m.reveal.value = 0; m.root.visible = true; this.draw(); m.root.visible = false; m.reveal.value = 1; await this.settle(); if (gone()) return drop(); // depth and shadow passes
    this.other = { detail: d, model: m }; if (!this.parked) this.sound.load(d); this.set({ twin: true });
  }
  /** One form leaves, the other is already there. Called when the clip `transform` is over */
  private change() {
    const o = this.other!, a = { detail: this.detail!, model: this.model! }; this.other = a; a.model.root.visible = false; this.model = o.model; this.detail = o.detail; this.shown = o.detail.id; this.held = { id: o.detail.id, here: Promise.resolve(), done: Promise.resolve(true) }; o.model.root.visible = true; o.model.reveal.value = 1; this.vfx.change(o.detail.vfx, o.model.bones, o.model.skin); this.sound.use(o.detail.id, true); this.scenery.sky.tint(o.detail.render?.sky); this.controls.maxDistance = Math.max(16, o.model.bounds.max.y * 2.55);
    this.play(o.model.clips.has('arrive') ? 'arrive' : 'idle', 0); o.model.root.updateMatrixWorld(true); this.vfx.fire(-1e-6, 0); if (this.free !== 1) this.frame(this.viewName); this.emit('form', o.detail.id);
  }
  // Everything compiles before the entrance. Compiling ability effects afterwards was tried: he appeared 0.3 s sooner, but effects then took 6 s more
  /** Draws one trial frame that only asks the driver for the shaders it lacks (scene, outlines, shadows, post): three.js leaves out whatever is not ready yet, and the driver builds them side by side instead of one after another */
  private ask(jobs: Promise<unknown>[]) {
    const r = this.renderer as any, b = r.backend, make = b.createRenderPipeline as Function; b.createRenderPipeline = (o: unknown, p: Promise<unknown>[] | null) => make.call(b, o, p ?? jobs); /* several trial frames fit between two screen refreshes, and passes run once per frame */ r._nodes.nodeFrame.update(); try { this.draw(); } finally { delete b.createRenderPipeline; }
  }
  /** Builds the shaders of all these objects, a few at a time so the page stays alive. One of the parts may still be on its way */
  private async build(parts: (THREE.Object3D[] | Promise<THREE.Object3D[]>)[], stale: () => boolean) {
    const jobs: Promise<unknown>[] = [], all: THREE.Object3D[] = [], hide = (p: THREE.Object3D[]) => p.forEach(o => { o.visible = false; }), show = (p: THREE.Object3D[]) => p.forEach(o => { o.visible = true; }); this.building = true; for (const p of parts) if (Array.isArray(p)) { all.push(...p); hide(p); }
    try {
      /* whatever is on its way goes next as soon as it arrives: a body takes the driver longest */ const list = parts.filter(Array.isArray) as THREE.Object3D[][]; let coming = parts.length - list.length; for (const q of parts) if (!Array.isArray(q)) q.then(p => { all.push(...p); list.unshift(p); coming--; }, () => { coming = -1; });
      while (list.length || coming) { if (coming < 0) await Promise.all(parts); const p = list.splice(0, this.parked ? 1 : 6).flat(); if (p.length) { show(p); this.ask(jobs); hide(p); } await pause(this.parked || !p.length); if (stale()) return; }
      performance.mark('viewer:asked'); await Promise.all(jobs); performance.mark('viewer:built'); show(all); this.scenery.sky.stale(); (this.renderer as any)._nodes.nodeFrame.update(); this.draw(); await this.settle();
    } finally { show(all); this.building = false; }
  }
  /** Until the graphics driver has built everything it was asked for. Otherwise it does so during the first seconds, and they stutter */
  private async settle() { try { await (this.renderer.backend as any)?.device?.queue?.onSubmittedWorkDone?.(); } catch { /* WebGL: nothing to wait for */ } }

  // ---------------------------------------------------------------- playback
  play(clip: string, fade = .22, sound: { cut?: boolean; again?: boolean } = {}) { const m = this.model; if (!m?.clips.has(clip)) return; m.play(clip, fade); this.time0 = -1e-6; this.free = this.free === 1 ? 1 : 0; this.wait = 0; this.vfx.startClip(clip); this.sound.start(clip, m.duration(), { ...sound, slow: this.vfx.enabled }); this.set({ clip, playing: true }); }
  /** User pressed a clip: camera moves are welcome again */
  trigger(clip: string) { this.free = 0; if (this.revealT >= 0) this.revealT = 1.5; this.play(clip, undefined, { cut: true }); }
  restartVfx() { this.vfx.reset(); if (this.model) this.vfx.startClip(this.state.clip); }
  toggle() { const m = this.model; if (!m) return; if (!this.state.playing && m.time >= m.duration() - .001 && !LOOP.has(m.clip)) return this.play(m.clip, 0, { cut: true }); this.set({ playing: !this.state.playing }); }
  /** Jump to a time and rebuild every effect that should be alive there */
  seek(t: number, clip = this.state.clip, step = 1 / 40) {
    const m = this.model; if (!m) return; if (this.revealT >= 0) this.vfx.enabled = this.state.vfx; /* scrubbing ends the entrance, which had effects switched off */ this.vfx.reset(); m.pose(clip, 0); this.vfx.startClip(clip); let a = -1e-6;
    for (let x = 0; ; x = Math.min(t, x + step)) { m.pose(clip, x); this.vfx.fire(a, x); this.vfx.update(x === 0 ? 0 : Math.min(step, x - a)); if (this.vfx.wants) { /* the picture as it was then */ this.paint(0); this.cam(0); this.vfx.face(this.camera); this.lens(); (this.renderer as any)._nodes.nodeFrame.update(); this.draw(); } a = x; if (x >= t) break; } this.time0 = t; this.revealT = -1; m.reveal.value = 1;
    this.sound.stop(); this.sound.pause(true); this.state.clip = clip; this.state.playing = false; this.emit('state', { ...this.state }); this.emit('time', { t, d: m.duration() });
  }

  private advance(dt: number) {
    const m = this.model!, s = this.state, d = m.duration(); if (!s.playing || !m.current) { this.vfx.update(0); return; }
    const h = dt * s.speed * this.vfx.state.timeScale, loop = LOOP.has(m.clip); let t = this.time0 + h; m.mixer.update(h);
    if (loop && t >= d) { m.root.updateMatrixWorld(true); this.vfx.fire(this.time0, d); this.sound.fire(this.time0, d); t -= d; m.current.time = t; this.time0 = -1e-6; } else if (!loop && t > d) t = d;
    m.root.updateMatrixWorld(true); this.vfx.fire(this.time0, t); this.sound.fire(this.time0, t); this.vfx.update(h);
    if (!loop && t >= d && m.clip === 'transform' && this.other && !this.state.loop) { this.change(); return; } if (!loop && t >= d) { this.wait += h; this.time0 = d; if (s.loop) { if (this.wait > (HOLD.has(m.clip) ? 1.4 : .5)) this.play(m.clip, .15, { again: true }); } else if (!HOLD.has(m.clip) && m.clips.has('idle')) { this.play('idle', .35); return; } } else this.time0 = t;
    this.emit('time', { t: Math.min(t, d), d });
  }

  // ---------------------------------------------------------------- camera
  setInset(l: number, r: number, t: number, b: number) { this.inset = { l, r, t, b }; this.resize(); }
  /** Default framings; an asset's own `views` win. Wide props are framed by width, and objects without clips are never cropped */
  views(): Record<string, Shot> {
    const b = this.model?.bounds, h = b ? b.max.y : 2, w = b ? Math.max(b.max.x - b.min.x, b.max.z - b.min.z) : 1, still = !this.model?.clips.size, s = Math.max(h, w * .95);
    if (still) return { full: { az: 28, el: 12, dist: Math.max(1.8, s * 4.1), y: h * .48 }, close: { az: 24, el: 9, dist: Math.max(1.2, s * 2.7), y: h * .5 }, back: { az: 208, el: 12, dist: Math.max(1.8, s * 4.1), y: h * .48 }, ...this.detail?.views };
    return { full: { az: 24, el: 7, dist: Math.max(2.2, h * 2.55), y: h * .475 }, close: { az: 18, el: 4, dist: Math.max(1.2, h * .85), y: h * .78 }, back: { az: 205, el: 9, dist: Math.max(2.2, h * 2.5), y: h * .47 }, ...this.detail?.views };
  }
  frame(name: string | Shot, dur = .9) {
    this.viewName = name; const v = typeof name === 'string' ? this.views()[name] ?? this.views().full : name; this.view = v; const fit = Math.max(1, 1.02 / Math.max(.35, this.usable())), t = new THREE.Vector3(v.x ?? 0, v.y ?? 1.6, v.z ?? 0), p = this.sph(v.az ?? 0, v.el ?? 5, (v.dist ?? 8) * fit).add(t), f = v.fov ?? 30;
    if (!dur) { this.orbit.position.copy(p); this.controls.target.copy(t); this.orbit.fov = f; this.fly = null; this.controls.update(); } else this.fly = { from: this.orbit.position.clone(), ft: this.controls.target.clone(), to: p, tt: t, k: 0, f0: this.orbit.fov, f1: f }; this.free = 0; void dur;
  }
  private usable() { const { w, h } = this.size, i = this.inset; return Math.max(1, w - i.l - i.r) / Math.max(1, h - i.t - i.b); }
  private sph(az: number, el: number, d: number) { return new THREE.Vector3(Math.sin(az * rad) * Math.cos(el * rad), Math.sin(el * rad), Math.cos(az * rad) * Math.cos(el * rad)).multiplyScalar(d); }
  private cam(dt: number) {
    const c = this.controls, o = this.orbit, cam = this.camera; if (this.fly) { const f = this.fly; f.k = Math.min(1, f.k + dt / .9); const e = f.k < .5 ? 4 * f.k ** 3 : 1 - (-2 * f.k + 2) ** 3 / 2, a = f.from.clone().sub(f.ft), b = f.to.clone().sub(f.tt), sa = new THREE.Spherical().setFromVector3(a), sb = new THREE.Spherical().setFromVector3(b); let dth = sb.theta - sa.theta; dth = ((dth + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; sa.set(sa.radius + (sb.radius - sa.radius) * e, sa.phi + (sb.phi - sa.phi) * e, sa.theta + dth * e); c.target.lerpVectors(f.ft, f.tt, e); o.position.setFromSpherical(sa).add(c.target); o.fov = f.f0 + (f.f1 - f.f0) * e; if (f.k >= 1) this.fly = null; }
    c.autoRotate = this.state.spin; c.autoRotateSpeed = 1.6; c.update(dt); c.target.set(THREE.MathUtils.clamp(c.target.x, -3, 3), THREE.MathUtils.clamp(c.target.y, .1, 6), THREE.MathUtils.clamp(c.target.z, -3, 3)); if (o.position.y < .12) o.position.y = .12;
    cam.position.copy(o.position); const tgt = c.target.clone(); let fov = o.fov, roll = 0; const shots = this.vfx.state.shots;
    if (this.state.cinematic && !this.free && shots.length) {
      const fit = Math.max(1, 1.02 / Math.max(.35, this.usable())), s = new THREE.Spherical().setFromVector3(cam.position.clone().sub(tgt));
      for (const k of shots) { const w = k.w; let dt2 = k.az * rad - s.theta; dt2 = ((dt2 + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; s.set(s.radius + (k.dist * fit - s.radius) * w, s.phi + ((90 - k.el) * rad - s.phi) * w, s.theta + dt2 * w); tgt.lerp(k.target, w); fov += (k.fov - fov) * w; roll += (k.roll * rad - roll) * w; } cam.position.setFromSpherical(s).add(tgt); if (cam.position.y < .1) cam.position.y = .1;
    }
    const sh = this.vfx.state.shake; if (sh > .0005) { const t = this.last * .001, n = (f: number, p: number) => Math.sin(t * f + p) * .6 + Math.sin(t * f * 1.7 + p * 2) * .4; const k = sh * cam.position.distanceTo(tgt) * .1; cam.position.add(new THREE.Vector3(n(71, 0), n(83, 2), n(67, 4)).multiplyScalar(k)); tgt.add(new THREE.Vector3(n(61, 1), n(77, 3), 0).multiplyScalar(k * .7)); }
    if (Math.abs(cam.fov - fov) > .001) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.lookAt(tgt); if (roll) cam.rotateZ(roll); cam.updateMatrixWorld(); this.scenery?.look(cam.position, tgt);
  }

  // ---------------------------------------------------------------- frame
  private update(dt: number, real = dt) {
    const m = this.model; if (m) { if (this.revealT >= 0) { this.revealT += Math.min(.2, real); const k = this.revealT / 1.5; m.reveal.value = Math.min(1, k * k * (3 - 2 * Math.min(k, 1))); if (!this.vfx.enabled && this.state.vfx && k > .72) { this.vfx.enabled = true; this.vfx.startClip(this.state.clip); this.sound.slowed(); } if (k >= 1) { m.reveal.value = 1; this.revealT = -1; } } this.advance(dt); this.paint(dt); }
    this.scenery.update(dt); this.cam(dt); this.vfx.face(this.camera); this.lens();
  }
  /** Hands what the effects want to the body, the stage and the picture */
  private paint(dt: number) {
    const s = this.vfx.state; if (this.model) { this.model.glow.value = s.glow; this.u.flash.value = s.flash; this.u.flashCol.value.copy(s.flashColor); if (this.scenery.def) { this.scenery.dim(s.dim, s.day, s.dayTo); this.heavens(dt); } this.u.tint.value = s.tint; this.u.tintCol.value.copy(s.tintColor); this.u.ink.value = s.ink; this.u.inkA.value.copy(s.inkA); this.u.inkB.value.copy(s.inkB); this.u.kal.value.set(s.kaleido, s.sectors, s.kaleidoTurn * rad, s.kaleidoAt[2] * rad - Math.PI / s.sectors / 2); this.u.kalAt.value.set(s.kaleidoAt[0], -s.kaleidoAt[1]); }
  }
  /** The turning sky, and the stage turning with it. A turn that was cut short runs on to the next full circle */
  private heavens(dt: number) {
    const s = this.vfx.state; this.scenery.sky.heaven.value = s.heaven; HEAVEN.expo.value = Math.max(.004, s.expo); HEAVEN.turn.value = (HEAVEN.turn.value + s.spin * dt) % 64;
    if (s.turn) { this.turnV = s.turn; this.turnAxis = s.axis; this.turnY = s.pivot; } else if (this.turnV) { const rest = this.turnV - Math.round(this.turnV / 360) * 360; this.turnV = dt === 0 || Math.abs(rest) < .2 ? 0 : rest * Math.exp(-dt * 6); } this.scenery.turn(this.turnV, this.turnAxis, this.turnY);
  }
  /** Where the lens waves of the effects are on the screen */
  private lens() {
    const c = this.camera, u = this.u, S = this.vfx.state; if (S.drain > 0) { const d = c.position.distanceTo(S.drainP), v = S.drainP.clone().project(c); u.drain.value.set(v.x * .5 + .5, .5 - v.y * .5, S.drainR * .5 / (Math.tan(c.fov * rad / 2) * d), S.drain); const k = S.keep, l = Math.hypot(k.r, k.g, k.b) || 1; u.keep.value.set(k.r / l, k.g / l, k.b / l); } else u.drain.value.w = 0; if (S.sketch > 0) { const d = c.position.distanceTo(S.sketchP), v = S.sketchP.clone().project(c), k = .5 / (Math.tan(c.fov * rad / 2) * d); u.sketch.value.set(v.x * .5 + .5, .5 - v.y * .5, S.sketchR * k, S.sketch); u.sketchIn.value = S.sketchHole * k; } else u.sketch.value.w = 0; u.aspect.value = this.size.w / this.size.h; [u.w0, u.w1].forEach((n, i) => { const w = this.vfx.state.warps[i]; if (!w) { n.value.w = 0; return; } const d = c.position.distanceTo(w.p), v = w.p.clone().project(c), s = .5 / (Math.tan(c.fov * rad / 2) * d); n.value.set(v.x * .5 + .5, .5 - v.y * .5, w.r * s, v.z < 1 ? w.amp : 0); });
  }
  /** Which screen refreshes get a new frame: an even divisor of the refresh rate, so motion stays regular */
  private rate(now: number) { return !document.hasFocus() || (now - this.touched > REST && LOOP.has(this.state.clip)) ? CALM : FULL; }
  private due(now: number) {
    const gap = now - this.raf; this.raf = now; if (gap > 1 && gap < 60) this.gaps.push(gap); if (this.gaps.length >= 40) { this.hz = 1000 / this.gaps.sort((a, b) => a - b)[12]; this.gaps = []; }
    return ++this.count % Math.max(1, Math.round(this.hz / this.rate(now))) === 0;
  }
  private tick(now: number) {
    if (this.disposed || this.building || document.hidden || !this.seen || !this.due(now)) return; this.sound.calm(now - this.touched > REST && LOOP.has(this.state.clip)); const raw = this.last ? now - this.last : 0, dt = Math.min(.05, raw / 1000); this.last = now; this.update(dt, raw / 1000); this.draw();
    // step quality down if this device clearly cannot hold 40 fps: most frames are slow, not just a few very long ones while something loads
    if (this.autoQ && this.state.ready && raw < 400 && this.rate(now) === FULL) { this.frames++; if (raw > 26) this.slow++; if (this.frames >= 90) { const most = this.slow > this.frames * .6; this.frames = this.slow = 0; if (most && this.state.quality !== 'low') { this.state.quality = this.state.quality === 'high' ? 'medium' : 'low'; this.buildPost(); this.resize(); this.emit('state', { ...this.state }); } } }
  }
  private draw() { this.scenery.sky.bake(this.renderer); this.pipeline.render(); if (this.vfx.wants) this.snap(); }
  /** Keeps the picture that was just drawn, for an effect that breaks it (`pane`) */
  private snap() { this.vfx.wants = false; const t = this.scenePass.renderTarget as THREE.RenderTarget, f = this.keepPicture(t.width, t.height); this.renderer.copyTextureToTexture(t.texture, f.texture); }
  private blank = new THREE.Texture();
  private keepPicture(w: number, h: number) { let f = FROZEN.rt; if (!f || f.width !== w || f.height !== h) { f?.dispose(); f = FROZEN.rt = new THREE.RenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }); this.renderer.initRenderTarget(f); FROZEN.tex.value = f.texture; } return f; }
  /** One frame on demand, for captures */
  renderOnce(dt = 0) { this.update(dt); this.draw(); }
  stop() { this.renderer.setAnimationLoop(null); }
  /** GPU milliseconds per frame (lower quartile, so other programs disturb it less), for checking what a champion or a stage costs. Null where the browser offers no GPU timer */
  async gpuMs(frames = 40) {
    const t = new THREE.GPUTimer(this.renderer as any), r: number[] = []; for (let i = 0; i < frames; i++) { t.begin(); this.draw(); const x = await t.end(); if (!x) return null; r.push(x.delta); } return r.sort((a, b) => a - b)[r.length >> 2];
  }

  private resize() {
    const el = this.canvas.parentElement; if (!el || !this.renderer || this.parked) return; const w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight), q = Q[this.state.quality]; this.size = { w, h }; const pr = Math.min(q.dpr, window.devicePixelRatio || 1, Math.sqrt(q.px / (w * h))); this.renderer.setPixelRatio(pr); this.renderer.setSize(w, h, false);
    const i = this.inset; for (const c of [this.camera, this.orbit]) { c.aspect = w / h; c.setViewOffset(w, h, -(i.l - i.r) / 2, -(i.t - i.b) / 2, w, h); c.updateProjectionMatrix(); }
  }
  dispose() { this.disposed = true; this.sound.dispose(); this.ro.disconnect(); this.io.disconnect(); for (const e of ['pointermove', 'pointerdown', 'wheel', 'keydown', 'focus']) removeEventListener(e, this.poke); this.controls.dispose(); this.renderer.setAnimationLoop(null); this.model?.dispose(); this.other?.model.dispose(); this.scenery?.sky.dispose(); this.nodes.forEach(n => n.dispose?.()); try { this.pipeline?.dispose(); this.renderer.dispose(); } catch { /* backend may not have started */ } }
}
void output;
