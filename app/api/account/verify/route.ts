/** Checks a login code. A code works once; five wrong tries lock it until a new one is sent. */
import { answer } from '@/lib/account/answer'
import { tidyEmail } from '@/lib/account/email'
import { checkCode, Refused, takeTurn } from '@/lib/account/supabase'
import { no, person, readObject, sameSite, say } from '@/lib/server/request'

export async function POST(req: Request) {
  if (!sameSite(req)) return no(403, 'You can only log in from the studio.')
  const body = await readObject(req, 1000)
  const email = tidyEmail(body.email), code = typeof body.code === 'string' ? body.code.replace(/\s/g, '') : ''
  if (!email || !/^\d{6,10}$/.test(code)) return no(400, 'Type the code from the email, numbers only.')
  return answer(async k => {
    const ip = person(req)
    // Counted before the code is looked at, so tries sent all at once are counted too.
    if (!(await takeTurn(k, `try-from:${ip}`, 40, 3600))) return no(429, 'Too many tries from here. Try again in an hour.')
    if (!(await takeTurn(k, `try:${email}`, 5, 3600))) return no(429, 'Too many wrong tries. Ask for a new code.')
    try { return say(200, { user: await checkCode(k, email, code, ip) }) } catch (e) {
      if (e instanceof Refused && e.status !== 429) return no(400, 'That code is wrong or has run out. Check it, or ask for a new one.')
      throw e
    }
  })
}
