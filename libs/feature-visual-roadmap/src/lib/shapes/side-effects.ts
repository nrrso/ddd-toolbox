import { Editor } from 'tldraw'
import { FRAME_SHAPE_TYPE, LEGEND_SHAPE_TYPE, ZONE_SHAPE_TYPE } from './shapes-constants'

export function registerSideEffects(editor: Editor) {
  protectTemplateShapes(editor)
  disablePreciseBindings(editor)
  deleteEdgesWithoutTwoCards(editor)
  deleteOrphanEdgesWhenDeletingShape(editor)
}

/**
 * Frame, legend, and zone shapes are created locked, which already blocks user
 * interaction — this is the belt-and-braces guarantee that nothing (including
 * programmatic deletes) removes the map furniture.
 */
function protectTemplateShapes(editor: Editor) {
  editor.sideEffects.registerBeforeDeleteHandler('shape', (shape) => {
    if (shape.type === FRAME_SHAPE_TYPE || shape.type === ZONE_SHAPE_TYPE || shape.type === LEGEND_SHAPE_TYPE) {
      return false
    }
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

/** A needs edge only means something between two distinct cards. */
function deleteEdgesWithoutTwoCards(editor: Editor) {
  editor.sideEffects.registerAfterChangeHandler('instance', (prev, next) => {
    if (['cross', 'grabbing'].includes(prev.cursor.type) && next.cursor.type === 'default') {
      const selectedShape = editor.getSelectedShapes()[0]
      if (selectedShape?.type === 'arrow' && !editor.inputs.isDragging) {
        const bindings = editor.getBindingsFromShape(selectedShape, 'arrow')
        const hasTwoDistinctCards = bindings.length >= 2 && bindings[0].toId !== bindings[1].toId
        if (!hasTwoDistinctCards) {
          editor.deleteShape(selectedShape)
        }
      }
    }
    return next
  })
}

/** Deleting a card removes its needs edges — an edge requires both ends. */
function deleteOrphanEdgesWhenDeletingShape(editor: Editor) {
  editor.sideEffects.registerAfterDeleteHandler('shape', () => {
    editor.getCurrentPageShapes().forEach((shape) => {
      if (shape.type !== 'arrow') return

      const bindings = editor.getBindingsFromShape(shape, 'arrow')
      if (bindings.length < 2) {
        editor.deleteShape(shape)
      }
    })
  })
}
