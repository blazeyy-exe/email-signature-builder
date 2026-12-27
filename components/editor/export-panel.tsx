'use client'
/** Checks, other ways to take the signature with you, and how to put it in a mail app. */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight, Check, ChevronDown, Code, ContactRound, Copy, Download, ExternalLink, FileCode, FileText, FolderOpen, Save, TriangleAlert, X } from 'lucide-react'
import { parseDoc, vcard, type Check as CheckResult } from '@/lib/signature/doc'
import { JoinList } from './join-list'
import type { SignatureDoc } from '@/lib/signature/types'
import type { AccountStatus } from '@/lib/account/use-account'

const CLIENTS = [
  { id: 'gmail', name: 'Gmail', steps: ['Open Gmail on a computer, then the gear, then “See all settings”.', 'On the General tab, scroll to Signature and press “Create new”.', 'Paste into the box, and choose it under “Signature defaults”.', 'Press “Save Changes” at the bottom of the page.'], link: { href: 'https://mail.google.com/mail/u/0/#settings/general', label: 'Open Gmail settings' } },
  { id: 'outlook', name: 'Outlook', steps: ['Open Outlook, then Settings, then Accounts, then Signatures.', 'Press “New signature” and give it a name.', 'Paste into the box.', 'Choose it for new messages and replies, then press “Save”.'] },
  { id: 'apple', name: 'Apple Mail', steps: ['In Mail on your Mac, open Settings, then Signatures.', 'Choose your account and press the plus button.', 'Untick “Always match my default message font”.', 'Select the words in the box, paste over them, and close the window.'] },
] as const

export function InstallGuide() {
  const [id, setId] = useState<(typeof CLIENTS)[number]['id']>('gmail')
  const client = CLIENTS.find(c => c.id === id)!
  return (
    <div className="install">
      <div className="options" role="group" aria-label="Your mail app">
        {CLIENTS.map(c => <button key={c.id} type="button" aria-pressed={c.id === id} onClick={() => setId(c.id)}>{c.name}</button>)}
      </div>
      <ol>{client.steps.map(s => <li key={s}>{s}</li>)}</ol>
      {'link' in client && <a className="button outline compact" href={client.link.href} target="_blank" rel="noreferrer">{client.link.label} <ExternalLink /></a>}
    </div>
  )
}

export function CopiedDialog({ doc, onClose, onLogin }: { doc: SignatureDoc; onClose: () => void; onLogin?: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return (
    <dialog ref={ref} className="dialog" aria-labelledby="copied-title" onClose={onClose} onClick={e => e.target === e.currentTarget && ref.current?.close()}>
      <div>
        <div className="dialog-head">
          <div><h2 id="copied-title">Copied. Now paste it in.</h2><p className="helper">You only do this once for each mail app.</p></div>
          <button type="button" className="icon-button" aria-label="Close" onClick={() => ref.current?.close()}><X /></button>
        </div>
        <InstallGuide />
        {onLogin && <div className="save-offer"><p><b>Keep it for later?</b> Save it to an account to edit it on any device.</p><button type="button" className="button outline compact" onClick={() => { ref.current?.close(); onLogin() }}>Save it</button></div>}
        <JoinList doc={doc} />
      </div>
    </dialog>
  )
}

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** How many checks passed, as a ring that fills. */
function Ring({ passed, total }: { passed: number; total: number }) {
  const round = 2 * Math.PI * 26
  return (
    <div className="check-ring">
      <svg viewBox="0 0 60 60" aria-hidden="true">
        <circle cx="30" cy="30" r="26" />
        <circle cx="30" cy="30" r="26" className="part" strokeDasharray={round} strokeDashoffset={round * (1 - passed / total)} />
      </svg>
      {passed === total ? <Check aria-hidden="true" /> : <span aria-hidden="true"><b>{passed}</b>/{total}</span>}
    </div>
  )
}

/** One way to take the signature along. `run` returns false when it could not. */
function Take({ icon, name, about, action, disabled, run }: { icon: ReactNode; name: string; about: string; action: ReactNode; disabled?: boolean; run: () => unknown }) {
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(false), 1800)
    return () => clearTimeout(t)
  }, [done])
  return (
    <li>
      <button type="button" className={`take ${done ? 'done' : ''}`} disabled={disabled} onClick={async () => { if (await run() !== false) setDone(true) }}>
        <i className="row-icon" aria-hidden="true">{icon}</i>
        <span><b>{name}</b><small>{about}</small></span>
        <em aria-hidden="true">{done ? <Check /> : action}</em>
      </button>
    </li>
  )
}

