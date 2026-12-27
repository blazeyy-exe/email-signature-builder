/** The contact card behind "Save contact". Phones open it straight in their address book. */
import { loadPage } from '@/lib/pages/load'
import { sectionOf, vcard } from '@/lib/signature/doc'
import { linkUrl } from '@/lib/signature/render'
import { SITE_URL } from '@/lib/site'

const HEADERS = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' }
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const found = await loadPage((await params).name.toLowerCase())
  if (typeof found === 'string') return new Response(found === 'none' ? 'There is no such page.' : 'Try again in a few minutes.', { status: found === 'none' ? 404 : 503, headers: { ...HEADERS, 'content-type': 'text/plain; charset=utf-8' } })
  const { doc } = found.page
  const links = (sectionOf(doc, 'links')?.content.items ?? []).map(linkUrl).filter(Boolean)
  const card = vcard(doc, [...links, new URL(`/${found.name}`, SITE_URL).href].map(url => `URL:${url}`))
  return new Response(`${card}\r\n`, { headers: { ...HEADERS, 'content-type': 'text/vcard; charset=utf-8', 'content-disposition': `inline; filename="${found.name}.vcf"` } })
}
