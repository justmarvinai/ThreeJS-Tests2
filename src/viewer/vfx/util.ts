import * as THREE from 'three/webgpu';
import type { VfxEvent } from '../../data/library';

export type V3 = [number, number, number];
export const sat = (x: number) => x < 0 ? 0 : x > 1 ? 1 : x;
export const smooth = (x: number) => { x = sat(x); return x * x * (3 - 2 * x); };
export const outCubic = (x: number) => 1 - (1 - sat(x)) ** 3, outExpo = (x: number) => x >= 1 ? 1 : 1 - 2 ** (-9 * sat(x)), inCubic = (x: number) => sat(x) ** 3;
/** Attack / hold / release envelope. `dur` is the whole length, null = held until released */
export const envelope = (age: number, dur: number, i = .1, o = .3) => (i > 0 ? smooth(age / i) : 1) * (o > 0 && isFinite(dur) ? smooth((dur - age) / o) : 1);
/** A number, or [time, value] pairs that are blended smoothly */
export type Keys = number | [number, number][];
export const keyed = (k: Keys | undefined, t: number, def: number) => { if (k === undefined) return def; if (typeof k === 'number') return k; if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * smooth((t - k[i - 1][0]) / Math.max(1e-4, k[i][0] - k[i - 1][0])); return k[k.length - 1][1]; };
const cache = new Map<string, THREE.Color>();
export const hex = (c: string) => { let k = cache.get(c); if (!k) cache.set(c, k = new THREE.Color(c)); return k; };

const P0 = new THREE.Vector3();
/** Where an effect is right now: its bone and offset, or a point travelling along `path` (corner points in metres, smoothed) within `pathDur` seconds */
export const place = (ev: VfxEvent, age: number, c: Ctx, out: THREE.Vector3) => {
  const L = ev.path as V3[] | undefined; if (!L) return c.point(ev.bone, ev.pos as V3, out, ev.flat);
  let k = sat((age - (ev.pathIn ?? 0)) / (ev.pathDur ?? ev.dur ?? 1)); k = ev.ease === 'in' ? k ** 2.4 : ev.ease === 'out' ? outCubic(k) : ev.ease === 'linear' ? k : smooth(k);
  const n = L.length - 1, x = Math.min(n - 1e-6, k * n), i = Math.floor(x), f = x - i, a = L[Math.max(0, i - 1)], b = L[i], d = L[Math.min(n, i + 1)], e = L[Math.min(n, i + 2)], v = [0, 1, 2].map(j => .5 * (2 * b[j] + (d[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * f * f + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * f * f * f)); // Catmull-Rom
  out.set(v[0], v[1], v[2]); return ev.bone ? out.add(c.point(ev.bone, undefined, P0)) : out;
};

/** What effects can see of the world they play in */
export interface Ctx {
  /** World position of a bone (plus an offset in metres turning with the bone, +Z forward; or fixed to the world when `flat`) */
  point(bone: string | undefined, off: V3 | undefined, out: THREE.Vector3, flat?: boolean): THREE.Vector3;
  /** 0..1, how far a bone is scaled up: light sitting on a part that a clip hides shrinks away with it */
  size(bone: string | undefined): number;
  rnd(): number; range(r: number | [number, number]): number;
  scene: THREE.Object3D; ground: number; /** the model's current glow level, followed by effects marked `body` */ bodyGlow: number; /** the champion's own skinned mesh, for after-images */ body: THREE.SkinnedMesh | null; /** asks for the picture of this very moment, for an effect that breaks it */ freeze?(): void;
}
export interface Effect { ev: VfxEvent; age: number; dur: number; /** returns false once finished */ update(dt: number, c: Ctx): boolean; face?(cam: THREE.Camera): void; end(): void; /** begin fading out now */ release(): void }
