/** Lights, floor, props and drifting motes for one stage preset. Light counts never change, so switching stages does not recompile shaders. */
import * as THREE from 'three/webgpu';
import type { StageDef } from '../data/library';
import { AIR, Sky, type Daylight } from './sky';
import { bool, densityFogFactor, dot, floor, positionWorld, step, fog, instancedBufferAttribute, mix, positionLocal, sin, smoothstep, time, uniform, vec3, length, mod, hash } from './tsl';

const DIRS = 3, POINTS = 2;
export class Scenery {
  readonly group = new THREE.Group(); readonly sky = new Sky(); readonly key = new THREE.DirectionalLight();
  readonly exposure = { value: 1 }; def: StageDef | null = null;
  private hemi = new THREE.HemisphereLight(); private dirs: THREE.DirectionalLight[] = []; private points: THREE.PointLight[] = [];
  private set = new THREE.Group(); private kit = new Map<string, THREE.Mesh>(); private fogCol = uniform(new THREE.Color()); private fogDen = uniform(.02); private stone = uniform(new THREE.Color('#fff')); private kitGlow = uniform(1); private setDim = uniform(1); private eye = uniform(new THREE.Vector3(0, 2, 12)); private eyeTo = uniform(new THREE.Vector3(0, 2, 0));
  private envs = new Map<string, THREE.RenderTarget>(); private motes: THREE.Object3D | null = null; private t = 0; private dimV = 1; private dayV = 0; private turned = false; private tmp = new THREE.Color();

  constructor(private scene: THREE.Scene, private renderer: THREE.WebGPURenderer) {
    const k = this.key; k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0004; k.shadow.normalBias = .025; k.shadow.radius = 2.4;
    Object.assign(k.shadow.camera, { left: -8, right: 8, top: 9, bottom: -5, near: .5, far: 30 }); k.target.position.set(0, 1, 0);
    this.group.add(this.sky.mesh, this.hemi, k, k.target, this.set);
    for (let i = 0; i < DIRS; i++) { const l = new THREE.DirectionalLight('#fff', 0); this.dirs.push(l); this.group.add(l, l.target); l.target.position.set(0, 1.4, 0); }
    for (let i = 0; i < POINTS; i++) { const l = new THREE.PointLight('#fff', 0, 9, 1.8); this.points.push(l); this.group.add(l); }
    scene.add(this.group); (scene as any).fogNode = fog(this.fogCol, densityFogFactor(this.fogDen));
  }

  /** Kit pieces are modelled in Blockbench (library/environments/_stage-kit) */
  setKit(root: THREE.Object3D) {
    let mat: THREE.MeshStandardNodeMaterial | null = null;
    root.traverse(o => {
      const m = o as THREE.Mesh; if (!m.isMesh) return; const s = m.material as THREE.MeshStandardMaterial;
      if (!mat) {
        mat = new THREE.MeshStandardNodeMaterial({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap, metalnessMap: s.metalnessMap, roughness: 1, metalness: 1, emissiveMap: s.emissiveMap });
        const E = s.emissiveMap as THREE.Texture;
        mat.colorNode = texNode(s.map!).mul(this.stone).mul(this.setDim); mat.emissiveNode = texNode(E).mul(s.emissiveIntensity).mul(this.kitGlow);
        // scenery that comes between the camera and the champion breaks up into blocks; its shadow stays
        const ray = this.eyeTo.sub(this.eye), len = length(ray), dir = ray.div(len), rel = positionWorld.sub(this.eye), along = dot(rel, dir), off = length(rel.sub(dir.mul(along))), cell = floor(positionWorld.mul(10)), n = hash(cell.x.mul(17).add(cell.y.mul(59)).add(cell.z.mul(113)).add(7000)), block = smoothstep(3.1, 2.3, off.sub(n.mul(.5))).mul(smoothstep(len.sub(2), len.sub(3.2), along)).mul(step(.13, positionWorld.y));
        mat.maskNode = block.lessThan(n.mul(.9).add(.05)); mat.maskShadowNode = bool(true);
      }
      m.material = mat; m.updateWorldMatrix(true, false); this.kit.set(m.name, m);
    });
  }

  /** What the stage is made of, in pieces that can be built one after another */
  parts(): THREE.Object3D[][] { return [[this.sky.mesh], [this.set]]; }

  apply(def: StageDef) {
    this.def = def; this.sky.set(def); this.fogCol.value.set(def.fog.color); this.fogDen.value = def.fog.density; this.stone.value.set(def.stone).multiplyScalar(def.stoneGain ?? 1);
    this.hemi.color.set(def.hemi.sky); this.hemi.groundColor.set(def.hemi.ground); this.key.color.set(def.key.color); this.key.position.set(...def.key.pos);
    this.dirs.forEach((l, i) => { const d = def.lights[i]; l.userData.i = d?.intensity ?? 0; if (d) { l.color.set(d.color); l.position.set(...d.pos); } });
    this.points.forEach((l, i) => { const d = def.points[i]; l.userData.i = d?.intensity ?? 0; l.userData.f = d?.flicker ?? 0; if (d) { l.color.set(d.color); l.position.set(...d.pos); l.distance = d.distance; } });
    this.scene.environment = this.environment(def); this.buildSet(def); this.dim(this.dimV);
  }

