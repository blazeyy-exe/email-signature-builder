'use client'
/** Signatures made to order: what happens, step by step, and the letter to ask for one. */
import type { PointerEvent, ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowDown, ArrowRight, ChevronDown } from 'lucide-react'
import { Letter } from '@/components/custom-letter'
import { Making } from '@/components/custom-making'
import { Finished, Pencil, Sketch } from '@/components/custom-sketch'
import { SiteNav } from '@/components/landing'
import { SiteFooter, Words } from '@/components/landing-sections'
import { PACKAGES, ROUNDS } from '@/lib/custom/request'
import { TEMPLATES } from '@/lib/signature/registry'

/** Shown as examples of the work, each on a colour of its own. */
const WORK = [['humanoid', '#c9b8ff'], ['shutter', '#0f3b37'], ['sticker-sheet', '#ff9ed8'], ['homestead', '#ffd83d']] as const

const QUESTIONS: readonly (readonly [string, ReactNode])[] = [
  ['Do I pay now?', 'No. Writing to me is free. You pay only after you have seen the price and the delivery date and agreed to them.'],
  ['Which email apps does it work in?', 'Gmail, Outlook and Apple Mail. Moving pictures play in most of them; some desktop versions of Outlook show a still picture instead.'],
  ['Can I change it myself afterwards?', '“Set up for you” and “Team” open in the studio, where you can change details, colours and links for free. A new design comes to you finished; write to me when something in it has to change.'],
  ['Will someone else get the same design?', '“Made for you” is drawn for you and is not offered to anyone else. The other two packages use the designs on this site, filled in for you.'],
  ['What if I do not like it?', <>{ROUNDS === 2 ? 'Two' : ROUNDS} rounds of changes are included. If you cancel before work starts, you get all your money back. The <Link href="/terms#custom">terms</Link> say what happens after that.</>],
]

/** A drawing that turns into the real thing where the pencil passes. It follows the pointer, and moves by itself until then. */
function Opening() {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--w', String(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))))
    e.currentTarget.classList.add('held')
  }
  const leave = (e: PointerEvent<HTMLDivElement>) => { e.currentTarget.classList.remove('held'); e.currentTarget.style.removeProperty('--w') }
  return (
    <div className="opening" onPointerMove={move} onPointerLeave={leave} aria-hidden="true">
      <div className="opening-card"><Sketch /><div className="opening-colour"><Finished /></div></div>
      <Pencil />
    </div>
  )
}

export function Custom({ open, contact }: { open: boolean; contact?: string }) {
  const router = useRouter()
  const start = () => router.push('/builder')
  return (
    <div className="landing made">
      <SiteNav onStart={start} />
      <main>
        <div className="stage-blue made-hero">
          <div className="made-top">
            <h1><Words text="You describe it." /> <span className="turn"><Words text="I draw it." from={3} /></span></h1>
            <div>
              <p>An email signature made by hand, from your idea to a finished one that moves. From ${Math.min(...PACKAGES.map(p => p.price))}.</p>
              <div className="made-go"><a href="#request" className="button light">Write to me <ArrowRight /></a><a href="#how" className="made-how">Watch one being made <ArrowDown /></a></div>
            </div>
          </div>
          <Opening />
        </div>

        <Making />

        <section className="made-request" id="request" aria-labelledby="request-title">
          <div className="made-ask"><h2 id="request-title">Now you. Write me a letter.</h2><p>Fill in the blanks and watch a first idea take shape. Only your name, your email and a word about your idea are needed.</p></div>
          <Letter open={open} contact={contact} />
        </section>

        <section className="made-work" aria-labelledby="work-title">
          <h2 id="work-title">Also drawn here.</h2>
          <div>
            {WORK.map(([id, color]) => {
              const t = TEMPLATES.find(x => x.id === id)!
              return <figure key={id}><div style={{ background: color }}><Finished template={id} max={1.6} /></div><figcaption><b>{t.name}</b> {t.description}</figcaption></figure>
            })}
          </div>
          <p>These are designs from this site, shown with made-up people. <Link href="/designs">See all {TEMPLATES.length}</Link></p>
        </section>

        <section className="made-questions" aria-labelledby="questions-title">
          <h2 id="questions-title">Before you ask.</h2>
          <div>{QUESTIONS.map(([q, answer]) => <details key={q}><summary>{q}<ChevronDown aria-hidden="true" /></summary><p>{answer}</p></details>)}</div>
        </section>
      </main>
      <SiteFooter onStart={start} />
    </div>
  )
}
