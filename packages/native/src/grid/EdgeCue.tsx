import Animated from 'react-native-reanimated'
import { type Theme, withAlpha } from '@unspoken/vessel-ui-core'
import { swapsSides } from '../controls/base'
import { Gradient } from '../components/Gradient'
import type { Pager } from './usePager'

/** How strong the glow is from the edge inwards: it dies away ever more slowly, so it has no end to see. */
const FADE = [0.32, 0.18, 0.08, 0.02, 0]
const DEPTH = 72

/**
 * The cross-page cue: while a dragged tile is held at a screen edge, a soft --vsl-primary glow grows there over
 * EDGE_DWELL_MS, then the page flips. It stands at the edges of its parent: put it straight into the view that clips
 * the pages, not inside that view's padding.
 */
export function EdgeCue({ t, pager }: { t: Theme; pager: Pager }) {
  const side = pager.edgeSide
  if (side === 0) return null
  const land = pager.landscape
  const glow = withAlpha(t.primary, 1) // any colour a theme takes, as one that a phone reads too
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: 'absolute', zIndex: 10 },
        land
          ? { left: 0, right: 0, height: DEPTH, ...(side < 0 ? { top: 0 } : { bottom: 0 }) }
          : { top: 0, bottom: 0, width: DEPTH, ...(side < 0 !== swapsSides() ? { left: 0 } : { right: 0 }) },
        pager.edgeFillStyle,
      ]}
    >
      <Gradient
        to={land ? (side < 0 ? 'down' : 'up') : side < 0 ? 'right' : 'left'}
        colors={FADE.map(() => glow)}
        fade={FADE}
      />
    </Animated.View>
  )
}
