/** What the contact list holds about someone, and the words they agree to. Shared by the page and the server. */
import { jobOf } from '@/lib/signature/match'
import { getTemplate } from '@/lib/signature/registry'
import type { SignatureDoc } from '@/lib/signature/types'

/** Saved with each person as proof of what they agreed to. When what is kept or done with it changes, change these words and the privacy page with it. */
export const AGREE = {
  studio: 'Save the details in my signature (name, role, company, contact details, links and wording, but never my photo) and email me new designs, tips and offers. If Signature Studio is sold, this list passes to the new owner. I can leave at any time.',
  custom: 'Also save my name, role, company, website and email address and send me new designs, tips and offers. If Signature Studio is sold, this list passes to the new owner. I can leave at any time.',
} as const
export type Source = keyof typeof AGREE

export interface Details {
  name: string; role: string; company: string; phone: string; website: string; address: string
  /** The kind of work the role suggests, and the design they chose. */
  work: string; design: string
  /** The rest: every contact line, social link, button and piece of wording. */
  details: Record<string, string[]>
}
const line = (v: unknown, most = 300) => (typeof v === 'string' ? v.replace(/[\s\p{Cc}\u2028\u2029]+/gu, ' ').trim().slice(0, most) : '')
const PARTS = ['email', 'phone', 'whatsapp', 'website', 'address', 'other', 'links', 'buttons', 'wording', 'name in another language'] as const

/** What a signature says about its owner. No pictures, and nothing they have hidden. Pronouns are left out, as they can be sensitive. */
export function detailsOf(doc: SignatureDoc): Details {
  const out: Details = { name: '', role: '', company: '', phone: '', website: '', address: '', work: '', design: getTemplate(doc.template).name, details: {} }
  const add = (part: (typeof PARTS)[number], v: string) => { const said = v.trim(); if (said) (out.details[part] ??= []).push(said) }
  for (const s of doc.sections) {
    if (!s.visible) continue
    if (s.type === 'identity') { out.name = s.content.name; out.role = s.content.title; out.company = s.content.organization }
    if (s.type === 'contact') for (const i of s.content.items) add(i.kind === 'Mobile' ? 'phone' : (i.kind.toLowerCase() as 'email'), i.value)
    if (s.type === 'links') for (const l of s.content.items) if (l.url.trim()) add('links', `${l.platform}: ${l.url}`)
    if (s.type === 'button') for (const b of [s.content, s.content.second]) if (b?.url.trim()) add('buttons', `${b.label}: ${b.url}`)
    if (s.type === 'signoff' || s.type === 'quote' || s.type === 'note') add('wording', s.content.text)
  }
  add('name in another language', doc.nameIn?.name ?? '')
  const first = (part: string) => out.details[part]?.[0] ?? ''
  return { ...out, phone: first('phone') || first('whatsapp'), website: first('website'), address: first('address'), work: jobOf(out.role) ?? '' }
}

/** Only the parts listed above get through, whatever was sent. */
export function tidyDetails(v: unknown): Details {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>, more = (o.details && typeof o.details === 'object' ? o.details : {}) as Record<string, unknown>
  const role = line(o.role, 120)
  return {
    name: line(o.name, 120), role, company: line(o.company, 160), phone: line(o.phone, 60), website: line(o.website), address: line(o.address), work: jobOf(role) ?? '', design: line(o.design, 60),
    details: Object.fromEntries(PARTS.flatMap(p => { const list = more[p]; const kept = Array.isArray(list) ? list.slice(0, 12).map(x => line(x)).filter(x => x && !x.startsWith('data:')) : []; return kept.length ? [[p, kept]] : [] })),
  }
}
