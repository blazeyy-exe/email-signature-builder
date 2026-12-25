/** What every address under /api checks and says. */
import 'server-only'

export const say = (status: number, body: object) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
export const no = (status: number, error: string) => say(status, { error })

/** Only this site's own pages may ask, not a form or script on another one. */
export function sameSite(req: Request) {
  const from = req.headers.get('sec-fetch-site')
  if (from && from !== 'same-origin') return false
  try { return new URL(req.headers.get('origin') ?? '').host === req.headers.get('host') } catch { return false }
}
export const person = (req: Request) => req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown'

/** The body, or null as soon as it grows past `most`, whatever length it claimed. */
export async function read(req: Request, most: number) {
  if (Number(req.headers.get('content-length') ?? 0) > most) return null
  const parts: Uint8Array[] = []
  let size = 0
  const reader = req.body?.getReader()
  while (reader) {
    const { done, value } = await reader.read()
    if (done) break
    if ((size += value.length) > most) { await reader.cancel(); return null }
    parts.push(value)
  }
  const all = new Uint8Array(size)
  let at = 0
  for (const p of parts) { all.set(p, at); at += p.length }
  return all
}
/** The body as an object. Anything else reads as empty. */
export async function readObject(req: Request, most: number): Promise<Record<string, unknown>> {
  try {
    const v = JSON.parse(new TextDecoder().decode((await read(req, most)) ?? undefined))
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
  } catch { return {} }
}