  /** Darkens scenery, sky and haze while the lights on the champion mostly stay up, so the world falls away around them */
  dim(v: number, day = 0, to: Daylight | null = null) {
    const d = this.def; this.dimV = v; if (!d) return; const s = v * .94 + .06, lit = v * .3 + .7; this.sky.dim.value = v; this.setDim.value = v * .8 + .2; this.hemi.intensity = d.hemi.intensity * (v * .5 + .5); this.key.intensity = d.key.intensity * lit; this.scene.environmentIntensity = d.envIntensity * (v * .35 + .65);
    this.dirs.forEach(l => l.intensity = l.userData.i * (1.25 - v * .25)); this.fogCol.value.set(d.fog.color).multiplyScalar(s); this.kitGlow.value = v * .7 + .3;
    if (day > 0 || this.dayV > 0) this.day(day, to, s, v); this.dayV = day; const a = AIR.floor.value as THREE.Color; a.copy(this.stone.value as THREE.Color).multiplyScalar(.3 * (this.setDim.value as number)); AIR.key.value.copy(this.key.position); (AIR.keyCol.value as THREE.Color).copy(this.key.color).multiplyScalar(Math.min(1.6, this.key.intensity / 4.2));
  }
  /** Another time of day on top of that: sky, haze, and how much light lies on the set and on the champion */
  private day(w: number, to: Daylight | null, s: number, v: number) {
    const d = this.def!; this.sky.day(w, to); this.hemi.color.set(d.hemi.sky); this.fogDen.value = d.fog.density; if (!to || w <= 0) return; const g = (x = 1) => 1 + (x - 1) * w, c = (h: string) => this.tmp.set(h);
    this.hemi.color.lerp(c(to.mid), w * .8); this.hemi.intensity *= g(to.ambient ?? to.gain); this.setDim.value = (v * .8 + .2) * g(to.gain); this.key.intensity *= g(to.key); this.scene.environmentIntensity *= g(to.ambient); this.dirs.forEach(l => l.intensity *= g(to.rim)); this.fogCol.value.set(d.fog.color).lerp(c(to.fog ?? to.horizon), w).multiplyScalar(s); this.fogDen.value = d.fog.density * g(to.density);
  }
  /** Turns the whole stage and its sky around the champion, who stays where they are. Degrees; `pivot` is the height it turns around */
  turn(deg: number, axis: 'x' | 'y' | 'z', pivot: number) {
    if (!deg && !this.turned) return; this.turned = !!deg; const a = deg * Math.PI / 180, r = this.set.rotation; r.set(axis === 'x' ? a : 0, axis === 'y' ? a : 0, axis === 'z' ? a : 0); this.sky.mesh.rotation.copy(r); this.set.position.set(0, pivot, 0).sub(new THREE.Vector3(0, pivot, 0).applyEuler(r));
  }
  look(eye: THREE.Vector3, target: THREE.Vector3) { this.eye.value.copy(eye); this.eyeTo.value.copy(target); }
  update(dt: number) { this.t += dt; this.points.forEach((l, i) => { const f = l.userData.f as number; l.intensity = l.userData.i * (this.dimV * .8 + .2) * (1 - f * .5 + f * .5 * (Math.sin(this.t * 11 + i * 4) * .5 + Math.sin(this.t * 23.7 + i) * .3 + Math.sin(this.t * 5.1 + i * 2) * .4)); }); }

