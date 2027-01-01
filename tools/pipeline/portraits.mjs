/*
 * Renders the library card and spotlight banner for an asset with the real viewer, lighting and effects.
 *   npm run asset:portrait -- <id>        (needs `npm run dev` running)
 * Framing comes from "portrait" and "banner" in asset.json: { clip, t, az, el, dist, y, x, z, fov, stage }
 */
import path from 'node:path'; import sharp from 'sharp'; import { findAsset, kb } from './lib.mjs'; import { openCapture } from './browser.mjs';
const id = process.argv[2]; if (!id) { console.error('usage: npm run asset:portrait -- <id>'); process.exit(1); } const { dir, meta } = findAsset(id);
const shoot = async (name, w, h, dpr, out, q) => { const { browser, page } = await openCapture(id, { width: w, height: h, dpr, query: 'q=high' }); const base = await page.evaluate(() => window.__viewer.views()); await page.evaluate(s => window.__shot(s), { ...base[name === 'portrait' ? 'close' : 'full'], ...(meta[name] ?? {}) }); const b = await page.screenshot({ type: 'png' }); await browser.close(); const i = await sharp(b).resize(out).webp({ quality: q, effort: 6 }).toFile(path.join(dir, name + '.webp')); console.log(`${name}.webp ${i.width}x${i.height} ${kb(i.size)}`); };
await Promise.all([shoot('portrait', 480, 640, 1.5, 480, 84), shoot('banner', 1440, 900, 1.5, 1920, 80)]);
