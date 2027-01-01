import { EDGE_DWELL_MS } from '@unspoken/vessel-ui-core'
import type { CSSProperties } from 'react'
import type { Cue } from './useEdgeFlip'

/** The glow at the edge a tile is held at. It is there from the start, unseen, so that it can grow from nothing. */
export function EdgeCue({ cue, vertical }: { cue: Cue; vertical: boolean }) {
  const [before, after] = vertical ? ['top', 'bottom'] : ['left', 'right']
  return (
    <div
      className="vsl-grid-canvas__cue"
      aria-hidden
      data-motion="essential" // it shows how long there is to wait; nothing moves
      data-side={cue.dir < 0 ? before : after}
      data-on={cue.on ? '' : undefined}
      style={{ ...cue.box, '--_dwell': `${EDGE_DWELL_MS}ms` } as CSSProperties}
    />
  )
}
