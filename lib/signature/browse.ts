/** Finding a design: by style, by colour, by word. */
import type { Group, TemplateManifest } from './types'

/** What each kind of design is called on screen. */
export const STYLE_NAMES: Record<Group, string> = {
  Landing: 'Landing pages', Industry: 'By industry', Premium: 'Cards and websites', World: 'Around the world', Creative: 'Creative', Showcase: 'Showcase', Corporate: 'Corporate', Colour: 'Bold colour', Banner: 'Banners', Portrait: 'Photo first', Type: 'Lettering',
  Elegant: 'Elegant', Objects: 'Objects', Screen: 'Tech', Simple: 'Simple',
}

export const HUES = [
  { id: 'red', name: 'Red', color: '#d7333f' },
  { id: 'orange', name: 'Orange', color: '#f0762b' },
  { id: 'yellow', name: 'Yellow and gold', color: '#e3b02c' },
  { id: 'green', name: 'Green', color: '#2f9e63' },
  { id: 'teal', name: 'Teal', color: '#1f9fa3' },
  { id: 'blue', name: 'Blue', color: '#2f6fe0' },
  { id: 'purple', name: 'Purple', color: '#7c4be0' },
  { id: 'pink', name: 'Pink', color: '#e0458f' },
] as const
export type Hue = (typeof HUES)[number]['id']

export function hueOf(hex: string): Hue {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
  const hi = Math.max(r, g, b), d = hi - Math.min(r, g, b)
  const h = d === 0 ? 0 : (60 * (hi === r ? (g - b) / d : hi === g ? 2 + (b - r) / d : 4 + (r - g) / d) + 360) % 360
  if (h < 12 || h >= 346) return 'red'
  if (h < 34) return 'orange'
  if (h < 66) return 'yellow'
  if (h < 168) return 'green'
  if (h < 196) return 'teal'
  if (h < 244) return 'blue'
  if (h < 292) return 'purple'
  return 'pink'
}

/** The colours a design is known by: its accent, and in the most colourful kinds its second block of colour. */
export const huesOf = ({ colors, group }: TemplateManifest): Hue[] => {
  const main = hueOf(colors.accent)
  const second = colors.second && (group === 'Landing' || group === 'Industry' || group === 'Premium' || group === 'World' || group === 'Creative' || group === 'Showcase' || group === 'Corporate' || group === 'Colour') && !isGrey(colors.second) ? hueOf(colors.second) : main
  return second === main ? [main] : [main, second]
}

