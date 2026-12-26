import type { MetadataRoute } from 'next'
import { AI_CRAWLERS, ROBOTS_ONLY } from '@/lib/ai-crawlers.mjs'
import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/api/', '/go/'] },
      { userAgent: [...AI_CRAWLERS, ...ROBOTS_ONLY], disallow: '/' },
    ],
    sitemap: new URL('/sitemap.xml', SITE_URL).href,
  }
}
