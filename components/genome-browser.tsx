'use client'

import '@fontsource/roboto'
import { useEffect, useMemo } from 'react'
import { createViewState, JBrowseLinearGenomeView } from '@jbrowse/react-linear-genome-view2'
import {
  ASSEMBLY_NAME,
  assembly,
  buildDefaultSession,
  buildTracks,
  DEFAULT_LOCATION,
  THEME,
} from '@/lib/jbrowse-config'

type Props = {
  /** Ordered ids of the tracks that should be open (annotation first, then signal). */
  trackIds: string[]
  /** Each new request (even to the same locus) navigates the view. */
  goto?: { loc: string; n: number } | null
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function GenomeBrowser({ trackIds, goto }: Props) {
  // Client-only: needs window.location.origin to build absolute same-origin URLs.
  const viewState = useMemo(
    () =>
      createViewState({
        assembly,
        tracks: buildTracks(window.location.origin),
        location: DEFAULT_LOCATION,
        defaultSession: buildDefaultSession(),
        configuration: { theme: THEME },
      } as Parameters<typeof createViewState>[0]),
    [],
  )

  // Make the open tracks match `trackIds`, preserving their order.
  useEffect(() => {
    const view = (viewState.session as any).view
    if (!view) return
    const current: string[] = view.tracks.map((t: any) => t.configuration.trackId)
    const kept = current.filter((id) => trackIds.includes(id))
    const prefixOk = kept.every((id, i) => id === trackIds[i])
    if (prefixOk) {
      current.filter((id) => !trackIds.includes(id)).forEach((id) => view.hideTrack(id))
      trackIds.filter((id) => !current.includes(id)).forEach((id) => view.showTrack(id))
    } else {
      current.forEach((id) => view.hideTrack(id))
      trackIds.forEach((id) => view.showTrack(id))
    }
  }, [trackIds, viewState])

  useEffect(() => {
    if (!goto) return
    let cancelled = false
    ;(async () => {
      await (viewState as any).assemblyManager.waitForAssembly(ASSEMBLY_NAME)
      if (!cancelled) (viewState.session as any).view?.navToLocString(goto.loc)
    })().catch(() => {})
    return () => {
      cancelled = true
    }
  }, [goto, viewState])

  return <JBrowseLinearGenomeView viewState={viewState} />
}
