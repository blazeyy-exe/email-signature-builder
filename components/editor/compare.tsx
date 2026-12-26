'use client'
/** Two designs next to each other, both with your own signature in them. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeftRight, Check, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { GMAIL_LIMIT, withSample } from '@/lib/signature/doc'
import { getTemplate, TEMPLATES } from '@/lib/signature/registry'
import { LOCAL_ICONS, renderSignature } from '@/lib/signature/render'
import type { SignatureDoc } from '@/lib/signature/types'
import { Options } from './controls'
import { PickMenu } from './pick-menu'
import { SignatureView } from './signature-view'
import { useStill } from './use-still'

const NAMES = TEMPLATES.map(d => ({ value: d.id, label: d.name })).sort((a, b) => a.label.localeCompare(b.label))
const PHONE = 320

export function Compare({ doc, current, onUse, onClose }: { doc: SignatureDoc; current: string; onUse: (id: string) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [pair, setPair] = useState<[string, string]>(() => [current, neighbour(current, 1)])
  const [width, setWidth] = useState<'computer' | 'phone'>('computer')
  const [page, setPage] = useState<'light' | 'dark'>('light')
  useEffect(() => { if (!dialog.current?.open) dialog.current?.showModal() }, [])
  const put = (side: 0 | 1, id: string) => setPair(p => (side ? [p[0], id] : [id, p[1]]))
  return (
    <dialog ref={dialog} className="dialog compare" aria-labelledby="compare-title" onClose={onClose}>
      <div>
        <div className="dialog-head">
          <div><h2 id="compare-title">Compare two designs</h2><p className="helper">Both show your own details. Change either side, then keep the one you like.</p></div>
          <button type="button" className="icon-button" aria-label="Close" onClick={() => dialog.current?.close()}><X /></button>
        </div>
        <div className="compare-bar">
          <Options label="Width" value={width} onSelect={setWidth} options={[{ value: 'computer', label: 'Computer' }, { value: 'phone', label: 'Phone' }]} />
          <Options label="Page" value={page} onSelect={setPage} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
          <button type="button" className="button outline compact" onClick={() => setPair(([a, b]) => [b, a])}><ArrowLeftRight /> Swap</button>
        </div>
        <div className="compare-pair">
          {([0, 1] as const).map(side => (
            <Side key={side} label={side ? 'Second design' : 'First design'} doc={doc} id={pair[side]} current={current} phone={width === 'phone'} dark={page === 'dark'} onPick={id => put(side, id)}
              onUse={() => { onUse(pair[side]); dialog.current?.close() }} />
          ))}
        </div>
      </div>
    </dialog>
  )
}

/** The next design along, in the order they are listed. */
function neighbour(id: string, step: 1 | -1) {
  const i = NAMES.findIndex(n => n.value === id)
  return NAMES[(i + step + NAMES.length) % NAMES.length].value
}

function Side({ label, doc, id, current, phone, dark, onPick, onUse }: { label: string; doc: SignatureDoc; id: string; current: string; phone: boolean; dark: boolean; onPick: (id: string) => void; onUse: () => void }) {
  const still = useStill()
  const design = getTemplate(id)
  const mine = useMemo(() => withSample({ ...doc, template: id }), [doc, id])
  const html = useMemo(() => renderSignature(mine, { icons: LOCAL_ICONS, still, dark }), [mine, still, dark])
  const length = useMemo(() => renderSignature(mine).length, [mine])
  const on = id === current
  return (
    <section aria-label={label}>
      <div className="compare-pick">
        <button type="button" className="icon-button" aria-label="Previous design" onClick={() => onPick(neighbour(id, -1))}><ChevronLeft /></button>
        <PickMenu className="finder-select" label={label} value={id} choices={NAMES} onSelect={onPick} />
        <button type="button" className="icon-button" aria-label="Next design" onClick={() => onPick(neighbour(id, 1))}><ChevronRight /></button>
      </div>
      <div className="compare-stage" data-dark={dark || undefined}><SignatureView html={html} wrap={phone ? PHONE : design.wide ?? 480} fixed={phone || !!design.wide} /></div>
      <ul className="compare-facts">
        <li>{length <= GMAIL_LIMIT ? 'Fits in Gmail' : 'Too long for Gmail'} <span>{length.toLocaleString('en')} / {GMAIL_LIMIT.toLocaleString('en')}</span></li>
        <li>{design.photo === 'none' ? 'No photo' : 'Shows your photo'}</li>
        <li>{design.art && !doc.style.still && !doc.style.noArt ? 'Moving artwork' : 'No movement'}</li>
      </ul>
      <button type="button" className={`button block ${on ? 'outline' : 'primary'}`} onClick={onUse}>{on ? <><Check /> {`Keep ${design.name}`}</> : `Use ${design.name}`}</button>
    </section>
  )
}
