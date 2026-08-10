import { ArrowShapeUtil as DefaultArrowShapeUtil, Group2d, Rectangle2d, TLArrowShape } from 'tldraw'
import { getMessageCardLayout } from './message-card-layout'
import { MessageCard } from './message-card'
import { assignInitialOrder } from './message-numbering'

export class MessageArrowShapeUtil extends DefaultArrowShapeUtil {
  override getGeometry(shape: TLArrowShape): Group2d {
    const baseGeometry = super.getGeometry(shape)
    const layout = getMessageCardLayout(this.editor, shape, baseGeometry)
    if (layout == null) return baseGeometry

    // The card rect is appended after the base children so the base indicator's
    // assumption that children[1] is the label rect stays intact.
    return new Group2d({
      children: [
        ...baseGeometry.children,
        new Rectangle2d({
          x: layout.x,
          y: layout.y,
          width: layout.width,
          height: layout.height,
          isFilled: true,
          isLabel: false,
        }),
      ],
    })
  }

  override component(shape: TLArrowShape) {
    const isEditing = this.editor.getEditingShapeId() === shape.id

    // The card paints on top of the arrow line and renders the message name itself;
    // the native label (hidden via CSS unless editing) takes over during edit mode.
    return (
      <>
        {super.component(shape)}
        {!isEditing && <MessageCard editor={this.editor} shape={shape} />}
      </>
    )
  }

  override onEditEnd(arrow: TLArrowShape) {
    const bindings = this.editor.getBindingsFromShape(arrow, 'arrow')
    if (bindings.length >= 2) {
      assignInitialOrder(this.editor, arrow)
    }
  }
}
