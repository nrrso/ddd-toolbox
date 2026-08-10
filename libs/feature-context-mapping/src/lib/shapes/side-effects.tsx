import { Editor, TLArrowShape, TLShape, Vec } from 'tldraw'
import { CONTEXT_SHAPE_SIZES } from './shapes-constants'

export function registerSideEffects(editor: Editor) {
  makeRelationshipsPlainLines(editor)
  disablePreciseBindings(editor)
  fixRelationshipPositioning(editor)
  deleteRelationshipsWithoutTwoContexts(editor)
  deleteOrphanRelationshipsWhenDeletingShape(editor)
}

// Context-map relationships are undirected: role letters and badges carry the
// semantics, so arrows are created without arrowheads.
function makeRelationshipsPlainLines(editor: Editor) {
  editor.sideEffects.registerBeforeCreateHandler('shape', (shape) => {
    if (shape.type === 'arrow') {
      const arrow = shape as TLArrowShape
      return {
        ...arrow,
        props: { ...arrow.props, arrowheadStart: 'none' as const, arrowheadEnd: 'none' as const },
      }
    }
    return shape
  })
}

function disablePreciseBindings(editor: Editor) {
  editor.sideEffects.registerBeforeCreateHandler('binding', (binding) => {
    return {
      ...binding,
      props: { ...binding.props, isPrecise: false },
    }
  })

  editor.sideEffects.registerBeforeChangeHandler('binding', (binding) => {
    return {
      ...binding,
      props: { ...binding.props, isPrecise: false },
    }
  })
}

function fixRelationshipPositioning(editor: Editor) {
  editor.sideEffects.registerBeforeCreateHandler('shape', (shape) => {
    if (shape.type === 'arrow') {
      const hintingShape = editor.getHintingShape()[0]
      if (hintingShape != null && hintingShape.type in CONTEXT_SHAPE_SIZES) {
        const { x, y } = getReplacedArrowRelativePoint(hintingShape, editor.inputs.currentPagePoint)
        return {
          ...shape,
          x: hintingShape.x + x,
          y: hintingShape.y + y,
        }
      }
    }
    return shape
  })
}

function deleteRelationshipsWithoutTwoContexts(editor: Editor) {
  editor.sideEffects.registerAfterChangeHandler('instance', (prev, next) => {
    if (['cross', 'grabbing'].includes(prev.cursor.type) && next.cursor.type === 'default') {
      const selectedShape = editor.getSelectedShapes()[0]
      if (selectedShape?.type === 'arrow' && !editor.inputs.isDragging) {
        const bindings = editor.getBindingsFromShape(selectedShape, 'arrow')
        const hasTwoDistinctContexts = bindings.length >= 2 && bindings[0].toId !== bindings[1].toId
        if (!hasTwoDistinctContexts) {
          editor.deleteShape(selectedShape)
        }
      }
    }
    return next
  })
}

function deleteOrphanRelationshipsWhenDeletingShape(editor: Editor) {
  editor.sideEffects.registerAfterDeleteHandler('shape', () => {
    editor.getCurrentPageShapes().forEach((shape) => {
      if (shape.type === 'arrow') {
        const bindings = editor.getBindingsFromShape(shape, 'arrow')
        const hasStartAndEndBindings = bindings.length >= 2
        if (!hasStartAndEndBindings) {
          editor.deleteShape(shape)
        }
      }
    })
  })
}

function getReplacedArrowRelativePoint(hintingShape: TLShape, initialArrowPoint: Vec): { x: number; y: number } {
  const { width, height } = CONTEXT_SHAPE_SIZES[hintingShape.type]

  const centerX = hintingShape.x + width / 2
  const centerY = hintingShape.y + height / 2

  const offsetX = initialArrowPoint.x - centerX
  const offsetY = initialArrowPoint.y - centerY

  const mouseX = initialArrowPoint.x - hintingShape.x
  const mouseY = initialArrowPoint.y - hintingShape.y

  if (Math.abs(offsetX) > Math.abs(offsetY)) {
    if (offsetX > 0) {
      return { x: width, y: mouseY }
    } else {
      return { x: 0, y: mouseY }
    }
  } else {
    if (offsetY > 0) {
      return { x: mouseX, y: height }
    } else {
      return { x: mouseX, y: 0 }
    }
  }
}
