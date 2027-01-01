/*
 * A small mixing desk. build-audio.mjs builds the big sounds of an ability with it: several raw layers, a deep drop, a crack, silence before the blow, a room around it.
 * Everything is stereo float at 44100: { L, R }. No dependency, no credits, the same input always gives the same output.
 */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile); export const SR = 44100;
export const db = x => 10 ** (x / 20), blank = s => { const n = Math.max(1, Math.round(s * SR)); return { L: new Float32Array(n), R: new Float32Array(n) }; };
const rnd = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2147483648 - 1; };

export async function read(file, filter = 'anull') {
  const { stdout: b } = await run('ffmpeg', ['-loglevel', 'error', '-i', file, ...(filter.includes(';') ? ['-filter_complex', `[0:a]${filter}[o]`, '-map', '[o]'] : ['-af', filter]), '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-'], { encoding: 'buffer', maxBuffer: 1 << 29 }), s = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~7))), n = s.length >> 1, o = { L: new Float32Array(n), R: new Float32Array(n) };
  for (let i = 0; i < n; i++) { o.L[i] = s[i * 2]; o.R[i] = s[i * 2 + 1]; } return o;
}
const both = (x, f) => ({ L: f(x.L, 0), R: f(x.R, 1) });
export const gain = (x, g) => both(x, a => a.map(v => v * g));
export const slice = (x, a, b) => both(x, s => s.slice(Math.max(0, Math.round(a * SR)), Math.round(b * SR)));
export const reverse = x => both(x, a => a.slice().reverse());
export const peak = x => { let m = 0; for (const a of [x.L, x.R]) for (const v of a) m = Math.max(m, Math.abs(v)); return m; };
/** Level in steps of 5 ms */
export const levels = x => { const w = Math.round(SR * .005), e = []; for (let i = 0; i < x.L.length; i += w) { let s = 0; const m = Math.min(w, x.L.length - i); for (let k = i; k < i + m; k++) s += (x.L[k] ** 2 + x.R[k] ** 2) / 2; e.push(Math.sqrt(s / m)); } return e; };
/** Without the silence at both ends */
export function trim(x) { const e = levels(x), max = Math.max(...e), a = Math.max(0, e.findIndex(v => v > max * .02) * .005 - .005), b = (e.length - [...e].reverse().findIndex(v => v > max * .004)) * .005 + .04; return slice(x, a, b); }
/** The first moment at which a sound is half as loud as it ever gets */
export const onset = x => { const e = levels(x), max = Math.max(...e); return e.findIndex(v => v > max * .5) * .005; };
/** The part of a recording that leads up to something: `dur` seconds that end where it is loudest, or all of it if it does not swell */
export function upto(x, dur) { const e = levels(x), n = e.length, s = e.map((_, i) => { let v = 0; for (let k = Math.max(0, i - 8); k <= Math.min(n - 1, i + 8); k++) v += e[k]; return v; }), T = x.L.length / SR, top = Math.min(T, s.indexOf(Math.max(...s)) * .005 + .05); if (!dur) return top > T * .45 ? slice(x, 0, top) : x; const end = Math.min(T, Math.max(dur, top)); return slice(x, end - dur, end); }
/** Faster and higher, or slower and lower */
export const speed = (x, r) => r === 1 ? x : both(x, a => { const n = Math.floor(a.length / r), o = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * r, k = Math.floor(p), t = p - k, y0 = a[k - 1] ?? 0, y1 = a[k] ?? 0, y2 = a[k + 1] ?? 0, y3 = a[k + 2] ?? 0; o[i] = y1 + .5 * t * (y2 - y0 + t * (2 * y0 - 5 * y1 + 4 * y2 - y3 + t * (3 * (y1 - y2) + y3 - y0))); } return o; });
/** From one speed to another: a machine that runs up, a fall that gets faster */
export const bend = (x, [a, b]) => both(x, s => { const o = []; for (let p = 0; p < s.length - 1; p += a * (b / a) ** (p / s.length)) { const k = Math.floor(p), t = p - k; o.push(s[k] + (s[k + 1] - s[k]) * t); } return Float32Array.from(o); });
export const fade = (x, i, o) => both(x, a => { const r = a.slice(), n = Math.min(a.length, Math.round(i * SR)), m = Math.min(a.length, Math.round(o * SR)); for (let k = 0; k < n; k++) r[k] *= Math.sin(k / n * Math.PI / 2) ** 2; for (let k = 0; k < m; k++) r[a.length - 1 - k] *= Math.sin(k / m * Math.PI / 2) ** 2; return r; });

