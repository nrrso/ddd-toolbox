import { ArrowShapeUtil as DefaultArrowShapeUtil, Geometry2d, Group2d, Rectangle2d, TLArrowShape } from 'tldraw'
import { getMessageCardLayout } from './message-card-layout'
import { MessageCard } from './message-card'
import { assignInitialOrder } from './message-numbering'

export class MessageArrowShapeUtil extends DefaultArrowShapeUtil {
  override getGeometry(shape: TLArrowShape): Geometry2d {
    const baseGeometry = super.getGeometry(shape) as Group2d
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
    return (
      <>
        <MessageCard editor={this.editor} shape={shape} />
        {super.component(shape)}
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
