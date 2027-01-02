/** Types for the generated library data plus the two fetches the site makes. Written by tools/pipeline/build-library.mjs. */
export type Tax = { label: string; singular?: string; color?: string; about?: string; rank?: number; /** more than one colour: this rarity shimmers */ foil?: string[] };
export type Taxonomy = Record<'categories' | 'rarities' | 'roles' | 'factions' | 'styles', Record<string, Tax>>;

export type AssetCard = {
  id: string; category: string; name: string; title?: string; faction?: string; rarity: string; roles: string[]; style: string;
  tagline: string; tags: string[]; added: string; portrait: string | null; banner: string | null; detail: string;
  /** Champions with two forms: each form is an asset folder of its own, the second one says `formOf` */
  formOf?: string; forms?: { id: string; label: string }[];
};
/** A passive has no clip: it is shown but cannot be played */
export type Ability = { name: string; clip?: string; kind: string; icon?: string[]; cooldown?: number; text: string };
export type Shot = { clip?: string; t?: number; az?: number; el?: number; dist?: number; y?: number; x?: number; z?: number; fov?: number; stage?: string };
export type VfxEvent = { t: number; type: string; dur?: number; bone?: string; [k: string]: any };
export type VfxData = { always?: VfxEvent[]; clips: Record<string, VfxEvent[]> };
/** `hit`: the moment inside the recording that belongs to `t`, its impact. `false` starts the recording at `t` instead. `dur` ends it early, `rate` changes speed and pitch */
export type SoundEvent = { t: number; play: string; gain?: number; rate?: number; dur?: number; hit?: false };
export type AudioData = { files: Record<string, { url: string; dur: number; hit: number; loop?: boolean; voice?: boolean; /** every time a little different, for steps */ vary?: number }>; clips: Record<string, SoundEvent[]>; /** the recording that belongs to the quote */ quote?: string };
export type AssetDetail = Omit<AssetCard, 'detail'> & {
  model: string; vfx: VfxData | null; /** only the highest rarities have a voice */ audio?: AudioData; stage?: string; lore?: string[]; quote?: string; abilities?: Ability[]; stats?: Record<string, number>;
  labels?: Record<string, string>; views?: Record<string, Shot>; render?: { emissiveStrength?: number; /** colours of the sky inside a body, see viewer/firmament.ts */ sky?: { deep?: string; arm?: string; core?: string; star?: string; gain?: number } };
  design?: { palette: { name: string; hex: string }[]; proportions: string; techniques: string[]; feedback?: { date: string; note: string }[] };
  buildStats: Record<string, number | string>; clips: { name: string; duration: number }[];
};

type V3 = [number, number, number];
export type StageDef = {
  id: string; name: string; about: string; order: number; swatch: [string, string]; exposure: number; bloom?: { strength?: number; radius?: number; threshold?: number };
  grade?: { saturation?: number; contrast?: number; vignette?: number };
  sky: { top: string; mid: string; horizon: string; ground: string; stars: number; clouds?: { color: string; amount: number; scale: number } | null; sun: { dir: V3; size: number; color: string; eclipse: boolean; power: number } | null; /** shapes in the distance, furthest first (viewer/vistas.ts) */ far?: import('../viewer/vistas').Far[] };
  fog: { color: string; density: number }; hemi: { sky: string; ground: string; intensity: number }; key: { color: string; intensity: number; pos: V3 };
  lights: { color: string; intensity: number; pos: V3 }[]; points: { color: string; intensity: number; pos: V3; distance: number; flicker?: number }[];
  env: { color: string; intensity: number; pos: V3; size: [number, number] }[]; envAmbient: string; envIntensity: number;
  stone: string; stoneGain?: number; dais: number | null; floor: number | null; under?: number; ground?: string;
  set: { piece: string; pos: [number, number]; rot?: number; scale?: number }[];
  motes: { count: number; colors: string[]; size: [number, number]; rise: number; glow: number } | null;
};
export type Library = { taxonomy: Taxonomy; assets: AssetCard[]; stages: StageDef[]; kit: string; /** sounds of the page itself */ sounds?: AudioData };

let library: Promise<Library> | null = null;
const get = async <T,>(url: string): Promise<T> => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); };
export const loadLibrary = () => (library ??= get<Library>('/library/index.json').catch(e => { library = null; throw e; }));

const details = new Map<string, Promise<AssetDetail>>();
export const loadDetail = (card: AssetCard) => { let p = details.get(card.id); if (!p) { p = get<AssetDetail>(card.detail).catch(e => { details.delete(card.id); throw e; }); details.set(card.id, p); } return p; };

/** Somebody points at the button that opens a champion: start building them on the card that waits for the page */
export const point = (card: AssetCard, lib: Library) => { warm(card, lib); void import('../viewer/shared').then(m => m.prime(lib, card)).catch(() => { warmed.delete(card.id); }); };

/** Start fetching what the 3D page needs before it is opened. Results land in the HTTP cache (files are immutable), so nothing is downloaded twice */
const warmed = new Set<string>();
export function warm(card: AssetCard, lib: Library) {
  if (warmed.has(card.id)) return; warmed.add(card.id); const grab = (u: string) => fetch(u).then(r => r.arrayBuffer()).catch(() => { warmed.delete(card.id); });
  void import('../ui/AssetPage').catch(() => {}); void grab(lib.kit); for (const c of [card, ...lib.assets.filter(a => a.formOf === card.id)]) loadDetail(c).then(d => grab(d.model), () => { warmed.delete(card.id); });
}

/** "ability1" -> the ability's own name, "idle" -> "Idle" */
export const clipLabel = (d: AssetDetail, clip: string) => d.abilities?.find(a => a.clip === clip)?.name ?? d.labels?.[clip] ?? (clip === 'arrive' ? 'Arrival' : clip).replace(/([a-z])(\d|[A-Z])/g, '$1 $2').replace(/^./, c => c.toUpperCase());
