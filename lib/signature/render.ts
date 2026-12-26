/**
 * Draws a signature as email HTML: tables, inline styles and system fonts only.
 * Padding is on cells, never on divs or links, because Outlook ignores it there.
 */
import { DARK_PAGE, blocksFor, colorsFor, colorsOn, fontsFor, type Blocks, type Colors } from './brand'
import { mix, onColor, readable } from './color'
import { FIT } from './fit'
import { isJoined, letters, mirror, readsRtl, unspaced } from './mirror'
import { getTemplate, readSettings } from './registry'
import type { ContactItem, CountSlot, FormatKey, LinkItem, LinkStyle, PhotoShape, Platform, Section, SectionContent, SectionType, SettingValues, SignatureDoc, TemplateManifest } from './types'

export interface RenderOptions {
  /** Preview only: names each part, so a click on it opens its fields. Never copied. */
  mark?: boolean
  /** Preview only: a likeness of dark mode. */
  dark?: boolean
  /** Preview only: pictures blocked, as many inboxes do at first. */
  noImages?: boolean
  /** Where the icon pictures are: this site for previews, the public copy for anything that is sent. */
  icons?: string
  /** Preview only: artwork stands still, for people who asked their device for less movement. */
  still?: boolean
  /** Previews of a design: without the line that says where it was made. */
  bare?: boolean
  /** Preview only: a banner newer than the one the browser remembers at its address. */
  banner?: string
}

/** Mail apps show no SVG and cannot reach a page on your computer, so sent icons are PNGs at a public address: this repository's `public/i`, once pushed. */
export const ICON_HOST = process.env.NEXT_PUBLIC_ICON_HOST || 'https://cdn.jsdelivr.net/gh/blazeyy-exe/email-signature-builder@main/public/i/'
export const LOCAL_ICONS = '/i/'
/** Where "Made with" leads. next.config.mjs fills it in while building; empty when the site has no public address yet. */
export const HOME = process.env.NEXT_PUBLIC_HOME || ''
/** Each site's file, and the colour it is known by. */
export const LOGO: Record<Platform, [file: string, color?: string]> = { LinkedIn: ['in', '#0a66c2'], GitHub: ['gh', '#24292f'], Instagram: ['ig', '#e1306c'], Facebook: ['f', '#0866ff'], X: ['x', '#0f1419'], YouTube: ['yt', '#ff0000'], TikTok: ['tt', '#111111'], Threads: ['th', '#101010'], Behance: ['be', '#1769ff'], Dribbble: ['dr', '#ea4c89'], WhatsApp: ['wa', '#1da851'], Website: ['web'] }
const SIGN: Record<ContactItem['kind'], string> = { Email: 'mail', Phone: 'tel', Mobile: 'mob', WhatsApp: 'wa', Website: 'web', Address: 'pin', Other: 'etc' }

export const esc = (v: string) => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
/** A long address may turn to a second line before its "@" or a dot, rather than in the middle of a word. Its ending stays with what is before it while that is short. */
const breakable = (v: string) => {
  if (v.length <= 18) return esc(v)
  const [local, domain] = v.includes('@') ? v.split('@') : ['', v]
  const parts = (s: string, room: number) => (s.length > room ? esc(s).replace(/(?!^)\.(?=[^.]{2})/g, '<wbr>.') : esc(s))
  return local ? `${parts(local, 14)}<wbr>@${parts(domain, 18)}` : parts(domain, 18)
}
const lines = (v: string) => esc(v.trim()).replace(/\r?\n/g, '<br>')

