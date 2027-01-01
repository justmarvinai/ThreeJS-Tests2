/*
 * Source recordings -> what the site plays. Needs ffmpeg on the PATH. Costs no credits, run it as often as you like.
 *   npm run asset:audio -- <id>            level everything, check the spoken words, find the moment of impact, write audio/*.mp3 and audio/build.json
 *   npm run asset:audio -- <id> --quick    the same without listening to the words (3 s instead of 15)
 *   npm run asset:audio -- <id> --look     also draws waveform and spectrum of every sound to .shots/a/<id>.jpg
 * Reads library/champions/<id>/audio.json (see docs/PIPELINE.md, Audio). "site" builds library/_site-audio.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { LIB, ROOT, readJSON, findAssets } from './lib.mjs';
import * as D from './dsp.mjs';
const run = promisify(execFile), R = 8000; // envelope rate
const ff = async (...a) => (await run('ffmpeg', ['-hide_banner', '-nostats', '-y', ...a], { maxBuffer: 1 << 28, encoding: 'buffer' }));
const id = process.argv[2], look = process.argv.includes('--look'), a = findAssets().find(x => x.id === id), site = id === 'site', dir = site ? path.join(LIB, '_site-audio') : a?.dir; if (!dir) { console.error('usage: npm run asset:audio -- <id>'); process.exit(1); }
const def = readJSON(path.join(dir, 'audio.json')), out = path.join(dir, 'audio'), src = n => { const f = path.join(out, 'source', n + '.mp3'); if (fs.existsSync(f)) return f; throw new Error(`no recording for "${n}" in audio/source`); }, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aud-'));
fs.mkdirSync(out, { recursive: true });
/** six at a time: enough to keep the processor busy, not enough to make the PC stutter */
const pool = async (list, f, n = 6) => { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await f(q.shift()); })); };
const samples = async f => { const { stdout: b } = await ff('-i', f, '-ac', '1', '-ar', String(R), '-f', 'f32le', '-'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); };
const env = (s, w = .01) => { const n = Math.round(R * w), e = []; for (let i = 0; i < s.length; i += n) { let q = 0; const m = Math.min(n, s.length - i); for (let k = 0; k < m; k++) q += s[i + k] ** 2; e.push(Math.sqrt(q / m)); } return e; };
/** the loudest 0.4 s in LUFS, which is what the ear judges a short sound by */
const loud = async f => { const { stderr } = await ff('-i', f, '-af', `apad=pad_dur=0.5,ebur128=peak=sample`, '-f', 'null', '-'); const s = stderr.toString(); return [Math.max(...[...s.matchAll(/ M:\s*(-?[\d.]+)/g)].map(m => +m[1])), +(s.match(/Peak:\s*(-?[\d.]+) dBFS/)?.[1] ?? 0)]; };

