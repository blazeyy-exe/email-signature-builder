/** Making, reading and checking signature documents. Everything read from storage or a file goes through parseDoc. */
import { CUSTOM, fontPair, isPale, parsePalette } from './brand'
import { personOf } from './people'
import { TEMPLATES, getTemplate } from './registry'
import { isEmail, linkUrl, webUrl, whatsapp } from './render'
import {
  BANNER_LOOKS, BUTTON_KINDS, CONTACT_KINDS, COUNT_SLOTS, FORMAT_KEYS, LINK_STYLES, NAME_LANGUAGES, PLATFORMS, SIDES,
  type NameLanguage, type Banner, type ButtonContent, type Picture, type TextFormat, type ContactItem, type LinkItem, type Section, type SectionContent, type SectionType, type SettingValues, type SignatureDoc, type StyleOptions, type ButtonKind, type Counted, type Side,
} from './types'

export const LIMITS = { name: 80, pronouns: 30, title: 100, organization: 100, contact: 160, url: 500, alt: 120, signoff: 80, quote: 200, buttonLabel: 40, note: 600, label: 40, headline: 60, line: 90, cta: 24 }
export const MAX_ITEMS = 8

export const SECTION_LABELS: Record<SectionType, string> = {
  identity: 'Name and role', contact: 'Contact details', links: 'Social links', signoff: 'Sign-off', quote: 'Tagline', button: 'Button', note: 'Small print',
}
export const ADDABLE = [
  { type: 'signoff', about: 'A closing above your name, like “Kind regards,”' },
  { type: 'quote', about: 'One line on what you do' },
  { type: 'button', about: 'Book a call, leave a review, pay me' },
  { type: 'note', about: 'A legal notice or a quiet aside' },
] as const satisfies readonly { type: SectionType; about: string }[]
/** What each button is for: its first words, an example address, and where to find that address. */
export const BUTTON_PRESETS: Record<ButtonKind, { name: string; label: string; example: string; hint: string }> = {
  call: { name: 'Book a call', label: 'Book a call', example: 'cal.com/alex', hint: 'Paste your booking page from Calendly, Cal.com or Google Calendar.' },
  review: { name: 'Leave a review', label: 'Leave a review', example: 'g.page/r/your-business/review', hint: 'In your Google Business Profile, choose “Ask for reviews” and paste that link. Trustpilot works too.' },
  cv: { name: 'Download my CV', label: 'Download my CV', example: 'drive.google.com/file/…', hint: 'Paste a link to the file in Google Drive, Dropbox or OneDrive. Share it so that anyone with the link can view it.' },
  pay: { name: 'Pay me', label: 'Pay me', example: 'paypal.me/alex', hint: 'Paste your PayPal.Me address or a payment link from Stripe or Wise. Never paste card or bank details.' },
  own: { name: 'Something else', label: '', example: 'northstar.co/portfolio', hint: 'Any page, or an email address starting with mailto:' },
}
export type AddableType = (typeof ADDABLE)[number]['type']

export const newId = () => Math.random().toString(36).slice(2, 10)

const EMPTY: { [T in SectionType]: () => SectionContent[T] } = {
  identity: () => ({ name: '', pronouns: '', title: '', organization: '' }),
  contact: () => ({ items: (['Email', 'Phone', 'Website'] as const).map(kind => ({ id: newId(), kind, value: '' })) }),
  links: () => ({ items: [{ id: newId(), platform: 'LinkedIn', url: '' }] }),
  signoff: () => ({ text: 'Kind regards,' }),
  quote: () => ({ text: '' }),
  button: () => ({ label: 'Book a call', url: '', kind: 'call' }),
  note: () => ({ text: '' }),
}
/** There is one section of each type at most, so its type names it. */
export const newSection = (type: SectionType) => ({ id: type, type, visible: true, content: EMPTY[type]() }) as Section

const DEFAULT_STYLE: StyleOptions = { nameSize: 20, photoSize: 76, spacing: 'regular' }

