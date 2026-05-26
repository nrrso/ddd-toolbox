import { TLShapeId } from 'tldraw'
import { PreviewPlacementOnCreateToolUtil } from '@ddd-toolbox/shared-canvas'
import { SwimLaneShapeUtil } from '../shapes/swim-lane-shape-util'

const SWIM_LANE_WIDTH = 600
const SWIM_LANE_HEIGHT = 200

export class SwimLaneToolUtil extends PreviewPlacementOnCreateToolUtil {
  static override id = 'modulo-swim-lane'

  protected override getShapeType(): string {
    return SwimLaneShapeUtil.type
  }

  protected override getShapeSize(): { width: number; height: number } {
    return { width: SWIM_LANE_WIDTH, height: SWIM_LANE_HEIGHT }
  }

  protected override getShapeProps(_info: Record<string, unknown>): Record<string, unknown> {
    return {
      label: 'Organisationseinheit',
      w: SWIM_LANE_WIDTH,
      h: SWIM_LANE_HEIGHT,
    }
  }

  protected override onShapePlaced(shapeId: TLShapeId): void {
    setTimeout(() => {
      this.editor.sendToBack([shapeId])
      this.editor.select(shapeId)
      this.editor.setEditingShape(shapeId)
    })
  }
}
