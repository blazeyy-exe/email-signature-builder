'use client'
/** Logging in with a code from an email. The first time, this also makes the account. */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight, MailCheck, X } from 'lucide-react'
import { sendCode } from '@/lib/account/client'
import { tidyEmail } from '@/lib/account/email'

const WAIT_S = 60

export function Dialog({ title, about, onClose, children }: { title: string; about?: ReactNode; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return (
    <dialog ref={ref} className="dialog account-dialog" aria-labelledby="account-title" onClose={onClose}>
      <div>
        <div className="dialog-head">
          <div><h2 id="account-title">{title}</h2>{about && <p className="helper">{about}</p>}</div>
          <button type="button" className="icon-button" aria-label="Close" onClick={() => ref.current?.close()}><X /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function LoginDialog({ suggested, onEnter, onClose }: { suggested: string; onEnter: (email: string, code: string) => Promise<void>; onClose: () => void }) {
  const [email, setEmail] = useState(suggested)
  const [code, setCode] = useState('')
  const [sentTo, setSentTo] = useState('')
  const [wait, setWait] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [said, setSaid] = useState('')
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => { field.current?.focus() }, [sentTo])
  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait(w => w - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  const attempt = async (work: () => Promise<void>) => {
    if (busy) return
    setBusy(true); setError(''); setSaid('')
    try { await work() } catch (e) { setError(e instanceof Error ? e.message : 'That did not work. Try again.'); field.current?.focus() }
    setBusy(false)
  }
  const send = () => attempt(async () => {
    const to = tidyEmail(sentTo || email)
    if (!to) throw new Error('That email address is not complete.')
    await sendCode(to)
    if (sentTo) setSaid('A new code is on its way. The old one no longer works.')
    setSentTo(to); setCode(''); setWait(WAIT_S)
  })
  /** For someone who closed this window while waiting for the email. */
  const haveOne = () => {
    const to = tidyEmail(email)
    if (to) { setSentTo(to); setError('') } else { setError('Fill in the email address the code was sent to.'); field.current?.focus() }
  }
  const enter = () => attempt(async () => { await onEnter(sentTo, code); onClose() })
  const submit = (work: () => void) => (e: FormEvent) => { e.preventDefault(); work() }

  if (!sentTo) return (
    <Dialog title="Log in or sign up" about="We email you a code. There is no password to make up or remember." onClose={onClose}>
      <form onSubmit={submit(send)} noValidate>
        <div className="field">
          <div className="field-top"><label htmlFor="login-email">Your email</label></div>
          <input ref={field} key="email" id="login-email" type="email" autoComplete="email" inputMode="email" maxLength={254} value={email} placeholder="you@example.com" onChange={e => { setEmail(e.target.value); setError('') }} aria-invalid={!!error || undefined} aria-describedby={error ? 'login-error' : undefined} />
          {error && <small id="login-error" className="field-hint error" role="alert">{error}</small>}
        </div>
        <button type="submit" className="button primary block" disabled={busy || !email.trim()}>{busy ? 'Sending…' : <>Email me a code <ArrowRight /></>}</button>
      </form>
      <div className="account-row"><button type="button" className="text-button plain" disabled={busy} onClick={haveOne}>I already have a code</button></div>
      <p className="account-note">Your signatures, and the keys to pictures you uploaded, will be saved to your account. <Link href="/privacy" target="_blank">What we keep</Link></p>
    </Dialog>
  )
  return (
    <Dialog title="Enter your code" about={<>We sent it to <b>{sentTo}</b>. It can take a minute, and it may be in your spam folder.</>} onClose={onClose}>
      <form onSubmit={submit(enter)} noValidate>
        <div className="field">
          <div className="field-top"><label htmlFor="login-code">Code</label></div>
          <input ref={field} key="code" id="login-code" className="code-field" autoComplete="one-time-code" inputMode="numeric" maxLength={14} value={code} placeholder="123456" onChange={e => { setCode(e.target.value.replace(/\D/g, '').slice(0, 10)); setError('') }} aria-invalid={!!error || undefined} aria-describedby={error ? 'login-error' : undefined} />
          {error && <small id="login-error" className="field-hint error" role="alert">{error}</small>}
        </div>
        <button type="submit" className="button primary block" disabled={busy || code.length < 6}>{busy ? 'One moment…' : <>Log in <ArrowRight /></>}</button>
      </form>
      {said && <p className="account-said" role="status"><MailCheck aria-hidden="true" /> {said}</p>}
      <div className="account-row">
        <button type="button" className="text-button plain" disabled={busy || wait > 0} onClick={send}>{wait > 0 ? `Send a new code in ${wait}s` : 'Send a new code'}</button>
        <button type="button" className="text-button plain" disabled={busy} onClick={() => { setSentTo(''); setCode(''); setError(''); setSaid(''); setWait(0) }}>Use another email</button>
      </div>
    </Dialog>
  )
}
