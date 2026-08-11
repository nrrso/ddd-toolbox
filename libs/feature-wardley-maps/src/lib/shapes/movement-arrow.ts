import { createShapeId, Editor, TLArrowShape, TLShapeId } from 'tldraw'
import { NODE_HEIGHT, NODE_WIDTH } from './shapes-constants'

/**
 * Creates a dashed movement arrow annotating expected evolution: tail bound to
 * the component, head free (pointing right by default) so the user can drag it
 * to the anticipated position.
 */
export function createMovementArrow(editor: Editor, nodeId: TLShapeId, lengthX = 240): TLShapeId | null {
  const nodeBounds = editor.getShapePageBounds(nodeId)
  if (!nodeBounds) return null

  const arrowId = createShapeId()
  const startX = nodeBounds.center.x
  const startY = nodeBounds.center.y

  editor.run(() => {
    editor.markHistoryStoppingPoint('creating_movement_arrow')
    editor.createShape<TLArrowShape>({
      id: arrowId,
      type: 'arrow',
      x: startX,
      y: startY,
      meta: { role: 'movement' },
      props: {
        size: 's',
        dash: 'dashed',
        color: 'grey',
        arrowheadStart: 'none',
        arrowheadEnd: 'arrow',
        start: { x: 0, y: 0 },
        end: { x: NODE_WIDTH / 2 + lengthX, y: -NODE_HEIGHT },
      },
    })

    editor.createBindings([
      {
        fromId: arrowId,
        toId: nodeId,
        type: 'arrow',
        props: {
          terminal: 'start',
          normalizedAnchor: { x: 0.5, y: 0.5 },
          isExact: false,
          isPrecise: false,
        },
      },
    ])
  })

  return arrowId
}
