// Converts data/metadata/*.tsv into lib/data/manifest.json (run: npm run manifest).
// Note: the source TSVs use CRLF line endings, so we strip \r.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const read = (f) =>
  readFileSync(new URL(`../data/metadata/${f}`, import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => l.split('\t'))

// Optional sizes written by `npm run check-urls` (data/metadata/sizes.json, keyed by URL path).
const sizesFile = new URL('../data/metadata/sizes.json', import.meta.url)
const sizes = existsSync(sizesFile) ? JSON.parse(readFileSync(sizesFile, 'utf8')) : {}

const toEntry = (assay, timepoint, replicate, url, strand) => {
  const u = new URL(url)
  return {
    id: [assay, strand, timepoint, `rep${replicate}`].filter(Boolean).join('_'),
    kind: assay === 'RNAseq' ? 'rnaseq' : 'chip',
    assay, // 'RNAseq' or histone mark
    strand: strand ?? null, // 'plus' | 'minus' | null
    timepoint, // e.g. H000 … H168 (hours after induction)
    hours: Number(timepoint.slice(1)),
    replicate: Number(replicate),
    host: u.origin, // proxied same-origin under /bw (see next.config.mjs)
    path: u.pathname,
    bytes: sizes[u.pathname] ?? null,
  }
}

const rna = read('rnaseq.tsv').slice(1).map(([a, s, t, r, p]) => toEntry(a, t, r, p, s))
const chip = read('chipseq.tsv').slice(1).map(([m, t, r, p]) => toEntry(m, t, r, p))
const all = [...rna, ...chip]

const ids = new Set(all.map((e) => e.id))
if (ids.size !== all.length) throw new Error('duplicate track ids in metadata')
const hosts = [...new Set(all.map((e) => e.host))]
if (hosts.length !== 1) throw new Error(`expected one host, got ${hosts}`)

writeFileSync(
  new URL('../lib/data/manifest.json', import.meta.url),
  JSON.stringify({ host: hosts[0], tracks: all }, null, 1) + '\n',
)
console.log(`manifest: ${rna.length} RNA-seq + ${chip.length} ChIP-seq tracks, host ${hosts[0]}`)

// Publish the source TSVs for download from the datasets page.
mkdirSync(new URL('../public/metadata/', import.meta.url), { recursive: true })
for (const f of ['rnaseq.tsv', 'chipseq.tsv'])
  copyFileSync(new URL(`../data/metadata/${f}`, import.meta.url), new URL(`../public/metadata/${f}`, import.meta.url))
