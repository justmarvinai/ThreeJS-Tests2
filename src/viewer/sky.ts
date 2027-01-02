/** Procedural sky: banded gradient, blocky stars and clouds, and a sun, moon or eclipse drawn on a pixel grid so it matches the voxel art.
 * All the noise is computed once per grid cell into two small textures (`bake`), not per screen pixel: that alone was 40 % of the frame. */
import * as THREE from 'three/webgpu';
import type { StageDef } from '../data/library';
import { heaven, heavenColors, type HeavenDef } from './firmament';
import { FAR, vista } from './vistas';
import { Fn, If, abs, asin, atan, clamp, dot, exp, float, floor, fract, hash, length, max, mix, mx_fractal_noise_float, normalize, positionLocal, pow, smoothstep, step, texture, time, uniform, uv, vec2, vec3, vec4 } from './tsl';

const CELLS = 11, SUN = 264, CLOUD = 512, REACH = 4.4; // grid cells per sun radius, sun texture size, cloud texture size, cloud plane half width
const C = (h = '#000') => new THREE.Color(h), tmp = new THREE.Color(), lum = (c: any) => c.r * .3 + c.g * .59 + c.b * .11;
/** Another time of day, for effects that change the whole stage (`world` events, field `sky`). Colours of the sky, how bright the set and its lights get, and what is left of the stage's own sun */
export type Daylight = { top: string; mid: string; horizon: string; fog?: string; cloud?: string; stars?: number; sun?: number; /** false: in this sky the sun is whole again (default: as on the stage) */ eclipse?: boolean; /** brightness of floor and set */ gain?: number; /** main light on the champion */ key?: number; /** lights from behind and the sides */ rim?: number; ambient?: number; density?: number };
/** What the air looks like right now, for everything that reflects it (vfx/glass.ts): the colours of the sky, the floor, and where the light comes from */
export const AIR = { top: uniform(C()), mid: uniform(C()), hor: uniform(C()), fog: uniform(C()), dim: uniform(1), floor: uniform(C('#444444')), key: uniform(new THREE.Vector3(.4, .7, .6)), keyCol: uniform(C('#ffffff')) };
export class Sky {
  readonly mesh: THREE.Mesh;
  /** 1 = normal, 0 = black. Driven by "world" VFX. */
  readonly dim = AIR.dim;
  /** How much of the turning sky (firmament.ts) lies over the stage's own */
  readonly heaven = uniform(0); private hc = heavenColors();
  private u = { top: AIR.top, mid: AIR.mid, hor: AIR.hor, fog: AIR.fog, stars: uniform(0), sunDir: uniform(new THREE.Vector3(0, 0, -1)), sunSize: uniform(.1), sunCol: uniform(C()), sunPow: uniform(0), eclipse: uniform(0), own: uniform(1), cloudCol: uniform(C()), cloudAmt: uniform(0), cloudScale: uniform(1), far: uniform(0) };
  private none = new THREE.DataTexture(new Uint8Array(4), 1, 1); private farNode = texture(this.none) as any; private farOf = ''; private farLum = 1;

  private sunRT = new THREE.RenderTarget(SUN, SUN, { type: THREE.HalfFloatType, depthBuffer: false, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter }); private cloudRT = new THREE.RenderTarget(CLOUD, CLOUD, { type: THREE.HalfFloatType, depthBuffer: false });
  private sunQuad = new THREE.QuadMesh(new THREE.NodeMaterial()); private cloudQuad = new THREE.QuadMesh(new THREE.NodeMaterial()); private cloudAge = 1e9;

