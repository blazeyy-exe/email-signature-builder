'use client'

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { InstallGuide } from '@/components/editor/export-panel'
import { Lands, PenLine, Recolour, SiteFooter, Versus, Words } from '@/components/landing-sections'
import { DesignGallery } from '@/components/editor/design-gallery'
import { SignatureView } from '@/components/editor/signature-view'
import { newDoc, withSample } from '@/lib/signature/doc'
import { PICKS } from '@/lib/signature/people'
import { TEMPLATES } from '@/lib/signature/registry'
import { LOCAL_ICONS, renderSignature } from '@/lib/signature/render'
import type { SignatureDoc } from '@/lib/signature/types'
import { useStill } from './editor/use-still'
import { keepName, startWith } from '@/lib/signature/store'

export function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="brand">
      <span className="brand-mark"><svg viewBox="0 0 28 28" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 18.5c4.5-1 9.5-6 9-9-.4-2.300-3.600-1.200-3.700 3-.1 4 1.700 6.500 3.900 6.200 2-.3 2.600-3.200 3.600-3.200s.7 2.200 3.200 2" /></svg></span>
      <span>signature<span className="brand-accent">studio</span></span>
    </button>
  )
}

/** The top menu. It stays in view: clear over the blue opening, solid once the page has moved. */
export function SiteNav({ children }: { children: ReactNode }) {
  const [moved, setMoved] = useState(false)
  useEffect(() => {
    const look = () => setMoved(window.scrollY > 16)
    look()
    window.addEventListener('scroll', look, { passive: true })
    return () => window.removeEventListener('scroll', look)
  }, [])
  return <header className={`site-nav ${moved ? 'moved' : ''}`}><div className="landing-nav">{children}</div></header>
}

/** The sample signature, with the visitor's name on it once they have typed one. */
export const withName = (blank: SignatureDoc, name: string): SignatureDoc => ({ ...blank, tryName: name.trim() })

/** The designs the hero message goes through. */
const SHOWN = ['blue-whale', 'visor', 'manifesto', 'courtside', 'typescale']

/** The designs by how many sit side by side, so the last row is always full. The widths match the grid's in studio.css. */
const TWO_ACROSS = PICKS.filter(id => id !== 'night-drive')
const THREE_ACROSS = TWO_ACROSS.filter(id => id !== 'monochrome')

