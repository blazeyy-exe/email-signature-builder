'use client'
/** A banner under the signature that can be changed after the signature was pasted. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { ImagePlus, RefreshCw, Send, Trash2 } from 'lucide-react'
import { bannerFile, drawBanner, fillBanner } from '@/lib/images/banner-art'
import { UPLOADS_CHANGED, deleteUpload, readUploads, replaceBanner, upload, uploadsReady, type Upload } from '@/lib/images/client'
import { blocksFor, fontsFor } from '@/lib/signature/brand'
import { fingerprint, LIMITS, newBanner } from '@/lib/signature/doc'
import { getTemplate } from '@/lib/signature/registry'
import { webUrl } from '@/lib/signature/render'
import type { Banner, SignatureDoc } from '@/lib/signature/types'
import { Options, TextField } from './controls'
import type { Edit } from './content-panel'

/** The banner to show in the studio: the newest picture, not the one this browser remembers. */
export const freshBanner = (doc: SignatureDoc) => {
  const url = doc.banner?.url
  const mine = url && readUploads().find(u => u.url === url)
  return mine && mine.rev ? `${url}?v=${mine.rev}` : undefined
}

export function BannerBox({ count, doc, edit, onDeleted, onLogin }: { count?: React.ReactNode; doc: SignatureDoc; edit: Edit; onDeleted: (url: string) => void; onLogin?: () => void }) {
  const b = doc.banner ?? newBanner()
  const canvas = useRef<HTMLCanvasElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [ready, setReady] = useState<boolean | null>(null)
  const [own, setOwn] = useState<{ picture: ImageBitmap; id: string } | null>(null)
  const [mine, setMine] = useState<Upload | undefined>()
  const [busy, setBusy] = useState<'send' | 'delete' | null>(null)
  const [error, setError] = useState('')
  const [said, setSaid] = useState('')
  useEffect(() => { let here = true; void uploadsReady().then(r => here && setReady(r)); return () => { here = false } }, [])
  useEffect(() => {
    const look = () => setMine(readUploads().find(u => u.kind === 'banner' && u.url === b.url))
    look()
    window.addEventListener(UPLOADS_CHANGED, look)
    return () => window.removeEventListener(UPLOADS_CHANGED, look)
  }, [b.url])

  const set = (patch: Partial<Banner>) => { setSaid(''); edit(`banner-${Object.keys(patch)[0]}`, d => ({ ...d, banner: { ...(d.banner ?? newBanner()), ...patch } })) }
  const manifest = getTemplate(doc.template)
  const wear = useMemo(() => ({ blocks: blocksFor(doc.palette, manifest.colors), palette: doc.palette, own: manifest.colors, font: fontsFor(doc.fontPair, manifest.fonts) }), [doc.palette, doc.fontPair, manifest])
  const written = !!(b.headline.trim() || b.line.trim())
  const drawn = own ? own.id : fingerprint(JSON.stringify([b.headline, b.line, b.cta, b.look, wear.blocks, wear.font]))
  useEffect(() => {
    if (!canvas.current) return
    if (own) fillBanner(canvas.current, own.picture)
    else drawBanner(canvas.current, written ? b : { ...b, headline: 'Your news goes here', line: 'One short line under it', cta: b.cta }, wear)
  }, [own, b, written, wear])

  const choose = async (file: File | undefined) => {
    if (!file) return
    setError(''); setSaid('')
    try { setOwn({ picture: await createImageBitmap(file), id: `own-${file.name}-${file.size}-${file.lastModified}`.slice(0, 80) }) } catch { setError('That picture could not be opened. Try another one.') }
  }
  const live = !!webUrl(b.url)
  const changed = !!mine && mine.drawn !== drawn && (written || !!own)
  const send = async () => {
    setBusy('send'); setError(''); setSaid('')
    try {
      const file = await bannerFile(canvas.current!)
      if (mine) {
        const now = await replaceBanner(mine, file, drawn)
        setMine(now)
        // Touches the document, so the preview fetches the new picture.
        edit('banner-sent', d => ({ ...d, banner: { ...d.banner! } }))
        setSaid('Updated. New emails show it within minutes, and there is nothing to paste again.')
      } else {
        const now = await upload('banner', file, drawn)
        setMine(now)
        set({ url: now.url })
        setSaid('Added to your signature. Copy the signature once more; after that you only change it here.')
      }
    } catch (e) { setError(e instanceof Error ? e.message : '') }
    setBusy(null)
  }
  const remove = async () => {
    if (!mine || !confirm('Delete this banner? It also disappears from emails you have already sent. This cannot be undone.')) return
    setBusy('delete'); setError('')
    try { await deleteUpload(mine); onDeleted(mine.url); setMine(undefined) } catch (e) { setError(e instanceof Error ? e.message : '') }
    setBusy(null)
  }

  return (
    <div className="banner-box">
      <p className="field-hint">A picture under your signature for news, an offer or an event. Its address never changes, so after pasting the signature once you change the banner only here.</p>
      <canvas ref={canvas} role="img" aria-label={own ? 'Your picture as a banner' : [b.headline, b.line, b.cta].filter(Boolean).join('. ') || 'Example banner'} data-example={(!written && !own) || undefined} />
      {own
        ? <button type="button" className="text-button" onClick={() => { own.picture.close(); setOwn(null) }}>Write one instead</button>
        : <>
          <Options label="Look" value={b.look} onSelect={look => set({ look })} options={[{ value: 'bold', label: 'Bold' }, { value: 'soft', label: 'Soft' }, { value: 'split', label: 'Slanted' }, { value: 'line', label: 'Light' }]} />
          <TextField id="banner-headline" label="Headline" max={LIMITS.headline} value={b.headline} placeholder="We are at booth 14 this week" onChange={headline => set({ headline })} />
          <TextField id="banner-line" label="Line below" max={LIMITS.line} value={b.line} placeholder="Come and say hello" onChange={line => set({ line })} />
          <TextField id="banner-cta" label="Button words" max={LIMITS.cta} value={b.cta} placeholder="See the programme" onChange={cta => set({ cta })} />
          <button type="button" className="text-button" onClick={() => input.current?.click()}><ImagePlus /> Use a picture of my own</button>
        </>}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden aria-label="Choose a banner picture" onChange={e => { void choose(e.target.files?.[0]); e.target.value = '' }} />
      <TextField id="banner-link" label="Opens" type="url" max={LIMITS.url} value={b.link} placeholder="northstar.co/news" onChange={link => set({ link })} error={!!b.link.trim() && !webUrl(b.link) && 'This web address is not complete.'}
        hint={doc.counts?.banner?.on ? undefined : live ? 'The link is part of the signature itself: if you change it, copy the signature again.' : 'Choose a page you can keep, such as your news page. Only the picture updates by itself.'} />
      {b.link.trim() && count}
      {live && !mine && <p className="field-hint">This banner was made in another browser. Change it there, or log in to the same account in both.</p>}
      {live && !mine && <button type="button" className="text-button" onClick={() => set({ url: '' })}>Take off</button>}
      {ready === false && !live && <p className="field-hint">Banners need picture storage, which is not set up on this site yet. You can write yours now and add it later.</p>}
      {error && <p className="field-hint error" role="alert">{error}</p>}
      {said && <p className="banner-said" role="status">{said}</p>}
      {(mine || !live) && (
        <div className="tool-actions">
          <button type="button" className="button primary compact" disabled={!ready || !!busy || (mine ? !changed : !written && !own)} onClick={send}>
            {mine ? <RefreshCw /> : <Send />} {busy === 'send' ? 'One moment…' : mine ? (changed ? 'Update everywhere' : 'Up to date') : 'Add to signature'}
          </button>
          {mine && <button type="button" className="button outline compact" disabled={!!busy} onClick={remove}><Trash2 /> Delete</button>}
        </div>
      )}
      {mine && onLogin && <div className="save-offer"><p>Only this browser can change this banner. Save it to an account to change it from anywhere.</p><button type="button" className="button outline compact" onClick={onLogin}>Log in</button></div>}
      {mine && <p className="field-hint">It also changes in emails already sent. Some mail apps keep the old picture for a while.</p>}
    </div>
  )
}
