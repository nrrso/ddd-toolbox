import { NodeToolUtil } from './node-tool-util'
import { BoundedContextShapeUtil } from '../shapes/bounded-context-shape-util'
import { CONTEXT_SHAPE_HEIGHT, CONTEXT_SHAPE_WIDTH } from '../shapes/shapes-constants'

export class BoundedContextToolUtil extends NodeToolUtil {
  static override id = 'bounded-context'

  protected override getShapeType(): string {
    return BoundedContextShapeUtil.type
  }

  protected override getShapeSize(): { width: number; height: number } {
    return { width: CONTEXT_SHAPE_WIDTH, height: CONTEXT_SHAPE_HEIGHT }
  }
}
