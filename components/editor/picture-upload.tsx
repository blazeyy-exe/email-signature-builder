'use client'
/** Upload a photo or logo, crop it first, and delete it again. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Crop as CropIcon, ImagePlus, Maximize, RotateCw, Trash2, FlipHorizontal2, Upload as UploadIcon, X } from 'lucide-react'
import { UPLOADS_CHANGED, deleteUpload, drawPicture, readUploads, settle, toFile, upload, uploadsReady, type Crop, type PictureKind, type Upload } from '@/lib/images/client'
import { cutOut } from '@/lib/images/cut-out'
import { keepOriginal, readOriginal } from '@/lib/images/originals'
import { PLAIN, type Back, type Colours, type Look, type Tint } from '@/lib/images/photo-look'
import { blocksFor } from '@/lib/signature/brand'
import { getTemplate } from '@/lib/signature/registry'
import { webUrl } from '@/lib/signature/render'
import type { SignatureDoc } from '@/lib/signature/types'
import { Options } from './controls'

const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE = 25_000_000
const messageOf = (e: unknown) => (e instanceof Error ? e.message : 'That did not work. Try again in a moment.')

export function PictureUpload({ kind, url, round, look, onUse, onDeleted }: {
  kind: PictureKind; url: string
  /** Shows the crop as a circle, the way the design does. */
  round: boolean
  /** The signature it is for: its colours are offered for the photo. Left out while no design is chosen yet. */
  look?: SignatureDoc
  onUse: (url: string) => void
  onDeleted: (url: string) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [start, setStart] = useState<{ crop: Crop; look: Look } | undefined>()
  const [ready, setReady] = useState<boolean | null>(null)
  const [uploads, setUploads] = useState<Upload[]>([])
  const [picture, setPicture] = useState<ImageBitmap | null>(null)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)
  const [over, setOver] = useState(false)
  /** An address that turned out not to be a picture. */
  const [broken, setBroken] = useState('')
  useEffect(() => {
    let here = true
    setUploads(readUploads())
    void uploadsReady().then(r => here && setReady(r))
    const changed = () => setUploads(readUploads())
    window.addEventListener(UPLOADS_CHANGED, changed)
    return () => { here = false; window.removeEventListener(UPLOADS_CHANGED, changed) }
  }, [])

  const choose = async (file: File | undefined) => {
    setError('')
    setStart(undefined)
    if (!file) return
    if (!TYPES.includes(file.type)) return setError('Choose a JPG, PNG or WebP picture.')
    if (file.size > MAX_FILE) return setError('That file is over 25 MB. Choose a smaller one.')
    try { setPicture(await open(file)) } catch { setError('That picture could not be opened. Try another one.') }
  }
  /** Opens a photo again: from the original kept here, else from the picture as it is online. */
  const restyle = async () => {
    setError('')
    try {
      const mine = readUploads().find(u => u.url === url)
      const kept = mine && (await readOriginal(mine.id))
      const file = kept ? kept.picture : await fetch(url, { mode: 'cors' }).then(r => { if (!r.ok) throw new Error(); return r.blob() })
      const bitmap = await createImageBitmap(file)
      setStart(kept && { crop: kept.crop, look: kept.look })
      setPicture(bitmap)
    } catch { setError('That photo could not be opened here. Upload the file to style it.') }
  }
  const remove = async (u: Upload) => {
    if (!confirm(`Delete this ${kind}? It also disappears from emails you have already sent, and from every signature here that uses it. This cannot be undone.`)) return
    setError('')
    setDeleting(u.id)
    try {
      await deleteUpload(u)
      onDeleted(u.url)
    } catch (e) { setError(messageOf(e)) }
    setUploads(readUploads())
    setDeleting(null)
  }
  const shown = webUrl(url)
  const mine = uploads.filter(u => u.kind === kind)

  return (
    <div className="picture-upload">
      <div className="picture-drop" data-over={over || undefined}
        onDragOver={e => { e.preventDefault(); if (ready) setOver(true) }} onDragLeave={() => setOver(false)}
        onDrop={e => { e.preventDefault(); setOver(false); if (ready) void choose(e.dataTransfer.files[0]) }}>
        <span className={`picture-now ${kind === 'photo' && round ? 'round' : ''} ${kind}`}>
          {shown && broken !== shown ? <img src={shown} alt="" onError={() => setBroken(shown)} /> : <ImagePlus aria-hidden="true" />}
        </span>
        <div>
          <div className="picture-buttons">
            <button type="button" className="button outline compact" disabled={!ready} onClick={() => input.current?.click()}><UploadIcon /> {shown ? 'Upload another' : `Upload a ${kind}`}</button>
            {shown && <button type="button" className="text-button" onClick={() => onUse('')}>Take off</button>}
            {shown && kind === 'photo' && look && ready && broken !== shown && <button type="button" className="text-button plain" onClick={restyle}><CropIcon /> Crop and edit</button>}
          </div>
          <p className="field-hint">{ready === false ? 'Uploading is not set up on this site yet. Paste a web address below.' : kind === 'photo' ? 'Or drop one here. You can then crop, zoom and make it black and white.' : 'Or drop one here. JPG, PNG or WebP.'}</p>
        </div>
      </div>
      {shown && broken === shown && <p className="field-hint error">No picture could be loaded from that address.</p>}
      <input ref={input} type="file" accept={TYPES.join(',')} hidden aria-label={`Choose a ${kind}`} onChange={e => { void choose(e.target.files?.[0]); e.target.value = '' }} />
      {error && <p className="field-hint error" role="alert">{error}</p>}
      {mine.length > 0 && (
        <ul className="upload-list" aria-label={`Each ${kind} uploaded from this browser`}>
          {mine.map((u, n) => (
            <li key={u.id}>
              <button type="button" className="upload-pick" aria-pressed={u.url === url} aria-label={`Use uploaded ${kind} ${n + 1}`} title="Use this one" onClick={() => onUse(u.url)}><img src={u.url} alt="" /></button>
              <button type="button" className="upload-delete" aria-label={`Delete uploaded ${kind} ${n + 1}`} title="Delete" disabled={deleting === u.id} onClick={() => remove(u)}><Trash2 /></button>
            </li>
          ))}
        </ul>
      )}
      {picture && <CropDialog kind={kind} picture={picture} round={round} doc={look} start={start} onClose={() => { picture.close(); setPicture(null) }} onDone={u => { setUploads(readUploads()); onUse(u.url) }} />}
    </div>
  )
}

