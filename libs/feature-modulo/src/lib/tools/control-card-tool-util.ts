import { TLShapeId } from 'tldraw'
import { PreviewPlacementOnCreateToolUtil } from '@ddd-toolbox/shared-canvas'
import { ControlType } from '../types/control-types'
import { ControlCardShapeUtil } from '../shapes/control-card-shape-util'
import { CONTROL_CARD_WIDTH, CONTROL_CARD_HEIGHT } from '../shapes/card-constants'
import { autoConnectShape } from '../auto-connect/auto-connect-handler'

export class ControlCardToolUtil extends PreviewPlacementOnCreateToolUtil {
  static override id = 'modulo-control'

  public controlType: ControlType = ControlType.START

  protected override handleEnter(info: Record<string, unknown>): void {
    const { controlType } = info as { controlType: ControlType }
    this.controlType = controlType
  }

  protected override getShapeType(): string {
    return ControlCardShapeUtil.type
  }

  protected override getShapeSize(): { width: number; height: number } {
    return { width: CONTROL_CARD_WIDTH, height: CONTROL_CARD_HEIGHT }
  }

  protected override getShapeProps(_info: Record<string, unknown>): Record<string, unknown> {
    return {
      controlType: this.controlType,
    }
  }

  protected override onShapePlaced(shapeId: TLShapeId): void {
    autoConnectShape(this.editor, shapeId)
    setTimeout(() => {
      this.editor.select(shapeId)
    })
  }
}
