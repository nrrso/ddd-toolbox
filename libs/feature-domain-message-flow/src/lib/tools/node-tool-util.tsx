import { TLShapeId } from 'tldraw'
import { createArrowBetweenShapes, PreviewPlacementOnCreateToolUtil } from '@ddd-toolbox/shared-canvas'

export abstract class NodeToolUtil extends PreviewPlacementOnCreateToolUtil {
  private initiatorShapeId: TLShapeId | undefined

  protected override handleEnter(info: Record<string, unknown>): void {
    this.initiatorShapeId = (info as { initiatorShapeId: TLShapeId | undefined }).initiatorShapeId
  }

  protected override getShapeProps(_info: Record<string, unknown>): Record<string, unknown> {
    return {}
  }

  protected override onShapePlaced(shapeId: TLShapeId): void {
    if (this.initiatorShapeId != null) {
      const arrowId = createArrowBetweenShapes(this.editor, this.initiatorShapeId, shapeId, {
        arrowProps: { size: 's' },
      })
      if (arrowId != null) {
        setTimeout(() => {
          this.editor.select(arrowId)
          this.editor.setEditingShape(arrowId)
        })
        return
      }
    }

    setTimeout(() => {
      this.editor.select(shapeId)
      this.editor.setEditingShape(shapeId)
    })
  }
}
