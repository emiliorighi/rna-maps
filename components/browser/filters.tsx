'use client'

import { Swatch } from '@/components/landing/strata'
import { ASSAYS, LOCI, TIMEPOINTS } from '@/lib/assays'
import { GENCODE_RELEASES } from '@/lib/jbrowse-config'

export type FilterState = {
  tps: string[]
  assays: string[]
  reps: number[]
  genes: number[]
}

type Props = {
  state: FilterState
  onChange: (next: FilterState) => void
  onGoto: (loc: string) => void
  total: number
  capped: boolean
}

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

function Group({ legend, actions, children }: { legend: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0 border-0 p-0">
      <div className="mb-2 flex items-baseline justify-between gap-2 border-b-2 border-ink pb-1">
        <legend className="float-left font-display text-xl font-extrabold uppercase tracking-wide">{legend}</legend>
        <div className="flex gap-3 text-[0.85rem]">{actions}</div>
      </div>
      <div className="clear-both">{children}</div>
    </fieldset>
  )
}

const quick = 'underline decoration-1 underline-offset-2 hover:no-underline'

export function Filters({ state, onChange, onGoto, total, capped }: Props) {
  const set = (patch: Partial<FilterState>) => onChange({ ...state, ...patch })
  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-6 overflow-y-auto p-4">
        <Group
          legend="Time point, hours"
          actions={
            <>
              <button className={quick} onClick={() => set({ tps: TIMEPOINTS.map((t) => t.id) })}>All</button>
              <button className={quick} onClick={() => set({ tps: [TIMEPOINTS[0].id, TIMEPOINTS[TIMEPOINTS.length - 1].id] })}>First + last</button>
              <button className={quick} onClick={() => set({ tps: [] })}>None</button>
            </>
          }
        >
          <div className="grid grid-cols-4 gap-1.5">
            {TIMEPOINTS.map((t) => {
              const on = state.tps.includes(t.id)
              return (
                <button
                  key={t.id}
                  aria-pressed={on}
                  onClick={() => set({ tps: toggle(state.tps, t.id) })}
                  className={`h-9 rounded-sm border-2 border-ink font-display text-xl font-bold leading-none tracking-wide transition-colors ${
                    on ? 'bg-ink text-ground' : 'bg-transparent hover:bg-ink/10'
                  }`}
                >
                  {t.hours}
                </button>
              )
            })}
          </div>
        </Group>

        <Group
          legend="Signal"
          actions={
            <>
              <button className={quick} onClick={() => set({ assays: ASSAYS.map((a) => a.id) })}>All</button>
              <button className={quick} onClick={() => set({ assays: [] })}>None</button>
            </>
          }
        >
          <ul className="space-y-0.5">
            {ASSAYS.map((a) => {
              const on = state.assays.includes(a.id)
              return (
                <li key={a.id}>
                  <button
                    aria-pressed={on}
                    onClick={() => set({ assays: toggle(state.assays, a.id) })}
                    className={`flex w-full items-center gap-3 rounded-sm border-2 px-2 py-1 text-left transition-colors ${
                      on ? 'border-ink bg-sheet' : 'border-transparent hover:bg-ink/10'
                    }`}
                  >
                    <Swatch assay={a} size={18} />
                    <span className={`flex-1 ${on ? 'font-semibold' : 'text-ink-soft'}`}>{a.label}</span>
                    <span aria-hidden="true" className={`h-3 w-3 border-2 border-ink ${on ? 'bg-ink' : ''}`} />
                  </button>
                </li>
              )
            })}
          </ul>
        </Group>

        <Group legend="Replicate">
          <div className="flex gap-1.5">
            {[1, 2].map((r) => {
              const on = state.reps.includes(r)
              return (
                <button
                  key={r}
                  aria-pressed={on}
                  onClick={() => set({ reps: toggle(state.reps, r) })}
                  className={`h-9 flex-1 rounded-sm border-2 border-ink font-display text-xl font-bold tracking-wide transition-colors ${
                    on ? 'bg-ink text-ground' : 'hover:bg-ink/10'
                  }`}
                >
                  Rep {r}
                </button>
              )
            })}
          </div>
        </Group>

        <Group legend="Genes">
          <div className="flex gap-1.5">
            {GENCODE_RELEASES.map((v) => {
              const on = state.genes.includes(v)
              return (
                <button
                  key={v}
                  aria-pressed={on}
                  onClick={() => set({ genes: toggle(state.genes, v) })}
                  className={`h-9 flex-1 rounded-sm border-2 border-ink font-display text-lg font-bold tracking-wide transition-colors ${
                    on ? 'bg-ink text-ground' : 'hover:bg-ink/10'
                  }`}
                >
                  GENCODE v{v}
                </button>
              )
            })}
          </div>
        </Group>

        <Group legend="Go to">
          <div className="flex flex-wrap gap-1.5">
            {LOCI.map((l) => (
              <button
                key={l.name}
                onClick={() => onGoto(l.loc)}
                className="rounded-sm border-2 border-ink px-2 py-0.5 text-[0.9rem] font-semibold transition-colors hover:bg-ink hover:text-ground"
              >
                {l.name}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[0.85rem] text-ink-soft">Or type coordinates, such as chr11:47,354,860-47,409,369, in the browser’s search box.</p>
        </Group>
      </div>

      <div className="border-t-2 border-ink bg-ground px-4 py-3" role="status" aria-live="polite">
        <p className="font-semibold">
          {total} signal {total === 1 ? 'track' : 'tracks'} shown
        </p>
        {capped && <p className="mt-0.5 text-[0.9rem] text-cinnabar">Limited to the first 40. Narrow the selection to see the rest.</p>}
        {!capped && total > 24 && <p className="mt-0.5 text-[0.9rem] text-ink-soft">Many tracks draw slowly. Fewer time points or marks help.</p>}
        {total === 0 && <p className="mt-0.5 text-[0.9rem] text-ink-soft">Pick at least one time point, signal and replicate.</p>}
      </div>
    </div>
  )
}
