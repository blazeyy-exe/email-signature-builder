/** What goes on a personal page: a copy of the signature with only the parts its owner chose to show. */
import { parseDoc, sectionOf } from '@/lib/signature/doc'
import { getTemplate } from '@/lib/signature/registry'
import { CONTACT_KINDS, type ContactItem, type SignatureDoc } from '@/lib/signature/types'

export type ContactKind = ContactItem['kind']
export interface PageData {
  doc: SignatureDoc
  /** Kinds of contact details left out. Only the kinds are kept, never the details themselves. */
  hide: ContactKind[]
  /** Which of its owner's signatures it was made from. */
  from: string
}

/** The signature without hidden parts, private notes, or anything the design does not show. */
export function forPage(doc: SignatureDoc, hide: readonly ContactKind[]): SignatureDoc {
  const { counts: _, copied: __, tryName: ___, banner, ...rest } = doc
  const design = getTemplate(doc.template), none = { url: '', alt: '', visible: false }
  return {
    ...rest,
    label: 'Page',
    sections: doc.sections.filter(s => s.visible).map(s => (s.type === 'contact' ? { ...s, content: { items: s.content.items.filter(i => i.value.trim() && !hide.includes(i.kind)) } }
      : s.type === 'links' ? { ...s, content: { items: s.content.items.filter(i => i.url.trim()) } } : s)),
    photo: doc.photo.visible && design.photo !== 'none' ? { ...doc.photo, sample: undefined } : none,
    logo: doc.logo.visible && design.logo !== 'none' ? doc.logo : none,
    ...(banner?.visible && { banner }),
    templateSettings: doc.templateSettings[doc.template] ? { [doc.template]: doc.templateSettings[doc.template] } : {},
  }
}

/** Reads what was sent or stored. Null when there is no name on it, which a page cannot do without. */
export function parsePage(raw: unknown): PageData | null {
  if (!raw || typeof raw !== 'object') return null
  const { doc: given, hide: kinds, from } = raw as Record<string, unknown>
  const hide = Array.isArray(kinds) ? CONTACT_KINDS.filter(k => kinds.includes(k)) : []
  const read = parseDoc(given), doc = read && forPage(read, hide)
  return doc && nameOf(doc) ? { doc: { ...doc, id: 'page' }, hide, from: typeof from === 'string' ? from.slice(0, 80) : '' } : null
}

export const nameOf = (doc: SignatureDoc) => sectionOf(doc, 'identity')?.content.name.trim() || doc.nameIn?.name.trim() || ''

/** Tells whether two pages would look the same. The ids inside are new each time a signature is read, so they do not count. */
export const samePage = (a: SignatureDoc, b: SignatureDoc) => {
  const print = (d: SignatureDoc) => { const read = parseDoc(JSON.parse(JSON.stringify(d))); return read && JSON.stringify(sorted(forPage(read, [])), (key, v) => (key === 'id' ? undefined : v)) }
  return print(a) === print(b)
}
/** The database gives keys back in its own order. */
const sorted = (v: unknown): unknown => Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, sorted(x)])) : v