export const newDoc = (label = 'My signature', template = 'profile'): SignatureDoc => ({
  id: newId(), label, template,
  sections: (['identity', 'contact', 'links'] as const).map(newSection),
  photo: { url: '', alt: '', visible: true }, logo: { url: '', alt: '', visible: true },
  style: DEFAULT_STYLE, templateSettings: {},
})

export const newBanner = (): Banner => ({ url: '', alt: '', visible: true, link: '', headline: '', line: '', cta: '', look: 'bold' })

/** New sections go in their usual place: the sign-off first, small print last. */
export function addSection(doc: SignatureDoc, type: AddableType): { doc: SignatureDoc; id: string } {
  const section = newSection(type)
  const sections = type === 'signoff' ? [section, ...doc.sections] : [...doc.sections, section]
  return { doc: { ...doc, sections }, id: section.id }
}

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
// eslint-disable-next-line no-control-regex
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, max) : '')
const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T): T => (list.includes(v as T) ? (v as T) : fallback)
const num = (v: unknown, min: number, max: number, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback)
const list = (v: unknown) => (Array.isArray(v) ? v.filter(isRecord).slice(0, MAX_ITEMS) : [])

const HEX = /^#[0-9a-f]{6}$/i
const parseButton = (c: Record<string, unknown>): ButtonContent => ({ label: str(c.label, LIMITS.buttonLabel), url: str(c.url, LIMITS.url), ...(BUTTON_KINDS.includes(c.kind as never) && { kind: c.kind as ButtonContent['kind'] }) })
const isSide = (v: unknown): v is Side => SIDES.includes(v as never)

export const TEXT_SIZES = [85, 100, 115, 130, 150] as const
function parseFormat(raw: unknown): TextFormat | undefined {
  if (!isRecord(raw)) return undefined
  const f: TextFormat = {
    ...(typeof raw.bold === 'boolean' && { bold: raw.bold }), ...(typeof raw.italic === 'boolean' && { italic: raw.italic }), ...(raw.underline === true && { underline: true }),
    ...(TEXT_SIZES.includes(raw.size as never) && raw.size !== 100 && { size: raw.size as number }), ...(typeof raw.color === 'string' && HEX.test(raw.color) && { color: raw.color }), ...(isSide(raw.align) && { align: raw.align }),
  }
  return Object.keys(f).length ? f : undefined
}
/** Only the known keys that have something sound under them; undefined when none do. */
function parseMap<K extends string, V>(raw: unknown, keys: readonly K[], parse: (v: unknown) => V | undefined): Partial<Record<K, V>> | undefined {
  if (!isRecord(raw)) return undefined
  const found = keys.flatMap(k => { const v = parse(raw[k]); return v === undefined ? [] : [[k, v] as const] })
  return found.length ? Object.fromEntries(found) as Partial<Record<K, V>> : undefined
}
const parseCounted = (v: unknown): Counted | undefined => (isRecord(v) && typeof v.id === 'string' && /^[\w-]{10,24}$/.test(v.id) ? { id: v.id, on: v.on === true, url: str(v.url, 600) } : undefined)

function parseContent(type: SectionType, raw: unknown): SectionContent[SectionType] {
  const c = isRecord(raw) ? raw : {}
  switch (type) {
    case 'identity': return { name: str(c.name, LIMITS.name), pronouns: str(c.pronouns, LIMITS.pronouns), title: str(c.title, LIMITS.title), organization: str(c.organization, LIMITS.organization) }
    case 'contact': return { items: list(c.items).map((i): ContactItem => ({ id: newId(), kind: oneOf(i.kind, CONTACT_KINDS, 'Other'), value: str(i.value, LIMITS.contact) })) }
    case 'links': return { items: list(c.items).map((i): LinkItem => ({ id: newId(), platform: oneOf(i.platform, PLATFORMS, 'Website'), url: str(i.url, LIMITS.url) })) }
    case 'button': return { ...parseButton(c), ...(isRecord(c.second) && { second: parseButton(c.second) }) }
    default: return { text: str(c.text, LIMITS[type]) }
  }
}

