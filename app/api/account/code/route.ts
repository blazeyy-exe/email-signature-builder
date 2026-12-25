/** Emails a login code. The answer is the same whether or not the address has an account. */
import { answer, DOWN } from '@/lib/account/answer'
import { tidyEmail } from '@/lib/account/email'
import { forgetTurns, Refused, sendCode, takeTurn } from '@/lib/account/supabase'
import { no, person, readObject, sameSite, say } from '@/lib/server/request'

export async function POST(req: Request) {
  if (!sameSite(req)) return no(403, 'Codes can only be asked for from the studio.')
  const email = tidyEmail((await readObject(req, 1000)).email)
  if (!email) return no(400, 'That email address is not complete.')
  return answer(async k => {
    const ip = person(req)
    if (!(await takeTurn(k, `send-from:${ip}`, 20, 3600))) return no(429, 'Too many codes were asked for from here. Try again in an hour.')
    if (!(await takeTurn(k, `wait:${email}`, 1, 55))) return no(429, 'A code was just sent. Wait a minute before asking for another.')
    if (!(await takeTurn(k, `send:${email}`, 5, 3600))) return no(429, 'Several codes were already sent to this address. Try again in an hour.')
    try { await sendCode(k, email, ip) } catch (e) {
      if (!(e instanceof Refused)) throw e
      console.error('account: code not sent,', e.message)
      if (e.status === 429) return no(429, 'A code cannot be sent right now. Wait a few minutes and try again.')
      return e.code === 'validation_failed' || e.code === 'email_address_invalid' ? no(400, 'That email address does not work. Check it and try again.') : no(502, DOWN)
    }
    // A new code starts with a full set of tries.
    await forgetTurns(k, `try:${email}`)
    return say(200, { sent: true })
  })
}
