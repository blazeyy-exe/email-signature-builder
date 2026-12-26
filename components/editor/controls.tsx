'use client'
/** Small controls shared by every panel of the editor. */
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import type { SignatureDoc } from '@/lib/signature/types'

export function TextField({ id, label, value, onChange, max, placeholder, hint, error, rows, type = 'text', hideLabel, dir, tools }: {
  id: string; label: string; value: string; onChange: (v: string) => void; max: number
  placeholder?: string; hint?: string; error?: string | false; rows?: number; type?: string; hideLabel?: boolean; dir?: 'auto'
  /** Buttons that style what is written. */
  tools?: ReactNode
}) {
  const note = error || hint
  const props = {
    id: `f-${id}`, value, dir, maxLength: max, placeholder,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': note ? `f-${id}-note` : undefined,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  }
  return (
    <div className="field">
      <div className="field-top">
        <label htmlFor={props.id} className={hideLabel ? 'sr-only' : undefined}>{label}</label>
        {/* The count matters only near the end. */}
        {value.length > max * 0.8 && <span aria-hidden="true">{value.length}/{max}</span>}
      </div>
      {tools}
      {rows ? <textarea {...props} rows={rows} /> : <input {...props} type={type} autoComplete="off" />}
      {note && <small id={`f-${id}-note`} className={`field-hint ${error ? 'error' : ''}`}>{note}</small>}
    </div>
  )
}

/** The design's own moving picture: moving, standing still, or left out. */
export const ArtworkOptions = ({ doc, edit }: { doc: SignatureDoc; edit: (key: string, change: (d: SignatureDoc) => SignatureDoc) => void }) => (
  <>
    <Options label="Show it" value={doc.style.noArt ? 'hidden' : doc.style.still ? 'still' : 'moving'}
      onSelect={v => edit('artwork', d => ({ ...d, style: { ...d.style, still: v === 'still' || undefined, noArt: v === 'hidden' || undefined } }))}
      options={[{ value: 'moving', label: 'Moving' }, { value: 'still', label: 'Still' }, { value: 'hidden', label: 'Hidden' }]} />
    <p className="helper">It moves in Gmail, Apple Mail, and Outlook on the web and phones. Some desktop versions of Outlook show only the first moment.</p>
  </>
)

export function Options<T extends string>({ label, options, value, onSelect, hint }: {
  label: string; options: readonly { value: T; label: string }[]; value: T; onSelect: (v: T) => void; hint?: string
}) {
  return (
    <div className="field" role="group" aria-label={label}>
      <div className="field-top"><span>{label}</span></div>
      <div className="options">
        {options.map(o => (
          <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onSelect(o.value)}>{o.label}</button>
        ))}
      </div>
      {hint && <small className="field-hint">{hint}</small>}
    </div>
  )
}

export function SwitchRow({ label, hint, checked, onToggle, disabled }: { label: string; hint?: string; checked: boolean; onToggle: () => void; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={onToggle} className="switch-row">
      <span>{label}{hint && <small>{hint}</small>}</span>
      <span className={`toggle ${checked ? 'on' : ''}`} aria-hidden="true"><span /></span>
    </button>
  )
}

export function Slider({ id, label, min, max, value, onChange, unit = 'px' }: { id: string; label: string; min: number; max: number; value: number; unit?: string; onChange: (v: number) => void }) {
  return (
    <div className="field">
      <div className="field-top"><label htmlFor={`f-${id}`}>{label}</label><span>{value}{unit}</span></div>
      <input id={`f-${id}`} type="range" min={min} max={max} value={value} style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as CSSProperties} onChange={e => onChange(Number(e.target.value))} />
    </div>
  )
}

/** A box's contents, which slide open and shut and are only there while open. */
export function Fold({ id, open, children }: { id: string; open: boolean; children: () => ReactNode }) {
  const [present, setPresent] = useState(open)
  /** Fully open: menus inside may now reach past its edge. */
  const [settled, setSettled] = useState(false)
  if (open && !present) setPresent(true)
  if (!open && settled) setSettled(false)
  useEffect(() => {
    const t = setTimeout(() => (open ? setSettled(true) : setPresent(false)), 260)
    return () => clearTimeout(t)
  }, [open])
  if (!present) return null
  return (
    <div id={id} inert={!open} className={`fold ${open ? 'open' : ''} ${settled ? 'settled' : ''}`}>
      <div><div className="fold-body">{children()}</div></div>
    </div>
  )
}

export function FoldArrow({ open, onClick }: { open: boolean; onClick: () => void }) {
  // The heading says the same to screen readers; this is for the eye and the mouse.
  return (
    <button type="button" aria-hidden tabIndex={-1} data-no-drag className="row-button" onClick={onClick}>
      <ChevronDown className={`fold-arrow ${open ? 'open' : ''}`} />
    </button>
  )
}
