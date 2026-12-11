/**
 * The event photo's line drawings (design decision #158): hand-made icons in one pale yellow line, laid on the
 * photo, three per theme, big and all one size, the first and last cut off by opposite corners of the photo.
 * Drawn in the page over the photo, never baked into it. Themes and photos come from the community's config
 * (`events.themes`, lib/themes.ts).
 */
const rng = (s: number) => () => (s = (s * 16807) % 2147483647, (s - 1) / 2147483646)
const star = (n: number, r1: number, r2: number, seed: number) => {
  const r = rng(seed), p = []
  for (let i = 0; i < n * 2; i++) {
    const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, rr = (i % 2 ? r2 : r1) * (0.82 + r() * 0.36)
    p.push((50 + Math.cos(a) * rr).toFixed(1) + ' ' + (50 + Math.sin(a) * rr).toFixed(1))
  }
  return `<path d="M${p.join(' L')}Z"/>`
}
const S = (w: number) => `fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}"`
/** Each drawing: a silhouette in a 100x100 box; the outline filter turns it into one thin line */
export const DRAWINGS: Record<string, string> = {
  // party
  drum: `<path d="M32 17C43 13 57 13 68 17C80 40 78 66 63 93L37 93C22 66 20 40 32 17Z"/><ellipse cx="50" cy="17" rx="20" ry="7"/><path d="M38 92L33 99M62 92L67 99" ${S(6)}/>`,
  notes: `<ellipse cx="27" cy="76" rx="12" ry="8.5" transform="rotate(-22 27 76)"/><ellipse cx="69" cy="69" rx="12" ry="8.5" transform="rotate(-22 69 69)"/><path d="M35 74L36 20L82 11L81 67L74 67L74.5 24L43 30L42 74Z"/>`,
  burst: star(11, 48, 26, 7),
  hand: `<ellipse cx="52" cy="66" rx="23" ry="25"/><rect x="30" y="16" width="10" height="44" rx="5" transform="rotate(-14 35 58)"/><rect x="42" y="8" width="10" height="48" rx="5" transform="rotate(-4 47 56)"/><rect x="55" y="10" width="10" height="46" rx="5" transform="rotate(6 60 56)"/><rect x="66" y="20" width="9.5" height="40" rx="4.8" transform="rotate(16 70 58)"/><rect x="24" y="44" width="10.5" height="32" rx="5" transform="rotate(-42 30 74)"/>`,
  spark: star(4, 46, 10, 3),
  star: star(5, 46, 20, 5),
  // meals
  bowl: `<path d="M6 48L94 48C92 74 74 90 50 90C26 90 8 74 6 48Z"/><path d="M30 38C24 28 38 24 32 12M50 38C44 28 58 24 52 12M70 38C64 28 78 24 72 12" ${S(5)}/>`,
  bread: `<path d="M6 64C6 52 12 46 20 46C22 37 33 36 36 44C40 35 50 35 52 44C56 35 66 35 68 44C72 37 84 39 84 48C92 50 95 56 93 62C91 70 84 72 74 72L20 74C11 74 6 70 6 64Z"/>`,
  jug: `<path d="M38 8L64 8L60 30C74 34 82 48 80 64C78 82 64 92 50 92C34 92 20 82 20 64C20 48 28 34 42 30Z"/><path d="M38 22C18 22 14 46 26 54" ${S(7)}/>`,
  cup: `<path d="M16 30L72 30L65 88L25 88Z"/><path d="M70 42C92 40 93 72 66 74" ${S(8)}/><path d="M34 22C28 14 40 10 34 2M52 22C46 14 58 10 52 2" ${S(5)}/>`,
  // movie
  moon: `<path d="M60 8A42 42 0 1 0 92 70A33 33 0 1 1 60 8Z"/>`,
  popcorn: `<path d="M24 46L76 46L68 96L32 96Z"/><circle cx="30" cy="42" r="10"/><circle cx="44" cy="31" r="12"/><circle cx="59" cy="33" r="12"/><circle cx="71" cy="42" r="10"/><circle cx="51" cy="44" r="10"/><circle cx="38" cy="22" r="8"/><circle cx="56" cy="18" r="8"/>`,
  eye: `<path d="M6 50Q50 8 94 50Q50 92 6 50Z" ${S(9)}/><circle cx="50" cy="50" r="14"/>`,
  // circle
  flame: `<path d="M50 6C58 24 78 34 76 60C74 81 62 93 50 93C35 93 23 82 25 62C26 50 33 43 37 32C40 45 44 50 48 50C44 35 43 21 50 6Z"/>`,
  heart: `<path d="M50 88C20 66 8 50 10 34C12 18 32 12 50 30C68 12 88 18 90 34C92 50 80 66 50 88Z"/>`,
  // garden
  tulip: `<path d="M34 10L43 26L50 8L57 26L66 10C73 30 68 48 50 50C32 48 27 30 34 10Z"/><rect x="47.5" y="46" width="5" height="48" rx="2"/><path d="M50 92C42 72 26 64 12 66C24 74 34 84 49 94Z"/><path d="M51 92C58 74 72 66 88 68C78 76 66 86 52 94Z"/>`,
  can: `<path d="M28 44L70 44L66 90L32 90Z"/><path d="M68 62L90 36" ${S(7)}/><ellipse cx="91" cy="33" rx="8" ry="5" transform="rotate(-50 91 33)"/><path d="M30 50C10 48 10 78 30 80" ${S(6)}/><path d="M40 44C40 30 58 30 58 44" ${S(6)}/>`,
  sprout: `<rect x="47" y="44" width="6" height="50" rx="3"/><path d="M50 50C46 26 26 18 8 22C14 40 30 52 50 50Z"/><path d="M50 40C54 18 72 8 92 12C88 32 70 42 50 40Z"/>`,
  sun: `<circle cx="50" cy="50" r="24"/>` + star(12, 48, 30, 11),
  // yoga
  pose: `<circle cx="50" cy="18" r="11"/><path d="M38 34C44 30 56 30 62 34L68 64C80 66 92 72 92 80C92 88 78 90 50 90C22 90 8 88 8 80C8 72 20 66 32 64Z"/><path d="M38 40L22 66M62 40L78 66" ${S(7)}/>`,
  lotus: `<path d="M50 18C63 36 63 60 50 76C37 60 37 36 50 18Z"/><path d="M50 76C30 72 20 54 22 36C34 42 46 56 50 76Z"/><path d="M50 76C70 72 80 54 78 36C66 42 54 56 50 76Z"/><path d="M50 78C30 82 12 74 4 60C20 58 38 64 50 78Z"/><path d="M50 78C70 82 88 74 96 60C80 58 62 64 50 78Z"/>`,
  bird: `<path d="M4 40C24 28 40 32 50 50C60 32 76 28 96 40C78 40 62 48 55 64L45 64C38 48 22 40 4 40Z"/>`,
}