// ---------------------------------------------------------------- colour
function biquad(type, f, q = .707, g = 0) { const w = 2 * Math.PI * Math.min(f, SR * .45) / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = 10 ** (g / 40); let b0, b1, b2, a0, a1, a2; if (type === 'low') { b1 = 1 - c; b0 = b2 = b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else if (type === 'high') { b1 = -(1 + c); b0 = b2 = (1 + c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else if (type === 'bell') { b0 = 1 + al * A; b1 = a1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; } else { const k = 2 * Math.sqrt(A) * al; b0 = A * (A + 1 - (A - 1) * c + k); b1 = 2 * A * (A - 1 - (A + 1) * c); b2 = A * (A + 1 - (A - 1) * c - k); a0 = A + 1 + (A - 1) * c + k; a1 = -2 * (A - 1 + (A + 1) * c); a2 = A + 1 + (A - 1) * c - k; } return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0]; }
export const filter = (x, type, f, q, g) => { const [b0, b1, b2, a1, a2] = biquad(type, f, q, g); return both(x, a => { const o = new Float32Array(a.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < a.length; i++) { const v = a[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; o[i] = y; } return o; }); };
/** Warmth and overtones: lets small speakers hint at a bass they cannot play */
export const drive = (x, d) => d ? both(x, a => { const k = db(d), n = 1 / Math.tanh(k); return a.map(v => Math.tanh(v * k) * n); }) : x;
/** Wide above 140 Hz, one solid centre below it */
export function wide(x, w) { const n = x.L.length, m = { L: new Float32Array(n), R: new Float32Array(n) }, s = { L: new Float32Array(n), R: new Float32Array(n) }; for (let i = 0; i < n; i++) { m.L[i] = m.R[i] = (x.L[i] + x.R[i]) / 2; s.L[i] = s.R[i] = (x.L[i] - x.R[i]) / 2; } const h = filter(s, 'high', 140); return { L: m.L.map((v, i) => v + h.L[i] * w), R: m.R.map((v, i) => v - h.R[i] * w) }; }
/** A recording in mono becomes two slightly different ones */
export function spread(x, amount) { const d = [211, 337, 563], out = { L: x.L.slice(), R: x.R.slice() }; for (const [k, n] of d.entries()) for (let i = n; i < x.L.length; i++) { const v = (x.L[i - n] + x.R[i - n]) / 2 * amount * [.5, .36, .26][k] * (k % 2 ? -1 : 1); out.L[i] += v; out.R[i] -= v; } return wide(out, 1); }
/** -1 left, 1 right; [from, to] travels */
export const pan = (x, p) => { const [a, b] = Array.isArray(p) ? p : [p, p], n = x.L.length, o = { L: new Float32Array(n), R: new Float32Array(n) }; for (let i = 0; i < n; i++) { const t = ((a + (b - a) * i / n) + 1) * Math.PI / 4, m = (x.L[i] + x.R[i]) / 2, s = (x.L[i] - x.R[i]) / 2 * .5; o.L[i] = (m + s) * Math.cos(t) * 1.414; o.R[i] = (m - s) * Math.sin(t) * 1.414; } return o; };

// ---------------------------------------------------------------- made of nothing
/** The drop below a blow: a tone that falls from `from` to `to` Hz while it dies away. Felt more than heard */
export function sub({ from = 95, to = 32, dur = 1.6, bend = .18, drive: d = 9 }) { const x = blank(dur), n = x.L.length; let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 2 * Math.PI * (to + (from - to) * Math.exp(-t / bend)) / SR; const e = Math.min(1, t / .004) * Math.exp(-t / (dur * .3)) * Math.min(1, (dur - t) / .08); x.L[i] = x.R[i] = Math.sin(ph) * e; } return gain(drive(x, d), .32); }
/** The first instant of a blow: 1 ms of attack, then gone */
export function crack({ dur = .07, tone = 1800, seed = 7 }) { const x = blank(dur * 4), r = rnd(seed), r2 = rnd(seed + 1); for (let i = 0; i < x.L.length; i++) { const t = i / SR, e = Math.min(1, t / .0008) * Math.exp(-t / dur); x.L[i] = r() * e; x.R[i] = r2() * e; } return filter(filter(x, 'high', tone * .35), 'bell', tone, .8, 9); }
/** Air that is drawn in and stops at the end */
export function rise({ dur = 2, from = 200, to = 5000, curve = 2.6, seed = 21 }) { const x = blank(dur), n = x.L.length, r = [rnd(seed), rnd(seed + 5)]; [x.L, x.R].forEach((a, c) => { let y1 = 0, y2 = 0; for (let i = 0; i < n; i++) { const k = i / n, f = from * (to / from) ** k, w = 2 * Math.sin(Math.PI * Math.min(f, SR / 6) / SR); const hp = r[c]() - y1 - .55 * y2; y2 += w * hp; y1 += w * y2; a[i] = y2 * k ** curve; } }); const m = peak(x) || 1; return gain(x, 1 / m); }

// ---------------------------------------------------------------- rooms
function fft(re, im, inv) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let l = 2; l <= n; l <<= 1) { const a = 2 * Math.PI / l * (inv ? -1 : 1), h = l >> 1, cs = new Float64Array(h), sn = new Float64Array(h); for (let k = 0; k < h; k++) { cs[k] = Math.cos(a * k); sn[k] = Math.sin(a * k); } for (let i = 0; i < n; i += l) for (let k = 0; k < h; k++) { const p = i + k, q = p + h, r = re[q] * cs[k] - im[q] * sn[k], m = re[q] * sn[k] + im[q] * cs[k]; re[q] = re[p] - r; im[q] = im[p] - m; re[p] += r; im[p] += m; } } if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; } }
/** seconds until it is 60 dB quieter, how bright the tail is, delay before it begins, lowest frequency that echoes */
export const ROOMS = { stone: { t: 2.6, hi: 4200, pre: .018, lo: 90 }, cathedral: { t: 5.2, hi: 5200, pre: .035, lo: 70 }, valley: { t: 3.6, hi: 2600, pre: .07, lo: 60, echo: [.19, .34, .58] }, snow: { t: 1.9, hi: 2200, pre: .03, lo: 70, echo: [.27, .46] }, meadow: { t: 1.7, hi: 5200, pre: .022, lo: 110, echo: [.16] }, deep: { t: 4.4, hi: 1500, pre: .02, lo: 45 }, sky: { t: 5.6, hi: 8500, pre: .05, lo: 120, echo: [.28, .55] }, void: { t: 6.2, hi: 4200, pre: .06, lo: 50, echo: [.37] } };
export function room(x, name) {
  const o = ROOMS[name]; if (!o) throw new Error(`no room "${name}", there are ${Object.keys(ROOMS).join(', ')}`); const len = Math.round(o.t * 1.05 * SR), n = 2 ** Math.ceil(Math.log2(x.L.length + len)), ir = [0, 1].map(c => { const r = rnd(c ? 991 : 313), a = new Float64Array(n); let y = 0, z = 0; for (let i = 0; i < len; i++) { const t = i / SR, k = 1 - Math.exp(-2 * Math.PI * (o.hi * Math.exp(-t / o.t * 2.2) + 250) / SR); y += k * (r() - y); z += k * (y - z); const p = i + Math.round((o.pre + c * .0017) * SR); if (p < n) a[p] += z * Math.exp(-6.9 * t / o.t) * Math.min(1, t / .012 + .25); } for (const e of o.echo ?? []) { const p = Math.round((e + c * .011) * SR); for (let i = 0; i < 900; i++) a[p + i] += r() * .5 * Math.exp(-i / 200) * Math.exp(-4 * e / o.t); } let q = 0; for (const v of a) q += v * v; q = Math.sqrt(q); return a.map(v => v / q); });
  return filter(both(x, (a, c) => { const re = new Float64Array(n), im = new Float64Array(n), m = c ? x.L : x.R; for (let i = 0; i < a.length; i++) re[i] = a[i] * .8 + m[i] * .2; const hr = ir[c].slice(), hi = new Float64Array(n); fft(re, im); fft(hr, hi); for (let i = 0; i < n; i++) { const r = re[i] * hr[i] - im[i] * hi[i]; im[i] = re[i] * hi[i] + im[i] * hr[i]; re[i] = r; } fft(re, im, true); return Float32Array.from(re.subarray(0, a.length + len)); }), 'high', o.lo);
}

