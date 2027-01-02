/*
 * Scans /library, validates every asset and writes the static data the site reads to /public/library.
 * Adding an asset never touches site code: drop a folder with asset.json + <id>.glb (and optionally vfx.json) into its category.
 *   node tools/pipeline/build-library.mjs           build
 *   node tools/pipeline/build-library.mjs --check   validate only
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { ROOT, LIB, readJSON, findAssets, kb } from './lib.mjs';

const REQUIRED = ['name', 'rarity', 'style', 'tagline', 'added'];
const VFX_TYPES = ['burst', 'stream', 'implode', 'trail', 'ring', 'sigil', 'cracks', 'pillars', 'beam', 'orb', 'spikes', 'flash', 'world', 'shake', 'camera', 'time', 'emissive', 'garden', 'sea', 'swarm', 'doors', 'moon', 'ghost', 'shaft', 'dome', 'lines', 'ribbon', 'seal', 'warp', 'ink', 'sun', 'blades', 'loops', 'scar', 'orbit', 'constellation', 'rift', 'night', 'breath', 'starfall', 'legion', 'volley', 'banner', 'bolt', 'rain', 'twister', 'thunderhead', 'rainbow', 'anchor', 'chain', 'uplift', 'clump', 'fleet', 'dent', 'stroke', 'blot', 'letters', 'page', 'popup', 'dice', 'cards', 'coins', 'roulette', 'road', 'traffic', 'lane', 'tollgate', 'signs', 'mirror', 'ray', 'splinters', 'pane', 'quilt', 'pillow', 'beast', 'mobile', 'wail', 'slash', 'crown', 'bulwark', 'spirit', 'serpent'];
const hash = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 10);

/** Bone names from the GLB header, so VFX that point at a missing bone fail at build time, not on screen */
function glbNodes(file) { const b = fs.readFileSync(file), n = b.readUInt32LE(12); return new Set((JSON.parse(b.subarray(20, 20 + n).toString()).nodes || []).map(x => x.name)); }

