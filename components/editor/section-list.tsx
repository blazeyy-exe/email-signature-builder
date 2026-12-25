'use client'
/** The signature's sections: open one to write in it, drag it to another place, hide it with the eye. */
import { useMemo, useState, type ReactNode } from 'react'
import { Eye, EyeOff, GripVertical, Trash2, X } from 'lucide-react'
import { Fold, FoldArrow } from './controls'
import { useDragSort } from './use-drag-sort'

export interface Row {
  id: string
  label: string
  icon: ReactNode
  /** Something has been written or chosen in it. */
  filled: boolean
  /** What is in it, at a glance. */
  summary?: string
  hidden: boolean
  /** Added by hand, so it can be removed. */
  added?: boolean
  /** The chosen design does not show it. */
  unused?: string
}
interface OpenState { openId: string | null; onOpen: (id: string | null) => void }

function RowHead({ row, openId, onOpen, onHide, grip }: OpenState & { row: Row; onHide?: () => void; grip?: ReactNode }) {
  const open = openId === row.id
  const toggle = () => onOpen(open ? null : row.id)
  return (
    <>
      <button type="button" className={`row-title ${row.hidden ? 'off' : ''} ${row.filled ? 'filled' : ''}`} aria-expanded={open} aria-controls={`section-${row.id}`} onClick={toggle}>
        <i className="row-icon" aria-hidden="true">{row.icon}</i>
        <b>{row.label}</b>
        <span>{row.unused ?? (row.hidden ? 'Hidden from your signature' : row.summary)}</span>
      </button>
      {grip}
      {onHide && <button type="button" data-no-drag className="row-button" aria-label={`${row.hidden ? 'Show' : 'Hide'} ${row.label}`} title={row.hidden ? 'Hidden' : 'Shown'} onClick={onHide}>
        {row.hidden ? <EyeOff /> : <Eye />}
      </button>}
      <FoldArrow open={open} onClick={toggle} />
    </>
  )
}

/** A box with a fixed place, such as the photo: the design decides where it goes. */
export function FixedBox({ row, openId, onOpen, onHide, children }: OpenState & { row: Row; onHide?: () => void; children: () => ReactNode }) {
  return (
    <div className={`section-box ${openId === row.id ? 'is-open' : ''}`}>
      <div className="section-row pinned"><RowHead row={row} openId={openId} onOpen={onOpen} onHide={onHide} /></div>
      <Fold id={`section-${row.id}`} open={openId === row.id}>{children}</Fold>
    </div>
  )
}

export function SectionList({ rows, openId, onOpen, onMove, onHide, onRemove, fields }: OpenState & {
  rows: Row[]
  onMove: (from: number, to: number) => void
  onHide: (index: number) => void
  onRemove: (index: number) => void
  fields: (index: number) => ReactNode
}) {
  const [moved, setMoved] = useState('')
  const order = rows.map(r => r.id).join('\n')
  const ids = useMemo(() => order.split('\n'), [order])
  const sort = useDragSort(ids, (from, to) => {
    setMoved(`${rows[from].label} is now ${to + 1} of ${rows.length}`)
    onMove(from, to)
  })
  return (
    <>
      <p id="sections-help" className="sr-only">Drag a section to move it, or press the up and down arrow keys on its handle.</p>
      <p aria-live="polite" className="sr-only">{moved}</p>
      <ol ref={sort.list} className="section-list" aria-label="Sections of the signature">
        {rows.map((row, index) => (
          <li key={row.id} style={sort.rowStyle(index)} className={`section-box ${sort.dragging === row.id ? 'is-held' : ''} ${openId === row.id ? 'is-open' : ''}`}>
            <div onPointerDown={sort.onPointerDown(row.id)} className="section-row" data-dragging={sort.dragging ? '' : undefined}>
              <RowHead row={row} openId={openId} onOpen={onOpen} onHide={() => onHide(index)}
                grip={<button type="button" data-grip className="row-button grip" aria-label={`Move ${row.label}`} aria-describedby="sections-help" title="Drag to move" onKeyDown={sort.onGripKey(row.id)}><GripVertical /></button>} />
            </div>
            {/* Every box is folded while one is dragged; nothing typed is lost. */}
            <div className={sort.dragging ? 'folded-away' : undefined}>
              <Fold id={`section-${row.id}`} open={openId === row.id}>{() => (
                <>
                  {fields(index)}
                  {row.added && <button type="button" className="remove-section" onClick={() => onRemove(index)}><Trash2 /> Remove {row.label.toLowerCase()}</button>}
                </>
              )}</Fold>
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}

/** The entries of one section (addresses, links), dragged into order. */
export function ItemList<T extends { id: string }>({ items, noun, onMove, onRemove, problem, children }: {
  items: T[]; noun: string; onMove: (from: number, to: number) => void; onRemove: (item: T) => void
  /** What is wrong with an entry, shown under it. */
  problem: (item: T) => string | false
  children: (item: T, index: number) => ReactNode
}) {
  const [moved, setMoved] = useState('')
  const sort = useDragSort(items.map(i => i.id), (from, to) => {
    setMoved(`${noun} ${from + 1} is now ${to + 1} of ${items.length}`)
    onMove(from, to)
  })
  return (
    <>
      <p aria-live="polite" className="sr-only">{moved}</p>
      <ol ref={sort.list} className="item-list" aria-label={`Each ${noun.toLowerCase()}, in order`}>
        {items.map((item, index) => (
          <li key={item.id} style={sort.rowStyle(index)} className={sort.dragging === item.id ? 'is-held' : ''}>
            {/* Only the handle drags: the row is made of fields. */}
            <div onPointerDown={e => (e.target as HTMLElement).closest('[data-grip]') && sort.onPointerDown(item.id)(e)} className="item-row">
              <button type="button" data-grip className="row-button grip" aria-label={`Move ${noun.toLowerCase()} ${index + 1}`} aria-describedby="sections-help" title="Drag to move" onKeyDown={sort.onGripKey(item.id)}><GripVertical /></button>
              <div className={`item-field ${problem(item) ? 'wrong' : ''}`}>{children(item, index)}</div>
              <button type="button" data-no-drag className="row-button danger" aria-label={`Remove ${noun.toLowerCase()} ${index + 1}`} title="Remove" onClick={() => onRemove(item)}><X /></button>
            </div>
            {problem(item) && <small id={`problem-${item.id}`} className="field-hint error">{problem(item)}</small>}
          </li>
        ))}
      </ol>
    </>
  )
}
