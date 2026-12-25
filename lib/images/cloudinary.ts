/**
 * Talks to Cloudinary. Server only: it reads the secret key, which must never
 * be sent to a browser or given a NEXT_PUBLIC_ name.
 */
import 'server-only'
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

/** The site's own public address; see next.config.mjs. */
const HOME = process.env.NEXT_PUBLIC_HOME || ''
const FOLDER = 'signature-studio'
/** Uploads stop here, well before Cloudinary would switch the account off and every picture with it. */
const STOP_AT_PERCENT = 80
const USAGE_FOR_MS = 10 * 60_000

interface Keys { cloud: string; key: string; secret: string }
export function keys(): Keys | null {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME?.trim(), key = process.env.CLOUDINARY_API_KEY?.trim(), secret = process.env.CLOUDINARY_API_SECRET?.trim()
  return cloud && /^[\w-]+$/.test(cloud) && key && secret ? { cloud, key, secret } : null
}

async function call(k: Keys, action: 'upload' | 'destroy', params: Record<string, string>, file?: Blob) {
  const signed: Record<string, string> = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) }
  const text = Object.keys(signed).sort().map(n => `${n}=${signed[n]}`).join('&')
  const form = new FormData()
  for (const [n, v] of Object.entries(signed)) form.set(n, v)
  form.set('api_key', k.key)
  form.set('signature', createHash('sha1').update(text + k.secret).digest('hex'))
  if (file) form.set('file', file, 'picture')
  const res = await fetch(`https://api.cloudinary.com/v1_1/${k.cloud}/image/${action}`, { method: 'POST', body: form, signal: AbortSignal.timeout(25_000), cache: 'no-store' })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`Cloudinary ${action} ${res.status}: ${String(body?.error?.message ?? '').slice(0, 200)}`)
  return body as Record<string, unknown>
}

/** Proof that whoever asks to delete a picture is who uploaded it. Nothing has to be stored for it. */
const tokenFor = (k: Keys, id: string) => createHmac('sha256', k.secret).update(`delete:${id}`).digest('base64url')

export async function store(k: Keys, bytes: Uint8Array<ArrayBuffer>, type: string, banner = false) {
  // The name is random, so it says nothing about the person and cannot be guessed.
  const id = `${FOLDER}/${banner ? 'b-' : ''}${randomBytes(16).toString('hex')}`
  const saved = await call(k, 'upload', { public_id: id, allowed_formats: 'jpg,png', overwrite: 'false', transformation: banner ? BANNER_SIZE : 'c_limit,fl_force_strip,h_600,w_600' }, new Blob([bytes], { type }))
  const url = String(saved.secure_url ?? '')
  if (!url.startsWith(`https://res.cloudinary.com/${k.cloud}/`)) throw new Error('Cloudinary upload: no address came back')
  return { url: banner ? addressOf(k, id) : url, id, token: tokenFor(k, id) }
}

const BANNER_SIZE = 'c_limit,fl_force_strip,h_600,w_1200'
const pictureAt = (k: Keys, id: string) => `https://res.cloudinary.com/${k.cloud}/image/upload/${id}.jpg`
/**
 * The address a banner keeps for good. Where this site has a public address it
 * goes through /banner, which tells mail apps to look again after a few
 * minutes; Cloudinary itself tells them to keep a copy for a month.
 */
const addressOf = (k: Keys, id: string) => (HOME ? `${HOME}/banner/${id.split('/b-')[1]}.jpg` : pictureAt(k, id))

/** Puts a new picture at the same address. */
export async function replace(k: Keys, id: string, bytes: Uint8Array<ArrayBuffer>, type: string) {
  await call(k, 'upload', { public_id: id, allowed_formats: 'jpg,png', overwrite: 'true', invalidate: 'true', transformation: BANNER_SIZE }, new Blob([bytes], { type }))
}

/** A banner's picture as it is now, or null when there is none. */
export async function bannerNow(k: Keys, name: string) {
  const res = await fetch(pictureAt(k, `${FOLDER}/b-${name}`), { signal: AbortSignal.timeout(10_000), cache: 'no-store' })
  if (res.status === 404) return null
  if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) throw new Error(`Cloudinary banner ${res.status}`)
  return res.arrayBuffer()
}

export function mayDelete(k: Keys, id: unknown, token: unknown): id is string {
  if (typeof id !== 'string' || typeof token !== 'string' || !new RegExp(`^${FOLDER}/(b-)?[0-9a-f]{32}$`).test(id)) return false
  const a = Buffer.from(tokenFor(k, id)), b = Buffer.from(token)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** Only a banner can be changed in place; a photo has a fresh address each time. */
export const mayReplace = (k: Keys, id: unknown, token: unknown): id is string => mayDelete(k, id, token) && id.startsWith(`${FOLDER}/b-`)

/** Also clears the copies held for fast delivery. */
export async function destroy(k: Keys, id: string) {
  const { result } = await call(k, 'destroy', { public_id: id, invalidate: 'true' })
  if (result !== 'ok' && result !== 'not found') throw new Error(`Cloudinary destroy: ${String(result)}`)
}

let usage = { at: 0, full: false }
/** Whether the free allowance is nearly gone. If it cannot be read, uploads go on. */
export async function nearlyFull(k: Keys) {
  if (Date.now() - usage.at < USAGE_FOR_MS) return usage.full
  let full = usage.full
  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${k.cloud}/usage`, { headers: { authorization: `Basic ${Buffer.from(`${k.key}:${k.secret}`).toString('base64')}` }, signal: AbortSignal.timeout(6_000), cache: 'no-store' })
    if (res.ok) full = Number((await res.json())?.credits?.used_percent) >= STOP_AT_PERCENT
  } catch { /* keep the last answer */ }
  usage = { at: Date.now(), full }
  return full
}
