import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from 'next/font/google'
import { SiteHeader } from '@/components/site-header'
import './globals.css'

const display = Sofia_Sans_Extra_Condensed({
  subsets: ['latin'],
  weight: ['500', '700', '800'],
  variable: '--font-display-face',
})
const text = Sofia_Sans({ subsets: ['latin'], variable: '--font-text-face' })

export const metadata: Metadata = {
  title: { default: 'RNA maps', template: '%s · RNA maps' },
  description:
    'RNA-seq and histone ChIP-seq across 168 hours of BLaER1 transdifferentiation, in an interactive genome browser.',
}

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#e5ebe9' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        <SiteHeader />
        {children}
        {!!process.env.VERCEL && <Analytics />}
      </body>
    </html>
  )
}