  private environment(def: StageDef) {
    let rt = this.envs.get(def.id); if (rt) return rt.texture;
    const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(this.renderer as any); s.background = new THREE.Color(def.envAmbient);
    const g = new THREE.PlaneGeometry(1, 1), mats: THREE.Material[] = [];
    for (const e of def.env) { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(e.color).multiplyScalar(e.intensity), side: THREE.DoubleSide }); mats.push(m); const q = new THREE.Mesh(g, m); q.position.set(...e.pos); q.scale.set(e.size[0], e.size[1], 1); q.lookAt(0, 0, 0); s.add(q); }
    rt = pm.fromScene(s, .02) as unknown as THREE.RenderTarget; g.dispose(); mats.forEach(m => m.dispose()); this.envs.set(def.id, rt); return rt.texture;
  }

  private buildSet(def: StageDef) {
    this.set.traverse(o => { if ((o as any).isInstancedMesh) (o as THREE.InstancedMesh).dispose(); if (o.userData.own) { (o as THREE.Mesh).geometry.dispose(); ((o as THREE.Mesh).material as THREE.Material).dispose(); } }); this.set.clear();
    const y = def.dais ? -.5 * def.dais : 0, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
    const list = new Map<string, THREE.Matrix4[]>(); const put = (n: string, x: number, py: number, z: number, rot = 0, s = 1) => { if (!this.kit.has(n)) return; const a = list.get(n) ?? []; list.set(n, a); a.push(M.clone().compose(new THREE.Vector3(x, py, z), Q.setFromAxisAngle(Y, rot * Math.PI / 180).clone(), new THREE.Vector3(s, s, s)).multiply(this.kit.get(n)!.matrixWorld)); };
    if (def.dais) put('dais', 0, y, 0, 0, def.dais);
    if (def.floor) for (let i = -def.floor; i <= def.floor; i++) for (let j = -def.floor; j <= def.floor; j++) { const h = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1; if (Math.hypot(i, j) <= def.floor + .4) put(h > .72 ? 'slab_b' : 'slab_a', i * 3, y - (h * 7 % 1) * .035, j * 3, Math.floor(h * 97) % 4 * 90); }
    // the rock the floor rests on, seen when a stage is turned over: ever smaller layers of big slabs
    for (let k = 0, top = y - .3; k < (def.under ?? 0); k++) { const n = def.under!, s = 2.1 + k * .35, R = ((def.floor ?? 0) * 3 + 1.4) * Math.pow(1 - k / n, .75) - s * 1.2, m = Math.ceil(R / (3 * s)); for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) { const h = Math.abs(Math.sin(i * 91.7 + j * 47.3 + k * 13.9) * 43758.5) % 1, x = (i + (k % 2) * .5) * 3 * s, z = (j + (k % 2) * .5) * 3 * s; if (Math.hypot(x, z) <= R) put(h > .5 ? 'slab_b' : 'slab_a', x, top - h * .07 * s, z, Math.floor(h * 97) % 4 * 90, s * (1.02 + h * .1)); } top -= .24 * s; }
    for (const p of def.set) put(p.piece, p.pos[0], y, p.pos[1], p.rot, p.scale);
    for (const [n, ms] of list) { const src = this.kit.get(n)!, im = new THREE.InstancedMesh(src.geometry, src.material, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = !n.startsWith('slab'); im.receiveShadow = true; im.frustumCulled = false; this.set.add(im); }
    if (def.ground) { // seamless studio floor
      const m = new THREE.MeshStandardNodeMaterial({ roughness: .92, metalness: 0 }); const g = uniform(new THREE.Color(def.ground)); m.colorNode = mix(g, g.mul(1.05), smoothstep(6, 14, length(positionLocal.xy))).mul(this.setDim); const f = new THREE.Mesh(new THREE.CircleGeometry(70, 48), m); f.rotation.x = -Math.PI / 2; f.position.y = y - .002; f.receiveShadow = true; f.userData.own = true; this.set.add(f);
    }
    this.motes = null; if (def.motes) this.set.add(this.motes = this.buildMotes(def.motes, y));
  }

  /** Drifting cubes, animated entirely in the vertex shader */
  private buildMotes(m: NonNullable<StageDef['motes']>, y: number) {
    const n = m.count, a = new Float32Array(n * 4), c = new Float32Array(n * 3), col = new THREE.Color(); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { const r = 2 + R() * 9, t = R() * 6.283; a.set([Math.cos(t) * r, R() * 8, Math.sin(t) * r, m.size[0] + R() * R() * (m.size[1] - m.size[0]) * 1.4], i * 4); col.set(m.colors[Math.floor(R() * m.colors.length)]).multiplyScalar(m.glow * (.5 + R())); c.set([col.r, col.g, col.b], i * 3); }
    const A = instancedBufferAttribute(new THREE.InstancedBufferAttribute(a, 4)), Cc = instancedBufferAttribute(new THREE.InstancedBufferAttribute(c, 3)), mat = new THREE.MeshBasicNodeMaterial(); (mat as any).flatShading = true;
    const h = mod(A.y.add(time.mul(m.rise).mul(A.w.mul(14).add(.6))), 8), life = smoothstep(0, .8, h).mul(smoothstep(8, 6, h)), ph = A.x.mul(3).add(A.z), rot = time.mul(.6).add(ph), p = positionLocal.mul(A.w.mul(2)).mul(life), c1 = rot.cos(), s1 = rot.sin();
    mat.positionNode = vec3(p.x.mul(c1).sub(p.z.mul(s1)), p.y, p.x.mul(s1).add(p.z.mul(c1))).add(vec3(A.x.add(sin(time.mul(.4).add(ph)).mul(.35)), h.add(y), A.z.add(sin(time.mul(.31).add(ph.mul(1.7))).mul(.35)))); mat.colorNode = Cc.mul(this.sky.dim.mul(.8).add(.2));
    const mesh = new THREE.Mesh(new THREE.InstancedBufferGeometry().copy(new THREE.BoxGeometry(1, 1, 1) as any), mat); (mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = n; mesh.frustumCulled = false; mesh.userData.own = true; return mesh;
  }
}
import { texture } from './tsl';
const texNode = (t: THREE.Texture) => texture(t).rgb;

