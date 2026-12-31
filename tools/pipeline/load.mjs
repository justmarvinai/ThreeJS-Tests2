/* The site's real share of the graphics card, from Windows' own counters. Dev server must be running, nothing else heavy.
   node tools/pipeline/load.mjs [id[@clip] ...]   default: vorhelion ottilie@ability1   about 10 s each */
import { chromium } from 'playwright-core'; import { execFile } from 'node:child_process'; import { promisify } from 'node:util';
const run = promisify(execFile), b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-webgpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
const cdp = await b.newBrowserCDPSession(), pid = (await cdp.send('SystemInfo.getProcessInfo')).processInfo.find(p => p.type === 'GPU').id;
const ctx = await b.newContext({ viewport: { width: 3440, height: 1300 } }), page = await ctx.newPage(), W = ms => new Promise(r => setTimeout(r, ms));
const list = process.argv.length > 2 ? process.argv.slice(2) : ['vorhelion', 'ottilie@ability1'], base = process.env.SITE || 'http://localhost:5180';
for (const item of list) {
  const [id, clip = 'idle'] = item.split('@');
  await page.goto(base + '/champions/' + id); await page.waitForSelector('.asset.ready'); await page.waitForFunction(() => !document.querySelector('.who .switch') || window.__viewer.state.twin); await W(2200);
  await page.evaluate(c => { const v = window.__viewer; v.set({ loop: true }); v.trigger(c); const o = v.draw.bind(v); window.__n = 0; v.draw = () => { window.__n++; o(); }; window.__t = performance.now(); }, clip);
  let on = true; const poke = (async () => { let k = 0; while (on) { await page.mouse.move(1500 + (k++ % 2) * 6, 80); await W(700); } })();
  const ps = `$s=Get-Counter '\\GPU Engine(pid_${pid}_*)\\Utilization Percentage' -SampleInterval 1 -MaxSamples 5; ($s | % { ($_.CounterSamples | measure CookedValue -Sum).Sum.ToString([cultureinfo]::InvariantCulture) }) -join ' '`;
  const [c, g] = await Promise.all([run('powershell.exe', ['-NoProfile', '-Command', ps]), W(3500).then(() => run('nvidia-smi', ['--query-gpu=clocks.gr,power.draw,utilization.gpu', '--format=csv,noheader']))]);
  const fps = await page.evaluate(() => window.__n / (performance.now() - window.__t) * 1000), mem = await page.evaluate(() => window.__viewer.renderer.info.memory.textures); on = false; await poke;
  const v = c.stdout.trim().split(' ').map(Number); console.log(id.padEnd(10), clip.padEnd(9), 'share', (v.reduce((a, x) => a + x, 0) / v.length).toFixed(1) + '%', '[' + v.map(x => x.toFixed(0)).join(' ') + ']', 'fps', fps.toFixed(0), 'card', g.stdout.trim(), 'textures', mem);
}
await b.close();
