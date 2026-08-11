import { Editor, TLArrowShape, TLShapeId, TLShapePartial } from 'tldraw'
import {
  NODE_GLYPH_CENTER_X,
  PLOT_BOTTOM,
  PLOT_LEFT,
  PLOT_RIGHT,
  PLOT_TOP,
  TRAY_NODE_X,
  stageCenterX,
} from '../shapes/shapes-constants'
import { TLWardleyNodeShape } from '../shapes/node-shape-util'
import { getConnectionEnds, getConnectionRole } from '../shapes/connection-shape-util'
import { getWardleyNodes } from './placement'
import { goToMap } from '../shapes/initialize-template'

/** Horizontal spread between nodes fanned out around a shared landing spot. */
const FAN_SPACING = 110

export interface TransplantResult {
  ok: boolean
  movedCount: number
  unplacedCount: number
  /** Labels of nodes forming a dependency cycle, when one blocks the sort */
  cycle?: string[]
}

/**
 * "Build the map": moves the value chain onto the evolution plane. Vertical
 * position derives from dependency depth (users on top), horizontal position
 * from the recorded stage — or the unplaced tray when evolution is still
 * undecided. One history stopping point, so undo restores the chain as a
 * single step; the glide itself is animation on top of the committed state.
 */
export function buildTheMap(editor: Editor): TransplantResult {
  const nodes = getWardleyNodes(editor)
  if (nodes.length === 0) {
    return { ok: false, movedCount: 0, unplacedCount: 0 }
  }

  // depender -> dependencies (A needs B: A is parent-of/above B)
  const dependersOf = new Map<TLShapeId, TLShapeId[]>()
  const nodeIds = new Set(nodes.map((node) => node.id))

  for (const shape of editor.getCurrentPageShapes()) {
    if (shape.type !== 'arrow' || getConnectionRole(shape as TLArrowShape) !== 'needs') continue
    const { fromId, toId } = getConnectionEnds(editor, shape as TLArrowShape)
    if (!fromId || !toId || !nodeIds.has(fromId as TLShapeId) || !nodeIds.has(toId as TLShapeId)) continue
    const dependers = dependersOf.get(toId as TLShapeId) ?? []
    dependers.push(fromId as TLShapeId)
    dependersOf.set(toId as TLShapeId, dependers)
  }

  // depth = longest dependency path from a top-level node (user or un-needed)
  const depths = new Map<TLShapeId, number>()
  const visiting = new Set<TLShapeId>()
  let cycle: string[] | undefined

  const depthOf = (id: TLShapeId): number => {
    const memo = depths.get(id)
    if (memo != null) return memo
    if (visiting.has(id)) {
      cycle ??= [...visiting].map((cycleId) => {
        const node = editor.getShape<TLWardleyNodeShape>(cycleId)
        return node?.props.text.trim() || 'unnamed'
      })
      return 0
    }

    visiting.add(id)
    const dependers = dependersOf.get(id) ?? []
    const depth = dependers.length === 0 ? 0 : Math.max(...dependers.map(depthOf)) + 1
    visiting.delete(id)
    depths.set(id, depth)
    return depth
  }

  for (const node of nodes) depthOf(node.id)

  if (cycle) {
    return { ok: false, movedCount: 0, unplacedCount: 0, cycle }
  }

  const maxDepth = Math.max(...nodes.map((node) => depths.get(node.id) ?? 0))
  const rowHeight = (PLOT_BOTTOM - PLOT_TOP - 120) / Math.max(maxDepth, 1)

  const users = nodes.filter((node) => node.props.kind === 'user').sort((a, b) => a.x - b.x)
  const plotWidth = PLOT_RIGHT - PLOT_LEFT

  const propsPartials: TLShapePartial<TLWardleyNodeShape>[] = []
  let unplacedCount = 0

  const targets = nodes.map((node) => {
    const depth = depths.get(node.id) ?? 0
    // node positions anchor on the glyph circle, not the (text-dependent) pill center
    const y = PLOT_TOP + 40 + depth * rowHeight - editor.getShapeGeometry(node).bounds.height / 2

    let x: number
    if (node.props.kind === 'user') {
      // anchors spread evenly across the top
      const index = users.indexOf(node)
      x = PLOT_LEFT + ((index + 1) * plotWidth) / (users.length + 1) - NODE_GLYPH_CENTER_X
    } else if (node.props.stage !== '') {
      x = stageCenterX(node.props.stage) - NODE_GLYPH_CENTER_X
    } else {
      x = TRAY_NODE_X
      unplacedCount += 1
    }

    const placed = node.props.kind !== 'user' && node.props.stage !== ''
    if (node.props.placed !== placed) {
      propsPartials.push({ id: node.id, type: node.type, props: { placed } })
    }

    return { node, depth, x, y }
  })

  // Nodes landing on the same spot (same depth, same stage) fan out around it,
  // ordered by their horizontal position in the chain zone.
  const collisionGroups = new Map<string, typeof targets>()
  for (const target of targets) {
    const key = `${target.depth}:${Math.round(target.x)}`
    const group = collisionGroups.get(key) ?? []
    group.push(target)
    collisionGroups.set(key, group)
  }

  const positionPartials: TLShapePartial<TLWardleyNodeShape>[] = []
  for (const group of collisionGroups.values()) {
    group.sort((a, b) => a.node.x - b.node.x)
    group.forEach((target, index) => {
      const offset = (index - (group.length - 1) / 2) * FAN_SPACING
      const stagger = group.length > 1 ? (index % 2 === 0 ? -1 : 1) * 26 : 0
      positionPartials.push({
        id: target.node.id,
        type: target.node.type,
        x: target.x + offset,
        y: target.y + stagger,
      })
    })
  }

  editor.markHistoryStoppingPoint('build_the_map')
  editor.run(() => {
    if (propsPartials.length > 0) {
      editor.updateShapes(propsPartials)
    }
  })
  // The glide: animated position updates coalesce into the same history stop,
  // so a single undo restores the pre-transplant chain.
  editor.animateShapes(positionPartials, { animation: { duration: 600 } })

  goToMap(editor)

  return { ok: true, movedCount: nodes.length, unplacedCount }
}
