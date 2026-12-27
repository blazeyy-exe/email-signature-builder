/** The only place templates are listed. The simple ones are drawn in render.ts, the others beside their entry in designs/. */
import { FACES } from './brand'
import { BANNER } from './designs/banner'
import { COLOUR } from './designs/colour'
import { CORPORATE } from './designs/corporate'
import { CREATIVE } from './designs/creative'
import { readArt, readStage } from './designs/design'
import { ELEGANT } from './designs/elegant'
import { OBJECTS } from './designs/objects'
import { PORTRAIT } from './designs/portrait'
import { INDUSTRY } from './designs/industry'
import { LANDING } from './designs/landing'
import { PREMIUM } from './designs/premium'
import { SCREEN } from './designs/screen'
import { SHOWCASE } from './designs/showcase'
import { TYPE } from './designs/type'
import { WORLD } from './designs/world'
import type { SectionType, SettingField, SettingValues, TemplateManifest } from './types'

const ALL: readonly SectionType[] = ['identity', 'contact', 'links', 'signoff', 'quote', 'button', 'note']
const contactHeading = (placeholder: string): SettingField => ({
  key: 'contactHeading', type: 'text', label: 'Contact heading', hint: 'Empty = none', home: 'contact', maxLength: 30, placeholder, default: '',
})

