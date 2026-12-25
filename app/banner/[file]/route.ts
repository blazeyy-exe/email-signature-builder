/** Serves a banner at an address that never changes, and asks mail apps not to keep it for long. */
import { bannerNow, keys } from '@/lib/images/cloudinary'

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const name = /^([0-9a-f]{32})\.jpg$/.exec((await params).file)?.[1]
  const k = keys()
  if (!name || !k) return new Response(null, { status: 404 })
  try {
    const picture = await bannerNow(k, name)
    if (!picture) return new Response(null, { status: 404, headers: { 'cache-control': 'public, max-age=60' } })
    return new Response(picture, { headers: { 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'cache-control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=600' } })
  } catch (e) {
    console.error(e instanceof Error ? e.message : 'banner failed')
    return new Response(null, { status: 502, headers: { 'cache-control': 'no-store' } })
  }
}
