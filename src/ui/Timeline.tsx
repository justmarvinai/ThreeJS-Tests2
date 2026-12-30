/** Clip buttons plus a scrubber. The playhead is written straight to the DOM so React does not render 60 times a second. */
import { useEffect, useMemo, useRef } from 'react';
import { clipLabel, type AssetDetail } from '../data/library';
import type { Viewer, ViewerState } from '../viewer/viewer';
import { Pix } from './Pix';

const SPEEDS = [.25, .5, 1];
export function Timeline({ viewer, detail, state, onPlay }: { viewer: Viewer; detail: AssetDetail; state: ViewerState; onPlay(c: string): void }) {
  const range = useRef<HTMLInputElement>(null), fill = useRef<HTMLElement>(null), num = useRef<HTMLSpanElement>(null), drag = useRef(false), row = useRef<HTMLDivElement>(null), abil = new Set(detail.abilities?.map(a => a.clip)), d = detail.clips.find(c => c.name === state.clip)?.duration ?? 1;
  const paint = (t: number, dur: number) => { const k = dur ? Math.min(1, t / dur) : 0; if (range.current && !drag.current) range.current.value = String(k); if (fill.current) fill.current.style.transform = `scaleX(${k})`; if (num.current) num.current.textContent = `${t.toFixed(2)} / ${dur.toFixed(2)} s`; };
  useEffect(() => viewer.on('time', ({ t, d }) => paint(t, d)), [viewer]);
  useEffect(() => { const b = row.current?.querySelector<HTMLElement>('[aria-pressed=true]'), r = row.current; if (b && r && r.scrollWidth > r.clientWidth) r.scrollTo({ left: b.offsetLeft - r.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' }); }, [state.clip]);
  /** Where effects fire, merged so a cluster shows as one mark */
  const marks = useMemo(() => { const c = new Map<number, number>(); for (const e of detail.vfx?.clips[state.clip] ?? []) if (!e.while && !['camera', 'world', 'emissive', 'time'].includes(e.type)) { const k = Math.round(e.t * 12) / 12; c.set(k, (c.get(k) ?? 0) + 1); } return [...c]; }, [detail, state.clip]);
  return (
    <div className="timeline">
      <div className="clips" ref={row} role="group" aria-label="Animations">{detail.clips.map((c, i) => <button key={c.name} aria-pressed={state.clip === c.name} className={abil.has(c.name) ? 'ab' : ''} onClick={() => onPlay(c.name)} title={i < 9 ? `Key ${i + 1}` : undefined}>{clipLabel(detail, c.name)}</button>)}</div>
      <div className="scrub">
        <button className="tool" onClick={() => viewer.toggle()} aria-label={state.playing ? 'Pause' : 'Play'} title="Space"><Pix name={state.playing ? 'pause' : 'play'} /></button>
        <div className="track"><span className="rail"><i ref={fill} /></span>{marks.map(([t, n]) => <b key={t} style={{ left: `${(t / d) * 100}%`, height: 6 + Math.min(10, n * 2) }} />)}
          <input ref={range} type="range" min={0} max={1} step={.001} defaultValue={0} aria-label="Time" onPointerDown={() => { drag.current = true; }} onPointerUp={() => { drag.current = false; }} onChange={e => viewer.seek(+e.target.value * d)} /></div>
        <span className="num" ref={num} />
        <div className="speeds" role="group" aria-label="Speed">{SPEEDS.map(v => <button key={v} aria-pressed={state.speed === v} onClick={() => viewer.set({ speed: v })}>{v === 1 ? '1×' : v === .5 ? '½×' : '¼×'}</button>)}</div>
      </div>
    </div>
  );
}
