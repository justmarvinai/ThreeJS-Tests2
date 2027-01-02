/** Loads a game-ready GLB, swaps in the shared node material (glow control, hit flash, summon dissolve) and drives its clips. */
import * as THREE from 'three/webgpu';
import type { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HEAVEN, heaven, heavenColors, type HeavenDef } from './firmament';
import { Fn, abs, clamp, dot, float, floor, cameraPosition, hash, mix, mx_noise_float, normalView, normalMap, normalize, positionView, positionWorld, pow, smoothstep, step, texture, uniform, vec3 } from './tsl';

export const HOLD = new Set(['death', 'victory']), LOOP = new Set(['idle', 'walk', 'run', 'loop', 'fly', 'stun']);
export class AssetModel {
  readonly root = new THREE.Group(); readonly bones = new Map<string, THREE.Object3D>(); readonly clips = new Map<string, THREE.AnimationClip>(); readonly bounds = new THREE.Box3();
  readonly glow = uniform(1); readonly flash = uniform(0); readonly reveal = uniform(1); readonly rim = uniform(new THREE.Color('#000')); mixer!: THREE.AnimationMixer; skin: THREE.SkinnedMesh | null = null;
  private actions = new Map<string, THREE.AnimationAction>(); private maps = new Set<THREE.Texture>(); current: THREE.AnimationAction | null = null; clip = ''; private sky?: HeavenDef;

  static async load(url: string, loader: GLTFLoader, onProgress?: (f: number) => void, sky?: HeavenDef) {
    const g = await loader.loadAsync(url, e => e.total && onProgress?.(e.loaded / e.total)), a = new AssetModel(); a.sky = sky; a.root.add(g.scene);
    a.bounds.setFromObject(g.scene, true); const top = a.bounds.max.y || 1;
    g.scene.traverse(o => {
      if ((o as THREE.Mesh).isMesh) { const m = o as THREE.Mesh; if ((o as THREE.SkinnedMesh).isSkinnedMesh) a.skin = o as THREE.SkinnedMesh; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.material = a.material(m.material as THREE.MeshStandardMaterial, top); } else if (o.name) a.bones.set(o.name, o);
    });
    g.scene.traverse(o => { if (!(o as THREE.Mesh).isMesh && o.name && !a.bones.has(o.name)) a.bones.set(o.name, o); });
    a.mixer = new THREE.AnimationMixer(g.scene); for (const c of g.animations) { a.clips.set(c.name, c); const act = a.mixer.clipAction(c); act.clampWhenFinished = true; act.setLoop(LOOP.has(c.name) ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.actions.set(c.name, act); }
    return a;
  }

  private material(s: THREE.MeshStandardMaterial, top: number) {
    const m = new THREE.MeshStandardNodeMaterial({ map: s.map, roughnessMap: s.roughnessMap, metalnessMap: s.metalnessMap, normalMap: s.normalMap, color: s.color, roughness: s.roughness, metalness: s.metalness, side: THREE.FrontSide });
    // the emissive map is only used inside a node, so the material does not know it: keep a list for dispose()
    for (const t of [s.map, s.normalMap, s.roughnessMap, s.metalnessMap, s.emissiveMap, s.aoMap]) if (t) this.maps.add(t);
    // summon: a front of blocky cells climbs the body, burning at its edge
    const cell = floor(positionWorld.mul(14)), n = hash(cell.x.mul(17).add(cell.y.mul(59)).add(cell.z.mul(113)).add(5000)).mul(.55).add(mx_noise_float(cell.mul(.21)).mul(.35)), /* once it is over nothing may be cut off, however high a champion jumps */ front = this.reveal.mul(top + 1.6).sub(.8).add(step(.999, this.reveal).mul(1000)), d = front.sub(positionWorld.y).add(n.sub(.3).mul(.9));
    m.maskNode = d.greaterThan(0); const burn = smoothstep(.32, 0, d).mul(step(this.reveal, .999));
    const fres = pow(float(1).sub(clamp(abs(dot(normalize(positionView.negate()), normalView)), 0, 1)), 3);
    // the optimiser drops single-colour textures and keeps their value as a factor, so any map can be missing (a prop without glow has no emissive map)
    const lit = s.emissiveMap ? texture(s.emissiveMap).rgb : vec3(s.emissive.r, s.emissive.g, s.emissive.b);
    // texels marked as sky are holes: behind them the stars turn, wherever you look from (firmament.ts)
    let open: any = null; if (s.userData.sky && s.roughnessMap && s.map) { const h = heavenColors(this.sky), w = step(texture(s.roughnessMap).r, .5), tint = texture(s.map).rgb; m.colorNode = mix(tint, tint.mul(.04), w); m.roughnessNode = mix(texture(s.roughnessMap).g.mul(s.roughness), float(1), w); /* a hole has no shine */ open = heaven(normalize(positionWorld.sub(cameraPosition)), positionWorld.mul(.05), h.deep, h.arm, h.core, h.star, tint.mul(3.4).add(.25)).mul(h.gain).mul(w); }
    m.emissiveNode = Fn(() => (open ?? vec3(0)).add(lit.mul(s.emissiveIntensity).mul(this.glow)).add(vec3(1, .42, .08).mul(burn).mul(9)).add(vec3(1, .75, .5).mul(this.flash)).add(this.rim.mul(fres)))();
    m.userData.emissive = { map: s.emissiveMap, gain: s.emissiveIntensity }; return m;
  }

  duration(clip = this.clip) { return this.clips.get(clip)?.duration ?? 0; }
  get time() { return this.current?.time ?? 0; }
  play(name: string, fade = .22) {
    const next = this.actions.get(name); if (!next) return; const prev = this.current; next.reset(); next.enabled = true; next.setEffectiveWeight(1).play(); if (prev && prev !== next && fade > 0) prev.crossFadeTo(next, fade, false); else if (prev && prev !== next) prev.stop(); this.current = next; this.clip = name;
  }
  /** Exact pose of one clip with no blending */
  pose(name: string, t: number) { const a = this.actions.get(name); if (!a) return; if (this.clip !== name || this.current !== a || a.getEffectiveWeight() < 1) { this.mixer.stopAllAction(); a.reset().play(); a.setEffectiveWeight(1); this.current = a; this.clip = name; } a.paused = false; a.enabled = true; a.time = t; this.mixer.update(0); this.root.updateMatrixWorld(true); }
  dispose() { this.mixer.stopAllAction(); this.root.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m as THREE.SkinnedMesh).skeleton?.dispose(); (m.material as THREE.Material).dispose(); } }); this.maps.forEach(t => t.dispose()); this.maps.clear(); }
}
void normalMap; void HEAVEN;