/** Phone photos can be 50 megapixels; no more than this is ever needed. */
async function open(file: File) {
  const whole = await createImageBitmap(file)
  const scale = 1600 / Math.max(whole.width, whole.height)
  if (scale >= 1) return whole
  const fitted = await createImageBitmap(whole, { resizeWidth: Math.round(whole.width * scale), resizeHeight: Math.round(whole.height * scale), resizeQuality: 'high' })
  whole.close()
  return fitted
}
const BACKS: readonly { id: Exclude<Back, 'own'>; name: string }[] = [
  { id: 'tint', name: 'Pale' }, { id: 'fill', name: 'Main colour' }, { id: 'second', name: 'Second colour' }, { id: 'deep', name: 'Dark' }, { id: 'clear', name: 'See-through' },
]
/** The original is kept at most this wide or tall: enough for any crop, and light on storage. */
const KEEP = 1400
const scaleOf = (p: ImageBitmap) => Math.min(1, KEEP / Math.max(p.width, p.height))
const rescale = (c: Crop, p: ImageBitmap): Crop => ({ zoom: c.zoom, x: c.x * scaleOf(p), y: c.y * scaleOf(p) })
async function smaller(p: ImageBitmap) {
  const c = document.createElement('canvas')
  c.width = Math.round(p.width * scaleOf(p)); c.height = Math.round(p.height * scaleOf(p))
  c.getContext('2d')!.drawImage(p, 0, 0, c.width, c.height)
  return new Promise<Blob>((done, fail) => c.toBlob(b => (b ? done(b) : fail(new Error())), 'image/webp', 0.9))
}

