/** The emails a request sends, one to the owner and one to whoever asked, and the one that confirms a place on the contact list. Sent through Resend. */
import 'server-only'
import { createHash } from 'node:crypto'
import { tidyEmail } from '@/lib/account/email'
import { SITE_NAME } from '@/lib/site'
import { packageOf, priceOf, ROUNDS, type CustomRequest } from './request'

export interface Post { key: string; from: string; owner: string }
export function post(): Post | null {
  const key = process.env.RESEND_API_KEY?.trim(), from = process.env.MAIL_FROM?.trim(), owner = tidyEmail(process.env.CONTACT_EMAIL)
  return key && from?.includes('@') && owner ? { key, from, owner } : null
}

interface Letter { to: string; replyTo: string; subject: string; text: string }
async function send(p: Post, l: Letter) {
  const body = JSON.stringify({ from: p.from, to: [l.to], reply_to: l.replyTo, subject: l.subject, text: l.text })
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(10_000), body,
    // The same letter sent twice, as when someone presses the button again, arrives once.
    headers: { authorization: `Bearer ${p.key}`, 'content-type': 'application/json', 'idempotency-key': createHash('sha256').update(body).digest('hex') },
  })
  if (!res.ok) throw new Error(`Resend ${res.status} ${(await res.text().catch(() => '')).slice(0, 200)}`)
}

/** Everything that was filled in, with a reply to start from. Answering it writes to the customer. */
export function tellOwner(p: Post, ref: string, r: CustomRequest) {
  const what = packageOf(r.package)!, price = priceOf(r.package, r.people), now = what.half ? Math.ceil(price / 2) : price
  const rows: [string, string | number][] = [
    ['Package', `${what.name}, $${price}`], ['People', r.package === 'team' ? r.people : ''],
    ['Name', r.name], ['Role', r.role], ['Email', r.email], ['Company', r.company], ['Website', r.website],
    ['Email app', r.app], ['Needed by', r.by], ['It should feel', r.mood], ['Colour', r.colour], ['Designs they like', r.designs], ['Logo and photos', r.files],
  ]
  const text = `${rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n')}

What they would like:
${r.wish || '(nothing written)'}

----------------------------------------
A reply to start from. Press Reply, paste this in and fill in the [brackets].

Hi ${r.name},

Thank you for your request. I would be glad to do this.

Price: $${price} (${what.name}${r.package === 'team' ? `, ${r.people} people` : ''})
Ready by: [date]
Included: ${ROUNDS} rounds of changes

To start, please pay $${now}${what.half ? ` now. The other $${price - now} is due once you approve the preview` : ''}: [payment link]

If you have not sent your logo and photos yet, attach them to your reply.

Reference: ${ref}`
  return send(p, { to: p.owner, replyTo: r.email, subject: `Request ${ref}: ${what.name}, ${r.name}`, text })
}

/** Holds nothing that was typed into the form, as anyone can fill in someone else's address. */
export function tellCustomer(p: Post, ref: string, r: CustomRequest) {
  const what = packageOf(r.package)!
  const text = `Hello,

Thank you for asking for a custom email signature. Your request has arrived.

Package: ${what.name}
Reference: ${ref}

What happens next: I read your request and reply within one working day with a price and a delivery date. You pay nothing until you have agreed to them.

If you have a logo or photos to use, reply to this email and attach them. The largest version you have is best.

If you did not ask for this, someone may have filled in your address by mistake. You can ignore this email.

${SITE_NAME}`
  return send(p, { to: r.email, replyTo: p.owner, subject: `Your signature request (${ref})`, text })
}

/** Holds nothing that was typed in either, for the same reason. */
export function askToConfirm(p: Post, email: string, link: string) {
  const text = `Hello,

Someone, hopefully you, asked us to keep this address on the ${SITE_NAME} list, for new designs, tips and offers.

To say yes, open this page and press the button:
${link}

On the same page you can leave the list and have your details deleted, now or later. Keep this email if you want to do that some day.

If you did not ask for this, do nothing. We will not write again, and what was filled in is deleted.

${SITE_NAME}`
  return send(p, { to: email, replyTo: p.owner, subject: `Is this your address? Confirm your place on the list`, text })
}
