'use client'
/** The name as written in another language, shown in the signature in place of the usual one. */
import { useEffect, useRef } from 'react'
import { Languages } from 'lucide-react'
import { LIMITS } from '@/lib/signature/doc'
import { NAME_LANGUAGES, type SignatureDoc } from '@/lib/signature/types'
import { TextField } from './controls'
import { PickMenu } from './pick-menu'

const CHOICES = [{ value: 'none' as const, label: 'As typed above' }, ...NAME_LANGUAGES.map(l => ({ value: l.id, label: l.name }))]

export function NameLanguage({ id, value, onChange }: { id: string; value: SignatureDoc['nameIn']; onChange: (v: SignatureDoc['nameIn']) => void }) {
  const chosen = NAME_LANGUAGES.find(l => l.id === value?.language)
  const asked = useRef(false)
  useEffect(() => {
    if (!asked.current || !chosen) return
    asked.current = false
    document.getElementById(`f-${id}-name-in`)?.focus()
  }, [chosen, id])
  return (
    <div className="name-language">
      <div className="field">
        <div className="field-top"><span><Languages aria-hidden="true" /> Name shown in</span></div>
        <PickMenu className="finder-select" label="Name shown in" value={chosen?.id ?? 'none'} choices={CHOICES}
          onSelect={v => { asked.current = true; onChange(v === 'none' ? undefined : { language: v, name: value?.name ?? '' }) }} />
      </div>
      {chosen && <TextField id={`${id}-name-in`} label={`Your name in ${chosen.name}`} max={LIMITS.name} value={value!.name} placeholder={chosen.example} dir="auto"
        onChange={name => onChange({ language: chosen.id, name })} hint={value!.name.trim() ? undefined : 'Type it as you write it. Until then the signature shows the name above.'} />}
    </div>
  )
}
