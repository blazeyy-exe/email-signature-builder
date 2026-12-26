'use client'
/** How a signature is made, step by step: the picture stays in view and changes as the words go by. */
import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { Finished, Pencil, Sketch } from '@/components/custom-sketch'
import { packageOf, ROUNDS } from '@/lib/custom/request'

const PRICE = packageOf('made')!.price
const STEPS = [
  { name: 'You write to me', about: 'Say what you do and what you like. A few loose words are plenty: a colour, a mood, an animal.', aside: 'Two minutes, and it costs nothing.' },
  { name: 'I name a price and a day', about: 'I read every letter myself. Within one working day you know what it costs and when you will have it.', aside: 'Not for you? Then that is that, and you owe nothing.' },
  { name: 'You say yes, I start drawing', about: 'I send a payment link and pick up the pencil. First the layout, then an idea that could only be yours.', aside: 'Half now and half when you approve. “Set up for you” is paid at once.' },
  { name: 'You get the red pen', about: 'You see it in full colour, before it is finished. Tell me what to move, change or make bigger.', aside: `${ROUNDS === 2 ? 'Two' : ROUNDS} rounds of changes are included.` },
  { name: 'You paste it in, and it moves', about: 'The finished signature arrives with the steps for your email app. From then on every email you send carries it.', aside: 'Gmail, Outlook and Apple Mail.' },
] as const

function Picture({ at }: { at: number }) {
  return (
    <div className="making-stage" data-at={at} aria-hidden="true">
      <div className="mk-note">
        <p>Hi!</p><p>I design products,</p><p>and I love the sea.</p><p>Something calm, please.</p><p>But not boring!</p>
        <p className="mk-by">Alex</p>
        <span className="mk-swatches"><i /><i /><i /></span>
        <svg viewBox="0 0 120 60" className="mk-doodle"><path pathLength={1} d="M4 40C18 14 60 6 88 26C96 22 98 12 94 4C104 6 108 12 108 18C112 12 118 12 118 14C116 24 108 30 100 32C88 56 22 60 4 40ZM28 32v.5" /></svg>
      </div>

      <div className="mk-reply">
        <div className="mk-mail"><b>Re: Something calm, please</b><p>Hi Alex,</p><p>A whale, then. One that swims slowly out of a teal bay, with your name in the same deep blue.</p><p>Shall I?</p></div>
        <div className="mk-tag"><i /><b>${PRICE}</b></div>
        <div className="mk-day"><span>Thursday</span><b>14</b></div>
      </div>

      <div className="mk-board">
        <div className="mk-bar"><span className="dot dot-red" /><span className="dot dot-yellow" /><span className="dot dot-green" /><b>To: Sam</b></div>
        <div className="mk-words"><p>Hi Sam,</p><p>The first draft is attached. Talk on Thursday?</p></div>
        <div className="mk-card">
          <Sketch />
          <div className="mk-colour"><Finished /></div>
          <svg className="mk-marks" viewBox="0 0 600 220">
            <path pathLength={1} d="M94 36C98 4 180 0 236 4S310 22 298 42S190 62 134 59S88 48 100 28" />
            <path pathLength={1} d="M236 -36C232 -24 226 -12 214 -3M214 -3l3-13M214 -3l13-3" />
            <path pathLength={1} d="M452 246C450 232 452 222 456 208M456 208l-9 9M456 208l8 10" />
            <text x="190" y="-42">a bit bigger?</text><text x="398" y="288">love it!</text>
          </svg>
        </div>
        <Pencil />
      </div>
      <div className="mk-paid"><Check /><span>Paid<b>${Math.ceil(PRICE / 2)}</b></span></div>
      <div className="mk-sent"><Check /> Sent</div>
    </div>
  )
}

export function Making() {
  const [at, setAt] = useState(0)
  const list = useRef<HTMLOListElement>(null)
  // The step that crosses a line across the screen is the one shown. On a phone the picture covers the top half.
  useEffect(() => {
    const phone = window.matchMedia('(max-width: 900px)')
    let watch: IntersectionObserver | undefined
    const look = () => {
      watch?.disconnect()
      watch = new IntersectionObserver(seen => { for (const e of seen) if (e.isIntersecting) setAt(Number((e.target as HTMLElement).dataset.step)) }, { rootMargin: phone.matches ? '-76% 0px -24% 0px' : '-52% 0px -48% 0px' })
      for (const li of list.current!.children) watch.observe(li)
    }
    look()
    phone.addEventListener('change', look)
    return () => { watch?.disconnect(); phone.removeEventListener('change', look) }
  }, [])
  return (
    <section className="making" id="how" aria-labelledby="making-title">
      <h2 id="making-title">Watch one being made.</h2>
      <div className="making-grid">
        <div className="making-hold"><Picture at={at} /></div>
        <ol ref={list}>
          {STEPS.map((s, i) => (
            <li key={s.name} data-step={i} className={i === at ? 'now' : ''}>
              <span className="making-n" aria-hidden="true">{i + 1}</span>
              <h3>{s.name}</h3>
              <p>{s.about}</p>
              <p className="making-aside">{s.aside}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
