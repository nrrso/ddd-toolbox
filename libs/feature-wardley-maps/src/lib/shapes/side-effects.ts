import { Editor, TLArrowShape } from 'tldraw'
import { FRAME_SHAPE_TYPE, ZONE_SHAPE_TYPE } from './shapes-constants'
import { getConnectionRole } from './connection-shape-util'

export function registerSideEffects(editor: Editor) {
  protectTemplateShapes(editor)
  makeNeedsLinesPlain(editor)
  disablePreciseBindings(editor)
  deleteNeedsLinesWithoutTwoNodes(editor)
  deleteOrphanConnectionsWhenDeletingShape(editor)
}

/**
 * Frame and zone shapes are created locked, which already blocks user
 * interaction — this is the belt-and-braces guarantee that nothing (including
 * programmatic deletes) removes the map furniture.
 */
function protectTemplateShapes(editor: Editor) {
  editor.sideEffects.registerBeforeDeleteHandler('shape', (shape) => {
    if (shape.type === FRAME_SHAPE_TYPE || shape.type === ZONE_SHAPE_TYPE) {
      return false
    }
  })
}

/**
 * Needs-lines are drawn as plain lines per Wardley convention (direction is
 * implied by vertical order); movement arrows keep their dashed style and
 * arrowhead, set at creation.
 */
function makeNeedsLinesPlain(editor: Editor) {
  editor.sideEffects.registerBeforeCreateHandler('shape', (shape) => {
    if (shape.type === 'arrow' && shape.meta.role !== 'movement') {
      const arrow = shape as TLArrowShape
      return {
        ...arrow,
        meta: { ...arrow.meta, role: 'needs' },
        props: { ...arrow.props, arrowheadStart: 'none' as const, arrowheadEnd: 'none' as const },
      }
    }
    return shape
  })
}

function disablePreciseBindings(editor: Editor) {
  editor.sideEffects.registerBeforeCreateHandler('binding', (binding) => {
    return { ...binding, props: { ...binding.props, isPrecise: false } }
  })

  editor.sideEffects.registerBeforeChangeHandler('binding', (binding) => {
    return { ...binding, props: { ...binding.props, isPrecise: false } }
  })
}

/** A needs-line only means something between two distinct nodes. */
function deleteNeedsLinesWithoutTwoNodes(editor: Editor) {
  editor.sideEffects.registerAfterChangeHandler('instance', (prev, next) => {
    if (['cross', 'grabbing'].includes(prev.cursor.type) && next.cursor.type === 'default') {
      const selectedShape = editor.getSelectedShapes()[0]
      if (
        selectedShape?.type === 'arrow' &&
        getConnectionRole(selectedShape as TLArrowShape) === 'needs' &&
        !editor.inputs.isDragging
      ) {
        const bindings = editor.getBindingsFromShape(selectedShape, 'arrow')
        const hasTwoDistinctNodes = bindings.length >= 2 && bindings[0].toId !== bindings[1].toId
        if (!hasTwoDistinctNodes) {
          editor.deleteShape(selectedShape)
        }
      }
    }
    return next
  })
}

/**
 * Deleting a node removes its connections: needs-lines require both ends,
 * movement arrows require their tail component.
 */
function deleteOrphanConnectionsWhenDeletingShape(editor: Editor) {
  editor.sideEffects.registerAfterDeleteHandler('shape', () => {
    editor.getCurrentPageShapes().forEach((shape) => {
      if (shape.type !== 'arrow') return

      const bindings = editor.getBindingsFromShape(shape, 'arrow')
      const role = getConnectionRole(shape as TLArrowShape)
      const isOrphan = role === 'needs' ? bindings.length < 2 : bindings.length < 1
      if (isOrphan) {
        editor.deleteShape(shape)
      }
    })
  })
}
