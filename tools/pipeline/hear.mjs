/*
 * Plays the clips of a champion into files instead of speakers, the way the site would: same moments, same slow motion, same safety net. No browser, a few seconds.
 *   node tools/pipeline/hear.mjs <id> [<clip>,<clip>] [--before <git revision>] [--wav]
 * Prints per clip: how loud its loudest moment is (LUFS, 0.4 s), how far that stands out from the rest, how much of it is deep bass, how wide it is, how long it takes to die away.
 * Draws .shots/a/hear-<id>.jpg: bass red, the rest teal, a line at every moment of the plan. With --before every clip is drawn twice, the old one above.
 * For the real thing, with the browser between plan and ear: listen.mjs.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import sharp from 'sharp';
import { ROOT, findAssets, readJSON } from './lib.mjs';
import * as D from './dsp.mjs';
const args = process.argv.slice(2), flag = n => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, n === '--before' ? 2 : 1)[n === '--before' ? 1 : 0]; }, before = flag('--before'), wav = flag('--wav'), [id, only] = args, a = findAssets().find(x => x.id === id); if (!a) { console.error('usage: node tools/pipeline/hear.mjs <id> [clips] [--before HEAD] [--wav]'); process.exit(1); }
const out = path.join(ROOT, '.shots/a'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hear-')), vfx = readJSON(path.join(a.dir, 'vfx.json')).clips, clips = readJSON(path.join(a.dir, 'build.json')).clips, rel = path.relative(ROOT, a.dir).replace(/\\/g, '/'); fs.mkdirSync(out, { recursive: true });

const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, STEP = 1 / 120;
/** the same as clock() in src/viewer/audio.ts */
function clock(ev, d) { const slow = (ev ?? []).filter(e => e.type === 'time'), n = Math.ceil(d / STEP) + 1, r = new Float32Array(n + 1); for (let i = 0; i < n; i++) { let s = 1; for (const e of slow) { const x = i * STEP - e.t, l = e.dur ?? .3; if (x >= 0 && x < l) s = Math.min(s, 1 - (1 - (e.scale ?? .1)) * (smooth(x / (e.in ?? .04))) * smooth((l - x) / (e.out ?? l * .8))); } r[i + 1] = r[i] + STEP / Math.max(.05, s); } return t => { const x = Math.max(0, Math.min(n - 1, t / STEP)), i = Math.floor(x); return r[i] + (r[i + 1] - r[i]) * (x - i); }; }
const spread = l => l.flatMap(e => Array.from({ length: e.n ?? 1 }, (_, i) => ({ ...e, t: e.t + i * (e.gap ?? 0), rate: (e.rate ?? 1) * (e.rates ? e.rates[i % e.rates.length] : 1) })));
/** what a browser's compressor did to everything above -9 dB until 2026: only for comparisons */
const squash = x => { const g = new Float32Array(x.L.length); let e = 0; const A = 1 - Math.exp(-1 / (.003 * D.SR)), B = 1 - Math.exp(-1 / (.2 * D.SR)); for (let i = 0; i < g.length; i++) { const p = Math.max(Math.abs(x.L[i]), Math.abs(x.R[i])); e += (p - e) * (p > e ? A : B); const o = 20 * Math.log10(e + 1e-9) + 9; g[i] = D.db((o > 0 ? -o * 11 / 12 : 0) + 4.95) * .58; } return { L: x.L.map((v, i) => v * g[i]), R: x.R.map((v, i) => v * g[i]) }; };

async function version(rev) {
  const home = rev ? path.join(tmp, path.posix.dirname(rel)) : path.dirname(a.dir), dir = path.join(home, id); if (rev) { const t = path.join(tmp, 'old.tar'), both = [rel, ...[readJSON(path.join(a.dir, 'audio.json')).shares].filter(Boolean).map(s => path.posix.dirname(rel) + '/' + s)]; execFileSync('git', ['archive', '--format=tar', '-o', t, rev, ...both.flatMap(r => [r + '/audio.json', r + '/audio']), ':(exclude)*/source/*'], { cwd: ROOT }); execFileSync('tar', ['-xf', 'old.tar'], { cwd: tmp }); }
  const def = readJSON(path.join(dir, 'audio.json')), info = readJSON(path.join(dir, 'audio/build.json')), old = !def.mixes, cache = new Map();
  const shared = def.shares ? readJSON(path.join(home, def.shares, 'audio/build.json')) : {}, file = async n => { if (!cache.has(n)) { const own = info[n]; cache.set(n, { x: await D.read(path.join(own ? dir : path.join(home, def.shares ?? ''), 'audio', n + '.mp3')), i: own ?? shared[n] ?? { hit: 0, dur: 9 } }); } return cache.get(n); };
  { const q = [...new Set(list.flatMap(c => (def.clips[c.name] ?? []).map(e => e.play)))]; await Promise.all(Array.from({ length: 6 }, async () => { while (q.length) await file(q.shift()); })); }
  return async c => { const at = clock(vfx[c.name], c.duration), end = at(c.duration), bus = D.blank(end + (['death', 'victory'].includes(c.name) ? 3 : 1.5)), marks = [];
    for (const e of spread(def.clips[c.name] ?? [])) { let { x, i } = await file(e.play); const r = e.rate ?? 1, t = at(e.t) - (e.hit === false ? 0 : i.hit) / r; if (e.dur) x = D.fade(D.slice(x, 0, (e.dur + .3) * r), 0, .3); if (t < 0) x = D.fade(D.slice(x, -t * r, 99), .06, 0); D.add(bus, D.speed(x, r), Math.max(0, t), (e.gain ?? 1) * (i.loop ? 0 : 1) * (old ? .8 : 1)); marks.push([at(e.t), e.play]); }
    return { x: old ? squash(bus) : D.limit(bus, .89), marks }; };
}