/** A web address as typed ("example.com" too), or empty when it is not one. */
export function webUrl(value: string): string {
  const v = value.trim()
  if (!v || /\s/.test(v)) return ''
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(v) && !/^[^/]+\.[^/]+:\d+/.test(v) ? v : `https://${v}`
  try {
    const url = new URL(withScheme)
    return (url.protocol === 'https:' || url.protocol === 'http:') && url.hostname.includes('.') ? url.href : ''
  } catch {
    return ''
  }
}
/** A WhatsApp number with its country code, or an address on its site, as a link that opens the chat. Empty when it is neither. */
export function whatsapp(value: string): string {
  const v = value.trim()
  if (/^(https?:\/\/)?([a-z]+\.)?(wa\.me|whatsapp\.com)\//i.test(v)) return webUrl(v)
  const number = /^(?:\+|00)([1-9]\d{7,14})$/.exec(v.replace(/\(0\)/, '').replace(/[\s().\-\u2010-\u2015]/g, ''))?.[1]
  return number ? `https://wa.me/${number}` : ''
}
/** Where a social link leads, or empty while it is not complete. */
export const linkUrl = ({ platform, url }: Pick<LinkItem, 'platform' | 'url'>) => (platform === 'WhatsApp' ? whatsapp(url) : webUrl(url))
/** Where a counted link leads: through this site, once this site knows the address. */
const counted = (doc: SignatureDoc, slot: CountSlot, href: string) => {
  const c = doc.counts?.[slot]
  return HOME && c?.on && c.url === href ? `${HOME.replace(/\/+$/, '')}/go/${c.id}` : href
}
/** The buttons that have both words and an address. */
export function buttonsOf(doc: SignatureDoc) {
  const s = doc.sections.find(s => s.type === 'button')
  if (!s?.visible) return []
  const { second, ...first } = s.content
  return ([['button', first], ['second', second]] as const).flatMap(([slot, b]) => {
    const href = b ? webUrl(b.url) || mailto(b.url) : ''
    return b?.label.trim() && href ? [{ slot, label: b.label.trim(), href: counted(doc, slot, href) }] : []
  })
}
const mailto = (v: string) => (/^mailto:/i.test(v.trim()) ? v.trim() : '')
const displayUrl = (v: string) => v.trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

const TILE: Record<Platform, string> = { LinkedIn: 'in', GitHub: 'gh', Instagram: 'ig', Facebook: 'f', X: 'X', YouTube: 'yt', TikTok: 'tt', Threads: '@', Behance: 'be', Dribbble: 'dr', WhatsApp: 'wa', Website: 'w' }
const LETTER: Record<ContactItem['kind'], string> = { Email: 'E', Phone: 'P', Mobile: 'M', WhatsApp: 'WA', Website: 'W', Address: 'A', Other: '' }
const SPACING = { compact: 0.6, regular: 1, airy: 1.5 }

const table = (rows: string, attrs = '') => `<table cellpadding="0" cellspacing="0" role="none"${attrs}>${rows}</table>`

/**
 * Columns that fill a wide card to the last pixel narrow with it, so a message
 * a little narrower does not drop one of them. On a phone they keep their own
 * widths and stack, as they do where `min` is not known.
 */
const supple = (html: string) => {
  const starts: number[] = []
  let depth = 0, end = 0
  for (const m of html.matchAll(/<(\/?)table\b/g)) {
    if (m[1]) { if (--depth === 0) end = m.index + 8 } else if (depth++ === 0) { if (m.index !== end) return html; starts.push(m.index) }
  }
  if (starts.length < 2 || end !== html.length) return html
  const parts = starts.map((at, i) => html.slice(at, starts[i + 1]))
  const widths = parts.map(t => Number(/^<table[^>]* align="left" width="(\d+)" style="display:inline-table;float:none;vertical-align:\w+;width:\1px;/.exec(t)?.[1]))
  const sum = widths.reduce((a, w) => a + w, 0)
  if (!(sum > 560 && sum <= 600)) return html
  return parts.map((t, i) => t.replace(`;width:${widths[i]}px;`, all => `${all}width:min(${widths[i]}px,max(${Math.floor((widths[i] / sum) * 10000) / 100}%,(540px - 100%)*999));`)).join('')
}

type ContactLook = 'line' | 'stack' | 'letters' | 'labels' | 'two' | 'badges' | 'caps'
export interface Look {
  draw?: Partial<Record<SectionType, () => string>>
  contact?: ContactLook
  separator?: string
  /** Words, buttons and so on wrapped round the drawn section. */
  before?: Partial<Record<SectionType, string>>
  after?: Partial<Record<SectionType, string>>
  identity?: () => string
}

export interface Box {
  /** Fills the box; everything drawn inside is recoloured to read on it. */
  bg?: string
  /** Fades toward this colour. Outlook shows plain `bg`. */
  fade?: string
  pad?: string; css?: string; w?: number | string; h?: number; radius?: number | string; border?: string
  align?: 'left' | 'center' | 'right'; valign?: 'top' | 'middle' | 'bottom'
  span?: number
  /** Drawn even when empty. */
  keep?: boolean
  full?: boolean
  mark?: string
}
export interface Ident {
  /** Times the name size chosen. */
  k?: number
  /** Px its longest word may take, where a long one would push the signature past a phone's edge. */
  room?: number
  css?: string; color?: string
  role?: 'line' | 'two' | 'caps' | 'none'
  roleColor?: string; join?: string
}
/** One picture drawn in CSS: image, position, size. Gmail allows only one to a cell. */
export type Layer = readonly [image: string, place: string, size: string]
type Draw = string | (() => string)

export class Pen {
  /** The colours for whatever is being drawn on now. */
  c: Colors
  /** The blocks of colour. */
  readonly k: Blocks
  /** Sections and the logo already placed; the rest follow below the design. */
  readonly drawn = new Set<string>()
  private align = ''
  private back: string
  readonly font: { title: string; text: string }
  readonly s: SettingValues
  readonly t: TemplateManifest
  private density: number
  /** Reads from right to left: the name and the role and organization that go with it are all in such a script. A name alone stays in its place. */
  readonly rtl: boolean
  constructor(readonly doc: SignatureDoc, readonly o: RenderOptions) {
    this.t = getTemplate(doc.template)
    this.c = colorsFor(doc.palette, this.t.colors, o.dark)
    this.back = o.dark ? DARK_PAGE : '#ffffff'
    this.k = blocksFor(doc.palette, this.t.colors)
    this.font = fontsFor(doc.fontPair, this.t.fonts)
    this.s = readSettings(this.t, doc.templateSettings[this.t.id])
    this.density = SPACING[doc.style.spacing]
    if (doc.style.align) this.align = ` align="${doc.style.align}"`
    const who = doc.sections.find(s => s.type === 'identity')?.content
    this.rtl = !!who && !!(who.title.trim() || who.organization.trim()) && [who.name, who.title, who.organization].filter(v => v.trim()).every(readsRtl)
  }
  px = (n: number) => Math.round(n * this.density)
  /** Marks a part for the preview. */
  mark = (section: string, field?: string) => (this.o.mark ? ` data-s="${section}"${field ? ` data-f="${field}"` : ''}` : '')
  css = (size: number, color = this.c.muted, extra = '', font = this.font.text) =>
    `font-family:${font};font-size:${size}px;line-height:${Math.round(size * 1.5)}px;color:${color};${extra}`
  row = (html: string, top = 0, css = '', attrs = '') => (html ? `<tr><td${attrs}${this.align} style="padding:${this.px(top)}px 0 0 0;${css}">${html}</td></tr>` : '')
  link = (href: string, html: string, color = this.c.link) => `<a href="${esc(href)}" style="color:${color};text-decoration:none;">${html}</a>`
  section = <T extends SectionType>(type: T) => this.doc.sections.find(s => s.type === type && s.visible && this.t.supports.includes(type)) as Extract<Section, { type: T }> | undefined

  /** An icon in white or near-black, whichever is closer to `color`. `alt` shows while pictures are blocked. */
  private icon(file: string, size: number, color: string, alt: string) {
    if (this.o.noImages) return alt
    return `<img src="${this.o.icons ?? ICON_HOST}${file}-${onColor(color) === '#ffffff' ? 'k' : 'w'}.png" alt="${alt}" width="${size}" height="${size}" style="border:0;vertical-align:middle;" />`
  }
  sign = (kind: ContactItem['kind'], size: number, color: string) => this.icon(SIGN[kind], size, color, '')
  logoOf = (platform: Platform, size: number, color: string) => this.icon(LOGO[platform][0], size, color, TILE[platform])

  /* ---- artwork ---- */

  /** What lies behind the artwork: its own colour, or with a chosen palette the one its white drawing sits on. */
  get artBack() { return this.doc.palette ? this.k.deep : this.t.art!.colors[0] }
  /** The moving picture. `fill` stretches it across whatever holds it. */
  art(o: { w?: number; h?: number; fill?: boolean; radius?: string } = {}) {
    const a = this.t.art!
    this.drawn.add('art')
    const w = o.w ?? a.w, h = o.h ?? a.h
    if (this.o.noImages || this.doc.style.noArt) return ''
    // As wide as its cell, yet asking for little, so it never widens a narrow signature.
    const size = o.fill ? `width:120px;min-width:100%;height:${h}px;object-fit:cover;` : `width:${w}px;max-width:100%;height:auto;`
    return `<img${this.mark('art')} src="${this.o.icons ?? ICON_HOST}m/${a.file}${this.doc.palette ? '-n' : ''}.${this.o.still || this.doc.style.still ? 'png' : 'gif'}" alt="" width="${o.fill ? 320 : w}" height="${h}"${this.o.icons ? ' loading="lazy"' : ''} style="display:block;${size}${o.radius ? `border-radius:${o.radius};` : ''}" />`
  }
  /** The artwork on a small block of its own. */
  tile = (radius: number | string = 0) => this.box({ bg: this.artBack, radius, css: 'font-size:0;line-height:0;' }, () => this.art({ radius: typeof radius === 'number' ? `${radius}px` : radius }))
  /** The artwork as a row right across. */
  artRow(o: { h?: number; radius?: string; top?: number } = {}) {
    if (this.doc.style.noArt) { this.drawn.add('art'); return '' }
    const h = o.h ?? this.t.art!.h, r = o.radius ? `border-radius:${o.radius};` : ''
    return `${o.top ? this.gap(o.top) : ''}<tr><td bgcolor="${this.artBack}" style="${r}font-size:0;line-height:0;">${this.art({ fill: true, ...o }) || '&nbsp;'}</td></tr>`
  }
  /** Lays the card under a finished design and sets the artwork along its edge. */
  staged(body: string, back: string | undefined) {
    const s = this.t.stage, a = this.drawn.has('art') || this.doc.style.noArt ? undefined : this.t.art
    if (!s && !a) return body
    const r = s?.radius ?? 0, px = (on: boolean) => (on && r ? `${r}px` : '0')
    const place = a?.place, joined = place && !a.gap
    const corners = (tl: boolean, tr: boolean, br: boolean, bl: boolean) => (r ? `${px(tl)} ${px(tr)} ${px(br)} ${px(bl)}` : '')
    const top = joined && place === 'top', bottom = joined && place === 'bottom', left = joined && place === 'left', right = joined && place === 'right'
    const edge = back === '#ffffff' ? `border:1px solid ${mix(this.k.fill, '#ffffff', 0.72)};` : ''
    const shape = corners(!top && !left, !top && !right, !bottom && !right, !bottom && !left)
    const main = `<td${back ? ` bgcolor="${back}"` : ''} style="vertical-align:middle;padding:${s ? this.px(s.pad) : 0}px${s?.pad ? ` ${s.pad + 2}px` : ''};${back ? `background-color:${back};` : ''}${edge}${shape ? `border-radius:${shape};` : ''}">${body}</td>`
    const wide = this.t.wide ? ` width="${this.t.wide}" style="width:100%;max-width:${this.t.wide}px;border-collapse:separate;"` : ' style="border-collapse:separate;"'
    if (!a) return table(`<tr>${main}</tr>`, wide)
    if (place === 'left' || place === 'right') {
      const side = `<td bgcolor="${this.artBack}" width="${a.w}" align="center" style="vertical-align:${LOW.has(a.scene) ? 'bottom' : 'middle'};width:${a.w}px;min-width:${Math.round(a.w * 0.7)}px;background-color:${this.artBack};border-radius:${left ? corners(true, false, false, true) || 0 : corners(false, true, true, false) || 0};font-size:0;line-height:0;">${this.art() || '&nbsp;'}</td>`
      return table(`<tr>${left ? side + main : main + side}</tr>`, wide)
    }
    const strip = this.artRow({ radius: a.gap ? `${Math.min(6, a.h / 2)}px` : place === 'top' ? corners(true, true, false, false) : corners(false, false, true, true) })
    const gap = a.gap ? this.gap(a.gap) : ''
    return table(place === 'top' ? `${strip}${gap}<tr>${main}</tr>` : `<tr>${main}</tr>${gap}${strip}`, wide)
  }

  /* ---- building blocks ---- */

  /** Draws on a block of colour. */
  on<T>(back: string, draw: () => T): T {
    const before = [this.c, this.back] as const
    this.c = colorsOn(back, this.doc.palette, this.t.colors)
    this.back = back
    try { return draw() } finally { [this.c, this.back] = before }
  }
  /** Any colour, moved until it reads as text here. */
  read = (color: string) => readable(color, onColor(this.back), this.back)
  /** Draws with every line centred, or set to the right, unless a side was chosen for the whole signature. */
  aligned(side: 'center' | 'right' | 'left', draw: () => string) {
    if (this.doc.style.align) return draw()
    const before = this.align
    this.align = side === 'left' ? '' : ` align="${side}"`
    try { return draw() } finally { this.align = before }
  }
  cell(o: Box, draw: Draw = '') {
    const inner = () => (typeof draw === 'string' ? draw : o.align ? this.aligned(o.align, draw) : draw())
    const html = o.bg ? this.on(o.bg, inner) : inner()
    if (!html && !o.keep) return ''
    const size = (v: number | string) => (typeof v === 'number' ? `${v}px` : v)
    // Painting the same colour again would square off the card's round corners.
    const bg = o.bg === this.back && !o.fade ? undefined : o.bg
    // The far end of a fade must carry the same text as the near one.
    const fade = o.bg && o.fade && readable(o.fade, onColor(o.bg) === '#ffffff' ? '#000000' : '#ffffff', onColor(o.bg))
    return `<td${o.mark ? this.mark(o.mark) : ''}${o.span ? ` colspan="${o.span}"` : ''}${o.w ? ` width="${o.w}"` : ''}${o.h ? ` height="${o.h}"` : ''}${o.align ? ` align="${o.align}"` : ''}${bg ? ` bgcolor="${bg}"` : ''} style="vertical-align:${o.valign ?? 'top'};padding:${o.pad ?? '0'};${o.w ? `width:${size(o.w)};${typeof o.w === 'number' ? `min-width:${o.w}px;` : ''}` : ''}${o.h ? `height:${o.h}px;` : ''}${bg ? `background-color:${bg};` : ''}${fade ? `background-image:linear-gradient(100deg,${o.bg},${fade});` : ''}${o.border ? `border:${o.border};` : ''}${o.radius ? `border-radius:${size(o.radius)};` : ''}${html ? '' : 'font-size:0;line-height:0;'}${o.css ?? ''}">${html || '&nbsp;'}</td>`
  }
  line = (...cells: string[]) => (cells.some(Boolean) ? `<tr>${cells.join('')}</tr>` : '')
  stack = (...rows: string[]) => (rows.some(Boolean) ? table(rows.join('')) : '')
  /** A table as wide as what holds it. */
  full = (...rows: string[]) => (rows.some(Boolean) ? table(rows.join(''), ' width="100%"') : '')
  /** Cells that share their borders. */
  collapsed = (...rows: string[]) => table(rows.join(''), ' style="border-collapse:collapse;"')
  box(o: Box, draw: Draw) {
    const cell = this.cell(o, draw)
    return cell && table(`<tr>${cell}</tr>`, `${o.full ? ' width="100%"' : ''} style="border-collapse:separate;"`)
  }
  /** Colours side by side, across the full width. */
  strip = (colors: string[], h: number) => table(`<tr>${colors.map(c => `<td width="${Math.round(100 / colors.length)}%" height="${h}"${c ? ` bgcolor="${c}"` : ''} style="height:${h}px;${c ? `background-color:${c};` : ''}font-size:0;line-height:0;">&nbsp;</td>`).join('')}</tr>`, ' width="100%"')
  bar = (colors: string[], h: number, top = 0) => `<tr><td${this.mark('whole')} style="padding:${this.px(top)}px 0 0 0;">${this.strip(colors, h)}</td></tr>`
  /** A short block of colour. */
  dash = (w = 36, h = 3, color = this.c.fill, top = 9) => this.row(table(`<tr><td width="${w}" height="${h}" bgcolor="${color}" style="width:${w}px;height:${h}px;background-color:${color};font-size:0;line-height:0;">&nbsp;</td></tr>`), top)
  rule = (style = `1px solid ${this.c.line}`, top = 10) => `<tr><td style="padding:${this.px(top)}px 0 0 0;border-bottom:${style};font-size:0;line-height:0;">&nbsp;</td></tr>`
  gap = (h: number) => `<tr><td height="${h}" style="height:${h}px;font-size:0;line-height:0;">&nbsp;</td></tr>`
  say = (html: string, size = 13, color = this.c.muted, extra = '', top = 0, attrs = '') => this.row(html, top, this.css(size, color, extra), attrs)
  caps = (html: string, size = 10, color = this.c.muted, top = 0, spacing = 2, attrs = '', extra = '') => this.say(html, size, color, `text-transform:uppercase;letter-spacing:${spacing}px;${extra}`, top, attrs)
  /** The template's own words, as set. */
  word = (key: string) => esc(String(this.s[key] ?? '').trim())
  /** Repeats a sign in turn through some colours. */
  signs = (sign: string, count: number, colors: string[], size: number, spacing = 3) =>
    `<span style="font-family:Arial,sans-serif;font-size:${size}px;line-height:${Math.round(size * 1.2)}px;letter-spacing:${spacing}px;">${colors.length === 1 ? `<span style="color:${colors[0]};">${sign.repeat(count)}</span>` : Array.from({ length: count }, (_, i) => `<span style="color:${colors[i % colors.length]};">${sign}</span>`).join('')}</span>`
  /** A photo or name size, times `k`. */
  ps = (k: number) => Math.round(this.doc.style.photoSize * k)
  ns = (k: number) => Math.round(this.doc.style.nameSize * k)
  /** A name size, times `k`, that keeps the name's longest word within `room` px. */
  snug = (k: number, room: number) => {
    const words = (this.section('identity')?.content.name.trim() || 'Your name').split(/\s+/)
    return Math.max(13, Math.min(this.ns(k), Math.floor(room / (0.6 * Math.max(...words.map(w => [...w].length))))))
  }

  /** What was chosen for one piece of writing, laid over the design's own look. A colour is moved until it reads here. */
  private worn(key: FormatKey) {
    const f = this.doc.formats?.[key]
    if (!f) return ''
    const css = (f.bold === undefined ? '' : `font-weight:${f.bold ? 'bold' : 'normal'};`) + (f.italic === undefined ? '' : `font-style:${f.italic ? 'italic' : 'normal'};`) + (f.underline ? 'text-decoration:underline;' : '') +
      (f.size && key !== 'contact' ? `font-size:${f.size}%;line-height:1.3;` : '') + (f.color ? `color:${this.read(f.color)};` : '')
    return css && ` style="${css}"`
  }
  private dressed = (key: FormatKey, html: string) => { const css = this.worn(key); return css ? `<span${css}>${html}</span>` : html }
  /** The side chosen for one piece of writing. */
  private keeps = (key: FormatKey) => { const side = this.doc.formats?.[key]?.align; return side ? ` align="${side}"` : '' }

  /** One of the identity fields as marked text, or empty. */
  field(key: 'name' | 'title' | 'organization') {
    const v = this.section('identity')?.content[key].trim() || (key === 'name' ? 'Your name' : '')
    return v && `<span${this.mark('identity', `identity-${key}`)}${this.worn(key)}>${esc(v)}</span>`
  }
  aside() {
    const pronouns = this.section('identity')?.content.pronouns.trim()
    return pronouns ? ` <span${this.mark('identity', 'identity-pronouns')} style="font-family:${this.font.text};font-size:12px;font-weight:normal;font-style:normal;letter-spacing:0;text-transform:none;color:${this.c.muted};">(${esc(pronouns)})</span>` : ''
  }
  /** First names, and the last one. */
  names(): [string, string] {
    const parts = (this.section('identity')?.content.name.trim() || 'Your name').split(/\s+/)
    const last = parts.length > 1 ? parts.pop()! : ''
    const m = (v: string) => v && `<span${this.mark('identity', 'identity-name')}${this.worn('name')}>${esc(v)}</span>`
    return [m(parts.join(' ')), m(last)]
  }
  ident(o: Ident = {}) {
    const color = o.roleColor ?? this.c.muted
    const name = this.name(this.snug((o.k ?? 1) * 1.14, o.room ?? Infinity), `font-weight:bold;color:${o.color ?? this.c.ink};${o.css ?? ''}`)
    if (o.role === 'none') return name
    if (o.role === 'two') return name + this.say(this.field('title'), 13, o.roleColor ?? this.c.accent, 'font-weight:bold;', 2) + this.say(this.field('organization'), 13, this.c.ink, 'font-weight:bold;')
    const joined = [this.field('title'), this.field('organization')].filter(Boolean).join(o.join ?? (o.role === 'caps' ? ' &nbsp;&middot;&nbsp; ' : ', '))
    return name + (o.role === 'caps' ? this.caps(joined, 10, o.roleColor ?? this.c.accent, 5, 1.8, '', 'font-weight:bold;') : this.say(joined, 13, color, '', 2))
  }
  /** Some of the visible sections, in the order chosen. */
  part = (look: Look, ...only: SectionType[]) => this.stack(this.flow(look, only))
  /** Only the preview needs the extra tag. */
  private wrap = (mark: string, html: string) => (mark ? `<span${mark}>${html}</span>` : html)
  /** Contact details, ready to place. */
  items() {
    this.drawn.add('contact')
    const items = (this.section('contact')?.content.items ?? []).filter(i => i.value.trim())
    // An address a little too long for the design's column makes all the details a little smaller, so it stays on one line.
    const room = FIT[this.t.id], longest = Math.max(0, ...items.filter(i => i.kind === 'Email' || i.kind === 'Website').map(i => (i.kind === 'Website' ? displayUrl(i.value) : i.value.trim()).length))
    const chosen = this.doc.formats?.contact?.size ?? 100
    const size = room && longest * chosen > room * 100 ? Math.min(chosen, Math.max(86, Math.floor((room / longest) * 100))) : chosen
    return items.map(i => ({ kind: i.kind, letter: LETTER[i.kind] || '+', html: this.wrap(`${this.mark('contact', `contact-${i.id}`)}${size !== 100 ? ` style="font-size:${size}%;"` : ''}`, this.contactValue(i)) }))
  }
  /** Social links, ready to place. */
  socials(color = this.c.link) {
    this.drawn.add('links')
    return (this.section('links')?.content.items ?? []).filter(i => linkUrl(i))
      .map(i => ({ platform: i.platform, short: TILE[i.platform], href: esc(linkUrl(i)), mark: this.mark('links', `links-${i.id}`), html: this.wrap(this.mark('links', `links-${i.id}`), this.link(linkUrl(i), i.platform, color)) }))
  }
  /** What a banner says: its own headline, else the tagline, else the organization. */
  headline() {
    const own = this.word('headline')
    if (own) return `<span${this.mark('whole', 'setting-headline')}>${own}</span>`
    const quote = this.section('quote')?.content.text.trim()
    this.drawn.add('quote')
    if (quote) return `<span${this.mark('quote', 'quote-text')}${this.worn('quote')}>${lines(quote)}</span>`
    const i = this.section('identity')?.content
    return `<span${this.mark('whole', 'setting-headline')}>${esc(i?.organization.trim() || i?.name.trim() || 'Your headline')}</span>`
  }
  /** A headline on a block, with the button beside it. */
  banner(o: Box & { size?: number; text?: string } = {}) {
    const size = o.size ?? 18
    return this.box({ bg: this.k.fill, pad: '16px 20px', full: true, mark: 'whole', ...o }, () => {
      const words = `<td style="vertical-align:middle;font-family:${this.font.title};font-size:${size}px;line-height:${Math.round(size * 1.25)}px;font-weight:bold;color:${this.c.ink};${o.text ?? ''}">${this.headline()}</td>`
      const button = this.action()
      return this.full(`<tr>${words}${button ? `<td align="right" style="vertical-align:middle;padding-left:16px;">${button}</td>` : ''}</tr>`)
    })
  }

  /* ---- parts ---- */

  name(size = this.doc.style.nameSize, css = `font-weight:bold;color:${this.c.ink};`) {
    return this.row(this.field('name') + this.aside(), 0,
      `font-family:${this.font.title};font-size:${size}px;line-height:${Math.round(size * 1.25)}px;${css}`)
  }
  role(join = ', ', css = this.css(14)) {
    return this.row([this.field('title'), this.field('organization')].filter(Boolean).join(join), 2, css)
  }
  /** Addresses and numbers run left to right in every language. */
  contactValue = (i: ContactItem) => this.dressed('contact', this.rtl && i.kind !== 'Address' && i.kind !== 'Other' ? `<span dir="ltr">${this.valueOf(i)}</span>` : this.valueOf(i))
  private valueOf(i: ContactItem) {
    const v = i.value.trim(), own = this.doc.formats?.contact?.color, color = own && this.read(own)
    // A number is read in one go, so it stays on one line.
    const number = () => (v.length <= 24 ? esc(v).replace(/ /g, '&nbsp;') : esc(v))
    if (i.kind === 'Email') return isEmail(v) ? this.link(`mailto:${v}`, breakable(v), color) : esc(v)
    if (i.kind === 'WhatsApp') return whatsapp(v) ? this.link(whatsapp(v), /^[+0]/.test(v) ? number() : breakable(displayUrl(v)), color) : esc(v)
    if (i.kind === 'Phone' || i.kind === 'Mobile') {
      const digits = v.replace(/[^\d+]/g, '')
      return digits.length > 4 ? this.link(`tel:${digits}`, number(), color ?? this.c.muted) : number()
    }
    if (i.kind === 'Website') return webUrl(v) ? this.link(webUrl(v), breakable(displayUrl(v)), color) : esc(v)
    return esc(v)
  }
  /** Beside a photo there is less room, and a phone has none to spare. */
  wide = (look: ContactLook, narrow: ContactLook) => (this.t.photo !== 'none' && this.doc.photo.visible && this.face() ? narrow : look)
  contact(look: ContactLook, separator = '·') {
    this.drawn.add('contact')
    if (look === 'two') look = this.wide('two', 'stack')
    const items = (this.section('contact')?.content.items ?? []).filter(i => i.value.trim())
    const size = this.doc.formats?.contact?.size
    const one = (i: ContactItem) => `<span${this.mark('contact', `contact-${i.id}`)}${size ? ` style="font-size:${size}%;line-height:1.4;"` : ''}>${this.contactValue(i)}</span>`
    if (!items.length) return ''
    if (look === 'line') return this.row(items.map(one).join(` <span style="color:${this.c.accent};">&nbsp;${separator}&nbsp;</span> `), 8, this.css(13))
    if (look === 'stack') return items.map((i, n) => this.row(one(i), n ? 2 : 8, this.css(13))).join('')
    if (look === 'two' || look === 'caps') {
      const pairs: string[] = []
      const cell = (i: ContactItem | undefined, first: boolean) => i ? `<td style="vertical-align:top;padding:${this.px(3)}px ${first ? 20 : 0}px 0 0;${this.css(13)}">${look === 'caps' ? `<span style="font-size:10px;line-height:14px;letter-spacing:1px;text-transform:uppercase;color:${this.c.accent};">${i.kind === 'Other' ? 'Also' : i.kind}</span><br>` : ''}${one(i)}</td>` : ''
      for (let n = 0; n < items.length; n += 2) pairs.push(`<tr>${cell(items[n], true)}${cell(items[n + 1], false)}</tr>`)
      return this.row(table(pairs.join('')), 6)
    }
    if (look === 'badges')
      return this.row(table(items.map(i => `<tr><td style="padding:${this.px(4)}px 7px 0 0;">${table(`<tr><td width="20" height="20" align="center" bgcolor="${this.c.fill}" style="width:20px;min-width:20px;height:20px;background-color:${this.c.fill};border-radius:10px;font-size:10px;line-height:20px;">${this.sign(i.kind, 11, this.c.onFill) || '&nbsp;'}</td></tr>`)}</td><td style="padding:${this.px(4)}px 0 0 0;${this.css(13)}">${one(i)}</td></tr>`).join('')), 6)
    const rows = items.map(i => {
      const label = look === 'letters' ? LETTER[i.kind] : i.kind === 'Other' ? '' : i.kind
      return `<tr><td style="padding:${this.px(2)}px 10px 0 0;vertical-align:top;white-space:nowrap;${this.css(13, this.c.accent, look === 'letters' ? 'font-weight:bold;' : '')}">${label}</td><td style="padding:${this.px(2)}px 0 0 0;vertical-align:top;${this.css(13)}">${one(i)}</td></tr>`
    }).join('')
    return this.row(table(rows), 7)
  }
  links(style: LinkStyle = this.doc.style.linkStyle ?? this.t.linkStyle, separator = '·') {
    this.drawn.add('links')
    const items = (this.section('links')?.content.items ?? []).filter(i => linkUrl(i))
    if (!items.length) return ''
    const marks = (id: string) => this.mark('links', `links-${id}`)
    if (style === 'text')
      return this.row(items.map(i => `<span${marks(i.id)}>${this.link(linkUrl(i), i.platform)}</span>`).join(` <span style="color:${this.c.accent};">&nbsp;${separator}&nbsp;</span> `), 8, this.css(13))
    const cell = (i: (typeof items)[number], last: boolean) => {
      const tile = style !== 'pills'
      const ring = style === 'outline'
      // Dark mode turns the page dark but not pictures, so a ring on the page brings its own white.
      const onPage = ring && (this.back === DARK_PAGE || this.back === '#ffffff')
      const own = style === 'brand' ? LOGO[i.platform][1] : undefined
      const fill = own ?? this.c.fill, color = own ? '#ffffff' : onPage ? '#1b1f24' : ring ? this.c.ink : this.c.onFill
      const inner = `<a href="${esc(linkUrl(i))}" title="${i.platform}" style="color:${color};text-decoration:none;${tile ? 'display:block;' : ''}">${tile ? this.logoOf(i.platform, 15, color) : `${this.o.noImages ? '' : `${this.logoOf(i.platform, 12, color)}&nbsp; `}${i.platform}`}</a>`
      return `<td${marks(i.id)}${ring ? '' : ` bgcolor="${fill}"`} align="center" style="${ring ? `border:1px solid ${this.c.accent};${onPage ? 'background:#ffffff;' : ''}` : `background:${fill};`}border-radius:${style === 'tiles' || style === 'brand' ? 6 : 14}px;${tile ? 'width:28px;min-width:24px;height:28px;' : 'padding:4px 12px;'}font-family:${this.font.text};font-size:12px;line-height:${tile ? 28 : 18}px;font-weight:bold;white-space:nowrap;">${inner}</td>${last ? '' : '<td style="width:6px;font-size:0;">&nbsp;</td>'}`
    }
    // Buttons stand side by side while there is room, and wrap where there is not.
    if (style === 'pills') return this.row(items.map(i => table(`<tr>${cell(i, true)}<td width="6" style="font-size:0;">&nbsp;</td></tr><tr><td colspan="2" height="6" style="font-size:0;line-height:6px;">&nbsp;</td></tr>`, ' align="left" style="display:inline-table;float:none;vertical-align:middle;border-collapse:separate;"')).join(''), 8)
    // Rows of eight, so a phone never has to scroll sideways.
    const per = 8
    const rows: string[] = []
    for (let n = 0; n < items.length; n += per) rows.push(this.row(table(`<tr>${items.slice(n, n + per).map((i, k, all) => cell(i, k === all.length - 1)).join('')}</tr>`), n ? 6 : 10))
    return rows.join('')
  }
  signoff() {
    const text = this.section('signoff')?.content.text ?? ''
    return text.trim() ? this.row(this.dressed('signoff', lines(text)), 0, this.css(14, this.c.ink, `padding-bottom:${this.px(12)}px;`), this.mark('signoff', 'signoff-text') + this.keeps('signoff')) : ''
  }
  quote() {
    // A banner without a headline of its own says the tagline instead.
    if ('headline' in this.s && !this.word('headline')) return ''
    this.drawn.add('quote')
    const text = this.section('quote')?.content.text ?? ''
    return text.trim() ? this.row(this.dressed('quote', lines(text)), 8, this.css(13, this.c.muted, 'font-style:italic;max-width:440px;'), this.mark('quote', 'quote-text') + this.keeps('quote')) : ''
  }
  button = (size = 13) => this.row(this.action(size), 12)
  private get buttons() { return this.t.supports.includes('button') ? buttonsOf(this.doc) : [] }
  /** Where the first button leads and what it says, for designs that draw their own. A second one follows the design. */
  goal() {
    this.drawn.add('button')
    const b = this.buttons[0]
    return b && { href: esc(b.href), label: esc(b.label), mark: this.mark('button', `${b.slot}-label`) }
  }
  /** The buttons side by side while there is room: the first filled, the second in outline. */
  action(size = 13) {
    this.drawn.add('button').add('second')
    return this.pressed(this.buttons, size)
  }
  /** The second button, where the design had room for only one. */
  extra = () => (this.drawn.has('second') ? '' : this.row(this.pressed(this.buttons.slice(1), 13, true), 10))
  private pressed(all: ReturnType<typeof buttonsOf>, size: number, plain = false) {
    const cell = (b: (typeof all)[number], n: number) => {
      const line = n > 0 || plain
      return `<td${this.mark('button', `${b.slot}-label`)}${line ? '' : ` bgcolor="${this.c.fill}"`} align="center" style="${line ? `border:1px solid ${this.c.accent};padding:7px 15px;` : `background:${this.c.fill};padding:8px 16px;`}border-radius:6px;font-family:${this.font.text};font-size:${size}px;line-height:18px;font-weight:bold;white-space:nowrap;"><a href="${esc(b.href)}" style="color:${line ? this.c.accent : this.c.onFill};text-decoration:none;">${esc(b.label)}</a></td>`
    }
    if (all.length < 2) return all.length ? table(`<tr>${cell(all[0], 0)}</tr>`, plain ? ' style="border-collapse:separate;"' : '') : ''
    return all.map((b, n) => table(`<tr>${cell(b, n)}<td width="8" style="font-size:0;">&nbsp;</td></tr><tr><td colspan="2" height="6" style="font-size:0;line-height:6px;">&nbsp;</td></tr>`, ' align="left" style="display:inline-table;float:none;vertical-align:middle;border-collapse:separate;"')).join('')
  }
  note() {
    const text = this.section('note')?.content.text ?? ''
    return text.trim() ? this.row(this.dressed('note', lines(text)), 12, this.css(11, this.c.muted, 'max-width:480px;'), this.mark('note', 'note-text') + this.keeps('note')) : ''
  }
  identity = () => this.name() + this.role()
  /** The banner, at an address whose picture can change. It takes its height from the picture, so taking it down leaves no gap. */
  hosted() {
    const b = this.doc.banner
    const src = b?.visible ? webUrl(b.url) : ''
    if (!b || !src) return ''
    const w = Math.min(this.t.wide ?? 480, 600), alt = b.alt.trim() || b.headline.trim(), href = counted(this.doc, 'banner', webUrl(b.link))
    const img = `<img src="${esc(this.o.banner ?? src)}" alt="${esc(alt)}" width="${w}" style="display:block;width:100%;max-width:${w}px;height:auto;border:0;border-radius:10px;" />`
    return this.row(href ? `<a href="${esc(href)}" style="text-decoration:none;">${img}</a>` : img, 14, '', this.mark('banner'))
  }
  /** Says where it was made, under everything else, with the name in the studio's own blue. */
  made() {
    const look = `color:${this.o.dark ? '#7d9bff' : '#1f4dff'};font-weight:bold;text-decoration:none;`
    const name = HOME ? `<a href="${esc(HOME)}" style="${look}">Signature Studio</a>` : `<span style="${look}">Signature Studio</span>`
    return this.row(`Made with ${name}`, 10, this.css(12, this.c.muted))
  }

  /** The visible sections in the order chosen, except those the template places itself. */
  flow(look: Look = {}, only: readonly SectionType[] = ['identity', 'contact', 'links', 'quote', 'button']) {
    const draw: Record<SectionType, () => string> = {
      identity: look.identity ?? this.identity,
      contact: () => this.contact(look.contact ?? 'line', look.separator),
      links: () => this.links(undefined, look.separator),
      quote: () => this.quote(),
      button: () => this.button(),
      signoff: () => this.signoff(),
      note: () => this.note(),
    }
    return this.doc.sections
      .filter(s => s.visible && only.includes(s.type) && this.t.supports.includes(s.type))
      .map(s => {
        const html = (look.draw?.[s.type] ?? draw[s.type])()
        return html && (look.before?.[s.type] ?? '') + html + (look.after?.[s.type] ?? '')
      })
      .join('')
  }

  /* ---- pictures ---- */

  /** The first letters of the name, whole characters only. */
  initial = (count = 1) => esc(letters(this.section('identity')?.content.name.trim() || 'Your name').slice(0, count).join(''))
  /** The web address among the contact details, for show. */
  site = () => esc(displayUrl(this.section('contact')?.content.items.find(i => i.kind === 'Website')?.value ?? ''))
  /** The initials one by one. A letter with its marks, as in श्रे, stays whole. */
  marks = () => letters(this.initials().toUpperCase())
  initials(words = this.section('identity')?.content.name || 'Your name') {
    const parts = words.trim().split(/\s+/).filter(Boolean)
    return (letters(parts[0] ?? '')[0] ?? '') + (parts.length > 1 ? letters(parts[parts.length - 1])[0] : '')
  }
  /** Makes a picture lead where it was told to. */
  private leading = (section: 'photo' | 'logo', html: string, css = 'display:block;') => { const href = webUrl(this.doc[section].link ?? ''); return href ? `<a href="${esc(href)}" style="${css}text-decoration:none;">${html}</a>` : html }
  /** The border chosen for the photo. */
  private edge() {
    const e = this.doc.style.photoEdge
    return e ? `border:${e.width ? `${e.width}px solid ${e.color ?? this.c.accent}` : 0};box-sizing:border-box;` : ''
  }
  private monogram(section: 'photo' | 'logo', words: string, size: number, radius: string, css = '') {
    const text = this.initials(words).toUpperCase() || 'YN'
    const edge = section === 'photo' ? this.edge() : '', inside = size - (edge ? 2 * this.doc.style.photoEdge!.width : 0)
    return table(`<tr><td${this.mark(section, `${section}-url`)} width="${size}" height="${size}" align="center" bgcolor="${this.c.fill}" style="width:${size}px;min-width:${size}px;height:${size}px;background:${this.c.fill};border-radius:${radius};font-family:${this.font.title};font-size:${Math.round(size * 0.36)}px;line-height:${inside}px;font-weight:bold;color:${this.c.onFill};text-align:center;${css}${edge}">${this.leading(section, esc(text), `color:${this.c.onFill};`)}</td></tr>`)
  }
  /** The photo's address. A sample face is for previews on this site only, which are the ones that use its own icons. */
  private face = () => webUrl(this.doc.photo.url) || (this.o.icons && this.doc.photo.sample) || ''
  photo(size = this.doc.style.photoSize, shape: PhotoShape = this.t.photoShape ?? 'circle', own: { radius?: string; css?: string } = {}) {
    this.drawn.add('photo')
    const { alt, visible } = this.doc.photo
    if (!visible || this.t.photo === 'none') return ''
    const name = this.section('identity')?.content.name ?? ''
    const chosen = this.doc.style.photoShape
    const radius = (!chosen && own.radius) || { circle: '50%', rounded: '12px', square: '0' }[chosen ?? shape]
    const css = chosen ? '' : own.css ?? ''
    const src = this.face()
    if (!src) return this.t.photo === 'monogram' ? this.monogram('photo', name, size, radius, css) : ''
    const words = alt.trim() || name.trim() || 'Photo'
    if (this.o.noImages) return this.blocked('photo', words, size, size)
    return this.leading('photo', `<img${this.mark('photo', 'photo-url')} src="${esc(src)}" alt="${esc(words)}" width="${size}" height="${size}" style="display:block;width:${size}px;min-width:${size}px;height:${size}px;object-fit:cover;border-radius:${radius};border:0;${css}${this.edge()}" />`)
  }
  logo(width = 88) {
    this.drawn.add('logo')
    const { url, alt, visible } = this.doc.logo
    const scale = (this.doc.style.logoSize ?? 100) / 100
    width = Math.round(width * scale)
    if (!visible || this.t.logo === 'none') return ''
    const { organization, name } = this.section('identity')?.content ?? { organization: '', name: '' }
    const src = webUrl(url)
    if (!src) return this.t.logo === 'monogram' ? this.monogram('logo', organization || name, Math.round(64 * scale), '8px') : ''
    const words = alt.trim() || (organization.trim() ? `${organization.trim()} logo` : 'Logo')
    if (this.o.noImages) return this.blocked('logo', words, width, 40)
    return this.leading('logo', `<img${this.mark('logo', 'logo-url')} src="${esc(src)}" alt="${esc(words)}" width="${width}" style="display:block;width:${width}px;height:auto;border:0;" />`)
  }
  private blocked(section: 'photo' | 'logo', alt: string, w: number, h: number) {
    return table(`<tr><td${this.mark(section, `${section}-alt`)} width="${w}" height="${h}" style="width:${w}px;height:${h}px;border:1px solid ${this.c.line};${this.css(10)}line-height:13px;vertical-align:top;padding:3px;">${esc(alt)}</td></tr>`)
  }

  /** Cells side by side; empty ones take no room. */
  columns(cells: string[], gap = 18, align = 'top') {
    const shown = cells.filter(Boolean)
    if (shown.length < 2) return shown[0] ?? ''
    return table(`<tr>${shown.map((html, i) => `<td style="vertical-align:${align};${i < shown.length - 1 ? `padding-right:${gap}px;` : ''}">${html}</td>`).join('')}</tr>`)
  }
  /** Two sides with a line between them. */
  divided(left: string, right: string, line = `1px solid ${this.c.line}`) {
    if (!left || !right) return left || right
    return table(`<tr><td style="vertical-align:top;padding-right:18px;">${left}</td><td style="vertical-align:top;padding-left:18px;border-left:${line};">${right}</td></tr>`)
  }
  /** A wide card. It narrows with the message, and its columns then stack. */
  card(o: Box, layers: readonly Layer[], draw: () => string) {
    const inner = () => layers.reduceRight((html, [image, place, size]) => `<table cellpadding="0" cellspacing="0" role="none" width="100%"><tr><td style="background-image:${image};background-position:${place};background-size:${size};background-repeat:no-repeat;">${html}</td></tr></table>`, supple(draw()))
    return table(`<tr>${this.cell(o, inner)}</tr>`, ` width="${this.t.wide}" style="width:100%;max-width:${this.t.wide}px;border-collapse:separate;"`)
  }
  /** Blocks that fill the card between them, inside a row of their own. */
  side = (html: string) => supple(html)
  /** Stands beside the next one while there is room. Outlook goes by `align`, the others by the style. */
  block(w: number, o: Box, draw: Draw) {
    const cell = this.cell(o, draw)
    return cell && table(`<tr>${cell}</tr>`, ` align="left" width="${w}" style="display:inline-table;float:none;vertical-align:middle;width:${w}px;border-collapse:separate;"`)
  }
  logoRow = (top = 12) => this.row(this.logo(), top)
}

/** Scenes that stand on the ground. */
const LOW = new Set(['garden', 'equalizer', 'city', 'embers', 'books'])

const text = (v: string | boolean) => (typeof v === 'string' ? v.trim() : '')

const DRAW: Record<string, (p: Pen) => string> = {
  classic(p) {
    const rule = p.s.rule === 'bar'
      ? p.row(table(`<tr><td width="36" height="3" bgcolor="${p.c.fill}" style="width:36px;height:3px;background:${p.c.fill};font-size:0;line-height:3px;">&nbsp;</td></tr>`), 9)
      : p.s.rule === 'line' ? p.row('&nbsp;', 9, `border-bottom:1px solid ${p.c.fill};font-size:0;line-height:0;`) : ''
    return p.columns([p.photo(), table(p.flow({ after: { identity: rule } }) + p.logoRow())])
  },
  profile(p) {
    const body = table(p.flow() + p.logoRow())
    return p.columns(p.s.side === 'right' ? [body, p.photo()] : [p.photo(), body])
  },
  minimal(p) {
    const identity = () => p.name(14, `font-weight:${p.s.boldName ? 'bold' : 'normal'};color:${p.c.ink};`) + p.role(', ', p.css(14))
    return table(p.flow({ identity, contact: 'stack' }))
  },
  corporate(p) {
    const identity = () => {
      return p.name() + p.row(p.field('title'), 2, p.css(14)) +
        p.row(p.field('organization'), 6, p.css(12, p.c.accent, `font-weight:bold;${p.s.caps ? 'text-transform:uppercase;letter-spacing:1px;' : ''}`))
    }
    return p.divided(p.logo(), table(p.flow({ identity, contact: p.s.labels ? 'letters' : 'stack' })), `2px solid ${p.c.fill}`)
  },
  creator(p) {
    const identity = () => p.name(Math.round(p.doc.style.nameSize * 1.35), `font-weight:bold;letter-spacing:-0.5px;color:${p.c.accent};`) + p.role(' at ', p.css(15, p.c.ink))
    const heading = text(p.s.linksHeading)
    return p.columns([p.photo(), table(p.flow({ identity, before: { links: p.row(esc(heading), 12, p.css(12, p.c.muted), p.mark('links')) } }))])
  },
  founder(p) {
    const width = p.s.band === 'thin' ? 3 : 8
    const identity = () => p.name(Math.round(p.doc.style.nameSize * 1.2), `font-weight:normal;color:${p.c.ink};`) + p.role(`<span style="color:${p.c.accent};">&nbsp;/&nbsp;</span>`)
    const body = p.columns([p.photo(), table(p.flow({ identity, contact: 'stack' }) + p.logoRow())])
    return table(`<tr><td width="${width}"${p.mark('whole')} bgcolor="${p.c.fill}" style="width:${width}px;background:${p.c.fill};font-size:0;">&nbsp;</td><td style="padding:2px 0 2px 16px;">${body}</td></tr>`)
  },
  consultant(p) {
    const heading = text(p.s.contactHeading)
    const face = p.photo(p.ps(0.8))
    const left = table(p.row(face) + (face && p.gap(8)) + p.flow({}, ['identity', 'quote', 'button']) + p.logoRow())
    const inner = p.flow({ contact: 'stack', before: { contact: p.row(esc(heading), 0, p.css(13, p.c.ink, 'font-weight:bold;'), p.mark('contact')) } }, ['contact', 'links'])
    const right = inner && table(inner)
    return p.s.divider ? p.divided(left, right) : p.columns([left, right], 36)
  },
  freelancer(p) {
    const badge = text(p.s.badge)
    const above = badge ? p.row(`<span style="color:${p.c.accent};">&#9679;</span> ${esc(badge)}`, 0, p.css(12, p.c.muted, 'padding-bottom:6px;'), p.mark('identity')) : ''
    const frame = p.s.frame === 'soft' ? p.c.line : p.c.fill
    return `<table cellpadding="0" cellspacing="0" role="none" style="border:1px solid ${frame};border-radius:10px;border-collapse:separate;"><tr><td style="padding:16px 20px 18px 20px;">${p.columns([table(p.flow({ before: { identity: above } })), p.photo()], 28)}</td></tr></table>`
  },
  academic(p) {
    const rule = p.row('&nbsp;', 8, `border-bottom:1px solid ${p.c.fill};font-size:0;line-height:0;`)
    const identity = () => p.name(undefined, `font-weight:normal;color:${p.c.ink};`) + p.row(p.field('title'), 2, p.css(14, p.c.muted, 'font-style:italic;')) + p.row(p.field('organization'), 0, p.css(14, p.c.ink))
    const hours = text(p.s.hours)
    return p.columns([p.logo(), table(p.flow({ identity, contact: 'labels', after: { identity: rule, contact: p.row(hours && `Office hours: ${esc(hours)}`, 4, p.css(13), p.mark('contact')) } }))])
  },
  nonprofit(p) {
    const mission = text(p.s.mission)
    const band = mission ? `<tr><td${p.mark('whole')} bgcolor="${p.c.fill}" style="background:${p.c.fill};padding:9px 14px;max-width:440px;${p.css(13, p.c.onFill, 'font-weight:bold;')}">${esc(mission)}</td></tr>` : ''
    const body = p.columns([p.logo(), table(p.flow())])
    const space = band && `<tr><td style="height:12px;font-size:0;line-height:12px;">&nbsp;</td></tr>`
    return table(p.s.place === 'above' ? `${band}${space}<tr><td>${body}</td></tr>` : `<tr><td>${body}</td></tr>${space}${band}`)
  },
  sales(p) {
    const under = p.s.buttonSide === 'photo'
    const side = p.photo()
    const button = under ? p.button(12) : ''
    const left = side || button ? table(p.row(side) + button) : ''
    return p.columns([left, table(p.flow({ contact: 'letters' }, under ? ['identity', 'contact', 'links', 'quote'] : undefined) + p.logoRow())], 20)
  },
  compact(p) {
    const sep = String(p.s.separator)
    const identity = () => p.row([`<b style="color:${p.c.ink};">${p.field('name')}</b>`, p.field('title'), p.field('organization')].filter(Boolean).join(` <span style="color:${p.c.accent};">&nbsp;${sep}&nbsp;</span> `), 0, p.css(13))
    return table(p.flow({ identity, separator: sep }))
  },
}

/** The same styles in fewer characters: Gmail counts them. */
const slim = (html: string) => html.replace(/ style="([^"]*)"/g, (_, css: string) => ` style="${css.replace(/, /g, ',').replace(/\b0px/g, '0').replace(/(padding:\S+ 0 0) 0(?=;|$)/g, '$1').replace(/;$/, '')}"`)

/** The signature with the name as written in the language chosen for it. */
const named = (doc: SignatureDoc): SignatureDoc => {
  const name = doc.nameIn?.name.trim()
  return name ? { ...doc, sections: doc.sections.map(s => (s.type === 'identity' ? { ...s, content: { ...s.content, name } } : s)) } : doc
}

export function renderSignature(given: SignatureDoc, options: RenderOptions = {}): string {
  const doc = named(given)
  const p = new Pen(doc, options)
  const stage = p.t.stage?.bg
  const back = stage && (stage in p.k ? p.k[stage as keyof Blocks] : doc.palette && stage !== '#ffffff' ? p.k.tint : stage)
  // A wide card fills what holds it, so that has to be as wide as the card may be: a table left to itself shrinks to its words.
  const hold = p.t.wide ? ` width="${p.t.wide}" style="width:100%;max-width:${p.t.wide}px;"` : ''
  const draw = () => {
    let html = (p.t.draw ?? DRAW[p.t.id])(p)
    // Whatever the design has no place for follows it, so nothing written is lost.
    const rest = p.flow({}, (['contact', 'links', 'quote', 'button'] as const).filter(s => !p.drawn.has(s))) + (back ? p.extra() : '') + (p.drawn.has('logo') ? '' : p.logoRow())
    if (!p.drawn.has('photo')) html = p.columns([p.photo(), html], 16)
    return rest ? table(`<tr><td>${html}</td></tr>${rest}`, hold) : html
  }
  const body = p.staged(back ? p.on(back, draw) : draw(), back)
  const above = p.signoff()
  // On a card the second button stays on it; elsewhere it stands clear of the artwork.
  const below = (back ? '' : p.extra()) + p.hosted() + p.note() + (options.bare ? '' : p.made())
  const html = above || below ? table(`${above}<tr><td>${body}</td></tr>${below}`, hold) : body
  if (p.rtl) return slim(mirror(html))
  return doc.sections.some(s => s.type === 'identity' && isJoined(Object.values(s.content).join(''))) ? slim(unspaced(html)) : slim(html)
}

export function plainText(given: SignatureDoc): string {
  const doc = named(given)
  const manifest = getTemplate(doc.template)
  const get = <T extends SectionType>(type: T) => (manifest.supports.includes(type) ? doc.sections.find(s => s.type === type && s.visible)?.content : undefined) as SectionContent[T] | undefined
  const out: string[] = []
  const signoff = get('signoff')?.text.trim()
  if (signoff) out.push(signoff, '')
  for (const s of doc.sections) {
    if (!s.visible || !manifest.supports.includes(s.type)) continue
    if (s.type === 'identity') out.push([s.content.name.trim(), s.content.pronouns.trim() && `(${s.content.pronouns.trim()})`].filter(Boolean).join(' '), [s.content.title, s.content.organization].map(v => v.trim()).filter(Boolean).join(', '))
    if (s.type === 'contact') out.push(...s.content.items.map(i => (i.kind === 'WhatsApp' && i.value.trim() ? `WhatsApp: ${i.value.trim()}` : i.value.trim())))
    if (s.type === 'links') out.push(...s.content.items.filter(i => linkUrl(i)).map(i => `${i.platform}: ${linkUrl(i)}`))
    if (s.type === 'quote') out.push(s.content.text.trim())
    if (s.type === 'button') out.push(...buttonsOf(doc).map(b => `${b.label}: ${b.href.replace(/^mailto:/i, '')}`))
  }
  const note = get('note')?.text.trim()
  const body = out.filter((v, i) => v || (signoff && i === 1))
  return [...body, ...(note ? ['', note] : []), '', 'Made with Signature Studio' + (HOME && `: ${HOME}`)].join('\n')
}
