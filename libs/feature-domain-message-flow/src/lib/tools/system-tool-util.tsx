import { NodeToolUtil } from './node-tool-util'
import { SystemShapeUtil } from '../shapes/system-shape-util'
import { CONTEXT_SHAPE_HEIGHT, CONTEXT_SHAPE_WIDTH } from '../shapes/shapes-constants'

export class SystemToolUtil extends NodeToolUtil {
  static override id = 'system'

  protected override getShapeType(): string {
    return SystemShapeUtil.type
  }

  protected override getShapeSize(): { width: number; height: number } {
    return { width: CONTEXT_SHAPE_WIDTH, height: CONTEXT_SHAPE_HEIGHT }
  }
}