const words = t => t.toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
/** Lets the recognizer of Windows listen to pieces [name, file, from, to] and say which of the sentences each one is: { name: [confidence, sentence] }. Elsewhere it knows nothing */
async function listen(pieces, sentences) {
  if (process.platform !== 'win32' || !pieces.length) return {}; const d = fs.mkdtempSync(path.join(tmp, 'w-')), l = path.join(d, 'l.txt'); fs.writeFileSync(l, [...new Set(sentences.map(words).filter(x => /[a-z]{3}/.test(x)))].join('\n'));
  await pool(pieces, ([n, f, a, b]) => ff('-i', f, '-af', `atrim=${a}:${b},asetpts=N/SR/TB,adelay=250,apad=pad_dur=1`, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', path.join(d, n + '.16.wav')));
  return Object.fromEntries((await run('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(ROOT, 'tools/pipeline/words.ps1'), l, d])).stdout.trim().split('\n').map(x => x.trim().split('\t')).filter(x => x[2]).map(x => [x[0], [+x[1], x[2]]]));
}

// ---- voice: every line is its own recording (audio/source/v_<line>.mp3), or a piece of a longer one with `source` and `cut`
const plain = t => t.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim(), jobs = [];
for (const x in def.lines) { const l = def.lines[x]; jobs.push({ name: 'v_' + x, src: src(l.source ?? 'v_' + x), cut: l.cut, voice: true, fx: l.fx ?? def.voice?.fx, level: l.level ?? def.voice?.level ?? -15, say: plain(l.say) }); }
for (const n in def.sounds) { const s = def.sounds[n]; jobs.push({ name: n, src: src(s.source ?? n), cut: s.cut, loop: s.loop, fx: s.fx, level: s.level ?? (s.loop ? -32 : -15), hit: s.hit, fade: s.fade, vary: s.vary }); }
// a mix is built from raw layers: recordings of this champion (source or sound), of the kit (kit/<name>), of another one (<id>/<name>), or made of nothing (sub, crack, rise)
const KIT = path.join(LIB, '_sound-kit'), layer = use => { const [o, n] = use.includes('/') ? use.split('/') : [null, use], home = o === 'kit' ? KIT : o ? path.join(LIB, 'champions', o) : dir, d = o ? readJSON(path.join(home, 'audio.json')) : def, f = path.join(home, 'audio/source', (d.sounds?.[n]?.source ?? n) + '.mp3'); if (!fs.existsSync(f)) throw new Error(`no recording for the layer "${use}"`); return { f, hit: (d.sources?.[n] ?? d.sounds?.[n])?.hit, cut: (d.sources?.[n] ?? d.sounds?.[n])?.cut }; };
const known = new Map(), raw = async use => { if (!known.has(use)) known.set(use, (async () => { const l = layer(use); let x = await D.read(l.f); if (l.cut) x = D.slice(x, ...l.cut); x = D.trim(x); return { x, hit: l.hit ?? D.onset(x) }; })()); return known.get(use); };
for (const n in def.mixes) jobs.push({ name: n, mix: def.mixes[n], uses: def.mixes[n].layers.filter(l => l.use).map(l => { const { f, ...x } = layer(l.use); return x; }), src: [...new Set(def.mixes[n].layers.filter(l => l.use).map(l => l.use))].map(u => layer(u).f) });
/** Layers meet at 0, the blow. `at` moves one away from it, `until` lets one end there instead: what builds up has to stop before it hits */
async function mix(m) {
  const put = [], blow = m.layers.some(l => l.crack); for (const l of m.layers) for (let i = 0; i < (l.ats?.length ?? l.n ?? 1); i++) {
    const r = (l.rate ?? 1) * (l.rates ? l.rates[i % l.rates.length] : 1); let x, hit = 0;
    if (l.use) { const s = await raw(l.use); x = s.x; hit = l.hit === false ? 0 : l.hit ?? s.hit; if (l.cut) { x = D.slice(x, ...l.cut); hit = l.hit === false ? 0 : D.onset(x); } x = D.speed(x, r); hit /= r; x = D.gain(x, D.db(Math.min(-14 - D.loudness(x), 4 - 20 * Math.log10(D.peak(x) + 1e-9), 40))); } else if (l.sub) x = D.sub(l.sub); else if (l.crack) x = D.crack({ ...l.crack, seed: 7 + i * 13 }); else x = D.gain(D.rise(l.rise), .5);
    if (l.bend) { if (l.until !== undefined && l.at === undefined && l.dur) x = D.upto(x, l.dur * Math.log(l.bend[1] / l.bend[0]) / (1 / l.bend[0] - 1 / l.bend[1])); x = D.bend(x, l.bend); hit = l.hit === false ? 0 : D.onset(x); } if (l.reverse) { x = D.reverse(x); hit = x.L.length / D.SR - hit; } if (l.high) x = D.filter(x, 'high', l.high); if (l.low) x = D.filter(x, 'low', l.low); if (l.boom) x = D.filter(x, 'bell', 70, .8, l.boom); if (l.air) x = D.filter(x, 'shelf', 5000, .7, l.air); if (l.drive) x = D.drive(x, l.drive); if (l.spread) x = D.spread(x, l.spread); const p = l.pans ? l.pans[i % l.pans.length] : l.pan; if (p !== undefined) x = D.pan(x, p);
    if (l.until !== undefined && l.at === undefined && !l.ats && l.use) x = D.upto(x, l.dur); /* what a recording does before its loud moment would give a blow away */ const lead = l.lead ?? m.lead ?? (blow ? .05 : .5); if (l.use && l.until === undefined && l.hit !== false && !((l.at ?? 0) < 0) && hit > lead) { x = D.slice(x, hit - lead, 99); hit = lead; } const len = x.L.length / D.SR; let at = l.until !== undefined && l.at === undefined && !l.ats ? l.until - len : (l.ats ? l.ats[i] : (l.at ?? 0) + i * (l.gap ?? 0)) - hit, end = l.until ?? Infinity; if (l.dur && end > at + l.dur) end = at + l.dur; if (at + len > end + .001) x = D.slice(x, 0, end - at);
    x = D.fade(x, l.fade?.[0] ?? .002, l.fade?.[1] ?? (l.until !== undefined ? .03 : Math.min(.3, len * .25))); put.push({ x, at, g: D.db((l.db ?? 0) + (l.dbs ? l.dbs[i % l.dbs.length] : 0) + (l.ramp ?? 0) * i), wet: l.wet === false ? 0 : D.db(l.wet ?? 0) });
  }
  const t0 = Math.min(0, ...put.map(p => p.at)), t1 = Math.min(m.tail ?? 99, Math.max(...put.map(p => p.at + p.x.L.length / D.SR)) + (m.room ? 2.5 : .1)), bus = D.blank(t1 - t0), send = D.blank(t1 - t0); for (const p of put) { D.add(bus, p.x, p.at - t0, p.g); if (p.wet) D.add(send, p.x, p.at - t0, p.g * p.wet); }
  if (m.room) D.add(bus, D.room(send, m.room), 0, D.db(m.wet ?? -9)); let y = D.wide(bus, m.width ?? .95); y = D.punch(y, -t0, m.punch ?? (m.layers.some(l => l.crack && !l.n && !l.ats) ? 4.5 : 0)); y = D.gain(y, 1 / D.peak(y)); y = D.drive(y, m.drive ?? 3); const g = D.db((m.level ?? -12) - D.loudness(y)), over = 20 * Math.log10(D.peak(y) * g / .89); y = D.limit(D.gain(y, g)); const e = D.levels(y), max = Math.max(...e), last = (e.length - [...e].reverse().findIndex(v => v > max * .003)) * .005; y = D.fade(D.slice(y, 0, last), .003, Math.min(.9, (last + t0) * .3)); return { y, hit: -t0, over };
}

// only what changed is made again: the key covers the recording, its settings and this program
const memo = path.join(ROOT, 'node_modules/.cache/audio', id + '.json'), old = fs.existsSync(memo) ? readJSON(memo) : {}, self = fs.readFileSync(fileURLToPath(import.meta.url)), next = {};
for (const j of jobs) { const h = crypto.createHash('sha1').update(self); for (const f of [j.src, ...(j.mix ? [path.join(ROOT, 'tools/pipeline/dsp.mjs')] : [])].flat()) h.update(fs.readFileSync(f)); j.key = h.update(JSON.stringify(j)).digest('hex'); const o = old[j.name]; if (o?.key === j.key && fs.existsSync(path.join(out, j.name + '.mp3'))) next[j.name] = o; }
const info = Object.fromEntries(Object.entries(next).map(([n, o]) => [n, o.info])), fresh = jobs.filter(j => !next[j.name]); /* starting ffmpeg is what takes the time, so all layers are read at once */ await pool([...new Set(fresh.flatMap(j => j.mix ? j.mix.layers.filter(l => l.use).map(l => l.use) : []))], raw, 8); await pool(fresh, async j => {
  if (j.mix) { const { y, hit, over } = await mix(j.mix), raw = path.join(tmp, j.name + '.f32'), f = path.join(out, j.name + '.mp3'); fs.writeFileSync(raw, D.bytes(y)); await ff('-f', 'f32le', '-ar', '44100', '-ac', '2', '-i', raw, '-c:a', 'libmp3lame', '-b:a', (j.mix.level ?? 0) < -14 ? '96k' : '112k', f); fs.unlinkSync(raw); info[j.name] = { dur: +(y.L.length / D.SR).toFixed(3), hit: +hit.toFixed(3), kb: Math.round(fs.statSync(f).size / 1024) }; next[j.name] = { key: j.key, gain: over, from: 0, mix: true, info: info[j.name] }; return; }
  const wav = path.join(tmp, j.name + '.wav'), cut = j.cut ? `atrim=${j.cut[0]}:${j.cut[1]},asetpts=N/SR/TB,` : '', chain = `${cut}${j.fx ?? 'anull'}`; await ff('-i', j.src, ...(chain.includes(';') ? ['-filter_complex', `[0:a]${chain}[o]`, '-map', '[o]'] : ['-af', chain]), '-ar', '44100', '-c:a', 'pcm_f32le', wav);
  let s = await samples(wav), e = env(s, .005); const max = Math.max(...e), first = e.findIndex(x => x > max * .02), last = e.length - 1 - [...e].reverse().findIndex(x => x > max * .006); const from = j.loop ? 0 : Math.max(0, first * .005 - .01), to = j.loop ? s.length / R : Math.min(s.length / R, last * .005 + .06), dur = to - from;
  // the moment that has to meet the picture: the first time the sound is half as loud as it ever gets. later, and it is heard before it is seen
  const hit = j.hit ?? (j.loop || j.voice ? 0 : Math.max(0, e.findIndex(x => x > max * .5) * .005 - from)), [l, peak] = await loud(wav), /* a very short sound measures quieter than it is: never push its peak more than 5 dB into the limiter */ gain = Math.min(j.level - l, 36, 3.5 - peak), fade = j.loop ? 0 : j.fade ?? Math.min(.35, dur * .2);
  // a loop is folded over itself, so its end runs into its beginning whatever the generator did
  const X = .8, tail = j.loop ? `asplit[a][b];[a]atrim=0:${dur - X},asetpts=N/SR/TB,afade=t=in:d=${X}:curve=qsin[x];[b]atrim=${dur - X}:${dur},asetpts=N/SR/TB,afade=t=out:d=${X}:curve=qsin[y];[x][y]amix=inputs=2:normalize=0:duration=longest` : `atrim=${from}:${to},asetpts=N/SR/TB,afade=t=in:d=0.004,afade=t=out:st=${Math.max(0, dur - fade)}:d=${fade}`;
  await ff('-i', wav, '-filter_complex', `[0:a]${tail},volume=${gain.toFixed(2)}dB,alimiter=limit=0.84:level=false:attack=2:release=60[o]`, '-map', '[o]', '-ac', j.voice || dur < 1.2 ? '1' : '2', '-c:a', 'libmp3lame', '-b:a', j.voice ? '80k' : dur < 1.2 ? '64k' : j.loop ? '72k' : '112k', path.join(out, j.name + '.mp3'));
  info[j.name] = { dur: +(j.loop ? dur - X : dur).toFixed(3), hit: +hit.toFixed(3), ...(j.loop && { loop: true }), ...(j.voice && { voice: true }), ...(j.vary && { vary: j.vary }), kb: Math.round(fs.statSync(path.join(out, j.name + '.mp3')).size / 1024) }; next[j.name] = { key: j.key, gain, from: from + (j.cut?.[0] ?? 0), info: info[j.name] }; fs.unlinkSync(wav);
});

// ---- are the words really there? The recognizer of Windows listens to every line (offline)
if (!process.argv.includes('--quick')) { const said = jobs.filter(j => j.voice && !next[j.name].heard && /[a-z]{3}/i.test(j.say)), ear = await listen(said.map(j => [j.name, j.src, ...(j.cut ?? [0, 60])]), said.map(j => j.say)); for (const j of said) { const h = ear[j.name]; next[j.name].heard = !h ? 'NOT UNDERSTOOD' : h[1] === words(j.say) ? 'understood ' + h[0] : `HEARD "${h[1]}" ${h[0]}`; } }
fs.mkdirSync(path.dirname(memo), { recursive: true }); fs.writeFileSync(memo, JSON.stringify(next));
const ordered = Object.fromEntries(jobs.map(j => [j.name, info[j.name]])); fs.writeFileSync(path.join(out, 'build.json'), JSON.stringify(ordered, null, 1).replace(/\{\s+("dur[^}]*?)\s+\}/g, (_, x) => `{ ${x.replace(/\s*\n\s*/g, ' ')} }`) + '\n');
for (const f of fs.readdirSync(out)) if (f.endsWith('.mp3') && !info[f.slice(0, -4)]) fs.unlinkSync(path.join(out, f));
for (const j of jobs) console.log(j.name.padEnd(14), `${info[j.name].dur.toFixed(2)} s`.padStart(7), `hit ${info[j.name].hit.toFixed(2)}`, `${next[j.name].gain >= 0 ? '+' : ''}${next[j.name].gain.toFixed(1)} dB`.padStart(9), `${info[j.name].kb} KB`.padStart(6), ` from ${next[j.name].from.toFixed(2)}`, j.mix ? '  mix, the first number is how far the limiter had to push' : j.voice ? `  "${j.say}"  ${next[j.name].heard ?? ''}` : '');
console.log(`${Object.values(info).reduce((x, y) => x + y.kb, 0)} KB in ${jobs.length} files`);

if (look) { // for whoever cannot listen: waveform above spectrum, one tile per sound
  const { default: sharp } = await import('sharp'), W = 300, H = 170, C = 6, tiles = []; await pool(jobs.map((j, i) => [j, i]), async ([j, i]) => { const f = path.join(out, j.name + '.mp3'), p = path.join(tmp, j.name + '.png'), T = info[j.name].dur; await ff('-i', f, '-filter_complex', `[0:a]aformat=channel_layouts=mono,asplit[a][b];[a]showwavespic=s=${W}x60:colors=#ffd27a:scale=sqrt[w];[b]showspectrumpic=s=${W}x90:legend=0:color=magma:scale=log:fscale=log:start=40:stop=16000[s];[w][s]vstack`, '-frames:v', '1', p); const x = info[j.name].hit / T * W, svg = `<svg width="${W}" height="${H}"><rect x="${x}" y="20" width="1.5" height="150" fill="#5ff"/><text x="4" y="14" font-family="Arial" font-size="13" fill="#fff">${j.name} ${T.toFixed(2)} s</text></svg>`; tiles.push({ input: await sharp({ create: { width: W, height: H, channels: 3, background: '#111' } }).composite([{ input: p, left: 0, top: 20 }, { input: Buffer.from(svg), left: 0, top: 0 }]).png().toBuffer(), left: i % C * (W + 6), top: Math.floor(i / C) * (H + 6) }); });
  fs.mkdirSync(path.join(ROOT, '.shots/a'), { recursive: true }); await sharp({ create: { width: C * (W + 6), height: Math.ceil(jobs.length / C) * (H + 6), channels: 3, background: '#333' } }).composite(tiles).jpeg({ quality: 88 }).toFile(path.join(ROOT, `.shots/a/${id}.jpg`));
}
fs.rmSync(tmp, { recursive: true, force: true });
