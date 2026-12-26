import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Funnel_Display, Geist, Mr_Dafoe, Nanum_Pen_Script } from 'next/font/google'
import { SITE_NAME, SITE_URL } from '@/lib/site'
import './globals.css'
import './studio.css'

const display = Funnel_Display({ subsets: ['latin', 'latin-ext'], variable: '--font-funnel' })
const text = Geist({ subsets: ['latin', 'latin-ext'], variable: '--font-geist' })
/** Only for the name signed in the footer. */
const pen = Mr_Dafoe({ subsets: ['latin'], weight: '400', variable: '--font-pen', preload: false })
/** The handwriting on the custom signature page. */
const hand = Nanum_Pen_Script({ subsets: ['latin'], weight: '400', variable: '--font-hand', preload: false })

export const metadata: Metadata = {
  // Each page says the rest for itself, with pageMeta.
  metadataBase: SITE_URL,
  title: SITE_NAME,
  description: 'Create a polished, email-safe signature in minutes. Customize, preview, and copy.',
  generator: 'v0.app',
  icons: {
    icon: '/icon.svg',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#0b1030',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${pen.variable} ${hand.variable}`} data-scroll-behavior="smooth">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
