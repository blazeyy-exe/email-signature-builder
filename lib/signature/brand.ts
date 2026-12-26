/** Palettes and font pairs. Any template can use any of them; "Original" is the template's own. */
import { contrast, mix, onColor, readable, safeHex } from './color'
import type { PaletteChoice, TemplateManifest } from './types'

interface Palette { id: string; name: string; ink: string; accent: string; link: string; second: string; third: string }

/** Each has a loud colour, a second one beside it, and a deep one for large areas. */
export const PALETTES: readonly Palette[] = ([
  ['coral', 'Coral', '12303b ff6b57 c23a28 ffc857 1b8a8f'],
  ['sunset', 'Sunset', '2b1036 ff5e3a c9391a ffb627 8e2a8b'],
  ['berry', 'Berry', '2e0f26 d6246e b81b5c ffb3c7 6a1b4d'],
  ['rosewood', 'Rosewood', '2f1418 b23a48 982f3c f3c9a5 6d1f2b'],
  ['violet', 'Violet', '1f1147 7c3aed 6d28d9 ff8fd0 4c1d95'],
  ['royal', 'Royal', '101b4d 3c50e0 3142c4 ffc94d 1e2a78'],
  ['ocean', 'Ocean', '0b2545 0b69e6 0a5cc4 5ce1e6 13315c'],
  ['arctic', 'Arctic', '0e2a47 38a3f5 1769b5 ffd7e8 1d4e89'],
  ['lagoon', 'Lagoon', '062c30 0b8086 0a7479 ff9f6e 0b5257'],
  ['emerald', 'Emerald', '0c2b23 0fa968 0a7a4b f2c14e 14532d'],
  ['citrus', 'Citrus', '14210f 7bc62d 47791a ffe34d 2f5d1e'],
  ['gold', 'Gold', '15140f c9a227 7d6114 f1e0a6 5c4a12'],
  ['graphite', 'Graphite', '17191c 3d4450 3d4450 c7ccd4 23272e'],
] as const).map(([id, name, colors]) => {
  const [ink, accent, link, second, third] = colors.split(' ').map(c => `#${c}`)
  return { id, name, ink, accent, link, second, third }
})

/** No longer offered. A signature saved with one keeps its colours, as colours of its own. */
const RETIRED_PALETTES: Record<string, readonly [ink: string, accent: string, link: string]> = {
  terracotta: ['#17212b', '#c96f4b', '#a9532f'], mono: ['#1c1c1c', '#1c1c1c', '#1c1c1c'], forest: ['#17302a', '#1f6045', '#1f6045'],
  slate: ['#1b2733', '#36587a', '#2f6c9c'], midnight: ['#101a3c', '#1f3f8f', '#1f3f8f'], wine: ['#2c1519', '#8a2236', '#8a2236'],
  plum: ['#271a2a', '#74397a', '#74397a'], olive: ['#24271a', '#5c6424', '#5c6424'], honey: ['#2a2216', '#be8c34', '#875414'], sky: ['#132a38', '#3578a8', '#2b6892'],
}

export const CUSTOM = 'custom'

export function parsePalette(value: unknown): PaletteChoice | undefined {
  if (!value || typeof value !== 'object') return undefined
  const v = value as Record<string, unknown>
  if (v.id === CUSTOM) {
    const [ink, accent, link] = [safeHex(v.ink), safeHex(v.accent), safeHex(v.link)]
    const second = safeHex(v.second)
    return ink && accent && link ? { id: CUSTOM, ink, accent, link, ...(second && { second }) } : undefined
  }
  const old = typeof v.id === 'string' && Object.hasOwn(RETIRED_PALETTES, v.id) && RETIRED_PALETTES[v.id]
  if (old) return { id: CUSTOM, ink: old[0], accent: old[1], link: old[2] }
  const known = PALETTES.find(p => p.id === v.id)
  return known && { id: known.id }
}

/** The colours chosen, before they are made readable. */
export function rawColors(choice: PaletteChoice | undefined, own: TemplateManifest['colors']): TemplateManifest['colors'] {
  if (choice?.id === CUSTOM) return { ink: choice.ink!, accent: choice.accent!, link: choice.link!, second: choice.second }
  return PALETTES.find(p => p.id === choice?.id) ?? own
}

/** The colour beside the accent: its own, or a paler accent. */
export const secondOf = (c: TemplateManifest['colors']) => c.second || mix(c.accent, '#ffffff', 0.55)

