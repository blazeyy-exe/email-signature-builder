/** Who is logged in, and deleting the account with everything in it. */
import { connection } from 'next/server'
import { answer, loggedIn } from '@/lib/account/answer'
import { deleteUser, forget, keys, listItems, session, whoIs } from '@/lib/account/supabase'
import { destroy, keys as pictureKeys, mayDelete } from '@/lib/images/cloudinary'
import { no, readObject, sameSite, say } from '@/lib/server/request'

export async function GET() {
  await connection()
  if (!keys()) return say(200, { ready: false, user: null })
  return answer(async k => {
    const token = await session(k)
    const user = token && (await whoIs(k, token))
    if (token && !user) await forget()
    return say(200, { ready: true, user: user || null })
  })
}

export async function DELETE(req: Request) {
  if (!sameSite(req)) return no(403, 'An account can only be deleted from the studio.')
  const { email } = await readObject(req, 1000)
  return loggedIn(async (k, token) => {
    // Asked of Supabase: the wrong id here would delete someone else.
    const user = await whoIs(k, token)
    if (!user) { await forget(); return no(401, 'You are logged out. Log in again first.') }
    if (typeof email !== 'string' || email.trim().toLowerCase() !== user.email.toLowerCase()) return no(400, 'That is not the email of this account.')
    const pictures = (await listItems(k, token)).filter(i => i.kind === 'picture')
    const pk = pictureKeys()
    if (pictures.length && !pk) return no(503, 'Your pictures cannot be deleted right now, so nothing was deleted. Try again later.')
    try {
      for (let n = 0; n < pictures.length; n += 5) await Promise.all(pictures.slice(n, n + 5).map(p => mayDelete(pk!, p.id, p.data.token) && destroy(pk!, p.id)))
    } catch (e) {
      console.error('account:', e instanceof Error ? e.message : 'delete failed')
      return no(502, 'Some pictures could not be deleted, so your account is still here. Try again in a moment.')
    }
    await deleteUser(k, user.id)
    await forget()
    return say(200, { deleted: true })
  })
}
