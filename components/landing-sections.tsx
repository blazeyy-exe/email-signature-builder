'use client'
/** Home page sections that show the product working, drawn with the visitor's own name. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import Link from 'next/link'
import { ArrowRight, Check, MoveHorizontal } from 'lucide-react'
import { PALETTES } from '@/lib/signature/brand'
import { sectionOf, withSample } from '@/lib/signature/doc'
import { TEMPLATES } from '@/lib/signature/registry'
import { LOCAL_ICONS, renderSignature } from '@/lib/signature/render'
import type { SignatureDoc } from '@/lib/signature/types'
import { SignatureView } from './editor/signature-view'
import { useStill } from './editor/use-still'

/** Words that rise into place one after another. `from` is how many came before. */
export function Words({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(' ').map((word, i) => <span key={i}>{i > 0 && ' '}<span className="word"><span style={{ '--i': from + i } as CSSProperties}>{word}</span></span></span>)
}

/** A pen stroke that draws itself across the blue stage. */
export function PenLine() {
  return <svg className="pen-line" viewBox="0 0 1500 620" aria-hidden="true"><path pathLength={1} d="M-40 470C170 440 420 250 400 110 385 10 250 70 250 270c0 190 90 290 190 270 110-22 130-190 210-190 70 0 10 170 90 170 90 0 100-190 180-190 70 0 0 180 80 180 110 0 160-330 270-330 90 0 60 150-40 160-60 6-60-70 20-60 130 16 130 220 330 130" /></svg>
}

/** True from the first time `share` of the element is on screen. */
function useSeen<T extends Element>(share: number) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const watch = new IntersectionObserver(e => { if (e.some(i => i.isIntersecting)) { setSeen(true); watch.disconnect() } }, { threshold: share })
    watch.observe(ref.current)
    return () => watch.disconnect()
  }, [share])
  return [ref, seen] as const
}

const wideOf = (id: string) => TEMPLATES.find(t => t.id === id)?.wide

/** `phone` lays it out at a phone's width, where the columns of a wide design stack. */
export function Drawn({ doc, template, max = 1, phone, centred = phone }: { doc: SignatureDoc; template: string; max?: number; phone?: boolean; centred?: boolean }) {
  const still = useStill()
  const html = useMemo(() => renderSignature(withSample({ ...doc, template }), { icons: LOCAL_ICONS, bare: true, still }), [doc, template, still])
  const wide = wideOf(template)
  return <SignatureView html={html} align={centred ? 'center' : 'left'} wrap={phone ? 330 : wide ?? 520} fixed={phone || !!wide} max={max} />
}

/** Which design each section shows. */
const IN = { before: 'sticker-sheet', after: 'humanoid', recolour: 'shutter', phone: 'personal-best', inbox: 'sunny-side' }

/**
 * The two wipes. Each covers part of the scroll through the section (0 to 1), and moves
 * between two places across the stage (0 to 1). It waits a little way in, to be grabbed.
 */
const WIPES = [
  { name: 'one', from: 0.1, to: 0.42, min: 0.08, max: 1, label: 'Compare the plain signature with a designed one' },
  { name: 'two', from: 0.56, to: 0.88, min: 0.08, max: 0.92, label: 'Compare the two designs' },
] as const
/** Where the second handle has come in and waits. */
const NEXT = 0.53
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))

/**
 * The page holds still here while a plain signature is wiped into designed ones, by
 * scrolling or by dragging a handle. Dragging scrolls the page, so the two always agree.
 */
