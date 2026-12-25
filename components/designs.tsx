'use client'
/** Every design on one page, drawn with the visitor's name. Picking one opens it in the studio. */
import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { DesignGallery } from '@/components/editor/design-gallery'
import { Brand, SiteNav, withName } from '@/components/landing'
import { PenLine, SiteFooter, Words } from '@/components/landing-sections'
import { newDoc } from '@/lib/signature/doc'
import { TEMPLATES } from '@/lib/signature/registry'
import { keepName, keptName, startWith } from '@/lib/signature/store'

export function Designs() {
  const router = useRouter()
  const [name, setName] = useState('')
  // Typed on the home page, or here before a reload.
  useEffect(() => { setName((document.getElementById('your-name') as HTMLInputElement | null)?.value || keptName()) }, [])
  const [blank] = useState(() => newDoc())
  const typed = useDeferredValue(name)
  const doc = useMemo(() => withName(blank, typed), [blank, typed])
  const start = (template?: string) => { startWith(name, template); router.push('/builder') }

  return (
    <div className="landing">
      <SiteNav>
        <Brand onClick={() => router.push('/')} />
        <nav className="landing-links" aria-label="Page">
          <Link href="/">Home</Link>
          <Link href="/#install">How to add it</Link>
        </nav>
        <button type="button" className="button light compact" onClick={() => start()}>Open the studio</button>
      </SiteNav>
      <main>
        <div className="stage-blue">
          <PenLine />
          <section className="hero designs-hero">
            <div className="hero-copy">
              <h1><Words text={`All ${TEMPLATES.length} designs.`} /> <span className="turn"><Words text="Find yours." from={3} /></span></h1>
              <p>Pick one to open it in the studio. You can change it later and keep what you wrote.</p>
            </div>
            <label className="designs-name">
              <span>See them with your name</span>
              <input id="your-name" value={name} maxLength={80} placeholder="Your name" autoComplete="name" onChange={e => { setName(e.target.value); keepName(e.target.value) }} />
            </label>
          </section>
        </div>
        <section className="wall all" aria-label="All designs">
          <div className="wall-grid"><DesignGallery doc={doc} onPick={start} wrap={330} max={0.95} /></div>
        </section>
      </main>
      <SiteFooter onStart={() => start()} />
    </div>
  )
}
