/** The signature document, and the contract every template fulfils. */
import type { Pen } from './render'

export type SectionType = 'identity' | 'contact' | 'links' | 'signoff' | 'quote' | 'button' | 'note'
/** Where a template's own setting is edited: a section, the photo, the logo, or the whole signature. */
export type Home = SectionType | 'photo' | 'logo' | 'whole'

export const CONTACT_KINDS = ['Email', 'Phone', 'Mobile', 'WhatsApp', 'Website', 'Address', 'Other'] as const
export type ContactKind = (typeof CONTACT_KINDS)[number]
export const PLATFORMS = ['LinkedIn', 'GitHub', 'Instagram', 'Facebook', 'X', 'YouTube', 'TikTok', 'Threads', 'Behance', 'Dribbble', 'WhatsApp', 'Website'] as const
export type Platform = (typeof PLATFORMS)[number]

export interface ContactItem { id: string; kind: ContactKind; value: string }
export interface LinkItem { id: string; platform: Platform; url: string }

/** What a button is for: its first words, and a hint about which address to paste. */
export const BUTTON_KINDS = ['call', 'review', 'cv', 'pay', 'own'] as const
export type ButtonKind = (typeof BUTTON_KINDS)[number]
export interface ButtonContent { label: string; url: string; kind?: ButtonKind }

export interface SectionContent {
  identity: { name: string; pronouns: string; title: string; organization: string }
  contact: { items: ContactItem[] }
  links: { items: LinkItem[] }
  signoff: { text: string }
  quote: { text: string }
  button: ButtonContent & { second?: ButtonContent }
  note: { text: string }
}
export type Section = { [T in SectionType]: { id: string; type: T; visible: boolean; content: SectionContent[T] } }[SectionType]

export interface Picture {
  url: string; alt: string; visible: boolean
  /** Where a click on it leads. */
  link?: string
}
export type Side = 'left' | 'center' | 'right'
export const SIDES = ['left', 'center', 'right'] as const
export const FORMAT_KEYS = ['name', 'title', 'organization', 'contact', 'signoff', 'quote', 'note'] as const
export type FormatKey = (typeof FORMAT_KEYS)[number]
/** How one piece of writing differs from the design. Whatever is undefined stays as the design has it. */
export interface TextFormat { bold?: boolean; italic?: boolean; underline?: boolean; /** Percent of the design's own. */ size?: number; color?: string; align?: Side }
/** Links whose clicks can be counted. */
export const COUNT_SLOTS = ['button', 'second', 'banner'] as const
export type CountSlot = (typeof COUNT_SLOTS)[number]
/** A counted link: its name on this site, and the address it is known to lead to. While that differs from what is written, the plain address is used. */
export interface Counted { id: string; on: boolean; url: string }
/** A wide picture under the signature, kept at one address so that it can be changed after the signature was pasted. */
export interface Banner extends Picture {
  link: string
  /** What it is drawn from, when it was made here. */
  headline: string
  line: string
  cta: string
  look: BannerLook
}
export const BANNER_LOOKS = ['bold', 'soft', 'split', 'line'] as const
export type BannerLook = (typeof BANNER_LOOKS)[number]
/** Languages a name can be written in, with an example. */
export const NAME_LANGUAGES = [
  { id: 'ne', name: 'Nepali', example: 'माया श्रेष्ठ' }, { id: 'hi', name: 'Hindi', example: 'माया शर्मा' }, { id: 'bn', name: 'Bengali', example: 'মায়া রহমান' }, { id: 'ta', name: 'Tamil', example: 'மாயா குமார்' },
  { id: 'ar', name: 'Arabic', example: 'مايا حداد' }, { id: 'ur', name: 'Urdu', example: 'مایا خان' }, { id: 'fa', name: 'Persian', example: 'مایا رضایی' }, { id: 'he', name: 'Hebrew', example: 'מאיה לוי' },
  { id: 'zh', name: 'Chinese', example: '王美雅' }, { id: 'ja', name: 'Japanese', example: '佐藤 真矢' }, { id: 'ko', name: 'Korean', example: '김마야' }, { id: 'th', name: 'Thai', example: 'มายา ใจดี' },
  { id: 'ru', name: 'Russian', example: 'Майя Иванова' }, { id: 'el', name: 'Greek', example: 'Μάγια Παππά' },
] as const
export type NameLanguage = (typeof NAME_LANGUAGES)[number]['id']
export type PhotoShape = 'circle' | 'rounded' | 'square'
export const LINK_STYLES = ['text', 'tiles', 'round', 'outline', 'pills', 'brand'] as const
export type LinkStyle = (typeof LINK_STYLES)[number]

