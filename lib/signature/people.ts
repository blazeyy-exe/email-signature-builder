/** Made-up people for the sample signatures. Their faces are stock photos, in `public/people`. */
import { TEMPLATES } from './registry'

const person = (name: string, title: string) => {
  const first = name.split(' ')[0].toLowerCase()
  return { name, title, email: `${first}@northstar.example`, photo: `/people/${first}.jpg` }
}
const PEOPLE = [
  person('Alex Morgan', 'Product Designer'), person('Daniel Reed', 'Sales Manager'), person('Naomi Clarke', 'Art Director'), person('Peter Lang', 'Finance Director'),
  person('Nina Novak', 'Photographer'), person('Samuel Grant', 'Music Producer'), person('Helen Carter', 'Head of People'), person('Julian Brooks', 'Software Engineer'),
  person('Sofia Marin', 'Marketing Lead'), person('Martin Bell', 'Architect'), person('Diane Foster', 'School Principal'), person('Laura Bennett', 'Legal Counsel'),
]
/** The designs the home page starts with: the newest ones, in an order that keeps like colours apart. */
export const PICKS = [
  'blue-whale', 'sticker-sheet', 'visor', 'shutter', 'manifesto', 'typescale', 'courtside', 'sunny-side', 'humanoid', 'glitch', 'velvet', 'scribble',
  'homestead', 'main-stage', 'multiple-choice', 'pixelfall', 'lotus', 'sidebar', 'streamer', 'night-drive', 'spraycan', 'nightfall', 'patchwork', 'widgets',
  'seal', 'sunroof', 'reply-all', 'slash', 'galactic', 'personal-best', 'three-tiers', 'toggles', 'kickoff', 'monochrome', 'infinity',
]

/** Each design keeps the same person wherever it is shown, and designs listed close together have different ones. */
const WHO = new Map<string, (typeof PEOPLE)[number]>()
/** Designs made for one line of work show someone who does it. */
const CAST: Record<string, [name: string, title: string]> = {
  'big-rig': ['Martin Bell', 'Fleet Manager'], 'clean-line': ['Helen Carter', 'Dentist'], rosewater: ['Sofia Marin', 'Beauty Therapist'], silhouette: ['Daniel Reed', 'Showroom Manager'],
  'heavy-set': ['Naomi Clarke', 'Strength Coach'], 'good-dog': ['Nina Novak', 'Veterinarian'], 'steady-pace': ['Samuel Grant', 'Running Coach'],
}
const near = (list: readonly string[], id: string, reach: number) => { const i = list.indexOf(id); return i < 0 ? [] : list.slice(Math.max(0, i - reach), i + reach + 1).map(n => WHO.get(n)) }
for (const id in CAST) WHO.set(id, PEOPLE.find(p => p.name === CAST[id][0])!)
const LISTED = TEMPLATES.map(t => t.id)
for (const [i, id] of [...PICKS, ...LISTED].entries()) {
  if (WHO.has(id)) continue
  const taken = [...near(LISTED, id, 4), ...near(PICKS, id, 3)]
  const turn = PEOPLE.map((_, n) => PEOPLE[(i + n) % PEOPLE.length])
  WHO.set(id, turn.find(p => !taken.includes(p)) ?? turn[0])
}
export const personOf = (template: string) => { const p = WHO.get(template) ?? PEOPLE[0]; return CAST[template] ? { ...p, title: CAST[template][1] } : p }