export interface Colors {
  ink: string; muted: string; link: string; line: string
  /** The accent as text, readable on the page. */
  accent: string
  /** The accent as a filled shape, and the text on it. */
  fill: string; onFill: string
}

/** The blocks of colour a design is built from. They stay the same whatever they sit on. */
export interface Blocks { fill: string; second: string; third: string; deep: string; tint: string; soft: string }

export function blocksFor(choice: PaletteChoice | undefined, own: TemplateManifest['colors']): Blocks {
  const raw = rawColors(choice, own)
  const fill = solid(raw.accent)
  const deep = readable(raw.ink, '#000000', '#ffffff', 11)
  return {
    fill, deep,
    second: secondOf(raw),
    third: raw.third || mix(raw.accent, deep, 0.55),
    tint: mix(raw.accent, '#ffffff', 0.9),
    soft: mix(raw.accent, '#ffffff', 0.78),
  }
}

/** The same colours, moved until they read on a block of `back`. */
export function colorsOn(back: string, choice: PaletteChoice | undefined, own: TemplateManifest['colors']): Colors {
  const raw = rawColors(choice, own)
  const blocks = blocksFor(choice, own)
  const pole = onColor(back)
  const ink = pole === '#ffffff' ? pole : readable(raw.ink, pole, back, 7)
  const fill = [blocks.fill, blocks.second, blocks.deep, pole].find(c => contrast(c, back) >= 2.2) ?? pole
  return {
    ink, fill, onFill: onColor(fill),
    muted: readable(mix(ink, back, 0.25), ink, back, 4.6),
    link: readable(raw.link, ink, back),
    accent: readable(raw.accent, ink, back),
    line: mix(ink, back, 0.72),
  }
}

/** White reads as the natural text on a colour: one that nearly allows it is deepened until it does. */
const solid = (accent: string) => (contrast(accent, '#ffffff') >= 3.3 ? readable(accent, '#000000', '#ffffff') : accent)

export const DARK_PAGE = '#1f1f1f'

/**
 * Every colour a signature uses, moved until it reads. `dark` is for the
 * preview only: mail apps recolour in their own ways, so it is a likeness.
 */
export function colorsFor(choice: PaletteChoice | undefined, own: TemplateManifest['colors'], dark = false): Colors {
  const raw = rawColors(choice, own)
  const page = dark ? DARK_PAGE : '#ffffff'
  const pole = dark ? '#ffffff' : '#000000'
  const fill = solid(raw.accent)
  const ink = readable(raw.ink, pole, page, dark ? 11 : 7)
  return {
    ink,
    muted: readable(mix(ink, page, 0.32), pole, page, 4.6),
    link: readable(raw.link, pole, page),
    line: mix(ink, page, 0.8),
    accent: readable(raw.accent, pole, page),
    fill,
    onFill: onColor(fill),
  }
}

const ARIAL = 'Arial, Helvetica, sans-serif'
const GEORGIA = 'Georgia, Times, serif'
const VERDANA = 'Verdana, Geneva, sans-serif'
const TAHOMA = 'Tahoma, Geneva, sans-serif'
const TREBUCHET = 'Trebuchet MS, Tahoma, sans-serif'
const TIMES = 'Times New Roman, Times, serif'
const COURIER = 'Courier New, Courier, monospace'
/** Fonts for templates, by short name: title/text. */
export const FACES = {
  arial: ARIAL, georgia: GEORGIA, verdana: VERDANA, tahoma: TAHOMA, trebuchet: TREBUCHET, times: TIMES, courier: COURIER,
  segoe: 'Segoe UI, Avenir Next, Helvetica Neue, Arial, sans-serif', light: 'Segoe UI Light, Avenir Next, Helvetica Neue, Arial, sans-serif',
  din: 'Bahnschrift, DIN Alternate, Franklin Gothic Medium, Arial, sans-serif', franklin: 'Franklin Gothic Medium, Avenir Next Condensed, Arial Narrow, Arial, sans-serif',
  gill: 'Gill Sans MT, Gill Sans, Candara, Trebuchet MS, sans-serif', candara: 'Candara, Optima, Gill Sans, Trebuchet MS, sans-serif', corbel: 'Corbel, Lucida Grande, Verdana, sans-serif',
  didone: 'Bodoni MT, Didot, Baskerville, Georgia, serif', sitka: 'Sitka Banner, Baskerville, Palatino Linotype, Georgia, serif', constantia: 'Constantia, Hoefler Text, Georgia, serif',
  slab: 'Rockwell, Roboto Slab, Cambria, Georgia, serif', copper: 'Copperplate Gothic Light, Copperplate, Georgia, serif', ink: 'Ink Free, Bradley Hand, Segoe Print, cursive',
  code: 'Cascadia Mono, SF Mono, Menlo, Consolas, Courier New, monospace',
  black: 'Arial Black, Arial, sans-serif', impact: 'Impact, Haettenschweiler, Arial Narrow Bold, sans-serif', palatino: 'Palatino Linotype, Book Antiqua, Palatino, serif',
  humanist: 'Open Sans, Segoe UI, sans-serif', grotesk: 'Manrope, Segoe UI, sans-serif', condensed: 'Bebas Neue, Impact, sans-serif', rounded: 'Poppins, Century Gothic, sans-serif',
  gothic: 'Century Gothic, Futura, Avenir, sans-serif', script: 'Segoe Script, Bradley Hand, Brush Script MT, cursive', mono: 'Consolas, Menlo, Courier New, monospace',
  cooper: 'Cooper Black, Rockwell Extra Bold, Arial Rounded MT Bold, Georgia, serif',
}

