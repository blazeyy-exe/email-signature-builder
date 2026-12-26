'use client'
/** Every design, drawn with the same signature, with a bar to find one by word, style or colour. */
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Check, Search, Shuffle, X } from 'lucide-react'
import { HUES, huesOf, search, STYLE_NAMES, type Hue } from '@/lib/signature/browse'
import { withSample } from '@/lib/signature/doc'
import { TEMPLATES } from '@/lib/signature/registry'
import { LOCAL_ICONS, renderSignature } from '@/lib/signature/render'
import { GROUPS, type Group, type SignatureDoc, type TemplateManifest } from '@/lib/signature/types'
import { SignatureView } from './signature-view'
import { PickMenu } from './pick-menu'
import { useStill } from './use-still'

type Style = Group | 'All' | 'Picks'
interface Filter { query: string; style: Style; hue: Hue | null }

/** How many of the first designs a phone shows before asking for the rest. The stylesheet hides the others, so it has this number too. */
const SHORT = 12

/** The studio's filter stays as it was while other panels are open. */
let kept: Filter = { query: '', style: 'All', hue: null }

const nameOf = (s: Style) => (s === 'All' ? 'All styles' : s === 'Picks' ? 'New' : STYLE_NAMES[s])

function Card({ t, doc, still, selected, onPick, wrap, max }: {
  t: TemplateManifest; doc: SignatureDoc; still: boolean; selected?: string; onPick: (id: string) => void; wrap: number; max: number
}) {
  const html = useMemo(() => renderSignature(withSample({ ...doc, template: t.id }), { icons: LOCAL_ICONS, bare: true, still }), [doc, still, t.id])
  const on = selected === t.id
  return (
    <button type="button" className={`template-card ${on ? 'selected' : ''}`} aria-pressed={selected ? on : undefined} onClick={() => onPick(t.id)}>
      <span className="template-thumb"><SignatureView html={html} max={max} wrap={t.wide ?? wrap} fixed={!!t.wide} /></span>
      <span className="template-card-copy">
        <strong>{t.name}</strong>
        {on ? <span className="selected-check"><Check /></span> : !selected && <ArrowRight />}
      </span>
    </button>
  )
}

