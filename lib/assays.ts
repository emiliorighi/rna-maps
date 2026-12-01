import manifest from '@/lib/data/manifest.json'

export type Track = (typeof manifest.tracks)[number]
export const TRACKS: Track[] = manifest.tracks
export const SOURCE_HOST = manifest.host

/** Sampling times, hours after induction. */
export const TIMEPOINTS = [0, 3, 6, 9, 12, 18, 24, 36, 48, 72, 120, 168].map((hours) => ({
  id: `H${String(hours).padStart(3, '0')}`,
  hours,
}))

/**
 * Every assay is one "stratum" of the core log: a colour plus a hatch pattern, so no meaning rides on
 * colour alone. Warm = promoter/enhancer marks, teal = transcribed bodies, cool/dark = repressive.
 */
export const ASSAYS = [
  { id: 'RNAseq_plus', label: 'RNA-seq +', group: 'rna', color: '#000000', hatch: 'diag' },
  { id: 'RNAseq_minus', label: 'RNA-seq −', group: 'rna', color: '#000000', hatch: 'anti' },
  { id: 'H3K4me3', label: 'H3K4me3', group: 'mark', color: '#D199B9', hatch: 'dots' },
  { id: 'H3K4me2', label: 'H3K4me2', group: 'mark', color: '#A67C00', hatch: 'horiz' },
  { id: 'H3K4me1', label: 'H3K4me1', group: 'mark', color: '#E5AB00', hatch: 'vert' },
  { id: 'H3K27ac', label: 'H3K27ac', group: 'mark', color: '#630039', hatch: 'cross' },
  { id: 'H3K9ac', label: 'H3K9ac', group: 'mark', color: '#AF4D85', hatch: 'diag' },
  { id: 'H3K36me3', label: 'H3K36me3', group: 'mark', color: '#7FBC41', hatch: 'anti' },
  { id: 'H3K27me3', label: 'H3K27me3', group: 'mark', color: '#1D2976', hatch: 'dots' },
  { id: 'H3K9me3', label: 'H3K9me3', group: 'mark', color: '#A7ADD4', hatch: 'horiz' },
  { id: 'H4K20me1', label: 'H4K20me1', group: 'mark', color: '#4C7027', hatch: 'vert' },
] as const
export type AssayId = (typeof ASSAYS)[number]['id']
export const MARKS = ASSAYS.filter((a) => a.group === 'mark')
export const ASSAY_BY_ID = Object.fromEntries(ASSAYS.map((a) => [a.id, a])) as Record<string, (typeof ASSAYS)[number]>

/** Assay id of a manifest track (RNA-seq is split by strand). */
export const assayOf = (t: Track): AssayId =>
  (t.kind === 'rnaseq' ? `RNAseq_${t.strand}` : t.assay) as AssayId

export function formatBytes(n: number | null) {
  if (!n) return ''
  return n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : `${Math.round(n / 1e6)} MB`
}

/** Short, readable name for a file: ENCODE accession, or the RNA-seq run id. */
export function fileLabel(t: Track) {
  const base = t.path.split('/').pop()!
  return t.kind === 'chip' ? base.replace(/\.bigWig$/, '') : base.split('.').slice(0, 3).join('.')
}

/** Loci verified against GENCODE v50 (GRCh38); gene names only, no claims. */
export const LOCI = [
  { name: 'CD163', loc: 'chr12:7,469,417..7,503,911' },
  { name: 'CD209', loc: 'chr19:7,739,993..7,747,623' },
  { name: 'HAVCR2', loc: 'chr5:157,085,422..157,142,869' },
  { name: 'SIGLEC7', loc: 'chr19:51,142,288..51,153,702' },
  { name: 'CTNNB1', loc: 'chr3:41,194,741..41,260,096' },
] as const

/** Facts that genuinely differ between horizons: signal size and the RNA-seq run ids sampled. */
export function hourFacts(timepoint: string) {
  const at = TRACKS.filter((t) => t.timepoint === timepoint)
  const bytes = at.reduce((s, t) => s + (t.bytes ?? 0), 0)
  const runs = [...new Set(at.filter((t) => t.kind === 'rnaseq').map((t) => fileLabel(t).split('.').slice(1).join('.')))].sort()
  return { bytes, runs }
}
