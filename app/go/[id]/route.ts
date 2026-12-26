/** Counts a click and sends the reader on. Nothing about the reader is kept. */
import { keys, openLink } from '@/lib/account/supabase'

const HEADERS = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer' }
/** Where links led lately, so a click still arrives while the database is out of reach. */
const known = new Map<string, string>()
/** Programs that say they are programs, and pages loaded ahead of a click. */
const notAPerson = (req: Request) => /bot|crawl|spider|slurp|preview|scanner|monitor|curl|wget|python/i.test(req.headers.get('user-agent') ?? '') || /prefetch|preview/i.test(`${req.headers.get('sec-purpose')} ${req.headers.get('purpose')}`)

const page = (status: number, title: string, words: string) => new Response(
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><body style="margin:0;min-height:90vh;display:grid;place-items:center;font:16px/1.6 system-ui,sans-serif;color:#0d1233"><main style="max-width:26rem;padding:24px"><h1 style="font-size:24px;line-height:1.25;margin:0 0 8px">${title}</h1><p style="margin:0;color:#5f6684">${words}</p></main></body></html>`,
  { status, headers: { ...HEADERS, 'content-type': 'text/html; charset=utf-8' } })

async function go(req: Request, params: Promise<{ id: string }>, count: boolean) {
  const { id } = await params, k = keys()
  const gone = () => page(404, 'This link no longer works', 'Reply to the email it came in and ask for a new one.')
  if (!k || !/^[\w-]{10,24}$/.test(id)) return gone()
  let url: string | null | undefined
  try {
    url = await openLink(k, id, count && !notAPerson(req))
    known.delete(id)
    if (url) known.set(id, url)
    if (known.size > 2000) known.delete(known.keys().next().value!)
  } catch (e) {
    console.error('link:', e instanceof Error ? e.message : 'failed')
    url = known.get(id)
    if (!url) return page(503, 'This link is not working right now', 'Try again in a few minutes.')
  }
  return url && /^https?:\/\//i.test(url) ? new Response(null, { status: 302, headers: { ...HEADERS, location: new URL(url).href } }) : gone()
}
export const GET = (req: Request, { params }: { params: Promise<{ id: string }> }) => go(req, params, true)
/** Mail security often looks at a link this way first. It is not a click. */
export const HEAD = (req: Request, { params }: { params: Promise<{ id: string }> }) => go(req, params, false)
