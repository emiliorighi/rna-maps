'use client'

import dynamic from 'next/dynamic'

// JBrowse touches window/workers at import time, so it must never render on the server.
const GenomeBrowser = dynamic(() => import('@/components/genome-browser'), {
  ssr: false,
  loading: () => <p className="p-6 text-ink-soft">Loading genome browser…</p>,
})

export default GenomeBrowser
