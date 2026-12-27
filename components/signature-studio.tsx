'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Copy, Eye, LayoutTemplate, Palette, Pencil, QrCode, Redo2, ShieldCheck, Undo2, UserRound } from 'lucide-react'
import { Brand } from '@/components/landing'
import { ContentPanel } from '@/components/editor/content-panel'
import { BrandPanel, TemplatePanel } from '@/components/editor/design-panels'
import { freshBanner } from '@/components/editor/banner-box'
import { useClicks } from '@/components/editor/click-counts'
import { NewSignature } from '@/components/editor/new-signature'
import { CopiedDialog, ExportPanel } from '@/components/editor/export-panel'
import { PagePanel, type PageDraft } from '@/components/editor/page-panel'
import { LivePreview, type Device } from '@/components/editor/live-preview'
import { useStill } from '@/components/editor/use-still'
import { Switcher } from '@/components/editor/switcher'
import { fingerprint, isBlank, newDoc, newId, runChecks, sectionOf, withSample } from '@/lib/signature/doc'
import { getTemplate } from '@/lib/signature/registry'
import { ICON_HOST, linkUrl, LOCAL_ICONS, plainText, renderSignature, webUrl } from '@/lib/signature/render'
import { useSignatures } from '@/lib/signature/store'
import { useAccount } from '@/lib/account/use-account'
import { AccountMenu, savedWords } from '@/components/account/account-menu'
import { LoginDialog } from '@/components/account/login-dialog'
import type { SignatureDoc } from '@/lib/signature/types'

const TABS = [
  { id: 'content', label: 'Content', about: 'Open a part to write in it. Drag to reorder.', icon: UserRound },
  { id: 'template', label: 'Template', about: '', icon: LayoutTemplate },
  { id: 'brand', label: 'Brand', about: '', icon: Palette },
  { id: 'export', label: 'Check & export', about: '', icon: ShieldCheck },
  { id: 'page', label: 'Your page', about: '', icon: QrCode },
] as const
type Tab = (typeof TABS)[number]['id']
const STARTER_SEEN = 'signature-studio-starter-seen'
const GUIDE_SEEN = 'signature-studio-guide-seen'

/** The narrowest the signature can be, measured off screen away from this site's styles. */
function useMinWidth(html: string) {
  const [width, setWidth] = useState<number | null>(null)
  useEffect(() => {
    const t = setTimeout(() => {
      const host = document.createElement('div')
      host.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden'
      host.attachShadow({ mode: 'open' }).innerHTML = `<style>:host{all:initial}style+div{width:min-content}</style><div>${html}</div>`
      document.body.append(host)
      setWidth((host.shadowRoot!.querySelector('div') as HTMLElement).offsetWidth)
      host.remove()
    }, 150)
    return () => clearTimeout(t)
  }, [html])
  return width
}

/** Whether the icons and artwork a sent signature points to can be reached. Unknown until tried. */
function useIconsOnline(needed: boolean, art: string, chat: boolean) {
  const [online, setOnline] = useState<boolean | null>(null)
  useEffect(() => {
    if (!needed) return
    const files = ['in-w', `m/${art}`, ...(chat ? ['wa-w'] : [])]
    let left = files.length, stale = false
    const probes = files.map(file => {
      const probe = new Image()
      probe.onload = () => { if (!stale && --left === 0) setOnline(true) }
      probe.onerror = () => { if (!stale) setOnline(false) }
      probe.src = `${ICON_HOST}${file}.png`
      return probe
    })
    return () => { stale = true; probes.length = 0 }
  }, [needed, art, chat])
  return online
}

/** Puts the signature on the clipboard with its formatting. */
async function copyRich(html: string, text: string) {
  if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined')
    return navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })])
  const onCopy = (e: ClipboardEvent) => { e.preventDefault(); e.clipboardData?.setData('text/html', html); e.clipboardData?.setData('text/plain', text) }
  document.addEventListener('copy', onCopy, { once: true })
  const ok = document.execCommand('copy')
  document.removeEventListener('copy', onCopy)
  if (!ok) throw new Error('copy failed')
}

