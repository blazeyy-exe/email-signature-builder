/** Three answers in, five designs out. */
import { CUSTOM } from './brand'
import { HUES, huesOf, type Hue } from './browse'
import { TEMPLATES } from './registry'
import type { Group, PaletteChoice, TemplateManifest } from './types'

/** What people do: the artwork and designs that say so, and words in a role that give it away. */
export const JOBS = [
  { id: 'business', name: 'Business', picks: 'corporate vanguard three-tiers seal boardroom executive compass pillar consultant letterhead founder three-columns ledger monolith balance slant facet crescent tab', scenes: 'chart lines network chevrons', words: 'manager director ceo founder consultant operations analyst administrator assistant executive president coordinator' },
  { id: 'sales', name: 'Sales and marketing', picks: 'sales keynote manifesto slash streamer relay meridian billboard campaign announcement launch-pad price-tag coupon slab spectrum diagonal notification', scenes: 'megaphone rocket chevrons bulbs', words: 'sales marketing growth brand advertising seo social account' },
  { id: 'design', name: 'Design and art', picks: 'bauhaus de-stijl typescale patchwork spraycan scribble sticker-sheet multiple-choice swatch-book creator atelier archway bento quadrant museum-label big-letter tint-tiles', scenes: 'memphis tiles prism cubes halftone', words: 'designer design artist illustrator creative architect ux ui stylist' },
  { id: 'tech', name: 'Software and tech', picks: 'terminal json humanoid visor pixelfall glitch toggles main-stage sidebar diff readme browser-window keyboard search eight-bit chat bento numbered', scenes: 'code network rain keys invader', words: 'developer engineer software programmer data devops it tech product qa security' },
  { id: 'finance', name: 'Law and finance', picks: 'notary executive monochrome nightfall compass ledger midnight-ledger founder pinstripe letterhead crest corporate monolith receipt', scenes: 'chart gold stamp foil deco', words: 'lawyer attorney legal solicitor accountant finance bank tax audit insurance notary advocate' },
  { id: 'health', name: 'Health and care', picks: 'status-card leaf lotus personal-best sunny-side botanical halo hexagon balance nonprofit locket tide', scenes: 'pulse helix petals bloom ripple', words: 'doctor nurse therapist dentist medical health clinic psychologist pharmacist vet coach trainer yoga' },
  { id: 'education', name: 'Teaching and research', picks: 'academic chalkboard multiple-choice blue-whale reply-all notebook index-card dictionary book-spines contents blueprint to-do element', scenes: 'books chalk helix orbit', words: 'teacher professor student researcher lecturer tutor school university librarian scientist phd' },
  { id: 'media', name: 'Music, film and photo', picks: 'now-playing mixtape shutter infinity widgets clapperboard film-strip polaroid gallery-frame speaking masthead admit-one', scenes: 'film reels equalizer voice lens', words: 'musician photographer film video producer singer dj podcast journalist editor writer actor' },
  { id: 'property', name: 'Property and building', picks: 'skyscraper gateway homestead sunroof pillar blueprint side-panel plinth road-sign slant horizon file-folder split-rule', scenes: 'city blueprint road cubes', words: 'realtor estate property broker construction builder contractor interior surveyor' },
  { id: 'travel', name: 'Travel', picks: 'boarding-pass passport galactic blue-whale luggage-tag postcard airmail orbit metro-line tide sunset', scenes: 'flight boat sea sunset mountains train route', words: 'travel tour pilot guide hotel airline agent' },
  { id: 'food', name: 'Food and shops', picks: 'nutrition-facts receipt sunny-side sticker-sheet peach-card poster coupon price-tag sticky-note admit-one', scenes: 'coffee scan twinkle petals', words: 'chef cook restaurant cafe baker shop store retail owner barista' },
  { id: 'events', name: 'Events and weddings', picks: 'invitation love-letter velvet infinity locket deco playbill marquee botanical ace cameo', scenes: 'hearts confetti fireworks bloom petals deco', words: 'event wedding planner florist host party' },
  { id: 'charity', name: 'Charity and community', picks: 'nonprofit hello sunny-side reply-all lotus love-letter leaf cameo botanical status-card tint-tiles', scenes: 'hearts garden wavehand petals', words: 'charity nonprofit volunteer community ngo fundraiser foundation social-worker' },
  { id: 'other', name: 'Something else', picks: 'profile classic widgets scribble freelancer portrait-card quiet-lowercase offset halo', scenes: '', words: '' },
] as const
export type Job = (typeof JOBS)[number]['id']

