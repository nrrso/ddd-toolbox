import { TLShapeId } from 'tldraw'
import { PreviewPlacementOnCreateToolUtil } from '@ddd-toolbox/shared-canvas'
import { NODE_HEIGHT, NODE_MIN_WIDTH, NODE_SHAPE_TYPE } from '../shapes/shapes-constants'
import { WardleyNodeKind } from '../shapes/node-shape-util'

abstract class WardleyNodeToolUtil extends PreviewPlacementOnCreateToolUtil {
  protected abstract getKind(): WardleyNodeKind

  protected override getShapeType(): string {
    return NODE_SHAPE_TYPE
  }

  protected override getShapeSize(): { width: number; height: number } {
    return { width: NODE_MIN_WIDTH, height: NODE_HEIGHT }
  }

  protected override getShapeProps(): Record<string, unknown> {
    return { kind: this.getKind() }
  }

  protected override onShapePlaced(shapeId: TLShapeId): void {
    setTimeout(() => {
      this.editor.select(shapeId)
      this.editor.setEditingShape(shapeId)
    })
  }
}

export class WardleyUserToolUtil extends WardleyNodeToolUtil {
  static override id = 'wardley-user'

  protected override getKind(): WardleyNodeKind {
    return 'user'
  }
}

export class WardleyNeedToolUtil extends WardleyNodeToolUtil {
  static override id = 'wardley-need'

  protected override getKind(): WardleyNodeKind {
    return 'need'
  }
}

export class WardleyComponentToolUtil extends WardleyNodeToolUtil {
  static override id = 'wardley-component'

  protected override getKind(): WardleyNodeKind {
    return 'component'
  }
}
