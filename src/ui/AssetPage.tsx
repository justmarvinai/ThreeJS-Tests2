import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useLocation } from 'wouter';
import { clipLabel, loadDetail, warm, type AssetDetail, type Library } from '../data/library';
import { Viewer, type Quality, type ViewerState } from '../viewer/viewer';
import { Herald, type Act } from './Herald';
import { Pix, Rank, foilVars } from './Pix';
import { Timeline } from './Timeline';
import './asset.css';

const STAGE = 'viewer:stage', isPhone = () => matchMedia('(max-width: 900px)').matches;
type Tab = 'story' | 'stats' | 'making';

export default function AssetPage({ lib, category, id }: { lib: Library; category: string; id: string }) {
  const card = lib.assets.find(a => a.id === id && a.category === category), root0 = card?.formOf ? lib.assets.find(a => a.id === card.formOf) ?? card : card, forms = root0?.forms?.length ? root0.forms.flatMap(f => { const a = lib.assets.find(x => x.id === f.id); return a ? [{ ...a, label: f.label }] : []; }) : [], twin = forms.find(f => f.id !== id), grand = !!card && !!lib.taxonomy.rarities[card.rarity].foil, tax = lib.taxonomy, canvas = useRef<HTMLCanvasElement>(null), root = useRef<HTMLDivElement>(null);
  const [viewer, setViewer] = useState<Viewer | null>(null), [d, setD] = useState<AssetDetail | null>(null), [s, setS] = useState<ViewerState | null>(null), [load, setLoad] = useState(0), [err, setErr] = useState(''), [bare, setBare] = useState(false), [tab, setTab] = useState<Tab>('story'), [view, setView] = useState('full'), [menu, setMenu] = useState(false), [act, setAct] = useState<Act>(grand ? 'count' : 'over'), skip = useRef<() => void>(() => {}), [, go] = useLocation();

  // one viewer for the page, reused when stepping between assets
  const known = !!card;
  useEffect(() => {
    if (!canvas.current) return; // unknown address: the notice is shown and there is no canvas
    const q = new URLSearchParams(location.search), v = new Viewer(canvas.current!, { forceWebGL: q.has('webgl'), quality: (q.get('q') as Quality) || undefined }); let ok = true; const off = v.on('state', x => ok && setS(x)); if (matchMedia('(prefers-reduced-motion: reduce)').matches) v.set({ cinematic: false });
    v.init(lib.kit).then(() => ok && setViewer(v), e => ok && setErr(String(e.message ?? e))); (window as any).__viewer = v; return () => { ok = false; off(); v.dispose(); };
  }, [lib, known]);
  useEffect(() => {
    if (!card) return; let ok = true; document.title = `${card.name}, Champion Library`; if ((window as any).__viewer?.current !== card.id) { setD(null); setLoad(0); setErr(''); setView('full'); setAct(grand ? 'count' : 'over'); if (grand) (window as any).__viewer?.sound.page(lib.sounds); } /* else the champion has just changed into this form and is already on the stage */ warm(root0!, lib); loadDetail(card).then(x => ok && setD(x), e => ok && setErr(String(e.message ?? e))); return () => { ok = false; };
  }, [card, lib]);
  const row = useRef<HTMLDivElement>(null); useEffect(() => { const r = row.current, b = r?.querySelector<HTMLElement>('[aria-pressed=true]'); if (r && b && r.scrollWidth > r.clientWidth) r.scrollLeft = b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2; }, [s?.stage]);
  useEffect(() => viewer?.on('form', f => go(`/${category}/${f}`, { replace: true })), [viewer, category]); // eslint-disable-line
  useEffect(() => {
    if (!viewer || !d || viewer.current === d.id) return; let ok = true, late = 0; const quick = matchMedia('(prefers-reduced-motion: reduce)').matches, other = twin ? loadDetail(twin) : null, ready = () => other?.then(x => { if (ok) return viewer.prepare(x); }).catch(console.warn);
    /* waits at least ms and until `work` is done, unless it is skipped */ const wait = (ms: number, work?: Promise<unknown>) => new Promise<void>(r => { const time = new Promise(t => { late = window.setTimeout(t, quick ? 0 : ms); }); Promise.all([time, quick ? 0 : work]).then(() => r()); skip.current = () => { clearTimeout(late); r(); }; });
    /* the entrance of the highest rarity: name first, then the dark parts. While the name stands there, the other form is made ready, so nothing has to be compiled during the arrival */
    const gate = async () => { if (!ok) return; setAct('name'); await wait(1750, ready()); if (!ok) return; setAct('open'); const done = () => { clearTimeout(late); if (ok) setAct('over'); }; late = window.setTimeout(done, 1300); skip.current = done; };
    const want = sessionStorage.getItem(STAGE) ?? d.stage; viewer.setStage(lib.stages.find(x => x.id === want) ?? lib.stages[0]); viewer.setAsset(d, f => ok && setLoad(f), true, grand ? gate : undefined).then(() => { if (!ok) return; setLoad(1); if (!grand) ready(); }, e => { console.error(e); if (ok) { setAct('over'); setErr('This model could not be loaded. ' + (e.message ?? e)); } }); return () => { ok = false; };
  }, [viewer, d, lib]);

  // keep the champion centred in the space the panels leave free
  useEffect(() => { if (!viewer) return; const f = () => { const w = window.innerWidth; if (bare || isPhone()) viewer.setInset(0, 0, 0, bare ? 0 : 10); else viewer.setInset(w > 1180 ? 330 : 280, w > 1180 ? 330 : 280, 40, 120); }; f(); if (d) viewer.frame(view, 0); addEventListener('resize', f); return () => removeEventListener('resize', f); }, [viewer, bare]); // eslint-disable-line

  const play = useCallback((c: string) => { viewer?.trigger(c); if (isPhone()) root.current?.scrollTo({ top: 0, behavior: 'smooth' }); }, [viewer]), frame = (v: string) => { setView(v); viewer?.frame(v); };
  const clips = d?.clips ?? [], sib = lib.assets.filter(a => a.category === category && !a.formOf), si = root0 ? sib.indexOf(root0) : -1;
  /** The other form: through the champion's own transformation when it is loaded, otherwise straight away */
  const become = useCallback((to: string) => { if (viewer?.state.twin && viewer.state.clip !== 'transform') { viewer.set({ loop: false }); play('transform'); } else if (!viewer?.state.twin) go(`/${category}/${to}`, { replace: true }); }, [viewer, play, category]); // eslint-disable-line
  useEffect(() => {
    if (!viewer || !d) return; const h = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test((e.target as HTMLElement).tagName) && (e.target as HTMLInputElement).type !== 'range') return;
      const n = +e.key; const hit = d.clips[n - 1]; if (n >= 1 && hit) return play(hit.name); if (e.key === ' ' && (e.target as HTMLElement).tagName !== 'BUTTON') { e.preventDefault(); return viewer.toggle(); }
      if (e.key === 'h' || (e.key === 'Escape' && bare)) return setBare(b => e.key === 'h' && !b); if (e.key === 'l') viewer.set({ loop: !viewer.state.loop }); if (e.key === 'm' && d.audio) viewer.set({ sound: !viewer.state.sound }); if (e.key === 'r') viewer.set({ spin: !viewer.state.spin }); if (e.key === 'f' && twin) become(twin.id);
    }; addEventListener('keydown', h); return () => removeEventListener('keydown', h);
  }, [viewer, d, bare, play]); // eslint-disable-line

  if (!card) return <main className="notice"><p>There is no {tax.categories[category]?.singular?.toLowerCase() ?? 'asset'} called “{id}”.</p><Link className="btn" href="/">Open the library</Link></main>;
  const rar = tax.rarities[card.rarity], fac = card.faction ? tax.factions[card.faction] : null, ready = s?.ready && load === 1, stage = lib.stages.find(x => x.id === s?.stage);
  const toggle = (k: 'sound' | 'vfx' | 'spin' | 'cinematic' | 'loop', icon: string, label: string) => <button className="tool" aria-pressed={!!s?.[k]} title={label} aria-label={label} onClick={() => viewer?.set({ [k]: !s?.[k] })}><Pix name={icon} /></button>;

  return (
    <div className={`asset${d && !clips.length ? ' still' : ''}${bare ? ' bare' : ''}${ready ? ' ready' : ''}${grand ? ' grand' : ''}${act === 'over' ? '' : ' heralded'}`} ref={root} style={{ '--rarity': rar.color, '--faction': fac?.color ?? rar.color, ...foilVars(rar) } as CSSProperties}>
      {grand && !err && <Herald card={card} rar={rar} load={load} act={act} onSkip={() => skip.current()} onSound={(n, r) => (window as any).__viewer?.sound.chime(n, r)} />}
      <div className="stage"><canvas ref={canvas} aria-label={`${card.name} in 3D. Drag to turn, scroll to zoom.`} />
        {!ready && !err && !grand && <div className="loading">{card.portrait && <img src={card.portrait} alt="" />}<p>Waking {card.name}</p><span className={`meter${load >= 1 ? ' busy' : ''}`}><i style={{ transform: `scaleX(${.08 + load * .92})` }} /></span></div>}
        {err && <div className="loading"><p>{err}</p><button className="btn" onClick={() => location.reload()}>Reload</button></div>}
      </div>

      <header className="top"><Link href="/" className="back"><Pix name="back" /><span>Library</span></Link>
        {sib.length > 1 && <nav className="next" aria-label="Browse"><button onClick={() => { const n = sib[(si - 1 + sib.length) % sib.length]; go(`/${n.category}/${n.id}`); }}>Previous</button><button onClick={() => { const n = sib[(si + 1) % sib.length]; go(`/${n.category}/${n.id}`); }}>Next</button></nav>}
        <div className="stages" ref={row} role="group" aria-label="Lighting and environment">{lib.stages.map(x => <button key={x.id} aria-pressed={s?.stage === x.id} aria-label={`${x.name}. ${x.about ?? ''}`} onClick={() => { sessionStorage.setItem(STAGE, x.id); viewer?.setStage(x); }}><i style={{ background: `linear-gradient(135deg, ${x.swatch[0]} 50%, ${x.swatch[1]} 50%)` }} /><span>{x.name}</span></button>)}</div>
      </header>

      <section className="who">
        <p className="who-meta"><Rank rank={rar.rank!} foil={rar.foil} />{rar.label}</p><h1 className={grand ? 'foil' : ''}>{card.name}</h1>{card.title && <p className="who-title">{card.title}</p>}
        <p className="who-sub">{[fac?.label, ...card.roles.map(r => tax.roles[r].label)].filter(Boolean).map(x => <span key={x}>{x}</span>)}</p>
        {forms.length > 1 && <div className={`switch${s?.clip === 'transform' ? ' busy' : ''}`} role="group" aria-label="Form">{forms.map(f => <button key={f.id} aria-pressed={f.id === id} title={f.id === id ? undefined : `Transform (F)`} onClick={() => f.id !== id && become(f.id)}>{f.portrait && <img src={f.portrait} alt="" />}<span>{f.label}</span></button>)}</div>}
        <div className="tabs" role="tablist">{(['story', 'stats', 'making'] as Tab[]).filter(t => d && (t === 'story' || (t === 'stats' ? d.stats : d.design))).map(t => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>)}</div>
        {d && <div className="tab" role="tabpanel">
          {tab === 'story' && <>{d.quote && <blockquote>{d.quote}{d.audio?.quote && <button className="say" title="Hear it" aria-label="Hear the quote" onClick={() => { if (!s?.sound) viewer?.set({ sound: true }); viewer?.sound.say(); }}><Pix name="sound" size={15} /></button>}</blockquote>}{(d.lore ?? [d.tagline]).map(p => <p key={p}>{p}</p>)}</>}
          {tab === 'stats' && d.stats && <dl className="stats">{Object.entries(d.stats).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v.toLocaleString('en')}{/crit/i.test(k) ? '%' : ''}</dd></div>)}</dl>}
          {tab === 'making' && d.design && <><p>{tax.styles[d.style].label}. {d.design.proportions}</p><ul className="swatches">{d.design.palette.map(p => <li key={p.hex} title={p.hex}><i className="step" style={{ background: p.hex }} />{p.name}</li>)}</ul><ul className="tech">{d.design.techniques.map(t => <li key={t}>{t}</li>)}</ul>
            <dl className="stats small">{[['Triangles', d.buildStats.triangles], ['Cubes', d.buildStats.cubes], ['Bones', d.buildStats.bones], ['Texture', d.buildStats.texture], ['Download', `${Math.round(+d.buildStats.bytes / 1024)} KB`], ['Drawn with', viewer?.backend]].map(([k, v]) => <div key={k as string}><dt>{k}</dt><dd>{typeof v === 'number' ? v.toLocaleString('en') : v}</dd></div>)}</dl></>}
        </div>}
      </section>

      {!!d?.abilities?.length && <section className="abilities" aria-label="Abilities"><ul>{d.abilities.map(a => {
        const body = <><span className="icon step"><Pix rows={a.icon} size={34} /></span><span><strong>{a.name}</strong><small>{a.kind}{a.cooldown ? `, ${a.cooldown} turn cooldown` : ''}</small><span className="text">{a.text}</span></span></>;
        return <li key={a.name}>{a.clip ? <button className="ability" aria-pressed={s?.clip === a.clip} onClick={() => play(a.clip!)}>{body}</button> : <div className="ability passive">{body}</div>}</li>;
      })}</ul></section>}

      <footer className="deck">
        {!!clips.length && d && viewer && s && <Timeline viewer={viewer} detail={d} state={s} onPlay={play} />}
        <div className="tools">
          <div className="group" role="group" aria-label="View">{[['full', 'full', 'Full body'], ['close', 'close_up', 'Portrait'], ['back', 'back_view', 'Back']].map(([k, ic, l]) => <button key={k} className="tool" aria-pressed={view === k} title={l} aria-label={l} onClick={() => frame(k)}><Pix name={ic} /></button>)}</div>
          <div className="group">{toggle('vfx', 'fx', 'Effects')}{toggle('cinematic', 'camera', 'Ability camera')}{toggle('spin', 'spin', 'Turntable (R)')}{toggle('loop', 'loop', 'Repeat (L)')}{d?.audio && toggle('sound', s?.sound ? 'sound' : 'mute', 'Sound (M)')}</div>
          <div className="group"><span className="qual"><button className="tool wide" aria-expanded={menu} onClick={() => setMenu(!menu)} title="Render quality">{s ? s.quality[0].toUpperCase() + s.quality.slice(1) : 'Quality'}</button>{menu && <span className="qmenu">{(['high', 'medium', 'low'] as Quality[]).map(q => <button key={q} aria-pressed={s?.quality === q} onClick={() => { viewer?.set({ quality: q }); setMenu(false); }}>{q[0].toUpperCase() + q.slice(1)}</button>)}</span>}</span><button className="tool" title="Hide interface (H)" aria-label="Hide interface" onClick={() => setBare(true)}><Pix name="hide" /></button></div>
        </div>
      </footer>
      {bare && <button className="unbare" onClick={() => setBare(false)}>Show interface</button>}
      <p className="sr" aria-live="polite">{ready ? `${card.name} ready. Stage: ${stage?.name}` : ''}</p>
    </div>
  );
}
