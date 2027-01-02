/** One viewer for the whole site. It starts in a quiet moment while somebody looks at the library, moves from page to page, and keeps what it has built:
 *  the graphics card starts once, and every shader is made once. */
import { loadDetail, type AssetCard, type AssetDetail, type Library } from '../data/library';
import { Viewer, type Quality } from './viewer';

export const STAGE = 'viewer:stage';
let one: { v: Viewer; up: Promise<Viewer> } | null = null;
export function shared(lib: Library) {
  if (!one) {
    const q = new URLSearchParams(location.search), k = q.get('q') as Quality, v = new Viewer(document.createElement('canvas'), { forceWebGL: q.has('webgl'), quality: k in Viewer.Q ? k : undefined, calm: matchMedia('(prefers-reduced-motion: reduce)').matches }), me = one = { v, up: v.init(lib.kit).then(() => v) };
    me.up.catch(() => { if (one === me) one = null; }); (window as any).__viewer = v;
  }
  return one;
}
/** The stage somebody chose for this visit, otherwise the champion's own */
export const stageOf = (lib: Library, d: AssetDetail) => { const want = sessionStorage.getItem(STAGE) ?? d.stage; return lib.stages.find(x => x.id === want) ?? lib.stages[0]; };
/** A quiet moment in the library: start the graphics card and build what all champions share */
export async function wake(lib: Library) { const { v, up } = shared(lib); await up; if (v.parked && !v.state.stage) { v.setStage(lib.stages[0]); await v.base(); } }
/** Somebody is about to open this one: have them ready, as far as the time allows */
export async function prime(lib: Library, card: AssetCard) { const { v, up } = shared(lib), [, d] = await Promise.all([up, loadDetail(card)]); if (!v.parked) return; v.setStage(stageOf(lib, d)); await v.prime(d); }
