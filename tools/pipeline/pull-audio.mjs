/*
 * Saves finished ElevenLabs generations as source files of the champions.
 *   node tools/pipeline/pull-audio.mjs <result.json> [<result.json> ...]
 * A result is the answer of creative_get_flow_run_status. Every generation goes where an audio.json asks for exactly this text (`say` of a line, `prompt` of a sound), whichever champion that is.
 * Some finished generations have no link in that answer: ask creative_get_generations for them and give its answer as a second file.
 * audio/source/index.json remembers which generation a file is, so running it again only fetches what is new.
 * Prints what each champion really cost: correct the booking with `credits.mjs fix`. The originals in audio/source/ cost credits: they are kept in Git and never deleted.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { LIB, findAssets, readJSON } from './lib.mjs';
const homes = [...findAssets(), { id: 'site', dir: path.join(LIB, '_site-audio') }, { id: 'kit', dir: path.join(LIB, '_sound-kit') }].filter(a => fs.existsSync(path.join(a.dir, 'audio.json'))), where = new Map();
for (const a of homes) { const d = readJSON(path.join(a.dir, 'audio.json')); for (const n in d.lines ?? {}) where.set(d.lines[n].say, { a, name: 'v_' + n, kind: 'voice' }); for (const k of ['sounds', 'sources']) for (const n in d[k] ?? {}) if (d[k][n].prompt) where.set(d[k][n].prompt, { a, name: n, kind: k }); }
const read = process.argv.slice(2).map(f => { const r = JSON.parse(fs.readFileSync(f, 'utf8')); return Array.isArray(r) ? JSON.parse(r[0].text) : r; }), link = Object.fromEntries(read.flatMap(r => [...(r.media ?? []).map(m => [m.generation_id, m.master_url ?? m.url]), ...(r.generation_links ?? []).map(m => [m.generation_id, m.download_url]), ...r.generations.filter(g => g.full_res_url).map(g => [g.generation_id, g.full_res_url])]));
const all = read.flatMap(r => { return r.generations.filter(g => g.prompt).map(g => ({ ...g, url: g.content_url ?? link[g.id] })); }), cost = {}, lists = {}; let saved = 0; if (!all.length) { console.error('usage: pull-audio.mjs <result.json>...'); process.exit(1); }
const save = async g => { const w = where.get(g.prompt); if (!w) return console.log('nobody asks for: ' + g.prompt); if (!g.url) return g.status === 'completed' && console.log(`${w.a.id} ${w.name}: finished, but no link yet`); const c = cost[`${w.a.id} ${w.kind}`] ??= { n: 0, credits: 0 }; c.n++; c.credits += g.price?.credits ?? 0;
  const u = new URL(g.url), dir = path.join(w.a.dir, 'audio/source'), f = path.join(dir, w.name + '.mp3'); if (!u.hostname.endsWith('elevenlabsusercontent.com')) throw new Error('unexpected host ' + u.hostname);
  const list = lists[dir] ??= fs.existsSync(path.join(dir, 'index.json')) ? readJSON(path.join(dir, 'index.json')) : {}; if (list[w.name]?.generation === g.id && fs.existsSync(f)) return; const q = await fetch(u); if (!q.ok) throw new Error(`${w.a.id} ${w.name} ${q.status}`); const b = Buffer.from(await q.arrayBuffer()); fs.mkdirSync(dir, { recursive: true }); if (fs.existsSync(f)) fs.renameSync(f, path.join(dir, `${w.name}.old-${Date.now()}.mp3`));
  /* sounds arrive as WAV: kept as 256 kbit MP3, a fifth of the size */ if (b.toString('latin1', 0, 4) === 'RIFF') execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', '256k', f], { input: b }); else fs.writeFileSync(f, b); list[w.name] = { generation: g.id, model: g.model_id, seconds: g.duration_secs, credits: Math.round((g.price?.credits ?? 0) * 100) / 100 }; saved++; };
for (let i = 0; i < all.length; i += 8) await Promise.all(all.slice(i, i + 8).map(save));
for (const d in lists) if (Object.keys(lists[d]).length) fs.writeFileSync(path.join(d, 'index.json'), JSON.stringify(Object.fromEntries(Object.entries(lists[d]).sort()), null, 1).replace(/\{\s+("generation[^}]*?)\s+\}/g, (_, x) => `{ ${x.replace(/\s*\n\s*/g, ' ')} }`) + '\n'); console.log(saved + ' new files');
for (const k in cost) console.log(k.padEnd(26), `${cost[k].n} files`, `${Math.round(cost[k].credits * 100) / 100} credits`);
for (const a of homes) { const d = readJSON(path.join(a.dir, 'audio.json')), s = path.join(a.dir, 'audio/source'), miss = [...Object.keys(d.lines ?? {}).filter(n => !d.lines[n].source).map(n => 'v_' + n), ...Object.keys(d.sounds ?? {}).filter(n => !d.sounds[n].source), ...Object.keys(d.sources ?? {})].filter(n => !fs.existsSync(path.join(s, n + '.mp3'))); if (miss.length) console.log(`${a.id} still waits for: ${miss.join(' ')}`); }
