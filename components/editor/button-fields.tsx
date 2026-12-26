'use client'
/** What a button says and opens, starting from what it is for. */
import { Plus, Trash2 } from 'lucide-react'
import { BUTTON_PRESETS, LIMITS } from '@/lib/signature/doc'
import { webUrl } from '@/lib/signature/render'
import { BUTTON_KINDS, type ButtonContent, type ButtonKind, type SectionContent } from '@/lib/signature/types'
import { TextField } from './controls'

const FIRST_WORDS = BUTTON_KINDS.map(k => BUTTON_PRESETS[k].label)
const FRESH = (kind: ButtonKind): ButtonContent => ({ label: BUTTON_PRESETS[kind].label, url: '', kind })

function One({ id, title, value, onChange, children }: { id: 'button' | 'second'; title: string; value: ButtonContent; onChange: (field: string, patch: Partial<ButtonContent>) => void; children?: React.ReactNode }) {
  const { label, url } = value
  const kind = value.kind ?? BUTTON_KINDS.find(k => k !== 'own' && BUTTON_PRESETS[k].label === label.trim()) ?? 'own'
  const about = BUTTON_PRESETS[kind]
  // Words someone wrote themselves stay.
  const choose = (k: ButtonKind) => onChange('kind', { kind: k, ...(!label.trim() || FIRST_WORDS.includes(label.trim()) ? { label: BUTTON_PRESETS[k].label } : {}) })
  return (
    <>
      <div className="field" role="group" aria-label={`${title} is for`}>
        <div className="field-top"><span>{title} is for</span></div>
        <div className="quick-add picks">
          {BUTTON_KINDS.map(k => <button key={k} type="button" aria-pressed={kind === k} onClick={() => choose(k)}>{BUTTON_PRESETS[k].name}</button>)}
        </div>
      </div>
      <TextField id={`${id}-label`} label="Words on it" max={LIMITS.buttonLabel} value={label} onChange={v => onChange('label', { label: v })} placeholder={about.label || 'See my work'} />
      <TextField id={`${id}-url`} label="Opens" type="text" max={LIMITS.url} value={url} onChange={v => onChange('url', { url: v })} placeholder={about.example}
        hint={`${about.hint}${url.trim() ? '' : ' The button shows once it has an address.'}`} error={!!url.trim() && !webUrl(url) && !/^mailto:/i.test(url) && 'This is not a complete web address.'} />
      {children}
    </>
  )
}

export function ButtonFields({ value, onChange, onRemoveSecond, count }: {
  value: SectionContent['button']
  onChange: (field: string, patch: Partial<SectionContent['button']>) => void
  onRemoveSecond: () => void
  /** The click counter of each. */
  count: (slot: 'button' | 'second') => React.ReactNode
}) {
  const { second } = value
  return (
    <>
      <One id="button" title={second ? 'The first button' : 'The button'} value={value} onChange={onChange}>{count('button')}</One>
      {second
        ? <div className="second-button">
            <One id="second" title="The second button" value={second} onChange={(field, patch) => onChange(`second-${field}`, { second: { ...second, ...patch } })}>{count('second')}</One>
            <button type="button" className="text-button" onClick={onRemoveSecond}><Trash2 /> Remove the second button</button>
          </div>
        : <div className="quick-add"><button type="button" onClick={() => onChange('second', { second: FRESH(value.kind === 'review' ? 'call' : 'review') })}><Plus aria-hidden="true" /> Add a second button</button></div>}
    </>
  )
}
