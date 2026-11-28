'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import GenomeBrowser from '@/components/genome-browser-loader'
import { ASSAYS, TIMEPOINTS } from '@/lib/assays'
import { GENCODE_RELEASES, signalTrackId } from '@/lib/jbrowse-config'
import { Filters, type FilterState } from './filters'

const MAX_SIGNAL_TRACKS = 40
const TP_IDS = TIMEPOINTS.map((t) => t.id as string)
const ASSAY_IDS = ASSAYS.map((a) => a.id as string)

const csv = (v: string | null) => (v ? v.split(',').filter(Boolean) : null)

function fromParams(p: URLSearchParams): FilterState {
  const tps = csv(p.get('tp'))?.filter((t) => TP_IDS.includes(t))
  const assays = csv(p.get('assay'))?.filter((a) => ASSAY_IDS.includes(a))
  const reps = csv(p.get('rep'))?.map(Number).filter((r) => r === 1 || r === 2)
  const genes = csv(p.get('genes'))?.map(Number).filter((g) => (GENCODE_RELEASES as readonly number[]).includes(g))
  return {
    tps: tps?.length ? tps : ['H000', 'H168'],
    assays: assays?.length ? assays : ['RNAseq_plus', 'RNAseq_minus', 'H3K27ac', 'H3K27me3'],
    reps: reps?.length ? reps : [1],
    genes: genes?.length ? genes : [24],
  }
}

export function BrowserApp() {
  const params = useSearchParams()
  const [state, setState] = useState<FilterState>(() => fromParams(new URLSearchParams(params.toString())))
  const [goto, setGoto] = useState<{ loc: string; n: number } | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)

  // Keep the URL shareable without triggering navigation.
  useEffect(() => {
    const q = new URLSearchParams({
      tp: state.tps.join(','),
      assay: state.assays.join(','),
      rep: state.reps.join(','),
      genes: state.genes.join(','),
    })
    history.replaceState(null, '', `?${q}`)
  }, [state])

  const { trackIds, total, capped } = useMemo(() => {
    const signal: string[] = []
    for (const a of ASSAYS) {
      if (!state.assays.includes(a.id)) continue
      for (const t of TIMEPOINTS) {
        if (!state.tps.includes(t.id)) continue
        for (const r of [1, 2]) if (state.reps.includes(r)) signal.push(signalTrackId(a.id, t.id, r))
      }
    }
    const shown = signal.slice(0, MAX_SIGNAL_TRACKS)
    const genes = GENCODE_RELEASES.filter((v) => state.genes.includes(v)).map((v) => `gencode-v${v}`)
    return { trackIds: [...genes, ...shown], total: shown.length, capped: signal.length > MAX_SIGNAL_TRACKS }
  }, [state])

  return (
    <div className="flex flex-col md:grid md:grid-cols-[20rem_minmax(0,1fr)]" style={{ height: 'calc(100svh - var(--header-h))' }}>
      <button
        className="flex items-center justify-between border-b-2 border-ink bg-sheet px-4 py-2.5 font-display text-xl font-bold uppercase tracking-wide md:hidden"
        aria-expanded={filtersOpen}
        aria-controls="filters"
        onClick={() => setFiltersOpen((o) => !o)}
      >
        Filters <span className="text-base font-semibold normal-case tracking-normal text-ink-soft">{total} tracks</span>
      </button>
      <aside
        id="filters"
        aria-label="Filters"
        className={`min-h-0 border-ink bg-sheet md:block md:border-r-2 ${filtersOpen ? 'block max-h-[60svh] border-b-2' : 'hidden'}`}
      >
        <Filters state={state} onChange={setState} onGoto={(loc) => setGoto((g) => ({ loc, n: (g?.n ?? 0) + 1 }))} total={total} capped={capped} />
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="jb-wrap min-h-0 flex-1 overflow-auto bg-ground">
          <GenomeBrowser trackIds={trackIds} goto={goto} />
        </div>
        <p className="border-t-2 border-ink bg-sheet px-4 py-1.5 text-[0.85rem] text-ink-soft">
          Data: CRG, public-docs.crg.es. Independent viewer.
        </p>
      </div>
    </div>
  )
}