const SIMPLE: readonly TemplateManifest[] = [
  {
    id: 'classic', name: 'Classic', description: 'Name over a short bar, with contact details in one tidy line.', group: 'Simple',
    supports: ALL, photo: 'optional', logo: 'optional', linkStyle: 'round', fonts: { title: FACES.didone, text: FACES.segoe },
    colors: { ink: '#1b2540', accent: '#e4572e', link: '#b23a16' },
    art: readArt('classic', 'foil bottom 8 6 1b2540 e4572e ffb199 ffffff'),
    settings: [{ key: 'rule', type: 'select', label: 'Under the name', home: 'identity', default: 'bar',
      options: [{ value: 'bar', label: 'Short bar' }, { value: 'line', label: 'Full line' }, { value: 'none', label: 'Nothing' }] }],
  },
  {
    id: 'profile', name: 'Profile', description: 'Led by your photo. Your initials stand in until you add one.', group: 'Simple',
    supports: ALL, photo: 'monogram', logo: 'optional', linkStyle: 'tiles', fonts: { title: FACES.gill, text: FACES.gill },
    colors: { ink: '#0f2e4d', accent: '#ff6b4a', link: '#c2410c' },
    art: readArt('profile', 'waves bottom 34 0f2e4d ff6b4a ff9f68 ffd9a0'), stage: readStage('ffffff 16 18'),
    settings: [{ key: 'side', type: 'select', label: 'Photo side', home: 'photo', default: 'left', options: [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }] }],
  },
  {
    id: 'minimal', name: 'Minimal', description: 'One size, one colour, nothing extra.', group: 'Simple',
    supports: ALL, photo: 'none', logo: 'none', linkStyle: 'text', fonts: { title: FACES.light, text: FACES.segoe },
    colors: { ink: '#14213d', accent: '#4361ee', link: '#3046c9' },
    art: readArt('minimal', 'flow top 5 8 14213d 4361ee 4cc9f0 b5179e'),
    settings: [{ key: 'boldName', type: 'toggle', label: 'Bold name', home: 'identity', default: true }],
  },
  {
    id: 'corporate', name: 'Corporate', description: 'Logo, dividing line, then labelled details.', group: 'Simple',
    supports: ALL, photo: 'none', logo: 'monogram', linkStyle: 'round', fonts: { title: FACES.segoe, text: FACES.segoe },
    colors: { ink: '#0b2545', accent: '#1d72c9', link: '#185fa8' },
    art: readArt('corporate', 'network bottom 34 0b2545 3f9bff 7fd3ff ffd166'), stage: readStage('f4f8fd 12 18'),
    settings: [
      { key: 'caps', type: 'toggle', label: 'Organization in capitals', home: 'identity', default: true },
      { key: 'labels', type: 'toggle', label: 'Labels before details', hint: 'E, P, W and so on', home: 'contact', default: true },
    ],
  },
  {
    id: 'creator', name: 'Creator', description: 'A big coloured name, with links as buttons.', group: 'Simple',
    supports: ALL, photo: 'optional', logo: 'none', linkStyle: 'pills', fonts: { title: FACES.gill, text: FACES.gill },
    colors: { ink: '#2a0a3a', accent: '#f72585', link: '#b5106a' },
    art: readArt('creator', 'memphis top 32 2a0a3a f72585 4cc9f0 ffd60a'), stage: readStage('fff3f9 18 18'),
    settings: [{ key: 'linksHeading', type: 'text', label: 'Words before the links', hint: 'Empty = none', home: 'links', maxLength: 40, placeholder: 'See my latest work', default: '' }],
  },
  {
    id: 'founder', name: 'Founder', description: 'A thick band down the side and a serif name.', group: 'Simple',
    supports: ALL, photo: 'optional', logo: 'optional', linkStyle: 'round', fonts: { title: FACES.didone, text: FACES.corbel },
    colors: { ink: '#1c1a17', accent: '#c08a2b', link: '#875414' },
    art: readArt('founder', 'gold bottom 32 1c1a17 e0a83c ffe2a0 c08a2b'), stage: readStage('fbf6ec 8 18'),
    settings: [{ key: 'band', type: 'select', label: 'Side band', home: 'whole', default: 'thick', options: [{ value: 'thin', label: 'Thin' }, { value: 'thick', label: 'Thick' }] }],
  },
  {
    id: 'consultant', name: 'Consultant', description: 'You on the left, how to reach you on the right.', group: 'Simple',
    supports: ALL, photo: 'optional', logo: 'optional', linkStyle: 'round', fonts: { title: FACES.corbel, text: FACES.corbel },
    colors: { ink: '#0e2f2b', accent: '#12a08b', link: '#0b7263' },
    art: readArt('consultant', 'chart bottom 36 0e2f2b 17c3a9 3c6b64 ffb454'), stage: readStage('f2faf8 12 18'),
    settings: [contactHeading('Get in touch'), { key: 'divider', type: 'toggle', label: 'Line between the columns', home: 'whole', default: true }],
  },
  {
    id: 'freelancer', name: 'Freelancer', description: 'A framed card, like the one in your wallet.', group: 'Simple',
    supports: ALL, photo: 'optional', logo: 'none', linkStyle: 'pills', fonts: { title: FACES.din, text: FACES.din },
    colors: { ink: '#2b1a3d', accent: '#ff7a45', link: '#b8481a' },
    art: readArt('freelancer', 'confetti top 32 2b1a3d ff7a45 ffd166 9b5de5'),
    settings: [
      { key: 'badge', type: 'text', label: 'Badge above your name', hint: 'Empty = none', home: 'identity', maxLength: 40, placeholder: 'Open to new projects', default: '' },
      { key: 'frame', type: 'select', label: 'Frame', home: 'whole', default: 'accent', options: [{ value: 'accent', label: 'Coloured' }, { value: 'soft', label: 'Soft' }] },
    ],
  },
  {
    id: 'academic', name: 'Academic', description: 'Serif, ruled and labelled, with room for office hours.', group: 'Simple',
    supports: ALL, photo: 'none', logo: 'optional', linkStyle: 'round', fonts: { title: FACES.constantia, text: FACES.constantia },
    colors: { ink: '#1f1b3d', accent: '#6c4fd0', link: '#543bb0' },
    art: readArt('academic', 'books bottom 40 1f1b3d 8f77ee e9b44c d1495b'), stage: readStage('f8f6ff 8 18'),
    settings: [{ key: 'hours', type: 'text', label: 'Office hours', hint: 'Empty = none', home: 'contact', maxLength: 60, placeholder: 'Tuesdays, 2 to 4 pm', default: '' }],
  },
  {
    id: 'nonprofit', name: 'Nonprofit', description: 'Your mission on a coloured band.', group: 'Simple',
    supports: ALL, photo: 'none', logo: 'optional', linkStyle: 'round', fonts: { title: FACES.gill, text: FACES.corbel },
    colors: { ink: '#16342a', accent: '#2a9d62', link: '#1c7446' },
    art: readArt('nonprofit', 'hearts bottom 32 16342a 4ccf8b ffd166 ff7b89'), stage: readStage('f1faf4 14 18'),
    settings: [
      { key: 'mission', type: 'text', label: 'Mission', hint: 'On the coloured band. Empty = no band', home: 'whole', maxLength: 110, placeholder: 'What your organization is here to do', default: '' },
      { key: 'place', type: 'select', label: 'Band', home: 'whole', default: 'below', options: [{ value: 'above', label: 'Above' }, { value: 'below', label: 'Below' }] },
    ],
  },
  {
    id: 'sales', name: 'Sales', description: 'Face, details, and a button they cannot miss.', group: 'Simple',
    supports: ALL, photo: 'monogram', logo: 'optional', linkStyle: 'tiles', fonts: { title: FACES.segoe, text: FACES.segoe },
    colors: { ink: '#10243e', accent: '#0c8ce9', link: '#0967ab' },
    art: readArt('sales', 'chevrons bottom 14 10243e ffb703 ffb703 ffb703'), stage: readStage('ffffff 14 18'),
    settings: [{ key: 'buttonSide', type: 'select', label: 'Button place', home: 'button', default: 'under', options: [{ value: 'under', label: 'With the details' }, { value: 'photo', label: 'Under the photo' }] }],
  },
  {
    id: 'compact', name: 'Compact', description: 'Two short lines for long back-and-forth threads.', group: 'Simple',
    supports: ['identity', 'contact', 'links', 'signoff', 'note'], photo: 'none', logo: 'none', linkStyle: 'round', fonts: { title: FACES.segoe, text: FACES.segoe },
    colors: { ink: '#1f2937', accent: '#7c3aed', link: '#6d28d9' },
    art: readArt('compact', 'flow bottom 4 6 1f2937 7c3aed ec4899 f59e0b'),
    settings: [{ key: 'separator', type: 'select', label: 'Between details', home: 'whole', default: '|', options: [{ value: '|', label: 'Bar' }, { value: '·', label: 'Dot' }, { value: '/', label: 'Slash' }] }],
  },
]

