import * as THREE from 'three/webgpu';
import type { VfxEvent } from '../../data/library';

export type V3 = [number, number, number];
export const sat = (x: number) => x < 0 ? 0 : x > 1 ? 1 : x;
export const smooth = (x: number) => { x = sat(x); return x * x * (3 - 2 * x); };
export const outCubic = (x: number) => 1 - (1 - sat(x)) ** 3, outExpo = (x: number) => x >= 1 ? 1 : 1 - 2 ** (-9 * sat(x)), inCubic = (x: number) => sat(x) ** 3;
/** Attack / hold / release envelope. `dur` is the whole length, null = held until released */
export const envelope = (age: number, dur: number, i = .1, o = .3) => (i > 0 ? smooth(age / i) : 1) * (o > 0 && isFinite(dur) ? smooth((dur - age) / o) : 1);
const cache = new Map<string, THREE.Color>();
export const hex = (c: string) => { let k = cache.get(c); if (!k) cache.set(c, k = new THREE.Color(c)); return k; };

/** What effects can see of the world they play in */
export interface Ctx {
  /** World position of a bone (plus an offset in metres turning with the bone, +Z forward; or fixed to the world when `flat`) */
  point(bone: string | undefined, off: V3 | undefined, out: THREE.Vector3, flat?: boolean): THREE.Vector3;
  /** 0..1, how far a bone is scaled up: light sitting on a part that a clip hides shrinks away with it */
  size(bone: string | undefined): number;
  rnd(): number; range(r: number | [number, number]): number;
  scene: THREE.Object3D; ground: number; /** the model's current glow level, followed by effects marked `body` */ bodyGlow: number;
}
export interface Effect { ev: VfxEvent; age: number; dur: number; /** returns false once finished */ update(dt: number, c: Ctx): boolean; face?(cam: THREE.Camera): void; end(): void; /** begin fading out now */ release(): void }
