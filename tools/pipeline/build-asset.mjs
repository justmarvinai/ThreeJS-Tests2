/*
 * Raw Blockbench export -> game-ready GLB.
 *   npm run asset:build -- <id>
 * Input : library/<category>/<id>/<id>.raw.glb + textures/{color,normal,mer}.png (written by Forge.exportGLB / exportTextures)
 * Output: library/<category>/<id>/<id>.glb + build.json (stats, clip list)
 *
 * What it does: merges every cube into one skinned mesh with rigid weights (1 draw call, 1 material), turns Blockbench's
 * MER map into glTF ORM + emissive maps, faces the model to +Z, resamples clips, quantises and meshopt-compresses.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRMaterialsEmissiveStrength } from '@gltf-transform/extensions';
import { resample, prune, quantize, reorder, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { findAsset, writeJSON, kb } from './lib.mjs';
import { repairFlips } from './flips.mjs';

const id = process.argv[2]; if (!id) { console.error('usage: npm run asset:build -- <id>'); process.exit(1); }
import { LIB, readJSON } from './lib.mjs';
const kitDir = path.join(LIB, 'environments', '_' + id), isKit = fs.existsSync(path.join(kitDir, 'asset.json'));
const asset = isKit ? { dir: kitDir, meta: readJSON(path.join(kitDir, 'asset.json')) } : findAsset(id), dir = asset.dir, raw = path.join(dir, `${id}.raw.glb`);
if (!fs.existsSync(raw)) { console.error(`Missing ${raw}. Export it from Blockbench first (docs/PIPELINE.md).`); process.exit(1); }
if (!isKit) { const n = readJSON(path.join(dir, id + '.bbmodel')); if (n.name && n.name !== id) { console.error(`${id}.bbmodel is named "${n.name}": the wrong Blockbench project was saved here`); process.exit(1); } }

await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const src = await io.read(raw), flips = isKit ? 0 : repairFlips(src), scene = src.getRoot().getDefaultScene() || src.getRoot().listScenes()[0];

if (flips) console.log(`  repaired ${flips} rotation tracks that flipped between two frames`);

// ---- small mat4 helpers (column major)
const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const inv = m => { const a = []; for (let r = 0; r < 4; r++) { a.push([m[r], m[4 + r], m[8 + r], m[12 + r], r === 0 ? 1 : 0, r === 1 ? 1 : 0, r === 2 ? 1 : 0, r === 3 ? 1 : 0]); } for (let i = 0; i < 4; i++) { let p = i; for (let r = i + 1; r < 4; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r; [a[i], a[p]] = [a[p], a[i]]; const d = a[i][i]; for (let c = 0; c < 8; c++) a[i][c] /= d; for (let r = 0; r < 4; r++) if (r !== i) { const f = a[r][i]; for (let c = 0; c < 8; c++) a[r][c] -= f * a[i][c]; } } const o = new Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[c * 4 + r] = a[r][4 + c]; return o; };

// ---- collect geometry
const joints = [], jointIndex = new Map(), pos = [], nor = [], uv = [], jnt = [], idx = [];
const isBone = n => !n.getMesh();
let cubes = 0, seam = 0, lastPiece = null; const pieces = new Map(); const rootPieces = new Set((() => { let l = scene.listChildren(); while (l.length === 1 && !l[0].getMesh()) l = l[0].listChildren(); return l; })()); const isRootPiece = n => rootPieces.has(n);
const visit = (node, bone) => {
  let b = bone;
  if (isKit && !node.getMesh() && !pieces.has(node) && isRootPiece(node)) { pieces.set(node, { start: idx.length }); lastPiece = node; }
  if (isBone(node)) { jointIndex.set(node, joints.length); joints.push(node); b = node; }
  else {
    cubes++; const m = node.getWorldMatrix();
    for (const prim of node.getMesh().listPrimitives()) {
      const P = prim.getAttribute('POSITION'), N = prim.getAttribute('NORMAL'), U = prim.getAttribute('TEXCOORD_0'), I = prim.getIndices(); const map = new Map(); const v = [], n = [], t = [];
      const count = I ? I.getCount() : P.getCount();
      for (let k = 0; k < count; k += 3) {
        const tri = [0, 1, 2].map(q => I ? I.getScalar(k + q) : k + q); const uvs = tri.map(i => U.getElement(i, []));
        const area = Math.abs((uvs[1][0] - uvs[0][0]) * (uvs[2][1] - uvs[0][1]) - (uvs[2][0] - uvs[0][0]) * (uvs[1][1] - uvs[0][1])); if (area < 1e-12) { seam++; continue; } // culled in Blockbench
        for (const i of tri) {
          if (!map.has(i)) {
            P.getElement(i, v); N.getElement(i, n); U.getElement(i, t); map.set(i, pos.length / 3);
            pos.push(m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12], m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13], m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]);
            const x = m[0] * n[0] + m[4] * n[1] + m[8] * n[2], y = m[1] * n[0] + m[5] * n[1] + m[9] * n[2], z = m[2] * n[0] + m[6] * n[1] + m[10] * n[2], L = Math.hypot(x, y, z) || 1; nor.push(x / L, y / L, z / L);
            uv.push(t[0], t[1]); jnt.push(jointIndex.get(bone));
          }
          idx.push(map.get(i));
        }
      }
    }
  }
  node.listChildren().forEach(c => visit(c, b));
};
scene.listChildren().forEach(c => visit(c, null));

// Blockbench pads textures to a power of two on export and scales the UVs to match: undo that, the maps we ship are the originals
{ const img = src.getRoot().listTextures()[0]?.getImage(), padded = img && (await sharp(Buffer.from(img)).metadata()).width, real = (await sharp(path.join(dir, 'textures/color.png')).metadata()).width; if (padded && padded !== real) for (let i = 0; i < uv.length; i++) uv[i] *= padded / real; }

// ---- write a clean document
const doc = new Document(), buf = doc.createBuffer(), out = doc.createScene(id); doc.getRoot().setDefaultScene(out);
const wrap = doc.createNode(id).setRotation([0, 1, 0, 0]); out.addChild(wrap); // -Z (Blockbench north) -> +Z (glTF forward)
const nodeMap = new Map(); joints.forEach(j => nodeMap.set(j, doc.createNode(j.getName()).setTranslation(j.getTranslation()).setRotation(j.getRotation()).setScale(j.getScale())));
joints.forEach(j => { const p = j.getParentNode(); (p && nodeMap.get(p) || wrap).addChild(nodeMap.get(j)); });
const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
const skin = doc.createSkin(id).setInverseBindMatrices(acc('MAT4', new Float32Array(joints.flatMap(j => inv(j.getWorldMatrix()))))).setSkeleton(nodeMap.get(joints[0])); joints.forEach(j => skin.addJoint(nodeMap.get(j)));
const J = new Uint8Array(jnt.length * 4), W = new Uint8Array(jnt.length * 4); jnt.forEach((j, i) => { J[i * 4] = j; W[i * 4] = 255; });
if (joints.length > 255) throw new Error('More than 255 bones: switch JOINTS_0 to Uint16Array');

// ---- textures: MER (metal, emissive, rough) -> ORM + emissive
const px = f => sharp(path.join(dir, 'textures', f + '.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const [c, m, n] = await Promise.all(['color', 'mer', 'normal'].map(px)); const { width, height } = c.info, orm = Buffer.alloc(width * height * 3), emi = Buffer.alloc(width * height * 3), col = Buffer.alloc(width * height * 3), nrm = Buffer.alloc(width * height * 3); let windows = 0;
for (let i = 0; i < width * height; i++) {
  const e = m.data[i * 4 + 1] / 255, open = c.data[i * 4 + 3] > 1 && c.data[i * 4 + 3] < 254; if (open) windows++; orm[i * 3] = open ? 0 : 255; // red: 0 = a window into the turning sky (forge material with `sky: 1`)
   orm[i * 3 + 1] = m.data[i * 4 + 2]; orm[i * 3 + 2] = m.data[i * 4];
  for (let k = 0; k < 3; k++) { emi[i * 3 + k] = Math.round(c.data[i * 4 + k] * e); col[i * 3 + k] = Math.round(c.data[i * 4 + k] * (1 - .55 * e)); nrm[i * 3 + k] = n.data[i * 4 + k]; }
}
const webp = b => sharp(b, { raw: { width, height, channels: 3 } }).webp({ lossless: true, effort: 6 }).toBuffer();
const [tc, to, te, tn] = await Promise.all([col, orm, emi, nrm].map(webp));
doc.createExtension((await import('@gltf-transform/extensions')).EXTTextureWebP).setRequired(true);
const tex = (name, b) => doc.createTexture(name).setImage(new Uint8Array(b)).setMimeType('image/webp');
const strength = asset.meta.render?.emissiveStrength ?? 3;
const mat = doc.createMaterial(id).setBaseColorTexture(tex('color', tc)).setMetallicRoughnessTexture(tex('orm', to)).setNormalTexture(tex('normal', tn)).setEmissiveTexture(tex('emissive', te)).setEmissiveFactor([1, 1, 1]).setMetallicFactor(1).setRoughnessFactor(1)
  .setExtension('KHR_materials_emissive_strength', doc.createExtension(KHRMaterialsEmissiveStrength).createEmissiveStrength().setEmissiveStrength(strength));
for (const g of ['getBaseColorTextureInfo', 'getMetallicRoughnessTextureInfo', 'getNormalTextureInfo', 'getEmissiveTextureInfo']) mat[g]().setMagFilter(9728).setMinFilter(9987).setWrapS(33071).setWrapT(33071);

if (windows) mat.setExtras({ sky: true });
const material = mat;
if (isKit) {
  const list = [...pieces.entries()].map(([n, p], i, a) => ({ n, from: p.start, to: i + 1 < a.length ? a[i + 1][1].start : idx.length }));
  wrap.dispose(); skin.dispose();
  for (const { n, from, to } of list) {
    const o = n.getWorldTranslation(), map = new Map(), P = [], N = [], U = [], I = [];
    for (let k = from; k < to; k++) { const v = idx[k]; if (!map.has(v)) { map.set(v, P.length / 3); P.push(-(pos[v * 3] - o[0]), pos[v * 3 + 1] - o[1], -(pos[v * 3 + 2] - o[2])); N.push(-nor[v * 3], nor[v * 3 + 1], -nor[v * 3 + 2]); U.push(uv[v * 2], uv[v * 2 + 1]); } I.push(map.get(v)); }
    const pr = doc.createPrimitive().setMaterial(material).setIndices(acc('SCALAR', new Uint16Array(I))).setAttribute('POSITION', acc('VEC3', new Float32Array(P))).setAttribute('NORMAL', acc('VEC3', new Float32Array(N))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(U)));
    out.addChild(doc.createNode(n.getName()).setMesh(doc.createMesh(n.getName()).addPrimitive(pr)));
  }
  doc.getRoot().listNodes().forEach(n => { if (!n.getMesh()) n.dispose(); });
  await doc.transform(prune({ keepAttributes: true }), reorder({ encoder: MeshoptEncoder, target: 'size' }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 14 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const bin = await io.writeBinary(doc); fs.writeFileSync(path.join(dir, id + '.glb'), bin); console.log(id + '.glb', kb(bin.byteLength), 'pieces:', list.map(l => l.n.getName()).join(', '), 'triangles', idx.length / 3); process.exit(0);
}
const prim = doc.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx)))
  .setAttribute('POSITION', acc('VEC3', new Float32Array(pos))).setAttribute('NORMAL', acc('VEC3', new Float32Array(nor))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(uv)))
  .setAttribute('JOINTS_0', acc('VEC4', J)).setAttribute('WEIGHTS_0', acc('VEC4', W).setNormalized(true));
out.addChild(doc.createNode(id + '_mesh').setMesh(doc.createMesh(id).addPrimitive(prim)).setSkin(skin));

// ---- animations
const clips = [];
for (const a of src.getRoot().listAnimations()) {
  const na = doc.createAnimation(a.getName()); let end = 0;
  for (const ch of a.listChannels()) {
    const t = nodeMap.get(ch.getTargetNode()); if (!t) continue; const s = ch.getSampler(); const times = s.getInput().getArray(); end = Math.max(end, times[times.length - 1]);
    const ns = doc.createAnimationSampler().setInterpolation(s.getInterpolation()).setInput(acc('SCALAR', new Float32Array(times))).setOutput(acc(s.getOutput().getType(), new Float32Array(s.getOutput().getArray())));
    na.addSampler(ns).addChannel(doc.createAnimationChannel().setTargetNode(t).setTargetPath(ch.getTargetPath()).setSampler(ns));
  }
  clips.push({ name: a.getName(), duration: +end.toFixed(3) });
}
const bb = { min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] }; for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) { bb.min[k] = Math.min(bb.min[k], pos[i + k]); bb.max[k] = Math.max(bb.max[k], pos[i + k]); }

await doc.transform(resample({ tolerance: 1e-4 }), prune({ keepLeaves: true, keepAttributes: true }), reorder({ encoder: MeshoptEncoder, target: 'size' }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 14 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
const file = path.join(dir, `${id}.glb`); const bin = await io.writeBinary(doc); fs.writeFileSync(file, bin);
const stats = { triangles: idx.length / 3, vertices: pos.length / 3, cubes, bones: joints.length, drawCalls: 1, texture: `${width}x${height}`, bytes: bin.byteLength, textureBytes: tc.length + to.length + te.length + tn.length, height: +(bb.max[1] - bb.min[1]).toFixed(3) };
writeJSON(path.join(dir, 'build.json'), { stats, clips });
console.log(`${id}.glb  ${kb(bin.byteLength)}  (raw ${kb(fs.statSync(raw).size)})`, stats, clips.map(c => `${c.name} ${c.duration}s`).join(', '));
if (bin.byteLength > 2.5 * 1024 * 1024) console.warn('! Over the 2.5 MB per-asset budget');