export function ExportPanel({ doc, html, checks, blank, outdated, justCopied, onGo, onCopy, onImport, notify, account, onLogin }: {
  account: AccountStatus; onLogin: () => void
  doc: SignatureDoc; html: string; checks: CheckResult[]; blank: boolean
  /** Changed since it was last copied. */
  outdated: boolean
  justCopied: boolean
  onGo: (section: string, field?: string) => void
  onCopy: (kind: 'rich' | 'html' | 'text') => Promise<boolean>
  onImport: (doc: SignatureDoc) => void
  notify: (message: string, error?: boolean) => void
}) {
  const file = useRef<HTMLInputElement>(null)
  const slug = doc.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'signature'
  const failed = checks.filter(c => !c.ok), passed = checks.filter(c => c.ok)
  const read = async (f: File | undefined) => {
    if (!f) return
    try {
      const next = parseDoc(JSON.parse(await f.text()))
      if (!next) throw new Error()
      onImport({ ...next, copied: undefined, counts: undefined })
    } catch {
      notify('That file is not a Signature Studio backup.', true)
    }
  }
  return (
    <div className="export">
      <section className={`verdict ${failed.length ? '' : 'ready'}`} aria-labelledby="verdict-title">
        <Ring passed={passed.length} total={checks.length} />
        <div>
          <h3 id="verdict-title">{blank ? 'Start with your name' : failed.length === 0 ? 'Ready to use' : failed.length === 1 ? '1 thing to look at' : `${failed.length} things to look at`}</h3>
          <p>{blank ? 'Then you can copy your signature from here.' : outdated ? 'You changed it since you last copied it, so copy it again.' : failed.length ? 'You can copy it already. Fixing these makes it better.' : 'Every check passed. Mail apps differ, so send yourself a test too.'}</p>
        </div>
        {blank
          ? <button type="button" className="button primary" onClick={() => onGo('identity', 'identity-name')}>Add your name <ArrowRight /></button>
          : <button type="button" className="button primary" onClick={() => void onCopy('rich')}>{justCopied ? <Check /> : <Copy />} {justCopied ? 'Copied' : 'Copy signature'}</button>}
      </section>

      <section aria-label="Checks">
        {failed.length > 0 && (
          <ul className="problems">
            {failed.map(c => (
              <li key={c.id}>
                <TriangleAlert aria-hidden="true" />
                <div><b>{c.problem}</b><p>{c.detail}</p></div>
                {c.go && <button type="button" className="button outline compact" aria-label={`Fix: ${c.problem}`} onClick={() => onGo(c.go!.section, c.go!.field)}>Fix</button>}
              </li>
            ))}
          </ul>
        )}
        {passed.length > 0 && (
          <details className="passed">
            <summary><Check aria-hidden="true" /> {passed.length === 1 ? '1 check passed' : `${passed.length} checks passed`}<ChevronDown aria-hidden="true" /></summary>
            <ul>{passed.map(c => <li key={c.id}>{c.label}</li>)}</ul>
          </details>
        )}
      </section>

      <section aria-labelledby="install-title">
        <h3 id="install-title" className="card-kicker">Put it in your mail app</h3>
        <InstallGuide />
        <p className="ask-instead">Rather have it done for you? <Link href="/custom" target="_blank">Ask for a custom signature</Link>.</p>
        {!blank && <JoinList doc={doc} />}
      </section>

      <section aria-labelledby="formats-title">
        <h3 id="formats-title" className="card-kicker">Other formats</h3>
        <ul className="takes">
          <Take icon={<Code />} name="HTML" about="For apps that ask for code" action="Copy" disabled={blank} run={() => onCopy('html')} />
          <Take icon={<FileText />} name="Plain text" about="Only the words, no design" action="Copy" disabled={blank} run={() => onCopy('text')} />
          <Take icon={<FileCode />} name="HTML file" about="To keep, or send to your IT team" action={<Download />} disabled={blank} run={() => download(`${slug}.html`, `<!doctype html><meta charset="utf-8"><title>Signature</title>${html}`, 'text/html')} />
          <Take icon={<ContactRound />} name="Contact card" about="Lets people save you to their phone" action={<Download />} disabled={blank} run={() => download(`${slug}.vcf`, vcard(doc), 'text/vcard')} />
        </ul>
        {blank && <p className="field-hint">These work once you have added your name.</p>}
      </section>

      <section aria-labelledby="backup-title">
        <h3 id="backup-title" className="card-kicker">Backup</h3>
        <p className="helper">{account === 'in' ? 'Your signatures are saved to your account. A backup is a copy to keep yourself.' : 'Your signatures are kept in this browser only. A backup moves one to another computer.'}</p>
        {account === 'out' && <div className="save-offer"><p>Or save them to an account, and edit them on any device.</p><button type="button" className="button outline compact" onClick={onLogin}>Log in</button></div>}
        <ul className="takes">
          <Take icon={<Save />} name="Save a backup" about={`“${doc.label || 'Untitled'}”, to edit again later`} action={<Download />} run={() => download(`${slug}.json`, JSON.stringify({ version: 2, ...doc, copied: undefined }, null, 2), 'application/json')} />
          <Take icon={<FolderOpen />} name="Open a backup" about="Added beside the ones you have" action={<ArrowRight />} run={() => { file.current?.click(); return false }} />
        </ul>
        <input ref={file} type="file" accept="application/json,.json" hidden aria-label="Choose a backup" onChange={e => { void read(e.target.files?.[0]); e.target.value = '' }} />
      </section>
    </div>
  )
}
