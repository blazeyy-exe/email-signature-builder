/** The site's public address, as in lib/site.ts, for the "Made with" link in signatures. */
const site = process.env.SITE_URL?.trim() || process.env.VERCEL_PROJECT_PRODUCTION_URL || ''

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: { NEXT_PUBLIC_HOME: site && !/^https?:\/\//.test(site) ? `https://${site}` : site },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
