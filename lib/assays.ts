import manifest from '@/lib/data/manifest.json'

export type Track = (typeof manifest.tracks)[number]
export const TRACKS: Track[] = manifest.tracks
export const SOURCE_HOST = manifest.host

/** Sampling times, hours after induction. */
export const TIMEPOINTS = [0, 3, 6, 9, 12, 18, 24, 36, 48, 72, 120, 168].map((hours) => ({
  id: `H${String(hours).padStart(3, '0')}`,
  hours,
}))
export type TimepointId = (typeof TIMEPOINTS)[number]['id']

/**
 * Every assay is one "stratum" of the core log: a colour plus a hatch pattern, so no meaning rides on
 * colour alone. Warm = promoter/enhancer marks, teal = transcribed bodies, cool/dark = repressive.
 */
export const ASSAYS = [
  { id: 'RNAseq_plus', label: 'RNA-seq +', group: 'rna', color: '#2c5bbd', hatch: 'diag' },
  { id: 'RNAseq_minus', label: 'RNA-seq −', group: 'rna', color: '#b9382c', hatch: 'anti' },
  { id: 'H3K4me3', label: 'H3K4me3', group: 'mark', color: '#98381a', hatch: 'dots' },
  { id: 'H3K4me2', label: 'H3K4me2', group: 'mark', color: '#cc6420', hatch: 'horiz' },
  { id: 'H3K4me1', label: 'H3K4me1', group: 'mark', color: '#d99a12', hatch: 'vert' },
  { id: 'H3K27ac', label: 'H3K27ac', group: 'mark', color: '#188a58', hatch: 'cross' },
  { id: 'H3K9ac', label: 'H3K9ac', group: 'mark', color: '#6aae7c', hatch: 'diag' },
  { id: 'H3K36me3', label: 'H3K36me3', group: 'mark', color: '#17808e', hatch: 'anti' },
  { id: 'H3K27me3', label: 'H3K27me3', group: 'mark', color: '#6652ad', hatch: 'dots' },
  { id: 'H3K9me3', label: 'H3K9me3', group: 'mark', color: '#444a55', hatch: 'horiz' },
  { id: 'H4K20me1', label: 'H4K20me1', group: 'mark', color: '#b84f78', hatch: 'vert' },
] as const
export type AssayId = (typeof ASSAYS)[number]['id']
export const MARKS = ASSAYS.filter((a) => a.group === 'mark')
export const ASSAY_BY_ID = Object.fromEntries(ASSAYS.map((a) => [a.id, a])) as Record<string, (typeof ASSAYS)[number]>

/** Assay id of a manifest track (RNA-seq is split by strand). */
export const assayOf = (t: Track): AssayId =>
  (t.kind === 'rnaseq' ? `RNAseq_${t.strand}` : t.assay) as AssayId

export const hoursLabel = (h: number) => `${h} h`

export function formatBytes(n: number | null) {
  if (!n) return ''
  return n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : `${Math.round(n / 1e6)} MB`
}

/** Short, readable name for a file: ENCODE accession, or the RNA-seq run id. */
export function fileLabel(t: Track) {
  const base = t.path.split('/').pop()!
  return t.kind === 'chip' ? base.replace(/\.bigWig$/, '') : base.split('.').slice(0, 3).join('.')
}

export const trackCountAt = (timepoint: string) => {
  const at = TRACKS.filter((t) => t.timepoint === timepoint)
  return { total: at.length, rna: at.filter((t) => t.kind === 'rnaseq').length, chip: at.filter((t) => t.kind === 'chip').length }
}

/** Loci verified against GENCODE v50 (GRCh38); gene names only, no claims. */
export const LOCI = [
  { name: 'SPI1', loc: 'chr11:47,354,860..47,409,369' },
  { name: 'CEBPA', loc: 'chr19:33,299,934..33,302,534' },
  { name: 'CD19', loc: 'chr16:28,931,965..28,939,342' },
  { name: 'PAX5', loc: 'chr9:36,833,269..37,034,268' },
  { name: 'EBF1', loc: 'chr5:158,695,920..159,100,331' },
  { name: 'IRF8', loc: 'chr16:85,899,116..85,922,606' },
  { name: 'CD14', loc: 'chr5:140,630,402..140,633,711' },
  { name: 'ITGAM', loc: 'chr16:31,259,954..31,332,892' },
  { name: 'CSF1R', loc: 'chr5:150,053,291..150,113,372' },
] as const

/** Facts that genuinely differ between horizons: signal size and the RNA-seq run ids sampled. */
export function hourFacts(timepoint: string) {
  const at = TRACKS.filter((t) => t.timepoint === timepoint)
  const bytes = at.reduce((s, t) => s + (t.bytes ?? 0), 0)
  const runs = [...new Set(at.filter((t) => t.kind === 'rnaseq').map((t) => fileLabel(t).split('.').slice(1).join('.')))].sort()
  return { bytes, runs }
}
