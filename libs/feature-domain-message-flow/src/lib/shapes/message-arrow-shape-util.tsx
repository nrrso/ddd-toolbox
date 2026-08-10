import { Children, cloneElement, isValidElement, ReactElement } from 'react'
import { ArrowShapeUtil as DefaultArrowShapeUtil, Group2d, Rectangle2d, SvgExportContext, TLArrowShape } from 'tldraw'
import { getMessageCardLayout } from './message-card-layout'
import { MessageCard } from './message-card'
import { MessageCardSvg } from './message-card-svg'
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

  override toSvg(shape: TLArrowShape, ctx: SvgExportContext) {
    // The base export emits [arrow line, name label] inside a scale group.
    // The card slots in between so it paints over the line but under the name,
    // exactly like the HTML overlay does on the canvas.
    const base = super.toSvg(shape, ctx)
    if (!isValidElement(base)) return base

    const [line, ...rest] = Children.toArray((base.props as { children?: React.ReactNode }).children)
    return cloneElement(
      base as ReactElement<{ children?: React.ReactNode }>,
      {},
      line,
      <MessageCardSvg editor={this.editor} shape={shape} isDarkMode={ctx.isDarkMode} />,
      ...rest,
    )
  }

  override onEditEnd(arrow: TLArrowShape) {
    const bindings = this.editor.getBindingsFromShape(arrow, 'arrow')
    if (bindings.length >= 2) {
      assignInitialOrder(this.editor, arrow)
    }
  }
}
