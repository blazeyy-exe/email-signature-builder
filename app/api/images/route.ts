/** Takes a photo, logo or banner from the studio, stores it, puts a new banner in place of an old one, and deletes it again when asked by whoever uploaded it. */
import { connection } from 'next/server'
import { MAX_BYTES, inspect } from '@/lib/images/check'
import { destroy, keys, mayDelete, mayReplace, nearlyFull, replace, store } from '@/lib/images/cloudinary'
import { allow } from '@/lib/images/limit'
import { no, person, read, sameSite, say } from '@/lib/server/request'

const PER_PERSON = 12
const PER_SERVER = 300

const NOT_SET_UP = 'Uploading is not set up on this site yet.'

export async function GET() {
  await connection()
  return say(200, { ready: !!keys() })
}

export const POST = (req: Request) => take(req)
/** The id and its proof come in headers, as the body is the picture. */
export const PUT = (req: Request) => take(req, { id: req.headers.get('x-picture'), token: req.headers.get('x-token') })

async function take(req: Request, old?: { id: string | null; token: string | null }) {
  if (!sameSite(req)) return no(403, 'Pictures can only be uploaded from the studio.')
  const k = keys()
  if (!k) return no(503, NOT_SET_UP)
  if (old && !mayReplace(k, old.id, old.token)) return no(403, 'This banner was not made from here.')
  if (!allow(`up:${person(req)}`, PER_PERSON) || !allow('up', PER_SERVER)) return no(429, 'That is a lot of uploads. Try again in an hour.')
  const bytes = await read(req, MAX_BYTES)
  if (!bytes) return no(413, 'That picture is too large.')
  const picture = inspect(bytes)
  if (!picture) return no(415, 'That file is not a picture we can use. Try a JPG or PNG.')
  if (await nearlyFull(k)) return no(503, 'Uploads are full for this month. You can still paste a web address.')
  try {
    if (old) { await replace(k, old.id!, bytes, picture.type); return say(200, { replaced: true }) }
    return say(201, await store(k, bytes, picture.type, new URL(req.url).searchParams.get('kind') === 'banner'))
  } catch (e) {
    console.error(e instanceof Error ? e.message : 'upload failed')
    return no(502, 'The picture could not be stored. Try again in a moment.')
  }
}

export async function DELETE(req: Request) {
  if (!sameSite(req)) return no(403, 'Pictures can only be deleted from the studio.')
  const k = keys()
  if (!k) return no(503, NOT_SET_UP)
  if (!allow(`del:${person(req)}`, 60)) return no(429, 'Too many requests. Try again in an hour.')
  const bytes = await read(req, 2000)
  let asked: { id?: unknown; token?: unknown } | null = null
  try { asked = JSON.parse(new TextDecoder().decode(bytes ?? undefined)) } catch { /* refused below */ }
  const id = asked?.id
  if (!mayDelete(k, id, asked?.token)) return no(403, 'This picture was not uploaded from here.')
  try {
    await destroy(k, id)
    return say(200, { deleted: true })
  } catch (e) {
    console.error(e instanceof Error ? e.message : 'delete failed')
    return no(502, 'The picture could not be deleted. Try again in a moment.')
  }
}
