/*
 * Starts a new asset. Nothing in /src ever needs to change.
 *   npm run asset:new -- <category> <id> "<Name>" [--rarity epic] [--faction ashen-meridian] [--role support] [--style gilded-relic]
 *   npm run asset:new -- champions nerith "Nerith" --rarity epic --role control
 */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, LIB, readJSON, writeJSON } from './lib.mjs';

const args = process.argv.slice(2), opt = {}, pos = []; for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? opt[args[i].slice(2)] = args[++i] : pos.push(args[i]);
const [category, id, name = id && id[0].toUpperCase() + id.slice(1).replace(/-/g, ' ')] = pos, tax = readJSON(path.join(LIB, 'taxonomy.json')), die = m => { console.error(m); process.exit(1); };
const pick = (k, table, fallback) => { const v = opt[k] ?? fallback; if (v !== undefined && !tax[table][v]) die(`Unknown ${k} "${v}". Known: ${Object.keys(tax[table]).join(', ')}. New ones are added in library/taxonomy.json.`); return v; };
if (!category || !id) die('usage: npm run asset:new -- <category> <id> "<Name>" [--rarity ..] [--faction ..] [--role ..] [--style ..]\ncategories: ' + Object.keys(tax.categories).join(', '));
if (!tax.categories[category]) die(`Unknown category "${category}". Known: ${Object.keys(tax.categories).join(', ')}`);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) die('The id must be lower-case words joined by dashes, for example "ember-shrine"');
for (const c of Object.keys(tax.categories)) if (fs.existsSync(path.join(LIB, c, id))) die(`library/${c}/${id} already exists`);

const alive = ['champions', 'monsters', 'bosses'].includes(category), champion = category === 'champions', dir = path.join(LIB, category, id), now = new Date(), today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const meta = {
  name, title: '', rarity: pick('rarity', 'rarities', 'common'), faction: pick('faction', 'factions', champion ? Object.keys(tax.factions)[0] : undefined), roles: opt.role || champion ? [pick('role', 'roles', 'attack')] : [], style: pick('style', 'styles', Object.keys(tax.styles)[0]),
  tagline: 'One line that says who or what this is.', tags: [], added: today, stage: 'last-noon', lore: ['Two or three sentences of story.'],
  ...(champion ? { quote: '', stats: { Health: 15000, Attack: 1000, Defense: 1000, Speed: 100, 'Crit rate': 15, 'Crit damage': 50 }, abilities: [] } : {}),
  render: { emissiveStrength: 2.6 }, design: { palette: [{ name: 'Main', hex: '#5d5667' }], proportions: 'Describe height, build and silhouette.', techniques: ['Describe what makes this model work.'], feedback: [] },
};
fs.mkdirSync(path.join(dir, 'recipe'), { recursive: true }); writeJSON(path.join(dir, 'asset.json'), meta); fs.writeFileSync(path.join(dir, 'vfx.json'), '{\n  "always": [],\n  "clips": {}\n}\n');
const T = path.join(ROOT, 'tools/blockbench/templates'), put = (from, to) => fs.writeFileSync(path.join(dir, 'recipe', to), fs.readFileSync(path.join(T, from), 'utf8').replaceAll('__ID__', id).replaceAll('__NAME__', name));
if (alive) { put('champion.model.js', 'model.js'); put('champion.rig.js', 'rig.js'); put('champion.anims.js', 'anims.js'); } else put('static.model.js', 'model.js');

const rel = `library/${category}/${id}`, abs = dir.replaceAll('\\', '/'), repo = ROOT.replaceAll('\\', '/');
console.log(`Created ${rel}

1. Design it: edit ${rel}/recipe/*.js and asset.json
2. Build it in Blockbench (MCP tool risky_eval):
   window.__fs = require('fs'); window.ASSET_DIR = '${abs}'; (0, eval)(__fs.readFileSync('${repo}/tools/blockbench/build.js', 'utf8')); BUILD_REPORT
3. npm run asset:build -- ${id}
4. npm run asset:portrait -- ${id}     (dev server must be running)
Full guide: docs/PIPELINE.md`);
