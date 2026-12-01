# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
A broad scientific audience: researchers, students and readers of the associated work who may not know the experiment. They want to understand what the time course is, then inspect a locus across time points and histone marks, or fetch the underlying bigWig files. The landing page must explain the experiment before showing data.

## Product Purpose
An independent, interactive viewer for a public BLaER1 transdifferentiation time course (human B-cell leukemia line converted into macrophage-like cells over 168 hours). It makes the RNA-seq and histone ChIP-seq signal browsable in a genome browser and the source files discoverable. Success: a visitor grasps the experiment, opens a locus of interest, and can find the file behind any track.

## Positioning
Not the data's author: a viewer that presents the CRG-hosted data and links back to it as the source. Its distinguishing mechanism is time as the organising axis: every dataset, filter and view is addressed by hours after induction (H000 to H168).

## Operating Context
Data are bigWig files hosted at public-docs.crg.es (CRG, Guigó lab path): 48 RNA-seq tracks (plus/minus strand) and 216 histone ChIP-seq tracks (9 marks), 12 time points, 2 replicates each, about 354 GB in total. The host supports byte-range requests but sends no CORS headers, so in production nginx proxies it same-origin under /rna-maps/api/bw (read-only, /rguigo/Data/ only); in local development a Next rewrite does it under /bw. Assembly GRCh38; annotation GENCODE v24 (the paper's release) and v50 (latest). Reference sequence from UCSC hg38.2bit.

## Capabilities and Constraints
- Next.js 16 (App Router, React 19, Tailwind 4), Node >= 20.9.
- JBrowse 2 linear genome view embedded client-side only.
- Time points: H000, H003, H006, H009, H012, H018, H024, H036, H048, H072, H120, H168. Histone marks: H3K4me3, H3K4me2, H3K4me1, H3K27ac, H3K9ac, H3K36me3, H3K27me3, H3K9me3, H4K20me1.
- Pages: landing, datasets, genome browser.
- Deployed as a Docker image (nginx, static export) at genome.crg.{eu,es,cat}/rna-maps behind Traefik; GitHub Pages is a manual demo only (no tracks).
- Track colors are the lab's paper palette (RNA-seq black, minus strand drawn inverted below the baseline); they must stay in sync with the figures.
- Still to add: CRG logo, paper DOI/citation, license/reuse terms. Undecided: project name beyond the working title "RNA maps".

## Evidence on Hand
Metadata TSVs in data/metadata/ (rnaseq.tsv, chipseq.tsv) and the derived lib/data/manifest.json. No paper citation, figures, testimonials or logos were provided; do not fabricate any.

## Product Principles
- Time is the spine: every surface is organised by hours after induction.
- Explain before showing: a newcomer should understand the experiment before meeting the browser.
- Credit the source: always make clear the data are CRG's and link to them.
- Every track traces to a file: no signal without a visible path to its bigWig.

## Accessibility & Inclusion
No product-specific requirement established; meet WCAG AA contrast, keyboard operability and reduced-motion respect as baseline.
