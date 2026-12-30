/*
 * Contact sheet of exact frames from the real viewer, for checking animation and VFX.
 *   node tools/pipeline/shots.mjs vorhelion ability1@0.4,0.9,1.2,1.35,1.8 [--out .shots/x.jpg] [--az 30 --el 5 --dist 12 --y 2] [--stage moonwake] [--cols 3] [--w 720 --h 540] [--ability] [--novfx] [--webgl]
 *   Several clips: idle@1 attack@0.5,0.62
 */
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp'; import { openCapture } from './browser.mjs';
const a = process.argv.slice(2), id = a.shift(), opt = {}, clips = []; for (let i = 0; i < a.length; i++) { if (a[i].startsWith('--')) { const k = a[i].slice(2); if (a[i + 1] && !a[i + 1].startsWith('--') && !a[i + 1].includes('@')) opt[k] = a[++i]; else opt[k] = true; } else clips.push(a[i]); }
const w = +(opt.w || 640), h = +(opt.h || 480), frames = clips.flatMap(c => { const [n, t] = c.split('@'); return (t || '0').split(',').map(x => ({ clip: n, t: +x })); }), views = opt.views ? opt.views.split(',').map(Number) : [null];
const { browser, page, logs, backend } = await openCapture(id, { width: w, height: h, query: [opt.webgl && 'webgl', opt.q && 'q=' + opt.q, opt.stage && 'stage=' + opt.stage].filter(Boolean).join('&') });
const tiles = []; for (const f of frames) for (const az of views) {
  const s = { ...f, ability: !!opt.ability, vfx: !opt.novfx }; if (opt.view) Object.assign(s, await page.evaluate(v => window.__viewer.views()[v], opt.view)); for (const k of ['az', 'el', 'dist', 'y', 'x', 'fov']) if (opt[k] !== undefined) s[k] = +opt[k]; if (az !== null) s.az = az;
  await page.evaluate(s => window.__shot(s), s); const b = await page.screenshot({ type: 'png' }); const label = Buffer.from(`<svg width="${w}" height="26"><text x="8" y="19" font-family="Arial" font-size="15" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${f.clip} ${f.t}${az !== null ? ' az' + az : ''}</text></svg>`); tiles.push(await sharp(b).composite([{ input: label, top: 0, left: 0 }]).toBuffer());
}
await browser.close(); const cols = +(opt.cols || Math.min(3, tiles.length)), rows = Math.ceil(tiles.length / cols), out = path.resolve(opt.out || `.shots/${id}.jpg`); fs.mkdirSync(path.dirname(out), { recursive: true });
await sharp({ create: { width: cols * w, height: rows * h, channels: 3, background: '#000' } }).composite(tiles.map((input, i) => ({ input, left: (i % cols) * w, top: Math.floor(i / cols) * h }))).jpeg({ quality: 90 }).toFile(out);
console.log(`${out} (${backend}, ${tiles.length} frames)`); [...new Set(logs)].slice(0, 12).forEach(l => console.log(l));