export default function SignatureStudio() {
  const router = useRouter()
  const signatures = useSignatures()
  const { doc, docs, past, future, ready, arrived, saveFailed, edit, undo, redo, open, add, remove, patch, dropPicture } = signatures
  const [tab, setTab] = useState<Tab>('content')
  const [openId, setOpenId] = useState<string | null>(null)
  const [view, setView] = useState<{ device: Device; dark: boolean }>({ device: 'desktop', dark: false })
  const [side, setSide] = useState<'edit' | 'preview'>('edit')
  const [toast, setToast] = useState<{ message: string; error?: boolean; guide?: boolean } | null>(null)
  const [guide, setGuide] = useState(false)
  const [justCopied, setJustCopied] = useState(false)
  /** The window for a new signature, and what it starts from. */
  const [starter, setStarter] = useState<{ base: SignatureDoc; chosen?: boolean; first?: boolean } | null>(null)

  const manifest = getTemplate(doc.template)
  const blank = isBlank(doc)
  const still = useStill()
  const html = useMemo(() => renderSignature(doc), [doc])
  const previewHtml = useMemo(() => renderSignature(withSample(doc), { mark: true, icons: LOCAL_ICONS, still, dark: view.dark, banner: freshBanner(doc) }), [doc, still, view.dark])
  const minWidth = useMinWidth(html)
  const hasIcons = html.includes(ICON_HOST)
  const iconsMissing = useIconsOnline(hasIcons, manifest.art?.file ?? 'bento', html.includes('/wa-')) === false && hasIcons
  const checks = useMemo(() => [
    ...runChecks(doc, html, blank ? null : minWidth),
    ...(hasIcons ? [{ id: 'icons', label: 'Icons and artwork are online', problem: 'Icons and artwork are not online', ok: !iconsMissing, detail: 'Mail would show letters for icons and no artwork. Publish the public/i folder, then copy again.' }] : []),
  ], [doc, html, blank, minWidth, hasIcons, iconsMissing])
  const passed = checks.filter(c => c.ok).length
  const outdated = !!doc.copied && doc.copied !== fingerprint(html)

  // Each signature opens on its name.
  const first = sectionOf(doc, 'identity')!.id
  const docId = doc.id
  useEffect(() => { setOpenId(first) }, [docId]) // eslint-disable-line react-hooks/exhaustive-deps

  // With nothing written yet, the first visit starts there too. Closed once, it stays away until asked for.
  useEffect(() => {
    if (!ready || (!isBlank(doc) && !arrived)) return
    let closed = false
    try { closed = !!sessionStorage.getItem(STARTER_SEEN) } catch { /* private window */ }
    const alone = !sectionOf(doc, 'identity')!.content.title.trim() && !sectionOf(doc, 'contact')!.content.items.some(i => i.value.trim())
    if (arrived ? alone : !closed) setStarter({ base: doc, chosen: arrived === 'design', first: true })
  }, [ready]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), toast.guide ? 5000 : 3200)
    return () => clearTimeout(t)
  }, [toast])
  useEffect(() => {
    if (!justCopied) return
    const t = setTimeout(() => setJustCopied(false), 2200)
    return () => clearTimeout(t)
  }, [justCopied])
  const notify = useCallback((message: string, error?: boolean) => setToast({ message, error }), [])
  const account = useAccount(signatures, notify)
  const clicks = useClicks(doc, patch, account.status)
  const [login, setLogin] = useState(false)
  const canLogIn = account.status === 'out'
  const pageDraft = useRef<PageDraft | null>(null)
  useEffect(() => { if (account.status !== 'in') pageDraft.current = null }, [account.status])
  // The account brought signatures along: the empty start is no longer needed.
  useEffect(() => { if (account.status === 'in' && starter?.first && (doc.id !== starter.base.id || (isBlank(starter.base) && !isBlank(doc)))) setStarter(null) }, [account.status, doc]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || document.querySelector('dialog[open]')) return
      // The signature's label is not part of the design's history.
      if ((e.target as Element).closest?.('.menu')) return
      const key = e.key.toLowerCase()
      if (key === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo() }
      if (key === 'y') { e.preventDefault(); redo() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo, redo])

  /** Opens a section by its type, and puts the cursor in one of its fields. */
  const goTo = (section: string, field?: string | null) => {
    setTab('content')
    setSide('edit')
    setOpenId(doc.sections.find(s => s.type === section)?.id ?? section)
    let tries = 0
    const focus = () => {
      const el = field && document.getElementById(`f-${field}`)
      if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center', behavior: 'smooth' }) }
      else if (field && tries++ < 20) requestAnimationFrame(focus)
    }
    requestAnimationFrame(focus)
  }

  /** Copies it, says so, and returns whether it worked. */
  const copy = async (kind: 'rich' | 'html' | 'text'): Promise<boolean> => {
    if (blank) {
      goTo('identity', 'identity-name')
      notify('Add your name first. Those are only sample words.', true)
      return false
    }
    try {
      if (kind === 'rich') await copyRich(html, plainText(doc))
      else await navigator.clipboard.writeText(kind === 'html' ? html : plainText(doc))
    } catch {
      notify('The browser did not allow copying. Try again, or download the HTML file.', true)
      return false
    }
    if (kind === 'text') { notify('Plain text copied'); return true }
    patch(doc.id, { copied: fingerprint(html) })
    if (kind === 'html') { notify('HTML copied'); return true }
    setJustCopied(true)
    // The steps come up the first time; after that, a word and a way back to them.
    let seen = false
    try { seen = !!localStorage.getItem(GUIDE_SEEN); localStorage.setItem(GUIDE_SEEN, '1') } catch { /* private window */ }
    if (iconsMissing) notify('Copied, but the icons and artwork are not online yet. See Check & export.', true)
    else if (seen) setToast({ message: 'Copied. Paste it into your mail app.', guide: true })
    else setGuide(true)
    return true
  }

  const identity = sectionOf(doc, 'identity')!.content
  const items = sectionOf(doc, 'contact')?.content.items ?? []
  const has = (...kinds: string[]) => items.some(i => kinds.includes(i.kind) && i.value.trim())
  const steps = [
    { done: !!(identity.name.trim() || doc.nameIn?.name.trim()), hint: 'add your name', go: ['identity', 'identity-name'] },
    { done: !!identity.title.trim(), hint: 'add your role', go: ['identity', 'identity-title'] },
    { done: !!identity.organization.trim(), hint: 'add your organization', go: ['identity', 'identity-organization'] },
    { done: has('Email'), hint: 'add an email address', go: ['contact', `contact-${items.find(i => i.kind === 'Email')?.id}`] },
    { done: has('Phone', 'Mobile', 'WhatsApp', 'Website'), hint: 'add a phone number or website', go: ['contact', `contact-${items.find(i => i.kind === 'Phone')?.id}`] },
    ...(manifest.photo !== 'none' ? [{ done: !!webUrl(doc.photo.url), hint: 'add a photo', go: ['photo', 'photo-url'] }] : []),
    { done: !!sectionOf(doc, 'links')?.content.items.some(l => linkUrl(l)), hint: 'add a social link', go: ['links'] },
  ]
  const strength = Math.round((steps.filter(c => c.done).length / steps.length) * 100)
  const next = steps.find(s => !s.done)

  const sample = sectionOf(withSample(doc), 'identity')!.content
  const email = (sectionOf(withSample(doc), 'contact')?.content.items ?? []).find(i => i.kind === 'Email')?.value.trim() ?? ''
  const openType = openId && (doc.sections.find(s => s.id === openId)?.type ?? openId)
  const current = TABS.find(t => t.id === tab)!
  const meta: Partial<Record<Tab, string>> = { template: manifest.name, export: blank ? undefined : `${passed}/${checks.length}` }

  return (
    <div className="app-shell" data-ready={ready || undefined}>
      <header className="topbar">
        <Brand onClick={() => router.push('/')} />
        <Switcher docs={docs} active={doc} onOpen={open}
          onAdd={() => setStarter(isBlank(doc) ? { base: doc, first: true } : { base: newDoc(`Signature ${docs.length + 1}`) })}
          onDuplicate={() => add({ ...doc, id: newId(), label: `${doc.label} copy`.slice(0, 40), copied: undefined, counts: undefined })}
          onRename={label => patch(doc.id, { label })}
          onRemove={() => { if (confirm(`Delete “${doc.label || 'Untitled'}”? This cannot be undone.`)) remove(doc.id) }} />
        <div className="top-actions">
          <span className="save-state" role="status"><i className={`live-dot ${ready && (account.status === 'in' ? account.saving === 'saved' : !saveFailed) ? 'on' : ''}`} />{account.status === 'in' ? savedWords(account) : saveFailed ? 'Not saved: browser storage is off or full' : 'Saved in this browser'}</span>
          <button type="button" className="icon-button" onClick={undo} disabled={!past.length} aria-label="Undo" title="Undo (Ctrl+Z)"><Undo2 /></button>
          <button type="button" className="icon-button" onClick={redo} disabled={!future.length} aria-label="Redo" title="Redo (Ctrl+Shift+Z)"><Redo2 /></button>
          <button type="button" className="button primary compact" onClick={() => copy('rich')}>
            {justCopied ? <Check /> : <Copy />} {justCopied ? 'Copied' : <span>Copy<span className="wide-only"> signature</span></span>}
          </button>
          <AccountMenu account={account} onLogin={() => setLogin(true)} notify={notify} />
        </div>
      </header>

      <main className="builder-layout" data-side={side}>
        <aside className="sidebar">
          <nav aria-label="Editor">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" className={`nav-item ${tab === id ? 'active' : ''}`} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>
                <Icon /><span>{label}</span>{meta[id] && <em className="nav-meta">{meta[id]}</em>}
              </button>
            ))}
          </nav>
          <div className="strength">
            <div className="strength-head"><span>Complete</span><b>{strength}%</b></div>
            <div className="strength-bar"><i style={{ width: `${strength}%` }} /></div>
            {next
              ? <button type="button" className="add-link" onClick={() => goTo(next.go[0], next.go[1])}>Next: {next.hint}</button>
              : <p>Everything is filled in. Copy it when you are ready.</p>}
          </div>
        </aside>

        <section key={`${tab}-${doc.id}`} className="editor" aria-labelledby="panel-title">
          <div className="editor-header">
            <h2 id="panel-title">{current.label}</h2>
            {current.about && <p className="helper">{current.about}</p>}
          </div>
          <div className="stage">
            {tab === 'content' && <ContentPanel clicks={clicks} doc={doc} edit={edit} onPictureDeleted={dropPicture} openId={openId} onOpen={setOpenId} onLogin={canLogIn ? () => setLogin(true) : undefined} />}
            {tab === 'template' && <TemplatePanel doc={doc} edit={edit} />}
            {tab === 'brand' && <BrandPanel doc={doc} edit={edit} />}
            {tab === 'page' && <PagePanel draft={pageDraft} doc={doc} docs={docs} blank={blank} account={account.status} onLogin={() => setLogin(true)} onName={() => goTo('identity', 'identity-name')} notify={notify} />}
            {tab === 'export' && <ExportPanel doc={doc} html={html} checks={checks} blank={blank} outdated={outdated} justCopied={justCopied} onGo={goTo} onCopy={copy} onImport={d => { add(d); notify(`Opened “${d.label}”`) }} notify={notify} account={account.status} onLogin={() => setLogin(true)} />}
          </div>
        </section>

        <section className="preview-area" aria-label="Live preview">
          <LivePreview html={previewHtml} sender={sample.name.trim() || 'You'} email={email} sample={blank} open={tab === 'content' ? openType : null} onPick={goTo} view={view} onView={v => setView(c => ({ ...c, ...v }))} />
          {outdated && !toast && (
            <div className="outdated" role="status">
              <span>Changed since you last copied it</span>
              <button type="button" onClick={() => copy('rich')}>Copy again</button>
            </div>
          )}
        </section>
      </main>

      <div className="side-switch tabs" role="group" aria-label="Show">
        <button type="button" aria-pressed={side === 'edit'} onClick={() => setSide('edit')}><Pencil /> Edit</button>
        <button type="button" aria-pressed={side === 'preview'} onClick={() => setSide('preview')}><Eye /> Preview</button>
      </div>

      {toast && (
        <div className={`toast ${toast.error ? 'error' : ''}`} role={toast.error ? 'alert' : 'status'}>
          {toast.message}
          {toast.guide && <button type="button" onClick={() => { setToast(null); setGuide(true) }}>Show me where</button>}
        </div>
      )}
      {starter && (
        <NewSignature base={starter.base} chosen={starter.chosen} onPictureDeleted={dropPicture}
          onDone={d => { if (starter.first) edit('start', () => ({ ...d, id: doc.id })); else add(d); setSide('preview'); notify('Your signature is ready. Change anything you like.') }}
          onLogin={canLogIn ? () => setLogin(true) : undefined}
          onEmpty={starter.first ? undefined : () => add(starter.base)}
          onClose={() => { setStarter(null); try { sessionStorage.setItem(STARTER_SEEN, '1') } catch { /* private window */ } }} />
      )}
      {guide && <CopiedDialog doc={doc} onClose={() => setGuide(false)} onLogin={canLogIn ? () => setLogin(true) : undefined} />}
      {login && <LoginDialog suggested={account.email} onEnter={account.enter} onClose={() => setLogin(false)} />}
    </div>
  )
}