/** Other words people may use for what the moving picture shows. */
const THEMES: Record<string, string> = {
  night: 'stars space moon', sunset: 'beach summer evening', sea: 'ocean beach travel', boat: 'ocean sailing travel', waves: 'ocean', mountains: 'nature outdoors hiking travel', city: 'skyline building property',
  petals: 'flowers nature spring', bloom: 'flowers nature', garden: 'flowers plants nature', snow: 'winter christmas', confetti: 'party celebration', fireworks: 'party celebration', hearts: 'love wedding',
  equalizer: 'music audio podcast', voice: 'music audio podcast', vinyl: 'music record', reels: 'music cassette', pulse: 'health medical fitness', helix: 'science medical', orbit: 'science space', radar: 'technology',
  flight: 'travel plane', train: 'travel', road: 'car travel driving', route: 'travel map', chart: 'finance money business', network: 'technology', rocket: 'startup space', invader: 'gaming retro', game: 'gaming retro',
  code: 'developer programming', cursor: 'developer programming', typing: 'writing', coffee: 'cafe food', candle: 'warm', books: 'reading education library', chalk: 'school teacher education', blueprint: 'architect engineering',
  lens: 'camera photography', film: 'movie cinema video', crown: 'luxury royal', gold: 'luxury', deco: 'luxury vintage', stamp: 'mail post', sign: 'handwriting', scan: 'shopping', megaphone: 'news marketing', keys: 'computer', cards: 'games',
  visor: 'vr virtual reality gaming technology', curtain: 'light night', mesh: 'lines minimal', pixels: 'technology data retro', seal: 'badge award', camera: 'photography photographer', peony: 'flowers floral beauty wedding', stickers: 'fun smiley', silk: 'waves abstract',
  glitch: 'digital technology', scribble: 'drawing pen', dissolve: 'pixels retro', spray: 'graffiti paint street', lotus: 'yoga meditation wellness spa', robot: 'ai artificial intelligence technology machine', homestead: 'house home property real estate architect', cutouts: 'leaves plants nature art',
  whale: 'ocean sea animal nature', streamer: 'ribbon arrows', hud: 'space planet science', crowd: 'faces friends fun people', glyphs: 'phone clock app', spotlight: 'light stage', gauge: 'car speed racing automotive', shapes: 'geometric bauhaus', pinwheel: 'geometric', flare: 'star sport football',
  sunroof: 'solar energy house home green property', sneaker: 'shoe sport fitness basketball', phones: 'app mobile fitness health', dunes: 'abstract desert', infinity: 'loop music abstract', daynight: 'sun sky weather', cat: 'animal pet vet chat',
  lightbars: 'light red dark keyboard keys app software startup', taffy: 'blue stickers coin emoji fun bold wallet crypto', tipoff: 'basketball ball court sport coach wellness', keepup: 'football soccer player ball sport club athlete', onair: 'podcast microphone audio radio host interview', ribbons: 'light waves neon agency abstract',
  milestones: 'steps timeline growth marketing consultant advertising', screens: 'portfolio website designer freelancer pages dots', voxels: 'blocks cubes 3d isometric pixel building technology', ringing: 'phone call mobile app sales support', labbot: 'robot ai artificial intelligence machine lab startup web3 crypto grid',
  bigrig: 'truck lorry freight haulage transport logistics trucking delivery courier moving', toothline: 'dentist dental tooth teeth orthodontist hygienist clinic', scentglass: 'beauty salon spa skin care perfume cosmetics makeup nails hair', bodyline: 'car cars automotive dealer garage mechanic vehicle detailing',
  barbell: 'gym fitness personal trainer strength weights crossfit sport', hound: 'vet veterinary dog pet pets animal groomer walker shelter', laps: 'running runner coach track athletics marathon sport club fitness',
  hologem: 'holographic rainbow foil iridescent business card luxury shiny', titanium: 'metal steel bank credit card chip business card luxury', pressed: 'letterpress emboss paper business card stationery', foilcard: 'trading card game collectible holographic rare gaming', clearcard: 'transparent plastic business card see-through',
  waterdrop: 'glass liquid glassmorphism apple ios website app', earth: 'globe world map worldwide international remote travel website', layers: '3d isometric website app product stack', scrapbook: 'stickers tape marker collage handmade website',
  woodblock: 'japanese japan ukiyo-e ocean sea sun travel', azulejo: 'portuguese portugal lisbon ceramic mosaic pattern hotel interior', picado: 'mexican mexico paper flags fiesta party celebration', truck: 'south asian pakistani indian nepali peacock flowers folk lorry music', poster: 'polish poland flower eye painting film theatre surreal', beams: 'russian constructivism red geometric agency',
  secession: 'vienna austrian art nouveau gold tree wedding jewellery beauty', kintsugi: 'japanese japan pottery bowl gold craft therapist coach wellness', riso: 'risograph zine print fruit pear illustration publisher', psychedelic: 'sixties 60s hippie retro music festival san francisco', weave: 'nepali nepal cloth textile fabric pattern fashion topi', inkwash: 'chinese china brush painting mountains calm wellness writer',
}

const isGrey = (hex: string) => {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
  return Math.max(...c) - Math.min(...c) < 28
}

const SEARCHABLE = new WeakMap<TemplateManifest, string[]>()
const split = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
const wordsOf = (t: TemplateManifest) => {
  let words = SEARCHABLE.get(t)
  if (!words) SEARCHABLE.set(t, words = split([t.name, t.name.replace(/\W/g, ''), t.description, t.group, STYLE_NAMES[t.group], t.art?.scene, THEMES[t.art?.scene ?? ''],
    ...huesOf(t).map(h => HUES.find(x => x.id === h)!.name)].join(' ')))
  return words
}

/** The designs where every word typed begins a word in the name, description, artwork, style or colour. Closest first. */
export function search(list: readonly TemplateManifest[], query: string): readonly TemplateManifest[] {
  const typed = split(query)
  if (!typed.length) return list
  const rank = (t: TemplateManifest) => {
    const words = wordsOf(t)
    if (!typed.every(q => words.some(w => w.startsWith(q)))) return -1
    if (typed.every(q => split(t.name).some(w => w.startsWith(q)))) return 0
    return typed.every(q => words.includes(q)) ? 1 : 2
  }
  return list.map(t => ({ t, r: rank(t) })).filter(x => x.r >= 0).sort((a, b) => a.r - b.r).map(x => x.t)
}
