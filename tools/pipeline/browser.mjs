/** Opens the capture page in an installed Chrome or Edge with the GPU on. Shared by portraits.mjs and shots.mjs. */
import { chromium } from 'playwright-core';
export async function openCapture(id, { width = 1280, height = 800, dpr = 1, query = '', base = process.env.SITE || 'http://localhost:5180' } = {}) {
  let browser; for (const channel of ['chrome', 'msedge']) { try { browser = await chromium.launch({ channel, headless: true, args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--force-color-profile=srgb'] }); break; } catch (e) { if (channel === 'msedge') throw new Error('Chrome or Edge is needed for captures: ' + e.message); } }
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: dpr }), logs = []; page.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(`${m.type()}: ${m.text().slice(0, 900)}`); }); page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  try { await page.goto(`${base}/capture/${id}?${query}`); } catch { await browser.close(); throw new Error(`${base} is not running. Start it with: npm run dev`); }
  const ok = await page.waitForFunction(() => window.__ready || window.__error || (window.__error = document.querySelector('.notice')?.textContent), null, { timeout: 25000 }).catch(() => null); const err = ok ? await page.evaluate(() => window.__error) : 'Viewer not ready after 25 s, last step: ' + await page.evaluate(() => window.__step); if (err) { await browser.close(); throw new Error(err + '\n' + logs.join('\n')); }
  return { browser, page, logs, backend: await page.evaluate(() => window.__ready) };
}