export const LINE_COLOR = '#F3EDA2'

/** A steady number for a string, so an event keeps its photo and its side */
export function hashOf(s: string): number {
  let h = 7
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

/** Where the three go in the 400x300 photo: a loose diagonal, the first cut by a top corner, the last by the
 * opposite bottom corner, all 150 big. Mirrored for half the events, and nudged a little, so cards differ. */
const CORNERS: [number, number, number][] = [[36, 42, -12], [202, 150, 4], [364, 258, 10]]
const SIZE = 150

/** The inside of the drawings' <svg viewBox="0 0 400 300">: the outline filter and the three drawings */
export function cornerDrawings(keys: string[], seed: number, filterId: string): string {
  const r = rng((seed % 2147483646) + 1), mirror = seed % 2 === 1
  const at = (key: string, x: number, y: number, t: number) =>
    `<g transform="translate(${x} ${y}) rotate(${t}) scale(${SIZE / 100}) translate(-50 -50)">${DRAWINGS[key]}</g>`
  const shapes = keys.filter(k => k in DRAWINGS).slice(0, 3).map((k, i) => {
    const [x, y, t] = CORNERS[i]
    return at(k, Math.round((mirror ? 400 - x : x) + (r() - .5) * 10), Math.round(y + (r() - .5) * 8), mirror ? -t : t)
  }).join('')
  // One thin line: the silhouette, roughened a little, grown by 2px, minus itself, filled pale yellow
  const filter = `<filter id="${filterId}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="${(seed % 50) + 1}"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/><feMorphology in="d" operator="dilate" radius="2.1" result="big"/><feComposite in="big" in2="d" operator="out" result="ring"/><feFlood flood-color="${LINE_COLOR}"/><feComposite in2="ring" operator="in"/></filter>`
  return `<defs>${filter}</defs><g filter="url(#${filterId})" fill="#000">${shapes}</g>`
}
