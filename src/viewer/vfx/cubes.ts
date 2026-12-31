/** Voxel particles: one instanced mesh of glowing cubes, one of lit debris that casts shadows and bounces. */
import * as THREE from 'three/webgpu';
import type { VfxEvent } from '../../data/library';
import { attribute, normalLocalSafe, positionGeometryY } from './nodes';
import { hex, inCubic, place, sat, type Ctx, type Effect, type V3 } from './util';

type P = { x: number; y: number; z: number; vx: number; vy: number; vz: number; age: number; life: number; size: number; long: number; g: number; drag: number; spin: number; ax: THREE.Vector3; ang: number; c0: THREE.Color; c1: THREE.Color; glow: number; floor: number | null; home: null | { ev: VfxEvent; sx: number; sy: number; sz: number; swirl: number }; turb: number; seed: number };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Color(), D = new THREE.Vector3(), Yax = new THREE.Vector3(0, 1, 0);

export class CubePool {
  readonly mesh: THREE.InstancedMesh; private list: P[] = []; private col: Float32Array; private colAttr: THREE.InstancedBufferAttribute;
  constructor(private max: number, private lit: boolean) {
    const g = new THREE.BoxGeometry(1, 1, 1); this.col = new Float32Array(max * 3); this.colAttr = new THREE.InstancedBufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute; g.setAttribute('pcol', this.colAttr);
    const m = lit ? new THREE.MeshStandardNodeMaterial({ roughness: .62, metalness: .1 }) : new THREE.MeshBasicNodeMaterial({ fog: false });
    m.colorNode = lit ? attribute('pcol', 'vec3') : attribute('pcol', 'vec3').mul(normalLocalSafe.y.mul(.18).add(.9));
    this.mesh = new THREE.InstancedMesh(g, m, max); this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.castShadow = lit; this.mesh.receiveShadow = lit; this.mesh.visible = false;
  }
  add(p: P) { if (this.list.length >= this.max) this.list.shift(); this.list.push(p); }
  clear() { this.list.length = 0; this.mesh.count = 0; this.mesh.visible = false; }
  get count() { return this.list.length; }

  update(dt: number, c: Ctx) {
    const L = this.list; let w = 0;
    for (const p of L) {
      p.age += dt; if (p.age >= p.life) continue; const k = p.age / p.life;
      if (p.home) {
        c.point(p.home.ev.to ?? p.home.ev.bone, p.home.ev.toPos as V3, A); const e = inCubic(k) * .75 + k * k * .25, a = p.home.swirl * (e * e * .6 + k * .4), dx = p.home.sx - A.x, dz = p.home.sz - A.z, cs = Math.cos(a), sn = Math.sin(a), r = 1 - e;
        p.x = A.x + (dx * cs - dz * sn) * r; p.z = A.z + (dx * sn + dz * cs) * r; p.y = p.home.sy + (A.y - p.home.sy) * e + Math.sin(k * Math.PI) * (p.home.ev.lift ?? .2);
      } else {
        const f = Math.exp(-p.drag * dt); p.vx *= f; p.vz *= f; p.vy = (p.vy - p.g * dt) * f;
        if (p.turb) { const t = p.age * 2.1 + p.seed; p.vx += Math.sin(t * 1.7 + p.y * 2.2) * p.turb * dt; p.vz += Math.cos(t * 1.3 + p.x * 2.6) * p.turb * dt; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.floor !== null && p.y < p.floor + p.size * .5 && p.vy < 0) { p.y = p.floor + p.size * .5; p.vy *= -.36; p.vx *= .55; p.vz *= .55; p.spin *= .4; if (Math.abs(p.vy) < .35) { p.vy = 0; p.g = 0; p.spin = 0; p.floor = null; p.vx = p.vz = 0; } }
      }
      p.ang += p.spin * dt; const s = p.size * sat(k * 12 + .25) * (p.home ? 1 - k * k * .55 : 1 - inCubic(sat((k - .35) / .65)));
      Q.setFromAxisAngle(p.ax, p.ang); if (p.long > 1) { D.set(p.vx, p.vy, p.vz); if (D.lengthSq() > .001) Q.setFromUnitVectors(Yax, D.normalize()); }
      M.compose(B.set(p.x, p.y, p.z), Q, S.set(s, s * p.long, s)); this.mesh.setMatrixAt(w, M);
      C.copy(p.c0).lerp(p.c1, sat(k * 1.25)).multiplyScalar(p.glow); this.col[w * 3] = C.r; this.col[w * 3 + 1] = C.g; this.col[w * 3 + 2] = C.b; L[w++] = p;
    }
    L.length = w; this.mesh.count = w; this.mesh.visible = w > 0; if (w) { this.mesh.instanceMatrix.needsUpdate = true; this.colAttr.needsUpdate = true; }
  }
}
void positionGeometryY;

