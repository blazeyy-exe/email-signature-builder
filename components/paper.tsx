'use client'
/** A page of plain text, such as the privacy page and the terms. */
import type { ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Brand, SiteNav } from '@/components/landing'
import { SiteFooter } from '@/components/landing-sections'

export function Paper({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  const router = useRouter()
  const start = () => router.push('/builder')
  return (
    <div className="landing">
      <SiteNav>
        <Brand onClick={() => router.push('/')} />
        <nav className="landing-links" aria-label="Page"><Link href="/">Home</Link><Link href="/designs">Designs</Link></nav>
        <button type="button" className="button light compact" onClick={start}>Open the studio</button>
      </SiteNav>
      <main>
        <div className="stage-blue">
          <section className="hero designs-hero"><div className="hero-copy"><h1>{title}</h1><p>{lead}</p></div></section>
        </div>
        <article className="privacy">{children}</article>
      </main>
      <SiteFooter onStart={start} />
    </div>
  )
}
