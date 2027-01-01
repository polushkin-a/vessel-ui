// A tile held past the edge of the flip zone: a glow grows there while it waits, then the page turns; a rest, and the
// next one. The times are @unspoken/vessel-ui-core's, as for the React Native pager.
import { EDGE_DWELL_MS, EDGE_PAUSE_MS, nextFlipPage } from '@unspoken/vessel-ui-core'
import { type CSSProperties, type RefObject, useEffect, useRef, useState } from 'react'

export interface Cue {
  /** The edge it stands at: of the page before (-1) or after (1). */
  dir: number
  /** It grows; else it fades. */
  on: boolean
  /** The inside of the flip zone, in px of the canvas; without one it is the canvas itself. */
  box?: CSSProperties
}

/** How long the glow takes to fade (grid.css). */
const FADE_MS = 200

const CORNERS = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius']

/** The zone within its borders, with its round corners, as a box in the canvas. Either may be CSS-scaled. */
function inside(zone: HTMLElement, area: HTMLElement): CSSProperties {
  const [z, a] = [zone.getBoundingClientRect(), area.getBoundingClientRect()]
  const scale = a.width / area.offsetWidth || 1
  const k = (z.width / zone.offsetWidth || 1) / scale
  const css = getComputedStyle(zone) as unknown as Record<string, string>
  const corner = (c: string) => `${Math.max(0, (Number.parseFloat(css[c] ?? '') || 0) - zone.clientLeft) * k}px`
  return {
    left: (z.left - a.left) / scale + zone.clientLeft * k - area.clientLeft,
    top: (z.top - a.top) / scale + zone.clientTop * k - area.clientTop,
    // Between two sides and a width `left` would give way, where text runs from the right.
    right: 'auto',
    bottom: 'auto',
    width: zone.clientWidth * k,
    height: zone.clientHeight * k,
    borderRadius: CORNERS.map(corner).join(' '),
  }
}

export function useEdgeFlip({
  area,
  flipZone,
  live,
}: {
  area: RefObject<HTMLElement | null>
  flipZone?: () => Element | null
  live: RefObject<{ page: number; maxPage: number; onPageChange: (page: number) => void }>
}) {
  const [cue, setCue] = useState<Cue>({ dir: 1, on: false })
  const edge = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const fade = () => setCue((c) => (c.on ? { ...c, on: false } : c))
  const turned = (dir: number) => {
    const { page, maxPage } = live.current
    const next = nextFlipPage(page, dir, maxPage)
    return next === page ? null : next
  }

  const arm = (dir: number) => {
    if (turned(dir) === null) return // nowhere to turn: no glow
    const zone = flipZone?.()
    setCue({ dir, on: true, box: zone && area.current ? inside(zone as HTMLElement, area.current) : undefined })
    timer.current = setTimeout(() => {
      fade()
      const next = turned(dir)
      if (next === null) return
      live.current.onPageChange(next)
      timer.current = setTimeout(() => arm(dir), EDGE_PAUSE_MS)
    }, EDGE_DWELL_MS)
  }

  /** The tile is past the edge of the page before (-1) or after (1), or past none (0). */
  const setEdge = (dir: number) => {
    if (dir === edge.current) return
    edge.current = dir
    clearTimeout(timer.current)
    fade()
    if (dir !== 0) arm(dir)
    // Unseen, it must not keep the size of a zone that may be a smaller one by the next time.
    else timer.current = setTimeout(() => setCue((c) => (c.box ? { dir: c.dir, on: false } : c)), FADE_MS)
  }

  return { cue, setEdge }
}
