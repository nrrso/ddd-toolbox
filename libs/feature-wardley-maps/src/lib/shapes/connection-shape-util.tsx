import { Children, cloneElement, isValidElement, ReactElement } from 'react'
import {
  ArrowShapeUtil as DefaultArrowShapeUtil,
  Editor,
  getArrowInfo,
  SvgExportContext,
  TLArrowBinding,
  TLArrowShape,
} from 'tldraw'
import { NODE_SHAPE_TYPE } from './shapes-constants'

export type ConnectionRole = 'needs' | 'movement'

export function getConnectionRole(shape: TLArrowShape): ConnectionRole {
  return shape.meta.role === 'movement' ? 'movement' : 'needs'
}

/**
 * Both bound node shapes of a needs-line, resolved from the arrow bindings.
 * `from` is the depender (start terminal), `to` the dependency (end terminal).
 */
export function getConnectionEnds(editor: Editor, shape: TLArrowShape) {
  const bindings = editor.getBindingsFromShape(shape, 'arrow') as TLArrowBinding[]
  const start = bindings.find((binding) => binding.props.terminal === 'start')
  const end = bindings.find((binding) => binding.props.terminal === 'end')
  return { fromId: start?.toId, toId: end?.toId }
}

/**
 * Replaces tldraw's built-in arrow. Every connection is either a "needs"
 * dependency (plain line — direction is stored, but by Wardley convention
 * implied by vertical order) or a dashed "movement" arrow annotating expected
 * evolution. A needs-line pointing upward (depender below its dependency)
 * grows a non-blocking warning marker.
 */
export class WardleyConnectionShapeUtil extends DefaultArrowShapeUtil {
  override canEdit(): boolean {
    return false
  }

  override component(shape: TLArrowShape) {
    return (
      <>
        {super.component(shape)}
        <InvertedDependencyWarning editor={this.editor} shape={shape} />
      </>
    )
  }

  override toSvg(shape: TLArrowShape, ctx: SvgExportContext) {
    // Connections never carry a text label (canEdit is false), but the base
    // arrow export always emits its label element, which produces an invalid
    // negative-size foreignObject for empty labels — keep only the line.
    // The inverted-dependency warning is transient guidance and stays out of exports.
    const base = super.toSvg(shape, ctx)
    if (isValidElement(base)) {
      const [line] = Children.toArray((base.props as { children?: React.ReactNode }).children)
      return cloneElement(base as ReactElement<{ children?: React.ReactNode }>, {}, line)
    }
    return base
  }
}

/** True when the depender sits below its dependency (edge points "upward"). */
export function isInvertedDependency(editor: Editor, shape: TLArrowShape): boolean {
  if (getConnectionRole(shape) !== 'needs') return false

  const { fromId, toId } = getConnectionEnds(editor, shape)
  if (!fromId || !toId) return false

  const fromShape = editor.getShape(fromId)
  const toShape = editor.getShape(toId)
  if (fromShape?.type !== NODE_SHAPE_TYPE || toShape?.type !== NODE_SHAPE_TYPE) return false

  const fromBounds = editor.getShapePageBounds(fromId)
  const toBounds = editor.getShapePageBounds(toId)
  if (!fromBounds || !toBounds) return false

  return fromBounds.center.y > toBounds.center.y + 4
}

function InvertedDependencyWarning({ editor, shape }: { editor: Editor; shape: TLArrowShape }) {
  if (!isInvertedDependency(editor, shape)) return null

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
      title="This dependency points upward: the depending component sits below what it needs. Value chains flow top-down."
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
