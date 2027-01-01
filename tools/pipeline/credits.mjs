/*
 * Ledger for ElevenLabs credits. The user's cap (library/audio-credits.json) holds for the whole project, so nothing is generated that is not booked here first.
 *   node tools/pipeline/credits.mjs                                overview
 *   node tools/pipeline/credits.mjs book vorhelion 210 "12 sounds" book BEFORE generating, with the number from estimate_only. Refuses (exit 1) what does not fit
 *   node tools/pipeline/credits.mjs fix <line> <credits>           correct a booking when the real charge was different
 * "meter" as id is for what the account charged beyond the prices it gave: compare account_get_usage before and after, and book the difference, so the cap stays true.
 * "site" as id is for sounds that belong to the page (the entrance of a rarity). Budgets per champion: `audio` in library/taxonomy.json. Both forms of a Mythic share one budget.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { LIB, readJSON, findAssets } from './lib.mjs';

const FILE = path.join(LIB, 'audio-credits.json'), sum = l => l.reduce((a, x) => a + x.credits, 0);
export function ledger() {
  const book = readJSON(FILE), tax = readJSON(path.join(LIB, 'taxonomy.json')), all = findAssets(), of = Object.fromEntries(all.map(a => [a.id, a.meta])), main = id => of[id]?.formOf ?? id;
  const per = {}; for (const s of book.spent) per[main(s.id)] = (per[main(s.id)] ?? 0) + s.credits;
  return { book, main, per, total: sum(book.spent), left: book.cap - sum(book.spent), budget: id => id === 'site' ? 300 : id === 'meter' ? 1000 : tax.rarities[of[main(id)]?.rarity]?.audio ?? 0 };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [cmd, id, n, what] = process.argv.slice(2), L = ledger(), die = m => { console.error('REFUSED: ' + m); process.exit(1); }, save = () => fs.writeFileSync(FILE, JSON.stringify(L.book, null, 2).replace(/\{\s+"date": (.*),\s+"id": (.*),\s+"credits": (.*),\s+"what": (.*)\s+\}/g, '{ "date": $1, "id": $2, "credits": $3, "what": $4 }') + '\n');
  if (cmd === 'book') {
    const c = Math.ceil(+n), b = L.budget(id), used = L.per[L.main(id)] ?? 0; if (!(c > 0) || !what) die('usage: book <id> <credits> "<what>"'); if (!b) die(`"${id}" gets no audio. Only rarities with an "audio" budget in taxonomy.json do`);
    if (c > L.left) die(`${c} credits, but only ${L.left} of ${L.book.cap} are left for the whole project`); if (used + c > b) die(`${id} would be at ${used + c} of ${b} credits`);
    L.book.spent.push({ date: new Date().toISOString().slice(0, 10), id, credits: c, what }); save(); console.log(`booked ${c} for ${id} (${used + c} of ${b}). Project: ${L.total + c} of ${L.book.cap}, ${L.left - c} left`);
  } else if (cmd === 'fix') { const s = L.book.spent[+id - 1]; if (!s || !(+n >= 0)) die('usage: fix <line> <credits>'); if (+n - s.credits > L.left) die('over the cap'); s.credits = +n; save(); console.log('corrected'); }
  else { L.book.spent.forEach((s, i) => console.log(String(i + 1).padStart(3), s.date, s.id.padEnd(16), String(s.credits).padStart(5), s.what)); for (const k in L.per) console.log(`${k.padEnd(16)} ${L.per[k]} of ${L.budget(k)}`); console.log(`Project: ${L.total} of ${L.book.cap} credits, ${L.left} left`); }
}
