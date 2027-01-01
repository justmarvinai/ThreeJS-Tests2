/** Small helpers shared by the large effects (hero.ts, solar.ts). */
import * as THREE from 'three/webgpu';
import { clamp, cos, floor, instancedBufferAttribute, sin, vec3 } from '../tsl';
import { merge } from './shapes';
import { hex } from './util';

export const seeded = (n: number, k: number, seed = 7) => { const a = new Float32Array(n * k); let s = seed; for (let i = 0; i < a.length; i++) { s = (s * 16807) % 2147483647; a[i] = s / 2147483647; } return a; };
export const inst = (a: Float32Array, k: number) => instancedBufferAttribute(new THREE.InstancedBufferAttribute(a, k));
export const many = (g: THREE.BufferGeometry, n: number) => { const ig = new THREE.InstancedBufferGeometry(); ig.index = g.index; for (const k in g.attributes) ig.setAttribute(k, g.attributes[k]); ig.instanceCount = n; return ig; };
export const setC = (u: any, c: string, g = 1) => (u.value as THREE.Color).copy(hex(c)).multiplyScalar(g);
/** Squares without pow(), which gives garbage for negative numbers on the graphics card */
export const sq = (x: any) => x.mul(x), bell = (x: any) => sq(x).negate().exp();
/** A box's part number, back to a whole number after the card has interpolated it */
export const whole = (x: any) => floor(x.add(.5));
export const backOut = (x: any) => { const y = clamp(x, 0, 1).sub(1); return y.mul(y).mul(y.mul(2.2).add(1.2)).add(1); };
export const yawed = (p: any, a: any) => { const c = cos(a), s = sin(a); return vec3(p.x.mul(c).add(p.z.mul(s)), p.y, p.z.mul(c).sub(p.x.mul(s))); };

/** Box list to one geometry. Each entry: [x, y, z, w, h, d, part, turn about Y, turn about Z]. `part` says what the shader does with it */
export type B9 = [number, number, number, number, number, number, number, number?, number?];
export const boxes = (list: B9[]) => {
  const g = merge(list.map(([x, y, z, w, h, d, , ry = 0, rz = 0]) => { const b = new THREE.BoxGeometry(w, h, d); b.translate(x, y, z); if (rz) b.rotateZ(rz * Math.PI / 180); if (ry) b.rotateY(ry * Math.PI / 180); return b; }));
  const n = g.attributes.position.count, p = new Float32Array(n); for (let i = 0; i < n; i++) p[i] = list[Math.floor(i / 24)][6]; g.setAttribute('part', new THREE.Float32BufferAttribute(p, 1)); return g;
};
/** The same entry, turned about Z around its own middle instead of around the origin */
export const tilted = ([x, y, z, w, h, d, part, , rz = 0]: B9): B9 => { const a = -rz * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z, w, h, d, part, 0, rz]; };
export const ringOf = (n: number, f: (i: number, a: number) => B9[]) => Array.from({ length: n }, (_, i) => f(i, i / n * 360)).flat();
