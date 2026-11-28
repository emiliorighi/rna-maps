# RNA maps

RNA-seq and histone ChIP-seq (9 marks) across 12 time points (H000 → H168, 2 replicates each),
browsed with an embedded JBrowse 2 linear genome view. Assembly: **GRCh38/hg38** (verified from the
bigWig headers: chr1 = 248,956,422 bp).

## Run

```bash
nvm use            # Node >= 20.9 required by Next 16 (.nvmrc pins 22)
npm install
pip install pysam  # only for the next step
npm run gencode    # downloads + md5-checks + sorts/bgzips/tabix-indexes GENCODE v24 and v50
npm run dev        # http://localhost:3100
```

## Deploy (GitHub Pages)

`.github/workflows/pages.yml` builds a static export (`GITHUB_PAGES=true` -> `output: 'export'`, served under `/<repo>`)
and publishes it on every push to `main`. The workflow fetches and indexes GENCODE itself (too large to commit) and caches it.

**bigWig tracks need a CORS proxy on static hosting.** `next.config.mjs` rewrites cannot run on Pages, and the CRG server
sends no CORS headers, so without a proxy the signal tracks fail to load (genes, filters and the datasets page still work).
Deploy `worker/bw-proxy.js` (Cloudflare Workers, free tier) and set the repository variable `BW_PROXY_URL` to its URL
(Settings > Secrets and variables > Actions > Variables), then re-run the workflow. Alternatively ask CRG to enable CORS.

## Layout

| Path | What |
|---|---|
| `data/metadata/{rnaseq,chipseq}.tsv` | Source metadata (CRLF line endings; scripts handle it) |
| `scripts/build-manifest.mjs` | TSVs → `lib/data/manifest.json` (`npm run manifest`) |
| `scripts/fetch-gencode.py` | GENCODE GFF3 → `public/annotations/gencode/*.sorted.gff3.gz{,.tbi}` (`python3 scripts/fetch-gencode.py 24 50`) |
| `scripts/check-urls.mjs` | Range/magic/CORS check of all 264 bigWigs (`npm run check-urls [http://localhost:3100]`) |
| `lib/jbrowse-config.ts` | Assembly, track definitions, default session |
| `components/genome-browser*.tsx` | Client-only JBrowse component (`next/dynamic`, `ssr: false`) |

## Data access findings

- The bigWigs (all on `public-docs.crg.es`, 264 files, ~354 GB) **support byte-range requests**
  (`206 Partial Content`, `Accept-Ranges: bytes`) and are valid bigWig files.
- The server sends **no CORS headers** (no `Access-Control-Allow-Origin`, and the preflight triggered by
  the `Range` header gets none either), so browsers block JBrowse from fetching them directly.
- Fix: `next.config.mjs` rewrites `/bw/*` → `https://public-docs.crg.es/*`, so JBrowse fetches same-origin.
  Range headers and 206 responses pass through. If you deploy somewhere that can't proxy (or want to
  avoid proxying ~GB of traffic), ask CRG to enable CORS (`Access-Control-Allow-Origin`,
  `Access-Control-Allow-Headers: Range`, `Access-Control-Expose-Headers: Content-Range, Content-Length`).
- Reference sequence comes from UCSC `hg38.2bit` (CORS + Range enabled), annotation from local GENCODE GFF3.

## Notes

- GENCODE: v24 is the paper's release; v50 is the latest (EBI, Nov 2026). Both are GRCh38. For another release run
  `python3 scripts/fetch-gencode.py <N>` and add `<N>` to `GENCODE_RELEASES`. Note v50 is ~237 MB indexed.
- Gene-name search is not available (no trix text index built); navigate by coordinates.
