/** One's own personal page: what it shows, whether an address is free, putting it up and taking it down. */
import { loggedIn } from '@/lib/account/answer'
import { Refused, closePage, myPage, pageNameFree, savePage } from '@/lib/account/supabase'
import { allow } from '@/lib/images/limit'
import { nameProblem } from '@/lib/pages/name'
import { parsePage } from '@/lib/pages/page'
import { no, person, readObject, sameSite, say } from '@/lib/server/request'

const OTHER_SITE = 'A page can only be changed from the studio.'
const guarded = (work: Parameters<typeof loggedIn>[0]) => loggedIn(async (k, token) => {
  try { return await work(k, token) } catch (e) {
    if (e instanceof Refused && e.code === 'PGRST202') return no(503, 'Personal pages are not set up on this site yet.')
    if (e instanceof Refused && e.code === 'PT413') return no(413, 'This signature is too long for a page. Shorten the small print.')
    throw e
  }
})

/** With `?name=`, whether that address is free. Otherwise the page itself, or null. */
export async function GET(req: Request) {
  const name = new URL(req.url).searchParams.get('name')
  if (name === null) return guarded(async (k, token) => say(200, { page: await myPage(k, token) }))
  const problem = nameProblem(name)
  if (problem) return say(200, { free: false, problem })
  if (!allow(`page-name:${person(req)}`, 300)) return no(429, 'Too many tries. Try again in an hour.')
  return guarded(async (k, token) => ((await pageNameFree(k, token, name)) ? say(200, { free: true }) : say(200, { free: false, problem: 'Somebody already has that address.' })))
}

export async function PUT(req: Request) {
  if (!sameSite(req)) return no(403, OTHER_SITE)
  const { name, data, find } = await readObject(req, 90_000)
  const problem = typeof name === 'string' ? nameProblem(name) : 'Choose an address first.'
  if (problem) return no(400, problem)
  const page = parsePage(data)
  if (!page) return no(400, 'Add your name to the signature first.')
  if (!allow(`page:${person(req)}`, 60)) return no(429, 'Too many changes. Try again in an hour.')
  return guarded(async (k, token) => {
    const said = await savePage(k, token, name as string, page, find === true)
    if (said === 'saved') return say(200, { page: { name, data: page, find: find === true, live: true, blocked: false } })
    if (said === 'blocked') return no(403, 'This page was taken down because of our terms. Write to us if you think that is a mistake.')
    return no(409, said === 'many' ? 'You already have three addresses, which is the most one account can have. Use one of those.' : 'Somebody already has that address.')
  })
}

export async function DELETE(req: Request) {
  if (!sameSite(req)) return no(403, OTHER_SITE)
  return guarded(async (k, token) => { await closePage(k, token); return say(200, { closed: true }) })
}
