/** What a champion sounds like: recordings played at moments of a clip, the way vfx/system.ts plays effects. Costs no graphics time.
 *  Files are fetched after the model, decoded once and freed with the champion. Nothing here knows any champion by name. */
import type { AssetDetail, AudioData, SoundEvent, VfxEvent } from '../data/library';
import { envelope } from './vfx/util';

type Bank = { data: AudioData; time: Record<string, VfxEvent[]> };
type Cue = SoundEvent & { /** clip time at which it has to start, so that its impact meets the picture */ at: number; /** seconds already over when there is not enough time before it */ skip: number };
type Live = { src: AudioBufferSourceNode; g: GainNode; name: string; voice: boolean; loop: boolean; rate: number; /** a blow that is still to come inside this recording: clip time it belongs to, second of the recording, and where playback began */ meet?: { q: Cue; hit: number; from: number; since: number } };
const NONE: SoundEvent[] = [], STEP = 1 / 120;
/** Untouched up to 0.75, then ever flatter, never more than 0.95. Covers twice the normal range */
const CEILING = Float32Array.from({ length: 4097 }, (_, i) => { const x = (i / 2048 - 1) * 2, a = Math.abs(x); return Math.sign(x) * (a < .75 ? a : .75 + .2 * Math.tanh((a - .75) / .2)); });

/** One context for the whole page: browsers allow only a few of them, and they may only make a sound after the first click or key */
let ctx: AudioContext | null = null;
const touched = () => navigator.userActivation?.hasBeenActive ?? false;
/** Decoding needs no permission, so the sounds are ready when the first click comes */
const decode = (b: ArrayBuffer) => new OfflineAudioContext(2, 1, 44100).decodeAudioData(b);

/** Real seconds that have passed at each moment of a clip. Slow motion inside a clip makes the two differ, and a sound knows only real seconds */
function clock(ev: VfxEvent[] | undefined, d: number) {
  const slow = (ev ?? []).filter(e => e.type === 'time'), n = Math.ceil(d / STEP) + 1, r = new Float32Array(n + 1);
  for (let i = 0; i < n; i++) { let s = 1; for (const e of slow) { const a = i * STEP - e.t, l = e.dur ?? .3; if (a >= 0 && a < l) s = Math.min(s, 1 - (1 - (e.scale ?? .1)) * envelope(a, l, e.in ?? .04, e.out ?? l * .8)); } r[i + 1] = r[i] + STEP / Math.max(.05, s); }
  return { at: (t: number) => { const x = Math.max(0, Math.min(n - 1, t / STEP)), i = Math.floor(x); return r[i] + (r[i + 1] - r[i]) * (x - i); }, clip: (s: number) => { let i = 0; while (i < n && r[i + 1] < s) i++; return Math.min(d, (i + (s - r[i]) / (r[i + 1] - r[i])) * STEP); } };
}

export class Sound {
  /** the last things that were played, for checks: name, clip, clip time, seconds since the page started */
  readonly heard: { name: string; clip: string; t: number; now: number; skip: number; rate: number }[] = [];
  private banks = new Map<string, Bank>(); private buffers = new Map<string, Promise<AudioBuffer | null>>(); private ready = new Map<string, AudioBuffer>(); private live = new Set<Live>(); private said = new Map<string, number>(); private site: AudioData | null = null;
  private id = ''; private clip = ''; private len = 1; private slow = true; private cues: Cue[] = []; private speed = 1; private clock: ReturnType<typeof clock> | null = null; private on = true; private paused = false; private away = false; private gone = false; private greeted = false;
  private out: GainNode | null = null; private end!: AudioNode; private fx!: GainNode; private voice!: GainNode; private amb!: GainNode;

  constructor() { addEventListener('pointerdown', this.unlock, true); addEventListener('keydown', this.unlock, true); document.addEventListener('visibilitychange', this.settle); }

