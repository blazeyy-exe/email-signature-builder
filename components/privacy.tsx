'use client'
/** What the site keeps about people, in plain words. Keep it true: change it whenever that changes. */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Brand, SiteNav } from '@/components/landing'
import { SiteFooter } from '@/components/landing-sections'

export function Privacy({ contact }: { contact?: string }) {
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
          <section className="hero designs-hero"><div className="hero-copy"><h1>What we keep, and where.</h1><p>The short version: nothing, unless you upload a picture or log in.</p></div></section>
        </div>
        <article className="privacy">
          <h2>Without an account</h2>
          <p>Everything you type stays in your browser, on your device. It is not sent to us. Clearing your browser&rsquo;s storage deletes it.</p>
          <h2>If you upload a picture or banner</h2>
          <p>Mail apps can only show pictures from a public address, so photos, logos and banners you upload are stored with <b>Cloudinary</b>. Anyone who has a picture&rsquo;s address can see it. The address is random and hard to guess, and the place, camera and time hidden in a photo are removed first.</p>
          <p>Cutting out a background happens on your own device. The uncropped photo is never sent.</p>
          <p>A picture stays until you delete it in the studio. It then also disappears from emails you have sent, though some mail apps keep a copy.</p>
          <h2>If you log in</h2>
          <p>These are stored with <b>Supabase</b> until you delete them:</p>
          <ul>
            <li>your email address, and when you last logged in;</li>
            <li>your signatures, with everything written in them, such as your name, role, phone number and links;</li>
            <li>the list of pictures you uploaded, with the keys that let you change or delete them.</li>
          </ul>
          <p>We send you login codes by email through an email-sending service. We use your address for nothing else. To stop people guessing codes, we count tries for a short time under a scrambled version of the email and network address.</p>
          <h2>Cookies and visits</h2>
          <p>Two cookies keep you logged in, and are only set when you log in. There are no advertising cookies. Visits are counted with Vercel Web Analytics, which does not use cookies.</p>
          <h2>Deleting your account</h2>
          <p>In the studio, open the round button with your initial and choose Delete account. Your account, saved signatures and uploaded pictures are deleted at once. The services above may keep backups for a limited time.</p>
          {contact && <><h2>Questions</h2><p>To ask about your details, or to have them corrected or deleted, write to <a href={`mailto:${contact}`}>{contact}</a>.</p></>}
        </article>
      </main>
      <SiteFooter onStart={start} />
    </div>
  )
}
