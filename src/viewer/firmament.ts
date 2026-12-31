/**
 * The turning sky: stars that circle one fixed point, a spiral of haze around it, and star trails when the exposure gets long.
 * Drawn on a polar pixel grid, so it matches the voxel art. Used behind the stage (sky.ts), inside bodies (model.ts, texels marked as `sky`)
 * and in tears in the air (vfx/polar.ts). All of them share one clock, so everything turns together.
 */
import * as THREE from 'three/webgpu';
import { Fn, abs, atan, acos, clamp, dot, exp, float, floor, fract, hash, max, mix, normalize, smoothstep, step, texture, time, uniform, vec2, vec3 } from './tsl';

/** turn: whole turns added by effects. expo: length of the star trails in turns, .004 = points, 1 = full circles */
export const HEAVEN = { turn: uniform(0), expo: uniform(.004) };
export type HeavenDef = { deep?: string; arm?: string; core?: string; star?: string; gain?: number };
const TAU = Math.PI * 2, POLE = new THREE.Vector3(0, .1, -1).normalize(), UP = new THREE.Vector3(0, 1, 0).addScaledVector(POLE, -POLE.y).normalize();

let map: THREE.DataTexture | null = null;
/** Four octaves of soft noise that repeat at the edges, computed once */
function noiseMap() {
  if (map) return map; const S = 128, d = new Uint8Array(S * S * 4), h = (x: number, y: number, k: number) => { const n = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return n - Math.floor(n); };
  const vn = (x: number, y: number, c: number, k: number) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), H = (a: number, b: number) => h(((a % c) + c) % c, ((b % c) + c) % c, k); return (H(i, j) * (1 - u) + H(i + 1, j) * u) * (1 - v) + (H(i, j + 1) * (1 - u) + H(i + 1, j + 1) * u) * v; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) for (let k = 0; k < 2; k++) { let v = 0, a = .53; for (let o = 0; o < 4; o++) { const c = 4 << o; v += vn(x / S * c, y / S * c, c, k * 9 + o) * a; a *= .5; } d[(y * S + x) * 4 + k] = v * 255; }
  map = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true; return map;
}
export const heavenColors = (d: HeavenDef = {}) => ({ deep: uniform(new THREE.Color(d.deep ?? '#070b22')), arm: uniform(new THREE.Color(d.arm ?? '#3a2c8c')), core: uniform(new THREE.Color(d.core ?? '#d07ac8')), star: uniform(new THREE.Color(d.star ?? '#eaf0ff')), gain: uniform(d.gain ?? 1) });

/** One layer of stars. R = rings per radian (star size), k = how many, p = share of the places that hold one */
const layer = (r: any, a: any, R: number, k: number, p: number, seed: number) => {
  const i = floor(r.mul(R)), n = max(floor(i.mul(k)), 1), q = a.add(HEAVEN.turn).add(time.mul(.0022)).mul(n).add(hash(i.add(seed)).mul(19)), j = floor(q), f = fract(q), id = i.mul(71).add(j.mod(n).mul(13)).add(seed);
  const px = n.div(max(i, 1).mul(TAU)), len = clamp(max(px, HEAVEN.expo.mul(n)), 0, .94), head = hash(id).mul(float(1).sub(len)).add(len), back = head.sub(f), long = smoothstep(.0045, .018, HEAVEN.expo), on = step(0, back).mul(step(back, len)).mul(step(abs(fract(r.mul(R)).sub(.5)), mix(.5, .2, long))), has = step(hash(id.add(311)), mix(p, p * .42, long));
  // the longer the exposure, the thinner and fainter each trail: the light of a star is spread along its way
  return on.mul(has).mul(mix(float(1), float(.34), long)).mul(float(1).sub(back.div(len).mul(smoothstep(px, px.mul(5), len)).mul(.85))).mul(hash(id.add(97)).mul(.85).add(.3));
};
/** Colour of the sky in direction `d` (world space, from the eye). `near` shifts the closer stars, which gives a window depth; `tint` colours the haze, never the stars */
export const heaven = Fn(([d, near, deep, arm, core, star, tint]: any[]) => {
  const polar = (v: any) => vec3(dot(v, vec3(1, 0, 0)), dot(v, vec3(UP.x, UP.y, UP.z)), dot(v, vec3(POLE.x, POLE.y, POLE.z)));
  const p = polar(d), r0 = acos(clamp(p.z, -.9999, .9999)), a0 = atan(p.y, p.x).div(TAU).add(.5);
  // everything sits on rings of square cells
  const G = 130, i = floor(r0.mul(G)), r = i.add(.5).div(G), n = max(floor(i.mul(TAU)), 6), a = floor(a0.mul(n)).add(.5).div(n), lg = r.add(.06).log(), T = HEAVEN.turn.add(time.mul(.0022));
  const n1 = texture(noiseMap(), vec2(a.add(T).add(lg.mul(.42)).mul(2), r.mul(.55).add(.1))).r, n2 = texture(noiseMap(), vec2(a.add(T).add(lg.mul(.42)).mul(5), r.mul(1.7))).g, m = n1.mul(.72).add(n2.mul(.42)), lv = floor(smoothstep(.42, .86, m).mul(6)).div(6), near0 = exp(r.mul(-2.4));
  const c = mix(deep, arm, lv.mul(.9)).toVar(); // haze in six steps
  c.addAssign(core.mul(lv.mul(lv)).mul(near0.mul(1.5).add(.12))); c.addAssign(core.mul(exp(r.mul(-7)).mul(.5))); c.mulAssign(tint);
  const q = polar(normalize(d.add(near))), r1 = acos(clamp(q.z, -.9999, .9999)), a1 = atan(q.y, q.x).div(TAU).add(.5);
  c.addAssign(star.mul(layer(r0, a0, 150, .16, .55, 40).mul(.75).add(layer(r1, a1, 92, .1, .4, 900).mul(2.1)))); return c;
});
