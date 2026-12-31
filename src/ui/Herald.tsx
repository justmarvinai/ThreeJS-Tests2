/** The entrance of the highest rarity. The cells of its rank light up while the model loads, the name is called, then the dark parts and the champion arrives.
 *  Any rarity with a `foil` in library/taxonomy.json gets it. A click or a key skips it. */
import { useEffect, useState, type CSSProperties } from 'react';
import type { AssetCard, Tax } from '../data/library';
import { foilVars } from './Pix';
import './herald.css';

export type Act = 'count' | 'name' | 'open' | 'over';
/** One note for every light of the count: a scale without a wrong note in it */
const SCALE = [0, 3, 5, 7, 10, 12, 15];
export function Herald({ card, rar, load, act, onSkip, onSound }: { card: AssetCard; rar: Tax; load: number; act: Act; onSkip(): void; onSound?(name: 'cell' | 'call', rate?: number): void }) {
  const n = rar.rank ?? 6, [slow, setSlow] = useState(0);
  // the cells never light faster than they can be counted, even when everything comes out of the cache
  useEffect(() => { if (act !== 'count') return; const id = setInterval(() => setSlow(x => Math.min(n, x + 1)), 130); return () => clearInterval(id); }, [act, n]);
  useEffect(() => { if (act === 'over') return; const h = (e: Event) => { if (!(e as KeyboardEvent).ctrlKey && !(e as KeyboardEvent).metaKey) onSkip(); }; addEventListener('keydown', h); return () => removeEventListener('keydown', h); }, [act, onSkip]);
  const lit = act === 'count' ? Math.min(slow, Math.floor(load * (n - 1) + .001)) : n;
  useEffect(() => { if (act === 'count' && lit) onSound?.('cell', 2 ** (SCALE[(lit - 1) % SCALE.length] / 12)); if (act === 'name') onSound?.('call'); }, [act, lit]); // eslint-disable-line
  if (act === 'over') return null;
  return (
    <div className={`herald ${act}`} style={{ ...foilVars(rar), '--lit': lit / n } as CSSProperties} onPointerDown={onSkip} role="status" aria-label={`${rar.label}: ${card.name}`}>
      {['l', 'r'].map(k => <i key={k} className={`leaf ${k}`}>{card.banner && <span style={{ backgroundImage: `url(${card.banner})` }} />}</i>)}
      <div className="call"><span className="cells">{Array.from({ length: n }, (_, i) => <i key={i} className={i < lit ? 'on' : ''} style={{ '--i': i, '--c': rar.foil![i % rar.foil!.length] } as CSSProperties} />)}</span><b>{rar.label}</b><strong className="foil">{card.name}</strong><em>{card.title}</em></div>
    </div>
  );
}
