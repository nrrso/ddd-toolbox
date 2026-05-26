import { TLShapeId } from 'tldraw'
import { PreviewPlacementOnCreateToolUtil } from '@ddd-toolbox/shared-canvas'
import { ActivityType } from '../types/activity-types'
import { ActivityCardShapeUtil } from '../shapes/activity-card-shape-util'
import { ACTIVITY_CARD_WIDTH, ACTIVITY_CARD_HEIGHT } from '../shapes/card-constants'
import { autoConnectShape } from '../auto-connect/auto-connect-handler'

export class ActivityCardToolUtil extends PreviewPlacementOnCreateToolUtil {
  static override id = 'modulo-activity'

  public activityType: ActivityType = ActivityType.ENTGEGEN_ANNEHMEN

  protected override handleEnter(info: Record<string, unknown>): void {
    const { activityType } = info as { activityType: ActivityType }
    this.activityType = activityType
  }

  protected override getShapeType(): string {
    return ActivityCardShapeUtil.type
  }

  protected override getShapeSize(): { width: number; height: number } {
    return { width: ACTIVITY_CARD_WIDTH, height: ACTIVITY_CARD_HEIGHT }
  }

  protected override getShapeProps(_info: Record<string, unknown>): Record<string, unknown> {
    return {
      activityType: this.activityType,
      backSideData: {},
      notes: '',
    }
  }

  protected override onShapePlaced(shapeId: TLShapeId): void {
    autoConnectShape(this.editor, shapeId)
    setTimeout(() => {
      this.editor.select(shapeId)
    })
  }
}
