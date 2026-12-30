// Finds bones that flip between two frames: at every half frame the rotation must lie between its neighbours.
// Used by build-asset.mjs; on its own: node tools/pipeline/flips.mjs <id>
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { globSync } from 'node:fs'; import { pathToFileURL } from 'node:url';

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
const slerp = (a, b, k) => { let d = dot(a, b), s = 1; if (d < 0) { d = -d; s = -1; } if (d > .9995) { const q = a.map((x, i) => x + (b[i] * s - x) * k), l = Math.hypot(...q); return q.map(x => x / l); } const t = Math.acos(d), n = Math.sin(t); return a.map((x, i) => (x * Math.sin((1 - k) * t) + b[i] * s * Math.sin(k * t)) / n); };
const angle = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(dot(a, b)))) * 180 / Math.PI;

const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];

// World space on purpose: when an elbow crosses the line of a weapon, forearm and hand jump in opposite directions. Every baked frame is right, everything between two frames is not.
export function findFlips(doc, { fps = 24, limit = 24 } = {}) {
  const out = [], nodes = doc.getRoot().listNodes(), parent = new Map(); nodes.forEach(n => n.listChildren().forEach(c => parent.set(c, n)));
  for (const an of doc.getRoot().listAnimations()) {
    const tr = new Map(); let L = 0;
    for (const ch of an.listChannels()) { if (ch.getTargetPath() !== 'rotation') continue; const T = ch.getSampler().getInput(), V = ch.getSampler().getOutput(), n = T.getCount(), t = Array.from({ length: n }, (_, i) => T.getScalar(i)); L = Math.max(L, t[n - 1]); tr.set(ch.getTargetNode(), { t, q: t.map((_, i) => V.getElement(i, [])) }); }
    const local = (n, x) => { const c = tr.get(n); if (!c) return n.getRotation(); const { t, q } = c, m = t.length; if (x <= t[0]) return q[0]; if (x >= t[m - 1]) return q[m - 1]; let i = 1; while (t[i] < x) i++; return slerp(q[i - 1], q[i], (x - t[i - 1]) / (t[i] - t[i - 1])); };
    const pose = x => { const W = new Map(), w = n => { let q = W.get(n); if (!q) { const p = parent.get(n); q = p ? qmul(w(p), local(n, x)) : local(n, x); W.set(n, q); } return q; }; tr.forEach((_, n) => w(n)); return W; };
    const worst = new Map(), N = Math.round(L * fps); let a = pose(0);
    for (let i = 0; i < N; i++) { const b = pose((i + 1) / fps), m = pose((i + .5) / fps); tr.forEach((_, n) => { const e = angle(m.get(n), slerp(a.get(n), b.get(n), .5)), p = worst.get(n); if (!p || e > p.deg) worst.set(n, { deg: e, t: (i + .5) / fps }); }); a = b; }
    worst.forEach((v, n) => { if (v.deg > limit) out.push({ clip: an.getName(), bone: n.getName(), t: +v.t.toFixed(3), deg: Math.round(v.deg) }); });
  }
  return out.sort((a, b) => b.deg - a.deg);
}
// Adds in-between keys so every bone takes the short way in world space. Works from the root outwards, because a repaired hand already carries its weapon right.
export function repairFlips(doc, { fps = 24, limit = 12, sub = 8 } = {}) {
  const nodes = doc.getRoot().listNodes(), parent = new Map(); nodes.forEach(n => n.listChildren().forEach(c => parent.set(c, n))); const depth = n => { let d = 0; while ((n = parent.get(n))) d++; return d; }, conj = q => [-q[0], -q[1], -q[2], q[3]]; let fixed = 0;
  for (const an of doc.getRoot().listAnimations()) {
    const tr = new Map(); let L = 0;
    for (const ch of an.listChannels()) { if (ch.getTargetPath() !== 'rotation') continue; const T = ch.getSampler().getInput(), V = ch.getSampler().getOutput(), n = T.getCount(), t = Array.from({ length: n }, (_, i) => T.getScalar(i)); L = Math.max(L, t[n - 1]); tr.set(ch.getTargetNode(), { ch, t, q: t.map((_, i) => V.getElement(i, [])), dirty: false }); }
    const local = (n, x) => { const c = tr.get(n); if (!c) return n.getRotation(); const { t, q } = c, m = t.length; if (x <= t[0]) return q[0]; if (x >= t[m - 1]) return q[m - 1]; let i = 1; while (t[i] < x) i++; return slerp(q[i - 1], q[i], (x - t[i - 1]) / (t[i] - t[i - 1])); };
    const world = (n, x) => { let q = local(n, x), p = n; while ((p = parent.get(p))) q = qmul(local(p, x), q); return q; }, N = Math.round(L * fps);
    // only arms and what they carry can flip like this; cloth is already baked in world space
    for (const n of [...tr.keys()].sort((a, b) => depth(a) - depth(b))) {
      const c = tr.get(n), p = parent.get(n), add = [];
      for (let i = 0; i < N; i++) { const t0 = i / fps, t1 = (i + 1) / fps, a = world(n, t0), b = world(n, t1); if (angle(world(n, (t0 + t1) / 2), slerp(a, b, .5)) < limit) continue; for (let k = 0; k <= sub; k++) { const x = t0 + (t1 - t0) * k / sub, w = k === 0 ? a : k === sub ? b : slerp(a, b, k / sub); add.push([x, p ? qmul(conj(world(p, x)), w) : w]); } }
      if (!add.length) continue; const eps = 1e-3, keys = c.t.map((t, i) => [t, c.q[i]]).filter(([t]) => !add.some(([x]) => Math.abs(x - t) < eps)).concat(add).sort((a, b) => a[0] - b[0]).filter((k, i, A) => !i || k[0] - A[i - 1][0] > eps); c.t = keys.map(k => k[0]); c.q = keys.map(k => k[1]); c.dirty = true; fixed++;
    }
    tr.forEach(c => { if (!c.dirty) return; const s = c.ch.getSampler(), buf = doc.getRoot().listBuffers()[0], ns = doc.createAnimationSampler().setInterpolation('LINEAR').setInput(doc.createAccessor().setType('SCALAR').setArray(new Float32Array(c.t)).setBuffer(buf)).setOutput(doc.createAccessor().setType('VEC4').setArray(new Float32Array(c.q.flat())).setBuffer(buf)); an.addSampler(ns); c.ch.setSampler(ns); if (!an.listChannels().some(x => x.getSampler() === s)) an.removeSampler(s); });
  }
  return fixed;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { MeshoptDecoder } = await import('meshoptimizer'); await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  for (const id of process.argv.slice(2)) { const f = globSync(`library/*/${id}/${id}.glb`)[0]; const r = findFlips(await io.read(f)); console.log(id, r.length ? `${r.length} flips: ` + r.slice(0, 14).map(x => `${x.clip}/${x.bone}@${x.t} ${x.deg}°`).join(', ') : 'no flips'); }
}