export interface StyleOptions {
  nameSize: number
  photoSize: number
  /** Undefined = the template's own. */
  photoShape?: PhotoShape
  spacing: 'compact' | 'regular' | 'airy'
  /** Undefined = the template's own. */
  linkStyle?: LinkStyle
  /** Percent of the size the design gives it. */
  logoSize?: number
  /** A border round the photo. Undefined = the design's own; without a colour it takes the accent. */
  photoEdge?: { width: number; color?: string }
  /** Which side the lines of text keep to. Undefined = the design's own. */
  align?: Side
  /** The artwork stands still. */
  still?: boolean
  /** The artwork is left out. */
  noArt?: boolean
}

export interface PaletteChoice { id: string; ink?: string; accent?: string; link?: string; second?: string }

export type SettingValues = Record<string, string | boolean>

export interface SignatureDoc {
  id: string
  label: string
  template: string
  sections: Section[]
  /** `sample` is a stock face for previews of a blank signature: never stored, copied or sent. */
  photo: Picture & { sample?: string }
  /** Preview only: a visitor's name, tried on the sample person. */
  tryName?: string
  logo: Picture
  banner?: Banner
  /** The name as written in another language. While it has text, the signature shows it instead of the name. */
  nameIn?: { language: NameLanguage; name: string }
  style: StyleOptions
  formats?: Partial<Record<FormatKey, TextFormat>>
  counts?: Partial<Record<CountSlot, Counted>>
  /** Undefined = the template's own colours. */
  palette?: PaletteChoice
  /** Undefined = the template's own fonts. */
  fontPair?: string
  /** By template id. Those of other templates are carried along, so switching never loses them. */
  templateSettings: Record<string, SettingValues>
  /** Fingerprint of the HTML last copied, to say when the inbox has an older version. */
  copied?: string
}

export type SettingField = { key: string; label: string; hint?: string; home: Home } & (
  | { type: 'select'; options: readonly { value: string; label: string }[]; default: string }
  | { type: 'toggle'; default: boolean }
  | { type: 'text'; maxLength: number; placeholder?: string; default: string }
)

export const GROUPS = ['Landing', 'Industry', 'Premium', 'World', 'Creative', 'Showcase', 'Corporate', 'Colour', 'Banner', 'Portrait', 'Type', 'Elegant', 'Objects', 'Screen', 'Simple'] as const
export type Group = (typeof GROUPS)[number]

export interface Art {
  /** Its pictures' name in public/i/m. Ends in a number once redrawn, so no kept copy of the old one is shown. */
  file: string
  scene: string
  /** A strip along an edge, a column at a side, or wherever the design puts it. */
  place: 'top' | 'bottom' | 'left' | 'right' | 'own'
  w: number; h: number
  /** Space between a strip and the design. */
  gap: number
  /** Behind, then loud to quiet. */
  colors: readonly string[]
}
export interface Stage { bg: string; radius: number; pad: number }

export interface TemplateManifest {
  id: string
  name: string
  description: string
  group: Group
  /** Section types this template shows; others are kept but not shown. */
  supports: readonly SectionType[]
  /** monogram = initials stand in until there is a picture; optional = shown once there is one. */
  photo: 'monogram' | 'optional' | 'none'
  logo: 'monogram' | 'optional' | 'none'
  linkStyle: LinkStyle
  photoShape?: PhotoShape
  /** second and third are for designs with more than one block of colour. */
  colors: { ink: string; accent: string; link: string; second?: string; third?: string }
  fonts: { title: string; text: string }
  settings: readonly SettingField[]
  /** Its moving picture, drawn by scripts/motion. */
  art?: Art
  /** A card laid under the whole design. */
  stage?: Stage
  /** Drawn this many px wide where there is room; on a phone its columns stack. */
  wide?: number
  /** How it is drawn. The simple ones are in render.ts. */
  draw?: (p: Pen) => string
}