export const MOODS: readonly { id: string; name: string; about: string; groups: Partial<Record<Group, number>>; picks: string; show: string }[] = [
  { id: 'calm', name: 'Calm and simple', about: 'Quiet, clear, plenty of space', groups: { Simple: 4, Elegant: 2 }, picks: 'quiet-lowercase half-bold homestead lotus underscored status-card halo', show: 'quiet-lowercase' },
  { id: 'elegant', name: 'Elegant', about: 'Fine lines, serifs, a little gold', groups: { Elegant: 4 }, picks: 'midnight-ledger gallery-frame velvet nightfall monochrome wide-caps drop-cap founder contents love-letter cameo', show: 'deco' },
  { id: 'bold', name: 'Bold and bright', about: 'Strong colour that gets noticed', groups: { Creative: 3, Showcase: 3, Colour: 3 }, picks: 'headline masthead manifesto patchwork courtside kickoff slab wordmark marquee billboard', show: 'quadrant' },
  { id: 'playful', name: 'Fun and friendly', about: 'Warm, light, makes people smile', groups: { Creative: 2, Objects: 3, Portrait: 1 }, picks: 'hello polaroid sticker-sheet sunny-side reply-all blue-whale sticky-note speaking ribbon peach-card locket chat bauhaus tint-tiles creator eight-bit archway', show: 'polaroid' },
  { id: 'modern', name: 'Modern', about: 'Sharp, dark, like an app', groups: { Creative: 2, Screen: 3, Showcase: 3, Corporate: 1 }, picks: 'bento nocturne visor humanoid main-stage night-drive launch-pad numbered brackets monolith now-playing spectrum', show: 'bento' },
  { id: 'classic', name: 'Serious', about: 'Tidy and trusted, for formal mail', groups: { Corporate: 4, Simple: 3, Elegant: 3 }, picks: 'corporate academic consultant letterhead ledger pinstripe crescent tab slant spruce side-panel', show: 'corporate' },
]
export type Mood = string

export interface Match { template: string; palette?: PaletteChoice }
export interface Answers { job?: Job; mood?: Mood; hue?: Hue | null; photo?: boolean }

const list = (s: string) => s.split(' ').filter(Boolean)

/** The kind of work a role most likely is, to have it chosen already. */
export function jobOf(role: string): Job | undefined {
  const said = role.toLowerCase().split(/[^a-z]+/).filter(Boolean)
  // The last word of a role says the most: a "product designer" designs.
  // "Manager" fits any trade, so the general words are tried only when no other is there.
  for (const general of [false, true]) for (const w of [...said].reverse()) {
    const job = JOBS.find(j => (j.id === 'business') === general && list(j.words).includes(w))
    if (job) return job.id
  }
}

/** The colours to put on a design that does not wear the one asked for. No ready palette is orange, so that one is written out. */
const WEAR: Record<Hue, PaletteChoice> = {
  red: { id: 'rosewood' }, orange: { id: CUSTOM, ink: '#2b1a10', accent: '#f0762b', link: '#b04a0c', second: '#ffc857' }, yellow: { id: 'gold' }, green: { id: 'emerald' },
  teal: { id: 'lagoon' }, blue: { id: 'ocean' }, purple: { id: 'violet' }, pink: { id: 'berry' },
}

/**
 * The best five, best first. Colour counts only when the design wears it
 * itself; the rest are recoloured, so every one shown has the colour asked for.
 */
export function bestFive({ job, mood, hue, photo }: Answers, not: readonly string[] = []): Match[] {
  const j = JOBS.find(x => x.id === job), m = MOODS.find(x => x.id === mood)
  const jobPicks = list(j?.picks ?? ''), scenes = list(j?.scenes ?? ''), moodPicks = list(m?.picks ?? '')
  const score = (t: TemplateManifest) => {
    const at = jobPicks.indexOf(t.id)
    let s = at >= 0 ? 6 - at * 0.15 : scenes.includes(t.art?.scene ?? '') ? 3 : 0
    s += (m?.groups[t.group] ?? 0) + (moodPicks.includes(t.id) ? 4 : 0)
    if (hue) s += huesOf(t)[0] === hue ? 4 : huesOf(t)[1] === hue ? 2.5 : 0
    if (photo) s += t.photo === 'monogram' ? 1.5 : t.photo === 'none' ? -4 : 0
    return s
  }
  const left = TEMPLATES.filter(t => !not.includes(t.id)).map(t => ({ t, s: score(t) }))
  const out: TemplateManifest[] = []
  while (out.length < 5 && left.length) {
    // Five that differ help more than five alike.
    const worth = (x: (typeof left)[number]) => x.s - out.filter(o => o.group === x.t.group).length * 1.1 - out.filter(o => o.art?.scene === x.t.art?.scene).length * 1.5
    const best = left.reduce((a, b) => (worth(b) > worth(a) ? b : a))
    out.push(best.t)
    left.splice(left.indexOf(best), 1)
  }
  return out.map(t => ({ template: t.id, ...(hue && !huesOf(t).includes(hue) ? { palette: WEAR[hue] } : {}) }))
}
export { HUES }
