'use client'
/** Logging in, or whose account this is and what can be done with it. */
import { useEffect, useRef, useState } from 'react'
import { CircleUserRound, LogOut, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react'
import type { Account } from '@/lib/account/use-account'
import { Dialog } from './login-dialog'

export const savedWords = (a: Account) => (a.saving === 'saving' ? 'Saving…' : a.saving === 'waiting' ? 'Saved here, not in your account yet' : 'Saved to your account')

export function AccountMenu({ account, onLogin, notify }: { account: Account; onLogin: () => void; notify: (message: string, error?: boolean) => void }) {
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [busy, setBusy] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus() } }
    const onPress = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const onBlur = () => setOpen(false)
    window.addEventListener('keydown', onKey); window.addEventListener('pointerdown', onPress); window.addEventListener('blur', onBlur)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onPress); window.removeEventListener('blur', onBlur) }
  }, [open])

  if (account.status === 'off' || account.status === 'checking') return null
  if (account.status === 'out') return <button type="button" className="account-login" onClick={onLogin}><CircleUserRound /> <span>Log in</span></button>
  const leave = async () => {
    setBusy(true)
    try { if (await account.leave()) notify('You are logged out. Nothing of your account is left in this browser.') } catch (e) { notify(e instanceof Error ? e.message : 'That did not work.', true) }
    setBusy(false); setOpen(false)
  }
  return (
    <div className="switcher account" ref={box}>
      <button ref={button} type="button" className={`account-face ${account.saving === 'waiting' ? 'waiting' : ''}`} aria-expanded={open} aria-controls="account-menu" aria-label={`Account: ${account.email}`} title={account.email} onClick={() => setOpen(v => !v)}>{account.email.charAt(0).toUpperCase() || '?'}</button>
      {open && (
        <div className="menu" id="account-menu">
          <p className="account-who"><b>{account.email}</b><span role="status">{savedWords(account)}</span>{account.saving === 'waiting' && account.problem && <small>{account.problem}</small>}</p>
          {account.saving === 'waiting' && <button type="button" onClick={() => void account.retry()}><RefreshCw /> Try saving again</button>}
          <a href="/privacy" target="_blank"><ShieldCheck /> What we keep</a>
          <hr />
          <button type="button" disabled={busy} onClick={() => void leave()}><LogOut /> {busy ? 'Logging out…' : 'Log out'}</button>
          <button type="button" className="danger" onClick={() => { setOpen(false); setClosing(true) }}><Trash2 /> Delete account</button>
        </div>
      )}
      {closing && <DeleteAccount account={account} onClose={() => setClosing(false)} notify={notify} />}
    </div>
  )
}

function DeleteAccount({ account, onClose, notify }: { account: Account; onClose: () => void; notify: (message: string, error?: boolean) => void }) {
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const email = account.email
  const go = async () => {
    setBusy(true); setError('')
    try { await account.close(typed); notify('Your account is deleted.') } catch (e) { setError(e instanceof Error ? e.message : 'That did not work.'); setBusy(false) }
  }
  return (
    <Dialog title="Delete your account?" about="This cannot be undone." onClose={onClose}>
      <ul className="account-gone">
        <li>Your signatures are removed from your account. The ones open in this browser stay here.</li>
        <li>Your personal page is taken down, if you have one, and its QR code stops working.</li>
        <li>Every photo, logo and banner you uploaded is deleted, so they also <b>disappear from emails you have already sent</b>.</li>
      </ul>
      <form onSubmit={e => { e.preventDefault(); void go() }}>
        <div className="field">
          <div className="field-top"><label htmlFor="delete-email">Type {email} to confirm</label></div>
          <input id="delete-email" type="email" autoComplete="off" value={typed} onChange={e => { setTyped(e.target.value); setError('') }} aria-invalid={!!error || undefined} />
          {error && <small className="field-hint error" role="alert">{error}</small>}
        </div>
        <button type="submit" className="button danger block" disabled={busy || typed.trim().toLowerCase() !== email.toLowerCase()}>{busy ? 'Deleting…' : 'Delete my account'}</button>
      </form>
    </Dialog>
  )
}
