import type { Metadata } from 'next'
import Link from 'next/link'
import { Arrow } from '@/components/landing/arrow'
import { BASE_PATH } from '@/lib/base-path'
import { Swatch } from '@/components/landing/strata'
import {
  ASSAYS,
  ASSAY_BY_ID,
  MARKS,
  SOURCE_HOST,
  TIMEPOINTS,
  TRACKS,
  assayOf,
  fileLabel,
  formatBytes,
  type Track,
} from '@/lib/assays'

export const metadata: Metadata = {
  title: 'Datasets',
  description: 'Every bigWig file in the BLaER1 time course, by assay, time point and replicate.',
}

const byKey = new Map<string, Track>(TRACKS.map((t) => [`${assayOf(t)}|${t.timepoint}|${t.replicate}`, t]))

type Section = { id: string; title: string; assays: string[]; blurb?: string }
const SECTIONS: Section[] = [
  { id: 'rnaseq', title: 'RNA-seq', assays: ['RNAseq_plus', 'RNAseq_minus'], blurb: 'Strand-specific signal, unique and multi-mapped reads, raw counts.' },
  ...MARKS.map((m) => ({ id: m.id, title: m.label, assays: [m.id] })),
]

const sizeOf = (assays: string[]) =>
  TRACKS.filter((t) => assays.includes(assayOf(t))).reduce((s, t) => s + (t.bytes ?? 0), 0)

function FileCell({ track }: { track?: Track }) {
  if (!track) return <td className="px-3 py-2 text-ink-soft">—</td>
  return (
    <td className="px-3 py-2 align-top">
      <a
        href={SOURCE_HOST + track.path}
        target="_blank"
        rel="noreferrer noopener"
        title={SOURCE_HOST + track.path}
        className="group block no-underline"
      >
        <span className="block font-semibold underline decoration-transparent decoration-1 underline-offset-4 transition-colors group-hover:decoration-ink">
          {fileLabel(track)}
        </span>
        <span className="block text-[0.85rem] text-ink-soft">{formatBytes(track.bytes)}</span>
      </a>
    </td>
  )
}

function Matrix({ section }: { section: Section }) {
  const cols = section.assays.flatMap((a) => [1, 2].map((rep) => ({ assay: a, rep })))
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] border-collapse text-left text-[0.95rem]">
        <caption className="sr-only">{section.title} files by time point and replicate</caption>
        <thead>
          {section.assays.length > 1 && (
            <tr>
              <td />
              {section.assays.map((a) => (
                <th key={a} colSpan={2} scope="colgroup" className="px-3 pb-1 pt-2 text-left font-display text-lg font-bold uppercase tracking-wide">
                  <span className="inline-flex items-center gap-2"><Swatch assay={ASSAY_BY_ID[a]} />{ASSAY_BY_ID[a].label.replace('RNA-seq ', '') === '+' ? 'Plus strand' : 'Minus strand'}</span>
                </th>
              ))}
            </tr>
          )}
          <tr className="border-b-2 border-ink">
            <th scope="col" className="w-24 px-3 py-2 font-display text-base font-bold uppercase tracking-wide">Hours</th>
            {cols.map((c) => (
              <th key={`${c.assay}${c.rep}`} scope="col" className="px-3 py-2 font-display text-base font-bold uppercase tracking-wide">
                Replicate {c.rep}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TIMEPOINTS.map((tp) => (
            <tr key={tp.id} className="border-b border-rule/60 transition-colors hover:bg-sheet">
              <th scope="row" className="px-3 py-2 align-top font-display text-xl font-bold tracking-wide">
                <Link href={`/browser?tp=${tp.id}`} className="no-underline hover:underline" title={`Open ${tp.hours} h in the genome browser`}>
                  {tp.hours} h
                </Link>
              </th>
              {cols.map((c) => (
                <FileCell key={`${c.assay}${c.rep}`} track={byKey.get(`${c.assay}|${tp.id}|${c.rep}`)} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function DatasetsPage() {
  const total = TRACKS.reduce((s, t) => s + (t.bytes ?? 0), 0)
  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-24 pt-12 sm:px-6 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
      <nav aria-label="Assays" className="mb-8 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:mb-0 lg:self-start">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 lg:flex-col lg:gap-y-1">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="flex items-center gap-2 py-0.5 font-display text-xl font-bold uppercase tracking-wide no-underline hover:underline">
                <Swatch assay={ASSAY_BY_ID[s.assays[0]]} />
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div>
        <header className="max-w-[44rem]">
          <h1 className="title-caps text-[clamp(3.2rem,7vw,5.5rem)]">Datasets</h1>
          <p className="mt-5 text-[1.15rem] text-ink-soft">
            {TRACKS.length} bigWig files, {formatBytes(total)} in all, hosted by CRG at {SOURCE_HOST.replace('https://', '')}. Each link opens
            the original file. The genome browser reads the same files by byte range, so you never need to download one to look at it.
          </p>
          <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem] font-semibold">
            <a href={`${BASE_PATH}/metadata/rnaseq.tsv`} download>RNA-seq metadata (TSV)</a>
            <a href={`${BASE_PATH}/metadata/chipseq.tsv`} download>ChIP-seq metadata (TSV)</a>
          </p>
        </header>

        <div className="mt-14 space-y-20">
          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-[calc(var(--header-h)+1.5rem)]">
              <div className="border-t-2 border-ink pt-4">
                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                  <h2 className="title-caps flex items-center gap-3 text-[clamp(2.2rem,4vw,3.2rem)]">
                    <Swatch assay={ASSAY_BY_ID[s.assays[0]]} size={26} />
                    {s.title}
                  </h2>
                  <Link
                    href={s.id === 'rnaseq' ? '/browser?assay=RNAseq_plus,RNAseq_minus' : `/browser?assay=${s.id}`}
                    className="inline-flex items-center gap-2 pb-1 font-semibold"
                  >
                    View in genome browser <Arrow className="!w-4" />
                  </Link>
                </div>
                <p className="mt-2 text-ink-soft">
                  {s.assays.length * 24} files · 12 time points × 2 replicates{s.assays.length > 1 ? ' × 2 strands' : ''} · {formatBytes(sizeOf(s.assays))}
                  {s.blurb ? ` · ${s.blurb}` : ''}
                </p>
              </div>
              <div className="mt-4">
                <Matrix section={s} />
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}
