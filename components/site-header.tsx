'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/datasets', label: 'Datasets' },
  { href: '/browser', label: 'Genome browser' },
]

export function SiteHeader() {
  const pathname = usePathname()
  return (
    <header
      className="sticky top-0 z-40 flex items-center justify-between gap-4 border-b-2 border-ink bg-ground px-4 sm:px-6"
      style={{ height: 'var(--header-h)' }}
    >
      <Link href="/" className="font-display text-2xl font-extrabold uppercase leading-none tracking-wide no-underline">
        RNA maps
      </Link>
      <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
        {links.map((l) => {
          const active = pathname.startsWith(l.href)
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? 'page' : undefined}
              className={`font-display px-3 py-1 text-xl font-bold uppercase leading-none tracking-wide no-underline transition-colors ${
                active ? 'bg-ink text-ground' : 'hover:bg-ink/10'
              }`}
            >
              {l.label}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