/** A title font and the font it is set with. Each stack ends in close matches for where the first is missing. */
export const FONT_PAIRS: readonly { id: string; name: string; title: string; text: string }[] = [
  { id: 'segoe', name: 'Segoe UI', title: FACES.segoe, text: FACES.segoe },
  { id: 'gothic', name: 'Century Gothic', title: FACES.gothic, text: FACES.segoe },
  { id: 'gill', name: 'Gill Sans', title: FACES.gill, text: FACES.gill },
  { id: 'candara', name: 'Candara', title: FACES.candara, text: FACES.candara },
  { id: 'din', name: 'Bahnschrift', title: FACES.din, text: FACES.segoe },
  { id: 'franklin', name: 'Franklin Gothic', title: FACES.franklin, text: FACES.corbel },
  { id: 'bodoni', name: 'Bodoni', title: FACES.didone, text: FACES.corbel },
  { id: 'sitka', name: 'Sitka', title: FACES.sitka, text: FACES.candara },
  { id: 'palatino', name: 'Palatino', title: FACES.palatino, text: FACES.palatino },
  { id: 'constantia', name: 'Constantia', title: FACES.constantia, text: FACES.corbel },
  { id: 'rockwell', name: 'Rockwell', title: FACES.slab, text: FACES.segoe },
  { id: 'copperplate', name: 'Copperplate', title: FACES.copper, text: FACES.candara },
  { id: 'black', name: 'Arial Black', title: FACES.black, text: ARIAL },
  { id: 'impact', name: 'Impact', title: FACES.impact, text: FACES.segoe },
  { id: 'script', name: 'Segoe Script', title: FACES.script, text: FACES.corbel },
  { id: 'ink', name: 'Ink Free', title: FACES.ink, text: FACES.candara },
  { id: 'cascadia', name: 'Cascadia Mono', title: FACES.code, text: FACES.segoe },
  // The two that every computer and phone has.
  { id: 'plain', name: 'Arial', title: ARIAL, text: ARIAL },
  { id: 'literary', name: 'Georgia', title: GEORGIA, text: GEORGIA },
]

/** No longer offered, but still drawn for signatures saved with them. */
const RETIRED_PAIRS: typeof FONT_PAIRS = [
  { id: 'editorial', name: 'Georgia, Arial', title: GEORGIA, text: ARIAL },
  { id: 'friendly', name: 'Trebuchet', title: TREBUCHET, text: TREBUCHET },
  { id: 'wide', name: 'Verdana', title: VERDANA, text: VERDANA },
  { id: 'neat', name: 'Tahoma', title: TAHOMA, text: TAHOMA },
  { id: 'formal', name: 'Times', title: TIMES, text: TIMES },
  { id: 'typed', name: 'Courier', title: COURIER, text: ARIAL },
]

export const fontPair = (id: unknown) => FONT_PAIRS.find(p => p.id === id) ?? RETIRED_PAIRS.find(p => p.id === id)
export const fontsFor = (pair: string | undefined, own: TemplateManifest['fonts']) => fontPair(pair) ?? own
export { ARIAL, GEORGIA, TREBUCHET, VERDANA }

/** True when a chosen text colour had to be darkened to be read on white. */
export function isPale(choice: PaletteChoice | undefined, own: TemplateManifest['colors']) {
  if (choice?.id !== CUSTOM) return false
  const raw = rawColors(choice, own)
  return contrast(raw.ink, '#ffffff') < 7 || contrast(raw.link, '#ffffff') < 4.5
}
