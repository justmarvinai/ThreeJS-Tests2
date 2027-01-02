import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link, useLocation } from 'wouter';
import type { AssetCard, Library, Tax } from '../data/library';
import { point } from '../data/library';
import { Pix, Rank, foilVars } from './Pix';
import './library.css';

type Facet = 'faction' | 'rarity' | 'role' | 'style';
const FACETS: { key: Facet; label: string; tax: 'factions' | 'rarities' | 'roles' | 'styles'; of: (a: AssetCard) => string[] }[] = [
  { key: 'faction', label: 'Faction', tax: 'factions', of: a => (a.faction ? [a.faction] : []) }, { key: 'rarity', label: 'Rarity', tax: 'rarities', of: a => [a.rarity] },
  { key: 'role', label: 'Role', tax: 'roles', of: a => a.roles }, { key: 'style', label: 'Style', tax: 'styles', of: a => [a.style] },
];
type Filters = { category: string; q: string; sort: string } & Record<Facet, string[]>;
const read = (): Filters => { const p = new URLSearchParams(location.search), l = (k: string) => p.get(k)?.split(',').filter(Boolean) ?? []; return { category: p.get('category') ?? '', q: p.get('q') ?? '', sort: p.get('sort') ?? 'rarity', faction: l('faction'), rarity: l('rarity'), role: l('role'), style: l('style') }; };
const write = (f: Filters) => { const p = new URLSearchParams(); if (f.category) p.set('category', f.category); if (f.q) p.set('q', f.q); if (f.sort !== 'rarity') p.set('sort', f.sort); for (const { key } of FACETS) if (f[key].length) p.set(key, f[key].join(',')); const s = p.toString().replace(/%2C/g, ','); history.replaceState(history.state, '', s ? '?' + s : location.pathname); };
const PICK = 'library:selected';

