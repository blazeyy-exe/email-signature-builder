'use client'
/** Bold, italic, underline, size, colour and side for one piece of writing. */
import { useMemo } from 'react'
import { AArrowDown, AArrowUp, AlignCenter, AlignLeft, AlignRight, Baseline, Bold, Italic, RotateCcw, Underline } from 'lucide-react'
import { TEXT_SIZES, withSample } from '@/lib/signature/doc'
import { LOCAL_ICONS, renderSignature } from '@/lib/signature/render'
import type { FormatKey, SignatureDoc, TextFormat } from '@/lib/signature/types'
import type { Edit } from './content-panel'

const SPOT: Record<FormatKey, string> = { name: 'identity-name', title: 'identity-title', organization: 'identity-organization', contact: 'contact-', signoff: 'signoff-', quote: 'quote-', note: 'note-' }

/** Whether the design itself sets this bold or italic, read from the drawing without any choices of its own. */
function ownLook(doc: SignatureDoc, key: FormatKey) {
  const plain = renderSignature(withSample({ ...doc, formats: { ...doc.formats, [key]: undefined } }), { mark: true, icons: LOCAL_ICONS, bare: true })
  let el: HTMLElement | null = new DOMParser().parseFromString(plain, 'text/html').querySelector(`[data-f^="${SPOT[key]}"]`)
  let bold: boolean | undefined, italic: boolean | undefined
  for (; el; el = el.parentElement) {
    if (bold === undefined && (el.style.fontWeight || el.tagName === 'B')) bold = el.tagName === 'B' || el.style.fontWeight === 'bold' || Number(el.style.fontWeight) >= 600
    if (italic === undefined && el.style.fontStyle) italic = el.style.fontStyle === 'italic'
  }
  return { bold: !!bold, italic: !!italic }
}

export function FormatBar({ doc, edit, of, what, sides, size = true }: {
  doc: SignatureDoc; edit: Edit; of: FormatKey
  /** Named for screen readers, such as "role". */
  what: string
  /** It has lines of its own, so it can keep to a side. */
  sides?: boolean
  size?: boolean
}) {
  const f: TextFormat = doc.formats?.[of] ?? {}
  const own = useMemo(() => ownLook(doc, of), [doc, of])
  const set = (patch: TextFormat | null) => edit(`format-${of}-${patch ? Object.keys(patch)[0] : 'none'}`, d => {
    const next = patch && Object.fromEntries(Object.entries({ ...d.formats?.[of], ...patch }).filter(([, v]) => v !== undefined)) as TextFormat
    const { [of]: _, ...rest } = d.formats ?? {}
    const formats = next && Object.keys(next).length ? { ...rest, [of]: next } : rest
    return { ...d, formats: Object.keys(formats).length ? formats : undefined }
  })
  const now = { bold: f.bold ?? own.bold, italic: f.italic ?? own.italic }
  /** Back at what the design does, nothing is kept. */
  const flip = (k: 'bold' | 'italic') => set({ [k]: !now[k] === own[k] ? undefined : !now[k] })
  const at = TEXT_SIZES.indexOf((f.size ?? 100) as 100)
  const resize = (by: number) => { const v = TEXT_SIZES[at + by]; set({ size: v === 100 ? undefined : v }) }
  const press = (label: string, on: boolean, act: () => void, icon: React.ReactNode) =>
    <button type="button" aria-label={`${label}: ${what}`} title={label} aria-pressed={on} onClick={act}>{icon}</button>
  return (
    <div className="format-bar" role="group" aria-label={`Text style of ${what}`}>
      {press('Bold', now.bold, () => flip('bold'), <Bold />)}
      {press('Italic', now.italic, () => flip('italic'), <Italic />)}
      {press('Underline', !!f.underline, () => set({ underline: f.underline ? undefined : true }), <Underline />)}
      {size && <button type="button" aria-label={`Smaller: ${what}`} title="Smaller" disabled={at <= 0} onClick={() => resize(-1)}><AArrowDown /></button>}
      {size && <button type="button" aria-label={`Larger: ${what}`} title="Larger" disabled={at >= TEXT_SIZES.length - 1} onClick={() => resize(1)}><AArrowUp /></button>}
      <label className="format-color" title="Colour" style={{ '--picked': f.color ?? 'currentColor' } as React.CSSProperties}>
        <Baseline aria-hidden="true" />
        <input type="color" aria-label={`Colour: ${what}`} value={f.color ?? '#1f4dff'} onChange={e => set({ color: e.target.value })} />
      </label>
      {sides && ([['left', 'Left', AlignLeft], ['center', 'Centre', AlignCenter], ['right', 'Right', AlignRight]] as const).map(([side, label, Icon]) =>
        <button key={side} type="button" aria-label={`${label}: ${what}`} title={label} aria-pressed={f.align === side} onClick={() => set({ align: f.align === side ? undefined : side })}><Icon /></button>)}
      {doc.formats?.[of] && <button type="button" aria-label={`As the design has it: ${what}`} title="As the design has it" onClick={() => set(null)}><RotateCcw /></button>}
    </div>
  )
}