// ---------------------------------------------------------------- putting it together
export function add(to, x, at, g = 1) { const o = Math.round(at * SR); for (const c of ['L', 'R']) { const a = to[c], b = x[c], n = Math.min(b.length, a.length - o); for (let i = Math.max(0, -o); i < n; i++) a[i + o] += b[i] * g; } }
/** The first moments of a blow stand out from its own tail by `d` dB */
export const punch = (x, at, d) => d ? both(x, a => { const r = a.slice(), o = Math.round(at * SR), k = db(d) - 1; for (let i = Math.max(0, o - 132); i < r.length; i++) r[i] *= 1 + k * (i < o ? (i - o + 132) / 132 : Math.exp(-(i - o) / SR / .16)); return r; }) : x;
/** Nothing gets louder than `top`; looks 4 ms ahead, so a blow keeps its edge */
export function limit(x, top = .89, release = .12) { const n = x.L.length, look = Math.round(.004 * SR), g = new Float32Array(n).fill(1), k = Math.exp(-1 / (release * SR)); for (let i = 0; i < n; i++) { const m = Math.max(Math.abs(x.L[i]), Math.abs(x.R[i])); if (m > top) { const w = top / m; for (let j = Math.max(0, i - look); j <= i; j++) { const t = w + (1 - w) * (i - j) / look; if (t < g[j]) g[j] = t; } } } let c = 1; for (let i = 0; i < n; i++) { c = g[i] < c ? g[i] : Math.min(g[i], 1 - (1 - c) * k); g[i] = c; } return { L: x.L.map((v, i) => v * g[i]), R: x.R.map((v, i) => v * g[i]) }; }
/** Loudness every 0.1 s, over 0.4 s, weighted like an ear (LUFS) */
export function momentary(x) { const y = filter(filter(x, 'shelf', 1680, .707, 4), 'high', 38, .5), h = Math.round(.1 * SR), e = []; for (let i = 0; i < y.L.length; i += h) { let s = 0; for (let k = i; k < Math.min(i + h, y.L.length); k++) s += y.L[k] ** 2 + y.R[k] ** 2; e.push(s / h); } return e.map((v, i) => -.691 + 10 * Math.log10(1e-12 + (v + (e[i + 1] ?? 0) + (e[i + 2] ?? 0) + (e[i + 3] ?? 0)) / 4)); }
export const loudness = x => Math.max(...momentary(x));
export const bytes = x => { const b = Buffer.alloc(x.L.length * 8); for (let i = 0; i < x.L.length; i++) { b.writeFloatLE(x.L[i], i * 8); b.writeFloatLE(x.R[i], i * 8 + 4); } return b; };
