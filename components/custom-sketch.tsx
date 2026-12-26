'use client'
/**
 * One signature at every stage of being made. The pencil drawing follows the finished
 * design line by line: both are 600 by 220, so one can be laid over the other.
 */
import { useState, type CSSProperties } from 'react'
import { Drawn } from '@/components/landing-sections'
import { newDoc } from '@/lib/signature/doc'

/** The design that is made on the page. */
export const MADE = 'blue-whale'

const BLOB = 'M112 14C146-4 196 8 232 6S286 22 284 72S292 136 278 172S214 204 176 196S122 164 108 138S62 98 64 66S88 26 112 14Z'
/** In the order a hand would draw them: the frame, the big shapes, then the details. */
const LINES: readonly (readonly [d: string, move?: string])[] = [
  ['M19 1H581Q599 1 599 19V201Q599 219 581 219H19Q1 219 1 201V19Q1 1 19 1Z'],
  ['M29 79V49A30 30 0 1 1 59 79Z'],
  [BLOB, 'translate(307 8)'],
  ['M-104 16C-96-12-52-36-2-38C46-40 76-16 98-16C104-8 98 12 84 16C62 40 22 52-22 48C-64 46-98 38-104 16Z', 'translate(457 104)'],
  ['M-14 14C0 6 8-4 10-14C2-18-2-30 2-40C14-32 20-24 22-16C32-20 42-18 50-10C40-4 30-2 22-4C18 10 4 24-10 30', 'translate(555 78)'],
  ['M-104 16C-74 28-40 22-6 24C26 26 58 26 84 16', 'translate(457 104)'],
  ['M-52 4Q-46 9-40 4M-8 20C2 34 8 52 0 66C-18 60-28 42-28 24', 'translate(457 104)'],
  ['M-84 27C-56 35-22 36 12 32M-66 28C-34 37 2 34 32 29M-48 29C-12 39 26 32 52 26', 'translate(457 104)'],
  ['M513 206C505 190 523 176 513 156M529 206C521 184 539 168 529 146M583 206C575 180 593 164 583 142M569 206C561 192 579 182 569 170'],
  ['M340 108a4 4 0 1 0 .1 0M350 84a3 3 0 1 0 .1 0M343 62a5 5 0 1 0 .1 0'],
  ['M29 114V103A11 11 0 1 1 40 114ZM29 142V131A11 11 0 1 1 40 142ZM29 170V159A11 11 0 1 1 40 170Z'],
  ['M62 104q8-7 15 0t15 0 15 0 15 0 15 0 15 0 15 0 15 0M62 132q8-7 15 0t15 0 15 0 15 0 15 0M62 160q8-7 15 0t15 0 15 0 15 0 15 0 10-1'],
  ['M103 69q7-6 13 0t13 0 13 0 13 0 13 0 13 0 13 0 13 0 13 0 13 0'],
  ['M35 181H45Q51 181 51 187V197Q51 203 45 203H35Q29 203 29 197V187Q29 181 35 181ZM63 181H73Q79 181 79 187V197Q79 203 73 203H63Q57 203 57 197V187Q57 181 63 181Z'],
]

export function Sketch({ className = '' }: { className?: string }) {
  return (
    <svg className={`sketch ${className}`} viewBox="0 0 600 220" aria-hidden="true">
      <g className="sketch-guides"><path d="M-14 49H320M-14 110H614M304-12V232M59-8V88M457 0V220" /></g>
      <g className="sketch-lines">{LINES.map(([d, move], i) => <path key={i} d={d} transform={move} pathLength={1} style={{ '--i': i } as CSSProperties} />)}</g>
      {/* A second, lighter pass, as nobody draws a line once. */}
      <g className="sketch-lines again" transform="translate(1.6 -1.2) rotate(.25)">{LINES.slice(0, 5).map(([d, move], i) => <path key={i} d={d} transform={move} pathLength={1} style={{ '--i': i + 1 } as CSSProperties} />)}</g>
      <text x="101" y="50" className="sketch-name">Alex Morgan</text>
    </svg>
  )
}

export function Finished({ template = MADE, max = 3 }: { template?: string; max?: number }) {
  const [doc] = useState(() => newDoc())
  return <Drawn doc={doc} template={template} max={max} centred />
}

export const Pencil = ({ className = '' }: { className?: string }) => (
  <svg className={`pencil ${className}`} viewBox="0 0 150 150" aria-hidden="true">
    <path d="M4 146L18 108L122 4Q128-2 134 4L146 16Q152 22 146 28L42 132Z" fill="#ffd83d" />
    <path d="M18 108L122 4L128 10L28 114Z" fill="#ffe98a" /><path d="M38 128L142 24L146 28L42 132Z" fill="#e0b41c" />
    <path d="M112 14L122 4Q128-2 134 4L146 16Q152 22 146 28L136 38Z" fill="#ff8f9c" /><path d="M104 22L112 14L136 38L128 46Z" fill="#d5daea" />
    <path d="M4 146L18 108L28 114L36 122L42 132Z" fill="#f7dcb4" /><path d="M4 146L9 132L18 141Z" fill="#0d1233" />
  </svg>
)
