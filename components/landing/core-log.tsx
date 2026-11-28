'use client'

import Link from 'next/link'
import { useEffect, useRef, type ReactNode } from 'react'
import { ASSAYS, SOURCE_HOST, TIMEPOINTS, TRACKS, formatBytes, hourFacts } from '@/lib/assays'
import { Arrow } from './arrow'
import { CoreLayers, Swatch } from './strata'

const TITLES: Record<number, string> = {
  0: 'Baseline',
  3: 'Three hours in',
  6: 'Six hours in',
  9: 'Nine hours in',
  12: 'Twelve hours in',
  18: 'Eighteen hours in',
  24: 'One day',
  36: 'A day and a half',
  48: 'Two days',
  72: 'Three days',
  120: 'Five days',
  168: 'Seven days',
}

function note(i: number) {
  if (i === 0) return 'Cells before induction. Every later horizon is read against this one.'
  const gap = TIMEPOINTS[i].hours - TIMEPOINTS[i - 1].hours
  const since = `${gap} h after the previous sample.`
  return i === TIMEPOINTS.length - 1 ? `End of the series, ${since.toLowerCase()}` : since
}

const h2 = 'title-caps text-[clamp(2.6rem,4.6vw,4rem)]'
const body = 'mt-4 max-w-[32rem] text-ink-soft'

const NARRATION: Record<string, ReactNode> = {
  H000: (
    <>
      <h1 className="title-caps text-[clamp(3rem,5.2vw,4.6rem)]">Watch a B cell become a macrophage</h1>
      <p className="mt-6 max-w-[30rem] text-[1.2rem] leading-snug text-ink-soft">
        A seven-day time course of gene expression and chromatin in human BLaER1 cells, laid along the genome.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/browser" className="btn btn-solid">
          Open the genome browser <Arrow />
        </Link>
        <Link href="/datasets" className="btn btn-line">
          Browse datasets
        </Link>
      </div>
    </>
  ),
  H006: (
    <>
      <h2 className={h2}>One cell line, one week</h2>
      <p className={body}>
        BLaER1 is a human B-cell leukemia line that can be induced to become macrophage-like cells. Over 168 hours its
        identity changes, and the core on this page is that week, read from top to bottom.
      </p>
    </>
  ),
  H012: (
    <>
      <h2 className={h2}>Two readouts at every step</h2>
      <p className={body}>
        Each horizon pairs strand-specific RNA-seq with ChIP-seq for nine histone marks, in two replicates: 22 tracks at
        every time point. Each layer of the core is one of them.
      </p>
      <ul className="mt-5 grid max-w-[32rem] grid-cols-2 gap-x-6 gap-y-1.5 text-[0.95rem] sm:grid-cols-3">
        {ASSAYS.map((a) => (
          <li key={a.id} className="flex items-center gap-2">
            <Swatch assay={a} />
            <span>{a.label}</span>
          </li>
        ))}
      </ul>
    </>
  ),
  H024: (
    <>
      <h2 className={h2}>Dense early, sparse late</h2>
      <p className={body}>
        Sampling starts every 3 hours and ends every 48, and the core is drawn to match: the gap between horizons grows with
        the gap in time. Each card opens the genome browser at that hour.
      </p>
    </>
  ),
  H048: (
    <>
      <h2 className={h2}>Mapped to the human genome</h2>
      <p className={body}>
        Signal is aligned to GRCh38 and shown against GENCODE gene annotation: v24, the release used in the original
        paper, or v50, the current one. Files are read straight from the source by byte range, so nothing is copied.
      </p>
    </>
  ),
  H120: (
    <>
      <h2 className={h2}>Every file, by hour and assay</h2>
      <p className={body}>
        {TRACKS.length} bigWig files in one grid, with sizes and direct links to the originals.
      </p>
      <Link href="/datasets" className="btn btn-line mt-6">
        Browse datasets <Arrow />
      </Link>
    </>
  ),
  H168: (
    <>
      <h2 className={h2}>Read it at any hour</h2>
      <p className={body}>Pick time points and histone marks, then stack them over any locus.</p>
      <Link href="/browser" className="btn btn-solid mt-6">
        Open the genome browser <Arrow />
      </Link>
    </>
  ),
}

