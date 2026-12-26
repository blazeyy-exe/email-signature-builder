/** The links whose clicks are counted for an account. */
import { randomBytes } from 'node:crypto'
import { loggedIn } from '@/lib/account/answer'
import { Refused, listLinks, saveLink } from '@/lib/account/supabase'
import { allow } from '@/lib/images/limit'
import { no, person, readObject, sameSite, say } from '@/lib/server/request'

const OTHER_SITE = 'Links can only be changed from the studio.'
const BAD = 'That web address cannot be counted.'

/** A full web address, and not one that is itself counted here, which could lead round in a circle. */
function target(req: Request, v: unknown) {
  if (typeof v !== 'string' || v.length > 2000) return null
  try {
    const u = new URL(v), own = [req.headers.get('host'), process.env.NEXT_PUBLIC_HOME && new URL(process.env.NEXT_PUBLIC_HOME).host]
    return /^https?:$/.test(u.protocol) && !u.username && !u.password && !(own.includes(u.host) && /^\/+go\//i.test(u.pathname)) ? v : null
  } catch { return null }
}
/** Says what is particular to links; the rest is answered as for the whole account. */
const guarded = (work: Parameters<typeof loggedIn>[0]) => loggedIn(async (k, token) => {
  try { return await work(k, token) } catch (e) {
    if (e instanceof Refused && e.code === 'PGRST202') return no(503, 'Click counts are not set up on this site yet.')
    if (e instanceof Refused && e.code === 'PT413') return no(413, 'This account already counts as many links as it can.')
    throw e
  }
})

export const GET = () => guarded(async (k, token) => say(200, { links: await listLinks(k, token) }))

export async function POST(req: Request) {
  if (!sameSite(req)) return no(403, OTHER_SITE)
  const url = target(req, (await readObject(req, 5000)).url)
  if (!url) return no(400, BAD)
  if (!allow(`link:${person(req)}`, 40)) return no(429, 'Too many new links. Try again in an hour.')
  return guarded(async (k, token) => {
    const id = randomBytes(9).toString('base64url')
    return (await saveLink(k, token, id, url, true)) ? say(200, { id }) : no(502, 'That did not work. Try again in a moment.')
  })
}

export async function PUT(req: Request) {
  if (!sameSite(req)) return no(403, OTHER_SITE)
  const { id, url: given } = await readObject(req, 5000), url = target(req, given)
  if (!url || typeof id !== 'string' || !/^[\w-]{10,24}$/.test(id)) return no(400, BAD)
  return guarded(async (k, token) => ((await saveLink(k, token, id, url, false)) ? say(200, { saved: true }) : no(404, 'This link is counted in another account. Turn counting off here to use the plain address.')))
}
