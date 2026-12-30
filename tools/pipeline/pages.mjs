/* Screenshots of the site itself. node tools/pipeline/pages.mjs <outPrefix> <path>[@WxH][:js] ... */
import { chromium } from 'playwright-core'; const [out, ...list] = process.argv.slice(2), base = process.env.SITE || 'http://localhost:5180';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-webgpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
await Promise.all(list.map(async (item, i) => {
  const m = item.match(/^([^@:]+)(?:@(\d+)x(\d+))?(?::([\s\S]+))?$/), [, p, w = 1440, h = 900, js] = m, ctx = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: +w < 900, isMobile: +w < 900, deviceScaleFactor: 1 }), page = await ctx.newPage(); const logs = []; page.on('console', c => ['error', 'warning'].includes(c.type()) && !/powerPreference/.test(c.text()) && logs.push(c.text().slice(0, 400))); page.on('pageerror', e => logs.push('PAGE ' + e.message)); page.on('response', r => r.status() >= 400 && logs.push(r.status() + ' ' + r.url()));
  const t0 = Date.now(); await page.goto(base + p); await page.waitForSelector('.lib, .asset.ready, .notice', { timeout: 30000 }).catch(() => logs.push('not ready after 30 s')); const t = Date.now() - t0; await page.waitForTimeout(/^\/(\?|$)/.test(p) ? 900 : 2200); if (js) { const r = await page.evaluate(js); if (r !== undefined && r !== null) console.log(i, JSON.stringify(r)); await page.waitForTimeout(700); }
  await page.screenshot({ path: `${out}${i}.png` }); console.log(`${out}${i}.png ${p} ready in ${t} ms`, logs.join(' | ')); await ctx.close();
})); await b.close();
