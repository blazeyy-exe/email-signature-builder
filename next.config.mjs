import { refuseAiCrawlers } from './lib/ai-crawlers.mjs'

/** The site's public address, as in lib/site.ts, for the "Made with" link in signatures. */
const site = process.env.SITE_URL?.trim() || process.env.VERCEL_PROJECT_PRODUCTION_URL || ''

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: { NEXT_PUBLIC_HOME: site && !/^https?:\/\//.test(site) ? `https://${site}` : site },
  typescript: {
    ignoreBuildErrors: true,
  },
  rewrites: async () => ({ beforeFiles: [refuseAiCrawlers], afterFiles: [], fallback: [] }),
  images: {
    unoptimized: true,
  },
}

export default nextConfig
