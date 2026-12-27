'use client'
/** Setting up one's own page: its address, what it shows, and the QR code that leads to it. Needs an account, as the page lives on the site. */
import { useEffect, useMemo, useState, type FormEvent, type RefObject } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, Copy, Download } from 'lucide-react'
import { QrCode } from '@/components/page/qr-code'
import { closePage, myPage, nameFree, savePage, type MyPageRow } from '@/lib/account/client'
import type { AccountStatus } from '@/lib/account/use-account'
import { nameProblem, toName } from '@/lib/pages/name'
import { forPage, nameOf, parsePage, samePage, type ContactKind, type PageData } from '@/lib/pages/page'
import { qrSvg } from '@/lib/pages/qr'
import { sectionOf } from '@/lib/signature/doc'
import { HOME } from '@/lib/signature/render'
import { CONTACT_KINDS, type SignatureDoc } from '@/lib/signature/types'
import { SwitchRow } from './controls'

const CODE_COLOR = '#0d1233'
const messageOf = (e: unknown) => (e instanceof Error ? e.message : 'That did not work. Try again in a moment.')
const siteOf = () => (HOME || location.origin).replace(/\/+$/, '')
const plain = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '')

function saveFile(name: string, file: Blob) {
  const url = URL.createObjectURL(file)
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
/** Print shops like the drawing; everything else takes a picture. */
async function saveCode(url: string, name: string, as: 'png' | 'svg') {
  const svg = new Blob([qrSvg(url, CODE_COLOR)], { type: 'image/svg+xml' })
  if (as === 'svg') return saveFile(`${name}-qr.svg`, svg)
  const from = URL.createObjectURL(svg)
  try {
    const picture = new Image()
    picture.src = from
    await picture.decode()
    const canvas = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 })
    canvas.getContext('2d')!.drawImage(picture, 0, 0, 1024, 1024)
    const png = await new Promise<Blob | null>(done => canvas.toBlob(done, 'image/png'))
    if (!png) throw new Error('The picture could not be made. Try the SVG file.')
    saveFile(`${name}-qr.png`, png)
  } finally { URL.revokeObjectURL(from) }
}

/** Choices not yet put online. Kept while other tabs are open, so nothing switched off comes back unnoticed. */
export interface PageDraft { name: string; hide: ContactKind[]; find: boolean }

interface Props { draft: RefObject<PageDraft | null>; doc: SignatureDoc; docs: readonly SignatureDoc[]; blank: boolean; account: AccountStatus; onLogin: () => void; onName: () => void; notify: (message: string, error?: boolean) => void }

export function PagePanel(props: Props) {
  const { blank, account, onLogin, onName, doc } = props
  const [mine, setMine] = useState<MyPageRow | null | undefined>(undefined)
  const [problem, setProblem] = useState('')
  const load = () => { setProblem(''); myPage().then(setMine).catch(e => setProblem(messageOf(e))) }
  useEffect(() => { if (account === 'in') load(); else setMine(undefined) }, [account])

  const wanted = toName(nameOf(doc)).replace(/-+$/, '') || 'your-name'
  if (account !== 'in') return (
    <div className="page-panel">
      <div className="page-pitch">
        <p className="page-address"><span>{typeof location === 'undefined' ? '' : `${plain(siteOf())}/`}</span><b>{wanted}</b></p>
        <h3>A page of your own, to share anywhere</h3>
        <ul>
          <li>Your signature on a page with your name in the address</li>
          <li>A button that saves you to someone&rsquo;s phone</li>
          <li>A QR code for business cards, slides and badges</li>
        </ul>
        {account === 'out' && <><button type="button" className="button primary block" onClick={onLogin}>Sign up or log in <ArrowRight /></button><p className="field-hint">Free. We email you a code, so there is no password.</p></>}
        {account === 'off' && <p className="field-hint">This needs accounts, which are not set up on this site yet.</p>}
        {account === 'checking' && <p className="field-hint" role="status">One moment…</p>}
      </div>
    </div>
  )
  if (problem) return <div className="page-panel"><p className="field-hint error" role="alert">{problem}</p><button type="button" className="button outline compact" onClick={load}>Try again</button></div>
  if (mine === undefined) return <p className="field-hint" role="status">Looking for your page…</p>
  if (mine?.blocked) return <p className="field-hint error" role="alert">Your page was taken down because of our <Link href="/terms" target="_blank">terms</Link>. Write to us if you think that is a mistake.</p>
  if (blank && !mine?.live) return (
    <div className="page-panel"><div className="page-pitch"><h3>Start with your name</h3><p>Your page shows this signature, so fill it in first.</p><button type="button" className="button primary block" onClick={onName}>Add your name <ArrowRight /></button></div></div>
  )
  return <Editor key={mine?.live ? 'live' : 'new'} {...props} mine={mine} onChange={setMine} />
}