const TYPES = Object.keys(EMPTY) as SectionType[]

/** Any stored or imported value becomes a sound document, or null when it is not one. */
export function parseDoc(raw: unknown): SignatureDoc | null {
  if (!isRecord(raw)) return null
  if (isRecord(raw.data)) return fromV1(raw)
  if (!Array.isArray(raw.sections)) return null
  const seen = new Set<SectionType>()
  const sections: Section[] = []
  for (const s of raw.sections) {
    if (!isRecord(s) || !TYPES.includes(s.type as SectionType) || seen.has(s.type as SectionType)) continue
    const type = s.type as SectionType
    seen.add(type)
    sections.push({ id: type, type, visible: s.visible !== false, content: parseContent(type, s.content) } as Section)
  }
  for (const type of ['identity', 'contact', 'links'] as const) if (!seen.has(type)) sections.push(newSection(type))
  const picture = (v: unknown): Picture => { const p = isRecord(v) ? v : {}, link = str(p.link, LIMITS.url); return { url: str(p.url, LIMITS.url), alt: str(p.alt, LIMITS.alt), visible: p.visible !== false, ...(link && { link }) } }
  const formats = parseMap(raw.formats, FORMAT_KEYS, parseFormat), counts = parseMap(raw.counts, COUNT_SLOTS, parseCounted)
  const b = isRecord(raw.banner) ? raw.banner : null
  const banner: Banner | undefined = b ? { ...picture(b), link: str(b.link, LIMITS.url), headline: str(b.headline, LIMITS.headline), line: str(b.line, LIMITS.line), cta: str(b.cta, LIMITS.cta), look: oneOf(b.look, BANNER_LOOKS, 'bold') } : undefined
  const style = isRecord(raw.style) ? raw.style : {}
  const settings: Record<string, SettingValues> = {}
  if (isRecord(raw.templateSettings))
    for (const [id, values] of Object.entries(raw.templateSettings))
      if (isRecord(values) && getTemplate(id).id === id)
        settings[id] = Object.fromEntries(Object.entries(values).filter(([, v]) => typeof v === 'string' || typeof v === 'boolean')) as SettingValues
  return {
    id: newId(),
    label: str(raw.label, LIMITS.label) || 'My signature',
    template: getTemplate(raw.template).id,
    sections, photo: picture(raw.photo), logo: picture(raw.logo), ...(banner && { banner }),
    ...(isRecord(raw.nameIn) && NAME_LANGUAGES.some(l => l.id === (raw.nameIn as { language?: unknown }).language) ? { nameIn: { language: raw.nameIn.language as NameLanguage, name: str(raw.nameIn.name, LIMITS.name) } } : {}),
    style: {
      nameSize: num(style.nameSize, 14, 30, DEFAULT_STYLE.nameSize),
      photoSize: num(style.photoSize, 48, 120, DEFAULT_STYLE.photoSize),
      spacing: oneOf(style.spacing, ['compact', 'regular', 'airy'], 'regular'),
      ...(['circle', 'rounded', 'square'].includes(style.photoShape as string) ? { photoShape: style.photoShape as StyleOptions['photoShape'] } : {}),
      ...(typeof style.logoSize === 'number' && num(style.logoSize, 50, 160, 100) !== 100 ? { logoSize: num(style.logoSize, 50, 160, 100) } : {}),
      ...(isRecord(style.photoEdge) ? { photoEdge: { width: num(style.photoEdge.width, 0, 8, 2), ...(typeof style.photoEdge.color === 'string' && HEX.test(style.photoEdge.color) && { color: style.photoEdge.color }) } } : {}),
      ...(isSide(style.align) ? { align: style.align } : {}),
      ...(style.still === true ? { still: true } : {}),
      ...(style.noArt === true ? { noArt: true } : {}),
      ...(LINK_STYLES.includes(style.linkStyle as never) ? { linkStyle: style.linkStyle as StyleOptions['linkStyle'] } : {}),
    },
    ...(formats && { formats }), ...(counts && { counts }),
    palette: parsePalette(raw.palette),
    fontPair: fontPair(raw.fontPair)?.id,
    templateSettings: settings,
    copied: typeof raw.copied === 'string' ? raw.copied.slice(0, 20) : undefined,
  }
}

