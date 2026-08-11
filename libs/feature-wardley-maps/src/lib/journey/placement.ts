import { Box, Editor, TLShapeId } from 'tldraw'
import { NODE_GLYPH_CENTER_X, NODE_SHAPE_TYPE, STAGES, stageBoundaryX, stageCenterX } from '../shapes/shapes-constants'
import { TLWardleyNodeShape } from '../shapes/node-shape-util'
import { createMovementArrow } from '../shapes/movement-arrow'

export function getWardleyNodes(editor: Editor): TLWardleyNodeShape[] {
  return editor.getCurrentPageShapes().filter((shape): shape is TLWardleyNodeShape => shape.type === NODE_SHAPE_TYPE)
}

/** Components (and needs) still parked without an evolution stage. */
export function getUnplacedNodes(editor: Editor): TLWardleyNodeShape[] {
  return getWardleyNodes(editor)
    .filter((node) => node.props.kind !== 'user' && !node.props.placed && node.props.stage === '')
    .sort((a, b) => a.y - b.y)
}

/** Records the stage and glides the node to that stage's center (Y unchanged). */
export function placeNodeAtStage(editor: Editor, nodeId: TLShapeId, stageIndex: number) {
  const node = editor.getShape<TLWardleyNodeShape>(nodeId)
  if (!node) return

  const stage = STAGES[stageIndex]
  editor.markHistoryStoppingPoint('place_component')
  editor.updateShape<TLWardleyNodeShape>({
    id: node.id,
    type: node.type,
    props: { stage, placed: true },
  })
  editor.animateShapes([{ id: node.id, type: node.type, x: stageCenterX(stage) - NODE_GLYPH_CENTER_X }], {
    animation: { duration: 400 },
  })
}

/**
 * Mid-transition placement for an adjacent tie: the node sits on the boundary
 * between the two stages (recorded as the earlier stage) with a movement arrow
 * toward the later one.
 */
export function placeNodeAtBoundary(editor: Editor, nodeId: TLShapeId, earlierIndex: number, laterIndex: number) {
  const node = editor.getShape<TLWardleyNodeShape>(nodeId)
  if (!node) return

  const earlier = STAGES[earlierIndex]
  const later = STAGES[laterIndex]

  editor.markHistoryStoppingPoint('place_component_boundary')
  editor.updateShape<TLWardleyNodeShape>({
    id: node.id,
    type: node.type,
    props: { stage: earlier, placed: true },
  })
  editor.animateShapes([{ id: node.id, type: node.type, x: stageBoundaryX(earlier, later) - NODE_GLYPH_CENTER_X }], {
    animation: { duration: 400 },
  })
  createMovementArrow(editor, node.id)
}

/** Pans (keeping zoom) so the node is comfortably in view. */
export function panToNode(editor: Editor, nodeId: TLShapeId) {
  const bounds = editor.getShapePageBounds(nodeId)
  if (!bounds) return
  const inflated = new Box(bounds.x - 300, bounds.y - 200, bounds.width + 600, bounds.height + 400)
  editor.zoomToBounds(inflated, {
    targetZoom: editor.getZoomLevel(),
    animation: { duration: 350 },
  })
}
