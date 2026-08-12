import { TLShapeId } from 'tldraw'
import { PreviewPlacementOnCreateToolUtil } from '@ddd-toolbox/shared-canvas'
import { CARD_HEIGHT, CARD_MIN_WIDTH, CARD_SHAPE_TYPE } from '../shapes/shapes-constants'

export class RoadmapCardToolUtil extends PreviewPlacementOnCreateToolUtil {
  static override id = 'roadmap-card'

  protected override getShapeType(): string {
    return CARD_SHAPE_TYPE
  }

  protected override getShapeSize(): { width: number; height: number } {
    return { width: CARD_MIN_WIDTH, height: CARD_HEIGHT }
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
