import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const LIB = path.join(ROOT, 'library');
export const readJSON = f => JSON.parse(fs.readFileSync(f, 'utf8'));
export const writeJSON = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 2) + '\n');
/** Every folder in /library/<category>/<id> that holds an asset.json */
export function findAssets() {
  const tax = readJSON(path.join(LIB, 'taxonomy.json')); const out = [];
  for (const cat of Object.keys(tax.categories)) {
    const dir = path.join(LIB, cat); if (!fs.existsSync(dir)) continue;
    for (const id of fs.readdirSync(dir)) { const f = path.join(dir, id, 'asset.json'); if (!id.startsWith('_') && fs.existsSync(f)) out.push({ id, category: cat, dir: path.join(dir, id), meta: readJSON(f) }); }
  }
  return out;
}
export const findAsset = id => { const a = findAssets().find(a => a.id === id); if (!a) { console.error(`No asset "${id}". Known: ${findAssets().map(a => a.id).join(', ') || '(none)'}`); process.exit(1); } return a; };
export const kb = n => (n / 1024).toFixed(0) + ' KB';