function CropDialog({ kind, picture: given, round, doc, start, onClose, onDone }: { kind: PictureKind; picture: ImageBitmap; round: boolean; doc?: SignatureDoc; start?: { crop: Crop; look: Look }; onClose: () => void; onDone: (u: Upload) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  /** The photo as turned so far. */
  const [picture, setPicture] = useState(given)
  const [crop, setCrop] = useState<Crop>(start?.crop ?? { x: picture.width / 2, y: picture.height / 2, zoom: 1 })
  const [look, setLook] = useState<Look>(start?.look ?? PLAIN)
  /** The photo without its background; false once it is known that nobody was found. */
  const [cut, setCut] = useState<HTMLCanvasElement | false | null>(null)
  const [cutting, setCutting] = useState(false)
  const colours = useMemo<Colours>(() => blocksFor(doc?.palette, getTemplate(doc?.template).colors), [doc?.palette, doc?.template])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { if (!dialog.current?.open) dialog.current?.showModal() }, [])
  useEffect(() => { drawPicture(canvas.current!, picture, kind, crop, kind === 'photo' ? { look, colours, cut: cut || null } : undefined) }, [picture, kind, crop, look, colours, cut])
  const wantsCut = look.back !== 'own'
  useEffect(() => {
    if (!wantsCut || cut !== null) return
    let here = true
    setCutting(true)
    setError('')
    cutOut(picture).then(c => {
      if (!here) return
      setCut(c ?? false)
      if (!c) { setLook(l => ({ ...l, back: 'own' })); setError('Nobody could be made out in this photo, so its background stays.') }
    }).catch(() => {
      if (!here) return
      setLook(l => ({ ...l, back: 'own' }))
      setError('The background could not be taken off in this browser. The photo is unchanged.')
    }).finally(() => here && setCutting(false))
    return () => { here = false }
  }, [wantsCut, cut, picture])

  const change = (next: (c: Crop) => Crop) => !busy && setCrop(c => settle(next(c), picture.width, picture.height))
  /** Turns or mirrors the photo itself, so the crop, the cut-out and what is kept all follow. */
  const turn = async (how: 'turn' | 'mirror') => {
    const c = document.createElement('canvas'), { width: w, height: h } = picture
    c.width = how === 'turn' ? h : w; c.height = how === 'turn' ? w : h
    const ctx = c.getContext('2d')!
    if (how === 'turn') { ctx.translate(h, 0); ctx.rotate(Math.PI / 2) } else { ctx.translate(w, 0); ctx.scale(-1, 1) }
    ctx.drawImage(picture, 0, 0)
    try {
      const next = await createImageBitmap(c)
      setPicture(next)
      setCut(null)
      setCrop(k => (how === 'turn' ? { zoom: k.zoom, x: h - k.y, y: k.x } : { ...k, x: w - k.x }))
    } catch { setError('The photo could not be turned in this browser.') }
  }
  /** Moves by a share of the square: 1 is its full width. */
  const move = (dx: number, dy: number) => change(c => { const side = Math.min(picture.width, picture.height) / c.zoom; return { ...c, x: c.x - dx * side, y: c.y - dy * side } })
  const send = async () => {
    setBusy(true)
    setError('')
    try {
      const sent = await upload(kind, await toFile(canvas.current!, kind))
      if (kind === 'photo') await keepOriginal(sent.id, { picture: await smaller(picture), crop: rescale(crop, picture), look })
      onDone(sent)
      dialog.current?.close()
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }
  const photo = kind === 'photo'
  return (
    <dialog ref={dialog} className="dialog" aria-labelledby="crop-title" onClose={onClose} onCancel={e => busy && e.preventDefault()}>
      <div>
        <div className="dialog-head">
          <div><h2 id="crop-title">{photo ? 'Place your photo' : 'Your logo'}</h2>{photo && <p className="helper">Drag to move it, or use the arrow keys. Zoom, turn or recolour it below.</p>}</div>
          <button type="button" className="icon-button" aria-label="Close" disabled={busy} onClick={() => dialog.current?.close()}><X /></button>
        </div>
        <canvas ref={canvas} className={`crop ${photo ? 'square' : ''} ${photo && round ? 'round' : ''}`}
          {...(photo ? {
            tabIndex: 0, role: 'img', 'aria-label': 'Your photo as it will be cropped. Arrow keys move it.',
            onPointerDown: (e: React.PointerEvent) => e.currentTarget.setPointerCapture(e.pointerId),
            onPointerMove: (e: React.PointerEvent) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e.movementX / e.currentTarget.clientWidth, e.movementY / e.currentTarget.clientHeight) },
            onKeyDown: (e: React.KeyboardEvent) => {
              const step = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key]
              if (step) { e.preventDefault(); move(step[0] * 0.03, step[1] * 0.03) }
            },
          } : { role: 'img', 'aria-label': 'Your logo' })} />
        {photo && (
          <label className="field crop-zoom"><span>Zoom</span>
            <input type="range" min={1} max={4} step={0.01} value={crop.zoom} disabled={busy} onChange={e => { const zoom = Number(e.target.value); change(c => ({ ...c, zoom })) }} />
          </label>
        )}
        {photo && (
          <div className="crop-tools">
            <button type="button" className="text-button plain" disabled={busy || cutting} onClick={() => void turn('turn')}><RotateCw /> Turn</button>
            <button type="button" className="text-button plain" disabled={busy || cutting} onClick={() => void turn('mirror')}><FlipHorizontal2 /> Mirror</button>
            <button type="button" className="text-button plain" disabled={busy} onClick={() => setCrop({ x: picture.width / 2, y: picture.height / 2, zoom: 1 })}><Maximize /> Centre</button>
          </div>
        )}
        {photo && !doc && <Options label="Colour" value={look.tint} onSelect={(tint: Tint) => setLook(l => ({ ...l, tint }))} options={[{ value: 'none', label: 'Full colour' }, { value: 'grey', label: 'Black & white' }]} />}
        {photo && doc && (
          <>
            <Options label="Background" value={look.back === 'own' ? 'own' : 'off'} onSelect={v => setLook(l => ({ ...l, back: v === 'own' ? 'own' : 'tint' }))} options={[{ value: 'own', label: 'Keep' }, { value: 'off', label: cutting ? 'Cutting out…' : 'Cut out' }]} />
            {wantsCut && (
              <div className="look-backs" role="group" aria-label="Behind you">
                {BACKS.map(b => <button key={b.id} type="button" aria-pressed={look.back === b.id} title={b.name} aria-label={b.name} onClick={() => setLook(l => ({ ...l, back: b.id }))}><i className={b.id === 'clear' ? 'clear' : ''} style={b.id === 'clear' ? undefined : { background: colours[b.id] }} /></button>)}
              </div>
            )}
            <Options label="Colour" value={look.tint} onSelect={(tint: Tint) => setLook(l => ({ ...l, tint }))} options={[{ value: 'none', label: 'Full' }, { value: 'grey', label: 'Black & white' }, { value: 'soft', label: 'Tinted' }, { value: 'duo', label: 'Two-tone' }]} />
            <p className="field-hint look-note">Uses the colours of your signature. This happens on your own device; if you change the colours later, open the photo again here.</p>
          </>
        )}
        <p className="helper crop-note">Mail apps can only load pictures from a public address, so this will be stored with Cloudinary and anyone with its link can see it. You can delete it later from this browser.</p>
        {error && <p className="field-hint error" role="alert">{error}</p>}
        <div className="tool-actions">
          <button type="button" className="button primary compact" disabled={busy || cutting} onClick={send}><UploadIcon /> {busy ? 'Uploading…' : `Upload ${kind}`}</button>
          <button type="button" className="button outline compact" disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
        </div>
      </div>
    </dialog>
  )
}
