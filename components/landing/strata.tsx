import { ASSAYS } from '@/lib/assays'

/** One stratum swatch: colour + hatch, so the legend and the core share one vocabulary. */
export function Swatch({ assay, size = 14 }: { assay: (typeof ASSAYS)[number]; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className={`stratum stratum-${assay.hatch} inline-block shrink-0 border border-ink/40`}
      style={{ ['--c' as string]: assay.color, width: size, height: size }}
    />
  )
}

/** Every horizon of the core carries the same eleven layers: both RNA strands and nine histone marks. */
export function CoreLayers() {
  return (
    <div className="core-layers" aria-hidden="true">
      {ASSAYS.map((a) => (
        <div key={a.id} className={`stratum stratum-${a.hatch}`} style={{ ['--c' as string]: a.color }} />
      ))}
    </div>
  )
}
