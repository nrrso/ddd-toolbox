import { TLShapeId } from 'tldraw'
import { PreviewPlacementOnCreateToolUtil } from '@ddd-toolbox/shared-canvas'
import { BoundedContextShapeUtil } from '../shapes/bounded-context-shape-util'
import { CONTEXT_SHAPE_HEIGHT, CONTEXT_SHAPE_WIDTH } from '../shapes/shapes-constants'

export class BoundedContextToolUtil extends PreviewPlacementOnCreateToolUtil {
  static override id = 'bounded-context'

  protected override getShapeType(): string {
    return BoundedContextShapeUtil.type
  }

  protected override getShapeSize(): { width: number; height: number } {
    return { width: CONTEXT_SHAPE_WIDTH, height: CONTEXT_SHAPE_HEIGHT }
  }

  protected override getShapeProps(): Record<string, unknown> {
    return {}
  }

  protected override onShapePlaced(shapeId: TLShapeId): void {
    setTimeout(() => {
      this.editor.select(shapeId)
      this.editor.setEditingShape(shapeId)
    })
  }
}
