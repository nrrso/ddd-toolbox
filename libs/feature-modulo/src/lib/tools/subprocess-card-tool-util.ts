import { TLShapeId } from 'tldraw'
import { PreviewPlacementOnCreateToolUtil } from '@ddd-toolbox/shared-canvas'
import { SubProcessType } from '../types/subprocess-types'
import { SubProcessCardShapeUtil } from '../shapes/subprocess-card-shape-util'
import { SUBPROCESS_CARD_WIDTH, SUBPROCESS_CARD_HEIGHT } from '../shapes/card-constants'
import { autoConnectShape } from '../auto-connect/auto-connect-handler'

export class SubProcessCardToolUtil extends PreviewPlacementOnCreateToolUtil {
  static override id = 'modulo-subprocess'

  public subProcessType: SubProcessType = SubProcessType.SACHVERHALT_BEARBEITEN

  protected override handleEnter(info: Record<string, unknown>): void {
    const { subProcessType } = info as { subProcessType: SubProcessType }
    this.subProcessType = subProcessType
  }

  protected override getShapeType(): string {
    return SubProcessCardShapeUtil.type
  }

  protected override getShapeSize(): { width: number; height: number } {
    return { width: SUBPROCESS_CARD_WIDTH, height: SUBPROCESS_CARD_HEIGHT }
  }

  protected override getShapeProps(_info: Record<string, unknown>): Record<string, unknown> {
    return {
      subProcessType: this.subProcessType,
    }
  }

  protected override onShapePlaced(shapeId: TLShapeId): void {
    autoConnectShape(this.editor, shapeId)
    setTimeout(() => {
      this.editor.select(shapeId)
    })
  }
}
