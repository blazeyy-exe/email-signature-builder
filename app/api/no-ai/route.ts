/** What an AI crawler gets in place of a page. See lib/ai-crawlers.mjs. */
const refuse = () => new Response('AI crawlers may not use this site. See /robots.txt and /terms.\n', { status: 403, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } })

export const dynamic = 'force-dynamic'
export { refuse as GET, refuse as POST, refuse as PUT, refuse as PATCH, refuse as DELETE }
