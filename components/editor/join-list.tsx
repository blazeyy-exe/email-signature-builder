'use client'
/** Asks whether we may keep the details in a signature and write to its owner. Shows what is kept before anything is sent. */
import { useEffect, useId, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { MailCheck } from 'lucide-react'
import { tidyEmail } from '@/lib/account/email'
import { AGREE, detailsOf } from '@/lib/contacts/details'
import type { SignatureDoc } from '@/lib/signature/types'

const JOINED = 'ss-list'
const joined = () => { try { return !!localStorage.getItem(JOINED) } catch { return false } }

export function JoinList({ doc }: { doc: SignatureDoc }) {
  const id = useId()
  const [ready, setReady] = useState(false)
  const [email, setEmail] = useState(() => detailsOf(doc).details.email?.[0] ?? '')
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState('')
  useEffect(() => {
    if (joined()) return
    let here = true
    fetch('/api/contacts').then(r => r.json()).then(a => { if (here) setReady(a.ready === true) }).catch(() => {})
    return () => { here = false }
  }, [])
  if (sent) return <p className="join-list join-sent" role="status"><MailCheck aria-hidden="true" /><span><b>One more step.</b> Press the link we sent to {sent}.</span></p>
  if (!ready) return null

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const to = tidyEmail(email)
    if (busy) return
    if (!to) return setError('That email address is not complete.')
    if (!agreed) return setError('Tick the box first, so we know you agree.')
    setBusy(true); setError('')
    try {
      const res = await fetch('/api/contacts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: to, agreed, details: detailsOf(doc) }) })
      const said = await res.json().catch(() => ({}))
      if (res.ok) { try { localStorage.setItem(JOINED, '1') } catch { /* asked again next time */ } setSent(to) } else setError(said.error ?? 'That did not work. Try again in a moment.')
    } catch { setError('No connection. Check your internet and try again.') } finally { setBusy(false) }
  }
  return (
    <form className="join-list" onSubmit={submit} noValidate>
      <label htmlFor={`${id}email`}><b>Get new designs first</b></label>
      <div className="join-row">
        <input id={`${id}email`} type="email" autoComplete="email" inputMode="email" maxLength={254} value={email} placeholder="you@example.com" onChange={e => { setEmail(e.target.value); setError('') }} aria-describedby={`${id}error`} />
        <button type="submit" className="button primary compact" disabled={busy}>{busy ? 'Sending…' : 'Join'}</button>
      </div>
      <label className="join-agree"><input type="checkbox" checked={agreed} onChange={e => { setAgreed(e.target.checked); setError('') }} aria-describedby={`${id}error`} /><span>{AGREE.studio} <Link href="/privacy#list" target="_blank">What we keep</Link></span></label>
      <small id={`${id}error`} className="field-hint error" role="alert">{error}</small>
    </form>
  )
}
