import { Editor, TLShape, TLShapeId, Vec } from 'tldraw'
import { createArrowBetweenShapes } from '@ddd-toolbox/shared-canvas'
import { ActivityCardShapeUtil } from '../shapes/activity-card-shape-util'
import { SubProcessCardShapeUtil } from '../shapes/subprocess-card-shape-util'
import { ControlCardShapeUtil } from '../shapes/control-card-shape-util'

const PROXIMITY_THRESHOLD = 250

const CONNECTABLE_TYPES: Set<string> = new Set([
  ActivityCardShapeUtil.type,
  SubProcessCardShapeUtil.type,
  ControlCardShapeUtil.type,
])

function isConnectableShape(shape: TLShape): boolean {
  return CONNECTABLE_TYPES.has(shape.type)
}

function getShapeCenter(editor: Editor, shape: TLShape): Vec {
  const bounds = editor.getShapePageBounds(shape.id)
  if (!bounds) return new Vec(shape.x, shape.y)
  return new Vec(bounds.midX, bounds.midY)
}

export function autoConnectShape(editor: Editor, shapeId: TLShapeId): void {
  const newShape = editor.getShape(shapeId)
  if (!newShape || !isConnectableShape(newShape)) return

  const newCenter = getShapeCenter(editor, newShape)
  let nearest: TLShape | null = null
  let nearestDistance = PROXIMITY_THRESHOLD

  for (const shape of editor.getCurrentPageShapes()) {
    if (shape.id === shapeId) continue
    if (!isConnectableShape(shape)) continue

    const center = getShapeCenter(editor, shape)
    const distance = Vec.Dist(newCenter, center)

    if (distance < nearestDistance) {
      nearestDistance = distance
      nearest = shape
    }
  }

  if (nearest) {
    createArrowBetweenShapes(editor, nearest.id, shapeId)
  }
}
