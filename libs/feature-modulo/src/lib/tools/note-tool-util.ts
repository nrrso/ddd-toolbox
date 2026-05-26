import { TLShapeId } from 'tldraw'
import { PreviewPlacementOnCreateToolUtil } from '@ddd-toolbox/shared-canvas'
import { NoteShapeUtil } from '../shapes/note-shape-util'

const NOTE_DEFAULT_WIDTH = 160
const NOTE_DEFAULT_HEIGHT = 120

export class NoteToolUtil extends PreviewPlacementOnCreateToolUtil {
  static override id = 'modulo-note'

  protected override getShapeType(): string {
    return NoteShapeUtil.type
  }

  protected override getShapeSize(): { width: number; height: number } {
    return { width: NOTE_DEFAULT_WIDTH, height: NOTE_DEFAULT_HEIGHT }
  }

  protected override getShapeProps(_info: Record<string, unknown>): Record<string, unknown> {
    return {
      text: '',
      w: NOTE_DEFAULT_WIDTH,
      h: NOTE_DEFAULT_HEIGHT,
    }
  }

  protected override onShapePlaced(shapeId: TLShapeId): void {
    setTimeout(() => {
      this.editor.select(shapeId)
      this.editor.setEditingShape(shapeId)
    })
  }
}
