/** The custom signature service: what it costs, and what a request holds. Shared by the page and the server. */
import { tidyEmail } from '@/lib/account/email'
import { HUES } from '@/lib/signature/browse'
import { MOODS } from '@/lib/signature/match'

/** `half` = half is paid before the work starts and half before delivery; otherwise all of it before. */
export const PACKAGES = [
  { id: 'setup', name: 'Set up for you', price: 19, half: false, about: 'Pick any design here. I fill in your details, colours, photo and logo.' },
  { id: 'made', name: 'Made for you', price: 99, half: true, about: 'A new design that nobody else has, with its own animated artwork.' },
  { id: 'team', name: 'Team', price: 149, half: true, about: 'One design, filled in for everyone. Up to 10 people, then $8 each.' },
] as const
export type PackageId = (typeof PACKAGES)[number]['id']
export const packageOf = (id: unknown) => PACKAGES.find(p => p.id === id)

export const TEAM = { included: 10, extra: 8, least: 2, most: 500 }
export const priceOf = (id: PackageId, people: number) => packageOf(id)!.price + (id === 'team' ? Math.max(0, people - TEAM.included) * TEAM.extra : 0)
/** Rounds of changes included. */
export const ROUNDS = 2

export const MAIL_APPS = ['Gmail', 'Outlook', 'Apple Mail', 'Another one'] as const

export const MOST = { name: 80, role: 80, email: 254, company: 120, website: 300, designs: 200, wish: 2000, files: 600 }
export interface CustomRequest {
  package: PackageId; people: number
  name: string; role: string; email: string; company: string; website: string
  /** Names of a mood and a colour the form offers, or ''. */
  mood: string; colour: string
  designs: string; wish: string; files: string; app: string
  /** Year-month-day, or ''. */
  by: string
}
export type Problems = Partial<Record<keyof CustomRequest, string>>

const line = (v: unknown, most: number) => (typeof v === 'string' ? v.replace(/[\s\p{Cc}\u2028\u2029]+/gu, ' ').trim().slice(0, most) : '')
const text = (v: unknown, most: number) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n]/gu, ' ').trim().slice(0, most) : '')

/** Tidies what was filled in, and says what still has to be put right. */
export function checkRequest(v: Record<string, unknown>): { request: CustomRequest; problems: Problems } {
  const p = packageOf(v.package), people = Math.round(Number(v.people))
  const day = line(v.by, 10)
  const request: CustomRequest = {
    package: p?.id ?? 'setup', people: p?.id === 'team' ? people : 1,
    name: line(v.name, MOST.name), role: line(v.role, MOST.role), email: tidyEmail(v.email), company: line(v.company, MOST.company), website: line(v.website, MOST.website),
    mood: MOODS.find(m => m.id === v.mood)?.name ?? '', colour: HUES.find(h => h.id === v.colour)?.name ?? '',
    designs: line(v.designs, MOST.designs), wish: text(v.wish, MOST.wish), files: text(v.files, MOST.files),
    app: MAIL_APPS.find(a => a === v.app) ?? '',
    by: /^\d{4}-\d\d-\d\d$/.test(day) && !Number.isNaN(Date.parse(day)) ? day : '',
  }
  const problems: Problems = {}
  if (!p) problems.package = 'Choose one of the three.'
  if (p?.id === 'team' && !(people >= TEAM.least && people <= TEAM.most)) problems.people = `Fill in a number from ${TEAM.least} to ${TEAM.most}.`
  if (!request.name) problems.name = 'Fill in your name.'
  if (!request.email) problems.email = 'Fill in your full email address, so I can reply.'
  if (p?.id === 'made' && request.wish.length < 10) problems.wish = 'Say in a sentence or two what you would like.'
  return { request, problems }
}
