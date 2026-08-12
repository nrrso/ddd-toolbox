import { Children, cloneElement, isValidElement, ReactElement } from 'react'
import {
  ArrowShapeUtil as DefaultArrowShapeUtil,
  Editor,
  getArrowInfo,
  SvgExportContext,
  TLArrowBinding,
  TLArrowShape,
} from 'tldraw'
import { cellForPoint } from '../cells'
import { CARD_SHAPE_TYPE } from './shapes-constants'

/**
 * Both bound cards of a needs edge, resolved from the arrow bindings.
 * `from` is the dependent (start terminal), `to` the dependency (end terminal).
 */
export function getEdgeEnds(editor: Editor, shape: TLArrowShape) {
  const bindings = editor.getBindingsFromShape(shape, 'arrow') as TLArrowBinding[]
  const start = bindings.find((binding) => binding.props.terminal === 'start')
  const end = bindings.find((binding) => binding.props.terminal === 'end')
  return { fromId: start?.toId, toId: end?.toId }
}

/**
 * Replaces tldraw's built-in arrow: a directed "needs" dependency from the
 * dependent card to the card it needs. An edge whose dependent sits in an
 * earlier time column than its dependency (the plan schedules work before
 * what it needs exists) grows a non-blocking warning marker.
 */
export class NeedsEdgeShapeUtil extends DefaultArrowShapeUtil {
  override canEdit(): boolean {
    return false
  }

  override component(shape: TLArrowShape) {
    return (
      <>
        {super.component(shape)}
        <BackwardsDependencyWarning editor={this.editor} shape={shape} />
      </>
    )
  }

  override toSvg(shape: TLArrowShape, ctx: SvgExportContext) {
    // Needs edges never carry a text label (canEdit is false), but the base
    // arrow export always emits its label element, which produces an invalid
    // negative-size foreignObject for empty labels — keep only the line.
    // The backwards-dependency warning is transient guidance and stays out of exports.
    const base = super.toSvg(shape, ctx)
    if (isValidElement(base)) {
      const [line] = Children.toArray((base.props as { children?: React.ReactNode }).children)
      return cloneElement(base as ReactElement<{ children?: React.ReactNode }>, {}, line)
    }
    return base
  }
}

/**
 * True when the dependent card is scheduled in an earlier time column than the
 * card it needs. Both cards must be placed on the frame — derived purely from
 * geometry at render time, so it clears itself the moment a drag fixes it.
 */
export function isBackwardsDependency(editor: Editor, shape: TLArrowShape): boolean {
  const { fromId, toId } = getEdgeEnds(editor, shape)
  if (!fromId || !toId) return false

  const fromShape = editor.getShape(fromId)
  const toShape = editor.getShape(toId)
  if (fromShape?.type !== CARD_SHAPE_TYPE || toShape?.type !== CARD_SHAPE_TYPE) return false

  const fromBounds = editor.getShapePageBounds(fromId)
  const toBounds = editor.getShapePageBounds(toId)
  if (!fromBounds || !toBounds) return false

  const fromCell = cellForPoint(fromBounds.center.x, fromBounds.center.y)
  const toCell = cellForPoint(toBounds.center.x, toBounds.center.y)
  if (fromCell == null || toCell == null) return false

  return fromCell.col < toCell.col
}

function BackwardsDependencyWarning({ editor, shape }: { editor: Editor; shape: TLArrowShape }) {
  if (!isBackwardsDependency(editor, shape)) return null

  const info = getArrowInfo(editor, shape)
  if (!info?.isValid) return null

  const start = info.start.point
  const end = info.end.point
  const middle =
    'middle' in info && info.middle != null
      ? { x: info.middle.x, y: info.middle.y }
      : { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 }

  return (
    <div
      title="This item is scheduled before the thing it needs: the dependency sits in a later time column. Pull the dependency earlier or push this item later."
      style={{
        position: 'absolute',
        transform: `translate(${middle.x}px, ${middle.y}px) translate(-50%, -50%)`,
        pointerEvents: 'all',
        width: 20,
        height: 20,
        borderRadius: '50%',
        background: '#f59e0b',
        color: '#451a03',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 13,
        fontWeight: 700,
        fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
        boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
      }}
    >
      !
    </div>
  )
}
