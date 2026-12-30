/** Bare viewer driven from outside by tools/pipeline/portraits.mjs and tools/pipeline/shots.mjs. No interface. */
import { useEffect, useRef } from 'react';
import { loadDetail, type Library, type Shot } from '../data/library';
import { Viewer, type Quality } from '../viewer/viewer';

export default function CapturePage({ lib, id }: { lib: Library; id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search), v = new Viewer(ref.current!, { forceWebGL: q.has('webgl'), quality: (q.get('q') as Quality) ?? 'high', fixed: true }), w = window as any; let dead = false;
    (async () => {
      const card = lib.assets.find(a => a.id === id); if (!card) throw new Error('unknown asset ' + id); w.__step = 'detail'; const d = await loadDetail(card); w.__step = 'renderer'; await v.init(lib.kit); if (dead) return; w.__step = 'stage';
      const stage = (n?: string) => v.setStage(lib.stages.find(s => s.id === n) ?? lib.stages[0]); stage(q.get('stage') ?? d.stage); w.__step = 'asset'; await v.setAsset(d, undefined, false); if (dead) return; v.stop();
      w.__viewer = v; w.__detail = d; w.__stage = stage;
      /** Exact, repeatable frame: clip + time + camera */
      w.__shot = async (s: Shot & { ability?: boolean; vfx?: boolean }) => {
        if (s.stage) stage(s.stage); v.state.cinematic = !!s.ability; v.vfx.enabled = s.vfx !== false; if (!s.ability) v.frame({ ...v.views().full, ...s }, 0); v.seek(s.t ?? 0, s.clip ?? 'idle'); if (!s.ability) v.frame({ ...v.views().full, ...s }, 0);
        for (let i = 0; i < 3; i++) { v.renderOnce(0); await new Promise(r => requestAnimationFrame(r)); }
      };
      w.__ready = v.backend;
    })().catch(e => { w.__error = String(e?.stack ?? e); console.error(e); });
    return () => { dead = true; v.dispose(); };
  }, [lib, id]);
  return <div style={{ position: 'fixed', inset: 0, background: '#000' }}><canvas ref={ref} style={{ width: '100%', height: '100%', display: 'block' }} /></div>;
}
