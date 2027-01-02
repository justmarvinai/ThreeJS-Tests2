/** What lies behind a stage: soft, blurred shapes in the distance (a ruined arcade, towers, cliffs, trees, a stepped temple, haze), painted once into a picture that the sky wears like a belt.
 *  Stage files list them in `sky.far`, furthest first. One texture lookup per pixel, so a stage may have as many as it likes. */
import * as THREE from 'three/webgpu';

/** h: how high it stands over the horizon in degrees [low, high]. from / to: the part of the circle it fills (0 behind the champion as seen from the front, clockwise; default all of it). n: how many */
export type Far = { kind: 'arches' | 'towers' | 'cliffs' | 'trees' | 'temple' | 'haze' | 'columns' | 'water'; color: string; rim?: string; h?: [number, number]; base?: number; n?: number; blur?: number; seed?: number; from?: number; to?: number; alpha?: number };
export const FAR = { w: 4096, h: 512, low: -15, high: 31 }; // degrees over the horizon that the belt covers
const PX = FAR.w / 360, PY = FAR.h / (FAR.high - FAR.low);

const rng = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
type G = CanvasRenderingContext2D;
/** y in degrees over the horizon to canvas pixels */
const Y = (d: number) => FAR.h - (d - FAR.low) * PY;

/** Everything stands on the horizon; what is below it is water (drawn by `water`) or the haze of the stage */
const FOOT = Y(-.6);
const draw: Record<string, (g: G, x0: number, x1: number, f: Far, r: () => number) => void> = {
  haze(g, x0, x1, f) { const [a, b] = f.h ?? [0, 8], q = g.createLinearGradient(0, Y(b), 0, Y(a)); q.addColorStop(0, f.color + '00'); q.addColorStop(1, f.color); g.fillStyle = q; g.fillRect(x0, Y(b), x1 - x0, (b - a) * PY); },
  // from the edge of the floor to the horizon, with streaks of light; `rim` is their colour
  water(g, x0, x1, f, r) { const q = g.createLinearGradient(0, Y(0), 0, Y(FAR.low)); q.addColorStop(0, f.color); q.addColorStop(.55, f.color + 'd0'); q.addColorStop(1, f.color + '00'); g.fillStyle = q; g.fillRect(x0, Y(.1), x1 - x0, FAR.h); g.fillStyle = f.rim ?? '#ffffff'; for (let i = 0; i < (f.n ?? 900); i++) { const d = r() ** 1.7 * 11, w = (.5 + r() * 2.6) * (.6 + d * .22) * PX; g.globalAlpha = (.12 + r() * .5) * (1 - d / 13); g.fillRect(x0 + r() * (x1 - x0), Y(-d - .15), w, Math.max(1, d * .22)); } g.globalAlpha = 1; },
  cliffs(g, x0, x1, f, r) {
    const [a, b] = f.h ?? [3, 10], n = f.n ?? 14, p: number[] = Array.from({ length: n + 1 }, (_, i) => i === n ? 0 : a + (b - a) * r() ** 1.4); p[n] = p[0]; g.beginPath(); g.moveTo(x0, FAR.h);
    for (let i = 0; i < n; i++) { const X = (k: number) => x0 + (x1 - x0) * (i + k) / n, s = .12 + r() * .2, e = .6 + r() * .25, d = (b - a) * .12; g.lineTo(X(0), Y(p[i])); g.lineTo(X(s), Y(p[i] + d * r())); g.lineTo(X(s + .06), Y(p[i] - d * (1 + r() * 2))); g.lineTo(X(e), Y((p[i] + p[i + 1]) / 2 + d * (r() - .5) * 3)); g.lineTo(X(e + .05), Y((p[i] + p[i + 1]) / 2 - d * r() * 3)); }
    g.lineTo(x1, Y(p[n])); g.lineTo(x1, FAR.h); g.fill();
  },
  towers(g, x0, x1, f, r) {
    const [a, b] = f.h ?? [5, 14], n = f.n ?? 12; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .2 + r() * .6) / n, h = a + (b - a) * r(), w = (1.1 + r() * 1.5) * PX; g.fillRect(x - w / 2, Y(h), w, FAR.h); for (let k = 0; k < 4; k++) g.fillRect(x - w * .62 + k * w * .33, Y(h + .55), w * .24, PY * .9); g.fillRect(x - w * .62, Y(h), w * 1.24, PY * .8); if (r() > .45) { g.beginPath(); g.moveTo(x - w * .5, Y(h + .4)); g.lineTo(x, Y(h + 3 + r() * 2)); g.lineTo(x + w * .5, Y(h + .4)); g.fill(); } if (r() > .4) { const w2 = w * (1.4 + r() * 2.4), d = r() > .5 ? 1 : -1; g.fillRect(x + (d > 0 ? 0 : -w2), Y(h * (.4 + r() * .24)), w2, FAR.h); } }
  },
  arches(g, x0, x1, f, r) {
    const [a, b] = f.h ?? [8, 13], n = f.n ?? 10, s = (x1 - x0) / n, top = (i: number) => a + (b - a) * (.5 + .5 * Math.sin(i * 1.9 + (f.seed ?? 1)));
    for (let i = 0; i <= n; i++) { const x = x0 + i * s, h = top(i), w = s * .16, broken = r() > .74; g.fillRect(x - w / 2, Y(h * (broken ? .62 : 1)), w, FAR.h); g.fillRect(x - w * .8, Y(h * .5), w * 1.6, PY * .6); if (broken || i === n) continue;
      const H = top(i), sp = H * .52, ends = r() > .8 ? .55 : 1; g.beginPath(); g.moveTo(x, Y(H)); g.lineTo(x + s * ends, Y(H * (ends < 1 ? .93 : .98))); g.lineTo(x + s * ends, Y(sp + (ends < 1 ? H * .26 : 0))); if (ends === 1) g.quadraticCurveTo(x + s * .94, Y(H * .8), x + s / 2, Y(H * .87)); g.quadraticCurveTo(x + s * .06, Y(H * .8), x + w / 2, Y(sp)); g.closePath(); g.fill(); g.fillRect(x - w * .3, Y(H + 1.6 * r()), w * .6, PY * 2); }
  },
  columns(g, x0, x1, f, r) { const [a, b] = f.h ?? [6, 14], n = f.n ?? 14; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .3 + r() * .4) / n, h = a + (b - a) * r(), w = (.8 + r() * .5) * PX; g.fillRect(x - w / 2, Y(h), w, FAR.h); if (r() > .35) { g.fillRect(x - w * .85, Y(h + .5), w * 1.7, PY * .8); } else { g.beginPath(); g.moveTo(x - w / 2, Y(h)); g.lineTo(x + w * .1, Y(h + .9)); g.lineTo(x + w / 2, Y(h)); g.fill(); } } },
  temple(g, x0, x1, f, r) { const [a, b] = f.h ?? [8, 18], n = f.n ?? 3; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .3 + r() * .4) / n, h = a + (b - a) * r(), W = h * 1.25 * PX, k = 6; for (let j = 0; j < k; j++) { const w = W * (1 - j / k * .78); g.fillRect(x - w / 2, Y(h * (j + 1) / k * .8), w, FAR.h); } g.fillRect(x - W * .07, Y(h * .8), W * .14, FAR.h); const w = W * .2; g.fillRect(x - w * .62, Y(h * .97), w * 1.24, h * .06 * PY); for (let c = 0; c < 4; c++) g.fillRect(x - w / 2 + c * w * .29, Y(h * .95), w * .13, h * .18 * PY); g.beginPath(); g.moveTo(x - w * .7, Y(h * .97)); g.lineTo(x, Y(h * 1.1)); g.lineTo(x + w * .7, Y(h * .97)); g.fill(); } },
  trees(g, x0, x1, f, r) {
    const [a, b] = f.h ?? [7, 15], n = f.n ?? 18; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + r()) / n, h = a + (b - a) * r(), lean = (r() - .5) * 2.4 * PX, w = (.35 + r() * .35) * PX; g.beginPath(); g.moveTo(x - w * 1.8, FAR.h); g.quadraticCurveTo(x - w * .4, Y(h * .3), x + lean - w * .4, Y(h * .8)); g.lineTo(x + lean + w * .4, Y(h * .8)); g.quadraticCurveTo(x + w * .5, Y(h * .3), x + w * 2, FAR.h); g.fill();
      for (let k = 0; k < 7; k++) { const u = (k - 3) / 3, cx = x + lean + u * h * .36 * PX, cy = h * (.96 - u * u * .2) - r() * h * .08, R = h * (.13 + r() * .06); g.beginPath(); g.ellipse(cx, Y(cy), R * PX * 1.15, R * PY * .62, 0, 0, 7); g.fill(); for (let j = 0; j < 4; j++) { const q = cx + (j - 1.5) * R * PX * .55; g.fillRect(q, Y(cy), PX * .16, h * (.12 + r() * .3) * PY); } } }
  },
};

