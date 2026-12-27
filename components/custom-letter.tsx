'use client'
/** The request, written as a letter with blanks to fill in. A first idea takes shape beside it. */
import { useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Check, Heart, Sparkles } from 'lucide-react'
import { Sketch, Finished } from '@/components/custom-sketch'
import { SignatureView } from '@/components/editor/signature-view'
import { useStill } from '@/components/editor/use-still'
import { AGREE } from '@/lib/contacts/details'
import { checkRequest, MAIL_APPS, MOST, packageOf, PACKAGES, priceOf, TEAM, type PackageId, type Problems } from '@/lib/custom/request'
import { HUES, type Hue } from '@/lib/signature/browse'
import { newDoc, withSample } from '@/lib/signature/doc'
import { bestFive, jobOf, MOODS, type Match } from '@/lib/signature/match'
import { TEMPLATES } from '@/lib/signature/registry'
import { LOCAL_ICONS, renderSignature } from '@/lib/signature/render'
import type { Section } from '@/lib/signature/types'

const EMPTY = { package: 'made' as PackageId, people: String(TEAM.included), name: '', role: '', email: '', company: '', website: '', mood: '', colour: '', wish: '', files: '', app: '', by: '', fax: '' }
type Answers = typeof EMPTY
/** Shown until there is something to go by. */
const OPENING: Match[] = ['blue-whale', 'visor', 'sunny-side', 'courtside', 'velvet'].map(template => ({ template }))
/** Each mood is written the way it feels. */
const VOICE: Record<string, CSSProperties> = {
  calm: { fontWeight: 300, letterSpacing: '.02em' }, elegant: { fontFamily: 'Didot, "Bodoni MT", Georgia, serif', fontStyle: 'italic' },
  bold: { fontFamily: '"Arial Black", Arial, sans-serif', fontWeight: 900, letterSpacing: '-.03em' }, playful: { fontFamily: 'var(--font-hand)', fontSize: '1.35em', lineHeight: 1 },
  modern: { fontFamily: 'ui-monospace, Consolas, monospace', letterSpacing: '-.03em' }, classic: { fontFamily: 'Georgia, serif' },
}
const nameOf = (id: string) => TEMPLATES.find(t => t.id === id)!.name

/** The first idea: a real design that suits what the letter says so far, with the writer's own name on it. */
function Idea({ a, liked, onLike }: { a: Answers; liked: string[]; onLike: (id: string) => void }) {
  const [at, setAt] = useState(0)
  const [blank] = useState(() => newDoc())
  const still = useStill()
  const { name, role, company, mood, colour } = useDeferredValue(a)
  const job = jobOf(role)
  const ideas = useMemo(() => (job || mood || colour ? bestFive({ job, mood: mood || undefined, hue: (colour || null) as Hue | null, photo: true }) : OPENING), [job, mood, colour])
  useEffect(() => setAt(0), [ideas])
  const idea = ideas[at] ?? ideas[0]
  const html = useMemo(() => {
    const doc = withSample({ ...blank, template: idea.template, palette: idea.palette, tryName: name.trim() })
    const sections = doc.sections.map(s => (s.type === 'identity' ? ({ ...s, content: { ...s.content, ...(role.trim() && { title: role.trim() }), ...(company.trim() && { organization: company.trim() }) } } as Section) : s))
    return renderSignature({ ...doc, sections }, { icons: LOCAL_ICONS, bare: true, still })
  }, [blank, idea, name, role, company, still])
  const wide = TEMPLATES.find(t => t.id === idea.template)!.wide
  const on = liked.includes(idea.template), people = Math.round(Number(a.people)), price = priceOf(a.package, a.package === 'team' && people >= TEAM.least && people <= TEAM.most ? people : 1)
  const move = (by: number) => setAt((at + by + ideas.length) % ideas.length)
  return (
    <aside className="idea" aria-label="A first idea">
      <p className="idea-title">Something like this?</p>
      <div className={`idea-sheet ${a.package}`}>
        <div key={idea.template} className="idea-view"><SignatureView html={html} wrap={wide ?? 420} fixed={!!wide} max={1.4} /></div>
        <div className="idea-bar">
          <button type="button" aria-label="Previous idea" onClick={() => move(-1)}><ArrowLeft /></button>
          <button type="button" aria-label="Next idea" onClick={() => move(1)}><ArrowRight /></button>
          <b aria-live="polite">{nameOf(idea.template)}</b>
          <button type="button" className="idea-like" aria-pressed={on} onClick={() => onLike(idea.template)}><Heart /> {on ? 'You like this' : 'I like this'}</button>
        </div>
      </div>
      <p className="idea-note">{a.package === 'made' ? 'Yours is drawn from scratch. This only shows me the direction.' : 'It follows your letter. Heart the ones you like and I will see them.'}</p>
      {liked.length > 0 && <ul className="idea-liked" aria-label="Designs you like">{liked.map(id => <li key={id}><button type="button" aria-label={`Remove ${nameOf(id)}`} onClick={() => onLike(id)}><Heart /> {nameOf(id)}</button></li>)}</ul>}
      <div className="idea-price"><b>${price}</b><span>{packageOf(a.package)!.half ? `$${Math.ceil(price / 2)} to start, the rest when you approve.` : 'Paid when you say yes.'} Nothing now.</span></div>
    </aside>
  )
}

