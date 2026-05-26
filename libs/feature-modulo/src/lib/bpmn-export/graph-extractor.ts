import { Editor, TLArrowBinding, TLArrowShape, TLShape, TLShapeId } from 'tldraw'
import { ACTIVITY_LABELS } from '../types/activity-types'
import { CONTROL_LABELS } from '../types/control-types'
import { SUBPROCESS_LABELS } from '../types/subprocess-types'
import { TLActivityCardShape } from '../shapes/activity-card-shape-util'
import { TLControlCardShape } from '../shapes/control-card-shape-util'
import { TLSubProcessCardShape } from '../shapes/subprocess-card-shape-util'
import { TLSwimLaneShape } from '../shapes/swim-lane-shape-util'
import { ProcessEdge, ProcessGraph, ProcessLane, ProcessNode } from './types'

const CONNECTABLE_TYPES = new Set(['modulo-activity', 'modulo-subprocess', 'modulo-control'])

export function extractProcessGraph(editor: Editor): ProcessGraph {
  const shapes = editor.getCurrentPageShapes()

  const lanes = extractLanes(shapes)
  const nodes = extractNodes(editor, shapes, lanes)
  const edges = extractEdges(editor, shapes, nodes)

  return { nodes, edges, lanes }
}

function extractLanes(shapes: readonly TLShape[]): ProcessLane[] {
  return shapes
    .filter((s): s is TLSwimLaneShape => s.type === 'modulo-swim-lane')
    .map((s) => ({
      id: s.id,
      label: s.props.label,
      x: s.x,
      y: s.y,
      width: s.props.w,
      height: s.props.h,
    }))
}

function extractNodes(editor: Editor, shapes: readonly TLShape[], lanes: ProcessLane[]): ProcessNode[] {
  return shapes
    .filter((s) => CONNECTABLE_TYPES.has(s.type))
    .map((s) => {
      const bounds = editor.getShapePageBounds(s.id)
      if (!bounds) return null

      const node: ProcessNode = {
        id: s.id,
        type: s.type === 'modulo-activity' ? 'activity' : s.type === 'modulo-subprocess' ? 'subprocess' : 'control',
        label: getShapeLabel(s),
        x: bounds.x,
        y: bounds.y,
        width: bounds.w,
        height: bounds.h,
      }

      if (s.type === 'modulo-activity') {
        const activityShape = s as TLActivityCardShape
        node.activityType = activityShape.props.activityType
        node.backSideData = activityShape.props.backSideData
        node.notes = activityShape.props.notes
      } else if (s.type === 'modulo-subprocess') {
        const subProcessShape = s as TLSubProcessCardShape
        node.subProcessType = subProcessShape.props.subProcessType
        node.notes = subProcessShape.props.notes
      } else if (s.type === 'modulo-control') {
        const controlShape = s as TLControlCardShape
        node.controlType = controlShape.props.controlType
        node.notes = controlShape.props.notes
      }

      node.laneId = assignLane(bounds.x + bounds.w / 2, bounds.y + bounds.h / 2, lanes)

      return node
    })
    .filter((n): n is ProcessNode => n !== null)
}

function extractEdges(editor: Editor, shapes: readonly TLShape[], nodes: ProcessNode[]): ProcessEdge[] {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))

  return shapes
    .filter((s): s is TLArrowShape => s.type === 'arrow')
    .map((arrow) => {
      const bindings = editor.getBindingsFromShape<TLArrowBinding>(arrow, 'arrow')

      const startBinding = bindings.find((b) => b.props.terminal === 'start')
      const endBinding = bindings.find((b) => b.props.terminal === 'end')

      if (!startBinding || !endBinding) return null

      const sourceId = startBinding.toId as TLShapeId
      const targetId = endBinding.toId as TLShapeId

      const sourceNode = nodeMap.get(sourceId)
      const targetNode = nodeMap.get(targetId)
      if (!sourceNode || !targetNode) return null

      const waypoints = computeWaypoints(sourceNode, targetNode, startBinding, endBinding)
      const label = extractArrowLabel(arrow)

      const edge: ProcessEdge = {
        id: arrow.id,
        sourceId,
        targetId,
        label,
        waypoints,
      }
      return edge
    })
    .filter((e): e is ProcessEdge => e !== null)
}

function computeWaypoints(
  source: ProcessNode,
  target: ProcessNode,
  startBinding: TLArrowBinding,
  endBinding: TLArrowBinding,
): { x: number; y: number }[] {
  const startAnchor = startBinding.props.normalizedAnchor
  const endAnchor = endBinding.props.normalizedAnchor

  const startX = source.x + source.width * startAnchor.x
  const startY = source.y + source.height * startAnchor.y
  const endX = target.x + target.width * endAnchor.x
  const endY = target.y + target.height * endAnchor.y

  return [
    { x: Math.round(startX), y: Math.round(startY) },
    { x: Math.round(endX), y: Math.round(endY) },
  ]
}

function extractArrowLabel(arrow: TLArrowShape): string | undefined {
  const richText = arrow.props.richText as { content?: { content?: { text?: string }[] }[] } | undefined
  if (!richText?.content) return undefined

  const text = richText.content
    .flatMap((block) => block.content ?? [])
    .map((node) => node.text ?? '')
    .join('')
    .trim()

  return text || undefined
}

function assignLane(cx: number, cy: number, lanes: ProcessLane[]): TLShapeId | undefined {
  for (const lane of lanes) {
    if (cx >= lane.x && cx <= lane.x + lane.width && cy >= lane.y && cy <= lane.y + lane.height) {
      return lane.id
    }
  }
  return undefined
}

function getShapeLabel(shape: TLShape): string {
  if (shape.type === 'modulo-activity') {
    const label = ACTIVITY_LABELS[(shape as TLActivityCardShape).props.activityType]
    return label.replace(/\n/g, ' ')
  }
  if (shape.type === 'modulo-subprocess') {
    const label = SUBPROCESS_LABELS[(shape as TLSubProcessCardShape).props.subProcessType]
    return label.replace(/\n/g, ' ')
  }
  if (shape.type === 'modulo-control') {
    return CONTROL_LABELS[(shape as TLControlCardShape).props.controlType]
  }
  return ''
}
