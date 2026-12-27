/** Somebody's personal page. Their signature, ways to reach them, and a QR code that leads back here. */
import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { connection } from 'next/server'
import { PersonPage } from '@/components/page/person-page'
import { loadPage } from '@/lib/pages/load'
import { nameOf } from '@/lib/pages/page'
import { sectionOf } from '@/lib/signature/doc'
import { webUrl } from '@/lib/signature/render'
import { SITE_NAME, SITE_URL } from '@/lib/site'
import './page.css'

type Props = { params: Promise<{ name: string }> }

async function find(params: Props['params']) {
  await connection()
  const { name } = await params, small = name.toLowerCase()
  const found = await loadPage(small)
  if (found === 'none') notFound()
  // An older address, or one typed in capitals.
  if (found !== 'down' && found.name !== name) redirect(`/${found.name}`)
  return found
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await find(params)
  if (found === 'down') return { title: SITE_NAME, robots: { index: false } }
  const { doc } = found.page, who = sectionOf(doc, 'identity')!.content, name = nameOf(doc)
  const work = [who.title.trim(), who.organization.trim()].filter(Boolean).join(', ')
  const title = work ? `${name} — ${work}` : name, description = `Contact details for ${name}. Save them to your phone in one tap.`
  const photo = webUrl(doc.photo.url), images = [photo.startsWith('https://') ? { url: photo, alt: name } : { url: '/share.png', width: 1200, height: 630 }]
  return {
    title, description,
    alternates: { canonical: `/${found.name}` },
    robots: found.find ? { index: true, follow: false } : { index: false, follow: false },
    openGraph: { type: 'profile', siteName: SITE_NAME, url: `/${found.name}`, title, description, images },
    twitter: { card: 'summary', title, description, images },
  }
}

export default async function Page({ params }: Props) {
  const found = await find(params)
  if (found === 'down') return <main className="no-page"><h1>This page cannot be reached right now.</h1><p>Try again in a few minutes.</p></main>
  const contact = process.env.CONTACT_EMAIL?.trim()
  return <PersonPage doc={found.page.doc} url={new URL(`/${found.name}`, SITE_URL).href} name={found.name} contact={contact?.includes('@') ? contact : undefined} />
}
