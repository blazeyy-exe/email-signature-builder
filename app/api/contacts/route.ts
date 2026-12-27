/** The contact list: whether it is open, and joining it. */
import { connection } from 'next/server'
import { tidyEmail } from '@/lib/account/email'
import { keys, takeTurn } from '@/lib/account/supabase'
import { join } from '@/lib/contacts/join'
import { post } from '@/lib/custom/mail'
import { no, person, readObject, sameSite, say } from '@/lib/server/request'

const HOUR = 3600, DAY = 86_400
const FAILED = 'That did not work, and nothing was sent. Try again in a moment.'

export async function GET() {
  await connection()
  return say(200, { ready: !!keys() && !!post() })
}

/** The answer is the same whether or not the address was on the list. */
export async function POST(req: Request) {
  if (!sameSite(req)) return no(403, 'You can only join from the studio.')
  const k = keys(), p = post()
  if (!k || !p) return no(503, 'The list is not open on this site yet.')
  const body = await readObject(req, 30_000), email = tidyEmail(body.email)
  if (body.agreed !== true) return no(400, 'Tick the box first, so we know you agree.')
  if (!email) return no(400, 'That email address is not complete.')
  try {
    if (!(await takeTurn(k, `list-from:${person(req)}`, 8, HOUR)) || !(await takeTurn(k, `list:${email}`, 3, DAY)) || !(await takeTurn(k, 'list-all:', 400, DAY))) return no(429, 'That was asked for a few times already. Check your inbox, or try again tomorrow.')
    await join(k, p, email, body.details, 'studio')
    return say(200, { sent: true })
  } catch (e) {
    console.error('contacts:', e instanceof Error ? e.message : 'failed')
    return no(502, FAILED)
  }
}