function Editor({ draft, doc, docs, blank, notify, mine, onChange }: Props & { mine: MyPageRow | null; onChange: (m: MyPageRow | null) => void }) {
  const live = !!mine?.live
  const shown = useMemo<PageData | null>(() => (live ? parsePage(mine!.data) : null), [live, mine])
  const [typed, setTyped] = useState(() => draft.current?.name ?? mine?.name ?? toName(nameOf(doc)).replace(/-+$/, ''))
  const [hide, setHide] = useState<ContactKind[]>(() => draft.current?.hide ?? shown?.hide ?? ['Address'])
  const [find, setFind] = useState(() => draft.current?.find ?? (live ? mine!.find : false))
  const [free, setFree] = useState<{ name: string; problem: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // A dash at the end is one still being typed past.
  const name = typed.replace(/-+$/, '')
  useEffect(() => { draft.current = { name, hide, find } }, [draft, name, hide, find])
  const own = name === mine?.name
  const problem = nameProblem(name) || (free?.name === name ? free.problem : '')
  // Asked once the typing stops.
  useEffect(() => {
    if (own || nameProblem(name)) return
    let here = true
    const t = setTimeout(() => { nameFree(name).then(a => { if (here) setFree({ name, problem: a.free ? '' : a.problem ?? 'Somebody already has that address.' }) }).catch(() => {}) }, 400)
    return () => { here = false; clearTimeout(t) }
  }, [name, own])

  const next = useMemo(() => forPage(doc, hide), [doc, hide])
  const other = shown && shown.from !== doc.id ? docs.find(d => d.id === shown.from) : undefined
  const rewritten = useMemo(() => !shown || !samePage(shown.doc, next), [shown, next])
  const changed = !live || !own || find !== mine!.find || rewritten || shown!.hide.join() !== CONTACT_KINDS.filter(k => hide.includes(k)).join()
  const kinds = CONTACT_KINDS.filter(k => sectionOf(doc, 'contact')?.visible && sectionOf(doc, 'contact')!.content.items.some(i => i.kind === k && i.value.trim()))
  const url = `${siteOf()}/${mine?.name ?? name}`

  const publish = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (problem) return setError(problem)
    setBusy(true); setError('')
    try {
      onChange(await savePage(name, { doc: next, hide, from: doc.id }, find))
      notify(live ? 'Your page is updated.' : 'Your page is online.')
    } catch (e) { setError(messageOf(e)) } finally { setBusy(false) }
  }
  const close = async () => {
    if (!confirm('Take your page down? People who open it or scan its QR code will find nothing there. You can put it back at the same address.')) return
    setBusy(true); setError('')
    try { await closePage(); onChange({ ...mine!, live: false, data: {} }); notify('Your page is no longer online.') } catch (e) { setError(messageOf(e)); setBusy(false) }
  }
  const act = async (work: () => Promise<unknown>, done?: string) => { try { await work(); if (done) notify(done) } catch (e) { notify(messageOf(e), true) } }

  return (
    <div className="page-panel">
      {live && (
        <section className="page-live" aria-label="Your page is online">
          <QrCode url={url} label={`QR code for ${plain(url)}`} />
          <div>
            <p><i className="live-dot on" /> Online</p>
            <a href={`/${mine!.name}`} target="_blank">{plain(url)} <ArrowUpRight /></a>
            <button type="button" className="button primary compact" onClick={() => void act(() => navigator.clipboard.writeText(url), 'Link copied')}><Copy /> Copy link</button>
            <div className="page-codes"><span>QR code</span>
              <button type="button" onClick={() => void act(() => saveCode(url, mine!.name, 'png'))}><Download /> PNG</button>
              <button type="button" onClick={() => void act(() => saveCode(url, mine!.name, 'svg'))}><Download /> SVG</button>
            </div>
          </div>
        </section>
      )}
      <form onSubmit={publish} noValidate>
        <div className="field">
          <div className="field-top"><label htmlFor="page-name">Your address</label></div>
          <div className="page-name">
            <span>{plain(siteOf())}/</span>
            <input id="page-name" value={typed} autoComplete="off" autoCapitalize="none" spellCheck={false} onChange={e => { setTyped(toName(e.target.value)); setError('') }} aria-invalid={!!problem || undefined} aria-describedby="page-name-hint" />
          </div>
          <small id="page-name-hint" className={`field-hint ${problem ? 'error' : ''}`} role="status">
            {problem || (own ? 'This address is yours.' : free?.name === name ? <><Check aria-hidden="true" /> {name} is free. {live && 'Your old address will lead here too.'}</> : 'Checking…')}
          </small>
        </div>
        {kinds.length > 0 && (
          <fieldset className="page-shows">
            <legend>Show on the page</legend>
            {kinds.map(k => <SwitchRow key={k} label={k} checked={!hide.includes(k)} onToggle={() => setHide(h => (h.includes(k) ? h.filter(x => x !== k) : [...h, k]))} />)}
            <p className="field-hint">What you switch off is also left out of the signature shown there. It stays in your emails.</p>
          </fieldset>
        )}
        <SwitchRow label="Let search engines list it" hint="Off: only people with the link or QR code find it." checked={find} onToggle={() => setFind(f => !f)} />
        {other && <p className="page-note">Your page shows <b>{other.label || 'Untitled'}</b>. Updating it now replaces that with <b>{doc.label || 'Untitled'}</b>.</p>}
        {error && error !== problem && <p className="field-hint error" role="alert">{error}</p>}
        <button type="submit" className="button primary block" disabled={busy || !changed || blank || !!problem}>{busy ? 'One moment…' : !live ? <>Put my page online <ArrowRight /></> : changed ? 'Update my page' : <><Check /> Up to date</>}</button>
        <p className="field-hint">{live ? 'Changes to your signature reach the page when you press this.' : <>Anyone with the address can see what is on it. You can take it down at any time. <Link href="/privacy#page" target="_blank">What we keep</Link></>}</p>
      </form>
      {live && <button type="button" className="text-button" disabled={busy} onClick={() => void close()}>Take my page down</button>}
    </div>
  )
}
