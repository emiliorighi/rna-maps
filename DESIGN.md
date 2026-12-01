---
name: RNA maps
description: A drill-core survey sheet for 168 hours of BLaER1 transdifferentiation, read as depth.
colors:
  ground: "#e5ebe9"
  sheet: "#f2f6f5"
  ink: "#121c36"
  ink-soft: "#3b4660"
  rule: "#8f9ea4"
  cinnabar: "#b9382c"
  ochre: "#d99a12"
  rna-seq: "#000000"
  h3k4me3: "#D199B9"
  h3k4me2: "#A67C00"
  h3k4me1: "#E5AB00"
  h3k27ac: "#630039"
  h3k9ac: "#AF4D85"
  h3k36me3: "#7FBC41"
  h3k27me3: "#1D2976"
  h3k9me3: "#A7ADD4"
  h4k20me1: "#4C7027"
typography:
  display:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(3rem, 5.2vw, 4.6rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(2.6rem, 4.6vw, 4rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "0.01em"
  title:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "2.1rem"
    fontWeight: 800
    lineHeight: 0.92
  body:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "tnum"
  ui:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.55
  ui-small:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    letterSpacing: "0.04em"
rounded:
  sm: "2px"
spacing:
  header: "52px"
  core: "128px"
  core-narrow: "28px"
  gap: "clamp(28px, 4.5vw, 72px)"
components:
  button-solid:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 1.4rem"
    height: "3rem"
  button-solid-hover:
    backgroundColor: "{colors.cinnabar}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 1.4rem"
    height: "3rem"
  button-line-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  log-entry:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "1.25rem 1.4rem 1.3rem"
  nav-link-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    typography: "{typography.label}"
---

# Design System: RNA maps

## Overview

**Creative North Star: "The Core Log"**

The system is a geological survey sheet. Time is depth: 168 hours are a single drilled core, read top to bottom, with each time point a horizon. A cool mineral ground carries deep indigo ink, fine survey rules, and strata drawn as lithology hatching in saturated mineral pigments. Condensed gothic survey lettering names things; a humanist sans explains them; tabular figures keep hours and counts aligned.

Density is calm and scientific. Surfaces are flat, ruled and boxed in ink, never glossy or glowing. The landing page performs the world fully (a tall hatched column with an hour scale and a descending cinnabar depth cursor); datasets and the genome browser reuse the same ink, rules, strata and lettering as a quieter working sheet.

**Key Characteristics:**
- Cool off-white ground, indigo-black ink, one hot cinnabar for action and position.
- Every assay is a pigment plus a hatch, so meaning never rides on color alone.
- Uppercase condensed lettering for titles, nav, buttons and table heads; sentence-case sans for prose.
- Flat, ruled, 2px-cornered boxes; no shadows.
- Light only (`color-scheme: light`).

## Colors

Mineral ground, indigo ink, and a strata set of pigments reserved for data.

### Primary
- **Indigo Ink** (#121c36): text, rules, borders, solid buttons, the active nav chip, selection and focus outlines, the H000 marker, the JBrowse primary.

### Secondary
- **Cinnabar** (#b9382c): the single live accent. Solid-button hover, the depth cursor and its readout. Never a data pigment.
- **Ochre** (#d99a12): only the JBrowse quaternary theme color; not a strata pigment.

### Neutral
- **Cool Mineral Ground** (#e5ebe9): page, header and label-plate background.
- **Survey Sheet** (#f2f6f5): raised paper for log entries and filter panels.
- **Soft Ink** (#3b4660): secondary prose.
- **Graphite Rule** (#8f9ea4): scrollbar and quiet dividers.

### Strata (data pigments, from `lib/assays.ts`)
The palette is the lab's own, set for the paper, and is the same in the JBrowse tracks, the filter swatches and the landing core. RNA-seq plus and minus are both black (#000000) and are told apart by hatch direction. H3K4me3 #D199B9, H3K4me2 #A67C00, H3K4me1 #E5AB00, H3K27ac #630039, H3K9ac #AF4D85, H3K36me3 #7FBC41, H3K27me3 #1D2976, H3K9me3 #A7ADD4, H4K20me1 #4C7027. Do not change these without the authors: they must match the figures.

In the genome browser the minus-strand RNA-seq tracks are drawn inverted (hanging below the baseline, opposite to plus); the files store positive values.

### Named Rules
**The Pigment Is Data Rule.** Strata pigments mark assays only. They are not decoration, buttons or backgrounds for chrome.
**The One Hot Mark Rule.** Cinnabar is the only chrome accent: hover on a solid action and the depth cursor. Everything else is ink.

## Typography

**Display Font:** Sofia Sans Extra Condensed (500/700/800, Arial Narrow fallback)
**Body Font:** Sofia Sans (system-ui fallback)

**Character:** Survey lettering over humane text: a tall, narrow gothic for labels and titles against a warm, legible sans for sentences.

### Hierarchy
- **Display** (800, clamp(3rem, 5.2vw, 4.6rem), 0.92): the single landing H1, uppercase, balanced wrap.
- **Headline** (800, clamp(2.6rem, 4.6vw, 4rem), 0.92): landing section titles.
- **Title** (800, 2.1rem, 0.92): log-entry titles.
- **Body** (400, 1.0625rem, 1.55): prose in Soft Ink, capped near 28-32rem beside the core; tabular figures globally.
- **UI text** (400, 0.95rem, 1.55): the working-sheet step for log-entry facts, the legend list, dataset table cells and links, and the source note.
- **UI small** (400, 0.9rem, 1.5): filter status and hint lines, and the coordinate-preset buttons (600) in the browser filters.
- **Caption** (400, 0.85rem, 1.5): file sizes under track names, filter header actions, the coordinates hint and the browser credit bar.
- **Label** (700, 1.25rem, +0.04em, uppercase): buttons, nav, table heads, filter legends, the depth scale (1.05rem).

### Named Rules
**The Small Steps Rule.** Below Body there are exactly three prose steps (0.95, 0.9, 0.85rem) in Sofia Sans, used only on the working sheets and inside cards; never add a new in-between size, and never set them in the condensed face.
**The Tabular Depth Rule.** Hours, counts and sizes use tabular figures (set on body), so columns of numbers align like a log.

## Layout

A three-column stop: left narration, a fixed-width core column (128px; 28px under 880px), right log cards, with a fluid gap (28px to 72px) crossed by 1px leader lines. Container max 1320px, side padding clamp(16px, 3vw, 40px). The hero stop fills the viewport below the 52px sticky header. Every other core horizon is as tall as its sampling gap: `--stop-h` = 26vh + 7vh x sqrt(gap in hours), set per stop and read by `.stop` as its min-height, so dense early hours sit close and the sparse late ones are long, with no extra core length otherwise. Under 880px each stop collapses to auto height, the core hugs the left edge and narration and card stack on its right, leaders and depth labels drop, and the cursor shrinks. Under 640px the embedded JBrowse toolbar drops its pan arrows so the locus field stays usable. Datasets and browser use full-width sheets and ruled tables inside the same header.

## Elevation & Depth

Flat. Depth is conveyed by ink borders (1.5px on cards, 2px on header, buttons and the core edges), the sheet-on-ground tone step, and the hatching. There are no box shadows. The only layering is the sticky header, the fixed depth cursor, and ground-colored label plates that interrupt the core's rules.

### Named Rules
**The Ruled, Not Lifted Rule.** Separate things with an ink line or a tone step, never a shadow.

## Shapes

Near-square. A 2px radius on buttons, cards and focus outlines; hard ruled edges. The core is a tall rectangle bounded by 2px ink verticals, its layers separated by 1px hairlines at 35% ink, with a 2px ink horizon at the top of each. Hatch angles (45, -45, horizontal, vertical, dots, cross) at 6-8px pitch with 1-1.5px lines on a tint of 24% pigment over Survey Sheet.

## Components

### Buttons
- **Shape:** 2px radius, 2px ink border, 3rem tall, 1.4rem side padding, uppercase Label type with a trailing arrow that slides 4px on hover.
- **Solid:** Indigo Ink fill, Ground text; hover turns Cinnabar (fill and border).
- **Line:** transparent, ink text; hover fills ink with Ground text.
- **Press:** 1px downward translate; 180ms exponential ease-out. Focus: 2px ink outline, 3px offset.

### Navigation
Sticky 52px header on Ground with a 2px ink bottom rule. Wordmark and links in uppercase display type; the active page is an ink chip with Ground text (`aria-current`), hover is ink at 10%.

### Log Entry (signature)
Survey Sheet card, 1.5px ink border, 2px radius, max 30rem, Soft Ink note, a row of the strata swatches, and an "Open at N h" link. It sits beside its horizon, joined by a leader. Reveals by fading, rising 24px and unclipping over 700-900ms; only below-the-fold items are armed, and reduced motion shows everything at rest.

### The Core Column (signature)
A flex stack of hatched strata with an hour label plate (Label type on Ground) at each horizon and a cinnabar depth cursor with an arrow marker and hours readout that tracks scroll.

### Strata Swatch
A small tinted square carrying its assay hatch, used as the legend everywhere an assay is named.

### Browser Filter Panel
Survey Sheet panel with condensed legends, ruled checkbox groups, and status and hint lines in UI small.

### Browser Credit Bar
A slim bar under the JBrowse view, Survey Sheet background with a 2px ink top border, holding "Data: CRG, public-docs.crg.es. Independent viewer." in Caption type (0.85rem) and Soft Ink. It is visible on desktop and mobile so attribution stays beside the tracks.

## Do's and Don'ts

### Do:
- **Do** pair every pigment with its hatch so assays survive without color.
- **Do** write hours as `N h` or `H000` ids in tabular figures.
- **Do** keep chrome in ink on Ground/Sheet, with Cinnabar for the one live mark.
- **Do** keep prose in Soft Ink on Ground or Sheet and honor reduced motion.

### Don't:
- **Don't** add shadows, gradients or glow; the sheet is flat.
- **Don't** round past 2px or add pill shapes.
- **Don't** use strata pigments as interface decoration.
- **Don't** arrange the landing as a hero-over-feature-cards portal or add helix imagery.
- **Don't** invent citations, authors or claims; data are credited to CRG.
