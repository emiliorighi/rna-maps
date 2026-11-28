import type { Metadata } from 'next'
import { Suspense } from 'react'
import { BrowserApp } from '@/components/browser/browser-app'

export const metadata: Metadata = {
  title: 'Genome browser',
  description: 'Stack RNA-seq and histone ChIP-seq from any time point over any locus (GRCh38).',
}

export default function BrowserPage() {
  return (
    <main>
      <Suspense fallback={<p className="p-6 text-ink-soft">Loading…</p>}>
        <BrowserApp />
      </Suspense>
    </main>
  )
}