export function buildLibrary({ check = false, quiet = false } = {}) {
  const tax = readJSON(path.join(LIB, 'taxonomy.json')), errors = [], warnings = [], assets = [], drafts = [], odd = []; const out = path.join(ROOT, 'public/library'); let total = 0;
  const stages = fs.readdirSync(path.join(LIB, 'stages')).filter(f => f.endsWith('.json')).map(f => ({ id: f.slice(0, -5), ...readJSON(path.join(LIB, 'stages', f)) })).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  const files = []; const emit = (rel, buf) => { files.push([rel, buf]); total += buf.length; return '/library/' + rel; };
  const emitFile = (id, src) => { const b = fs.readFileSync(src), e = path.extname(src); return emit(`${id}/${path.basename(src, e)}.${hash(b)}${e}`, b); };

  /** Voice and sounds of a champion (audio.json, made by build-audio.mjs), only for rarities that have `audio` in the taxonomy. Repeats are written out here, so the player knows single events only */
  const sounds = ({ dir, W, E, clips, due, label }) => {
    const f = path.join(dir, 'audio.json'); if (!fs.existsSync(f)) { if (due) W(`no audio.json: a ${label.toLowerCase()} champion has a voice and sounds (docs/PIPELINE.md, Audio)`); return; } if (!due) return E(`has audio.json, but ${label.toLowerCase()} champions stay silent (only rarities with "audio" in library/taxonomy.json)`);
    const d = readJSON(f), out = {}, used = new Set([d.quote]), lens = Object.fromEntries(clips.map(c => [c.name, c.duration])), take = (at, own) => { const b = path.join(at, 'audio/build.json'); if (!fs.existsSync(b)) return E('audio was never built (npm run asset:audio -- <id>)'); const l = readJSON(b); const quiet = Object.values(out).some(x => x.loop); /* a second form without a quiet sound of its own keeps that of the first */ for (const n in l) if (own || !out[n] && !(l[n].loop && quiet) && !l[n].voice) out[n] = { ...l[n], file: path.join(at, 'audio', n + '.mp3'), own }; };
    take(dir, true); if (d.shares) take(path.join(LIB, 'champions', d.shares), false); for (const n of [...Object.keys(d.lines ?? {}).map(x => 'v_' + x), ...Object.keys(d.sounds ?? {}), ...Object.keys(d.mixes ?? {})]) if (!out[n]) E(`sound "${n}" is not built yet (npm run asset:audio -- <id>)`); if (d.quote && !out[d.quote]) E(`the quote is spoken by "${d.quote}", which does not exist`);
    const events = {}; for (const c in d.clips ?? {}) { if (!lens[c]) { E(`sounds for unknown clip "${c}"`); continue; } events[c] = d.clips[c].flatMap(({ n = 1, gap = 0, rates, ...e }) => { if (!out[e.play]) E(`${c}: unknown sound "${e.play}"`); used.add(e.play); return Array.from({ length: n }, (_, i) => ({ ...e, t: +(e.t + i * gap).toFixed(3), ...(rates && { rate: rates[i % rates.length] }) })); }).sort((a, b) => a.t - b.t); /* five champions fight side by side: if they talked while they act, they would all talk at once */ for (const e of events[c]) if (out[e.play]?.voice && !['hit', 'death', 'victory'].includes(c)) E(`${c}: nobody speaks while they act, "${e.play}" may only be heard in hit, death, victory and as the greeting`); for (const e of events[c]) if (e.t < 0 || e.t > lens[c]) E(`${c}: "${e.play}" at ${e.t} s, but the clip lasts ${lens[c]} s`); }
    for (const c in lens) if (c !== 'idle' && !events[c]?.length) W(`clip "${c}" makes no sound`); for (const n in out) if (out[n].own && !out[n].loop && !used.has(n)) W(`sound "${n}" is never played`); const size = Object.values(out).filter(x => x.own).reduce((s, x) => s + x.kb, 0); if (size > 1024) W(`${size} KB of sound, budget is 1 MB`);
    return { emit: id => ({ files: Object.fromEntries(Object.entries(out).filter(([n, x]) => x.loop || used.has(n)).map(([n, { file, own, kb, ...x }]) => [n, { url: emitFile(own ? id : d.shares, file), ...x }])), clips: events, quote: d.quote }) };
  };
  const bank = path.join(LIB, '_site-audio'), page = fs.existsSync(path.join(bank, 'audio/build.json')) ? { emit: id => ({ files: Object.fromEntries(Object.entries(readJSON(path.join(bank, 'audio/build.json'))).map(([n, { kb, ...x }]) => [n, { url: emitFile(id, path.join(bank, 'audio', n + '.mp3')), ...x }])), clips: {} }) } : null;
  { const f = path.join(LIB, 'audio-credits.json'); if (fs.existsSync(f)) { const l = readJSON(f), sum = l.spent.reduce((s, x) => s + x.credits, 0); if (sum > l.cap) errors.push(`${sum} audio credits are booked, the cap of the whole project is ${l.cap}`); else if (sum > l.cap * .85) warnings.push(`${sum} of ${l.cap} audio credits are used`); } }

  const all = findAssets(), metaOf = Object.fromEntries(all.map(a => [a.id, a.meta])), formsOf = id => { const main = metaOf[id]?.formOf ?? id, rest = all.filter(a => a.meta.formOf === main); return rest.length ? [main, ...rest.map(a => a.id)].map((x, i) => ({ id: x, label: metaOf[x]?.formLabel ?? (i ? 'Second Form' : 'Base Form') })) : undefined; };
  for (const a of all) {
    const { id, dir, meta, category } = a, E = m => errors.push(`${category}/${id}: ${m}`), W = m => warnings.push(`${category}/${id}: ${m}`);
    for (const k of REQUIRED) if (!meta[k]) E(`asset.json is missing "${k}"`);
    if (meta.rarity && !tax.rarities[meta.rarity]) E(`unknown rarity "${meta.rarity}"`); if (meta.faction && !tax.factions[meta.faction]) E(`unknown faction "${meta.faction}"`);
    if (meta.style && !tax.styles[meta.style]) E(`unknown style "${meta.style}"`); for (const r of meta.roles || []) if (!tax.roles[r]) E(`unknown role "${r}"`);
    if (category === 'champions') { if (!meta.faction) E('champions need a faction'); if (!meta.roles?.length) E('champions need at least one role'); }
    const glb = path.join(dir, id + '.glb'); if (!fs.existsSync(glb)) { // never exported yet = a draft: left out, but it must not hold back everything else
      if (fs.existsSync(path.join(dir, 'build.json'))) E(`${id}.glb is gone although it was exported before (npm run asset:build -- ${id})`); else { drafts.push(id); W(`draft, not on the site yet (npm run asset:build -- ${id})`); } continue; }
    if (!fs.existsSync(path.join(dir, id + '.bbmodel'))) W('no editable .bbmodel next to the GLB');
    const build = fs.existsSync(path.join(dir, 'build.json')) ? readJSON(path.join(dir, 'build.json')) : { stats: {}, clips: [] }; const clips = new Set(build.clips.map(c => c.name)), bones = glbNodes(glb);
    if (category === 'champions') for (const c of ['idle', 'walk', 'run', 'attack', 'hit', 'death', 'victory']) if (!clips.has(c)) W(`missing clip "${c}"`);
    for (const ab of meta.abilities || []) { if (ab.clip && !clips.has(ab.clip)) E(`ability "${ab.name}" uses unknown clip "${ab.clip}"`); if (!ab.clip && ab.kind !== 'Passive') E(`ability "${ab.name}" needs a clip (only passives have none)`); }
    if (category === 'champions' && tax.rarities[meta.rarity]?.abilities) { // how many abilities a rarity gets is a game rule, see library/taxonomy.json
      const r = tax.rarities[meta.rarity], n = k => (meta.abilities || []).filter(k).length, basic = n(x => x.kind === 'Basic'), passive = n(x => x.kind === 'Passive'), change = n(x => x.kind === 'Transform'), active = n(() => true) - basic - passive - change, [lo, hi] = r.abilities;
      if (basic !== 1) W(`needs exactly one basic attack, has ${basic}`); if (active < lo || active > hi) W(`${r.label} champions have ${lo === hi ? lo : lo + ' to ' + hi} abilities besides the basic attack, this one has ${active}`); if (passive !== r.passives) W(`${r.label} champions have ${r.passives} passive(s), this one has ${passive}`);
      if (r.forms > 1) { // both forms are complete champions, and each can change into the other
        const f = formsOf(id); if (f?.length !== r.forms) W(`${r.label} champions have ${r.forms} forms (a second asset folder with "formOf"), this one has ${f?.length ?? 1}`); if (change !== 1) W(`each form of a ${r.label.toLowerCase()} champion needs one ability of the kind Transform, this one has ${change}`); for (const c of ['transform', 'arrive']) if (!clips.has(c)) W(`missing clip "${c}"`);
      }
    }
    if (meta.formOf) { const m = metaOf[meta.formOf]; if (!m) E(`formOf points at "${meta.formOf}", which does not exist`); else for (const k of ['rarity', 'faction', 'added']) if (m[k] !== meta[k]) E(`${k} differs from ${meta.formOf}: both forms are one champion`); }
    if (category === 'champions' && meta.design?.body === 'creature') odd.push(id);
    const lim = tax.rarities[meta.rarity]; // size budgets came on 2026-12-30, after most of the first pool: older champions are exempt
    if (category === 'champions' && lim?.cubes && meta.added > '2026-12-30' && build.stats.cubes) { if (build.stats.cubes > lim.cubes[1]) W(`${build.stats.cubes} cubes, a ${lim.label.toLowerCase()} should stay under ${lim.cubes[1]}: take something away`); if (lim.maxHeight && build.stats.height > lim.maxHeight) W(`${build.stats.height} m tall, a ${lim.label.toLowerCase()} should stay under ${lim.maxHeight} m`); }
    let vfx = null; const vf = path.join(dir, 'vfx.json');
    if (fs.existsSync(vf)) { vfx = readJSON(vf); const chk = (e, w) => { if (!VFX_TYPES.includes(e.type)) E(`vfx ${w}: unknown type "${e.type}"`); for (const k of ['bone', 'to', 'from', 'end']) if (typeof e[k] === 'string' && !(k === 'to' && e.type === 'emissive') && !bones.has(e[k])) E(`vfx ${w}: no bone "${e[k]}"`); }; (vfx.always || []).forEach((e, i) => chk(e, `always[${i}]`)); for (const c in vfx.clips || {}) { if (!clips.has(c)) E(`vfx for unknown clip "${c}"`); vfx.clips[c].forEach((e, i) => chk(e, `${c}[${i}]`)); } }
    const audio = sounds({ dir, W, E, clips: build.clips, due: tax.rarities[meta.rarity]?.audio, label: tax.rarities[meta.rarity]?.label });
    const size = fs.statSync(glb).size; if (size > 2.5 * 1024 * 1024) W(`GLB is ${kb(size)}, budget is 2.5 MB`);
    if (check) continue;
    const img = n => { const f = path.join(dir, n + '.webp'); return fs.existsSync(f) ? emitFile(id, f) : null; }; const portrait = img('portrait'), banner = img('banner'); if (!portrait) W(`no portrait.webp (npm run asset:portrait -- ${id})`);
    const detail = Buffer.from(JSON.stringify({ id, category, ...meta, model: emitFile(id, glb), portrait, banner, vfx, audio: audio?.emit(id), clips: build.clips, buildStats: build.stats, forms: formsOf(id) }));
    assets.push({ id, category, name: meta.name, title: meta.title, faction: meta.faction, rarity: meta.rarity, roles: meta.roles || [], style: meta.style, tagline: meta.tagline, tags: meta.tags || [], added: meta.added, portrait, banner, formOf: meta.formOf, forms: formsOf(id), detail: emit(`${id}/detail.${hash(detail)}.json`, detail) });
  }
  if (odd.length > (tax.maxCreatures ?? 2)) warnings.push(`${odd.length} champions are not humanoid (${odd.join(', ')}), at most ${tax.maxCreatures ?? 2} should be`);
  if (warnings.length && !quiet) warnings.forEach(w => console.warn('  ! ' + w));
  if (errors.length) { errors.forEach(e => console.error('  x ' + e)); throw new Error(`Library has ${errors.length} error(s)`); }
  if (check) { console.log(`Library OK: ${findAssets().length - drafts.length} asset(s)${drafts.length ? `, ${drafts.length} draft(s)` : ''}`); return; }
  const kit = path.join(LIB, 'environments/_stage-kit/stage-kit.glb'); const index = { taxonomy: tax, assets: assets.sort((a, b) => (tax.rarities[b.rarity].rank - tax.rarities[a.rarity].rank) || b.added.localeCompare(a.added)), stages, kit: emitFile('_stage-kit', kit), sounds: page?.emit('_site-audio') };
  files.push(['index.json', Buffer.from(JSON.stringify(index))]);
  // write only what changed, then drop stale hashed files
  const keep = new Set(files.map(f => path.join(out, f[0]))); for (const [rel, buf] of files) { const f = path.join(out, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); if (rel === 'index.json' || !fs.existsSync(f)) fs.writeFileSync(f, buf); }
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const f = path.join(d, e.name); if (e.isDirectory()) { walk(f); if (!fs.readdirSync(f).length) fs.rmdirSync(f); } else if (!keep.has(f)) fs.unlinkSync(f); }); walk(out);
  if (!quiet) console.log(`Library: ${assets.length} asset(s), ${stages.length} stages, ${kb(total)} total`);
  if (total > 80 * 1024 * 1024) console.warn(`  ! ${kb(total)} of library files. Vercel Hobby CLI uploads stop at 100 MB: deploy through Git, or move GLBs to Vercel Blob / R2.`);
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { try { buildLibrary({ check: process.argv.includes('--check') }); } catch (e) { console.error(e.message); process.exit(1); } }
