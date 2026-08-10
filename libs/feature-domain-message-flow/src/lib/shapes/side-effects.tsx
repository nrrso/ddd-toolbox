import { Editor, TLArrowShape, TLShape, Vec } from 'tldraw'
import { toPlainText } from '@ddd-toolbox/shared-canvas'
import { NODE_SHAPE_SIZES } from './shapes-constants'
import { assignInitialOrder } from './message-numbering'

export function registerSideEffects(editor: Editor) {
  disablePreciseBindings(editor)
  fixArrowPositioning(editor)
  assignOrderWhenArrowIsConnected(editor)
  deleteArrowsWithoutStartAndEndBindingsOrStartEditing(editor)
  deleteOrphanArrowsWhenDeletingShape(editor)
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

function fixArrowPositioning(editor: Editor) {
  editor.sideEffects.registerBeforeCreateHandler('shape', (shape) => {
    if (shape.type === 'arrow') {
      const hintingShape = editor.getHintingShape()[0]
      if (hintingShape != null && hintingShape.type in NODE_SHAPE_SIZES) {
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

function assignOrderWhenArrowIsConnected(editor: Editor) {
  editor.sideEffects.registerAfterCreateHandler('binding', (binding) => {
    if (binding.type !== 'arrow') return

    const arrow = editor.getShape(binding.fromId)
    if (arrow?.type !== 'arrow') return

    const bindings = editor.getBindingsFromShape(arrow, 'arrow')
    const hasStartAndEndBindings = bindings.length >= 2 && bindings[0].toId !== bindings[1].toId
    if (hasStartAndEndBindings) {
      assignInitialOrder(editor, arrow as TLArrowShape)
    }
  })
}

function deleteArrowsWithoutStartAndEndBindingsOrStartEditing(editor: Editor) {
  editor.sideEffects.registerAfterChangeHandler('instance', (prev, next) => {
    if (['cross', 'grabbing'].includes(prev.cursor.type) && next.cursor.type === 'default') {
      const selectedShape = editor.getSelectedShapes()[0]
      if (selectedShape?.type === 'arrow' && !editor.inputs.isDragging) {
        const bindings = editor.getBindingsFromShape(selectedShape, 'arrow')
        const hasStartAndEndBindings = bindings.length >= 2 && bindings[0].toId !== bindings[1].toId
        if (!hasStartAndEndBindings) {
          editor.deleteShape(selectedShape)
        } else if (toPlainText(editor, (selectedShape as TLArrowShape).props.richText).trim() === '') {
          setTimeout(() => {
            editor.setEditingShape(selectedShape)
            editor.setCurrentTool('select.editing_shape', {
              target: 'shape',
              shape: selectedShape,
            })
          })
        }
      }
    }
    return next
  })
}

function deleteOrphanArrowsWhenDeletingShape(editor: Editor) {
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
  const { width, height } = NODE_SHAPE_SIZES[hintingShape.type]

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
