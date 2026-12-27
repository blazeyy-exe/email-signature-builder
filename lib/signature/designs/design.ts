/** Shorthand for writing a template: its entry and its drawing in one place. */
import { FACES } from '../brand'
import { mix } from '../color'
import type { Pen } from '../render'
import type { Art, Stage, Group, Home, LinkStyle, PhotoShape, SectionType, SettingField, TemplateManifest } from '../types'

type Face = keyof typeof FACES
interface Extras {
  /** "title/text", or one for both. */
  font?: Face | `${Face}/${Face}`
  links?: LinkStyle
  photo?: TemplateManifest['photo']
  logo?: TemplateManifest['logo']
  shape?: PhotoShape
  /** Its moving picture: "scene place size", with a gap and its own four colours if wanted. */
  art?: string
  /** A card under it all: "colour radius padding". The colour is a block's name or a hex. */
  stage?: string
  /** Gives it a banner headline to edit; the value is the example. */
  headline?: string
  /** Its own small words, editable: key → [label, default, where]. */
  words?: Record<string, [label: string, text: string, home?: Home]>
}

const ALL: readonly SectionType[] = ['identity', 'contact', 'links', 'signoff', 'quote', 'button', 'note']

/** Artwork from its short form. "aurora@2" is its second drawing: raise the number when its look changes, and keep
 *  the old files, which signatures already sent still show. A strip's size is its height; anything else is "WxH". */
export function readArt(id: string, spec: string, own: readonly (string | undefined)[] = [], wide = 480): Art {
  const [drawing, place, size, ...rest] = spec.split(' '), [scene, version] = drawing.split('@')
  const [w, h] = size.includes('x') ? size.split('x').map(Number) : [wide, Number(size)]
  const gap = rest[0]?.length < 3 ? Number(rest.shift()) : 0
  const [ink = '#111111', accent = ink, , second = mix(accent, '#ffffff', 0.55), third = mix(accent, '#ffffff', 0.8)] = own
  return { file: version ? `${id}-${version}` : id, scene, place: place as Art['place'], w, h, gap, colors: rest.length ? rest.map(c => `#${c}`) : [ink, accent, second, third] }
}
export function readStage(spec: string): Stage {
  const [bg, radius = 16, pad = 18] = spec.split(' ')
  return { bg: /^[0-9a-f]{6}$/.test(bg) ? `#${bg}` : bg, radius: Number(radius), pad: Number(pad) }
}

/** `colors` is "ink accent link second third", without the #. */
export function design(group: Group, name: string, description: string, colors: string, o: Extras, draw: (p: Pen) => string): TemplateManifest {
  const [ink, accent, link, second, third] = colors.split(' ').map(c => `#${c}`)
  const [title, text = title] = (o.font ?? 'arial').split('/') as Face[]
  const settings: SettingField[] = [
    ...(o.headline ? [{ key: 'headline', type: 'text' as const, label: 'Headline', hint: 'Empty = your tagline or organization', home: 'whole' as const, maxLength: 90, placeholder: o.headline, default: '' }] : []),
    ...Object.entries(o.words ?? {}).map(([key, [label, value, home = 'whole']]) => ({ key, type: 'text' as const, label, home, maxLength: 40, placeholder: value, default: value })),
  ]
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return {
    id, name, description, group, supports: ALL,
    photo: o.photo ?? 'optional', logo: o.logo ?? 'optional', linkStyle: o.links ?? (o.shape && o.shape !== 'circle' ? 'tiles' : 'round'), photoShape: o.shape,
    colors: { ink, accent, link, second, third }, fonts: { title: FACES[title], text: FACES[text] }, settings, draw,
    ...(o.art ? { art: readArt(id, o.art, [ink, accent, link, second, third], group === 'Landing' || group === 'Industry' || group === 'Premium' || group === 'World' || group === 'Creative' || group === 'Showcase' || group === 'Corporate' ? 600 : 480) } : {}), ...(o.stage ? { stage: readStage(o.stage) } : {}),
  }
}
