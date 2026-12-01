import manifest from '@/lib/data/manifest.json'
import { ASSAY_BY_ID, assayOf } from '@/lib/assays'
import { BASE_PATH, BW_BASE } from '@/lib/base-path'

export const ASSEMBLY_NAME = 'GRCh38'

// Gene annotation releases served from /public/annotations/gencode (run `npm run gencode`).
// v24 is the release used in the paper; v50 is the latest release (as of Nov 2026).
export const GENCODE_RELEASES = [24, 50] as const

// Where the view opens (CD163, a macrophage marker switched on during the B-cell -> macrophage conversion).
export const DEFAULT_LOCATION = 'chr12:7,469,417..7,503,911'

/** Track id of one signal file, matching the manifest ids. */
export const signalTrackId = (assay: string, timepoint: string, replicate: number) => `${assay}_${timepoint}_rep${replicate}`

export const assembly = {
  name: ASSEMBLY_NAME,
  aliases: ['hg38'],
  sequence: {
    type: 'ReferenceSequenceTrack',
    trackId: `${ASSEMBLY_NAME}-ReferenceSequenceTrack`,
    adapter: {
      type: 'TwoBitAdapter',
      // UCSC sends CORS headers and supports Range, so no proxy is needed.
      uri: 'https://hgdownload.soe.ucsc.edu/goldenPath/hg38/bigZips/hg38.2bit',
      // Without this the adapter falls back to a placeholder path and the assembly never loads.
      chromSizes: 'https://hgdownload.soe.ucsc.edu/goldenPath/hg38/bigZips/hg38.chrom.sizes',
    },
  },
}

type Entry = (typeof manifest.tracks)[number]

const trackColor = (e: Entry) => ASSAY_BY_ID[assayOf(e as never)].color

/** JBrowse needs absolute URLs; bigWigs go through the same-origin /bw proxy (see next.config.mjs). */
export function buildTracks(origin: string) {
  // NEXT_PUBLIC_BW_BASE may be absolute (external proxy) or site-relative (e.g. /rna-maps/api/bw behind nginx).
  const bwBase = BW_BASE ? (BW_BASE.startsWith('/') ? origin + BW_BASE : BW_BASE) : `${origin}${BASE_PATH}/bw`
  const geneTracks = GENCODE_RELEASES.map((v) => ({
    type: 'FeatureTrack',
    trackId: `gencode-v${v}`,
    name: `GENCODE v${v}${v === 24 ? ' (paper)' : ''}`,
    assemblyNames: [ASSEMBLY_NAME],
    category: ['Annotation'],
    adapter: {
      type: 'Gff3TabixAdapter',
      uri: `${origin}${BASE_PATH}/annotations/gencode/gencode.v${v}.annotation.sorted.gff3.gz`,
    },
  }))

  const signalTracks = manifest.tracks.map((e) => ({
    type: 'QuantitativeTrack',
    trackId: e.id,
    name:
      e.kind === 'rnaseq'
        ? `RNA-seq ${e.strand} · ${e.timepoint} · rep${e.replicate}`
        : `${e.assay} · ${e.timepoint} · rep${e.replicate}`,
    assemblyNames: [ASSEMBLY_NAME],
    category: e.kind === 'rnaseq' ? ['RNA-seq', `${e.strand} strand`] : ['ChIP-seq', e.assay],
    adapter: { type: 'BigWigAdapter', uri: `${bwBase}${e.path}` },
    displays: [
      {
        type: 'LinearWiggleDisplay',
        displayId: `${e.id}-LinearWiggleDisplay`,
        // Minus-strand bigWigs store positive values; draw them hanging down, mirroring the plus strand.
        ...(e.kind === 'rnaseq' && e.strand === 'minus' ? { inverted: true } : {}),
        renderers: { XYPlotRenderer: { type: 'XYPlotRenderer', color: trackColor(e) } },
      },
    ],
  }))

  return [...geneTracks, ...signalTracks]
}

/** Session with an empty view; the component shows/hides tracks to match the filters. */
export function buildDefaultSession() {
  return { name: 'rna-maps', view: { id: 'rna-maps-lgv', type: 'LinearGenomeView', tracks: [] } }
}

/** JBrowse chrome in the survey-sheet palette. */
export const THEME = {
  palette: {
    primary: { main: '#121c36' },
    secondary: { main: '#121c36' },
    tertiary: { main: '#121c36' },
    quaternary: { main: '#d99a12' },
  },
}
