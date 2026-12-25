'use client'
/** A list to choose one thing from. Works like the browser's own: arrows, Home, End, first letters, Enter, Escape. */
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export interface Choice<T extends string> {
  value: T; label: string; icon?: ReactNode
  /** How many there are of it; it cannot be chosen at 0. */
  count?: number
}

export function PickMenu<T extends string>({ label, value, choices, onSelect, className, iconOnly }: {
  label: string; value: T; choices: readonly Choice<T>[]; onSelect: (v: T) => void; className: string
  /** Shows only the chosen one's icon while shut. */
  iconOnly?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)
  const [room, setRoom] = useState(400)
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const typed = useRef({ text: '', time: 0 })
  const chosen = Math.max(0, choices.findIndex(c => c.value === value))
  const usable = (i: number) => i === chosen || choices[i].count !== 0

  useEffect(() => {
    if (!open) return
    const onPress = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    // A press inside the preview's frame never reaches this page; losing focus says the same.
    const onBlur = () => setOpen(false)
    window.addEventListener('pointerdown', onPress); window.addEventListener('blur', onBlur)
    return () => { window.removeEventListener('pointerdown', onPress); window.removeEventListener('blur', onBlur) }
  }, [open])
  useEffect(() => {
    if (open) list.current?.children[at]?.scrollIntoView({ block: 'nearest' })
  }, [open, at])

  const show = () => {
    setRoom(Math.max(170, window.innerHeight - box.current!.getBoundingClientRect().bottom - 24))
    setAt(chosen)
    setOpen(true)
  }
  const pick = (i: number) => {
    if (!usable(i)) return
    setOpen(false)
    if (i !== chosen) onSelect(choices[i].value)
  }
  /** The next usable choice from `i`, going `step` at a time; stays put at the ends. */
  const move = (i: number, step: 1 | -1) => {
    while (i >= 0 && i < choices.length && !usable(i)) i += step
    if (i >= 0 && i < choices.length) setAt(i)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const { key } = e
    if (key === 'Tab') return setOpen(false)
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) { e.preventDefault(); show() }
      return
    }
    if (key === 'Escape') setOpen(false)
    else if (key === 'Enter' || key === ' ') pick(at)
    else if (key === 'ArrowDown') move(at + 1, 1)
    else if (key === 'ArrowUp') move(at - 1, -1)
    else if (key === 'Home') move(0, 1)
    else if (key === 'End') move(choices.length - 1, -1)
    else if (key.length === 1) {
      const now = Date.now(), t = typed.current
      t.text = (now - t.time < 700 ? t.text : '') + key.toLowerCase()
      t.time = now
      const i = choices.findIndex((c, n) => usable(n) && c.label.toLowerCase().startsWith(t.text))
      if (i >= 0) setAt(i)
    } else return
    e.preventDefault()
  }

  return (
    <div className={className} ref={box}>
      <button type="button" role="combobox" aria-label={iconOnly ? `${label}: ${choices[chosen].label}` : label} title={iconOnly ? choices[chosen].label : undefined} aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${at}` : undefined} onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKeyDown}>
        {iconOnly ? choices[chosen].icon : <><span>{choices[chosen].label}</span><small>{choices[chosen].count}</small></>}<ChevronDown aria-hidden="true" />
      </button>
      {open && (
        <div ref={list} id={`${id}-list`} role="listbox" aria-label={label} className="pick-menu" style={{ maxHeight: room }}>
          {choices.map((c, i) => (
            <div key={c.value} id={`${id}-${i}`} role="option" aria-selected={i === chosen} aria-disabled={!usable(i) || undefined} data-at={i === at || undefined}
              onPointerMove={() => { if (usable(i) && i !== at) setAt(i) }} onPointerDown={e => e.preventDefault()} onClick={() => pick(i)}>
              {c.icon}<span>{c.label}</span>{i === chosen && <Check aria-hidden="true" />}{c.count !== undefined && <small>{c.count}</small>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
