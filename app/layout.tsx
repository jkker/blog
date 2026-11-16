import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono, Lexend } from 'next/font/google'

import './globals.css'

import { themeBootScript } from '#/lib/theme'
import { description, name, siteUrl } from '#/site.config'

const enableVercelAnalytics = process.env.VERCEL === '1'
const defaultSocialMetadata = {
  title: name,
  description,
}

const lexend = Lexend({
  subsets: ['latin'],
  variable: '--font-lexend',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
  preload: false,
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: name,
    template: `%s | ${name}`,
  },
  description,
  alternates: {
    canonical: '/',
    types: {
      'application/rss+xml': '/feed.xml',
    },
  },
  icons: {
    icon: '/favicon.avif',
  },
  openGraph: {
    ...defaultSocialMetadata,
    type: 'website',
    siteName: name,
    url: siteUrl,
  },
  twitter: {
    ...defaultSocialMetadata,
    card: 'summary',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${lexend.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        {children}
        {enableVercelAnalytics && <Analytics />}
      </body>
    </html>
  )
}