export function Landing() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [at, setAt] = useState(0)
  const [paused, setPaused] = useState(false)
  /** The first signature waits for the message above it. */
  const [turned, setTurned] = useState(false)

  // Typed before the page was ready.
  useEffect(() => { const early = (document.getElementById('your-name') as HTMLInputElement | null)?.value; if (early) setName(early) }, [])

  const [picks, setPicks] = useState(THREE_ACROSS)
  useEffect(() => {
    const phone = window.matchMedia('(max-width: 760px)')
    const medium = window.matchMedia('(max-width: 1180px)')
    const look = () => setPicks(phone.matches ? PICKS : medium.matches ? TWO_ACROSS : THREE_ACROSS)
    look()
    phone.addEventListener('change', look)
    medium.addEventListener('change', look)
    return () => { phone.removeEventListener('change', look); medium.removeEventListener('change', look) }
  }, [])

  const start = (template?: string) => {
    startWith(name, template)
    router.push('/builder')
  }

  // Someone looking closely, typing, or asking for less motion is not hurried along.
  useEffect(() => {
    if (paused || name || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => { setAt(n => (n + 1) % SHOWN.length); setTurned(true) }, 3200)
    return () => clearInterval(t)
  }, [paused, name])

  const [blank] = useState(() => newDoc())
  const doc = useMemo(() => withName(blank, name), [name, blank])
  const wide = TEMPLATES.find(t => t.id === SHOWN[at])!.wide
  const still = useStill()
  const shown = useMemo(() => renderSignature(withSample({ ...doc, template: SHOWN[at] }), { icons: LOCAL_ICONS, bare: true, still }), [doc, at, still])

  // The next design's pictures are fetched while this one is looked at, so it never arrives half empty.
  useEffect(() => {
    const next = renderSignature(withSample({ ...blank, template: SHOWN[(at + 1) % SHOWN.length] }), { icons: LOCAL_ICONS, bare: true, still })
    const t = setTimeout(() => { for (const [, src] of next.matchAll(/<img[^>]* src="([^"]+)"/g)) new Image().src = src }, 600)
    return () => clearTimeout(t)
  }, [blank, at, still])

  return (
    <div className="landing">
      <SiteNav>
        <Brand onClick={() => router.push('/')} />
        <nav className="landing-links" aria-label="Page">
          <Link href="/designs" className="nav-always" onClick={() => keepName(name)}>Designs</Link>
          <a href="#install">How to add it</a>
        </nav>
        <button type="button" className="button light compact" onClick={() => start()}><span className="wide-only">Open the studio</span><span className="phone-only">Studio</span></button>
      </SiteNav>
      <main>
        <div className="stage-blue">
        <PenLine />
        <section className="hero">
          <div className="hero-copy">
            <h1><Words text="A better email signature." /> <span className="turn"><Words text="It starts with your name." from={4} /></span></h1>
            <p>Type it here and watch it take shape. Then pick a design, add your details, and paste it into Gmail, Outlook or Apple Mail.</p>
            <form className="hero-form" onSubmit={e => { e.preventDefault(); start(SHOWN[at]) }}>
              <label htmlFor="your-name" className="sr-only">Your name</label>
              <input id="your-name" value={name} maxLength={80} onChange={e => setName(e.target.value)} placeholder="Your name" autoComplete="name" />
              <button type="submit" className="button dark">Make it mine <ArrowRight /></button>
            </form>
            <div className="hero-note"><ShieldCheck /> Free, no account needed. Your details stay in your browser unless you log in.</div>
          </div>
          <div className="hero-visual" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
            <div className="mock-window">
              <div className="mock-bar">
                <span className="dot dot-red" /><span className="dot dot-yellow" /><span className="dot dot-green" />
                <span className="mock-context">New message</span>
              </div>
              <div className="mock-letter">
                <p>Hi Sam,</p>
                <p>Lovely to meet you today. I will send the first draft on Thursday.</p>
                <div key={SHOWN[at]} className={`mock-live ${turned ? '' : 'first'}`}><SignatureView html={shown} align="left" wrap={wide ?? 520} fixed={!!wide} /></div>
              </div>
            </div>
            <div className={`design-lines ${paused || name || still ? 'held' : ''}`} role="group" aria-label="Design shown">
              {SHOWN.map((id, i) => <button key={id} type="button" aria-label={TEMPLATES.find(t => t.id === id)!.name} aria-pressed={i === at} onClick={() => { setAt(i); setTurned(true); setPaused(true) }}><i /></button>)}
            </div>
          </div>
        </section>
        </div>

        <Versus doc={doc} onPick={start} />
        <Recolour doc={doc} />

        <section className="wall" id="designs">
          <h2>{TEMPLATES.length} designs, from quiet to loud.</h2>
          <p>Pick one to start with. You can change it at any time and keep what you wrote.</p>
          <div className="wall-grid"><DesignGallery doc={doc} onPick={start} wrap={330} max={0.95} first={picks} /></div>
          <div className="wall-more"><Link href="/designs" className="button primary" onClick={() => keepName(name)}>View more designs <ArrowRight /></Link></div>
        </section>

        <Lands doc={doc} />

        <section className="how" id="install">
          <div>
            <h2>Copy once, paste once.</h2>
            <p>The studio puts the finished signature on your clipboard. These are the steps in your mail app.</p>
          </div>
          <InstallGuide />
        </section>
      </main>
      <SiteFooter onStart={() => start()} />
    </div>
  )
}