export function DesignGallery({ doc, selected, onPick, wrap, max, first }: {
  doc: SignatureDoc; selected?: string; onPick: (id: string) => void
  wrap: number; max: number
  /** Shows only these until something is searched for or chosen. */
  first?: readonly string[]
}) {
  const start: Filter = { query: '', style: first ? 'Picks' : 'All', hue: null }
  const [filter, setFilter] = useState<Filter>(selected ? kept : start)
  const bar = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const jump = useRef(false)
  const [whole, setWhole] = useState(false)
  const still = useStill()
  const query = useDeferredValue(filter.query)
  const { style } = filter
  // With a palette of one's own every design has the same colours, so there is nothing to sort by.
  const recoloured = !!doc.palette
  const hue = recoloured ? null : filter.hue

  const { shown, counts, hues } = useMemo(() => {
    const inStyle = (t: TemplateManifest, s: Style) => s === 'All' || (s === 'Picks' ? !!first?.includes(t.id) : t.group === s)
    const found = search(TEMPLATES, query)
    const coloured = hue ? found.filter(t => huesOf(t).includes(hue)) : found
    const list = coloured.filter(t => inStyle(t, style))
    return {
      shown: style === 'Picks' ? [...list].sort((a, b) => first!.indexOf(a.id) - first!.indexOf(b.id)) : list,
      counts: (s: Style) => coloured.filter(t => inStyle(t, s)).length,
      hues: new Set(found.filter(t => inStyle(t, style === 'Picks' ? 'All' : style)).flatMap(huesOf)),
    }
  }, [query, hue, style, first])

  const change = (next: Partial<Filter>) => {
    const f = { ...filter, ...next }
    // The picks are a short list to start from; looking for something looks through everything.
    if (f.style === 'Picks' && (f.query.trim() || f.hue)) f.style = 'All'
    if (selected) kept = f
    setFilter(f)
  }
  const clear = () => { change(start); input.current?.focus({ preventScroll: true }) }
  const active = !!filter.query.trim() || !!hue || style !== start.style

  // New results are read from the top, not from wherever the last list was left.
  // A page that only fits its own picks to the screen has not asked for anything new.
  const seen = useRef({ shown, first })
  useEffect(() => {
    const old = seen.current
    seen.current = { shown, first }
    if (old.shown === shown || old.first !== first) return
    const top = grid.current!.getBoundingClientRect().top - bar.current!.getBoundingClientRect().bottom
    // The studio's panel scrolls by itself, except on a phone.
    const panel = grid.current!.closest('.editor')
    const scroller = panel && getComputedStyle(panel).overflowY === 'auto' ? panel : window
    if (top < 0) scroller.scrollBy({ top: top - 44, behavior: 'instant' })
  }, [shown, first])

  // After a surprise, the design it chose comes into view.
  useEffect(() => {
    if (!jump.current) return
    jump.current = false
    grid.current?.querySelector('.selected')?.scrollIntoView({ block: 'center', behavior: still ? 'instant' : 'smooth' })
  }, [selected, still])

  const short = style === 'Picks' && !whole && shown.length > SHORT
  const showRest = () => {
    setWhole(true)
    // The button goes, so the keyboard carries on at the first design it brought.
    requestAnimationFrame(() => (grid.current?.children[SHORT] as HTMLElement | undefined)?.focus({ preventScroll: true }))
  }
  const others = shown.filter(t => t.id !== selected)
  const surprise = () => {
    jump.current = true
    onPick(others[Math.floor(Math.random() * others.length)].id)
  }
  const styles: Style[] = [...(first ? ['Picks' as const] : []), 'All', ...GROUPS]

  return (
    <>
      <div ref={bar} className="finder" role="search" aria-label="Find a design">
        <div className="finder-search">
          <Search aria-hidden="true" />
          <input ref={input} type="search" value={filter.query} maxLength={40} autoComplete="off" aria-label="Search designs" placeholder="Search designs"
            onChange={e => change({ query: e.target.value })} onKeyDown={e => { if (e.key === 'Escape' && filter.query) { e.preventDefault(); change({ query: '' }) } }} />
          {filter.query && <button type="button" aria-label="Clear search" onClick={() => { change({ query: '' }); input.current?.focus() }}><X /></button>}
        </div>
        {selected && <button type="button" className="finder-surprise" disabled={!others.length} onClick={surprise}><Shuffle /> Surprise me</button>}
        <PickMenu className="finder-select" label="Style" value={style} choices={styles.map(s => ({ value: s, label: nameOf(s), count: counts(s) }))} onSelect={s => change({ style: s })} />
        <div className="finder-styles" role="group" aria-label="Style">
          {styles.map(s => (
            <button key={s} type="button" aria-pressed={s === style} disabled={s !== style && !counts(s)} onClick={() => change({ style: s })}>{nameOf(s)}</button>
          ))}
        </div>
        {!recoloured && (
          <div className="finder-hues" role="group" aria-label="Colour">
            {HUES.map(h => (
              <button key={h.id} type="button" title={h.name} aria-label={h.name} aria-pressed={hue === h.id} disabled={hue !== h.id && !hues.has(h.id)}
                onClick={() => change({ hue: hue === h.id ? null : h.id })}><span style={{ background: h.color }}>{hue === h.id && <Check />}</span></button>
            ))}
          </div>
        )}
      </div>
      <div className="finder-found">
        <span role="status">{shown.length === 1 ? '1 design' : `${shown.length} designs`}{recoloured && ', in the colours you chose'}</span>
        {active && <button type="button" onClick={clear}>Clear filters</button>}
      </div>
      <div ref={grid} className={`template-grid ${short ? 'short' : ''}`} role="group" aria-label="Designs">
        {shown.map(t => <Card key={t.id} {...{ t, doc, still, selected, onPick, wrap, max }} />)}
      </div>
      {short && <button type="button" className="button outline show-rest" onClick={showRest}>Show {shown.length - SHORT} more</button>}
      {!shown.length && (
        <div className="finder-none">
          <strong>No design matches that.</strong>
          <p>Try a shorter word, or another style or colour.</p>
          <button type="button" className="button outline" onClick={clear}>Show all designs</button>
          <p className="ask-instead">Or <Link href="/custom" target={selected ? '_blank' : undefined}>have one made for you</Link>.</p>
        </div>
      )}
    </>
  )
}
