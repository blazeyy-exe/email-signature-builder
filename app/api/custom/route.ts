/** Takes a request for a custom signature: saves it, tells the owner, and confirms it to whoever asked. */
import { keys, saveRequest, takeTurn } from '@/lib/account/supabase'
import { join } from '@/lib/contacts/join'
import { post, tellCustomer, tellOwner } from '@/lib/custom/mail'
import { checkRequest } from '@/lib/custom/request'
import { allow } from '@/lib/images/limit'
import { no, person, readObject, sameSite, say } from '@/lib/server/request'

const HOUR = 3600, DAY = 86_400
const FAILED = 'Your request could not be sent. Nothing you typed is lost, so try again in a moment.'
const failed = (what: string) => (e: unknown) => { console.error(`custom: ${what},`, e instanceof Error ? e.message : 'failed'); return false }

export async function POST(req: Request) {
  if (!sameSite(req)) return no(403, 'Requests can only be sent from the request page.')
  const k = keys(), p = post()
  if (!k || !p) return no(503, 'Requests are not open on this site yet.')
  const body = await readObject(req, 20_000)
  const { request: r, problems } = checkRequest(body)
  if (Object.keys(problems).length) return say(400, { error: 'Some answers need another look.', problems })
  // A field people cannot see, and a form sent faster than anyone can fill it in.
  if (body.fax || !(Number(body.took) > 2500)) return no(400, 'That looked automatic. Wait a few seconds and send it again.')
  if (typeof body.id !== 'string' || !/^[0-9a-f-]{36}$/.test(body.id)) return no(400, FAILED)

  // Counted in the database, or in memory while that is out of reach.
  const turn = (name: string, most: number, seconds: number) => takeTurn(k, name, most, seconds).catch(() => allow(name, most))
  const TOO_MANY = `That is a lot of requests. Try again later, or write to ${p.owner}.`
  if (!(await turn(`ask-from:${person(req)}`, 6, HOUR)) || !(await turn(`ask:${r.email}`, 4, DAY)) || !(await turn('ask-all:', 80, DAY))) return no(429, TOO_MANY)

  const ref = `SS-${body.id.replaceAll('-', '').slice(0, 6).toUpperCase()}`
  // Either one is enough for the request not to be lost.
  const [saved, told] = await Promise.all([
    saveRequest(k, body.id, ref, r).then(() => true, failed(`${ref} not saved`)),
    tellOwner(p, ref, r).then(() => true, failed(`${ref} not sent to the owner`)),
  ])
  if (!saved && !told) return no(502, FAILED)
  const confirmed = await tellCustomer(p, ref, r).then(() => true, failed(`${ref} not confirmed`))
  // The list is a separate yes. If it fails, the request itself is still in.
  if (body.list === true) await join(k, p, r.email, { name: r.name, role: r.role, company: r.company, website: r.website }, 'custom').catch(failed(`${ref} not added to the list`))
  return say(200, { ref, confirmed })
}
