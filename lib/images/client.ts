/** Uploading from the browser, and the list of what was uploaded from it. */
import { MAX_BYTES } from './check'
import { dropOriginal } from './originals'
import { paint, type Colours, type Look } from './photo-look'

export type PictureKind = 'photo' | 'logo'
export type UploadKind = PictureKind | 'banner'
/** `token` is what allows deleting it, so it stays in this browser, and in the account of someone logged in. It is in no backup. */
export interface Upload {
  kind: UploadKind; url: string; id: string; token: string
  /** Banners: what the published picture was drawn from, and how often it changed. */
  drawn?: string; rev?: number
}

const KEY = 'signature-studio-uploads'

export function readUploads(): Upload[] {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(all) ? all.filter(u => u && ['kind', 'url', 'id', 'token'].every(k => typeof u[k] === 'string') && /^https?:\/\//.test(u.url)) : []
  } catch { return [] }
}
/** Told to the page when the list changes, so every panel and the account keep up. */
export const UPLOADS_CHANGED = 'signature-studio-uploads-changed'
const keep = (all: Upload[]) => { localStorage.setItem(KEY, JSON.stringify(all)); window.dispatchEvent(new Event(UPLOADS_CHANGED)) }
/** Puts the account's list here. */
export const setUploads = (all: Upload[]) => { try { keep(all) } catch { /* no storage */ } }

async function ask(method: 'POST' | 'PUT' | 'DELETE', body: BodyInit, query = '', headers?: HeadersInit) {
  const res = await fetch(`/api/images${query}`, { method, body, headers }).catch(() => { throw new Error('No connection. Check your internet and try again.') })
  const answer = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(answer.error ?? 'That did not work. Try again in a moment.')
  return answer
}

let ready: Promise<boolean> | undefined
/** Whether this site has somewhere to put pictures. */
export const uploadsReady = () => (ready ??= fetch('/api/images').then(r => r.json()).then(a => a.ready === true).catch(() => { ready = undefined; return false }))

export async function upload(kind: UploadKind, picture: Blob, drawn?: string): Promise<Upload> {
  // Without a place for the delete key, the picture could never be taken back.
  try { keep(readUploads()) } catch { throw new Error('Browser storage is off or full, so the picture could not be deleted later. Free some space first.') }
  const { url, id, token } = await ask('POST', picture, kind === 'banner' ? '?kind=banner' : '')
  const added: Upload = { kind, url, id, token, ...(drawn !== undefined && { drawn, rev: 0 }) }
  keep([...readUploads(), added])
  return added
}
/** Puts a new picture at a banner's address. */
export async function replaceBanner(u: Upload, picture: Blob, drawn: string): Promise<Upload> {
  await ask('PUT', picture, '', { 'x-picture': u.id, 'x-token': u.token })
  const now = { ...u, drawn, rev: (u.rev ?? 0) + 1 }
  keep(readUploads().map(x => (x.id === u.id ? now : x)))
  return now
}
export async function deleteUpload(u: Upload) {
  await ask('DELETE', JSON.stringify({ id: u.id, token: u.token }))
  keep(readUploads().filter(x => x.id !== u.id))
  void dropOriginal(u.id)
}

/** Cropping as a point to centre on, in picture pixels, and how far to zoom in. */
export interface Crop { x: number; y: number; zoom: number }
const PHOTO = 400
const LOGO = 480

/** Keeps the square inside the picture. */
export function settle(c: Crop, w: number, h: number): Crop {
  const half = Math.min(w, h) / c.zoom / 2
  return { zoom: c.zoom, x: Math.min(Math.max(c.x, half), w - half), y: Math.min(Math.max(c.y, half), h - half) }
}
/** Draws what will be uploaded: a square for a photo, the whole picture for a logo. `cut` is the same photo without its background. */
export function drawPicture(canvas: HTMLCanvasElement, picture: ImageBitmap, kind: PictureKind, crop: Crop, style?: { look: Look; colours: Colours; cut: CanvasImageSource | null }) {
  const { width: w, height: h } = picture
  const scale = Math.min(1, LOGO / w, LOGO / h)
  canvas.width = kind === 'photo' ? PHOTO : Math.max(1, Math.round(w * scale))
  canvas.height = kind === 'photo' ? PHOTO : Math.max(1, Math.round(h * scale))
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.imageSmoothingQuality = 'high'
  const side = Math.min(w, h) / crop.zoom
  if (kind === 'photo') {
    const cut = style && style.look.back !== 'own' ? style.cut : null
    ctx.drawImage(cut ?? picture, crop.x - side / 2, crop.y - side / 2, side, side, 0, 0, PHOTO, PHOTO)
    if (style) paint(ctx, PHOTO, style.look, style.colours, !!cut)
  }
  else ctx.drawImage(picture, 0, 0, canvas.width, canvas.height)
}
/** A fresh file made from the pixels alone, so nothing hidden in the original (place, camera, time) comes along. */
export async function toFile(canvas: HTMLCanvasElement, kind: PictureKind): Promise<Blob> {
  const make = (type: string) => new Promise<Blob | null>(done => canvas.toBlob(done, type, 0.88))
  const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
  let clear = false
  for (let i = 3; i < data.length && !clear; i += 4) clear = data[i] < 250
  let file = await make(clear || kind === 'logo' ? 'image/png' : 'image/jpeg')
  if (file && file.size > MAX_BYTES && !clear) file = await make('image/jpeg')
  if (!file || file.size > MAX_BYTES) throw new Error('That picture could not be made small enough. Try another one.')
  return file
}