const PAD = 80; // painted past both ends, so that the blur closes the circle without a seam
/** Paints the whole list. The light edge (`rim`) is the same shape in another colour, a little to the side and above, seen behind the dark one */
export function vista(list: Far[]) {
  const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = FAR.w; c.height = FAR.h;
  for (const f of list) {
    const px = f.blur ?? 2.4, t = document.createElement('canvas'), q = t.getContext('2d')!; t.width = c.width + PAD * 2; t.height = c.height; const soft = f.kind === 'haze' || f.kind === 'water';
    const paint = (color: string, dx: number, dy: number) => { for (const o of soft ? [0] : [-FAR.w, 0, FAR.w]) { q.save(); if (!soft) { q.beginPath(); q.rect(0, 0, t.width, FOOT); q.clip(); } q.translate(PAD + dx + o, dy - (f.base ?? 0) * PY); q.fillStyle = color; draw[f.kind]?.(q, ((f.from ?? 0) / 360) * FAR.w - (soft ? PAD : 0), ((f.to ?? 360) / 360) * FAR.w + (soft ? PAD : 0), { ...f, color }, rng(1 + (f.seed ?? 3) * 7919)); q.restore(); } };
    if (f.rim && !soft) paint(f.rim, 1.6, -1.6); paint(f.color, 0, 0); g.globalAlpha = f.alpha ?? 1; g.filter = px ? `blur(${px}px)` : 'none'; g.drawImage(t, -PAD, 0); g.filter = 'none'; g.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.premultiplyAlpha = true; return tex;
}
