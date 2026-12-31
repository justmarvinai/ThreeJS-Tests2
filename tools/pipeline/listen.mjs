/*
 * Plays the clips of a champion on the real page (muted speakers), records what comes out, and compares it with the plan and the picture.
 *   node tools/pipeline/listen.mjs <id> [<clip>,<clip>]     needs the dev server and ffmpeg. About a minute, clips take as long as they take
 * Prints for every clip: planned and heard sounds, the loudest peak, and what missed its moment by more than 60 ms.
 * Draws .shots/a/heard-<id>.jpg: what was heard, with a line at every moment of the plan. Loud should begin at a line, not before it.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { ROOT, findAssets, readJSON } from './lib.mjs';
const [id, only] = process.argv.slice(2), a = findAssets().find(x => x.id === id); if (!a) { console.error('usage: node tools/pipeline/listen.mjs <id> [clips]'); process.exit(1); }
const LOOP = ['idle', 'walk', 'run'], out = path.join(ROOT, '.shots/a'), file = path.join(out, `heard-${id}`), log = []; fs.mkdirSync(out, { recursive: true });
// the change of form comes last: after it somebody else stands there
const clips = only?.split(',') ?? readJSON(path.join(a.dir, 'build.json')).clips.map(c => c.name).filter(c => c !== 'idle').sort((x, y) => (x === 'transform') - (y === 'transform'));
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-webgpu', '--mute-audio'] }), p = await b.newPage({ viewport: { width: 960, height: 540 } });
p.on('console', m => ['error', 'warning'].includes(m.type()) && !/powerPreference/.test(m.text()) && log.push(m.text().slice(0, 200))); p.on('pageerror', e => log.push('PAGE ' + e.message));
await p.goto(`http://localhost:5180/${a.category ?? 'champions'}/${id}?q=low`); await p.waitForFunction(() => window.__viewer?.state.ready, null, { timeout: 60000 }); if (!await p.evaluate(() => __viewer.sound.bank)) { console.error(`${id} has no audio`); await b.close(); process.exit(1); }
await p.mouse.click(480, 20); await p.waitForFunction(() => { const s = __viewer.sound; return s.out?.context.state === 'running' && Object.values(s.bank.data.files).every(f => s.ready.has(f.url)); }, null, { timeout: 30000 }); await p.waitForTimeout(300);
const plan = await p.evaluate(() => __viewer.sound.bank.data);
await p.evaluate(() => { const s = __viewer.sound, d = s.out.context.createMediaStreamDestination(); s.end.connect(d); const r = new MediaRecorder(d.stream, { audioBitsPerSecond: 256000 }), parts = []; r.ondataavailable = e => parts.push(e.data); window.__rec = { r, parts, now: () => (performance.now() - window.__rec.t0) / 1000 }; return new Promise(k => { r.onstart = () => { window.__rec.t0 = performance.now(); k(); }; r.start(); }); });
const rep = []; for (const c of clips) rep.push(await p.evaluate(async ([c, loop]) => { const v = __viewer, now = window.__rec.now, n = v.sound.heard.length, a = now(), tl = [], off = v.on('time', e => { if (v.state.clip === c) tl.push([now(), e.t]); }); v.trigger(c); const d = v.model.duration(), hold = c === 'death' || c === 'victory'; await new Promise(r => { const f = () => v.state.clip !== c || now() - a > (loop ? d * 2 : d * 1.7 + 1) || (hold && tl.length && tl.at(-1)[1] >= d - .01) ? r() : setTimeout(f, 30); f(); }); const x = v.sound.out.context; off(); await new Promise(r => setTimeout(r, 300)); return { c, a, d, loop, end: now(), late: x.baseLatency + x.outputLatency, tl, heard: v.sound.heard.slice(n).filter(h => h.clip === c).map(h => ({ ...h, now: h.now - window.__rec.t0 / 1000 })) }; }, [c, LOOP.includes(c)]));
fs.writeFileSync(file + '.webm', Buffer.from(await p.evaluate(async () => { const { r, parts } = window.__rec; await new Promise(k => { r.onstop = k; r.stop(); }); const u = new Uint8Array(await new Blob(parts).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }), 'base64')); await b.close();

const R = 44100, raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', file + '.webm', '-ac', '1', '-ar', String(R), '-f', 'f32le', '-'], { maxBuffer: 1 << 29 }), x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + (raw.length & ~3))), W = 1400, H = 92, per = R * Math.max(...rep.map(c => c.end - c.a)) / W; fs.unlinkSync(file + '.webm'); let svg = '', y = 0, all = 0;
for (const c of rep) {
  /** second of the recording at which the picture showed the moment t: every time it did, for repeating clips. A long frame counts as the picture standing still */
  const shown = t => { const r = []; for (let i = 1; i < c.tl.length; i++) { const [s0, t0] = c.tl[i - 1], [s1, t1] = c.tl[i]; if (t0 < t && t1 >= t) r.push(s1 - (t1 - t)); } return r; }, want = plan.clips[c.c] ?? [], left = [...c.heard], miss = [], bad = [];
  for (const e of want) { const f = plan.files[e.play], at = left.map(h => h.name === e.play ? h.now + (e.hit === false ? 0 : f.hit / h.rate) - h.skip + c.late : NaN), s = shown(e.t); let best = -1, err = Infinity; at.forEach((v, i) => s.forEach(t => { if (Math.abs(v - t) < Math.abs(err)) { err = v - t; best = i; } })); if (best < 0) { if (s.length) miss.push(`${e.play}@${e.t}`); continue; } left.splice(best, 1); if (Math.abs(err) > .06 && !f.voice && !(c.loop && Math.abs(err) > c.d * .4)) bad.push(`${e.play}@${e.t} ${err > 0 ? '+' : ''}${(err * 1000).toFixed(0)} ms`); }
  let peak = 0, d = ''; const from = Math.floor(c.a * R), n = Math.floor((c.end - c.a) * R); for (let i = 0; i < W && i * per < n; i++) { let m = 0; for (let k = 0; k < per; k++) m = Math.max(m, Math.abs(x[from + Math.floor(i * per) + k] ?? 0)); peak = Math.max(peak, m); d += `M${i} ${y + 60 - m * 44}V${y + 60 + m * 30}`; } all = Math.max(all, peak);
  const db = (20 * Math.log10(peak + 1e-9)).toFixed(1), stall = Math.max(0, ...c.tl.slice(1).map((v, i) => v[0] - c.tl[i][0])); let last = {}; svg += `<path d="${d}" stroke="#7fd0c0"/><text x="4" y="${y + 12}" fill="#fff" font-size="12">${c.c}  ${db} dB</text>`; want.forEach((e, i) => shown(e.t).forEach(s => { const X = (s - c.a) * R / per; svg += `<path d="M${X} ${y + 14}V${y + H - 4}" stroke="${plan.files[e.play].voice ? '#fc5' : '#f66'}" opacity=".7"/>`; if (!(X - last[e.play] < 50)) { last[e.play] = X; svg += `<text x="${X + 2}" y="${y + 24 + i % 3 * 9}" fill="#fff" font-size="9">${e.play}</text>`; } })); y += H;
  console.log(`${id} ${c.c}: ${want.length} planned, ${c.heard.length} heard, peak ${db} dB${stall > .12 ? `, the picture stood still for ${(stall * 1000).toFixed(0)} ms` : ''}${miss.length ? ' | MISSING ' + miss.join(' ') : ''}${bad.length ? ' | OFF ' + bad.join(' ') : ''}`);
}
if (all > .98) console.log(`${id}: TOO LOUD, the sound is clipped`); console.log(`${id}: messages ${log.length ? [...new Set(log)].join(' / ') : 'none'}, picture in .shots/a/heard-${id}.jpg`);
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${y}" font-family="Arial"><rect width="100%" height="100%" fill="#14161b"/>${svg}</svg>`)).jpeg({ quality: 82 }).toFile(file + '.jpg'); process.exit(0);