const PICTURES: Record<PackageId, ReactNode> = {
  setup: <Finished template="shutter" />, made: <Sketch />, team: <><i /><i /><Finished template="homestead" /></>,
}

export function Letter({ open, contact }: { open: boolean; contact?: string }) {
  const [a, setA] = useState(EMPTY)
  const [liked, setLiked] = useState<string[]>([])
  const [problems, setProblems] = useState<Problems>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [list, setList] = useState(false)
  const [sent, setSent] = useState<{ ref: string; confirmed: boolean; email: string; name: string } | null>(null)
  /** There is no room beside the letter, so the idea goes into it, after the answers that change it most. */
  const [narrow, setNarrow] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const thanks = useRef<HTMLHeadingElement>(null)
  const since = useRef(0)
  /** Stays the same when a request is sent again after an error, so it arrives once. */
  const id = useRef('')

  useEffect(() => {
    since.current = Date.now()
    id.current = crypto.randomUUID()
    const p = packageOf(new URLSearchParams(window.location.search).get('package'))
    if (p) setA(old => ({ ...old, package: p.id }))
    const small = window.matchMedia('(max-width: 1100px)'), fit = () => setNarrow(small.matches)
    fit()
    small.addEventListener('change', fit)
    return () => small.removeEventListener('change', fit)
  }, [])
  useEffect(() => { if (sent) { thanks.current?.focus({ preventScroll: true }); thanks.current?.scrollIntoView({ block: 'center' }) } }, [sent])

  const put = (key: keyof Answers, value: string) => {
    setA(old => ({ ...old, [key]: value }))
    if (key in problems) setProblems(({ [key as keyof Problems]: _, ...rest }) => rest)
  }
  /** The first answer to put right is where the keyboard goes. */
  const show = (found: Problems) => {
    setProblems(found)
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
  }
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy || !open) return
    setError('')
    const filled = { ...a, designs: liked.map(nameOf).join(', ') }
    const { problems: found } = checkRequest(filled)
    if (Object.keys(found).length) return show(found)
    setBusy(true)
    try {
      const res = await fetch('/api/custom', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...filled, list, id: id.current, took: Date.now() - since.current }) })
      const said = await res.json().catch(() => ({}))
      if (res.ok) setSent({ ref: said.ref, confirmed: said.confirmed, email: a.email.trim(), name: a.name.trim() })
      else if (said.problems) show(said.problems)
      else setError(said.error ?? 'That did not work. Try again in a moment.')
    } catch { setError('No connection. Check your internet and try again.') } finally { setBusy(false) }
  }

  /** A blank in a sentence. It grows with what is written in it. */
  const blank = (key: 'name' | 'role' | 'company' | 'website' | 'email' | 'files' | 'people', label: string, example: string, more: { type?: string; inputMode?: 'url' | 'numeric'; autoComplete?: string; min?: number; max?: number } = {}) => (
    <input {...more} className="blank" name={key} aria-label={label} placeholder={example} value={a[key]} maxLength={key === 'people' ? undefined : MOST[key]} size={Math.max(example.length, a[key].length, 3)}
      autoCapitalize={key === 'website' || key === 'email' ? 'none' : undefined}
      aria-invalid={problems[key] ? true : undefined} aria-describedby={problems[key] ? `letter-${key}` : undefined} onChange={e => put(key, e.target.value)} />
  )
  const wrong = (...keys: (keyof Problems)[]) => keys.map(k => problems[k] && <small key={k} id={`letter-${k}`} className="letter-wrong">{problems[k]}</small>)

  if (sent) return (
    <div className="letter-sent">
      <div className="envelope" aria-hidden="true">
        <div><p>Your letter</p><strong>{sent.name}</strong></div>
        <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="55" /><circle cx="60" cy="60" r="40" /><path d="M4 48q10-8 20 0t20 0 20 0 20 0 20 0M4 60q10-8 20 0t20 0 20 0 20 0 20 0M4 72q10-8 20 0t20 0 20 0 20 0 20 0" /></svg>
        <i><Check /></i>
      </div>
      <div>
        <h3 ref={thanks} tabIndex={-1}>Your letter has arrived.</h3>
        <p>I will write back to <b>{sent.email}</b> within one working day with a price and a day.</p>
        <p>{sent.confirmed ? 'A confirmation is on its way to you. If you have a logo or photos, attach them to a reply.' : 'The confirmation email could not be sent, but your letter is safe. Check that the address above is right.'}</p>
        <p>Your reference is <b>{sent.ref}</b>.</p>
        <Link href="/designs" className="button dark">Look at the designs meanwhile</Link>
      </div>
    </div>
  )

  const people = Math.round(Number(a.people)), countable = people >= TEAM.least && people <= TEAM.most
  const idea = <Idea a={a} liked={liked} onLike={d => setLiked(old => (old.includes(d) ? old.filter(x => x !== d) : [...old, d].slice(-6)))} />
  return (
    <div className="desk">
      <form ref={form} className="letter" noValidate onSubmit={submit}>
        {!open && <p className="letter-closed" role="status"><b>Letters open soon.</b> {contact ? <>Until then, write to <a href={`mailto:${contact}`}>{contact}</a>.</> : 'You can try it out, but it cannot be sent yet.'}</p>}
        <p className="letter-hi">Hi Baibhav,</p>

        <p>I’m {blank('name', 'Your name', 'your name', { autoComplete: 'name' })}, {blank('role', 'What you do (optional)', 'what you do', { autoComplete: 'organization-title' })} at {blank('company', 'Company (optional)', 'your company', { autoComplete: 'organization' })}.</p>
        {wrong('name')}

        <fieldset>
          <legend>I’d like a signature that is</legend>
          <div className="tickets">
            {PACKAGES.map(p => (
              <label key={p.id}>
                <input type="radio" name="package" value={p.id} checked={a.package === p.id} onChange={() => put('package', p.id)} />
                <span className={`ticket-picture ${p.id}`} aria-hidden="true">{PICTURES[p.id]}</span>
                <span className="ticket-name"><b>{p.id === 'team' ? 'for my team' : p.name.toLowerCase().replace('you', 'me')}</b><em>${p.price}</em></span>
                <span className="ticket-about">{p.about}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {a.package === 'team' && <p>There are {blank('people', 'How many people', '10', { type: 'number', inputMode: 'numeric', min: TEAM.least, max: TEAM.most })} of us{countable && <>, so that makes <b>${priceOf('team', people)}</b></>}.</p>}
        {wrong('people')}

        <fieldset>
          <legend>It should feel</legend>
          <div className="moods">
            {MOODS.map(m => <button key={m.id} type="button" aria-pressed={a.mood === m.id} title={m.about} style={VOICE[m.id]} onClick={() => put('mood', a.mood === m.id ? '' : m.id)}>{m.name.toLowerCase()}</button>)}
          </div>
        </fieldset>
        <fieldset>
          <legend>with a good splash of</legend>
          <div className="blobs">
            {HUES.map(h => <button key={h.id} type="button" aria-label={h.name} title={h.name} aria-pressed={a.colour === h.id} style={{ '--hue': h.color } as CSSProperties} onClick={() => put('colour', a.colour === h.id ? '' : h.id)}>{a.colour === h.id && <Check />}</button>)}
            <button type="button" className="blob-any" aria-pressed={!a.colour} onClick={() => put('colour', '')}><Sparkles /> you choose</button>
          </div>
        </fieldset>

        {narrow && idea}

        <label className="letter-wish"><span>Here is what I have in mind{a.package !== 'made' && ' (if anything)'}:</span>
          <textarea name="wish" rows={4} value={a.wish} maxLength={MOST.wish} placeholder="I teach people to dive, so something with the sea. And a button to book a lesson." aria-invalid={problems.wish ? true : undefined} aria-describedby={problems.wish ? 'letter-wish' : undefined} onChange={e => put('wish', e.target.value)} />
        </label>
        {wrong('wish')}

        <p>My website is {blank('website', 'Website (optional)', 'mysite.com', { inputMode: 'url', autoComplete: 'url' })} and my logo and photos are at {blank('files', 'Links to your logo and photos (optional)', 'a link, or later')}. I use <select className="blank" name="app" aria-label="Your email app (optional)" value={a.app} onChange={e => put('app', e.target.value)}><option value="">some email app</option>{MAIL_APPS.map(m => <option key={m} value={m}>{m === 'Another one' ? 'another email app' : m}</option>)}</select> and I need it by <input className="blank" type="date" name="by" aria-label="Needed by (optional)" value={a.by} onChange={e => put('by', e.target.value)} />.</p>

        <p>Write back to me at {blank('email', 'Your email', 'you@company.com', { type: 'email', autoComplete: 'email' })}</p>
        {wrong('email')}

        <div className="ask-trap" aria-hidden="true"><label>Leave this empty<input name="fax" tabIndex={-1} autoComplete="off" value={a.fax} onChange={e => put('fax', e.target.value)} /></label></div>
        <label className="letter-list"><input type="checkbox" checked={list} onChange={e => setList(e.target.checked)} /><span>{AGREE.custom} <Link href="/privacy#list" target="_blank">What we keep</Link></span></label>
        <div className="letter-end">
          <p className={`letter-signed ${a.name.trim() ? '' : 'empty'}`} aria-hidden="true"><span>Yours,</span><strong>{a.name.trim() || 'Your name'}</strong></p>
          <button type="submit" className="button primary" disabled={!open} aria-disabled={busy}>{busy ? 'Sending' : 'Send my letter'} {!busy && <ArrowRight />}</button>
        </div>
        <p className="letter-small">You pay nothing now. What you write is used only to answer you, unless you tick the box above. See the <Link href="/privacy#custom">privacy page</Link>.</p>
        <p className="letter-error" role="alert">{error}</p>
      </form>
      {!narrow && idea}
    </div>
  )
}
