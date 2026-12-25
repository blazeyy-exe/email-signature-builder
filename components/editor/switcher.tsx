'use client'
/** The signatures kept in this browser: open, add, copy, rename or delete one. */
import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Copy, Plus, Trash2 } from 'lucide-react'
import { LIMITS } from '@/lib/signature/doc'
import type { SignatureDoc } from '@/lib/signature/types'

export function Switcher({ docs, active, onOpen, onAdd, onDuplicate, onRename, onRemove }: {
  docs: SignatureDoc[]; active: SignatureDoc
  onOpen: (id: string) => void; onAdd: () => void; onDuplicate: () => void; onRename: (label: string) => void; onRemove: () => void
}) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); pill.current?.focus() } }
    const onPress = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    // A press inside the preview's frame never reaches this page; losing focus says the same.
    const onBlur = () => setOpen(false)
    window.addEventListener('keydown', onKey); window.addEventListener('pointerdown', onPress); window.addEventListener('blur', onBlur)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onPress); window.removeEventListener('blur', onBlur) }
  }, [open])
  const then = (f: () => void) => () => { f(); setOpen(false) }
  return (
    <div className="switcher" ref={box}>
      <button ref={pill} type="button" className="template-pill" aria-expanded={open} aria-controls="signatures" onClick={() => setOpen(v => !v)}>
        <span>{active.label || 'Untitled'}</span><ChevronDown />
      </button>
      {open && (
        <div className="menu" id="signatures">
          <ul aria-label="Your signatures">
            {docs.map(d => <li key={d.id}><button type="button" aria-current={d.id === active.id || undefined} onClick={then(() => onOpen(d.id))}>{d.label || 'Untitled'}{d.id === active.id && <Check />}</button></li>)}
          </ul>
          <button type="button" onClick={then(onAdd)}><Plus /> New signature</button>
          <hr />
          <label>Name of this one<input value={active.label} maxLength={LIMITS.label} onChange={e => onRename(e.target.value)} onKeyDown={e => e.key === 'Enter' && setOpen(false)} /></label>
          <button type="button" onClick={then(onDuplicate)}><Copy /> Duplicate</button>
          <button type="button" className="danger" onClick={then(onRemove)}><Trash2 /> Delete</button>
        </div>
      )}
    </div>
  )
}