/** Drafts and backups from before sections existed. */
function fromV1(raw: Record<string, unknown>): SignatureDoc {
  const d = raw.data as Record<string, unknown>
  const g = isRecord(raw.design) ? raw.design : {}
  const doc = newDoc('My signature', getTemplate(raw.template).id)
  const item = (kind: ContactItem['kind'], value: unknown): ContactItem => ({ id: newId(), kind, value: str(value, LIMITS.contact) })
  const socials = list(d.socials)
  doc.sections = [
    { id: 'identity', type: 'identity', visible: true, content: { name: str(d.displayName, LIMITS.name) || str(d.name, LIMITS.name), pronouns: '', title: str(d.title, LIMITS.title), organization: str(d.organization, LIMITS.organization) } },
    ...(str(d.tagline, 1) ? [{ id: 'quote', type: 'quote' as const, visible: true, content: { text: str(d.tagline, LIMITS.quote) } }] : []),
    { id: 'contact', type: 'contact', visible: true, content: { items: [item('Email', d.email), item('Phone', d.phone), item('Website', d.website), ...(str(d.location, 1) ? [item('Address', d.location)] : [])] } },
    { id: 'links', type: 'links', visible: true, content: { items: socials.filter(s => s.enabled !== false).map(s => ({ id: newId(), platform: oneOf(s.platform, PLATFORMS, 'Website'), url: str(s.url, LIMITS.url) })) } },
  ]
  doc.photo = { url: str(d.photoUrl, LIMITS.url), alt: d.photoAlt === 'Profile photo' ? '' : str(d.photoAlt, LIMITS.alt), visible: true }
  doc.logo = { url: str(d.logoUrl, LIMITS.url), alt: d.logoAlt === 'Company logo' ? '' : str(d.logoAlt, LIMITS.alt), visible: true }
  doc.style = { ...DEFAULT_STYLE, nameSize: num(g.nameSize, 14, 30, DEFAULT_STYLE.nameSize), photoShape: g.photoShape === 'square' ? 'rounded' : undefined, spacing: g.density === 'compact' ? 'compact' : 'regular' }
  // Colours that were never changed follow the template; chosen ones are kept.
  if (g.primary && !(g.primary === '#17212b' && g.accent === '#c96f4b' && g.link === '#3578a8'))
    doc.palette = parsePalette({ id: CUSTOM, ink: g.primary, accent: g.accent, link: g.link })
  const font = str(g.font, 60)
  doc.fontPair = font.startsWith('Verdana') ? 'wide' : font.startsWith('Georgia') ? 'literary' : font.startsWith('Tahoma') ? 'neat' : undefined
  return doc
}

export const sectionOf = <T extends SectionType>(doc: SignatureDoc, type: T) => doc.sections.find(s => s.type === type) as Extract<Section, { type: T }> | undefined

/** Nothing personal has been written yet. */
export function isBlank(doc: SignatureDoc) {
  const i = sectionOf(doc, 'identity')?.content
  return !i?.name.trim() && !doc.nameIn?.name.trim() && !i?.title.trim() && !i?.organization.trim() && !sectionOf(doc, 'contact')?.content.items.some(c => c.value.trim())
}

