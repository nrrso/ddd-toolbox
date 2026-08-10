import { NodeToolUtil } from './node-tool-util'
import { ActorShapeUtil } from '../shapes/actor-shape-util'
import { ACTOR_SHAPE_SIZE } from '../shapes/shapes-constants'

export class ActorToolUtil extends NodeToolUtil {
  static override id = 'actor'

  protected override getShapeType(): string {
    return ActorShapeUtil.type
  }

  protected override getShapeSize(): { width: number; height: number } {
    return { width: ACTOR_SHAPE_SIZE, height: ACTOR_SHAPE_SIZE }
  }
}