export function CoreLog() {
  const root = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const rows = Array.from(el.querySelectorAll<HTMLElement>('[data-stop]'))

    // Arm the reveal only for things below the fold; everything stays visible without JS.
    let io: IntersectionObserver | undefined
    if (!reduce) {
      io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) {
              ;(e.target as HTMLElement).dataset.in = 'true'
              io!.unobserve(e.target)
            }
          }),
        { rootMargin: '0px 0px -14% 0px' },
      )
      el.querySelectorAll<HTMLElement>('.reveal').forEach((n) => {
        if (n.getBoundingClientRect().top > innerHeight * 0.9) {
          n.dataset.armed = 'true'
          io!.observe(n)
        }
      })
    }

    let raf = 0
    const update = () => {
      raf = 0
      const y = innerHeight * 0.58
      let current = rows[0]?.dataset.hours ?? '0'
      for (const row of rows) {
        const r = row.getBoundingClientRect()
        const fill = reduce ? 1 : Math.min(1, Math.max(0, (y - r.top) / r.height))
        row.querySelector<HTMLElement>('.core')?.style.setProperty('--fill', String(fill))
        if (r.top <= y && r.bottom > y) current = row.dataset.hours ?? current
      }
      if (label.current) label.current.textContent = `${current} h`
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
      io?.disconnect()
    }
  }, [])

  return (
    <div ref={root} className="core-wrap">
      <div className="depth-cursor" aria-hidden="true">
        <span ref={label}>0 h</span>
      </div>

      {TIMEPOINTS.map((tp, i) => {
        const facts = hourFacts(tp.id)
        const nextGap = i < TIMEPOINTS.length - 1 ? TIMEPOINTS[i + 1].hours - tp.hours : 48
        const left = NARRATION[tp.id]
        return (
          <section
            key={tp.id}
            data-stop
            data-hours={tp.hours}
            className={`stop ${i === 0 ? 'stop-hero' : ''}`}
            style={{ ['--stop-h' as string]: `${(26 + 7 * Math.sqrt(nextGap)).toFixed(1)}vh` }}
            aria-label={`${tp.hours} hours`}
          >
            {left && (
              <div className="stop-left">
                <span className="leader" aria-hidden="true" />
                <div className="reveal">{left}</div>
              </div>
            )}
            <div className="stop-core" aria-hidden="true">
              <div className="core">
                <CoreLayers />
                <span className="horizon" />
                <span className="depth">{tp.hours} h</span>
              </div>
            </div>
            <div className="stop-right">
              <span className="leader" aria-hidden="true" />
              <article className="log-entry reveal">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="title-caps text-[2.1rem]">{TITLES[tp.hours]}</h2>
                  <span className="hour-mobile font-display text-3xl font-bold leading-none tracking-wide" aria-hidden="true">{tp.hours} h</span>
                </div>
                <p className="mt-2 text-ink-soft">{note(i)}</p>
                <p className="mt-4 text-[0.95rem]">
                  {formatBytes(facts.bytes)} of signal. RNA-seq runs {facts.runs.join(' and ')}.
                </p>
                <Link href={`/browser?tp=${tp.id}`} className="mt-4 inline-flex items-center gap-2 font-semibold">
                  Open at {tp.hours} h <Arrow className="!w-4" />
                </Link>
              </article>
            </div>
          </section>
        )
      })}

      <section className="stop" style={{ minHeight: '34vh' }} aria-label="End of core">
        <div className="stop-left">
          <p className="max-w-[28rem] text-[0.95rem] text-ink-soft">
            Signal files are hosted by the Centre for Genomic Regulation (CRG) at{' '}
            <a href={SOURCE_HOST}>{SOURCE_HOST.replace('https://', '')}</a>. This site is an independent viewer and does not
            host or alter them.
          </p>
        </div>
        <div className="stop-core" aria-hidden="true">
          <div className="core" style={{ bottom: 'auto', height: '3.5rem', borderBottom: '2px solid var(--ink)' }}>
            <span className="depth" style={{ top: 'auto', bottom: '-0.2em' }}>
              TD 168 h
            </span>
          </div>
        </div>
        <div className="stop-right" />
      </section>
    </div>
  )
}
