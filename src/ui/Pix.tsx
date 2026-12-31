/** Icons drawn as pixel rows, the same way ability icons are stored in asset.json. */
const I: Record<string, string[]> = {
  play: ['.##......', '.####....', '.######..', '.########', '.######..', '.####....', '.##......'],
  pause: ['.###.###.', '.###.###.', '.###.###.', '.###.###.', '.###.###.', '.###.###.', '.###.###.'],
  loop: ['..#####..', '.#.....#.', '#.......#', '#.....###', '#......#.', '#........', '.#.....#.', '..#####..'],
  back: ['...#.....', '..##.....', '.########', '#########', '.########', '..##.....', '...#.....'],
  close: ['##.....##', '.##...##.', '..##.##..', '...###...', '..##.##..', '.##...##.', '##.....##'],
  search: ['..####...', '.#....#..', '#......#.', '#......#.', '.#....#..', '..####...', '......##.', '.......##'],
  sound: ['...##....', '..###..#.', '####.#..#', '####.#..#', '####.#..#', '..###..#.', '...##....'],
  mute: ['...##....', '..###....', '####.#.#.', '####..#..', '####.#.#.', '..###....', '...##....'],
  hide: ['.........', '..#####..', '.#.....#.', '#...#...#', '#..###..#', '#...#...#', '.#.....#.', '..#####..'],
  fx: ['....#....', '....#....', '...###...', '.#######.', '...###...', '....#..#.', '....#.###', '.......#.'],
  spin: ['..#####..', '.#.....#.', '#..###..#', '#.#####.#', '#..###..#', '.#.....#.', '..#####..', '......##.'],
  camera: ['.####....', '#######..', '#######.#', '#######.#', '#######.#', '#######..', '.........'],
  full: ['...###...', '...###...', '..#####..', '.#.###.#.', '.#.###.#.', '...#.#...', '...#.#...', '..##.##..'],
  close_up: ['..#####..', '.#.....#.', '.#.#.#.#.', '.#.....#.', '.#.###.#.', '..#...#..', '...###...'],
  back_view: ['..#####..', '.#######.', '.#######.', '.#######.', '..#####..', '...###...', '.#######.'],
  filter: ['#########', '.........', '..#####..', '.........', '...###...', '.........', '....#....'],
  sun: ['....#....', '.#.....#.', '...###...', '..#...#..', '#.#...#.#', '..#...#..', '...###...', '.#.....#.', '....#....'],
};
export function Pix({ name, rows, size = 18, title }: { name?: string; rows?: string[]; size?: number; title?: string }) {
  const r = rows ?? I[name!] ?? I.sun, w = Math.max(...r.map(x => x.length)), h = r.length; let d = '';
  r.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === '#') { let n = 1; while (row[x + n] === '#') n++; d += `M${x} ${y}h${n}v1h-${n}z`; x += n; } });
  return <svg className="pix" width={size} height={(size * h) / w} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}><path d={d} fill="currentColor" /></svg>;
}
/** Rarity as filled cells: rank out of six. The highest rarity has a colour of its own for every cell */
export const Rank = ({ rank, foil }: { rank: number; foil?: string[] }) => <span className="rank" aria-hidden>{Array.from({ length: 6 }, (_, i) => <i key={i} className={i < rank ? 'on' : ''} style={foil && { background: foil[i % foil.length] }} />)}</span>;
/** The colours of a foil as CSS variables --f1 to --f5 */
export const foilVars = (t: { foil?: string[] }) => Object.fromEntries((t.foil ?? []).map((c, i) => [`--f${i + 1}`, c]));