const samplePerson = ({ template, tryName }: SignatureDoc) => {
  const { name, title, email, photo } = personOf(template)
  const content: Partial<SectionContent> = {
    identity: { name: tryName || name, pronouns: '', title, organization: 'Northstar' },
    contact: { items: [{ id: 'a', kind: 'Email', value: email }, { id: 'b', kind: 'Phone', value: '+1 555 014 2280' }, { id: 'c', kind: 'Website', value: 'northstar.example' }] },
    links: { items: [{ id: 'd', platform: 'LinkedIn', url: 'linkedin.example' }, { id: 'e', platform: 'GitHub', url: 'github.example' }] },
  }
  return { content, photo }
}
/** Each design's own words, so its card shows what makes it different. */
const SAMPLE_SETTINGS = Object.fromEntries(TEMPLATES.map(t => [t.id, Object.fromEntries(t.settings.flatMap(f => (f.type === 'text' ? [[f.key, f.placeholder ?? '']] : [])))]))
/** A blank signature shown with a sample person, so designs can be judged before anything is typed. Set the template first: it decides who. */
export const withSample = (doc: SignatureDoc): SignatureDoc => {
  if (!isBlank(doc)) return doc
  const { content, photo } = samplePerson(doc)
  return {
    ...doc, photo: { ...doc.photo, sample: photo },
    templateSettings: Object.fromEntries(TEMPLATES.map(t => [t.id, { ...SAMPLE_SETTINGS[t.id], ...doc.templateSettings[t.id] }])),
    sections: doc.sections.map(s => (content[s.type] ? ({ ...s, content: content[s.type] } as Section) : s)),
  }
}

export const fingerprint = (text: string) => {
  let h = 5381
  for (let i = 0; i < text.length; i++) h = (h * 33) ^ text.charCodeAt(i)
  return (h >>> 0).toString(36)
}

export interface Check { id: string; label: string
  /** What to call it when it fails. */
  problem: string; ok: boolean; detail: string; go?: { section: string; field?: string } }

/** Gmail refuses a signature longer than this many characters. */
export const GMAIL_LIMIT = 10_000
/** Narrow phones, less the margins of a message. */
export const PHONE_WIDTH = 330