const list = clips.filter(c => only ? only.split(',').includes(c.name) : !['idle', 'walk', 'run'].includes(c.name)), sides = [...(before ? [['before', await version(before)]] : []), ['now', await version()]], W = 1500, H = before ? 74 : 96, long = Math.max(...list.map(c => clock(vfx[c.name], c.duration)(c.duration))) + 1.5; let svg = '', y = 0; const tall = list.length * (sides.length * H + 10), /* pixels, not vectors: one path with thousands of lines takes half a minute to draw */ px = Buffer.alloc(W * tall * 3, 22);
for (const c of list) for (const [tag, play] of sides) {
  const { x, marks } = await play(c), n = x.L.length, lo = D.filter(D.filter(x, 'low', 120), 'low', 120), h = Math.round(D.SR * .1), m = D.momentary(x), hi = D.filter(x, 'high', 200);
  const top = m.indexOf(Math.max(...m)), sorted = m.filter(v => v > -60).sort((p, q) => p - q), E = (b, i, k) => { let s = 0; for (let j = i; j < Math.min(n, i + k); j++) s += b.L[j] ** 2 + b.R[j] ** 2; return s; }, i0 = top * h, bass = 10 * Math.log10(E(lo, i0, 4 * h) / E(x, i0, 4 * h)); let side = 0, mid = 0; for (let i = i0; i < Math.min(n, i0 + 8 * h); i++) { side += (hi.L[i] - hi.R[i]) ** 2; mid += (hi.L[i] + hi.R[i]) ** 2; }
  let t = top; while (t < m.length && m[t] > m[top] - 20) t++; const lead = Math.max(-60, ...m.slice(Math.max(0, top - 12), Math.max(0, top - 4)));
  console.log(`${id} ${c.name}`.padEnd(28), tag.padEnd(7), `loudest ${m[top].toFixed(1)} LUFS at ${(top * .1).toFixed(1)} s`.padEnd(32), `over the middle +${(m[top] - sorted[sorted.length >> 1]).toFixed(0)} dB`.padEnd(24), `over what leads up to it +${(m[top] - lead).toFixed(0)}`.padEnd(32), `bass ${bass.toFixed(0)} dB`.padEnd(12), `width ${Math.sqrt(side / mid).toFixed(2)}`, ` dies away in ${((t - top) * .1).toFixed(1)} s`, ` peak ${(20 * Math.log10(D.peak(x))).toFixed(1)}`);
  const per = long * D.SR / W; const col = (i, v, k, c) => { for (let q = Math.round(y + 16 + k - v * k); q <= y + 16 + k + v * k; q++) { const o = (q * W + i) * 3; for (let z = 0; z < 3; z++) px[o + z] = c[z]; } }; for (let i = 0; i < W && i * per < n; i++) { let p = 0, b = 0; for (let j = Math.floor(i * per); j < Math.min(n, (i + 1) * per); j++) { p = Math.max(p, Math.abs(x.L[j]), Math.abs(x.R[j])); b = Math.max(b, Math.abs(lo.L[j])); } const k = (H - 18) / 2; col(i, Math.min(1, p), k, tag === 'now' ? [111, 214, 196] : [138, 147, 160]); col(i, Math.min(1, b), k, [214, 110, 98]); } let last = -99; svg += `<text x="4" y="${y + 12}" fill="#fff" font-size="12">${c.name} ${tag}</text>`;
  for (const [s, name] of marks.sort((p, q) => p[0] - q[0])) { const X = s * D.SR / per; svg += `<path d="M${X} ${y + 14}V${y + H}" stroke="#ffd27a" opacity=".55"/>`; if (X - last > 54) { svg += `<text x="${X + 2}" y="${y + 12}" fill="#ffd27a" font-size="10">${name}</text>`; last = X; } } y += H + (tag === 'now' ? 10 : 0);
  if (wav) spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'f32le', '-ar', '44100', '-ac', '2', '-i', '-', path.join(out, `${id}-${c.name}-${tag}.wav`)], { input: D.bytes(x) });
}
await sharp(px, { raw: { width: W, height: tall, channels: 3 } }).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${tall}" font-family="Arial">${svg}</svg>`) }]).jpeg({ quality: 84 }).toFile(path.join(out, `hear-${id}.jpg`)); fs.rmSync(tmp, { recursive: true, force: true });