  constructor() {
    this.buildBakes(); const u = this.u, m = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, depthWrite: false, fog: false });
    m.colorNode = Fn(() => {
      const d = normalize(positionLocal).toVar(), y = d.y.toVar();
      // smooth gradient with a trace of cell noise; the clouds carry the blocky texture
      const az = atan(d.x, d.z), el = asin(clamp(y, -1, 1)), cell = floor(vec2(az, el).mul(150)), dith = hash(cell.x.mul(17.3).add(cell.y.mul(311.7))).sub(.5);
      const q = y.add(dith.mul(.006));
      const col = mix(u.hor, u.mid, smoothstep(0, .3, q)).toVar(); col.assign(mix(col, u.top, smoothstep(.22, .85, q)));

      // stars
      const sc = vec2(az.mul(170), el.mul(170)), si = floor(sc), h = hash(si.x.mul(127.1).add(si.y.mul(311.7)).add(4000)), tw = hash(si.x.add(si.y.mul(57)).add(900)).mul(6.28).add(time.mul(1.3)).sin().mul(.35).add(.65);
      col.addAssign(vec3(1, .95, .88).mul(step(.9965, h)).mul(fract(h.mul(9173)).mul(1.6).add(.2)).mul(tw).mul(u.stars).mul(smoothstep(.02, .35, y)));

      // sun plane, quantised to a pixel grid
      const sd = normalize(u.sunDir), right = normalize(vec3(sd.z.negate(), 0, sd.x)), up = normalize(vec3(sd.y.mul(sd.x).negate(), sd.x.mul(sd.x).add(sd.z.mul(sd.z)), sd.y.mul(sd.z).negate())), facing = dot(d, sd);
      const raw = vec2(dot(d, right), dot(d, up)).div(max(facing, .001)).div(u.sunSize), front = step(.2, facing), sun = texture(this.sunRT.texture, floor(raw.mul(CELLS)).add(SUN / 2 + .5).div(SUN)).toVar();
      col.assign(mix(col, col.mul(.02), sun.a.mul(u.eclipse).mul(front).mul(u.own))); col.addAssign(sun.rgb.mul(front).mul(u.own));

      // stepped clouds
      const cq = floor(d.mul(70)).add(.5).div(70), cp = cq.xz.div(max(cq.y, 0).add(.24)).mul(u.cloudScale), n = texture(this.cloudRT.texture, cp.div(u.cloudScale).div(REACH * 2).add(.5)).r.add(u.cloudAmt.sub(.5)), lv = floor(clamp(n.mul(2.4), 0, .999).mul(5)).div(5);
      const lit = mix(u.cloudCol, u.cloudCol.add(u.sunCol.mul(u.sunPow).mul(u.own).mul(.12)), clamp(facing, 0, 1).pow(6)); col.assign(mix(col, lit, lv.mul(step(.001, u.cloudAmt)).mul(smoothstep(.0, .16, y)).mul(float(1).sub(smoothstep(.62, .95, y)))));

      If(this.heaven.greaterThan(0), () => { const h = this.hc; col.assign(mix(col, heaven(d, vec3(0), h.deep, h.arm, h.core, h.star, vec3(1)).mul(h.gain), this.heaven.mul(smoothstep(-.02, .22, y)))); });
      // ground side melts into the fog so the floor has no visible edge
      col.assign(mix(u.fog, col, smoothstep(-.02, .045, y)));
      // what stands in the distance (vistas.ts): painted once, worn like a belt
      If(u.far.greaterThan(0).and(y.lessThan(.52)).and(y.greaterThan(-.27)), () => { const q = this.farNode.sample(vec2(float(.5).sub(az.div(6.28318)), el.mul(57.2958).sub(FAR.low).div(FAR.high - FAR.low).clamp(0, 1))).toVar(); col.assign(col.mul(q.a.oneMinus()).add(q.rgb.mul(u.far))); });
      return col.mul(this.dim.mul(.985).add(.015));
    })();
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(80, 48, 32), m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 10; // after everything solid, so hidden sky costs nothing
  }

  private buildBakes() {
    const u = this.u, S = this.sunQuad.material as THREE.NodeMaterial, K = this.cloudQuad.material as THREE.NodeMaterial;
    S.fragmentNode = Fn(() => {
      const p = floor(uv().mul(SUN)).sub(SUN / 2 - .5).div(CELLS).toVar(), r = length(p).toVar(), ang = atan(p.y, p.x);
      const n1 = mx_fractal_noise_float(vec3(ang.cos().mul(2.4), ang.sin().mul(2.4), time.mul(.09)), 3), n2 = mx_fractal_noise_float(vec3(ang.cos().mul(7), ang.sin().mul(7), time.mul(.16).add(8)), 2);
      const ray = clamp(n1.mul(.9).add(n2.mul(.55)).add(.55), 0, 2), disc = float(1).sub(step(1, r)), away = max(r.sub(1), 0);
      const corona = exp(away.mul(-2.6).div(ray.mul(1.1).add(.25))).mul(1.15).add(exp(away.mul(-14)).mul(2.6)).add(exp(away.mul(-.55)).mul(.16)), glow = exp(away.mul(-1.5)).mul(.55).add(exp(away.mul(-.42)).mul(.18));
      const crater = smoothstep(.05, .5, mx_fractal_noise_float(vec3(p.mul(2.1), 3), 3)).mul(.35), body = u.sunCol.mul(u.sunPow).mul(disc).mul(float(1).sub(crater.mul(step(u.sunPow, 2.5))));
      const sunN = body.add(u.sunCol.mul(glow).mul(u.sunPow).mul(float(1).sub(disc)).mul(.55)), sunE = u.sunCol.mul(corona).mul(u.sunPow).mul(float(1).sub(disc));
      return vec4(mix(sunN, sunE, u.eclipse).mul(step(.0001, u.sunPow)), disc);
    })();
    K.fragmentNode = Fn(() => { const q = uv().sub(.5).mul(REACH * 2).mul(u.cloudScale); return vec4(mx_fractal_noise_float(vec3(q.x, q.y, time.mul(.012)), 4), 0, 0, 1); })();
  }
  /** Redraws the sun grid, and the slow clouds now and then. Call before the frame */
  bake(r: THREE.WebGPURenderer) {
    const old = r.getRenderTarget(); if (this.u.sunPow.value > 0) { r.setRenderTarget(this.sunRT); this.sunQuad.render(r as any); }
    if (++this.cloudAge > 8 && this.u.cloudAmt.value > 0) { this.cloudAge = 0; r.setRenderTarget(this.cloudRT); this.cloudQuad.render(r as any); } r.setRenderTarget(old);
  }
  /** The clouds have to be drawn again, because the last time their shader was not there yet */
  stale() { this.cloudAge = 1e9; }
  private def: StageDef | null = null; private dayW = 0;
  /** Fades from the stage's own sky (0) to another one (1) */
  day(w: number, d: Daylight | null) {
    const s = this.def, u = this.u; if (!s || (w === 0 && this.dayW === 0)) return; this.dayW = w; const k = s.sky, to = (c: any, a: string, b?: string) => { (c.value as THREE.Color).set(a); if (d && b && w > 0) c.value.lerp(tmp.set(b), w); }, n = (a: number, b: number) => a + (b - a) * w;
    to(u.top, k.top, d?.top); to(u.mid, k.mid, d?.mid); to(u.hor, k.horizon, d?.horizon); to(u.fog, s.fog.color, d?.fog ?? d?.horizon); to(u.cloudCol, k.clouds?.color ?? '#000', d?.cloud ?? d?.mid); u.stars.value = n(k.stars, d?.stars ?? 0); u.own.value = n(1, d?.sun ?? 0); const ecl = k.sun?.eclipse ? 1 : 0; u.eclipse.value = d?.eclipse === undefined ? ecl : n(ecl, d.eclipse ? 1 : 0); if (k.far) u.far.value = Math.max(.02, Math.min(1.6, lum(u.hor.value) / this.farLum));
  }
  tint(d: HeavenDef = {}) { const n = heavenColors(d) as any, h = this.hc as any; for (const k in h) if (h[k].value.copy) h[k].value.copy(n[k].value); else h[k].value = n[k].value; }
  dispose() { if (this.farNode.value !== this.none) this.farNode.value.dispose(); this.none.dispose(); this.sunRT.dispose(); this.cloudRT.dispose(); }

  set(s: StageDef) {
    this.def = s; this.dayW = 0; this.u.own.value = 1; const u = this.u, k = s.sky; (u.top.value as THREE.Color).set(k.top); u.mid.value.set(k.mid); u.hor.value.set(k.horizon); u.fog.value.set(s.fog.color); u.stars.value = k.stars;
    if (k.sun) { u.sunDir.value.set(...k.sun.dir).normalize(); u.sunSize.value = k.sun.size; u.sunCol.value.set(k.sun.color); u.sunPow.value = k.sun.power; u.eclipse.value = k.sun.eclipse ? 1 : 0; } else u.sunPow.value = 0;
    u.cloudAmt.value = k.clouds?.amount ?? 0; if (k.clouds) { u.cloudCol.value.set(k.clouds.color); u.cloudScale.value = k.clouds.scale; } this.cloudAge = 1e9;
    const key = k.far ? JSON.stringify(k.far) : ''; u.far.value = key ? 1 : 0; this.farLum = Math.max(.01, lum(u.hor.value)); if (key && key !== this.farOf) { const old = this.farNode.value; this.farNode.value = vista(k.far!); if (old !== this.none) old.dispose(); this.farOf = key; }
  }
}
void abs; void pow;