export function Versus({ doc: blank, onPick }: { doc: SignatureDoc; onPick: (template: string) => void }) {
  // The same person in all three.
  const doc = useMemo(() => withSample({ ...blank, template: IN.before }), [blank])
  const ref = useRef<HTMLElement>(null)
  const handles = useRef<(HTMLDivElement | null)[]>([])
  const held = useRef<number | null>(null)
  const redraw = useRef(() => {})
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0
    const draw = () => {
      frame = 0
      const box = el.getBoundingClientRect()
      const p = -box.top / Math.max(1, box.height - window.innerHeight)
      WIPES.forEach((w, i) => {
        const waiting = i === 0 ? w.min : w.min * clamp((p - WIPES[0].to) / (NEXT - WIPES[0].to), 0, 1)
        const at = p <= w.from ? waiting : w.min + (w.max - w.min) * clamp((p - w.from) / (w.to - w.from), 0, 1)
        el.style.setProperty(`--${w.name}`, String(at))
        const handle = handles.current[i]
        if (!handle) return
        handle.setAttribute('aria-valuenow', String(Math.round(at * 100)))
        handle.toggleAttribute('data-waiting', at <= w.min + 0.01)
        handle.style.visibility = at > 0 && at < 1 || held.current === i ? 'visible' : 'hidden'
      })
    }
    const ask = () => { frame ||= requestAnimationFrame(draw) }
    draw()
    redraw.current = draw
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', ask); window.removeEventListener('resize', ask) }
  }, [])

  const scrollToPart = (p: number, smooth = false) => {
    const el = ref.current!
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + p * (el.offsetHeight - window.innerHeight), behavior: smooth ? 'smooth' : 'instant' })
    // At once, so that quick key presses add up.
    if (!smooth) redraw.current()
  }
  const moveTo = (i: number, at: number) => {
    const w = WIPES[i]
    scrollToPart(w.from + (w.to - w.from) * clamp((at - w.min) / (w.max - w.min), 0, 1))
  }
  const grab = useRef(0)
  const start = (i: number) => (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const box = e.currentTarget.getBoundingClientRect()
    grab.current = e.clientX - (box.left + box.width / 2)
    held.current = i
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const drag = (i: number) => (e: PointerEvent<HTMLDivElement>) => {
    if (held.current !== i) return
    const stage = e.currentTarget.parentElement!.getBoundingClientRect()
    moveTo(i, (e.clientX - grab.current - stage.left) / stage.width)
  }
  const drop = (i: number) => () => {
    if (held.current !== i) return
    held.current = null
    // The first one is all the way across: bring in the next.
    if (i === 0 && Number(ref.current!.style.getPropertyValue('--one')) > 0.97) scrollToPart(NEXT, true)
  }
  const press = (i: number) => (e: KeyboardEvent<HTMLDivElement>) => {
    const w = WIPES[i]
    const now = Number(ref.current!.style.getPropertyValue(`--${w.name}`))
    const step = { ArrowRight: 0.06, ArrowUp: 0.06, ArrowLeft: -0.06, ArrowDown: -0.06, PageUp: 0.2, PageDown: -0.2, Home: -1, End: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    // Past the end of one is the start of the other.
    const other = i === 0 && now + step >= 0.99 ? 1 : i === 1 && step < 0 && now <= w.min + 0.01 ? 0 : i
    if (other === i) return moveTo(i, now + step)
    if (other === 1) scrollToPart(NEXT); else moveTo(0, 0.9)
    handles.current[other]?.focus({ preventScroll: true })
  }

  const who = sectionOf(doc, 'identity')!.content
  const plain = (sectionOf(doc, 'contact')?.content.items ?? []).filter(i => i.value.trim())
  const letter = (
    <>
      <p>Hi Sam,</p>
      <p>Lovely to meet you today. I will send the first draft on Thursday.</p>
    </>
  )
  return (
    <section className="versus" ref={ref} aria-label="Before and after">
      <div className="versus-stage">
        <div className="world plain">
          <h2>This is how most emails end.</h2>
          <div className="world-letter">
            {letter}
            <div className="world-sig typed">
              <span>{who.name}</span><span>{who.title}, {who.organization}</span>
              {plain.map(i => <span key={i.id}>{i.value}</span>)}
            </div>
          </div>
          <p className="world-note">Easy to skip, and nothing to remember.</p>
        </div>
        <div className="world bright">
          <h2>This is how yours could.</h2>
          <div className="world-letter">{letter}<div className="world-sig"><Drawn doc={doc} template={IN.before} max={1.3} /></div></div>
          <p className="world-note">Same words. Now they see who you are.</p>
        </div>
        <div className="world deep">
          <h2>Or like this. It’s your call.</h2>
          <div className="world-letter">{letter}<div className="world-sig"><Drawn doc={doc} template={IN.after} max={1.3} /></div></div>
          <p className="world-note"><button type="button" className="button light" onClick={() => onPick(IN.after)}>Start with this one <ArrowRight /></button></p>
        </div>
        {WIPES.map((w, i) => (
          <div key={w.name} ref={el => { handles.current[i] = el }} className={`wipe ${w.name}`}
            role="slider" tabIndex={0} aria-label={w.label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={i === 0 ? 8 : 0}
            onPointerDown={start(i)} onPointerMove={drag(i)} onPointerUp={drop(i)} onPointerCancel={drop(i)} onLostPointerCapture={drop(i)} onKeyDown={press(i)}>
            <span><MoveHorizontal /></span>
            <b aria-hidden="true">Drag me</b>
          </div>
        ))}
      </div>
    </section>
  )
}

/** One design in every set of colours. */
export function Recolour({ doc }: { doc: SignatureDoc }) {
  const [id, setId] = useState('sunset')
  const palette = PALETTES.find(p => p.id === id)!
  const dyed = useMemo(() => ({ ...doc, palette: { id } }), [doc, id])
  return (
    <section className="recolour" aria-labelledby="recolour-title">
      <div className="recolour-copy">
        <h2 id="recolour-title">Your colours, in one click.</h2>
        <p>Try one. The whole design follows, down to the icons, and pale text is darkened so it stays readable.</p>
        <div className="recolour-dots" role="group" aria-label="Colours">
          {PALETTES.map(p => (
            <button key={p.id} type="button" aria-label={p.name} aria-pressed={p.id === id} onClick={() => setId(p.id)}>
              <span style={{ background: `linear-gradient(135deg, ${p.ink} 33%, ${p.accent} 33% 67%, ${p.second} 67%)` }}>{p.id === id && <Check />}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="recolour-stage" style={{ background: palette.ink }}>
        <div className="recolour-card"><Drawn doc={dyed} template={IN.recolour} max={1.2} /></div>
        <b aria-live="polite">{palette.name}</b>
      </div>
    </section>
  )
}

/** The same signature in the places that usually break one. */
export function Lands({ doc }: { doc: SignatureDoc }) {
  const still = useStill()
  const [dark, blocked] = useMemo(() => {
    const own = withSample({ ...doc, template: IN.inbox })
    // Without a photo the initials stand in as real text, which arrives whether pictures do or not.
    const plain = { ...own, photo: { ...own.photo, url: '', sample: undefined } }
    return [renderSignature(own, { icons: LOCAL_ICONS, bare: true, still, dark: true }), renderSignature(plain, { icons: LOCAL_ICONS, bare: true, still, noImages: true })]
  }, [doc, still])
  const wide = wideOf(IN.inbox)
  return (
    <section className="lands" aria-labelledby="lands-title">
      <h2 id="lands-title">Made for awkward inboxes.</h2>
      <p>The studio shows you phone and dark mode while you edit, and checks your signature before you copy it.</p>
      <div className="lands-grid">
        <article className="land phone">
          <div><h3>On a small phone</h3><p>Every design is checked at phone width, so nothing is cut off.</p></div>
          <div className="land-phone"><p>Hi Sam,</p><p>See you on Thursday.</p><div className="land-view"><Drawn doc={doc} template={IN.phone} phone /></div></div>
        </article>
        <article className="land dark">
          <div><h3>In dark mode</h3><p>Colours hold up on a black background.</p></div>
          <div className="land-view"><SignatureView html={dark} wrap={wide ?? 520} fixed={!!wide} /></div>
        </article>
        <article className="land blocked">
          <div><h3>With pictures blocked</h3><p>Your name and details are real text, so they still arrive.</p></div>
          <div className="land-view"><SignatureView html={blocked} wrap={wide ?? 520} fixed={!!wide} /></div>
        </article>
      </div>
    </section>
  )
}

/** The end of the page, signed by its maker. The name is written when it comes into view. */
export function SiteFooter({ onStart }: { onStart: () => void }) {
  const [start, started] = useSeen<HTMLDivElement>(0.45)
  const [end, ended] = useSeen<HTMLDivElement>(0.4)
  const [name, signed] = useSeen<HTMLParagraphElement>(0.6)
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div ref={start} className={`footer-start ${started ? 'in' : ''}`}>
          <h2><Words text="Ready to create yours?" /></h2>
          <div className="footer-go"><button type="button" className="button primary" onClick={onStart}>Create your signature <ArrowRight /></button></div>
        </div>
        <div ref={end} className={`footer-end ${ended ? 'in' : ''}`}>
          <div className="footer-about">
            <b>signaturestudio</b>
            <p>Free, with no account needed. What you type stays in your browser unless you log in or choose to share it.</p>
            <nav aria-label="Footer">
              <Link href="/designs">Designs</Link>
              <Link href="/custom">Made for you</Link>
              <Link href="/#install">How to add it</Link>
              <Link href="/builder">Open the studio</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
            </nav>
          </div>
          <p ref={name} className={`signed ${signed ? 'written' : ''}`}>
            <span>Made by</span>
            <strong>Baibhav</strong>
            <svg viewBox="0 0 320 26" aria-hidden="true"><path pathLength={1} d="M4 17C70 6 190 2 312 8 230 9 150 14 96 23" /></svg>
          </p>
        </div>
      </div>
    </footer>
  )
}
