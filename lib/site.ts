/** Where the site lives, and what each page says about itself to search engines and link previews. */
import type { Metadata } from 'next'

export const SITE_NAME = 'Signature Studio'

/** SITE_URL, or the project's address on Vercel. Used while building, so set it on the host before you deploy. */
function siteUrl(): URL {
  const set = process.env.SITE_URL?.trim() || process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (!set) return new URL('http://localhost:3000')
  return new URL(/^https?:\/\//.test(set) ? set : `https://${set}`)
}
export const SITE_URL = siteUrl()

/** Shown when a link to the site is shared. Named for each page: one that sets its own openGraph inherits no picture. */
const PICTURE = { url: '/share.png', width: 1200, height: 630, alt: 'Signature Studio: a better email signature, free. Three colourful example signatures.' }

export function pageMeta(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: SITE_NAME, url: path, title, description, images: [PICTURE] },
    twitter: { card: 'summary_large_image', title, description, images: [PICTURE] },
  }
}
