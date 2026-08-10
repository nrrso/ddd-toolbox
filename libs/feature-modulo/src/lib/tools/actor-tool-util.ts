import { TLShapeId } from 'tldraw'
import { PreviewPlacementOnCreateToolUtil } from '@ddd-toolbox/shared-canvas'
import { ActorShapeUtil } from '../shapes/actor-shape-util'

const ACTOR_DEFAULT_WIDTH = 160
const ACTOR_DEFAULT_HEIGHT = 120

export class ActorToolUtil extends PreviewPlacementOnCreateToolUtil {
  static override id = 'modulo-actor'

  protected override getShapeType(): string {
    return ActorShapeUtil.type
  }

  protected override getShapeSize(): { width: number; height: number } {
    return { width: ACTOR_DEFAULT_WIDTH, height: ACTOR_DEFAULT_HEIGHT }
  }

  protected override getShapeProps(_info: Record<string, unknown>): Record<string, unknown> {
    return {
      text: '',
      w: ACTOR_DEFAULT_WIDTH,
      h: ACTOR_DEFAULT_HEIGHT,
    }
  }

  protected override onShapePlaced(shapeId: TLShapeId): void {
    setTimeout(() => {
      this.editor.select(shapeId)
      this.editor.setEditingShape(shapeId)
    })
  }
}
