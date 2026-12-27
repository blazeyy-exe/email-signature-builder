/** Where the link in our emails leads: to confirm an address, or to leave the list. Opening it changes nothing, as mail security opens links by itself. */
import { confirmContact, keys, leaveContacts } from '@/lib/account/supabase'
import { sameSite } from '@/lib/server/request'
import { SITE_NAME } from '@/lib/site'

const page = (status: number, title: string, words: string, more = '') => new Response(
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title} — ${SITE_NAME}</title><style>body{margin:0;min-height:90vh;display:grid;place-items:center;font:16px/1.6 system-ui,sans-serif;color:#0d1233}main{max-width:27rem;padding:24px}h1{font-size:26px;line-height:1.2;margin:0 0 8px}p{margin:0 0 20px;color:#565d7a}form{display:grid;gap:10px}button{font:600 16px system-ui,sans-serif;min-height:48px;border-radius:12px;border:1.5px solid #c9cfe2;background:#fff;color:#0d1233;cursor:pointer}button.main{background:#2850ff;border-color:#2850ff;color:#fff}button:focus-visible,a:focus-visible{outline:3px solid #0d1233;outline-offset:3px}a{color:#1f3fd0}</style><body><main><h1>${title}</h1><p>${words}</p>${more}</main></body></html>`,
  { status, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'same-origin', 'content-type': 'text/html; charset=utf-8' } })
const gone = () => page(404, 'This link does not work', 'It may be cut off. Open it from the email again.')
const isId = (v: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(v)
type Ctx = { params: Promise<{ id: string }> }

export async function GET(_: Request, { params }: Ctx) {
  if (!isId((await params).id)) return gone()
  return page(200, 'Your place on the list', 'Say yes to hear about new designs, tips and offers. Or leave, and everything we hold about you on this list is deleted.',
    '<form method="post"><button class="main" name="do" value="yes">Yes, keep me on the list</button><button name="do" value="leave">Take me off and delete my details</button></form>')
}

export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params, k = keys()
  if (!isId(id)) return gone()
  if (!k || !sameSite(req)) return page(403, 'That did not work', 'Open the link from the email again.')
  const what = (await req.formData().catch(() => null))?.get('do')
  try {
    if (what === 'leave') { await leaveContacts(k, id); return page(200, 'You are off the list', 'Your details on it have been deleted. We will not write to you again, unless you join again.') }
    if (what === 'yes') return (await confirmContact(k, id)) ? page(200, 'You are on the list', 'Thank you. Every email we send has a link to leave.', '<a href="/designs">Look at the designs</a>') : page(404, 'You are not on the list', 'You have left it, or the link is more than 30 days old. You can join again from the studio.')
  } catch (e) {
    console.error('contacts:', e instanceof Error ? e.message : 'failed')
    return page(503, 'That did not work just now', 'Nothing has changed. Try again in a few minutes.')
  }
  return gone()
}
