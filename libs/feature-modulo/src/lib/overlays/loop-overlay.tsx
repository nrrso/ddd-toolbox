import { track, useEditor } from 'tldraw'
import { ControlType } from '../types/control-types'
import { ControlCardShapeUtil, TLControlCardShape } from '../shapes/control-card-shape-util'
import { CONTROL_CARD_WIDTH, CONTROL_CARD_HEIGHT } from '../shapes/card-constants'

interface LoopPair {
  beginn: TLControlCardShape
  ende: TLControlCardShape
}

const LOOP_COLORS = ['#6366f1', '#0891b2', '#059669', '#d97706']
const PADDING = 12

function findLoopPairs(shapes: TLControlCardShape[]): LoopPair[] {
  const beginns = shapes
    .filter((s) => s.props.controlType === ControlType.WIEDERHOLUNG_BEGINN)
    .sort((a, b) => a.x - b.x)

  const endes = shapes.filter((s) => s.props.controlType === ControlType.WIEDERHOLUNG_ENDE).sort((a, b) => a.x - b.x)

  const pairs: LoopPair[] = []
  const count = Math.min(beginns.length, endes.length)
  for (let i = 0; i < count; i++) {
    pairs.push({ beginn: beginns[i], ende: endes[i] })
  }

  return pairs
}

export const LoopOverlay = track(function LoopOverlay() {
  const editor = useEditor()
  const camera = editor.getCamera()

  const controlShapes = editor
    .getCurrentPageShapes()
    .filter(
      (s): s is TLControlCardShape =>
        s.type === ControlCardShapeUtil.type &&
        ((s as TLControlCardShape).props.controlType === ControlType.WIEDERHOLUNG_BEGINN ||
          (s as TLControlCardShape).props.controlType === ControlType.WIEDERHOLUNG_ENDE),
    )

  const pairs = findLoopPairs(controlShapes)

  if (pairs.length === 0) return null

  return (
    <svg
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        width: '100%',
        height: '100%',
        overflow: 'visible',
      }}
    >
      {pairs.map((pair, i) => {
        const bx = pair.beginn.x
        const by = pair.beginn.y
        const ex = pair.ende.x
        const ey = pair.ende.y

        const left = Math.min(bx, ex) - PADDING
        const top = Math.min(by, ey) - PADDING
        const right = Math.max(bx + CONTROL_CARD_WIDTH, ex + CONTROL_CARD_WIDTH) + PADDING
        const bottom = Math.max(by + CONTROL_CARD_HEIGHT, ey + CONTROL_CARD_HEIGHT) + PADDING

        const screenX = left * camera.z + camera.x
        const screenY = top * camera.z + camera.y
        const screenW = (right - left) * camera.z
        const screenH = (bottom - top) * camera.z

        const color = LOOP_COLORS[i % LOOP_COLORS.length]

        return (
          <rect
            key={`loop-${i}`}
            x={screenX}
            y={screenY}
            width={screenW}
            height={screenH}
            rx={8 * camera.z}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeDasharray={`${6 * camera.z} ${4 * camera.z}`}
            opacity={0.7}
          />
        )
      })}
    </svg>
  )
})