export function runChecks(doc: SignatureDoc, html: string, minWidth: number | null): Check[] {
  const name = sectionOf(doc, 'identity')?.content.name.trim() || doc.nameIn?.name.trim()
  const contact = sectionOf(doc, 'contact')
  const items = contact?.visible ? contact.content.items.filter(i => i.value.trim()) : []
  const manifest = getTemplate(doc.template)
  const badItem = items.find(i => (i.kind === 'Email' && !isEmail(i.value)) || (i.kind === 'Website' && !webUrl(i.value)) || (i.kind === 'WhatsApp' && !whatsapp(i.value)))
  const links = sectionOf(doc, 'links')
  const badLink = links?.visible ? links.content.items.find(i => i.url.trim() && !linkUrl(i)) : undefined
  const button = sectionOf(doc, 'button')
  const unready = (b?: ButtonContent) => !!b?.label.trim() && !webUrl(b.url) && !/^mailto:/i.test(b.url)
  const wrongButton = button?.visible && manifest.supports.includes('button') ? (unready(button.content) ? 'button' : unready(button.content.second) ? 'second' : null) : null, badButton = !!wrongButton
  const pictures = (['photo', 'logo'] as const).filter(k => doc[k].visible && manifest[k] !== 'none' && doc[k].url.trim())
  const badPicture = pictures.find(k => !webUrl(doc[k].url).startsWith('https://'))
  const noAlt = pictures.find(k => !doc[k].alt.trim())
  const insecure = /(?:href|src)="http:/i.test(html)
  const weak = isPale(doc.palette, manifest.colors)
  return [
    { id: 'name', label: 'Your name is there', problem: 'Your name is missing', ok: !!name, detail: 'Add it under Name and role.', go: { section: 'identity', field: 'identity-name' } },
    { id: 'reach', label: 'One way to reach you', problem: 'There is no way to reach you', ok: items.length > 0, detail: 'Add an email address or a phone number.', go: { section: 'contact' } },
    { id: 'details', label: 'Addresses are complete', problem: 'An address is not complete', ok: !badItem && !badLink && !badButton,
      detail: badItem ? badItem.kind === 'WhatsApp' ? 'The WhatsApp number needs its country code, such as +977.' : `“${badItem.value.trim()}” is not a full ${badItem.kind === 'Email' ? 'email' : 'web'} address.` : badLink ? `The ${badLink.platform} address is not complete, so the link is left out.` : `The ${wrongButton === 'second' ? 'second button' : 'button'} has no web address, so it is left out.`,
      go: badItem ? { section: 'contact', field: `contact-${badItem.id}` } : badLink ? { section: 'links', field: `links-${badLink.id}` } : { section: 'button', field: `${wrongButton ?? 'button'}-url` } },
    { id: 'https', label: 'Links are secure', problem: 'Some links are not secure', ok: !insecure, detail: 'They start with http://. Change them to https:// so they are not flagged.' },
    ...(pictures.length ? [
      { id: 'pictures', label: 'Pictures will load', problem: 'A picture will not load', ok: !badPicture, detail: `The ${badPicture} needs a public https:// address.`, go: { section: badPicture ?? 'photo', field: `${badPicture ?? 'photo'}-url` } },
      { id: 'alt', label: 'Pictures are described', problem: 'A picture has no description', ok: !noAlt, detail: `Describe the ${noAlt}, for inboxes that block pictures.`, go: { section: noAlt ?? 'photo', field: `${noAlt ?? 'photo'}-alt` } },
    ] : []),
    { id: 'contrast', label: 'Colours are readable', problem: 'Your colours are pale', ok: !weak, detail: 'They are hard to read on white, so they were darkened a little in the signature.' },
    ...(minWidth === null ? [] : [{ id: 'phone', label: 'Fits on a phone', problem: 'Too wide for small phones', ok: minWidth <= PHONE_WIDTH, detail: 'A smaller photo or a design without columns helps.' }]),
    { id: 'size', label: 'Short enough for Gmail', problem: 'Too long for Gmail', ok: html.length <= GMAIL_LIMIT, detail: `Gmail takes ${GMAIL_LIMIT.toLocaleString('en')} characters; this is ${html.length.toLocaleString('en')}. Shorten the small print or remove links.` },
  ]
}

const vesc = (v: string) => v.trim().replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/([,;])/g, '\\$1')

/** `more` are lines to add before the end. */
export function vcard(doc: SignatureDoc, more: string[] = []) {
  const i = sectionOf(doc, 'identity')!.content
  const parts = (i.name.trim() || doc.nameIn?.name.trim() || '').split(/\s+/)
  const family = parts.length > 1 ? parts.pop()! : ''
  const items = (sectionOf(doc, 'contact')?.content.items ?? []).filter(c => c.value.trim())
  const line: Record<ContactItem['kind'], (v: string) => string> = {
    Email: v => `EMAIL;TYPE=WORK:${vesc(v)}`, Phone: v => `TEL;TYPE=WORK:${vesc(v)}`, Mobile: v => `TEL;TYPE=CELL:${vesc(v)}`,
    WhatsApp: v => (/^[+0]/.test(v.trim()) ? `TEL;TYPE=CELL:${vesc(v)}` : `URL:${webUrl(v) || vesc(v)}`),
    Website: v => `URL:${webUrl(v) || vesc(v)}`, Address: v => `ADR;TYPE=WORK:;;${vesc(v)};;;;`, Other: v => `NOTE:${vesc(v)}`,
  }
  return ['BEGIN:VCARD', 'VERSION:3.0', `N:${vesc(family)};${vesc(parts.join(' '))};;;`, `FN:${vesc(i.name.trim() || doc.nameIn?.name || '')}`,
    i.organization.trim() && `ORG:${vesc(i.organization)}`, i.title.trim() && `TITLE:${vesc(i.title)}`,
    ...items.map(c => line[c.kind](c.value)), ...more, 'END:VCARD'].filter(Boolean).join('\r\n')
}