const dir = new THREE.Vector3(), o = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
/** Emits one particle from a burst / stream / implode description */
function emit(ev: VfxEvent, pool: CubePool, c: Ctx, lit: boolean, age = 0) {
  const cols = (ev.colors ?? ['#ffb040']) as string[], r = c.rnd; const col = hex(cols[Math.floor(r() * cols.length)]), end = hex(ev.fade ?? cols[cols.length - 1]);
  place(ev, age, c, o); const R = ev.radius ?? 0, sh = ev.shape ?? 'ball';
  // spawn volume
  if (sh === 'ring') { const a = r() * 6.2832, q = c.range(R || [0, 0]); o.x += Math.cos(a) * q; o.z += Math.sin(a) * q; o.y += c.range(ev.height ?? 0); dir.set(Math.cos(a), 0, Math.sin(a)); }
  else if (sh === 'line') { c.point(ev.end ?? ev.bone, ev.endPos as V3, t1); o.lerp(t1, r()); dir.set(r() - .5, r() - .5, r() - .5).normalize(); }
  else { if (sh === 'box') { const h = (ev.box ?? [.5, .5, .5]) as V3; o.x += (r() * 2 - 1) * h[0]; o.y += (r() * 2 - 1) * h[1]; o.z += (r() * 2 - 1) * h[2]; } // half sizes, along the world axes
    dir.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); while (dir.lengthSq() > 1 || dir.lengthSq() < .01) dir.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); const q = c.range(R); dir.normalize(); o.addScaledVector(dir, q); }
  if (ev.dir) { t2.set(...(ev.dir as V3)).normalize(); dir.lerp(t2, 1 - (ev.spread ?? .4)).normalize(); }
  const sp = c.range(ev.speed ?? 0), size = c.range(ev.size ?? .05), glow = lit ? 1 : (ev.glow ?? 3) * (.7 + r() * .6);
  pool.add({ x: o.x, y: o.y, z: o.z, vx: dir.x * sp, vy: dir.y * sp + (ev.up ? c.range(ev.up) : 0), vz: dir.z * sp, age: 0, life: c.range(ev.life ?? .6), size, long: ev.long ?? 1, g: ev.gravity ?? 0, drag: ev.drag ?? 0, spin: (r() - .5) * (ev.spin ?? 8), ax: new THREE.Vector3(r() - .5, r() - .5, r() - .5).normalize(), ang: r() * 6, c0: col, c1: end, glow, floor: ev.bounce || lit ? c.ground : null, home: ev.type === 'implode' || ev.to ? { ev, sx: o.x, sy: o.y, sz: o.z, swirl: c.range(ev.swirl ?? 0) } : null, turb: ev.turb ?? 0, seed: r() * 20 });
}

export class Emitter implements Effect {
  age = 0; dur: number; private acc = 0; private left: number; private rel = false;
  constructor(public ev: VfxEvent, private pool: CubePool, private lit: boolean) { this.dur = ev.while ? Infinity : ev.dur ?? 0; this.left = ev.type === 'stream' || ev.rate ? 0 : ev.count ?? 20; }
  update(dt: number, c: Ctx) {
    this.age += dt; const ev = this.ev;
    if (this.left > 0) { const n = this.dur > 0 ? Math.min(this.left, Math.ceil((ev.count ?? 20) * dt / this.dur)) : this.left; for (let i = 0; i < n; i++) emit(ev, this.pool, c, this.lit, this.age); this.left -= n; return this.left > 0; }
    if (ev.rate || ev.type === 'stream') { if (this.rel || this.age > this.dur) return false; this.acc += (ev.rate ?? 30) * dt * c.size(ev.bone); while (this.acc >= 1) { this.acc--; emit(ev, this.pool, c, this.lit, this.age - this.acc / (ev.rate ?? 30)); } return true; }
    return false;
  }
  end() { } release() { this.rel = true; }
}
