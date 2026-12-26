'use client'
/** The window a new signature starts in: who you are, three questions, and the five designs that suit the answers. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Briefcase, Building2, CalendarHeart, Car, Check, Code2, Coffee, Dumbbell, Flower2, GraduationCap, HandHeart, HeartPulse, Megaphone, Music, Palette, PawPrint, Plane, RefreshCw, Scale, Sparkles, Truck, X } from 'lucide-react'
import { isBlank, LIMITS, newId, sectionOf, withSample } from '@/lib/signature/doc'
import { bestFive, HUES, jobOf, JOBS, MOODS, type Job, type Match, type Mood } from '@/lib/signature/match'
import { getTemplate } from '@/lib/signature/registry'
import { isEmail, LOCAL_ICONS, renderSignature, webUrl } from '@/lib/signature/render'
import type { Hue } from '@/lib/signature/browse'
import type { ContactItem, SignatureDoc } from '@/lib/signature/types'
import { TextField } from './controls'
import { NameLanguage } from './name-language'
import { PictureUpload } from './picture-upload'
import { SignatureView } from './signature-view'
import { useStill } from './use-still'

const JOB_ICONS: Record<Job, typeof Briefcase> = {
  business: Briefcase, sales: Megaphone, design: Palette, tech: Code2, finance: Scale, health: HeartPulse, education: GraduationCap,
  media: Music, property: Building2, travel: Plane, food: Coffee, events: CalendarHeart, charity: HandHeart, beauty: Flower2, fitness: Dumbbell, animals: PawPrint, cars: Car, freight: Truck, other: Sparkles,
}
const STEPS = ['you', 'job', 'mood', 'colour', 'designs'] as const

function Small({ doc, max = 0.8 }: { doc: SignatureDoc; max?: number }) {
  const still = useStill()
  const html = useMemo(() => renderSignature(withSample(doc), { icons: LOCAL_ICONS, bare: true, still }), [doc, still])
  const wide = getTemplate(doc.template).wide
  return <SignatureView html={html} max={max} wrap={wide ?? 300} fixed={!!wide} />
}

export function NewSignature({ base, chosen, onDone, onEmpty, onClose, onPictureDeleted, onLogin }: {
  onLogin?: () => void
  /** What is known already. */
  base: SignatureDoc
  /** A design picked before coming here: then only the details are asked for. */
  chosen?: boolean
  onDone: (d: SignatureDoc) => void
  /** Leaves the questions and starts with nothing filled in. */
  onEmpty?: () => void
  onClose: () => void
  onPictureDeleted: (url: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const [step, setStep] = useState(0)
  const [doc, setDoc] = useState<SignatureDoc>(base)
  const [job, setJob] = useState<Job>()
  const [mood, setMood] = useState<Mood>()
  /** null = any colour. */
  const [hue, setHue] = useState<Hue | null>()
  const [seen, setSeen] = useState<string[]>([])
  const [picked, setPicked] = useState<Match>()
  useEffect(() => { if (!dialog.current?.open) dialog.current?.showModal() }, [])

  const at = STEPS[step]
  const go = (to: number) => {
    if (STEPS[to] === 'designs') setPicked(undefined)
    setStep(to)
    requestAnimationFrame(() => { title.current?.focus({ preventScroll: true }); dialog.current?.scrollTo({ top: 0 }) })
  }

  const who = sectionOf(doc, 'identity')!.content
  const setWho = (patch: Partial<typeof who>) => setDoc(d => ({ ...d, sections: d.sections.map(s => (s.type === 'identity' ? { ...s, content: { ...s.content, ...patch } } : s)) }))
  const items = sectionOf(doc, 'contact')!.content.items
  const valueOf = (kind: ContactItem['kind']) => items.find(i => i.kind === kind)?.value ?? ''
  const setItem = (kind: ContactItem['kind'], value: string) => setDoc(d => ({
    ...d, sections: d.sections.map(s => (s.type !== 'contact' ? s : { ...s, content: { items: s.content.items.some(i => i.kind === kind)
      ? s.content.items.map(i => (i.kind === kind ? { ...i, value } : i)) : [...s.content.items, { id: newId(), kind, value }] } })),
  }))
  const photo = webUrl(doc.photo.url)
  const guess = useMemo(() => jobOf(who.title), [who.title])
  const five = useMemo(() => bestFive({ job, mood, hue, photo: !!photo }, seen), [job, mood, hue, photo, seen])
  const dressed = (m: Match): SignatureDoc => ({ ...doc, template: m.template, palette: m.palette })
  const best = picked ?? five[0]

  const finish = (d: SignatureDoc) => {
    const name = who.name.trim() || d.nameIn?.name.trim()
    // Read aloud by screen readers, and shown where pictures are blocked.
    const alt = d.photo.alt.trim() || (photo && name ? `Photo of ${name}` : '')
    onDone({ ...d, photo: { ...d.photo, alt }, label: d.label.trim() && !isBlank(d) && name ? d.label : base.label })
    dialog.current?.close()
  }
  const answer = <T,>(set: (v: T) => void) => (v: T) => { set(v); setSeen([]); go(step + 1) }

  const heads: Record<(typeof STEPS)[number], [string, string]> = {
    you: ['Who is it for?', 'Fill in what you have. The rest can wait.'],
    job: ['What do you do?', 'We look for designs that fit your work.'],
    mood: ['How should it feel?', 'Pick the one closest to you.'],
    colour: ['Which colour is yours?', 'Every design you see next will wear it.'],
    designs: ['Five designs that suit you', 'Each one already has your details. Pick one; you can change it any time.'],
  }

  return (
    <dialog ref={dialog} className="dialog starter" aria-labelledby="starter-title" onClose={onClose}>
      <div>
        <div className="starter-top">
          {step > 0 ? <button type="button" className="icon-button" aria-label="Back" onClick={() => go(step - 1)}><ArrowLeft /></button> : <span />}
          {!chosen && <div className="starter-steps" role="img" aria-label={`Step ${step + 1} of ${STEPS.length}`}>{STEPS.map((s, i) => <i key={s} data-on={i <= step || undefined} />)}</div>}
          <button type="button" className="icon-button" aria-label="Close" onClick={() => dialog.current?.close()}><X /></button>
        </div>
        <div key={at} className="starter-page">
          <h2 id="starter-title" ref={title} tabIndex={-1}>{heads[at][0]}</h2>
          <p className="helper">{heads[at][1]}</p>

          {at === 'you' && (
            <form id="starter-you" className="starter-you" onSubmit={e => { e.preventDefault(); if (chosen) finish(doc); else go(1) }}>
              <div>
                <PictureUpload kind="photo" url={doc.photo.url} round look={chosen ? doc : undefined} onUse={url => setDoc(d => ({ ...d, photo: { ...d.photo, url } }))} onDeleted={onPictureDeleted} />
                <TextField id="start-photo" label="Or paste its web address" type="url" max={LIMITS.url} value={doc.photo.url} placeholder="https://northstar.co/photo.png"
                  onChange={url => setDoc(d => ({ ...d, photo: { ...d.photo, url } }))} error={!!doc.photo.url.trim() && !photo && 'Use the full address of the picture, starting with https://'} />
              </div>
              <div>
                <TextField id="start-name" label="Name" max={LIMITS.name} value={who.name} placeholder="Alex Morgan" onChange={name => setWho({ name })} />
                <NameLanguage id="start" value={doc.nameIn} onChange={nameIn => setDoc(d => ({ ...d, nameIn }))} />
                <div className="form-grid">
                  <TextField id="start-title" label="Role" max={LIMITS.title} value={who.title} placeholder="Product Designer" onChange={v => setWho({ title: v })} />
                  <TextField id="start-organization" label="Organization" max={LIMITS.organization} value={who.organization} placeholder="Northstar" onChange={organization => setWho({ organization })} />
                </div>
                <div className="form-grid">
                  <TextField id="start-email" label="Email" max={LIMITS.contact} value={valueOf('Email')} placeholder="alex@northstar.co" onChange={v => setItem('Email', v)} error={!!valueOf('Email').trim() && !isEmail(valueOf('Email')) && 'This email address is not complete.'} />
                  <TextField id="start-phone" label="Phone" max={LIMITS.contact} value={valueOf('Phone')} placeholder="+1 555 014 2280" onChange={v => setItem('Phone', v)} />
                </div>
                <TextField id="start-website" label="Website" max={LIMITS.contact} value={valueOf('Website')} placeholder="northstar.co" onChange={v => setItem('Website', v)} />
              </div>
            </form>
          )}

          {at === 'job' && (
            <div className="starter-jobs" role="group" aria-labelledby="starter-title">
              {JOBS.map(j => { const Icon = JOB_ICONS[j.id]; return (
                <button key={j.id} type="button" aria-pressed={(job ?? guess) === j.id} onClick={() => answer(setJob)(j.id)}><Icon aria-hidden="true" /><span>{j.name}</span></button>
              ) })}
            </div>
          )}

          {at === 'mood' && (
            <div className="starter-moods" role="group" aria-labelledby="starter-title">
              {MOODS.map(m => (
                <button key={m.id} type="button" aria-pressed={mood === m.id} onClick={() => answer(setMood)(m.id)}>
                  <span className="starter-thumb"><Small doc={{ ...doc, template: m.show, palette: undefined }} /></span>
                  <b>{m.name}</b><small>{m.about}</small>
                </button>
              ))}
            </div>
          )}

          {at === 'colour' && (
            <div className="starter-colours" role="group" aria-labelledby="starter-title">
              {HUES.map(h => <button key={h.id} type="button" aria-pressed={hue === h.id} onClick={() => answer(setHue)(h.id)}><i style={{ background: h.color }} /><span>{h.name}</span></button>)}
              <button type="button" aria-pressed={hue === null} onClick={() => answer(setHue)(null)}><i className="any" /><span>Any colour</span></button>
            </div>
          )}

          {at === 'designs' && (
            <div className="starter-five" role="group" aria-labelledby="starter-title">
              {five.map((m, i) => {
                const on = best.template === m.template
                return (
                  <button key={m.template} type="button" aria-pressed={on} onClick={() => setPicked(m)} onDoubleClick={() => finish(dressed(m))}>
                    <span className="starter-thumb"><Small doc={dressed(m)} max={0.95} /></span>
                    <b>{getTemplate(m.template).name}{i === 0 && !seen.length && <em>Best match</em>}{on && <Check aria-hidden="true" />}</b>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="starter-foot">
          {at === 'you' && <>
            {onEmpty ? <button type="button" className="text-button" onClick={() => { onEmpty(); dialog.current?.close() }}>Skip, start empty</button> : onLogin ? <button type="button" className="text-button" onClick={onLogin}>Have an account? Log in</button> : <span />}
            <button type="submit" form="starter-you" className="button primary">{chosen ? `Use ${getTemplate(doc.template).name}` : 'Continue'} <ArrowRight /></button>
          </>}
          {(at === 'job' || at === 'mood') && <><span /><button type="button" className="button outline" onClick={() => { if (at === 'job' && !job && guess) setJob(guess); go(step + 1) }}>{(at === 'job' ? job ?? guess : mood) ? 'Continue' : 'Skip this one'} <ArrowRight /></button></>}
          {at === 'colour' && <span />}
          {at === 'designs' && <>
            <button type="button" className="button outline" onClick={() => { setSeen(s => (s.length >= 25 ? [] : [...s, ...five.map(m => m.template)])); setPicked(undefined) }}><RefreshCw /> Show five others</button>
            <button type="button" className="button primary" onClick={() => finish(dressed(best))}>{`Use ${getTemplate(best.template).name}`} <ArrowRight /></button>
          </>}
        </div>
      </div>
    </dialog>
  )
}