export function LibraryPage({ lib }: { lib: Library }) {
  /* a champion with two forms is one entry: the second form is reached from the first */
  const { taxonomy: tax } = lib, assets = useMemo(() => lib.assets.filter(a => !a.formOf), [lib]), forms = (a: AssetCard) => (a.forms ?? []).flatMap(x => { const c = lib.assets.find(y => y.id === x.id); return c ? [{ ...c, label: x.label }] : []; }), [face, setFace] = useState(''), [f, setF] = useState(read), [open, setOpen] = useState<Facet | null>(null), [pick, setPick] = useState(() => sessionStorage.getItem(PICK) ?? ''), [, go] = useLocation(), bar = useRef<HTMLDivElement>(null);
  const set = (p: Partial<Filters>) => setF(o => ({ ...o, ...p })); useEffect(() => write(f), [f]); useEffect(() => { document.title = 'Champion Library'; }, []);
  /* once the page has settled, the viewer gets ready behind it. Not for people who save data */ useEffect(() => { if ((navigator as any).connection?.saveData) return; let idle = 0; const w = window as any, go = () => void import('../viewer/shared').then(m => m.wake(lib)).catch(() => {}), t = setTimeout(() => { if (w.requestIdleCallback) idle = w.requestIdleCallback(go, { timeout: 3000 }); else go(); }, 900); return () => { clearTimeout(t); if (idle) w.cancelIdleCallback(idle); }; }, [lib]);
  useEffect(() => { if (!open) return; const h = (e: Event) => { if ((e as KeyboardEvent).key === 'Escape' || (e.type === 'pointerdown' && !bar.current?.contains(e.target as Node))) setOpen(null); }; addEventListener('keydown', h); addEventListener('pointerdown', h); return () => { removeEventListener('keydown', h); removeEventListener('pointerdown', h); }; }, [open]);

  /** Everything that passes all filters except one, so each menu can show what choosing an option would leave */
  const pass = (a: AssetCard, skip?: Facet | 'category') => (skip === 'category' || !f.category || a.category === f.category) && FACETS.every(x => x.key === skip || !f[x.key].length || x.of(a).some(v => f[x.key].includes(v))) && (!f.q || [a.name, a.title, a.tagline, ...a.tags].join(' ').toLowerCase().includes(f.q.toLowerCase()));
  const list = useMemo(() => { const r = (a: AssetCard) => tax.rarities[a.rarity].rank!; return assets.filter(a => pass(a)).sort((a, b) => f.sort === 'name' ? a.name.localeCompare(b.name) : f.sort === 'new' ? b.added.localeCompare(a.added) : r(b) - r(a) || b.added.localeCompare(a.added)); }, [f, assets]); // eslint-disable-line
  const sel = list.find(a => a.id === pick) ?? list[0], active = FACETS.flatMap(x => f[x.key].map(v => ({ x, v }))), clear = () => setF({ category: '', q: '', sort: f.sort, faction: [], rarity: [], role: [], style: [] });
  const choose = (a: AssetCard) => { if (sel?.id === a.id) go(`/${a.category}/${a.id}`); else { setPick(a.id); setFace(''); sessionStorage.setItem(PICK, a.id); } };
  const vars = (a: AssetCard) => ({ '--rarity': tax.rarities[a.rarity].color, '--faction': (a.faction && tax.factions[a.faction]?.color) || tax.rarities[a.rarity].color, ...foilVars(tax.rarities[a.rarity]) }) as CSSProperties;
  const two = sel ? forms(sel) : [], shown = two.find(x => x.id === face) ?? sel;

  return (
    <div className="lib">
      <div className="lib-art" aria-hidden>{shown?.banner && <img key={shown.id} src={shown.banner} alt="" />}</div>
      <section className="roster">
        <header className="lib-head"><h1><Pix name="sun" size={26} />Champion Library</h1><label className="search step"><Pix name="search" size={16} /><span className="sr">Search by name</span><input type="search" placeholder="Search" value={f.q} onChange={e => set({ q: e.target.value })} /></label></header>
        <nav className="cats" aria-label="Category">
          {[['', { label: 'All' }] as [string, Tax], ...Object.entries(tax.categories)].map(([k, c]) => { const n = assets.filter(a => pass(a, 'category') && (!k || a.category === k)).length; return <button key={k} aria-pressed={f.category === k} disabled={!n && f.category !== k} onClick={() => set({ category: k })}>{c.label}<b>{n}</b></button>; })}
        </nav>
        <div className="facets" ref={bar}>
          {FACETS.map(x => (
            <div key={x.key} className="facet"><button aria-expanded={open === x.key} className={f[x.key].length ? 'has' : ''} onClick={() => setOpen(open === x.key ? null : x.key)}>{x.label}{f[x.key].length > 0 && <b>{f[x.key].length}</b>}</button>
              {open === x.key && <div className="menu step"><div className="menu-in step">{Object.entries(tax[x.tax]).map(([k, t]) => { const n = assets.filter(a => pass(a, x.key) && x.of(a).includes(k)).length, on = f[x.key].includes(k); return <label key={k} className={n || on ? '' : 'none'}><input type="checkbox" checked={on} onChange={() => set({ [x.key]: on ? f[x.key].filter(v => v !== k) : [...f[x.key], k] } as any)} /><i style={{ '--c': t.color ?? 'var(--bone)' } as CSSProperties} />{t.label}<span>{n}</span></label>; })}</div></div>}
            </div>))}
          <label className="sort"><span className="sr">Sort by</span><select value={f.sort} onChange={e => set({ sort: e.target.value })}><option value="rarity">By rarity</option><option value="new">Newest</option><option value="name">By name</option></select></label>
        </div>
        {active.length > 0 && <div className="chips">{active.map(({ x, v }) => <button key={x.key + v} onClick={() => set({ [x.key]: f[x.key].filter(o => o !== v) } as any)}>{tax[x.tax][v]?.label ?? v}<Pix name="close" size={9} /></button>)}<button className="clear" onClick={clear}>Clear all</button></div>}
        {list.length ? (
          <ul className="grid">{list.map(a => { const r = tax.rarities[a.rarity], faces = r.foil ? forms(a) : []; return (
            <li key={a.id} className={r.foil ? 'wide' : ''}><button className={`card r${r.rank}${r.foil ? ' holo' : ''}`} style={vars(a)} aria-pressed={sel?.id === a.id} aria-label={`${a.name}, ${r.label} ${tax.categories[a.category].singular}`} onClick={() => choose(a)} onPointerEnter={() => sel?.id === a.id && point(a, lib)}>
              <span className="frame step"><span className="pic step">{faces.length > 1 ? faces.map((x, i) => x.portrait && <img key={x.id} className={i ? 'second' : 'first'} src={x.portrait} alt="" loading="lazy" />) : a.portrait ? <img src={a.portrait} alt="" loading="lazy" /> : <Pix name="sun" size={48} />}<span className="tag">{r.foil && <b className="foil">{a.name}</b>}<Rank rank={r.rank!} foil={r.foil} />{r.foil && <small>{r.label}</small>}</span></span></span><strong>{a.name}</strong><em>{a.roles.map(x => tax.roles[x].label).join(', ') || tax.categories[a.category].singular}</em>
            </button></li>); })}</ul>
        ) : <div className="empty"><p>Nothing matches these filters.</p><button className="btn" onClick={clear}>Clear filters</button></div>}
      </section>
      {sel && <section className={`spot${two.length > 1 ? ' grand' : ''}`} style={vars(sel)} key={sel.id} aria-live="polite">
        <p className="spot-meta"><span className="rar"><Rank rank={tax.rarities[sel.rarity].rank!} foil={tax.rarities[sel.rarity].foil} />{tax.rarities[sel.rarity].label}</span>{sel.faction && <span>{tax.factions[sel.faction].label}</span>}{sel.roles.map(r => <span key={r}>{tax.roles[r].label}</span>)}</p>
        <h2 className={tax.rarities[sel.rarity].foil ? 'foil' : ''}>{sel.name}</h2>{shown?.title && <p className="spot-title">{shown.title}</p>}<p className="spot-line">{shown?.tagline}</p>
        {two.length > 1 && <div className="switch" role="group" aria-label="Form">{two.map(x => <button key={x.id} aria-pressed={x.id === shown?.id} onClick={() => setFace(x.id)}>{x.portrait && <img src={x.portrait} alt="" />}<span>{x.label}</span></button>)}</div>}<Link className="btn" href={`/${sel.category}/${sel.id}`} onPointerEnter={() => point(sel, lib)} onFocus={() => point(sel, lib)}>View in 3D</Link>
      </section>}
    </div>
  );
}