  // ---------------------------------------------------------------- permission, volume
  private unlock = () => { if (!this.gone && this.on) this.wake(); };
  private wake() {
    if (!this.on || this.gone || !touched()) return false; ctx ??= new AudioContext({ latencyHint: 'interactive' });
    if (!this.out) {
      const c = ctx, bus = (v: number, to: AudioNode) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; }, lim = c.createDynamicsCompressor(); lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .12; /* only a safety net for when two blows meet: the files already have their final loudness, and the difference between quiet and loud is what makes a blow big. A browser's compressor makes everything about 1 dB louder by itself: taken back here. It also lets the first instant through, so the last thing is a ceiling that bends peaks instead of breaking them */ const top = c.createWaveShaper(); top.curve = CEILING; top.connect(c.destination); this.end = top; lim.connect(bus(.87 / 2, top));
      this.out = bus(1, lim); this.fx = bus(1, this.out); this.voice = bus(1, this.out); this.amb = bus(1, this.out); this.ambience();
    }
    this.settle(); return true;
  }
  /** The context runs only while there is something to hear */
  private get open() { return !!ctx && !!this.out && this.on && !this.paused && !document.hidden; }
  private settle = () => { if (!ctx || this.gone) return; const run = this.open; if (run && ctx.state !== 'running') void ctx.resume().then(() => this.ambience()); else if (!run && ctx.state === 'running') void ctx.suspend(); };
  set(on: boolean) { if (on === this.on) return; this.on = on; if (!on) { this.hush(.05, true); setTimeout(this.settle, 80); return; } for (const b of this.banks.values()) this.fetch(b.data); this.wake(); this.ambience(); this.plan(); }
  pause(p: boolean) { if (p === this.paused) return; this.paused = p; this.settle(); }
  /** Effects, and with them the slow motion of a clip, have begun in the middle of it */
  slowed() { this.slow = true; this.plan(); }
  tempo(speed: number) { this.speed = speed; this.plan(); }
  /** Nobody has touched anything for a minute: the room goes quiet, and comes back with the first movement */
  calm(away: boolean) { if (away === this.away) return; this.away = away; if (this.out && ctx) this.out.gain.setTargetAtTime(away ? 0 : 1, ctx.currentTime, away ? 1.2 : .15); }

  // ---------------------------------------------------------------- files
  /** Sounds of the page itself, for the entrance of the highest rarity */
  page(a?: AudioData) { if (!a || this.site === a) return; this.site = a; if (this.on) this.fetch(a); }
  load(d: AssetDetail) { if (!d.audio) return; this.banks.set(d.id, { data: d.audio, time: d.vfx?.clips ?? {} }); if (this.on) this.fetch(d.audio); }
  private fetch(a: AudioData) {
    for (const f of Object.values(a.files)) if (!this.buffers.has(f.url)) this.buffers.set(f.url, fetch(f.url, { priority: 'low' } as RequestInit).then(r => { if (!r.ok) throw new Error(`${f.url}: ${r.status}`); return r.arrayBuffer(); }).then(decode).then(b => { if (this.gone || !this.buffers.has(f.url)) return null; this.ready.set(f.url, b); if (f.loop) this.ambience(); return b; }, e => { console.warn('sound', e); this.buffers.delete(f.url); return null; }));
  }
  /** Which champion stands on the stage. `keep`: the same champion in another form, whose sounds ring on */
  use(id: string, keep = false) { this.id = id; if (!keep) { this.hush(.25, true); this.greeted = false; for (const k of [...this.banks.keys()]) if (k !== id) this.banks.delete(k); const used = new Set([...this.banks.values(), { data: this.site }].flatMap(b => Object.values(b.data?.files ?? {}).map(f => f.url))); for (const u of [...this.buffers.keys()]) if (!used.has(u)) { this.buffers.delete(u); this.ready.delete(u); } } this.cues = []; this.ambience(); }
  private get bank() { return this.banks.get(this.id); }

  // ---------------------------------------------------------------- playback
  /** `cut`: the user asked for something else, so what still rings fades away. `again`: a repeat, nobody wants to hear the same sentence every two seconds */
  start(clip: string, len: number, o: { cut?: boolean; again?: boolean; /** effects are on, so the clip has its slow motion */ slow?: boolean } = {}) {
    for (const l of this.live) l.meet = undefined; this.clip = clip; this.len = len; this.slow = o.slow ?? true; if (o.cut) { this.hush(.18); this.greeted = true; } this.plan(o.again);
  }
  private plan(again = false) {
    const b = this.bank, ev = b?.data.clips[this.clip] ?? NONE; if (!b || !ev.length || !this.on) { this.cues = []; return; } const c = clock(this.slow ? b.time[this.clip] : undefined, this.len), late = ctx ? (ctx.baseLatency || 0) + (ctx.outputLatency || 0) : 0, loop = this.len && this.clip in { idle: 1, walk: 1, run: 1 };
    this.clock = c; this.cues = ev.flatMap(e => { const f = b.data.files[e.play]; if (!f || (again && f.voice && performance.now() - (this.said.get(e.play) ?? -1e9) < 8000)) return []; const rate = this.rate(e, f.voice), r = c.at(e.t) - ((e.hit === false ? 0 : f.hit) / rate + late) * this.speed; if (r >= 0) return [{ ...e, at: c.clip(r), skip: 0 }]; return [loop ? { ...e, at: this.len + r, skip: 0 } : { ...e, at: 0, skip: -r / this.speed }]; });
  }
  /** Slow motion lowers and stretches sounds, but nobody's voice */
  private rate(e: SoundEvent, voice?: boolean) { return (e.rate ?? 1) * (voice ? 1 : Math.max(.5, Math.min(1.5, this.speed))); }
  /** Called with the same times as the effects */
  fire(from: number, to: number) {
    this.follow(to); for (const q of this.cues) if (q.at > from && q.at <= to) this.play(q.play, { q, gain: q.gain, rate: this.rate(q, this.bank?.data.files[q.play]?.voice), skip: q.skip, dur: q.dur && q.dur / this.speed, t: to });
    // nobody speaks while they act. Whoever stands there and can be heard for the first time says hello, unless they were already asked to do something
    if (!this.greeted && this.clip === 'idle' && to > .5 && this.open) { const n = this.bank?.data.quote, f = n && this.bank!.data.files[n]; if (f && this.ready.has(f.url)) { this.greeted = true; this.play(n, {}); } }
  }
  /** The picture may stand still for a moment, a sound that builds up to a blow does not: if the blow would come too early, go back in the recording by as much */
  private follow(t: number) {
    if (!ctx || !this.clock) return; for (const l of [...this.live]) { if (!l.meet) continue; const { q, hit, from, since } = l.meet, left = (hit - from) / l.rate - (ctx.currentTime - since), due = (this.clock.at(q.t) - this.clock.at(Math.min(t, q.t))) / this.speed - (ctx.baseLatency || 0) - (ctx.outputLatency || 0); if (left < .08 || t > q.t) l.meet = undefined; else if (due - left > .07) { l.meet = undefined; this.play(q.play, { q, gain: q.gain, rate: l.rate, skip: Math.max(0, hit / l.rate - due), t }); this.fade(l, .07); } }
  }
  private play(name: string, o: { q?: Cue; gain?: number; rate?: number; skip?: number; dur?: number; t?: number }, from = this.bank?.data) {
    const f = from?.files[name], buf = f && this.ready.get(f.url); if (!f || !buf || !ctx || !this.out || (!this.open && ctx.state !== 'running')) return; /* waking up takes the device a moment: what is started now is heard as soon as it runs */ const c = ctx, now = c.currentTime, rate = (o.rate ?? 1) * (f.vary ? 1 + (Math.random() * 2 - 1) * f.vary : 1), skip = (o.skip ?? 0) * rate; if (skip > f.dur - .05) return;
    const src = c.createBufferSource(), g = c.createGain(), gain = (o.gain ?? 1) * (f.vary ? .84 + Math.random() * .16 : 1); src.buffer = buf; src.playbackRate.value = rate; src.connect(g).connect(f.voice ? this.voice : f.loop ? this.amb : this.fx); g.gain.value = gain; if (skip > 0) { g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(gain, now + .06); }
    let end = 0; const me: Live = { src, g, name, voice: !!f.voice, loop: !!f.loop, rate, meet: o.q && o.q.hit !== false && !o.q.dur && f.hit - skip > .25 ? { q: o.q, hit: f.hit, from: skip, since: now } : undefined }; if (f.loop) { src.loop = true; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(gain, now + 1.6); } else if (o.dur && o.dur * rate < f.dur) { const e = now + o.dur; g.gain.setValueAtTime(gain, e); g.gain.linearRampToValueAtTime(0, e + .3); end = e + .32; }
    if (f.voice) { for (const l of this.live) if (l.voice) this.fade(l, .08); this.said.set(name, performance.now()); /* the rest steps back while someone speaks */ const e = now + (f.dur - skip) / rate; this.fx.gain.cancelScheduledValues(now); this.fx.gain.setTargetAtTime(.6, now, .04); this.fx.gain.setTargetAtTime(1, Math.max(now + .05, e - .1), .2); }
    src.onended = () => { this.live.delete(me); g.disconnect(); }; this.live.add(me); src.start(0, skip); if (end) src.stop(end); if (!f.loop) { this.heard.push({ name, clip: this.clip, t: o.t ?? -1, now: performance.now() / 1000, skip: o.skip ?? 0, rate }); if (this.heard.length > 300) this.heard.shift(); }
  }
  private fade(l: Live, s: number) { if (!ctx) return; const t = ctx.currentTime; if (l.g.gain.cancelAndHoldAtTime) l.g.gain.cancelAndHoldAtTime(t); else l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(0, t, s / 3); try { l.src.stop(t + s * 1.6); } catch { /* it had already stopped */ } /* pausing stops the clock in the middle of a fade: without this the rest of it would be heard when it runs again */ setTimeout(() => { if (this.live.delete(l)) l.g.disconnect(); }, s * 1600 + 60); }
  private hush(s: number, all = false) { for (const l of this.live) if (all || !l.loop) this.fade(l, s); if (this.out && ctx) { this.fx.gain.cancelScheduledValues(ctx.currentTime); this.fx.gain.setTargetAtTime(1, ctx.currentTime, .1); } }
  /** The quiet sound of whoever stands there. Changing form changes it, everything else leaves it alone */
  private ambience() {
    const b = this.bank, n = b && Object.keys(b.data.files).find(k => b.data.files[k].loop), url = n && b!.data.files[n].url; if (!ctx || !this.out) return; let there = false;
    for (const l of this.live) if (l.loop) { if (l.name === n && l.src.buffer === this.ready.get(url!)) there = true; else this.fade(l, 1.5); } if (n && !there && this.on) this.play(n, {});
  }
  /** Jumping around in a clip: silence */
  stop() { this.hush(.06); this.cues = []; this.greeted = true; }
  /** The champion's own words, on request */
  say() { const n = this.bank?.data.quote; if (!n) return; this.greeted = true; const go = () => { this.play(n, {}); }; if (!this.wake()) return; if (this.paused) { this.hush(.01); void ctx!.resume().then(() => { go(); const l = [...this.live].pop(); if (l) l.src.addEventListener('ended', this.settle); }); } else if (ctx!.state === 'running') go(); else void ctx!.resume().then(go); }
  /** A sound of the page itself */
  chime(name: string, rate = 1, gain = 1) { if (this.site && this.wake()) this.play(name, { rate, gain }, this.site); }

  dispose() { this.gone = true; removeEventListener('pointerdown', this.unlock, true); removeEventListener('keydown', this.unlock, true); document.removeEventListener('visibilitychange', this.settle); this.hush(.12, true); const o = this.out; this.out = null; this.banks.clear(); this.buffers.clear(); this.ready.clear(); setTimeout(() => { o?.disconnect(); }, 400); }
}