export const TEMPLATES: readonly TemplateManifest[] = [...LANDING, ...INDUSTRY, ...PREMIUM, ...WORLD, ...CREATIVE, ...SHOWCASE, ...CORPORATE, ...COLOUR, ...BANNER, ...PORTRAIT, ...TYPE, ...ELEGANT, ...OBJECTS, ...SCREEN, ...SIMPLE]

const BY_ID = new Map(TEMPLATES.map(t => [t.id, t]))
export const DEFAULT_TEMPLATE = 'profile'

/** Any stored value (known id, missing, junk) becomes a template that exists. */
export const getTemplate = (id: unknown): TemplateManifest => (typeof id === 'string' && BY_ID.get(id)) || BY_ID.get(DEFAULT_TEMPLATE)!

/** A template's values, checked against its manifest; bad ones fall back to the default. */
export function readSettings(manifest: TemplateManifest, stored: SettingValues | undefined): SettingValues {
  const out: SettingValues = {}
  for (const f of manifest.settings) {
    const v = stored?.[f.key]
    out[f.key] = f.default
    if (f.type === 'toggle' && typeof v === 'boolean') out[f.key] = v
    if (f.type === 'select' && f.options.some(o => o.value === v)) out[f.key] = v as string
    if (f.type === 'text' && typeof v === 'string') out[f.key] = v.slice(0, f.maxLength)
  }
  return out
}
